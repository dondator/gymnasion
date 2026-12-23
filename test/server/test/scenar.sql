-- Místní zkouška logiky nr8 (spouští test/server/test/spust.sh na místním PostgreSQL, NE v Supabase)
\set ON_ERROR_STOP 1
set client_min_messages = warning;
-- čistý stav
truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil restart identity cascade;
delete from profiles; delete from auth.users;
insert into auth.users(id, email) values
 ('00000000-0000-0000-0000-00000000000a', 'bara@hrac.gymnasion.app'),
 ('00000000-0000-0000-0000-00000000000b', 'kuba@hrac.gymnasion.app'),
 ('00000000-0000-0000-0000-00000000000c', 'cheat@hrac.gymnasion.app'),
 ('00000000-0000-0000-0000-0000000000ff', 'ucitel@skola.cz');
insert into profiles(id, role, display_name, login_slug) values
 ('00000000-0000-0000-0000-00000000000a', 'guest', 'Bára', 'bara'),
 ('00000000-0000-0000-0000-00000000000b', 'guest', 'Kuba', 'kuba'),
 ('00000000-0000-0000-0000-00000000000c', 'guest', 'Cheat', 'cheat'),
 ('00000000-0000-0000-0000-0000000000ff', 'teacher', 'Učitel', 'ucitel');

create or replace function pg_temp.jako(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', u, false) $$;
create or replace function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'SELHALO: %', m; end if; raise notice 'OK  %', m; end $$;
-- posune start letu do minulosti (napodobí uplynulý čas)
create or replace function pg_temp.posun(i bigint, s int) returns void language sql as $$ update nr_let set t0 = t0 - make_interval(secs => s) where id = i $$;

-- přesune všechny lety do minulého týdne: poslední začal ve středu v 18:00, ostatní se stejnými rozestupy před ním.
-- (Dřív „o 8 dní zpět“: v pondělí to byl už předminulý týden a kontroly minulého týdne padaly.)
create or replace function pg_temp.minuly_tyden() returns void language plpgsql as $$
declare d interval;
begin
  select max(t0) - (nr_ts(nr_tyden(nr_dnes()) - 5) + interval '18 hours') into d from nr_let;
  update nr_let set t0 = t0 - d, t1 = t1 - d;
end $$;

set client_min_messages = notice;
do $$
declare r jsonb; i bigint; a text := '00000000-0000-0000-0000-00000000000a'; b text := '00000000-0000-0000-0000-00000000000b';
  c text := '00000000-0000-0000-0000-00000000000c'; t text := '00000000-0000-0000-0000-0000000000ff'; n int;
begin
  -- K21: po instalaci je měřítkem Týdne a Dne Rudý měsíc; klasické scénáře níž počítají se zálohou 'posun'
  perform pg_temp.ok(nr_c('meritko') #>> '{}' = 'rm' and nr_c('rm_zavedeno') is not null, 'výchozí měřítko je Rudý měsíc');
  update nr_cfg set v = '"posun"' where k = 'meritko';
  -- skóre
  perform pg_temp.ok(nr_skore(1, 0) = 0, 'skóre na startu 0');
  perform pg_temp.ok(nr_skore(1, 20) = 5000, 'půl úseku 1.1 = 5 000');
  perform pg_temp.ok(nr_skore(1, 40) = 10000, 'konec úseku 1.1 = 10 000');
  perform pg_temp.ok(nr_skore(1, 480) = 285000, 'konec roku 1 = 285 000');
  perform pg_temp.ok(nr_skore(2, 0) = 285000, 'start roku 2 navazuje');
  perform pg_temp.ok(nr_skore(3, 0) = 285000 + 480 * 1100, 'start roku 3 = konec roku 2');
  perform pg_temp.ok(array_length(nr_body(2), 1) = 8 and nr_body(3) = array[0,120,240,360] and nr_body(4) = nr_body(3) and nr_body(5) = array[0,240] and nr_body(6) = nr_body(5)
    and nr_body(7) = array[0] and nr_body(31) = array[0], 'záchytné body roků (K39)');

  -- Bára: start od nuly smí, z úseku 2 ne
  perform pg_temp.jako(a);
  r := nr_let_start(1, 40); perform pg_temp.ok((r->>'ok')::boolean = false, 'neodemčený úsek odmítnut: ' || (r->>'duvod'));
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.ok(i is not null, 'start 1.1');
  -- konec hned po startu s postupem 100 s = odmítnuto (čas nesedí)
  r := nr_let_konec(i, 100, '{"st":30,"sd":120}'); perform pg_temp.ok(r->>'stav' = 'x', 'rychlejší než čas: ' || (r->>'duvod'));
  -- poctivý let: 95 s hry za 92 s
  perform pg_temp.posun(0, 0);
  update nr_let set t0 = t0 - interval '3 seconds' where user_id = a::uuid;  -- obejít 2 s mezi starty
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.posun(i, 92);
  r := nr_let_konec(i, 95, '{"g":120,"del":5,"near":3,"st":60,"sd":140,"mz":180}');
  perform pg_temp.ok(r->>'stav' = 'ok' and (r->>'skore')::int = nr_skore(1, 95), 'poctivý let ok, skóre ' || (r->>'skore'));
  perform pg_temp.ok((r->>'misto')::int = 1 and (r->>'novy_rekord')::boolean, 'Bára 1. v celkem');
  -- odemčeno: start z 80 (2. úsek dokončen) smí, ze 120 ne
  update nr_let set t0 = t0 - interval '3 seconds' where user_id = a::uuid;
  perform pg_temp.ok(nr_start_ok(a::uuid, 1, 80) is null, 'úsek 1.3 odemčený');
  perform pg_temp.ok(nr_start_ok(a::uuid, 1, 120) is not null, 'kapitola 2 ještě ne');

  -- Kuba: předběhne Báru
  perform pg_temp.jako(b);
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.posun(i, 118);
  r := nr_let_konec(i, 120, '{"g":200,"st":80,"sd":90,"mz":150}');
  perform pg_temp.ok((r->>'misto')::int = 1 and (r->>'misto_pred') is null and (r->>'preskoceni_n')::int = 1, 'Kuba přeskočil Báru');
  perform pg_temp.ok(jsonb_array_length(r->'okoli') = 2, 'okolí má 2 řádky');
  -- normální let nesmí přes konec kapitoly
  update nr_let set t0 = t0 - interval '3 seconds' where user_id = b::uuid;
  r := nr_let_start(1, 120); i := (r->>'id')::bigint; perform pg_temp.posun(i, 300);
  r := nr_let_konec(i, 260, '{"st":50,"sd":90}'); perform pg_temp.ok(r->>'stav' = 'x', 'let přes konec kapitoly odmítnut');

  -- Cheat: bez stisku -> karanténa, nepočítá se do žebříčku
  perform pg_temp.jako(c);
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.posun(i, 119);
  r := nr_let_konec(i, 120, '{"st":0}');
  perform pg_temp.ok(r->>'stav' = 'k', 'let bez stisku v karanténě');
  perform pg_temp.ok(not exists (select 1 from nr_celkem() where user_id = c::uuid), 'karanténa není v Celkem');
  -- pokračuje z odemčeného úseku -> také karanténa
  update nr_let set t0 = t0 - interval '3 seconds' where user_id = c::uuid;
  r := nr_let_start(1, 120); i := (r->>'id')::bigint; perform pg_temp.posun(i, 50);
  r := nr_let_konec(i, 165, '{"st":40,"sd":100,"mz":120}');
  perform pg_temp.ok(r->>'stav' = 'k', 'navazující let v karanténě: ' || coalesce(r->>'duvod', ''));
  -- pravidelné mačkání
  update nr_let set t0 = t0 - interval '3 seconds' where user_id = c::uuid;
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.posun(i, 30);
  r := nr_let_konec(i, 30, '{"st":40,"sd":2}'); perform pg_temp.ok(r->>'stav' = 'k', 'pravidelné mačkání v karanténě');
  -- přímé čtení tabulek zakázané
  begin
    set local role authenticated;
    perform 1 from nr_let; perform pg_temp.ok(false, 'tabulka by neměla jít číst');
  exception when insufficient_privilege then perform pg_temp.ok(true, 'tabulky nejdou číst přímo'); end;
  reset role;

  -- žebříčky
  perform pg_temp.jako(a);
  select count(*) into n from nr_zebricek('celkem'); perform pg_temp.ok(n = 2, 'celkem 2 hráči (bez karantény)');
  select count(*) into n from nr_zebricek('tyden'); perform pg_temp.ok(n = 2, 'týden 2 hráči');
  perform pg_temp.ok((select hodnota from nr_zebricek('den') where ja) = nr_skore(1, 95), 'Bářin posun dnes');
  -- karta
  r := nr_karta('Kuba'); perform pg_temp.ok((r->>'rekord')::int = 33000 and r ? 'uspechy', 'karta Kuby');
  -- profil: rámeček, který nemá, se neuloží; úroveň nejvýš +5
  r := nr_profil_uloz('{"c":"elf"}', 'venec_zlaty', 'novacek', 40, 3);
  perform pg_temp.ok((select ramecek is null and titul = 'novacek' and lvl = 6 from nr_profil where user_id = a::uuid), 'profil: cizí rámeček ne, úroveň 6');
  -- statistiky top 3
  perform pg_temp.ok((nr_stat_poradi(a::uuid)->>'g')::int = 2, 'Bára 2. v dárcích');
  -- postup
  r := nr_postup_uloz('{"bank":"5"}', 2, 10); perform pg_temp.ok((r->>'ok')::boolean, 'postup uložen');
  r := nr_postup_uloz('{"bank":"1"}', 2, 5); perform pg_temp.ok((r->>'novejsi')::boolean, 'starší postup odmítnut');
  r := nr_postup_uloz('{"bank":"1"}', 1, 50); perform pg_temp.ok(not (r->>'ok')::boolean, 'stará verze odmítnuta');

  -- učitel
  perform pg_temp.jako(a);
  begin perform nr_u_prehled(); perform pg_temp.ok(false, 'hráč nesmí na učitele');
  exception when others then perform pg_temp.ok(sqlerrm like 'Jen pro učitele%', 'hráč nesmí na učitele'); end;
  perform pg_temp.jako(t);
  perform pg_temp.ok((nr_u_prehled()->>'karantena')::int = 3, 'přehled: 3 v karanténě');
  select id into i from nr_let where user_id = c::uuid and stav = 'k' and p0 = 0 and p1 = 120;
  perform nr_u_rozhodni(i, 'schvalit');
  perform pg_temp.ok(exists (select 1 from nr_celkem() where user_id = c::uuid), 'schválený let v Celkem');
  perform pg_temp.ok((select count(*) from nr_u_konce(7)) = 12, 'konce po úsecích');
  perform pg_temp.ok((select count(*) from nr_u_ucty()) = 3, 'seznam účtů');

  -- uzávěrka: přesunout všechny lety o 8 dní zpět (minulý týden) a uzavřít
  perform pg_temp.minuly_tyden();
  perform nr_uzaverka();
  perform pg_temp.ok(exists (select 1 from nr_uzaverka where druh = 'w'), 'týden uzavřen');
  perform pg_temp.ok((select darky from nr_odmena where user_id = b::uuid and druh = 'w') = 20000, 'Kuba 1. v týdnu = 20 000');
  perform pg_temp.jako(b);
  perform pg_temp.ok(jsonb_array_length(nr_odmeny()) >= 1, 'Kuba má odměny');
  select (x->>'id')::bigint into i from jsonb_array_elements(nr_odmeny()) x where x->>'druh' = 'w';
  perform pg_temp.ok((nr_vyzvednout(i)->>'darky')::int = 20000, 'vyzvednuto 20 000');
  perform pg_temp.ok((nr_vyzvednout(i)->>'darky')::int = 0, 'podruhé nic');
  perform pg_temp.ok((nr_kosm(b::uuid)->>'korunky')::boolean, 'Kuba má stopu Korunky');
  perform pg_temp.ok(nr_kosm(b::uuid)->'tituly' ? 'vitez_tydne', 'Kuba má titul Vítěz týdne');
  perform pg_temp.ok((select count(*) from nr_uzaverka where druh = 'd') >= 1, 'dny uzavřeny');
  perform pg_temp.ok(nr_uzaverka() like 'Uzavřeno období: 0%', 'druhá uzávěrka nic nezdvojí');
end $$;

-- měřítko Týdne: posun / soucet / top10 (lety Báry: 0→95 a 0→40, 40→80; Kuby 0→120)
do $$
declare a uuid := '00000000-0000-0000-0000-00000000000a'; b uuid := '00000000-0000-0000-0000-00000000000b'; i bigint; v int; tb timestamptz := greatest(now() - interval '3 hours', nr_ts(nr_dnes()));  -- dnes i krátce po půlnoci
begin
  delete from nr_let;
  insert into nr_let(user_id, yr, p0, sc0, p1, sc1, stav, t0, t1) values
    (a, 1, 0, 0, 95, nr_skore(1, 95), 'ok', tb, tb + interval '1 min'),
    (a, 1, 0, 0, 40, nr_skore(1, 40), 'ok', tb, tb + interval '2 min'),
    (a, 1, 40, nr_skore(1, 40), 80, nr_skore(1, 80), 'ok', tb, tb + interval '3 min'),
    (b, 1, 0, 0, 120, nr_skore(1, 120), 'ok', tb, tb + interval '4 min');
  for i in 1..12 loop
    insert into nr_let(user_id, yr, p0, sc0, p1, sc1, stav, t0, t1) values (a, 1, 0, 0, 4, nr_skore(1, 4), 'ok', tb, tb + make_interval(mins => 5 + i::int));
  end loop;
  update nr_cfg set v = '"posun"' where k = 'meritko';
  select posun into v from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now(), false) where user_id = a;
  perform pg_temp.ok(v = nr_skore(1, 95), 'měřítko posun: Bára ' || v);
  update nr_cfg set v = '"soucet"' where k = 'meritko';
  select posun into v from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now(), false) where user_id = a;
  perform pg_temp.ok(v = nr_skore(1, 95) + 10000 + 11000 + 12 * 1000, 'měřítko součet: Bára ' || v);
  update nr_cfg set v = '"top10"' where k = 'meritko';
  select posun into v from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now(), false) where user_id = a;
  perform pg_temp.ok(v = nr_skore(1, 95) + 10000 + 11000 + 7 * 1000, 'měřítko top 10: Bára ' || v);
  select posun into v from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now(), true) where user_id = a;
  perform pg_temp.ok(v = nr_skore(1, 95) + 10000 + 11000, 'měřítko top 3 za den: Bára ' || v);
  perform pg_temp.ok((select misto from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now(), false) where user_id = a) = 1, 'top 10: Bára před Kubou');
  -- minulý týden
  perform pg_temp.jako(a::text);
  perform pg_temp.minuly_tyden();
  delete from nr_uzaverka; delete from nr_vysledek; delete from nr_odmena;
  perform nr_uzaverka();
  perform pg_temp.ok((nr_minuly_tyden()->'ja'->>'misto')::int = 1 and jsonb_array_length(nr_minuly_tyden()->'radky') = 2, 'minulý týden: pořadí a řádky');
  perform pg_temp.ok((nr_minuly_tyden()->'odmena'->>'darky')::int = 20000, 'minulý týden: moje odměna');
  update nr_cfg set v = '"posun"' where k = 'meritko';
end $$;

-- měřítko forma
do $$
declare a uuid := '00000000-0000-0000-0000-00000000000a'; b uuid := '00000000-0000-0000-0000-00000000000b';
  w timestamptz := nr_ts(nr_tyden(nr_dnes())); e timestamptz := nr_ts(nr_tyden(nr_dnes()) + 7); v int;
begin
  delete from nr_let; delete from nr_uzaverka; delete from nr_vysledek; delete from nr_odmena;
  update profiles set blocked = false;
  insert into nr_let(user_id, yr, p0, sc0, p1, sc1, stav, t0, t1) values
    (a, 1, 0, 0, 1, 10000, 'ok', w - interval '3 days', w - interval '3 days'),                 -- osobní maximum 10 000
    (a, 1, 0, 0, 1, 5000, 'ok', w + interval '10 hours', w + interval '10 hours'),              -- po: 50 %
    (a, 1, 0, 0, 1, 20000, 'ok', w + interval '34 hours', w + interval '34 hours'),             -- út: 200 % → 150 %
    (a, 1, 0, 0, 1, 3000, 'ok', w + interval '35 hours', w + interval '35 hours'),              -- út: horší let nevadí
    (a, 1, 0, 0, 1, 12000, 'ok', w + interval '58 hours', w + interval '58 hours'),             -- st: 12 000 / 20 000 = 60 %
    (a, 1, 0, 0, 1, 90000, 'k', w + interval '59 hours', w + interval '59 hours'),              -- karanténa se nepočítá
    (b, 1, 0, 0, 1, 8000, 'ok', w + interval '10 hours', w + interval '10 hours'),              -- nový hráč: 100 %
    (b, 1, 0, 0, 1, 4000, 'ok', w + interval '34 hours', w + interval '34 hours');              -- 50 %
  update nr_cfg set v = '"forma"' where k = 'meritko';
  select posun into v from nr_poradi(w, e, false) where user_id = a;
  perform pg_temp.ok(v = 260, 'měřítko forma: Bára týden 50 + 150 + 60 = ' || v);
  select posun into v from nr_poradi(w, e, false) where user_id = b;
  perform pg_temp.ok(v = 150, 'měřítko forma: nový hráč 100 + 50 = ' || v);
  select posun into v from nr_poradi(w + interval '1 day', w + interval '2 days', true) where user_id = a;
  perform pg_temp.ok(v = 150, 'měřítko forma: den se stropem 150 % = ' || v);
  update nr_cfg set v = '"posun"' where k = 'meritko';
end $$;

-- K21 Rudý měsíc: let druhu 'rm' (skóre kol, žádný vliv na Celkem a odemykání, měřítko Týdne a Dne 'rm')
do $$
declare a text := '00000000-0000-0000-0000-00000000000a'; b text := '00000000-0000-0000-0000-00000000000b'; r jsonb; i bigint; n int; c0 int; m0 numeric;
begin
  delete from nr_let; delete from nr_uzaverka; delete from nr_vysledek; delete from nr_odmena; delete from nr_stat;
  update nr_cfg set v = '"rm"' where k = 'meritko';
  perform pg_temp.ok(nr_skore_rm(0) = 0 and nr_skore_rm(95) = nr_skore(1, 95) and nr_skore_rm(480) = 285000, 'rm: kolo 1 = skóre roku 1');
  perform pg_temp.ok(nr_skore_rm(480 + 30) = nr_skore(2, 30) and nr_skore_rm(960) = nr_skore(3, 0), 'rm: kolo 2 a 3 = skóre roku 2 a 3');
  -- Bára: klasický let 0 → 95 (Celkem), pak Rudý měsíc
  perform pg_temp.jako(a);
  r := nr_let_start(1, 0); i := (r->>'id')::bigint; perform pg_temp.posun(i, 100);
  r := nr_let_konec(i, 95, '{"st":40,"sd":90}');
  select skore into c0 from nr_celkem() where user_id = a::uuid;
  select pos into m0 from nr_max(a::uuid);
  perform pg_temp.posun(i, 10);
  r := nr_rm_start(); i := (r->>'id')::bigint; perform pg_temp.ok(i is not null and (select rezim from nr_let where id = i) = 'rm', 'rm: start vždy od lesa');
  r := nr_let_konec(i, 300, '{"st":40,"sd":90}'); perform pg_temp.ok(r->>'stav' = 'x', 'rm: rychlejší než čas odmítnut');
  r := nr_rm_start(); perform pg_temp.ok((r->>'ok')::boolean = false, 'rm: příliš rychle za sebou');
  update nr_let set t0 = t0 - interval '5 seconds' where user_id = a::uuid;
  r := nr_rm_start(); i := (r->>'id')::bigint; perform pg_temp.posun(i, 620);
  r := nr_let_konec(i, 610, '{"st":300,"sd":90}');
  perform pg_temp.ok(r->>'stav' = 'ok' and r->>'rezim' = 'rm' and (r->>'skore')::int = nr_skore(2, 130), 'rm: let přes pól do kola 2, skóre ' || (r->>'skore'));
  perform pg_temp.ok((r->>'novy_rekord')::boolean and (r->>'tyden_misto')::int = 1 and (r->>'tyden_misto_pred') is null, 'rm: nový rekord týdne, 1. místo');
  perform pg_temp.ok((select skore from nr_celkem() where user_id = a::uuid) = c0, 'rm: Celkem beze změny');
  perform pg_temp.ok((select pos from nr_max(a::uuid)) = m0 and nr_start_ok(a::uuid, 1, 120) is not null, 'rm: odemčení klasiky beze změny');
  perform pg_temp.ok((select hodnota from nr_zebricek('tyden') where ja) = nr_skore(2, 130), 'rm: Týden = nejlepší let Rudého měsíce');
  perform pg_temp.ok((select hodnota from nr_zebricek('den') where ja) = nr_skore(2, 130), 'rm: Dnes = nejlepší let Rudého měsíce');
  perform pg_temp.ok((select hodnota from nr_zebricek('celkem') where ja) = c0, 'rm: Celkem = klasický postup');
  perform pg_temp.ok((nr_info()->>'rm_tyden')::int = nr_skore(2, 130) and nr_info()->>'meritko' = 'rm', 'rm: nr_info má rekord týdne a měřítko');
  -- karta hráče: Rudý měsíc tohoto týdne a počet medailí
  r := nr_karta((select display_name from profiles where id = a::uuid));
  perform pg_temp.ok((r->'rm'->>'misto')::int = 1 and (r->'rm'->>'skore')::int = nr_skore(2, 130) and (r->>'med') is not null, 'rm: karta hráče má místo a skóre týdne a medaile');
  perform pg_temp.ok((select bool_and(nr_karta(p.display_name)->'rm' = 'null'::jsonb) from profiles p where p.id <> a::uuid and not p.blocked and p.id not in (select user_id from nr_let where rezim = 'rm')), 'rm: karta hráče bez letu v Rudém měsíci má rm prázdné');
  perform pg_temp.ok((select (s->>'fl')::int from nr_stat where user_id = a::uuid) = 2, 'rm: let se počítá do statistik');
  -- horší let rekord nezmění
  update nr_let set t0 = t0 - interval '5 seconds' where user_id = a::uuid;
  r := nr_rm_start(); i := (r->>'id')::bigint; perform pg_temp.posun(i, 50);
  r := nr_let_konec(i, 40, '{"st":30,"sd":90}');
  perform pg_temp.ok(not (r->>'novy_rekord')::boolean and (r->>'rekord')::int = nr_skore(2, 130), 'rm: horší let rekord nemění');
  -- Kuba lepší: Bára 2.
  perform pg_temp.jako(b);
  r := nr_rm_start(); i := (r->>'id')::bigint; perform pg_temp.posun(i, 800);
  r := nr_let_konec(i, 790, '{"st":300,"sd":90}');
  perform pg_temp.ok((r->>'tyden_misto')::int = 1 and (r->>'hracu')::int = 2, 'rm: Kuba 1. ze 2');
  perform pg_temp.jako(a);
  perform pg_temp.ok((select misto from nr_zebricek('tyden') where ja) = 2, 'rm: Bára 2. v týdnu');
  -- uzávěrka týdne podle Rudého měsíce: Kuba 4 000, Bára 2 500
  perform pg_temp.minuly_tyden();
  perform nr_uzaverka();
  perform pg_temp.ok((select darky from nr_odmena where user_id = b::uuid and druh = 'w') = 20000 and (select darky from nr_odmena where user_id = a::uuid and druh = 'w') = 12000, 'rm: odměny týdne z Rudého měsíce');
  update nr_cfg set v = '"posun"' where k = 'meritko';
end $$;

-- přihlášení: nr_ucet_je (20. 12.)
do $$ declare e text := 'bara'; begin
  perform pg_temp.ok(nr_ucet_je(e) and nr_ucet_je('  ' || upper(e) || ' ') and not nr_ucet_je('nikdo-takovy-neni') and not nr_ucet_je(null), 'nr_ucet_je: známá a neznámá přezdívka');
  perform pg_temp.ok(has_function_privilege('anon', 'public.nr_ucet_je(text)', 'execute'), 'nr_ucet_je: smí volat i nepřihlášený');
end $$;
