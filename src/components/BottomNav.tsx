import React from 'react';
import { Home, BarChart3, PieChart, Target, Plus } from 'lucide-react';
import { AppTab } from '../types/finance';

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  onQuickAdd: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab, onQuickAdd }) => {
  const leftItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Beranda', icon: <Home className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analitik', icon: <BarChart3 className="w-5 h-5" /> },
  ];

  const rightItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'budget', label: 'Anggaran', icon: <PieChart className="w-5 h-5" /> },
    { id: 'goals', label: 'Target', icon: <Target className="w-5 h-5" /> },
  ];

  const renderBtn = (item: { id: AppTab; label: string; icon: React.ReactNode }) => {
    const active = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onChangeTab(item.id)}
        className={`flex flex-col items-center justify-center gap-1 flex-1 py-1.5 transition-colors ${
          active
            ? 'text-blue-600 dark:text-sky-400'
            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
        }`}
      >
        {item.icon}
        <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>{item.label}</span>
      </button>
    );
  };

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5">
      <div className="flex items-center justify-between">
        {leftItems.map(renderBtn)}

        <div className="px-2 -mt-6">
          <button
            type="button"
            onClick={onQuickAdd}
            aria-label="Catat Transaksi Baru"
            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-700 text-white shadow-lg shadow-blue-600/35 flex items-center justify-center active:scale-95 transition-transform"
          >
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </button>
        </div>

        {rightItems.map(renderBtn)}
      </div>
    </nav>
  );
};
