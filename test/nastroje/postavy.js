// Velký náhled všech postav, pohonů a stop: node postavy.js [složka] [přípona]. Používá ladicí háček window.__gyArt (?art=1).
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir(), SUF = process.argv[3] || '';
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { wait: 300 });
  await page.goto(page.url().split('?')[0] + '?art=1');
  await page.waitForTimeout(700);
  const shots = await page.evaluate(() => {
    const A = window.__gyArt, out = {};
    const sheet = (list, mk, cols, S, cw, ch, bg) => {
      const c = document.createElement('canvas');
      c.width = cols * cw; c.height = Math.ceil(list.length / cols) * ch;
      const x = c.getContext('2d');
      x.fillStyle = bg || '#0C1B4D'; x.fillRect(0, 0, c.width, c.height);
      list.forEach((it, i) => {
        const cx = (i % cols) * cw + cw / 2, cy = Math.floor(i / cols) * ch + ch / 2;
        if (bg === 'split') { x.fillStyle = i % 2 ? '#FFF1C2' : '#12276A'; x.fillRect(cx - cw / 2, cy - ch / 2, cw, ch); }
        x.save(); x.translate(cx + 8 * S, cy + 4 * S); x.scale(S, S);
        mk(x, it);
        x.restore();
        x.fillStyle = '#fff'; x.font = '700 16px Arial'; x.textAlign = 'center';
        x.fillStyle = bg === 'split' && i % 2 ? '#050D2E' : '#fff';
        x.fillText(it.label, cx, cy + ch / 2 - 10);
      });
      return c.toDataURL('image/png');
    };
    const chars = A.SHOP.char[1], rks = A.SHOP.rocket[1];
    const L0 = { char: 'santa', pack: 'rk', cv: 'red', pv: 'grey' };
    // 1) všechny postavy s raketou
    out.postavy = sheet(chars.map((c) => ({ id: c[0], label: c[1] })), (x, it) => A.figure(x, Object.assign({}, L0, { char: it.id, cv: (chars.find((c) => c[0] === it.id)[4] || [[null]])[0][0] }), { sw: 2, flame: true }), 5, 3.4, 256, 300);
    // 2) barevné varianty
    const vs = [];
    for (const c of chars) for (const v of c[4] || []) vs.push({ id: c[0], v: v[0], label: c[1] + ' ' + v[1] });
    out.varianty = sheet(vs, (x, it) => A.figure(x, Object.assign({}, L0, { char: it.id, cv: it.v }), { sw: 2 }), 6, 2.6, 213, 250);
    // 3) pohony (se Santou) + varianty rakety
    const rl = [];
    for (const r of rks) { if (r[4]) for (const v of r[4]) rl.push({ id: r[0], v: v[0], label: r[1] + ' ' + v[1] }); else rl.push({ id: r[0], label: r[1] }); }
    out.pohony = sheet(rl, (x, it) => A.figure(x, Object.assign({}, L0, { pack: it.id, pv: it.v }), { sw: 2, flame: true }), 6, 2.6, 213, 290);
    // 4) Santa na světlém a tmavém pozadí, chůze, bez plamene
    out.santa = sheet([{ label: 'let', o: { sw: 2, flame: true } }, { label: 'na měsíci', o: { sw: 2, flame: true } }, { label: 'klid', o: { sw: 2 } }, { label: 'chůze', o: { sw: 7 } }], (x, it) => A.figure(x, L0, it.o), 4, 4.4, 320, 420, 'split');
    return out;
  });
  const fs = require('fs');
  for (const k in shots) fs.writeFileSync(`${OUT}/postavy-${k}${SUF}.png`, Buffer.from(shots[k].split(',')[1], 'base64'));
  console.log('hotovo', OUT, 'chyby:', errs);
  await browser.close();
})();
