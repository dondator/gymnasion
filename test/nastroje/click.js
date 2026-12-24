const { open } = require('./h.js');
(async () => {
  let bad = 0;
  for (const [n, vp, touch] of [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1], ['tp', { width: 390, height: 844 }, 1]]) {
    const { browser, page, errs } = await open(vp, { touch });
    const L = [];
    const tap = async (sel) => { const el = await page.$(sel); const b = await el.boundingBox(); if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(250); };
    await page.evaluate(() => __t.mn.ukaz('mapa', true)); // K63: mapa je v menu až od prvního hotového úseku
    await tap('#mapB'); L.push('tlačítko Mapa otevře: ' + !!(await page.$('.mapw')));
    await tap('.mapw .svx'); L.push('křížek zavře: ' + !(await page.$('.mapw')));
    await tap('#mapB');
    await tap('.mpb[data-s="1"]'); L.push('zamčený nespustí: ' + (await page.evaluate(() => __t.g().st)));
    await tap('.mpb[data-s="0"]'); await page.waitForTimeout(600);
    L.push('odemčený spustí: ' + (await page.evaluate(() => __t.g().st)));
    // první let: úvod + návod doběhnou do hry
    await page.waitForTimeout(7000);
    L.push('po úvodu: ' + (await page.evaluate(() => __t.g().st + ' t=' + __t.g().t.toFixed(1))));
    await page.screenshot({ path: (process.env.OUT || require('os').tmpdir()) + `/first-${n}.png` });
    console.log(n, L.join(' | '), 'errors:', errs);
    bad += errs.length;
    await browser.close();
  }
  process.exit(bad ? 1 : 0);
})();
