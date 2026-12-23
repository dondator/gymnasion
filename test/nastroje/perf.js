// Měření kreslení: pro každou ze 4 kapitol nasimuluje let (nezranitelný, stejná „náhoda“) a změří čas
// volání draw() v milisekundách.
//   node perf.js                          – test/hra.html, běžně a s „méně efektů“
//   node perf.js '{"puv":"/cesta/puvodni.html"}'   – navíc původní verze pro porovnání
//       (např. git show HEAD:test/hra.html > test/_puv.html; soubor musí ležet ve složce test/)
//   node perf.js '{"shot":"/tmp/po"}'      – jen uloží obrázky <shot>-k<kapitola>-<čas>[-low].png
//   node perf.js '{"yrs":[2,3],"secs":40}' – K42: porovná roky mezi sebou (stejné kapitoly, běžně)
//   další volby: "secs" délka letu v kapitole (110), "every" kreslit každý n-tý krok (3), "kcap" kvalita plátna
// Sloupce: js = samotné volání draw() (zápis příkazů), vše = draw() + vynucené dokreslení plátna
// (přečtení 1 bodu). Kreslí se bez grafické karty, tedy podobně jako na slabém počítači. Všechny verze
// se měří střídavě po 10 s letu, aby je zatížení počítače zasáhlo stejně; medián je odolnější než průměr.
const path = require('path');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const A = JSON.parse(process.argv[2] || '{}');
const SECS = A.secs || 110, EVERY = A.every || 3, SEG = 10;
const HRA = process.env.HRA || path.resolve(__dirname, '..', 'hra.html');
// stejné podvržení přihlášení a Supabase jako v h.js, ale víc stránek v jednom prohlížeči
async function openPage(browser, file, low) {
  const ls = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 };
  if (low != null) ls['xm:T-host:lowfx'] = low;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await ctx.route(/^https?:/, (r) => r.abort());
  await ctx.addInitScript((o) => {
    sessionStorage.setItem('gy-user-test', JSON.stringify({ sid: 'T-host', name: 'Host', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
    localStorage.setItem('xm:T-host:tv', '3'); for (const k in o.ls) localStorage.setItem(k, JSON.stringify(o.ls[k]));
    if (o.kcap) { localStorage.setItem('nr-kcap', String(o.kcap)); localStorage.setItem('nr-kv2', JSON.stringify({ u: o.kcap })); }
    // stejná „náhoda“ už od načtení (rozmístění hvězd a vloček), aby šly obrázky verzí porovnat
    window.__raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; // vlastní smyčka hry neběží: krokuje a kreslí jen měření
    let s0 = 4242; Math.random = () => ((s0 = (s0 * 1664525 + 1013904223) >>> 0) / 4294967296);
    const res = { data: null, error: null };
    const mk = () => new Proxy(function () {}, {
      get: (t, k) => (k === 'then' ? (f) => Promise.resolve(res).then(f) : k === 'catch' || k === 'finally' ? () => Promise.resolve(res) : mk()),
      apply: () => mk(),
    });
    window.supabase = { createClient: () => mk() };
  }, { ls, kcap: A.kcap });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('file://' + file);
  await page.waitForTimeout(700);
  return { page, errs };
}
const startFlight = (page, ch, seed, yr) => page.evaluate(({ ch, seed, yr }) => {
  const T = window.__t; let s = seed + ch; Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  T.set('tut', 3); window.__god = true; T.sec(yr ? 12 : ch * 3);
  if (yr) { T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet(2 * ch); }
  const dn = Date.now; Date.now = () => 1700000000000 + seed; T.start(); Date.now = dn; // hra bere semínko překážek z času
  T.pause(false); window.__i = 0;
}, { ch, seed, yr });
const fly = (page, n, every) => page.evaluate(({ n, every }) => {
  const T = window.__t, g = document.getElementById('c').getContext('2d'), js = [], all = [];
  for (let k = 0; k < n; k++) {
    const i = window.__i++, G = T.g();
    if (G.st !== 'play') break;
    T.hold(G.y + G.vy * 0.13 > 300 + Math.sin(i / 50) * 120);
    T.step(1 / 60);
    if (!every || i % every) continue;
    const a = performance.now(); T.draw(); const b = performance.now();
    g.getImageData(0, 0, 1, 1); const c = performance.now();
    js.push(b - a); all.push(c - a);
  }
  return { js, all, cw: document.getElementById('c').width };
}, { n, every });
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  if (A.shot) {
    for (const low of A.modes || [null, true]) {
      const { page, errs } = await openPage(browser, HRA, low);
      for (const [ch, tt] of A.shots || [[0, 20], [0, 95], [1, 30], [1, 100], [2, 30], [2, 100], [3, 30], [3, 100]]) {
        await startFlight(page, ch, 777);
        await fly(page, tt * 60, 0);
        await page.evaluate(() => window.__t.draw());
        await page.locator('#c').screenshot({ path: A.shot + '-k' + (ch + 1) + '-' + tt + (low ? '-low' : '') + '.png' });
      }
      if (errs.length) console.log('CHYBY NA STRÁNCE:', errs.slice(0, 5));
      await page.context().close();
    }
    await browser.close();
    return;
  }
  const V = [];
  if (A.puv) V.push({ n: 'původní', file: path.resolve(A.puv), low: null });
  if (A.yrs) for (const yr of A.yrs) V.push({ n: 'rok ' + yr, file: HRA, low: false, yr });
  else V.push({ n: 'nová, běžně', file: HRA, low: false }, { n: 'nová, méně efektů', file: HRA, low: true });
  for (const v of V) Object.assign(v, await openPage(browser, v.file, v.low), { js: [[], [], [], []], all: [[], [], [], []] });
  for (let ch = 0; ch < 4; ch++) {
    for (const v of V) await startFlight(v.page, ch, 12345, v.yr);
    for (let sg = 0; sg < SECS / SEG; sg++)
      for (const v of V) { const r = await fly(v.page, SEG * 60, EVERY); v.js[ch].push(...r.js); v.all[ch].push(...r.all); v.cw = r.cw; }
  }
  const avg = (x) => x.reduce((p, q) => p + q, 0) / x.length, med = (x) => x.slice().sort((p, q) => p - q)[Math.floor(x.length / 2)],
    p95 = (x) => x.slice().sort((p, q) => p - q)[Math.floor(x.length * 0.95)], f = (v) => v.toFixed(2);
  console.log('plátno ' + V[0].cw + ' px, ' + V[0].all[0].length + ' snímků na kapitolu a verzi\n');
  console.log('| kapitola | verze | js průměr | vše průměr | vše medián | vše p95 |');
  console.log('|---|---|---|---|---|---|');
  for (let ch = 0; ch <= 4; ch++)
    for (const v of V) {
      const js = ch < 4 ? v.js[ch] : v.js.flat(), al = ch < 4 ? v.all[ch] : v.all.flat();
      console.log('| ' + (ch < 4 ? ch + 1 : 'všechny') + ' | ' + v.n + ' | ' + f(avg(js)) + ' | ' + f(avg(al)) + ' | ' + f(med(al)) + ' | ' + f(p95(al)) + ' |');
    }
  for (const v of V) if (v.errs.length) console.log('CHYBY NA STRÁNCE (' + v.n + '):', v.errs.slice(0, 5));
  await browser.close();
})();
