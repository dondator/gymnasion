// K42: snímky skutečného roku 3 „Svítání“ (paleta a cizí překážky přesně jako ve hře).
// node rok3shot.js složka ['{"only":["les"],"yr":3,"low":0,"vp":[844,390]}'] ; "cizi":1 = počká na cizí trám nebo visící věc; jinak snímek s co nejvíc cizími překážkami v záběru
const { open } = require('./h.js');
const OUT = process.argv[2] || '/tmp/rok3', A = JSON.parse(process.argv[3] || '{}');
require('fs').mkdirSync(OUT, { recursive: true });
// [jméno, kapitola, od s, do s]; pr-* = přechody mezi kapitolami (snímek přesně v čase)
const C = [['les', 0, 8, 38], ['vesnice', 0, 44, 76], ['vanice', 0, 84, 108], ['predmesti', 1, 8, 38], ['centrum', 1, 44, 76], ['mrakodrapy', 1, 84, 108],
  ['oblaka', 2, 8, 38], ['boure', 2, 44, 76], ['hvezdy', 2, 84, 108], ['kry', 3, 8, 38], ['zare', 3, 44, 76], ['dilna', 3, 84, 108],
  ['pr1', 0, 119], ['pr2', 1, 119], ['pr3', 2, 119]].filter((c) => !A.only || A.only.includes(c[0]));
(async () => {
  const [w, h] = A.vp || [1280, 720];
  const { browser, page, errs } = await open({ width: w, height: h }, { touch: w < 1000, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': !!A.low } });
  for (const [name, p, a, b] of C) {
    const r = await page.evaluate(([yr, p, a, b, sd, cz]) => {
      let s = sd; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
      window.__god = true; window.__frz = true; const T = __t; T.sec(12); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 6); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('yPick', true);
      T.y16do.yStartSet(2 * p); T.start(); T.pause(false); T.setT(b ? a : a - 12);
      const fly = () => { const G = T.g(), X = G.PX; let best = 1e9, ty = 250;
        for (let yy = 70; yy < 430; yy += 12) { let q = Math.abs(yy - 250) * 0.15 + Math.abs(yy - G.y) * 0.12;
          for (const o of G.obs) { if (o.x < X - 60 || o.x > X + 300) continue; const dx = (Math.cos(o.a) * o.len) / 2, dy = (Math.sin(o.a) * o.len) / 2; let d = 1e9;
            for (let u = -1; u <= 1; u += 0.1) d = Math.min(d, Math.abs(o.y + dy * u - yy) + (Math.abs(o.x + dx * u - X) > 150 ? 60 : 0)); if (d < 85) q += (85 - d) * 6; }
          if (q < best) { best = q; ty = yy; } }
        T.hold(G.y + G.vy * 0.13 > ty); T.step(1 / 60); };
      const n0 = [0, 0]; let n = 0;
      const now = () => T.g().t + 120 * (T.g().pas - p);
      const sco = () => { const G = T.g(), V = G.obs.filter((o) => !o.gone && o.x > 200 && o.x < 900), al = new Set(V.map((o) => (o.pz == null ? p : o.mg ? 9 : o.pz) + o.k)); const fr = V.filter((o) => (o.pz != null && o.pz !== p) || (o.mg && p !== 3)).length; return fr ? fr * 2 + al.size : 0; };
      if (!b) { while (now() < a && n++ < 5000) { fly(); if (n % 6 === 0) T.draw(); } }
      else { const lc = () => (p === 0 && window.__k6.g().lcs.some((c) => c.st && c.x > 250 && c.x < 850) ? 3 : 0);
        while (now() < b && n++ < 5000) { fly(); if (n % 10 === 0) T.draw(); if (n > 150 && (cz ? T.g().obs.some((o) => !o.mg && o.k !== 'ch' && o.pz != null && o.pz !== p && o.x > 380 && o.x < 760) || lc() : sco() + lc() >= 5)) break; } }
      for (let i = 0; i < 10; i++) T.draw(); T.post();
      const G = T.g(); return [now().toFixed(1), JSON.stringify(T.rok3().sky), G.obs.map((o) => o.k + (o.pz == null ? '' : o.pz) + (o.mg ? 'mg' : '') + '@' + Math.round(o.x)).join(' ')];
    }, [A.yr || 3, p, a, b, (A.seed || 32) + p, !!A.cizi]);
    await page.waitForTimeout(60); await page.screenshot({ path: `${OUT}/${name}.png` }); console.log(name, ...r);
  }
  console.log('chyby:', errs.slice(0, 5)); await browser.close();
})();
