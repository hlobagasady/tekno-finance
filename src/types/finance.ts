export type TransactionType = 'income' | 'expense' | 'transfer';

export type WalletType = 'cash' | 'bank' | 'ewallet';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  color: string;
  accountNumber?: string;
}

export interface Transaction {
  id: string;
  walletId: string;
  toWalletId?: string;
  type: TransactionType;
  title: string;
  category: string;
  amount: number;
  date: string; // ISO string
  note?: string;
}

export interface CategoryBudget {
  category: string;
  limit: number;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  icon: 'shield' | 'plane' | 'laptop' | 'home' | 'car' | 'sparkles';
  color: string;
}

export type InvestmentCategory = 'Saham' | 'Reksa Dana' | 'Emas' | 'Deposito' | 'Kripto' | 'Lainnya';

export interface Investment {
  id: string;
  name: string;
  category: InvestmentCategory;
  currentValue: number;
  investedAmount: number;
  changePercent: number;
}

export interface UserProfile {
  name: string;
  email: string;
  monthlyBudget: number;
  hideBalance: boolean;
  darkMode: boolean;
  onboarded: boolean;
}

export interface FinanceState {
  profile: UserProfile;
  wallets: Wallet[];
  transactions: Transaction[];
  categoryBudgets: CategoryBudget[];
  goals: Goal[];
  investments: Investment[];
}

export type AppTab =
  | 'home'
  | 'analytics'
  | 'budget'
  | 'goals'
  | 'transactions'
  | 'investments'
  | 'profile';
