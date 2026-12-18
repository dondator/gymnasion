// Makety kolo 3 ze skutečných oken hry: karta hráče se 3 a se 14 položkami „nej“, záře podle místa v Celkem
process.env.HRA = require('path').resolve(__dirname, '../../hra.html');
const { open } = require('../../nastroje/h.js');
const OUT = process.argv[2] || '/tmp/kolo3';
(async () => {
  for (const [vp, suf] of [[{ width: 1280, height: 720 }, '1280'], [{ width: 844, height: 390 }, '844']]) {
    const { browser, page, errs } = await open(vp, { wait: 1200 });
    const base = { jmeno: 'Týna', lvl: 21, serie: 6, rekord: 1234567, nejdal: 'Rok 3 · Nad mraky', look: '{"c":"peng","p":"prop"}', titul: 'vitez_tydne',
      uspechy: { vyhry_tyden: 2, vyhry_den: 5, top3_tyden: 4 } };
    const all = { best: 3, g: 1, gMx: 1, del: 1, delMx: 2, near: 1, nearMx: 1, row: 2, rowMx: 1, gold: 1, goldMx: 3, pu: 2, puMx: 1, fl: 2 };
    const shots = [['karta-3-polozky', Object.assign({}, base, { misto: 3, nej: { best: 3, gMx: 1, lng: 2 } })],
                   ['karta-14-polozek', Object.assign({}, base, { jmeno: 'Bára', look: '{"c":"elf","cv":"green","p":"sack"}', misto: 1, nej: all })],
                   ['karta-2-misto', Object.assign({}, base, { jmeno: 'Kuba', look: '{"c":"robot","cv":"grey"}', misto: 2, nej: { best: 2, fl: 3 } })],
                   ['karta-mimo-top3', Object.assign({}, base, { jmeno: 'Ondra', look: '{"c":"ninja","cv":"black"}', misto: 14, titul: null, nej: {} })]];
    for (const [n, c] of shots) {
      await page.evaluate((c) => { document.querySelectorAll('.n8ov').forEach((e) => e.remove()); __t.n8u.card(c); }, c);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/${n}-${suf}.png` });
      if (n === 'karta-14-polozek' && suf === '1280') { await page.click('.n8more'); await page.waitForTimeout(300); await page.screenshot({ path: `${OUT}/${n}-rozbaleno-${suf}.png` }); }
    }
    console.log(suf, 'chyby', errs);
    await browser.close();
  }
})();
