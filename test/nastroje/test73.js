// K73: okno „Co je nového“. node test73.js   (OUT=složka → snímky nove-*.png)
// Hráč, který už hrál, ho po updatu uvidí jednou; po zavření už ne; nový hráč (0 letů) ho nevidí vůbec.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const { FILE, klic } = require('./h.js');
const OUT = process.env.OUT || '', SID = 'T-00000000-0000-0000-0000-0000000000d9';
let bad = 0;
const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
function mock(a) {
  const sid = a.sid;
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Matyáš Dlouhý', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  localStorage.setItem('nove-ukaz', '1');
  const p = 'xm:' + sid + ':';
  if (!localStorage.getItem(p + 'tv')) for (const [k, v] of [['tv', 3], ['fl', a.fl], ['intro', 1], ['tut', 3], ['sec', 7], ['pas', 2]]) localStorage.setItem(p + k, String(v));
  const pen = () => ({ d: 1200, own: [], gad: [], up: {}, one: {}, col: 0, ms: 5 });
  const F = { nr_info: () => ({ meritko: 'rm', kosm: { ramecky: [], tituly: ['novacek'] }, nej: {}, vanoce: null, chyba: null }), nr_pen_stav: () => ({ ok: true, pen: pen() }), nr_zebricek: () => [], nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [] };
  const cl = { rpc: (fn, x) => new Promise((r) => setTimeout(() => r({ data: F[fn] ? F[fn](x || {}) : null, error: F[fn] ? null : { message: 'Failed to fetch' } }), 20)),
    from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
  window.supabase = { createClient: () => cl };
}
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const errs = [];
  for (const [vw, vh, dsf, fl] of [[1280, 720, 1, 5], [844, 390, 2, 5], [1280, 720, 1, 0]]) {
    const T = vw + '×' + vh + (fl ? ' ' : ' nový hráč '), ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: dsf, hasTouch: vw < 900, isMobile: vw < 900 });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, { sid: SID, fl });
    const page = await ctx.newPage(), ev = (f, a) => page.evaluate(f, a), W = (ms) => page.waitForTimeout(ms);
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(FILE);
    await page.waitForSelector('.ak-menu', { timeout: 15000 });
    await W(3500);
    // ostrá hra (OSTRA=1): dokud je NOVE.ostra false, okno se neukáže nikomu
    if (process.env.OSTRA) { ok(T + 'ostrá hra okno neukáže', await ev(() => !document.querySelector('.n8nov'))); await ctx.close(); continue; }
    if (!fl) { ok(T + 'okno se neukáže', await ev(() => !document.querySelector('.n8nov'))); await ctx.close(); continue; }
    ok(T + 'okno Co je nového v menu', await ev(() => !!document.querySelector('.n8nov')));
    if (OUT) await page.screenshot({ path: `${OUT}/nove-${vw}.png` });
    ok(T + 'okno i texty se vejdou', await ev(() => { const p = document.querySelector('.n8np').getBoundingClientRect(); return p.left >= 0 && p.top >= 0 && p.right <= innerWidth + 1 && p.bottom <= innerHeight + 1 && [...document.querySelectorAll('.n8nl>div,.n8np .n8btn')].every((e) => e.scrollWidth <= e.clientWidth + 1); }));
    await page.click('.n8nov .n8nb'); await W(200);
    ok(T + 'po zavření pryč', await ev(() => !document.querySelector('.n8nov')));
    await page.reload(); await page.waitForSelector('.ak-menu', { timeout: 15000 }); await W(3500);
    ok(T + 'podruhé se neukáže', await ev(() => !document.querySelector('.n8nov')));
    await ctx.close();
  }
  await browser.close();
  ok('bez chyb na stránce', !errs.length, errs.slice(0, 3));
  console.log(L.join('\n'));
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + L.length + ' kontrol');
  process.exit(bad ? 1 : 0);
})();
