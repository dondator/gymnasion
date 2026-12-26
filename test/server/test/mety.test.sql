-- K84: místní zkouška met týdne a prvního letu dne v Rudém měsíci. Spouští test/server/test/spust.sh (místní PostgreSQL, NE Supabase).
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil, nr_penize, nr_pen_pohyb restart identity cascade;
delete from profiles; delete from auth.users;
insert into auth.users(id, email) values
 ('00000000-0000-0000-0000-0000000000a1', 'meta@hrac.gymnasion.app'),
 ('00000000-0000-0000-0000-0000000000a2', 'metb@hrac.gymnasion.app'),
 ('00000000-0000-0000-0000-0000000000a3', 'metc@hrac.gymnasion.app'),
 ('00000000-0000-0000-0000-0000000000ff', 'ucitel@skola.cz');
insert into profiles(id, role, display_name, login_slug, created_at) values
 ('00000000-0000-0000-0000-0000000000a1', 'guest', 'Meta', 'meta', now() - interval '30 days'),
 ('00000000-0000-0000-0000-0000000000a2', 'guest', 'Metb', 'metb', now() - interval '30 days'),
 ('00000000-0000-0000-0000-0000000000a3', 'guest', 'Metc', 'metc', now() - interval '30 days'),
 ('00000000-0000-0000-0000-0000000000ff', 'teacher', 'Učitel', 'ucitel', now() - interval '30 days');
create or replace function pg_temp.jako(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', u, false) $$;
create or replace function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'SELHALO: %', m; end if; raise notice 'OK  %', m; end $$;
create or replace function pg_temp.d() returns bigint language sql as $$ select coalesce((select darky from nr_penize where user_id = auth.uid()), 0) $$;
create or replace function pg_temp.pred(s int) returns void language sql as $$ update nr_let set t0 = t0 - make_interval(secs => s) where user_id = auth.uid() $$;
-- jeden let Rudého měsíce dlouhý p s (souhrn s mačkáním, bez dárků z letu); vrací odpověď serveru
create or replace function pg_temp.let(p numeric, sum jsonb default '{"st":40,"sd":120}') returns jsonb language plpgsql as $$
declare r jsonb; i bigint;
begin
  perform pg_temp.pred(5);
  r := nr_rm_start(3); i := (r->>'id')::bigint;
  if i is null then raise exception 'start: %', r; end if;
  perform pg_temp.pred(ceil(p)::int + 1);
  return nr_let_konec(i, p, sum) || jsonb_build_object('id', i);
end $$;

set client_min_messages = notice;
do $$
declare r jsonb; i bigint; j bigint; v bigint; a text := '00000000-0000-0000-0000-0000000000a1'; b text := '00000000-0000-0000-0000-0000000000a2';
  c text := '00000000-0000-0000-0000-0000000000a3'; u text := '00000000-0000-0000-0000-0000000000ff'; s jsonb;
begin
  perform pg_temp.jako(a);
  s := nr_info()->'rm_mety';
  perform pg_temp.ok(s->'p' = '[[26550,300],[74550,1000],[193200,3000]]'::jsonb and s->'mam' = '[]'::jsonb and (s->'den'->>'d')::int = 200 and (s->'den'->>'s')::int = 20 and (s->'den'->>'je')::boolean = false,
    'mety: nr_info hlásí prahy, nic splněno, první let dne nevybrán');
  perform pg_temp.ok(nr_skore_rm(45) = 26550 and nr_skore_rm(105) = 74550 and nr_skore_rm(210) = 193200, 'mety: prahy = 45 s, 105 s a 210 s letu (K88)');
  update nr_cfg set v = '[[37200,300],[120000,1000],[330000,3000]]' where k = 'rm_mety';   -- zbytek souboru měří na prazích 60 / 150 / 300 s

  -- krátký let (10 s): žádná meta, první let dne až od 20 s
  r := pg_temp.let(10);
  perform pg_temp.ok(r->>'stav' = 'ok' and r->'rm_mety' = '[]'::jsonb and (r->>'rm_den')::int = 0 and pg_temp.d() = 0, 'den: let 10 s první let dne nedá');
  -- 59,9 s: těsně pod Bronzem, první let dne ano
  r := pg_temp.let(59.9);
  perform pg_temp.ok(r->'rm_mety' = '[]'::jsonb and (r->>'rm_den')::int = 200 and pg_temp.d() = 200 and (r->'pen'->>'d')::int = 200, 'den: první platný let dne (59,9 s) dá 200, těsně pod Bronzem meta není');
  r := pg_temp.let(30);
  perform pg_temp.ok((r->>'rm_den')::int = 0 and pg_temp.d() = 200, 'den: druhý let téhož dne už nic');
  -- Bronz
  r := pg_temp.let(60); i := (r->>'id')::bigint;
  perform pg_temp.ok(r->'rm_mety' = '[{"m":1,"d":300}]'::jsonb and pg_temp.d() = 500 and (r->'pen'->>'d')::int = 500, 'mety: 60 s = Bronz + 300 (konto v odpovědi 500)');
  r := pg_temp.let(80);
  perform pg_temp.ok(r->'rm_mety' = '[]'::jsonb and pg_temp.d() = 500, 'mety: Bronz podruhé v týdnu nic');
  perform pg_temp.ok(nr_rm_bonus(a::uuid, i) = '{"rm_mety":[],"rm_den":0}'::jsonb and pg_temp.d() = 500, 'mety: opakované volání pro stejný let nic nepřipíše');
  -- Stříbro (Bronz už má)
  r := pg_temp.let(150, '{"st":90,"sd":120,"cid":"M1","ear":{"g":100,"gold":0,"cil":0,"lvl":0,"lv":1,"ups":0,"rev":0}}');
  perform pg_temp.ok(r->'rm_mety' = '[{"m":2,"d":1000}]'::jsonb and (r->>'pripsano')::int = 100 and pg_temp.d() = 1600 and (r->'pen'->>'d')::int = 1600,
    'mety: 150 s = Stříbro + 1 000; dárky z letu (100) zvlášť, konto v odpovědi 1 600');
  r := nr_pen_let_off(jsonb_build_object('cid', 'M1b', 'let', (r->>'id')::bigint, 'dur', 150, 'ear', '{"g":100}'::jsonb));
  perform pg_temp.ok((r->>'dup')::boolean and pg_temp.d() = 1600, 'mety: let z fronty se stejným číslem letu se nepřipíše podruhé (meta nemá let_id)');
  s := nr_info()->'rm_mety';
  perform pg_temp.ok(s->'mam' = '[1,2]'::jsonb and (s->'den'->>'je')::boolean, 'mety: nr_info – mám Bronz a Stříbro, první let dne vybrán');
  perform pg_temp.ok((select count(*) from nr_pen_pohyb where user_id = a::uuid and druh in ('rmm', 'rmd') and let_id is null) = 3, 'mety: v deníku 2 mety a 1 první let dne');

  -- Zlato: všechny tři naráz + první let dne
  perform pg_temp.jako(c);
  r := pg_temp.let(300, '{"st":200,"sd":120}');
  perform pg_temp.ok(r->'rm_mety' = '[{"m":1,"d":300},{"m":2,"d":1000},{"m":3,"d":3000}]'::jsonb and (r->>'rm_den')::int = 200 and pg_temp.d() = 4500, 'mety: 300 s napoprvé = Bronz + Stříbro + Zlato + první let dne (4 500)');
  r := pg_temp.let(400, '{"st":200,"sd":120}');
  perform pg_temp.ok(r->'rm_mety' = '[]'::jsonb and pg_temp.d() = 4500, 'mety: víc než tři mety nejsou');

  -- neplatný let: postup rychlejší než čas na serveru
  perform pg_temp.jako(b);
  perform pg_temp.pred(5);
  r := nr_rm_start(3); i := (r->>'id')::bigint; perform pg_temp.pred(20);
  r := nr_let_konec(i, 400, '{"st":40,"sd":120}');
  perform pg_temp.ok(r->>'stav' = 'x' and not (r ? 'rm_mety') and pg_temp.d() = 0 and not exists (select 1 from nr_pen_pohyb where user_id = b::uuid), 'mety: neplatný let (stav x) nic nedostane');
  perform pg_temp.ok(nr_rm_bonus(b::uuid, i) = '{"rm_mety":[],"rm_den":0}'::jsonb and pg_temp.d() = 0, 'mety: ani přímým voláním');
  -- verze pravidel 1: let otevřený podle starých pravidel
  insert into nr_let(user_id, yr, p0, sc0, rezim, pv, t0) values (b::uuid, 1, 0, 0, 'rm', 1, now() - interval '200 seconds') returning id into j;
  r := nr_let_konec(j, 160, '{"st":40,"sd":120}');
  perform pg_temp.ok(r->>'stav' = 'x' and pg_temp.d() = 0, 'mety: let podle pravidel verze 1 nic nedostane');
  update nr_let set stav = 'ok', sc1 = 200000, p1 = 160, t1 = now() where id = j;
  perform pg_temp.ok(nr_rm_bonus(b::uuid, j) = '{"rm_mety":[],"rm_den":0}'::jsonb and pg_temp.d() = 0, 'mety: verze 1 nedostane nic, ani kdyby let platil');
  update nr_let set stav = 'x', sc1 = null, p1 = null where id = j;
  -- cizí let
  perform pg_temp.ok(nr_rm_bonus(b::uuid, (select max(id) from nr_let where user_id = c::uuid)) = '{"rm_mety":[],"rm_den":0}'::jsonb and pg_temp.d() = 0, 'mety: za cizí let nic');
  -- klasický let mety nedává
  perform pg_temp.pred(5);
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.pred(61);
  r := nr_let_konec(i, 60, '{"st":40,"sd":120}');
  perform pg_temp.ok(r->>'stav' = 'ok' and not (r ? 'rm_mety') and pg_temp.d() = 0, 'mety: klasický let nedává mety ani první let dne');
  -- karanténa: nic, po schválení učitelem ano
  r := pg_temp.let(70, '{"st":0}'); i := (r->>'id')::bigint;
  perform pg_temp.ok(r->>'stav' = 'k' and r->'rm_mety' is null and pg_temp.d() = 0, 'mety: let v karanténě zatím nic');
  perform pg_temp.jako(u); perform nr_u_rozhodni(i, 'schvalit'); perform nr_u_rozhodni(i, 'schvalit'); perform pg_temp.jako(b);
  perform pg_temp.ok(pg_temp.d() = 500, 'mety: po schválení učitelem Bronz + první let dne (500), dvojí schválení jen jednou');

  -- nový den: první let dne znovu (let posunutý o den dopředu); mety týdne se hlídají zvlášť
  perform pg_temp.jako(a); v := pg_temp.d();
  r := pg_temp.let(25); i := (r->>'id')::bigint;
  perform pg_temp.ok((r->>'rm_den')::int = 0 and pg_temp.d() = v, 'den: dnes už vybráno');
  update nr_let set t1 = t1 + interval '7 days' where id = i;
  perform pg_temp.ok(nr_rm_bonus(a::uuid, i) = '{"rm_mety":[],"rm_den":200}'::jsonb and pg_temp.d() = v + 200, 'den: jiný den = první let dne znovu');
  perform pg_temp.ok(nr_rm_bonus(a::uuid, i) = '{"rm_mety":[],"rm_den":0}'::jsonb and pg_temp.d() = v + 200, 'den: a zase jen jednou');
  -- nový týden: mety znovu
  r := pg_temp.let(155); i := (r->>'id')::bigint;
  perform pg_temp.ok(r->'rm_mety' = '[]'::jsonb and pg_temp.d() = v + 200, 'mety: tento týden už Bronz i Stříbro má');
  update nr_let set t1 = t1 + interval '7 days' where id = i;
  perform pg_temp.ok(nr_rm_bonus(a::uuid, i) = '{"rm_mety":[{"m":1,"d":300},{"m":2,"d":1000}],"rm_den":0}'::jsonb and pg_temp.d() = v + 1500, 'mety: nový týden = Bronz a Stříbro znovu');
  perform pg_temp.ok(nr_rm_bonus(a::uuid, i) = '{"rm_mety":[],"rm_den":0}'::jsonb and pg_temp.d() = v + 1500, 'mety: a v novém týdnu zase jen jednou');
  perform pg_temp.ok((nr_info()->'rm_mety'->'mam') = '[1,2]'::jsonb, 'mety: nr_info ukazuje jen mety tohoto týdne');
  -- hra je volat nesmí
  perform pg_temp.ok(not has_function_privilege('authenticated', 'public.nr_rm_bonus(uuid, bigint)', 'execute') and not has_function_privilege('anon', 'public.nr_rm_bonus(uuid, bigint)', 'execute')
    and not has_function_privilege('authenticated', 'public.nr_rm_mety_stav(uuid)', 'execute'), 'mety: nr_rm_bonus a nr_rm_mety_stav hra volat nesmí');
  -- vypnutí jedním řádkem
  update nr_cfg set v = '[]' where k = 'rm_mety'; update nr_cfg set v = '{"s":20,"d":0}' where k = 'rm_den';
  perform pg_temp.jako(c); v := pg_temp.d();
  update nr_pen_pohyb set cid = cid || ':x' where user_id = c::uuid and druh in ('rmm', 'rmd');
  r := pg_temp.let(310, '{"st":200,"sd":120}');
  perform pg_temp.ok(r->'rm_mety' = '[]'::jsonb and (r->>'rm_den')::int = 0 and pg_temp.d() = v, 'mety: prázdné rm_mety a rm_den.d = 0 = vypnuto');
  update nr_cfg set v = '[[26550,300],[74550,1000],[193200,3000]]' where k = 'rm_mety'; update nr_cfg set v = '{"s":20,"d":200}' where k = 'rm_den';
end $$;
