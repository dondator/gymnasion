// Kontrola ostré verze vyrobené skriptem vydani.js. node vydani.test.js   (OUT=složka → snímky)
// Běží přes místní http server pod adresou /gymnasion/ jako na GitHub Pages, s podvrženým Supabase; skutečný server nevolá.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { execFileSync } = require('child_process'), crypto = require('crypto');
const REPO = path.resolve(__dirname, '..', '..'), OUT = process.env.OUT || '';
// Před spuštěním je v kořeni pořád stará hra (stara/ chybí): vydání se pak zkouší v dočasné kopii repozitáře, skutečný kořen se nikdy nemění.
const NAN = !fs.existsSync(path.join(REPO, 'stara')), KOR = NAN ? path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'vyd-repo-')), 'gymnasion') : REPO;
if (NAN) fs.cpSync(REPO, KOR, { recursive: true, filter: (f) => !['.git', 'node_modules'].includes(path.basename(f)) });
const VYD = path.join(KOR, 'test', 'nastroje', 'vydani.js');
let n = 0, bad = 0;
const ok = (t, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); c ? n++ : bad++; };
const sp = (...a) => { try { return { k: 0, o: execFileSync('node', [VYD, ...a], { encoding: 'utf8' }) }; } catch (e) { return { k: e.status, o: String(e.stdout) + e.stderr }; } };
const otisk = (d) => { const L = []; (function r(q) { for (const f of fs.readdirSync(q).sort()) { const c = path.join(q, f); fs.statSync(c).isDirectory() ? r(c) : L.push(path.relative(d, c) + ':' + crypto.createHash('md5').update(fs.readFileSync(c)).digest('hex')); } })(d); return L.join('\n'); };
const KLIENT = `(() => { // podvržená knihovna Supabase; stav a volání v localStorage, aby přežily přechod mezi stránkami
  const g = (k, d) => JSON.parse(localStorage.getItem('__' + k) || JSON.stringify(d)), s = (k, v) => localStorage.setItem('__' + k, JSON.stringify(v));
  const prof = () => ({ id: g('id', 'u1'), display_name: 'Dodo', blocked: false });
  const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve({ data: g('ses', 0) && g('prof', 1) ? prof() : null, error: null }) };
  const F = { nr_info: () => ({ meritko: 'rm', ohlasy: true, kosm: {}, nej: {}, spusteno: !!g('spu', 1) }), nr_let_start: () => ({ ok: true, id: 1 }), nr_rm_start: () => ({ ok: true, id: 1 }),
    nr_pen_stav: () => ({ ok: true, pen: { d: 0, own: [], gad: [], up: {}, one: {}, col: 0 } }), nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [], nr_zebricek: () => [], nr_ucet_je: () => true, nr_zdroj: () => true,
    register_player: () => { s('prof', 1); return prof(); } };
  const cl = { auth: { getSession: () => Promise.resolve({ data: g('ses', 0) ? { session: { user: { id: g('id', 'u1') } } } : {} }),
      signInWithPassword: () => { s('ses', 1); return Promise.resolve({ error: null }); }, signUp: () => { s('ses', 1); s('prof', 0); return Promise.resolve({ data: { session: {} }, error: null }); }, signOut: () => { s('ses', 0); return Promise.resolve({}); } },
    from: () => q, rpc: (f, a) => { s('rpc', g('rpc', []).concat([[f, a && (a.p_v || a.p_z) || 0]])); return Promise.resolve({ data: F[f] ? F[f](a) : null, error: F[f] ? null : { message: 'neznám' } }); } };
  window.supabase = { createClient: () => cl };
})();`;
(async () => {
  // 1) skript: kořen odpovídá, opakované vyrobení je totožné, návrat vrátí starou hru bajt po bajtu
  let r; const KORSOUB = () => ['index.html', 'rozvazka.html', 'diag.html', 'README.md', 'js/sb.js', 'js/sync.js', 'js/vzhled.js'].map((f) => crypto.createHash('md5').update(fs.readFileSync(path.join(REPO, f))).digest('hex')).join() + fs.readdirSync(REPO).join();
  const kor0 = KORSOUB();
  if (NAN) {
    console.log('     (v kořeni je stará hra: zkouším v kopii ' + KOR + ')');
    r = sp('--kontrola'); ok('před vydáním --kontrola pozná starou hru v kořeni', r.k === 1);
    r = sp(); ok('nasucho v kopii: vydání proběhne a stará hra se uloží do stara/ bajt po bajtu', r.k === 0 && ['index.html', 'rozvazka.html', 'diag.html', 'js/sb.js', 'js/sync.js', 'js/vzhled.js'].every((f) => fs.readFileSync(path.join(KOR, 'stara', f)).equals(fs.readFileSync(path.join(REPO, f)))), r.o);
  }
  r = sp('--kontrola'); ok('kořen odpovídá test/', r.k === 0, r.o.trim());
  const A = fs.mkdtempSync(path.join(os.tmpdir(), 'vyd-'));
  for (const f of ['index.html', 'rozvazka.html', 'diag.html', 'js/sb.js', 'js/sync.js', 'js/vzhled.js']) { fs.mkdirSync(path.dirname(path.join(A, f)), { recursive: true }); fs.copyFileSync(path.join(KOR, 'stara', f), path.join(A, f)); }
  const o0 = otisk(A);
  sp('--do=' + A); const o1 = otisk(A); sp('--do=' + A); ok('druhé spuštění nic nezmění', otisk(A) === o1 && o1 !== o0);
  fs.appendFileSync(path.join(A, 'hra.html'), 'x'); fs.writeFileSync(path.join(A, 'hudba', 'stara.mp3'), 'x');
  ok('--kontrola pozná ruční zásah i zbylý soubor', sp('--kontrola', '--do=' + A).k === 1);
  sp('--do=' + A); ok('další spuštění ruční zásah opraví', otisk(A) === o1);
  r = sp('--zpet', '--do=' + A);
  ok('návrat: stará hra v kořeni bajt po bajtu', r.k === 0 && ['index.html', 'rozvazka.html', 'diag.html', 'js/sb.js'].every((f) => fs.readFileSync(path.join(A, f)).equals(fs.readFileSync(path.join(KOR, 'stara', f)))) && /unregister/.test(fs.readFileSync(path.join(A, 'sw.js'), 'utf8')) && !fs.existsSync(path.join(A, 'manifest.webmanifest')), r.o);
  sp('--do=' + A); ok('po návratu jde znovu vydat', otisk(A) === o1);

  // 2) stránky přes http
  let kor = KOR; const chybi = [];
  const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json' };
  const srv = http.createServer((q, s) => {
    let u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/gymnasion\//, ''); if (!u || u.endsWith('/')) u += 'index.html';
    const f = path.join(kor, path.normalize(u));
    if (!fs.existsSync(f)) { chybi.push(u); s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(s);
  });
  await new Promise((q) => srv.listen(0, '127.0.0.1', q));
  const O = 'http://127.0.0.1:' + srv.address().port + '/gymnasion/';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  async function novy(knihovna = true, ls = {}) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route((u) => u.hostname !== '127.0.0.1', (q) => (knihovna && /supabase-js/.test(q.request().url()) ? q.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: KLIENT }) : q.abort()));
    // kontrola otisku knihovny (integrity) by podvrženou verzi odmítla
    await ctx.route(/127\.0\.0\.1.*\/(hra\.html|index\.html|ucitel\.html)?(\?.*)?$/, async (q) => { const a = await q.fetch().catch(() => null); if (!a) return q.abort(); if (!/html/.test(a.headers()['content-type'] || '')) return q.fulfill({ response: a }); return q.fulfill({ response: a, body: (await a.text()).replace(/ integrity="[^"]*"/, '') }); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(O + 'diag.html'); await p.evaluate((o) => { for (const k in o) localStorage.setItem(k, o[k]); }, ls);
    return { ctx, p, rpc: () => p.evaluate(() => JSON.parse(localStorage.getItem('__rpc') || '[]')) };
  }
  // stará adresa se značkou, registrace, hra
  const STARY = { 'xm:u1:bank': '777777', 'xm:u1:best': '555000', 'xm:T-u1:bank': '888888' };
  let { ctx, p, rpc } = await novy(true, STARY);
  await p.evaluate(() => sessionStorage.setItem('gy-user', JSON.stringify({ sid: 'u1', name: 'Dodo', cls: 'Web', web: true, t: new Date().toISOString() })));
  await p.goto(O + 'rozvazka.html?z=skola'); await p.waitForSelector('#f:not([hidden])');
  ok('stará adresa rozvazka.html vede na nové přihlášení a nese ?z=', /\/gymnasion\/\?z=skola&v=2$/.test(p.url()) && (await p.evaluate(() => JSON.parse(localStorage.getItem('gy-zdroj')).z)) === 'skola', p.url());
  ok('přihlášení: bez štítku a slova „zkušební“', await p.evaluate(() => !document.querySelector('.tag') && !/zkušební/i.test(document.title + document.body.innerText)));
  if (OUT) await p.screenshot({ path: OUT + '/ostra-prihlaseni.png' });
  const M = await p.evaluate(async () => { const l = document.querySelector('link[rel=manifest]').href, m = await (await fetch(l)).json(); const ic = await Promise.all(m.icons.map((i) => fetch(new URL(i.src, l)).then((r) => r.ok))); return { l, n: m.name, s: new URL(m.start_url, l).pathname, c: new URL(m.scope, l).pathname, ic: ic.every(Boolean), ap: (await fetch(document.querySelector('link[rel=apple-touch-icon]').href)).ok }; });
  ok('manifest: název, start, rozsah a ikony', M.n === 'Vánoční rozvážka' && M.s === '/gymnasion/' && M.c === '/gymnasion/' && M.ic && M.ap, M);
  const W = await p.evaluate(() => navigator.serviceWorker.ready.then((q) => ({ sc: new URL(q.scope).pathname, js: new URL(q.active.scriptURL).pathname })));
  ok('service worker: /gymnasion/sw.js pro celou ostrou hru', W.sc === '/gymnasion/' && W.js === '/gymnasion/sw.js', W);
  ok('host bez účtu je i v ostré hře (malé tlačítko)', await p.isVisible('#host'));
  await p.click('#tReg'); await p.fill('#nick', 'Dodo'); await p.fill('#pin', '123456'); await p.fill('#pin2', '123456'); await p.click('#goBtn');
  await p.waitForSelector('#in:not([hidden])');
  ok('značka zdroje se po registraci odešle', (await rpc()).some((q) => q[0] === 'nr_zdroj' && q[1] === 'skola'), await rpc());
  await p.click('#play'); await p.waitForURL(/hra\.html$/); await p.waitForSelector('#go'); await p.waitForTimeout(1500);
  const S = await p.evaluate(() => ({ u: JSON.parse(sessionStorage.getItem('gy-user-vr')), t: sessionStorage.getItem('gy-user-test'), tag: !!document.getElementById('tstB'), ti: document.title, k: Object.keys(localStorage).filter((k) => k.startsWith('xm:V-u1:')).length, b: localStorage.getItem('xm:V-u1:bank'), o: localStorage.getItem('xm:u1:bank'), t0: localStorage.getItem('xm:T-u1:bank'), txt: document.body.innerText }));
  ok('přihlášení vede do hry, vlastní klíč a předpona V-', S.u && S.u.sid === 'V-u1' && S.u.test === false && !S.t && S.k > 0, S);
  ok('hra: bez štítku zkušební verze', !S.tag && S.ti === 'Vánoční rozvážka' && !/zkušební/i.test(S.txt));
  ok('postup staré hry ani zkušební verze se nepoužil a zůstal netknutý', !(+S.b > 0) && S.o === '777777' && S.t0 === '888888' && !/777|888/.test(S.txt), S);
  await p.click('#akSetB'); await p.waitForSelector('.ak-pz');
  ok('Nastavení: bez zkušebních tlačítek, s Napsat autorovi', await p.evaluate(() => !document.querySelector('#pzZ, #pzMer, #pzSnd') && !!document.querySelector('[data-oh]') && !/od nuly|Měření|Zkouška/i.test(document.querySelector('.ak-pz').innerText)));
  if (OUT) await p.screenshot({ path: OUT + '/ostra-nastaveni.png' });
  await p.goto(O + 'hra.html?mer=1'); await p.waitForSelector('#go'); ok('?mer=1 měření nezapne', await p.evaluate(() => !document.querySelector('.k35, #merH') && !sessionStorage.getItem('xm-mer')));
  await p.evaluate(() => { dispatchEvent(new Event('pagehide')); }); await p.waitForTimeout(300);
  let R = await rpc(); ok('postup jde na server s verzí 4, stará rozhraní (submit_flight, lb) hra nevolá', R.some((q) => q[0] === 'nr_postup_uloz' && q[1] === 4) && !R.some((q) => /^(submit_flight|lb)$/.test(q[0]) || (q[0] === 'nr_postup_uloz' && q[1] !== 4)), R);
  await p.click('#akSetB'); await p.click('#pzI'); await p.waitForSelector('#in:not([hidden])'); ok('zpět ze hry na přihlášení', /\/gymnasion\/index\.html$/.test(p.url()), p.url());
  await p.click('#out'); await p.waitForSelector('#host:not([hidden])'); await p.click('#host'); await p.waitForURL(/hra\.html$/); await p.waitForSelector('#go');
  const nR = (await rpc()).length; await p.click('#go'); await p.waitForTimeout(1500);
  ok('host: hra běží, na server nejde nic', (await rpc()).length === nR && (await p.evaluate(() => JSON.parse(sessionStorage.getItem('gy-user-vr')).sid)) === 'V-host');
  await p.goto(O + 'ucitel.html'); await p.waitForTimeout(400); ok('učitelská stránka se načte s js/sb.js', await p.evaluate(() => typeof nickEmail === 'function' && /učitel/i.test(document.title)));
  // stará karta s přihlášením staré hry (gy-user) se do nové hry bez přihlašovací stránky nedostane
  await p.evaluate(() => sessionStorage.removeItem('gy-user-vr')); await p.goto(O + 'hra.html'); await p.waitForSelector('#f:not([hidden]), #in:not([hidden])'); ok('hra bez přihlášení (nebo se starým gy-user) vrátí na přihlášení', !/hra\.html/.test(p.url()), p.url());
  await ctx.close();

  // 3) zkušební verze vedle ostré: vlastní service worker i postup, po spuštění na server nesahá
  for (const spu of [0, 1]) {
    ({ ctx, p, rpc } = await novy(true, { __ses: '1', __spu: String(spu), 'xm:T-u1:tv': '3', 'xm:T-u1:fl': '30' }));
    await p.goto(O + 'test/'); await p.waitForSelector('#in:not([hidden])');
    if (!spu) { await p.waitForFunction(() => navigator.serviceWorker.getRegistrations().then((L) => L.some((q) => /\/test\/$/.test(q.scope)))); ok('test/ má vlastní service worker a štítek', await p.evaluate(() => /ZKUŠEBNÍ/.test(document.querySelector('.tag').textContent))); }
    await p.click('#play'); await p.waitForURL(/test\/hra\.html$/); await p.waitForSelector('#go'); await p.waitForTimeout(1500);
    await p.evaluate(() => dispatchEvent(new Event('pagehide'))); await p.waitForTimeout(300); R = (await rpc()).map((q) => q[0]);
    if (spu) ok('test/ po spuštění: na serveru se jen zeptá (nr_info) a přečte žebříček staré hry (lb), nic nezapisuje', R.length > 0 && R.every((q) => q === 'nr_info' || q === 'lb'), R);
    else ok('test/ před spuštěním: server používá jako dosud', R.includes('nr_postup_uloz') && R.includes('nr_pen_stav'), R);
    await ctx.close();
  }
  // 4) knihovna Supabase nedostupná (bez připojení, blokovaná síť): host si zahraje
  ({ ctx, p } = await novy(false)); const e0 = errs.length;
  await p.goto(O); await p.waitForSelector('#host:not([hidden])'); await p.click('#host'); await p.waitForURL(/hra\.html$/); await p.waitForSelector('#go', { timeout: 8000 }).catch(() => {});
  ok('bez knihovny Supabase: přihlášení i hra (host) se otevřou bez chyby', !!(await p.$('#go')) && errs.length === e0, errs.slice(e0)); await ctx.close();
  // 5) návrat ke staré hře (v dočasné složce)
  sp('--zpet', '--do=' + A); kor = A; ({ ctx, p } = await novy()); await p.goto(O + 'hra.html'); await p.waitForSelector('#auth:not([hidden])'); ok('po návratu: adresa nové hry vede na starou', /Noční rozvážka/.test(await p.title()), p.url()); await ctx.close();
  await b.close(); srv.close(); fs.rmSync(A, { recursive: true });
  const ch = [...new Set(chybi)].filter((f) => f !== 'favicon.ico'), hud = ch.filter((f) => /hudba\/\w+\.mp3$/.test(f));
  ok('žádný chybějící soubor (kromě skladeb, které ještě nejsou)', ch.length === hud.length, ch); if (hud.length) console.log('     chybí skladby: ' + hud.join(', '));
  if (NAN) fs.rmSync(path.dirname(KOR), { recursive: true });
  ok('skutečný kořen repozitáře zůstal beze změny', KORSOUB() === kor0);
  ok('bez chyb na stránkách', errs.length === 0, errs);
  console.log(bad ? 'SELHALO ' + bad + ' (OK ' + n + ')' : n + ' OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
