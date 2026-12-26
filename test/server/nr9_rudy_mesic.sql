-- =====================================================================
-- VÁNOČNÍ ROZVÁŽKA – update 1.1: nový Rudý měsíc (pravidla verze 2), mety týdne a první let dne
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody.
-- Co dělá: kola Rudého měsíce mají 2 minuty a skóre se počítá nově (jen z uletěného času). Lety podle starých pravidel
-- z rozehraného týdne se do tabulek Týden a Dnes přestanou počítat = tento týden začíná pro všechny od nuly.
-- Navíc (K84): za nejlepší let týdne tři mety (Bronz, Stříbro, Zlato) a za první let dne malý dárek; připisuje je server.
-- Nic se nemaže: lety zůstávají v databázi, série dní, dárky, postup v příběhu ani starší týdny se nemění.
-- Soubor je výtah z nr8_server.sql (vyrábí ho test/server/test/nr9-vyrob.py). Stejně poslouží i celý nr8_server.sql.
-- =====================================================================

-- K82: verze pravidel Rudého měsíce, podle kterých se let hrál (1 = do 26. 12. 2026: kolo 480 s, 2 = kola po 120 s, obtížnost podle času)
alter table public.nr_let add column if not exists pv int not null default 1;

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

-- pořadí Týdne a Dne: jen lety podle platných pravidel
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

-- konec letu: let otevřený podle starých pravidel se nepočítá; rekord týdne jen z platných letů; mety a první let dne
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

-- nr_info: hlásí verzi pravidel (rm_v), rekord týdne jen z platných letů a stav met (rm_mety)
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

-- učitel: kolo Rudého měsíce má u nových letů 120 s; schválený let z karantény dostane mety dodatečně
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

-- kdo smí co volat (nové funkce jsou vnitřní, hra volá jen nr_rm_start)
revoke all on function public.nr_rm_v(), public.nr_rm_od(), public.nr_rm_plati(int, timestamptz), public.nr_skore_rm(numeric), public.nr_rm_start(int),
  public.nr_rm_mety_stav(uuid), public.nr_rm_bonus(uuid, bigint) from public, anon, authenticated;
grant execute on function public.nr_rm_start(int) to authenticated;

insert into public.nr_cfg(k, v) values ('server_at', to_jsonb(now())) on conflict (k) do update set v = excluded.v;
notify pgrst, 'reload schema';

select 'Hotovo. Rudý měsíc: pravidla verze ' || public.nr_rm_v() || ', tabulka Týden se počítá od '
       || to_char(public.nr_rm_od() at time zone 'Europe/Prague', 'DD.MM.YYYY HH24:MI') || '. Mety týdne: '
       || jsonb_array_length(public.nr_c('rm_mety')) || '.' as vysledek;
