import React, { useMemo, useState } from 'react';
import { Edit3, Lightbulb } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { DonutChart } from '../components/Charts';
import { EXPENSE_CATEGORIES, getCategoryColor } from '../data/seedData';
import { formatCompactRp, formatInputRupiah, formatRp, parseInputRupiah } from '../utils/format';

export const BudgetPage: React.FC = () => {
  const { state, monthlyExpense, updateProfile, setCategoryBudget } = useFinance();
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState(
    formatInputRupiah(String(state.profile.monthlyBudget))
  );
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [catInput, setCatInput] = useState('');

  const hide = state.profile.hideBalance;
  const totalBudget = state.profile.monthlyBudget;
  const remaining = Math.max(0, totalBudget - monthlyExpense);
  const usedPct = totalBudget > 0 ? Math.min(100, Math.round((monthlyExpense / totalBudget) * 100)) : 0;

  const categorySpendMap = useMemo(() => {
    const now = new Date();
    const curM = now.getMonth();
    const curY = now.getFullYear();
    const map = new Map<string, number>();

    state.transactions.forEach((tx) => {
      if (tx.type !== 'expense') return;
      const d = new Date(tx.date);
      if (d.getMonth() === curM && d.getFullYear() === curY) {
        map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount);
      }
    });
    return map;
  }, [state.transactions]);

  const donutSlices = useMemo(() => {
    return Array.from(categorySpendMap.entries())
      .map(([label, value]) => ({
        label,
        value,
        color: getCategoryColor(label),
      }))
      .sort((a, b) => b.value - a.value);
  }, [categorySpendMap]);

  const handleSaveMonthlyBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInputRupiah(budgetInput);
    if (val > 0) updateProfile({ monthlyBudget: val });
    setEditingBudget(false);
  };

  const handleSaveCatBudget = (cat: string) => {
    const val = parseInputRupiah(catInput);
    if (val > 0) setCategoryBudget(cat, val);
    setEditingCat(null);
  };

  return (
    <div className="space-y-5 pb-24">
      <header className="pt-1">
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">Anggaran Bulanan</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Batasi pengeluaran agar tabungan tetap aman
        </p>
      </header>

      {/* Main Budget Card */}
      <section className="p-5 rounded-3xl bg-gradient-to-br from-blue-700 to-blue-600 text-white shadow-xl shadow-blue-600/20">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-blue-100">Batas Anggaran Bulan Ini</span>
          <button
            type="button"
            onClick={() => {
              setBudgetInput(formatInputRupiah(String(totalBudget)));
              setEditingBudget((v) => !v);
            }}
            className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1"
          >
            <Edit3 className="w-3 h-3" /> Ubah
          </button>
        </div>

        {editingBudget ? (
          <form onSubmit={handleSaveMonthlyBudget} className="mt-2 flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              value={budgetInput}
              onChange={(e) => setBudgetInput(formatInputRupiah(e.target.value))}
              className="flex-1 px-3 py-2 rounded-xl bg-white/20 text-white placeholder-blue-200 font-bold text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-white text-blue-700 font-bold text-xs"
            >
              Simpan
            </button>
          </form>
        ) : (
          <p className="text-2xl font-extrabold mt-1">{formatRp(totalBudget, hide)}</p>
        )}

        <div className="mt-4 h-3 rounded-full bg-white/20 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              usedPct >= 90 ? 'bg-amber-300' : 'bg-white'
            }`}
            style={{ width: `${usedPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs mt-2.5 text-blue-100">
          <span>Terpakai: <strong className="text-white">{formatRp(monthlyExpense, hide)}</strong></span>
          <span>Sisa: <strong className="text-white">{formatRp(remaining, hide)}</strong></span>
        </div>
      </section>

      {/* Donut Breakdown */}
      <section className="p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
          Distribusi Pengeluaran
        </h2>

        <div className="flex items-center gap-5">
          <DonutChart
            slices={donutSlices}
            centerLabel="terpakai"
            centerValue={hide ? '••••' : formatCompactRp(monthlyExpense)}
          />
          <div className="flex-1 space-y-2 min-w-0">
            {donutSlices.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada pengeluaran bulan ini.</p>
            ) : (
              donutSlices.slice(0, 5).map((s) => {
                const pct = monthlyExpense > 0 ? Math.round((s.value / monthlyExpense) * 100) : 0;
                return (
                  <div key={s.label} className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="text-slate-600 dark:text-slate-300 truncate">{s.label}</span>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">{pct}%</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Category Budgets */}
      <section>
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
          Batas Per Kategori
        </h2>
        <div className="space-y-2.5">
          {EXPENSE_CATEGORIES.slice(0, 5).map((cat) => {
            const limitObj = state.categoryBudgets.find((b) => b.category === cat.name);
            const limit = limitObj?.limit ?? 1000000;
            const spent = categorySpendMap.get(cat.name) ?? 0;
            const pct = Math.min(100, Math.round((spent / limit) * 100));
            const over = spent > limit;

            return (
              <div
                key={cat.name}
                className="p-4 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{cat.name}</span>
                  {editingCat === cat.name ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={catInput}
                        onChange={(e) => setCatInput(formatInputRupiah(e.target.value))}
                        className="w-24 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-xs font-bold text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveCatBudget(cat.name)}
                        className="px-2 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-bold"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCat(cat.name);
                        setCatInput(formatInputRupiah(String(limit)));
                      }}
                      className="text-xs text-slate-500 hover:text-blue-600"
                    >
                      {formatRp(spent, hide)} / <strong className="text-slate-800 dark:text-slate-200">{formatCompactRp(limit)}</strong>
                    </button>
                  )}
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${over ? 'bg-rose-500' : ''}`}
                    style={{ width: `${pct}%`, backgroundColor: over ? undefined : cat.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tip Card */}
      <section className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
          <Lightbulb className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-blue-900 dark:text-sky-300">Tips Keuangan</p>
          <p className="text-xs text-blue-800/80 dark:text-slate-300 mt-0.5 leading-relaxed">
            {usedPct <= 70
              ? `Keren! Pemakaian anggaranmu baru ${usedPct}%. Pertahankan di bawah 70% supaya sisa dananya bisa masuk ke target tabungan.`
              : `Pengeluaranmu sudah mencapai ${usedPct}% dari batas anggaran. Coba kurangi belanja non-prioritas minggu ini.`}
          </p>
        </div>
      </section>
    </div>
  );
};
