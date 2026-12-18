// K17: dvě makety vzhledu obchodu s kosmetikou (A = velký náhled vlevo + mřížka, B = výloha karet + detail).
// Jen obrázky ke schválení: otevře hru s ?art=1, nahradí stránku maketou a postavy kreslí skutečným figure()/pack().
// node obchod-maketa.js [složka]  → obchod-A|B-postavy|pohony-1280|844.png
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir();
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#050D2E;font-family:"Baloo 2","Trebuchet MS",Arial,sans-serif;color:#fff;overflow:hidden}
#st{position:absolute;left:0;top:0;transform-origin:0 0;background:#071238;overflow:hidden}
.bg{position:absolute;inset:0;background:linear-gradient(#050D2E 0 25%,#071238 25% 55%,#0C1B4D 55% 80%,#12276A 80%)}
.star{position:absolute;width:4px;height:4px;background:#A9BEF0;border-radius:2px}
.top{position:absolute;left:24px;right:24px;top:18px;height:64px;display:flex;align-items:center;gap:14px}
.sq{width:64px;height:64px;border-radius:18px;background:#fff;box-shadow:0 6px 0 #A9BEF0;display:flex;align-items:center;justify-content:center}
.sq svg{width:34px;height:34px}
.ttl{font-size:40px;font-weight:900;letter-spacing:1px;text-shadow:0 4px 0 #050D2E;flex:1}
.bank{height:58px;padding:0 22px 0 14px;border-radius:29px;background:#fff;box-shadow:0 6px 0 #A9BEF0;display:flex;align-items:center;gap:10px;color:#050D2E;font-size:30px;font-weight:900}
.bank svg,.pr svg{width:30px;height:30px}
.tabs{display:flex;gap:10px}
.tab{height:56px;padding:0 24px;border-radius:16px;background:#2B5BE0;box-shadow:0 6px 0 #27439A;font-size:24px;font-weight:900;display:flex;align-items:center}
.tab.on{background:#FFD21F;color:#050D2E;box-shadow:0 6px 0 #C28400}
.panel{position:absolute;background:#12276A;border-radius:26px;box-shadow:0 8px 0 #050D2E}
.tile{position:relative;background:#1F3F9E;border-radius:20px;box-shadow:0 6px 0 #0C1B4D;display:flex;flex-direction:column;align-items:center;overflow:visible}
.tile .rb{position:absolute;left:0;right:0;top:0;height:10px;border-radius:20px 20px 0 0}
.tile canvas{display:block}
.tile.on{background:#2B5BE0;box-shadow:0 6px 0 #27439A,inset 0 0 0 5px #FFD21F}
.tile.lk canvas{filter:none}
.nm{font-weight:900;text-align:center;line-height:1.05}
.rar{font-weight:900;color:#050D2E;border-radius:99px;padding:0 10px;display:inline-block}
.pr{display:flex;align-items:center;justify-content:center;gap:6px;font-weight:900;color:#FFD21F}
.pr.lk{color:#A9BEF0}
.pr.own{color:#fff}
.pr.ok{color:#1FBF74}
.xm{position:absolute;top:-12px;right:-8px;background:#F0303A;box-shadow:0 4px 0 #A3121E;border-radius:10px;padding:0 9px;font-weight:900;transform:rotate(6deg);white-space:nowrap}
.big{border-radius:20px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:10px}
.big.y{background:#FFD21F;color:#050D2E;box-shadow:0 7px 0 #C28400}
.big.g{background:#1FBF74;color:#fff;box-shadow:0 7px 0 #0E7F4C}
.big.l{background:#27439A;color:#A9BEF0;box-shadow:0 7px 0 #0C1B4D}
.big svg{width:30px;height:30px}
`;
const GI = '<svg viewBox="0 0 20 20"><rect x="2" y="7" width="16" height="11" rx="2" fill="#F0303A"/><rect x="8.5" y="7" width="3" height="11" fill="#FFE680"/><circle cx="7.5" cy="5" r="2.6" fill="#FFE680"/><circle cx="12.5" cy="5" r="2.6" fill="#FFE680"/></svg>';
const LK = '<svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="5" y="10" width="14" height="10" rx="2.5" fill="currentColor"/></svg>';
const OK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BACK = '<svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" fill="none" stroke="#2B5BE0" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
(async () => {
  for (const [w, h] of [[1280, 720], [844, 390]]) {
    const { browser, page, errs } = await open({ width: w, height: h }, { wait: 300 });
    await page.goto(page.url().split('?')[0] + '?art=1');
    await page.waitForTimeout(700);
    for (const v of ['A', 'B']) for (const tab of ['char', 'rocket']) {
      await page.evaluate(([v, tab, CSS, GI, LK, OK, BACK, VW, VH]) => {
        const G = window.__gyArt, RAR = G.RAR, S = G.SHOP;
        document.head.innerHTML = '<style>' + CSS + '</style>';
        // plocha: 1280×720 na počítači, na telefonu na šířku nižší (1280×600), zmenšená do okna
        const SW = 1280, SH = VW / VH > 1.95 ? 600 : 720, k = Math.min(VW / SW, VH / SH);
        const items = S[tab][1].filter((q) => !(q[5] || {}).old);
        const own = { santa: 1, santaB: 1, rk: 1, jet: 1 }, selId = tab === 'char' ? 'santaB' : 'jet', pick = tab === 'char' ? 'ninja' : 'star';
        const L0 = Object.assign({ pack: 'rk', pv: 'grey' }, G.fig('santaB'));
        const st = (q) => { const m = q[5] || {}; return q[0] === selId ? 'on' : own[q[0]] || q[3] === 0 && !m.ach ? 'own' : m.ach ? 'lk' : 'buy'; };
        const foot = (q, fs) => { const s = st(q), m = q[5] || {};
          return s === 'on' ? '<div class="pr ok" style="font-size:' + fs + 'px">' + OK.replace('<svg', '<svg style="width:' + fs + 'px;height:' + fs + 'px"') + 'Vybráno</div>'
            : s === 'own' ? '<div class="pr own" style="font-size:' + fs + 'px">Vybrat</div>'
            : s === 'lk' ? '<div class="pr lk" style="font-size:' + (fs - 4) + 'px;line-height:1.05;text-align:center">' + LK.replace('<svg', '<svg style="width:' + (fs - 2) + 'px;height:' + (fs - 2) + 'px;flex:none"') + G.K17.ACH[m.ach] + '</div>'
            : '<div class="pr" style="font-size:' + fs + 'px">' + GI.replace('<svg', '<svg style="width:' + fs + 'px;height:' + fs + 'px"') + q[3].toLocaleString('cs-CZ') + '</div>'; };
        const rar = (q, fs) => '<span class="rar" style="background:' + RAR[q[2]][1] + ';font-size:' + fs + 'px;line-height:' + (fs + 8) + 'px">' + RAR[q[2]][0] + '</span>';
        const tabs = '<div class="tabs">' + [['char', 'Postavy'], ['rocket', 'Pohony'], ['trail', 'Stopy']].map((t) => '<div class="tab' + (t[0] === tab ? ' on' : '') + '">' + t[1] + '</div>').join('') + '</div>';
        let html = '<div id="st" style="width:' + SW + 'px;height:' + SH + 'px;transform:scale(' + k + ')"><div class="bg"></div>';
        for (let i = 0; i < 40; i++) html += '<i class="star" style="left:' + ((i * 397) % SW) + 'px;top:' + ((i * 151) % (SH * 0.6)) + 'px;opacity:' + (0.3 + (i % 3) * 0.25) + '"></i>';
        html += '<div class="top"><div class="sq">' + BACK + '</div><div class="ttl">OBCHOD</div>' + (v === 'B' ? tabs : '') + '<div class="bank">' + GI + '12 450</div></div>';
        const P = items.find((q) => q[0] === pick), pm = P[5] || {};
        const bigBtn = (fs, wpx, hpx) => '<div class="big ' + (st(P) === 'on' ? 'g' : st(P) === 'lk' ? 'l' : st(P) === 'own' ? 'y' : 'y') + '" style="font-size:' + fs + 'px;width:' + wpx + 'px;height:' + hpx + 'px">' + (st(P) === 'buy' ? GI + 'Koupit za ' + P[3].toLocaleString('cs-CZ') : st(P) === 'on' ? OK + 'Vybráno' : st(P) === 'lk' ? LK + G.K17.ACH[pm.ach] : 'Vybrat') + '</div>';
        const cvs = [];
        if (v === 'A') {
          // A: velký náhled vlevo na pozadí kapitoly, vpravo záložky a mřížka dlaždic
          const pw = 440, top = 100, ph = SH - top - 24;
          html += '<div class="panel" style="left:24px;top:' + top + 'px;width:' + pw + 'px;height:' + ph + 'px;overflow:hidden">' +
            '<canvas id="pvA" width="' + pw + '" height="' + (ph - 180) + '" style="display:block;border-radius:26px 26px 0 0"></canvas>' +
            '<div style="padding:10px 22px;display:flex;flex-direction:column;align-items:center;gap:8px">' +
            '<div class="nm" style="font-size:34px">' + P[1] + '</div><div style="display:flex;gap:8px">' + rar(P, 18) + (pm.lim ? '<span class="rar" style="background:#F0303A;color:#fff;font-size:18px;line-height:26px">Vánoce 2026</span>' : '') + '</div>' +
            bigBtn(26, pw - 44, 62) + '</div></div>';
          const gx = 24 + pw + 22, gw = SW - gx - 24;
          html += '<div style="position:absolute;left:' + gx + 'px;top:' + top + 'px;width:' + gw + 'px">' + tabs + '</div>';
          const cols = 4, gap = 16, tw = (gw - gap * (cols - 1)) / cols, th = SH < 700 ? 196 : 214, gy = top + 78;
          items.slice(0, cols * 2).forEach((q, i) => {
            const m = q[5] || {}, X = gx + (i % cols) * (tw + gap), Y = gy + Math.floor(i / cols) * (th + gap + 4);
            html += '<div class="tile' + (q[0] === selId ? ' on' : '') + '" style="position:absolute;left:' + X + 'px;top:' + Y + 'px;width:' + tw + 'px;height:' + th + 'px;' + (q[0] === pick ? 'background:#27439A;' : '') + '"><i class="rb" style="background:' + RAR[q[2]][1] + '"></i>' +
              (m.lim ? '<span class="xm" style="font-size:15px">Vánoce 2026</span>' : '') +
              '<canvas data-i="' + q[0] + '" width="' + Math.round(tw) + '" height="' + (th - 92) + '" style="margin-top:12px"></canvas><div class="nm" style="font-size:20px">' + q[1] + '</div><div style="margin:3px 0">' + rar(q, 13) + '</div>' + foot(q, 19) + '</div>';
          });
        } else {
          // B: výloha – vodorovný pás velkých karet, vybraná vyjede nahoru; pod ní pás s detailem a tlačítkem
          const top = 104, cw = 210, chh = SH < 700 ? 300 : 360, gap = 18;
          const i0 = Math.max(0, Math.min(items.length - 6, items.indexOf(P) - 2));
          items.slice(i0, i0 + 6).forEach((q, i) => {
            const m = q[5] || {}, sel = q[0] === pick, X = 24 + i * (cw + gap), Y = top + (sel ? 0 : 22);
            html += '<div class="tile' + (q[0] === selId ? ' on' : '') + '" style="position:absolute;left:' + X + 'px;top:' + Y + 'px;width:' + cw + 'px;height:' + chh + 'px;' + (sel ? 'background:#2B5BE0;box-shadow:0 10px 0 #27439A,inset 0 0 0 5px #fff;' : '') + '"><i class="rb" style="height:14px;background:' + RAR[q[2]][1] + '"></i>' +
              (m.lim ? '<span class="xm" style="font-size:16px">Vánoce 2026</span>' : '') +
              '<canvas data-i="' + q[0] + '" width="' + cw + '" height="' + (chh - 120) + '" style="margin-top:16px"></canvas><div class="nm" style="font-size:24px">' + q[1] + '</div><div style="margin:5px 0">' + rar(q, 15) + '</div>' + foot(q, 21) + '</div>';
          });
          html += '<div style="position:absolute;right:24px;top:' + (top + chh / 2 - 30) + 'px;width:60px;height:60px;border-radius:30px;background:#FFD21F;box-shadow:0 6px 0 #C28400;display:flex;align-items:center;justify-content:center;transform:scaleX(-1)">' + BACK.replace('#2B5BE0', '#050D2E') + '</div>';
          const dy = top + chh + 44, dh = SH - dy - 20;
          html += '<div class="panel" style="left:24px;right:24px;top:' + dy + 'px;height:' + dh + 'px;display:flex;align-items:center;gap:22px;padding:0 26px">' +
            '<div class="nm" style="font-size:' + Math.min(40, dh * 0.42) + 'px;text-align:left">' + P[1] + '</div>' + rar(P, 20) + (pm.lim ? '<span class="rar" style="background:#F0303A;color:#fff;font-size:20px;line-height:28px">Vánoce 2026</span>' : '') +
            '<div style="flex:1;color:#A9BEF0;font-size:20px;font-weight:800">' + (tab === 'char' ? 'Pohon a stopa se mu barevně přizpůsobí' : 'Barvy ladí s postavou') + '</div>' + bigBtn(26, 330, Math.min(66, dh - 24)) + '</div>';
        }
        document.body.innerHTML = html + '</div>';
        // kreslení postav / pohonů
        const fitDraw = (c, fn, pad, kmax) => {
          const W = 400, t = document.createElement('canvas'); t.width = t.height = W; const x = t.getContext('2d', { willReadFrequently: true });
          x.translate(W / 2, W / 2); fn(x); const d = x.getImageData(0, 0, W, W).data; let x0 = W, x1 = 0, y0 = W, y1 = 0;
          for (let p = 0; p < W * W; p++) if (d[p * 4 + 3] > 10) { const px = p % W, py = (p / W) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
          const cx = c.getContext('2d'), kk = Math.min(kmax, (c.width - pad * 2) / (x1 - x0), (c.height - pad * 2) / (y1 - y0));
          cx.save(); cx.translate(c.width / 2 - ((x0 + x1) / 2 - W / 2) * kk, c.height / 2 - ((y0 + y1) / 2 - W / 2) * kk); cx.scale(kk, kk); fn(cx); cx.restore();
        };
        G.flame(0.3);
        document.querySelectorAll('canvas[data-i]').forEach((c) => {
          const id = c.dataset.i;
          if (tab === 'char') { const L = Object.assign({ pack: 'rk', pv: 'grey' }, G.fig(id)); fitDraw(c, (x) => G.figure(x, L, { sw: 2, pv: 1, pu: 1, noRocket: true }), 8, 3.2); }
          else { const L = Object.assign({}, L0, { pack: id, pv: 'grey' }); fitDraw(c, (x) => G.pack(x, L, { flame: false, pv: 1 }), 12, 3.4); }
        });
        const pv = document.getElementById('pvA');
        if (pv) {
          const x = pv.getContext('2d'), W = pv.width, H = pv.height;
          // pozadí kapitoly (les, Arkáda): obloha v pásech, měsíc, kopce, stromy
          [['#050D2E', 0], ['#071238', 0.3], ['#0C1B4D', 0.55], ['#12276A', 0.75]].forEach((b) => { x.fillStyle = b[0]; x.fillRect(0, H * b[1], W, H); });
          x.fillStyle = '#FFF1C2'; x.beginPath(); x.arc(W * 0.78, H * 0.2, 34, 0, 7); x.fill();
          x.fillStyle = '#1A3488'; x.beginPath(); x.moveTo(0, H); x.lineTo(W * 0.25, H * 0.62); x.lineTo(W * 0.5, H * 0.8); x.lineTo(W * 0.8, H * 0.58); x.lineTo(W, H * 0.75); x.lineTo(W, H); x.fill();
          x.fillStyle = '#1F3F9E'; x.fillRect(0, H * 0.88, W, H);
          x.fillStyle = '#FFFFFF'; x.fillRect(0, H * 0.92, W, H);
          for (let i = 0; i < 4; i++) { x.fillStyle = '#0E4A63'; const tx = 30 + i * 115; x.beginPath(); x.moveTo(tx, H * 0.92); x.lineTo(tx + 26, H * 0.7); x.lineTo(tx + 52, H * 0.92); x.fill(); }
          const L = tab === 'char' ? Object.assign({ pack: 'rk', pv: 'grey' }, G.fig(pick)) : Object.assign({}, L0, { pack: pick, pv: 'grey' });
          // stopa za postavou
          const sd = G.seed(); G.seed(5); G.K17.fp = G.TONE[G.look(L).tone].fl; G.K17.pa = G.look(L).pal;
          const cx0 = W * 0.56, cy0 = H * 0.46, kk = 3;
          for (let i = 0; i < 16; i++) { const p = G.k17Trail('stars', 0, 0, L); x.fillStyle = p.c; const px = cx0 - 80 - i * 18, py = cy0 + 70 + i * 6 + Math.sin(i) * 8; if (p.sh === '*') G.star(x, p.c, px, py, p.s * 1.6 * (1 - i / 20), p.s * 0.6, 5, 0); else { x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); } }
          G.seed(sd);
          x.save(); x.translate(cx0, cy0); x.rotate(-0.08); x.scale(kk, kk); G.figure(x, L, { sw: 2, flame: true, pv: 1, pu: 1 }); x.restore();
        }
      }, [v, tab, CSS, GI, LK, OK, BACK, w, h]);
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${OUT}/obchod-${v}-${tab === 'char' ? 'postavy' : 'pohony'}-${w}.png` });
    }
    if (errs.length) console.log('CHYBY', errs.slice(0, 3));
    await browser.close();
  }
  console.log('hotovo', OUT);
})();
