// společný základ: otevře test/hra.html ze souboru, bez sítě, s podvrženým Supabase
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const FILE = 'file://' + (process.env.HRA || require('path').resolve(__dirname, '..', 'hra.html'));
async function open(vp, opts = {}) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: !!opts.touch, isMobile: !!opts.touch });
  await ctx.route(/^https?:/, (r) => r.abort());
  await ctx.addInitScript((o) => {
    sessionStorage.setItem('gy-user-test', JSON.stringify({ sid: 'T-host', name: o.name || 'Host', cls: 'Web', teach: false, web: o.web !== false, test: true, t: new Date().toISOString() }));
    localStorage.setItem('xm:T-host:tv', '3'); if (!o.first) localStorage.setItem('xm:T-host:fl', '1'); if (o.ls) for (const k in o.ls) localStorage.setItem(k, JSON.stringify(o.ls[k]));
    const res = { data: null, error: null };
    const mk = () => new Proxy(function () {}, {
      get: (t, k) => (k === 'then' ? (f) => Promise.resolve(res).then(f) : k === 'catch' || k === 'finally' ? () => Promise.resolve(res) : mk()),
      apply: () => mk(),
    });
    window.supabase = { createClient: () => mk() };
  }, opts);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  await page.goto(FILE);
  await page.waitForTimeout(opts.wait || 900);
  return { browser, page, errs };
}
module.exports = { open };
