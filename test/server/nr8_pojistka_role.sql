-- VÁNOČNÍ ROZVÁŽKA – pojistka účtů (K52). Spustit JEN když nr8_predkontrola.sql v řádku 8 nehlásí OK. Jde spustit opakovaně.
-- Kdyby databáze dovolila hráči zapsat do vlastního řádku v profiles, tahle pojistka mu zakáže změnit roli, jméno,
-- přezdívku a zablokování a založit si učitelský účet. Učitel, SQL Editor a funkce hry fungují dál.
-- Zrušení: drop trigger if exists nr_profil_zamek on public.profiles;
create or replace function public.nr_profil_zamek() returns trigger language plpgsql set search_path = public as $$
begin
  if current_user not in ('anon', 'authenticated') then return new; end if;
  if current_user = 'authenticated' and nr_ucitel() then return new; end if;
  if tg_op = 'INSERT' then
    if new.role = 'teacher' then raise exception 'Tohle hráč nesmí.'; end if;
  elsif (new.id, new.role, new.blocked, new.display_name, new.login_slug) is distinct from (old.id, old.role, old.blocked, old.display_name, old.login_slug) then
    raise exception 'Tohle hráč nesmí.';
  end if;
  return new;
end $$;
revoke all on function public.nr_profil_zamek() from public, anon, authenticated;
drop trigger if exists nr_profil_zamek on public.profiles;
create trigger nr_profil_zamek before insert or update on public.profiles for each row execute function public.nr_profil_zamek();
select 'Hotovo. Pojistka účtů je zapnutá.' as vysledek;
