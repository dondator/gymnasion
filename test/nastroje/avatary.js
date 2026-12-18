// K17: avatary (hlava zepředu, styl S1) všech 13 postav ve 160/64/36 px na tmavé a žluté dlaždici + řádek žebříčku.
// node avatary.js [složka] → avatary-vsechny.png
const { open } = require('./h.js');
const fs = require('fs');
const OUT = process.argv[2] || require('os').tmpdir();
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { wait: 300 });
  await page.goto(page.url().split('?')[0] + '?art=1');
  await page.waitForTimeout(700);
  const u = await page.evaluate(() => {
    const G = window.__gyArt, IDS = ['santa', 'santaB', 'santaG', 'santaZ', 'peng', 'robot', 'astro', 'ninja', 'elf', 'snow', 'mumie', 'ghost', 'zomb'];
    const nm = (id) => G.SHOP.char[1].find((x) => x[0] === id)[1];
    const cw = 300, ch = 330, cols = 7, c = document.createElement('canvas'); c.width = cols * cw; c.height = 70 + 2 * ch * 2;
    const x = c.getContext('2d'); x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, c.width, c.height);
    const T = (t, s, X, Y, al, col) => { x.fillStyle = col || '#fff'; x.font = '800 ' + s + 'px Arial'; x.textAlign = al || 'left'; x.textBaseline = 'middle'; x.fillText(t, X, Y); };
    T('Avatary S1 – hlava zepředu: 160, 64 a 36 px na tmavé a žluté dlaždici, dole řádek žebříčku (telefon)', 30, 24, 36);
    const put = (id, sz, X, Y) => { const a = G.ava(id, null, sz, { d: 1 }); x.drawImage(a, X, Y, sz, sz); };
    [0, 1].forEach((yel) => IDS.forEach((id, i) => {
      const X = (i % cols) * cw, Y = 70 + (yel * 2 + Math.floor(i / cols)) * ch;
      x.fillStyle = yel ? '#FFD21F' : '#12276A'; x.beginPath(); x.roundRect(X + 8, Y + 6, cw - 16, ch - 12, 18); x.fill();
      put(id, 160, X + 20, Y + 18);
      put(id, 64, X + 200, Y + 30);
      put(id, 36, X + 214, Y + 120);
      x.fillStyle = yel ? '#FFF1C2' : '#1F3F9E'; x.beginPath(); x.roundRect(X + 18, Y + 196, cw - 36, 48, 10); x.fill();
      T('3.', 18, X + 30, Y + 220, 'left', yel ? '#050D2E' : '#fff');
      put(id, 36, X + 56, Y + 202);
      T(nm(id), 16, X + 100, Y + 220, 'left', yel ? '#050D2E' : '#fff');
      T(nm(id), 18, X + cw / 2, Y + 290, 'center', yel ? '#050D2E' : '#A9BEF0');
    }));
    return c.toDataURL('image/png');
  });
  fs.writeFileSync(`${OUT}/avatary-vsechny.png`, Buffer.from(u.split(',')[1], 'base64'));
  if (errs.length) console.log('CHYBY', errs.slice(0, 3));
  await browser.close();
  console.log('hotovo', OUT);
})();
