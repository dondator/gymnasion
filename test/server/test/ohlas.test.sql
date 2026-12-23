-- K34: místní zkouška zpětné vazby, značky zdroje a přehledu testu. Spouští test/server/test/spust.sh (místní PostgreSQL, NE Supabase).
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil, nr_penize, nr_pen_pohyb, nr_ohlas restart identity cascade;
delete from profiles; delete from auth.users;
insert into auth.users(id, email) select ('00000000-0000-0000-0000-0000000000' || x)::uuid, x || '@hrac.gymnasion.app' from unnest(array['b1','b2','b3','b4','ff']) x;
insert into profiles(id, role, display_name, login_slug, created_at) values
 ('00000000-0000-0000-0000-0000000000b1', 'guest', 'Píše', 'pise', now()),
 ('00000000-0000-0000-0000-0000000000b2', 'guest', 'Mlčí', 'mlci', now()),
 ('00000000-0000-0000-0000-0000000000b3', 'guest', 'Starý', 'stary', now() - interval '20 days'),
 ('00000000-0000-0000-0000-0000000000b4', 'guest', 'Blok', 'blok', now()),
 ('00000000-0000-0000-0000-0000000000ff', 'teacher', 'Učitel', 'ucitel', now());
update profiles set blocked = true where display_name = 'Blok';
create or replace function pg_temp.jako(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', case when u = '' then '' else '00000000-0000-0000-0000-0000000000' || u end, false) $$;
create or replace function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'SELHALO: %', m; end if; raise notice 'OK  %', m; end $$;
create or replace function pg_temp.d() returns bigint language sql as $$ select coalesce((select darky from nr_penize where user_id = auth.uid()), 0) $$;
set client_min_messages = notice;
do $$
declare r jsonb; i int; o nr_ohlas; dl text := 'Přidejte prosím závody s kamarádem.';
begin
  -- práva
  perform pg_temp.ok(not has_table_privilege('authenticated', 'nr_ohlas', 'select') and not has_table_privilege('authenticated', 'nr_ohlas', 'insert')
    and (select relrowsecurity from pg_class where relname = 'nr_ohlas'), 'ohlas: tabulka jen přes funkce (RLS, žádná práva)');
  perform pg_temp.ok(has_function_privilege('authenticated', 'nr_ohlas_posli(text,text,int,jsonb)', 'execute')
    and not has_function_privilege('anon', 'nr_ohlas_posli(text,text,int,jsonb)', 'execute')
    and not has_function_privilege('anon', 'nr_zdroj(text)', 'execute'), 'ohlas: posílat smí jen přihlášený');
  perform pg_temp.jako('');
  begin perform nr_ohlas_posli('napad', dl); perform pg_temp.ok(false, 'nepřihlášený'); exception when raise_exception then
    perform pg_temp.ok(sqlerrm = 'Nejsi přihlášený.', 'ohlas: nepřihlášený neodešle'); end;
  perform pg_temp.jako('b4');
  begin perform nr_ohlas_posli('napad', dl); perform pg_temp.ok(false, 'blokovaný'); exception when raise_exception then
    perform pg_temp.ok(sqlerrm = 'Nejsi přihlášený.', 'ohlas: zablokovaný neodešle'); end;

  -- krátký text bez odměny, první dlouhý s odměnou, další už ne
  perform pg_temp.jako('b1');
  perform pg_temp.ok(not (nr_kosm(auth.uid())->'tituly' ? 'radce'), 'ohlas: titul Rádce zatím není');
  r := nr_ohlas_posli('napad', '  Víc sněhu.          ');
  perform pg_temp.ok((r->>'ok')::boolean and r->'odmena' is null and pg_temp.d() = 0, 'ohlas: krátký text se uloží bez odměny (mezery se nepočítají)');
  r := nr_ohlas_posli('chyba', '   ');
  perform pg_temp.ok(not (r->>'ok')::boolean and (select count(*) from nr_ohlas) = 1, 'ohlas: prázdná zpráva neprojde');
  r := nr_ohlas_posli('vtip', dl);
  perform pg_temp.ok(not (r->>'ok')::boolean, 'ohlas: neznámý druh neprojde');
  r := nr_ohlas_posli('napad', dl, 3, jsonb_build_object('verze', 'K34', 'rok', 2, 'kap', 3, 'pul', 1, 'let', 41, 'w', 844, 'h', 390, 'dotyk', true,
    'ua', repeat('x', 500), 'cizi', 'pole', 'kolo', 7));
  perform pg_temp.ok((r->'odmena'->>'darky')::int = 300 and r->'odmena'->>'titul' = 'radce' and (r->'pen'->>'d')::int = 300 and pg_temp.d() = 300, 'ohlas: první delší zpráva = 300 dárků a titul');
  perform pg_temp.ok(nr_kosm(auth.uid())->'tituly' ? 'radce', 'ohlas: titul Rádce odemčený');
  perform nr_profil_uloz(null, null, 'radce', 1, 0);
  perform pg_temp.ok(nr_info()->>'titul' = 'radce' and nr_karta('Píše')->>'titul' = 'radce', 'ohlas: titul jde nosit a je na kartě');
  perform pg_temp.ok((select count(*) from nr_pen_pohyb where user_id = auth.uid() and druh = 'ohlas' and castka = 300) = 1, 'ohlas: odměna v deníku peněženky');
  select * into o from nr_ohlas where id = (r->>'id')::bigint;
  perform pg_temp.ok(o.znamka is null and char_length(o.ctx->>'ua') = 120 and not o.ctx ? 'cizi' and (o.ctx->>'let')::int = 41 and (o.ctx->>'dotyk')::boolean, 'ohlas: údaje jen známá pole, prohlížeč do 120 znaků');
  r := nr_ohlas_posli('pochvala', dl || ' Ještě jednou.');
  perform pg_temp.ok((r->>'ok')::boolean and r->'odmena' is null and pg_temp.d() = 300, 'ohlas: podruhé bez odměny');
  perform nr_postup_smaz();
  r := nr_ohlas_posli('pochvala', dl || ' Po novém začátku.');
  perform pg_temp.ok((r->>'ok')::boolean and r->'odmena' is null and pg_temp.d() = 0, 'ohlas: „Začít od nuly“ odměnu znovu nedá');
  -- divné údaje nespadnou
  r := nr_ohlas_posli('chyba', repeat('a', 700), null, '[1,2]');
  perform pg_temp.ok((r->>'ok')::boolean and (select char_length(text) from nr_ohlas where id = (r->>'id')::bigint) = 500, 'ohlas: text oříznutý na 500, divné údaje nevadí');

  -- limity: 5 za den (už jich je 5), 30 celkem
  r := nr_ohlas_posli('napad', dl);
  perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' like 'Dnes%' and (select count(*) from nr_ohlas) = 5, 'ohlas: šestá zpráva za den neprojde');
  update nr_ohlas set at = at - interval '1 day';
  r := nr_ohlas_posli('napad', dl);
  perform pg_temp.ok((r->>'ok')::boolean, 'ohlas: další den zase jde');
  insert into nr_ohlas(user_id, druh, text, at) select auth.uid(), 'napad', 'x', now() - interval '3 days' from generate_series(1, 24);
  r := nr_ohlas_posli('napad', dl);
  perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' like 'Víc%', 'ohlas: nejvýš 30 zpráv na účet');

  -- známka: jedna na kolo, hodinu jde opravit, bez odměny, limit zpráv se jí netýká
  r := nr_ohlas_posli('bavi', null, 3, '{"kolo":1}');
  perform pg_temp.ok((r->>'ok')::boolean and r->'odmena' is null, 'známka: uložená i po vyčerpání zpráv');
  r := nr_ohlas_posli('bavi', 'Nejlepší je město a hudba v něm.', 2, '{"kolo":1}');
  perform pg_temp.ok((r->>'ok')::boolean and r->'odmena' is null and (select count(*) from nr_ohlas where druh = 'bavi') = 1
    and (select znamka = 2 and text like 'Nejlepší%' from nr_ohlas where druh = 'bavi'), 'známka: oprava a text ve stejném řádku, bez odměny');
  update nr_ohlas set at = now() - interval '2 hours' where druh = 'bavi';
  r := nr_ohlas_posli('bavi', null, 1, '{"kolo":1}');
  perform pg_temp.ok(not (r->>'ok')::boolean and (r->>'dup')::boolean and (select znamka from nr_ohlas where druh = 'bavi') = 2, 'známka: později už kolo nejde změnit');
  r := nr_ohlas_posli('bavi', null, 3, '{"kolo":2}');
  perform pg_temp.ok((r->>'ok')::boolean and (select count(*) from nr_ohlas where druh = 'bavi') = 2, 'známka: druhé kolo zvlášť');
  perform pg_temp.ok(not (nr_ohlas_posli('bavi', null, 3, '{"kolo":3}')->>'ok')::boolean and not (nr_ohlas_posli('bavi', null, 4, '{"kolo":1}')->>'ok')::boolean
    and not (nr_ohlas_posli('bavi', null, null, '{"kolo":1}')->>'ok')::boolean, 'známka: třetí kolo a známka mimo 1–3 neprojdou');
  -- jen známka s dlouhým textem nedá odměnu ani hráči, který ještě nepsal
  perform pg_temp.jako('b2');
  r := nr_ohlas_posli('bavi', dl, 1, '{"kolo":1}');
  perform pg_temp.ok(r->'odmena' is null and pg_temp.d() = 0, 'známka: text k otázce je bez odměny');

  -- značka zdroje
  perform pg_temp.ok(not nr_zdroj('Velká!') and not nr_zdroj(repeat('a', 17)) and not nr_zdroj('') and not nr_zdroj(null), 'zdroj: neplatná značka se neuloží');
  perform pg_temp.ok(nr_zdroj('trida-2a'), 'zdroj: značka přijatá');
  perform pg_temp.ok((select zdroj from nr_profil where user_id = auth.uid()) = 'trida-2a', 'zdroj: uložený po registraci');
  perform pg_temp.ok(not nr_zdroj('jiny'), 'zdroj: druhá značka odmítnutá');
  perform pg_temp.ok((select zdroj from nr_profil where user_id = auth.uid()) = 'trida-2a', 'zdroj: nejde přepsat');
  perform nr_postup_smaz();
  perform pg_temp.ok((select zdroj from nr_profil where user_id = auth.uid()) = 'trida-2a', 'zdroj: „Začít od nuly“ ho nemění');
  perform pg_temp.jako('b3');
  perform pg_temp.ok(not nr_zdroj('pozde') and not exists (select 1 from nr_profil where user_id = auth.uid() and zdroj is not null), 'zdroj: starší účet značku nedostane');

  -- učitel
  begin perform nr_u_ohlasy(30); perform pg_temp.ok(false, 'hráč nesmí číst zprávy'); exception when raise_exception then
    perform pg_temp.ok(sqlerrm = 'Jen pro učitele.', 'učitel: hráč zprávy ostatních nepřečte'); end;
  begin perform nr_u_test(30); perform pg_temp.ok(false, 'hráč nesmí přehled'); exception when raise_exception then
    perform pg_temp.ok(sqlerrm = 'Jen pro učitele.', 'učitel: hráč přehled testu nevidí'); end;
  -- lety: Píše (bez značky) před 10 dny a den potom, Mlčí (trida-2a) před 10 dny 10 letů, Starý jen dnes
  insert into nr_let(user_id, yr, p0, p1, sc1, dur, stav, t0, t1, rezim)
  select ('00000000-0000-0000-0000-0000000000' || x.u)::uuid, x.yr, 0, x.p1, 1, x.dur, 'ok', now() - make_interval(days => x.dni), now() - make_interval(days => x.dni), x.rz
  from (values ('b1', 1, 85, 90, 10, 'k'), ('b1', 1, 480, 500, 9, 'k'), ('b1', 2, 70, 70, 1, 'k'), ('b1', 2, 470, 470, 1, 'k'), ('b1', 3, 130, 130, 1, 'k'),
               ('b1', 5, 200, 200, 1, 'k'), ('b1', 1, 500, 500, 1, 'rm'), ('b1', 1, 100, 100, 1, 'rm'), ('b3', 1, 30, 30, 0, 'k')) x(u, yr, p1, dur, dni, rz);
  insert into nr_let(user_id, yr, p0, p1, sc1, dur, stav, t0, t1) select '00000000-0000-0000-0000-0000000000b2', 1, 0, 60, 1, 600, 'ok', now() - interval '10 days', now() - interval '10 days' from generate_series(1, 10);
  perform pg_temp.jako('ff');
  r := nr_u_test(30);
  perform pg_temp.ok((r->0->>'vse')::boolean and (r->0->>'reg')::int = 4 and (r->0->>'let1')::int = 3 and (r->0->>'let10')::int = 1
    and (r->0->>'vesnice')::int = 1 and (r->0->>'rok1')::int = 1, 'učitel: trychtýř 4 → 3 → 1 → 1 → 1');
  perform pg_temp.ok((r->0->>'den')::int = 50 and (r->0->>'den_z')::int = 2 and (r->0->>'tyden')::int = 50, 'učitel: návrat 1 ze 2');
  perform pg_temp.ok(jsonb_array_length(r) = 3 and exists (select 1 from jsonb_array_elements(r) x where x->>'zdroj' = 'trida-2a' and (x->>'reg')::int = 1
    and (x->>'den')::int = 0 and (x->>'lety')::numeric = 10 and (x->>'minuty')::numeric = 10), 'učitel: řádek zdroje (10 letů, 10 min bez pauz, návrat 0 %)');
  perform pg_temp.ok((r->0->>'den')::int = (nr_u_prehled()->>'navrat_den')::int and (r->0->>'tyden')::int = (nr_u_prehled()->>'navrat_tyden')::int, 'učitel: návrat sedí s horními čísly');
  perform pg_temp.ok((select count(*) from nr_u_konce_dal(7) where druh = 'rok' and rok = 2) = 8 and (select letu from nr_u_konce_dal(7) where druh = 'rok' and rok = 2 and blok = 2) = 1
    and (select letu from nr_u_konce_dal(7) where druh = 'rok' and rok = 2 and blok = 8) = 1 and (select letu from nr_u_konce_dal(7) where druh = 'rok' and rok = 3 and blok = 2) = 1
    and (select count(*) from nr_u_konce_dal(7) where druh = 'rok' and rok = 4) = 4 and (select count(*) from nr_u_konce_dal(7) where druh = 'rok' and rok = 5) = 2
    and (select letu from nr_u_konce_dal(7) where druh = 'rok' and rok = 5 and blok = 1) = 1, 'učitel: konce letů v rocích 2+ po blocích');
  perform pg_temp.ok((select array_agg(letu order by rok) from nr_u_konce_dal(7) where druh = 'rm') = array[1, 1]::bigint[], 'učitel: konce letů Rudého měsíce po kolech');
  perform pg_temp.ok((select jmeno from nr_u_ohlasy(30) limit 1) in ('Píše', 'Mlčí') and (select count(*) from nr_u_ohlasy(30)) = 33
    and (select bool_and(kdy <= pred) from (select kdy, lag(kdy) over () as pred from nr_u_ohlasy(30)) q where pred is not null), 'učitel: seznam zpráv, novější první');
  perform pg_temp.ok((select count(*) from nr_u_znamky(30)) = 6 and (select pocet from nr_u_znamky(30) where kolo = 1 and znamka = 2) = 1, 'učitel: součet známek');
  perform nr_zaloha('test');
  perform pg_temp.ok(jsonb_array_length((select data->'ohlas' from nr_zalohy order by id desc limit 1)) = 33, 'noční záloha obsahuje zprávy');
end $$;
