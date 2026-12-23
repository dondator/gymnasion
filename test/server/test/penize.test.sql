-- K30: místní zkouška peněženky (dárky a nákupy přes server). Spouští test/server/test/spust.sh (místní PostgreSQL, NE Supabase).
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil, nr_penize, nr_pen_pohyb restart identity cascade;
delete from profiles; delete from auth.users;
insert into auth.users(id, email) values
 ('00000000-0000-0000-0000-0000000000a1', 'pena@hrac.gymnasion.app'),
 ('00000000-0000-0000-0000-0000000000a2', 'penb@hrac.gymnasion.app');
insert into profiles(id, role, display_name, login_slug, created_at) values
 ('00000000-0000-0000-0000-0000000000a1', 'guest', 'Penka', 'penka', now() - interval '30 days'),
 ('00000000-0000-0000-0000-0000000000a2', 'guest', 'Chudák', 'chudak', now() - interval '30 days');
create or replace function pg_temp.jako(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', u, false) $$;
create or replace function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'SELHALO: %', m; end if; raise notice 'OK  %', m; end $$;
create or replace function pg_temp.d() returns bigint language sql as $$ select darky from nr_penize where user_id = auth.uid() $$;
-- odstup mezi starty (hra hlídá 2 s) a uplynulý čas letu
create or replace function pg_temp.pred(s int) returns void language sql as $$ update nr_let set t0 = t0 - make_interval(secs => s) where user_id = auth.uid() $$;

set client_min_messages = notice;
do $$
declare r jsonb; i bigint; a text := '00000000-0000-0000-0000-0000000000a1'; b text := '00000000-0000-0000-0000-0000000000a2';
  c jsonb := nr_pen_cenik(); v bigint;
begin
  perform pg_temp.jako(a);
  r := nr_pen_stav();
  perform pg_temp.ok((r->'pen'->>'d')::int = 0 and r->'pen'->'own' = '[]' and r->'pen'->'up' = '{}', 'pen: nový hráč začíná od nuly');
  perform pg_temp.ok((c->'up'->'mag'->>0)::int = 150 and jsonb_array_length(c->'up'->'mag') = 5 and (c->'kos'->>'char:peng')::int = 9000, 'pen: ceník na serveru');

  -- poctivý let: 60 s, 300 dárků + zlaté 50 → připsáno celé
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.pred(61);
  r := nr_let_konec(i, 60, '{"g":300,"st":40,"sd":120,"cid":"L1","ear":{"g":300,"gold":50,"cil":0,"lvl":0,"lv":1,"ups":0,"rev":0}}');
  perform pg_temp.ok(r->>'stav' = 'ok' and (r->>'pripsano')::int = 350 and (r->'pen'->>'d')::int = 350, 'pen: poctivý let připsán celý (350)');
  -- stejný let podruhé (ztracená odpověď, fronta) se nepřipíše
  r := nr_pen_let_off('{"cid":"L1","dur":60,"ear":{"g":300}}');
  perform pg_temp.ok((r->>'dup')::boolean and pg_temp.d() = 350, 'pen: dvakrát poslaný let jen jednou');
  r := nr_pen_let_off(jsonb_build_object('cid', 'L1b', 'let', i, 'dur', 60, 'ear', '{"g":300}'::jsonb));
  perform pg_temp.ok((r->>'dup')::boolean and pg_temp.d() = 350, 'pen: let se stejným id letu z fronty jen jednou');

  -- podvod: 60 s letu, hra hlásí 50 000 dárků → strop 18 × 60 + 200 = 1 280
  perform pg_temp.pred(5);
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.pred(60);
  r := nr_let_konec(i, 60, '{"g":50000,"st":40,"sd":120,"cid":"L2","ear":{"g":50000,"gold":0,"lv":1}}');
  perform pg_temp.ok((r->>'pripsano')::int = 18 * 60 + 200 and (r->>'odmitnuto')::int = 50000 - 1280 and pg_temp.d() = 350 + 1280, 'pen: nad strop letu se nepřipíše (1 280 z 50 000)');
  -- strop z postupu ve hře: let od 40 s do 50 s (10 s hry) za 60 s → strop 18 × 10 + 200
  perform pg_temp.pred(5);
  v := pg_temp.d();
  r := nr_let_start(1, 40); i := (r->>'id')::bigint; perform pg_temp.pred(60);
  r := nr_let_konec(i, 50, '{"g":5000,"st":40,"sd":120,"cid":"L3","ear":{"g":5000,"lv":1}}');
  perform pg_temp.ok((r->>'pripsano')::int = 380 and pg_temp.d() = v + 380, 'pen: strop podle menšího z času a postupu (380)');
  -- odměna konce kapitoly: let do 120 s smí 1 000 + strop, víc ne; uprostřed kapitoly nic
  perform pg_temp.pred(5); v := pg_temp.d();
  r := nr_let_start(1, 40); i := (r->>'id')::bigint; perform pg_temp.pred(81);
  r := nr_let_konec(i, 120, '{"g":10,"st":40,"sd":120,"cid":"L4","ear":{"g":10,"cil":250,"lv":1}}');
  perform pg_temp.ok((r->>'pripsano')::int = 260, 'pen: konec kapitoly 250 připsán');
  perform pg_temp.pred(5);
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.pred(30);
  r := nr_let_konec(i, 30, '{"g":10,"st":40,"sd":120,"cid":"L5","ear":{"g":10,"cil":2500,"lv":1}}');
  perform pg_temp.ok((r->>'pripsano')::int = 10, 'pen: odměna konce kapitoly bez konce kapitoly odmítnuta');

  -- úroveň: let s novou úrovní 2 → 150; pak nejvýš 5 úrovní za den (2.–6.), další ne
  perform pg_temp.pred(5); v := pg_temp.d();
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.pred(20);
  r := nr_let_konec(i, 20, '{"g":0,"st":40,"sd":120,"cid":"L6","ear":{"g":0,"lvl":150,"lv":2,"ups":1}}');
  perform pg_temp.ok((r->>'pripsano')::int = 150, 'pen: úroveň 2 = 150 dárků');
  r := nr_pen_let_off('{"cid":"L7","dur":10,"ear":{"g":0,"lvl":99999,"lv":60,"ups":2}}');
  perform pg_temp.ok((r->>'pripsano')::int = 1000 + 1000, 'pen: podvržená úroveň 60 = jen 2 úrovně z ceníku (nejvýš 1 000 za úroveň)');
  r := nr_pen_let_off('{"cid":"L8","dur":10,"ear":{"g":0,"lv":62,"ups":2}}');
  perform pg_temp.ok((r->>'pripsano')::int = 2000 and (select lvl_n from nr_penize where user_id = a::uuid) = 5, 'pen: nejvýš 5 placených úrovní za den');
  r := nr_pen_let_off('{"cid":"L9","dur":10,"ear":{"g":0,"lv":63,"ups":1}}');
  perform pg_temp.ok((r->>'pripsano')::int = 0, 'pen: šestá úroveň za den už nic');

  -- druhá šance se odečte (150 + 450)
  perform pg_temp.pred(5); v := pg_temp.d();
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.pred(30);
  r := nr_let_konec(i, 30, '{"g":100,"st":40,"sd":120,"cid":"L10","ear":{"g":100,"lv":63,"rev":2}}');
  perform pg_temp.ok((r->>'pripsano')::int = 100 - 600 and pg_temp.d() = v - 500, 'pen: druhá šance odečtena ze serverového konta');

  -- offline: denní strop 4 000 dárků z letů (den podle hry), nad strop odmítnuto, jiný den zvlášť
  v := pg_temp.d();
  r := nr_pen_let_off(jsonb_build_object('cid', 'O1', 'den', nr_dnes(), 'dur', 200, 'ear', '{"g":1500}'::jsonb));
  perform pg_temp.ok((r->>'pripsano')::int = 1500 and (r->>'off')::boolean, 'pen: offline let 1 500 připsán');
  r := nr_pen_let_off(jsonb_build_object('cid', 'O2', 'den', nr_dnes(), 'dur', 200, 'ear', '{"g":1500}'::jsonb));
  r := nr_pen_let_off(jsonb_build_object('cid', 'O3', 'den', nr_dnes(), 'dur', 200, 'ear', '{"g":1500}'::jsonb));
  perform pg_temp.ok((r->>'pripsano')::int = 1000 and (r->>'odmitnuto')::int = 500 and (r->>'strop')::int = 4000, 'pen: offline nad denní strop odmítnuto (1 000 z 1 500)');
  r := nr_pen_let_off(jsonb_build_object('cid', 'O4', 'den', nr_dnes(), 'dur', 200, 'ear', '{"g":800}'::jsonb));
  perform pg_temp.ok((r->>'pripsano')::int = 0 and pg_temp.d() = v + 4000, 'pen: offline po stropu už nic (celkem 4 000)');
  r := nr_pen_let_off(jsonb_build_object('cid', 'O5', 'den', nr_dnes() - 1, 'dur', 200, 'ear', '{"g":800}'::jsonb));
  perform pg_temp.ok((r->>'pripsano')::int = 800, 'pen: offline let ze včerejška má svůj strop');
  r := nr_pen_let_off(jsonb_build_object('cid', 'O6', 'den', nr_dnes() + 3, 'dur', 200, 'ear', '{"g":800}'::jsonb));
  perform pg_temp.ok((r->>'pripsano')::int = 0, 'pen: datum v budoucnu = dnešek (strop vyčerpán)');
  r := nr_pen_let_off(jsonb_build_object('cid', 'O7', 'den', nr_dnes() - 1, 'dur', 10, 'ear', '{"g":3000}'::jsonb));
  perform pg_temp.ok((r->>'pripsano')::int = 18 * 10 + 200, 'pen: offline let má i strop podle délky');
  perform pg_temp.ok((select (nr_c('pen_off_den'))::int) = 4000, 'pen: denní strop je v nr_cfg (pen_off_den)');

  -- neplatný let (rychlejší než čas) = jako offline let (denní strop dnes vyčerpán → 0)
  perform pg_temp.pred(5); v := pg_temp.d();
  r := nr_let_start(1, 0); i := (r->>'id')::bigint;
  r := nr_let_konec(i, 100, '{"g":500,"st":40,"sd":120,"cid":"L11","ear":{"g":500,"lv":63}}');
  perform pg_temp.ok(r->>'stav' = 'x' and (r->>'pripsano')::int = 0 and pg_temp.d() = v, 'pen: neplatný let jde pod offline strop');

  -- denní dárek jednou za den; den cyklu nejvýš podle série na serveru (dnes 1. den → 150, i když hra chce 7.)
  v := pg_temp.d();
  r := nr_pen_denni(7, null, 'D1');
  perform pg_temp.ok((r->>'ok')::boolean and (r->>'pripsano')::int = 150 and pg_temp.d() = v + 150, 'pen: denní dárek 150 (den série ze serveru)');
  r := nr_pen_denni(1, null, 'D2');
  perform pg_temp.ok(not (r->>'ok')::boolean and pg_temp.d() = v + 150, 'pen: denní dárek podruhé týž den odmítnut');
  r := nr_pen_denni(1, null, 'D1');
  perform pg_temp.ok((r->>'dup')::boolean and pg_temp.d() = v + 150, 'pen: stejná položka fronty jen jednou');

  -- medaile: každý stupeň jednou, částka ze serveru
  v := pg_temp.d();
  r := nr_pen_med(array['p1', 'yr3', 'neni', 'yr6'], 'M1');
  perform pg_temp.ok((r->>'pripsano')::int = 200 + 7000 and pg_temp.d() = v + 7200, 'pen: medaile p1 + yr3 podle ceníku');
  r := nr_pen_med(array['p1'], 'M2');
  perform pg_temp.ok((r->>'pripsano')::int = 0 and pg_temp.d() = v + 7200, 'pen: medaile podruhé nic');
  -- K46: pět stupňů (hra pozná podle ms), 4. a 5. stupeň jednou, součet všech 54 = 195 650, počet medailí v profilu do 54
  perform pg_temp.ok((r->'pen'->>'ms')::int = 5, 'pen: peněženka hlásí 5 stupňů medailí');
  r := nr_pen_med(array['g14', 'g15', 'g15'], 'M3');
  perform pg_temp.ok((r->>'pripsano')::int = 4000 + 8000 and pg_temp.d() = v + 19200, 'pen: medaile 4. a 5. stupeň, dvakrát v jednom požadavku jen jednou');
  perform pg_temp.ok((select count(*) = 54 and sum(value::int) = 195650 from jsonb_each_text(nr_pen_cenik()->'med')), 'pen: 54 stupňů, součet 195 650');
  delete from nr_stat where user_id = a::uuid;
  perform nr_stat_pridej(a::uuid, 60, '{"g":900,"g1":450}'); perform nr_stat_pridej(a::uuid, 60, '{"g":500}'); perform nr_stat_pridej(a::uuid, 60, '{"g":100,"g1":9000}');
  perform pg_temp.ok((select (s->>'g')::int = 1500 and (s->>'gMx')::int = 500 from nr_stat where user_id = a::uuid), 'stat: nejvíc dárků v letu bez zdvojnásobení pytlem, starší hra bez g1 platí g, g1 nikdy víc než g');
  perform nr_profil_uloz(null, null, null, 1, 99);
  perform pg_temp.ok((select med from nr_profil where user_id = a::uuid) = 54, 'profil: počet medailí nejvýš 54');

  -- nákupy: vylepšení po úrovních, věci na let, gadget, kosmetika s kolekcí
  update nr_penize set darky = 20000 where user_id = a::uuid;
  r := nr_pen_kup('up', 'mag'); r := nr_pen_kup('up', 'mag');
  perform pg_temp.ok((r->'pen'->'up'->>'mag')::int = 2 and pg_temp.d() = 20000 - 150 - 400, 'pen: vylepšení magnet 2 úrovně (150 + 400)');
  r := nr_pen_kup('one', 'sh'); r := nr_pen_kup('one', 'sh');
  perform pg_temp.ok((r->'pen'->'one'->>'sh')::int = 2 and pg_temp.d() = 19450 - 120 - 500, 'pen: dva štíty (120 + 500)');
  r := nr_pen_kup('one', 'sh');
  perform pg_temp.ok(not (r->>'ok')::boolean, 'pen: třetí štít odmítnut');
  r := nr_pen_kup('vratit', 'sh');
  perform pg_temp.ok((r->'pen'->'one'->>'sh')::int = 1 and pg_temp.d() = 18830 + 500, 'pen: vrácený štít vrátí 500');
  r := nr_pen_kup('gad', 'bomb'); r := nr_pen_kup('gad', 'bomb');
  perform pg_temp.ok(not (r->>'ok')::boolean and pg_temp.d() = 19330 - 10000, 'pen: gadget podruhé odmítnut');
  r := nr_pen_kup('kos', 'char:santaB'); r := nr_pen_kup('kos', 'trail:snow');
  perform pg_temp.ok((r->>'kolekce')::int = 0 and pg_temp.d() = 9330 - 3000, 'pen: dva kusy, kolekce ještě ne');
  r := nr_pen_kup('kos', 'rocket:jet', 9);
  perform pg_temp.ok((r->>'kolekce')::int = 200 + 350 and pg_temp.d() = 6330 - 1500 + 550, 'pen: kolekce 3 + 4 za výkon (uznány nejvýš 4) = 2 odměny');
  r := nr_pen_kup('kos', 'char:zomb');
  perform pg_temp.ok(not (r->>'ok')::boolean, 'pen: kus za výkon se koupit nedá');
  r := nr_pen_kup('kos', 'char:ninja');
  perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' like '%nemáš dost%' and pg_temp.d() = 5380, 'pen: drahý kus bez dárků odmítnut');
  -- klasický start spotřebuje věci na let
  perform pg_temp.pred(5);
  r := nr_let_start(1, 0);
  perform pg_temp.ok((select one from nr_penize where user_id = a::uuid) = '{}', 'pen: start letu spotřebuje štít');

  -- chudák: nákup bez dárků odmítnut, nic se nezmění
  perform pg_temp.jako(b);
  r := nr_pen_kup('up', 'mag');
  perform pg_temp.ok(not (r->>'ok')::boolean and (r->'pen'->>'d')::int = 0 and r->'pen'->'up' = '{}', 'pen: nákup bez peněz odmítnut');
  r := nr_pen_kup('one', 'head');
  perform pg_temp.ok(not (r->>'ok')::boolean and (select one from nr_penize where user_id = b::uuid) = '{}', 'pen: náskok bez peněz odmítnut');

  -- odměna týdne jde do peněženky
  insert into nr_odmena(user_id, druh, obdobi, darky) values (b::uuid, 'w', nr_dnes() - 7, 3000) returning id into i;
  r := nr_vyzvednout(i);
  perform pg_temp.ok((r->'pen'->>'d')::int = 3000, 'pen: vyzvednutá odměna v peněžence');
  r := nr_vyzvednout(i);
  perform pg_temp.ok(not (r->>'ok')::boolean and pg_temp.d() = 3000, 'pen: odměna jen jednou');
  -- Začít od nuly smaže peněženku
  perform nr_postup_smaz();
  perform pg_temp.ok((nr_pen_stav()->'pen'->>'d')::int = 0, 'pen: Začít od nuly = prázdná peněženka');
  perform pg_temp.ok(not has_table_privilege('authenticated', 'public.nr_penize', 'update') and not has_function_privilege('authenticated', 'public.nr_pen_zapis(uuid,text,int,int,text,bigint,date,int,jsonb)', 'execute'), 'pen: z prohlížeče nejde konto přímo změnit');
  perform pg_temp.ok(has_function_privilege('authenticated', 'public.nr_pen_kup(text,text,int)', 'execute'), 'pen: nákup smí volat přihlášený');
end $$;
