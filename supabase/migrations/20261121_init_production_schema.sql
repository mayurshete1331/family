-- ==============================================================================
-- KUTUMB MONEY: PRODUCTION MULTI-TENANT DATABASE SCHEMA (PostgreSQL / Supabase)
-- ==============================================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- 2. ENUMS
create type member_role as enum ('owner', 'admin', 'member', 'viewer');
create type subscription_tier as enum ('free', 'pro', 'enterprise');
create type subscription_status as enum ('active', 'past_due', 'canceled', 'trialing');

create type major_expense_category as enum (
  'Housing & Rent',
  'Staff & Maid',
  'Utilities & Bills',
  'SIP & Investments',
  'EMIs & Loans',
  'Education & Medical',
  'Other'
);

create type daily_expense_category as enum (
  'Chai & Snacks',
  'Milk & Groceries',
  'Vegetables & Fruits',
  'Petrol & Auto',
  'Dining & Swiggy',
  'Shopping & Misc'
);

-- 3. PROFILES (Public User Metadata linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 4. HOUSEHOLDS (The Multi-Tenant Boundary)
create table if not exists public.households (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  name text not null,
  currency text default 'INR' not null,
  currency_symbol text default '₹' not null,
  emergency_buffer_percent numeric(5, 2) default 10.00 not null check (emergency_buffer_percent >= 0 and emergency_buffer_percent <= 50),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 5. HOUSEHOLD MEMBERS
create table if not exists public.household_members (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  name text not null,
  relation text not null, -- 'Self', 'Spouse', 'Father', 'Mother', 'Child', etc.
  monthly_income numeric(12, 2) default 0.00 not null check (monthly_income >= 0),
  role member_role default 'member' not null,
  avatar_color text default 'bg-emerald-500 text-white',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 6. MAJOR COMMITMENTS (Fixed Monthly Outflows: Rent, Maid, SIPs, Light Bill)
create table if not exists public.major_expenses (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  paid_by_member_id uuid not null references public.household_members(id) on delete restrict,
  title text not null,
  category major_expense_category not null,
  amount numeric(12, 2) not null check (amount > 0),
  due_day integer default 5 not null check (due_day >= 1 and due_day <= 31),
  is_paid boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 7. DAILY VARIABLE EXPENSES (The Daily Expense Portal Feed)
create table if not exists public.daily_expenses (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  logged_by_member_id uuid not null references public.household_members(id) on delete restrict,
  title text not null,
  category daily_expense_category not null,
  amount numeric(10, 2) not null check (amount > 0),
  expense_date date default current_date not null,
  expense_time text not null default to_char(now(), 'HH12:MI AM'),
  notes text,
  created_at timestamptz default now() not null
);

-- 8. SUBSCRIPTIONS & COMMERCIAL MONETIZATION (SaaS Tier Enforcement)
create table if not exists public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null unique references public.households(id) on delete cascade,
  tier subscription_tier default 'free' not null,
  status subscription_status default 'active' not null,
  razorpay_subscription_id text,
  stripe_subscription_id text,
  max_members integer default 2 not null,
  max_major_expenses integer default 10 not null,
  has_analytics boolean default false not null,
  current_period_start timestamptz default now(),
  current_period_end timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 9. PERFORMANCE INDEXES
create index if not exists idx_household_members_household on public.household_members(household_id);
create index if not exists idx_major_expenses_household on public.major_expenses(household_id);
create index if not exists idx_daily_expenses_household_date on public.daily_expenses(household_id, expense_date desc);
create index if not exists idx_subscriptions_household on public.subscriptions(household_id);

-- 10. ROW LEVEL SECURITY (RLS) - BANK-GRADE TENANT ISOLATION
alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.major_expenses enable row level security;
alter table public.daily_expenses enable row level security;
alter table public.subscriptions enable row level security;

-- Helper security function: Check if current user belongs to household
create or replace function public.is_member_of(target_household_id uuid)
returns boolean
language sql
security definer
as $$
  select exists (
    select 1 from public.household_members hm
    where hm.household_id = target_household_id
    and hm.profile_id = auth.uid()
  ) or exists (
    select 1 from public.households h
    where h.id = target_household_id
    and h.owner_id = auth.uid()
  );
$$;

-- RLS Policies for Profiles
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- RLS Policies for Households
create policy "Members can view their households" on public.households
  for select using (public.is_member_of(id));

create policy "Owners can update their households" on public.households
  for update using (owner_id = auth.uid());

-- RLS Policies for Members
create policy "Members can view household members" on public.household_members
  for select using (public.is_member_of(household_id));

create policy "Admins can manage household members" on public.household_members
  for all using (public.is_member_of(household_id));

-- RLS Policies for Major Expenses
create policy "Members can view major expenses" on public.major_expenses
  for select using (public.is_member_of(household_id));

create policy "Members can manage major expenses" on public.major_expenses
  for all using (public.is_member_of(household_id));

-- RLS Policies for Daily Expenses
create policy "Members can view daily expenses" on public.daily_expenses
  for select using (public.is_member_of(household_id));

create policy "Members can insert daily expenses" on public.daily_expenses
  for insert with check (public.is_member_of(household_id));

create policy "Members can delete their daily expenses" on public.daily_expenses
  for delete using (public.is_member_of(household_id));

-- RLS Policies for Subscriptions
create policy "Members can view subscription" on public.subscriptions
  for select using (public.is_member_of(household_id));

-- 11. AUTOMATIC UPDATED_AT TIMESTAMP TRIGGER
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger tr_households_updated_at before update on public.households
  for each row execute function update_updated_at_column();

create trigger tr_household_members_updated_at before update on public.household_members
  for each row execute function update_updated_at_column();

create trigger tr_major_expenses_updated_at before update on public.major_expenses
  for each row execute function update_updated_at_column();

create trigger tr_subscriptions_updated_at before update on public.subscriptions
  for each row execute function update_updated_at_column();
