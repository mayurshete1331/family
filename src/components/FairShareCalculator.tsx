'use client';

import React, { useState } from 'react';
import { FamilyMember, MajorExpense, DailyExpense } from '@/types/finance';
import {
  calculateFairShareSplits,
  calculateSettlements,
  MemberContributionResult,
} from '@/utils/calculator';
import { Scale, Wallet, ArrowRightLeft, Edit3, Check, UserPlus, Trash2, CheckCircle2 } from 'lucide-react';

interface FairShareCalculatorProps {
  members: FamilyMember[];
  majorExpenses: MajorExpense[];
  dailyExpenses: DailyExpense[];
  onUpdateMemberIncome: (memberId: string, newIncome: number) => void;
  onAddMember: (member: Omit<FamilyMember, 'id'>) => void;
  onDeleteMember: (memberId: string) => void;
}

const AVATAR_COLORS = [
  'bg-emerald-500 text-white',
  'bg-indigo-500 text-white',
  'bg-amber-500 text-white',
  'bg-rose-500 text-white',
  'bg-cyan-500 text-white',
];

export const FairShareCalculator: React.FC<FairShareCalculatorProps> = ({
  members,
  majorExpenses,
  dailyExpenses,
  onUpdateMemberIncome,
  onAddMember,
  onDeleteMember,
}) => {
  const splits = calculateFairShareSplits(members, majorExpenses, dailyExpenses);
  const settlements = calculateSettlements(splits);

  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [tempIncome, setTempIncome] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState('Self');
  const [newIncome, setNewIncome] = useState('');

  const startEdit = (m: FamilyMember) => {
    setEditingMemberId(m.id);
    setTempIncome(m.monthlyIncome.toString());
  };

  const saveEdit = (memberId: string) => {
    const num = parseFloat(tempIncome);
    if (!isNaN(num) && num >= 0) {
      onUpdateMemberIncome(memberId, num);
    }
    setEditingMemberId(null);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const incomeNum = parseFloat(newIncome);
    if (!newName.trim() || isNaN(incomeNum) || incomeNum < 0) return;

    onAddMember({
      name: newName.trim(),
      relation: newRelation,
      monthlyIncome: incomeNum,
      avatarColor: AVATAR_COLORS[members.length % AVATAR_COLORS.length],
    });

    setNewName('');
    setNewRelation('Spouse');
    setNewIncome('');
    setShowAddForm(false);
  };

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 flex flex-col justify-between">
      <div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <span>⚖️ Member-Wise Split &amp; Settlement</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                Bills + Daily Spends
              </span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              See what each member earned, paid for the family, and keeps personally.
            </p>
          </div>

          <button
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Member
          </button>
        </div>

        {/* Add Member Inline Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddSubmit}
            className="mt-4 p-4 rounded-xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Member Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter member name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Relation
                </label>
                <select
                  value={newRelation}
                  onChange={(e) => setNewRelation(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
                >
                  <option value="Self">Self</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Monthly Income (₹)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="50000"
                  value={newIncome}
                  onChange={(e) => setNewIncome(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 text-xs rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Save Member
              </button>
            </div>
          </form>
        )}

        {/* Member Horizontal Cards List */}
        {splits.length === 0 ? (
          <div className="mt-4 py-10 text-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 space-y-2">
            <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              No family members added yet.
            </p>
            <p className="text-[11px] text-zinc-400">
              Click &quot;Add Member&quot; above to add yourself, spouse, or parents.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {splits.map((split: MemberContributionResult) => {
              const {
                member,
                incomeRatioPercent,
                fairShareAmount,
                majorPaidAmount,
                dailyPaidAmount,
                totalSpentForFamily,
                netBalance,
                personalMoneyLeft,
              } = split;
              const isEditing = editingMemberId === member.id;
              const paidBarWidth =
                member.monthlyIncome > 0
                  ? Math.min(100, Math.round((totalSpentForFamily / member.monthlyIncome) * 100))
                  : 0;

              return (
                <div
                  key={member.id}
                  className="p-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-800/40 flex flex-col gap-3"
                >
                  {/* Top Row: Identity + Monthly Earned + Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-9 h-9 rounded-lg ${member.avatarColor} flex items-center justify-center font-bold text-xs shadow-xs shrink-0`}>
                        {member.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                          {member.name}
                        </h4>
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                          {member.relation} • Earns {incomeRatioPercent}% of family total
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                      <div className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400">
                          Earned
                        </span>
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-bold">₹</span>
                            <input
                              type="number"
                              value={tempIncome}
                              onChange={(e) => setTempIncome(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveEdit(member.id);
                              }}
                              className="w-24 text-xs font-bold px-1.5 py-0.5 rounded border border-emerald-500 bg-emerald-50/30 text-zinc-900 dark:text-white focus:outline-hidden"
                              autoFocus
                            />
                          </div>
                        ) : (
                          <span className="text-sm font-extrabold text-zinc-900 dark:text-white">
                            ₹{member.monthlyIncome.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => (isEditing ? saveEdit(member.id) : startEdit(member))}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-700 transition-colors"
                        title="Edit Salary"
                      >
                        {isEditing ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Edit3 className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => onDeleteMember(member.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="Remove Member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Visual Contribution Progress Bar */}
                  <div className="w-full h-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                      style={{ width: `${paidBarWidth}%` }}
                    />
                  </div>

                  {/* Simple 3-Number View + Fair Share */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-zinc-400 whitespace-nowrap">
                        Paid for Family
                      </span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        ₹{totalSpentForFamily.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        Bills ₹{majorPaidAmount.toLocaleString('en-IN')} + Daily ₹{dailyPaidAmount.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex flex-col">
                      <span className="text-[10px] text-zinc-400 flex items-center gap-1 whitespace-nowrap">
                        <Scale className="w-3 h-3" />
                        Fair Share ({incomeRatioPercent}%)
                      </span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                        ₹{fairShareAmount.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex flex-col">
                      <span className="text-[10px] text-zinc-400 whitespace-nowrap">
                        Split Status
                      </span>
                      {Math.abs(netBalance) < 10 ? (
                        <span className="text-[11px] font-semibold text-emerald-600">Balanced ✓</span>
                      ) : netBalance > 0 ? (
                        <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                          Paid +₹{netBalance.toLocaleString('en-IN')} extra
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                          Short by ₹{Math.abs(netBalance).toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col">
                      <span className="text-[10px] text-zinc-400 flex items-center gap-1 whitespace-nowrap">
                        <Wallet className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        Personal Cash Left
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        ₹{personalMoneyLeft.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Plain-English Settlement Box */}
      {splits.length >= 2 && (
        <div className="mt-4 p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900/40 text-xs text-indigo-950 dark:text-indigo-200">
          {settlements.length === 0 ? (
            <div className="flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>All family expenses are fairly balanced according to each member&apos;s salary!</span>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-indigo-800 dark:text-indigo-300">
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>How to Balance Fairly:</span>
              </div>
              {settlements.map((s, idx) => (
                <div key={idx} className="text-xs">
                  👉 <strong>{s.fromName}</strong> transfers{' '}
                  <strong className="text-indigo-700 dark:text-indigo-300">
                    ₹{s.amount.toLocaleString('en-IN')}
                  </strong>{' '}
                  to <strong>{s.toName}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
