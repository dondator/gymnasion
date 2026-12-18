// Snímky přihlášení (test/index.html) ve všech stavech, s podvrženým Supabase: node prihlaseni.js [složka]
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const path = require('path'), OUT = process.argv[2] || '/tmp/prihlaseni';
require('fs').mkdirSync(OUT, { recursive: true });
const FILE = 'file://' + path.resolve(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const errs = [];
  async function run(name, vp, mode, act) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: vp.width < 900, isMobile: vp.width < 900 });
    await ctx.route(/^https?:/, (r) => r.abort());
    await ctx.addInitScript((m) => {
      const sess = m === 'in' ? { session: { user: { id: 'u1' } } } : {};
      const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve({ data: m === 'in' ? { id: 'u1', display_name: 'Dodo', blocked: false } : null, error: null }) };
      const cl = {
        auth: {
          getSession: () => (m === 'load' ? new Promise(() => {}) : Promise.resolve({ data: sess })),
          signInWithPassword: () => Promise.resolve({ error: { message: 'Invalid login credentials' } }),
          signUp: () => Promise.resolve({ data: {}, error: null }), signOut: () => Promise.resolve({}),
        },
        from: () => q, rpc: () => Promise.resolve({ data: null, error: null }),
      };
      window.supabase = { createClient: () => cl };
    }, mode);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(name + ': ' + e));
    await p.goto(FILE);
    await p.waitForTimeout(500);
    if (act) await act(p);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, name + '.png') });
    await ctx.close();
  }
  const L = { width: 1280, height: 720 }, T = { width: 844, height: 390 }, P = { width: 390, height: 844 };
  const fill = async (p, n, pw) => { await p.fill('#nick', n); await p.fill('#pin', pw); };
  for (const [s, vp] of [['1280', L], ['844', T], ['390', P]]) {
    await run('prihlaseni-' + s, vp, 'form', (p) => fill(p, 'Dodo', '123456'));
    await run('prihlaseni-chyba-' + s, vp, 'form', async (p) => { await fill(p, 'D', '123456'); await p.evaluate(() => document.getElementById('f').requestSubmit()); });
    await run('prihlaseni-novy-hrac-' + s, vp, 'form', async (p) => { await fill(p, 'Dodo', '123456'); await p.evaluate(() => document.getElementById('f').requestSubmit()); await p.waitForTimeout(200); await p.fill('#pin2', '123'); });
    await run('prihlaseni-prihlasen-' + s, vp, 'in');
    await run('prihlaseni-nacitani-' + s, vp, 'load');
  }
  await b.close();
  console.log('hotovo', OUT, 'chyby:', JSON.stringify(errs));
})();
