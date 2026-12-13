import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  CalendarX,
  Check,
  Clock,
  Copy,
  MapPin,
  Phone,
  Stethoscope,
  AlertTriangle,
} from 'lucide-react';
import { DatabaseSnapshot, Doctor, Language } from '../types';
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
  getTodayIsoDate,
  groupWeeklySchedules,
  resolveDoctorAvailabilityForDate,
} from '../utils/scheduleEngine';
import { DoctorAvatar } from './DoctorAvatar';

interface DoctorProfileScreenProps {
  doctor: Doctor;
  snapshot: DatabaseSnapshot;
  lang: Language;
  onBack: () => void;
}

export const DoctorProfileScreen: React.FC<DoctorProfileScreenProps> = ({
  doctor,
  snapshot,
  lang,
  onBack,
}) => {
  const today = getTodayIsoDate();
  const [checkDate, setCheckDate] = useState(today);
  const [copied, setCopied] = useState(false);

  const dept = snapshot.departments.find((d) => d.id === doctor.departmentId);
  const spec = snapshot.specialists.find((s) => s.id === doctor.specialistId);
  const building = snapshot.buildings.find((b) => b.id === doctor.buildingId);

  const docWeekly = snapshot.weeklySchedules.filter((w) => w.doctorId === doctor.id && w.isActive);
  const groupedWeekly = groupWeeklySchedules(docWeekly);
  const offSummary = formatOffDaysSummary(docWeekly, lang, DAY_NAMES);

  const leaves = snapshot.doctorLeaves
    .filter((l) => l.doctorId === doctor.id)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const activeOrUpcomingLeaves = leaves.filter((l) => l.isIndefinite || l.endDate >= today);

  const overrides = snapshot.scheduleOverrides.filter((o) => o.doctorId === doctor.id);

  const todayAvailability = resolveDoctorAvailabilityForDate(
    doctor,
    today,
    snapshot.weeklySchedules,
    snapshot.doctorLeaves,
    snapshot.scheduleOverrides
  );

  const dateAvailability = resolveDoctorAvailabilityForDate(
    doctor,
    checkDate,
    snapshot.weeklySchedules,
    snapshot.doctorLeaves,
    snapshot.scheduleOverrides
  );

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(doctor.serialPhone);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unsupported
    }
  };

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t(lang, 'back')}</span>
      </button>

      {/* Live Today Availability & Leave Notice Banner */}
      <section
        className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          todayAvailability.source === 'LEAVE' ||
          todayAvailability.source === 'CANCELLED_OVERRIDE' ||
          !doctor.isActive
            ? 'bg-red-50 dark:bg-red-950/35 border-red-300 dark:border-red-800 text-red-950 dark:text-red-100'
            : todayAvailability.isAvailable
            ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
            : 'bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-200'
        }`}
      >
        <div className="flex items-start gap-3">
          {todayAvailability.source === 'LEAVE' ||
          todayAvailability.source === 'CANCELLED_OVERRIDE' ||
          !doctor.isActive ? (
            <CalendarX className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
          ) : todayAvailability.isAvailable ? (
            <CalendarCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
          ) : (
            <CalendarX className="w-5 h-5 text-slate-500 dark:text-slate-400 mt-0.5 shrink-0" />
          )}

          <div className="space-y-0.5">
            <div className="text-sm sm:text-base font-bold">
              {!doctor.isActive
                ? t(lang, 'inactiveDoctor')
                : todayAvailability.source === 'LEAVE'
                ? t(lang, 'onLeaveTodayStatus')
                : todayAvailability.source === 'CANCELLED_OVERRIDE'
                ? t(lang, 'cancelledTodayStatus')
                : todayAvailability.isAvailable
                ? t(lang, 'availableTodayStatus')
                : t(lang, 'noChamberTodayStatus')}
            </div>

            {todayAvailability.isAvailable ? (
              <div className="text-xs sm:text-sm font-medium tabular-nums">
                {formatDateReadable(today, lang)} ·{' '}
                {todayAvailability.slots
                  .map((s) => `${formatTime12h(s.startTime, lang)} – ${formatTime12h(s.endTime, lang)}`)
                  .join(' , ')}
              </div>
            ) : (
              <div className="text-xs sm:text-sm font-medium space-y-1">
                {(todayAvailability.reasonBn || todayAvailability.reasonEn) && (
                  <div>{lang === 'bn' ? todayAvailability.reasonBn : todayAvailability.reasonEn}</div>
                )}
                {todayAvailability.source === 'LEAVE' &&
                  (todayAvailability.isIndefiniteLeave ? (
                    <div className="pt-1 text-xs font-bold underline underline-offset-2">
                      {t(lang, 'untilFurtherNotice')}
                    </div>
                  ) : todayAvailability.leaveStartDate && todayAvailability.leaveEndDate ? (
                    <div className="pt-1 flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold">
                      <span>
                        {lang === 'bn' ? 'কবে ছুটিতে গেছেন: ' : 'Leave Started: '}
                        <span className="font-mono-tabular">
                          {formatDateReadable(todayAvailability.leaveStartDate, lang)}
                        </span>
                      </span>
                      <span>
                        {lang === 'bn' ? 'ছুটি শেষ: ' : 'Leave Ends: '}
                        <span className="font-mono-tabular">
                          {formatDateReadable(todayAvailability.leaveEndDate, lang)}
                        </span>
                      </span>
                      <span>
                        {lang === 'bn' ? 'পুনরায় আসবেন: ' : 'Expected Return: '}
                        <span className="font-mono-tabular underline underline-offset-2">
                          {formatDateReadable(addDaysIsoDate(todayAvailability.leaveEndDate, 1), lang)}
                        </span>
                      </span>
                    </div>
                  ) : null)}
              </div>
            )}
          </div>
        </div>

        <div className="text-xs font-mono-tabular opacity-85 whitespace-nowrap">
          {formatDateReadable(today, lang)}
        </div>
      </section>

      {/* Active / Upcoming Leave Notice */}
      {activeOrUpcomingLeaves.length > 0 && (
        <section className="rounded-xl border border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-red-700 dark:text-red-400">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{t(lang, 'upcomingLeaveNotice')}</span>
          </div>
          <div className="space-y-1.5 pl-6 text-xs text-slate-700 dark:text-slate-300">
            {activeOrUpcomingLeaves.map((lv) => {
              const end = lv.endDate && lv.endDate >= lv.startDate ? lv.endDate : lv.startDate;
              const returnDate = addDaysIsoDate(end, 1);
              const isCurrentlyActive = lv.isIndefinite || (lv.startDate <= today && end >= today);
              return (
                <div
                  key={lv.id}
                  className={isCurrentlyActive ? 'font-semibold text-red-700 dark:text-red-300' : ''}
                >
                  {lv.isIndefinite ? (
                    <div className="font-bold">{t(lang, 'untilFurtherNotice')}</div>
                  ) : (
                    <div>
                      <span>{lang === 'bn' ? 'ছুটিতে গেছেন: ' : 'Leave From: '}</span>
                      <span className="font-mono-tabular">{formatDateReadable(lv.startDate, lang)}</span>
                      {' · '}
                      <span>{lang === 'bn' ? 'আসবেন: ' : 'Returns: '}</span>
                      <span className="font-mono-tabular font-bold">{formatDateReadable(returnDate, lang)}</span>
                    </div>
                  )}
                  {(lv.reasonBn || lv.reasonEn) && (
                    <div className="opacity-85">
                      {lang === 'bn' ? lv.reasonBn : lv.reasonEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Clinical Dossier Header */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-start gap-6">
          <DoctorAvatar doctor={doctor} size="lg" />

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono-tabular font-bold text-[#0F294A] dark:text-teal-300">
                {t(lang, 'doctorId')}: {doctor.doctorCode}
              </span>
              {dept && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{lang === 'bn' ? dept.nameBn : dept.nameEn}</span>
                </>
              )}
              {doctor.shiftLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{doctor.shiftLabel}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className={doctor.isActive ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-red-600 dark:text-red-400 font-semibold'}>
                {doctor.isActive ? t(lang, 'activeDoctor') : t(lang, 'inactiveDoctor')}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white leading-snug">
              {lang === 'bn' ? doctor.nameBn : doctor.nameEn}
            </h1>
            {doctor.nameBn !== doctor.nameEn && (
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                {lang === 'bn' ? doctor.nameEn : doctor.nameBn}
              </p>
            )}

            {spec && (
              <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">
                {lang === 'bn' ? spec.titleBn : spec.titleEn}
              </p>
            )}

            <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm border-t border-slate-100 dark:border-slate-800">
              <div className="sm:col-span-2 lg:col-span-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'degrees')}</div>
                <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{doctor.degrees}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'designation')}</div>
                <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                  {lang === 'bn' ? doctor.designationBn : doctor.designationEn}
                </div>
              </div>
              {doctor.workPlace && doctor.workPlace !== '—' && (
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'workPlace')}</div>
                  <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{doctor.workPlace}</div>
                </div>
              )}
              {doctor.freshVisitFee && doctor.freshVisitFee !== '—' && (
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'freshVisit')}</div>
                  <div className="font-bold font-mono-tabular text-[#0F294A] dark:text-teal-300 mt-0.5">
                    {localizeNumber(doctor.freshVisitFee, lang)}
                  </div>
                </div>
              )}
              {doctor.followUpVisitFee && doctor.followUpVisitFee !== '—' && (
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'followUpVisit')}</div>
                  <div className="font-semibold font-mono-tabular text-slate-900 dark:text-slate-100 mt-0.5">
                    {localizeNumber(doctor.followUpVisitFee, lang)}
                  </div>
                </div>
              )}
              {doctor.reportVisitFee && doctor.reportVisitFee !== '—' && (
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'reportVisit')}</div>
                  <div className="font-semibold font-mono-tabular text-slate-900 dark:text-slate-100 mt-0.5">
                    {localizeNumber(doctor.reportVisitFee, lang)}
                  </div>
                </div>
              )}
              {doctor.roomExt && doctor.roomExt !== '—' && (
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'roomExt')}</div>
                  <div className="font-semibold font-mono-tabular text-slate-900 dark:text-slate-100 mt-0.5">
                    {localizeNumber(doctor.roomExt, lang)}
                  </div>
                </div>
              )}
              {doctor.attnExt && doctor.attnExt !== '—' && (
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'attnExt')}</div>
                  <div className="font-semibold font-mono-tabular text-slate-900 dark:text-slate-100 mt-0.5">
                    {localizeNumber(doctor.attnExt, lang)}
                  </div>
                </div>
              )}
              {doctor.doctorMobile && doctor.doctorMobile !== '—' && (
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'doctorMobile')}</div>
                  <a
                    href={`tel:${doctor.doctorMobile}`}
                    className="inline-block font-bold font-mono-tabular text-teal-700 dark:text-teal-300 hover:underline mt-0.5"
                  >
                    {doctor.doctorMobile}
                  </a>
                </div>
              )}
              {doctor.shiftLabel && (
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'shift')}</div>
                  <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{doctor.shiftLabel}</div>
                </div>
              )}
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'experience')}</div>
                <div className="font-medium font-mono-tabular text-slate-900 dark:text-slate-100 mt-0.5">
                  {localizeNumber(doctor.experienceYears, lang)} {t(lang, 'years')}
                </div>
              </div>
            </div>

            {(doctor.treatedConditionsBn || doctor.treatedConditionsEn) && (
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F294A] dark:text-teal-300">
                  <Stethoscope className="w-4 h-4 shrink-0" />
                  <span>{t(lang, 'treatedConditions')}</span>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-slate-800 dark:text-slate-200">
                  {(lang === 'bn'
                    ? doctor.treatedConditionsBn || doctor.treatedConditionsEn || ''
                    : doctor.treatedConditionsEn || doctor.treatedConditionsBn || ''
                  )
                    .split(',')
                    .map((item) => item.trim())
                    .filter(Boolean)
                    .map((condition, idx) => (
                      <li key={idx} className="flex items-start gap-2 leading-snug">
                        <Check className="w-4 h-4 text-teal-600 dark:text-teal-400 mt-0.5 shrink-0" />
                        <span>{condition}</span>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Chamber & Direct Call Action Bar */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-start gap-2.5 text-sm text-slate-800 dark:text-slate-200">
              <MapPin className="w-4 h-4 text-teal-700 dark:text-teal-400 mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold">{t(lang, 'chamberLocation')}: </span>
                <span>
                  {building ? (lang === 'bn' ? building.nameBn : building.nameEn) : ''} · {t(lang, 'room')} {localizeNumber(doctor.roomNumber, lang)} · {doctor.liftLevel || doctor.floor}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <span>
                {t(lang, 'walkInSerial')}:{' '}
                <strong className={(doctor.walkInSerialAvailable ?? true) ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                  {(doctor.walkInSerialAvailable ?? true) ? t(lang, 'yes') : t(lang, 'no')}
                </strong>
              </span>
              <span>
                {t(lang, 'sameDaySerial')}:{' '}
                <strong className={doctor.sameDaySerialAvailable ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                  {doctor.sameDaySerialAvailable ? t(lang, 'yes') : t(lang, 'no')}
                </strong>
              </span>
              <span>
                {t(lang, 'advanceSerial')}:{' '}
                <strong className={doctor.advanceSerialAvailable ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                  {doctor.advanceSerialAvailable ? t(lang, 'yes') : t(lang, 'no')}
                </strong>
              </span>
              <span>
                {t(lang, 'activeDoctor')}:{' '}
                <strong className={doctor.isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                  {doctor.isActive ? t(lang, 'yes') : t(lang, 'no')}
                </strong>
              </span>
            </div>

            {doctor.chamberOffNotice && (
              <div className="rounded-lg border border-amber-200 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 px-3 py-2 text-xs font-medium text-amber-900 dark:text-amber-200">
                <span className="font-bold">{t(lang, 'chamberNotice')}: </span>
                {doctor.chamberOffNotice}
              </div>
            )}

            {(doctor.notesBn || doctor.notesEn) && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'bn' ? doctor.notesBn : doctor.notesEn}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row gap-2.5">
            <a
              href={`tel:${doctor.serialPhone}`}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-lg bg-[#0F294A] hover:bg-[#13315C] dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>{t(lang, 'callNow')}</span>
              <span className="font-mono-tabular">{doctor.serialPhone}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyPhone}
              className="min-h-[48px] px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? t(lang, 'copied') : t(lang, 'copyNumber')}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Date Status Checker */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0F294A] dark:text-white">
              {t(lang, 'dateStatusCheck')}
            </h2>
            <Calendar className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          </div>

          <input
            type="date"
            value={checkDate}
            onChange={(e) => setCheckDate(e.target.value || today)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />

          <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {formatDateReadable(checkDate, lang)}
          </div>

          <div
            className={`p-4 rounded-lg border space-y-2 ${
              dateAvailability.source === 'LEAVE' ||
              dateAvailability.source === 'CANCELLED_OVERRIDE' ||
              dateAvailability.source === 'INACTIVE'
                ? 'bg-red-50 dark:bg-red-950/35 border-red-300 dark:border-red-800'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              {dateAvailability.isAvailable ? (
                <CalendarCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <CalendarX className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
              )}
              <span
                className={
                  dateAvailability.source === 'LEAVE' ||
                  dateAvailability.source === 'CANCELLED_OVERRIDE' ||
                  dateAvailability.source === 'INACTIVE'
                    ? 'text-red-800 dark:text-red-200'
                    : 'text-slate-900 dark:text-white'
                }
              >
                {dateAvailability.source === 'SPECIAL_OVERRIDE' && t(lang, 'statusSpecialOverride')}
                {dateAvailability.source === 'REGULAR_SCHEDULE' && t(lang, 'statusRegularSchedule')}
                {dateAvailability.source === 'LEAVE' && t(lang, 'statusOnLeave')}
                {dateAvailability.source === 'CANCELLED_OVERRIDE' && t(lang, 'statusCancelled')}
                {dateAvailability.source === 'NO_SCHEDULE' && t(lang, 'statusNoSchedule')}
                {dateAvailability.source === 'INACTIVE' && t(lang, 'inactiveDoctor')}
              </span>
            </div>

            {dateAvailability.isAvailable ? (
              <div className="space-y-1.5 pt-1">
                {dateAvailability.slots.map((slot, i) => {
                  const slotBld = snapshot.buildings.find((b) => b.id === slot.buildingId);
                  return (
                    <div key={i} className="text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                      <div className="font-semibold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                        <span className="tabular-nums">
                          {formatTime12h(slot.startTime, lang)} – {formatTime12h(slot.endTime, lang)}
                        </span>
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 pl-5">
                        {lang === 'bn' ? slot.chamberLabelBn : slot.chamberLabelEn} ·{' '}
                        {slotBld ? (lang === 'bn' ? slotBld.nameBn : slotBld.nameEn) : ''} · {t(lang, 'room')}{' '}
                        {localizeNumber(slot.roomNumber, lang)} · {slot.floor}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-1 text-xs">
                {dateAvailability.source === 'LEAVE' &&
                  (dateAvailability.isIndefiniteLeave ? (
                    <div className="text-red-800 dark:text-red-200 font-bold">
                      {t(lang, 'untilFurtherNotice')}
                    </div>
                  ) : dateAvailability.leaveStartDate && dateAvailability.leaveEndDate ? (
                    <div className="text-red-800 dark:text-red-200 font-semibold space-y-0.5">
                      <div>
                        {lang === 'bn' ? 'ছুটিতে গেছেন: ' : 'Leave Started: '}
                        <span className="font-mono-tabular">
                          {formatDateReadable(dateAvailability.leaveStartDate, lang)}
                        </span>
                      </div>
                      <div>
                        {lang === 'bn' ? 'পুনরায় আসবেন: ' : 'Returns: '}
                        <span className="font-mono-tabular font-bold">
                          {formatDateReadable(addDaysIsoDate(dateAvailability.leaveEndDate, 1), lang)}
                        </span>
                      </div>
                    </div>
                  ) : null)}
                {(dateAvailability.reasonBn || dateAvailability.reasonEn) && (
                  <p
                    className={
                      dateAvailability.source === 'LEAVE' ||
                      dateAvailability.source === 'CANCELLED_OVERRIDE'
                        ? 'text-red-700 dark:text-red-300 font-medium'
                        : 'text-slate-600 dark:text-slate-400'
                    }
                  >
                    {lang === 'bn' ? dateAvailability.reasonBn : dateAvailability.reasonEn}
                  </p>
                )}
              </div>
            )}
          </div>

          {overrides.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="font-semibold text-slate-700 dark:text-slate-300">
                {t(lang, 'modOverrides')}
              </div>
              {overrides.map((ov) => (
                <div
                  key={ov.id}
                  className={
                    ov.type === 'SPECIAL'
                      ? 'text-teal-700 dark:text-teal-400'
                      : 'text-red-600 dark:text-red-400'
                  }
                >
                  • {ov.date} ({ov.type === 'SPECIAL' ? t(lang, 'statusSpecialOverride') : t(lang, 'statusCancelled')}):{' '}
                  {lang === 'bn' ? ov.reasonBn : ov.reasonEn}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Weekly Visiting Hours (Grouped Day Ranges) */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-bold text-[#0F294A] dark:text-white">
            {t(lang, 'visitingHours')}
          </h2>

          {groupedWeekly.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t(lang, 'statusNoSchedule')}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {groupedWeekly.map((grp) => {
                const wsBld = snapshot.buildings.find((b) => b.id === grp.buildingId);
                return (
                  <div
                    key={grp.key}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {formatDayRange(grp.days, lang, DAY_NAMES)}
                        <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                          · {lang === 'bn' ? grp.chamberLabelBn : grp.chamberLabelEn}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {wsBld ? (lang === 'bn' ? wsBld.nameBn : wsBld.nameEn) : ''} · {t(lang, 'room')}{' '}
                        {localizeNumber(grp.roomNumber, lang)} · {grp.floor}
                      </div>
                    </div>
                    <div className="text-sm font-semibold font-mono-tabular text-[#0F294A] dark:text-teal-300 whitespace-nowrap">
                      {formatTime12h(grp.startTime, lang)} – {formatTime12h(grp.endTime, lang)}
                    </div>
                  </div>
                );
              })}
              {offSummary.hasSchedule && (
                <div className="pt-3 flex items-center gap-2 text-xs">
                  <CalendarX
                    className={`w-4 h-4 shrink-0 ${
                      offSummary.offDays.length > 0
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  />
                  <span
                    className={
                      offSummary.offDays.length > 0
                        ? 'font-semibold text-amber-800 dark:text-amber-300'
                        : 'font-semibold text-emerald-700 dark:text-emerald-400'
                    }
                  >
                    {offSummary.offDays.length > 0
                      ? `${lang === 'bn' ? 'সাপ্তাহিক বন্ধ: ' : 'Weekly Off: '}${offSummary.label}`
                      : offSummary.label}
                  </span>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
