# Poslední zásilka (pracovní název) – čti jako první

Nová hra, ne přestavba Vánoční rozvážky. **Hlavní zdroj je dokument:** https://claude.ai/artifact/11JYzpCMVuokP5axKSkrFj
(příběh, pravidla světa, ovládání, režimy, Steam, co je rozhodnuto a co čeká). Rozhodnutí zapisuj tam, ne sem.

- `obrazky/` – schválený styl A (v `styly.jpg` první), sedm čtvrtí, ukázka cutscény.
- `kresba/s.js` – kreslicí knihovna (canvas): `dum`, `panel`, `sklo`, `jerab`, `dron`, `kur` (kurýr), `glow`, `fog`.
  Palety a scény v `ctvrti.html`, `styly.html`, `cut.html`. Snímek: `node snimek.js ctvrti` → `/tmp/ctvrti.png`.
- `zkouska.html` – zkouška pohybu z jednoduchých tvarů (nezávislá na `s.js`): běh a tryska na jedno tlačítko
  ve třech nastaveních (tabulka `NAST`: A lehká, B střední, C ostrá), kamera sleduje kurýra, jedna ulice. Volný let a střemhlav Dominik zamítl. Výšky se počítají od dlažby nahoru. `window.Z9` je pro zkoušku strojem.
  První zkouška `let.html` (let nad střechami) neobstála a je smazaná. V `s.js` po ní zůstaly volby kurýra `fl`, `sv`, `lg`.
- `zakazka-a.html` – první zakázka „Pochůzka“ z jednoduchých tvarů (vychází ze `zkouska.html`, nastavení B, nádrž se plní 3 s): jedoucí tramvaj,
  kladka, dron s trasou, šňůra (odraz), pára, kolona dronů, tři okna, souhrn s výdělkem. Tah dolů / šipka dolů = seskok z lešení. Pevné věci `SOL`, pohyblivé `HAZ` (funkce času `cas`). `window.Z9` pro zkoušku strojem.
- Nic z `test/nastroje/` a `test/zdroj/` (Vánoční rozvážka) není potřeba číst, dokud se nebude přebírat fyzika letu,
  generátor tratí nebo testovací bot. Pak: `test/nastroje/README.md`, hledat jen příslušný oddíl.
- Mění se jen složka `test/plna-verze/`. Ostrá vánoční hra v kořeni se neupravuje.
- Vzhled vždy nejdřív obrázkem, staví se až po Dominikově ano.
