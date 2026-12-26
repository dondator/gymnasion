// K45: opravy prvních pěti minut (mimo návod – ten je v test19.js E). node test45.js [složka pro snímky]
const { open } = require('./h.js');
const OUT = process.argv[2] || '';
(async () => {
  let bad = 0; const all = [];
  const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
  for (const [n, vp, touch] of [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1]]) {
    const { browser, page, errs } = await open(vp, { touch, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:fl': 9 }, wait: 800 });
    const shot = (q) => (OUT ? page.screenshot({ path: `${OUT}/45-${n}-${q}.png` }) : 0);
    const st = () => page.evaluate(() => __t.g().st);
    // 3) mezerník: žádné okno nepustí start (okna přes celé menu i okna v nich)
    const W = { mapa: '#mapB', nastaveni: '#akSetB', zebricek: '#gyPs', medaile: '#bdgB', darek: '#pfDaily', karta: '#pfLvl' };
    for (const k in W) {
      await page.evaluate(() => { __t.sec(4); __t.menu(); });
      const has = await page.evaluate((q) => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, W[k]);
      await page.waitForTimeout(400);
      if (k !== 'nastaveni') await shot(k);
      await page.keyboard.press('Space'); await page.keyboard.press('ArrowUp'); await page.waitForTimeout(100);
      ok(`${n} 3 mezerník při okně ${k} nespustí let`, has && (await st()) === 'menu', [has, await st()]);
    }
    await page.evaluate(() => { __t.menu(); document.querySelector('#akSetB').click(); document.querySelector('[data-oh]').click(); }); await page.waitForTimeout(200);
    await page.keyboard.press('Space'); ok(`${n} 3 mezerník při „Napsat autorovi“ nespustí let`, (await st()) === 'menu');
    await page.evaluate(() => __t.menu()); await page.keyboard.press('Space'); await page.waitForTimeout(100);
    ok(`${n} 3 mezerník v menu bez okna let spustí`, (await st()) === 'play', await page.evaluate(() => { const r = document.getElementById('go').getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return [__t.econ().screen, h && h.outerHTML.slice(0, 200)]; }));
    // pauza: s oknem navrch mezerník nepokračuje, bez okna ano
    const ps = await page.evaluate(async () => { const T = __t, k = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true })); T.pause(true); document.querySelector('[data-oh]').click(); await new Promise((r) => setTimeout(r, 150)); k(); const a = T.econ().screen; document.querySelector('.ohw .svx').click(); k(); return [a, T.econ().screen]; });
    ok(`${n} 3 pauza: s oknem mezerník nepokračuje, bez okna ano`, ps.join() === 'pause,play', ps);
    // 4) + 14) žebříček hosta a zamčený Rudý měsíc
    const lb = await page.evaluate(async () => { const T = __t, r = []; T.sec(1); T.menu(); r.push(!!document.querySelector('#gyPs')); T.sec(3); T.menu(); document.querySelector('#gyPs').click(); await new Promise((q) => setTimeout(q, 200)); const b = document.querySelector('.gybd'); r.push(b.querySelector('.gytb.on').dataset.s, b.querySelector('.gyl').textContent); return r; });
    ok(`${n} 4 host: „Do žebříčku se dostaneš s účtem.“, 14 pohár až s Rudým měsícem`, lb[0] === false && lb[2] === 'Do žebříčku se dostaneš s účtem.', lb);
    // 8) druhá šance až od 6. letu
    const rv = await page.evaluate(() => { window.__frz = true; const T = __t, o = []; T.bank(5000); T.sec(1); for (const f of [0, 3, 4, 5, 6]) { T.set('nFl', f); T.set('yPick', false); T.start(); T.k5set({ obs: [{ k: 'cc', x: T.g().PX, y: T.g().y, len: 200, a: 1.57, spin: 0 }] }); T.k4set && T.k4set({ invT: 0 }); for (let i = 0; i < 5 && T.g().st === 'play'; i++) T.step(1 / 60); o.push(T.g().st); if (T.g().st === 'rev' && f < 6) T.k4do.revEnd(false); } const s = document.querySelector('.rv-s'), b = document.querySelector('.rv-go').getBoundingClientRect(); return { o, s: s && s.textContent, in: b.left >= 0 && b.right <= innerWidth }; });
    await shot('sance');
    ok(`${n} 8 druhá šance: 1.–5. let ne, od 6. ano, s vysvětlením`, rv.o.join() === 'dead,dead,dead,rev,rev' && rv.s === 'Poletíš dál z místa pádu' && rv.in, rv);
    await page.evaluate(() => { __t.k4do.revEnd(false); window.__frz = false; });
    // 9) + 10) zámky a popisy v obchodě (text se vejde do karty)
    for (const [tb, sec] of [['up', 1], ['one', 3], ['one', 5]]) {
      const c = await page.evaluate(async ([tb, sec]) => { __t.sec(sec); __t.menu(); document.querySelector('#shopO').click(); const b = document.querySelector('.sh-tab[data-t="' + tb + '"]'); b.click(); await new Promise((r) => setTimeout(r, 150)); return { tx: document.querySelector('#ov').textContent, ov: [...document.querySelectorAll('.sh-ds, .sh-buy')].filter((e) => { const g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect(), b = e.getBoundingClientRect(); return t.left < b.left - 1 || t.right > b.right + 1 || t.top < b.top - 2 || t.bottom > b.bottom + 2; /* text, ne scrollHeight: do toho se počítá i neviditelná plocha pro prst */ }).map((e) => e.textContent), out: [...document.querySelectorAll('.sh-card')].filter((c) => [...c.children].some((e) => e.getBoundingClientRect().bottom > c.getBoundingClientRect().bottom + 1)).length }; }, [tb, sec]);
      await shot('obchod-' + tb + sec);
      ok(`${n} 9/10 obchod ${tb} po ${sec}. úseku: texty se vejdou, zámky podle míst`, !c.ov.length && !c.out && !/kapitoly|úsek \d/.test(c.tx) && (tb === 'up' ? /Magnet přitahuje dárky/ : sec < 5 ? /Odemknou se za Předměstím/ : /Za Velkoměstem/).test(c.tx), c);
    }
    // 5) lehká mise: čas aspoň 15 s, nikdy menší než předchozí, i po krátkých letech
    const em = await page.evaluate(() => { window.__frz = true; const T = __t, L = []; T.set('norev', 1); T.set('yPick', false); T.sec(0, 0); let let_ = 0; for (let f = 0; f < 60; f++) { T.start(); const m0 = T.k7().M.m[0]; const s = f < 15 ? 60 : f % 3 ? 4 : 20; window.__god = true; for (let i = 0; i < s * 20 && T.g().st === 'play'; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 300); T.step(1 / 20); } window.__god = false; if (T.g().st === 'play') T.n8die(); let_++; const m = T.k7().M.m[0]; if (!m0 || m.p === 0 || m.k !== m0.k || m.n !== m0.n) { L.push([m0.k, m0.n, let_]); let_ = 0; } } window.__frz = false; return L; });
    const by = {}; let mono = true; for (const [k, v] of em) { if (by[k] && v < by[k]) mono = false; by[k] = v; }
    ok(`${n} 5 lehká mise: čas ≥ 15 s, cíl neklesá, splní se nejvýš za 6 krátkých letů`, em.length >= 8 && mono && em.every((q) => (q[0] !== 'tt' || q[1] >= 15) && q[2] <= 6), em);
    all.push(...errs); await browser.close();
  }
  ok('bez chyb na stránce', !all.length, all.slice(0, 4));
  console.log(bad ? bad + ' FAIL' : 'vše OK'); process.exit(bad ? 1 : 0);
})();
