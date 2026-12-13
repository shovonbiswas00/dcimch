import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  DatabaseSnapshot,
  DoctorLeave,
  Language,
  OverrideType,
  ScheduleOverride,
  User,
  WeeklySchedule,
} from '../../types';
import { DAY_NAMES, formatTime12h, localizeNumber, t } from '../../i18n/translations';
import { saveSnapshotWithLog } from '../../db/offlineDb';
import {
  GroupedWeeklySchedule,
  WEEK_ORDER,
  formatDayRange,
  getDaysInRange,
  getTodayIsoDate,
  groupWeeklySchedules,
} from '../../utils/scheduleEngine';
import { ConfirmDialog } from '../ConfirmDialog';

interface ScheduleManagementModuleProps {
  snapshot: DatabaseSnapshot;
  currentUser: User;
  lang: Language;
  activeTab: 'WEEKLY' | 'LEAVES' | 'OVERRIDES';
  onTabChange: (tab: 'WEEKLY' | 'LEAVES' | 'OVERRIDES') => void;
  onSnapshotChange: (next: DatabaseSnapshot) => void;
}

export const ScheduleManagementModule: React.FC<ScheduleManagementModuleProps> = ({
  snapshot,
  currentUser,
  lang,
  activeTab,
  onTabChange,
  onSnapshotChange,
}) => {
  const today = getTodayIsoDate();

  // Weekly form (Day-Range based instead of single day)
  const [editingGroupIds, setEditingGroupIds] = useState<string[] | null>(null);
  const [wsDoctorId, setWsDoctorId] = useState(snapshot.doctors[0]?.id || '');
  const [wsFromDay, setWsFromDay] = useState(6); // Saturday
  const [wsToDay, setWsToDay] = useState(4); // Thursday
  const [wsSelectedDays, setWsSelectedDays] = useState<number[]>([6, 0, 1, 2, 3, 4]);
  const [wsStart, setWsStart] = useState('09:30');
  const [wsEnd, setWsEnd] = useState('13:30');
  const [wsBuildingId, setWsBuildingId] = useState(snapshot.buildings[0]?.id || '');
  const [wsFloor, setWsFloor] = useState(snapshot.buildings[0]?.floors[0] || 'Lift 1');
  const [wsRoom, setWsRoom] = useState('204');
  const [wsLabelBn, setWsLabelBn] = useState('নিয়মিত চেম্বার');
  const [wsLabelEn, setWsLabelEn] = useState('Regular OPD Chamber');
  const [wsValidFrom, setWsValidFrom] = useState('2026-01-01');
  const [wsValidUntil, setWsValidUntil] = useState('2028-12-31');

  // Leave form
  const [editingLvId, setEditingLvId] = useState<string | null>(null);
  const [lvDoctorId, setLvDoctorId] = useState(snapshot.doctors[0]?.id || '');
  const [lvStart, setLvStart] = useState(today);
  const [lvEnd, setLvEnd] = useState(today);
  const [lvIsIndefinite, setLvIsIndefinite] = useState(false);
  const [lvReasonBn, setLvReasonBn] = useState('ব্যক্তিগত / কনফারেন্স ছুটি');
  const [lvReasonEn, setLvReasonEn] = useState('Personal / Conference Leave');

  // Override form
  const [editingOvId, setEditingOvId] = useState<string | null>(null);
  const [ovDoctorId, setOvDoctorId] = useState(snapshot.doctors[0]?.id || '');
  const [ovDate, setOvDate] = useState(today);
  const [ovType, setOvType] = useState<OverrideType>('SPECIAL');
  const [ovStart, setOvStart] = useState('10:00');
  const [ovEnd, setOvEnd] = useState('14:00');
  const [ovReasonBn, setOvReasonBn] = useState('বিশেষ চেম্বার সেশন');
  const [ovReasonEn, setOvReasonEn] = useState('Special Chamber Session');

  const [toast, setToast] = useState('');
  const [confirmState, setConfirmState] = useState<{
    label: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    setEditingGroupIds(null);
    setEditingLvId(null);
    setEditingOvId(null);
    setConfirmState(null);
  }, [activeTab]);

  const scrollToTop = () => {
    setTimeout(() => {
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 30);
  };

  const groupedSchedules = useMemo(
    () => groupWeeklySchedules(snapshot.weeklySchedules),
    [snapshot.weeklySchedules]
  );

  const applyRangeChange = (fromD: number, toD: number) => {
    setWsFromDay(fromD);
    setWsToDay(toD);
    setWsSelectedDays(getDaysInRange(fromD, toD));
  };

  const toggleDay = (dayIdx: number) => {
    setWsSelectedDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const saveWeekly = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsDoctorId || wsSelectedDays.length === 0) return;

    const remaining = editingGroupIds
      ? snapshot.weeklySchedules.filter((w) => !editingGroupIds.includes(w.id))
      : snapshot.weeklySchedules;

    const stamp = Date.now();
    const newRows: WeeklySchedule[] = WEEK_ORDER.filter((d) => wsSelectedDays.includes(d)).map(
      (dayNum) => ({
        id: `ws-${wsDoctorId}-${dayNum}-${stamp}`,
        doctorId: wsDoctorId,
        chamberLabelBn: wsLabelBn,
        chamberLabelEn: wsLabelEn,
        buildingId: wsBuildingId,
        floor: wsFloor,
        roomNumber: wsRoom,
        dayOfWeek: dayNum,
        startTime: wsStart,
        endTime: wsEnd,
        validFrom: wsValidFrom,
        validUntil: wsValidUntil,
        isActive: true,
      })
    );

    const doc = snapshot.doctors.find((d) => d.id === wsDoctorId);
    const rangeLabel = formatDayRange(wsSelectedDays, lang, DAY_NAMES);
    const next = await saveSnapshotWithLog(
      currentUser,
      { ...snapshot, weeklySchedules: [...newRows, ...remaining] },
      editingGroupIds ? 'UPDATE' : 'CREATE',
      'WEEKLY_SCHEDULE',
      wsDoctorId,
      `${doc?.nameBn || ''} এর শিডিউল সংরক্ষণ (${rangeLabel})`,
      `Saved schedule for ${doc?.nameEn || ''} (${rangeLabel})`
    );
    onSnapshotChange(next);
    setEditingGroupIds(null);
    showToast(lang === 'bn' ? 'সাপ্তাহিক শিডিউল সংরক্ষিত হয়েছে' : 'Weekly schedule saved');
  };

  const deleteWeeklyGroup = (grp: GroupedWeeklySchedule) => {
    const doc = snapshot.doctors.find((d) => d.id === grp.doctorId);
    setConfirmState({
      label: doc ? (lang === 'bn' ? doc.nameBn : doc.nameEn) : grp.doctorId,
      onConfirm: async () => {
        const next = await saveSnapshotWithLog(
          currentUser,
          {
            ...snapshot,
            weeklySchedules: snapshot.weeklySchedules.filter((w) => !grp.scheduleIds.includes(w.id)),
          },
          'DELETE',
          'WEEKLY_SCHEDULE',
          grp.doctorId,
          'সাপ্তাহিক শিডিউল মুছে ফেলা হয়েছে',
          'Deleted weekly schedule group'
        );
        onSnapshotChange(next);
        setEditingGroupIds(null);
        showToast(lang === 'bn' ? 'সাপ্তাহিক শিডিউল মুছে ফেলা হয়েছে' : 'Weekly schedule deleted');
      },
    });
  };

  const saveLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lvDoctorId) return;
    const item: DoctorLeave = {
      id: editingLvId || `lv-${Date.now()}`,
      doctorId: lvDoctorId,
      startDate: lvStart,
      endDate: lvIsIndefinite ? '2028-12-31' : lvEnd < lvStart ? lvStart : lvEnd,
      isIndefinite: lvIsIndefinite || undefined,
      reasonBn: lvReasonBn,
      reasonEn: lvReasonEn,
    };
    const nextList = editingLvId
      ? snapshot.doctorLeaves.map((l) => (l.id === editingLvId ? item : l))
      : [item, ...snapshot.doctorLeaves];
    const doc = snapshot.doctors.find((d) => d.id === lvDoctorId);
    const next = await saveSnapshotWithLog(
      currentUser,
      { ...snapshot, doctorLeaves: nextList },
      editingLvId ? 'UPDATE' : 'CREATE',
      'DOCTOR_LEAVE',
      item.id,
      `${doc?.nameBn || ''} এর ছুটি সংরক্ষণ (${item.isIndefinite ? 'অনির্দিষ্টকাল' : item.startDate})`,
      `Saved leave for ${doc?.nameEn || ''} (${item.isIndefinite ? 'Until notice' : item.startDate})`
    );
    onSnapshotChange(next);
    setEditingLvId(null);
    setLvIsIndefinite(false);
    showToast(lang === 'bn' ? 'ছুটির তথ্য সংরক্ষিত হয়েছে' : 'Leave saved');
  };

  const deleteLeave = (lv: DoctorLeave) => {
    const doc = snapshot.doctors.find((d) => d.id === lv.doctorId);
    setConfirmState({
      label: `${doc ? (lang === 'bn' ? doc.nameBn : doc.nameEn) : ''} (${lv.startDate})`,
      onConfirm: async () => {
        const next = await saveSnapshotWithLog(
          currentUser,
          { ...snapshot, doctorLeaves: snapshot.doctorLeaves.filter((l) => l.id !== lv.id) },
          'DELETE',
          'DOCTOR_LEAVE',
          lv.id,
          'ডাক্তারের ছুটি মুছে ফেলা হয়েছে',
          'Deleted doctor leave'
        );
        onSnapshotChange(next);
        if (editingLvId === lv.id) setEditingLvId(null);
        showToast(lang === 'bn' ? 'ছুটি মুছে ফেলা হয়েছে' : 'Leave deleted');
      },
    });
  };

  const saveOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ovDoctorId) return;
    const doc = snapshot.doctors.find((d) => d.id === ovDoctorId);
    const item: ScheduleOverride = {
      id: editingOvId || `ov-${Date.now()}`,
      doctorId: ovDoctorId,
      date: ovDate,
      type: ovType,
      startTime: ovType === 'SPECIAL' ? ovStart : undefined,
      endTime: ovType === 'SPECIAL' ? ovEnd : undefined,
      buildingId: doc?.buildingId,
      floor: doc?.floor,
      roomNumber: doc?.roomNumber,
      reasonBn: ovReasonBn,
      reasonEn: ovReasonEn,
    };
    const nextList = editingOvId
      ? snapshot.scheduleOverrides.map((o) => (o.id === editingOvId ? item : o))
      : [item, ...snapshot.scheduleOverrides];
    const next = await saveSnapshotWithLog(
      currentUser,
      { ...snapshot, scheduleOverrides: nextList },
      editingOvId ? 'UPDATE' : 'CREATE',
      'SCHEDULE_OVERRIDE',
      item.id,
      `${doc?.nameBn || ''} এর ${ovDate} তারিখের শিডিউল ওভাররাইড সংরক্ষণ`,
      `Saved schedule override for ${doc?.nameEn || ''} on ${ovDate}`
    );
    onSnapshotChange(next);
    setEditingOvId(null);
    showToast(lang === 'bn' ? 'শিডিউল ওভাররাইড সংরক্ষিত হয়েছে' : 'Schedule override saved');
  };

  const deleteOverride = (ov: ScheduleOverride) => {
    const doc = snapshot.doctors.find((d) => d.id === ov.doctorId);
    setConfirmState({
      label: `${doc ? (lang === 'bn' ? doc.nameBn : doc.nameEn) : ''} (${ov.date})`,
      onConfirm: async () => {
        const next = await saveSnapshotWithLog(
          currentUser,
          { ...snapshot, scheduleOverrides: snapshot.scheduleOverrides.filter((o) => o.id !== ov.id) },
          'DELETE',
          'SCHEDULE_OVERRIDE',
          ov.id,
          'বিশেষ শিডিউল ওভাররাইড মুছে ফেলা হয়েছে',
          'Deleted schedule override'
        );
        onSnapshotChange(next);
        if (editingOvId === ov.id) setEditingOvId(null);
        showToast(lang === 'bn' ? 'শিডিউল ওভাররাইড মুছে ফেলা হয়েছে' : 'Override deleted');
      },
    });
  };

  return (
    <div ref={topRef} className="space-y-6">
      {toast && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(confirmState)}
        lang={lang}
        itemLabel={confirmState?.label}
        onCancel={() => setConfirmState(null)}
        onConfirm={async () => {
          if (!confirmState) return;
          const fn = confirmState.onConfirm;
          setConfirmState(null);
          await fn();
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0B2545] dark:text-white">
            {t(lang, 'modWeeklySchedules')} &amp; {t(lang, 'modOverrides')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t(lang, 'schedulePriorityDesc')}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 gap-1">
          {([
            ['WEEKLY', t(lang, 'modWeeklySchedules')],
            ['LEAVES', t(lang, 'modLeaves')],
            ['OVERRIDES', t(lang, 'modOverrides')],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onTabChange(key)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === key
                  ? 'bg-white dark:bg-slate-900 text-[#0B2545] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Weekly Recurring Schedules (Day-Range Based) */}
      {activeTab === 'WEEKLY' && (
        <div className="space-y-5">
          <form onSubmit={saveWeekly} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-sm">
            <h3 className="text-sm font-bold text-[#0B2545] dark:text-white">
              {editingGroupIds ? t(lang, 'edit') : t(lang, 'addNew')} — {t(lang, 'modWeeklySchedules')}
            </h3>

            {/* Day Range Picker: From Day -> To Day */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t(lang, 'fromDay')}
                  </label>
                  <select
                    value={wsFromDay}
                    onChange={(e) => applyRangeChange(Number(e.target.value), wsToDay)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {WEEK_ORDER.map((dayIdx) => (
                      <option key={dayIdx} value={dayIdx}>
                        {lang === 'bn' ? DAY_NAMES[dayIdx].bn : DAY_NAMES[dayIdx].en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t(lang, 'toDay')}
                  </label>
                  <select
                    value={wsToDay}
                    onChange={(e) => applyRangeChange(wsFromDay, Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {WEEK_ORDER.map((dayIdx) => (
                      <option key={dayIdx} value={dayIdx}>
                        {lang === 'bn' ? DAY_NAMES[dayIdx].bn : DAY_NAMES[dayIdx].en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyRangeChange(6, 4)}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                  >
                    {lang === 'bn' ? 'শনি – বৃহঃ' : 'Sat – Thu'}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyRangeChange(6, 3)}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                  >
                    {lang === 'bn' ? 'শনি – বুধ' : 'Sat – Wed'}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyRangeChange(6, 5)}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                  >
                    {lang === 'bn' ? 'প্রতিদিন' : 'Daily'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {WEEK_ORDER.map((dayIdx) => {
                  const active = wsSelectedDays.includes(dayIdx);
                  return (
                    <button
                      key={dayIdx}
                      type="button"
                      onClick={() => toggleDay(dayIdx)}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-[#0B2545] border-[#0B2545] text-white dark:bg-sky-600 dark:border-sky-600'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {lang === 'bn' ? DAY_NAMES[dayIdx].shortBn : DAY_NAMES[dayIdx].shortEn}
                    </button>
                  );
                })}
                <span className="ml-auto text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {formatDayRange(wsSelectedDays, lang, DAY_NAMES)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                value={wsDoctorId}
                onChange={(e) => setWsDoctorId(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              >
                {snapshot.doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {lang === 'bn' ? d.nameBn : d.nameEn}
                  </option>
                ))}
              </select>

              <input
                type="time"
                value={wsStart}
                onChange={(e) => setWsStart(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
              />
              <input
                type="time"
                value={wsEnd}
                onChange={(e) => setWsEnd(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
              />

              <select
                value={wsBuildingId}
                onChange={(e) => setWsBuildingId(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              >
                {snapshot.buildings.map((b) => (
                  <option key={b.id} value={b.id}>{lang === 'bn' ? b.nameBn : b.nameEn}</option>
                ))}
              </select>

              <input
                type="text"
                value={wsFloor}
                onChange={(e) => setWsFloor(e.target.value)}
                placeholder="Lift / Level"
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <input
                type="text"
                value={wsRoom}
                onChange={(e) => setWsRoom(e.target.value)}
                placeholder="Room"
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
              />
              <input
                type="text"
                value={lang === 'bn' ? wsLabelBn : wsLabelEn}
                onChange={(e) =>
                  lang === 'bn' ? setWsLabelBn(e.target.value) : setWsLabelEn(e.target.value)
                }
                placeholder="Chamber Label"
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <div className="flex justify-end gap-2">
                {editingGroupIds && (
                  <button
                    type="button"
                    onClick={() => setEditingGroupIds(null)}
                    className="min-h-[42px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    {t(lang, 'cancel')}
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 min-h-[42px] px-5 rounded-xl bg-[#0B2545] dark:bg-sky-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t(lang, 'save')}</span>
                </button>
              </div>
            </div>
          </form>

          {/* Grouped Weekly Schedule Ranges */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
            {groupedSchedules.map((grp) => {
              const doc = snapshot.doctors.find((d) => d.id === grp.doctorId);
              return (
                <div key={grp.key} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#0B2545] dark:text-white">
                      {doc ? (lang === 'bn' ? doc.nameBn : doc.nameEn) : grp.doctorId}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      <span className="font-semibold text-sky-700 dark:text-sky-400">
                        {formatDayRange(grp.days, lang, DAY_NAMES)}
                      </span>
                      {' · '}
                      <span className="font-mono-tabular">
                        {formatTime12h(grp.startTime, lang)} – {formatTime12h(grp.endTime, lang)}
                      </span>{' '}
                      · {t(lang, 'room')} {localizeNumber(grp.roomNumber, lang)} ({grp.floor})
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGroupIds(grp.scheduleIds);
                        setWsDoctorId(grp.doctorId);
                        setWsSelectedDays(grp.days);
                        setWsFromDay(grp.days[0] ?? 6);
                        setWsToDay(grp.days[grp.days.length - 1] ?? 4);
                        setWsStart(grp.startTime);
                        setWsEnd(grp.endTime);
                        setWsBuildingId(grp.buildingId);
                        setWsFloor(grp.floor);
                        setWsRoom(grp.roomNumber);
                        setWsLabelBn(grp.chamberLabelBn);
                        setWsLabelEn(grp.chamberLabelEn);
                        setWsValidFrom(grp.validFrom);
                        setWsValidUntil(grp.validUntil);
                        scrollToTop();
                      }}
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteWeeklyGroup(grp)}
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Doctor Leaves */}
      {activeTab === 'LEAVES' && (
        <div className="space-y-5">
          <form onSubmit={saveLeave} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-sm">
            <h3 className="text-sm font-bold text-[#0B2545] dark:text-white">
              {editingLvId ? t(lang, 'edit') : t(lang, 'addNew')} — {t(lang, 'modLeaves')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                value={lvDoctorId}
                onChange={(e) => setLvDoctorId(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              >
                {snapshot.doctors.map((d) => (
                  <option key={d.id} value={d.id}>{lang === 'bn' ? d.nameBn : d.nameEn}</option>
                ))}
              </select>
              <input
                type="date"
                value={lvStart}
                onChange={(e) => setLvStart(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
              />
              <input
                type="date"
                value={lvEnd}
                disabled={lvIsIndefinite}
                onChange={(e) => setLvEnd(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular disabled:opacity-45"
              />
              <input
                type="text"
                value={lang === 'bn' ? lvReasonBn : lvReasonEn}
                onChange={(e) =>
                  lang === 'bn' ? setLvReasonBn(e.target.value) : setLvReasonEn(e.target.value)
                }
                placeholder={lang === 'bn' ? 'ছুটির কারণ' : 'Reason for leave'}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-red-700 dark:text-red-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lvIsIndefinite}
                  onChange={(e) => setLvIsIndefinite(e.target.checked)}
                />
                <span>{t(lang, 'untilFurtherNotice')}</span>
              </label>
              <div className="flex justify-end gap-2">
                {editingLvId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingLvId(null);
                      setLvIsIndefinite(false);
                    }}
                    className="min-h-[42px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    {t(lang, 'cancel')}
                  </button>
                )}
                <button type="submit" className="min-h-[42px] px-5 rounded-xl bg-[#0B2545] dark:bg-sky-600 text-white text-xs font-semibold">
                  {t(lang, 'save')}
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
            {snapshot.doctorLeaves.map((lv) => {
              const doc = snapshot.doctors.find((d) => d.id === lv.doctorId);
              const todayStr = getTodayIsoDate();
              const isActiveNow = lv.isIndefinite || (lv.startDate <= todayStr && (lv.endDate || lv.startDate) >= todayStr);
              return (
                <div
                  key={lv.id}
                  className={`p-4 flex items-center justify-between gap-3 ${
                    isActiveNow ? 'bg-red-50/70 dark:bg-red-950/25' : ''
                  }`}
                >
                  <div>
                    <div
                      className={`text-sm font-bold ${
                        isActiveNow ? 'text-red-900 dark:text-red-200' : 'text-[#0B2545] dark:text-white'
                      }`}
                    >
                      {doc ? (lang === 'bn' ? doc.nameBn : doc.nameEn) : lv.doctorId}
                    </div>
                    <div
                      className={`text-xs font-mono-tabular mt-0.5 ${
                        isActiveNow
                          ? 'text-red-700 dark:text-red-400 font-semibold'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {lv.isIndefinite
                        ? t(lang, 'untilFurtherNotice')
                        : `${lv.startDate} → ${lv.endDate}`}{' '}
                      · {lang === 'bn' ? lv.reasonBn : lv.reasonEn}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLvId(lv.id);
                        setLvDoctorId(lv.doctorId);
                        setLvStart(lv.startDate);
                        setLvEnd(lv.endDate);
                        setLvIsIndefinite(Boolean(lv.isIndefinite));
                        setLvReasonBn(lv.reasonBn);
                        setLvReasonEn(lv.reasonEn);
                        scrollToTop();
                      }}
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLeave(lv)}
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Special Date Overrides / Cancelled Chambers */}
      {activeTab === 'OVERRIDES' && (
        <div className="space-y-5">
          <form onSubmit={saveOverride} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-sm">
            <h3 className="text-sm font-bold text-[#0B2545] dark:text-white">
              {editingOvId ? t(lang, 'edit') : t(lang, 'addNew')} — {t(lang, 'modOverrides')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <select
                value={ovDoctorId}
                onChange={(e) => setOvDoctorId(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              >
                {snapshot.doctors.map((d) => (
                  <option key={d.id} value={d.id}>{lang === 'bn' ? d.nameBn : d.nameEn}</option>
                ))}
              </select>
              <input
                type="date"
                value={ovDate}
                onChange={(e) => setOvDate(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
              />
              <select
                value={ovType}
                onChange={(e) => setOvType(e.target.value as OverrideType)}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              >
                <option value="SPECIAL">{t(lang, 'statusSpecialOverride')}</option>
                <option value="CANCELLED">{t(lang, 'statusCancelled')}</option>
              </select>

              {ovType === 'SPECIAL' && (
                <>
                  <input
                    type="time"
                    value={ovStart}
                    onChange={(e) => setOvStart(e.target.value)}
                    className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                  />
                  <input
                    type="time"
                    value={ovEnd}
                    onChange={(e) => setOvEnd(e.target.value)}
                    className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular"
                  />
                </>
              )}
              <input
                type="text"
                value={lang === 'bn' ? ovReasonBn : ovReasonEn}
                onChange={(e) =>
                  lang === 'bn' ? setOvReasonBn(e.target.value) : setOvReasonEn(e.target.value)
                }
                placeholder={lang === 'bn' ? 'বিবরণ / কারণ' : 'Reason / Note'}
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
            </div>
            <div className="flex justify-end gap-2">
              {editingOvId && (
                <button
                  type="button"
                  onClick={() => setEditingOvId(null)}
                  className="min-h-[42px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  {t(lang, 'cancel')}
                </button>
              )}
              <button type="submit" className="min-h-[42px] px-5 rounded-xl bg-[#0B2545] dark:bg-sky-600 text-white text-xs font-semibold">
                {t(lang, 'save')}
              </button>
            </div>
          </form>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
            {snapshot.scheduleOverrides.map((ov) => {
              const doc = snapshot.doctors.find((d) => d.id === ov.doctorId);
              return (
                <div key={ov.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#0B2545] dark:text-white">
                      {doc ? (lang === 'bn' ? doc.nameBn : doc.nameEn) : ov.doctorId}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      <span className="font-mono-tabular">{ov.date}</span> ·{' '}
                      <strong className={ov.type === 'SPECIAL' ? 'text-sky-700 dark:text-sky-400' : 'text-red-600 dark:text-red-400'}>
                        {ov.type === 'SPECIAL' ? t(lang, 'statusSpecialOverride') : t(lang, 'statusCancelled')}
                      </strong>{' '}
                      {ov.type === 'SPECIAL' && ov.startTime && ov.endTime && (
                        <span className="font-mono-tabular">
                          ({formatTime12h(ov.startTime, lang)} – {formatTime12h(ov.endTime, lang)})
                        </span>
                      )}{' '}
                      · {lang === 'bn' ? ov.reasonBn : ov.reasonEn}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingOvId(ov.id);
                        setOvDoctorId(ov.doctorId);
                        setOvDate(ov.date);
                        setOvType(ov.type);
                        if (ov.startTime) setOvStart(ov.startTime);
                        if (ov.endTime) setOvEnd(ov.endTime);
                        setOvReasonBn(ov.reasonBn);
                        setOvReasonEn(ov.reasonEn);
                        scrollToTop();
                      }}
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteOverride(ov)}
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
