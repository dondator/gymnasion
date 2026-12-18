# Noční rozvážka – návrh serveru (krok 8)

18. 12. 2026 · jen návrh, nic není postavené ani změněné. Obrázky jsou ve stejné složce.

| Obrázek | Co ukazuje |
|---|---|
| tydenni-zebricek.png (+ -844.png pro telefon) | žebříček se záložkami Týden / Dnes / Celkem, odpočet, odměny, vlastní řádek |
| odmena-tydne.png | okno „Výsledky týdne“ po uzávěrce s odměnou k vyzvednutí |
| profil-cizi.png (+ -844.png) | karta jiného hráče: jen základ, rámeček, titul |
| statistiky-top3.png | statistiky s kolečky 1 / 2 / 3 |
| ucitel.png | stránka pro učitele |

Postavy v obrázcích jsou jen zjednodušené hlavičky. Ve hře se kreslí skutečná postava s pohonem jako dnes. Písmo Baloo 2 se tu nenačetlo, místo něj je podobné písmo Poppins.

---

## a) Co server umí dnes

- **Účty:** přezdívka a heslo, blokování hráče, nouzová brzda registrace.
- **U každého hráče:** rekord, kapitola, rok a celý postup z prohlížeče. Ostrá hra posílá postup na server každých 5 s. Po přihlášení si stáhne novější verzi, vyhrává zařízení s víc lety.
- **Žebříček Celkem a Dnes:** 50 nejlepších a vlastní řádek, u každého jeho postava.
- **Po letu:** server uloží skóre a vrátí pořadí před letem a po něm, kdo je nad hráčem a koho přeskočil.
- **Deník letů:** u každého letu skóre a délka. Mezi dvěma lety musí uběhnout aspoň 2 s.
- **Strop skóre:** je nastavený podle kapitoly, ale pro staré skóre.
- **Záloha:** každou noc ve 3:00 se postup všech hráčů uloží (plánovač už běží) a jde obnovit.
- **Tvoje příkazy v SQL Editoru:** přehled hráčů, historie letů, smazání skóre, blokování, nové heslo, záloha, obnova.

**Co chybí nebo nesedí k nové hře:**

1. Zkušební verze na server zatím nic neposílá, ani lety, ani postup.
2. Server nezná úseky. Strop skóre počítá s pevnými odměnami za kapitoly, takže by pustil až 770 000, i když nová hra má na konci 4. kapitoly 285 000 (a pak roky).
3. Délku letu hlásí hra, takže jde podvrhnout.
4. Postup v prohlížeči (dárky, úroveň, medaile) si hráč může přepsat z konzole a server ho uloží.
5. Týden, úroveň, série, rámečky, tituly a odměny server vůbec nezná.
6. Žebříček ve hře už počítá s úrovní každého hráče (hvězda v řádku), server ji ale neposílá. Proto hvězdu dnes vidíš jen u sebe.
7. Okno po letu bere 50 nejlepších. Kdo je 80., okolí v něm nemá a hra si ho skládá jen z kousků.
8. Příznak „stopa Korunky za 1. místo v týdnu“ ve hře zatím není. Medaile mají příznaky jen pro Zombíka, zlatého Santu, titul a legendární pohon.

## b) Co přibude (každá věc jednou větou)

Nové věci dostanou nová jména. Ostrá hra tak až do spuštění běží beze změny na starých.

**Tabulky**
- **Profil hráče:** jeden řádek na hráče s tím, co vidí ostatní (úroveň, série, rekord, nejdál, postava, rámeček, titul), a s počtem výher a kosmetikou za výkon.
- **Lety:** u každého letu čas startu a konce podle serveru, odkud hráč startoval a kam doletěl, skóre spočítané serverem, souhrn sběru, souhrn mačkání a stav (v pořádku / karanténa / odmítnut).
- **Výsledky dnů a týdnů:** po uzávěrce se zapíše pořadí, postup a odměna.
- **Odměny k vyzvednutí:** dárky, rámeček, stopa nebo titul, dokud si je hráč nevyzvedne. Nepropadají.
- **Statistiky:** součty za všechny lety, které server počítá sám ze souhrnů letů. Z nich vznikají kolečka 1 / 2 / 3.
- **Záloha postupu:** celý postup z prohlížeče kvůli víc zařízením, stejně jako dnes v ostré hře.

**Funkce**
- **Start letu:** hra serveru ohlásí, že let začal, a dostane číslo letu. Čas měří server.
- **Konec letu:** hra pošle, kam doletěla, a souhrn letu. Server spočítá skóre sám, zkontroluje ho a vrátí pořadí, okolí (dva nad hráčem, dva pod ním) a koho hráč přeskočil.
- **Žebříček:** záložky Dnes, Týden a Celkem. Ukazuje 10 nejlepších a okolí hráče, u každého úroveň, postavu, rámeček a korunku vítěze dne.
- **Karta hráče:** vrátí jen základ jiného hráče.
- **Uložení profilu:** hráč si vybere rámeček a titul a server ověří, že je má odemčené.
- **Uzávěrka:** každou půlnoc uzavře den, v pondělí v 0:00 i týden a rozdá odměny. Běží na stejném plánovači jako noční záloha. Kdyby se nespustila, provede se při prvním letu po půlnoci.
- **Odměny:** hra se zeptá, co čeká, a hráč odměnu vyzvedne. Každá jde vyzvednout jen jednou.
- **„Nej“ ve statistikách:** u každé hodnoty vrátí, jestli je hráč 1., 2. nebo 3. na serveru.
- **Příznaky kosmetiky za výkon:** server pošle seznam toho, co si hráč zasloužil výsledky (stopa Korunky, rámečky, tituly). Hra je podle něj odemkne.
- **Funkce pro učitele:** fungují jen pro tvůj účet a slouží stránce pro učitele.

**Skóre počítá server.** Skóre C je jen postup, takže ho jde přesně spočítat z roku, úseku a vteřin v úseku. Hra proto posílá, kam doletěla, ne číslo skóre. Tabulka hodnot úseků (dnes 10 000 až 42 000) bude na serveru i ve hře. Když ji bot v kroku 6 přeladí, musí se změnit na obou místech najednou.

## c) Návrh odměn

**Jak velké odměny jsou:** za hodinu hraní hráč nasbírá zhruba 4 000–8 000 dárků (bronzová medaile za 4 000 dárků přijde po 30–60 min). Denní dárek dá za týden 1 200, postavy stojí 1 000–25 000.

Nejlepší hráč týdne dostane zhruba tolik, kolik nasbírá za půl hodiny až hodinu hraní. Za 4 týdny Vánoc si tak přivydělá na dražší postavu, ale hraní dál zůstane hlavním zdrojem dárků. Kdo hraje jen trochu, dostane aspoň odměnu za účast.

### Týden (uzávěrka v pondělí v 0:00)
| Místo | Dárky | Navíc |
|---|---|---|
| 1. | 4 000 | stopa **Korunky** natrvalo, zlatý rámeček na celý další týden, titul Vítěz týdne |
| 2. | 2 500 | stříbrný rámeček na další týden |
| 3. | 1 500 | bronzový rámeček na další týden |
| 4.–10. | 600 | – |
| Účast (každý, kdo hrál aspoň 3 různé dny v týdnu) | 200 | – |

### Den (uzávěrka o půlnoci)
| Místo | Dárky | Navíc |
|---|---|---|
| 1. | 300 | korunka u jména celý další den, po první výhře titul Vítěz dne |
| 2. | 200 | – |
| 3. | 100 | – |

Za účast v dni se nic nedává, to už dělá denní dárek. Při stejném postupu je výš ten, kdo ho dosáhl dřív. Plán počítal s hvězdami za umístění. Navrhuju místo nich dárky, aby hvězdy dál přicházely jen z misí. Hráč se 100 hráči by týdně dostal dohromady asi 20 000 dárků, to hospodářství hry nerozhodí.

### Rámečky (8)
| Rámeček | Za co | Platí | Ověří server? |
|---|---|---|---|
| Průkopník (zelený) | hrál před restartem | natrvalo | ano |
| Jiskra | série 3 dny | natrvalo | ano |
| Plamen | série 7 dní | natrvalo | ano |
| Oheň | série 14 dní | natrvalo | ano |
| Zlatý / stříbrný / bronzový věnec | 1. / 2. / 3. místo v týdnu | celý další týden | ano |
| Polárka (ledová) | drží 1. místo v Celkem | dokud ho drží | ano |
| Santa je doma | dohraná hra | natrvalo | ano |
| Hvězdář | úroveň 10 | natrvalo | jen zčásti, úroveň hlásí hra |

### Tituly (10)
| Titul | Za co | Ověří server? |
|---|---|---|
| Nováček | výchozí | – |
| Průkopník | hrál před restartem | ano |
| Městský kurýr | dokončené Velkoměsto | ano |
| Santův pomocník | dohraná hra | ano |
| Veterán Vánoc | dokončený rok 3 (ve hře už je jako příznak „titul“) | ano |
| Vítěz dne | aspoň 1 vyhraný den | ano |
| Vítěz týdne | aspoň 1 vyhraný týden | ano |
| Šampion | 3 vyhrané týdny | ano |
| Věrný | série 14 dní | ano |
| Sběratel | 25 z 34 medailí | jen zčásti, medaile hlásí hra |

Navíc jeden jedinečný titul **Legenda** pro hráče, který před restartem doletěl nejdál (podle plánu „hráč, který doletěl nejdál, dostane speciální“).

Titul je vidět jen u vlastního řádku a na kartě hráče. Rámeček je vidět všude, kde je postava.

## d) Ochrana proti podvádění

Hru v prohlížeči nejde zabezpečit úplně. Kdo si hru upraví tak, aby do ničeho nenarážel, a pak opravdu letí, vypadá jako dobrý hráč. Cílem je, aby šlo podvádět jen pracně a aby se to dalo poznat.

| Úroveň | Co dělá | Co chytí | Co nechytí | Práce |
|---|---|---|---|---|
| **Lehká** | Skóre počítá server z postupu. Úseky se odemykají jen po jednom, start jen z odemčeného úseku. Nejvýš 1 let za 2 s. Statistiky letu mají strop. Sérii dní počítá server z letů. | Přepsané skóre z konzole, přeskočené úseky, upravený postup v prohlížeči kvůli žebříčku | Podvržený let poslaný bez hraní (stačí počkat a poslat „doletěl jsem do 3.2“) | malá, je to součást přestavby |
| **Střední (doporučuju)** | Vše z lehké. K tomu start letu se hlásí serveru a ten měří čas. Postup musí odpovídat uplynulému času (úsek trvá 40 s, odečte se náskok a malá rezerva). Číslo letu jde použít jen jednou. Hra posílá souhrn mačkání: počet stisků, jak moc se liší, nejrychlejší reakce. Podezřelé lety jdou do karantény. | Všechno výše, zrychlenou hru, lety poslané z konzole, nafouknuté statistiky, let bez jediného stisku, nelidsky pravidelné mačkání (část botů a AI) | Upravenou hru, kterou někdo opravdu proletí; chytrého bota s lidským mačkáním | střední, asi o čtvrtinu víc práce na serveru |
| **Přísná** | Vše ze střední. K tomu server přidělí každému letu rozmístění překážek, hra pošle záznam všech stisků a lety prvních 10 v týdnu se před výplatou přehrají a ověří. | Skoro všechno včetně nesmrtelnosti | Jen opravdu dobrého bota | velká: hra by se musela přepsat tak, aby šla přesně přehrát (dnes používá náhodu a plynulý čas všude), riziko nových chyb před Vánoci |

**Doporučení: střední.** Pro jednu školu stačí. Karanténa je filtr, ne důkaz, proto o ní rozhoduješ ty. Lety v karanténě se do Týdne a Dne nepočítají, dokud je neschválíš. Lety, které jsou nemožné (rychlejší než čas), server rovnou odmítne. Do karantény jde let, který:
- trvá přes 60 s bez jediného stisku,
- má podezřele pravidelné mačkání,
- má reakce rychlejší než 80 ms,
- nebo je víc než 40 letů za hodinu.

Prahy doladím na skutečných datech.

## e) Data hráčů při přechodu

**Rozhodnuto:** při spuštění začínají všichni od nuly, účty a přezdívky zůstávají.

| Co | Návrh | Riziko |
|---|---|---|
| Rekordy ze starého skóre | Nejdou srovnat s novým, proto se nepřenášejí. Před vynulováním se udělá záloha a „Síň slávy 1. verze“ (10 nejlepších, jak daleko došli), kterou uvidíš na stránce pro učitele. Kdo měl aspoň 1 let, dostane rámeček a titul Průkopník. Kdo doletěl nejdál, dostane titul Legenda. | Žádné, když se nejdřív udělá záloha. Je to první řádek spouštěcího SQL. |
| Postup jen v prohlížeči (ostrá hra) | Hra po aktualizaci jednou smaže starý postup v zařízení (stejný mechanismus jako reset 1. ročníku 16. 12.). Server smaže uložený postup. | Starý otevřený panel nebo stará verze z mezipaměti by mohla poslat starý postup zpátky. Proto server přijme jen uložení s novým označením verze a starou funkci pro odeslání letu při spuštění vypne. Starší hra pak napíše „Aktualizuj hru“. |
| Zkušební verze | Zkušební postup (xm:T-…) se po spuštění nepoužije. Testovací lety na novém serveru spouštěcí SQL smaže. | Testeři o testovací postup přijdou, to je v pořádku. |
| Víc zařízení | Server je pánem postupu (odemčené úseky, rok), rekordu, výher, kosmetiky za výkon a série. Zbytek (dárky, vylepšení, mise, úroveň, medaile) se jako dnes v ostré hře zálohuje na server celý a po přihlášení se vezme novější verze (víc letů). | Kdo hraje současně na dvou zařízeních, na tom s menším počtem letů přijde o dárky od posledního uložení. Na školních počítačích se musí odhlašovat. Úroveň a medaile zůstávají v prohlížeči, server u nich hlídá jen rozumné tempo (úroveň nejvýš +5 za den). |

### Bez internetu (rozhodnuto)
- Hra se spustí i bez připojení, protože ji má zařízení uloženou.
- Lety bez připojení se počítají jen v zařízení: dárky, mise, úroveň, statistiky a postup na mapě.
- Do žebříčků ani do rekordu na serveru se nepočítají, protože je server nemůže ověřit. Hráč to vidí v okně po letu: „Bez připojení – let se nepočítá do žebříčku.“
- Po obnovení připojení se odešle záloha postupu.
- Riziko: kdo bez připojení odemkne další úsek, nemá ho odemčený na serveru. Lety z tohoto úseku se pak nepočítají, dokud ho znovu nedoletí s připojením. Hra mu to napíše.

## f) Stránka pro učitele (obrázek ucitel.png)

Samostatná stránka test/ucitel.html, přihlášení učitelským účtem (e-mail a heslo). Data vidí jen účet s rolí učitel.

- **Čísla nahoře:** počet hráčů, kolik jich hrálo dnes a tento týden, kolik % se vrátí další den a po týdnu.
- **Karanténa:** jméno, srozumitelný důvod, tlačítka Schválit, Smazat let a Blokovat.
- **Kde lety končí:** graf podle 12 úseků, ukáže, kde je hra moc těžká.
- **Výsledky týdne:** pořadí, výplaty a kdo si odměnu už vyzvedl. Pod tím Síň slávy 1. verze.
- **Účty:** nové nahoře, datum založení, počet letů a jak daleko hráč je. Upozornění na možné dvojí účty (podobné jméno, založené ve stejný den, málo letů).
- **U hráče:** nové heslo, zablokovat a odblokovat, smazat skóre, historie letů.
- **Nastavení:** registrace zapnout a vypnout, ruční záloha. Obnova ze zálohy zůstane jen v SQL Editoru, aby nešla spustit omylem.

## g) Co musíš udělat sám

Nikdy nebudu chtít heslo k databázi ani tajný klíč. Všechno je v SQL souborech, které spustíš ty. Celý server napíšu a vyzkouším předem, abys SQL spouštěl jen dvakrát.

**1. Při stavbě (jednou):**
1. Supabase → SQL Editor → New query → vlož celý soubor `nr8_server.sql` → Run.
2. Když se zeptá na „destructive operations“, dej Run query. Nic se nemaže, jen přidává.
3. Poslední řádek výsledku musí napsat „Hotovo“. Pošli mi ho, nebo chybu, kdyby nějaká byla.
4. Učitelský účet: spusť `select display_name from profiles where role = 'teacher';`
   - Když nic nevrátí: Authentication → Users → Add user → tvůj e-mail a silné heslo → zaškrtni Auto Confirm User. Pak spusť jeden řádek, který ti pošlu.
5. Plánovač nemusíš nastavovat. Běží od kroku 7b kvůli záloze a uzávěrky se přidají v tomtéž souboru.
6. Vyzkoušej zkušební verzi a stránku pro učitele podle seznamu, který ti pošlu.

**2. V den spuštění:**
1. Spusť `nr8_spusteni.sql`. Udělá zálohu, Síň slávy, rozdá Průkopníky a Legendu, vynuluje skóre a postup a vypne staré odesílání letů.
2. Hned potom nahraju ostrou verzi. Mezi tvým SQL a nahráním hry by neměla být hodina hraní.
3. Řekni studentům, ať hru jednou znovu načtou.

**Co udělám bez tebe:** napíšu SQL a vyzkouším ho na místní kopii databáze s podvrženým serverem (nástroje jsou v balíčku). Udělám hru, stránku pro učitele, kontroly a návod. Dokud to neschválíš, nic nenahraju do ostré hry.

## h) Rozhodnutí (uživatel 18. 12. schválil: postup za týden, odměny ano, ochrana střední, výplata sama, full reset se Síní slávy, záloha postupu ano)

1. **Podle čeho se řadí Týden a Dnes?**
   - **Doporučuju:** podle postupu za týden nebo den (kolik skóre hráč přidal). Šanci má každý, i nováček. Kdo je daleko, má svou slávu v Celkem.
   - Druhá možnost je nejlepší skóre v týdnu. Pak by ale nahoře byli každý týden ti samí, protože skóre je postup.
2. **Souhlasíš s výší odměn z části c?** Doporučuju ano, jak jsou. Silnější motivace jde udělat jedním číslem (všechno ×2).
3. **Jak přísná má být ochrana?** Doporučuju střední.
4. **Mají se odměny vyplácet samy?** Doporučuju ano, samy v pondělí v 0:00. Lety v karanténě se nepočítají, dokud je neschválíš. Druhá možnost je výplata až po tvém kliknutí na stránce učitele, ale pak to bez tebe nikdo nedostane.
5. **Co se starými výsledky při restartu?** Doporučuju Síň slávy na stránce učitele, rámeček a titul Průkopník pro každého, kdo hrál, a titul Legenda pro toho, kdo doletěl nejdál.
6. **Víc zařízení:** zálohovat celý postup na server a brát novější verzi? Doporučuju ano, jako dnes v ostré hře. Kódy uložení zůstanou jako záloha.

## i) Pořadí stavby a velikost

| Část | Co | Model | Velikost |
|---|---|---|---|
| 8a | SQL: tabulky, start a konec letu, výpočet skóre, kontroly, žebříček Dnes / Týden / Celkem, karta hráče, záloha postupu. Zkoušky na místní databázi. | Fable | velká |
| 8b | Hra: hlášení startu a konce letu, souhrn mačkání, ukládání postupu, žebříček se 3 záložkami a odpočtem, okolí po letu, karta cizího hráče | Opus | střední |
| 8c | Uzávěrky a odměny (SQL), okno Výsledky týdne, výběr rámečku a titulu v profilu, stopa Korunky, korunka vítěze dne | Fable SQL, Opus hra | střední |
| 8d | Kolečka 1 / 2 / 3 ve statistikách | Opus | malá |
| 8e | Stránka pro učitele | Opus | střední |
| 8f | Spouštěcí SQL (restart, Síň slávy, Průkopníci) a zkouška celého přechodu na kopii dat | Fable | malá, ale pečlivá |

SQL z částí 8a, 8c a 8e se napíše dohromady, takže ho spouštíš jednou (krok g1). Část 8f se spouští až při spuštění. Celkem odhaduju 3–4 delší pracovní sezení. Nejdřív musí být hotové 8a, na něm stojí všechno ostatní.
