-- Vymyšlená data pro snímky přehledu hráčů (jen místní databáze): 26 hráčů za 30 dní + hraní bez účtu
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil, nr_penize, nr_pen_pohyb, nr_ohlas, nr_host restart identity cascade;
delete from profiles; delete from auth.users;
select setseed(0.42);
insert into nr_cfg(k, v) values ('spusteno', to_jsonb(now() - interval '40 days')) on conflict (k) do update set v = excluded.v;
create temp table h as select i, ('00000000-0000-0000-0000-0000000000' || lpad(i::text, 2, '0'))::uuid as id, jm, (random() * random() * 26)::int as od, 0.25 + random() * 0.7 as pil, 0.6 + random() * 1.6 as um
  from unnest(array['Kometa7','sněženka','Turbo Bob','Ondra22','Lvice','Hugo','Bára','Kuba','Týna','Mája','Vojta','Lucie','Petr','Anna','Filip','Klára','Matyáš','Eliška','Adam','Nela','Tomáš','Zuza','Jindra','Ema','Vilda','Róza']) with ordinality x(jm, i);
insert into auth.users(id, email) select id, i || '@hrac.gymnasion.app' from h;
insert into auth.users(id, email) values ('00000000-0000-0000-0000-0000000000ff', 'ucitel@skola.cz');
insert into profiles(id, role, display_name, login_slug, created_at) select id, 'guest', jm, 'h' || i, now() - make_interval(days => od, hours => 3) from h;
insert into profiles(id, role, display_name, login_slug) values ('00000000-0000-0000-0000-0000000000ff', 'teacher', 'Učitel', 'ucitel');
do $$ declare q record; d int; k int; p0 int; p1 numeric; y int; m int; t timestamptz; z int; kdy text[] := array['ch','ic0','ic1','cc1','ic2','lt','bob','mg']; w text; begin
  for q in select * from h loop y := 1; m := 0; z := 0;
    for d in reverse q.od..0 loop
      if d = q.od or random() < q.pil * power(0.97, q.od - d) then
        for k in 1..(2 + random() * 12)::int loop
          p0 := case when y = 1 then (m / 40) * 40 else (m / 120) * 120 end; p1 := least(480, p0 + 4 + (-ln(1 - random() * 0.98)) * 42 * q.um / (1 + y * 0.15)); if y = 1 then p1 := least(p1, (p0 / 120 + 1) * 120); end if;
          t := ((nr_dnes() - d)::timestamp + make_interval(hours => (array[8,10,13,14,15,16,16,17,17,18,18,19,20])[1 + (random() * 12)::int], mins => (random() * 59)::int, secs => k)) at time zone 'Europe/Prague'; continue when t > now();
          w := kdy[1 + (random() * 3)::int + least(4, p0 / 120)];
          insert into nr_let(user_id, rezim, pv, yr, p0, p1, sc1, stav, t0, t1, dur, sum) values (q.id, 'k', 2, y, p0, round(p1, 1), nr_skore(y, p1), 'ok', t, t + make_interval(secs => p1 - p0), p1 - p0, jsonb_build_object('g', ((p1 - p0) * 6)::int, 'kd', case when p1 < 480 and p1::int % 120 <> 0 then w end));
          insert into nr_pen_pohyb(user_id, at, druh, castka) values (q.id, t, 'let', ((p1 - p0) * 6)::int); z := z + ((p1 - p0) * 6)::int;
          m := greatest(m, p1::int); if m >= 480 and y < 7 then y := y + 1; m := 0; insert into nr_pen_pohyb(user_id, at, druh, castka) values (q.id, t, 'med', 1500 * y); z := z + 1500 * y; end if;
          if random() < 0.12 and y > 1 then insert into nr_let(user_id, rezim, pv, yr, p0, p1, sc1, stav, t0, t1, dur, sum) values (q.id, 'rm', 2, 1, 0, (20 + random() * 90)::int, 1000, 'ok', t + interval '9 min', t + interval '10 min', 60, '{"g":200,"kd":"ch"}'); end if;
          if z > 900 and random() < 0.3 then declare v jsonb := (array['{"druh":"up","id":"mag"}','{"druh":"up","id":"x2"}','{"druh":"one","id":"head"}','{"druh":"kos","id":"char:santaB"}','{"druh":"up","id":"gval"}','{"druh":"kos","id":"trail:snow"}','{"druh":"one","id":"sh"}','{"druh":"barva","id":"rocket:rk:modra"}'])[1 + (random() * 7)::int]::jsonb; c int := least(z, 200 + (random() * 1300)::int); begin
            insert into nr_pen_pohyb(user_id, at, druh, castka, info) values (q.id, t + interval '1 min', 'nakup', -c, v); z := z - c; end; end if;
        end loop;
        insert into nr_pen_pohyb(user_id, at, druh, castka) values (q.id, now() - make_interval(days => d), 'denni', 150); z := z + 150;
      end if;
    end loop;
    insert into nr_penize(user_id, darky, own, up) values (q.id, greatest(z, 0), '["char:santaB","trail:snow"]', '{"mag":2,"x2":1}') on conflict (user_id) do update set darky = excluded.darky, own = excluded.own, up = excluded.up;
    insert into nr_profil(user_id, look, lvl, med) values (q.id, (array['{"c":"santa","p":"rk"}','{"c":"santa","cv":"blue","p":"jet"}','{"c":"elf","p":"rk"}','{"c":"peng","p":"prop"}'])[1 + (random() * random() * 3.4)::int], 1 + (random() * 14)::int, (random() * 12)::int) on conflict (user_id) do update set look = excluded.look;
  end loop;
  for d in reverse 9..0 loop for k in 1..(7 + random() * 8 + (9 - d) / 2)::int loop declare n int := 1 + (random() * random() * 16)::int; dd int; i int; mm text[]; begin
    for dd in 0..least(d, 6) loop exit when dd > 0 and random() > 0.3; for i in 1..n loop mm := '{}'; p1 := round((4 + (-ln(1 - random() * 0.98)) * 34)::numeric, 1);
      if dd = 0 and i = 10 then mm := mm || 'let10'::text; end if; if dd = 0 and i = 6 and random() < 0.6 then mm := mm || 'ves'::text; end if; if dd = 1 and i = 4 and random() < 0.3 then mm := mm || 'rok1'::text; end if;
      insert into nr_host(at, den, n, d, prvni, stary, yr, p0, p1, rm, kd, dotyk, m) values (((nr_dnes() - d + dd)::timestamp + make_interval(hours => 13 + (random() * 7)::int)) at time zone 'Europe/Prague', nr_dnes() - d + dd, dd * n + i, dd, i = 1, false, 1, 0, least(120, p1), false, kdy[1 + (random() * 3)::int], true, mm);
    end loop; end loop; end; end loop; end loop;
end $$;
insert into nr_let(user_id, yr, p0, p1, sc1, stav, duvod, t0, t1, dur, sum) values ('00000000-0000-0000-0000-000000000006', 1, 0, 100, 90000, 'k', 'Mačkání příliš pravidelné', now() - interval '3 hours', now() - interval '3 hours', 100, '{"g":300}');
insert into nr_ohlas(user_id, at, druh, text, ctx) values ('00000000-0000-0000-0000-000000000002', now() - interval '2 hours', 'napad', 'Chtěla bych létat s kočkou.', '{"rok":3,"kap":2,"let":131,"verze":"1.1.2"}'), ('00000000-0000-0000-0000-000000000003', now() - interval '1 day', 'chyba', 'Zmizel mi zvuk po hovoru <b>x</b>.', '{"rok":2,"kap":4}');
insert into nr_ohlas(user_id, druh, znamka, kolo) select id, 'bavi', 1 + (random() * 2)::int, 1 from h where i < 18;
