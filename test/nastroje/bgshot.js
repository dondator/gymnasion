// Obrázky pozadí všech 12 úseků v letu: node bgshot.js [složka] ['{"secs":[0,1],"t":14,"vp":[1280,720],"low":[0,1]}']
// Ukládá bg-<úsek>[-low][-<šířka>].png. Hru krokuje ručně v režimu bez nárazů.
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir();
const A = JSON.parse(process.argv[3] || '{}');
(async () => {
  let bad = 0;
  for (const vp of A.vps || [A.vp || [1280, 720]])
    for (const low of A.low || [0, 1]) {
      const { browser, page, errs } = await open({ width: vp[0], height: vp[1] }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:lowfx': !!low }, wait: 600 });
      for (const sec of A.secs || [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) {
        await page.evaluate(([sec, tt]) => {
          const T = window.__t; let s = 99 + sec; Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
          window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(sec); T.pause(false); T.start(); T.step(1 / 60); T.draw(); // první kreslení hned, ať se úsek neprolíná s předchozím
          for (let i = 0; i < tt * 60; i++) {
            const G = T.g(); if (G.st !== 'play') break;
            const p = G.prs.find((q) => q.x > G.PX + 20 && q.x < G.PX + 260), ty = p ? p.y : 256;
            T.hold(G.y + G.vy * 0.13 > ty); T.step(1 / 60);
          }
          T.draw(); T.post && T.post();
        }, [sec, A.t || 14]);
        await page.screenshot({ path: `${OUT}/bg-${String(sec).padStart(2, '0')}${low ? '-low' : ''}${vp[0] === 1280 ? '' : '-' + vp[0]}.png` });
      }
      if (errs.length) { bad = 1; console.log('CHYBY NA STRÁNCE:', errs.slice(0, 5)); }
      await browser.close();
    }
  console.log('hotovo', OUT);
  process.exit(bad);
})();
