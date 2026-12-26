// K92: obrázky pohonů (přehled ve výchozí barvě, barvy každého pohonu, fáze pohybu nových pohonů). node k92shot.js [složka] [prehled,barvy,pohyb]
const { open } = require('./h.js');
const fs = require('fs');
const OUT = process.argv[2] || require('os').tmpdir();
const ONLY = (process.argv[3] || 'prehled,barvy,pohyb').split(',');
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 300 });
  await page.goto(page.url().split('?')[0] + '?art=1');
  await page.waitForTimeout(700);
  const r = await page.evaluate((ONLY) => {
    const G = window.__gyArt, out = {};
    const RK = G.SHOP.rocket[1].filter((q) => !(q[5] || {}).old);
    const mk = (w, h, t) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 26px Arial'; x.textBaseline = 'middle'; x.fillText(t, 24, 34); return [c, x]; };
    const cell = (x, cx, cy, w, h) => { x.fillStyle = '#12276A'; x.beginPath(); x.roundRect(cx + 6, cy + 6, w - 12, h - 12, 14); x.fill(); };
    const lab = (x, t, cx, cy, s, col) => { x.fillStyle = col || '#fff'; x.font = '800 ' + (s || 17) + 'px Arial'; x.textAlign = 'center'; x.fillText(t, cx, cy); x.textAlign = 'left'; };
    const fig = (x, L, o, cx, cy, k) => { x.save(); x.translate(cx, cy); x.scale(k, k); G.figure(x, L, o); x.restore(); };
    const Lc = (ch, p, pv) => Object.assign({ pack: p, pv: pv || null }, G.fig(ch));
    if (ONLY.includes('prehled')) {
      const cw = 250, ch = 250, cols = 5, rows = Math.ceil(RK.length / cols), [c, x] = mk(cw * cols, 60 + ch * rows, 'Pohony ve výchozí barvě (na Santovi a na Rytíři je barva stejná)');
      G.flame(0.3);
      RK.forEach((q, i) => {
        const cx = (i % cols) * cw, cy = 60 + Math.floor(i / cols) * ch;
        cell(x, cx, cy, cw, ch);
        fig(x, Lc('santa', q[0]), { sw: 2, flame: true, pv: 1 }, cx + 82, cy + 105, 1.75);
        fig(x, Lc('rytir', q[0]), { sw: 2, flame: true, pv: 1 }, cx + 196, cy + 105, 1.75);
        lab(x, q[1], cx + cw / 2, cy + ch - 30);
      });
      out.prehled = c.toDataURL('image/png');
    }
    if (ONLY.includes('barvy')) {
      const V = RK.filter((q) => q[4]), cw = 150, ch = 190, cols = Math.max(...V.map((q) => q[4].filter((v) => v[6] || v === q[4][0]).length)), [c, x] = mk(190 + cw * cols, 60 + ch * V.length, 'Barvy pohonů: první je výchozí (zdarma), další se kupují');
      G.flame(0.3);
      V.forEach((q, r) => {
        const cy = 60 + r * ch;
        lab(x, q[1], 95, cy + ch / 2, 18);
        q[4].filter((v) => v[6] || v === q[4][0]).forEach((v, i) => {
          const cx = 190 + i * cw;
          cell(x, cx, cy, cw, ch);
          fig(x, Lc('santa', q[0], v[0]), { sw: 2, flame: true, pv: 1 }, cx + 88, cy + 78, 1.45);
          lab(x, v[1], cx + cw / 2, cy + ch - 38, 15);
          lab(x, v[2] ? v[2].toLocaleString('cs-CZ') + ' dárků' : 'zdarma', cx + cw / 2, cy + ch - 20, 13, '#A9BEF0');
        });
      });
      out.barvy = c.toDataURL('image/png');
    }
    if (ONLY.includes('pohyb')) {
      for (const [id, own, nm] of [['draci', 'rytir', 'Dračí křídla'], ['delo', 'pirat', 'Lodní dělo']]) {
        const cw = 200, ch = 240, [c, x] = mk(110 + cw * 8, 60 + ch * 2, nm + ': 4 fáze při stoupání (hráč drží) a 4 při klesání');
        [['santa', 'Santa'], [own, own === 'rytir' ? 'Rytíř' : 'Pirát']].forEach(([chr, cn], r) => {
          const cy = 60 + r * ch;
          lab(x, cn, 55, cy + ch / 2, 18);
          for (let i = 0; i < 8; i++) {
            const up = i < 4, cx = 110 + i * cw;
            cell(x, cx, cy, cw, ch);
            G.flame(up ? [0.02, 0.07, 0.12, 0.17][i] : [0.05, 0.3, 0.55, 0.8][i - 4]);
            fig(x, Lc(chr, id), { sw: 2, flame: up, pv: 1, pu: up ? 1 : 0 }, cx + 122, cy + 112, 1.7);
            lab(x, up ? 'stoupá ' + (i + 1) : 'klesá ' + (i - 3), cx + cw / 2, cy + ch - 24, 14, '#A9BEF0');
          }
        });
        out['pohyb-' + id] = c.toDataURL('image/png');
      }
      // oživené starší pohony
      const cw = 220, ch = 240, [c, x] = mk(cw * 4, 60 + ch, 'Oživené pohony: vlevo stoupá, vpravo klesá');
      [['wing', 1], ['wing', 0], ['prop', 1], ['prop', 0]].forEach(([id, up], i) => {
        cell(x, i * cw, 60, cw, ch);
        G.flame(0.31);
        fig(x, Lc('santa', id), { sw: 2, flame: !!up, pv: 1, pu: up }, i * cw + 132, 60 + 118, 1.8);
        lab(x, (id === 'wing' ? 'Křídla s tryskou' : 'Vrtulový batoh') + (up ? ' stoupá' : ' klesá'), i * cw + cw / 2, 60 + ch - 24, 14, '#A9BEF0');
      });
      out['pohyb-stare'] = c.toDataURL('image/png');
    }
    return out;
  }, ONLY);
  for (const k in r) fs.writeFileSync(`${OUT}/${k}.png`, Buffer.from(r[k].split(',')[1], 'base64'));
  console.log(Object.keys(r).join(', '), errs.length ? 'CHYBY: ' + errs.join(' | ') : 'bez chyb');
  await browser.close();
})();
