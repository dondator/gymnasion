// K83: hra bez připojení. node offline.test.js   (UKAZ=1 vypíše i stav mezipaměti a požadavky; OUT=složka → snímky)
// Vyrobí ostrou verzi do dočasné složky (vydani.js --do=…), pustí nad ní místní http server pod /gymnasion/ jako na GitHub Pages
// (umí Range a odpověď 206 jako Pages) a projde: první návštěva s připojením → odpojení → hra, let, hudba, obrázky, přihlášení.
// „Bez připojení“ = server zahazuje spojení, cizí adresy se ruší a prohlížeč hlásí navigator.onLine === false.
// Cizí adresy jsou podvržené: knihovna Supabase (malý podvrh se správným otiskem integrity), písmo Baloo 2 (popis + soubor písma
// ze systému). KNIHOVNA=soubor → místo podvrhu skutečná knihovna supabase-js (dist/umd/supabase.js z balíčku npm); ověří, že
// přihlášení uložené v zařízení přežije start bez připojení i se skutečnou knihovnou. Skutečný server se nevolá nikdy.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const T = path.resolve(__dirname, '..'), OUT = process.env.OUT || '', UKAZ = !!process.env.UKAZ, SKUT = process.env.KNIHOVNA || '';
const KOR = fs.mkdtempSync(path.join(os.tmpdir(), 'offline-'));
let n = 0, bad = 0;
const ok = (t, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x).slice(0, 1500))); c ? n++ : bad++; };
const KLIENT = `(() => { // podvržená knihovna Supabase: stav v localStorage; bez připojení odpovídá chybou sítě jako skutečná
  const g = (k, d) => JSON.parse(localStorage.getItem('__' + k) || JSON.stringify(d)), s = (k, v) => localStorage.setItem('__' + k, JSON.stringify(v));
  const off = () => navigator.onLine === false, sit = { message: 'TypeError: Failed to fetch' };
  const prof = () => ({ id: 'u1', display_name: 'Dodo', blocked: false });
  const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve(off() ? { data: null, error: sit } : { data: g('ses', 0) ? prof() : null, error: null }) };
  const F = { nr_info: () => ({ meritko: 'rm', ohlasy: true, kosm: {}, nej: {}, spusteno: true }), nr_let_start: () => ({ ok: true, id: 1 }), nr_rm_start: () => ({ ok: true, id: 1 }),
    nr_pen_stav: () => ({ ok: true, pen: { d: 0, own: [], gad: [], up: {}, one: {}, col: 0 } }), nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [], nr_zebricek: () => [], nr_ucet_je: () => true, nr_zdroj: () => true };
  const cl = { auth: { getSession: () => Promise.resolve({ data: g('ses', 0) ? { session: { user: { id: 'u1' } } } : {} }),
      signInWithPassword: () => { s('ses', 1); localStorage.setItem('gy-auth', '{}'); return Promise.resolve({ error: null }); }, signOut: () => { s('ses', 0); localStorage.removeItem('gy-auth'); return Promise.resolve({}); } },
    from: () => q, rpc: (f, a) => Promise.resolve(off() ? { data: null, error: sit } : { data: F[f] ? F[f](a) : null, error: F[f] ? null : { message: 'neznám' } }) };
  window.supabase = { createClient: () => cl };
})();`;
const LIB = SKUT ? fs.readFileSync(SKUT) : Buffer.from(KLIENT), SRI = 'sha384-' + crypto.createHash('sha384').update(LIB).digest('base64');
// soubor písma: cokoli ze systému (jde jen o to, že se soubor uloží a bez připojení načte); bez něj se kontrola písma přeskočí
const FONT = (() => { const L = []; (function r(d, h) { if (h > 5 || L.length) return; let S = []; try { S = fs.readdirSync(d, { withFileTypes: true }); } catch (e) {} for (const f of S) { if (L.length) return; f.isDirectory() ? r(path.join(d, f.name), h + 1) : /\.(ttf|otf|woff2?)$/i.test(f.name) && L.push(path.join(d, f.name)); } })('/usr/share/fonts', 0); return L[0] ? fs.readFileSync(L[0]) : null; })();
const CSS = ['vietnamese', 'latin-ext', 'latin'].map((j, i) => `/* ${j} */\n@font-face {\n  font-family: 'Baloo 2';\n  font-style: normal;\n  font-weight: 600 800;\n  font-display: swap;\n  src: url(https://fonts.gstatic.com/s/baloo2/v21/${j}.woff2) format('woff2');\n  unicode-range: ${['U+1EA0-1EF9', 'U+0100-02BA', 'U+0000-00FF'][i]};\n}`).join('\n');

(async () => {
  // ---- ostrá verze nanečisto
  const VYD = path.join(__dirname, 'vydani.js');
  execFileSync('node', [VYD, '--do=' + KOR], { encoding: 'utf8' });
  const swT = () => fs.readFileSync(path.join(KOR, 'sw.js'), 'utf8');
  const pole = (j) => JSON.parse(new RegExp(j + ' = (\\[[^\\]]*\\])').exec(swT())[1]);
  const SOUBORY = pole('SOUBORY'), HUDBA = pole('HUDBA'), CIZI = pole('CIZI');
  const jm = () => { const m = /const P = "([^"]+)", V = "([^"]+)", VH = "([^"]+)"/.exec(swT()); return { c: m[1] + 'hra-' + m[2], ch: m[1] + 'hudba-' + m[3] }; };
  const MB = (L) => L.reduce((a, f) => a + fs.statSync(path.join(KOR, f)).size, 0);
  console.log(`     seznam: ${SOUBORY.length} souborů ${(MB(SOUBORY) / 1048576).toFixed(2)} MB, ${HUDBA.length} skladeb ${(MB(HUDBA) / 1048576).toFixed(2)} MB`);

  // ---- server
  let off = false; const log = [], socks = new Set();
  const TYP = { html: 'text/html; charset=utf-8', js: 'text/javascript', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json' };
  const srv = http.createServer((q, s) => {
    if (off) return q.socket.destroy();
    let u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/gymnasion\//, ''); if (!u || u.endsWith('/')) u += 'index.html';
    // zkušební verze a stará hra leží na stejné adrese vedle ostré
    const f = /^test\//.test(u) ? path.join(T, u.slice(5)) : /^stara\//.test(u) ? path.join(KOR, 'index.html') : path.join(KOR, path.normalize(u));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
    let d = fs.readFileSync(f); const typ = TYP[f.split('.').pop()] || 'text/plain';
    // otisk knihovny v stránce se přepíše na otisk podvrhu: kontrola integrity tak běží i nad odpovědí z mezipaměti
    if (/html/.test(typ)) d = Buffer.from(d.toString('utf8').replace(/ integrity="[^"]*"/, ' integrity="' + SRI + '"'));
    const h = { 'content-type': typ, 'cache-control': 'max-age=600', 'accept-ranges': 'bytes', etag: '"' + crypto.createHash('md5').update(d).digest('hex') + '"' };
    const m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
    log.push({ u, r: q.headers.range || '', t: Date.now() });
    if (q.headers['if-none-match'] === h.etag) { s.writeHead(304, h); return s.end(); }
    if (m) { const a = +m[1], b = m[2] ? Math.min(+m[2], d.length - 1) : d.length - 1; s.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${d.length}`, 'content-length': b - a + 1 }); return s.end(d.subarray(a, b + 1)); }
    s.writeHead(200, { ...h, 'content-length': d.length }); s.end(d);
  });
  srv.on('connection', (c) => { socks.add(c); c.on('close', () => socks.delete(c)); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const O = 'http://127.0.0.1:' + srv.address().port + '/gymnasion/';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const errs = [], sit = [], ciz = [];
  async function novy() {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route((u) => u.hostname !== '127.0.0.1', (q) => {
      const u = q.request().url(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
      ciz.push((off ? 'BEZ ' : '') + u.slice(0, 110));
      if (off) return q.abort('internetdisconnected');
      if (/supabase-js/.test(u)) return q.fulfill({ contentType: 'text/javascript', headers: H, body: LIB });
      if (/fonts\.googleapis\.com/.test(u)) return q.fulfill({ contentType: 'text/css; charset=utf-8', headers: H, body: CSS });
      if (/fonts\.gstatic\.com/.test(u) && FONT) return q.fulfill({ contentType: 'font/ttf', headers: H, body: FONT });
      if (SKUT && /supabase\.co/.test(u)) { // skutečná knihovna: server zná jen profil, všechno ostatní „funkce chybí“
        if (q.request().method() === 'OPTIONS') return q.fulfill({ status: 204, headers: H });
        if (/rest\/v1\/profiles/.test(u)) return q.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ id: 'u1', display_name: 'Dodo', blocked: false }) });
        return q.fulfill({ status: 404, contentType: 'application/json', headers: H, body: JSON.stringify({ message: 'Could not find the function', code: 'PGRST202' }) });
      }
      return q.abort();
    });
    await ctx.addInitScript(() => { const A = window.Audio; window.__au = []; window.Audio = function (...a) { const x = new A(...a); window.__au.push(x); return x; }; window.Audio.prototype = A.prototype; });
    const hlid = (p) => { p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') (/net::ERR|Failed to load resource|Failed to fetch/.test(m.text()) ? sit : errs).push('console: ' + m.text().slice(0, 300)); }); return p; };
    return { ctx, p: hlid(await ctx.newPage()), dalsi: async () => hlid(await ctx.newPage()) };
  }
  const odpoj = async (ctx, v) => { off = v; if (v) for (const c of socks) c.destroy(); await ctx.setOffline(v); };
  const mezi = (p) => p.evaluate(async (O) => { const o = {}; for (const k of await caches.keys()) { const c = await caches.open(k); o[k] = (await c.keys()).map((r) => r.url.replace(O, '')); } return o; }, O);
  const pockej = async (f, ms = 90000) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await new Promise((r) => setTimeout(r, 500)); } };
  const postup = (p) => p.evaluate(() => { for (const s of ['V-host', 'V-u1']) { localStorage.setItem('xm:' + s + ':tv', '4'); localStorage.setItem('xm:' + s + ':fl', '30'); localStorage.setItem('xm:' + s + ':sec', '4'); } }); // postup: odemčená mapa
  const snimek = async (p, j) => { if (OUT) await p.screenshot({ path: path.join(OUT, 'offline-' + j + '.png') }); };
  const audio = (p) => p.evaluate(() => (window.__au || []).filter((a) => /hudba\//.test(a.src)).map((a) => ({ s: a.src.split('/').pop(), rs: a.readyState, d: +(a.duration || 0).toFixed(1), t: +a.currentTime.toFixed(2), p: a.paused, e: a.error && a.error.code })));
  // start letu: do 10 s musí zmizet menu a rozehrát se skladba (let může mezitím skončit pádem, proto se sleduje průběžně)
  const leti = async (p, sklad) => { const o = { let: false, hud: false, A: [] }; await p.click('#go'); for (let i = 0; i < 34 && !(o.let && o.hud); i++) { await p.waitForTimeout(300); o.let = o.let || (await p.evaluate(() => getComputedStyle(document.getElementById('ov')).display)) === 'none'; o.A = await audio(p); o.hud = o.hud || o.A.some((a) => sklad(a.s) && a.d > 0 && a.rs >= 2 && a.t > 0 && !a.p && !a.e); } return o; };
  const pismo = (p) => p.evaluate(() => document.fonts.ready.then(() => [...document.fonts].filter((f) => /Baloo/.test(f.family)).map((f) => f.status)));

  // ==== 1) první návštěva s připojením (host)
  let { ctx, p, dalsi } = await novy();
  const t0 = Date.now();
  await p.goto(O); await p.waitForSelector('#uvod:not([hidden])'); await postup(p);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.click('#hrat'); await p.waitForURL(/hra\.html/); await p.waitForSelector('#go'); const tMenu = Date.now();
  ok('první návštěva: menu hry je hotové dřív, než se začne stahovat hudba do mezipaměti', !log.some((q) => /^hudba\//.test(q.u) && !q.r && q.t <= tMenu), log.filter((q) => /^hudba\//.test(q.u)));
  const J = jm();
  const plna = await pockej(async () => { const M = await mezi(p); return (M[J.ch] || []).length === HUDBA.length && SOUBORY.every((f) => (M[J.c] || []).includes(f)) ? M : null; });
  const M1 = plna || (await mezi(p));
  if (UKAZ) console.log(JSON.stringify(M1, null, 1), '\n     za ' + (Date.now() - t0) + ' ms, menu za ' + (tMenu - t0) + ' ms');
  ok('po první návštěvě je v mezipaměti celý seznam souborů hry', !!plna && SOUBORY.every((f) => M1[J.c].includes(f)), SOUBORY.filter((f) => !(M1[J.c] || []).includes(f)));
  ok('…včetně adresy bez jména souboru, knihovny Supabase a popisu písma', ['', ...CIZI].every((f) => (M1[J.c] || []).includes(f)), M1[J.c]);
  if (FONT) ok('…a souborů písma s českými znaky (latin, latin-ext; jiné abecedy ne)', ['latin', 'latin-ext'].every((j) => (M1[J.c] || []).some((u) => u.endsWith('/' + j + '.woff2'))) && !(M1[J.c] || []).some((u) => /vietnamese/.test(u)), (M1[J.c] || []).filter((u) => /gstatic/.test(u)));
  ok('všech ' + HUDBA.length + ' skladeb je v mezipaměti hudby', HUDBA.every((f) => (M1[J.ch] || []).includes(f)), M1[J.ch]);
  ok('hudba se stáhla celá, každá skladba jedním požadavkem bez Range', HUDBA.every((f) => log.filter((q) => q.u === f && !q.r).length === 1), log.filter((q) => /^hudba\//.test(q.u)).map((q) => q.u + ' ' + q.r));
  const vel = await p.evaluate(async (L) => { const o = {}; for (const f of L) { const r = await caches.match(new URL(f, location.href).href); o[f] = r ? (await r.blob()).size : -1; } return o; }, SOUBORY.concat(HUDBA));
  ok('uložené soubory mají stejnou velikost jako na serveru', SOUBORY.concat(HUDBA).every((f) => /html$/.test(f) || vel[f] === fs.statSync(path.join(KOR, f)).size), Object.entries(vel).filter(([f, v]) => !/html$/.test(f) && v !== fs.statSync(path.join(KOR, f)).size));
  console.log('     v mezipaměti: ' + (Object.values(vel).reduce((a, v) => a + Math.max(0, v), 0) / 1048576).toFixed(2) + ' MB');
  ok('jen mezipaměti tohoto vydání (hra + hudba)', Object.keys(M1).filter((k) => /^rozvazka-ostra-/.test(k)).sort().join() === [J.c, J.ch].sort().join(), Object.keys(M1));

  // Range z mezipaměti
  const les = fs.readFileSync(path.join(KOR, 'hudba/les.mp3'));
  const R = await p.evaluate(async () => { const o = {}; for (const r of ['bytes=100-199', 'bytes=0-', 'bytes=0-1', 'bytes=-50', 'bytes=999999999-', 'bytes=5000-999999999']) { const q = await fetch('hudba/les.mp3', { headers: { Range: r } }), d = new Uint8Array(await q.arrayBuffer()); o[r] = { s: q.status, cr: q.headers.get('content-range'), cl: q.headers.get('content-length'), ct: q.headers.get('content-type'), ar: q.headers.get('accept-ranges'), n: d.length, a: d[0], z: d[d.length - 1] }; } const q = await fetch('hudba/les.mp3'); o.cele = { s: q.status, n: (await q.arrayBuffer()).byteLength }; return o; });
  const N = les.length, nServ = log.length;
  ok('Range 100-199: odpověď 206 se správným Content-Range, délkou, typem a bajty', R['bytes=100-199'].s === 206 && R['bytes=100-199'].cr === `bytes 100-199/${N}` && R['bytes=100-199'].cl === '100' && R['bytes=100-199'].n === 100 && R['bytes=100-199'].a === les[100] && R['bytes=100-199'].z === les[199] && /audio\/mpeg/.test(R['bytes=100-199'].ct) && R['bytes=100-199'].ar === 'bytes', R['bytes=100-199']);
  ok('Range 0- (Chrome) a 0-1 (první dotaz Safari): 206 s celou délkou za lomítkem', R['bytes=0-'].s === 206 && R['bytes=0-'].cr === `bytes 0-${N - 1}/${N}` && R['bytes=0-'].n === N && R['bytes=0-1'].s === 206 && R['bytes=0-1'].cr === `bytes 0-1/${N}` && R['bytes=0-1'].n === 2, [R['bytes=0-'], R['bytes=0-1']]);
  ok('Range -50 (konec souboru) a konec za koncem souboru se ořízne', R['bytes=-50'].s === 206 && R['bytes=-50'].cr === `bytes ${N - 50}-${N - 1}/${N}` && R['bytes=-50'].z === les[N - 1] && R['bytes=5000-999999999'].cr === `bytes 5000-${N - 1}/${N}` && R['bytes=5000-999999999'].a === les[5000], [R['bytes=-50'], R['bytes=5000-999999999']]);
  ok('Range za koncem souboru: 416; bez Range celý soubor 200', R['bytes=999999999-'].s === 416 && R['bytes=999999999-'].cr === `bytes */${N}` && R.cele.s === 200 && R.cele.n === N, [R['bytes=999999999-'], R.cele]);

  // druhá návštěva: hudba se znovu nestahuje, html jde dál nejdřív ze sítě
  log.length = 0; await p.reload(); await p.waitForSelector('#go'); const L0 = await leti(p, () => true); await p.waitForTimeout(6000);
  ok('druhá návštěva: hra.html se bere nejdřív ze sítě', log.some((q) => q.u === 'hra.html'), log.map((q) => q.u));
  ok('druhá návštěva: na server nejde žádný požadavek na hudbu (hraje z mezipaměti, znovu se nestahuje)', !log.some((q) => /^hudba\//.test(q.u)), log.filter((q) => /^hudba\//.test(q.u)));
  let A = L0.A; ok('s připojením hudba hraje z mezipaměti', L0.let && L0.hud, A);
  // zkušební verze a stará hra se do mezipaměti ostré hry nepletou
  await p.evaluate(() => Promise.all(['test/index.html', 'test/manifest.webmanifest', 'stara/index.html'].map((f) => fetch(f).then((r) => r.text())))); await p.waitForTimeout(400);
  let M = await mezi(p); ok('soubory z /test/ a /stara/ v mezipaměti ostré hry nejsou', !Object.entries(M).some(([k, L]) => /^rozvazka-ostra-/.test(k) && L.some((u) => /^(test|stara)\//.test(u))), M[J.c].filter((u) => /^(test|stara)\//.test(u)));

  // ==== 2) bez připojení, stejná karta
  await odpoj(ctx, true); const e0 = errs.length; log.length = 0;
  await p.reload(); const maGo = await p.waitForSelector('#go', { timeout: 15000 }).then(() => true, () => false);
  ok('bez připojení: hra se po obnovení otevře do menu', maGo && /hra\.html/.test(p.url()), p.url());
  await p.waitForTimeout(1500); await snimek(p, 'menu');
  const S = await p.evaluate(() => ({ sb: typeof sb, onl: navigator.onLine, txt: document.body.innerText.replace(/\s+/g, ' ').slice(0, 200) }));
  ok('bez připojení: knihovna Supabase se načetla z mezipaměti (kontrola otisku prošla)', S.sb === 'object' && S.onl === false, S);
  if (FONT) { const F = await pismo(p); ok('bez připojení: písmo Baloo 2 se načetlo z mezipaměti', F.includes('loaded') && !F.includes('error'), F); }
  const IMG = SOUBORY.filter((f) => /\.(png|jpg)$/.test(f));
  const I = await p.evaluate((L) => Promise.all(L.map((f) => new Promise((r) => { const i = new Image(); i.onload = () => r([f, i.naturalWidth]); i.onerror = () => r([f, 0]); i.src = f; }))), IMG);
  ok('bez připojení: všech ' + IMG.length + ' obrázků (roky na mapě, ikony, přihlášení) se načte', I.every((q) => q[1] > 0), I.filter((q) => !q[1]));
  const Z = await p.evaluate((L) => Promise.all(L.map((f) => fetch(f).then((r) => r.arrayBuffer()).then((d) => [f, d.byteLength], () => [f, 0]))), SOUBORY.filter((f) => /^zvuky\//.test(f)));
  ok('bez připojení: všech ' + Z.length + ' nahraných zvuků je k dispozici', Z.length > 0 && Z.every((q) => q[1] > 0), Z.filter((q) => !q[1]));
  if (await p.$('#mapB')) {
    await p.click('#mapB'); await p.waitForTimeout(700);
    const mp = await p.evaluate(() => Promise.all([...document.querySelectorAll('#ov [style*="rok-"]')].map((e) => new Promise((r) => { const u = /url\(["']?([^"')]+)/.exec(e.style.backgroundImage)[1], i = new Image(); i.onload = () => r([u, i.naturalWidth]); i.onerror = () => r([u, 0]); i.src = u; }))));
    ok('bez připojení: mapa roků má obrázky krajin', mp.length >= 2 && mp.every((q) => q[1] > 0), mp); await snimek(p, 'mapa');
    await p.reload(); await p.waitForSelector('#go');
  } else ok('mapa roků je v menu (tlačítko #mapB)', false);
  const L1 = await leti(p, (s) => s !== 'menu.mp3'); A = L1.A;
  ok('bez připojení: let klasiky jde odstartovat', L1.let); await snimek(p, 'let');
  ok('bez připojení: skladba kapitoly v letu má data a hraje (duration > 0, čas běží, bez chyby)', L1.hud, A);
  ok('bez připojení: žádná skladba neskončila chybou', A.length > 0 && A.every((a) => !a.e), A);

  // ==== 3) bez připojení, nová karta (jako nové spuštění z plochy: přihlášení z téhož dne v kartě není)
  const p3 = await dalsi();
  await p3.goto(O + 'hra.html').catch(() => {}); const maHost = await p3.waitForSelector('#uvod:not([hidden])', { timeout: 10000 }).then(() => true, () => false);
  ok('bez připojení, nové spuštění: hra pošle na přihlašovací stránku a ta se otevře', maHost && /\/gymnasion\/$/.test(p3.url()), p3.url());
  if (FONT) { const F = await pismo(p3); ok('bez připojení: přihlašovací stránka má písmo', F.includes('loaded') && !F.includes('error'), F); }
  ok('bez připojení: obrázky přihlašovací stránky jsou vidět', await p3.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0) && document.images.length > 0));
  await snimek(p3, 'prihlaseni-neprihlaseny');
  ok('bez připojení, nepřihlášený: velké HRÁT a Mám účet, žádný formulář ani chybová hláška navíc', await p3.evaluate(() => !document.getElementById('uvod').hidden && document.getElementById('f').hidden && document.getElementById('in').hidden && !!document.getElementById('hrat').offsetParent));
  await p3.click('#hrat'); await p3.waitForURL(/hra\.html/); ok('bez připojení: host se z přihlášení dostane do hry', await p3.waitForSelector('#go', { timeout: 10000 }).then(() => true, () => false));
  for (const a of ['?v=2', 'index.html', 'rozvazka.html', 'index.html?z=skola']) { await p3.goto(O + a).catch(() => {}); const v = await p3.waitForSelector('#uvod:not([hidden])', { timeout: 8000 }).then(() => true, () => false); ok('bez připojení: adresa ' + a + ' otevře přihlášení', v, p3.url()); }
  await p3.close();
  ok('bez připojení: na server nedošel žádný požadavek', log.length === 0, log.map((q) => q.u));
  ok('bez připojení (host): žádná chyba na stránkách kromě síťových', errs.length === e0, errs.slice(e0));

  // ==== 4) nové vydání: mezipaměť hry se vymění, hudba zůstane
  await odpoj(ctx, false);
  fs.writeFileSync(path.join(KOR, 'sw.js'), swT().replace(/V = "[^"]+", VH/, 'V = "novevydani01", VH')); fs.appendFileSync(path.join(KOR, 'rok-0.jpg'), 'x');
  const J2 = jm(); log.length = 0;
  await p.goto(O); await p.waitForSelector('#uvod:not([hidden])');
  const vym = await pockej(async () => { const K = Object.keys(await mezi(p)).filter((k) => /^rozvazka-ostra-/.test(k)).sort().join(); return K === [J2.c, J2.ch].sort().join() ? K : null; }, 30000);
  M = await mezi(p);
  ok('nové vydání: stará mezipaměť hry je smazaná, nová má celý seznam, hudba zůstala', !!vym && J2.c !== J.c && J2.ch === J.ch && SOUBORY.every((f) => M[J2.c].includes(f)) && M[J2.ch].length === HUDBA.length, Object.keys(M));
  ok('nové vydání: změněný soubor je v mezipaměti nový', (await p.evaluate(() => caches.match(new URL('rok-0.jpg', location.href).href).then((r) => r.blob()).then((q) => q.size))) === fs.statSync(path.join(KOR, 'rok-0.jpg')).size);
  await p.click('#hrat'); await p.waitForSelector('#go'); await p.waitForTimeout(6000);
  ok('nové vydání: hudba se nestahuje znovu', !log.some((q) => /^hudba\//.test(q.u)), log.filter((q) => /^hudba\//.test(q.u)));
  await ctx.close();

  // ==== 5) přihlášený hráč: přihlásí se s připojením, pak hraje bez něj pod svým účtem
  ({ ctx, p, dalsi } = await novy()); const e1 = errs.length;
  await p.goto(O); await p.waitForSelector('#uvod:not([hidden])'); await postup(p);
  if (SKUT) await p.evaluate(() => localStorage.setItem('gy-auth', JSON.stringify({ access_token: 'a.' + btoa(JSON.stringify({ sub: 'u1', exp: Math.floor(Date.now() / 1000) + 3000 })) + '.c', token_type: 'bearer', expires_in: 3000, expires_at: Math.floor(Date.now() / 1000) + 3000, refresh_token: 'r', user: { id: 'u1', aud: 'authenticated', email: 'dodo@hrac.gymnasion.app' } })));
  else await p.evaluate(() => { localStorage.setItem('__ses', '1'); localStorage.setItem('gy-auth', '{}'); });
  await p.reload(); await p.waitForSelector('#in:not([hidden])');
  ok('s připojením: přihlášený hráč vidí „Hraješ jako Dodo“ a stránka si ho zapamatuje', (await p.textContent('#who')) === 'Dodo' && (await p.evaluate(() => JSON.parse(localStorage.getItem('gy-ja-vr')).id)) === 'u1');
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.click('#play'); await p.waitForURL(/hra\.html/); await p.waitForSelector('#go');
  await pockej(async () => { const Q = await mezi(p); return SOUBORY.every((f) => (Q[J2.c] || []).includes(f)) && CIZI.every((f) => (Q[J2.c] || []).includes(f)) && (Q[J2.ch] || []).length === HUDBA.length; });
  // skutečná knihovna: přístupový klíč mezitím vypršel (platí hodinu) a bez připojení ho obnovit nejde – přihlášení v zařízení musí vydržet
  if (SKUT) await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('gy-auth')); a.expires_at = Math.floor(Date.now() / 1000) - 600; localStorage.setItem('gy-auth', JSON.stringify(a)); });
  await odpoj(ctx, true);
  const p5 = await dalsi(); await p5.goto(O + 'hra.html').catch(() => {});
  const vIn = await p5.waitForSelector('#in:not([hidden])', { timeout: 10000 }).then(() => true, () => false);
  ok('bez připojení, dřív přihlášený hráč: přihlašovací stránka ho pozná („Hraješ jako Dodo“)', vIn && (await p5.textContent('#who')) === 'Dodo', await p5.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 200))); await snimek(p5, 'prihlaseni-prihlaseny');
  if (vIn) { await p5.click('#play'); await p5.waitForURL(/hra\.html/); await p5.waitForSelector('#go', { timeout: 10000 }).catch(() => {}); }
  if (SKUT) ok('skutečná knihovna: vypršelý klíč bez připojení přihlášení v zařízení nesmaže', await p5.evaluate(() => !!localStorage.getItem('gy-auth')));
  const U = await p5.evaluate(() => ({ u: JSON.parse(sessionStorage.getItem('gy-user-vr') || 'null'), go: !!document.getElementById('go'), sb: typeof sb, txt: document.body.innerText.replace(/\s+/g, ' ').slice(0, 160) }));
  ok('bez připojení: hraje pod svým účtem (postup V-u1, ne host)', U.go && U.u && U.u.sid === 'V-u1' && U.u.name === 'Dodo', U);
  // obchod je bez připojení zavřený (K30), Rudý měsíc jde letět, jen bez žebříčku (K21) – obojí jako dřív
  if (await p5.$('#shopO')) { await p5.click('#shopO'); await p5.waitForTimeout(600); ok('bez připojení, přihlášený: obchod se otevře jako zavřený („Bez připojení“), bez chyby', !!(await p5.$('.sh-off'))); await snimek(p5, 'obchod'); await p5.reload(); await p5.waitForSelector('#go'); }
  else ok('obchod je v menu (#shopO)', false);
  if (await p5.$('#k21C')) { await p5.click('#k21C'); await p5.waitForTimeout(600); ok('bez připojení, přihlášený: Rudý měsíc ukazuje „Bez připojení“ místo žebříčku', !!(await p5.$('.k21off')) && !!(await p5.$('#go'))); await snimek(p5, 'rudy-mesic'); }
  else ok('Rudý měsíc je v menu (#k21C)', false);
  const L5 = await leti(p5, () => true);
  ok('bez připojení, přihlášený: let (Rudý měsíc) jde odstartovat a hudba hraje', L5.let && L5.hud, L5.A);
  await p5.goto(O + 'index.html').catch(() => {}); await p5.waitForSelector('#in:not([hidden])');
  await p5.click('#out'); await p5.waitForSelector('#f:not([hidden])'); await p5.reload(); await p5.waitForSelector('#zpet:not([hidden])');
  ok('bez připojení: po „Jiný hráč“ už stránka účet nenabízí (zbývá host)', await p5.evaluate(() => !document.getElementById('f').hidden && document.getElementById('in').hidden && !localStorage.getItem('gy-ja-vr')));
  ok('bez připojení (přihlášený): žádná chyba na stránkách kromě síťových', errs.length === e1, errs.slice(e1));
  await ctx.close();

  await b.close(); srv.close(); fs.rmSync(KOR, { recursive: true });
  if (UKAZ) console.log('cizí adresy:\n  ' + [...new Set(ciz)].join('\n  ') + '\nsíťové chyby v konzoli: ' + sit.length);
  if (!FONT) console.log('     (v systému není žádný soubor písma: kontroly písma přeskočeny)');
  console.log(bad ? 'SELHALO ' + bad + ' (OK ' + n + ')' : n + ' OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); try { fs.rmSync(KOR, { recursive: true }); } catch (x) {} process.exit(1); });
