// K43: rok 4 „Bouře“ – vzhled jen v klasickém roce 4, blesky ve všech kapitolách. node test43.js (asi 2 min)
const { open } = require('./h.js');
let bad = 0, n = 0;
const ok = (c, t, d) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'CHYBA ') + t + (c || d === undefined ? '' : ' ' + JSON.stringify(d))); };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  await page.evaluate(() => {
    const T = __t; let s = 77; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    window.requestAnimationFrame = () => 0;
    window.__god = window.__frz = true; T.set('tut', 3); T.set('norev', 1); T.set('upl', {});
    // start roku N od půlky h (old = hraje se jako starší rok při odemčeném roce old)
    window.__go = (N, h, old) => { T.menu(); T.sec(12); T.set('yr', old || N); T.set('yOld', old ? N : 0); T.set('ycU', 7); T.set('yPick', N >= 2); if (N >= 2) T.y16do.yStartSet(h || 0); T.start(); T.pause(false); T.draw(); return T.rok(); };
    // nezranitelný let kapitolou p: začátky vln blesků (s) a co přibylo během vlny
    window.__waves = (sec) => { const W = [], L = []; let ph = 0, seen = new Set(), add = 0; const p = T.g().pas;
      for (let i = 0; i < sec * 60; i++) { let G = T.g(); if (G.st !== 'play' || G.pas !== p) break; T.hold(G.y + G.vy * 0.13 > 250 + 60 * Math.sin(i / 50)); T.step(1 / 60); if (i % 30 === 0) T.draw();
        G = T.g(); const Q = __k6.g().LT; if (Q.ph && !ph) W.push(+G.t.toFixed(1)); if (Q.cur) L.push(Q.cur.ys.length);
        for (const o of G.obs) if (!seen.has(o)) { seen.add(o); if (ph && Q.ph) add++; } ph = Q.ph; }
      return { W, max: Math.max(0, ...L), add }; };
  });
  const base = await page.evaluate(() => { __go(1, 0); return __t.rok().sky; });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const [N, old] of [[1], [2], [3], [5], [6], [7], [4], [4, 6], [3, 5]]) {
    const r = await page.evaluate(([N, old]) => { const r = __go(N, 0, old); return { R4: r.R4, on: r.on, sky: r.sky }; }, [N, old]), w = N === 4;
    ok(r.R4 === w && r.on === w && same(r.sky, base) === ![2, 3, 4, 5, 6, 7].includes(N), `vzhled roku ${N}${old ? ' (starší rok, odemčený ' + old + ')' : ''}: ${w ? 'bouře' : N === 3 ? 'svítání' : N === 5 ? 'cesta zpět (K48)' : N === 2 ? 'soumrak (K64)' : N === 6 ? 'perníkový svět (K80)' : N === 7 ? 'hvězdná cesta (K80)' : 'základní'}`, r);
  }
  {
    const r = await page.evaluate(() => { __go(4, 0); const a = __t.rok().R4; __t.n8die(); __t.step(1 / 60); const d = __t.rok().R4; __t.menu(); __t.step(1 / 60); __t.draw(); const b = __t.rok(); return [a && d, b.R4, b.sky]; });
    ok(r[0] && !r[1] && same(r[2], base), 'návrat do menu vrátí základní vzhled');
    const q = await page.evaluate(() => { __go(4, 0); __t.menu(); __t.set('yr', 4); __t.k21do.go(); const r1 = [__t.rok().R4, __t.rok().on]; __t.k21do.set({ k: 4 }); __t.step(1 / 60); __t.draw(); const o = [__t.k21().fly, __t.rok().R4, __t.rok().on, __t.rok().dv('lw')].concat(r1); __t.k21do.round(); __t.step(1 / 60); return o.concat(__t.rok().R4, __t.rok().on); });
    ok(q[0] && q[1] && q[2] && q[3] === 42 && !q[4] && !q[5] && !q[6] && q[7], 'Rudý měsíc (K60): kolo 1 bez bouře, kolo 4 bouře a blesky v lese, kolo 5 základní vzhled a blesky dál', q);
    const z = await page.evaluate(() => { __go(4, 6); __t.setT(119.9); const a = []; __t.set('yr', 5); for (let i = 0; i < 30; i++) { __t.step(1 / 60); __t.draw(); a.push(__t.rok().R4); } return [a.every((x) => x), __go(5, 0).R4]; });
    ok(z[0] && !z[1], 'vzhled se nezmění uprostřed letu, až startem dalšího roku', z);
  }
  { // K42 + K43: roky 2, 3 a 4 za sebou bez menu – každá sada je pokaždé celá stejná, nic nezůstane z předchozí
    const q = await page.evaluate(() => { const st = (N) => { __t.set('yr', N); __t.set('yOld', 0); __t.set('ycU', 7); __t.set('yPick', true); __t.y16do.yStartSet(0); __t.start(); __t.draw(); return [__t.rok().pal, __t.rok3().on, __t.rok().R4]; }; __go(2, 0); return [2, 3, 4, 3, 2, 4, 2, 3].map((N) => [N, ...st(N)]); });
    const P = {}; let good = true; for (const [N, pal, r3, r4] of q) { if (r3 !== (N === 3) || r4 !== (N === 4) || (P[N] && P[N] !== pal)) good = false; P[N] = pal; }
    ok(good && new Set(Object.values(P)).size === 3, 'přepínání roků 2, 3 a 4 mezi sebou: barvy se nesmíchají', q.map((x) => [x[0], x[1].length, x[2], x[3]]));
  }
  // blesky
  const lw = await page.evaluate(() => { const o = {}; for (const N of [2, 3, 4, 5, 6, 7]) { o[N] = []; for (let p = 0; p < 4; p++) { __go(N, 0); for (let k = 0; k < p; k++) { __t.setT(119.99); for (let i = 0; i < 3; i++) __t.step(1 / 60); } __t.setT(60); const d = __t.rok().dv; o[N].push([__t.g().pas, ...['lw', 'ltN', 'ltW', 'lt2', 'lt3'].map((k) => +d(k).toFixed(3))]); } } return o; });
  ok([2, 3, 5, 6, 7].every((N) => lw[N][0][1] === 0 && lw[N][1][1] === 0 && lw[N][2][1] > 0 && lw[N][3][1] > 0 && same(lw[N], lw[2])), 'roky 2, 3, 5, 6, 7: blesky jen nad mraky a na pólu, hodnoty jako v roce 2', lw);
  ok(lw[4].every((q, p) => q[0] === p && q[1] > 0) && same(lw[4][2], lw[2][2]), 'rok 4: blesky ve všech kapitolách, nad mraky beze změny', lw[4]);
  ok([0, 1, 3].every((p) => lw[4][p][1] > 1.8 * lw[4][2][1] && lw[4][p][3] >= lw[4][2][3] && lw[4][p][4] <= lw[4][2][4]), 'rok 4: mimo mraky řidší, ne kratší varování, ne víc dvojitých', lw[4]);
  const cnt = [];
  for (let p = 0; p < 4; p++) {
    const r = await page.evaluate((p) => { __go(4, 2 * p); return __waves(118); }, p); cnt.push(r.W.length);
    ok(r.W.length >= 2 && r.add === 0, `rok 4, kapitola ${p + 1}: vlny blesků přicházejí samy (${r.W.length}), během vlny nepřibude překážka, nejvíc čar ${r.max}`, r);
    if (!p) ok(r.max === 2, 'rok 4, les: blesky se dvěma čarami, ne se třemi (K61)', r.max);
  }
  ok(cnt[2] >= cnt[3] && cnt[2] > Math.max(cnt[0], cnt[1]), 'nejvíc vln je nad mraky', cnt);
  const r3 = await page.evaluate(() => [0, 1].map((p) => { __go(3, 2 * p); return __waves(118).W.length; }));
  ok(r3[0] === 0 && r3[1] === 0, 'rok 3: v lese a ve městě žádná vlna', r3);
  // zvuk: jedno tiché zahřmění na vlnu, úder a hrom s každým bleskem (rok 4 v lese, rok 2 nad mraky, Rudý měsíc nad mraky)
  await page.mouse.click(5, 5); await page.waitForTimeout(300);
  const zv = await page.evaluate(() => {
    for (const k of ['zap', 'thunder', 'far']) __fx.SFX.rec.sel[k] = ''; const S = __fx.SFX._snd, L = []; // počítají se tónové zvuky, nahrávky (K64 výchozí) vypnout
    for (const n of ['zap', 'thunder']) S[n] = (c, d, t, a) => L.push(n + (a || ''));
    let ms = 1e6; performance.now = () => ms; const O = [];
    const KDE = {};
    for (const k of ['r4', 'r2', 'rm', 'rm1']) {
      // K87: v Rudém měsíci jsou od K82 blesky až od 240 s letu = kolo 3, kapitoly Nad mraky a Pól (jedna vlna na kapitolu, 4–6,5 s po začátku).
      // 'rm' = doletí se (skoky na konec 30s kapitol) na začátek Nad mraky v kole 3 a letí se 75 s přes Mraky i Pól; 'rm1' = Nad mraky v kole 1: tam blesky být nesmí.
      const rm = k === 'rm' || k === 'rm1';
      if (rm) { __t.menu(); __t.k21do.go(); const pe = __t.k21().pe; for (let p = 0; p < (k === 'rm' ? 10 : 2); p++) { __t.setT(pe - 0.01); for (let i = 0; i < 3; i++) __t.step(1 / 60); } KDE[k] = [__t.k21().k, __t.k21().pas, pe]; } else { __go(k === 'r4' ? 4 : 2, k === 'r4' ? 0 : 4); }
      L.length = 0; ms += 5000; let w = 0, b = 0, ph = 0, s = 0;
      for (let i = 0; i < 60 * (k === 'rm' ? 75 : k === 'rm1' ? 28 : 34); i++) { const G = __t.g(); __t.hold(G.y > 250); __t.step(1 / 60); ms += 1000 / 60; const Q = __k6.g().LT, u = Q.cur && Q.cur.w <= 0; if (Q.ph && !ph) w++; if (u && !s) b++; ph = Q.ph; s = u; }
      O.push([k, w, b, L.filter((x) => x === 'thunder0.3').length, L.filter((x) => x === 'zap').length, L.filter((x) => x === 'thunder').length].concat(rm ? [KDE[k].concat([__t.k21().k, __t.k21().pas])] : []));
    }
    return O;
  });
  const zr = zv.find((q) => q[0] === 'rm'), z1 = zv.find((q) => q[0] === 'rm1');
  ok(zv.filter((q) => q[0] !== 'rm1').every((q) => q[1] > 0 && q[2] > 1 && q[3] === q[1] && q[4] === q[2] && q[5] === q[2]) && zr[6].join() === '3,2,30,3,3' && zr[1] === 2 && zr[2] >= 6, 'zvuk blesku a hromu: rok 4 les, rok 2 nad mraky a Rudý měsíc v kole 3 (Nad mraky i Pól, v každé kapitole jedna vlna)', zv);
  ok(z1[6].slice(0, 2).join() === '1,2' && z1.slice(1, 6).every((x) => x === 0), 'Rudý měsíc, kolo 1 Nad mraky (60–90 s letu): žádné blesky ani jejich zvuk (K82: až od 240 s)', z1);
  // celý rok 4 najednou až domů, s kreslením; pak v úsporném režimu les a pól
  const c = await page.evaluate(() => { __go(4, 0); let i = 0, w = 0, ph = 0, look = true; for (; i < 60 * 800; i++) { const G = __t.g(); if (G.st !== 'play') break; __t.hold(G.y + G.vy * 0.13 > 250 + 90 * Math.sin(i / 60)); __t.step(1 / 60); if (i % 5 === 0) { __t.draw(); __t.post(); } const q = __k6.g().LT.ph; if (q && !ph) w++; ph = q; look = look && __t.rok().R4; } const s0 = __t.g().st; for (let k = 0; k < 900; k++) { __t.step(1 / 60); if (k % 5 === 0) { __t.draw(); __t.post(); } } return [s0, __t.g().st, Math.round(i / 60), w, look]; });
  ok(c[0] === 'home' && c[4], `celý rok 4 bez zastavení až domů (${c[2]} s, ${c[3]} vln)`, c);
  const lo = await page.evaluate(() => { __fx.setLowFx(true); const o = [0, 6].map((h) => { __go(4, h); for (let i = 0; i < 1800; i++) { const G = __t.g(); __t.hold(G.y > 250); __t.step(1 / 60); if (i % 10 === 0) __t.draw(); } return __t.g().st + __t.rok().R4; }); __fx.setLowFx(false); return o; });
  ok(lo.every((x) => x === 'playtrue'), 'úsporný režim: les a pól v roce 4', lo);
  ok(!errs.length, 'bez chyb na stránce', errs.slice(0, 4));
  console.log(bad ? `\n${bad} CHYB z ${n}` : `\nVše v pořádku (${n})`);
  await browser.close(); process.exit(bad ? 1 : 0);
})();
