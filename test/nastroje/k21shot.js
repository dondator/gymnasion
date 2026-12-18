// K21: obrázky Rudého měsíce ze skutečné hry. node k21shot.js složka
// menu.png, menu-novy-hrac.png, predstartem.png, let.png, kolo2.png, poletu.png, poletu-klasika.png (1280×720)
// a predstartem-844.png, poletu-844.png (844×390). Žebříček a odpověď letu jsou podstrčené (__t.lbBoard, __t.lb).
const { open } = require('./h.js');
const OUT = process.argv[2] || '/tmp/k21';
require('fs').mkdirSync(OUT, { recursive: true });
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:best': 40472, 'xm:T-host:bank': 2450, 'xm:T-host:fl': 3 };
const mk = (a) => a.map(([n, s, l], i) => ({ pos: i + 1, display_name: n, score: s, lvl: l, is_me: n === 'Dominik' }));
const WEEK = mk([['Klára', 371340, 7], ['Tomáš', 348900, 5], ['Bára Nováková', 283200, 3], ['Dominik', 241480, 2], ['Ondra', 129760, 4], ['Eliška', 98200, 1]]);
const DAY = mk([['Tomáš', 301200, 5], ['Dominik', 241480, 2], ['Ondra', 99760, 4]]);
// po letu: řádek hráče = skutečné skóre letu (doplní se po nárazu), přeskočil Báru a Tomáše ne
const WEEK2 = (sc) => mk([['Klára', 371340, 7], ['Tomáš', 348900, 5], ['Dominik', sc, 2], ['Bára Nováková', 283200, 3], ['Ondra', 129760, 4], ['Eliška', 98200, 1]]);
const ALL = mk([['Klára', 571340, 7], ['Tomáš', 448900, 5], ['Dominik', 140472, 2], ['Bára Nováková', 93200, 3], ['Ondra', 59760, 4]]);
const S = { w: '2026-12-21', wb: 241480, wk: 2, n: 6, days: ['2026-12-21'], d: '2026-12-23', db: 241480 };
const init = ([S, W, D, A]) => { const T = __t; T.k7day('2026-12-23'); T.k7do.set({ L: { lvl: 2, st: 12 }, Y: { last: '2026-12-22', st: 4, best: 4 } }); T.set('nFl', 30); T.sec(7); T.bank(2450); T.set('gad', 'bomb'); T.k21do.set({ S, rk: 4 }); T.lbBoard({ week: W, day: D, all: A }); T.menu(); };
const killToast = () => { const k = () => document.querySelectorAll('.bdgt').forEach((e) => (e.style.display = 'none')); k(); setInterval(k, 30); };
(async () => {
  for (const [vp, suf] of [[{ width: 1280, height: 720 }, ''], [{ width: 844, height: 390 }, '-844']]) {
    const { browser, page, errs } = await open(vp, { name: 'Dominik', ls: LS0, touch: !!suf });
    const ev = (f, a) => page.evaluate(f, a);
    await ev(init, [S, WEEK, DAY, ALL]);
    await ev(killToast);
    await page.waitForTimeout(1200);
    if (!suf) await page.screenshot({ path: OUT + '/menu.png' });
    await ev(() => __t.k21do.pre());
    await page.waitForTimeout(900);
    await page.screenshot({ path: OUT + '/predstartem' + suf + '.png' });
    if (!suf) {
      // let, kolo 1: kousek lesa
      await ev(() => { window.__god = true; __t.set('norev', 1); document.getElementById('go').click(); });
      await page.waitForTimeout(5200);
      await page.screenshot({ path: OUT + '/let.png' });
      // přes pól do kola 2
      await ev(() => { const T = __t; window.__frz = true; for (let p = 0; p < 4; p++) { T.setT(119.98); for (let i = 0; i < 3; i++) T.step(1 / 60); } window.__frz = false; });
      await page.waitForTimeout(800);
      await page.screenshot({ path: OUT + '/kolo2.png' });
      await page.waitForTimeout(2600);
    } else {
      await ev(() => { window.__god = true; __t.set('norev', 1); document.getElementById('go').click(); });
      await page.waitForTimeout(600);
      await ev(() => { const T = __t; window.__frz = true; for (let p = 0; p < 4; p++) { T.setT(119.98); for (let i = 0; i < 3; i++) T.step(1 / 60); } T.setT(50); window.__frz = false; });
    }
    // po letu (pád ve 2. kole): nový rekord týdne, posun o 2 příčky
    const sc = await ev(() => { window.__god = false; __t.n8die(); return __t.k21().res.sc; });
    await ev(([W, sc]) => { const T = __t; T.lbBoard({ week: W, all: W }); T.lb({ rank: 3, rank_old: 4, new_best: true, best: sc, total: 24, passed: [], passed_n: 1 }); }, [WEEK2(sc), sc]);
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 });
    await page.waitForTimeout(6500);
    await page.screenshot({ path: OUT + '/poletu' + suf + '.png' });
    if (!suf) {
      // klasika po letu: žebříček Celkem
      await ev(([A]) => { const T = __t; T.menu(); T.lbBoard({ all: A }); T.lb({ rank: 3, rank_old: 3, new_best: false, best: 140472, total: 24, passed: [], passed_n: 0 }); window.__frz = true; T.start(); for (let i = 0; i < 60 * 12; i++) T.step(1 / 60); T.n8die(); window.__frz = false; }, [ALL]);
      await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 });
      await page.waitForTimeout(6500);
      await page.screenshot({ path: OUT + '/poletu-klasika.png' });
    }
    if (errs.length) console.log('chyby:', errs);
    await browser.close();
  }
  // menu nového hráče (bez slotů, bez mapy, bez karty)
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { name: 'Dominik', first: 1, ls: { 'xm:T-host:intro': 1 } });
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + '/menu-novy-hrac.png' });
  if (errs.length) console.log('chyby:', errs);
  await browser.close();
  console.log('hotovo', OUT);
})();
