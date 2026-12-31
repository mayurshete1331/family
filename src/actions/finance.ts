'use server';

import { createClient } from '@/lib/supabase/server';
import {
  createDailyExpenseSchema,
  updateMemberIncomeSchema,
  createMajorExpenseSchema,
} from '@/lib/validations/finance';
import { revalidatePath } from 'next/cache';

export type ActionResult<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * PRODUCTION SERVER ACTION: Log a daily expense
 * Enforces Zod schema validation & database insertion
 */
export async function logDailyExpenseAction(rawInput: unknown): Promise<ActionResult> {
  const parsed = createDailyExpenseSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues.map((i) => i.message).join(', '),
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    // Graceful offline/local mode response
    return {
      success: true,
      data: {
        ...parsed.data,
        id: `local-${Date.now()}`,
        isSimulated: true,
      },
    };
  }

  const { data, error } = await supabase
    .from('daily_expenses')
    .insert([
      {
        household_id: parsed.data.householdId,
        title: parsed.data.title,
        category: parsed.data.category,
        amount: parsed.data.amount,
        logged_by_member_id: parsed.data.loggedByMemberId,
        expense_date: parsed.data.expenseDate,
      },
    ])
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/');
  return { success: true, data };
}

/**
 * PRODUCTION SERVER ACTION: Update a member's monthly income
 */
export async function updateMemberIncomeAction(rawInput: unknown): Promise<ActionResult> {
  const parsed = updateMemberIncomeSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues.map((i) => i.message).join(', '),
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { success: true, data: parsed.data };
  }

  const { error } = await supabase
    .from('household_members')
    .update({ monthly_income: parsed.data.monthlyIncome })
    .eq('id', parsed.data.memberId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/');
  return { success: true, data: parsed.data };
}

/**
 * PRODUCTION SERVER ACTION: Add a major commitment
 */
export async function addMajorExpenseAction(rawInput: unknown): Promise<ActionResult> {
  const parsed = createMajorExpenseSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues.map((i) => i.message).join(', '),
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return {
      success: true,
      data: { ...parsed.data, id: `local-major-${Date.now()}` },
    };
  }

  const { data, error } = await supabase
    .from('major_expenses')
    .insert([
      {
        household_id: parsed.data.householdId,
        title: parsed.data.title,
        category: parsed.data.category,
        amount: parsed.data.amount,
        paid_by_member_id: parsed.data.paidByMemberId,
        due_day: parsed.data.dueDay,
        is_paid: true,
      },
    ])
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/');
  return { success: true, data };
}
