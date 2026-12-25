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
- Rozhodnuto 25. 12. večer: jméno studia Ostrakon Games zůstává (doménu a logo kupovat až po výběru jména hry); start čtvrtek 18. 3. 2027;
  platby jen jako kosmetika s cenou přímo v korunách, žádná kupovaná měna; brány schválené.
- Jméno hry: Dominik chce anglické, zatím nevybrané. Ověření 25. 12. večer (Steam, itch.io, Google Play, App Store, TMview = ÚPV + EUIPO + USPTO…):
  čistá Postman Jet, Parcel Rocket, Rocket Postie, Porch Rocket, Porch Pilot, Parcelnaut; s výhradou Packet Rocket, Parcel Jet;
  obsazená Rocket Courier (hra na Google Play), Rocket Round, Parcel Pilot, Dropjet, Doorstep Dash, Roofhopper, Courier Comet. Domény ověřené nejsou.
  Tabulka je v plánu studia (oddíl „Ověření anglických jmen“).
- Známky Ostrakon (TMview 25. 12.): žádná česká ani unijní; jen USA (nábytek, třída 20). Blízké: OSTRACON (LY/LINE, USA/JP/KR, třídy 9/42)
  a přihláška OstraconAI u EUIPO (2026, třídy 9/35/41/42). Před nákupem domény potvrdit ručně v databázi ÚPV.
- Stránka cesty: stav se dá změnit i bez přestavby, úpravou `<script id="state">` přímo v artefaktu (25. 12. tak odškrtnuto studio.nazev.1, f1.jmeno.0, f1.jmeno.6).
- Hráči k 25. 12. večer: hru dostali jen dva kamarádi (jeden hrál, kladná odezva). Kolegům ji Dominik posílat nechce. Hlavní zdroj hráčů pro bránu 1 je ukázka ve třídách 4.–6. 1.
