-- VÁNOČNÍ ROZVÁŽKA – NÁVRAT ke staré hře (jen v nouzi, až když se domluvíme).
-- Povolí staré hře zase ukládat postup a rekordy. Nic nemaže: postup nové hry i staré zůstanou uložené.
-- Nové spuštění s nulováním všech: delete from public.nr_cfg where k = 'spusteno'; a pak znovu nr8_spusteni.sql.
-- Nové spuštění BEZ nulování: jen dva řádky „revoke“ z části 5 v nr8_spusteni.sql.
grant execute on function public.submit_flight(text, int, int, int, int) to authenticated;
grant insert (user_id, game, data), update (user_id, game, data) on public.game_progress to authenticated;
select 'Hotovo. Stará hra zase ukládá.' as vysledek;
