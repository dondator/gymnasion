-- K58: místní zkouška vánočního dárku za první dny. Spouští test/server/test/spust.sh (místní PostgreSQL, NE Supabase).
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil, nr_penize, nr_pen_pohyb, nr_ohlas restart identity cascade;
delete from profiles; delete from auth.users;
insert into auth.users(id, email) select ('00000000-0000-0000-0000-0000000000' || x)::uuid, x || '@hrac.gymnasion.app' from unnest(array['c1','c2','c3','c4']) x;
insert into profiles(id, role, display_name, login_slug) select id, 'guest', 'Van ' || left(email, 2), 'van-' || left(email, 2) from auth.users;
create or replace function pg_temp.jako(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000' || u, false) $$;
create or replace function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'SELHALO: %', m; end if; raise notice 'OK  %', m; end $$;
-- jeden let hráče: začal před „s“ sekundami, doletěl na pozici „do“
create or replace function pg_temp.let(s int, kam numeric, sum jsonb default '{"st":30,"sd":120}') returns jsonb language plpgsql as $$
declare i bigint;
begin
  i := (nr_let_start(1, 0)->>'id')::bigint;
  update nr_let set t0 = now() - make_interval(secs => s) where id = i;
  return nr_let_konec(i, kam, sum);
end $$;
set client_min_messages = notice;
do $$
declare r jsonb; o bigint; d date := nr_dnes(); c0 jsonb := nr_c('vanoce');
begin
  perform pg_temp.ok(c0 = '{"od":"2026-12-24","do":"2026-12-26","min_s":10,"darky":500}', 'vánoce: výchozí nastavení 24.–26. 12., aspoň 10 s, 500 dárků');
  perform pg_temp.ok(not has_function_privilege('authenticated', 'nr_vanoce(uuid)', 'execute') and not has_function_privilege('anon', 'nr_vanoce(uuid)', 'execute'), 'vánoce: hráč si dárek sám zavolat nemůže');
  update nr_cfg set v = v || jsonb_build_object('od', d, 'do', d) where k = 'vanoce';

  perform pg_temp.jako('c1');
  perform pg_temp.ok(nr_info()->'vanoce' = 'null' and not (nr_kosm(auth.uid())->'ramecky' ? 'vanoce26'), 'vánoce: bez letu nic');
  perform nr_profil_uloz(null, 'vanoce26', 'odzacatku', 1, 0);
  perform pg_temp.ok(nr_info()->>'ramecek' is null and nr_info()->>'titul' is null, 'vánoce: rámeček ani titul si bez dárku nenasadí');
  perform pg_temp.let(4, 4);
  perform pg_temp.ok(nr_info()->'vanoce' = 'null', 'vánoce: let kratší než 10 s nestačí');
  update nr_let set t0 = t0 - interval '1 minute' where user_id = auth.uid();
  perform pg_temp.let(100, 300);
  perform pg_temp.ok(nr_info()->'vanoce' = 'null', 'vánoce: neplatný let nestačí');
  update nr_let set t0 = t0 - interval '3 minutes' where user_id = auth.uid();
  perform pg_temp.let(40, 38);
  r := nr_info()->'vanoce'; o := (r->>'id')::bigint;
  perform pg_temp.ok((r->>'darky')::int = 500 and (nr_info()->>'odmeny')::int = 0 and nr_odmeny() = '[]', 'vánoce: platný let = dárek čeká v nr_info; starší hra ho mezi výsledky nevidí');
  perform pg_temp.jako('c2');
  perform pg_temp.ok(not (nr_vyzvednout(o)->>'ok')::boolean, 'vánoce: cizí dárek vyzvednout nejde');
  perform pg_temp.jako('c1');
  r := nr_vyzvednout(o);
  perform pg_temp.ok((r->>'ok')::boolean and (r->'pen'->>'d')::int = 500 and nr_info()->'vanoce' = 'null', 'vánoce: vyzvednutí připíše 500 dárků');
  perform pg_temp.ok(not (nr_vyzvednout(o)->>'ok')::boolean and (select darky from nr_penize where user_id = auth.uid()) = 500, 'vánoce: podruhé nic');
  update nr_let set t0 = t0 - interval '3 minutes' where user_id = auth.uid();
  perform pg_temp.let(40, 38);
  perform pg_temp.ok((select count(*) from nr_odmena where user_id = auth.uid()) = 1 and nr_info()->'vanoce' = 'null', 'vánoce: další let druhý dárek nedá');
  perform nr_profil_uloz(null, 'vanoce26', 'odzacatku', 1, 0);
  perform pg_temp.ok(nr_karta('Van c1')->>'ramecek' = 'vanoce26' and nr_karta('Van c1')->>'titul' = 'odzacatku'
    and (select ramecek = 'vanoce26' and titul = 'odzacatku' from nr_zebricek('celkem') where ja), 'vánoce: rámeček a titul jsou na kartě a v žebříčku');
  perform nr_postup_smaz();
  perform pg_temp.ok(nr_kosm(auth.uid())->'ramecky' ? 'vanoce26' and nr_info()->'vanoce' = 'null', 'vánoce: „Začít od nuly“ rámeček nechá a dárek nezopakuje');

  -- let v karanténě: dárek až po uvolnění učitelem (i později)
  perform pg_temp.jako('c2');
  perform pg_temp.ok(pg_temp.let(70, 65, '{"st":0}')->>'stav' = 'k' and nr_info()->'vanoce' = 'null', 'vánoce: let v karanténě zatím nestačí');
  update nr_let set stav = 'ok' where user_id = auth.uid();
  perform pg_temp.ok(nr_info()->'vanoce' <> 'null', 'vánoce: po uvolnění letu dárek přijde');
  -- mimo období: den před a den po (rozhoduje start letu v pražském čase)
  perform pg_temp.jako('c3');
  perform pg_temp.let(40, 38);
  delete from nr_odmena where user_id = auth.uid();
  update nr_let set t0 = nr_ts(d) - interval '1 second' where user_id = auth.uid();
  perform pg_temp.ok(nr_info()->'vanoce' = 'null', 'vánoce: let vteřinu před začátkem nestačí');
  update nr_let set t0 = nr_ts(d + 1) where user_id = auth.uid();
  perform pg_temp.ok(nr_info()->'vanoce' = 'null', 'vánoce: let po půlnoci posledního dne nestačí');
  update nr_let set t0 = nr_ts(d + 1) - interval '1 second' where user_id = auth.uid();
  perform pg_temp.ok(nr_info()->'vanoce' <> 'null', 'vánoce: let vteřinu před koncem platí');
  -- po období: nový hráč ho už nedostane
  update nr_cfg set v = v || jsonb_build_object('od', d - 3, 'do', d - 1) where k = 'vanoce';
  perform pg_temp.jako('c4');
  perform pg_temp.let(40, 38);
  perform pg_temp.ok(nr_info()->'vanoce' = 'null' and nr_kosm(auth.uid())->'tituly' = '["novacek"]', 'vánoce: kdo začne po Vánocích, dárek nezíská');
  -- rozbité nastavení nesmí shodit nic
  update nr_cfg set v = '{"od":"nesmysl"}' where k = 'vanoce';
  update nr_let set t0 = t0 - interval '3 minutes' where user_id = auth.uid();
  perform pg_temp.ok((pg_temp.let(40, 38)->>'ok')::boolean and nr_info() ? 'kosm', 'vánoce: chyba v nastavení neshodí let ani nr_info');
  update nr_cfg set v = c0 where k = 'vanoce';
end $$;
