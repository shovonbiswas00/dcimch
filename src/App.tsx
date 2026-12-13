/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Home,
  Info,
  Search,
  Settings,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { HOSPITAL_LOGO_IMAGE } from './data/seedData';
import { DatabaseSnapshot, Language, User } from './types';
import { t } from './i18n/translations';
import { authenticateLocalUser, initializeOfflineDatabase } from './db/offlineDb';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { SplashScreen } from './components/SplashScreen';
import { LoginScreen } from './components/LoginScreen';
import { HomeDashboard } from './components/HomeDashboard';
import { DoctorSearchScreen } from './components/DoctorSearchScreen';
import { DoctorProfileScreen } from './components/DoctorProfileScreen';
import { ScheduleExplorerScreen } from './components/ScheduleExplorerScreen';
import { InformationScreen } from './components/InformationScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { AdminConsole } from './components/admin/AdminConsole';
import { AiAssistantModal } from './components/AiAssistantModal';

type ActiveView =
  | 'HOME'
  | 'SEARCH'
  | 'SCHEDULES'
  | 'INFO'
  | 'SETTINGS'
  | 'ADMIN'
  | 'DOCTOR_PROFILE';

const LANG_KEY = 'dcimch_lang';
const THEME_KEY = 'dcimch_dark_mode';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'en' ? 'en' : 'bn';
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem(THEME_KEY) === 'true';
  });
  const [showSplash, setShowSplash] = useState(true);
  const [snapshot, setSnapshot] = useState<DatabaseSnapshot | null>(null);
  const [adminLoginRequested, setAdminLoginRequested] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('HOME');
  const [previousView, setPreviousView] = useState<ActiveView>('HOME');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [searchSeed, setSearchSeed] = useState<{
    query: string;
    deptId?: string;
    availableToday?: boolean;
  }>({ query: '' });
  const [assistantOpen, setAssistantOpen] = useState(false);

  const isOnline = useOnlineStatus();

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    let cancelled = false;
    initializeOfflineDatabase().then((db) => {
      if (!cancelled) setSnapshot(db);
    });
    const timer = setTimeout(() => {
      if (!cancelled) setShowSplash(false);
    }, 1400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const handleLogin = async (username: string, password: string): Promise<boolean> => {
    const user = await authenticateLocalUser(username, password);
    if (!user) return false;
    const fresh = await initializeOfflineDatabase();
    setSnapshot(fresh);
    setCurrentUser(user);
    setAdminLoginRequested(false);
    setActiveView(user.role === 'ADMIN' ? 'ADMIN' : 'HOME');
    return true;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAdminLoginRequested(false);
    setActiveView('HOME');
    setSelectedDoctorId(null);
  };

  const openDoctorProfile = (doctorId: string) => {
    if (activeView !== 'DOCTOR_PROFILE') {
      setPreviousView(activeView);
    }
    setSelectedDoctorId(doctorId);
    setActiveView('DOCTOR_PROFILE');
  };

  const handleSearchNavigate = (query: string, deptId?: string, availableToday?: boolean) => {
    setSearchSeed({ query, deptId, availableToday });
    setActiveView('SEARCH');
  };

  if (showSplash || !snapshot) {
    return <SplashScreen lang={lang} onContinue={() => setShowSplash(false)} />;
  }

  if (adminLoginRequested) {
    return (
      <LoginScreen
        lang={lang}
        darkMode={darkMode}
        onToggleLang={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
        onToggleTheme={() => setDarkMode((prev) => !prev)}
        onBackToApp={() => setAdminLoginRequested(false)}
        onLogin={handleLogin}
      />
    );
  }

  const isAdmin = currentUser?.role === 'ADMIN';
  const selectedDoctor = selectedDoctorId
    ? snapshot.doctors.find((d) => d.id === selectedDoctorId) || null
    : null;

  const navLinks: { key: ActiveView; label: string }[] = [
    { key: 'HOME', label: t(lang, 'navHome') },
    { key: 'SEARCH', label: t(lang, 'navSearch') },
    { key: 'SCHEDULES', label: t(lang, 'navSchedules') },
    { key: 'INFO', label: t(lang, 'navInfo') },
    { key: 'SETTINGS', label: t(lang, 'navSettings') },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('HOME')}
            className="flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-[#0B2545] dark:text-white whitespace-nowrap shrink-0"
          >
            <img
              src={HOSPITAL_LOGO_IMAGE}
              alt="DCIMCH"
              className="h-8 w-auto object-contain rounded-md bg-white px-0.5 py-0.5 border border-slate-200 dark:border-slate-700"
            />
            <span>{t(lang, 'appTitle')}</span>
          </button>

          {/* Zone 2: Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {navLinks.map((link) => (
              <button
                key={link.key}
                type="button"
                onClick={() => setActiveView(link.key)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                  activeView === link.key
                    ? 'text-[#0B2545] dark:text-teal-400 font-bold underline underline-offset-8 decoration-2'
                    : 'hover:text-[#0B2545] dark:hover:text-white'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Contextual Action */}
          <div className="shrink-0">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => setActiveView(activeView === 'ADMIN' ? 'HOME' : 'ADMIN')}
                className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#0B2545] hover:bg-[#153660] dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                {activeView === 'ADMIN' ? t(lang, 'navHome') : t(lang, 'navAdmin')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAdminLoginRequested(true)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
              >
                {t(lang, 'adminLoginBtn')}
              </button>
            )}
          </div>
        </div>
      </header>

      {!isOnline && (
        <div className="bg-amber-600 text-white text-xs font-medium px-4 py-1.5 text-center flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>{t(lang, 'offlineBanner')}</span>
        </div>
      )}

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-24 md:pb-10">
        {activeView === 'HOME' && (
          <HomeDashboard
            snapshot={snapshot}
            lang={lang}
            onSearchNavigate={handleSearchNavigate}
            onSelectDoctor={openDoctorProfile}
          />
        )}

        {activeView === 'SEARCH' && (
          <DoctorSearchScreen
            snapshot={snapshot}
            lang={lang}
            initialQuery={searchSeed.query}
            initialDepartmentId={searchSeed.deptId}
            initialAvailableToday={searchSeed.availableToday}
            onSelectDoctor={openDoctorProfile}
          />
        )}

        {activeView === 'SCHEDULES' && (
          <ScheduleExplorerScreen
            snapshot={snapshot}
            lang={lang}
            onSelectDoctor={openDoctorProfile}
          />
        )}

        {activeView === 'INFO' && (
          <InformationScreen
            snapshot={snapshot}
            currentUser={currentUser}
            lang={lang}
            onSnapshotChange={setSnapshot}
            onSelectDoctor={openDoctorProfile}
          />
        )}

        {activeView === 'SETTINGS' && (
          <SettingsScreen
            lang={lang}
            darkMode={darkMode}
            currentUser={currentUser}
            onToggleLang={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
            onToggleTheme={() => setDarkMode((prev) => !prev)}
            onLogout={handleLogout}
            onOpenAdminLogin={() => setAdminLoginRequested(true)}
          />
        )}

        {activeView === 'DOCTOR_PROFILE' && selectedDoctor && (
          <DoctorProfileScreen
            doctor={selectedDoctor}
            snapshot={snapshot}
            lang={lang}
            onBack={() => setActiveView(previousView === 'DOCTOR_PROFILE' ? 'SEARCH' : previousView)}
          />
        )}

        {activeView === 'ADMIN' && isAdmin && currentUser && (
          <AdminConsole
            snapshot={snapshot}
            currentUser={currentUser}
            lang={lang}
            onSnapshotChange={setSnapshot}
            onViewDoctor={openDoctorProfile}
          />
        )}
      </main>

      {/* Floating AI Assistant Trigger */}
      <button
        type="button"
        onClick={() => setAssistantOpen(true)}
        aria-label={lang === 'bn' ? 'AI অ্যাসিস্ট্যান্ট' : 'AI Assistant'}
        className="fixed bottom-16 right-4 md:bottom-6 md:right-6 z-40 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#153660] dark:bg-teal-600 dark:hover:bg-teal-500 text-white shadow-lg border border-white/15 text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors"
      >
        <Sparkles className="w-4 h-4 text-teal-300 dark:text-white shrink-0" />
        <span>{lang === 'bn' ? 'AI অ্যাসিস্ট্যান্ট' : 'AI Assistant'}</span>
      </button>

      <AiAssistantModal
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        snapshot={snapshot}
        lang={lang}
        isOnline={isOnline}
      />

      {/* Clean 5-Tab Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          <button
            type="button"
            onClick={() => setActiveView('HOME')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              activeView === 'HOME'
                ? 'text-[#0F294A] dark:text-teal-400 font-bold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[64px]">{t(lang, 'navHome')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('SEARCH')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              activeView === 'SEARCH'
                ? 'text-[#0F294A] dark:text-teal-400 font-bold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Search className="w-5 h-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[64px]">{t(lang, 'navSearch')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('SCHEDULES')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              activeView === 'SCHEDULES'
                ? 'text-[#0F294A] dark:text-teal-400 font-bold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[64px]">{t(lang, 'navSchedules')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('INFO')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              activeView === 'INFO'
                ? 'text-[#0F294A] dark:text-teal-400 font-bold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Info className="w-5 h-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[64px]">{t(lang, 'navInfo')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('SETTINGS')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              activeView === 'SETTINGS'
                ? 'text-[#0F294A] dark:text-teal-400 font-bold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[64px]">{t(lang, 'navSettings')}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
