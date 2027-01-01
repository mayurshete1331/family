'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { Header } from '@/components/Header';
import { SummaryCards } from '@/components/SummaryCards';
import { MoneyWaterfall } from '@/components/MoneyWaterfall';
import { QuickLogBar } from '@/components/QuickLogBar';
import { DailyPortal } from '@/components/DailyPortal';
import { FairShareCalculator } from '@/components/FairShareCalculator';
import { FutureGoalsSection } from '@/components/FutureGoalsSection';
import { UdharSection } from '@/components/UdharSection';
import { LoansSection } from '@/components/LoansSection';
import { CalendarHeatmap } from '@/components/CalendarHeatmap';
import { VisualCharts } from '@/components/VisualCharts';
import { MajorExpensesModal } from '@/components/MajorExpensesModal';

import {
  initialFamilyMembers,
  initialMajorExpenses,
  initialDailyExpenses,
  initialFutureGoals,
  initialUdharRecords,
  initialFamilyLoans,
} from '@/data/mockData';
import {
  FamilyMember,
  MajorExpense,
  DailyExpense,
  DailyCategory,
  FutureGoal,
  UdharRecord,
  FamilyLoan,
} from '@/types/finance';
import {
  calculateFinancialSummary,
  calculateFairShareSplits,
  calculateCalendarDays,
} from '@/utils/calculator';
import {
  logDailyExpenseAction,
  updateMemberIncomeAction,
  addMajorExpenseAction,
} from '@/actions/finance';

interface DashboardClientProps {
  userIdentifier?: string | null;
  initialFamilyName?: string;
}

export const DashboardClient: React.FC<DashboardClientProps> = ({
  userIdentifier = null,
  initialFamilyName = 'My Family',
}) => {
  const [isClient, setIsClient] = useState(false);
  const [familyName, setFamilyName] = useState(initialFamilyName);
  const [members, setMembers] = useState<FamilyMember[]>(initialFamilyMembers);
  const [majorExpenses, setMajorExpenses] = useState<MajorExpense[]>(initialMajorExpenses);
  const [dailyExpenses, setDailyExpenses] = useState<DailyExpense[]>(initialDailyExpenses);
  const [futureGoals, setFutureGoals] = useState<FutureGoal[]>(initialFutureGoals);
  const [udharRecords, setUdharRecords] = useState<UdharRecord[]>(initialUdharRecords);
  const [familyLoans, setFamilyLoans] = useState<FamilyLoan[]>(initialFamilyLoans);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [, startTransition] = useTransition();

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonthIndex = now.getMonth();
  const currentDayOfMonth = now.getDate();
  const currentDateStr = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(currentDayOfMonth).padStart(2, '0')}`;

  useEffect(() => {
    setIsClient(true);
    localStorage.removeItem('family_members');
    localStorage.removeItem('family_major_expenses');
    localStorage.removeItem('family_daily_expenses');

    const savedFamilyName = localStorage.getItem('kutumb_family_name');
    const savedMembers = localStorage.getItem('kutumb_members');
    const savedMajor = localStorage.getItem('kutumb_major_expenses');
    const savedDaily = localStorage.getItem('kutumb_daily_expenses');
    const savedGoals = localStorage.getItem('kutumb_goals');
    const savedUdhar = localStorage.getItem('kutumb_udhar');
    const savedLoans = localStorage.getItem('kutumb_loans');

    if (savedFamilyName) setFamilyName(savedFamilyName);
    if (savedMembers) setMembers(JSON.parse(savedMembers));
    if (savedMajor) setMajorExpenses(JSON.parse(savedMajor));
    if (savedDaily) setDailyExpenses(JSON.parse(savedDaily));
    if (savedGoals) setFutureGoals(JSON.parse(savedGoals));
    if (savedUdhar) setUdharRecords(JSON.parse(savedUdhar));
    if (savedLoans) setFamilyLoans(JSON.parse(savedLoans));
  }, []);

  useEffect(() => {
    if (!isClient) return;
    localStorage.setItem('kutumb_family_name', familyName);
  }, [familyName, isClient]);

  useEffect(() => {
    if (!isClient) return;
    localStorage.setItem('kutumb_members', JSON.stringify(members));
  }, [members, isClient]);

  useEffect(() => {
    if (!isClient) return;
    localStorage.setItem('kutumb_major_expenses', JSON.stringify(majorExpenses));
  }, [majorExpenses, isClient]);

  useEffect(() => {
    if (!isClient) return;
    localStorage.setItem('kutumb_daily_expenses', JSON.stringify(dailyExpenses));
  }, [dailyExpenses, isClient]);

  useEffect(() => {
    if (!isClient) return;
    localStorage.setItem('kutumb_goals', JSON.stringify(futureGoals));
  }, [futureGoals, isClient]);

  useEffect(() => {
    if (!isClient) return;
    localStorage.setItem('kutumb_udhar', JSON.stringify(udharRecords));
  }, [udharRecords, isClient]);

  useEffect(() => {
    if (!isClient) return;
    localStorage.setItem('kutumb_loans', JSON.stringify(familyLoans));
  }, [familyLoans, isClient]);

  const summary = calculateFinancialSummary(
    members,
    majorExpenses,
    dailyExpenses,
    10,
    currentDateStr,
    futureGoals
  );
  const splits = calculateFairShareSplits(members, majorExpenses, dailyExpenses);
  const calendarDays = calculateCalendarDays(
    dailyExpenses,
    summary.dailySafeLimit,
    currentYear,
    currentMonthIndex,
    currentDayOfMonth
  );

  const handleAddDailyExpense = (newExp: {
    title: string;
    amount: number;
    category: DailyCategory;
    loggedByMemberId: string;
  }) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tempId = `daily-${Date.now()}`;

    const item: DailyExpense = {
      id: tempId,
      title: newExp.title,
      amount: newExp.amount,
      category: newExp.category,
      loggedByMemberId: newExp.loggedByMemberId || 'self',
      date: currentDateStr,
      timestamp: timeStr,
    };

    setDailyExpenses((prev) => [item, ...prev]);

    startTransition(async () => {
      const res = await logDailyExpenseAction({
        title: newExp.title,
        amount: newExp.amount,
        category: newExp.category,
        loggedByMemberId: newExp.loggedByMemberId || 'self',
        expenseDate: currentDateStr,
      });

      if (!res.success) {
        console.error('Server action validation failed:', res.error);
      }
    });
  };

  const handleDeleteDailyExpense = (id: string) => {
    setDailyExpenses((prev) => prev.filter((d) => d.id !== id));
  };

  const handleAddMember = (member: Omit<FamilyMember, 'id'>) => {
    const newMember: FamilyMember = {
      ...member,
      id: `member-${Date.now()}`,
    };
    setMembers((prev) => [...prev, newMember]);
  };

  const handleDeleteMember = (memberId: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  };

  const handleUpdateMemberIncome = (memberId: string, newIncome: number) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, monthlyIncome: newIncome } : m))
    );

    startTransition(async () => {
      await updateMemberIncomeAction({
        memberId,
        monthlyIncome: newIncome,
      });
    });
  };

  const handleAddMajorExpense = (exp: Omit<MajorExpense, 'id'>) => {
    const newItem: MajorExpense = {
      ...exp,
      id: `major-${Date.now()}`,
    };
    setMajorExpenses((prev) => [...prev, newItem]);

    startTransition(async () => {
      await addMajorExpenseAction({
        title: exp.title,
        amount: exp.amount,
        category: exp.category,
        paidByMemberId: exp.paidByMemberId || 'self',
        dueDay: exp.dueDay,
      });
    });
  };

  const handleToggleMajorPaid = (id: string) => {
    setMajorExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, isPaid: !e.isPaid } : e))
    );
  };

  const handleDeleteMajorExpense = (id: string) => {
    setMajorExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  // Future Goals Handlers
  const handleAddGoal = (goal: Omit<FutureGoal, 'id'>) => {
    setFutureGoals((prev) => [...prev, { ...goal, id: `goal-${Date.now()}` }]);
  };

  const handleTopUpGoal = (goalId: string, amount: number) => {
    setFutureGoals((prev) =>
      prev.map((g) =>
        g.id === goalId ? { ...g, savedAmount: g.savedAmount + amount } : g
      )
    );
  };

  const handleToggleLockGoal = (goalId: string) => {
    setFutureGoals((prev) =>
      prev.map((g) =>
        g.id === goalId ? { ...g, lockInMonthlyBudget: !g.lockInMonthlyBudget } : g
      )
    );
  };

  const handleDeleteGoal = (goalId: string) => {
    setFutureGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  // Udhar Handlers
  const handleAddUdhar = (record: Omit<UdharRecord, 'id'>) => {
    setUdharRecords((prev) => [{ ...record, id: `udhar-${Date.now()}` }, ...prev]);
  };

  const handleRecoverUdhar = (id: string, amount: number) => {
    setUdharRecords((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextRecovered = Math.min(r.amountGiven, r.recoveredAmount + amount);
        return { ...r, recoveredAmount: nextRecovered };
      })
    );
  };

  const handleDeleteUdhar = (id: string) => {
    setUdharRecords((prev) => prev.filter((r) => r.id !== id));
  };

  // Loans Handlers
  const handleAddLoan = (loan: Omit<FamilyLoan, 'id'>) => {
    setFamilyLoans((prev) => [...prev, { ...loan, id: `loan-${Date.now()}` }]);
  };

  const handlePayLoanEmi = (loanId: string) => {
    setFamilyLoans((prev) =>
      prev.map((l) => {
        if (l.id !== loanId) return l;
        return {
          ...l,
          remainingBalance: Math.max(0, l.remainingBalance - l.monthlyEmi),
          monthsLeft: Math.max(0, l.monthsLeft - 1),
        };
      })
    );
  };

  const handleDeleteLoan = (loanId: string) => {
    setFamilyLoans((prev) => prev.filter((l) => l.id !== loanId));
  };

  if (!isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-sm font-semibold text-zinc-500 animate-pulse">
          Loading Family Finance Hub...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors">
      <Header
        summary={summary}
        familyName={familyName}
        onUpdateFamilyName={setFamilyName}
        onOpenAddModal={() => setIsModalOpen(true)}
        userEmail={userIdentifier}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full space-y-6">
        <SummaryCards summary={summary} members={members} />

        <MoneyWaterfall summary={summary} />

        <QuickLogBar members={members} onAddDailyExpense={handleAddDailyExpense} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DailyPortal
            summary={summary}
            members={members}
            dailyExpenses={dailyExpenses}
            currentDateStr={currentDateStr}
            onDeleteDailyExpense={handleDeleteDailyExpense}
          />

          <FairShareCalculator
            members={members}
            majorExpenses={majorExpenses}
            dailyExpenses={dailyExpenses}
            onUpdateMemberIncome={handleUpdateMemberIncome}
            onAddMember={handleAddMember}
            onDeleteMember={handleDeleteMember}
          />
        </div>

        <FutureGoalsSection
          goals={futureGoals}
          referenceDateStr={currentDateStr}
          todaySurplus={Math.max(0, summary.todayRemainingBalance)}
          onAddGoal={handleAddGoal}
          onTopUpGoal={handleTopUpGoal}
          onToggleLockGoal={handleToggleLockGoal}
          onDeleteGoal={handleDeleteGoal}
        />

        <LoansSection
          loans={familyLoans}
          onAddLoan={handleAddLoan}
          onPayEmi={handlePayLoanEmi}
          onDeleteLoan={handleDeleteLoan}
        />

        <UdharSection
          records={udharRecords}
          referenceDateStr={currentDateStr}
          onAddRecord={handleAddUdhar}
          onRecoverAmount={handleRecoverUdhar}
          onDeleteRecord={handleDeleteUdhar}
        />

        <CalendarHeatmap
          days={calendarDays}
          dailyExpenses={dailyExpenses}
          dailySafeLimit={summary.dailySafeLimit}
        />

        <VisualCharts
          summary={summary}
          splits={splits}
          majorExpenses={majorExpenses}
          dailyExpenses={dailyExpenses}
        />
      </main>

      <MajorExpensesModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        expenses={majorExpenses}
        members={members}
        onAddExpense={handleAddMajorExpense}
        onTogglePaid={handleToggleMajorPaid}
        onDeleteExpense={handleDeleteMajorExpense}
      />
    </div>
  );
};
