-- =====================================================================
-- VÁNOČNÍ ROZVÁŽKA – update 1.1.2: medaile (jedna za každý rok s vyšší odměnou, osm výzev)
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody.
-- Pustit PŘI nahrání hry 1.1.2. Do té doby nová hra medaile za roky a výzvy jen ukazuje („Odměna po aktualizaci hry“)
-- a nic za ně nepřipíše; po spuštění je hráč vyzvedne. Stará hra s novým serverem funguje dál (zaplatí se nové částky).
-- Nic se nemaže. Kdo má medaili za rok už vyzvednutou se starou odměnou, rozdíl nedostane (platí se jednou).
-- Soubor je výtah z nr8_server.sql (vyrábí ho test/server/test/nr11-vyrob.py). Stejně poslouží i celý nr8_server.sql.
-- =====================================================================

-- K92 (27. 12.): jedna medaile za každý rok – home = rok 1, yr1…yr5 = roky 2, 3, 4, 5 a 7 (stará id, vyšší odměny), yr6 = rok 6 (nová);
-- výzvy na jedno splnění vvzd…vdec. p1 až p3 (konce pasáží roku 1) hra už nenabízí, v ceníku zůstávají pro dřív splněné a starší hru.
create or replace function public.nr_pen_cenik() returns jsonb language sql immutable as
$c$ select '{"up":{"mag":[150,400,1000,2400,5000],"x2":[150,400,1000,2400,5000],"sled":[180,450,1100,2600,5400],"gval":[200,500,1200,2800,5800],"met":[200,500,1200,2800,5800]},"one":{"head":80,"sh":[120,500]},"rev":[150,450,1350],"gad":{"bag2":4000,"cap":5000,"glove":5000,"star":6000,"coat":6000,"bell":8000,"bomb":10000},"kos":{"char:santaB":1500,"char:santaG":1500,"char:peng":9000,"char:robot":12000,"char:astro":30000,"char:ninja":36000,"char:elf":5000,"char:snow":8000,"char:mumie":15000,"char:ghost":24000,"char:medved":9000,"char:sob2":8000,"char:pernik2":5000,"char:cert":24000,"char:rytir":30000,"char:pirat":36000,"rocket:jet":1500,"rocket:prop":1500,"rocket:twin":8000,"rocket:wing":8000,"rocket:star":24000,"rocket:hul":8000,"trail:snow":1500,"trail:conf":1500,"trail:stars":8000,"trail:gifts":8000,"trail:aur":24000,"trail:cukr":8000,"trail:silv":24000},"lim":{"char:elf":"2027-01-15","char:snow":"2027-01-15","char:sob2":"2027-01-15","char:pernik2":"2027-01-15","rocket:hul":"2027-01-15","trail:cukr":"2027-01-15"},"denni":[150,200,300,400,500,700,1500],"lvl":{"z":100,"k":50,"max":1000},"col":{"z":200,"k":150,"po":3,"ach":4},"cil":{"kap":250,"domov":1000,"rok":1500},"med":{"p1":200,"p2":400,"p3":600,"home":3000,"yr1":5000,"yr2":8000,"yr3":12000,"yr4":16000,"yr6":20000,"yr5":25000,"vvzd":1500,"vtes":2000,"vkom":2000,"vrm":2500,"vbez":3000,"vukl":3000,"vhol":4000,"vdec":6000,"lv1":300,"lv2":1000,"lv3":3000,"lv4":5000,"lv5":10000,"dm1":200,"dm2":600,"dm3":1500,"dm4":3000,"dm5":7000,"st1":200,"st2":600,"st3":1500,"st4":3000,"st5":7000,"gt1":150,"gt2":800,"gt3":3000,"gt4":6000,"gt5":13000,"ch1":150,"ch2":800,"ch3":3000,"ch4":4500,"ch5":9000,"nr1":150,"nr2":800,"nr3":3000,"nr4":4500,"nr5":9000,"rw1":150,"rw2":800,"rw3":3000,"rw4":4500,"rw5":9000,"g11":150,"g12":500,"g13":2000,"g14":4000,"g15":8000,"fl1":100,"fl2":500,"fl3":2000,"fl4":4000,"fl5":8000}}'::jsonb $c$;

-- ms = kolik stupňů medailí ceník zná (K46: 5); podle toho hra nabídne vyzvednutí 4. a 5. stupně
-- mv = verze ceníku medailí (K92: 2 = medaile za roky s novými odměnami + výzvy); hra je bez mv >= 2 nenabídne k vyzvednutí
create or replace function public.nr_pen_json(p_uid uuid) returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object('d', darky, 'own', own, 'gad', gad, 'up', up, 'one', one, 'col', col, 'ms', 5, 'mv', 2,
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

insert into public.nr_cfg(k, v) values ('server_at', to_jsonb(now())) on conflict (k) do update set v = excluded.v;
notify pgrst, 'reload schema';

select 'Hotovo. Medaile: ' || (select count(*) from jsonb_object_keys(public.nr_pen_cenik()->'med')) || ' v ceníku, rok 1 = '
       || (public.nr_pen_cenik()->'med'->>'home') || ' dárků.' as vysledek;
