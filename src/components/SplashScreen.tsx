import React from 'react';
import { HOSPITAL_LOGO_IMAGE } from '../data/seedData';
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
        <div className="w-28 h-28 sm:w-32 sm:h-32 p-3 rounded-2xl bg-white border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-center mb-6">
          <img
            src={HOSPITAL_LOGO_IMAGE}
            alt="DCIMCH Logo"
            className="w-full h-full object-contain"
          />
        </div>

        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-balance">
          {t(lang, 'hospitalName')}
        </h1>
        <p className="mt-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
          {t(lang, 'appTitle')}
        </p>
      </div>
    </div>
  );
};
