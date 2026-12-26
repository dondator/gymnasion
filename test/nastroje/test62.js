// K62 + K81: obrazovka po letu „Celý rok jako cesta“ ve všech stavech a třech velikostech: nic se nepřekrývá, tlačítka jdou stisknout; Podrobnosti, pauza s misemi,
// karta splněné mise, poloha pasáže v roce, K81 cesta celým rokem (ikony, žlutý úsek, cíl u portrétu, soupeř). OUT=složka → snímky, VP=844 → jen jedna velikost.
const { open } = require('./h.js');
const OUT = process.env.OUT, ONLY = process.env.VP;
// BALOO=složka s baloo-2-latin(-ext)-wght-normal.woff2 = písmo jako u hráčů, jinak širší Poppins (nejhorší případ)
const fs = require('fs'), BL = process.env.BALOO;
const FONT = BL ? ['latin-ext', 'latin'].map((q) => `@font-face{font-family:'Baloo 2';font-weight:400 800;src:url(data:font/woff2;base64,${fs.readFileSync(`${BL}/baloo-2-${q}-wght-normal.woff2`).toString('base64')}) format('woff2');unicode-range:${q === 'latin' ? 'U+0000-00FF,U+2000-206F,U+2212' : 'U+0100-02BA'}}`).join('') : "@font-face{font-family:'Baloo 2';src:local('Poppins Bold'),local('Poppins-Bold');font-weight:100 900}";
let bad = 0; const ok = (n, c, x) => { if (!c) { bad++; console.log('FAIL ' + n, JSON.stringify(x)); } else console.log('OK   ' + n); };
const LOOK = JSON.stringify({ c: 'elf' });
const fly = ([m, LOOK]) => {
  const T = window.__t, e = () => T.k5set({ obs: [], prs: [], balls: [] }), at = (h) => T.y16do.yScAt(2, h >> 1, (h & 1) * 60 + 30);
  window.__god = true; T.set('tut', 3); T.set('norev', 1); T.menu(); T.set('nFl', m === 'novacek' ? 0 : 30); T.bank(m === 'novacek' ? 0 : m === 'chudy' ? 20 : 490);
  const lb = (my, up) => T.lbBoard({ all: [{ pos: 7, display_name: 'Bartoloměj Novák', score: up, look: LOOK }, { pos: 8, display_name: 'Dominik', score: my, is_me: true }], week: [{ pos: 3, display_name: 'Bára', score: 90000, look: LOOK }, { pos: 4, display_name: 'Dominik', score: 72000, is_me: true }] });
  const K = T.k7();
  if (m === 'novacek') { T.set('yr', 0); T.set('yPick', false); T.sec(0, 0); T.start(); T.setT(14); lb(T.SV().SV[0] * .3, T.SV().SV[0] * .4); }
  else if (m === 'kapitola') { T.set('yr', 0); T.set('yPick', false); T.sec(2, 1); T.start(); T.setT(119.8); for (let i = 0; i < 9000 && T.econ().screen !== 'end'; i++) { if (T.g().st === 'play') e(); else if (i % 30 === 0 && T.csTap) T.csTap(); T.step(1 / 60); } return T.econ().screen; }
  else if (m === 'rudy') { T.sec(12); T.set('yr', 2); T.k21do.go(); T.setT(20); lb(5000, 9000); } // K87: kapitola Rudého měsíce má 30 s (dřív setT(60) = mimo kapitolu)
  else { const [fr, to, sek] = { dlouhy: [0, 7, 57], male: [5, 5, 5.4], doma: [7, 7, 59.8] }[m] || [2, 3, 33]; T.sec(12); T.set('yr', 2); T.set('yOld', 0); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet(fr); T.set('ybest', m === 'oslavy' ? at(2) : at(7)); lb(at(to), m === 'dlouhy' ? at(to) + 1e6 : at(to) + 6000); T.start();
    for (let k = fr; k < to; k++) { T.setT((k & 1) * 60 + 59.95); for (let i = 0; i < 20; i++) { e(); T.step(1 / 60); } } T.setT((to & 1) * 60 + sek); if (m === 'doma') { for (let i = 0; i < 9000 && T.econ().screen !== 'end'; i++) { if (T.g().st === 'play') e(); else if (i % 30 === 0 && T.csTap) T.csTap(); T.step(1 / 60); } return T.econ().screen; } }
  if (m === 'oslavy') { K.M.m.forEach((q, i) => { if (q) { q.k = ['row', 'del', 'near'][i]; q.n = [12, 40, 60][i]; q.p = q.n; q.s = 0; q.d = i + 1; } }); K.L.lvl = 3; K.L.st = T.k7do.lvlNeed(3) - 1; }
  T.k12do.medSilent(); if (m === 'oslavy') { delete T.k12().M.got.p1; delete T.k12().M.clm.p1; }
  T.k5set({ gifts: m === 'dlouhy' ? 12345 : 60 }); e(); T.step(1e-4); window.__god = false; T.n8die(); T.end(); return T.econ().screen;
};
const probe = () => {
  const st = document.querySelector('.ak-end'), S = st.getBoundingClientRect(), k = S.width / 1280, vis = (e) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
  // text = skutečná výška písma (řádek má Baloo o hodně vyšší)
  const txt = (e) => { const q = document.createRange(), nr = e.querySelector('.p3nr'); q.selectNodeContents(e); if (nr) q.setStartAfter(nr); /* K85: štítek rekordu Rudého měsíce visí vlevo před řádkem skóre a měří se zvlášť */ const r = q.getBoundingClientRect(), f = parseFloat(getComputedStyle(e).fontSize) * k * 0.42, c = (r.top + r.bottom) / 2; return { left: r.left, right: r.right, top: c - f, bottom: c + f }; };
  const sel = ['.p3nr', '.p3h', '.ak-chap', '.p3yn>svg', '.p3yn>i', '.p3yc', '.p3y .me img', '.p3y .me .p3av', '.p3y .me b', '.p3y .rv img', '.p3y .rv .p3av', '.p3rl', '.p3wk', '.p3sum', '.p3got .p3c', '#go', '.p3o', '#akHome', '#mapB', '#goR', '#shopO', '#p3M', '.bdgt'];
  const B = []; for (const q of sel) for (const e of st.querySelectorAll(q)) if (vis(e) && !e.closest('.p3d')) { const r = /p3h|p3sum|me b|p3yc|p3rl|p3wk/.test(q) ? txt(e) : e.getBoundingClientRect(); B.push({ q: q + (e.dataset.p3 || ''), x0: (r.left - S.left) / k, x1: (r.right - S.left) / k, y0: (r.top - S.top) / k, y1: (r.bottom - S.top) / k }); }
  const hit = [], out = []; B.forEach((a, i) => { if (a.x0 < 8 || a.x1 > 1272 || a.y0 < 4 || a.y1 > 712) out.push([a.q, a.x0 | 0, a.x1 | 0, a.y0 | 0, a.y1 | 0]); B.forEach((b, j) => { if (j > i && !(/p3c/.test(a.q) && /p3c/.test(b.q)) && Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 2 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 2) hit.push([a.q, b.q]); }); });
  const btn = [...st.querySelectorAll('button')].filter((e) => vis(e) && !e.closest('.p3d')).filter((e) => { const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(h && (e === h || e.contains(h))); }).map((e) => e.id || e.className);
  const ov = [...st.querySelectorAll('.p3c>span')].filter((e) => vis(e) && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent);
  const go = st.querySelector('#go').getBoundingClientRect(), big = [...st.querySelectorAll('button')].filter(vis).every((e) => e.id === 'go' || e.getBoundingClientRect().width * e.getBoundingClientRect().height < go.width * go.height * 0.6);
  return { hit, out, btn, ov, big, n: B.map((b) => b.q) };
};
// okno (Podrobnosti, pauza): nic nepřetéká okraj okna, prvky se nepřekrývají, texty nejsou uříznuté
const okno = ([box, items]) => {
  const w = document.querySelector(box), r0 = w.getBoundingClientRect(), S = document.querySelector('.ak-st').getBoundingClientRect(), k = S.width / 1280, E = [...w.querySelectorAll(items)].filter((e) => e.offsetParent !== null).map((e) => [e, e.getBoundingClientRect()]), hit = [], out = [];
  if (r0.top < S.top + 6 * k || r0.bottom > S.bottom - 6 * k) out.push(['okno', (r0.top - S.top) / k | 0, (r0.bottom - S.top) / k | 0]);
  E.forEach(([a, x], i) => { if (x.left < r0.left + 8 * k || x.right > r0.right - 8 * k || x.top < r0.top || x.bottom > r0.bottom - 10 * k) out.push([a.className, (x.top - S.top) / k | 0, (x.bottom - S.top) / k | 0]); E.forEach(([b, y], j) => { if (j > i && !a.contains(b) && Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 * k && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2 * k) hit.push([a.className || a.id, b.className || b.id]); }); });
  const cut = [...w.querySelectorAll('.p3v em,.p3v b,.p3fr strong,.p3fr span,.pzm span,.ak-mt,.k11nm')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent);
  return { n: E.length, hit, out, cut };
};
(async () => {
  for (const [vn, vp] of [['1280', { width: 1280, height: 720 }], ['844', { width: 844, height: 390 }], ['667', { width: 667, height: 375 }]]) {
    if (ONLY && ONLY !== vn) continue; const v = '';
    const { browser, page, errs } = await open(vp, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 }, now: '2026-12-24T10:00', wait: 500, touch: vn !== '1280', name: 'Dominik' });
    await page.addStyleTag({ content: FONT }); await page.evaluate(() => document.fonts.load("800 15px 'Baloo 2'", 'aěšč'));
    for (const m of ['bezny', 'oslavy', 'dlouhy', 'male', 'doma', 'novacek', 'chudy', 'kapitola', 'rudy']) {
      const s = await page.evaluate(fly, [m, LOOK]); if (s !== 'end') { ok(`${vn} ${m}: obrazovka`, 0, s); continue; }
      for (const t of m === 'oslavy' ? [1900, 3200, 7000] : [m === 'dlouhy' ? 2300 : 1900]) { await page.waitForTimeout(t); const r = await page.evaluate(probe);
        ok(`${vn} ${m} ${t}`, !r.hit.length && !r.out.length && !r.btn.length && !r.ov.length && r.big, r); if (OUT) await page.screenshot({ path: `${OUT}/t${v}-${vn}-${m}-${t}.png` }); }
      // K81: celý rok jako cesta. Ikony všech pasáží + domek, zeleně hotové před startem, žlutě od STARTu po portrét, poloha = podíl mezery mezi ikonami,
      // u portrétu cíl („další: …“), nikde „ještě N %“; písmo nejmíň 12 px (1280 a 844)
      const H = await page.evaluate(() => {
        const y = document.querySelector('.p3h .yrt'), P = document.querySelector('.p3y'); if (!P) return { y: y && y.textContent, n: 0 };
        const S = document.querySelector('.ak-end').getBoundingClientRect(), k = S.width / 1280, R = (e) => { const r = e.getBoundingClientRect(); return { l: (r.left - S.left) / k, r: (r.right - S.left) / k, c: ((r.left + r.right) / 2 - S.left) / k }; };
        const N = [...P.querySelectorAll('.p3yn')], I = N.map((e) => R(e.querySelector('svg'))), cl = (q) => N.map((e, i) => (e.classList.contains(q) ? i : -1)).filter((i) => i >= 0), ys = R(P.querySelector('.p3ys.y')), me = R(P.querySelector('.me')), rv = P.querySelector('.rv');
        const a = +P.dataset.a, z = +P.dataset.k, u = +P.dataset.u, pismo = [...P.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => parseFloat(getComputedStyle(e).fontSize) * k);
        return { y: y.textContent, n: N.filter((e) => !e.classList.contains('hm')).length, hm: cl('hm'), d: cl('d'), yl: cl('y'), st: cl('st'), stT: N[a] && N[a].querySelector('i').textContent, a, z, u, cisla: N.map((e) => (e.querySelector('i') || {}).textContent).join(),
          ysL: ys.l - I[a].c, ysR: ys.r - me.c, gap: z + 1 < N.length ? [me.c - I[z].r, I[z + 1].l - I[z].r, I[z + 1].c - me.c] : null, lab: P.querySelector('.me b').textContent, jeste: /ještě/.test(document.querySelector('.p3a').textContent), min: Math.min(...pismo),
          kap: [...P.querySelectorAll('.p3yc')].map((e) => e.textContent + (e.classList.contains('on') ? '*' : '')).join(), rv: rv ? R(rv).c - me.c : null, rl: (P.querySelector('.p3rl') || {}).textContent || '' };
      });
      // [štítek, počet pasáží, start (od 0), poslední pasáž (od 0), podíl, text u portrétu, stav]
      const W = { bezny: ['Rok 2 · 4/8', 8, 2, 3, 0.55, 'další: Oblaky do bouře'], oslavy: ['Rok 2 · 4/8', 8, 2, 3, 0.55, 'další: Oblaky do bouře'], chudy: ['Rok 2 · 4/8', 8, 2, 3, 0.55, 'další: Oblaky do bouře'], dlouhy: ['Rok 2 · 8/8', 8, 0, 7, 0.95, 'další: domů'], male: ['Rok 2 · 6/8', 8, 5, 5, 0.09, 'další: Kry pod září'],
        doma: ['Rok 2 · 8/8', 8, 7, 7, 1, 'doma!', 'won'], novacek: ['Rok 1 · 1/12', 12, 0, 0, 0.35, 'další: Vesnice'], kapitola: ['Rok 1 · 3/12', 12, 1, 2, 1, 'hotovo!další: Předměstí', 'next'], rudy: [null, 0] }[m];
      if (m === 'rudy') ok(`${vn} rudy: Rudý měsíc cestu rokem nemá (vlastní obrazovka K79)`, H.y === null && H.n === 0, H);
      else {
        const seq = (a, b) => Array.from({ length: Math.max(0, b - a) }, (q, i) => a + i).join(), full = !!W[6], near = (x, y, t) => Math.abs(x - y) <= (t || 1.5);
        ok(`${vn} ${m} cesta ${W[0]}: ${W[1]} ikon + domek, hotové před startem zeleně, START na ${W[2] + 1}., čísla ostatních`, H.y === W[0] && H.n === W[1] && H.hm.join() === String(W[1]) && H.d.join() === seq(0, W[2]) && H.yl.join() === seq(W[2], W[3] + 1) + (W[6] === 'won' ? ',' + W[1] : '') && H.st.join() === String(W[2]) && /^start$/i.test(H.stT) && H.cisla === Array.from({ length: W[1] }, (q, i) => (i === W[2] ? 'start' : i + 1)).join() + ',' && H.kap.split('*').length - 1 === ((W[3] / (W[1] / 4)) | 0) - ((W[2] / (W[1] / 4)) | 0) + 1, H);
        ok(`${vn} ${m} žlutý úsek od startu po portrét, portrét ${full ? 'na další ikoně' : 'v ' + Math.round(W[4] * 100) + ' % mezery za ' + (W[3] + 1) + '. ikonou'}`, H.a === W[2] && H.z === W[3] && near(H.u, W[4], 0.012) && near(H.ysL, 0) && near(H.ysR, 0) && H.gap && (full ? near(H.gap[2], 0) : near(H.gap[0], 5 + W[4] * (H.gap[1] - 10), 2) && H.gap[0] >= 5 && H.gap[2] > 0), H);
        ok(`${vn} ${m} u portrétu „${W[5]}“, nikde „ještě N %“${vn === '667' ? '' : ', písmo cesty nejmíň 12 px'}`, H.lab.replace(/\u00a0/g, ' ') === W[5] && !H.jeste && (vn === '667' || H.min >= 11.95), H);
        if (m === 'bezny' || m === 'male') ok(`${vn} ${m} soupeř: hlavička na cestě před hráčem a věta pod cestou`, H.rv !== null && H.rv > 0 && /Bartoloměj Novák je/.test(H.rl), H);
        if (m === 'dlouhy') ok(`${vn} dlouhy soupeř v jiném roce: jen věta pod cestou`, H.rv === null && /Bartoloměj Novák už je dál: Rok/.test(H.rl), H);
      }
      { await page.click('#p3M'); await page.waitForTimeout(250); const r = await page.evaluate(okno, ['.p3db', '.p3v,.p3fr,.p3ex,.k7dm,.ak-m,.k11bh,.k11br,.k11be,.k21off']); ok(`${vn} ${m} Podrobnosti`, r.n >= 9 && !r.hit.length && !r.out.length && !r.cut.length, r); if (OUT) await page.screenshot({ path: `${OUT}/p-${vn}-${m}.png` }); await page.click('.p3d .svx'); }
      if (m === 'bezny') {
        const r = await page.evaluate(async () => { const q = (s) => document.querySelector(s), w = () => new Promise((f) => setTimeout(f, 60)), o = {}; q('#p3M').click(); await w(); o.det = !q('.p3d').hidden && document.querySelectorAll('.p3d .p3v').length === 8; q('.p3d .svx').click(); o.zav = q('.p3d').hidden;
          q('#shopO').click(); await w(); o.shop = __t.econ().screen; __t.end(true); await w(); o.quiet = !document.querySelector('.p3c') && !!q('.p3'); q('#akHome').click(); await w(); o.home = __t.econ().screen; __t.end(true); await w(); q('#go').click(); await w(); o.go = __t.g().st; return o; });
        ok(`${vn} tlačítka`, r.det && r.zav && r.shop === 'shop' && r.quiet && r.home === 'menu' && r.go === 'play', r);
      }
    }
    // K81: běžně portrét a žlutý úsek vyjedou ze startu (po 260 ms), při „méně efektů“ a při tichém návratu stojí hned na místě
    { const stav = () => { const P = document.querySelector('.p3y'); return [parseFloat(P.querySelector('.me').style.left) - +P.dataset.x, parseFloat(P.querySelector('.p3ys.y').style.width)]; };
      await page.evaluate(fly, ['bezny', LOOK]); const a0 = await page.evaluate(stav); await page.waitForTimeout(1400); const a1 = await page.evaluate(stav);
      await page.evaluate(() => __fx.setLowFx(true)); await page.evaluate(fly, ['bezny', LOOK]); const b0 = await page.evaluate(stav); await page.waitForTimeout(400); const b1 = await page.evaluate(stav); await page.evaluate(() => __fx.setLowFx(false));
      await page.evaluate(() => __t.end(true)); const c0 = await page.evaluate(stav);
      ok(`${vn} dojezd portrétu: běžně ze startu na místo, při méně efektech a po návratu bez animace`, a0[0] < -100 && a0[1] === 0 && Math.abs(a1[0]) < 0.1 && a1[1] > 100 && Math.abs(b0[0]) < 0.1 && b0[1] > 100 && b0.join() === b1.join() && Math.abs(c0[0]) < 0.1 && c0[1] > 100, { a0, a1, b0, b1, c0 }); }
    // K66 i po letu: Náskok 0 ↔ 1, Štít 0 → 1 → 2 → 0, dárky zpět, nic se nepřekryje
    { await page.evaluate(fly, ['bezny', LOOK]); await page.evaluate(() => { __t.bank(5000); __t.end(true); }); const o = []; for (const k of ['head', 'head', 'sh', 'sh', 'sh']) { await page.click(`[data-p3=${k}]`); await page.waitForTimeout(80); o.push(await page.evaluate((k) => [__t.econ().bank, __t.k4().ONE.head, __t.k4().ONE.sh, document.querySelector(`[data-p3=${k}]`).textContent].join('|'), k)); const r = await page.evaluate(probe); if (r.hit.length || r.out.length) o.push(r); }
      ok(`${vn} výbava u Znovu: Náskok 0 ↔ 1, Štít 0 → 1 → 2 → 0`, o.length === 5 && /^4920\|1\|0\|.*Vrátit/.test(o[0]) && /^5000\|0\|0/.test(o[1]) && /^4880\|0\|1\|Štít 1×\+500/.test(o[2]) && /^4380\|0\|2\|Štít 2×Vrátit/.test(o[3]) && /^5000\|0\|0\|Štít120/.test(o[4]), o); if (OUT) { await page.click('[data-p3=sh]'); await page.screenshot({ path: `${OUT}/vybava-${vn}.png` }); await page.evaluate(() => __t.k4do.oneBack('sh')); } }
    // pauza s misemi a karta splněné mise za letu
    const z = await page.evaluate(() => { const T = __t; T.menu(); T.set('nFl', 30); T.start(); T.setT(5); T.step(.01); const M = T.k7().M; M.m[0].k = 'del'; M.m[0].n = 40; M.m[0].s = 1; M.m[0].fd = 1; T.pause ? T.pause(true) : dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })); return [T.econ().screen, document.querySelectorAll('.pzm').length, document.querySelectorAll('.pzm.ok').length, ((a, b) => a.querySelectorAll('.pzm').length === 4 && !a.querySelector('.ak-vl,.ak-gf,.ak-tg,.oh-in') && b.querySelectorAll('.ak-vl,.ak-gf,.ak-tg,.oh-in').length === 5)(...document.querySelectorAll('.pz2b section'))]; });
    const rad = await page.evaluate(() => { const R = (q) => document.querySelector(q).getBoundingClientRect(), m = R('#pzM'), z = R('#pzR'), p = R('#resB'), S = [...document.querySelectorAll('.pz2b section')].map((e) => e.getBoundingClientRect()); return { ok: m.right < z.left && z.right < p.left && [m, z, p].every((b) => b.top >= S[1].bottom && b.height >= 40) && Math.abs(p.left - S[1].left) < 2 && Math.abs(p.right - S[1].right) < 2 && Math.abs(m.left - S[0].left) < 2, m, z, p }; });
    ok(`${vn} pauza: dole Menu, Znovu a přes pravý sloupec Pokračovat`, rad.ok, rad);
    await page.waitForTimeout(200); const pz = z[0] === 'pause' ? await page.evaluate(okno, ['.ak-pzp', '.ak-pzt,.ak-btn,.ak-vl,.ak-gf,.ak-tg,.oh-in,.pzm,.pz2b h3,#pzK']) : z;
    ok(`${vn} pauza: čtyři mise, splněná s fajfkou, vše se vejde`, z[1] === 4 && z[2] >= 1 && z[3] && pz.hit && !pz.hit.length && !pz.out.length && !pz.cut.length, [z, pz]); if (OUT) await page.screenshot({ path: `${OUT}/pauza-${vn}.png` });
    ok(`${vn} chyby stránky`, !errs.length, errs.slice(0, 2)); await browser.close();
  }
  console.log(bad ? bad + ' chyb' : 'VŠE OK'); process.exit(bad ? 1 : 0);
})();
