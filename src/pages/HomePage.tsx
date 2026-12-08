import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  TrendingUp,
  Plus,
  ChevronRight,
  Moon,
  Sun,
  Wallet as WalletIcon,
  Landmark,
  Smartphone,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { AppTab, Transaction, TransactionType } from '../types/finance';
import { formatCompactRp, formatDateGroup, formatRp, formatTime } from '../utils/format';
import { CategoryIcon } from '../components/CategoryIcon';

interface HomePageProps {
  onNavigate: (tab: AppTab) => void;
  onOpenTxModal: (type?: TransactionType, editing?: Transaction | null) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenTxModal }) => {
  const {
    state,
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    toggleHideBalance,
    toggleDarkMode,
    addWallet,
  } = useFinance();

  const [showAddWallet, setShowAddWallet] = useState(false);
  const [walletName, setWalletName] = useState('');
  const [walletType, setWalletType] = useState<'bank' | 'ewallet' | 'cash'>('bank');
  const [walletBalance, setWalletBalance] = useState('');

  const hide = state.profile.hideBalance;
  const recentTx = state.transactions.slice(0, 5);
  const firstName = state.profile.name.split(' ')[0] || 'Teman';

  const hour = new Date().getHours();
  const greeting =
    hour < 11 ? 'Selamat Pagi' : hour < 15 ? 'Selamat Siang' : hour < 19 ? 'Selamat Sore' : 'Selamat Malam';

  const handleAddWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletName.trim()) return;
    const balanceNum = Number(walletBalance.replace(/\D/g, '')) || 0;
    addWallet({
      name: walletName.trim(),
      type: walletType,
      balance: balanceNum,
      color: walletType === 'bank' ? '#0B57D0' : walletType === 'ewallet' ? '#0284C7' : '#1E40AF',
    });
    setWalletName('');
    setWalletBalance('');
    setShowAddWallet(false);
  };

  return (
    <div className="space-y-5 pb-24">
      {/* Header */}
      <header className="flex items-center justify-between pt-1">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{greeting},</p>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {firstName} 👋
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Ganti Tema"
            className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-xs"
          >
            {state.profile.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white font-bold text-sm flex items-center justify-center shadow-md shadow-blue-600/20"
            title="Profil & Kesehatan Finansial"
          >
            {firstName.slice(0, 2).toUpperCase()}
          </button>
        </div>
      </header>

      {/* Main Balance Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 p-5 text-white shadow-xl shadow-blue-600/25">
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10" />
        <div className="absolute -left-8 -bottom-12 w-32 h-32 rounded-full bg-sky-300/15" />

        <div className="relative flex items-center justify-between">
          <span className="text-xs font-medium text-blue-100">Total Saldo Semua Dompet</span>
          <button
            type="button"
            onClick={toggleHideBalance}
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors"
            aria-label="Sensor Saldo"
          >
            {hide ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <p className="relative text-3xl font-extrabold tracking-tight mt-1.5">
          {formatRp(totalBalance, hide)}
        </p>

        <div className="relative grid grid-cols-2 gap-2.5 mt-5">
          <div className="rounded-2xl bg-white/15 backdrop-blur-xs px-3 py-2.5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-400/25 flex items-center justify-center shrink-0">
              <ArrowDownLeft className="w-4 h-4 text-emerald-200" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-blue-100">Masuk Bulan Ini</p>
              <p className="text-xs font-bold truncate">
                {hide ? '••••••' : formatCompactRp(monthlyIncome)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/15 backdrop-blur-xs px-3 py-2.5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-400/25 flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-4 h-4 text-rose-200" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-blue-100">Keluar Bulan Ini</p>
              <p className="text-xs font-bold truncate">
                {hide ? '••••••' : formatCompactRp(monthlyExpense)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => onOpenTxModal('expense')}
          className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 shadow-xs active:scale-95 transition-transform"
        >
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <ArrowUpRight className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">Catat Keluar</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenTxModal('income')}
          className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 shadow-xs active:scale-95 transition-transform"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">Pemasukan</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenTxModal('transfer')}
          className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 shadow-xs active:scale-95 transition-transform"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-sky-400 flex items-center justify-center">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">Transfer</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('investments')}
          className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 shadow-xs active:scale-95 transition-transform"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">Investasi</span>
        </button>
      </section>

      {/* Wallets Carousel */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Dompet & Rekening</h2>
          <button
            type="button"
            onClick={() => setShowAddWallet((v) => !v)}
            className="text-xs font-semibold text-blue-600 dark:text-sky-400 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah
          </button>
        </div>

        {showAddWallet && (
          <form
            onSubmit={handleAddWallet}
            className="mb-3 p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-blue-200 dark:border-slate-700 space-y-2.5"
          >
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Nama dompet (mis: Mandiri)"
                value={walletName}
                onChange={(e) => setWalletName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
              <select
                value={walletType}
                onChange={(e) => setWalletType(e.target.value as 'bank' | 'ewallet' | 'cash')}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              >
                <option value="bank">Bank</option>
                <option value="ewallet">E-Wallet</option>
                <option value="cash">Tunai</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Saldo awal (Rp)"
                value={walletBalance}
                onChange={(e) => setWalletBalance(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Simpan
              </button>
            </div>
          </form>
        )}

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {state.wallets.map((w) => (
            <div
              key={w.id}
              className="min-w-[155px] p-3.5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 shadow-xs shrink-0"
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white"
                  style={{ backgroundColor: w.color }}
                >
                  {w.type === 'bank' ? (
                    <Landmark className="w-4 h-4" />
                  ) : w.type === 'ewallet' ? (
                    <Smartphone className="w-4 h-4" />
                  ) : (
                    <WalletIcon className="w-4 h-4" />
                  )}
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {w.type === 'ewallet' ? 'E-Wallet' : w.type === 'bank' ? 'Bank' : 'Tunai'}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">{w.name}</p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                {formatRp(w.balance, hide)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Transactions */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Transaksi Terbaru</h2>
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="text-xs font-semibold text-blue-600 dark:text-sky-400 flex items-center gap-0.5"
          >
            Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 divide-y divide-slate-100 dark:divide-slate-700/60 overflow-hidden">
          {recentTx.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              Belum ada transaksi. Tekan tombol <strong>+</strong> di bawah untuk mulai mencatat!
            </div>
          ) : (
            recentTx.map((tx) => {
              const isIncome = tx.type === 'income';
              const isTransfer = tx.type === 'transfer';
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onOpenTxModal(tx.type, tx)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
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
                        {formatDateGroup(tx.date)}, {formatTime(tx.date)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-sm font-bold whitespace-nowrap ${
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
                </button>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
