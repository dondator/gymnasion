-- VÁNOČNÍ ROZVÁŽKA – kontrola před spuštěním. Jen čte, nic nemění. Spustit po nr8_server.sql.
-- Supabase → SQL Editor → New query → vložit celé → Run. Ve sloupci „stav“ musí být všude OK (u posledního řádku nevadí, když není).
select kontrola, case when ok then 'OK' when i = 7 then 'není – nevadí, jen mi to napiš' else 'CHYBA – pošli mi obrázek' end as stav from (values
  (1, 'na serveru je poslední verze nr8_server.sql', exists (select 1 from pg_proc where oid = to_regprocedure('public.nr_info()') and prosrc like '%spusteno%') and to_regprocedure('public.nr_nabidka()') is not null),
  (2, 'peněženka, zprávy autorovi a značka zdroje', to_regclass('public.nr_penize') is not null and to_regclass('public.nr_ohlas') is not null and to_regprocedure('public.nr_zdroj(text)') is not null),
  (3, 'funkce staré hry, kterou spuštění vypíná', to_regprocedure('public.submit_flight(text,integer,integer,integer,integer)') is not null),
  (4, 'zálohy a data staré hry', to_regprocedure('public.zaloha(text)') is not null and to_regclass('public.flight_log') is not null and to_regclass('public.game_progress') is not null and to_regclass('public.zalohy') is not null),
  (5, 'učitelský účet existuje', exists (select 1 from public.profiles where role = 'teacher')),
  (6, 'spuštění ještě neproběhlo', not exists (select 1 from public.nr_cfg where k = 'spusteno')),
  (7, 'noční uzávěrka je naplánovaná (když ne, uzavře se při prvním letu dne)', to_regnamespace('cron') is not null)
) as t(i, kontrola, ok) order by i;
