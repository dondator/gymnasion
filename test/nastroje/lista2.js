// Lišta postupu a skóre, druhé kolo (23. 12.): node lista2.js složka-na-snímky; obrázky pak složí lista2-mrizka.py
const { open } = require('./h.js');
const fs = require('fs'), OUT = process.argv[2] || '/tmp/lista2-snimky';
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
    else { const N = +m[1], h = { r2: 2, r4: 0, sk: 2 }[m]; T.sec(12); T.set('yr', N || 2); T.set('yOld', 0); T.set('ycU', h); T.set('yPick', true); T.y16do.yStartSet(h); T.start(); T.lisS({ b0: T.lisSc() }); sim(2);
      if (N === 4) { cross(); T.setT(30); sim(8); } else if (m === 'sk') { T.setT(58); sim(4); T.setT(90); sim(9.6); } else { T.setT(26); sim(8); } }
    const M = T.k7().M; if (M.m[0]) M.m[0].fd = 1;
  }, m);
  const shot = async (name, v, o, toast) => {
    for (let k = 0; k < 2; k++) {
      await page.evaluate(([v, o, toast]) => { const T = __t; T.lisS(Object.assign({ s: '', row: 1 }, o)); T.lista(v); T.k5set({ obs: T.g().obs.filter((o) => !((o.x > 330 || T.lista().v[0] === 'C') && o.y - (o.len || 0) / 2 < 90)) }); T.k13do.set({ ban: null, fxBan: 0, LT: { cur: null, ph: 0, dark: 0 }, toasts: toast ? [{ l: 2, txt: toast, z: 1, ck: 1 }] : [] }); T.k7().q.length = 0; T.draw(); T.post(); }, [v, o || {}, toast]);
      await page.waitForTimeout(80);
    }
    await page.screenshot({ path: `${OUT}/${name}.png` });
  };
  const t = tel ? '-tel' : '';
  if (m === 'sk') {
    if (!tel) {
      await shot('sk-S1', 'C2', { s: 'S1', row: 2 }); await shot('sk-S2', 'C2', { s: 'S2' }); await shot('sk-S2b', 'C0', { s: 'S2' });
      await page.evaluate(() => { const T = __t; T.setT(119.5); sim(1.4); });
      await shot('sk-S2c', 'C0', { s: 'S2' }, '+1 pasáž');
    } else { await shot('sk-S1-tel', 'C2', { s: 'S1', row: 2 }); await shot('sk-S2-tel', 'C0', { s: 'S2' }); }
  } else {
    for (const v of ['C2', 'C2m', 'E2', 'E3']) await shot(`${m}-blok-${v}${t}`, v);
    if (!tel) {
      await page.evaluate((m) => { __t.setT({ r1: 80, r2: 60, r4: 120, rm: 120 }[m] - 4); sim(3.15); }, m);
      for (const v of ['E2', 'E3']) await shot(`${m}-cil-${v}`, v);
    }
  }
  if (errs.length) console.log(m, tel, JSON.stringify(errs));
  await browser.close();
};
(async () => {
  await Promise.all([['r1'], ['r2'], ['r4'], ['rm'], ['r2', 1], ['sk'], ['sk', 1]].map((a) => job(...a)));
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { dsf: 2, now: '2026-12-23T10:00', ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  for (const z of ['Z1', 'Z2']) {
    await page.evaluate((z) => __t.lisTopas(z, [
      ['Týna', 24, 3, 6, 'Oblaky do bouře', 38, '{"c":"peng","p":"prop"}', 'polarka'], ['Kuba', 19, 3, 1, 'Vsí do vánice', 71, '{"c":"robot","cv":"grey"}'],
      ['Host', 15, 2, 5, 'Mezi mrakodrapy', 64, null], ['Eliška', 12, 2, 0, 'Lesem ke vsi', 22, '{"c":"peng"}'], ['Matěj', 7, 1, 9, 'Ledové kry', 85, '{"c":"robot"}'],
    ].map((q, i) => ({ pos: i + 1, display_name: q[0], lvl: q[1], ly: q[2], lp: q[3], ln: q[4], lu: q[5], look: q[6], frame: q[7], crown: i === 0, is_me: i === 2, score: 1 }))), z);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${z}.png` });
  }
  // sada čtverečků pasáží (p0–p12), 256 px
  await page.setViewportSize({ width: 400, height: 400 });
  const svg = await page.evaluate(() => __t.lisSvg());
  for (let i = 0; i < svg.length; i++) {
    await page.setContent('<body style="margin:0;background:transparent"><svg style="display:block" xmlns="http://www.w3.org/2000/svg" width="128" height="120" viewBox="0 0 64 60">' + svg[i] + '</svg>');
    await page.screenshot({ path: `${OUT}/p${i}.png`, omitBackground: true, clip: { x: 0, y: 0, width: 128, height: 120 } });
  }
  if (errs.length) console.log(JSON.stringify(errs));
  await browser.close();
})();
