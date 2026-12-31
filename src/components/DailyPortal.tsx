'use client';

import React from 'react';
import { DailyExpense, FamilyMember } from '@/types/finance';
import { FinancialSummary } from '@/utils/calculator';
import { AlertCircle, CheckCircle2, Clock, Trash2, Sparkles } from 'lucide-react';

interface DailyPortalProps {
  summary: FinancialSummary;
  members: FamilyMember[];
  dailyExpenses: DailyExpense[];
  currentDateStr: string;
  onDeleteDailyExpense: (id: string) => void;
}

export const DailyPortal: React.FC<DailyPortalProps> = ({
  summary,
  members,
  dailyExpenses,
  currentDateStr,
  onDeleteDailyExpense,
}) => {
  const todaysItems = dailyExpenses.filter((d) => d.date === currentDateStr);
  const percentSpent =
    summary.dailySafeLimit > 0
      ? Math.min(100, Math.round((summary.spentToday / summary.dailySafeLimit) * 100))
      : 0;

  const isOver = summary.spentToday > summary.dailySafeLimit && summary.dailySafeLimit > 0;
  const isWarning = !isOver && percentSpent >= 80;

  const getMemberName = (memberId: string) => {
    return members.find((m) => m.id === memberId)?.name || 'Family';
  };

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <span>📅 Today&apos;s Dynamic Allowance</span>
            {isOver ? (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                Over Budget
              </span>
            ) : isWarning ? (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                Near Limit
              </span>
            ) : (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                On Track
              </span>
            )}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Unspent daily limits automatically roll over and boost the remaining days of the month.
          </p>
        </div>
      </div>

      {/* Transparent Rollover Breakdown Strip (Feature #3) */}
      <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-800">
          <div className="text-[10px] font-semibold text-zinc-400 uppercase">Base Daily Limit</div>
          <div className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
            ₹{summary.baseDailyLimit.toLocaleString('en-IN')}
          </div>
        </div>

        <div
          className={`p-2.5 rounded-xl border ${
            summary.dailyRolloverDelta >= 0
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/70 dark:border-emerald-900/50'
              : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200/70 dark:border-rose-900/50'
          }`}
        >
          <div className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-emerald-600" />
            Month Rollover
          </div>
          <div
            className={`text-sm font-extrabold mt-0.5 ${
              summary.dailyRolloverDelta >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {summary.dailyRolloverDelta >= 0 ? '+' : '-'}₹
            {Math.abs(summary.dailyRolloverDelta).toLocaleString('en-IN')}/day
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900">
          <div className="text-[10px] font-semibold opacity-75 uppercase">Effective Today</div>
          <div className="text-sm font-extrabold mt-0.5">
            ₹{summary.dailySafeLimit.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Today's Gauge */}
      <div className="mt-3.5 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Safe Budget for Today</span>
            <div className="text-2xl font-extrabold text-zinc-900 dark:text-white">
              ₹{summary.dailySafeLimit.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">Spent Today</span>
              <div className="text-lg font-bold text-zinc-800 dark:text-zinc-200">
                ₹{summary.spentToday.toLocaleString('en-IN')}
              </div>
            </div>

            <div>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {isOver ? 'Exceeded by' : 'Remaining Today'}
              </span>
              <div
                className={`text-lg font-bold ${
                  isOver
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                ₹{Math.abs(summary.todayRemainingBalance).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
            <span>{percentSpent}% consumed</span>
            <span>Target: ₹{summary.dailySafeLimit.toLocaleString('en-IN')}</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOver
                  ? 'bg-rose-500'
                  : isWarning
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${percentSpent}%` }}
            />
          </div>
        </div>

        {/* Dynamic Recalibration Insight */}
        <div className="mt-3 flex items-start gap-2 text-xs text-zinc-600 dark:text-zinc-300 pt-2 border-t border-zinc-200/60 dark:border-zinc-700/60">
          {isOver ? (
            <>
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>
                Overspent today. Tomorrow&apos;s daily limit will automatically adjust down across the remaining {Math.max(1, summary.daysRemaining - 1)} days to keep your savings safe.
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                {summary.rolloverSavingsTotal > 0
                  ? `You saved ₹${summary.rolloverSavingsTotal.toLocaleString('en-IN')} from earlier days — adding +₹${summary.dailyRolloverDelta.toLocaleString('en-IN')}/day to your remaining ${summary.daysRemaining} days!`
                  : `You have ₹${Math.max(0, summary.todayRemainingBalance).toLocaleString('en-IN')} safe to spend today. Any unspent amount today will distribute across the rest of the month!`}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Today's Transactions List */}
      <div className="mt-4">
        <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
          Today&apos;s Logged Items ({todaysItems.length})
        </h3>

        {todaysItems.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-400 dark:text-zinc-500 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
            No expenses logged yet today. Use the 1-tap buttons above!
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {todaysItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-850 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/40 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 text-xs">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-zinc-900 dark:text-white">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                      <span>{item.category}</span>
                      <span>•</span>
                      <span>{getMemberName(item.loggedByMemberId)}</span>
                      <span>•</span>
                      <span>{item.timestamp}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </span>
                  <button
                    onClick={() => onDeleteDailyExpense(item.id)}
                    className="p-1 rounded-md text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
