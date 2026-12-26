// K47: řada dárků pokračuje mezerou pohyblivé ledové brány. node test47.js [složka na snímek brana.png]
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
    window.__br = { go };
    const Z = [[0, 0], [0, 1], [0, 2], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]], row = () => T.g().prs.slice();
    // 1) řada u brány bez díry: 6 stojících dárků po 38 px v jedné výšce, stejná řada
    out.one = Z.map(([yr, z]) => { let n = 0; for (let i = 0; i < 20; i++) { const m = go(yr, z), P = row();
      if (P.length === 6 && P.every((p, k) => Math.abs(p.x - m.x + 95 - 38 * k) < 0.01 && Math.abs(p.y - m.mg.gc0) < 0.01 && p.r === P[0].r)) n++; } return n; });
    // 2) průlet bez nezranitelnosti ve 24 fázích: hráč drží výšku řady, jen u brány uhne do bezpečné části mezery (6 px od zásahu)
    out.fly = Z.map(([yr, z]) => { let n = 0, tip = 1e9, off = 0;
      for (let k = 0; k < 24; k++) { const m = go(yr, z, (k * Math.PI) / 12), P = row(), y0 = m.mg.gc0; __k6.set('LT', { next: 1e9 });
        for (let i = 0; i < 700 && P.some((p) => !p.got && p.x > T.g().PX - 45) && T.g().st === 'play'; i++) {
          const [a, b] = __k6.mgAt(m, T.g().t + 1 / 60); let y = y0;
          if (Math.abs(m.x - T.g().PX) < 45) { y = Math.max(a + 30, Math.min(b - 30, y0)); off = Math.max(off, Math.abs(y - y0)); tip = Math.min(tip, y0 - a, b - y0); }
          T.k5set({ y, vy: 0 }); T.step(1 / 60); }
        if (T.g().st === 'play' && P.every((p) => p.got)) n++; }
      return [n, Math.round(tip), Math.round(off)]; });
    // 5) Rudý měsíc beze změny: celé kolo, v mezeře brány dva stojící dárky nebo žádný (nic se nedoplňuje)
    out.rm = { br: 0, bad: 0, two: 0 }; window.__god = true;
    T.menu(); T.sec(12); T.set('yr', 3); T.set('k21on', true); T.k21do.go(); T.pause(false); const seen = new Set();
    // K87: od K82 má kolo 2 minuty a zvláštní překážky přibývají s časem letu (0 do 60 s → plně ve 300 s). V kole 1 je na Pólu (90–120 s) nejvýš
    // jedna pohyblivá brána, takže kontrola neměla co měřit. Letí se pět kol (600 s); out.rm.kde = brány podle kola, out.rm.jinde = brány mimo Pól
    // v kolech 1 a 2 (od kola 3 se kapitoly míchají, K60). Brány Rudého měsíce teď berou tabulku 3. úseku Pólu (mezera 210–218, výkyv 70–82), kde
    // sloup v krajní poloze zasahuje až k výšce řady (mezera / 2 − výkyv < 24 + 18) → mezera je vždy bez dárků a z řady zbývají 4 krajní.
    // Dřív (kolo 1 = rok 1 s úseky 4.1 a 4.2) v ní občas dva stály; „two“ proto už není podmínka. Hlídá se: nic doplněného (mgRow), počet v mezeře
    // odpovídá vzorci obBlocks (out.rm.vz = neshody), a řada kolem brány opravdu vzniká (out.rm.rada = brány se 4 krajními dárky).
    { let s = 47; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
    out.rm.kde = [0, 0, 0, 0, 0, 0]; out.rm.jinde = 0; out.rm.t0 = -1; out.rm.vz = 0; out.rm.rada = 0;
    for (let i = 0; i < 60 * 1000 && T.g().st === 'play' && T.k21().k < 6; i++) { // K61: ve vlnách blesků čas kola stojí
      T.k5set({ y: 60, vy: 0, magT: 0, sledT: 0 }); T.step(1 / 60); if (i % 24 === 0) T.draw(); const G = T.g();
      
      for (const o of G.obs) if (o.mg && !seen.has(o.mg)) { seen.add(o.mg); out.rm.br++; out.rm.kde[T.k21().k]++; if (G.pas !== 3 && T.k21().k < 3) out.rm.jinde++;
        { const q2 = G.prs.filter((p) => Math.abs(p.x - o.x) < 30).length, ma = o.mg.gh / 2 - o.mg.amp - 24 - 18 > 0, R4 = G.prs.filter((p) => Math.abs(p.x - o.x) > 30 && Math.abs(p.x - o.x) < 100 && Math.abs(p.y - o.mg.gc0) < 0.01); if ((q2 === 2) !== ma) out.rm.vz++; if (R4.length === 4 && R4.every((p) => p.r === R4[0].r)) out.rm.rada++; } if (out.rm.t0 < 0) out.rm.t0 = Math.round(T.k21().pos); const q = G.prs.filter((p) => Math.abs(p.x - o.x) < 30); if (q.length === 2) out.rm.two++; if ((q.length && q.length !== 2) || q.some((p) => Math.abs(p.y - o.mg.gc0) > 0.01)) out.rm.bad++; }
    }
    T.set('k21on', false); window.__god = false;
    return out;
  });
  C('řada u brány bez díry: 6 stojících dárků (rok 1: 4.1–4.3, roky 2–7)', r.one.every((n) => n === 20), r.one.join(' '));
  C('celá řada jde sebrat bez nárazu ve všech 24 fázích brány', r.fly.every((f) => f[0] === 24), r.fly.map((f) => f[0]).join(' '));
  C('konec ledu nikdy nezakryje dárek (poloměr asi 17)', r.fly.every((f) => f[1] >= 17), 'nejblíž ' + r.fly.map((f) => f[1]).join(' ') + ' px, úhyb hráče nejvýš ' + r.fly.map((f) => f[2]).join(' ') + ' px');
  C('Rudý měsíc, kola 1–5: brány bez doplňování (v mezeře dva stojící dárky nebo nic, podle zásahu sloupu; kolem brány 4 krajní dárky řady); v kolech 1–2 jen na Pólu, první až po 90 s letu', r.rm.br >= 5 && !r.rm.bad && !r.rm.vz && r.rm.rada >= r.rm.br * 0.7 && !r.rm.jinde && r.rm.t0 >= 90, JSON.stringify(r.rm));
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
