-- Ukázková data pro snímky oken (jen místní databáze): 18 hráčů, tento i minulý týden, odměny, statistiky
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil restart identity cascade;
delete from profiles; delete from auth.users;
update nr_cfg set v = '"posun"' where k = 'meritko';
with h(i, jm, ch, cv, pk, lv) as (values
 (1,'Bára','elf','green','sack',24),(2,'Kuba','robot','grey','rk',19),(3,'Týna','peng',null,'prop',21),(4,'Ondra','ninja','black','rk',16),
 (5,'Mája','astro','white','tanks',15),(6,'Vojta','skel',null,'bat',14),(7,'Lucie','snow',null,'soda',13),(8,'Petr','zomb',null,'rk',12),
 (9,'Anna','alien',null,'ufo',12),(10,'Filip','santa','blue','rk',11),(11,'Klára','elf','red','rk',11),(12,'Matyáš','ninja','red','rk',11),
 (13,'Eliška','astro','orange','rk',9),(14,'Dodo','santa','red','rk',7),(15,'Adam','skel',null,'rk',8),(16,'Nela','snow',null,'rk',6),
 (17,'Tomáš','robot','gold','rk',5),(18,'Zuza','peng',null,'rk',4))
, u as (insert into auth.users(id, email) select ('00000000-0000-0000-0000-0000000000' || lpad(i::text, 2, '0'))::uuid, jm || '@hrac.gymnasion.app' from h returning id)
insert into profiles(id, role, display_name, login_slug) select ('00000000-0000-0000-0000-0000000000' || lpad(i::text, 2, '0'))::uuid, 'guest', jm, lower(translate(jm, 'áéěíóúůýčřšžÁÉ', 'aeeiouuycrszAE')) from h;
insert into nr_profil(user_id, look, lvl, med, pruekopnik)
select p.id, json_build_object('c', x.ch, 'cv', x.cv, 'p', x.pk, 'pv', 'grey')::text, x.lv, 10, true
from (values (1,'elf','green','sack',24),(2,'robot','grey','rk',19),(3,'peng',null,'prop',21),(4,'ninja','black','rk',16),(5,'astro','white','tanks',15),(6,'skel',null,'bat',14),
 (7,'snow',null,'soda',13),(8,'zomb',null,'rk',12),(9,'alien',null,'ufo',12),(10,'santa','blue','rk',11),(11,'elf','red','rk',11),(12,'ninja','red','rk',11),(13,'astro','orange','rk',9),
 (14,'santa','red','rk',7),(15,'skel',null,'rk',8),(16,'snow',null,'rk',6),(17,'robot','gold','rk',5),(18,'peng',null,'rk',4)) x(i, ch, cv, pk, lv)
join profiles p on p.id = ('00000000-0000-0000-0000-0000000000' || lpad(x.i::text, 2, '0'))::uuid;
-- minulý týden: lety 8 dní zpět, hráči 1..18 s klesajícím postupem; tento týden: druhá vlna
insert into nr_let(user_id, yr, p0, sc0, p1, sc1, stav, t0, t1, dur, sum)
select p.id, 1, 0, 0, pos, nr_skore(1, pos), 'ok', now() - interval '8 days' - make_interval(mins => i), now() - interval '8 days' - make_interval(mins => i) + interval '2 min', 100, '{"g":300,"st":40,"sd":100}'
from (select row_number() over (order by display_name) as i0, id from profiles) p0 join profiles p on p.id = p0.id,
 lateral (select (array[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18])[ (substring(p.id::text from 35)::int) ] as i) q,
 lateral (select greatest(20, 400 - i * 20) as pos) z;
insert into nr_let(user_id, yr, p0, sc0, p1, sc1, stav, t0, t1, dur, sum)
select p.id, 1, 0, 0, least(480, pos + 40), nr_skore(1, least(480, pos + 40)), 'ok', now() - interval '1 hour', now() - interval '50 min', 100, '{"g":300,"st":40,"sd":100}'
from profiles p, lateral (select substring(p.id::text from 35)::int as i) q, lateral (select greatest(20, 400 - i * 20) as pos) z;
-- Dodo hrál minulý týden 3 dny (odměna za účast) – stav B
insert into nr_let(user_id, yr, p0, sc0, p1, sc1, stav, t0, t1, dur, sum)
select '00000000-0000-0000-0000-000000000014', 1, 0, 0, 20, nr_skore(1, 20), 'ok', now() - make_interval(days => d), now() - make_interval(days => d) + interval '1 min', 30, '{"st":20,"sd":90}'
from generate_series(9, 10) d;
select nr_uzaverka();
-- přečtené odměny ostatních; Dodo (14.) a Týna (3.) mají čekající
update nr_odmena set vyzvednuto = now() where user_id not in ('00000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000003');
-- statistiky: Bára vede v mnoha kategoriích
insert into nr_stat(user_id, s) select p.id, jsonb_build_object('fl', 400 - i * 15, 'air', 12000 - i * 500, 'lng', 160 - i * 5, 'g', 18000 - i * 900, 'gMx', 620 - i * 25,
  'del', 900 - i * 40, 'delMx', 41 - i, 'near', 1100 - i * 50, 'nearMx', 38 - i, 'row', 560 - i * 20, 'rowMx', 22 - i, 'gold', 74 - i * 3, 'goldMx', 5, 'pu', 389 - i * 15, 'puMx', 9)
from profiles p, lateral (select substring(p.id::text from 35)::int as i) q;
-- Dodo: 2. v počtu letů, 1. v dárcích celkem (aby měl kolečka)
update nr_stat set s = s || '{"fl": 420, "g": 30000, "nearMx": 40}' where user_id = '00000000-0000-0000-0000-000000000014';
update nr_profil set ramecek = 'pruekopnik', titul = 'pruekopnik' where user_id = '00000000-0000-0000-0000-000000000014';
