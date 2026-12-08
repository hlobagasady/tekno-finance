import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CategoryBudget,
  FinanceState,
  Goal,
  Investment,
  Transaction,
  UserProfile,
  Wallet,
} from '../types/finance';
import { EMPTY_FINANCE_STATE, SEED_FINANCE_STATE } from '../data/seedData';
import { loadFinanceState, saveFinanceState } from '../services/storage';
import {
  deleteCloudRecord,
  loadCloudFinanceState,
  syncCloudFinanceState,
} from '../services/supabaseSync';
import { useAuth } from './AuthContext';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface FinanceContextValue {
  state: FinanceState;
  syncStatus: SyncStatus;
  syncError: string | null;
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  totalInvestmentValue: number;
  financialHealthScore: number;
  completeOnboarding: (mode: 'demo' | 'fresh', name?: string) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  toggleHideBalance: () => void;
  toggleDarkMode: () => void;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: string) => void;
  addWallet: (wallet: Omit<Wallet, 'id'>) => void;
  updateWallet: (wallet: Wallet) => void;
  deleteWallet: (id: string) => void;
  setCategoryBudget: (category: string, limit: number) => void;
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  depositToGoal: (goalId: string, amount: number, walletId: string) => void;
  deleteGoal: (id: string) => void;
  addInvestment: (inv: Omit<Investment, 'id'>) => void;
  deleteInvestment: (id: string) => void;
  importBackup: (newState: FinanceState) => void;
  resetToDemo: () => void;
  resetToEmpty: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function applyTransactionToWallets(
  wallets: Wallet[],
  tx: Omit<Transaction, 'id'>,
  reverse = false
): Wallet[] {
  const factor = reverse ? -1 : 1;
  return wallets.map((w) => {
    if (tx.type === 'income' && w.id === tx.walletId) {
      return { ...w, balance: w.balance + tx.amount * factor };
    }
    if (tx.type === 'expense' && w.id === tx.walletId) {
      return { ...w, balance: w.balance - tx.amount * factor };
    }
    if (tx.type === 'transfer') {
      if (w.id === tx.walletId) {
        return { ...w, balance: w.balance - tx.amount * factor };
      }
      if (w.id === tx.toWalletId) {
        return { ...w, balance: w.balance + tx.amount * factor };
      }
    }
    return w;
  });
}

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [state, setState] = useState<FinanceState>(() => loadFinanceState());
  const [cloudReady, setCloudReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setState(loadFinanceState());
      setCloudReady(false);
      setSyncStatus('idle');
      setSyncError(null);
      return;
    }

    let active = true;
    setSyncStatus('syncing');
    setSyncError(null);
    loadCloudFinanceState(
      user.id,
      user.email,
      (user.user_metadata?.full_name as string | undefined) ?? undefined
    )
      .then((cloudState) => {
        if (active && cloudState) {
          setState(cloudState);
          setSyncStatus('synced');
        }
      })
      .catch((err: Error) => {
        if (active) {
          setSyncStatus('error');
          setSyncError(err.message);
        }
      })
      .finally(() => {
        if (active) setCloudReady(true);
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      saveFinanceState(state);
      return;
    }
    if (!cloudReady) return;
    localStorage.setItem('yukaturduit_dark', String(state.profile.darkMode));
    setSyncStatus('syncing');
    const timer = setTimeout(() => {
      syncCloudFinanceState(user.id, state)
        .then(() => {
          setSyncStatus('synced');
          setSyncError(null);
        })
        .catch((err: Error) => {
          setSyncStatus('error');
          setSyncError(err.message);
          console.error('Gagal sinkronisasi cloud:', err);
        });
    }, 200);
    return () => clearTimeout(timer);
  }, [state, user, cloudReady]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.profile.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.profile.darkMode]);

  const totalBalance = useMemo(
    () => state.wallets.reduce((sum, w) => sum + w.balance, 0),
    [state.wallets]
  );

  const { monthlyIncome, monthlyExpense } = useMemo(() => {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();

    return state.transactions.reduce(
      (acc, tx) => {
        const d = new Date(tx.date);
        if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
          if (tx.type === 'income') acc.monthlyIncome += tx.amount;
          if (tx.type === 'expense') acc.monthlyExpense += tx.amount;
        }
        return acc;
      },
      { monthlyIncome: 0, monthlyExpense: 0 }
    );
  }, [state.transactions]);

  const totalInvestmentValue = useMemo(
    () => state.investments.reduce((sum, i) => sum + i.currentValue, 0),
    [state.investments]
  );

  const financialHealthScore = useMemo(() => {
    let score = 60;
    if (monthlyIncome > 0) {
      const savingsRate = (monthlyIncome - monthlyExpense) / monthlyIncome;
      if (savingsRate >= 0.3) score += 25;
      else if (savingsRate >= 0.15) score += 18;
      else if (savingsRate > 0) score += 10;
      else score -= 15;
    }
    if (state.profile.monthlyBudget > 0) {
      const budgetRatio = monthlyExpense / state.profile.monthlyBudget;
      if (budgetRatio <= 0.7) score += 15;
      else if (budgetRatio <= 1) score += 8;
      else score -= 12;
    }
    if (state.goals.length > 0 || state.investments.length > 0) {
      score += 5;
    }
    return Math.max(15, Math.min(99, Math.round(score)));
  }, [monthlyIncome, monthlyExpense, state.profile.monthlyBudget, state.goals.length, state.investments.length]);

  const completeOnboarding = (mode: 'demo' | 'fresh', name?: string) => {
    if (mode === 'demo') {
      setState((prev) => ({
        ...SEED_FINANCE_STATE,
        profile: {
          ...SEED_FINANCE_STATE.profile,
          name: name?.trim() || prev.profile.name,
          onboarded: true,
        },
      }));
    } else {
      setState({
        ...EMPTY_FINANCE_STATE,
        profile: {
          ...EMPTY_FINANCE_STATE.profile,
          name: name?.trim() || 'Pengguna Baru',
          onboarded: true,
        },
      });
    }
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const toggleHideBalance = () => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, hideBalance: !prev.profile.hideBalance },
    }));
  };

  const toggleDarkMode = () => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, darkMode: !prev.profile.darkMode },
    }));
  };

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = { ...tx, id: makeId('tx') };
    setState((prev) => ({
      ...prev,
      wallets: applyTransactionToWallets(prev.wallets, tx, false),
      transactions: [newTx, ...prev.transactions].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    }));
  };

  const updateTransaction = (updated: Transaction) => {
    setState((prev) => {
      const oldTx = prev.transactions.find((t) => t.id === updated.id);
      if (!oldTx) return prev;
      const revertedWallets = applyTransactionToWallets(prev.wallets, oldTx, true);
      const nextWallets = applyTransactionToWallets(revertedWallets, updated, false);
      return {
        ...prev,
        wallets: nextWallets,
        transactions: prev.transactions
          .map((t) => (t.id === updated.id ? updated : t))
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      };
    });
  };

  const deleteTransaction = (id: string) => {
    setState((prev) => {
      const target = prev.transactions.find((t) => t.id === id);
      if (!target) return prev;
      return {
        ...prev,
        wallets: applyTransactionToWallets(prev.wallets, target, true),
        transactions: prev.transactions.filter((t) => t.id !== id),
      };
    });
    if (user) {
      deleteCloudRecord('transactions', id).catch((e: Error) => setSyncError(e.message));
    }
  };

  const addWallet = (wallet: Omit<Wallet, 'id'>) => {
    setState((prev) => ({
      ...prev,
      wallets: [...prev.wallets, { ...wallet, id: makeId('w') }],
    }));
  };

  const updateWallet = (wallet: Wallet) => {
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) => (w.id === wallet.id ? wallet : w)),
    }));
  };

  const deleteWallet = (id: string) => {
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.filter((w) => w.id !== id),
    }));
    if (user) {
      deleteCloudRecord('wallets', id).catch((e: Error) => setSyncError(e.message));
    }
  };

  const setCategoryBudget = (category: string, limit: number) => {
    setState((prev) => {
      const exists = prev.categoryBudgets.some((b) => b.category === category);
      const nextBudgets: CategoryBudget[] = exists
        ? prev.categoryBudgets.map((b) => (b.category === category ? { ...b, limit } : b))
        : [...prev.categoryBudgets, { category, limit }];
      return { ...prev, categoryBudgets: nextBudgets };
    });
  };

  const addGoal = (goal: Omit<Goal, 'id'>) => {
    setState((prev) => ({
      ...prev,
      goals: [...prev.goals, { ...goal, id: makeId('g') }],
    }));
  };

  const depositToGoal = (goalId: string, amount: number, walletId: string) => {
    setState((prev) => {
      const goal = prev.goals.find((g) => g.id === goalId);
      if (!goal || amount <= 0) return prev;

      const tx: Transaction = {
        id: makeId('tx'),
        walletId,
        type: 'expense',
        title: `Tabung: ${goal.title}`,
        category: 'Lainnya',
        amount,
        date: new Date().toISOString(),
        note: 'Setoran target tabungan',
      };

      return {
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g
        ),
        wallets: applyTransactionToWallets(prev.wallets, tx, false),
        transactions: [tx, ...prev.transactions],
      };
    });
  };

  const deleteGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
    }));
    if (user) {
      deleteCloudRecord('goals', id).catch((e: Error) => setSyncError(e.message));
    }
  };

  const addInvestment = (inv: Omit<Investment, 'id'>) => {
    setState((prev) => ({
      ...prev,
      investments: [...prev.investments, { ...inv, id: makeId('inv') }],
    }));
  };

  const deleteInvestment = (id: string) => {
    setState((prev) => ({
      ...prev,
      investments: prev.investments.filter((i) => i.id !== id),
    }));
    if (user) {
      deleteCloudRecord('investments', id).catch((e: Error) => setSyncError(e.message));
    }
  };

  const importBackup = (newState: FinanceState) => {
    setState({
      ...newState,
      profile: { ...newState.profile, onboarded: true },
    });
  };

  const resetToDemo = () => {
    const walletIdMap = new Map<string, string>();
    const clonedWallets = SEED_FINANCE_STATE.wallets.map((w) => {
      const newId = makeId('w');
      walletIdMap.set(w.id, newId);
      return { ...w, id: newId };
    });
    const clonedTransactions = SEED_FINANCE_STATE.transactions.map((t) => ({
      ...t,
      id: makeId('tx'),
      walletId: walletIdMap.get(t.walletId) ?? clonedWallets[0].id,
      toWalletId: t.toWalletId ? walletIdMap.get(t.toWalletId) : undefined,
    }));
    const clonedGoals = SEED_FINANCE_STATE.goals.map((g) => ({ ...g, id: makeId('g') }));
    const clonedInvestments = SEED_FINANCE_STATE.investments.map((i) => ({
      ...i,
      id: makeId('inv'),
    }));

    setState((prev) => ({
      ...SEED_FINANCE_STATE,
      wallets: clonedWallets,
      transactions: clonedTransactions,
      goals: clonedGoals,
      investments: clonedInvestments,
      profile: {
        ...SEED_FINANCE_STATE.profile,
        name: user ? prev.profile.name : SEED_FINANCE_STATE.profile.name,
        email: user?.email ?? SEED_FINANCE_STATE.profile.email,
        onboarded: true,
      },
    }));
  };

  const resetToEmpty = () => {
    setState((prev) => ({
      ...EMPTY_FINANCE_STATE,
      wallets: EMPTY_FINANCE_STATE.wallets.map((w) => ({ ...w, id: makeId('w') })),
      profile: {
        ...EMPTY_FINANCE_STATE.profile,
        name: user ? prev.profile.name : EMPTY_FINANCE_STATE.profile.name,
        email: user?.email ?? EMPTY_FINANCE_STATE.profile.email,
        onboarded: true,
      },
    }));
  };

  return (
    <FinanceContext.Provider
      value={{
        state,
        syncStatus,
        syncError,
        totalBalance,
        monthlyIncome,
        monthlyExpense,
        totalInvestmentValue,
        financialHealthScore,
        completeOnboarding,
        updateProfile,
        toggleHideBalance,
        toggleDarkMode,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addWallet,
        updateWallet,
        deleteWallet,
        setCategoryBudget,
        addGoal,
        depositToGoal,
        deleteGoal,
        addInvestment,
        deleteInvestment,
        importBackup,
        resetToDemo,
        resetToEmpty,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance harus dipakai di dalam FinanceProvider');
  return ctx;
}
