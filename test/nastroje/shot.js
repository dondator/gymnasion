// Obrázky nových hrozeb kroku 6: node shot.js [složka]. Hru krokuje ručně v režimu bez nárazů a ukládá PNG.
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir();
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
  // scéna: [jméno, úsek, podmínka zastavení (text funkce nad stavem), nejdéle s, rok]
  const S = [
    ['21-cedulka', 3, 'G.t > 1.2', 3],
    ['21-retez-blika', 3, 'K.lcs.some(c => c.st === 1 && c.u > 0.5 && c.x < 800)', 30],
    ['21-retez-sviti', 3, 'K.lcs.some(c => c.st === 2 && c.x < 420 && c.x > 300)', 30],
    ['21-retez-zhasnuty', 3, 'K.lcs.some(c => !c.lit && c.x < 520 && c.x > 300)', 60],
    ['22-cedulka', 4, 'G.t > 41.2', 3],
    ['22-zaves', 4, 'K.lcs.filter(c => c.x < 560 && c.x > 330 && c.len > 100).length > 1', 60],
    ['22-holub-tram', 4, 'G.balls.some(b => b.fired && b.x < 700) || G.obs.some(o => o.bob && o.x < 500 && o.x > 300)', 40],
    ['31-cedulka', 6, 'G.t > 1.2', 3],
    ['31-toceni', 6, 'G.obs.some(o => o.spin && o.x < 560 && o.x > 320)', 40],
    ['32-cedulka', 7, 'G.t > 41.2', 3],
    ['32-blesk-priprava', 7, 'K.LT.ph === 1 && K.LT.q < 0.6', 40],
    ['32-blesk-varovani', 7, 'K.LT.cur && K.LT.cur.w > 0 && K.LT.cur.w < 0.45', 40],
    ['32-blesk-uder', 7, 'K.LT.cur && K.LT.cur.s > 0 && K.LT.cur.s < 0.3', 40],
    ['33-dvojity-blesk', 8, 'K.LT.cur && K.LT.cur.ys.length > 1 && K.LT.cur.w > 0 && K.LT.cur.w < 0.5', 90],
    ['41-cedulka', 9, 'G.t > 1.2', 3],
    ['41-brana', 9, 'G.obs.some(o => o.mg && o.x < 520 && o.x > 330)', 40],
    ['42-mix', 10, 'G.t > 52 && (G.obs.some(o => o.mg && o.x < 700) || K.lcs.some(c => c.st && c.x < 700))', 40],
    ['rok-retez', 3, 'K.lcs.some(c => c.st === 1 && c.x < 900)', 60, 3],
  ];
  for (const [name, sec, cond, maxS, yr] of S) {
    await page.evaluate(([sec, cond, maxS, yr]) => {
      const T = window.__t, f = new Function('G', 'K', 'return ' + cond);
      window.__god = true; T.set('tut', 3); T.set('upl', {});
      if (yr) { T.sec(12); T.set('yr', yr); T.set('yPick', true); window.__k6.yStartSet(0); } else { T.set('yPick', false); T.sec(sec); }
      T.pause(false); T.start();
      if (yr) T.setT(100);
      for (let i = 0; i < maxS * 60; i++) {
        const G = T.g();
        // jednoduchý pilot: drží se u bezpečné výšky dárků, jinak uprostřed
        const p = G.prs.find((q) => q.x > G.PX + 20 && q.x < G.PX + 260), ty = p ? p.y : 256;
        T.hold(G.y + G.vy * 0.13 > ty); T.step(1 / 60);
        if (f(T.g(), window.__k6.g())) break;
      }
      T.draw(); T.post();
    }, [sec, cond, maxS, yr || 0]);
    await page.screenshot({ path: `${OUT}/k6-${name}.png` });
  }
  console.log('hotovo', OUT, 'chyby:', errs);
  await browser.close();
  process.exit(errs.length ? 1 : 0);
})();
