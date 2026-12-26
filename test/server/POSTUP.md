# Spuštění Vánoční rozvážky – postup

Dominik = ty, Claude = já. Kroky v Supabase dělej **na počítači** (první soubor má přes 1 600 řádků, na telefonu se kopíruje špatně). Telefon si nech na ověření.

**Spuštění: dnes, čtvrtek 24. 12. 2026 v 18:00.**

## Pořadí na dnešek

| Kdy | Kdo | Co |
|---|---|---|
| odpoledne | Dominik | **1. Záloha do počítače** (oddíl A). Vždy úplně první. |
| odpoledne | Claude | **2. Značka v repu** `pred-spustenim-2026-12-24` = přesný stav staré hry na GitHubu, a hotové `test/` v main |
| odpoledne | Dominik | **3. Nastavení Supabase** (oddíly B a C) |
| do 17:00 | Dominik | **4. SQL: `nr8_server.sql`, potom `nr8_predkontrola.sql`** (krok 2) a obrázek tabulky mně |
| do 17:45 | Claude | **5. Ostrá verze připravená, nenahraná** (krok 3), napíše „Připraveno“ |
| **18:00** | Dominik | **6. SQL: `nr8_spusteni.sql`** (krok 4), napíše „Hotovo“ |
| hned potom | Claude | **7. Nahraje novou hru** (krok 5) |
| 18:05–18:15 | oba | **8. Ověření** (krok 6) |
| až po ověření | Dominik | **9. Odkaz třídám, po jedné** (dole Odkazy pro vlny testu) |

Pořadí SQL je vždy: **server → předkontrola → spuštění**. Soubor `nr8_navrat.sql` je jen pro nouzi.
I když jsi `nr8_server.sql` už někdy spustil, **spusť ho dnes znovu**. Přibyl vánoční dárek, ceny nových kusů, nabídka dne a ověřování medailí.

## Před spuštěním v Supabase (asi 10 minut, na počítači)

Hráči nic nepoznají. Přímé odkazy fungují, když jsi v Supabase přihlášený. Názvy položek jsem ověřil v návodech, ne přímo ve tvém projektu. Když něco vypadá jinak, neklikej naslepo a pošli mi obrázek.

### A. Záloha do počítače (první věc ze všeho)
Bezplatný tarif nemá žádné automatické zálohy.
1. Vlevo klikni na **Table Editor**. Nahoře musí být vybrané schéma **public**.
2. U tabulky **profiles** klikni na tři tečky → **Export data** → **Export table as CSV**. Přesný název se může trochu lišit.
3. Stejně ulož tabulku **game_progress**.
4. Oba soubory otevři a podívej se, že v nich jsou řádky.

**Když tu nabídku nenajdeš:** **SQL Editor** → **New query** → vlož `select * from public.profiles limit 100000;` → **Run** → nad výsledkem **Export** → **Download CSV**. Potom totéž s `public.game_progress`. Část `limit 100000` nech, bez ní může editor ukázat jen prvních 100 řádků.

Hesla v souborech nejsou, ale přezdívky ano. Nech je u sebe, nedávej je na GitHub ani do Teams.

Co stará hra uloží mezi touhle zálohou a 18:00, zálohuje ještě sám `nr8_spusteni.sql` uvnitř databáze.

### B. Vypnout potvrzování e-mailem
Hráči žádný e-mail nezadávají. Se zapnutým potvrzováním by každému novému vyskočilo „Účet čeká na potvrzení“.
1. Otevři https://supabase.com/dashboard/project/vatbdklwgsyrmjsjdguy/auth/providers (jinak: vlevo **Authentication** → **Sign In / Providers**).
2. V seznamu způsobů přihlášení klikni na **Email**.
3. Najdi přepínač **Confirm email**. Má být **vypnutý** (šedý).
4. Samotný **Email** musí zůstat zapnutý, jinak se nepřihlásí nikdo. Zapnuté musí být i **Allow new users to sign up** na stejné stránce.
5. Když jsi něco změnil, klikni na **Save**.

### C. Zvýšit limity, aby se dostaly dovnitř všechny třídy
Celá škola na jedné wifi je pro Supabase jedna adresa. Výchozí hodnota je 30 registrací za 5 minut, to nestačí ani na jednu větší třídu.
1. Otevři https://supabase.com/dashboard/project/vatbdklwgsyrmjsjdguy/auth/rate-limits (jinak: vlevo **Authentication** → **Rate Limits**).
2. **Rate limit for sign-ups and sign-ins**: nastav **200** (jednotka je „requests/5 min“). Tohle jsou hlavně nové účty.
3. **Rate limit for token refreshes**: nastav **600**. Podle dokumentace se sem počítá i přihlášení heslem.
4. Ostatní políčka nech být.
5. Klikni na **Save changes**.
6. Asi po týdnu vrať první hodnotu na **60** a druhou na **300**. Vysoký limit zároveň usnadňuje hádání hesel.

I tak pouštěj třídy po jedné, několik minut po sobě. Část limitu platí i pro nával v jednu chvíli a ten se tu nastavit nedá.

### D. Vlastní e-maily (SMTP) nenastavovat
V **Authentication** je i nastavení vlastního odesílání e-mailů (**SMTP**, přesný název položky si nejsem jistý). Nech ho vypnuté, hra ho nepotřebuje. Účty mají uvnitř umělou adresu `…@hrac.gymnasion.app`. Kdyby doména `gymnasion.app` patřila někomu cizímu, chodily by mu odkazy na obnovu hesel hráčů.

---

## Přehled

| Krok | Kdo | Kdy | Co hráči poznají |
|---|---|---|---|
| Před spuštěním: záloha, pak nastavení Supabase (oddíly A–D) | Dominik | dopředu, záloha první | nic |
| 1. Značka v repu, nahrát poslední zkušební verzi a SQL | Claude | dopředu | nic |
| 2. Server: `nr8_server.sql` a předkontrola | Dominik | po záloze, do 17:00 | nic |
| 3. Vyrobit ostrou verzi a pustit kontroly | Claude | těsně před spuštěním | nic |
| 4. Server: `nr8_spusteni.sql` | Dominik | v 18:00 | stará hra přestane ukládat |
| 5. Nahrát novou hru | Claude | hned po tvém „Hotovo“ | do pár minut nová hra |
| 6. Ověřit | oba | hned potom | – |

**Mezera mezi 4 a 5:** odhadem 2–5 minut, záleží na GitHubu. Stará hra se mezitím dá otevřít, ale lety se neuloží a tlačítko Hrát může ohlásit chybu. Kdo měl starou stránku otevřenou krátce předtím, může ji vidět ještě asi 10 minut (prohlížeč si ji pamatuje). Stačí stránku znovu načíst.
Zkrácení: kroky 1–3 hotové dopředu, oba u počítače, spustit ve chvíli, kdy hraje málo lidí.

**Kroky 4 a 5 se nesmí prohodit.** Kdo by novou hru hrál ještě před krokem 4, měl by v zařízení postup, který už se neměl počítat.

---

## Krok 1 – Claude
Nejdřív označí současný stav repozitáře značkou `pred-spustenim-2026-12-24` a nahraje ji na GitHub. Potom nahraje do main složku `test/` (včetně SQL), ale ještě ne ostrou verzi. Až napíše „SQL je na GitHubu“, pokračuj.

## Krok 2 – Dominik: server dopředu (asi 5 minut)
Nejdřív musí být hotová záloha (oddíl A).

1. Otevři https://supabase.com, přihlas se a vyber projekt **Gymnasion**.
2. Vlevo klikni na **SQL Editor**, pak **+** a **New query** (nový prázdný dotaz).
3. V nové záložce prohlížeče otevři: https://raw.githubusercontent.com/dondator/gymnasion/main/test/server/nr8_server.sql
4. Klikni do textu, **Ctrl+A**, **Ctrl+C**. Vrať se do Supabase, klikni do prázdného okna a **Ctrl+V**.
5. Klikni **Run**. Když vyskočí okno o „destructive operations“, potvrď **Run query**.
6. Dole má být: **Hotovo. Noční rozvážka – server krok 8 je nainstalovaný.**
7. Znovu **New query** a stejně vlož a spusť: https://raw.githubusercontent.com/dondator/gymnasion/main/test/server/nr8_predkontrola.sql
8. Uvidíš tabulku s **12 řádky**. Ve sloupci **stav** má být všude **OK**. Jen u řádku 7 nevadí „není“.
9. V řádku 1 je vpravo čas instalace. Musí to být čas, kdy jsi soubor spustil. Když je tam **CHYBA**, vložil jsi starší verzi: počkej 5 minut, znovu načti stránku z bodu 3 a opakuj.
10. Pošli mi obrázek celé tabulky i se sloupcem **podrobnosti**.

**Když je v řádcích 8–12 „ZKONTROLOVAT“:** krok 4 zatím nespouštěj. Nemusí to být díra, jen se na to musím podívat. Tyhle řádky hlídají práva ve staré části databáze.

| Řádek | Co hlídá | Co uděláš |
|---|---|---|
| 8 | hráč si nemůže sám změnit roli nebo jméno | Spusť celý soubor https://raw.githubusercontent.com/dondator/gymnasion/main/test/server/nr8_pojistka_role.sql (New query → vložit → Run). Výsledek: **Hotovo. Pojistka účtů je zapnutá.** Napiš mi to. Řádek 8 pak bude pořád hlásit ZKONTROLOVAT, pojistku nepozná. To je v pořádku. |
| 9 | hráč nečte účty ostatních | Pošli obrázek a počkej na opravu. |
| 10 | všechny tabulky mají ochranu | Pošli obrázek a počkej na opravu. |
| 11 | nepřihlášený nevolá funkce s plnými právy | Pošli obrázek a počkej na opravu. |
| 12 | hráč nevolá staré správcovské funkce | Pošli obrázek a počkej na opravu. |

**Když vyskočí chyba:** nic dalšího nespouštěj a pošli mi celý červený text. Stará hra běží dál. Soubor jde spustit znovu bez škody.
**Když chybí učitelský účet:** postup je v `test/server/NAVOD.md`, oddíl 1, bod 6.

## Krok 3 – Claude: příprava
1. Sloučí poslední změny do `test/`. Pokud se od kroku 2 změnil soubor `nr8_server.sql` (třeba ceny), řekne ti, ať krok 2 zopakuješ.
2. `node test/nastroje/vydani.js`
3. `node test/nastroje/vydani.test.js`, potom s `OSTRA=1` sady test, click, ui, prihlaseni, test34, test29. K tomu plné sady proti `test/`.
4. Commit připravený, **nenahraný**. Napíše „Připraveno, můžeš spustit krok 4“.

## Krok 4 – Dominik: spuštění (1 minuta)
**Než začneš:** obě zálohy uložené v počítači, Confirm email vypnuté, limity zvýšené, předkontrola v pořádku a já jsem napsal „Připraveno“.

1. Supabase → **SQL Editor** → **New query**.
2. Zkopíruj a vlož celý soubor: https://raw.githubusercontent.com/dondator/gymnasion/main/test/server/nr8_spusteni.sql
3. **Run** → **Run query**.
4. Dole má být: **Hotovo. Spuštěno 24.12.2026 …** (datum a čas). Hned mi to napiš.

Co se stane: uloží se záloha, 10 nejlepších ze staré hry jde do Síně slávy a všichni začínají od nuly. **Účty a hesla zůstávají.** Kdo hrál starou verzi, dostane titul Průkopník.

**Když vyskočí chyba:** nezměnilo se nic, stará hra běží dál. Pošli mi celý text a počkej.
**„Nejdřív spusť celý soubor nr8_server.sql“:** zopakuj krok 2 a pak znovu krok 4.
**Když si nejsi jistý, jestli to proběhlo:** klidně spusť soubor znovu. Podruhé nic neudělá, jen ukáže čas spuštění.

## Krok 5 – Claude: nahrání
`git push` a kontrola na GitHubu (záložka **Actions**), že je web nasazený. Napíše „Nová hra je venku“.

## Krok 6 – Ověření
Dominik na telefonu:
1. Otevři https://dondator.github.io/gymnasion/rozvazka.html. Má se ukázat přihlášení **Vánoční rozvážka**, bez štítku „ZKUŠEBNÍ VERZE“.
2. Přihlas se svým hráčským účtem. Hra má začínat od začátku, 0 dárků. V menu je zatím skoro jen Hrát. To je správně, ostatní se odemyká postupně.
3. Odleť jeden let aspoň 10 sekund. Po letu se má ukázat obrazovka s cestou. **Žebříček tam po prvním letu není**, odemkne se až po dokončení Vesnice (nejpozději po 15 letech).
4. V menu má přijít vánoční dárek: **500 dárků, rámeček a titul**. Dostane ho každý jednou za let 24.–26. 12. Po prvním letu se zároveň odemkne Obchod a denní dárek.
5. Nastavení (ozubené kolo) → **Napsat autorovi** → pošli zprávu aspoň o 20 znacích. Má přijít poděkování a 300 dárků.
6. Zavři hru a otevři ji znovu. Postup a dárky tam mají zůstat.
7. Otevři https://tinyurl.com/rozvazka. Má vést na stejnou stránku.
   Kdo otevře zkušební verzi (`/test/`), má v menu vidět okno **Hra už vyšla!** s odkazem na ostrou hru.

Dominik na počítači:
8. Otevři https://dondator.github.io/gymnasion/ucitel.html a přihlas se učitelským účtem. V přehledu má být tvůj let a tvoje zpráva. Tady poznáš, že server lety počítá, i když žebříček ve hře ještě nevidíš.
9. **Zkouška nového hesla:** založ zkušební účet (třeba „Zkouska1“). Na stránce učitele v části **Hráč** mu nastav nové heslo aspoň o 6 znacích a přihlas se jím. V jiném zařízení má tenhle účet nejpozději asi do hodiny skončit.

Když cokoliv z toho nejde, pošli mi obrázek a číslo bodu.

## Po spuštění
- **Jednou týdně záloha:** stejně jako v oddílu A ulož `nr_penize`, `nr_profil` a `nr_postup`.
- **Jednou týdně místo:** bezplatný tarif má 500 MB. Velikost databáze má být v **Reports** → **Database** (přesný název položky si nejsem jistý). Nad 350 MB mi napiš.
- **Před koncem týdne** (neděle večer) se na stránce učitele podívej na lety prvních tří v Rudém měsíci: **Hráč** → **Historie letů**.
- **Asi po týdnu** sniž limity (oddíl C).
- **Zapomenuté heslo:** nové nastav jen studentovi, kterého ověříš osobně nebo ve zprávě z jeho školního účtu v Teams. Cizím heslo neměň.
- **Vánoční kusy** se prodávají do 15. 1. 2027 včetně. Potom je server sám přestane prodávat, kdo je má, tomu zůstanou.
- **Nikdy nespouštěj znovu nulování.** Řádek `delete … 'spusteno'` a po něm `nr8_spusteni.sql` by smazaly postup všem hráčům.

---

## Komu co napsat
- **Stačí stránku znovu načíst.** Kdo má starou hru uloženou na ploše telefonu, dostane novou přes stejnou ikonu. Vypadat ale bude postaru; kdo chce novou ikonu, starou smaže a přidá hru na plochu znovu.
- **Kdo zkoušel zkušební verzi a má ji na ploše:** ať ikonu smaže a otevře nový odkaz. Zkušební verze se po spuštění do žebříčku nepočítá a sama na novou hru upozorní.
- **Nejlíp se hraje z plochy** (celá obrazovka): Sdílet → Přidat na plochu. Hra to hráčům sama nabídne.
- Na iPhonu se po přidání na plochu může být potřeba jednou znovu přihlásit.

## Odkazy pro vlny testu
**Třídy pouštěj po jedné:** pošli odkaz jedné třídě, počkej asi 10 minut, podívej se na stránku učitele, že přibývají účty, a teprve pak pošli další. Ostatní vlny až po třídách.

Posílej přesně tyto odkazy. Značka se uloží při založení účtu, později ji nejde změnit. Kdo už účet má, zůstane „bez značky“.

| Vlna | Odkaz |
|---|---|
| Tvoje třídy | https://dondator.github.io/gymnasion/?z=tridy |
| Zbytek školy (plakát, QR) | https://dondator.github.io/gymnasion/?z=skola |
| Přátelé a rodina | https://dondator.github.io/gymnasion/?z=pratele |
| Cizí lidé, sociální sítě | https://dondator.github.io/gymnasion/?z=verejne |

`tinyurl.com/rozvazka` značku nejspíš nepředá. Kdo přijde přes něj, bude „bez značky“.

---

## Update 1.1 – Rudý měsíc (nová pravidla)

Rudý měsíc má nová pravidla: kolo trvá 2 minuty (4 krajiny po 30 s), začátek je lehký a hra zrychluje s časem letu. Skóre se počítá jinak, proto server potřebuje malou úpravu. **Tabulka Týden a Dnes začne pro všechny od nuly** (staré a nové skóre se nedají porovnat). Nic se nemaže: dárky, postup v příběhu, série dní ani starší týdny se nemění.

Zabere to asi 2 minuty, na počítači.

1. Otevři https://supabase.com, přihlas se a vyber projekt **Gymnasion**.
2. Vlevo klikni na **SQL Editor**, pak **+** a **New query**.
3. V nové záložce prohlížeče otevři: https://raw.githubusercontent.com/dondator/gymnasion/main/test/server/nr9_rudy_mesic.sql
   (Soubor tam bude, až ti napíšu „SQL je na GitHubu“. Má asi 350 řádků.)
4. Klikni do textu, **Ctrl+A**, **Ctrl+C**. Vrať se do Supabase, klikni do prázdného okna a **Ctrl+V**.
5. Klikni **Run**. Když vyskočí okno o „destructive operations“, potvrď **Run query** (soubor jednu starou funkci nahrazuje novou, nic z dat nemaže).
6. Dole má být jeden řádek: **Hotovo. Rudý měsíc: pravidla verze 2, tabulka Týden se počítá od …** a datum pondělí tohoto týdne, 00:00, na konci **Mety týdne: 3.**
7. Napiš mi „Hotovo“ a ten řádek mi pošli. Já potom nahraju novou hru (nebo už je nahraná, viz níž).

**Když vyskočí chyba:** nic dalšího nespouštěj a pošli mi celý červený text. Hra běží dál postaru. Soubor jde spustit znovu bez škody, datum v řádku 6 se podruhé nezmění.

**Místo malého souboru jde pustit i celý `nr8_server.sql`** (jako při spuštění). Udělá totéž a k tomu ostatní funkce přepíše stejnými. Výsledek je pak obvyklé **Hotovo. Noční rozvážka – server krok 8 je nainstalovaný.**

**Na pořadí nezáleží, nic se nerozbije:**
- **Nejdřív SQL, hra až potom** (doporučuju, mezera pár minut): kdo má ještě starou hru, Rudý měsíc si zahraje, ale po letu uvidí „Tento let se nepočítá do žebříčku: Rudý měsíc má nová pravidla. Načti hru znovu.“ Tabulka Týden je prázdná, dokud někdo nepoletí v nové hře. Příběh, dárky a všechno ostatní jede normálně.
- **Nejdřív hra, SQL až potom:** nová hra u Rudého měsíce ukazuje **Bez připojení** a lety neposílá, dokud SQL nespustíš. Hned potom se sama chytí (stačí hru znovu otevřít). Příběh jede normálně.

**Ověření na telefonu (po obojím):**
1. Otevři hru a načti ji znovu. Menu → Rudý měsíc. Vlevo má být tabulka Týden (prázdná nebo s prvními lety), ne „Bez připojení“.
2. Pod odměnami má být: **Tady neplatí: vylepšení, Náskok, Štít · Platí: postava, pohon, stopa, gadget**. Vedle tlačítka Letět je políčko Gadget.
3. Leť. Prvních 10 sekund skoro nic nepřilétá, po 30 sekundách přijde Město, po 2 minutách stuha **Kolo 2**.
4. Po letu má být tvůj řádek v tabulce Týden se stejným skóre, jaké ukázala hra.
5. Mety (viz níž): před startem jsou pod měsícem tři dlaždice Bronz, Stříbro, Zlato a vlevo od Letět žlutý štítek **První let dne +200**. Po letu delším než 20 sekund naskočí karta **První let dne +200** a dárky v Obchodě jsou o 200 vyšší; štítek před dalším startem zmizí.

### Mety týdne a první let dne (součást téhož souboru)

Stejný soubor `nr9_rudy_mesic.sql` zapíná i dvě malé odměny, aby měl hráč důvod letět znovu. Nic dalšího se nespouští.

- **Mety týdne:** podle nejlepšího letu týdne. Bronz = let 60 s (37 200 bodů) → 300 dárků, Stříbro = 150 s (120 000) → 1 000, Zlato = 300 s (330 000) → 3 000. Každá jednou za týden, v pondělí znovu.
- **První let dne:** první platný let Rudého měsíce v daný den (aspoň 20 s) → 200 dárků. Den i týden podle pražského času.
- Dárky připisuje server při ukončení letu, hra je jen ukáže. Neplatný let a let podle starých pravidel nedostane nic; let, který čeká na tvoje schválení (karanténa), dostane odměnu až po schválení.
- **Na pořadí nezáleží:** nová hra se starým SQL mety prostě neukazuje (obrazovka před startem vypadá jako dřív).

**Změna hodnot (jeden řádek, platí hned, hru není potřeba nahrávat):**
- mety: `update public.nr_cfg set v = '[[37200,300],[120000,1000],[330000,3000]]' where k = 'rm_mety';` – dvojice [skóre, dárky] pro Bronz, Stříbro, Zlato. Musí zůstat tři.
- první let dne: `update public.nr_cfg set v = '{"s":20,"d":200}' where k = 'rm_den';` – `s` = nejkratší let v sekundách, `d` = dárky.
- vypnout mety: `update public.nr_cfg set v = '[]' where k = 'rm_mety';` · vypnout první let dne: `d` nastav na 0.

**Kolik kdo dostal** (jen pro kontrolu): `select p.display_name, q.druh, q.castka, q.at from nr_pen_pohyb q join profiles p on p.id = q.user_id where q.druh in ('rmm', 'rmd') order by q.at desc limit 50;` (`rmm` = meta, `rmd` = první let dne).

**Kdyby ses chtěl vrátit ke starým pravidlům:** napiš mi a sám nic nespouštěj. Staré lety v databázi zůstaly; návrat znamená pustit starší verzi souboru SQL a nahrát starou hru.

---

## Návrat ke staré hře (jen v nouzi)
Nejdřív mi napiš. Drobnou chybu opravím rychleji, než bychom hru vraceli.
1. **Dominik:** Supabase → New query → celý soubor https://raw.githubusercontent.com/dondator/gymnasion/main/test/server/nr8_navrat.sql → Run. Výsledek: **Hotovo. Stará hra zase ukládá.**
2. **Claude:** `node test/nastroje/vydani.js --zpet`, commit, push.
3. Starý postup a žebříček se vrátí. Co kdo nahrál v nové hře, zůstane uložené na serveru.

Potom jde novou hru vydat znovu, buď s nulováním, nebo bez něj (návod je v hlavičce `nr8_navrat.sql`). **S nulováním přijdou všichni o postup v nové hře**, proto jen po domluvě se mnou.
