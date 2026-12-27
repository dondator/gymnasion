#!/usr/bin/env python3
# K92: vyrobí test/server/nr11_update_1_1_2.sql (malý soubor pro Supabase) z nr8_server.sql = jediný zdroj pravdy.
# python3 test/server/test/nr11-vyrob.py            přepíše nr11_update_1_1_2.sql
# python3 test/server/test/nr11-vyrob.py --tisk     jen vypíše (spust.sh tím hlídá, že soubor odpovídá nr8_server.sql)
import os, sys
D = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
s = open(os.path.join(D, 'nr8_server.sql'), encoding='utf-8').read()
def kus(od, do):
    assert s.count(od) == 1, od
    i = s.index(od); j = s.index(do, i) + len(do)
    return s[i:j].rstrip() + '\n'
def fce(j): return kus('create or replace function public.'+j+'(', '\nend $$;\n')
out = """-- =====================================================================
-- VÁNOČNÍ ROZVÁŽKA – update 1.1.2, všechno pro server v jednom souboru: hra bez účtu a převod postupu do účtu, medaile za roky
-- a výzvy, barvy raket, Dračí křídla a Lodní dělo.
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody. Nic se nemaže.
-- Pustit PŘI nahrání hry 1.1.2 (po nr10, který už běží). Do té doby nová hra nové věci jen ukazuje („Brzy“, „Odměna po aktualizaci hry“).
-- Soubor je výtah z nr8_server.sql (vyrábí ho test/server/test/nr11-vyrob.py). Stejně poslouží i celý nr8_server.sql.
-- =====================================================================

"""
out += kus('-- K92 (27. 12.): kos + rocket:draci', "'::jsonb $c$;") + '\n'
out += kus('-- ms = kolik stupňů medailí ceník zná', 'from nr_penize where user_id = p_uid $$;') + '\n'
out += kus('-- K92: yr = roky 2, 3, 4, 5, 7 a 6', "'::jsonb $p$;") + '\n'
out += kus('-- co server o hráči ví, ve stejných jednotkách jako prahy medailí', '\nend $$;\n') + '\n'
out += '-- nákup: nově i barvy pohonů\n' + fce('nr_pen_kup') + '\n'
out += kus('-- >>> K92-ucet (27. 12.): PŘEVOD POSTUPU Z HRANÍ BEZ ÚČTU', '-- <<< K92-ucet') + '\n'
out += '-- záchytné body roků: rok 7 má nově bod v polovině\n' + kus('create or replace function public.nr_body(', 'end $$;\n') + '\n'
out += '-- smí hráč startovat z (rok, pozice)? Nově počítá i s převzatým postupem.\n' + fce('nr_start_ok') + '\n'
out += fce('nr_postup_smaz') + '\n'
out += kus('-- >>> K92-ucet: PŘEVOD POSTUPU HOSTA DO NOVÉHO ÚČTU', '-- <<< K92-ucet') + '\n'
out += """revoke all on function public.nr_ucet_prevod(jsonb) from public, anon, authenticated;
grant execute on function public.nr_ucet_prevod(jsonb) to authenticated;


"""
out += """insert into public.nr_cfg(k, v) values ('server_at', to_jsonb(now())) on conflict (k) do update set v = excluded.v;
notify pgrst, 'reload schema';

select 'Hotovo. Medaile: ' || (select count(*) from jsonb_object_keys(public.nr_pen_cenik()->'med')) || ' v ceníku, rok 1 = '
       || (public.nr_pen_cenik()->'med'->>'home') || ' dárků.' as vysledek;
"""
if '--tisk' in sys.argv: sys.stdout.write(out)
else:
    open(os.path.join(D, 'nr11_update_1_1_2.sql'), 'w', encoding='utf-8').write(out); print('nr11_update_1_1_2.sql:', len(out.splitlines()), 'řádků')
