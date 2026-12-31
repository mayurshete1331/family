'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { loginSchema, registerSchema } from '@/lib/validations/auth';

export interface AuthActionState {
  error?: string;
  success?: string;
}

interface DemoAccount {
  identifier: string;
  password: string;
  fullName: string;
  familyName: string;
}

const DEFAULT_DEMO_ACCOUNTS: DemoAccount[] = [
  {
    identifier: '8999468734',
    password: '123456',
    fullName: 'Mayur',
    familyName: 'My Family',
  },
];

function normalizeIdentifier(identifier: string): string {
  const cleaned = identifier.trim();
  if (cleaned.includes('@')) return cleaned.toLowerCase();
  const digits = cleaned.replace(/\D/g, '');
  // Normalize +91 / 0 prefix for 10-digit Indian mobile numbers
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

function toAuthEmail(identifier: string): string {
  const normalized = normalizeIdentifier(identifier);
  if (normalized.includes('@')) return normalized;
  return `${normalized}@phone.kutumb.app`;
}

async function getDemoAccounts(): Promise<DemoAccount[]> {
  const cookieStore = await cookies();
  const raw = cookieStore.get('kutumb_demo_accounts')?.value;
  if (!raw) return DEFAULT_DEMO_ACCOUNTS;
  try {
    const parsed = JSON.parse(raw) as DemoAccount[];
    return parsed.length > 0 ? parsed : DEFAULT_DEMO_ACCOUNTS;
  } catch {
    return DEFAULT_DEMO_ACCOUNTS;
  }
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    identifier: formData.get('identifier'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid credentials' };
  }

  const supabase = await createClient();

  // Local Demo Mode (when Supabase .env.local is not configured yet)
  if (!supabase) {
    const normalizedId = normalizeIdentifier(parsed.data.identifier);
    const accounts = await getDemoAccounts();
    const match = accounts.find(
      (a) =>
        normalizeIdentifier(a.identifier) === normalizedId &&
        a.password === parsed.data.password
    );

    if (!match) {
      return { error: 'Invalid phone/email or password.' };
    }

    const cookieStore = await cookies();
    cookieStore.set(
      'kutumb_demo_session',
      JSON.stringify({
        identifier: match.identifier,
        fullName: match.fullName,
        familyName: match.familyName,
      }),
      { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 30 }
    );
    redirect('/');
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: toAuthEmail(parsed.data.identifier),
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect('/');
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get('fullName'),
    familyName: formData.get('familyName'),
    identifier: formData.get('identifier'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid registration details' };
  }

  const supabase = await createClient();

  // Local Demo Mode (when Supabase .env.local is not configured yet)
  if (!supabase) {
    const normalizedId = normalizeIdentifier(parsed.data.identifier);
    const accounts = await getDemoAccounts();
    const exists = accounts.some(
      (a) => normalizeIdentifier(a.identifier) === normalizedId
    );
    if (exists) {
      return { error: 'An account with this phone number or email already exists.' };
    }

    const newAccount: DemoAccount = {
      identifier: normalizedId,
      password: parsed.data.password,
      fullName: parsed.data.fullName,
      familyName: parsed.data.familyName,
    };

    const cookieStore = await cookies();
    cookieStore.set('kutumb_demo_accounts', JSON.stringify([...accounts, newAccount]), {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    cookieStore.set(
      'kutumb_demo_session',
      JSON.stringify({
        identifier: newAccount.identifier,
        fullName: newAccount.fullName,
        familyName: newAccount.familyName,
      }),
      { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 30 }
    );
    redirect('/');
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const authEmail = toAuthEmail(parsed.data.identifier);

  const { data, error } = await supabase.auth.signUp({
    email: authEmail,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${appUrl}/auth/callback`,
      data: {
        full_name: parsed.data.fullName,
        family_name: parsed.data.familyName,
        phone: parsed.data.identifier.includes('@') ? null : parsed.data.identifier,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.session) {
    redirect('/');
  }

  return {
    success:
      'Account created! If email confirmation is enabled, check your inbox to activate your family account.',
  };
}

export async function signOutAction() {
  const cookieStore = await cookies();
  cookieStore.delete('kutumb_demo_session');

  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect('/login');
}
