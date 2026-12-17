// K13: obrázky značky nové mechaniky a stupňovaných blesků: node k13shot.js složka [jen,část,jmen]
// Velikosti 1280×720 a 844×390. Hru krokuje ručně bez nárazů (jako shot.js).
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir();
const ONLY = process.argv[3] ? process.argv[3].split(',') : null;
// [jméno, úsek, podmínka (G = T.g(), K = __k6.g(), B = __k6.g().K6.ban), nejdéle s, vynulovat viděné značky, FS přepis]
const S = [
  ['31-uvod-banner', 6, 'G.t > 0.9', 3, 1],
  ['31-znacka', 6, 'B && B.on && B.l < 1.6', 8, 1],
  ['32-znacka', 7, 'B && B.on && B.l < 1.6', 10, 1],
  ['32-blesk-1', 7, 'K.LT.cur && K.LT.cur.w > 0 && K.LT.cur.w < 0.5', 40, 0],
  ['33-blesk-2', 8, 'K.LT.cur && K.LT.cur.ys.length === 2 && K.LT.cur.w > 0 && K.LT.cur.w < 0.5', 90, 0],
  ['33-blesk-3', 8, 'K.LT.cur && K.LT.cur.ys.length === 3 && K.LT.cur.w > 0 && K.LT.cur.w < 0.5', 120, 0],
  ['43-blesk-3-uder', 11, 'K.LT.cur && K.LT.cur.ys.length === 3 && K.LT.cur.w <= 0 && K.LT.cur.s > 0.25', 120, 0],
];
(async () => {
  const all = [];
  for (const vp of [{ width: 1280, height: 720 }, { width: 844, height: 390 }]) {
    const { browser, page, errs } = await open(vp, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
    for (const [name, sec, cond, maxS, clr] of S) {
      if (ONLY && !ONLY.some((o) => name.includes(o))) continue;
      const r = await page.evaluate(([sec, cond, maxS, clr]) => {
        if (clr) for (const k of Object.keys(localStorage)) if (k.includes('k6seen')) localStorage.removeItem(k);
        const T = window.__t, f = new Function('G', 'K', 'B', 'return ' + cond);
        window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(sec);
        T.pause(false); T.start();
        let ok = false;
        for (let i = 0; i < maxS * 60; i++) {
          const G = T.g();
          const p = G.prs.find((q) => q.x > G.PX + 20 && q.x < G.PX + 260), ty = p ? p.y : 256;
          T.hold(G.y + G.vy * 0.13 > ty); T.step(1 / 60);
          const K = window.__k6.g();
          if (f(T.g(), K, K.K6.ban)) { ok = true; break; }
        }
        T.draw(); T.post();
        return ok;
      }, [sec, cond, maxS, clr]);
      const fn = `${OUT}/k13-${name}-${vp.width}.png`;
      await page.screenshot({ path: fn });
      all.push(fn + (r ? '' : ' (podmínka nesplněna)'));
    }
    if (errs.length) all.push('chyby: ' + errs.join(' | '));
    await browser.close();
  }
  console.log(all.join('\n'));
})();
