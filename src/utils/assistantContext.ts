import { DatabaseSnapshot, Doctor } from '../types';
import { DAY_NAMES, formatDateReadable, formatTime12h } from '../i18n/translations';
import {
  addDaysIsoDate,
  formatDayRange,
  getTodayIsoDate,
  groupWeeklySchedules,
  resolveDoctorAvailabilityForDate,
} from './scheduleEngine';
import { buildSearchContext, normalizeSearchText, scoreDoctorMatch } from './doctorSearch';

function formatCompactDoctorLine(
  doc: Doctor,
  snapshot: DatabaseSnapshot,
  today: string,
  deptMap: Map<string, DatabaseSnapshot['departments'][number]>,
  bldMap: Map<string, DatabaseSnapshot['buildings'][number]>
): string {
  const dept = deptMap.get(doc.departmentId);
  const bld = bldMap.get(doc.buildingId);
  const avail = resolveDoctorAvailabilityForDate(
    doc,
    today,
    snapshot.weeklySchedules,
    snapshot.doctorLeaves,
    snapshot.scheduleOverrides
  );
  const grouped = groupWeeklySchedules(
    snapshot.weeklySchedules.filter((w) => w.doctorId === doc.id && w.isActive)
  );
  const weeklyStr = grouped
    .map(
      (g) =>
        `${formatDayRange(g.days, 'en', DAY_NAMES)} ${formatTime12h(g.startTime, 'en')}-${formatTime12h(g.endTime, 'en')}`
    )
    .join('; ');

  const statusStr = avail.isAvailable
    ? `AVAILABLE TODAY (${avail.slots.map((s) => `${s.startTime}-${s.endTime}`).join(', ')})`
    : avail.source === 'LEAVE'
    ? avail.isIndefiniteLeave
      ? `CHAMBER CLOSED UNTIL FURTHER NOTICE${avail.reasonEn ? ` (${avail.reasonEn})` : ''}`
      : `ON LEAVE (from ${avail.leaveStartDate || today} to ${avail.leaveEndDate || today}, returns ${addDaysIsoDate(avail.leaveEndDate || today, 1)}${avail.reasonEn ? ` - ${avail.reasonEn}` : ''})`
    : avail.source === 'CANCELLED_OVERRIDE'
    ? `CHAMBER CANCELLED TODAY${avail.reasonEn ? ` (${avail.reasonEn})` : ''}`
    : avail.source === 'INACTIVE'
    ? 'INACTIVE'
    : 'NOT SCHEDULED TODAY';

  const feeParts = [
    doc.freshVisitFee || 'Call desk',
    doc.followUpVisitFee ? `FollowUp ${doc.followUpVisitFee}` : '',
    doc.reportVisitFee ? `Report ${doc.reportVisitFee}` : '',
  ].filter(Boolean);

  const extParts = [
    doc.roomExt ? `RoomExt ${doc.roomExt}` : '',
    doc.attnExt ? `AttnExt ${doc.attnExt}` : '',
    doc.doctorMobile ? `DocMob ${doc.doctorMobile}` : '',
  ].filter(Boolean);

  const treats = doc.treatedConditionsEn
    ? ` | Treats: ${doc.treatedConditionsEn.slice(0, 140)}`
    : '';
  const notice = doc.chamberOffNotice ? ` | Notice: ${doc.chamberOffNotice}` : '';

  return `• ${doc.nameEn} (${doc.nameBn}) | ${doc.doctorCode} | ${dept?.nameEn || doc.departmentId} | ${doc.degrees} | Room ${doc.roomNumber} (${bld?.nameEn || ''}, ${doc.liftLevel || doc.floor}) | Serial: ${doc.serialPhone}${extParts.length > 0 ? ` (${extParts.join(', ')})` : ''} | Fee: ${feeParts.join(', ')} | Weekly: ${weeklyStr || 'By appt'} | Today: ${statusStr}${notice}${treats}`;
}

export function buildHospitalAssistantContext(
  snapshot: DatabaseSnapshot,
  userQuery?: string
): string {
  const today = getTodayIsoDate();
  const deptMap = new Map(snapshot.departments.map((d) => [d.id, d]));
  const bldMap = new Map(snapshot.buildings.map((b) => [b.id, b]));
  const queryNorm = normalizeSearchText(userQuery || '');

  const lines: string[] = [];
  lines.push(`Hospital: Dhaka Central International Medical College & Hospital (DCIMCH)`);
  lines.push(`Today: ${today} (${formatDateReadable(today, 'en')})`);
  lines.push(`Hotline: 10651, 09610910651 | 24/7 Ambulance: 01409967531`);
  lines.push('');

  lines.push('--- DEPARTMENTS ---');
  lines.push(
    snapshot.departments.map((d) => `${d.code}:${d.nameEn}(${d.nameBn})`).join(' | ')
  );
  lines.push('');

  // Always summarize doctors currently on leave / cancelled today so leave queries are 100% accurate
  const leaveLines: string[] = [];
  const availableTodayDocs: Doctor[] = [];

  for (const doc of snapshot.doctors) {
    const avail = resolveDoctorAvailabilityForDate(
      doc,
      today,
      snapshot.weeklySchedules,
      snapshot.doctorLeaves,
      snapshot.scheduleOverrides
    );
    if (avail.source === 'LEAVE' || avail.source === 'CANCELLED_OVERRIDE') {
      const dept = deptMap.get(doc.departmentId);
      const returnDate = avail.leaveEndDate ? addDaysIsoDate(avail.leaveEndDate, 1) : '';
      leaveLines.push(
        `• ${doc.nameEn} (${doc.nameBn}, ${dept?.nameEn || ''}) — ${
          avail.source === 'LEAVE'
            ? avail.isIndefiniteLeave
              ? 'CHAMBER CLOSED UNTIL FURTHER NOTICE'
              : `ON LEAVE (${avail.leaveStartDate || today} to ${avail.leaveEndDate || today}, returns ${returnDate})`
            : 'CANCELLED TODAY'
        }${avail.reasonEn ? ` | ${avail.reasonEn}` : ''}`
      );
    }
    if (avail.isAvailable) {
      availableTodayDocs.push(doc);
    }
  }

  if (leaveLines.length > 0) {
    lines.push('--- DOCTORS CURRENTLY ON LEAVE / CHAMBER CLOSED TODAY ---');
    lines.push(...leaveLines);
    lines.push('');
  }

  // Match query against doctors to send compact, relevant records instead of dumping huge payloads
  const searchCtx = buildSearchContext(
    snapshot.departments,
    snapshot.specialists,
    snapshot.buildings
  );

  let selectedDocs: Doctor[] = [];
  if (queryNorm) {
    const scored = snapshot.doctors
      .map((doc) => ({
        doc,
        score: scoreDoctorMatch(doc, userQuery || '', searchCtx),
      }))
      .filter((item) => item.score > 1)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0) {
      selectedDocs = scored.slice(0, 18).map((s) => s.doc);
    }
  }

  // If no specific doctor/disease tokens matched (e.g., "Kon doctor ache?", "aj ke ke ache?"),
  // provide today's available doctors plus top priority doctors cleanly.
  if (selectedDocs.length === 0) {
    const seen = new Set<string>();
    const combined: Doctor[] = [];
    for (const d of availableTodayDocs) {
      if (!seen.has(d.id)) {
        seen.add(d.id);
        combined.push(d);
      }
      if (combined.length >= 25) break;
    }
    if (combined.length < 25) {
      for (const d of snapshot.doctors) {
        if (!seen.has(d.id)) {
          seen.add(d.id);
          combined.push(d);
        }
        if (combined.length >= 25) break;
      }
    }
    selectedDocs = combined;
    lines.push(
      `--- RELEVANT / TODAY AVAILABLE DOCTORS (${availableTodayDocs.length} available today out of ${snapshot.doctors.length} total doctors) ---`
    );
  } else {
    lines.push(`--- MATCHING DOCTORS FOR QUERY (${selectedDocs.length} shown) ---`);
  }

  for (const doc of selectedDocs) {
    lines.push(formatCompactDoctorLine(doc, snapshot, today, deptMap, bldMap));
  }
  lines.push('');

  const includeAllInfo =
    !queryNorm ||
    /(ip|ext|phone|number|call|contact|emergency|ambulance|cabin|icu|hdu|nicu|ccu|ward|dialysis|ot|usg|ultrasound|echo|echocardiogram|radiology|sonology|xray|x-ray|ct|mri|friday|test|price|fee|prep|niyom|নম্বর|কল|জরুরি|কেবিন|আইসিইউ|টেস্ট|নিয়ম|ফোন|ইকো|রেডিওলজি|সনোলজি|এক্স-রে|সিটি|এমআরআই|শুক্রবার)/.test(
      queryNorm
    );

  if (includeAllInfo && snapshot.hospitalExtensions && snapshot.hospitalExtensions.length > 0) {
    lines.push('--- EMERGENCY & BUILDING IP / EXTENSIONS ---');
    snapshot.hospitalExtensions.forEach((ext) => {
      const bld = bldMap.get(ext.buildingId);
      lines.push(
        `• ${ext.deskEn} (${ext.deskBn}) | Ph: ${ext.phone} | IP: ${ext.extension} | ${bld?.nameEn || ''} ${ext.floorLabel} Rm ${ext.roomNumber}`
      );
    });
    lines.push('');
  }

  if (includeAllInfo && snapshot.hospitalUnits && snapshot.hospitalUnits.length > 0) {
    lines.push('--- CABIN, ICU, HDU, NICU, CCU & WARDS ---');
    snapshot.hospitalUnits.forEach((u) => {
      const bld = bldMap.get(u.buildingId);
      lines.push(
        `• [${u.unitCode}] ${u.titleEn} (${u.titleBn}) | ${bld?.nameEn || ''} ${u.floorLabelEn} | IP: ${u.ipNumber} | Ph: ${u.phone} | Hours: ${u.visitingHoursEn} | ${u.detailsEn}`
      );
    });
    lines.push('');
  }

  if (includeAllInfo && snapshot.usgSchedules && snapshot.usgSchedules.length > 0) {
    lines.push('--- USG, RADIOLOGY (X-RAY/CT/MRI) & ECHO ROSTER ---');
    snapshot.usgSchedules.forEach((usg) => {
      lines.push(
        `• [${usg.category || 'USG'}] ${usg.shiftLabelEn} (${usg.daysEn}, ${usg.timeWindow}) | ${usg.doctorNameEn} (${usg.doctorNameBn}) | ${usg.locationEn} | ${usg.notesEn}`
      );
    });
    lines.push('');
  }

  if (includeAllInfo && snapshot.hospitalTestPrices && snapshot.hospitalTestPrices.length > 0) {
    lines.push('--- DIAGNOSTIC TESTS, PRICES & PREP RULES ---');
    snapshot.hospitalTestPrices.forEach((tp) => {
      lines.push(
        `• ${tp.testNameEn} (${tp.testNameBn}) | ${tp.price} | ${tp.roomInfoEn}${tp.prepRulesEn ? ` | Prep: ${tp.prepRulesEn}` : ''}`
      );
    });
    lines.push('');
  }

  return lines.join('\n');
}
