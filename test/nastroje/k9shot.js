// K9: obrázky společné kostry menu a obrazovky po letu. node k9shot.js složka ['{"vps":["pc","tl","sm","tp"],"only":"menu,end0,endm,endup,first,gad"}']
// menu, po letu bez mise (end0), se splněnou misí (endm, i uprostřed animace endm-a), s novou úrovní (endup, i při oslavě endup-a),
// první let (first = menu před prvním letem), sloty po letu (gad: odemčené gadgety, nákup náskoku).
const { open } = require('./h.js');
const DIR = process.argv[2] || require('os').tmpdir();
const O = JSON.parse(process.argv[3] || '{}');
const VP = { pc: [1280, 720], tl: [844, 390], sm: [667, 375], tp: [390, 844] };
const only = O.only ? O.only.split(',') : null, want = (k) => !only || only.includes(k);
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:best': 40472, 'xm:T-host:bank': 2450, 'xm:T-host:fl': 3 };
(async () => {
  for (const n of O.vps || ['pc', 'tl', 'sm', 'tp']) {
    const [w, h] = VP[n], touch = n !== 'pc';
    const shot = (page, k) => page.screenshot({ path: `${DIR}/k9-${k}-${n}.png` });
    if (want('first')) {
      const { browser, page } = await open({ width: w, height: h }, { touch, first: true, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
      await shot(page, 'first');
      await browser.close();
    }
    const { browser, page, errs } = await open({ width: w, height: h }, { touch, ls: Object.assign({}, LS0, O.ls || {}) });
    const ev = (f, a) => page.evaluate(f, a);
    await ev(() => { __t.k7day('2026-12-20'); __t.k7do.set({ L: { lvl: 2, st: 12 }, Y: { last: '2026-12-19', st: 4, best: 4 } }); __t.sec(3); __t.menu(); });
    await page.waitForTimeout(300);
    if (want('menu')) await shot(page, 'menu');
    const fly = (ms, gifts) => ev(([ms, gifts]) => {
      window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end');
      __t.set('norev', true); window.__god = true; __t.start();
      const M = __t.k7().M.m;
      if (ms) { M[0] = { k: 'g', s: 1, n: 5, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6, d: 2, p: 0 }; }
      else { M[0] = { k: 'g', s: 1, n: 5000, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6000, d: 2, p: 0 }; M[2] = { k: 'g', s: 1, n: 7000, d: 3, p: 0 }; }
      for (let i = 0; i < 60 * 8; i++) __t.step(1 / 60);
      __t.k5set({ gifts }); window.__god = false;
      for (let i = 0; i < 60 * 60 && __t.g().st === 'play'; i++) __t.step(1 / 60);
    }, [ms, gifts]);
    const endWait = () => page.waitForFunction(() => __t.econ().screen === 'end' && __t.k7().last !== window.__k7p && ((e) => !!e && e !== window.__oe)(document.querySelector('.ak-end')), null, { timeout: 60000 });
    if (want('end0')) { await fly(0, 30); await endWait(); await page.waitForTimeout(6500); await shot(page, 'end0'); }
    if (want('endm')) { await fly(1, 40); await endWait(); await page.waitForTimeout(1500); await shot(page, 'endm-a'); await page.waitForTimeout(5000); await shot(page, 'endm'); }
    if (want('endup')) {
      await ev(() => __t.k7do.set({ L: { lvl: 2, st: 24 } }));
      await fly(1, 40); await endWait(); await page.waitForTimeout(2700); await shot(page, 'endup-a'); await page.waitForTimeout(6000); await shot(page, 'endup');
    }
    if (want('gad')) {
      await ev(() => { __t.sec(8); __t.menu(); });
      await fly(0, 30); await endWait(); await page.waitForTimeout(6000);
      await ev(() => { const b = document.querySelector('[data-one=head]'); if (b) b.click(); });
      await page.waitForTimeout(300);
      await shot(page, 'gad');
    }
    console.log(n, 'errors:', errs);
    await browser.close();
  }
})();
