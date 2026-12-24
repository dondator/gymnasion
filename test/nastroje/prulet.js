// K57: jde každá trať proletět? Hledá skutečnou dráhu Santy (stejná fyzika jako step(): tah −1850, pád 1600, strop −520 / 610 px/s)
// skrz překážky, které hra opravdu postavila (včetně točení, houpání, ledových bran, svítících řetězů, koulí a blesků).
//   node prulet.js '{"yrs":[2,3,4,5,6,7],"n":20,"par":2,"y16":{...}}'      (HRA=jiná.html = jiná verze hry)
// Dráhy jsou přesné (žádné zaokrouhlení polohy), takže nalezená cesta je důkaz. Tři přísnosti:
//   a = [okraj 0 px, změna tlačítka nejdřív po 0,1 s]  b = [okraj 6 px, 0,15 s]  c = [okraj 12 px, 0,2 s] = pohodlná lidská cesta.
// Výpis: kolikrát se na trati nenajde cesta (zdi), kde a z čeho. zdi a musí být 0.
const { open } = require('./h.js'); const { BL, inPage } = require('./mer57.js');
const sol = () => { window.__sol = (P) => {
  const T = window.__t, K6 = window.__k6, Y0 = 50, Y1 = 460, dt = 1 / 60, N = Y1 - Y0 + 1;
  // stavy = buňky (výška po 4 px, rychlost po 60 px/s, tlačítko); v buňce je jeden přesný stav
  const NC = 104 * 20 * 2, cell = (y, vy, h) => (((y - Y0) / 4) | 0) * 40 + (((vy + 520) / 60) | 0) * 2 + h;
  const mk = () => ({ n: 0, y: new Float64Array(NC), v: new Float64Array(NC), h: new Uint8Array(NC) }), stamp = new Int32Array(NC); let st = 0;
  const R = P.map(([m, dw]) => ({ m, F: Math.round(dw * 60), f: 0, on: false, A: mk(), B: mk(), bad: [], wl: {} }));
  let fr = 0;
  const free = (S, M) => { S.n = 0; for (let y = Y0; y <= Y1; y += 4) if (!M[y - Y0]) for (const vy of [-300, 0, 300]) { S.y[S.n] = y; S.v[S.n] = vy; S.h[S.n++] = 0; } return S.n > 0; };
  const mask = (m) => {
    const G = T.g(), K = K6.g(), M = new Uint8Array(N), w = [], PX = G.PX;
    const seg = (o, th, ch) => {
      const c = Math.cos(o.a), s = Math.sin(o.a), hl = o.len / 2, k = PX - o.x; if (Math.abs(k) > Math.abs(c) * hl + th) return;
      const top = o.y - hl - 34; let h = 0;
      for (let y = Y0; y <= Y1; y++) { const py = y - o.y; let u = k * c + py * s; u = u < -hl ? -hl : u > hl ? hl : u; const ex = k - u * c, ey = py - u * s; if (ex * ex + ey * ey < th * th && !(ch && Math.abs(k) < 34 && y <= top)) { M[y - Y0] = 1; h = 1; } }
      if (h) w.push(o.mg ? 'mg' : o.k === 'lc' ? 'lc' : o.spin ? 'spin' : o.bob ? 'bob' : o.k);
    };
    for (const o of G.obs) if (!o.gone && !o.brk) seg(o, G.thr(o) + m, o.k === 'ch' && !o.spin && !o.bob);
    for (const c of K.lcs) if (!c.gone && c.st === 2) seg(c, K.LC.thr + m);
    const pt = (y0, r, n) => { for (let y = Math.max(Y0, Math.ceil(y0 - r)); y <= Math.min(Y1, y0 + r); y++) M[y - Y0] = 1; w.push(n); };
    for (const b of G.balls) if (b.fired && !b.gone) { const d = Math.abs(b.x - PX), r = 30 + m; if (d < r) pt(b.y, Math.sqrt(r * r - d * d), 'ball'); }
    const L = K.LT; if (L.cur && L.cur.w <= 0) for (const by of L.cur.ys) pt(by, L.thr + m, 'lt');
    return [M, w];
  };
  return { step() {
    if (T.g().st !== 'play') return; fr++;
    for (const r of R) {
      const [M, w] = mask(r.m); for (const q of w) r.wl[q] = fr;
      if (!r.on) { r.on = free(r.A, M); r.f = 0; if (!r.on) continue; }
      const A = r.A, X = r.B, sw = r.f % r.F === 0; X.n = 0; st++;
      for (let i = 0; i < A.n; i++) for (let h = 0; h < 2; h++) {
        if (!sw && h !== A.h[i]) continue;
        let vy = A.v[i] + (h ? -1850 : 1600) * dt; vy = vy < -520 ? -520 : vy > 610 ? 610 : vy;
        let y = A.y[i] + vy * dt; if (y > Y1) { y = Y1; vy = 0; } if (y < Y0) { y = Y0; vy = 0; }
        if (M[Math.round(y) - Y0]) continue;
        const k = cell(y, vy, h); if (stamp[k] === st) continue; stamp[k] = st;
        X.y[X.n] = y; X.v[X.n] = vy; X.h[X.n++] = h;
      }
      r.f++; r.A = X; r.B = A;
      if (!X.n) { const G = T.g(); r.bad.push([G.pas, +G.t.toFixed(1), Object.keys(r.wl).filter((q) => fr - r.wl[q] < 45).sort().join('+')]); r.on = false; }
    }
  }, end: () => ({ s: fr / 60, r: R.map((r) => r.bad) }) };
}; };
module.exports = { sol };
if (require.main === module) (async () => {
  const cfg = Object.assign({ yrs: [2, 3, 4, 5, 6, 7], n: 10, par: 2, seed: 500, P: [[0, 0.1], [6, 0.15], [12, 0.2]] }, JSON.parse(process.argv[2] || '{}'));
  const L = [], O = {};
  for (let i = 0; i < cfg.n; i++) for (const yr of cfg.yrs) for (const s of BL[yr]) L.push({ yr, s, i });
  await Promise.all(Array.from({ length: cfg.par }, async () => {
    const P = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:lowfx': true }, wait: 600 }); await P.page.evaluate(sol);
    while (L.length) { const j = L.shift(), [r] = await P.page.evaluate(inPage, { n: 1, seed: 7777 * (cfg.seed + j.i) + 31 * j.s + j.yr, yr: j.yr, s: j.s, lvl: 'pro', K: null, mode: 'zivoty', hh: 0, y16: cfg.y16, sol: cfg.P });
      const o = (O[j.yr] = O[j.yr] || { s: 0, r: cfg.P.map(() => []) }); o.s += r.s; r.r.forEach((b, i) => o.r[i].push(...b)); }
    if (P.errs.length) console.log('chyby', P.errs.slice(0, 3)); await P.browser.close();
  }));
  for (const y in O) { const o = O[y]; console.log(`rok ${y}: ${Math.round(o.s)} s letu; ` + o.r.map((b, i) => `${'abc'[i]}: ${b.length} zdí (${((60 * b.length) / o.s).toFixed(2)}/min)`).join(', '));
    o.r.forEach((b, i) => { const c = {}; for (const q of b) c[q[2]] = (c[q[2]] || 0) + 1; if (b.length) console.log('   ' + 'abc'[i], Object.entries(c).sort((x, z) => z[1] - x[1]).slice(0, 8).map((x) => x.join(' ')).join(', '), i ? '' : JSON.stringify(b.slice(0, 6))); }); }
})();
