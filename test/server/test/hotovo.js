// Snímky hotových oken serveru proti místní databázi s ukázkovými daty (ukazka.sql).
// PGHOST=/tmp/pg8 PGPORT=5455 PGDATABASE=nr8_test node test/server/test/hotovo.js [složka]
const { execFileSync } = require('child_process');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const path = require('path'), fs = require('fs');
const DB = process.env.PGDATABASE || 'nr8_test', OUT = process.argv[2] || '/tmp/n8hotovo';
fs.mkdirSync(OUT, { recursive: true });
const lit = (v) => (v === null || v === undefined ? 'null' : typeof v === 'number' ? String(v) : typeof v === 'object' ? "'" + JSON.stringify(v).replace(/'/g, "''") + "'::jsonb" : "'" + String(v).replace(/'/g, "''") + "'");
const q1 = (sql) => execFileSync('psql', ['-U', 'postgres', '-d', DB, '-At', '-c', sql], { encoding: 'utf8' }).trim();
function rpc(U, fn, args) {
  const set = q1(`select proretset from pg_proc where proname = '${fn}' limit 1`) === 't';
  const call = `public.${fn}(${Object.entries(args || {}).map(([k, v]) => `${k} => ${lit(v)}`).join(', ')})`;
  const q = set ? `select coalesce(jsonb_agg(x), '[]') from ${call} x` : `select to_jsonb(${call})`;
  try {
    const out = execFileSync('psql', ['-U', 'postgres', '-d', DB, '-At', '-v', 'ON_ERROR_STOP=1', '-c', `select set_config('request.jwt.claim.sub', '${U}', false); set role authenticated; ${q}`], { encoding: 'utf8' }).trim().split('\n');
    return { data: JSON.parse(out[out.length - 1] || 'null'), error: null };
  } catch (e) { return { data: null, error: { message: String(e.stderr || e.message).slice(0, 300) } }; }
}
const uid = (i) => '00000000-0000-0000-0000-0000000000' + String(i).padStart(2, '0');
async function session(browser, i, name, vp, ro) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: !!ro, isMobile: !!ro });
  await ctx.route(/^https?:/, (r) => r.abort());
  await ctx.exposeFunction('__rpc', (fn, a) => rpc(uid(i), fn, a));
  await ctx.addInitScript(([sid, nm, look]) => {
    sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: nm, cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
    localStorage.setItem('xm:' + sid + ':tv', '3'); localStorage.setItem('xm:' + sid + ':fl', '1'); localStorage.setItem('xm-santa-rotno', '1');
    localStorage.setItem('xm:' + sid + ':look', look);
    const cl = { rpc: (fn, a) => window.__rpc(fn, a), from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
    window.supabase = { createClient: () => cl };
  }, ['T-' + uid(i), name, '{"c":"santa","cv":"red","p":"rk","pv":"grey"}']);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('file://' + path.resolve(__dirname, '../../hra.html'));
  await page.waitForTimeout(1600);
  return { ctx, page, errs };
}
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') });
const clean = (p) => p.evaluate(() => document.querySelectorAll('.n8ov,.k7w').forEach((e) => e.remove()));
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const sizes = [['1280', { width: 1280, height: 720 }], ['844', { width: 844, height: 390 }, 1], ['390', { width: 390, height: 844 }, 1]];
  let allErr = [];
  for (const [sz, vp, ro] of sizes) {
    // Dodo (14.): žebříček Týden, minulý týden, výsledky B, karta Báry, statistiky, vlastní karta
    const { ctx, page, errs } = await session(browser, 14, 'Dodo', vp, ro);
    await page.evaluate(() => __t.n8u.openBoard('week')); await page.waitForTimeout(1200); await shot(page, 'zebricek-tyden-' + sz);
    if (sz === '1280') {
      await page.evaluate(() => __t.n8u.openBoard('day')); await page.waitForTimeout(1000); await shot(page, 'zebricek-dnes-' + sz);
      await page.evaluate(() => __t.n8u.openBoard('all')); await page.waitForTimeout(1000); await shot(page, 'zebricek-celkem-' + sz);
    }
    await page.evaluate(() => __t.n8u.openBoard('week')); await page.waitForTimeout(900);
    await page.click('.n8prev'); await page.waitForTimeout(1200); await shot(page, 'minuly-tyden-' + sz);
    await clean(page);
    await page.evaluate(() => { __t.n8().odmT = 0; __t.n8do.menu(); }); await page.waitForTimeout(1500); await shot(page, 'vysledky-B-14-misto-' + sz);
    await clean(page);
    await page.evaluate(() => __t.n8do.card('Bára')); await page.waitForTimeout(1200); await shot(page, 'karta-hrace-' + sz);
    if (sz === '1280') {
      const more = await page.$('.n8more'); if (more) { await more.click(); await page.waitForTimeout(400); await shot(page, 'karta-hrace-rozbaleno-' + sz); }
      await clean(page);
      await page.evaluate(() => __t.n8do.card('Kuba')); await page.waitForTimeout(1200); await shot(page, 'karta-hrace-2-misto-' + sz);
      await clean(page);
      await page.evaluate(() => __t.k12do.stat()); await page.waitForTimeout(1000); await shot(page, 'statistiky-' + sz);
      await clean(page);
      await page.evaluate(() => __t.k7do.card()); await page.waitForTimeout(1000); await shot(page, 'vlastni-karta-' + sz);
      await page.click('.k7slot[data-k=frame]'); await page.waitForTimeout(800); await shot(page, 'vyber-ramecku-' + sz);
    }
    allErr = allErr.concat(errs);
    await ctx.close();
    // Týna (3.): výsledky A
    const T = await session(browser, 3, 'Týna', vp, ro);
    await T.page.evaluate(() => { __t.n8().odmT = 0; __t.n8do.menu(); }); await T.page.waitForTimeout(1500); await shot(T.page, 'vysledky-A-3-misto-' + sz);
    allErr = allErr.concat(T.errs);
    await T.ctx.close();
  }
  await browser.close();
  console.log('hotovo', OUT, 'chyby:', JSON.stringify(allErr));
})();
