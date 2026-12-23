// K19: obrázky návodu prvního letu a karty zámku otáčení. node navod.js složka ['{"vps":["pc","tl","tp"],"ty":120}'] (ty = výška, kde pilot létá mimo dárky)
// Pilot letí jako začátečník; každý štítek se vyfotí 0,35 s po objevení (n-<okno>-<krok>.png), 390×844 je otočené zpět.
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir();
const O = JSON.parse(process.argv[3] || '{}');
const VPS = { pc: [1280, 720], tl: [844, 390, 1], tp: [390, 844, 1], sm: [667, 375, 1] };
(async () => {
  let bad = 0;
  for (const n of O.vps || ['pc', 'tl', 'tp']) {
    const [w, h, touch] = VPS[n];
    const { browser, page, errs } = await open({ width: w, height: h }, { touch, ls: { 'xm:T-host:intro': 1 }, wait: 900 });
    // menu: karta zámku (jen otočeně)
    await page.screenshot({ path: `${OUT}/n-${n}${O.ty ? "-y" + O.ty : ""}-menu.png` });
    await page.evaluate((ty) => { window.__frz = true; window.__god = true; const T = __t; T.set('norev', 1); T.nvdo.fresh(); T.set('yPick', false); T.sec(0, 0); T.pause(false); T.start(); window.__ty = ty; }, O.ty || 300);
    const got = {};
    for (let k = 0; k < 520; k++) {
      const r = await page.evaluate(() => {
        const T = __t;
        for (let i = 0; i < 6; i++) {
          const G = T.g(), nv = T.nv();
          let ty = window.__ty || 300, hd;
          const p = G.prs.find((q) => q.x > G.PX - 10 && q.x < G.PX + 260); if (p) ty = p.y;
          const ch = G.obs.find((o) => o.k === 'ch' && o.x > G.PX - 40 && o.x < G.PX + 200); if (ch) ty = ch.y - ch.len / 2 - 40;
          const ic = G.obs.find((o) => o.k === 'ic' && o.x > G.PX - 60 && o.x < G.PX + 250); if (ic) ty = Math.max(ty, ic.y + ic.len / 2 + 60);
          window.__tw = (window.__tw || 0) + 1 / 60; if (!nv.d.hold) hd = window.__tw > 1.2; else if (!nv.d.rel) hd = false; else hd = G.y + G.vy * 0.13 > ty;
          T.hold(hd); T.step(1 / 60);
        }
        const nv = T.nv();
        return { lk: nv.lk, off: nv.off, t: T.g().t, st: T.g().st };
      });
      if (r.lk && !got[r.lk]) {
        got[r.lk] = 1;
        const info = await page.evaluate(() => { const T = __t; let n = 0; for (let i = 0; i < 150 && n < 15; i++) { T.step(1 / 60); T.draw(); if (T.nv().lr) n++; } return T.nv(); });
        if (!info.lr) { console.log(n, r.lk, 'štítek se nevešel'); }
        await page.screenshot({ path: `${OUT}/n-${n}${O.ty ? "-y" + O.ty : ""}-${r.lk}.png` });
        console.log(n, r.lk, 't=' + r.t.toFixed(1), 'štítek', JSON.stringify(info.lr && info.lr.map(Math.round)));
      }
      if (r.off || r.st !== 'play') break;
    }
    console.log(n, 'kroky', Object.keys(got).join(','), errs.length ? errs : '');
    bad += errs.length;
    await browser.close();
  }
  process.exit(bad ? 1 : 0);
})();
