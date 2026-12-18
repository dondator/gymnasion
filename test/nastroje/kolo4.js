// K17 kolo 4: všech 11 postav (Zombík ve 2 variantách K17.zv), detail rukou ze seznamu ve dvou pózách. node kolo3.js [složka] ['{"only":"mer,velke,hra,hitbox,santa"}']
// Měří obrysy (bez pohonu a bez tenkých vlajících konců: K17.meas) a pokrytí kolizního kruhu r = 15 (střed [0,0]).
const { open } = require('./h.js');
const fs = require('fs');
const OUT = process.argv[2] || require('os').tmpdir();
const A = JSON.parse(process.argv[3] || '{}');
const ONLY = (A.only || 'mer,velke,hra,ruce').split(',');
const IDS = A.ids || ['santa', 'santaB', 'santaG', 'peng', 'robot', 'astro', 'ninja', 'elf', 'snow', 'zomb', 'santaZ'];
const save = (n, u) => fs.writeFileSync(`${OUT}/${n}`, Buffer.from(u.split(',')[1], 'base64'));
(async () => {
  let bad = 0;
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 300 });
  await page.goto(page.url().split('?')[0] + '?art=1');
  await page.waitForTimeout(700);
  const r = await page.evaluate(([IDS, ONLY]) => {
    const G = window.__gyArt, K = G.K17, out = {};
    const nm = (id) => G.SHOP.char[1].find((x) => x[0] === id)[1];
    const Lc = (id) => Object.assign({ pack: 'rk', pv: 'grey' }, G.fig(id));
    const draw = (x, id, pu, cx, cy, k, ex, fl) => { G.flame(fl == null ? 0.3 : fl); x.save(); x.translate(cx, cy); x.scale(k, k); G.figure(x, Lc(id), Object.assign({ sw: 2, flame: pu > 0.5, pv: 1, pu }, ex || {})); x.restore(); };
    const T = (x, t, s, X, Y, al, col) => { x.fillStyle = col || '#fff'; x.font = '800 ' + s + 'px Arial'; x.textAlign = al || 'left'; x.textBaseline = 'middle'; x.fillText(t, X, Y); };
    const mk = (w, h, t) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, w, h); if (t) T(x, t, 30, 24, 36); return [c, x]; };
    const S = 6, W = 700, mer = {};
    for (const id of IDS) for (const pu of [1, 0]) {
      const c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d', { willReadFrequently: true });
      K.meas = true; draw(x, id, pu, W / 2, W / 2, S, { noRocket: true }); K.meas = false;
      const d = x.getImageData(0, 0, W, W).data; let x0 = W, x1 = 0, y0 = W, y1 = 0, cin = 0, cn = 0;
      for (let p = 0; p < W * W; p++) {
        const px = p % W, py = (p / W) | 0, a = d[p * 4 + 3] > 40;
        if (a) { if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
        if ((px - W / 2) ** 2 + (py - W / 2) ** 2 < (15 * S) ** 2) { cn++; if (a) cin++; }
      }
      mer[id + pu] = { w: +((x1 - x0) / S).toFixed(1), h: +((y1 - y0) / S).toFixed(1), cov: Math.round((cin / cn) * 100), x0: +((x0 - W / 2) / S).toFixed(1), x1: +((x1 - W / 2) / S).toFixed(1), y0: +((y0 - W / 2) / S).toFixed(1), y1: +((y1 - W / 2) / S).toFixed(1) };
    }
    out.mer = mer;
    const ok = (m) => m.h >= 68 && m.h <= 74 && m.w >= 36 && m.w <= 43 && m.cov >= 85;
    // zombík B: změřit zvlášť
    for (const pu of [1, 0]) { K.zv = 'B'; const c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d', { willReadFrequently: true }); K.meas = true; draw(x, 'zomb', pu, W / 2, W / 2, S, { noRocket: true }); K.meas = false; K.zv = 'A'; const d = x.getImageData(0, 0, W, W).data; let x0 = W, x1 = 0, y0 = W, y1 = 0, cin = 0, cn = 0; for (let p = 0; p < W * W; p++) { const px = p % W, py = (p / W) | 0, a = d[p * 4 + 3] > 40; if (a) { if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; } if ((px - W / 2) ** 2 + (py - W / 2) ** 2 < (15 * S) ** 2) { cn++; if (a) cin++; } } mer['zombB' + pu] = { w: +((x1 - x0) / S).toFixed(1), h: +((y1 - y0) / S).toFixed(1), cov: Math.round((cin / cn) * 100), x0: 0, x1: 0, y0: 0, y1: 0 }; }
    if (ONLY.includes('velke')) {
      const L2 = IDS.concat(['zombB']), cols = 4, cw = 470, ch = 330, [c, x] = mk(cw * cols, 70 + Math.ceil(L2.length / cols) * ch, 'Kolo 4: všech 11 postav – pohon zapnutý (vlevo) / vypnutý (vpravo); Zombík ve variantě A a B');
      L2.forEach((id0, i) => {
        const id = id0 === 'zombB' ? 'zomb' : id0; K.zv = id0 === 'zombB' ? 'B' : 'A';
        const X = (i % cols) * cw, Y = 70 + Math.floor(i / cols) * ch;
        x.fillStyle = '#12276A'; x.beginPath(); x.roundRect(X + 8, Y + 6, cw - 16, ch - 14, 16); x.fill();
        draw(x, id, 1, X + 140, Y + 150, 3.1); draw(x, id, 0, X + 350, Y + 150, 3.1);
        T(x, nm(id) + (id === 'zomb' ? (K.zv === 'B' ? ' – varianta B (košile)' : ' – varianta A (sako)') : ''), 20, X + cw / 2, Y + 300, 'center');
      });
      K.zv = 'A';
      out.velke = c.toDataURL('image/png');
    }
    if (ONLY.includes('hitbox')) {
      const cols = 6, cw = 300, k = 3.4, [c, x] = mk(cw * cols, 70 + 4 * 260 + 260 + 440, 'Kolizní kruh (žlutě, beze změny), obrysy a rozměry (bez pohonu a vlajících konců)');
      [1, 0].forEach((pu, r) => IDS.forEach((id, i) => {
        const X = (i % cols) * cw + cw / 2 + 20, Y = 70 + (r * 2 + Math.floor(i / cols)) * 260 + 130;
        draw(x, id, pu, X, Y, k);
        x.strokeStyle = '#FFD21F'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, 15 * k, 0, 7); x.stroke();
        T(x, nm(id) + (pu ? ' – zap.' : ' – vyp.'), 15, X - 20, Y + 115, 'center');
      }));
      // obrysy všech přes sebe (zapnuto / vypnuto)
      const oy = 70 + 4 * 260 + 140, kk = 3;
      [1, 0].forEach((pu, j) => {
        const cx = 200 + j * 420;
        IDS.forEach((id) => { const m = mer[id + pu]; x.strokeStyle = 'rgba(169,190,240,.7)'; x.lineWidth = 2; x.strokeRect(cx + m.x0 * kk, oy + m.y0 * kk, (m.x1 - m.x0) * kk, (m.y1 - m.y0) * kk); });
        x.strokeStyle = '#FFD21F'; x.lineWidth = 3; x.beginPath(); x.arc(cx, oy, 15 * kk, 0, 7); x.stroke();
        T(x, 'obrysy všech – ' + (pu ? 'zapnuto' : 'vypnuto'), 16, cx, oy + 125, 'center');
      });
      const ty = 70 + 4 * 260 + 40;
      T(x, 'Limit: výška 68–74, šířka 36–43 (ruce u těla), pokrytí kruhu ≥ 85 % (zeleně splněno)', 18, 860, ty, 'left', '#FFD21F');
      IDS.forEach((id, i) => {
        const a = mer[id + 1], b = mer[id + 0];
        T(x, nm(id) + ':  zap. ' + a.w + ' × ' + a.h + ' (' + a.cov + ' %)   vyp. ' + b.w + ' × ' + b.h + ' (' + b.cov + ' %)', 16, 860, ty + 36 + i * 30, 'left', ok(a) && ok(b) ? '#1FBF74' : '#F0303A');
      });
      out.hitbox = c.toDataURL('image/png');
    }
    if (ONLY.includes('ruce')) {
      const ids = ['santa', 'ninja', 'elf'], ph = [[1, 0.0, 'zapnuto – ruka uprostřed'], [1, Math.PI / 14, 'zapnuto – ruka vpředu'], [1, (3 * Math.PI) / 14, 'zapnuto – ruka vzadu'], [0, 0.3, 'vypnuto']];
      const cw = 420, ch = 380, [c, x] = mk(cw * 4 + 160, 110 + ids.length * ch, 'Ruce zblízka: přední ruka se s letem pohupuje (pár jednotek před tělo), zadní ruka za trupem');
      ph.forEach((p, j) => T(x, p[2], 20, 160 + j * cw + cw / 2, 90, 'center', '#A9BEF0'));
      ids.forEach((id, i) => {
        T(x, nm(id), 22, 20, 110 + i * ch + ch / 2);
        ph.forEach((p, j) => {
          x.fillStyle = (i + j) % 2 ? '#0E1F57' : '#12276A'; x.fillRect(160 + j * cw + 4, 110 + i * ch + 4, cw - 8, ch - 8);
          draw(x, id, p[0], 160 + j * cw + cw / 2 + 20, 110 + i * ch + ch / 2 + 10, 4.6, {}, p[1]);
          x.strokeStyle = 'rgba(255,210,31,.55)'; x.setLineDash([6, 6]); x.lineWidth = 2; const fx = 160 + j * cw + cw / 2 + 20 + 14 * 4.6 * 1.15; x.beginPath(); x.moveTo(fx, 110 + i * ch + 30); x.lineTo(fx, 110 + i * ch + ch - 30); x.stroke(); x.setLineDash([]);
        });
      });
      T(x, 'čárkovaně = přední okraj trupu', 16, 20, 110 + ids.length * ch - 20, 'left', '#FFD21F');
      out.ruce = c.toDataURL('image/png');
    }
    if (ONLY.includes('santa')) {
      const [c, x] = mk(1500, 620, 'Santa červený: kolo 2 (vlevo) a kolo 3 (vpravo) – ruka pod vousy u zad, nižší čepice, výraz podle pózy');
      [1, 0].forEach((pu, j) => {
        K.r2 = true; draw(x, 'santa', pu, 200 + j * 360, 330, 4.4); K.r2 = false;
        draw(x, 'santa', pu, 950 + j * 360, 330, 4.4);
      });
      T(x, 'kolo 2: zapnuto / vypnuto', 20, 380, 590, 'center', '#A9BEF0'); T(x, 'kolo 3: zapnuto / vypnuto', 20, 1130, 590, 'center', '#A9BEF0');
      x.fillStyle = '#A9BEF0'; x.fillRect(745, 80, 3, 480);
      out.santa = c.toDataURL('image/png');
    }
    return out;
  }, [IDS, ONLY]);
  for (const k of ['velke', 'hitbox', 'santa', 'ruce']) if (r[k]) save({ velke: 'vsechny-velke.png', hitbox: 'vsechny-hitbox.png', santa: 'santa-detail.png', ruce: 'ruce-detail.png' }[k], r[k]);
  console.log('rozměry (š × v, pokrytí kruhu %, okraje):');
  for (const id of IDS.concat(['zombB'])) { const a = r.mer[id + 1], b = r.mer[id + 0]; console.log(id.padEnd(7), 'zap', a.w, '×', a.h, a.cov + '%', `[${a.x0},${a.x1}]×[${a.y0},${a.y1}]`, ' vyp', b.w, '×', b.h, b.cov + '%', `[${b.x0},${b.x1}]×[${b.y0},${b.y1}]`); }
  fs.writeFileSync(`${OUT}/rozmery.json`, JSON.stringify(r.mer, null, 1));
  if (errs.length) { bad = 1; console.log('CHYBY', errs.slice(0, 3)); }
  await browser.close();
  if (ONLY.includes('hra')) {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
    const img = await page.evaluate((IDS) => {
      const T = window.__t, D = T.k17do, cvs = document.getElementById('c');
      const cw = 120, ch = 96, cell = cw * 2 + 6, lw = 140, SC = [[1, 'Les', 1], [4, 'Velkoměsto', 1], [7, 'Nad mraky', 1], [10, 'Severní pól', 1], [1, 'Les – vypnuto', 0]];
      const sh = document.createElement('canvas'); sh.width = lw + SC.length * cell; sh.height = 50 + IDS.length * (ch + 6);
      const S = sh.getContext('2d'); S.fillStyle = '#0C1B4D'; S.fillRect(0, 0, sh.width, sh.height);
      S.font = '800 15px Arial'; S.textBaseline = 'middle';
      SC.forEach((s, j) => { S.fillStyle = '#fff'; S.textAlign = 'center'; S.fillText(s[1] + ' (1:1 | 2×)', lw + j * cell + cell / 2, 24); });
      IDS.forEach((id, i) => {
        S.textAlign = 'left'; S.fillStyle = '#fff'; S.font = '800 15px Arial'; S.fillText(T.k17().list.char.find((q) => q.id === id).n, 8, 46 + i * (ch + 6) + ch / 2);
        SC.forEach((sc, j) => {
          D.sel({ char: id, rocket: 'rk', trail: 'fire' });
          let sd = 99 + sc[0]; Math.random = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
          window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(sc[0]); T.pause(false); T.start(); T.step(1 / 60);
          for (let f = 0; f < 150; f++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 330); T.step(1 / 60); }
          T.k5set({ obs: [], prs: [], nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 });
          for (let f = 0; f < 30; f++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 330); T.step(1 / 60); }
          T.hold(!!sc[2]); for (let f = 0; f < 14; f++) T.step(1 / 60);
          T.draw();
          const P = D.pos(), z = cvs.width / cvs.getBoundingClientRect().width, X = lw + j * cell, Y = 40 + i * (ch + 6);
          S.drawImage(cvs, P.x - (cw / 2 + 18) * z, P.y - (ch / 2) * z, cw * z, ch * z, X, Y, cw, ch);
          S.drawImage(cvs, P.x - (cw / 4 + 6) * z, P.y - (ch / 4) * z, (cw / 2) * z, (ch / 2) * z, X + cw + 2, Y, cw, ch);
        });
      });
      D.sel({ char: 'santa' });
      return sh.toDataURL('image/png');
    }, IDS);
    save('vsechny-ve-hre.png', img);
    if (errs.length) { bad = 1; console.log('CHYBY', errs.slice(0, 3)); }
    await browser.close();
  }
  console.log('hotovo', OUT);
  process.exit(bad);
})();
