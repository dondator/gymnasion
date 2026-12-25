# Návrhy na leden (25. 12. 2026, čeká na Dominikovo ano)

Tři věci z fronty, které navazují na nový obchod. Nic z toho není postavené. U každé je dole jedna věc k rozhodnutí.

## 1. Zásobní postavy: jedna týdně, samo od serveru

V zásobě je hotových 8 postav (Lyžař, Polárnice, Anděl, Mikuláš, Kuchař, Zajíc, Včela, Kuře), 3 pohony (Balon, Ohňostroj, Motýl) a 2 stopy (Květy, Noty).

Dnes by každé vydání znamenalo update hry a SQL v Supabase. Návrh: data vydání uložit jednou na server (`nr_cfg`), hra se zeptá a kus sama ukáže, až přijde jeho den. Dominik pustí SQL jednou, pak už nic.

| Kdy (pátek 17:00) | Co vyjde | Poznámka |
| --- | --- | --- |
| 1. 1. | Lyžař | zimní, začátek roku |
| 8. 1. | Polárnice + pohon Balon | |
| 15. 1. | Anděl | poslední den prodeje vánočních kusů |
| 22. 1. | Kuchař + pohon Ohňostroj | |
| 29. 1. | Mikuláš | rozloučení s vánoční verzí |
| únorový kabát | Zajíc, Včela, Kuře, Motýl, Květy, Noty | jarní kusy se hodí k městečku |

V den vydání má nový kus v Šatně štítek „Nové" a dostane se do dnešních karet. Ceny se určí podle vzácnosti stejně jako u šesti postav ze spuštění (5 000 až 36 000).

**K rozhodnutí:** pátek 17:00, nebo jiný den?

## 2. Úrovně gadgetů

Každý gadget má 3 úrovně. Vyšší úrovně jsou drahé a kupují se v Dílně stejným sloupcem jako vylepšení. Do letu jde dál jen jeden gadget.

| Gadget | Úroveň 1 | Úroveň 2 | Úroveň 3 |
| --- | --- | --- | --- |
| Pytel navíc | 2× dárky, při nárazu ztratíš 100 % | ztratíš 75 % | ztratíš 50 % |
| Vánoční hvězda (komíny) | 3× | 5× (dnešek) | 8× |
| Teplé rukavice (těsné průlety) | 3× | 5× (dnešek) | 8× |
| Bomba | 1 překážka za let (dnešek) | 2 | 3 |
| Magnetická čepice | kratší magnet | dnešní | delší |
| Kouzelný zvoneček | bonus v každém druhém úseku | v každém (dnešek) | v každém a nikdy dvakrát stejný |
| Péřová bunda | slabší zpomalení pádu | dnešní | silnější |

Ceny: úroveň 1 za dnešní cenu gadgetu (4 000 až 10 000), úroveň 2 asi trojnásobek, úroveň 3 asi osminásobek. Přesná čísla u čepice a bundy je potřeba nejdřív změřit botem, aby úroveň 3 nerozbila obtížnost roku 4 (ten má zůstat o umu).

**K rozhodnutí:** u pěti gadgetů je dnešní síla až úroveň 2. Kdo už gadget koupil, dostane úroveň 2 zdarma (nikomu se nic nezhorší), nebo má být dnešní síla úroveň 1 a vyšší úrovně budou silnější než dnes?

## 3. Záchranný kód k heslu

- Každý hráč dostane osmimístný záchranný kód. Nový hráč ho uvidí hned po registraci, stávající jednou v menu. Okno říká: „Vyfoť si ho nebo opiš. Bez něj ti heslo vrátí jen autor hry."
- Na přihlášení přibude „Zapomenuté heslo": přezdívka, záchranný kód, nové heslo.
- Kdo kód nemá: žák napíše Dominikovi v Teams, ten na učitelské stránce vytvoří jednorázový kód (platí 24 hodin) a pošle mu ho. Hráč ho zadá do stejného formuláře.
- V Nastavení přibude Změnit heslo (staré a nové) a Nový záchranný kód.
- Ochrana: kód je na serveru uložený jen jako otisk, nejvýš 5 pokusů za hodinu na přezdívku, po změně hesla se odhlásí všechna zařízení.
- Cizí člověk bez kódu heslo nezíská. To je cena za to, že hra nechce e-mail.

Potřebuje: jeden SQL krok, dvě nová okna (obrázky ke schválení předem) a úpravu přihlašovací stránky.

**K rozhodnutí:** stačí takhle bez e-mailu, nebo má být e-mail nepovinná možnost při registraci?
