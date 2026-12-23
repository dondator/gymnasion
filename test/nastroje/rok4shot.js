// Rok 4 „Bouře“ (prototyp ?rok4=1): snímky 4 kapitol v roce 4 a v dnešním vzhledu. node rok4shot.js složka
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir();
// [jméno, úsek, podmínka, varovný blesk, vzdálený záblesk]
const VIS = '(o) => !o.mg && o.k !== "ch" && o.k !== "cc"';
const S = [
  ['les', 0, 1, 0], ['mesto', 4, 1, 1], ['mraky', 7, 0, 1], ['pol', 10, 0, 0],
];
(async () => {
  for (const [nm, vp, q] of [['r4', { width: 1280, height: 720 }, '?rok4=1'], ['dnes', { width: 1280, height: 720 }, ''], ['tel', { width: 844, height: 390 }, '?rok4=1']]) {
    const { browser, page, errs } = await open(vp, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600, q });
    for (const [name, sec, bolt, fl] of S) {
      if (nm === 'tel' && name !== 'mesto') continue;
      const r = await page.evaluate(([sec, bolt, fl, r4, VIS]) => {
        const T = window.__t, vis = eval(VIS);
        window.__frz = true; window.__god = true; window.__r4fl = r4 ? fl : null;
        T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(sec); T.pause(false);
        let ok = 0;
        for (let i = 0, j = 0; j < 60 * 400; i++, j++) {
          if (j % (60 * 36) === 0) { T.start(); T.draw(); i = 0; } // nový pokus; první snímek = kulisy bez prolínání
          const G = T.g(), p = G.prs.find((q) => q.x > G.PX + 20 && q.x < G.PX + 260), ty = p ? p.y : 256;
          T.hold(G.y + G.vy * 0.13 > ty); T.step(1 / 60);
          const g = T.g(), K = window.__k6.g(), on = g.obs.filter((o) => o.x > g.PX + 90 && o.x < 900);
          if (i > 420 && !K.LT.ph && !K.K6.ban && g.y > 150 && g.y < 380 && on.some((o) => vis(o) && o.x < 720) && on.length > 1 && (r4 || sec !== 7 || g.zi === 7) && g.prs.some((q) => q.x > g.PX && q.x < 900)) { ok = 1; break; }
        }
        const G = T.g(), k = T.k32(), K = window.__k6.g();
        if (r4 && bolt) {
          const o = G.obs.filter((o) => vis(o) && o.x > G.PX + 90 && o.x < 900)[0]; if (o) o.r4s = 1;
          const by = G.y > 265 ? 170 : 380;
          K.LT.cur = { ys: [by], w: 0.6, w0: 1.1, s: 0, hit: false, sd: 5 };
        } else K.LT.cur = null;
        T.draw(); T.post();
        return [ok, G.t.toFixed(1), G.obs.map((o) => o.k + Math.round(o.x)).join(' ')];
      }, [sec, bolt, fl, !!q, VIS]);
      await page.screenshot({ path: `${OUT}/${nm}-${name}.png` });
      console.log(nm, name, r.join(' | '));
    }
    if (errs.length) console.log('chyby', nm, errs.slice(0, 3));
    await browser.close();
  }
})();
