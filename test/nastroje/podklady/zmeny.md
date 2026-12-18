# Noční rozvážka – společné zadání pro pracovníky (16. 12. 2026 večer)

Hra: test/hra.html (jeden velký soubor, ~17 000 řádků, jedna velká funkce, canvas + HTML překryv #ov). Plán přestavby: /home/claude/out/plan.md.
V kódu se kapitole říká „pasáž“ (pas 0–3, PEND = 120 s), úseku „zóna“ (CHT = 40 s, zi = pas*3 + úsek).

## Co platí navíc oproti plan.md (už je v kódu)
- Úseky a záchytné body: secU, secSel, selSec(), secCross(), mapa mapPage()/mapOpen(), štítek startChip().
- Skóre je JEN postup (score(): SVC[scN] + SV[scN] × podíl úseku). Dárky, řady, komíny, těsné průlety dávají jen dárky do pytle: GB, GBV, gAdd(). „Dvojnásobné body“ = „Dvojnásobné dárky“.
- Krok 5 (blok „KROK 5“, funkce k5…): komíny jen při nízkém průletu/dosednutí, násobič, štít na 20 s (shGive/shUse/shPerm), přírůstek u skóre.
- Krok 6 (blok „KROK 6“, funkce k6…, lc… řetězy, mg… pohyblivé brány, lt… blesky, tabulka FS, cedulky NEW6, texty TXT6).
- Zvuky: modul SFX (SFX.play(jméno), SFX.setSound, SFX.setMusic, SFX.sound(), SFX.musicOn()). Výkon: setLowFx(bool), isLowFx(), „méně efektů“; pomocné funkce skyFill, moonSpr, groundGrad, figFast.
- Nástroje: test/nastroje/ (README.md). test.js (56 kontrol), test5.js (39), click.js, bot.js, mer.js, perf.js, shot.js. Háčky window.__t, __k6, __fx fungují jen při otevření ze souboru.

## Vybraný vzhled: „Arkáda“
- Menu a obrazovka po letu: /home/claude/out/navrh-c3.html (náhled navrh-c3-1280.png).
- Grafika hry v letu, úsporná verze a cutscéna: /home/claude/out/grafika-les.html (náhledy grafika-les-1.png, -2.png, -3.png). Majitel: „nádherné, takhle předělat celou hru“.
- Styl: plné barvy bez průhlednosti, čisté tvary, tvrdé stíny (žádný shadowBlur, žádné gradienty každý snímek), hloubka z vrstev. Žádné emoji, minimum textu, česky.
- Paleta (hex): obloha #050D2E #071238 #0C1B4D #12276A; hvězdy #FFFFFF #A9BEF0 #6E8CDB; měsíc #FFF1C2, stín #F3E0A4, krátery #E6CF8C; hory #1A3488 / #142A70, čepice #7F9BE4; kopce #1F3F9E #3158C4 #7C9AE8; sníh #FFFFFF, stín #D5E2FF; stromy #0E4A63 / #093449, vzdálené #15357F / #102A68; cihla #C9432B / #9C2A1B / #7C1F14; led #D4F5FF #6FCBF5 #2B86CC; cukrová hůl #FFFFFF / #F0303A; tvrdý stín překážek #050D2E; výstraha #FFD21F / #C28400; červená #F0303A / #C81C28 / #A3121E; žlutá #FFD21F / #F2B400; modrá tlačítka #2B5BE0 / #27439A; bílá tlačítka se stínem #A9BEF0; dárky červený #F0303A, modrý #3D8BFF, zelený #1FBF74, zlatý #FFD21F; město: budovy #112766 #0B1B55 #050F36, okna #FFD21F #FFAE2B.
- Výhrady majitele, které je nutné dodržet:
  1. Rampouchy nesmí být symetrický svazek pěti hrotů. Chce přirozené, nepravidelné: různé počty, délky a šířky hrotů (např. jeden dlouhý a jeden krátký), lehce nakřivo, několik náhodných variant.
  2. Musí být na první pohled oddělené, co je hra (překážky, dárky, postava) a co pozadí. Stromy v návrhu vypadají jako součást hry a matou: kulisy tlumit (tmavší, méně kontrastní, bez jasně bílého sněhu ve výšce letu), překážky syté s tvrdým tmavým stínem.
  3. Líbí se mu drobné detaily u země (plot, pařez, závěje).
  4. Úsporná verze je v pořádku, ale běžná má mít „ten vibe“.
  5. Ve Velkoměstě se mu nelíbí semafory; město předělat do stylu cutscény z návrhu.

## Pravidla práce (závazná)
- Pracuj VÝHRADNĚ ve svém pracovním stromu (cesta je v zadání). Měň jen test/hra.html a test/nastroje/. Do /home/claude/gymnasion nesahej. Nepushuj.
- Session může spadnout: commituj do své větve PRŮBĚŽNĚ, po každé dokončené části (git add test && git commit).
- Souběžně pracují další pracovníci na jiných částech téhož souboru. Drž se svých funkcí; nový kód dávej do nových samostatných bloků, do cizích funkcí vkládej jen krátká volání. Nepřeformátovávej soubor.
- Zásahy (hitboxy: thr(), segDist(), poloměry koulí a dárků), let postavy, obtížnost a skóre NEMĚŇ, pokud to není tvůj úkol. Nakreslený tvar musí odpovídat zásahu.
- Výkon: žádné gradienty, stíny ani měření textu vytvářené každý snímek; neměnné věci předkresli do pomocného plátna. Všechno musí mít úspornou podobu při isLowFx().
- Před každým commitem: vytáhni hlavní <script> a spusť node --check; node test/nastroje/test.js (56 OK), node test/nastroje/test5.js (39 OK), node test/nastroje/click.js (bez chyb na stránce). Když kontrolu musíš kvůli svému úkolu upravit, uprav ji a vysvětli.
- Dělej si screenshoty (Playwright přes test/nastroje/h.js; viz shot.js) ve velikosti 1280×720 i 844×390 a prohlížej je nástrojem Read. Posuzuj kriticky jako výtvarník a opravuj, dokud to není opravdu hezké. Pracovní soubory mimo repozitář do vlastní složky /tmp/<tvoje-větev>-work.
- Síť je omezená, hru otevírej jen ze souboru. Písmo Baloo 2 se tady nenačte.
- Zpráva na konci: hash commitu, seznam změněných/přidaných funkcí, co jsi ověřil a jak, co zůstává slabé, a část „Rozhodl jsem sám“.
