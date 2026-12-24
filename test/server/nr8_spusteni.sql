-- =====================================================================
-- NOČNÍ ROZVÁŽKA – krok 8: SPUŠTĚNÍ NOVÉ VERZE (spustit až v den spuštění, těsně před nahráním hry)
-- Supabase → SQL Editor → New query → vložit celý soubor → Run (varování „destructive“ → Run query).
-- Udělá: zálohu, Síň slávy 1. verze, rámeček a titul Průkopník, titul Legenda, úplný restart nové hry
-- (smaže zkušební lety, postup a peněženky – všichni začnou s 0 dárky) a vypne odesílání ze staré verze hry.
-- Podruhé už nic neudělá (pojistka). Kdyby bylo opravdu potřeba spustit znovu:
--   delete from public.nr_cfg where k = 'spusteno';
-- =====================================================================
do $$
declare n_pr int; leg text;
begin
  if exists (select 1 from public.nr_cfg where k = 'spusteno') then
    raise notice 'Spuštění už proběhlo (%). Nic se nezměnilo.', (select v from public.nr_cfg where k = 'spusteno');
    return;
  end if;
  -- pojistka: na serveru musí být poslední nr8_server.sql (jinak se nic nezmění a hlásí se chyba)
  if not exists (select 1 from pg_proc where oid = to_regprocedure('public.nr_info()') and prosrc like '%spusteno%') then
    raise exception 'Nejdřív spusť celý soubor nr8_server.sql (poslední verzi), pak znovu tenhle. Zatím se nic nezměnilo.';
  end if;

  -- 1) zálohy
  perform public.zaloha('před spuštěním nové verze (nr8)');
  perform public.nr_zaloha('před spuštěním nové verze (nr8)');

  -- 2) Síň slávy 1. verze: 10 hráčů, kteří ve staré verzi doletěli nejdál
  delete from public.nr_sin_slavy;
  insert into public.nr_sin_slavy(misto, jmeno, skore, nejdal)
  select row_number() over (order by g.yr desc, g.pas desc, g.best_score desc), p.display_name, g.best_score,
         case when g.pas >= 4 then case when g.yr >= 2 then 'Rok ' || g.yr else 'Santa je doma' end
              else (array['Zasněžený les','Velkoměsto','Nad mraky','Severní pól'])[g.pas + 1] end
  from public.game_progress g join public.profiles p on p.id = g.user_id
  where g.game = 'vnr' and not p.blocked and p.role <> 'teacher' and g.best_score > 0
  order by g.yr desc, g.pas desc, g.best_score desc limit 10;

  -- 3) úplný restart nové hry (zkušební data pryč)
  delete from public.nr_let; delete from public.nr_stat; delete from public.nr_uzaverka;
  delete from public.nr_vysledek; delete from public.nr_odmena; delete from public.nr_postup;
  -- K30: peněženky od nuly (dárky, koupené kusy, vylepšení); nikdo nic nepřevádí, každý začne s prázdnou
  delete from public.nr_penize; delete from public.nr_pen_pohyb;
  -- K34: zprávy hráčů (nr_ohlas), odměna za první zprávu (nr_profil.radce, titul Rádce) a značka zdroje (zdroj) zůstávají
  update public.nr_profil set look = null, ramecek = null, titul = null, lvl = 1, lvl_at = null, med = 0,
         pruekopnik = false, legenda = false, nej_celkem = null;

  -- 4) Průkopník: každý, kdo ve staré verzi aspoň jednou letěl; Legenda: kdo doletěl nejdál
  insert into public.nr_profil(user_id, pruekopnik)
  select p.id, true from public.profiles p
  where p.role <> 'teacher' and (exists (select 1 from public.flight_log f where f.user_id = p.id)
        or exists (select 1 from public.game_progress g where g.user_id = p.id and g.best_score > 0))
  on conflict (user_id) do update set pruekopnik = true;
  get diagnostics n_pr = row_count;
  select jmeno into leg from public.nr_sin_slavy where misto = 1;
  update public.nr_profil set legenda = true
   where user_id = (select p.id from public.profiles p where p.display_name = leg limit 1);

  -- 5) stará verze hry už nic neodešle (žebříček, rekord, průběžné ukládání)
  -- i z role public a anon: kdyby právo bylo dané všem, samotné odebrání přihlášeným by nestačilo
  revoke execute on function public.submit_flight(text, int, int, int, int) from public, anon, authenticated;
  revoke insert, update on public.game_progress from public, anon, authenticated;

  -- 6) postup ze zkušební verze se už nepřijme (test/ posílá verzi 3, ostrá hra 4 – N8V v hra.html)
  update public.nr_cfg set v = '4' where k = 'postup_v';
  insert into public.nr_cfg(k, v) values ('spusteno', to_jsonb(now()));
  raise notice 'Hotovo. Průkopníků: %, Legenda: %', n_pr, coalesce(leg, '–');
end $$;

select coalesce((select 'Hotovo. Spuštěno ' || to_char((v #>> '{}')::timestamptz at time zone 'Europe/Prague', 'DD.MM.YYYY HH24:MI') from public.nr_cfg where k = 'spusteno'), 'Něco se nepovedlo – pošli mi celý výsledek.') as vysledek;
