import React, { useState } from 'react';
import { ArrowLeft, Plus, TrendingUp, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { AreaChart } from '../components/Charts';
import { InvestmentCategory } from '../types/finance';
import { formatInputRupiah, formatRp, parseInputRupiah } from '../utils/format';

export const InvestmentsPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { state, totalInvestmentValue, addInvestment, deleteInvestment } = useFinance();
  const [range, setRange] = useState<'1B' | '3B' | '6B' | '1T' | 'Semua'>('6B');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InvestmentCategory>('Reksa Dana');
  const [valText, setValText] = useState('');

  const hide = state.profile.hideBalance;

  const base = Math.max(1000000, totalInvestmentValue);
  const seriesMap: Record<typeof range, { labels: string[]; points: number[] }> = {
    '1B': {
      labels: ['Mg 1', 'Mg 2', 'Mg 3', 'Mg 4'],
      points: [base * 0.96, base * 0.98, base * 0.97, base],
    },
    '3B': {
      labels: ['Okt', 'Nov', 'Des'],
      points: [base * 0.9, base * 0.95, base],
    },
    '6B': {
      labels: ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
      points: [base * 0.82, base * 0.86, base * 0.88, base * 0.93, base * 0.96, base],
    },
    '1T': {
      labels: ['Q1', 'Q2', 'Q3', 'Q4'],
      points: [base * 0.75, base * 0.83, base * 0.92, base],
    },
    Semua: {
      labels: ['2024', '2025', '2026'],
      points: [base * 0.6, base * 0.82, base],
    },
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInputRupiah(valText);
    if (!name.trim() || val <= 0) return;
    addInvestment({
      name: name.trim(),
      category,
      currentValue: val,
      investedAmount: Math.round(val * 0.92),
      changePercent: 8.7,
    });
    setName('');
    setValText('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-5 pb-24">
      <header className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">Portofolio Aset</h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center"
        >
          <Plus className="w-4 h-4" />
        </button>
      </header>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="p-4 rounded-3xl bg-white dark:bg-slate-800 border border-blue-200 dark:border-slate-700 space-y-2.5"
        >
          <input
            type="text"
            required
            placeholder="Nama aset (mis: Bibit RDPU, Emas Antam)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as InvestmentCategory)}
              className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            >
              <option value="Reksa Dana">Reksa Dana</option>
              <option value="Saham">Saham</option>
              <option value="Emas">Emas</option>
              <option value="Deposito">Deposito</option>
              <option value="Kripto">Kripto</option>
              <option value="Lainnya">Lainnya</option>
            </select>
            <input
              type="text"
              inputMode="numeric"
              required
              placeholder="Nilai saat ini (Rp)"
              value={valText}
              onChange={(e) => setValText(formatInputRupiah(e.target.value))}
              className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
          >
            Tambah Aset
          </button>
        </form>
      )}

      {/* Portfolio Chart Card */}
      <section className="p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70">
        <p className="text-xs font-medium text-slate-500">Total Nilai Investasi</p>
        <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
          {formatRp(totalInvestmentValue, hide)}
        </p>
        <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
          <TrendingUp className="w-3.5 h-3.5" /> +10.8% estimasi pertumbuhan
        </p>

        <div className="mt-4">
          <AreaChart
            points={seriesMap[range].points}
            labels={seriesMap[range].labels}
            hide={hide}
          />
        </div>

        <div className="flex justify-between gap-1 mt-3 pt-2 border-t border-slate-100 dark:border-slate-700">
          {(['1B', '3B', '6B', '1T', 'Semua'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                range === r
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </section>

      {/* Portfolio List */}
      <section>
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">Daftar Aset Kamu</h2>
        <div className="space-y-2.5">
          {state.investments.length === 0 ? (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 text-center text-xs text-slate-400">
              Belum ada aset tercatat. Klik tombol <strong>+</strong> di atas untuk menambah.
            </div>
          ) : (
            state.investments.map((inv) => (
              <div
                key={inv.id}
                className="p-4 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {inv.name}
                  </p>
                  <p className="text-xs text-slate-400">{inv.category}</p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {formatRp(inv.currentValue, hide)}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      +{inv.changePercent}%
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteInvestment(inv.id)}
                    className="p-1.5 text-slate-300 hover:text-rose-500"
                    aria-label="Hapus aset"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
