import React, { useState } from 'react';
import { ArrowLeft, Globe, Lock, Moon, Sun } from 'lucide-react';
import { HOSPITAL_LOGO_IMAGE } from '../data/seedData';
import { Language } from '../types';
import { t } from '../i18n/translations';

interface LoginScreenProps {
  lang: Language;
  darkMode: boolean;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onBackToApp: () => void;
  onLogin: (username: string, password: string) => Promise<boolean>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  lang,
  darkMode,
  onToggleLang,
  onToggleTheme,
  onBackToApp,
  onLogin,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError(t(lang, 'requiredField'));
      return;
    }
    setSubmitting(true);
    try {
      const ok = await onLogin(username, password);
      if (!ok) {
        setError(t(lang, 'invalidCredentials'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToApp}
            className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t(lang, 'backToDirectory')}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Globe className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={t(lang, 'themeSetting')}
              className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto px-4 py-10 flex items-center justify-center">
        <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3.5 pb-5 border-b border-slate-100 dark:border-slate-800">
            <img
              src={HOSPITAL_LOGO_IMAGE}
              alt="DCIMCH"
              className="h-12 w-auto object-contain rounded-xl bg-white p-1 border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div>
              <h1 className="text-lg font-bold text-[#0F294A] dark:text-white leading-snug">
                {t(lang, 'adminLoginBtn')}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t(lang, 'appTitle')}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                {t(lang, 'username')}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="off"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                {t(lang, 'password')}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-teal-500"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-xs font-medium text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0F294A] hover:bg-[#173966] dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              <span>{t(lang, 'signIn')}</span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};
