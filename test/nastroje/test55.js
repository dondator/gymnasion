// K55: nahrané přírodní zvuky. node test55.js   (ZISK=1 → jen vypíše tabulku zesílení REC pro hra.html)
const fs = require('fs'), path = require('path'), http = require('http');
const { open } = require('./h.js');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const DIR = path.resolve(__dirname, '..');
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else nBad++; console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x).slice(0, 900))); };
const ROLE = ['zap', 'thunder', 'far', 'bird', 'whoosh', 'sled', 'kfly', 'klaugh', 'crash', 'hit'], SYN = { far: ['thunder', 0.3], bird: ['whoosh'], sled: ['pu', 'sled'] };
const MAXS = { zap: 0.4, thunder: 2, far: 2, bird: 0.5, whoosh: 0.6, sled: 1.2, kfly: 1.2, klaugh: 1.2, crash: 0.6, hit: 0.4 };
const dB = (x) => 20 * Math.log10(x);
// špička na výstupu hry: dnešní zvuk (nejtišší a nejhlasitější ze 4 vykreslení, hrom se střídá) a nahrávka
const mer = (page, role, src, g) => page.evaluate(async ([role, src, g, syn]) => {
  const S = window.__fx.SFX, one = async () => {
    const c = new OfflineAudioContext(1, 44100 * 4, 44100), o = S._chain(c), z = c.createConstantSource(); z.offset.value = 1e-6; z.connect(o); z.start();
    if (src) { const q = S.rec.REC[role], q0 = q.slice(); if (g) q[src === 'a' ? 0 : 1] = g; const r = S._rec(c, o, 1.5, role, src); S.rec.REC[role] = q0; if (g) { q[0] = q0[0]; q[1] = q0[1]; } if (!r) return null; } else S._snd[syn[0]](c, o, 1.5, syn[1]);
    return (await c.startRendering()).getChannelData(0).slice(66150).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  };
  const L = []; for (let i = 0; i < (src ? 1 : 4); i++) L.push(await one()); return [Math.min(...L), Math.max(...L)];
}, [role, src, g, SYN[role] || [role]]);
// výběr majitele 24. 12. (RSEL ve hře)
const VYB = { zap: 'b', thunder: 'b', far: 'b', bird: 'a', whoosh: 'b', sled: 'b', kfly: 'b', klaugh: 'b', crash: 'a', hit: 'b' }, SOUB = Object.entries(VYB).map(([k, v]) => k + '-' + v).sort().join();
const tl = { width: 844, height: 390 };
(async () => {
  let { browser, page, errs } = await open({ width: 1280, height: 720 }, {});
  const load = (p) => p.evaluate(async () => { const R = window.__fx.SFX.rec; R.pre(true); for (let i = 0; i < 100 && (Object.keys(R.buf).length < 20 || Object.values(R.buf).includes('ceka')); i++) await new Promise((r) => setTimeout(r, 50)); return Object.fromEntries(Object.entries(R.buf).map(([k, b]) => [k, b.duration || b])); });
  { const v = await page.evaluate(() => { const R = window.__fx.SFX.rec; return [Object.assign({}, R.sel), Object.keys(R.buf).sort().join()]; }); ok('výchozí stav: výběr majitele, načítá se jen 10 vybraných souborů', JSON.stringify(v[0]) === JSON.stringify(VYB) && v[1] === SOUB, v); }
  const D = await load(page);
  if (process.env.ZISK) {
    for (const r of ROLE) { const s = await mer(page, r), o = []; for (const v of ['a', 'b']) { let g = 0.1; for (let i = 0; i < 4; i++) g *= s[0] / (await mer(page, r, v, g))[0]; o.push(+g.toPrecision(3)); } console.log(`        ${r}: [${o.join(', ')}],`); }
    await browser.close(); return;
  }
  ok('všech 20 nahrávek se načte a mají délku podle role', ROLE.every((r) => ['a', 'b'].every((v) => D[r + '-' + v] > 0.2 && D[r + '-' + v] <= MAXS[r] + 0.06)), D);
  const kb = (re) => fs.readdirSync(DIR + '/zvuky').filter((f) => re.test(f)).reduce((q, f) => q + fs.statSync(DIR + '/zvuky/' + f).size, 0) / 1024;
  ok('efekty dohromady do 300 kB, smyčky prostředí do 250 kB', kb(/-[ab]\.mp3$/) < 300 && kb(/^amb-/) < 250, [kb(/-[ab]\.mp3$/), kb(/^amb-/)]);
  const T = {};
  for (const r of ROLE) { const s = await mer(page, r); T[r] = [s[0], ...(await Promise.all(['a', 'b'].map((v) => mer(page, r, v)))).map((x) => x[0])].map((x) => +dB(x).toFixed(1)); ok(`${r}: nahrávka nejvýš o 1 dB nad dnešním zvukem a nejvýš o 1,5 dB pod ním`, [1, 2].every((i) => T[r][i] - T[r][0] <= 1 && T[r][i] - T[r][0] >= -1.5), T[r]); }
  console.log('     špičky dBFS [dnešní, A, B]: ' + JSON.stringify(T));
  // ve hře: co opravdu hraje (počítá se start zdroje se souborem) a omezení četnosti
  await page.mouse.click(5, 5); await page.waitForTimeout(300);
  const g = await page.evaluate(async () => {
    const S = window.__fx.SFX, R = S.rec, syn = [], re = [], W = (t) => new Promise((r) => setTimeout(r, t)), name = (b) => Object.keys(R.buf).find((k) => R.buf[k] === b);
    for (const n in S._snd) { const f = S._snd[n]; S._snd[n] = (...a) => { syn.push(n); return f(...a); }; }
    const s0 = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { const n = name(this.buffer); if (n) re.push(n); return s0.apply(this, a); };
    const run = async (L) => { syn.length = re.length = 0; for (const a of L) { S.play(...a); await W(20); } return [syn.join(), re.join()]; };
    const L = [['zap'], ['thunder'], ['pu', 'mag'], ['whoosh', 0.5, null, 'bird'], ['crash'], ['gift', 0]], o = {};
    o.maj = await run(L); await W(1700); for (const k in R.REC) R.set(k, '');
    o.def = await run(L); await W(1700);
    for (const r of ['zap', 'thunder', 'bird', 'crash']) R.set(r, 'b'); o.b = await run(L); await W(1700);
    o.far = await run([['thunder', 0.3]]); await W(1700);
    R.set('far', 'a'); o.far2 = await run([['thunder', 0.3]]); await W(1700);
    syn.length = re.length = 0; const t0 = performance.now(); while (performance.now() - t0 < 1000) { S.play('thunder'); S.play('zap'); await W(5); } o.gap = [syn.length, re.filter((x) => x === 'thunder-b').length, re.filter((x) => x === 'zap-b').length];
    // záloha: zvolená nahrávka, ale soubor chybí
    await W(1700); for (const k in R.buf) R.buf[k] = 'chyba'; o.zal = await run(L);
    return o;
  });
  ok('výchozí: výběr majitele hraje z nahrávek', g.maj.join('|') === 'pu,gift|zap-b,thunder-b,bird-a,crash-a', g.maj);
  ok('volba „Dnešní“: hrají jen tónové zvuky', g.def.join('|') === 'zap,thunder,pu,whoosh,crash,gift|', g.def);
  ok('po výběru hraje nahrávka jen u vybraných, tónové zůstávají', g.b.join('|') === 'pu,gift|zap-b,thunder-b,bird-b,crash-b', g.b);
  ok('hrom z dálky se vybírá zvlášť', g.far.join('|') === 'thunder|' && g.far2.join('|') === '|far-a', [g.far, g.far2]);
  ok('omezení četnosti platí i pro nahrávky (hrom 1× za 1,5 s, úder nejvýš 3× za s)', g.gap[0] === 0 && g.gap[1] === 1 && g.gap[2] >= 2 && g.gap[2] <= 3, g.gap);
  ok('nenačtený soubor: hraje dnešní zvuk', g.zal.join('|') === 'zap,thunder,pu,whoosh,crash,gift|', g.zal);
  // zvuky prostředí: výchozí vypnuto; po zapnutí správná smyčka podle místa, v menu nic
  const am = await page.evaluate(async () => {
    const S = window.__fx.SFX, T = window.__t, W = (t) => new Promise((r) => setTimeout(r, t)), o = [], P = async (w) => { for (let i = 0; i < 600 && S.amb.info().k !== w; i++) await W(50); await W(1300); const q = S.amb.info(); o.push([q.k, +q.g.toFixed(3)]); };
    window.__god = true; T.set('yPick', false); T.sec(3); T.start(); await W(1200); o.push([S.amb.info().k, S.amb.on()]);
    S.amb.set(true); await P('mesto'); T.pause(true); await W(1500); o.push([S.amb.info().k, +S.amb.info().g.toFixed(3)]); T.pause(false);
    T.pause(true); await W(100); document.querySelector('#pzM').click(); await P(''); T.set('yr', 4); T.set('yPick', true); T.start(); await P('boure'); S.amb.set(false); await W(1500); o.push([S.amb.info().k, 0]); T.pause(true); await W(100); document.querySelector('#pzM').click(); await P(''); T.set('yr', 1); T.set('yPick', false); T.sec(3); T.start(); await W(1500); o.push([S.amb.info().k, 0]); return [o, T.g().pas];
  });
  ok('prostředí: výchozí nic; město → smyčka města, pauza tišeji, menu nic, rok 4 → bouře i s vypnutým přepínačem, jinde vypnuto', am[0].map((x) => x[0]).join() === ',mesto,mesto,,boure,boure,,' && am[0][0][1] === false && am[0][1][1] > 0.12 && am[0][1][1] <= 0.175 && am[0][2][1] < 0.09, am);
  ok('bez chyb na stránce', !errs.length, errs);
  await browser.close();

  // přes http: volba přežije nové načtení, předem se načte jen ona a service worker ji drží i bez připojení; bez složky zvuky/ záloha
  const req = []; let off = 0;
  const srv = http.createServer((q, r) => {
    const u = q.url.split('?')[0]; if (/zvuky/.test(u)) req.push(u);
    const f = path.join(DIR, path.normalize(u));
    if (!f.startsWith(DIR) || (off && /zvuky/.test(u)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let b = fs.readFileSync(f); if (/hra\.html$/.test(f)) b = Buffer.from(b.toString('utf8').replace(/location\.protocol === "file:"/g, 'true'));
    r.writeHead(200, { 'Content-Type': /html$/.test(f) ? 'text/html; charset=utf-8' : /js$/.test(f) ? 'text/javascript' : /mp3$/.test(f) ? 'audio/mpeg' : 'application/octet-stream' }); r.end(b);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const O = 'http://127.0.0.1:' + srv.address().port;
  browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: tl });
  await ctx.route((u) => u.origin !== O && /^http/.test(u.protocol), (r) => r.abort());
  await ctx.addInitScript(() => { sessionStorage.setItem('gy-user-test', JSON.stringify({ sid: 'T-host', name: 'Host', cls: 'Web', teach: false, web: true, test: !sessionStorage.getItem('ostre'), t: new Date().toISOString() })); if (!localStorage.getItem('xm:T-host:fl')) for (const [k, v] of [['tv', 3], ['fl', 5], ['intro', 1], ['tut', 3]]) localStorage.setItem('xm:T-host:' + k, JSON.stringify(v)); const res = { data: null, error: null }, mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'then' ? (f) => Promise.resolve(res).then(f) : k === 'catch' || k === 'finally' ? () => Promise.resolve(res) : mk()), apply: () => mk() }); window.supabase = { createClient: () => mk() }; });
  page = await ctx.newPage(); const st = () => page.evaluate(() => { const R = window.__fx.SFX.rec; return [Object.assign({}, R.sel), Object.fromEntries(Object.entries(R.buf).map(([k, b]) => [k, typeof b === 'string' ? b : 'ok']))]; });
  await page.goto(O + '/hra.html'); await page.waitForTimeout(1500);
  ok('http: stahuje se jen 10 vybraných souborů, nepoužité ne', [...new Set(req)].map((u) => u.replace(/.*\/|\.mp3/g, '')).sort().join() === SOUB, req);
  await page.evaluate(() => window.__fx.SFX.rec.set('zap', 'a')); await page.waitForTimeout(300); await page.reload(); await page.waitForTimeout(1500);
  ok('http: volba přežije načtení a předem se načte jen vybraný soubor', (await st().then((q) => q[0].zap === 'a' && q[0].hit === 'b' && q[1]['zap-a'] === 'ok' && !q[1]['zap-b'] && Object.keys(q[1]).length === 10)) && new Set(req).size === 11, [await st(), req]);
  await page.reload(); await page.waitForTimeout(1200); await ctx.setOffline(true);
  await page.reload().catch(() => {}); await page.waitForTimeout(1500);
  ok('bez připojení: nahrávka z mezipaměti service workeru', await st().then((q) => Object.keys(q[1]).length === 10 && Object.values(q[1]).every((x) => x === 'ok')).catch(() => false), await st().catch((e) => String(e)));
  await ctx.setOffline(false); off = 1; await page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); }); await page.reload(); await page.waitForTimeout(1500);
  ok('chybějící soubor (404): stav „chyba“', (await st())[1]['zap-a'] === 'chyba', await st());
  await page.mouse.click(5, 5); await page.waitForTimeout(400);
  ok('chybějící soubor: play() zavolá dnešní zvuk', await page.evaluate(() => { const S = window.__fx.SFX; let n = 0; const f = S._snd.zap; S._snd.zap = (...a) => (n++, f(...a)); S.play('zap'); return n === 1; }));
  await page.evaluate(() => sessionStorage.setItem('ostre', '1')); await page.reload(); await page.waitForTimeout(1000);
  ok('mimo zkušební verzi se uložená volba nečte, platí výběr majitele', JSON.stringify((await st())[0]) === JSON.stringify(VYB), await st());
  await browser.close(); srv.close();
  console.log(nBad ? 'SELHALO ' + nBad + ' (OK ' + nOk + ')' : nOk + ' OK'); process.exit(nBad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
