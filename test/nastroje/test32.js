// K32: plynulý přechod mezi kapitolami bez brány (roky 2+ a Rudý měsíc). node test32.js
// Hlídá: hranice krajiny přesně na hranici kapitoly, klid bez překážek asi 2 s, předkreslené vrstvy, žádný skok barev ani
// obrazu (začátek, hranice, konec přechodu; nebe a země snímek po snímku), pauzu, pád, druhou šanci, restart, menu, saně,
// start z půlky kapitoly, barvu úlomků a vzhled podle území, úsporný režim, nic na stránce nepadá (rok 2, 3, Rudý měsíc).
const { open } = require('./h.js');
const NM = ['Les', 'Velkoměsto', 'Nad mraky', 'Pól'];
let bad = 0;
const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
const boot = async (low) => {
  const o = await open({ width: 960, height: 540 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': !!low } });
  await o.page.evaluate(() => {
    const T = __t; window.__frz = true; T.sec(12); T.set('tut', 3);
    window.__seed = (s) => { Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
    // m = rok (2, 3 …) nebo 'rm'; p = kapitola před hranicí; tt = čas, od kterého se letí doopravdy
    // K82: kapitola Rudého měsíce má 30 s, časy sady jsou psané pro 120 s → v Rudém měsíci se posouvají o __d() = 90 s
    window.__d = () => (T.k21().fly ? 120 - T.k21().pe : 0);
    window.__go = (m, p, tt, sd, o) => {
      __seed(sd || 5); window.__god = true; const dn = Date.now; Date.now = () => 1700000000000 + (sd || 5); // hra bere semínko překážek z času
      T.menu(); T.set('norev', 1); T.set('upl', {});
      if (m === 'rm') { T.set('yr', 1); T.set('yPick', false); T.k21do.go(); }
      else { T.set('yr', m); T.set('yOld', 0); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet((o && o.h) || 0); T.start(); }
      Date.now = dn; T.pause(false);
      for (let k = (o && o.h) >> 1 || 0; k < p; k++) { T.setT(119.9 - __d()); for (let i = 0; i < 300; i++) T.step(1 / 60); }
      T.setT(tt - __d()); T.k5set({ obs: [], prs: [], nextObs: 0 });
    };
    window.__fly = () => { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 250); T.step(1 / 60); };
    // čas vůči hranici za kapitolou p
    window.__rt = (p) => { const G = T.g(); return G.pas === p ? G.t - 120 + __d() : G.t; };
  });
  return o;
};
(async () => {
  const E = [];
  const { browser, page, errs } = await boot(0);
  const ev = (f, a) => page.evaluate(f, a);
  const CASES = [[2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2], ['rm', 0], ['rm', 2], ['rm', 3]];
  const cn = ([m, p]) => (m === 'rm' ? 'Rudý měsíc' : 'rok ' + m) + ' ' + NM[p] + ' → ' + NM[(p + 1) % 4];
  // 1) hranice krajiny a klid bez překážek
  for (const c of CASES) {
    const r = await ev(([m, p]) => {
      const T = __t, out = [], mm = [];
      let balls = 0, wrong = 0;
      for (let s = 1; s <= 12; s++) {
        __go(m, p, 108, s * 97); T.k5set({ nextPU: 1e9 }); // bez bonusů: saně by překážky rozbily
        let a = -9, b = 9, done = 0;
        for (let i = 0; i < 60 * 40 && !(done && __rt(p) > 6); i++) { // K61: ve vlně blesků čas kapitoly stojí
          T.k15().K15.rv = 1; T.k15do.inv(9); T.k13do.set({ sledT: 0 }); // proletí překážkami a nerozbije je (jako po druhé šanci)
          __fly(); const G = T.g(), K = T.k32(), t = __rt(p), v = K.v;
          if (!done && G.pas !== p) { done = 1; mm.push(Math.abs(K.m - (G.PX - v * G.t))); }
          for (const o of G.obs.concat(K.lcs)) { if (o.gone) continue;
            const hx = 24 + (o.spin ? o.len / 2 : Math.abs(Math.cos(o.a)) * o.len / 2); // 24 = zásah
            if (o.x - hx <= G.PX && o.x + hx >= G.PX) { if (t <= 0) a = Math.max(a, t); else b = Math.min(b, t); }
            if (K.on && (o.mg || o.k === 'lc') && !o._z) { o._z = 1; const side = o.x > K.m ? K.z1 : K.z0; if (o.x > K.m - 0.5 * v && o.x < K.m + 0.4 * v) wrong++; if ((side / 3 | 0) !== G.pas) wrong++; } }
          if (T.k15().LT.ph) { if (t <= 0) a = Math.max(a, t); else b = Math.min(b, t); } // bouřka je taky hrozba
          for (const o of G.balls) if (o.fired && Math.abs(o.x - G.PX) < 40 && t > -0.9 && t < 0.9) balls++;
        }
        out.push([+a.toFixed(2), +b.toFixed(2), s]);
      }
      const g = out.map(([a, b]) => b - a);
      return { min: +Math.min(...g).toFixed(2), max: +Math.max(...g).toFixed(2), avg: +(g.reduce((x, y) => x + y) / g.length).toFixed(2), a: Math.max(...out.map((q) => q[0])), b: Math.min(...out.map((q) => q[1])), m: +Math.max(...mm).toFixed(2), balls, wrong, dl: out.filter((q) => q[1] - q[0] > 4) };
    }, c);
    ok('1 ' + cn(c) + ': krajina se láme přesně na hranici, klid 1,85–3,8 s (průměr do 3,4; K78 řidší trať), hranice uvnitř, žádná koule', r.m < 1 && r.min >= 1.85 && r.max <= (c[0] === 'rm' ? 4.8 : 3.8) && r.avg <= (c[0] === 'rm' ? 4.6 : 3.4) /* K88: v Rudém měsíci jsou rozestupy v sekundách (2,4–2,9 s), klid = 0,8 s + nejvýš jeden rozestup před hranicí + 1,3 s za ní; sada startuje vždy ve stejné fázi, proto vychází těsně pod horní mezí */ && r.a <= -0.5 && r.b >= 0.2 && !r.balls && !r.wrong, r);
  }
  // 2) předkreslení a žádný skok
  for (const c of CASES.slice(0, 3).concat([['rm', 3]])) {
    const r = await ev(([m, p]) => {
      const T = __t, cv = document.getElementById('c'), x = cv.getContext('2d', { willReadFrequently: true }), S = cv.width / 960;
      __go(m, p, 110, 41);
      let big = 0; const ce = document.createElement; const mk = [];
      document.createElement = function (t) { const e = ce.apply(this, arguments); if (String(t).toLowerCase() === 'canvas') mk.push(e); return e; };
      const med = (a) => a.sort((p, q) => p - q)[a.length >> 1];
      const avg = (a) => a.reduce((p, q) => p + q, 0) / a.length;
      const row = (y, mean) => { const d = x.getImageData(0, Math.round(y * S), cv.width, 1).data, r = [[], [], []]; for (let i = 0; i < d.length; i += 16) for (let k = 0; k < 3; k++) r[k].push(d[i + k]); return r.map(mean ? avg : med); };
      const shot = () => x.getImageData(0, 0, cv.width, cv.height).data;
      // podíl změněných bodů mezi dvěma snímky, bez horního pruhu s ukazateli, bez okolí Santy a bez pruhu s názvem
      const diff = (a, b) => { let n = 0, q = 0; for (let y = Math.round(75 * S); y < 480 * S; y += 3) for (let X = Math.round(300 * S); X < cv.width; X += 3) { const i = (y * cv.width + X) * 4; q++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; } return +(100 * n / q).toFixed(2); };
      let on = false, pas = p, prev = null, jS = 0, jG = 0, first = -1, J = {}, qi = 0, qn = 0;
      for (let i = 0; i < 60 * 20; i++) {
        const K0 = T.k32(), G0 = T.g();
        // těsně před zlomem: snímek, nepatrný krok přes zlom, snímek
        const near = (!K0.on && !on && G0.t > 116 - __d()) || (G0.pas === p && G0.t > 119.97 - __d()) || (K0.on && K0.m + K0.L / 2 < -245);
        T.k5set({ obs: [], nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 });
        if (near) {
          let g = 0; while (g++ < 60) { const b0 = T.k32().on, b1 = T.g().pas; T.draw(); const A = shot(); T.step(0.0005); const K = T.k32(), G = T.g();
            if (K.on !== b0 || G.pas !== b1) { mk.length = 0; T.draw(); const k = K.on !== b0 ? (K.on ? 'zacatek' : 'konec') : 'hranice'; if (k === 'zacatek') { first = mk.filter((e) => e.width > 1200 * S).length; } J[k] = diff(A, shot()); if (k === 'konec') J.po = K.on; break; } }
          if (g > 60) { prev = null; continue; }
        }
        const K = T.k32(); if (!K.on && !on) { qi = K.qi; qn = K.qn; }
        on = on || K.on; if (J.konec != null) break;
        T.step(1 / 60); mk.length = 0; T.draw(); if (i > 5 && !T.k32().on && !on) big = Math.max(big, mk.filter((e) => e.width > 1200 * S).length);
        const s = [row(78), row(200), row(512, 1)];
        if (prev && T.k32().on) { for (let k = 0; k < 3; k++) { jS = Math.max(jS, Math.abs(s[0][k] - prev[0][k]), Math.abs(s[1][k] - prev[1][k])); jG = Math.max(jG, Math.abs(s[2][k] - prev[2][k])); } }
        prev = s;
      }
      document.createElement = ce;
      return { big, first, qi, qn, J, jS, jG };
    }, c);
    ok('2a ' + cn(c) + ': vrstvy předkreslené po jedné na snímek, první snímek přechodu už žádnou nekreslí', r.first === 0 && r.big === 1 && r.qn > 2 && r.qi === r.qn, { first: r.first, big: r.big, q: [r.qi, r.qn] });
    ok('2b ' + cn(c) + ': obraz neskočí na začátku, na hranici ani na konci přechodu (podíl změněných bodů pod 2,7 %, K57: město letí o 4 % rychleji)', ['zacatek', 'hranice', 'konec'].every((k) => r.J[k] != null && r.J[k] < 2.7), r.J);
    ok('2c ' + cn(c) + ': barva nebe a země se snímek od snímku mění jen po malých krocích', r.jS <= 14 && r.jG <= 14, { nebe: r.jS, zeme: +r.jG.toFixed(1) });
  }
  // 3) pauza, pád, druhá šance, restart, menu
  const r3 = await ev(() => {
    const T = __t, R = {}, st = () => { const K = T.k32(); return [K.on, K.m, K.q, T.g().t, T.g().pas].join(); };
    const cx = document.getElementById('c').getContext('2d'), px = () => Array.from(cx.getImageData(500, 100, 1, 1).data).join();
    const to = (x) => { let n = 0; while (__rt(0) < x && n++ < 3000) __fly(); };
    __go(2, 0, 112, 9); to(-0.8); T.pause(true); T.draw(); const a = st(); for (let i = 0; i < 120; i++) { T.step(1 / 60); T.draw(); }
    R.pauza = [a === st(), a]; T.pause(false); T.k5set({ obs: [], nextObs: 1e9, nextBall: 1e9 });
    const gg = T.g(); to(0.001); R.poPauze = [T.g().pas, +Math.abs(T.k32().m - T.g().PX + T.k32().v * T.g().t).toFixed(3)];
    // pád bez druhé šance
    __go(2, 0, 112, 9); to(-0.5); window.__god = false; const w = () => { const G = T.g(); T.k5set({ obs: [{ k: 'cc', x: G.PX + 10, y: G.y, len: 200, a: Math.PI / 2, spin: 0, min: 999 }] }); };
    w(); T.step(1 / 60); const m0 = T.k32().m; for (let i = 0; i < 200; i++) { T.step(1 / 60); T.draw(); } R.pad = [T.g().st, T.k32().on, T.k32().m === m0];
    // restart a menu
    window.__god = true; T.start(); T.draw(); R.restart = [T.g().st, T.k32().on, T.k32().lo, T.g().pas];
    __go(2, 0, 112, 9); to(-0.5); T.pause(true); document.getElementById('pzM').click(); for (let i = 0; i < 5; i++) { T.step(1 / 60); T.draw(); } R.menu = T.k32().on;
    // druhá šance před hranicí i za ní
    R.sance = [];
    for (const x of [-0.6, 0.7]) { __go(2, 0, 112, 9); T.set('norev', 0); T.bank(5000); to(x); T.k15do.inv(0); window.__god = false; w(); T.step(1 / 60); const s0 = T.g().st, m1 = T.k32().m;
      for (let i = 0; i < 40; i++) { T.step(1 / 60); T.draw(); } const m2 = T.k32().m; document.getElementById('rvGo') && document.getElementById('rvGo').click(); T.k5set({ obs: [] }); window.__god = true; const s1 = T.g().st; let e = 0;
      for (let i = 0; i < 400; i++) { __fly(); T.draw(); if (T.g().pas === 1 && T.k32().on) e = Math.max(e, Math.abs(T.k32().m - T.g().PX + (T.k32().v) * T.g().t)); }
      R.sance.push([s0, s1, m1 === m2, T.g().pas, T.k32().on, e < 12]); }
    T.set('norev', 1);
    return R;
  });
  ok('3a pauza uprostřed přechodu: všechno stojí, pak se pokračuje a krajina se láme na hranici', r3.pauza[0] && r3.poPauze[0] === 1 && r3.poPauze[1] < 1, [r3.pauza, r3.poPauze]);
  ok('3b pád uprostřed přechodu: krajina zůstane stát', r3.pad.join() === 'dead,true,true', r3.pad);
  ok('3c restart začne znovu v Lese bez přechodu, menu taky bez přechodu', r3.restart.join() === 'play,false,false,0' && r3.menu === false, [r3.restart, r3.menu]);
  ok('3d druhá šance před hranicí i za ní: let doletí do Velkoměsta a přechod skončí', r3.sance.every((q) => q.join() === 'rev,play,true,1,false,true'), r3.sance);
  // 4) saně sebrané (a skončené) uprostřed přechodu, start z půlky kapitoly
  const r4 = await ev(() => {
    const T = __t, R = [];
    for (const [at, dur] of [[-2.5, 5], [-1.5, 6], [-2.8, 1.2], [0.5, 5], [-5, 3.5]]) {
      __go(2, 0, 112, 21); while (__rt(0) < at) __fly(); T.k13do.set({ sledT: dur });
      let pm = null, jump = 0, err = null;
      for (let i = 0; i < 600; i++) { const G0 = T.g(); __fly(); const K = T.k32(), G = T.g(); if (pm != null && K.on) jump = Math.max(jump, Math.abs(pm - K.m) / (K.v / 60)); pm = K.on ? K.m : null; if (err == null && G0.pas === 0 && G.pas === 1) err = Math.abs(K.m - G.PX) / (K.v / 60); }
      R.push([at, dur, +jump.toFixed(2), at > 0 ? 0 : +err.toFixed(2), T.k32().on]); }
    __go(2, 0, 60.02, 5, { h: 1 }); const h0 = T.g().t; T.setT(112); let e = null; for (let i = 0; i < 900; i++) { __fly(); if (i % 5 === 0) T.draw(); if (e == null && T.g().pas === 1) e = Math.abs(T.k32().m - T.g().PX); }
    return { R, half: [h0 >= 60, e < 13, T.k32().on, T.g().pas] };
  });
  ok('4a saně v přechodu: krajina se láme na hranici kapitoly a nikde neskočí (posun za snímek nejvýš 1,9× základ)', r4.R.every((q) => q[2] < 1.9 && q[3] <= 1 && !q[4]), r4.R);
  ok('4b let z druhé půlky kapitoly přejde stejně', r4.half.join() === 'true,true,false,1', r4.half);
  // 5) vzhled a úlomky podle území
  const r5 = await ev(() => {
    const T = __t; __go(2, 0, 112, 5); while (__rt(0) < -0.4) __fly();
    const K = T.k32(), G = T.g(), mk = (x) => ({ k: 'ch', x, y: G.GROUND - 80, len: 160, a: Math.PI / 2, spin: 0, min: 999 }), a = mk(K.m - 60), b = mk(K.m + 90);
    T.k5set({ obs: [a, b], nextObs: 1e9 }); T.draw(); const q = [a.pz, b.pz, K.kind(a).join(), K.kind(b).join()];
    while (__rt(0) < 0.05) { T.k5set({ obs: [a, b] }); __fly(); } T.draw();
    return { q, po: [a.pz, b.pz, K.kind(a).join() === q[2], K.kind(b).join() === q[3], T.g().pas] };
  });
  ok('5 komín před hranicí je lesní, za ní městský, a to i s barvou úlomků; po přeletu se nezmění', r5.q[0] === 0 && r5.q[1] === 1 && r5.q[2] !== r5.q[3] && r5.po.join() === '0,1,true,true,1', r5);
  // 6) dva celé lety přes všechny hranice s kreslením (rok 2, 3, Rudý měsíc)
  const all = async (pg, tag) => {
    for (const m of [2, 3, 'rm']) {
      const q = await pg.evaluate((m) => { const T = __t; __go(m, 0, 110, 3); let n = 0; for (let k = 0; k < (m === 'rm' ? 5 : 3); k++) { T.setT(111 - __d()); let was = false; for (let i = 0; i < 60 * 40 && !(was && !T.k32().on && T.g().t > 5 && T.g().t < 60 - __d() / 2); i++) { __fly(); if (i % 3 === 0) { T.draw(); T.post(); } if (T.k32().on) was = true; } if (was && !T.k32().on) n++; } return [n, T.g().pas, T.g().st, T.k21().k]; }, m);
      ok('6 ' + tag + (m === 'rm' ? 'Rudý měsíc' : 'rok ' + m) + ': přechody přes všechny hranice', q.join() === (m === 'rm' ? '5,1,play,2' : '3,3,play,' + q[3]), q);
    }
  };
  await all(page, '');
  E.push(...errs); await browser.close();
  const lo = await boot(1);
  ok('7 úsporný režim zapnutý', await lo.page.evaluate(() => { __go(2, 0, 110, 3); return __t.isLowFx ? __t.isLowFx() : window.__fx ? __fx.isLowFx ? __fx.isLowFx() : __t.k10().lowFx : __t.k10().lowFx; }));
  await all(lo.page, 'úsporný režim, ');
  E.push(...lo.errs); await lo.browser.close();
  ok('8 žádné chyby na stránce', !E.length, E.slice(0, 4));
  console.log(bad ? 'CHYBY: ' + bad : 'Vše v pořádku'); process.exit(bad ? 1 : 0);
})();
