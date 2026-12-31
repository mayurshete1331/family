'use client';

import React from 'react';
import { ArrowDownRight, ArrowUpRight, Shield, Zap, TrendingUp } from 'lucide-react';
import { FinancialSummary } from '@/utils/calculator';
import { FamilyMember } from '@/types/finance';

interface SummaryCardsProps {
  summary: FinancialSummary;
  members: FamilyMember[];
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ summary, members }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Household Inflow */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Total Family Inflow</span>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            ₹{summary.totalIncome.toLocaleString('en-IN')}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <span>{members.length} contributors</span>
            <span>•</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">100% active</span>
          </div>
        </div>
      </div>

      {/* 2. Major Fixed Commitments */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Major Commitments</span>
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <ArrowDownRight className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            ₹{summary.totalMajorExpenses.toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Rent, Kamwali, Light bill, SIPs
          </p>
        </div>
      </div>

      {/* 3. Emergency Cushion Shield (10%) */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-200/70 bg-gradient-to-br from-amber-50/50 to-orange-50/30 p-5 shadow-xs dark:border-amber-900/50 dark:from-amber-950/20 dark:to-orange-950/10 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-amber-800 dark:text-amber-300">10% Emergency Shield</span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Shield className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold tracking-tight text-amber-950 dark:text-amber-200">
            ₹{summary.emergencyBufferAmount.toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-xs text-amber-800/80 dark:text-amber-400/80">
            Untouchable safety cushion for surprises
          </p>
        </div>
      </div>

      {/* 4. Dynamic Daily Safe Limit */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-300/80 bg-gradient-to-br from-emerald-500 to-teal-700 p-5 text-white shadow-md shadow-emerald-500/20">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-100 uppercase tracking-wider">
            Daily Safe Limit
          </span>
          <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
            <Zap className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-3xl font-extrabold tracking-tight">
            ₹{summary.dailySafeLimit.toLocaleString('en-IN')}
            <span className="text-sm font-normal text-emerald-100">/day</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-100">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Recalculated daily for {summary.daysRemaining} days left</span>
          </div>
        </div>
      </div>
    </div>
  );
};
