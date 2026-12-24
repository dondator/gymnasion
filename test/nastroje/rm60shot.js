// K60: Rudý měsíc ve vzhledu kola. node rm60shot.js složka [co] ; co = kap (kola 3–5, všechny kapitoly) | prechod (pól → les před koly 3–6) | low | tel
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir(), CO = (process.argv[3] || 'kap').split(',');
(async () => {
  for (const co of CO) {
    const vp = co === 'tel' ? { width: 844, height: 390 } : { width: 1280, height: 720 };
    const { browser, page, errs } = await open(vp, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': co === 'low' }, wait: 600 });
    const S = co === 'prechod' ? [3, 4, 5, 6].flatMap((k) => [-3.4, -1.6, 0, 1.4, 3, 5].map((d, i) => [`k${k}-${i}`, k - 1, 3, 120 + d]))
      : [3, 4, 5].flatMap((k) => [0, 1, 2, 3].map((p) => [`k${k}-p${p}`, k, p, [20, 62, 100, 30][p]]));
    for (const [nm, k, p, t0] of S) {
      const r = await page.evaluate(([k, p, t0]) => {
        const T = __t; let s = 23 + p * 7; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
        window.__god = window.__frz = true; window.requestAnimationFrame = () => 0;
        T.menu(); T.sec(12); T.set('tut', 3); T.set('norev', 1); T.set('upl', {});
        T.k21do.go(); T.pause(false); T.draw();
        if (k > 1) { T.k21do.set({ k: k - 1 }); for (let q = 0; q < 3; q++) { T.setT(119.99); for (let i = 0; i < 3; i++) T.step(1 / 60); } T.setT(110); for (let i = 0; i < 60 * 24; i++) { const G = T.g(); T.hold(G.y > 250); T.step(1 / 60); if (i % 20 === 0) T.draw(); } }
        for (let q = 0; q < p; q++) { T.setT(119.99); for (let i = 0; i < 3; i++) T.step(1 / 60); }
        T.setT(Math.min(t0, 118) - 7); let n = 0;
        for (; n < 60 * 40; n++) {
          let G = T.g(); const K = window.__k6.g(), by = K.LT.cur ? K.LT.cur.ys[0] : null, pr = G.prs.find((q) => q.x > G.PX + 20 && q.x < G.PX + 260);
          T.hold(G.y + G.vy * 0.13 > (by != null ? (by > 260 ? by - 130 : by + 130) : pr ? pr.y : 256)); T.step(1 / 60); if (n % 10 === 0) T.draw(); G = T.g();
          const now = (T.k21().k - k) * 480 + (G.pas - p) * 120 + G.t;
          if (now >= t0 && (t0 > 110 || (!K.LT.ph && G.obs.filter((o) => o.x > G.PX + 100 && o.x < 880).length > 1))) break;
        }
        T.draw(); T.post(); const q = T.rok3();
        return [n, 'kolo ' + T.k21().k, T.g().pas, T.g().t.toFixed(1), 'vzhled ' + q.yr, q.z.join(''), q.a.toFixed(2), q.b.toFixed(2)];
      }, [k, p, t0]);
      const f = `${OUT}/${co}-${nm}.png`;
      await page.screenshot({ path: f }); console.log(f, r.join(' | '));
    }
    if (errs.length) console.log('CHYBY', errs.slice(0, 3));
    await browser.close();
  }
})();
