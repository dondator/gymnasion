# Vánoční rozvážka – jak pracovat (pro nový chat)

Stav k 18. 12. 2026 odpoledne. Plán a historie rozhodnutí: https://claude.ai/artifact/6ykn3YXuxdqpFGYrp3q8NZ

## Závazná pravidla od Dominika
- Měnit se smí jen složka `test/` v repozitáři dondator/gymnasion. Ostrá hra (`rozvazka.html`, `js/sb.js`, kořen) se nemění až do spuštění.
- Vzhled a rozložení: NEJDŘÍV obrázek návrhu (na požádání 2–3 varianty), stavět až po jeho ano. Nejlevnější návrh = snímek skutečné hry s dočasnou úpravou přes Playwright.
- Šetřit limit: jeden subagent naráz (Opus), drobnosti dělat přímo, připomínky zpracovávat po dávkách (ne kolo po každé drobnosti), nezakládat dlouho žijící agenty s obřím kontextem – raději nový agent s krátkým zadáním.
- Plné sady kontrol jen jednou, při sloučení do main.
- Psát jen hotové celky. Na konci krátké „Co zkusit“ a nejvýš jedna otázka. Říkat na rovinu, co se nepovedlo a co nebylo ověřeno.
- Zvuky a hudba až úplně nakonec přes jeho ElevenLabs (stojí jeho kredity).

## Technika
- Hra: `test/hra.html` (jeden velký soubor), přihlášení `test/index.html`, učitel `test/ucitel.html`, server `test/server/` (SQL + NAVOD.md).
- Zkušební verze: https://dondator.github.io/gymnasion/test/ (GitHub Pages z větve main).
- Nástroje a popis všech bloků kódu: `test/nastroje/README.md`. Společné zadání pro subagenty: `test/nastroje/podklady/zmeny.md`.
- Sady kontrol (Node + Playwright, Chrome /usr/bin/google-chrome): test.js 58, test5.js 41, test4.js 66, ui.js 89, testcs.js 41, test7.js 186 (běží přes 5 min), test12.js 112, test16.js 67, test19.js 68, test17.js 46, click.js. Místní server: `test/server/test/spust.sh` (potřebuje místní PostgreSQL).
- Postup: pro větší celek `git worktree add /home/claude/wt/<jméno> -b <jméno>`, subagent pracuje jen tam a nepushuje; sloučit do main, `python3 test/nastroje/podklady/mfix.py` + `node --check /tmp/m.js`, sady, pak `git -c push.negotiate=true push origin main`.
