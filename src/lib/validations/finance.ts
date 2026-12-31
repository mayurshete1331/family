import { z } from 'zod';

export const majorExpenseCategorySchema = z.enum([
  'Housing & Rent',
  'Staff & Maid',
  'Utilities & Bills',
  'SIP & Investments',
  'EMIs & Loans',
  'Education & Medical',
  'Other',
]);

export const dailyExpenseCategorySchema = z.enum([
  'Chai & Snacks',
  'Milk & Groceries',
  'Vegetables & Fruits',
  'Petrol & Auto',
  'Dining & Swiggy',
  'Shopping & Misc',
]);

export const createDailyExpenseSchema = z.object({
  householdId: z.string().uuid().optional(),
  title: z.string().min(1, 'Title is required').max(100),
  category: dailyExpenseCategorySchema,
  amount: z.number().positive('Amount must be greater than 0').max(1000000),
  loggedByMemberId: z.string().min(1, 'Member ID is required'),
  expenseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
});

export const updateMemberIncomeSchema = z.object({
  memberId: z.string().min(1, 'Member ID is required'),
  monthlyIncome: z.number().nonnegative('Income cannot be negative').max(10000000),
});

export const createMajorExpenseSchema = z.object({
  householdId: z.string().uuid().optional(),
  title: z.string().min(1, 'Title is required').max(100),
  category: majorExpenseCategorySchema,
  amount: z.number().positive('Amount must be greater than 0').max(5000000),
  paidByMemberId: z.string().min(1, 'Member ID is required'),
  dueDay: z.number().int().min(1).max(31),
});
