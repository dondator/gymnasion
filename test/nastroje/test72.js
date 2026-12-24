// K72: odměna za nahlášenou chybu. node test72.js   (OUT=složka → snímky chy-*.png)
// Přihlášený hráč proti podvrženému serveru: čekají tři odměny (300 dárků, 1 000 dárků, titul). V menu vyskočí okno, rozbalení
// připíše dárky, po zavření přijde další; titul jde nasadit; chyba sítě odměnu nezahodí; nakonec už nic nevyskočí.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const { FILE, klic } = require('./h.js');
const OUT = process.env.OUT || '', SID = 'T-00000000-0000-0000-0000-0000000000d9';
let bad = 0;
const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
function mock(sid) {
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Matyáš Dlouhý', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const p = 'xm:' + sid + ':';
  if (!localStorage.getItem(p + 'tv')) for (const [k, v] of [['tv', 3], ['fl', 5], ['intro', 1], ['tut', 3], ['sec', 7], ['pas', 2]]) localStorage.setItem(p + k, String(v));
  const S = (window.__S = { d: 1200, q: [{ id: 11, darky: 300, titul: null }, { id: 12, darky: 1000, titul: null }, { id: 13, darky: 0, titul: 'helper' }], own: false, fail: false, ti: null, calls: [] });
  const pen = () => ({ d: S.d, own: [], gad: [], up: {}, one: {}, col: 0, ms: 5 });
  const F = {
    nr_info: () => ({ meritko: 'rm', kosm: { ramecky: [], tituly: S.own ? ['novacek', 'helper'] : ['novacek'] }, nej: {}, vanoce: null, chyba: S.q[0] || null, ramecek: null, titul: S.ti }),
    nr_vyzvednout: (a) => { const o = S.q[0]; if (!o || a.p_id !== o.id) return { ok: false, darky: 0 }; S.q.shift(); S.d += o.darky; if (o.titul) S.own = true; return { ok: true, darky: o.darky, veci: o.titul ? { titul: o.titul } : {}, pen: pen() }; },
    nr_profil_uloz: (a) => { if (a.p_titul != null) S.ti = a.p_titul; return { ok: true }; },
    nr_pen_stav: () => ({ ok: true, pen: pen() }), nr_zebricek: () => [], nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [],
  };
  const cl = { rpc: (fn, a) => { S.calls.push(fn); const f = S.fail && fn === 'nr_vyzvednout' ? null : F[fn]; return new Promise((r) => setTimeout(() => r({ data: f ? f(a || {}) : null, error: f ? null : { message: 'Failed to fetch' } }), 20)); },
    from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
  window.supabase = { createClient: () => cl };
}
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const errs = [];
  for (const [vw, vh, dsf] of [[1280, 720, 1], [844, 390, 2]]) {
    const T = vw + '×' + vh + ' ', ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: dsf, hasTouch: vw < 900, isMobile: vw < 900 });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, SID);
    const page = await ctx.newPage(), ev = (f, a) => page.evaluate(f, a), W = (ms) => page.waitForTimeout(ms), shot = (n) => OUT && page.screenshot({ path: `${OUT}/chy-${n}-${vw}.png` });
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR|Failed to load/.test(m.text())) errs.push(m.text()); });
    await page.goto(FILE);
    await page.waitForSelector('.n8van', { timeout: 15000 });
    ok(T + 'odměna čeká → okno v menu', true);
    await W(200); await shot('1');
    const fit = () => ev(() => { const p = document.querySelector('.n8vp').getBoundingClientRect(), t = document.querySelector('.n8vt'); return p.left >= 0 && p.top >= 0 && p.right <= innerWidth + 1 && p.bottom <= innerHeight + 1 && t.scrollWidth <= t.clientWidth + 1 && [...t.querySelectorAll('h3,.n8vq,b,.n8ttl,.n8btn')].every((e) => e.scrollWidth <= e.clientWidth + 1); });
    ok(T + 'okno i texty se vejdou', await fit());
    ok(T + 'text o chybě, ne o Vánocích', await ev(() => /nahlášenou chybu/.test(document.querySelector('.n8vt h3').textContent)));
    await ev(() => (__S.fail = true));
    await page.click('.n8van .n8vb'); await W(150);
    ok(T + 'chyba sítě: hláška, odměna zůstává', await ev(() => /Zkus/.test(document.querySelector('.n8ve').textContent) && !document.querySelector('.n8vb').disabled && __S.q.length === 3));
    await ev(() => (__S.fail = false));
    const b0 = await ev(() => __t.pen().bank);
    await page.click('.n8van .n8vb');
    await page.waitForSelector('.n8van.op'); await W(200); await shot('2-darky');
    ok(T + 'malá: +300 v kontě i v menu, jen dlaždice s dárky', await ev((b) => __t.pen().bank === b + 300 && document.querySelector('#sackN').textContent.replace(/\D/g, '') === String(b + 300) && document.querySelectorAll('.n8vi>div').length === 1 && /300/.test(document.querySelector('.n8vi').textContent), b0));
    ok(T + 'druhý krok se vejde', await fit());
    await page.click('.n8van .n8vb');
    await page.waitForFunction(() => { const w = document.querySelector('.n8van'); return w && !w.classList.contains('op'); }, null, { timeout: 6000 });
    ok(T + 'po zavření přijde další odměna', true);
    await page.click('.n8van .n8vb'); await page.waitForSelector('.n8van.op'); await W(150);
    ok(T + 'střední: +1 000', await ev((b) => __t.pen().bank === b + 1300 && /1.?000/.test(document.querySelector('.n8vi').textContent), b0));
    await page.click('.n8van .n8vb');
    await page.waitForFunction(() => { const w = document.querySelector('.n8van'); return w && !w.classList.contains('op'); }, null, { timeout: 6000 });
    await page.click('.n8van .n8vb'); await page.waitForSelector('.n8van.op'); await W(200); await shot('3-titul');
    ok(T + 'velká: jen dlaždice s titulem, dárky beze změny', await ev((b) => __t.pen().bank === b + 1300 && document.querySelectorAll('.n8vi>div').length === 1 && /Santa's Little Helper/.test(document.querySelector('.n8vi .n8ttl').textContent) && /Nasadit/.test(document.querySelector('.n8vb').textContent), b0));
    ok(T + 'titul se vejde', await fit());
    await page.click('.n8van .n8vb'); await W(400);
    ok(T + 'Nasadit: titul uložený na serveru', await ev(() => __S.ti === 'helper'));
    await W(3000);
    ok(T + 'nic dalšího nevyskočí', await ev(() => !document.querySelector('.n8van')));
    await ev(() => __t.k7do.card()); await W(700); await shot('4-karta');
    ok(T + 'vlastní karta: titul', await ev(() => /Santa's Little Helper/.test(document.querySelector('.k7own .n8ch').textContent)));
    await ctx.close();
  }
  await browser.close();
  ok('bez chyb na stránce', !errs.length, errs.slice(0, 3));
  console.log(L.join('\n'));
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + L.length + ' kontrol');
  process.exit(bad ? 1 : 0);
})();
