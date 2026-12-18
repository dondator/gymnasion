// K17 kolo 2: čtyři první modely postav (Santa červený, Zombík, Nindža, Tučňák), dvě pózy (pohon zapnutý / vypnutý).
// node kolo2.js [složka]  → modely-velke.png, modely-ve-hre.png, modely-hitbox.png, pred-po-kolo2.png
const { open } = require('./h.js');
const fs = require('fs');
const OUT = process.argv[2] || require('os').tmpdir();
const IDS = ['santa', 'zomb', 'ninja', 'peng'];
const save = (n, u) => fs.writeFileSync(`${OUT}/${n}`, Buffer.from(u.split(',')[1], 'base64'));
(async () => {
  let bad = 0;
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 300 });
    await page.goto(page.url().split('?')[0] + '?art=1');
    await page.waitForTimeout(700);
    const r = await page.evaluate((IDS) => {
      const G = window.__gyArt, K = G.K17, out = {};
      const nm = (id) => G.SHOP.char[1].find((x) => x[0] === id)[1];
      const Lc = (id) => Object.assign({ pack: 'rk', pv: 'grey' }, G.fig(id));
      const draw = (x, id, pu, cx, cy, k, extra) => { G.flame(0.3); x.save(); x.translate(cx, cy); x.scale(k, k); G.figure(x, Lc(id), Object.assign({ sw: 2, flame: pu > 0.5, pv: 1, pu }, extra || {})); x.restore(); };
      const T = (x, t, s, X, Y, al, col) => { x.fillStyle = col || '#fff'; x.font = '800 ' + s + 'px Arial'; x.textAlign = al || 'left'; x.textBaseline = 'middle'; x.fillText(t, X, Y); };
      const mk = (w, h, t) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, w, h); if (t) T(x, t, 30, 24, 36); return [c, x]; };
      // (a) velké modely: zapnuto / vypnuto, u Santy navíc s popruhem
      {
        const [c, x] = mk(1900, 70 + 4 * 520, 'Kolo 2: první čtyři modely – pohon ZAPNUTÝ (vlevo) a VYPNUTÝ, padá (vpravo)');
        IDS.forEach((id, i) => {
          const y0 = 70 + i * 520;
          x.fillStyle = i % 2 ? '#0E1F57' : '#12276A'; x.fillRect(0, y0, c.width, 510);
          T(x, nm(id), 30, 30, y0 + 40);
          draw(x, id, 1, 430, y0 + 250, 4.6); draw(x, id, 0, 860, y0 + 250, 4.6);
          T(x, 'zapnuto', 20, 400, y0 + 490, 'center', '#A9BEF0'); T(x, 'vypnuto', 20, 840, y0 + 490, 'center', '#A9BEF0');
          if (id === 'santa') {
            K.strap = true; draw(x, id, 1, 1330, y0 + 250, 4.6); draw(x, id, 0, 1720, y0 + 250, 4.6); K.strap = false;
            T(x, 's koženým popruhem: zapnuto / vypnuto', 20, 1500, y0 + 490, 'center', '#A9BEF0');
            x.fillStyle = '#A9BEF0'; x.fillRect(1080, y0 + 30, 3, 400);
          }
        });
        out.a = c.toDataURL('image/png');
      }
      // (c) hitbox: kruh r = 15 kolem středu + společný obrys (průnik / sjednocení obrysů všech čtyř)
      {
        const [c, x] = mk(1900, 760, 'Kolizní kruh (žlutě, beze změny) a obrys postav (bez pohonu) – stejná velikost');
        const k = 4.4;
        [1, 0].forEach((pu, r) => IDS.forEach((id, i) => {
          const cx = 210 + i * 420, cy = 250 + r * 330;
          draw(x, id, pu, cx, cy, k);
          x.strokeStyle = '#FFD21F'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, 15 * k, 0, 7); x.stroke();
          T(x, nm(id) + (pu ? ' – zapnuto' : ' – vypnuto'), 18, cx, cy + 150, 'center');
        }));
        // společný obrys: obrysy postav bez pohonu přes sebe (každá jinou barvou)
        out.c = c.toDataURL('image/png');
        const W = 420, cc = document.createElement('canvas'); cc.width = W * 2; cc.height = 420; const xx = cc.getContext('2d');
        xx.fillStyle = '#0C1B4D'; xx.fillRect(0, 0, cc.width, cc.height);
        const cols = ['#F0303A', '#A6E05A', '#93A3D8', '#6FCBF5'], box = {};
        [1, 0].forEach((pu, r) => {
          IDS.forEach((id, i) => {
            const t = document.createElement('canvas'); t.width = W; t.height = 420; const tx = t.getContext('2d', { willReadFrequently: true });
            G.flame(0.3); tx.translate(W / 2, 230); tx.scale(4.4, 4.4); G.figure(tx, Lc(id), { sw: 2, flame: false, pv: 1, pu, noRocket: true });
            const d = tx.getImageData(0, 0, W, 420).data; let x0 = W, x1 = 0, y0 = 420, y1 = 0;
            for (let p = 0; p < W * 420; p++) if (d[p * 4 + 3] > 40) { const px = p % W, py = (p / W) | 0; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
            box[id + pu] = [Math.round((x1 - x0) / 4.4), Math.round((y1 - y0) / 4.4)];
            xx.strokeStyle = cols[i]; xx.lineWidth = 3; xx.strokeRect(r * W + x0, y0, x1 - x0, y1 - y0);
          });
          xx.strokeStyle = '#FFD21F'; xx.lineWidth = 3; xx.beginPath(); xx.arc(r * W + W / 2, 230, 15 * 4.4, 0, 7); xx.stroke();
          T(xx, pu ? 'obrysy – zapnuto' : 'obrysy – vypnuto', 18, r * W + W / 2, 400, 'center');
        });
        // spojit do jednoho obrázku
        const [c2, x2] = mk(1900, 760 + 440);
        x2.drawImage(c, 0, 0); x2.drawImage(cc, 110, 760);
        T(x2, 'Rámečky = šířka × výška kresby postavy (barva: Santa červeně, Zombík zeleně, Nindža fialově, Tučňák modře)', 18, 1000, 800);
        IDS.forEach((id, i) => T(x2, nm(id) + ': ' + box[id + 1].join(' × ') + ' (zapnuto), ' + box[id + 0].join(' × ') + ' (vypnuto)', 18, 1000, 850 + i * 34, 'left', cols[i]));
        out.c = c2.toDataURL('image/png');
        out.box = box;
      }
      // (d) původní vs kolo 1 vs kolo 2
      {
        const [c, x] = mk(1900, 70 + 4 * 330, 'Původní (kulaté) – kolo 1 – kolo 2 (zapnuto)');
        IDS.forEach((id, i) => {
          const y0 = 70 + i * 330;
          x.fillStyle = i % 2 ? '#0E1F57' : '#12276A'; x.fillRect(0, y0, c.width, 320);
          T(x, nm(id), 26, 30, y0 + 160);
          K.oldArt = true; draw(x, id, 1, 520, y0 + 160, 4); K.oldArt = false;
          K.r1 = true; draw(x, id, 1, 1000, y0 + 160, 4); K.r1 = false;
          draw(x, id, 1, 1480, y0 + 160, 4);
          if (!i) { T(x, 'původní', 20, 500, y0 + 300, 'center', '#A9BEF0'); T(x, 'kolo 1', 20, 980, y0 + 300, 'center', '#A9BEF0'); T(x, 'kolo 2', 20, 1460, y0 + 300, 'center', '#A9BEF0'); }
        });
        out.d = c.toDataURL('image/png');
      }
      return out;
    }, IDS);
    save('modely-velke.png', r.a); save('modely-hitbox.png', r.c); save('pred-po-kolo2.png', r.d);
    console.log('obrysy (šířka × výška v herních jednotkách, bez pohonu):', JSON.stringify(r.box));
    if (errs.length) { bad = 1; console.log('CHYBY', errs.slice(0, 3)); }
    await browser.close();
  }
  // (b) ve hře: les a severní pól, obě pózy, 1:1 a 2×
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
    const img = await page.evaluate((IDS) => {
      const T = window.__t, D = T.k17do, cvs = document.getElementById('c');
      const cw = 170, ch = 130, cell = cw * 2 + 8, lw = 150, SC = [[1, 'Les'], [10, 'Severní pól']];
      const sh = document.createElement('canvas'); sh.width = lw + 4 * cell; sh.height = 60 + IDS.length * (ch + 10);
      const S = sh.getContext('2d'); S.fillStyle = '#0C1B4D'; S.fillRect(0, 0, sh.width, sh.height);
      S.fillStyle = '#fff'; S.font = '800 18px Arial'; S.textAlign = 'center'; S.textBaseline = 'middle';
      let j = 0;
      for (const sc of SC) for (const on of [1, 0]) { S.fillText(sc[1] + (on ? ' – zapnuto' : ' – vypnuto') + ' (1:1 | 2×)', lw + j * cell + cell / 2, 28); j++; }
      IDS.forEach((id, i) => {
        S.textAlign = 'left'; S.fillStyle = '#fff'; S.font = '800 17px Arial'; S.fillText(T.k17().list.char.find((q) => q.id === id).n, 10, 50 + i * (ch + 10) + ch / 2);
        let j = 0;
        for (const sc of SC) for (const on of [1, 0]) {
          D.sel({ char: id, rocket: 'rk', trail: 'fire' });
          let sd = 99 + sc[0]; Math.random = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
          window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(sc[0]); T.pause(false); T.start(); T.step(1 / 60);
          for (let f = 0; f < 150; f++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 330); T.step(1 / 60); }
          T.k5set({ obs: [], prs: [], nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 });
          for (let f = 0; f < 30; f++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 330); T.step(1 / 60); }
          T.hold(!!on); for (let f = 0; f < 14; f++) T.step(1 / 60);
          T.draw();
          const P = D.pos(), z = cvs.width / cvs.getBoundingClientRect().width, X = lw + j * cell, Y = 46 + i * (ch + 10);
          S.drawImage(cvs, P.x - (cw / 2 + 25) * z, P.y - (ch / 2) * z, cw * z, ch * z, X, Y, cw, ch);
          S.drawImage(cvs, P.x - (cw / 4) * z, P.y - (ch / 4) * z, (cw / 2) * z, (ch / 2) * z, X + cw + 3, Y, cw, ch);
          j++;
        }
      });
      D.sel({ char: 'santa' });
      return sh.toDataURL('image/png');
    }, IDS);
    save('modely-ve-hre.png', img);
    if (errs.length) { bad = 1; console.log('CHYBY', errs.slice(0, 3)); }
    await browser.close();
  }
  console.log('hotovo', OUT);
  process.exit(bad);
})();
