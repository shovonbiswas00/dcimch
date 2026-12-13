import { ActivityLog, DatabaseSnapshot, User } from '../types';
import { hashPassword } from '../utils/crypto';
import { buildRealDcimchCatalog } from './realDcimchDoctors';
import {
  INITIAL_HOSPITAL_EXTENSIONS,
  INITIAL_HOSPITAL_FACILITIES,
  INITIAL_HOSPITAL_TEST_PRICES,
  INITIAL_HOSPITAL_UNITS,
  INITIAL_USG_SCHEDULES,
} from './hospitalInfoData';

export const HOSPITAL_LOGO_IMAGE = '/assets/aistudio/cbf36756-7d84-44a7-9377-97c4d92b200f_4d715d48.png';

export async function createInitialSeedSnapshot(): Promise<DatabaseSnapshot> {
  const adminSalt = 'dcimchAdminSalt91';
  const staffSalt = 'dcimchStaffSalt22';
  const staff2Salt = 'dcimchStaffSalt33';

  const [adminHash, staffHash, staff2Hash] = await Promise.all([
    hashPassword('admin', adminSalt),
    hashPassword('Staff@1234', staffSalt),
    hashPassword('Staff@1234', staff2Salt),
  ]);

  const users: User[] = [
    {
      id: 'usr-admin-1',
      username: 'admin',
      fullNameBn: 'ডা. তানভীর আহমেদ (অ্যাডমিন)',
      fullNameEn: 'Dr. Tanvir Ahmed (Admin)',
      role: 'ADMIN',
      passwordHash: adminHash,
      salt: adminSalt,
      isActive: true,
      createdAt: '2026-01-01T08:00:00.000Z',
    },
    {
      id: 'usr-staff-1',
      username: 'staff',
      fullNameBn: 'নুসরাত জাহান (কল সেন্টার)',
      fullNameEn: 'Nusrat Jahan (Call Center)',
      role: 'STAFF',
      passwordHash: staffHash,
      salt: staffSalt,
      isActive: true,
      createdAt: '2026-01-05T08:00:00.000Z',
    },
    {
      id: 'usr-staff-2',
      username: 'desk2',
      fullNameBn: 'রাশেদুল ইসলাম (হেল্প ডেস্ক)',
      fullNameEn: 'Rashedul Islam (Help Desk)',
      role: 'STAFF',
      passwordHash: staff2Hash,
      salt: staff2Salt,
      isActive: true,
      createdAt: '2026-02-10T08:00:00.000Z',
    },
  ];

  const catalog = buildRealDcimchCatalog();

  const activityLogs: ActivityLog[] = [
    {
      id: 'log-init-v11',
      userId: 'usr-admin-1',
      username: 'admin',
      role: 'ADMIN',
      action: 'CREATE',
      entityType: 'SYSTEM',
      entityId: 'seed-v11',
      summaryBn: `DCIMCH পূর্ণাঙ্গ ডিরেক্টরি ও USG/Echo রোস্টার লোড করা হয়েছে (${catalog.doctors.length} জন ডাক্তার, ${catalog.departments.length}টি বিভাগ)`,
      summaryEn: `Loaded complete DCIMCH Doctor Directory & USG/Echo Roster (${catalog.doctors.length} doctors across ${catalog.departments.length} departments)`,
      timestamp: new Date().toISOString(),
    },
  ];

  return {
    version: 11,
    exportedAt: new Date().toISOString(),
    users,
    departments: catalog.departments,
    specialists: catalog.specialists,
    buildings: catalog.buildings,
    chambers: catalog.chambers,
    serialContacts: catalog.serialContacts,
    doctors: catalog.doctors,
    weeklySchedules: catalog.weeklySchedules,
    doctorLeaves: catalog.doctorLeaves,
    scheduleOverrides: [],
    hospitalFacilities: INITIAL_HOSPITAL_FACILITIES,
    hospitalExtensions: INITIAL_HOSPITAL_EXTENSIONS,
    hospitalTestPrices: INITIAL_HOSPITAL_TEST_PRICES,
    hospitalUnits: INITIAL_HOSPITAL_UNITS,
    usgSchedules: INITIAL_USG_SCHEDULES,
    activityLogs,
  };
}
