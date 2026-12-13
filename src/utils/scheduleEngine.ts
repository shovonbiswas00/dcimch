import {
  Doctor,
  DoctorDateAvailability,
  DoctorLeave,
  ResolvedChamberSlot,
  ScheduleOverride,
  WeeklySchedule,
} from '../types';

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIsoDate(baseDateStr: string, offsetDays: number): string {
  const parts = baseDateStr.split('-').map(Number);
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  dt.setDate(dt.getDate() + offsetDays);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayOfWeekFromIso(dateStr: string): number {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return new Date().getDay();
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.getDay();
}

/**
 * Schedule Priority Resolution Engine:
 * 1. Special Date Override (SPECIAL or CANCELLED)
 * 2. Doctor Leave
 * 3. Regular Weekly Schedule (active, matching dayOfWeek, within validFrom..validUntil)
 */
export function resolveDoctorAvailabilityForDate(
  doctor: Doctor,
  date: string,
  weeklySchedules: WeeklySchedule[],
  doctorLeaves: DoctorLeave[],
  scheduleOverrides: ScheduleOverride[]
): DoctorDateAvailability {
  const dayOfWeek = getDayOfWeekFromIso(date);

  if (!doctor.isActive) {
    return {
      doctorId: doctor.id,
      date,
      dayOfWeek,
      isAvailable: false,
      source: 'INACTIVE',
      slots: [],
      reasonBn: 'ডাক্তার বর্তমানে নিষ্ক্রিয় রয়েছেন',
      reasonEn: 'Doctor profile is currently inactive',
    };
  }

  // Priority 1: Special Date Override
  const overridesForDate = scheduleOverrides.filter(
    (o) => o.doctorId === doctor.id && o.date === date
  );

  if (overridesForDate.length > 0) {
    const cancelled = overridesForDate.find((o) => o.type === 'CANCELLED');
    const specials = overridesForDate.filter((o) => o.type === 'SPECIAL');

    if (specials.length > 0) {
      const slots: ResolvedChamberSlot[] = specials.map((s) => ({
        startTime: s.startTime || '09:00',
        endTime: s.endTime || '13:00',
        buildingId: s.buildingId || doctor.buildingId,
        floor: s.floor || doctor.floor,
        roomNumber: s.roomNumber || doctor.roomNumber,
        chamberLabelBn: s.reasonBn || 'বিশেষ চেম্বার',
        chamberLabelEn: s.reasonEn || 'Special Chamber',
        source: 'SPECIAL_OVERRIDE',
        noteBn: s.reasonBn,
        noteEn: s.reasonEn,
      }));
      return {
        doctorId: doctor.id,
        date,
        dayOfWeek,
        isAvailable: true,
        source: 'SPECIAL_OVERRIDE',
        slots,
        reasonBn: specials[0].reasonBn,
        reasonEn: specials[0].reasonEn,
      };
    }

    if (cancelled) {
      return {
        doctorId: doctor.id,
        date,
        dayOfWeek,
        isAvailable: false,
        source: 'CANCELLED_OVERRIDE',
        slots: [],
        reasonBn: cancelled.reasonBn || 'নির্ধারিত চেম্বার বাতিল করা হয়েছে',
        reasonEn: cancelled.reasonEn || 'Chamber session cancelled for this date',
      };
    }
  }

  // Priority 2: Doctor Leave (automatically reverts to normal once date > endDate)
  const activeLeave = doctorLeaves.find((l) => {
    const start = l.startDate;
    const end = l.endDate && l.endDate >= start ? l.endDate : start;
    return l.doctorId === doctor.id && date >= start && date <= end;
  });
  if (activeLeave) {
    const end = activeLeave.endDate && activeLeave.endDate >= activeLeave.startDate
      ? activeLeave.endDate
      : activeLeave.startDate;
    return {
      doctorId: doctor.id,
      date,
      dayOfWeek,
      isAvailable: false,
      source: 'LEAVE',
      slots: [],
      leaveStartDate: activeLeave.startDate,
      leaveEndDate: end,
      isIndefiniteLeave: activeLeave.isIndefinite,
      reasonBn: activeLeave.reasonBn || 'ডাক্তার ছুটিতে আছেন — চেম্বার বন্ধ',
      reasonEn: activeLeave.reasonEn || 'Doctor is on leave — Chamber closed',
    };
  }

  // Priority 3: Regular Weekly Schedule
  const matchingWeekly = weeklySchedules
    .filter(
      (ws) =>
        ws.doctorId === doctor.id &&
        ws.isActive &&
        ws.dayOfWeek === dayOfWeek &&
        (!ws.validFrom || date >= ws.validFrom) &&
        (!ws.validUntil || date <= ws.validUntil)
    )
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  if (matchingWeekly.length > 0) {
    const slots: ResolvedChamberSlot[] = matchingWeekly.map((ws) => ({
      startTime: ws.startTime,
      endTime: ws.endTime,
      buildingId: ws.buildingId,
      floor: ws.floor,
      roomNumber: ws.roomNumber,
      chamberLabelBn: ws.chamberLabelBn,
      chamberLabelEn: ws.chamberLabelEn,
      source: 'REGULAR_SCHEDULE',
    }));
    return {
      doctorId: doctor.id,
      date,
      dayOfWeek,
      isAvailable: true,
      source: 'REGULAR_SCHEDULE',
      slots,
    };
  }

  return {
    doctorId: doctor.id,
    date,
    dayOfWeek,
    isAvailable: false,
    source: 'NO_SCHEDULE',
    slots: [],
  };
}

/** Bangladesh hospital week order: Saturday (6) through Friday (5) */
export const WEEK_ORDER: number[] = [6, 0, 1, 2, 3, 4, 5];

export function getDaysInRange(fromDay: number, toDay: number): number[] {
  const startIdx = WEEK_ORDER.indexOf(fromDay);
  const endIdx = WEEK_ORDER.indexOf(toDay);
  if (startIdx === -1 || endIdx === -1) return [fromDay];
  if (startIdx <= endIdx) {
    return WEEK_ORDER.slice(startIdx, endIdx + 1);
  }
  return [...WEEK_ORDER.slice(startIdx), ...WEEK_ORDER.slice(0, endIdx + 1)];
}

export function formatDayRange(
  days: number[],
  lang: 'bn' | 'en',
  dayNames: Record<number, { bn: string; en: string; shortBn: string; shortEn: string }>
): string {
  const uniqueOrdered = WEEK_ORDER.filter((d) => days.includes(d));
  if (uniqueOrdered.length === 0) return '';
  if (uniqueOrdered.length === 7) {
    return lang === 'bn' ? 'শনি – শুক্র (প্রতিদিন)' : 'Sat – Fri (Daily)';
  }

  const indices = uniqueOrdered.map((d) => WEEK_ORDER.indexOf(d));
  const runs: number[][] = [];
  for (const idx of indices) {
    const lastRun = runs[runs.length - 1];
    if (lastRun && idx === lastRun[lastRun.length - 1] + 1) {
      lastRun.push(idx);
    } else {
      runs.push([idx]);
    }
  }

  const getShort = (dayNum: number) =>
    lang === 'bn' ? dayNames[dayNum].shortBn : dayNames[dayNum].shortEn;

  return runs
    .map((run) => {
      if (run.length >= 3) {
        return `${getShort(WEEK_ORDER[run[0]])} – ${getShort(WEEK_ORDER[run[run.length - 1]])}`;
      }
      return run.map((idx) => getShort(WEEK_ORDER[idx])).join(', ');
    })
    .join(', ');
}

export interface GroupedWeeklySchedule {
  key: string;
  doctorId: string;
  days: number[];
  startTime: string;
  endTime: string;
  buildingId: string;
  floor: string;
  roomNumber: string;
  chamberLabelBn: string;
  chamberLabelEn: string;
  validFrom: string;
  validUntil: string;
  scheduleIds: string[];
}

export function groupWeeklySchedules(schedules: WeeklySchedule[]): GroupedWeeklySchedule[] {
  const map = new Map<string, GroupedWeeklySchedule>();
  for (const ws of schedules) {
    if (!ws.isActive) continue;
    const key = `${ws.doctorId}|${ws.startTime}|${ws.endTime}|${ws.buildingId}|${ws.floor}|${ws.roomNumber}|${ws.chamberLabelEn}`;
    const existing = map.get(key);
    if (existing) {
      if (!existing.days.includes(ws.dayOfWeek)) {
        existing.days.push(ws.dayOfWeek);
      }
      existing.scheduleIds.push(ws.id);
    } else {
      map.set(key, {
        key,
        doctorId: ws.doctorId,
        days: [ws.dayOfWeek],
        startTime: ws.startTime,
        endTime: ws.endTime,
        buildingId: ws.buildingId,
        floor: ws.floor,
        roomNumber: ws.roomNumber,
        chamberLabelBn: ws.chamberLabelBn,
        chamberLabelEn: ws.chamberLabelEn,
        validFrom: ws.validFrom,
        validUntil: ws.validUntil,
        scheduleIds: [ws.id],
      });
    }
  }

  return Array.from(map.values()).map((item) => ({
    ...item,
    days: WEEK_ORDER.filter((d) => item.days.includes(d)),
  }));
}

export interface OffDaysSummary {
  hasSchedule: boolean;
  offDays: number[];
  label: string;
}

export function formatOffDaysSummary(
  schedules: WeeklySchedule[],
  lang: 'bn' | 'en',
  dayNames: Record<number, { bn: string; en: string; shortBn: string; shortEn: string }>
): OffDaysSummary {
  const activeSchedules = schedules.filter((ws) => ws.isActive);
  const activeDays = WEEK_ORDER.filter((d) => activeSchedules.some((ws) => ws.dayOfWeek === d));
  if (activeDays.length === 0) {
    return { hasSchedule: false, offDays: [], label: '' };
  }

  const offDays = WEEK_ORDER.filter((d) => !activeDays.includes(d));
  if (offDays.length === 0) {
    return {
      hasSchedule: true,
      offDays: [],
      label: lang === 'bn' ? 'প্রতিদিন খোলা (সাপ্তাহিক বন্ধ নেই)' : 'Open Daily (No weekly off)',
    };
  }

  if (offDays.length === 1) {
    const d = offDays[0];
    return {
      hasSchedule: true,
      offDays,
      label: lang === 'bn' ? dayNames[d].bn : dayNames[d].en,
    };
  }

  const label =
    offDays.length >= 5
      ? formatDayRange(offDays, lang, dayNames)
      : offDays.map((d) => (lang === 'bn' ? dayNames[d].shortBn : dayNames[d].shortEn)).join(', ');

  return {
    hasSchedule: true,
    offDays,
    label,
  };
}
