import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import {
  Building,
  Chamber,
  DatabaseSnapshot,
  Department,
  Language,
  SerialContact,
  Specialist,
  User,
  UserRole,
} from '../../types';
import { t } from '../../i18n/translations';
import { saveSnapshotWithLog } from '../../db/offlineDb';
import { generateSalt, hashPassword } from '../../utils/crypto';
import { ConfirmDialog } from '../ConfirmDialog';

export type CatalogKind =
  | 'DEPARTMENTS'
  | 'SPECIALISTS'
  | 'BUILDINGS'
  | 'CHAMBERS'
  | 'SERIAL_CONTACTS'
  | 'STAFF'
  | 'LOGS';

interface AdminCatalogModulesProps {
  kind: CatalogKind;
  snapshot: DatabaseSnapshot;
  currentUser: User;
  lang: Language;
  onSnapshotChange: (next: DatabaseSnapshot) => void;
}

export const AdminCatalogModules: React.FC<AdminCatalogModulesProps> = ({
  kind,
  snapshot,
  currentUser,
  lang,
  onSnapshotChange,
}) => {
  const [editId, setEditId] = useState<string | null>(null);
  const [f1, setF1] = useState('');
  const [f2, setF2] = useState('');
  const [f3, setF3] = useState('');
  const [f4, setF4] = useState('');
  const [f5, setF5] = useState('');
  const [roleVal, setRoleVal] = useState<UserRole>('STAFF');
  const [activeVal, setActiveVal] = useState(true);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState('');
  const [confirmState, setConfirmState] = useState<{
    label: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const formRef = useRef<HTMLFormElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const resetForm = () => {
    setEditId(null);
    setF1('');
    setF2('');
    setF3('');
    setF4('');
    setF5('');
    setRoleVal('STAFF');
    setActiveVal(true);
    setErr('');
  };

  // Critical fix: clear editId & form fields whenever switching between admin catalog tabs
  useEffect(() => {
    resetForm();
    setConfirmState(null);
  }, [kind]);

  const scrollToForm = () => {
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 30);
  };

  const renderFeedback = () => (
    <>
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
          const action = confirmState.onConfirm;
          setConfirmState(null);
          await action();
        }}
      />
    </>
  );

  // ---------------- DEPARTMENTS ----------------
  if (kind === 'DEPARTMENTS') {
    const saveDept = async (e: React.FormEvent) => {
      e.preventDefault();
      const bn = f2.trim() || f3.trim();
      const en = f3.trim() || f2.trim();
      if (!f1.trim() || !bn) {
        setErr(t(lang, 'requiredField'));
        return;
      }
      const item: Department = {
        id: editId || `dept-${Date.now()}`,
        code: f1.trim().toUpperCase(),
        nameBn: bn,
        nameEn: en,
        descriptionBn: f4.trim(),
        descriptionEn: f5.trim(),
      };
      const list = editId
        ? snapshot.departments.map((d) => (d.id === editId ? item : d))
        : [item, ...snapshot.departments];
      const next = await saveSnapshotWithLog(
        currentUser,
        { ...snapshot, departments: list },
        editId ? 'UPDATE' : 'CREATE',
        'DEPARTMENT',
        item.id,
        `বিভাগ সংরক্ষণ: ${item.nameBn}`,
        `Saved department: ${item.nameEn}`
      );
      onSnapshotChange(next);
      showToast(lang === 'bn' ? 'বিভাগ সফলভাবে সংরক্ষিত হয়েছে' : 'Department saved');
      resetForm();
    };

    const requestDeleteDept = (d: Department) => {
      setConfirmState({
        label: lang === 'bn' ? d.nameBn : d.nameEn,
        onConfirm: async () => {
          const next = await saveSnapshotWithLog(
            currentUser,
            { ...snapshot, departments: snapshot.departments.filter((x) => x.id !== d.id) },
            'DELETE',
            'DEPARTMENT',
            d.id,
            `বিভাগ মুছে ফেলা হয়েছে: ${d.nameBn}`,
            `Deleted department: ${d.nameEn}`
          );
          onSnapshotChange(next);
          if (editId === d.id) resetForm();
          showToast(lang === 'bn' ? 'বিভাগ মুছে ফেলা হয়েছে' : 'Department deleted');
        },
      });
    };

    const doctorCountByDept = new Map<string, number>();
    snapshot.doctors.forEach((doc) => {
      doctorCountByDept.set(doc.departmentId, (doctorCountByDept.get(doc.departmentId) || 0) + 1);
    });
    const emptyDepts = snapshot.departments.filter((d) => (doctorCountByDept.get(d.id) || 0) === 0);

    const requestDeleteEmptyDepts = () => {
      if (emptyDepts.length === 0) return;
      setConfirmState({
        label:
          lang === 'bn'
            ? `ডাক্তারহীন ${emptyDepts.length}টি বিভাগ`
            : `${emptyDepts.length} empty departments`,
        onConfirm: async () => {
          const emptyIds = new Set(emptyDepts.map((d) => d.id));
          const next = await saveSnapshotWithLog(
            currentUser,
            {
              ...snapshot,
              departments: snapshot.departments.filter((d) => !emptyIds.has(d.id)),
              specialists: snapshot.specialists.filter((s) => !emptyIds.has(s.departmentId)),
            },
            'DELETE',
            'DEPARTMENT',
            'empty-cleanup',
            `ডাক্তারহীন ${emptyDepts.length}টি বিভাগ মুছে ফেলা হয়েছে`,
            `Deleted ${emptyDepts.length} empty departments`
          );
          onSnapshotChange(next);
          if (editId && emptyIds.has(editId)) resetForm();
          showToast(
            lang === 'bn'
              ? `ডাক্তারহীন ${emptyDepts.length}টি বিভাগ মুছে ফেলা হয়েছে`
              : `Deleted ${emptyDepts.length} empty departments`
          );
        },
      });
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#0F294A] dark:text-white">{t(lang, 'modDepartments')}</h2>
          {emptyDepts.length > 0 && (
            <button
              type="button"
              onClick={requestDeleteEmptyDepts}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                {lang === 'bn'
                  ? `ডাক্তারহীন বিভাগ মুছুন (${emptyDepts.length})`
                  : `Delete Empty Departments (${emptyDepts.length})`}
              </span>
            </button>
          )}
        </div>
        {renderFeedback()}
        <form
          ref={formRef}
          onSubmit={saveDept}
          className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 space-y-3 text-sm ${
            editId ? 'border-sky-400 dark:border-sky-500 ring-2 ring-sky-500/15' : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          {editId && (
            <div className="text-xs font-bold text-sky-700 dark:text-sky-400">
              {lang === 'bn' ? 'সম্পাদনা চলছে — পরিবর্তন শেষে Save চাপুন' : 'Editing record — click Save to update'}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input value={f1} onChange={(e) => setF1(e.target.value)} placeholder="Code (e.g. CARD) *" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular" />
            <input value={f2} onChange={(e) => setF2(e.target.value)} placeholder={lang === 'bn' ? 'বিভাগের নাম (বাংলা) *' : 'Department Name (Bangla) *'} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <input value={f3} onChange={(e) => setF3(e.target.value)} placeholder={lang === 'bn' ? 'বিভাগের নাম (ইংরেজি)' : 'Department Name (English)'} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
          </div>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <div className="flex justify-end gap-2">
            {editId && <button type="button" onClick={resetForm} className="min-h-[40px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">{t(lang, 'cancel')}</button>}
            <button type="submit" className="min-h-[40px] px-5 rounded-xl bg-[#0F294A] dark:bg-sky-600 text-white text-xs font-semibold">{t(lang, 'save')}</button>
          </div>
        </form>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          {snapshot.departments.map((d) => {
            const count = doctorCountByDept.get(d.id) || 0;
            return (
              <div key={d.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-xs text-sky-700 dark:text-sky-400">{d.code}</span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className={`text-xs font-semibold font-mono-tabular ${count === 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
                      {count} {lang === 'bn' ? 'জন ডাক্তার' : 'doctors'}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-[#0F294A] dark:text-white">{lang === 'bn' ? d.nameBn : d.nameEn}</div>
                  <div className="text-xs text-slate-500">{lang === 'bn' ? d.nameEn : d.nameBn}</div>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => { setEditId(d.id); setF1(d.code); setF2(d.nameBn); setF3(d.nameEn); setF4(d.descriptionBn); setF5(d.descriptionEn); scrollToForm(); }} className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => requestDeleteDept(d)} className="min-h-[38px] min-w-[38px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------- SPECIALISTS ----------------
  if (kind === 'SPECIALISTS') {
    const deptChoice = f1 || snapshot.departments[0]?.id || '';
    const saveSpec = async (e: React.FormEvent) => {
      e.preventDefault();
      const bn = f2.trim() || f3.trim();
      const en = f3.trim() || f2.trim();
      if (!bn) {
        setErr(t(lang, 'requiredField'));
        return;
      }
      const item: Specialist = {
        id: editId || `spec-${Date.now()}`,
        departmentId: deptChoice,
        titleBn: bn,
        titleEn: en,
      };
      const list = editId
        ? snapshot.specialists.map((s) => (s.id === editId ? item : s))
        : [item, ...snapshot.specialists];
      const next = await saveSnapshotWithLog(
        currentUser,
        { ...snapshot, specialists: list },
        editId ? 'UPDATE' : 'CREATE',
        'SPECIALIST',
        item.id,
        `বিশেষজ্ঞ পদবি সংরক্ষণ: ${item.titleBn}`,
        `Saved specialist: ${item.titleEn}`
      );
      onSnapshotChange(next);
      showToast(lang === 'bn' ? 'বিশেষজ্ঞ সংরক্ষিত হয়েছে' : 'Specialist saved');
      resetForm();
    };

    const requestDeleteSpec = (s: Specialist) => {
      setConfirmState({
        label: lang === 'bn' ? s.titleBn : s.titleEn,
        onConfirm: async () => {
          const next = await saveSnapshotWithLog(
            currentUser,
            { ...snapshot, specialists: snapshot.specialists.filter((x) => x.id !== s.id) },
            'DELETE',
            'SPECIALIST',
            s.id,
            `বিশেষজ্ঞ পদবি মুছে ফেলা হয়েছে: ${s.titleBn}`,
            `Deleted specialist: ${s.titleEn}`
          );
          onSnapshotChange(next);
          if (editId === s.id) resetForm();
          showToast(lang === 'bn' ? 'বিশেষজ্ঞ মুছে ফেলা হয়েছে' : 'Specialist deleted');
        },
      });
    };

    return (
      <div className="space-y-5">
        <h2 className="text-xl font-bold text-[#0F294A] dark:text-white">{t(lang, 'modSpecialists')}</h2>
        {renderFeedback()}
        <form
          ref={formRef}
          onSubmit={saveSpec}
          className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 space-y-3 text-sm ${
            editId ? 'border-sky-400 dark:border-sky-500 ring-2 ring-sky-500/15' : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          {editId && (
            <div className="text-xs font-bold text-sky-700 dark:text-sky-400">
              {lang === 'bn' ? 'সম্পাদনা চলছে — পরিবর্তন শেষে Save চাপুন' : 'Editing record — click Save to update'}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={deptChoice} onChange={(e) => setF1(e.target.value)} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
              {snapshot.departments.map((d) => <option key={d.id} value={d.id}>{lang === 'bn' ? d.nameBn : d.nameEn}</option>)}
            </select>
            <input value={f2} onChange={(e) => setF2(e.target.value)} placeholder={lang === 'bn' ? 'বিশেষজ্ঞ (বাংলা) *' : 'Title (Bangla) *'} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <input value={f3} onChange={(e) => setF3(e.target.value)} placeholder={lang === 'bn' ? 'বিশেষজ্ঞ (ইংরেজি)' : 'Title (English)'} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
          </div>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <div className="flex justify-end gap-2">
            {editId && <button type="button" onClick={resetForm} className="min-h-[40px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">{t(lang, 'cancel')}</button>}
            <button type="submit" className="min-h-[40px] px-5 rounded-xl bg-[#0F294A] dark:bg-sky-600 text-white text-xs font-semibold">{t(lang, 'save')}</button>
          </div>
        </form>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          {snapshot.specialists.map((s) => {
            const dept = snapshot.departments.find((d) => d.id === s.departmentId);
            return (
              <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500">{dept ? (lang === 'bn' ? dept.nameBn : dept.nameEn) : ''}</div>
                  <div className="font-bold text-sm text-[#0F294A] dark:text-white">{lang === 'bn' ? s.titleBn : s.titleEn}</div>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => { setEditId(s.id); setF1(s.departmentId); setF2(s.titleBn); setF3(s.titleEn); scrollToForm(); }} className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => requestDeleteSpec(s)} className="min-h-[38px] min-w-[38px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------- BUILDINGS ----------------
  if (kind === 'BUILDINGS') {
    const saveBld = async (e: React.FormEvent) => {
      e.preventDefault();
      const bn = f1.trim() || f2.trim();
      const en = f2.trim() || f1.trim();
      if (!bn) {
        setErr(t(lang, 'requiredField'));
        return;
      }
      const floors = (f3 || 'Lift 1, Lift 2, Lift 3')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const item: Building = {
        id: editId || `bld-${Date.now()}`,
        nameBn: bn,
        nameEn: en,
        floors,
      };
      const list = editId
        ? snapshot.buildings.map((b) => (b.id === editId ? item : b))
        : [item, ...snapshot.buildings];
      const next = await saveSnapshotWithLog(
        currentUser,
        { ...snapshot, buildings: list },
        editId ? 'UPDATE' : 'CREATE',
        'BUILDING',
        item.id,
        `ভবন সংরক্ষণ: ${item.nameBn}`,
        `Saved building: ${item.nameEn}`
      );
      onSnapshotChange(next);
      showToast(lang === 'bn' ? 'ভবনের তথ্য সংরক্ষিত হয়েছে' : 'Building saved');
      resetForm();
    };

    const requestDeleteBld = (b: Building) => {
      setConfirmState({
        label: lang === 'bn' ? b.nameBn : b.nameEn,
        onConfirm: async () => {
          const next = await saveSnapshotWithLog(
            currentUser,
            { ...snapshot, buildings: snapshot.buildings.filter((x) => x.id !== b.id) },
            'DELETE',
            'BUILDING',
            b.id,
            `ভবন মুছে ফেলা হয়েছে: ${b.nameBn}`,
            `Deleted building: ${b.nameEn}`
          );
          onSnapshotChange(next);
          if (editId === b.id) resetForm();
          showToast(lang === 'bn' ? 'ভবন মুছে ফেলা হয়েছে' : 'Building deleted');
        },
      });
    };

    return (
      <div className="space-y-5">
        <h2 className="text-xl font-bold text-[#0F294A] dark:text-white">{t(lang, 'modBuildings')}</h2>
        {renderFeedback()}
        <form
          ref={formRef}
          onSubmit={saveBld}
          className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 space-y-3 text-sm ${
            editId ? 'border-sky-400 dark:border-sky-500 ring-2 ring-sky-500/15' : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          {editId && (
            <div className="text-xs font-bold text-sky-700 dark:text-sky-400">
              {lang === 'bn' ? 'সম্পাদনা চলছে — পরিবর্তন শেষে Save চাপুন' : 'Editing record — click Save to update'}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input value={f1} onChange={(e) => setF1(e.target.value)} placeholder={lang === 'bn' ? 'ভবনের নাম (বাংলা) *' : 'Building Name (Bangla) *'} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <input value={f2} onChange={(e) => setF2(e.target.value)} placeholder={lang === 'bn' ? 'ভবনের নাম (ইংরেজি)' : 'Building Name (English)'} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <input value={f3} onChange={(e) => setF3(e.target.value)} placeholder="Floors / Lifts (comma separated)" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
          </div>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <div className="flex justify-end gap-2">
            {editId && <button type="button" onClick={resetForm} className="min-h-[40px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">{t(lang, 'cancel')}</button>}
            <button type="submit" className="min-h-[40px] px-5 rounded-xl bg-[#0F294A] dark:bg-sky-600 text-white text-xs font-semibold">{t(lang, 'save')}</button>
          </div>
        </form>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          {snapshot.buildings.map((b) => (
            <div key={b.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-[#0F294A] dark:text-white">{lang === 'bn' ? b.nameBn : b.nameEn}</div>
                <div className="text-xs text-slate-500 mt-0.5">{b.floors.join(' · ')}</div>
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => { setEditId(b.id); setF1(b.nameBn); setF2(b.nameEn); setF3(b.floors.join(', ')); scrollToForm(); }} className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => requestDeleteBld(b)} className="min-h-[38px] min-w-[38px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- CHAMBERS ----------------
  if (kind === 'CHAMBERS') {
    const bldChoice = f1 || snapshot.buildings[0]?.id || '';
    const saveCh = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!f3.trim() || !f4.trim()) {
        setErr(t(lang, 'requiredField'));
        return;
      }
      const item: Chamber = {
        id: editId || `ch-${Date.now()}`,
        buildingId: bldChoice,
        floor: f2.trim() || 'Lift 1',
        roomNumber: f3.trim(),
        labelBn: f4.trim(),
        labelEn: f5.trim() || f4.trim(),
      };
      const list = editId
        ? snapshot.chambers.map((c) => (c.id === editId ? item : c))
        : [item, ...snapshot.chambers];
      const next = await saveSnapshotWithLog(
        currentUser,
        { ...snapshot, chambers: list },
        editId ? 'UPDATE' : 'CREATE',
        'CHAMBER',
        item.id,
        `চেম্বার সংরক্ষণ: ${item.labelBn}`,
        `Saved chamber: ${item.labelEn}`
      );
      onSnapshotChange(next);
      showToast(lang === 'bn' ? 'চেম্বার সংরক্ষিত হয়েছে' : 'Chamber saved');
      resetForm();
    };

    const requestDeleteCh = (c: Chamber) => {
      setConfirmState({
        label: lang === 'bn' ? c.labelBn : c.labelEn,
        onConfirm: async () => {
          const next = await saveSnapshotWithLog(
            currentUser,
            { ...snapshot, chambers: snapshot.chambers.filter((x) => x.id !== c.id) },
            'DELETE',
            'CHAMBER',
            c.id,
            `চেম্বার মুছে ফেলা হয়েছে: ${c.labelBn}`,
            `Deleted chamber: ${c.labelEn}`
          );
          onSnapshotChange(next);
          if (editId === c.id) resetForm();
          showToast(lang === 'bn' ? 'চেম্বার মুছে ফেলা হয়েছে' : 'Chamber deleted');
        },
      });
    };

    return (
      <div className="space-y-5">
        <h2 className="text-xl font-bold text-[#0F294A] dark:text-white">{t(lang, 'modChambers')}</h2>
        {renderFeedback()}
        <form
          ref={formRef}
          onSubmit={saveCh}
          className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 space-y-3 text-sm ${
            editId ? 'border-sky-400 dark:border-sky-500 ring-2 ring-sky-500/15' : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          {editId && (
            <div className="text-xs font-bold text-sky-700 dark:text-sky-400">
              {lang === 'bn' ? 'সম্পাদনা চলছে — পরিবর্তন শেষে Save চাপুন' : 'Editing record — click Save to update'}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select value={bldChoice} onChange={(e) => setF1(e.target.value)} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
              {snapshot.buildings.map((b) => <option key={b.id} value={b.id}>{lang === 'bn' ? b.nameBn : b.nameEn}</option>)}
            </select>
            <input value={f2} onChange={(e) => setF2(e.target.value)} placeholder="Floor / Lift" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <input value={f3} onChange={(e) => setF3(e.target.value)} placeholder="Room No *" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular" />
            <input value={f4} onChange={(e) => setF4(e.target.value)} placeholder="Label (Bangla) *" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <input value={f5} onChange={(e) => setF5(e.target.value)} placeholder="Label (English)" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
          </div>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <div className="flex justify-end gap-2">
            {editId && <button type="button" onClick={resetForm} className="min-h-[40px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">{t(lang, 'cancel')}</button>}
            <button type="submit" className="min-h-[40px] px-5 rounded-xl bg-[#0F294A] dark:bg-sky-600 text-white text-xs font-semibold">{t(lang, 'save')}</button>
          </div>
        </form>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          {snapshot.chambers.map((c) => {
            const bld = snapshot.buildings.find((b) => b.id === c.buildingId);
            return (
              <div key={c.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-[#0F294A] dark:text-white">{lang === 'bn' ? c.labelBn : c.labelEn}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {bld ? (lang === 'bn' ? bld.nameBn : bld.nameEn) : ''} · {c.floor} · {t(lang, 'room')} {c.roomNumber}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => { setEditId(c.id); setF1(c.buildingId); setF2(c.floor); setF3(c.roomNumber); setF4(c.labelBn); setF5(c.labelEn); scrollToForm(); }} className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => requestDeleteCh(c)} className="min-h-[38px] min-w-[38px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------- SERIAL CONTACTS ----------------
  if (kind === 'SERIAL_CONTACTS') {
    const deptChoice = f4 || snapshot.departments[0]?.id || '';
    const saveSc = async (e: React.FormEvent) => {
      e.preventDefault();
      const bn = f1.trim() || f2.trim();
      const en = f2.trim() || f1.trim();
      if (!bn || !f3.trim()) {
        setErr(t(lang, 'requiredField'));
        return;
      }
      const item: SerialContact = {
        id: editId || `sc-${Date.now()}`,
        labelBn: bn,
        labelEn: en,
        phone: f3.trim(),
        departmentId: deptChoice,
        notesBn: f5.trim(),
        notesEn: f5.trim(),
      };
      const list = editId
        ? snapshot.serialContacts.map((x) => (x.id === editId ? item : x))
        : [item, ...snapshot.serialContacts];
      const next = await saveSnapshotWithLog(
        currentUser,
        { ...snapshot, serialContacts: list },
        editId ? 'UPDATE' : 'CREATE',
        'SERIAL_CONTACT',
        item.id,
        `সিরিয়াল নম্বর সংরক্ষণ: ${item.labelBn}`,
        `Saved serial contact: ${item.labelEn}`
      );
      onSnapshotChange(next);
      showToast(lang === 'bn' ? 'সিরিয়াল নম্বর সংরক্ষিত হয়েছে' : 'Serial contact saved');
      resetForm();
    };

    const requestDeleteSc = (sc: SerialContact) => {
      setConfirmState({
        label: `${lang === 'bn' ? sc.labelBn : sc.labelEn} (${sc.phone})`,
        onConfirm: async () => {
          const next = await saveSnapshotWithLog(
            currentUser,
            { ...snapshot, serialContacts: snapshot.serialContacts.filter((x) => x.id !== sc.id) },
            'DELETE',
            'SERIAL_CONTACT',
            sc.id,
            `সিরিয়াল নম্বর মুছে ফেলা হয়েছে: ${sc.labelBn}`,
            `Deleted serial contact: ${sc.labelEn}`
          );
          onSnapshotChange(next);
          if (editId === sc.id) resetForm();
          showToast(lang === 'bn' ? 'সিরিয়াল নম্বর মুছে ফেলা হয়েছে' : 'Serial contact deleted');
        },
      });
    };

    return (
      <div className="space-y-5">
        <h2 className="text-xl font-bold text-[#0F294A] dark:text-white">{t(lang, 'modSerialContacts')}</h2>
        {renderFeedback()}
        <form
          ref={formRef}
          onSubmit={saveSc}
          className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 space-y-3 text-sm ${
            editId ? 'border-sky-400 dark:border-sky-500 ring-2 ring-sky-500/15' : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          {editId && (
            <div className="text-xs font-bold text-sky-700 dark:text-sky-400">
              {lang === 'bn' ? 'সম্পাদনা চলছে — পরিবর্তন শেষে Save চাপুন' : 'Editing record — click Save to update'}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input value={f1} onChange={(e) => setF1(e.target.value)} placeholder="Desk Label (Bangla) *" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <input value={f2} onChange={(e) => setF2(e.target.value)} placeholder="Desk Label (English)" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <input value={f3} onChange={(e) => setF3(e.target.value)} placeholder="Phone (01... / 10651) *" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular" />
            <select value={deptChoice} onChange={(e) => setF4(e.target.value)} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
              {snapshot.departments.map((d) => <option key={d.id} value={d.id}>{lang === 'bn' ? d.nameBn : d.nameEn}</option>)}
            </select>
            <input value={f5} onChange={(e) => setF5(e.target.value)} placeholder="Notes / Hours" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
          </div>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <div className="flex justify-end gap-2">
            {editId && <button type="button" onClick={resetForm} className="min-h-[40px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">{t(lang, 'cancel')}</button>}
            <button type="submit" className="min-h-[40px] px-5 rounded-xl bg-[#0F294A] dark:bg-sky-600 text-white text-xs font-semibold">{t(lang, 'save')}</button>
          </div>
        </form>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          {snapshot.serialContacts.map((sc) => (
            <div key={sc.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-[#0F294A] dark:text-white">{lang === 'bn' ? sc.labelBn : sc.labelEn}</div>
                <div className="text-xs font-mono-tabular text-sky-700 dark:text-sky-400 mt-0.5">{sc.phone}</div>
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => { setEditId(sc.id); setF1(sc.labelBn); setF2(sc.labelEn); setF3(sc.phone); setF4(sc.departmentId); setF5(sc.notesBn); scrollToForm(); }} className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => requestDeleteSc(sc)} className="min-h-[38px] min-w-[38px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- STAFF & ADMIN ACCOUNTS ----------------
  if (kind === 'STAFF') {
    const saveStaff = async (e: React.FormEvent) => {
      e.preventDefault();
      const bn = f2.trim() || f3.trim();
      const en = f3.trim() || f2.trim();
      if (!f1.trim() || !bn || (!editId && !f4)) {
        setErr(t(lang, 'requiredField'));
        return;
      }
      const existing = editId ? snapshot.users.find((u) => u.id === editId) : null;
      const salt = existing && !f4 ? existing.salt : generateSalt();
      const passwordHash =
        existing && !f4 ? existing.passwordHash : await hashPassword(f4, salt);

      const item: User = {
        id: editId || `usr-${Date.now()}`,
        username: f1.trim(),
        fullNameBn: bn,
        fullNameEn: en,
        role: roleVal,
        passwordHash,
        salt,
        isActive: activeVal,
        createdAt: existing?.createdAt || new Date().toISOString(),
      };
      const list = editId
        ? snapshot.users.map((u) => (u.id === editId ? item : u))
        : [item, ...snapshot.users];
      const next = await saveSnapshotWithLog(
        currentUser,
        { ...snapshot, users: list },
        editId ? 'UPDATE' : 'CREATE',
        'USER',
        item.id,
        `অ্যাকাউন্ট সংরক্ষণ: ${item.username} (${item.role})`,
        `Saved user account: ${item.username} (${item.role})`
      );
      onSnapshotChange(next);
      showToast(lang === 'bn' ? 'অ্যাকাউন্ট সংরক্ষিত হয়েছে' : 'Account saved');
      resetForm();
    };

    const requestDeleteStaff = (u: User) => {
      if (u.id === currentUser.id) return;
      setConfirmState({
        label: `@${u.username}`,
        onConfirm: async () => {
          const next = await saveSnapshotWithLog(
            currentUser,
            { ...snapshot, users: snapshot.users.filter((x) => x.id !== u.id) },
            'DELETE',
            'USER',
            u.id,
            `ইউজার মুছে ফেলা হয়েছে: ${u.username}`,
            `Deleted user: ${u.username}`
          );
          onSnapshotChange(next);
          if (editId === u.id) resetForm();
          showToast(lang === 'bn' ? 'ইউজার মুছে ফেলা হয়েছে' : 'Account deleted');
        },
      });
    };

    return (
      <div className="space-y-5">
        <h2 className="text-xl font-bold text-[#0F294A] dark:text-white">{t(lang, 'modStaff')}</h2>
        {renderFeedback()}
        <form
          ref={formRef}
          onSubmit={saveStaff}
          className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 space-y-3 text-sm ${
            editId ? 'border-sky-400 dark:border-sky-500 ring-2 ring-sky-500/15' : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          {editId && (
            <div className="text-xs font-bold text-sky-700 dark:text-sky-400">
              {lang === 'bn' ? 'সম্পাদনা চলছে — পরিবর্তন শেষে Save চাপুন' : 'Editing record — click Save to update'}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input value={f1} onChange={(e) => setF1(e.target.value)} placeholder="Username *" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular" />
            <input value={f2} onChange={(e) => setF2(e.target.value)} placeholder="Full Name (Bangla) *" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <input value={f3} onChange={(e) => setF3(e.target.value)} placeholder="Full Name (English)" className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <input type="password" value={f4} onChange={(e) => setF4(e.target.value)} placeholder={editId ? 'New Password (optional)' : 'Password *'} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <select value={roleVal} onChange={(e) => setRoleVal(e.target.value as UserRole)} className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
              <option value="STAFF">{t(lang, 'roleStaff')}</option>
              <option value="ADMIN">{t(lang, 'roleAdmin')}</option>
            </select>
            <label className="min-h-[42px] px-3 flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={activeVal} onChange={(e) => setActiveVal(e.target.checked)} />
              <span>{t(lang, 'activeDoctor')}</span>
            </label>
          </div>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <div className="flex justify-end gap-2">
            {editId && <button type="button" onClick={resetForm} className="min-h-[40px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">{t(lang, 'cancel')}</button>}
            <button type="submit" className="min-h-[40px] px-5 rounded-xl bg-[#0F294A] dark:bg-sky-600 text-white text-xs font-semibold">{t(lang, 'save')}</button>
          </div>
        </form>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          {snapshot.users.map((u) => (
            <div key={u.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-[#0F294A] dark:text-white">
                  {lang === 'bn' ? u.fullNameBn : u.fullNameEn}
                </div>
                <div className="text-xs font-mono-tabular text-slate-500 mt-0.5">
                  @{u.username} · {u.role} · {u.isActive ? t(lang, 'activeDoctor') : t(lang, 'inactiveDoctor')}
                </div>
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => { setEditId(u.id); setF1(u.username); setF2(u.fullNameBn); setF3(u.fullNameEn); setF4(''); setRoleVal(u.role); setActiveVal(u.isActive); scrollToForm(); }} className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-3.5 h-3.5" /></button>
                {u.id !== currentUser.id && (
                  <button type="button" onClick={() => requestDeleteStaff(u)} className="min-h-[38px] min-w-[38px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40"><Trash2 className="w-3.5 h-3.5" /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- ACTIVITY LOGS ----------------
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-[#0F294A] dark:text-white">{t(lang, 'modLogs')}</h2>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
        {snapshot.activityLogs.map((log) => (
          <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono-tabular text-sky-700 dark:text-sky-400">
                {log.action} · {log.entityType} · @{log.username}
              </div>
              <div className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                {lang === 'bn' ? log.summaryBn : log.summaryEn}
              </div>
            </div>
            <div className="text-xs font-mono-tabular text-slate-500 whitespace-nowrap">
              {new Date(log.timestamp).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
