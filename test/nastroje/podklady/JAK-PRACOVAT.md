# Vánoční rozvážka – jak pracovat (pro nový chat)

Stav k 18. 12. 2026 odpoledne. Plán (aktuální stav): https://claude.ai/artifact/6ykn3YXuxdqpFGYrp3q8NZ, starší historie: podklady/archiv/

## Závazná pravidla od Dominika
- Měnit se smí jen složka `test/` v repozitáři dondator/gymnasion. Ostrá hra v kořeni se nikdy neupravuje ručně: vyrábí ji `node test/nastroje/vydani.js`
  (README, oddíl VYDÁNÍ). Do spuštění se výsledek nepushuje; po spuštění po každé změně: sady → vydani.js → vydani.test.js → commit → push.
- Vzhled a rozložení: NEJDŘÍV obrázek návrhu (na požádání 2–3 varianty), stavět až po jeho ano. Nejlevnější návrh = snímek skutečné hry s dočasnou úpravou přes Playwright.
- Šetřit limit: jeden subagent naráz (Opus), drobnosti dělat přímo, připomínky zpracovávat po dávkách (ne kolo po každé drobnosti), nezakládat dlouho žijící agenty s obřím kontextem – raději nový agent s krátkým zadáním.
- Plné sady kontrol jen jednou, při sloučení do main.
- Psát jen hotové celky. Na konci krátké „Co zkusit“ a nejvýš jedna otázka. Říkat na rovinu, co se nepovedlo a co nebylo ověřeno.
- Zvuky a hudba až úplně nakonec přes jeho ElevenLabs (stojí jeho kredity).

## Technika
- Hra: `test/hra.html` (jeden velký soubor), přihlášení `test/index.html`, učitel `test/ucitel.html`, server `test/server/` (SQL + NAVOD.md).
- Zkušební verze: https://dondator.github.io/gymnasion/test/ (GitHub Pages z větve main).
- Nástroje a popis všech bloků kódu: `test/nastroje/README.md`. Společné zadání pro subagenty: `test/nastroje/podklady/zmeny.md`.
- Sady kontrol (Node + Playwright, Chrome /usr/bin/google-chrome): test.js 58, test5.js 41, test4.js 66, ui.js 89, testcs.js 41, test7.js 186 (běží přes 5 min), test12.js 112, test16.js 67, test19.js 68, test17.js 46, test21.js 119 (Rudý měsíc + karta hráče), test24.js 14 (sáně), prihlaseni.js 106, click.js. Místní server: `test/server/test/spust.sh` (potřebuje místní PostgreSQL).
- Postup: pro větší celek `git worktree add /home/claude/wt/<jméno> -b <jméno>`, subagent pracuje jen tam a nepushuje; sloučit do main, `python3 test/nastroje/podklady/mfix.py` + `node --check /tmp/m.js`, sady, pak `git -c push.negotiate=true push origin main`.

## Připomínky 18. 12. večer (zapsáno, čeká na zpracování)
- HOTOVO (větev rudy-mesic, K21 v README): Týdenní trať se jmenuje **Rudý měsíc** (štítek „Soutěž týdne“ zůstává). Za letu červený měsíc; výrazné prvky režimu fialové
  (Letět, Znovu, vlastní řádek v žebříčku, pruh doletu), klasická hra je má žluté. Návrhy: obrázky v chatu z 18. 12.
  Server: `nr8_server.sql` (měřítko 'rm') – Dominik ho ještě musí spustit.
- HOTOVO: Klasická hra po letu: žebříček Celkem (týdenní pořadí jen v Rudém měsíci).
- Hotovo: ikona na plochu B1 (zlatý měsíc, větší Santa), náhled v obchodě na středu políčka (`k17Combo`, `o.right` = původní zarovnání).
- HOTOVO: Návod v prvním letu je trhaný: štítek má stát u věci, na kterou upozorňuje, ukazovat na ni a postupně zmizet (teď přeskakuje).
  (Štítek nad řadou skákal po sebraných dárcích; teď drží místo ve světě a po splnění kroku 0,45 s dobledne.)
- HOTOVO: Postava na zemi nemá být ve vyděšené (padací) póze. Víc póz mezi „letí“ a „padá“ až při ladění animací a zvuků (nehotové).
- Vyvážení dárků (až po Rudém měsíci): dárky přibývají moc rychle, vylepšení jsou levná, odměny týdne malé proti běžnému hraní;
  potom přecenit i postavy a ostatní.

## Připomínky 19. 12. (větev rudy-mesic-2, K21 v README)
- Skóre v dalších kolech: už navazovalo (kolo 2 začíná přesně na skóre konce kola 1 = 285 000, roste ~1 100 b/s); snímek „kolo2“
  z 18. 12. byl udělaný skokem. Kód beze změny, přibyla kontrola A24 (snímek po snímku přes hranici kol).
- HOTOVO: Rudý měsíc se odemkne za Vesnicí (`secU >= 2` nebo rok 2+); do té doby zamčená karta se zámkem, klepnutí jen hláška.
- HOTOVO: Bez připojení / bez přihlášení / server bez 'rm': ukazatel „Bez připojení“ místo žebříčku (před startem i po letu).
- HOTOVO: Za letu místo pruhu krajin štítek „KOLO N · LES“; po letu od kola 2 dvě vrstvy pruhu (kolo předtím celé + aktuální).
- HOTOVO: Chyba – cenovka Náskoku / Štítu svítila žlutě i bez dárků; teď ztlumená, když na ni hráč nemá.
- HOTOVO (ověřeno jen v Chromiu): přihlášení na iPhonu naležato posunuté dolů – stará výška okna po otočení; `fit` v index.html.
- Na později: Sáně (vylepšení): předělat vzhled soba a saní i chování – teď věc po dotyku jen zmizí; nejdřív obrázek návrhu.

## Připomínky 19. 12. odpoledne – HOTOVO
- Řetězy: žádná výstražná značka u okraje (varuje jen blikání řetězu). Dominik značky u řetězů nechce.
- Zkušební verze: Nastavení → „Začít od nuly“ (dvě klepnutí). `N8.reset` volá `nr_postup_smaz()` (smaže zálohu postupu a zneplatní lety hráče),
  po načtení se smaže postup v zařízení (`xm-odnuly` v sessionStorage). Před spuštěním ostré hry tlačítko i funkci zvážit/odstranit.
- Text bez připojení: „Lety bez připojení se do žebříčku nepočítají. Rekord si hra pamatuje.“ (offline lety se nikdy nedoposílají).
- Santa v menu: nohy pod tělem (`lg: 0.35` v `hero`), za letu vlají dozadu jako dřív. Ostatní postavy beze změny.
- Skóre zůstává jen podle uletěného času (rozhodnuto).

## 20. 12. – HOTOVO (K22 v README)
- Karta cizího hráče podle návrhu 1 z chatu 19.–20. 12.: hlavička s avatarem, jménem, titulem a úrovní, osm dlaždic různé šířky,
  menší fialová dlaždice Rudého měsíce, tři nejcennější cedulky + „+N dalších“. Vítěz dne má modrou korunku (jen v kartě;
  korunka u jména v žebříčku Dnes zůstala zlatá – Dominik o ní nerozhodl).
- Server: `nr_karta` vrací navíc `med` a `rm`. Součást `nr8_server.sql`, který Dominik spustí najednou při spouštění.
- Odpoledne Dominik kartu upravil (plamen série u jména, medaile u úrovně, řady půl na půl a čtyři stejné, rámeček na hraně avataru);
  jiné návrhy karty (jednodušší A/B) zamítl. Přidána hláška, když kartu nejde otevřít.

## Připomínky 21. 12. ráno (nový chat)
HOTOVO (main):
- Po letu v roce 2+ jeden pruh = blok, ve kterém let skončil (`akStrip`, třída `yb1`); dřív pruh celého roku po blocích.
- Značka pádu zůstává celá uvnitř svého dílu (`clamp` v `left`, `z-index:2`), sousední díl ji nepřekrývá.
- „Nejdál“ ve vlastní kartě a statistikách: po prvním letu v roce 2 „Rok N · kapitola“ (`k12Far`), dřív „Santa je doma“ až do roku 3.
- Přihlášení: `prihlaseni-santa.png` znovu vykreslený ze současné postavy (póza z menu), bez zelených palčáků; obrázek už není natočený v CSS.
- Dlouhý text mise po letu se po zmenšení písma zalomí na dva řádky (`k18w2`), místo tří teček. S písmem Baloo neověřeno (tady se nenačte).
- Scény (větev sceny3, K26 v README): sáně a sob jako ve hře, Krampusova hlava v úvodu, konec města (Krampus i Santa do mraků stejným směrem).

ČEKÁ NA DOMINIKOVO ANO (obrázky v chatu 21. 12.):
- Vlastní karta hráče ve vzhledu karty cizího hráče + dole Rámeček / Titul / Statistiky (návrh `karta-nova`).
- Přechod mezi kapitolami v roce 2+ a v Rudém měsíci bez brány (`yDraw` / `yArch`): krajina další kapitoly přijede zprava jako ve scéně
  konce lesa (`csWipeBack`, `csWipeGround`), nebe a vzdálené vrstvy se prolnou, překážky pokračují a jsou vidět i za hranou.

Dominikovy dotazy / nápady k rozhodnutí: viz plán, oddíl „Stav 21. 12. dopoledne“.

## Rozhodnuto 21. 12. v 9:00 (čeká na stavbu)
- Vlastní karta hráče SCHVÁLENA: `k7CardOpen` ve vzhledu `N8U.card` (stejné dlaždice jako cizí hráč, data z `nr_info`/místních hodnot),
  dole `.k7ft` (Rámeček, Titul, Statistiky). Letů a Postava jen ve Statistikách. Maketa: /home/claude/scr/karta.js v chatu 21. 12.
- Přechod bez brány (`yArch`/`yDraw` pryč): směr schválen, ale plynuleji – žádná ostrá hrana, sníh na zemi ubývá postupně,
  země i pozadí se mění postupně na delším úseku. NEJDŘÍV obrázek ze skutečné hry, stavět po ano.
- Struktura roků (`yBl`): rok 2 = každá kapitola na dvě půlky (8 bodů po 60 s; Dominik potvrdil), rok 3 = `[0,1,2,3]`,
  rok 4 = `[0,2]`, rok 5+ = `[0]`. Pozor: bloky jsou teď začátky kapitol, půlky potřebují jemnější jednotku (mapa, `ycU`, `yCkpt`,
  pruh po letu `akStrip`, HUD, skóre `yScAt`, pomocná ruka `yHK`, převod uložených dat, test16.js).
- Rychlost roků (`yV`): nový rok nezačíná nejpomalejší rychlostí. Návrh: rok 2 les 85–90 %, město 90–95 %, mraky 95–100 %,
  pól 100–103 % rychlosti konce pólu roku 1; další roky +3,5 %, strop 880. Změřit `mer16.js` a ukázat Dominikovi tabulku.
- Vánoční událost 24.–26. 12. bez dvojnásobných dárků (návrh: rámeček „Štědrý den“ + větší denní dárek; čeká na potvrzení).
- Vánoční kusy a verze do 15. 1. (dřív 6. 1.), odpočet v menu. Cíl zveřejnění 23. 12. Pózy až po spuštění. Pahýl komína se neřeší.

## 21. 12. odpoledne – HOTOVO (K27, K28 v README)
- Vlastní karta hráče ve vzhledu karty cizího hráče + Rámeček / Titul / Statistiky (K28). Postava přibyla do Statistik.
- Struktura roků (K27): rok 2 po půlkách (8 bodů po 60 s), rok 3 kapitoly, rok 4 dvě a dvě, rok 5+ celá cesta; body v půlkapitolách.
  Rychlost: stlačené pásmo od V = 720 (skutečný konec pólu roku 1), rok 2 612 → 742, +3,5 %/rok, strop 880 (poprvé rok 7).
  Převod dat `xm-santa-y27` (rok N ≥ 2 → N + 1) a na serveru `k27_roky` v `nr8_server.sql`.
- Vánoční kusy v prodeji do 15. 1. 2027 (`K17.END`, `TXT17.limTo`).
ČEKÁ:
- Odpočet vánočních kusů v menu: návrh A (štítek „Vánoční kusy · N dní“ na tlačítku Obchod) / B (pilulka pod názvem hry) – Dominik vybírá.
- Rok 3 je pro bota výrazně těžší než dřív (hustota roku k = 1 + vyšší rychlost): zvážit hustotu podle nové struktury (Fable, vyvážení).
- Kód uložení (nr12) nezná převod K27: kód z doby před převodem načte rok o 1 nižší.

## 21. 12. večer – HOTOVO (K30 v README, větev penize)
- Dárky a nákupy přes server: peněženka `nr_penize`, hra ukazuje hned a stav serveru vyhrává, bez internetu obchod zavřený,
  offline lety do denního stropu 4 000 (`nr_cfg`). Dominik spustí při spuštění `nr8_server.sql` a pak `nr8_spusteni.sql` (vynuluje peněženky).
- Pozor při změně cen ve hře: přepsat i `nr_pen_cenik()` v `nr8_server.sql` (test29.js C1 to hlídá).
- `scenar.sql` padá na „minulý týden: pořadí a řádky“ i bez K30 (závisí na datu, 21. 12. = pondělí) – nevyřešeno.

## 22. 12. v noci (chat B) – ČEKÁ NA DOMINIKA
- Plán testu do 31. 1. (vlny, měření, zpětná vazba, konec 15. 1. → 31. 1.): návrh je v plánu, oddíl „Test do konce ledna: návrh z 22. 12.“.
  Stavba pro test (značka zdroje `?z=`, otázka ve hře, „Napsat autorovi“, doplněný přehled učitele, závěrečná obrazovka) až po jeho ano.
- K31 hustota roků 3+ (větev `hustota34`, commit 3e961c5, NESLOUČENO): hustota podle délky bloku, tabulky `Y16.dN/sN/lN` po rocích
  a kapitolách, Rudý měsíc a rok 2 beze změny. Bot pro: rok 3 bloky 12–22 % / 41–48 %, E 18; rok 4 5–8 % / 23–26 %, E 15; rok 5 3 / 12 %.
  Popis a tabulka: README K31 ve větvi. Sloučit spolu s přechodem (plné sady jednou).
- Přechod bez brány (větev `prechod`, commit 5aad188, PROTOTYP k obrázkům, nesloučeno): pás 4 s (`PR.T`), obrázky v chatu 22. 12.
  Prototyp ruší klid na hranici kapitol (1,5 s před, 2,4 s po) – rozhodnout, po stavbě přeměřit hranice botem. Zbývá: předkreslení
  vrstev (cuknutí 70–80 ms na začátku), úsporný režim, saně uprostřed přechodu, pauza / druhá šance / pád v přechodu, úklid `yArch`, kontroly.
- Zvuky: ElevenLabs flow „Vánoční rozvážka – zvuky a hudba“ (5WF0CTdWep1Fnx8HpTSt), vzorek hudby za letu a dárku. Soubory odsud nejdou
  stáhnout (zakázaná doména elevenlabsusercontent.com) – Dominik ji musí povolit v nastavení claude.ai, jinak zvuky stojí.
  Sada: 14 zvuků (`SFX`: gift, row, del, pu, near, hit, crash, rev, sec, chapter, record, click, buy, warn) + 3 skladby (menu, let, Rudý měsíc),
  asi 3 700 kreditů ze 40 000. Stálý zvuk rakety nedělat (Dominikovi vadil). Hudbu generovat s `instrumental: true`.

## 22. 12. odpoledne – HOTOVO v main (K31, K32, K33 v README)
- K31 hustota roků 3+ (ladí se až podle skutečných letů: `nr_let` má rok a místo pádu), K32 přechod bez brány (pás 4 s, klid ~2,5 s
  na hranici, předkreslení vrstev, `test32.js`), K33 zvuky ve stylu dárku (dárek beze změny, raketa vypnutá `THR_ON`), přehrávač hudby
  po kapitolách čeká na `test/hudba/menu|les|mesto|mraky|pol.mp3` (dokud chybí, 404 v konzoli; hra běží).
- Plné sady 22. 12.: vše OK kromě test7 (10× mise dne o půlnoci a denní dárek „den 5 cyklu“ – padá stejně i na verzi před sloučením,
  závisí na datu; neopraveno) a test24 (nestálý, napodruhé prošel).
- Dominik schválil: plán testu (vlny, měření, vlastní odkazy), první otázka „Baví tě to?“ až po delším hraní (návrh: 2. den a 30 letů),
  druhá po týdnu, trvale „Napsat autorovi“ v Nastavení a v pauze.
ČEKÁ NA DOMINIKA:
- Místo „semaforu“ (`akSign`, městská cedule): větev `cedule` (403efb2), varianty `?ced=A|B|C` (koule / neonová cedule / plošina myčů oken).
- Okna zpětné vazby: větev `ohlas` (4bc0178), varianty A/B okna „Napsat autorovi“, karta „Baví tě to?“. Po výběru: server (tabulka, limit,
  fronta), spouštění otázky, značka zdroje `?z=`, doplněný přehled učitele, závěrečná obrazovka 31. 1.
- Hudba: vzorek „les“ v ElevenLabs flow 5WF0CTdWep1Fnx8HpTSt (první zvonkový zamítl). Zvuky z ElevenLabs se nepoužijí (líbí se mu syntéza).
  Stažení souborů: doména elevenlabsusercontent.com pořád zakázaná.

## 22. 12. po 14:00 – HOTOVO v main (K34, K35 v README)
- K34 zpětná vazba: „Napsat autorovi“ (varianta B, Nastavení + pauza), za první zprávu ≥ 20 znaků titul „Rádce“ + 300 dárků (server, jednou
  za účet), otázka „Baví tě to?“ (2. den a 20 letů; podruhé po 7 dnech), značka zdroje `?z=` na přihlášení, přehled učitele po zdrojích.
  Funguje až po spuštění nové verze `nr8_server.sql` v Supabase (Dominik spouští vše najednou při spuštění).
- K35: režim měření obtížnosti (Nastavení zkušební verze nebo `?mer=1`; výsledky zkopírovat do chatu, vyhodnotit `node mer35.js soubor.txt`),
  „Zkouška zvuků“ v Nastavení, test7 a test24 už nezávisí na datu / náhodě. Plné sady 22. 12. ve 14:10: vše OK.
- Sloučení ohlas + mereni mělo konflikt v nastavení (`akSet…`, řádek s `pzZ`): vyřešeno ručně, obě sady tlačítek zůstaly; na snímku neprohlédnuto.
ČEKÁ NA DOMINIKA:
- Místo cedule, 2. kolo (větev `cedule`, 4c38598): `?ced=D` semafor, `E` billboard, `F` hodiny, `G` jeřábový hák, `N` jednodušší neon.
  První kolo (koule, plošina, neon se symboly) zamítl.
- Hudba: zamítl zvonkovou i klidnou; chce rychlejší, herní, trochu vánoční, podle místa. K poslechu vzorky „orchestrální honička“
  a „moderní arkáda“ (flow 5WF0CTdWep1Fnx8HpTSt). Scény: skladba ztlumená na polovinu + fanfára, 3 zvuky do scén (saně, padající dárky,
  Krampusův smích), úvod a finále = menu – navrženo, nepostaveno.
- Měření: má odlétat bloky roku 3 a 4 (holý let i se štítem, bez gadgetu Bomba / Pytel navíc) a poslat text výsledků.
- Doména elevenlabsusercontent.com (nebo ruční nahrání skladeb na GitHub do test/hudba/).

## 22. 12. večer – HOTOVO v main (K36, K37 v README)
- K36: místo cedule se ve městě náhodně střídají semafor (svítí jen červená / žlutá), hodiny a billboard; trať beze změny (`trat.js`).
- K37: hudba ve scénách (ztlumení na polovinu + fanfára), zvuky `kfly`, `kfall`, `klaugh`, `finale`; hudba na 22 %.
  Slabé místo: `warn` má nad hudbou jen ~2 dB (návrh +4–5 dB, nerozhodnuto).
- Hudba: Dominik vybral styl „Energetic festive adventure“ (orchestrální honička). `test/hudba/mesto.mp3` = vybraná skladba (−16 LUFS,
  128 kb/s). Zbývá les (112 bpm), mraky (134), pól (144), menu (100): prompty v chatu 22. 12., flow 5WF0CTdWep1Fnx8HpTSt, uzel „les“
  GP3MgDG3KCuyT4pzChtw připravený. ElevenLabs 22. 12. večer vracel chybu „Query rejected by admin query settings“ (jejich strana),
  zkusit znovu. Skladba = 1 125 kreditů. Doména elevenlabsusercontent.com už je povolená, stahování funguje.
- Plné sady 22. 12. večer: vše OK.
ČEKÁ NA DOMINIKA: měření obtížnosti (postup v chatu), vyjádření k městu a billboardu, poslech zvuků scén.

## Trvalá pravidla vzhledu (23. 12. 23:38)
- ŽÁDNÉ ČERVENÉ VLAJEČKY nikde ve hře ani v návrzích (mapa, mise, záchytné body, menu). Majitel je výslovně nechce.
- Rudý měsíc se měnit SMÍ (majitel to nikdy nezakázal); po spuštění jen na přelomu týdne.

## Pojistka ostré hry (24. 12.)
- 23. 12. v 19:07 commit 3a82c98 omylem přepsal v kořeni `index.html` a `rozvazka.html` výstupem `vydani.js` (ostrá hra byla rozbitá do 24. 12. ~02:40, kdy se oba soubory vrátily). Od teď je v repozitáři pre-commit hook: commit měnící cokoli mimo `test/` projde jen s `OSTRA=1`. `vydani.js` pouštěj jen při spuštění a nikdy necommituj jeho výstup omylem (`git status` před každým commitem v hlavní složce).

## Stav 24. 12. ~03:45 (noc před spuštěním; spuštění 24. 12. odpoledne/večer, třídy po jedné)
V MAIN / zkušební verzi (e716ef4): K40 panel pasáže za letu a po letu (procento = podíl právě letěné pasáže, „Uloženo“ u záchytného bodu, nic ve světě), K41 žebříček Celkem, K42 rok 3 Svítání, K43 rok 4 Bouře + zvuk blesku a hromu, K44 rozlišení, K45 první minuty, K46 medaile 5 stupňů (součet 195 650; „dárky v letu“ bez pytle), K47 řada dárků v ledové bráně (Rudý měsíc beze změny), K48 rok 5 Cesta zpět (jen vzhled) + prototyp ROK2-NÁVRH, K49 Nastavení (hudba/zvuky posuvníky, grafika 3 stupně, odhlášení), K51 Nabídka dne (server `nr_nabidka`), K52 zabezpečení + serverové ověření medailí + oprava pozice letu v příběhu, K55 nahrané zvuky A/B (výchozí dnešní; výběr do `RSEL`), opravy přechodů hudby (pauza 35 %).
VE VĚTVÍCH, čeká na Dominikův výběr (worktree /home/claude/wt/<větev>, obrázky /home/claude/out/<složka>):
- `menu` (c581d89): menu A4 + mapa B2 + konec červených vlaječek, K50; připraveno k převinutí (po sloučení main znovu ověřit). Obr. menu/hotove-menu.png, vlajecky.png.
- `polet` (b34c79c): 3 návrhy po letu + karta mise za letu + ukázka odemykání; zapnutí `PN_VYBER = { poletu: N, misekarta: 1 }`. Obr. polet/*.png, odemykani.md.
- `obtiz2` (073a2b3): K57 obtížnost (lehčí začátek roku 1, roky 2–7 hustší s výbavou); otázka: ostrý vs. měkčí rok 2 (`dN` roku 2 `[2.1, 2, 1.55, 1.65]`). Obr. obtiz2/graf.png, tabulka.md.
- `rm` (f369139): Rudý měsíc podle kol (kolo 3 Svítání, 4 Bouře, míchání, blesky), měsíc varianta B zapnutá; pozor: bot do kola 3 nedoletí. Obr. rm/mesic.png, mereni.md.
- `skiny` (c54497d dárek „První Vánoce“ 24.–26. 12. postavený; 4c63c2e prototyp 14 postav). Obr. skiny/*.png.
- `nabidka` (5828f83): prototyp denních karet a sady týdne (`?karty=A|B`), nestavět před spuštěním. Obr. nabidka/karty.png, denni-obchod.md.
- `roky25`: návrhy roku 2 (`?rok2=1|2|3`) už v main jako prototyp; po výběru převést do `ROKPAL[2]`.
PO SPUŠTĚNÍ: úrovně gadgetů (návrh medaile/gadgety-urovne.md; pytel: zdvojnásobení zůstává, ztráta 100/75/50 %), denní karty + nové skiny, obnova hesla (záchranný kód + kód od učitele), postupné odemykání (tabulka polet/odemykani.md), souboj se spolužákem, záchytný bod v roce 7, sjednocení vzhledu.
SPUŠTĚNÍ: postup test/server/POSTUP.md (12 řádků předkontroly, kroky v Supabase před spuštěním, třídy po jedné). Nová hra (kurýr na koloběžce „Kolobalík“): /home/claude/out/nova-hra/, soukromý artefakt.

## Stav 24. 12. 2026 večer – HRA JE SPUŠTĚNÁ
- Spuštěno 24. 12. v 16:15 (nr8_server.sql → předkontrola → nr8_pojistka_role.sql → nr8_spusteni.sql → vydani.js → push). Značka před spuštěním: `pred-spustenim-2026-12-24`.
- Od teď: každá změna nejdřív do `test/`, kontroly, pak `node test/nastroje/vydani.js` + `OSTRA=1 git commit` a push AŽ PO Dominikově výslovném „ano“ (ostrou hru hrají žáci).
- Po spuštění nahráno K71 (postup z jiného zařízení hned v prvním menu; bublina „na plochu“ od prvního menu) – Dominik ověřil.
- Místní zkušební Postgres po restartu stroje neběží: `test/server/test/spust.sh` ho potřebuje nastartovat.
- Fronta po spuštění je v plánu (Claude Docs, oddíl „Stav 24. 12. večer“): obchod návrh 3, denní karty A, zásobní postavy po týdnu, úrovně gadgetů,
  obnova hesla, posuvník Prostředí, sledovat rok 3, únorový update = stejná hra v novém kabátě (doručování ve městečku), ne nová hra.
- Supabase: limity přihlášení 600 / registrace 200 vrátit asi po týdnu na 300 / 60. Reset hesla e-mailem vede na localhost – heslo měnit přes SQL.

## Stav 25. 12. 2026 (po spuštění, první update se chystá v test/)
- V `test/` hotovo, v ostré hře NENÍ: K72 odměny za nahlášenou chybu (malá 300, střední 1 000, velká titul Santa's Little Helper), K73 okno „Co je nového“ (texty v `NOVE`).
  Vzhled obou oken čeká na Dominikovo ano. Update = Dominik pustí celý `nr8_server.sql` v Supabase → `vydani.js` → `OSTRA=1 git commit` → push; verze číslovat (první update = 1.1, značka `v1.1`).
- Zapomenutá hesla: učitelská stránka → Hráč → Nové heslo. Měnit jen ověřeným (žák z Teams, známý z vlastního kanálu), cizím až se záchranným kódem.
- Tlačítko „nejde se mi zaregistrovat“ se nestaví, dokud data neukážou, že se někdo zasekl.
- OBCHOD NÁVRH 3: schválený obrázek je v `test/nastroje/podklady/navrhy/obchod-navrh3.png` (Dominik ho 25. 12. poslal znovu; skript návrhu se nedochoval). Stavět v test/ po částech (Dílna → Šatna → denní karty), starý obchod nechat přepínatelný pro srovnání.
- Úklid 25. 12.: plán v Claude Docs je zkrácený na aktuální stav (odkazy, pravidla, stav, fronta); celá starší historie je v `test/nastroje/podklady/archiv/plan-do-2026-12-24.md`.
  Smazané jednorázové skripty návrhů: kolo2–5.js, obchod-maketa.js, sceny-hra.js. Ostatní nástroje jsou popsané v README a používají se.
  Rozdělení `hra.html` na části a balíček vzhledu pro únorový kabát až v lednu. Přepis od nuly ne.
- Čerstvý klon nemá pre-commit hook (pojistka ostré hry): před commitem vždy `git status`, mimo `test/` jen s vědomým `OSTRA=1`.
- K74 Dílna (nový obchod, panel 3 návrhu) je v main za přepínačem: `?obchod=novy` zapne, `?obchod=stary` vypne (klíč `nr-obchod`), funguje jen ve zkušební verzi.
  Výchozí je starý obchod. Čeká na Dominikovo posouzení na telefonu (drobné písmo řady výbavy nad Hrát). Další části: Šatna (panel 4), dnešní karty (panel 5).
- Návrhy na leden (zásobní postavy, úrovně gadgetů, záchranný kód): `test/nastroje/podklady/navrhy/leden-navrhy.md`, u každého jedna otázka pro Dominika.
- K75 Šatna (panel 4 návrhu) je v main za stejným přepínačem; Dílna ↔ Šatna jedním tlačítkem, řada výbavy nad Hrát má v novém režimu čitelné popisky.
  Zbývá v novém režimu: gadgety a zamčený Náskok/Štít pořád vedou do starého obchodu; řada výbavy PO LETU má na telefonu popisky asi 7,6 px (upravit stejně jako v menu);
  dnešní karty (panel 5) nejsou postavené, potřebují server. `test75.js` má občas nestabilní kontrolu „Chybí se vejde“ (1280×720), napodruhé projde.
- STUDIO (25. 12. odpoledne): nad vývojem hry je teď plán studia Ostrakon Games s branami, fázemi a pravidly; odkazy a rozhodnutí jsou v `test/nastroje/podklady/studio/README.md`.
  Pořadí prací se řídí jím: nejdřív měření návratnosti a update 1.1, potom hraní bez registrace, první minuta, angličtina a nová adresa (update 1.3), teprve potom nový kabát.
  Dnešní karty, úrovně gadgetů, záchranný kód a vzhledy roků 6 a 7 jsou odložené až po veřejném startu.
- K76 (25. 12. večer, jen test/): učitelská stránka má rámeček „Brána 1“ (10 letů ≥ 50 %, návrat druhý den ≥ 20 %, po týdnu ≥ 8 %, minuta letu ≥ 80 % = práh brány 2; podle zdroje)
  a řádek „Minuta letu“ v trychtýři; `nr_u_test` vrací navíc `min1` (aspoň minuta letu první den). Návrat podle zdroje měřil už K34. Vzhled čeká na Dominikovo ano
  (obrázek dostal v chatu). Do ostré hry půjde s updatem 1.1 (celý `nr8_server.sql` + vydani.js). Místní Postgres: /tmp/pgd, PGHOST=/tmp/pg8 PGPORT=5455, sady serveru 33× OK.
- Jména a známky ověřené 25. 12. večer: viz `studio/README.md`. Čeká se na Dominikův výběr jména hry.
- Zbývá z 1.1: celá obrazovka na počítači (zjistit od Dominika, co přesně vadí), opravy z prvních hlášení (chybí seznam hlášení), potom klip 15 s (složka Video na ploše, přístup zatím nevyžádán).
- K77 (25. 12. ~20:30, jen test/, čeká na SQL s 1.1): `nr_od()` = čas spuštění, `nr_pocitany(uid)`; `nr_u_prehled` a `nr_u_test` počítají jen lety po spuštění a jen účty
  založené po spuštění nebo s letem po spuštění (asi 10 žáků, kteří hráli jen v hodině 15.–16. 12., Dominika ve statistikách mátlo). Seznam Účty je beze změny.
- Rozhodnuto 25. 12. ~20:25: jméno hry zatím otevřené (Parcel Rocket nejblíž, ale špatně se vyslovuje; lepší jméno vzejde z příběhu/postavy nového kabátu – nenavrhovat znovu dřív).
  Rámeček Brána 1 schválen. Celá obrazovka na počítači: nic se nestaví (přepínač v Nastavení stačí), z 1.1 vyškrtnuto. Opravy: Dominik pošle hlášení.
- 25. 12. ~22:40: Dominik pustil `nr8_server.sql` (K76 + K77 běží na ostré databázi, čísla dávají smysl). Hlášení od hráče = jen postřeh (konec roku 1 těžký kvůli honbě za dárky), nic se neopravuje;
  1.1 tedy = odměny za chyby + měření, čeká jen na Dominikovo ano k vydání. Klip 15 s hotový ve dvou formátech (šířka 1920×1080, výška 1080×1920), čeká na schválení:
  7 záběrů z jeho nahrávek (les, vesnice, saně ve městě, blesk, pól, Rudý měsíc, dílna), titulky Baloo 2, zvuk souvislý z 2. části od 88. s. Adresa v klipu: dondator.github.io/gymnasion.
- Videa (26. 12. ~0:15): první klip sestříhaný z nahrávek obrazovky Dominik odmítl („slabota“). Nový směr schválen: mluvené video se slibem („Zůstaň dvacet vteřin a tuhle hru si můžeš hned zahrát. Zdarma.“),
  skákající slova uprostřed dolní půlky (ne popisky nahoře), háček = blesk těsně mine + náraz, po smrti se zvuk ztlumí, hudba musí být, hlas spíš Dominikův (zkusit i ElevenLabs), učitel ani žáci v háčku NEBUDOU.
  Vzory, které poslal a rozebral jsem po snímcích: The Iron Games („Stay here for N seconds…“, hlas + skákající slova, dávky střihů po 0,2 s střídané se záběry 2–3 s, konec navazuje na začátek = smyčka), POV + písnička, trailer Jetpack Joyride.
  Záběry se točí přímo ze hry: `nastroje/natoc.js` (krokuje hru, snímky z plátna 1920×1080 při `nr-gfx` high, `window.__nohud` schová lištu a nápovědu – jen při file:, v hra.html u `akHud()`/`nvDraw()`).
  Zatím umí záběr „blesk těsně mine + náraz“. Střih (výřez 9:16 kolem Santy, přiblížení, slova Baloo 2, zvuky z test/zvuky) je zatím skript mimo repozitář. Zkušební 3,5 s poslány Dominikovi, čeká se na jeho ano/ne.
- Videa (26. 12. ~0:20): zkušební záběr s kamerou, zpomalením a skákajícími slovy Dominik odmítl („hrůza“, suché, neodpovídá hře, „trefil mě blesk a spadl jsem“ je nuda). Trailer se ODKLÁDÁ.
  Nový směr od něj: obyčejné video z hraní – souvislý zajímavý úsek z JEHO nahrávky (ne autopilot, ne zoomy, ne nápisy přes hru) s prostřihy na cutscény kvůli příběhu.
  Posláno: 36 s na šířku = úvodní scéna natočená ze hry (`nastroje/natoc-scena.js`, 5,5 s) + 3. část nahrávky 86–111 s (bouře, saně, blesk) + finále z 4. části 143–148,5 s s názvem a adresou. Čeká se na jeho ano/ne.
- Videa (26. 12. ~0:30), ROZHODNUTO: video z hraní se scénami Dominik také odmítl. Střih, rytmus a zvuk dělá ČLOVĚK (Dominik, v CapCutu nebo DaVinci Resolve); Claude videa nestříhá a nenavrhuje to znovu,
  dokud si o to Dominik neřekne. Vlastní střihový program se nestaví. Claude dodává jen podklady: čisté záběry ze hry bez lišty (1920×1080, 60 snímků/s) a zvuky.
  Nástroje: `natoc-let.js` (let v úseku 0–11 roku 1, autopilot míří na dárky a uhýbá bleskům), `natoc-scena.js` (cutscény), `natoc.js` (blesk těsně mine + náraz). Záběry jsou němé.
  Dodáno do jeho složky Plocha/Video/Záběry ze hry: 5 letů po 15 s (les, město, bouře s blesky, polární záře, Santova dílna), 5 scén (úvod, konce lesa/města/mraků, finále a útěk), složky zvuky a hudba.
- 26. 12. ~0:30: obrázek k příspěvku schválen („skvělý“): 1080×1350, název, věta příběhu, snímek z JEHO hraní v lese (s lištou, chtěl hraní, ne cutscénu), tři body,
  `tinyurl.com/rozvazka` (ověřeno, vede na hru) + `dondator.github.io/gymnasion`, QR na `…/gymnasion/?z=qr` (nová značka zdroje „qr“). Písmo Baloo 2, barvy hry. Soubor má Dominik z chatu (prispevek-A.png).
  Další na řadě: jeho „ano“ k vydání 1.1 (odměny za chyby + K76/K77 v ucitel.html; SQL už pustil), ukázka ve třídách 4.–6. 1., pozorování pěti žáků.

## Stav 26. 12. 2026 ráno (noční práce, vše jen v test/, ostrá hra beze změny)
- Dominik 26. 12. kolem 1:00: hra je moc těžká (kamarádka skončila ve Vesnici, on sám uvázl v roce 2), gadget v Rudém měsíci nemá fungovat, po letu Rudého měsíce chce tabulku a posun.
  Zadání na noc: vyvážit tak, aby se i slabší hráč dostal do pozdějších roků a hra se ztěžovala postupně; Rudý měsíc každý týden trochu jiný; dodělat další roky. Jen test/.
- HOTOVO v main (test/): K78 měkčí obtížnost roků 1–7 (README K78, tabulka před/po), Rudý měsíc bez gadgetu, K79 tabulka týdne a posun po letu Rudého měsíce,
  okno Co je nového jen ve zkušební verzi (`NOVE.ostra`), takže 1.1 vyjde potichu.
- NÁVRHY, nestavěno: `navrhy/rudy-mesic-twisty.md` (týdenní obměny Rudého měsíce). Větev `roky67` (worktree /home/claude/wt/roky67): vzhled roku 6 Perníkový svět a 7 Hvězdná cesta,
  NESLOUČENO, čeká na Dominikovo ano nad obrázky (/home/claude/out/roky67).
- UPDATE 1.1 = odměny za chyby (K72) + měření (K76, K77) + K78 + Rudý měsíc bez gadgetu + K79. SQL se nemění (Dominik ho pustil 25. 12. ve 22:40).
  Ostrá verze je vyrobená nanečisto ve worktree /home/claude/wt/v11 (větev `vydani-1.1`, nepushnuto). Po Dominikově „ano“: v hlavním klonu `node test/nastroje/vydani.js`,
  `node test/nastroje/vydani.test.js`, `OSTRA=1 git commit`, značka `v1.1`, push. Rudý měsíc se podle pravidla mění na přelomu týdne: gadget a K79 nahrát nejlíp v pondělí ráno,
  nebo hned, když Dominik řekne (hráčů je zatím pár).
- Místní Postgres pro `spust.sh`: binárky z npm `@embedded-postgres/linux-x64` (/tmp/epg), uživatel `pg`, /tmp/pgd, PGHOST=/tmp/pg8 PGPORT=5455. Sady serveru 26. 12.: VŠE OK.
- Čerstvý klon: `python3 podklady/mer-tabulka.py` = rychlá tabulka obtížnosti.

## Stav 26. 12. 2026 večer – update 1.1 připravený, čeká na „ano“
- V main (test/) je celé 1.1: K78 lehčí obtížnost, K81 po letu cesta rokem, K82 nový Rudý měsíc (kola 2 min, růst s časem, gadgety platí, pravidla verze 2),
  K83 hra bez připojení (úplná mezipaměť, hudba), K84 + K85 soupeři „zapíchnutí hlavou“ v letu, mety týdne, první let dne, nové rozložení před startem a po letu,
  K86 pořadí u pohárku hned, K87 opravy po plných kontrolách (hudba v Rudém měsíci = jedna skladba na kolo). Odměny za chyby K72 a měření K76/K77 z dřívějška.
- Plné kontroly 26. 12.: 52 sad nad test/ (7 opraveno a znovu zelených), ostrá verze nanečisto ve /home/claude/wt/v11: 15 sad + vydani.test 48 + offline.test 47, server VŠE OK.
- Okno Co je nového: text pro 1.1 je napsaný, `NOVE.ostra` je false (čeká na Dominikovo ano k textu).
- NASAZENÍ po „ano“: 1) Dominik pustí test/server/nr9_rudy_mesic.sql (POSTUP.md, oddíl Update 1.1), 2) Claude: `node test/nastroje/vydani.js`, `node test/nastroje/vydani.test.js`,
  `OSTRA=1 git commit`, značka v1.1, push. Pořadí není kritické (viz POSTUP).
- Schválené návrhy a rozhodnutí Dominika 26. 12.: soupeři A3 (zapíchnutý hlavou; ve městě střídat kupu sněhu a kontejner; póza do O bez čepice), před startem B2, po letu B2,
  pravidla C1, ukazatel soupeře bez hlášky, Rudý měsíc týdenní, nekonečný režim po roce 3 až v 1.2, roky 6 a 7 (větev roky67) čekají na rozhodnutí.
- Na 1.2: nekonečný režim, týdenní obměny Rudého měsíce (navrhy/rudy-mesic-twisty.md), roky 6 a 7, osm postav ze zásoby jako zapíchnutí soupeři, výlučná odměna týdne (rámeček/titul).
- Dominik chce vidět, co se děje: před každou větší prací jedna věta co a jak dlouho, seznam úkolů, vzhled vždy nejdřív obrázkem a stavět až po jeho ano.

## Stav 26. 12. 2026 noc – 1.1.1 venku, hra rozdělená na části
- 1.1.1 v ostré hře, SQL nr10 puštěné, majitel ověřil. Od teď se upravuje `test/zdroj/` a skládá `slozit.js` (README K89), návrhy a rozdělané věci jdou do náhledů (`nahled.js`).
- Plné kontroly jen před ostrou hrou. Nic z dalšího updatu není schválené ke stavbě: nejdřív rozsah, pak obrázky, pak ano.

## Stav 27. 12. 2026 noc – update 1.1.2 rozdělaný
- Hotová část beze změny vzhledu (README K90), jen zkušební verze. Obrázky ke schválení poslané: hra bez účtu, dárky nahoře, medaile, barvy raket, roky 6 a 7 (náhledy `nahled-rok-6`, `nahled-rok-7`).
- Všechny nápady majitele a co zamítl: `studio/NAPADY.md` (číst první). 1.2 = příběh po letech, zatím jen k probrání.

## Stav 27. 12. 2026 ráno – update 1.1.2 hotový ve zkušební verzi, čeká na „ano“
- Nahrání: 1) ostré kontroly, `vydani.js`, commit kořene s OSTRA=1, push; 2) majitel hned pustí `test/server/nr11_update_1_1_2.sql`. Potom už jen vážné chyby a sbírání názorů, 1.2 = příběh po letech (NAPADY.md).

## Stav 27. 12. 2026 dopoledne – 1.1.2 v ostré hře (značka v1.1.2)
- Dominik řekl ano 27. 12. v 9:41 pod podmínkou, že se nezmění tabulky Rudého měsíce (ověřeno: RMP, rychlost, hustota i skóre shodné, SQL nr_let nemění). Křídla podle klepnutí (K94).
- Zbývá: Dominik pustí `test/server/nr11_update_1_1_2.sql`. Pak už jen vážné chyby, 5 lidí na zkoušku, návrhy pohonů k postavám, které už ve hře jsou (nové postavy vždy i s pohonem).

## Stav 27. 12. 2026 odpoledne – 1.1.3 v ostré hře
- K95 + K96 (stopy, mytické postavy, Krampus za rok 7) a K97 (přehled hráčů, lety bez účtu). Majitel má pustit `test/server/nr12_skiny_a_prehled.sql`; do té doby jsou mytické kusy „Brzy“ a grafy v `ucitel.html` ukazují výzvu.
- nr12 puštěné, přehled majitel ověřil. K98 (Zombík za rok 5, Zlatý Santa za všech 8 výzev) v ostré hře jako 1.1.4 (ano majitele 27. 12. 15:25). SQL netřeba.
- K99 (seznam Co je nového) v ostré hře jako 1.1.5 (27. 12.). Při dalším updatu přidat řádek do NOVE.V. SQL netřeba.

## Stav 27. 12. 2026 16:00 – PAUZA
- V ostré hře je 1.1.5, všechna SQL (nr11, nr12) puštěná, zkušební verze = ostrá. Nic není rozdělané.
- Majitel si dává od hry delší pauzu, sám se ozve. Nic nestavět ani nenahrávat.
- Až se vrátí: 1) přečíst přehled hráčů (`ucitel.html`), 2) co ukázalo pět lidí na zkoušku, 3) vybrat z obrázku pohonů (`podklady/pohony/navrhy-pohonu.jpg`, zatím jen kresby, bez cen a bez SQL), 4) 1.2 = příběh po letech (NAPADY.md). Do té doby jen vážné chyby.

## Stav 29. 12. 2026 – K100 těžší klasika ve zkušební verzi, čeká na vyzkoušení a „ano“
- README K100. Ostrá hra je pořád 1.1.5. Po „ano“: plné sady, řádek do `NOVE.V`, `vydani.js`. SQL netřeba.
- Návrhy pohonů (obrázek) majitel dostal 29. 12., zatím nevybral. Přehled hráčů pošle, pak se domlouvá 1.2.

## Stav 30. 12. 2026 večer
- Vánoční hra se uzavírá aktualizací 1.1.6 (README K101 + NAPADY „Rozhodnutí 30. 12. 19:31“). Čeká na výběr pruhu a odpočtu a na „ano“ do ostré hry; před tím SQL nr13.
- Potom jen návrhy plné verze, nic nestavět.

## Stav 31. 12. 2026 v noci
- 1.1.6 je celá ve zkušební verzi (K101 + K102): pruh B, odpočet A, výrazné „Co dál“. Čeká na vyzkoušení a „ano“; před nahráním majitel spustí SQL nr13.

## Stav 31. 12. 2026 dopoledne
- Majitel spustil SQL nr13 („sql hotovo“). Plné sady prošly, jen test21 (I4b) padá stejně i na 1.1.5. Vydání nanečisto: vydani.test 49 OK, offline.test 47 OK.
- Chybí jen jeho výslovné „nahraj“: pak `node test/nastroje/vydani.js`, commit, push, ověřit web.

## Stav 31. 12. 2026: v ostré hře je 1.1.6
- Vánoční beta je tím uzavřená: dál jen opravy chyb. Další práce = návrhy plné verze (příběh, vzhled, logika), nic nestavět.
