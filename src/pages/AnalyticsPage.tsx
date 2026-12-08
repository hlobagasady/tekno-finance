import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { BarChart } from '../components/Charts';
import { CategoryIcon } from '../components/CategoryIcon';
import { getCategoryColor } from '../data/seedData';
import { formatRp } from '../utils/format';

export const AnalyticsPage: React.FC = () => {
  const { state, monthlyExpense } = useFinance();
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const hide = state.profile.hideBalance;

  const chartData = useMemo(() => {
    const expenses = state.transactions.filter((t) => t.type === 'expense');
    if (period === 'week') {
      const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
      const buckets = new Array(7).fill(0);
      const now = new Date();
      expenses.forEach((tx) => {
        const d = new Date(tx.date);
        const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
        if (diff <= 7 && diff >= 0) {
          const dayIdx = (d.getDay() + 6) % 7;
          buckets[dayIdx] += tx.amount;
        }
      });
      return days.map((label, i) => ({ label, value: buckets[i] }));
    }

    if (period === 'year') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const buckets = new Array(12).fill(0);
      const curYear = new Date().getFullYear();
      expenses.forEach((tx) => {
        const d = new Date(tx.date);
        if (d.getFullYear() === curYear) {
          buckets[d.getMonth()] += tx.amount;
        }
      });
      const currentM = new Date().getMonth();
      const start = Math.max(0, currentM - 5);
      return months.slice(start, currentM + 1).map((label, idx) => ({
        label,
        value: buckets[start + idx],
      }));
    }

    // Monthly breakdown by 4 weeks
    const now = new Date();
    const curM = now.getMonth();
    const curY = now.getFullYear();
    const weeks = [0, 0, 0, 0];
    expenses.forEach((tx) => {
      const d = new Date(tx.date);
      if (d.getMonth() === curM && d.getFullYear() === curY) {
        const wIdx = Math.min(3, Math.floor((d.getDate() - 1) / 7));
        weeks[wIdx] += tx.amount;
      }
    });
    return [
      { label: 'Mg 1', value: weeks[0] },
      { label: 'Mg 2', value: weeks[1] },
      { label: 'Mg 3', value: weeks[2] },
      { label: 'Mg 4', value: weeks[3] },
    ];
  }, [state.transactions, period]);

  const categoryTotals = useMemo(() => {
    const map = new Map<string, number>();
    let total = 0;
    state.transactions
      .filter((t) => t.type === 'expense')
      .forEach((tx) => {
        map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount);
        total += tx.amount;
      });

    return Array.from(map.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percent: total > 0 ? Math.round((amount / total) * 100) : 0,
        color: getCategoryColor(category),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [state.transactions]);

  const totalDisplayed = chartData.reduce((s, d) => s + d.value, 0) || monthlyExpense;

  return (
    <div className="space-y-5 pb-24">
      <header className="pt-1">
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">Analitik Pengeluaran</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Pantau pola belanja biar pengeluaran tetap terkendali
        </p>
      </header>

      {/* Period Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
        {(
          [
            { id: 'week', label: 'Mingguan' },
            { id: 'month', label: 'Bulanan' },
            { id: 'year', label: 'Tahunan' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPeriod(tab.id)}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              period === tab.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chart Card */}
      <section className="p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 shadow-xs">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Total Pengeluaran ({period === 'week' ? '7 Hari' : period === 'month' ? 'Bulan Ini' : 'Tahun Ini'})
        </p>
        <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
          {formatRp(totalDisplayed, hide)}
        </p>

        <div className="mt-2">
          <BarChart data={chartData} hide={hide} />
        </div>
      </section>

      {/* Top Categories */}
      <section>
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
          Kategori Pengeluaran Teratas
        </h2>
        <div className="rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 divide-y divide-slate-100 dark:divide-slate-700/60 overflow-hidden">
          {categoryTotals.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">Belum ada data pengeluaran.</div>
          ) : (
            categoryTotals.map((item) => (
              <div key={item.category} className="p-4 flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: item.color }}
                >
                  <CategoryIcon category={item.category} className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {item.category}
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {formatRp(item.amount, hide)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400 w-8 text-right">
                      {item.percent}%
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
