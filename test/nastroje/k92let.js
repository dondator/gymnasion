// K92: let s novými pohony (skutečná hra). node k92let.js [složka]
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir();
(async () => {
  let bad = 0;
  for (const [w, h] of [[1280, 720], [844, 390]]) {
    for (const [ch, pk, pv, low] of [['rytir', 'draci', 'zakl', 0], ['pirat', 'delo', 'zakl', 0], ['santa', 'draci', 'cerna', 0], ['santa', 'delo', 'zlata', 0], ['rytir', 'draci', 'zakl', 1]]) {
      const { browser, page, errs } = await open({ width: w, height: h }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 }, wait: 600, touch: w < 1000 });
      await page.evaluate(([ch, pk, pv, low]) => {
        const T = window.__t, D = T.k17do;
        D.own(['char:' + ch, 'rocket:' + pk, 'v:rocket:' + pk + ':' + pv]); D.sel({ char: ch, rocket: pk, trail: 'fire', v: { ['rocket:' + pk]: pv } }); T.low92(!!low);
        window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(1); T.pause(false); T.start();
        for (let i = 0; i < 900 && T.state().st !== 'play'; i++) T.step(1 / 60);
        // stoupá (drží) a pak chvíli klesá
        for (let i = 0; i < 150; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 260); T.step(1 / 60); }
        for (let i = 0; i < 16; i++) { T.hold(true); T.step(1 / 60); }
        T.draw();
      }, [ch, pk, pv, low]);
      await page.screenshot({ path: `${OUT}/let-${pk}-${ch}${pv !== 'zakl' ? '-' + pv : ''}${low ? '-mene-efektu' : ''}-stoupa-${w}x${h}.png` });
      if (w === 1280 && pv === 'zakl' && !low) {
        await page.evaluate(() => { const T = __t; for (let i = 0; i < 22; i++) { T.hold(false); T.step(1 / 60); } T.draw(); });
        await page.screenshot({ path: `${OUT}/let-${pk}-${ch}-klesa-${w}x${h}.png` });
      }
      if (errs.length) { bad++; console.log('CHYBA', w, ch, pk, errs.slice(0, 3)); }
      await browser.close();
    }
  }
  console.log(bad ? 'SELHALO ' + bad : 'lety bez chyb');
})();
