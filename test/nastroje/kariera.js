// K12: kariéra hráče – bot hraje od úplného začátku jako skutečný hráč a měří, po kolika hodinách hraní padne každý
// stupeň medaile. node kariera.js '{"lvl":"good","h":12,"day":20}'
// Hraje vždy od nejdál odemčeného záchytného bodu (po dohrání hry Další rok od záchytného bodu roku), mezi lety 10 s pauza,
// "day" minut hraní denně (pak se posune datum: série dní, mise dne, denní dárek), denní dárek si vyzvedne, za dárky kupuje
// vylepšení (nejlevnější dostupné), druhou šanci nekupuje. Čas = let + pauza; vypíše hodiny do každého stupně medaile.
// Rozhodování bota je stejné jako v bot.js (úrovně nov / avg / good / pro). "trj":"soubor.json" uloží průběh počítadel po každém
// letu ([min, dárky, komíny, těsné, řady, lety, nejvíc v letu, úroveň, mise dne, série, dokončené roky, dárky letu]) – podle něj
// se hledají prahy (prahy.js). "dump":n vypíše prvních n letů.
const { open } = require('./h.js');
const cfg = Object.assign({ lvl: 'good', h: 10, day: 20, gap: 10, seed: 777, buy: 1 }, JSON.parse(process.argv[2] || '{}'));
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { first: true, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 }, wait: 700 });
  const out = await page.evaluate(async (cfg) => {
    const T = window.__t, K6 = window.__k6;
    const LV = { nov: { d: 0.30, noise: 38, lapse: 0.10, look: 330, m: 16, pk: 0.3 }, avg: { d: 0.20, noise: 24, lapse: 0.05, look: 380, m: 20, pk: 0.5 }, good: { d: 0.12, noise: 12, lapse: 0.02, look: 430, m: 24, pk: 0.75 }, pro: { d: 0.05, noise: 4, lapse: 0, look: 480, m: 26, pk: 1 } }[cfg.lvl];
    let sd = cfg.seed;
    const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.2;
    const segD = (px, py, o) => {
      const dx = (Math.cos(o.a) * o.len) / 2, dy = (Math.sin(o.a) * o.len) / 2, x1 = o.x - dx, y1 = o.y - dy, vx = 2 * dx, vy = 2 * dy;
      let u = ((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy || 1); u = Math.max(0, Math.min(1, u));
      return Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy));
    };
    // jeden let botem (rozhodování převzaté z bot.js); vrací délku letu v s
    const fly = () => {
      const dt = 1 / 60, q = [];
      let nz = 0, nzT = 0, lapse = 0, cmd = false, steps = 0;
      while (true) {
        const G = T.g();
        if (G.st !== 'play' || steps > 60 * 700) break;
        const PX = G.PX, lo = G.CEIL + 30, hi = G.GROUND - 30;
        const inLook = (o) => !o.gone && o.x > PX - 70 && o.x < PX + LV.look + Math.abs(Math.cos(o.a) * o.len) / 2;
        const K = K6 ? K6.g() : null, vel = T.vel();
        const near = G.obs.filter((o) => !o.mg && inLook(o)).concat(K ? K.lcs.filter((c) => c.lit && !c.gone && inLook(c)) : []);
        const gates = G.obs.filter((o) => o.mg && o.low && inLook(o)).map((o) => K6.mgAt(o, G.t + Math.max(0, (o.x - PX) / vel) * LV.pk));
        const bolts = K && K.LT.cur ? K.LT.cur.ys : [];
        const balls = G.balls.filter((b) => (b.fired ? b.x > PX - 40 : b.w < 0.9));
        let best = null, bd = 1e9;
        for (let yy = lo; yy <= hi; yy += 8) {
          let ok = true;
          for (const o0 of near) {
            const slow = o0.spin && Math.abs(o0.spin) < 0.62, o = slow ? Object.assign({}, o0, { a: o0.a + o0.spin * Math.max(0, (o0.x - PX) / vel) }) : o0;
            const hx = Math.abs(Math.cos(o.a) * o.len) / 2 + 26, th = G.thr(o) + LV.m + (slow ? 14 : o.spin ? o.len / 2 : 0) + (o.bob ? o.bob * 0.6 : 0);
            for (let k = -hx; k <= hx && ok; k += 13) if (segD(o.x + k, yy, o) < th) ok = false;
            if (!ok) break;
          }
          if (ok) for (const b of balls) if (Math.abs(yy - b.y) < 62) { ok = false; break; }
          if (ok) for (const gp of gates) if (yy < gp[0] + 24 + LV.m * 0.6 || yy > gp[1] - 24 - LV.m * 0.6) { ok = false; break; }
          if (ok) for (const by of bolts) if (Math.abs(yy - by) < K.LT.thr + LV.m + 8) { ok = false; break; }
          if (!ok) continue;
          let c = Math.abs(yy - G.y) + Math.abs(yy - 290) * 0.12;
          for (const by of bolts) c += Math.max(0, K.LT.thr + LV.m + 48 - Math.abs(yy - by)) * 1.5;
          for (const gp of gates) c += Math.max(0, 24 + LV.m * 0.6 + 34 - Math.min(yy - gp[0], gp[1] - yy)) * 1.2;
          if (c < bd) { bd = c; best = yy; }
        }
        if (best == null) best = gates.length ? (gates[0][0] + gates[0][1]) / 2 : G.y;
        if (!near.length && !balls.length && !gates.length && !bolts.length) {
          let p = null, pd = 1e9;
          for (const g of G.prs) if (g.x > PX + 10 && g.x < PX + 300 && g.x - PX < pd) { pd = g.x - PX; p = g; }
          if (p) best = p.y;
        }
        nzT -= dt; if (nzT <= 0) { nzT = 0.35 + rnd() * 0.3; nz = gauss() * LV.noise; }
        const want = G.y + G.vy * 0.13 > best + nz;
        q.push(want);
        if (lapse > 0) lapse -= dt;
        else { if (q.length > Math.round(LV.d / dt)) cmd = q.shift(); if (rnd() < LV.lapse * dt) lapse = 0.35 + rnd() * 0.3; }
        if (q.length > Math.round(LV.d / dt) + 1) q.shift();
        T.hold(cmd);
        T.step(dt);
        steps++;
      }
      // dohraná kapitola, finále, scény: krokuje dál (bez držení), dokud let neskončí obrazovkou po letu
      T.hold(false);
      let k = 0;
      while (T.econ().screen !== 'end' && k++ < 60 * 120) { if (T.g().st === 'play') break; T.csTap && k % 30 === 0 && T.csTap(); T.step(1 / 60); }
      return steps / 60;
    };
    const day0 = Date.UTC(2027, 0, 4), ds = (n) => new Date(day0 + n * 864e5).toISOString().slice(0, 10);
    let day = 0, dayMin = 0, min = 0, nFl = 0, gMax = 0;
    T.k7day(ds(0));
    T.set('norev', true);
    window.__god = false;
    const got = {}, at = [], flights = [], trj = [];
    while (min < cfg.h * 60) {
      const E = T.econ();
      if (E.pasU >= 4) { T.set('yPick', true); K6.yStartSet(99); }
      else { T.set('yPick', false); T.sec(E.secU, E.secU); }
      T.k7do.k7GiftTake();
      T.start();
      const f = fly();
      const K = T.k12();
      nFl++;
      min += (f + cfg.gap) / 60;
      dayMin += (f + cfg.gap) / 60;
      gMax = Math.max(gMax, K.S.gMx);
      flights.push([+min.toFixed(1), Math.round(f), T.econ().yr, T.econ().secU, T.gb().gEarn, T.state().gifts, T.g().st]);
      // průběh počítadel (pro hledání prahů): čas v min, dárky, komíny, těsné, řady, lety, nejvíc v letu, úroveň, mise dne, série, dokončené roky, dárky letu
      { const S = K.S, k7 = T.k7(), E2 = T.econ(); trj.push([+min.toFixed(2), S.g, S.del, S.near, S.row, S.fl, S.gMx, k7.lvl.lvl, k7.M.dmN || 0, Math.max(k7.Y.best || 0, k7.streak.n), E2.pasU >= 4 ? Math.max(1, E2.yr - 1) : 0, T.gb().gEarn]); }
      for (const k in K.M.got) if (!got[k]) { got[k] = 1; at.push([k, +(min / 60).toFixed(2), day + 1, nFl]); }
      if (cfg.buy) T.buy();
      if (dayMin >= cfg.day) { day++; dayMin = 0; T.k7day(ds(day)); }
      if (T.econ().screen !== 'menu') T.menu();
      await new Promise((r) => setTimeout(r, 0));
    }
    const K = T.k12(), E = T.econ();
    return { trj, fl: flights.slice(0, cfg.dump || 0), at, flights: flights.length, S: K.S, lvl: T.k7().lvl.lvl, dm: T.k7().M.dmN, streak: T.k7().Y.best, yr: E.yr, pasU: E.pasU, secU: E.secU, bank: E.bank, gMax };
  }, cfg);
  const MED = { p1: 'Les za námi', p2: 'Světla města', p3: 'Nad oblaky', home: 'Santa je doma' };
  console.log(JSON.stringify({ lvl: cfg.lvl, h: cfg.h, day: cfg.day, flights: out.flights, lvlEnd: out.lvl, dm: out.dm, streak: out.streak, yr: out.yr, secU: out.secU, bank: out.bank, gMax: out.gMax, errs: errs.length }));
  if (cfg.dump) for (const f of out.fl) console.log(f.join(' '));
  const S = out.S;
  console.log('počítadla na konci: dárky ' + S.g + ' (max ' + S.gMx + '), komíny ' + S.del + ', těsné ' + S.near + ', řady ' + S.row + ', lety ' + S.fl + ', ve vzduchu ' + Math.round(S.air / 60) + ' min');
  for (const [k, h, d, n] of out.at) console.log((MED[k] || k).padEnd(16) + ' ' + String(h).padStart(6) + ' h   den ' + String(d).padStart(3) + '   let ' + n);
  if (cfg.trj) require('fs').writeFileSync(cfg.trj, JSON.stringify(out.trj));
  if (errs.length) console.log(errs.slice(0, 5));
  await browser.close();
})();
