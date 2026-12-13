import React, { useMemo, useState } from 'react';
import { Calendar, Phone } from 'lucide-react';
import { DatabaseSnapshot, Language } from '../types';
import {
  DAY_NAMES,
  formatDateReadable,
  formatTime12h,
  localizeNumber,
  t,
} from '../i18n/translations';
import {
  addDaysIsoDate,
  formatDayRange,
  formatOffDaysSummary,
  getDayOfWeekFromIso,
  getTodayIsoDate,
  groupWeeklySchedules,
  resolveDoctorAvailabilityForDate,
} from '../utils/scheduleEngine';
import { DoctorAvatar } from './DoctorAvatar';

interface ScheduleExplorerScreenProps {
  snapshot: DatabaseSnapshot;
  lang: Language;
  onSelectDoctor: (doctorId: string) => void;
}

export const ScheduleExplorerScreen: React.FC<ScheduleExplorerScreenProps> = ({
  snapshot,
  lang,
  onSelectDoctor,
}) => {
  const today = getTodayIsoDate();
  const [selectedDate, setSelectedDate] = useState(today);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'AVAILABLE' | 'UNAVAILABLE'>('AVAILABLE');
  const [departmentId, setDepartmentId] = useState('ALL');

  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDaysIsoDate(today, i)),
    [today]
  );

  const populatedDepartments = useMemo(() => {
    const deptIds = new Set(snapshot.doctors.filter((d) => d.isActive).map((d) => d.departmentId));
    return snapshot.departments.filter((d) => deptIds.has(d.id));
  }, [snapshot.departments, snapshot.doctors]);

  const scheduleItems = useMemo(() => {
    const base = snapshot.doctors
      .filter((d) => d.isActive)
      .filter((d) => departmentId === 'ALL' || d.departmentId === departmentId)
      .map((doc) => {
        const docWeekly = snapshot.weeklySchedules.filter((w) => w.doctorId === doc.id && w.isActive);
        return {
          doc,
          dept: snapshot.departments.find((dp) => dp.id === doc.departmentId),
          bld: snapshot.buildings.find((b) => b.id === doc.buildingId),
          groupedRanges: groupWeeklySchedules(docWeekly),
          offSummary: formatOffDaysSummary(docWeekly, lang, DAY_NAMES),
          availability: resolveDoctorAvailabilityForDate(
            doc,
            selectedDate,
            snapshot.weeklySchedules,
            snapshot.doctorLeaves,
            snapshot.scheduleOverrides
          ),
        };
      })
      .filter((item) => {
        if (statusFilter === 'AVAILABLE') return item.availability.isAvailable;
        if (statusFilter === 'UNAVAILABLE') return !item.availability.isAvailable;
        return true;
      });

    return base.sort((a, b) => {
      const timeA = a.availability.slots[0]?.startTime || '99:99';
      const timeB = b.availability.slots[0]?.startTime || '99:99';
      const tCmp = timeA.localeCompare(timeB);
      if (tCmp !== 0) return tCmp;
      return (lang === 'bn' ? a.doc.nameBn : a.doc.nameEn).localeCompare(
        lang === 'bn' ? b.doc.nameBn : b.doc.nameEn
      );
    });
  }, [snapshot, selectedDate, statusFilter, departmentId, lang]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F294A] dark:text-white">
            {t(lang, 'navSchedules')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {formatDateReadable(selectedDate, lang)}
          </p>
        </div>

        <select
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          className="min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100"
        >
          <option value="ALL">{t(lang, 'allDepartments')}</option>
          {populatedDepartments.map((d) => (
            <option key={d.id} value={d.id}>
              {lang === 'bn' ? d.nameBn : d.nameEn}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* 7-Day Horizontal Date Scroller */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {weekDates.map((dStr) => {
            const dow = getDayOfWeekFromIso(dStr);
            const dayNum = dStr.split('-')[2];
            const isSelected = dStr === selectedDate;
            return (
              <button
                key={dStr}
                type="button"
                onClick={() => setSelectedDate(dStr)}
                className={`min-w-[74px] min-h-[58px] px-3 py-2 rounded-xl border text-center shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-[#0F294A] border-[#0F294A] text-white dark:bg-teal-600 dark:border-teal-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="text-[11px] font-medium opacity-80">
                  {lang === 'bn' ? DAY_NAMES[dow].shortBn : DAY_NAMES[dow].shortEn}
                </div>
                <div className="text-base font-bold font-mono-tabular mt-0.5">
                  {localizeNumber(Number(dayNum), lang)}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Calendar className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value || today)}
            className="min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-tabular text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 gap-1">
          {(['AVAILABLE', 'UNAVAILABLE', 'ALL'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setStatusFilter(mode)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === mode
                  ? 'bg-white dark:bg-slate-900 text-[#0F294A] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {mode === 'AVAILABLE' && (lang === 'bn' ? 'উপস্থিত ডাক্তার' : 'Scheduled')}
              {mode === 'UNAVAILABLE' && (lang === 'bn' ? 'ছুটি / অনুপস্থিত' : 'Leave / Off')}
              {mode === 'ALL' && (lang === 'bn' ? 'সকল ডাক্তার' : 'All Doctors')}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono-tabular font-semibold text-slate-600 dark:text-slate-400">
          {localizeNumber(scheduleItems.length, lang)} {t(lang, 'resultsCount')}
        </span>
      </div>

      {scheduleItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {t(lang, 'noResultsTitle')}
        </div>
      ) : (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {scheduleItems.map(({ doc, dept, bld, groupedRanges, offSummary, availability }) => {
              const isLeaveOrCancelled =
                availability.source === 'LEAVE' || availability.source === 'CANCELLED_OVERRIDE';
              return (
              <div
                key={doc.id}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isLeaveOrCancelled
                    ? 'bg-red-50/75 dark:bg-red-950/25 hover:bg-red-50 dark:hover:bg-red-950/35'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectDoctor(doc.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectDoctor(doc.id);
                    }
                  }}
                  className="flex items-center gap-4 cursor-pointer min-w-0 flex-1"
                >
                  <DoctorAvatar doctor={doc} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`font-mono-tabular font-semibold ${
                          isLeaveOrCancelled
                            ? 'text-red-700 dark:text-red-400'
                            : 'text-[#0B2545] dark:text-teal-300'
                        }`}
                      >
                        {doc.doctorCode}
                      </span>
                      {dept && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {lang === 'bn' ? dept.nameBn : dept.nameEn}
                          </span>
                        </>
                      )}
                      {groupedRanges.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-teal-700 dark:text-teal-400">
                            {groupedRanges
                              .map((g) => formatDayRange(g.days, lang, DAY_NAMES))
                              .join(' | ')}
                          </span>
                        </>
                      )}
                      {offSummary.hasSchedule && offSummary.offDays.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-amber-700 dark:text-amber-400">
                            {lang === 'bn' ? `বন্ধ: ${offSummary.label}` : `Off: ${offSummary.label}`}
                          </span>
                        </>
                      )}
                    </div>
                    <div
                      className={`text-sm sm:text-base font-bold truncate mt-0.5 ${
                        isLeaveOrCancelled
                          ? 'text-red-900 dark:text-red-200'
                          : 'text-[#0B2545] dark:text-white'
                      }`}
                    >
                      {lang === 'bn' ? doc.nameBn : doc.nameEn}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {bld ? (lang === 'bn' ? bld.nameBn : bld.nameEn) : ''} · {t(lang, 'room')}{' '}
                      {localizeNumber(doc.roomNumber, lang)} · {doc.liftLevel || doc.floor}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
                  <div className="text-right">
                    {availability.isAvailable ? (
                      <div className="space-y-0.5">
                        {availability.slots.map((s, idx) => (
                          <div key={idx} className="text-xs sm:text-sm font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                            {formatTime12h(s.startTime, lang)} – {formatTime12h(s.endTime, lang)}
                          </div>
                        ))}
                        <div className="text-[11px] text-teal-700 dark:text-teal-400">
                          {availability.source === 'SPECIAL_OVERRIDE'
                            ? t(lang, 'statusSpecialOverride')
                            : t(lang, 'statusRegularSchedule')}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div
                          className={`text-xs font-bold ${
                            isLeaveOrCancelled
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {availability.source === 'LEAVE' && (
                            <>
                              {t(lang, 'statusOnLeave')}
                              {availability.isIndefiniteLeave
                                ? ` (${t(lang, 'untilFurtherNotice')})`
                                : availability.leaveEndDate
                                ? ` (${lang === 'bn' ? 'পর্যন্ত: ' : 'Until: '}${availability.leaveEndDate})`
                                : ''}
                            </>
                          )}
                          {availability.source === 'CANCELLED_OVERRIDE' && t(lang, 'statusCancelled')}
                          {availability.source === 'NO_SCHEDULE' && t(lang, 'statusNoSchedule')}
                        </div>
                        {(availability.reasonBn || availability.reasonEn) && (
                          <div
                            className={`text-[11px] max-w-xs truncate ${
                              isLeaveOrCancelled
                                ? 'text-red-600 dark:text-red-300'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {lang === 'bn' ? availability.reasonBn : availability.reasonEn}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <a
                    href={`tel:${doc.serialPhone}`}
                    className="min-h-[44px] px-3.5 py-2 rounded-lg border border-teal-600/30 bg-teal-50/70 hover:bg-teal-600 text-teal-800 hover:text-white dark:bg-teal-950/40 dark:border-teal-800 dark:text-teal-300 dark:hover:bg-teal-600 dark:hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span className="font-mono-tabular">{doc.serialPhone}</span>
                  </a>
                </div>
              </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
