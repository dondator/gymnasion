// K57: rychlé měření roků s vylepšeními. Jedna stránka na proces, bot rozhoduje stejně jako bot.js (jen rychleji počítá).
//   node mer57.js '{"jobs":[{"yr":2,"s":0,"lvl":"pro","kit":"0"}],"n":100,"par":2,"out":"soubor.csv","y16":{...}}'
// Dva režimy:
//   "mode":"zivoty" (výchozí) = let nekončí nárazem: každý náraz se zapíše a bot letí dál (po nárazu 1,2 s nezranitelnost jako po štítu).
//     Z počtu nárazů v bloku vyjde dolet pro libovolný počet životů naráz (vyhodnotí "tab"). Rychlé ladění, malý rozptyl.
//   "mode":"primo" = skutečný let se skutečným štítem, náskokem a druhou šancí podle KIT (kontrola konečných hodnot).
// kit = "0" (nic, jako mer16.js) nebo číslo roku = vylepšení, která hráč v tom roce mívá (KIT níže). hh = pomocná ruka (jen primo).
// Každý let = řádek CSV: štítek;režim;rok;blok;úroveň;kit;hh;semínko;dolet;délka;nárazy nebo příčina;dárky
const fs = require('fs');
// vylepšení podle ekonomiky (README K57): upl = úroveň všech pěti vylepšení, sh = štíty na start, rev = druhé šance, head = náskok
const KIT = {
  2: { upl: 1, head: 1, sh: 1, rev: 1 }, 3: { upl: 2, head: 1, sh: 1, rev: 1 }, 4: { upl: 3, head: 1, sh: 1, rev: 1 },
  5: { upl: 4, head: 1, sh: 2, rev: 1 }, 6: { upl: 4, head: 1, sh: 2, rev: 2 }, 7: { upl: 5, head: 1, sh: 2, rev: 2 },
};
const BL = { 1: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 2: [0, 1, 2, 3, 4, 5, 6, 7], 3: [0, 2, 4, 6], 4: [0, 2, 4, 6], 5: [0, 2, 4, 6], 6: [0, 2, 4, 6], 7: [0, 2, 4, 6], 8: [0], 10: [0] };
const inPage = (cfg) => {
  const T = window.__t, K6 = window.__k6;
  // nc = „nováček“ (K57): mezi avg a nov, seřízený na úsek 1.2 dnešního roku 1 = něco přes 20 pokusů
  const mix = (u) => ({ d: 0.2 + 0.1 * u, noise: 24 + 14 * u, lapse: 0.05 + 0.05 * u, look: 380 - 50 * u, m: 20 - 4 * u, pk: 0.5 - 0.2 * u });
  const LV = cfg.lvl[0] === 'x' ? mix(+cfg.lvl.slice(1)) : { nc: mix(0.3), nov: { d: 0.30, noise: 38, lapse: 0.10, look: 330, m: 16, pk: 0.3 }, avg: { d: 0.20, noise: 24, lapse: 0.05, look: 380, m: 20, pk: 0.5 }, good: { d: 0.12, noise: 12, lapse: 0.02, look: 430, m: 24, pk: 0.75 }, pro: { d: 0.05, noise: 4, lapse: 0, look: 480, m: 26, pk: 1 } }[cfg.lvl];
  const PRIMO = cfg.mode === 'primo', kit = cfg.K || null;
  let sd = cfg.seed;
  const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  { let q = (cfg.seed * 7 + 99) >>> 0; Math.random = () => ((q = (Math.imul(q, 1664525) + 1013904223) >>> 0) / 4294967296); }
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.2;
  if (cfg.e57) Object.assign(T.e57(), cfg.e57);
  if (cfg.y16) { const Y = T.y16().Y16; for (const k in cfg.y16) { if (cfg.y16[k] && typeof cfg.y16[k] === 'object') Object.assign(Y[k], cfg.y16[k]); else Y[k] = cfg.y16[k]; } }
  const RC = T.k4().REVC, RC0 = window.__rc0 || (window.__rc0 = RC.slice());
  RC.length = 0; if (PRIMO) RC.push(...RC0); else for (let i = 0; i < 999; i++) RC.push(0);
  const U = {}; if (kit) for (const k of ['mag', 'x2', 'sled', 'gval', 'met']) U[k] = kit.upl;
  const res = [], dt = 1 / 60;
  for (let f = 0; f < cfg.n; f++) {
    T.set('upl', Object.assign({}, U)); T.set('tut', 3); T.set('gad', (kit && kit.gad) || null);
    const nrev = PRIMO ? (kit ? kit.rev : 0) : 999;
    T.set('norev', !nrev); T.bank(1e6);
    T.set('one', kit && (PRIMO || cfg.head) ? { head: kit.head || 0, sh: PRIMO ? kit.sh || 0 : 0 } : {});
    window.__god = false;
    // rok 1: s = úsek 0–11 po 40 s
    const Y1 = cfg.yr === 1;
    if (Y1) { T.set('yPick', false); T.sec(cfg.s, cfg.s); }
    else { T.sec(12); T.set('yr', cfg.yr); T.set('yOld', 0); T.set('yPick', true); K6.set('yck', cfg.s); K6.yStartSet(cfg.s); }
    T.set('leh', cfg.leh || 0); // K100: úleva 0 až 1
    T.set('hh', cfg.hh ? [Y1 ? cfg.s : 100 * cfg.yr + cfg.s, 5] : [0, 0]);
    T.start();
    const B16 = T.y16().B;
    let G = T.g(), fin = 0, steps = 0, nz = 0, nzT = 0, lapse = 0, cmd = false, ltPick = null;
    const SO = cfg.sol ? window.__sol(cfg.sol) : null; // prulet.js: hledač průletné cesty nad stejnou tratí
    const h0 = 2 * G.pas + (G.t >= 60 ? 1 : 0), T00 = G.pas * 120 + G.t, q = [], hits = [];
    while (true) {
      G = T.g();
      if (G.st === 'rev') {
        if (PRIMO) { T.k4do.revEnd(T.k4().usedRev < nrev); hits.push(Math.round(10 * (G.pas * 120 + G.t - T00)) / 10); }
        else { hits.push(Math.round(10 * (G.pas * 120 + G.t - T00)) / 10); const k = K6.g().K6; T.k4do.revEnd(true); T.k15do.inv(1.2); k.dead = ''; }
        continue;
      }
      if (G.st !== 'play' || steps > 60 * 700) break;
      if (Y1) { if (G.pas * 3 + Math.floor(G.t / 40) > cfg.s) { fin = 1; break; } }
      else { const h = 2 * G.pas + (G.t >= 60 ? 1 : 0); if (h !== h0 && B16.indexOf(h) >= 0) { fin = 1; break; } }
      const PX = G.PX, lo = G.CEIL + 30, hi = G.GROUND - 30, K = K6.g(), vel = T.vel(), LT = K.LT;
      // překážky v dohledu; pro každou jen to, co je potřeba k výpočtu vzdálenosti
      const nr = [], gates = [];
      const addO = (o0) => {
        const h1 = Math.abs(Math.cos(o0.a) * o0.len) / 2;
        if (o0.gone || o0.x <= PX - 70 || o0.x >= PX + LV.look + h1) return;
        if (o0.mg) { if (o0.low) gates.push(K6.mgAt(o0, G.t + Math.max(0, (o0.x - PX) / vel) * LV.pk)); return; }
        const slow = o0.spin && Math.abs(o0.spin) < 0.62, a = slow ? o0.a + o0.spin * Math.max(0, (o0.x - PX) / vel) : o0.a, c = Math.cos(a), s = Math.sin(a);
        const th = G.thr(o0) + LV.m + (slow ? 14 : o0.spin ? o0.len / 2 : 0) + (o0.bob ? o0.bob * 0.6 : 0);
        nr.push(o0.y, c, s, o0.len / 2, (Math.abs(c) * o0.len) / 2 + 26, th * th);
      };
      for (const o of G.obs) addO(o);
      for (const c of K.lcs) if (c.lit) addO(c);
      const bolts = LT.cur ? LT.cur.ys : [], balls = [];
      for (const b of G.balls) if (b.fired ? b.x > PX - 40 : b.w < 0.9) balls.push(b.y);
      let puT = null; if (kit) for (const u of G.pus) if (u.x > PX - 10 && u.x < PX + 360) { puT = u; break; }
      let best = null, bd = 1e9;
      for (let yy = lo; yy <= hi; yy += 8) {
        let c = Math.abs(yy - G.y) + Math.abs(yy - 290) * 0.12;
        if (c >= bd) continue;
        for (const by of bolts) c += Math.max(0, LT.thr + LV.m + 48 - Math.abs(yy - by)) * 1.5;
        if (bolts.length && ltPick != null && Math.abs(yy - ltPick) > 70) c += 60;
        for (const gp of gates) c += Math.max(0, 24 + LV.m * 0.6 + 34 - Math.min(yy - gp[0], gp[1] - yy)) * 1.2;
        if (puT) c += Math.min(Math.abs(yy - puT.y), 300) * 1.8;
        if (c >= bd) continue;
        let ok = true;
        for (const b of balls) if (Math.abs(yy - b) < 62) { ok = false; break; }
        if (ok) for (const gp of gates) if (yy < gp[0] + 24 + LV.m * 0.6 || yy > gp[1] - 24 - LV.m * 0.6) { ok = false; break; }
        if (ok) for (const by of bolts) if (Math.abs(yy - by) < LT.thr + LV.m + 8) { ok = false; break; }
        for (let i = 0; i < nr.length && ok; i += 6) {
          const py = yy - nr[i], ca = nr[i + 1], sa = nr[i + 2], hl = nr[i + 3], hx = nr[i + 4], t2 = nr[i + 5];
          for (let k = -hx; k <= hx; k += 13) { let u = k * ca + py * sa; u = u < -hl ? -hl : u > hl ? hl : u; const ex = k - u * ca, ey = py - u * sa; if (ex * ex + ey * ey < t2) { ok = false; break; } }
        }
        if (ok) { bd = c; best = yy; }
      }
      ltPick = bolts.length ? (best != null ? best : ltPick) : null;
      if (best == null) best = gates.length ? (gates[0][0] + gates[0][1]) / 2 : G.y;
      if (!nr.length && !balls.length && !gates.length && !bolts.length) {
        let p = null, pd = 1e9;
        for (const g of G.prs) if (g.x > PX + 10 && g.x < PX + 300 && g.x - PX < pd) { pd = g.x - PX; p = g; }
        if (p) best = p.y; else if (cfg.lvl === 'nc') best = 270; // nováček v prázdnu drží střed (ostatní úrovně jako bot.js: drží výšku, takže v řídké trati odplavou ke kraji)
        if (kit) for (const u of G.pus) if (u.x > PX - 10 && u.x < PX + 420) { best = u.y; break; }
      }
      nzT -= dt; if (nzT <= 0) { nzT = 0.35 + rnd() * 0.3; nz = gauss() * LV.noise; }
      q.push(G.y + G.vy * 0.13 > best + nz);
      if (lapse > 0) lapse -= dt;
      else { if (q.length > Math.round(LV.d / dt)) cmd = q.shift(); if (rnd() < LV.lapse * dt) lapse = 0.35 + rnd() * 0.3; }
      if (q.length > Math.round(LV.d / dt) + 1) q.shift();
      if (SO) T.k13do.set({ pus: [] });
      T.hold(cmd); T.step(dt); steps++; if (SO) SO.step();
    }
    if (T.g().st !== 'dead' && T.g().st !== 'play') fin = 1;
    // příčina konce: nejbližší překážka, její délka a výška letu
    let why = ''; if (T.g().st === 'dead') { const g = T.g(); let bd = 1e9; for (const o of g.obs.concat(K6.g().lcs)) { const d = Math.abs(o.x - g.PX); if (d < bd) { bd = d; why = (o.mg ? 'mg' : o.spin ? 'spin' : o.bob ? 'bob' : o.k) + Math.round(o.len) + '@' + Math.round(g.y); } } if (bd > 140) why = 'ball/lt'; }
    const k4 = T.k4();
    if (SO) { res.push(SO.end()); continue; }
    res.push([fin, Math.round(steps / 6) / 10, hits.join('/'), k4.gifts + k4.gb, why]);
  }
  return res;
};
module.exports = { KIT, BL, inPage };
if (require.main === module) (async () => {
  const { open } = require('./h.js');
  const cfg = Object.assign({ n: 60, par: 2, mode: 'zivoty', ch: 10, tag: 'x', seed: 1, out: '/home/claude/out/obtiz2/let.csv' }, JSON.parse(process.argv[2] || '{}'));
  const L = [];
  for (let c = 0; c * cfg.ch < cfg.n; c++) for (const j of cfg.jobs) L.push(Object.assign({ c }, j));
  await Promise.all(Array.from({ length: cfg.par }, async () => {
    let P = null, u = 0;
    while (L.length) {
      const j = L.shift();
      if (!P || ++u % 40 === 0) { if (P) await P.browser.close(); P = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:lowfx': true }, wait: 600 }); }
      const seed = ((j.seedx || 0) * 500009 + 104729 * j.yr + 31 * j.s + 1009 * (cfg.seed + j.c) + 7) >>> 0, kit = String(j.kit || '0');
      try {
        const r = await P.page.evaluate(inPage, { n: Math.min(cfg.ch, cfg.n - j.c * cfg.ch), seed, yr: j.yr, s: j.s, lvl: j.lvl || 'pro', K: KIT[kit] || null, mode: cfg.mode, hh: j.hh || 0, leh: j.leh != null ? j.leh : cfg.leh || 0, head: cfg.head, e57: j.e57 || cfg.e57, y16: j.y16 || cfg.y16 });
        fs.appendFileSync(cfg.out, r.map((q) => [j.tag || cfg.tag, cfg.mode, j.yr, j.s, j.lvl || 'pro', kit, j.hh || 0, seed, ...q].join(';')).join('\n') + '\n');
        if (P.errs.length) { console.log('chyby', P.errs.slice(0, 3)); P.errs.length = 0; }
      } catch (e) { console.log('znovu', String(e).slice(0, 200)); try { await P.browser.close(); } catch (x) {} P = null; if (!j.re) { j.re = 1; L.push(j); } }
    }
    if (P) await P.browser.close();
  }));
})();
