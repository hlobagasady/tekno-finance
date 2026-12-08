import React, { useState } from 'react';
import { ArrowRight, Sparkles, ShieldCheck, Wallet } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export const OnboardingPage: React.FC = () => {
  const { completeOnboarding } = useFinance();
  const [name, setName] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-sky-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col justify-between p-6 max-w-md mx-auto">
      {/* Top Brand */}
      <div className="flex items-center gap-2.5 pt-2">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow-md shadow-blue-600/25">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <div>
          <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            YukAtur<span className="text-blue-600 dark:text-sky-400">Duit</span>
          </span>
          <p className="text-[11px] text-slate-500 -mt-0.5">Asisten Keuangan Pribadi</p>
        </div>
      </div>

      {/* Hero Illustration + Copy */}
      <div className="my-auto py-6">
        <div className="relative mx-auto w-full max-w-[280px] h-56 rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-sky-500 p-5 shadow-xl shadow-blue-600/20 overflow-hidden flex flex-col justify-between mb-7">
          <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/10" />
          <div className="absolute -left-6 -bottom-10 w-32 h-32 rounded-full bg-sky-300/20" />

          <div className="relative flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full bg-white/20 text-white text-[11px] font-semibold backdrop-blur-xs">
              100% Rupiah (Rp)
            </span>
            <ShieldCheck className="w-5 h-5 text-sky-200" />
          </div>

          <div className="relative space-y-2">
            <div className="p-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
              <p className="text-[11px] text-blue-100">Total Saldo Terpantau</p>
              <p className="text-xl font-extrabold text-white mt-0.5">Rp 16.950.000</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 rounded-xl bg-white/10 text-white">
                <p className="text-[10px] text-blue-100">Anggaran Aman</p>
                <p className="text-xs font-bold">72% Tersisa</p>
              </div>
              <div className="p-2 rounded-xl bg-white/10 text-white">
                <p className="text-[10px] text-blue-100">Target Tabungan</p>
                <p className="text-xs font-bold">3 Aktif</p>
              </div>
            </div>
          </div>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
          Kelola Duitmu,{' '}
          <span className="text-blue-600 dark:text-sky-400">Tanpa Ribet.</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
          Catat pemasukan & pengeluaran dalam hitungan detik, pantau anggaran bulanan, dan wujudkan target tabunganmu.
        </p>

        <div className="mt-5">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Nama Panggilan Kamu (Opsional)
          </label>
          <input
            type="text"
            placeholder="Misal: Bagas, Rina, Budi..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
          />
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="space-y-2.5 pb-2">
        <button
          type="button"
          onClick={() => completeOnboarding('demo', name)}
          className="w-full py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
        >
          <Sparkles className="w-4 h-4" />
          Coba dengan Data Contoh
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => completeOnboarding('fresh', name)}
          className="w-full py-3 px-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          Mulai dari Kosong (Rp 0)
        </button>
      </div>
    </div>
  );
};
