// Měření obtížnosti po úsecích: node mer.js '{"lvl":"good","n":150,"secs":[3,4,5]}'
// Pro každý úsek pustí bota od záchytného bodu do konce úseku a vypíše podíl doletů, medián délky letu a příčiny konců.
// Další klíče (fs, k6, upl, god…) se předají botovi beze změny. Běží souběžně (par).
const { execFile } = require('child_process');
const cfg = Object.assign({ lvl: 'good', n: 150, secs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], par: 4 }, JSON.parse(process.argv[2] || '{}'));
const run = (sec) => new Promise((res) => {
  const c = Object.assign({}, cfg, { sec, stopAtSec: true, seed: sec * 7919 + 13 + (cfg.seed || 0) });
  delete c.secs; delete c.par;
  execFile('node', [__dirname + '/bot.js', JSON.stringify(c)], { maxBuffer: 1 << 26 }, (e, out) => {
    const l = (out || '').split('\n').find((x) => x.startsWith('{'));
    res(l ? JSON.parse(l) : { sec, err: String(e) });
  });
});
(async () => {
  const todo = cfg.secs.slice(), done = {};
  await Promise.all(Array.from({ length: cfg.par }, async () => { while (todo.length) { const s = todo.shift(); done[s] = await run(s); } }));
  for (const s of cfg.secs) {
    const d = done[s];
    if (d.err) { console.log(s, d.err); continue; }
    console.log(`${Math.floor(s / 3) + 1}.${(s % 3) + 1} ${d.lvl} dolet ${String(Math.round(d.pass40 * 100)).padStart(3)} %  medián ${String(d.med).padStart(5)} s  p25 ${String(d.p25).padStart(5)}  body/úsek med ${d.secP50} p90 ${d.secP90} max ${d.maxSecP}  chyby ${d.errs}  konce ${JSON.stringify(d.why)}`);
  }
})();
