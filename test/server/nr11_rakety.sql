-- K92 (27. 12. 2026): barvy pohonů a dva nové pohony (Dračí křídla, Lodní dělo).
-- Jen to nové z nr8_server.sql; jde pustit opakovaně (create or replace). Pustit po nr10_rudy_mesic_v3.sql.
-- 1) ceník: kos + rocket:draci, rocket:delo; nový oddíl barvy   2) stav peněženky hlásí kv = 2 (hra podle toho nové věci prodává)
-- 3) nákup druhem 'barva'

-- ceník: přepsaný z test/hra.html (penCenik); test/nastroje/test29.js hlídá, že se shoduje
-- K92 (27. 12.): kos + rocket:draci a rocket:delo; barvy = barvy pohonů ("rocket:<pohon>:<barva>": cena), kupují se druhem 'barva'
create or replace function public.nr_pen_cenik() returns jsonb language sql immutable as
$c$ select '{"up":{"mag":[150,400,1000,2400,5000],"x2":[150,400,1000,2400,5000],"sled":[180,450,1100,2600,5400],"gval":[200,500,1200,2800,5800],"met":[200,500,1200,2800,5800]},"one":{"head":80,"sh":[120,500]},"rev":[150,450,1350],"gad":{"bag2":4000,"cap":5000,"glove":5000,"star":6000,"coat":6000,"bell":8000,"bomb":10000},"kos":{"char:santaB":1500,"char:santaG":1500,"char:peng":9000,"char:robot":12000,"char:astro":30000,"char:ninja":36000,"char:elf":5000,"char:snow":8000,"char:mumie":15000,"char:ghost":24000,"char:medved":9000,"char:sob2":8000,"char:pernik2":5000,"char:cert":24000,"char:rytir":30000,"char:pirat":36000,"rocket:jet":1500,"rocket:prop":1500,"rocket:twin":8000,"rocket:wing":8000,"rocket:star":24000,"rocket:hul":8000,"rocket:draci":24000,"rocket:delo":24000,"trail:snow":1500,"trail:conf":1500,"trail:stars":8000,"trail:gifts":8000,"trail:aur":24000,"trail:cukr":8000,"trail:silv":24000},"barvy":{"rocket:rk:modra":1000,"rocket:rk:zelena":1000,"rocket:rk:fialova":1500,"rocket:rk:ruzova":1500,"rocket:rk:cerna":2500,"rocket:jet:ledova":1000,"rocket:jet:tyrkys":1000,"rocket:jet:oranz":1000,"rocket:jet:cerna":2500,"rocket:prop:ledova":1000,"rocket:prop:zelena":1000,"rocket:prop:zlata":2000,"rocket:twin:ledova":1000,"rocket:twin:fialova":1500,"rocket:twin:zlata":2000,"rocket:twin:cerna":2500,"rocket:wing:ledova":1000,"rocket:wing:zelena":1000,"rocket:wing:ruzova":1500,"rocket:wing:zlata":2000,"rocket:star:ledova":1000,"rocket:star:tyrkys":1000,"rocket:star:fialova":1500,"rocket:star:zlata":2000,"rocket:hul:zelena":1000,"rocket:hul:ruzova":1500,"rocket:draci:zelena":1000,"rocket:draci:ledova":1000,"rocket:draci:fialova":1500,"rocket:draci:cerna":2500,"rocket:delo:cervena":1000,"rocket:delo:tyrkys":1000,"rocket:delo:zlata":2000},"lim":{"char:elf":"2027-01-15","char:snow":"2027-01-15","char:sob2":"2027-01-15","char:pernik2":"2027-01-15","rocket:hul":"2027-01-15","trail:cukr":"2027-01-15"},"denni":[150,200,300,400,500,700,1500],"lvl":{"z":100,"k":50,"max":1000},"col":{"z":200,"k":150,"po":3,"ach":4},"cil":{"kap":250,"domov":1000,"rok":1500},"med":{"p1":200,"p2":400,"p3":600,"home":1000,"yr1":2000,"yr2":4000,"yr3":7000,"yr4":12000,"yr5":20000,"lv1":300,"lv2":1000,"lv3":3000,"lv4":5000,"lv5":10000,"dm1":200,"dm2":600,"dm3":1500,"dm4":3000,"dm5":7000,"st1":200,"st2":600,"st3":1500,"st4":3000,"st5":7000,"gt1":150,"gt2":800,"gt3":3000,"gt4":6000,"gt5":13000,"ch1":150,"ch2":800,"ch3":3000,"ch4":4500,"ch5":9000,"nr1":150,"nr2":800,"nr3":3000,"nr4":4500,"nr5":9000,"rw1":150,"rw2":800,"rw3":3000,"rw4":4500,"rw5":9000,"g11":150,"g12":500,"g13":2000,"g14":4000,"g15":8000,"fl1":100,"fl2":500,"fl3":2000,"fl4":4000,"fl5":8000}}'::jsonb $c$;

-- ms = kolik stupňů medailí ceník zná (K46: 5); podle toho hra nabídne vyzvednutí 4. a 5. stupně
-- kv = verze ceníku (K92: 2 = zná barvy pohonů a pohony draci a delo); hra bez ní nové věci ukáže jako „Brzy“
create or replace function public.nr_pen_json(p_uid uuid) returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object('d', darky, 'own', own, 'gad', gad, 'up', up, 'one', one, 'col', col, 'ms', 5, 'kv', 2,
    'med', (select coalesce(jsonb_agg(k), '[]') from jsonb_object_keys(med) k))   -- K53: vyplacené stupně medailí
  from nr_penize where user_id = p_uid $$;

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

-- kontrola po spuštění: má vrátit 33 a 24000
select (select count(*) from jsonb_object_keys(nr_pen_cenik()->'barvy')) as barev, nr_pen_cenik()->'kos'->>'rocket:draci' as draci;
