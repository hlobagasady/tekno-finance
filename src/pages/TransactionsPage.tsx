import React, { useMemo, useState } from 'react';
import { ArrowLeft, Download, Search, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { AppTab, Transaction, TransactionType } from '../types/finance';
import { exportTransactionsToCsv, formatDateGroup, formatRp, formatTime } from '../utils/format';
import { CategoryIcon } from '../components/CategoryIcon';

interface TransactionsPageProps {
  onBack: () => void;
  onEditTx: (tx: Transaction) => void;
  onNavigate?: (tab: AppTab) => void;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({ onBack, onEditTx }) => {
  const { state, deleteTransaction } = useFinance();
  const [filter, setFilter] = useState<'all' | TransactionType>('all');
  const [query, setQuery] = useState('');

  const hide = state.profile.hideBalance;

  const filtered = useMemo(() => {
    return state.transactions.filter((tx) => {
      if (filter !== 'all' && tx.type !== filter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          tx.title.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.transactions, filter, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    filtered.forEach((tx) => {
      const label = formatDateGroup(tx.date);
      const list = map.get(label) ?? [];
      list.push(tx);
      map.set(label, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="space-y-4 pb-24">
      <header className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">Riwayat Transaksi</h1>
        </div>
        <button
          type="button"
          onClick={() => exportTransactionsToCsv(state.transactions, state.wallets)}
          className="px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-xs font-bold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> CSV
        </button>
      </header>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Cari judul atau kategori..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2">
        {(
          [
            { id: 'all', label: 'Semua' },
            { id: 'income', label: 'Pemasukan' },
            { id: 'expense', label: 'Pengeluaran' },
            { id: 'transfer', label: 'Transfer' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === tab.id
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grouped list */}
      {grouped.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-800 text-center text-xs text-slate-400">
          Tidak ada transaksi yang cocok.
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([dateLabel, items]) => (
            <div key={dateLabel}>
              <p className="text-xs font-bold text-slate-400 mb-2 px-1">{dateLabel}</p>
              <div className="rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 divide-y divide-slate-100 dark:divide-slate-700/60 overflow-hidden">
                {items.map((tx) => {
                  const isIncome = tx.type === 'income';
                  const isTransfer = tx.type === 'transfer';
                  return (
                    <div key={tx.id} className="px-4 py-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onEditTx(tx)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left"
                      >
                        <div
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                            isIncome
                              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                              : isTransfer
                              ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-sky-400'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <CategoryIcon category={tx.category} type={tx.type} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {tx.title}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {tx.category} • {formatTime(tx.date)}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-sm font-bold ${
                            isIncome
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : isTransfer
                              ? 'text-blue-600 dark:text-sky-400'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {isIncome ? '+' : isTransfer ? '' : '-'}
                          {formatRp(tx.amount, hide)}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteTransaction(tx.id)}
                          aria-label="Hapus transaksi"
                          className="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
