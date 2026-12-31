'use client';

import React, { useState } from 'react';
import { MajorExpense, MajorExpenseCategory, FamilyMember } from '@/types/finance';
import { X, Plus, CheckCircle, Circle, ShieldCheck } from 'lucide-react';

interface MajorExpensesModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: MajorExpense[];
  members: FamilyMember[];
  onAddExpense: (expense: Omit<MajorExpense, 'id'>) => void;
  onTogglePaid: (id: string) => void;
  onDeleteExpense: (id: string) => void;
}

const categories: MajorExpenseCategory[] = [
  'Housing & Rent',
  'Staff & Maid',
  'Utilities & Bills',
  'SIP & Investments',
  'EMIs & Loans',
  'Education & Medical',
  'Other',
];

export const MajorExpensesModal: React.FC<MajorExpensesModalProps> = ({
  isOpen,
  onClose,
  expenses,
  members,
  onAddExpense,
  onTogglePaid,
  onDeleteExpense,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<MajorExpenseCategory>('Housing & Rent');
  const [paidByMemberId, setPaidByMemberId] = useState(members[0]?.id || '');
  const [dueDay, setDueDay] = useState('5');

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    const day = parseInt(dueDay, 10);
    if (!title.trim() || isNaN(amt) || amt <= 0) return;

    onAddExpense({
      title: title.trim(),
      amount: amt,
      category,
      paidByMemberId,
      dueDay: isNaN(day) ? 5 : day,
      isPaid: true,
    });

    setTitle('');
    setAmount('');
    setShowAddForm(false);
  };

  const getMemberName = (id: string) => members.find((m) => m.id === id)?.name || 'Family';

  const totalCommitted = expenses.reduce((acc, e) => acc + e.amount, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-5 sm:p-6 shadow-2xl dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <span>🏠 Major Household Commitments</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold">
                Total: ₹{totalCommitted.toLocaleString('en-IN')}
              </span>
            </h3>
            <p className="text-xs text-zinc-500">
              Fixed essentials & investments (Rent, Kamwali, Light bill, SIPs, etc.)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="my-4 overflow-y-auto flex-1 space-y-2 pr-1">
          {expenses.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/40 hover:bg-zinc-100/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onTogglePaid(item.id)}
                  className="text-emerald-600 dark:text-emerald-400"
                  title="Toggle Paid / Pending"
                >
                  {item.isPaid ? (
                    <CheckCircle className="w-5 h-5 fill-emerald-100 dark:fill-emerald-950" />
                  ) : (
                    <Circle className="w-5 h-5 text-zinc-400" />
                  )}
                </button>
                <div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-white">{item.title}</div>
                  <div className="text-[11px] text-zinc-500 flex items-center gap-1.5 mt-0.5">
                    <span className="font-medium text-indigo-600 dark:text-indigo-400">{item.category}</span>
                    <span>•</span>
                    <span>Paid by {getMemberName(item.paidByMemberId)}</span>
                    <span>•</span>
                    <span>Due Day {item.dueDay}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-zinc-900 dark:text-white">
                  ₹{item.amount.toLocaleString('en-IN')}
                </span>
                <button
                  onClick={() => onDeleteExpense(item.id)}
                  className="text-xs text-zinc-400 hover:text-rose-600 p-1 rounded-md"
                  title="Delete"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Form or Button */}
        {showAddForm ? (
          <form onSubmit={handleAdd} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-850 space-y-3">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              Add New Commitment
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Title (e.g. Society Maintenance, Cook)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Gas Cylinder, Cook, Gym"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Monthly Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="3000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MajorExpenseCategory)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Assigned Member (Who Pays)
                </label>
                <select
                  value={paidByMemberId}
                  onChange={(e) => setPaidByMemberId(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 text-xs rounded-lg text-zinc-600 hover:bg-zinc-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Save Commitment
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full py-2.5 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 flex items-center justify-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Another Major Commitment
          </button>
        )}
      </div>
    </div>
  );
};
