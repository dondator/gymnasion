// K38: které zvuky za letu opravdu zazní. Pustí bota (bot.js) s hodinami simulace a zapíše každé přehrání.
//   node zvuk38.js '{"n":10,"sec":3,"lvl":"good","pu":1}' vystup.json   (HRA=cesta = jiná verze hry; stejné semínko = stejné lety)
// výstup: { s: nalétané vteřiny, ev: [[let, čas letu, jméno, parametr, síla a výška dárku]], b: [[let, čas, svislá vzdálenost střely při míjení]], g: [[let, čas]] sebrané dárky }
const fs = require('fs'), path = require('path');
let s = fs.readFileSync(path.join(__dirname, 'bot.js'), 'utf8');
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('bot.js se změnil: ' + a); s = s.replace(a, () => b); };
rep("require('./h.js')", "require(" + JSON.stringify(path.join(__dirname, 'h.js')) + ")");
rep("  const out = await page.evaluate((cfg) => {", `  await page.mouse.click(5, 5); await page.waitForTimeout(300);
  await page.evaluate((sd) => {
    const S = window.__fx.SFX, T = window.__t, W = (window.__z = { s: 0, ev: [], b: [], g: [] }), P = performance, now0 = P.now.bind(P), M = Math;
    const lcg = (a) => () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
    const rG = lcg(sd), rS = lcg(99); let on = false, ms = 1e6, f = -1, tf = 0;
    S.setMusic(false); const mr = M.random; // náhoda zvuků zvlášť, aby neposouvala náhodu hry
    P.now = () => (on ? ms : now0());
    for (const n in S._snd) { const g = S._snd[n]; S._snd[n] = (c, d, t, a, o) => { if (on) W.ev.push([f, +tf.toFixed(3), n, a == null ? null : a, o || null]); else g(c, d, t, a, o); }; }
    const own = (g) => (...a) => { const r = M.random; if (on) M.random = rS; try { return g(...a); } finally { M.random = r; } };
    const j = S.juice; S.juice = own((k, c) => { if (on && k === 'gift') W.g.push([f, +tf.toFixed(3)]); return j(k, c); }); S.frame = own(S.frame);
    const st = T.start; T.start = () => { on = true; M.random = rG; f++; tf = 0; ms += 5000; const D = Date.now; Date.now = () => 1766500000000 + sd + f * 7919; try { return st(); } finally { Date.now = D; } }; // semínko letu bere hra z Date.now()
    const sp = T.step, px = new WeakMap();
    T.step = (dt) => { sp(dt); ms += dt * 1000; tf += dt; W.s += dt; S.frame(); const G = T.g(); for (const b of G.balls) if (b.fired && b.x < G.PX && !px.has(b)) { px.set(b, 1); W.b.push([f, +tf.toFixed(2), Math.round(Math.abs(b.y - G.y))]); } };
    window.__zend = () => { on = false; M.random = mr; return W; };
  }, cfg.seed || 12345);
  const out = await page.evaluate((cfg) => {`);
rep("  await browser.close();\n", "  fs38.writeFileSync(" + JSON.stringify(path.resolve(process.argv[3] || 'zvuk38.json')) + ", JSON.stringify(await page.evaluate(() => window.__zend())));\n  await browser.close();\n");
new Function('require', 'process', 'fs38', s)(require, process, fs);
