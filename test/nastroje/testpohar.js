// K84: pořadí u poháru v hlavním menu hned po načtení (bez klepnutí). node testpohar.js   (OUT=složka → menu.png, menu-844.png)
// Přihlášený hráč proti podvrženému serveru (jako test29): nr_info posílá celkem = místo v žebříčku Celkem.
// 1 po načtení číslo · 2 uloženo v zařízení, celý žebříček se nestahuje · 3 návraty do menu se neptají znovu · 4 po letu nové místo
// 5 bez připojení poslední známé · 6 host čárka · 7 starší server bez „celkem“ → jednou celý žebříček · 8 server bez nr8 → čárka, žádná chyba
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const { open, FILE, klic } = require('./h.js');
const OUT = process.env.OUT || '';
const U = '00000000-0000-0000-0000-0000000000f4';
let bad = 0;
const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };

function mock(o) {
  const sid = o.sid;
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Testík', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const p = 'xm:' + sid + ':';
  if (!localStorage.getItem(p + 'tv')) {
    localStorage.setItem(p + 'tv', '3'); localStorage.setItem(p + 'fl', '5'); localStorage.setItem(p + 'intro', '1'); localStorage.setItem(p + 'tut', '3');
    localStorage.setItem(p + 'sec', '7'); localStorage.setItem(p + 'pas', '2');
  }
  window.__on = localStorage.getItem('__off') !== '1';
  Object.defineProperty(Navigator.prototype, 'onLine', { get: () => window.__on, configurable: true });
  const S = (window.__S = { rank: o.rank, next: o.rank, calls: [], id: 0, d: 500 });
  const pen = () => ({ d: S.d, own: [], gad: [], up: {}, one: {}, col: 0 });
  const F = {
    nr_info: () => Object.assign({ meritko: 'posun', kosm: {}, nej: {} }, o.old ? {} : { celkem: S.rank }),
    nr_pen_stav: () => ({ ok: true, pen: pen() }),
    nr_let_start: () => ({ ok: true, id: ++S.id }),
    nr_let_konec: () => { const z = S.rank; S.rank = S.next; return { ok: true, stav: 'ok', skore: 1000, rekord: 1000, rekord_pred: 500, novy_rekord: true, misto: S.rank, misto_pred: z, hracu: 20, okoli: [], pripsano: 0, odmitnuto: 0, off: false, pen: pen() }; },
    nr_zebricek: () => [{ misto: 9, jmeno: 'Testík', hodnota: 1000, lvl: 1, look: null, ja: true }],
    nr_profil_uloz: () => ({ ok: true }), nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [],
  };
  if (o.nofn) for (const k in F) delete F[k];
  const cl = { rpc: (fn, a) => { S.calls.push(fn); if (!window.__on) return Promise.resolve({ data: null, error: { message: 'Failed to fetch' } }); const f = F[fn]; return new Promise((r) => setTimeout(() => r({ data: f ? f(a || {}) : null, error: f ? null : { message: 'function ' + fn + ' does not exist' } }), 30)); },
    from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
  window.supabase = { createClient: () => cl };
}
async function hrac(o, vp) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const ctx = await browser.newContext({ viewport: vp || { width: 1280, height: 720 } });
  await ctx.route(/^https?:/, (r) => r.abort());
  await klic(ctx);
  await ctx.addInitScript(mock, o);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  await page.goto(FILE);
  await page.waitForTimeout(1200);
  return { browser, page, errs };
}
const cup = (page) => page.evaluate(() => { const e = document.querySelector('#gyPs .gypn2'); return e ? e.textContent : null; });
const calls = (page, f) => page.evaluate((f) => window.__S.calls.filter((x) => x === f).length, f);

(async () => {
  const E = [];
  {
    const o = { sid: 'T-' + U, rank: 7 };
    const { browser, page, errs } = await hrac(o);
    ok('1 po načtení menu je u poháru pořadí bez klepnutí (7.)', (await cup(page)) === '7.', await cup(page));
    ok('2 pořadí uložené v zařízení, celý žebříček se kvůli němu nestahuje', (await page.evaluate((k) => localStorage.getItem(k), 'xm:' + o.sid + ':poh')) === '7' && (await calls(page, 'nr_zebricek')) === 0, await page.evaluate(() => window.__S.calls));
    if (OUT) await page.screenshot({ path: OUT + '/menu.png' });
    const n0 = await calls(page, 'nr_info');
    for (let i = 0; i < 4; i++) { await page.evaluate(() => __t.menu()); await page.waitForTimeout(120); }
    const n1 = await calls(page, 'nr_info');
    ok('3 čtyři návraty do menu: číslo hned, server se znovu neptá', (await cup(page)) === '7.' && n1 === n0 && (await calls(page, 'nr_zebricek')) === 0, { n0, n1 });
    // let, který pořadí změní (7 → 4)
    await page.evaluate(() => { window.__S.next = 4; __t.set('norev', 1); __t.start(); for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); for (let i = 0; i < 60; i++) __t.step(1 / 60); __t.n8die(); });
    await page.waitForTimeout(1500);
    await page.evaluate(() => __t.menu());
    await page.waitForTimeout(200);
    ok('4 po letu, který pořadí změnil, je u poháru nové místo (4.) a je uložené', (await cup(page)) === '4.' && (await page.evaluate((k) => localStorage.getItem(k), 'xm:' + o.sid + ':poh')) === '4', await cup(page));
    // bez připojení: nové načtení stránky
    await page.evaluate(() => localStorage.setItem('__off', '1'));
    await page.reload();
    await page.waitForTimeout(1200);
    ok('5 bez připojení (nové načtení): poslední známé pořadí (4.)', (await cup(page)) === '4.' && (await page.evaluate(() => navigator.onLine)) === false, await cup(page));
    await page.evaluate(() => __t.menu());
    await page.waitForTimeout(200);
    ok('5b bez připojení i po návratu do menu', (await cup(page)) === '4.');
    E.push(...errs);
    await browser.close();
  }
  if (OUT) {
    const { browser, page, errs } = await hrac({ sid: 'T-' + U, rank: 7 }, { width: 844, height: 390 });
    ok('1b úzká obrazovka 844×390: číslo u poháru', (await cup(page)) === '7.', await cup(page));
    await page.screenshot({ path: OUT + '/menu-844.png' });
    E.push(...errs);
    await browser.close();
  }
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 });
    await page.evaluate(() => { __t.sec(7); __t.menu(); });
    await page.waitForTimeout(300);
    ok('6 host: pohár s čárkou, nic uloženého', (await cup(page)) === '–' && (await page.evaluate(() => localStorage.getItem('xm:T-host:poh'))) === null, await cup(page));
    E.push(...errs);
    await browser.close();
  }
  {
    const { browser, page, errs } = await hrac({ sid: 'T-' + U, rank: 7, old: true });
    const c0 = await cup(page), z0 = await calls(page, 'nr_zebricek');
    for (let i = 0; i < 3; i++) { await page.evaluate(() => __t.menu()); await page.waitForTimeout(250); }
    ok('7 starší server (nr_info bez „celkem“): pořadí z celého žebříčku, staženého jen jednou (9.)', (await cup(page)) === '9.' && (await calls(page, 'nr_zebricek')) === 1, { c0, z0, c: await cup(page), z: await calls(page, 'nr_zebricek') });
    E.push(...errs);
    await browser.close();
  }
  {
    const { browser, page, errs } = await hrac({ sid: 'T-' + U, rank: 7, nofn: true });
    await page.evaluate(() => __t.menu());
    await page.waitForTimeout(300);
    ok('8 server bez nr8: čárka, žádná chyba', (await cup(page)) === '–', await cup(page));
    E.push(...errs);
    await browser.close();
  }
  ok('bez chyb na stránce', E.length === 0, E.slice(0, 5));
  console.log(L.join('\n'));
  console.log(bad ? '\nFAIL: ' + bad : '\nVŠE OK (' + L.length + ')');
  process.exit(bad ? 1 : 0);
})();
