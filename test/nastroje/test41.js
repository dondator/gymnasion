// K41: žebříček Celkem – rok, pasáž, procento. node test41.js   (OUT=složka → snímky)
// A) postupSc/postupAt = místo letu (i proti nr_skore ze serverové tabulky sv) a stejné procento pasáže jako panel za letu,
// B) proti podvrženému serveru: okno Celkem, Týden beze změny, karta cizí i vlastní, statistiky, po letu, starý server.
const { open } = require('./h.js');
const fs = require('fs'), path = require('path');
const OUT = process.env.OUT || '';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const SQL = fs.readFileSync(path.resolve(__dirname, '..', 'server', 'nr8_server.sql'), 'utf8');
let bad = 0;
const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
// skóre počítané jako nr_skore na serveru (hodnoty z nr_cfg v SQL)
const sv = JSON.parse(/\('sv',\s*'(\[[^\]]+\])'/.exec(SQL)[1]), S12 = sv.reduce((a, b) => a + b);
const skore = (N, p) => {
  if (N <= 1) { const k = Math.min(12, Math.floor(p / 40)); return Math.floor(sv.slice(0, k).reduce((a, b) => a + b, 0) + (k > 11 ? 0 : (sv[k] * (p - k * 40)) / 40)); }
  let b = S12; for (let j = 2; j < N; j++) b += 480 * 1100 * (1 + 0.05 * (j - 2));
  return Math.floor(b + 1100 * (1 + 0.05 * (N - 2)) * p);
};
const L = (c, cv, p) => JSON.stringify({ c, cv, p });
const R = [ // jméno, rok, sekundy, úroveň, vzhled, čekaný řádek
  ['Šimon', 6, 480, 40, L('elf', 'green'), 'Rok 6|Santa je doma|100 %'],
  ['Týna', 5, 91.2, 31, L('peng', 0, 'prop'), 'Rok 5|Vsí do vánice|52 %'],
  ['Kája_Raketa', 4, 205.2, 24, L('robot', 'grey'), 'Rok 4|Mezi mrakodrapy|42 %'],
  ['Adam', 3, 374.4, 19, L('peng'), 'Rok 3|Kry pod září|24 %'],
  ['Host', 2, 218.4, 15, null, 'Rok 2|Mezi mrakodrapy|64 %', 1],
  ['Eliška', 2, 13.2, 12, L('peng'), 'Rok 2|Lesem ke vsi|22 %'],
  ['Bára', 1, 480, 9, L('elf', 'green'), 'Rok 1|Santa je doma|100 %'],
  ['Matěj', 1, 394, 7, L('robot'), 'Rok 1|Ledové kry|85 %'],
].map((r, i) => ({ jmeno: r[0], hodnota: skore(r[1], r[2]), lvl: r[3], look: r[4], cek: r[5], ja: !!r[6], misto: i + 1, rn: i + 1, nejdal: 'x', ramecek: i ? null : 'polarka', korunka: !i, titul: null }));
const LS = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:fl': 9, 'xm:T-host:pas': 4, 'xm:T-host:sec': 12, 'xm:T-host:yr': 2, 'xm:T-host:y16': 1, 'xm:T-host:y27': 1, 'xm:T-host:yck': [3, 3], 'xm:T-host:best': S12, 'xm:T-host:ybest': R[4].hodnota };

(async () => {
  const errsAll = [];
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS });
    errsAll.push(errs);
    const Q = [];
    for (let N = 1; N <= 9; N++) for (let p = 0; p <= 480; p = Math.round((p + 0.7) * 10) / 10) Q.push([N, p, skore(N, p)]);
    for (let N = 1; N <= 9; N++) for (let p = 0; p <= 480; p += 20) Q.push([N, p, skore(N, p)]);
    const D = await page.evaluate((Q) => Q.map(([N, p, sc]) => {
      const a = __t.postup.sc(sc), b = __t.postup.at(N, p);
      if (p === 0) return N === 1 ? (a === null ? 0 : [N, p, a]) : a.home && a.N === N - 1 ? 0 : [N, p, a];
      return a.N === b.N && a.i === b.i && a.nm === b.nm && a.home === b.home && Math.abs(a.pc - b.pc) <= 1 && (p % 20 || a.pc === b.pc) ? 0 : [N, p, a, b];
    }).filter(Boolean), Q.filter((q) => !(q[0] === 8 || (q[0] === 9 && q[1] === 0)))); // K93: rok 8 se počítá na vteřiny (test93)
    ok('A1 ze skóre serveru vyjde stejný rok, pasáž a procento (roky 1–9, ' + Q.length + ' míst)', D.length === 0, D.slice(0, 4));
    // procento = podíl pasáže (60 s), stejně jako panel za letu
    const F = await page.evaluate(() => {
      const T = __t, o = []; window.__god = true; window.__frz = true;
      const cmp = (N, pas, t) => { T.setT(t); const s = pas * 120 + t, z = T.postup.at(N, s); if (z.pc !== Math.floor(((s % 60) / 60) * 100)) o.push([N, pas, t, z]); };
      for (const N of [2, 3, 4, 5, 6, 7]) for (let p = 0; p < 4; p++) for (const t of [1, 33, 61, 119]) cmp(N, p, t);
      return o;
    });
    ok('A2 procento = podíl právě letěné pasáže (jako panel za letu) v rocích 2–7', F.length === 0, F.slice(0, 3));
    ok('A3 bez skóre null', await page.evaluate(() => [0, null, undefined, NaN, 'x', -5].every((q) => __t.postup.sc(q) === null)));
    await browser.close();
  }
  for (const [n, vp, touch] of [['1280', { width: 1280, height: 720 }], ['telefon', { width: 844, height: 390 }, 1]]) {
    const { browser, page, errs } = await open(vp, { ls: LS, touch, dsf: 2, now: '2026-12-24T10:00' });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    const srv = (rows) => ev((rows) => { const m = (r) => ({ pos: r.misto, display_name: r.jmeno, score: r.hodnota, is_me: r.ja, lvl: r.lvl, look: r.look, frame: r.ramecek, crown: r.korunka, title: r.titul, pas: 0, yr: 0 }); window.__R = rows; __t.n8do.board = () => Promise.resolve({ data: window.__R.map(m), error: null }); }, rows);
    const rows = () => ev(() => { const P = document.querySelector('.n8pn').getBoundingClientRect(); return [...document.querySelectorAll('.n8r')].map((e) => { const b = e.getBoundingClientRect(), z = e.querySelector('.pz'); return { t: z ? ['.pzr', '.pzn', '.pzp'].map((q) => z.querySelector(q).textContent.replace(/\u00a0/g, ' ').replace(/^(Rok \d+) · \d+\/(8|12)$/, '$1')).join('|') : e.querySelector('.n8sc').textContent, col: getComputedStyle(e).getPropertyValue('--rc'), me: e.classList.contains('me'), lem: z && getComputedStyle(e).boxShadow, ram: z && getComputedStyle(z.querySelector('svg')).boxShadow, w: b.width / P.width, nm: e.querySelector('.n8nm b').textContent, svg: !!e.querySelector('.pz svg'),
      over: b.right > P.right || b.bottom > P.bottom || [...e.querySelectorAll('.n8nm b,.pzr,.pzn,.pzp')].some((q) => q.scrollWidth > q.clientWidth + 1) || (z && z.getBoundingClientRect().right > b.right) }; }); });
    await srv(R);
    ok(`B0 ${n}: poloha pasáže v roce (K62)`, await ev(() => [[1, 0, '1/12'], [1, 479, '12/12'], [1, 480, '12/12'], [2, 130, '3/8'], [5, 470, '8/8']].every(([N, s, w]) => { const o = __t.postup.at(N, s); return o.k + '/' + o.n === w; })));
    await ev(() => { __t.menu(); __t.n8u.openBoard('all'); });
    await page.waitForTimeout(500);
    let r = await rows();
    ok(`B1 ${n}: řádky v roce 1–6, doma = 100 %, pořadí jako ze serveru`, r.map((q) => q.t).join() === R.map((q) => q.cek).join() && r.map((q) => q.nm).join() === R.map((q) => q.jmeno).join() && r.every((q) => q.svg), r);
    ok(`B2 ${n}: barvy roků, vlastní žlutý řádek má pod barvou tmavou linku, bez levého panelu přes celou šířku`, new Set(r.map((q) => q.col)).size === 6 && r[4].me && r.filter((q) => /11, 27, 85/.test(q.lem)).length === 1 && /11, 27, 85/.test(r[4].lem) && /11, 27, 85/.test(r[4].ram) && r.every((q) => /inset/.test(q.lem) && q.w > 0.9), r);
    ok(`B3 ${n}: všechno se vejde (jména, štítky, názvy, okno)`, r.every((q) => !q.over), r.filter((q) => q.over));
    await page.screenshot({ path: `${OUT || '/tmp'}/zebricek-${n}.png` });
    // všechny názvy pasáží a dvouciferný rok
    await srv([[12, 218], [10, 339], [7, 159], [2, 339], [1, 79], [1, 119], [1, 319], [1, 479]].map(([N, p], i) => ({ jmeno: 'Maxmilián_V', hodnota: skore(N, p), lvl: 88, misto: i + 1, ja: false })));
    await ev(() => __t.n8u.openBoard('all')); await page.waitForTimeout(300);
    r = await rows();
    ok(`B4 ${n}: dlouhé názvy, 99 % a rok 12 se vejdou`, r.length === 8 && r.every((q) => q.t.includes('|') && !q.over), r);
    // starý server / řádek bez skóre: číslo jako dřív, nic nespadne
    await srv([{ jmeno: 'A', hodnota: skore(3, 100), misto: 1 }, { jmeno: 'B', hodnota: null, misto: 2 }, { jmeno: 'C', hodnota: 0, misto: 3 }]);
    await ev(() => __t.n8u.openBoard('all')); await page.waitForTimeout(300);
    r = await rows();
    ok(`B5 ${n}: starý server (jen skóre) = spočítáno ve hře; bez skóre číslo`, r[0].t === 'Rok 3|Vsí do vánice|66 %' && r[1].t === '0' && r[2].t === '0', r);
    await srv(R);
    for (const s of ['week', 'day']) { await ev((s) => __t.n8u.openBoard(s), s); await page.waitForTimeout(250); r = await rows(); ok(`B6 ${n}: záložka ${s} dál s čísly`, r.length === 8 && r.every((q) => /^\+?\d[\d\s]*$/.test(q.t)), r); }
    // vlastní hráč v roce 5: zlatá na žluté
    await srv(R.map((q) => Object.assign({}, q, { ja: q.jmeno === 'Týna' }))); await ev(() => __t.n8u.openBoard('all')); await page.waitForTimeout(300);
    if (OUT) await page.screenshot({ path: `${OUT}/zebricek-rok5-${n}.png` });
    await srv(R);
    // karta cizího hráče, vlastní karta, statistiky
    const tile = () => ev(() => { const w = document.querySelector('.n8cp'), q = w.querySelector('.n8far'), c = q.getBoundingClientRect(); return { t: ['.pzr', '.pzn', '.pzp'].map((s) => q.querySelector(s).textContent.replace(/\u00a0/g, ' ').replace(/^(Rok \d+) · \d+\/(8|12)$/, '$1')).join('|'), n: w.querySelectorAll('.n8ct').length, rek: /rekord/i.test(w.textContent), over: [...q.querySelectorAll('*')].some((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > c.right + 1 || b.bottom > c.bottom + 1 || b.top < c.top - 1); }), bar: q.querySelector('.n8fb i').style.width }; });
    await ev((q) => { __t.menu(); __t.n8u.card({ jmeno: q.jmeno, look: q.look, lvl: q.lvl, rekord: q.hodnota, nejdal: 'x', misto: 3, med: 12, serie: 6, titul: 'vitez_tydne', uspechy: { vyhry_tyden: 1 }, nej: { best: 3, g: 1 }, rm: { misto: 3, skore: 184200 } }); }, R[2]);
    await page.waitForTimeout(300);
    let c = await tile();
    ok(`B7 ${n}: karta cizího hráče: dlaždice Nejdál, žádný rekord`, c.t === R[2].cek && c.n === 5 && !c.rek && !c.over && c.bar === '42%', c);
    if (n === '1280') await page.screenshot({ path: `${OUT || '/tmp'}/karta.png` });
    await ev(() => { document.querySelectorAll('.n8ov').forEach((e) => e.remove()); document.querySelector('.ak-pn').click(); });
    await page.waitForTimeout(300);
    c = await tile();
    ok(`B8 ${n}: vlastní karta stejně`, c.t === R[4].cek && !c.rek && !c.over, c);
    if (OUT) await page.screenshot({ path: `${OUT}/karta-vlastni-${n}.png` });
    await ev(() => document.querySelector('.k12sb').click()); await page.waitForTimeout(400);
    const st = await ev(() => { const z = document.querySelector('.k12sr .pz'), p = z.closest('.k12sr'); return { t: p.textContent.replace(/\u00a0/g, ' '), over: p.scrollWidth > p.clientWidth + 1 || [...p.querySelectorAll('span')].some((e) => e.scrollWidth > e.clientWidth + 1), rek: /Rekord/.test(document.querySelector('.k12st').textContent) }; });
    ok(`B9 ${n}: statistiky: Nejdál s rokem, pasáží a procentem`, st.t === 'NejdálRok 2 · 4/8Mezi mrakodrapy64 %' && !st.over && !st.rek, st);
    if (OUT) await page.screenshot({ path: `${OUT}/statistiky-${n}.png` });
    // po letu: levý sloupec s přeskočením
    await ev((R) => {
      const m = (r) => ({ pos: r.misto, display_name: r.jmeno, score: r.hodnota, is_me: r.ja, lvl: r.lvl, look: r.look });
      document.querySelectorAll('.k7w,.n8ov').forEach((e) => e.remove());
      __t.lb({ rank: 5, rank_old: 7, new_best: true, best: R[4].hodnota, total: 24, passed: [{ name: 'Eliška', score: R[5].hodnota }], passed_n: 2 }); __t.lbBoard({ all: R.map(m) });
      __t.set('norev', true); __t.set('yPick', true); __t.start(); window.__god = false; for (let i = 0; i < 60 * 90 && __t.g().st === 'play'; i++) __t.step(1 / 60);
    }, R);
    await page.waitForFunction(() => __t.econ().screen === 'end' && document.querySelectorAll('.k11br').length > 1, null, { timeout: 60000 });
    await page.waitForTimeout(4200);
    await ev(() => document.getElementById('p3M').click()); await page.waitForTimeout(200);
    const e = await ev(() => [...document.querySelectorAll('.k11br')].map((e) => { const b = e.getBoundingClientRect(), P = e.closest('.k11b').getBoundingClientRect(); return { nm: e.querySelector('.k11nm').textContent, t: e.querySelector('.pzr').textContent + ' ' + e.querySelector('.pzp').textContent, cut: e.querySelector('.k11nm').scrollWidth > e.querySelector('.k11nm').clientWidth + 1, over: [...e.querySelectorAll('.pz *')].some((q) => { const c = q.getBoundingClientRect(); return c.width && (c.right > b.right || c.top < b.top - 1 || c.bottom > b.bottom + 1); }) || b.right > P.right + 1 }; }));
    ok(`B10 ${n}: po letu řádky s rokem a procentem, jména celá, nic nepřetéká`, e.length === 3 && e.some((q) => q.nm === 'Host' && /Rok 2 · 4\/8 64/.test(q.t)) && e.every((q) => !q.over && !q.cut), e);
    await ev(() => document.querySelectorAll('.k7up').forEach((q) => q.remove()));
    if (OUT) await page.screenshot({ path: `${OUT}/poletu-${n}.png` });
    await browser.close();
  }
  ok('C žádné chyby na stránce', errsAll.flat().length === 0, errsAll.flat().slice(0, 3));
  console.log(bad ? bad + ' chyb' : 'vše OK');
  process.exit(bad ? 1 : 0);
})();
