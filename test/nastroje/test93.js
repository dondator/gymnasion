// K93: tajný rok 8 (vteřiny), usmíření na konci roku 7, křídla na zemi. node test93.js
const { open } = require('./h.js');
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : '  ' + JSON.stringify(x))); };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 }, wait: 700 });
  await page.evaluate(() => { const T = window.__t; T.set('nFl', 60); T.sec(12); T.set('norev', 1); T.set('tut', 3); window.__run = (f, n = 40000) => { while (n-- > 0 && !f()) T.step(1 / 60); }; });
  const a = await page.evaluate(() => { const T = window.__t; T.set('yr', 7); T.set('yPick', true); T.menu(); T.map(); const n7 = document.querySelectorAll('.mpy').length, r8 = !!document.querySelector('.mpy[data-yv="8"]'); T.yfinDo.pick(8); return { n7, r8, yP: T.yfin().yP }; });
  ok('1 před dohráním roku 7 není rok 8 v mapě vidět ani nejde vybrat', !a.r8 && a.yP === 7, a);
  const b = await page.evaluate(() => {
    const T = window.__t; T.set('yr', 8); T.yfinDo.pick(8); T.bank(5000); T.k4do.oneBuy('sh'); T.menu(); T.map(8);
    const o = { karet: document.querySelectorAll('.mpy').length, r8: !!document.querySelector('.r8m') };
    T.yfinDo.pick(2); const koupil = T.k4do.oneBuy('sh'); T.yfinDo.pick(8); T.menu(); T.start(); o.koupil = koupil; o.sh = T.k4().shield; o.one = T.k4().ONE.sh; o.fly = T.r8().fly; o.z = T.r8().z; o.R3z = T.r8().R3z; return o; });
  ok('2 po dohrání 8 karet a karta tajného roku', b.karet === 8 && b.r8, b);
  ok('3 let v roce 8: štít na start neplatí a zůstane na příště', b.fly && b.koupil && b.sh === 0 && b.one === 1, b);
  ok('4 čtyři různé vzhledy krajin, každá svůj', new Set(b.z).size === 4 && b.z.every((q, i) => [0, 1, 2].every((k) => b.R3z[3 * i + k] === q)), b);
  const c = await page.evaluate(() => { const T = window.__t, o = []; window.__god = true; let l = -1; window.__run(() => { const r = T.r8(), n = Math.floor(r.T / 10); if (n !== l) { l = n; const g = T.g(); o.push([Math.round(r.T), g.pas, r.k, +r.dn.toFixed(2), Math.round(T.y16do.yV()), r.yrG, r.z[g.pas], T.k32().on]); } return r.T > 250 || T.g().st !== 'play'; }); return { o, st: T.g().st }; });
  ok('5 krajiny po 30 s dokola, let nekončí doma', c.st === 'play' && c.o.every((q) => q[1] === Math.floor(q[0] / 30) % 4 && q[2] === Math.floor(q[0] / 120)), c);
  ok('6 hustota i rychlost jen rostou', c.o.every((q, i) => !i || (q[3] > c.o[i - 1][3] && q[4] >= c.o[i - 1][4])), c.o);
  ok('7 mimo přechod se kreslí vzhledem své krajiny', c.o.every((q) => q[7] || q[5] === q[6]), c.o);
  const d = await page.evaluate(() => { const T = window.__t, y0 = T.y16().ybest; window.__god = false; window.__run(() => T.g().st !== 'play'); const s = Math.floor(T.r8().T); for (let i = 0; i < 200; i++) T.step(1 / 60); return { s, res: T.r8().res, ls: JSON.parse(localStorage.getItem('xm:T-host:r8')), yr: T.y16().yr, p: T.postup.sc(Math.floor(T.y16do.yBase(8) + T.y16do.yRate(8) * 43.5)), t: document.querySelector('.r8h') && document.querySelector('.r8h').textContent }; });
  ok('8 po letu vteřiny a uložený rekord, rok se nezmění', d.res && d.res.s === d.s && d.ls === d.s && d.yr === 8 && d.t && d.t.includes(d.s + ' s'), d);
  ok('9 žebříček: skóre roku 8 se čte jako vteřiny (43 s)', d.p.N === 8 && d.p.s8 === 43, d.p);
  const v = await page.evaluate(() => { const T = window.__t, o = []; for (let i = 0; i < 12; i++) { T.start(); o.push(T.r8().z.join()); } return new Set(o).size; });
  ok('10 vzhledy se losují při každém letu', v > 6, v);
  const m = await page.evaluate(() => { const T = window.__t; T.set('yr', 7); T.set('yOld', 0); T.set('yPick', true); T.scene('y', 0); const L = new Set(); window.__run(() => { L.add(T.scT().st); return T.scT().st === 'dead'; }, 3000); return { L: [...L], yr: T.y16().yr, k: !!document.querySelector('#yFinB') }; });
  ok('11 konec roku 7: finále, usmíření, karta s tajným rokem 8', m.L.join() === 'home,ynew,dead' && m.yr === 8 && m.k, m);
  const n = await page.evaluate(() => { document.querySelector('#yFinB').click(); return { r: window.__t.r8().fly, st: window.__t.g().st }; });
  ok('12 tlačítko na kartě spustí rok 8', n.r && n.st === 'play', n);
  const x = await page.evaluate(() => { const T = window.__t; T.menu(); T.yfinDo.pick(3); T.start(); const r = T.r8().fly; T.menu(); T.k21do.pre(); T.k21do.go(); return { r, rm: T.k21().fly, r8: T.r8().fly }; });
  ok('13 po roce 8 zase běžný rok i Rudý měsíc', !x.r && x.rm && !x.r8, x);
  const w = await page.evaluate(() => {
    const T = window.__t, K = () => T.wing93(), kr = (h, n) => { T.hold(h); for (let i = 0; i < n; i++) T.step(1 / 60); };
    window.__god = true; T.menu(); T.set('yPick', false); T.sec(12, 0); T.start(); kr(false, 5); const o = {}, a = K();
    kr(true, 3); kr(false, 60); o.jedno = K() - a; const b = K(); kr(false, 60); o.klid = K() - b;
    kr(true, 3); kr(false, 5); kr(true, 3); kr(false, 90); o.dvakrat = +(K() - b).toFixed(3); const c = K();
    for (let i = 0; i < 4; i++) { kr(true, 2); kr(false, 2); } kr(false, 120); o.rychle = +(K() - c).toFixed(3); const d = K();
    kr(true, 120); o.drzi = +(K() - d).toFixed(2); kr(false, 60); o.cele = K() % 1; return o; });
  ok('14 křídla: klepnutí = jedno mávnutí a klid, dvě klepnutí = dvě, držení mává dál, konec vždy v klidu', w.jedno === 1 && w.klid === 0 && w.dvakrat === 2 && w.rychle >= 2 && w.rychle <= 3 && w.drzi > 3.5 && w.drzi < 5.5 && w.cele === 0, w);
  const q = await page.evaluate(() => {
    const T = window.__t, o = {}; T.k17do.own(['char:rytir', 'rocket:draci', 'rocket:delo', 'trail:stars']);
    const let1 = (r, t) => { window.__god = true; T.menu(); T.k17do.sel({ char: 'rytir', rocket: r, trail: t, v: {} }); T.start(); T.hold(false); for (let i = 0; i < 60; i++) T.step(1 / 60); const v = []; T.hold(true); for (let i = 0; i < 4; i++) T.step(1 / 60); T.hold(false); for (let i = 0; i < 14; i++) T.step(1 / 60); return T.parts().map((p) => p.sh); };
    o.v = let1('draci', 'stars'); o.n = let1('draci', 'none'); o.r = let1('rk', 'none'); o.has = T.k17().sel.trail === 'none'; return o; });
  ok('15 K95: jedno mávnutí = jeden poryv (3 obloučky), žádné hvězdičky, i s Bez stopy; raketa s Bez stopy nic', [q.v, q.n].every((l) => l.filter((x) => x === 'wv').length === 3 && !l.includes('*')) && !q.r.length && q.has, q);
  ok('16 bez chyb na stránce', !errs.length, errs);
  await browser.close(); console.log(bad ? 'FAIL ' + bad : 'VŠE OK'); process.exit(bad ? 1 : 0);
})();
