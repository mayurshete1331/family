'use client';

import React, { useState } from 'react';
import { FutureGoal } from '@/types/finance';
import { calculateGoalMonthlyRequired, getMonthsRemaining } from '@/utils/calculator';
import { Target, Plus, Lock, Unlock, Trash2, Sparkles } from 'lucide-react';

interface FutureGoalsSectionProps {
  goals: FutureGoal[];
  referenceDateStr: string;
  todaySurplus: number;
  onAddGoal: (goal: Omit<FutureGoal, 'id'>) => void;
  onTopUpGoal: (goalId: string, amount: number) => void;
  onToggleLockGoal: (goalId: string) => void;
  onDeleteGoal: (goalId: string) => void;
}

export const FutureGoalsSection: React.FC<FutureGoalsSectionProps> = ({
  goals,
  referenceDateStr,
  todaySurplus,
  onAddGoal,
  onTopUpGoal,
  onToggleLockGoal,
  onDeleteGoal,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('0');
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 6);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [lockInBudget, setLockInBudget] = useState(true);

  const [topUpGoalId, setTopUpGoalId] = useState<string | null>(null);
  const [topUpAmount, setTopUpAmount] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(targetAmount);
    const saved = parseFloat(savedAmount) || 0;
    if (!title.trim() || isNaN(target) || target <= 0) return;

    onAddGoal({
      title: title.trim(),
      targetAmount: target,
      savedAmount: saved,
      targetDate,
      lockInMonthlyBudget: lockInBudget,
    });

    setTitle('');
    setTargetAmount('');
    setSavedAmount('0');
    setShowAddForm(false);
  };

  const handleTopUpSubmit = (goalId: string) => {
    const amt = parseFloat(topUpAmount);
    if (!isNaN(amt) && amt > 0) {
      onTopUpGoal(goalId, amt);
    }
    setTopUpGoalId(null);
    setTopUpAmount('');
  };

  const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
  const totalSaved = goals.reduce((acc, g) => acc + g.savedAmount, 0);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <span>🎯 Future Goal Savings (Sinking Funds)</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300">
              Saved ₹{totalSaved.toLocaleString('en-IN')} / ₹{totalTarget.toLocaleString('en-IN')}
            </span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Save monthly for big upcoming expenses (Vacation, Diwali, School Fees, Car Fund).
          </p>
        </div>

        <button
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-600 text-white hover:bg-cyan-700 transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Future Goal
        </button>
      </div>

      {/* Add Goal Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="mt-4 p-4 rounded-xl border border-cyan-200 dark:border-cyan-900/50 bg-cyan-50/40 dark:bg-cyan-950/20 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Goal Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Family Vacation, Diwali"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Target Amount (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="100000"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Already Saved (₹)
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={savedAmount}
                onChange={(e) => setSavedAmount(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Target Month
              </label>
              <input
                type="month"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={lockInBudget}
                onChange={(e) => setLockInBudget(e.target.checked)}
                className="rounded border-zinc-300 text-cyan-600"
              />
              <span>Auto-set aside monthly share before calculating Daily Safe Limit</span>
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 text-xs rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/60"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-cyan-600 text-white hover:bg-cyan-700"
              >
                Save Goal
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="mt-4 py-8 text-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 space-y-1.5">
          <Target className="w-6 h-6 text-zinc-300 dark:text-zinc-600 mx-auto" />
          <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            No future saving goals added yet.
          </p>
          <p className="text-[11px] text-zinc-400">
            Add goals like Vacation, School Admission, or Car Fund to auto-reserve monthly savings.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
            const monthsLeft = getMonthsRemaining(goal.targetDate, referenceDateStr);
            const monthlyNeeded = calculateGoalMonthlyRequired(goal, referenceDateStr);

            return (
              <div
                key={goal.id}
                className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-800/40 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-white">{goal.title}</h4>
                      <span className="text-[11px] text-zinc-500">
                        Target: {goal.targetDate} ({monthsLeft} mos left)
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onToggleLockGoal(goal.id)}
                        className={`p-1.5 rounded-lg text-xs transition-colors ${
                          goal.lockInMonthlyBudget
                            ? 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300'
                            : 'bg-zinc-200/70 text-zinc-500 dark:bg-zinc-700'
                        }`}
                        title={
                          goal.lockInMonthlyBudget
                            ? 'Locked into monthly budget'
                            : 'Not locked into monthly budget'
                        }
                      >
                        {goal.lockInMonthlyBudget ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          <Unlock className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => onDeleteGoal(goal.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-zinc-900 dark:text-white">
                        ₹{goal.savedAmount.toLocaleString('en-IN')}
                      </span>
                      <span className="text-zinc-500">
                        of ₹{goal.targetAmount.toLocaleString('en-IN')} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                      <div
                        className="h-full bg-cyan-600 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Monthly Needed + Top-Up */}
                <div className="pt-2.5 border-t border-zinc-200/60 dark:border-zinc-700/60 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-zinc-500">Monthly Set-Aside:</span>
                    <span className="font-bold text-cyan-700 dark:text-cyan-400">
                      ₹{monthlyNeeded.toLocaleString('en-IN')}/mo
                    </span>
                  </div>

                  {topUpGoalId === goal.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="1"
                        placeholder="Amount ₹"
                        value={topUpAmount}
                        onChange={(e) => setTopUpAmount(e.target.value)}
                        className="w-full px-2 py-1 text-xs rounded-lg border border-cyan-500 bg-white dark:bg-zinc-800"
                        autoFocus
                      />
                      <button
                        onClick={() => handleTopUpSubmit(goal.id)}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-cyan-600 text-white"
                      >
                        Add
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setTopUpGoalId(goal.id)}
                        className="flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-semibold bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                      >
                        + Add Money
                      </button>
                      {todaySurplus > 50 && pct < 100 && (
                        <button
                          onClick={() => onTopUpGoal(goal.id, todaySurplus)}
                          className="py-1.5 px-2.5 rounded-lg text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 flex items-center gap-1"
                          title="Sweep today's unspent daily allowance into this goal"
                        >
                          <Sparkles className="w-3 h-3" />
                          Sweep ₹{todaySurplus}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
