import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { DatabaseSnapshot, Language } from '../types';
import { DAY_NAMES, localizeNumber, t } from '../i18n/translations';
import { getTodayIsoDate, resolveDoctorAvailabilityForDate } from '../utils/scheduleEngine';
import { buildSearchContext, QUICK_SEARCH_TOPICS, scoreDoctorMatch } from '../utils/doctorSearch';
import { DoctorCard } from './DoctorCard';

interface DoctorSearchScreenProps {
  snapshot: DatabaseSnapshot;
  lang: Language;
  initialQuery?: string;
  initialDepartmentId?: string;
  initialAvailableToday?: boolean;
  onSelectDoctor: (doctorId: string) => void;
}

export const DoctorSearchScreen: React.FC<DoctorSearchScreenProps> = ({
  snapshot,
  lang,
  initialQuery = '',
  initialDepartmentId = 'ALL',
  initialAvailableToday = false,
  onSelectDoctor,
}) => {
  const today = getTodayIsoDate();
  const [nameQuery, setNameQuery] = useState(initialQuery);
  const [dayFilter, setDayFilter] = useState<string>('ALL');
  const [onlyAvailableToday, setOnlyAvailableToday] = useState(initialAvailableToday);

  // Secondary "Others Filter" group (Specialist, Building, Floor)
  const [showOthersFilter, setShowOthersFilter] = useState(false);
  const [departmentId, setDepartmentId] = useState(initialDepartmentId || 'ALL');
  const [shiftFilter, setShiftFilter] = useState<'ALL' | 'MORNING' | 'EVENING'>('ALL');
  const [specialistId, setSpecialistId] = useState('ALL');
  const [buildingId, setBuildingId] = useState('ALL');
  const [floorFilter, setFloorFilter] = useState('ALL');

  useEffect(() => {
    setNameQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (initialDepartmentId) {
      setDepartmentId(initialDepartmentId);
    }
  }, [initialDepartmentId]);

  const searchCtx = useMemo(
    () => buildSearchContext(snapshot.departments, snapshot.specialists, snapshot.buildings),
    [snapshot.departments, snapshot.specialists, snapshot.buildings]
  );

  const deptPriorityMap = useMemo(
    () => new Map(snapshot.departments.map((d, idx) => [d.id, idx])),
    [snapshot.departments]
  );

  const populatedDepartments = useMemo(() => {
    const deptIds = new Set(snapshot.doctors.map((d) => d.departmentId));
    return snapshot.departments.filter((d) => deptIds.has(d.id));
  }, [snapshot.departments, snapshot.doctors]);

  const availableSpecialists = useMemo(() => {
    if (departmentId === 'ALL') return snapshot.specialists;
    return snapshot.specialists.filter((s) => s.departmentId === departmentId);
  }, [snapshot.specialists, departmentId]);

  const availableFloors = useMemo(() => {
    if (buildingId !== 'ALL') {
      const b = snapshot.buildings.find((item) => item.id === buildingId);
      return b?.floors || [];
    }
    const set = new Set<string>();
    snapshot.buildings.forEach((b) => b.floors.forEach((f) => set.add(f)));
    return Array.from(set);
  }, [snapshot.buildings, buildingId]);

  const activeOthersFilterCount = useMemo(() => {
    let count = 0;
    if (specialistId !== 'ALL') count++;
    if (buildingId !== 'ALL') count++;
    if (floorFilter !== 'ALL') count++;
    return count;
  }, [specialistId, buildingId, floorFilter]);

  const results = useMemo(() => {
    const q = nameQuery.trim();

    const matched = snapshot.doctors
      .map((doc) => {
        const score = q ? scoreDoctorMatch(doc, q, searchCtx) : 1;
        if (score <= 0) return null;

        if (departmentId !== 'ALL' && doc.departmentId !== departmentId) return null;
        if (specialistId !== 'ALL' && doc.specialistId !== specialistId) return null;
        if (buildingId !== 'ALL' && doc.buildingId !== buildingId) return null;
        if (floorFilter !== 'ALL' && doc.floor !== floorFilter) return null;

        if (shiftFilter !== 'ALL') {
          const shiftText = (doc.shiftLabel || '').toLowerCase();
          const docSchedules = snapshot.weeklySchedules.filter(
            (ws) => ws.doctorId === doc.id && ws.isActive
          );
          const hasMorningSlot =
            shiftText.includes('morning') ||
            docSchedules.some((ws) => parseInt(ws.startTime.split(':')[0], 10) < 14);
          const hasEveningSlot =
            shiftText.includes('evening') ||
            docSchedules.some((ws) => parseInt(ws.startTime.split(':')[0], 10) >= 14);

          if (shiftFilter === 'MORNING' && !hasMorningSlot) return null;
          if (shiftFilter === 'EVENING' && !hasEveningSlot) return null;
        }

        if (dayFilter !== 'ALL') {
          const dayNum = Number(dayFilter);
          const hasDaySchedule = snapshot.weeklySchedules.some(
            (ws) => ws.doctorId === doc.id && ws.isActive && ws.dayOfWeek === dayNum
          );
          if (!hasDaySchedule) return null;
        }

        const availability = resolveDoctorAvailabilityForDate(
          doc,
          today,
          snapshot.weeklySchedules,
          snapshot.doctorLeaves,
          snapshot.scheduleOverrides
        );

        if (onlyAvailableToday && !availability.isAvailable) return null;

        return { doc, availability, score };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    matched.sort((a, b) => {
      if (q && b.score !== a.score) return b.score - a.score;
      if (q && a.availability.isAvailable !== b.availability.isAvailable) {
        return a.availability.isAvailable ? -1 : 1;
      }
      const pa = deptPriorityMap.get(a.doc.departmentId) ?? 999;
      const pb = deptPriorityMap.get(b.doc.departmentId) ?? 999;
      if (pa !== pb) return pa - pb;
      return a.doc.id.localeCompare(b.doc.id, undefined, { numeric: true });
    });

    return matched;
  }, [
    snapshot,
    searchCtx,
    deptPriorityMap,
    nameQuery,
    departmentId,
    specialistId,
    buildingId,
    floorFilter,
    shiftFilter,
    dayFilter,
    today,
    onlyAvailableToday,
  ]);

  const resetAll = () => {
    setNameQuery('');
    setDayFilter('ALL');
    setDepartmentId('ALL');
    setSpecialistId('ALL');
    setShiftFilter('ALL');
    setBuildingId('ALL');
    setFloorFilter('ALL');
    setOnlyAvailableToday(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B2545] dark:text-white">
            {t(lang, 'searchTitle')}
          </h1>
        </div>

        <button
          type="button"
          onClick={resetAll}
          className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-2 self-start sm:self-auto transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t(lang, 'resetFilters')}</span>
        </button>
      </div>

      {/* Primary Search Panel: Doctor Name/Disease, Department, Day, Shift */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
          {/* 1. Doctor Name / Disease / Symptom */}
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              {lang === 'bn'
                ? 'ডাক্তারের নাম, রোগ বা সমস্যা'
                : 'Doctor Name, Disease or Symptom'}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                placeholder={t(lang, 'quickSearchPlaceholder')}
                className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-teal-500"
              />
              {nameQuery && (
                <button
                  type="button"
                  onClick={() => setNameQuery('')}
                  aria-label={t(lang, 'resetFilters')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* 2. Department Selector */}
          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              {t(lang, 'department')}
            </label>
            <select
              value={departmentId}
              onChange={(e) => {
                setDepartmentId(e.target.value);
                setSpecialistId('ALL');
              }}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-teal-500"
            >
              <option value="ALL">{t(lang, 'allDepartments')}</option>
              {populatedDepartments.map((d) => (
                <option key={d.id} value={d.id}>
                  {lang === 'bn' ? d.nameBn : d.nameEn}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Day Selector */}
          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              {t(lang, 'dayOfWeek')}
            </label>
            <select
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-teal-500"
            >
              <option value="ALL">{t(lang, 'allDays')}</option>
              {[6, 0, 1, 2, 3, 4, 5].map((dayIdx) => (
                <option key={dayIdx} value={String(dayIdx)}>
                  {lang === 'bn'
                    ? `${DAY_NAMES[dayIdx].bn} (${DAY_NAMES[dayIdx].shortEn})`
                    : `${DAY_NAMES[dayIdx].en} (${DAY_NAMES[dayIdx].shortBn})`}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Shift Selector */}
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              {t(lang, 'shift')}
            </label>
            <select
              value={shiftFilter}
              onChange={(e) => setShiftFilter(e.target.value as 'ALL' | 'MORNING' | 'EVENING')}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-teal-500"
            >
              <option value="ALL">{lang === 'bn' ? 'সব শিফট' : 'All Shifts'}</option>
              <option value="MORNING">{lang === 'bn' ? 'সকাল (Morning)' : 'Morning'}</option>
              <option value="EVENING">{lang === 'bn' ? 'বিকাল ও সন্ধ্যা (Evening)' : 'Evening'}</option>
            </select>
          </div>
        </div>

        {/* One-Tap Disease / Symptom Shortcuts */}
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_SEARCH_TOPICS.map((topic) => {
            const isSelected = nameQuery.trim() === topic.query;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setNameQuery(isSelected ? '' : topic.query)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#0B2545] text-white dark:bg-teal-600'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {lang === 'bn' ? topic.labelBn : topic.labelEn}
              </button>
            );
          })}
        </div>

        {/* Availability Toggle + Others Filter Toggle */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setOnlyAvailableToday((prev) => !prev)}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              onlyAvailableToday
                ? 'bg-[#0B2545] text-white dark:bg-teal-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {t(lang, 'onlyAvailableToday')}
          </button>

          <button
            type="button"
            onClick={() => setShowOthersFilter((v) => !v)}
            className={`min-h-[40px] px-3.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              showOthersFilter || activeOthersFilterCount > 0
                ? 'border-[#0B2545]/40 bg-[#0B2545]/5 text-[#0B2545] dark:border-teal-500/50 dark:bg-teal-950/30 dark:text-teal-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>
              {showOthersFilter ? t(lang, 'hideFilters') : t(lang, 'moreFilters')}
              {activeOthersFilterCount > 0
                ? ` (${localizeNumber(activeOthersFilterCount, lang)})`
                : ''}
            </span>
            {showOthersFilter ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          <span className="ml-auto text-xs font-mono-tabular font-semibold text-slate-600 dark:text-slate-400">
            {localizeNumber(results.length, lang)} {t(lang, 'resultsCount')}
          </span>
        </div>

        {/* Collapsible "Others Filter" Panel (Specialist, Building, Floor) */}
        {showOthersFilter && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3.5">

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                {t(lang, 'specialist')}
              </label>
              <select
                value={specialistId}
                onChange={(e) => setSpecialistId(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="ALL">{lang === 'bn' ? 'সকল বিশেষজ্ঞ' : 'All Specialists'}</option>
                {availableSpecialists.map((s) => (
                  <option key={s.id} value={s.id}>
                    {lang === 'bn' ? s.titleBn : s.titleEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                {t(lang, 'building')}
              </label>
              <select
                value={buildingId}
                onChange={(e) => {
                  setBuildingId(e.target.value);
                  setFloorFilter('ALL');
                }}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="ALL">{t(lang, 'allBuildings')}</option>
                {snapshot.buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {lang === 'bn' ? b.nameBn : b.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                {t(lang, 'liftLevel')}
              </label>
              <select
                value={floorFilter}
                onChange={(e) => setFloorFilter(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="ALL">{t(lang, 'allFloors')}</option>
                {availableFloors.map((fl) => (
                  <option key={fl} value={fl}>
                    {fl}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </section>

      {/* Search Results */}
      {results.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t(lang, 'noResultsTitle')}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t(lang, 'noResultsDesc')}
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-4 min-h-[44px] px-5 py-2 rounded-lg bg-[#0B2545] dark:bg-teal-600 text-white text-xs font-semibold"
          >
            {t(lang, 'resetFilters')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {results.map(({ doc, availability }) => (
            <DoctorCard
              key={doc.id}
              doctor={doc}
              department={snapshot.departments.find((d) => d.id === doc.departmentId)}
              specialist={snapshot.specialists.find((s) => s.id === doc.specialistId)}
              building={snapshot.buildings.find((b) => b.id === doc.buildingId)}
              availability={availability}
              weeklySchedules={snapshot.weeklySchedules}
              lang={lang}
              onSelect={onSelectDoctor}
            />
          ))}
        </div>
      )}
    </div>
  );
};
