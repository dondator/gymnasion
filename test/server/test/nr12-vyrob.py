#!/usr/bin/env python3
# K96: vyrobí test/server/nr12_skiny_a_prehled.sql (malý soubor pro Supabase) z nr8_server.sql = jediný zdroj pravdy.
# python3 test/server/test/nr12-vyrob.py            přepíše nr12_skiny_a_prehled.sql
# python3 test/server/test/nr12-vyrob.py --tisk     jen vypíše (spust.sh tím hlídá, že soubor odpovídá nr8_server.sql)
import os, sys
D = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
s = open(os.path.join(D, 'nr8_server.sql'), encoding='utf-8').read()
def kus(od, do):
    assert s.count(od) == 1, od
    i = s.index(od); j = s.index(do, i) + len(do)
    return s[i:j].rstrip() + '\n'
def fce(j): return kus('create or replace function public.'+j+'(', '\nend $$;\n')
out = """-- VÁNOČNÍ ROZVÁŽKA – skiny (K96) a přehled hráčů s grafy (K97): nové ceny Rytíře, Piráta a jejich pohonů, mytické postavy a pohony, menší sleva mytických v nabídce dne.
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody. Nic se nemaže, nikomu se nic neodebere.
-- Pustit hned po nahrání hry. Do té doby hra mytické kusy jen ukazuje („Brzy“).

"""
out += kus('create or replace function public.nr_pen_cenik(', "'::jsonb $c$;") + '\n'
out += kus('-- ms = kolik stupňů medailí ceník zná', 'from nr_penize where user_id = p_uid $$;') + '\n'
out += kus('-- >>> K97 (27. 12.)', '-- <<< K97\n') + '\n'
out += """revoke all on function public.nr_host_let(jsonb), public.nr_u_js(text), public.nr_u_stat(int), public.nr_u_hraci(), public.nr_u_detail(uuid) from public, anon, authenticated;
"""
out += ''.join(r + '\n' for r in s.splitlines() if r.startswith('grant execute') and r.endswith('-- K97')) + '\n'
out += """update public.nr_cfg set v = jsonb_set(v, '{slevy}', '[[5000,30,35],[15000,25,30],[100000,20,25],[null,10,15]]')
  where k = 'nab' and v->'slevy' = '[[5000,30,35],[15000,25,30],[null,20,25]]'::jsonb;
notify pgrst, 'reload schema';

select 'Hotovo. Hvězdný Santa: ' || (public.nr_pen_cenik()->'kos'->>'char:hvezd') || ' dárků, Rytíř: '
       || (public.nr_pen_cenik()->'kos'->>'char:rytir') || ' dárků.' as vysledek;
"""
if '--tisk' in sys.argv: sys.stdout.write(out)
else:
    open(os.path.join(D, 'nr12_skiny_a_prehled.sql'), 'w', encoding='utf-8').write(out); print('nr12_skiny_a_prehled.sql:', len(out.splitlines()), 'řádků')
