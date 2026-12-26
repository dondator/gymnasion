// K92-menu: snímky menu (stav konta nahoře), let dárků k počitadlu a okna Medaile. node k92shot.js [co]   (OUT=složka)
const { open } = require('./h.js');
const OUT = process.env.OUT || '/home/claude/out/k92/menu', CO = process.argv[2] || 'vse';
const X = 'xm:T-host:';
const LS0 = { [X + 'intro']: 1, [X + 'tut']: 3, [X + 'fl']: 60, [X + 'pas']: 4, [X + 'sec']: 12, [X + 'yr']: 2, [X + 'yck']: [2, 6], [X + 'y16']: 1, [X + 'y27']: 1 };
const VP = [['1280x720', { width: 1280, height: 720 }], ['844x390', { width: 844, height: 390 }, 1], ['667x375', { width: 667, height: 375 }, 1], ['390x844', { width: 390, height: 844 }, 1]];
(async () => {
  for (const [n, vp, touch] of VP) {
    const { browser, page, errs } = await open(vp, { touch, ls: LS0, now: '2026-12-27T18:00', name: 'Dominik', wait: 700 });
    const ev = (f, a) => page.evaluate(f, a), W = (t) => page.waitForTimeout(t), shot = (q) => page.screenshot({ path: `${OUT}/${q} ${n}.png` });
    const menu = (o) => ev((o) => { const T = __t; document.querySelectorAll('.mapw,.k7w,.gybd').forEach((e) => e.remove()); T.bank(o.bank == null ? 12450 : o.bank); T.k7do.set({ Y: { last: '2026-12-26', st: 2, best: 2, gift: o.got ? '2026-12-27' : '', gd: 3 } }); T.menu(); if (o.pos) T.pos92(o.pos); }, o).then(() => W(300));
    if (CO === 'vse' || CO === 'menu') {
      await menu({}); await shot('Menu');
      const L = await ev(() => { const p = document.querySelector('.mnTR'), R = (e) => e.getBoundingClientRect(), k = [...p.querySelectorAll('.mnBk,#gyPs,#bdgB,#akSetB')].map(R), P = R(p); return { n: k.length, in: k.every((r) => r.left >= P.left - 0.5 && r.right <= P.right + 0.5 && r.top >= P.top - 0.5 && r.bottom <= P.bottom + 0.5), gap: k.slice(1).map((r, i) => Math.round((r.left - k[i].right) / (P.width / 392))) }; });
      console.log(n, 'panel', JSON.stringify(L));
      if (n !== '390x844') { await menu({ bank: 1234567, pos: 1234 }); await shot('Menu velka cisla'); const L2 = await ev(() => { const p = document.querySelector('.mnTR'), R = (e) => e.getBoundingClientRect(), k = [...p.querySelectorAll('.mnBk,#gyPs,#bdgB,#akSetB')].map(R), P = R(p); return { in: k.every((r) => r.left >= P.left - 0.5 && r.right <= P.right + 0.5), gap: k.slice(1).map((r, i) => Math.round((r.left - k[i].right) / (P.width / 392))), mf: p.style.getPropertyValue('--mf'), mg: p.style.getPropertyValue('--mg') }; }); console.log(n, 'velka', JSON.stringify(L2)); }
    }
    if ((CO === 'vse' || CO === 'let') && n !== '667x375') {
      await menu({});
      await ev(() => document.querySelector('#dgGo').click()); await W(900); await shot('Let darku z denniho darku');
      await W(3500);
      console.log(n, 'po letu', await ev(() => [document.getElementById('sackN').textContent, __t.econ().bank]));
    }
    if (errs.length) console.log('CHYBA', n, errs);
    await browser.close();
  }
})();
