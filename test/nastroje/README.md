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

## Pozadí ve stylu Arkáda

- `node bgshot.js složka` – obrázky pozadí všech 12 úseků v letu, běžně i s „méně efektů“ (`bg-<úsek>[-low].png`).
  Volby: `'{"secs":[3,4],"t":14,"vps":[[1280,720],[844,390]],"low":[0,1]}'`.
## Postavy a cutscény (vzhled Arkáda)

- `node postavy.js složka [přípona]` – velké náhledy všech postav, barevných variant, pohonů a Santy (háček `__gyArt`, adresa `?art=1`).
- `node sceny.js složka [přípona] ['{"low":1,"vp":"tl","only":"k1"}']` – filmový pás cutscén (úvod, konce kapitol 1–3,
  finále doma, nový rok, domov v Dalším roce), 6–9 snímků z každé. Cutscény běží ve světě hry: let pokračuje, filmové pruhy
  zajedou a odjedou (`CS.bar`), Krampus na saních trousí dárky (`CS.fall`), na konci kapitoly přijíždí zprava kulisa další
  kapitoly (`CSB`, kreslí `csBack` z `bgLayers`). Scény spouští `__t.scene(k, p)`, čas vrací `__t.scT()`.
  `window.__frz = true` zastaví běžnou smyčku hry, takže se krokuje jen ručně přes `__t.step`.
- Naklánění postavy: `__t.tilt(true/false)`, v adrese `?tilt=0` nebo `?tilt=1` (pamatuje se v `xm-santa-tilt`).
- Přeskakování cutscén: viděné scény jsou v `xm-santa-csseen` (klíče i, e0, e1, e2, h, y, n).
## Vzhled Arkáda (herní vrstva)

- `node sceny.js složka [šířka výška] [low|x] [výběr]` – postaví pevné scény a uloží obrázky: `obs` (překážky, dárky, střela, varování),
  `obs2` (varianty rampouchů, točící a houpající se trám, bonusy), `hud` (všechny prvky HUD), `k6` (řetězy ve třech stavech, blesk, brána,
  cedulka), `chim` (typy komínů); číslo za jménem je kapitola 0–3. `low` = méně efektů.
- Světelné řetězy teď střídají svítí / zhasnuto / problikává (viz `lcState` ve hře). `c.lit` znamená „u hráče bude svítit“;
  bot se řídí podle `c.lit`, ne podle okamžitého stavu. `test.js` k tomu má dvě nové kontroly (celkem 58).
## Krok 4 (ekonomika a obchod)

- `node test4.js` – 54 kontrol: vylepšení 5×5, měřič bonusu, věci na jeden let, druhá šance, jeden gadget, kosmetické postavy,
  postupné odemykání `unl()`, obchod a skutečná klepnutí.
- `node shot4.js složka [část jména]` – obrázky obchodu (4 záložky, zamčené stavy) v 1280×720, 844×390 a 667×375, sloty v menu,
  nabídka druhé šance, výbuch bomby, upuštěný pytel, měřič v HUD.
- Bot: `"gad":"bomb"` vezme gadget, `"one":{"sh":1,"head":1}` věci na let, `"rev":2` koupí druhou šanci (jinak je nabídka vypnutá),
  ve výpisu `earn` = průměr dárků z letu (sebrané + navíc), `gbAvg` = z čeho jsou. test.js a test5.js nabídku druhé šance
  vypínají (`T.set('norev', 1)`), jinak by se hra při nárazu zastavila ve stavu `rev`.
- Naměřeno 17. 12. 2026, good, n = 120–150, bez vylepšení, let od záchytného bodu do nárazu: 1.1 152 dárků (80 s), 1.2 80 (43 s),
  1.3 40 (23 s), 2.1 60–66 (50 s), 3.1 53 (43 s), 4.1 42 (37 s); avg: 1.1 70, 1.2 36, 2.1 16. Plná vylepšení ve 2.1: 168.
  Gadgety ve 2.1 (bez 66): Bomba 121, Pytel navíc ~124, Čepice 103, Zvoneček 100, Hvězda 73, Rukavice 70, Bunda 50 (bot s ní neumí).
## Obrazovky „Arkáda“ (menu, po letu, pauza, mapa)

- `node ui.js` – skutečná klepnutí ve 4 velikostech okna (1280×720, 844×390, 390×844 otočeně, 667×375): nastavení z menu,
  tlačítko pauzy za letu, Pokračovat / Znovu / Menu, Esc, P a mezerník, mezerník a velké Znovu po nárazu, počet letících
  dárků (nejvýš 28), pytel po animaci = konto, výběr záchytného bodu roku. Obrázky pauzy a konce letu uloží do `$OUT`.
- Háčky navíc: `__t.end(true)` znovu ukáže obrazovku po letu, `__t.lb({...})` podstrčí odpověď žebříčku (vzhled posunu
  v žebříčku), `__t.TXTU` je tabulka textů obrazovek.
