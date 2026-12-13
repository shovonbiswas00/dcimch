import React, { useState } from 'react';
import {
  Activity,
  Building2,
  CalendarClock,
  CalendarOff,
  CalendarPlus,
  DatabaseBackup,
  DoorOpen,
  LayoutDashboard,
  Menu,
  PhoneCall,
  Stethoscope,
  UserCog,
  Users,
  Layers,
  X,
} from 'lucide-react';
import { DatabaseSnapshot, Language, User } from '../../types';
import { localizeNumber, t } from '../../i18n/translations';
import { getTodayIsoDate, resolveDoctorAvailabilityForDate } from '../../utils/scheduleEngine';
import { DoctorManagementModule } from './DoctorManagementModule';
import { ScheduleManagementModule } from './ScheduleManagementModule';
import { AdminCatalogModules } from './AdminCatalogModules';
import { BackupRestoreModule } from './BackupRestoreModule';

export type AdminModuleKey =
  | 'OVERVIEW'
  | 'DOCTORS'
  | 'DEPARTMENTS'
  | 'SPECIALISTS'
  | 'BUILDINGS'
  | 'CHAMBERS'
  | 'SERIAL_CONTACTS'
  | 'WEEKLY_SCHEDULES'
  | 'LEAVES'
  | 'OVERRIDES'
  | 'STAFF'
  | 'LOGS'
  | 'BACKUP';

interface AdminConsoleProps {
  snapshot: DatabaseSnapshot;
  currentUser: User;
  lang: Language;
  onSnapshotChange: (next: DatabaseSnapshot) => void;
  onViewDoctor: (doctorId: string) => void;
}

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  snapshot,
  currentUser,
  lang,
  onSnapshotChange,
  onViewDoctor,
}) => {
  const [activeModule, setActiveModule] = useState<AdminModuleKey>('OVERVIEW');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const today = getTodayIsoDate();
  const todaysAvailableCount = snapshot.doctors.filter(
    (doc) =>
      resolveDoctorAvailabilityForDate(
        doc,
        today,
        snapshot.weeklySchedules,
        snapshot.doctorLeaves,
        snapshot.scheduleOverrides
      ).isAvailable
  ).length;
  const activeSchedulesCount = snapshot.weeklySchedules.filter((w) => w.isActive).length;

  const navItems: { key: AdminModuleKey; label: string; icon: React.ReactNode }[] = [
    { key: 'OVERVIEW', label: t(lang, 'modOverview'), icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'DOCTORS', label: t(lang, 'modDoctors'), icon: <Stethoscope className="w-4 h-4" /> },
    { key: 'DEPARTMENTS', label: t(lang, 'modDepartments'), icon: <Layers className="w-4 h-4" /> },
    { key: 'SPECIALISTS', label: t(lang, 'modSpecialists'), icon: <UserCog className="w-4 h-4" /> },
    { key: 'BUILDINGS', label: t(lang, 'modBuildings'), icon: <Building2 className="w-4 h-4" /> },
    { key: 'CHAMBERS', label: t(lang, 'modChambers'), icon: <DoorOpen className="w-4 h-4" /> },
    { key: 'SERIAL_CONTACTS', label: t(lang, 'modSerialContacts'), icon: <PhoneCall className="w-4 h-4" /> },
    { key: 'WEEKLY_SCHEDULES', label: t(lang, 'modWeeklySchedules'), icon: <CalendarClock className="w-4 h-4" /> },
    { key: 'LEAVES', label: t(lang, 'modLeaves'), icon: <CalendarOff className="w-4 h-4" /> },
    { key: 'OVERRIDES', label: t(lang, 'modOverrides'), icon: <CalendarPlus className="w-4 h-4" /> },
    { key: 'STAFF', label: t(lang, 'modStaff'), icon: <Users className="w-4 h-4" /> },
    { key: 'LOGS', label: t(lang, 'modLogs'), icon: <Activity className="w-4 h-4" /> },
    { key: 'BACKUP', label: t(lang, 'modBackup'), icon: <DatabaseBackup className="w-4 h-4" /> },
  ];

  const selectModule = (key: AdminModuleKey) => {
    setActiveModule(key);
    setDrawerOpen(false);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Mobile Admin Drawer Trigger */}
      <div className="lg:hidden flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-2.5">
        <div className="font-bold text-sm text-[#0F294A] dark:text-white">
          {navItems.find((n) => n.key === activeModule)?.label}
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="min-h-[42px] px-3.5 rounded-xl bg-[#0F294A] dark:bg-teal-600 text-white text-xs font-semibold flex items-center gap-2"
        >
          <Menu className="w-4 h-4" />
          <span>{t(lang, 'adminConsole')}</span>
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 space-y-1 sticky top-20">
          <div className="px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400">
            {t(lang, 'adminConsole')}
          </div>
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => selectModule(item.key)}
              className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 text-left transition-colors ${
                activeModule === item.key
                  ? 'bg-[#0F294A] text-white dark:bg-teal-600'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full p-4 overflow-y-auto space-y-1 border-r border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
              <span className="font-bold text-sm text-[#0F294A] dark:text-white">
                {t(lang, 'adminConsole')}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => selectModule(item.key)}
                className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 text-left ${
                  activeModule === item.key
                    ? 'bg-[#0F294A] text-white dark:bg-teal-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {activeModule === 'OVERVIEW' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-[#0F294A] dark:text-white">
              {t(lang, 'adminConsole')}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3.5">
              {[
                { label: t(lang, 'totalDoctors'), val: snapshot.doctors.length },
                { label: t(lang, 'totalDepartments'), val: snapshot.departments.length },
                { label: t(lang, 'availableToday'), val: todaysAvailableCount },
                { label: t(lang, 'activeSchedules'), val: activeSchedulesCount },
                { label: t(lang, 'totalStaff'), val: snapshot.users.length },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</div>
                  <div className="mt-1.5 text-2xl font-bold font-mono-tabular text-[#0F294A] dark:text-white">
                    {localizeNumber(stat.val, lang)}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {navItems
                .filter((n) => n.key !== 'OVERVIEW')
                .map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => selectModule(item.key)}
                    className="min-h-[60px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 text-left flex items-center gap-3 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-[#0F294A] dark:text-teal-400 flex items-center justify-center shrink-0">
                      {item.icon}
                    </div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.label}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        )}

        {activeModule === 'DOCTORS' && (
          <DoctorManagementModule
            snapshot={snapshot}
            currentUser={currentUser}
            lang={lang}
            onSnapshotChange={onSnapshotChange}
            onViewDoctor={onViewDoctor}
          />
        )}

        {(activeModule === 'WEEKLY_SCHEDULES' ||
          activeModule === 'LEAVES' ||
          activeModule === 'OVERRIDES') && (
          <ScheduleManagementModule
            snapshot={snapshot}
            currentUser={currentUser}
            lang={lang}
            activeTab={
              activeModule === 'LEAVES'
                ? 'LEAVES'
                : activeModule === 'OVERRIDES'
                ? 'OVERRIDES'
                : 'WEEKLY'
            }
            onTabChange={(tab) =>
              setActiveModule(
                tab === 'LEAVES'
                  ? 'LEAVES'
                  : tab === 'OVERRIDES'
                  ? 'OVERRIDES'
                  : 'WEEKLY_SCHEDULES'
              )
            }
            onSnapshotChange={onSnapshotChange}
          />
        )}

        {(activeModule === 'DEPARTMENTS' ||
          activeModule === 'SPECIALISTS' ||
          activeModule === 'BUILDINGS' ||
          activeModule === 'CHAMBERS' ||
          activeModule === 'SERIAL_CONTACTS' ||
          activeModule === 'STAFF' ||
          activeModule === 'LOGS') && (
          <AdminCatalogModules
            kind={activeModule}
            snapshot={snapshot}
            currentUser={currentUser}
            lang={lang}
            onSnapshotChange={onSnapshotChange}
          />
        )}

        {activeModule === 'BACKUP' && (
          <BackupRestoreModule
            snapshot={snapshot}
            currentUser={currentUser}
            lang={lang}
            onSnapshotChange={onSnapshotChange}
          />
        )}
      </div>
    </div>
  );
};
