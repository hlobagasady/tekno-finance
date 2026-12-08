import React, { useState } from 'react';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { Goal } from '../types/finance';
import { GoalIcon } from '../components/CategoryIcon';
import { formatInputRupiah, formatRp, parseInputRupiah } from '../utils/format';

const SUGGESTED_GOALS: Omit<Goal, 'id' | 'currentAmount'>[] = [
  { title: 'Dana Pendidikan / Kursus', targetAmount: 10000000, icon: 'sparkles', color: '#0B57D0' },
  { title: 'DP Rumah Pertama', targetAmount: 75000000, icon: 'home', color: '#0284C7' },
  { title: 'Kendaraan Bebas Cicilan', targetAmount: 25000000, icon: 'car', color: '#4F46E5' },
];

export const GoalsPage: React.FC = () => {
  const { state, addGoal, depositToGoal, deleteGoal } = useFinance();
  const [tab, setTab] = useState<'my' | 'suggested'>('my');
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [targetText, setTargetText] = useState('');
  const [icon, setIcon] = useState<Goal['icon']>('shield');

  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositText, setDepositText] = useState('');
  const [depositWalletId, setDepositWalletId] = useState(state.wallets[0]?.id ?? '');

  const hide = state.profile.hideBalance;

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const targetAmount = parseInputRupiah(targetText);
    if (!title.trim() || targetAmount <= 0) return;

    addGoal({
      title: title.trim(),
      targetAmount,
      currentAmount: 0,
      icon,
      color: '#0B57D0',
    });
    setTitle('');
    setTargetText('');
    setShowNew(false);
    setTab('my');
  };

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoalId || !depositWalletId) return;
    const amount = parseInputRupiah(depositText);
    if (amount <= 0) return;
    depositToGoal(depositGoalId, amount, depositWalletId);
    setDepositGoalId(null);
    setDepositText('');
  };

  return (
    <div className="space-y-5 pb-24">
      <header className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">Target Keuangan</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Wujudkan impian finansial satu langkah demi satu langkah
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25"
          aria-label="Tambah Target Baru"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      {/* Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-800 via-blue-600 to-sky-500 p-5 text-white shadow-lg">
        <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/10" />
        <p className="text-xs font-semibold text-blue-100">Bangun Masa Depanmu</p>
        <h2 className="text-lg font-extrabold mt-0.5">
          {state.goals.length} Target Tabungan Aktif
        </h2>
        <p className="text-xs text-blue-100 mt-1">
          Sisihkan sedikit setiap gajian—konsistensi lebih penting dari nominal besar.
        </p>
      </section>

      {/* Create Form */}
      {showNew && (
        <form
          onSubmit={handleCreateGoal}
          className="p-4 rounded-3xl bg-white dark:bg-slate-800 border border-blue-200 dark:border-slate-700 space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Buat Target Baru</h3>
          <input
            type="text"
            required
            placeholder="Nama target (mis: Dana Darurat)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              inputMode="numeric"
              required
              placeholder="Target (Rp)"
              value={targetText}
              onChange={(e) => setTargetText(formatInputRupiah(e.target.value))}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            />
            <select
              value={icon}
              onChange={(e) => setIcon(e.target.value as Goal['icon'])}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            >
              <option value="shield">Dana Darurat</option>
              <option value="plane">Liburan</option>
              <option value="laptop">Gadget</option>
              <option value="home">Rumah</option>
              <option value="car">Kendaraan</option>
              <option value="sparkles">Lainnya</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
          >
            Simpan Target
          </button>
        </form>
      )}

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
        <button
          type="button"
          onClick={() => setTab('my')}
          className={`py-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'my' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500'
          }`}
        >
          Target Saya
        </button>
        <button
          type="button"
          onClick={() => setTab('suggested')}
          className={`py-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'suggested' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500'
          }`}
        >
          Saran Target
        </button>
      </div>

      {tab === 'my' ? (
        <div className="space-y-3">
          {state.goals.length === 0 ? (
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-800 text-center text-xs text-slate-400">
              Belum ada target. Klik tombol <strong>+</strong> di atas untuk membuat target pertamamu!
            </div>
          ) : (
            state.goals.map((g) => {
              const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
              const isDepositing = depositGoalId === g.id;

              return (
                <div
                  key={g.id}
                  className="p-4 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: g.color }}
                      >
                        <GoalIcon icon={g.icon} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {g.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatRp(g.currentAmount, hide)} / {formatRp(g.targetAmount, hide)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setDepositGoalId(isDepositing ? null : g.id)}
                        className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-xs font-bold"
                      >
                        + Nabung
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteGoal(g.id)}
                        className="p-1.5 text-slate-300 hover:text-rose-500"
                        aria-label="Hapus Target"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-blue-600 dark:text-sky-400 w-9 text-right">
                      {pct}%
                    </span>
                  </div>

                  {isDepositing && (
                    <form onSubmit={handleDeposit} className="pt-2 border-t border-slate-100 dark:border-slate-700 flex gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        placeholder="Nominal setor (Rp)"
                        value={depositText}
                        onChange={(e) => setDepositText(formatInputRupiah(e.target.value))}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                      />
                      <select
                        value={depositWalletId}
                        onChange={(e) => setDepositWalletId(e.target.value)}
                        className="px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                      >
                        {state.wallets.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                      >
                        Setor
                      </button>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {SUGGESTED_GOALS.map((sg) => (
            <div
              key={sg.title}
              className="p-4 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center text-white"
                  style={{ backgroundColor: sg.color }}
                >
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{sg.title}</p>
                  <p className="text-xs text-slate-500">Target {formatRp(sg.targetAmount)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  addGoal({ ...sg, currentAmount: 0 });
                  setTab('my');
                }}
                className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Pakai
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
