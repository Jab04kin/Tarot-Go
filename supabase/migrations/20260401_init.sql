-- ============================================================
-- Tarot Go: users, pairs, shared history
-- Run via supabase db push or paste in SQL Editor
-- ============================================================

-- 0. Extensions
create extension if not exists pgcrypto with schema extensions;

-- 1. Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  install_id text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Pairs (karmic bridge)
create table if not exists public.pairs (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid references public.profiles(id) on delete set null,
  invite_code text not null unique default encode(extensions.gen_random_bytes(6), 'hex'),
  status text not null default 'pending' check (status in ('pending','active','dissolved')),
  created_at timestamptz not null default now()
);

alter table public.pairs enable row level security;

create policy "Users see own pairs"
  on public.pairs for select
  using (auth.uid() = user_a or auth.uid() = user_b);

create policy "Users create pairs"
  on public.pairs for insert
  with check (auth.uid() = user_a);

create policy "Users update own pairs"
  on public.pairs for update
  using (auth.uid() = user_a or auth.uid() = user_b);

-- 3. Shared history entries (synced readings)
create table if not exists public.shared_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  pair_id uuid not null references public.pairs(id) on delete cascade,
  mode text not null,
  n smallint not null,
  indices integer[] not null,
  label text,
  tags text[],
  read_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.shared_history enable row level security;

-- Users in the pair can read each other's shared entries
create policy "Pair members read shared history"
  on public.shared_history for select
  using (
    exists (
      select 1 from public.pairs p
      where p.id = pair_id
        and p.status = 'active'
        and (p.user_a = auth.uid() or p.user_b = auth.uid())
    )
  );

-- Users can insert their own entries
create policy "Users insert own shared history"
  on public.shared_history for insert
  with check (auth.uid() = user_id);

-- 4. Premium purchases (server-of-record)
create table if not exists public.premium_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  store text not null check (store in ('apple','google','admin')),
  product_id text not null,
  transaction_id text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.premium_purchases enable row level security;

create policy "Users read own purchases"
  on public.premium_purchases for select
  using (auth.uid() = user_id);

-- Index for fast lookup
create index if not exists idx_premium_user_expires
  on public.premium_purchases(user_id, expires_at desc);

create index if not exists idx_shared_history_pair
  on public.shared_history(pair_id, read_at desc);

create index if not exists idx_pairs_invite
  on public.pairs(invite_code) where status = 'pending';
