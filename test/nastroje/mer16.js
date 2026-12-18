// K16: měření roků botem. node mer16.js '{"lvls":["good","avg"],"n":150}'
// Pro každý blok roku 2 a 3 (od záchytného bodu do konce bloku) podíl doletů bez pomocné ruky (p) a s ní (ph = štít
// zdarma jako po 5 nárazech), okno prvních 40 s roku 2 v lese, a pro srovnání úseky roku 1. Odhad pokusů na dokončení:
// v bloku E = Σ_{k<5} (1−p)^k + (1−p)^5 / ph (prvních 5 pokusů bez štítu, pak se štítem), rok = součet bloků.
const { execFile } = require('child_process');
const cfg = Object.assign({ lvls: ['good', 'avg'], n: 150, par: 6, y1: true, yrs: true }, JSON.parse(process.argv[2] || '{}'));
const bot = (c) => new Promise((res) => execFile('node', [__dirname + '/bot.js', JSON.stringify(c)], { maxBuffer: 1 << 26 }, (e, out) => {
  const l = (out || '').split('\n').find((x) => x.startsWith('{')); res(l ? JSON.parse(l) : { err: String(e) });
}));
(async () => {
  const jobs = [];
  for (const lvl of cfg.lvls) {
    const b = { lvl, n: cfg.n, maxT: 500 };
    if (cfg.y1) for (let s = 0; s < 12; s++) for (const hh of [0, 1]) jobs.push({ key: `${lvl} y1 ${s} ${hh}`, c: Object.assign({}, b, { sec: s, stopAtSec: true, hh0: hh ? 0 : 1, hhOn: hh, seed: 7919 * s + 13 }) });
    if (cfg.yrs) for (const [yr, sels] of [[2, [0, 1, 2, 3]], [3, [0, 2]]]) for (const s of sels) for (const hh of [0, 1])
      jobs.push({ key: `${lvl} y${yr} ${s} ${hh}`, c: Object.assign({}, b, { yr, ysel: s, stopAtBlk: true, hh0: hh ? 0 : 1, hhOn: hh, seed: 104729 * yr + 31 * s + 7 }) });
    if (cfg.yrs) jobs.push({ key: `${lvl} y2w40 0 0`, c: Object.assign({}, b, { yr: 2, ysel: 0, maxT: 39.95, hh0: 1, seed: 999 }) });
  }
  const done = {}, todo = jobs.slice();
  await Promise.all(Array.from({ length: cfg.par }, async () => { while (todo.length) { const j = todo.shift(); done[j.key] = await bot(j.c); } }));
  const pct = (x) => (x == null ? '–' : String(Math.round(x * 100)).padStart(3) + ' %');
  const E = (p, ph) => { let e = 0; for (let k = 0; k < 5; k++) e += Math.pow(1 - p, k); return ph > 0 ? e + Math.pow(1 - p, 5) / ph : Infinity; };
  const out = {};
  for (const lvl of cfg.lvls) {
    const R = (k) => done[`${lvl} ${k}`] || {};
    console.log(`\n=== ${lvl} (n = ${cfg.n}) ===`);
    if (cfg.y1) {
      let ey = 0;
      console.log('Rok 1 (úsek 40 s od záchytného bodu): p bez ruky / s rukou / odhad pokusů');
      for (let s = 0; s < 12; s++) { const p = R(`y1 ${s} 0`).pass40, ph = R(`y1 ${s} 1`).pass40, e = E(p, ph); ey += e; console.log(`  ${Math.floor(s / 3) + 1}.${(s % 3) + 1}  ${pct(p)}  ${pct(ph)}  ${e.toFixed(1)}  medián ${R(`y1 ${s} 0`).med} s`); }
      console.log(`  rok 1 celkem odhad pokusů: ${ey.toFixed(0)}`); out[lvl + 'y1'] = ey;
    }
    for (const [yr, sels] of cfg.yrs ? [[2, [0, 1, 2, 3]], [3, [0, 2]]] : []) {
      let ey = 0;
      console.log(`Rok ${yr} (blok od záchytného bodu do konce bloku): p bez ruky / s rukou / odhad pokusů / medián letu`);
      for (const s of sels) { const a = R(`y${yr} ${s} 0`), h = R(`y${yr} ${s} 1`), e = E(a.passBlk, h.passBlk); ey += e;
        console.log(`  blok od kapitoly ${s + 1}: ${pct(a.passBlk)}  ${pct(h.passBlk)}  ${e === Infinity ? '∞' : e.toFixed(1)}  medián ${a.med} s  p75 ${a.p75} s  max ${a.max} s  konce ${JSON.stringify(a.why)}`); }
      console.log(`  rok ${yr} celkem odhad pokusů: ${ey === Infinity ? '∞ (některý blok bot s pomocnou rukou nedoletěl)' : ey.toFixed(0)}`);
    }
    const w = R('y2w40 0 0');
    if (cfg.yrs)    console.log(`Rok 2, les, prvních 40 s: dolet ${pct(w.pass40)} (srovnej úsek 1.3 výše), medián ${w.med} s`);
  }
})();
