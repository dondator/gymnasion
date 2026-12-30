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
- `node sceny.js složka [přípona] ['{"low":1,"vp":"tl","only":"k1,k2","sheet":1,"cols":3,"real":1}']` – filmový pás cutscén:
  `uvod`, `k1`–`k3` (konce kapitol), `finale`, `utek` (útěk Krampuse po finále), krátké verze `k1-kratka`–`k3-kratka`
  a `finale-kratke`. `sheet` složí snímky scény do `pas-<jméno>.png`, `real` pustí scénu jako u hráče (po úvodu pokračuje hra).
  Scény spouští `__t.scene(k, p)`, čas a stav vrací `__t.scT()` (st, homeT, it, ynT, short, Y, end, hEnd, yEnd, bar, btn, yr);
  `__t.csForce(1)` vynutí plnou verzi, `csForce(2)` krátkou, `csForce(0)` nechá rozhodnout evidenci.
  `window.__frz = true` zastaví běžnou smyčku hry, takže se krokuje jen ručně přes `__t.step`.
- `node testcs.js` – 35 kontrol pravidel cutscén: úvod jen při prvním letu, plná verze konce kapitoly jen poprvé v roce 1,
  potom krátká (2,1 s), rok 2 a dál krátké finále, útěk po finále jednou, přeskakování (tlačítko po 2 s × klepnutí),
  evidence `rok:scéna`, převod starého zápisu, úsporný režim.
- Jak scény fungují (blok `// >>> CS` … `// <<< CS` ve hře, část „CS3“): stav je v `C3`. Souprava saní (`csRig`: sob, sáně,
  pytel, Krampus `csRider`) se hýbe po klíčích (`csHerm`), náklon dopočítává `csRigGo` z rychlosti s pružinou; jiskry a kouř
  jsou předem připravené částice (`csFxStep`/`csFxDraw`, při „méně efektů“ vypnuté); dárky z pytle padají s fyzikou
  (`csSpill`, `csDrop`, `csFallStep`); pózu Santy drží `C3.S` (`csSantaXf`), Krampuse pěšky `C3.K`. Úvod: `storyStep` +
  `csIntroDraw` (časy v komentáři a `CI`), konce kapitol: `csE0`/`csE1`/`csE2`, krátké `csEs`, finále `homeFull` +
  `csHomeDraw`, útěk `yScene` (časy `CVF` plná, `CVS` krátká). Kamera: `csZoom` (přiblížení), `csCam` (jízda vzhůru na konci města).
  Konec lesa: město přijíždí zprava jako skutečné kulisy 2. kapitoly (`csWipeBack`, `csWipeGround`, první domy `csEdgeArt`).
- Naklánění postavy: `__t.tilt(true/false)` (pamatuje se v `xm-santa-tilt`).
- Evidence cutscén: `xm-santa-csseen` = `{ "rok:scéna": 1 }`, scény `i` (úvod), `e0`–`e2` (konec kapitoly), `h` (finále), `n` (útěk);
  rok je 1 mimo Další rok, jinak `yr`. Starý tvar bez roku se při načtení převede na rok 1. Poprvé v roce 1 jde scéna přeskočit
  jen tlačítkem `#csSkip` po 2 s; krátké verze a vše od roku 2 klepnutím nebo mezerníkem (po 0,35 s).
## Vzhled Arkáda (herní vrstva)

- `node sceny.js složka [šířka výška] [low|x] [výběr]` – postaví pevné scény a uloží obrázky: `obs` (překážky, dárky, střela, varování),
  `obs2` (varianty rampouchů, točící a houpající se trám, bonusy), `hud` (všechny prvky HUD), `k6` (řetězy ve třech stavech, blesk, brána,
  cedulka), `chim` (typy komínů); číslo za jménem je kapitola 0–3. `low` = méně efektů.
- Světelné řetězy teď střídají svítí / zhasnuto / problikává (viz `lcState` ve hře). `c.lit` znamená „u hráče bude svítit“;
  bot se řídí podle `c.lit`, ne podle okamžitého stavu. `test.js` k tomu má dvě nové kontroly (celkem 58).
## Krok 4 (ekonomika a obchod)

- `node test4.js` – 54 kontrol (K15: 65, K19: 66): vylepšení 5×5, měřič bonusu, věci na jeden let, druhá šance, jeden gadget, kosmetické postavy,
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

## Krok 7: mise za hvězdy, úroveň hráče, denní dárek, série dní

- `node test7.js` – 121 kontrol: 3 mise (obtížnost 1–3, různé druhy, text „v jednom letu“ / „celkem“), mise dne podle data
  (stejná pro všechny, jiná další den), splnění za letu a hlášky po jedné, výměna splněných, souhrnný postup, zrušené milníky
  skóre, úrovně (potřeba a odměna rostou), denní dárek jednou za den, 7denní cyklus, série dní (přežije jeden vynechaný den),
  posun hodin zpět, výkony, uložení v LS, postupné odemykání, karta hráče, okno denního dárku, rozpis po letu (součet řádků
  = +dárky = přírůstek konta), nová úroveň a let bez ní, rozložení v 1280×720, 844×390, 667×375 a 390×844. Obrázky do `$OUT`.
- Háčky: `__t.k7()` stav (mise `M`, úroveň `L`, dny `Y`, výkony `A`, poslední let `last`), `__t.k7day("YYYY-MM-DD")`
  podstrčí dnešek (null = skutečný), `__t.k7do` přímá volání (k7Gen, k7Stars, k7GiftTake, card, daily, set…).
- Vyvážení: `node bot.js '{"n":70,"lvl":"good","sec":3,"k7":1}'` vypíše podíl letů se splněnou lehkou/střední/těžkou misí
  (d1/d2/d3), hvězdy za let a minuty do každé další úrovně (let + 10 s mezi lety). Ladí se v `K7D` (násobky průměru hráče),
  `lvlNeed`, `lvlGift` v bloku „KROK 7“ ve hře.

## K8: návrat po letu, odznaky a žebříček Arkáda, lehká mise

- `test7.js` navíc (26 kontrol): obrazovka po letu **dotykem** (390×844 otočeně a 844×390) – šipka zpět, Znovu, Mapa, Obchod
  a Žebříček reagují na první klepnutí hned po zobrazení i během oslavy nové úrovně; šipka po letu vede do menu hry, šipka v menu
  dál ven ze hry (`index.html`). Kontrola plamene: okraj plátna postavy v menu a velkého náhledu v obchodě (všechny postavy a pohony)
  zůstane po celou animaci průhledný. Kontrola „bez nové úrovně jen doplněný pruh“ čeká na nový let a na konec animace pruhu.
- Háčky: `__t.lbBoard({ all: [...], day: [...] })` podstrčí řádky velkého žebříčku (vzhled; `null` = zase skutečná data),
  `__t.k7do.k8fit(okno)` znovu přizpůsobí hodnoty v dlaždicích karty hráče.
- Lehká mise je vždy souhrnná přes lety: „Seber celkem N dárků“ (`K7D.easy` × průměr, nejmíň `easyMin`) nebo „Leť celkem N s“
  (druh `tt`, `easyTk` × průměrná délka letu, nejmíň `easyT`). `bot.js` u `"k7":1` vypisuje i `gP10`, `gP25` (percentily dárků za let)
  a `short10` (podíl letů kratších než 10 s).

## K10: malé efekty za letu a bonusy ve scénách

- `node fxshot.js složka [přípona]` – filmové pásy těsného průletu a celé řady dárků (výřez kolem Santy v 0–0,5 s + celý snímek)
  v 1280×720 a 844×390, běžně i s „méně efektů“: `fx-near-*.png`, `fx-row-*.png`. Porovnání se starší verzí: `HRA=cesta node fxshot.js …`.
- Těsný průlet = 4 jiskry v mezeře u překážky; celá řada = 6 jisker v barvách dárků. Popisky „+1“ / „+2“ zrušil K11
  (`__t.k10().pops` je vždy prázdné). Při „méně efektů“ žádné jiskry.
- Ve scénách se bublina štítu, kroužek magnetu a efekty gadgetů nekreslí (`k10Hide`). Konec kapitoly a finále ukončí časované
  bonusy (`k10CsIn(true)`: sebraný štít na 20 s, magnet, dvojnásobné dárky, saně); let jimi končí. Úvod (`k10CsIn(false)`)
  nic nemaže: let po něm pokračuje s trvalým štítem a gadgetem.
- `test5.js` má 41 kontrol (5b, 5c, 7a–7d hlídají nové efekty), `testcs.js` 41 (část 8: štít a bonusy ve scénách, obrázky `k10-*.png` do `$OUT`).
- Háček `__t.k10()`: popisky, jiskry, štít, časy bonusů, `hide` (ve scéně).
## K9: společná kostra menu a obrazovky po letu

- Menu i obrazovka po letu mají stejné prvky na stejných místech: vlevo nahoře profil (avatar s hvězdou úrovně, jméno, ohýnek
  série, pruh hvězd; klepnutí = karta hráče), dál pohár (žebříček), denní dárek, medaile, vpravo kolo. Pytel vpravo nahoře
  není: počet dárků nese tlačítko **Obchod** dole (`#shopO`, číslo `#sackN`) – jediný vstup do obchodu. Dole malé čtverce
  Mapa (`#mapB`) a po letu Domů (`#akHome`), velké Hrát / Znovu vždy uprostřed; po dokončené kapitole „Další kapitola“
  uprostřed a Znovu jako čtverec vpravo (`#goR`). Sloty GADGET / NÁSKOK / ŠTÍT jsou i po letu (nákup na příští let).
- Číslo na Obchodu mění jen objekt `SK` ve hře (`SK.set`, `SK.add`; nikdy neukáže víc, než je na kontě), takže letící dárky,
  nákup ve slotu a denní dárek se nepřepisují.
- Po letu: splněná mise se odškrtne (`k9pre` → `k9ck`), z odměny vyletí hvězdy (`.ak-fly.k9st`) do pruhu `.k7pb` v profilu
  (`k9StarFx`), plný pruh = nová úroveň (`k7Burst`). Bez splněné mise nic neletí; druhý pruh úrovně uprostřed a řádek „Mise 0“
  už nejsou. Posun v žebříčku ukáže pohár (zelená šipka, pořadí odpočítá).
- Klepací plocha každého tlačítka je aspoň 44 px na telefonu (neviditelné `::after`); `test7.js` ji měří přes `elementFromPoint`.
- `test7.js` má 158 kontrol (nově: první let bez Obchodu/Mapy/slotů, hvězdy letí, let bez mise, Domů/sloty/profil/denní dárek/
  medaile dotykem i během oslavy, pořadí dolní řady, 44 px). Pozor: `start()` nemění `screen`, proto testy čekají na **novou**
  `.ak-end` (`window.__oe`), ne jen na `screen === 'end'`.
- `node k9shot.js složka ['{"vps":["pc","tl","sm","tp"],"only":"menu,end0,endm,endup,first,gad"}']` – obrázky menu, po letu bez
  mise, se splněnou misí (i uprostřed animace), s novou úrovní (i při oslavě), před prvním letem a sloty po letu.
  `__t.set('passDone', true)` + `__t.end(true)` ukáže obrazovku po dokončené kapitole.

## K11: klidná obrazovka po letu, žebříček vpravo, ikona bonusu

- Po letu: nahoře jen profil (avatar s hvězdou úrovně, jméno, ohýnek, pruh s číslem „hvězdy/potřeba“). Uprostřed stuha s úsekem,
  skóre, rekord / „Nový rekord“, pruh úseků a tichý řádek „+N dárků“ (`#k11gN`); co přišlo navíc, má krátký řádek `.k11xr`
  (Nová úroveň, Kapitola, Zlatý dárek, Medaile). Součet = přírůstek konta. Starý rozpis (`.ak-rows`) a „+N“ u Obchodu nejsou.
- Vlevo pod profilem jen mise, které se letem pohnuly (`k11Pre` / `k11Mv` kolem `k7End`, `__t.k11().mv`); splněná se odškrtne,
  hvězdy odletí do pruhu v profilu a mise se vytratí. Při 3+ misích Santa v kulise ustoupí (`.k11hm`).
- Vpravo žebříček (`#k11B`, `GYW.endBoard`): 5 řádků (na telefonu 3 větší), vlastní žlutý; po přeskočení řádek hráče vyjede
  nad přeskočené a pořadí se přepíše. Bez dat klidný prázdný stav. Data: `__t.lb(odpověď letu)` + `__t.lbBoard({ all: [...] })`;
  stav `__t.k11().lb` (st, rows, me, from, anim, done). Klepnutí otevře velký žebříček. Pod ním sloty GADGET / NÁSKOK / ŠTÍT.
- Měřič bonusu za letu a vylepšení „Měřič bonusu“ mají ikonu blesku v kolečku (`k11Bolt`, `AKP.bonus`); mise „Seber N bonusů“ také.
- Menu: denní dárek nevyzvednutý zlatý s pohupováním (`.k7dy.rdy`), vyzvednutý tlumeně modrý; jméno se zmenší (34 → 22 px) a pak
  ořízne (`k11NameFit`); Santa opticky na středu měsíce (`k11HeroDx`), šatník na okraji měsíce vpravo dole.
- `node k11shot.js složka ['{"vps":[...],"only":"end0,endp,endm,endup,lb,max,off,chap","name":"..."}']` – obrázky po letu.
  `h.js` umí `open(vp, { name: "..." })` (jméno hráče pro zkoušení dlouhých jmen).
- `test7.js` má 166 kontrol (K11: „+N dárků“ = přírůstek, splněné mise zmizí, žebříček stojí / prázdný stav / vyjetí nahoru,
  nic nezasahuje do spodní řady, tlačítka i žebříček reagují na první klepnutí během přeskakování).
## K12: medaile (34) a moje statistiky

- Jeden seznam medailí `MEDS` (blok „K12“ ve hře): 4 příběhové + 10 řad po třech stupních (bronz / stříbro / zlato) = 34.
  Splněný stupeň přejde do stavu **k vyzvednutí** (`M12.got`), dárky se nepřipíšou; hráč je vyzvedne v okně medailí
  tlačítkem „Vyzvednout +N“ (`medClaim`, dárky letí do Obchodu, `M12.clm`). Tlačítko medailí = vyzvednuté / 34, tečka = něco čeká.
  `achHas(id)` (i stará id ch1, lv5, st14…) a `medFlag(jméno)` platí už při splnění. Za letu jen hláška „Nová medaile: …“ (`medFly`).
- Počítadla `xm-santa-stat` (`S12`): lety, čas ve vzduchu, dárky / komíny / těsné / řady celkem i nejvíc v letu, zlaté dárky,
  bonusy, mise podle obtížnosti, útrata v obchodě (`statSpend`), druhé šance, postavy, pády podle překážky (`k12Snap` v `hit()`,
  jména `DTHN`). Karta hráče → „Statistiky“ (`statOpen`, 2 strany). `statPublic()` = základ pro ostatní hráče.
- Jednorázový převod: staré `xm-santa-bdg` a `xm-santa-k7ach` se smažou; příběhová medaile, za kterou hráč odměnu dostal, je rovnou vyzvednutá.
- `node test12.js` – 105 kontrol (převod, počítadla za let i pád na konkrétní překážku, hláška za letu, splnění nepřipíše dárky,
  vyzvednutí právě jednou i při dvojím klepnutí, navazující stupně, achHas, statistiky, rozložení oken ve 4 velikostech, písmo
  aspoň 12,5 px na obrazovce). Obrázky `k12-*.png` do `$OUT`.
- `node kariera.js '{"lvl":"good","h":14,"trj":"/tmp/trj.json"}'` – bot hraje kariéru od začátku (20 min denně, 10 s mezi lety,
  od nejdál odemčeného bodu, po dohrání Další rok, kupuje vylepšení) a vypíše, po kolika hodinách padl každý stupeň. Háčky
  `__t.k12()` (stav) a `__t.k12do` (medCheck, medClaim, medFin, statSpend, set…).
## K13: bonusy jako událost, stupňované blesky, značka nové mechaniky

- Bonus (magnet, dvojnásobné dárky, saně, sebraný štít) je událost, ne trvalý stav: měřič bonusu se neplní, dokud bonus běží
  nebo leží na dráze; po konci bonusu stojí ještě `K13.CD` = 6 s a začíná od nuly; další bonus nepřiletí (ani z pojistky) dřív
  než `K13.GAP` = 10 s po konci; stejný druh nikdy dvakrát po sobě (`k13Kind`). Potřeba měřiče se během letu **nezvyšuje**
  (dlouhý let se netrestá). Měřič má teď 20–10 dárků (`EF.met`, dřív 30–14), protože během bonusu stojí. Blok „K13“ ve hře.
- Blesky: `lt2` / `lt3` v tabulce FS = podíl dvojitých / trojitých. 3.2 jen jedna čára, 3.3 a 4.2 dvě, 3.3 a 4.3 i tři
  (`k13LtYs`); v Dalším roce trojitých přibývá podle `yK()`. Dvojitý blesk má čáry `K13L.d0–d1` = 220–260 px od sebe, trojitý
  je rozložený přes celou výšku; mezi pásy zásahu vždy zbude aspoň `K13L.free` = 100 px. Každá čára navíc prodlužuje varování
  o `LT.wx` = 0,3 s. Vlna ve 3.3 má nejvýš 3 blesky.
- Značka nové mechaniky (`k6Hud`, `TXT13`, `K13B`): jednou za celou hru, počká, až zmizí uvedení kapitoly (`FX.ban`) i hláška
  úseku (`toasts`), pak ~2,5 s malý průhledný štítek vpravo nahoře pod misemi (ikona + krátký název).
- `test4.js` má 63 kontrol (9a–9i: měřič během bonusu, pauza, potřeba neroste, mezera, druh, blesky po úsecích, mezera mezi
  čarami, značka čeká na banner a zmizí). `node k13shot.js složka [část,jména]` – značka a blesky v 1280×720 a 844×390.
- Bot: `"pu":1` = bonus láká (sbírá ho i mezi překážkami; `mer.js` ho nechává vypnutý, aby obtížnost byla srovnatelná), ve výpisu
  `bon` = podíl času letu s aktivním bonusem, `puMin` / `nsMin` = sebrané / položené bonusy za minutu, `gap` = mezery normálního
  letu mezi bonusy (min / p10 / medián), `bsWin` = začátky bonusů za minutu v oknech letu 0–40, 40–80, 80–120 s, konce `lt1`–`lt3`
  = blesk s 1–3 čarami. Zkušební hodnoty: `"k13":{"CD":6,"GAP":10}`, `"k13L":{"d0":220,"d1":260}`, `"k6":{"LT":{"wx":0.3}}`.
  U blesků bot drží jednou zvolenou mezeru (dřív mezi stejně vzdálenými mezerami přeskakoval).
## K14: výsledky letu jako dlaždice, štítek „+N“ u Obchodu, animace medaile, statistiky ve sloupcích

- Po letu je blok výsledku výš (`.k11c` top 92). Pod pruhem úseků místo řádku „+N dárků“ malé dlaždice `k14Tiles` (`#k14r`,
  `.k14t`, `data-g` = dárky za dlaždici): řádek 1 = Dárky, Celé řady, Komíny, Těsně, Rozbito (ikona, počet, tiché „+N“),
  řádek 2 = Zlatý dárek, Kapitola / Domov / Rok, Úroveň, Medaile (ikona, „+N“, popisek). Jen nenulové. Na malé ploše
  (`k14s`, měřítko < 0,7) jen ikona + „+N“. Vyskakují po skóre (`K14T.t0` = 1,1 s, po 120 ms), pak dárky (vše kromě nové úrovně,
  ta letí z oslavy) letí do Obchodu (`k14Go`). Štítek `#k14p` (zelený, nakřivo, levý dolní roh Obchodu) se objeví s prvním
  doletěným dárkem a počítá s kontem (`k14Lab`), na konci = součet dlaždic = přírůstek konta; zůstane do odchodu.
- Medaile: „Vyzvednout +N“ → jiskry v barvě stupně kolem medaile (`.k14sp`) a dárky letí nad oknem (`.ak-fly.k14mf`, z-index 40)
  do počitadla konta v hlavičce okna (`#k14bk`, pytel + číslo). Dřív `flyTo` letěl do Obchodu pod oknem (z-index 25 < okno 30).
- Statistiky: Zlaté dárky a Sebrané bonusy mají i „nejvíc v letu“ (`S12.goldMx`, `S12.puMx`); sloupce CELKEM | NEJVÍC V LETU
  se záhlavím, druhý sloupec na vlastním podkladu. Série dní 3 / 7 / 14 (legendární pohon za 14 dní).
- Hláška „Nová medaile“ (`featToast`, `.bdgt`) po letu nahoře uprostřed nad stuhou, v menu pod horní řadou nad měsícem;
  dvouřádková (NOVÁ MEDAILE / název), hlášky jdou po sobě, `pointer-events:none`.
- `k11shot.js`: `full` = nejdelší obsah (všechny řádky + kapitola + zlatý + nová úroveň; `"big":1` = 1 234 dárků; -a/-b
  animace), `mtoast` = hláška v menu. `__t.k5set({ gb: {...} })` nastaví dárky navíc (GB).
- `test7.js` 170 kontrol (dlaždice = štítek = přírůstek, nejvýš 2 řádky; štítek nic nezakrývá, dlaždice nezasahují do sloupců
  a tlačítek). `test12.js` 112 kontrol (let se zlatým dárkem a bonusem → oba sloupce, Série dní 14, animace vyzvednutí).
## K15: druhá šance jen na kousek, blesky se stupňují postupem

- Druhá šance (`k15RevGo`, `k15RevStep`, `k15Ghost`, blok „K15“ u `k4RevEnd`): dřív oživení smazalo překážky v pásu 820 px, řetězy,
  koule i rozběhnutý blesk, odsunulo další překážku a dalo 2 s nesmrtelnosti (překážky, kterými prolétl, zmizely). Štít nedávalo nikdy
  (nabídka přijde až po spotřebování štítů). Teď nic nezmizí: `K15.RI` = 2,5 s nezranitelnosti (bliká, překážkami prolétá, zůstávají).
  Skončí-li uvnitř překážky / svítícího řetězu / úderu, prodlouží se po snímcích jen do vylétnutí, nejvýš `K15.RX` = 1 s, potom se
  odklidí jen to, v čem uvízl (`K15.clr`). Bot: `"rev":1` vypíše `rev` = prodloužení letu od oživení (med, p25, p75, mean v s;
  `pctMed` medián v % délky letu před oživením, `pctMean` = průměr prodloužení / průměr délky před ním, `u35` = podíl smrtí do 1 s
  po konci nezranitelnosti, `clr` = kolikrát se muselo odklízet). Měřit s `"hh0":1`.
- Blesky (`k15LtN`, `k15Lay`, `k15Free`, `LTK`): počet čar určuje počítadlo bleskových událostí v kapitole tohoto letu. Prvních `ltF`
  (3. kapitola 3, pól 2) vždy 1 čára, pak 2 a každých `ltK` (3 / 2) událostí o stupeň víc až po strop `ltM` (3.2: 2, 3.3: 3, od půlky 4,
  4.2: 3, 4.3: 4). 25 % událostí o stupeň méně (`LTK_D`), nikdy +2 naráz. Start ze záchytného bodu uprostřed kapitoly (strop ≥ 3) začíná
  o stupeň pod stropem, první blesk nejvýš 2 čáry. Další rok beze změny podle `lt2`/`lt3`.
- Rozložení: čáry ve shlucích po `K15L.sp0–sp1` = 32–38 px (pruhy se slijí), volno pro střed postavy mezi pásy zásahu i u stropu/země
  buď žádné, nebo aspoň `K15L.free` = 104 px = 2 × 52 px (postava se k blesku chová jako tělo vysoké 2 × `LT.thr`). Když se plná vlna
  do úseku nevejde, přijde kratší (aspoň 2 blesky) – jinak by v 4.3 před bouří žádná nebyla.
- `test4.js` má 65 kontrol (3d–3d3 druhá šance, 9f stupňování, 9g mezera na 2500 vzorcích pro 1–4 čáry). `__t.k15()`, `__t.k15do`
  (`lay(n, py)`, `n()`, `start()`, `free(ys)`, `ok(ys)`, `bad()`, `inv(s)`).
- Naměřeno 18. 12. 2026 (good, n = 150, mer.js) před → po: 3.2 27 → 24 %, 3.3 16 → 14 %, 4.2 13 → 9 %, 4.3 6 → 6 %;
  podíl smrtí na blesk 0 → 15 %, 20 → 32 %, 4 → 20 %, 3 → 33 %.
## K16: struktura roků (rok 2+ bez úseků, bloky, mapa s přepínačem roků)

- Rok 1 = příběh (4 kapitoly × 3 úseky, 12 záchytných bodů). Rok 2 a dál (`yMode`): bloky `yBl(N)` = začátky v kapitolách:
  rok 2 `[0,1,2,3]` (každá kapitola 120 s naráz), rok 3 `[0,2]` (Les+Velkoměsto, Nad mraky+Severní pól, 2 × 240 s),
  rok 4+ `[0]` (celá cesta 480 s). (nahrazeno K27: bloky v půlkách, rok 2 po půlkách, struktura o rok posunutá) Let přes hranici kapitoly pokračuje bez zastavení (`yNextPas`); začátek bloku
  odemkne záchytný bod (`yCkpt`, hláška „Záchytný bod“, pár vteřin klidu, vynuluje pomocnou ruku). Domov = dokončený rok
  (`yHomeEnd`: yr + 1, body od začátku, scéna útěku). Blok „K16“ ve hře (`// >>> K16`).
- Obtížnost roku N (k = N − 2), tabulka `Y16`: rok 2 v kapitole p = 3. úsek kapitoly p z roku 1 roztažený přes celou kapitolu
  (`ydv` → `y1v(k, p, yTe(t))`, `yTe(t) = 80 + t/3`; hustota, nové mechaniky i koule plynule od začátku do konce 3. úseku).
  Rychlost `yV`: konec kapitoly v roce 1 × 0,97 → × 1,03 přes kapitolu; za rok +3,5 % (strop × 1,2, absolutně 880).
  (nahrazeno K27: stlačené pásmo podle konce pólu roku 1)
  Hustota: rozestupy překážek a koulí ÷ (1 + 0,04 k), strop × 1,3; podíl točení/houpání/bran/řetězů/pohyblivých bran
  +1,5 bodu za rok (nejvýš +9, jen kde v kapitole už jsou). Přes hranici kapitol v jednom letu se rychlost srovná za 4 s
  (`yVc`). Blesky podle roku řeší K13/K15 (`yK()`). Dřívější `DFY`, `yLerp`, `YKCAP`, `yShrink` jsou zrušené.
- Skóre roku (skóre C): `yScAt(N, p, t) = yBase(N) + yRate(N) × (p × 120 + t)`; `yBase(2)` = součet SV (dohraný rok 1),
  `yRate(2)` = 1 100 b/s, každý další rok +5 %; dokončený rok = `yBase(N + 1)`. Start ze záchytného bodu = hodnota bodu.
  Pevné bonusy roku (`pts += 5000…`, `10000…`) a `carry` zrušeny. Rok letu je `yFl` (po dokončení se yr zvýší dřív, než
  se spočítá konečné skóre).
- Pomocná ruka v roce: klíč `yHK(p) = 100 × rok + začátek bloku` (v roce 1 číslo úseku), HHN = 5 jako dřív.
  (K27: začátek bloku v půlkách, `yHK(h)`)
  Restart po letu `ySelBack` = stejné pravidlo jako `selSec(…secFrom)` v roce 1 (nejdál odemčený blok → odtud, jinak odkud
  hráč startoval, `yFromP`).
- Mapa `mapOpen(N)`: ukazuje jeden rok (`mapYr`), výchozí nejvyšší odemčený; v hlavičce „Rok N“ a přepínač (šipky + až 3
  záložky, `.ak-ya`, `.ak-yt`). Rok 1 = 12 úseků (`.mpb`), rok 2+ = tlačítka bloků `.mpk` přes tolik kapitol, kolik blok má
  (`dn` hotový, `nw` nejdál odemčený, `lk` zamčený; poslední má štítek „Cíl“) a řádek vysvětlení. Starší rok (2 ≤ `yOld` < yr)
  má odemčené všechno a jeho dokončení rok nemění (`yPickYear`). „Start od kapitoly“ (`TXTU.yStart`, `yearFrom`, `.ak-yk`,
  tlačítko „Další rok“ `.mpy`) je pryč; štítek nad Hrát „Rok 2 · Velkoměsto“ s tečkami bloků (`startChip`).
  Po dohrání příběhu se Hrát i mapa přepnou na rok 2 (`yPick = true`); po načtení hry je výchozí vždy nejvyšší rok.
- Za letu: banner „Rok 2 · Velkoměsto“ s tečkami bloků, HUD pruh přes celý rok (dílků = bloků, v jednom bloku tenké značky
  kapitol), na začátku hvězda s číslem roku, na konci domek. Po letu stuha „Rok 2 · kapitola“ a pruh bloků (`akStrip`).
  Mise „proleť N úseků“ se v roce 2+ nenabízí (`k16NoSec` v `k7Gen`/`k7Fix`).
- Převod uložených dat (jednou, značka `xm-santa-y16`; nahrazeno převodem K27 `xm-santa-y27`): záchytný bod `xm-santa-yck` se zaokrouhlí dolů na začátek bloku
  aktuálního roku; rekord roku `ybest` (po staru body + odměny) se přepočte na hodnotu odemčeného bodu. Načtení kódu uložení
  dá rekordu nejmíň `yBase(yr)` (kód má strop 1 310 710 bodů, rok 4+ je nad ním).
- Háčky: `__t.y16()` (stav), `__t.y16do` (yBl, yBlName, yBase, yRate, yScAt, yPickYear, yStartSet, ySelBack, yHK, y1v…),
  `__t.set('yOld', N)`, `__t.set('ycU', p)`, `__t.map(N)` otevře mapu na roku N.
- `node test16.js` – 60 kontrol (nahrazeno K27: 91 kontrol; bloky, odemykání, výběr startu, mapa a přepínač, starší rok, převod starých dat, skóre plynulé
  a navazující, dokončení roku, medaile „Další roky“ a statistika „Nejvyšší rok“, pomocná ruka a restart v roce 2,
  žádný „Start od kapitoly“, obtížnost bez skoku). `test.js` (3 kontroly roku přepsány: mapa místo tlačítka Další rok,
  výběr startu po letu přes `ySelBack`, skóre roku = skóre C, +3,5 % místo +4 %), `ui.js` (výběr bodu roku na `.mpk`).
- `node k16shot.js složka` – mapa roků 1–4 a přepínač, menu se štítkem, banner a HUD v roce 2–4, po letu v roce 2 a 3
  (1280×720, 844×390, 390×844).
- Bot: `"stopAtBlk":true` (konec bloku roku, výpis `passBlk`), `"hhOn":1` (let se štítem pomocné ruky), `"t0"`.
  `node mer16.js '{"lvls":["good","avg","pro"],"n":150}'` – tabulka roků 1–3 s pomocnou rukou i bez a odhad pokusů.
- Naměřeno 18. 12. 2026 (stará struktura, nahrazeno K27), n = 150, bez vylepšení. p = dolet bloku bez pomocné ruky / se štítem pomocné ruky, E = odhad pokusů
  (5 bez štítu, pak se štítem):

  | | good p | good E | pro p | pro E |
  |---|---|---|---|---|
  | rok 1 celý (12 úseků) | 1.3 28/69 %, 4.3 2/8 % | 58 | 1.3 74/94 %, 4.3 38/76 % | 18 |
  | rok 2 Les | 3/13 % | 12 | 34/76 % | 2,7 |
  | rok 2 Velkoměsto | 0/1 % | 148 | 34/71 % | 2,7 |
  | rok 2 Nad mraky | 0/0 % | ∞ | 18/36 % | 4,5 |
  | rok 2 Severní pól | 0/0 % | ∞ | 6/24 % | 7,5 |
  | rok 2 celý | | ∞ | | 18 |
  | rok 3 Les+Velkoměsto | 0/0 % | ∞ | 11/24 % | 6,4 |
  | rok 3 Nad mraky+Pól | 0/0 % | ∞ | 1/3 % | 41 |
  | prvních 40 s roku 2 (les) | 33 % (1.3: 28 %) | | 76 % (1.3: 74 %) | |

  avg dolétá jen 1.1 (58 %); v roce 2 medián letu 4–8 s. Bot je proti skutečným hráčům slabý (hráč prošel rok 1 snadno).

## K18: obrazovka po letu (žebříček vlevo, všechny mise vpravo, tabulka 2 × 4), mapa roků jako dlaždice, nové ikony kapitol

- Po letu: žebříček (`#k11B`) vlevo pod profilem, svisle na středu mezi profilem a Domů (`top:350px; translateY(-50%)`, takže
  sedí i pro 3 řádky na telefonu a prázdný stav). Vpravo všechny mise jako v menu (`k18MsH`): mise dne (jen nesplněná, nebo
  splněná právě tímto letem) + 3 mise v pořadí slotů; úzké, text na jeden řádek (`k18Fit` zmenší písmo až na 13 px, pak tři
  tečky), tenké pruhy; končí nad sloty GADGET / NÁSKOK / ŠTÍT, které stojí u pravého kraje (`.ak-end .ak-slots` right 40, top 446).
  Na malé ploše (`k14s`) mají mise větší písmo (20 px), místa nad sloty je dost. Santa v kulise po letu ustoupí vždy, když je žebříček.
- Splněná mise: odškrtne se, hvězdy letí do profilu (`k9StarFx`), pak `k18Swap` – stará se vytratí doprava (`.k18go`), na její
  místo přijede nová (`.k18in`, už vygenerovaná v `k7End`). Splněná mise dne zmizí bez náhrady (`k9out`). Kdyby nová mise
  nebyla, řádek se složí jako dřív. Po návratu z obchodu (`quiet`) rovnou aktuální stav.
- Výsledky letu `k18Tab` (nahrazuje `k14Tiles`): stálá tabulka 2 × 4 (`#k14r.k18r`, dva řádky `.k14l`, vždy 8 políček `.k14t`,
  nulová `.z` ztlumená): Dárky · Celé řady · Komíny · Těsně / Rozbito · Bonusy (`k7F.pu`) · Zlaté dárky (počet = goldG / 50,
  „+N“ = dárky za zlaté) · Mise (hvězdy za let). Pod ní jeden tichý řádek štítků `.k18x` (Kapitola / Domov / Rok, Nová úroveň,
  Medaile), jen když nastanou. `data-g` všech políček a štítků = přírůstek konta = štítek „+N“ u Obchodu (K14 beze změny).
- Pruh úseků / bloků se plní díl za dílem stejnou rychlostí (`k18Fill`, `K18S.full` = 0,6 s na plný díl, start 450 ms);
  značka pádu `.ak-fall` dostane `.in` až po konci výplně.
- Číslo úrovně ve hvězdě (`.k7lb b`, `.k7ub b`, všude) bílé s obrysem #a85d00 (pozor: `#ov b` má vlastní barvu, pravidlo je
  proto i s `#ov`).
- Mapa roku 2+ (`k18MapY`, blok „K18“ u `mapOpen`): dlaždice kapitol jsou samy tlačítka `.mpk` (`data-k` = začátek bloku,
  stav `dn` / `nw` / `lk` jako dřív, logika `yBl` / `ycU` / `yPickYear` beze změny). Rok 2: 4 dlaždice – číslo vlevo nahoře,
  stav vpravo nahoře (fajfka / vlaječka / zámek), ikona a název pod ní. Rok 3: 2 dlaždice, v obou dvě kapitoly vedle sebe s „+“.
  Rok 4+: jedna dlaždice `.k18w` přes celou šířku, nad každým dílem ikona a název, pruh `.k18b` vyplněný do „nejdál“
  (`k18Far` = (ybest − yBase) / yRate / 480 s; starší rok celý), vlaječka `em` přesně na konci výplně (výplň má rovný konec,
  stožár je na jejím okraji), nedoletěné kapitoly ztlumené. Řádek vysvětlení, druhá řada tlačítek a štítek „Cíl“ jsou pryč.
  Přepínač roků: na záložkách jen číslo (vystředěné, 56 px), „Rok N“ v `aria-label`. Háček `__t.set('ybest', v)`.
- Ikony kapitol `PIC[]` jsou malé ploché scény se svou oblohou (64 × 60, zaoblení 12): les (smrky se sněhem, měsíc, závěje),
  velkoměsto (panorama s okny, anténa, jeřáb), nad mraky (vrstvy mraků, srpek, bouřkový mrak s bleskem), severní pól (Santův dům
  se sněhem a světlem v okně, cukrová hůl, polární záře). Kladou se bez barevného podkladu (`.ak-mci`, `.k18i`, pruh po letu,
  odznak `.gyb`). Porovnání starých a nových: `/home/claude/out/navrh18/ikony-kapitol.png`.
- `k11shot.js`: `endm-a/-b/-c` (odškrtnutá, výměna, druhá vyměněná), `enddm` (mise dne zmizí), `long` (nejdelší texty misí).
  `k16shot.js`: `"only":"map,menu,fly,end"`, mapa roku 4 s pruhem (170 s), `end2-a` = pruh bloků se plní.
- `test7.js` 186 kontrol (K18 na pc/tl/sm/tp: pruh se plní díl po dílu a značka pádu čeká; splněné mise nahradily nové = aktuální
  mise; bez splněné mise vpravo 3 aktuální mise; tabulka = 2 řádky × 4 + štítky = štítek u Obchodu = přírůstek; mise končí nad
  sloty a texty jsou na jeden řádek; žebříček vlevo na středu; číslo úrovně bílé s obrysem; kontrola spodní řady počítá s posunem
  žebříčku `translateY`). `test16.js` 67 kontrol (8o–8o4 rok 5: jedna dlaždice, výplň = nejdál a končí u stožáru, menší vlaječka,
  ztlumené kapitoly; 8p záložky jen čísla vystředěná; 8q–8r rok 2 dlaždice bez vysvětlení, název nezasahuje do stavu; 8s rok 3).
## K19: návod v prvním letu, zámek otáčení

- Návod (blok „K19“ ve hře, `NV`, `nvStep`, `nvSpawn`, `nvDraw`): jednou za hru, jen v 1. kapitole roku 1. Kroky `hold` (Drž = nahoru),
  `rel` (Pusť = dolů), `gift` (Sbírej dárky), `row` (Celá řada = bonus, u 2. připravené řady), `obs` (Vyhni se, první rampouch sám),
  `chim` (Leť nízko nad komínem, nízký komín; nedoručí-li, štítek dostanou ještě další komíny, nejvýš 3), `met` (Plný pruh = bonus,
  od 75 % měřiče do sebraného bonusu, nejvýš 10 s), `ck` (Příště začneš tady, po 1. úseku, až zmizí hlášky). Hotové kroky jsou
  v `xm-santa-nav`, celý hotový / přeskočený návod = `xm-santa-tut` (staří hráči ho neuvidí). Před prvním stiskem Santa visí
  a svět jede 0,35× (jediné zpomalení); u Drž/Pusť tenká čárkovaná trajektorie. Štítek se umisťuje tak, aby nezakryl Santu ani
  dráhu (`nvPlace`, kandidáti v `nvWhat`, jinak menší písmo, jinak se nekreslí). „Přeskočit návod“ = `#nvSk` pod pauzou.
- Starý návod (velké Drž/Pusť, tři karty, `tut` 0→3) je pryč; `tut` je vždy 3. `T.set('tut', 3)` vypne nový návod pro tento běh,
  `T.set('tut', 0)` ho pustí od začátku. Háčky `__t.nv()` (d, lk, lr/sr/pr = obdélník štítku / Santy / dráhy, sp, act, skip),
  `__t.nvdo` (done, off, fresh).
- Zámek otáčení (`rotMenu`, `rotCard`): když je hra otočená přes CSS (`wrap.rot`), karta „Vypni zámek otáčení“ při každém otevření
  hry, dokud hráč nedá „Už neukazovat“ (`xm-santa-rotno`); „Rozumím“ zavře jen pro toto otevření. Ikona zámku u ozubeného kola
  (`#rotB`) zůstává, dokud je hra otočená, a kartu znovu otevře.
- K19 (2): štítek má jedno pevné místo vůči své věci a jeden tvar (velikost se určí při objevení): Drž/Pusť vlevo za Santou,
  řada nad řadou, rampouch vpravo vedle těla, komín vpravo vedle komínu (dva řádky), měřič pod ním, záchytný bod pod pruhem.
  Kdyby zakryl Santu, jen se zprůhlední (0,35). `__t.nv()` navíc `lo` (překrývá Santu), `la`, `fs`.
- Občasná chyba „arc … radius is negative“ (test4 od 17. 12.): po pauze a druhé šanci se `last` nastavil na performance.now()
  a časová značka dalšího snímku bývá starší → záporné dt → kroužky efektů (`akRings`) běžely pozpátku. Opraveno v `loopDt`
  (krok snímku nikdy záporný), kontrola 9j v test4.js (66). `h.js` teď ve všech testech hlásí záporný poloměr v arc/ellipse
  jako chybu na stránce i se zásobníkem (kde vznikl).
- `node test19.js` – 75 kontrol (K45: oddíl E – bez hraní se nikam nedoletí) (navíc pevné místo a tvar štítku, průhlednost přes Santu): 8 kroků po řadě a jednou ve 3 oknech × 3 výškách letu, obdélníky štítku proti Santovi a dráze
  v každém 2. snímku, pokračování v dalším letu, přeskočení skutečným klepnutím, staří hráči, karta a ikona zámku (klepnutí, nové
  otevření, otočení na šířku, písmo aspoň 12,5 px, nezakrývá Hrát).
- `node navod.js složka ['{"vps":["pc","tl","tp"],"ty":300}']` – obrázek každého štítku (`n-<okno>-<krok>.png`) a menu.

## Server krok 8 (K20)

- SQL a návod pro Dominika: `test/server/` (`nr8_server.sql`, `nr8_spusteni.sql`, `NAVOD.md`).
- Místní zkouška celého serveru (PostgreSQL 16 na /tmp/pg8, port 5455): `PGHOST=/tmp/pg8 PGPORT=5455 sh test/server/test/spust.sh`.
  Ověří, že SQL nemění ostrou databázi, projde scénář logiky, spuštění, shodu skóre hra × server (`skore.test.js`,
  jde pustit i bez databáze) a průchod hrou proti databázi (`n8e2e.js`: rpc z hry jdou přes psql).
- Ve hře blok `// >>> K20` (modul `N8`, přepínač `SRV8`). Háčky `__t.n8()` (stav), `__t.n8do` (funkce), `__t.n8die()`.
## K17: kosmetika (méně kusů, 4 stupně vzácnosti, vánoční a výkonové kusy, ladění podle postavy)

- Data v `SHOP` (blok „K17“ u obchodu): položka `[id, název, vzácnost 0–3, cena, varianty, údaje]`. Údaje: `f`/`cv` (Santa
  modrý / zelený / zlatý se kreslí jako figura `santa` s barvou – starší verze hry je tak umí nakreslit v žebříčku), `tone`
  (ladění doplňků `warm` / `ice` / `gold`), `pal` (hlavní a doplňková barva pro základní raketu a jiskry), `lim` (vánoční, prodej
  do `K17.END` = 2027-01-06), `ach` (jen za výkon: `zombie`, `goldSanta`, `legRocket` přes `medFlag`, `wk1` = 1. místo v týdnu přes
  příznak `xm-santa-k17f`, nastaví ho server: `k17SetFlag('wk1', 1)`), `old` (starší kus – neprodává se, vlastník ho má dál a vidí ho
  v obchodě pod nadpisem „Starší kusy“). Barevné varianty se neprodávají; přepínač barev jen u dřív koupených.
- Ladění: `k17Look(L)` → postava, `tone`, `pal`; `TONE` = barvy ladění (`b`, `b2`, `t`, `l`, plamen `fl`, částice `p`) + `leg`
  (legendární kometa a korunky mají jednu vlastní podobu). Základní raketa a plamen se přebarví podle postavy (červený Santa = původní
  vzhled), jiskry berou `K17.fp` / `K17.pa`.
- Kresba: `k17Pack` (pohony `jet`, `prop`, `twin`, `wing`, `star`, `comet`), `k17Flame`, `k17Trail` + `k17Shp` (stopy `snow` vločka `x`,
  `conf` `r`, `stars` `*`, `gifts` `g`, `aur` pruh `a`, `crown` `k`), `k17Fx` (jiskry hvězdného motoru a komety, vzduch od vrtule).
  Stopy i efekty pohonů berou vlastní náhodu `K17.cs`; náhoda hry se spotřebuje vždy stejně jako u jisker, takže kosmetika nemění
  překážky (test17 8a).
- Obchod: `k17List` (pořadí běžné → vánoční → za výkon → starší), `shCard` (štítek vzácnosti `.k17r`, „Vánoce 2026“ `.k17x`, stav
  `.k17s`: cena / Vybrat / Vybráno / zámek s podmínkou), `k17Combo` = velký náhled celé kombinace v pohybu (obrys změří `k17Box`,
  stopa se kreslí jen uvnitř plátna), `k17HeroFit` = postava v menu a po letu se zmenší, když se široký pohon nevejde.
- Převod (`k17Conv`, při načtení i po načtení kódu): koupená modrá / zelená / zlatá barva Santy = postava Santa modrý / zelený / zlatý,
  dřív vybraná zůstane vybraná; nic se nemaže. Kód uložení: nové kusy přidané na konec `SVK2`.
- Postavy bez obrysu; tmavé postavy zesvětlené (Nindža `#93A3D8`, Tučňák `#6F82C2`, Robot, Zombík – světlejší ocel / košile / kalhoty,
  Santa modrý `#3D8BFF`). Zelený Santa má červenou rukavici, zlatý Santa dvě blikající jiskry.
- `node test17.js` – 44 kontrol (nabídka a ceny, vzácnost a štítky, nákup, výkonové kusy přes medaile / příznak, vánoční kusy před a po
  6. 1. 2027, ladění barev, kód uložení, náhoda hry, scéna, převod starých dat, statistika a karta hráče, rozložení obchodu ve třech
  velikostech). `test7.js` K8: velký náhled se kontroluje i u stop.
- `node kosmetika.js složka ['{"only":"prehled,pozadi,pohony,kombinace,obchod","chars":[...]}']` – obrázky ke schválení:
  `postavy-prehled.png`, `postavy-pozadi.png` (postava v letu na 4 pozadích kapitol 1:1 a 2×, s naměřeným kontrastem),
  `kontrast.json`, `pohony-stopy.png` (3 ladění), `kombinace.png` (skutečný let), `obchod-postavy|pohony|stopy-1280|844|390.png`.
  Kontrast: hra se vykreslí bez postavy a s postavou bez pohonu (`__t.k17do.hide(true | "pk")`), okraj = pixely postavy do 2 px od
  kraje, každý se porovná s pozadím přesně za ním (WCAG poměr); výpis = podíl okraje ≥ 3 : 1 a medián.
- Háčky: `__t.k17()` (stav, seznam s `has` / `sale` / `st`, viditelné kusy `vis`, ladění), `__t.k17do` (`sel`, `own`, `conv`, `flag`,
  `trail`, `fig`, `pos`, `hide`).
## K17 (kola 2–6): nové postavy, pózy, ruce, avatary, obchod A

- Postavy (13): Santa červený / modrý / zelený / zlatý (figura `santa`, ART souřadnice), ostatní „chibi“ v `k17ChibiIn`
  (Tučňák, Robot, Astronaut, Nindža, Elf, Sněhulák, Mumie, Přízrak, Zombík). Kresba kola 1 a původní kresby těchto postav jsou
  pryč; starší kusy mimo seznam (Kostlivec, Perníček, Alien, Sob, Shiba, Kapybara) mají dál starou kresbu jen pro vlastníky.
  Barevné varianty Robota, Astronauta, Nindži a Elfa zrušené (zápisy `v:char:…` ve sbírce zůstávají, kreslí se výchozí).
- Pózy: `o.pu` 0 = pohon vypnutý (padá), 1 = zapnutý; za letu plynule `K17.pu` (0,12 s), jinde podle plamene (`k17U`).
- Ruce (V1): jedna geometrie `k17ArmG` pro obě, zadní je posunutá kopie přední, kreslí se až po hlavě (fronta `K17.q`),
  zakrytá jen trupem (ořez evenodd). Santa: zadní a přední rukáv po obličeji, vousy nad rukávem, palčák při pádu přes vousy.
  Měření obrysů: `node kolo6.js složka '{"only":"mer"}'` (výška 68–74, šířka 36–43, kruh zásahu r = 15 kryt ≥ 85 %).
- Raketa (základní) bere ze palety postavy i spodní pruh, rámeček a sklo okýnka.
- Avatary: `avaH(look, sz)` (K20) kreslí hlavu zepředu `k17Head` v dlaždici `k17Ava` (S1, pozadí `K17AB`); používá ji
  žebříček, výsledky týdne, profil v menu (`akAvatar`) i karta hráče. `node avatary.js složka` → avatary-vsechny.png.
- Obchod A: `.sh-grid.k17g` (4 sloupce, na telefonu `body.tight` 3), pruh vzácnosti na dlaždici, řazení `k17List`
  (vzácnost → cena, kusy za výkon na konci vzácnosti, starší kusy dole), šipka `#k17more` + posuvník; náhled na pozadí kapitoly
  (`.sh-pod`). Nejmenší písmo 12 px CSS (plocha obchodu 693 × 390 = na telefonu 1 : 1). Korunky = `medFlag("korunky")` (K20).
- `test17.js` 46 kontrol (13 postav, ceny a řazení, pózy, avatary). Návrhové skripty kolo2–kolo5 zůstávají jen pro historii.
## K21: Rudý měsíc (týdenní soutěž), návod bez trhání, póza na zemi

- Blok „K21“ ve hře (`// >>> K21`, za blokem K16): samostatný režim. Stav `K21` (deklarace u `yMode`): `on` = obrazovky a lety
  režimu (před startem, let, po letu), `fly` = právě hraný / poslední let je Rudý měsíc (do návratu do menu – `showMenu` obojí
  vypne), `k` = kolo, `kT` = stuha „Kolo N“, `S` = uložený týden (`xm-santa-k21`: `w` pondělí týdne, `wb` rekord týdne, `wk` kolo
  rekordu, `d`/`db` den a rekord dne, `n` pokusů, `days`), `wb0` = rekord týdne před letem, `res` = výsledek letu.
- Pravidla: start vždy v lese (`reset`: `pas = 0`, `yMode`), jeden blok bez záchytných bodů (`yBl` → `[0]`, `yCkpt` jen chvíle klidu),
  po pólu `k21Round` (kolo + 1, zase les, `yVc` srovná rychlost). Kolo N má obtížnost roku N: `yP()` vrací kolo, kolo 1 = rok 1
  v jednom letu (`yTe` = čas kapitoly, `yV` rychlosti `DF.v`), od kola 2 beze změny K16 (`ySpK`, `yDnK`, `yK`). Skóre `k21Sc`
  (kolo 1 jako rok 1, kolo N = `yScAt(N, …)`), pozice `k21Pos` = s od startu přes všechna kola (server `nr_skore_rm`).
  Bez druhé šance (`k4RevOffer`), pomocné ruky (`start`, `die`), Náskoku a Štítu (`k4Start`: nic nespotřebuje), vylepšení za letu
  přes `lvF` (v režimu 0: `magD`, `x2D`, `sledD`, měřič, cennější dárky). Gadget, postava, pohon, stopa, dárky a mise jako v klasice.
  `fin` → `k21Fin`: mění jen `xm-santa-k21` (ne `best`, `ybest`, `maxt`, `bdp`, `tot`, záchytné body, `hh`).
- Vzhled: karta v menu `k21CardH` (vlevo od mapy, vidět od dokončení návodu `k21Show`: `NV.off` a aspoň jeden let; odemčená
  až `k21Open` = `secU >= 2` (dokončená Vesnice) nebo rok 2+, do té doby `.k21c.lk` se zámkem `.k21k` a „Odemkne se za Vesnicí“,
  klepnutí = `k21LockTip`: zatřesení + bublina `.bdgt.k21lt`, do režimu nepustí), obrazovka před
  startem `k21Pre` (`screen = "rm"`, scéna `akScene("rm")`, žebříček `k21PreLb` Týden / Dnes, odměny ze serveru nebo výchozí),
  za letu `k21HudBar` (od 19. 12. jen fialový štítek „KOLO N · LES“ `k21HudLab` vystředěný na místě pruhu, `K21.hud` = jeho obdélník), u poháru rekord týdne s popiskem TÝDEN, `k21Rib` (stuha po pólu), rudý měsíc
  v `moonSpr` (jen `K21.fly`). Po letu `showEnd` s `R21`: stuha, „Nový rekord týdne · kolo N“, `k21Strip` (od kola 2 dvě vrstvy:
  spodní `i.k21u` #A77BFF = předchozí kolo celé, horní #6A2FE0 se světlým okrajem = aktuální kolo do pádu; `k18Fill` plní nejdřív
  spodní, pak horní, pak značku pádu; při „méně efektů“ bez animace), `GYW.endBoard(…, rm)`
  (žebříček Týden), `k21EndRows` („Týden končí za“, karta „Kdyby týden skončil teď“ `k21Place` jen s řádky ze serveru; když se nevejde
  nad slot gadgetu, zúží se vedle něj `.nr`), jen slot Gadget (`gadSlotsH(true)`), fialové Znovu = rovnou další pokus. Mapa z obrazovky
  po letu vede přes menu (klasika). Klasika po letu: žebříček se jmenuje Celkem (`TXTU.k11lb`).
- Bez serveru (host, offline, SQL bez 'rm'): místo žebříčku ukazatel `k21OffH` (`.k21off`, ikona `nowifi`, „Bez připojení“ +
  `TXT21.offL`) před startem i po letu (`GYW.endBoard`, `rmOff`). Offline let se nedoposílá (let musí být otevřený na serveru
  už při startu, `nr_rm_start`); místní rekord `xm-santa-k21` jde jen se zálohou postupu `N8.save`.
- Sloty Náskok / Štít (klasika): cenovka `.ak-slp` má `data-p` a třídu `no` (ztlumená jako `.sh-buy.no`), když `bank < cena`;
  `akSlpNo` ji srovná při každém `SK.paint` (dřív svítila žlutě vždy – chyběla kontrola konta).
- Server: `N8.rmOn()` (= `nr_info.meritko === "rm"`), `N8.rmStart()` (`nr_rm_start`), `N8.end(pos, F, true)`; `k21Board(scope)` =
  řádky Týden / Dnes (nebo podstrčené `__t.lbBoard({ week, day })`), bez serveru `{ rows: null, msg }` (hra jde hrát, žebříček chybí).
  SQL: `nr_let.rezim` ('k' / 'rm'), `nr_skore_rm`, měřítko `'rm'` v `nr_poradi` (nejlepší let RM v období), klasické funkce filtrují
  `rezim = 'k'` (Celkem, odemykání, posun, součet, top10, forma, karanténa, učitel – konce úseků). Místní zkouška: `spust.sh`
  (scénář `rm:` 18 kontrol, `skore.test.js` i `nr_skore_rm`, `n8e2e.js` let RM proti databázi).
- Háčky: `__t.k21()` (stav, `lvF`, `magD`…, rychlost `v`), `__t.k21do` (`pre`, `go`, `sc`, `round`, `place`, `mon`, `left`, `wb`, `set`).
- `node test21.js` – 105 kontrol (19. 12. přibylo: A24 skóre přes hranici kol snímek po snímku, A25–A27 zamčená karta / odemčení
  za Vesnicí, A28–A29 cenovky slotů při 28 a 5 000 dárcích, B7b štítek kola za letu, E1–E6 bez připojení a dvouvrstvý pruh,
  F1–F3 přihlášení `index.html` se starou výškou okna a odrolováním; C3 = karta po návodu zamčená): pravidla (start v lese, jeden blok, vylepšení / Náskok / Štít / pomocná ruka bez účinku, Bomba platí,
  náraz = konec bez druhé šance, kolo 2 po pólu a rychlejší, kolo 3 ještě rychlejší, skóre = vzorec serveru, klasický postup a rekordy
  beze změny, rekord týdne a dne uložen, nový týden od nuly, rudý měsíc jen v režimu), obrazovky skutečnými klepnutími ve 4 velikostech
  (karta, před startem, Letět, po letu, Znovu, Domů, klasika po letu Celkem; vnitřek plochy, překryvy, přetečení textu), nový hráč.
- `node k21shot2.js složka` – obrázky připomínek 19. 12. (menu zamčeno / odemčeno / sloty bez dárků, před startem offline, let,
  po letu kolo 1 a 2, přihlášení 844×390 se starou výškou).
- Přihlášení (`test/index.html`, 19. 12.): `fit` bere menší z `#wrap` a `visualViewport` (bez přiblížení), přepočet `fitS` hned,
  po 120 a 450 ms (resize, orientationchange, visualViewport, pageshow, focusout, `show`), `unscroll` vrací odrolování okna,
  `#wrap` a plochy na 0; během psaní se rozložení nemění. Fotka z iPhonu (černý pruh nahoře) odpovídá `#wrap` s výškou 797.
- `node k21shot.js složka` – obrázky menu, před startem, let, kolo 2, po letu (Rudý měsíc i klasika) v 1280×720 a 844×390.
- Návod (K19) bez trhání: štítek nad řadou má místo ve světě určené jednou (`NV.anc`; dřív se počítal ze zbylých dárků a po každém
  sebraném poskočil o 19 px), štítek hotového kroku nezmizí naráz, ale `NVG.out` = 0,45 s dobledne u své věci (`nvLeave`, `nvGhost`,
  kreslí `nvPaint`; přes Santu nejvýš 0,35). Postava na zemi má letovou (klidnou) pózu (`K17.pu` → 1 i na zemi).

## K22: karta cizího hráče (20. 12.)
- `N8U.card(c)`: hlavička (avatar `head(…, "n8cav")` s rámečkem těsně kolem, jméno, titul, úroveň `.n8clv` s pruhem `.n8lbar`),
  dvě řady dlaždic `.n8cg1` / `.n8cg2` (`.n8ct`; šířky podle obsahu), dole `.n8crm` (Rudý měsíc tohoto týdne) a `.n8cnej`
  (tři nejcennější cedulky `NV = 3` + „+N dalších“; rozbalení = třída `n8open` na `.n8cp`, druhá řada dlaždic se schová).
- Vítěz dne = modrá korunka (`.n8cwd`, zlatá ikona přebarvená filtrem), vítěz týdne zlatá. Dlouhé jméno zmenší písmo (58 → 30 px).
- Postup k další úrovni jede ve vzhledu: `prof()` přidá do `look` pole `lp` (0–100); profily bez `lp` mají kartu bez pruhu.
- Server `nr_karta`: nově `med` (počet medailí) a `rm` = `{misto, skore}` hráče v Rudém měsíci tento týden (jen měřítko 'rm', jinak null).
- Kontroly: `test21.js` G1–G6 (1280×720 a 844×390), server `scenar.sql` („rm: karta hráče …“).
- 20. 12. odpoledne: série dní = plamen s číslem u jména (`.n8cfl`, jen když `serie > 0`), medaile = ikonka a „N / 34“ vedle pruhu
  úrovně (`.n8cmd`), první řada jen rekord a nejdál (půl na půl), druhá řada čtyři stejně široké („na stupních“). Rámeček avataru:
  obrázek je v `.n8cav` o 8 % větší a obal ho ořízne, takže rámeček leží na hraně dlaždice. Když kartu nejde otevřít (server neběží,
  host, chyba), `N8.card` ukáže hlášku `.n8say` místo ticha. Kontroly `test21.js` G1–G7.

## K23: přihlášení se záložkami (20. 12.)
- `test/index.html`: dvě záložky v kartě, **Přihlásit se** (žluté „Přihlásit“) a **Nový hráč** (zelené „Založit účet“, heslo dvakrát, aspoň 6 znaků).
  Špatné heslo už nikdy nenabídne založení účtu (dřív se po chybě objevilo „Zopakuj heslo“). Funkce `mode(reg)`, třída `.st.reg`.
- Zprávy: `nr_ucet_je` (server) rozliší „Tuhle přezdívku neznám.“ a „Špatné heslo.“; když funkce na serveru chybí, „Špatná přezdívka nebo heslo.“
  (`nickKnown`). Zabraná přezdívka při registraci má vlastní hlášku. Chybné políčko má červený rámeček (`setMsg(t, kind, fld)`).
- Špatné pokusy (`failed`, `wait`, `tick`): účet se nezamyká. Po 3 chybách nápověda „Řekni panu učiteli“, po 5 za sebou tlačítko Přihlásit
  na tom zařízení 30 s čeká (`localStorage['gy-login-wait']`, přežije znovunačtení). Záložku Nový hráč čekání neblokuje.
- Host: malé tlačítko „Hrát bez účtu“ vlevo dole mimo kartu (`#host`), jen u formuláře.
- Server: `nr_ucet_je(p_jmeno)` v `nr8_server.sql`, smí ji volat i nepřihlášený (`anon`). Kontroly v `server/test/scenar.sql`.
- `node nastroje/prihlaseni.js [složka]`: snímky všech stavů ve třech velikostech + 106 kontrol chování a toho, že se karta vejde na plochu.
- Ikona na plochu: měsíc přebarvený na světlou žlutou z menu (#FFF1C2, krátery #F5DF9E); zlatý měsíc Dominik zamítl i v menu.

## K24: sáně se sobem, překážky se rozbíjejí na kusy (20. 12.)
- Oprava 20. 12. pozdě večer: **jeden sob** (dva zabírali moc místa; `SLK.D2` zrušeno, dosah = sob + jeho hlava). Rozbití na kusy
  a pahýl platí pro **každé** zničení dotykem (štít, bomba, nezranitelnost, Náskok), nejen na saních; dárek letí do pytle jen na saních.
- Vybraný návrh A1 (obrázky v chatu 20. 12.): dva sobi za sebou, vedoucí s červeným nosem, červené saně se zlatými sanicemi
  (tvary `csSleighRun` / `csSleighBody` ze scén, poloviční měřítko), pytel za Santou, šmouhy rychlosti místo průsvitné bubliny.
  Blok `K24` před `santa()`: `slDeer`, `slBack(fly)`, `slFront`. Stejná kresba platí i pro Náskok na startu (`boostTo`).
- Dosah: překážka se rozbije už o soby (`slReach`, body `SLK.D1` / `SLK.D2` před Santou), ne až o Santu. Stejně střely a řetězy.
  Náklon spřežení je menší než u postavy (`SLK.TILT`, `slRot`).
- Rozbití (`slHit`): komín a věci visící ze stropu (rampouch, cedule, mrak), které se nehoupou ani netočí, nechají pahýl –
  překážka dostane `o.brk`, kreslí se oříznutá klikatou hranou (`slClip` v `drawOb`) a dál nezabíjí ani nepřijímá dárky.
  Ostatní (hůl, trám, brána, střela, řetěz) zmizí celé. Úlomky `SL.P` mají barvy a tvar podle druhu a kapitoly (`slKind`),
  při „méně efektů“ jich jsou 4 místo 11. Náhoda úlomků je `Math.random` (`slR`), ne herní `rnd()` – ta řídí překážky.
- Odměna beze změny (`GBV.smash` = 1 dárek do pytle); nově je vidět jako dárek letící do pytle (`slGift`).
- Začátek: sobi přiletí zezadu (`SL.u`, `SLK.IN`). Konec: poslední 2 s pilulka saní bliká žlutě (`SLK.WARN`), prázdné saně
  se soby odletí dopředu (`slOut`, `SL.out`); 1,5 s nezranitelnosti zůstává. Rychlost, délka a přitahování dárků beze změny.
- Háček `__t.sl()`. Kontroly `node test24.js` (14). Stará kresba `deerPic` zůstává jen pro starý kus „Sob“.
- Detailní kresba (schváleno 20. 12. v noci): sob má dvoudílné nohy (`slLeg`), světlé břicho, náprsenku, ucho, oko s odleskem,
  větvené paroží, dečku a obojek s rolničkami; saně kožíšek, zlatou linku, ornament, hvězdu a lucernu; pytel s dárky.
- Známé: pahýlem komína se dá proletět (nezabíjí). Zvuk rozbití se doplní až se zvuky.

## K25: vyvážení dárků a výkon (20. 12. v noci)
- Měření botem (`bot.js`, n = 80, `"pu":1`, 10 s mezi lety), dárky z letů za hodinu hraní – bez vylepšení → s plnými:

  | hráč | 1.1 les | 2.1 město | 3.1 mraky | 4.1 pól |
  | --- | --- | --- | --- | --- |
  | nováček | 3 150 → 6 250 | 1 600 → 3 500 | 1 350 → 2 700 | 1 450 → 3 050 |
  | průměrný | 4 400 → 9 500 | 2 650 → 6 400 | 2 450 → 5 600 | 3 150 → 5 000 |
  | dobrý | 6 100 → 12 150 | 5 000 → 11 000 | 4 600 → 10 150 | 4 850 → 10 700 |

  Příjem z letu se **nezměnil** (stejné dárky za let); zdražilo se to, co se za ně kupuje, a zvedly se odměny.
- Vylepšení (5 úrovní): magnet a 2× dárky `[150, 400, 1000, 2400, 5000]`, sáně `[180, 450, 1100, 2600, 5400]`, cennější dárky a měřič
  `[200, 500, 1200, 2800, 5800]`. Vše dohromady 48 630 (dřív 17 430). První úroveň stojí stejně jako dřív.
- Na let: Náskok 80 (60), Štít 120 a 500 (80 a 400), druhá šance 150 / 450 / 1 350 (120 / 360 / 1 080).
- Gadgety: 4 000 / 5 000 / 5 000 / 6 000 / 6 000 / 8 000 / 10 000 (dřív 1 200–3 000).
- Kosmetika: běžné 1 500 (800–1 000), vzácné 8 000–15 000 (5 000–10 000), epické 24 000–36 000 (15 000–25 000). Vánoční kusy
  (Elf 5 000, Sněhulák 8 000) beze změny, aby se daly stihnout do 6. 1.
- Odměny: týden `[20000, 12000, 8000, 3000 × 7]` (dřív 4 000 / 2 500 / 1 500 / 600), účast 1 000 (200), den `[1500, 1000, 600]`
  (300 / 200 / 100) – v `nr8_server.sql` (`nr_cfg`, jednorázový přepis se značkou `k25_odmeny`) a jako záložní hodnoty ve hře.
  Denní dárek `[150, 200, 300, 400, 500, 700, 1500]` (dřív 50–500). Úrovně a medaile beze změny.
- Vrátit zpět: staré hodnoty jsou v komentářích „K25“ u `UPG`, `ONEP`, `REVC`, `GAD`, `K7D.gift`, `SHOP`.
- Výkon: hra už grafiku sama nesnižuje (`fxAuto` nic nedělá, značka `xm-santa-lowfxa` se nečte). „Méně efektů“ je jen ruční
  přepínač v nastavení; komu se dřív zapnulo samo, má zase plnou grafiku.

## K26: scény – sáně jako ve hře, Krampusova hlava, konec města (21. 12.)
- Sáně a sob ve scénách mají stejnou kresbu jako ve hře (K24). Sdílené funkce v bloku K24: `slDeerArt(c, lead, fáze, f)` – sob
  (f = 1 let jako ve hře, 0 stojí na střeše, mezi tím plynule; ve scénách `C3.gk` dotahuje `C3.gal` v `csRigGo`) a
  `slSleighDeco(c, soot)` – lucerna, zlatá linka, ornament, hvězda, kožíšek (`soot` = začouzené po blesku). `slDeer`/`slFront`
  (hra) i `csDeer`/`csRig` (scény) je volají; saně ve scénách mají barvy hry (`#F0303A` / `#C81C28`). Platí pro všechny scény.
- Krampus v saních (`csRider`): hlava se otáčí kolem krku (dřív kolem svého středu a zakloněná na opačnou stranu, když se
  ohlížel), ohlédnutí je jedno otočení (zúžení a překlopení, ne tenký proužek), smích má jeden rytmus pro ramena, záklon hlavy
  a otevírání pusy (`hh`, ~5 „ha“ za s), ruce se prolínají plynule (žádný skok mezi pózami), otěže zůstávají v přední ruce.
  Sedí o 8 výš, aby byla vidět ramena nad kožíškem.
- Konec města (`csE1`): souprava stoupá jedním obloukem (`CE1F`, y v obrazovce, kamera `csCam` jede vzhůru do 7,0 s),
  vletí do vrstvy mraků (5,5–6,1), mrak se rozvíří a vypadnou tři dárky; Santa letí stejným směrem (`CE1S`) a zmizí v mracích
  na stejném místě (6,2–6,5). Vrstvu mraků teď kreslí `csFront()` až po Santovi (volání v `draw()` za `santa()`), je o 86 níž.
  Délka 7,1 s (dřív 6,9; `testcs.js` 2h a 5a upraveny). Krátká verze už odpovídala (souprava i Santa míří vpravo nahoru do
  oblačných věží, souprava zaletí za kulisu).
- Konec mraků (`csE2`): souprava přechází za kulisu až nad horami (4,45 s, dřív 4,75 přímo před horou, takže naráz zmizela)
  a pak klesá za hřeben vedle domu. Konec lesa beze změny (souprava odletí vpravo z obrazu).
- `test24.js` občas hlásí „rampouch … found: false“ – náhodné, stejně i před K26.

## K27: struktura roků po půlkách, stlačené pásmo rychlostí (21. 12.)
- Body roku se vedou v **půlkách kapitol** (h = 0–7, půlka `YH` = 60 s, 8 = domov; kapitola = h >> 1, čas = (h & 1) × 60).
  `yBl(N)`: rok 2 `[0…7]` (8 bodů po 60 s), rok 3 `[0,2,4,6]` (každá kapitola, dřívější rok 2), rok 4 `[0,4]` (dvě a dvě
  kapitoly, dřívější rok 3), rok 5+ `[0]` (celá cesta, dřívější rok 4+). Rok 1 beze změny. `ycU`, `ySel`, `yStartSet`,
  `yBlOf`, `yBlStart`, `yBlEnd` (8 = domov), `yHK(h)`, `xm-santa-yck` = půlky. `yHalfAt(p, t)` = půlka letu.
- Start z liché půlky = kapitola h >> 1 od 60 s (`reset`: t, zóna `zoneAt`, `yHc`); serveru jde pozice `ySel × 60` (`nr_body`
  v `nr8_server.sql`: rok 2 po 60 s, rok 3 po 120 s, rok 4 `[0,240]`, rok 5+ `[0]`).
- Záchytný bod v polovině kapitoly: `yHalfStep()` v kroku hry (za zónami) zavolá `yCkpt(h)` při přeletu 60 s; na začátku kapitoly
  `yNextPas` → `yCkpt(2 × pas)`. Hláška „Záchytný bod“, pár vteřin klidu, vynulování pomocné ruky jako dřív. V roce 3+ se v půlce
  nic nestane (není začátek bloku).
- Obtížnost beze změny podle čísla roku (k = N − 2): rok 2 = 3. úsek kapitoly z roku 1 roztažený přes kapitolu, hustota +4 %/rok,
  podíl zvláštních překážek +1,5 bodu/rok. (Nový rok 3 tedy má k = 1, o krok víc než dřívější rok 2.)
- **Rychlost (`yVAt(N, p, t)`)**: V = konec pólu v roce 1 (`DF.v[3][1]` = 720). Rok 2 plynule přes kapitolu: les 85→90 % V,
  velkoměsto 90→95 %, nad mraky 95→100 %, pól 100→103 % (`Y16.vB`, konec kapitoly = začátek další, žádný skok);
  rok N × 1,035^(N − 2), absolutní strop 880 (dosažen až v roce 7). Starý strop × 1,2 zrušen. Rok 2 tedy začíná na 612 px/s
  (dřív 446), rok 1 končí les na 460.
- Mapa roku 2: 4 sloupce kapitol jako mapa roku 1 (`.ak-mc.k27c`, ikona a název) a v každém dvě tlačítka `.mpb.k27h`
  (`data-k` = půlka, v kroužku číslo bodu 1–8, text „1. půlka / 2. půlka“ `TXTU.yHalf`, stav `dn`/`nw`/`lk`). Rok 3 = 4 dlaždice
  K18, rok 4 = 2 dlaždice po dvou kapitolách, rok 5+ = jedna s pruhem „nejdál“. Štítek v menu a banner: „Rok 2 · Velkoměsto ·
  2. půlka“ (`yBlName`) s 8 tečkami. HUD pruh: 8 dílků, značky jen na hranicích kapitol. Po letu pruh bloku s ikonou kapitoly
  a „2. půlka“ (`.k27s`); stuha zůstává „Rok 2 · kapitola“.
- Převod uložených dat (jednou, značka `xm-santa-y27`; běží před výpočtem `ycU`): kdo byl v roce N ≥ 2, je v roce N + 1; záchytný
  bod na stejném místě cesty (stará kapitola c, zaokrouhlená dolů na starý blok → půlka 2c); rekord `ybest` = stejný postup
  v sekundách roku (z rekordu skóre C, nejmíň odemčený bod, nejvýš 479 s) ve skóre nového roku. Před K16 (bez `y16`) jen podle bodu.
  Na serveru jednorázově `k27_roky`: lety `rezim = 'k'` s yr ≥ 2 → yr + 1 a přepočet sc0/sc1 (na čistém serveru nic).
  Kód uložení (nr12) nese číslo roku a převod nezná: starý kód načte rok o jeden nižší.
- Háčky: `__t.y16do` navíc `yBlEnd`, `yHalfAt`, `yVAt`; `__t.set('ycU', h)` a `__k6.set('yck', h)` v půlkách.
- `node test16.js` – 91 kontrol (bloky v půlkách, názvy, odemykání v půlce s hláškou a klidem, rok 3/4/5, start z 2. půlky
  = kapitola od 60 s se skóre bodu, skóre plynulé přes půlku i kapitolu, pomocná ruka po půlkách, restart, mapa roku 2 – 4,
  starší roky, pásmo rychlostí a strop, bez cuknutí přes půlku i kapitolu, převod 7 druhů uložených dat + jen jednou + rok 1).
  `test.js` (rok: body v půlkách, rychlost 612), `ui.js` (rok 3 = 4 dlaždice), `k16shot.js` (ycU v půlkách, mapa roku 5),
  `bot.js` (`stopAtBlk` po půlkách, `ysel` v půlkách), `mer16.js` (rok 2–4 po blocích, tabulka v Markdownu, `par` 2).
- Naměřeno 21. 12. 2026, `node mer16.js '{"lvls":["good","pro"],"n":100,"par":2}'` (11 min), bez vylepšení. p = dolet bloku bez
  pomocné ruky / se štítem pomocné ruky, E = odhad pokusů (5 bez štítu, pak se štítem); rychlost podle `yVAt`:

| blok | v začátek → konec (px/s) | good p (bez / se štítem) | good E | pro p (bez / se štítem) | pro E |
|---|---|---|---|---|---|
| rok 1 celý (12 úseků po 40 s) |  |  | 60 |  | 17 |
| rok 1 úsek 1.3 (srovnání) |  | 31 % / 64 % | 3,0 | 69 % / 98 % | 1,4 |
| rok 2 · Les 1/2 | 612 → 630 | 7 % / 30 % | 6,7 | 61 % / 81 % | 1,6 |
| prvních 60 s roku 2 (= Les 1/2) | 612 → 630 | 7 % / 30 % | 6,7 | 61 % / 81 % | 1,6 |
| rok 2 · Les 2/2 | 630 → 648 | 5 % / 16 % | 9,4 | 51 % / 78 % | 1,9 |
| rok 2 · Velkoměsto 1/2 | 648 → 666 | 0 % / 3 % | 38 | 26 % / 69 % | 3,3 |
| rok 2 · Velkoměsto 2/2 | 666 → 684 | 1 % / 1 % | 100 | 31 % / 57 % | 3,0 |
| rok 2 · Nad mraky 1/2 | 684 → 702 | 1 % / 2 % | 52 | 34 % / 70 % | 2,8 |
| rok 2 · Nad mraky 2/2 | 702 → 720 | 0 % / 1 % | 105 | 25 % / 57 % | 3,5 |
| rok 2 · Pól 1/2 | 720 → 731 | 1 % / 2 % | 52 | 43 % / 73 % | 2,3 |
| rok 2 · Pól 2/2 | 731 → 742 | 0 % / 1 % | 105 | 29 % / 63 % | 3,1 |
| rok 2 celý |  |  | 469 |  | 21 |
| rok 3 · Les | 633 → 671 | 0 % / 0 % | ∞ | 21 % / 44 % | 4,0 |
| rok 3 · Velkoměsto | 671 → 708 | 0 % / 0 % | ∞ | 5 % / 18 % | 8,8 |
| rok 3 · Nad mraky | 708 → 745 | 0 % / 0 % | ∞ | 4 % / 15 % | 10 |
| rok 3 · Pól | 745 → 768 | 0 % / 0 % | ∞ | 9 % / 29 % | 6,3 |
| rok 3 celý |  |  | ∞ |  | 29 |
| rok 4 · Les+Velkoměsto | 656 → 733 | 0 % / 0 % | ∞ | 1 % / 2 % | 52 |
| rok 4 · Nad mraky+Pól | 733 → 794 | 0 % / 0 % | ∞ | 0 % / 0 % | ∞ |
| rok 4 celý |  |  | ∞ |  | ∞ |

  Mediány letu bez štítu (good/pro, s): rok 2 9–18 / 32–60, rok 3 7–14 / 31–63. Bot good je proti skutečným hráčům slabý
  (viz K16), pro rok 2 projde na ~21 pokusů (dřív 18 při 4 blocích po 120 s).
## K28: vlastní karta hráče ve vzhledu karty cizího hráče (21. 12.)
- `k7CardOpen` skládá okno `k7Win` (třídy `k7card k7own n8cp`) z `N8U.cardHtml(c)` (společné tělo s kartou cizího hráče, K22) a patičky
  `.k7ft` (Rámeček, Titul – `N8.slots`, tlačítko Statistiky `.k12sb`). Rozbalení cedulek a zmenšení jména: `N8U.cardWire(w, panel, n)`.
- Data `k7MyCard()`: místní hodnoty hned (jméno, vzhled z `loadout()`, postup k úrovni `lp`, série, úroveň, medaile `medCnt()`, rekord
  max(best, ybest), nejdál `k12Far()`, rámeček a titul z `nr_info`); místo v Celkem, výhry, Rudý měsíc a cedulky z `nr_karta(vlastní jméno)`,
  poslední odpověď v `N8.st().myCard`. Karta se překreslí (`k7CardOpen(true)`) jen když se serverová data změnila. Bez serveru „–“ a 0×.
- Počet letů a Postava už na kartě nejsou: „Postava“ přibyla do Statistik (strana 2, skupina obchodu, nad „Nejčastější postava“).
- Kontroly: `test7.js` (karta: 6 dlaždic `.n8ct`, 2 sloty, Statistiky, Rudý měsíc a cedulky, bez „Letů“, vejde se), `test17.js` 10i
  (postava ve Statistikách).

## K29: názvy půlek roku 2, odpočet vánočních kusů, kód uložení pryč (21. 12. odpoledne)
- `TXTU.yHalf` = 8 názvů půlek (1. půlka kapitoly = 1. úsek + půl 2., 2. půlka = půl 2. + 3.): Lesem ke vsi, Vsí do vánice, Cesta do centra,
  Mezi mrakodrapy, Oblaky do bouře, Bouří ke hvězdám, Kry pod září, Domů do dílny. Mapa, `yBlName` (štítek „Rok 2 · Mezi mrakodrapy“), pruh po letu.
- Odpočet: `k17LeftH()` – červená pilulka `.ak-xm` (bez náklonu) pod názvem hry („Vánoční kusy ještě N dní“, poslední den „jen dnes“), do `K17.END`.
- Kód uložení zrušen: `SVBH()` vrací prázdno (kód šel padělat z kódu hry). Funkce `svCode`/`svLoad` a okno s kódem smazány při úklidu 23. 12.
- Štítek místa v roce 2 (8 teček): třída `.d8` – menší tečky a písmo, posunutý o 50 px doleva, aby nenarazil do misí (pravý okraj ≤ 845 px).

## K30: dárky a nákupy přes server (21. 12.)
- Přihlášený hráč (`N8.can()`) má dárky, koupené kusy, gadgety, úrovně vylepšení a věci na let na serveru (`nr_penize`, deník `nr_pen_pohyb`).
  Hra počítá a ukazuje jako dřív (dárky hned po letu, nákup hned), server potvrdí na pozadí a jeho stav vyhrává: blok „K30“ ve hře
  (`PEN` za `oneBack`), `PEN.apply` → `sync` přepíše `bank`, `upl`, `own` (kusy za výkon a zdarma drží hra), `gadOwn`, `ONE`, `colC`.
  Za letu a během nákupu se stav serveru nepromítá (počká). Při spuštění všichni od nuly (`nr8_spusteni.sql` maže peněženky).
- Fronta `xm-santa-penq` (jen v zařízení, do zálohy postupu nejde): let (`fin` → `PEN.flight`, posílá se s `nr_let_konec` jako `cid` + `ear`),
  denní dárek (`k7GiftTake`), medaile (`medClaim`). `bank = W.d + součet fronty`. Co nedošlo (bez připojení, chyba), pošle `PEN.flush`
  (menu, událost online, před nákupem) přes `nr_pen_let_off` / `nr_pen_denni` / `nr_pen_med`. `cid` = proti dvojímu připsání.
  Odměna 1 500 za dokončený rok je nově už ve `fin` (`PENC.rok`), ne v `yHomeEnd`.
- Stropy (`nr_cfg`, mění se jedním řádkem): let `pen_let_s` 18 dárků/s × min(čas na serveru, postup ve hře) + `pen_let_k` 200
  (bot „pro“ s plnými vylepšeními, nesmrtelný, s bonusy: nejvýš 8,9 dárku/s s Hvězdou, 7,3 s Pytlem navíc, 6–8 v rocích 2–7; zlaté +50 za úsek;
  karanténa statistik už dřív 15/s). Odměna konce kapitoly / roku jen do `nr_pen_cil` (podle pozic letu). Bez připojení `pen_off_den` 4 000
  dárků z letů za den (dobrý hráč s plnými vylepšeními ≈ 12 000 / h → 20 min; den podle hry, nejvýš 6 dní zpět), jeden offline let
  nejvýš `pen_off_dur` 3 600 s, odměna kapitoly offline nejvýš `pen_cil_off` 3 500. Úrovně: placené jen ty, které let získal (`ups` ≤ 2),
  nejvýš `pen_lvl_den` 5 za den. Neplatný let (stav `x`) jako offline let. Druhá šance se odečte na serveru podle `rev`.
- Utrácení `nr_pen_kup(druh, id, ach)`: `up`, `one`, `vratit`, `gad`, `kos` (vánoční kusy jen do `lim`), kolekce při nákupu kosmetiky.
  Ceník `nr_pen_cenik()` = `penCenik()` ve hře (test29 C1 hlídá shodu – po změně cen v `hra.html` přepsat i SQL). Klasický start letu
  (`nr_let_start`) spotřebuje `one`.
- Bez připojení: obchod zavřený (`showShop` → `.sh-off`, `TXT30.shopH/L`), sloty Náskok / Štít jen hláška `TXT30.slot`. Nad offline strop
  krátká hláška `TXT30.cap` (`N8.say`). Host / test / server bez `nr_pen_*` (`S.pen === false`): místní ekonomika beze změny.
- Server neověřuje přesně: dárky v letu (jen strop), splnění medailí (jen 1× za stupeň, částka ze serveru; všech 54 stupňů = 195 650, viz K46),
  úroveň (jen 5 za den), den série denního dárku (menší z hry a serveru), zámky odemykání v obchodě (jen cena a konto), počet kusů za výkon
  v kolekci (nejvýš 4), gadget / štít ve hře během letu (upravené zařízení může letět s nekoupeným – dárky stejně jen do stropu).
- Kontroly: `test/server/test/penize.test.sql` (44, spouští `spust.sh`), `node test29.js` (25: host beze změny, server vyhrává, po letu
  hned, offline obchod zavřený, fronta a strop, nákup potvrzen / odmítnut, denní dárek, ceník). Háčky `__t.pen()`, `__t.pendo`.
  Snímky `OUT=složka node test29.js` → `k30-obchod-offline-1280.png`, `-390.png`.

## K31: hustota roků 3+ podle délky bloku (21. 12.)
**Tento oddíl nahrazuje K39 (konec souboru): struktura roků 4+ i tabulky `Y16` jsou nové.**

- Bloky se s rokem prodlužují (60 → 120 → 240 → 480 s), hustota proto neroste s číslem roku, ale **klesá podle délky bloku**. Rychlost
  (`yVAt`), zásahy, skóre a dárky beze změny. Vše se ladí v tabulkách v `Y16` (jeden řádek na rok):
  - `dN` = hustota podle kapitol (Les, Velkoměsto, Nad mraky, Pól; 1 = rok 2; dělí `gT` a rozestupy koulí):
    rok 3 `[1.05, 0.88, 0.7, 0.68]`, rok 4 `[0.93, 0.88, 0.63, 0.62]`, rok 5 `[0.7, 0.68, 0.6, 0.6]`,
  - `sN` = násobek podílu zvláštních překážek (`sp bb gate lc mg`): 1 / 0,7 / 0,5 (dřív +1,5 bodu za rok),
  - `lN` = násobek podílu dvojitých a trojitých blesků (`k15LtN`): 1 / 0,7 / 0,4,
  - rok 6 a dál = řádek roku 5 × (1 + `dK5` 0,02 × (N − 5)), nejvýš × `dMx` 1,1 (rok 10).
- Oprava po kapitolách je nutná: rok 2 je nad mraky a na pólu o třetinu hustší než les (`gT` 0,8–0,9 s proti 1,25 s), takže stejný
  násobek nechá les moc lehký a pól neprůchozí. Po opravě je základní rozestup v roce 3 všude zhruba 1,15–1,3 s.
- **Pozor při ladění**: závislost není rovná. Nad mraky a na pólu mezi hustotou 1,0 a 0,8 dolet neroste (bot umírá víc na rampouších),
  teprve pod ~0,72 prudce stoupá (0,72: 14 / 45 %, 0,62: 28 / 50 %). Podíl zvláštních překážek má sám malý vliv (nahradí je obyčejné).
  Měř aspoň n = 150, rozptyl p je při n = 200 ±3 body.
- Rok 2 a Rudý měsíc beze změny: `yL()` = 0 pro N ≤ 2 a pro `K21.fly`; kola Rudého měsíce dál 1 + 0,04 × (kolo − 2), strop 1,3
  (`dK`, `dCap`, `pK`, `pCap` teď platí už jen pro ně). Hodnoty `ydv` porovnané se starou verzí ve 4 kapitolách × 8 časech × 14 kolech: shodné.
- Háčky: `__t.y16do.ydv(k)`, `yLtK()`; `bot.js` a `mer16.js` umí `"y16":{"dN":{"3":[1,1,1,1]}}` (zkušební tabulky bez zásahu do hry),
  `mer16.js` roky 5–7 (`"yrs":[3,4,5,6,7]`). `test16.js` 93 kontrol (10g rychlost, 10g2 tabulky K31 a meze 0,6–1,3, 10g3 Rudý měsíc).
- Naměřeno 22. 12. 2026, bot pro, bez vylepšení, n = 200 (Velkoměsto roku 3 n = 400); p = bez pomocné ruky / se štítem:

| blok | hustota (rok 2 = 1) | před K31: p | E | po K31: p | E | medián letu (s) |
|---|---|---|---|---|---|---|
| rok 2 celý (n = 100, beze změny) | 1 |  | 21 |  | 22 | 29–55 |
| rok 3 · Les | 1,05 | 21 % / 44 % | 4,0 | 22 % / 45 % | 3,9 | 54 |
| rok 3 · Velkoměsto | 0,88 | 5 % / 18 % | 8,8 | 15 % / 43 % | 4,7 | 47 |
| rok 3 · Nad mraky | 0,70 | 4 % / 15 % | 10 | 17 % / 48 % | 4,5 | 47 |
| rok 3 · Pól | 0,68 | 9 % / 29 % | 6,3 | 12 % / 41 % | 5,2 | 59 |
| rok 3 celý |  |  | 29 |  | 18 |  |
| rok 4 · Les+Velkoměsto | 0,93 / 0,88 | 1 % / 2 % | 52 | 5 % / 26 % | 7,5 | 103 |
| rok 4 · Nad mraky+Pól | 0,63 / 0,62 | 0 % / 0 % | ∞ | 8 % / 23 % | 7,1 | 70 |
| rok 4 celý |  |  | ∞ |  | 15 |  |
| rok 5 · celá cesta | 0,70 / 0,68 / 0,60 / 0,60 | neměřeno |  | 3 % / 12 % | 12 | 153 |
| rok 6 · celá cesta | × 1,02 | neměřeno |  | 4 % / 9 % | 15 | 146 |
| rok 7 · celá cesta | × 1,04 | neměřeno |  | 3 % / 7 % | 18 | 175 |

  Pokusů je v rocích 3+ míň než v roce 2, ale jsou delší. Bot good: roky 3–7 dál 0–1 % (E ∞), rok 2 E 320 (v K27 469, šum);
  mediány letu good rok 3 13–17 s, rok 4 17–24 s, rok 5–7 19–28 s.
- Překážek před hráčem mimo blesky (průměr / podíl času bez překážky): nad mraky rok 2 1,15 / 3 %, rok 3 0,84 / 16 %, rok 4 0,75 / 25 %;
  rok 5 les 0,62 / 38 % (prázdná místa nejvýš kolem 1 s, vedou přes ně řady dárků).

## K32: přechod mezi kapitolami bez brány (22. 12.)
- Roky 2+ a Rudý měsíc (i pól → les mezi koly): místo svítící brány se krajina plynule mění. Rok 1 beze změny (cutscény). Kód brány
  (`yArch`, `yStep`, `yDraw`) je smazaný, vše je v bloku „K32“ v `hra.html`, stav v `PR`.
- **Jak to funguje**: mezi kapitolami leží pás široký `PR.L` px, jeho střed `PR.m` projede Santou přesně v t = `PEND`. `prF(x)` = 0 (stará)
  … 1 (nová krajina) v místě x; řídí zem (`prGround`, `prSnow`), oblaka (`prSea`), kopce (`prSkew`), domy (`prRise`, rostou po jednom)
  i drobnosti u země (`prDeco`). `prQ()` = 0 … 1 celý přechod v čase: barvy nebe a `fx` (`prCol`), hory v oparu, měsíc.
  Kreslí `prBack` místo vrstev úseku. Šířka 4 s letu + přelet obrazovky = asi 6 s.
- **Střed pásu se řídí časem, ne dráhou** (`prStep`): do hranice urazí za zbývající vteřiny zbývající cestu. Saně (1,6× rychlost) sebrané
  nebo skončené uprostřed proto nic nerozhodí, jen se pás proti zemi nepatrně posouvá. Za hranicí už jede se zemí.
- Konstanty: `PR.T` 4 (náběh, s), `PR.pre` 9 (kolik s před hranicí se chystají vrstvy), klid: `PR.cA` 0,8 (poslední překážka před hranicí),
  `PR.cB` 0,5 (první nejdřív po ní), `PR.cT` 2 (nejmenší délka od okraje poslední překážky).
- **Klid na hranici** (`prHold` u `spawn()`): rozhodne se jednou, při první překážce, která by do klidu spadla. Mezera (zásah–zásah, i od konce bouřky) je
  2,0–3,7 s, průměr 2,5–2,8 s: poslední překážka staré kapitoly obvykle letí o něco dřív. Koule v klidu
  nevzniká (`prHoldBall`, `prCross`), řetězy a ledové brány jen na území své kapitoly a mimo klid (`prNoK6`). Dárky a bonusy v klidu být smějí.
- **Předkreslení** (`prPre`, volá `drawWorldBack`): vrstvy další kapitoly a drobnosti u země po jedné na snímek. Pozor: prohlížeč kreslení
  do pomocného plátna odkládá, dokud ho nikdo nepoužije, proto `bgTouch` plátno hned jednou zkopíruje mimo obraz. `bgStrip` má tvorbu
  pruhu zvlášť v `bgMk`.
- Území: překážka, koule a dárek si při prvním nakreslení uloží kapitolu `pz` (vzhled); podle ní jsou i úlomky (`slKind`) a příčina pádu.
- Název kapitoly a stuha „Kolo N“ jsou při přechodu menší v pruhu země (`PR.lo`). V menu se přechod ruší (`menuScene`), v `reset` taky.
- Úsporný režim: stejný přechod bez zadních vrstev, hvězd a drobností u země.
- Výkon (`node prechodperf.js '{"ps":[0,1,2]}'`, 1280×720 bez grafické karty, ms na snímek; volby `cpu` zpomalení, `low`, `fly` = Rudý
  měsíc, `rep`, `w` = nejpomalejší snímky; `HRA=cesta` změří jinou verzi):

| přechod | medián před → po | 95 % | maximum | první snímek |
|---|---|---|---|---|
| Les → Velkoměsto | 6,2 → 4,0 | 7,8 → 5,3 | 12,2 → 6,1 | 9,8 → 3,5 |
| Velkoměsto → Nad mraky | 3,6 → 3,4 | 5,6 → 4,9 | 8,9 → 6,3 | 6,6 → 3,1 |
| Nad mraky → Pól | 4,0 → 4,0 | 5,2 → 5,2 | 10,7 → 8,1 | 6,3 → 4,0 |
| Pól → Les (Rudý měsíc) | 4,3 → 4,0 | 6,0 → 6,4 | 9,4 → 13,3 | 7,2 → 3,9 |
| Les → Velkoměsto, úsporně | 3,4 → 2,1 | 4,1 → 2,7 | 14,0 → 4,3 | 6,1 → 2,3 |

  Před = prototyp 5aad188. Při 4× zpomaleném procesoru první snímek Les → Velkoměsto 53–92 → 15–26 ms; celý přechod je tam ale
  2–3× dražší než běžný let (medián kolem 26–32 ms), nejvíc stojí rostoucí domy a obloha překreslovaná kvůli změně barev.
- `node test32.js`: hranice krajiny na hranici kapitoly, klid (12 letů na každou z 9 hranic), vrstvy po jedné na snímek a žádná v prvním
  snímku přechodu, obraz těsně před a po začátku / hranici / konci, barva nebe a země snímek po snímku, pauza, pád, druhá šance, restart,
  menu, saně, start z 2. půlky, komín a úlomky podle území, celé lety rok 2, 3 a Rudý měsíc běžně i úsporně, chyby na stránce.
- Snímky: `node prechodshot.js '[{"name":"a","p":0,"seed":19,"ts":[-0.3]}]' složka` (`p` = kapitola před hranicí, `ts` = s vůči hranici,
  `low` = úsporný režim, `fly` = Rudý měsíc). Háček `__t.k32()` (`on`, `m`, `L`, `q`, `f`, `PR`, `kind`, `lcs`, `qi`/`qn` = předkresleno).
- Obtížnost (bot pro, n = 60, stejná semínka, 22. 12.): rok 2 celý E 21 → 22, rok 3 celý 18 → 15 (před = větev hustota34 bez přechodu).
  Rozdíly bloků jsou v rozmezí náhody (±6 bodů p). Měření bloků končí na hranici, takže zachytí jen klid před ní, ne po ní.
## K33: zvuky ve stylu dárku, hudba po kapitolách (22. 12.)
- Zvuky (blok ZVUK, `SND`): `gift` beze změny (Dominikovi se líbí), ostatních 13 je jeho „rodina“: `nt()` = sinus a slabá kratší oktáva,
  noty jen z G dur pentatoniky (`NT`: G A H D E), dobré události stoupají, špatné klesají (trojúhelník). Bonusy = akordy `PUC` podle druhu.
  Žádný šum. Stálý zvuk rakety je vypnutý (`THR_ON = false`, kód zůstal).
- Četnost: `GAP` = nejkratší odstup téhož zvuku v ms; `GAPL` (near, click) se do 120 ms po jiném zvuku vynechají. `chain()` = společná cesta
  ven (hlasitost, strop výšek, pojistka). Pojistka v novém kontextu začíná přivřená: při měření v OfflineAudioContext nutný rozběh ~1,5 s.
- Hudba (`MU` uvnitř SFX): soubory `test/hudba/{menu,les,mesto,mraky,pol}.mp3` (co kam patří: `test/hudba/README.md`). `want()` vybírá skladbu
  podle `st` a `pas`; let = kapitola, po pádu 1,2 s ztlumení a pak menu, jinak menu. Dva prvky `<audio>` přes Web Audio: kapitola → kapitola
  3 s prolnutí, konec skladby → její začátek 2 s, 10 s předem se chystá další. Opakovaný pokus do minuty pokračuje tam, kde skladba přestala;
  po přeletu do další kapitoly začíná od začátku. Vypnutí a skrytá karta = ticho a zastavení (pauza jen ztlumí, K55).
- Chybějící nebo nenačtený soubor: ticho, zkusí se až po události `online` nebo novém načtení. Prohlížeč k němu sám vypíše jeden řádek 404.
- Do K83 `sw.js` složku `hudba/` vynechával (čte se po částech, odpověď 206 do mezipaměti uložit nejde) a bez připojení byla hra bez hudby.
  Od K83 ostrá hra stáhne skladby celé na pozadí a části z nich vyřezává sama (oddíl K83). Zkušební verze hudbu dál neukládá.
- Kontroly: `node test33.js` (zvuky vykreslené a změřené, hudba přes místní http server se zkušebními tóny, ~1,5 min);
  `OUT=složka` uloží tabulku `zvuky.md`, každý zvuk jako WAV a `vse.wav`. Háčky `__fx.SFX._snd`, `_chain`, `_mu()`, `_thr()`.
- Obtížnost (bot pro, n = 60, 22. 12.): rok 2 celý E 21 → 23, rok 3 celý 18 → 17 (před = větev hustota34 bez přechodu).
  Rozdíly bloků jsou v rozmezí náhody (± 6 a víc bodů p). Měření bloků končí na hranici, takže zachytí jen klid před ní, ne po ní.

## K34: zpětná vazba, značka zdroje, přehled testu (22. 12.)
- „Napsat autorovi“ (`ohOpen`, vstup `[data-oh]` v nastavení a v pauze) → `ohPost` → `nr_ohlas_posli(druh, text, znamka, ctx)`. Bez účtu, bez
  připojení nebo se starším SQL (`nr_info.ohlasy` chybí) se nic neodešle ani neuloží: hláška `.oh-m` v okně (`ohWhy`), text zůstane.
  Údaje ke zprávě `ohCtx` (`OHV` = verze hry, zvedat s každou větší úpravou). Server z nich uloží jen známá pole.
- Odměna za první zprávu s aspoň 20 znaky, jednou za účet (`nr_profil.radce`): 300 dárků přes `nr_pen_zapis` + titul `radce` (`nr_kosm`, ve hře
  `N8U.TI`). Kratší zpráva se uloží bez odměny a nárok zůstává. „Začít od nuly“ ani spuštění nárok neobnoví.
- Otázka „Baví tě to?“: `ohMenu` (volá `showMenu`) → `ohDue` → `ohAsk`. Prahy `OHP`: 20 dohraných letů (`S12.fl`), druhý den hraní, druhé kolo
  7 dní po poslední ukázané otázce prvního, odklad 3 dny nejvýš 2×. Stav `xm-santa-ohq` {k kolo, n ukázání, nx nejdřív den, d0 první den}. Odklad se
  zapíše už ukázáním, takže křížek, start letu i zavření hry znamenají totéž. Nepodařené uložení známky = zeptá se zítra.
- Server: `nr_ohlas`, limity v `nr_cfg` (`ohl_den` 5, `ohl_celkem` 30, `ohl_min` 20, `ohl_darky` 300, `ohl_kol` 2); známky se do limitu zpráv
  nepočítají, jedna na kolo, hodinu jde opravit. Spuštění (`nr8_spusteni.sql`) z ohlasů nic nemaže; noční záloha je obsahuje.
- Značka zdroje: odkaz `test/?z=trida-2a` (a–z, 0–9, pomlčka, nejvýš 16) → `gy-zdroj` v zařízení (14 dní) → po založení účtu `nr_zdroj` →
  `nr_profil.zdroj`. Jen jednou a jen do 15 minut od založení účtu.
- Učitel: `nr_u_test` (návrat, mediány a trychtýř podle zdroje), `nr_u_konce_dal` (roky 2+ po blocích, Rudý měsíc po kolech), `nr_u_ohlasy`,
  `nr_u_znamky`. Konec Vesnice = pozice 80 s roku 1. Minuty = menší z času na serveru a postupu ve hře (pauzy se nepočítají).
- Kontroly: `node test34.js` (34; `OUT=složka` → snímky), `test/server/test/ohlas.test.sql` (spouští `spust.sh`), krok v `n8e2e.js`.
  Snímek učitele: `ukazka.sql`, `ukazka-ohlas.sql`, `ucitelshot.js`. Háčky `__t.ohlas` (`open`, `ask`, `due`, `q`, `ctx`, `P`, `fl`).
## K35: režim měření, zkouška zvuků, opravy kontrol (22. 12.)
- **Režim měření** (jen zkušební verze): Nastavení → „Měření obtížnosti“, nebo adresa `hra.html?mer=1` (bez přihlášení se zapamatuje
  a zapne se po něm). Vypíná „Ukončit měření“. Zapnutí i vypnutí = nové načtení stránky.
- **Postup hráče je netknutý z podstaty**: v režimu měření je jméno `localStorage` uvnitř hry zastíněné kopií v paměti (`MER`, úplný začátek
  skriptu), hra čte a píše jen do ní. Nic se nevrací zpátky, takže ani zavření stránky uprostřed letu nic nepokazí. Do skutečného úložiště jde jediný
  klíč `nr-mer:<sid>` (mimo předponu `xm:<sid>:`, takže se nedostane do zálohy na server a „Začít od nuly“ ho nesmaže).
  Server: `N8.can()` a `ok()` v `GYW` jsou vypnuté, `sb.rpc` a `sb.from` navíc nahrazené (počítadlo `MER.blk`). Pozor: přepínače zvuku a efektů
  změněné v pauze měření po ukončení neplatí.
- Blok (`MERB` = bloky `yBl` jako v `mer16.js`): `merPrep()` na začátku `start()` nastaví rok a půlku natvrdo, bez náskoku, pomocné ruky, druhé šance a
  návodu; „Se štítem“ = jeden štít do nárazu (totéž co pomocná ruka u bota, platí i s gadgetem, který štít na start jinak zakazuje). Gadget a
  vylepšení jsou skutečné. Konec bloku hlídá `merStep()` (před záchytným bodem a cutscénou), zápis dělá `merRec()`.
- Zápis pokusu (nejvýš 1 000 posledních): `[rok, půlka startu 0–7, "h" holý / "s" se štítem, 1 dolet / 0 pád / 2 přerušeno z pauzy, uletěné s bloku,
  kapitola 1–4, čas v kapitole, příčina (klíč DTHN), RRMMDDHHmm, gadget, úrovně mag x2 sled gval met, hustota na začátku bloku]`.
  Přerušené se do pokusů nepočítají. Podle hustoty se poznají pokusy z doby před změnou tabulky `Y16.dN` (nemíchat).
- **Srovnání s botem**: vložený text z „Zkopírovat výsledky“ uložit do souboru a `node mer35.js soubor.txt`. Čte řádek `MER1 [...]`, vypíše po blocích
  p bez štítu a se štítem s 90% intervalem, medián, E podle stejného vzorce jako `mer16.js` a vedle toho čísla bota pro (tabulka `BOT` v souboru =
  K27 / K31; po nové změně hustoty přeměřit `mer16.js` a přepsat). Ručně: p = dolety / pokusy „h“, ph = totéž pro „s“,
  E = Σ(k<5) (1 − p)^k + (1 − p)^5 / ph. Bot létá bez vylepšení a bez gadgetu: gadget Bomba nebo Pytel navíc snese náraz navíc, „holý let“ s ním není
  srovnatelný. Při 10 pokusech je interval asi ±25 bodů, na rozhodnutí o hustotě je potřeba aspoň 15–20 pokusů na blok; u dlouhých bloků říká víc medián.
- **Zkouška zvuků**: Nastavení → „Zkouška zvuků“, 23 tlačítek (K37) přes `SFX.play` (`SND35`), přepínače Zvuk a Hudba (platí natrvalo jako v Nastavení).
- **test7.js** (10 padajících kontrol) = chyba kontroly: podstrkávala `__t.k7day("2026-12-20")`, jenže dnešek hry schválně necouvá (`K7Y.mx`), takže od
  21. 12. 2026 platil skutečný den, série „skončila“ a dárek byl za den 1 (150) místo dne 5 (500). `h.js` má nově `now` (hodiny stránky) a sada
  běží od 20. 12. 2026 10:00. Další volby `h.js`: `sid`, `q`, `once`, `rpc`.
- **test24.js** (občas padal) = chyba kontroly: semínko letu z času. „Štítovou“ překážku někdy rozbily saně, které bot cestou sebral; jindy bot komín přeletěl
  nebo na něj podle pravidel dosedl, vedle stála druhá překážka, nebo kapitola skončila dřív, než vhodná překážka přišla. Teď pevné semínko a výběr
  osamocené překážky v čistém stavu a klidné výšce. `SEEDS=100 node test24.js` projede 100 semínek × 5 zkoušek.
- `node test35.js`: měření (stav bajt po bajtu, žádné volání serveru, začátky všech 15 bloků, dolety, zápis, text, schránka), zvuky, rozložení ve 4 velikostech.
  Háček `__t.mer()`.
## K36: městské překážky shora – semafor, hodiny, billboard (22. 12.)
- Místo cedule se šipkami tři druhy (blok „K36“ v `hra.html`, funkce `ck…`): `ckSem`, `ckClock`, `ckBill`. Společné tmavé pouzdro
  se světlým lemem (`ckBox`), závěsná tyč se světlým lemem po obou stranách (`ckMast`), barvy `CKC`. Zásah beze změny (`thr` 26), kresba končí 4 px pod ním.
- **Druh** `o.ck` (0 semafor, 1 hodiny, 2 billboard) a **podoba** `o.cv` (počty `CKV`) se zapíšou při vzniku překážky (`ckSet` ve `spawn`, i u brány
  komín + překážka shora). Losuje se z vlastní řady `ckRnd` odvozené ze semínka letu, nikdy z `rnd()`, jinak by se změnila trať. Váhy `CKW` 45 / 30 / 25 %.
  Druh, který je ještě vidět, se vynechá; tři stejné za sebou nikdy. Dostane ho každá překážka shora, kreslí se jen na území města (K32).
- Semafor: svítí jen červená nebo žlutá (`cv % 2`), zelená nikdy, nebliká. Krátká délka 2 světla, dlouhá dvě návěstidla.
- Billboard: panel nejvýš 90 px, delší překážku doplní tyč; motivy `ckMot` (hvězda, dárek, koule, zvonek), barvy ploch `CKB`. Druhá podoba (vysoký panel přes
  celou délku) je v historii větve `cedule`, commit „obě podoby billboardu“.
- Úlomky `ckKind` podle druhu. Vše předkreslené přes `akSpr` (klíč `ck<druh>_<délka>_<podoba>`).
- Statistiky a měření: klíč příčiny pádu zůstává `ic1`, jméno je „Městská překážka“ (společné; tři jména by příčinu rozdělila na třetiny a starší záznamy druh neznají).
- Kontrola trati: `node trat.js` (viz začátek souboru).

## K37: hudba a zvuky ve scénách (22. 12.)
- **Zvuky scén** (`SND`, stejná rodina jako dárek): `kfly` průlet saní (klouzavý tón G4 → H5 → D5), `kfall` padající dárek (4 tóny dolů; parametr = pořadí
  dárku, každý další začíná o stupeň níž), `klaugh` smích (trojúhelník G3–E3–G3–E3), `finale` fanfára 2,1 s. Pouštějí se přes `SFX.cs(jméno, parametr)`:
  mají vlastní zesílení, takže je `SFX.csCut()` při přeskočení (`csSkip`) nebo vypnutí zvuku měkce utne (asi 0,15 s).
- **Kdy hrají**: `csSnd(T, čas, n, jméno)` v krocích scén, jednou za scénu (události `csEv` 20–25). `kfall` je přímo u `csSpill`. Časy v s:

| scéna | průlet | smích | dárky | fanfára |
|---|---|---|---|---|
| úvod | 3,75 | 2,6 | 7× od 3,98 | – |
| konec lesa / krátce | 0,4 a 3,2 / 0,9 | 1,55 / 0,3 | 5× od 2,8 / 1× 0,9 | `chapter` na konci (6,0 / 2,1) |
| konec města / krátce | 3,4 / 0,3 | 1,6 / – | 4× od 3,5 a 3× od 5,78 / – | `chapter` na konci (7,1 / 2,1) |
| konec mraků / krátce | 0,4 a 4,3 / 0,3 | 1,4 / – | – | `chapter` na konci (6,7 / 2,1) |
| finále / krátce | 0,2 / 0,15 | – | – | `finale` s rozsvícením domu (5,6 / 1,9) |
| útěk / krátce | 4,5 / 1,8 | 3,6 / 1,3 | 3× od 4,8 / 2,1 | – |

- Přeskočená scéna: její zvuky se utnou, fanfára (pokud ještě nezazněla) zazní hned. `chapter` už nehraje na začátku scény (dřív ve `frame()`).
- „Méně efektů“ zvuky nemění (je to volba obrazu); ticho je jen při vypnutém zvuku / hudbě.
- **Hudba**: ve scéně na konci kapitoly (`pdone`) hraje skladba kapitoly dál na polovinu (`DUCK` 0,5 = −6 dB, náběh `DUCKT` 0,8 s), po ní nabíhá menu
  (obrazovka po letu). Úvod, finále a útěk hrají `menu`.
- **Opakování skladby**: prolnutí mělo stálý výkon už dřív (sinus / kosinus), ale skutečné skladby poslední ~1,3 s doznívají do ticha, takže by v něm byla díra.
  Posledních `XEND` 1,5 s souboru se proto nehraje; prolnutí je 3,5–1,5 s před koncem. Doba se neřídí rytmem, takže se na 2 s můžou potkat dva takty.
- Prvek se zastaví až krok po dojetí zesílení k nule (dřív se zastavil s nepatrným zbytkem hlasitosti).
- **Hlasitost hudby 30 → 22 %** (`MVOL`). Měřeno se skladbou města srovnanou na −16 LUFS: RMS dárku proti průměru hudby v pásmu oktávu pod a oktávu nad
  jeho tónem, osm výšek řady: při 30 % 4,2–7,1 dB, při 25 % 5,8–8,7, **při 22 % 6,9–9,8**, při 18 % 8,6–11,6. Nejslabší je `warn` (asi 2 dB) a záměrně tichý `near`.
- Kontroly: `testcs.js` část 9 (které zvuky a kdy, plné i krátké verze, úsporně, přeskočení), `test33.js` (vykreslení, ztlumení, skutečný výstup při
  opakování skladby s doznělým koncem, utnutí, ticho, začátek prolnutí na hranici kapitoly; `CAST=hudba` = jen hudba), `test35.js`.

## K38: tišší sběr dárků, zvuk vyzvednutí, průlet střely (23. 12.)
- **Dárek** (`gift`): krátké ťuknutí 66 ms (dřív 100), o 6 dB tišší, jeden tón bez horní oktávy, náběh 13 ms, řada stoupá jen G4–E5 (`SCALE`, dřív až H5).
  `GAP.gift` 120 ms = nejvýš 8 za vteřinu (při 60 snímcích vychází 133 ms, tj. 7,5); výška stoupá jen po zvucích, které opravdu zazněly.
  `giftO()`: náhodně ± 1 dB a ± 6 centů; po 2 s sbírání slábne o 1 dB za vteřinu, nejvýš o 4 dB. „Pauza“, která sílu vrátí, je delší než `GPAU` = 2,5 s:
  řady trvají jen 0,2–0,5 s a mezi nimi bývají 1–2 s, takže s kratší pauzou by se zeslabení téměř nikdy neuplatnilo (změřeno botem).
- **Vyzvednutí** (`claim`, 0,35 s, H4–D5–G5 a tiché cinknutí D6): denní dárek (`k7take`), medaile (`k12take`), odměna týdne a dne z okna výsledků (`resWin`, až server
  potvrdí), odměna za první zprávu (`ohPost`), splněné mise po letu (`k9StarFx`, jednou za obrazovku), nová úroveň (`k7Burst`), starý denní dárek `dgb` (vypnutý `FEAT.daily`).
  Tlačítka `.k7take, .k12take, .n8take, .dgb` proto nehrají klik (posluchač v SFX).
- **Průlet střely** (`whoosh`, klouzavý tón G5–A5–D5, bez šumu): `SFX.frame()` ho pustí 0,13 s před minutím, když střela (koule, holub, kulový blesk) proletí 40–150 px
  od hráče; čím blíž, tím silnější. Nejvýš jednou za 1,2 s. Zásah a daleké střely nic.
- **Výstraha** (`warn`): A4 → H5, pípnutí 0,15 s (dřív 0,09), špička + 5 dB. Odstup od hudby (mesto.mp3, 22 %, RMS přes celý zvuk): v pásmu ± půl oktávy 1,3 → 8,9 dB
  (tak ji měřil K37), v pásmu ± oktáva −0,9 → 5,6 dB.
- Špička a RMS v dBFS na výstupu hry, četnost za minutu letu (bot good, 4 kapitoly, 80 letů, 45 a 53 min; lety obou verzí nejsou totožné):

| zvuk | špička před → po | RMS před → po | za minutu před → po |
|---|---|---|---|
| `gift` | −18,4 → −24,5 (po 6 s sbírání −28,5) | −31,3 → −35,2 | 73 → 45 |
| `row` | −19,3 → −21,7 | −31,3 → −33,6 | 5,8 → 6,5 |
| `del` | −19,3 → −22,8 | −32,1 → −35,3 | 3,6 → 3,9 |
| `near` | −33,9 → −37,2 | −43,4 → −46,3 | 3,0 → 3,0 |
| `warn` | −23,6 → −18,6 | −37,0 → −31,9 | 3,1 → 3,4 |
| `pu…` | −15,9 až −21,6 → −19,0 až −24,6 | −32,3 až −33,3 → −35,1 až −36,2 | 1,1 → 1,0 |
| `hit` | −18,4 → −21,1 | −32,3 → −34,7 | 0,4 → 0,3 |
| `whoosh` | – → −29,3 | – → −38,4 | – → 1,9 |
| `claim` | – → −22,6 | – → −34,5 | menu |
| beze změny: `crash` −15,3, `sec` −16,9, `rev` −18,2, `record` −17,2, `chapter` −13,3, `finale` −13,1 | | | 1,7 / 0,7 / – / 0,3 / – / – |

- Stejná minuta letu ve městě bez hudby: celkové RMS −38,1 → −42,1 dBFS. Dárek je teď v pásmu ± oktáva jen asi 1 dB nad průměrem hudby (dřív 4,5–5): to je záměr.
- Tiché zvuky (`GAPL`) ustoupí 140 ms po jiném zvuku (dřív 120), jinak by se vešly mezi dva dárky.
- Zkouška zvuků má 25 tlačítek; „Řada dárků“ jde stejnou cestou jako ve hře, takže z 6 dárků po 80 ms zazní 3.
- Kontroly: `node test38.js` (četnost, zeslabení, vyzvednutí na všech místech, průlet), `test33.js`, `test35.js`. Četnosti: `node zvuk38.js '{"n":20,"sec":3,"lvl":"good","pu":1}' vystup.json`
  (bot + zápis každého zvuku, `HRA=` jiná verze). Se stejným semínkem bývá u obou verzí totožný první let (ne vždy, ověřit podle `g`), další se rozejdou.

## VYDÁNÍ: ostrá hra z test/ (23. 12.)
- **Kořen repozitáře se neupravuje ručně.** `node vydani.js` vyrobí z `test/` ostrou hru do kořene (`index.html` přihlášení, `hra.html`, `ucitel.html`,
  `sw.js`, manifest, obrázky, `hudba/`), `rozvazka.html` = přesměrování ze staré adresy (nese `?z=`, `v=2` obchází 10min mezipaměť Pages).
  Opakovatelné; `--kontrola` porovná kořen s test/, `--zpet` vrátí starou hru ze `stara/`, `--do=složka` nanečisto. Když vzor k úpravě ve
  zdroji chybí nebo je dvakrát, skript skončí chybou a nic nezapíše. `js/sb.js` je společný pro obě verze a skript ho nemění.
- **Přepínač `ZKUS`** (začátek skriptu v `hra.html`, `index.html`): true = zkušební. Při false: `GU.test` false (bez „Začít od nuly“, měření, zkoušky zvuků),
  přihlášení v `gy-user-vr` místo `gy-user-test`, postup `xm:V-<id>:` místo `xm:T-<id>:` (stará hra má `xm:<id>:`, zůstává netknutá kvůli návratu),
  `N8V` 4 místo 3, žádné `?art=1`, `?mer=1` a žádný žebříček staré hry (`lb`).
- **Po spuštění** (`nr_info.spusteno`) zkušební verze server nepoužívá (`S.ven`): účty, žebříčky a peněženky jsou společné a zkušební postup by se
  přes zálohu dostal do ostré hry. Server navíc od spuštění bere jen postup verze 4.
- Bez knihovny Supabase (bez připojení, blokovaná síť) je `sb` undefined místo chyby; dřív se hra vůbec neotevřela.
- Kontroly: `node vydani.test.js` (http pod /gymnasion/, stará adresa, manifest, service worker, přihlášení, `?z=`, verze postupu, návrat;
  od K83 i seznam souborů a verze mezipaměti v `sw.js`, Range z mezipaměti, hudba bez připojení);
  `OSTRA=1 node <sada>.js` pustí sady proti ostré verzi v kořeni (test, click, ui, prihlaseni, test34, test29, test4, test5, test16, test17). `test35.js` (měření) jen proti test/.
## K39: obtížnost roků – střídání délky a náročnosti (23. 12.)
**Hodnoty `vN` a `dN` nahrazuje K57 (konec souboru), struktura bloků platí.**
**Hodnoty `vN` a `dN` nahrazuje K57 (konec souboru), struktura bloků platí.**
- Proč: po K31 byl rok 3 řidší než rok 2 a rychlost rostla jen o 3,5 % za rok, takže další rok nebyl znát. Pravidlo: roste vždycky buď délka bloku,
  nebo náročnost (hustota a rychlost), ne všechno naráz.
- **Struktura** (`yBl`): rok 2 `[0…7]` po 60 s, roky 3 a 4 `[0,2,4,6]` po 120 s, roky 5 a 6 `[0,4]` po 240 s, rok 7+ `[0]` 480 s. Stejně na serveru
  `nr_body` (`nr8_server.sql`), v měření `MERB` (20 bloků: roky 2–6) a v `mer16.js` `BL`. Mapa, názvy, pruh po letu, HUD a pomocná ruka se řídí
  `yBl`: rok 4 vypadá jako rok 3, roky 5–6 jako dřívější rok 4, rok 7+ jako dřívější rok 5+.
- Uložená data: žádný převod. Záchytný bod se při načtení zaokrouhlí dolů na začátek bloku (`yBlStart`); staré body jsou platné i dál.
- **Ladí se jedním řádkem v `Y16`** (řádek = rok, sloupce = Les, Velkoměsto, Nad mraky, Pól; 1 = rok 2):
  - `vN` rychlost: 3 × 1,05, 4 a 5 × 1,10, 6 a dál × 1,155 (strop `VMAX` 880),
  - `dN` hustota: rok 3 `[1.15, 1.05, 1.08, 1.05]`, rok 4 `[1.25, 1.2, 1.2, 1.15]`, rok 5 `[1.07, 1, 0.75, 0.75]`, rok 6 `[1.1, 1.03, 0.76, 0.76]`,
    rok 7 `[0.8, 0.8, 0.66, 0.66]`; rok 8 a dál řádek 7 × (1 + `dK7` 0,02 × (N − 7)), nejvýš × `dMx` 1,06 (od roku 10),
  - `sN` podíl zvláštních překážek a `lN` podíl dvojitých a trojitých blesků: všude 1 (na dolet skoro nepůsobí, viz níž),
  - `cN` klid navíc po hranici kapitoly: roky 5+ 2 s (přičítá se k `PR.cB`, koule také o 2 s později).
- **Rok 1, rok 2 a Rudý měsíc beze změny**: tabulky platí jen pro roky 3+ mimo `K21.fly`; kola dál × 1,035 a + 4 %. Ověřeno porovnáním se starou verzí:
  hodnoty `ydv`, rychlost, blesky a hustota ve 4 kapitolách × 8 časech × 14 kolech a v roce 2 shodné. Hlídá i `test16.js` 10g3 a 10g4.
- `dN` je dělitel základního rozestupu, ne přímo počet překážek: rozestup má i pevnou část (zatáčka, řetězy, bouřky). Skutečný počet překážek a řetězů za
  minutu proti roku 2 (nezranitelný let, 40 letů na kapitolu): rok 3 + 16 / 5 / 5 / 7 % (celkem + 8 %), rok 4 + 24 / 15 / 14 / 14 % (celkem + 17 %).
- **Roky 5+ hustotu roku 4 neudrží**: při 1,1 všude doletěl bot se štítem 240 s v roce 5 v 1 % (E 230), při 1,2 v roce 6 vůbec. `sN`, `lN` ani klid to
  nezměnily (při `sN` 0,1 je dolet pořád 0 %). Nad mraky a na pólu dolet mezi hustotou 1,1 a 0,8 skoro neroste, láme se až kolem 0,75 (0,78 ~ 0,5 %,
  0,75 ~ 3 %, 0,72 ~ 4–9 %). Změna o 0,02 tam mění E o desítky procent: měřit s n aspoň 400.
- Měření: `node mer16.js '{"lvls":["pro"],"y1":false,"n":200,"yrs":[3,4]}'`; nově `"only":{"4":[2]}` (jen některé bloky) a `"b2":[0,3,5]` (totéž pro rok 2);
  zkušební tabulky dál `"y16":{"dN":{"5":[1,1,0.8,0.8]}}`. Bot pro, bez vylepšení, 23. 12. 2026:

| blok | v začátek → konec (px/s) | hustota `dN` | p (bez / se štítem) | E | medián letu bez štítu (s) |
|---|---|---|---|---|---|
| rok 2 · Les 1/2 (kontrola, n = 100) | 612 → 630 | 1 | 53 % / 89 % | 1,9 | 60 |
| rok 2 · Velkoměsto 2/2 (kontrola) | 666 → 684 | 1 | 25 % / 58 % | 3,5 | 33 |
| rok 2 · Nad mraky 2/2 (kontrola) | 702 → 720 | 1 | 29 % / 56 % | 3,1 | 35 |
| **rok 2 celý** (z K27/K31, beze změny) |  | 1 |  | **22** |  |
| rok 3 · Les | 643 → 680 | 1,15 | 12 % / 29 % | 5,8 | 50 |
| rok 3 · Velkoměsto | 680 → 718 | 1,05 | 4 % / 18 % | 9,4 | 29 |
| rok 3 · Nad mraky | 718 → 756 | 1,08 | 4 % / 23 % | 8,2 | 38 |
| rok 3 · Pól | 756 → 779 | 1,05 | 6 % / 30 % | 6,9 | 36 |
| **rok 3 celý** (n = 200) |  |  |  | **30** |  |
| rok 4 · Les | 673 → 713 | 1,25 | 5 % / 20 % | 8,6 | 38 |
| rok 4 · Velkoměsto | 713 → 752 | 1,2 | 4 % / 16 % | 10 | 27 |
| rok 4 · Nad mraky | 752 → 792 | 1,2 | 4 % / 14 % | 10 | 35 |
| rok 4 · Pól | 792 → 816 | 1,15 | 8 % / 17 % | 8,3 | 37 |
| **rok 4 celý** (n = 200) |  |  |  | **37** |  |
| rok 5 · Les+Velkoměsto | 673 → 752 | 1,07 / 1 | 0 % / 3 % | 38 | 62 |
| rok 5 · Nad mraky+Pól | 752 → 816 | 0,75 / 0,75 | 0 % / 5 % | 25 | 41 |
| **rok 5 celý** (n = 400) |  |  |  | **62** |  |
| rok 6 · Les+Velkoměsto | 707 → 790 | 1,1 / 1,03 | 0 % / 3 % | 41 | 53 |
| rok 6 · Nad mraky+Pól | 790 → 857 | 0,76 / 0,76 | 0 % / 2 % | 60 | 43 |
| **rok 6 celý** (n = 400) |  |  |  | **100** |  |
| rok 7 · celá cesta (n = 400) | 707 → 857 | 0,8 / 0,8 / 0,66 / 0,66 | 0 % / 4 % | **32** | 128 |

  Rok 7 má méně pokusů než rok 6, protože je to jediný blok, ale každý pokus je dvakrát až třikrát delší. Rok 10 (hustota × 1,06): se štítem asi 1 %
  (n = 200). Bot good (n = 100): rok 2 E 373, rok 3 0 % / 0 % (E ∞).

## K42: rok 3 Svítání – paleta a míchání překážek
- **Kdy**: jen klasická hra v roce 3 (i starší rok 3 z mapy a režim měření). Rok 1, 2, 4+ a Rudý měsíc beze změny. Menu a mapa jsou noční.
- **Vzhled**: `ROKPAL[rok]` = sada barev roku (12 úseků `t`, `city`, `ice`, hvězdy, polární záře, země a kouř `gr`). Další rok = další řádek.
  `rokPal(rok)` sadu přepne a zahodí předkreslené vrstvy (0 = noc, stejná sada = nic). `rokVzhled()` ji vybírá podle `yFl`; volá se jen v `reset()`
  (start letu) a `menuScene()` (menu), nikdy za letu. Konec roku 3 (domov, Nový rok) proto zůstává ve svítání až do dalšího startu nebo menu.
  Natvrdo psané modré barvy blízkých kulis převádí `r3Col` při předkreslení (`R3.sc`), za snímek nic navíc. Místo měsíce je slunce (`r3Sun`).
  Polární záře v roce 3 vypnutá; hory na pólu sahají o 10 px níž (jinak mezi nimi a mořem svítil oranžový proužek).
- **Pravidlo**: `r3Mix(x)` ve `spawn()` nahradí část skupin překážkou z jiné kapitoly (`R3M.p` = 0,3 v každé kapitole; nic nepřidává).
  `R3M.T[kapitola]` = `[váha, druh, odkud]`: "" = komín / visící / trám, `lc` řetěz, `mg` ledová brána. Les bere z města; město z lesa, mraků a pólu;
  mraky z města a pólu; pól z mraků a města. Vzhled, úlomky i název příčiny pádu jdou z `o.pz` (jako K32), točení, houpání, délku varování řetězu
  a pohyb brány si překážka nese ze své kapitoly (`R3M.K` v `ydv`). Hustota a výška mezer zůstávají domácí. Řetěz a brána dodržují `k6Can` a `prNoK6`.
- **Bot pro** (`node mer16.js '{"lvls":["pro"],"y1":false,"n":60,"par":2,"yrs":[3]}'`, bez vylepšení), `Y16` beze změny:

| blok | E před (K39, n = 200) | p po (bez / se štítem) | E po (n = 60) |
|---|---|---|---|
| Les | 5,8 | 7 % / 35 % | 6,4 |
| Velkoměsto | 9,4 | 5 % / 17 % | 9,2 |
| Nad mraky | 8,2 | 3 % / 15 % | 10 |
| Pól | 6,9 | 10 % / 32 % | 6,0 |
| **rok 3 celý** | **30** |  | **32** |

- Nástroje: `test42.js` (paleta a míchání jen v roce 3, celý rok 3 bez chyb), `rok3shot.js` (snímky skutečného roku 3, 12 úseků a přechody),
  `trat.js` umí `ROKY='[0,2,4,6,-1]' LETU=3` (−1 = Rudý měsíc), `perf.js` umí `"yrs":[2,3]`.
- Výkon (`node perf.js '{"yrs":[2,3],"secs":40}'`, bez grafické karty): rok 2 medián 11,6 ms, rok 3 10,7 ms na snímek (průměr 12,3 / 12,0).
## K40: horní pruh – pasáže, procenta, praporek (23. 12.)
- **Pruh uprostřed nahoře** (`lisHud`) = cesta od posledního záchytného bodu k dalšímu. Vlevo obrázek právě letěné pasáže, vpravo té, do které se letí
  (domeček = konec roku), nad pruhem název pasáže na tmavě modré pilulce, v pruhu procento. Stejné ve všech rocích. Kde blok vede přes víc pasáží
  (rok 3+), procento běží dál a mění se jen název a levý obrázek. Rudý měsíc: štítek „KOLO N“ a krátký fialový pruh s obrázky kapitol, bez procenta.
- **Vlevo nahoře** jen dárky, hned za nimi násobič komínů ×N a přírůstek „+N“ (`k5Hud`); pod tím měřič s bleskem, vedle něj 2× a těsné průlety, níž bonusy.
  V Rudém měsíci nad tím zůstává velké skóre. Mise vpravo jsou o 28 bodů blíž k pauze (konec x = 870, pauza začíná na telefonu na 885).
- Blok počítá `lisBl()` (přepočet jen při změně pasáže), podíl `lisU()`, text `k40Pct()` (přepisuje se jen při změně čísla).
- **Po přeletu bodu** hláška `TXTU.yCk` = „+1 pasáž“ ze `secCross` (rok 1) a `yCkpt` (rok 2+); procento jede od 0.
- **Praporek ve světě** (`lisWorld`, `FLG`): místo se určí jednou, za pravým okrajem, z dráhy, kterou Santa za zbývající čas uletí (i s doběhem saní);
  pak jede se zemí (`dist`), takže neposkočí. Když hráč sebere saně až s praporkem na obrazovce, mine ho o chvíli dřív, než bod nastane.
  Před domovem, na konci kapitoly roku 1 a v Rudém měsíci není.
- **Značka nejdál** (lucerna se stuhou, `rmSet`): jen v roce 1 a jen v nejdál odemčeném úseku; v hotových pasážích a po dohraném příběhu není.
- **Po letu** v klasické hře místo skóre „pasáž · NN %“ a „Nejdál: Rok N · pasáž · NN %“ (`k40Far`); stuha v roce 1 je „Rok 1 · kapitola“.
- Skóre (`score()`, `yScAt`) i data pro server beze změny. Háček `__t.k40()`; kontroly `node test40.js` (OUT=složka → snímky).
- **Dodatek 23. 12. večer** (větev `hud2`): levá část má dva pevné řádky (dárek, počet, ×N, +N / měřič, 2×, těsné průlety), souřadnice počítá `akHud` do `R`
  a `k5Hud(R)` podle nich kreslí; poskočení čísla jde od jeho středu, takže nic nepřekryje ani s pěti číslicemi. Rudý měsíc: počet dárků 25 px (klasická 32),
  pod řádkem tmavá pilulka, pohárek s výsledkem týdne vpravo od skóre (`hudCup`; bez výsledku se nekreslí, po překonání je žlutý, u dlouhého skóre se zmenší).
  Název nad pruhem: `lpFont` zmenší písmo jen názvu širšímu než 150 bodů (dnes žádný není). Kontroly 9a (960 kombinací) a 9b (všechny názvy) běží i s písmem Poppins,
  které je širší než Arial; skutečné Baloo 2 se tu nenačte. `TAB=1` vypíše šířky, `VP=844` pustí jen jedno rozlišení.
- **Praporek** (`lisWorld`) není na konci kapitoly roku 1 (následuje scéna) ani na konci roku. **Po letu** (`akFlown`, `akStrip`) jsou jen pasáže, které let
  proletěl: rok 1 od `secFrom`, rok 2+ od `yFromP`; do tří názvy, od čtyř obrázky. V roce 3+ se výplň poslední pasáže liší od čísla nahoře (to je podíl bloku).
- **Dodatek 23. 12. pozdě večer** (větev `hud3`, vybrané návrhy natrvalo; platí místo starších odstavců o pruhu, praporku a řadě po letu):
  - **Panel za letu** (`lpPanel`, rozměry `LPT`): obrázek pasáže, název, procento, pruh, obrázek další pasáže. Písmo názvu `lpFont(název, lpMw())`, místo pro procento je
    vždy na dvě číslice, takže se velikost názvu za letu nemění. Rudý měsíc má stejný podklad a zaoblený pruh, rozložení beze změny.
  - **Procento má jediné pravidlo: podíl právě letěné pasáže** (rok 1 úsek 40 s, rok 2+ půlka kapitoly 60 s). Počítá ho `lisU` a zaokrouhluje `lpPc`; stejně panel za letu,
    nadpis a panel po letu, „Nejdál“ (`k40Far`) i žebříček Celkem (`postupAt`). Vpravo je proto vždy další pasáž, ne další záchytný bod.
  - **Přelet do další pasáže** (`LPA`, 0,75 s): obrázek cíle přejede doleva a odkryje nový název a pruh od nuly, vpravo naskočí další obrázek. Méně efektů: prolnutí 0,3 s.
    Nový let (`LPA.q = -1` v `reset`) animaci nemá.
  - **Záchytný bod** (`lpSave`): ve světě nic (praporek, čára i kruh kolem Santy pryč); k přejezdu navíc záblesk panelu, zvuk a malé „Uloženo“ s fajfkou (`TXTU.yCk`, hláška
    s `sv: 1`). „Uloženo“ zůstalo, protože v rocích 3+ panel přejíždí u každé pasáže, ale ukládá se jen u některých.
  - **Po letu** (`akFlown`, `akStrip`, styly `.pp`): hotové pasáže malé s fajfkou, poslední velká s názvem, procentem a pruhem; od čtyř pasáží menší (`.sm`), od pěti bez názvu.
  - **Rok**: po letu štítek „Rok N“ (`.yrt`) před názvem pasáže a tenký lem panelu v barvě roku (`pzB`, `.rk1`–`.rk6` ze žebříčku); na stuze zůstala jen kapitola.
    Za letu jen lem (`LPYC`), štítek se vedle názvu nevejde.
  - **Dočasný návrh, jen ze souboru:** `?bod2=1..3` (BOD2-NÁVRH) = tři nenápadné značky bodu ve světě (světýlka, závoj záře, lucerna). Po výběru smazat blok i řádky s komentářem.
## K41: žebříček Celkem – rok, pasáž, procento (23. 12.)
- Místo čísla skóre řádek „obrázek pasáže · Rok N · název pasáže · NN %“. **Pořadí se nemění**, řadí se dál podle skóre postupu na serveru.
- Vzhled = varianta B ze `zebricek.png`: barva roku je tenký lem řádku (2 px), rámeček obrázku a písmo „Rok N“. Třídy `.rk1`–`.rk6` (`--rc` lem, `--rt` písmo): 1 šedomodrá,
  2 zelená, 3 modrá, 4 fialová, 5 zlatá, 6 a dál červená. Vlastní žlutý řádek má pod barvou ještě tmavou linku, aby zlatá roku 5 nezanikla. Procenta jsou bílá.
- Záložka Celkem nemá levý panel, řádky jsou přes celou šířku okna. Týden a Dnes levý panel mají (odpočet uzávěrky, odměny, minulý týden). Věta o rámečku Polárka je ve
  výběru rámečku na vlastní kartě (`T.frPol`).
- **Společná funkce** (blok K41 v `hra.html` před záchytnými body roku), jediné místo převodu:
  `postupSc(skóre)` a `postupAt(rok, sekundy od začátku roku)` → `{ N, i, nm, u, pc, home }` (rok, čtvereček 0–12, název, podíl 0–1, celá procenta, doma).
  `postupMy()` = nejlepší skóre vlastního hráče, nejmíň odemčený záchytný bod. `pzH(o, třída)` = hotové HTML řádku. Háček `__t.postup.{sc,at,my}`.
- Procento = podíl právě letěné pasáže (od 23. 12. večer, dřív podíl bloku); název = pasáž, kde hráč skončil.
  Na hranici začíná další pasáž s 0 %; konec roku = „Santa je doma“, 100 %.
- **SQL beze změny.** `nr_zebricek('celkem').hodnota`, `nr_karta().rekord` i `okoli` z `nr_let_konec` jsou skóre C (jen postup), ze kterého jde rok a místo spočítat
  (`SV`/`SVC`, `yBase`, `yRate` = `sv`, `y_r0`, `y_rk` v `nr_cfg`). **Kdo změní tabulku na jednom místě, musí i na druhém**; hodnoty `sv` hlídá `test41.js` A1.
  Bez skóre se ukáže číslo.
- Kde: okno žebříčku Celkem, žebříček po letu (úzký sloupec: obrázek, rok a procento, bez názvu; na telefonu i bez hvězdy úrovně, aby se vešla jména), karta vlastní i cizí
  (jedna dlaždice „nejdál“ s pruhem místo dvojice Rekord + Nejdál), statistiky (řádek „Nejdál“ bez obrázku místo Rekord, Rekord v roce a Nejdál) a řádek pod jménem v menu
  při prvních letech. Cedulka a kolečko 1/2/3 „Rekord“ se jmenují „Nejdál“ (klíč `best` zůstal).
- Čísla zůstávají: záložky Týden a Dnes (podle `meritko`: `rm` = nejlepší let Rudého měsíce, `posun` = o kolik bodů postupu se hráč posunul), Rudý měsíc a starý žebříček `lb`.
- Kontroly: `node test41.js` (`OUT=složka` uloží snímky).
## K45: opravy prvních pěti minut

- (1) První let začne počítat až po „Drž“ a „Pusť“ (`nvWait`): do té doby stojí čas úseku `t`, body, mise i zápis vzdálenosti
  (`NV.dw` = co zatím ujela krajina, od `bdp` se odečítá). Na server tak bez hraní jde nejvýš let s pozicí 0. Když hráč jen drží,
  štítek „Pusť“ po `NVW` = 6 s znovu naběhne (`NV.ndg` = kolikrát).
- (2) Bez dotyku (`nvKb`) je první štítek `NVT.holdK` „Drž mezerník nebo myš = nahoru“ a stojí pod Santou (za něj se nevejde).
- (3) Mezerník a šipka nahoru zmáčknou jen tlačítko, které je opravdu vidět (`btnFree`: střed `#go`, v pauze `#resB`, nesmí nic
  zakrývat). Nové okno tedy není potřeba nikde vypisovat. V textovém poli se klávesy hry neberou.
- (4) Host s připojením: `TXT8.guest`. (14) Pohár v menu otevře Celkem, dokud je Rudý měsíc zamčený.
- (5) Lehká mise: `K7D.easyT` 15 s a nový cíl nejmíň jako poslední splněný stejného druhu (`K7M.eg`).
- (6) Přihlášení: bez značky `gy-byl` (a bez postupu jiného hráče než hosta) začne stránka na „Nový hráč“; věta o hře `.about`,
  poznámka k heslu `.note`; zapomenuté heslo řeší autor hry.
- (8) Druhá šance se nenabízí v prvních `REVF` = 5 letech hráče. V kontrolách `__t.set("norev", 0)` nabídku zapne hned.
- (9) Zámky podle míst: Doleť za Vesnici, Od Velkoměsta, Za Velkoměstem. (10) Popisy vylepšení a štítů pro nováčky.
- (11) „Přeskočit návod“ jen v prvním letu do kroku „Vyhni se“. Karta Rudého měsíce se ukáže po návodu, nebo hned, jak je režim
  odemčený (`k21Show`).
- (12) Série dní: jeden vynechaný den ji nezruší (hra `streakGet` i server `nr_serie`: rozdíl nejvýš 2 dny).
- `node test45.js [složka]` – kontroly bodů 3, 4, 5, 8, 9, 10 a 14 ve dvou oknech, se složkou uloží snímky. Bod 1 a 11 `test19.js` (E),
  bod 6 `prihlaseni.js`.
## K44: rozlišení se nesnižuje po jednom zadrhnutí (23. 12.)
- Příčina „kostičkovaného“ obrazu: hra měřila okna po 45 snímcích a jediné špatné okno (7 snímků nad 30 ms) hned snížilo rozlišení
  o stupeň, uložilo ho natrvalo (`nr-kcap`, `nr-kbad`) a zakázalo návrat. Změna rozlišení navíc zahodí předkreslené vrstvy, takže další okno mohlo být
  špatné kvůli ní. Zpět nahoru smí jen displej rychlejší než 60 Hz (snímek pod 12 ms). Ve zkoušce (844×390, dotyk, hustota 3, nezpomalený
  procesor, vytížený stroj) spadla stará verze v prvním letu 1,34 → 1 → 0,67, i když medián snímku byl 16,7 ms a 95 % snímků do 16,8 ms.
- Teď: snižuje se až při 3 špatných oknech z posledních 5. Neměří se prvních 5 s letu po načtení, 2,5 s po začátku letu, pauze a návratu
  z pozadí, předkreslení a přelet hranice kapitoly, 1 s po načítání skladby a po snímku nad 200 ms, 1,5 s po změně rozlišení (`PERF`).
- Dno: hustota displeje ≥ 2 → 1 bod plátna na 1 CSS pixel (telefon 844×390: 0,72), nejvýš ale 960×540; jinak 0,67 jako dřív.
- Když ani dno nepomůže (snímek se nezkrátí aspoň o 12 %, typicky strop 30 snímků/s v úsporném režimu telefonu), vrátí se původní
  rozlišení a do načtení stránky se nesnižuje.
- Úložiště `nr-kv2`: `u` = úroveň, na kterou hra stoupla, `n`/`k`/`t` = spuštění se snížením po sobě, kam, kdy. Každé spuštění začíná na plném;
  nižší hned od startu až po 3 takových spuštěních a jen 7 dní. Klidné hraní (60 dobrých oken) záznam smaže. Staré klíče se zahazují.
- Zkušební verze: v nastavení a pauze řádek „Rozlišení: 100 % (1286×724)“; 100 % = výchozí, víc = hra ho sama zvýšila, méně = „sníženo“.
- Trvalé zpomalení proti ed60d3b (21. 12.) se nenašlo: rok 1 má ve všech kapitolách prakticky stejný počet kreslicích příkazů na snímek (fill 105,7 vs. 105,8;
  114,4 vs. 114; 108 vs. 108,1; 114,9 vs. 115,1). Čas `perf.js` na vytíženém stroji 23,4 vs. 21,6 ms, po kapitolách od −4 do +21 % (šum).
  Dočasně dražší je jen přelet hranice kapitoly v roce 2+ (K32), proto se do měření rozlišení nepočítá.
- `node test44.js` podstrkuje délky snímků rovnou do `perfTick` (háčky `__t.k44()`, `__t.k44do.tick`), nezávisí tedy na rychlosti počítače.
## K46: medaile na pět stupňů, kusy za výkon podle vzácnosti (23. 12.)
- Přání majitele: stříbro za dárky v jednom letu padlo v prvním letu, Zombík byl za rok 1 a zlatý Santa za rok 2. Medailí je **14**: 4 příběhové (jeden stupeň)
  a 10 řad po **5 stupních** (`MEDT`: Bronz, Stříbro, Zlato, Ametyst, Diamant) = **54 stupňů**. Dřívější „34“ byl počet stupňů (4 + 10 × 3), proto se
  v okně, na tlačítku a na kartě hráče počítá do 54 (`MEDN`).

| medaile | prahy 1 / 2 / 3 / 4 / 5 | odměny |
|---|---|---|
| `p1` Les za námi | Dokonči Zasněžený les | 200 |
| `p2` Světla města | Dokonči Velkoměsto | 400 |
| `p3` Nad oblaky | Dokonči Nad mraky | 600 |
| `home` Santa je doma | Doveď Santu domů | 1 000 |
| `yr` Další roky | 2 / 3 / 4 / 5 / 7 | 2 000 / 4 000 / 7 000 / 12 000 / 20 000 |
| `lv` Úroveň hráče | 5 / 10 / 20 / 50 / 120 | 300 / 1 000 / 3 000 / 5 000 / 10 000 |
| `dm` Mise dne | 3 / 7 / 15 / 30 / 75 | 200 / 600 / 1 500 / 3 000 / 7 000 |
| `st` Série dní | 3 / 7 / 14 / 30 / 60 | 200 / 600 / 1 500 / 3 000 / 7 000 |
| `gt` Dárky celkem | 4 000 / 15 000 / 50 000 / 180 000 / 600 000 | 150 / 800 / 3 000 / 6 000 / 13 000 |
| `ch` Komíny celkem | 100 / 350 / 1 000 / 3 500 / 12 000 | 150 / 800 / 3 000 / 4 500 / 9 000 |
| `nr` Těsné průlety celkem | 100 / 400 / 1 200 / 4 000 / 12 000 | 150 / 800 / 3 000 / 4 500 / 9 000 |
| `rw` Celé řady celkem | 150 / 600 / 2 000 / 7 000 / 25 000 | 150 / 800 / 3 000 / 4 500 / 9 000 |
| `g1` Dárky v jednom letu | 400 / 800 / 1 400 / 2 000 / 2 600 | 150 / 500 / 2 000 / 4 000 / 8 000 |
| `fl` Počet letů | 50 / 200 / 700 / 2 200 / 7 000 | 100 / 500 / 2 000 / 4 000 / 8 000 |

- Součet odměn **195 650** (dřív 55 850): příběh 2 200, stupně 1–3 42 950, 4. stupně 50 500, 5. stupně 100 000.
- Měření (`kariera.js`, jeden běh na úroveň, 20 min denně, kupuje vylepšení): **good** 2 h = 15 315 dárků, 281 komínů, 323 těsně, 601 řad, 207 letů,
  nejvíc v letu 463, úroveň 10; **pro** 3 h = 51 849 / 1 023 / 764 / 2 375 / 122, nejvíc v letu 2 553, úroveň 9. Pro dokončil rok 3 po 1,0 h a rok 5 po 2,9 h;
  good za 2 h nedokončil ani rok 2. Celý rok jedním letem (nezranitelný bot, plná vylepšení, n = 2): rok 3 ≈ 3 250, rok 5 ≈ 2 900, rok 7 ≈ 2 400 dárků – proto
  „Dárky v jednom letu“ končí na 2 600 a stupně nerostou 3–5×. Mise dne a Série dní omezuje kalendář. Stupně 4 a 5 jsou z tempa dopočítané, ne odehrané.
- Vzhled (`K12MED`): stupně 1–3 kulaté, 4 = fialový šestihran na žluté stuze, 5 = diamant na zlaté záři. V kartě pět značek (`.k12d`, `t4` čtverec, `t5` kosočtverec).
- **Kusy za výkon** (`MEDF`, texty `K17.ACH`): Zombík = domů v roce 3 (`yr2`, dřív konec roku 1), zlatý Santa = domů v roce 5 (`yr4`, dřív rok 2),
  Zlatá kometa = 30 dní v sérii (`st4`, dřív 14), Korunky = 1. místo v týdnu (beze změny, příznak serveru). První tři server neověřuje (hlásí je hra), jen
  v kolekci uzná nejvýš 4. Kdo kus odemkl podle dřívějších podmínek a má ho v `own`, tomu zůstává.
- Server: ceník `med` má 54 klíčů (`yr1`…`yr5`), `nr_pen_json` hlásí `ms: 5`, `nr_profil_uloz` bere počet medailí do 54; tělo `nr_pen_med` je stejné. Starší server
  `ms` nehlásí → hra nabídne k vyzvednutí jen stupně 1–3 (`PEN.medMax`, `medPay`), ametyst a diamant počkají. Titul Sběratel zůstává za 25 stupňů.
- Uložená data: `medConv` (jednou, `M12.v` 2) odebere stupně, na které hráč podle nových prahů nemá; vyzvednutá odměna zůstává v `clm` a podruhé se nevyplatí.
- „Dárky v jednom letu“ (a „nejvíc v letu“ ve statistikách) počítá i Rudý měsíc, ale **bez zdvojnásobení Pytlem navíc** (`die.gEarn − GB.bag`). Na server jde totéž
  číslo jako `sum.g1`, `nr_stat_pridej` z něj bere `gMx` (starší hra `g1` neposílá = platí `g`). Dárky celkem a konto dál s pytlem. Rudý měsíc (bez vylepšení,
  nezranitelný bot, n = 1): 1 336 po 1. kole (8 min), 2 931 po dvou, 4 509 po třech; hrající bot pro (n = 40) nejvýš 1 895.
- Zvuk vyzvednutí (`SFX.claimAt`): víc odměn rychle za sebou – nový zvuk ztlumí doznívající předchozí (0,01 s) a je o stupeň výš (nejvýš 4), po 1,2 s pauzy zase
  od základu; nejkratší odstup 90 ms (dřív 500 ms, druhý zvuk se zahodil). Špička 2× po 90–500 ms i 5× po 100 ms nejvýš + 0,7 dB (`test33.js`).
- Kontroly: `test12.js` (oddíl 2b a kusy za výkon), `test17.js` 4b0–4c, `test29.js` E1–E2 (starší a nový server), `penize.test.sql` + 4.
## K43: rok 4 Bouře – vzhled a blesky všude (23. 12.)
- **Vzhled**: `R4` = zapnuto. Vzhled všech roků přepíná jen `rokVzhled()` → `rokPal(rok)` (společné s rokem 3, K42): v `reset()` (začátek letu) a v `menuScene()` (menu má vždy základní vzhled), nikdy uprostřed
  letu. `rokLook()` = rok klasické hry (i starší rok přes mapu), 0 v příběhu a v Rudém měsíci. `rokPal()` nejdřív vrátí noční sadu a přes ni zapíše `ROKPAL[rok]` (rok 4 dopočítá `r4Mk()`): přepíše palety `BGT`, `WL`, `BGCITY`, `BGNEAR`,
  `BGICE` na místě a zahodí předkreslené vrstvy (`BGC`, `SPR`, `BG.zc`, `PF`); ukládají se podle úseku, ne podle roku.
- Mraky `r4Sky` (tři řady ve dvou pruzích, v přechodu kapitol se prolínají), šikmý sníh `r4Snow` **za herní vrstvou**, blízké domky, kry a iglú tlumí
  `r4Tint`, led u země je tmavší, třetina visících překážek v lese a ve městě je bouřkový mrak (stejný zásah). Úsporný režim: jeden pruh, bez sněhu a záblesku.
- **Blesky ve všech kapitolách**: tabulka `K43LT` u `ydv` (jen `k43On()` = klasický rok 4) přepíše `lw`, `ltN`, `ltW`, `lt2`, `lt3`. Les jen jednoduché,
  město občas dvojité, nad mraky beze změny, pól delší varování a méně vícenásobných. V lese a ve městě nový úsek pauzu mezi vlnami nezkrátí (`k6Sec`).
- **Obtížnost**: `dN` roku 4 `[1.3, 1.3, 1.3, 1.2]`, `lN` `[0, 0.5, 1, 0.75]`. Bot pro, n = 120: Les 6,6, Velkoměsto 8,7, Nad mraky 11, Pól 9,4,
  **celý rok E 35** (před K43 37 při n = 200; cíl 38–48 nesplněn). Vyšší hustota (1,38 / 1,36 / 1,3 / 1,25) dala 34, tedy totéž v mezích šumu. Bot pro na
  jednoduché blesky neumírá a během vlny nepřibývají překážky, takže pro něj je vlna oddech; pro člověka bude rok 4 nejspíš těžší, než bot ukazuje.
- **Zvuky** `zap` (úder) a `thunder` (hrom, parametr = síla): jediné šumové zvuky (`hiss`), pro všechny blesky ve hře i blesk ve scéně konce mraků.
  Před vlnou jednou tiché zahřmění (0,3). `GAP`: úder 340 ms, hrom 1 500 ms. Vzdálený záblesk v kulisách je schválně bez zvuku.
- Roky 2 a 3 a příběh: `trat.js` proti verzi před K43 shodné. Kontroly `test43.js`, snímky `rok4shot.js`, výkon proti roku 2 `rok4perf.js`.
## K47: řada dárků pokračuje i mezerou ledové brány (23. 12.)
- Jediná výjimka z „dárek nikdy v překážce“: `mgRow` (volá ho jen `mgSpawn`) doplní do řady u pohyblivé ledové brány dva **stojící** dárky v mezeře, které
  `k6Gifts` kvůli bráně vynechal. Řada má 6 dárků po 38 px. Týká se úseku 4.3 roku 1, pólu v dalších rocích a cizí brány v roce 3; v úsecích 4.1 a 4.2 roku 1 už celá byla.
- Nespotřebuje `rnd()`: překážky, koule a bonusy jsou stejné jako před K47 (ověřeno bez sbírání dárků; sebrání každého dárku náhodu posouvá i dřív,
  takže prostý `trat.js` se od pólu liší). **Rudý měsíc beze změny** (`K21.fly`): `ROKY='[-1]' node trat.js` dává shodný otisk včetně dárků a skóre.
- Kontrola `test47.js` (se složkou navíc uloží snímek `brana.png`).
## K48: rok 5 Cesta zpět – vzhled (24. 12.)
- **Kdy**: jen klasická hra v roce 5 (i starší rok 5 z mapy). Menu, příběh, Rudý měsíc a ostatní roky beze změny. Jen vzhled: pořadí kapitol
  ani trať se nemění (`trat.js` roky 2–5 shodné s verzí před K48). Přepínač prototypu `?rok5=1` neexistuje.
- **Vzhled**: `R5` = zapnuto, nastavuje jen `rokPal()`. Sada `ROKPAL[5]` se dopočítá z noční sady při prvním použití (`r5Mk`, barvy převádí `r5Col`:
  modré do modrozelené, teplé a sněhové zůstávají). `w` může být pole po úsecích (velký měsíc a záře všude, město a bouře tlumené).
- **Pozor na `fog`**: řídí pohyb vloček a ty berou `Math.random`, takže změna `fog` v sadě roku posune náhodu a změní trať. Proto se v roce 5
  nemění a měsíc ve vánici rozjasňuje výjimka v `mA`.
- **Polární záře** `r5Aurora`: tři široké závěsy s paprsky. `r5Blit` ji překresluje do vlastního plátna každý třetí snímek; úsporný režim má stojící obrázek (`aurLow`).
- **Čitelnost**: nerozsvícený drát řetězu je v roce 5 světlejší (na tmavých domech zanikal), kry u země jsou tlumeně modrozelené, ať z nich ledové brány
  vystupují, mraky v popředí bouře nejsou syté.
- **Výkon** (`node rok4perf.js '{"yr":5}'`, velmi vytížený stroj, medián ms rok 2 / rok 5): les 37,6 / 41,5, město 41,0 / 49,4, mraky 47,7 / 53,7, pól 50,1 / 50,3;
  úsporný režim 18,6 / 23,3, 22,9 / 28,1, 32,0 / 32,7, 28,1 / 27,1. Před `r5Blit` bylo město 60,7. Na skutečném telefonu nezměřeno.
- Nástroje: `test48.js` (kontroly), `rokshot.js` (snímky libovolného roku po kapitolách: překážky, blesk, řetěz, brána, přechod, konec roku).
## K51: nabídka dne (24. 12.)
- Každý hráč má na pražský den jednu věc z obchodu se slevou. Vybírá a účtuje **server**: `nr_nabidka()` → `{ok, nab: null | {kus, puvodni, cena, sleva, koupeno, konec, zbyva}}`.
  `nr_nab_vyber` = pořadí podle md5(hráč | den | kus) mezi kusy z ceníku, které hráč nemá (bez včerejšího, vánoční do konce prodeje); když má všech 20 kusů
  kosmetiky, gadget (`gad:bomb`), jinak null. `nr_nab_dnes` první výběr dne uloží do `nr_penize.nab`, takže ho nezmění další nákup ani změna pravidel.
- Pravidla: jeden řádek `nr_cfg` `nab` (`zap`, `slevy` [cena do, %, %], `zaokr`, `kos`, `gad`): do 5 000 30/35 %, do 15 000 25/30 %, dražší 20/25 %, na desítky.
- Nákup `nr_pen_kup('nab', kus)`: cenu bere ze své nabídky; když kus dnes nabízený není (po půlnoci), odmítne a neúčtuje nic. `kos` / `gad` na nabízený kus
  účtují taky cenu nabídky (hra bez nabídky). V deníku má nákup `info.nab` = sleva. Koupeno = hráč kus vlastní.
- Hra (blok K51 za K30): **`nabidkaDne()`** → `{kus: "char:peng" | "rocket:…" | "trail:…" | "gad:…", cena, puvodni, sleva, konec (ms, hodiny zařízení), koupeno}` nebo
  null (host, bez připojení, starší server, zamčená část obchodu, nic k nabídnutí). Volání samo řekne serveru (po startu, pak nejvýš po 10 min); když se nabídka
  změní, přijde `document` událost `nabidka` – menu se má podle ní překreslit. Po koupi vrací dál objekt s `koupeno: true`.
- Obchod: pruh `nabH` ve všech záložkách (třída `nabOn` o kousek sníží karty), klepnutí ukáže věc v její záložce, kupuje se tam. V mřížce štítek `.nabK`
  (u nabízeného vánočního kusu místo „Vánoce 2026“, ten zůstává v náhledu). Hláška serveru (`N8.say`) je nově vidět i v obchodě, dřív se odmítnutý nákup vrátil mlčky.
- Kontroly: `test51.js` (22, `OUT=složka` → snímky), `penize.test.sql` (+22), `n8e2e.js` (+3). Háčky `__t.nab()`, `__t.nabdo`, `__t.set('secU', n)`.

## K52: bezpečnostní prověrka serveru (24. 12.)
- `nr8_server.sql`: rezerva stropu dárků (`pen_let_k`) nabíhá za prvních 10 s letu; souhrn letu nad 4 kB se zahodí, seznam medailí nad 4 kB odmítne;
  offline lety jen za dny od založení účtu a od spuštění; nové heslo od učitele (min. 6 znaků) smaže `auth.sessions` hráče;
  „Smazat skóre“ smaže i `nr_stat`; noční záloha navíc `penize`, `hraci`, `nej`, drží se 14 dní.
- Karanténa (`nr_cfg`, přepsáno jednou, značka `k52_karantena`): `k_letu_hod` 40 → 240, `k_mezera_ms` 40 → 5, nové `k_rm_s` 1 440 s
  (delší let Rudého měsíce čeká na učitele).
- Rychlost: indexy `nr_let_nej`, `nr_let_sc`; `nr_kosm` nepočítá celé pořadí pro každý řádek. 500 hráčů a 200 000 letů na vytíženém
  stroji: žebříček Celkem 18–26 s → 0,7–1,2 s, konec letu 8,1 s → 2,3 s.
- `nr8_predkontrola.sql` má 12 řádků; 8–12 čtou práva tabulek a funkcí (i těch, které nejsou v repozitáři). `server_at` = kdy se SQL spustilo.
- `nr8_pojistka_role.sql`: spouštěč, který hráči zakáže měnit si roli a jméno; spustit jen když řádek 8 nehlásí OK.
- Kontroly: `test/server/test/bezp.test.sql` (spouští `spust.sh`).

## K49: nastavení – posuvníky hlasitosti, tři stupně grafiky, odhlášení (24. 12.)
- **Okno** (`akSetH(game)`, `akSetBind`, CSS `.nsg`): v menu Hudba, Zvuky, Grafika, Celá obrazovka, Napsat autorovi, Úvodní stránka, Odhlásit se; zkušební tlačítka
  a řádek „Rozlišení“ jen při `GU.test`. V pauze totéž bez Úvodní stránky a Odhlásit se (vedou tam přes Menu, ať nikdo neztratí let omylem).
- **Hlasitost**: `SFX.setVol("m" | "s", 0–100)`, `SFX.vol(k)`; uloženo v zařízení `nr-vol` = `{m, s}` (stejné pro všechny hráče zařízení). Výchozí `VDEF` = 80 % = přesně
  hlasitost před K49 (hudba `MVOL` 0,22, zvuky `VOL` 0,55), zesílení = (p / 80)²: 100 % = +3,9 dB, 40 % = −12 dB, 0 % = ticho (hudba se zastaví).
  Vypínače `snd` / `mus` zrušeny: dokud hráč nic neposune, starý vypnutý přepínač = 0 %. `setSound` / `setMusic(bool)` zůstaly jen pro kontroly.
  V pauze hudba nehraje, při posunutí se ozve na 2,5 s (`preT`); posuvník Zvuky po puštění zahraje `del`.
- Posuvník je vlastní prvek (`akVolBind`), ne `<input type=range>`: ten po tažení drží klávesnici a Esc / mezerník v pauze by nefungovaly. Počítá i s hrou otočenou na výšku.
- **Grafika** `setGfx("low" | "mid" | "high")`, uloženo v zařízení `nr-gfx`: Nízká = `lowFx` + plátno 960×540 (`KLOW`), při sekání klesá až na dno K44, nestoupá a do `nr-kv2` nepíše;
  Střední = automatika K44 beze změny (výchozí); Vysoká = `Kcap` 2 (strop plátna 1920×1080 nebo jemnost displeje), `perfTick` nic neměří.
  Převod: `xm-santa-lowfx` zapnuté → Nízká, čte se jen do první volby. `__fx.setLowFx` přepíná už jen efekty (bez uložení), `__fx.setGfx`, `__fx.gfx()`.
- **Celá obrazovka** (`fsPick`, `akFsSync`): ukazuje skutečný stav; schová se na iPhonu a v nainstalované aplikaci. Kdo ji vypne, tomu se na telefonu klepnutím na Hrát sama nezapne (`nr-fsno`).
- **Odhlásit se** (`akOut` → `N8.bye`): dotaz, dopošle peněženku a postup (nejdéle 4 s), `sb.auth.signOut()` jako na přihlášení, smaže `UKEY` a jde na `index.html`. Postup v zařízení zůstává.
  Bez připojení hláška a hráč zůstane přihlášený. Host má místo toho „Přihlásit se“.
- Esc zavírá horní z otevřených oken (dřív spodní).
- Kontroly: `node test49.js` (hlasitost měřená na výstupu, převod, stupně, odhlášení, čtyři velikosti; `OUT=složka` = snímky).

## K53: server ověřuje medaile (24. 12.)
- `nr_pen_med` zaplatí stupeň jen když na něj hráč podle serveru má (`nr_med_ma`). Prahy `nr_med_prahy()` = `MEDS` ve hře – po změně prahů
  přepsat i SQL (test29 C3). Nesplněné vrátí v `ne` [{k, ma, chce}], neúčtuje je a stupeň ve hře zase čeká; hláška `TXT30.medN / med0 / medK`.
- Zdroje: příběh a roky = nejdál z letů ve stavu `ok`; součty, nejvíc v letu a počet letů = `nr_stat.s` + `nr_stat.off` (rezerva `med_rez` 5 %);
  série = dny s letem; mise dne = nejvýš jedna za den s letem; úroveň = nejvýš tolik, kolik dovolí 6 hvězd za let a 5 za den.
- `nr_stat.off` = lety bez připojení (hra k nim posílá `sum`, `yr`, `p0`, `p1`), nejvýš `med_off_s` 3 600 s za den a ne víc času, než je věk účtu; postup jen v příběhu, roky 2+ jen s připojením.
  Do žebříčků ani do „nej“ nejde. Počty v letu nad `strop` × (délka + 5 s) se nezapočítají.
- `pen.med` = vyplacené stupně; `PEN.onMed` podle nich srovná `M12.clm` (jiné zařízení, upravený prohlížeč). Medaile čeká ve frontě na zápis letu.
- Převod starších hráčů: jednou (`k53_prevod`) ze zálohy `nr_postup` na serveru se stropem; spuštění ho smaže.
- **Opravená chyba**: `n8pos` v příběhu nepočítal kapitolu, server proto od 2. kapitoly lety odmítal („Neplatný cíl letu“). Hlídá `n8e2e.js`.
## K50: hlavní menu, mapa s cestou roků, žádné vlaječky (24. 12.)
- **Menu** (`showMenu`, blok K50; styly platí jen pro `.ak-menu.mn`, obrazovka Rudého měsíce `.k21p` se nemění). Nahoře dva stejně široké panely (profil / pohár,
  medaile, nastavení) a mezi nimi název. Vlevo Nabídka dne `#nabC`, vpravo Denní dárek `#pfDaily` (`#dgGo` = vyzvednout rovnou, klepnutí jinam = okno 7 dní).
  Po vyzvednutí na stejném místě menší `#wkC` Tvůj týden (já a dva sousedé, odměna nebo kolik chybí na vyšší místo, čas do konce); bez žebříčku
  `#dmC` mise dne. Dole `#k21C` (fialové), `#mapB` (tyrkysové), `#go`, `#misB` (oranžové, okno `mnMise`), `#shopO` (modré), pod Hrát řada výbavy `.ak-slots`.
- **Co kdy vidět:** `MNP` = klíč → pravidlo (dnešní `unl()`, `k21Show()`, `k21Open()`), `mnVidi(klíč)`. `mnUkaz(klíč, true | false | null)` prvek ukáže, schová nebo vrátí
  k pravidlu – jediné místo pro postupné odemykání. Nový hráč vidí jen Santu, Hrát a Nastavení (`tl` = pravý panel jen s kolečkem).
- **Hrát** ukazuje to, co se spustí (`mnGo()` → `{N, nm, i, pc, nx, done}`): výběr z mapy, jinak nejdál. Starší hotové místo = „Splněno“ a plný pruh.
- **Nabídka dne** = `nabidkaDne()` a událost `nabidka` z K51; karta se překreslí sama (`mnOffer`). Zkoušky: `__t.nabidka({kus, cena, puvodni, sleva, konec, koupeno})`, null = zpět na server.
- Šipka zpět, věšáček (`ak-swap`), štítek startu (`startChip`, `#mapC`) a celá obrazovka v menu nejsou. Santa se převléká klepnutím na něj.
- Celá obrazovka, „Úvodní stránka“ a „Odhlásit se“ jsou v okně Nastavení (K49).
- **Mapa** (`mapYrs`): řada 6 karet `.mpy` s krajinou v barvě roku. `dn` hotový (fajfka), `nw` aktuální (stejné kolečko, prázdné), `nx` nejbližší další (zámek a krajina),
  `fr` vzdálenější (zámek), `qq` od roku `YRQ` = 6 (otazník), `on` = prohlížený. Od roku 5 šipky v hlavičce, řada se posouvá podle prohlíženého roku. U pasáží aktuální = `ring`.
- **Náhledy** `test/rok-1.jpg` … `rok-5.jpg`, `rok-0.jpg` = neutrální pro roky bez vzhledu (víc než `YRV`). Vyrobí je `node nahledy.js`; nový vzhled = řádek v `ROKY`, zvednout `YRV`,
  název do `YRN`. `vydani.js` je bere samo (jpg ve složce test).
- **Žádné červené vlaječky** (trvalé pravidlo majitele): mise „Proleť celý úsek“ = šipka mezerou (`gate`), kapitola po letu = její čtvereček (konec roku domeček), konec pruhu
  v mapě od roku 7 = hvězda, značka nejdelšího letu `recMarker` = zlatá tyč s hvězdou, díra v ledu = lucerna.
- `node test50.js` (OUT=složka → snímky): tři velikosti, překryvy, klepací plochy, skutečná klepnutí, mapa, nový hráč, hledání vlaječek v kódu.
## K55: nahrané varianty přírodních zvuků, přechody hudby, zvuky prostředí (24. 12.)
- **Nahrávky** `test/zvuky/<role>-a|b.mp3` (ElevenLabs, flow 5WF0CTdWep1Fnx8HpTSt; mono 44,1 kHz, 96 kb/s, 210 kB; hraje je i posuvník Zvuky z K49). Role: `zap`, `thunder`, `far` (hrom 0,3), `bird` (průlet
  holuba ve městě, dnes stejný tón jako `whoosh`), `whoosh`, `sled` (bonus Saně), `kfly`, `klaugh`, `crash`, `hit`. Ostatní zvuky jsou tónové a nemají se měnit.
- **Výchozí stav = výběr majitele 24. 12.** (`RSEL` v bloku ZVUK): zap B, thunder B, far B, bird A, whoosh B, sled B, kfly B, klaugh B, crash A, hit B; `""` = tónový zvuk. Nepoužité
  soubory zůstávají v repozitáři, hráčům se nestahují. Ve zkušební verzi si jinou volbu pamatuje `xm-santa-zvuky2` (jen v daném zařízení, ostrá hra ji nečte; starý klíč `xm-santa-zvuky`
  se už nečte). Po načtení stránky se předem stáhne jen 10 zvolených souborů (service worker je pak drží i bez připojení), všech 20 až po otevření Zkoušky zvuků.
- `REC` = zesílení, se kterým má nahrávka ve hře stejnou špičku jako dnešní zvuk. Po výměně souboru: `ZISK=1 node test55.js` a čísla přepsat. Stejná špička neznamená stejný
  dojem hlasitosti; doladit podle poslechu.
- Nahrávky jdou přes `_hi` (hlasitost a pojistka, bez stropu 5 kHz, který by ztlumil rolničky). Nenačtený soubor = dnešní zvuk. Četnost (`GAP`) platí dál, obchází ji jen `SFX.rec.test`.
- `zap-a` a `whoosh-b` se nepovedly (téměř ticho, resp. dutý úder), místo nich jsou výřezy: `zap-a` = začátek hromu A bez basů, `whoosh-b` = střed Krampusových saní A.
- **Hudba**: pauza hraje dál na 35 % (dřív ticho); po pádu hraje skladba kapitoly 1,2 s tišeji a prolne se do menu (dřív ticho a teprve pak náběh); při pomalé síti hraje stará
  skladba, dokud se nová nenačte (nejdéle 30 s, dřív 4 s a ticho); nenačtená skladba se zkusí znovu po 15 s, zatím hraje předchozí nebo menu; Safari: místo ve skladbě se nastaví
  znovu po načtení hlavičky; výstup přerušený hovorem / Siri se zkusí probudit sám, zaseklý probudí dotyk. Ruší to „pauza = ticho“ z K33.
- **Zvuky prostředí** (`AMB`, `zvuky/amb-*.mp3`, 230 kB): všem hraje **jen Bouře v roce 4** (stáhne se až hráči v roce 4), hlasitost řídí posuvník Zvuky. Město, mraky a pól jsou vypnuté, `AMB.on` je zapne jen ve zkoušce zvuků. Smyčka 7,9 s se točí uvnitř souboru, který má na konci 0,4 s
  zopakovaného začátku. −26 LUFS × 0,174 = asi 12 dB pod hudbou.
- Kontroly: `test55.js` (délky, špičky, volba, záloha, bez připojení, prostředí), `test35.js` (okno), `test33.js` část `prechody` (každý přechod hry, hlasitost po celou dobu).
## K56: kontrola celé hry (24. 12.)
- `node obrazovky.js složka ['{"vps":["tl"],"only":"menu,obchod"}']` projde všechny obrazovky ve 4 velikostech, uloží snímky a hlásí prvky mimo okraj, překryvy,
  malé plochy pro prst, uříznuté a drobné texty. `BALOO=složka` = písmo jako u hráčů (npm `@fontsource-variable/baloo-2`).
- `node plynulost.js '{"cpu":4,"gfx":"low"}'` měří čas snímku po kapitolách roků 1–5 a Rudého měsíce; `HRA=cesta` = jiná verze.
- Ve hře: `toastY` (hlášky za letu dokloužou), `svgDraw` (obrázky panelu z mezipaměti), menší ořez zadní ruky postav, obrázky panelu se chystají v menu,
  neviditelné plochy pro prst (`::after`) v oknech, obchodě, mapě a na přihlášení, žádné červené vlaječky (stejné tvary jako větev `menu`).
- `vydani.test.js`: dokud je v kořeni stará hra, zkouší vydání v dočasné kopii repozitáře.
## K65: barvy Santy v jedné kartě (24. 12.)
- Santa červený, modrý a zelený jsou v obchodě jedna karta „Santa“ (`K65G`, tři tečky) a barva se přepíná kolečky v náhledu (`.k65b`, 44 px; nevlastněná má zámek a kupuje se
  dole jako dřív). Jen zobrazení: `santa`, `santaB`, `santaG` zůstávají třemi kusy (vlastnictví, server, ceník, sbírka „n/24“, nabídka dne, jména v kartě hráče), SQL beze změny.
  Zlatý Santa zůstává zvlášť (kus za výkon). Další postava s barvami = řádek v `K65G`; mřížka hledá kartu kusu přes `k65Card(cat, id)`.
- Kontroly: `test65.js` (barvy, nákup, telefon), `test51.js` G1–G2 (nabídka dne na barvu); `test17.js` jen upravené klepání.

## K57: obtížnost s vylepšeními, lehčí začátek roku 1 (24. 12.)
**Hodnoty `Y16` z K39 a K43 tímto neplatí** (struktura bloků `yBl` ano). Roky 2–7 jsou laděné na bota pro s vylepšeními, ne bez nich. Rok 2 má nově vlastní řádek (`yL()` = 0 už jen
pro kola Rudého měsíce). Rudý měsíc beze změny (`trat.js` `ROKY='[-1]'` shodné s 1e01e6a, vzorce hlídá test16 10g3 a 10g4).

| rok | rychlost `vN` dřív → teď | hustota `dN` (Les, Velkoměsto, Nad mraky, Pól) dřív → teď | pro: dřív s vyl. | **pro: teď s vyl.** | pro: dřív bez vyl. | pro: teď bez vyl. | good: teď s vyl. | nováček | čas pro |
|---|---|---|---|---|---|---|---|---|---|
| 1 | beze změny / až −8 % | zmírnění `K57E` (rozestupy × 1,25–2 v lese, ke konci × 1) | – | – | 18 ± 0,4 | 16 ± 0,2 | 53 ± 2 (bez vyl., dřív 55) | úseky níž | 13 min |
| 2 | 1 → 1,04 | 1 / 1 / 1 / 1 → 2,1 / 2 / 1,55 / 1,65 | 8,6 ± 0,1 | **11 ± 0,2** | 21 ± 1 | 39 ± 1 | 83 ± 4 (dřív 30 ± 2) | neměřeno | 11 min |
| 3 | 1,05 → 1,08 | 1,15 / 1,05 / 1,08 / 1,05 → 2,28 / 2,17 / 1,66 / 1,6 | 7,3 ± 0,4 | **20 ± 0,8** | 30 ± 2 | asi 90 | neprojde (dřív ~800) | neměřeno | 30 min |
| 4 | 1,1 → 1,11 | 1,3 / 1,3 / 1,3 / 1,2 → 2,75 / 2,69 / 1,83 / 1,88 | 7,4 ± 0,4 | **54 ± 3,4** | 32 ± 2 | asi 460 | – | – | 67 min |
| 5 | 1,1 → 1,13 | 1,07 / 1 / 0,75 / 0,75 → 2,3 / 2,05 / 1,54 / 1,54 | 5,1 ± 0,4 | **62 ± 6** | 42 ± 9 (K39: 62) | asi 1 400 | – | – | 2,3 h |
| 6 | 1,155 → 1,155 | 1,1 / 1,03 / 0,76 / 0,76 → 2,56 / 2,22 / 1,68 / 1,71 | 4,0 ± 0,4 | **108 ± 16** | 90 ± 19 (K39: 100) | neprůchozí | – | – | 4 h |
| 7 | 1,155 → 1,175 | 0,8 / 0,8 / 0,66 / 0,66 → 1,65 / 1,25 / 0,85 / 0,85 | 2,0 ± 0,2 | **119 ± 21** | 23 ± 6 (K39: 32) | neprůchozí | – | – | 7,6 h |

Vylepšení, se kterými se počítá (z příjmů: rok 1 dá do začátku roku 2 asi 5–7 tisíc dárků, dál dárky z letů): náskok vždy; rok 2 úroveň vylepšení 1, rok 3 úroveň 2,
rok 4 úroveň 3 a k tomu 1 štít a 1 druhá šance (350 dárků na let); rok 5 úroveň 4, 2 štíty, 1 druhá šance (850); roky 6 a 7 úroveň 4 / 5, 2 štíty, 2 druhé šance (1 300).
Let v průměru vydělá: rok 2 230, rok 3 430, rok 4 460, rok 5 870, rok 6 890, rok 7 1 720 dárků. V letech 2 a 6 tedy plná výbava na každý let z letů samotných nevyjde (zbytek mise, medaile, denní dárek).

- **Rok 1 = tabulka `K57E`** (jen příběh, `e57v` v `dfv`, `e57("v")` v `baseV`): 13 hodnot od začátku 1.1 po konec 4.3, mezi nimi plynule. `F1`, `FS` a `DF` se neměnily, protože z nich
  berou roky 2+ a Rudý měsíc. Zmírnění končí na začátku 4.3. Úroveň bota `nc` (nováček) v `mer57.js` je mezi `avg` a `nov`, seřízená na úsek 1.2 dřívějšího roku 1 = přes 20 pokusů.

| úsek | nováček dřív | nováček teď | good dřív | good teď |
|---|---|---|---|---|
| 1.1 | 2,2 | 1,5 | 1,2 | 1,2 |
| 1.2 | 16–41 | 3,6 | 1,8 | 1,2 |
| 1.3 | neprošel (0 z 200) | 6,6 | 2,6 | 2,1 |
| 2.1 | ~105 | 12 | 2,2 | 1,4 |
| 2.2 | neprošel | 19 | 3,5 | 2,0 |
| 2.3 | neprošel | 37 | 4,3 | 1,8 |
| 3.1 | neprošel | neprošel | 3,7 | 2,1 |
| 3.2 / 3.3 | neprošel | ~100 / ~200 | 3,6 / 7,3 | 4,7 / 8,7 |
| 4.1 / 4.2 / 4.3 | neprošel | neprošel | 6,1 / 7,8 / 11 | 6,4 / 7,7 / 13 |

| hráč (bot se nezlepšuje) | konec Lesa | konec Velkoměsta | konec roku 1 | konec roku 2 |
|---|---|---|---|---|
| nováček | asi 7 min | asi 35 min | bez zlepšení ne | bez zlepšení ne |
| good | 4 min | 7 min | 30 min | asi 1,5 h, když má na každý let plnou výbavu (rok 2 sám asi 1 h) |
| pro | 3 min | 6 min | 13 min | asi 25 min s výbavou |

- **Vyšší hustota sama dlouho nic nedělá** (s vylepšeními 1,3 skoro nic, 1,6 málo), pak láme prudce. Rok 7 je nad mraky a na pólu mezi 0,9 a 1,45 stejně těžký (dolet ~0,3 %), pod 0,9 rychle povoluje
  (0,85 ~ 0,9 %, 0,82 ~ 1,3 %, 0,77 ~ 3,5 %). Rok 8 (× 1,02): 1 dolet z 1 000.
- Roky 2 a 3 majitel 24. 12. ráno změkčil: první návrh K57 (rok 2 `[2.5, 2.45, 1.87, 2]`, pro 18, good 355; rok 3 `[2.5, 2.38, 1.82, 1.76]`, pro 36) ani druhý (rok 3 `[2.39, 2.28, 1.75, 1.7]`, pro 27) neplatí.
- **Nástroje**: `mer57.js` (rychlé měření; režim `zivoty` = let nárazem nekončí a z počtu nárazů se dopočítá dolet pro libovolný počet životů, režim `primo` = skutečný let s výbavou `KIT`),
  `tab57.js štítek` (vyhodnocení), `prulet.js` (hledač průletné cesty se skutečnou fyzikou). `HRA=kopie.html` měří zmrazenou kopii. `zivoty` u roků 3–7 podhodnocuje pokusy o 15–60 %
  (kdo drží štít, dostává míň štítů z bonusů), konečná čísla proto vždy `primo`. `mer16.js` a `mer35.js` mají nové hodnoty.
- **Průletnost**: 9 600 s letu na rok (roky 2 a 3 v konečné podobě 3 800 s), 0 míst bez cesty i s okrajem 12 px a tlačítkem nejvýš po 0,2 s.
- Kontroly: `test16.js` 103 (10g5 = rok 1), `test.js`, `test32.js` (mez skoku obrazu 2,7 %, město je o 4 % rychlejší), `test35.js`.
## K58: vánoční dárek za první dny (24. 12.)
- Kdo od 24. do 26. 12. (pražský čas **startu letu na serveru**) doletí aspoň jeden platný let dlouhý aspoň 10 s (klasika i Rudý měsíc), dostane jednou
  za účet rámeček **První Vánoce** (`vanoce26`), titul **U toho od začátku** (`odzacatku`) a 500 dárků. Hodiny v telefonu na to nemají vliv; let bez připojení se
  nepočítá. Data, nejkratší let a počet dárků jsou na jednom místě: `nr_cfg` klíč `vanoce` (`od`, `do` včetně, `min_s`, `darky`).
  Názvy a texty ve hře: `VAN26`.
- Server: `nr_vanoce(uid)` založí řádek `nr_odmena` s druhem `v26` (unikátní na hráče). Volá se z `nr_let_konec` a z `nr_info` (proto už není `stable`), takže let
  uvolněný z karantény nebo soubor spuštěný až druhý den se uzná zpětně. `nr_info.vanoce` = `{id, darky}` nevyzvednutého dárku, vyzvednutí `nr_vyzvednout`.
  Rámeček a titul dává `nr_kosm` podle řádku `v26`. `nr_odmeny` vrací jen druhy `d` a `w`, starší hra tedy dárek nevidí a funguje dál. `nr8_spusteni.sql`
  maže `nr_let` i `nr_odmena`: lety před spuštěním ostré hry se nepočítají.
- Hra: `N8.vanCheck` (menu; jen když v něm není jiné okno), okno `N8U.vanoce` ve dvou krocích: Rozbalit (vyzvedne na serveru) → Nasadit (uloží rámeček a titul).
  Zavřené bez rozbalení se vrátí při dalším spuštění hry. Rámečky jsou vidět v žebříčku (Týden, Dnes, Celkem), na kartě hráče, u obrázku v horní liště menu i po letu
  (`akAvaFr`, platí pro všechny rámečky) a v malém žebříčku po letu: ten má u přihlášeného hráče nově obrázky postav, v Celkem kvůli místu bez hvězdy úrovně (`.k11a`).
  Titul je vidět na kartě a ve vlastním řádku velkého žebříčku.
- Kontroly: `test/server/test/vanoce.test.sql` (20, v `spust.sh`), `node test58.js` (31, `OUT=složka` uloží snímky).
## K59: nové postavy, pohon a stopy; zásoba (24. 12.)
- V obchodě navíc: Lední medvěd 9 000, Sob Rudolf 8 000 (V), Perníček 5 000 (V), Čert 24 000, Rytíř 30 000, Pirát 36 000; pohon Cukrová hůl 8 000 (V); stopy Cukroví 8 000 (V)
  a Ohňostroj 24 000. (V) = vánoční, prodej do `K17.END` (15. 1. 2027); hlídá to i server (`lim`). Čert je celoroční: 24 000 dárků by nový hráč do 15. 1. těžko nasbíral.
- Blok `// >>> K59`: `K59.ch` kresby v letu, `hd` hlavy zepředu, `ab` barvy dlaždic, `pk` pohony, `tr` stopy, `IT` nabídka. Údaje navíc: `at` = kde z pohonu vychází stopa,
  `nofl` = pohon bez plamene, `pev` = barvy neladí s postavou.
- **`ZASOBA`** (jedno místo) = hotové kusy, které hra zatím nezná: Lyžař, Polárnice, Anděl, Mikuláš, Kuchař, Zajíček, Včelka, Kuřátko, Balónky, Prskavka, Motýlí křídla,
  Květy, Noty. **Vydání kusu:** 1. postavě dokreslit `hd` a `ab`, 2. smazat id ze `ZASOBA`, 3. dopsat cenu do `nr_pen_cenik()` v `nr8_server.sql` a SQL spustit v Supabase
  dřív, než se nahraje hra, 4. `test17.js` (seznam), `test59.js` (počty), `test29.js` C1 (ceník).
- Zásah je pro všechny postavy stejný kruh (r = 15), kresba ho nemění. Obrys nových: krytí kruhu 97–100 %, výška 70–79 (Santa 69–72); paroží, rohy, chochol a klobouk
  přečnívají nahoře o 4–6 jednotek víc než čepice Santy.
- Sob a Perníček mají nová id (`sob2`, `pernik2`), aby se nepletly se staršími kusy `deer` a `pern`. Nabídka dne je bere z ceníku sama (`nr_nab_vyber`).
- Kontrola `test59.js`.
## K62: po letu „Cesta“, mise za letu jen kartou, poloha pasáže v roce (24. 12.)
- **Po letu** (`showEnd`, blok K62, styly `.p3*`): nadpis „Rok 2 · 4/8 · název · procento“, řada všech pasáží roku `.p3st` (hotové zelené, tahle žlutá, další tmavé; právě
  proletěné naskočí), cesta `.p3p` (já nad pruhem, soupeř pod ním), `+N` dárků, Znovu a u něj Náskok a Štít (`p3One`, klepnutí jako v menu: `oneNx`). Obchod jen když `canUp()`.
  Rudý měsíc má místo cesty pruh krajin a řádek „4. místo +3 000 · do 3. místa chybí …“ (`.p3wk`).
- **Oslavy** (`p3Run`): kapitola, mise, mise dne, úroveň, medaile, posun v žebříčku naskočí vedle dárků (dvě, když se vejdou), 2,8 s stojí a zmizí. Červená hláška
  „Nová medaile“ po letu není (`medNew` si vezme `showEnd`). Hvězdy a dárky už po letu nikam nelétají (`k9StarFx`, `k14Go`, `k7Burst` pryč).
- **Podrobnosti** `.p3d`: osm čísel (`p3Nums`, součet `data-g` = přírůstek konta), Nejdál, mise, žebříček na tři řádky (`endBoard`, řádky jdou přes `onRows` i na cestu).
- **Za letu** nejsou ukazatele misí. `mskDraw` = karta vlevo od pauzy (`MSC`), 2,4 s, jen při splnění mise / mise dne / medaili. Mise jsou v pauze (`pzMs`):
  vlevo blok Mise, vpravo všechna nastavení (`.pz2b`), dole Menu, Znovu a přes pravý sloupec Pokračovat; bez misí (první lety, Rudý měsíc) je nastavení přes oba sloupce.
- **Poloha v roce** `postupAt()` vrací navíc `k` (1–12 / 1–8) a `n`; `posT(o)` = „3/8“. Je po letu, za letu vedle pruhu (`lpPos`), na Hrát, v žebříčku, na kartách, ve statistikách a v „Nejdál“.
- `node test62.js` (OUT=, VP=, BALOO=): 7 stavů × 3 velikosti, překryvy, Podrobnosti, pauza.
## K63: postupné odemykání (24. 12.)
- `ODK` = šest kroků v pevném pořadí: Obchod + denní dárek (po 1. letu), Mise (po 3.), Postavy + Nabídka dne (za Lesem / 8. let), Rudý měsíc + žebříček (za Vesnicí / 15.),
  Náskok a Štít (za Vánicí / 20.), Gadgety (za Předměstím / 30.). `sec` = hotové úseky příběhu, `fl` = pojistka na počet letů. Změna podmínek = jen tahle tabulka.
- `unl()` → `{shop, mise, chars, rm, one, gad}`; ptá se ho menu (`MNP`), obchod (`shLock`), výbava (`oneInfo`) i Rudý měsíc (`k21Open`). Mapa je od prvního hotového úseku,
  medaile od první získané. Dokud mise nejsou odemčené, neplní se.
- Uloženo `xm-santa-odk` = `{l, f, b, n}`. Když `f` nesedí s počtem letů (starý hráč, záloha z jiného zařízení), odemkne se podle postupu bez bublin a teček. Kdo už má kus
  postavy nebo gadget, má je odemčené.
- `odStep()` na konci letu odemkne všechno, na co hráč dosáhl, najednou: oslava „Odemčeno: …“, v menu bublina (`odBub`) jen u nejnovější věci, ostatní tečka `.odt`, která zmizí
  prvním klepnutím na danou věc. Náskok a Štít mají bublinu po letu u Znovu. Bublině v menu ustoupí postranní karta, takže nic nezakryje.
- Nejbližší zamčený krok (`odNx`, prvek `#odN`) stojí v menu na svém budoucím místě se zámkem; další jsou skryté. V obchodě je ze zamčených záložek vidět jen ta na řadě.
- Háčky: `__t.od()`; `__t.sec()` a `__t.set('nFl' | 'secU' | 'yr')` přepočítají odemčení bez bublin. `node test63.js` (OUT=, VP=, BALOO=).
## K60: Rudý měsíc – vzhled podle kola, míchání překážek, blesky všude (24. 12.)
- Dominik 23. 12. zrušil pravidlo „Rudý měsíc se nemění“. **Kolo N má vzhled roku N**, jakmile je v `ROKPAL` (`rokLook` = `yP()`, `rokN` vrací 0 = noc
  pro rok bez sady). Teď tedy kolo 3 Svítání, kolo 4 Bouře, kolo 5 Cesta zpět, ostatní noc. Nový rok nic dalšího nepotřebuje, jen vlastní „měsíc“ v `moonSpr`, pokud nemá být noční.
- **Míchání** (`r3Is`): od kola 3 v každém dalším kole, stejné tabulky `R3M` jako rok 3. **Blesky ve všech kapitolách** (`k43On`): od kola 4, hodnoty
  roku 4 (`K43LT`, `Y16.lN[4]`), tedy i pól: delší varování a méně vícenásobných než dřív. Zvuky jsou společné. **Hustota a rychlost kol beze změny**,
  kola 1 a 2 celá beze změny (`ROKY='[-1]' RMS=955 node trat.js`). Skóre, žebříček a server beze změny.
- **Přechod mezi koly** (pól → les) bez záseku: vzhled je po úsecích (`R3.z[0…11]`). `rokStep` (volá `prStep`) dá 9,5 s před hranicí nový vzhled jen lesu
  (úseky 0–2, nejsou vidět), `prPre` ho předkreslí po jedné vrstvě, za přechodu se každá vrstva kreslí ve vzhledu své kapitoly (`rokAs(vzhled, fn)`), po přechodu
  se přepnou společné barvy (`rokGl`) a po odjezdu posledních kulis pólu úseky 3–11 (`rokZ`). Nic se hromadně nemaže (`rokPal` = tvrdé přepnutí, jen start a menu).
  Obloha, sníh, vítr, mraky a barva země jedou podle podílů `R3.a` (rok 3), `R3.b` (rok 4), `R3.c` (rok 5) a `R3.G` (`rokFr`, jednou za snímek).
  **Kdo přidá vzhled dalšího roku**: v kreslení se ptát na `R3.a` / `R3.b` (obloha, sníh), nebo na `R3.z[úsek]`, ne na `R3.on` / `R4` přímo; ty platí jen uvnitř `rokAs`.
- **Měsíc** (`rmMoon`): Dominik 24. 12. vybral pro kolo 3 i 4 velký rudý měsíc nízko nad obzorem místo slunce a rudější oblohu (`RMT`), v obou kolech na
  stejném místě. Kolo 5 (Cesta zpět, K48) má svůj velký měsíc nahoře, v Rudém měsíci rudý.
- Nástroje: `test60.js` (kola 1–5 celá: vzhled, míchání, blesky, plynulost přechodů, hustota a rychlost, pád v přechodu, úsporný režim), `rm60shot.js`
  (snímky variant a přechodů), `bot.js` umí `"rm":1,"rk":3,"rp":2,"stopAtPas":true`, `prechodperf.js` umí `"fly":1,"ps":[3],"k":2`.
- **Měření** (bot pro, n = 200 na kapitolu, start na začátku kapitoly; úmrtí na 100 s letu): kolo 3 1,54 → 1,51, kolo 4 1,66 → 1,50, tedy ne těžší. Od začátku
  soutěže nedoletěl bot do kola 3 ani jednou ze 400 letů. Čas snímku kola 3 stejný, kolo 4 asi o 2–12 % víc podle kapitoly (mraky), přechody ve stejném rozmezí.
## K64: rok 2 Soumrak, vybrané zvuky, značka nejdelšího letu (24. 12.)
- **Rok 2 „Soumrak“** (R2, `r2Mk`, `r2Col`, `r2Sky`, barvy = `ROKPAL[2]`): modrofialový večer s posledním světlem na obzoru, všechny kapitoly, přechody, úsporný režim i závěrečná scéna.
  Jen klasická hra v roce 2; příběh, menu a Rudý měsíc (i kolo 2) zůstávají noční. Kvůli čitelnosti jsou v roce 2 světlejší věže a bouřkové mraky nad mraky (`akChim`, `akStorm`). Trať beze změny.
  Prototyp `?rok2=` je pryč. Náhled v mapě: `node nahledy.js '[[2,3,62]]'`.
- **Náměty na později (nestaveno)**: „Mrazivá noc“ (ledově modrá obloha, jasné hvězdy, tenká modrofialová záře, mrazivý kruh kolem měsíce) – kód v historii, commit 0a34d2e, `R2K[1]`.
  Rok 6 = **Perníkový svět**, rok 7 = **Hvězdná cesta** (rozhodl majitel 24. 12.).
- **Značka nejdelšího letu** (`recMarker`, `RMC`): zase lucerna na tyči se stuhou v barvě kapitoly; v lese oranžová, žádná červená vlaječka.
- Medaile „Vyzvednout“ a Týden / Dnes v Rudém měsíci: klepací plocha aspoň 40 px na telefonu.
- **Pozadí kolem hry** (blok K64 ve `hra.html`, `bgx…`): hra zůstává 16 : 9, pruhy kolem vyplní v menu a po letu protažené kopce (SVG), za letu rozmazané okraje plátna (15× za s, bez čtení bodů).
  Pod okny ztmavnou, `theme-color` a barva stránky jdou podle obrazovky. Totéž na přihlášení (`okraj`).
- **Velikost** (`lay`): menší z okna a `visualViewport`, mimo výřez (`#saf` = `env(safe-area-inset-*)`), dole nad domovským pruhem; při psaní se nemění. Na počítači už není okraj 8 px.
- **Hra na ploše** (`IN…`): tlačítko v Nastavení a jednou bublina od 3. letu (`nr-naplochu` v zařízení). Chrome, Edge, Samsung: okno prohlížeče (`beforeinstallprompt`); iPhone, iPad a ostatní telefony: návod.
  V nainstalované hře nic. Zkušební verze po vydání (v nadřazené složce je `hra.html`) ukáže v menu okno s odkazem na ostrou.
- Kontroly: `node test64.js`. Štítek ZKUŠEBNÍ VERZE je svisle v levém dolním rohu.

## K67: zvuk blesku – náběh, slyšitelný hrom, ztišení hudby (24. 12.)
- Proč: hrom byl na reproduktoru telefonu (nad 250 Hz) asi 5 dB **pod** hudbou a před úderem nebylo nic slyšet.
- **Náběh** `SND.charge` (sykot, tón a houstnoucí praskání, stoupá výška i hlasitost): hraje přesně po dobu varování `LT.cur.w`. Řídí ho `charge()` v `SFX.frame`
  podle stavu blesku, herní kód se neměnil: pauza ho utne a potom naváže zbytkem, zrušený blesk (bomba, pád, menu) ho utne. Víc blesků = jeden po druhém.
- **Úder** `zap` a **hrom** `thunder` o 8–10 dB hlasitější, hrom má hlavní díl v pásmu 300–700 Hz a dozvuk 2,2 s (`rumble`). Nahraný hrom je jen prásknutí, proto se
  k němu přidá `rumble` 0,6. Zesílení nahrávek `REC` `zap`, `thunder`, `far` přepočtené (`ZISK=1 node test55.js`), výběr `RSEL` beze změny.
- **Ztišení hudby** `BD` v `MU`: náběh 70 %, úder 38 % na 0,2 s, návrat 1,2 s; násobí se se ztlumením scén a pauzy i s posuvníkem Hudba. Úder hlásí `SFX.play("thunder")`.
- `node test67.js` měří hlasitost proti čtyřem skladbám (nad 250 Hz) a chování ve hře. Hudba −32,5 až −35 dBFS, konec náběhu −25, úder −23, hrom 0,3–1,2 s −26 (nahraný −29).
  Poslech na skutečném telefonu neověřen.
## K66: výbava v menu nad Hrát, vracení (24. 12.)
- Gadget, Náskok a Štít jsou v menu nad žlutým Hrát, posledních 20 px u spodní hrany je bez tlačítek (domovská lišta iPhonu). Měsíc se Santou je v tom rozložení na 92 % a výš.
- Koupený Náskok nebo Štít je zelený s nápisem „Vrátit“ nebo cenou druhého štítu; vrací `oneBack` (na serveru stávající `vratit`). Platí i pro sloty po letu.
- Kontroly: `node test66.js`.
- Klepnutí na slot dělá přesně to, co je na něm napsané (`oneNx`): Náskok 0 ↔ 1, Štít 0 → 1 → 2 → 0 (vrátí dárky za oba); když druhý štít koupit nejde (dárky, zámek), 1 → 0. Při změně konta se sloty samy překreslí (`akSlpNo`).
## K69: vyzvednutí denního dárku v menu (24. 12.)
- Dárky nebyly vidět, protože zdrojem letu byla ikona SVG bez `offsetWidth` (poloha NaN); `flyTo` teď vezme její rámeček. Z okna Denní dárek letí nad oknem.
- Po klepnutí: dárek z obrázku praskne, 10 dárků (Nízká 4) letí do Obchodu a číslo naskakuje, zní jen `claim`. Karta ukáže zítřek a pak se prolne do Tvého týdne nebo Mise dne; když nic z toho není, zůstane.
- Během letu dárků číslo u Obchodu nepřepisuje odpověď serveru (`SK.let`). Kontroly: `node test69.js`.

## K70: přihlášení – automaticky vyplněná přezdívka a heslo; test24 po K57 (24. 12.)
- Chyba (Chrome, Edge i aplikace z plochy s uloženým heslem): prohlížeč vyplněnému políčku vnutí světle modré pozadí (jeho pravidlo je `!important`). `<input>` v `test/index.html`
  neměl vlastní rohy a po `all:unset` byl o 8 px vyšší než obal `.in`, takže modrá byla hranatá, přesahovala obal nahoře i dole a končila před počítadlem / okem.
- Oprava v `test/index.html` (jen styl a počítadlo): `.in input` má `box-sizing:border-box` a levé rohy 20 px (text zůstal ve stejné výšce); pro `:-webkit-autofill` a `:autofill`
  vnitřní stín v barvách obalu (bílá + horní proužek, u chyby růžový), `-webkit-text-fill-color`, dlouhý `transition` barvy pozadí, výřez 2 px od kraje a herní písmo přes `::first-line`.
- Počítadlo `cntUp()`: přepočítá se při `input`, `change`, při začátku / konci vyplnění (`animationstart` klíčových snímků `af-on` / `af-off`), prvních 6 s po načtení každých 250 ms
  a při každém dotyku stránky. **Chrome uloženou přezdívku po načtení jen ukáže a stránce ji vydá až po prvním klepnutí nebo klávese** – do té doby délku zjistit nejde,
  proto se počítadlo na tu chvíli schová (místo lživého „0 / 16“). Ze stejného důvodu může být text do prvního klepnutí malým systémovým písmem: to prohlížeč stránce měnit nedovolí.
- Ve hře (`test/hra.html`) žádný `<input>` není (jen `textarea` u Napsat autorovi a pomocné kopírování; heslo se mění jen přes autora), tam se nic neměnilo. `ucitel.html` beze změny.
- `node test70.js [složka]` (50 kontrol, se složkou i snímek `prihlaseni.png` vzor / před / po): skutečné vyplnění bezhlavý Chrome neumí, proto se napodobuje – pravidla stránky pro
  `:-webkit-autofill` se přepíšou na třídu `.af-t` a přidá se modré pozadí prohlížeče. Kontroluje, že vyplněné políčko je bod po bodu stejné jako ručně napsané (tři velikosti okna,
  obě záložky, i červené chybné políčko, s přechodem i bez), a počítadlo. Proti `index.html` z doby před K70 sada hlásí 39 chyb.
  **Neověřeno:** skutečné automatické vyplnění v Chromu / Edge a v aplikaci nainstalované na plochu (zkusit na počítači s uloženým heslem).
- **test24 (sáně a komín) hlásil od K57 jedenáct chyb – hra v pořádku, zastaralá byla kontrola.** Bot v ní letěl jen po řadách dárků (jinak ve výšce 300) a do úzkého okna výšek
  u komína se trefoval náhodou. K57 (lehčí začátek roku 1, `E57`) zkrátil komíny a rampouchy na začátku roku 1 na 65 % a řady dárků odsunul od země a stropu: komín končí pod botem
  (vršek kolem 345, okno 375–430), rampouch nad ním, takže kontrola žádnou překážku nenašla (`found:false`) a zbylé zkoušky spadly s ní. Teď bot míří do výšky nejbližší
  překážky hledaného druhu. Chování saní ověřeno: komín rozbije sob daleko před Santou, zůstane pahýl, jeden dárek, štít bez saní rozbije komín. `SEEDS=3 node test24.js` = 29 OK.

## K68: tři podoby nárazu, tišší hudba (24. 12.)
- **Náraz (pád)**: `CRASH = 1` v `SFX` = která podoba hraje, změna jedním číslem. 1 = měkké „bonk“, hvízdnutí dolů a dvě rolničky, 2 = dřevěné ťuk-ťuk a cinknutí,
  3 = sněhové „puf“ a smutná fanfárka. Všechny do 0,75 s, ve Zkoušce zvuků jako Náraz 1–3 (`play("crash", 1…3)`). Nahrávky A / B zůstaly jen k výběru ve zkoušce.
  Uložená volba zkoušky má nový klíč `xm-santa-zvuky3`, jinak by zařízení, kde byl dřív zvolený nahraný pád, hrálo dál ten starý.
- **Hudba** `MVOL` 0,22 → 0,131 (−4,5 dB). Posuvníky i výchozích 80 % beze změny. Nad 250 Hz: hudba −32,5 až −34,8 → −37 až −39,3 dBFS; nad nejhlasitější skladbou je
  dárek o 6,7 dB (dřív 2,2), komín 7,4 (2,9), bonus 7,3 (2,8), štít 5,4 (0,9), celá řada 5,2 (−1,1; sama o 1,9 dB hlasitější), náraz 14,7.
- Ztišení hudby při blesku (K67) je poměr, takže platí dál: úder −8,4 dB, náběh −3,1 dB pod novou hlasitostí.
- `node test68.js` měří poměry a kontroluje, že pád hraje právě zvolenou podobu.

## K61: vlna blesků = událost, kterou je potřeba přežít (24. 12.)
- **Postup stojí** (`LT.frz`): od chvíle, kdy z obrazu odletí poslední překážka, do konce vlny neběží čas kapitoly `t`. Stojí tedy skóre, procento, pruh, záchytné body, konec kapitoly,
  mise počítané z času i rekord vzdálenosti (`NV.dw`), v Rudém měsíci i pozice pro server. Krajina letí dál, nic nepřilétá, ani dárky. Panel: pruh ztmavne a na konci bliká
  odznak s bleskem (`lpStop`). Let je delší při stejné pozici, to server od začátku připouští; SQL ani uložená data se neměnily.
- **Blesk**: vždycky dvě čáry, v 4.3 a v rocích občas tři (`k15LtN`), aspoň 156 px od sebe, jedna vede hráčem; volné místo se střídá nad a pod ním (`k15Lay`, `LT.dir`). Vždy zbude
  místo aspoň 104 px, u dvou čar v příběhu 200 a v rocích 180. Vlna má v rocích aspoň 3 blesky, v příběhu 2–3 a o 0,4 s delší varování (`ltCnt`, `LT.wy`).
- **Klid po vlně** (`LT.kr` podle kapitol, příběh `LT.ky`) a v něm 2–3 řady dárků (`ltGift`). Není to úleva navíc: dřív byla skoro polovina kapitoly s blesky let bez překážek a počítala
  se do postupu. Bez klidu vyšla kapitola 1,5–1,9× těžší. **Ladí se tady**: `kr` / `ky` klid, `pz` / `py` pauza mezi vlnami. Hustota `Y16` se neměnila, po její změně přeměřit.
- Značky blesku nahoře (`by < 175`) jsou posunuté dovnitř a níž, ať je nekryje počet dárků, mise ani pauza.
- Měření (`mer57.js` režim `zivoty`, n = 100, nárazy na blok, před → po; výbava podle roku):

| kapitola | před | po | |
|---|---|---|---|
| příběh 3.2 / 3.3 / 4.2 / 4.3, good | 1,9 / 2,6 / 3,0 / 3,6 | 1,7 / 2,8 / 2,8 / 3,5 | −11 / +8 / −6 / −3 % |
| příběh 3.2, nováček | 6,2 | 6,7 | +9 % |
| rok 2 Nad mraky 1 / 2, Pól 1 / 2, pro | 1,8 / 2,1 / 2,1 / 2,4 | 1,9 / 2,4 / 2,2 / 2,6 | +7 / +11 / +4 / +11 % |
| rok 2 Nad mraky 2, good | 7,3 | 8,1 | +12 % |
| rok 3 Nad mraky / Pól, pro | 4,7 / 4,7 | 5,1 / 5,0 | +10 / +5 % |
| rok 4 Les / Velkoměsto / Nad mraky / Pól, pro | 6,4 / 6,7 / 6,7 / 6,2 | 6,5 / 7,1 / 7,7 / 7,4 | +2 / +6 / +15 / +20 % |
| Rudý měsíc kolo 1 Nad mraky, good / pro (pády na 100 s postupu, `bot.js`) | 4,3 / 1,2 | 4,8 / 1,3 | +12 / +8 % |

- Skutečný čas letu kapitolou s blesky je o 15–40 % delší. Průletnost (`prulet.js`, roky 2 a 4, 4 600 s letu): 0 míst bez cesty. Kontrola `test61.js`.

## K71 (24. 12. po spuštění) – postup z jiného zařízení hned, bublina „na plochu“ od prvního menu
- `probe()` po odpovědi serveru volá `pull()`, když hráč stojí v menu. Dřív se `pull()` volal jen z `N8.menu()`, a první menu po načtení
  vzniká dřív, než server odpoví (`on()` je ještě false) → na novém zařízení se postup ze serveru dotáhl až po prvním letu.
- `inMenu()`: bublina „Na ploše se hraje nejlíp“ už nečeká na 3. let (test64 upraven).

## K72 (25. 12.) – odměna za nahlášenou chybu
- Učitel (`ucitel.html`): u každé zprávy tři tlačítka (Malá 300 dárků, Střední 1 000 dárků, Velká = titul `helper` „Santa's Little Helper“), u zprávy jen jednou
  (`nr_ohlas.odmena`); v bloku Hráč totéž podle přezdívky (chyba nahlášená mimo hru). Server: `nr_u_odmena_chyba(p_jmeno, p_typ, p_ohlas)` založí řádek
  v `nr_odmena` (druh `ch<číslo>`), `nr_u_ohlasy` vrací navíc `odmena`, `nr_kosm` přidá titul, `nr_info.chyba` = nejstarší nevyzvednutá `{id, darky, titul}`.
- Hra: `chyCheck()` ukáže v menu okno vánočního dárku s texty `CHYBA` (`N8U.vanoce(..., V)` má nově volitelné texty a dlaždice), vyzvednutí přes `nr_vyzvednout`,
  po zavření přijde další čekající. Vánoční dárek má přednost. Kontroly: `node test72.js` (27), `test/server/test/chyba.test.sql` (ve `spust.sh`).
- OSTRÁ HRA: až při updatu. Pořadí: Dominik pustí v Supabase celý `nr8_server.sql` (jde pouštět opakovaně), teprve potom `vydani.js` a push.
  Nová hra se starým serverem nic neukáže; nová učitelská stránka se starým serverem tlačítka u zpráv schová.

## K73 (25. 12.) – okno „Co je nového“
- `NOVE = { v, h, ok, it }` (nad `N8U`): při každém updatu přepsat `v` a `it`; prázdné `it` = vypnuto. `novCheck()` ho v menu ukáže jednou (klíč `xm:<sid>:nove`),
  jen hráči s aspoň jedním letem, až po vánočním dárku a odměnách. Sady kontrol (Playwright, `navigator.webdriver`) ho nevidí; `test73.js` (11) si ho zapne klíčem `nove-ukaz`.

## K74 – Dílna (nový obchod, za přepínačem)
- Přepínač `obchNovy()` (začátek skriptu v `hra.html`): true jen ve zkušební verzi (`ZKUS`) a s klíčem `nr-obchod` = `novy` v localStorage. Adresa `?obchod=novy`
  klíč nastaví, `?obchod=stary` smaže (umí to `hra.html` i přihlášení `index.html`). Výchozí = starý obchod beze změny; v ostré hře přepínač nejde zapnout.
- Dílna (blok „K74“ před `showShop`): `dilH(fx, shut)` obrazovka, `dilCol(u, fx)` sloupec jednoho vylepšení; úrovně, hodnoty a ceny z `UPG`. Kreslí ji `showShop` místo
  záložky `up`, takže nákup (`.sh-buy[data-u]` → `PEN.buy`), hlášky serveru, zavřený obchod bez internetu a Zpět jsou tytéž jako ve starém obchodě. Texty `TXT74`.
- V novém režimu: řada výbavy v menu má čtvrté tlačítko Dílna (`dilSl`) jen s číslem `dilN()` = kolik vylepšení má na další úroveň dost dárků (= žlutá tlačítka v Dílně);
  číslo srovnává `akSlpNo` → `dilRe`. Obchod v menu i po letu otevře Dílnu, modré tlačítko Šatna v ní vede do Šatny (K75);
  je vidět, až když jsou odemčené Postavy. U Obchodu v menu není červená vlaječka „Vánoční kusy“, záložka má místo červené tečky žluté číslo.
- Kontroly: `node test74.js` (64, podvržený server; `OUT=složka` → `menu`, `dilna`, `dilna-chybi`, `dilna-vse`, `dilna-offline`).

## K75 – Šatna (nový obchod, za přepínačem)
- Postavy, pohony a stopy v novém režimu (`obchNovy()`): blok „K75“ před `showShop`: `satH(shut)` obrazovka, `satCard(cat, it)` karta, `satAct(cat, id, st)` velké tlačítko
  vpravo dole, `satC(plátno)` jemnější kreslení náhledů (`data-s`). Texty `TXT75`, ikony `SHI75`, CSS třídy `.sat`, `.st*`. Základ (hlavička, Zpět, tlačítko akce) je z Dílny (`.dil`).
- Žádná vlastní logika nákupu: `showShop` ji kreslí místo záložky Postavy a obsluhuje stejná tlačítka jako ve starém obchodě (`.sh-cd`, `.k65b`, `.sh-vb`, `.sh-sb`, `#actB`, `#nabS`).
  Seznam kusů je `k17List`, ceny `NAB.cena`, stav `k17State`, pruh nabídky `nabH` (jen jinak poskládaný v CSS), sbírka `shCol`.
- Karta Santy ukazuje barvu, kterou si hráč prohlíží. Žlutý rámeček = prohlížený kus, zelené „Vybráno“ = kus, který má na sobě. Vánoční kus má vločku (`.stX`), v náhledu „Vánoce 2026“ a do kdy.
- Dílna ↔ Šatna: tlačítko `#dlS` nad Zpět, v obou na stejném místě. Klepnutí na Santu v menu a na kartu nabídky vede do Šatny. Starý obchod zůstává jen pro Gadgety a Na let
  (slot Gadget, zamčený druhý Štít, nabídka dne na gadget); jeho záložky Dílna a Šatna vedou zpátky do nových obrazovek.
- Řada výbavy v menu (`.dl4`): ikona a cena/stav nahoře, název pod nimi, vše 23 px z 1280 = aspoň 12 px na telefonu. Zamčené Gadgety mají jen název, klepnutí řekne, kdy se odemknou.
- Kontroly: `node test75.js` (97, podvržený server; `OUT=složka` → `satna-*`, `menu*` v obou velikostech); projde v obou velikostech každý kus.

## K79: Rudý měsíc po letu – tabulka týdne a posun (26. 12.)
- Blok „K79“ ve hře (`// >>> K79`, před `K21C`). Po letu Rudého měsíce (`showEnd`, větev `R21`) je hlavním prvkem tabulka Týden místo
  fialového pruhu krajin (`k21Strip` v kódu zůstal, po letu se už nekreslí; `k18Fill` se pro něj nevolá). Klasický let beze změny.
- `k79H()` – kostra (`.k79`: hlavička `.k21ph` „Týden“ + čas do konce týdne, seznam `#k79L.k79l`, řádek `#k79N.k79n`).
  `k79Fill(root, rows, d, o)` – naplní ji, až dorazí řádky týdne (`GYW.endBoard(…, rm)` volá `onRows(rows, d)`, nově i s odpovědí letu `d`):
  okno `K79.N` = 5 řádků (`k79Win`: hráč v první trojici → 1.–5.; jinak dva nad ním, on, dva pod ním; při posunu o 3 a víc jen jeden nad ním),
  řádky jsou `.k21r` z obrazovky před startem, vlastní `.k21r.me` fialový.
- Posun: `k = d.rank_old − pořadí v tabulce` (jen při `d.new_best`). Řádek hráče začne o `k` řádků níž (nejvýš na spodku okna) se starým
  pořadím, přeskočení o řádek výš; po `K79.AT` ms vyjede na místo (`.k79a`, `K79.MOVE`) a naskočí zelený štítek `.k79u` (CSS trojúhelník + počet
  míst, `aria-label` „o N výš“). Při „méně efektů“ a při návratu na obrazovku (`quiet`) bez animace, štítek hned.
- Pod tabulkou `.k79n`: „Nový rekord týdne · kolo N“ (žlutě, `.nr`), jinak „Tento let X · rekord týdne Y“. Vpravo karta `.k79p`
  „Kdyby týden skončil teď“ (`k21Place`: místo, odměna, „do N. místa chybí X“ / u 1. místa `TXT21.top`) – nahrazuje řádek `.p3wk`.
- Bez serveru: `k21OffH` v seznamu (`.k79l.off`) + vlastní řádek s rekordem týdne, karta odměny není. Prázdný týden: `TXT8.empty`.
- Slot gadgetu po letu Rudého měsíce není. Háček `__t.k79()` = `{ st: ok|off|empty, n, me, up, from, anim, pos, done }`.
- Kontroly: `node test21.js` – 142 (B8, B10, B11 přepsané na tabulku a kartu; E3–E4 místo dřívějších E3–E6 o pruhu; nové H1–H13 v 1280×720
  a 844×390: stará pozice před dojezdem, 5 řádků kolem hráče, fialový řádek, štítek se šipkou a počtem míst, žádný pruh a slot gadgetu,
  bez posunu, první trojice, posun o 4 při „méně efektů“, bez připojení, klasika bez K79, vejde se a písmo aspoň 12 px).
- `node k79shot.js složka` – obrázky `posun`, `bezposunu`, `offline`, `prvni`, `dole` (+ `-844`) a `posun-start` (uprostřed dojezdu).

<!-- pozor: hodnoty K78 jsou od K100 (konec souboru) jen úleva pro slabší hráče -->
## K78: obtížnost pro všechny – měkčí roky 1–7 (26. 12.)
**Hodnoty `K57E` a `Y16` z K57 tímto neplatí.** Důvod: první hráčka skončila ve Vesnici, majitel sám uvázl v roce 2; měření K57 ukazovalo totéž (průměrný hráč rok 1 nedohrál,
roky 3+ prošel jen bot pro). Nové pravidlo: příběh (rok 1) dohraje i průměrný hráč, roky 2–4 jsou pro toho, kdo se hraním zlepšil, strop pro dobrého hráče je kolem roku 7.
- **Rok 1 = `K57E`**: zmírnění už nekončí v 4.3, drží se celý rok (rozestupy × 2,1–2,5, rychlost × 0,89–0,92 od Vesnice, vyšší mezera bran, kratší překážky, míň zvláštních překážek).
- **Roky 2–7 = `Y16`** (`vN`, `dN`, `sN`, `lN` + nová tabulka `eN` = rozestup koulí `bl`, mezera pevné brány `gh`, délka překážek `len`; čte ji `ydv`). Rychlost 0,95–0,97 základní,
  hustota pod 1, nad mraky a na pólu víc zmírněno (tam se lámal dolet). Rok 8 a dál: řádek 7 × (1 + `dK7` 0,04 × (N − 7)), strop `dMx` 2,2 (rok 37).
- **Rudý měsíc beze změny** (`yL()` = 0 nečte `eN`, `K57E` je jen příběh); hlídá `test16.js` 10g3 a 10g4. Server se nemění (bloky `yBl` stejné).
- Průletnost: hustoty jsou všude nižší než ověřené hodnoty K57 (nejvíc 1,43 ve stropu roku 37 proti dřívějším 2,75), `prulet.js` znovu neběžel.
- Měření (bot se nezlepšuje; pokusy na celý rok = součet bloků, režim `zivoty`, n 120–150; roky 2+ s výbavou roku podle `KIT` v `mer57.js`):

| rok | nováček / průměrný / dobrý – dřív | nováček / průměrný / dobrý – teď | o něco lepší než průměr – teď |
|---|---|---|---|
| 1 (bez výbavy) | 4 230 / 872 / 49 | 422 / 119 / 23 | – |
| 2 | – / 22 928 / 120 | – / 235 / 13 | 40 |
| 3 | – / – / přes 100 000 | – / – / 14 | 319 |
| 4 | – / – / přes 600 000 | – / – / 22 | 611 |
| 5 | neprůchozí | – / – / 85 | – |
| 6 | neprůchozí | – / – / 92 | – |
| 7 | neprůchozí | – / – / asi 950 | – |
| 8 | neprůchozí | – / – / asi 920 | – |

  Bot pro prolétá roky 2–8 na 1–2 pokusy na blok (dřív rok 7 asi 190 pokusů): pro nejlepší hráče strop zatím není, přijde až s růstem `dK7` v dalších rocích.
  Úseky roku 1 teď (nováček): 1,5 · 3,6 · 5,8 · 6,9 · 7,0 · 9,1 · 13 · 20 · 48 · 28 · 62 · 217; průměrný: 1,9 · 3,5 · 4,9 · 4,6 · 4,7 · 4,6 · 5,6 · 8,3 · 14 · 12 · 20 · 35.
- Nástroj: `python3 podklady/mer-tabulka.py štítek n "rok:úroveň:kit,…" [cfg.json]` (obal nad `mer57.js` + `tab57.js`, řádek na skupinu; úrovně `nc`, `avg`, `x-0.5`, `good`, `pro`).
- Neověřeno: režim `primo` (skutečné lety s výbavou; `zivoty` u roků 3–7 podhodnocuje o 15–60 %) a hlavně skuteční hráči. Po ukázce ve třídách 4.–6. 1. porovnat s trychtýřem na učitelské stránce.

## Rudý měsíc bez gadgetu (26. 12.) – ZRUŠENO v K82 (gadget zase platí)
- `gadFx(id)` = `!K21.fly && gadHas(id)`: všechny herní účinky gadgetu se ptají `gadFx`, obchod dál `gadHas`. Slot gadgetu před startem Rudého měsíce i po letu zmizel,
  text pravidel: „Tady neplatí: vylepšení ani výbava · Platí: postava, pohon, stopa“. `test21.js` A2, A9, A11.

## K83: hra bez připojení – úplná mezipaměť a hudba (26. 12.)
Cíl: hráč hru jednou otevře s internetem a pak hraje bez něj (vlak), včetně hudby, obrázků a pod svým účtem.

**Co bylo špatně (změřeno `offline.test.js` proti starému `sw.js`)**
- Service worker ukládal jen to, co si stránka vyžádala, když už ji řídil: po první návštěvě `hra.html`, `js/sb.js`, 9 zvuků a jedna ikona.
  Chyběla přihlašovací stránka (načte se dřív, než worker začne řídit) → **nové spuštění bez připojení skončilo chybovou stránkou prohlížeče**
  (hra při prázdném `sessionStorage` posílá na `./`). Hrát šlo jen v kartě, která zůstala otevřená z téhož dne.
- Hudba žádná (`hudba/` se vynechávala), obrázky roků na mapě jen pokud si hráč mapu otevřel s připojením, zbylé zvuky ne.
- Z cizích adres jde písmo Baloo 2 (`fonts.googleapis.com` + `fonts.gstatic.com`) a knihovna Supabase (`cdn.jsdelivr.net`). Worker je
  přeskakoval → bez připojení náhradní písmo (Trebuchet / Arial) a `sb` undefined (hra běží, ale po návratu signálu nic neodešle až do obnovení stránky).
- Přihlášený hráč: `index.html` čte profil ze serveru; bez připojení skončil u formuláře a zbyl mu jen host (jiný postup).
  Se skutečnou knihovnou a vypršelým klíčem navíc stránka visela na „Načítám…“ přes 10 s (knihovna zkouší klíč obnovit; déle neměřeno).

**Jak to funguje teď**
- `test/sw.js` je šablona; `vydani.js` do ostrého `sw.js` doplní `SOUBORY` (vše, co vydání zapisuje, kromě `sw.js`, `ucitel.html` a hudby,
  plus `js/sb.js`), `HUDBA` (skladby, `menu.mp3` první) a `CIZI` (adresa knihovny a písma vyčtená z `hra.html` / `index.html`; nejsou-li
  právě dvě, vydání skončí chybou). Seznam se čte ze skutečného obsahu `test/`, ručně se nepíše – nový zvuk nebo skladba se do něj dostanou samy.
- Verze: `V` = otisk (sha1, 12 znaků) obsahu `SOUBORY` + adres `CIZI`, `VH` = otisk skladeb. Mezipaměti `rozvazka-ostra-hra-<V>` a
  `rozvazka-ostra-hudba-<VH>`. Změna hry → nové `V` → worker stáhne základ znovu a při aktivaci smaže všechny ostatní mezipaměti
  s předponou `rozvazka-ostra-` (i starou `…-v1`); **skladby se po úpravě hry nestahují znovu**, jen když se změní samy.
- Kdy se stahuje: základ (2,2 MB) při instalaci workeru (`zaklad()`, po 4 souborech, dotaz `no-cache` = server jen potvrdí, že se nezměnilo;
  chyba instalaci nezastaví). Hudba (10,9 MB) až na pozadí: `dopln()` se spustí prvním požadavkem stránky, počká 4 s (`ODKLAD`), doplní,
  co v základu chybí, a pak stáhne skladby jednu po druhé celé (bez Range). Co už uložené je, se nestahuje; po dokončení `dopln()` nedělá nic.
  Nepovedlo se (výpadek) → další pokus nejdřív za minutu. S úsporou dat v telefonu (`navigator.connection.saveData`) se hudba předem nestahuje.
- Odpovědi: `hudba/` z mezipaměti, je-li tam (jinak síť jako dřív); na hlavičku `Range` vrací `vyrez()` **206** s `Content-Range`,
  `Content-Length`, `Accept-Ranges` vyříznutou z uloženého souboru (i `bytes=0-1`, `bytes=-N`; mimo soubor 416) – to potřebuje `<audio>` v Safari.
  Ostatní soubory hry dál **nejdřív síť**, mezipaměť jako záloha: hned při chybě sítě, nebo po 5 s bez odpovědi (`CEKEJ`, slabý signál).
  Klíč v mezipaměti je adresa bez `?…` (`?v=2`, `?z=` jsou tatáž stránka), `index.html` se ukládá i jako adresa složky.
  Knihovna a písmo: z mezipaměti, jinak síť s CORS a uložit (soubory písma `latin` a `latin-ext` se stáhnou rovnou z popisu písma).
  Kontrola `integrity` knihovny funguje i nad odpovědí z mezipaměti. `/test/` a `/stara/` ostrý worker dál vynechává.
- Zkušební verze (`test/sw.js` tak, jak je): seznamy prázdné, předpona `rozvazka-test-`, chová se jako dřív (navíc si uloží písmo). Úplná
  mezipaměť je jen v ostré hře.
- `vydani.js --zpet`: odhlašovací worker maže všechny mezipaměti `rozvazka-ostra-…`.
- **Přihlášení bez připojení** (`index.html`, blok K83): po úspěšném načtení profilu si stránka uloží `gy-ja-vr` (zkušební `gy-ja-test`)
  = `{id, display_name}`. Když profil přečíst nejde (bez připojení, slabý signál do 6 s, knihovna chybí) a v zařízení pořád je přihlášení
  `gy-auth`, pustí hráče pod jeho účtem („Hraješ jako …“). Bez připojení se na knihovnu vůbec nečeká. „Jiný hráč“, smazaný profil a
  zablokování poznámku mažou. Hra pak běží jako dřív bez serveru: dárky do fronty (K30), obchod zavřený, Rudý měsíc bez žebříčku.
- `hra.html` se neměnila.

**Kontroly**
- `node offline.test.js` (47; `UKAZ=1` vypíše obsah mezipaměti, `OUT=složka` snímky `offline-*.png`): vyrobí ostrou verzi do dočasné složky,
  server s Range jako Pages; první návštěva → mezipaměť úplná, hudba až po otevření menu a každá skladba jedním požadavkem, Range
  (100-199, 0-, 0-1, -50, za koncem, 416), druhá návštěva bez požadavku na hudbu, `/test/` a `/stara/` mimo; **bez připojení**: obnovení,
  knihovna, písmo, 12 obrázků, 24 zvuků, mapa, let klasiky se skladbou kapitoly, nové spuštění → přihlášení → host, adresy `?v=2`,
  `rozvazka.html`; nové vydání (výměna mezipaměti, hudba zůstane); přihlášený hráč bez připojení (účet, obchod zavřený, Rudý měsíc, „Jiný hráč“).
  `KNIHOVNA=cesta/supabase.js node offline.test.js` (48) = totéž se skutečnou knihovnou supabase-js z npm a vypršelým klíčem.
- `node vydani.test.js` (48): navíc seznam = soubory na disku, cizí adresy, otisk verze (obrázek mění jen `V`, skladba jen `VH`, `js/sb.js` `V`),
  nový soubor v seznamu, mezipaměť po první návštěvě, smazání `…-v1`, Range 206 ze serveru, který Range neumí, `<audio>` bez připojení.
- Obě sady čtou ostrou verzi: `vydani.test.js` z kořene (musí být vyrobený z aktuálního `test/`), `offline.test.js` si ji vyrábí sama.

**Neověřeno / pozor**
- iPhone a Safari (Range z workeru, 7denní mazání úložiště u stránek, které nejsou na ploše), skutečný GitHub Pages a skutečný Supabase.
- První návštěva stáhne skladbu menu dvakrát (jednou ji čte `<audio>` ze sítě, jednou worker do mezipaměti); celkem asi 13 MB dat na pozadí.
- Hráč, který odejde ze sítě dřív, než se hudba dostahuje (do pár desítek sekund na Wi-Fi), má bez připojení jen skladby, které se stihly.
- Obrázek `prihlaseni-bg.jpg` má v pravém dolním rohu zapečený štítek „ZKUŠEBNÍ VERZE“ (ve zkušební verzi ho překrývá skutečný štítek,
  v ostré hře je vidět). S K83 nesouvisí, neopravováno.
## K81: po letu – celý rok jako cesta (26. 12.)
- Vybraný návrh C z větve `poletu-navrhy`, postavený načisto v bloku K62 (`showEnd`, `path()`, styly `.p3y*`). Řada čísel `.p3st` a pruh jedné pasáže
  `.p3p`/`.p3tr`/`.p3n`/`.p3t` (i `p3Tile`) jsou pryč. Rudý měsíc (K79) se nezměnil.
- **Cesta `.p3y`** (1160 px): `.p3yn` = ikona každé pasáže roku (rok 1: 12 po 54 px, roky 2+: 8 po 64 px) + domek `.hm`; `px(q)` = střed q-té ikony.
  Třídy: `d` = hotové před startem letu (tlumeně zelený lem a pruh `.p3ys.d`), `y` = proletěné v tomhle letu (žlutý lem, pruh `.p3ys.y`), `f` = zbytek
  (plné tlumené barvy přepočtené v SVG funkcí `p3Dim`, žádný filtr), `nw` = naskočí. Pod ikonami čísla pasáží, pod nimi názvy kapitol `.p3yc` s barevnou
  linkou (mezi kapitolami mezera; `on` = kapitoly tohohle letu).
- **START** je žlutý štítek místo čísla pod ikonou, kde let začal (`.st`). Nad cestou by se při krátkém letu kryl s portrétem.
- **Poloha**: portrét `.me` stojí v místě pádu, `yX = pravý okraj ikony + 5 + podíl × (mezera − 10)`; žlutý pruh končí přesně pod ním. Dokončená
  kapitola / rok = portrét na další ikoně / domku. `data-a` (start), `data-k` (poslední pasáž), `data-u` (podíl), `data-x` na `.p3y` pro kontroly.
- **Bez zdvojení**: procento je jen v nadpisu. U portrétu je cíl „další: Mrakodrapy“ (u poslední pasáže „další: domů“), po kapitole „hotovo!“ +
  „další: …“, po roce „doma!“. Text stojí vpravo od portrétu; kdyby přečníval, přejde vlevo (`.r`, měří se po vykreslení).
- **Soupeř** (`onRows`): věta `.p3rl` pod názvy kapitol (místo je vyhrazené vždy) a ve stejném roce malá hlavička `.rv` pod cestou v mezeře mezi
  ikonami (20 px od okrajů mezery, takže nekryje čísla). Je-li hned za startem, štítek START uhne doleva (`.p3sl`).
- **Dojezd**: portrét a žlutý pruh vyjedou ze startu za 0,8 s; při `isLowFx()` a po návratu (`quiet`) stojí hned na místě.
- Telefon (`.k14s`): drobné písmo cesty 23–29 px, aby v 844×390 (měřítko 0,54) nekleslo pod 12 px.
- `node test62.js`: 9 stavů (nově `male` = 9 %, `doma`) × 3 velikosti; u každého počet ikon + domek, zelené před startem, START, žlutý úsek od startu
  po portrét, poloha v mezeře, text u portrétu, žádné „ještě N %“, písmo ≥ 12 px (1280 a 844), soupeř na cestě / jen věta, dojezd bez animace.
  Upraveno kvůli nové stavbě: `test40.js` (bod 8 a 10), `test7.js`, `test21.js` H13. Snímky: `node k81shot.js [stavy] [1280,844,667,390]`.

## K82: nový Rudý měsíc – dvouminutová kola, růst s časem (26. 12.)
**Vzorce Rudého měsíce z K21, K27 a K60 (kolo N = obtížnost a skóre roku N, hustota + 4 % a rychlost × 1,035 za kolo) tímto neplatí.** Vzhled kol, míchání
od kola 3 a blesky ve všech kapitolách od kola 4 (K60) zůstávají. Příběh a roky se nezměnily ani o chlup: `ROKY='[0,2,3,5,7]' LETU=3 node trat.js` dává stejný otisk
před a po (15 letů, 846 překážek, 6 909 záznamů).
- **Proč**: kolo 1 byl celý rok 1 v jednom letu (8 minut) na původní tvrdé obtížnosti; průměrný bot končil v lese kolem 44 s, kola 2+ neviděl nikdo, skóre všech na jednom místě.
- **Kola**: kapitola má `RMP.P` = 30 s (Les, Město, Mraky, Pól), kolo 2 minuty, pak další kolo dokola. V kódu `PE()` = délka kapitoly a `PE3()` = délka úseku
  (mimo Rudý měsíc vrací `PEND` 120 a `CHT` 40, takže příběh čte stejná čísla jako dřív). Úsek (vzhled krajiny uvnitř kapitoly) má v Rudém měsíci 10 s.
- **Obtížnost = čas letu T** (s od startu přes všechna kola, `rmT()`), blok `K82` u deklarace `K21`, konstanty `RMP`:

| co | vzorec | hodnoty |
|---|---|---|
| rychlost `rmV(T)` | 300 do `tw` = 40 s, potom 880 − 580 · e^(−(T − 40) / `tv`), `tv` = 170 („čím rychleji, tím pomaleji přidává“, strop `YVMAX` 880) | 60 s 364 · 120 s 518 · 165 s 602 · 240 s 701 · 330 s 775 · 480 s 836 · 600 s 858 |
| rozestup překážek `rmG(T)` (s) | (2,4 + 2,2 · e^(−T / 40)) ÷ `rmCap(T)` | 0 s 4,6 · 30 s 3,4 · 60 s 2,9 · 120 s 2,5 · 270 s 2,4 · 330 s 1,76 · od 370 s 1,5 |
| hustota u stropu `rmCap(T)` | 1 do `tc` = 270 s (rychlost 730 = 83 % stropu), pak + 0,6 % za sekundu, nejvýš × `dMx` 1,6 | dělí rozestupy překážek i koulí |
| rozehřátí | jen sloupy od země a od stropu do `w` = 90 s, pak přibývají volné trámy (podíl 0 → `cMx` 0,5 za `cT` 270 s); délka překážek × 0,5 → 1 za 150 s; mezera pevné brány + 60 px → 0 za 150 s | první překážka kolem 4. sekundy |
| zvláštní překážky (točení, houpání, brány, řetězy, pohyblivé brány) | podíl z tabulek kapitoly (3. úsek roku 1, `yTe`) × `rmE("sN")`: 0 do 60 s → 1 ve 300 s, od `tc` + 0,6 % za s, nejvýš × 1,4 (a strop 0,65) | |
| koule / holubi | první nejdřív v `b0` = 150 s; rozestup × 3 → 1 ve 300 s | |
| blesky | od `lt0` = 240 s (tedy od kola 3: Mraky a Pól; od kola 4 všude, K60), jedna vlna na kapitolu 4–6,5 s po jejím začátku, varování + 0,6 s → 0 za 500 s | |

  Druh překážek dál určuje kapitola (tabulky `FS`), míru čas letu. Nic neskáče na hranici kola (test21 A17b: rychlost přes hranici do 1 px/s).
- **Výbava**: gadget zase platí (`gadFx` = `gadHas`; slot Gadget před startem, po letu ne). V Rudém měsíci gadgety a zlatý dárek působí na začátku kapitoly
  (po 30 s; úseky po 10 s je nespouští). Neplatí vylepšení (úroveň 0), Náskok, Štít, druhá šance, pomocná ruka. Text: „Tady neplatí: vylepšení, Náskok, Štít · Platí: postava, pohon, stopa, gadget“.
- **Skóre** jen z uletěného času p (s): **500 · p + 2 · p²**, počítáno v celých číslech z tisícin sekundy: `floor((250000·q + q²) / 500000)`, q = p × 1000
  (`rmSc` ve hře = `nr_skore_rm` na serveru, přesně stejné číslo). 30 s = 16 800, 60 s = 37 200, kolo 1 (120 s) = 88 800, 165 s = 136 950, 330 s = 382 800.
  Výsledek letu se počítá z pozice na desetiny sekundy (`k21End`), kterou dostane i server. Za vlny blesků čas letu (a skóre) stojí jako dřív (K61).
- **Měření** (`node bot.js '{"rm":1,"lvl":"…","n":200,"maxT":3000}'`, bez gadgetu, délka letu v s; „před“ = stav 8295e22):

| bot | před: medián (p25–p75) | před: kam doletí (medián) | před: skóre (medián) | **po: medián (p25–p75)** | **po: kam doletí (p25 / medián / p75)** | **po: skóre p25 / medián / p75** | cíl |
|---|---|---|---|---|---|---|---|
| avg | 43,7 (23,1–52,8) | kolo 1 Les (všech 200) | 11 022 | **61,3 (31,4–91,3)** | kolo 1 Město / Mraky / Pól; 6 % do kola 2 | 17 703 / 38 178 / 62 349 | kolem 60 (40–80) |
| good | 83,2 (48,4–98,5) | kolo 1 Les (všech 200) | 21 944 | **161,9 (105–194,4)** | kolo 1 Pól / kolo 2 Město / kolo 2 Mraky; 7 % do kola 3 | 74 534 / 133 335 / 172 846 | 150–180 |
| pro | 153,3 (109,1–232,9) | kolo 1 Město (1 % do kola 2) | 47 992 | **329,4 (224,3–442,5)** | kolo 2 Pól / kolo 3 Mraky / kolo 4 Město; 11 % do kola 5+ | 212 817 / 366 671 / 531 752 | 300–360 |

  Prvních 10 s přežije 92 % průměrných botů (dřív 90 %), prvních 30 s 75 % (dřív 66 %), dobrých 94 %. Průměrný bot má i na nejlehčí trati asi 1 pád na 100 s
  (výpadky pozornosti), takže víc než 75 % ve 30 s z něj nejde dostat; skuteční hráči neověřeni. Rozptyl mezi dvěma běhy po 200 letech je asi ± 5 s (avg), ± 8 s (good), ± 20 s (pro).
  Na co boti padají: avg a good hlavně sloupy (rychlost), pro koule, řetězy, točení a houpání (zvláštní překážky u stropu).
- **Průletnost**: `node bot.js '{"rm":1,"god":1,"lvl":"pro","n":8,"maxT":600,"sol":[[0,0.1],[6,0.15],[12,0.2]]}'` (hledač z `prulet.js`; `"rk":5` = od kola 5):
  0 zdí ve všech třech přísnostech za 4 800 s letu od startu (T 0–600), 4 800 s od kola 5 (T 480–1 080, hustota i rychlost na stropě) a 2 400 s od kola 11.
  Kontrola hledače: při schválně nesmyslné hustotě (rozestup 0,04 s) zdi hlásí.
- **Verze pravidel** `RMP.V` = 2 (server `nr_rm_v()`): hra ji posílá v `nr_rm_start(p_v)` a čte v `nr_info.rm_v`; `N8.rmOn()` platí jen při shodě. Místní rekord týdne
  `xm-santa-k21` má `v` a bez něj (stará pravidla) se zahodí. Na serveru má let sloupec `nr_let.pv`; do Týdne a Dne se počítá jen `pv` = 2, nebo let starší než
  začátek týdne nasazení (`nr_cfg` `rm_od_2`, zapíše se jednou) – rozehraný týden tak začíná od nuly bez mazání (série dní, účast a starší týdny zůstávají).
  Další změna pravidel = zvednout `RMP.V` i `nr_rm_v()` a přidat `rm_od_3`.
- **Pořadí nasazení** (ověřeno: `scenar.sql` „rm v2“, `n8e2e.js`, stará hra 8295e22 proti nové databázi ručně):
  - **SQL dřív než hra**: stará hra volá `nr_rm_start()` bez verze → `ok: false`, „Rudý měsíc má nová pravidla. Načti hru znovu.“; let se odehraje, nezapíše se
    (hráč vidí „Tento let se nepočítá do žebříčku: …“), dárky jdou jako z letu bez připojení. Let otevřený před nasazením a ukončený po něm = stav `x` se stejnou větou.
  - **Hra dřív než SQL**: `nr_info` nemá `rm_v` → nová hra ukazuje u Rudého měsíce „Bez připojení“ a server o let vůbec nežádá; po nasazení SQL se chytí při dalším načtení `nr_info`.
- **Server**: `nr8_server.sql` (blok `K82`; jde pustit opakovaně) a výtah `nr9_rudy_mesic.sql` (vyrábí `python3 test/server/test/nr9-vyrob.py`; `spust.sh` hlídá, že odpovídá
  a že po plném serveru nic nemění; ručně ověřeno, že starý `nr8_server.sql` + `nr9` = nový `nr8_server.sql` ve všech 180 funkcích, právech a sloupcích). Postup pro majitele: `test/server/POSTUP.md`, oddíl „Update 1.1 – Rudý měsíc“.
  Učitel: „Rudý měsíc · kolo N“ počítá u nových letů kolo po 120 s. `k_rm_s` (karanténa dlouhého letu) zůstává 1 440 s.
- **Kontroly**: `test21.js` 146 (A2, A9, A11 zpět na gadget; A15–A19d a A24 nová pravidla: 30s kapitoly, skóre, rychlost, rozestupy, rozehřátí; E3, E4), `test16.js` 10g3 a 10g4
  přepsané (dřív hlídaly staré vzorce kol; teď: rychlost, rozestupy a zvláštní překážky jen podle času letu a tabulky roků `Y16` se Rudého měsíce netýkají),
  `test60.js` 28 a `test32.js` (časy pro 30s kapitoly), `skore.test.js` (9 872 pozic, přesná shoda hra × server), `scenar.sql` (verze, týden od nuly, učitel), `n8e2e.js`.
- **Slabé / neověřeno**: skuteční hráči (laděno jen na boty, kteří se nezlepšují); hudba se v Rudém měsíci mění s kapitolou, tedy po 30 s (neposlechnuto);
  gadgety Kouzelný zvoneček a Magnetická čepice se v Rudém měsíci spouští po 30 s místo po 40 s (o něco silnější); snímací nástroje `k21shot.js`, `k21shot2.js`, `k79shot.js`, `rm60shot.js`, `prechodperf.js`
  a `server/test/kolo3.js` ještě počítají s kapitolou 120 s (`setT(119.98)`) – před použitím upravit na `T.k21().pe`; blesky od kola 4 ve všech kapitolách (K60) jsou jediná věc,
  která přibude na hranici kola (T = 360 s).

## K86: pořadí u poháru hned po načtení menu (26. 12.)
- **Příčina čárky:** pohár (`GYW.posH`, `#gyPs`) ukazuje místo v žebříčku **Celkem** z proměnné `myPos`, která žila jen v paměti stránky. První menu
  vzniká dřív, než server odpoví na `nr_info` (`N8.on()` je ještě false), takže `fillPos` nic nenačetl a menu se už nepřekreslilo; číslo doplnilo až
  další menu nebo rozkliknutý žebříček. Navíc se kvůli jednomu číslu při každém návratu do menu stahoval celý žebříček (`nr_zebricek`).
- **Řešení (jen klient, bez SQL):** `nr_info` už od K20 posílá `celkem` = moje místo. `GYW.posInfo(d)` ho převezme při startu (`N8.probe`) a po každém
  letu (`N8.prof`, 400 ms po odpovědi letu) a přepíše číslo v už stojícím menu. Poslední známé místo se ukládá do zařízení (`xm:<SID>:poh`), takže je
  u poháru hned při kreslení menu, i bez připojení. V menu se obnovuje tiše `posRef` – jeden `nr_info` nejvýš jednou za 3 minuty; celý žebříček se
  stahuje jen u staršího serveru, jehož `nr_info` klíč `celkem` nemá. `celkem: null` (hráč v žebříčku není) = čárka a smazaný záznam.
  Host a server bez nr8: čárka, nic se neukládá. Let Rudého měsíce (vrací místo v Týdnu) pořadí u poháru nepřepisuje.
- **Kontroly:** `node testpohar.js` (11; `OUT=složka` → `menu.png`, `menu-844.png`).
## K84: Rudý měsíc – soupeři v letu, mety týdne, první let dne (26. 12.)
Cíl (majitel): hráč v Rudém měsíci nemá skončit po jednom letu. Za letu vidí, koho a za kolik sekund předletí, po letu kolik sekund chybělo
na vyšší místo, a má tři osobní mety týdne a malý dárek za první let dne. **Obtížnost, vzorec skóre, pravidla kol (K82), příběh a obrazovky
mimo Rudý měsíc se nezměnily**: `ROKY='[0,2,3,5,7,-1]' LETU=3 node trat.js` dává stejný otisk před a po (18 letů, 1 341 překážek, 11 060 záznamů)
a `K84=1 ROKY='[-1]' LETU=3 node trat.js` (lety s tabulkou Týden, 21 soupeřů) stejný otisk jako bez tabulky.
**Kresbu soupeřů (cedulky na kůlu, lucerna se stuhou), hlášky při předletění, dlaždice met před startem a oslavnou kartu mety nahradil K85** (oddíl níž);
tady zůstává, co platí dál: data, polohy, seskupení, ukazatel, mety a první let dne na serveru.

**Soupeři v letu** (blok `K84` ve `hra.html`, před `// <<< K21`; jen Rudý měsíc)
- Data: řádky Týdne, které hra stahuje před startem (`k21PreLb`, při záložce Dnes zvlášť `k21Board("week")`) a po letu (`k79Fill`) → `k84Rows` → `K84.W`.
  Za letu žádný dotaz. Tabulka (`nr_zebricek`) vrací 10 nejlepších a hráče se dvěma nad a pod ním, takže soupeřů je nejvýš 14. Vzhled (`look`) server
  vrací už od K17; řádek bez něj nebo s neznámou postavou dostane výchozího Santu (hlavička v ukazateli `k84Av`, postava v krajině `k85Look`). Server se kvůli tomu neměnil.
- Poloha: skóre → čas letu `rmP(sc)` = (√(250 000 + 8·sc) − 500) / 4 (obrácené `500·p + 2·p²`) → dráha `rmD(T)` = integrál `rmV`. Místo na obrazovce
  `k84X`: z času letu × skutečná rychlost (sedí i se saněmi), 150 px před pravým okrajem se soupeř ukotví do dráhy a jede se zemí. Za vlny blesků
  (čas letu stojí) se noví neukotvují; ukotvený projede dřív, než ho hráč opravdu dorovná (nejvýš o délku vlny).
- `k84Start` (volá `reset`): cíle `K84.T` = soupeři + vlastní rekord týdne (`K21.wb0`), seřazené podle skóre. Místa v krajině `K84.G`: soupeř s časem pod
  `K84.P0` = 4 s se nekreslí (ležel by na Santovi), soupeři blíž než `K84.MIN` = 250 px se seskupí do jednoho (první z nich + štítek „+N“ na jmenovce).
- Kresba: viz K85 (`k85Put` v `k84Draw`, volá `draw()` hned za zemí, tedy před dárky, překážkami a Santou).
- Ukazatel `k84Hud` (volá `lisHud`): vpravo od pruhu kola (x 612–892 z 960, stejná výška a barvy), hlavička, přezdívka, „N. místo“ a „za N s“
  (celé sekundy do dorovnání, čas letu). Vlastní rekord = fialová dlaždice TY a „Tvůj rekord“; když už nad hráčem nikdo není, „Jsi první · tvůj rekord“;
  po všem „Jsi první · Nový rekord týdne“; po překonání vlastního rekordu, když jsou ještě soupeři přede mnou, `K84.RT` = 2,6 s „Nový rekord týdne · N. místo“
  (žlutá dlaždice TY, bez odpočtu). Leží tam, kam najíždí karta splněné mise (`mskDraw`) – po dobu karty se nekreslí.
- Předletění `k84Step` (krok hry, jen když čas letu běží): skóre letu > skóre soupeře → ukazatel poskočí (0,3 s) a ukáže dalšího. **Žádná hláška pod pruhem**
  (K85; dřív „Tomáš je za tebou · 3. místo“ a žlutá „Nový rekord týdne“). `K84.log` = záznam předletěných pro kontroly.
- Bez serveru, bez připojení (`navigator.onLine`), se serverem jiné verze pravidel a s prázdnou tabulkou je `K84.on` false a nekreslí se nic.
- Po pádu (K79): karta „Kdyby týden skončil teď“ říká odstup ve vteřinách: „do 2. místa chybělo 6 s“ (při novém rekordu; jinak „chybí“ – odstup se počítá
  z rekordu týdne, `k84Gap`), body pod tím menším písmem (na telefonu se kvůli místu neukazují).

**Mety týdne a první let dne**
- Server (`nr8_server.sql`, blok `K84`; `nr9_rudy_mesic.sql` ho obsahuje): `nr_cfg` `rm_mety` = `[[37200,300],[120000,1000],[330000,3000]]` (Bronz 60 s,
  Stříbro 150 s, Zlato 300 s letu) a `rm_den` = `{"s":20,"d":200}`. `nr_rm_bonus(uid, let)` volá `nr_let_konec` u letu ve stavu `ok` (a `nr_u_rozhodni`
  po schválení letu z karantény): za každou metu, jejíž skóre let dosáhl, jednou za týden; první let dne aspoň `s` sekund jednou denně. Den a týden podle
  Prahy z `t1` letu. Proti dvojímu připsání: deník `nr_pen_pohyb` má jedinečné `(user_id, cid)`, `cid` = `rmm:<pondělí>:<meta>` a `rmd:<den>`, druh `rmm` / `rmd`;
  `let_id` se nevyplňuje (podle něj `nr_pen_let` pozná už připsaný let), číslo letu je v `info`. Odpověď letu má `rm_mety` = `[{m, d}]`, `rm_den` a konto (`pen`)
  už s odměnou. `nr_info.rm_mety` = `{p, mam, den: {s, d, je}}`. Funkce jsou vnitřní (hra je volat nesmí). Vypnutí: `rm_mety` = `[]`, `rm_den.d` = 0.
- Měření (`bot.js`, podíl jednotlivých letů, které metu dají; 150 / 150 / 80 letů): avg Bronz 44 %, Stříbro 0,7 %, Zlato 0; good 84 % / 55 % / 0,7 %; pro 100 % / 100 % / 66 %.
  Bronz tedy průměrný hráč dá skoro jistě během pár letů, Stříbro je pro dobrého, Zlato jen pro výborného. Navržené hodnoty proto zůstaly.
- Hra před startem a po letu: karta „Mety týdne“ a štítek / karta prvního letu dne – viz K85. `k84Info()` čte `nr_info.rm_mety`; bez něj (starší SQL, host,
  bez připojení) se karta met ani štítek neukážou. `k84Cards(d)` po letu: `K84.res` = `{ meta: [čísla], den }`, `K84.endB` = součet připsaných dárků (přičte se
  k součtu vlevo), `nr_info.rm_mety` v paměti se srovná hned; oslavnou kartu má jen „První let dne +200“ (modrá `.p3c.k84c.dn`). Dárky přičte server;
  hra konto přebírá z odpovědi (`PEN.done` / `PEN.apply`).
- Kolik přiteče: průměrný hráč Bronz 300 + 200 za každý den, kdy letí (3 dny = 900, 7 dní = 1 700 za týden); dobrý + 1 000 (1 900–2 700); výborný + 3 000
  (nejvýš 5 700). Pro srovnání: účast v týdnu 1 000, 4.–10. místo 3 000.

**Kontroly a nástroje**
- `node test21.js` – 214 (I1–I25, přepsané v K85; viz tam).
- Server: `test/server/test/mety.test.sql` (31 kontrol, spouští `spust.sh`), `n8e2e.js` (+3: mety a štítek ze serveru, let dostal Bronz a první let dne,
  konto ve hře = konto na serveru). Ručně: starý `nr8_server.sql` (8295e22) + `nr9_rudy_mesic.sql` = nový `nr8_server.sql` ve všech funkcích, právech, sloupcích a `rm_*`.
- Obrázky: `node k85shot.js složka [jen]` (K85; `k84shot.js` už není). Háčky `__t.k84()` (stav, cíle, místa soupeřů s polohou, krajinou a pózou, ukazatel, záznam
  předletění, texty hlášek `ts`) a `__t.k84do` (`P`, `D`, `gap`, `rows`, `pf`).
- **Slabé / neověřeno**: skuteční hráči (jestli jmenovky čtou za letu a jestli mety opravdu táhnou k dalšímu pokusu); soupeři pod 10. místem a dál než dva od hráče
  se nekreslí (tabulka je nevrací); za vlny blesků a při saních spuštěných těsně před soupeřem projede postava o chvilku dřív, než ukazatel přeskočí; ukazatel překrývá horních 15 px překážek od stropu
  stejně jako pruh kola; meta se přiděluje podle letu, takže let v karanténě ji dostane až po schválení a hráč o tom kartu neuvidí (dárky ano).

## K85: Rudý měsíc – zapíchnutí soupeři, nové rozložení před startem a po letu (26. 12.)
Majitel schválil návrhy `/home/claude/out/navrhy4/zapichnuti-*.png` (soupeři), `navrhy3/pred-B2*.png` (před startem), `navrhy2/poletu-B2-*.png` (po letu)
a `navrhy2/pred-C1.png` (řádek sedmi ikon). Makety z větve `navrhy2` (bloky NV2–NV4) jsou přepsané načisto do hry; žádné přepínače `window.__nv`.
**Jen Rudý měsíc; server, obtížnost, skóre, příběh a klasika se nezměnily**: `ROKY='[0,2,3,5,7,-1]' LETU=3 node trat.js` dává stejný otisk před a po
(18 letů, 1 341 překážek, 11 060 záznamů) a `K84=1 ROKY='[-1]' LETU=3` stejný jako bez tabulky (499 překážek, 4 154 záznamů, 21 soupeřů).

**Soupeři v letu = „zapíchnutý hlavou“** (blok `K85` uvnitř `K84` ve `hra.html`; logika poloh, seskupení a dat z K84 beze změny)
- V místě, kam soupeř tento týden nejdál doletěl, trčí z podkladu jeho nohy, vedle je zabořená raketa a leží jeho poznávací věc. `k85Fig` = kresba podle skinu:
  tabulka `K85SK` (19 záznamů včetně Santy: barva nohou, bota / kopyto / tlapka / kost / dřevěná noha, pruhy, ocas…), zvlášť tučňák, sněhulák a přízrak; Santa v šesti barvách (`K85SC`).
  `k85Prop` = věc vedle (čepice tučňáka, šroubky robota, cylindr a mrkev sněhuláka, pirátský klobouk…; Santa čepici jen v pózách, kde spadla). Skin z `look` řádku tabulky
  (`k85Look`); neznámý, chybějící, rozbitý a postavy ze zásoby (`ZASOBA.char`, vlastní kresbu nemají) = výchozí červený Santa. Vlastní rekord má skin hráče (`loadout()`).
- Pózy `K85POZ` (5): rovně nahoru, do V, jedna pokrčená, kope, do O (**bez čepice na botě** – změna proti obrázku, majitel ji nechtěl); každá i zrcadlově.
  `k85Pose(přezdívka)` = pevně z přezdívky: póza `h % 5`, zrcadlení a městský podklad z dalších bitů (stejný hráč = vždy stejně, nic náhodného za letu).
- Podklad `k85One` podle krajiny místa (`k85Where`: od ukotvení pevně; za přechodu mezi kapitolami patří místo vpravo od hranice nové krajině): les závěj, město
  **kupa odhrnutého sněhu nebo otevřený zelený kontejner** (podle přezdívky, obojí se střídá), mraky obláček (10 px nad čárou země, v barvách oblaků úseku `BGT[z].gc`), pól díra
  v prasklém ledu se vzpříčenými krami. Tři vrstvy: zadní hromada, raketa a postava oříznuté v místě, kde mizí, přední okraj; přední okraj sahá pod čáru země,
  takže nikde není useknutá hrana. Stojí na skutečné čáře země v tom místě (stejný vzorec jako `drawGround`). Barvy sněhu, ledu a vody z palety vzhledu kola
  (`ROKPAL[n].gr`, `BGICE` přes `rokAs`): kolo 3 Svítání, 4 Bouře, 5 Cesta zpět mají jiné.
- Jmenovka `k85Tag` nad postavou: pořadí a přezdívka (18 px, nejvýš 130 px, pak výpustka); 1.–3. místo medaile s číslem, korunka a zlatý / stříbrný / bronzový rámeček;
  skupina má na jmenovce „+N“; vlastní rekord žlutá „TY · tvůj rekord“ s lucernou na tyči (po překonání svítí naplno). Je-li vlastní rekord do 200 px od soupeře,
  jmenovka „TY“ je o patro výš (`up`). Na telefonu 844×390 má jméno 13 px obrazovky.
- Kulisa: žádná kolize, kreslí `k84Draw` hned za zemí (před dárky, překážkami a Santou; nad mraky ji zčásti kryje moře oblaků), měřítko `K85.ZS` 1,15 (menší než hráč),
  barvy postavy o `K85.MU` 10 % k tmavě modré. **Výkon**: postava s podkladem se předkreslí jednou (`k85Spr`, klíč skin + barva + póza + zrcadlení + krajina + kontejner +
  vzhled kola + úspornost), jmenovka zvlášť (klíč pořadí + přezdívka + „+N“); za letu jen `drawImage`. Zásoba `K85.C` nejvýš `K85.CN` = 40 pláten (postava 216×106,
  nad mraky 216×152; jmenovka podle obsahu, `k85TagM`), nejstarší se zahazuje, při změně měřítka všechna. Při „méně efektů“ bez kouře rakety, odlétlého kousku
  a záře lucerny. Měřeno bez grafické karty (rozdíl snímku se soupeři a bez nich i s ukazatelem, 5 postav naráz na obrazovce): 1280×720 asi 0,1–0,3 ms,
  844×390 pod 0,05 ms; měření kolísá s vytížením stroje. Běžně jsou na obrazovce 1–2 postavy; kontrola I10 hlídá průměr 0,3 ms.

**Ukazatel v liště** (`k84Hud`, `k84Step`): hlášky pod pruhem („… je za tebou“, „Nový rekord týdne“) nejsou. Při předletění ukazatel jen poskočí a ukáže dalšího;
překonaný vlastní rekord = 2,6 s stav „Nový rekord týdne · N. místo“ (nebo trvale „Jsi první · Nový rekord týdne“).

**Před startem = rozložení „cesta místo kruhu“** (`k21Pre`, `k85PreH`, `k85MetyH`; CSS blok `K85`)
- Bez Santy na měsíci (postava a doplňky se vybírají v menu): malý rudý měsíc se září je kulisa za nápisem RUDÝ MĚSÍC (`akScene("rm")`, `.k21mo`).
- `.k85w` = cesta: čtyři obrázkové dlaždice (obrázky kapitol `PIC`) Les, Město, Mraky, Pól se šipkami, štítek START na Lese, kolem smyčka zpět se štítkem DOKOLA.
  `.k85ru` = tři pravidla v jednom řádku. `.k85ic` = řádek sedmi ikon: vylepšení, Náskok, Štít s červeným křížkem; postava, pohon, stopa, gadget se zelenou fajfkou
  (pohon a stopa mají nové ikony `k85Ic`; každá ikona má `aria-label` „Tady neplatí: Náskok“ / „Platí: stopa“). Textová poznámka `.k21nt` a pruh `.k21rt` zmizely.
- Vpravo Odměny týdne (řádky nižší) a pod nimi karta `.k85m` „Mety týdne“: tři řádky s medailí, splněná má fajfku, nejbližší nesplněná je zvýrazněná, pod nimi
  „do Stříbra chybí 19 s“ (podle rekordu týdne) a pruh 0 → Zlato se značkami Bronzu a Stříbra; všechny splněné = „Všechny mety splněny“. Dole Letět, slot Gadget,
  štítek „První let dne +200“. Starší server bez `rm_mety` a bez připojení: karta met a štítek nejsou, zbytek stojí na stejném místě.

**Po letu** (`showEnd`, `k85MetyH` s `po`)
- Štítek NOVÝ REKORD stojí vlevo před „Kolo N“ u velkého skóre (`.p3h .p3nr`); bez rekordu tam není nic (fialový štítek „Rudý měsíc“ zrušen).
- Vlevo karta `.k85m.po` „Mety týdne“ (jen když rozdělení met přišlo ze serveru a tabulka týdne dorazila): tři řádky spojené čarou, právě získaná meta je fialová
  se žlutým rámečkem a odměnou, dřív splněná má fajfku; pod nimi „do Zlata chybí 148 s“ a pruh. Zvláštní oslavná karta „Meta týdne“ už není; „První let dne +200“
  zůstává mezi oslavnými kartami. Uprostřed tabulka týdne (K79), vpravo Podrobnosti a „Kdyby týden skončil teď“ s odstupem ve vteřinách.
- Bez připojení jako dřív: ukazatel „Bez připojení“ a vlastní řádek, karta met není.

**Kontroly a nástroje**
- `node test21.js` – 214 (I1–I25 přepsané: cíle, obrácený vzorec, `rmD`; skin z dat a výchozí Santa, póza z přezdívky; postava u Santy v okamžiku předletění; rozestupy
  a šířka jmenovky, jméno aspoň 12 px obrazovky; podklad podle krajiny – les, město kupa i kontejner, mraky, pól – a vzhled kola 3 a 4; žádná kolize; ukazatel a jeho stavy;
  žádná hláška pod pruhem; výkon pod 0,3 ms a počet pláten; nic bez připojení / s prázdnou tabulkou / v klasice; před startem cesta, pravidla, ikony, karta met ve třech
  stavech a starší server; po letu karta met, štítek rekordu u skóre, součet, odstup, návrat; **I24 a I25: ve velikostech 1280×720, 844×390, 667×375 a 390×844 otočeně
  se hlavní bloky před startem ani po letu nepřekrývají a nedotýkají** – mezera aspoň 3,5 jednotky plochy 1280×720, kromě stuhy nad cestou a štítku prvního letu dne,
  který vyjíždí zpoza tlačítka). `test62.js`: štítek rekordu Rudého měsíce se měří zvlášť od řádku skóre. `server/test/n8e2e.js`: mety před startem se čtou z `.k85m`.
- `node k85shot.js složka [jen]` – let `les`, `mesto`, `mraky`, `pol`, `kolo3-les`, `kolo3-pol`, `kolo4-mesto`, `kolo4-mraky`, `skupina`, `blizko`, `rekord`, `malo`
  (+ `-844`), `skiny` (přehled všech skinů, póz a podkladů), před startem `pred`, `pred-hotovo`, `pred-nic`, `pred-stary`, `pred-off` a po letu `po-a`, `po-b`,
  `po-zlato`, `po-stary`, `po-off` (+ `-844`, `-667`, `-390`). Háček `__t.k85do` (`pose`, `look`, `poz`, `ids`, `gal` = přehled na cizí plátno).
- **Odchylky od schválených obrázků**: póza „do O“ nemá čepici na botě (přání majitele); voda a praskliny díry v ledu berou v kolech 3+ barvy ledu toho kola
  (v kole 1 a 2 přesně barvy návrhu); slot Gadget je na obrázku před startem plný, ve hře podle skutečné výbavy; po letu bez rekordu není fialový štítek „Rudý měsíc“
  (obrázek `poletu-B2-b` ho ještě má); řádek dárků a oslavných karet je po letu o 6 px níž, ať se nedotýká karty met.
- **Slabé / neověřeno**: skuteční hráči a skutečný telefon (kresleno a měřeno jen v Chromu bez grafické karty); osm postav ze zásoby (`lyzar`, `polarnice`…) nemá
  vlastní kresbu a kreslí se jako Santa; vlastní rekord těsně vedle soupeře se kreslí přes něj (jmenovky se nepřekryjí, postavy ano); za přechodu mezi kapitolami
  může postava těsně u hranice ležet na podkladu sousední krajiny; nad mraky moře oblaků kryje spodek postavy víc než na obrázku návrhu; hudba ani zvuk se netýkaly.

## K87: opravy po plných kontrolách 26. 12.
Po sloučení K81–K86 našly plné kontroly chyby v 7 sadách. Dvě věci byly ve hře, zbytek byly kontroly psané pro stará pravidla Rudého měsíce
(kapitola 120 s, blesky a brány už v kole 1) nebo pro starou stavbu obrazovky po letu. **Trať, obtížnost, skóre a server se nezměnily**:
`ROKY='[0,2,3,5,7,-1]' LETU=3 node trat.js` dává stejný otisk před a po (18 letů, 1 341 překážek, 11 060 záznamů).

**Hra**
- **Podrobnosti po letu (`#p3M`) – klepací plocha** (chyba hry od K81): portrét hráče na cestě `.p3y .me` má `z-index` a ležel přes neviditelné
  rozšíření tlačítka (`.p3m::after`), když hráč skončil vpravo pod ním; na telefonu zbylo 42 / 40 px. Portrét je jen kresba → `pointer-events:none`.
  Teď 48 px (844×390 a 390×844 otočeně) a 46 px (667×375), po klasice i po Rudém měsíci (tam cesta není, bylo 48 / 46 i dřív). Nic se nepřekrývá, vzhled stejný.
- **Hudba v Rudém měsíci = jedna skladba na kolo** (`MU.want`, `rmKap`): kolo 1 les, 2 mesto, 3 mraky, 4 pol, 5 zase les… Mění se jen na hranici
  kola obvyklým prolnutím 3 s (`XCH`), další skladba se chystá 10 s předem v poslední kapitole kola. **Proč**: po K82 má kapitola 30 s a skladba se měnila
  s kapitolou. Prolnutí samo bylo čisté (3 s z 30 = 10 %, stejná síla, žádné ticho), ale každá skladba začínala vždy od začátku, takže z 2,5min skladeb
  (141–157 s) zněla dokola jen první půlminuta (úvod) a hudba se střídala čtyřikrát za dvě minuty. Teď hraje skladba celé kolo (120 s, bez smyčky uvnitř kola),
  změna hudby znamená „nové kolo“ a rytmus střídání je stejný jako v příběhu (kapitola 120 s). Po pádu doznívá skladba kola (ne kapitoly), pak menu.
  Příběh a roky beze změny. Slabina: hudba už neodpovídá krajině (v kole 1 hraje les i nad městem, mraky a pólem); průměrný hráč (let kolem 60 s) uslyší
  v Rudém měsíci jen skladbu lesa. Neposlechnuto člověkem – ověřeno jen čísly (`test33.js`).

**Kontroly (pravidla zůstala, jen se měří tam, kde podle K82 platí)**
- `test7.js`: beze změny (hlídá 44 px; teď projde).
- `test58.js`: rámeček avataru u portrétu na cestě hra kreslila celou dobu (`p3Ava` s `nr_info.ramecek`); kontrola ho hledala ve staré stavbě `.p3tr .me`,
  kterou K81 nahradila `.p3y .me`. Opraven selektor, navíc hlídá, že v rámečku je obrázek. Snímky 1280×720 i 844×390 prohlédnuty: rámeček sedí, nic nekryje.
- `test33.js` (120): osm kontrol „kapitola → kapitola“ (šest z nich padalo) nahradilo 12 kontrol nového chování: kolo 1 přes tři změny kapitol hraje jen les; hranice kol 1 → 2 → 3
  (uprostřed znějí obě, pak nová sama; ze záznamu 30× za s: souběh 2,4–4 s, síla √(a² + b²) v 0,85–1,15, žádné ticho, žádná třetí skladba, nic se neutne);
  uvnitř kola 2 a 3 se s kapitolou nic nemění; kolo 4 pol, kolo 5 les; pád v kapitole Mraky = doznívá skladba kola, pak menu, skladba „mraky“ se neozve.
- `test40.js` 5 a 5b: délka kapitoly z `__t.k21().pe` (30 s), 50 % a 25 %; 5b prolétá celou kapitolu, úseky po 10 s i přelet do další a nesmí přijít žádná hláška.
- `test43.js`: zvuk blesku a hromu se v Rudém měsíci zkouší v kole 3 (Nad mraky a Pól, 75 s letu, právě dvě vlny); nová kontrola: v kole 1 Nad mraky žádné blesky ani zvuk.
- `test61.js`: „vlna blesků = událost k přežití“ se zkouší v kole 3 Nad mraky, kole 3 Pól a kole 4 Les (+ kontrola, že se měří opravdu tohle místo, vlna je
  právě jedna na kapitolu a mimo vlnu skóre roste). Pravidlo v novém Rudém měsíci platí (ve vlně čas kapitoly i skóre stojí, nic nepřilétá). Kontrola „blesk míří
  na hráče (aspoň 9 z 10)“ u úseků s méně než 10 blesky snese jeden vedle – příběh 3.2 (4 blesky) jinak padal náhodně (1 ze 3 běhů, i bez úprav K87).
- `test47.js`: v kole 1 je na Pólu (90–120 s) nejvýš jedna pohyblivá brána, kontrola neměla co měřit. Letí se pět kol; brány berou tabulku 3. úseku Pólu
  (mezera 210–218, výkyv 70–82), kde sloup v krajní poloze dosáhne až k výšce řady, takže **v mezeře brány v Rudém měsíci už dárky nestojí nikdy** (dřív v kole 1
  občas dva) a z řady zbývají čtyři krajní. Hlídá se: nic doplněného (`mgRow`), počet v mezeře podle vzorce `obBlocks`, řada kolem brány vzniká, v kolech 1–2 brány jen na Pólu a až po 90 s.
- `test62.js`: stav `rudy` skákal na 60. s kapitoly (mimo 30s kapitolu) → 20. s.
- `test60.js` (29; v plném běhu prošla, ale jen náhodou): „kolo N: cizí překážky ve všech kapitolách, dohromady 18–40 %“ padala asi v polovině běhů i na stavu před K87
  (5 běhů z 8, z toho na hlavní větvi 2 ze 3). Kolo má od K82 jen asi 55 překážek (13 na kapitolu), podíl cizích kolem 26 % v jednom kole kolísá mezi 14 a 41 % a jedna
  kapitola občas vyjde bez cizí; trať se navíc běh od běhu liší (semínko překážek z času). Pravidlo se teď hlídá na součtu kol 3–5 (každá kapitola má cizí, celkem 16–40 %),
  kolo samo má volnější meze (aspoň tři kapitoly ze čtyř, 10–45 %). „Úsporný režim: přechody do kol 3, 4 a 5“ měl strop 60 s letu, který za vln blesků
  (čas kola stojí) občas nestačil → 150 s. Hra se kvůli tomu neměnila.

**Výsledky po K87** (sady po jedné): `test7` 150 OK · `test58` 31 · `test33` 120 · `test40` vše OK · `test43` 28 · `test61` 52 · `test47` 5 · `test62` vše OK ·
`test21` 214 · `test60` 29 (4 běhy po sobě) · `test` vše OK včetně „2.1: řetězy přilétají“ · `test5` vše OK · `click` a `ui` bez chyb na stránce.

**Průzkum ostatních sad s Rudým měsícem** (`grep "Rudý měsíc|k21"`): `test16`, `test21`, `test32`, `test60` přepsal už K82; `test42` (kolo 1 bez cizích překážek, 150 s letu,
přes 30 překážek), `test43` K60 (kolo 4 bouře), `test48` (vzhled kol) měří stav, ne čas kapitoly – v pořádku; `test40` 9 a 10 skáčou o 20 s (uvnitř kapitoly). Kromě `test60` a `test62` (výše)
žádná další kontrola „naprázdno“ nalezena. Neupraveno: snímací nástroje `k21shot.js`, `k21shot2.js`, `k79shot.js`, `rm60shot.js`, `prechodperf.js` (viz K82).

## K88: oprava 1.1.1 – strmější Rudý měsíc (pravidla verze 3), pytel, prolnutí hudby (26. 12. večer)
Důvod (majitel po prvním večeru s 1.1): Rudý měsíc je moc dlouho lehký (jeho let 400 000 = přes 5,5 minuty), pytel po nárazu skoro nebolí, prolnutí hudby
po 30 s je dlouhé.
- **Rudý měsíc, `RMP.V` = 3** (server `nr_rm_v()` = 3, `rm_od_3`): stejné vzorce jako K82, jen rychlejší časy.

| co | K82 (verze 2) | K88 (verze 3) |
|---|---|---|
| rozehřátí na rychlosti 300 (`tw`) | 40 s | 15 s |
| zrychlování (`tv`) | 170 | 125 |
| rozestupy `g0` → `g1` za `tg` | 4,6 → 2,4 s, 40 | 4,2 → 2,4 s, 20 |
| houstnutí u stropu od `tc`, `dK` | 270 s, 0,6 % / s | 120 s, 1,4 % / s (strop `dMx` 1,6 beze změny) |
| jen sloupy do `w`, volné trámy za `cT` | 90 s, 270 s | 55 s, 150 s |
| délka a mezera brány (`lenT`, `ghT`) | 150 s | 70 s |
| zvláštní překážky `sT0` → `sT`, `sK` | 60 → 300 s, 0,6 % | 35 → 160 s, 1,2 % |
| koule `b0`, `blT` | 150 s, 300 s | 80 s, 160 s |
| blesky `lt0`, `ltwT` | 240 s, 500 s | 150 s, 300 s |

  Měření (`node bot.js '{"rm":1,"lvl":"…","n":200,"maxT":3000}'`, délka letu v s, medián a p25–p75): avg **47,5** (26–67; dřív 61), good **104** (82–131; dřív 162),
  pro **215** (168–277; dřív 329). Skóre medián 28 285 / 73 937 / 188 976. Cíl majitele: 45 s / 2 min / 3–3,5 min (good vyšel o něco kratší). Skuteční hráči neověřeni.
  Průletnost při nové hustotě: viz příkaz v K82 (strop hustoty `dMx` se nezměnil, začíná dřív = při nižší rychlosti).
- **Mety týdne**: prahy 45 s, 105 s, 210 s letu = `[[26550,300],[74550,1000],[193200,3000]]` (dřív 60 / 150 / 300 s). Server přepíše jen staré výchozí hodnoty.
- **Server**: `nr8_server.sql` (blok K82/K84 upravený) a malý soubor pro majitele `nr10_rudy_mesic_v3.sql` (3 řádky; pustit těsně před nahráním hry).
  Rozehraný týden začíná pro všechny od nuly (`rm_od_3` = začátek týdne nasazení), nic se nemaže.
- **Pytel navíc**: po upuštění pytle (první náraz) už se dárky nenásobí – `k4Earn`: `gadFx("bag2") && GG.bag2 > 0`. Dřív se dál násobilo vše nasbírané po nárazu.
  Popis v obchodě: „… upustíš pytel s dárky i s dvojnásobkem a letíš dál“. `test4.js` 4h.
- **Hudba**: v Rudém měsíci prolnutí mezi skladbami 1 s (jinde dál `XCH` 3 s).
- **Blikání krajiny v Rudém měsíci (hlášeno majitelem) – NENALEZENO**: 8 minut letu snímek po snímku (krok 1/60 s i skutečný čas, se soupeři i bez, 844×390)
  neukázalo jediný skok obrazu kromě záblesků vlny blesků. Co je vidět a může tak působit: v lese se po 10 s střídá Les → Vesnice → Vánice (mlha ztlumí hory a měsíc
  během 3 s) a hned potom přijíždí město. Čeká se na záznam obrazovky od majitele.
- **Kontroly**: `test21.js`, `test4.js`, `test12.js`, `test16.js`, `test60.js`, `test32.js` (klid na hranici v Rudém měsíci: mez 4,8 s, viz komentář), `test33.js`, serverové `spust.sh`.
- **Okno „Co je nového“ 1.1.1** (`NOVE.v`): Rudý měsíc přituhuje rychleji a tabulka týdne od nuly, mety blíž, pytel, drobnosti + jedna řádka z 1.1. Ukáže se znovu všem.

## K89: hra rozdělená na části a náhledy (26. 12. noc)
- **Upravuje se `test/zdroj/`** (42 částí: hlavička, 6 kusů stylů, skript podle témat), nikdy přímo `test/hra.html`. Po úpravě `node test/nastroje/slozit.js` (zkontroluje
  syntaxi a složí hru; chyba řekne část a řádek), `--kontrola` = sedí hra s částmi?, `--kde 15686` = řádek z prohlížeče → část. Části jsou kusy jednoho skriptu se společnými
  proměnnými, ne moduly; pořadí určuje číslo v názvu. Po rozdělení je `hra.html` bajt po bajtu stejná jako předtím (vydání 1.1.1).
- `vydani.js` odmítne vydat hru, která neodpovídá částem.
- **Náhledy**: `node test/nastroje/nahled.js jméno [--hra=jiná/hra.html]` → `test/nahled-jméno.html` + seznam `test/nahledy.html`; scénář v `nastroje/nahledy/jméno.js`
  (`nazev`, `popis`, `start(T)` = rovnou správná obrazovka). Vlastní úložiště, bez přihlášení a bez serveru; do ostré hry se nevydává. `--smaz jméno` po rozhodnutí.
  Rozdělaná věc = vlastní pracovní strom, do hlavní větve jde jen náhled z ní (`--hra=`).
- **Zjištěno pro další úpravy (nestavěno)**: mezera v dárcích u ledové brány v Rudém měsíci = `mgRow` začíná `if (K21.fly) return;` (K47, kvůli srovnatelnosti výsledků).
  Krátké cutscény = `csShort`: od roku 2 vždy zkrácená verze (konec kapitoly 2,1 s místo 6–7 s, ve finále Krampus nesvázaný `K.tied = 0`).

## K90: malý update 1.1.2, část beze změny vzhledu (27. 12., viz verze 1.1.3)
- **Dárky skrz ledovou bránu i v Rudém měsíci** (`mgRow` bez výjimky; skóre je jen z času, trať stejná). `test47.js` 5.
- **Cutscény**: `csShort` = scéna už v tomto roce viděná. Poprvé v každém roce celá (finále 7,2 s + útěk 7,5 s i od roku 2), podruhé se přeskočí (`csRep`). `testcs.js` 2d–2f, 4c, 4d.
  Přechody krajin od roku 2 dál scénu nemají (let se nepřerušuje); vlastní scény po letech patří do 1.2.
- **Medaile**: pořadí při otevření = k vyzvednutí, rozdělané, hotové (`bdgOpen`).
- **Odměna za let** `GB.let` = 5 + 1 za každé 2 s, nejvýš 60, od 5 s letu; je v dárcích z letu, vejde se do stropu serveru (`pen_let_s`, `pen_let_k`), SQL není potřeba.
- **Odemykání** (`ODK`): Mise 5 letů, Postavy za Vesnicí / 12, Rudý měsíc za Vánicí / 20, Náskok a Štít za Předměstím / 28, Gadgety za Centrem / 40 (dřív 3, 8, 15, 20, 30 a o úsek dřív).
  Kdo už má odemčeno, o nic nepřijde. Kontroly: `test63.js`, `test4.js` 2 a 6, `test21.js` A25–A27 a C2, `test45.js`, `test7.js`.
- **Pytel navíc**: kratší text karty. Všechny nápady majitele: `podklady/studio/NAPADY.md`. Náhledy roků 6 a 7 jsou z větve `roky67` (sloučení bez konfliktu), ve hře nejsou.

## K92-rakety: pevné barvy pohonů, Dračí křídla, Lodní dělo (27. 12., viz verze 1.1.3)
- **Proč**: pohony se barvily podle postavy (`k17Tone(L)`: Rytíř = vše světle modré) a vypadaly všechny stejně. Nově má barvu pohon, ne postava; barvu si hráč kupuje a kombinuje s kteroukoli postavou.
- **Data** (`06-js-kosmetika-data.js`, blok K92): `PB` = barvy (tvar jako `TONE`), `PBN` = název, kolečko, cena, `K92.B` = pohon → [výchozí barva, barvy ke koupi] (u každého typu jiný výběr, 2 až 5),
  `K92.SET` = sety (draci → rytir, delo → pirat). Barva = varianta pohonu: `SHOP.rocket[..][4]` = `[id, název, cena, kolečko, –, skrytá, 1 = ke koupi]`, výběr `sel.v["rocket:jet"]`,
  vlastnictví `v:rocket:jet:ledova`, ve vzhledu pro server `pv`. Výchozí id je `zakl`, u základní rakety z dřívějška `grey` (dřív „Podle postavy“, teď „Červená“).
  Starší celobarevné rakety (`red` … `rainbow`) se neprodávají, kdo je má, vidí je mezi kolečky dál (názvy „Celá červená“ …).
- **Kresba** (`24-js-kresba-pohony.js`): `k92Tone(L)` místo `k17Tone(L)` v `k17Pack`, u základní rakety a u jisker z plamene (`K17.fp`, `K17.pa` = `k92Pal`). Neznámá barva nebo barva jiného pohonu = výchozí.
  Placené stopy (konfety, hvězdičky …) se dál ladí podle postavy (věta „Barvy ladí s postavou“ zůstala jen u stop).
- **Nové pohony** `K59.pk.draci`, `K59.pk.delo` (epické, 24 000): pohyb jen z času `flame` a z `u = k17U(o)` (1 táhne, 0 klesá), bez přechodů barev. Křídla při tahu mávají (`sin(flame·30)`), při klesání plachtí;
  dělo střílí v rytmu `(flame·5) % 1` (záblesk, kouř, zpětný ráz), bez tahu z něj stoupá dým. Kreslí je i `figFast` (méně efektů: 4 uložené fáze, křídla se v nich liší).
  Za letu `k17Fx`: kouř děla a u celého setu jiskry v barvě setu (jen bez „méně efektů“, vlastní náhoda `K17.cs`).
- **Oživené pohony**: Křídla s tryskou se při tahu sklopí dozadu a při klesání roztáhnou; Vrtulový batoh točí při klesání pomalu, při tahu rychle s kotoučem.
- **Obchod** (`23-js-obchod.js`, starý obchod i Šatna): `k92Vs` kolečka, `k92Sw` řada (nekoupená má zámek), `k92Buy` nákup, `k92SetTag` štítek „Set: Rytíř“ / „Set: Dračí křídla“.
  Klepnutí barvu ukáže v náhledu; koupená se nasadí, nekoupenou koupí velké tlačítko „Koupit barvu“ (jen k pohonu, který hráč má; u nekoupeného pohonu tlačítko kupuje pohon).
- **Server**: ceník `nr_pen_cenik` + `kos` rocket:draci, rocket:delo a oddíl `barvy` (33 barev), `nr_pen_kup` druh `barva` (jen z ceníku, jen k pohonu ve sbírce, mimo kolekci a nabídku dne),
  `nr_pen_json` hlásí `kv: 2`. Soubor `server/nr11_update_1_1_2.sql` (jen ty tři funkce, opakovatelný). Hra se starým serverem (`kv` chybí): nové pohony a barvy mají „Brzy“ (`k92Srv`), nic neúčtuje.
  Odmítnutý nákup barvy vrátí dárky i barvu nasazenou předtím (`K92.prev`).
- **Stávající hráči**: všichni mají výchozí barvu pohonu (u červeného Santy beze změny); dřív koupené `v:rocket:rk:*` zůstávají i nasazené. Dosavadní „laděná“ barva se nedaruje: nebyla koupená,
  u většiny postav by šlo o barvu, která se neprodává, a ledovou nebo zlatou jde u všech pohonů K17 dokoupit za 1 000 až 2 000.
- **Oprava po cestě**: pohon bez plamene s jiskrami (`trail()`) nespotřeboval náhodu hry, takže s Vrtulovým batohem byla trať jiná než s raketou. Teď ji spotřebuje vždy stejně.
- **Kontroly**: `test92-rakety.js` 40 (data, kresba nezávislá na postavě, pohyb, sety, obchod, nákup, starší barvy, vzhled, starý a nový server), `test17.js` 46 (6b, 6e, 6f přepsané na nové chování),
  `test59.js` 10, `test29.js` 36 (ceník hra = SQL včetně barev), `test75.js` (opravené prahy po K90; kontrola „Chybí se vejde“ kolísá i na hře před K92), serverové `penize.test.sql` + 9 kontrol „barva“.
  Obrázky: `k92shot.js`, `k92obchod.js`, `k92let.js`.
- **Slabé a neověřené**: na skutečném telefonu nezkoušeno (jen Chrome v rozměrech telefonu); výkon neměřen (`perf.js`), kresba křídel jsou 2 plochy a 2 čáry navíc. Karta hráče, žebříček a zapíchnutí soupeři
  kreslí jen hlavu nebo postavu bez pohonu, cizí pohon tedy není nikde vidět. Hra spuštěná ve starší verzi nový pohon nezná a přepne hráče na základní raketu. Balónky, Prskavka a Motýlí křídla (zásoba) barvy nemají.
  Jiskry setu a kouř děla se s „méně efektů“ nekreslí. Ceny barev a výběr barev u typů jsou návrh.

## K80: rok 6 Perníkový svět, rok 7 Hvězdná cesta (26. 12. na větvi `roky67`; 27. 12. schváleno a přeneseno do částí, viz K92-roky)
- **Mechanismus** stejný jako roky 2–5: `rokPal(n)` zapne `R6` / `R7`, barvy = `ROKPAL[6]` / `ROKPAL[7]`, dopočítané z noční sady při prvním použití (`r6Mk`, `r7Mk`;
  seznam výrobců sad `ROKMK`). Herní vrstva, trať, zásahy, skóre a sníh na zemi beze změny (`trat.js` `ROKY='[0,2,5,6,7,8,-1]' LETU=3` shodné s verzí před K80).
- **Rok 6 „Perníkový svět“**: modré kulisy do tlumené perníkové hnědé, světlé modré do krémové polevy (`r6Col`; hotové pruhy a blízké kulisy stejnou cestou jako rok 3,
  `r3Ctx`), teplá švestková obloha, čepice hor = poleva, poleva stékající z hřebenů kopců (`r6Ice`, součást předkresleného pruhu), na hřebenech cukroví místo smrčků
  (`r6Far`: perníkový stromeček, želé bonbon, lízátko), měsíc jako máslová sušenka (`MOONC.p`), nad mraky cukrová vata, na pólu kostky cukru a čokoládové moře,
  ve městě čokoládová silnice, kouř z komínů teplý. Za snímek nic navíc.
- **Rok 7 „Hvězdná cesta“**: skoro černá obloha, všechny hvězdy (`star 1.5`), Mléčná dráha a asi 800 drobných hvězd v jednom pomocném plátně (`r7Sky`, kreslí se jen do
  uložené oblohy v `bgSkyPaint`, za letu se tedy nekreslí vůbec), místo měsíce planeta s prstencem (`r7Planet`, jeden předkreslený obrázek), kulisy tmavé modrofialové
  (`r7Col`), bez pruhů mraků, jednou za 7,3 s krátká padající hvězda (`r7Shoot`, jeden trojúhelník, jen z času `flame`, žádná náhoda).
  Úsporný režim: jednobarevná obloha, stojící hvězdy jako jeden obrázek (`st7`), planeta, bez Mléčné dráhy a bez padající hvězdy.
- **Rok 8 a další** střídají vzhledy roků 2–7 dokola (`rokVz`: 8 = Soumrak, 9 = Svítání, 10 = Bouře, 11 = Cesta zpět, 12 = Perníkový svět, 13 = Hvězdná cesta, 14 = Soumrak…).
  Jen vzhled (a zvuk bouře u vzhledu 4): blesky roku 4 (`k43On`) zůstávají jen v roce 4. Pozor: vzhled Bouře žene vločky rychleji, ty berou náhodu, takže v roce 10, 16…
  vyjde při pevném semínku jiná trať než před K80 (pravidla trati stejná; ostatní roky shodné).
- **Rudý měsíc beze změny**: `kolN` vrací pro kolo 2 a pro kola 6+ noc (kola 3–5 jako dřív), `rokLook` bere v Rudém měsíci `kolN`.
- **Mapa roků**: karty roku 6 a 7 mají jméno (`YRN`) a malou kresbu krajiny přímo v `hra.html` (`YRS`, SVG v `background-image`, žádný nový soubor); rok 8+ ukazuje
  náhled vzhledu, který střídá (`rok-2.jpg` … `rok-5.jpg`, kresby 6 a 7). `rok-0.jpg` už mapa nepoužívá (soubor zůstává). Dlouhé jméno na kartě se zalomí (`.mpy>em`).
  Až bude chtít majitel fotku ze hry místo kresby: `node nahledy.js '[[6,0,62],[7,0,62]]'`, zvednout `YRV` na 7 a nové `rok-6.jpg`, `rok-7.jpg` přidat i do ostré hry.
- **Nástroje**: `rok67shot.js` (4 kapitoly za letu 1280×720, les 844×390, úsporný režim, mapa; výstup `/home/claude/out/roky67/`), `rokshot.js` umí oba roky (`"yr":6`).
  Háček `__t.rok()` vrací navíc `R6`, `R7`, `vz` (= `rokVz`), `kol` (= `kolN`).
- **Upravené kontroly** (K80 je oprávněně mění): `test42.js` (rok 7 už není noční: nově rok 6 → 6, 7 → 7, 8 → 2, 9 → 3, 13 → 7, 14 → 2 a vzhled kol Rudého měsíce
  0,0,3,4,5,0,0,0,0; 27 OK), `test48.js` (roky 6 a 7 mají vlastní sadu a přepínače `R6` / `R7`; 16 OK), `test50.js` bod 13 (karty roku 6 a 7 mají kresbu, ne `rok-0.jpg`; 64 OK).
- **Měření** (`perf.js '{"yrs":[1,2,5,6,7],"secs":30}'`, medián celého snímku v ms, všechny kapitoly): rok 1 2,6 · rok 2 2,4 · rok 5 3,1 · rok 6 2,2 · rok 7 2,0.

## K92-roky: vzhled roků 6 a 7 ve hře, překážky podle roku, konec po 7. roce (27. 12., větev `k92-roky`)
- **Vzhled roků 6 a 7 (K80) je ve hře.** Větev `roky67` měnila ještě nerozdělenou `hra.html`; tři-cestné sloučení (`git merge-file`) šlo bez konfliktu a jeho rozdíl je
  rozepsaný do částí (`01-css-f`, `04-js-vykon`, `13-js-mapa`, `31-js-svet-vzhled-roku`, `32-js-svet-kresleni`, `36-js-testovaci-rozhrani`). Složená hra byla po přenosu
  bajt po bajtu stejná jako sloučený soubor. Z větve převzato `rok67shot.js`, úpravy `test42/48/50` a oddíl K80 výše.
- **Překážky podle roku** (`33-js-kresba-prekazky.js`, blok K92). Mění se jen kresba: každá překážka a střela si pamatuje vzhled území (`o.lk`, `b.lk` = `akLkOf(x)`, dřív jen
  visící překážky). Předkreslené obrázky se kreslí přes `akV(lk, …)`: plátno obrázku převádí každou výplň a tah funkcí `akMap(lk, barva)` (pravidla `AKR[lk]` nad odstínem,
  sytostí a světlostí; výsledky se pamatují). Trámy se kreslí přímo, proto `akSw(lk, …)` na chvíli vymění sadu `AK` za přepočítanou a vrátí ji. Klíč obrázku nese vzhled
  (`akVK` = `v6` apod.), v roce 1 a v noci jsou klíče i kresba beze změny. Zásoba `AKS` má dál strop 420 obrázků (pak se celá zahodí) a maže se při změně měřítka.
  - Roky 2 až 5 = posun barev: ledově modré a cihlové odstíny. Soumrak led do levandulové, Svítání do tyrkysové (růžový led proti růžovému nebi zanikal), Bouře do ocelově
    šedé, Cesta zpět do mátové. Žlutá výstraha, bílá, červená dárků a tvrdý stín se nemění; fialové bouřkové sloupy a věže z K43 / K64 zůstávají.
  - Rok 6 cukroví: rampouchy z polevy na perníkové římse s bonbony, perníkové komíny, sloup cukrové vaty místo bouřkového mraku, perníkový trám s bílou polevou (les),
    tabulka čokolády v červeném obalu (město), větrový bonbon místo sněhové koule, čokoládová kulička místo ledové, perníkový ptáček místo holuba (`akCandy6`, `akBird6`).
  - Rok 7 krystaly: hranaté krystaly ve všech krajinách s hvězdným prachem na římse, broušený krystal místo cukrové hole, meteor místo sněhové koule (`akMeteor7`),
    blesky a žluté díly do ledově azurové, cihly do fialovomodré.
  - **Zásahy, trať a obtížnost beze změny**: `ROKY='[0,2,3,4,5,6,7,-1]' LETU=3 node trat.js` před a po = shodný otisk (24 letů, 1765 překážek).
  - **Rudý měsíc**: překážky berou vzhled území kola (`kolN`), tedy kola 3 až 5 mají posun barev svého roku, kola 2 a 6+ zůstávají noční jako kulisy (K80 nechalo
    kola 6+ noční schválně). Perníkové ani krystalové překážky se v Rudém měsíci neobjeví.
  - Nedotčeno: ledová brána (`mgDraw`), řetězy, blesky z nebe, dárky, bonusy, výstražný trojúhelník. Jiný pohyb překážek patří do 1.2.
- **Konec po 7. roce** (`14-js-roky.js` `YMAX`, `yFin`, `yLast`, `yFinPick`, `yFinLoad`; `16-js-prechod-krajin.js` `yHomeEnd`, `yFinCard`).
  - První dolet domů v roce 7: finále jako obvykle, útěk Krampuse se nehraje (`C3.next` vypnuté, stav `ynew` nenastane), `yr` se zvedne na 8 = „dohráno“ a přes obrazovku
    po letu přijde karta „Dohnal jsi Krampuse / Pokračování brzy…“ s tlačítkem Vybrat rok (menu + mapa). Rok 8 se nikdy neletí.
  - Dohraný hráč (`yr > 7`, tedy i ten, kdo už byl v roce 8 a dál) hraje vždy „starší rok“: `yP()` = vybraný rok 2 až 7 (všechny záchytné body odemčené) nebo rok 1.
    Výběr se pamatuje v `xm-santa-yfs` (výchozí 7). `yr`, `ybest`, skóre postupu a medaile se nemění, nic se nepřevádí.
  - Mapa: nejvýš 7 roků (řada končí rokem 7, karta roku 8 zmizela). Po dohrání je vidět všech 7 karet naráz, místo šipek štítek „Pokračování brzy“; klepnutí na kartu roku
    rovnou vybere, co poletí Hrát (od začátku roku; tlačítko Hrát ukazuje „Rok N · 1/8“), mapa zůstane otevřená kvůli startu ze záchytného bodu.
  - Odměny za opakované dokončení roku beze změny: každý dolet domů v roce dává domov 1 000 + rok 1 500 (`PENC`), i opakovaně a i ve starším roce.
  - Server beze změny: starší rok má na serveru všechno odemčené (`nr_start_ok`), hra posílá rok letu nejvýš 7, dohraný rok 7 = `nr_skore(7, 480)`. SQL není potřeba.
- **Kontroly**: `test92roky.js` (A barvy, klíče, zásoba, tvary; B dolet v roce 7, karta, mapa, výběr roku, nové načtení, opakovaný dolet; C hráč v roce 12 a v roce 6;
  D rozložení 844×390, 667×375, 390×844). Obrázky: `k92roky-shot.js` (archy roků, galerie překážek), `k92konec.js` (karta, mapa, menu, Rudý měsíc).
- **Slabé a neověřené**: hráč, který už byl v roce 8+, kartu „Pokračování brzy“ sám neuvidí (jen štítek v mapě). Scény se dál počítají podle `yr` (`csYr`), takže dohraný
  hráč vidí celé finále každého staršího roku jednou a pak zkrácené. Jména `Rok 8+` v žebříčku u hráčů, kteří tam už byli, zůstávají. Perníkový trám a komín proti
  hnědým kulisám roku 6 drží bílá poleva a tvrdý stín, kontrast je nižší než u roku 1. Výkon (`perf.js '{"yrs":[1,6,7],"secs":20}'`, medián snímku na vytíženém stroji): rok 1 3,2 ms · rok 6 3,0 · rok 7 2,3; jen jedno měření.
  `test19.js` E6 (zámek Rudého měsíce) padá už na hlavní větvi od K90, s K92 nesouvisí.

## K92-ucet: hra bez účtu jako výchozí cesta, převod postupu hosta do účtu (27. 12., viz verze 1.1.3)

**Co a proč.** Nový hráč dřív viděl formulář (přezdívka a dvakrát heslo) dřív, než si zahrál. Teď první obrazovka (`test/index.html`)
ukáže jen logo, velké žluté HRÁT a malé „Mám účet“ (schválená varianta A). HRÁT pustí hru hned jako hosta. Účet hra nabídne až ve
chvíli, kdy hráče baví, a když si ho založí, o nic nepřijde.

**První obrazovka (`index.html`, sekce `#uvod`, třída plochy `uv`).**
- Nepřihlášený vidí HRÁT + „Mám účet“. „Mám účet“ = dřívější formulář na záložce Přihlásit se (jde přepnout na Nový hráč), vlevo dole „‹ Zpět“.
  Malé tlačítko „Hrát bez účtu“ zmizelo (nahradilo ho HRÁT a Zpět).
- Přihlášený vidí dál „Hraješ jako … / Pokračovat“.
- Výjimka: kde naposledy hrál hráč s účtem (klíč `gy-posl-test` / `gy-posl-vr` = `ucet`, zapisuje `go()`; u starších zařízení značka
  `gy-byl` bez postupu hosta), začíná stránka na formuláři Přihlásit. Jinak by odhlášený hráč klepl na HRÁT a hrál jako host od nuly.
- Host, který už hrál, vidí taky HRÁT. Rovnou do hry (bez mezistránky) ho stránka nepouští: jedno klepnutí navíc, ale zůstane mu
  „Mám účet“, „Přidat na plochu“, cedulka otočení a odkaz „Úvodní stránka“ ze hry by jinak skákal hned zpátky.
- Adresa: `?ucet=novy` (ze hry: záložka Nový hráč, Zpět = „Zpět do hry“, po založení účtu rovnou do hry), `?ucet=mam` (formulář Přihlásit).

**Nabídka účtu ve hře (`UCN` v `17-js-server.js`, volá `featMenu`).** Jen host, jen v menu, jen s připojením, nikdy přes jiné okno:
po 8. letu nebo po dokončení Lesa okno „Ulož si postup. S účtem o něj nepřijdeš a dostaneš se do žebříčku.“ s „Založit účet“ a
„Teď ne“. Znovu nejdřív za 15 letů, nejvýš třikrát (`xm:<SID>:ucn = {n, fl}`). Trvale: Nastavení hosta má tři tlačítka vedle sebe
(Úvodní stránka, Přihlásit se, Založit účet; třída `.nsu`). Sady kontrol okno nevidí (`navigator.webdriver`), zapne ho klíč `ucet-ukaz`.

**Převod postupu (to hlavní).** Kde co je: postup v zařízení `xm:<SID>:…` (host `T-host` / `V-host`, účet `T-<id>` / `V-<id>`). U účtu
ale dárky, koupené kusy, gadgety a vylepšení drží server (peněženka `nr_penize`, PEN.apply je do hry přepisuje) a start letu odjinud
než od začátku server povolí jen podle letů, které viděl (`nr_start_ok`). Proto má převod dvě části:
1. **Stránka** (`prevezmi()` v index.html) po založení účtu (jen záložka Nový hráč, jen když host v zařízení už letěl a účet tu nic
   nemá) přepíše klíče hosta pod nový účet (bez `pen`, `penq`, `poh`, `ucn`), u hosta je smaže a nechá značku `gy-prevod = {sid, t}`.
   Rozhodnutí: postup hosta v zařízení NEZŮSTÁVÁ. Další host tak začíná od nuly a nehraje s cizím postupem; nic se neztrácí, postup je
   celý pod účtem. Když se úložiště zaplní, nepřepíše se nic a host má všechno dál.
2. **Hra** (`prevod()` v N8) při prvním spojení se serverem, dřív než načte peněženku, jednou zavolá `nr_ucet_prevod(p)`. `p` = co měl
   host (dárky, kusy, gadgety, vylepšení, věci na let, úroveň, vyzvednuté medaile, denní dárek, odemčené úseky, počítadla). Uloží si
   ho do značky, takže se neztratí, ani když server odpoví až jindy. Hráč dostane jednu větu (`TXP`).
- **Server** (`nr_ucet_prevod`, tabulka `nr_prevod`, nastavení `nr_cfg.prevod`): jen jednou na účet, jen do čerstvého účtu (nejvýš
  168 h po založení). Hře nevěří víc, než je možné: jmění (dárky + ceny věcí podle ceníku) nejvýš 1 000 + 18 × sekundy ve vzduchu
  a nejvýš 60 000; počítadla pro medaile se stropy jako lety bez připojení (jdou do `nr_stat.off`, do žebříčků nic); postup jen
  v 1. roce (nejdál začátek 2. roku). Vyzvednuté medaile, zaplacenou úroveň a dnešní denní dárek zapíše jako vyplacené, aby je neplatil
  podruhé. `nr_start_ok` nově uzná převzatý úsek, takže další lety jdou do žebříčku.
- **Starý server** (hra nahraná dřív než SQL): rok, pasáže, medaile, mise, statistiky a nastavení má hráč hned (jsou v zařízení a jdou
  do zálohy postupu). Dárky, koupené věci a vylepšení přepíše prázdná peněženka serveru; hráč uvidí „Postup máš v účtu. Dárky a
  koupené věci se zatím nepřenesly.“ Značka je drží a hra to zkouší při každém spuštění 7 dní; po nahrání SQL se vrátí (ověřeno
  v n8e2e). Lety z odemčených úseků do té doby server nepočítá do žebříčku („úsek není odemčený“).
- Zkušební verze po spuštění ostré hry na server nesahá (S.ven): převod je tam jen přepsání klíčů v zařízení a nic se neztrácí.

**SQL.** `test/server/nr11_update_1_1_2.sql` (výtah z `nr8_server.sql`, vyrábí `test/server/test/nr11-vyrob.py`, `spust.sh` hlídá shodu):
tabulka `nr_prevod`, nastavení `prevod`, funkce `nr_ucet_prevod`, upravené `nr_start_ok` a `nr_postup_smaz`. Nic nemaže, jde pustit znovu.
Vypnutí: `update public.nr_cfg set v = v || '{"zap":false}' where k = 'prevod';`

**Kontroly.** `prihlaseni.js` (přepsaná na nové chování: první obrazovka ve třech velikostech, Mám účet, Zpět, vracející se host,
odhlášený hráč, převod klíčů, převod nejde dvakrát, přihlášení do starého účtu nic nepřevezme), `test92ucet.js` (okno ve hře a
Nastavení), `server/test/prevod.test.sql` (poctivý host, podvodník, starý účet, dvakrát, rozbitá data, vypnutí, anon),
`server/test/n8e2e.js` (hra × místní server: po převodu stejný rok, dárky, věci; nejde dvakrát; starý server a návrat po nahrání SQL).
`vydani.test.js`, `offline.test.js` a `test49.js` upravené na novou první obrazovku.

Výsledky 27. 12.: prihlaseni.js 226 OK, test92ucet.js 33 OK, spust.sh VŠE OK (z toho prevod.test.sql 25, n8e2e.js 50), vydani.js --do + vydani.test.js
49 OK (nad kopií repozitáře s vydáním z této větve; proti kořeni větve hlásí „kořen neodpovídá test/“, dokud se nevydá), offline.test.js 47 OK,
test49.js 52 OK, test.js 58 OK, click.js, ui.js 93 OK, test50.js VŠE OK, test7.js 150 OK, test73.js 10 OK. Plné kontroly neběžely.

**Slabé nebo neověřené.**
- Okno „Ulož si postup“ zakryje menu tmavým podkladem. Čeká na okna, která zná (seznam tříd v `UCN.check`), ale hlášku nebo animaci
  bez vlastního okna (třeba nová medaile v menu) může překrýt.
- Proti skutečnému Supabase nic neběželo (jen místní PostgreSQL a podvržená knihovna). Zvlášť neověřené: že `signUp` → `register_player`
  → přechod do hry proběhne na pomalé síti dřív, než hráč stránku zavře (když ji zavře po založení účtu a před přepsáním klíčů, postup
  zůstane hostovi a do účtu se už sám nepřevezme).
- Host, který jako host došel do 2. roku a dál: server mu uzná jen začátek 2. roku. Ve hře má svůj rok dál, ale lety z vyšších roků
  server do žebříčku nepočítá, dokud je neproletí s účtem.
- Sourozenci na jednom zařízení: založí-li si účet někdo jiný, než kdo hrál jako host, vezme si hostův postup s sebou (formulář to
  říká větou „Postup z tohoto zařízení si vezmeš s sebou“). Volba „začít s čistým účtem“ není.
- Strop jmění 60 000 a 7 dní jsou odhad; jdou změnit v `nr_cfg` bez nahrávání hry.
- Písmo Baloo 2 se v kontrolách nenačte (bez sítě), snímky jsou v náhradním písmu.

## K92-postavy: šest starších postav v novém vzhledu (27. 12.)
- **Co a proč:** Kostlivec `skel`, Mimozemšťan `alien`, Perníček `pern`, Sob `deer`, Shiba `shiba` a Kapybara `capy` měly jako poslední starou kresbu
  („kuličky“). Majitel je chtěl ve stejném stylu jako K17 kolo 2 a K59. Mění se JEN kresba: id, ceny, `old: 1` (neprodávají se, vidí je jen vlastníci), `tone` a `pal`
  zůstaly, server se neměnil. Tím je oddíl K17 („starší kusy mají dál starou kresbu“) překonaný.
- **Jak:** kresby v letu jsou v `K59.ch` (blok „K92“ za Kuřátkem), hlavy zepředu v `K59.hd`, barvy dlaždic v `K17AB` a zápis do `K17C2` v `25-js-kresba-postavy.js`
  (schválně ne v `K59.ab` a `K59.IT`: nejsou to kusy K59 a nabídka se nemění). Stejné díly jako K59 (`h.body`, `h.legs`, `h.arm`, `h.backArm`, `h.eye`), žádné přechody ani stíny.
  - Kostlivec: lebka s velkými důlky a svítícími zornicemi, čelist při pádu spadne, tmavý trup s žebry a pánví, ledová šála.
  - Mimozemšťan: velká hlava, šikmé oči (při pádu kulaté), tykadla s kuličkou, stříbrný skafandr s tyrkysovým světlem.
  - Perníček (starší): tmavší perník namočený v čokoládě (čepička s kapkami a sypáním, ruce, nohy), cukrové knoflíky. Nový Perníček `pernik2` je světlý s bílou polevou a mašlí.
  - Sob (starší): tmavší srst, černý čenich, krátké světlé parůžky, skvrnky, pruhovaná šála s rolničkou. Sob Rudolf `sob2` má červený nos, velké tmavé paroží a postroj.
  - Shiba: světlá maska, tečky nad očima, stočený ocas, bílé tlapky, červený puntíkovaný šátek, za letu vyplazený jazyk.
  - Kapybara: hranatá hlava, klidně přivřené oko (při pádu se otevře), mandarinka na hlavě.
- Stará kresba v `figure()` (`26-js-kresba-postavy-2.js`, asi 650 řádků a pomocné tvary `Lg`, `B`, `A`, `H`, `E`, `belt`) je smazaná. Neznámé id postavy se kreslí jako Santa
  (dřív spadlo do větve Mimozemšťana).
- Rudý měsíc, soupeři zapíchnutí hlavou (`K85SK`): všech šest vlastní nohy i poznávací věc mělo už z K85, jen barvy nohou jsou srovnané s novou kresbou.
- Obrys (měření jako `test59.js`): krytí kruhu zásahu 98–100 %, výška 69–78 (Kostlivec 69/70, Perníček 71/72, Sob 76/77, Shiba 76/77, Mimozemšťan a Kapybara 77/78).
- **Kontroly:** `test59.js` 13 (nové 10–12: obrys, vlastní hlavy, ceny a „starší kus“ beze změny), `test17.js`, `test58.js`, `click.js`, `ui.js` bez chyb.
  `test.js` hlásí „2.1: řetězy přilétají“ i na stavu před změnou. `test21.js` 214 z 214 (první běh při zátěži stroje 213: I10 čas kreslení soupeřů 0,55 ms, opakování prošlo).
- **Slabé a neověřené:** v obchodě jsou vedle sebe dva kusy se jménem „Perníček“ (starší `pern` a nový `pernik2`), jméno jsem neměnil. Saně a scény jsem neprohlížel
  obrázkem (kreslí je stejná `figure()` jako u ostatních chibi postav). Obrázky: `/home/claude/out/k92/postavy/`.

## K92-menu: stav konta pod jménem, jedna medaile za rok, výzvy (27. 12., viz verze 1.1.3)
Zadání majitele k 1.1.2. Dvě části; obrázky v `/home/claude/out/k92/menu/`, snímky dělá `k92menu-shot.js`.

### 1. Menu: dárky vlevo pod jménem (varianta B)
- Majitel nejdřív schválil variantu A (dárky v pravém panelu), večer ji změnil na **B**: malá lišta `#mnBk` (pytel + počet, uvnitř dál `#sackN`)
  vlevo pod panelem se jménem (`mnBkH`, `19-js-menu.js`). Ukáže se, jakmile je odemčený Obchod (`mnVidi("obchod")`); menu pak má třídu `bk`.
- Pravý panel: pohár s pořadím, **medaile jen ikona** (počet `x/60` je v hlavičce okna Medaile; tečka „k vyzvednutí“ zůstala), ozubené kolo.
  Tlačítko medaile má širší výplň, aby klepací plocha na telefonu zůstala přes 44 px. `mnFit` je pojistka pro dlouhé pořadí.
- Tlačítko medailí se ukáže po první dokončené pasáži jako dřív (`MNP.med`: `pasU >= 1`); bez toho by po zrušení medailí za pasáže přišlo až s první medailí.
- Dlaždice Obchod: jen nápis „Obchod“ (jako Mise a Mapa), štítky nad ní zůstaly.
- Levá strana kvůli liště (`.mn.bk` v `01-css-f.html`): karta Nabídka dne je o 60 px níž a má nižší obrázek (124 místo 168 px), otázky
  v menu („Baví tě to?“, hra na plochu, `.oh-q`) jsou o 46 px níž. Bubliny odemykání (`odBub`) se počítají od cílového prvku a lišty se netýkají;
  bublina Obchodu dál ukazuje na dlaždici `#shopO`.
- **Let dárků**: `flyTo` míří na `#mnBk`, a kde není (obrazovka po letu), na `#shopO`. Platí pro denní dárek na kartě v menu i v okně
  (`k7DailyOpen`, nad oknem). Okno Medaile má dál vlastní počitadlo v hlavičce. Odměny ze serveru (vánoční dárek, odměna za chybu, výsledky
  týdne) nikdy neletěly, jen přepíšou číslo; nově s mezerami po tisících (`akN`).
- **Po letu** zůstal stav konta v tlačítku Obchod: horní panely tam nejsou a číslo patří k místu, kde se utrácí.
- Slabé: otázka „hra na plochu“ dál překrývá kartu Nabídka dne (bylo i dřív). Sedmimístné konto se vejde, lišta se jen prodlouží.

### 2. Medaile
- **Roky**: 7 medailí „Rok 1“ až „Rok 7“ (`MEDS`, `g: 1`). Drží **stará id** (`home` = rok 1, `yr1`…`yr5` = roky 2, 3, 4, 5 a 7), rok 6 je nový
  `yr6`. Díky tomu není co převádět: co server vyplatil, je vyplacené, `MEDF` (Zombík `yr2`, zlatý Santa `yr4`, pohon `st4`) i `ACHMAP` platí dál.
- **Konce pasáží roku 1** (`p1`–`p3`) zrušené. Kdo je měl splněné a nevyzvednuté, dostane je při prvním menu vyplacené (`medConv`, verze
  uložení `M12.v = 3`, hláška „Za dřívější medaile ti přibylo…“); server je v ceníku nechává. Do počtu medailí se už nepočítají (`MEDK`).
- **Odměny roků**: 3 000, 5 000, 8 000, 12 000, 16 000, 20 000, 25 000 (dřív 1 000, 2 000, 4 000, 7 000, 12 000, nic, 20 000). Dokončení roku v letu dá
  2 500 (rok 1: 250 + 500 + 750 + 1 000, další roky domov 1 000 + rok 1 500; `PENC`), průměrný hráč vydělá letem 2 500 až 4 400 dárků za hodinu.
  Rok 1 se skoro nemění (dřív s konci pasáží 2 200, teď 3 000), takže začátek hry nezlevní. Proti dnešku přibude nejvýš 43 800 za roky
  (z toho 20 000 je nový rok 6) a 24 000 za výzvy; kdo má medaili za rok už vyzvednutou, rozdíl nedostane.
- **Výzvy** (`g: 2`, jeden stupeň, `S12.vz`, měří `v92Step` z `k7Upd`; čísla `V92N`): Nohy ze země (60 s bez dotyku země, 1 500), O vlásek
  (6 těsných průletů v jednom úseku, 2 000), Komín za komínem (8 komínů za sebou, 2 000), Rudá hlídka (2 minuty v Rudém měsíci, 2 500),
  Bez dárku (celá pasáž bez dárku, 3 000), Uklizeno (všechny dárky v úseku, 3 000), Holýma rukama (celá poslední pasáž domů bez gadgetu,
  Náskoku, Štítu a druhé šance, 4 000), Jedním dechem (rok 2+ jedním letem bez druhé šance, 6 000). Jen klasika, Rudá hlídka jen v Rudém měsíci.
  „Celá“ pasáž a úsek = od začátku, bez Náskoku. Rok 1 končí let po každé pasáži, proto je „Jedním dechem“ až od roku 2.
  Měření botem (`bot.js` s `"v92":1`, 40 letů, les): těsně v úseku nejvíc 5 / 5 / 6 (průměrný / dobrý / výborný), komíny za sebou 3 / 5 / 8, úsek má asi
  87 dárků a všechny sebral jen výborný ve 4 úsecích ze 78. Proto 6 a 8 místo navržených 10 a 5. Bot se země nedotýká vůbec, takže „Nohy ze
  země“ je pro něj totéž co přežít 60 s (průměrný to nedal, dobrý jen v části letů).
- **Okno**: 4 strany – roky (vždy 1 až 7), výzvy, řady 5 + 4. Uvnitř výzev a řad pořadí K90. Dlouhý popis jde na dva řádky (`k92Fit`, třída `l2`).
- **Server** (`nr8_server.sql`, malý `nr11_update_1_1_2.sql`, vyrábí ho `server/test/nr11-vyrob.py`): nový ceník, prahy `yr` = `[2,3,4,5,7,6]`,
  výzvy v `nr_med_ma`, peněženka hlásí `mv: 2`. Dvě výzvy server ověří z letů (Rudá hlídka, Jedním dechem kromě druhé šance), u šesti zná jen
  nutnou podmínku ze svých součtů (nejdelší let, nejvíc těsných průletů, komínů a dárků v letu, kam hráč doletěl) a zbytku věří: každá jednou,
  dohromady nejvýš 15 500 dárků na účet.
- **Nová hra se starým serverem** (`PEN.medV() < 2`): roky a výzvy se plní, ale nejdou vyzvednout; karta říká „Odměna po aktualizaci hry“, nic se
  nepřipíše ani neodešle. Po SQL se nabídnou samy. Stará hra s novým serverem dostane nové částky.
- **Kontroly**: `test12.js` (196, převod 1b), `test92.js` (28, výzvy háčky: splní se a nesplní omylem), `test29.js` (39, G = starý a nový server),
  `test50.js` (64, lišta v kontrole překryvů), dále `test.js`, `click.js`, `ui.js`, `test7.js`, `test21.js`, `test34.js`, `test45.js`, `test58.js`, `test63.js`, `test64.js`, `test69.js`, `test72.js`, `testpohar.js`, serverové `spust.sh` (K92 řádky v `penize.test.sql`).
- **Slabé a neověřené**: obtížnost výzev je odhad z bota, skuteční hráči neměřeni; nikdo je celé nezaletěl rukama. Šest výzev jde s upraveným
  prohlížečem vylákat (strop 15 500). „Bez dárku“ je s magnetem těžší, než vypadá. Doplatek rozdílu u už vyzvednutých roků se nedělá.

## K92: sloučení updatu 1.1.2 (27. 12. noc, zatím viz verze 1.1.3)
- Pět větví (rakety, roky, ucet, postavy, menu) sloučeno. **SQL je jedno**: `test/server/nr11_update_1_1_2.sql` (vyrábí `server/test/nr11-vyrob.py` z `nr8_server.sql`; dřívější tři malé
  soubory zrušené, protože každý přepisoval stejný ceník a na pořadí by záleželo). Ověřeno: server z vydání 1.1.1 + tento soubor = celý nový `nr8_server.sql` (funkce, práva, sloupce, nastavení).
- Převod hosta do účtu bere i koupené barvy pohonů (`cen.barvy`). Starší Perníček (`pern`) se jmenuje Čokoperník. Okno Co je nového 1.1.2.
- Plné kontroly 57 sad po sloučení: v pořádku po opravě 4 kontrol, které hlídaly staré chování (test16 5c, test34, test38, test92). Ostrá verze nanečisto (`--do=`): test, prihlaseni, test92ucet, test92, test29.
- Náhledy: `nahledy.html` (menu a medaile, pohony, roky 6 a 7, konec roku 7).

## K93: tajný rok 8, usmíření s Krampusem, těžší roky 4–7 (27. 12., viz verze 1.1.3)
- **Rok 8** (`R8`, `R8P` v 08, `r8*` v 14): po dohrání roku 7, vybírá se v mapě. Krajiny po 30 s dokola (`yLp()` = Rudý měsíc nebo rok 8), 4 náhodné vzhledy roků na let, hustota/rychlost/podíl zvláštních bez stropu.
  Server ho bere jako let v roce 8 (p1 = vteřiny, nejvýš 479), žebříček tedy řadí podle vteřin; `postupAt(8)` vrací `s8`. Náskok, Štít na start a Druhá šance neplatí a neutratí se, výzvy (V92) se neplní.
  Bot (n = 100, vteřiny p25 / medián / p75 / max): avg 2 / 7 / 13 / 34, good 18 / 34 / 45 / 93, pro 48 / 64 / 93 / 173. Měření: `node bot.js '{"yr":8,"lvl":"pro","n":100,"maxT":900,"r8p":{"dn":0.0085}}'`.
- **Rok 7 má záchytný bod v polovině** (`yBlK`, server `nr_body`, je v nr11), v mapě vypadá jako roky 5 a 6. Hustota od roku 4 výš; bot good, pokusy na rok: 4: 20–22 → 32, 5: 72–85 → 120, 6: 51–92 → 229, 7: asi 950 (bez bodu) → 635. Bot pro dál 2–4.
- **Konec roku 7**: `yPeace` (16) místo útěku: dárek, radost, jdou spolu domů; pak karta `yFinCard` s tlačítky Zkusit rok 8 a Mapa. Dračí křídla mávají 2× za s, na zemi složená (`K17.gr`). První obrazovka: Přihlásit se + Registrovat.
- Kontrola `test93.js` (14). Neověřeno: skutečný telefon a hráči, let roku 8 proti skutečnému Supabase.

## K95: stopa podle pohonu, poryv větru, Bez stopy (27. 12. odpoledne, viz verze 1.1.3)
- Stopa určuje, co létá, pohon jak: `k95Dej` (24). Vrtule rozfoukává do stran, dělo pouští shluk při výstřelu, ostatní plynulý proud. Dračí křídla stopu nemají: `k95Vitr` (jeden poryv na mávnutí, tvar částice `wv`), volá ho `k17Wing`.
- `trail:none` = Bez stopy, zdarma, bez SQL; vypne i drobné jiskry a kouř pohonu (`k17Fx`). Poryv křídel patří k pohonu a zůstává vždy. Náhoda hry se spotřebuje stejně, trať se nemění. Kontrola test93 (15).

## K96: mytické postavy, Krampus, nové ceny (27. 12. odpoledne, viz verze 1.1.3)
- Vzácnost 4 = Mytická. Postava + pohon: Hvězdný Santa 150 000 + Mlhovina 100 000, Fénix 200 000 + Ohnivá křídla, Ledový král 180 000 + Sněžná bouře (jejich pohony 150 000; se Sněžnou bouří král nemá plášť, `h.set`). Legendární: Rytíř 65 000, Pirát 60 000, jejich pohony 45 000.
- Krampus + Ohnivá metla zdarma za rok 7 (`ach: "krampus"` = medaile `yr5`; pozor, yr5 je rok 7 a yr6 rok 6). Karta po roce 7 (`yFinCard`) má tlačítko Nasadit.
- `K96W` = pohony mávající na klepnutí, `k95Mavnuti` jejich efekt. Kus s `k92: 3` potřebuje od serveru kv ≥ 3, jinak „Brzy“. SQL: `test/server/nr12_skiny_a_prehled.sql` (`nr12-vyrob.py`), sleva mytických v nabídce dne 10–15 %.
- Obrázek: `node k96shot.js`.

## K97: přehled hráčů s grafy a lety bez účtu (27. 12.)
- `ucitel.html` přepsaná: záložky Přehled, Hráči (klik = detail), Obtížnost, Obchod a dárky, Zprávy, Správa (karanténa, registrace, záloha). Data: `nr_u_stat(dny)`, `nr_u_hraci()`, `nr_u_detail(id)` + starší `nr_u_*`. Bez nového SQL ukáže u grafů výzvu, zprávy a správa jedou dál.
- Lety bez účtu: `HST` (17) → `nr_host_let` → tabulka `nr_host`. Bezejmenné, lety jednoho člověka nejdou spojit; zkušební verze neposílá. `stary` = hrál už před K97, do nových a návratů se nepočítá. Pojistka 200 za minutu, 20 000 za den, mazání po 200 dnech.
- Náraz letu: `sum.kd` (klíče `DTHN`), od verze 1.1.3. Úseky: roky po 40 s, Rudý měsíc po 30 s, rok 8 po 10 s.
- SQL je ve stejném souboru jako skiny: `nr12_skiny_a_prehled.sql`. Kontroly: `test97.js`, `server/test/prehled.test.sql`; snímky `server/test/ucitelshot.js` nad `ukazka-prehled.sql`.

## K98: Zombík za rok 5, Zlatý Santa za všech 8 výzev (27. 12., od verze 1.1.4)
- `medFlag` (28): Zombík = medaile yr4 (rok 5), Zlatý Santa = všechny medaile skupiny 2. Kdo splnil starou podmínku do 27. 12. 2026 (`M98`, `M98D`, yr2 / yr4), má kus napořád.
- Po letu, který postavu odemkl, karta `k98Karta` s Nasadit (fronta `K98.ceka`, ukáže ji `showEnd`). SQL netřeba. Kontroly test98, test12, test17.

## K99: Co je nového jako seznam (27. 12.)
- `NOVE.V` (18): verze od nejnovější, v kolečku číslo, žlutý název, rozklikávací věty. Při updatu, který hráč pozná, přidat řádek nahoru. `okno: true` jen u velkého updatu: jednou samo vyskočí (`novCheck`, klíč `noveo`).
- `novTag` = štítek „Nové“ u ozubeného kola a v Nastavení, zmizí po otevření seznamu (`novOpen`, klíč `nove`). Nový hráč ho nevidí. Kontrola test73.

## K100: těžší klasika s úlevou (29. 12., zatím jen zkušební verze)
- **Proč**: majitel: „až příliš jednoduché, od začátku“. Měření to potvrdilo: rok 2 s výbavou byl lehčí než rok 1, bot pro prolétal všechno napoprvé.
- **Plná obtížnost** = `K57E` (rok 1) a `Y16.vN / dN / sN / eN` (roky 2–7). **Lehké hodnoty** = dřívější K78 / K93, teď `K57L` a `Y16.L`. Rudý měsíc (otisk `trat.js` shodný), rok 8, skóre a server beze změny.
- **Úleva** `LEH` (08): od 5. nárazu za sebou ve stejném úseku (`hh`, zároveň s pomocnou rukou) každý další + 10 % směrem k lehkým hodnotám, dokončený úsek − 20 %. Drží se v zařízení (`xm-santa-leh`),
  za letu je zmrazená (`LEH.f`). Hráči se nikde neukazuje. Režim měření ji nemá.
- Bot, pokusy na celý rok (roky 2+ s výbavou, `zivoty`, n 60; „s úlevou“ = výpočet z doletů při úlevě 0 / 0,5 / 1, ne skutečné lety). „zkušený“ = úroveň `x-1.2`, mezi good a pro:

| rok | good dřív | good teď bez úlevy | good teď s úlevou | zkušený teď |
|---|---|---|---|---|
| 1 | 23 | 51 | asi 44 | 22 |
| 2 | 13 | 35 | asi 33 | 12 |
| 3 | 16 | 132 | asi 34 | 10 |
| 4 | 33 | 205 | asi 47 | 12 |
| 5 | 72 | 572 | asi 159 | 5 |

  Průměrný hráč (avg) v roce 1: dřív 117, teď bez úlevy 618, s úlevou asi 135. Roky 6 a 7: good bez úlevy asi 900 / 1 370.
- Průletnost: `prulet.js` n 6, roky 1–7, asi 3 400 s letu na rok, 0 zdí i v nejpřísnějším c. Ladění: `mer57.js` umí `leh` (0 až 1).
- Neověřeno: skuteční hráči; roky 5–7 pro nejlepší hráče jsou pořád lehčí než rok 1 (mají výbavu).

## K101: rovnoměrná křivka roků, záchytné body po 2 minutách, poctivé 2× (30. 12., zkušební verze)
- **Měří se nárazy za minutu letu** (bot `x-1.2` s výbavou roku, n 40), ne pokusy: ty rostou i jen delším blokem. Rok 1–7: dřív 0,8 / 1,9 / 1,5 / 1,5 / 0,8 / 0,9 / 1,3, teď **0,8 / 1,5 / 1,7 / 1,9 / 2,4 / 2,9 / 3,5**.
  Pokusy bota x-1.2 na rok 2–7: 10 / 14 / 24 / 19 / 14 / 27. Bot good bez úlevy od roku 3 stovky až tisíce, s nejvyšší úlevou 16 / 97 / 92 / 95 / 177 (rok 3–7).
- `Y16.vN / dN / sN / eN` nové (hustota sama tohohle bota skoro nebrzdí, od roku 4 proto roste i rychlost, rok 7 × 1,14). `LEH.cap` = nejvyšší úleva v roce (1 až 0,55).
- `yBlK`: roky 3–7 mají bod po každé kapitole. **Server: `server/nr13_zachytne_body.sql` spustit PŘED nahráním ostré hry**, jinak server lety z nových bodů odmítne.
- 2×: `k4X2` přidá ještě jednou celou hodnotu dárku. Žebříček a mapa: rok 8 jen „Rok 8“ (`posR`).
- Rudý měsíc: otisk `trat.js` shodný. Průletnost `prulet.js` n 3: 0 zdí ve všech rocích (měřeno na těchto hustotách).
- **Zbývá před vydáním**: v testech přepsat staré hodnoty (test16: 1a, 1b, 2a, 2d, 3a, 8j, 8o, 8s, B2; test35: rok 3, rok 6, text, seznam bloků), plné sady, `NOVE.V`, `vydani.js`.

## K102: trasa k záchytnému bodu, odpočet 3–2–1, oznámení 1.1.6 (31. 12., zkušební verze)
- `lpWay` (34): od roku 2, když je záchytný bod dál než na konci pasáže: název letěné pasáže, procenta a pruh za celou trasu, tečka = hranice pasáží, vpravo cíl ve žlutém rámečku. Majitel vybral podobu B.
- `ODP` (07), `odpStart / odpTick / odpDraw` (34): po pauze a po druhé šanci 3 × 0,7 s. `loop` nevolá `step`, prst se dá položit předem; ne v cutscéně; nový let odpočet ruší. Zkoušky, které volají `T.step`, ho nevidí.
- `NOVE.V` 1.1.6 s `hl: 1` = poslední řádek okna je výrazný žlutý blok (`.n8hl`).
- Kontroly test16 a test35 přepsané na K101. Vydání: SQL nr13 → plné sady → `vydani.js` → `vydani.test.js` → push.
