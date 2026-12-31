'use client';

import React from 'react';
import { FinancialSummary } from '@/utils/calculator';

interface MoneyWaterfallProps {
  summary: FinancialSummary;
}

export const MoneyWaterfall: React.FC<MoneyWaterfallProps> = ({ summary }) => {
  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mr-1">
          Monthly Waterfall:
        </span>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 font-medium">
          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold">
            Inflow ₹{summary.totalIncome.toLocaleString('en-IN')}
          </span>
          <span className="text-zinc-400 font-bold">−</span>
          <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold">
            Bills &amp; SIP ₹{summary.totalMajorExpenses.toLocaleString('en-IN')}
          </span>
          <span className="text-zinc-400 font-bold">−</span>
          <span className="px-2.5 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 font-semibold">
            Goals ₹{summary.totalMonthlyGoalAllocation.toLocaleString('en-IN')}
          </span>
          <span className="text-zinc-400 font-bold">−</span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-semibold">
            10% Shield ₹{summary.emergencyBufferAmount.toLocaleString('en-IN')}
          </span>
          <span className="text-zinc-400 font-bold">=</span>
          <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold">
            Daily Pool ₹{summary.discretionaryPool.toLocaleString('en-IN')}
          </span>
          <span className="text-zinc-400 font-bold">→</span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold shadow-xs">
            ₹{summary.dailySafeLimit.toLocaleString('en-IN')}/day
          </span>
        </div>
      </div>
    </div>
  );
};
