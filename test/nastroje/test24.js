// K24: sáně se sobem – dosah spřežení, rozbití překážky na kusy, pahýl, dárek, přílet a odlet. node test24.js
const { open } = require('./h.js');
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else { nBad++; console.log('SELHALO: ' + t, x === undefined ? '' : JSON.stringify(x).slice(0, 300)); } };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 }, wait: 600 });
  // K35: dřív nestálé (semínko letu = čas). Teď pevné semínko (Date.now) i Math.random a překážka se
  // vybírá jen bez bonusů, které bot cestou sebral: „štítovou“ překážku dřív občas rozbily dobíhající saně, ne štít. Když překážka v kapitole nepřijde, další semínko.
  // SEEDS=n projede každou zkoušku n různými semínky (kontrola stálosti).
  let sdN = 1;
  const seedSet = (n) => page.evaluate((n) => { let s = n * 7919 + 5; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); Date.now = () => 1700000000000 + n * 397; }, n);
  const run = async (...a) => { for (let i = 0; i < 12; i++) { await seedSet(sdN++); const r = await run1(...a); if (r.found) return r; } return { found: false }; };
  // doletí k překážce druhu k (v dosahu výšky), zapne saně a krokuje, dokud se nerozbije
  const run1 = (sec, k, low, sh) => page.evaluate(([sec, k, low, sh]) => {
    const T = window.__t;
    window.__god = false; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(sec); T.pause(false); T.start();
    window.__fx.setLowFx(!!low);
    window.__god = true;
    // v klidné výšce (|vy| < 200), jinak bot komín přeletí nebo na něj podle pravidel dosedne
    const want = (G) => Math.abs(G.vy) < 200 && G.obs.find((o) => o.k === k && !o.bob && !o.spin && !o.mg && o.x > G.PX + (sh ? 150 : 330) && o.x < G.PX + (sh ? 210 : 390) &&
      (k === 'ch' ? G.y > o.y - o.len / 2 + 30 && G.y < o.y - o.len / 2 + 85 : k === 'ic' ? G.y < o.y + o.len / 2 && G.y > 70 : Math.abs(o.y - G.y) < 25) &&
      // osamocená překážka: nic jiného se cestou k ní nesmí rozbít (brána, řetěz, koule)
      !G.balls.length && !G.obs.some((q) => q !== o && q.x > G.PX - 60 && q.x < o.x + 260) && !window.__k6.g().lcs.some((c) => c.x > G.PX - 200 && c.x < o.x + 300));
    let o = null;
    for (let i = 0; i < 300 * 60 && !o; i++) {
      const G = T.g(), p = G.prs.find((q) => q.x > G.PX + 20 && q.x < G.PX + 260);
      // K70: bot míří do výšky nejbližší překážky hledaného druhu. Dřív letěl jen po dárcích (jinak ve výšce 300) a do okna výšky se trefil náhodou;
      // od K57 (lehčí začátek roku 1: komíny a rampouchy na 65 % délky, řady dárků dál od země a stropu) už nikdy – komín končil pod ním, rampouch nad ním.
      const t = G.obs.find((q) => q.k === k && !q.bob && !q.spin && !q.mg && q.x > G.PX + (sh ? 150 : 330) && q.x < G.PX + 1100);
      const ty = t ? (k === 'ch' ? t.y - t.len / 2 + 57 : k === 'ic' ? Math.max(85, t.y + t.len / 2 - 30) : t.y) : p ? p.y : 300;
      T.hold(G.y + G.vy * 0.13 > ty); T.step(1 / 60);
      if (T.g().st !== 'play') break; // konec kapitoly
      const Q = T.g();
      // jen v čistém stavu: žádné cestou sebrané bonusy ani úlomky po nich
      if (i > 200 && !T.sl().n && !Q.shield && !(Q.sledT > 0) && !(Q.invT > 0)) o = want(Q);
    }
    if (!o) return { found: false };
    window.__god = false;
    T.k13do.set({ pus: [] });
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
  for (let i = 0; i < +(process.env.SEEDS || 0); i++)
    for (const [n, a, f] of [['komín', [1, 'ch'], (r) => r.brk && !r.gone && r.brkX > 120 && r.n >= 12 && r.gb === 1], ['rampouch', [1, 'ic'], (r) => r.brk && r.brkX > 120 && r.gb === 1],
      ['hůl', [2, 'cc'], (r) => r.gone && !r.brk && r.n >= 8 && r.gb === 1], ['úsporně', [1, 'ch', true], (r) => r.brk && r.n >= 1 && r.n <= 8],
      ['štít', [1, 'ch', false, true], (r) => r.brk && r.n >= 8 && r.st === 'play' && r.sh0 > 0 && !r.sh1 && r.gb === 0 && r.brkX < 80]]) { r = await run(...a); ok('semínko ' + (sdN - 1) + ' ' + n, r.found && f(r), r); }
  ok('bez chyb na stránce', errs.length === 0, errs.slice(0, 3));
  await browser.close();
  console.log(nBad ? 'SELHALO ' + nBad + ' (OK ' + nOk + ')' : nOk + ' OK');
  process.exit(nBad ? 1 : 0);
})();
