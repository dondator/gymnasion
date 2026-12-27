// K92-ucet: nabídka účtu hostovi ve hře (okno „Ulož si postup“) a trvalá cesta k účtu v Nastavení.   node test92ucet.js [složka na snímky]
// Okno: host po 8. letu nebo po dokončení Lesa, jednou; znovu nejdřív za 15 letů, nejvýš třikrát; jen v menu, ne bez připojení,
// ne přes jiné okno; hráč s účtem nikdy. Převod postupu samotný kontroluje prihlaseni.js (stránka) a server/test/n8e2e.js (hra × server).
const { open } = require('./h.js');
const OUT = process.argv[2] || '';
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else { nBad++; console.log('FAIL ' + t, x === undefined ? '' : JSON.stringify(x)); } };
const L = { width: 1280, height: 720 }, H = 'xm:T-host:';
const okno = (p) => p.evaluate(() => { const w = document.querySelector('.n8uc'); if (!w) return null; const s = document.querySelector('.ak-st').getBoundingClientRect(), r = w.querySelector('.n8pn').getBoundingClientRect(), a = w.querySelector('a.n8btn'), b = a.getBoundingClientRect(), n = w.querySelector('.n8un').getBoundingClientRect();
  return { h: w.querySelector('h3').textContent, p: w.querySelector('p').textContent, ano: a.textContent, href: a.getAttribute('href'), ne: w.querySelector('.n8un').textContent,
    // na výšku je hra otočená: stačí, že okno leží v ploše, tlačítka v okně a nepřekrývají se
    in: r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1 && [b, n].every((q) => q.left >= r.left && q.right <= r.right && q.top >= r.top && q.bottom <= r.bottom) && (b.bottom <= n.top || b.left >= n.right || n.bottom <= b.top || n.left >= b.right), pf: parseFloat(getComputedStyle(w.querySelector('p')).fontSize) }; });
const cekej = (p) => p.waitForTimeout(2300);
(async () => {
  // 1) málo letů: nic; 8. let: okno jednou
  let G = await open(L, { once: true, ls: { [H + 'fl']: 7, [H + 'cs']: {}, 'ucet-ukaz': 1 } });
  await cekej(G.page); ok('7 letů: okno ještě není', !(await okno(G.page)));
  await G.page.evaluate((H) => localStorage.setItem(H + 'fl', '8'), H); await G.page.reload(); await cekej(G.page);
  let o = await okno(G.page);
  ok('8 letů: okno „Ulož si postup“ s jednou větou a dvěma tlačítky', o && o.h === 'Ulož si postup' && o.p === 'S účtem o něj nepřijdeš a dostaneš se do žebříčku.' && o.ano === 'Založit účet' && o.ne === 'Teď ne' && o.href === 'index.html?ucet=novy', o);
  ok('okno se vejde na plochu a věta je čitelná', o && o.in && o.pf >= 28, o);
  ok('počítadlo: ukázáno jednou při 8. letu', JSON.stringify(await G.page.evaluate(() => __t.ucn.stav())) === '{"n":1,"fl":8}');
  if (OUT) await G.page.screenshot({ path: OUT + '/nabidka-uctu-1280x720.png' });
  await G.page.click('.n8uc .n8un'); ok('Teď ne okno zavře', !(await okno(G.page)));
  await G.page.evaluate(() => __t.menu()); await cekej(G.page); ok('v dalším menu se neopakuje', !(await okno(G.page)));
  // 2) znovu nejdřív za 15 letů, nejvýš třikrát
  const fl = async (n) => { await G.page.evaluate(([H, n]) => localStorage.setItem(H + 'fl', String(n)), [H, n]); await G.page.reload(); await cekej(G.page); return okno(G.page); };
  ok('o 14 letů později ještě ne', !(await fl(22)));
  ok('o 15 letů později podruhé', !!(await fl(23)));
  await G.page.click('.n8uc .n8x'); ok('křížek okno zavře', !(await okno(G.page)));
  ok('potřetí za dalších 15', !(await fl(37)) && !!(await fl(38)));
  ok('počtvrté už nikdy', !(await fl(60)) && !(await fl(500)) && (await G.page.evaluate(() => __t.ucn.stav().n)) === 3);
  ok('bez chyb (host)', G.errs.length === 0, G.errs); await G.browser.close();
  // 3) dokončený Les stačí i s méně lety; bez připojení a pro sady kontrol (bez klíče ucet-ukaz) nic
  G = await open(L, { once: true, ls: { [H + 'fl']: 4, [H + 'pas']: 1, [H + 'sec']: 3, [H + 'cs']: {}, 'ucet-ukaz': 1 } });
  await cekej(G.page); ok('dokončený Les: okno i po 4 letech', !!(await okno(G.page))); await G.browser.close();
  G = await open(L, { once: true, ls: { [H + 'fl']: 30, [H + 'cs']: {} } });
  await cekej(G.page); ok('sady kontrol okno nevidí (bez klíče ucet-ukaz)', !(await okno(G.page)));
  await G.page.evaluate(() => localStorage.setItem('ucet-ukaz', '1')); await G.page.context().setOffline(true); await G.page.evaluate(() => __t.menu()); await cekej(G.page);
  ok('bez připojení se okno neukáže', !(await okno(G.page)) && (await G.page.evaluate(() => navigator.onLine)) === false);
  await G.page.context().setOffline(false); await G.page.evaluate(() => __t.menu()); await cekej(G.page);
  ok('po připojení ano', !!(await okno(G.page)));
  // přes jiné okno ne: s otevřeným Nastavením počká
  await G.page.click('.n8uc .n8un'); await G.page.evaluate((H) => { localStorage.removeItem(H + 'ucn'); }, H); await G.page.reload(); await G.page.waitForTimeout(700);
  await G.page.click('#akSetB'); await cekej(G.page); ok('přes otevřené Nastavení se neukáže', !(await okno(G.page)));
  const ch = await G.page.evaluate(() => ['pzI', 'pzL', 'pzU'].map((i) => { const e = document.getElementById(i), r = e.getBoundingClientRect(); return [e.textContent, e.getAttribute('href'), Math.round(r.top), Math.round(r.width)]; }));
  ok('Nastavení hosta: Úvodní stránka, Přihlásit se a Založit účet vedle sebe', ch[0][2] === ch[1][2] && ch[1][2] === ch[2][2] && ch[2][0] === 'Založit účet' && ch[2][1] === 'index.html?ucet=novy' && ch[1][1] === 'index.html?ucet=mam' && Math.abs(ch[0][3] - ch[2][3]) <= 2, ch);
  if (OUT) await G.page.screenshot({ path: OUT + '/nastaveni-host-1280x720.png' });
  await G.page.click('.ak-pz .svx'); await cekej(G.page); await G.page.waitForTimeout(1500); ok('po zavření Nastavení se okno dočká', !!(await okno(G.page)));
  ok('bez chyb (host 2)', G.errs.length === 0, G.errs); await G.browser.close();
  // 4) hráč s účtem: nikdy, a v Nastavení žádné Založit účet
  G = await open(L, { once: true, sid: 'T-u1', name: 'Dodo', ls: { 'xm:T-u1:fl': 40, 'xm:T-u1:cs': {}, 'ucet-ukaz': 1 } });
  await cekej(G.page); ok('hráč s účtem okno nevidí', !(await okno(G.page)));
  await G.page.click('#akSetB'); ok('hráč s účtem: v Nastavení Odhlásit se, žádné Založit účet', await G.page.evaluate(() => !!document.getElementById('pzO') && !!document.getElementById('pzI') && !document.getElementById('pzU') && !document.getElementById('pzL')));
  ok('bez chyb (účet)', G.errs.length === 0, G.errs); await G.browser.close();
  // 5) telefon naležato, malý telefon a na výšku (hra se otáčí): okno i tlačítka v Nastavení se vejdou; úsporný režim beze změny
  for (const [n, vp] of [['844x390', { width: 844, height: 390 }], ['667x375', { width: 667, height: 375 }], ['390x844', { width: 390, height: 844 }]]) {
    G = await open(vp, { once: true, touch: true, ls: { [H + 'fl']: 9, [H + 'cs']: {}, [H + 'lowfx']: n === '667x375' ? 1 : 0, 'ucet-ukaz': 1 } });
    await cekej(G.page);
    // na výšku má přednost cedulka „Vypni zámek otáčení“: okno počká, až ji hráč zavře (jedna věc naráz)
    if (n === '390x844') { ok(n + ': přes cedulku o otáčení se okno neukáže', !(await okno(G.page)) && !!(await G.page.$('#rotC'))); await G.page.evaluate(() => document.getElementById('rotOk').click()); await cekej(G.page); await G.page.waitForTimeout(1500); }
    o = await okno(G.page); ok(n + ': okno je a vejde se', o && o.in, o);
    if (OUT) await G.page.screenshot({ path: OUT + '/nabidka-uctu-' + n + '.png' });
    await G.page.evaluate(() => document.querySelector('.n8uc .n8un').click()); await G.page.evaluate(() => document.getElementById('akSetB').click()); await G.page.waitForTimeout(400);
    const v = await G.page.evaluate(() => { const s = document.querySelector('.ak-st').getBoundingClientRect(), P = document.querySelector('.ak-pzp').getBoundingClientRect(); return ['pzI', 'pzL', 'pzU'].every((i) => { const e = document.getElementById(i), r = e.getBoundingClientRect(); return r.left >= P.left && r.right <= P.right && r.top >= P.top && r.bottom <= P.bottom && (() => { const g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect(); return t.left >= r.left + 2 && t.right <= r.right - 2; })(); }) && P.left >= s.left - 1 && P.right <= s.right + 1 && P.top >= s.top - 1 && P.bottom <= s.bottom + 1; });
    ok(n + ': tři tlačítka v Nastavení se vejdou do okna a text nepřetéká', v);
    if (OUT) await G.page.screenshot({ path: OUT + '/nastaveni-host-' + n + '.png' });
    ok(n + ': bez chyb', G.errs.length === 0, G.errs); await G.browser.close();
  }
  console.log(nBad ? 'SELHALO ' + nBad + ' (OK ' + nOk + ')' : nOk + ' OK');
  process.exit(nBad ? 1 : 0);
})();
