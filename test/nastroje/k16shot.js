// K16 + K27 (ycU v půlkách kapitol): obrázky roků – mapa (rok 1–4, přepínač), menu se štítkem místa, banner a HUD v letu (rok 2 a 3), obrazovka po letu v roce 2.
// node k16shot.js složka ['{"vps":[[1280,720],[844,390],[390,844]],"only":"map,menu,fly,end"}']
// K18: mapa roku 7 s pruhem „nejdál“ (170 s z 480), end2-a = pruh bloků se plní (díl po dílu), end2 = konec
const { open } = require('./h.js');
const dir = process.argv[2] || '/tmp';
const cfg = Object.assign({ vps: [[1280, 720], [844, 390], [390, 844]] }, JSON.parse(process.argv[3] || '{}'));
const want = (k) => !cfg.only || cfg.only.split(',').includes(k);
(async () => {
  for (const [w, h] of cfg.vps) {
    const touch = w < 1000, tag = w + 'x' + h;
    const { browser, page, errs } = await open({ width: w, height: h }, { touch, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
    const shot = (n) => page.screenshot({ path: `${dir}/k16-${n}-${tag}.png` });
    const setY = (yr, c, sel) => page.evaluate(([yr, c, sel]) => { const T = __t; T.sec(yr >= 2 ? 12 : 5); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', c); T.set('yPick', yr >= 2); if (yr >= 2) T.y16do.yStartSet(sel == null ? c : sel); }, [yr, c, sel]);
    if (want('map')) {
      for (const [yr, c] of [[1, 0], [2, 3], [3, 4], [4, 4], [5, 4], [7, 0]]) { await setY(yr, c); if (yr === 7) await page.evaluate(() => __t.set('ybest', __t.y16do.yBase(7) + __t.y16do.yRate(7) * 170)); await page.evaluate(() => { __t.menu(); __t.map(); }); await page.waitForTimeout(350); await shot(`map${yr}`); }
      await setY(3, 4); await page.evaluate(() => { __t.menu(); __t.map(1); }); await page.waitForTimeout(300); await shot('map3-rok1');
    }
    if (want('menu')) for (const [yr, c] of [[2, 3], [3, 4]]) { await setY(yr, c); await page.evaluate(() => __t.menu()); await page.waitForTimeout(450); await shot(`menu${yr}`); }
    // let: banner (0,7 s po startu) a HUD (po 20 s)
    if (want('fly')) for (const [yr, c, sel] of [[2, 3, 3], [3, 4, 0], [4, 0, 0], [5, 0, 0], [7, 0, 0]]) {
      await setY(yr, c, sel);
      await page.evaluate(() => { window.__god = true; window.__frz = true; const T = __t; T.set('tut', 3); T.set('norev', 1); T.start(); for (let i = 0; i < 42; i++) { T.hold(T.g().y > 300); T.step(1 / 60); } T.draw(); T.post(); });
      await page.waitForTimeout(100); await shot(`ban${yr}`);
      await page.evaluate(() => { const T = __t; T.setT(100); for (let i = 0; i < 60 * 25; i++) { T.hold(T.g().y + T.g().vy * 0.13 > 300); T.step(1 / 60); } T.draw(); T.post(); });
      await page.waitForTimeout(100); await shot(`hud${yr}`);
    }
    // po letu v roce 2 (pád ve Velkoměstě)
    if (want('end')) {
    await setY(2, 3, 3);
    await page.evaluate(() => { window.__frz = false; window.__god = false; const T = __t; T.start(); T.setT(70); for (let i = 0; i < 60 * 60 && T.g().st === 'play'; i++) { T.hold(false); T.step(1 / 60); } });
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(650); await shot('end2-a'); await page.waitForTimeout(2850); await shot('end2');
    await setY(3, 0, 0);
    await page.evaluate(() => { const T = __t; window.__god = false; T.start(); T.setT(60); for (let i = 0; i < 60 * 60 && T.g().st === 'play'; i++) { T.hold(false); T.step(1 / 60); } });
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(3500); await shot('end3');
    }
    console.log(tag, 'chyby:', JSON.stringify(errs));
    await browser.close();
  }
})();
