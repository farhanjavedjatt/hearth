-- ============================================================
-- Hearth: Household Bookkeeping Database Schema
-- ============================================================
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- ENUMS
-- ============================================================

create type account_type as enum (
  'checking', 'savings', 'cash', 'credit_card', 'wallet', 'investment'
);

create type transaction_type as enum (
  'income', 'expense', 'transfer'
);

create type category_type as enum (
  'income', 'expense'
);

create type recurrence_frequency as enum (
  'daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly'
);

-- ============================================================
-- TABLES
-- ============================================================

-- Household: the shared workspace for 2 users
create table households (
  id uuid primary key default uuid_generate_v4(),
  name text not null default 'Our Household',
  currency text not null default 'PKR',
  created_at timestamptz not null default now()
);

-- Profiles: extends auth.users with household membership
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  household_id uuid not null references households(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_household on profiles(household_id);

-- Accounts: bank accounts, cash, wallets, credit cards
create table accounts (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  type account_type not null default 'checking',
  currency text not null default 'PKR',
  balance numeric(12, 2) not null default 0,
  icon text not null default 'wallet',
  color text not null default '#1B4332',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_accounts_household on accounts(household_id);

-- Categories: income/expense categories with optional hierarchy
create table categories (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  type category_type not null,
  icon text not null default 'tag',
  color text not null default '#6B6B6F',
  parent_id uuid references categories(id) on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_categories_household on categories(household_id);
create index idx_categories_type on categories(household_id, type);

-- Transactions: the core financial records
create table transactions (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  type transaction_type not null,
  amount numeric(12, 2) not null check (amount > 0),
  description text not null,
  date date not null default current_date,
  category_id uuid references categories(id) on delete set null,
  account_id uuid not null references accounts(id) on delete restrict,
  to_account_id uuid references accounts(id) on delete restrict,
  payment_method text,
  notes text,
  tags text[] default '{}',
  receipt_url text,
  is_recurring boolean not null default false,
  recurring_id uuid,
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_transactions_household on transactions(household_id);
create index idx_transactions_date on transactions(household_id, date desc);
create index idx_transactions_category on transactions(category_id);
create index idx_transactions_account on transactions(account_id);
create index idx_transactions_type_date on transactions(household_id, type, date);

-- Budgets: monthly spending limits per category
create table budgets (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  category_id uuid not null references categories(id) on delete cascade,
  amount numeric(12, 2) not null check (amount >= 0),
  month date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(household_id, category_id, month)
);

create index idx_budgets_household_month on budgets(household_id, month);

-- Recurring transactions: templates for auto-generated transactions
create table recurring_transactions (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  type transaction_type not null,
  amount numeric(12, 2) not null check (amount > 0),
  description text not null,
  category_id uuid references categories(id) on delete set null,
  account_id uuid not null references accounts(id) on delete restrict,
  to_account_id uuid references accounts(id) on delete restrict,
  frequency recurrence_frequency not null default 'monthly',
  next_date date not null,
  end_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_recurring_household on recurring_transactions(household_id);

-- Savings goals: track progress toward financial targets
create table savings_goals (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  target_amount numeric(12, 2) not null check (target_amount > 0),
  current_amount numeric(12, 2) not null default 0 check (current_amount >= 0),
  target_date date,
  icon text not null default 'piggy-bank',
  color text not null default '#C5962A',
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_savings_goals_household on savings_goals(household_id);

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- Returns the household_id for the currently authenticated user
create or replace function get_user_household_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select household_id from public.profiles where id = auth.uid()
$$;

-- Auto-update updated_at timestamp
create or replace function update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Apply updated_at triggers
create trigger trg_profiles_updated_at before update on profiles
  for each row execute function update_updated_at();
create trigger trg_accounts_updated_at before update on accounts
  for each row execute function update_updated_at();
create trigger trg_transactions_updated_at before update on transactions
  for each row execute function update_updated_at();
create trigger trg_budgets_updated_at before update on budgets
  for each row execute function update_updated_at();
create trigger trg_recurring_updated_at before update on recurring_transactions
  for each row execute function update_updated_at();
create trigger trg_savings_goals_updated_at before update on savings_goals
  for each row execute function update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table households enable row level security;
alter table profiles enable row level security;
alter table accounts enable row level security;
alter table categories enable row level security;
alter table transactions enable row level security;
alter table budgets enable row level security;
alter table recurring_transactions enable row level security;
alter table savings_goals enable row level security;

-- Households: users can only see their own household
create policy "Users can view own household"
  on households for select
  using (id = get_user_household_id());

create policy "Users can update own household"
  on households for update
  using (id = get_user_household_id());

-- Profiles: users in the same household can see each other
create policy "Users can view household members"
  on profiles for select
  using (household_id = get_user_household_id());

create policy "Users can update own profile"
  on profiles for update
  using (id = auth.uid());

-- Accounts: household members have full access
create policy "Household members can view accounts"
  on accounts for select
  using (household_id = get_user_household_id());

create policy "Household members can create accounts"
  on accounts for insert
  with check (household_id = get_user_household_id());

create policy "Household members can update accounts"
  on accounts for update
  using (household_id = get_user_household_id());

create policy "Household members can delete accounts"
  on accounts for delete
  using (household_id = get_user_household_id());

-- Categories: household members have full access
create policy "Household members can view categories"
  on categories for select
  using (household_id = get_user_household_id());

create policy "Household members can create categories"
  on categories for insert
  with check (household_id = get_user_household_id());

create policy "Household members can update categories"
  on categories for update
  using (household_id = get_user_household_id());

create policy "Household members can delete categories"
  on categories for delete
  using (household_id = get_user_household_id());

-- Transactions: household members have full access
create policy "Household members can view transactions"
  on transactions for select
  using (household_id = get_user_household_id());

create policy "Household members can create transactions"
  on transactions for insert
  with check (household_id = get_user_household_id());

create policy "Household members can update transactions"
  on transactions for update
  using (household_id = get_user_household_id());

create policy "Household members can delete transactions"
  on transactions for delete
  using (household_id = get_user_household_id());

-- Budgets: household members have full access
create policy "Household members can view budgets"
  on budgets for select
  using (household_id = get_user_household_id());

create policy "Household members can create budgets"
  on budgets for insert
  with check (household_id = get_user_household_id());

create policy "Household members can update budgets"
  on budgets for update
  using (household_id = get_user_household_id());

create policy "Household members can delete budgets"
  on budgets for delete
  using (household_id = get_user_household_id());

-- Recurring transactions: household members have full access
create policy "Household members can view recurring"
  on recurring_transactions for select
  using (household_id = get_user_household_id());

create policy "Household members can create recurring"
  on recurring_transactions for insert
  with check (household_id = get_user_household_id());

create policy "Household members can update recurring"
  on recurring_transactions for update
  using (household_id = get_user_household_id());

create policy "Household members can delete recurring"
  on recurring_transactions for delete
  using (household_id = get_user_household_id());

-- Savings goals: household members have full access
create policy "Household members can view savings goals"
  on savings_goals for select
  using (household_id = get_user_household_id());

create policy "Household members can create savings goals"
  on savings_goals for insert
  with check (household_id = get_user_household_id());

create policy "Household members can update savings goals"
  on savings_goals for update
  using (household_id = get_user_household_id());

create policy "Household members can delete savings goals"
  on savings_goals for delete
  using (household_id = get_user_household_id());

-- ============================================================
-- REALTIME
-- ============================================================

-- Enable realtime for tables that need live updates
alter publication supabase_realtime add table transactions;
alter publication supabase_realtime add table accounts;
alter publication supabase_realtime add table budgets;
alter publication supabase_realtime add table savings_goals;

-- ============================================================
-- STORAGE
-- ============================================================

-- Create a bucket for receipt images
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false);

-- Storage RLS: only household members can access receipts
create policy "Household members can upload receipts"
  on storage.objects for insert
  with check (
    bucket_id = 'receipts'
    and (storage.foldername(name))[1] = get_user_household_id()::text
  );

create policy "Household members can view receipts"
  on storage.objects for select
  using (
    bucket_id = 'receipts'
    and (storage.foldername(name))[1] = get_user_household_id()::text
  );

create policy "Household members can delete receipts"
  on storage.objects for delete
  using (
    bucket_id = 'receipts'
    and (storage.foldername(name))[1] = get_user_household_id()::text
  );
