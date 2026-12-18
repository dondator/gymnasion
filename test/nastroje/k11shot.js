// K11: obrázky klidné obrazovky po letu a okna žebříčku. node k11shot.js složka ['{"vps":["pc","tl","sm","tp"],"only":"end0,endp,endm,endup,lb,max,off,chap"}']
// end0 = let, kterým se žádná mise nepohnula (výsledek sám uprostřed); endp = pohnutá souhrnná mise a mise dne;
// endm = splněné mise (-a odškrtnutá, -b výměna za novou, -c druhá vyměněná); enddm = splněná mise dne zmizí; long = nejdelší texty misí; endup = nová úroveň (řádek „Nová úroveň“, oslava -a);
// lb = žebříček vpravo s přeskočením (-a před, -b během, pak po dosednutí); max = nejdelší obsah (mise dne + 3 mise vlevo,
// plný žebříček vpravo); chap = dokončená kapitola s plným obsahem. Jméno: '{"name":"..."}'.
const { open } = require('./h.js');
const DIR = process.argv[2] || require('os').tmpdir();
const O = JSON.parse(process.argv[3] || '{}');
const VP = { pc: [1280, 720], tl: [844, 390], sm: [667, 375], tp: [390, 844] };
const only = O.only ? O.only.split(',') : null, want = (k) => !only || only.includes(k);
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:best': 40472, 'xm:T-host:bank': 2450, 'xm:T-host:fl': 3 };
const BOARD = { all: [['Klára', 45210, 7], ['Host', 41020, 2], ['Tomáš', 40990, 5], ['Bára Nováková', 39800, 3], ['Ondra', 35120, 4], ['Eliška', 30200, 1], ['Vojta', 28800, 2], ['Kuba', 21000, 6]].map(([n, s, l], i) => ({ pos: i + 2, display_name: n, score: s, lvl: l, is_me: n === 'Host' })) };
const LB = { rank: 3, rank_old: 6, new_best: true, best: 41020, total: 24, above: { name: 'Klára', score: 45210, pas: 1, yr: 2 }, passed: [{ name: 'Tomáš', score: 40990, pas: 1 }, { name: 'Bára Nováková', score: 39800, pas: 0 }], passed_n: 3 };
(async () => {
  for (const n of O.vps || ['pc', 'tl', 'sm', 'tp']) {
    const [w, h] = VP[n], touch = n !== 'pc';
    const shot = (page, k) => page.screenshot({ path: `${DIR}/k11-${k}-${n}.png` });
    const { browser, page, errs } = await open({ width: w, height: h }, { touch, name: O.name, ls: Object.assign({}, LS0, O.ls || {}) });
    const ev = (f, a) => page.evaluate(f, a);
    await ev(() => { __t.k7day('2026-12-20'); __t.k7do.set({ L: { lvl: 2, st: 12 }, Y: { last: '2026-12-19', st: 4, best: 4 } }); __t.sec(3); __t.menu(); });
    await page.waitForTimeout(300);
    // ms: 0 = nic se nepohne, 'p' = souhrnná mise s postupem, 1 = dvě splněné
    const fly = (ms, gifts) => ev(([ms, gifts]) => {
      window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end');
      __t.set('norev', true); window.__god = true; __t.start();
      const M = __t.k7().M.m;
      if (ms === 1) { M[0] = { k: 'g', s: 1, n: 5, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6, d: 2, p: 0 }; }
      else if (ms === 'x') { M[0] = { k: 'g', s: 0, n: 3000, d: 1, p: 120 }; M[1] = { k: 'tt', s: 0, n: 300, d: 2, p: 10 }; M[2] = { k: 'g', s: 0, n: 7000, d: 3, p: 900 }; __t.k5set({ gifts: 0 }); }
      else if (ms === 'p') { M[0] = { k: 'g', s: 0, n: 300, d: 1, p: 120 }; M[1] = { k: 'g', s: 1, n: 6000, d: 2, p: 0 }; M[2] = { k: 'g', s: 1, n: 7000, d: 3, p: 0 }; }
      else { M[0] = { k: 'g', s: 1, n: 5000, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6000, d: 2, p: 0 }; M[2] = { k: 'g', s: 1, n: 7000, d: 3, p: 0 }; }
      for (let i = 0; i < 60 * 8; i++) __t.step(1 / 60);
      __t.k5set({ gifts }); window.__god = false;
      for (let i = 0; i < 60 * 60 && __t.g().st === 'play'; i++) __t.step(1 / 60);
    }, [ms, gifts]);
    const endWait = () => page.waitForFunction(() => __t.econ().screen === 'end' && __t.k7().last !== window.__k7p && ((e) => !!e && e !== window.__oe)(document.querySelector('.ak-end')), null, { timeout: 60000 });
    if (want('end0')) { await fly(0, 0); await endWait(); await page.waitForTimeout(5000); await shot(page, 'end0'); }
    if (want('endp')) { await fly('p', 30); await endWait(); await page.waitForTimeout(5000); await shot(page, 'endp'); }
    // K18: splněná mise – -a odškrtnutá (před výměnou), -b stará se vytrácí / nová přijíždí, -c po výměně druhé, pak konec
    if (want('endm')) { await fly(1, 40); await endWait(); await page.waitForTimeout(1020); await shot(page, 'endm-a'); await page.waitForTimeout(330); await shot(page, 'endm-b'); await page.waitForTimeout(700); await shot(page, 'endm-c'); await page.waitForTimeout(4500); await shot(page, 'endm'); }
    // K18: splněná mise dne – zmizí bez náhrady (-a odškrtnutá, pak konec)
    if (want('enddm')) {
      await ev(() => { const D = __t.k7().M.dm; if (D) { D.p = 140; D.done = 0; } });
      await fly(0, 40); await endWait(); await page.waitForTimeout(1100); await shot(page, 'enddm-a'); await page.waitForTimeout(5000); await shot(page, 'enddm');
    }
    // K18: nejdelší texty misí (zmenšení písma na jeden řádek)
    if (want('long')) {
      await ev(([d, b]) => { __t.lb(d); __t.lbBoard(b); }, [LB, BOARD]);
      await ev(() => { window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end'); __t.set('norev', true); window.__god = true; __t.start(); const M = __t.k7().M.m;
        M[0] = { k: 'del', s: 0, n: 1000, d: 3, p: 10 }; M[1] = { k: 'z', s: 1, n: 11, d: 2, p: 0 }; M[2] = { k: 'sec', s: 1, n: 3, d: 3, p: 0 }; const D = __t.k7().M.dm; if (D) { D.i = 1; D.p = 2; D.done = 0; }
        for (let i = 0; i < 60 * 8; i++) __t.step(1 / 60); __t.k5set({ gifts: 1234 }); window.__god = false; for (let i = 0; i < 60 * 60 && __t.g().st === 'play'; i++) __t.step(1 / 60); });
      await endWait(); await page.waitForTimeout(5000); await shot(page, 'long');
    }
    if (want('endup')) {
      await ev(() => __t.k7do.set({ L: { lvl: 2, st: 24 } }));
      await fly(1, 40); await endWait(); await page.waitForTimeout(2700); await shot(page, 'endup-a'); await page.waitForTimeout(6000); await shot(page, 'endup');
    }
    if (want('lb')) {
      await ev(([d, b]) => { __t.lb(d); __t.lbBoard(b); }, [LB, BOARD]);
      await fly(1, 40); await endWait(); await page.waitForTimeout(300); await shot(page, 'lb-a'); await page.waitForTimeout(800); await shot(page, 'lb-b');
      await page.waitForTimeout(6500); await shot(page, 'lb-c');
    }
    if (want('max')) {
      await ev(([d, b]) => { __t.lb(d); __t.lbBoard(b); }, [LB, BOARD]);
      await fly('x', 60); await endWait(); await page.waitForTimeout(5000); await shot(page, 'max');
    }
    if (want('off')) {
      await ev(() => { __t.lb(null); __t.lbBoard(null); });
      await fly(0, 10); await endWait(); await page.waitForTimeout(3000); await shot(page, 'off');
    }
    if (want('chap')) {
      await ev(([d, b]) => { __t.lb(d); __t.lbBoard(b); }, [LB, BOARD]);
      await ev(() => { window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end'); __t.sec(3); __t.set('norev', true); window.__god = true; __t.start(); __t.setT(117); });
      await ev(() => { for (let i = 0; i < 60 * 40 && __t.econ().screen !== 'end'; i++) __t.step(1 / 60); window.__god = false; });
      await endWait(); await page.waitForTimeout(5000); await shot(page, 'chap');
    }
    // K14: nejdelší obsah výsledků – všechny druhy řádků nenulové + dokončená kapitola + zlatý dárek + nová úroveň
    // (full-a = dlaždice vyskakují, full-b = dárky letí do Obchodu, full = konec se štítkem „+N“ na rohu Obchodu)
    if (want('full')) {
      await ev(([d, b]) => { __t.lb(d); __t.lbBoard(b); __t.k7do.set({ L: { lvl: 2, st: 24 } }); }, [LB, BOARD]);
      await ev(() => { window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end'); __t.sec(3); __t.set('norev', true); window.__god = true; __t.start(); const M = __t.k7().M.m; M[0] = { k: 'g', s: 1, n: 5, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6, d: 2, p: 0 }; __t.setT(117); });
      await ev((big) => { __t.k5set({ gifts: big ? 1234 : 236, gb: { x2: 20, row: 24, del: 9, near: 7, smash: 3, val: 15 } }); const N = __t.k5().N; N.row = 12; N.del = 9; N.near = 7; N.smash = 3; __t.gg().GG.goldG = 50;
        for (let i = 0; i < 60 * 40 && __t.econ().screen !== 'end'; i++) __t.step(1 / 60); window.__god = false; }, !!O.big);
      await endWait(); await page.waitForTimeout(1500); await shot(page, 'full-a'); await page.waitForTimeout(1300); await shot(page, 'full-b');
      await page.waitForTimeout(6500); await shot(page, 'full');
    }
    // K14: hláška „Nová medaile“ v menu (mtoast); po letu ji ukazuje full-a
    if (want('mtoast')) {
      await ev(() => { __t.k12do.set({ S: { g: 3200 }, got: {}, clm: {} }); __t.menu(); });
      await page.waitForTimeout(1300); await shot(page, 'mtoast');
    }
    console.log(n, 'errors:', errs);
    await browser.close();
  }
})();
