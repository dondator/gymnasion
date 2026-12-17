// K11: obrázky klidné obrazovky po letu a okna žebříčku. node k11shot.js složka ['{"vps":["pc","tl","sm","tp"],"only":"end0,endp,endm,endup,lb,chap"}']
// end0 = let, kterým se žádná mise nepohnula (výsledek sám uprostřed); endp = pohnutá souhrnná mise a mise dne;
// endm = splněné mise (i uprostřed animace -a); endup = nová úroveň (řádek „Nová úroveň“, oslava -a);
// lb = okno žebříčku po přeskočení (-a nástup, -b po přeskočení, pak obrazovka po zavření); chap = dokončená kapitola.
const { open } = require('./h.js');
const DIR = process.argv[2] || require('os').tmpdir();
const O = JSON.parse(process.argv[3] || '{}');
const VP = { pc: [1280, 720], tl: [844, 390], sm: [667, 375], tp: [390, 844] };
const only = O.only ? O.only.split(',') : null, want = (k) => !only || only.includes(k);
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:best': 40472, 'xm:T-host:bank': 2450, 'xm:T-host:fl': 3 };
const LB = { rank: 3, rank_old: 6, new_best: true, best: 41020, total: 24, above: { name: 'Klára', score: 45210, pas: 1, yr: 2 }, passed: [{ name: 'Tomáš', score: 40990, pas: 1 }, { name: 'Bára Nováková', score: 39800, pas: 0 }], passed_n: 3 };
(async () => {
  for (const n of O.vps || ['pc', 'tl', 'sm', 'tp']) {
    const [w, h] = VP[n], touch = n !== 'pc';
    const shot = (page, k) => page.screenshot({ path: `${DIR}/k11-${k}-${n}.png` });
    const { browser, page, errs } = await open({ width: w, height: h }, { touch, ls: Object.assign({}, LS0, O.ls || {}) });
    const ev = (f, a) => page.evaluate(f, a);
    await ev(() => { __t.k7day('2026-12-20'); __t.k7do.set({ L: { lvl: 2, st: 12 }, Y: { last: '2026-12-19', st: 4, best: 4 } }); __t.sec(3); __t.menu(); });
    await page.waitForTimeout(300);
    // ms: 0 = nic se nepohne, 'p' = souhrnná mise s postupem, 1 = dvě splněné
    const fly = (ms, gifts) => ev(([ms, gifts]) => {
      window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end');
      __t.set('norev', true); window.__god = true; __t.start();
      const M = __t.k7().M.m;
      if (ms === 1) { M[0] = { k: 'g', s: 1, n: 5, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6, d: 2, p: 0 }; }
      else if (ms === 'p') { M[0] = { k: 'g', s: 0, n: 300, d: 1, p: 120 }; M[1] = { k: 'g', s: 1, n: 6000, d: 2, p: 0 }; M[2] = { k: 'g', s: 1, n: 7000, d: 3, p: 0 }; }
      else { M[0] = { k: 'g', s: 1, n: 5000, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6000, d: 2, p: 0 }; M[2] = { k: 'g', s: 1, n: 7000, d: 3, p: 0 }; }
      for (let i = 0; i < 60 * 8; i++) __t.step(1 / 60);
      __t.k5set({ gifts }); window.__god = false;
      for (let i = 0; i < 60 * 60 && __t.g().st === 'play'; i++) __t.step(1 / 60);
    }, [ms, gifts]);
    const endWait = () => page.waitForFunction(() => __t.econ().screen === 'end' && __t.k7().last !== window.__k7p && ((e) => !!e && e !== window.__oe)(document.querySelector('.ak-end')), null, { timeout: 60000 });
    if (want('end0')) { await fly(0, 0); await endWait(); await page.waitForTimeout(5000); await shot(page, 'end0'); }
    if (want('endp')) { await fly('p', 30); await endWait(); await page.waitForTimeout(5000); await shot(page, 'endp'); }
    if (want('endm')) { await fly(1, 40); await endWait(); await page.waitForTimeout(1500); await shot(page, 'endm-a'); await page.waitForTimeout(5000); await shot(page, 'endm'); }
    if (want('endup')) {
      await ev(() => __t.k7do.set({ L: { lvl: 2, st: 24 } }));
      await fly(1, 40); await endWait(); await page.waitForTimeout(2700); await shot(page, 'endup-a'); await page.waitForTimeout(6000); await shot(page, 'endup');
    }
    if (want('lb')) {
      await ev((d) => __t.lb(d), LB);
      await fly(1, 40); await endWait(); await page.waitForTimeout(450); await shot(page, 'lb-a'); await page.waitForTimeout(1700); await shot(page, 'lb-b');
      await page.waitForTimeout(6500); await shot(page, 'lb-c');
      await ev(() => __t.lb(null));
    }
    if (want('chap')) {
      await ev(() => { window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end'); __t.sec(3); __t.set('norev', true); window.__god = true; __t.start(); __t.setT(117); });
      await ev(() => { for (let i = 0; i < 60 * 40 && __t.econ().screen !== 'end'; i++) __t.step(1 / 60); window.__god = false; });
      await endWait(); await page.waitForTimeout(5000); await shot(page, 'chap');
    }
    console.log(n, 'errors:', errs);
    await browser.close();
  }
})();
