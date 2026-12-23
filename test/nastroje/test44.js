// K44: rozlišení plátna se nesnižuje po jednom zadrhnutí. node test44.js
// Snímky se podstrkují rovnou do měření (__t.k44do.tick), takže výsledek nezávisí na rychlosti počítače.
const { open } = require('./h.js');
let bad = 0;
const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
const E = [];
const boot = async (kv, old, dsf = 3, vp = { width: 844, height: 390 }) => {
  const ls = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 };
  if (kv) ls['nr-kv2'] = kv;
  if (old) { ls['nr-kcap'] = 0.67; ls['nr-kbad'] = 1; }
  const o = await open(vp, { touch: dsf > 1, dsf, ls, once: true });
  E.push(o.errs);
  const fly = () => o.page.evaluate(() => {
    window.__frz = true; window.__god = true; __t.start();
    window.__f = (raw, n) => { for (let i = 0; i < n; i++) __t.k44do.tick(raw); };
    window.__k = () => +__t.k44().K.toFixed(2);
    window.__kv = () => JSON.parse(localStorage.getItem('nr-kv2') || 'null');
  });
  await fly();
  return Object.assign(o, { fly, ev: (f, a) => o.page.evaluate(f, a) });
};
(async () => {
  let o = await boot(null, true), r;
  r = await o.ev(() => [__k(), localStorage.getItem('nr-kcap'), localStorage.getItem('nr-kbad')]);
  ok('1 stará uložená hodnota (0,67) se zahodí, začíná se na plném', r[0] === 1.34 && r[1] === null && r[2] === null, r);
  r = await o.ev(() => { const a = []; __f(40, 60); a.push(__k()); __f(16.7, 400); __f(60, 20); a.push(__k()); __f(16.7, 400); __f(900, 1); __f(80, 10); a.push(__k()); __f(16.7, 400); __f(40, 46); a.push(__k()); __f(16.7, 400); a.push(__k()); return a; });
  ok('2 pomalý začátek letu ani jednotlivá zadrhnutí rozlišení nesníží', r.every((k) => k === 1.34), r);
  r = await o.ev(() => { __t.pause(true); __f(50, 50); __t.pause(false); __f(50, 45); const a = __k(); __f(16.7, 400); return [a, __k(), __kv()]; });
  ok('3 pauza a chvíle po ní se neměří', r[0] === 1.34 && r[1] === 1.34 && !r[2], r);
  r = await o.ev(() => { __f(28, 135); const a = __k(), v = __kv(), t = __t.k44().txt; __f(16.7, 600); return [a, v, t, __k()]; });
  ok('4 opakované sekání sníží o stupeň, když to pomůže, zůstane', r[0] === 1 && r[1].n === 1 && r[3] === 1 && /75 %.*sníženo/.test(r[2]), r);
  await o.page.reload(); await o.page.waitForTimeout(900); await o.fly();
  r = await o.ev(() => { const a = __k(); __f(16.7, 400 + 45 * 62); return [a, __k(), __kv()]; });
  ok('5 po novém načtení zase plné; klidné hraní smaže starý záznam', r[0] === 1.34 && r[1] === 1.34 && !r[2].n, r);
  r = await o.ev(() => { const a = []; __f(33.3, 140); a.push(__k()); __f(33.3, 185); a.push(__k()); const lo = __t.k44().min; __f(33.3, 185); a.push(__k()); __f(33.3, 900); a.push(__k()); return [a, +lo.toFixed(2), __kv()]; });
  ok('6 strop 30 snímků/s: snížení nepomáhá, vrátí se plné a už se nesnižuje; dno = 1 CSS pixel', r[0][0] === 1 && r[0][1] === 0.72 && r[1] === 0.72 && r[0][2] === 1.34 && r[0][3] === 1.34 && !r[2].n, r);
  await o.browser.close();
  // zapamatování: 3 spuštění po sobě se sekáním
  o = await boot();
  const a = [];
  for (let i = 0; i < 4; i++) {
    a.push(await o.ev((i) => { const k = __k(); if (i < 3) { __f(16.7, 320); __f(28, 135); } return k; }, i));
    if (i < 3) { await o.page.reload(); await o.page.waitForTimeout(900); await o.fly(); }
  }
  ok('7 nižší rozlišení od startu až po třech spuštěních se sekáním', a.join() === '1.34,1.34,1.34,1', a);
  await o.browser.close();
  o = await boot({ n: 3, k: 0.72, t: Date.now() - 8 * 864e5 });
  ok('8 po týdnu se zkusí znovu plné', (await o.ev(() => __k())) === 1.34);
  await o.browser.close();
  o = await boot();
  r = await o.ev(() => { __f(8.3, 700); __f(8.3, 45 * 9); __f(8.3, 700); return [__k(), __kv(), __t.k44().txt]; });
  ok('9 rychlý telefon (120 Hz) stoupne na 2 a pamatuje si to', r[0] === 2 && r[1].u === 2, r);
  r = await o.ev(() => { const T = __t; T.menu(); T.set('norev', 1); T.sec(12); T.set('yr', 2); T.set('yOld', 0); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet(0); T.start(); T.setT(108);
    let n = 0, m = 0; for (let i = 0; i < 60 * 20; i++) { T.k5set({ obs: [], balls: [] }); T.hold(T.g().y + T.g().vy * 0.13 > 250); T.step(1 / 60); T.draw(); const q = T.k32(), h = q.on || q.qi < q.qn; if (h) { n++; __f(45, 1); } else { m++; __f(16.7, 1); } } return [__k(), n, m, T.g().pas]; });
  ok('10 předkreslení a přelet hranice kapitoly se neměří', r[0] === 2 && r[1] > 200 && r[3] === 1, r);
  await o.browser.close();
  o = await boot(null, false, 1, { width: 1280, height: 720 });
  r = await o.ev(() => { const k = __k(); for (let i = 0; i < 3; i++) { __f(16.7, 320); __f(28 - i * 3, 135); } return [k, __k(), +__t.k44().min.toFixed(2)]; });
  ok('11 počítač: dno 0,67 jako dřív', r[1] === 0.67 && r[2] === 0.67, r);
  ok('žádné chyby na stránce', !E.flat().length, E.flat().slice(0, 3));
  await o.browser.close();
  console.log(bad ? 'CHYB: ' + bad : 'VŠE OK');
  process.exit(bad ? 1 : 0);
})();
