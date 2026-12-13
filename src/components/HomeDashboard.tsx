import React, { useMemo, useState } from 'react';
import { Search, ArrowRight, Calendar, Phone, X } from 'lucide-react';
import { HOSPITAL_LOGO_IMAGE } from '../data/seedData';
import { DatabaseSnapshot, Language } from '../types';
import { formatDateReadable, localizeNumber, t } from '../i18n/translations';
import { getTodayIsoDate, resolveDoctorAvailabilityForDate } from '../utils/scheduleEngine';
import { buildSearchContext, QUICK_SEARCH_TOPICS, scoreDoctorMatch } from '../utils/doctorSearch';
import { DoctorCard } from './DoctorCard';

interface HomeDashboardProps {
  snapshot: DatabaseSnapshot;
  lang: Language;
  onSearchNavigate: (query: string, departmentId?: string, availableToday?: boolean) => void;
  onSelectDoctor: (doctorId: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  snapshot,
  lang,
  onSearchNavigate,
  onSelectDoctor,
}) => {
  const [quickQuery, setQuickQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [shiftFilter, setShiftFilter] = useState<'ALL' | 'MORNING' | 'EVENING'>('ALL');
  const today = getTodayIsoDate();

  const searchCtx = useMemo(
    () => buildSearchContext(snapshot.departments, snapshot.specialists, snapshot.buildings),
    [snapshot.departments, snapshot.specialists, snapshot.buildings]
  );

  const activeDoctors = useMemo(
    () => snapshot.doctors.filter((d) => d.isActive),
    [snapshot.doctors]
  );

  const allDoctorsWithStatus = useMemo(() => {
    return activeDoctors.map((doc) => ({
      doctor: doc,
      availability: resolveDoctorAvailabilityForDate(
        doc,
        today,
        snapshot.weeklySchedules,
        snapshot.doctorLeaves,
        snapshot.scheduleOverrides
      ),
    }));
  }, [activeDoctors, today, snapshot.weeklySchedules, snapshot.doctorLeaves, snapshot.scheduleOverrides]);

  const todaysAvailableCount = useMemo(
    () => allDoctorsWithStatus.filter((item) => item.availability.isAvailable).length,
    [allDoctorsWithStatus]
  );

  const populatedDepartments = useMemo(() => {
    const activeDeptIds = new Set(activeDoctors.map((d) => d.departmentId));
    return snapshot.departments.filter((dept) => activeDeptIds.has(dept.id));
  }, [snapshot.departments, activeDoctors]);

  const deptPriorityMap = useMemo(
    () => new Map(snapshot.departments.map((d, idx) => [d.id, idx])),
    [snapshot.departments]
  );

  const filteredDoctors = useMemo(() => {
    const q = quickQuery.trim();

    const matched = allDoctorsWithStatus
      .map(({ doctor, availability }) => {
        if (selectedDept !== 'ALL' && doctor.departmentId !== selectedDept) return null;

        if (shiftFilter !== 'ALL') {
          const shiftText = (doctor.shiftLabel || '').toLowerCase();
          const docSchedules = snapshot.weeklySchedules.filter(
            (ws) => ws.doctorId === doctor.id && ws.isActive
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

        const score = q ? scoreDoctorMatch(doctor, q, searchCtx) : 1;
        if (score <= 0) return null;

        return { doctor, availability, score };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    matched.sort((a, b) => {
      if (q && b.score !== a.score) return b.score - a.score;
      if (q && a.availability.isAvailable !== b.availability.isAvailable) {
        return a.availability.isAvailable ? -1 : 1;
      }
      const pa = deptPriorityMap.get(a.doctor.departmentId) ?? 999;
      const pb = deptPriorityMap.get(b.doctor.departmentId) ?? 999;
      if (pa !== pb) return pa - pb;
      return a.doctor.id.localeCompare(b.doctor.id, undefined, { numeric: true });
    });

    return matched;
  }, [allDoctorsWithStatus, selectedDept, shiftFilter, quickQuery, searchCtx, deptPriorityMap, snapshot.weeklySchedules]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchNavigate(quickQuery.trim(), selectedDept === 'ALL' ? undefined : selectedDept, false);
  };

  return (
    <div className="space-y-6">
      {/* Authoritative Hospital Clinical Header & Smart Search */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <img
              src={HOSPITAL_LOGO_IMAGE}
              alt="DCIMCH Logo"
              className="h-12 sm:h-14 w-auto object-contain bg-white rounded-lg p-1 border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div>
              <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-[#0B2545] dark:text-white text-balance leading-snug">
                {t(lang, 'hospitalName')}
              </h1>
              <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-teal-300">
                <Calendar className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>{formatDateReadable(today, lang)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="tel:10651"
              className="min-h-[42px] px-3.5 py-2 rounded-lg border border-teal-700/25 bg-teal-50/80 dark:bg-teal-950/40 dark:border-teal-800 text-teal-900 dark:text-teal-300 hover:bg-teal-700 hover:text-white dark:hover:bg-teal-600 dark:hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{t(lang, 'hotlineNumber')}:</span>
              <span className="font-mono-tabular font-bold">10651</span>
            </a>
          </div>
        </div>

        <form onSubmit={handleQuickSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={t(lang, 'quickSearchPlaceholder')}
              className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-teal-500"
            />
            {quickQuery && (
              <button
                type="button"
                onClick={() => setQuickQuery('')}
                aria-label={t(lang, 'resetFilters')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-lg bg-[#0B2545] hover:bg-[#153660] dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t(lang, 'searchNow')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* One-Tap Quick Disease / Symptom Shortcuts */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_SEARCH_TOPICS.slice(0, 8).map((topic) => {
            const isSelected = quickQuery.trim() === topic.query;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setQuickQuery(isSelected ? '' : topic.query)}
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

        {/* Clinical Roster Summary Strip */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-8 gap-y-2 text-xs">
          <div className="flex items-baseline gap-2">
            <span className="text-slate-500 dark:text-slate-400">{t(lang, 'totalDoctors')}:</span>
            <span className="text-base font-bold font-mono-tabular text-[#0B2545] dark:text-white">
              {localizeNumber(activeDoctors.length, lang)}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-slate-500 dark:text-slate-400">{t(lang, 'availableToday')}:</span>
            <span className="text-base font-bold font-mono-tabular text-teal-700 dark:text-teal-400">
              {localizeNumber(todaysAvailableCount, lang)}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-slate-500 dark:text-slate-400">{t(lang, 'totalDepartments')}:</span>
            <span className="text-base font-bold font-mono-tabular text-[#0B2545] dark:text-white">
              {localizeNumber(populatedDepartments.length, lang)}
            </span>
          </div>
        </div>
      </section>

      {/* Priority-Ordered Department Filter Bar (English + Bangla) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm sm:text-base font-bold text-[#0B2545] dark:text-white">
            {t(lang, 'browseDepartments')}
          </h2>
          <button
            type="button"
            onClick={() => onSearchNavigate(quickQuery.trim(), selectedDept === 'ALL' ? undefined : selectedDept, false)}
            className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
          >
            {t(lang, 'viewAllDoctors')}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDept('ALL')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedDept === 'ALL'
                ? 'bg-[#0B2545] text-white dark:bg-teal-600'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t(lang, 'allDepartments')}
          </button>
          {populatedDepartments.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => setSelectedDept(dept.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedDept === dept.id
                  ? 'bg-[#0B2545] text-white dark:bg-teal-600'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {lang === 'bn' ? dept.nameBn : dept.nameEn}
            </button>
          ))}
        </div>
      </section>

      {/* Complete Doctor Directory List */}
      <section className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0B2545] dark:text-white">
              {t(lang, 'allDoctorsHeading')}
            </h2>
            <p className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {localizeNumber(filteredDoctors.length, lang)} {t(lang, 'resultsCount')}
            </p>
          </div>

          <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 gap-1 self-start sm:self-auto">
            {(
              [
                { key: 'ALL', bn: 'সব শিফট', en: 'All Shifts' },
                { key: 'MORNING', bn: 'সকাল', en: 'Morning' },
                { key: 'EVENING', bn: 'বিকাল ও সন্ধ্যা', en: 'Evening' },
              ] as const
            ).map((sh) => (
              <button
                key={sh.key}
                type="button"
                onClick={() => setShiftFilter(sh.key)}
                className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  shiftFilter === sh.key
                    ? 'bg-white dark:bg-slate-900 text-[#0B2545] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lang === 'bn' ? sh.bn : sh.en}
              </button>
            ))}
          </div>
        </div>

        {filteredDoctors.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t(lang, 'noResultsTitle')}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuickQuery('');
                setSelectedDept('ALL');
                setShiftFilter('ALL');
              }}
              className="mt-4 min-h-[44px] px-5 py-2 rounded-lg bg-[#0B2545] dark:bg-teal-600 text-white text-xs font-semibold"
            >
              {t(lang, 'resetFilters')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredDoctors.map(({ doctor, availability }) => (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                department={snapshot.departments.find((d) => d.id === doctor.departmentId)}
                specialist={snapshot.specialists.find((s) => s.id === doctor.specialistId)}
                building={snapshot.buildings.find((b) => b.id === doctor.buildingId)}
                availability={availability}
                weeklySchedules={snapshot.weeklySchedules}
                lang={lang}
                onSelect={onSelectDoctor}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
