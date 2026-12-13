import React from 'react';
import { Phone, Clock, MapPin, CalendarCheck, CalendarX } from 'lucide-react';
import {
  Building,
  Department,
  Doctor,
  DoctorDateAvailability,
  Language,
  Specialist,
  WeeklySchedule,
} from '../types';
import { DAY_NAMES, formatDateReadable, formatTime12h, localizeNumber, t } from '../i18n/translations';
import { addDaysIsoDate, formatDayRange, formatOffDaysSummary, groupWeeklySchedules } from '../utils/scheduleEngine';
import { DoctorAvatar } from './DoctorAvatar';

interface DoctorCardProps {
  doctor: Doctor;
  department?: Department;
  specialist?: Specialist;
  building?: Building;
  availability: DoctorDateAvailability;
  weeklySchedules?: WeeklySchedule[];
  lang: Language;
  onSelect: (doctorId: string) => void;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({
  doctor,
  department,
  specialist,
  building,
  availability,
  weeklySchedules,
  lang,
  onSelect,
}) => {
  const name = lang === 'bn' ? doctor.nameBn : doctor.nameEn;
  const deptName = department ? (lang === 'bn' ? department.nameBn : department.nameEn) : '';
  const specName = specialist ? (lang === 'bn' ? specialist.titleBn : specialist.titleEn) : '';
  const bldName = building ? (lang === 'bn' ? building.nameBn : building.nameEn) : '';

  const isOnLeaveOrClosed =
    !doctor.isActive ||
    availability.source === 'LEAVE' ||
    availability.source === 'CANCELLED_OVERRIDE';

  const docWeekly = weeklySchedules
    ? weeklySchedules.filter((ws) => ws.doctorId === doctor.id && ws.isActive)
    : [];
  const groupedWeekly = groupWeeklySchedules(docWeekly);
  const offSummary = formatOffDaysSummary(docWeekly, lang, DAY_NAMES);

  const renderStatusLine = () => {
    if (availability.source === 'SPECIAL_OVERRIDE') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
          <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{t(lang, 'statusSpecialOverride')}</span>
        </span>
      );
    }
    if (availability.source === 'REGULAR_SCHEDULE') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{t(lang, 'statusRegularSchedule')}</span>
        </span>
      );
    }
    if (availability.source === 'LEAVE') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-400">
          <CalendarX className="w-3.5 h-3.5 shrink-0" />
          <span>{t(lang, 'statusOnLeave')}</span>
        </span>
      );
    }
    if (availability.source === 'CANCELLED_OVERRIDE') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-400">
          <CalendarX className="w-3.5 h-3.5 shrink-0" />
          <span>{t(lang, 'statusCancelled')}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <CalendarX className="w-3.5 h-3.5 shrink-0" />
        <span>{t(lang, 'statusNoSchedule')}</span>
      </span>
    );
  };

  return (
    <article
      className={`rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-colors border ${
        isOnLeaveOrClosed
          ? 'bg-red-50/80 dark:bg-red-950/30 border-red-400 dark:border-red-700/80 hover:border-red-500 dark:hover:border-red-600'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-teal-600/50 dark:hover:border-teal-500/60'
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(doctor.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(doctor.id);
          }
        }}
        className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-lg space-y-3"
      >
        <div className="flex items-start gap-3.5">
          <DoctorAvatar doctor={doctor} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span
                className={`font-mono-tabular font-semibold ${
                  isOnLeaveOrClosed
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-[#0B2545] dark:text-teal-300'
                }`}
              >
                {doctor.doctorCode}
              </span>
              {deptName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate font-medium">{deptName}</span>
                </>
              )}
              {doctor.shiftLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    {doctor.shiftLabel}
                  </span>
                </>
              )}
            </div>
            <h3
              className={`mt-0.5 text-base font-bold leading-snug ${
                isOnLeaveOrClosed
                  ? 'text-red-900 dark:text-red-200'
                  : 'text-[#0B2545] dark:text-white'
              }`}
            >
              {name}
            </h3>
            {specName && (
              <p className="mt-0.5 text-xs font-medium text-teal-700 dark:text-teal-300 line-clamp-1">
                {specName}
              </p>
            )}
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
              {doctor.degrees}
            </p>
            {(doctor.treatedConditionsBn || doctor.treatedConditionsEn) && (
              <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-snug">
                <span className="font-semibold text-[#0B2545] dark:text-teal-400">
                  {lang === 'bn' ? 'রোগ ও চিকিৎসা: ' : 'Treats: '}
                </span>
                {lang === 'bn'
                  ? doctor.treatedConditionsBn || doctor.treatedConditionsEn
                  : doctor.treatedConditionsEn || doctor.treatedConditionsBn}
              </p>
            )}
          </div>
        </div>

        <div
          className={`pt-3 border-t space-y-1.5 text-xs text-slate-600 dark:text-slate-400 ${
            isOnLeaveOrClosed
              ? 'border-red-200 dark:border-red-900/60'
              : 'border-slate-100 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            {renderStatusLine()}
            {!doctor.isActive && (
              <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                {t(lang, 'inactiveDoctor')}
              </span>
            )}
          </div>

          {availability.source === 'SPECIAL_OVERRIDE' && availability.slots.length > 0 && (
            <div className="space-y-1">
              {availability.slots.map((slot, idx) => (
                <div key={idx} className="flex items-start gap-2 text-teal-800 dark:text-teal-300 font-semibold leading-snug">
                  <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span className="tabular-nums">
                    {lang === 'bn' ? 'আজ (বিশেষ): ' : 'Today (Special): '}
                    {formatTime12h(slot.startTime, lang)} – {formatTime12h(slot.endTime, lang)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {!availability.isAvailable && (
            <>
              {availability.source === 'LEAVE' && (
                <div className="rounded-lg bg-red-100/80 dark:bg-red-950/60 border border-red-200 dark:border-red-900 px-2.5 py-1.5 text-[11px] text-red-800 dark:text-red-200 space-y-0.5">
                  {availability.isIndefiniteLeave ? (
                    <div className="font-bold">{t(lang, 'untilFurtherNotice')}</div>
                  ) : availability.leaveStartDate && availability.leaveEndDate ? (
                    <>
                      <div>
                        <span className="font-semibold">
                          {lang === 'bn' ? 'ছুটিতে গেছেন: ' : 'On Leave From: '}
                        </span>
                        <span className="font-mono-tabular">
                          {formatDateReadable(availability.leaveStartDate, lang)}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold">
                          {lang === 'bn' ? 'আসবেন: ' : 'Returns: '}
                        </span>
                        <span className="font-mono-tabular font-bold">
                          {formatDateReadable(addDaysIsoDate(availability.leaveEndDate, 1), lang)}
                        </span>
                      </div>
                    </>
                  ) : null}
                </div>
              )}
              {(availability.reasonBn || availability.reasonEn) && (
                <p
                  className={`text-xs font-medium line-clamp-2 ${
                    isOnLeaveOrClosed
                      ? 'text-red-700 dark:text-red-300'
                      : 'text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {lang === 'bn' ? availability.reasonBn : availability.reasonEn}
                </p>
              )}
            </>
          )}

          {groupedWeekly.length > 0 ? (
            <div className="space-y-1">
              {groupedWeekly.map((grp) => (
                <div
                  key={grp.key}
                  className={`flex items-start gap-2 leading-snug ${
                    availability.isAvailable
                      ? 'text-slate-900 dark:text-slate-100 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 font-medium'
                  }`}
                >
                  <Clock
                    className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                      availability.isAvailable
                        ? 'text-teal-600 dark:text-teal-400'
                        : 'text-slate-400'
                    }`}
                  />
                  <span className="tabular-nums">
                    <span>{formatDayRange(grp.days, lang, DAY_NAMES)}</span>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {formatTime12h(grp.startTime, lang)} – {formatTime12h(grp.endTime, lang)}
                    </span>
                  </span>
                </div>
              ))}
              {offSummary.hasSchedule && (
                <div className="flex items-start gap-2 text-[11px] leading-snug">
                  <CalendarX
                    className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                      offSummary.offDays.length > 0
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  />
                  <span
                    className={
                      offSummary.offDays.length > 0
                        ? 'font-medium text-amber-800 dark:text-amber-300'
                        : 'font-medium text-emerald-700 dark:text-emerald-400'
                    }
                  >
                    {offSummary.offDays.length > 0
                      ? `${lang === 'bn' ? 'সাপ্তাহিক বন্ধ: ' : 'Weekly Off: '}${offSummary.label}`
                      : offSummary.label}
                  </span>
                </div>
              )}
            </div>
          ) : (
            availability.isAvailable &&
            availability.source !== 'SPECIAL_OVERRIDE' &&
            availability.slots.length > 0 && (
              <div className="space-y-1">
                {availability.slots.map((slot, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold">
                    <Clock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                    <span className="tabular-nums">
                      {formatTime12h(slot.startTime, lang)} – {formatTime12h(slot.endTime, lang)}
                    </span>
                  </div>
                ))}
              </div>
            )
          )}

          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {bldName} · {t(lang, 'room')} {localizeNumber(doctor.roomNumber, lang)} · {doctor.liftLevel || doctor.floor}
              {doctor.roomExt && doctor.roomExt !== '—'
                ? ` · ${t(lang, 'roomExt')}: ${localizeNumber(doctor.roomExt, lang)}`
                : ''}
            </span>
          </div>

          {((doctor.freshVisitFee && doctor.freshVisitFee !== '—') ||
            (doctor.followUpVisitFee && doctor.followUpVisitFee !== '—') ||
            (doctor.workPlace && doctor.workPlace !== '—')) && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-slate-400">
              {doctor.freshVisitFee && doctor.freshVisitFee !== '—' && (
                <span className="font-semibold text-[#0F294A] dark:text-teal-300 font-mono-tabular">
                  {t(lang, 'freshVisit')}: {localizeNumber(doctor.freshVisitFee, lang)}
                </span>
              )}
              {doctor.followUpVisitFee && doctor.followUpVisitFee !== '—' && (
                <>
                  {doctor.freshVisitFee && doctor.freshVisitFee !== '—' && <span aria-hidden="true">·</span>}
                  <span className="font-mono-tabular">
                    {t(lang, 'followUpVisit')}: {localizeNumber(doctor.followUpVisitFee, lang)}
                  </span>
                </>
              )}
              {((doctor.freshVisitFee && doctor.freshVisitFee !== '—') ||
                (doctor.followUpVisitFee && doctor.followUpVisitFee !== '—')) &&
                doctor.workPlace &&
                doctor.workPlace !== '—' && <span aria-hidden="true">·</span>}
              {doctor.workPlace && doctor.workPlace !== '—' && (
                <span className="truncate">
                  {t(lang, 'workPlace')}: {doctor.workPlace}
                </span>
              )}
            </div>
          )}

          {doctor.chamberOffNotice && !isOnLeaveOrClosed && (
            <p className="text-[11px] font-medium text-amber-800 dark:text-amber-300 line-clamp-1">
              {doctor.chamberOffNotice}
            </p>
          )}
        </div>
      </div>

      <div className="pt-1 flex items-center gap-2">
        <a
          href={`tel:${doctor.serialPhone}`}
          className="flex-1 min-h-[44px] px-3.5 py-2 rounded-lg border border-teal-600/30 bg-teal-50/70 hover:bg-teal-600 text-teal-800 hover:text-white dark:bg-teal-950/40 dark:border-teal-800 dark:text-teal-300 dark:hover:bg-teal-600 dark:hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <Phone className="w-3.5 h-3.5 shrink-0" />
          <span className="font-mono-tabular">{doctor.serialPhone}</span>
        </a>
        <button
          type="button"
          onClick={() => onSelect(doctor.id)}
          className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
        >
          {t(lang, 'view')}
        </button>
      </div>
    </article>
  );
};
