// K43: výkon kreslení roku 4 proti roku 2. node rok4perf.js '{"cpu":4,"low":0,"secs":20}' ; střídavě po 5 s letu, ms na snímek (draw + dokreslení)
const { open } = require('./h.js');
const A = Object.assign({ cpu: 1, low: 0, secs: 20 }, JSON.parse(process.argv[2] || '{}'));
(async () => {
  const P = {};
  for (const yr of [2, 4]) {
    const o = P[yr] = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': !!A.low } });
    if (A.cpu > 1) await (await o.page.context().newCDPSession(o.page)).send('Emulation.setCPUThrottlingRate', { rate: A.cpu });
    await o.page.evaluate((yr) => { window.requestAnimationFrame = () => 0; window.__god = window.__frz = true; const T = __t; T.sec(12); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 7); T.set('norev', 1); T.set('yPick', true);
      window.__run = (n) => { const x = document.getElementById('c').getContext('2d'), B = []; for (let i = 0; i < n; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 250 + 80 * Math.sin(i / 50)); T.step(1 / 60); if (i % 2) continue; const a = performance.now(); T.draw(); x.getImageData(0, 0, 1, 1); B.push(performance.now() - a); } return B; }; }, yr);
  }
  const f = (v) => v.toFixed(1), q = (s, p) => s.slice().sort((a, b) => a - b)[Math.floor(s.length * p)];
  console.log(`cpu ${A.cpu}×${A.low ? ', úsporný režim' : ''}: kapitola | rok 2 medián / 95 % | rok 4 medián / 95 % | první snímek po startu rok 2 / rok 4`);
  for (let ch = 0; ch < 4; ch++) {
    const R = { 2: [], 4: [] }, F = {};
    for (const yr of [2, 4]) F[yr] = await P[yr].page.evaluate((ch) => { const T = __t; T.y16do.yStartSet(2 * ch); const a = performance.now(); T.start(); T.draw(); document.getElementById('c').getContext('2d').getImageData(0, 0, 1, 1); const d = performance.now() - a; T.setT(44); __run(60); return d; }, ch);
    for (let k = 0; k < A.secs / 5; k++) for (const yr of [2, 4]) R[yr].push(...await P[yr].page.evaluate(() => __run(300)));
    console.log(`${ch + 1} | ${f(q(R[2], 0.5))} / ${f(q(R[2], 0.95))} | ${f(q(R[4], 0.5))} / ${f(q(R[4], 0.95))} | ${f(F[2])} / ${f(F[4])}`);
  }
  for (const yr of [2, 4]) { if (P[yr].errs.length) console.log('CHYBY', yr, P[yr].errs.slice(0, 3)); await P[yr].browser.close(); }
})();
