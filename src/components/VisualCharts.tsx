'use client';

import React, { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { FinancialSummary, MemberContributionResult } from '@/utils/calculator';
import { MajorExpense, DailyExpense } from '@/types/finance';
import { PieChart as PieIcon, BarChart3, TrendingUp } from 'lucide-react';

interface VisualChartsProps {
  summary: FinancialSummary;
  splits: MemberContributionResult[];
  majorExpenses: MajorExpense[];
  dailyExpenses: DailyExpense[];
}

export const VisualCharts: React.FC<VisualChartsProps> = ({
  summary,
  splits,
  majorExpenses,
  dailyExpenses,
}) => {
  const [activeTab, setActiveTab] = useState<'donut' | 'members' | 'trajectory'>('donut');

  // 1. Donut Data: Where the money goes
  const sipTotal = majorExpenses
    .filter((e) => e.category === 'SIP & Investments')
    .reduce((acc, e) => acc + e.amount, 0);

  const fixedEssentialsTotal = majorExpenses
    .filter((e) => e.category !== 'SIP & Investments')
    .reduce((acc, e) => acc + e.amount, 0);

  const dailyTotal = summary.totalDailySpent;
  const goalsTotal = summary.totalMonthlyGoalAllocation;
  const emergencyShield = summary.emergencyBufferAmount;
  const remainingProjected = Math.max(
    0,
    summary.projectedMonthEndSavings - emergencyShield - goalsTotal
  );

  const donutData = [
    { name: 'SIP & Wealth Investments', value: sipTotal, color: '#10b981' },
    { name: 'Fixed Bills (Rent, Maid, Power)', value: fixedEssentialsTotal, color: '#6366f1' },
    { name: 'Future Goals Locked', value: goalsTotal, color: '#0ea5e9' },
    { name: 'Daily Spends (Food, Petrol)', value: dailyTotal, color: '#f59e0b' },
    { name: '10% Emergency Cushion', value: emergencyShield, color: '#ec4899' },
    { name: 'Free Cash / Bonus Savings', value: remainingProjected, color: '#06b6d4' },
  ].filter((d) => d.value > 0);

  // 2. Member Dual Comparison Data (Rupees + % of Salary)
  const memberData = splits.map((s) => {
    const spentPct =
      s.member.monthlyIncome > 0
        ? Math.min(100, Math.round((s.totalSpentForFamily / s.member.monthlyIncome) * 100))
        : 0;
    const keptPct = Math.max(0, 100 - spentPct);

    return {
      name: s.member.name.split(' ')[0],
      'Paid for Family': s.totalSpentForFamily,
      'Fair Share Target': s.fairShareAmount,
      'Personal Cash Left': Math.max(0, s.personalMoneyLeft),
      'Spent (% of Salary)': spentPct,
      'Kept (% of Salary)': keptPct,
    };
  });

  const topRupeeSpender =
    splits.length > 0
      ? [...splits].sort((a, b) => b.totalSpentForFamily - a.totalSpentForFamily)[0]
      : null;

  const topPercentSpender =
    splits.length > 0
      ? [...splits].sort((a, b) => {
          const pctA = a.member.monthlyIncome > 0 ? a.totalSpentForFamily / a.member.monthlyIncome : 0;
          const pctB = b.member.monthlyIncome > 0 ? b.totalSpentForFamily / b.member.monthlyIncome : 0;
          return pctB - pctA;
        })[0]
      : null;

  // 3. Trajectory Data (Cumulative Spend Day 1 to 30)
  const trajectoryData = [];
  let runningCumulative = 0;
  const idealDailyRate = summary.dailySafeLimit;

  const now = new Date();
  const chartYear = now.getFullYear();
  const chartMonthStr = String(now.getMonth() + 1).padStart(2, '0');

  for (let day = 1; day <= summary.daysInMonth; day++) {
    const dayStr = day < 10 ? `0${day}` : `${day}`;
    const dateStr = `${chartYear}-${chartMonthStr}-${dayStr}`;
    const dayItems = dailyExpenses.filter((d) => d.date === dateStr);
    const daySpend = dayItems.reduce((acc, d) => acc + d.amount, 0);

    const isPastOrToday = day <= summary.currentDay;
    if (isPastOrToday) {
      runningCumulative += daySpend;
    }

    trajectoryData.push({
      day: `D${day}`,
      'Ideal Safe Ceiling': Math.round(idealDailyRate * day),
      'Actual Cumulative Spent': isPastOrToday ? runningCumulative : null,
    });
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <span>📊 Family Financial Intelligence</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Interactive Charts
            </span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Visual clarity on who contributes, what eats your income, and monthly trajectory.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
          <button
            onClick={() => setActiveTab('donut')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'donut'
                ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <PieIcon className="w-3.5 h-3.5" />
            Where Money Goes
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'members'
                ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Member Splits
          </button>
          <button
            onClick={() => setActiveTab('trajectory')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'trajectory'
                ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Daily Trajectory
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="mt-5 min-h-[300px] flex items-center justify-center">
        {activeTab === 'donut' && (
          <div className="w-full flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="w-full md:w-1/2 h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    innerRadius={70}
                    outerRadius={105}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {donutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown) => [
                      `₹${Number(val || 0).toLocaleString('en-IN')}`,
                      'Amount',
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full md:w-1/2 space-y-2.5">
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">
                Monthly Inflow Breakdown (₹{summary.totalIncome.toLocaleString('en-IN')})
              </span>
              {donutData.map((item) => {
                const percent =
                  summary.totalIncome > 0
                    ? Math.round((item.value / summary.totalIncome) * 100)
                    : 0;
                return (
                  <div
                    key={item.name}
                    className="flex items-center justify-between p-2 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-white">
                      <span>₹{item.value.toLocaleString('en-IN')}</span>
                      <span className="text-[10px] font-semibold text-zinc-400">({percent}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'members' && (
          <div className="w-full space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Chart: Actual Rupees (₹) */}
              <div className="p-3.5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/20">
                <div className="mb-2">
                  <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                    1. Actual Amount in Rupees (₹)
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Who paid more ₹ in total vs their Fair Share target
                  </p>
                </div>
                <div className="w-full h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={memberData} margin={{ top: 10, right: 16, left: 4, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                      <Tooltip
                        formatter={(val: unknown) => [
                          `₹${Number(val || 0).toLocaleString('en-IN')}`,
                        ]}
                      />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="Paid for Family" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Fair Share Target" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Personal Cash Left" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Right Chart: % of Own Salary (0-100%) */}
              <div className="p-3.5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/20">
                <div className="mb-2">
                  <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                    2. Compared to Own Salary (% Load)
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Percentage of each person&apos;s own salary spent on family vs kept
                  </p>
                </div>
                <div className="w-full h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={memberData} margin={{ top: 10, right: 16, left: 4, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11 }} />
                      <Tooltip
                        formatter={(val: unknown) => [`${Number(val || 0)}%`]}
                      />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="Spent (% of Salary)" stackId="pct" fill="#f43f5e" radius={[0, 0, 4, 4]} />
                      <Bar dataKey="Kept (% of Salary)" stackId="pct" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Dual Insight Banner */}
            {topRupeeSpender && topPercentSpender && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/40 text-indigo-950 dark:text-indigo-200">
                  💰 <strong>In Rupees (₹):</strong>{' '}
                  <strong>{topRupeeSpender.member.name}</strong> spent the most overall (
                  <strong>₹{topRupeeSpender.totalSpentForFamily.toLocaleString('en-IN')}</strong>).
                </div>
                <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40 text-rose-950 dark:text-rose-200">
                  📊 <strong>Compared to Salary (%):</strong>{' '}
                  <strong>{topPercentSpender.member.name}</strong> spent the highest share of their own salary (
                  <strong>
                    {topPercentSpender.member.monthlyIncome > 0
                      ? Math.round(
                          (topPercentSpender.totalSpentForFamily /
                            topPercentSpender.member.monthlyIncome) *
                            100
                        )
                      : 0}
                    %
                  </strong>
                  ).
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'trajectory' && (
          <div className="w-full h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trajectoryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v) => `₹${v / 1000}k`} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val: unknown) => [
                    `₹${Number(val || 0).toLocaleString('en-IN')}`,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="Ideal Safe Ceiling"
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  fill="none"
                />
                <Area
                  type="monotone"
                  dataKey="Actual Cumulative Spent"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorSpent)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
