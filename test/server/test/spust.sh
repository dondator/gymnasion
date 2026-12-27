#!/bin/sh
# Místní zkouška serveru nr8 na vlastním PostgreSQL (nikdy proti Supabase).
# Použití: PGHOST=/tmp/pg8 PGPORT=5455 sh test/server/test/spust.sh
set -e
V=$(mktemp); trap 'rm -f "$V"' EXIT
D=$(cd "$(dirname "$0")" && pwd); S="$D/.."
P="psql -U postgres -v ON_ERROR_STOP=1 -q"
$P -d postgres -c "drop database if exists nr8_test" -c "create database nr8_test" >/dev/null
$P -d nr8_test -f "$D/zaklad.sql" >/dev/null
dump() { psql -U postgres -At -d nr8_test <<'Q'
select 'f:'||p.oid::regprocedure||':'||md5(pg_get_functiondef(p.oid))||':'||coalesce(array_to_string(p.proacl,','),'') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','auth') and p.proname not like 'nr\_%' and p.prokind='f' order by 1;
select 't:'||c.relname||':'||coalesce(array_to_string(c.relacl,','),'')||':'||c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname not like 'nr\_%' order by 1;
select 'c:'||table_name||':'||column_name||':'||data_type||':'||coalesce(column_default,'') from information_schema.columns where table_schema='public' and table_name not like 'nr\_%' order by 1;
select 'p:'||tablename||':'||policyname||':'||coalesce(qual,'') from pg_policies where tablename not like 'nr\_%' order by 1;
select 'g:'||tgname||':'||tgrelid::regclass from pg_trigger where not tgisinternal order by 1;
select 'k:'||conname||':'||pg_get_constraintdef(oid) from pg_constraint where conrelid::regclass::text not like '%nr\_%' and connamespace='public'::regnamespace order by 1;
Q
}
dump > /tmp/nr8_pred.txt
$P -d nr8_test -f "$S/nr8_server.sql" >/dev/null 2>&1
$P -d nr8_test -f "$S/nr8_server.sql" >/dev/null 2>&1   # podruhé: musí projít bez chyby
dump > /tmp/nr8_po.txt
if diff -q /tmp/nr8_pred.txt /tmp/nr8_po.txt >/dev/null; then echo "OK  ostrá databáze beze změny (schéma i práva)"; else echo "SELHALO: nr8_server.sql změnil existující objekty"; diff /tmp/nr8_pred.txt /tmp/nr8_po.txt | head; exit 1; fi
# K82: malý soubor nr9_rudy_mesic.sql = výtah z nr8_server.sql (nr9-vyrob.py); po plném serveru nesmí nic změnit a jde pustit znovu
if python3 "$D/nr9-vyrob.py" --tisk | diff -q - "$S/nr9_rudy_mesic.sql" >/dev/null; then echo "OK  nr9_rudy_mesic.sql odpovídá nr8_server.sql"; else echo "SELHALO: nr9_rudy_mesic.sql neodpovídá nr8_server.sql (pusť python3 test/server/test/nr9-vyrob.py)" | tee -a "$V"; fi
fdump() { psql -U postgres -At -d nr8_test -c "select p.oid::regprocedure||':'||md5(pg_get_functiondef(p.oid))||':'||coalesce(array_to_string(p.proacl,','),'') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'nr\_%' and p.prokind='f' order by 1" -c "select k||'='||v from nr_cfg where k like 'rm\_%' order by 1"; }
fdump > /tmp/nr9_pred.txt
if $P -d nr8_test -f "$S/nr9_rudy_mesic.sql" >/dev/null 2>&1 && $P -d nr8_test -f "$S/nr9_rudy_mesic.sql" >/dev/null 2>&1 && fdump | diff -q - /tmp/nr9_pred.txt >/dev/null; then echo "OK  nr9_rudy_mesic.sql jde pustit (i dvakrát) a po plném serveru nic nezmění"; else echo "SELHALO: nr9_rudy_mesic.sql spadl nebo změnil funkce plného serveru" | tee -a "$V"; fi
# K96: malý soubor nr12_skiny_a_prehled.sql = výtah z nr8_server.sql (nr12-vyrob.py); po plném serveru nesmí nic změnit a jde pustit znovu
if python3 "$D/nr12-vyrob.py" --tisk | diff -q - "$S/nr12_skiny_a_prehled.sql" >/dev/null; then echo "OK  nr12_skiny_a_prehled.sql odpovídá nr8_server.sql"; else echo "SELHALO: nr12_skiny_a_prehled.sql neodpovídá nr8_server.sql (pusť python3 test/server/test/nr12-vyrob.py)" | tee -a "$V"; fi
fdump > /tmp/nr11_pred.txt
if $P -d nr8_test -f "$S/nr12_skiny_a_prehled.sql" >/dev/null 2>&1 && $P -d nr8_test -f "$S/nr12_skiny_a_prehled.sql" >/dev/null 2>&1 && fdump | diff -q - /tmp/nr11_pred.txt >/dev/null; then echo "OK  nr12_skiny_a_prehled.sql jde pustit (i dvakrát) a po plném serveru nic nezmění"; else echo "SELHALO: nr12_skiny_a_prehled.sql spadl nebo změnil funkce plného serveru" | tee -a "$V"; fi
psql -U postgres -d nr8_test -q -f "$D/scenar.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep -E 'OK |SELHALO|ERROR' | tee -a "$V" 
psql -U postgres -d nr8_test -q -f "$D/penize.test.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep -E 'OK |SELHALO|ERROR' | tee -a "$V"
psql -U postgres -d nr8_test -q -f "$D/prevod.test.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep -E 'OK |SELHALO|ERROR' | tee -a "$V"
psql -U postgres -d nr8_test -q -f "$D/mety.test.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep -E 'OK |SELHALO|ERROR' | tee -a "$V"
psql -U postgres -d nr8_test -q -f "$D/ohlas.test.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep -E 'OK |SELHALO|ERROR' | tee -a "$V"
psql -U postgres -d nr8_test -q -f "$D/vanoce.test.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep -E 'OK |SELHALO|ERROR' | tee -a "$V"
psql -U postgres -d nr8_test -q -f "$D/bezp.test.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep -E 'OK |SELHALO|ERROR' | tee -a "$V"
psql -U postgres -d nr8_test -q -f "$D/chyba.test.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep -E 'OK |SELHALO|ERROR' | tee -a "$V"
psql -U postgres -d nr8_test -q -f "$D/prehled.test.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep -E 'OK |SELHALO|ERROR' | tee -a "$V"
# předkontrola nesmí na čisté databázi nic hlásit (kromě plánovače, ten tu není)
psql -U postgres -d nr8_test -At -f "$S/nr8_predkontrola.sql" | grep -vE '\|OK\||^7\|' | sed 's/^/SELHALO: předkontrola /' | tee -a "$V"
psql -U postgres -d nr8_test -q -f "$D/spusteni.test.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep -E 'OK |SELHALO|ERROR' | tee -a "$V"
if grep -qE "SELHALO|ERROR" "$V"; then echo "NEPROŠLO: chyba v SQL kontrolách výš"; exit 1; fi
PGDATABASE=nr8_test node "$D/skore.test.js"
PGDATABASE=nr8_test node "$D/n8e2e.js"
echo "VŠE OK"
