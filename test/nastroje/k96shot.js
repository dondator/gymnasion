// K96: mytické postavy s pohony (stoupá / klesá), hlavičky a karty. node k96shot.js [výstup.png] [flame]
const { open } = require('./h.js'); const fs = require('fs');
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1 }, wait: 300 });
  await page.goto(page.url().split('?')[0] + '?art=1'); await page.waitForTimeout(700);
  const d = await page.evaluate((f0) => {
    const G = window.__gyArt, S = [['hvezd', 'mlhov'], ['ledkral', 'boure'], ['fenix', 'ohnkr'], ['kramp', 'metla']], W = 460, H = 860;
    const c = document.createElement('canvas'); c.width = W * 4; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, c.width, H);
    const nm = (k, id) => G.SHOP[k][1].find((q) => q[0] === id);
    S.forEach(([ch, pk], i) => { const X = i * W; x.fillStyle = '#12276A'; x.beginPath(); x.roundRect(X + 10, 10, W - 20, H - 20, 26); x.fill();
      const A = nm('char', ch), B = nm('rocket', pk), fig = (o, fl, px, py, k) => { G.flame(fl); x.save(); x.translate(px, py); x.scale(k, k); G.figure(x, Object.assign({ pack: pk, pv: null }, G.fig(ch)), o); x.restore(); };
      fig({ sw: 2, flame: true, pv: 1, pu: 1 }, f0, X + 262, 235, 4.1); fig({ sw: 2, flame: false, pv: 1, pu: 0 }, f0 + 0.6, X + 150, 540, 2.3); fig({ sw: 2, flame: true, pv: 1, pu: 1 }, f0 + 0.24, X + 350, 540, 2.3);
      x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 34px Arial'; x.fillText(A[1], X + W / 2, 690); x.font = '700 24px Arial'; x.fillStyle = '#CFE0FF'; x.fillText('+ ' + B[1], X + W / 2, 726);
      x.fillStyle = '#FFD21F'; x.font = '800 24px Arial'; x.fillText(A[3] ? A[3].toLocaleString('cs-CZ') + ' + ' + B[3].toLocaleString('cs-CZ') + ' dárků' : 'zdarma za dohrání roku 7', X + W / 2, 768);
      const v = window.__t.k17do.ava(ch, 96); x.drawImage(v, X + 24, 24, 84, 84); });
    return c.toDataURL('image/png'); }, +(process.argv[3] || 0.31));
  fs.writeFileSync(process.argv[2] || '/tmp/k96.png', Buffer.from(d.split(',')[1], 'base64')); console.log(errs.length ? errs : 'bez chyb'); await browser.close();
})();
