// Prototyp lišty postupu (23. 12.): snímky ze skutečné hry. node lista.js složka-na-snímky
// Každý režim (r1 = rok 1 úsek 2/3, r2 = rok 2 půlka 3/8, r4 = rok 4 dlouhý blok, rm = Rudý měsíc kolo 2) se zastaví ve dvou
// chvílích (blok = uprostřed bloku, cil = u záchytného bodu) a tentýž snímek se vykreslí se všemi podobami lišty
// (__t.lista("") = dnešní, "A"–"E"). Soubory: <režim>-<blok|cil>-<0|A–E>[-tel].png; tel = 844×390.
const { open } = require('./h.js');
const OUT = process.argv[2] || '/tmp/lista-snimky';
require('fs').mkdirSync(OUT, { recursive: true });
const V = ['', 'A', 'B', 'C', 'D', 'E'];
(async () => {
  for (const tel of [0, 1]) for (const m of ['r1', 'r2', 'r4', 'rm']) {
    if (tel && m !== 'r2' && m !== 'rm') continue;
    const { browser, page, errs } = await open(tel ? { width: 844, height: 390 } : { width: 1280, height: 720 }, { touch: !!tel, dsf: 2, now: '2026-12-23T10:00', ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:best': 90000 } });
    const info = await page.evaluate((m) => {
      window.__god = true; window.__frz = true;
      const T = __t; T.k7day('2026-12-23'); T.set('tut', 3); T.set('norev', 1); T.set('nFl', 30); T.set('upl', {});
      window.sim = (s) => { for (let i = 0; i < s * 60; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 270); T.step(1 / 60); } };
      window.cross = () => { T.setT(119.9); sim(16); };
      T.bank(2000);
      if (m === 'r1') { T.sec(1); T.set('yPick', false); T.start(); sim(3); T.setT(56); sim(8); }
      else if (m === 'rm') { T.sec(12); T.k21do.go(); T.k21do.set({ k: 2 }); sim(2); cross(); cross(); T.setT(58); sim(8); }
      else { const N = +m[1]; T.sec(12); T.set('yr', N); T.set('yOld', 0); T.set('ycU', N === 2 ? 2 : 0); T.set('yPick', true); T.y16do.yStartSet(N === 2 ? 2 : 0); T.start(); sim(2); if (N === 4) { cross(); T.setT(30); sim(8); } else { T.setT(26); sim(8); } }
      const M = T.k7().M; if (M.m[0]) M.m[0].fd = 1;
      return [T.lista(), M.m, T.econ().screen];
    }, m);
    console.log(m, JSON.stringify(info));
    const shoot = async (tag) => {
      // jen pro snímek: závěsné překážky pod lištou a misemi pryč, ať jsou podoby dobře porovnatelné
      await page.evaluate(() => { const T = __t; T.k5set({ obs: T.g().obs.filter((o) => !(o.x > 330 && o.y - (o.len || 0) / 2 < 90)) }); });
      for (const v of V) {
        for (let k = 0; k < 2; k++) { // podruhé až s načtenými obrázky kapitol
          await page.evaluate((v) => { const T = __t; T.lista(v); T.k13do.set({ ban: null, fxBan: 0, LT: { cur: null, ph: 0, dark: 0 }, toasts: T.keepToasts || [] }); T.k7().q.length = 0; T.draw(); T.post(); }, v);
          await page.waitForTimeout(60);
        }
        await page.screenshot({ path: `${OUT}/${m}-${tag}-${v || '0'}${tel ? '-tel' : ''}.png` });
      }
    };
    await shoot('blok');
    // u záchytného bodu: rok 2 těsně po něm (hláška), jinde chvíli před ním
    await page.evaluate((m) => {
      const T = __t, end = { r1: 80, r2: 60, r4: 120, rm: 120 }[m];
      T.setT(end - 4); sim(m === 'r2' ? 4.13 : 3.15);
      if (m === 'r2') T.keepToasts = [{ l: 2, txt: 'Záchytný bod', z: 1, ck: 1 }];
    }, m);
    await shoot('cil');
    console.log(m, tel, 'chyby:', JSON.stringify(errs));
    await browser.close();
  }
})();
