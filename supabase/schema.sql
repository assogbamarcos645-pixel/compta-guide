-- ============================================================
-- Schéma PostgreSQL Supabase — Comptabilité SYSCOHADA
-- Exécutez ce script dans : Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Table des profils utilisateurs (liée à auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  plan text not null default 'free' check (plan in ('free', 'premium')),
  premium_until timestamptz,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Table de progression par niveau (l1, l2, l3)
create table if not exists public.user_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  level_id text not null check (level_id in ('l1', 'l2', 'l3')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, level_id)
);

-- 3. Table des paiements (prête pour FedaPay / KKiaPay via Webhook serveur)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('fedapay', 'kkiapay')),
  transaction_ref text unique not null,
  amount_xof integer not null check (amount_xof > 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'failed', 'refunded')),
  created_at timestamptz not null default now()
);

-- 4. Déclencheur automatique : crée le profil lors de l'inscription
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- SÉCURITÉ : Row Level Security (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.user_progress enable row level security;
alter table public.payments enable row level security;

-- Profils : l'utilisateur lit son propre profil ; il peut modifier son nom mais JAMAIS son plan/premium_until
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_update_own_safe" on public.profiles;
create policy "profiles_update_own_safe"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and plan = (select p.plan from public.profiles p where p.id = auth.uid())
    and premium_until is not distinct from (select p.premium_until from public.profiles p where p.id = auth.uid())
  );

-- Progression : lecture / insertion / mise à jour strictement limitées à l'utilisateur connecté
drop policy if exists "progress_select_own" on public.user_progress;
create policy "progress_select_own"
  on public.user_progress for select
  using (auth.uid() = user_id);

drop policy if exists "progress_insert_own" on public.user_progress;
create policy "progress_insert_own"
  on public.user_progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "progress_update_own" on public.user_progress;
create policy "progress_update_own"
  on public.user_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Paiements : lecture seule pour l'utilisateur (les insertions/mises à jour se font uniquement côté serveur via service_role)
drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own"
  on public.payments for select
  using (auth.uid() = user_id);
