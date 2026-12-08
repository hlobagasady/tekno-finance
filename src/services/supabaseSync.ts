import { supabase } from '../lib/supabase';
import { FinanceState, Goal, Investment, Transaction, Wallet } from '../types/finance';
import { EMPTY_FINANCE_STATE } from '../data/seedData';

export async function loadCloudFinanceState(
  userId: string,
  email?: string,
  fullName?: string
): Promise<FinanceState | null> {
  if (!supabase) return null;

  const [profileRes, walletsRes, txRes, budgetsRes, goalsRes, invRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('wallets').select('*').eq('user_id', userId),
    supabase.from('transactions').select('*').eq('user_id', userId).order('date', { ascending: false }),
    supabase.from('category_budgets').select('*').eq('user_id', userId),
    supabase.from('goals').select('*').eq('user_id', userId),
    supabase.from('investments').select('*').eq('user_id', userId),
  ]);

  if (profileRes.error) {
    throw new Error(`Gagal memuat profil: ${profileRes.error.message}`);
  }
  if (walletsRes.error) {
    throw new Error(`Gagal memuat dompet: ${walletsRes.error.message}`);
  }

  if (!profileRes.data) {
    const initialName = fullName || email?.split('@')[0] || 'Pengguna Baru';
    const { error: profErr } = await supabase.from('profiles').upsert({
      id: userId,
      full_name: initialName,
      email: email ?? '',
      monthly_budget: 5000000,
      hide_balance: false,
    });
    if (profErr) throw new Error(`Gagal membuat profil cloud: ${profErr.message}`);

    const defaultWallets = [
      {
        id: crypto.randomUUID(),
        user_id: userId,
        name: 'Rekening Utama',
        type: 'bank',
        balance: 0,
        color: '#0B57D0',
      },
      {
        id: crypto.randomUUID(),
        user_id: userId,
        name: 'Dompet Tunai',
        type: 'cash',
        balance: 0,
        color: '#1E40AF',
      },
    ];
    const { error: walErr } = await supabase.from('wallets').insert(defaultWallets);
    if (walErr) throw new Error(`Gagal membuat dompet awal: ${walErr.message}`);

    return {
      ...EMPTY_FINANCE_STATE,
      profile: {
        ...EMPTY_FINANCE_STATE.profile,
        name: initialName,
        email: email ?? '',
        onboarded: true,
      },
      wallets: defaultWallets.map((w) => ({
        id: w.id,
        name: w.name,
        type: w.type as Wallet['type'],
        balance: w.balance,
        color: w.color,
      })),
    };
  }

  const wallets: Wallet[] = (walletsRes.data ?? []).map((w) => ({
    id: w.id,
    name: w.name,
    type: w.type,
    balance: Number(w.balance),
    color: w.color,
    accountNumber: w.account_number ?? undefined,
  }));

  const transactions: Transaction[] = (txRes.data ?? []).map((t) => ({
    id: t.id,
    walletId: t.wallet_id,
    toWalletId: t.to_wallet_id ?? undefined,
    type: t.type,
    title: t.title,
    category: t.category,
    amount: Number(t.amount),
    date: t.date,
    note: t.note ?? undefined,
  }));

  const categoryBudgets = (budgetsRes.data ?? []).map((b) => ({
    category: b.category,
    limit: Number(b.limit_amount),
  }));

  const goals: Goal[] = (goalsRes.data ?? []).map((g) => ({
    id: g.id,
    title: g.title,
    targetAmount: Number(g.target_amount),
    currentAmount: Number(g.current_amount),
    deadline: g.deadline ?? undefined,
    icon: g.icon,
    color: g.color,
  }));

  const investments: Investment[] = (invRes.data ?? []).map((i) => ({
    id: i.id,
    name: i.name,
    category: i.category,
    currentValue: Number(i.current_value),
    investedAmount: Number(i.invested_amount),
    changePercent: Number(i.change_percent),
  }));

  return {
    profile: {
      name: profileRes.data.full_name,
      email: profileRes.data.email ?? email ?? '',
      monthlyBudget: Number(profileRes.data.monthly_budget),
      hideBalance: Boolean(profileRes.data.hide_balance),
      darkMode: localStorage.getItem('yukaturduit_dark') === 'true',
      onboarded: true,
    },
    wallets,
    transactions,
    categoryBudgets,
    goals,
    investments,
  };
}

export async function syncCloudFinanceState(userId: string, state: FinanceState): Promise<void> {
  if (!supabase) return;

  const { error: profErr } = await supabase.from('profiles').upsert({
    id: userId,
    full_name: state.profile.name,
    email: state.profile.email,
    monthly_budget: state.profile.monthlyBudget,
    hide_balance: state.profile.hideBalance,
    updated_at: new Date().toISOString(),
  });
  if (profErr) throw new Error(`Sinkronisasi profil gagal: ${profErr.message}`);

  if (state.wallets.length > 0) {
    const { error } = await supabase.from('wallets').upsert(
      state.wallets.map((w) => ({
        id: w.id,
        user_id: userId,
        name: w.name,
        type: w.type,
        balance: w.balance,
        color: w.color,
        account_number: w.accountNumber ?? null,
      }))
    );
    if (error) throw new Error(`Sinkronisasi dompet gagal: ${error.message}`);
  }

  if (state.transactions.length > 0) {
    const { error } = await supabase.from('transactions').upsert(
      state.transactions.map((t) => ({
        id: t.id,
        user_id: userId,
        wallet_id: t.walletId,
        to_wallet_id: t.toWalletId ?? null,
        type: t.type,
        title: t.title,
        category: t.category,
        amount: t.amount,
        date: t.date,
        note: t.note ?? null,
      }))
    );
    if (error) throw new Error(`Sinkronisasi transaksi gagal: ${error.message}`);
  }

  if (state.categoryBudgets.length > 0) {
    const { error } = await supabase.from('category_budgets').upsert(
      state.categoryBudgets.map((b) => ({
        user_id: userId,
        category: b.category,
        limit_amount: b.limit,
      })),
      { onConflict: 'user_id,category' }
    );
    if (error) throw new Error(`Sinkronisasi anggaran gagal: ${error.message}`);
  }

  if (state.goals.length > 0) {
    const { error } = await supabase.from('goals').upsert(
      state.goals.map((g) => ({
        id: g.id,
        user_id: userId,
        title: g.title,
        target_amount: g.targetAmount,
        current_amount: g.currentAmount,
        deadline: g.deadline ?? null,
        icon: g.icon,
        color: g.color,
      }))
    );
    if (error) throw new Error(`Sinkronisasi target gagal: ${error.message}`);
  }

  if (state.investments.length > 0) {
    const { error } = await supabase.from('investments').upsert(
      state.investments.map((i) => ({
        id: i.id,
        user_id: userId,
        name: i.name,
        category: i.category,
        current_value: i.currentValue,
        invested_amount: i.investedAmount,
        change_percent: i.changePercent,
      }))
    );
    if (error) throw new Error(`Sinkronisasi investasi gagal: ${error.message}`);
  }
}

export async function deleteCloudRecord(
  table: 'wallets' | 'transactions' | 'goals' | 'investments',
  id: string
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw new Error(`Gagal menghapus data di cloud: ${error.message}`);
}
