// K66: výbava nad Hrát, nic ke klepnutí u spodní hrany, Náskok 0 ↔ 1, Štít 0 → 1 → 2 → 0. node test66.js
const { open } = require('./h.js'); let bad = 0;
const ok = (t, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
(async () => {
  for (const [n, w, h, sb] of [['pc', 1280, 720, 0], ['iPhone z plochy', 844, 390, 21], ['malý telefon', 667, 375, 0], ['Safari', 776, 328, 0]]) {
    const touch = n !== 'pc', { browser, page, errs } = await open({ width: w, height: h }, { touch, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } }), ev = (f, a) => page.evaluate(f, a);
    if (sb) await ev((sb) => { document.getElementById('saf').style.paddingBottom = sb + 'px'; dispatchEvent(new Event('resize')); }, sb);
    await page.waitForTimeout(600); await ev(() => { const T = __t; T.sec(12); T.bank(5000); T.menu(); }); await page.waitForTimeout(400);
    const r = await ev(() => { const B = (q) => document.querySelector(q).getBoundingClientRect(), s = B('.ak-slots'), g = B('#go'), o = [];
      for (let y = innerHeight - 1; y > innerHeight - 21; y -= 3) for (let x = 2; x < innerWidth; x += 12) { const e = document.elementFromPoint(x, y); if (e && e.closest('button, a')) o.push([x, y, e.closest('button, a').id]); }
      return { nad: s.bottom <= g.top + 1, go: innerHeight - g.bottom, o: o.slice(0, 3), k: ['[data-gs]', '[data-one=head]', '[data-one=sh]'].map((q) => { const e = document.querySelector(q), b = B(q), x = (b.left + b.right) / 2; let a = b.top + b.height / 2, z = a; const k = (v) => { const t = document.elementFromPoint(x, v); return t === e || e.contains(t); }; while (k(a - 1)) a--; while (k(z + 1)) z++; return Math.round(z - a + 1); }) }; });
    ok(`${n}: výbava nad Hrát, posledních 20 px bez tlačítek`, r.nad && !r.o.length && r.go > Math.max(20, sb), r);
    if (touch) ok(`${n}: výbava má dost místa pro prst`, r.k.every((v) => v >= (h < 340 ? 37 : 40)), r.k);
    const st = () => ev(() => [__t.econ().bank, __t.k4().ONE.head, __t.k4().ONE.sh, ...['head', 'sh'].map((k) => { const b = document.querySelector('[data-one=' + k + ']'); return b.dataset.nx + ':' + b.parentNode.innerText.replace(/\s+/g, ' ').trim(); })].join('|')), tap = async (q) => { await page[touch ? 'tap' : 'click'](q); await page.waitForTimeout(200); return st(); };
    const p = [await tap('[data-one=head]'), await tap('[data-one=head]')];
    ok(`${n}: Náskok 0 ↔ 1`, /^4920\|1\|0\|back:.*Vrátit/.test(p[0]) && /^5000\|0\|0\|buy:/.test(p[1]), p);
    const q = [await tap('[data-one=sh]'), await tap('[data-one=sh]'), await tap('[data-one=sh]')];
    ok(`${n}: Štít 0 → 1 → 2 → 0, dárky za oba zpět`, /^4880\|0\|1\|.*buy:.*\+ ?500.*1×/.test(q[0]) && /^4380\|0\|2\|.*back:.*Vrátit.*2×/.test(q[1]) && /^5000\|0\|0\|.*buy:.*120/.test(q[2]), q);
    await ev(() => { __t.bank(400); __t.menu(); }); const m = [await tap('[data-one=sh]'), await tap('[data-one=sh]')];
    ok(`${n}: málo dárků na druhý: 1 → 0`, /^280\|0\|1\|.*back:.*Vrátit/.test(m[0]) && /^400\|0\|0\|/.test(m[1]), m);
    await ev(() => { __t.bank(5000); __t.sec(4); __t.menu(); }); const z = [await tap('[data-one=sh]'), await tap('[data-one=sh]')];
    ok(`${n}: druhý ještě zamčený: 1 → 0`, /^4880\|0\|1\|.*back:/.test(z[0]) && /^5000\|0\|0\|/.test(z[1]), z);
    ok(`${n}: bez chyb`, !errs.length, errs); await browser.close();
  }
  console.log(bad ? bad + ' FAIL' : 'vše OK'); process.exit(bad ? 1 : 0);
})();
