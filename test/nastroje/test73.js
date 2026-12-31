// K99: Co je nového – štítek u ozubeného kola, tlačítko a seznam v Nastavení; samo vyskočí jen okno velkého updatu. node test73.js (OUT=složka → snímky nove-*.png)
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
    ok(T + 'samo nic nevyskočí (žádný velký update)', await ev(() => !document.querySelector('.n8nov')));
    if (!fl) { ok(T + 'štítek nevidí', await ev(() => !document.querySelector('.nvt'))); await ctx.close(); continue; }
    ok(T + 'štítek Nové u ozubeného kola na obrazovce', await ev(() => { const e = document.querySelector('#akSetB .nvt'); if (!e) return false; const q = e.getBoundingClientRect(); return q.left >= 0 && q.top >= 0 && q.right <= innerWidth; }));
    if (OUT) await page.screenshot({ path: `${OUT}/nove-${vw}-1.png` });
    await page.click('#akSetB'); await W(300); if (OUT) await page.screenshot({ path: `${OUT}/nove-${vw}-2.png` });
    const vejde = () => ev(() => { const p = document.querySelector('.k7p,.ak-pzp').getBoundingClientRect(); return p.left >= 0 && p.top >= 0 && p.right <= innerWidth + 1 && p.bottom <= innerHeight + 1; });
    ok(T + 'Nastavení s tlačítkem se vejde', await ev(() => !!document.querySelector('[data-nv] .nvt')) && await vejde());
    await page.click('[data-nv]'); await W(300); if (OUT) await page.screenshot({ path: `${OUT}/nove-${vw}-3.png` });
    ok(T + 'seznam: 6 verzí, nejnovější rozbalená, štítky zmizely, vejde se', await ev(() => document.querySelectorAll('.nvr').length === 6 && document.querySelectorAll('.nvr ul:not([hidden])').length === 1 && !document.querySelector('.nvr ul').hidden && !document.querySelector('.nvt')) && await vejde());
    ok(T + 'názvy verzí jsou žluté, ne bílé', await ev(() => [...document.querySelectorAll('.nvh b')].every((e) => getComputedStyle(e).color === 'rgb(255, 210, 31)')));
    ok(T + 'názvy a čísla se vejdou', await ev(() => [...document.querySelectorAll('.nvh i,.nvh b,.nvr li')].every((e) => e.scrollWidth <= e.clientWidth + 1)));
    await page.click('.nvr:nth-child(3) .nvh'); await W(300); if (OUT) await page.screenshot({ path: `${OUT}/nove-${vw}-4.png` });
    ok(T + 'klepnutí rozbalí jinou verzi a předchozí sbalí', await ev(() => [...document.querySelectorAll('.nvr ul')].map((u) => +u.hidden).join('') === '110111') && await vejde());
    await page.click('.k7w .svx'); await W(200);
    await page.reload(); await page.waitForSelector('.ak-menu', { timeout: 15000 }); await W(2500);
    ok(T + 'po znovunačtení už štítek není', await ev(() => !document.querySelector('.nvt')));
    await ctx.close();
  }
  await browser.close();
  ok('bez chyb na stránce', !errs.length, errs.slice(0, 3));
  console.log(L.join('\n'));
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + L.length + ' kontrol');
  process.exit(bad ? 1 : 0);
})();
