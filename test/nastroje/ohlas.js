// Obrázky návrhu zpětné vazby: node ohlas.js [složka]. Uloží napsat.png, bavi.png, vstup.png (snímky ze hry poskládané na list).
// Klávesnice na telefonu je jen nakreslená maketa (Chrome bez telefonu ji neumí), výška 190 px jako na běžném telefonu naležato.
const { open } = require('./h.js');
const fs = require('fs');
const OUT = process.argv[2] || require('os').tmpdir();
const LS = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:gad': ['cap', 'bell'], 'xm:T-host:gsel': ['bell'] };
const MSG = 'Líbilo by se mi, kdyby šlo závodit s kamarádem ve stejném levelu.';
const kb = () => {
  const rows = ['qwertzuiop', 'asdfghjkl', 'yxcvbnm'], d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:190px;z-index:9999;background:#C9CED8;display:flex;flex-direction:column;gap:6px;padding:8px 60px;font:500 17px Inter,Arial;color:#111';
  const k = (t, f) => `<i style="flex:${f || 1} 1 0;background:#fff;border-radius:5px;display:flex;align-items:center;justify-content:center;font-style:normal">${t}</i>`;
  d.innerHTML = [...rows.map((r, i) => `<div style="flex:1;display:flex;gap:6px;padding:0 ${i * 32}px">${[...r].map((c) => k(c)).join('')}</div>`), `<div style="flex:1;display:flex;gap:6px">${k('123', 2)}${k('', 7)}${k('Hotovo', 2)}</div>`].join('');
  document.body.appendChild(d);
};
(async () => {
  const S = {}, bad = [];
  for (const [n, vp, touch, dsf] of [['pc', { width: 1280, height: 720 }, 0, 1], ['tl', { width: 844, height: 390 }, 1, 1280 / 844]]) {
    const { browser, page, errs } = await open(vp, { touch, dsf, ls: LS });
    const snap = async (k) => { await page.waitForTimeout(350); S[n + k] = (await page.screenshot()).toString('base64'); };
    const menu = () => page.evaluate(() => { document.activeElement.blur(); __t.sec(9); __t.menu(); });
    // vše důležité musí při psaní zůstat nad klávesnicí
    const fits = async (sel, k) => { const b = await page.evaluate((s) => Math.max(...[...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect().bottom)), sel); if (b > 200) bad.push(k + ' zasahuje pod klávesnici: ' + b); };
    for (const v of ['a', 'b']) {
      await menu(); await page.evaluate((v) => __t.ohlas.open(v), v); await snap('w' + v);
      if (!touch) continue;
      await page.tap('.oh-f textarea'); await page.keyboard.type(MSG); await fits('.oh-p', v);
      await page.evaluate(kb); await snap('k' + v); await page.evaluate(() => document.body.lastElementChild.remove());
      await page.tap('.oh-send'); await snap('ok');
    }
    await menu(); await page.evaluate(() => __t.ohlas.ask()); await snap('q1');
    await page.click('.oh-fc:nth-child(3)'); await snap('q2');
    if (touch) {
      await page.tap('.oh-f textarea'); await page.keyboard.type('Nejlepší je město.'); await fits('.oh-q', 'otázka');
      await page.evaluate(kb); await snap('q3'); await page.evaluate(() => document.body.lastElementChild.remove());
      await page.tap('.oh-qb .y'); await snap('q4');
    }
    await menu(); await page.click('#akSetB'); await snap('set');
    await page.click('.ak-pz .svx'); await page.click('#go'); await page.waitForTimeout(1500);
    await page.keyboard.press('Escape'); await snap('pz');
    bad.push(...errs); await browser.close();
  }
  const sheet = async (file, rows) => {
    const { browser, page } = await open({ width: 2680, height: 800 }, { wait: 100 });
    await page.setContent('<style>body{margin:0;background:#E9EDF5;font:600 30px Inter,Arial;color:#0C1B4D;padding:40px;width:2600px;display:grid;grid-template-columns:1280px 1280px;gap:36px 40px}figure{margin:0}figcaption{margin:0 0 12px}img{display:block;width:1280px}</style>' +
      rows.map(([t, k]) => `<figure><figcaption>${t}</figcaption><img src="data:image/png;base64,${S[k]}"></figure>`).join(''));
    await page.waitForTimeout(300); fs.writeFileSync(`${OUT}/${file}.png`, await page.screenshot({ fullPage: true })); await browser.close();
  };
  await sheet('napsat', [['Varianta A: štítky nad polem', 'pcwa'], ['Varianta B: štítky vlevo', 'pcwb'], ['A na telefonu', 'tlwa'], ['B na telefonu', 'tlwb'], ['A při psaní na telefonu', 'tlka'], ['B při psaní na telefonu', 'tlkb'], ['Po odeslání', 'tlok']]);
  await sheet('bavi', [['1. Otázka v menu', 'pcq1'], ['2. Po klepnutí', 'pcq2'], ['1. Na telefonu', 'tlq1'], ['2. Na telefonu po klepnutí', 'tlq2'], ['Při psaní na telefonu', 'tlq3'], ['Po odeslání', 'tlq4']]);
  await sheet('vstup', [['Nastavení', 'pcset'], ['Pauza', 'pcpz'], ['Nastavení na telefonu', 'tlset'], ['Pauza na telefonu', 'tlpz']]);
  console.log('hotovo', OUT, 'chyby:', bad);
  process.exit(bad.length ? 1 : 0);
})();
