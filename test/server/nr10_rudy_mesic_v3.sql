-- =====================================================================
-- VÁNOČNÍ ROZVÁŽKA – oprava 1.1.1: Rudý měsíc, pravidla verze 3 (strmější růst obtížnosti)
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody.
-- Pustit TĚSNĚ PŘED nahráním nové hry (stará hra do té doby hlásí „Rudý měsíc má nová pravidla. Načti hru znovu.“).
-- Co dělá: 1) server začne počítat jen lety podle pravidel verze 3; 2) rozehraný týden v tabulkách Týden a Dnes začíná
-- pro všechny od nuly (lety zůstávají v databázi, nic se nemaže); 3) mety týdne mají nové prahy: 45 s, 105 s a 210 s letu.
-- Totéž obsahuje celý nr8_server.sql (jediný zdroj pravdy).
-- =====================================================================
create or replace function public.nr_rm_v() returns int language sql immutable as $$ select 3 $$;
insert into public.nr_cfg(k, v) values ('rm_od_3', to_jsonb(nr_ts(nr_tyden(nr_dnes())))) on conflict (k) do nothing;
update public.nr_cfg set v = '[[26550,300],[74550,1000],[193200,3000]]' where k = 'rm_mety' and v = '[[37200,300],[120000,1000],[330000,3000]]'::jsonb;
insert into public.nr_cfg(k, v) values ('server_at', to_jsonb(now())) on conflict (k) do update set v = excluded.v;
notify pgrst, 'reload schema';
