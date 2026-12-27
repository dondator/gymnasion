// Data: ukazka-prehled.sql (vymyšlená).
// Snímek stránky pro učitele proti místní databázi (učitel = …ff): PGHOST=… PGPORT=… node ucitelshot.js [složka]
const { execFileSync } = require('child_process');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const path = require('path'), DB = process.env.PGDATABASE || 'nr8_test', OUT = process.argv[2] || '/tmp';
const U = '00000000-0000-0000-0000-0000000000ff';
const lit = (v) => (v === null || v === undefined ? 'null' : typeof v === 'number' || typeof v === 'boolean' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'");
function rpc(fn, args) {
  const set = execFileSync('psql', ['-U', 'postgres', '-d', DB, '-At', '-c', `select proretset from pg_proc where proname='${fn}' limit 1`], { encoding: 'utf8' }).trim() === 't';
  const call = `public.${fn}(${Object.entries(args || {}).map(([k, v]) => `${k} => ${lit(v)}`).join(', ')})`;
  const q = set ? `select coalesce(jsonb_agg(x), '[]') from ${call} x` : `select to_jsonb(${call})`;
  try { const o = execFileSync('psql', ['-U', 'postgres', '-d', DB, '-At', '-v', 'ON_ERROR_STOP=1', '-c', `select set_config('request.jwt.claim.sub','${U}',false); set role authenticated; ${q}`], { encoding: 'utf8' }).trim().split('\n'); return { data: JSON.parse(o[o.length - 1]), error: null }; }
  catch (e) { return { data: null, error: { message: String(e.stderr).slice(0, 200) } }; }
}
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  for (const [w, h] of [[1280, 900], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route(/^https?:/, (r) => r.abort());
    await ctx.exposeFunction('__rpc', rpc);
    await ctx.addInitScript(() => { const cl = { rpc: (f, a) => window.__rpc(f, a), auth: { getSession: () => Promise.resolve({ data: { session: {} } }), signOut: () => Promise.resolve({}) } }; window.supabase = { createClient: () => cl }; });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    p.on('dialog', (d) => d.dismiss());
    await p.goto('file://' + path.resolve(__dirname, '../../ucitel.html')); await p.waitForTimeout(3500);
    const sn = async (n) => { await p.waitForTimeout(250); console.log(w, n, 'přetéká', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.screenshot({ path: `${OUT}/ucitel-${w}-${n}.png`, fullPage: true }); };
    for (const t of ['prehled', 'hraci', 'obtiznost', 'obchod', 'zpravy', 'sprava']) { await p.click(`[data-k=tab][data-v=${t}]`); await sn(t); }
    await p.click('[data-k=tab][data-v=hraci]'); await p.click('tr[data-h] >> nth=18'); await p.waitForTimeout(1200); await sn('hrac');
    await p.click('[data-k=tab][data-v=prehled]'); await p.click('[data-k=kdo][data-v=host]'); await sn('host');
    console.log(w, 'chyby', errs); await ctx.close();
  }
  await b.close();
})();
