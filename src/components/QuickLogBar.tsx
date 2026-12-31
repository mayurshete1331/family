'use client';

import React, { useState } from 'react';
import { Coffee, Apple, Fuel, ShoppingBag, Utensils, Plus, Check } from 'lucide-react';
import { FamilyMember, DailyCategory } from '@/types/finance';

interface QuickLogBarProps {
  members: FamilyMember[];
  onAddDailyExpense: (expense: {
    title: string;
    amount: number;
    category: DailyCategory;
    loggedByMemberId: string;
  }) => void;
}

const quickPresets: Array<{
  label: string;
  amount: number;
  category: DailyCategory;
  icon: React.ReactNode;
  color: string;
}> = [
  {
    label: 'Chai & Snacks',
    amount: 50,
    category: 'Chai & Snacks',
    icon: <Coffee className="w-4 h-4" />,
    color: 'hover:border-amber-400 hover:bg-amber-50/50 dark:hover:bg-amber-950/30 text-amber-700 dark:text-amber-400',
  },
  {
    label: 'Veggies & Milk',
    amount: 100,
    category: 'Vegetables & Fruits',
    icon: <Apple className="w-4 h-4" />,
    color: 'hover:border-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400',
  },
  {
    label: 'Petrol / Auto',
    amount: 200,
    category: 'Petrol & Auto',
    icon: <Fuel className="w-4 h-4" />,
    color: 'hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 text-blue-700 dark:text-blue-400',
  },
  {
    label: 'Groceries',
    amount: 500,
    category: 'Milk & Groceries',
    icon: <ShoppingBag className="w-4 h-4" />,
    color: 'hover:border-purple-400 hover:bg-purple-50/50 dark:hover:bg-purple-950/30 text-purple-700 dark:text-purple-400',
  },
  {
    label: 'Dine Out / Swiggy',
    amount: 1000,
    category: 'Dining & Swiggy',
    icon: <Utensils className="w-4 h-4" />,
    color: 'hover:border-rose-400 hover:bg-rose-50/50 dark:hover:bg-rose-950/30 text-rose-700 dark:text-rose-400',
  },
];

export const QuickLogBar: React.FC<QuickLogBarProps> = ({ members, onAddDailyExpense }) => {
  const [selectedMemberId, setSelectedMemberId] = useState<string>(members[0]?.id || '');
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [customCategory, setCustomCategory] = useState<DailyCategory>('Milk & Groceries');
  const [justLogged, setJustLogged] = useState<string | null>(null);

  const handleQuickAdd = (preset: typeof quickPresets[0]) => {
    onAddDailyExpense({
      title: preset.label,
      amount: preset.amount,
      category: preset.category,
      loggedByMemberId: selectedMemberId,
    });
    setJustLogged(preset.label);
    setTimeout(() => setJustLogged(null), 1500);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(customAmount);
    if (!customTitle.trim() || isNaN(amountNum) || amountNum <= 0) return;

    onAddDailyExpense({
      title: customTitle.trim(),
      amount: amountNum,
      category: customCategory,
      loggedByMemberId: selectedMemberId,
    });

    setCustomTitle('');
    setCustomAmount('');
    setShowCustomModal(false);
  };

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <span>⚡ 1-Tap Speed Logging</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              ₹0 Free Feature
            </span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Tap a button to instantly log everyday family spends in 1 second.
          </p>
        </div>

        {/* Member selector */}
        <div className="flex items-center gap-1.5 self-stretch sm:self-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs text-zinc-400 dark:text-zinc-500 whitespace-nowrap mr-1">Paid by:</span>
          {members.map((member) => {
            const isSelected = selectedMemberId === member.id;
            return (
              <button
                key={member.id}
                onClick={() => setSelectedMemberId(member.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
              >
                {member.name.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preset Chips */}
      <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
        {quickPresets.map((preset) => {
          const isJustAdded = justLogged === preset.label;
          return (
            <button
              key={preset.label}
              onClick={() => handleQuickAdd(preset)}
              className={`flex flex-col items-start justify-between p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/40 text-left transition-all active:scale-95 ${preset.color} ${
                isJustAdded ? 'ring-2 ring-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : ''
              }`}
            >
              <div className="flex items-center justify-between w-full mb-2">
                <span className="p-1.5 rounded-lg bg-white dark:bg-zinc-700 shadow-xs">
                  {isJustAdded ? <Check className="w-4 h-4 text-emerald-600" /> : preset.icon}
                </span>
                <span className="text-xs font-bold text-zinc-900 dark:text-white">
                  ₹{preset.amount}
                </span>
              </div>
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate w-full">
                {preset.label}
              </span>
            </button>
          );
        })}

        {/* Custom Entry Button */}
        <button
          onClick={() => setShowCustomModal(true)}
          className="flex flex-col items-center justify-center p-3 rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-all active:scale-95"
        >
          <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 mb-1">
            <Plus className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
          </div>
          <span className="text-xs font-semibold">Custom</span>
        </button>
      </div>

      {/* Custom Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-3">
              Add Custom Daily Expense
            </h3>
            <form onSubmit={handleCustomSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Description / Item
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Electrician, Water jars, Medicine"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="350"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Category
                  </label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as DailyCategory)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Milk & Groceries">Milk & Groceries</option>
                    <option value="Vegetables & Fruits">Vegetables & Fruits</option>
                    <option value="Chai & Snacks">Chai & Snacks</option>
                    <option value="Petrol & Auto">Petrol & Auto</option>
                    <option value="Dining & Swiggy">Dining & Swiggy</option>
                    <option value="Shopping & Misc">Shopping & Misc</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-3.5 py-2 text-xs font-medium rounded-xl text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-xs"
                >
                  Add Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
