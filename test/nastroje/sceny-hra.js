// Obrázky herní vrstvy ve stylu Arkáda: node sceny.js složka [šířka výška] [low|x] [výběr scén jako regulární výraz]
// Scény: obs (překážky, dárky, střela), obs2 (varianty rampouchů, trámy, bonusy), hud (celý HUD), k6 (řetězy, blesky, brány), chim (typy komínů); číslo = kapitola 0–3.
const { open } = require('./h.js');
const OUT = process.argv[2], VW_ = +process.argv[3] || 1280, VH_ = +process.argv[4] || 720, LOW = process.argv[5] === 'low';
const ONLY = process.argv[6] || '';
(async () => {
  const { browser, page, errs } = await open({ width: VW_, height: VH_ }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
  const scenes = ['obs', 'obs2', 'hud', 'k6', 'chim'];
  for (let pas = 0; pas < 4; pas++) for (const sc of scenes) {
    if (ONLY && !(sc + pas).match(ONLY)) continue;
    await page.evaluate(([pas, sc, LOW]) => {
      window.requestAnimationFrame = () => 0; const T = window.__t, K6 = window.__k6, P2 = Math.PI / 2;
      window.__fx.setLowFx(LOW);
      window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(pas * 3 + (sc === 'hud' ? 1 : 0));
      T.pause(false); T.start();
      for (let i = 0; i < 200; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 250); T.step(1 / 60); }
      const G = T.g(), GR = G.GROUND, CE = G.CEIL;
      const ch = (x, h) => ({ k: 'ch', x, y: GR - h / 2, len: h, a: P2, spin: 0, min: 999 });
      const ic = (x, h, v) => ({ k: 'ic', x, y: CE - 10 + h / 2, len: h, a: P2, spin: 0, min: 999, v });
      const cc = (x, y, len, a, ex) => Object.assign({ k: 'cc', x, y, len, a, spin: 0, min: 999 }, ex || {});
      let obs = [];
      G.balls.length = 0; G.pus.length = 0;
      const k6 = K6.g(); k6.lcs.length = 0; k6.LT.cur = null; k6.LT.ph = 0; k6.LT.dark = 0; k6.K6.ban = null;
      let prs = [];
      if (sc === 'obs') {
        obs = [ch(330, 150), ic(330, 120, 3), ch(470, 250), ic(560, 180, 7), ic(650, 260, 11), cc(800, 330, 190, -0.55), ch(900, 120)];
        for (let i = 0; i < 6; i++) prs.push({ x: 380 + i * 38, y: 250 - Math.sin(i / 5 * 3.14) * 40, c: i % 3, r: 1 + (i>2), z: pas * 3 });
        prs.push({ x: 720, y: 150, c: 0, r: 3, z: pas * 3, gold: 1 });
        G.pus.push({ x: 740, y: 430, k: 'mag' });
        G.balls.push({ w: 0, y: 420, x: 600, fired: true }, { w: 0.5, y: 200, x: 990, fired: false });
      } else if (sc === 'obs2') {
        obs = [];
        for (let i = 0; i < 9; i++) obs.push(ic(250 + i * 85, 110 + ((i * 53) % 150), i * 5 + 1));
        obs.push(cc(330, 400, 150, 0, { spin: 1 }), cc(560, 400, 170, 0.3, { bob: 60, ph: 0, y0: 400 }), cc(800, 420, 140, P2));
        G.pus.push({ x: 430, y: 330, k: 'x2' }, { x: 690, y: 330, k: 'sled' }, { x: 900, y: 330, k: 'shield' });
      } else if (sc === 'chim') {
        for (let i = 0; i < 10; i++) obs.push(Object.assign(ch(260 + i * 76, 110 + ((i * 67) % 170)), { v: i }));
      } else if (sc === 'hud') {
        obs = [ch(700, 160)];
        const k5 = T.k5().k5; k5.chS = 3; k5.nrS = 4; k5.inc = 120; k5.incT = 0.7; k5.shT = 12; k5.bump = 0.5;
        T.k5set({ gifts: 23, magT: 5 });
        T.give('x2'); T.give('sled'); T.give('shield');
        window.__sc_after = 1;
      } else if (sc === 'k6') {
        const mk = (x, y, len, a, st, lit, u) => ({ x, y, len, a, st, lit, u: u || 0, v: 3, gone: false });
        k6.lcs.push(mk(330, 300, 220, P2, 0, false), mk(480, 280, 200, 0.7, 1, true, 0.6), mk(640, 300, 240, P2, 2, true), mk(1200, 200, 200, P2, 1, true, 0.3));
        if (pas >= 2) { k6.LT.cur = pas === 2 ? { ys: [150], w: 0.5, w0: 1.1, s: 0, sd: 3 } : { ys: [150, 400], w: 0, w0: 1.1, s: 0.3, sd: 3 }; k6.LT.dark = 1; }
        k6.K6.ban = { k: ['lc', 'bob', 'lt', 'mg'][pas], l: k6.K6.banT - 0.6 };
      }
      T.k5set({ obs, prs, nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 });
      if (sc === 'k6') { K6.spawn('mg'); const G2 = T.g(); for (const o of G2.obs) if (o.mg) o.x = 840; }
      if (sc === 'hud') { for (let i = 0; i < 20; i++) { T.hold(T.g().y > 250); T.step(1 / 60); } const k5 = T.k5().k5; k5.chS = 3; k5.nrS = 4; k5.inc = 120; k5.incT = 0.7; k5.bump = 0.5; T.toast('Úsek dokončen', 1); T.toast('Úkol splněn  +50    '); }
      T.draw(); T.post();
    }, [pas, sc, LOW]);
    await page.screenshot({ path: `${OUT}/${sc}${pas}${LOW ? '-low' : ''}${VW_ === 1280 ? '' : '-' + VW_}.png` });
  }
  console.log('chyby:', errs);
  await browser.close();
})();
