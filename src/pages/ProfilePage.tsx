import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Upload,
  Moon,
  Sun,
  EyeOff,
  RotateCcw,
  Cloud,
  FileSpreadsheet,
  LogOut,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { HealthGauge } from '../components/Charts';
import { exportBackupJson } from '../services/storage';
import { exportTransactionsToCsv } from '../utils/format';
import { FinanceState } from '../types/finance';

export const ProfilePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const {
    state,
    syncStatus,
    syncError,
    financialHealthScore,
    updateProfile,
    toggleDarkMode,
    toggleHideBalance,
    importBackup,
    resetToDemo,
    resetToEmpty,
  } = useFinance();
  const { user, signOut } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(state.profile.name);
  const [notice, setNotice] = useState<string | null>(null);

  const healthLabel =
    financialHealthScore >= 80
      ? 'Sangat Sehat'
      : financialHealthScore >= 60
      ? 'Cukup Baik'
      : 'Perlu Diperhatikan';

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as FinanceState;
        if (parsed && parsed.wallets && parsed.transactions) {
          importBackup(parsed);
          setNotice('Data backup berhasil dipulihkan!');
        } else {
          setNotice('Format file backup tidak valid.');
        }
      } catch {
        setNotice('Gagal membaca file backup JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5 pb-24">
      <header className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">Profil & Pengaturan</h1>
      </header>

      {/* User Header */}
      <section className="flex items-center gap-4 p-4 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white text-lg font-extrabold flex items-center justify-center shrink-0">
          {state.profile.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          {editingName ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (nameInput.trim()) updateProfile({ name: nameInput.trim() });
                  setEditingName(false);
                }}
                className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold"
              >
                OK
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              className="text-left"
            >
              <p className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                {state.profile.name}
              </p>
              <p className="text-xs text-slate-400">Ketuk untuk ubah nama</p>
            </button>
          )}
        </div>
      </section>

      {/* Financial Health Card */}
      <section className="p-5 rounded-3xl bg-gradient-to-br from-blue-700 to-blue-600 text-white shadow-lg flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-blue-100 font-medium">Skor Kesehatan Finansial</p>
          <p className="text-xl font-extrabold mt-0.5">{healthLabel}</p>
          <p className="text-xs text-blue-100 mt-1 leading-relaxed">
            Dihitung otomatis dari rasio tabungan & pemakaian anggaranmu bulan ini.
          </p>
        </div>
        <HealthGauge score={financialHealthScore} />
      </section>

      {syncError && (
        <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-semibold">
          Error Sinkronisasi Supabase: {syncError}
        </div>
      )}

      {notice && (
        <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-xs font-semibold text-center">
          {notice}
        </div>
      )}

      {/* Preferences & Data */}
      <section className="rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 divide-y divide-slate-100 dark:divide-slate-700/60 overflow-hidden">
        <button
          type="button"
          onClick={toggleDarkMode}
          className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-semibold text-slate-800 dark:text-slate-200"
        >
          <span className="flex items-center gap-3">
            {state.profile.darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-blue-600" />}
            Mode Gelap (Dark Mode)
          </span>
          <span className="text-xs text-slate-400">{state.profile.darkMode ? 'Aktif' : 'Nonaktif'}</span>
        </button>

        <button
          type="button"
          onClick={toggleHideBalance}
          className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-semibold text-slate-800 dark:text-slate-200"
        >
          <span className="flex items-center gap-3">
            <EyeOff className="w-4 h-4 text-blue-600" />
            Sembunyikan Nominal Saldo
          </span>
          <span className="text-xs text-slate-400">{state.profile.hideBalance ? 'Ya' : 'Tidak'}</span>
        </button>

        <button
          type="button"
          onClick={() => exportTransactionsToCsv(state.transactions, state.wallets)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-semibold text-slate-800 dark:text-slate-200"
        >
          <span className="flex items-center gap-3">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Export Transaksi ke Excel (CSV)
          </span>
        </button>

        <button
          type="button"
          onClick={() => exportBackupJson(state)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-semibold text-slate-800 dark:text-slate-200"
        >
          <span className="flex items-center gap-3">
            <Download className="w-4 h-4 text-blue-600" />
            Backup Semua Data (JSON)
          </span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-semibold text-slate-800 dark:text-slate-200"
        >
          <span className="flex items-center gap-3">
            <Upload className="w-4 h-4 text-sky-600" />
            Restore Data dari Backup (JSON)
          </span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleImportFile}
          className="hidden"
        />

        <div className="px-4 py-3.5 flex items-center justify-between gap-2">
          <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
            <Cloud className="w-4 h-4 text-indigo-500" />
            Penyimpanan Data
          </span>
          <span className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-[11px] font-bold">
            {user
              ? syncStatus === 'syncing'
                ? 'Menyinkronkan...'
                : syncStatus === 'error'
                ? 'Gagal Sync'
                : `Cloud (${user.email})`
              : 'Mode Lokal'}
          </span>
        </div>
      </section>

      {/* Reset Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            resetToDemo();
            setNotice('Data contoh berhasil dimuat ulang.');
          }}
          className="py-3 px-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Muat Data Contoh
        </button>
        <button
          type="button"
          onClick={() => {
            resetToEmpty();
            setNotice('Semua data berhasil dikosongkan.');
          }}
          className="py-3 px-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-xs font-bold text-rose-600 dark:text-rose-400"
        >
          Mulai Dari Kosong
        </button>
      </div>

      {/* Log Out Button */}
      <button
        type="button"
        onClick={() => signOut()}
        className="w-full py-3.5 px-4 rounded-2xl bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-sm font-bold flex items-center justify-center gap-2 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
      >
        <LogOut className="w-4 h-4" />
        {user ? 'Keluar dari Akun (Log Out)' : 'Keluar ke Halaman Login'}
      </button>
    </div>
  );
};
