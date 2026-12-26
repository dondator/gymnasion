#!/usr/bin/env python3
# K92-menu: vyrobí test/server/nr11_medaile.sql (malý soubor pro Supabase) z nr8_server.sql = jediný zdroj pravdy.
# python3 test/server/test/nr11-vyrob.py            přepíše nr11_medaile.sql
# python3 test/server/test/nr11-vyrob.py --tisk     jen vypíše (spust.sh tím hlídá, že soubor odpovídá nr8_server.sql)
import os, sys
D = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
s = open(os.path.join(D, 'nr8_server.sql'), encoding='utf-8').read()
def kus(od, do):
    assert s.count(od) == 1, od
    i = s.index(od); j = s.index(do, i) + len(do)
    return s[i:j].rstrip() + '\n'
out = """-- =====================================================================
-- VÁNOČNÍ ROZVÁŽKA – update 1.1.2: medaile (jedna za každý rok s vyšší odměnou, osm výzev)
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody.
-- Pustit PŘI nahrání hry 1.1.2. Do té doby nová hra medaile za roky a výzvy jen ukazuje („Odměna po aktualizaci hry“)
-- a nic za ně nepřipíše; po spuštění je hráč vyzvedne. Stará hra s novým serverem funguje dál (zaplatí se nové částky).
-- Nic se nemaže. Kdo má medaili za rok už vyzvednutou se starou odměnou, rozdíl nedostane (platí se jednou).
-- Soubor je výtah z nr8_server.sql (vyrábí ho test/server/test/nr11-vyrob.py). Stejně poslouží i celý nr8_server.sql.
-- =====================================================================

"""
out += kus('-- K92 (27. 12.): jedna medaile za každý rok', "'::jsonb $c$;") + '\n'
out += kus('-- ms = kolik stupňů medailí ceník zná', 'from nr_penize where user_id = p_uid $$;') + '\n'
out += kus('-- K92: yr = roky 2, 3, 4, 5, 7 a 6', "'::jsonb $p$;") + '\n'
out += kus('-- co server o hráči ví, ve stejných jednotkách jako prahy medailí', '\nend $$;\n') + '\n'
out += """insert into public.nr_cfg(k, v) values ('server_at', to_jsonb(now())) on conflict (k) do update set v = excluded.v;
notify pgrst, 'reload schema';

select 'Hotovo. Medaile: ' || (select count(*) from jsonb_object_keys(public.nr_pen_cenik()->'med')) || ' v ceníku, rok 1 = '
       || (public.nr_pen_cenik()->'med'->>'home') || ' dárků.' as vysledek;
"""
if '--tisk' in sys.argv: sys.stdout.write(out)
else:
    open(os.path.join(D, 'nr11_medaile.sql'), 'w', encoding='utf-8').write(out); print('nr11_medaile.sql:', len(out.splitlines()), 'řádků')
