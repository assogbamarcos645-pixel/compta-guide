-- ============================================================
-- Schéma PostgreSQL Supabase — Comptabilité SYSCOHADA
-- Exécutez ce script dans : Supabase Dashboard -> SQL Editor
-- ============================================================

create extension if not exists pgcrypto;

-- 1. Table des profils utilisateurs (liée à auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  plan text not null default 'free' check (plan in ('free', 'premium')),
  premium_until timestamptz,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Migration additive sécurisée si la table profiles existe déjà
alter table public.profiles
  add column if not exists role text not null default 'student';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_role_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_role_check check (role in ('student', 'teacher', 'admin'));
  end if;
end
$$;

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
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- 5. FONCTION SÉCURISÉE DE VÉRIFICATION ADMIN / ENSEIGNANT
-- ============================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'teacher')
  );
$$;

-- ============================================================
-- SÉCURITÉ : Row Level Security (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.user_progress enable row level security;
alter table public.payments enable row level security;

-- Profils : lecture de son propre profil ou de tous pour les admins
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

-- Profils : un utilisateur modifie son nom mais JAMAIS son role/plan/premium_until
drop policy if exists "profiles_update_own_safe" on public.profiles;
create policy "profiles_update_own_safe"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = role
        and p.plan = plan
        and p.premium_until is not distinct from premium_until
    )
  );

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin"
  on public.profiles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Progression : lecture / insertion / mise à jour strictement limitées à l'utilisateur connecté
drop policy if exists "progress_select_own" on public.user_progress;
create policy "progress_select_own"
  on public.user_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "progress_insert_own" on public.user_progress;
create policy "progress_insert_own"
  on public.user_progress
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "progress_update_own" on public.user_progress;
create policy "progress_update_own"
  on public.user_progress
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Paiements : lecture seule pour l'utilisateur et les admins
drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own"
  on public.payments
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- ============================================================
-- 6. TABLES PÉDAGOGIQUES (API REST / CRUD COMPLET)
-- ============================================================

-- 6.1 Chapitres de cours
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  level_id text not null check (level_id in ('l1', 'l2', 'l3')),
  slug text not null,
  position integer not null default 0,
  title text not null,
  summary text not null default '',
  minutes integer not null default 10,
  is_key boolean not null default false,
  content_html text not null default '',
  recap jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (level_id, slug)
);

-- 6.2 Exercices interactifs
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  level_id text not null check (level_id in ('l1', 'l2', 'l3')),
  slug text not null,
  position integer not null default 0,
  title text not null,
  type text not null default 'journal' check (type in ('journal', 'bilan', 'compte', 'facture')),
  chapter_id text not null default '',
  difficulty text not null default 'Intermédiaire',
  source text not null default '',
  context text not null default '',
  payload jsonb not null default '{}'::jsonb,
  published boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (level_id, slug)
);

-- 6.3 Questions de Quiz
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  level_id text not null check (level_id in ('l1', 'l2', 'l3')),
  chapter_id text not null default '',
  question text not null,
  options jsonb not null default '[]'::jsonb,
  answer_index integer not null default 0,
  explanation text not null default '',
  is_calc boolean not null default false,
  published boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6.4 Glossaire SYSCOHADA
create table if not exists public.glossary_terms (
  id uuid primary key default gen_random_uuid(),
  level_id text not null check (level_id in ('l1', 'l2', 'l3')),
  term text not null,
  account_ref text not null default '',
  definition text not null default '',
  published boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (level_id, term)
);

-- Index de performance
create index if not exists idx_chapters_level on public.chapters (level_id, position);
create index if not exists idx_exercises_level on public.exercises (level_id, position);
create index if not exists idx_quiz_level on public.quiz_questions (level_id);
create index if not exists idx_glossary_level on public.glossary_terms (level_id, term);

-- RLS sur les 4 tables pédagogiques
alter table public.chapters enable row level security;
alter table public.exercises enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.glossary_terms enable row level security;

-- Chapitres : lecture publiée pour authentifiés, écriture réservée aux admins
drop policy if exists "chapters_select" on public.chapters;
drop policy if exists "chapters_write_admin" on public.chapters;
drop policy if exists "chapters_insert_admin" on public.chapters;
drop policy if exists "chapters_update_admin" on public.chapters;
drop policy if exists "chapters_delete_admin" on public.chapters;

create policy "chapters_select" on public.chapters
  for select to authenticated using (published = true or public.is_admin());
create policy "chapters_insert_admin" on public.chapters
  for insert to authenticated with check (public.is_admin());
create policy "chapters_update_admin" on public.chapters
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "chapters_delete_admin" on public.chapters
  for delete to authenticated using (public.is_admin());

-- Exercices
drop policy if exists "exercises_select" on public.exercises;
drop policy if exists "exercises_write_admin" on public.exercises;
drop policy if exists "exercises_insert_admin" on public.exercises;
drop policy if exists "exercises_update_admin" on public.exercises;
drop policy if exists "exercises_delete_admin" on public.exercises;

create policy "exercises_select" on public.exercises
  for select to authenticated using (published = true or public.is_admin());
create policy "exercises_insert_admin" on public.exercises
  for insert to authenticated with check (public.is_admin());
create policy "exercises_update_admin" on public.exercises
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "exercises_delete_admin" on public.exercises
  for delete to authenticated using (public.is_admin());

-- Quiz
drop policy if exists "quiz_select" on public.quiz_questions;
drop policy if exists "quiz_write_admin" on public.quiz_questions;
drop policy if exists "quiz_insert_admin" on public.quiz_questions;
drop policy if exists "quiz_update_admin" on public.quiz_questions;
drop policy if exists "quiz_delete_admin" on public.quiz_questions;

create policy "quiz_select" on public.quiz_questions
  for select to authenticated using (published = true or public.is_admin());
create policy "quiz_insert_admin" on public.quiz_questions
  for insert to authenticated with check (public.is_admin());
create policy "quiz_update_admin" on public.quiz_questions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "quiz_delete_admin" on public.quiz_questions
  for delete to authenticated using (public.is_admin());

-- Glossaire
drop policy if exists "glossary_select" on public.glossary_terms;
drop policy if exists "glossary_write_admin" on public.glossary_terms;
drop policy if exists "glossary_insert_admin" on public.glossary_terms;
drop policy if exists "glossary_update_admin" on public.glossary_terms;
drop policy if exists "glossary_delete_admin" on public.glossary_terms;

create policy "glossary_select" on public.glossary_terms
  for select to authenticated using (published = true or public.is_admin());
create policy "glossary_insert_admin" on public.glossary_terms
  for insert to authenticated with check (public.is_admin());
create policy "glossary_update_admin" on public.glossary_terms
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "glossary_delete_admin" on public.glossary_terms
  for delete to authenticated using (public.is_admin());

-- ============================================================
-- POUR PROMOUVOIR VOTRE COMPTE EN ADMINISTRATEUR :
-- update public.profiles set role = 'admin' where lower(email) = lower('votre@email.com');
-- ============================================================
