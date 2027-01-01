'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Share2,
  Sparkles,
  ShieldCheck,
  HeartHandshake,
  LogIn,
  LogOut,
  Edit3,
  Check,
} from 'lucide-react';
import { FinancialSummary, generateWhatsAppShareUrl } from '@/utils/calculator';
import { signOutAction } from '@/actions/auth';

interface HeaderProps {
  summary: FinancialSummary;
  familyName: string;
  onUpdateFamilyName: (newName: string) => void;
  onOpenAddModal: () => void;
  userEmail?: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  summary,
  familyName,
  onUpdateFamilyName,
  onOpenAddModal,
  userEmail,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(familyName);
  const whatsappUrl = generateWhatsAppShareUrl(summary, familyName);

  const startEdit = () => {
    setDraftName(familyName);
    setIsEditingName(true);
  };

  const saveEdit = () => {
    const trimmed = draftName.trim();
    if (trimmed.length >= 2) {
      onUpdateFamilyName(trimmed);
    }
    setIsEditingName(false);
  };

  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-40 dark:border-zinc-800 dark:bg-zinc-950/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Brand & Family Title */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                {isEditingName ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit();
                        if (e.key === 'Escape') setIsEditingName(false);
                      }}
                      className="px-2 py-0.5 text-sm font-bold rounded-lg border border-emerald-500 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-hidden w-40"
                      autoFocus
                    />
                    <button
                      onClick={saveEdit}
                      className="p-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                      title="Save Family Name"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                      {familyName}
                    </h1>
                    <button
                      onClick={startEdit}
                      className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      title="Edit Family Name"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/50">
                  <ShieldCheck className="w-3 h-3" />
                  {userEmail ? 'Cloud Sync' : 'Live Sync'}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} • Day {summary.currentDay} of {summary.daysInMonth} ({summary.daysRemaining} days left)
              </p>
            </div>
          </div>

          {/* Quick Share on Mobile */}
          <div className="flex items-center gap-2 sm:hidden">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
              title="Share to WhatsApp"
            >
              <Share2 className="w-4 h-4" />
            </a>
            {!userEmail && (
              <Link
                href="/login"
                className="inline-flex items-center justify-center p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200"
                title="Sign In"
              >
                <LogIn className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition-all shadow-sm shadow-emerald-600/25"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share WhatsApp Daily Brief
          </a>

          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 active:scale-95 transition-all shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Manage Commitments
          </button>

          {userEmail ? (
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title={`Signed in as ${userEmail}`}
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </form>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              Login / Register
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
