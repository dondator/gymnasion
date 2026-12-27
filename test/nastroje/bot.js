// Bot: odehraje hodně letů a měří, kde končí. node bot.js '<json nastavení>'
// Krok 6: umí i nové hrozby (světelné řetězy, blesky, pohyblivé ledové brány; holubi jsou koule 2. kapitoly).
// Rok: {"yr":2,"ysel":0} = Další rok od záchytného bodu ysel (K27: v půlkách kapitol 0–7); "stopAtPas":true zastaví na konci kapitoly.
// K16/K27: "stopAtBlk":true zastaví na konci bloku roku (rok 2 půlka kapitoly, rok 3 kapitola, rok 4 dvě kapitoly,
// rok 5+ celá cesta = domov); "ysel" = začátek bloku v půlkách (0–7);
// ve výpisu passBlk = podíl letů, které doletěly na konec bloku. "hhOn":1 = let s pomocnou rukou (štít zdarma
// jako po 5 nárazech v témže bloku / úseku). "t0":s = start roku posunutý o s (jen měření, třeba okno 0–40 s).
// K82: kapitola Rudého měsíce má 30 s, kolo 120 s. "rmp":{"tv":200} = zkušební hodnoty RMP, "sol":[[0,0.1],[6,0.15],[12,0.2]] + "god":1 = hledač průletné cesty
// (prulet.js) nad letem; ve výpisu zdi = kolikrát se cesta nenašla (má být 0). Měření: {"rm":1,"lvl":"avg","n":200,"maxT":3000}.
// Rudý měsíc (K60): {"rm":1} = let od kola 1; "rk":3 = začátek kola 3 (hustota, rychlost i pravidla kola), "rp":2 = od kapitoly 2 (0–3);
// "stopAtPas":true = konec kapitoly, "stopAtRk":true = konec kola. Ve výpisu rm = kde lety skončily, medián a 90. percentil skóre.
const { open } = require('./h.js');
const cfg = Object.assign({ n: 100, sec: 0, sel: null, upl: {}, lvl: 'avg', maxT: 400, stopAtSec: false }, JSON.parse(process.argv[2] || '{}'));
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
  if (cfg.sol) await page.evaluate(require('./prulet.js').sol); // K82: "sol":[[0,0.1],[6,0.15],[12,0.2]] = hledač průletné cesty (prulet.js) nad letem, hlavně s "god":1
  const out = await page.evaluate((cfg) => {
    const T = window.__t;
    // pk = jak dobře hráč odhadne, kde bude mezera pohyblivé brány, až k ní doletí (0 = vůbec, 1 = přesně)
    const LV = { nov: { d: 0.30, noise: 38, lapse: 0.10, look: 330, m: 16, pk: 0.3 }, avg: { d: 0.20, noise: 24, lapse: 0.05, look: 380, m: 20, pk: 0.5 }, good: { d: 0.12, noise: 12, lapse: 0.02, look: 430, m: 24, pk: 0.75 }, pro: { d: 0.05, noise: 4, lapse: 0, look: 480, m: 26, pk: 1 } }[cfg.lvl];
    const K6 = window.__k6;
    let sd = cfg.seed || 12345;
    const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.2;
    const segD = (px, py, o) => {
      const dx = (Math.cos(o.a) * o.len) / 2, dy = (Math.sin(o.a) * o.len) / 2, x1 = o.x - dx, y1 = o.y - dy, vx = 2 * dx, vy = 2 * dy;
      let u = ((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy || 1); u = Math.max(0, Math.min(1, u));
      return Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy));
    };
    if (cfg.fs && K6) K6.set('FS', cfg.fs); // zkušební přepsání tabulky obtížnosti: {"1":{"gT":[[..],[..],[..]]}}
    if (cfg.k6 && K6) for (const k in cfg.k6) K6.set(k, cfg.k6[k]);
    if (cfg.y16 && T.y16) { const Y = T.y16().Y16; for (const k in cfg.y16) { if (cfg.y16[k] && typeof cfg.y16[k] === 'object') Object.assign(Y[k], cfg.y16[k]); else Y[k] = cfg.y16[k]; } } // K31: zkušební hustota roků {"dN":{"3":[1,0.9,0.9,0.9]}}
    if (cfg.k13 && T.k13) Object.assign(T.k13().K13, cfg.k13);
    if (cfg.k13L && T.k13) Object.assign(T.k13().K13L, cfg.k13L); // K13: dvojité blesky {"d0":185,"d1":225} // K13: zkušební hodnoty bonusů {"GR":1.35,"MX":2.4,"CD":7}
    if (cfg.rmp && T.k21) Object.assign(T.k21().RM, cfg.rmp); // K82: zkušební hodnoty Rudého měsíce {"tv":120}
    if (cfg.r8p && T.r8) Object.assign(T.r8().P, cfg.r8p); // K93: zkušební hodnoty tajného roku 8, výpis r8 = vteřiny (p25, medián, p75, nejvíc)
    const res = [];
    let okPrev = false;
    for (let f = 0; f < cfg.n; f++) {
      if (T.sec) T.sec(cfg.sec, cfg.sel == null ? cfg.sec : cfg.sel);
      else T.set('pas', Math.floor(cfg.sec / 3));
      T.set('upl', Object.assign({}, cfg.upl)); T.set('tut', 3);
      // krok 4: bez nabídky druhé šance ("rev":n = bot ji n-krát za let koupí), gadget "gad", věci na let "one"
      T.set('norev', !cfg.rev); T.set('gad', cfg.gad || null); T.set('one', cfg.one || {}); if (cfg.rev) T.bank(1e6); if (cfg.hh) T.set('hh', cfg.hh);
      // pomocná ruka (štít po 5 nárazech v témže úseku): "hh0":1 ji vypne úplně (čistá obtížnost); jinak platí jako ve hře
      // a po doletu se počítadlo vynuluje (na konci kapitoly to hra sama neudělá, bot by pak měl štít napořád)
      if (cfg.hh0 || okPrev) T.set('hh', [0, 0]);
      window.__god = !!cfg.god;
      if (cfg.yr) { T.sec(12); T.set('yr', cfg.yr); T.set('yOld', cfg.yr === 8 ? 8 : 0); T.set('yPick', true); K6.set('yck', cfg.ysel || 0); K6.yStartSet(cfg.ysel || 0); } else T.set('yPick', false);
      if (cfg.hhOn) T.set('hh', [cfg.yr ? 100 * cfg.yr + (cfg.ysel || 0) : cfg.sel == null ? cfg.sec : cfg.sel, 5]);
      if (cfg.rm) { T.sec(12); T.k21do.go(); if (cfg.rk > 1 || cfg.rp) { const g0 = window.__god; window.__god = true; T.k21do.set({ k: cfg.rk || 1 }); for (let p = 0; p < (cfg.rp || 0); p++) { T.setT(T.k21().pe - 0.01); for (let i = 0; i < 3; i++) T.step(1 / 60); } window.__god = g0; } }
      else T.start();
      if (cfg.t0) T.setT(T.g().t + cfg.t0);
      const B16 = cfg.yr && T.y16 ? T.y16().B : null;
      let fin16 = false;
      let G = T.g();
      const t0 = G.t, p0 = G.pas, h0 = 2 * G.pas + (G.t >= 60 ? 1 : 0), dt = 1 / 60, q = [];
      let tgt = G.y, nz = 0, nzT = 0, lapse = 0, cmd = false, steps = 0;
      let ltPick = null, lp = G.pas, wv = 0, wph = 0;
      let bonT = 0; // K13: čas letu s aktivním časovaným bonusem (magnet, dvojnásobné dárky, saně, sebraný štít)
      const tr = [];
      const SO = cfg.sol ? window.__sol(cfg.sol) : null;
      const rvAt = []; // K15: čas letu, kdy bot koupil druhou šanci
      while (true) {
        G = T.g();
        if (G.st === 'rev') { if (T.k4().usedRev < cfg.rev) rvAt.push(steps * dt); T.k4do.revEnd(T.k4().usedRev < cfg.rev); continue; }
        if (G.st !== 'play' || steps * dt > cfg.maxT) break;
        if (cfg.stopAtPas && G.pas !== p0) break;
        if (cfg.stopAtRk && G.pas !== lp) { lp = G.pas; if (T.k21().k > (cfg.rk || 1)) break; }
        // K27: bloky roku jsou v půlkách kapitol (h = 2 × kapitola + [t ≥ 60 s])
        if (cfg.stopAtBlk && B16) { const h = 2 * G.pas + (G.t >= 60 ? 1 : 0); if (h !== h0 && B16.indexOf(h) >= 0) { fin16 = true; break; } }
        if (cfg.stopAtSec && Math.floor(G.t / 40) > Math.floor(t0 / 40)) break;
        const PX = G.PX, lo = G.CEIL + 30, hi = G.GROUND - 30;
        // rozhodnutí: nejbližší volná výška vůči překážkám v dohledu
        const inLook = (o) => !o.gone && o.x > PX - 70 && o.x < PX + LV.look + Math.abs(Math.cos(o.a) * o.len) / 2;
        const K = K6 ? K6.g() : null, vel = T.vel();
        // řetězy: nebezpečné jsou jen ty, které blikají nebo svítí; zhasnuté bot ignoruje
        const near = G.obs.filter((o) => !o.mg && inLook(o)).concat(K ? K.lcs.filter((c) => c.lit && !c.gone && inLook(c)) : []);
        // pohyblivé brány: volno je jen v mezeře, kde ji hráč čeká ve chvíli průletu
        const gates = G.obs.filter((o) => o.mg && o.low && inLook(o)).map((o) => K6.mgAt(o, G.t + Math.max(0, (o.x - PX) / vel) * LV.pk));
        // blesk: pás kolem varovné čáry i úderu
        if (K) { if (K.LT.ph && !wph) wv++; wph = K.LT.ph; }
        const bolts = K && K.LT.cur ? K.LT.cur.ys : [];
        const balls = G.balls.filter((b) => (b.fired ? b.x > PX - 40 : b.w < 0.9));
        const puT = cfg.pu && G.pus.find((u) => u.x > PX - 10 && u.x < PX + 360);
        let best = null, bd = 1e9;
        for (let yy = lo; yy <= hi; yy += 8) {
          let ok = true;
          for (const o0 of near) {
            // pomalé točení (3. kapitola): hráč odhadne, jak bude trám natočený, až k němu doletí; rychlé bere jako celý kruh
            const slow = o0.spin && Math.abs(o0.spin) < 0.62, o = slow ? Object.assign({}, o0, { a: o0.a + o0.spin * Math.max(0, (o0.x - PX) / vel) }) : o0;
            const hx = Math.abs(Math.cos(o.a) * o.len) / 2 + 26, th = G.thr(o) + LV.m + (slow ? 14 : o.spin ? o.len / 2 : 0) + (o.bob ? o.bob * 0.6 : 0);
            for (let k = -hx; k <= hx && ok; k += 13) if (segD(o.x + k, yy, o) < th) ok = false;
            if (!ok) break;
          }
          if (ok) for (const b of balls) if (Math.abs(yy - b.y) < 62) { ok = false; break; }
          if (ok) for (const gp of gates) if (yy < gp[0] + 24 + LV.m * 0.6 || yy > gp[1] - 24 - LV.m * 0.6) { ok = false; break; }
          if (ok) for (const by of bolts) if (Math.abs(yy - by) < K.LT.thr + LV.m + 8) { ok = false; break; }
          if (!ok) continue;
          // přednost: blízko současné výšky, lehce ke středu; dárky lákají
          let c = Math.abs(yy - G.y) + Math.abs(yy - 290) * 0.12;
          // u blesků a pohyblivých bran míří dál od kraje volného místa (do středu mezery), ne těsně k hraně
          for (const by of bolts) c += Math.max(0, K.LT.thr + LV.m + 48 - Math.abs(yy - by)) * 1.5;
          // u blesku hráč zůstane v jednou zvolené mezeře (nepřeskakuje mezi mezerami, když jsou stejně daleko)
          if (bolts.length && ltPick != null && Math.abs(yy - ltPick) > 70) c += 60;
          for (const gp of gates) c += Math.max(0, 24 + LV.m * 0.6 + 34 - Math.min(yy - gp[0], gp[1] - yy)) * 1.2;
          if (puT) c += Math.min(Math.abs(yy - puT.y), 300) * 1.8; // bonus na dosah láká i mezi překážkami
          if (c < bd) { bd = c; best = yy; }
        }
        ltPick = bolts.length ? (best != null ? best : ltPick) : null;
        if (best == null) best = gates.length ? (gates[0][0] + gates[0][1]) / 2 : G.y;
        if (!near.length && !balls.length && !gates.length && !bolts.length) {
          // volno: leť za dárky
          let p = null, pd = 1e9;
          for (const g of G.prs) if (g.x > PX + 10 && g.x < PX + 300 && g.x - PX < pd) { pd = g.x - PX; p = g; }
          if (p) best = p.y;
          // "pu":1 = bonus láká víc než dárek (skutečný hráč si pro něj doletí); mer.js ho nechává vypnutý (stejná obtížnost jako dřív)
          if (cfg.pu) for (const u of G.pus) if (u.x > PX - 10 && u.x < PX + 420) { best = u.y; break; }
        }
        nzT -= dt; if (nzT <= 0) { nzT = 0.35 + rnd() * 0.3; nz = gauss() * LV.noise; }
        tgt = best + nz;
        const want = G.y + G.vy * 0.13 > tgt;
        q.push(want);
        if (lapse > 0) lapse -= dt;
        else { if (q.length > Math.round(LV.d / dt)) cmd = q.shift(); if (rnd() < LV.lapse * dt) lapse = 0.35 + rnd() * 0.3; }
        if (q.length > Math.round(LV.d / dt) + 1) q.shift();
        if (cfg.trace) { tr.push([+G.t.toFixed(2), Math.round(G.y), Math.round(best), cmd ? 1 : 0, lapse > 0 ? 1 : 0, bolts.map(Math.round).join('/'), K && K.LT.cur ? +K.LT.cur.w.toFixed(2) : '']); if (tr.length > 110) tr.shift(); }
        { const q2 = T.gg(); if (q2.magT > 0 || q2.x2T > 0 || q2.sledT > 0 || T.k5().k5.shT > 0) bonT += dt; }
        T.hold(cmd);
        T.step(dt);
        if (SO) SO.step();
        if (++steps > 60 * (cfg.rm ? 4000 : 700)) break;
      }
      const E = T.econ(), S = T.state(), GBx = T.gb(), K4 = T.k4();
      // příčina konce letu (pro ladění obtížnosti): co bylo při nárazu nejblíž
      let why = '';
      if (T.g().st === 'dead') {
        const G2 = T.g(), k6 = K6 ? K6.g().K6.dead : '';
        if (k6) why = k6 === 'lt' && K6.g().LT.cur ? 'lt' + K6.g().LT.cur.ys.length : k6; // lt1/lt2/lt3 = blesk s 1–3 čarami
        else if (G2.balls.some((b) => b.fired && Math.hypot(b.x - G2.PX, b.y - G2.y) < 70)) why = 'ball';
        else { let bd = 1e9; for (const o of G2.obs) { const d = segD(G2.PX, G2.y, o); if (d < bd) { bd = d; why = o.mg ? 'mg' : o.spin ? 'spin' : o.bob ? 'bob' : o.k; } } }
      }
      okPrev = T.g().st !== 'dead';
      if (cfg.stopAtBlk && T.g().st !== 'dead' && T.g().st !== 'play') fin16 = true; // domov = konec posledního bloku
      res.push({ r8: cfg.yr === 8 && T.r8 ? T.r8().T : undefined, v92: cfg.v92 && T.v92 && T.v92().X ? JSON.parse(JSON.stringify(T.v92().X.mx)) : undefined, sol: SO ? SO.end() : null, pg: Math.max(0, (cfg.rm ? T.k21().pe : 120) * (T.g().pas - p0) + T.g().t - t0), wv, rk: cfg.rm ? T.k21().k : 0, rp: cfg.rm ? Math.round(T.k21().pos) : 0, blk: fin16 ? 1 : 0, clr: T.k15 ? T.k15().K15.clr : 0, rvAt, t: +(T.g().t).toFixed(1), fl: +(steps * dt).toFixed(1), pas: T.g().pas, why, bonT, ns: T.k13 ? T.k13().K4S.ns || 0 : 0, gaps: T.k13 ? T.k13().K4S.gaps.slice() : [], bs: T.k13 ? T.k13().K4S.bs.slice() : [], tr: cfg.trace && why === cfg.trace ? tr.filter((x, i) => i % 6 === 0) : undefined, sc: S.score, pts: Math.round(E.pts), secP: E.secP == null ? null : Math.round(E.secP), gifts: S.gifts, earn: K4.gifts + K4.gb, gb: GBx, st: T.g().st, hhOn: E.hhOn, N: Object.assign({}, T.k5().N), k7: T.k7 && T.g().st === 'dead' ? (({ last }) => last && { d: last.done.map((m) => m.s), dm: last.dm ? 1 : 0, st: last.stars, ups: last.ups.length, lvl: last.lv1.lvl })(T.k7()) : null });
    }
    return res;
  }, cfg);
  const fl = out.map((r) => r.fl).sort((a, b) => a - b), n = fl.length, avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const pct = (p) => fl[Math.min(n - 1, Math.floor(n * p))];
  const summ = { lvl: cfg.lvl, sec: cfg.sec, n, med: pct(0.5), mean: +avg(fl).toFixed(1), p25: pct(0.25), p75: pct(0.75), max: fl[n - 1], pass40: +(out.filter((r) => r.fl >= 39.95).length / n).toFixed(2), pass120: +(out.filter((r) => r.fl >= 119.9).length / n).toFixed(2), alive: out.filter((r) => r.st === 'play' || r.st === 'pdone').length, ptsPerS: +(avg(out.map((r) => r.pts)) / avg(fl)).toFixed(1), giftsMean: +avg(out.map((r) => r.gifts)).toFixed(1), meanPts: Math.round(avg(out.map((r) => r.pts))), maxSecP: Math.max(...out.map((r) => r.secP || 0)), errs: errs.length };
  summ.passBlk = +(out.filter((r) => r.blk).length / n).toFixed(3);
  { const sp = out.map((r) => r.secP || 0).sort((a, b) => a - b); summ.secP50 = sp[Math.floor(n * 0.5)]; summ.secP90 = sp[Math.floor(n * 0.9)]; }
  // krok 4: dárky z letu (sebrané + navíc) a z čeho jsou
  summ.earn = +avg(out.map((r) => r.earn)).toFixed(1); summ.earnMed = out.map((r) => r.earn).sort((a, b) => a - b)[Math.floor(n * 0.5)]; summ.giftsAvg = +avg(out.map((r) => r.gifts)).toFixed(1);
  summ.gbAvg = {}; for (const k of ['x2', 'row', 'del', 'near', 'smash', 'val', 'bag']) summ.gbAvg[k] = +avg(out.map((r) => r.gb[k] || 0)).toFixed(1);
  summ.N = {}; for (const k of ['row', 'near', 'pu', 'smash', 'del']) summ.N[k] = +avg(out.map((r) => r.N[k] || 0)).toFixed(2);
  // K8: rozdělení dárků za let (10. a 25. percentil) a podíl letů kratších než 10 s – podle toho se ladí lehká mise
  { const gs = out.map((r) => r.gifts).sort((a, b) => a - b), q = (p) => gs[Math.min(gs.length - 1, Math.floor(p * gs.length))]; summ.gP10 = q(0.1); summ.gP25 = q(0.25); summ.short10 = +(out.filter((r) => r.fl < 10).length / n).toFixed(2); }
  // krok 7 ("k7":1): jak často hráč plní mise podle obtížnosti, hvězdy za let a čas do další úrovně (let + 10 s mezi lety)
  if (cfg.k7) {
    const K = out.filter((r) => r.k7), tm = [];
    let acc = 0, lv = 1;
    for (const r of out) { acc += r.fl + 10; if (r.k7 && r.k7.lvl > lv) { tm.push([r.k7.lvl, +(acc / 60).toFixed(1)]); lv = r.k7.lvl; } }
    summ.k7 = { flights: K.length, d1: +(K.filter((r) => r.k7.d.includes(1)).length / K.length).toFixed(2), d2: +(K.filter((r) => r.k7.d.includes(2)).length / K.length).toFixed(2), d3: +(K.filter((r) => r.k7.d.includes(3)).length / K.length).toFixed(2), dm: K.filter((r) => r.k7.dm).length, starsPerFl: +(avg(K.map((r) => r.k7.st))).toFixed(2), min: +(acc / 60).toFixed(1), lvlAt: tm };
  }
  // K13: podíl času letu s aktivním časovaným bonusem a sebrané bonusy za minutu
  summ.bon = +(out.reduce((a, r) => a + r.bonT, 0) / out.reduce((a, r) => a + r.fl, 0)).toFixed(3); summ.puMin = +(out.reduce((a, r) => a + (r.N.pu || 0), 0) / out.reduce((a, r) => a + r.fl, 0) * 60).toFixed(2);
  // K13: mezery normálního letu mezi koncem jednoho a začátkem dalšího bonusu; začátky bonusů za minutu v oknech letu
  { const gp = [].concat(...out.map((r) => r.gaps)).sort((a, b) => a - b), q = (p) => gp.length ? gp[Math.min(gp.length - 1, Math.floor(p * gp.length))] : null;
    summ.gap = { n: gp.length, min: q(0), p10: q(0.1), med: q(0.5) };
    summ.bsWin = [[0, 40], [40, 80], [80, 120], [120, 400]].map(([a, b]) => { let ti = 0, nb = 0; for (const r of out) { ti += Math.max(0, Math.min(r.fl, b) - a); nb += r.bs.filter((x) => x >= a && x < b).length; } return ti > 30 ? +(nb / ti * 60).toFixed(2) : null; }); }
  summ.nsMin = +(out.reduce((a, r) => a + r.ns, 0) / out.reduce((a, r) => a + r.fl, 0) * 60).toFixed(2);
  // K15: prodloužení letu druhou šancí (od prvního oživení do konce letu), v s a v % délky letu před oživením
  { const rv = out.filter((r) => r.rvAt.length).map((r) => ({ x: r.fl - r.rvAt[0], b: r.rvAt[0] }));
    if (rv.length) { const xs = rv.map((r) => r.x).sort((a, b) => a - b), ps = rv.map((r) => (100 * r.x) / Math.max(1, r.b)).sort((a, b) => a - b), q = (a, p) => +a[Math.min(a.length - 1, Math.floor(p * a.length))].toFixed(1);
      summ.rev = { n: rv.length, med: q(xs, 0.5), p25: q(xs, 0.25), p75: q(xs, 0.75), mean: +avg(xs).toFixed(1), pctMed: q(ps, 0.5), pctMean: +((100 * avg(xs)) / avg(rv.map((r) => r.b))).toFixed(0), u35: +(xs.filter((x) => x < 3.5).length / xs.length).toFixed(2), clr: out.reduce((a, r) => a + (r.clr || 0), 0) }; } }
  // K61: postup = čas kapitol bez vln blesků (tam postup stojí); na100 = pádů na 100 s postupu, done = podíl letů, které dolétly (stopAtPas / stopAtSec / stopAtBlk)
  { const pg = out.reduce((a, r) => a + r.pg, 0), dd = out.filter((r) => r.st === 'dead').length; summ.post = { na100: +((100 * dd) / pg).toFixed(2), done: +((n - dd) / n).toFixed(3), vln: +(out.reduce((a, r) => a + r.wv, 0) / pg * 120).toFixed(1), letNaPostup: +(out.reduce((a, r) => a + r.fl, 0) / pg).toFixed(2) }; }
  if (cfg.rm) { const sc = out.map((r) => r.sc).sort((a, b) => a - b), q = (p) => sc[Math.min(n - 1, Math.floor(n * p))], K = {}, C = {}; for (const r of out) { K[r.rk] = (K[r.rk] || 0) + 1; const c = r.rk + '.' + (r.pas + 1); C[c] = (C[c] || 0) + 1; }
    summ.rm = { kolo: K, misto: C, scMed: q(0.5), scP90: q(0.9), scMax: sc[n - 1], pass: out.filter((r) => r.st === 'play').length, sec: Math.round(out.reduce((a, r) => a + r.fl, 0)) }; }
  if (cfg.sol) { const R = cfg.sol.map(() => []); let s = 0; for (const r of out) { s += r.sol.s; r.sol.r.forEach((b, i) => R[i].push(...b)); } summ.zdi = { s: Math.round(s), n: R.map((b) => b.length), kde: R.map((b) => b.slice(0, 8)) }; }
  summ.why = {}; for (const r of out) if (r.why) summ.why[r.why] = (summ.why[r.why] || 0) + 1;
  console.log(JSON.stringify(summ));
  if (cfg.yr === 8) { const a = out.map((r) => r.r8).sort((x, y) => x - y), q = (u) => Math.round(a[Math.min(a.length - 1, Math.floor(u * a.length))]); console.log('r8', cfg.lvl, [q(0.25), q(0.5), q(0.75), q(0.95), q(1)].join(' ')); }
  // K92: "v92":1 = výzvy: nejdelší čas bez dotyku země, nejvíc těsných průletů v úseku, nejdelší série komínů, dárky po úsecích [úsek, sebráno, bylo]
  if (cfg.v92) { const V = out.map((r) => r.v92).filter(Boolean), q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : null; }, st = (f) => { const a = V.map(f); return { med: q(a, 0.5), p90: q(a, 0.9), max: q(a, 1) }; };
    const sp = V.flatMap((v) => v.sp); console.log(JSON.stringify({ v92: { air: st((v) => Math.round(v.air)), tes: st((v) => v.tes), kom: st((v) => v.kom), useku: sp.length, darkuVUseku: { med: q(sp.map((x) => x[2]), 0.5), min: q(sp.map((x) => x[2]), 0) }, podil: { med: q(sp.map((x) => x[1] / x[2]), 0.5), p90: q(sp.map((x) => x[1] / x[2]), 0.9), max: q(sp.map((x) => x[1] / x[2]), 1) }, vse: sp.filter((x) => x[1] >= x[2] && x[2] >= 20).length, pasaze: V.flatMap((v) => v.pg) } })); }
  if (cfg.dump) console.log(JSON.stringify(out.slice(0, cfg.dump)));
  if (cfg.trace) for (const r of out.filter((r) => r.tr).slice(0, 4)) console.log(r.tr.map((x) => x.join(' ')).join('\n') + '\n--');
  await browser.close();
})();
