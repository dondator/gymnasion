-- Místní zkouška nr8_spusteni.sql
\set ON_ERROR_STOP 1
set client_min_messages = warning;
delete from nr_cfg where k = 'spusteno'; update nr_cfg set v = '2' where k = 'postup_v';
delete from profiles; delete from auth.users; delete from nr_sin_slavy;
insert into auth.users(id, email) values ('00000000-0000-0000-0000-000000000001','a@x'),('00000000-0000-0000-0000-000000000002','b@x'),('00000000-0000-0000-0000-000000000003','c@x');
insert into profiles(id, role, display_name, login_slug) values ('00000000-0000-0000-0000-000000000001','guest','Stará Legenda','staralegenda'),('00000000-0000-0000-0000-000000000002','guest','Hráč','hrac'),('00000000-0000-0000-0000-000000000003','guest','Nehrál','nehral');
insert into game_progress(user_id, game, best_score, pas, yr) values ('00000000-0000-0000-0000-000000000001','vnr',900000,4,3),('00000000-0000-0000-0000-000000000002','vnr',150000,1,0);
insert into nr_let(user_id, yr, p0, p1, sc1, stav, t1) values ('00000000-0000-0000-0000-000000000002',1,0,100,25000,'ok',now());
insert into nr_penize(user_id, darky) values ('00000000-0000-0000-0000-000000000002', 5000) on conflict (user_id) do update set darky = 5000;
truncate nr_ohlas;
insert into nr_ohlas(user_id, druh, text) values ('00000000-0000-0000-0000-000000000002', 'napad', 'Zpráva z testu před spuštěním.');
insert into nr_profil(user_id, radce, zdroj) values ('00000000-0000-0000-0000-000000000002', now(), 'trida') on conflict (user_id) do update set radce = now(), zdroj = 'trida';
\ir ../nr8_spusteni.sql
\ir ../nr8_spusteni.sql
create or replace function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'SELHALO: %', m; end if; raise notice 'OK  %', m; end $$;
set client_min_messages = notice;
select pg_temp.ok((select count(*) from nr_let) = 0, 'spuštění: lety ze zkoušky smazané');
select pg_temp.ok((select jmeno from nr_sin_slavy where misto = 1) = 'Stará Legenda', 'spuštění: Síň slávy');
select pg_temp.ok((select count(*) from nr_profil where pruekopnik) = 2, 'spuštění: 2 průkopníci');
select pg_temp.ok((select legenda from nr_profil where user_id = '00000000-0000-0000-0000-000000000001'), 'spuštění: Legenda');
select pg_temp.ok(not has_function_privilege('authenticated', 'public.submit_flight(text,int,int,int,int)', 'execute'), 'spuštění: stará hra nic neodešle');
select pg_temp.ok((select v from nr_cfg where k = 'postup_v') = '4', 'spuštění: verze postupu 4');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', false);
select pg_temp.ok((nr_info()->>'spusteno')::boolean, 'spuštění: nr_info hlásí spuštěno');
select pg_temp.ok(not (nr_postup_uloz('{"fl":"9"}', 3, 99)->>'ok')::boolean and nr_postup_nacti() is null, 'spuštění: postup ze zkušební verze odmítnut');
select pg_temp.ok((nr_postup_uloz('{"fl":"1"}', 4, 1)->>'ok')::boolean, 'spuštění: postup z ostré hry přijat');
select pg_temp.ok(nr_postup_nacti()->>'tot' = '1', 'spuštění: postup z ostré hry se načte zpátky');
select pg_temp.ok((select count(*) from zalohy) >= 1, 'spuštění: záloha staré hry');
select pg_temp.ok((select count(*) from nr_penize) = 0 and (select count(*) from nr_pen_pohyb) = 0, 'spuštění: peněženky od nuly');
select pg_temp.ok((select count(*) from nr_ohlas) = 1, 'spuštění: zprávy hráčů zůstaly');
select pg_temp.ok((select radce is not null and zdroj = 'trida' from nr_profil where user_id = '00000000-0000-0000-0000-000000000002'), 'spuštění: odměna Rádce a značka zdroje zůstaly');
-- návrat ke staré hře
\ir ../nr8_navrat.sql
select pg_temp.ok(has_function_privilege('authenticated', 'public.submit_flight(text,int,int,int,int)', 'execute') and has_column_privilege('authenticated', 'public.game_progress', 'data', 'update')
  and has_column_privilege('authenticated', 'public.game_progress', 'data', 'insert') and not has_column_privilege('authenticated', 'public.game_progress', 'best_score', 'update'), 'návrat: stará hra smí ukládat, rekord přímo přepsat nesmí');
