// K69: vyzvednutí denního dárku v menu: dárky doletí do Obchodu, číslo naskáče, jeden zvuk, karta na zítřek a plynulá výměna. node test69.js  (OUT=složka → snímky)
const { open } = require('./h.js'), OUT = process.env.OUT || ''; let bad = 0;
const ok = (t, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
(async () => {
  for (const [n, w, h, low, okno] of [['pc', 1280, 720, 0, 0], ['telefon', 844, 390, 0, 0], ['Nízká', 844, 390, 1, 0], ['z okna Denní dárek', 844, 390, 0, 1]]) {
    const touch = n !== 'pc', { browser, page, errs } = await open({ width: w, height: h }, { touch, now: '2026-12-24T10:00', ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } }), ev = (f, a) => page.evaluate(f, a);
    await ev((low) => { if (low) __fx.setLowFx(true); const T = __t; T.sec(7); T.bank(5000); T.menu(); window.__z = []; const p = __fx.SFX._snd; for (const k in p) { const f = p[k]; p[k] = (...a) => { __z.push(k); return f(...a); }; } }, low);
    await page.waitForTimeout(500); await page.mouse.click(3, 3); await page.waitForTimeout(3000);
    const amt = await ev(() => { __z.length = 0; window.__m = { max: 0, vis: 0, L: [], cis: new Set() }; const S = document.querySelector('.ak-st'), t0 = performance.now();
      (function f() { const F = [...S.querySelectorAll('.ak-fly')].filter((e) => e.style.display !== 'none'), W = document.getElementById('wrap').getBoundingClientRect(); __m.max = Math.max(__m.max, F.length); for (const e of F) { const b = e.getBoundingClientRect(); if (b.width > 5 && b.left > W.left - 5 && b.right < W.right + 5 && b.top > W.top - 5 && b.bottom < W.bottom + 5) __m.vis++; else __m.L.push([b.left, b.top]); } __m.cis.add(document.getElementById('sackN').textContent); if (performance.now() - t0 < 4500) requestAnimationFrame(f); })();
      return +document.getElementById('dgGo').textContent.replace(/\D/g, ''); });
    if (okno) { await page[touch ? 'tap' : 'click']('#pfDaily .k7dt'); await page.waitForTimeout(300); } await page[touch ? 'tap' : 'click'](okno ? '.k7take' : '#dgGo');
    await page.waitForTimeout(700); if (OUT) await page.screenshot({ path: `${OUT}/k69-${n}-1.png` });
    const k = await ev(() => { const e = document.querySelector('#pfDaily'); return e && { c: e.className, t: e.textContent }; });
    await page.waitForTimeout(1100); if (OUT) await page.screenshot({ path: `${OUT}/k69-${n}-2.png` }); await page.waitForTimeout(2900);
    const m = await ev(() => ({ max: __m.max, vis: __m.vis, L: __m.L.length, cis: [...__m.cis], z: __z.slice(), b: __t.econ().bank, s: document.getElementById('sackN').textContent, zbylo: document.querySelectorAll('.ak-fly').length, r: (document.querySelector('.mnC.r, .mnMd') || {}).className || '', go: !!document.getElementById('dgGo') }));
    ok(`${n}: dárky je vidět letět (${low ? 'nejvýš 4' : 'víc najednou'})`, m.vis > 10 && m.L === 0 && (low ? m.max <= 4 : m.max >= 4) && m.zbylo === 0, m);
    ok(`${n}: číslo u Obchodu naskáče až na konto`, m.cis.length >= (low ? 4 : 6) && m.b === 5000 + amt && m.s.replace(/\D/g, '') === String(m.b), [m.cis, m.b, amt]);
    ok(`${n}: zní jen vyzvednutí`, m.z.filter((x) => x !== 'click' || !okno).join() === 'claim', m.z);
    if (!okno) ok(`${n}: karta ukáže vyzvednuto a zítřek`, k && /vzat/.test(k.c) && /Vyzvednuto/i.test(k.t) && /Zítra \+\d/.test(k.t), k);
    ok(`${n}: potom plynule další karta`, !m.go && /nova/.test(m.r), m.r); ok(`${n}: bez chyb`, !errs.length, errs); await browser.close();
  }
  console.log(bad ? bad + ' FAIL' : 'vše OK'); process.exit(bad ? 1 : 0);
})();
