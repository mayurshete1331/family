-- ==============================================================================
-- KUTUMB MONEY: AUTOMATIC USER & HOUSEHOLD ONBOARDING TRIGGER
-- Runs automatically in PostgreSQL when a user registers via Email + Password
-- ==============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_household_id uuid;
  user_full_name text;
  user_family_name text;
begin
  user_full_name := coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1));
  user_family_name := coalesce(nullif(trim(new.raw_user_meta_data->>'family_name'), ''), user_full_name || '''s Family');

  -- 1. Create Profile
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, new.email, user_full_name, nullif(trim(new.raw_user_meta_data->>'phone'), ''));

  -- 2. Create Default Household Tenant
  insert into public.households (owner_id, name, currency, currency_symbol, emergency_buffer_percent)
  values (new.id, user_family_name, 'INR', '₹', 10.00)
  returning id into new_household_id;

  -- 3. Add User as Household Owner Member
  insert into public.household_members (household_id, profile_id, name, relation, monthly_income, role)
  values (new_household_id, new.id, user_full_name, 'Self', 0.00, 'owner');

  -- 4. Initialize Free Tier Subscription
  insert into public.subscriptions (household_id, tier, status, max_members, max_major_expenses, has_analytics)
  values (new_household_id, 'free', 'active', 2, 10, false);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
