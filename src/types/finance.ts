export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  monthlyIncome: number;
  avatarColor: string;
}

export type MajorExpenseCategory =
  | 'Housing & Rent'
  | 'Staff & Maid'
  | 'Utilities & Bills'
  | 'SIP & Investments'
  | 'EMIs & Loans'
  | 'Education & Medical'
  | 'Other';

export interface MajorExpense {
  id: string;
  title: string;
  category: MajorExpenseCategory;
  amount: number;
  paidByMemberId: string;
  dueDay: number;
  isPaid: boolean;
}

export type DailyCategory =
  | 'Chai & Snacks'
  | 'Milk & Groceries'
  | 'Vegetables & Fruits'
  | 'Petrol & Auto'
  | 'Dining & Swiggy'
  | 'Shopping & Misc';

export interface DailyExpense {
  id: string;
  title: string;
  amount: number;
  category: DailyCategory;
  loggedByMemberId: string;
  date: string; // YYYY-MM-DD
  timestamp: string;
}

export interface DaySpendingStatus {
  date: string;
  dayNumber: number;
  spent: number;
  isToday: boolean;
  isFuture: boolean;
  status: 'safe' | 'warning' | 'overspent' | 'empty';
  itemsCount: number;
}

export interface FutureGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string; // YYYY-MM
  lockInMonthlyBudget: boolean;
}

export interface UdharRecord {
  id: string;
  partyName: string;
  amountGiven: number;
  recoveredAmount: number;
  expectedDate: string; // YYYY-MM-DD
  notes?: string;
}

export interface FamilyLoan {
  id: string;
  title: string;
  totalLoanAmount: number;
  remainingBalance: number;
  monthlyEmi: number;
  monthsLeft: number;
}
