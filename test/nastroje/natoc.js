// Natáčení záběrů pro videa: hra se krokuje ručně (stejné semínko = stejný záběr), snímky jdou rovnou z plátna (bez horní lišty a DOM).
// node natoc.js složka '{"kap":2,"seed":34,"vp":[1920,1080],"dsf":2}'  → snímky f0000.jpg…, meta.json (poloha Santy v každém snímku)
// Záběr "blesk": varování běžnou rychlostí, úder zpomaleně (dt/4), Santa těsně pod čarou blesku.
const { open } = require('./h.js'), fs = require('fs');
const OUT = process.argv[2] || '/tmp/nat', A = Object.assign({ kap: 2, seed: 34, yr: 1, vp: [1920, 1080], dsf: 2, od: 16, pre: 40, slow: 4, off: 46 }, JSON.parse(process.argv[3] || '{}'));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const { browser, page, errs } = await open({ width: A.vp[0], height: A.vp[1] }, { dsf: A.dsf, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': false, 'nr-gfx': 'high' } });
  const r = await page.evaluate(([yr, p, sd, od]) => {
    let s = sd; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    window.requestAnimationFrame = () => 0; window.__god = window.__frz = window.__nohud = true; const T = __t; T.sec(12); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 7); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('yPick', yr > 1);
    if (yr > 1) T.y16do.yStartSet(0); T.start(); T.pause(false);
    for (let k = 0; k < p; k++) { T.setT(119.95); for (let i = 0; i < 9 && T.g().pas === k; i++) T.step(1 / 60); }
    T.setT(od);
    window.__fly = (ty0) => { const G = T.g(), X = G.PX; let best = 1e9, ty = 250;
      if (ty0 != null) ty = ty0; else for (let yy = 70; yy < 430; yy += 12) { let q = Math.abs(yy - 250) * 0.15 + Math.abs(yy - G.y) * 0.12;
        for (const o of G.obs) { if (o.x < X - 60 || o.x > X + 300) continue; const dx = (Math.cos(o.a) * o.len) / 2, dy = (Math.sin(o.a) * o.len) / 2; let d = 1e9;
          for (let u = -1; u <= 1; u += 0.1) d = Math.min(d, Math.abs(o.y + dy * u - yy) + (Math.abs(o.x + dx * u - X) > 150 ? 60 : 0)); if (d < 85) q += (85 - d) * 6; }
        if (q < best) { best = q; ty = yy; } }
      T.hold(G.y + G.vy * 0.13 > ty); };
    let n = 0; for (; n < 60 * 90; n++) { __fly(); T.step(1 / 60); const L = window.__k6.g().LT; if (L.cur && L.cur.w > 0 && n > 300) break; }
    const L = window.__k6.g().LT, G = T.g(); const c = document.getElementById('c');
    return { n, t: G.t, pas: G.pas, ys: L.cur && L.cur.ys, w: L.cur && L.cur.w, y: G.y, PX: G.PX, cw: c.width, ch: c.height, keys: Object.keys(G).slice(0, 60) };
  }, [A.yr, A.kap, A.seed, A.od]);
  console.log(JSON.stringify(r));
  if (!r.ys) { console.log('blesk nenalezen'); await browser.close(); return; }
  const meta = []; let i = 0;
  const snap = async (dt, ty) => { const m = await page.evaluate(([dt, ty]) => { const T = __t; __fly(ty); T.step(dt); T.draw(); const G = T.g(), L = window.__k6.g().LT; return { y: G.y, PX: G.PX, w: L.cur ? L.cur.w : null, s: L.cur ? L.cur.s : null, st: G.st, u: document.getElementById('c').toDataURL('image/jpeg', 0.93) }; }, [dt, ty]);
    fs.writeFileSync(`${OUT}/f${String(i++).padStart(4, '0')}.jpg`, Buffer.from(m.u.split(',')[1], 'base64')); delete m.u; meta.push(m); return m; };
  // cíl: těsně pod čarou blesku nejblíž Santovi
  const by = r.ys.reduce((a, b) => (Math.abs(b - r.y) < Math.abs(a - r.y) ? b : a)), ty = by + A.off;
  let m = { w: r.w };
  while (m.w != null && m.w > 0.12) m = await snap(1 / 60, ty);          // varování, běžná rychlost
  for (let k = 0; k < 150 && (m.w == null || m.w > 0 || (m.s != null && m.s > 0) || k < 40); k++) m = await snap(1 / 60 / A.slow, ty); // úder zpomaleně
  for (let k = 0; k < 20; k++) m = await snap(1 / 60, ty);
  const cut = i; // odtud druhý záběr: náraz do dalšího blesku (bez nesmrtelnosti)
  await page.evaluate(() => { window.__god = false; });
  for (let k = 0; k < 400 && m.st === 'play'; k++) { const L = await page.evaluate(() => { const c = window.__k6.g().LT.cur; return c ? c.ys : null; }); const y2 = L ? L.reduce((a, b) => (Math.abs(b - m.y) < Math.abs(a - m.y) ? b : a)) : ty; m = await snap(1 / 60, L && m.w != null && m.w < 0.5 ? y2 + 6 : y2 + 60); }
  const dead = i; for (let k = 0; k < 80; k++) m = await snap(1 / 60, null);
  fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify({ r, by, ty, cut, dead, meta }));
  console.log('snímků', i, 'cut', cut, 'dead', dead, 'by', by, 'ty', ty, 'stav', m.st); if (errs.length) console.log('CHYBY', errs.slice(0, 4)); await browser.close();
})();
