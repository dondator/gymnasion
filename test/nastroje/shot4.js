// Obrázky kroku 4: node shot4.js [složka]. Obchod (4 záložky) ve třech velikostech, sloty v menu,
// nabídka druhé šance, výbuch bomby, upuštěný pytel a měřič bonusu v HUD.
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir();
const only = process.argv[3] || '';
const VP = [['1280', { width: 1280, height: 720 }], ['844', { width: 844, height: 390 }], ['667', { width: 667, height: 375 }]];
(async () => {
  for (const [vn, vp] of VP) {
    const { browser, page, errs } = await open(vp, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
    const shot = async (name) => { if (only && name.indexOf(only) < 0) return; await page.waitForTimeout(120); await page.screenshot({ path: `${OUT}/k4-${name}-${vn}.png` }); };
    const ev = (f, a) => page.evaluate(f, a);
    // obchod: rozehraný hráč ve 3. kapitole
    await ev(() => { const T = window.__t; T.set('nFl', 30); T.sec(7); T.bank(1250); T.set('upl', { mag: 3, x2: 1, sled: 5, gval: 2 }); T.k4do.shop('up'); });
    await shot('obchod-vylepseni');
    await ev(() => { const T = window.__t; T.k4do.oneBuy('head'); T.k4do.shop('one'); });
    await shot('obchod-nalet');
    await ev(() => { const T = window.__t; T.set('gad', 'cap'); T.bank(2100); T.k4do.shop('gad'); });
    await shot('obchod-gadgety');
    await ev(() => window.__t.k4do.shop('char'));
    await page.waitForTimeout(300);
    await shot('obchod-postavy');
    await ev(() => window.__t.k4do.shop('rocket'));
    await page.waitForTimeout(300);
    await shot('obchod-pohony');
    // začátečník po prvním letu: zamčené záložky
    await ev(() => { const T = window.__t; T.k4do.oneBack('head'); T.set('gad', null); T.set('nFl', 1); T.sec(0); T.bank(180); T.set('upl', {}); T.k4do.shop('up'); });
    await shot('zamceno-vylepseni');
    await ev(() => window.__t.k4do.shop('gad'));
    await shot('zamceno-gadgety');
    await ev(() => window.__t.k4do.shop('one'));
    await shot('zamceno-nalet');
    await ev(() => window.__t.k4do.shop('char'));
    await shot('zamceno-postavy');
    // menu se sloty (2. kapitola)
    await ev(() => { const T = window.__t; T.sec(4); T.bank(900); T.set('gad', 'bomb'); T.k4do.oneBuy('head'); T.menu(); });
    await shot('menu-sloty');
    await ev(() => window.__t.k4do.oneBack('head'));
    // let: měřič, druhá šance, bomba, pytel
    const fly = (o) => ev((o) => {
      const T = window.__t; window.__god = false; T.set('tut', 3); T.set('norev', !o.rev); T.set('gad', o.gad || null); T.set('upl', o.upl || {}); T.sec(o.sec || 0); T.bank(o.bank || 0); T.pause(false); T.start();
      T.k5set({ obs: [], prs: [], rows: {}, nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 });
      for (let i = 0; i < 40; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 280); T.step(1 / 60); }
      if (o.gifts) { const G = T.g(); T.k5set({ prs: Array.from({ length: o.gifts }, (_, i) => ({ x: G.PX + 30 + i * 12, y: G.y, c: i % 3, r: 0, z: 0 })) }); for (let i = 0; i < 50; i++) { const G2 = T.g(); T.hold(G2.y + G2.vy * 0.13 > 280); T.step(1 / 60); } }
      if (o.hit) { const G = T.g(); T.k5set({ obs: [{ k: 'cc', x: G.PX + 40, y: G.y, len: 150, a: 1.2, spin: 0 }] }); for (let i = 0; i < 60 && T.g().st === 'play' && T.g().obs.length && T.k4().invT <= 0; i++) T.step(1 / 60); for (let i = 0; i < (o.after || 0); i++) T.step(1 / 60); }
      T.draw();
    }, o);
    await fly({ gifts: 17, upl: { met: 2 } });
    await shot('hud-meric');
    await fly({ gifts: 9, hit: 1, rev: 1, bank: 640 });
    await page.waitForTimeout(700);
    await shot('druha-sance');
    await ev(() => { window.__t.k4do.revEnd(false); });
    await fly({ gad: 'bomb', sec: 3, hit: 1, after: 6 });
    await shot('bomba-1');
    await ev(() => { const T = window.__t; for (let i = 0; i < 12; i++) T.step(1 / 60); T.draw(); });
    await shot('bomba-2');
    await fly({ gad: 'bag2', sec: 3, gifts: 14, hit: 1, after: 10 });
    await shot('pytel');
    if (errs.length) console.log(vn, 'chyby:', errs);
    await browser.close();
  }
  console.log('obrázky: ' + OUT + '/k4-*.png');
})();
