'use client';

import React, { useState } from 'react';
import { FamilyLoan } from '@/types/finance';
import { Landmark, Plus, CalendarClock, Trash2, CheckCircle2 } from 'lucide-react';

interface LoansSectionProps {
  loans: FamilyLoan[];
  onAddLoan: (loan: Omit<FamilyLoan, 'id'>) => void;
  onPayEmi: (loanId: string) => void;
  onDeleteLoan: (loanId: string) => void;
}

function formatTenureLeft(totalMonths: number): string {
  if (totalMonths <= 0) return 'Paid Off ✓';
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years > 0 && months > 0) return `${years} yr${years > 1 ? 's' : ''} ${months} mo${months > 1 ? 's' : ''} left`;
  if (years > 0) return `${years} yr${years > 1 ? 's' : ''} left`;
  return `${months} mo${months > 1 ? 's' : ''} left`;
}

export const LoansSection: React.FC<LoansSectionProps> = ({
  loans,
  onAddLoan,
  onPayEmi,
  onDeleteLoan,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [totalLoanAmount, setTotalLoanAmount] = useState('');
  const [remainingBalance, setRemainingBalance] = useState('');
  const [monthlyEmi, setMonthlyEmi] = useState('');
  const [yearsLeft, setYearsLeft] = useState('');
  const [extraMonthsLeft, setExtraMonthsLeft] = useState('0');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const total = parseFloat(totalLoanAmount);
    const remaining = parseFloat(remainingBalance || totalLoanAmount);
    const emi = parseFloat(monthlyEmi) || 0;
    const yrs = parseInt(yearsLeft || '0', 10);
    const mos = parseInt(extraMonthsLeft || '0', 10);
    const totalMonths = Math.max(0, yrs * 12 + mos);

    if (!title.trim() || isNaN(total) || total <= 0) return;

    onAddLoan({
      title: title.trim(),
      totalLoanAmount: total,
      remainingBalance: Math.max(0, remaining),
      monthlyEmi: emi,
      monthsLeft: totalMonths,
    });

    setTitle('');
    setTotalLoanAmount('');
    setRemainingBalance('');
    setMonthlyEmi('');
    setYearsLeft('');
    setExtraMonthsLeft('0');
    setShowAddForm(false);
  };

  const totalOriginal = loans.reduce((acc, l) => acc + l.totalLoanAmount, 0);
  const totalRemaining = loans.reduce((acc, l) => acc + l.remainingBalance, 0);
  const totalMonthlyEmi = loans.reduce((acc, l) => acc + (l.remainingBalance > 0 ? l.monthlyEmi : 0), 0);
  const maxMonthsLeft = loans.reduce((max, l) => Math.max(max, l.monthsLeft), 0);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <span>🏦 Family Loans &amp; Tenure Tracker</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
              Remaining: ₹{totalRemaining.toLocaleString('en-IN')}
            </span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Track total loan amount, remaining principal, monthly EMI, and exact years left to be debt-free.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Loan
        </button>
      </div>

      {/* Top Loan Summary Strip */}
      {loans.length > 0 && (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800">
            <div className="text-[10px] font-semibold text-zinc-400 uppercase">Total Loan Taken</div>
            <div className="text-base font-extrabold text-zinc-900 dark:text-white mt-0.5">
              ₹{totalOriginal.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40">
            <div className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 uppercase">Remaining Balance</div>
            <div className="text-base font-extrabold text-rose-700 dark:text-rose-300 mt-0.5">
              ₹{totalRemaining.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800">
            <div className="text-[10px] font-semibold text-zinc-400 uppercase">Total Monthly EMI</div>
            <div className="text-base font-extrabold text-zinc-900 dark:text-white mt-0.5">
              ₹{totalMonthlyEmi.toLocaleString('en-IN')}/mo
            </div>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200/60 dark:border-indigo-900/40">
            <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase">Debt-Free In</div>
            <div className="text-base font-extrabold text-indigo-700 dark:text-indigo-300 mt-0.5">
              {formatTenureLeft(maxMonthsLeft)}
            </div>
          </div>
        </div>
      )}

      {/* Add Loan Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="mt-4 p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/30 dark:bg-rose-950/20 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Loan Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Home Loan, Car Loan"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Total Loan Amount (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="3500000"
                value={totalLoanAmount}
                onChange={(e) => setTotalLoanAmount(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Remaining Balance (₹)
              </label>
              <input
                type="number"
                required
                min="0"
                placeholder="2800000"
                value={remainingBalance}
                onChange={(e) => setRemainingBalance(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Monthly EMI (₹)
              </label>
              <input
                type="number"
                required
                min="0"
                placeholder="32000"
                value={monthlyEmi}
                onChange={(e) => setMonthlyEmi(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Years Left
              </label>
              <input
                type="number"
                required
                min="0"
                max="40"
                placeholder="12"
                value={yearsLeft}
                onChange={(e) => setYearsLeft(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Extra Months Left (0-11)
              </label>
              <input
                type="number"
                min="0"
                max="11"
                placeholder="0"
                value={extraMonthsLeft}
                onChange={(e) => setExtraMonthsLeft(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 text-xs rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/60"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700"
            >
              Save Loan
            </button>
          </div>
        </form>
      )}

      {/* Loans List */}
      {loans.length === 0 ? (
        <div className="mt-4 py-8 text-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 space-y-1.5">
          <Landmark className="w-6 h-6 text-zinc-300 dark:text-zinc-600 mx-auto" />
          <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            No family loans added yet.
          </p>
          <p className="text-[11px] text-zinc-400">
            Add Home Loan, Car Loan, or Personal Loans to monitor total debt and years remaining.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {loans.map((loan) => {
            const paidPrincipal = Math.max(0, loan.totalLoanAmount - loan.remainingBalance);
            const paidPct =
              loan.totalLoanAmount > 0
                ? Math.min(100, Math.round((paidPrincipal / loan.totalLoanAmount) * 100))
                : 0;
            const isPaidOff = loan.remainingBalance <= 0 || loan.monthsLeft <= 0;

            return (
              <div
                key={loan.id}
                className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-800/40 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-white">{loan.title}</h4>
                      <div className="text-xs text-zinc-500 flex items-center gap-1.5 mt-0.5">
                        <CalendarClock className="w-3.5 h-3.5 text-indigo-500" />
                        <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                          {formatTenureLeft(loan.monthsLeft)}
                        </span>
                        <span>•</span>
                        <span>EMI ₹{loan.monthlyEmi.toLocaleString('en-IN')}/mo</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteLoan(loan.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600"
                      title="Delete Loan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Principal Progress */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Paid: ₹{paidPrincipal.toLocaleString('en-IN')} ({paidPct}%)
                      </span>
                      <span className="font-bold text-rose-600 dark:text-rose-400">
                        Left: ₹{loan.remainingBalance.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-rose-100 dark:bg-rose-950/60 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                        style={{ width: `${paidPct}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-zinc-400 mt-1 text-right">
                      Total Loan Amount: ₹{loan.totalLoanAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {!isPaidOff && (
                  <button
                    onClick={() => onPayEmi(loan.id)}
                    className="w-full py-1.5 px-3 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-emerald-50 hover:border-emerald-300 dark:hover:bg-emerald-950/40 text-zinc-800 dark:text-zinc-200 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Record This Month&apos;s EMI (-1 mo)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
