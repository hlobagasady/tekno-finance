import React, { useState } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/seedData';
import { Transaction, TransactionType } from '../types/finance';
import { formatInputRupiah, parseInputRupiah } from '../utils/format';

interface TransactionModalProps {
  open: boolean;
  initialType?: TransactionType;
  editingTx?: Transaction | null;
  onClose: () => void;
}

const QUICK_AMOUNTS = [25000, 50000, 100000, 250000, 500000];

export const TransactionModal: React.FC<TransactionModalProps> = ({
  open,
  initialType = 'expense',
  editingTx = null,
  onClose,
}) => {
  const { state, addTransaction, updateTransaction } = useFinance();

  const [type, setType] = useState<TransactionType>(editingTx?.type ?? initialType);
  const [amountText, setAmountText] = useState<string>(
    editingTx ? formatInputRupiah(String(editingTx.amount)) : ''
  );
  const [title, setTitle] = useState<string>(editingTx?.title ?? '');
  const [category, setCategory] = useState<string>(
    editingTx?.category ?? (initialType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0].name)
  );
  const [walletId, setWalletId] = useState<string>(
    editingTx?.walletId ?? state.wallets[0]?.id ?? ''
  );
  const [toWalletId, setToWalletId] = useState<string>(
    editingTx?.toWalletId ?? state.wallets[1]?.id ?? state.wallets[0]?.id ?? ''
  );
  const [date, setDate] = useState<string>(
    editingTx ? editingTx.date.slice(0, 16) : new Date().toISOString().slice(0, 16)
  );
  const [note, setNote] = useState<string>(editingTx?.note ?? '');

  if (!open) return null;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    if (nextType === 'income') setCategory(INCOME_CATEGORIES[0]);
    if (nextType === 'expense') setCategory(EXPENSE_CATEGORIES[0].name);
    if (nextType === 'transfer') setCategory('Transfer Dompet');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInputRupiah(amountText);
    if (amount <= 0 || !walletId) return;

    const finalTitle =
      title.trim() ||
      (type === 'transfer' ? 'Transfer Antar Dompet' : category);

    const payload = {
      type,
      amount,
      title: finalTitle,
      category: type === 'transfer' ? 'Transfer' : category,
      walletId,
      toWalletId: type === 'transfer' ? toWalletId : undefined,
      date: new Date(date).toISOString(),
      note: note.trim() || undefined,
    };

    if (editingTx) {
      updateTransaction({ ...payload, id: editingTx.id });
    } else {
      addTransaction(payload);
    }
    onClose();
  };

  const categories =
    type === 'income'
      ? [...INCOME_CATEGORIES]
      : EXPENSE_CATEGORIES.map((c) => c.name);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {editingTx ? 'Edit Transaksi' : 'Catat Transaksi'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Type Switcher */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 mb-4">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              type === 'expense'
                ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" /> Keluar
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              type === 'income'
                ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" /> Masuk
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('transfer')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              type === 'transfer'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-sky-400 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" /> Transfer
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">
              Nominal (Rupiah)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                required
                placeholder="0"
                value={amountText}
                onChange={(e) => setAmountText(formatInputRupiah(e.target.value))}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-2xl font-extrabold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar mt-2">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmountText(formatInputRupiah(String(val)))}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-xs font-semibold whitespace-nowrap hover:bg-blue-100"
                >
                  +{val / 1000}rb
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">
              Judul / Keterangan Singkat
            </label>
            <input
              type="text"
              placeholder={type === 'income' ? 'Misal: Gaji, Bonus, Jualan' : 'Misal: Kopi, Bensin, Belanja'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Category (if not transfer) */}
          {type !== 'transfer' && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Kategori</label>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      category === cat
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Wallet(s) */}
          <div className={type === 'transfer' ? 'grid grid-cols-2 gap-3' : ''}>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                {type === 'transfer' ? 'Dari Dompet' : 'Dompet / Sumber Dana'}
              </label>
              <select
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {state.wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            {type === 'transfer' && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Ke Dompet</label>
                <select
                  value={toWalletId}
                  onChange={(e) => setToWalletId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {state.wallets
                    .filter((w) => w.id !== walletId)
                    .map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>

          {/* Date & Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Tanggal & Jam</label>
              <input
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Catatan (Opsional)</label>
              <input
                type="text"
                placeholder="Catatan tambahan..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 active:scale-[0.99] transition-all"
          >
            {editingTx ? 'Simpan Perubahan' : 'Simpan Transaksi'}
          </button>
        </form>
      </div>
    </div>
  );
};
