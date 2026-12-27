// K16/K27: měření roků botem. node mer16.js '{"lvls":["good","pro"],"n":100,"par":2}'
// K27 (21. 12.): rok 2 = 8 půlek kapitol po 60 s, K39 (23. 12.): roky 3 a 4 = 4 kapitoly, roky 5 a 6 = 2 × dvě kapitoly, rok 7+ celá cesta (yBl).
// "yrs":[3,4] = které roky, "b2":[0,3,5] = z roku 2 jen tyto půlky, "only":{"4":[2]} = z roku jen tyto bloky, "y16" = zkušební tabulky.
// Pro každý blok (od záchytného bodu do konce bloku) podíl doletů bez pomocné ruky (p) a s ní (ph = štít zdarma jako
// po 5 nárazech), pro srovnání úseky roku 1 a celý rok 1. Odhad pokusů: v bloku E = Σ_{k<5} (1−p)^k + (1−p)^5 / ph
// (prvních 5 pokusů bez štítu, pak se štítem), rok = součet bloků. Rychlost na začátku a konci bloku podle yVAt
// (V = 720 = konec pólu v roce 1; pásmo 85→90 / 90→95 / 95→100 / 100→103 % V, × Y16.vN, strop 880).
// "md":1 vypíše tabulku v Markdownu (README K27).
const { execFile } = require('child_process');
const cfg = Object.assign({ lvls: ['good', 'pro'], n: 100, par: 2, y1: true, yrs: [2, 3, 4, 5, 6, 7], md: 1 }, JSON.parse(process.argv[2] || '{}'));
const bot = (c) => new Promise((res) => execFile('node', [__dirname + '/bot.js', JSON.stringify(c)], { maxBuffer: 1 << 26 }, (e, out) => {
  const l = (out || '').split('\n').find((x) => x.startsWith('{')); res(l ? JSON.parse(l) : { err: String(e) });
}));
const BL = { 2: [0, 1, 2, 3, 4, 5, 6, 7], 3: [0, 2, 4, 6], 4: [0, 2, 4, 6], 5: [0, 4], 6: [0, 4], 7: [0, 4], 8: [0], 9: [0], 10: [0], 12: [0] }; // K39: jako yBl ve hře
const PN = ['Les', 'Velkoměsto', 'Nad mraky', 'Pól'];
const VB = [0.85, 0.9, 0.95, 1.0, 1.03];
const VN = { 2: 1.04, 3: 1.08, 4: 1.11, 5: 1.13, 6: 1.155, 7: 1.175 }; // K57: Y16.vN
const vAt = (N, h) => { const p = Math.min(3, h >> 1), u = (h - 2 * p) / 2; return Math.round(Math.min(880, 720 * (VB[p] + (VB[p + 1] - VB[p]) * u) * VN[Math.min(7, N)])); };
if (cfg.b2) (cfg.only = cfg.only || {})[2] = cfg.b2;
const use = (yr, s) => !(cfg.only && cfg.only[yr]) || cfg.only[yr].includes(s);
const bEnd = (N, i) => (i + 1 < BL[N].length ? BL[N][i + 1] : 8);
const bName = (N, i) => { const a = BL[N][i], b = bEnd(N, i); return b - a === 1 ? PN[a >> 1] + ' ' + ((a & 1) + 1) + '/2' : b - a === 2 ? PN[a >> 1] : b - a === 8 ? 'celá cesta' : PN[a >> 1] + '+' + PN[(b >> 1) - 1]; };
(async () => {
  const jobs = [];
  for (const lvl of cfg.lvls) {
    const b = { lvl, n: cfg.n, maxT: 600, y16: cfg.y16 };
    if (cfg.y1) for (let s = 0; s < 12; s++) for (const hh of [0, 1]) jobs.push({ key: `${lvl} y1 ${s} ${hh}`, c: Object.assign({}, b, { sec: s, stopAtSec: true, hh0: hh ? 0 : 1, hhOn: hh, seed: 7919 * s + 13 }) });
    for (const yr of cfg.yrs) for (const s of BL[yr].filter((q) => use(yr, q))) for (const hh of [0, 1])
      jobs.push({ key: `${lvl} y${yr} ${s} ${hh}`, c: Object.assign({}, b, { yr, ysel: s, stopAtBlk: true, hh0: hh ? 0 : 1, hhOn: hh, seed: 104729 * yr + 31 * s + 7 + hh }) });
  }
  const done = {}, todo = jobs.slice(), T0 = Date.now();
  await Promise.all(Array.from({ length: cfg.par }, async () => { while (todo.length) { const j = todo.shift(); done[j.key] = await bot(j.c); } }));
  const pct = (x) => (x == null ? '–' : Math.round(x * 100) + ' %');
  const E = (p, ph) => { let e = 0; for (let k = 0; k < 5; k++) e += Math.pow(1 - p, k); return ph > 0 ? e + Math.pow(1 - p, 5) / ph : Infinity; };
  const fE = (e) => (e === Infinity ? '∞' : e < 10 ? e.toFixed(1).replace('.', ',') : String(Math.round(e)));
  const rows = [];
  const cell = {};
  for (const lvl of cfg.lvls) {
    const R = (k) => done[`${lvl} ${k}`] || {};
    if (cfg.y1) { let ey = 0; for (let s = 0; s < 12; s++) ey += E(R(`y1 ${s} 0`).pass40, R(`y1 ${s} 1`).pass40);
      (cell['rok 1 celý (12 úseků po 40 s)'] = cell['rok 1 celý (12 úseků po 40 s)'] || {})[lvl] = { p: '', e: ey };
      const a = R('y1 2 0').pass40, h = R('y1 2 1').pass40; (cell['rok 1 úsek 1.3 (srovnání)'] = cell['rok 1 úsek 1.3 (srovnání)'] || {})[lvl] = { p: pct(a) + ' / ' + pct(h), e: E(a, h) }; }
    for (const yr of cfg.yrs) { let ey = 0;
      BL[yr].forEach((s, i) => { if (!use(yr, s)) return; const a = R(`y${yr} ${s} 0`), h = R(`y${yr} ${s} 1`), e = E(a.passBlk, h.passBlk); ey += e;
        const k = `rok ${yr} · ${bName(yr, i)}`; (cell[k] = cell[k] || { v: [vAt(yr, s), vAt(yr, bEnd(yr, i))] })[lvl] = { p: pct(a.passBlk) + ' / ' + pct(h.passBlk), e, med: a.med };
        if (cfg.y1 && yr === 2 && i === 0) (cell['prvních 60 s roku 2 (= Les 1/2)'] = cell['prvních 60 s roku 2 (= Les 1/2)'] || { v: [vAt(2, 0), vAt(2, 1)] })[lvl] = { p: pct(a.passBlk) + ' / ' + pct(h.passBlk), e }; });
      if (!(cfg.only && cfg.only[yr])) (cell[`rok ${yr} celý`] = cell[`rok ${yr} celý`] || {})[lvl] = { p: '', e: ey }; }
  }
  const order = Object.keys(cell);
  console.log(`\nn = ${cfg.n}, ${Math.round((Date.now() - T0) / 60000)} min`);
  console.log('| blok | v začátek → konec (px/s) | ' + cfg.lvls.map((l) => `${l} p (bez / se štítem) | ${l} E`).join(' | ') + ' |');
  console.log('|---|---|' + cfg.lvls.map(() => '---|---|').join(''));
  for (const k of order) { const c = cell[k];
    console.log(`| ${k} | ${c.v ? c.v[0] + ' → ' + c.v[1] : ''} | ` + cfg.lvls.map((l) => (c[l] ? `${c[l].p} | ${fE(c[l].e)}` : ' | ')).join(' | ') + ' |'); }
  console.log('\nmediány letu bez štítu (s): ' + order.filter((k) => cell[k][cfg.lvls[0]] && cell[k][cfg.lvls[0]].med != null).map((k) => k + ' ' + cfg.lvls.map((l) => cell[k][l].med).join('/')).join('; '));
})();
