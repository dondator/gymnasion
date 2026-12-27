#!/usr/bin/env python3
# K92-ucet: vyrobí test/server/nr11_ucet.sql (malý soubor pro Supabase) z nr8_server.sql = jediný zdroj pravdy.
# python3 test/server/test/nr11-ucet-vyrob.py            přepíše nr11_ucet.sql
# python3 test/server/test/nr11-ucet-vyrob.py --tisk     jen vypíše (spust.sh tím hlídá, že soubor odpovídá nr8_server.sql)
import os, sys
D = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
s = open(os.path.join(D, 'nr8_server.sql'), encoding='utf-8').read()
def kus(od, do):
    assert s.count(od)==1, od
    i=s.index(od); j=s.index(do,i)+len(do); return s[i:j].rstrip()+'\n'
def fce(j): return kus('create or replace function public.'+j+'(', '\nend $$;\n')
out = """-- =====================================================================
-- VÁNOČNÍ ROZVÁŽKA – update 1.1.2: hra bez účtu jako výchozí cesta, převod postupu hosta do nového účtu (K92-ucet)
-- Supabase → SQL Editor → New query → vložit CELÝ soubor → Run. Jde spustit opakovaně bez škody. Nic se nemaže.
-- Co dělá: 1) nová tabulka nr_prevod a nastavení 'prevod' v nr_cfg; 2) funkce nr_ucet_prevod (hra ji zavolá jednou po založení
-- účtu hráčem, který předtím hrál bez účtu); 3) start letu (nr_start_ok) uzná postup převzatý z hraní bez účtu (jen 1. rok);
-- 4) „Začít od nuly“ smaže i převzatý postup. Bez tohoto souboru hra funguje dál, jen se hostovi do účtu nepřenesou dárky
-- a koupené věci (hra to zkouší znovu 7 dní od založení účtu).
-- Soubor je výtah z nr8_server.sql (vyrábí ho test/server/test/nr11-ucet-vyrob.py). Stejně poslouží i celý nr8_server.sql.
-- =====================================================================

"""
out += kus('-- >>> K92-ucet (27. 12.): PŘEVOD POSTUPU Z HRANÍ BEZ ÚČTU', '-- <<< K92-ucet') + '\n'
out += '-- smí hráč startovat z (rok, pozice)? Nově počítá i s převzatým postupem.\n' + fce('nr_start_ok') + '\n'
out += fce('nr_postup_smaz') + '\n'
out += kus('-- >>> K92-ucet: PŘEVOD POSTUPU HOSTA DO NOVÉHO ÚČTU', '-- <<< K92-ucet') + '\n'
out += """revoke all on function public.nr_ucet_prevod(jsonb) from public, anon, authenticated;
grant execute on function public.nr_ucet_prevod(jsonb) to authenticated;

insert into public.nr_cfg(k, v) values ('server_at', to_jsonb(now())) on conflict (k) do update set v = excluded.v;
notify pgrst, 'reload schema';

select 'Hotovo. Převod postupu hosta do nového účtu je zapnutý: ' || (public.nr_c('prevod'))::text as vysledek;
"""
if '--tisk' in sys.argv: sys.stdout.write(out)
else:
    open(os.path.join(D, 'nr11_ucet.sql'), 'w', encoding='utf-8').write(out); print('nr11_ucet.sql:', len(out.splitlines()), 'řádků')
