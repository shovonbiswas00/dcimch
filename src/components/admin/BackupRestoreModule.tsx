import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileSpreadsheet,
  HardDriveDownload,
  RotateCcw,
  Share2,
  Upload,
} from 'lucide-react';
import { DatabaseSnapshot, Language, User } from '../../types';
import { t } from '../../i18n/translations';
import {
  buildDoctorsCsv,
  getAutoBackupSnapshot,
  getLastAutoBackupTimestamp,
  restoreSnapshotFromJson,
  saveSnapshotWithLog,
} from '../../db/offlineDb';
import { downloadAndroidStudioProjectZip } from '../../utils/androidProjectExporter';

interface BackupRestoreModuleProps {
  snapshot: DatabaseSnapshot;
  currentUser: User;
  lang: Language;
  onSnapshotChange: (next: DatabaseSnapshot) => void;
}

export const BackupRestoreModule: React.FC<BackupRestoreModuleProps> = ({
  snapshot,
  currentUser,
  lang,
  onSnapshotChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingRestore, setPendingRestore] = useState<unknown | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const lastAutoBackup = getLastAutoBackupTimestamp();

  const downloadBlob = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleManualJsonBackup = async () => {
    const json = JSON.stringify(snapshot, null, 2);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(json, `doctor-list-backup-${stamp}.json`, 'application/json');
    const next = await saveSnapshotWithLog(
      currentUser,
      snapshot,
      'EXPORT',
      'BACKUP',
      'manual-json',
      `${currentUser.fullNameBn} ম্যানুয়াল JSON ব্যাকআপ ডাউনলোড করেছেন`,
      `${currentUser.fullNameEn} downloaded manual JSON backup`
    );
    onSnapshotChange(next);
    setFeedback({ type: 'ok', msg: t(lang, 'backupSuccess') });
  };

  const handleExportCsv = async () => {
    const csv = buildDoctorsCsv(snapshot, lang);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(csv, `doctor-list-${stamp}.csv`, 'text/csv;charset=utf-8');
    const next = await saveSnapshotWithLog(
      currentUser,
      snapshot,
      'EXPORT',
      'CSV',
      'doctors-csv',
      `${currentUser.fullNameBn} ডাক্তার তালিকা CSV এক্সপোর্ট করেছেন`,
      `${currentUser.fullNameEn} exported doctor list to CSV`
    );
    onSnapshotChange(next);
    setFeedback({ type: 'ok', msg: t(lang, 'backupSuccess') });
  };

  const handleShareBackup = async () => {
    const json = JSON.stringify(snapshot, null, 2);
    const stamp = new Date().toISOString().slice(0, 10);
    const file = new File([json], `doctor-list-backup-${stamp}.json`, { type: 'application/json' });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Doctor List Offline Backup',
          files: [file],
        });
        return;
      } catch {
        // User cancelled or share unsupported — fall back to file download
      }
    }
    await handleManualJsonBackup();
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFeedback(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      setPendingRestore(parsed);
    } catch {
      setFeedback({
        type: 'err',
        msg: lang === 'bn' ? 'সঠিক JSON ব্যাকআপ ফাইল নির্বাচন করুন।' : 'Invalid JSON backup file selected.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleRestoreAuto = () => {
    const auto = getAutoBackupSnapshot();
    if (!auto) {
      setFeedback({
        type: 'err',
        msg: lang === 'bn' ? 'কোনো অটো-ব্যাকআপ পাওয়া যায়নি।' : 'No automatic local backup found.',
      });
      return;
    }
    setPendingRestore(auto);
  };

  const confirmPendingRestore = async () => {
    if (!pendingRestore) return;
    try {
      const restored = await restoreSnapshotFromJson(currentUser, pendingRestore);
      onSnapshotChange(restored);
      setPendingRestore(null);
      setFeedback({ type: 'ok', msg: t(lang, 'backupSuccess') });
    } catch (err) {
      setPendingRestore(null);
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Restore failed',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0B2545] dark:text-white">
          {t(lang, 'backupTitle')}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {t(lang, 'autoBackupLabel')}:{' '}
          <span className="font-mono-tabular">
            {lastAutoBackup ? new Date(lastAutoBackup).toLocaleString() : '—'}
          </span>
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={handleManualJsonBackup}
          className="min-h-[56px] p-4 rounded-2xl bg-[#0B2545] hover:bg-[#13315C] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-left flex items-center gap-3.5 transition-colors"
        >
          <Download className="w-5 h-5 shrink-0" />
          <div>
            <div className="text-sm font-bold">{t(lang, 'manualBackup')}</div>
            <div className="text-xs opacity-80">
              {lang === 'bn' ? 'সকল ডাক্তার, শিডিউল ও লগ সংরক্ষণ' : 'Full offline snapshot JSON'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[56px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left flex items-center gap-3.5 transition-colors"
        >
          <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">{t(lang, 'exportCsv')}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'Excel / স্প্রেডশিট ফরম্যাট' : 'Compatible with Excel & Google Sheets'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="min-h-[56px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left flex items-center gap-3.5 transition-colors"
        >
          <Upload className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">{t(lang, 'restoreFromFile')}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'আগের ব্যাকআপ ফাইল আপলোড করুন' : 'Import previously saved JSON backup'}
            </div>
          </div>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFilePick}
          className="hidden"
        />

        <button
          type="button"
          onClick={handleRestoreAuto}
          className="min-h-[56px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left flex items-center gap-3.5 transition-colors"
        >
          <RotateCcw className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">{t(lang, 'restoreAutoBackup')}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'ডিভাইসের স্বয়ংক্রিয় ব্যাকআপ থেকে উদ্ধার' : 'Recover from automatic on-device mirror'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={handleShareBackup}
          className="min-h-[56px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left flex items-center gap-3.5 transition-colors"
        >
          <Share2 className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">{t(lang, 'shareBackup')}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'অন্য স্টাফের ফোনে ব্যাকআপ পাঠান' : 'Share snapshot file across hospital devices'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => downloadAndroidStudioProjectZip()}
          className="min-h-[56px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left flex items-center gap-3.5 transition-colors"
        >
          <HardDriveDownload className="w-5 h-5 text-[#0B2545] dark:text-sky-400 shrink-0" />
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">{t(lang, 'downloadAndroidZip')}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Kotlin + Jetpack Compose + Room + Bangla Guide
            </div>
          </div>
        </button>
      </div>

      {/* Warning Modal before restoring */}
      {pendingRestore !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t(lang, 'restoreWarningTitle')}
              </h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t(lang, 'restoreWarningDesc')}
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                {t(lang, 'cancel')}
              </button>
              <button
                type="button"
                onClick={confirmPendingRestore}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
              >
                {t(lang, 'confirmRestore')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
