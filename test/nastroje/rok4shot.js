// K43 rok 4 „Bouře“: snímky ze skutečného roku 4 (vzhled zapíná hra podle roku, blesky přicházejí samy).
// node rok4shot.js složka [co] ; co = kap (4 kapitoly, v lese a ve městě s vlnou blesků) | useky (12 úseků) | low (4 kapitoly úsporně) | tel | prechod
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir(), CO = (process.argv[3] || 'kap').split(',');
(async () => {
  for (const co of CO) {
    const vp = co === 'tel' ? { width: 844, height: 390 } : { width: 1280, height: 720 };
    const { browser, page, errs } = await open(vp, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': co === 'low' }, wait: 600 });
    // [jméno, kapitola, čas od, co má být vidět: lt = varování blesku, st = bouřkový mrak, ob = překážka]
    const S = co === 'useky' ? Array.from({ length: 12 }, (_, i) => ['u' + String(i).padStart(2, '0'), Math.floor(i / 3), (i % 3) * 40 + 12, 'ob'])
      : co === 'prechod' ? [0, 1, 2].flatMap((p) => [-1.5, 0, 1.2, 2.6].map((d, i) => ['p' + p + i, p, 119.9 + d, 'cas']))
      : [['les', 0, 3, 'lt'], ['mesto', 1, 3, 'lt'], ['mraky', 2, 44, 'st'], ['pol', 3, 44, 'ob']];
    for (const [nm, p, t0, co2] of S) {
      const r = await page.evaluate(([p, t0, co2]) => {
        const T = __t; let s = 11 + p * 7; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
        window.__god = window.__frz = true;
        T.sec(12); T.set('yr', 4); T.set('yOld', 0); T.set('ycU', 6); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('yPick', true);
        T.y16do.yStartSet(2 * p); T.start(); T.pause(false); T.draw();
        const cas = co2 === 'cas'; T.setT(cas ? 112 : Math.max(0, t0 - 6)); let n = 0;
        for (; n < 60 * 60; n++) {
          let G = T.g(); const K = window.__k6.g(), by = K.LT.cur ? K.LT.cur.ys[0] : null, pr = G.prs.find((q) => q.x > G.PX + 20 && q.x < G.PX + 260);
          const ty = by != null ? (by > 260 ? by - 130 : by + 130) : pr ? pr.y : 256;
          T.hold(G.y + G.vy * 0.13 > ty); T.step(1 / 60); if (n % 6 === 0) T.draw(); G = T.g();
          const now = G.pas * 120 + G.t, on = G.obs.filter((o) => o.x > G.PX + 120 && o.x < 880);
          if (cas ? now >= p * 120 + t0 : G.t >= t0 && (co2 === 'lt' ? K.LT.cur && K.LT.cur.w > 0 && K.LT.cur.w < K.LT.cur.w0 * 0.55 : !K.LT.ph && on.some((o) => co2 === 'ob' || o.k === 'ic') && G.prs.some((q) => q.x > G.PX && q.x < 900))) break;
        }
        T.draw(); T.post(); const G = T.g(), k = T.y16();
        return [n, G.pas, G.t.toFixed(1), 'rok ' + k.yP, T.rok().R4];
      }, [p, t0, co2]);
      await page.screenshot({ path: `${OUT}/${co}-${nm}.png` });
      console.log(co, nm, r.join(' | '));
    }
    if (errs.length) console.log('CHYBY', errs.slice(0, 3));
    await browser.close();
  }
})();
