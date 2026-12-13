import React, { useState } from 'react';
import { Doctor } from '../types';

interface DoctorAvatarProps {
  doctor: Doctor;
  size?: 'sm' | 'md' | 'lg';
}

export const DoctorAvatar: React.FC<DoctorAvatarProps> = ({ doctor, size = 'md' }) => {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'lg'
      ? 'w-24 h-24 sm:w-28 sm:h-28 text-2xl rounded-xl'
      : size === 'sm'
      ? 'w-11 h-11 text-sm rounded-lg'
      : 'w-16 h-16 text-lg rounded-xl';

  const initials = doctor.nameEn
    .replace(/^(Prof\.|Dr\.|Assoc\.|Asst\.)\s+/gi, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  if (doctor.photoUrl && !imgError) {
    return (
      <img
        src={doctor.photoUrl}
        alt={doctor.nameEn}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${dims} object-cover shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700`}
      />
    );
  }

  return (
    <div
      aria-label={doctor.nameEn}
      className={`${dims} shrink-0 flex items-center justify-center font-bold tracking-tight bg-[#0F294A] text-white dark:bg-teal-900 dark:text-teal-100 border border-slate-200 dark:border-slate-700 select-none`}
    >
      {initials || 'DR'}
    </div>
  );
};
