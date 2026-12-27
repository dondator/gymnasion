-- K92-ucet: místní zkouška převodu postupu hosta do nového účtu. Spouští test/server/test/spust.sh (místní PostgreSQL, NE Supabase).
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_let, nr_stat, nr_postup, nr_profil, nr_penize, nr_pen_pohyb, nr_prevod restart identity cascade;
delete from profiles; delete from auth.users;
insert into auth.users(id, email) values
 ('00000000-0000-0000-0000-0000000000c1', 'novy@hrac.gymnasion.app'), ('00000000-0000-0000-0000-0000000000c2', 'stary@hrac.gymnasion.app'),
 ('00000000-0000-0000-0000-0000000000c3', 'podvod@hrac.gymnasion.app'), ('00000000-0000-0000-0000-0000000000c4', 'cisty@hrac.gymnasion.app'),
 ('00000000-0000-0000-0000-0000000000c6', 'barva@hrac.gymnasion.app'), ('00000000-0000-0000-0000-0000000000c5', 'rozbity@hrac.gymnasion.app');
insert into profiles(id, role, display_name, login_slug, created_at) values
 ('00000000-0000-0000-0000-0000000000c1', 'guest', 'Nový', 'novy', now() - interval '2 minutes'),
 ('00000000-0000-0000-0000-0000000000c2', 'guest', 'Starý', 'stary', now() - interval '30 days'),
 ('00000000-0000-0000-0000-0000000000c3', 'guest', 'Podvod', 'podvod', now()),
 ('00000000-0000-0000-0000-0000000000c4', 'guest', 'Čistý', 'cisty', now()),
 ('00000000-0000-0000-0000-0000000000c6', 'guest', 'Barva', 'barva', now()), ('00000000-0000-0000-0000-0000000000c5', 'guest', 'Rozbitý', 'rozbity', now());
create or replace function pg_temp.jako(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000' || u, false) $$;
create or replace function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'SELHALO: %', m; end if; raise notice 'OK  %', m; end $$;
set client_min_messages = notice;
do $$
declare r jsonb; w nr_penize; o jsonb;
  -- poctivý host: 40 minut ve vzduchu, 2. kapitola odemčená do půlky (sec 5 = 200 s), 2 vylepšení, 1 gadget, 1 postava
  p jsonb := '{"d":3210,"own":["char:santaB","char:santa","rocket:rk","char:vymysl"],"gad":["bag2"],"up":{"mag":2,"x2":1,"nic":3},"one":{"head":1,"sh":1},
    "col":0,"lvl":4,"med":["p1","gt1","nesmysl"],"sec":5,"st":2,"dm":2,
    "stat":{"fl":60,"air":2400,"lng":95,"g":5200,"gMx":410,"del":140,"near":90,"row":60}}';
begin
  perform pg_temp.jako('c1');
  p := p || jsonb_build_object('denni', nr_dnes());
  perform pg_temp.ok(nr_start_ok(auth.uid(), 1, 200) = 'úsek není odemčený', 'prevod: před převodem je úsek 200 s zamčený');
  r := nr_ucet_prevod(p);
  select * into w from nr_penize where user_id = auth.uid();
  perform pg_temp.ok((r->>'ok')::boolean and (r->>'darky')::int = 3210 and (r->>'vynechano')::int = 0 and w.darky = 3210, 'prevod: poctivý host dostane všechny dárky (' || (r->>'darky') || ')');
  perform pg_temp.ok(w.own = '["char:santaB"]' and w.gad = '["bag2"]' and w.up = '{"mag":2,"x2":1}' and w.one = '{"head":1,"sh":1}',
                     'prevod: koupené věci, gadgety a vylepšení (jen z ceníku): ' || w.own::text || w.gad::text || w.up::text || w.one::text);
  perform pg_temp.ok(w.lvl = 4 and w.med ? 'p1' and w.med ? 'gt1' and not w.med ? 'nesmysl' and w.denni = nr_dnes(), 'prevod: úroveň, medaile a denní dárek platí jako vyplacené');
  perform pg_temp.ok(r->'pen'->'med' @> '["p1","gt1"]' and (r->'pen'->>'d')::int = 3210, 'prevod: odpověď nese stav peněženky pro hru');
  select off into o from nr_stat where user_id = auth.uid();
  perform pg_temp.ok((o->>'fl')::int = 60 and (o->>'g')::int = 5200 and (o->>'dal')::int = 200 and (o->>'gMx')::int = 410 and (o->>'st')::int = 2 and (o->>'dm')::int = 2,
                     'prevod: součty pro medaile ' || o::text);
  perform pg_temp.ok((nr_med_ma(auth.uid())->>'p1')::int = 1 and (nr_med_ma(auth.uid())->>'p2')::int = 0, 'prevod: medaile za 1. kapitolu jde ověřit, za 2. ne');
  perform pg_temp.ok(nr_start_ok(auth.uid(), 1, 200) is null and nr_start_ok(auth.uid(), 1, 240) is not null and nr_start_ok(auth.uid(), 2, 0) is not null,
                     'prevod: start z odemčeného úseku jde, dál ne');
  r := nr_let_start(1, 200);
  perform pg_temp.ok((r->>'ok')::boolean, 'prevod: let z převzatého úseku server otevře');
  -- podruhé nejde (ani s jinými čísly)
  r := nr_ucet_prevod(p || '{"d":50000}');
  perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' = 'uz' and (select darky from nr_penize where user_id = auth.uid()) = 3210, 'prevod: podruhé nejde');
  perform pg_temp.ok((select count(*) from nr_pen_pohyb where user_id = auth.uid() and druh = 'prevod') = 1, 'prevod: v deníku jeden zápis');
  -- denní dárek dnes už server nezaplatí, nákup za převedené dárky jde
  r := nr_pen_denni(1, nr_dnes(), 'dd1');
  perform pg_temp.ok(not (r->>'ok')::boolean, 'prevod: denní dárek vyzvednutý jako host se neplatí znovu');
  r := nr_pen_kup('up', 'mag');
  perform pg_temp.ok((r->>'ok')::boolean and (r->'pen'->'up'->>'mag')::int = 3 and (r->'pen'->>'d')::int = 3210 - 1000, 'prevod: další úroveň vylepšení za cenu 3. úrovně');
  r := nr_pen_med(array['p1'], 'mm1');
  perform pg_temp.ok((r->>'pripsano')::int = 0, 'prevod: medaile vyzvednutá jako host se neplatí znovu');
  -- Začít od nuly: převzatý postup pryč, převod podruhé dál nejde
  r := nr_postup_smaz();
  perform pg_temp.ok(nr_start_ok(auth.uid(), 1, 200) is not null and (nr_ucet_prevod(p)->>'duvod') = 'uz', 'prevod: po Začít od nuly je úsek zamčený a převod znovu nejde');

  -- starý účet: nic
  perform pg_temp.jako('c2');
  r := nr_ucet_prevod(p);
  perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' = 'stary' and not exists (select 1 from nr_prevod where user_id = auth.uid())
                     and not exists (select 1 from nr_penize where user_id = auth.uid() and darky > 0), 'prevod: jen do čerstvého účtu');

  -- podvod: milion dárků, všechno koupené, 10 minut ve vzduchu → jmění nejvýš 1 000 + 18 × 600 = 11 800
  perform pg_temp.jako('c3');
  r := nr_ucet_prevod('{"d":1000000,"own":["char:ninja","char:astro","char:santaB"],"gad":["bomb","bag2"],"up":{"mag":5,"x2":5,"sled":5,"gval":5,"met":5},
    "lvl":5000,"col":999,"sec":99,"st":999,"dm":999,"stat":{"fl":99999,"air":600,"lng":600,"g":9999999,"gMx":99999,"del":99999,"near":99999,"row":99999}}');
  select * into w from nr_penize where user_id = auth.uid();
  select off into o from nr_stat where user_id = auth.uid();
  perform pg_temp.ok((r->>'ok')::boolean and (r->>'vynechano')::int > 0 and (select (info->>'utrata')::int + (info->>'darky')::int from nr_prevod where user_id = auth.uid()) <= 11800,
                     'prevod: jmění podvodníka nejvýš 11 800 (' || (select info::text from nr_prevod where user_id = auth.uid()) || ')');
  perform pg_temp.ok(not w.own ? 'char:ninja' and w.lvl = 999 and w.col = 60, 'prevod: drahé kusy se nepřevedou');
  perform pg_temp.ok((o->>'fl')::int = 200 and (o->>'g')::int = 9000 and (o->>'dal')::int = 480 and (o->>'gMx')::int = 9000 and (o->>'st')::int = 30,
                     'prevod: součty podvodníka zkrácené podle času ve vzduchu ' || o::text);
  perform pg_temp.ok(nr_start_ok(auth.uid(), 2, 0) is null and nr_start_ok(auth.uid(), 2, 60) is not null and nr_start_ok(auth.uid(), 3, 0) is not null,
                     'prevod: nejdál začátek 2. roku');
  -- strop jmění z nastavení
  perform pg_temp.jako('c4');
  update nr_cfg set v = v || '{"darky":500}' where k = 'prevod';
  r := nr_ucet_prevod('{"d":4000,"up":{"mag":1},"stat":{"air":3600}}');
  perform pg_temp.ok((r->>'darky')::int = 350 and (r->'pen'->'up'->>'mag')::int = 1, 'prevod: strop jmění z nr_cfg (150 vylepšení + 350 dárků)');
  update nr_cfg set v = v || '{"darky":60000}' where k = 'prevod';
  -- rozbitá data: odmítnuto celé, zkusit jde znovu; vypnutý převod
  perform pg_temp.jako('c5');
  r := nr_ucet_prevod('{"d":"hodně","stat":{"air":100}}');
  perform pg_temp.ok(not (r->>'ok')::boolean and r->>'duvod' = 'neplatne' and not exists (select 1 from nr_prevod where user_id = auth.uid()), 'prevod: rozbitá data nic nezapíšou');
  update nr_cfg set v = v || '{"zap":false}' where k = 'prevod';
  perform pg_temp.ok(nr_ucet_prevod('{"d":10}')->>'duvod' = 'vypnuto', 'prevod: jde vypnout v nr_cfg');
  update nr_cfg set v = v || '{"zap":true}' where k = 'prevod';
  r := nr_ucet_prevod('{"d":10}');
  perform pg_temp.ok((r->>'ok')::boolean and (r->>'darky')::int = 10 and (r->>'pos')::int = 0, 'prevod: host bez letů převede pár dárků');
  -- barvy pohonů koupené hostem
  perform pg_temp.jako('c6');
  r := nr_ucet_prevod('{"d":100,"own":["rocket:jet","v:rocket:jet:ledova","v:rocket:jet:neni"],"stat":{"air":7200}}');
  perform pg_temp.ok((r->>'ok')::boolean and r->'pen'->'own' ? 'v:rocket:jet:ledova' and not r->'pen'->'own' ? 'v:rocket:jet:neni', 'prevod: koupená barva pohonu se převede, neznámá ne');
end $$;
-- nepřihlášený převod volat nesmí
do $$ begin
  set local role anon;
  begin perform public.nr_ucet_prevod('{}'); raise exception 'SELHALO: prevod: anon smí volat';
  exception when insufficient_privilege then raise notice 'OK  prevod: nepřihlášený funkci volat nesmí'; end;
end $$;
