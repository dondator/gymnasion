// K33: zvuky ve stylu dárku a hudba po kapitolách. node test33.js   (OUT=složka → tabulka zvuky.md a každý zvuk jako WAV)
// Hudba se zkouší přes místní http server; zkušební tóny (5 s pro smyčku, 40 s pro ostatní) si sada vyrobí sama v paměti, soubory test/hudba/*.mp3 nepotřebuje.
const fs = require('fs'), path = require('path'), http = require('http');
const { open } = require('./h.js');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const DIR = path.resolve(__dirname, '..'), OUT = process.env.OUT || '';
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else nBad++; console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x).slice(0, 700))); };
const KAP = ['les', 'mesto', 'mraky', 'pol'], HZ = { menu: 300, les: 400, mesto: 500, mraky: 600, pol: 700 };
function wav(d, sr) {
  const b = Buffer.alloc(44 + d.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + d.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(d.length * 2, 40);
  for (let i = 0; i < d.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, d[i])) * 32767), 44 + i * 2);
  return b;
}
const tonWav = (hz, s) => wav(Float32Array.from({ length: s * 22050 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * hz * i) / 22050)), 22050);

// ---------- A) zvuky
const NAMES = [['gift', 0], ['row'], ['del'], ['pu'], ['near'], ['hit'], ['crash'], ['rev'], ['sec'], ['chapter'], ['record'], ['click'], ['buy'], ['warn'], ['kfly'], ['kfall', 0], ['klaugh'], ['finale'], ['claim'], ['whoosh'], ['charge'], ['zap'], ['thunder']],
  VAR = [['gift', 4], ['pu', 'mag'], ['pu', 'x2'], ['pu', 'sled'], ['pu', 'shield'], ['thunder', 0.3], ['crash', 2], ['crash', 3]], FAN = ['chapter', 'record', 'finale'];
// Pojistka proti přebuzení v novém kontextu začíná přivřená a otevírá se asi 1 s; ve hře běží pořád. Proto se vykresluje
// s 1,5 s rozběhu (neslyšitelný stálý signál, ať smyčka nespí) a rozběh se ustřihne.
// vykreslí seznam [jméno, parametr, čas] stejnou cestou jako ve hře (hlasitost, strop výšek, pojistka)
const render = (page, list, len) => page.evaluate(async ([list, len]) => {
  const c = new OfflineAudioContext(1, Math.ceil(44100 * (len + 1.5)), 44100), S = window.__fx.SFX, o = S._chain(c), z = c.createConstantSource();
  z.offset.value = 1e-6; z.connect(o); z.start();
  for (const [n, a, t] of list) S._snd[n](c, o, t + 1.5, a);
  return Array.from((await c.startRendering()).getChannelData(0).slice(66150));
}, [list, len]);
function meas(d) {
  let pk = 0, a = -1, z = 0, q = 0;
  for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); pk = Math.max(pk, v); if (v > 0.001) { if (a < 0) a = i; z = i; } }
  for (let i = a; i <= z; i++) q += d[i] * d[i];
  return { ms: Math.round((z - a) / 44.1), pk, rms: Math.sqrt(q / (z - a + 1)), end: Math.max(...d.slice(-200).map(Math.abs)) };
}
async function zvuky() {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 }, wait: 600 });
  const R = {}, D = {};
  for (const [n, a] of [...NAMES, ...VAR]) { const k = n + (a ? '-' + a : ''); D[k] = await render(page, [[n, a, 0.005]], 2.8); R[k] = meas(D[k]); }
  const g = 0.126; // špička dárku do K37; hlasitosti ostatních se dál poměřují s ní (nový dárek je o 6 dB tišší)
  for (const k in R) {
    const r = R[k], fan = FAN.includes(k);
    ok(`zvuk ${k}: slyšet, doznělý, špička nejvýš 1,5× původní dárek`, r.pk > 0.003 && r.end < 0.002 && r.pk <= g * (/^(zap|charge|crash|thunder$)/.test(k) ? 3.3 : fan ? 2 : 1.5) && r.ms < (k === 'finale' ? 2500 : /^thunder/.test(k) ? 2400 : k === 'charge' ? 1400 : fan ? 1700 : 850), r);
  }
  ok('finále: slavnostní fanfára 2–2,5 s', R.finale.ms >= 2000 && R.finale.ms <= 2500, R.finale);
  // K38: dárek = krátké tiché ťuknutí bez horní oktávy, výška stoupá G4–E5
  const dB = (x) => 20 * Math.log10(x), hz = (d) => { let n = 0; const z = []; for (let i = 1; i < d.length; i++) if (d[i - 1] < 0 && d[i] >= 0 && Math.abs(d[Math.min(d.length - 1, i + 20)]) > 0.004) z.push(i - d[i] / (d[i] - d[i - 1])); n = z.length - 1; return (44100 * n) / (z[n] - z[0]); };
  const G9 = []; for (let n = 0; n < 9; n++) { const d = await render(page, [['gift', n, 0.005]], 0.4); G9.push(Object.assign(meas(d), { hz: Math.round(hz(d)) })); }
  ok('dárek: o 3,5–5 dB tišší než dřív (0,117–0,126), 60–70 ms', G9.every((r) => dB(r.pk / 0.122) < -3.5 && dB(r.pk / 0.122) > -5 && r.ms >= 60 && r.ms <= 70), G9);
  ok('dárek: výška stoupá G4–A4–H4–D5–E5 a dál nejde', [392, 440, 494, 587, 659, 659, 659, 659, 659].every((f, i) => Math.abs(G9[i].hz - f) < f * 0.012), G9.map((r) => r.hz));
  const okt = await page.evaluate(async () => { const S = window.__fx.SFX, n = [], c = new OfflineAudioContext(1, 4410, 44100), o0 = c.createOscillator.bind(c); c.createOscillator = () => (n.push(1), o0()); S._snd.gift(c, c.destination, 0, 0); return n.length; });
  ok('dárek: jediný tón, bez horní oktávy', okt === 1, okt);
  ok('vyzvednutí: do 0,45 s, tišší než fanfáry i nákup', R.claim.ms <= 450 && R.claim.ms > 250 && R.claim.pk < R.buy.pk, R.claim);
  // K46: odměny rychle za sebou – nový zvuk utne doznívající, špička nejvýš o 1 dB nad jedním vyzvednutím
  const cl2 = (dts) => page.evaluate(async (dts) => {
    const c = new OfflineAudioContext(1, Math.ceil(44100 * 4), 44100), S = window.__fx.SFX, o = S._chain(c), z = c.createConstantSource();
    z.offset.value = 1e-6; z.connect(o); z.start();
    let b = null, t = 1.505; dts.forEach((dt, i) => { t += dt; b = S._claim(c, o, t, i, b); });
    const d = (await c.startRendering()).getChannelData(0).slice(66150); return d.reduce((q, v) => Math.max(q, Math.abs(v)), 0);
  }, dts);
  const c1 = await cl2([0]), C2 = {}; for (const dt of [0.09, 0.1, 0.15, 0.2, 0.3, 0.5]) C2[dt] = +dB((await cl2([0, dt])) / c1).toFixed(2); C2.petkrat = +dB((await cl2([0, 0.1, 0.1, 0.1, 0.1])) / c1).toFixed(2);
  ok('vyzvednutí 2× (90–500 ms) i 5× po sobě: špička nejvýš o 1 dB nad jedním', Object.values(C2).every((v) => v <= 1), C2); console.log('     ' + JSON.stringify(C2));
  ok('průlet střely: velmi tichý (aspoň 4 dB pod novým dárkem), do 0,35 s', dB(R.whoosh.pk / R.gift.pk) < -4 && R.whoosh.ms <= 350, R.whoosh);
  ok('časté zvuky (dárek, řada, komín, bonusy, štít, těsně) tišší než úsek, rekord, kapitola a finále', Math.max(...['gift', 'row', 'del', 'pu', 'pu-mag', 'pu-x2', 'pu-sled', 'pu-shield', 'hit', 'near', 'whoosh', 'claim'].map((k) => R[k].pk)) < Math.min(...['sec', 'record', 'chapter', 'finale'].map((k) => R[k].pk)), R);
  ok('výstraha: špička 4–5,2 dB nad původní (0,066)', dB(R.warn.pk / 0.066) > 4 && dB(R.warn.pk / 0.066) < 5.2, R.warn);
  // K43: blesk a hrom
  ok('úder blesku (K67): do 0,25 s, ostrý – nejhlasitější špička ve hře', R.zap.ms <= 250 && R.zap.pk > R.crash.pk && R.zap.pk < 0.45, R.zap);
  ok('hrom (K67): 1,8–2,4 s s dozvukem, špička nejvýš o 5 dB nad pádem', R.thunder.ms >= 1800 && R.thunder.ms <= 2400 && dB(R.thunder.pk / R.crash.pk) <= 5, [R.thunder, R.crash]);
  ok('vzdálené zahřmění: aspoň 8 dB pod hromem', dB(R['thunder-0.3'].pk / R.thunder.pk) < -8, R['thunder-0.3']);
  { const L4 = []; for (let i = 0; i < 4; i++) L4.push(['zap', 0, 0.1 + i * 1.6], ['thunder', 0, 0.1 + i * 1.6]); const p4 = meas(await render(page, L4, 8.5)).pk; ok('vlna čtyř blesků: souběh nepřebudí výstup (do 0,6)', p4 < 0.6, p4); }
  // vše za sebou
  const len = {}; for (const k in R) len[k] = R[k].ms / 1000;
  const L = []; let t = 0.1;
  for (let i = 0; i < 6; i++) L.push(['gift', i, t + i * 0.16]);
  t += 5 * 0.16 + len.gift + 0.6;
  for (const [n] of NAMES.slice(1)) { L.push([n, undefined, t]); t += len[n] + 0.6; }
  const all = await render(page, L, t);
  // nejhustší běžný souběh: dárky po 40 ms, řada, bonus, komín a úsek naráz
  const bu = []; for (let i = 0; i < 12; i++) bu.push(['gift', i, 0.01 + i * 0.041]);
  bu.push(['row', 0, 0.3], ['pu', 'x2', 0.3], ['del', 0, 0.3], ['sec', 0, 0.3]);
  const bp = meas(await render(page, bu, 2)).pk;
  ok('souběh mnoha zvuků nepřebudí (špička pod 0,5)', bp < 0.5, bp);
  // hra: omezení četnosti a vypnutá raketa
  await page.mouse.click(5, 5); await page.waitForTimeout(300);
  const q = await page.evaluate(async () => {
    const S = window.__fx.SFX, T = window.__t, cnt = {};
    for (const k in S.rec.REC) S.rec.sel[k] = ''; // počítají se tónové zvuky, vybrané nahrávky (K64) vypnout
    for (const n in S._snd) { const f = S._snd[n]; S._snd[n] = (...a) => { cnt[n] = (cnt[n] || 0) + 1; return f(...a); }; }
    const t0 = performance.now();
    while (performance.now() - t0 < 1000) { for (const n of ['row', 'near', 'warn', 'click', 'hit', 'gift', 'zap', 'thunder']) S.play(n); await new Promise((r) => setTimeout(r, 5)); }
    const c1 = Object.assign({}, cnt);
    for (const n in cnt) delete cnt[n];
    await new Promise((r) => setTimeout(r, 1100));
    for (const n in S._snd) { S.play(n); await new Promise((r) => setTimeout(r, 160)); }
    const c2 = Object.assign({}, cnt);
    T.start(); T.hold(true); await new Promise((r) => setTimeout(r, 300));
    return { c1, c2, n: Object.keys(S._snd).length, thr: S._thr(), st: T.state().st };
  });
  ok('každý z 23 zvuků jde ve hře přehrát', q.n === 23 && Object.keys(q.c2).length === 23, q.c2);
  ok('omezení četnosti (dárek ≤ 9/s, řada ≤ 4/s, varování ≤ 3/s, úder ≤ 3/s, hrom 1× za 1,5 s, tiché zvuky ustoupí)', q.c1.gift >= 6 && q.c1.gift <= 9 && q.c1.row <= 4 && q.c1.warn <= 3 && q.c1.zap <= 3 && q.c1.thunder === 1 && !q.c1.near && !q.c1.click, q.c1);
  ok('raketa nehučí', q.thr === false && q.st === 'play', q);
  ok('zvuky: bez chyb na stránce', !errs.length, errs);
  await browser.close();
  if (OUT) {
    fs.mkdirSync(OUT, { recursive: true });
    const mx = 0.8 / Math.max(...Object.values(R).map((r) => r.pk)); // všechny WAV zesílené stejně, poměry zůstávají
    const cut = (d, ms) => d.slice(0, Math.min(d.length, Math.round((ms + 60) * 44.1)));
    for (const k in D) fs.writeFileSync(path.join(OUT, k + '.wav'), wav(cut(D[k], R[k].ms).map((v) => v * mx), 44100));
    fs.writeFileSync(path.join(OUT, 'vse.wav'), wav(all.map((v) => v * mx), 44100));
    let m = '| zvuk | délka ms | špička | × dárek | RMS |\n|---|---|---|---|---|\n';
    for (const k in R) m += `| ${k} | ${R[k].ms} | ${R[k].pk.toFixed(3)} | ${(R[k].pk / R.gift.pk).toFixed(2)} | ${R[k].rms.toFixed(3)} |\n`;
    fs.writeFileSync(path.join(OUT, 'zvuky.md'), m + `\nWAV jsou proti hře zesílené ${mx.toFixed(2)}×.\n`);
    console.log(m);
  }
}

// ---------- B) hudba (přes http, jako naostro)
async function hudba() {
  const F = {}; for (const k in HZ) F[k] = tonWav(HZ[k], 5);
  const req = [], miss = new Set();
  const srv = http.createServer((q, r) => {
    const u = q.url.split('?')[0], m = u.match(/^\/hudba\/(\w+)\.mp3$/);
    if (m) {
      req.push(m[1]);
      if (miss.has(m[1]) || !F[m[1]]) { r.writeHead(404); return r.end(); }
      const b = F[m[1]], g = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = g ? +g[1] : 0, z = g && g[2] ? +g[2] : b.length - 1;
      r.writeHead(g ? 206 : 200, Object.assign({ 'Content-Type': 'audio/wav', 'Accept-Ranges': 'bytes', 'Content-Length': z - a + 1 }, g ? { 'Content-Range': `bytes ${a}-${z}/${b.length}` } : {}));
      return r.end(b.subarray(a, z + 1));
    }
    const f = path.join(DIR, u === '/' ? 'hra.html' : path.normalize(u));
    if (!f.startsWith(DIR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let b = fs.readFileSync(f);
    if (/hra\.html$/.test(f)) b = Buffer.from(b.toString('utf8').replace(/location\.protocol === "file:"/g, 'true')); // zkušební háčky i přes http
    r.writeHead(200, { 'Content-Type': /html$/.test(f) ? 'text/html; charset=utf-8' : /js$/.test(f) ? 'text/javascript' : 'application/octet-stream' });
    r.end(b);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const ORG = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=user-gesture-required'] });
  async function game(ls) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route((u) => u.origin !== ORG && /^http/.test(u.protocol), (r) => r.abort());
    await ctx.addInitScript((ls) => {
      sessionStorage.setItem('gy-user-test', JSON.stringify({ sid: 'T-host', name: 'Host', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
      for (const k in ls) if (localStorage.getItem('xm:T-host:' + k) == null) localStorage.setItem('xm:T-host:' + k, JSON.stringify(ls[k]));
      const res = { data: null, error: null }, mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'then' ? (f) => Promise.resolve(res).then(f) : k === 'catch' || k === 'finally' ? () => Promise.resolve(res) : mk()), apply: () => mk() });
      window.supabase = { createClient: () => mk() };
      // odposlech všeho, co jde do reproduktoru
      const c0 = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (d, ...a) {
        if (d instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext)) { const c = this.context; if (!c.__an) { c.__an = c.createAnalyser(); c.__an.fftSize = 8192; c.__an.smoothingTimeConstant = 0; c0.call(c.__an, d); window.__an = c.__an; } return c0.call(this, c.__an, ...a); }
        return c0.call(this, d, ...a);
      };
      window.__lvl = () => { const A = window.__an; if (!A) return {}; const f = new Float32Array(A.frequencyBinCount), o = {}; A.getFloatFrequencyData(f); for (const [k, h] of [['menu', 300], ['les', 400], ['mesto', 500], ['mraky', 600], ['pol', 700]]) o[k] = Math.round(Math.max(...f.slice(Math.round((h / A.context.sampleRate) * 8192) - 1, Math.round((h / A.context.sampleRate) * 8192) + 2))); return o; };
    }, Object.assign({ tv: 3, fl: 1, intro: 1, tut: 3 }, ls || {}));
    const page = await ctx.newPage(), errs = [], neterr = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') (/net::ERR|Failed to load resource/.test(m.text()) ? neterr : errs).push(m.text() + ' ' + (m.location().url || '')); });
    await page.goto(ORG + '/hra.html'); await page.waitForTimeout(900);
    return { ctx, page, errs, neterr, mu: () => page.evaluate(() => Object.assign(window.__fx.SFX._mu(), { lvl: window.__lvl() })) };
  }
  // čeká ms skutečného času a zároveň stejně dlouho v čase přehrávače (na vytíženém stroji se časovače opožďují); přehrávač, který stojí, se nečeká
  const W = async (p, ms) => { const a = await p.evaluate(() => window.__fx.SFX._mu()).catch(() => null); await p.waitForTimeout(ms); if (a && a.on) await p.waitForFunction(([c, ms]) => { const m = window.__fx.SFX._mu(); return !m.on || m.clk - c >= ms / 1000; }, [a.clk, ms], { polling: 15, timeout: 60000 }); }, on = (m, k) => m.els.some((e) => e.k === k && e.playing && e.v > 0), full = (m, k) => m.els.some((e) => e.k === k && e.playing && e.v > 0.99);
  const naMenu = (p) => p.waitForFunction(() => window.__fx.SFX._mu().want === 'menu', null, { polling: 20, timeout: 60000 }); // čas po pádu běží v čase hry
  const sil = (m) => m.els.every((e) => !e.playing || e.v === 0);

  // K55: každý přechod hry. Po kliknutí se 30× za s čte hlasitost; hudba nesmí nikde zmizet a do 1,5 s musí hrát správná skladba
  async function prechody() {
    const G = await game({ sec: 12, pas: 4, yr: 2, bank: 5000, fl: 30 }), p = G.page;
    await p.mouse.click(5, 5); await p.waitForTimeout(50); await W(p, 3200);
    await p.evaluate(() => { const mu = window.__fx.SFX._mu; window.__R = []; setInterval(() => { const m = mu(); window.__R.push([performance.now(), Math.sqrt(m.els.reduce((q, e) => q + (e.playing ? e.gl * e.gl : 0), 0)) / 0.131, m.els.filter((e) => e.playing && e.v > 0.05).map((e) => e.k).join('+'), Math.max(0, ...m.els.filter((e) => e.k === 'menu').map((e) => e.t))]); }, 33); });
    // f = co se stane, k = co má hrát, min = nejnižší přípustná hlasitost po celou dobu
    const krok = async (nm, f, k, min, ms) => {
      await p.evaluate(() => (window.__R.length = 0)); await f(); await W(p, ms || 1500);
      const r = await p.evaluate(() => window.__R), m = await G.mu(), lo = Math.min(...r.map((x) => x[1]));
      ok(`přechod ${nm}: hraje ${k}, nikdy ticho`, m.want === k && on(m, k) && m.els.find((e) => e.k === k).gl > 0.02 && lo >= min, { lo, want: m.want, els: m.els, r: r.filter((_, i) => i % 6 === 0).map((x) => [+x[1].toFixed(2), x[2]]) }); return r;
    };
    // všechna tlačítka menu, která nespouštějí let ani neopouštějí stránku
    const S = await p.evaluate(() => [...document.querySelectorAll('.ak-st button, .ak-st [role=button]')].filter((b) => b.offsetParent && !b.disabled && !b.matches('#go, #akFs, [data-tg]')).map((b, i) => { b.dataset.k55 = i; return b.id ? '#' + b.id : (b.getAttribute('aria-label') || b.textContent || b.className).trim().slice(0, 24); }));
    let seen = 0, bad = [], url = p.url();
    for (let i = 0; i < S.length; i++) {
      await p.evaluate(() => { window.__R.length = 0; });
      const q = await p.evaluate(async (i) => { const W = (t) => new Promise((r) => setTimeout(r, t)), T = window.__t, L = [...document.querySelectorAll('.ak-st button, .ak-st [role=button]')].filter((b) => b.offsetParent && !b.disabled && !b.matches('#go, #akFs, [data-tg]')), b = L[i]; if (!b) return null; b.click(); await W(350); const st = T.g().st, x = document.querySelector('.svx'); if (st === 'menu' && x) { x.click(); await W(250); } if (st !== 'menu') return st; T.menu(); await W(150); return 'menu'; }, i);
      const r = await p.evaluate(() => window.__R);
      if (q === 'menu') { seen++; if (!r.every((x) => x[1] > 0.97 && x[2] === 'menu') || r.some((x, j) => j && x[3] < r[j - 1][3] - 0.01)) bad.push([S[i], r.map((x) => [+x[1].toFixed(2), x[2], +x[3].toFixed(1)]).slice(0, 8)]); }
      else if (q) { await p.evaluate(() => window.__t.menu()); await W(p, 3500); }
    }
    ok(`menu: ${seen} tlačítek tam a zpět, hudba menu hraje souvisle na plnou hlasitost`, seen >= 6 && !bad.length && p.url() === url, [S, bad]); console.log('     ' + S.join(' | '));
    const go = (o) => () => p.evaluate((o) => { const T = window.__t; window.__god = true; T.pause(false); T.set('yPick', !!o.yr); if (o.yr) T.set('yr', o.yr); else T.sec(0); T.start(); }, o || {}), kap = (n) => () => p.evaluate((n) => { window.__t.setT(119.5); }, n);
    await krok('menu → let', go(), 'les', 0.6, 1500); await W(p, 1500);
    await krok('pauza', () => p.evaluate(() => window.__t.pause(true)), 'les', 0.3);
    await krok('pauza → let', () => p.evaluate(() => window.__t.pause(false)), 'les', 0.3);
    await krok('pád', async () => { await p.evaluate(() => { window.__god = false; window.__t.n8die(); }); await naMenu(p); }, 'menu', 0.3);
    await W(p, 3000);
    await krok('obrazovka po letu → Znovu', go(), 'les', 0.6); await W(p, 1500);
    await p.evaluate(() => { window.__god = false; window.__t.n8die(); }); await W(p, 400);
    { const r = await krok('rychlé Znovu', go(), 'les', 0.45); ok('rychlé Znovu: menu se vůbec neozve', r.every((x) => !/menu/.test(x[2])), r.map((x) => x[2])); }
    await krok('pauza a z ní Menu', () => p.evaluate(async () => { window.__t.pause(true); await new Promise((r) => setTimeout(r, 700)); document.querySelector('#pzM').click(); }), 'menu', 0.3, 2600); await W(p, 1500);
    await p.evaluate(() => { const T = window.__t; T.csForce(1); T.sec(0); T.set('yPick', false); window.__god = true; T.start(); }); await W(p, 2500);
    await krok('konec kapitoly: scéna', async () => { await p.evaluate(() => window.__t.setT(119.7)); await p.waitForFunction(() => window.__t.scT().st === 'pdone', null, { polling: 20, timeout: 180000 }); }, 'les', 0.45);
    await krok('scéna → obrazovka po letu', () => p.waitForFunction(() => window.__t.scT().st === 'dead', null, { polling: 20, timeout: 180000 }), 'menu', 0.35, 2600); await W(p, 1500);
    await krok('rok 2', go({ yr: 2 }), 'les', 0.6); await W(p, 1500);
    for (const k of ['mesto', 'mraky', 'pol']) { await krok('kapitola → ' + k, async () => { await kap()(); await p.waitForFunction((k) => window.__fx.SFX._mu().want === k, k, { polling: 20, timeout: 60000 }); }, k, 0.6); await W(p, 2300); }
    // návrat z pozadí
    const hid = (v) => p.evaluate((v) => { Object.defineProperty(document, 'hidden', { get: () => v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
    const t0 = (await G.mu()).els.find((e) => e.k === 'pol').t; await hid(true); await W(p, 1500); await hid(false); await W(p, 1500); let m = await G.mu();
    ok('návrat z pozadí: stejná skladba od stejného místa, do 1,5 s slyšet', on(m, 'pol') && m.els.find((e) => e.k === 'pol').gl > 0.02 && m.els.find((e) => e.k === 'pol').t >= t0 && m.els.find((e) => e.k === 'pol').t < t0 + 3, [t0, m]);
    // výstup přerušený systémem (hovor na iPhonu): probudí se sám nebo dotykem
    await p.evaluate(() => window.__an.context.suspend()); await W(p, 1500);
    ok('přerušený zvukový výstup se sám probudí', (await p.evaluate(() => window.__an.context.state)) === 'running');
    await p.evaluate(() => window.__fx.SFX.setMusic(false)); await W(p, 700); await p.evaluate(() => window.__fx.SFX.setMusic(true)); await W(p, 1500); m = await G.mu();
    ok('vypnout a zapnout hudbu: do 1,5 s hraje', m.els.some((e) => e.playing && e.k === m.want && e.gl > 0.02), m);
    ok('přechody: bez chyb na stránce', !G.errs.length, G.errs);
    await G.ctx.close();
  }
  let G = await game(), m;
  ok('před dotykem: nic nehraje a nic se nestahuje', (m = await G.mu()).els.length === 0 && !req.length, [m, req]);
  await G.page.mouse.click(5, 5); await G.page.waitForTimeout(50); await G.page.waitForFunction(() => window.__fx.SFX._mu().els.some((e) => e.k === 'menu' && e.playing && e.v > 0.99), null, { polling: 15, timeout: 8000 }).catch(() => {}); m = await G.mu();
  ok('po dotyku hraje menu a je opravdu slyšet', full(m, 'menu') && m.lvl.menu > -40 && m.lvl.les < -70, m);
  ok('stažené je jen menu', new Set(req).size === 1 && req[0] === 'menu', req);
  // smyčka 5s skladby: hlasitost nesmí nikdy spadnout k nule
  const lo = await G.page.evaluate(async () => { let a = 9, n = 0, w = false; const t0 = performance.now(); while (performance.now() - t0 < 6000) { const e = window.__fx.SFX._mu().els, s = Math.sqrt(e.reduce((q, x) => q + (x.playing ? Math.sin((x.v * Math.PI) / 2) ** 2 : 0), 0)); a = Math.min(a, s); const b = e.filter((x) => x.playing && x.v > 0).length > 1; if (b && !w) n++; w = b; await new Promise((r) => setTimeout(r, 30)); } return [a, n]; });
  ok('skladba se opakuje sama, bez propadu hlasitosti', lo[0] > 0.8 && lo[1] >= 1, lo);
  await G.ctx.close(); for (const k in HZ) F[k] = tonWav(HZ[k], 40);
  G = await game(); await G.page.mouse.click(5, 5); await G.page.waitForTimeout(50); await W(G.page, 1500);
  // let: les, pauza, druhá kapitola
  const start = (o) => G.page.evaluate((o) => { const T = window.__t; window.__god = true; if (o.yr) { T.set('yr', o.yr); T.set('yPick', true); } else T.set('yPick', false); T.pause(false); T.start(); }, o || {});
  await start(); await W(G.page, 2300); m = await G.mu();
  ok('let v lese: hraje les, menu ztichlo', m.want === 'les' && full(m, 'les') && !on(m, 'menu') && m.lvl.les > -40, m);
  await G.page.evaluate(() => window.__t.pause(true)); await W(G.page, 1500); m = await G.mu();
  ok('pauza: les hraje dál, jen ztlumeně (35 %)', full(m, 'les') && Math.abs(m.els.find((e) => e.k === 'les').dk - 0.35) < 0.01, m);
  await G.page.evaluate(() => window.__t.pause(false)); await W(G.page, 900); m = await G.mu();
  ok('po pauze hraje les dál', full(m, 'les') && m.els.find((e) => e.k === 'les').dk > 0.85, m);
  // pád → ticho → menu; rychlé Znovu pokračuje
  const die = () => G.page.evaluate(() => { window.__god = false; window.__t.n8die(); });
  await die(); await W(G.page, 500); m = await G.mu();
  ok('po pádu se les ztlumuje, menu ještě ne', m.els.some((e) => e.k === 'les' && e.playing && e.dk < 0.8 && e.dk >= 0.5) && !on(m, 'menu'), m);
  await start(); await W(G.page, 1700); m = await G.mu();
  ok('rychlé Znovu: les hraje dál, od místa, kde byl', full(m, 'les') && m.els.filter((e) => e.playing && e.v > 0).length === 1 && m.els.find((e) => e.k === 'les').t > 3 && !on(m, 'menu'), m);
  await die(); await naMenu(G.page); await W(G.page, 3000); m = await G.mu();
  ok('po pádu plynule přejde do menu', full(m, 'menu') && !on(m, 'les'), m);
  // skrytá karta
  const hid = (v) => G.page.evaluate((v) => { Object.defineProperty(document, 'hidden', { get: () => v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  await hid(true); m = await G.mu();
  ok('skrytá karta: ticho hned', sil(m) && !m.on, m);
  await hid(false); await W(G.page, 900); m = await G.mu();
  ok('po návratu na kartu hraje dál', full(m, 'menu'), m);
  // vypnutí a zapnutí v nastavení
  await G.page.evaluate(() => window.__fx.SFX.setMusic(false)); await W(G.page, 900); m = await G.mu();
  ok('vypnutá hudba: ticho a přehrávač stojí', sil(m) && !m.on, m);
  await G.page.evaluate(() => window.__fx.SFX.setMusic(true)); await W(G.page, 900); m = await G.mu();
  ok('zapnutá hudba: hraje dál', full(m, 'menu'), m);
  ok('hudba: bez chyb na stránce', !G.errs.length, G.errs);
  await G.ctx.close();

  // K87: Rudý měsíc má od K82 kapitolu 30 s a kolo 2 min. Skladba se drží celé kolo (kolo 1 les, 2 mesto, 3 mraky, 4 pol, 5 zase les)
  // a mění se jen na hranici kola prolnutím 3 s. Dřív tu kontrola skákala na 118,8 s kapitoly (stará délka 120 s) a čekala změnu s kapitolou.
  // Po celou dobu se 30× za s zapisuje [kolo, kapitola, [skladba, hlasitost]…], takže se hlídá celý průběh, ne jen okamžiky.
  async function rudy(G) {
    const p = G.page, nm = 'Rudý měsíc';
    await p.evaluate(() => { window.__R = []; window.__ri = setInterval(() => { const k = window.__t.k21(), m = window.__fx.SFX._mu(); window.__R.push([k.k, k.pas, m.want, m.els.filter((e) => e.playing && e.v > 0).map((e) => [e.k, +e.v.toFixed(3)]), m.clk]); }, 33); });
    const cut = () => p.evaluate(() => window.__R.splice(0));
    const kde = () => p.evaluate(() => { const k = window.__t.k21(); return [k.k, k.pas]; });
    // skok těsně před konec kapitoly a čekání, až hra přejde do další (za vlny blesků čas kapitoly stojí → počká se)
    const hop = async (T) => { const a = await kde(); await p.waitForFunction(([a, T]) => { const k = window.__t.k21(); if (k.k !== a[0] || k.pas !== a[1]) return true; if (k.t < T) window.__t.setT(T); return false; }, [a, T], { polling: 30, timeout: 90000 }); };
    const jen = (R, k) => R.length > 5 && R.every((r) => r[2] === k && r[3].length === 1 && r[3][0][0] === k && r[3][0][1] > 0.99);
    // rozbor prolnutí A → B ze záznamu: délka souběhu, nejtišší místo, tři skladby naráz, useknutí
    const mix = (R, A, B) => {
      const two = R.filter((r) => r[3].length > 1), g = (v) => Math.sin((v * Math.PI) / 2);
      let cutV = 0; for (let i = 1; i < R.length; i++) for (const [k, v] of R[i - 1][3]) if (!R[i][3].some((x) => x[0] === k)) cutV = Math.max(cutV, v);
      return { n: R.length, s: two.length ? +(two[two.length - 1][4] - two[0][4]).toFixed(2) : 0, min: +Math.min(...R.map((r) => Math.sqrt(r[3].reduce((q, x) => q + g(x[1]) ** 2, 0)))).toFixed(2), max: +Math.max(...R.map((r) => Math.sqrt(r[3].reduce((q, x) => q + g(x[1]) ** 2, 0)))).toFixed(2),
        tri: R.filter((r) => r[3].length > 2).length, cizi: R.filter((r) => r[3].some((x) => x[0] !== A && x[0] !== B)).length, cut: +cutV.toFixed(2), ticho: R.filter((r) => !r[3].length).length };
    };
    await cut();
    // kolo 1: přes tři hranice kapitol (les → město → mraky → pól) hraje pořád skladba lesa, sama a naplno
    for (let i = 0; i < 3; i++) { await hop(29.6); await W(p, 1200); }
    let R = await cut(), k = await kde(), m = await G.mu();
    ok(nm + ': kolo 1 – přes tři změny kapitol po 30 s hraje pořád les, sama a naplno', k.join() === '1,3' && jen(R, 'les') && new Set(R.map((r) => r[1])).size === 4, [k, R.length, R.filter((r) => !(r[3].length === 1 && r[3][0][0] === 'les')).slice(0, 5)]);
    // hranice kol 1 → 2 → 3: prolnutí do skladby dalšího kola
    for (let n = 1; n <= 2; n++) {
      const A = KAP[n - 1], B = KAP[n];
      await p.evaluate(() => window.__t.setT(28.8)); await p.waitForFunction((B) => window.__fx.SFX._mu().want === B, B, { polling: 15, timeout: 60000 }); await W(p, 1500); m = await G.mu(); k = await kde();
      ok(`${nm}: kolo ${n} → ${n + 1} = ${A} → ${B}, uprostřed prolnutí znějí obě`, k.join() === (n + 1) + ',0' && m.want === B && on(m, A) && on(m, B), [k, m]);
      await W(p, 2600); m = await G.mu(); R = await cut();
      ok(`${nm}: ${B} hraje sama`, full(m, B) && !on(m, A), m);
      const x = mix(R, A, B);
      console.log('     ' + nm + ' ' + A + ' → ' + B + ': ' + JSON.stringify(x));
      ok(`${nm}: ${A} → ${B} čistě – souběh asi 3 s, žádné ticho, žádná třetí skladba, nic se neutne, síla stálá`, x.s > 2.4 && x.s < 4 && !x.ticho && !x.tri && !x.cizi && x.cut < 0.25 && x.min > 0.85 && x.max < 1.15, x);
      // uvnitř nového kola se s kapitolou zase nic nemění
      await hop(29.6); await W(p, 1500); R = await cut(); k = await kde();
      ok(`${nm}: kolo ${n + 1} – po změně kapitoly hraje dál ${B}, sama`, k.join() === (n + 1) + ',1' && jen(R.slice(-30), B) && !R.some((r) => r[3].some((y) => y[0] !== A && y[0] !== B)), [k, R.slice(-3)]);
      for (let i = 0; i < 2; i++) await hop(29.6);
    }
    // kola 4 a 5: pol a pak zase les (dokola)
    for (const [n, B] of [[4, 'pol'], [5, 'les']]) {
      await hop(29.6); await W(p, 4500); m = await G.mu(); k = await kde();
      ok(`${nm}: kolo ${n} hraje ${B}, sama`, k[0] === n && full(m, B) && m.els.filter((e) => e.playing && e.v > 0).length === 1, [k, m]);
      if (n === 4) for (let i = 0; i < 3; i++) await hop(29.6);
    }
    // pád uprostřed kola (kapitola Mraky v kole 5, skladba les): doznívá skladba kola, pak menu; skladba kapitoly (mraky) se neozve
    for (let i = 0; i < 2; i++) await hop(29.6);
    await W(p, 800); await cut(); k = await kde();
    await p.evaluate(() => { window.__god = false; window.__t.set('norev', true); window.__t.n8die(); });
    await naMenu(p); await W(p, 3200); R = await cut(); m = await G.mu();
    const x = mix(R, 'les', 'menu');
    ok(nm + ': pád v kapitole Mraky – doznívá skladba kola (les), pak menu; jiná skladba se neozve', k[1] === 2 && !x.cizi && !x.tri && !x.ticho && full(m, 'menu') && !on(m, 'les'), [k, x, m]);
    await p.evaluate(() => clearInterval(window.__ri));
  }
  await prechody();
  // rok 2: přelet kapitol za letu, a Rudý měsíc
  for (const rm of [false, true]) {
    const nm = rm ? 'Rudý měsíc' : 'rok 2';
    G = await game({ sec: 12, pas: 4, yr: 2 });
    await G.page.mouse.click(5, 5);
    req.length = 0;
    await G.page.evaluate((rm) => { const T = window.__t; window.__god = true; T.pause(false); if (rm) T.k21do.go(); else { T.set('yr', 2); T.set('yPick', true); T.start(); } }, rm);
    await W(G.page, 2500); m = await G.mu();
    ok(nm + ': začíná lesem', full(m, 'les'), m);
    if (rm) { await rudy(G); ok(nm + ': bez chyb', !G.errs.length, G.errs); await G.ctx.close(); continue; }
    for (let p = 0; p < 3; p++) {
      const A = KAP[p], B = KAP[(p + 1) % 4];
      await G.page.evaluate(() => window.__t.setT(118.8)); await G.page.waitForFunction((B) => window.__fx.SFX._mu().want === B, B, { polling: 15, timeout: 60000 }); await W(G.page, 1500); m = await G.mu();
      ok(`${nm}: ${A} → ${B}, uprostřed prolnutí znějí obě`, m.want === B && on(m, A) && on(m, B), m);
      await W(G.page, 2600); m = await G.mu();
      ok(`${nm}: ${B} hraje sama`, full(m, B) && !on(m, A), m);
    }
    ok(nm + ': bez chyb', !G.errs.length, G.errs);
    await G.ctx.close();
  }
  // změna kapitoly přesně během smyčky, a konec skladby během přechodu: žádný skok hlasitosti, na konci hraje jen nová
  for (const k in HZ) F[k] = tonWav(HZ[k], 8);
  G = await game({ sec: 12, pas: 4, yr: 2 }); await G.page.mouse.click(5, 5);
  await G.page.evaluate(() => { const T = window.__t; window.__god = true; T.set('yr', 2); T.set('yPick', true); T.start(); });
  const jmp = await G.page.evaluate(async () => {
    const mu = window.__fx.SFX._mu, w = (f) => new Promise((r) => { const i = setInterval(() => { if (f(mu().els)) { clearInterval(i); r(); } }, 10); });
    await w((e) => e.filter((x) => x.k === 'les' && x.playing && x.v > 0.2).length > 1);
    window.__t.setT(119.95);
    let mx = 0, p = null; const t0 = performance.now();
    while (performance.now() - t0 < 5000) { const e = mu().els; if (p) e.forEach((x, i) => { if (x.k !== p[i].k || (!x.playing && p[i].playing)) mx = Math.max(mx, p[i].v); }); p = e; await new Promise((r) => setTimeout(r, 15)); }
    return mx;
  });
  m = await G.mu();
  ok('změna kapitoly během smyčky: nic se neutne naráz', jmp < 0.25 && m.els.filter((e) => e.playing && e.v > 0).every((e) => e.k === 'mesto'), [jmp, m]);
  await G.ctx.close();
  // K37: skladba, která na konci doznívá do ticha a začíná jinak hlasitě, než končí. Měří se skutečný výstup (RMS) přes celé prolnutí.
  {
    const sr = 22050, n = sr * 16, d = new Float32Array(n); let sd = 7;
    for (let i = 0; i < n; i++) { sd = (sd * 16807) % 2147483647; const t = i / sr; d[i] = (sd / 1073741823.5 - 1) * (t < 6 ? 0.5 : 0.3) * (t > 14.7 ? Math.exp(-(t - 14.7) * 4) : 1); }
    F.menu = wav(d, sr);
    G = await game(); await G.page.mouse.click(5, 5); await G.page.waitForFunction(() => window.__fx.SFX._mu().els.some((e) => e.k === 'menu' && e.playing && e.t > 9.5), null, { polling: 20, timeout: 60000 });
    const L = await G.page.evaluate(async () => {
      const A = window.__an, b = new Float32Array(8192), R = [], t0 = performance.now(); A.fftSize = 8192;
      while (performance.now() - t0 < 12000) { A.getFloatTimeDomainData(b); let q = 0; for (const v of b) q += v * v; const e = window.__fx.SFX._mu().els; R.push([Math.round(performance.now() - t0), 10 * Math.log10(q / 8192), e.filter((x) => x.playing && x.v > 0).length, Math.max(...e.map((x) => x.t))]); await new Promise((r) => setTimeout(r, 40)); }
      return R;
    });
    const i0 = L.findIndex((x) => x[2] > 1), i1 = L.length - 1 - [...L].reverse().findIndex((x) => x[2] > 1), av = (a) => a.reduce((q, x) => q + x[1], 0) / a.length, e = av(L.slice(Math.max(0, i0 - 20), i0)), z = av(L.slice(i1 + 8, i1 + 28)), X = L.slice(i0, i1 + 6).map((x) => x[1]);
    const r = { konec: +e.toFixed(1), zacatek: +z.toFixed(1), min: +Math.min(...X).toFixed(1), max: +Math.max(...X).toFixed(1), ms: L[i1][0] - L[i0][0] };
    console.log('     smyčka, úroveň výstupu v dB: ' + JSON.stringify(r));
    ok('smyčka skladby s doznělým koncem: bez díry i bez hrbolu, prolnutí asi 2 s', i0 > 5 && z - e > 3 && r.min > e - 1 && r.max < z + 1 && r.ms > 1600 && r.ms < 2400, r);
    await G.ctx.close(); for (const k in HZ) F[k] = tonWav(HZ[k], 40);
  }
  // K37: scéna na konci kapitoly – ztlumení, fanfára, přechod do menu; přeskočení zvuky utne
  G = await game(); await G.page.mouse.click(5, 5); await start(); await W(G.page, 2000);
  await G.page.evaluate(() => { const T = window.__t, S = window.__fx.SFX._snd; for (const k in window.__fx.SFX.rec.REC) window.__fx.SFX.rec.sel[k] = ''; window.__log = []; for (const n in S) { const f = S[n]; S[n] = (...a) => { window.__log.push([n, T.scT().st, +T.scT().homeT.toFixed(2)]); return f(...a); }; } T.csForce(1); T.setT(119.5); });
  await G.page.waitForFunction(() => window.__t.scT().st === 'pdone', null, { polling: 20, timeout: 180000 }); await W(G.page, 1400); m = await G.mu();
  const les = (m) => m.els.find((e) => e.k === 'les') || {}, g0 = 0.131;
  ok('scéna: skladba kapitoly hraje dál, ztlumená na polovinu', m.want === 'les' && full(m, 'les') && Math.abs(les(m).dk - 0.5) < 0.01 && Math.abs(les(m).gl - g0 / 2) < 0.002 && !on(m, 'menu'), m);
  await G.page.waitForFunction(() => window.__t.scT().st === 'dead', null, { polling: 20, timeout: 180000 }); await W(G.page, 900); m = await G.mu();
  ok('konec scény: menu nabíhá, skladba kapitoly doznívá a nezesílí', m.want === 'menu' && on(m, 'menu') && on(m, 'les') && les(m).dk === 0.5 && les(m).gl < g0 / 2, m);
  await W(G.page, 2600); m = await G.mu();
  ok('po scéně hraje menu v plné hlasitosti', full(m, 'menu') && !on(m, 'les') && Math.abs(m.els.find((e) => e.k === 'menu').gl - g0) < 0.002, m);
  let lg = await G.page.evaluate(() => window.__log.filter((x) => /^k|chapter|finale/.test(x[0])));
  ok('zvuky scény opravdu zazní a fanfára až na konci', lg.map((x) => x[0]).filter((x, i, a) => x !== a[i - 1]).join() === 'kfly,klaugh,kfall,kfly,kfall,chapter' && lg.filter((x) => x[0] === 'kfall').length === 5 && lg[lg.length - 1][2] >= 6, lg);
  // přeskočení uprostřed smíchu (hudba vypnutá, měří se výstup efektů)
  await G.page.evaluate(() => { window.__fx.SFX.setMusic(false); const T = window.__t; T.sec(0); T.start(); T.csForce(2); T.setT(119.5); window.__log.length = 0; });
  const cut = await G.page.evaluate(async () => {
    const T = window.__t, w = (f) => new Promise((r) => { const i = setInterval(() => { if (f()) { clearInterval(i); r(); } }, 5); }), A = window.__an, b = new Float32Array(1024); A.fftSize = 1024;
    const pk = () => { A.getFloatTimeDomainData(b); return Math.max(...b.map(Math.abs)); }, st = () => window.__fx.SFX;
    st()._snd.chapter = () => window.__log.push(['chapter', T.scT().st]); // fanfáru jen zapsat, ať neruší měření
    await w(() => window.__log.some((x) => x[0] === 'klaugh')); let a = 0; for (let i = 0; i < 40 && a < 0.03; i++) { await new Promise((r) => setTimeout(r, 15)); a = Math.max(a, pk()); } await w(() => T.scT().homeT > 0.4 || T.scT().st !== 'pdone'); /* krátká scéna jde přeskočit až po 0,35 s */ T.csTap(); const t0 = performance.now(), R = [];
    while (performance.now() - t0 < 450) { R.push([Math.round(performance.now() - t0), +pk().toFixed(4)]); await new Promise((r) => setTimeout(r, 20)); }
    return { a, R, log: window.__log };
  });
  ok('přeskočená scéna: zvuk měkce zmizí do 0,3 s, fanfára zazní', Math.max(cut.a, ...cut.R.map((x) => x[1])) > 0.02 && cut.R.filter((x) => x[0] > 300).every((x) => x[1] < 0.003) && cut.log.filter((x) => x[0] === 'chapter').length === 1, cut);
  // vypnutý zvuk: ve scéně nic
  await G.page.evaluate(() => { window.__fx.SFX.setSound(false); const T = window.__t; T.sec(0); T.start(); T.csForce(2); T.setT(119.5); window.__log.length = 0; });
  await G.page.waitForFunction(() => window.__t.scT().st === 'dead', null, { polling: 20, timeout: 180000 }); m = await G.mu();
  ok('vypnutý zvuk i hudba: scéna je úplně tichá', !(await G.page.evaluate(() => window.__log.length)) && sil(m), m);
  ok('scény: bez chyb na stránce', !G.errs.length, G.errs);
  await G.ctx.close();
  // K32: začátek prolnutí sedí na hranici kapitoly
  G = await game({ sec: 12, pas: 4, yr: 2 }); await G.page.mouse.click(5, 5);
  await G.page.evaluate(() => { const T = window.__t; window.__god = true; T.set('yr', 2); T.set('yPick', true); T.start(); }); await W(G.page, 2500);
  const lag = await G.page.evaluate(async () => {
    const T = window.__t, mu = window.__fx.SFX._mu, R = [];
    for (let p = 0; p < 3; p++) {
      T.setT(116); let a = 0; const n = ['mesto', 'mraky', 'pol'][p];
      await new Promise((r) => { const i = setInterval(() => { const now = performance.now(), e = mu().els.find((x) => x.k === n); if (!a && T.g().pas === p + 1) a = now; if (e && e.playing && e.v > 0) { R.push(a ? Math.round(now - a) : -1); clearInterval(i); r(); } }, 4); });
      await new Promise((r) => setTimeout(r, 3500));
    }
    return R;
  });
  console.log('     začátek prolnutí po hranici kapitoly (ms): ' + lag);
  ok('přechod bez brány: prolnutí začne na hranici kapitoly (do 0,25 s, ne dřív)', lag.every((x) => x >= 0 && x < 250), lag);
  await G.ctx.close();
  // chybějící soubory
  for (const k in HZ) miss.add(k);
  G = await game(); req.length = 0;
  await G.page.mouse.click(5, 5); await G.page.waitForTimeout(50); await W(G.page, 2500); await start(); await W(G.page, 2500); m = await G.mu();
  ok('chybějící soubory: hra běží, ticho, bez chyb skriptu', !G.errs.length && sil(m) && m.bad.length === 2 && (await G.page.evaluate(() => window.__t.state().st)) === 'play', [m, G.errs]);
  ok('chybějící soubor se zkouší jen jednou', req.length <= 4, req);
  console.log('     výpis prohlížeče o nenalezeném souboru: ' + G.neterr.filter((x) => /hudba/.test(x)).length + '×');
  await G.ctx.close(); miss.clear();
  // jen les chybí → po návratu menu zase hraje
  miss.add('les'); G = await game(); await G.page.mouse.click(5, 5); await G.page.waitForTimeout(50); await W(G.page, 3000); await start(); await W(G.page, 2500); m = await G.mu();
  ok('chybí jen les: za letu místo ticha hraje dál menu', full(m, 'menu'), m);
  await die(); await naMenu(G.page); await W(G.page, 3000); m = await G.mu();
  ok('chybí jen les: po pádu zase hraje menu', full(m, 'menu'), m);
  await G.ctx.close(); miss.clear();
  // hudba vypnutá od začátku
  G = await game({ 'santa-mus': false }); await G.page.evaluate(() => 0); req.length = 0;
  await G.page.evaluate(() => window.__fx.SFX.setMusic(false)); await G.page.mouse.click(5, 5); await start(); await W(G.page, 1500); m = await G.mu();
  ok('hudba vypnutá od začátku: nic nehraje ani se nestahuje', !m.els.length && !req.length, [m, req]);
  await G.ctx.close();
  await browser.close(); srv.close();
}
// CAST=hudba = jen hudba, CAST=zvuky = jen zvuky
(async () => { if (process.env.CAST !== 'hudba') await zvuky(); if (process.env.CAST !== 'zvuky') await hudba(); console.log(`${nOk} OK, ${nBad} selhalo`); process.exit(nBad ? 1 : 0); })();
