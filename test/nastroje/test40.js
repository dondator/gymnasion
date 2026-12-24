// K40: panel pasáže za letu (obrázky, název, procento, pruh), přejezd na záchytném bodu a „Uloženo“, vlevo dárky, značka nejdál, panel a rok po letu.
// node test40.js   (OUT=složka → snímky)
const { open } = require('./h.js');
const OUT = process.env.OUT;
let bad = 0;
const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
const BASE = { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 }, now: '2026-12-23T10:00', wait: 600 };
const helpers = () => {
  window.__god = true; window.__frz = true;
  const T = window.__t; T.set('tut', 3); T.set('norev', 1);
  window.run = (s, f) => { for (let i = 0; i < Math.round(s * 60); i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 280); T.step(1 / 60); T.draw(); if (f) f(); } };
  // zápis všeho, co HUD nakreslí (souřadnice návrhu 960 × 540); t0, t1 = skutečná výška písma
  window.rec = () => {
    const C = CanvasRenderingContext2D.prototype, o = {}, B = [], cv = document.getElementById('c'), K = cv.width / 960;
    const box = (c, x, y, w, h) => { const m = c.getTransform(), X = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / K, (m.b * p[0] + m.d * p[1] + m.f) / K]);
      return { x0: Math.min(...X.map((p) => p[0])), x1: Math.max(...X.map((p) => p[0])), y0: Math.min(...X.map((p) => p[1])), y1: Math.max(...X.map((p) => p[1])) }; };
    const put = (c, k, x, y, w, h, s) => { if (c.canvas === cv) B.push(Object.assign({ k, s, a: c.globalAlpha }, box(c, x, y, w, h))); };
    for (const f of ['fillText', 'roundRect', 'arc']) o[f] = C[f];
    C.fillText = function (s, x, y, ...q) { const m = this.measureText(s), w = m.width, x0 = this.textAlign === 'center' ? x - w / 2 : x; put(this, 't', x0, y - 14, w, 14, String(s));
      if (this.canvas === cv) { const b = box(this, x0, y - m.actualBoundingBoxAscent, w, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent); Object.assign(B[B.length - 1], { t0: b.y0, t1: b.y1, f: this.font }); }
      return o.fillText.call(this, s, x, y, ...q); };
    C.roundRect = function (x, y, w, h, ...q) { put(this, 'r', x, y, w, h, w + 'x' + h); return o.roundRect.call(this, x, y, w, h, ...q); };
    C.arc = function (x, y, r, ...q) { put(this, 'a', x - r, y - r, 2 * r, 2 * r, 'r' + r); return o.arc.call(this, x, y, r, ...q); };
    __t.draw();
    for (const f in o) C[f] = o[f];
    return B;
  };
  window.yr = (n, c) => { T.sec(12); T.set('yr', n); T.set('yOld', 0); T.set('ycU', c || 0); T.set('yPick', true); };
};
(async () => {
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, BASE);
    await page.evaluate(helpers);
    const R = await page.evaluate(() => {
      const T = __t, out = [], ok = (n, c, x) => out.push([n, !!c, x]), S = () => T.k40(), Y = T.y16do, SV = T.SV();
      const at = (s) => { T.setT(s); T.step(1e-4); T.draw(); return S(); };
      // rok 1
      T.sec(1, 1); T.set('yPick', false); T.start(); let k = at(60);
      ok('1a rok 1: Vesnice v půlce = 50 %, obrázky 1 → 2', k.name === 'Vesnice' && k.s === '50 %' && k.now === 1 && k.next === 2, k);
      ok('1b skóre se nemění (vzorec SVC + podíl úseku)', k.score === Math.floor(SV.SVC[1] + SV.SV[1] * 0.5), k.score);
      T.setT(79.7); run(0.1); let k0 = S(); run(0.4); k = S();
      ok('1c přelet bodu: 99 % → 0 %, „Uloženo“, nová pasáž', k0.s === '99 %' && !k0.toasts.length && k.s === '0 %' && k.toasts.join() === 'Uloženo' && k.now === 2 && T.econ().secU === 2, [k0, k]);
      // rok 2
      yr(2); T.start(); k = at(30); ok('2a rok 2: půlka lesa, 50 %', k.name === 'Lesem ke vsi' && k.s === '50 %' && k.now === 0 && k.next === 1, k);
      T.setT(59.8); run(0.4); k = S(); ok('2b rok 2: bod v půlce kapitoly, znovu od 0', k.s === '0 %' && k.toasts.includes('Uloženo') && k.name === 'Vsí do vánice' && T.y16().ycU === 1, k);
      yr(2, 7); T.start(); k = at(90); ok('2c konec roku = domeček', k.next === 12 && k.s === '50 %' && k.name === 'Domů do dílny', k);
      // roky 3+: procento je vždy podíl právě letěné pasáže, i když záchytný bod je až za několika pasážemi
      yr(3); T.start(); k = at(30); const k3 = at(90);
      ok('3a rok 3: 50 % první i druhé pasáže, cíl = další pasáž', k.s === '50 %' && k3.s === '50 %' && k.name === 'Lesem ke vsi' && k3.name === 'Vsí do vánice' && k.now === 0 && k3.now === 1 && k.next === 1 && k3.next === 3, [k, k3]);
      T.setT(59.8); T.draw(); run(0.4); k = S(); ok('3b rok 3: v půlce kapitoly panel přejede, ale nic se neuloží (bez „Uloženo“ a záblesku)', !k.toasts.length && k.an > 0 && k.an < 1 && k.fl > 1 && k.s === '0 %', k);
      yr(5); T.start(); k = at(75); ok('3c rok 5: 75 s = 25 % druhé pasáže, cíl Město', k.s === '25 %' && k.next === 3 && k.yc === 5, k);
      { const bad = []; for (const y of [2, 3, 5, 7]) for (let h = 0; h < 8; h++) for (const s of [1, 33, 59]) { const z = T.postup.at(y, h * 60 + s); if (z.pc !== Math.floor((s / 60) * 100 + 1e-6)) bad.push([y, h, s, z.pc]); } ok('3e žebříček Celkem a „Nejdál“ počítají procento stejně', !bad.length, bad); }
      yr(3, 2); T.start(); k = at(30); ok('3d skóre roku = yScAt', k.score === Y.yScAt(3, 1, T.g().t), k.score);
      // přejezd panelu na záchytném bodu
      yr(2); T.start(); T.setT(59.9); T.draw(); let A = []; run(1.2, () => { const q = S(); A.push([q.an, q.name, q.fl]); });
      const Q = A.filter((q) => q[0] >= 0); ok('4a bod: panel přejíždí plynule 0,6–0,8 s, se zábleskem, pak stojí', Q.length >= 36 && Q.length <= 48 && Q.every((q, i) => !i || q[0] > Q[i - 1][0]) && Q[0][2] < 0.05 && A[A.length - 1][0] === -1, [Q.length, Q[0]]);
      T.menu(); T.set('yPick', false); T.set('yr', 0); T.sec(12, 2); T.start(); T.draw(); run(0.2); T.sec(12, 3); T.set('yPick', false); T.start(); T.draw(); k = S();
      ok('4b nový let z další pasáže: bez přejezdu a záblesku', k.an === -1 && k.now === 3 && k.fl > 1, k);
      __fx.setLowFx(true); yr(2); T.start(); T.setT(59.9); T.draw(); A = []; run(1.2, () => A.push(S().an)); __fx.setLowFx(false);
      ok('4c méně efektů: jen krátké prolnutí, bez chyby', A.some((q) => q >= 0) && A[A.length - 1] === -1, A.length);
      // Rudý měsíc
      T.menu(); T.k21do.go(); k = at(60); ok('5 Rudý měsíc: kapitola 50 %, bez hlášky', k.s === '50 %' && T.k21().hud.lab === 'KOLO 1', k);
      T.setT(118); run(3); k = S(); ok('5b přelet kapitoly bez „Uloženo“', !k.toasts.length, k);
      return out;
    });
    for (const [n, c, x] of R) ok(n, c, x);
    // značka nejdál: rok 1, hráč skončil ve Vánici (úsek 2); jinde se neukáže
    await page.evaluate(() => { localStorage.setItem('xm:T-host:pbt', '[100,0,0,0]'); });
    const M = await page.evaluate(() => {
      const T = __t; T.menu(); T.set('yr', 0); T.set('yPick', false);
      return [0, 1, 2].map((s) => { T.sec(2, s); T.k5set({}); T.start(); return T.k40().rm; });
    });
    ok('6a bez rekordní dráhy žádná značka', M.every((q) => !q), M);
    ok('chyby stránky', !errs.length, errs);
    await browser.close();
  }
  for (const [n, ls, sel, want] of [
    ['6b nejdál ve Vánici: let z Lesa', { sec: 2, pas: 0 }, 0, true], ['6c let z Vánice', { sec: 2, pas: 0 }, 2, true],
    ['6d návrat do hotové kapitoly', { sec: 4, pas: 1, pbt: [120, 0, 0, 0] }, 1, false], ['6e nejdál v kapitole 2', { sec: 4, pas: 1, pbt: [120, 60, 0, 0] }, 3, true],
    ['6f rekord z dřívějšího úseku, bod už dál', { sec: 2, pas: 0, pbt: [70, 0, 0, 0] }, 0, false], ['6g dohraný příběh', { sec: 12, pas: 4, yr: 2, pbt: [120, 120, 120, 100] }, 11, false]]) {
    const L = Object.assign({}, BASE.ls), D = Object.assign({ bdp: [30000, 20000, 9000, 9000], pbt: [100, 0, 0, 0] }, ls);
    for (const k in D) L['xm:T-host:' + k] = D[k];
    const { browser, page } = await open({ width: 844, height: 390 }, Object.assign({}, BASE, { ls: L }));
    const r = await page.evaluate((s) => { const T = __t; T.set('tut', 3); T.sec(T.econ().secU, s); T.set('yPick', false); T.start(); return T.k40().rm; }, sel);
    ok(n + ' → značka ' + (want ? 'ano' : 'ne'), r === want, r);
    await browser.close();
  }
  // rozložení a obrazovka po letu
  for (const [nm, vp, touch] of [['1280', { width: 1280, height: 720 }], ['844', { width: 844, height: 390 }, 1], ['667', { width: 667, height: 375 }, 1]]) {
    if (process.env.VP && process.env.VP !== nm) continue; // jen jedno rozlišení (VP=844)
    const { browser, page, errs } = await open(vp, Object.assign({}, BASE, { touch }));
    await page.evaluate(helpers);
    for (const m of ['rok 2', 'Rudý měsíc']) {
      const r = await page.evaluate((m) => {
        const T = __t; T.set('nFl', 30);
        if (m === 'rok 2') { yr(2, 5); T.set('gad', 'bomb'); T.start(); } else { T.menu(); T.k21do.go(); }
        T.setT(T.g().t + 20); run(0.5); T.k5set({ obs: [], prs: [], balls: [], gifts: 1234, magT: 5, x2T: 5, sledT: 5, shield: 2 }); Object.assign(T.k5().k5, { chS: 3, nrS: 3, incT: 0.8, inc: 12, shT: 5 });
        T.k13do.set({ fxBan: 0, toasts: [{ l: 2, txt: 'Uloženo', z: 1, ck: 1, sv: 1 }] });
        const B = rec();
        return { B };
      }, m);
      const f = (k, s) => r.B.filter((b) => b.k === k && (s instanceof RegExp ? s.test(b.s) : b.s === s));
      const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
      const mul = f('r', '66x30'), bolt = f('a', 'r7.5').filter((b) => b.x0 > 80 && b.x0 < 95), top = f('r', '176x14')[0] || f('r', /^\d+(\.\d+)?x14$/).find((b) => b.x0 > 300 && b.y0 < 40), tiles = f('r', /^(44x41\.5|36x34)$/), mis = f('r', '62x24'), pills = f('r', '92x28');
      ok(`7a ${nm} ${m}: ×N se nedotýká kolečka s bleskem`, mul.length === 2 && bolt.length && !mul.some((a) => bolt.some((b) => hit(a, b))), { mul, bolt });
      const left = r.B.filter((b) => b.x0 >= 0 && b.x0 < 380 && b.y1 < 175 && b.k === 't' && !/^KOLO/.test(b.s)), xl = Math.max(...left.filter((b) => b.y0 < 55).map((b) => b.x1)), tx = Math.min(...tiles.map((b) => b.x0)), kl = f('t', /^KOLO/)[0];
      ok(`7b ${nm} ${m}: levý sloupec končí před pruhem`, tiles.length === 4 && xl < (kl ? kl.x0 - 10 : tx) - 2, { xl, tx, n: tiles.length });
      ok(`7c ${nm} ${m}: pruh nekoliduje s misemi, mise nechávají místo pauze`, mis.length >= 3 && Math.max(...tiles.map((b) => b.x1)) < Math.min(...mis.map((b) => b.x0)) - 4 && Math.max(...mis.map((b) => b.x1)) < 880, mis.map((b) => b.x1));
      const to = f('t', 'Uloženo')[0];
      ok(`7d ${nm} ${m}: hláška pod pruhem`, to && to.y0 > Math.max(...tiles.map((b) => b.y1)), to);
      ok(`7e ${nm} ${m}: měřič a blesk nad pilulkami bonusů`, pills.length >= 6 && Math.max(...bolt.map((b) => b.y1)) < Math.min(...pills.map((b) => b.y0)), { pills: pills[0], bolt });
      if (m === 'rok 2') {
        const nm2 = f('t', 'Bouří ke hvězdám')[0], pc = f('t', /^\d+ %$/), g2 = f('t', '1\u00a0234')[0], inc = f('t', '+12')[0];
        ok(`7g ${nm}: název a procento vedle sebe mezi obrázky, pod nimi pruh, vlevo žádné číslo postupu`, nm2 && pc.length === 1 && nm2.x1 < pc[0].x0 - 3 && Math.abs(nm2.y1 - pc[0].y1) < 1 && [nm2, pc[0]].every((b) => tiles.every((t) => !hit(b, t))) && f('r', '162x10').length === 1 && f('r', '162x10')[0].y0 > nm2.y1, { nm2, pc });
        ok(`7h ${nm}: „+12“ v řádku dárků za násobičem`, inc && g2 && inc.x0 > mul[0].x1 && Math.abs(inc.y1 - g2.y1) < 12 && inc.x0 - mul[0].x1 < 20 && inc.x1 < tiles[0].x0, { inc, g2 });
      }
      const T = left.filter((b) => b.y0 < 130), col = [];
      T.forEach((a, i) => T.forEach((b, j) => { if (j > i && a.s !== b.s && hit(a, b)) col.push([a.s, b.s]); }));
      ok(`7f ${nm} ${m}: texty vlevo se nepřekrývají`, !col.length, col);
      if (m !== 'rok 2') {
        const g2 = f('t', '1\u00a0234')[0], inc = f('t', '+12')[0];
        ok(`7i ${nm} Rudý měsíc: pořadí dárek, počet, ×N, +N; počet 75–80 % velikosti z klasické hry; podklad pod řádkem; bez slova TÝDEN`, g2 && inc && g2.x1 < mul[0].x0 && mul[0].x1 < inc.x0 && inc.x0 - mul[0].x1 < 20 && Math.abs(g2.y1 - inc.y1) < 12 && / 25px/.test(g2.f) && r.B.some((b) => b.k === 'r' && b.a < 0.9 && b.x0 < g2.x0 - 30 && b.x1 > inc.x1 && b.y0 < g2.t0 && b.y1 > g2.t1) && !r.B.some((b) => /TÝDEN/i.test(b.s)), { g2, inc, mul });
      }
      if (OUT) await page.screenshot({ path: `${OUT}/k40-${nm}-${m === 'rok 2' ? 'r2' : 'rm'}.png` });
    }
    // 9: levá část a názvy pasáží, náhradní písmo (Arial) a pak širší Poppins místo Baloo 2 (skutečné Baloo 2 se tu nenačte)
    for (const pis of ['Arial', 'Poppins']) {
      if (pis === 'Poppins') {
        await page.addStyleTag({ content: "@font-face{font-family:'Baloo 2';src:local('Poppins Bold'),local('Poppins-Bold');font-weight:100 900}" });
        if (!(await page.evaluate(() => document.fonts.load("800 15px 'Baloo 2'").then((q) => q.length, () => 0)))) { console.log('     Poppins tu není, druhé písmo vynecháno'); continue; }
        await page.waitForTimeout(100);
      }
      const L = await page.evaluate(() => {
        const T = __t, bad = [], mx0 = T.k5().K5.CHMAX, hit = (a, b) => a.x0 < b.x1 - 0.1 && a.x1 > b.x0 + 0.1 && a.y0 < b.y1 - 0.1 && a.y1 > b.y0 + 0.1; let n = 0, xm = 0;
        for (const rm of [0, 1]) {
          if (rm) { T.menu(); T.k21do.set({ S: Object.assign(T.k21().S, { wb: 1285000 }) }); T.k21do.go(); } else { yr(2, 5); T.start(); }
          T.setT(T.g().t + 20); run(0.3); if (rm) T.k21do.set({ k: 5 });
          for (const G of [7, 88, 888, 8888, 88888]) for (const ch of [0, 3, 9, 12]) for (const inc of [0, 3, 12, 888]) for (const x2 of [0, 5]) for (const nr of [0, 3, 12]) {
            const bump = (n++ % 2); T.k5().K5.CHMAX = Math.max(5, ch);
            T.k5set({ obs: [], prs: [], balls: [], gifts: G, magT: 5, x2T: x2, sledT: 0, shield: 0 }); Object.assign(T.k5().k5, { chS: ch, nrS: nr, incT: inc ? 0.5 : 0, inc, bump });
            T.k13do.set({ toasts: [] });
            const B = rec().filter((b) => b.x0 < 420 && b.y0 < 150), E = [], add = (nm, b, t) => b && E.push({ nm, x0: b.x0, x1: b.x1, y0: t ? b.t0 : b.y0, y1: t ? b.t1 : b.y1 });
            const tx = (s) => B.filter((b) => b.k === 't' && b.s === s).pop(), rr = (q) => B.filter((b) => b.k === 'r' && q.test(b.s));
            const gs = String(G).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
            add('dárky', tx(gs), 1); if (inc) add('+N', tx('+' + inc), 1);
            if (ch) for (const b of rr(/^(66|78)x30$/)) add('×N', b);
            if (x2) for (const b of rr(/^34x19$/)) add('2×', b);
            if (nr) for (const b of rr(/^[\d.]+x20$/).filter((b) => b.x0 > 110 && b.x0 < 330)) add('průlety', b);
            add('blesk', B.find((b) => b.s === 'r7.5' && b.x0 > 80 && b.x0 < 100)); add('měřič', rr(/^56x6$/)[0]); add('bonus', rr(/^92x28$/)[1]);
            if (rm) { add('skóre', B.filter((b) => b.k === 't' && / 42px/.test(b.f)).pop(), 1); add('týden', tx('1\u00a0285\u00a0000'), 1); }
            const want = 4 + (inc ? 1 : 0) + (ch ? 2 : 0) + (x2 ? 2 : 0) + (nr ? 2 : 0) + (rm ? 2 : 0), cb = [rm ? 'RM' : 'kl', G, '×' + ch, '+' + inc, x2 && '2×', nr && 'p' + nr].join(' ');
            if (E.length !== want) bad.push([cb, 'chybí prvek', E.map((q) => q.nm).join()]);
            const lim = rm ? 356 : 348;
            for (const q of E) { xm = Math.max(xm, q.x1); if (q.x1 > lim - 4) bad.push([cb, q.nm, 'moc vpravo', q.x1]); }
            E.forEach((a, i) => E.forEach((b, j) => { if (j > i && a.nm !== b.nm && hit(a, b)) bad.push([cb, a.nm, b.nm]); }));
          }
        }
        T.k5().K5.CHMAX = mx0;
        return { n, xm, bad: bad.length, ex: bad.slice(0, 6) };
      });
      ok(`9a ${nm} ${pis}: levá část bez překryvu ve všech ${L.n} kombinacích (nejdál x = ${L.xm.toFixed(0)})`, L.n === 960 && !L.bad, L);
      const Z = await page.evaluate(() => {
        const T = __t, out = [], mc = document.createElement('canvas').getContext('2d'); mc.font = "800 15px 'Baloo 2',Arial"; const pcw = mc.measureText('88 %').width + 3;
        const go = (nmW) => { const B = rec(), b = B.filter((q) => q.k === 't' && q.s === nmW).pop(), pl = B.find((q) => q.k === 'r' && q.s === '268x41'), tl = B.filter((q) => q.k === 'r' && q.s === '44x41.5'), ms = B.filter((q) => q.k === 'r' && q.s === '62x24');
          const K = document.getElementById('c').getBoundingClientRect().width / 960;
          return b && { s: nmW, w: b.x1 - b.x0, px: (b.x1 - b.x0) * K, f: +/([\d.]+)px/.exec(b.f)[1], in: !!pl && tl.length === 4 && ms.length > 2 && b.x0 >= Math.max(...tl.filter((q) => q.x0 < 480).map((q) => q.x1)) + 2 && b.x1 <= 561 - pcw && Math.max(...tl.map((q) => q.x1)) < Math.min(...ms.map((q) => q.x0)) && pl.y0 >= 0 }; };
        T.menu(); T.set('yr', 0); T.set('yPick', false);
        const A = T.k40nm();
        for (let q = 0; q < 12; q++) { T.menu(); T.set('yPick', false); T.sec(12, q); T.start(); T.k13do.set({ toasts: [] }); T.step(1e-4); out.push([A[q], T.k40().name, go(A[q][1])]); }
        for (const y of [2, 3, 4, 5, 6]) for (let q = 0; q < 8; q++) { T.menu(); yr(y, 7); T.y16do.yStartSet(T.y16do.yBl(y)[T.y16do.yBlOf(q, y)]); T.start(); T.k5set({ obs: [], prs: [], balls: [] });
          for (let z = 0; z < 120 && T.k40().name !== A[12 + q][1]; z++) { T.setT(T.g().t + 4); T.k5set({ obs: [], prs: [], balls: [] }); T.step(1 / 60); }
          T.k13do.set({ toasts: [] }); out.push([['rok ' + y, A[12 + q][1]], T.k40().name, go(A[12 + q][1])]); }
        return out;
      });
      const zl = Z.filter(([a, n, q]) => a[1] !== n || !q || !q.in);
      ok(`9b ${nm} ${pis}: všechny názvy pasáží (12 + 5 × 8) vedle procenta mezi obrázky, mimo mise`, Z.length === 52 && !zl.length, zl);
      const u = new Map(Z.filter((z) => z[2]).map((z) => [z[2].s, z[2]]));
      if (process.env.TAB) for (const q of [...u.values()].sort((a, b) => b.w - a.w)) console.log(`     ${q.s} | ${q.w.toFixed(1)} | ${q.px.toFixed(0)} px | písmo ${q.f} | ${q.in ? 'vejde se' : 'NE'}`);
    }
    await page.evaluate(() => { __t.menu(); });
    // po letu: pád v roce 2 pod rekordem
    for (const [y, c, yb, t, sc, rec] of [[2, 3, 50, 20, 'Lesem ke vsi · 33 %', 'Nejdál: Rok 2 · Mezi mrakodrapy · 0 %'], [4, 2, 0, 70, 'Mezi mrakodrapy · 16 %', '']]) {
      await page.evaluate(([y, c, yb, t]) => { const T = __t; T.menu(); yr(y, c); T.set('ybest', yb ? 1e7 : 0); if (yb) T.set('ybest', T.y16do.yScAt(y, c >> 1, (c & 1) * 60)); T.y16do.yStartSet(y === 2 ? 0 : c); T.start(); T.setT(t); run(0.05); window.__god = false; T.n8die(); T.end(); window.__god = true; }, [y, c, yb, t]);
      await page.waitForTimeout(1500);
      const e = await page.evaluate(() => { const c = document.getElementById('cnt'), k = document.querySelector('.k11rec'), b = document.querySelector('.k11c').getBoundingClientRect(), y = document.querySelector('.ak-score .yrt'), yb = y.getBoundingClientRect(), w = (e) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return [q.left - b.left, b.right - q.right]; }; return { y: y.textContent, yl: yb.left - b.left, yg: c.getBoundingClientRect().left - yb.right, cl: document.querySelector('.ak-chap.pp').className, s: c.textContent, r: k && k.textContent, cw: w(c), kw: k && w(k) }; });
      ok(`8 ${nm} po letu rok ${y}: „${sc}“${rec ? ', „' + rec + '“' : ', nový rekord'}, štítek roku, vejde se`, e.s === sc && e.y === 'Rok ' + y && e.yl >= 0 && e.yg > 3 && e.cl.includes('rk' + y) && (rec ? e.r === rec : e.r === 'Nový rekord') && e.cw.every((v) => v >= -2) && e.kw.every((v) => v >= -2), e);
      if (OUT) await page.screenshot({ path: `${OUT}/k40-${nm}-konec${y}.png` });
    }
    // 10: řada po letu ukazuje jen pasáže, které let opravdu proletěl
    const N2 = ['Lesem ke vsi', 'Vsí do vánice', 'Cesta do centra', 'Mezi mrakodrapy', 'Oblaky do bouře', 'Bouří ke hvězdám', 'Kry pod září', 'Domů do dílny'];
    for (const [yy, from, to, sec, want] of [[1, 6, 6, 20, ['Oblaka']], [1, 6, 8, 18, ['Oblaka', 'Bouře', 'Hvězdná noc']], [1, 7, 8, 18, ['Bouře', 'Hvězdná noc']], [2, 4, 4, 30, N2.slice(4, 5)], [2, 4, 5, 30, N2.slice(4, 6)], [2, 3, 5, 27, N2.slice(3, 6)], [3, 2, 3, 30, N2.slice(2, 4)], [3, 2, 5, 27, N2.slice(2, 6)], [5, 0, 4, 15, N2.slice(0, 5)], [7, 0, 7, 38, N2]]) {
      await page.evaluate(([yy, from, to, sec]) => {
        const T = __t, e = () => T.k5set({ obs: [], prs: [], balls: [] }); window.__god = true; T.menu();
        if (yy === 1) { T.set('yr', 0); T.set('yPick', false); T.sec(12, from); T.start(); for (let k = from % 3; k < to % 3; k++) { T.setT((k + 1) * 40 - 0.05); for (let i = 0; i < 12; i++) { e(); T.step(1 / 60); } } T.setT((to % 3) * 40 + sec); }
        else { yr(yy, 7); T.y16do.yStartSet(from); T.start(); for (let k = from; k < to; k++) { T.setT((k & 1) * 60 + 59.95); for (let i = 0; i < 20; i++) { e(); T.step(1 / 60); } } T.setT((to & 1) * 60 + sec); }
        e(); T.step(1e-4); T.draw(); window.__god = false; T.n8die(); T.end(); window.__god = true;
      }, [yy, from, to, sec]);
      await page.waitForTimeout(700); await page.waitForFunction(() => { const n = (e) => (document.querySelector(e).textContent.match(/\d+(?=.%$)/) || [])[0]; return n('#cnt') === n('.ppx b'); }, null, { timeout: 5000 }).catch(() => 0); // číslo v nadpisu dojede
      const e = await page.evaluate(() => { const R = (x) => { const r = x.getBoundingClientRect(); return { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; }, tw = (x) => { const r = document.createRange(); r.selectNodeContents(x); return R(r); }, pp = document.querySelector('.ak-chap.pp'), rec = document.querySelector('.k11rec'), em = pp.querySelector('.ppx em');
        return { box: R(pp), T: [...pp.querySelectorAll('.ppt')].map((d) => ({ s: d.querySelector('svg').getAttribute('aria-label'), ok: !!d.querySelector('.ppc'), big: d.classList.contains('big'), r: R(d) })), em: em && { s: em.textContent, r: tw(em) }, pc: { s: pp.querySelector('.ppx b').textContent, r: tw(pp.querySelector('.ppx b')) }, bar: R(pp.querySelector('.ppb')), w: +pp.querySelector('.ppb i').dataset.w, h: document.querySelector('#cnt').textContent, hud: __t.k40().s, top: tw(rec).y1, tab: R(pp.nextElementSibling).y0 }; });
      const C = e.T, L = C.length - 1, u = (sec / (yy === 1 ? 40 : 60)) * 100, last = want[want.length - 1], norm = (q) => q.replace(/\u00a0/g, ' ');
      ok(`10 ${nm} rok ${yy}: proletěno ${want.length} (${want.length > 3 ? '…' : want.join(', ')} ${Math.floor(u)} %), nadpis = panel = panel za letu`, C.map((q) => q.s).join() === want.join() && C.every((q, i) => q.big === (i === L) && q.ok === (i < L) && (!i || q.r.x0 > C[i - 1].r.x1) && q.r.y0 > e.box.y0 && q.r.y1 < e.box.y1) && Math.abs(e.w - u) < 0.2 && norm(e.pc.s) === Math.floor(u + 0.01) + ' %' && norm(e.h) === last + ' · ' + norm(e.pc.s) && e.hud === norm(e.pc.s)
        && (L < 4 ? e.em && e.em.s === last && e.em.r.x0 > C[L].r.x1 && e.em.r.x1 < e.pc.r.x0 - 3 : !e.em) && e.pc.r.x1 <= e.box.x1 - 6 && e.bar.x1 - e.bar.x0 > 0.15 * (e.box.x1 - e.box.x0) && e.box.y0 > e.top - 3 && e.box.y1 < e.tab, e);
    }
    ok(`chyby stránky ${nm}`, !errs.length, errs);
    await browser.close();
  }
  console.log(bad ? 'CHYB: ' + bad : 'VŠE OK');
  process.exit(bad ? 1 : 0);
})();
