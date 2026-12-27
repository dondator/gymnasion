-- VÁNOČNÍ ROZVÁŽKA – kontrola před spuštěním. Jen čte, nic nemění. Spustit po nr8_server.sql.
-- Supabase → SQL Editor → New query → vložit celé → Run. Ve sloupci „stav“ má být všude OK (u řádku 7 nevadí, když není).
-- Řádky 8–12 (K52) hlídají práva v databázi, i u tabulek a funkcí starší hry, které nejsou v repozitáři. Obrázek celé tabulky pošli.
with
pol as (select policyname, cmd, coalesce(qual, '') || ' ' || coalesce(with_check, '') as txt from pg_policies
        where schemaname = 'public' and tablename = 'profiles' and roles && array['authenticated', 'anon', 'public']::name[] and permissive = 'PERMISSIVE'),
prof as (select c.oid, c.relrowsecurity as rls from pg_class c where c.oid = to_regclass('public.profiles')),
-- 8: může hráč sám přepsat roli, jméno nebo zablokování?
zapis as (select string_agg(distinct x.co, ', ') as co from (
    select k || ' (update)' as co from prof, unnest(array['role', 'blocked', 'display_name', 'login_slug']) k
      where has_column_privilege('authenticated', prof.oid, k, 'update') and (not rls or exists (select 1 from pol where cmd in ('UPDATE', 'ALL')))
    union all
    select 'role (insert)' from prof where has_column_privilege('authenticated', prof.oid, 'role', 'insert')
      and (not rls or exists (select 1 from pol where cmd in ('INSERT', 'ALL')))) x),
-- 9: vidí hráč cizí účty? (pravidlo pro čtení musí obsahovat auth.uid() nebo kontrolu učitele)
cteni as (select string_agg(policyname || ': ' || left(btrim(txt), 80), ' | ') as co from pol, prof
          where cmd in ('SELECT', 'ALL') and has_column_privilege('authenticated', prof.oid, 'display_name', 'select') and txt !~* '(auth\.uid|teacher|ucitel)'),
-- 10: tabulky bez ochrany řádků a pohledy, které ji obcházejí
bez as (select string_agg(c.relname, ', ' order by c.relname) as co from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and (has_table_privilege('anon', c.oid, 'select, insert, update, delete') or has_table_privilege('authenticated', c.oid, 'select, insert, update, delete'))
          and ((c.relkind in ('r', 'p') and not c.relrowsecurity) or c.relkind = 'm' or (c.relkind = 'v' and not coalesce(c.reloptions::text, '') ~ 'security_invoker=(true|on)'))),
fce as (select p.proname, p.prosrc, has_function_privilege('anon', p.oid, 'execute') as an, has_function_privilege('authenticated', p.oid, 'execute') as au
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)),
-- 11: funkce s plnými právy, které smí volat i nepřihlášený
anf as (select string_agg(proname, ', ' order by proname) as co from fce where an and proname not in ('nr_ucet_je', 'nr_host_let'), 'nr_host_let'),
-- 12: funkce mimo nr_, které smí volat hráč a podle názvu zasahují do účtů, bez vlastní kontroly učitele
hrf as (select string_agg(proname, ', ' order by proname) as co from fce
        where au and proname not like 'nr\_%' and proname ~* '(hesl|zaloh|smaz|reset|blok|admin|delete|obnov)' and prosrc !~* '(teacher|ucitel)')
select i, kontrola, case when ok then 'OK' when i = 7 then 'není – nevadí, jen mi to napiš' when i >= 8 then 'ZKONTROLOVAT – pošli mi obrázek' else 'CHYBA – pošli mi obrázek' end as stav, coalesce(co, '') as podrobnosti
from (values
  (1, 'na serveru je poslední verze nr8_server.sql', exists (select 1 from pg_proc where oid = to_regprocedure('public.nr_info()') and prosrc like '%spusteno%')
      and exists (select 1 from pg_proc where oid = to_regprocedure('public.nr_let_konec(bigint,numeric,jsonb)') and prosrc like '%k_rm_s%')
      and to_regprocedure('public.nr_nabidka()') is not null and to_regprocedure('public.nr_med_ma(uuid)') is not null
      and to_regprocedure('public.nr_vanoce(uuid)') is not null and exists (select 1 from pg_proc where oid = to_regprocedure('public.nr_pen_cenik()') and prosrc like '%"char:pirat"%'),
      (select 'nainstalováno ' || to_char((v #>> '{}')::timestamptz at time zone 'Europe/Prague', 'DD.MM. HH24:MI') from public.nr_cfg where k = 'server_at')),
  (2, 'peněženka, zprávy autorovi a značka zdroje', to_regclass('public.nr_penize') is not null and to_regclass('public.nr_ohlas') is not null and to_regprocedure('public.nr_zdroj(text)') is not null, null),
  (3, 'funkce staré hry, kterou spuštění vypíná', to_regprocedure('public.submit_flight(text,integer,integer,integer,integer)') is not null, null),
  (4, 'zálohy a data staré hry', to_regprocedure('public.zaloha(text)') is not null and to_regclass('public.flight_log') is not null and to_regclass('public.game_progress') is not null and to_regclass('public.zalohy') is not null, null),
  (5, 'učitelský účet existuje', exists (select 1 from public.profiles where role = 'teacher'), (select count(*) || ' × učitel' from public.profiles where role = 'teacher')),
  (6, 'spuštění ještě neproběhlo', not exists (select 1 from public.nr_cfg where k = 'spusteno'), null),
  (7, 'noční uzávěrka je naplánovaná (když ne, uzavře se při prvním letu dne)', to_regnamespace('cron') is not null, null),
  (8, 'hráč si nemůže sám změnit roli, jméno ani zablokování', (select co is null from zapis), (select co from zapis)),
  (9, 'hráč nečte účty ostatních přímo z tabulky', (select co is null from cteni), (select co from cteni)),
  (10, 'všechny tabulky mají ochranu řádků', (select co is null from bez), (select co from bez)),
  (11, 'nepřihlášený nemůže volat funkce s plnými právy', (select co is null from anf), (select co from anf)),
  (12, 'hráč nemůže volat staré správcovské funkce', (select co is null from hrf), (select co from hrf))
) as t(i, kontrola, ok, co) order by i;
