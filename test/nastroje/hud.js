// Návrh horního pruhu a žebříčku podle výběru (23. 12. večer): node hud.js složka-na-snímky; skládá hud-mrizka.py
const { open } = require('./h.js');
const fs = require('fs'), OUT = process.argv[2] || '/tmp/hud-snimky';
fs.mkdirSync(OUT, { recursive: true });
const job = async (m, tel) => {
  const { browser, page, errs } = await open(tel ? { width: 844, height: 390 } : { width: 1280, height: 720 }, { touch: !!tel, dsf: 2, now: '2026-12-23T10:00', ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:best': 90000 } });
  await page.evaluate((m) => {
    window.__god = true; window.__frz = true;
    const T = __t; T.k7day('2026-12-23'); T.set('tut', 3); T.set('norev', 1); T.set('nFl', 30); T.set('upl', {});
    window.sim = (s) => { for (let i = 0; i < s * 60; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 270); T.step(1 / 60); } };
    window.cross = () => { T.setT(119.9); sim(16); };
    T.bank(2000);
    if (m === 'r1') { T.sec(1); T.set('yPick', false); T.start(); sim(3); T.setT(56); sim(8); }
    else if (m === 'rm') { T.sec(12); T.k21do.go(); T.k21do.set({ k: 2 }); sim(2); cross(); cross(); T.setT(58); sim(8); }
    else { const N = +m[1]; T.sec(12); T.set('yr', N); T.set('yOld', 0); T.set('ycU', N === 2 ? 2 : 0); T.set('yPick', true); T.y16do.yStartSet(N === 2 ? 2 : 0); T.start(); sim(2);
      if (N === 4) { cross(); T.setT(66); sim(8); } else { T.setT(28); sim(8); } }
    const M = T.k7().M; if (M.m[0]) M.m[0].fd = 1;
  }, m);
  const shot = async (name, toast) => {
    for (let k = 0; k < 2; k++) {
      await page.evaluate((toast) => { const T = __t; T.lisS({ s: 'S2' }); T.lista('E2'); T.k5set({ gifts: 23, obs: T.g().obs.filter((o) => o.x > 330 && o.x < 650 && o.y > 200) }); Object.assign(T.k5().k5, { chS: 3, nrS: 0, incT: 0 }); T.k13do.set({ ban: null, fxBan: 0, LT: { cur: null, ph: 0, dark: 0 }, toasts: toast ? [{ l: 2, txt: toast, z: 1, ck: 1 }] : [] }); T.k7().q.length = 0; T.draw(); T.post(); }, toast);
      await page.waitForTimeout(80);
    }
    await page.screenshot({ path: `${OUT}/${name}.png` });
  };
  await shot(m + (tel ? '-tel' : ''));
  if (m === 'r2' && !tel) {
    await page.evaluate(() => { __t.setT(56); sim(3.2); }); await shot('cil');
    await page.evaluate(() => { __t.setT(59.5); sim(1.4); }); await shot('plus', '+1 pasáž');
  }
  if (errs.length) console.log(m, tel, JSON.stringify(errs));
  await browser.close();
};
const ROWS = [['Týna', 31, 5, 6, 'Oblaky do bouře', 38, '{"c":"peng","p":"prop"}', 'polarka'], ['Kuba', 24, 4, 1, 'Vsí do vánice', 71, '{"c":"robot","cv":"grey"}'], ['Adam', 19, 3, 9, 'Kry pod září', 12, '{"c":"peng"}'],
  ['Host', 15, 2, 5, 'Mezi mrakodrapy', 64, null], ['Eliška', 12, 2, 0, 'Lesem ke vsi', 22, '{"c":"peng"}'], ['Matěj', 7, 1, 9, 'Ledové kry', 85, '{"c":"robot"}']]
  .map((q, i) => ({ pos: i + 1, display_name: q[0], lvl: q[1], ly: q[2], lp: q[3], ln: q[4], lu: q[5], look: q[6], frame: q[7], crown: i === 0, is_me: i === 3, score: 1 }));
const board = async (tel) => {
  const { browser, page, errs } = await open(tel ? { width: 844, height: 390 } : { width: 1280, height: 720 }, { touch: !!tel, dsf: 2, now: '2026-12-23T10:00', ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  for (const z of ['ZA', 'ZB']) {
    await page.evaluate(([z, r]) => __t.lisTopas(z, r), [z, ROWS]);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${z}${tel ? '-tel' : ''}.png` });
  }
  if (!tel) {
    const c = await page.evaluate(() => [0, 1].map((me) => [1, 2, 3, 4, 5, 6].map((n) => __t.lisChip(n, me)).join('')));
    await page.setContent(`<body style="margin:0">${c.map((q, i) => `<div style="display:flex;gap:22px;padding:12px 16px;width:640px;box-sizing:border-box;background:${i ? '#FFD21F' : '#0B1B55'}">${q}</div>`).join('')}`);
    await page.screenshot({ path: `${OUT}/stitky.png`, clip: { x: 0, y: 0, width: 640, height: 108 } });
  }
  if (errs.length) console.log('board', JSON.stringify(errs));
  await browser.close();
};
Promise.all([job('r1'), job('r2'), job('r4'), job('rm'), job('r2', 1), board(), board(1)]);
