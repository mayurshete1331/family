'use client';

import React, { useState } from 'react';
import { DaySpendingStatus, DailyExpense } from '@/types/finance';
import { Calendar, ChevronRight, X, Clock } from 'lucide-react';

interface CalendarHeatmapProps {
  days: DaySpendingStatus[];
  dailyExpenses: DailyExpense[];
  dailySafeLimit: number;
}

export const CalendarHeatmap: React.FC<CalendarHeatmapProps> = ({
  days,
  dailyExpenses,
  dailySafeLimit,
}) => {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const selectedDayItems = selectedDate
    ? dailyExpenses.filter((d) => d.date === selectedDate)
    : [];

  const selectedDayObj = selectedDate
    ? days.find((d) => d.date === selectedDate)
    : null;

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <span>🗓️ 30-Day Financial Heatmap</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Interactive
            </span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Click any day to see items bought. Green = Under budget, Red = Over daily safe limit.
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Safe</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Near Limit</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>Over</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full border border-dashed border-zinc-400" />
            <span>Upcoming</span>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="mt-4 grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2">
        {days.map((day) => {
          let bgClass = 'bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300';
          let indicatorClass = 'bg-zinc-300 dark:bg-zinc-700';

          if (day.isToday) {
            bgClass = 'ring-2 ring-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40 border-emerald-300';
          }

          if (day.isFuture) {
            bgClass = 'bg-zinc-50/30 dark:bg-zinc-850/20 border-dashed border-zinc-200 dark:border-zinc-800 opacity-60 text-zinc-400';
            indicatorClass = 'bg-transparent';
          } else if (day.status === 'safe') {
            indicatorClass = 'bg-emerald-500';
          } else if (day.status === 'warning') {
            indicatorClass = 'bg-amber-500';
          } else if (day.status === 'overspent') {
            indicatorClass = 'bg-rose-500';
          }

          return (
            <button
              key={day.date}
              onClick={() => setSelectedDate(day.date)}
              className={`p-2 rounded-xl border flex flex-col items-start justify-between min-h-[64px] text-left transition-all hover:scale-105 active:scale-95 ${bgClass}`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-[11px] font-bold">
                  {day.dayNumber}
                  {day.isToday && <span className="ml-1 text-[9px] text-emerald-600 font-extrabold">• Today</span>}
                </span>
                <span className={`w-2 h-2 rounded-full ${indicatorClass}`} />
              </div>

              <div className="mt-1 w-full truncate">
                {day.isFuture ? (
                  <span className="text-[10px] text-zinc-400">~₹{dailySafeLimit}</span>
                ) : (
                  <span className="text-[11px] font-extrabold text-zinc-900 dark:text-white">
                    ₹{day.spent.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Transaction Drawer / Modal */}
      {selectedDate && selectedDayObj && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Expenses for{' '}
                    {new Date(`${selectedDayObj.date}T00:00:00`).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Total Day Spend: ₹{selectedDayObj.spent.toLocaleString('en-IN')} vs Safe Limit ₹{dailySafeLimit.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDate(null)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 max-h-72 overflow-y-auto space-y-2">
              {selectedDayItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-400 dark:text-zinc-500">
                  {selectedDayObj.isFuture
                    ? 'Upcoming day. Projected daily allowance: ₹' + dailySafeLimit
                    : 'No expenses recorded on this day. Great saving day!'}
                </div>
              ) : (
                selectedDayItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/40 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-white">{item.title}</div>
                      <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{item.category}</span>
                        <span>•</span>
                        <span>{item.timestamp}</span>
                      </div>
                    </div>
                    <div className="font-bold text-zinc-900 dark:text-white">
                      ₹{item.amount.toLocaleString('en-IN')}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex justify-end">
              <button
                onClick={() => setSelectedDate(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
