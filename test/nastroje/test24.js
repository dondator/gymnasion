// K24: sáně se sobem – dosah spřežení, rozbití překážky na kusy, pahýl, dárek, přílet a odlet. node test24.js
const { open } = require('./h.js');
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else { nBad++; console.log('SELHALO: ' + t, x === undefined ? '' : JSON.stringify(x).slice(0, 300)); } };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 }, wait: 600 });
  // doletí k překážce druhu k (v dosahu výšky), zapne saně a krokuje, dokud se nerozbije
  const run = (sec, k, low, sh) => page.evaluate(([sec, k, low, sh]) => {
    const T = window.__t;
    window.__god = false; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(sec); T.pause(false); T.start();
    window.__fx.setLowFx(!!low);
    window.__god = true;
    const want = (G) => G.obs.find((o) => o.k === k && !o.bob && !o.spin && !o.mg && o.x > G.PX + (sh ? 150 : 330) && o.x < G.PX + (sh ? 210 : 390) &&
      (k === 'ch' ? Math.abs(o.y - o.len / 2 + 40 - G.y) < 45 : k === 'ic' ? G.y < o.y + o.len / 2 && G.y > 70 : Math.abs(o.y - G.y) < 50));
    let o = null;
    for (let i = 0; i < 300 * 60 && !o; i++) {
      const G = T.g(), p = G.prs.find((q) => q.x > G.PX + 20 && q.x < G.PX + 260), ty = p ? p.y : 300;
      T.hold(G.y + G.vy * 0.13 > ty); T.step(1 / 60);
      if (i > 200) o = want(T.g());
    }
    if (!o) return { found: false };
    window.__god = false;
    const gb0 = T.gb().smash, y0 = T.g().y;
    if (sh) { T.give('shield'); T.step(1 / 60); } else T.k13do.set({ sledT: 5 });
    const sh0 = T.g().shield;
    let brkX = null, n = 0, uIn = null;
    for (let i = 0; i < 90; i++) {
      T.hold(T.g().y + T.g().vy * 0.13 > y0); T.step(1 / 60);
      if (i === 2) uIn = T.sl().SL.u;
      if (brkX == null && (o.brk || o.gone)) { brkX = o.x - T.g().PX; n = T.sl().n; break; }
    }
    const a = { found: true, sh0, sh1: T.g().shield, brkX, n, brk: !!o.brk, gone: !!o.gone, uIn, gb: T.gb().smash - gb0, st: T.state().st, sledT: T.g().sledT };
    // pahýlem se dá proletět i bez saní
    T.draw(); T.post();
    return a;
  }, [sec, k, low, sh]);
  let r = await run(1, 'ch');
  ok('komín: nalezen a rozbit', r.found && r.brkX != null, r);
  ok('komín: rozbil ho už sob (dál než 120 před Santou)', r.brkX > 120, r);
  ok('komín: zůstal pahýl, ne zmizení', r.brk && !r.gone, r);
  ok('komín: úlomky a letící dárek', r.n >= 12, r);
  ok('komín: právě jeden dárek do pytle', r.gb === 1, r);
  ok('přílet sobů běží (0 < u < 1) a hra pokračuje', r.uIn > 0 && r.uIn < 1 && r.st === 'play', r);
  // konec bonusu: odlet spřežení, pahýl nezabíjí
  const e = await page.evaluate(() => {
    const T = window.__t; window.__god = false;
    const o = T.g().obs.find((q) => q.brk); if (o) o.x = T.g().PX + 40;
    T.k13do.set({ sledT: 0.03 }); T.step(1 / 60); T.step(1 / 60); T.step(1 / 60);
    const out = !!T.sl().SL.out, inv = T.g().invT;
    T.k15do.inv(0);
    for (let i = 0; i < 8; i++) T.step(1 / 60);
    const st = T.state().st; window.__god = true;
    for (let i = 0; i < 60; i++) T.step(1 / 60);
    return { out, inv, st, stump: !!o, outEnd: !!T.sl().SL.out };
  });
  ok('konec saní: spřežení odlétá a Santa je chvíli nezranitelný', e.out && e.inv > 1, e);
  ok('pahýl komína nezabíjí ani bez saní', e.stump && e.st === 'play', e);
  ok('odlet skončí do sekundy', !e.outEnd, e);
  r = await run(1, 'ic');
  ok('rampouch: rozbit o soba, zůstal pahýl u stropu', r.found && r.brk && r.brkX > 120 && r.gb === 1, r);
  r = await run(2, 'cc');
  ok('cukrová hůl: zmizí celá na kusy', r.found && r.gone && !r.brk && r.n >= 8 && r.gb === 1, r);
  r = await run(1, 'ch', true);
  ok('méně efektů: výrazně méně kusů (nejvýš 8)', r.found && r.brk && r.n >= 1 && r.n <= 8, r);
  r = await run(1, 'ch', false, true);
  ok('štít bez saní: komín se rozbije na kusy a zůstane pahýl, hra pokračuje', r.found && r.brk && r.n >= 8 && r.st === 'play' && r.sh0 > 0 && !r.sh1 && r.gb === 0 && r.brkX < 80, r);
  ok('bez chyb na stránce', errs.length === 0, errs.slice(0, 3));
  await browser.close();
  console.log(nBad ? 'SELHALO ' + nBad + ' (OK ' + nOk + ')' : nOk + ' OK');
  process.exit(nBad ? 1 : 0);
})();
