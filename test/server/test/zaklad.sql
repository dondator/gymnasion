-- Jen pro MÍSTNÍ zkoušky (nikdy nespouštět v Supabase): napodobí Supabase (auth, role, rozšíření)
-- a ty části ostré databáze, na které nr8 navazuje (profiles, game_progress, flight_log, gy_settings, zalohy).
create extension if not exists pgcrypto;
create schema if not exists extensions;
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
end $$;
create schema if not exists auth;
create table if not exists auth.users (id uuid primary key default gen_random_uuid(), email text unique, encrypted_password text, updated_at timestamptz);
create table if not exists auth.sessions (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade);
create or replace function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
-- extensions.crypt / gen_salt jako v Supabase
create or replace function extensions.crypt(text, text) returns text language sql as $$ select public.crypt($1, $2) $$;
create or replace function extensions.gen_salt(text) returns text language sql as $$ select public.gen_salt($1) $$;
grant usage on schema extensions to authenticated, anon;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('teacher','student','guest')),
  display_name text not null, login_slug text not null unique, class text,
  blocked boolean not null default false, created_at timestamptz not null default now());
create table if not exists public.game_progress (
  user_id uuid not null references public.profiles(id) on delete cascade, game text not null,
  best_score int not null default 0, data jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now(),
  pas int not null default 0, yr int not null default 0, last_submit timestamptz, primary key (user_id, game));
create table if not exists public.flight_log (id bigserial primary key, user_id uuid not null references public.profiles(id) on delete cascade,
  game text not null, score int not null, dur int, pas int not null default 0, yr int not null default 0, at timestamptz not null default now());
create table if not exists public.gy_settings (key text primary key, val text not null);
insert into public.gy_settings values ('registrace', 'ano') on conflict do nothing;
create table if not exists public.zalohy (id bigserial primary key, at timestamptz not null default now(), poznamka text, hraci jsonb not null);
create or replace function public.zaloha(p_poznamka text default null) returns text language plpgsql security definer set search_path = public as $$
begin insert into zalohy(poznamka, hraci) select p_poznamka, coalesce(jsonb_agg(to_jsonb(g)), '[]') from game_progress g; return 'Záloha uložena.'; end $$;
revoke all on function public.zaloha(text) from public;
create or replace function public.submit_flight(p_game text, p_score int, p_pas int, p_yr int, p_t int default null) returns jsonb language sql as $$ select '{}'::jsonb $$;
create or replace function public.lb(p_game text, p_scope text default 'all', p_limit int default 50) returns table(pos int) language sql as $$ select 1 $$;
revoke all on function public.submit_flight(text,int,int,int,int), public.lb(text,text,int) from public;
grant execute on function public.submit_flight(text,int,int,int,int), public.lb(text,text,int) to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.game_progress to authenticated;
alter table public.profiles enable row level security;
alter table public.game_progress enable row level security;
