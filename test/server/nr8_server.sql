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
  ('meritko', '"posun"')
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
create index if not exists nr_let_user_t on public.nr_let(user_id, t1);
create index if not exists nr_let_rezim_t on public.nr_let(rezim, t1);
create index if not exists nr_let_stav_t on public.nr_let(stav, t1);
create table if not exists public.nr_stat (user_id uuid primary key references public.profiles(id) on delete cascade, s jsonb not null default '{}');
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

-- k tabulkám se jde jen přes funkce níže (žádné politiky = z prohlížeče nic přímo)
do $$ declare t text; begin
  foreach t in array array['nr_cfg','nr_profil','nr_let','nr_stat','nr_uzaverka','nr_vysledek','nr_odmena','nr_postup','nr_zalohy','nr_sin_slavy'] loop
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

-- K21: skóre Rudého měsíce (stejné jako k21Sc ve hře): kolo N = floor(p / 480) + 1 má skóre roku N, kolo 1 jako rok 1
create or replace function public.nr_skore_rm(p_pos numeric) returns int
language sql stable security definer set search_path = public as $$
  select nr_skore((floor(greatest(0, coalesce(p_pos, 0)) / 480) + 1)::int,
                  greatest(0, coalesce(p_pos, 0)) - floor(greatest(0, coalesce(p_pos, 0)) / 480) * 480) $$;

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
-- rok 3 = každá kapitola, rok 4 = [0, 240], rok 5+ = [0]
create or replace function public.nr_body(p_yr int) returns int[]
language sql immutable as $$
  select case when p_yr <= 1 then array[0,40,80,120,160,200,240,280,320,360,400,440]
              when p_yr = 2 then array[0,60,120,180,240,300,360,420] when p_yr = 3 then array[0,120,240,360]
              when p_yr = 4 then array[0,240] else array[0] end $$;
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
begin
  if m = 'posun' then return query select * from nr_posun(a, b); return; end if;
  if m = 'rm' then
    -- K21 Rudý měsíc: nejlepší let Rudého měsíce v období; při shodě dřív dosažený
    return query
    with l as (
      select l.user_id, l.sc1, l.t1, row_number() over (partition by l.user_id order by l.sc1 desc, l.t1) as rn
      from nr_let l join profiles p on p.id = l.user_id
      where l.stav = 'ok' and l.rezim = 'rm' and not p.blocked and l.t1 >= a and l.t1 < b and l.sc1 > 0)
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
  pr nr_profil; my int; mp numeric; sn int; sb int; tw int; td int; t3 int; lw int; ld int; prvni boolean;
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
  prvni := exists (select 1 from nr_celkem() c where c.user_id = p_uid and c.misto = 1);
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
  return jsonb_build_object('ramecky', to_jsonb(fr), 'tituly', to_jsonb(ti), 'korunky', tw >= 1,
    'korunka', ld = 1 and dy = nr_dnes() - 1, 'serie', sn, 'serie_nej', sb,
    'vyhry_tyden', tw, 'vyhry_den', td, 'top3_tyden', t3, 'nej_celkem', pr.nej_celkem);
end $$;

-- ---------- STATISTIKY (součty ze souhrnů letů; stropy) ----------
create or replace function public.nr_stat_pridej(p_uid uuid, p_dur numeric, p_sum jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare js jsonb; k text; v numeric;
begin
  insert into nr_stat(user_id) values (p_uid) on conflict do nothing;
  select nr_stat.s into js from nr_stat where user_id = p_uid for update;
  js := jsonb_set(js, '{fl}', to_jsonb(coalesce((js->>'fl')::int, 0) + 1));
  js := jsonb_set(js, '{air}', to_jsonb(round(coalesce((js->>'air')::numeric, 0) + coalesce(p_dur, 0))));
  js := jsonb_set(js, '{lng}', to_jsonb(round(greatest(coalesce((js->>'lng')::numeric, 0), coalesce(p_dur, 0)))));
  foreach k in array array['g','del','near','row','gold','pu'] loop
    v := greatest(0, least(coalesce((p_sum->>k)::numeric, 0), 100000));
    js := jsonb_set(js, array[k], to_jsonb(coalesce((js->>k)::numeric, 0) + v));
    js := jsonb_set(js, array[k || 'Mx'], to_jsonb(greatest(coalesce((js->>(k || 'Mx'))::numeric, 0), v)));
  end loop;
  update nr_stat set s = js where user_id = p_uid;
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
  return jsonb_build_object('ok', true, 'id', i);
end $$;

-- ---------- LET RUDÉHO MĚSÍCE: START (K21) – vždy od lesa (p0 = 0), bez záchytných bodů a bez kontroly postupu ----------
create or replace function public.nr_rm_start() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := nr_hrac(); i bigint;
begin
  if not exists (select 1 from nr_uzaverka where druh = 'd' and obdobi = nr_dnes() - 1)
     and exists (select 1 from nr_let where t0 < nr_ts(nr_dnes())) then
    perform nr_uzaverka();
  end if;
  if exists (select 1 from nr_let where user_id = u and t0 > now() - interval '2 seconds') then
    return jsonb_build_object('ok', false, 'duvod', 'Příliš rychle za sebou.');
  end if;
  update nr_let set stav = 'opusten' where user_id = u and stav = 'run';
  insert into nr_let(user_id, yr, p0, sc0, rezim) values (u, 1, 0, 0, 'rm') returning id into i;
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
  okoli jsonb; mx_ok int; c_ok int; pd record; pw record;
begin
  select * into l from nr_let where id = p_id for update;
  if not found or l.user_id <> u then return jsonb_build_object('ok', false, 'duvod', 'Neznámý let.'); end if;
  if l.stav <> 'run' then return jsonb_build_object('ok', false, 'duvod', 'Let už je uzavřený.'); end if;
  el := extract(epoch from now() - l.t0);
  p_sum := coalesce(p_sum, '{}'::jsonb);
  if p_pos is null or p_pos < l.p0 or (l.rezim = 'k' and p_pos > 480) or p_pos > 480 * 99
     or (l.rezim = 'k' and l.yr = 1 and p_pos > (floor(l.p0 / 120) + 1) * 120) then
    v_stav := 'x'; v_duvod := 'Neplatný cíl letu';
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
    select max(q.sc1) into mx_ok from nr_let q where q.user_id = u and q.rezim = 'rm' and q.stav = 'ok' and q.t1 >= nr_ts(nr_tyden(nr_dnes()));
    select * into pw from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now() + interval '1 second', false) where user_id = u;
    c_ok := pw.misto;
  end if;

  select * into c_old from nr_celkem() where user_id = u;
  update nr_let set t1 = now(), p1 = case when v_stav = 'x' then null else p_pos end, sc1 = sc, dur = round(el, 1),
                    sum = p_sum, stav = v_stav, duvod = v_duvod
   where id = p_id;
  if v_stav = 'ok' then perform nr_stat_pridej(u, least(fl, el), p_sum); end if;
  if v_stav = 'x' then return jsonb_build_object('ok', false, 'stav', 'x', 'duvod', v_duvod); end if;
  if l.rezim = 'rm' then
    -- odpověď letu Rudého měsíce: skóre, rekord týdne před a po, pořadí v Týdnu (před a po) a v Dni, počet hráčů týdne
    select * into pd from nr_poradi(nr_ts(nr_dnes()), now() + interval '1 second', true) where user_id = u;
    select * into pw from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now() + interval '1 second', false) where user_id = u;
    select count(*) into n_tot from nr_poradi(nr_ts(nr_tyden(nr_dnes())), now() + interval '1 second', false);
    return jsonb_build_object('ok', true, 'stav', v_stav, 'duvod', v_duvod, 'rezim', 'rm', 'skore', sc,
      'rekord', greatest(coalesce(mx_ok, 0), case when v_stav = 'ok' then sc else 0 end), 'rekord_pred', mx_ok,
      'novy_rekord', v_stav = 'ok' and sc > coalesce(mx_ok, 0),
      'tyden_misto', pw.misto, 'tyden_misto_pred', c_ok, 'tyden_posun', pw.posun, 'den_misto', pd.misto, 'den_posun', pd.posun, 'hracu', n_tot);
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
    'den_posun', pd.posun, 'den_misto', pd.misto, 'tyden_posun', pw.posun, 'tyden_misto', pw.misto);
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
language plpgsql stable security definer set search_path = public as $$
declare u uuid := nr_hrac();
begin
  return jsonb_build_object('ted', now(), 'konec_dne', nr_ts(nr_dnes() + 1), 'konec_tydne', nr_ts(nr_tyden(nr_dnes()) + 7),
    'odmeny', (select count(*) from nr_odmena where user_id = u and vyzvednuto is null),
    'kosm', nr_kosm(u), 'nej', nr_stat_poradi(u), 'odmeny_tyden', nr_c('odm_tyden'), 'odm_ucast', nr_c('odm_ucast'),
    'odm_den', nr_c('odm_den'), 'postup_v', nr_c('postup_v'), 'meritko', nr_c('meritko'),
    'ramecek', (select ramecek from nr_profil where user_id = u), 'titul', (select titul from nr_profil where user_id = u),
    'celkem', (select misto from nr_celkem() where user_id = u),
    'rm_tyden', (select max(sc1) from nr_let where user_id = u and rezim = 'rm' and stav = 'ok' and t1 >= nr_ts(nr_tyden(nr_dnes()))));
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
    med = greatest(0, least(coalesce(p_med, med), 34)), updated_at = now()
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
  where o.user_id = nr_hrac() and o.vyzvednuto is null $$;

-- vyzvednutí: vrátí dárky a věci, podruhé nic
create or replace function public.nr_vyzvednout(p_id bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o nr_odmena;
begin
  update nr_odmena set vyzvednuto = now() where id = p_id and user_id = nr_hrac() and vyzvednuto is null returning * into o;
  if not found then return jsonb_build_object('ok', false, 'darky', 0); end if;
  return jsonb_build_object('ok', true, 'darky', o.darky, 'veci', o.veci);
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
    'odmena', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from nr_odmena x));
  delete from nr_zalohy where poznamka is null and at < now() - interval '30 days';
  delete from nr_let where t1 < now() - interval '400 days';
  return 'Záloha nových dat uložena.';
end $$;

-- =====================================================================
-- FUNKCE PRO UČITELE (stránka test/ucitel.html; fungují jen pro účet s rolí teacher)
-- =====================================================================
create or replace function public.nr_u_prehled() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare j jsonb;
begin
  perform nr_u();
  with d as (select distinct user_id, (t0 at time zone 'Europe/Prague')::date as d from nr_let where stav in ('ok', 'k')),
       f as (select user_id, min(d) as d0 from d group by user_id)
  select jsonb_build_object(
    'hracu', (select count(*) from profiles where role <> 'teacher'),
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
    case when l.rezim = 'rm' then 'Rudý měsíc · kolo ' || (floor(coalesce(l.p1, 0) / 480) + 1) else nr_nejdal_txt(l.yr, l.p1) end,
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
  if char_length(p_heslo) < 4 then return 'Heslo má mít aspoň 4 znaky.'; end if;
  update auth.users set encrypted_password = extensions.crypt('gy:' || p_heslo || ':' || v_slug, extensions.gen_salt('bf')), updated_at = now()
   where email = v_slug || '@hrac.gymnasion.app';
  get diagnostics n = row_count;
  if n = 0 then return 'Hráč neexistuje.'; end if;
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

-- ---------- KDO SMÍ CO VOLAT ----------
do $$ declare f text; begin
  for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'nr\_%' loop
    execute 'revoke all on function ' || f || ' from public, anon, authenticated';
  end loop;
end $$;
grant execute on function public.nr_minuly_tyden(), public.nr_let_start(int, int), public.nr_let_konec(bigint, numeric, jsonb), public.nr_rm_start(),
  public.nr_zebricek(text), public.nr_info(), public.nr_profil_uloz(text, text, text, int, int), public.nr_karta(text),
  public.nr_postup_uloz(jsonb, int, bigint), public.nr_postup_nacti(), public.nr_postup_smaz(), public.nr_odmeny(), public.nr_vyzvednout(bigint),
  public.nr_ucitel(),
  public.nr_u_prehled(), public.nr_u_karantena(), public.nr_u_rozhodni(bigint, text), public.nr_u_konce(int),
  public.nr_u_vysledky(text, date), public.nr_u_ucty(), public.nr_u_hrac(text), public.nr_u_heslo(text, text),
  public.nr_u_blokovat(text, boolean), public.nr_u_smazat_skore(text), public.nr_u_registrace(boolean), public.nr_u_zaloha(),
  public.nr_u_sin_slavy()
  to authenticated;
grant execute on function public.nr_ucet_je(text) to anon, authenticated;

-- ---------- PLÁNOVAČ (běží od kroku 7b; když chybí, nic se nestane – uzávěrku udělá první let po půlnoci) ----------
do $$ begin
  perform cron.schedule('nr-uzaverka', '5 * * * *', 'select public.nr_uzaverka()');
  perform cron.schedule('nr-zaloha', '20 2 * * *', 'select public.nr_zaloha()');
exception when others then raise notice 'Plánovač není dostupný: %', sqlerrm;
end $$;

select 'Hotovo. Noční rozvážka – server krok 8 je nainstalovaný.' as vysledek;
