// K92-menu: snímky menu (stav konta nahoře), let dárků k počitadlu a okna Medaile. node k92shot.js [co]   (OUT=složka)
const { open } = require('./h.js');
const OUT = process.env.OUT || '/home/claude/out/k92/menu', CO = process.argv[2] || 'vse';
const X = 'xm:T-host:', NAB = { kus: 'char:peng', cena: 6300, puvodni: 9000, sleva: 30, konec: Date.parse('2026-12-27T23:00') };
const LS0 = { [X + 'intro']: 1, [X + 'tut']: 3, [X + 'fl']: 60, [X + 'pas']: 4, [X + 'sec']: 12, [X + 'yr']: 2, [X + 'yck']: [2, 6], [X + 'y16']: 1, [X + 'y27']: 1 };
const VP = [['1280x720', { width: 1280, height: 720 }], ['844x390', { width: 844, height: 390 }, 1], ['667x375', { width: 667, height: 375 }, 1], ['390x844', { width: 390, height: 844 }, 1]];
(async () => {
  for (const [n, vp, touch] of VP) {
    const { browser, page, errs } = await open(vp, { touch, ls: LS0, now: '2026-12-27T18:00', name: 'Dominik', wait: 700 });
    const ev = (f, a) => page.evaluate(f, a), W = (t) => page.waitForTimeout(t), shot = (q) => page.screenshot({ path: `${OUT}/${q} ${n}.png` });
    const menu = (o) => ev((o) => { const T = __t; document.querySelectorAll('.mapw,.k7w,.gybd').forEach((e) => e.remove()); T.bank(o.bank == null ? 12450 : o.bank); T.k7do.set({ Y: { last: '2026-12-26', st: 2, best: 2, gift: o.got ? '2026-12-27' : '', gd: 3 } }); T.menu(); if (o.pos) T.pos92(o.pos); }, o).then(() => W(300));
    // lišta se stavem konta: celá na ploše, nedotýká se panelu se jménem, karty nabídky, otázky ani loga (mezera aspoň 4 px plochy 1280)
    const lista = () => ev(() => { const R = (e) => e.getBoundingClientRect(), b = document.getElementById('mnBk'), S = R(document.querySelector('.ak-st')), B = R(b), rot = innerHeight > innerWidth, k = (rot ? S.height : S.width) / 1280, m = 4 * k;
      const bl = [];
      for (const q of ['.mnTL', '#nabC', '#nabC .k7dt', '.oh-q', '.ak-logo', '.odb', '.k19rc', '#k21C', '.mnN>u']) for (const e of document.querySelectorAll(q)) { const r = R(e); if (r.width && r.left < B.right + m && r.right > B.left - m && r.top < B.bottom + m && r.bottom > B.top - m) bl.push(q); }
      return { vid: B.width > 0 && B.left >= S.left && B.right <= S.right && B.top >= S.top && B.bottom <= S.bottom, blizko: bl, t: b.textContent, nab: !!document.getElementById('nabC'), q: !!document.querySelector('.oh-q') }; });
    if (CO === 'vse' || CO === 'menu') {
      await menu({}); await shot('Menu'); console.log(n, 'menu', JSON.stringify(await lista()));
      await ev((NAB) => { __t.nabidka(NAB); __t.menu(); }, NAB); await W(300); await shot('Menu s nabidkou dne'); console.log(n, 'nabidka', JSON.stringify(await lista()));
      await ev(() => { __t.nabidka(null); __t.bank(1234567); __t.menu(); __t.pos92(1234); }); await W(300); if (n === '1280x720') await shot('Menu velka cisla'); console.log(n, 'velka', JSON.stringify(await lista()));
      await ev((NAB) => { __t.nabidka(NAB); __t.bank(12450); __t.menu(); document.querySelector('.ak-menu').insertAdjacentHTML('beforeend', '<div class="oh-q in-q"><button class="svx">x</button><p>Na ploše se hraje nejlíp – přes celou obrazovku.</p><button class="oh-in" data-in>Přidat na plochu</button></div>'); }, NAB); await W(200); if (n !== '667x375') await shot('Menu s otazkou hra na plochu'); console.log(n, 'otazka', JSON.stringify(await lista()));
    }
    if ((CO === 'vse' || CO === 'let') && n !== '667x375') {
      await menu({});
      await ev(() => document.querySelector('#dgGo').click()); await W(900); await shot('Let darku z denniho darku');
      await W(3500);
      console.log(n, 'po letu', await ev(() => [document.getElementById('sackN').textContent, __t.econ().bank]));
    }
    if ((CO === 'vse' || CO === 'med') && (n === '1280x720' || n === '844x390')) {
      // nový hráč uprostřed hry: rok 1 čeká, dvě výzvy splněné (jedna vyzvednutá)
      await ev(() => { const T = __t; T.bank(12450); T.sec(12); T.set('yr', 2); T.k7do.set({ L: { lvl: 6, st: 0 }, Y: { best: 4 } }); T.k12do.set({ S: { g: 3200, del: 120, near: 40, row: 35, gMx: 70, fl: 40, vz: { vvzd: 1, vkom: 1 } }, got: {}, clm: {} }); T.k12do.medCheck(null, false); T.k12do.medClaim('vvzd'); T.menu(); T.k12do.open(0); }); await W(300); await shot('Medaile strana 1 roky');
      await ev(() => document.querySelector('.k12nx').click()); await W(200); await shot('Medaile strana 2 vyzvy');
      await ev(() => document.querySelector('.k12nx').click()); await W(200); await shot('Medaile strana 3 rady');
      // stávající hráč po převodu: roky 1 až 3 hotové; rok 1 a 2 vyzvednuté dřív (staré odměny), rok 3 čeká s novou odměnou
      await ev(() => { const T = __t; document.querySelector('.k7w').remove(); T.set('yr', 4); T.k12do.set({ S: { vz: {} }, got: { p1: 'a', p2: 'a', p3: 'a', home: 'a', yr1: 'a', yr2: 'a' }, clm: { p1: 'a', home: 'a', yr1: 'a' }, v: 2 }); T.menu(); }); await W(500); await shot('Stavajici hrac po prevodu menu');
      await ev(() => __t.k12do.open()); await W(300); await shot('Stavajici hrac po prevodu medaile');
      console.log(n, 'převod', JSON.stringify(await ev(() => ({ bank: __t.econ().bank, n: __t.k12().n, w: __t.k12().wait.join() }))));
    }
    if (errs.length) console.log('CHYBA', n, errs);
    await browser.close();
  }
})();
