-- VÁNOČNÍ ROZVÁŽKA – skiny (K96) a přehled hráčů s grafy (K97): nové ceny Rytíře, Piráta a jejich pohonů, mytické postavy a pohony, menší sleva mytických v nabídce dne.
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody. Nic se nemaže, nikomu se nic neodebere.
-- Pustit hned po nahrání hry. Do té doby hra mytické kusy jen ukazuje („Brzy“).

create or replace function public.nr_pen_cenik() returns jsonb language sql immutable as
$c$ select '{"up":{"mag":[150,400,1000,2400,5000],"x2":[150,400,1000,2400,5000],"sled":[180,450,1100,2600,5400],"gval":[200,500,1200,2800,5800],"met":[200,500,1200,2800,5800]},"one":{"head":80,"sh":[120,500]},"rev":[150,450,1350],"gad":{"bag2":4000,"cap":5000,"glove":5000,"star":6000,"coat":6000,"bell":8000,"bomb":10000},"kos":{"char:santaB":1500,"char:santaG":1500,"char:peng":9000,"char:robot":12000,"char:astro":30000,"char:ninja":36000,"char:elf":5000,"char:snow":8000,"char:mumie":15000,"char:ghost":24000,"char:medved":9000,"char:sob2":8000,"char:cert":24000,"char:pernik2":5000,"char:rytir":65000,"char:pirat":60000,"char:ledkral":180000,"char:fenix":200000,"char:hvezd":150000,"rocket:jet":1500,"rocket:prop":1500,"rocket:twin":8000,"rocket:wing":8000,"rocket:star":24000,"rocket:hul":8000,"rocket:draci":45000,"rocket:delo":45000,"rocket:boure":150000,"rocket:ohnkr":150000,"rocket:mlhov":100000,"trail:snow":1500,"trail:conf":1500,"trail:stars":8000,"trail:gifts":8000,"trail:aur":24000,"trail:cukr":8000,"trail:silv":24000},"barvy":{"rocket:rk:modra":1000,"rocket:rk:zelena":1000,"rocket:rk:fialova":1500,"rocket:rk:ruzova":1500,"rocket:rk:cerna":2500,"rocket:jet:ledova":1000,"rocket:jet:tyrkys":1000,"rocket:jet:oranz":1000,"rocket:jet:cerna":2500,"rocket:prop:ledova":1000,"rocket:prop:zelena":1000,"rocket:prop:zlata":2000,"rocket:twin:ledova":1000,"rocket:twin:fialova":1500,"rocket:twin:zlata":2000,"rocket:twin:cerna":2500,"rocket:wing:ledova":1000,"rocket:wing:zelena":1000,"rocket:wing:ruzova":1500,"rocket:wing:zlata":2000,"rocket:star:ledova":1000,"rocket:star:tyrkys":1000,"rocket:star:fialova":1500,"rocket:star:zlata":2000,"rocket:hul:zelena":1000,"rocket:hul:ruzova":1500,"rocket:draci:zelena":1000,"rocket:draci:ledova":1000,"rocket:draci:fialova":1500,"rocket:draci:cerna":2500,"rocket:delo:cervena":1000,"rocket:delo:tyrkys":1000,"rocket:delo:zlata":2000},"lim":{"char:elf":"2027-01-15","char:snow":"2027-01-15","char:sob2":"2027-01-15","char:pernik2":"2027-01-15","rocket:hul":"2027-01-15","trail:cukr":"2027-01-15"},"denni":[150,200,300,400,500,700,1500],"lvl":{"z":100,"k":50,"max":1000},"col":{"z":200,"k":150,"po":3,"ach":6},"cil":{"kap":250,"domov":1000,"rok":1500},"med":{"p1":200,"p2":400,"p3":600,"home":3000,"yr1":5000,"yr2":8000,"yr3":12000,"yr4":16000,"yr6":20000,"yr5":25000,"vvzd":1500,"vtes":2000,"vkom":2000,"vrm":2500,"vbez":3000,"vukl":3000,"vhol":4000,"vdec":6000,"lv1":300,"lv2":1000,"lv3":3000,"lv4":5000,"lv5":10000,"dm1":200,"dm2":600,"dm3":1500,"dm4":3000,"dm5":7000,"st1":200,"st2":600,"st3":1500,"st4":3000,"st5":7000,"gt1":150,"gt2":800,"gt3":3000,"gt4":6000,"gt5":13000,"ch1":150,"ch2":800,"ch3":3000,"ch4":4500,"ch5":9000,"nr1":150,"nr2":800,"nr3":3000,"nr4":4500,"nr5":9000,"rw1":150,"rw2":800,"rw3":3000,"rw4":4500,"rw5":9000,"g11":150,"g12":500,"g13":2000,"g14":4000,"g15":8000,"fl1":100,"fl2":500,"fl3":2000,"fl4":4000,"fl5":8000}}'::jsonb $c$;

-- ms = kolik stupňů medailí ceník zná (K46: 5); podle toho hra nabídne vyzvednutí 4. a 5. stupně
-- kv = verze ceníku (K92: 2 = zná barvy pohonů a pohony draci a delo); hra bez ní nové věci ukáže jako „Brzy“
-- mv = verze ceníku medailí (K92: 2 = medaile za roky s novými odměnami + výzvy); hra je bez mv >= 2 nenabídne k vyzvednutí
create or replace function public.nr_pen_json(p_uid uuid) returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object('d', darky, 'own', own, 'gad', gad, 'up', up, 'one', one, 'col', col, 'ms', 5, 'kv', 3, 'mv', 2,
    'med', (select coalesce(jsonb_agg(k), '[]') from jsonb_object_keys(med) k))   -- K53: vyplacené stupně medailí
  from nr_penize where user_id = p_uid $$;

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

revoke all on function public.nr_host_let(jsonb), public.nr_u_js(text), public.nr_u_stat(int), public.nr_u_hraci(), public.nr_u_detail(uuid) from public, anon, authenticated;
grant execute on function public.nr_host_let(jsonb) to anon, authenticated;   -- K97
grant execute on function public.nr_u_stat(int), public.nr_u_hraci(), public.nr_u_detail(uuid) to authenticated;   -- K97

update public.nr_cfg set v = jsonb_set(v, '{slevy}', '[[5000,30,35],[15000,25,30],[100000,20,25],[null,10,15]]')
  where k = 'nab' and v->'slevy' = '[[5000,30,35],[15000,25,30],[null,20,25]]'::jsonb;
notify pgrst, 'reload schema';

select 'Hotovo. Hvězdný Santa: ' || (public.nr_pen_cenik()->'kos'->>'char:hvezd') || ' dárků, Rytíř: '
       || (public.nr_pen_cenik()->'kos'->>'char:rytir') || ' dárků.' as vysledek;
