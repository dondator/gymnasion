// Bot: odehraje hodně letů a měří, kde končí. node bot.js '<json nastavení>'
const { open } = require('./h.js');
const cfg = Object.assign({ n: 100, sec: 0, sel: null, upl: {}, lvl: 'avg', maxT: 400, stopAtSec: false }, JSON.parse(process.argv[2] || '{}'));
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
  const out = await page.evaluate((cfg) => {
    const T = window.__t;
    const LV = { nov: { d: 0.30, noise: 38, lapse: 0.10, look: 330, m: 16 }, avg: { d: 0.20, noise: 24, lapse: 0.05, look: 380, m: 20 }, good: { d: 0.12, noise: 12, lapse: 0.02, look: 430, m: 24 }, pro: { d: 0.05, noise: 4, lapse: 0, look: 480, m: 26 } }[cfg.lvl];
    let sd = cfg.seed || 12345;
    const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.2;
    const segD = (px, py, o) => {
      const dx = (Math.cos(o.a) * o.len) / 2, dy = (Math.sin(o.a) * o.len) / 2, x1 = o.x - dx, y1 = o.y - dy, vx = 2 * dx, vy = 2 * dy;
      let u = ((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy || 1); u = Math.max(0, Math.min(1, u));
      return Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy));
    };
    const res = [];
    for (let f = 0; f < cfg.n; f++) {
      if (T.sec) T.sec(cfg.sec, cfg.sel == null ? cfg.sec : cfg.sel);
      else T.set('pas', Math.floor(cfg.sec / 3));
      T.set('upl', Object.assign({}, cfg.upl)); T.set('tut', 3); if (cfg.hh) T.set('hh', cfg.hh);
      window.__god = !!cfg.god;
      T.start();
      let G = T.g();
      const t0 = G.t, dt = 1 / 60, q = [];
      let tgt = G.y, nz = 0, nzT = 0, lapse = 0, cmd = false, steps = 0;
      while (true) {
        G = T.g();
        if (G.st !== 'play' || G.t - t0 > cfg.maxT) break;
        if (cfg.stopAtSec && Math.floor(G.t / 40) > Math.floor(t0 / 40)) break;
        const PX = G.PX, lo = G.CEIL + 30, hi = G.GROUND - 30;
        // rozhodnutí: nejbližší volná výška vůči překážkám v dohledu
        const near = G.obs.filter((o) => !o.gone && o.x > PX - 70 && o.x < PX + LV.look + Math.abs(Math.cos(o.a) * o.len) / 2);
        const balls = G.balls.filter((b) => (b.fired ? b.x > PX - 40 : b.w < 0.9));
        let best = null, bd = 1e9;
        for (let yy = lo; yy <= hi; yy += 8) {
          let ok = true;
          for (const o of near) {
            const hx = Math.abs(Math.cos(o.a) * o.len) / 2 + 26, th = G.thr(o) + LV.m + (o.spin ? o.len / 2 : 0) + (o.bob ? o.bob * 0.6 : 0);
            for (let k = -hx; k <= hx && ok; k += 13) if (segD(o.x + k, yy, o) < th) ok = false;
            if (!ok) break;
          }
          if (ok) for (const b of balls) if (Math.abs(yy - b.y) < 62) { ok = false; break; }
          if (!ok) continue;
          // přednost: blízko současné výšky, lehce ke středu; dárky lákají
          let c = Math.abs(yy - G.y) + Math.abs(yy - 290) * 0.12;
          if (c < bd) { bd = c; best = yy; }
        }
        if (best == null) best = G.y;
        if (!near.length && !balls.length) {
          // volno: leť za dárky
          let p = null, pd = 1e9;
          for (const g of G.prs) if (g.x > PX + 10 && g.x < PX + 300 && g.x - PX < pd) { pd = g.x - PX; p = g; }
          if (p) best = p.y;
        }
        nzT -= dt; if (nzT <= 0) { nzT = 0.35 + rnd() * 0.3; nz = gauss() * LV.noise; }
        tgt = best + nz;
        const want = G.y + G.vy * 0.13 > tgt;
        q.push(want);
        if (lapse > 0) lapse -= dt;
        else { if (q.length > Math.round(LV.d / dt)) cmd = q.shift(); if (rnd() < LV.lapse * dt) lapse = 0.35 + rnd() * 0.3; }
        if (q.length > Math.round(LV.d / dt) + 1) q.shift();
        T.hold(cmd);
        T.step(dt);
        if (++steps > 60 * 700) break;
      }
      const E = T.econ(), S = T.state();
      res.push({ t: +(T.g().t).toFixed(1), fl: +(T.g().t - t0).toFixed(1), sc: S.score, pts: Math.round(E.pts), secP: E.secP == null ? null : Math.round(E.secP), gifts: S.gifts, st: T.g().st, hhOn: E.hhOn });
    }
    return res;
  }, cfg);
  const fl = out.map((r) => r.fl).sort((a, b) => a - b), n = fl.length, avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const pct = (p) => fl[Math.min(n - 1, Math.floor(n * p))];
  const summ = { lvl: cfg.lvl, sec: cfg.sec, n, med: pct(0.5), mean: +avg(fl).toFixed(1), p25: pct(0.25), p75: pct(0.75), max: fl[n - 1], pass40: +(out.filter((r) => r.fl >= 40).length / n).toFixed(2), alive: out.filter((r) => r.st === 'play' || r.st === 'pdone').length, ptsPerS: +(avg(out.map((r) => r.pts)) / avg(fl)).toFixed(1), giftsMean: +avg(out.map((r) => r.gifts)).toFixed(1), meanPts: Math.round(avg(out.map((r) => r.pts))), maxSecP: Math.max(...out.map((r) => r.secP || 0)), errs: errs.length };
  { const sp = out.map((r) => r.secP || 0).sort((a, b) => a - b); summ.secP50 = sp[Math.floor(n * 0.5)]; summ.secP90 = sp[Math.floor(n * 0.9)]; }
  console.log(JSON.stringify(summ));
  if (cfg.dump) console.log(JSON.stringify(out.slice(0, cfg.dump)));
  await browser.close();
})();
