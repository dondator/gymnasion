// K79: obrázky obrazovky po letu Rudého měsíce (tabulka týdne a posun). node k79shot.js složka
// posun.png (nový rekord týdne, o 2 místa výš), bezposunu.png (bez rekordu, řádek na místě), offline.png (bez připojení),
// prvni.png (1. místo), dole.png (posun o 4 místa na konci tabulky) – každý i ve velikosti 844×390 (-844).
const { open } = require('./h.js');
const OUT = process.argv[2] || '/tmp/k79';
require('fs').mkdirSync(OUT, { recursive: true });
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:best': 40472, 'xm:T-host:bank': 2450, 'xm:T-host:fl': 3 };
const mk = (a) => a.map(([n, s, l], i) => ({ pos: i + 1, display_name: n, score: s, lvl: l, is_me: n === 'Dominik' }));
const S = { w: '2026-12-21', wb: 241480, wk: 2, n: 6, days: ['2026-12-21'], d: '2026-12-23', db: 241480 };
const init = ([S, W]) => { const T = __t; T.k7day('2026-12-23'); T.k7do.set({ L: { lvl: 2, st: 12 }, Y: { last: '2026-12-22', st: 4, best: 4 } }); T.set('nFl', 30); T.sec(7); T.bank(2450); T.k21do.set({ S, rk: 4 }); T.lbBoard(W ? { week: W, day: W, all: W } : null); T.menu(); };
const killToast = () => { const k = () => document.querySelectorAll('.bdgt').forEach((e) => (e.style.display = 'none')); k(); setInterval(k, 30); };
const WEEK = mk([['Klára', 371340, 7], ['Tomáš', 348900, 5], ['Bára Nováková', 283200, 3], ['Dominik', 241480, 2], ['Ondra', 129760, 4], ['Eliška', 98200, 1], ['Matěj', 61200, 1]]);
// stav: [jméno, kolo 2?, tabulka po letu (sc = skóre letu), odpověď letu]
const ST = [
  ['posun', 1, (sc) => mk([['Klára', sc + 60055, 7], ['Tomáš', sc + 21340, 5], ['Dominik', sc, 2], ['Bára Nováková', sc - 5646, 3], ['Viktorie', sc - 30120, 3], ['Ondra', 129760, 4], ['Eliška', 98200, 1]]), (sc) => ({ rank: 3, rank_old: 5, new_best: true, best: sc, total: 24, passed: [], passed_n: 2 })],
  ['bezposunu', 0, () => WEEK, () => ({ rank: 4, rank_old: 4, new_best: false, best: 241480, total: 24, passed: [], passed_n: 0 })],
  ['offline', 0, () => null, () => null],
  ['prvni', 1, (sc) => mk([['Dominik', sc, 2], ['Klára', sc - 4120, 7], ['Tomáš', sc - 21340, 5], ['Bára Nováková', 183200, 3], ['Ondra', 129760, 4], ['Eliška', 98200, 1]]), (sc) => ({ rank: 1, rank_old: 2, new_best: true, best: sc, total: 24, passed: [], passed_n: 1 })],
  ['dole', 1, (sc) => mk([['Klára', sc + 160055, 7], ['Tomáš', sc + 121340, 5], ['Jan Maximilián Dlouhý', sc + 90000, 5], ['Petr', sc + 70000, 5], ['Adéla', sc + 5000, 5], ['Dominik', sc, 2], ['Bára Nováková', sc - 5646, 3], ['Viktorie', sc - 30120, 3]]), (sc) => ({ rank: 6, rank_old: 10, new_best: true, best: sc, total: 24, passed: [], passed_n: 4 })],
];
const only = process.argv[3];
(async () => {
  for (const [nm, k2, board, lb] of ST) {
    if (only && only !== nm) continue;
    for (const [vp, suf] of [[{ width: 1280, height: 720 }, ''], [{ width: 844, height: 390 }, '-844']]) {
      const { browser, page, errs } = await open(vp, { name: 'Dominik', ls: LS0, touch: !!suf });
      const ev = (f, a) => page.evaluate(f, a);
      await ev(init, [S, nm === 'offline' ? null : WEEK]);
      await ev(killToast);
      await page.waitForTimeout(600);
      await ev(() => __t.k21do.pre());
      await page.waitForTimeout(500);
      await ev(() => { window.__god = true; __t.set('norev', 1); document.getElementById('go').click(); });
      await page.waitForTimeout(500);
      await ev((k2) => { const T = __t; window.__frz = true; if (k2) for (let p = 0; p < 4; p++) { T.setT(119.98); for (let i = 0; i < 3; i++) T.step(1 / 60); } T.setT(k2 ? 50 : 70); T.step(1 / 60); window.__frz = false; }, k2);
      // odpověď letu se podstrkuje před nárazem (GYW.flight ji čte hned), tabulka až se skutečným skóre letu
      const sc = await ev((d) => { window.__god = false; __t.lb(d); __t.n8die(); return __t.k21().res.sc; }, lb(0));
      const W = board(sc);
      await ev((W) => __t.lbBoard(W ? { week: W, all: W } : null), W);
      await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 });
      if (nm === 'posun' && !suf) { await page.waitForTimeout(1000); await page.screenshot({ path: OUT + '/posun-start.png' }); }
      await page.waitForTimeout(5000);
      await page.screenshot({ path: OUT + '/' + nm + suf + '.png' });
      console.log(nm + suf, JSON.stringify(await ev(() => __t.k79())));
      if (errs.length) console.log('chyby:', errs);
      await browser.close();
    }
  }
  console.log('hotovo', OUT);
})();
