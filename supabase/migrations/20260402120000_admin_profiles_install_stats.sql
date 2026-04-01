-- Admin flag, auth fields on profiles, install opens telemetry, RLS

alter table public.profiles
  add column if not exists is_admin boolean not null default false,
  add column if not exists email text,
  add column if not exists last_sign_in_at timestamptz;

create or replace function public.profiles_before_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_admin boolean;
begin
  if tg_op = 'INSERT' then
    select u.email, u.last_sign_in_at into new.email, new.last_sign_in_at
    from auth.users u where u.id = new.id;
    new.is_admin := false;
    return new;
  end if;
  if tg_op = 'UPDATE' then
    if auth.uid() is null then
      return new;
    end if;
    select coalesce(is_admin, false) into caller_admin
      from public.profiles where id = auth.uid();
    if not caller_admin then
      new.is_admin := old.is_admin;
      new.email := old.email;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_before_insert on public.profiles;
create trigger profiles_before_insert
  before insert on public.profiles
  for each row execute function public.profiles_before_write();

drop trigger if exists profiles_before_update on public.profiles;
create trigger profiles_before_update
  before update on public.profiles
  for each row execute function public.profiles_before_write();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.handle_auth_user_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set email = new.email,
      last_sign_in_at = new.last_sign_in_at
  where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update of email, last_sign_in_at on auth.users
  for each row execute function public.handle_auth_user_updated();

create table if not exists public.app_install_stats (
  install_id text primary key,
  first_open_at timestamptz not null default now(),
  last_open_at timestamptz not null default now(),
  platform text,
  linked_user_id uuid references public.profiles(id) on delete set null
);

alter table public.app_install_stats enable row level security;

drop policy if exists "Admins read app_install_stats" on public.app_install_stats;
create policy "Admins read app_install_stats"
  on public.app_install_stats for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin is true
    )
  );

create or replace function public.record_app_open(p_install_id text, p_platform text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id text;
  uid uuid;
begin
  if p_install_id is null or length(trim(p_install_id)) = 0 then
    return;
  end if;
  v_id := trim(p_install_id);
  uid := auth.uid();
  insert into public.app_install_stats as s (install_id, platform, linked_user_id)
  values (v_id, nullif(trim(coalesce(p_platform, '')), ''), uid)
  on conflict (install_id) do update set
    last_open_at = now(),
    platform = coalesce(excluded.platform, s.platform),
    linked_user_id = coalesce(excluded.linked_user_id, s.linked_user_id);
end;
$$;

grant execute on function public.record_app_open(text, text) to anon;
grant execute on function public.record_app_open(text, text) to authenticated;

drop policy if exists "Admins read all profiles" on public.profiles;
create policy "Admins read all profiles"
  on public.profiles for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin is true
    )
  );

update public.profiles p
set email = u.email,
    last_sign_in_at = u.last_sign_in_at
from auth.users u
where p.id = u.id
  and (p.email is distinct from u.email or p.last_sign_in_at is distinct from u.last_sign_in_at);

update public.profiles p
set is_admin = true
from auth.users u
where p.id = u.id
  and lower(u.email) = lower('f4ntelle@gmail.com');

-- Если строк не обновилось (аккаунт ещё не создан), после регистрации f4ntelle@gmail.com:
-- update public.profiles p set is_admin = true from auth.users u
-- where p.id = u.id and lower(u.email) = lower('f4ntelle@gmail.com');
