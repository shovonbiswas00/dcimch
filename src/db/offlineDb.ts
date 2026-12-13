import { createInitialSeedSnapshot } from '../data/seedData';
import {
  INITIAL_HOSPITAL_EXTENSIONS,
  INITIAL_HOSPITAL_FACILITIES,
  INITIAL_HOSPITAL_TEST_PRICES,
  INITIAL_HOSPITAL_UNITS,
  INITIAL_USG_SCHEDULES,
} from '../data/hospitalInfoData';
import {
  ActivityLog,
  Building,
  Chamber,
  DatabaseSnapshot,
  Department,
  Doctor,
  DoctorLeave,
  Language,
  ScheduleOverride,
  SerialContact,
  Specialist,
  User,
  WeeklySchedule,
} from '../types';
import { verifyPassword } from '../utils/crypto';

const DB_NAME = 'DCIMCH_Offline_DB';
const DB_VERSION = 1;
const CURRENT_DATA_VERSION = 11;
const STORE_KEY = 'snapshot_v1';
const OBJECT_STORE = 'directory_state';
const AUTO_BACKUP_KEY = 'dcimch_auto_backup_v1';
const AUTO_BACKUP_META_KEY = 'dcimch_auto_backup_meta_v1';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(OBJECT_STORE)) {
        db.createObjectStore(OBJECT_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readSnapshotFromIDB(): Promise<DatabaseSnapshot | null> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(OBJECT_STORE, 'readonly');
      const store = tx.objectStore(OBJECT_STORE);
      const req = store.get(STORE_KEY);
      req.onsuccess = () => resolve((req.result as DatabaseSnapshot) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    const fallback = localStorage.getItem(AUTO_BACKUP_KEY);
    return fallback ? (JSON.parse(fallback) as DatabaseSnapshot) : null;
  }
}

async function writeSnapshotToIDB(snapshot: DatabaseSnapshot): Promise<void> {
  const stamped: DatabaseSnapshot = {
    ...snapshot,
    exportedAt: new Date().toISOString(),
  };

  // Automatic local backup on every mutation
  try {
    localStorage.setItem(AUTO_BACKUP_KEY, JSON.stringify(stamped));
    localStorage.setItem(AUTO_BACKUP_META_KEY, stamped.exportedAt);
  } catch {
    // Ignore storage quota errors for fallback mirror
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(OBJECT_STORE, 'readwrite');
      const store = tx.objectStore(OBJECT_STORE);
      const req = store.put(stamped, STORE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || req.error);
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fallback already saved in localStorage
  }
}

export function getLastAutoBackupTimestamp(): string | null {
  return localStorage.getItem(AUTO_BACKUP_META_KEY);
}

export function getAutoBackupSnapshot(): DatabaseSnapshot | null {
  const raw = localStorage.getItem(AUTO_BACKUP_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DatabaseSnapshot;
  } catch {
    return null;
  }
}

export async function initializeOfflineDatabase(): Promise<DatabaseSnapshot> {
  const existing = await readSnapshotFromIDB();
  if (
    existing &&
    Array.isArray(existing.doctors) &&
    existing.users?.length > 0 &&
    (existing.version || 1) >= CURRENT_DATA_VERSION
  ) {
    return existing;
  }

  // Smooth in-place migration from v2/v3/v4 -> v5:
  // - Apply call-centre serial numbers & Dr. Tanjida if migrating from < v4
  // - Update admin user ('admin') password hash to 'admin' and seed hospitalInfo tables for v5
  if (existing && (existing.version || 1) >= 2 && Array.isArray(existing.doctors) && existing.users?.length > 0) {
    const seed = await createInitialSeedSnapshot();
    const prevVersion = existing.version || 1;
    const isLegacyOrDefaultPhone = (phone: string) => {
      const trimmed = (phone || '').trim();
      return !trimmed || trimmed === '10651' || /^\+880171100220\d$/.test(trimmed);
    };

    const seedByName = new Map(seed.doctors.map((d) => [d.nameEn.trim().toLowerCase(), d]));
    const seedSpecById = new Map(seed.specialists.map((s) => [s.id, s]));

    const nextSpecialists = [...(existing.specialists || [])];
    const usedSpecIds = new Set(nextSpecialists.map((s) => s.id));
    const ensureSpecialistId = (seedSpecId: string): string => {
      const targetSpec = seedSpecById.get(seedSpecId);
      if (!targetSpec) return seedSpecId;
      const found = nextSpecialists.find(
        (s) =>
          s.departmentId === targetSpec.departmentId &&
          s.titleEn.trim().toLowerCase() === targetSpec.titleEn.trim().toLowerCase()
      );
      if (found) return found.id;
      const newId = usedSpecIds.has(targetSpec.id) ? `spec-v4-${targetSpec.id}` : targetSpec.id;
      usedSpecIds.add(newId);
      nextSpecialists.push({ ...targetSpec, id: newId });
      return newId;
    };

    let nextDoctors = existing.doctors;
    let nextSchedules = [...(existing.weeklySchedules || [])];
    let nextSerialContacts = existing.serialContacts || [];

    if (prevVersion < 4) {
      nextDoctors = existing.doctors.map((doc) => {
        const matchedSeed = seedByName.get(doc.nameEn.trim().toLowerCase());
        if (!matchedSeed) {
          return {
            ...doc,
            serialPhone: isLegacyOrDefaultPhone(doc.serialPhone) ? '10651' : doc.serialPhone,
          };
        }
        const nextPhone = isLegacyOrDefaultPhone(doc.serialPhone) ? matchedSeed.serialPhone : doc.serialPhone;
        const keyName = doc.nameEn.trim().toLowerCase();
        if (keyName === 'assoc. prof. dr. saika shaheed') {
          return {
            ...doc,
            serialPhone: nextPhone,
            shiftLabel: matchedSeed.shiftLabel,
            notesBn: matchedSeed.notesBn,
            notesEn: matchedSeed.notesEn,
          };
        }
        if (keyName === 'prof. dr. md. fazal naser') {
          return {
            ...doc,
            serialPhone: nextPhone,
            notesBn: matchedSeed.notesBn,
            notesEn: matchedSeed.notesEn,
          };
        }
        return {
          ...doc,
          serialPhone: nextPhone,
        };
      });

      const existingNames = new Set(nextDoctors.map((d) => d.nameEn.trim().toLowerCase()));
      const usedDocIds = new Set(nextDoctors.map((d) => d.id));

      seed.doctors.forEach((seedDoc) => {
        const nameKey = seedDoc.nameEn.trim().toLowerCase();
        if (!existingNames.has(nameKey)) {
          const safeId = usedDocIds.has(seedDoc.id) ? `doc-v4-${nextDoctors.length + 1}` : seedDoc.id;
          usedDocIds.add(safeId);
          existingNames.add(nameKey);
          const safeSpecId = ensureSpecialistId(seedDoc.specialistId);
          nextDoctors.push({ ...seedDoc, id: safeId, specialistId: safeSpecId });

          seed.weeklySchedules
            .filter((ws) => ws.doctorId === seedDoc.id)
            .forEach((ws, idx) => {
              nextSchedules.push({
                ...ws,
                id: `ws-${safeId}-v4-${idx}`,
                doctorId: safeId,
              });
            });
        }
      });

      const existingSaika = nextDoctors.find(
        (d) => d.nameEn.trim().toLowerCase() === 'assoc. prof. dr. saika shaheed'
      );
      if (existingSaika) {
        [1, 4].forEach((dayIdx) => {
          const hasSlot = nextSchedules.some(
            (ws) =>
              ws.doctorId === existingSaika.id &&
              ws.dayOfWeek === dayIdx &&
              ws.startTime === '10:00' &&
              ws.endTime === '12:00'
          );
          if (!hasSlot) {
            nextSchedules.push({
              id: `ws-${existingSaika.id}-v4-${dayIdx}`,
              doctorId: existingSaika.id,
              chamberLabelBn: 'সকাল (সোম ও বৃহঃ)',
              chamberLabelEn: 'Morning (Mon & Thu)',
              buildingId: existingSaika.buildingId,
              floor: existingSaika.floor,
              roomNumber: existingSaika.roomNumber,
              dayOfWeek: dayIdx,
              startTime: '10:00',
              endTime: '12:00',
              validFrom: '2026-01-01',
              validUntil: '2028-12-31',
              isActive: true,
            });
          }
        });
      }

      const seedContactIds = new Set(seed.serialContacts.map((c) => c.id));
      const customSerialContacts = (existing.serialContacts || []).filter(
        (c) => !seedContactIds.has(c.id) && c.id !== 'sc-hotline'
      );
      nextSerialContacts = [...seed.serialContacts, ...customSerialContacts];
    }

    // Update default admin user's password hash to 'admin' while keeping custom users
    const seedAdmin = seed.users.find((u) => u.username === 'admin');
    const nextUsers = existing.users.map((u) =>
      u.username.toLowerCase() === 'admin' && seedAdmin
        ? { ...u, passwordHash: seedAdmin.passwordHash, salt: seedAdmin.salt, isActive: true }
        : u
    );

    // Remove any department that has zero doctors (and orphaned specialists)
    const deptIdsWithDoctors = new Set(nextDoctors.map((d) => d.departmentId));
    const prunedDepartments = (existing.departments || []).filter((dept) =>
      deptIdsWithDoctors.has(dept.id)
    );
    const prunedSpecialists = nextSpecialists.filter((spec) =>
      deptIdsWithDoctors.has(spec.departmentId)
    );

    if (prevVersion < 7) {
      const seedByDept = new Map<string, Doctor>();
      seed.doctors.forEach((sd) => {
        if (!seedByDept.has(sd.departmentId)) {
          seedByDept.set(sd.departmentId, sd);
        }
      });

      nextDoctors = nextDoctors.map((doc) => {
        const matched =
          seedByName.get(doc.nameEn.trim().toLowerCase()) ||
          seedByDept.get(doc.departmentId);

        const cleanNoteBn =
          doc.notesBn &&
          (doc.notesBn.includes('Present S.emnail') ||
            doc.notesBn.includes('No Free Champ') ||
            doc.notesBn.startsWith('কর্মস্থল:'))
            ? ''
            : doc.notesBn;
        const cleanNoteEn =
          doc.notesEn &&
          (doc.notesEn.includes('Present S.emnail') ||
            doc.notesEn.includes('No Free Champ') ||
            doc.notesEn.startsWith('Work Place:'))
            ? ''
            : doc.notesEn;

        return {
          ...doc,
          treatedConditionsBn:
            doc.treatedConditionsBn || matched?.treatedConditionsBn || '',
          treatedConditionsEn:
            doc.treatedConditionsEn || matched?.treatedConditionsEn || '',
          notesBn: cleanNoteBn,
          notesEn: cleanNoteEn,
        };
      });
    }

    let migratedDepartments = prunedDepartments.length > 0 ? prunedDepartments : seed.departments;

    if (prevVersion < 8) {
      // Apply first-priority department order & bilingual "English (বাংলা)" names
      const seedDeptById = new Map(seed.departments.map((d, idx) => [d.id, { dept: d, order: idx }]));
      migratedDepartments = [...migratedDepartments]
        .map((d) => {
          const matched = seedDeptById.get(d.id);
          return matched ? { ...d, nameBn: matched.dept.nameBn, nameEn: matched.dept.nameEn } : d;
        })
        .sort((a, b) => {
          const oa = seedDeptById.get(a.id)?.order ?? 999;
          const ob = seedDeptById.get(b.id)?.order ?? 999;
          return oa - ob;
        });

      const deptPriorityMap = new Map(migratedDepartments.map((d, idx) => [d.id, idx]));
      const seedByDept = new Map<string, Doctor>();
      seed.doctors.forEach((sd) => {
        if (!seedByDept.has(sd.departmentId)) {
          seedByDept.set(sd.departmentId, sd);
        }
      });

      nextDoctors = nextDoctors
        .map((doc) => {
          const matched =
            seedByName.get(doc.nameEn.trim().toLowerCase()) ||
            seedByDept.get(doc.departmentId);
          return {
            ...doc,
            treatedConditionsBn: matched?.treatedConditionsBn || doc.treatedConditionsBn || '',
            treatedConditionsEn: matched?.treatedConditionsEn || doc.treatedConditionsEn || '',
          };
        })
        .sort((a, b) => {
          const pa = deptPriorityMap.get(a.departmentId) ?? 999;
          const pb = deptPriorityMap.get(b.departmentId) ?? 999;
          if (pa !== pb) return pa - pb;
          return a.id.localeCompare(b.id, undefined, { numeric: true });
        });
    }

    let migratedSpecialists = prunedSpecialists;
    let nextBuildings = existing.buildings || seed.buildings;
    let nextChambers = existing.chambers || seed.chambers;
    let nextDoctorLeaves = existing.doctorLeaves || [];

    if (prevVersion < 11) {
      migratedDepartments = seed.departments;
      migratedSpecialists = seed.specialists;
      nextBuildings = seed.buildings;
      nextChambers = seed.chambers;
      nextSerialContacts = seed.serialContacts;
      nextDoctors = seed.doctors;
      nextSchedules = seed.weeklySchedules;
      const customLeaves = (existing.doctorLeaves || []).filter(
        (lv) => !lv.id.startsWith('lv-seed-')
      );
      nextDoctorLeaves = [...seed.doctorLeaves, ...customLeaves];
    }

    // Merge new v8 emergency/building IP extensions and test prep rules without wiping admin additions
    const existingExtensions = existing.hospitalExtensions || [];
    const existingExtIds = new Set(existingExtensions.map((e) => e.id));
    const mergedExtensions =
      prevVersion < 8
        ? [
            ...INITIAL_HOSPITAL_EXTENSIONS.map(
              (seedExt) => existingExtensions.find((e) => e.id === seedExt.id) || seedExt
            ),
            ...existingExtensions.filter(
              (e) => !INITIAL_HOSPITAL_EXTENSIONS.some((s) => s.id === e.id)
            ),
          ]
        : existingExtensions.length > 0
        ? existingExtensions
        : seed.hospitalExtensions;
    void existingExtIds;

    const existingTests = existing.hospitalTestPrices || [];
    const isLegacyTestDefaults =
      prevVersion < 8 &&
      existingTests.length > 0 &&
      existingTests.every((tp) => !tp.prepRulesBn && !tp.prepRulesEn);
    const mergedTestPrices =
      isLegacyTestDefaults || existingTests.length === 0
        ? seed.hospitalTestPrices
        : existingTests;

    const existingUsg = existing.usgSchedules || [];
    const oldSeedUsgIds = new Set(['usg-morning', 'usg-evening', 'usg-friday-emergency']);
    const customUsg = existingUsg.filter(
      (u) => !oldSeedUsgIds.has(u.id) && !u.id.startsWith('usg-roster-')
    );
    const mergedUsgSchedules =
      prevVersion < 10
        ? [...(seed.usgSchedules || []), ...customUsg]
        : existingUsg.length > 0
        ? existingUsg
        : seed.usgSchedules;

    const migrated: DatabaseSnapshot = {
      ...existing,
      version: CURRENT_DATA_VERSION,
      users: nextUsers,
      departments: migratedDepartments,
      specialists: migratedSpecialists,
      buildings: nextBuildings,
      chambers: nextChambers,
      doctors: nextDoctors,
      weeklySchedules: nextSchedules,
      doctorLeaves: nextDoctorLeaves,
      serialContacts: nextSerialContacts,
      hospitalFacilities:
        existing.hospitalFacilities && existing.hospitalFacilities.length > 0
          ? existing.hospitalFacilities
          : seed.hospitalFacilities,
      hospitalExtensions: mergedExtensions,
      hospitalTestPrices: mergedTestPrices,
      hospitalUnits:
        existing.hospitalUnits && existing.hospitalUnits.length > 0
          ? existing.hospitalUnits
          : seed.hospitalUnits,
      usgSchedules: mergedUsgSchedules,
    };
    await writeSnapshotToIDB(migrated);
    return migrated;
  }

  const seed = await createInitialSeedSnapshot();
  if (existing && Array.isArray(existing.users) && existing.users.length > 0) {
    const seedUsernames = new Set(seed.users.map((u) => u.username.toLowerCase()));
    const customUsers = existing.users.filter((u) => !seedUsernames.has(u.username.toLowerCase()));
    seed.users = [...seed.users, ...customUsers];
  }
  await writeSnapshotToIDB(seed);
  return seed;
}

export async function authenticateLocalUser(
  username: string,
  password: string
): Promise<User | null> {
  const snapshot = await initializeOfflineDatabase();
  const normalized = username.trim().toLowerCase();
  const user = snapshot.users.find(
    (u) => u.username.toLowerCase() === normalized && u.isActive
  );
  if (!user) return null;
  const ok = await verifyPassword(password, user.salt, user.passwordHash);
  if (!ok) return null;

  const logEntry: ActivityLog = {
    id: `log-${Date.now()}`,
    userId: user.id,
    username: user.username,
    role: user.role,
    action: 'LOGIN',
    entityType: 'AUTH',
    entityId: user.id,
    summaryBn: `${user.fullNameBn} সিস্টেমে লগইন করেছেন`,
    summaryEn: `${user.fullNameEn} signed in`,
    timestamp: new Date().toISOString(),
  };

  const next: DatabaseSnapshot = {
    ...snapshot,
    activityLogs: [logEntry, ...snapshot.activityLogs].slice(0, 250),
  };
  await writeSnapshotToIDB(next);
  return user;
}

export function assertAdminRole(actor: User): void {
  if (actor.role !== 'ADMIN') {
    throw new Error('Unauthorized: Admin role required to modify records.');
  }
}

export async function saveSnapshotWithLog(
  actor: User,
  updated: DatabaseSnapshot,
  action: ActivityLog['action'],
  entityType: string,
  entityId: string,
  summaryBn: string,
  summaryEn: string
): Promise<DatabaseSnapshot> {
  assertAdminRole(actor);
  const logEntry: ActivityLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: actor.id,
    username: actor.username,
    role: actor.role,
    action,
    entityType,
    entityId,
    summaryBn,
    summaryEn,
    timestamp: new Date().toISOString(),
  };
  const next: DatabaseSnapshot = {
    ...updated,
    activityLogs: [logEntry, ...updated.activityLogs].slice(0, 250),
  };
  await writeSnapshotToIDB(next);
  return next;
}

export async function restoreSnapshotFromJson(
  actor: User,
  payload: unknown
): Promise<DatabaseSnapshot> {
  assertAdminRole(actor);
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid backup JSON format.');
  }
  const candidate = payload as Partial<DatabaseSnapshot>;
  if (
    !Array.isArray(candidate.doctors) ||
    !Array.isArray(candidate.departments) ||
    !Array.isArray(candidate.users) ||
    !Array.isArray(candidate.weeklySchedules)
  ) {
    throw new Error('Backup file is missing required hospital tables.');
  }

  const restored: DatabaseSnapshot = {
    version: candidate.version || 1,
    exportedAt: new Date().toISOString(),
    users: candidate.users,
    departments: candidate.departments,
    specialists: candidate.specialists || [],
    buildings: candidate.buildings || [],
    chambers: candidate.chambers || [],
    serialContacts: candidate.serialContacts || [],
    doctors: candidate.doctors,
    weeklySchedules: candidate.weeklySchedules,
    doctorLeaves: candidate.doctorLeaves || [],
    scheduleOverrides: candidate.scheduleOverrides || [],
    hospitalFacilities:
      Array.isArray(candidate.hospitalFacilities) && candidate.hospitalFacilities.length > 0
        ? candidate.hospitalFacilities
        : INITIAL_HOSPITAL_FACILITIES,
    hospitalExtensions:
      Array.isArray(candidate.hospitalExtensions) && candidate.hospitalExtensions.length > 0
        ? candidate.hospitalExtensions
        : INITIAL_HOSPITAL_EXTENSIONS,
    hospitalTestPrices:
      Array.isArray(candidate.hospitalTestPrices) && candidate.hospitalTestPrices.length > 0
        ? candidate.hospitalTestPrices
        : INITIAL_HOSPITAL_TEST_PRICES,
    hospitalUnits:
      Array.isArray(candidate.hospitalUnits) && candidate.hospitalUnits.length > 0
        ? candidate.hospitalUnits
        : INITIAL_HOSPITAL_UNITS,
    usgSchedules:
      Array.isArray(candidate.usgSchedules) && candidate.usgSchedules.length > 0
        ? candidate.usgSchedules
        : INITIAL_USG_SCHEDULES,
    activityLogs: candidate.activityLogs || [],
  };

  return saveSnapshotWithLog(
    actor,
    restored,
    'RESTORE',
    'DATABASE',
    'full-restore',
    `${actor.fullNameBn} ব্যাকআপ থেকে ডাটাবেস রিস্টোর করেছেন`,
    `${actor.fullNameEn} restored database from backup`
  );
}

export function buildDoctorsCsv(snapshot: DatabaseSnapshot, lang: Language): string {
  const headers =
    lang === 'bn'
      ? ['ডাক্তার আইডি', 'শিফট', 'নাম (বাংলা)', 'নাম (ইংরেজি)', 'বিভাগ', 'বিশেষজ্ঞ', 'যেসব রোগের চিকিৎসা করেন', 'ডিগ্রি', 'কর্মস্থল', 'ভিজিট ফি', 'ফলো-আপ ভিজিট', 'রিপোর্ট দেখানো', 'পদবি', 'ভবন', 'লিফট / লেভেল', 'রুম', 'রুম এক্সটেনশন', 'অ্যাটেনডেন্ট এক্সটেনশন', 'ডাক্তারের মোবাইল', 'সিরিয়াল নম্বর', 'চেম্বার নোটিশ', 'উপস্থিতিতে সিরিয়াল', 'একই দিনে সিরিয়াল', 'অগ্রিম সিরিয়াল', 'সক্রিয়']
      : ['Doctor ID', 'Shift', 'Name (Bangla)', 'Name (English)', 'Department', 'Specialist', 'Treated Conditions', 'Degrees', 'Work Place', 'Fresh Visit', 'Follow-up Visit', 'Report Visit', 'Designation', 'Building', 'Level', 'Room', 'Room Ext', 'Attendant Ext', 'Doctor Mobile', 'Serial Phone', 'Chamber Notice', 'Walk-in Serial', 'Same-Day Serial', 'Advance Serial', 'Active'];

  const escapeCsv = (val: string | number | boolean) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const rows = snapshot.doctors.map((doc) => {
    const dept = snapshot.departments.find((d) => d.id === doc.departmentId);
    const spec = snapshot.specialists.find((s) => s.id === doc.specialistId);
    const bld = snapshot.buildings.find((b) => b.id === doc.buildingId);
    return [
      doc.doctorCode,
      doc.shiftLabel || '',
      doc.nameBn,
      doc.nameEn,
      lang === 'bn' ? dept?.nameBn || '' : dept?.nameEn || '',
      lang === 'bn' ? spec?.titleBn || '' : spec?.titleEn || '',
      lang === 'bn' ? doc.treatedConditionsBn || '' : doc.treatedConditionsEn || '',
      doc.degrees,
      doc.workPlace || '',
      doc.freshVisitFee || '',
      doc.followUpVisitFee || '',
      doc.reportVisitFee || '',
      lang === 'bn' ? doc.designationBn : doc.designationEn,
      lang === 'bn' ? bld?.nameBn || '' : bld?.nameEn || '',
      doc.liftLevel || doc.floor,
      doc.roomNumber,
      doc.roomExt || '',
      doc.attnExt || '',
      doc.doctorMobile || '',
      doc.serialPhone,
      doc.chamberOffNotice || '',
      (doc.walkInSerialAvailable ?? true) ? (lang === 'bn' ? 'হ্যাঁ' : 'Yes') : lang === 'bn' ? 'না' : 'No',
      doc.sameDaySerialAvailable ? (lang === 'bn' ? 'হ্যাঁ' : 'Yes') : lang === 'bn' ? 'না' : 'No',
      doc.advanceSerialAvailable ? (lang === 'bn' ? 'হ্যাঁ' : 'Yes') : lang === 'bn' ? 'না' : 'No',
      doc.isActive ? (lang === 'bn' ? 'হ্যাঁ' : 'Yes') : lang === 'bn' ? 'না' : 'No',
    ]
      .map(escapeCsv)
      .join(',');
  });

  // Add UTF-8 BOM so Excel opens Bangla text cleanly
  return '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\n');
}

export type CollectionKey =
  | 'doctors'
  | 'departments'
  | 'specialists'
  | 'buildings'
  | 'chambers'
  | 'serialContacts'
  | 'weeklySchedules'
  | 'doctorLeaves'
  | 'scheduleOverrides'
  | 'users';

export type EntityUnion =
  | Doctor
  | Department
  | Specialist
  | Building
  | Chamber
  | SerialContact
  | WeeklySchedule
  | DoctorLeave
  | ScheduleOverride
  | User;
