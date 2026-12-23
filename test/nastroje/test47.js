// K47: dárek v mezeře pohyblivé ledové brány. node test47.js [složka na snímek brana.png]
const { open } = require('./h.js');
let ok = 0, bad = 0;
const C = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'CHYBA ') + n + (x != null ? ' – ' + x : '')); };
(async () => {
  const { browser, page, errs } = await open({ width: 844, height: 390 }, { dsf: 2, touch: true, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  const r = await page.evaluate(() => {
    const T = __t, out = {}; window.requestAnimationFrame = () => 0;
    // začátek letu na pólu (rok 0 = příběh; z = úsek) a jediná brána v prázdné trati
    const go = (yr, z, ph, wait) => {
      T.menu(); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('k21on', false); T.sec(12);
      if (yr) { T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet(6); } else { T.set('yPick', false); T.sec(9 + z); }
      T.start(); T.pause(false); T.step(1 / 60);
      for (let i = 0; i < (wait || 0); i++) { T.k5set({ obs: [], prs: [], nextObs: 1e9, nextBall: 1e9, nextPU: 1e9, y: 250, vy: 0 }); T.step(1 / 60); }
      T.k5set({ obs: [], prs: [], nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 }); __k6.spawn('mg');
      const G = T.g(), m = G.obs.find((o) => o.mg); if (ph != null) m.mg.ph = ph; return m;
    };
    const near = (m) => T.g().prs.filter((p) => Math.abs(p.x - m.x) < 30);
    window.__br = { go, near };
    // 1) všechny roky: právě jeden dárek v mezeře, je v řadě
    out.one = [[0, 0], [0, 1], [0, 2], [2, 0], [3, 0], [4, 0], [5, 0]].map(([yr, z]) => { let n = 0; for (let i = 0; i < 20; i++) { const m = go(yr, z), q = near(m); if (q.length === 1 && q[0].mg === m.mg && q[0].r && T.g().prs.length === 5) n++; } return n; });
    // 2) pohyb s bránou: v každém snímku uprostřed mezery, vzdálenost od ledu
    let maxE = 0, minD = 1e9, lo = 1e9, hi = -1e9;
    window.__god = true;
    for (const z of [0, 1, 2]) for (let k = 0; k < 8; k++) {
      const m = go(0, z, k * 0.785);
      for (let i = 0; i < 400 && m.x > T.g().PX + 60; i++) {
        T.k5set({ y: 60, vy: 0 }); T.step(1 / 60); const p = near(m)[0]; if (!p) { maxE = 999; break; }
        const [a, b] = __k6.mgAt(m, T.g().t); maxE = Math.max(maxE, Math.abs(p.y - (a + b) / 2)); lo = Math.min(lo, p.y - m.mg.gc0); hi = Math.max(hi, p.y - m.mg.gc0);
        for (const o of T.g().obs) if (o.mg === m.mg) minD = Math.min(minD, Math.abs(p.y - o.y) - o.len / 2);
      }
    }
    window.__god = false; Object.assign(out, { maxE, minD, lo, hi });
    // 3) průlet bez nezranitelnosti v 16 fázích: hráč letí výškou dárku, dárek sebere, náraz žádný, řada celá
    out.fly = [0, 0]; out.row = 0; out.die = 0;
    for (const z of [0, 1, 2]) for (let k = 0; k < 16; k++) {
      const m = go(0, z, k * 0.3927), g0 = T.state().gifts, id = near(m)[0].mg; let got = false;
      for (let i = 0; i < 600 && m.x > T.g().PX - 80 && T.g().st === 'play'; i++) { const p = T.g().prs.find((q) => q.mg === id); if (p) T.k5set({ y: p.y, vy: 0 }); else { got = true; T.k5set({ y: __k6.mgAt(m, T.g().t).reduce((a, b) => a + b) / 2, vy: 0 }); } T.step(1 / 60); }
      out.fly[0] += T.g().st === 'play' && got; out.fly[1]++; if (T.state().gifts - g0 >= 1) out.row++;
      if (T.g().st !== 'play') out.die++;
    }
    // 4) magnet dárek z brány vytáhne
    const m = go(0, 2); T.k5set({ magT: 9, y: m.mg.gc0, vy: 0 }); let free = false; const p0 = near(m)[0];
    for (let i = 0; i < 400 && !p0.got && T.g().st === 'play'; i++) { T.k5set({ y: __k6.mgAt(m, T.g().t).reduce((a, b) => a + b) / 2, vy: 0 }); T.step(1 / 60); if (p0.mg === null) free = true; }
    out.mag = free && !!p0.got && T.g().st === 'play';
    return out;
  });
  C('právě jeden dárek v mezeře a v řadě pěti (rok 1: 4.1–4.3, roky 2–5)', r.one.every((n) => n === 20), r.one.join(' '));
  C('dárek je v každém snímku uprostřed mezery', r.maxE < 0.01, r.maxE);
  C('jezdí nahoru i dolů', r.lo < -40 && r.hi > 40, r.lo.toFixed(0) + ' až ' + r.hi.toFixed(0) + ' px');
  C('střed dárku nejblíž ledu', r.minD > 100, r.minD.toFixed(0) + ' px (poloměr dárku asi 17)');
  C('průlet výškou dárku: sebrán a bez nárazu ve všech fázích', r.fly[0] === r.fly[1] && !r.die, r.fly.join('/'));
  C('sebrání zvýší počet dárků', r.row === r.fly[1], r.row + '/' + r.fly[1]);
  C('magnet dárek vytáhne a hráč ho sebere', r.mag);
  if (process.argv[2]) {
    const S = [];
    for (const i of [0, 1]) {
      await page.evaluate(([i]) => { const T = __t; window.__god = true; let s = 5; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
        const m = __br.go(0, 2, null, 260); const G = T.g(); const X = 470; let n = 0; const y0 = m.mg.gc0; m.mg.ph = 0;
        // fáze tak, aby brána byla v místě snímku v horní / dolní krajní poloze
        const k = i ? 1 : -1; while (m.x > X && n++ < 900) { m.mg.ph = (k * Math.PI) / 2 - T.g().t * m.mg.w - 0.35 * k; T.k5set({ y: y0, vy: 0 }); T.step(1 / 60); }
        for (let q = 0; q < 8; q++) T.draw(); T.post(); }, [i]);
      await page.waitForTimeout(80); S.push((await page.screenshot()).toString('base64'));
    }
    const p2 = await browser.newPage({ viewport: { width: 844, height: 790 }, deviceScaleFactor: 2 });
    await p2.setContent('<body style="margin:0;background:#fff">' + S.map((b) => `<img style="display:block;width:844px;margin-bottom:10px" src="data:image/png;base64,${b}">`).join(''));
    await p2.waitForTimeout(200); require('fs').mkdirSync(process.argv[2], { recursive: true }); await p2.screenshot({ path: process.argv[2] + '/brana.png' });
  }
  C('bez chyb na stránce', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(`\n${ok} OK, ${bad} chyb`); await browser.close(); process.exit(bad ? 1 : 0);
})();
