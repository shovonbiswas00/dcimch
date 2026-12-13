export type Language = 'bn' | 'en';
export type UserRole = 'ADMIN' | 'STAFF';

export interface User {
  id: string;
  username: string;
  fullNameBn: string;
  fullNameEn: string;
  role: UserRole;
  passwordHash: string;
  salt: string;
  isActive: boolean;
  createdAt: string;
}

export interface Department {
  id: string;
  code: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
}

export interface Specialist {
  id: string;
  departmentId: string;
  titleBn: string;
  titleEn: string;
}

export interface Building {
  id: string;
  nameBn: string;
  nameEn: string;
  floors: string[];
}

export interface Chamber {
  id: string;
  buildingId: string;
  floor: string;
  roomNumber: string;
  labelBn: string;
  labelEn: string;
}

export interface SerialContact {
  id: string;
  labelBn: string;
  labelEn: string;
  phone: string;
  departmentId: string;
  notesBn: string;
  notesEn: string;
}

export interface Doctor {
  id: string;
  doctorCode: string;
  nameBn: string;
  nameEn: string;
  photoUrl: string;
  departmentId: string;
  specialistId: string;
  degrees: string;
  designationBn: string;
  designationEn: string;
  experienceYears: number;
  buildingId: string;
  floor: string;
  roomNumber: string;
  liftLevel?: string;
  workPlace?: string;
  freshVisitFee?: string;
  followUpVisitFee?: string;
  reportVisitFee?: string;
  roomExt?: string;
  attnExt?: string;
  doctorMobile?: string;
  chamberOffNotice?: string;
  shiftLabel?: string;
  serialPhone: string;
  advanceSerialAvailable: boolean;
  sameDaySerialAvailable: boolean;
  walkInSerialAvailable?: boolean;
  isActive: boolean;
  treatedConditionsBn?: string;
  treatedConditionsEn?: string;
  notesBn: string;
  notesEn: string;
}

export interface WeeklySchedule {
  id: string;
  doctorId: string;
  chamberLabelBn: string;
  chamberLabelEn: string;
  buildingId: string;
  floor: string;
  roomNumber: string;
  dayOfWeek: number; // 0 = Sunday ... 6 = Saturday
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  validFrom: string; // YYYY-MM-DD
  validUntil: string; // YYYY-MM-DD
  isActive: boolean;
}

export interface DoctorLeave {
  id: string;
  doctorId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  isIndefinite?: boolean;
  reasonBn: string;
  reasonEn: string;
}

export type OverrideType = 'SPECIAL' | 'CANCELLED';

export interface ScheduleOverride {
  id: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  type: OverrideType;
  startTime?: string;
  endTime?: string;
  buildingId?: string;
  floor?: string;
  roomNumber?: string;
  reasonBn: string;
  reasonEn: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  username: string;
  role: UserRole;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'RESTORE' | 'LOGIN' | 'EXPORT';
  entityType: string;
  entityId: string;
  summaryBn: string;
  summaryEn: string;
  timestamp: string;
}

export interface HospitalFacilityInfo {
  id: string;
  buildingId: string;
  floorLabelBn: string;
  floorLabelEn: string;
  roomNumber: string;
  titleBn: string;
  titleEn: string;
  detailsBn: string;
  detailsEn: string;
  phone?: string;
  extension?: string;
}

export interface HospitalExtensionInfo {
  id: string;
  deskBn: string;
  deskEn: string;
  phone: string;
  extension: string;
  buildingId: string;
  floorLabel: string;
  roomNumber: string;
  notesBn: string;
  notesEn: string;
}

export interface HospitalTestPrice {
  id: string;
  categoryBn: string;
  categoryEn: string;
  testNameBn: string;
  testNameEn: string;
  price: string;
  roomInfoBn: string;
  roomInfoEn: string;
  prepRulesBn?: string;
  prepRulesEn?: string;
}

export interface HospitalUnitInfo {
  id: string;
  unitCode: string; // e.g., ICU, HDU, NICU, CCU, CABIN, WARD, EMERGENCY, OT, DIALYSIS
  titleBn: string;
  titleEn: string;
  buildingId: string;
  floorLabelBn: string;
  floorLabelEn: string;
  ipNumber: string;
  phone: string;
  visitingHoursBn: string;
  visitingHoursEn: string;
  detailsBn: string;
  detailsEn: string;
}

export interface UsgScheduleEntry {
  id: string;
  category?: 'USG_B1' | 'USG_B2' | 'RADIOLOGY_B3' | 'ECHO' | 'FRIDAY';
  shiftLabelBn: string;
  shiftLabelEn: string;
  daysBn: string;
  daysEn: string;
  timeWindow: string;
  doctorNameBn: string;
  doctorNameEn: string;
  locationBn: string;
  locationEn: string;
  notesBn: string;
  notesEn: string;
}

export interface DatabaseSnapshot {
  version: number;
  exportedAt: string;
  users: User[];
  departments: Department[];
  specialists: Specialist[];
  buildings: Building[];
  chambers: Chamber[];
  serialContacts: SerialContact[];
  doctors: Doctor[];
  weeklySchedules: WeeklySchedule[];
  doctorLeaves: DoctorLeave[];
  scheduleOverrides: ScheduleOverride[];
  hospitalFacilities?: HospitalFacilityInfo[];
  hospitalExtensions?: HospitalExtensionInfo[];
  hospitalTestPrices?: HospitalTestPrice[];
  hospitalUnits?: HospitalUnitInfo[];
  usgSchedules?: UsgScheduleEntry[];
  activityLogs: ActivityLog[];
}

export type AvailabilitySource = 'SPECIAL_OVERRIDE' | 'LEAVE' | 'CANCELLED_OVERRIDE' | 'REGULAR_SCHEDULE' | 'NO_SCHEDULE' | 'INACTIVE';

export interface ResolvedChamberSlot {
  startTime: string;
  endTime: string;
  buildingId: string;
  floor: string;
  roomNumber: string;
  chamberLabelBn: string;
  chamberLabelEn: string;
  source: 'SPECIAL_OVERRIDE' | 'REGULAR_SCHEDULE';
  noteBn?: string;
  noteEn?: string;
}

export interface DoctorDateAvailability {
  doctorId: string;
  date: string;
  dayOfWeek: number;
  isAvailable: boolean;
  source: AvailabilitySource;
  slots: ResolvedChamberSlot[];
  reasonBn?: string;
  reasonEn?: string;
  leaveStartDate?: string;
  leaveEndDate?: string;
  isIndefiniteLeave?: boolean;
}
