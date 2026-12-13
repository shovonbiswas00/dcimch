import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileCode2,
  Globe,
  Moon,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import { Language, User } from '../types';
import { t } from '../i18n/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  BANGLA_APK_GUIDE,
  downloadAndroidStudioProjectZip,
} from '../utils/androidProjectExporter';

interface SettingsScreenProps {
  lang: Language;
  darkMode: boolean;
  currentUser: User | null;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onLogout: () => void;
  onOpenAdminLogin: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  lang,
  darkMode,
  currentUser,
  onToggleLang,
  onToggleTheme,
  onLogout,
  onOpenAdminLogin,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showApkGuide, setShowApkGuide] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const handleDownloadAndroid = async () => {
    setDownloadingZip(true);
    try {
      await downloadAndroidStudioProjectZip();
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-[#0F294A] dark:text-white">
        {t(lang, 'settingsTitle')}
      </h1>

      {/* User Account / Admin Login Summary */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {currentUser ? (
          <>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {currentUser.role === 'ADMIN' ? t(lang, 'roleAdmin') : t(lang, 'roleStaff')} · @{currentUser.username}
              </div>
              <div className="text-lg font-bold text-[#0F294A] dark:text-white mt-0.5">
                {lang === 'bn' ? currentUser.fullNameBn : currentUser.fullNameEn}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[44px] px-5 py-2 rounded-xl border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 text-xs font-semibold self-start sm:self-auto"
            >
              {t(lang, 'logout')}
            </button>
          </>
        ) : (
          <>
            <div>
              <div className="text-base font-bold text-[#0F294A] dark:text-white">
                {lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Management'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {lang === 'bn'
                  ? 'ডাক্তার, শিডিউল ও তথ্য আপডেট'
                  : 'Manage doctors, schedules & hospital info'}
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0F294A] hover:bg-[#173A66] dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold self-start sm:self-auto whitespace-nowrap"
            >
              {t(lang, 'adminLoginBtn')}
            </button>
          </>
        )}
      </section>

      {/* Language & Theme */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {t(lang, 'languageSetting')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'bn' ? 'বাংলা (ডিফল্ট)' : 'English'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F294A] dark:bg-teal-600 text-white text-xs font-semibold whitespace-nowrap"
          >
            {lang === 'bn' ? 'Switch to English' : 'বাংলায় পরিবর্তন'}
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {darkMode ? (
              <Moon className="w-5 h-5 text-teal-400 shrink-0" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500 shrink-0" />
            )}
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {t(lang, 'themeSetting')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {darkMode ? t(lang, 'darkMode') : t(lang, 'lightMode')}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold whitespace-nowrap"
          >
            {darkMode ? t(lang, 'lightMode') : t(lang, 'darkMode')}
          </button>
        </div>
      </section>

      {/* PWA Install on Android */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Smartphone className="w-5 h-5 text-teal-600 dark:text-teal-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <h2 className="text-base font-bold text-[#0F294A] dark:text-white">
              {t(lang, 'installAppTitle')}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {t(lang, 'installAppDesc')}
            </p>
          </div>
        </div>

        {isInstalled ? (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>{t(lang, 'installedBadge')}</span>
          </div>
        ) : isInstallable ? (
          <button
            type="button"
            onClick={install}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F294A] hover:bg-[#173A66] dark:bg-teal-600 text-white text-xs font-semibold inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>{t(lang, 'installAppBtn')}</span>
          </button>
        ) : isIOS ? (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
          >
            {lang === 'bn' ? 'iPhone / iPad ইনস্টল গাইড' : 'Install on iOS Guide'}
          </button>
        ) : (
          <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
            <p>
              {lang === 'bn'
                ? 'অ্যান্ড্রয়েড Chrome মেনু (⋮) → "Add to Home screen" → "Install" নির্বাচন করুন।'
                : 'Open Chrome menu (⋮) → "Add to Home screen" → "Install".'}
            </p>
            <a
              href={typeof window !== 'undefined' ? window.location.href : '/'}
              target="_top"
              className="inline-flex min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-[#0F294A] dark:text-teal-300 items-center gap-2"
            >
              <Smartphone className="w-4 h-4" />
              <span>{lang === 'bn' ? 'পূর্ণ স্ক্রিন ট্যাবে খুলুন' : 'Open Outside Preview Frame'}</span>
            </a>
          </div>
        )}
      </section>

      {/* Native Android Studio Project (.zip) & Bangla APK Guide */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <FileCode2 className="w-5 h-5 text-[#0F294A] dark:text-teal-400 mt-0.5 shrink-0" />
          <div>
            <h2 className="text-base font-bold text-[#0F294A] dark:text-white">
              {t(lang, 'androidProjectTitle')}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {t(lang, 'androidProjectDesc')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDownloadAndroid}
            disabled={downloadingZip}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F294A] hover:bg-[#173A66] dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>{t(lang, 'downloadAndroidZip')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowApkGuide((v) => !v)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold"
          >
            {t(lang, 'viewInstallGuide')}
          </button>
        </div>

        {showApkGuide && (
          <pre className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans leading-relaxed overflow-x-auto">
            {BANGLA_APK_GUIDE}
          </pre>
        )}
      </section>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'bn' ? 'iPhone / iPad ইনস্টল নিয়ম' : 'Install on iPhone / iPad'}
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {lang === 'bn'
                ? '১. Safari ব্রাউজারের নিচে Share বাটনে ট্যাপ করুন।\n২. স্ক্রল করে "Add to Home Screen" সিলেক্ট করুন।'
                : '1. Tap the Share button in the Safari toolbar.\n2. Scroll down and tap "Add to Home Screen".'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
