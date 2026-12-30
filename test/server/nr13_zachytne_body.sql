-- nr13 (K101, 30. 12. 2026): roky 5 až 7 mají záchytný bod po každé kapitole (dřív jen v polovině roku).
-- Spustit v Supabase PŘED nahráním nové verze hry. Stará verze hry funguje dál (její body 0 a 240 v seznamu zůstávají). Dá se spustit znovu.
create or replace function public.nr_body(p_yr int) returns int[]
language sql immutable as $$
  select case when p_yr <= 1 then array[0,40,80,120,160,200,240,280,320,360,400,440]
              when p_yr = 2 then array[0,60,120,180,240,300,360,420] when p_yr <= 7 then array[0,120,240,360]
              else array[0] end $$;
select 'Hotovo' as vysledek, public.nr_body(5) as rok_5, public.nr_body(7) as rok_7, public.nr_body(8) as rok_8;
