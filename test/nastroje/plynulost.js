// K56: plynulost po kapitolách. node plynulost.js '{"cpu":4,"gfx":"mid","secs":8,"yrs":[1,2,3,4,5,"rm"],"ev":1,"calls":1}' ; HRA=cesta = jiná verze hry
// Telefon 844×390, hustota 3 (plátno: Nízká 960×540, Střední 1286×724, Vysoká 1920×1080), bez grafické karty. Čas snímku = step() + draw() + vynucené
// dokreslení plátna (přečtení 1 bodu), každý druhý snímek letu; stejná semínka. Vypíše medián / 95 % / nejdelší a podíl snímků nad 16,7 ms.
// ev = i události roku 2: záchytný bod (panel), přelet kapitoly, vlna blesků. calls = počet kreslicích příkazů na snímek. json = soubor s výsledky.
const { open } = require('./h.js');
const A = Object.assign({ cpu: 1, gfx: 'mid', secs: 8, yrs: [1, 2, 3, 4, 5, 'rm'], ev: 1, calls: 0 }, JSON.parse(process.argv[2] || '{}'));
(async () => {
  const o = await open({ width: 844, height: 390 }, { touch: 1, dsf: 3, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': A.gfx === 'low' } });
  const { page } = o;
  await page.evaluate((A) => {
    window.requestAnimationFrame = () => 0; window.__god = window.__frz = true;
    const T = __t, cv = document.getElementById('c'), x = cv.getContext('2d');
    T.set('norev', 1); T.set('tut', 3);
    if (window.__fx && __fx.setGfx) __fx.setGfx(A.gfx);
    window.__go = (yr, ch) => {
      let s = 4242 + ch * 7; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
      const dn = Date.now; Date.now = () => 1700000000000 + 777;
      T.menu();
      if (yr === 'rm') { T.set('yr', 1); T.set('yPick', false); T.sec(12, 0); T.k21do.go(); }
      else if (yr === 1) { T.set('yr', 1); T.set('yPick', false); T.sec(12, ch * 3); T.start(); }
      else { T.sec(12); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet(0); T.start(); }
      Date.now = dn; T.pause(false);
      if (yr !== 1) for (let k = 0; k < ch; k++) { T.setT(119.95); for (let i = 0; i < 9 && T.g().pas === k; i++) T.step(1 / 60); }
    };
    const f1 = (dr) => { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 250 + 80 * Math.sin(window.__i++ / 50)); const a = performance.now(); T.step(1 / 60); if (!dr) return 0; T.draw(); x.getImageData(0, 0, 1, 1); return performance.now() - a; };
    window.__i = 0;
    window.__run = (n, ev) => { const B = []; for (let i = 0; i < n; i++) { const d = f1(!ev ? i % 2 === 0 : 1); if (d) B.push(+d.toFixed(2)); } return B; };
    window.__wave = () => { const LT = () => __k6.g().LT; for (let i = 0; i < 60 * 60 && !LT().ph; i++) f1(0); for (let i = 0; i < 30; i++) f1(1); const B = []; for (let i = 0; i < 900 && LT().ph; i++) B.push(+f1(1).toFixed(2)); return B; };
    // počítání příkazů
    window.__calls = (n) => { const P = CanvasRenderingContext2D.prototype, K = ['fill', 'stroke', 'fillRect', 'drawImage', 'fillText', 'arc', 'save', 'clip'], C = {}, O = {}; for (const k of K) { C[k] = 0; O[k] = P[k]; P[k] = function (...a) { C[k]++; return O[k].apply(this, a); }; } for (let i = 0; i < n; i++) f1(1); for (const k of K) P[k] = O[k]; for (const k of K) C[k] = +(C[k] / n).toFixed(1); return C; };
  }, A);
  const cdp = await page.context().newCDPSession(page);
  if (A.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: A.cpu });
  const q = (s, p) => s.slice().sort((a, b) => a - b)[Math.min(s.length - 1, Math.floor(s.length * p))], f = (v) => v.toFixed(1);
  const NM = ['Les', 'Město', 'Mraky', 'Pól'], out = [];
  const zap = (n, B, C) => { const r = { n, med: q(B, 0.5), p95: q(B, 0.95), max: Math.max(...B), nad: B.filter((v) => v > 16.7).length / B.length, C }; out.push(r); console.log(`${n} | ${f(r.med)} | ${f(r.p95)} | ${f(r.max)} | ${(r.nad * 100).toFixed(0)} %${C ? ' | ' + JSON.stringify(C) : ''}`); };
  console.log(`plátno ${await page.evaluate(() => document.getElementById('c').width)}, grafika ${A.gfx}, procesor ${A.cpu}× zpomalený\nkde | medián ms | 95 % | nejdelší | nad 16,7 ms`);
  for (const yr of A.yrs) for (let ch = 0; ch < 4; ch++) {
    const B = await page.evaluate(([yr, ch, n]) => { __go(yr, ch); __t.setT(45); __run(90); return __run(n); }, [yr, ch, A.secs * 60]);
    zap((yr === 'rm' ? 'Rudý měsíc' : 'rok ' + yr) + ' ' + NM[ch], B, A.calls ? await page.evaluate(() => __calls(60)) : 0);
  }
  if (A.ev) {
    zap('záchytný bod (panel), rok 2', await page.evaluate(() => { __go(2, 0); __t.setT(56); __run(60, 1); __t.setT(59.6); return __run(100, 1); }));
    for (const p of [0, 1, 2]) zap('přelet ' + NM[p] + ' → ' + NM[p + 1] + ', rok 2', await page.evaluate((p) => { __go(2, p); __t.setT(108); __run(480); return __run(480, 1); }, p));
    zap('vlna blesků, rok 2 Mraky', await page.evaluate(() => { __go(2, 2); __t.setT(20); return __wave(); }));
  }
  if (o.errs.length) console.log('CHYBY', o.errs.slice(0, 3));
  if (A.json) require('fs').writeFileSync(A.json, JSON.stringify({ A, out }));
  await o.browser.close();
})();
