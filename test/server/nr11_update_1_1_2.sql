-- =====================================================================
-- VÁNOČNÍ ROZVÁŽKA – update 1.1.2, všechno pro server v jednom souboru: hra bez účtu a převod postupu do účtu, medaile za roky
-- a výzvy, barvy raket, Dračí křídla a Lodní dělo.
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody. Nic se nemaže.
-- Pustit PŘI nahrání hry 1.1.2 (po nr10, který už běží). Do té doby nová hra nové věci jen ukazuje („Brzy“, „Odměna po aktualizaci hry“).
-- Soubor je výtah z nr8_server.sql (vyrábí ho test/server/test/nr11-vyrob.py). Stejně poslouží i celý nr8_server.sql.
-- =====================================================================

-- K92 (27. 12.): kos + rocket:draci a rocket:delo; barvy = barvy pohonů ("rocket:<pohon>:<barva>": cena), kupují se druhem 'barva'
-- K92 (27. 12.): jedna medaile za každý rok – home = rok 1, yr1…yr5 = roky 2, 3, 4, 5 a 7 (stará id, vyšší odměny), yr6 = rok 6 (nová);
-- výzvy na jedno splnění vvzd…vdec. p1 až p3 (konce pasáží roku 1) hra už nenabízí, v ceníku zůstávají pro dřív splněné a starší hru.
create or replace function public.nr_pen_cenik() returns jsonb language sql immutable as
$c$ select '{"up":{"mag":[150,400,1000,2400,5000],"x2":[150,400,1000,2400,5000],"sled":[180,450,1100,2600,5400],"gval":[200,500,1200,2800,5800],"met":[200,500,1200,2800,5800]},"one":{"head":80,"sh":[120,500]},"rev":[150,450,1350],"gad":{"bag2":4000,"cap":5000,"glove":5000,"star":6000,"coat":6000,"bell":8000,"bomb":10000},"kos":{"char:santaB":1500,"char:santaG":1500,"char:peng":9000,"char:robot":12000,"char:astro":30000,"char:ninja":36000,"char:elf":5000,"char:snow":8000,"char:mumie":15000,"char:ghost":24000,"char:medved":9000,"char:sob2":8000,"char:pernik2":5000,"char:cert":24000,"char:rytir":30000,"char:pirat":36000,"rocket:jet":1500,"rocket:prop":1500,"rocket:twin":8000,"rocket:wing":8000,"rocket:star":24000,"rocket:hul":8000,"rocket:draci":24000,"rocket:delo":24000,"trail:snow":1500,"trail:conf":1500,"trail:stars":8000,"trail:gifts":8000,"trail:aur":24000,"trail:cukr":8000,"trail:silv":24000},"barvy":{"rocket:rk:modra":1000,"rocket:rk:zelena":1000,"rocket:rk:fialova":1500,"rocket:rk:ruzova":1500,"rocket:rk:cerna":2500,"rocket:jet:ledova":1000,"rocket:jet:tyrkys":1000,"rocket:jet:oranz":1000,"rocket:jet:cerna":2500,"rocket:prop:ledova":1000,"rocket:prop:zelena":1000,"rocket:prop:zlata":2000,"rocket:twin:ledova":1000,"rocket:twin:fialova":1500,"rocket:twin:zlata":2000,"rocket:twin:cerna":2500,"rocket:wing:ledova":1000,"rocket:wing:zelena":1000,"rocket:wing:ruzova":1500,"rocket:wing:zlata":2000,"rocket:star:ledova":1000,"rocket:star:tyrkys":1000,"rocket:star:fialova":1500,"rocket:star:zlata":2000,"rocket:hul:zelena":1000,"rocket:hul:ruzova":1500,"rocket:draci:zelena":1000,"rocket:draci:ledova":1000,"rocket:draci:fialova":1500,"rocket:draci:cerna":2500,"rocket:delo:cervena":1000,"rocket:delo:tyrkys":1000,"rocket:delo:zlata":2000},"lim":{"char:elf":"2027-01-15","char:snow":"2027-01-15","char:sob2":"2027-01-15","char:pernik2":"2027-01-15","rocket:hul":"2027-01-15","trail:cukr":"2027-01-15"},"denni":[150,200,300,400,500,700,1500],"lvl":{"z":100,"k":50,"max":1000},"col":{"z":200,"k":150,"po":3,"ach":4},"cil":{"kap":250,"domov":1000,"rok":1500},"med":{"p1":200,"p2":400,"p3":600,"home":3000,"yr1":5000,"yr2":8000,"yr3":12000,"yr4":16000,"yr6":20000,"yr5":25000,"vvzd":1500,"vtes":2000,"vkom":2000,"vrm":2500,"vbez":3000,"vukl":3000,"vhol":4000,"vdec":6000,"lv1":300,"lv2":1000,"lv3":3000,"lv4":5000,"lv5":10000,"dm1":200,"dm2":600,"dm3":1500,"dm4":3000,"dm5":7000,"st1":200,"st2":600,"st3":1500,"st4":3000,"st5":7000,"gt1":150,"gt2":800,"gt3":3000,"gt4":6000,"gt5":13000,"ch1":150,"ch2":800,"ch3":3000,"ch4":4500,"ch5":9000,"nr1":150,"nr2":800,"nr3":3000,"nr4":4500,"nr5":9000,"rw1":150,"rw2":800,"rw3":3000,"rw4":4500,"rw5":9000,"g11":150,"g12":500,"g13":2000,"g14":4000,"g15":8000,"fl1":100,"fl2":500,"fl3":2000,"fl4":4000,"fl5":8000}}'::jsonb $c$;

-- ms = kolik stupňů medailí ceník zná (K46: 5); podle toho hra nabídne vyzvednutí 4. a 5. stupně
-- kv = verze ceníku (K92: 2 = zná barvy pohonů a pohony draci a delo); hra bez ní nové věci ukáže jako „Brzy“
-- mv = verze ceníku medailí (K92: 2 = medaile za roky s novými odměnami + výzvy); hra je bez mv >= 2 nenabídne k vyzvednutí
create or replace function public.nr_pen_json(p_uid uuid) returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object('d', darky, 'own', own, 'gad', gad, 'up', up, 'one', one, 'col', col, 'ms', 5, 'kv', 2, 'mv', 2,
    'med', (select coalesce(jsonb_agg(k), '[]') from jsonb_object_keys(med) k))   -- K53: vyplacené stupně medailí
  from nr_penize where user_id = p_uid $$;

-- K92: yr = roky 2, 3, 4, 5, 7 a 6 (v tomto pořadí: yr1…yr5 jsou stará id, yr6 přibyl). Výzvy (v…) mají práh 1; co o nich server ví,
-- je v nr_med_ma (V92N ve hře: 60 s bez země, 6 těsných průletů v úseku, 8 komínů za sebou, 20 dárků v úseku, 120 s Rudého měsíce).
create or replace function public.nr_med_prahy() returns jsonb language sql immutable as
$p$ select '{"p1":[1],"p2":[1],"p3":[1],"home":[1],"yr":[2,3,4,5,7,6],"vvzd":[1],"vtes":[1],"vkom":[1],"vrm":[1],"vbez":[1],"vukl":[1],"vhol":[1],"vdec":[1],"lv":[5,10,20,50,120],"dm":[3,7,15,30,75],"st":[3,7,14,30,60],"gt":[4000,15000,50000,180000,600000],"ch":[100,350,1000,3500,12000],"nr":[100,400,1200,4000,12000],"rw":[150,600,2000,7000,25000],"g1":[400,800,1400,2000,2600],"fl":[50,200,700,2200,7000],"hv":{"z":20,"k":5,"max":80,"let":6,"dm":5}}'::jsonb $p$;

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

-- nákup: nově i barvy pohonů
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

-- záchytné body roků: rok 7 má nově bod v polovině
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

-- smí hráč startovat z (rok, pozice)? Nově počítá i s převzatým postupem.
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

revoke all on function public.nr_ucet_prevod(jsonb) from public, anon, authenticated;
grant execute on function public.nr_ucet_prevod(jsonb) to authenticated;


insert into public.nr_cfg(k, v) values ('server_at', to_jsonb(now())) on conflict (k) do update set v = excluded.v;
notify pgrst, 'reload schema';

select 'Hotovo. Medaile: ' || (select count(*) from jsonb_object_keys(public.nr_pen_cenik()->'med')) || ' v ceníku, rok 1 = '
       || (public.nr_pen_cenik()->'med'->>'home') || ' dárků.' as vysledek;
