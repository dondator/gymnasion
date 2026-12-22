# Server Noční rozvážky – návod krok za krokem

Všechno spouštíš ty v Supabase. Nikdy nepotřebuju heslo k databázi ani tajný klíč.

| Soubor | Kdy | Co udělá |
|---|---|---|
| `nr8_server.sql` | teď, jednou (opakovat jde bez škody) | Přidá nový server. Ostrá hra běží dál beze změny. |
| `nr8_spusteni.sql` | až v den spuštění nové verze | Záloha, Síň slávy, Průkopník a Legenda, úplný restart, vypnutí staré verze. |

## 1. Teď: nainstalovat nový server

1. Otevři https://supabase.com → projekt **vatbdklwgsyrmjsjdguy** → vlevo **SQL Editor** → **New query**.
2. Otevři soubor `test/server/nr8_server.sql` (na GitHubu tlačítko **Raw**), označ všechno a zkopíruj.
3. Vlož do SQL Editoru a klikni **Run**.
4. Když se objeví okno „destructive operations“, klikni **Run query**. Nic se nemaže, jen se přidávají nové věci.
5. Dole musí být jeden řádek: **„Hotovo. Noční rozvážka – server krok 8 je nainstalovaný.“** Když tam je chyba, pošli mi ji celou.
6. Zkontroluj, že máš učitelský účet. Spusť v nové záložce jen tento řádek:

   `select display_name from public.profiles where role = 'teacher';`

   - Když vrátí tvé jméno, je to hotové.
   - Když nevrátí nic:
     1. Jdi do **Authentication → Users → Add user → Create new user**.
     2. Zadej svůj e-mail a silné heslo a zaškrtni **Auto Confirm User**.
     3. Pak v SQL Editoru spusť (s tvým e-mailem):

        `insert into public.profiles(id, role, display_name, login_slug) select id, 'teacher', 'Učitel', 'ucitel' from auth.users where email = 'TVUJ@EMAIL.cz';`

**Plánovač:** uzávěrky dnů a týdnů a noční zálohu nastaví soubor sám, protože plánovač běží od kroku 7b. Když by ve výsledku byla hláška „Plánovač není dostupný“:
1. Jdi do **Database → Extensions**, vyhledej **pg_cron** a zapni ho.
2. Spusť soubor znovu.

I bez plánovače se uzávěrka udělá sama při prvním letu po půlnoci.

**Rudý měsíc (týdenní soutěž):** stejný soubor přidá lety Rudého měsíce a při prvním spuštění přepne měřítko Týdne a Dne
na „nejlepší let Rudého měsíce“ (odměny týdne a dne se pak počítají z něj; Celkem zůstává podle klasické hry).
Kdybys někdy chtěl zpátky dřívější měřítko, stačí jeden řádek: `update public.nr_cfg set v = '"posun"' where k = 'meritko';`
(další zálohy: `"soucet"`, `"top10"`, `"forma"`; zpět na Rudý měsíc `'"rm"'`).

**Dárky a nákupy (K30, 21. 12.):** stejný soubor přidá peněženku hráče na serveru (dárky, koupené kusy, vylepšení).
Jakmile ho spustíš, přihlášení hráči uvidí ve hře zůstatek ze serveru – na začátku 0 – a obchod bez internetu bude zavřený.
Stropy jsou v `nr_cfg` a jdou změnit jedním řádkem, např. denní strop dárků z letů bez připojení:
`update public.nr_cfg set v = '5000' where k = 'pen_off_den';` (výchozí 4000; strop letu `pen_let_s` = 18 dárků za sekundu + `pen_let_k` = 200).

**Zpětná vazba a značka zdroje (K34, 22. 12.):** stejný soubor přidá zprávy „Napsat autorovi“, známky „Baví tě to?“, odměnu za první zprávu
(300 dárků a titul Rádce, jednou za účet) a nové části stránky pro učitele. Nic zvlášť nespouštíš. Spuštění (krok 3) zprávy, známky ani značky nemaže.
- Limity: `update public.nr_cfg set v = '10' where k = 'ohl_den';` (zpráv za den, výchozí 5; celkem na účet `ohl_celkem` 30; dárky za první zprávu `ohl_darky` 300).
- **Odkaz pro každou skupinu testu:** za adresu přihlašovací stránky přidej `?z=slovo`, např. `…/test/?z=trida-2a`. Jen malá písmena bez háčků, číslice
  a pomlčka, nejvýš 16 znaků. Kdo si přes odkaz založí účet, je v přehledu učitele pod touhle značkou. Později ji nejde změnit, starší účty jsou „bez značky“.

## 2. Zkoušení (zkušební verze)

Zkušební verze začne nový server používat sama, jakmile ho najde. Než spustíš krok 1, hraje se jako dnes, jen v zařízení. Lety ze zkoušení se při spuštění smažou.

## 3. Den spuštění

1. Řeknu ti, kdy je nová verze připravená k nahrání.
2. V SQL Editoru spusť nejdřív znovu celý `test/server/nr8_server.sql` (poslední verzi), pak celý `test/server/nr8_spusteni.sql` → **Run** → **Run query**.
   Spuštění vynuluje i peněženky – všichni začnou s 0 dárky a bez koupených věcí.
3. Výsledek musí být **„Hotovo. Spuštěno …“**. Pošli mi ho a já hned nahraju novou verzi hry.
4. Řekni studentům, ať hru jednou znovu načtou.

Podruhé už soubor nic neudělá, má pojistku.

**Kdyby bylo potřeba vrátit starou verzi** (jen v nouzi):
```
grant execute on function public.submit_flight(text, int, int, int, int) to authenticated;
grant insert (user_id, game, data), update (user_id, game, data) on public.game_progress to authenticated;
```

## 4. Užitečné příkazy (SQL Editor, vždy jen jeden řádek)

| Příkaz | Co dělá |
|---|---|
| `select public.nr_uzaverka();` | uzavře dny a týdny, které ještě nejsou uzavřené |
| `select * from public.nr_cfg;` | ukáže všechna čísla (odměny, prahy karantény) |
| `update public.nr_cfg set v = '[25000,15000,10000,4000,4000,4000,4000,4000,4000,4000]' where k = 'odm_tyden';` | změní odměny týdne |
| `select public.nr_zaloha('poznámka');` | ruční záloha nových dat |

Přehled, karanténa, nové heslo a blokování jsou na stránce pro učitele.
Přihlášení po spuštění `nr8_server.sql` rozliší „Tuhle přezdívku neznám.“ a „Špatné heslo.“ (do té doby píše obojí najednou).

## 5. Pro mě: místní zkouška (Linux, PostgreSQL 16)

```
PGHOST=/tmp/pg8 PGPORT=5455 sh test/server/test/spust.sh
```

Zkouška udělá tohle:
- Vytvoří databázi `nr8_test` a v ní kopii Supabase a ostré databáze (`test/zaklad.sql`).
- Dvakrát nainstaluje `nr8_server.sql` a ověří, že se existující objekty ostré hry nezměnily (funkce, tabulky, sloupce, práva, politiky, spouštěče).
- Projde scénář `test/scenar.sql`: skóre, odemykání, kontrolu času, karanténu, žebříčky, kartu, profil, postup, učitele, uzávěrku a odměny.
- Ověří spuštění (`test/spusteni.test.sql`).
- Porovná výpočet skóre hry a serveru (`test/skore.test.js`).

Když se změní tabulka úseků **SV** nebo **Y16** ve hře, `skore.test.js` selže. Pak je potřeba upravit `nr_cfg` (`sv`, `y_r0`, `y_rk`) jedním `update`.
