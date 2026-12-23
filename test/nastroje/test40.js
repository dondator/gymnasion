// K40: horní pruh (pasáže), procento v pruhu, název nad ním, vlevo dárky, „+1 pasáž“, praporek, značka nejdál, obrazovka po letu.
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
      ok('1c přelet bodu: 99 % → 0 %, „+1 pasáž“, nová pasáž', k0.s === '99 %' && !k0.toasts.length && k.s === '0 %' && k.toasts.join() === '+1 pasáž' && k.now === 2 && T.econ().secU === 2, [k0, k]);
      // rok 2
      yr(2); T.start(); k = at(30); ok('2a rok 2: půlka lesa, 50 %', k.name === 'Lesem ke vsi' && k.s === '50 %' && k.now === 0 && k.next === 1, k);
      T.setT(59.8); run(0.4); k = S(); ok('2b rok 2: bod v půlce kapitoly, znovu od 0', k.s === '0 %' && k.toasts.includes('+1 pasáž') && k.name === 'Vsí do vánice' && T.y16().ycU === 1, k);
      yr(2, 7); T.start(); k = at(90); ok('2c konec roku = domeček', k.next === 12 && k.s === '50 %' && k.name === 'Domů do dílny', k);
      T.setT(116); run(3.5); ok('2d před domovem praporek není', S().flag == null, S());
      // rok 3: blok = kapitola (dvě pasáže), jméno se mění, procento běží dál
      yr(3); T.start(); k = at(30); const k3 = at(90);
      ok('3a rok 3: 25 % a 75 % téhož bloku, jméno a obrázek podle pasáže', k.s === '25 %' && k3.s === '75 %' && k.name === 'Lesem ke vsi' && k3.name === 'Vsí do vánice' && k.now === 0 && k3.now === 1 && k.next === 3 && k3.next === 3, [k, k3]);
      T.setT(59.8); run(0.5); ok('3b rok 3: v půlce kapitoly žádné „+1 pasáž“', !S().toasts.length, S());
      yr(5); T.start(); k = at(60); ok('3c rok 5: blok přes dvě kapitoly, 60 s = 25 %, cíl Oblaky', k.s === '25 %' && k.next === 6, k);
      yr(3, 2); T.start(); k = at(30); ok('3d skóre roku = yScAt', k.score === Y.yScAt(3, 1, T.g().t), k.score);
      // praporek: u bodu, jede se zemí, saně s ním nepohnou
      const flag = (sled) => { T.setT(56.5); const r = [], st = { jump: 0, at: null }; let p = null;
        run(6, () => { const q = S(); if (sled && !st.s && q.flag != null && q.flag < 700) { T.k5set({ sledT: 1 }); st.s = 1; }
          if (p && p.flag != null && q.flag != null) st.jump = Math.max(st.jump, Math.abs((p.flag - q.flag) - (q.dist - p.dist)));
          if (p && p.a !== q.a && q.flag != null) st.at = q.flag; if (q.flag != null) r.push(q.flag); p = q; });
        return Object.assign(st, { first: r[0], n: r.length, end: S().flag }); };
      yr(2); T.start(); let f = flag(); ok('4a praporek přijede zprava a v bodě je u Santy (± 25 px)', f.first > 960 && Math.abs(f.at - 210) < 25 && f.end == null && f.jump < 0.01, f);
      yr(2, 4); T.start(); f = flag(1); ok('4b sebrané saně: praporek neposkočí', f.jump < 0.01 && f.end == null, f);
      // Rudý měsíc
      T.menu(); T.k21do.go(); k = at(60); ok('5 Rudý měsíc: kapitola 50 %, bez praporku a hlášky', k.s === '50 %' && T.k21().hud.lab === 'KOLO 1', k);
      T.setT(118); run(3); k = S(); ok('5b přelet kapitoly bez „+1 pasáž“ a praporku', !k.toasts.length && k.flag == null, k);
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
    const { browser, page, errs } = await open(vp, Object.assign({}, BASE, { touch }));
    await page.evaluate(helpers);
    for (const m of ['rok 2', 'Rudý měsíc']) {
      const r = await page.evaluate((m) => {
        const T = __t; T.set('nFl', 30);
        if (m === 'rok 2') { yr(2, 5); T.set('gad', 'bomb'); T.start(); } else { T.menu(); T.k21do.go(); }
        T.setT(T.g().t + 20); run(0.5); T.k5set({ obs: [], prs: [], balls: [], gifts: 1234, magT: 5, x2T: 5, sledT: 5, shield: 2 }); Object.assign(T.k5().k5, { chS: 3, nrS: 3, incT: 0.8, inc: 12, shT: 5 });
        T.k13do.set({ fxBan: 0, toasts: [{ l: 2, txt: '+1 pasáž', z: 1, ck: 1 }] });
        // zápis všeho, co HUD nakreslí (souřadnice návrhu 960 × 540)
        const C = CanvasRenderingContext2D.prototype, o = {}, B = [], cv = document.getElementById('c'), K = cv.width / 960;
        const put = (c, k, x, y, w, h, s) => { if (c.canvas !== cv) return; const m = c.getTransform(), X = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / K, (m.b * p[0] + m.d * p[1] + m.f) / K]);
          const x0 = Math.min(...X.map((p) => p[0])), x1 = Math.max(...X.map((p) => p[0])), y0 = Math.min(...X.map((p) => p[1])), y1 = Math.max(...X.map((p) => p[1])); B.push({ k, s, x0, x1, y0, y1 }); };
        for (const f of ['fillText', 'roundRect', 'arc']) o[f] = C[f];
        C.fillText = function (s, x, y, ...q) { const w = this.measureText(s).width; put(this, 't', this.textAlign === 'center' ? x - w / 2 : x, y - 14, w, 14, String(s)); return o.fillText.call(this, s, x, y, ...q); };
        C.roundRect = function (x, y, w, h, ...q) { put(this, 'r', x, y, w, h, w + 'x' + h); return o.roundRect.call(this, x, y, w, h, ...q); };
        C.arc = function (x, y, r, ...q) { put(this, 'a', x - r, y - r, 2 * r, 2 * r, 'r' + r); return o.arc.call(this, x, y, r, ...q); };
        T.draw();
        for (const f in o) C[f] = o[f];
        return { B };
      }, m);
      const f = (k, s) => r.B.filter((b) => b.k === k && (s instanceof RegExp ? s.test(b.s) : b.s === s));
      const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
      const mul = f('r', '66x30'), bolt = f('a', 'r7.5').filter((b) => b.x0 > 80 && b.x0 < 95), top = f('r', '176x14')[0] || f('r', /^\d+(\.\d+)?x14$/).find((b) => b.x0 > 300 && b.y0 < 40), tiles = f('r', /^(44x41\.5|36x34)$/), mis = f('r', '62x24'), pills = f('r', '92x28');
      ok(`7a ${nm} ${m}: ×N se nedotýká kolečka s bleskem`, mul.length === 2 && bolt.length && !mul.some((a) => bolt.some((b) => hit(a, b))), { mul, bolt });
      const left = r.B.filter((b) => b.x0 >= 0 && b.x0 < 380 && b.y1 < 175 && b.k === 't' && !/^KOLO/.test(b.s)), xl = Math.max(...left.filter((b) => b.y0 < 55).map((b) => b.x1)), tx = Math.min(...tiles.map((b) => b.x0)), kl = f('t', /^KOLO/)[0];
      ok(`7b ${nm} ${m}: levý sloupec končí před pruhem`, tiles.length === 4 && xl < (kl ? kl.x0 - 10 : tx) - 2, { xl, tx, n: tiles.length });
      ok(`7c ${nm} ${m}: pruh nekoliduje s misemi, mise nechávají místo pauze`, mis.length >= 3 && Math.max(...tiles.map((b) => b.x1)) < Math.min(...mis.map((b) => b.x0)) - 4 && Math.max(...mis.map((b) => b.x1)) < 880, mis.map((b) => b.x1));
      const to = f('t', '+1 pasáž')[0];
      ok(`7d ${nm} ${m}: hláška pod pruhem`, to && to.y0 > Math.max(...tiles.map((b) => b.y1)), to);
      ok(`7e ${nm} ${m}: měřič a blesk nad pilulkami bonusů`, pills.length >= 6 && Math.max(...bolt.map((b) => b.y1)) < Math.min(...pills.map((b) => b.y0)), { pills: pills[0], bolt });
      if (m === 'rok 2') {
        const nm2 = f('t', 'Bouří ke hvězdám')[0], pc = f('t', /^\d+ %$/), g2 = f('t', '1234')[0], inc = f('t', '+12')[0];
        ok(`7g ${nm}: název nad pruhem a procento v pruhu, obojí mezi obrázky, vlevo žádné číslo postupu`, nm2 && pc.length === 1 && nm2.y1 < pc[0].y0 + 3 && [nm2, pc[0]].every((b) => tiles.every((t) => !hit(b, t))) && Math.abs((pc[0].x0 + pc[0].x1) / 2 - 480) < 3, { nm2, pc });
        ok(`7h ${nm}: „+12“ v řádku dárků za násobičem`, inc && g2 && inc.x0 > mul[0].x1 && Math.abs(inc.y1 - g2.y1) < 12 && inc.x0 - mul[0].x1 < 20 && inc.x1 < tiles[0].x0, { inc, g2 });
      }
      const T = left.filter((b) => b.y0 < 130), col = [];
      T.forEach((a, i) => T.forEach((b, j) => { if (j > i && a.s !== b.s && hit(a, b)) col.push([a.s, b.s]); }));
      ok(`7f ${nm} ${m}: texty vlevo se nepřekrývají`, !col.length, col);
      if (OUT) await page.screenshot({ path: `${OUT}/k40-${nm}-${m === 'rok 2' ? 'r2' : 'rm'}.png` });
    }
    // po letu: pád v roce 2 pod rekordem
    for (const [y, c, yb, t, sc, rec] of [[2, 3, 50, 20, 'Lesem ke vsi · 33 %', 'Nejdál: Rok 2 · Mezi mrakodrapy · 0 %'], [4, 2, 0, 70, 'Mezi mrakodrapy · 58 %', '']]) {
      await page.evaluate(([y, c, yb, t]) => { const T = __t; T.menu(); yr(y, c); T.set('ybest', yb ? 1e7 : 0); if (yb) T.set('ybest', T.y16do.yScAt(y, c >> 1, (c & 1) * 60)); T.y16do.yStartSet(y === 2 ? 0 : c); T.start(); T.setT(t); run(0.05); window.__god = false; T.n8die(); T.end(); window.__god = true; }, [y, c, yb, t]);
      await page.waitForTimeout(1500);
      const e = await page.evaluate(() => { const c = document.getElementById('cnt'), k = document.querySelector('.k11rec'), b = c.parentElement.getBoundingClientRect(), w = (e) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return [q.left - b.left, b.right - q.right]; }; return { s: c.textContent, r: k && k.textContent, cw: w(c), kw: k && w(k) }; });
      ok(`8 ${nm} po letu rok ${y}: „${sc}“${rec ? ', „' + rec + '“' : ', nový rekord'}, vejde se`, e.s === sc && (rec ? e.r === rec : e.r === 'Nový rekord') && e.cw.every((v) => v >= -2) && e.kw.every((v) => v >= -2), e);
      if (OUT) await page.screenshot({ path: `${OUT}/k40-${nm}-konec${y}.png` });
    }
    ok(`chyby stránky ${nm}`, !errs.length, errs);
    await browser.close();
  }
  console.log(bad ? 'CHYB: ' + bad : 'VŠE OK');
  process.exit(bad ? 1 : 0);
})();
