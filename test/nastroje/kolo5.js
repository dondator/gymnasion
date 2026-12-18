// K17 kolo 5: varianty rukou V1–V4 (Santa, Nindža), film letu, návrhy Zombíka, oprava Tučňáka, styly avatarů.
// node kolo5.js [složka] ['{"only":"ruce,film,zomb,tucnak,avatar"}']
const { open } = require('./h.js');
const fs = require('fs');
const OUT = process.argv[2] || require('os').tmpdir();
const A = JSON.parse(process.argv[3] || '{}');
const ONLY = (A.only || 'ruce,film,zomb,tucnak,avatar').split(',');
const save = (n, u) => fs.writeFileSync(`${OUT}/${n}`, Buffer.from(u.split(',')[1], 'base64'));
const VN = ['', 'V1 – stejná barva, jemný stín pod paží, manžeta', 'V2 – rukáv o stupeň tmavší, manžeta', 'V3 – stejná barva, silnější paže, výrazná rukavice', 'V4 – stejná barva, světlá horní hrana, stín, palčák s odleskem'];
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 300 });
  await page.goto(page.url().split('?')[0] + '?art=1');
  await page.waitForTimeout(700);
  const r = await page.evaluate(([ONLY, VN]) => {
    const G = window.__gyArt, K = G.K17, out = {};
    const nm = (id) => G.SHOP.char[1].find((x) => x[0] === id)[1];
    const Lc = (id) => Object.assign({ pack: 'rk', pv: 'grey' }, G.fig(id));
    const draw = (x, id, pu, cx, cy, k, ex, fl) => { G.flame(fl == null ? 0.3 : fl); x.save(); x.translate(cx, cy); x.scale(k, k); G.figure(x, Lc(id), Object.assign({ sw: 2, flame: pu > 0.5, pv: 1, pu }, ex || {})); x.restore(); };
    const T = (x, t, s, X, Y, al, col) => { x.fillStyle = col || '#fff'; x.font = '800 ' + s + 'px Arial'; x.textAlign = al || 'left'; x.textBaseline = 'middle'; x.fillText(t, X, Y); };
    const mk = (w, h, t) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, w, h); if (t) T(x, t, 30, 24, 36); return [c, x]; };
    if (ONLY.includes('ruce')) for (const id of ['santa', 'ninja']) {
      const ph = [[1, 0, 'zapnuto – ruka uprostřed'], [1, Math.PI / 14, 'zapnuto – ruka vpředu'], [1, (3 * Math.PI) / 14, 'zapnuto – ruka vzadu'], [0, 0.3, 'vypnuto (padá)']];
      const cw = 380, ch = 360, lw = 230, [c, x] = mk(lw + cw * 4, 110 + 4 * ch, nm(id) + ': varianty rukou – zadní ruka kopíruje přední, obě se zvedají spolu');
      ph.forEach((p, j) => T(x, p[2], 20, lw + j * cw + cw / 2, 88, 'center', '#A9BEF0'));
      for (let v = 1; v <= 4; v++) {
        K.av = v;
        const Y = 110 + (v - 1) * ch;
        T(x, 'V' + v, 44, 24, Y + ch / 2 - 40, 'left', '#FFD21F');
        const words = VN[v].split(' – ')[1].split(', ');
        words.forEach((wd, i) => T(x, wd, 16, 24, Y + ch / 2 + 4 + i * 22, 'left', '#A9BEF0'));
        ph.forEach((p, j) => {
          x.fillStyle = (v + j) % 2 ? '#0E1F57' : '#12276A'; x.fillRect(lw + j * cw + 4, Y + 4, cw - 8, ch - 8);
          draw(x, id, p[0], lw + j * cw + cw / 2 + 20, Y + ch / 2 + 6, 4.3, {}, p[1]);
        });
      }
      K.av = 0;
      out['ruce-' + id] = c.toDataURL('image/png');
    }
    if (ONLY.includes('zomb')) {
      const vs = [['Z1', '1 – klasický: hranatá hlava, malé oči, velká čelist, potrhaná košile'], ['Z2', '2 – hřbitovní: kápě z hadrů, svítící oči'], ['Z3', '3 – mumie: napůl v obvazech'], ['Z4', '4 – vánoční: roztrhaný svetr se stromečky, čepice, zašitá pusa']];
      const cw = 900, chh = 560, [c, x] = mk(cw * 2 + 20, 70 + chh * 2, 'Zombík – čtyři návrhy (vlevo zapnuto, vpravo vypnuto)');
      vs.forEach((q, i) => {
        K.zv = q[0];
        const X = (i % 2) * (cw + 20), Y = 70 + Math.floor(i / 2) * chh;
        x.fillStyle = i % 3 ? '#0E1F57' : '#12276A'; x.fillRect(X + 6, Y + 6, cw - 12, chh - 12);
        draw(x, 'zomb', 1, X + 250, Y + 250, 4.4); draw(x, 'zomb', 0, X + 640, Y + 250, 4.4);
        const ws = q[1].split(': ');
        T(x, 'Návrh ' + ws[0], 26, X + cw / 2, Y + 490, 'center', '#FFD21F');
        T(x, ws[1] || '', 18, X + cw / 2, Y + 526, 'center', '#A9BEF0');
      });
      K.zv = 'A';
      out.zomb = c.toDataURL('image/png');
    }
    if (ONLY.includes('tucnak')) {
      const [c, x] = mk(900, 520);
      draw(x, 'peng', 1, 230, 250, 4.4); draw(x, 'peng', 0, 640, 250, 4.4);
      out.tucnak = c.toDataURL('image/png');
    }
    if (ONLY.includes('avatar')) {
      // hlava z nové kresby: vykreslí se postava bez pohonu ve vysokém rozlišení a vyřízne se oblast hlavy (+ ramena u S2)
      const IDS = ['santa', 'ninja', 'peng', 'robot'], HF = { santa: 0.66, ninja: 0.58, peng: 0.6, robot: 0.6 }, HB = { santa: [-18, -44, 44, 44], ninja: [-14, -40, 36, 36], peng: [-13, -47, 40, 40], robot: [-13, -44, 37, 37] };
      const BG = { santa: ['#F0303A', '#A3121E'], ninja: ['#3D4A7A', '#1E2650'], peng: ['#3D8BFF', '#1E4FB0'], robot: ['#1FBF74', '#0E7F4C'] };
      const src = {};
      for (const id of IDS) {
        const S = 10, W = 760, cc = document.createElement('canvas'); cc.width = cc.height = W; const cx = cc.getContext('2d');
        G.flame(0.3); cx.translate(W / 2, W / 2); cx.scale(S, S); G.figure(cx, Lc(id), { sw: 2, flame: false, pv: 1, pu: 1, noRocket: true, noLegs: true });
        // automatický výřez hlavy: horní pás obrysu (podíl výšky podle postavy), čtverec kolem něj s okrajem
        const d = cx.getImageData(0, 0, W, W).data; let y0 = W, y1 = 0;
        for (let p = 0; p < W * W; p++) if (d[p * 4 + 3] > 30) { const py = (p / W) | 0; if (py < y0) y0 = py; if (py > y1) y1 = py; }
        const band = (y1 - y0) * HF[id]; let x0 = W, x1 = 0;
        for (let py = y0; py < y0 + band; py++) for (let px = 0; px < W; px++) if (d[(py * W + px) * 4 + 3] > 30) { if (px < x0) x0 = px; if (px > x1) x1 = px; }
        const sz = Math.max(band, x1 - x0) * 1.08, mx = (x0 + x1) / 2, my = y0 + band / 2;
        HB[id] = [(mx - sz / 2 - W / 2) / S, (my - sz / 2 - W / 2) / S, sz / S, sz / S];
        src[id] = { c: cc, S, W };
      }
      const head = (x, id, X, Y, sz, bust) => {
        const s = src[id], b = HB[id], ext = bust ? 1.3 : 1, bw = b[2] * ext, bh = b[3] * ext, bx = b[0] - (bw - b[2]) / 2, by = b[1] - (bust ? b[3] * 0.05 : 0);
        x.drawImage(s.c, s.W / 2 + bx * s.S, s.W / 2 + by * s.S, bw * s.S, bh * s.S, X, Y, sz, sz);
      };
      const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
      const av = (x, st, id, X, Y, sz) => {
        const [a, b] = BG[id];
        x.save();
        if (st === 1) {
          x.fillStyle = shd(b, 0.7); rr(x, X, Y + sz * 0.06, sz, sz, sz * 0.24); x.fill();
          x.fillStyle = a; rr(x, X, Y, sz, sz, sz * 0.24); x.fill(); x.clip();
          x.fillStyle = b; x.fillRect(X, Y + sz * 0.62, sz, sz);
          head(x, id, X, Y + sz * 0.03, sz, false);
        } else if (st === 2) {
          rr(x, X, Y, sz, sz, sz * 0.22); x.clip();
          const g = x.createLinearGradient(X, Y, X, Y + sz); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(X, Y, sz, sz);
          x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.ellipse(X + sz * 0.3, Y + sz * 0.12, sz * 0.5, sz * 0.25, -0.3, 0, 7); x.fill();
          head(x, id, X, Y + sz * 0.1, sz, true);
        } else {
          x.fillStyle = 'rgba(5,13,46,.45)'; x.beginPath(); x.arc(X + sz / 2, Y + sz / 2 + sz * 0.05, sz / 2, 0, 7); x.fill();
          x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(X + sz / 2, Y + sz / 2, sz / 2, 0, 7); x.fill();
          x.fillStyle = a; x.beginPath(); x.arc(X + sz / 2, Y + sz / 2, sz / 2 - Math.max(2.5, sz * 0.09), 0, 7); x.fill(); x.clip();
          x.fillStyle = b; x.fillRect(X, Y + sz * 0.66, sz, sz);
          head(x, id, X + sz * 0.06, Y + sz * 0.08, sz * 0.9, false);
        }
        x.restore();
      };
      const shd = (col, k) => { const n = parseInt(col.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((q) => Math.round(q * k).toString(16).padStart(2, '0')).join(''); };
      const [c, x] = mk(1900, 1260, 'Avatary – jen hlava postavy: tři styly ve velikostech 160, 64 a 36 px, na tmavé i žluté dlaždici');
      const SN = ['', 'S1 – hlava v zaoblené dlaždici, pozadí podle postavy', 'S2 – poprsí, jemný přechod a lesk', 'S3 – hlava v kruhu s tlustým prstencem (místo pro rámeček vítěze)'];
      for (let st = 1; st <= 3; st++) {
        const Y = 80 + (st - 1) * 395;
        T(x, SN[st], 22, 24, Y + 10, 'left', '#FFD21F');
        IDS.forEach((id, i) => {
          for (const [j, tile] of [[0, '#12276A'], [1, '#FFD21F']]) {
            const X = 24 + i * 470 + j * 232, TY = Y + 30;
            x.fillStyle = tile; rr(x, X, TY, 224, 340, 18); x.fill();
            av(x, st, id, X + 32, TY + 14, 160);
            av(x, st, id, X + 20, TY + 196, 64);
            av(x, st, id, X + 100, TY + 210, 36);
            // řádek žebříčku na telefonu
            x.fillStyle = j ? '#FFF1C2' : '#1F3F9E'; rr(x, X + 10, TY + 280, 204, 48, 10); x.fill();
            T(x, '3.', 18, X + 22, TY + 304, 'left', j ? '#050D2E' : '#fff');
            av(x, st, id, X + 46, TY + 286, 36);
            T(x, nm(id).split(' ')[0], 16, X + 90, TY + 304, 'left', j ? '#050D2E' : '#fff');
          }
        });
      }
      out.avatar = c.toDataURL('image/png');
    }
    return out;
  }, [ONLY, VN]);
  const N = { 'ruce-santa': 'ruce-varianty-santa.png', 'ruce-ninja': 'ruce-varianty-nindza.png', zomb: 'zombik-navrhy.png', tucnak: 'tucnak-po.png', avatar: 'avatary-navrhy.png' };
  for (const k in r) save(N[k], r[k]);
  if (errs.length) console.log('CHYBY', errs.slice(0, 3));
  await browser.close();
  // film: 8 snímků letu (zapnuto → vypnuto → zapnuto) ve velikosti hry a 2×, pro V2 a V4
  if (ONLY.includes('film')) {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
    const img = await page.evaluate(() => {
      const T = window.__t, D = T.k17do, K = T.k17().K17, cvs = document.getElementById('c');
      const cw = 110, ch = 100, n = 8, sh = document.createElement('canvas'); sh.width = 120 + n * (cw * 2 + 8); sh.height = 60 + 4 * (ch + 10);
      const S = sh.getContext('2d'); S.fillStyle = '#0C1B4D'; S.fillRect(0, 0, sh.width, sh.height);
      S.font = '800 15px Arial'; S.textBaseline = 'middle';
      const pat = [1, 1, 1, 0, 0, 0, 1, 1];
      pat.forEach((p, j) => { S.fillStyle = p ? '#FFD21F' : '#A9BEF0'; S.textAlign = 'center'; S.fillText((j + 1) + '. ' + (p ? 'zapnuto' : 'vypnuto') + ' (1:1 | 2×)', 120 + j * (cw * 2 + 8) + cw, 26); });
      let row = 0;
      for (const v of [2, 4]) for (const id of ['santa', 'ninja']) {
        K.av = v;
        D.sel({ char: id, rocket: 'rk', trail: 'fire' });
        S.textAlign = 'left'; S.fillStyle = '#fff'; S.fillText('V' + v + ' ' + (id === 'santa' ? 'Santa' : 'Nindža'), 8, 50 + row * (ch + 10) + ch / 2);
        let sd = 101; Math.random = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
        window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(1); T.pause(false); T.start(); T.step(1 / 60);
        for (let f = 0; f < 150; f++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 330); T.step(1 / 60); }
        T.k5set({ obs: [], prs: [], nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 });
        pat.forEach((p, j) => {
          T.hold(!!p); for (let f = 0; f < 5; f++) T.step(1 / 60);
          T.draw();
          const P = D.pos(), z = cvs.width / cvs.getBoundingClientRect().width, X = 120 + j * (cw * 2 + 8), Y = 40 + row * (ch + 10);
          S.drawImage(cvs, P.x - (cw / 2 + 16) * z, P.y - (ch / 2) * z, cw * z, ch * z, X, Y, cw, ch);
          S.drawImage(cvs, P.x - (cw / 4 + 2) * z, P.y - (ch / 4 + 10) * z, (cw / 2) * z, (ch / 2) * z, X + cw + 2, Y, cw, ch);
        });
        row++;
      }
      K.av = 0; D.sel({ char: 'santa' });
      return sh.toDataURL('image/png');
    });
    save('ruce-film.png', img);
    if (errs.length) console.log('CHYBY', errs.slice(0, 3));
    await browser.close();
  }
  console.log('hotovo', OUT);
})();
