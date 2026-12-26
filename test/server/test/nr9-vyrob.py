#!/usr/bin/env python3
# K82 + K84: vyrobí test/server/nr9_rudy_mesic.sql (malý soubor pro Supabase) z nr8_server.sql = jediný zdroj pravdy.
# python3 test/server/test/nr9-vyrob.py            přepíše nr9_rudy_mesic.sql
# python3 test/server/test/nr9-vyrob.py --tisk     jen vypíše (spust.sh tím hlídá, že soubor odpovídá nr8_server.sql)
import os, sys
D = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
s = open(os.path.join(D, 'nr8_server.sql'), encoding='utf-8').read()
def kus(od, do):
    i = s.index(od); j = s.index(do, i) + len(do)
    assert s.count(od) == 1, od
    return s[i:j].rstrip() + '\n'
def fce(jmeno, od=None):
    return kus(od or ('create or replace function public.' + jmeno + '('), '\nend $$;\n')
out = """-- =====================================================================
-- VÁNOČNÍ ROZVÁŽKA – update 1.1: nový Rudý měsíc (pravidla verze 2), mety týdne a první let dne
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody.
-- Co dělá: kola Rudého měsíce mají 2 minuty a skóre se počítá nově (jen z uletěného času). Lety podle starých pravidel
-- z rozehraného týdne se do tabulek Týden a Dnes přestanou počítat = tento týden začíná pro všechny od nuly.
-- Navíc (K84): za nejlepší let týdne tři mety (Bronz, Stříbro, Zlato) a za první let dne malý dárek; připisuje je server.
-- Nic se nemaže: lety zůstávají v databázi, série dní, dárky, postup v příběhu ani starší týdny se nemění.
-- Soubor je výtah z nr8_server.sql (vyrábí ho test/server/test/nr9-vyrob.py). Stejně poslouží i celý nr8_server.sql.
-- =====================================================================

"""
out += kus('-- K82: verze pravidel Rudého měsíce, podle kterých se let hrál', 'add column if not exists pv int not null default 1;') + '\n'
out += kus('-- >>> K82 RUDÝ MĚSÍC, PRAVIDLA VERZE 2', '-- <<< K82') + '\n'
out += kus('-- >>> K84 RUDÝ MĚSÍC: METY TÝDNE A PRVNÍ LET DNE', '-- <<< K84') + '\n'
out += '-- pořadí Týdne a Dne: jen lety podle platných pravidel\n' + fce('nr_poradi') + '\n'
out += fce('nr_rm_start', '-- K82: p_v = verze pravidel, podle kterých hra letí.') + '\n'
out += '-- konec letu: let otevřený podle starých pravidel se nepočítá; rekord týdne jen z platných letů; mety a první let dne\n' + fce('nr_let_konec') + '\n'
out += '-- nr_info: hlásí verzi pravidel (rm_v), rekord týdne jen z platných letů a stav met (rm_mety)\n' + fce('nr_info') + '\n'
out += '-- učitel: kolo Rudého měsíce má u nových letů 120 s; schválený let z karantény dostane mety dodatečně\n' + fce('nr_u_hrac') + '\n' + fce('nr_u_konce_dal') + '\n' + fce('nr_u_rozhodni') + '\n'
out += """-- kdo smí co volat (nové funkce jsou vnitřní, hra volá jen nr_rm_start)
revoke all on function public.nr_rm_v(), public.nr_rm_od(), public.nr_rm_plati(int, timestamptz), public.nr_skore_rm(numeric), public.nr_rm_start(int),
  public.nr_rm_mety_stav(uuid), public.nr_rm_bonus(uuid, bigint) from public, anon, authenticated;
grant execute on function public.nr_rm_start(int) to authenticated;

insert into public.nr_cfg(k, v) values ('server_at', to_jsonb(now())) on conflict (k) do update set v = excluded.v;
notify pgrst, 'reload schema';

select 'Hotovo. Rudý měsíc: pravidla verze ' || public.nr_rm_v() || ', tabulka Týden se počítá od '
       || to_char(public.nr_rm_od() at time zone 'Europe/Prague', 'DD.MM.YYYY HH24:MI') || '. Mety týdne: '
       || jsonb_array_length(public.nr_c('rm_mety')) || '.' as vysledek;
"""
if '--tisk' in sys.argv: sys.stdout.write(out)
else:
    open(os.path.join(D, 'nr9_rudy_mesic.sql'), 'w', encoding='utf-8').write(out); print('nr9_rudy_mesic.sql:', len(out.splitlines()), 'řádků')
