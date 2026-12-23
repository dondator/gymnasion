// K48: snímky vzhledu libovolného roku, po jednom z každé kapitoly (stejné semínko = stejná trať, dá se srovnávat vzhled).
// node rokshot.js složka '{"yr":5,"q":"","low":0,"vp":[844,390],"co":"ob","kap":[0,1,2,3],"nm":"rok5"}'
// co: ob = překážka a dárky v záběru | lt = varování blesku | lc = řetěz (město) | mg = ledová brána (pól) | pr = přechod na další kapitolu | home = konec roku
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir(), A = Object.assign({ yr: 5, co: 'ob', kap: [0, 1, 2, 3], nm: 'rok' }, JSON.parse(process.argv[3] || '{}'));
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const [w, h] = A.vp || [1280, 720];
  const { browser, page, errs } = await open({ width: w, height: h }, { q: A.q, dsf: A.dsf, touch: w < 1000, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': !!A.low } });
  for (const p of A.kap) {
    const r = await page.evaluate(([yr, p, co, sd, od]) => {
      let s = sd; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
      window.requestAnimationFrame = () => 0; window.__god = window.__frz = true; const T = __t; T.sec(12); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 7); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('yPick', yr > 1);
      if (yr > 1) T.y16do.yStartSet(0); T.start(); T.pause(false);
      for (let k = 0; k < p; k++) { T.setT(119.95); for (let i = 0; i < 9 && T.g().pas === k; i++) T.step(1 / 60); }
      const fly = () => { const G = T.g(), X = G.PX; let best = 1e9, ty = 250;
        for (let yy = 70; yy < 430; yy += 12) { let q = Math.abs(yy - 250) * 0.15 + Math.abs(yy - G.y) * 0.12;
          for (const o of G.obs) { if (o.x < X - 60 || o.x > X + 300) continue; const dx = (Math.cos(o.a) * o.len) / 2, dy = (Math.sin(o.a) * o.len) / 2; let d = 1e9;
            for (let u = -1; u <= 1; u += 0.1) d = Math.min(d, Math.abs(o.y + dy * u - yy) + (Math.abs(o.x + dx * u - X) > 150 ? 60 : 0)); if (d < 85) q += (85 - d) * 6; }
          if (q < best) { best = q; ty = yy; } }
        T.hold(G.y + G.vy * 0.13 > ty); T.step(1 / 60); };
      T.setT(co === 'pr' || co === 'home' ? 112 : od || [44, 44, 16, 14][p]); let n = 0;
      for (; n < 60 * 70; n++) {
        fly(); if (n % 6 === 0) T.draw(); if (n < 420 && co !== 'pr' && co !== 'home') continue;
        const G = T.g(), Q = window.__k6.g(), V = G.obs.filter((o) => !o.gone && o.x > G.PX + 120 && o.x < 880), P = G.prs.filter((o) => o.x > G.PX + 60 && o.x < 900);
        if (co === 'pr' ? G.pas > p && G.t > 1.2 : co === 'home' ? G.st !== 'play' && ++s && n > 60 * 12 : co === 'lt' ? Q.LT.cur && Q.LT.cur.w > 0 && Q.LT.cur.w < Q.LT.cur.w0 * 0.5 : co === 'lc' ? Q.lcs.some((c) => c.x > 420 && c.x < 700) : co === 'mg' ? V.some((o) => o.mg && o.x < 700) : !Q.LT.ph && V.some((o) => o.x > 420 && o.x < 800) && P.length > 2) break;
      }
      for (let i = 0; i < 10; i++) T.draw(); T.post(); const G = T.g();
      return ['rok ' + T.y16().yP, 'kapitola ' + (G.pas + 1), G.t.toFixed(1) + ' s', G.st, n, G.obs.length + ' překážek'];
    }, [A.yr, p, A.co, (A.seed || 32) + p, A.od]);
    await page.waitForTimeout(400); await page.evaluate(() => { __t.draw(); __t.post(); }); await page.screenshot({ path: `${OUT}/${A.nm}-${A.co}-${p}.png` }); console.log(A.nm, A.co, r.join(' | '));
  }
  if (errs.length) console.log('CHYBY', errs.slice(0, 5)); await browser.close();
})();
