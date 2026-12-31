import React, { Suspense } from 'react';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { DashboardClient } from '@/components/DashboardClient';

async function AuthenticatedDashboard() {
  let userIdentifier: string | null = null;
  let familyName = 'My Family';

  const supabase = await createClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      userIdentifier = (user.user_metadata?.phone as string) || user.email || null;
      familyName = (user.user_metadata?.family_name as string) || familyName;
    }
  } else {
    const cookieStore = await cookies();
    const demoRaw = cookieStore.get('kutumb_demo_session')?.value;
    if (demoRaw) {
      try {
        const parsed = JSON.parse(demoRaw) as {
          identifier?: string;
          familyName?: string;
        };
        userIdentifier = parsed.identifier || null;
        familyName = parsed.familyName || familyName;
      } catch {
        // Ignore malformed cookie
      }
    }
  }

  return (
    <DashboardClient
      userIdentifier={userIdentifier}
      initialFamilyName={familyName}
    />
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
          <div className="text-sm font-semibold text-zinc-500 animate-pulse">
            Loading Family Finance Hub...
          </div>
        </div>
      }
    >
      <AuthenticatedDashboard />
    </Suspense>
  );
}
