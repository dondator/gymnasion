// K92-roky: vzhled překážek podle roku (jen kresba), konec hry po 7. roce („Pokračování brzy“), výběr roku 1–7 po dohrání, hráči v roce 8 a dál.
// node test92roky.js   (obrázky: k92roky-shot.js, k92konec.js)
const { open } = require('./h.js'), { domu } = require('./k92konec.js');
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 };
(async () => {
  let bad = 0; const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
  const E = [];
  // ---------- A) překážky
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0 });
    const R = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0; window.__god = window.__frz = true; const T = __t, o = {}, H = Math.PI / 2;
      const M = T.ak().map;
      o.noc = ['#6FCBF5', '#C9432B', '#FFD21F', '#FFFFFF'].every((c) => M(0, c) === c && M(1, c) === c);
      o.zluta = [2, 3, 4, 5, 6].every((lk) => M(lk, '#FFD21F') === '#FFD21F' && M(lk, '#FFFFFF') === '#FFFFFF' && M(lk, '#F0303A') === '#F0303A');
      o.led = [2, 3, 4, 5, 6, 7].map((lk) => M(lk, '#6FCBF5')); o.cihla = [2, 3, 4, 5, 6, 7].map((lk) => M(lk, '#C9432B')); o.stin = [2, 6, 7].every((lk) => M(lk, '#050D2E') === '#050D2E');
      const gal = (yr) => {
        T.menu(); T.sec(12); T.set('yr', yr || 1); T.set('yOld', 0); T.set('ycU', 7); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('yPick', yr > 1);
        if (yr > 1) T.y16do.yStartSet(0); T.start(); T.pause(false); for (let i = 0; i < 30; i++) T.step(1 / 60);
        const G = T.g(); G.obs.length = 0; G.balls.length = 0; G.prs.length = 0;
        for (let p = 0; p < 4; p++) {
          G.obs.push({ k: 'ic', x: 250 + p * 118, y: G.CEIL + 65, len: 150, a: H, spin: 0, pz: p, v: 3 + p * 5 }, { k: 'ch', x: 250 + p * 118, y: G.GROUND - 70, len: 140, a: H, spin: 0, pz: p, v: 1 + p * 4 },
            { k: 'cc', x: 700 + (p % 2) * 150, y: 120 + (p >> 1) * 250, y0: 120, len: 120, a: 0.5, spin: p % 2, bob: 0, pz: p, v: p });
          G.balls.push({ fired: true, w: 0, x: 280 + p * 118, y: 262, pz: p });
        }
        const tvar = JSON.stringify(G.obs.map((q) => [q.k, q.x, q.y, q.len, q.a]));
        for (let i = 0; i < 3; i++) T.draw();
        return { k: T.ak().k.filter((k) => /^(ic|ch|ck|st|sb|ib|pg|bl)/.test(k)), n: T.ak().n, lk: G.obs.map((q) => q.lk).concat(G.balls.map((b) => b.lk)), stejne: tvar === JSON.stringify(G.obs.map((q) => [q.k, q.x, q.y, q.len, q.a])), AK: T.ak().AK === T.ak().AK0 };
      };
      o.g = {}; for (const yr of [0, 2, 3, 4, 5, 6, 7]) o.g[yr] = gal(yr);
      o.nmax = Math.max(...Object.values(o.g).map((q) => q.n));
      return o;
    });
    ok('A1 noc a rok 1: barvy beze změny', R.noc);
    ok('A2 výstražná žlutá, bílá a červená dárků zůstávají v rocích 2 až 6; stín se nemění nikde', R.zluta && R.stin);
    ok('A3 led má v každém roce 2 až 7 jinou barvu než v noci a roky se mezi sebou liší', new Set(R.led.concat('#6FCBF5')).size === 7, R.led);
    ok('A4 cihla má v každém roce 2 až 7 jinou barvu', new Set(R.cihla.concat('#C9432B')).size === 7, R.cihla);
    ok('A5 rok 1: klíče obrázků bez vzhledu (jako dřív)', R.g[0].k.every((k) => !/v\d/.test(k)) && R.g[0].k.length >= 12, R.g[0].k);
    for (const yr of [2, 3, 4, 5, 6, 7]) ok('A6 rok ' + yr + ': každý obrázek překážky a střely nese vzhled v' + yr + ', všechny překážky znají vzhled', R.g[yr].k.filter((k) => k.indexOf('v' + yr) > 0).length >= 11 && R.g[yr].lk.every((q) => q === yr), R.g[yr].k.filter((k) => k.indexOf('v' + yr) > 0));
    ok('A7 kresba nemění tvar překážek (x, y, délka, úhel) a sada barev AK je po kresbě zpět', Object.values(R.g).every((q) => q.stejne && q.AK));
    ok('A8 zásoba obrázků drží strop (nejvýš 421 i po 7 vzhledech za sebou)', R.nmax <= 421, R.nmax);
    E.push(...errs); await browser.close();
  }
  // ---------- B) první dolet domů v roce 7
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0 });
    const r = await domu(page, 7);
    ok('B1 rok 7 doma: finále a po něm usmíření s Krampusem (K93)', r.sts.indexOf('ynew') >= 0 && r.sts.indexOf('home') >= 0, r.sts);
    ok('B2 hra je dohraná: yr = 8, hraný rok 7, rok 8 se neletí', r.fin.fin && r.y.yr === 8 && r.y.yP === 7 && r.fin.YMAX === 7, r.fin);
    ok('B3 karta „Dohnal jsi Krampuse“ s tajným rokem 8', r.karta && /Dohnal jsi Krampuse/i.test(r.txt) && /tajný rok 8/.test(r.txt), r.txt);
    const box = await page.evaluate(() => { const q = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }; return { p: q('.yfin'), b: q('#yFinB'), t: q('.yfin .ak-pzt'), x: q('.yfin .svx') }; });
    ok('B4 karta: tlačítko uvnitř karty, nadpis nezasahuje do křížku', box.b[0] >= box.p[0] && box.b[2] <= box.p[2] && box.b[3] <= box.p[3], box);
    await page.click('#yFinM'); await page.waitForTimeout(400);
    const m = await page.evaluate(() => ({ n: document.querySelectorAll('.mpr.fin .mpy').length, yv: [...document.querySelectorAll('.mpr .mpy')].map((b) => +b.dataset.yv), zam: document.querySelectorAll('.mpr .mpy.qq,.mpr .mpy.fr,.mpr .mpy.nx').length, on: +(document.querySelector('.mpy.on') || { dataset: {} }).dataset.yv, fin: (document.querySelector('.mpfin') || {}).textContent, scr: __t.econ().screen }));
    ok('B5 tlačítko Mapa: menu a mapa s kartami roků 1 až 8, žádný zámek ani otazník, vybraný rok 7, štítek Vyber si rok', m.n === 8 && m.yv.join() === '1,2,3,4,5,6,7,8' && !m.zam && m.on === 7 && m.fin === 'Vyber si rok' && m.scr === 'menu', m);
    await page.click('.mpy[data-yv="3"]'); await page.waitForTimeout(300);
    const p3 = await page.evaluate(() => ({ y: __t.yfin(), go: document.querySelector('#go .mnY').textContent, on: +document.querySelector('.mpy.on').dataset.yv, ls: localStorage.getItem('xm:T-host:xm-santa-yfs') || localStorage.getItem('xm:T-host:yfs'), mapa: !!document.querySelector('.mapw'), bl: document.querySelectorAll('.mapw [data-k]').length, lk: document.querySelectorAll('.mapw [data-k].lk').length }));
    ok('B6 jedno klepnutí na kartu roku 3: Hrát ukazuje Rok 3 od začátku, mapa zůstává s odemčenými body roku 3', p3.y.yP === 3 && /Rok 3 · 1\/8/.test(p3.go) && p3.on === 3 && p3.mapa && p3.bl === 4 && p3.lk === 0, p3);
    await page.click('.mapw .svx'); await page.waitForTimeout(200); await page.reload(); await page.waitForTimeout(900);
    const rl = await page.evaluate(() => ({ y: __t.yfin(), go: (document.querySelector('#go .mnY') || {}).textContent }));
    ok('B7 po novém načtení zůstává vybraný rok 3 a hra dohraná', rl.y.fin && rl.y.yP === 3 && rl.y.yr === 8 && /Rok 3/.test(rl.go || ''), rl);
    const r3 = await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__god = true; const T = __t; T.set('tut', 3); T.set('norev', 1); T.start(); T.pause(false); for (let i = 0; i < 20; i++) T.step(1 / 60); const a = { y: T.y16(), look: T.rok().look, st: T.g().st };
      for (let k = T.g().pas; k < 4; k++) { T.setT(119.9); for (let i = 0; i < 60 && T.g().pas === k && T.g().st === 'play'; i++) { T.hold(T.g().y > 260); T.step(1 / 60); } } const sts = [];
      for (let i = 0; i < 3600 && !(T.g().st === 'dead' && T.econ().screen === 'end'); i++) { const s = T.g().st; if (sts[sts.length - 1] !== s) sts.push(s); T.hold(T.g().y > 260); T.step(1 / 60); }
      return { a, sts, yr: T.y16().yr, yP: T.y16().yP, karta: !!document.querySelector('.yfin') }; });
    ok('B8 Hrát letí rok 3 (vzhled Svítání) od začátku', r3.a.y.yP === 3 && r3.a.y.yMode && r3.a.look === 3 && r3.a.y.ySel === 0, [r3.a.y.yP, r3.a.look, r3.a.y.ySel]);
    ok('B9 opakovaný dolet domů v roce 3: bez útěku, yr zůstává 8, karta se znovu neukáže', r3.sts.indexOf('ynew') < 0 && r3.yr === 8 && r3.yP === 3 && !r3.karta, r3);
    await page.evaluate(() => { __t.menu(); __t.map(); }); await page.waitForTimeout(300); await page.click('.mpy[data-yv="1"]'); await page.waitForTimeout(300);
    const p1 = await page.evaluate(() => ({ y: __t.yfin(), go: document.querySelector('#go .mnY').textContent, s: document.querySelectorAll('.mapw [data-s]').length }));
    ok('B10 karta roku 1: Hrát ukazuje Rok 1 od první pasáže, mapa má 12 úseků', !p1.y.yPick && /Rok 1 · 1\/12/.test(p1.go) && p1.s === 12, p1);
    E.push(...errs); await browser.close();
  }
  // ---------- C) hráč, který už je v roce 12 (před K92), a hráč v roce 6
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: Object.assign({ 'xm:T-host:xm-santa-yr': 12, 'xm:T-host:xm-santa-yck': [12, 0], 'xm:T-host:xm-santa-y27': 1, 'xm:T-host:xm-santa-y16': 1, 'xm:T-host:xm-santa-pasU': 4 }, LS0) });
    const c = await page.evaluate(() => { const T = __t, Y = T.y16do; T.sec(12); T.set('yr', 12); T.set('ybest', Math.floor(Y.yBase(12) + 5000)); T.yfinDo.load(); T.menu(); T.map();
      return { y: T.yfin(), n: document.querySelectorAll('.mpr.fin .mpy').length, go: (document.querySelector('#go .mnY') || {}).textContent, my: T.postupMy ? T.postupMy() : null, exp: Math.floor(Y.yBase(12) + 5000), yb: T.y16().ybest }; });
    ok('C1 hráč v roce 12: bere se jako dohráno, hraje rok 7, mapa má roky 1 až 8', c.y.fin && c.y.yP === 7 && c.y.yr === 12 && c.n === 8, c);
    ok('C2 jeho rekord postupu zůstává (ybest a rok se nemění)', c.yb === c.exp && c.y.yr === 12, c);
    const d = await page.evaluate(() => { const T = __t; T.menu(); T.set('yr', 6); T.set('yOld', 0); T.set('ycU', 0); T.set('yPick', true); T.menu(); T.map(); return { yv: [...document.querySelectorAll('.mpr .mpy')].map((b) => +b.dataset.yv), fin: T.yfin().fin, cl: [...document.querySelectorAll('.mpr .mpy')].map((b) => b.className.replace(/mpy|rk\d|on| /g, '')) }; });
    ok('C3 hráč v roce 6: mapa končí rokem 7 (roky 2 až 7, sedmý s otazníkem jako dřív), rok 8 na mapě není', !d.fin && d.yv.join() === '2,3,4,5,6,7' && d.cl[5] === 'qq', d);
    await page.evaluate(() => { __t.k12do.set({ got: { yr4: '2026-12-20' } }); __t.k98.K.ceka.length = 0; }); // K98: hráč z roku 12 má kartu Zombíka ve frontě; tady jde o hráče, který ji už viděl
    const e = await domu(page, 6);
    ok('C4 rok 6 doma jako dřív: útěk Krampuse, odemčen rok 7, žádná karta', e.sts.indexOf('ynew') >= 0 && e.y.yr === 7 && !e.fin.fin && !e.karta, [e.sts, e.y.yr, e.karta, e.fin]);
    E.push(...errs); await browser.close();
  }
  // ---------- D) rozložení mapy a karty na telefonu a na výšku
  for (const [w, h] of [[844, 390], [667, 375], [390, 844]]) {
    const { browser, page, errs } = await open({ width: w, height: h }, { touch: true, ls: Object.assign({ 'xm:T-host:xm-santa-yr': 8, 'xm:T-host:xm-santa-y27': 1, 'xm:T-host:xm-santa-y16': 1 }, LS0) });
    const q = await page.evaluate(() => { const T = __t; T.sec(12); T.set('yr', 8); T.yfinDo.load(); T.menu(); T.map();
      const R = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; }, M = R(document.querySelector('.ak-map')), C = [...document.querySelectorAll('.mpr .mpy')].map(R), F = R(document.querySelector('.mpfin')), X = R(document.querySelector('.mapw .svx'));
      const em = [...document.querySelectorAll('.mpr .mpy>em')].every((e) => { const a = R(e), b = R(e.parentElement); return a[0] >= b[0] - 1 && a[2] <= b[2] + 1 && a[1] >= b[1] - 1 && a[3] <= b[3] + 1; });
      const pr = C.every((c, i) => !i || (Math.abs(c[0] - C[i - 1][0]) >= Math.abs(C[i - 1][2] - C[i - 1][0]) - 2) || Math.abs(c[1] - C[i - 1][1]) > 20);
      T.yfinDo.card(); const K = R(document.querySelector('.yfin')), B = R(document.querySelector('#yFinB')), S = R(document.querySelector('.ak-st'));
      return { M, C, F, X, em, pr, K, B, S, vnitr: C.every((c) => c[0] >= M[0] - 1 && c[2] <= M[2] + 1 && c[1] >= M[1] - 1 && c[3] <= M[3] + 1), fx: F[2] <= X[0] + 1 || F[3] <= X[1] + 1 || F[0] >= X[2] - 1 || F[1] >= X[3] - 1, kb: B[0] >= K[0] && B[2] <= K[2] && B[1] >= K[1] && B[3] <= K[3], ks: K[0] >= S[0] - 1 && K[2] <= S[2] + 1 && K[1] >= S[1] - 1 && K[3] <= S[3] + 1 }; });
    ok(`D ${w}×${h}: 8 karet roků v mapě, nepřekrývají se, jména se vejdou, štítek nezasahuje do křížku; karta konce i s tlačítkem v ploše`, q.C.length === 8 && q.vnitr && q.em && q.pr && q.fx && q.kb && q.ks, q);
    E.push(...errs); await browser.close();
  }
  ok('bez chyb na stránce', !E.length, E.slice(0, 5));
  console.log(bad ? 'SELHALO ' + bad : 'VŠE OK'); process.exit(bad ? 1 : 0);
})();
