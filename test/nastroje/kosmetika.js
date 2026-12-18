// K17: obrázky kosmetiky ke schválení a měření kontrastu postav na skutečných pozadích kapitol.
// node kosmetika.js [složka] ['{"only":"prehled,pozadi,pohony,kombinace,obchod","chars":["peng"]}']
// Ukládá postavy-prehled.png, postavy-pozadi.png (+ kontrast.json), pohony-stopy.png, kombinace.png, obchod-<záložka>-<šířka>.png.
// Kontrast: hra se vykreslí dvakrát (postava skrytá / bez pohonu, háček __t.k17do.hide), rozdíl = maska postavy.
// Okraj = pixely masky do 2 px od kraje; pro každý se porovná barva postavy s pozadím přesně za ní (WCAG poměr).
// Výsledek: medián poměru na okraji a podíl okraje s poměrem ≥ 3 (WCAG 1.4.11 pro grafiku).
const { open } = require('./h.js');
const fs = require('fs');
const OUT = process.argv[2] || require('os').tmpdir();
const A = JSON.parse(process.argv[3] || '{}');
const ONLY = (A.only || 'predpo,drzeni,hitbox,prehled,pozadi,pohony,kombinace,obchod').split(',');
const CHARS = A.chars || ['santa', 'santaB', 'santaG', 'peng', 'robot', 'astro', 'ninja', 'elf', 'snow', 'zomb', 'santaZ'];
const SECS = [[1, 'Zasněžený les'], [4, 'Velkoměsto'], [7, 'Nad mraky'], [10, 'Severní pól']];
const save = (name, url) => fs.writeFileSync(`${OUT}/${name}`, Buffer.from(url.split(',')[1], 'base64'));
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 };
(async () => {
  let bad = 0;
  // ---------- 1, 3, 4: velké náhledy přes ?art=1
  if (ONLY.some((k) => ['prehled', 'pohony', 'predpo', 'drzeni', 'hitbox'].includes(k))) {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0, wait: 300 });
    await page.goto(page.url().split('?')[0] + '?art=1');
    await page.waitForTimeout(700);
    const r = await page.evaluate(([ONLY, CHARS]) => {
      const G = window.__gyArt, out = {};
      const it = (cat, id) => G.SHOP[cat][1].find((x) => x[0] === id);
      const pill = (x, txt, col, fg, cx, cy, fs) => {
        x.font = '800 ' + fs + 'px Arial'; const w = x.measureText(txt).width + fs * 1.1, h = fs * 1.5;
        x.fillStyle = col; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); x.fill();
        x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, cx, cy + 1); return w;
      };
      const cond = (m, p) => (m.ach ? 'Za výkon: ' + G.K17.ACH[m.ach] : p ? p.toLocaleString('cs-CZ') + ' dárků' : 'Zdarma (základ)');
      const Lc = (id) => Object.assign({ pack: 'rk', pv: 'grey' }, G.fig(id));
      const bbox = (draw) => { // obrys kresby (několik fází plamene)
        const W = 400, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d', { willReadFrequently: true });
        for (const f of [0.02, 0.2, 0.47, 0.64, 0.9]) { G.flame(f); x.setTransform(1, 0, 0, 1, W / 2, W / 2); draw(x); }
        const d = x.getImageData(0, 0, W, W).data; let x0 = W, y0 = W, x1 = 0, y1 = 0;
        for (let y = 0; y < W; y++) for (let xx = 0; xx < W; xx++) if (d[(y * W + xx) * 4 + 3] > 8) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        return { x0: x0 - W / 2, x1: x1 - W / 2, y0: y0 - W / 2, y1: y1 - W / 2 };
      };
      // návrh K17: postava dnes vs nově (stejné měřítko), dvě varianty rukou, obrys zásahu přes postavy
      const drawAt = (x, L, o, cx, cy, k) => { x.save(); x.translate(cx, cy); x.scale(k, k); G.figure(x, L, o); x.restore(); };
      const title = (x, t) => { x.fillStyle = '#fff'; x.font = '800 30px Arial'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(t, 24, 36); };
      const PCH = ['santa', 'ninja', 'zomb', 'peng', 'robot', 'astro', 'elf', 'snow', 'skel', 'pern'];
      if (ONLY.includes('predpo')) {
        const cw = 440, ch = 340, cols = 4, c = document.createElement('canvas'); c.width = cw * cols; c.height = 70 + ch * 3;
        const x = c.getContext('2d'); x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, c.width, c.height);
        title(x, 'Postavy: dnes (vlevo) a nově (vpravo) – štíhlejší, natočené doprava, ruka na ovladači pohonu');
        PCH.forEach((id, i) => {
          const cx = (i % cols) * cw, cy = 70 + Math.floor(i / cols) * ch, L = Object.assign({ pack: 'rk', pv: 'grey' }, G.fig(id));
          x.fillStyle = '#12276A'; x.beginPath(); x.roundRect(cx + 8, cy + 6, cw - 16, ch - 14, 16); x.fill();
          G.flame(0.3);
          G.K17.oldArt = true; drawAt(x, L, { sw: 2, flame: true, pv: 1 }, cx + 135, cy + 130, 2.6); G.K17.oldArt = false;
          drawAt(x, L, { sw: 2, flame: true, pv: 1 }, cx + 330, cy + 130, 2.6);
          x.fillStyle = '#A9BEF0'; x.font = '700 15px Arial'; x.textAlign = 'center'; x.fillText('dnes', cx + 120, cy + 312); x.fillText('nově', cx + 315, cy + 312);
          x.fillStyle = '#fff'; x.font = '800 20px Arial'; x.fillText(it('char', id)[1] + (((it('char', id)[5] || {}).old) ? ' (starší kus)' : ''), cx + cw / 2, cy + 288);
        });
        out.predpo = c.toDataURL('image/png');
      }
      if (ONLY.includes('drzeni')) {
        const ids = ['santa', 'ninja', 'snow'], cw = 300, c = document.createElement('canvas'); c.width = 260 + cw * 3; c.height = 70 + 2 * 290;
        const x = c.getContext('2d'); x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, c.width, c.height);
        title(x, 'Držení rukou: A = ruka na ovladači pohonu, B = ruce u těla');
        ['A', 'B'].forEach((p, r) => {
          const y0 = 70 + r * 290;
          x.fillStyle = r ? '#0E1F57' : '#12276A'; x.fillRect(0, y0, c.width, 280);
          x.fillStyle = '#fff'; x.font = '800 24px Arial'; x.textAlign = 'left'; x.fillText(p === 'A' ? 'A: na ovladači' : 'B: u těla', 20, y0 + 140);
          G.K17.pose = p;
          ids.forEach((id, j) => { G.flame(0.3); drawAt(x, Object.assign({ pack: 'rk', pv: 'grey' }, G.fig(id)), { sw: 2, flame: true, pv: 1 }, 260 + j * cw + cw / 2 + 10, y0 + 130, 3.2); });
        });
        G.K17.pose = 'A';
        out.drzeni = c.toDataURL('image/png');
      }
      if (ONLY.includes('hitbox')) {
        // zásah: hra počítá vzdálenost středu postavy od osy překážky; trám má poloviční tloušťku 9, práh 24 → kruh r = 15
        // (rampouchy 26 − ~9, střela: střed do 30 → r ≈ 16). Kreslí se kruh r = 15 a čárkovaně r = 16.
        const cw = 300, cols = 5, c = document.createElement('canvas'); c.width = cw * cols; c.height = 70 + 2 * 300;
        const x = c.getContext('2d'); x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, c.width, c.height);
        title(x, 'Obrys zásahu (žlutě, pro všechny postavy stejný) přes novou kresbu');
        PCH.forEach((id, i) => {
          const cx = (i % cols) * cw + cw / 2 + 20, cy = 70 + Math.floor(i / cols) * 300 + 140, k = 3.4;
          G.flame(0.3); drawAt(x, Object.assign({ pack: 'rk', pv: 'grey' }, G.fig(id)), { sw: 2, flame: true, pv: 1 }, cx, cy, k);
          x.strokeStyle = '#FFD21F'; x.lineWidth = 3; x.setLineDash([]); x.beginPath(); x.arc(cx, cy, 15 * k, 0, 7); x.stroke();
          x.setLineDash([6, 6]); x.beginPath(); x.arc(cx, cy, 16 * k, 0, 7); x.stroke(); x.setLineDash([]);
          x.fillStyle = '#fff'; x.font = '800 18px Arial'; x.textAlign = 'center'; x.fillText(it('char', id)[1], cx - 20, cy + 130);
        });
        out.hitbox = c.toDataURL('image/png');
      }
      if (ONLY.includes('prehled')) {
        const cw = 300, ch = 360, cols = 6, n = CHARS.length, c = document.createElement('canvas');
        c.width = cw * cols; c.height = ch * Math.ceil(n / cols) + 70;
        const x = c.getContext('2d');
        x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, c.width, c.height);
        x.fillStyle = '#fff'; x.font = '800 30px Arial'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('Postavy – nová nabídka (základní raketa se přebarví podle postavy)', 24, 36);
        CHARS.forEach((id, i) => {
          const I = it('char', id), m = I[5] || {}, L = Lc(id), cx = (i % cols) * cw + cw / 2, top = 70 + Math.floor(i / cols) * ch;
          x.fillStyle = '#12276A'; x.beginPath(); x.roundRect(cx - cw / 2 + 8, top + 6, cw - 16, ch - 14, 18); x.fill();
          const o = { sw: 2, flame: true, pv: 1 }, b = bbox((q) => G.figure(q, L, o)), k = Math.min(3.1, 210 / (b.y1 - b.y0), 250 / (b.x1 - b.x0));
          G.flame(0.3);
          x.save(); x.translate(cx - ((b.x0 + b.x1) / 2) * k, top + 125 - ((b.y0 + b.y1) / 2) * k); x.scale(k, k); G.figure(x, L, o); x.restore();
          x.fillStyle = '#fff'; x.font = '800 24px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(I[1], cx, top + 262);
          const R = G.RAR[I[2]];
          if (m.lim) { pill(x, R[0], R[1], '#050D2E', cx - 62, top + 294, 15); pill(x, 'Vánoce 2026', '#F0303A', '#fff', cx + 50, top + 294, 15); } else pill(x, R[0], R[1], '#050D2E', cx, top + 294, 15);
          x.fillStyle = m.ach ? '#A9BEF0' : '#FFD21F'; x.font = '700 16px Arial'; x.fillText(cond(m, I[3]), cx, top + 326);
        });
        out.prehled = c.toDataURL('image/png');
      }
      if (ONLY.includes('pohony')) {
        // řádky = kusy, sloupce = ladění teplé / ledové / zlaté (Santa červený, modrý, zelený); legendární jen vlastní podoba
        const tones = [['santa', 'Teplé (Santa červený)'], ['santaB', 'Ledové (Santa modrý)'], ['santaG', 'Zlaté (Santa zelený)']];
        const rks = G.SHOP.rocket[1].filter((q) => !(q[5] || {}).old), trs = G.SHOP.trail[1].filter((q) => !(q[5] || {}).old);
        const cw = 330, rh = 180, lw = 260, c = document.createElement('canvas');
        c.width = (lw + cw * 3) * 2 + 30; c.height = 110 + Math.max(rks.length, trs.length) * rh;
        const x = c.getContext('2d');
        x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, c.width, c.height);
        x.fillStyle = '#fff'; x.font = '800 30px Arial'; x.textAlign = 'left'; x.textBaseline = 'middle';
        x.fillText('Pohony', 24, 34); x.fillText('Stopy', lw + cw * 3 + 54, 34);
        const head = (x0) => tones.forEach((t, j) => { x.fillStyle = '#A9BEF0'; x.font = '700 17px Arial'; x.textAlign = 'center'; x.fillText(t[1], x0 + j * cw + cw / 2, 78); });
        head(lw); head(lw + cw * 3 + 30);
        const label = (y, I, x0) => {
          const m = I[5] || {}; x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '800 20px Arial'; x.fillText(I[1], x0 + 18, y - 26);
          const R = G.RAR[I[2]]; x.font = '800 14px Arial'; const w = x.measureText(R[0]).width + 16; x.fillStyle = R[1]; x.beginPath(); x.roundRect(x0 + 18, y - 8, w, 22, 11); x.fill(); x.fillStyle = '#050D2E'; x.fillText(R[0], x0 + 26, y + 4);
          x.fillStyle = m.ach ? '#A9BEF0' : '#FFD21F'; x.font = '700 14px Arial'; x.fillText(cond(m, I[3]), x0 + 18, y + 32);
        };
        rks.forEach((I, i) => {
          const y = 110 + i * rh + rh / 2, m = I[5] || {};
          x.fillStyle = i % 2 ? '#0E1F57' : '#12276A'; x.fillRect(0, y - rh / 2, lw + cw * 3, rh);
          label(y, I, 0);
          (m.leg ? [tones[0]] : tones).forEach((t, j) => {
            const L = Object.assign(Lc(t[0]), { pack: I[0], pv: 'grey' }), o = { sw: 2, flame: true, pv: 1 };
            const b = bbox((q) => G.figure(q, L, o)), k = Math.min(1.8, (rh - 16) / (b.y1 - b.y0), (cw - 30) / (b.x1 - b.x0));
            G.flame(0.3); x.save(); x.translate(lw + j * cw + cw / 2 - ((b.x0 + b.x1) / 2) * k, y - ((b.y0 + b.y1) / 2) * k); x.scale(k, k); G.figure(x, L, o); x.restore();
          });
          if (m.leg) { x.fillStyle = '#A9BEF0'; x.font = '700 16px Arial'; x.textAlign = 'center'; x.fillText('Legendární: jedna vlastní podoba', lw + cw * 2, y); }
        });
        const X0 = lw + cw * 3 + 30;
        trs.forEach((I, i) => {
          const y = 110 + i * rh + rh / 2, m = I[5] || {};
          x.fillStyle = i % 2 ? '#0E1F57' : '#12276A'; x.fillRect(X0 - 30 + 30, y - rh / 2, lw + cw * 3, rh);
          label(y, I, X0 - 0 - lw + lw);
          (m.leg ? [tones[0]] : tones).forEach((t, j) => {
            const L = Lc(t[0]), sd = G.seed(); G.seed(11 + i * 7);
            G.K17.fp = G.TONE[G.look(L).tone].fl; G.K17.pa = G.look(L).pal;
            const nq = I[0] === 'aur' ? 34 : 16;
            for (let q = 0; q < nq; q++) {
              const px = X0 + lw + j * cw + cw * 0.86 - q * cw * (0.8 / nq), py = I[0] === 'aur' ? y + 10 + Math.sin(q * 0.25) * 6 : y - 34 + q * 4 + Math.sin(q * 1.7) * 8;
              const p = I[0] === 'fire' ? G.mkTrail('fire', px, py) : G.k17Trail(I[0], px, py, L);
              G.flame(q * (I[0] === 'aur' ? 0.04 : 0.13));
              x.fillStyle = p.c; const s2 = p.s * (I[0] === 'aur' ? 2.6 : 1.9);
              if (G.shp(x, p, s2)) {} else if (p.sh === 'o') { x.beginPath(); x.arc(p.x, p.y, s2 / 2, 0, 7); x.fill(); } else if (p.sh === '*') G.star(x, p.c, p.x, p.y, s2, s2 * 0.4, 5, 0); else x.fillRect(p.x - s2 / 2, p.y - s2 / 2, s2, s2);
            }
            G.seed(sd);
          });
          if (m.leg) { x.fillStyle = '#A9BEF0'; x.font = '700 16px Arial'; x.textAlign = 'center'; x.fillText('Legendární: jedna vlastní podoba', X0 + lw + cw * 2, y); }
        });
        out.pohony = c.toDataURL('image/png');
      }
      return out;
    }, [ONLY, CHARS]);
    for (const k in r) save({ prehled: 'postavy-prehled.png', pohony: 'pohony-stopy.png', predpo: 'postavy-pred-po.png', drzeni: 'drzeni-AB.png', hitbox: 'hitbox.png' }[k], r[k]);
    if (errs.length) { bad = 1; console.log('CHYBY:', errs.slice(0, 4)); }
    await browser.close();
  }
  // ---------- 2: postavy v letu na skutečných pozadích + kontrast
  if (ONLY.includes('pozadi')) {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0, wait: 600 });
    const res = await page.evaluate(([CHARS, SECS]) => {
      const T = window.__t, D = T.k17do, cvs = document.getElementById('c');
      const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const cr = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const grab = () => { const c = document.createElement('canvas'); c.width = cvs.width; c.height = cvs.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(cvs, 0, 0); return { c, d: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height }; };
      const stats = (A, B, P) => { // A pozadí, B s postavou (bez pohonu), P = poloha postavy v pixelech plátna (jen okolí)
        const w = A.w, h = A.h, m = new Uint8Array(w * h);
        let x0 = w, y0 = h, x1 = 0, y1 = 0;
        for (let i = 0; i < w * h; i++) { const j = i * 4; if (P && (Math.abs((i % w) - P.x) > 70 * P.k || Math.abs(((i / w) | 0) - P.y) > 70 * P.k)) continue; if (Math.abs(A.d[j] - B.d[j]) + Math.abs(A.d[j + 1] - B.d[j + 1]) + Math.abs(A.d[j + 2] - B.d[j + 2]) > 24) { m[i] = 1; const xx = i % w, yy = (i / w) | 0; x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); } }
        const rs = [];
        for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
          const i = yy * w + xx; if (!m[i]) continue;
          let edge = false; for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (yy + dy) * w + xx + dx; if (!m[q]) { edge = true; break; } }
          if (!edge) continue;
          const j = i * 4; rs.push(cr(lum(B.d[j], B.d[j + 1], B.d[j + 2]), lum(A.d[j], A.d[j + 1], A.d[j + 2])));
        }
        rs.sort((a, b) => a - b);
        return { med: rs.length ? +rs[rs.length >> 1].toFixed(2) : 0, p3: rs.length ? Math.round((rs.filter((v) => v >= 3).length / rs.length) * 100) : 0, n: rs.length, box: [x0, y0, x1, y1] };
      };
      const out = { st: {}, img: null };
      const cw1 = 170, ch1 = 130, cell = cw1 * 2 + 10, lw = 170, sheet = document.createElement('canvas');
      sheet.width = lw + SECS.length * cell; sheet.height = 60 + CHARS.length * (ch1 + 10);
      const S = sheet.getContext('2d'); S.fillStyle = '#0C1B4D'; S.fillRect(0, 0, sheet.width, sheet.height);
      S.fillStyle = '#fff'; S.font = '800 20px Arial'; S.textBaseline = 'middle'; S.textAlign = 'center';
      SECS.forEach((s, j) => S.fillText(s[1] + ' (1:1 | 2×)', lw + j * cell + cell / 2, 30));
      CHARS.forEach((id, i) => {
        S.textAlign = 'left'; S.fillStyle = '#fff'; S.font = '800 18px Arial'; S.fillText(T.k17().list.char.find((q) => q.id === id).n, 12, 60 + i * (ch1 + 10) + ch1 / 2 - 10);
        out.st[id] = {};
        SECS.forEach((s, j) => {
          D.sel({ char: id, rocket: 'rk', trail: 'fire' }); D.hide(false);
          let sd = 99 + s[0]; Math.random = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
          window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(s[0]); T.pause(false); T.start(); T.step(1 / 60); T.draw();
          for (let f = 0; f < 150; f++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 300); T.step(1 / 60); }
          T.k5set({ obs: [], prs: [], nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 });
          for (let f = 0; f < 40; f++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 300); T.step(1 / 60); }
          T.hold(true); for (let f = 0; f < 4; f++) T.step(1 / 60);
          window.__frz = true;
          D.hide(true); T.draw(); const A = grab();
          D.hide('pk'); T.draw(); const B = grab();
          D.hide(false); T.draw(); const C = grab();
          window.__frz = false;
          const r = stats(A, B, D.pos()); out.st[id][s[0]] = { med: r.med, p3: r.p3 };
          // výřez 1:1 a 2× kolem postavy (z celé kresby i s pohonem a stopou)
          const mx = (r.box[0] + r.box[2]) / 2, my = (r.box[1] + r.box[3]) / 2, k = cvs.width / cvs.getBoundingClientRect().width;
          const X = lw + j * cell, Y = 50 + i * (ch1 + 10);
          S.drawImage(C.c, mx - (cw1 / 2) * k - 20 * k, my - (ch1 / 2) * k, cw1 * k, ch1 * k, X, Y, cw1, ch1);
          S.drawImage(C.c, mx - (cw1 / 4) * k, my - (ch1 / 4) * k, (cw1 / 2) * k, (ch1 / 2) * k, X + cw1 + 4, Y, cw1, ch1);
          S.fillStyle = 'rgba(5,13,46,.85)'; S.fillRect(X + cw1 + 4, Y + ch1 - 22, cw1, 22); S.fillStyle = r.p3 >= 60 ? '#1FBF74' : r.p3 >= 40 ? '#FFD21F' : '#F0303A'; S.font = '700 13px Arial'; S.textAlign = 'center';
          S.fillText('okraj ≥3:1 ' + r.p3 + ' %  medián ' + String(r.med).replace('.', ','), X + cw1 + 4 + cw1 / 2, Y + ch1 - 11);
        });
        // měsíc v menu: plné barvy měsíce (#FFF1C2, stín #F3E0A4) – postava bez pohonu
        const mc = document.createElement('canvas'); mc.width = 220; mc.height = 220; const mx = mc.getContext('2d', { willReadFrequently: true });
        const one = (bg) => { mx.setTransform(1, 0, 0, 1, 0, 0); mx.fillStyle = bg; mx.fillRect(0, 0, 220, 220); return { d: mx.getImageData(0, 0, 220, 220).data, w: 220, h: 220 }; };
        D.sel({ char: id }); const L = T.k17().L, mo = {};
        for (const bg of ['#FFF1C2', '#F3E0A4']) { const A = one(bg); mx.setTransform(2.4, 0, 0, 2.4, 110, 110); D.fig(mx, L, { sw: 2, noRocket: true }); const B = { d: mx.getImageData(0, 0, 220, 220).data, w: 220, h: 220 }; mo[bg] = stats(A, B); }
        out.st[id].moon = { med: mo['#FFF1C2'].med, p3: mo['#FFF1C2'].p3 };
      });
      out.img = sheet.toDataURL('image/png');
      return out;
    }, [CHARS, SECS]);
    save('postavy-pozadi.png', res.img);
    fs.writeFileSync(`${OUT}/kontrast.json`, JSON.stringify(res.st, null, 1));
    console.log('kontrast (okraj ≥3:1 % / medián) les, město, mraky, pól, měsíc:');
    for (const id in res.st) console.log(id.padEnd(7), SECS.map((s) => res.st[id][s[0]].p3 + '%/' + res.st[id][s[0]].med).join('  '), ' měsíc', res.st[id].moon.p3 + '%/' + res.st[id].moon.med);
    if (errs.length) { bad = 1; console.log('CHYBY:', errs.slice(0, 4)); }
    await browser.close();
  }
  // ---------- 4: kombinace v letu (skutečné vykreslení hry: postava + pohon + stopa, kapitoly různě)
  if (ONLY.includes('kombinace')) {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0, wait: 600 });
    const img = await page.evaluate(() => {
      const T = window.__t, D = T.k17do, cvs = document.getElementById('c');
      const K = [['santa', 'jet', 'stars', 1], ['santaB', 'wing', 'snow', 10], ['peng', 'twin', 'aur', 7], ['ninja', 'star', 'conf', 4], ['santaG', 'prop', 'gifts', 1], ['santaZ', 'comet', 'crown', 10]];
      const cw = 420, ch = 340, sheet = document.createElement('canvas'); sheet.width = cw * 3; sheet.height = ch * 2 + 60;
      const S = sheet.getContext('2d'); S.fillStyle = '#0C1B4D'; S.fillRect(0, 0, sheet.width, sheet.height);
      S.fillStyle = '#fff'; S.font = '800 28px Arial'; S.textBaseline = 'middle'; S.fillText('Kombinace v letu: barvy pohonu a stopy se řídí postavou', 20, 32);
      const nm = (c, id) => T.k17().list[c].find((q) => q.id === id).n;
      K.forEach((k, i) => {
        D.sel({ char: k[0], rocket: k[1], trail: k[2] });
        let sd = 7 + i; Math.random = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
        window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(k[3]); T.pause(false); T.start(); T.step(1 / 60); T.draw();
        for (let f = 0; f < 150; f++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 420); T.step(1 / 60); }
        T.k5set({ obs: [], prs: [], nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 });
        // držení výšky pulzy (stopa vzniká jen při držení)
        for (let f = 0; f < 70; f++) { const G = T.g(); T.hold(G.y + G.vy * 0.1 > 420); T.step(1 / 60); }
        T.hold(true); for (let f = 0; f < 3; f++) T.step(1 / 60);
        T.draw();
        const P = D.pos(), z = cvs.width / cvs.getBoundingClientRect().width, X = (i % 3) * cw, Y = 60 + Math.floor(i / 3) * ch;
        const sw = 250 * z, sh = 158 * z;
        S.drawImage(cvs, P.x - sw * 0.74, P.y - sh * 0.5, sw, sh, X + 10, Y + 4, cw - 20, (cw - 20) * (158 / 250));
        S.fillStyle = '#fff'; S.font = '800 17px Arial'; S.textAlign = 'center';
        S.fillText(nm('char', k[0]) + ' + ' + nm('rocket', k[1]) + ' + ' + nm('trail', k[2]), X + cw / 2, Y + ch - 40);
        S.fillStyle = '#A9BEF0'; S.font = '700 15px Arial';
        S.fillText('ladění: ' + ({ warm: 'teplé', ice: 'ledové', gold: 'zlaté' }[T.k17().look.tone]) + (k[1] === 'comet' ? ' (kometa a korunky legendární)' : ''), X + cw / 2, Y + ch - 18);
        S.textAlign = 'left';
      });
      D.sel({ char: 'santa', rocket: 'rk', trail: 'fire' });
      return sheet.toDataURL('image/png');
    });
    save('kombinace.png', img);
    if (errs.length) { bad = 1; console.log('CHYBY:', errs.slice(0, 4)); }
    await browser.close();
  }
  // ---------- 5: obchod, tři záložky ve 1280×720, 844×390 a 390×844 (otočeně)
  if (ONLY.includes('obchod')) {
    for (const [w, h] of A.vps || [[1280, 720], [844, 390], [390, 844]]) {
      const { browser, page, errs } = await open({ width: w, height: h }, { ls: LS0, wait: 600, touch: w < h });
      for (const tb of ['char', 'rocket', 'trail']) {
        await page.evaluate((tb) => { const T = window.__t; T.set('nFl', 30); T.sec(7); T.bank(9500); T.k4do.shop(tb); }, tb);
        await page.waitForTimeout(700);
        await page.screenshot({ path: `${OUT}/obchod-${{ char: 'postavy', rocket: 'pohony', trail: 'stopy' }[tb]}-${w}.png` });
      }
      if (errs.length) { bad = 1; console.log(w, 'CHYBY:', errs.slice(0, 4)); }
      await browser.close();
    }
  }
  console.log('hotovo', OUT);
  process.exit(bad);
})();
