// K48: vzhled roku 5 „Cesta zpět“ – jen v klasickém roce 5, žádné míchání barev, celý rok bez chyb. node test48.js (asi 2 min)
const { open } = require('./h.js');
let bad = 0, n = 0;
const ok = (c, t, d) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'CHYBA ') + t + (c || d === undefined ? '' : ' ' + JSON.stringify(d))); };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { q: '?rok5=1', ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  await page.evaluate(() => {
    const T = __t; let s = 77; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    window.requestAnimationFrame = () => 0; window.__god = window.__frz = true; T.set('tut', 3); T.set('norev', 1); T.set('upl', {});
    window.__st = () => { const r = __t.rok(); return { R4: r.R4, R5: r.R5, R6: r.R6, R7: r.R7, on: __t.rok3().on, pal: r.pal + r.w }; };
    window.__go = (N, old, menu) => { if (menu) T.menu(); T.sec(12); T.set('yr', old || N); T.set('yOld', old ? N : 0); T.set('ycU', 7); T.set('yPick', N >= 2); if (N >= 2) T.y16do.yStartSet(0); T.start(); T.pause(false); T.draw(); return __st(); };
  });
  const noc = await page.evaluate(() => { __t.menu(); __t.draw(); return __st(); });
  ok(!noc.R5 && !noc.R4 && !noc.on, 'menu je noční (i s ?rok5=1 v adrese, přepínač už není)');
  for (const [N, old] of [[1], [2], [3], [4], [5], [6], [7], [5, 7], [2, 5]]) {
    const r = await page.evaluate(([N, old]) => __go(N, old, 1), [N, old]);
    ok(r.R5 === (N === 5) && r.R4 === (N === 4) && r.on === (N === 3) && r.R6 === (N === 6) && r.R7 === (N === 7) && (r.pal === noc.pal) === ![2, 3, 4, 5, 6, 7].includes(N), `rok ${N}${old ? ' (starší rok, odemčený ' + old + ')' : ''}: ${N === 5 ? 'cesta zpět' : 'bez vzhledu roku 5'}${N > 5 ? ' (K80: vlastní vzhled)' : ''}`, [r.R4, r.R5, r.R6, r.R7, r.on]);
  }
  const O = [2, 3, 4, 5, 4, 3, 2, 5, 3, 5, 2, 4, 2], q = await page.evaluate((O) => O.map((N) => __go(N)), O), P = {};
  let good = true; q.forEach((r, i) => { const N = O[i]; if (P[N] && P[N] !== r.pal) good = false; P[N] = r.pal; if (r.R5 !== (N === 5) || r.R4 !== (N === 4) || r.on !== (N === 3)) good = false; });
  ok(good && new Set(Object.values(P)).size === 4 && !Object.values(P).includes(noc.pal), 'přepínání 2, 3, 4 a 5 bez menu: každá sada pokaždé stejná, nic nezůstane');
  const m = await page.evaluate(() => { __go(5); __t.n8die(); __t.step(1 / 60); const d = __st().R5; __t.menu(); __t.step(1 / 60); __t.draw(); const a = __st(); __go(5); __t.menu(); __t.set('yr', 5); __t.k21do.go(); __t.draw(); const b = __st(); return [d, a, b, __t.k21().fly]; });
  ok(m[0] && m[1].pal === noc.pal && !m[1].R5, 'po pádu vzhled zůstane, menu ho vrátí na noc');
  ok(m[3] && !m[2].R5 && m[2].pal === noc.pal, 'Rudý měsíc má v kole 1 základní vzhled (K60: v kole 5 má vzhled roku 5)');
  for (const low of [0, 1]) {
    const c = await page.evaluate((low) => {
      __t.menu(); __t.k21do.set({ k: 1 }); __fx.setLowFx(!!low); __go(5, 0, 1); let i = 0, look = true, aur = 1, z = new Set(), ov = new Set();
      for (; i < 60 * 800; i++) { const G = __t.g(); if (G.st !== 'play') break; __t.hold(G.y + G.vy * 0.13 > 250 + 90 * Math.sin(i / 60)); __t.step(1 / 60); if (i % 6 === 0) { __t.draw(); __t.post(); } const K = __t.k32(); look = look && __t.rok().R5; if (i > 200) aur = Math.min(aur, K.fx.aur); z.add(G.pas); if (K.on) ov.add(K.z1); }
      const s0 = __t.g().st; for (let k = 0; k < 900; k++) { __t.step(1 / 60); if (k % 6 === 0) { __t.draw(); __t.post(); } } const r = [s0, __t.g().st, Math.round(i / 60), look, +aur.toFixed(2), z.size, ov.size, __t.rok().R5]; __fx.setLowFx(false); return r;
    }, low);
    ok(c[0] === 'home' && c[3] && c[4] > 0.95 && c[5] === 4 && c[6] === 3 && c[7], `celý rok 5 až domů${low ? ' (úsporný režim)' : ''}: 4 kapitoly, 3 přechody, záře svítí pořád, i v závěrečné scéně (${c[2]} s)`, c);
  }
  ok(!errs.length, 'bez chyb na stránce', errs.slice(0, 4));
  console.log(bad ? `\n${bad} CHYB z ${n}` : `\nVše v pořádku (${n})`);
  await browser.close(); process.exit(bad ? 1 : 0);
})();
