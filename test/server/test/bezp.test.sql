-- K52: kontroly oprav z bezpečnostní prověrky (24. 12.). Spouští test/server/test/spust.sh (místní PostgreSQL, NE Supabase).
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil, nr_penize, nr_pen_pohyb, nr_ohlas, nr_zalohy restart identity cascade;
delete from profiles; delete from auth.users;
insert into auth.users(id, email) values ('00000000-0000-0000-0000-0000000000b1', 'bezpa@hrac.gymnasion.app'),
 ('00000000-0000-0000-0000-0000000000b2', 'bezpb@hrac.gymnasion.app'), ('00000000-0000-0000-0000-0000000000bf', 'ucitel@skola.cz');
insert into profiles(id, role, display_name, login_slug, created_at) values
 ('00000000-0000-0000-0000-0000000000b1', 'guest', 'BezpA', 'bezpa', now() - interval '30 days'),
 ('00000000-0000-0000-0000-0000000000b2', 'guest', 'BezpB', 'bezpb', now()),
 ('00000000-0000-0000-0000-0000000000bf', 'teacher', 'Učitel', 'ucitel', now());
create or replace function pg_temp.jako(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000' || u, false) $$;
create or replace function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'SELHALO: %', m; end if; raise notice 'OK  %', m; end $$;
-- jeden let: odkud, kolik s trval, kam doletěl, souhrn
create or replace function pg_temp.let(rm boolean, s int, kam numeric, j jsonb) returns jsonb language plpgsql as $$
declare i bigint;
begin
  update nr_let set t0 = t0 - interval '5 seconds' where user_id = auth.uid();
  i := ((case when rm then nr_rm_start(2) else nr_let_start(1, 0) end)->>'id')::bigint;
  update nr_let set t0 = t0 - make_interval(secs => s) where id = i;
  return nr_let_konec(i, kam, j);
end $$;
set client_min_messages = notice;
do $$ declare r jsonb; begin
  perform pg_temp.jako('b1');
  r := pg_temp.let(false, 0, 0, '{"st":1,"cid":"z0","ear":{"g":5000}}');
  perform pg_temp.ok((r->>'pripsano')::int < 5, 'bezp: let dlouhý 0 s nedá nic (' || (r->>'pripsano') || ')');
  r := pg_temp.let(false, 5, 5, '{"st":5,"cid":"z1","ear":{"g":5000}}');
  perform pg_temp.ok((r->>'pripsano')::int between 185 and 195, 'bezp: 5 s letu = nejvýš 190 dárků');
  r := pg_temp.let(false, 5, 5, '{"st":5,"cid":"z2","ear":{"g":60,"gold":50}}');
  perform pg_temp.ok((r->>'pripsano')::int = 110, 'bezp: poctivý krátký let připsán celý');
end $$;
do $$ declare r jsonb; begin
  perform pg_temp.jako('b1');
  r := pg_temp.let(false, 20, 20, jsonb_build_object('st', 9, 'x', repeat('abc', 100000)));
  perform pg_temp.ok((r->>'ok')::boolean and (select max(pg_column_size(sum)) from nr_let) < 4000, 'bezp: přerostlý souhrn letu se neuloží');
  r := nr_pen_med(array[repeat('p1', 100000)], 'mv');
  perform pg_temp.ok(not (r->>'ok')::boolean and not exists (select 1 from nr_pen_pohyb where cid = 'mv'), 'bezp: přerostlý seznam medailí odmítnut');
  r := pg_temp.let(false, 120, 120, '{"st":60,"sd":120}');
  r := nr_pen_med(array['p1', 'p2'], 'm1'); perform pg_temp.ok((r->>'pripsano')::int = 200, 'bezp: běžné medaile dál platí');
end $$;
do $$ declare r jsonb; n int := 0; begin
  perform pg_temp.jako('b2');
  for i in 0..6 loop
    r := nr_pen_let_off(jsonb_build_object('cid', 'o' || i, 'den', nr_dnes() - i, 'dur', 3600, 'ear', '{"g":50000}'::jsonb)); n := n + (r->>'pripsano')::int;
  end loop;
  perform pg_temp.ok(n = 4000, 'bezp: nový účet si nevybere offline strop za dny, kdy neexistoval (' || n || ')');
  perform pg_temp.jako('b1');
  r := nr_pen_let_off(jsonb_build_object('cid', 'oa', 'den', nr_dnes() - 2, 'dur', 600, 'ear', '{"g":3000}'::jsonb));
  perform pg_temp.ok((r->>'pripsano')::int = 3000, 'bezp: starší účet dostane offline let z předvčerejška');
end $$;
do $$ declare r jsonb; begin
  perform pg_temp.jako('b2');
  for i in 1..60 loop r := pg_temp.let(false, 12, 12, '{"st":9,"sd":120,"mz":17}'); end loop;
  perform pg_temp.ok(not exists (select 1 from nr_let where user_id = auth.uid() and stav <> 'ok'), 'bezp: 60 krátkých letů za hodinu bez karantény');
  r := pg_temp.let(true, 1000, 1000, '{"st":900,"sd":120,"mz":60}');
  perform pg_temp.ok(r->>'stav' = 'ok', 'bezp: Rudý měsíc 1 000 s v pořádku');
  r := pg_temp.let(true, 3500, 3500, '{"st":3000,"sd":120,"mz":60}');
  perform pg_temp.ok(r->>'stav' = 'k' and (r->>'skore')::int > (r->>'rekord')::int, 'bezp: Rudý měsíc 3 500 s čeká na učitele a nepočítá se');
end $$;
do $$ begin
  insert into auth.sessions(user_id) values ('00000000-0000-0000-0000-0000000000b1'), ('00000000-0000-0000-0000-0000000000b2');
  perform pg_temp.jako('b2');
  begin perform nr_u_heslo('BezpA', 'ukradeno1'); perform pg_temp.ok(false, 'bezp: hráč nesmí měnit cizí heslo');
  exception when others then perform pg_temp.ok(sqlerrm like 'Jen pro učitele%', 'bezp: hráč nesmí měnit cizí heslo'); end;
  perform pg_temp.jako('bf');
  perform pg_temp.ok(nr_u_heslo('BezpA', 'abcd') like 'Heslo má mít%', 'bezp: krátké heslo ani od učitele');
  perform pg_temp.ok(nr_u_heslo('BezpA', 'nove-heslo') like 'Hotovo%', 'bezp: učitel nastaví heslo');
  perform pg_temp.ok((select encrypted_password = extensions.crypt('gy:nove-heslo:bezpa', encrypted_password) from auth.users where email like 'bezpa@%'), 'bezp: heslo uložené jen jako otisk');
  perform pg_temp.ok((select count(*) from auth.sessions) = 1, 'bezp: nové heslo odhlásí jen toho hráče');
  perform nr_u_smazat_skore('BezpB');
  perform pg_temp.ok(not exists (select 1 from nr_stat where user_id = '00000000-0000-0000-0000-0000000000b2'), 'bezp: smazané skóre smaže i statistiky');
end $$;
select nr_zaloha('zkouška');
select pg_temp.ok((select data ? 'penize' and jsonb_array_length(data->'penize') = 2 and data ? 'nej' and jsonb_array_length(data->'hraci') = 3 from nr_zalohy order by id desc limit 1), 'bezp: záloha obsahuje peněženky, jména a nejlepší lety');
-- pojistka účtů: s děravými právy hráč roli nezmění, učitel a SQL Editor ano
begin;
grant select, insert, update on profiles to authenticated;
create policy dira on profiles for all to authenticated using (true) with check (true);
\ir ../nr8_pojistka_role.sql
\ir ../nr8_pojistka_role.sql
do $$ begin
  perform pg_temp.jako('b1');
  set local role authenticated;
  begin update profiles set role = 'teacher' where id = auth.uid(); perform pg_temp.ok(false, 'pojistka: hráč ze sebe neudělá učitele');
  exception when raise_exception then perform pg_temp.ok(sqlerrm = 'Tohle hráč nesmí.', 'pojistka: hráč ze sebe neudělá učitele'); end;
  perform pg_temp.jako('bf');
  update profiles set blocked = true where login_slug = 'bezpb';
  reset role;
  perform pg_temp.ok((select blocked from profiles where login_slug = 'bezpb'), 'pojistka: učitel smí dál blokovat');
  update profiles set display_name = 'BezpX' where login_slug = 'bezpb';
  perform pg_temp.ok((select display_name = 'BezpX' from profiles where login_slug = 'bezpb'), 'pojistka: SQL Editor smí všechno');
end $$;
rollback;
-- 1. místo v nr_kosm (Polárka) sedí s pořadím Celkem u každého hráče
insert into nr_let(user_id, yr, p0, p1, sc1, stav, t1) values ('00000000-0000-0000-0000-0000000000b1', 1, 0, 100, 25000, 'ok', now()), ('00000000-0000-0000-0000-0000000000b2', 1, 0, 110, 28000, 'ok', now());
select pg_temp.ok((select bool_and((nr_kosm(p.id)->'ramecky' ? 'polarka') = exists (select 1 from nr_celkem() c where c.user_id = p.id and c.misto = 1)) and count(*) = 3 from profiles p), 'bezp: Polárka = 1. místo v Celkem');
update profiles set blocked = true where login_slug = 'bezpb';
select pg_temp.ok((select bool_and((nr_kosm(p.id)->'ramecky' ? 'polarka') = exists (select 1 from nr_celkem() c where c.user_id = p.id and c.misto = 1)) from profiles p), 'bezp: Polárka po zablokování prvního');
update profiles set blocked = false where login_slug = 'bezpb';
-- K51 × K52: nabídka dne funguje i hráči, který má let v karanténě, a za dárky z letu omezeného stropem
do $$ declare r jsonb; n jsonb; v bigint; begin
  perform pg_temp.jako('b2');
  update nr_penize set darky = 0, own = '[]', nab = null where user_id = auth.uid();
  n := nr_nabidka()->'nab';
  perform pg_temp.ok(not (nr_pen_kup('nab', n->>'kus')->>'ok')::boolean, 'bezp × nab: bez dárků nabídka koupit nejde');
  r := pg_temp.let(true, 3500, 3500, '{"st":3000,"sd":120,"mz":60,"cid":"nk","ear":{"g":900000}}');
  perform pg_temp.ok(r->>'stav' = 'k' and (r->>'pripsano')::int = 18 * 3500 + 200, 'bezp × nab: let v karanténě, dárky do stropu (' || (r->>'pripsano') || ')');
  v := (select darky from nr_penize where user_id = auth.uid());
  r := nr_pen_kup('nab', n->>'kus');
  perform pg_temp.ok((r->>'ok')::boolean and (r->'pen'->>'d')::bigint = v - (n->>'cena')::int and (nr_nabidka()->'nab'->>'koupeno')::boolean, 'bezp × nab: koupeno za cenu nabídky ' || (n->>'cena'));
  r := nr_pen_kup('nab', n->>'kus');
  perform pg_temp.ok(not (r->>'ok')::boolean, 'bezp × nab: podruhé nejde');
end $$;
-- K53 převod hráčů z doby před ověřováním medailí (jednou, ze zálohy postupu na serveru, se stropem)
delete from nr_let; delete from nr_stat; delete from nr_pen_pohyb; delete from nr_postup; delete from nr_cfg where k = 'k53_prevod';
insert into nr_postup(user_id, v, tot, data) values
 ('00000000-0000-0000-0000-0000000000b1', 2, 300, '{"stat":"{\"fl\":300,\"air\":9000,\"lng\":130,\"g\":16000,\"gMx\":700,\"del\":400,\"near\":500,\"row\":650}","pas":"4","yr":"3","k7day":"{\"best\":8}","k7ms":"{\"dmN\":7}"}'),
 ('00000000-0000-0000-0000-0000000000b2', 2, 1, '{"stat":"{\"fl\":99999,\"air\":9999999,\"lng\":99999,\"g\":9999999,\"gMx\":9999,\"del\":99999,\"near\":99999,\"row\":99999}","pas":"4","yr":"50","k7day":"{\"best\":99}","k7ms":"{\"dmN\":99}"}');
insert into nr_stat(user_id, s) values ('00000000-0000-0000-0000-0000000000b1', '{"fl":200,"air":6000,"g":10000,"gMx":500,"del":300,"near":300,"row":400}');
set client_min_messages = warning;
\ir ../nr8_server.sql
set client_min_messages = notice;
do $$ declare r jsonb; n int; begin
  perform pg_temp.jako('b1');
  r := nr_med_ma(auth.uid());
  perform pg_temp.ok((r->>'fl')::int = 300 and (r->>'gt')::int = 16000 and (r->>'ch')::int = 400 and (r->>'rw')::int = 650 and (r->>'yr')::int = 2 and (r->>'st')::int = 8 and (r->>'dm')::int = 7, 'převod: poctivý starší hráč má na serveru totéž co ve hře');
  r := nr_pen_med(array['fl2','gt2','yr1','st2','dm2'], 'P1');
  perform pg_temp.ok(r->'ne' = '[]', 'převod: starší hráč o odměny nepřijde');
  perform pg_temp.jako('b2');
  r := nr_pen_med((select array_agg(k) from jsonb_object_keys(nr_pen_cenik()->'med') k), 'P2'); n := (r->>'pripsano')::int;
  perform pg_temp.ok(n <= 500 and exists (select 1 from jsonb_array_elements(r->'ne') x where x->>'k' = 'gt4') and exists (select 1 from jsonb_array_elements(r->'ne') x where x->>'k' = 'st1'), 'převod: upravený postup nového účtu nevynese skoro nic (' || n || ')');
  update nr_postup set data = data || '{"stat":"{\"fl\":9999,\"air\":999999,\"near\":99999}"}' where user_id = '00000000-0000-0000-0000-0000000000b1';
end $$;
set client_min_messages = warning;
\ir ../nr8_server.sql
set client_min_messages = notice;
select pg_temp.ok((nr_med_ma('00000000-0000-0000-0000-0000000000b1')->>'fl')::int = 300, 'převod: podruhé se nic nepřevezme');
