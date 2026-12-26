// K81: snímky obrazovky po letu „Celý rok jako cesta“. node k81shot.js [stavy,…] [velikosti,…]; OUT=složka (výchozí /home/claude/out/poletuc)
// stavy: r1kratky r1tri r1hotovo r2male r2dlouhy r2konec doma souper souperdal; velikosti: 1280 844 667 390
const { open } = require('./h.js');
const OUT = process.env.OUT || '/home/claude/out/poletuc';
const FONT = "@font-face{font-family:'Baloo 2';src:local('Poppins Bold'),local('Poppins-Bold');font-weight:100 900}";
const MS = (process.argv[2] || 'r1kratky,r1tri,r1hotovo,r2male,r2dlouhy,r2konec,doma,souper,souperdal').split(','), VS = (process.argv[3] || '1280,844').split(',');
const VP = { 1280: { width: 1280, height: 720 }, 844: { width: 844, height: 390 }, 667: { width: 667, height: 375 }, 390: { width: 390, height: 844 } };
const fly = (m) => {
  const T = window.__t, e = () => T.k5set({ obs: [], prs: [], balls: [] }), at = (h, s) => T.y16do.yScAt(2, h >> 1, (h & 1) * 60 + s);
  const lb = (my, up) => T.lbBoard({ all: [{ pos: 7, display_name: 'Bartoloměj Novák', score: up, look: JSON.stringify({ c: 'elf' }) }, { pos: 8, display_name: 'Dominik', score: my, is_me: true }], week: [] });
  window.__god = true; T.set('tut', 3); T.set('norev', 1); T.menu(); T.set('nFl', 30); T.bank(490);
  const y1 = (from, to, sec) => { T.set('yr', 0); T.set('yPick', false); T.sec(12, from); T.start(); for (let k = from % 3; k < to % 3; k++) { T.setT((k + 1) * 40 - 0.05); for (let i = 0; i < 12; i++) { e(); T.step(1 / 60); } } T.setT((to % 3) * 40 + sec); };
  const y2 = (from, to, sec, yb) => { T.sec(12); T.set('yr', 2); T.set('yOld', 0); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet(from); T.set('ybest', yb == null ? at(7, 30) : yb); T.start(); for (let k = from; k < to; k++) { T.setT((k & 1) * 60 + 59.95); for (let i = 0; i < 20; i++) { e(); T.step(1 / 60); } } T.setT((to & 1) * 60 + sec); };
  const konec = () => { for (let i = 0; i < 9000 && T.econ().screen !== 'end'; i++) { if (T.g().st === 'play') e(); else if (i % 30 === 0 && T.csTap) T.csTap(); T.step(1 / 60); } return T.econ().screen; };
  if (m === 'r1kratky') { T.set('yr', 0); T.set('yPick', false); T.sec(0, 0); T.start(); T.setT(14); }
  else if (m === 'r1tri') y1(3, 5, 16);
  else if (m === 'r1hotovo') { T.set('yr', 0); T.set('yPick', false); T.sec(2, 1); T.start(); T.setT(119.8); return konec(); }
  else if (m === 'r2male') y2(5, 5, 5.4);
  else if (m === 'r2dlouhy') y2(1, 5, 27, at(2, 0));
  else if (m === 'r2konec') y2(6, 7, 50);
  else if (m === 'doma') { y2(7, 7, 59.8); return konec(); }
  else if (m === 'souper') { y2(2, 3, 33); lb(at(3, 33), at(3, 33) + 6000); }
  else if (m === 'souperdal') { y2(2, 3, 33); lb(at(3, 33), at(6, 20)); }
  else if (m === 'soupermale') { y2(5, 5, 5.4); lb(at(5, 5.4), at(5, 5.4) + 3000); }
  else if (m === 'r1souper') { y1(3, 3, 14); const S = T.SV(); lb(S.SVC[3] + S.SV[3] * .35, S.SVC[3] + S.SV[3] * .6); }
  T.k12do.medSilent(); T.k5set({ gifts: m === 'r2dlouhy' ? 1480 : 632 }); e(); T.step(1e-4); window.__god = false; T.n8die(); T.end(); return T.econ().screen;
};
(async () => {
  for (const vn of VS) {
    const { browser, page, errs } = await open(VP[vn], { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 }, now: '2026-12-24T10:00', wait: 500, touch: vn !== '1280', name: 'Dominik' });
    await page.addStyleTag({ content: FONT }); await page.evaluate(() => document.fonts.load("800 15px 'Baloo 2'", 'aěšč'));
    for (const m of MS) {
      const s = await page.evaluate(fly, m); if (s !== 'end') { console.log('NENÍ KONEC', vn, m, s); continue; }
      await page.waitForTimeout(2300);
      await page.screenshot({ path: `${OUT}/${m}-${vn}.png` });
    }
    if (errs.length) console.log('CHYBY', errs.slice(0, 3)); await browser.close();
  }
  console.log('hotovo', OUT);
})();
