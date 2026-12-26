// K61: vlna blesků = událost: postup stojí, nic nepřilétá, aspoň 2 (příběh) / 3 blesky, každý se dvěma až třemi čarami daleko od sebe
// a vždycky s průletným místem; značky horního blesku nejsou pod počty dárků ani pod pauzou. node test61.js
const { open } = require('./h.js');
let bad = 0, n = 0;
const ok = (t, c, x) => { n++; if (!c) bad++; console.log((c ? 'OK    ' : 'CHYBA ') + t + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 600))); };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  await page.evaluate(() => {
    const T = __t; let s = 31; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    window.requestAnimationFrame = () => 0; window.__god = window.__frz = true;
    // k = 0 příběh (sec), 1 Rudý měsíc (sec = kolik 30s kapitol se od startu přeskočí: 10 = kolo 3 Nad mraky), jinak rok k od půlky sec; letí se do konce kapitoly (úseku)
    // K87: v Rudém měsíci jsou od K82 blesky až od 240 s letu (kolo 3: Nad mraky a Pól; od kola 4 všude), jedna vlna na kapitolu. Dřív se tu zkoušelo kolo 1 Nad mraky, kde už nejsou.
    window.go = (k, sec) => { T.menu(); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('k21on', false); T.sec(12, k ? 12 : sec);
      if (!k) { T.set('yPick', false); T.sec(sec); T.start(); } else if (k === 1) { T.k21do.go(); const pe = T.k21().pe; for (let p = 0; p < sec; p++) { T.setT(pe - 0.01); for (let i = 0; i < 3; i++) T.step(1 / 60); } window.__rmk = [T.k21().k, T.k21().pas, pe]; } else { T.set('yr', k); T.set('yOld', 0); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet(sec); T.start(); }
      T.pause(false); T.draw(); };
    window.waves = (max, py) => { const r = { w: [], ys: [], mv: [], frz: 0, adv: 0, sc: 0, news: 0, real: 0, prep: [], jump: 0 }, p0 = T.g().pas; let ph = 0, last = null, cnt = 0, tp = 0, seen = new WeakSet(), f0 = false, s0 = 0, t0 = 0, tw = T.g().t;
      for (let i = 0; i < 60 * 420; i++) { let G = T.g(); if (G.st !== 'play' || G.pas !== p0 || G.t > max) break;
        const K = __k6.g().LT, was = K.frz, tb = G.t, sb = T.state().score;
        T.hold(G.y + G.vy * 0.13 > (py ? py(i) : 256 + 190 * Math.sin(i / 47))); const yb = G.y; T.step(1 / 60); if (i % 20 === 0) T.draw(); G = T.g(); r.real++;
        const Q = __k6.g().LT, all = G.obs.concat(G.balls, G.prs, G.pus, __k6.g().lcs);
        if (was && Q.frz) { r.frz++; r.adv = Math.max(r.adv, G.t - tb); r.sc = Math.max(r.sc, T.state().score - sb); if (Q.ph === 2) for (const o of all) if (!seen.has(o)) r.news++; }
        for (const o of all) seen.add(o);
        if (Q.ph && !ph) { tp = G.t; cnt = 0; } if (Q.cur && Q.cur !== last) { last = Q.cur; cnt++; r.ys.push(Q.cur.ys.slice()); r.mv.push([yb, Q.cur.w0]); }
        if (!Q.ph && ph) { r.w.push(cnt); r.prep.push(+(G.t - tp).toFixed(2)); } ph = Q.ph; }
      r.t = T.g().t - tw; return r; };
  });
  const lim = await page.evaluate(() => { const q = __t.k15(); return Object.assign({ free: q.K15L.free, Y0: q.K15L.Y0, Y1: q.K15L.Y1 }, q.lim); });
  for (const [nm, k, sec, min, max, kde] of [['příběh 3.2', 0, 7, 2, 79.9], ['příběh 3.3', 0, 8, 3, 119], ['příběh 4.2', 0, 10, 2, 79.9], ['rok 2 Nad mraky', 2, 4, 3, 119], ['rok 4 Les', 4, 0, 3, 119], ['rok 4 Pól', 4, 6, 3, 119], ['Rudý měsíc, kolo 3 Nad mraky', 1, 10, 3, 29.5, '3,2,30'], ['Rudý měsíc, kolo 3 Pól', 1, 11, 3, 29.5, '3,3,30'], ['Rudý měsíc, kolo 4 Les', 1, 12, 3, 29.5, '4,0,30']]) {
    const r = await page.evaluate(([k, sec, max]) => { go(k, sec); const kde = k === 1 ? window.__rmk.join() : '', sc0 = __t.state().score, r = waves(max); r.kde = kde; r.dsc = __t.state().score - sc0; return r; }, [k, sec, max]);
    if (kde) ok(`${nm}: zkouší se opravdu tohle místo (kolo, kapitola, délka kapitoly) a právě jedna vlna na kapitolu; mimo vlnu skóre roste`, r.kde === kde && r.w.length === 1 && r.dsc > 1000 && r.t > 20, [r.kde, r.w, r.dsc, r.t]);
    const gap = r.ys.map((y) => { const f = []; let a = lim.Y0; for (const q of y) { if (q - lim.thr > a) f.push(q - lim.thr - a); a = q + lim.thr; } if (lim.Y1 > a) f.push(lim.Y1 - a); return Math.max(...f); });
    const near = r.ys.map((y) => Math.min(...y.slice(1).map((q, i) => q - y[i]))), hit = r.ys.filter((y, i) => y.some((q) => Math.abs(q - Math.max(lim.lo, Math.min(lim.hi, r.mv[i][0]))) < lim.thr)).length;
    console.log(nm, JSON.stringify({ vln: r.w, blesku: r.ys.length, stoji: +(r.frz / 60).toFixed(1), postup: +r.t.toFixed(1), prep: r.prep }));
    ok(`${nm}: vlny přicházejí a každá má aspoň ${min} blesky`, r.w.length >= 1 && r.w.every((x) => x >= min), r.w);
    ok(`${nm}: blesk má 2–3 čáry aspoň ${lim.free + 2 * lim.thr} px od sebe a zbývá průletné místo aspoň ${lim.free} px`, r.ys.every((y) => y.length === 2 || y.length === 3) && near.every((x) => x >= lim.free + 2 * lim.thr - 0.1) && gap.every((x) => x >= lim.free - 0.1), [near, gap]);
    ok(`${nm}: blesk míří na hráče (aspoň 9 z 10), varování aspoň 1,2 s`, hit >= Math.min(0.9 * r.ys.length, r.ys.length - 1) && r.ys.length >= min && r.mv.every((x) => x[1] >= 1.2), [hit, r.ys.length]); // K87: úsek má jen 3–4 blesky a pravidlo je „9 z 10“, takže jeden vedle nesmí kontrolu shodit (příběh 3.2 padal náhodně při 3 ze 4)
    ok(`${nm}: ve vlně stojí čas kapitoly i skóre a nic nepřilétá`, r.frz > 60 && r.adv === 0 && r.sc === 0 && r.news === 0, [r.frz, r.adv, r.sc, r.news]);
    ok(`${nm}: než postup zastaví, uběhnou z vlny nejvýš 3 s`, r.prep.every((x) => x <= 3), r.prep);
  }
  // střídání: kam nejblíž uhnout, když hráč čeká uprostřed
  const d = await page.evaluate(() => { go(2, 4); let a = 0, n = 0, l = 0; for (let i = 0; i < 400; i++) { __t.k15do.lay(2, 256); const q = __k6.g().LT.dir; if (l && q !== l) a++; l = q; n++; } return a / n; });
  ok('volné místo se střídá nad a pod hráčem (aspoň 80 %)', d >= 0.8, d);
  // rekord vzdálenosti se ve vlně neposouvá: dva lety do stejného místa, s vlnou a bez ní
  const b = await page.evaluate(() => { const o = []; for (const w of [0, 1]) { go(0, 7); const LT = __k6.g().LT; LT.next = w ? 0 : 1e9; const d0 = __t.dist ? 0 : 0; let i = 0; for (; i < 60 * 60 && __t.g().t < 58; i++) { const G = __t.g(); __t.hold(G.y > 256); __t.step(1 / 60); if (LT.ph === 0 && G.t > 45) LT.next = 1e9; } o.push([__t.nv().dw > 100, +__t.g().t.toFixed(1), i]); } return o; });
  ok('ulétnutá dráha ve vlně se nepočítá do rekordu', !b[0][0] && b[1][0] && b[1][2] > b[0][2] + 120, b);
  // pád ve vlně, další let a menu: postup zase běží
  const p = await page.evaluate(() => { go(2, 4); __k6.wave(); const LT = __k6.g().LT; for (let i = 0; i < 60 * 40 && LT.ph !== 2; i++) { __t.hold(__t.g().y > 256); __t.step(1 / 60); } const a = LT.frz; __t.n8die(); __t.step(1 / 60); go(2, 4); const t0 = __t.g().t; for (let i = 0; i < 60; i++) __t.step(1 / 60); return [a, LT.frz, +(__t.g().t - t0).toFixed(2)]; });
  ok('pád ve vlně: další let má postup od začátku', p[0] && !p[1] && p[2] === 1, p);
  ok('bez chyb na stránce', !errs.length, errs.slice(0, 3));
  console.log(bad ? `\n${bad} CHYB z ${n}` : `\nVše v pořádku (${n})`);
  await browser.close(); process.exit(bad ? 1 : 0);
})();
