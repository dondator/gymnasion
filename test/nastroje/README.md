# Nástroje na zkoušení zkušební verze

Spouští se přes Node s Playwrightem a Chromem, hru otevírají ze souboru (bez sítě).

- `node test.js` – kontrola úseků, skóre, pomocné ruky, mapy a konce kapitoly (vše musí být OK).
- `node test5.js` – krok 5: komíny (nízký průlet, dosednutí, násobič), těsné průlety, přírůstek u skóre, řada dárků, štít na 20 s, zlatý dárek. Obrázky HUD uloží do `$OUT` (jinak do dočasné složky) jako `k5-*.png`.
- `node click.js` – skutečná klepnutí v menu a na mapě ve třech velikostech okna.
- `node bot.js '{"n":100,"lvl":"good","sec":0}'` – bot odehraje n letů z úseku `sec` a vypíše, kde končí.
  Úrovně: `nov`, `avg`, `good`, `pro`. Skutečným hráčům z prvního dne odpovídá zhruba `good`.
  Měření bodů na úsek: přidat `"god":1,"stopAtSec":true,"maxT":39.5` a `"upl"` s úrovněmi vylepšení.
- `node perf.js` – změří průměrný čas kreslení jednoho snímku (draw) ve 4 kapitolách, běžně a s „méně efektů“.
  Porovnání s původní verzí: `git show HEAD:test/hra.html > ../_puv.html`, pak `node perf.js '{"puv":"../_puv.html"}'` a soubor smazat.
  Obrázky pro porovnání vzhledu: `node perf.js '{"shot":"/tmp/po"}'`.
