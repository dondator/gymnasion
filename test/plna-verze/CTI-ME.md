# Poslední zásilka (pracovní název) – čti jako první

Nová hra, ne přestavba Vánoční rozvážky. **Hlavní zdroj je dokument:** https://claude.ai/artifact/11JYzpCMVuokP5axKSkrFj
(příběh, pravidla světa, ovládání, režimy, Steam, co je rozhodnuto a co čeká). Rozhodnutí zapisuj tam, ne sem.

- `obrazky/` – schválený styl A (v `styly.jpg` první), sedm čtvrtí, ukázka cutscény.
- `kresba/s.js` – kreslicí knihovna (canvas): `dum`, `panel`, `sklo`, `jerab`, `dron`, `kur` (kurýr), `glow`, `fog`.
  Palety a scény v `ctvrti.html`, `styly.html`, `cut.html`. Snímek: `node snimek.js ctvrti` → `/tmp/ctvrti.png`.
- `let.html` – zkouška letu: kurýr, jedno tlačítko, průlet kolem okna (doručení způsobem 1). Kulisy se předkreslí z `s.js`,
  střechy pro náraz se čtou z nakreslených bodů. Čísla letu jsou z Vánoční rozvážky (`10-js-let.js`) × 5/3. `window.Z` je pro zkoušku strojem.
- Nic z `test/nastroje/` a `test/zdroj/` (Vánoční rozvážka) není potřeba číst, dokud se nebude přebírat fyzika letu,
  generátor tratí nebo testovací bot. Pak: `test/nastroje/README.md`, hledat jen příslušný oddíl.
- Mění se jen složka `test/plna-verze/`. Ostrá vánoční hra v kořeni se neupravuje.
- Vzhled vždy nejdřív obrázkem, staví se až po Dominikově ano.
