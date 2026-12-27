-- =====================================================================
-- NOČNÍ ROZVÁŽKA – krok 8: nový server (profily, lety ověřené časem, žebříčky Dnes / Týden / Celkem,
-- uzávěrky a odměny, „nej“ ve statistikách, karanténa, stránka pro učitele, záloha postupu).
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody.
-- Všechno je pod novými jmény (nr_…). Ostrou hru (submit_flight, lb, game_progress…) to NEMĚNÍ.
-- =====================================================================

-- ---------- NASTAVENÍ (čísla, která jde později změnit jedním řádkem) ----------
create table if not exists public.nr_cfg (k text primary key, v jsonb not null);
alter table public.nr_cfg enable row level security;
insert into public.nr_cfg(k, v) values
  -- hodnoty úseků roku 1 (stejné jako SV v test/hra.html) a skóre roků (Y16.r0, Y16.rK)
  ('sv',        '[10000,11000,12000,18000,20000,22000,24000,26000,28000,34000,38000,42000]'),
  ('y_r0',      '1100'),
  ('y_rk',      '0.05'),
  -- délka úseku a kapitoly v s, náskok (s), rezerva času (s a podíl)
  ('cht', '40'), ('pend', '120'), ('naskok', '10'), ('rez_s', '4'), ('rez_k', '0.04'),
  -- odměny (dárky)
  ('odm_tyden', '[20000,12000,8000,3000,3000,3000,3000,3000,3000,3000]'),
  ('odm_ucast', '1000'), ('ucast_dni', '3'),
  ('odm_den',   '[1500,1000,600]'),
  -- karanténa
  ('k_bez_stisku_s', '60'), ('k_rozptyl_ms', '8'), ('k_min_stisku', '20'), ('k_mezera_ms', '40'), ('k_letu_hod', '40'),
  -- stropy statistik na sekundu letu (víc = karanténa)
  ('strop', '{"g":15,"del":1,"near":2,"row":0.6,"gold":0.6,"pu":0.4}'),
  -- verze uloženého postupu, kterou server přijme (spouštěcí SQL ji zvedne)
  ('postup_v', '2'),
  -- měřítko Týdne a Dne: 'posun' (o kolik se nejlepší skóre zvedlo), 'soucet' (součet bodů ze všech letů),
  -- 'top10' (součet 10 nejlepších letů týdne, 3 nejlepších dne), 'forma' (denně nejlepší let v % osobního maxima, strop 150 %, týden = součet). Změna: update public.nr_cfg set v = '"soucet"' where k = 'meritko';
  ('meritko', '"posun"'),
  -- K30 peněženka: strop dárků z letu = pen_let_s × sekund letu + pen_let_k; bez připojení nejvýš pen_off_den dárků z letů za den
  -- (jeden offline let nejvýš pen_off_dur s, odměna konce kapitoly / roku z offline letu nejvýš pen_cil_off); úrovně: nejvýš
  -- pen_lvl_den placených úrovní za den. Změna např.: update public.nr_cfg set v = '5000' where k = 'pen_off_den';
  ('pen_let_s', '18'), ('pen_let_k', '200'), ('pen_off_den', '4000'), ('pen_off_dur', '3600'), ('pen_cil_off', '3500'), ('pen_lvl_den', '5'),
  -- K34 ohlasy: zpráv za den a celkem na účet, nejkratší text s odměnou, dárky za první zprávu, počet kol otázky „Baví tě to?“
  ('ohl_den', '5'), ('ohl_celkem', '30'), ('ohl_min', '20'), ('ohl_darky', '300'), ('ohl_kol', '2'),
  -- K58 vánoční dárek za první dny: kdo od „od“ do „do“ včetně (pražský čas startu letu) doletí aspoň jeden platný let dlouhý aspoň min_s
  -- sekund, dostane jednou za účet rámeček První Vánoce, titul U toho od začátku a „darky“ dárků. Změna dat (než první den začne):
  -- update public.nr_cfg set v = v || '{"od":"2026-12-25","do":"2026-12-27"}' where k = 'vanoce';
  ('vanoce', '{"od":"2026-12-24","do":"2026-12-26","min_s":10,"darky":500}'),
  -- K51 NABÍDKA DNE: slevy = [cena do, sleva %, sleva %] (hráč dostane náhodně jednu z obou; null = cokoliv dražšího), zaokr = cena
  -- zaokrouhlená na násobek, kos = nabízet postavy, pohony a stopy, gad = když už má hráč všechny, nabízet gadgety, zap = false vypne nabídku.
  -- Změna např.: update public.nr_cfg set v = jsonb_set(v, '{zap}', 'false') where k = 'nab';   (platí od další nabídky, dnešní se nemění)
  ('nab', '{"zap":true,"slevy":[[5000,30,35],[15000,25,30],[100000,20,25],[null,10,15]],"zaokr":10,"kos":true,"gad":true}')
on conflict (k) do nothing;
-- K25 (20. 12.): vyšší odměny týdne a dne. Na serveru, kde už nr_cfg je, se přepíšou jen jednou (značka k25_odmeny);
-- vlastní pozdější úpravy přes update tím zůstanou.
do $$ begin
  if not exists (select 1 from public.nr_cfg where k = 'k25_odmeny') then
    update public.nr_cfg set v = '[20000,12000,8000,3000,3000,3000,3000,3000,3000,3000]' where k = 'odm_tyden';
    update public.nr_cfg set v = '1000' where k = 'odm_ucast';
    update public.nr_cfg set v = '[1500,1000,600]' where k = 'odm_den';
    insert into public.nr_cfg(k, v) values ('k25_odmeny', 'true');
  end if;
end $$;
-- K21 Rudý měsíc: měřítko Týdne a Dne = nejlepší let Rudého měsíce ('rm'). Přepne se jen při prvním spuštění tohoto
-- souboru (značka rm_zavedeno); zpět na zálohu jedním řádkem: update public.nr_cfg set v = '"posun"' where k = 'meritko';
do $$ begin
  if not exists (select 1 from public.nr_cfg where k = 'rm_zavedeno') then
    update public.nr_cfg set v = '"rm"' where k = 'meritko';
    insert into public.nr_cfg(k, v) values ('rm_zavedeno', 'true');
  end if;
end $$;

-- K52 (24. 12., prověrka): karanténa nesmí chytat poctivé hráče a má chytit let, který by člověk sotva dal. Přepíše se jen jednou.
--  k_letu_hod 40 → 240: začátečník s lety po 15 s má víc než 40 letů za hodinu běžně (pak by čekaly na učitele)
--  k_mezera_ms 40 → 5: hra měří po snímcích (1 snímek = 8–17 ms) a stačila by jediná krátká mezera za celý let
--  k_rm_s: Rudý měsíc delší než 1 440 s (24 minut; od K82 = 12 kol) čeká na kontrolu
insert into public.nr_cfg(k, v) values ('k_rm_s', '1440') on conflict (k) do nothing;
-- K53 ověření medailí: med_rez = o kolik smí být součet na serveru menší než práh (ztracené lety), med_off_s = kolik sekund letů bez
-- připojení se za den započítá do medailí
insert into public.nr_cfg(k, v) values ('med_rez', '0.05'), ('med_off_s', '3600') on conflict (k) do nothing;
do $$ begin
  if not exists (select 1 from public.nr_cfg where k = 'k52_karantena') then
    update public.nr_cfg set v = '240' where k = 'k_letu_hod' and v = '40';
    update public.nr_cfg set v = '5' where k = 'k_mezera_ms' and v = '40';
    insert into public.nr_cfg(k, v) values ('k52_karantena', 'true');
  end if;
end $$;

create or replace function public.nr_c(p_k text) returns jsonb
language sql stable security definer set search_path = public as $$ select v from nr_cfg where k = p_k $$;

-- ---------- TABULKY ----------
create table if not exists public.nr_profil (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  look       text,
  ramecek    text,
  titul      text,
  lvl        int not null default 1,
  lvl_at     timestamptz,
  med        int not null default 0,
  pruekopnik boolean not null default false,
  legenda    boolean not null default false,
  nej_celkem int,
  updated_at timestamptz not null default now()
);
create table if not exists public.nr_let (
  id      bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  t0      timestamptz not null default now(),
  t1      timestamptz,
  yr      int not null,                 -- 1 = příběh, 2+ = Další rok
  p0      int not null,                 -- start: sekundy od začátku roku (0–480)
  p1      numeric,                      -- konec: sekundy od začátku roku
  sc0     int not null default 0,       -- skóre na startu (spočítá server)
  sc1     int,                          -- skóre na konci (spočítá server)
  dur     numeric,                      -- délka letu podle serveru (s)
  sum     jsonb,                        -- souhrn letu od hry (dárky, komíny… a mačkání)
  stav    text not null default 'run' check (stav in ('run', 'ok', 'k', 'x', 'opusten')),
  duvod   text,
  rozhodl timestamptz
);
-- K21: druh letu – 'k' klasická hra (postup, Celkem), 'rm' Rudý měsíc (týdenní soutěž; p0/p1 = sekundy od startu přes všechna kola)
alter table public.nr_let add column if not exists rezim text not null default 'k';
do $$ begin
  alter table public.nr_let add constraint nr_let_rezim check (rezim in ('k', 'rm'));
exception when duplicate_object then null;
end $$;
-- K82: verze pravidel Rudého měsíce, podle kterých se let hrál (1 = do 26. 12. 2026: kolo 480 s, 2 = kola po 120 s, obtížnost podle času)
alter table public.nr_let add column if not exists pv int not null default 1;
create index if not exists nr_let_user_t on public.nr_let(user_id, t1);
create index if not exists nr_let_rezim_t on public.nr_let(rezim, t1);
create index if not exists nr_let_stav_t on public.nr_let(stav, t1);
-- K52: žebříček Celkem s desítkami tisíc letů (nejlepší let hráče a nejvyšší skóre bez čtení celé tabulky)
create index if not exists nr_let_nej on public.nr_let(user_id, sc1 desc, t1) include (yr, p1) where stav = 'ok' and rezim = 'k';
create index if not exists nr_let_sc on public.nr_let(sc1) where stav = 'ok' and rezim = 'k';
create table if not exists public.nr_stat (user_id uuid primary key references public.profiles(id) on delete cascade, s jsonb not null default '{}');
-- K53: součty z letů bez připojení a z doby před ověřováním medailí (jen pro medaile, ne do „nej“): fl, air, g, gMx, del, near, row, dal, st, dm
alter table public.nr_stat add column if not exists off jsonb not null default '{}';
-- >>> K92-ucet (27. 12.): PŘEVOD POSTUPU Z HRANÍ BEZ ÚČTU DO NOVÉHO ÚČTU – nastavení a tabulka
-- Hráč, který hrál jako host, si založí účet a hra jednou pošle, co měl v zařízení (nr_ucet_prevod). Jen jednou na účet (řádek
-- v nr_prevod) a jen do čerstvého účtu (nejvýš „h“ hodin po založení). zap = false převod vypne, darky = nejvyšší převedené jmění
-- (dárky + ceny koupených věcí), air = nejvíc uznaných sekund ve vzduchu, dny = nejvíc uznaných dní série a misí dne.
-- Změna např.: update public.nr_cfg set v = v || '{"darky":30000}' where k = 'prevod';
insert into public.nr_cfg(k, v) values ('prevod', '{"zap":true,"h":168,"darky":60000,"air":72000,"dny":30}') on conflict (k) do nothing;
-- pos = kam hráč jako host doletěl v 1. roce (sekundy 0–480; odemyká start letu, viz nr_start_ok), info = co přišlo a co se uznalo
create table if not exists public.nr_prevod (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  at timestamptz not null default now(), pos numeric, info jsonb);
alter table public.nr_prevod enable row level security;
revoke all on public.nr_prevod from anon, authenticated;
-- <<< K92-ucet
create table if not exists public.nr_uzaverka (druh text not null check (druh in ('d', 'w')), obdobi date not null, at timestamptz not null default now(), primary key (druh, obdobi));
create table if not exists public.nr_vysledek (
  druh text not null, obdobi date not null, user_id uuid not null references public.profiles(id) on delete cascade,
  misto int not null, posun int not null, primary key (druh, obdobi, user_id));
create table if not exists public.nr_odmena (
  id bigserial primary key, user_id uuid not null references public.profiles(id) on delete cascade,
  druh text not null, obdobi date not null, darky int not null default 0, veci jsonb not null default '{}',
  popis text, at timestamptz not null default now(), vyzvednuto timestamptz, unique (user_id, druh, obdobi));
create table if not exists public.nr_postup (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  data jsonb not null, v int not null, tot bigint not null default 0, at timestamptz not null default now(),
  constraint nr_postup_size check (pg_column_size(data) < 300000));
create table if not exists public.nr_zalohy (id bigserial primary key, at timestamptz not null default now(), poznamka text, data jsonb not null);
create table if not exists public.nr_sin_slavy (misto int primary key, jmeno text not null, skore int, nejdal text);
-- K30 (21. 12.): peněženka hráče – dárky, koupené kusy (own), gadgety, úrovně vylepšení (up), věci na příští let (one),
-- vyplacené odměny kolekce (col), nejvyšší zaplacená úroveň (lvl, lvl_den/lvl_n = kolik úrovní dnes), poslední denní dárek,
-- vyzvednuté stupně medailí (med). Pohyby = deník všech připsání a útrat (cid = id položky ze hry, proti dvojímu připsání).
create table if not exists public.nr_penize (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  darky bigint not null default 0 check (darky >= 0),
  own jsonb not null default '[]', gad jsonb not null default '[]', up jsonb not null default '{}', one jsonb not null default '{}',
  col int not null default 0, lvl int not null default 1, lvl_den date, lvl_n int not null default 0,
  denni date, med jsonb not null default '{}', at timestamptz not null default now());
-- K51: nab = dnešní nabídka {den, kus, puvodni, cena, sleva}; drží se celý den a zítra řekne, co už znovu nenabídnout
alter table public.nr_penize add column if not exists nab jsonb;
create table if not exists public.nr_pen_pohyb (
  id bigserial primary key, user_id uuid not null references public.profiles(id) on delete cascade,
  at timestamptz not null default now(), druh text not null, castka int not null, chtel int, zaklad int not null default 0,
  cid text, let_id bigint, den date, info jsonb);
create unique index if not exists nr_pen_pohyb_cid on public.nr_pen_pohyb(user_id, cid);
create index if not exists nr_pen_pohyb_den on public.nr_pen_pohyb(user_id, druh, den);
create index if not exists nr_pen_pohyb_let on public.nr_pen_pohyb(let_id);
-- K34 (22. 12.): zpětná vazba – zprávy „Napsat autorovi“ (napad, chyba, pochvala) a známky „Baví tě to?“ (bavi: 1 nebaví,
-- 2 ujde, 3 baví; kolo = kolikátá otázka, každé kolo jedna známka). ctx = verze hry, rok, kapitola, půlka, počet letů, zařízení.
-- V profilu: radce = kdy hráč dostal odměnu za první zprávu (jednou za účet, dává titul Rádce), zdroj = značka z odkazu
-- ?z=… při registraci (vlna testu; účty bez značky NULL, později se nemění).
create table if not exists public.nr_ohlas (
  id bigserial primary key, user_id uuid not null references public.profiles(id) on delete cascade,
  at timestamptz not null default now(),
  druh text not null check (druh in ('napad', 'chyba', 'pochvala', 'bavi')),
  znamka int, kolo int, text text check (char_length(text) <= 500), ctx jsonb not null default '{}',
  constraint nr_ohlas_znamka check (case when druh = 'bavi' then znamka is not null and znamka between 1 and 3 and kolo is not null
                                         else znamka is null and kolo is null and text is not null end));
create unique index if not exists nr_ohlas_kolo on public.nr_ohlas(user_id, kolo) where druh = 'bavi';
create index if not exists nr_ohlas_user on public.nr_ohlas(user_id, at);
create index if not exists nr_ohlas_at on public.nr_ohlas(at);
alter table public.nr_profil add column if not exists radce timestamptz;
-- K72: odměna za nahlášenou chybu u zprávy (mala / stredni / velka), aby ji učitel nedal dvakrát
alter table public.nr_ohlas add column if not exists odmena text;
alter table public.nr_profil add column if not exists zdroj text;

-- k tabulkám se jde jen přes funkce níže (žádné politiky = z prohlížeče nic přímo)
do $$ declare t text; begin
  foreach t in array array['nr_cfg','nr_profil','nr_let','nr_stat','nr_uzaverka','nr_vysledek','nr_odmena','nr_postup','nr_zalohy','nr_sin_slavy','nr_penize','nr_pen_pohyb','nr_ohlas'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- ---------- ČAS (Praha) ----------
create or replace function public.nr_dnes() returns date language sql stable as
  $$ select (now() at time zone 'Europe/Prague')::date $$;
create or replace function public.nr_tyden(d date) returns date language sql immutable as
  $$ select (d - (extract(isodow from d)::int - 1)) $$;
create or replace function public.nr_ts(d date) returns timestamptz language sql stable as
  $$ select (d::timestamp at time zone 'Europe/Prague') $$;

-- ---------- SKÓRE (stejné jako score() ve hře; test/server/test/skore.test.js hlídá shodu) ----------
-- rok 1: pozice p = sekundy od začátku hry (kapitola × 120 + čas v kapitole), skóre = SVC[úsek] + SV[úsek] × podíl
-- rok N ≥ 2: yBase(N) + yRate(N) × p, yRate(N) = r0 × (1 + rK × (N − 2)), yBase(N) = SVC[12] + Σ_{j=2}^{N−1} 480 × yRate(j)
create or replace function public.nr_skore(p_yr int, p_pos numeric) returns int
language plpgsql stable security definer set search_path = public as $$
declare
  sv jsonb := nr_c('sv'); cht numeric := (nr_c('cht'))::numeric; pend numeric := (nr_c('pend'))::numeric;
  r0 numeric := (nr_c('y_r0'))::numeric; rk numeric := (nr_c('y_rk'))::numeric;
  p numeric := greatest(0, least(coalesce(p_pos, 0), 4 * pend)); s int; base numeric := 0; i int; j int;
begin
  for i in 0..11 loop base := base + (sv->>i)::numeric; end loop;          -- SVC[12]
  if coalesce(p_yr, 1) <= 1 then
    s := least(12, floor(p / cht)::int);
    base := 0;
    for i in 0..s - 1 loop base := base + (sv->>i)::numeric; end loop;
    if s >= 12 then return floor(base); end if;
    return floor(base + (sv->>s)::numeric * least(1, (p - s * cht) / cht));
  end if;
  for j in 2..p_yr - 1 loop base := base + 4 * pend * r0 * (1 + rk * (j - 2)); end loop;
  return floor(base + r0 * (1 + rk * (p_yr - 2)) * p);
end $$;

-- >>> K82 RUDÝ MĚSÍC, PRAVIDLA VERZE 2 (kolo = 4 krajiny po 30 s, obtížnost roste s časem letu; hra: RMP v test/hra.html)
-- Verze pravidel, kterou server počítá do Týdne a Dne. Hra ji posílá při startu letu (nr_rm_start) a čte v nr_info (rm_v).
-- K88 (26. 12. večer): verze 3 = strmější růst obtížnosti (hra RMP.V = 3); rozehraný týden začíná znovu od nuly
create or replace function public.nr_rm_v() returns int language sql immutable as $$ select 3 $$;
-- Od kdy platí (začátek týdne, ve kterém se tahle verze nainstalovala; zapíše se jen jednou). Lety starších pravidel od té chvíle
-- do tabulky Týden a Dnes nepatří = rozehraný týden začíná pro všechny od nuly. Starší týdny (už uzavřené) zůstávají, jak byly.
insert into public.nr_cfg(k, v) values ('rm_od_2', to_jsonb(nr_ts(nr_tyden(nr_dnes())))) on conflict (k) do nothing;
insert into public.nr_cfg(k, v) values ('rm_od_3', to_jsonb(nr_ts(nr_tyden(nr_dnes())))) on conflict (k) do nothing;
create or replace function public.nr_rm_od() returns timestamptz
language sql stable security definer set search_path = public as $$
  select coalesce((nr_c('rm_od_' || nr_rm_v()) #>> '{}')::timestamptz, '-infinity'::timestamptz) $$;
-- počítá se let (verze pv, konec t1) do tabulek Rudého měsíce?
create or replace function public.nr_rm_plati(p_pv int, p_t timestamptz) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(p_pv, 1) >= nr_rm_v() or p_t < nr_rm_od() $$;
-- Skóre Rudého měsíce (stejné jako rmSc ve hře; hlídá test/server/test/skore.test.js): jen z uletěného času p (s od startu),
-- 500·p + 2·p², počítáno v celých číslech z tisícin sekundy (q = p × 1000): floor((250000·q + q²) / 500000). Delší let je vždy lepší.
create or replace function public.nr_skore_rm(p_pos numeric) returns int
language sql immutable as $$
  select ((250000 * q + q * q) / 500000)::int
  from (select round(least(30000, greatest(0, coalesce(p_pos, 0))) * 1000)::bigint as q) x $$;
-- <<< K82

-- >>> K84 RUDÝ MĚSÍC: METY TÝDNE A PRVNÍ LET DNE (dárky přiděluje server při konci platného letu; hra je jen ukazuje)
-- rm_mety = [[skóre, dárky], …] Bronz, Stříbro, Zlato (K88: 45 s, 105 s, 210 s letu; do K88 60 s, 150 s, 300 s; skóre = nr_skore_rm). Každá meta jednou za týden.
-- rm_den  = první platný let dne aspoň s sekund dá jednou denně d dárků. Den i týden podle Prahy. Mění se jedním řádkem v nr_cfg.
-- Proti dvojímu připsání: deník nr_pen_pohyb má jedinečné (user_id, cid); cid = 'rmm:<pondělí>:<meta>' a 'rmd:<den>'.
-- Do sloupce let_id se nepíše (podle něj nr_pen_let pozná už připsaný let), číslo letu je v info.
insert into public.nr_cfg(k, v) values ('rm_mety', '[[26550,300],[74550,1000],[193200,3000]]'), ('rm_den', '{"s":20,"d":200}') on conflict (k) do nothing;
-- K88: staré výchozí prahy (pravidla verze 2) přepíše novými; ručně změněné prahy nechá být
update public.nr_cfg set v = '[[26550,300],[74550,1000],[193200,3000]]' where k = 'rm_mety' and v = '[[37200,300],[120000,1000],[330000,3000]]'::jsonb;

-- co hráč tento týden a dnes už má: {p: prahy, mam: [čísla splněných met], den: {s, d, je}}
create or replace function public.nr_rm_mety_stav(p_uid uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('p', nr_c('rm_mety'),
    'mam', (select coalesce(jsonb_agg((info->>'meta')::int order by (info->>'meta')::int), '[]') from nr_pen_pohyb
            where user_id = p_uid and druh = 'rmm' and cid like 'rmm:' || nr_tyden(nr_dnes()) || ':%'),
    'den', nr_c('rm_den') || jsonb_build_object('je', exists (select 1 from nr_pen_pohyb where user_id = p_uid and cid = 'rmd:' || nr_dnes()))) $$;

-- připíše mety a první let dne za let p_let (jen platný let Rudého měsíce podle současných pravidel); vrací, co připsala
create or replace function public.nr_rm_bonus(p_uid uuid, p_let bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l nr_let; m jsonb := coalesce(nr_c('rm_mety'), '[]'); dc jsonb := coalesce(nr_c('rm_den'), '{}'); dn date; w date; c text;
  got jsonb := '[]'; den int := 0; a int;
begin
  select * into l from nr_let where id = p_let and user_id = p_uid;
  if not found or l.rezim <> 'rm' or l.stav <> 'ok' or l.pv <> nr_rm_v() or l.sc1 is null or l.t1 is null then
    return jsonb_build_object('rm_mety', got, 'rm_den', 0);
  end if;
  dn := (l.t1 at time zone 'Europe/Prague')::date; w := nr_tyden(dn);
  perform nr_pen_radek(p_uid);   -- zámek peněženky: dva konce letu naráz nepřipíšou totéž dvakrát
  for i in 1..jsonb_array_length(m) loop
    a := (m->(i - 1)->>1)::int; c := 'rmm:' || w || ':' || i;
    if l.sc1 >= (m->(i - 1)->>0)::int and a > 0 and not exists (select 1 from nr_pen_pohyb where user_id = p_uid and cid = c) then
      perform nr_pen_zapis(p_uid, 'rmm', a, a, c, null, dn, 0, jsonb_build_object('meta', i, 'tyden', w, 'let', p_let, 'skore', l.sc1));
      got := got || jsonb_build_object('m', i, 'd', a);
    end if;
  end loop;
  a := coalesce((dc->>'d')::int, 0); c := 'rmd:' || dn;
  if a > 0 and coalesce(l.p1, 0) - l.p0 >= coalesce((dc->>'s')::numeric, 0)
     and not exists (select 1 from nr_pen_pohyb where user_id = p_uid and cid = c) then
    perform nr_pen_zapis(p_uid, 'rmd', a, a, c, null, dn, 0, jsonb_build_object('let', p_let));
    den := a;
  end if;
  return jsonb_build_object('rm_mety', got, 'rm_den', den);
end $$;
-- <<< K84

-- název místa pro „Nejdál“
create or replace function public.nr_nejdal_txt(p_yr int, p_pos numeric) returns text
language sql immutable as $$
  select case
    when p_yr is null then '–'
    when p_yr <= 1 and p_pos >= 480 then 'Santa je doma'
    when p_yr <= 1 then (array['Zasněžený les','Velkoměsto','Nad mraky','Severní pól'])[least(3, floor(p_pos / 120)::int) + 1]
                        || ' ' || (least(3, floor(p_pos / 120)::int) + 1) || '.' || (least(2, floor((p_pos - floor(p_pos / 120) * 120) / 40)::int) + 1)
    when p_pos >= 480 then 'Rok ' || p_yr || ' hotový'
    else 'Rok ' || p_yr || ' · ' || (array['Zasněžený les','Velkoměsto','Nad mraky','Severní pól'])[least(3, floor(p_pos / 120)::int) + 1]
  end $$;

-- ---------- POMOCNÉ ----------
create or replace function public.nr_hrac() returns uuid
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null or not exists (select 1 from profiles where id = u and not blocked) then raise exception 'Nejsi přihlášený.'; end if;
  return u;
end $$;

create or replace function public.nr_ucitel() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'teacher' and not blocked) $$;

create or replace function public.nr_u() returns void
language plpgsql stable security definer set search_path = public as $$
begin if not nr_ucitel() then raise exception 'Jen pro učitele.'; end if; end $$;

-- nejdál dosažená pozice hráče (lety ok i v karanténě – kvůli odemykání)
create or replace function public.nr_max(p_uid uuid, p_jen_ok boolean default false)
returns table(yr int, pos numeric)
language sql stable security definer set search_path = public as $$
  select l.yr, l.p1 from nr_let l
  where l.user_id = p_uid and l.rezim = 'k' and l.stav in ('ok', 'k') and (not p_jen_ok or l.stav = 'ok') and l.p1 is not null
  order by l.yr desc, l.p1 desc limit 1 $$;

-- záchytné body roku N (sekundy od začátku roku). K27 (21. 12.): rok 2 = každá půlka kapitoly (po 60 s),
-- roky 3 a 4 = každá kapitola, roky 5 až 7 = [0, 240], rok 8 = [0] (K93, 27. 12.; stejné jako yBl ve hře)
create or replace function public.nr_body(p_yr int) returns int[]
language sql immutable as $$
  select case when p_yr <= 1 then array[0,40,80,120,160,200,240,280,320,360,400,440]
              when p_yr = 2 then array[0,60,120,180,240,300,360,420] when p_yr <= 4 then array[0,120,240,360]
              when p_yr <= 7 then array[0,240] else array[0] end $$;
-- K27: struktura roků se posunula (nový rok 2 po půlkách), takže lety v roce N ≥ 2 z doby před K27 patří do roku N + 1
-- (stejné místo cesty, skóre se přepočte). Jen jednou (značka k27_roky); na čistém serveru nic nedělá.
do $$ begin
  if not exists (select 1 from public.nr_cfg where k = 'k27_roky') then
    update public.nr_let set yr = yr + 1 where rezim = 'k' and yr >= 2;
    update public.nr_let set sc0 = nr_skore(yr, p0), sc1 = case when p1 is null then sc1 else nr_skore(yr, p1) end
      where rezim = 'k' and yr >= 3;
    insert into public.nr_cfg(k, v) values ('k27_roky', 'true');
  end if;
end $$;

-- smí hráč startovat z (rok, pozice)? Vrací text chyby nebo null.
create or replace function public.nr_start_ok(p_uid uuid, p_yr int, p_pos int)
returns text language plpgsql stable security definer set search_path = public as $$
declare my int; mp numeric; yu int;
begin
  if p_yr < 1 or p_yr > 99 or not (p_pos = any (nr_body(p_yr))) then return 'neplatný start'; end if;
  select yr, pos into my, mp from nr_max(p_uid);
  my := coalesce(my, 1); mp := coalesce(mp, 0);
  -- K92-ucet: postup převzatý z hraní bez účtu (jen 1. rok; další roky odemykají jen lety, které server viděl)
  if my = 1 then mp := greatest(mp, coalesce((select pos from nr_prevod where user_id = p_uid), 0)); end if;
  yu := case when mp >= 480 then my + 1 else my end;              -- nejvyšší odemčený rok
  if p_yr > yu then return 'rok není odemčený'; end if;
  if p_yr < yu then return null; end if;                          -- starší rok: všechno odemčené
  if p_yr > my then return case when p_pos = 0 then null else 'začni od začátku roku' end; end if;
  if p_pos > mp then return 'úsek není odemčený'; end if;
  return null;
end $$;

-- série dní (stejné pravidlo jako ve hře: pauza nejvýš 2 dny); vrací teď a nejlepší
create or replace function public.nr_serie(p_uid uuid, out ted int, out nej int)
language plpgsql stable security definer set search_path = public as $$
begin
  with d as (select distinct (t0 at time zone 'Europe/Prague')::date as d from nr_let where user_id = p_uid and stav in ('ok', 'k')),
  z as (select d, case when d - lag(d) over (order by d) > 2 then 1 else 0 end as zl from d),
  g as (select d, sum(zl) over (order by d) as g from z),
  s as (select g, count(*)::int as n, max(d) as last from g group by g)
  select coalesce(max(n), 0), coalesce((select n from s where last >= nr_dnes() - 2 order by last desc limit 1), 0) into nej, ted from s;
end $$;

-- celkové pořadí (jen lety ok, bez zablokovaných)
create or replace function public.nr_celkem()
returns table(user_id uuid, skore int, yr int, pos numeric, kdy timestamptz, misto int)
language sql stable security definer set search_path = public as $$
  with b as (
    select distinct on (l.user_id) l.user_id, l.sc1, l.yr, l.p1, l.t1
    from nr_let l join profiles p on p.id = l.user_id
    where l.stav = 'ok' and l.rezim = 'k' and not p.blocked and l.sc1 > 0
    order by l.user_id, l.sc1 desc, l.t1 asc)
  select user_id, sc1, yr, p1, t1, (rank() over (order by sc1 desc))::int from b $$;

-- posun v období [a, b): nejlepší skóre v období minus nejlepší skóre před ním
create or replace function public.nr_posun(a timestamptz, b timestamptz)
returns table(user_id uuid, posun int, kdy timestamptz, misto int)
language sql stable security definer set search_path = public as $$
  with v as (
    select l.user_id, max(l.sc1) as mx from nr_let l join profiles p on p.id = l.user_id
    where l.stav = 'ok' and l.rezim = 'k' and not p.blocked and l.t1 >= a and l.t1 < b group by l.user_id),
  pr as (select l.user_id, max(l.sc1) as mx from nr_let l where l.stav = 'ok' and l.rezim = 'k' and l.t1 < a group by l.user_id),
  k as (select v.user_id, v.mx - coalesce(pr.mx, 0) as posun,
               (select min(t1) from nr_let q where q.user_id = v.user_id and q.stav = 'ok' and q.rezim = 'k' and q.t1 >= a and q.t1 < b and q.sc1 = v.mx) as kdy
        from v left join pr on pr.user_id = v.user_id)
  select user_id, posun, kdy, (rank() over (order by posun desc, kdy asc))::int from k where posun > 0 $$;

-- pořadí období podle zvoleného měřítka (nr_cfg 'meritko'); body letu = skóre na konci − skóre na startu
create or replace function public.nr_poradi(a timestamptz, b timestamptz, p_den boolean default false)
returns table(user_id uuid, posun int, kdy timestamptz, misto int)
language plpgsql stable security definer set search_path = public as $$
declare m text := coalesce(nr_c('meritko') #>> '{}', 'posun'); n int := case when p_den then 3 else 10 end;
  rv int := nr_rm_v(); od timestamptz := nr_rm_od();
begin
  if m = 'posun' then return query select * from nr_posun(a, b); return; end if;
  if m = 'rm' then
    -- K21 Rudý měsíc: nejlepší let Rudého měsíce v období; při shodě dřív dosažený
    return query
    with l as (
      select l.user_id, l.sc1, l.t1, row_number() over (partition by l.user_id order by l.sc1 desc, l.t1) as rn
      from nr_let l join profiles p on p.id = l.user_id
      where l.stav = 'ok' and l.rezim = 'rm' and not p.blocked and l.t1 >= a and l.t1 < b and l.sc1 > 0
        and (l.pv >= rv or l.t1 < od))   -- K82: jen lety podle platných pravidel
    select l.user_id, l.sc1, l.t1, (rank() over (order by l.sc1 desc, l.t1 asc))::int from l where l.rn = 1;
    return;
  end if;
  if m = 'forma' then
    -- forma: každý den nejlepší let dne v % osobního maxima bodů z jednoho letu platného na začátku dne
    -- (nový hráč první den 100 %), strop 150 % za den; týden = součet dnů, den = dnešní procento
    return query
    with l as (
      select l.user_id, (l.t1 at time zone 'Europe/Prague')::date as d, greatest(0, l.sc1 - l.sc0) as pts, l.t1
      from nr_let l join profiles p on p.id = l.user_id
      where l.stav = 'ok' and l.rezim = 'k' and not p.blocked and l.t1 < b),
    dd as (select l.user_id, l.d, max(l.pts) as best, min(l.t1) as kdy from l where l.t1 >= a group by l.user_id, l.d),
    pc as (select dd.user_id, dd.kdy,
             case when pm.mx is null or pm.mx = 0 then case when dd.best > 0 then 100 else 0 end
                  else least(150, round(100.0 * dd.best / pm.mx)) end as pct
           from dd left join lateral (select max(q.pts) as mx from l q where q.user_id = dd.user_id and q.d < dd.d) pm on true),
    k as (select pc.user_id, sum(pc.pct)::int as posun, max(pc.kdy) as kdy from pc group by pc.user_id)
    select k.user_id, k.posun, k.kdy, (rank() over (order by k.posun desc, k.kdy asc))::int from k where k.posun > 0;
    return;
  end if;
  return query
  with l as (
    select l.user_id, greatest(0, l.sc1 - l.sc0) as b, l.t1,
           row_number() over (partition by l.user_id order by l.sc1 - l.sc0 desc, l.t1) as rn
    from nr_let l join profiles p on p.id = l.user_id
    where l.stav = 'ok' and l.rezim = 'k' and not p.blocked and l.t1 >= a and l.t1 < b),
  k as (select l.user_id, sum(l.b)::int as posun, max(l.t1) as kdy from l where m = 'soucet' or l.rn <= n group by l.user_id)
  select k.user_id, k.posun, k.kdy, (rank() over (order by k.posun desc, k.kdy asc))::int from k where k.posun > 0;
end $$;

-- ---------- KOSMETIKA ZA VÝKON (rámečky, tituly, stopa Korunky, korunka vítěze dne) ----------
create or replace function public.nr_kosm(p_uid uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  pr nr_profil; my int; mp numeric; sn int; sb int; tw int; td int; t3 int; lw int; ld int; sk int; prvni boolean;
  fr text[] := array[]::text[]; ti text[] := array['novacek'];
  wk date := (select max(obdobi) from nr_uzaverka where druh = 'w');
  dy date := (select max(obdobi) from nr_uzaverka where druh = 'd');
begin
  select * into pr from nr_profil where user_id = p_uid;
  select yr, pos into my, mp from nr_max(p_uid, true);
  select ted, nej into sn, sb from nr_serie(p_uid);
  select count(*) filter (where misto = 1 and druh = 'w'), count(*) filter (where misto = 1 and druh = 'd'),
         count(*) filter (where misto <= 3 and druh = 'w') into tw, td, t3 from nr_vysledek where user_id = p_uid;
  select misto into lw from nr_vysledek where user_id = p_uid and druh = 'w' and obdobi = wk;
  select misto into ld from nr_vysledek where user_id = p_uid and druh = 'd' and obdobi = dy;
  -- K52: 1. místo v Celkem = nikdo nezablokovaný nemá víc (dřív se pro každý řádek žebříčku počítalo celé pořadí)
  sk := (select max(l.sc1) from nr_let l where l.user_id = p_uid and l.stav = 'ok' and l.rezim = 'k');
  prvni := coalesce(sk, 0) > 0 and not exists (select 1 from profiles where id = p_uid and blocked)
    and not exists (select 1 from nr_let l join profiles p on p.id = l.user_id where l.stav = 'ok' and l.rezim = 'k' and l.sc1 > sk and not p.blocked);
  my := coalesce(my, 0); mp := coalesce(mp, 0);
  if coalesce(pr.pruekopnik, false) then fr := array_append(fr, 'pruekopnik'::text); ti := array_append(ti, 'pruekopnik'::text); end if;
  if sb >= 3 then fr := array_append(fr, 'jiskra'::text); end if;
  if sb >= 7 then fr := array_append(fr, 'plamen'::text); end if;
  if sb >= 14 then fr := array_append(fr, 'ohen'::text); ti := array_append(ti, 'verny'::text); end if;
  -- týdenní věnec platí celý týden po uzávěrce
  if lw between 1 and 3 and wk = nr_tyden(nr_dnes()) - 7 then fr := array_append(fr, (array['venec_zlaty','venec_stribrny','venec_bronzovy'])[lw]::text); end if;
  if prvni then fr := array_append(fr, 'polarka'::text); end if;
  if my >= 2 then fr := array_append(fr, 'doma'::text); ti := array_append(ti, 'pomocnik'::text); end if;
  if my >= 2 or mp >= 240 then ti := array_append(ti, 'mestsky'::text); end if;
  if my >= 4 or (my = 3 and mp >= 480) then ti := array_append(ti, 'veteran'::text); end if;
  if coalesce(pr.lvl, 1) >= 10 then fr := array_append(fr, 'hvezdar'::text); end if;
  if td >= 1 then ti := array_append(ti, 'vitez_dne'::text); end if;
  if tw >= 1 then ti := array_append(ti, 'vitez_tydne'::text); end if;
  if tw >= 3 then ti := array_append(ti, 'sampion'::text); end if;
  if coalesce(pr.med, 0) >= 25 then ti := array_append(ti, 'sberatel'::text); end if;
  if coalesce(pr.legenda, false) then ti := array_append(ti, 'legenda'::text); end if;
  if pr.radce is not null then ti := array_append(ti, 'radce'::text); end if;   -- K34: první zpráva autorovi
  if exists (select 1 from nr_odmena where user_id = p_uid and druh = 'v26') then   -- K58: vánoční dárek za první dny
    fr := array_append(fr, 'vanoce26'::text); ti := array_append(ti, 'odzacatku'::text);
  end if;
  -- K72: velká odměna za nahlášenou chybu = titul Santa's Little Helper
  if exists (select 1 from nr_odmena where user_id = p_uid and druh like 'ch%' and veci ? 'titul') then ti := array_append(ti, 'helper'::text); end if;
  return jsonb_build_object('ramecky', to_jsonb(fr), 'tituly', to_jsonb(ti), 'korunky', tw >= 1,
    'korunka', ld = 1 and dy = nr_dnes() - 1, 'serie', sn, 'serie_nej', sb,
    'vyhry_tyden', tw, 'vyhry_den', td, 'top3_tyden', t3, 'nej_celkem', pr.nej_celkem);
end $$;

-- ---------- VÁNOČNÍ DÁREK ZA PRVNÍ DNY (K58) ----------
-- Založí hráči nevyzvednutý dárek (nr_odmena, druh 'v26'), když má platný let z období v nr_cfg 'vanoce'. Rozhoduje čas startu letu
-- na serveru, hodiny v telefonu na to nemají vliv. Volá se po letu a z nr_info: let uvolněný z karantény až po Vánocích se tak taky uzná.
-- Pevné období v klíči = jednou za účet. Chyba (třeba špatně přepsané nastavení) nesmí shodit let ani nr_info.
create or replace function public.nr_vanoce(p_uid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c jsonb := nr_c('vanoce');
begin
  if c is null or nr_dnes() < (c->>'od')::date or exists (select 1 from nr_odmena where user_id = p_uid and druh = 'v26') then return; end if;
  if exists (select 1 from nr_let where user_id = p_uid and stav = 'ok' and dur >= (c->>'min_s')::numeric
               and t0 >= nr_ts((c->>'od')::date) and t0 < nr_ts((c->>'do')::date + 1)) then
    insert into nr_odmena(user_id, druh, obdobi, darky, veci, popis)
    values (p_uid, 'v26', date '2026-12-24', (c->>'darky')::int, '{"ramecek":"vanoce26","titul":"odzacatku"}', 'První Vánoce')
    on conflict do nothing;
  end if;
exception when others then raise warning 'nr_vanoce: %', sqlerrm;
end $$;

-- ---------- STATISTIKY (součty ze souhrnů letů; stropy) ----------
-- K53: přičte jeden let k součtům. Víc než strop věrohodnosti (nr_cfg strop × (délka letu + 5 s)) se nepočítá.
create or replace function public.nr_stat_soucet(p_js jsonb, p_dur numeric, p_sum jsonb) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare js jsonb := coalesce(p_js, '{}'); k text; v numeric; st jsonb := nr_c('strop'); d numeric := greatest(0, coalesce(p_dur, 0));
begin
  js := jsonb_set(js, '{fl}', to_jsonb(coalesce((js->>'fl')::int, 0) + 1));
  js := jsonb_set(js, '{air}', to_jsonb(round(coalesce((js->>'air')::numeric, 0) + d)));
  js := jsonb_set(js, '{lng}', to_jsonb(round(greatest(coalesce((js->>'lng')::numeric, 0), d))));
  foreach k in array array['g','del','near','row','gold','pu'] loop
    v := greatest(0, least(coalesce((p_sum->>k)::numeric, 0), 100000, ceil(coalesce((st->>k)::numeric, 1000) * (d + 5))));
    js := jsonb_set(js, array[k], to_jsonb(coalesce((js->>k)::numeric, 0) + v));
    -- K46: nejvíc dárků v letu bez zdvojnásobení Pytlem navíc (g1); starší hra g1 neposílá = platí g
    if k = 'g' then v := greatest(0, least(coalesce((p_sum->>'g1')::numeric, v), v)); end if;
    js := jsonb_set(js, array[k || 'Mx'], to_jsonb(greatest(coalesce((js->>(k || 'Mx'))::numeric, 0), v)));
  end loop;
  return js;
end $$;

create or replace function public.nr_stat_pridej(p_uid uuid, p_dur numeric, p_sum jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into nr_stat(user_id) values (p_uid) on conflict do nothing;
  update nr_stat set s = nr_stat_soucet(nr_stat.s, p_dur, p_sum) where user_id = p_uid;
end $$;

-- kde je hráč mezi prvními třemi: {"g": 1, "delMx": 2, "best": 3…}
create or replace function public.nr_stat_poradi(p_uid uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with a as (
    select s.user_id, e.key, e.value::numeric as v from nr_stat s join profiles p on p.id = s.user_id, jsonb_each_text(s.s) e
    where not p.blocked and e.value ~ '^[0-9.]+$'
    union all select user_id, 'best', skore from nr_celkem()),
  r as (select user_id, key, v, rank() over (partition by key order by v desc) as m from a where v > 0)
  select coalesce(jsonb_object_agg(key, m), '{}'::jsonb) from r where user_id = p_uid and m <= 3 $$;

-- ---------- LET: START ----------
create or replace function public.nr_let_start(p_yr int, p_pos int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); e text; i bigint;
begin
  -- uzávěrka, když ji plánovač ještě neudělal (první let po půlnoci)
  if not exists (select 1 from nr_uzaverka where druh = 'd' and obdobi = nr_dnes() - 1)
     and exists (select 1 from nr_let where t0 < nr_ts(nr_dnes())) then
    perform nr_uzaverka();
  end if;
  if exists (select 1 from nr_let where user_id = u and t0 > now() - interval '2 seconds') then
    return jsonb_build_object('ok', false, 'duvod', 'Příliš rychle za sebou.');
  end if;
  e := nr_start_ok(u, p_yr, p_pos);
  if e is not null then return jsonb_build_object('ok', false, 'duvod', e); end if;
  update nr_let set stav = 'opusten' where user_id = u and stav = 'run';
  insert into nr_let(user_id, yr, p0, sc0) values (u, p_yr, p_pos, nr_skore(p_yr, p_pos)) returning id into i;
  -- K30: klasický let spotřebuje věci na jeden let (Náskok, Štít) – stejně jako hra při startu
  update nr_penize set one = '{}' where user_id = u and one <> '{}';
  return jsonb_build_object('ok', true, 'id', i);
end $$;

-- ---------- LET RUDÉHO MĚSÍCE: START (K21) – vždy od lesa (p0 = 0), bez záchytných bodů a bez kontroly postupu ----------
-- K82: p_v = verze pravidel, podle kterých hra letí. Stará hra ji neposílá (= 1) a let se jí neotevře: dostane ok = false s důvodem,
-- hraje dál, jen se let nikam nezapíše (stejně jako let bez připojení).
drop function if exists public.nr_rm_start();
create or replace function public.nr_rm_start(p_v int default 1) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); i bigint;
begin
  if not exists (select 1 from nr_uzaverka where druh = 'd' and obdobi = nr_dnes() - 1)
     and exists (select 1 from nr_let where t0 < nr_ts(nr_dnes())) then
    perform nr_uzaverka();
  end if;
  if coalesce(p_v, 1) <> nr_rm_v() then
    return jsonb_build_object('ok', false, 'duvod', 'Rudý měsíc má nová pravidla. Načti hru znovu.', 'rm_v', nr_rm_v());
  end if;
  if exists (select 1 from nr_let where user_id = u and t0 > now() - interval '2 seconds') then
    return jsonb_build_object('ok', false, 'duvod', 'Příliš rychle za sebou.');
  end if;
  update nr_let set stav = 'opusten' where user_id = u and stav = 'run';
  insert into nr_let(user_id, yr, p0, sc0, rezim, pv) values (u, 1, 0, 0, 'rm', nr_rm_v()) returning id into i;
  return jsonb_build_object('ok', true, 'id', i);
end $$;

-- ---------- LET: KONEC ----------
-- p_pos = kam hráč doletěl (sekundy od začátku roku, 480 = konec roku), p_sum = souhrn letu:
-- {g, del, near, row, gold, pu, st (počet stisků), sd (rozptyl délek stisků v ms), mz (nejkratší mezera mezi stisky v ms)}
create or replace function public.nr_let_konec(p_id bigint, p_pos numeric, p_sum jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  u uuid := nr_hrac(); l nr_let; el numeric; fl numeric; v_stav text := 'ok'; v_duvod text; sc int; lim numeric;
  st jsonb := nr_c('strop'); k text; c_old record; c_new record; n_tot int; v_above jsonb; v_passed jsonb; n_passed int;
  okoli jsonb; mx_ok int; c_ok int; pd record; pw record; pen jsonb := '{}'; bon jsonb := '{}';
begin
  select * into l from nr_let where id = p_id for update;
  if not found or l.user_id <> u then return jsonb_build_object('ok', false, 'duvod', 'Neznámý let.'); end if;
  if l.stav <> 'run' then return jsonb_build_object('ok', false, 'duvod', 'Let už je uzavřený.'); end if;
  el := extract(epoch from now() - l.t0);
  p_sum := coalesce(p_sum, '{}'::jsonb);
  -- K52: souhrn od hry má do 400 bajtů; přerostlý se zahodí (jinak by šla databáze zaplnit jedním účtem)
  if jsonb_typeof(p_sum) <> 'object' or pg_column_size(p_sum) > 4000 then p_sum := '{}'::jsonb; end if;
  if p_pos is null or p_pos < l.p0 or (l.rezim = 'k' and p_pos > 480) or p_pos > 480 * 99
     or (l.rezim = 'k' and l.yr = 1 and p_pos > (floor(l.p0 / 120) + 1) * 120) then
    v_stav := 'x'; v_duvod := 'Neplatný cíl letu';
  end if;
  -- K82: let Rudého měsíce otevřený podle starých pravidel (před nasazením nové verze) se do Týdne nepočítá
  if v_stav = 'ok' and l.rezim = 'rm' and l.pv <> nr_rm_v() then
    v_stav := 'x'; v_duvod := 'Rudý měsíc má nová pravidla. Načti hru znovu.';
  end if;
  -- postup musí odpovídat času, který uplynul na serveru
  fl := coalesce(p_pos, l.p0) - l.p0;
  lim := el * (1 + (nr_c('rez_k'))::numeric) + (nr_c('rez_s'))::numeric + (nr_c('naskok'))::numeric;
  if v_stav = 'ok' and fl > lim then
    v_stav := 'x'; v_duvod := 'Postup rychlejší než let (' || round(fl) || ' s hry za ' || round(el) || ' s)';
  end if;
  if v_stav = 'ok' and el > 3600 then v_stav := 'x'; v_duvod := 'Let trval přes hodinu'; end if;
  -- karanténa: podezřelé, ale možné
  if v_stav = 'ok' then
    if fl >= (nr_c('k_bez_stisku_s'))::numeric and coalesce((p_sum->>'st')::int, 0) = 0 then
      v_stav := 'k'; v_duvod := 'Let ' || round(fl) || ' s bez jediného stisku';
    elsif coalesce((p_sum->>'st')::int, 0) >= (nr_c('k_min_stisku'))::int and p_sum ? 'sd' and (p_sum->>'sd')::numeric < (nr_c('k_rozptyl_ms'))::numeric then
      v_stav := 'k'; v_duvod := 'Mačkání příliš pravidelné';
    elsif p_sum ? 'mz' and (p_sum->>'mz')::numeric > 0 and (p_sum->>'mz')::numeric < (nr_c('k_mezera_ms'))::numeric then
      v_stav := 'k'; v_duvod := 'Nelidsky rychlé mačkání';
    elsif (select count(*) from nr_let where user_id = u and t0 > now() - interval '1 hour') > (nr_c('k_letu_hod'))::int then
      v_stav := 'k'; v_duvod := 'Moc letů za hodinu';
    elsif l.rezim = 'rm' and fl > (nr_c('k_rm_s'))::numeric then
      v_stav := 'k'; v_duvod := 'Neobvykle dlouhý let (' || round(fl / 60) || ' min)';
    elsif l.rezim = 'k' and l.sc0 > coalesce((select max(sc1) from nr_let where user_id = u and stav = 'ok' and rezim = 'k'), 0)
          and l.p0 > 0 and not exists (select 1 from nr_let where user_id = u and stav = 'ok' and rezim = 'k' and yr = l.yr and p1 >= l.p0) and l.yr = coalesce((select max(yr) from nr_let where user_id = u and stav in ('ok','k') and rezim = 'k'), 1) then
      v_stav := 'k'; v_duvod := 'Navazuje na let v karanténě';
    else
      foreach k in array array['g','del','near','row','gold','pu'] loop
        if coalesce((p_sum->>k)::numeric, 0) > greatest(el, 1) * (st->>k)::numeric + 20 then
          v_stav := 'k'; v_duvod := 'Statistiky nad strop (' || k || ')'; exit;
        end if;
      end loop;
    end if;
  end if;
  sc := case when v_stav = 'x' then null when l.rezim = 'rm' then nr_skore_rm(p_pos) else nr_skore(l.yr, p_pos) end;
  -- K21: Rudý měsíc – rekord a pořadí týdne před letem (pořadí podle měřítka Týdne, výchozí 'rm')
  if l.rezim = 'rm' then
    select max(q.sc1) into mx_ok from nr_let q where q.user_id = u and q.rezim = 'rm' and q.stav = 'ok' and q.t1 >= nr_ts(nr_tyden(nr_dnes())) and nr_rm_plati(q.pv, q.t1);
    select * into pw from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now() + interval '1 second', false) where user_id = u;
    c_ok := pw.misto;
  end if;

  select * into c_old from nr_celkem() where user_id = u;
  update nr_let set t1 = now(), p1 = case when v_stav = 'x' then null else p_pos end, sc1 = sc, dur = round(el, 1),
                    sum = p_sum, stav = v_stav, duvod = v_duvod
   where id = p_id;
  if v_stav = 'ok' then perform nr_stat_pridej(u, least(fl, el), p_sum); perform nr_vanoce(u); end if;
  -- K30: dárky z letu do peněženky (strop podle délky letu na serveru); neplatný let jako let bez připojení (denní strop)
  if p_sum ? 'ear' then
    if v_stav = 'x' then
      pen := nr_pen_let(u, p_sum->>'cid', p_id, p_sum->'ear', least(el, (nr_c('pen_off_dur'))::numeric), 0, true, nr_dnes(), l.rezim = 'rm');
    else
      pen := nr_pen_let(u, p_sum->>'cid', p_id, p_sum->'ear', least(el, greatest(fl, 0)),
               nr_pen_cil(l.yr, l.rezim, l.p0, p_pos), false, nr_dnes(), l.rezim = 'rm');
    end if;
  end if;
  if v_stav = 'x' then return jsonb_build_object('ok', false, 'stav', 'x', 'duvod', v_duvod) || pen; end if;
  if l.rezim = 'rm' then
    -- odpověď letu Rudého měsíce: skóre, rekord týdne před a po, pořadí v Týdnu (před a po) a v Dni, počet hráčů týdne
    select * into pd from nr_poradi(nr_ts(nr_dnes()), now() + interval '1 second', true) where user_id = u;
    select * into pw from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now() + interval '1 second', false) where user_id = u;
    select count(*) into n_tot from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now() + interval '1 second', false);
    -- K84: mety týdne a první let dne (jen stav 'ok'); konto v odpovědi už je s nimi
    if v_stav = 'ok' then
      bon := nr_rm_bonus(u, p_id);
      if jsonb_array_length(bon->'rm_mety') > 0 or (bon->>'rm_den')::int > 0 then pen := pen || jsonb_build_object('pen', nr_pen_json(u)); end if;
    end if;
    return bon || jsonb_build_object('ok', true, 'stav', v_stav, 'duvod', v_duvod, 'rezim', 'rm', 'skore', sc,
      'rekord', greatest(coalesce(mx_ok, 0), case when v_stav = 'ok' then sc else 0 end), 'rekord_pred', mx_ok,
      'novy_rekord', v_stav = 'ok' and sc > coalesce(mx_ok, 0),
      'tyden_misto', pw.misto, 'tyden_misto_pred', c_ok, 'tyden_posun', pw.posun, 'den_misto', pd.misto, 'den_posun', pd.posun, 'hracu', n_tot) || pen;
  end if;

  -- pořadí po letu (celkem) a okolí
  select * into c_new from nr_celkem() where user_id = u;
  select count(*) into n_tot from nr_celkem();
  with c as (select c.*, p.display_name, row_number() over (order by c.skore desc, c.kdy) as rn from nr_celkem() c join profiles p on p.id = c.user_id),
       me as (select rn from c where user_id = u)
  select coalesce(jsonb_agg(jsonb_build_object('misto', c.misto, 'jmeno', c.display_name, 'skore', c.skore, 'ja', c.user_id = u,
           'lvl', pr.lvl, 'look', left(pr.look, 300), 'ramecek', pr.ramecek) order by c.rn), '[]')
    into okoli from c left join nr_profil pr on pr.user_id = c.user_id, me where c.rn between me.rn - 2 and me.rn + 2;
  if c_new.skore is not null and (c_old.skore is null or c_new.skore > c_old.skore) then
    select coalesce(jsonb_agg(jsonb_build_object('jmeno', p.display_name, 'skore', c.skore, 'lvl', pr.lvl, 'look', left(pr.look, 300)) order by c.skore desc), '[]'), count(*)
      into v_passed, n_passed
      from nr_celkem() c join profiles p on p.id = c.user_id left join nr_profil pr on pr.user_id = c.user_id
     where c.user_id <> u and c.skore <= c_new.skore and (c_old.skore is null or c.skore > c_old.skore);
  end if;
  select * into pd from nr_poradi(nr_ts(nr_dnes()), now() + interval '1 second', true) where user_id = u;
  select * into pw from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now() + interval '1 second', false) where user_id = u;
  return jsonb_build_object('ok', true, 'stav', v_stav, 'duvod', v_duvod, 'skore', sc,
    'rekord', c_new.skore, 'rekord_pred', c_old.skore, 'novy_rekord', v_stav = 'ok' and sc > coalesce(c_old.skore, 0),
    'misto', c_new.misto, 'misto_pred', c_old.misto, 'hracu', n_tot, 'okoli', okoli,
    'preskoceni', coalesce(v_passed, '[]'), 'preskoceni_n', coalesce(n_passed, 0),
    'den_posun', pd.posun, 'den_misto', pd.misto, 'tyden_posun', pw.posun, 'tyden_misto', pw.misto) || pen;
end $$;

-- ---------- ŽEBŘÍČEK: 'den' | 'tyden' | 'celkem' – 10 nejlepších a hráč se dvěma nad a pod ----------
create or replace function public.nr_zebricek(p_rozsah text default 'celkem')
returns table(misto int, jmeno text, hodnota int, lvl int, look text, ramecek text, korunka boolean, titul text, ja boolean, nejdal text, rn int)
language plpgsql stable security definer set search_path = public as $$
declare u uuid := nr_hrac(); a timestamptz; dy date := (select max(obdobi) from nr_uzaverka where druh = 'd');
begin
  a := case p_rozsah when 'den' then nr_ts(nr_dnes()) when 'tyden' then nr_ts(nr_tyden(nr_dnes())) else null end;
  return query
  with s as (
    select c.user_id, c.skore as h, c.misto, c.kdy, c.yr, c.pos from nr_celkem() c where p_rozsah not in ('den', 'tyden')
    union all
    select q.user_id, q.posun, q.misto, q.kdy, null::int, null::numeric from nr_poradi(a, now() + interval '1 second', p_rozsah = 'den') q where p_rozsah in ('den', 'tyden')),
  r as (select s.*, (row_number() over (order by s.h desc, s.kdy))::int as rn from s),
  me as (select r.rn from r where r.user_id = u)
  select r.misto, p.display_name, r.h, pr.lvl, left(pr.look, 300),
         case when pr.ramecek = any (array(select jsonb_array_elements_text(nr_kosm(r.user_id)->'ramecky'))) then pr.ramecek end,
         exists (select 1 from nr_vysledek v where v.user_id = r.user_id and v.druh = 'd' and v.obdobi = dy and v.misto = 1 and dy = nr_dnes() - 1),
         case when r.user_id = u then pr.titul end, r.user_id = u,
         case when r.yr is not null then nr_nejdal_txt(r.yr, r.pos) end, r.rn
  from r join profiles p on p.id = r.user_id left join nr_profil pr on pr.user_id = r.user_id
  where r.rn <= 10 or exists (select 1 from me where abs(me.rn - r.rn) <= 2)
  order by r.rn;
end $$;

-- základní informace pro hru: čas uzávěrek, čekající odměny, moje kosmetika a „nej“ ve statistikách
create or replace function public.nr_info() returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := nr_hrac();
begin
  perform nr_vanoce(u);   -- K58
  return jsonb_build_object('ted', now(), 'konec_dne', nr_ts(nr_dnes() + 1), 'konec_tydne', nr_ts(nr_tyden(nr_dnes()) + 7),
    'odmeny', (select count(*) from nr_odmena where user_id = u and vyzvednuto is null and druh in ('d', 'w')),
    -- K58: nevyzvednutý vánoční dárek (vyzvedne se přes nr_vyzvednout); null = není
    'vanoce', (select jsonb_build_object('id', id, 'darky', darky) from nr_odmena where user_id = u and druh = 'v26' and vyzvednuto is null),
    -- K72: nejstarší nevyzvednutá odměna za nahlášenou chybu (hra ukáže okno; další přijde po vyzvednutí)
    'chyba', (select jsonb_build_object('id', id, 'darky', darky, 'titul', veci->>'titul') from nr_odmena where user_id = u and druh like 'ch%' and vyzvednuto is null order by id limit 1),
    'kosm', nr_kosm(u), 'nej', nr_stat_poradi(u), 'odmeny_tyden', nr_c('odm_tyden'), 'odm_ucast', nr_c('odm_ucast'),
    'odm_den', nr_c('odm_den'), 'postup_v', nr_c('postup_v'), 'meritko', nr_c('meritko'),
    'rm_v', nr_rm_v(),   -- K82: verze pravidel Rudého měsíce; hra s jinou verzí lety neposílá a žebříček neukazuje
    'rm_mety', nr_rm_mety_stav(u),   -- K84: mety týdne a první let dne (prahy, co už mám)
    'spusteno', nr_c('spusteno') is not null,   -- po spuštění přestane zkušební verze (test/) na server sahat
    'ohlasy', true,   -- K34: server umí zpětnou vazbu (nr_ohlas_posli)
    'ramecek', (select ramecek from nr_profil where user_id = u), 'titul', (select titul from nr_profil where user_id = u),
    'celkem', (select misto from nr_celkem() where user_id = u),
    'rm_tyden', (select max(sc1) from nr_let where user_id = u and rezim = 'rm' and stav = 'ok' and t1 >= nr_ts(nr_tyden(nr_dnes())) and nr_rm_plati(pv, t1)));
end $$;

-- poslední uzavřený týden: konečné pořadí (10 nejlepších + hráč) a moje odměna
create or replace function public.nr_minuly_tyden() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := nr_hrac(); w date := (select max(obdobi) from nr_uzaverka where druh = 'w'); j jsonb; mm int;
begin
  if w is null then return null; end if;
  select misto into mm from nr_vysledek where druh = 'w' and obdobi = w and user_id = u;
  select jsonb_build_object('obdobi', w, 'do', w + 6, 'meritko', nr_c('meritko'),
    'hracu', (select count(*) from nr_vysledek where druh = 'w' and obdobi = w),
    'radky', (select coalesce(jsonb_agg(jsonb_build_object('misto', v.misto, 'jmeno', p.display_name, 'hodnota', v.posun, 'lvl', pr.lvl,
                'look', left(pr.look, 300), 'ja', v.user_id = u) order by v.misto), '[]')
              from nr_vysledek v join profiles p on p.id = v.user_id left join nr_profil pr on pr.user_id = v.user_id
              where v.druh = 'w' and v.obdobi = w and (v.misto <= 10 or abs(v.misto - coalesce(mm, -99)) <= 2)),
    'ja', (select jsonb_build_object('misto', misto, 'hodnota', posun) from nr_vysledek where druh = 'w' and obdobi = w and user_id = u),
    'odmena', (select jsonb_build_object('darky', darky, 'veci', veci, 'popis', popis, 'vyzvednuto', vyzvednuto is not null)
               from nr_odmena where user_id = u and druh = 'w' and obdobi = w)) into j;
  return j;
end $$;

-- ---------- PROFIL HRÁČE ----------
-- uloží vzhled, vybraný rámeček a titul (jen odemčené; null = nechat, '' = žádný), úroveň (nejvýš +5 za den) a počet medailí
create or replace function public.nr_profil_uloz(p_look text, p_ramecek text, p_titul text, p_lvl int, p_med int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); pr nr_profil; ks jsonb; lv int; dn numeric;
begin
  insert into nr_profil(user_id) values (u) on conflict do nothing;
  select * into pr from nr_profil where user_id = u for update;
  ks := nr_kosm(u);
  dn := greatest(0, extract(epoch from now() - coalesce(pr.lvl_at, now())) / 86400);
  lv := greatest(pr.lvl, least(coalesce(p_lvl, pr.lvl), pr.lvl + 5 + floor(5 * dn)::int, 999));
  update nr_profil set
    look = coalesce(left(p_look, 300), look),
    ramecek = case when p_ramecek is null then ramecek when p_ramecek = '' then null when ks->'ramecky' ? p_ramecek then p_ramecek else ramecek end,
    titul   = case when p_titul is null then titul when p_titul = '' then null when ks->'tituly' ? p_titul then p_titul else titul end,
    lvl = lv, lvl_at = case when lv > pr.lvl then now() else coalesce(lvl_at, now()) end,
    -- K53: jen vyplacené medaile (počet na kartě a titul Sběratel)
    med = greatest(0, least(coalesce(p_med, med), (select count(*) from nr_penize z, jsonb_object_keys(z.med) where z.user_id = u))), updated_at = now()
  where user_id = u;
  return jsonb_build_object('ok', true, 'lvl', lv, 'kosm', ks);
end $$;

-- karta jiného hráče: jen základ
create or replace function public.nr_karta(p_jmeno text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := nr_hrac(); v uuid; p profiles; pr nr_profil; c record; ks jsonb; n jsonb; rm_m int; rm_s int;
begin
  select * into p from profiles where (display_name = p_jmeno or login_slug = lower(p_jmeno)) and not blocked limit 1;
  if not found then return null; end if;
  v := p.id;
  select * into pr from nr_profil where user_id = v;
  select * into c from nr_celkem() where user_id = v;
  ks := nr_kosm(v);
  n := nr_stat_poradi(v);
  -- karta hráče: jeho místo a skóre v Rudém měsíci tento týden (jen když je měřítko Týdne 'rm')
  if coalesce(nr_c('meritko') #>> '{}', 'posun') = 'rm' then
    select q.misto, q.posun into rm_m, rm_s from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now() + interval '1 second', false) q where q.user_id = v;
  end if;
  return jsonb_build_object('jmeno', p.display_name, 'lvl', coalesce(pr.lvl, 1), 'serie', ks->'serie', 'rekord', c.skore,
    'nejdal', case when c.yr is not null then nr_nejdal_txt(c.yr, c.pos) end, 'yr', c.yr, 'pos', c.pos, 'misto', c.misto,
    'look', left(pr.look, 300),
    'ramecek', case when ks->'ramecky' ? pr.ramecek then pr.ramecek end,
    'titul', case when ks->'tituly' ? pr.titul then pr.titul end,
    'uspechy', jsonb_build_object('vyhry_tyden', ks->'vyhry_tyden', 'vyhry_den', ks->'vyhry_den', 'top3_tyden', ks->'top3_tyden',
                                  'nej_celkem', least(coalesce((ks->>'nej_celkem')::int, 99999), coalesce(c.misto, 99999))),
    'nej', n, 'ja', v = u, 'med', coalesce(pr.med, 0),
    'rm', case when rm_m is not null then jsonb_build_object('misto', rm_m, 'skore', rm_s) end);
end $$;

-- ---------- ZÁLOHA POSTUPU (víc zařízení) ----------
-- uloží celý postup; když je na serveru novější (víc letů), vrátí novejsi = true a neuloží
create or replace function public.nr_postup_uloz(p_data jsonb, p_v int, p_tot bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); cur nr_postup;
begin
  if coalesce(p_v, 0) < (nr_c('postup_v'))::int then return jsonb_build_object('ok', false, 'duvod', 'Aktualizuj hru.'); end if;
  if pg_column_size(p_data) >= 300000 then return jsonb_build_object('ok', false, 'duvod', 'Postup je moc velký.'); end if;
  select * into cur from nr_postup where user_id = u;
  if found and cur.tot > coalesce(p_tot, 0) then return jsonb_build_object('ok', false, 'novejsi', true, 'tot', cur.tot); end if;
  insert into nr_postup(user_id, data, v, tot) values (u, p_data, p_v, coalesce(p_tot, 0))
  on conflict (user_id) do update set data = excluded.data, v = excluded.v, tot = excluded.tot, at = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.nr_postup_nacti() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('data', data, 'v', v, 'tot', tot, 'at', at) from nr_postup
  where user_id = nr_hrac() and v >= (nr_c('postup_v'))::int $$;

-- hráč smaže vlastní postup v nové hře: zálohu postupu a platnost svých letů (zkušební verze: „Začít od nuly“ v nastavení)
create or replace function public.nr_postup_smaz() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); n int;
begin
  delete from nr_postup where user_id = u;
  delete from nr_penize where user_id = u;  -- K30: peněženka od nuly (deník pohybů zůstává kvůli kontrole)
  update nr_prevod set pos = null where user_id = u;  -- K92-ucet: i převzatý postup (řádek zůstává, převod podruhé nejde)
  update nr_let set stav = 'x', duvod = 'hráč začal od nuly' where user_id = u and stav in ('ok', 'k');
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'lety', n);
end $$;

-- ---------- ODMĚNY ----------
create or replace function public.nr_odmeny() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'druh', o.druh, 'obdobi', o.obdobi, 'darky', o.darky, 'veci', o.veci,
           'popis', o.popis, 'misto', v.misto, 'posun', v.posun,
           'hracu', (select count(*) from nr_vysledek q where q.druh = o.druh and q.obdobi = o.obdobi),
           'chybi', case when v.misto > 10 then (select q.posun - v.posun + 1 from nr_vysledek q where q.druh = o.druh and q.obdobi = o.obdobi and q.misto <= 10 order by q.misto desc limit 1) end,
           'podium', (select jsonb_agg(jsonb_build_object('misto', q.misto, 'jmeno', p.display_name, 'look', left(pr.look, 300), 'lvl', pr.lvl, 'ja', q.user_id = o.user_id) order by q.misto)
                      from nr_vysledek q join profiles p on p.id = q.user_id left join nr_profil pr on pr.user_id = q.user_id
                      where q.druh = o.druh and q.obdobi = o.obdobi and q.misto <= 3))
         order by o.druh = 'w' desc, o.obdobi desc), '[]')
  from nr_odmena o left join nr_vysledek v on v.user_id = o.user_id and v.druh = o.druh and v.obdobi = o.obdobi
  where o.user_id = nr_hrac() and o.vyzvednuto is null and o.druh in ('d', 'w') $$;   -- vánoční dárek (v26) jde přes nr_info

-- vyzvednutí: vrátí dárky a věci, podruhé nic
create or replace function public.nr_vyzvednout(p_id bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o nr_odmena;
begin
  update nr_odmena set vyzvednuto = now() where id = p_id and user_id = nr_hrac() and vyzvednuto is null returning * into o;
  if not found then return jsonb_build_object('ok', false, 'darky', 0); end if;
  -- K30: odměna rovnou do peněženky
  perform nr_pen_zapis(o.user_id, 'odmena', o.darky, o.darky, 'odm' || o.id, null, nr_dnes(), 0, jsonb_build_object('druh', o.druh, 'obdobi', o.obdobi));
  return jsonb_build_object('ok', true, 'darky', o.darky, 'veci', o.veci, 'pen', nr_pen_json(o.user_id));
end $$;

-- ---------- UZÁVĚRKA DNE A TÝDNE (plánovač každou hodinu + pojistka při prvním letu) ----------
create or replace function public.nr_uzaverka() returns text
language plpgsql security definer set search_path = public as $$
declare d date; w date; od date; n int := 0; r record; ot jsonb := nr_c('odm_tyden'); oc jsonb := nr_c('odm_den');
  uc int := (nr_c('odm_ucast'))::int; ud int := (nr_c('ucast_dni'))::int; dz int; veci jsonb; popis text;
begin
  if not pg_try_advisory_xact_lock(4848) then return 'Uzávěrka už běží.'; end if;
  od := (select min((t0 at time zone 'Europe/Prague')::date) from nr_let);
  if od is null then return 'Zatím žádné lety.'; end if;
  -- dny
  d := greatest(od, coalesce((select max(obdobi) + 1 from nr_uzaverka where druh = 'd'), od));
  while d < nr_dnes() loop
    for r in select * from nr_poradi(nr_ts(d), nr_ts(d + 1), true) loop
      insert into nr_vysledek values ('d', d, r.user_id, r.misto, r.posun) on conflict do nothing;
      if r.misto <= jsonb_array_length(oc) then
        insert into nr_odmena(user_id, druh, obdobi, darky, veci, popis)
        values (r.user_id, 'd', d, (oc->>(r.misto - 1))::int,
                case when r.misto = 1 then '{"korunka":true,"titul":"vitez_dne"}'::jsonb else '{}'::jsonb end,
                r.misto || '. místo dne') on conflict do nothing;
      end if;
    end loop;
    insert into nr_uzaverka(druh, obdobi) values ('d', d) on conflict do nothing;
    -- nejlepší místo v Celkem (pro Úspěchy mezi hráči)
    insert into nr_profil(user_id, nej_celkem) select user_id, misto from nr_celkem()
    on conflict (user_id) do update set nej_celkem = least(coalesce(nr_profil.nej_celkem, 99999), excluded.nej_celkem);
    d := d + 1; n := n + 1;
  end loop;
  -- týdny (pondělí 0:00)
  w := greatest(nr_tyden(od), coalesce((select max(obdobi) + 7 from nr_uzaverka where druh = 'w'), nr_tyden(od)));
  while w + 7 <= nr_dnes() loop
    for r in
      with p as (select * from nr_poradi(nr_ts(w), nr_ts(w + 7), false)),
      dn as (select l.user_id, count(distinct (l.t0 at time zone 'Europe/Prague')::date) as dni from nr_let l join profiles pf on pf.id = l.user_id
             where l.stav in ('ok', 'k') and not pf.blocked and l.t0 >= nr_ts(w) and l.t0 < nr_ts(w + 7) group by l.user_id)
      select coalesce(p.user_id, dn.user_id) as user_id, p.misto, p.posun, coalesce(dn.dni, 0) as dni
      from p full join dn on dn.user_id = p.user_id
    loop
      if r.misto is not null then insert into nr_vysledek values ('w', w, r.user_id, r.misto, r.posun) on conflict do nothing; end if;
      dz := case when r.misto is not null and r.misto <= jsonb_array_length(ot) then (ot->>(r.misto - 1))::int else 0 end;
      popis := case when dz > 0 then r.misto || '. místo týdne' else '' end;
      if r.dni >= ud then dz := dz + uc; popis := popis || case when popis <> '' then ' + ' else '' end || ud || ' dny hraní'; end if;
      veci := case r.misto when 1 then '{"stopa":"korunky","ramecek":"venec_zlaty","titul":"vitez_tydne"}'::jsonb
                           when 2 then '{"ramecek":"venec_stribrny"}'::jsonb when 3 then '{"ramecek":"venec_bronzovy"}'::jsonb else '{}'::jsonb end;
      if dz > 0 or veci <> '{}'::jsonb then
        insert into nr_odmena(user_id, druh, obdobi, darky, veci, popis) values (r.user_id, 'w', w, dz, veci, popis) on conflict do nothing;
      end if;
    end loop;
    insert into nr_uzaverka(druh, obdobi) values ('w', w) on conflict do nothing;
    w := w + 7; n := n + 1;
  end loop;
  return 'Uzavřeno období: ' || n;
end $$;

-- ---------- ZÁLOHA nových dat (každou noc) ----------
create or replace function public.nr_zaloha(p_poznamka text default null) returns text
language plpgsql security definer set search_path = public as $$
begin
  insert into nr_zalohy(poznamka, data) select p_poznamka, jsonb_build_object(
    'profil', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from nr_profil x),
    'postup', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from nr_postup x),
    'stat',   (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from nr_stat x),
    'odmena', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from nr_odmena x),
    'ohlas',  (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from nr_ohlas x),
    -- K52: peněženky, jména účtů a nejlepší let každého hráče (z nich jde obnovit konto i žebříček Celkem)
    'penize', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from nr_penize x),
    'hraci',  (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'jmeno', x.display_name, 'slug', x.login_slug)), '[]') from profiles x),
    'nej',    (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from nr_celkem() x));
  -- noční zálohy 14 dní (dřív 30): databáze má v bezplatném tarifu jen 500 MB
  delete from nr_zalohy where poznamka is null and at < now() - interval '14 days';
  delete from nr_let where t1 < now() - interval '400 days';
  return 'Záloha nových dat uložena.';
end $$;

-- =====================================================================
-- FUNKCE PRO UČITELE (stránka test/ucitel.html; fungují jen pro účet s rolí teacher)
-- =====================================================================
-- K77: statistiky pro učitele počítají jen hru po spuštění. Účty založené dřív (hodiny 15.–16. 12.), které od spuštění neletěly, se nepočítají;
-- vrátí se samy prvním letem. Lety před spuštěním se nepočítají nikomu.
create or replace function public.nr_od() returns timestamptz language sql stable set search_path = public as
$$ select coalesce((select (v #>> '{}')::timestamptz from nr_cfg where k = 'spusteno'), '-infinity'::timestamptz) $$;
create or replace function public.nr_pocitany(p_uid uuid) returns boolean language sql stable set search_path = public as
$$ select exists (select 1 from profiles p where p.id = p_uid and p.role <> 'teacher'
     and (p.created_at >= nr_od() or exists (select 1 from nr_let l where l.user_id = p.id and l.t0 >= nr_od()))) $$;

create or replace function public.nr_u_prehled() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare j jsonb;
begin
  perform nr_u();
  with d as (select distinct user_id, (t0 at time zone 'Europe/Prague')::date as d from nr_let where stav in ('ok', 'k') and t0 >= nr_od()),
       f as (select user_id, min(d) as d0 from d group by user_id)
  select jsonb_build_object(
    'hracu', (select count(*) from profiles where nr_pocitany(id)),
    'dnes', (select count(distinct user_id) from d where d.d = nr_dnes()),
    'tyden', (select count(distinct user_id) from d where d.d >= nr_tyden(nr_dnes())),
    'navrat_den', (select round(100.0 * count(*) filter (where exists (select 1 from d x where x.user_id = f.user_id and x.d = f.d0 + 1)) / nullif(count(*), 0))
                   from f where f.d0 < nr_dnes() - 1),
    'navrat_tyden', (select round(100.0 * count(*) filter (where exists (select 1 from d x where x.user_id = f.user_id and x.d >= f.d0 + 7)) / nullif(count(*), 0))
                   from f where f.d0 < nr_dnes() - 7),
    'karantena', (select count(*) from nr_let where stav = 'k'),
    'registrace', coalesce((select val from gy_settings where key = 'registrace'), 'ano'),
    'zaloha', (select max(at) from nr_zalohy),
    'uzaverka', nr_ts(nr_tyden(nr_dnes()) + 7)) into j;
  return j;
end $$;

create or replace function public.nr_u_karantena()
returns table(id bigint, jmeno text, kdy timestamptz, duvod text, skore int, kde text, delka numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  perform nr_u();
  return query select l.id, p.display_name, l.t1, l.duvod, l.sc1, nr_nejdal_txt(l.yr, l.p1), l.dur
  from nr_let l join profiles p on p.id = l.user_id where l.stav = 'k' order by l.t1 desc limit 200;
end $$;

-- akce: 'schvalit' | 'smazat' | 'blokovat'
create or replace function public.nr_u_rozhodni(p_id bigint, p_akce text) returns text
language plpgsql security definer set search_path = public as $$
declare l nr_let;
begin
  perform nr_u();
  select * into l from nr_let where id = p_id for update;
  if not found then return 'Let neexistuje.'; end if;
  if p_akce = 'schvalit' then
    if l.stav = 'k' then
      update nr_let set stav = 'ok', rozhodl = now() where id = p_id;
      perform nr_stat_pridej(l.user_id, l.p1 - l.p0, l.sum);
      if l.rezim = 'rm' then perform nr_rm_bonus(l.user_id, p_id); end if;   -- K84: mety a první let dne až po schválení
    end if;
    return 'Schváleno.';
  elsif p_akce = 'smazat' then
    update nr_let set stav = 'x', duvod = coalesce(duvod, '') || ' (smazal učitel)', rozhodl = now() where id = p_id;
    return 'Let smazán.';
  elsif p_akce = 'blokovat' then
    update nr_let set stav = 'x', duvod = coalesce(duvod, '') || ' (zablokován)', rozhodl = now() where user_id = l.user_id and stav = 'k';
    update profiles set blocked = true where id = l.user_id;
    return 'Hráč zablokován.';
  end if;
  return 'Neznámá akce.';
end $$;

-- kde lety končí (rok 1, podle úseků 1.1–4.3) za posledních p_dni dní
create or replace function public.nr_u_konce(p_dni int default 7) returns table(usek int, letu bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  perform nr_u();
  return query select g.u, count(l.id) from generate_series(0, 11) g(u)
    left join nr_let l on l.yr = 1 and l.rezim = 'k' and l.stav in ('ok', 'k') and l.p1 < 480 and floor(l.p1 / 40) = g.u and l.t1 > now() - make_interval(days => p_dni)
    group by g.u order by g.u;
end $$;

create or replace function public.nr_u_vysledky(p_druh text default 'w', p_obdobi date default null)
returns table(obdobi date, misto int, jmeno text, posun int, darky int, popis text, vyzvednuto boolean)
language plpgsql stable security definer set search_path = public as $$
declare o date := coalesce(p_obdobi, (select max(u.obdobi) from nr_uzaverka u where u.druh = p_druh));
begin
  perform nr_u();
  return query select o, v.misto, p.display_name, v.posun, od.darky, od.popis, od.vyzvednuto is not null
  from nr_vysledek v join profiles p on p.id = v.user_id
  left join nr_odmena od on od.user_id = v.user_id and od.druh = v.druh and od.obdobi = v.obdobi
  where v.druh = p_druh and v.obdobi = o order by v.misto limit 50;
end $$;

-- účty: nové nahoře, s upozorněním na možný dvojí účet (podobné jméno, založené ve stejný den)
create or replace function public.nr_u_ucty()
returns table(jmeno text, zalozen timestamptz, letu bigint, posledni timestamptz, nejdal text, blokovany boolean, dvoji text)
language plpgsql stable security definer set search_path = public as $$
begin
  perform nr_u();
  return query
  select p.display_name, p.created_at, count(l.id), max(l.t0),
         (select nr_nejdal_txt(m.yr, m.pos) from nr_max(p.id) m), p.blocked,
         (select q.display_name from profiles q where q.id <> p.id and q.role <> 'teacher' and
            (left(q.login_slug, 4) = left(p.login_slug, 4) and abs(length(q.login_slug) - length(p.login_slug)) <= 2)
            and q.created_at::date = p.created_at::date limit 1)
  from profiles p left join nr_let l on l.user_id = p.id
  where p.role <> 'teacher' group by p.id order by p.created_at desc limit 500;
end $$;

create or replace function public.nr_u_hrac(p_jmeno text)
returns table(kdy timestamptz, stav text, duvod text, start text, konec text, skore int, delka numeric, souhrn jsonb)
language plpgsql stable security definer set search_path = public as $$
begin
  perform nr_u();
  return query select l.t0, l.stav, l.duvod,
    case when l.rezim = 'rm' then 'Rudý měsíc' else nr_nejdal_txt(l.yr, l.p0) end,
    case when l.rezim = 'rm' then 'Rudý měsíc · kolo ' || (floor(coalesce(l.p1, 0) / (case when l.pv >= 2 then 120 else 480 end)) + 1) else nr_nejdal_txt(l.yr, l.p1) end,
    l.sc1, l.dur, l.sum
  from nr_let l join profiles p on p.id = l.user_id where p.display_name = p_jmeno or p.login_slug = lower(p_jmeno)
  order by l.t0 desc limit 30;
end $$;

-- přihlášení: existuje účet s touhle přezdívkou? (stránka pak napíše „Tuhle přezdívku neznám.“ nebo „Špatné heslo.“)
-- Smí volat i nepřihlášený. Neprozrazuje nic navíc: přezdívky jsou vidět v žebříčku.
create or replace function public.nr_ucet_je(p_jmeno text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from auth.users where email =
    regexp_replace(translate(lower(trim(coalesce(p_jmeno, ''))), 'áäčďéěëíňóöřšťúůüýž', 'aacdeeeinoorstuuuyz'), '[^a-z0-9]', '', 'g') || '@hrac.gymnasion.app');
$$;

-- nové heslo hráče (stejný postup jako reset_hesla v SQL Editoru)
create or replace function public.nr_u_heslo(p_jmeno text, p_heslo text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare v_slug text := regexp_replace(translate(lower(trim(p_jmeno)), 'áäčďéěëíňóöřšťúůüýž', 'aacdeeeinoorstuuuyz'), '[^a-z0-9]', '', 'g'); n int;
begin
  perform nr_u();
  if char_length(coalesce(p_heslo, '')) < 6 then return 'Heslo má mít aspoň 6 znaků.'; end if;  -- stejně jako při registraci
  update auth.users set encrypted_password = extensions.crypt('gy:' || p_heslo || ':' || v_slug, extensions.gen_salt('bf')), updated_at = now()
   where email = v_slug || '@hrac.gymnasion.app';
  get diagnostics n = row_count;
  if n = 0 then return 'Hráč neexistuje.'; end if;
  -- K52: odhlásit všechna zařízení (kdo se do účtu dostal cizím heslem, do hodiny v něm skončí)
  begin
    delete from auth.sessions where user_id = (select id from auth.users where email = v_slug || '@hrac.gymnasion.app');
  exception when undefined_table or insufficient_privilege then null;
  end;
  return 'Hotovo. Nové heslo hráče ' || p_jmeno || ': ' || p_heslo;
end $$;

create or replace function public.nr_u_blokovat(p_jmeno text, p_ano boolean default true) returns text
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform nr_u();
  update profiles set blocked = p_ano where (display_name = p_jmeno or login_slug = lower(p_jmeno)) and role <> 'teacher';
  get diagnostics n = row_count;
  return case when n = 0 then 'Hráč neexistuje.' when p_ano then 'Zablokován.' else 'Odblokován.' end;
end $$;

-- smaže hráči skóre v nové hře (všechny jeho lety přestanou platit), postup a dárky v zařízení zůstanou
create or replace function public.nr_u_smazat_skore(p_jmeno text) returns text
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform nr_u();
  update nr_let l set stav = 'x', duvod = 'skóre smazal učitel' from profiles p
   where p.id = l.user_id and (p.display_name = p_jmeno or p.login_slug = lower(p_jmeno)) and l.stav in ('ok', 'k');
  get diagnostics n = row_count;
  -- K52: i součty pro „nej“ ve statistikách (jinak by podvodník zůstal na kartě mezi nejlepšími)
  delete from nr_stat s using profiles p where p.id = s.user_id and (p.display_name = p_jmeno or p.login_slug = lower(p_jmeno));
  return 'Smazáno letů: ' || n;
end $$;

create or replace function public.nr_u_registrace(p_zapnuto boolean) returns text
language plpgsql security definer set search_path = public as $$
begin
  perform nr_u();
  insert into gy_settings(key, val) values ('registrace', case when p_zapnuto then 'ano' else 'ne' end)
  on conflict (key) do update set val = excluded.val;
  return case when p_zapnuto then 'Registrace zapnutá.' else 'Registrace vypnutá.' end;
end $$;

create or replace function public.nr_u_zaloha() returns text
language plpgsql security definer set search_path = public as $$
begin perform nr_u(); return nr_zaloha('ručně ze stránky učitele'); end $$;

create or replace function public.nr_u_sin_slavy() returns table(misto int, jmeno text, skore int, nejdal text)
language plpgsql stable security definer set search_path = public as $$
begin perform nr_u(); return query select * from nr_sin_slavy order by 1; end $$;

-- =====================================================================
-- K30 (21. 12.): PENĚŽENKA – dárky, nákupy a vylepšení drží server. Hra ukazuje hned, server ověří a jeho stav vyhrává.
-- Zdroje: let (strop podle délky letu), let bez připojení (denní strop), úroveň (částka z ceníku, nejvýš pen_lvl_den za den),
-- denní dárek (1× za den, den série podle letů na serveru), medaile (každý stupeň 1×), odměny týdne a dne (nr_vyzvednout),
-- kolekce (při nákupu kosmetiky). Útrata jen přes nr_pen_kup podle ceníku nr_pen_cenik (stejný jako ve hře – test29.js).
-- =====================================================================
-- ceník: přepsaný z test/hra.html (penCenik); test/nastroje/test29.js hlídá, že se shoduje
-- K92 (27. 12.): kos + rocket:draci a rocket:delo; barvy = barvy pohonů ("rocket:<pohon>:<barva>": cena), kupují se druhem 'barva'
-- K96 (27. 12.): legendární Rytíř 65 000, Pirát 60 000, jejich pohony 45 000; mytické kusy 150 000 až 250 000 (kv 3)
-- K92 (27. 12.): jedna medaile za každý rok – home = rok 1, yr1…yr5 = roky 2, 3, 4, 5 a 7 (stará id, vyšší odměny), yr6 = rok 6 (nová);
-- výzvy na jedno splnění vvzd…vdec. p1 až p3 (konce pasáží roku 1) hra už nenabízí, v ceníku zůstávají pro dřív splněné a starší hru.
create or replace function public.nr_pen_cenik() returns jsonb language sql immutable as
$c$ select '{"up":{"mag":[150,400,1000,2400,5000],"x2":[150,400,1000,2400,5000],"sled":[180,450,1100,2600,5400],"gval":[200,500,1200,2800,5800],"met":[200,500,1200,2800,5800]},"one":{"head":80,"sh":[120,500]},"rev":[150,450,1350],"gad":{"bag2":4000,"cap":5000,"glove":5000,"star":6000,"coat":6000,"bell":8000,"bomb":10000},"kos":{"char:santaB":1500,"char:santaG":1500,"char:peng":9000,"char:robot":12000,"char:astro":30000,"char:ninja":36000,"char:elf":5000,"char:snow":8000,"char:mumie":15000,"char:ghost":24000,"char:medved":9000,"char:sob2":8000,"char:cert":24000,"char:pernik2":5000,"char:rytir":65000,"char:pirat":60000,"char:ledkral":180000,"char:fenix":200000,"char:hvezd":150000,"rocket:jet":1500,"rocket:prop":1500,"rocket:twin":8000,"rocket:wing":8000,"rocket:star":24000,"rocket:hul":8000,"rocket:draci":45000,"rocket:delo":45000,"rocket:boure":150000,"rocket:ohnkr":150000,"rocket:mlhov":100000,"trail:snow":1500,"trail:conf":1500,"trail:stars":8000,"trail:gifts":8000,"trail:aur":24000,"trail:cukr":8000,"trail:silv":24000},"barvy":{"rocket:rk:modra":1000,"rocket:rk:zelena":1000,"rocket:rk:fialova":1500,"rocket:rk:ruzova":1500,"rocket:rk:cerna":2500,"rocket:jet:ledova":1000,"rocket:jet:tyrkys":1000,"rocket:jet:oranz":1000,"rocket:jet:cerna":2500,"rocket:prop:ledova":1000,"rocket:prop:zelena":1000,"rocket:prop:zlata":2000,"rocket:twin:ledova":1000,"rocket:twin:fialova":1500,"rocket:twin:zlata":2000,"rocket:twin:cerna":2500,"rocket:wing:ledova":1000,"rocket:wing:zelena":1000,"rocket:wing:ruzova":1500,"rocket:wing:zlata":2000,"rocket:star:ledova":1000,"rocket:star:tyrkys":1000,"rocket:star:fialova":1500,"rocket:star:zlata":2000,"rocket:hul:zelena":1000,"rocket:hul:ruzova":1500,"rocket:draci:zelena":1000,"rocket:draci:ledova":1000,"rocket:draci:fialova":1500,"rocket:draci:cerna":2500,"rocket:delo:cervena":1000,"rocket:delo:tyrkys":1000,"rocket:delo:zlata":2000},"lim":{"char:elf":"2027-01-15","char:snow":"2027-01-15","char:sob2":"2027-01-15","char:pernik2":"2027-01-15","rocket:hul":"2027-01-15","trail:cukr":"2027-01-15"},"denni":[150,200,300,400,500,700,1500],"lvl":{"z":100,"k":50,"max":1000},"col":{"z":200,"k":150,"po":3,"ach":6},"cil":{"kap":250,"domov":1000,"rok":1500},"med":{"p1":200,"p2":400,"p3":600,"home":3000,"yr1":5000,"yr2":8000,"yr3":12000,"yr4":16000,"yr6":20000,"yr5":25000,"vvzd":1500,"vtes":2000,"vkom":2000,"vrm":2500,"vbez":3000,"vukl":3000,"vhol":4000,"vdec":6000,"lv1":300,"lv2":1000,"lv3":3000,"lv4":5000,"lv5":10000,"dm1":200,"dm2":600,"dm3":1500,"dm4":3000,"dm5":7000,"st1":200,"st2":600,"st3":1500,"st4":3000,"st5":7000,"gt1":150,"gt2":800,"gt3":3000,"gt4":6000,"gt5":13000,"ch1":150,"ch2":800,"ch3":3000,"ch4":4500,"ch5":9000,"nr1":150,"nr2":800,"nr3":3000,"nr4":4500,"nr5":9000,"rw1":150,"rw2":800,"rw3":3000,"rw4":4500,"rw5":9000,"g11":150,"g12":500,"g13":2000,"g14":4000,"g15":8000,"fl1":100,"fl2":500,"fl3":2000,"fl4":4000,"fl5":8000}}'::jsonb $c$;

-- řádek peněženky (založí prázdný)
create or replace function public.nr_pen_radek(p_uid uuid) returns nr_penize
language plpgsql security definer set search_path = public as $$
declare p nr_penize;
begin
  insert into nr_penize(user_id) values (p_uid) on conflict do nothing;
  select * into p from nr_penize where user_id = p_uid for update;
  return p;
end $$;

-- ms = kolik stupňů medailí ceník zná (K46: 5); podle toho hra nabídne vyzvednutí 4. a 5. stupně
-- kv = verze ceníku (K92: 2 = zná barvy pohonů a pohony draci a delo); hra bez ní nové věci ukáže jako „Brzy“
-- mv = verze ceníku medailí (K92: 2 = medaile za roky s novými odměnami + výzvy); hra je bez mv >= 2 nenabídne k vyzvednutí
create or replace function public.nr_pen_json(p_uid uuid) returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object('d', darky, 'own', own, 'gad', gad, 'up', up, 'one', one, 'col', col, 'ms', 5, 'kv', 3, 'mv', 2,
    'med', (select coalesce(jsonb_agg(k), '[]') from jsonb_object_keys(med) k))   -- K53: vyplacené stupně medailí
  from nr_penize where user_id = p_uid $$;

-- připsání / útrata + zápis do deníku (konto nikdy pod nulu); vrací skutečnou změnu
create or replace function public.nr_pen_zapis(p_uid uuid, p_druh text, p_castka int, p_chtel int, p_cid text, p_let bigint,
  p_den date, p_zaklad int, p_info jsonb default null) returns int
language plpgsql security definer set search_path = public as $$
declare p nr_penize := nr_pen_radek(p_uid); c int := greatest(coalesce(p_castka, 0), -p.darky::int);
begin
  update nr_penize set darky = darky + c, at = now() where user_id = p_uid;
  insert into nr_pen_pohyb(user_id, druh, castka, chtel, zaklad, cid, let_id, den, info)
  values (p_uid, p_druh, c, p_chtel, coalesce(p_zaklad, 0), p_cid, p_let, p_den, p_info);
  return c;
end $$;

-- nejvyšší odměna za dokončené kapitoly a konec roku, kterou let z p0 do p1 mohl dát (každá překročená hranice kapitoly
-- nejvýš 1 000, konec roku navíc 2 500 – štědře nad hru: kapitola 250 × číslo, domov 1 000, rok 1 500)
create or replace function public.nr_pen_cil(p_yr int, p_rezim text, p0 numeric, p1 numeric) returns int
language sql immutable as $$
  select case when p1 is null or p1 <= p0 then 0 else
    1000 * greatest(0, floor(p1 / 120) - floor(p0 / 120))::int + 2500 * greatest(0, floor(p1 / 480) - floor(p0 / 480))::int end $$;

-- úrovně: zaplatí úrovně, které hra v tomto letu získala (lv − ups + 1 … lv), nejvýš pen_lvl_den za den, každou jednou
create or replace function public.nr_pen_lvl(p_uid uuid, p_lv int, p_ups int) returns int
language plpgsql security definer set search_path = public as $$
declare p nr_penize := nr_pen_radek(p_uid); c jsonb := nr_pen_cenik()->'lvl'; n int; a int; b int; s int := 0; lv int; ups int;
begin
  lv := least(greatest(coalesce(p_lv, 1), 1), 999); ups := least(greatest(coalesce(p_ups, 0), 0), 2);
  n := case when p.lvl_den = nr_dnes() then p.lvl_n else 0 end;
  a := greatest(p.lvl, lv - ups) + 1;
  b := least(lv, a - 1 + greatest(0, (nr_c('pen_lvl_den'))::int - n));
  if b < a then return 0; end if;
  for i in a..b loop s := s + least((c->>'max')::int, (c->>'z')::int + (c->>'k')::int * (i - 1)); end loop;
  update nr_penize set lvl = b, lvl_den = nr_dnes(), lvl_n = n + (b - a + 1) where user_id = p_uid;
  return s;
end $$;

-- dárky z jednoho letu. p_dur = délka letu (online: čas serveru a postup ve hře, menší z nich; offline: co hlásí hra,
-- nejvýš pen_off_dur), p_cil = nejvyšší odměna za kapitoly (online podle pozic, offline pen_cil_off), p_off = denní strop.
-- ear = {g: dárky z letu, gold: zlaté dárky, cil: konec kapitoly/roku, lv: úroveň po letu, ups: nových úrovní, rev: druhých šancí}
create or replace function public.nr_pen_let(p_uid uuid, p_cid text, p_let bigint, p_ear jsonb, p_dur numeric, p_cil int,
  p_off boolean, p_den date, p_rm boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g numeric; cap numeric; gl int; ci int; lvg int; rv int := 0; nrev int; zb int; base int; cr int; chtel int;
  cen jsonb := nr_pen_cenik(); e jsonb := coalesce(p_ear, '{}'); strop int := (nr_c('pen_off_den'))::int;
begin
  perform nr_pen_radek(p_uid);
  if (p_cid is not null and exists (select 1 from nr_pen_pohyb where user_id = p_uid and cid = p_cid))
     or (p_let is not null and exists (select 1 from nr_pen_pohyb where user_id = p_uid and let_id = p_let)) then
    return jsonb_build_object('dup', true, 'pripsano', 0, 'odmitnuto', 0, 'pen', nr_pen_json(p_uid));
  end if;
  g := greatest(0, coalesce((e->>'g')::numeric, 0)) + greatest(0, coalesce((e->>'gold')::numeric, 0));
  -- K52: rezerva pen_let_k naběhne až za 10 s letu (dřív dal i let dlouhý 0 s 200 dárků, každé 2 s znovu)
  cap := ((nr_c('pen_let_s'))::numeric + (nr_c('pen_let_k'))::numeric / 10) * least(10, greatest(0, coalesce(p_dur, 0)))
         + (nr_c('pen_let_s'))::numeric * greatest(0, coalesce(p_dur, 0) - 10);
  gl := least(g, cap)::int;
  ci := least(greatest(0, coalesce((e->>'cil')::int, 0)), greatest(0, coalesce(p_cil, 0)));
  if p_off then
    zb := strop - coalesce((select sum(zaklad) from nr_pen_pohyb where user_id = p_uid and druh = 'off' and den = p_den), 0);
    base := least(gl + ci, greatest(0, zb));
  else
    base := gl + ci;
  end if;
  lvg := nr_pen_lvl(p_uid, (e->>'lv')::int, (e->>'ups')::int);
  nrev := least(greatest(coalesce((e->>'rev')::int, 0), 0), 10);
  for i in 0..nrev - 1 loop rv := rv + (cen->'rev'->>least(i, jsonb_array_length(cen->'rev') - 1))::int; end loop;
  chtel := (g + greatest(0, coalesce((e->>'cil')::int, 0)) + greatest(0, coalesce((e->>'lvl')::int, 0)) - rv)::int;
  cr := nr_pen_zapis(p_uid, case when p_off then 'off' else 'let' end, base + lvg - rv, chtel, p_cid, p_let, p_den, base,
                     jsonb_build_object('g', g, 'cap', round(cap), 'cil', ci, 'lvl', lvg, 'rev', rv, 'dur', p_dur));
  if not p_rm then update nr_penize set one = '{}' where user_id = p_uid and one <> '{}'; end if;
  return jsonb_build_object('pripsano', cr, 'odmitnuto', greatest(0, (g + greatest(0, coalesce((e->>'cil')::int, 0)))::int - base),
    'off', p_off, 'strop', case when p_off then strop end, 'pen', nr_pen_json(p_uid));
end $$;

-- stav peněženky (hra ho načte po spuštění; přebije konto v zařízení)
create or replace function public.nr_pen_stav() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac();
begin
  perform nr_pen_radek(u);
  return jsonb_build_object('ok', true, 'pen', nr_pen_json(u));
end $$;

-- let bez připojení (nebo let, jehož konec se k serveru nedostal): p_e = {cid, let, den, dur, rm, ear}, od K53 i sum, yr, p0, p1
create or replace function public.nr_pen_let_off(p_e jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); lid bigint; dn date; dur numeric; r jsonb;
begin
  lid := (p_e->>'let')::bigint;
  if lid is not null and not exists (select 1 from nr_let where id = lid and user_id = u) then lid := null; end if;
  if lid is not null then update nr_let set stav = 'opusten' where id = lid and stav = 'run'; end if;
  dn := coalesce((p_e->>'den')::date, nr_dnes());
  if dn > nr_dnes() or dn < nr_dnes() - 6 then dn := nr_dnes(); end if;
  -- K52: den před založením účtu nebo před spuštěním nové verze neplatí (jinak by šlo hned první den vybrat strop za 7 dní)
  dn := greatest(dn, (select (created_at at time zone 'Europe/Prague')::date from profiles where id = u),
                 ((nr_c('spusteno') #>> '{}')::timestamptz at time zone 'Europe/Prague')::date);
  dur := least(greatest(coalesce((p_e->>'dur')::numeric, 0), 0), (nr_c('pen_off_dur'))::numeric);
  r := nr_pen_let(u, left(p_e->>'cid', 40), lid, p_e->'ear', dur, (nr_c('pen_cil_off'))::int, true, dn, coalesce((p_e->>'rm')::boolean, false));
  if not coalesce((r->>'dup')::boolean, false) then perform nr_stat_off(u, dur, dn, p_e); end if;   -- K53: let se počítá do medailí
  return jsonb_build_object('ok', true) || r;
exception when invalid_text_representation or datetime_field_overflow or numeric_value_out_of_range then
  return jsonb_build_object('ok', false, 'duvod', 'Neplatný let.', 'pripsano', 0, 'pen', nr_pen_json(u));
end $$;

-- denní dárek: jednou za den; den cyklu = menší z dne podle hry a dne podle série letů na serveru
create or replace function public.nr_pen_denni(p_d int, p_den date default null, p_cid text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); p nr_penize := nr_pen_radek(u); dn date := coalesce(p_den, nr_dnes()); s int; dd int; d int; amt int;
begin
  p_cid := left(p_cid, 40);
  if dn > nr_dnes() or dn < nr_dnes() - 1 then dn := nr_dnes(); end if;
  if p_cid is not null and exists (select 1 from nr_pen_pohyb where user_id = u and cid = p_cid) then
    return jsonb_build_object('ok', true, 'dup', true, 'pripsano', 0, 'pen', nr_pen_json(u));
  end if;
  if p.denni is not null and p.denni >= dn then
    return jsonb_build_object('ok', false, 'duvod', 'Denní dárek už je vyzvednutý.', 'pripsano', 0, 'pen', nr_pen_json(u));
  end if;
  select ted into s from nr_serie(u);
  dd := case when exists (select 1 from nr_let where user_id = u and stav in ('ok', 'k') and (t0 at time zone 'Europe/Prague')::date = nr_dnes())
             then greatest(s, 1) when s > 0 then s + 1 else 1 end;
  d := least(greatest(coalesce(p_d, 1), 1), ((dd - 1) % 7) + 1);
  amt := (nr_pen_cenik()->'denni'->>(d - 1))::int;
  update nr_penize set denni = dn where user_id = u;
  perform nr_pen_zapis(u, 'denni', amt, amt, p_cid, null, dn, 0, jsonb_build_object('d', d, 'hra', p_d));
  return jsonb_build_object('ok', true, 'pripsano', amt, 'den', d, 'pen', nr_pen_json(u));
end $$;

-- ---------- K53: OVĚŘENÍ MEDAILÍ ----------
-- Prahy stupňů = MEDS ve hře (test29.js C3 hlídá shodu; po změně ve hře přepsat i tady). hv = hvězdy na úrovně: z + k za úroveň,
-- nejvýš max; let = nejvíc hvězd z misí za let (1 + 2 + 3), dm = hvězdy za misi dne.
-- K92: yr = roky 2, 3, 4, 5, 7 a 6 (v tomto pořadí: yr1…yr5 jsou stará id, yr6 přibyl). Výzvy (v…) mají práh 1; co o nich server ví,
-- je v nr_med_ma (V92N ve hře: 60 s bez země, 6 těsných průletů v úseku, 8 komínů za sebou, 20 dárků v úseku, 120 s Rudého měsíce).
create or replace function public.nr_med_prahy() returns jsonb language sql immutable as
$p$ select '{"p1":[1],"p2":[1],"p3":[1],"home":[1],"yr":[2,3,4,5,7,6],"vvzd":[1],"vtes":[1],"vkom":[1],"vrm":[1],"vbez":[1],"vukl":[1],"vhol":[1],"vdec":[1],"lv":[5,10,20,50,120],"dm":[3,7,15,30,75],"st":[3,7,14,30,60],"gt":[4000,15000,50000,180000,600000],"ch":[100,350,1000,3500,12000],"nr":[100,400,1200,4000,12000],"rw":[150,600,2000,7000,25000],"g1":[400,800,1400,2000,2600],"fl":[50,200,700,2200,7000],"hv":{"z":20,"k":5,"max":80,"let":6,"dm":5}}'::jsonb $p$;

-- kam hráč doletěl v klasické hře: (rok − 1) × 480 + sekundy v roce; lety v pořádku + lety bez připojení (nr_stat.off)
create or replace function public.nr_med_dal(p_uid uuid) returns numeric
language sql stable security definer set search_path = public as $$
  select greatest(0, (select max((l.yr - 1) * 480 + l.p1) from nr_let l where l.user_id = p_uid and l.rezim = 'k' and l.stav = 'ok'),
                     (select (x.off->>'dal')::numeric from nr_stat x where x.user_id = p_uid)) $$;

-- co server o hráči ví, ve stejných jednotkách jako prahy medailí
create or replace function public.nr_med_ma(p_uid uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare s jsonb; o jsonb; dal numeric := nr_med_dal(p_uid); dny int; ser int; hv jsonb := nr_med_prahy()->'hv'; h numeric; lv int := 1; c int;
begin
  select x.s, x.off into s, o from nr_stat x where x.user_id = p_uid;
  s := coalesce(s, '{}'); o := coalesce(o, '{}');
  -- dny, kdy hráč letěl (server viděl let nebo dostal let bez připojení), a nejdelší série (pauza nejvýš 2 dny jako ve hře)
  with d as (select (t0 at time zone 'Europe/Prague')::date as d from nr_let where user_id = p_uid and stav in ('ok', 'k')
             union select den from nr_pen_pohyb where user_id = p_uid and druh in ('let', 'off') and den is not null),
  z as (select d, case when d - lag(d) over (order by d) > 2 then 1 else 0 end as zl from d),
  g as (select d, sum(zl) over (order by d) as g from z), q as (select count(*)::int as n from g group by g)
  select coalesce(sum(n), 0), coalesce(max(n), 0) into dny, ser from q;
  dny := dny + coalesce((o->>'dm')::int, 0); ser := greatest(ser, coalesce((o->>'st')::int, 0));
  -- nejvyšší úroveň, na kterou mohly stačit hvězdy: všechny tři mise v každém letu a mise dne každý den
  h := (hv->>'let')::int * (coalesce((s->>'fl')::numeric, 0) + coalesce((o->>'fl')::numeric, 0)) / (1 - (nr_c('med_rez'))::numeric) + (hv->>'dm')::int * dny;
  loop
    c := least((hv->>'max')::int, (hv->>'z')::int + (hv->>'k')::int * (lv - 1));
    exit when h < c or lv >= 999;
    h := h - c; lv := lv + 1;
  end loop;
  return jsonb_build_object('p1', (dal >= 120)::int, 'p2', (dal >= 240)::int, 'p3', (dal >= 360)::int, 'home', (dal >= 480)::int,
    'yr', floor(dal / 480), 'lv', lv, 'dm', dny, 'st', ser,
    'gt', coalesce((s->>'g')::numeric, 0) + coalesce((o->>'g')::numeric, 0), 'ch', coalesce((s->>'del')::numeric, 0) + coalesce((o->>'del')::numeric, 0),
    'nr', coalesce((s->>'near')::numeric, 0) + coalesce((o->>'near')::numeric, 0), 'rw', coalesce((s->>'row')::numeric, 0) + coalesce((o->>'row')::numeric, 0),
    'g1', greatest(coalesce((s->>'gMx')::numeric, 0), coalesce((o->>'gMx')::numeric, 0)),
    'fl', coalesce((s->>'fl')::numeric, 0) + coalesce((o->>'fl')::numeric, 0))
    -- K92 výzvy (1 = může být, 0 = nemůže). Server je za letu neměří. Dvě ověří celé z letů, které viděl: vrm (let Rudého měsíce
    -- aspoň 120 s) a vdec (let roku 2+ od začátku až domů; druhou šanci v něm nepozná). U ostatních hlídá nutnou podmínku z vlastních
    -- součtů (nejdelší let, nejvíc těsných průletů, komínů a dárků v jednom letu, kam hráč doletěl) a zbytku věří: každá jde jednou
    -- a všech šest dohromady dá nejvýš 15 500 dárků.
    || jsonb_build_object(
      'vvzd', (greatest(coalesce((s->>'lng')::numeric, 0), coalesce((o->>'lng')::numeric, 0)) >= 60)::int,
      'vtes', (greatest(coalesce((s->>'nearMx')::numeric, 0), coalesce((o->>'nearMx')::numeric, 0)) >= 6)::int,
      'vkom', (greatest(coalesce((s->>'delMx')::numeric, 0), coalesce((o->>'delMx')::numeric, 0)) >= 8)::int,
      'vukl', (greatest(coalesce((s->>'gMx')::numeric, 0), coalesce((o->>'gMx')::numeric, 0)) >= 20)::int,
      'vbez', (dal >= 120)::int, 'vhol', (dal >= 480)::int,
      'vrm', (exists (select 1 from nr_let l where l.user_id = p_uid and l.rezim = 'rm' and l.stav = 'ok' and l.p1 >= 120))::int,
      'vdec', (exists (select 1 from nr_let l where l.user_id = p_uid and l.rezim = 'k' and l.stav = 'ok' and l.yr >= 2 and l.p0 = 0 and l.p1 >= 480))::int);
end $$;

-- let bez připojení do statistik pro medaile (nr_stat.off; do žebříčků ani do „nej“ ne). Volá se po zápisu letu do deníku.
-- Počítá se nejvýš med_off_s sekund za den a všechen nahlášený čas letů dohromady nesmí být delší než věk účtu.
create or replace function public.nr_stat_off(p_uid uuid, p_dur numeric, p_den date, p_e jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare d numeric := p_dur; dv numeric; vs numeric; vek numeric; sm jsonb := p_e->'sum'; js jsonb; yr int; p0 numeric; p1 numeric;
begin
  select coalesce(sum((info->>'dur')::numeric) filter (where druh = 'off' and den = p_den), 0), coalesce(sum((info->>'dur')::numeric), 0)
    into dv, vs from nr_pen_pohyb where user_id = p_uid and druh in ('off', 'let');
  select extract(epoch from now() - greatest(created_at, (nr_c('spusteno') #>> '{}')::timestamptz)) + 60 into vek from profiles where id = p_uid;
  d := least(d, (nr_c('med_off_s'))::numeric - (dv - p_dur), vek - (vs - p_dur));
  if d < 0 or (d = 0 and p_dur > 0) then return; end if;
  if sm is null or jsonb_typeof(sm) <> 'object' or pg_column_size(sm) > 4000 then sm := jsonb_build_object('g', p_e->'ear'->'g'); end if;  -- starší hra souhrn neposílá
  insert into nr_stat(user_id) values (p_uid) on conflict do nothing;
  select nr_stat.off into js from nr_stat where user_id = p_uid for update;
  js := nr_stat_soucet(js, d, sm);
  -- postup: jen navazující let příběhu a jen tak daleko, kolik dovolí čas. Roky 2+ se uznávají jen s připojením (velké odměny,
  -- a další rok server stejně odemkne jen podle letů, které viděl)
  yr := (p_e->>'yr')::int; p0 := (p_e->>'p0')::numeric; p1 := (p_e->>'p1')::numeric;
  if not coalesce((p_e->>'rm')::boolean, false) and yr = 1 and p0 >= 0 and p1 >= p0 and p1 <= least(480, (floor(p0 / 120) + 1) * 120)
     and p1 - p0 <= d * (1 + (nr_c('rez_k'))::numeric) + (nr_c('rez_s'))::numeric + (nr_c('naskok'))::numeric
     and p0 <= nr_med_dal(p_uid) then
    js := jsonb_set(js, '{dal}', to_jsonb(greatest(coalesce((js->>'dal')::numeric, 0), p1)));
  end if;
  update nr_stat set off = js where user_id = p_uid;
end $$;

-- medaile: každý stupeň (p1, yr2, gt5…; řady mají 1–5) jednou, částka z ceníku. K53: jen když na stupeň hráč podle serveru má
-- (součty s rezervou med_rez). Nesplněné vrátí v „ne“ [{k, ma, chce}]; nic se neúčtuje, stupeň zůstane k vyzvednutí. kar = lety v karanténě.
create or replace function public.nr_pen_med(p_k text[], p_cid text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); p nr_penize := nr_pen_radek(u); c jsonb := nr_pen_cenik()->'med'; k text; s int := 0; m jsonb := p.med;
  pr jsonb := nr_med_prahy(); ma jsonb; f text; ch numeric; mm numeric; ne jsonb := '[]'; an jsonb := '[]';
begin
  p_cid := left(p_cid, 40);
  if pg_column_size(p_k) > 4000 then return jsonb_build_object('ok', false, 'duvod', 'Neplatné medaile.', 'pripsano', 0, 'pen', nr_pen_json(u)); end if;  -- K52
  if p_cid is not null and exists (select 1 from nr_pen_pohyb where user_id = u and cid = p_cid) then
    return jsonb_build_object('ok', true, 'dup', true, 'pripsano', 0, 'pen', nr_pen_json(u));
  end if;
  ma := nr_med_ma(u);
  foreach k in array coalesce(p_k, '{}') loop
    continue when k is null or not c ? k or m ? k or ne @> jsonb_build_array(jsonb_build_object('k', k));
    f := case when pr ? k then k else left(k, -1) end;
    ch := (pr->f->>(case when pr ? k then 0 else right(k, 1)::int - 1 end))::numeric; mm := (ma->>f)::numeric;
    if mm >= ch * (case when f in ('gt', 'ch', 'nr', 'rw', 'fl') then 1 - (nr_c('med_rez'))::numeric else 1 end) then
      s := s + (c->>k)::int; m := m || jsonb_build_object(k, nr_dnes()); an := an || to_jsonb(k);
    else
      ne := ne || jsonb_build_object('k', k, 'ma', mm, 'chce', ch);
    end if;
  end loop;
  if an <> '[]' then
    update nr_penize set med = m where user_id = u;
    perform nr_pen_zapis(u, 'med', s, s, p_cid, null, nr_dnes(), 0, an);
  end if;
  return jsonb_build_object('ok', true, 'pripsano', s, 'ne', ne,
    'kar', (select count(*) from nr_let where user_id = u and stav = 'k'), 'pen', nr_pen_json(u));
end $$;

-- K53: hráči, kteří hráli před zavedením ověření. JEDNOU (značka k53_prevod) se ze zálohy jejich postupu, kterou server už má, převezmou
-- hodnoty, které lety na serveru nevysvětlí (hlavně hraní bez připojení). Nejvýš tolik, kolik dovolí nalétaný čas v postupu, 2 hodiny za
-- každý den účtu a věk účtu. Kdo si postup v prohlížeči upraví až potom, nic nezíská. Spuštění (nr8_spusteni.sql) smaže i tohle.
do $$
declare q record; o jsonb; st jsonb; k text; air numeric; dny int; ma jsonb; h numeric; sr jsonb;
begin
  if exists (select 1 from public.nr_cfg where nr_cfg.k = 'k53_prevod') then return; end if;
  for q in select p.user_id, p.data, pf.created_at from public.nr_postup p join public.profiles pf on pf.id = p.user_id loop
    begin
      st := coalesce((q.data->>'stat')::jsonb, '{}');
      dny := (nr_dnes() - (q.created_at at time zone 'Europe/Prague')::date) + 1;
      air := floor(least(coalesce((st->>'air')::numeric, 0), 7200 * dny, extract(epoch from now() - q.created_at)));
      ma := nr_med_ma(q.user_id);
      insert into public.nr_stat(user_id) values (q.user_id) on conflict do nothing;
      select s, off into sr, o from public.nr_stat where user_id = q.user_id;
      o := jsonb_build_object('fl', greatest(0, least(coalesce((st->>'fl')::numeric, 0), floor(air / 3)) - coalesce((sr->>'fl')::numeric, 0)), 'air', greatest(0, air - coalesce((sr->>'air')::numeric, 0)));
      foreach k in array array['g', 'del', 'near', 'row'] loop
        h := greatest(0, least(coalesce((st->>k)::numeric, 0), floor((nr_c('strop')->>k)::numeric * air)));
        o := o || jsonb_build_object(k, greatest(0, h - coalesce((sr->>k)::numeric, 0)));
      end loop;
      o := o || jsonb_build_object('gMx', greatest(0, least(coalesce((st->>'gMx')::numeric, 0), floor((nr_c('strop')->>'g')::numeric * least(air, coalesce((st->>'lng')::numeric, 0))))),
        'dal', floor(least(air, greatest(120 * least(4, coalesce((q.data->>'pas')::numeric, 0)),
                 case when coalesce((q.data->>'pas')::numeric, 0) >= 4 then 480 * greatest(1, coalesce((q.data->>'yr')::numeric, 1) - 1) else 0 end))),
        'st', least(dny, coalesce(((q.data->>'k7day')::jsonb->>'best')::int, 0)),
        'dm', greatest(0, least(dny, coalesce(((q.data->>'k7ms')::jsonb->>'dmN')::int, 0)) - (ma->>'dm')::int));
      update public.nr_stat set off = o where user_id = q.user_id;
    exception when others then raise notice 'převod hráče % přeskočen: %', q.user_id, sqlerrm;
    end;
  end loop;
  insert into public.nr_cfg(k, v) values ('k53_prevod', 'true');
end $$;

-- ---------- K51: NABÍDKA DNE ----------
-- výběr: náhoda = md5 z hráče, dne a kusu (stejný hráč a den = vždy stejný kus). Jen kusy z ceníku, které hráč nemá (kusy za výkon
-- v ceníku nejsou), ne včerejší kus (p_vc), vánoční jen do konce prodeje. Bez kosmetiky gadget ("gad:bomb"), jinak null.
create or replace function public.nr_nab_vyber(p_uid uuid, p_den date, p_own jsonb, p_gad jsonb, p_vc text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare g jsonb := nr_c('nab'); c jsonb := nr_pen_cenik(); k text; cena int; s int; x jsonb; z int;
begin
  if g is null or not coalesce((g->>'zap')::boolean, true) then return null; end if;
  select q.k, q.cena into k, cena from (
    select e.key as k, e.value::int as cena, 1 as r from jsonb_each_text(c->'kos') e
      where coalesce((g->>'kos')::boolean, true) and not p_own ? e.key
        and not ((c->'lim') ? e.key and p_den > (c->'lim'->>e.key)::date)
    union all
    select 'gad:' || e.key, e.value::int, 2 from jsonb_each_text(c->'gad') e
      where coalesce((g->>'gad')::boolean, true) and not p_gad ? e.key) q
  -- nejdřív kosmetika; včerejší kus jen když ve své skupině jiný nezbývá
  order by q.r, (q.k is not distinct from p_vc), md5(p_uid::text || '|' || p_den || '|' || q.k) limit 1;
  if k is null then return null; end if;
  select e into x from jsonb_array_elements(g->'slevy') with ordinality t(e, i)
    where e->>0 is null or cena <= (e->>0)::int order by i limit 1;
  s := (x->>(1 + ('x' || substr(md5(p_den || '|sleva|' || p_uid::text), 1, 6))::bit(24)::int % 2))::int;
  if s is null or s <= 0 or s >= 100 then return null; end if;
  z := greatest(1, coalesce((g->>'zaokr')::int, 10));
  return jsonb_build_object('den', p_den, 'kus', k, 'puvodni', cena, 'cena', (round(cena * (100 - s) / 100.0 / z) * z)::int, 'sleva', s);
end $$;

-- dnešní nabídka hráče: poprvé za den se vybere a uloží do peněženky (pak se už nezmění, ani když si hráč koupí něco jiného)
create or replace function public.nr_nab_dnes(p_uid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p nr_penize := nr_pen_radek(p_uid); n jsonb;
begin
  if (p.nab->>'den')::date = nr_dnes() then return p.nab; end if;
  n := nr_nab_vyber(p_uid, nr_dnes(), p.own, p.gad, p.nab->>'kus');
  if n is not null then update nr_penize set nab = n where user_id = p_uid; end if;
  return n;
end $$;

-- pro hru: {ok, nab: null | {kus, puvodni, cena, sleva, koupeno, konec (půlnoc v Praze), zbyva (s)}}
create or replace function public.nr_nabidka() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); n jsonb := nr_nab_dnes(u); p nr_penize := nr_pen_radek(u); k timestamptz := nr_ts(nr_dnes() + 1);
begin
  if n is null then return jsonb_build_object('ok', true, 'nab', null); end if;
  return jsonb_build_object('ok', true, 'nab', (n - 'den') || jsonb_build_object(
    'koupeno', case when n->>'kus' like 'gad:%' then p.gad ? substr(n->>'kus', 5) else p.own ? (n->>'kus') end,
    'konec', k, 'zbyva', ceil(extract(epoch from k - now()))::int));
end $$;

-- nákup: p_druh 'up' (vylepšení o úroveň), 'one' (head / sh na příští let), 'vratit' (věc na let zpět), 'gad', 'kos' ("char:peng"),
-- 'nab' = dnešní nabídka dne (p_id = její kus; když už neplatí, odmítne se a nic se neúčtuje – ani plná cena). Cenu bere server vždy ze svého;
-- 'kos' a 'gad' na dnešní nabízený kus účtují taky cenu nabídky (hra, která nabídku neukázala, nezaplatí víc);
-- p_ach = kusy za výkon ve sbírce hráče (kolekce; uzná se nejvýš tolik, kolik jich hra má)
-- K92: 'barva' = barva pohonu ("rocket:jet:ledova"); jen k pohonu, který hráč má (základní raketa je zdarma), zapíše se do own jako
-- "v:rocket:jet:ledova"; do kolekce se nepočítá a v nabídce dne není
create or replace function public.nr_pen_kup(p_druh text, p_id text, p_ach int default 0) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); p nr_penize := nr_pen_radek(u); c jsonb := nr_pen_cenik(); cena int; n int; e text; r int := 0; nk int;
  j jsonb := jsonb_build_object('druh', p_druh, 'id', p_id); nb jsonb; sl int;
begin
  if p_druh in ('nab', 'kos', 'gad') then
    nb := nr_nab_dnes(u);
    if p_druh = 'nab' then
      if nb is null or nb->>'kus' is distinct from p_id then e := 'Tahle nabídka dne už skončila.';
      elsif p_id like 'gad:%' then p_druh := 'gad'; p_id := substr(p_id, 5);
      else p_druh := 'kos'; end if;
    end if;
    if nb->>'kus' = (case when p_druh = 'gad' then 'gad:' || p_id else p_id end) then
      sl := (nb->>'cena')::int; j := j || jsonb_build_object('nab', nb->'sleva');
    end if;
  end if;
  if e is not null then null;
  elsif p_druh = 'up' then
    if not (c->'up') ? p_id then e := 'Neznámé vylepšení.'; else
      n := coalesce((p.up->>p_id)::int, 0);
      if n >= jsonb_array_length(c->'up'->p_id) then e := 'Vylepšení je už na nejvyšší úrovni.'; else
        cena := (c->'up'->p_id->>n)::int; p.up := jsonb_set(p.up, array[p_id], to_jsonb(n + 1)); end if;
    end if;
  elsif p_druh in ('one', 'vratit') then
    if p_id not in ('head', 'sh') then e := 'Neznámá věc.'; else
      n := coalesce((p.one->>p_id)::int, 0);
      if p_druh = 'one' then
        if n >= (case when p_id = 'head' then 1 else 2 end) then e := 'Víc už na jeden let nejde.'; else
          cena := case when p_id = 'head' then (c->'one'->>'head')::int else (c->'one'->'sh'->>least(1, n))::int end;
          p.one := jsonb_set(p.one, array[p_id], to_jsonb(n + 1)); end if;
      else
        if n <= 0 then e := 'Není co vrátit.'; else
          cena := -(case when p_id = 'head' then (c->'one'->>'head')::int else (c->'one'->'sh'->>least(1, n - 1))::int end);
          p.one := jsonb_set(p.one, array[p_id], to_jsonb(n - 1)); end if;
      end if;
    end if;
  elsif p_druh = 'gad' then
    if not (c->'gad') ? p_id then e := 'Neznámý gadget.';
    elsif p.gad ? p_id then e := 'Ten už máš.';
    else cena := coalesce(sl, (c->'gad'->>p_id)::int); p.gad := p.gad || to_jsonb(p_id); end if;
  elsif p_druh = 'kos' then
    if not (c->'kos') ? p_id then e := 'Tohle se neprodává.';
    elsif p.own ? p_id then e := 'Ten už máš.';
    elsif (c->'lim') ? p_id and nr_dnes() > (c->'lim'->>p_id)::date then e := 'Vánoční kusy už se neprodávají.';
    else cena := coalesce(sl, (c->'kos'->>p_id)::int); p.own := p.own || to_jsonb(p_id); end if;
  elsif p_druh = 'barva' then
    if not coalesce((c->'barvy') ? p_id, false) then e := 'Tahle barva se neprodává.';
    elsif p.own ? ('v:' || p_id) then e := 'Tu už máš.';
    elsif split_part(p_id, ':', 2) <> 'rk' and not p.own ? ('rocket:' || split_part(p_id, ':', 2)) then e := 'Nejdřív si kup pohon.';
    else cena := (c->'barvy'->>p_id)::int; p.own := p.own || to_jsonb('v:' || p_id); end if;
  else e := 'Neznámý nákup.';
  end if;
  if e is null and cena > p.darky then e := 'Na to nemáš dost dárků.'; end if;
  if e is not null then return jsonb_build_object('ok', false, 'duvod', e, 'pen', nr_pen_json(u)); end if;
  update nr_penize set up = p.up, one = p.one, gad = p.gad, own = p.own where user_id = u;
  perform nr_pen_zapis(u, case when cena < 0 then 'vraceno' else 'nakup' end, -cena, -cena, null, null, nr_dnes(), 0, j);
  -- kolekce: každé 3 kusy ve sbírce (koupené + za výkon) = odměna z ceníku, každá jednou
  if p_druh = 'kos' then
    select count(*) into nk from jsonb_array_elements_text(p.own) x where (c->'kos') ? x;
    nk := nk + least(greatest(coalesce(p_ach, 0), 0), (c->'col'->>'ach')::int);
    while floor(nk / (c->'col'->>'po')::int) > p.col loop
      r := r + (c->'col'->>'z')::int + (c->'col'->>'k')::int * p.col; p.col := p.col + 1;
    end loop;
    if r > 0 then
      update nr_penize set col = p.col where user_id = u;
      perform nr_pen_zapis(u, 'kolekce', r, r, null, null, nr_dnes(), 0, jsonb_build_object('col', p.col));
    end if;
  end if;
  return jsonb_build_object('ok', true, 'kolekce', r, 'pen', nr_pen_json(u));
end $$;

-- >>> K92-ucet: PŘEVOD POSTUPU HOSTA DO NOVÉHO ÚČTU
-- p = co měl host v zařízení: {d: dárky, own: ["char:peng"…], gad: ["bomb"…], up: {mag: 2…}, one: {head, sh}, col, lvl,
--   med: ["p1","gt2"…] (už vyzvednuté stupně medailí), denni: "2026-12-27" (den posledního denního dárku), sec: odemčené úseky
--   1. roku (0–12), stat: počítadla hry (fl, air, lng, g, gMx, del, near, row), st: nejdelší série dní, dm: splněné mise dne}.
-- Hře se nevěří víc, než je možné: jmění (dárky + ceny věcí podle ceníku) nejvýš 1 000 + pen_let_s × sekundy ve vzduchu a nejvýš
-- prevod.darky; věci, na které strop nestačí, se nepřevedou (vynechano) a dárky se zkrátí. Součty pro medaile se stropy jako
-- u letů bez připojení jdou do nr_stat.off (do žebříčků ani do „nej“ nic). Postup jen v 1. roce (pos ≤ 480).
-- Vyzvednuté medaile, zaplacená úroveň, kolekce a dnešní denní dárek se zapíšou jako vyplacené, aby je server neplatil podruhé.
-- Vrací {ok, darky, chtel, vynechano, pos, pen}; ok = false + duvod: 'vypnuto' | 'stary' (účet není čerstvý) | 'uz' | 'neplatne'.
create or replace function public.nr_ucet_prevod(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); c jsonb := coalesce(nr_c('prevod'), '{}'); cen jsonb := nr_pen_cenik(); sr jsonb := nr_c('strop');
  w nr_penize; st jsonb; o jsonb; k text; n int; i int; cena int; air numeric; cap int; ut int := 0; vyn int := 0; d int; chtel int;
  dal numeric; dny int := coalesce((c->>'dny')::int, 30);
begin
  if not coalesce((c->>'zap')::boolean, true) then return jsonb_build_object('ok', false, 'duvod', 'vypnuto'); end if;
  if p is null or jsonb_typeof(p) <> 'object' or pg_column_size(p) > 20000 then return jsonb_build_object('ok', false, 'duvod', 'neplatne'); end if;
  if exists (select 1 from nr_prevod where user_id = u) then return jsonb_build_object('ok', false, 'duvod', 'uz', 'pen', nr_pen_json(u)); end if;
  if (select created_at from profiles where id = u) < now() - make_interval(hours => coalesce((c->>'h')::int, 168)) then
    return jsonb_build_object('ok', false, 'duvod', 'stary');
  end if;
  insert into nr_prevod(user_id) values (u) on conflict do nothing;
  if not found then return jsonb_build_object('ok', false, 'duvod', 'uz', 'pen', nr_pen_json(u)); end if;
  w := nr_pen_radek(u);
  st := case when jsonb_typeof(p->'stat') = 'object' then p->'stat' else '{}'::jsonb end;
  air := floor(least(greatest(coalesce((st->>'air')::numeric, 0), 0), coalesce((c->>'air')::numeric, 72000)));
  cap := least(coalesce((c->>'darky')::int, 60000), 1000 + (air * (nr_c('pen_let_s'))::numeric)::int);
  -- vylepšení: úroveň po úrovni, dokud strop stačí
  if jsonb_typeof(p->'up') = 'object' then
    for k in select jsonb_object_keys(cen->'up') loop
      n := least(greatest(coalesce((p->'up'->>k)::int, 0), 0), jsonb_array_length(cen->'up'->k));
      i := coalesce((w.up->>k)::int, 0);
      while i < n loop
        cena := (cen->'up'->k->>i)::int;
        if ut + cena > cap then vyn := vyn + (n - i); exit; end if;
        ut := ut + cena; i := i + 1;
      end loop;
      if i > coalesce((w.up->>k)::int, 0) then w.up := jsonb_set(w.up, array[k], to_jsonb(i)); end if;
    end loop;
  end if;
  -- gadgety a koupená kosmetika (jen kusy z ceníku; kusy za výkon a zdarma si hra drží sama)
  if jsonb_typeof(p->'gad') = 'array' then
    for k in select x from jsonb_array_elements_text(p->'gad') x limit 60 loop
      continue when not (cen->'gad') ? k or w.gad ? k;
      cena := (cen->'gad'->>k)::int;
      if ut + cena > cap then vyn := vyn + 1; continue; end if;
      ut := ut + cena; w.gad := w.gad || to_jsonb(k);
    end loop;
  end if;
  if jsonb_typeof(p->'own') = 'array' then
    for k in select x from jsonb_array_elements_text(p->'own') x limit 300 loop
      -- barvy pohonů (K92-rakety) jsou ve sbírce jako v:rocket:<pohon>:<barva>, v ceníku pod barvy bez v:
      cena := coalesce(cen->'kos'->>k, case when k like 'v:%' then cen->'barvy'->>substr(k, 3) end)::int;
      continue when cena is null or w.own ? k;
      if ut + cena > cap then vyn := vyn + 1; continue; end if;
      ut := ut + cena; w.own := w.own || to_jsonb(k);
    end loop;
  end if;
  -- věci na příští let (Náskok 1×, Štít 2×)
  if jsonb_typeof(p->'one') = 'object' then
    if coalesce((p->'one'->>'head')::int, 0) >= 1 and coalesce((w.one->>'head')::int, 0) < 1 and ut + (cen->'one'->>'head')::int <= cap then
      ut := ut + (cen->'one'->>'head')::int; w.one := jsonb_set(w.one, '{head}', '1');
    end if;
    n := least(greatest(coalesce((p->'one'->>'sh')::int, 0), 0), 2); i := coalesce((w.one->>'sh')::int, 0);
    while i < n and ut + (cen->'one'->'sh'->>least(1, i))::int <= cap loop
      ut := ut + (cen->'one'->'sh'->>least(1, i))::int; i := i + 1; w.one := jsonb_set(w.one, '{sh}', to_jsonb(i));
    end loop;
  end if;
  chtel := least(greatest(coalesce((p->>'d')::numeric, 0), 0), 2000000000)::int;
  d := least(chtel, greatest(0, cap - ut));
  -- co už hra vyplatila, server podruhé nezaplatí
  w.col := greatest(w.col, least(greatest(coalesce((p->>'col')::int, 0), 0), 60));
  w.lvl := greatest(w.lvl, least(greatest(coalesce((p->>'lvl')::int, 1), 1), 999));
  if jsonb_typeof(p->'med') = 'array' then
    for k in select x from jsonb_array_elements_text(p->'med') x limit 200 loop
      if (cen->'med') ? k and not w.med ? k then w.med := w.med || jsonb_build_object(k, nr_dnes()); end if;
    end loop;
  end if;
  if (p->>'denni') ~ '^\d{4}-\d\d-\d\d$' and (p->>'denni')::date = nr_dnes() then w.denni := nr_dnes(); end if;
  update nr_penize set up = w.up, gad = w.gad, own = w.own, one = w.one, col = w.col, lvl = w.lvl, med = w.med, denni = w.denni where user_id = u;
  perform nr_pen_zapis(u, 'prevod', d, chtel, 'prevod', null, nr_dnes(), 0,
                       jsonb_build_object('utrata', ut, 'strop', cap, 'air', air, 'vynechano', vyn));
  -- součty pro medaile (jako lety bez připojení: nr_stat.off)
  insert into nr_stat(user_id) values (u) on conflict do nothing;
  select nr_stat.off into o from nr_stat where user_id = u for update;
  o := coalesce(o, '{}');
  o := o || jsonb_build_object('fl', coalesce((o->>'fl')::numeric, 0) + least(greatest(coalesce((st->>'fl')::numeric, 0), 0), floor(air / 3)),
                               'air', coalesce((o->>'air')::numeric, 0) + air);
  foreach k in array array['g', 'del', 'near', 'row'] loop
    o := o || jsonb_build_object(k, coalesce((o->>k)::numeric, 0) + least(greatest(coalesce((st->>k)::numeric, 0), 0), floor((sr->>k)::numeric * air)));
  end loop;
  dal := least(480, 40 * least(greatest(coalesce((p->>'sec')::int, 0), 0), 12), air);
  o := o || jsonb_build_object(
    'gMx', greatest(coalesce((o->>'gMx')::numeric, 0), least(greatest(coalesce((st->>'gMx')::numeric, 0), 0),
                    floor((sr->>'g')::numeric * least(air, greatest(coalesce((st->>'lng')::numeric, 0), 0))))),
    'dal', greatest(coalesce((o->>'dal')::numeric, 0), dal),
    'st', greatest(coalesce((o->>'st')::int, 0), least(greatest(coalesce((p->>'st')::int, 0), 0), dny)),
    'dm', coalesce((o->>'dm')::int, 0) + least(greatest(coalesce((p->>'dm')::int, 0), 0), dny));
  update nr_stat set off = o where user_id = u;
  update nr_prevod set pos = dal, info = jsonb_build_object('chtel', chtel, 'darky', d, 'utrata', ut, 'strop', cap, 'air', air, 'vynechano', vyn)
   where user_id = u;
  return jsonb_build_object('ok', true, 'darky', d, 'chtel', chtel, 'vynechano', vyn, 'pos', dal, 'pen', nr_pen_json(u));
exception when invalid_text_representation or numeric_value_out_of_range or datetime_field_overflow or invalid_datetime_format then
  return jsonb_build_object('ok', false, 'duvod', 'neplatne');
end $$;
-- <<< K92-ucet

-- =====================================================================
-- K34 (22. 12.): ZPĚTNÁ VAZBA, ZNAČKA ZDROJE A PŘEHLED TESTU
-- =====================================================================
-- zpráva autorovi (p_druh napad | chyba | pochvala) nebo známka „Baví tě to?“ (p_druh bavi, p_znamka 1–3, p_ctx.kolo 1–2).
-- První zpráva s aspoň ohl_min znaky: jednou za účet ohl_darky dárků do peněženky a titul Rádce; vrací se v „odmena“.
-- Známku (a text k ní) jde ještě hodinu opravit, pak je kolo uzavřené. Známky se do limitu zpráv nepočítají a jsou bez odměny.
create or replace function public.nr_ohlas_posli(p_druh text, p_text text default null, p_znamka int default null, p_ctx jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); pr nr_profil; o nr_ohlas; k text; kl int; n_den int; n_vse int; dar int; oid bigint;
  tx text := nullif(btrim(left(btrim(coalesce(p_text, ''), E' \t\r\n'), 500), E' \t\r\n'), ''); c jsonb := '{}';
begin
  if p_druh is null or p_druh not in ('napad', 'chyba', 'pochvala', 'bavi') then
    return jsonb_build_object('ok', false, 'duvod', 'Neznámý druh zprávy.');
  end if;
  -- z údajů od hry se uloží jen známá pole v rozumné délce
  foreach k in array array['rok', 'kap', 'pul', 'let', 'w', 'h'] loop
    if p_ctx->>k ~ '^[0-9]{1,6}$' then c := c || jsonb_build_object(k, (p_ctx->>k)::int); end if;
  end loop;
  if p_ctx->>'dotyk' in ('true', 'false') then c := c || jsonb_build_object('dotyk', (p_ctx->>'dotyk')::boolean); end if;
  if p_ctx->>'verze' is not null then c := c || jsonb_build_object('verze', left(p_ctx->>'verze', 20)); end if;
  if p_ctx->>'ua' is not null then c := c || jsonb_build_object('ua', left(p_ctx->>'ua', 120)); end if;
  -- zámek na řádku profilu: dvě zprávy najednou neobejdou limit ani odměnu
  insert into nr_profil(user_id) values (u) on conflict do nothing;
  select * into pr from nr_profil where user_id = u for update;

  if p_druh = 'bavi' then
    if p_znamka is null or p_znamka not between 1 and 3 then return jsonb_build_object('ok', false, 'duvod', 'Neplatná známka.'); end if;
    kl := case when p_ctx->>'kolo' ~ '^[0-9]{1,3}$' then (p_ctx->>'kolo')::int else 1 end;
    if kl < 1 or kl > (nr_c('ohl_kol'))::int then return jsonb_build_object('ok', false, 'duvod', 'Neplatné kolo otázky.'); end if;
    select * into o from nr_ohlas where user_id = u and druh = 'bavi' and kolo = kl;
    if found then
      if o.at < now() - interval '1 hour' then return jsonb_build_object('ok', false, 'dup', true, 'duvod', 'Na tuhle otázku už jsi odpověděl.'); end if;
      update nr_ohlas set znamka = p_znamka, text = coalesce(tx, o.text) where id = o.id;
      return jsonb_build_object('ok', true, 'id', o.id);
    end if;
    insert into nr_ohlas(user_id, druh, znamka, kolo, text, ctx) values (u, 'bavi', p_znamka, kl, tx, c) returning id into oid;
    return jsonb_build_object('ok', true, 'id', oid);
  end if;

  if tx is null then return jsonb_build_object('ok', false, 'duvod', 'Napiš zprávu.'); end if;
  select count(*) filter (where at >= nr_ts(nr_dnes())), count(*) into n_den, n_vse from nr_ohlas where user_id = u and druh <> 'bavi';
  if n_vse >= (nr_c('ohl_celkem'))::int then return jsonb_build_object('ok', false, 'duvod', 'Víc zpráv už poslat nejde.'); end if;
  if n_den >= (nr_c('ohl_den'))::int then return jsonb_build_object('ok', false, 'duvod', 'Dnes už to stačí. Zkus to zítra.'); end if;
  insert into nr_ohlas(user_id, druh, text, ctx) values (u, p_druh, tx, c) returning id into oid;
  if pr.radce is null and char_length(tx) >= (nr_c('ohl_min'))::int then
    dar := (nr_c('ohl_darky'))::int;
    update nr_profil set radce = now() where user_id = u;
    perform nr_pen_zapis(u, 'ohlas', dar, dar, 'ohlas' || oid, null, nr_dnes(), 0, jsonb_build_object('ohlas', oid));
    return jsonb_build_object('ok', true, 'id', oid, 'odmena', jsonb_build_object('darky', dar, 'titul', 'radce'), 'pen', nr_pen_json(u));
  end if;
  return jsonb_build_object('ok', true, 'id', oid);
end $$;

-- značka zdroje z odkazu ?z=… – volá ji přihlašovací stránka hned po založení účtu. Zapíše se jen jednou a jen do 15 minut
-- od založení (starší účty ji dostat nemohou, uložená se nepřepíše).
create or replace function public.nr_zdroj(p_z text) returns boolean
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); n int;
begin
  if p_z is null or p_z !~ '^[a-z0-9-]{1,16}$' then return false; end if;
  if not exists (select 1 from profiles where id = u and created_at > now() - interval '15 minutes') then return false; end if;
  insert into nr_profil(user_id, zdroj) values (u, p_z)
  on conflict (user_id) do update set zdroj = excluded.zdroj where nr_profil.zdroj is null;
  get diagnostics n = row_count;
  return n > 0;
end $$;

-- učitel: zprávy a známky za posledních p_dni dní, novější první
drop function if exists public.nr_u_ohlasy(int);   -- K72: přibyl sloupec odmena (jiný návratový typ nejde jen přepsat)
create function public.nr_u_ohlasy(p_dni int default 30)
returns table(id bigint, kdy timestamptz, jmeno text, zdroj text, druh text, znamka int, kolo int, zprava text, ctx jsonb, odmena text)
language plpgsql stable security definer set search_path = public as $$
begin
  perform nr_u();
  return query select o.id, o.at, p.display_name, pr.zdroj, o.druh, o.znamka, o.kolo, o.text, o.ctx, o.odmena
  from nr_ohlas o join profiles p on p.id = o.user_id left join nr_profil pr on pr.user_id = o.user_id
  where o.at > now() - make_interval(days => p_dni) order by o.at desc, o.id desc limit 1000;
end $$;

-- K72: učitel odmění hráče za nahlášenou chybu. p_typ: mala = 300 dárků, stredni = 1000 dárků, velka = titul Santa's Little Helper.
-- p_ohlas = id zprávy ze hry (hráč se vezme z ní a zpráva se označí; podruhé nejde), nebo null a p_jmeno (chyba nahlášená jinde, třeba v Teams).
-- Odměna čeká v nr_odmena (druh 'ch' + číslo), hráč ji uvidí v menu (nr_info.chyba) a vyzvedne přes nr_vyzvednout.
create or replace function public.nr_u_odmena_chyba(p_jmeno text, p_typ text, p_ohlas bigint default null) returns text
language plpgsql security definer set search_path = public as $$
declare u uuid; jm text; dar int; vec jsonb := '{}'; oh nr_ohlas;
begin
  perform nr_u();
  if p_typ = 'mala' then dar := 300; elsif p_typ = 'stredni' then dar := 1000; elsif p_typ = 'velka' then dar := 0; vec := '{"titul":"helper"}';
  else return 'Neznámý typ odměny.'; end if;
  if p_ohlas is not null then
    select * into oh from nr_ohlas where id = p_ohlas for update;
    if not found then return 'Zpráva neexistuje.'; end if;
    if oh.odmena is not null then return 'Tahle zpráva už odměnu má.'; end if;
    u := oh.user_id;
  else
    select id into u from profiles where (lower(display_name) = lower(trim(p_jmeno)) or login_slug = lower(trim(p_jmeno))) and role <> 'teacher' order by display_name = trim(p_jmeno) desc limit 1;
  end if;
  select display_name into jm from profiles where id = u;
  if jm is null then return 'Hráč neexistuje.'; end if;
  if p_typ = 'velka' and exists (select 1 from nr_odmena where user_id = u and druh like 'ch%' and veci ? 'titul') then return jm || ' už titul má.'; end if;
  insert into nr_odmena(user_id, druh, obdobi, darky, veci, popis)
  values (u, 'ch' || nextval(pg_get_serial_sequence('public.nr_odmena', 'id')), nr_dnes(), dar, vec, 'Nahlášená chyba');
  if p_ohlas is not null then update nr_ohlas set odmena = p_typ where id = p_ohlas; end if;
  return 'Odměna pro ' || jm || ': ' || case p_typ when 'velka' then 'titul Santa''s Little Helper' else dar || ' dárků' end || '. Uvidí ji v menu.';
end $$;

-- učitel: kolik hráčů dalo kterou známku „Baví tě to?“ (po kolech otázky)
create or replace function public.nr_u_znamky(p_dni int default 30) returns table(kolo int, znamka int, pocet bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  perform nr_u();
  return query select k.k, z.z, count(o.id) from generate_series(1, (nr_c('ohl_kol'))::int) k(k) cross join generate_series(1, 3) z(z)
    left join nr_ohlas o on o.druh = 'bavi' and o.kolo = k.k and o.znamka = z.z and o.at > now() - make_interval(days => p_dni)
    group by k.k, z.z order by k.k, z.z;
end $$;

-- učitel: přehled testu podle zdroje (první řádek vse = true jsou všichni hráči; zdroj null = účty bez značky).
-- den / tyden = návrat v % (stejná pravidla jako nr_u_prehled; den_z / tyden_z = z kolika hráčů, kteří už se vrátit mohli),
-- lety / minuty = medián na hráče a den, kdy hrál (za posledních p_dni dní; minuty = čas ve hře bez pauz),
-- trychtýř: registrace → let1 → let10 → vesnice (konec úseku 1.2) → rok1 (počty hráčů)
create or replace function public.nr_u_test(p_dni int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare j jsonb;
begin
  perform nr_u();
  with h as (select p.id, pr.zdroj as z from profiles p left join nr_profil pr on pr.user_id = p.id where nr_pocitany(p.id)),
  l as (select l.user_id, (l.t0 at time zone 'Europe/Prague')::date as d, l.rezim, l.yr, l.p1,
               greatest(0, least(coalesce(l.dur, 0), coalesce(l.p1, 0) - l.p0)) as s from nr_let l where l.stav in ('ok', 'k') and l.t0 >= nr_od()),
  dd as (select l.user_id, l.d, count(*) as n, sum(l.s) / 60.0 as m from l group by l.user_id, l.d),
  f as (select l.user_id, min(l.d) as d0, count(*) as n, max(l.yr) filter (where l.rezim = 'k') as yr,
               max(l.p1) filter (where l.rezim = 'k' and l.yr = 1) as p1 from l group by l.user_id),
  a as (select h.z, f.d0, coalesce(f.n, 0) as n, coalesce(f.yr >= 2 or f.p1 >= 80, false) as ves, coalesce(f.yr >= 2 or f.p1 >= 480, false) as rok1,
               exists (select 1 from dd where dd.user_id = h.id and dd.d = f.d0 + 1) as v1,
               exists (select 1 from dd where dd.user_id = h.id and dd.d >= f.d0 + 7) as v7,
               coalesce((select dd.m from dd where dd.user_id = h.id and dd.d = f.d0), 0) >= 1 as m1   -- K76: aspoň minuta letu první den
        from h left join f on f.user_id = h.id),
  g as (select grouping(a.z) as vse, a.z, count(*) as reg, count(*) filter (where a.n >= 1) as let1, count(*) filter (where a.n >= 10) as let10, count(*) filter (where a.m1) as min1,
               count(*) filter (where a.ves) as vesnice, count(*) filter (where a.rok1) as rok1,
               count(*) filter (where a.d0 < nr_dnes() - 1) as den_z, count(*) filter (where a.d0 < nr_dnes() - 1 and a.v1) as den_n,
               count(*) filter (where a.d0 < nr_dnes() - 7) as tyden_z, count(*) filter (where a.d0 < nr_dnes() - 7 and a.v7) as tyden_n
        from a group by grouping sets ((a.z), ())),
  m as (select grouping(h.z) as vse, h.z, percentile_cont(0.5) within group (order by dd.n) as lety,
               percentile_cont(0.5) within group (order by dd.m) as minuty
        from dd join h on h.id = dd.user_id where dd.d > nr_dnes() - p_dni group by grouping sets ((h.z), ()))
  select coalesce(jsonb_agg(jsonb_build_object('vse', g.vse = 1, 'zdroj', g.z, 'reg', g.reg, 'let1', g.let1, 'min1', g.min1, 'let10', g.let10,
           'vesnice', g.vesnice, 'rok1', g.rok1, 'den', round(100.0 * g.den_n / nullif(g.den_z, 0)), 'den_z', g.den_z,
           'tyden', round(100.0 * g.tyden_n / nullif(g.tyden_z, 0)), 'tyden_z', g.tyden_z,
           'lety', round(m.lety::numeric, 1), 'minuty', round(m.minuty::numeric, 1)) order by g.vse desc, g.reg desc, g.z), '[]') into j
  from g left join m on m.vse = g.vse and m.z is not distinct from g.z;
  return j;
end $$;

-- kde lety končí dál než v roce 1: druh 'rok' = roky 2+ po blocích (nr_body: rok 2 půlky kapitol, roky 3 a 4 kapitoly, roky 5
-- a 6 dvě části, rok 7+ celý; blok od 1, roky 2–4 i s nulami), druh 'rm' = Rudý měsíc po kolech (rok = kolo, blok 1)
create or replace function public.nr_u_konce_dal(p_dni int default 7) returns table(druh text, rok int, blok int, letu bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  perform nr_u();
  return query
  with l as (select l.id, l.rezim, l.yr, l.p1, (floor(l.p1 / (case when l.pv >= 2 then 120 else 480 end)))::int + 1 as kolo   -- K82: kolo má 120 s
             from nr_let l
             where l.stav in ('ok', 'k') and l.p1 is not null and l.t1 > now() - make_interval(days => p_dni)),
  r as (select 2 as y union select 3 union select 4 union select distinct l.yr from l where l.rezim = 'k' and l.yr >= 5),
  b as (select r.y, x.od, x.i::int as i, coalesce(lead(x.od) over (partition by r.y order by x.i), 480) as do_
        from r cross join lateral unnest(nr_body(r.y)) with ordinality x(od, i))
  select 'rok'::text, b.y, b.i, count(l.id) from b left join l on l.rezim = 'k' and l.yr = b.y and l.p1 >= b.od and l.p1 < b.do_ group by b.y, b.i
  union all
  select 'rm'::text, k.k, 1, count(l.id)
  from generate_series(1, (select max(l.kolo) from l where l.rezim = 'rm')) k(k)
    left join l on l.rezim = 'rm' and l.kolo = k.k group by k.k
  order by 1 desc, 2, 3;
end $$;

-- >>> K97 (27. 12.): PŘEHLED HRÁČŮ S GRAFY + LETY BEZ ÚČTU
-- Let hráče bez účtu = jeden bezejmenný záznam. ŽÁDNÉ jméno, číslo hráče, zařízení ani adresa: lety jednoho člověka k sobě nejdou spojit.
-- n = kolikátý let v tom zařízení, d = kolikátý den od prvního hraní (0 = první den), prvni = první let toho dne, stary = hrál už před K97
-- (do nových a návratů se nepočítá), kd = do čeho narazil, m = nově dosažené mety (let10, ves, rok1, rok3).
create table if not exists public.nr_host (
  id bigserial primary key, at timestamptz not null default now(), den date not null, n int not null, d int not null,
  prvni boolean not null, stary boolean not null, yr int not null, p0 int not null, p1 numeric not null, rm boolean not null,
  kd text, dotyk boolean, m text[] not null default '{}');
create index if not exists nr_host_at on public.nr_host(at);
alter table public.nr_host enable row level security;
revoke all on public.nr_host from anon, authenticated;
-- pojistka proti zahlcení: nejvýš 200 záznamů za minutu a 20 000 za 24 hodin (víc se tiše zahodí); po 200 dnech se mažou
create or replace function public.nr_host_let(p jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare a numeric; b numeric; y int; r boolean;
begin
  if p is null or jsonb_typeof(p) <> 'object' or pg_column_size(p) > 1000 then return false; end if;
  if (select count(*) from nr_host where at > now() - interval '1 minute') >= 200
     or (select count(*) from nr_host where at > now() - interval '1 day') >= 20000 then return false; end if;
  r := coalesce((p->>'rm')::boolean, false);
  y := (p->>'yr')::int; a := (p->>'p0')::numeric; b := (p->>'p1')::numeric;
  if y is null or a is null or b is null or y not between 1 and 8 or a < 0 or b < a or b > (case when r then 3600 else 480 end)
     or (p->>'n')::int not between 1 and 1000000 or (p->>'d')::int not between 0 and 3650 then return false; end if;
  insert into nr_host(den, n, d, prvni, stary, yr, p0, p1, rm, kd, dotyk, m)
  values (nr_dnes(), (p->>'n')::int, (p->>'d')::int, coalesce((p->>'prvni')::boolean, false), coalesce((p->>'s')::int, 0) = 1, y, a::int, b, r,
          nullif(left(p->>'kd', 8), ''), (p->>'dotyk')::boolean,
          array(select x from jsonb_array_elements_text(case when jsonb_typeof(p->'m') = 'array' then p->'m' else '[]' end) x
                 where x in ('let10', 'ves', 'rok1', 'rok3')));
  if random() < 0.01 then delete from nr_host where at < now() - interval '200 days'; end if;
  return true;
exception when invalid_text_representation or numeric_value_out_of_range or not_null_violation then return false;
end $$;

-- text → jsonb, nesmysl = {}
create or replace function public.nr_u_js(p text) returns jsonb language plpgsql immutable as $$
begin return coalesce(p::jsonb, '{}'); exception when others then return '{}'; end $$;

-- všechna čísla pro grafy najednou. u = s účtem, h = bez účtu. p_dni = okno grafů (7–90 dní), návratnost počítá posledních 60 dní.
create or replace function public.nr_u_stat(p_dni int default 14) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare j jsonb; dn int := least(greatest(coalesce(p_dni, 14), 7), 90); t date := nr_dnes(); od date := nr_dnes() - least(greatest(coalesce(p_dni, 14), 7), 90) + 1;
begin
  perform nr_u();
  with
  hr as materialized (select p.id from profiles p where p.role <> 'teacher' and nr_pocitany(p.id)),
  l as materialized (select l.user_id, (l.t0 at time zone 'Europe/Prague')::date as d, extract(hour from l.t0 at time zone 'Europe/Prague')::int as h,
         l.t0, l.rezim = 'rm' as rm, l.yr, l.p0, l.p1, l.sum->>'kd' as kd, greatest(0, least(coalesce(l.dur, 0), coalesce(l.p1, 0) - l.p0)) as s
         from nr_let l join hr on hr.id = l.user_id where l.stav in ('ok', 'k') and l.t0 >= nr_od() and l.p1 is not null),
  o as materialized (select user_id, d, count(*) as n, sum(s) / 60.0 as m from l group by 1, 2),
  f as materialized (select user_id, min(d) as d0 from o group by 1),
  g as materialized (select * from nr_host where den > t - 100),
  dny as (select x::date as d from generate_series(od::timestamp, t::timestamp, interval '1 day') x),
  v as (select k, (select count(*) from f where f.d0 + k < t and f.d0 > t - 60) as uz,
               (select count(*) from f join o on o.user_id = f.user_id and o.d = f.d0 + k where f.d0 + k < t and f.d0 > t - 60) as un,
               (select count(*) from g where g.n = 1 and not g.stary and g.den + k < t and g.den > t - 60) as hz,
               (select count(*) from g where g.prvni and not g.stary and g.d = k and g.den < t and g.den - k > t - 60) as hn
          from generate_series(0, 7) k),
  -- úseky: rok po 40 s (12), Rudý měsíc po 30 s, rok 8 po 10 s; vesel = let úsekem začal, prosel = doletěl na konec
  vse as materialized (select rm, yr, p0, p1, kd from l where d >= od union all select rm, yr, p0, p1, kd from g where den >= od),
  us as (select case when q.rm then 'rm' else q.yr::text end as r, i, count(*) as vesel, count(*) filter (where q.p1 >= (i + 1) * q.kr) as prosel
           from (select *, case when rm then 30 when yr >= 8 then 10 else 40 end as kr from vse) q
           cross join lateral generate_series(floor(q.p0 / q.kr)::int, least(11, greatest(floor(q.p0 / q.kr)::int, ceil(q.p1 / q.kr)::int - 1))) i group by 1, 2),
  -- pokusy na rok: lety v roce do prvního doletu domů, medián hráčů (jen s účtem)
  hot as (select user_id, yr, min(t0) as t0 from l where not rm and yr <= 7 and p1 >= 480 group by 1, 2),
  pok as (select hot.yr, hot.user_id, count(*) as n from hot join l on l.user_id = hot.user_id and l.yr = hot.yr and not l.rm and l.t0 <= hot.t0 group by 1, 2),
  p as materialized (select b.user_id, (b.at at time zone 'Europe/Prague')::date as d, b.druh, b.castka, b.info from nr_pen_pohyb b join hr on hr.id = b.user_id
         where b.druh <> 'prevod' and b.at >= greatest(nr_od(), od::timestamp at time zone 'Europe/Prague'))
  select jsonb_build_object('od', od, 'dnes', t,
    'dny', (select jsonb_agg(jsonb_build_object('d', dny.d,
        'un', (select count(*) from f where f.d0 = dny.d), 'uv', (select count(*) from o where o.d = dny.d) - (select count(*) from f where f.d0 = dny.d),
        'ul', (select coalesce(sum(o.n), 0) from o where o.d = dny.d), 'um', (select coalesce(round(sum(o.m)), 0) from o where o.d = dny.d),
        'hn', (select count(*) from g where g.den = dny.d and g.n = 1 and not g.stary), 'hv', (select count(*) from g where g.den = dny.d and g.prvni and (g.n > 1 or g.stary)),
        'hl', (select count(*) from g where g.den = dny.d), 'hm', (select coalesce(round(sum(g.p1 - g.p0) / 60), 0) from g where g.den = dny.d)) order by dny.d) from dny),
    'navrat', (select jsonb_agg(jsonb_build_object('k', k, 'uz', uz, 'un', un, 'hz', hz, 'hn', hn) order by k) from v),
    'd1', (select coalesce(jsonb_agg(jsonb_build_object('d', x.d, 'uz', (select count(*) from f where f.d0 = x.d),
        'un', (select count(*) from f join o on o.user_id = f.user_id and o.d = f.d0 + 1 where f.d0 = x.d),
        'hz', (select count(*) from g where g.n = 1 and not g.stary and g.den = x.d), 'hn', (select count(*) from g where g.prvni and not g.stary and g.d = 1 and g.den = x.d + 1)) order by x.d), '[]')
        from (select t - q as i from generate_series(2, 15) q) y cross join lateral (select y.i as d) x),
    'cesta', jsonb_build_object(
        'u', (select jsonb_build_object('let1', count(*) filter (where a.n >= 1), 'let10', count(*) filter (where a.n >= 10), 'ves', count(*) filter (where a.y >= 2 or a.p >= 80),
               'rok1', count(*) filter (where a.y >= 2 or a.p >= 480), 'rok3', count(*) filter (where a.y >= 3), 'reg', count(*))
             from (select hr.id, count(l.user_id) as n, max(l.yr) filter (where not l.rm) as y, max(l.p1) filter (where not l.rm and l.yr = 1) as p from hr left join l on l.user_id = hr.id group by hr.id) a),
        'h', (select jsonb_build_object('let1', count(*) filter (where g.n = 1 and not g.stary), 'let10', count(*) filter (where not g.stary and 'let10' = any(g.m)), 'ves', count(*) filter (where not g.stary and 'ves' = any(g.m)),
               'rok1', count(*) filter (where not g.stary and 'rok1' = any(g.m)), 'rok3', count(*) filter (where not g.stary and 'rok3' = any(g.m))) from g),
        'prevod', (select count(*) from nr_prevod)),
    'hodiny', (select jsonb_agg(jsonb_build_object('h', x, 'u', (select count(*) from l where l.h = x and l.d >= od),
        'g', (select count(*) from g where g.den >= od and extract(hour from g.at at time zone 'Europe/Prague')::int = x)) order by x) from generate_series(0, 23) x),
    'useky', (select coalesce(jsonb_agg(jsonb_build_object('r', r, 'i', i, 'v', vesel, 'p', prosel) order by r, i), '[]') from us),
    'narazy', (select coalesce(jsonb_agg(jsonb_build_object('r', r, 'k', kd, 'n', n) order by n desc), '[]')
        from (select case when rm then 'rm' else yr::text end as r, kd, count(*) as n from vse where kd is not null and kd <> '' group by 1, 2) x),
    'pokusy', (select coalesce(jsonb_agg(jsonb_build_object('yr', yr, 'med', med, 'z', z) order by yr), '[]')
        from (select yr, percentile_cont(0.5) within group (order by n) as med, count(*) as z from pok group by yr) x),
    'darky', (select jsonb_agg(jsonb_build_object('d', dny.d, 'plus', (select coalesce(sum(castka), 0) from p where p.d = dny.d and p.druh not in ('nakup', 'vraceno') and castka > 0),
        'minus', (select coalesce(-sum(castka), 0) from p where p.d = dny.d and p.druh in ('nakup', 'vraceno'))) order by dny.d) from dny),
    'zdroje', (select coalesce(jsonb_object_agg(druh, s), '{}') from (select druh, sum(castka) as s from p where druh not in ('nakup', 'vraceno') and castka > 0 group by druh) x),
    'nakupy', (select coalesce(jsonb_agg(jsonb_build_object('druh', dr, 'id', id, 'n', n, 's', s, 'nab', nab) order by n desc, s desc), '[]')
        from (select info->>'druh' as dr, info->>'id' as id, count(*) as n, -sum(castka) as s, count(*) filter (where info ? 'nab') as nab from p where druh = 'nakup' group by 1, 2) x),
    'nosi', (select coalesce(jsonb_agg(jsonb_build_object('c', c, 'cv', cv, 'n', n) order by n desc), '[]')
        from (select w->>'c' as c, w->>'cv' as cv, count(*) as n from (select nr_u_js(pr.look) as w from nr_profil pr join hr on hr.id = pr.user_id where exists (select 1 from o where o.user_id = hr.id and o.d >= od)) y where w ? 'c' group by 1, 2) x),
    'pohony', (select coalesce(jsonb_agg(jsonb_build_object('p', c, 'n', n) order by n desc), '[]')
        from (select w->>'p' as c, count(*) as n from (select nr_u_js(pr.look) as w from nr_profil pr join hr on hr.id = pr.user_id where exists (select 1 from o where o.user_id = hr.id and o.d >= od)) y where w ? 'p' group by 1) x),
    'konto', (select jsonb_build_object('med', percentile_cont(0.5) within group (order by z.darky), 'max', max(z.darky)) from nr_penize z join hr on hr.id = z.user_id where exists (select 1 from o where o.user_id = hr.id and o.d >= od))
  ) into j;
  return j;
end $$;

-- seznam hráčů s účtem (tabulka, na řádek se kliká)
create or replace function public.nr_u_hraci() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare j jsonb; t date := nr_dnes();
begin
  perform nr_u();
  with l as materialized (select user_id, (t0 at time zone 'Europe/Prague')::date as d, t0 from nr_let where stav in ('ok', 'k')),
  a as (select user_id, count(*) as n, count(distinct d) as dni, max(t0) as posl from l group by 1),
  s as (select user_id, jsonb_object_agg(d, n) as q from (select user_id, d, count(*) as n from l where d > t - 14 group by 1, 2) x group by 1)
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'jmeno', p.display_name, 'zalozen', p.created_at, 'blok', p.blocked, 'zdroj', pr.zdroj, 'lvl', pr.lvl, 'med', pr.med,
      'letu', coalesce(a.n, 0), 'dni', coalesce(a.dni, 0), 'posledni', a.posl, 'yr', m.yr, 'pos', m.pos, 'darky', coalesce(z.darky, 0), 'q', coalesce(s.q, '{}'), 'host', pv.user_id is not null)
      order by a.posl desc nulls last, p.created_at desc), '[]') into j
  from profiles p left join nr_profil pr on pr.user_id = p.id left join a on a.user_id = p.id left join s on s.user_id = p.id left join nr_penize z on z.user_id = p.id
    left join nr_prevod pv on pv.user_id = p.id left join lateral nr_max(p.id) m on true
  where p.role <> 'teacher';
  return j;
end $$;

-- jeden hráč do hloubky
create or replace function public.nr_u_detail(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare j jsonb;
begin
  perform nr_u();
  select jsonb_build_object(
    'lety', (select coalesce(jsonb_agg(to_jsonb(x) order by x.t0 desc), '[]') from (select id, t0, stav, duvod, rezim = 'rm' as rm, yr, p0, p1, dur, sc1, sum->>'kd' as kd, (sum->>'g')::numeric as g
               from nr_let where user_id = p_id and stav <> 'run' order by t0 desc limit 200) x),
    'souhrn', (select jsonb_build_object('letu', count(*), 'dni', count(distinct (t0 at time zone 'Europe/Prague')::date), 's', round(coalesce(sum(greatest(0, least(coalesce(dur, 0), coalesce(p1, 0) - p0))), 0)), 'rm', count(*) filter (where rezim = 'rm'))
               from nr_let where user_id = p_id and stav in ('ok', 'k')),
    'dny', (select coalesce(jsonb_object_agg(d, n), '{}') from (select (t0 at time zone 'Europe/Prague')::date as d, count(*) as n from nr_let where user_id = p_id and stav in ('ok', 'k') and t0 > now() - interval '31 days' group by 1) x),
    'roky', (select coalesce(jsonb_agg(jsonb_build_object('yr', yr, 'at', at) order by yr), '[]') from (select yr, min(t1) as at from nr_let where user_id = p_id and rezim = 'k' and stav in ('ok', 'k') and yr <= 7 and p1 >= 480 group by yr) x),
    'pohyby', (select coalesce(jsonb_agg(to_jsonb(x) order by x.at desc), '[]') from (select at, druh, castka, info from nr_pen_pohyb where user_id = p_id and druh not in ('let', 'off') order by at desc limit 60) x),
    'plus', (select coalesce(jsonb_object_agg(druh, s), '{}') from (select druh, sum(castka) as s from nr_pen_pohyb where user_id = p_id and castka > 0 and druh <> 'vraceno' group by druh) x),
    'minus', (select coalesce(jsonb_object_agg(coalesce(dr, 'jine'), s), '{}') from (select info->>'druh' as dr, -sum(castka) as s from nr_pen_pohyb where user_id = p_id and druh in ('nakup', 'vraceno') group by 1) x),
    'penize', (select jsonb_build_object('darky', darky, 'own', own, 'gad', gad, 'up', up, 'one', one) from nr_penize where user_id = p_id),
    'profil', (select jsonb_build_object('look', nr_u_js(look), 'titul', titul, 'lvl', lvl, 'med', med, 'zdroj', zdroj) from nr_profil where user_id = p_id),
    'zpravy', (select coalesce(jsonb_agg(to_jsonb(x) order by x.at desc), '[]') from (select at, druh, znamka, text from nr_ohlas where user_id = p_id order by at desc limit 20) x)
  ) into j;
  return j;
end $$;
-- <<< K97

-- ---------- KDO SMÍ CO VOLAT ----------
do $$ declare f text; begin
  for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'nr\_%' loop
    execute 'revoke all on function ' || f || ' from public, anon, authenticated';
  end loop;
end $$;
grant execute on function public.nr_minuly_tyden(), public.nr_let_start(int, int), public.nr_let_konec(bigint, numeric, jsonb), public.nr_rm_start(int),
  public.nr_zebricek(text), public.nr_info(), public.nr_profil_uloz(text, text, text, int, int), public.nr_karta(text),
  public.nr_postup_uloz(jsonb, int, bigint), public.nr_postup_nacti(), public.nr_postup_smaz(), public.nr_odmeny(), public.nr_vyzvednout(bigint),
  public.nr_ucitel(),
  public.nr_pen_stav(), public.nr_pen_let_off(jsonb), public.nr_pen_denni(int, date, text), public.nr_pen_med(text[], text),
  public.nr_pen_kup(text, text, int), public.nr_nabidka(),
  public.nr_ohlas_posli(text, text, int, jsonb), public.nr_zdroj(text), public.nr_u_ohlasy(int), public.nr_u_znamky(int), public.nr_u_odmena_chyba(text, text, bigint),
  public.nr_u_test(int), public.nr_u_konce_dal(int),
  public.nr_u_prehled(), public.nr_u_karantena(), public.nr_u_rozhodni(bigint, text), public.nr_u_konce(int),
  public.nr_u_vysledky(text, date), public.nr_u_ucty(), public.nr_u_hrac(text), public.nr_u_heslo(text, text),
  public.nr_u_blokovat(text, boolean), public.nr_u_smazat_skore(text), public.nr_u_registrace(boolean), public.nr_u_zaloha(),
  public.nr_u_sin_slavy()
  to authenticated;
grant execute on function public.nr_ucet_je(text) to anon, authenticated;
grant execute on function public.nr_host_let(jsonb) to anon, authenticated;   -- K97
grant execute on function public.nr_u_stat(int), public.nr_u_hraci(), public.nr_u_detail(uuid) to authenticated;   -- K97
grant execute on function public.nr_ucet_prevod(jsonb) to authenticated;   -- K92-ucet

-- ---------- PLÁNOVAČ (běží od kroku 7b; když chybí, nic se nestane – uzávěrku udělá první let po půlnoci) ----------
do $$ begin
  perform cron.schedule('nr-uzaverka', '5 * * * *', 'select public.nr_uzaverka()');
  perform cron.schedule('nr-zaloha', '20 2 * * *', 'select public.nr_zaloha()');
exception when others then raise notice 'Plánovač není dostupný: %', sqlerrm;
end $$;

-- K52: kdy se soubor naposledy spustil (ukáže ho nr8_predkontrola.sql)
insert into public.nr_cfg(k, v) values ('server_at', to_jsonb(now())) on conflict (k) do update set v = excluded.v;

-- K82: změnil se podpis nr_rm_start – ať si ho rozhraní Supabase hned načte (na jiné databázi příkaz nic neudělá)
notify pgrst, 'reload schema';

select 'Hotovo. Noční rozvážka – server krok 8 je nainstalovaný.' as vysledek;
