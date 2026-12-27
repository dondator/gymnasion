-- K97: přehled hráčů s grafy a lety bez účtu. Spouští test/server/test/spust.sh (místní PostgreSQL, NE Supabase).
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil, nr_penize, nr_pen_pohyb, nr_ohlas, nr_host restart identity cascade;
delete from profiles; delete from auth.users;
insert into auth.users(id, email) select ('00000000-0000-0000-0000-0000000000' || x)::uuid, x || '@hrac.gymnasion.app' from unnest(array['c1','c2','c3','ff']) x;
insert into profiles(id, role, display_name, login_slug, created_at) values
 ('00000000-0000-0000-0000-0000000000c1', 'guest', 'Věrná', 'verna', now() - interval '5 days'), ('00000000-0000-0000-0000-0000000000c2', 'guest', 'Jednou', 'jednou', now() - interval '4 days'),
 ('00000000-0000-0000-0000-0000000000c3', 'guest', 'Dnes', 'dnes', now()), ('00000000-0000-0000-0000-0000000000ff', 'teacher', 'Učitel', 'ucitel', now());
create or replace function pg_temp.jako(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', case when u = '' then '' else '00000000-0000-0000-0000-0000000000' || u end, false) $$;
create or replace function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'SELHALO: %', m; end if; raise notice 'OK  %', m; end $$;
create or replace function pg_temp.let(u text, dz int, y int, a int, b int, kd text, rm boolean default false) returns void language sql as $$
  insert into nr_let(user_id, rezim, pv, yr, p0, p1, sc1, stav, t0, t1, dur, sum) select ('00000000-0000-0000-0000-0000000000' || u)::uuid, case when rm then 'rm' else 'k' end, 2, y, a, b, 100, 'ok', x, x + make_interval(secs => b - a), b - a, jsonb_build_object('g', 50, 'kd', kd)
  from (select ((nr_dnes() - dz)::timestamp + interval '10 hours') at time zone 'Europe/Prague' + make_interval(secs => (select count(*) from nr_let) * 300) as x) q $$;
update nr_cfg set v = to_jsonb(now() - interval '60 days') where k = 'spusteno';
insert into nr_cfg(k, v) values ('spusteno', to_jsonb(now() - interval '60 days')) on conflict (k) do nothing;
-- Věrná: 5 dní zpět dva lety (0→50, 40→90), další den 80→480?? ne: rok 1 končí kapitolou, proto 440→480; dnes rok 2
select pg_temp.let('c1', 5, 1, 0, 50, 'ch'), pg_temp.let('c1', 5, 1, 40, 90, 'ic0'), pg_temp.let('c1', 4, 1, 440, 480, ''), pg_temp.let('c1', 0, 2, 0, 70, 'ch'), pg_temp.let('c1', 0, 1, 0, 45, 'mg', true);
select pg_temp.let('c2', 4, 1, 0, 30, 'ch'), pg_temp.let('ff', 4, 1, 0, 30, 'ch');
insert into nr_penize(user_id, darky, own) values ('00000000-0000-0000-0000-0000000000c1', 700, '["char:elf"]');
insert into nr_pen_pohyb(user_id, druh, castka, info) values ('00000000-0000-0000-0000-0000000000c1', 'let', 6000, null), ('00000000-0000-0000-0000-0000000000c1', 'nakup', -5000, '{"druh":"kos","id":"char:elf"}'),
 ('00000000-0000-0000-0000-0000000000c1', 'nakup', -300, '{"druh":"one","id":"head"}'), ('00000000-0000-0000-0000-0000000000c1', 'vraceno', 300, '{"druh":"vratit","id":"head"}');
insert into nr_profil(user_id, look) values ('00000000-0000-0000-0000-0000000000c1', '{"c":"elf","cv":null,"p":"jet"}'), ('00000000-0000-0000-0000-0000000000c2', 'rozbité') on conflict (user_id) do update set look = excluded.look;
set client_min_messages = notice;
do $$
declare s jsonb; h jsonb; i int; f text;
begin
  perform pg_temp.ok(has_function_privilege('anon', 'nr_host_let(jsonb)', 'execute') and not has_table_privilege('anon', 'nr_host', 'select') and not has_table_privilege('authenticated', 'nr_host', 'select')
    and (select relrowsecurity from pg_class where relname = 'nr_host'), 'K97: let bez účtu smí poslat kdokoli, číst tabulku nikdo');
  foreach f in array array['nr_u_stat(int)', 'nr_u_hraci()', 'nr_u_detail(uuid)'] loop
    perform pg_temp.ok(not has_function_privilege('anon', f, 'execute') and has_function_privilege('authenticated', f, 'execute'), 'K97: ' || f || ' jen pro přihlášené');
  end loop;
  perform pg_temp.jako('c1');
  begin perform nr_u_stat(14); perform pg_temp.ok(false, 'hráč'); exception when raise_exception then perform pg_temp.ok(sqlerrm = 'Jen pro učitele.', 'K97: hráč čísla nedostane'); end;
  begin perform nr_u_detail('00000000-0000-0000-0000-0000000000c2'); perform pg_temp.ok(false, 'hráč'); exception when raise_exception then perform pg_temp.ok(sqlerrm = 'Jen pro učitele.', 'K97: hráč nevidí detail jiného'); end;
  -- host
  perform pg_temp.jako('');
  perform pg_temp.ok(nr_host_let('{"n":1,"d":0,"prvni":true,"s":0,"yr":1,"p0":0,"p1":85.5,"rm":false,"kd":"ch","dotyk":true,"m":["ves","nesmysl"]}'), 'K97: let bez účtu se uloží');
  perform pg_temp.ok((select m = array['ves'] and den = nr_dnes() from nr_host), 'K97: neznámé mety se zahodí');
  perform pg_temp.ok(not nr_host_let('{"n":1,"d":0,"yr":1,"p0":0,"p1":999}') and not nr_host_let('{"n":0,"d":0,"yr":1,"p0":0,"p1":9}') and not nr_host_let('{"n":"x","d":0,"yr":1,"p0":0,"p1":9}') and not nr_host_let('[]') and not nr_host_let(null)
    and not nr_host_let('{}') and not nr_host_let(jsonb_build_object('n', 1, 'd', 0, 'yr', 1, 'p0', 0, 'p1', 9, 'x', (select string_agg(md5(q::text), '') from generate_series(1, 200) q))) and (select count(*) = 1 from nr_host), 'K97: nesmysly se neuloží');
  perform nr_host_let('{"n":40,"d":3,"prvni":true,"s":1,"yr":2,"p0":0,"p1":20}');
  insert into nr_host(at, den, n, d, prvni, stary, yr, p0, p1, rm) values (now() - interval '3 days', nr_dnes() - 3, 1, 0, true, false, 1, 0, 30, false), (now() - interval '2 days', nr_dnes() - 2, 5, 1, true, false, 1, 0, 30, false);
  -- čísla
  perform pg_temp.jako('ff'); s := nr_u_stat(14);
  perform pg_temp.ok(jsonb_array_length(s->'dny') = 14, 'K97: 14 dní');
  h := s->'dny'->13; perform pg_temp.ok((h->>'uv')::int = 1 and (h->>'un')::int = 0 and (h->>'hn')::int = 1 and (h->>'hv')::int = 1, 'K97: dnes 1 se vrátil, bez účtu 1 nový a 1 starý ' || h::text);
  h := s->'dny'->8; perform pg_temp.ok((h->>'un')::int = 1 and (h->>'ul')::int = 2, 'K97: před 5 dny 1 nová, 2 lety');
  h := s->'dny'->9; perform pg_temp.ok((h->>'un')::int = 1 and (h->>'uv')::int = 1, 'K97: učitel se nepočítá');
  h := s->'navrat'->1; perform pg_temp.ok((h->>'uz')::int = 2 and (h->>'un')::int = 1 and (h->>'hz')::int = 1 and (h->>'hn')::int = 1, 'K97: návrat druhý den ' || h::text);
  h := s->'cesta'->'u'; perform pg_temp.ok((h->>'let1')::int = 2 and (h->>'ves')::int = 1 and (h->>'rok1')::int = 1 and (h->>'reg')::int = 3, 'K97: cesta s účtem ' || h::text);
  h := s->'cesta'->'h'; perform pg_temp.ok((h->>'let1')::int = 2 and (h->>'ves')::int = 1, 'K97: cesta bez účtu ' || h::text);
  -- úsek 1 roku 1: začalo Věrná 1., Jednou, 3 hosté = 5, prošlo Věrná a host 85 = 2; úsek 2: Věrná 2×, host = 3, prošlo 2 (90 a 85)
  select x into h from jsonb_array_elements(s->'useky') x where x->>'r' = '1' and x->>'i' = '0'; perform pg_temp.ok((h->>'v')::int = 5 and (h->>'p')::int = 2, 'K97: průchod 1. úseku ' || h::text);
  select x into h from jsonb_array_elements(s->'useky') x where x->>'r' = '1' and x->>'i' = '1'; perform pg_temp.ok((h->>'v')::int = 3 and (h->>'p')::int = 2, 'K97: průchod 2. úseku ' || h::text);
  select x into h from jsonb_array_elements(s->'useky') x where x->>'r' = 'rm' and x->>'i' = '0'; perform pg_temp.ok((h->>'v')::int = 1 and (h->>'p')::int = 1, 'K97: Rudý měsíc po 30 s');
  perform pg_temp.ok((s->'pokusy'->0->>'med')::numeric = 3 and (s->'pokusy'->0->>'z')::int = 1, 'K97: pokusy na rok 1');
  perform pg_temp.ok((select (x->>'n')::int = 3 from jsonb_array_elements(s->'narazy') x where x->>'r' = '1' and x->>'k' = 'ch'), 'K97: nárazy do komínů v roce 1');
  h := s->'darky'->13; perform pg_temp.ok((h->>'plus')::int = 6000 and (h->>'minus')::int = 5000, 'K97: vydělané a utracené (vrácení se odečte) ' || h::text);
  perform pg_temp.ok(s->'nakupy'->0->>'id' = 'char:elf' and s->'nosi'->0->>'c' = 'elf' and jsonb_array_length(s->'nosi') = 1, 'K97: nákupy a co nosí (rozbitý vzhled nevadí)');
  h := nr_u_hraci(); perform pg_temp.ok(jsonb_array_length(h) = 3 and h->0->>'jmeno' = 'Věrná' and (h->0->>'letu')::int = 5 and (h->0->>'dni')::int = 3 and (h->0->>'yr')::int = 2, 'K97: seznam hráčů');
  h := nr_u_detail('00000000-0000-0000-0000-0000000000c1');
  perform pg_temp.ok(jsonb_array_length(h->'lety') = 5 and (h->'souhrn'->>'rm')::int = 1 and (h->'minus'->>'kos')::int = 5000 and jsonb_array_length(h->'roky') = 1 and h->'penize'->'own' ? 'char:elf', 'K97: detail hráče');
  perform pg_temp.ok((nr_u_detail('00000000-0000-0000-0000-0000000000c3')->'souhrn'->>'letu')::int = 0, 'K97: hráč bez letu nespadne');
  -- pojistka proti zahlcení
  perform pg_temp.jako('');
  for i in 1..230 loop perform nr_host_let('{"n":2,"d":0,"yr":1,"p0":0,"p1":5}'); end loop;
  perform pg_temp.ok((select count(*) from nr_host where at > now() - interval '1 minute') = 200, 'K97: nejvýš 200 záznamů za minutu');
end $$;
