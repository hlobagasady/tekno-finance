import { FinanceState } from '../types/finance';

const now = new Date();
const daysAgo = (days: number, hour = 10, minute = 15) => {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, hour, minute);
  return d.toISOString();
};

export const EXPENSE_CATEGORIES = [
  { name: 'Makan & Minum', color: '#2563EB', bg: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
  { name: 'Transportasi', color: '#0EA5E9', bg: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300' },
  { name: 'Belanja', color: '#6366F1', bg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' },
  { name: 'Tagihan & Kuota', color: '#F59E0B', bg: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
  { name: 'Hiburan', color: '#EC4899', bg: 'bg-pink-100 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300' },
  { name: 'Kesehatan', color: '#10B981', bg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
  { name: 'Lainnya', color: '#64748B', bg: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
] as const;

export const INCOME_CATEGORIES = [
  'Gaji',
  'Bonus & Freelance',
  'Usaha / Jualan',
  'Dividen & Bunga',
  'Hadiah / Lainnya',
] as const;

export function getCategoryColor(category: string): string {
  const found = EXPENSE_CATEGORIES.find((c) => c.name === category);
  return found ? found.color : '#64748B';
}

export const SEED_FINANCE_STATE: FinanceState = {
  profile: {
    name: 'Bagas Pratama',
    email: 'bagas@yukaturduit.id',
    monthlyBudget: 6500000,
    hideBalance: false,
    darkMode: false,
    onboarded: false,
  },
  wallets: [
    {
      id: 'w-bca',
      name: 'Bank BCA',
      type: 'bank',
      balance: 14850000,
      color: '#0B57D0',
      accountNumber: '•••• 4821',
    },
    {
      id: 'w-gopay',
      name: 'GoPay / QRIS',
      type: 'ewallet',
      balance: 1420000,
      color: '#0284C7',
      accountNumber: '0812 •••• 901',
    },
    {
      id: 'w-cash',
      name: 'Dompet Tunai',
      type: 'cash',
      balance: 680000,
      color: '#1E40AF',
    },
  ],
  transactions: [
    {
      id: 't-1',
      walletId: 'w-gopay',
      type: 'expense',
      title: 'Kopi Susu & Roti',
      category: 'Makan & Minum',
      amount: 42000,
      date: daysAgo(0, 9, 30),
      note: 'Sarapan sebelum kerja',
    },
    {
      id: 't-2',
      walletId: 'w-gopay',
      type: 'expense',
      title: 'Ojek Online ke Kantor',
      category: 'Transportasi',
      amount: 24000,
      date: daysAgo(0, 8, 15),
    },
    {
      id: 't-3',
      walletId: 'w-bca',
      type: 'income',
      title: 'Gaji Bulanan',
      category: 'Gaji',
      amount: 9500000,
      date: daysAgo(1, 9, 0),
      note: 'Gaji bulan ini',
    },
    {
      id: 't-4',
      walletId: 'w-bca',
      type: 'expense',
      title: 'Belanja Bulanan Minimarket',
      category: 'Belanja',
      amount: 485000,
      date: daysAgo(1, 18, 45),
    },
    {
      id: 't-5',
      walletId: 'w-bca',
      type: 'expense',
      title: 'Internet & Listrik Rumah',
      category: 'Tagihan & Kuota',
      amount: 760000,
      date: daysAgo(2, 14, 20),
    },
    {
      id: 't-6',
      walletId: 'w-gopay',
      type: 'expense',
      title: 'Langganan Musik & Streaming',
      category: 'Hiburan',
      amount: 129000,
      date: daysAgo(3, 20, 10),
    },
    {
      id: 't-7',
      walletId: 'w-cash',
      type: 'expense',
      title: 'Makan Siang Warteg',
      category: 'Makan & Minum',
      amount: 35000,
      date: daysAgo(4, 12, 30),
    },
    {
      id: 't-8',
      walletId: 'w-bca',
      type: 'income',
      title: 'Proyek Desain Freelance',
      category: 'Bonus & Freelance',
      amount: 1750000,
      date: daysAgo(5, 16, 0),
    },
    {
      id: 't-9',
      walletId: 'w-bca',
      type: 'expense',
      title: 'Vitamin & Apotek',
      category: 'Kesehatan',
      amount: 185000,
      date: daysAgo(6, 11, 10),
    },
    {
      id: 't-10',
      walletId: 'w-gopay',
      type: 'expense',
      title: 'Isi Bensin & Parkir',
      category: 'Transportasi',
      amount: 150000,
      date: daysAgo(8, 17, 40),
    },
    {
      id: 't-11',
      walletId: 'w-bca',
      type: 'expense',
      title: 'Makan Malam Keluarga',
      category: 'Makan & Minum',
      amount: 390000,
      date: daysAgo(10, 19, 30),
    },
  ],
  categoryBudgets: [
    { category: 'Makan & Minum', limit: 2000000 },
    { category: 'Transportasi', limit: 800000 },
    { category: 'Belanja', limit: 1200000 },
    { category: 'Tagihan & Kuota', limit: 1000000 },
    { category: 'Hiburan', limit: 500000 },
  ],
  goals: [
    {
      id: 'g-1',
      title: 'Dana Darurat 6 Bulan',
      targetAmount: 30000000,
      currentAmount: 13500000,
      deadline: '2027-06-01',
      icon: 'shield',
      color: '#0B57D0',
    },
    {
      id: 'g-2',
      title: 'Liburan ke Bali',
      targetAmount: 8000000,
      currentAmount: 3600000,
      deadline: '2027-03-15',
      icon: 'plane',
      color: '#0284C7',
    },
    {
      id: 'g-3',
      title: 'Upgrade Laptop Kerja',
      targetAmount: 18000000,
      currentAmount: 7200000,
      deadline: '2027-08-01',
      icon: 'laptop',
      color: '#4F46E5',
    },
  ],
  investments: [
    {
      id: 'i-1',
      name: 'Reksa Dana Pasar Uang',
      category: 'Reksa Dana',
      currentValue: 12450000,
      investedAmount: 11500000,
      changePercent: 8.26,
    },
    {
      id: 'i-2',
      name: 'Saham Blue Chip (BBCA)',
      category: 'Saham',
      currentValue: 18900000,
      investedAmount: 16800000,
      changePercent: 12.5,
    },
    {
      id: 'i-3',
      name: 'Emas Digital',
      category: 'Emas',
      currentValue: 6420000,
      investedAmount: 5500000,
      changePercent: 16.7,
    },
  ],
};

export const EMPTY_FINANCE_STATE: FinanceState = {
  profile: {
    name: 'Pengguna Baru',
    email: 'user@yukaturduit.id',
    monthlyBudget: 5000000,
    hideBalance: false,
    darkMode: false,
    onboarded: true,
  },
  wallets: [
    {
      id: 'w-main',
      name: 'Rekening Utama',
      type: 'bank',
      balance: 0,
      color: '#0B57D0',
    },
    {
      id: 'w-cash',
      name: 'Dompet Tunai',
      type: 'cash',
      balance: 0,
      color: '#1E40AF',
    },
  ],
  transactions: [],
  categoryBudgets: [
    { category: 'Makan & Minum', limit: 1500000 },
    { category: 'Transportasi', limit: 600000 },
    { category: 'Belanja', limit: 1000000 },
    { category: 'Tagihan & Kuota', limit: 800000 },
  ],
  goals: [],
  investments: [],
};
