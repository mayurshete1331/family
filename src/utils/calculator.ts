import {
  FamilyMember,
  MajorExpense,
  DailyExpense,
  DaySpendingStatus,
  FutureGoal,
} from '@/types/finance';

export interface FinancialSummary {
  totalIncome: number;
  totalMajorExpenses: number;
  totalMonthlyGoalAllocation: number;
  emergencyBufferPercent: number;
  emergencyBufferAmount: number;
  discretionaryPool: number;
  totalDailySpent: number;
  spentPriorToToday: number;
  spentToday: number;
  projectedMonthEndSavings: number;
  daysInMonth: number;
  currentDay: number;
  daysRemaining: number;
  baseDailyLimit: number;
  dailyRolloverDelta: number;
  rolloverSavingsTotal: number;
  dailySafeLimit: number;
  todayRemainingBalance: number;
  todayStatus: 'safe' | 'warning' | 'overspent';
}

export interface MemberContributionResult {
  member: FamilyMember;
  incomeRatioPercent: number;
  fairShareAmount: number;
  majorPaidAmount: number;
  dailyPaidAmount: number;
  totalSpentForFamily: number;
  netBalance: number; // positive = paid extra (owed money), negative = owes to family pool
  personalMoneyLeft: number;
  retainedPercent: number;
}

export interface SettlementInstruction {
  fromName: string;
  toName: string;
  amount: number;
}

export function getMonthsRemaining(targetDateYYYYMM: string, referenceDateStr: string): number {
  const [tYear, tMonth] = targetDateYYYYMM.split('-').map(Number);
  const ref = new Date(referenceDateStr);
  if (!tYear || !tMonth || isNaN(ref.getTime())) return 1;
  const diff = (tYear - ref.getFullYear()) * 12 + (tMonth - (ref.getMonth() + 1));
  return Math.max(1, diff + 1);
}

export function calculateGoalMonthlyRequired(goal: FutureGoal, referenceDateStr: string): number {
  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
  if (remaining === 0) return 0;
  const months = getMonthsRemaining(goal.targetDate, referenceDateStr);
  return Math.ceil(remaining / months);
}

function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function calculateFinancialSummary(
  members: FamilyMember[],
  majorExpenses: MajorExpense[],
  dailyExpenses: DailyExpense[],
  bufferPercent: number = 10,
  referenceDateStr: string = getTodayDateString(),
  futureGoals: FutureGoal[] = []
): FinancialSummary {
  const totalIncome = members.reduce((acc, m) => acc + (m.monthlyIncome || 0), 0);
  const totalMajorExpenses = majorExpenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const totalMonthlyGoalAllocation = futureGoals
    .filter((g) => g.lockInMonthlyBudget)
    .reduce((acc, g) => acc + calculateGoalMonthlyRequired(g, referenceDateStr), 0);

  const emergencyBufferAmount = Math.round(totalIncome * (bufferPercent / 100));

  const discretionaryPool = Math.max(
    0,
    totalIncome - totalMajorExpenses - totalMonthlyGoalAllocation - emergencyBufferAmount
  );

  const refDate = new Date(referenceDateStr);
  const year = refDate.getFullYear();
  const month = refDate.getMonth();
  const currentDay = refDate.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysRemaining = Math.max(1, daysInMonth - currentDay + 1);

  const totalDailySpent = dailyExpenses.reduce((acc, d) => acc + (d.amount || 0), 0);
  const spentToday = dailyExpenses
    .filter((d) => d.date === referenceDateStr)
    .reduce((acc, d) => acc + (d.amount || 0), 0);
  const spentPriorToToday = totalDailySpent - spentToday;

  const baseDailyLimit = Math.round(discretionaryPool / daysInMonth);
  const idealSpentPriorToToday = baseDailyLimit * Math.max(0, currentDay - 1);
  const rolloverSavingsTotal = idealSpentPriorToToday - spentPriorToToday;

  const remainingPoolForRestOfMonth = Math.max(0, discretionaryPool - spentPriorToToday);
  const dailySafeLimit = Math.max(0, Math.round(remainingPoolForRestOfMonth / daysRemaining));
  const dailyRolloverDelta = dailySafeLimit - baseDailyLimit;

  const todayRemainingBalance = dailySafeLimit - spentToday;

  let todayStatus: 'safe' | 'warning' | 'overspent' = 'safe';
  if (spentToday > dailySafeLimit) {
    todayStatus = 'overspent';
  } else if (dailySafeLimit > 0 && spentToday > dailySafeLimit * 0.8) {
    todayStatus = 'warning';
  }

  const projectedMonthEndSavings = Math.round(
    emergencyBufferAmount +
      totalMonthlyGoalAllocation +
      Math.max(0, discretionaryPool - totalDailySpent)
  );

  return {
    totalIncome,
    totalMajorExpenses,
    totalMonthlyGoalAllocation,
    emergencyBufferPercent: bufferPercent,
    emergencyBufferAmount,
    discretionaryPool,
    totalDailySpent,
    spentPriorToToday,
    spentToday,
    projectedMonthEndSavings,
    daysInMonth,
    currentDay,
    daysRemaining,
    baseDailyLimit,
    dailyRolloverDelta,
    rolloverSavingsTotal,
    dailySafeLimit,
    todayRemainingBalance,
    todayStatus,
  };
}

export function calculateFairShareSplits(
  members: FamilyMember[],
  majorExpenses: MajorExpense[],
  dailyExpenses: DailyExpense[] = []
): MemberContributionResult[] {
  const totalIncome = members.reduce((acc, m) => acc + (m.monthlyIncome || 0), 0);
  const totalMajor = majorExpenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const totalDaily = dailyExpenses.reduce((acc, d) => acc + (d.amount || 0), 0);
  const totalFamilyExpenses = totalMajor + totalDaily;

  return members.map((member) => {
    const incomeRatio = totalIncome > 0 ? member.monthlyIncome / totalIncome : 0;
    const fairShareAmount = Math.round(totalFamilyExpenses * incomeRatio);

    const majorPaidAmount = majorExpenses
      .filter((e) => e.paidByMemberId === member.id)
      .reduce((acc, e) => acc + e.amount, 0);

    const dailyPaidAmount = dailyExpenses
      .filter((d) => d.loggedByMemberId === member.id)
      .reduce((acc, d) => acc + d.amount, 0);

    const totalSpentForFamily = majorPaidAmount + dailyPaidAmount;
    const netBalance = totalSpentForFamily - fairShareAmount;
    const personalMoneyLeft = member.monthlyIncome - totalSpentForFamily;
    const retainedPercent =
      member.monthlyIncome > 0
        ? Math.round((personalMoneyLeft / member.monthlyIncome) * 100)
        : 0;

    return {
      member,
      incomeRatioPercent: Math.round(incomeRatio * 100),
      fairShareAmount,
      majorPaidAmount,
      dailyPaidAmount,
      totalSpentForFamily,
      netBalance,
      personalMoneyLeft,
      retainedPercent,
    };
  });
}

export function calculateSettlements(splits: MemberContributionResult[]): SettlementInstruction[] {
  const debtors = splits
    .filter((s) => s.netBalance < -10)
    .map((s) => ({ name: s.member.name, owed: Math.abs(s.netBalance) }))
    .sort((a, b) => b.owed - a.owed);

  const creditors = splits
    .filter((s) => s.netBalance > 10)
    .map((s) => ({ name: s.member.name, due: s.netBalance }))
    .sort((a, b) => b.due - a.due);

  const instructions: SettlementInstruction[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].owed, creditors[j].due);
    if (amount >= 10) {
      instructions.push({
        fromName: debtors[i].name,
        toName: creditors[j].name,
        amount: Math.round(amount),
      });
    }
    debtors[i].owed -= amount;
    creditors[j].due -= amount;
    if (debtors[i].owed < 10) i++;
    if (creditors[j].due < 10) j++;
  }

  return instructions;
}

export function calculateCalendarDays(
  dailyExpenses: DailyExpense[],
  dailySafeLimit: number,
  year: number = new Date().getFullYear(),
  monthIndex: number = new Date().getMonth(),
  currentDay: number = new Date().getDate()
): DaySpendingStatus[] {
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const results: DaySpendingStatus[] = [];

  for (let day = 1; day <= totalDays; day++) {
    const dayStr = day < 10 ? `0${day}` : `${day}`;
    const monthStr = monthIndex + 1 < 10 ? `0${monthIndex + 1}` : `${monthIndex + 1}`;
    const dateStr = `${year}-${monthStr}-${dayStr}`;

    const dayItems = dailyExpenses.filter((d) => d.date === dateStr);
    const spent = dayItems.reduce((acc, d) => acc + d.amount, 0);

    const isToday = day === currentDay;
    const isFuture = day > currentDay;

    let status: 'safe' | 'warning' | 'overspent' | 'empty' = 'empty';
    if (!isFuture) {
      if (spent === 0) {
        status = 'empty';
      } else if (dailySafeLimit > 0 && spent > dailySafeLimit * 1.25) {
        status = 'overspent';
      } else if (dailySafeLimit > 0 && spent > dailySafeLimit * 0.85) {
        status = 'warning';
      } else {
        status = 'safe';
      }
    }

    results.push({
      date: dateStr,
      dayNumber: day,
      spent,
      isToday,
      isFuture,
      status,
      itemsCount: dayItems.length,
    });
  }

  return results;
}

export function generateWhatsAppShareUrl(summary: FinancialSummary, familyName: string = 'My Family'): string {
  const todayStatusEmoji =
    summary.todayStatus === 'safe'
      ? '🟢 Safe & Under Budget'
      : summary.todayStatus === 'warning'
      ? '🟡 Approaching Limit'
      : '🔴 Over Daily Limit';

  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
  const [monthLabel, yearLabel] = todayLabel.split(' ');

  const message = `🏡 *${familyName} - Daily Finance Update*
📅 *Date:* ${monthLabel} ${summary.currentDay}, ${yearLabel}

💰 *Today's Spent:* ₹${summary.spentToday.toLocaleString('en-IN')}
🛡️ *Safe Daily Limit:* ₹${summary.dailySafeLimit.toLocaleString('en-IN')}
📊 *Today's Status:* ${todayStatusEmoji}
💵 *Safe Remaining for Today:* ₹${Math.max(0, summary.todayRemainingBalance).toLocaleString('en-IN')}

📈 *Month Overview:*
• Total Inflow: ₹${summary.totalIncome.toLocaleString('en-IN')}
• Major Commitments: ₹${summary.totalMajorExpenses.toLocaleString('en-IN')}
• Future Goals Locked: ₹${summary.totalMonthlyGoalAllocation.toLocaleString('en-IN')}
• 10% Emergency Cushion Shield: ₹${summary.emergencyBufferAmount.toLocaleString('en-IN')}
• Projected Month-End Savings: ₹${summary.projectedMonthEndSavings.toLocaleString('en-IN')}

_Tracked with Kutumb Money 🚀_`;

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
