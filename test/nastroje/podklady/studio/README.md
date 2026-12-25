# Studio Ostrakon Games – podklady (od 25. 12. 2026)

- Plán studia (cíl, brány, fáze, harmonogram, pravidla, rozpočet, rizika, rozhodnutí): https://claude.ai/artifact/EANAvJkFvPoRoAV7Mpt9Va
- Vizuální cesta s odškrtáváním: https://claude.ai/artifact/F68rFweaNzo57HPBRrfEpj
- Research se zdroji: soubor „Jak prosadit malou webovou hru.md“ (Dominik ho dostal v chatu 25. 12. 2026).

## Stránka cesty

Zdroj je ve složce `cesta/`: `plan.py` (data: části, kroky, položky) → `python3 plan.py && python3 build.py` → `index.html`.
Stránka si odškrtnutí ukládá sama do sebe (schopnost `artifact`), takže stav v artefaktu je novější než `state.json` tady.
Před každým přestavěním: přečíst z artefaktu aktuální `<script id="state">`, uložit ho jako `state.json`, v `plan.py` nepřepisovat `done`
(řádek s `json.dump(... state.json ...)` při úpravě plánu vynechat), a teprve potom sestavit a nahrát jako novou verzi téhož artefaktu.
Nové položky přidávat na konec kroku, aby se neposunula id už odškrtnutých.

## Rozhodnutí z 25. 12. 2026

- Hlavní cíl: co nejvíc hráčů, kteří se vracejí; vedlejší: hra si vydělá na provoz. Night of the Herms pozastavená.
- Asi 10 hodin týdně, strop 3 000 Kč do konce února. Reklama až po bráně 2, platby až po bráně 3.
- Vánoční verze = tichý test bez plateb. Veřejný start nevánoční verze: návrh čtvrtek 18. 3. 2027 (čeká na potvrzení).
- V propagaci Dominikův hlas, ne tvář; smí zaznít, že je učitel. AI se přiznává předem.
- Rozhodnuto 25. 12. večer: jméno studia Ostrakon Games zůstává (známky u ÚPV a EUIPO ještě ověřit, doménu a logo kupovat až potom); start čtvrtek 18. 3. 2027;
  platby jen jako kosmetika s cenou přímo v korunách, žádná kupovaná měna; brány schválené.
- Jméno hry: Dominik chce anglické, zatím nevybrané. Z první kontroly bez nalezené kolize: Rocket Courier, Postman Jet, Parcel Pilot, Rocket Round, Dropjet.
  Chybí kontrola App Storu a rejstříků známek u všech jmen.
- Hráči k 25. 12. večer: hru dostali jen dva kamarádi (jeden hrál, kladná odezva). Kolegům ji Dominik posílat nechce. Hlavní zdroj hráčů pro bránu 1 je ukázka ve třídách 4.–6. 1.
