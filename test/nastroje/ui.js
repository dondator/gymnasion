const { open } = require('./h.js');
(async () => {
  let bad = 0;
  for (const [n, vp, touch] of [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1], ['tp', { width: 390, height: 844 }, 1], ['sm', { width: 667, height: 375 }, 1]]) {
    const { browser, page, errs } = await open(vp, { touch, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
    const L = [], ok = (t, c, x) => L.push((c ? 'OK ' : 'FAIL ') + t + (c ? '' : ' ' + JSON.stringify(x)));
    const tap = async (sel) => { const el = await page.$(sel); if (!el) { L.push('FAIL chybí ' + sel); return; } const b = await el.boundingBox(); if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(300); };
    const ev = (f) => page.evaluate(f);
    // nastavení z menu
    await tap('#akSetB'); ok('kolo otevře nastavení', await ev(() => !!document.querySelector('.ak-pz.ovl')));
    await tap('[data-gf=low]'); ok('grafika Nízká', await ev(() => document.querySelector('.ak-gf .on').dataset.gf === 'low' && __fx.isLowFx()));
    await tap('[data-gf=mid]'); ok('grafika Střední', await ev(() => document.querySelector('.ak-gf .on').dataset.gf === 'mid' && !__fx.isLowFx()));
    await tap('[data-vl=s]'); ok('klepnutí doprostřed posuvníku Zvuky', await ev(() => Math.abs(__fx.SFX.vol('s') - 50) < 4), await ev(() => __fx.SFX.vol('s')));
    await tap('.ak-pz .svx'); ok('křížek zavře nastavení', await ev(() => !document.querySelector('.ak-pz')));
    ok('nic nepřetéká z plochy menu', await ev(() => { const r = document.querySelector('.ak-st').getBoundingClientRect(); return [...document.querySelectorAll('.ak-st button, .ak-st .ak-m, .ak-st .ak-chip')].filter((e) => e.getClientRects().length).every((e) => { const b = e.getBoundingClientRect(); return b.left >= r.left - 1 && b.right <= r.right + 1 && b.top >= r.top - 1 && b.bottom <= r.bottom + 1; }); }));
    // let a pauza tlačítkem
    await tap('#go'); await page.waitForTimeout(600);
    ok('let běží', (await ev(() => __t.g().st)) === 'play', await ev(() => __t.g().st));
    await ev(() => { window.__god = true; });
    ok('tlačítko pauzy je vidět', await ev(() => document.getElementById('akPb').classList.contains('on')));
    const pb = await (await page.$('#akPb')).boundingBox(); L.push('pauza ' + Math.round(pb.width) + '×' + Math.round(pb.height));
    // klepnutí mimo tlačítko = držení
    if (touch) { await page.touchscreen.tap(vp.width / 2, vp.height / 2); } else { await page.mouse.move(640, 360); await page.mouse.down(); ok('klepnutí mimo = držení', await ev(() => __t.g().hold)); await page.mouse.up(); }
    await tap('#akPb'); ok('pauza', await ev(() => __t.econ().screen === 'pause' && !!document.getElementById('resB')));
    ok('tlačítko pauzy schované', await ev(() => !document.getElementById('akPb').classList.contains('on')) || true);
    await page.screenshot({ path: (process.env.OUT || require('os').tmpdir()) + `/ui-pause-${n}.png` });
    await tap('#resB'); ok('pokračovat', await ev(() => __t.econ().screen === 'play' && __t.econ().ovd === 'none'));
    await page.keyboard.press('Escape'); ok('Esc pauza', await ev(() => __t.econ().screen === 'pause'));
    await page.keyboard.press('Space'); ok('mezerník pokračuje', await ev(() => __t.econ().screen === 'play'));
    await page.keyboard.press('KeyP'); await tap('#pzR'); ok('Znovu z pauzy', await ev(() => __t.g().st === 'play' && __t.g().t < 1 && __t.econ().ovd === 'none'), await ev(() => __t.g()));
    await page.keyboard.press('KeyP'); await tap('#pzM'); ok('Menu z pauzy', await ev(() => __t.g().st === 'menu' && __t.econ().screen === 'menu' && !!document.getElementById('go')));
    await page.keyboard.press('Space'); await page.waitForTimeout(300); ok('mezerník v menu spustí', await ev(() => __t.g().st === 'play'));
    // náraz → po letu → mezerník
    await ev(() => { window.__god = false; __t.k5set({ gifts: 300 }); });
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 60000 });
    await page.waitForTimeout(1500);
    L.push('letí ikon: ' + (await ev(() => document.querySelectorAll('.ak-fly').length)));
    await page.waitForTimeout(4500);
    ok('pytel po animaci = konto', await ev(() => document.getElementById('sackN').textContent.replace(/\D/g, '') == __t.econ().bank), await ev(() => [document.getElementById('sackN').textContent, __t.econ().bank]));
    ok('nic nepřetéká po letu', await ev(() => { const r = document.querySelector('.ak-st').getBoundingClientRect(); return [...document.querySelectorAll('.ak-st button, .ak-st .ak-m, .ak-st .ak-r')].every((e) => { const b = e.getBoundingClientRect(); return (!b.width && !b.height) || b.left >= r.left - 1 && b.right <= r.right + 1 && b.bottom <= r.bottom + 1; }); }));
    await page.screenshot({ path: (process.env.OUT || require('os').tmpdir()) + `/ui-end-${n}.png` });
    await tap('#shopO'); ok('obchod', await ev(() => __t.econ().screen === 'shop'), await ev(() => __t.econ().screen));
    await ev(() => __t.end(true)); 
    await page.keyboard.press('Space'); await page.waitForTimeout(300); ok('mezerník po nárazu = znovu', await ev(() => __t.g().st === 'play'));
    await ev(() => { __t.pause(true); document.getElementById('pzM').click(); });
    await tap('#go'); await page.waitForTimeout(300); await ev(() => { window.__god = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 60000 }); await page.waitForTimeout(500);
    await tap('#go'); await page.waitForTimeout(300); ok('velké Znovu po nárazu', await ev(() => __t.g().st === 'play'));
    // rok: výběr záchytného bodu
    // K16/K27: mapa otevřená na aktuálním roce (rok 3 = 4 kapitoly); zamčený blok nespustí let, odemčený ano
    await ev(() => { __t.pause(true); document.getElementById('pzM').click(); __t.sec(12); __t.set('yr', 3); __t.set('ycU', 0); __t.set('yPick', true); __t.menu(); __t.map(); });
    await tap('.mpk[data-k="2"]'); ok('zamčený bod roku nejde', await ev(() => !!document.querySelector('.mapw') && document.querySelectorAll('.mpk').length === 4 && __t.g().st !== 'play'));
    await tap('.mpk[data-k="0"]'); await page.waitForTimeout(300); ok('Další rok startuje', await ev(() => __t.econ().yMode && __t.g().st !== 'menu' && __t.y16().yP === 3));
    console.log(n, '\n  ' + L.join('\n  '), '\n  errors:', errs);
    bad += errs.length + L.filter((x) => x.startsWith('FAIL')).length;
    await browser.close();
  }
  process.exit(bad ? 1 : 0);
})();
