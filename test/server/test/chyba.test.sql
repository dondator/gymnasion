-- K72: místní zkouška odměn za nahlášenou chybu. Spouští test/server/test/spust.sh (místní PostgreSQL, NE Supabase).
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate nr_let, nr_stat, nr_uzaverka, nr_vysledek, nr_odmena, nr_postup, nr_profil, nr_penize, nr_pen_pohyb, nr_ohlas restart identity cascade;
delete from profiles; delete from auth.users;
insert into auth.users(id, email) select ('00000000-0000-0000-0000-0000000000' || x)::uuid, x || '@hrac.gymnasion.app' from unnest(array['d1','d2','d9']) x;
insert into profiles(id, role, display_name, login_slug) select id, case when email like 'd9%' then 'teacher' else 'guest' end, 'Chy ' || left(email, 2), 'chy-' || left(email, 2) from auth.users;
create or replace function pg_temp.jako(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000' || u, false) $$;
create or replace function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'SELHALO: %', m; end if; raise notice 'OK  %', m; end $$;
set client_min_messages = notice;
do $$
declare r jsonb; t text; oh bigint; d0 int; chyba boolean;
begin
  perform pg_temp.jako('d1');
  perform nr_ohlas_posli('chyba', 'Santa proletěl komínem a hra se zasekla.');
  select id into oh from nr_ohlas where druh = 'chyba' order by id desc limit 1;
  perform pg_temp.ok(nr_info()->'chyba' = 'null', 'chyba: bez odměny nic nečeká');
  chyba := false;
  begin perform nr_u_odmena_chyba('Chy d1', 'mala'); exception when others then chyba := true; end;
  perform pg_temp.ok(chyba, 'chyba: hráč si odměnu sám dát nemůže');

  perform pg_temp.jako('d9');
  perform pg_temp.ok((select odmena is null from nr_u_ohlasy(30) where id = oh), 'chyba: učitel vidí zprávu bez odměny');
  t := nr_u_odmena_chyba(null, 'mala', oh);
  perform pg_temp.ok(t like 'Odměna pro Chy d1: 300 dárků%', 'chyba: malá odměna ke zprávě: ' || t);
  perform pg_temp.ok(nr_u_odmena_chyba(null, 'stredni', oh) = 'Tahle zpráva už odměnu má.', 'chyba: stejnou zprávu nejde odměnit dvakrát');
  perform pg_temp.ok((select odmena = 'mala' from nr_u_ohlasy(30) where id = oh), 'chyba: zpráva je označená');
  perform pg_temp.ok(nr_u_odmena_chyba('chy d1', 'stredni') like '%1000 dárků%' and nr_u_odmena_chyba('Chy d1', 'velka') like '%titul%', 'chyba: podle přezdívky střední i velká (i ve stejný den)');
  perform pg_temp.ok(nr_u_odmena_chyba('Chy d1', 'velka') = 'Chy d1 už titul má.', 'chyba: titul jen jednou');
  perform pg_temp.ok(nr_u_odmena_chyba('Nikdo', 'mala') = 'Hráč neexistuje.' and nr_u_odmena_chyba('Chy d1', 'obri') = 'Neznámý typ odměny.', 'chyba: neznámý hráč a neznámý typ');

  perform pg_temp.jako('d1');
  d0 := (nr_pen_stav()->'pen'->>'d')::int;
  perform pg_temp.ok(nr_odmeny() = '[]', 'chyba: mezi výsledky týdne se odměna neplete');
  r := nr_info()->'chyba';
  perform pg_temp.ok((r->>'darky')::int = 300 and r->>'titul' is null, 'chyba: v nr_info čeká nejstarší (300)');
  perform pg_temp.ok((nr_vyzvednout((r->>'id')::bigint)->>'darky')::int = 300 and (nr_pen_stav()->'pen'->>'d')::int = d0 + 300, 'chyba: vyzvednutí připíše 300');
  perform pg_temp.ok((nr_vyzvednout((r->>'id')::bigint)->>'ok')::boolean = false and (nr_pen_stav()->'pen'->>'d')::int = d0 + 300, 'chyba: podruhé nic');
  r := nr_info()->'chyba';
  perform pg_temp.ok((r->>'darky')::int = 1000, 'chyba: další v řadě je 1000');
  perform nr_vyzvednout((r->>'id')::bigint);
  r := nr_info()->'chyba';
  perform pg_temp.ok(r->>'titul' = 'helper' and (r->>'darky')::int = 0 and nr_kosm(auth.uid())->'tituly' ? 'helper', 'chyba: třetí je titul, hráč ho má odemčený');
  perform pg_temp.ok((nr_vyzvednout((r->>'id')::bigint)->>'ok')::boolean and (nr_pen_stav()->'pen'->>'d')::int = d0 + 1300 and nr_info()->'chyba' = 'null', 'chyba: titul vyzvednut bez dárků, nic dalšího nečeká');
  perform nr_profil_uloz(null, null, 'helper', 1, 0);
  perform pg_temp.ok(nr_info()->>'titul' = 'helper', 'chyba: titul jde nasadit');
  perform pg_temp.jako('d2');
  perform nr_profil_uloz(null, null, 'helper', 1, 0);
  perform pg_temp.ok(nr_info()->>'titul' is null and nr_info()->'chyba' = 'null', 'chyba: jiný hráč titul nemá a nic nečeká');
end $$;
