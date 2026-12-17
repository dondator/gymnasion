// Filmové pásy drobných efektů za letu: těsný průlet (near) a celá řada dárků (row).
// Spuštění: node fxshot.js složka [přípona]   (HRA=cesta pro jinou verzi hry, např. původní pro porovnání)
// Uloží fx-<near|row>-<šířka>[-low][přípona].png: řada výřezů kolem postavy v časech po události + jeden celý snímek.
const { open } = require('./h.js');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || require('os').tmpdir();
const SUF = process.argv[3] || '';
const VPS = [[1280, 720], [844, 390]];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [w, h] of VPS) for (const low of [0, 1]) {
    const { browser, page, errs } = await open({ width: w, height: h }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:lowfx': !!low } , wait: 600 });
    const r = await page.evaluate(async (low) => {
      const T = window.__t, G = () => T.g(), K = () => T.k5();
      if (window.setLowFx) window.setLowFx(!!low);
      const FAR = { nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 };
      const C = document.getElementById('c');
      const fresh = () => { window.__god = false; T.set('tut', 3); T.set('hh', [0, 0]); T.set('upl', {}); T.set('norev', 1); T.set('one', {}); T.sec(0); T.start(); T.k5set(Object.assign({ obs: [], prs: [], rows: {} }, FAR)); T.hold(false); };
      const step = (yy) => { T.k5set({ y: yy, vy: 0 }); T.k5set(FAR); T.step(1 / 60); };
      // výřez kolem postavy (světové souřadnice 960 × 540, plátno je zvětšené)
      const sc = C.width / 960;
      const crop = (cx, cy) => { const cw = 300 * sc, ch = 220 * sc, o = document.createElement('canvas'); o.width = 300; o.height = 220; o.getContext('2d').drawImage(C, cx * sc - cw / 2, cy * sc - ch / 2, cw, ch, 0, 0, 300, 220); return o; };
      const strip = (frames, lab) => { const s = document.createElement('canvas'); s.width = frames.length * 304; s.height = 240; const x = s.getContext('2d'); x.fillStyle = '#222'; x.fillRect(0, 0, s.width, s.height); frames.forEach((f, i) => { x.drawImage(f[0], i * 304, 0); x.fillStyle = '#fff'; x.font = '14px Arial'; x.fillText(lab + ' ' + f[1], i * 304 + 6, 236); }); return s.toDataURL('image/png'); };
      const TT = [0, 0.05, 0.1, 0.17, 0.25, 0.35, 0.5];
      const run = (setup, done, cyF) => {
        fresh(); for (let i = 0; i < 30; i++) step(250);
        const o = setup();
        let at = -1, frames = [], full = null, i = 0, t0 = 0, cy = 250;
        for (; i < 400; i++) {
          step(o.yy);
          if (at < 0 && done()) { at = i; cy = cyF ? cyF() : o.yy; }
          if (at >= 0) {
            const el = (i - at) / 60;
            const nx = TT.find((q) => Math.abs(q - el) < 0.5 / 60 + 1e-6);
            if (nx != null) { document.getElementById('c').getContext('2d').globalAlpha = 1; T.draw(); T.post(); frames.push([crop(G().PX + 40, cy), nx.toFixed(2) + ' s']); if (nx === 0.1) full = C.toDataURL('image/png'); }
            if (el > 0.55) break;
          }
        }
        return { frames, full };
      };
      // těsný průlet: komín, výška 20 px nad polohou stání
      const near = run(() => { const o = { k: 'ch', x: G().PX + 260, y: G().GROUND - 100, len: 200, a: Math.PI / 2, spin: 0, min: 999 }; T.k5set({ obs: [o] }); return { yy: o.y - 100 - 34 - 20 }; }, () => K().N.near > 0);
      // celá řada 3 dárků
      const row = run(() => { const PX = G().PX, mk = (i) => ({ x: PX + 200 + i * 38, y: 250, c: i % 3, r: 9, z: 0 }); T.k5set({ prs: [mk(0), mk(1), mk(2)], rows: { 9: { n: 3, got: 0, dead: false } } }); return { yy: 250 }; }, () => K().N.row > 0);
      return { near: strip(near.frames, 'near'), nearF: near.full, row: strip(row.frames, 'row'), rowF: row.full };
    }, low);
    const tag = w + (low ? '-low' : '') + SUF;
    for (const k of ['near', 'row']) {
      fs.writeFileSync(path.join(OUT, 'fx-' + k + '-' + tag + '.png'), Buffer.from(r[k].split(',')[1], 'base64'));
      if (r[k + 'F']) fs.writeFileSync(path.join(OUT, 'fx-' + k + '-full-' + tag + '.png'), Buffer.from(r[k + 'F'].split(',')[1], 'base64'));
    }
    if (errs.length) console.log('chyby:', errs);
    await browser.close();
  }
  console.log('hotovo:', OUT);
})();
