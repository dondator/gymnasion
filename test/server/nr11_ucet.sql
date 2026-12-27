-- =====================================================================
-- VÁNOČNÍ ROZVÁŽKA – update 1.1.2: hra bez účtu jako výchozí cesta, převod postupu hosta do nového účtu (K92-ucet)
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody. Nic se nemaže.
-- Co dělá: 1) nová tabulka nr_prevod a nastavení 'prevod' v nr_cfg; 2) funkce nr_ucet_prevod (hra ji zavolá jednou po založení
-- účtu hráčem, který předtím hrál bez účtu); 3) start letu (nr_start_ok) uzná postup převzatý z hraní bez účtu (jen 1. rok);
-- 4) „Začít od nuly“ smaže i převzatý postup. Bez tohoto souboru hra funguje dál, jen se hostovi do účtu nepřenesou dárky
-- a koupené věci (hra to zkouší znovu 7 dní od založení účtu).
-- Soubor je výtah z nr8_server.sql (vyrábí ho test/server/test/nr11-ucet-vyrob.py). Stejně poslouží i celý nr8_server.sql.
-- =====================================================================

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

select 'Hotovo. Převod postupu hosta do nového účtu je zapnutý: ' || (public.nr_c('prevod'))::text as vysledek;
