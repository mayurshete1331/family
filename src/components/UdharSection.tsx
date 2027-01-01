'use client';

import React, { useState } from 'react';
import { UdharRecord } from '@/types/finance';
import { HandCoins, Plus, CheckCircle2, MessageCircle, Trash2, AlertTriangle } from 'lucide-react';

interface UdharSectionProps {
  records: UdharRecord[];
  referenceDateStr: string;
  onAddRecord: (record: Omit<UdharRecord, 'id'>) => void;
  onRecoverAmount: (id: string, amount: number) => void;
  onDeleteRecord: (id: string) => void;
}

export const UdharSection: React.FC<UdharSectionProps> = ({
  records,
  referenceDateStr,
  onAddRecord,
  onRecoverAmount,
  onDeleteRecord,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [partyName, setPartyName] = useState('');
  const [amountGiven, setAmountGiven] = useState('');
  const [expectedDate, setExpectedDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [notes, setNotes] = useState('');

  const [recoveringId, setRecoveringId] = useState<string | null>(null);
  const [recoverInput, setRecoverInput] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amountGiven);
    if (!partyName.trim() || isNaN(amt) || amt <= 0) return;

    onAddRecord({
      partyName: partyName.trim(),
      amountGiven: amt,
      recoveredAmount: 0,
      expectedDate,
      notes: notes.trim() || undefined,
    });

    setPartyName('');
    setAmountGiven('');
    setNotes('');
    setShowAddForm(false);
  };

  const handlePartialRecover = (id: string) => {
    const amt = parseFloat(recoverInput);
    if (!isNaN(amt) && amt > 0) {
      onRecoverAmount(id, amt);
    }
    setRecoveringId(null);
    setRecoverInput('');
  };

  const pendingTotal = records.reduce(
    (acc, r) => acc + Math.max(0, r.amountGiven - r.recoveredAmount),
    0
  );

  const buildReminderUrl = (r: UdharRecord, remaining: number) => {
    const text = `Hi ${r.partyName}, gentle reminder regarding ₹${remaining.toLocaleString(
      'en-IN'
    )} pending${r.notes ? ` (${r.notes})` : ''}. Let me know once you are able to send it. Thanks!`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <span>🤝 Udhar &amp; Future Incoming Cashflow</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              Pending Recovery: ₹{pendingTotal.toLocaleString('en-IN')}
            </span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Track money lent, advances, or reimbursements without risking today&apos;s safe spending budget.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Udhar / Receivable
        </button>
      </div>

      {/* Add Udhar Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="mt-4 p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Person / Party Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh, Office Claim"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Amount Given (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="10000"
                value={amountGiven}
                onChange={(e) => setAmountGiven(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Expected Return Date
              </label>
              <input
                type="date"
                required
                value={expectedDate}
                onChange={(e) => setExpectedDate(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Notes (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Medical advance"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 text-xs rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/60"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 text-white hover:bg-amber-700"
            >
              Save Udhar
            </button>
          </div>
        </form>
      )}

      {/* Records List */}
      {records.length === 0 ? (
        <div className="mt-4 py-8 text-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 space-y-1.5">
          <HandCoins className="w-6 h-6 text-zinc-300 dark:text-zinc-600 mx-auto" />
          <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            No pending udhar or reimbursements.
          </p>
          <p className="text-[11px] text-zinc-400">
            Add money lent to friends, maid advances, or pending claims to track incoming cashflow.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {records.map((r) => {
            const remaining = Math.max(0, r.amountGiven - r.recoveredAmount);
            const isRecovered = remaining === 0;
            const isOverdue = !isRecovered && r.expectedDate < referenceDateStr;

            return (
              <div
                key={r.id}
                className="p-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-zinc-900 dark:text-white">
                      {r.partyName}
                    </span>
                    {isRecovered ? (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        Recovered ✓
                      </span>
                    ) : isOverdue ? (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Overdue ({r.expectedDate})
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        Expected {r.expectedDate}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    Given: <strong>₹{r.amountGiven.toLocaleString('en-IN')}</strong> • Recovered:{' '}
                    <strong>₹{r.recoveredAmount.toLocaleString('en-IN')}</strong>
                    {r.notes && <span> • {r.notes}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {!isRecovered && (
                    <>
                      <div className="text-right mr-1">
                        <div className="text-[10px] text-zinc-400">Pending</div>
                        <div className="text-sm font-extrabold text-amber-700 dark:text-amber-400">
                          ₹{remaining.toLocaleString('en-IN')}
                        </div>
                      </div>

                      {recoveringId === r.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="1"
                            max={remaining}
                            placeholder="₹"
                            value={recoverInput}
                            onChange={(e) => setRecoverInput(e.target.value)}
                            className="w-20 px-2 py-1 text-xs rounded-lg border border-emerald-500 bg-white dark:bg-zinc-800"
                            autoFocus
                          />
                          <button
                            onClick={() => handlePartialRecover(r.id)}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 text-white"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => setRecoveringId(r.id)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-100"
                          >
                            + Partial
                          </button>
                          <button
                            onClick={() => onRecoverAmount(r.id, remaining)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Mark Recovered
                          </button>
                          <a
                            href={buildReminderUrl(r, remaining)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 hover:bg-emerald-100"
                            title="Send Polite WhatsApp Reminder"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        </>
                      )}
                    </>
                  )}
                  <button
                    onClick={() => onDeleteRecord(r.id)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
