import { FinanceState } from '../types/finance';
import { SEED_FINANCE_STATE } from '../data/seedData';

const STORAGE_KEY = 'yukaturduit_state_v1';

/**
 * Storage Adapter:
 * Saat ini menyimpan data ke localStorage agar langsung jalan offline & gratis.
 * Untuk upgrade ke Cloud Sync (PostgreSQL / Supabase), cukup ganti implementasi
 * loadState() dan saveState() di file ini dengan query Supabase.
 */
export function loadFinanceState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_FINANCE_STATE;
    const parsed = JSON.parse(raw) as Partial<FinanceState>;
    return {
      profile: { ...SEED_FINANCE_STATE.profile, ...parsed.profile },
      wallets: parsed.wallets ?? SEED_FINANCE_STATE.wallets,
      transactions: parsed.transactions ?? SEED_FINANCE_STATE.transactions,
      categoryBudgets: parsed.categoryBudgets ?? SEED_FINANCE_STATE.categoryBudgets,
      goals: parsed.goals ?? SEED_FINANCE_STATE.goals,
      investments: parsed.investments ?? SEED_FINANCE_STATE.investments,
    };
  } catch {
    return SEED_FINANCE_STATE;
  }
}

export function saveFinanceState(state: FinanceState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Gagal menyimpan data lokal:', err);
  }
}

export function exportBackupJson(state: FinanceState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `yukaturduit-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
