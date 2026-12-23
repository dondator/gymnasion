// společný základ: otevře test/hra.html ze souboru, bez sítě, s podvrženým Supabase
// opts (K35): now "2026-12-20T10:00" = hodiny stránky začínají tady a běží dál (kontroly pak nezávisí na dnešku),
//   sid = jiný hráč než host, q = "?mer=1", once = uložená data nastavit jen při prvním otevření (ne po každém načtení),
//   rpc = místo Supabase počítadlo: window.__rpc = jména funkcí, které hra na serveru volala
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
// OSTRA=1 = sady běží proti vyrobené ostré verzi v kořeni repozitáře (vydani.js), OSTRA=složka = jinde
const path = require('path'), OSTRA = process.env.OSTRA || '';
const DIR = OSTRA ? (OSTRA === '1' ? path.resolve(__dirname, '..', '..') : path.resolve(OSTRA)) : path.resolve(__dirname, '..');
const FILE = 'file://' + (process.env.HRA || path.join(DIR, 'hra.html')), INDEX = 'file://' + path.join(DIR, 'index.html');
// ostrá hra čte přihlášení z jiného klíče: co sada zapíše do gy-user-test, zapíše se i tam
const klic = (ctx) => OSTRA ? ctx.addInitScript(() => {
  const s0 = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { s0.call(this, k, v); if (this === window.sessionStorage && k === 'gy-user-test') s0.call(this, 'gy-user-vr', v); };
}) : Promise.resolve();
async function open(vp, opts = {}) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: opts.dsf || 1, hasTouch: !!opts.touch, isMobile: !!opts.touch });
  await ctx.route(/^https?:/, (r) => r.abort());
  await klic(ctx);
  await ctx.addInitScript((o) => {
    if (o.now) { const D0 = Date, d = new D0(o.now).getTime() - D0.now(); window.Date = class extends D0 { constructor(...a) { if (a.length) super(...a); else super(D0.now() + d); } static now() { return D0.now() + d; } }; }
    if (!o.once || !localStorage.getItem('__once')) {
    if (o.once) localStorage.setItem('__once', '1');
    const H = 'xm:' + (o.sid || 'T-host');
    sessionStorage.setItem('gy-user-test', JSON.stringify({ sid: o.sid || 'T-host', name: o.name || 'Host', cls: 'Web', teach: false, web: o.web !== false, test: true, t: new Date().toISOString() }));
    localStorage.setItem(H + ':tv', '3'); if (!o.first) localStorage.setItem(H + ':fl', '1'); if (o.ls) for (const k in o.ls) localStorage.setItem(k, JSON.stringify(o.ls[k]));
    }
    const res = { data: null, error: null };
    const mk = () => new Proxy(function () {}, {
      get: (t, k) => (k === 'then' ? (f) => Promise.resolve(res).then(f) : k === 'catch' || k === 'finally' ? () => Promise.resolve(res) : mk()),
      apply: () => mk(),
    });
    window.supabase = { createClient: () => mk() };
    if (o.rpc) { window.__rpc = []; window.sb = window.supabase = { createClient: () => window.sb, rpc: (f) => { window.__rpc.push(f); return Promise.resolve({ data: null, error: { message: 'offline' } }); } }; }
    // kontrola: záporný poloměr v arc/ellipse = chyba na stránce i se zásobníkem (kde vznikl)
    for (const P of [CanvasRenderingContext2D.prototype, typeof OffscreenCanvasRenderingContext2D !== 'undefined' ? OffscreenCanvasRenderingContext2D.prototype : null]) {
      if (!P) continue;
      const a0 = P.arc, e0 = P.ellipse;
      P.arc = function (x, y, r, ...q) { if (r < 0) console.error('arc: záporný poloměr ' + r + ' ' + (new Error().stack || '').split('\n').slice(2, 6).join(' | ')); return a0.call(this, x, y, r, ...q); };
      P.ellipse = function (x, y, rx, ry, ...q) { if (rx < 0 || ry < 0) console.error('ellipse: záporný poloměr ' + rx + ',' + ry + ' ' + (new Error().stack || '').split('\n').slice(2, 6).join(' | ')); return e0.call(this, x, y, rx, ry, ...q); };
    }
  }, opts);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  await page.goto(FILE + (opts.q || ''));
  await page.waitForTimeout(opts.wait || 900);
  return { browser, page, errs };
}
module.exports = { open, FILE, INDEX, DIR, OSTRA, klic };
