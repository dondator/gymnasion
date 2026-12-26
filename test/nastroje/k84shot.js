// K84: obrázky Rudého měsíce se soupeři v letu, metami týdne a prvním letem dne. node k84shot.js složka [jen]
// let (cedulka soupeře v krajině + ukazatel v liště), predlet (okamžik předletění s hláškou), dve (dvě cedulky blízko sebe a skupina „+2“),
// rekord (vlastní lucerna TY), pred (před startem: mety a štítek prvního letu dne), po (po letu: karta mety a odstup ve vteřinách),
// les (cedulka v lese), mraky (cedulka a lucerna nad mraky), prvni (jsem první, můj rekord přede mnou), malo (méně efektů) – každý i ve velikosti 844×390 (-844).
const { open } = require('./h.js');
const OUT = process.argv[2] || '/tmp/k84', only = process.argv[3];
require('fs').mkdirSync(OUT, { recursive: true });
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:best': 40472, 'xm:T-host:bank': 2450, 'xm:T-host:fl': 3 };
const LK = { 'Klára': '{"c":"peng"}', 'Tomáš': '{"c":"robot"}', 'Bára Nováková': '{"c":"elf"}', 'Ondra': '{"c":"snow"}', 'Eliška': '{"c":"santaG"}', 'Matěj': '{"c":"ninja"}', 'Viktorie': '{"c":"astro"}', 'Petr': '{"c":"medved"}' };
const rmSc = (p) => { const q = Math.round(p * 1000); return Math.floor((250000 * q + q * q) / 500000); };
const mk = (a) => a.slice().sort((x, y) => y[1] - x[1]).map(([n, s], i) => ({ pos: i + 1, display_name: n, score: s, lvl: 3, look: LK[n] || '', is_me: n === 'Dominik' }));
// tabulka týdne: [jméno, čas letu v s]
const tab = (a) => mk(a.map(([n, p]) => [n, rmSc(p)]));
const WEEK = tab([['Klára', 204], ['Tomáš', 96], ['Bára Nováková', 71.5], ['Dominik', 52], ['Ondra', 44], ['Eliška', 31], ['Matěj', 19]]);
const WEEK2 = tab([['Klára', 204], ['Tomáš', 96], ['Bára Nováková', 48.6], ['Viktorie', 48.3], ['Petr', 48.1], ['Dominik', 30], ['Ondra', 47.3], ['Eliška', 45.6], ['Matěj', 19]]);
const INFO = (mam, je) => ({ meritko: 'rm', rm_v: 2, rm_mety: { p: [[37200, 300], [120000, 1000], [330000, 3000]], mam, den: { s: 20, d: 200, je } } });
const init = ([wb, W, info, low]) => { const T = __t; T.k7day('2026-12-23'); T.k7do.set({ L: { lvl: 2, st: 12 }, Y: { last: '2026-12-22', st: 4, best: 4 } }); T.set('nFl', 30); T.sec(7); T.bank(2450);
  T.k21do.set({ S: { v: 2, w: '2026-12-21', wb, wk: 1, n: 6, days: ['2026-12-21'], d: '2026-12-23', db: wb }, rk: 4 }); T.lbBoard(W ? { week: W, day: W, all: W } : null); if (info) T.n8().info = info; __fx.setLowFx(!!low); T.menu(); };
const killToast = () => { const k = () => document.querySelectorAll('.bdgt').forEach((e) => (e.style.display = 'none')); k(); setInterval(k, 30); };
// doletí do času T (s od startu): přes hranice kapitol jako ve hře, posledních „run“ s normálním krokem (ať je trať plná a cedulky ukotvené)
const fly = ([T]) => { const t = __t; window.__frz = true; window.__god = true; let n = 0;
  while (t.k21().pos < T - 1e-6 && n++ < 60000) t.step(1 / 60);
  t.draw(); t.post && t.post(); };
const ST = [
  // [jméno, rekord týdne hráče (s), tabulka, čas snímku (s), info, méně efektů]
  ['let', 52, WEEK, 70.2, null],
  ['predlet', 52, WEEK, 71.62, null],
  ['dve', 30, WEEK2, 46.7, null],
  ['rekord', 52, WEEK, 50.7, null],
  ['les', 52, WEEK, 18.2, null],
  ['mraky', 61, tab([['Klára', 204], ['Tomáš', 96], ['Bára Nováková', 71.5], ['Dominik', 61], ['Ondra', 44], ['Eliška', 31], ['Matěj', 19]]), 70.3, null],
  ['prvni', 96.8, tab([['Dominik', 96.8], ['Klára', 94], ['Tomáš', 90], ['Ondra', 44]]), 95.4, null],
  ['malo', 52, WEEK, 70.2, null, 1],
];
(async () => {
  for (const [vp, suf] of [[{ width: 1280, height: 720 }, ''], [{ width: 844, height: 390 }, '-844']]) {
    for (const [nm, wbp, W, T, info, low] of ST) {
      if (only && only !== nm) continue;
      const { browser, page, errs } = await open(vp, { name: 'Dominik', ls: LS0, touch: !!suf });
      const ev = (f, a) => page.evaluate(f, a);
      await ev(init, [rmSc(wbp), W, info, low]);
      await ev(killToast);
      await page.waitForTimeout(500);
      await ev(() => __t.k21do.pre());
      await page.waitForTimeout(500);
      await ev(() => { window.__god = true; __t.set('norev', 1); document.getElementById('go').click(); });
      await page.waitForTimeout(400);
      await ev(fly, [T]);
      await page.waitForTimeout(250);
      await page.screenshot({ path: OUT + '/' + nm + suf + '.png' });
      const k = await ev(() => __t.k84());
      console.log(nm + suf, JSON.stringify({ on: k.on, ti: k.ti, vis: k.vis, hud: k.hud, log: k.log, G: k.G.map((g) => [g.nm, g.n, Math.round(g.x)]), me: k.me && Math.round(k.me.x) }));
      if (errs.length) console.log('chyby:', errs);
      await browser.close();
    }
    // před startem a po letu
    for (const nm of ['pred', 'pred-hotovo', 'pred-bez', 'po', 'po-zlato']) {
      if (only && only !== nm) continue;
      const { browser, page, errs } = await open(vp, { name: 'Dominik', ls: LS0, touch: !!suf });
      const ev = (f, a) => page.evaluate(f, a);
      const mam = nm === 'pred-hotovo' ? [1, 2, 3] : nm === 'po-zlato' ? [] : [1];
      await ev(init, [rmSc(nm === 'pred-hotovo' ? 310 : 131), WEEK, nm === 'pred-bez' ? null : INFO(mam, nm === 'pred-hotovo'), 0]);
      await ev(killToast);
      await page.waitForTimeout(500);
      await ev(() => __t.k21do.pre());
      await page.waitForTimeout(700);
      if (nm.startsWith('pred')) await page.screenshot({ path: OUT + '/' + nm + suf + '.png' });
      else {
        await ev(() => { window.__god = true; __t.set('norev', 1); document.getElementById('go').click(); });
        await page.waitForTimeout(400);
        await ev(fly, [nm === 'po' ? 152.3 : 301]);
        const meta = nm === 'po' ? [{ m: 2, d: 1000 }] : [{ m: 1, d: 300 }, { m: 2, d: 1000 }, { m: 3, d: 3000 }];
        const sc = await ev((d) => { window.__frz = false; window.__god = false; __t.lb(d); __t.n8die(); return __t.k21().res.sc; }, { rank: 2, rank_old: 4, new_best: true, total: 24, passed: [], passed_n: 2, meta, den: 200 });
        const W2 = mk(WEEK.map((r) => [r.display_name, r.is_me ? sc : r.score]));
        await ev((W) => __t.lbBoard({ week: W, all: W }), W2);
        await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 });
        await page.waitForTimeout(2600);
        await page.screenshot({ path: OUT + '/' + nm + suf + '.png' });
        if (nm === 'po') { await page.waitForTimeout(3300); await page.screenshot({ path: OUT + '/' + nm + '-2' + suf + '.png' }); }
        console.log(nm + suf, JSON.stringify(await ev(() => ({ k79: __t.k79(), res: __t.k84().res, endB: __t.k84().endB }))));
      }
      if (errs.length) console.log('chyby:', errs);
      await browser.close();
    }
  }
  console.log('hotovo', OUT);
})();
