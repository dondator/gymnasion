// K85: obrázky Rudého měsíce – soupeři „zapíchnutí hlavou“, nová obrazovka před startem a po letu. node k85shot.js složka [jen]
// let: les, mesto, mraky, pol (tři soupeři a „TY“, různé skiny a pózy, ve městě kupa sněhu i kontejner), kolo3-les, kolo3-pol, kolo4-mesto,
//   kolo4-mraky (barvy vzhledu kola), skupina (seskupení „+N“), malo (méně efektů), skiny (přehled všech skinů a póz)
// před startem: pred (mety rozpracované), pred-hotovo (všechny splněné), pred-stary (server bez met), pred-off (bez připojení)
// po letu: po-a (rekord + nová meta + posun), po-b (bez rekordu), po-off (bez připojení), po-stary (server bez met)
// každý ve velikostech 1280×720 a 844×390 (-844); před startem a po letu i 667×375 (-667) a 390×844 otočeně (-390)
const { open } = require('./h.js');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/k85', only = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:best': 40472, 'xm:T-host:bank': 2450, 'xm:T-host:fl': 3 };
const rmSc = (p) => { const q = Math.round(p * 1000); return Math.floor((250000 * q + q * q) / 500000); };
// tabulka týdne: [jméno, čas letu v s, skin]
const tab = (a) => a.map(([n, p, c]) => [n, rmSc(p), c]).sort((x, y) => y[1] - x[1]).map(([n, s, c], i) => ({ pos: i + 1, display_name: n, score: s, lvl: 3, look: c ? JSON.stringify({ c }) : '', is_me: n === 'Dominik' }));
const INFO = (mam, je) => ({ meritko: 'rm', rm_v: 2, rm_mety: { p: [[37200, 300], [120000, 1000], [330000, 3000]], mam, den: { s: 20, d: 200, je } } });
const INFO0 = { meritko: 'rm', rm_v: 2 };
const init = ([wb, W, info, low]) => { const T = __t; T.k7day('2026-12-23'); T.k7do.set({ L: { lvl: 2, st: 12 }, Y: { last: '2026-12-22', st: 4, best: 4 } }); T.set('nFl', 30); T.sec(7); T.bank(2450);
  T.k21do.set({ S: { v: 2, w: '2026-12-21', wb, wk: 1, n: 6, days: ['2026-12-21'], d: '2026-12-23', db: wb }, rk: 4 }); T.lbBoard(W ? { week: W, day: W, all: W } : null); if (info) T.n8().info = info; __fx.setLowFx(!!low); T.menu(); };
const killToast = () => { const k = () => document.querySelectorAll('.bdgt').forEach((e) => (e.style.display = 'none')); k(); setInterval(k, 30); };
const fly = ([T]) => { const t = __t; window.__frz = true; window.__god = true; let n = 0;
  while (t.k21().pos < T - 1e-6 && n++ < 90000) t.step(1 / 60);
  t.draw(); t.post && t.post(); };
const TOP = [['Klára', 704, 'peng'], ['Tomáš', 596, 'robot'], ['Bára Nováková', 571.5, 'elf']];
// [jméno, rekord týdne hráče (s), tabulka, čas snímku (s), méně efektů]
const LET = [
  ['les', 22.5, tab(TOP.concat([['Jana', 23.4, 'astro'], ['Dominik', 22.5], ['Kuba', 21.6, 'shiba'], ['Ondra', 20.7, 'snow'], ['Matěj', 9, 'ninja']])), 20.2],
  ['mesto', 50.75, tab(TOP.concat([['Jana', 51.6, 'astro'], ['Dominik', 50.75], ['Viktorie', 49.9, 'robot'], ['Zuzka', 49.05, 'cert'], ['Matěj', 9, 'ninja']])), 48.6],
  ['mraky', 78.5, tab([['Klára', 80.45, 'peng'], ['Tomáš', 79.8, 'sob2'], ['Bára', 79.15, 'elf'], ['Dominik', 78.5], ['Matěj', 9, 'ninja']]), 78.2],
  ['pol', 103.15, tab(TOP.concat([['Anička', 104.83, 'rytir'], ['Eliška', 104.27, 'santaG'], ['Jakub', 103.71, 'ghost'], ['Dominik', 103.15], ['Matěj', 9, 'ninja']])), 102.9],
  ['kolo3-les', 262.3, tab(TOP.concat([['Karolína', 263.1, 'medved'], ['Šimon', 262.7, 'mumie'], ['Dominik', 262.3], ['Honza', 261.9, 'capy']])), 261.75],
  ['kolo3-pol', 344.07, tab(TOP.concat([['Karolína', 344.81, 'skel'], ['Šimon', 344.44, 'alien'], ['Dominik', 344.07], ['Honza', 343.7, 'zomb']])), 343.55],
  ['kolo4-mesto', 399.06, tab(TOP.concat([['Viktorie', 399.78, 'deer'], ['Zuzka', 399.42, 'pernik2'], ['Dominik', 399.06], ['Lucka', 398.7, 'pern']])), 398.55],
  ['kolo4-mraky', 429.06, tab(TOP.concat([['Zuzka', 429.78, 'snow'], ['Viktorie', 429.42, 'astro'], ['Dominik', 429.06], ['Lucka', 428.7, 'pirat']])), 428.55],
  ['skupina', 30, tab(TOP.concat([['Petr', 48.6, 'medved'], ['Viktorie', 48.4, 'astro'], ['Adam', 48.2, 'ninja'], ['Ondra', 46.9, 'snow'], ['Eliška', 45.9, 'santaZ'], ['Dominik', 30]])), 46.6],
  ['malo', 22.5, tab(TOP.concat([['Jana', 23.4, 'astro'], ['Dominik', 22.5], ['Kuba', 21.6, 'shiba'], ['Ondra', 20.7, 'snow']])), 20.2, 1],
];
const VPS = [[{ width: 1280, height: 720 }, ''], [{ width: 844, height: 390 }, '-844']];
async function start(vp, suf, wb, W, info, low) {
  const o = await open(vp, { name: 'Dominik', ls: LS0, touch: !!suf });
  o.ev = (f, a) => o.page.evaluate(f, a);
  await o.ev(init, [wb, W, info, low]); await o.ev(killToast); await o.page.waitForTimeout(500);
  await o.ev(() => __t.k21do.pre()); await o.page.waitForTimeout(600);
  return o;
}
(async () => {
  for (const [vp, suf] of VPS) for (const [nm, wbp, W, T, low] of LET) {
    if (only && only !== nm && only !== 'let') continue;
    const { browser, page, errs, ev } = await start(vp, suf, rmSc(wbp), W, INFO0, low);
    await ev(() => { window.__god = true; __t.set('norev', 1); document.getElementById('go').click(); });
    await page.waitForTimeout(400);
    await ev(fly, [T]);
    await page.waitForTimeout(250);
    await page.screenshot({ path: OUT + '/' + nm + suf + '.png' });
    const k = await ev(() => __t.k84());
    console.log(nm + suf, JSON.stringify({ vis: k.vis, hud: k.hud && [k.hud.nm, k.hud.sub, k.hud.cd], spr: k.spr, G: k.G.filter((g) => g.x < 1e8).map((g) => [g.nm, g.n, Math.round(g.x), g.P, g.lk, g.z.char, g.z.pz + '' + g.z.fl + g.z.bin]), me: k.me && [Math.round(k.me.x), k.me.P, k.me.z.pz + '' + k.me.z.fl + k.me.z.bin] }));
    if (errs.length) console.log('chyby:', errs);
    await browser.close();
  }
  if (!only || only === 'skiny') {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { name: 'Dominik' });
    const url = await page.evaluate(() => {
      const ids = __t.k85do.ids(), it = [], cw = 150, ch = 130, cols = 9;
      const cells = ['santa', 'santaB', 'santaG', 'santaZ'].map((c) => ({ c })).concat([{ c: 'santa', cv: 'purple' }, { c: 'santa', cv: 'black' }], ids.filter((c) => !/^santa/.test(c)).map((c) => ({ c })));
      const rows = Math.ceil(cells.length / cols) + 3, cv = document.createElement('canvas'); cv.width = cols * cw; cv.height = rows * ch; const x = cv.getContext('2d');
      const bg = ['#27439A', '#FFFFFF', '#D5E2FF'];
      for (let r = 0; r < rows; r++) { x.fillStyle = bg[0]; x.fillRect(0, r * ch, cv.width, ch); x.fillStyle = bg[1]; x.fillRect(0, r * ch + ch - 30, cv.width, 30); x.fillStyle = bg[2]; x.fillRect(0, r * ch + ch - 10, cv.width, 10); }
      cells.forEach((c, i) => it.push(Object.assign({ x: (i % cols) * cw + cw / 2, y: Math.floor(i / cols) * ch + ch - 29, s: 1.25 }, c)));
      const r0 = Math.ceil(cells.length / cols);
      // pózy (Santa) a zrcadlově (jiné skiny); poslední řádek: podklady (les, město kupa, město kontejner, mraky, pól)
      for (let p = 0; p < 5; p++) { it.push({ c: 'santa', pz: p, x: p * cw + cw / 2, y: r0 * ch + ch - 29, s: 1.25 }); it.push({ c: ['peng', 'snow', 'ghost', 'pirat', 'shiba'][p], pz: p, fl: 1, x: p * cw + cw / 2, y: (r0 + 1) * ch + ch - 29, s: 1.25 }); }
      [[0, 0], [1, 0], [1, 1], [2, 0], [3, 0]].forEach(([P, bin], i) => it.push({ c: 'elf', pz: i, P, bin, x: i * 1.6 * cw + cw, y: (r0 + 2) * ch + ch - 29, s: 1.25 }));
      __t.k85do.gal(cv, it);
      return cv.toDataURL('image/png');
    });
    fs.writeFileSync(OUT + '/skiny.png', Buffer.from(url.split(',')[1], 'base64'));
    if (errs.length) console.log('chyby:', errs);
    await browser.close();
  }
  console.log('hotovo', OUT);
})();
