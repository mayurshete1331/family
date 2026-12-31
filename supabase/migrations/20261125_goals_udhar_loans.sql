-- ==============================================================================
-- KUTUMB MONEY: FUTURE GOALS, UDHAR RECOVERY & FAMILY LOANS SCHEMA
-- ==============================================================================

create type udhar_status as enum ('pending', 'partial', 'recovered');

-- 1. FUTURE GOALS (Sinking Funds: Vacation, Diwali, Fees, Car Fund)
create table if not exists public.future_goals (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  target_amount numeric(12, 2) not null check (target_amount > 0),
  saved_amount numeric(12, 2) default 0.00 not null check (saved_amount >= 0),
  target_date text not null, -- YYYY-MM
  lock_in_monthly_budget boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 2. UDHAR & PENDING RECEIVABLES (Future Incoming Cashflow)
create table if not exists public.udhar_records (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  party_name text not null,
  amount_given numeric(12, 2) not null check (amount_given > 0),
  recovered_amount numeric(12, 2) default 0.00 not null check (recovered_amount >= 0),
  expected_date date not null,
  notes text,
  status udhar_status default 'pending' not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 3. FAMILY LOANS (Total Loan Amount, Remaining Balance, Years Left)
create table if not exists public.family_loans (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  total_loan_amount numeric(14, 2) not null check (total_loan_amount > 0),
  remaining_balance numeric(14, 2) not null check (remaining_balance >= 0),
  monthly_emi numeric(12, 2) not null check (monthly_emi >= 0),
  months_left integer not null check (months_left >= 0),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

create index if not exists idx_future_goals_household on public.future_goals(household_id);
create index if not exists idx_udhar_records_household on public.udhar_records(household_id);
create index if not exists idx_family_loans_household on public.family_loans(household_id);

alter table public.future_goals enable row level security;
alter table public.udhar_records enable row level security;
alter table public.family_loans enable row level security;

create policy "Members can manage future goals" on public.future_goals
  for all using (public.is_member_of(household_id));

create policy "Members can manage udhar records" on public.udhar_records
  for all using (public.is_member_of(household_id));

create policy "Members can manage family loans" on public.family_loans
  for all using (public.is_member_of(household_id));

create trigger tr_future_goals_updated_at before update on public.future_goals
  for each row execute function update_updated_at_column();

create trigger tr_udhar_records_updated_at before update on public.udhar_records
  for each row execute function update_updated_at_column();

create trigger tr_family_loans_updated_at before update on public.family_loans
  for each row execute function update_updated_at_column();
