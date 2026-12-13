import React, { useMemo, useState } from 'react';
import { CalendarOff, CheckCircle2, Copy, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import {
  DatabaseSnapshot,
  Doctor,
  DoctorLeave,
  Language,
  Specialist,
  User,
  WeeklySchedule,
} from '../../types';
import { DAY_NAMES, formatTime12h, localizeNumber, t } from '../../i18n/translations';
import { saveSnapshotWithLog } from '../../db/offlineDb';
import {
  WEEK_ORDER,
  formatDayRange,
  getDaysInRange,
  getTodayIsoDate,
  groupWeeklySchedules,
} from '../../utils/scheduleEngine';
import { DoctorAvatar } from '../DoctorAvatar';
import { ConfirmDialog } from '../ConfirmDialog';

interface DoctorManagementModuleProps {
  snapshot: DatabaseSnapshot;
  currentUser: User;
  lang: Language;
  onSnapshotChange: (next: DatabaseSnapshot) => void;
  onViewDoctor: (doctorId: string) => void;
}

interface InlineScheduleDraft {
  id: string;
  days: number[];
  startTime: string;
  endTime: string;
  chamberLabelBn: string;
  chamberLabelEn: string;
  buildingId: string;
  floor: string;
  roomNumber: string;
}

interface InlineLeaveDraft {
  id: string;
  startDate: string;
  endDate: string;
  isIndefinite?: boolean;
  reasonBn: string;
  reasonEn: string;
}

const getFirstSpecialistForDept = (snapshot: DatabaseSnapshot, deptId: string): string => {
  const match = snapshot.specialists.find((s) => s.departmentId === deptId);
  return match ? match.id : '';
};

const emptyDoctor = (snapshot: DatabaseSnapshot): Omit<Doctor, 'id'> => {
  const firstDeptId = snapshot.departments[0]?.id || '';
  return {
    doctorCode: `DCIM-${100 + snapshot.doctors.length + 1}`,
    nameBn: '',
    nameEn: '',
    photoUrl: '',
    departmentId: firstDeptId,
    specialistId: getFirstSpecialistForDept(snapshot, firstDeptId),
    degrees: 'MBBS',
    designationBn: 'কনসালটেন্ট',
    designationEn: 'Consultant',
    experienceYears: 5,
    buildingId: snapshot.buildings[0]?.id || '',
    floor: snapshot.buildings[0]?.floors[0] || 'Lift 1',
    roomNumber: '101',
    liftLevel: snapshot.buildings[0]?.floors[0] || 'Lift 1',
    workPlace: 'DCIMCH',
    freshVisitFee: '1000/=',
    followUpVisitFee: '',
    reportVisitFee: '',
    shiftLabel: 'Morning',
    serialPhone: '10651',
    roomExt: '',
    attnExt: '',
    doctorMobile: '',
    chamberOffNotice: '',
    advanceSerialAvailable: true,
    sameDaySerialAvailable: true,
    walkInSerialAvailable: true,
    isActive: true,
    treatedConditionsBn: '',
    treatedConditionsEn: '',
    notesBn: '',
    notesEn: '',
  };
};

const defaultSlotDraft = (buildingId: string, floor: string, roomNumber: string): InlineScheduleDraft => ({
  id: `slot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  days: [6, 0, 1, 2, 3, 4],
  startTime: '09:30',
  endTime: '13:30',
  chamberLabelBn: 'নিয়মিত চেম্বার',
  chamberLabelEn: 'Regular OPD Chamber',
  buildingId,
  floor,
  roomNumber,
});

function groupSchedulesToDrafts(schedules: WeeklySchedule[]): InlineScheduleDraft[] {
  if (schedules.length === 0) return [];
  const groups = new Map<string, InlineScheduleDraft>();
  for (const ws of schedules) {
    const key = `${ws.startTime}|${ws.endTime}|${ws.buildingId}|${ws.floor}|${ws.roomNumber}|${ws.chamberLabelEn}`;
    const existing = groups.get(key);
    if (existing) {
      if (!existing.days.includes(ws.dayOfWeek)) {
        existing.days.push(ws.dayOfWeek);
      }
    } else {
      groups.set(key, {
        id: ws.id,
        days: [ws.dayOfWeek],
        startTime: ws.startTime,
        endTime: ws.endTime,
        chamberLabelBn: ws.chamberLabelBn,
        chamberLabelEn: ws.chamberLabelEn,
        buildingId: ws.buildingId,
        floor: ws.floor,
        roomNumber: ws.roomNumber,
      });
    }
  }
  return Array.from(groups.values());
}

export const DoctorManagementModule: React.FC<DoctorManagementModuleProps> = ({
  snapshot,
  currentUser,
  lang,
  onSnapshotChange,
  onViewDoctor,
}) => {
  const today = getTodayIsoDate();
  const [listQuery, setListQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCopyMode, setIsCopyMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<Doctor, 'id'>>(() => emptyDoctor(snapshot));
  const [scheduleDrafts, setScheduleDrafts] = useState<InlineScheduleDraft[]>([]);
  const [leaveDrafts, setLeaveDrafts] = useState<InlineLeaveDraft[]>([]);
  const [newLeaveStart, setNewLeaveStart] = useState(today);
  const [newLeaveEnd, setNewLeaveEnd] = useState(today);
  const [newLeaveIsIndefinite, setNewLeaveIsIndefinite] = useState(false);
  const [newLeaveReason, setNewLeaveReason] = useState('');

  // Quick Off-Dates Modal directly from Doctor List
  const [offDatesDoctorId, setOffDatesDoctorId] = useState<string | null>(null);
  const [quickOffStart, setQuickOffStart] = useState(today);
  const [quickOffEnd, setQuickOffEnd] = useState(today);
  const [quickOffIsIndefinite, setQuickOffIsIndefinite] = useState(false);
  const [quickOffSingleDates, setQuickOffSingleDates] = useState<string[]>([]);
  const [quickOffPickDate, setQuickOffPickDate] = useState(today);
  const [quickOffReasonBn, setQuickOffReasonBn] = useState('ব্যক্তিগত কারণে চেম্বার বন্ধ');
  const [quickOffReasonEn, setQuickOffReasonEn] = useState('Chamber closed / On leave');

  const [showInlineSpec, setShowInlineSpec] = useState(false);
  const [newSpecBn, setNewSpecBn] = useState('');
  const [newSpecEn, setNewSpecEn] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [doctorToDelete, setDoctorToDelete] = useState<Doctor | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const filteredDoctors = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    return snapshot.doctors.filter((doc) => {
      if (deptFilter !== 'ALL' && doc.departmentId !== deptFilter) return false;
      if (!q) return true;
      const dept = snapshot.departments.find((d) => d.id === doc.departmentId);
      const hay = [
        doc.doctorCode,
        doc.nameBn,
        doc.nameEn,
        doc.serialPhone,
        doc.degrees,
        doc.treatedConditionsBn || '',
        doc.treatedConditionsEn || '',
        dept?.nameBn || '',
        dept?.nameEn || '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [snapshot.doctors, snapshot.departments, listQuery, deptFilter]);

  const openAdd = () => {
    const fresh = emptyDoctor(snapshot);
    if (deptFilter !== 'ALL') {
      const matchedSpec = snapshot.specialists.find((s) => s.departmentId === deptFilter);
      fresh.departmentId = deptFilter;
      fresh.specialistId = matchedSpec?.id || '';
    }
    setEditingId(null);
    setIsCopyMode(false);
    setForm(fresh);
    setScheduleDrafts([defaultSlotDraft(fresh.buildingId, fresh.floor, fresh.roomNumber)]);
    setLeaveDrafts([]);
    setNewLeaveStart(today);
    setNewLeaveEnd(today);
    setNewLeaveIsIndefinite(false);
    setNewLeaveReason('');
    setShowInlineSpec(false);
    setError('');
    setShowForm(true);
  };

  const openEdit = (doc: Doctor) => {
    setEditingId(doc.id);
    setIsCopyMode(false);
    const { id: _id, ...rest } = doc;
    setForm({
      ...rest,
      walkInSerialAvailable: doc.walkInSerialAvailable ?? true,
    });
    const existingWs = snapshot.weeklySchedules.filter((w) => w.doctorId === doc.id && w.isActive);
    const grouped = groupSchedulesToDrafts(existingWs);
    setScheduleDrafts(
      grouped.length > 0 ? grouped : [defaultSlotDraft(doc.buildingId, doc.floor, doc.roomNumber)]
    );
    const existingLeaves = snapshot.doctorLeaves
      .filter((l) => l.doctorId === doc.id)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .map((l) => ({
        id: l.id,
        startDate: l.startDate,
        endDate: l.endDate,
        isIndefinite: l.isIndefinite,
        reasonBn: l.reasonBn,
        reasonEn: l.reasonEn,
      }));
    setLeaveDrafts(existingLeaves);
    setNewLeaveStart(today);
    setNewLeaveEnd(today);
    setNewLeaveIsIndefinite(false);
    setNewLeaveReason('');
    setShowInlineSpec(false);
    setError('');
    setShowForm(true);
  };

  const openCopy = (doc: Doctor) => {
    setEditingId(null);
    setIsCopyMode(true);
    const { id: _id, ...rest } = doc;
    setForm({
      ...rest,
      walkInSerialAvailable: doc.walkInSerialAvailable ?? true,
      doctorCode: `DCIM-${100 + snapshot.doctors.length + 1}`,
      nameBn: '',
      nameEn: '',
      photoUrl: '',
    });
    const existingWs = snapshot.weeklySchedules.filter((w) => w.doctorId === doc.id && w.isActive);
    const grouped = groupSchedulesToDrafts(existingWs);
    setScheduleDrafts(
      grouped.length > 0 ? grouped : [defaultSlotDraft(doc.buildingId, doc.floor, doc.roomNumber)]
    );
    setLeaveDrafts([]);
    setNewLeaveStart(today);
    setNewLeaveEnd(today);
    setNewLeaveIsIndefinite(false);
    setNewLeaveReason('');
    setShowInlineSpec(false);
    setError('');
    setShowForm(true);
  };

  const openQuickOffDates = (doc: Doctor) => {
    setOffDatesDoctorId(doc.id);
    setQuickOffStart(today);
    setQuickOffEnd(today);
    setQuickOffIsIndefinite(false);
    setQuickOffSingleDates([]);
    setQuickOffPickDate(today);
    setQuickOffReasonBn('ব্যক্তিগত কারণে চেম্বার বন্ধ');
    setQuickOffReasonEn('Chamber closed / On leave');
  };

  const handleDepartmentChange = (newDeptId: string) => {
    const matchingSpec = getFirstSpecialistForDept(snapshot, newDeptId);
    setForm((prev) => ({
      ...prev,
      departmentId: newDeptId,
      specialistId: matchingSpec,
    }));
    setShowInlineSpec(false);
  };

  const handleAddInlineSpecialist = async () => {
    if (!newSpecBn.trim() && !newSpecEn.trim()) return;
    const bn = newSpecBn.trim() || newSpecEn.trim();
    const en = newSpecEn.trim() || newSpecBn.trim();
    const created: Specialist = {
      id: `spec-${Date.now()}`,
      departmentId: form.departmentId,
      titleBn: bn,
      titleEn: en,
    };
    const next = await saveSnapshotWithLog(
      currentUser,
      { ...snapshot, specialists: [...snapshot.specialists, created] },
      'CREATE',
      'SPECIALIST',
      created.id,
      `নতুন বিশেষজ্ঞ যোগ: ${created.titleBn}`,
      `Added specialist: ${created.titleEn}`
    );
    onSnapshotChange(next);
    setForm((prev) => ({ ...prev, specialistId: created.id }));
    setNewSpecBn('');
    setNewSpecEn('');
    setShowInlineSpec(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, photoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleDraftDay = (draftId: string, dayIdx: number) => {
    setScheduleDrafts((prev) =>
      prev.map((d) => {
        if (d.id !== draftId) return d;
        const exists = d.days.includes(dayIdx);
        return {
          ...d,
          days: exists ? d.days.filter((x) => x !== dayIdx) : [...d.days, dayIdx],
        };
      })
    );
  };

  const updateDraftField = <K extends keyof InlineScheduleDraft>(
    draftId: string,
    field: K,
    value: InlineScheduleDraft[K]
  ) => {
    setScheduleDrafts((prev) =>
      prev.map((d) => (d.id === draftId ? { ...d, [field]: value } : d))
    );
  };

  const addLeaveDraftToForm = () => {
    if (!newLeaveStart) return;
    const safeEnd = newLeaveIsIndefinite
      ? '2028-12-31'
      : !newLeaveEnd || newLeaveEnd < newLeaveStart
      ? newLeaveStart
      : newLeaveEnd;
    const reasonText = newLeaveReason.trim();
    setLeaveDrafts((prev) => [
      ...prev,
      {
        id: `lv-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        startDate: newLeaveStart,
        endDate: safeEnd,
        isIndefinite: newLeaveIsIndefinite || undefined,
        reasonBn: reasonText || (newLeaveIsIndefinite ? 'পরবর্তী নোটিশ না দেওয়া পর্যন্ত চেম্বার বন্ধ' : 'ব্যক্তিগত কারণে চেম্বার বন্ধ'),
        reasonEn: reasonText || (newLeaveIsIndefinite ? 'Chamber closed until further notice' : 'Chamber closed / On leave'),
      },
    ]);
    setNewLeaveReason('');
    setNewLeaveIsIndefinite(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeBn = form.nameBn.trim() || form.nameEn.trim();
    const safeEn = form.nameEn.trim() || form.nameBn.trim();
    const safePhone = form.serialPhone.trim() || '10651';
    if (!safeBn) {
      setError(t(lang, 'requiredField'));
      return;
    }

    const targetDoctorId = editingId || `doc-${Date.now()}`;
    const validSpecialist = snapshot.specialists.find(
      (s) => s.id === form.specialistId && s.departmentId === form.departmentId
    );
    const cleanedForm: Omit<Doctor, 'id'> = {
      ...form,
      nameBn: safeBn,
      nameEn: safeEn,
      serialPhone: safePhone,
      liftLevel: form.floor,
      specialistId: validSpecialist ? validSpecialist.id : '',
    };

    const updatedDoctors = editingId
      ? snapshot.doctors.map((d) => (d.id === editingId ? { ...cleanedForm, id: editingId } : d))
      : [{ ...cleanedForm, id: targetDoctorId }, ...snapshot.doctors];

    const otherSchedules = snapshot.weeklySchedules.filter((w) => w.doctorId !== targetDoctorId);
    const generatedSchedules: WeeklySchedule[] = [];
    scheduleDrafts.forEach((draft, idx) => {
      draft.days.forEach((dayIdx) => {
        generatedSchedules.push({
          id: `ws-${targetDoctorId}-${idx}-${dayIdx}-${Date.now()}`,
          doctorId: targetDoctorId,
          chamberLabelBn: draft.chamberLabelBn || 'নিয়মিত চেম্বার',
          chamberLabelEn: draft.chamberLabelEn || 'Regular Chamber',
          buildingId: draft.buildingId || cleanedForm.buildingId,
          floor: draft.floor || cleanedForm.floor,
          roomNumber: draft.roomNumber || cleanedForm.roomNumber,
          dayOfWeek: dayIdx,
          startTime: draft.startTime,
          endTime: draft.endTime,
          validFrom: '2026-01-01',
          validUntil: '2028-12-31',
          isActive: true,
        });
      });
    });

    const otherLeaves = snapshot.doctorLeaves.filter((l) => l.doctorId !== targetDoctorId);
    const updatedLeaves: DoctorLeave[] = [
      ...leaveDrafts.map((l) => ({
        id: l.id,
        doctorId: targetDoctorId,
        startDate: l.startDate,
        endDate: l.isIndefinite ? '2028-12-31' : l.endDate < l.startDate ? l.startDate : l.endDate,
        isIndefinite: l.isIndefinite || undefined,
        reasonBn: l.reasonBn,
        reasonEn: l.reasonEn,
      })),
      ...otherLeaves,
    ];

    const next = await saveSnapshotWithLog(
      currentUser,
      {
        ...snapshot,
        doctors: updatedDoctors,
        weeklySchedules: [...generatedSchedules, ...otherSchedules],
        doctorLeaves: updatedLeaves,
      },
      editingId ? 'UPDATE' : 'CREATE',
      'DOCTOR',
      targetDoctorId,
      editingId
        ? `${cleanedForm.nameBn} এর তথ্য, চেম্বার সময়সূচি ও ছুটির তারিখ হালনাগাদ করা হয়েছে`
        : `নতুন ডাক্তার ও সময়সূচি যোগ করা হয়েছে: ${cleanedForm.nameBn}`,
      editingId
        ? `Updated doctor, schedule & off dates: ${cleanedForm.nameEn}`
        : `Added new doctor & schedule: ${cleanedForm.nameEn}`
    );
    onSnapshotChange(next);
    setShowForm(false);
    showToast(
      editingId
        ? lang === 'bn'
          ? 'ডাক্তারের তথ্য হালনাগাদ হয়েছে'
          : 'Doctor updated'
        : lang === 'bn'
        ? 'নতুন ডাক্তার যোগ হয়েছে'
        : 'Doctor added'
    );
  };

  const handleSaveQuickRange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offDatesDoctorId || !quickOffStart) return;
    const doc = snapshot.doctors.find((d) => d.id === offDatesDoctorId);
    const safeEnd = quickOffIsIndefinite
      ? '2028-12-31'
      : !quickOffEnd || quickOffEnd < quickOffStart
      ? quickOffStart
      : quickOffEnd;

    const newLeave: DoctorLeave = {
      id: `lv-${Date.now()}`,
      doctorId: offDatesDoctorId,
      startDate: quickOffStart,
      endDate: safeEnd,
      isIndefinite: quickOffIsIndefinite || undefined,
      reasonBn: quickOffReasonBn.trim() || (quickOffIsIndefinite ? 'পরবর্তী নোটিশ না দেওয়া পর্যন্ত চেম্বার বন্ধ' : 'ব্যক্তিগত কারণে চেম্বার বন্ধ'),
      reasonEn: quickOffReasonEn.trim() || (quickOffIsIndefinite ? 'Chamber closed until further notice' : 'Chamber closed / On leave'),
    };

    const next = await saveSnapshotWithLog(
      currentUser,
      {
        ...snapshot,
        doctorLeaves: [newLeave, ...snapshot.doctorLeaves],
      },
      'CREATE',
      'DOCTOR_LEAVE',
      newLeave.id,
      `${doc?.nameBn || ''} এর বন্ধের তারিখ যোগ: ${newLeave.isIndefinite ? 'অনির্দিষ্টকাল' : `${newLeave.startDate} – ${newLeave.endDate}`}`,
      `Added off dates for ${doc?.nameEn || ''}: ${newLeave.isIndefinite ? 'Until further notice' : `${newLeave.startDate} – ${newLeave.endDate}`}`
    );
    onSnapshotChange(next);
    setQuickOffIsIndefinite(false);
  };

  const handleSaveQuickSpecificDates = async () => {
    if (!offDatesDoctorId || quickOffSingleDates.length === 0) return;
    const doc = snapshot.doctors.find((d) => d.id === offDatesDoctorId);
    const stamp = Date.now();
    const added: DoctorLeave[] = quickOffSingleDates.map((dStr, i) => ({
      id: `lv-${stamp}-${i}`,
      doctorId: offDatesDoctorId,
      startDate: dStr,
      endDate: dStr,
      reasonBn: quickOffReasonBn.trim() || 'নির্ধারিত তারিখে চেম্বার বন্ধ',
      reasonEn: quickOffReasonEn.trim() || 'Chamber closed on selected date',
    }));

    const next = await saveSnapshotWithLog(
      currentUser,
      {
        ...snapshot,
        doctorLeaves: [...added, ...snapshot.doctorLeaves],
      },
      'CREATE',
      'DOCTOR_LEAVE',
      offDatesDoctorId,
      `${doc?.nameBn || ''} এর ${added.length}টি বন্ধের তারিখ যোগ করা হয়েছে`,
      `Added ${added.length} off dates for ${doc?.nameEn || ''}`
    );
    onSnapshotChange(next);
    setQuickOffSingleDates([]);
  };

  const handleDeleteQuickLeave = async (lv: DoctorLeave) => {
    const doc = snapshot.doctors.find((d) => d.id === lv.doctorId);
    const next = await saveSnapshotWithLog(
      currentUser,
      {
        ...snapshot,
        doctorLeaves: snapshot.doctorLeaves.filter((x) => x.id !== lv.id),
      },
      'DELETE',
      'DOCTOR_LEAVE',
      lv.id,
      `${doc?.nameBn || ''} এর ছুটির তারিখ (${lv.startDate}) বাতিল করা হয়েছে`,
      `Removed off date (${lv.startDate}) for ${doc?.nameEn || ''}`
    );
    onSnapshotChange(next);
  };

  const confirmDeleteDoctor = async () => {
    if (!doctorToDelete) return;
    const doc = doctorToDelete;
    setDoctorToDelete(null);

    const nextDoctors = snapshot.doctors.filter((d) => d.id !== doc.id);
    const nextSchedules = snapshot.weeklySchedules.filter((s) => s.doctorId !== doc.id);
    const nextLeaves = snapshot.doctorLeaves.filter((l) => l.doctorId !== doc.id);
    const nextOverrides = snapshot.scheduleOverrides.filter((o) => o.doctorId !== doc.id);

    const next = await saveSnapshotWithLog(
      currentUser,
      {
        ...snapshot,
        doctors: nextDoctors,
        weeklySchedules: nextSchedules,
        doctorLeaves: nextLeaves,
        scheduleOverrides: nextOverrides,
      },
      'DELETE',
      'DOCTOR',
      doc.id,
      `ডাক্তার মুছে ফেলা হয়েছে: ${doc.nameBn}`,
      `Deleted doctor: ${doc.nameEn}`
    );
    onSnapshotChange(next);
    showToast(lang === 'bn' ? 'ডাক্তার মুছে ফেলা হয়েছে' : 'Doctor deleted');
  };

  const deptSpecialists = snapshot.specialists.filter(
    (s) => s.departmentId === form.departmentId
  );

  const selectedBuilding = snapshot.buildings.find((b) => b.id === form.buildingId);
  const offDatesDoctor = offDatesDoctorId
    ? snapshot.doctors.find((d) => d.id === offDatesDoctorId) || null
    : null;
  const offDatesDoctorLeaves = offDatesDoctorId
    ? snapshot.doctorLeaves
        .filter((l) => l.doctorId === offDatesDoctorId)
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
    : [];

  return (
    <div className="space-y-5">
      {toast && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(doctorToDelete)}
        lang={lang}
        itemLabel={doctorToDelete ? (lang === 'bn' ? doctorToDelete.nameBn : doctorToDelete.nameEn) : ''}
        onCancel={() => setDoctorToDelete(null)}
        onConfirm={confirmDeleteDoctor}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-[#0F294A] dark:text-white">
          {t(lang, 'modDoctors')} ({localizeNumber(filteredDoctors.length, lang)})
        </h2>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={listQuery}
              onChange={(e) => setListQuery(e.target.value)}
              placeholder={lang === 'bn' ? 'ডাক্তার বা বিভাগ খুঁজুন...' : 'Filter doctors...'}
              className="min-h-[42px] pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs w-44 sm:w-52"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label={t(lang, 'department')}
            className="min-h-[42px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-100 max-w-[210px]"
          >
            <option value="ALL">{t(lang, 'allDepartments')}</option>
            {snapshot.departments.map((d) => (
              <option key={d.id} value={d.id}>
                {lang === 'bn' ? d.nameBn : d.nameEn}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openAdd}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0F294A] hover:bg-[#173A66] dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t(lang, 'addNew')}</span>
          </button>
        </div>
      </div>

      {/* Doctor Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4 font-semibold">{t(lang, 'doctorId')}</th>
                <th className="py-3 px-4 font-semibold">{lang === 'bn' ? 'ডাক্তার' : 'Doctor'}</th>
                <th className="py-3 px-4 font-semibold">{t(lang, 'department')}</th>
                <th className="py-3 px-4 font-semibold">{t(lang, 'chamberScheduleSetup')}</th>
                <th className="py-3 px-4 font-semibold">{t(lang, 'offDatesLabel')}</th>
                <th className="py-3 px-4 font-semibold">{t(lang, 'serialPhone')}</th>
                <th className="py-3 px-4 font-semibold text-right">{lang === 'bn' ? 'অ্যাকশন' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredDoctors.map((doc) => {
                const dept = snapshot.departments.find((d) => d.id === doc.departmentId);
                const docRanges = groupWeeklySchedules(
                  snapshot.weeklySchedules.filter((w) => w.doctorId === doc.id && w.isActive)
                );
                const upcomingLeaves = snapshot.doctorLeaves
                  .filter((l) => l.doctorId === doc.id && (l.isIndefinite || l.endDate >= today))
                  .sort((a, b) => a.startDate.localeCompare(b.startDate));
                const isOnLeaveToday = upcomingLeaves.some(
                  (lv) => lv.isIndefinite || (lv.startDate <= today && lv.endDate >= today)
                );
                return (
                  <tr
                    key={doc.id}
                    className={
                      isOnLeaveToday || !doc.isActive
                        ? 'bg-red-50/75 dark:bg-red-950/25 hover:bg-red-50 dark:hover:bg-red-950/35'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }
                  >
                    <td
                      className={`py-3 px-4 font-mono-tabular text-xs font-semibold ${
                        isOnLeaveToday || !doc.isActive
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {doc.doctorCode}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onViewDoctor(doc.id)}
                        className="flex items-center gap-3 text-left hover:underline"
                      >
                        <DoctorAvatar doctor={doc} size="sm" />
                        <div>
                          <div
                            className={`font-bold ${
                              isOnLeaveToday || !doc.isActive
                                ? 'text-red-900 dark:text-red-200'
                                : 'text-[#0A2447] dark:text-white'
                            }`}
                          >
                            {lang === 'bn' ? doc.nameBn : doc.nameEn}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{doc.degrees}</div>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {dept ? (lang === 'bn' ? dept.nameBn : dept.nameEn) : ''}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {docRanges.length > 0 ? (
                        <div className="space-y-1">
                          {docRanges.map((grp) => (
                            <div key={grp.key}>
                              <div className="font-medium">{formatDayRange(grp.days, lang, DAY_NAMES)}</div>
                              <div className="text-[11px] font-mono-tabular text-slate-500">
                                {formatTime12h(grp.startTime, lang)} – {formatTime12h(grp.endTime, lang)}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {upcomingLeaves.length > 0 ? (
                        <div className="space-y-1 font-mono-tabular">
                          {upcomingLeaves.slice(0, 2).map((lv) => {
                            const activeNow = lv.isIndefinite || (lv.startDate <= today && lv.endDate >= today);
                            return (
                              <div
                                key={lv.id}
                                className={
                                  activeNow
                                    ? 'text-red-700 dark:text-red-400 font-bold'
                                    : 'text-amber-700 dark:text-amber-300'
                                }
                              >
                                {lv.isIndefinite
                                  ? lang === 'bn'
                                    ? 'অনির্দিষ্টকাল'
                                    : 'Until notice'
                                  : lv.startDate === lv.endDate
                                  ? lv.startDate
                                  : `${lv.startDate} → ${lv.endDate}`}
                              </div>
                            );
                          })}
                          {upcomingLeaves.length > 2 && (
                            <div className="text-[11px] font-sans text-slate-500">
                              +{upcomingLeaves.length - 2} {lang === 'bn' ? 'টি আরও' : 'more'}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-slate-700 dark:text-slate-300">
                      {doc.serialPhone}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openQuickOffDates(doc)}
                          title={t(lang, 'manageOffDates')}
                          className={`min-h-[38px] px-2.5 rounded-lg border flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${
                            isOnLeaveToday
                              ? 'border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 bg-red-100/70 dark:bg-red-950/60 hover:bg-red-100'
                              : 'border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50'
                          }`}
                        >
                          <CalendarOff className="w-3.5 h-3.5" />
                          <span className="hidden xl:inline">{t(lang, 'offDatesLabel')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openCopy(doc)}
                          title={t(lang, 'copyDoctorTitle')}
                          className="min-h-[38px] px-2.5 rounded-lg border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 flex items-center gap-1 text-xs font-semibold"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span className="hidden xl:inline">{t(lang, 'duplicateDoctor')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(doc)}
                          aria-label={t(lang, 'edit')}
                          className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDoctorToDelete(doc)}
                          aria-label={t(lang, 'delete')}
                          className="min-h-[38px] min-w-[38px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Off-Dates / Leave Modal Directly from Doctor List */}
      {offDatesDoctor && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 my-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#0A2447] dark:text-white">
                  {t(lang, 'manageOffDates')}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {lang === 'bn' ? offDatesDoctor.nameBn : offDatesDoctor.nameEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOffDatesDoctorId(null)}
                className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Option A: Date Range (kobe theke kobe porjonto off) */}
            <form
              onSubmit={handleSaveQuickRange}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="text-xs font-bold text-[#0A2447] dark:text-sky-300">
                {lang === 'bn'
                  ? '১. কবে থেকে কবে পর্যন্ত বন্ধ থাকবে (তারিখ রেঞ্জ)'
                  : '1. Off Date Range (From – Until)'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {t(lang, 'offFromDate')}
                  </label>
                  <input
                    type="date"
                    value={quickOffStart}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuickOffStart(val);
                      if (quickOffEnd < val) setQuickOffEnd(val);
                    }}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {t(lang, 'offToDate')}
                  </label>
                  <input
                    type="date"
                    value={quickOffEnd}
                    min={quickOffStart}
                    disabled={quickOffIsIndefinite}
                    onChange={(e) => setQuickOffEnd(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular text-xs disabled:opacity-45"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-red-700 dark:text-red-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={quickOffIsIndefinite}
                  onChange={(e) => setQuickOffIsIndefinite(e.target.checked)}
                />
                <span>{t(lang, 'untilFurtherNotice')}</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {t(lang, 'offReasonLabel')} (বাংলা)
                  </label>
                  <input
                    type="text"
                    value={quickOffReasonBn}
                    onChange={(e) => setQuickOffReasonBn(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {t(lang, 'offReasonLabel')} (English)
                  </label>
                  <input
                    type="text"
                    value={quickOffReasonEn}
                    onChange={(e) => setQuickOffReasonEn(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0A2447] hover:bg-[#13315C] dark:bg-sky-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t(lang, 'addOffDateRange')}</span>
              </button>
            </form>

            {/* Option B: Pick Multiple Specific Non-Chamber Dates */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="text-xs font-bold text-[#0A2447] dark:text-sky-300">
                {lang === 'bn'
                  ? '২. নির্দিষ্ট যে যে তারিখে চেম্বার করবেন না'
                  : '2. Specific Non-Chamber Dates'}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={quickOffPickDate}
                  onChange={(e) => setQuickOffPickDate(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (quickOffPickDate && !quickOffSingleDates.includes(quickOffPickDate)) {
                      setQuickOffSingleDates((prev) => [...prev, quickOffPickDate].sort());
                    }
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {lang === 'bn' ? '+ তারিখ বাছাই করুন' : '+ Pick Date'}
                </button>
                {quickOffSingleDates.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSaveQuickSpecificDates}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                  >
                    {lang === 'bn'
                      ? `${localizeNumber(quickOffSingleDates.length, 'bn')}টি তারিখ সংরক্ষণ করুন`
                      : `Save ${quickOffSingleDates.length} Dates`}
                  </button>
                )}
              </div>

              {quickOffSingleDates.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1 text-xs">
                  {quickOffSingleDates.map((dStr) => (
                    <button
                      key={dStr}
                      type="button"
                      onClick={() =>
                        setQuickOffSingleDates((prev) => prev.filter((x) => x !== dStr))
                      }
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-mono-tabular inline-flex items-center gap-1.5"
                    >
                      <span>{dStr}</span>
                      <X className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Existing Off Dates List */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {lang === 'bn'
                  ? `সংরক্ষিত ছুটির তারিখসমূহ (${localizeNumber(offDatesDoctorLeaves.length, 'bn')})`
                  : `Saved Off Dates (${offDatesDoctorLeaves.length})`}
              </div>
              {offDatesDoctorLeaves.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'bn' ? 'কোনো ছুটির তারিখ নির্ধারিত নেই।' : 'No off dates scheduled.'}
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {offDatesDoctorLeaves.map((lv) => (
                    <div
                      key={lv.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 bg-white dark:bg-slate-900 text-xs"
                    >
                      <div>
                        <div className="font-mono-tabular font-bold text-amber-800 dark:text-amber-300">
                          {lv.isIndefinite
                            ? t(lang, 'untilFurtherNotice')
                            : lv.startDate === lv.endDate
                            ? lv.startDate
                            : `${lv.startDate} → ${lv.endDate}`}
                        </div>
                        <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                          {lang === 'bn' ? lv.reasonBn : lv.reasonEn}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuickLeave(lv)}
                        aria-label={t(lang, 'delete')}
                        className="min-h-[36px] min-w-[36px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit / Copy Doctor Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 my-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-[#0A2447] dark:text-white">
                {editingId
                  ? `${t(lang, 'edit')} — ${t(lang, 'modDoctors')}`
                  : isCopyMode
                  ? t(lang, 'copyDoctorTitle')
                  : `${t(lang, 'addNew')} — ${t(lang, 'modDoctors')}`}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'doctorId')}</label>
                  <input
                    type="text"
                    value={form.doctorCode}
                    onChange={(e) => setForm({ ...form, doctorCode: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === 'bn' ? 'প্রোফাইল ছবি (অফলাইন আপলোড)' : 'Profile Photo (Offline Upload)'}
                  </label>
                  <label className="min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex items-center gap-2 cursor-pointer text-xs">
                    <Upload className="w-4 h-4 text-sky-600" />
                    <span className="truncate">
                      {form.photoUrl
                        ? lang === 'bn'
                          ? 'ছবি যুক্ত আছে'
                          : 'Photo selected'
                        : lang === 'bn'
                        ? 'ছবি নির্বাচন করুন'
                        : 'Choose Image'}
                    </span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === 'bn' ? 'নাম (বাংলা) *' : 'Name (Bangla) *'}
                  </label>
                  <input
                    type="text"
                    value={form.nameBn}
                    onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                    placeholder={lang === 'bn' ? 'যেমন: ডা. মোঃ ...' : 'e.g. Dr. ...'}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === 'bn' ? 'নাম (ইংরেজি) *' : 'Name (English) *'}
                  </label>
                  <input
                    type="text"
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    placeholder="e.g. Dr. Md. ..."
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'department')}</label>
                  <select
                    value={form.departmentId}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    {snapshot.departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {lang === 'bn' ? d.nameBn : d.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold">{t(lang, 'specialist')}</label>
                    <button
                      type="button"
                      onClick={() => setShowInlineSpec((v) => !v)}
                      className="text-[11px] font-semibold text-sky-700 dark:text-sky-400 hover:underline"
                    >
                      {t(lang, 'addInlineSpecialist')}
                    </button>
                  </div>

                  <select
                    value={form.specialistId}
                    onChange={(e) => setForm({ ...form, specialistId: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    {deptSpecialists.length === 0 ? (
                      <option value="">{t(lang, 'noSpecialistInDept')}</option>
                    ) : (
                      deptSpecialists.map((s) => (
                        <option key={s.id} value={s.id}>
                          {lang === 'bn' ? s.titleBn : s.titleEn}
                        </option>
                      ))
                    )}
                  </select>

                  {showInlineSpec && (
                    <div className="mt-2 p-2.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/30 space-y-2">
                      <input
                        type="text"
                        value={newSpecBn}
                        onChange={(e) => setNewSpecBn(e.target.value)}
                        placeholder={lang === 'bn' ? 'বিশেষজ্ঞের নাম (বাংলা)' : 'Specialist (Bangla)'}
                        className="w-full min-h-[36px] px-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                      <input
                        type="text"
                        value={newSpecEn}
                        onChange={(e) => setNewSpecEn(e.target.value)}
                        placeholder={lang === 'bn' ? 'বিশেষজ্ঞের নাম (ইংরেজি)' : 'Specialist (English)'}
                        className="w-full min-h-[36px] px-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowInlineSpec(false)}
                          className="px-2.5 py-1 text-xs rounded border border-slate-300 dark:border-slate-700"
                        >
                          {t(lang, 'cancel')}
                        </button>
                        <button
                          type="button"
                          onClick={handleAddInlineSpecialist}
                          className="px-3 py-1 text-xs rounded bg-[#0A2447] dark:bg-sky-600 text-white font-semibold"
                        >
                          {t(lang, 'save')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'degrees')}</label>
                  <input
                    type="text"
                    value={form.degrees}
                    onChange={(e) => setForm({ ...form, degrees: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {t(lang, 'experience')} ({t(lang, 'years')})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === 'bn' ? 'পদবি (বাংলা)' : 'Designation (Bangla)'}
                  </label>
                  <input
                    type="text"
                    value={form.designationBn}
                    onChange={(e) => setForm({ ...form, designationBn: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === 'bn' ? 'পদবি (ইংরেজি)' : 'Designation (English)'}
                  </label>
                  <input
                    type="text"
                    value={form.designationEn}
                    onChange={(e) => setForm({ ...form, designationEn: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>

                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {lang === 'bn'
                        ? 'যেসব রোগের চিকিৎসা করেন (বাংলা, কমা দিয়ে লিখুন)'
                        : 'Conditions Treated (Bangla, comma-separated)'}
                    </label>
                    <textarea
                      rows={2}
                      value={form.treatedConditionsBn || ''}
                      onChange={(e) => setForm({ ...form, treatedConditionsBn: e.target.value })}
                      placeholder={lang === 'bn' ? 'যেমন: বুক ব্যথা, উচ্চ রক্তচাপ, ডায়াবেটিস' : 'e.g. বুক ব্যথা, উচ্চ রক্তচাপ'}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {lang === 'bn'
                        ? 'যেসব রোগের চিকিৎসা করেন (ইংরেজি, কমা দিয়ে লিখুন)'
                        : 'Conditions Treated (English, comma-separated)'}
                    </label>
                    <textarea
                      rows={2}
                      value={form.treatedConditionsEn || ''}
                      onChange={(e) => setForm({ ...form, treatedConditionsEn: e.target.value })}
                      placeholder="e.g. Chest Pain, Hypertension, Diabetes"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'workPlace')}</label>
                  <input
                    type="text"
                    value={form.workPlace || ''}
                    onChange={(e) => setForm({ ...form, workPlace: e.target.value })}
                    placeholder="e.g. DCIMCH, DMCH, NICVD"
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold mb-1">{t(lang, 'freshVisit')}</label>
                    <input
                      type="text"
                      value={form.freshVisitFee || ''}
                      onChange={(e) => setForm({ ...form, freshVisitFee: e.target.value })}
                      placeholder="1000/="
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">{t(lang, 'shift')}</label>
                    <select
                      value={form.shiftLabel || 'Morning'}
                      onChange={(e) => setForm({ ...form, shiftLabel: e.target.value })}
                      className="w-full min-h-[42px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="Morning">Morning</option>
                      <option value="Evening">Evening</option>
                      <option value="Morning & Evening">Morning &amp; Evening</option>
                      <option value="On Call">On Call</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'followUpVisit')}</label>
                  <input
                    type="text"
                    value={form.followUpVisitFee || ''}
                    onChange={(e) => setForm({ ...form, followUpVisitFee: e.target.value })}
                    placeholder="700/="
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'reportVisit')}</label>
                  <input
                    type="text"
                    value={form.reportVisitFee || ''}
                    onChange={(e) => setForm({ ...form, reportVisitFee: e.target.value })}
                    placeholder="500/="
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'building')}</label>
                  <select
                    value={form.buildingId}
                    onChange={(e) => {
                      const nextBldId = e.target.value;
                      const bld = snapshot.buildings.find((b) => b.id === nextBldId);
                      const nextFloor = bld?.floors[0] || form.floor;
                      setForm({
                        ...form,
                        buildingId: nextBldId,
                        floor: nextFloor,
                        liftLevel: nextFloor,
                      });
                      setScheduleDrafts((prev) =>
                        prev.map((d) => ({ ...d, buildingId: nextBldId, floor: nextFloor }))
                      );
                    }}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    {snapshot.buildings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {lang === 'bn' ? b.nameBn : b.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold mb-1">{t(lang, 'liftLevel')}</label>
                    <select
                      value={form.floor}
                      onChange={(e) => {
                        const nextFloor = e.target.value;
                        setForm({ ...form, floor: nextFloor, liftLevel: nextFloor });
                        setScheduleDrafts((prev) =>
                          prev.map((d) => ({ ...d, floor: nextFloor }))
                        );
                      }}
                      className="w-full min-h-[42px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      {(selectedBuilding?.floors || ['Lift 1', 'Lift 2', 'Lift 3']).map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">{t(lang, 'room')}</label>
                    <input
                      type="text"
                      value={form.roomNumber}
                      onChange={(e) => {
                        const nextRoom = e.target.value;
                        setForm({ ...form, roomNumber: nextRoom });
                        setScheduleDrafts((prev) =>
                          prev.map((d) => ({ ...d, roomNumber: nextRoom }))
                        );
                      }}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'serialPhone')} *</label>
                  <input
                    type="tel"
                    value={form.serialPhone}
                    onChange={(e) => setForm({ ...form, serialPhone: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'doctorMobile')}</label>
                  <input
                    type="tel"
                    value={form.doctorMobile || ''}
                    onChange={(e) => setForm({ ...form, doctorMobile: e.target.value })}
                    placeholder="01XXXXXXXXX"
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold mb-1">{t(lang, 'roomExt')}</label>
                    <input
                      type="text"
                      value={form.roomExt || ''}
                      onChange={(e) => setForm({ ...form, roomExt: e.target.value })}
                      placeholder="1181"
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">{t(lang, 'attnExt')}</label>
                    <input
                      type="text"
                      value={form.attnExt || ''}
                      onChange={(e) => setForm({ ...form, attnExt: e.target.value })}
                      placeholder="1182"
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'chamberNotice')}</label>
                  <input
                    type="text"
                    value={form.chamberOffNotice || ''}
                    onChange={(e) => setForm({ ...form, chamberOffNotice: e.target.value })}
                    placeholder={lang === 'bn' ? 'যদি বিশেষ কোনো চেম্বার নোটিশ থাকে...' : 'Optional chamber notice...'}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-4">
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.walkInSerialAvailable ?? true}
                      onChange={(e) => setForm({ ...form, walkInSerialAvailable: e.target.checked })}
                    />
                    <span>{t(lang, 'walkInSerial')}</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.sameDaySerialAvailable}
                      onChange={(e) => setForm({ ...form, sameDaySerialAvailable: e.target.checked })}
                    />
                    <span>{t(lang, 'sameDaySerial')}</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.advanceSerialAvailable}
                      onChange={(e) => setForm({ ...form, advanceSerialAvailable: e.target.checked })}
                    />
                    <span>{t(lang, 'advanceSerial')}</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    />
                    <span>{t(lang, 'activeDoctor')}</span>
                  </label>
                </div>
              </div>

              {/* Inline Chamber Visiting Days & Times Builder */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#0A2447] dark:text-white">
                    {t(lang, 'chamberScheduleSetup')}
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      setScheduleDrafts((prev) => [
                        ...prev,
                        defaultSlotDraft(form.buildingId, form.floor, form.roomNumber),
                      ])
                    }
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300 text-xs font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t(lang, 'addScheduleSlot')}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {scheduleDrafts.map((draft, idx) => (
                    <div
                      key={draft.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {lang === 'bn' ? `চেম্বার স্লট ${localizeNumber(idx + 1, 'bn')}` : `Chamber Slot ${idx + 1}`}
                        </span>
                        {scheduleDrafts.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setScheduleDrafts((prev) => prev.filter((x) => x.id !== draft.id))
                            }
                            className="text-xs text-red-600 dark:text-red-400 hover:underline"
                          >
                            {t(lang, 'delete')}
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={t(lang, 'fromDay')}
                          value={WEEK_ORDER.find((d) => draft.days.includes(d)) ?? 6}
                          onChange={(e) => {
                            const fromD = Number(e.target.value);
                            const orderedSelected = WEEK_ORDER.filter((d) => draft.days.includes(d));
                            const toD = orderedSelected[orderedSelected.length - 1] ?? 4;
                            updateDraftField(draft.id, 'days', getDaysInRange(fromD, toD));
                          }}
                          className="min-h-[36px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
                        >
                          {WEEK_ORDER.map((d) => (
                            <option key={d} value={d}>
                              {lang === 'bn' ? DAY_NAMES[d].bn : DAY_NAMES[d].en}
                            </option>
                          ))}
                        </select>
                        <span className="text-xs text-slate-500">→</span>
                        <select
                          aria-label={t(lang, 'toDay')}
                          value={
                            (() => {
                              const ordered = WEEK_ORDER.filter((d) => draft.days.includes(d));
                              return ordered[ordered.length - 1] ?? 4;
                            })()
                          }
                          onChange={(e) => {
                            const toD = Number(e.target.value);
                            const fromD = WEEK_ORDER.find((d) => draft.days.includes(d)) ?? 6;
                            updateDraftField(draft.id, 'days', getDaysInRange(fromD, toD));
                          }}
                          className="min-h-[36px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
                        >
                          {WEEK_ORDER.map((d) => (
                            <option key={d} value={d}>
                              {lang === 'bn' ? DAY_NAMES[d].bn : DAY_NAMES[d].en}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => updateDraftField(draft.id, 'days', [6, 0, 1, 2, 3, 4])}
                          className="min-h-[34px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {lang === 'bn' ? 'শনি – বৃহঃ' : 'Sat – Thu'}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateDraftField(draft.id, 'days', [6, 0, 1, 2, 3])}
                          className="min-h-[34px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {lang === 'bn' ? 'শনি – বুধ' : 'Sat – Wed'}
                        </button>
                        <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-400 ml-auto">
                          {formatDayRange(draft.days, lang, DAY_NAMES)}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {WEEK_ORDER.map((dayIdx) => {
                          const active = draft.days.includes(dayIdx);
                          return (
                            <button
                              key={dayIdx}
                              type="button"
                              onClick={() => toggleDraftDay(draft.id, dayIdx)}
                              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                                active
                                  ? 'bg-[#0A2447] border-[#0A2447] text-white dark:bg-sky-600 dark:border-sky-600'
                                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {lang === 'bn' ? DAY_NAMES[dayIdx].shortBn : DAY_NAMES[dayIdx].shortEn}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            {lang === 'bn' ? 'শুরুর সময়' : 'Start Time'}
                          </label>
                          <input
                            type="time"
                            value={draft.startTime}
                            onChange={(e) => updateDraftField(draft.id, 'startTime', e.target.value)}
                            className="w-full min-h-[38px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            {lang === 'bn' ? 'শেষ সময়' : 'End Time'}
                          </label>
                          <input
                            type="time"
                            value={draft.endTime}
                            onChange={(e) => updateDraftField(draft.id, 'endTime', e.target.value)}
                            className="w-full min-h-[38px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            {t(lang, 'room')}
                          </label>
                          <input
                            type="text"
                            value={draft.roomNumber}
                            onChange={(e) => updateDraftField(draft.id, 'roomNumber', e.target.value)}
                            className="w-full min-h-[38px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            {lang === 'bn' ? 'স্লটের নাম' : 'Session Label'}
                          </label>
                          <input
                            type="text"
                            value={lang === 'bn' ? draft.chamberLabelBn : draft.chamberLabelEn}
                            onChange={(e) =>
                              updateDraftField(
                                draft.id,
                                lang === 'bn' ? 'chamberLabelBn' : 'chamberLabelEn',
                                e.target.value
                              )
                            }
                            className="w-full min-h-[38px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Inline Off Dates / Leave Dates Editor inside Doctor Edit Form */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-[#0A2447] dark:text-white">
                  {t(lang, 'manageOffDates')} ({localizeNumber(leaveDrafts.length, lang)})
                </h4>

                <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        {t(lang, 'offFromDate')}
                      </label>
                      <input
                        type="date"
                        value={newLeaveStart}
                        onChange={(e) => {
                          const v = e.target.value;
                          setNewLeaveStart(v);
                          if (newLeaveEnd < v) setNewLeaveEnd(v);
                        }}
                        className="w-full min-h-[38px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        {t(lang, 'offToDate')}
                      </label>
                      <input
                        type="date"
                        value={newLeaveEnd}
                        min={newLeaveStart}
                        disabled={newLeaveIsIndefinite}
                        onChange={(e) => setNewLeaveEnd(e.target.value)}
                        className="w-full min-h-[38px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular text-xs disabled:opacity-45"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        {t(lang, 'offReasonLabel')}
                      </label>
                      <input
                        type="text"
                        value={newLeaveReason}
                        onChange={(e) => setNewLeaveReason(e.target.value)}
                        placeholder={lang === 'bn' ? 'যেমন: ব্যক্তিগত ছুটি' : 'e.g. Personal leave'}
                        className="w-full min-h-[38px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-red-700 dark:text-red-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newLeaveIsIndefinite}
                        onChange={(e) => setNewLeaveIsIndefinite(e.target.checked)}
                      />
                      <span>{t(lang, 'untilFurtherNotice')}</span>
                    </label>
                    <button
                      type="button"
                      onClick={addLeaveDraftToForm}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t(lang, 'addOffDateRange')}</span>
                    </button>
                  </div>
                </div>

                {leaveDrafts.length > 0 && (
                  <div className="space-y-1.5">
                    {leaveDrafts.map((lv) => (
                      <div
                        key={lv.id}
                        className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-mono-tabular font-bold text-amber-800 dark:text-amber-300">
                            {lv.isIndefinite
                              ? t(lang, 'untilFurtherNotice')
                              : lv.startDate === lv.endDate
                              ? lv.startDate
                              : `${lv.startDate} → ${lv.endDate}`}
                          </span>
                          <span className="mx-1.5 text-slate-400">·</span>
                          <span className="text-slate-600 dark:text-slate-300">
                            {lang === 'bn' ? lv.reasonBn : lv.reasonEn}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setLeaveDrafts((prev) => prev.filter((x) => x.id !== lv.id))
                          }
                          className="text-red-600 dark:text-red-400 hover:underline font-semibold"
                        >
                          {t(lang, 'delete')}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 text-xs text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  {t(lang, 'cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-lg bg-[#0A2447] dark:bg-sky-600 text-white text-xs font-semibold"
                >
                  {t(lang, 'save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
