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

  -- medaile (K53): každý stupeň jednou, částka ze serveru a jen když na něj hráč podle serveru má. Hráč má za sebou Les (let do 120 s).
  v := pg_temp.d();
  r := nr_pen_med(array['p1', 'yr3', 'neni', 'yr6', 'p2'], 'M1');
  perform pg_temp.ok((r->>'pripsano')::int = 200 and pg_temp.d() = v + 200 and jsonb_array_length(r->'ne') = 3 and r->'pen'->'med' = '["p1"]', 'med: dokončený Les ano; roky 4 a 6 a Velkoměsto, kam nedoletěl, ne');
  r := nr_pen_med(array['p1'], 'M2');
  perform pg_temp.ok((r->>'pripsano')::int = 0 and r->'ne' = '[]' and pg_temp.d() = v + 200, 'pen: medaile podruhé nic');
  perform pg_temp.ok((r->'pen'->>'ms')::int = 5 and (r->'pen'->>'mv')::int = 2, 'pen: peněženka hlásí 5 stupňů medailí a ceník medailí verze 2 (K92)');
  -- K92: 45 stupňů řad + 7 roků + 8 výzev + 3 zrušené konce pasáží (pro dřív splněné) = 63
  perform pg_temp.ok((select count(*) = 63 and sum(value::int) = 262650 from jsonb_each_text(nr_pen_cenik()->'med')), 'pen: 63 medailí v ceníku, součet 262 650');
  perform pg_temp.ok((select (m->>'home')::int = 3000 and (m->>'yr1')::int = 5000 and (m->>'yr2')::int = 8000 and (m->>'yr3')::int = 12000 and (m->>'yr4')::int = 16000 and (m->>'yr6')::int = 20000 and (m->>'yr5')::int = 25000
    from (select nr_pen_cenik()->'med' as m) q), 'K92: medaile za roky 1 až 7 = 3 000, 5 000, 8 000, 12 000, 16 000, 20 000, 25 000');
  perform pg_temp.ok((select count(*) = 63 from jsonb_each(nr_med_prahy()) e, jsonb_array_elements(case when e.key = 'hv' then '[]' else e.value end)
    ) and (select bool_and(nr_pen_cenik()->'med' ? case when jsonb_array_length(e.value) = 1 then e.key else e.key || o.i end)
      from jsonb_each(nr_med_prahy()) e, jsonb_array_elements(case when e.key = 'hv' then '[]' else e.value end) with ordinality o(x, i)), 'med: každý stupeň ceníku má práh');
  -- podvodník: nový účet bez letů pošle všech 63 medailí naráz
  perform pg_temp.jako(b);
  r := nr_pen_med((select array_agg(k) from jsonb_object_keys(nr_pen_cenik()->'med') k), 'MP');
  perform pg_temp.ok((r->>'pripsano')::int = 0 and jsonb_array_length(r->'ne') = 63 and pg_temp.d() = 0 and not exists (select 1 from nr_pen_pohyb where user_id = b::uuid and druh = 'med'),
    'med: podvodník s 0 lety dostane 0 z 262 650 a nic se nezaúčtuje');
  perform pg_temp.jako(a);
  -- poctivý hráč: součty ze serveru; 5 % chybějících letů nevadí, víc ano; odmítnutý stupeň jde vyzvednout později
  update nr_stat set s = '{"fl":48,"g":15000,"gMx":1400,"del":340,"near":80,"row":600}', off = '{}' where user_id = a::uuid;
  v := pg_temp.d();
  r := nr_pen_med(array['fl1','fl2','gt1','gt2','gt3','g11','g12','g13','g14','ch1','ch2','ch3','nr1','rw1','rw2','rw3'], 'M3');
  perform pg_temp.ok((r->>'pripsano')::int = 100 + 150 + 800 + 150 + 500 + 2000 + 150 + 800 + 150 + 800 and pg_temp.d() = v + 5600, 'med: součty a nejvíc v letu, splněné stupně (5 600)');
  perform pg_temp.ok((select string_agg(x->>'k', ',') from jsonb_array_elements(r->'ne') x) = 'fl2,gt3,g14,ch3,nr1,rw3' and (r->'ne'->0->>'ma')::int = 48 and (r->'ne'->0->>'chce')::int = 200, 'med: nesplněné vrátí i s tím, kolik chybí');
  update nr_stat set s = s || '{"near":100}' where user_id = a::uuid;
  v := pg_temp.d();
  r := nr_pen_med(array['nr1','nr1','fl1'], 'M4');
  perform pg_temp.ok((r->>'pripsano')::int = 150 and pg_temp.d() = v + 150, 'med: dřív odmítnutá medaile po splnění zaplacená, dvakrát v jednom požadavku jen jednou');
  -- úroveň: 48 letů × 6 hvězd stačí nejvýš na úroveň 9; série a mise dne podle dnů s letem
  r := nr_pen_med(array['lv1','lv2','lv5','st1','dm1'], 'M5');
  perform pg_temp.ok((r->>'pripsano')::int = 300 and (select x->>'k' from jsonb_array_elements(r->'ne') x limit 1) = 'lv2', 'med: úroveň 5 jde, úroveň 10 a 120 se 48 lety ne; série a mise dne bez dnů ne');
  insert into nr_let(user_id, yr, p0, p1, sc1, stav, t0, t1) select a::uuid, 1, 0, 10, 2500, 'ok', now() - make_interval(days => g), now() - make_interval(days => g) from generate_series(1, 6) g;
  r := nr_pen_med(array['st1','st2','st3','dm1','dm2','dm3'], 'M6');
  perform pg_temp.ok((r->>'pripsano')::int = 200 + 600 + 200 + 600, 'med: 7 dnů s letem = série 7 a mise dne do 7');
  -- roky: domů v roce 2 až po dokončeném roce 2; let v karanténě se nepočítá
  insert into nr_let(user_id, yr, p0, p1, sc1, stav, t0, t1) values (a::uuid, 1, 360, 480, 285000, 'ok', now(), now()), (a::uuid, 2, 420, 480, 813000, 'k', now(), now());
  r := nr_pen_med(array['home','yr1'], 'M7');
  perform pg_temp.ok((r->>'pripsano')::int = 3000 and (r->>'kar')::int >= 1, 'med: rok 1 ano (K92: 3 000), rok 2 jen v karanténě ne');
  update nr_let set stav = 'ok' where user_id = a::uuid and yr = 2;
  r := nr_pen_med(array['yr1','yr2'], 'M8');
  perform pg_temp.ok((r->>'pripsano')::int = 5000, 'med: rok 2 po schválení letu zaplacený (K92: 5 000), rok 3 ne');
  r := nr_pen_med(array['home','yr1'], 'M8b');
  perform pg_temp.ok((r->>'pripsano')::int = 0, 'K92: rok vyzvednutý dřív se podruhé neplatí');
  -- K92 rok 6 (nová medaile yr6) až po šesti dokončených rocích; rok 7 (yr5) po sedmi
  insert into nr_let(user_id, yr, p0, p1, sc1, stav, t0, t1) values (a::uuid, 6, 420, 479, 1, 'ok', now(), now());
  r := nr_pen_med(array['yr6'], 'M8c');
  perform pg_temp.ok((r->>'pripsano')::int = 0 and r->'ne'->0->>'k' = 'yr6', 'K92: rok 6 bez doletu domů ne');
  update nr_let set p1 = 480 where user_id = a::uuid and yr = 6;
  r := nr_pen_med(array['yr6', 'yr5'], 'M8d');
  perform pg_temp.ok((r->>'pripsano')::int = 20000 and r->'ne'->0->>'k' = 'yr5', 'K92: rok 6 po doletu domů 20 000, rok 7 ještě ne');
  delete from nr_let where user_id = a::uuid and yr = 6;
  -- K92 výzvy: server zná jen nutné podmínky. Hráč a má nejvíc 1 400 dárků a 80 těsných průletů v letu neznámo (nearMx chybí), lety do 480 s
  v := pg_temp.d();
  r := nr_pen_med(array['vukl','vbez','vhol','vtes','vkom','vvzd','vrm','vdec'], 'V1');
  perform pg_temp.ok((r->>'pripsano')::int = 3000 + 3000 + 4000 and (select string_agg(x->>'k', ',') from jsonb_array_elements(r->'ne') x) = 'vtes,vkom,vvzd,vrm,vdec',
    'K92 výzvy: co součty serveru připouští (dárky v letu, dokončená pasáž, domov), se zaplatí; ostatní čekají');
  update nr_stat set s = s || '{"nearMx":6,"delMx":8,"lng":59}' where user_id = a::uuid;
  r := nr_pen_med(array['vtes','vkom','vvzd'], 'V2');
  perform pg_temp.ok((r->>'pripsano')::int = 2000 + 2000 and r->'ne'->0->>'k' = 'vvzd', 'K92 výzvy: 6 těsných průletů a 8 komínů v letu stačí, nejdelší let 59 s na minutu bez země ne');
  -- Rudý měsíc 2 minuty a celý rok jedním letem ověří server z letů, které viděl
  insert into nr_let(user_id, yr, p0, p1, sc1, dur, stav, t0, t1, rezim) values (a::uuid, 1, 0, 119, 1, 119, 'ok', now(), now(), 'rm'), (a::uuid, 2, 60, 480, 1, 420, 'ok', now(), now(), 'k');
  r := nr_pen_med(array['vrm','vdec'], 'V3');
  perform pg_temp.ok((r->>'pripsano')::int = 0, 'K92 výzvy: 119 s Rudého měsíce a rok 2 od záchytného bodu nestačí');
  insert into nr_let(user_id, yr, p0, p1, sc1, dur, stav, t0, t1, rezim) values (a::uuid, 1, 0, 121, 1, 121, 'ok', now(), now(), 'rm'), (a::uuid, 2, 0, 480, 1, 480, 'ok', now(), now(), 'k');
  r := nr_pen_med(array['vrm','vdec','vrm'], 'V4');
  perform pg_temp.ok((r->>'pripsano')::int = 2500 + 6000, 'K92 výzvy: 2 minuty Rudého měsíce a rok 2 jedním letem zaplacené, každá jednou');
  delete from nr_let where user_id = a::uuid and (rezim = 'rm' or (yr = 2 and p0 in (0, 60)));
  perform nr_profil_uloz(null, null, null, 1, 99);
  perform pg_temp.ok((select p.med = (select count(*) from jsonb_object_keys(z.med)) and p.med < 54 from nr_profil p join nr_penize z using (user_id) where user_id = a::uuid), 'profil: počet medailí = vyplacené na serveru, i když hra pošle 99');

  -- lety bez připojení se do medailí počítají (součty, postup), s denním stropem času a jen navazující
  delete from nr_let where user_id = b::uuid; delete from nr_stat where user_id = b::uuid; delete from nr_pen_pohyb where user_id = b::uuid;
  update profiles set created_at = now() - interval '3 days' where id = b::uuid;
  perform pg_temp.jako(b);
  r := nr_pen_let_off('{"cid":"X1","dur":125,"yr":1,"p0":0,"p1":120,"ear":{"g":400},"sum":{"g":400,"g1":400,"del":100,"near":20,"row":30}}');
  r := nr_pen_let_off('{"cid":"X1","dur":125,"yr":1,"p0":0,"p1":120,"ear":{"g":400},"sum":{"g":400,"g1":400,"del":100,"near":20,"row":30}}');
  r := nr_pen_let_off('{"cid":"X2","dur":60,"yr":3,"p0":360,"p1":420,"ear":{"g":0},"sum":{"near":99999}}');
  perform pg_temp.ok((select (off->>'fl')::int = 2 and (off->>'del')::int = 100 and (off->>'dal')::numeric = 120 and (off->>'near')::int = 20 + 2 * 65 and s = '{}' from nr_stat where user_id = b::uuid),
    'med: let bez připojení jednou, nenavazující postup ne, nesmyslný počet jen do stropu; do „nej“ nic');
  r := nr_pen_med(array['p1','p2','g11','ch1','fl1'], 'X3');
  perform pg_temp.ok((r->>'pripsano')::int = 200 + 150 + 150, 'med: medaile z letů bez připojení zaplacené');
  for q in 1..20 loop r := nr_pen_let_off(jsonb_build_object('cid', 'Y' || q, 'dur', 3600, 'ear', '{"g":0}'::jsonb, 'sum', '{"g":99999,"row":9999}'::jsonb)); end loop;
  perform pg_temp.ok((select (off->>'air')::int = 3600 from nr_stat where user_id = b::uuid), 'med: bez připojení nejvýš hodina letů za den');
  update nr_stat set off = '{"dal":480}' where user_id = b::uuid; delete from nr_pen_pohyb where user_id = b::uuid;
  r := nr_pen_let_off('{"cid":"R2","dur":490,"yr":2,"p0":0,"p1":480,"ear":{"g":0}}'); r := nr_pen_med(array['home','yr1'], 'R3');
  perform pg_temp.ok((r->>'pripsano')::int = 3000, 'med: dokončený rok 2 jen z letu s připojením');
  delete from nr_let where user_id = b::uuid; delete from nr_stat where user_id = b::uuid; delete from nr_pen_pohyb where user_id = b::uuid; update nr_penize set med = '{}', darky = 0 where user_id = b::uuid;
  perform pg_temp.jako(a);
  delete from nr_stat where user_id = a::uuid;
  perform nr_stat_pridej(a::uuid, 60, '{"g":900,"g1":450}'); perform nr_stat_pridej(a::uuid, 60, '{"g":500}'); perform nr_stat_pridej(a::uuid, 60, '{"g":100,"g1":9000}');
  perform pg_temp.ok((select (s->>'g')::int = 1500 and (s->>'gMx')::int = 500 from nr_stat where user_id = a::uuid), 'stat: nejvíc dárků v letu bez zdvojnásobení pytlem, starší hra bez g1 platí g, g1 nikdy víc než g');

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
  r := nr_pen_kup('kos', 'rocket:jet', 4);
  perform pg_temp.ok((r->>'kolekce')::int = 200 + 350 and pg_temp.d() = 6330 - 1500 + 550 and (c->'col'->>'ach')::int = 6, 'pen: kolekce 3 + 4 za výkon = 2 odměny (uzná se nejvýš 6 za výkon)');
  r := nr_pen_kup('kos', 'char:zomb');
  perform pg_temp.ok(not (r->>'ok')::boolean, 'pen: kus za výkon se koupit nedá');
  r := nr_pen_kup('kos', 'char:ninja');
  perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' like '%nemáš dost%' and pg_temp.d() = 5380, 'pen: drahý kus bez dárků odmítnut');
  -- K92: barvy pohonů (druh 'barva'): jen z ceníku, jen k pohonu, který hráč má (základní raketa je zdarma), jednou, mimo kolekci
  r := nr_pen_kup('barva', 'rocket:twin:ledova');
  perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' like '%Nejdřív%' and pg_temp.d() = 5380, 'barva: k pohonu, který hráč nemá, koupit nejde');
  r := nr_pen_kup('barva', 'rocket:rk:duhova');
  perform pg_temp.ok(not (r->>'ok')::boolean and pg_temp.d() = 5380, 'barva: neznámá barva odmítnuta, nic se neúčtuje');
  r := nr_pen_kup('kos', 'rocket:rk:modra');
  perform pg_temp.ok(not (r->>'ok')::boolean and pg_temp.d() = 5380, 'barva: druhem kos koupit nejde');
  r := nr_pen_kup('barva', 'rocket:rk:modra');
  perform pg_temp.ok((r->>'ok')::boolean and pg_temp.d() = 5380 - 1000 and r->'pen'->'own' ? 'v:rocket:rk:modra' and (r->>'kolekce')::int = 0 and (r->'pen'->>'kv')::int = 3,
    'barva: modrá raketa za 1 000, v own jako v:rocket:rk:modra, kolekce nic, stav hlásí kv 3');
  r := nr_pen_kup('barva', 'rocket:rk:modra');
  perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' like '%už máš%' and pg_temp.d() = 4380, 'barva: podruhé odmítnuta');
  r := nr_pen_kup('barva', 'rocket:jet:cerna');
  perform pg_temp.ok((r->>'ok')::boolean and pg_temp.d() = 4380 - 2500 and (select col from nr_penize where user_id = a::uuid) = 2, 'barva: černý batoh (pohon koupený) za 2 500, kolekce beze změny');
  r := nr_pen_kup('barva', 'rocket:jet:ledova');
  perform pg_temp.ok((r->>'ok')::boolean and pg_temp.d() = 880, 'barva: ledový batoh za 1 000');
  r := nr_pen_kup('barva', 'rocket:jet:tyrkys');
  perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' like '%nemáš dost%' and pg_temp.d() = 880, 'barva: bez dárků odmítnuta');
  perform pg_temp.ok((select count(*) = 33 and min(value::int) = 1000 and max(value::int) = 2500 from jsonb_each_text(c->'barvy'))
    and (c->'kos'->>'rocket:draci')::int = 45000 and (c->'kos'->>'rocket:delo')::int = 45000 and (c->'kos'->>'char:hvezd')::int = 250000 and not (c->'kos') ? 'char:kramp'
    and not exists (select 1 from jsonb_object_keys(c->'barvy') k where split_part(k, ':', 2) <> 'rk' and not (c->'kos') ? ('rocket:' || split_part(k, ':', 2))),
    'barva: ceník má 33 barev za 1 000 až 2 500, každá patří k prodávanému pohonu; Dračí křídla a Lodní dělo po 45 000, mytické v ceníku, Krampus se nekupuje (K96)');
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
  -- K51 NABÍDKA DNE
  declare n jsonb; n2 jsonb; m jsonb; k text; vse jsonb; gad jsonb; ruz int; ko jsonb := c->'kos'; ub uuid := b::uuid; au uuid := a::uuid; dn date := nr_dnes();
  begin
    update nr_penize set darky = 100000, own = '[]', gad = '[]', nab = null where user_id = ub;
    n := nr_nabidka()->'nab'; n2 := nr_nabidka()->'nab'; k := n->>'kus';
    perform pg_temp.ok(ko ? k and (n->>'puvodni')::int = (ko->>k)::int and not (n->>'koupeno')::boolean, 'nab: dnešní nabídka je kus z ceníku (' || k || ' ' || (n->>'puvodni') || ' → ' || (n->>'cena') || ')');
    perform pg_temp.ok(n - 'zbyva' = n2 - 'zbyva', 'nab: opakované načtení vrátí totéž');
    update nr_penize set nab = null where user_id = ub;
    perform pg_temp.ok((nr_nabidka()->'nab') - 'zbyva' = n - 'zbyva', 'nab: výběr je daný hráčem a dnem (i bez uložené nabídky stejný)');
    perform pg_temp.ok((n->>'konec')::timestamptz = nr_ts(dn + 1) and (n->>'zbyva')::int between 0 and 90000, 'nab: konec o půlnoci v Praze');
    -- 60 hráčů × den a jeden hráč × 60 dní: pestrost, slevy, zaokrouhlení, nikdy dva dny po sobě totéž
    select count(distinct x->>'kus') into ruz from generate_series(1, 60) ii, nr_nab_vyber(md5(ii::text)::uuid, dn, '[]', '[]', null) x;
    perform pg_temp.ok(ruz >= 12, 'nab: 60 hráčů má v jeden den různé kusy (' || ruz || ' z ' || (select count(*) from jsonb_object_keys(ko)) || ')');
    m := null; vse := '[]';
    for i in 0..59 loop
      n2 := nr_nab_vyber(ub, dn + i, '[]', '[]', m->>'kus');
      if n2->>'kus' = m->>'kus' then raise exception 'SELHALO: nab: stejný kus dva dny po sobě'; end if;
      if (c->'lim') ? (n2->>'kus') and dn + i > (c->'lim'->>(n2->>'kus'))::date then raise exception 'SELHALO: nab: vánoční kus po konci prodeje'; end if;
      m := n2; vse := vse || jsonb_build_array(n2);
    end loop;
    select count(distinct x->>'kus') into ruz from jsonb_array_elements(vse) x;
    perform pg_temp.ok(ruz >= 12, 'nab: jiný den jiný kus (60 dní, ' || ruz || ' různých, nikdy dva dny po sobě totéž)');
    perform pg_temp.ok((select bool_and((x->>'cena')::int % 10 = 0 and (x->>'sleva')::int in (10, 15, 20, 25, 30, 35)
        and abs((x->>'cena')::int - (x->>'puvodni')::int * (100 - (x->>'sleva')::int) / 100.0) <= 5
        and case when (x->>'puvodni')::int <= 5000 then (x->>'sleva')::int >= 30 when (x->>'puvodni')::int > 100000 then (x->>'sleva')::int <= 15 when (x->>'puvodni')::int > 15000 then (x->>'sleva')::int in (20, 25) else (x->>'sleva')::int in (25, 30) end)
      from jsonb_array_elements(vse) x), 'nab: sleva 20–35 %, mytické 10–15 % (dražší menší), cena na desítky');
    -- vlastněné se nenabízí; všechna kosmetika → gadget; všechno → null
    select jsonb_agg(q) into vse from jsonb_object_keys(ko) q where q <> 'trail:aur';
    perform pg_temp.ok((select bool_and(nr_nab_vyber(ub, dn + ii, vse, '[]', null)->>'kus' = 'trail:aur') from generate_series(0, 30) ii), 'nab: vlastněné kusy se nenabízejí (zbývá jediný)');
    vse := vse || '["trail:aur"]'; select jsonb_agg(q) into gad from jsonb_object_keys(c->'gad') q;
    perform pg_temp.ok((select bool_and(nr_nab_vyber(ub, dn + ii, vse, '["bomb"]', null)->>'kus' ~ '^gad:(?!bomb)') from generate_series(0, 30) ii), 'nab: kdo má všechnu kosmetiku, dostane gadget');
    perform pg_temp.ok(nr_nab_vyber(ub, dn, vse, gad, null) is null, 'nab: kdo má všechno, nemá nabídku');
    -- nákup: cizí kus přes nab ne; platí serverová cena nabídky; podruhé ne; jiný kus dnešní nabídku nemění
    v := pg_temp.d();
    r := nr_pen_kup('nab', (select q from jsonb_object_keys(ko) q where q <> k limit 1));
    perform pg_temp.ok(not (r->>'ok')::boolean and pg_temp.d() = v, 'nab: se slevou jde koupit jen dnešní kus');
    r := nr_pen_kup('kos', (select q from jsonb_object_keys(ko) q where q <> k order by (ko->>q)::int limit 1));
    perform pg_temp.ok((r->>'ok')::boolean and pg_temp.d() = v - 1500 and nr_nabidka()->'nab'->>'kus' = k, 'nab: ostatní kusy za plnou cenu a nákup nabídku nezmění');
    v := pg_temp.d();
    r := nr_pen_kup('nab', k);
    perform pg_temp.ok((r->>'ok')::boolean and pg_temp.d() = v - (n->>'cena')::int and r->'pen'->'own' ? k, 'nab: koupeno za cenu nabídky ze serveru (' || (n->>'cena') || ')');
    n2 := nr_nabidka()->'nab';
    perform pg_temp.ok((n2->>'koupeno')::boolean and n2->>'kus' = k, 'nab: po koupi Koupeno, nový kus dnes nepřijde');
    v := pg_temp.d(); r := nr_pen_kup('nab', k);
    perform pg_temp.ok(not (r->>'ok')::boolean and pg_temp.d() = v, 'nab: podruhé nejde');
    -- druhý den: včerejší nabídka odmítnuta, neúčtuje se ani plná cena; nový kus je jiný
    update nr_penize set own = '[]', nab = jsonb_build_object('den', dn - 1, 'kus', k, 'puvodni', 1, 'cena', 1, 'sleva', 35) where user_id = ub;
    r := nr_pen_kup('nab', k);
    perform pg_temp.ok(not (r->>'ok')::boolean and pg_temp.d() = v and r->'pen'->'own' = '[]', 'nab: včerejší nabídka nejde koupit');
    n2 := nr_nabidka()->'nab';
    perform pg_temp.ok(n2->>'kus' <> k and (n2->>'cena')::int > 1, 'nab: dnes jiný kus než včera (' || (n2->>'kus') || ')');
    -- hra bez nabídky koupí nabízený kus obyčejným nákupem: zaplatí taky cenu nabídky
    r := nr_pen_kup('kos', n2->>'kus');
    perform pg_temp.ok((r->>'ok')::boolean and pg_temp.d() = v - (n2->>'cena')::int, 'nab: starší hra nezaplatí za nabízený kus víc');
    -- gadget v nabídce, málo dárků, vypnutí
    update nr_penize set darky = 0, own = vse, gad = '["bomb"]', nab = null where user_id = ub;
    n := nr_nabidka()->'nab';
    r := nr_pen_kup('nab', n->>'kus');
    perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' like '%nemáš dost%' and not (nr_nabidka()->'nab'->>'koupeno')::boolean, 'nab: bez dárků nejde, nabídka zůstává');
    update nr_penize set darky = 50000 where user_id = ub;
    r := nr_pen_kup('nab', n->>'kus');
    perform pg_temp.ok((r->>'ok')::boolean and pg_temp.d() = 50000 - (n->>'cena')::int and r->'pen'->'gad' ? substr(n->>'kus', 5) and (nr_nabidka()->'nab'->>'koupeno')::boolean, 'nab: gadget se slevou (' || (n->>'kus') || ')');
    update nr_cfg set v = jsonb_set(nr_cfg.v, '{zap}', 'false') where nr_cfg.k = 'nab'; update nr_penize set nab = null where user_id = ub;
    perform pg_temp.ok(nr_nabidka()->'nab' = 'null'::jsonb, 'nab: vypnutá v nr_cfg = null');
    update nr_cfg set v = jsonb_set(nr_cfg.v, '{zap}', 'true') where nr_cfg.k = 'nab';
    perform pg_temp.ok(has_function_privilege('authenticated', 'public.nr_nabidka()', 'execute') and not has_function_privilege('anon', 'public.nr_nabidka()', 'execute')
      and not has_function_privilege('authenticated', 'public.nr_nab_dnes(uuid)', 'execute'), 'nab: jen pro přihlášené, vnitřní funkce zavřené');
  end;
  -- Začít od nuly smaže peněženku
  perform nr_postup_smaz();
  perform pg_temp.ok((nr_pen_stav()->'pen'->>'d')::int = 0, 'pen: Začít od nuly = prázdná peněženka');
  perform pg_temp.ok(not has_table_privilege('authenticated', 'public.nr_penize', 'update') and not has_function_privilege('authenticated', 'public.nr_pen_zapis(uuid,text,int,int,text,bigint,date,int,jsonb)', 'execute'), 'pen: z prohlížeče nejde konto přímo změnit');
  perform pg_temp.ok(has_function_privilege('authenticated', 'public.nr_pen_kup(text,text,int)', 'execute'), 'pen: nákup smí volat přihlášený');
end $$;
