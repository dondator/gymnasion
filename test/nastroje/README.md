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

## Krok 6 (nové hrozby kapitol 2–4)

- `node test.js` kontroluje i krok 6: rychlosti kapitol, řetězy (blikání aspoň 1 s), blesky (2 s příprava, čára aspoň 1 s),
  pohyblivé brány, nejvýš dvě zvláštní hrozby najednou a záchytné body Dalšího roku.
- `node mer.js '{"lvl":"good","n":300}'` – tabulka po úsecích: podíl doletů od záchytného bodu na konec úseku, medián délky letu,
  příčiny konců. `"secs":[3,4,5]` vybere úseky, `"fs":{"1":{"gT":[[..],[..],[..]]}}` zkusí jiné hodnoty tabulky FS bez úpravy hry,
  `"hh0":1` vypne pomocnou ruku (čistá obtížnost).
- `node shot.js složka` – obrázky všech nových hrozeb a cedulek.
- Bot umí řetězy, blesky, pohyblivé brány a pomalé točení; `"yr":2,"ysel":1,"stopAtPas":true` = Další rok od záchytného bodu.
  Po doletu úseku bot nuluje pomocnou ruku (dřív mu po konci kapitoly zůstával štít napořád a 3. úseky vycházely lehčí,
  než jsou: úsek 1.3 je správně asi 20 %, ne 36 %).
- Naměřeno 16. 12. 2026, good, n = 300: 1.1 79–86 %, 1.2 59–62 %, 1.3 18–20 %, 2.1 57 %, 2.2 39 %, 2.3 33 %, 3.1 49 %, 3.2 35 %,
  3.3 30 %, 4.1 41 %, 4.2 33 %, 4.3 24 %.

## Vzhled Arkáda (herní vrstva)

- `node sceny.js složka [šířka výška] [low|x] [výběr]` – postaví pevné scény a uloží obrázky: `obs` (překážky, dárky, střela, varování),
  `obs2` (varianty rampouchů, točící a houpající se trám, bonusy), `hud` (všechny prvky HUD), `k6` (řetězy ve třech stavech, blesk, brána,
  cedulka), `chim` (typy komínů); číslo za jménem je kapitola 0–3. `low` = méně efektů.
- Světelné řetězy teď střídají svítí / zhasnuto / problikává (viz `lcState` ve hře). `c.lit` znamená „u hráče bude svítit“;
  bot se řídí podle `c.lit`, ne podle okamžitého stavu. `test.js` k tomu má dvě nové kontroly (celkem 58).
