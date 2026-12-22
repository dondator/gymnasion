// Data: ukazka.sql, pak ukazka-ohlas.sql.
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
    await p.goto('file://' + path.resolve(__dirname, '../../ucitel.html')); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${OUT}/ucitel-${w}.png`, fullPage: true }); 
    // K34: nová část zblízka (roky 2+, Rudý měsíc, trychtýř, zprávy)
    if (w === 1280) {
      await p.click('#chT button:nth-child(3)'); await p.waitForTimeout(100); await p.screenshot({ path: `${OUT}/ucitel-rm.png`, clip: { x: 0, y: 100, width: 1280, height: 420 }, fullPage: true });
      await p.click('#chT button:nth-child(2)'); await p.waitForTimeout(100);
      const y = await p.evaluate(() => [document.getElementById('ch').closest('.bx').getBoundingClientRect().top + scrollY - 14, document.getElementById('bO1').getBoundingClientRect().bottom + scrollY + 14]);
      await p.screenshot({ path: `${OUT}/ucitel-k34.png`, clip: { x: 0, y: y[0], width: 1280, height: y[1] - y[0] }, fullPage: true });
    }
    console.log(w, 'chyby', errs); await ctx.close();
  }
  await b.close();
})();
