// K42: rok 3 „Svítání“ – paleta jen v roce 3, míchání překážek jen v roce 3, celý rok bez chyb. node test42.js
const { open } = require('./h.js');
let bad = 0;
const ok = (t, c, x) => { if (!c) bad++; console.log((c ? 'OK ' : 'FAIL ') + t + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 500))); };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  await page.evaluate(() => {
    window.__frz = true; window.__god = true;
    window.go = (yr, h, o) => { const T = __t; o = o || {}; T.menu(); T.step(1 / 60); T.sec(yr >= 2 ? 12 : 0); T.set('k21on', false); T.set('yr', o.max || Math.max(2, yr)); T.set('yOld', o.max ? yr : 0); T.set('ycU', 7); T.set('tut', 3); T.set('norev', 1); T.set('yPick', yr >= 2);
      if (yr < 0) { T.set('yr', 3); T.set('k21on', true); T.k21do.go(); } else { if (yr >= 2) T.y16do.yStartSet(h || 0); T.start(); } T.pause(false); return T.rok3(); };
    // let: počet skupin, cizích překážek (vzhled jiné kapitoly, řetěz v lese, ledová brána mimo pól), druhy
    window.fly = (sec) => { const T = __t, seen = new WeakSet(), r = { n: 0, fz: 0, kinds: {}, pal: {}, sky: 0, ln: 0, err: '' }; let l0 = null;
      for (let i = 0; i < sec * 60 && T.g().st === 'play'; i++) { let G = T.g(); T.hold(G.y + G.vy * 0.13 > 260 + 120 * Math.sin(i / 60)); T.step(1 / 60); if (i % 20 === 0) T.draw(); G = T.g(); if (G.st !== 'play') break;
        r.pal[T.rok3().yr] = 1; const k = T.k32();
        if (l0) r.sky = Math.max(r.sky, ...[0, 1].map((a) => Math.max(...[0, 1, 2].map((b) => Math.abs(k.sky[a][b] - l0[a][b]))))); l0 = k.sky.map((c) => c.slice());
        const home = (x) => (k.on ? Math.floor((x > k.m ? k.z1 : k.z0) / 3) : G.pas);
        for (const o of G.obs) if (!seen.has(o)) { seen.add(o); if (o.mg && !o.low) continue; r.n++; const h = home(o.x); if (o.mg ? h !== 3 : o.pz != null && o.pz !== h) { r.fz++; const q = h + (o.mg ? 'mg' : o.k + o.pz); r.kinds[q] = (r.kinds[q] || 0) + 1; } }
        for (const c of window.__k6.g().lcs) if (!seen.has(c)) { seen.add(c); r.n++; if (home(c.x) === 0) { r.fz++; r.kinds['0lc'] = (r.kinds['0lc'] || 0) + 1; } } }
      r.pas = T.g().pas; r.st = T.g().st; return r; };
  });
  const N = (await page.evaluate(() => { go(1, 0); return { yr: __t.rok3().yr, sky: __t.rok3().sky.join() }; }));
  ok('rok 1: noční paleta', N.yr === 0, N);
  const N2 = await page.evaluate(() => { go(2, 0); return [__t.rok3().yr, __t.rok3().sky.join()]; }); ok('rok 2: soumrak (K64)', N2[0] === 2 && N2[1] !== N.sky, N2);
  for (const [n, a] of [['rok 1', [1, 0]], ['Rudý měsíc (hráč v roce 3)', [-1, 0]]]) { const p = await page.evaluate((a) => { const r = go(...a); return r.yr; }, a); ok(n + ': noční paleta', p === 0, p); }
  // K80: rok 6 a 7 mají vlastní vzhled; kola 6+ Rudého měsíce zůstávají noční. K92: rok 8 a další se neletí (hráč je dohraný a letí rok 7)
  for (const [yr, lk] of [[6, 6], [7, 7], [8, 7], [9, 7], [13, 7], [14, 7]]) { const p = await page.evaluate((yr) => go(yr, 0).yr, yr); ok('rok ' + yr + ': vzhled ' + lk + ' (K80, K92)', p === lk, p); }
  { const k = await page.evaluate(() => [1, 2, 3, 4, 5, 6, 7, 8, 12].map(__t.rok().kol)); ok('Rudý měsíc: vzhled kol 1–8 a 12 = 0,0,3,4,5,0,0,0,0 (K80 beze změny)', k.join() === '0,0,3,4,5,0,0,0,0', k); }
  const P = await page.evaluate(() => { const r = go(3, 0), a = [r.yr, r.sky.join(), r.aur]; __t.pause(true); const mb = document.getElementById("pzM"); if (mb) mb.click(); __t.step(1 / 60); const m = [__t.rok3().yr, __t.rok3().sky.join()]; const o = go(3, 2, { max: 5 }).yr, z = go(2, 0); return { a, m, o, z: [z.yr, z.sky.join()], au: z.aur }; });
  ok('rok 3: svítání, polární záře vypnutá', P.a[0] === 3 && P.a[1] !== N.sky && P.a[2] === 0, P);
  ok('menu po roce 3 je noční', P.m[0] === 0 && P.m[1] === N.sky, P);
  ok('starší rok 3 z mapy: svítání', P.o === 3, P);
  ok('rok 2 po roce 3: soumrak beze zbytku svítání', P.z[0] === 2 && P.z[1] === N2[1], P);
  // celý rok 3 v jednom letu
  const Y = await page.evaluate(() => { go(3, 0); return fly(800); });
  console.log('rok 3:', JSON.stringify(Y));
  ok('rok 3: let až domů', Y.st !== 'play' && Y.pas === 3, Y);
  ok('rok 3: paleta se za letu nepřepne', Object.keys(Y.pal).join() === '3', Y.pal);
  ok('rok 3: barvy nebe plynule (nejvýš 8 z 255 za snímek)', Y.sky <= 8, Y.sky);
  ok('rok 3: podíl cizích překážek 18–40 %', Y.fz / Y.n > 0.18 && Y.fz / Y.n < 0.4, [Y.fz, Y.n]);
  for (let h = 0; h < 4; h++) ok('rok 3: cizí překážky v kapitole ' + (h + 1), Object.keys(Y.kinds).some((k) => +k[0] === h), Y.kinds);
  for (const [n, a] of [['rok 2', [2, 0]], ['rok 4', [4, 0]], ['Rudý měsíc', [-1, 0]]]) { const r = await page.evaluate((a) => { go(...a); return fly(150); }, a); ok(n + (n[0] === 'R' ? ' (kolo 1)' : '') + ': žádné cizí překážky', r.fz === 0 && r.n > 30 && Object.keys(r.pal).join() === (n === 'rok 4' ? '4' : n === 'rok 2' ? '2' : '0'), r); }
  // příčina pádu a úlomky podle vzhledu překážky
  ok('bez chyb na stránce', !errs.length, errs);
  await browser.close(); console.log(bad ? bad + ' CHYB' : 'vše v pořádku'); process.exit(bad ? 1 : 0);
})();
