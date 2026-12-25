// Natáčení čistého letu pro střih: bez lišty, plátno 1920×1080, 60 snímků/s, stejné semínko = stejný záběr.
// node natoc-let.js složka '{"kap":0,"od":0,"sec":12,"seed":32,"yr":1}'   kap = úsek roku 1 (0–11: les 0–2, město 3–5, mraky 6–8, pól 9–11), od = posun v s
// Letí autopilot (vyhýbá se překážkám, míří na dárky), Santa je nesmrtelný. Snímky f0000.jpg… složit: ffmpeg -framerate 60 -i f%04d.jpg
const { open } = require('./h.js'), fs = require('fs');
const OUT = process.argv[2] || '/tmp/nat-let', A = Object.assign({ kap: 0, od: 0, sec: 12, seed: 32, yr: 1 }, JSON.parse(process.argv[3] || '{}'));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const { browser, page, errs } = await open({ width: 1920, height: 1080 }, { dsf: 2, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': false, 'nr-gfx': 'high' } });
  const r = await page.evaluate(([yr, p, sd, od]) => {
    let s = sd; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    window.requestAnimationFrame = () => 0; window.__god = window.__frz = window.__nohud = true; const T = __t; T.sec(12, p); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 7); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('yPick', yr > 1);
    if (yr > 1) T.y16do.yStartSet(0); T.start(); T.pause(false);
    if (od) T.setT(T.g().t + od);
    window.__fly = () => { const G = T.g(), X = G.PX; let best = 1e9, ty = 250; const L = window.__k6.g().LT.cur;
      for (let yy = 70; yy < 430; yy += 10) { let q = Math.abs(yy - 250) * 0.1 + Math.abs(yy - G.y) * 0.1;
        for (const o of G.obs) { if (o.x < X - 60 || o.x > X + 320) continue; const dx = (Math.cos(o.a) * o.len) / 2, dy = (Math.sin(o.a) * o.len) / 2; let d = 1e9;
          for (let u = -1; u <= 1; u += 0.1) d = Math.min(d, Math.abs(o.y + dy * u - yy) + (Math.abs(o.x + dx * u - X) > 160 ? 60 : 0)); if (d < 80) q += (80 - d) * 7; }
        for (const g of G.prs) { if (g.x < X + 20 || g.x > X + 260) continue; const d = Math.abs(g.y - yy); if (d < 40) q -= (40 - d) * 0.9; }   // dárky lákají
        if (L) for (const by of L.ys) { const d = Math.abs(by - yy); if (d < 70) q += (70 - d) * 9; }                                           // blesk odpuzuje
        if (q < best) { best = q; ty = yy; } }
      T.hold(G.y + G.vy * 0.13 > ty); };
    for (let n = 0; n < 240; n++) { __fly(); T.step(1 / 60); }
    const G = T.g(); return { pas: G.pas, t: G.t, zi: G.zi, zone: G.zone };
  }, [A.yr, A.kap, A.seed + A.kap, A.od]);
  let i = 0; for (; i < A.sec * 60; i++) { const u = await page.evaluate(() => { __fly(); __t.step(1 / 60); __t.draw(); return document.getElementById('c').toDataURL('image/jpeg', 0.93); });
    fs.writeFileSync(`${OUT}/f${String(i).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
  console.log(JSON.stringify(r), 'snímků', i, errs.slice(0, 3)); await browser.close();
})();
