-- K34: ukázková data pro snímek přehledu učitele (jen místní databáze; spustit po ukazka.sql): zdroje, lety, zprávy, známky
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_ohlas restart identity;
insert into auth.users(id, email) values ('00000000-0000-0000-0000-0000000000ff', 'ucitel@skola.cz') on conflict do nothing;
insert into profiles(id, role, display_name, login_slug) values ('00000000-0000-0000-0000-0000000000ff', 'teacher', 'Učitel', 'ucitel') on conflict do nothing;
insert into auth.users(id, email) select ('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'))::uuid, 'h' || i || '@hrac.gymnasion.app' from generate_series(1, 22) i;
insert into profiles(id, role, display_name, login_slug, created_at) select ('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'))::uuid, 'guest', 'Hráč ' || i, 'hrac' || i, now() - interval '12 days' from generate_series(1, 22) i;
insert into nr_profil(user_id) select id from profiles where role <> 'teacher' on conflict do nothing;
update nr_profil p set zdroj = case when right(p.user_id::text, 2)::int % 5 in (0, 1) then 'trida-2a' when right(p.user_id::text, 2)::int % 5 = 2 then 'instagram' else 'kamaradi' end
  where p.user_id::text like '%01__';
-- nová vlna: i letů po dnech, různě daleko; 4 hráči se jen registrovali
insert into nr_let(user_id, yr, p0, sc0, p1, sc1, stav, t0, t1, dur, rezim)
select z.u, z.yr, 0, 0, z.p, 1000, 'ok', z.kdy, z.kdy + interval '3 min', z.p, z.rz
from (select ('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'))::uuid as u, case when i > 12 and n % 3 = 0 then 2 + (i + n) % 5 else 1 end as yr,
        case when i > 12 and n % 3 = 0 then (i * 53 + n * 97 + d * 31) % 470 + 5 else 15 + (i * 17 + n * 29 + d * 11) % least(465, 40 + i * 22) end as p,
        now() - make_interval(days => d, mins => 5 + n * 6) as kdy, 'k' as rz
      from generate_series(1, 18) i, generate_series(0, 9) d, generate_series(1, 3 + i % 6) n where d = 9 or (d in (8, 1) and i % 3 <> 0) or (i % 4 = 0 and d < 5)) z;
insert into nr_let(user_id, yr, p0, sc0, p1, sc1, stav, t0, t1, dur, rezim)
select ('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'))::uuid, 1, 0, 0, (i * i * 37 + n * 90) % 1500 + 40, 5000, 'ok', now() - make_interval(hours => i + n), now() - make_interval(hours => i + n), 200, 'rm'
from generate_series(5, 18) i, generate_series(1, 3) n;
insert into nr_let(user_id, yr, p0, sc0, p1, sc1, stav, t0, t1, dur) select '00000000-0000-0000-0000-000000000118', 1, 440, 0, 480, 9000, 'ok', now() - interval '2 days', now() - interval '2 days', 40;
insert into nr_ohlas(user_id, at, druh, znamka, kolo, text, ctx)
select ('00000000-0000-0000-0000-0000000001' || lpad(x.i::text, 2, '0'))::uuid, now() - make_interval(hours => x.h), x.dr, x.z, x.k, x.tx,
  jsonb_build_object('verze', 'K34', 'rok', 1 + x.i / 9, 'kap', 1 + x.i % 4, 'pul', 1 + x.i % 2, 'let', x.i * 9, 'w', case when x.i % 2 = 0 then 844 else 1280 end, 'h', case when x.i % 2 = 0 then 390 else 720 end, 'dotyk', x.i % 2 = 0, 'ua', 'Mozilla/5.0 (ukázka)')
from (values (12, 2, 'napad', null, null, 'Líbilo by se mi závodit s kamarádem ve stejném levelu.'), (7, 5, 'chyba', null, null, 'Ve městě mi jednou zůstala cedule viset přes komín a nešlo doručit dárek.'),
 (16, 9, 'bavi', 3, 1, 'Nejlepší je město.'), (3, 20, 'pochvala', null, null, 'Krampus je super, ta scéna na konci mě rozesmála.'), (9, 26, 'napad', null, null, 'Víc postav, třeba tučňák s čepicí.'), (14, 30, 'bavi', 1, 1, 'Druhá kapitola je moc těžká.'),
 (4, 40, 'bavi', 3, 1, null), (8, 44, 'bavi', 3, 1, null), (12, 50, 'bavi', 2, 1, null), (10, 55, 'bavi', 3, 1, null), (18, 60, 'bavi', 2, 1, null), (18, 3, 'bavi', 3, 2, null), (16, 1, 'bavi', 3, 2, null)) x(i, h, dr, z, k, tx);
