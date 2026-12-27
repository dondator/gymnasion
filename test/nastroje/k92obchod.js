// K92: obrázky obchodu s výběrem barvy pohonu a letu s novými pohony. node k92obchod.js [složka]
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir();
(async () => {
  let bad = 0;
  for (const [w, h] of [[1280, 720], [844, 390], [667, 375], [390, 844]]) {
    for (const novy of [0, 1]) {
      if (novy && w === 390) continue;
      const { browser, page, errs } = await open({ width: w, height: h }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, q: novy ? '?obchod=novy' : '?obchod=stary', wait: 600, touch: w < 1000 });
      const shot = async (n) => { await page.waitForTimeout(350); await page.screenshot({ path: `${OUT}/obchod${novy ? '-satna' : ''}-${n}-${w}x${h}.png` }); };
      await page.evaluate(() => { const T = window.__t; T.set('nFl', 30); T.sec(7); T.bank(60000); T.k17do.own(['rocket:jet', 'rocket:wing', 'char:rytir', 'rocket:draci', 'v:rocket:rk:modra']); T.k4do.shop('rocket'); });
      await page.evaluate(() => document.querySelector('.sh-cd[data-i="rk"]').click());
      await page.evaluate(() => document.querySelector('.sh-vb[data-v="fialova"]').click());
      await shot('barva-raketa');
      await page.evaluate(() => { document.querySelector('.sh-cd[data-i="draci"]').click(); });
      await page.evaluate(() => { __t.k17do.sel({ char: 'rytir' }); document.querySelector('.sh-vb[data-v="cerna"]').click(); });
      await shot('barva-draci');
      if (w === 1280) {
        await page.evaluate(() => document.querySelector('.sh-cd[data-i="delo"]').click());
        await shot('delo');
      }
      const ov = await page.evaluate(() => { const r = document.querySelector('.sh-root').getBoundingClientRect(); const o = []; document.querySelectorAll('.sh-vb,.sh-act,#actB,.sh-vn,.sh-pn,.k17tg,.stG').forEach((e) => { const b = e.getBoundingClientRect(); if (b.width && (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1)) o.push(e.className); }); return o; });
      if (ov.length || errs.length) { bad++; console.log('CHYBA', w, h, novy, ov, errs); }
      await browser.close();
    }
  }
  console.log(bad ? 'SELHALO ' + bad : 'obchod bez chyb');
})();
