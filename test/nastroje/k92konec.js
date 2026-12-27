// K92-roky: obrázky konce hry po 7. roce: karta „Pokračování brzy“ (skutečný dolet domů v roce 7), mapa a menu dohraného hráče,
// Rudý měsíc kolo 6 a 7. node k92konec.js [složka] ['{"vp":[[1280,720],[844,390]],"rm":[6,7]}']
const fs = require('fs'), { open } = require('./h.js');
const OUT = process.argv[2] || '/home/claude/out/k92/roky', A = Object.assign({ vp: [[1280, 720], [844, 390]], rm: [6, 7], karta: 1 }, JSON.parse(process.argv[3] || '{}'));
fs.mkdirSync(OUT, { recursive: true });
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 };
// doletí domů v roce yr (nesmrtelný, čas kapitol přeskočený) a projde finále až na obrazovku po letu; vrací stavy cestou
const domu = (page, yr) => page.evaluate((yr) => {
  window.requestAnimationFrame = () => 0; window.__god = true; const T = __t, sts = [];
  T.sec(12); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 0); T.set('yPick', true); T.set('tut', 3); T.set('norev', 1); T.set('upl', {});
  T.y16do.yStartSet(0); T.start(); T.pause(false);
  for (let k = 0; k < 4; k++) { T.setT(119.9); for (let i = 0; i < 60 && T.g().pas === k && T.g().st === 'play'; i++) { T.hold(T.g().y > 260); T.step(1 / 60); } }
  for (let i = 0; i < 60 * 60 && !(T.g().st === 'dead' && T.econ().screen === 'end'); i++) { const s = T.g().st; if (sts[sts.length - 1] !== s) sts.push(s); T.hold(T.g().y > 260); T.step(1 / 60); }
  return { sts, y: T.y16(), fin: T.yfin(), karta: !!document.querySelector('.yfin'), txt: (document.querySelector('.yfin') || {}).innerText };
}, yr);
module.exports = { domu };
if (require.main === module) (async () => {
  for (const [w, h] of A.vp) {
    const nm = w === 1280 ? '' : '-' + w;
    if (A.karta) {
      const { browser, page, errs } = await open({ width: w, height: h }, { touch: w < 1000, ls: LS0 });
      const r = await domu(page, 7); console.log('dolet rok 7', w, JSON.stringify(r).slice(0, 400));
      await page.waitForTimeout(600); await page.screenshot({ path: `${OUT}/pokracovani-brzy${nm}.png` });
      await page.click('#yFinB'); await page.waitForTimeout(500); await page.screenshot({ path: `${OUT}/mapa-po-dohrani${nm}.png` });
      await page.click('.mpy[data-yv="3"]'); await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/mapa-po-dohrani-vybran-rok-3${nm}.png` });
      await page.click('.mapw .svx'); await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/menu-po-dohrani-rok-3${nm}.png` });
      if (errs.length) console.log('CHYBY', errs.slice(0, 5)); await browser.close();
    }
  }
  for (const k of A.rm) {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0 });
    const r = await page.evaluate((k) => {
      let s = 77; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
      window.requestAnimationFrame = () => 0; window.__god = window.__frz = true; const T = __t; T.sec(12); T.set('yr', 3); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('k21on', true);
      T.k21do.set({ k }); T.k21do.go(); T.pause(false); T.k21do.set({ k });
      for (let i = 0; i < 60 * 40; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 250); T.step(1 / 60); if (i % 6 === 0) T.draw(); if (i > 500 && G.obs.some((o) => !o.gone && o.x > 420 && o.x < 800)) break; }
      for (let i = 0; i < 6; i++) T.draw();
      return [T.k21().k, T.rok().look, T.ak().k.filter((q) => /v\d/.test(q)).length];
    }, k);
    await page.waitForTimeout(300); await page.evaluate(() => __t.draw()); await page.screenshot({ path: `${OUT}/rudy-mesic-kolo-${k}.png` }); console.log('Rudý měsíc kolo', k, JSON.stringify(r), errs.slice(0, 3)); await browser.close();
  }
})();
