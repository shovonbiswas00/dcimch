import React from 'react';
import { Language } from '../types';
import { t } from '../i18n/translations';

interface SplashScreenProps {
  lang: Language;
  onContinue: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ lang, onContinue }) => {
  return (
    <div
      onClick={onContinue}
      className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-[#0F294A] dark:text-white flex flex-col items-center justify-center px-6 py-12 select-none cursor-pointer"
    >
      <div className="flex flex-col items-center text-center max-w-md animate-[fadeIn_220ms_ease-out]">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
          {t(lang, 'appTitle')}
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
          {t(lang, 'appSubtitle')}
        </p>
      </div>
    </div>
  );
};
