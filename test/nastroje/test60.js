// K82: kapitola Rudého měsíce má 30 s (dřív 120), časy v téhle sadě jsou podle toho; blesky jsou až od 240 s letu (kolo 3).
// K60: Rudý měsíc – vzhled podle kola, plynulý přechod mezi koly, míchání překážek od kola 3, blesky všude od kola 4. node test60.js
const { open } = require('./h.js');
let bad = 0, n = 0;
const ok = (t, c, x) => { n++; if (!c) bad++; console.log((c ? 'OK    ' : 'CHYBA ') + t + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 700))); };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  await page.evaluate(() => {
    const T = __t; let s = 5; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    window.requestAnimationFrame = () => 0; window.__god = window.__frz = true;
    const fly = () => { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 260 + 90 * Math.sin(G.t)); T.step(1 / 60); };
    // celé kolo k od lesa: co se objevilo po kapitolách (cizí překážky, vlny blesků), vzhled; pak přechod do kola k + 1 snímek po snímku
    window.go = () => { T.menu(); T.sec(12); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('yPick', false); T.k21do.go(); T.pause(false); T.draw(); };
    window.round = (kk) => { const seen = new WeakSet(), r = { n: [0, 0, 0, 0], fz: [0, 0, 0, 0], w: [0, 0, 0, 0], yr: {}, v: [], sky: 0, ab: 0, looks: [], hard: 0, k: T.k21().k };
      let ph = 0, l0 = null, a0 = null; if (window.__wc != null) { r.w[window.__wc]++; window.__wc = null; }
      for (let i = 0; i < 60 * 800; i++) { fly(); const G = T.g(), K = T.k32(), c = T.k21(); if (G.st !== 'play') { r.st = G.st; break; }
        const pr = c.k > r.k || (G.pas === 3 && G.t > 20); if (pr || i % 60 === 0) { T.draw(); T.post(); }
        const h = (x) => (K.on ? Math.floor((x > K.m ? K.z1 : K.z0) / 3) : G.pas);
        if (c.k === r.k) { for (const o of G.obs) if (!seen.has(o)) { seen.add(o); if (o.mg && !o.low) continue; const q = h(o.x); r.n[q]++; if (o.mg ? q !== 3 : o.pz != null && o.pz !== q) r.fz[q]++; }
          for (const o of __k6.g().lcs) if (!seen.has(o)) { seen.add(o); const q = h(o.x); r.n[q]++; if (q === 0) r.fz[q]++; }
          if (G.pas < 3 || G.t < 20) r.yr[T.rok3().z.join('')] = 1; }
        // K82: kapitola má jednu vlnu (4–6,5 s po začátku) a za vlny čas stojí: vlna v lese dalšího kola začne ještě v doběhu tohoto volání, připíše se příštímu
        { const q = __k6.g().LT.ph; if (q && !ph) { if (c.k === r.k) r.w[G.pas]++; else window.__wc = G.pas; } ph = q; }
        if (pr) { const R = T.rok3(); if (l0) { r.sky = Math.max(r.sky, ...[0, 1].flatMap((a) => [0, 1, 2].map((b) => Math.abs(K.sky[a][b] - l0[a][b])))); r.ab = Math.max(r.ab, Math.abs(R.a - a0[0]), Math.abs(R.b - a0[1])); } l0 = K.sky.map((x) => x.slice()); a0 = [R.a, R.b];
          const s = R.z.join('') + R.yr; if (r.looks[r.looks.length - 1] !== s) r.looks.push(s); }
        if (c.k > r.k && G.t > 5) break; }
      r.k2 = T.k21().k; r.end = T.rok3().z.join('') + T.rok3().yr; return r; };
  });
  const look = { 1: 0, 2: 0, 3: 3, 4: 4, 5: 5 }, MIX = { n: [0, 0, 0, 0], fz: [0, 0, 0, 0] };
  await page.evaluate(() => go());
  for (const k of [1, 2, 3, 4, 5]) {
    const r = await page.evaluate((k) => { if (k === 1) { __t.setT(20); __t.k21do.set({ k: 1 }); } return round(); }, k);
    const L = String(look[k]), M = String(look[k + 1] || 0), P = r.fz.reduce((a, b) => a + b, 0) / Math.max(1, r.n.reduce((a, b) => a + b, 0));
    console.log(`kolo ${k}:`, JSON.stringify(r));
    ok(`kolo ${k}: vzhled ${L === '0' ? 'noční' : ["", "", "", "svítání", "bouře", "cesta zpět"][k]} po celé kolo`, r.k === k && Object.keys(r.yr).join() === L.repeat(12), r.yr);
    // K87: od K82 má kolo jen asi 55 překážek (13 na kapitolu), takže podíl cizích (kolem 26 %) v jednom kole kolísá mezi 14 a 41 % a jedna kapitola
    // občas vyjde bez cizí. Původní meze pro jedno kolo (všechny kapitoly, 18–40 %) padaly náhodně asi v polovině běhů (i na stavu před K87).
    // Pravidlo se proto hlídá na součtu kol 3–5 (každá kapitola má cizí překážky, dohromady 16–40 %) a kolo samo má volnější meze.
    if (k >= 3) { MIX.n = MIX.n.map((x, i) => x + r.n[i]); MIX.fz = MIX.fz.map((x, i) => x + r.fz[i]); }
    ok(`kolo ${k}: ${k < 3 ? 'žádné cizí překážky' : 'cizí překážky aspoň ve třech kapitolách ze čtyř, v kole 10–45 %'}`, k < 3 ? P === 0 : r.fz.filter((x) => x > 0).length >= 3 && P > 0.1 && P < 0.45, [r.fz, r.n]);
    ok(`kolo ${k}: blesky ${k < 3 ? 'žádné (K82: až od 240 s letu)' : k < 4 ? 'jen nad mraky a na pólu' : 've všech kapitolách'}`, k < 3 ? r.w.join('') === '0000' : (k < 4 ? r.w[0] + r.w[1] === 0 : r.w[0] > 0 && r.w[1] > 0) && r.w[2] > 0 && r.w[3] > 0, r.w);
    ok(`přechod do kola ${k + 1}: nebe i podíl vzhledu plynule (nejvýš 4 z 255 a 0,02 za snímek), konec celý ve vzhledu dalšího kola`, r.k2 === k + 1 && r.sky <= 4 && r.ab <= 0.02 && r.end === M.repeat(13), [r.sky, r.ab, r.end]);
    if (L !== M) ok(`přechod do kola ${k + 1}: nejdřív les, pak zbytek`, r.looks[0] === L.repeat(13) && r.looks[1] === M.repeat(3) + L.repeat(10), r.looks);
  }
  { const P = MIX.fz.reduce((a, b) => a + b, 0) / Math.max(1, MIX.n.reduce((a, b) => a + b, 0));
    ok('kola 3–5 dohromady: cizí překážky ve všech čtyřech kapitolách, celkem 16–40 %', MIX.fz.every((x) => x >= 3) && P > 0.16 && P < 0.4, [MIX.fz, MIX.n, +P.toFixed(3)]); }
  // K82: rozestupy a rychlost jdou jen podle času letu (dřív: kolo N = hustota + 4 % a rychlost × 1,035 za kolo); stejný čas = stejné hodnoty v každé kapitole
  const d = await page.evaluate(() => { const T = __t, D = T.k21do, o = []; for (const k of [2, 3, 4, 5]) for (let p = 0; p < 4; p++) { go(); T.k21do.set({ k }); for (let q = 0; q < p; q++) { T.setT(29.99); for (let i = 0; i < 3; i++) T.step(1 / 60); } T.setT(15); const TT = ((k - 1) * 4 + p) * 30 + 15; o.push(Math.abs(T.rok().dv('gT') - D.g(TT)), Math.abs(T.k21().v - D.v(TT)), T.k21().v > 880 ? 1 : 0); } return Math.max(...o); });
  ok('rozestupy a rychlost kol 2–5 podle času letu (K82)', d < 1e-6, d);
  // pád v kole 3 a uprostřed přechodu, další pokus a menu = noc; klasický rok 3 má dál slunce
  const z = await page.evaluate(() => { const T = __t, z = () => T.rok3().z.join('') + T.rok3().yr, o = []; go(); T.k21do.set({ k: 2 }); for (let p = 0; p < 3; p++) { T.setT(29.99); for (let i = 0; i < 3; i++) T.step(1 / 60); } T.setT(22); for (let i = 0; i < 60 * 8; i++) { T.step(1 / 60); if (i % 6 === 0) T.draw(); } o.push([T.k32().on, z()]); T.n8die(); for (let i = 0; i < 30; i++) { T.step(1 / 60); T.draw(); } T.k21do.go(); T.draw(); o.push([T.k21().k, z(), T.rok3().a]); T.menu(); T.step(1 / 60); T.draw(); o.push([T.k21().fly, z()]); return o; });
  ok('pád uprostřed přechodu do kola 3 → další pokus i menu mají noční vzhled', z[0][0] && z[0][1] === '3330000000000' && z[1][0] === 1 && z[1][1] === '0'.repeat(13) && z[1][2] === 0 && z[2][1] === '0'.repeat(13), z);
  const lo = await page.evaluate(() => { __fx.setLowFx(true); go(); const o = []; for (const k of [2, 3, 4]) { __t.k21do.set({ k }); for (let p = 0; p < 3; p++) { __t.setT(29.99); for (let i = 0; i < 3; i++) __t.step(1 / 60); } __t.setT(20); for (let i = 0; i < 60 * 150 && !(__t.k21().k > k && __t.g().t > 8); i++) { /* K87: 150 s místo 60 – za vln blesků (kolo 4: Pól i Les) čas kola stojí a 60 s občas nestačilo */ __t.hold(__t.g().y > 250); __t.step(1 / 60); if (i % 6 === 0) { __t.draw(); __t.post(); } } o.push(__t.k21().k + ':' + __t.rok3().yr); } __fx.setLowFx(false); return o.join(); });
  ok('úsporný režim: přechody do kol 3, 4 a 5', lo === '3:3,4:4,5:5', lo);
  ok('bez chyb na stránce', !errs.length, errs.slice(0, 4));
  console.log(bad ? `\n${bad} CHYB z ${n}` : `\nVše v pořádku (${n})`);
  await browser.close(); process.exit(bad ? 1 : 0);
})();
