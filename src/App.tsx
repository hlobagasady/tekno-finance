import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { AppTab, Transaction, TransactionType } from './types/finance';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { HomePage } from './pages/HomePage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { BudgetPage } from './pages/BudgetPage';
import { GoalsPage } from './pages/GoalsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { InvestmentsPage } from './pages/InvestmentsPage';
import { ProfilePage } from './pages/ProfilePage';
import { BottomNav } from './components/BottomNav';
import { TransactionModal } from './components/TransactionModal';

const AppShell: React.FC = () => {
  const { state } = useFinance();
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txInitialType, setTxInitialType] = useState<TransactionType>('expense');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  if (!state.profile.onboarded) {
    return <OnboardingPage />;
  }

  const openTxModal = (type: TransactionType = 'expense', editing: Transaction | null = null) => {
    setTxInitialType(type);
    setEditingTx(editing);
    setTxModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] dark:bg-slate-950 transition-colors">
      <main className="max-w-md mx-auto min-h-screen px-4 pt-4">
        {activeTab === 'home' && (
          <HomePage onNavigate={setActiveTab} onOpenTxModal={openTxModal} />
        )}
        {activeTab === 'analytics' && <AnalyticsPage />}
        {activeTab === 'budget' && <BudgetPage />}
        {activeTab === 'goals' && <GoalsPage />}
        {activeTab === 'transactions' && (
          <TransactionsPage
            onBack={() => setActiveTab('home')}
            onEditTx={(tx) => openTxModal(tx.type, tx)}
          />
        )}
        {activeTab === 'investments' && (
          <InvestmentsPage onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'profile' && <ProfilePage onBack={() => setActiveTab('home')} />}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onQuickAdd={() => openTxModal('expense', null)}
      />

      {txModalOpen && (
        <TransactionModal
          open={txModalOpen}
          initialType={txInitialType}
          editingTx={editingTx}
          onClose={() => {
            setTxModalOpen(false);
            setEditingTx(null);
          }}
        />
      )}
    </div>
  );
};

const AuthGate: React.FC = () => {
  const { user, guestMode, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] dark:bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user && !guestMode) {
    return <AuthPage />;
  }

  return (
    <FinanceProvider>
      <AppShell />
    </FinanceProvider>
  );
};

export function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}

export default App;
