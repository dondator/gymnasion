// K49: Nastavení – hlasitost hudby a zvuků zvlášť, tři stupně grafiky, celá obrazovka, úvodní stránka, odhlášení.
//   node test49.js     OUT=složka = navíc snímky nastaveni-<menu|pauza|odhlasit>-<pc|tl|sm|tp>.png
// Běží přes místní http server; hudba = zkušební tón 440 Hz. Hlasitost se měří na výstupu do reproduktoru, ne jen v proměnných.
const { DIR } = require('./h.js');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const http = require('http'), fs = require('fs'), path = require('path'), OUT = process.env.OUT;
let bad = 0, n = 0;
const ok = (t, c, x) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); };
const wav = (() => { const r = 8000, L = r * 60, b = Buffer.alloc(44 + L * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + L * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(r, 24); b.writeUInt32LE(r * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(L * 2, 40); for (let i = 0; i < L; i++) b.writeInt16LE(Math.round(16000 * Math.sin((2 * Math.PI * 440 * i) / r)), 44 + i * 2); return b; })();
const VP = { pc: [{ width: 1280, height: 720 }], tl: [{ width: 844, height: 390 }, 1], sm: [{ width: 667, height: 375 }, 1], tp: [{ width: 390, height: 844 }, 1] };
(async () => {
  const srv = http.createServer((q, r) => {
    const u = q.url.split('?')[0];
    if (/\.mp3$/.test(u)) {
      const g = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = g ? +g[1] : 0, z = g && g[2] ? +g[2] : wav.length - 1;
      r.writeHead(g ? 206 : 200, Object.assign({ 'Content-Type': 'audio/wav', 'Accept-Ranges': 'bytes', 'Content-Length': z - a + 1 }, g ? { 'Content-Range': `bytes ${a}-${z}/${wav.length}` } : {}));
      return r.end(wav.subarray(a, z + 1));
    }
    const f = u === '/js/sb.js' && !fs.existsSync(path.join(DIR, 'js')) ? path.join(DIR, '../js/sb.js') : path.join(DIR, path.normalize(u));
    if (/\.\./.test(u) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let b = fs.readFileSync(f);
    if (/hra\.html$/.test(f)) b = Buffer.from(b.toString('utf8').replace(/location\.protocol === "file:"/g, 'true'));
    r.writeHead(200, { 'Content-Type': /html$/.test(f) ? 'text/html; charset=utf-8' : /js$/.test(f) ? 'text/javascript' : 'application/octet-stream' }); r.end(b);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const ORG = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=user-gesture-required'] });
  const E = [];
  // ls = uložená data jen při prvním otevření; o.sid hráč, o.out "ok" | "chyba" = jak dopadne odhlášení na serveru
  async function game(ls, o = {}) {
    const ctx = await browser.newContext({ viewport: o.vp || VP.pc[0], hasTouch: !!o.touch, isMobile: !!o.touch, deviceScaleFactor: o.dsf || 1 });
    await ctx.route((u) => u.origin !== ORG && /^http/.test(u.protocol), (r) => r.abort());
    await ctx.addInitScript(([ls, o]) => {
      if (location.protocol !== 'http:') return;
      const sid = o.sid || 'T-host', H = 'xm:' + sid + ':';
      if (!localStorage.getItem('__once')) {
        localStorage.setItem('__once', '1');
        sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Hráč', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
        const B = { [H + 'tv']: 3, [H + 'fl']: 1, [H + 'intro']: 1, [H + 'tut']: 3 };
        for (const k in Object.assign(B, ls)) localStorage.setItem(k, JSON.stringify(B[k]));
      }
      const res = { data: null, error: null }, mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'then' ? (f) => Promise.resolve(res).then(f) : k === 'catch' || k === 'finally' ? () => Promise.resolve(res) : mk()), apply: () => mk() });
      const auth = { signOut: () => { const L = JSON.parse(localStorage.getItem('__auth') || '[]'); L.push('signOut'); localStorage.setItem('__auth', JSON.stringify(L)); return Promise.resolve({ error: window.__ne ? { message: 'fetch' } : null }); }, getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: {} }) };
      window.supabase = { createClient: () => ({ auth, rpc: () => Promise.resolve({ data: null, error: { message: 'offline' } }), from: () => mk() }) };
      const c0 = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (d, ...a) {
        if (d instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext)) { const c = this.context; if (!c.__an) { c.__an = c.createAnalyser(); c.__an.fftSize = 8192; c0.call(c.__an, d); window.__an = c.__an; } return c0.call(this, c.__an, ...a); }
        return c0.call(this, d, ...a);
      };
      // špička na výstupu za ms (dBFS)
      window.__pk = async (ms) => { const A = window.__an, b = new Float32Array(8192); let p = 0; for (const t = performance.now(); performance.now() - t < ms; ) { A.getFloatTimeDomainData(b); for (const v of b) p = Math.max(p, Math.abs(v)); await new Promise((r) => setTimeout(r, 60)); } return p ? +(20 * Math.log10(p)).toFixed(1) : -200; };
    }, [ls || {}, o]);
    const page = await ctx.newPage(); page.on('pageerror', (e) => E.push(String(e))); page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR|Failed to load/.test(m.text())) E.push(m.text()); });
    await page.goto(ORG + '/hra.html'); await page.waitForTimeout(900);
    return { ctx, page, ev: (f, a) => page.evaluate(f, a), W: (ms) => page.waitForTimeout(ms) };
  }
  // táhne posuvník myší na procento
  const tahni = async (G, k, p) => {
    const b = await G.ev((k) => { const r = document.querySelector(`[data-vl=${k}] b`).getBoundingClientRect(); return [r.left, r.top + r.height / 2, r.width]; }, k), x = b[0] + (b[2] * p) / 100;
    await G.page.mouse.move(b[0] + b[2] * 0.5, b[1]); await G.page.mouse.down(); await G.page.mouse.move((x + b[0] + b[2] * 0.5) / 2, b[1]); await G.page.mouse.move(x + (p === 0 ? -30 : p === 100 ? 30 : 0), b[1]); await G.page.mouse.up();
  };
  const near = (a, b, d = 1.2) => Math.abs(a - b) <= d;
  const fx = async (G) => { await G.W(1300); const p = G.ev(() => __pk(1300)); await G.W(120); await G.ev(() => __fx.SFX.play('sec')); return p; };

  // ---------- 1) hlasitost
  let G = await game(), r;
  r = await G.ev(() => [__fx.SFX.vol('m'), __fx.SFX.vol('s'), __fx.gfx(), localStorage.getItem('nr-vol')]);
  ok('výchozí: hudba 80 %, zvuky 80 %, grafika Střední', r.join() === '80,80,mid,', r);
  await G.page.click('#akSetB'); await G.W(4200);
  r = await G.ev(() => [__fx.SFX._mu().els.find((e) => e.k === 'menu').g, __fx.SFX._out()]);
  ok('výchozí zesílení = dosavadní hlasitosti (hudba 0,131, zvuky 0,55)', near(r[0], 0.131, 0.002) && near(r[1], 0.55, 0.002), r);
  const m80 = await G.ev(() => __pk(500));
  await tahni(G, 's', 0); await G.W(500);
  r = await G.ev(async () => [await __pk(400), __fx.SFX.vol('m'), __fx.SFX.vol('s')]);
  ok('zvuky na 0 % hudbu nezmění', near(r[0], m80, 0.4) && r[1] === 80 && r[2] === 0, [m80, r]);
  await tahni(G, 'm', 40); await G.W(600); const m40 = await G.ev(() => __pk(400));
  await tahni(G, 'm', 100); await G.W(600); const m100 = await G.ev(() => __pk(400));
  ok('hudba na výstupu: 40 % = −12 dB, 100 % = +3,9 dB proti výchozí', near(m40 - m80, -12) && near(m100 - m80, 3.9), { m40, m80, m100 });
  await tahni(G, 'm', 0); await G.W(900); r = await G.ev(async () => [await __pk(400), __fx.SFX._mu().els.every((e) => !e.playing), __fx.SFX.vol('m')]);
  ok('hudba na 0 %: úplné ticho, přehrávač stojí', r[0] < -90 && r[1] && r[2] === 0, r);
  r = await fx(G); ok('obojí 0 %: ani zvuk není slyšet', r < -90, r);
  await tahni(G, 's', 80); const s80 = await fx(G); await tahni(G, 's', 40); const s40 = await fx(G); await tahni(G, 's', 100); const s100 = await fx(G);
  ok('zvuky na výstupu při hudbě 0 %: 40 % = −12 dB, 100 % hlasitěji', s80 > -30 && near(s40 - s80, -12, 1.8) && s100 - s80 > 2, { s40, s80, s100 });
  await tahni(G, 's', 35); await tahni(G, 'm', 55);
  await G.page.reload(); await G.W(900); await G.page.click('#akSetB');
  r = await G.ev(() => ['m', 's'].map((k) => [__fx.SFX.vol(k), +document.querySelector(`[data-vl=${k}]`).getAttribute('aria-valuenow')]));
  ok('uložení přežije načtení', near(r[0][0], 55) && near(r[1][0], 35) && r.every((x) => x[0] === x[1]), r);
  await G.page.focus('[data-vl=m]'); await G.page.keyboard.press('ArrowRight'); await G.page.keyboard.press('End');
  ok('klávesy: End = 100 %', (await G.ev(() => __fx.SFX.vol('m'))) === 100);
  // pauza za letu: hudba na 35 % (K55, dřív ticho), při tažení ukázka naplno, pak zase tišeji
  await G.ev(() => { document.querySelector('.ak-pz .svx').click(); window.__god = true; __t.start(); }); await G.W(2200);
  await G.ev(() => __t.pause(true)); await G.W(4000);
  const q0 = await G.ev(() => __pk(300)); await tahni(G, 'm', 80); await G.W(900); const q1 = await G.ev(() => __pk(400)); await G.W(3300); const q2 = await G.ev(() => __pk(300));
  ok('pauza: hudba ztlumená, po posunutí krátká ukázka naplno, pak zase o 9 dB tišeji', q0 > -60 && q0 < q1 - 2 && q1 > -30 && near(q1 - q2, 9.1, 2), [q0, q1, q2]);
  await tahni(G, 'm', 40); await G.page.keyboard.press('Escape'); await G.W(1500); r = await G.ev(() => [__t.econ().screen, __fx.SFX._mu().els.find((e) => e.playing).g]);
  ok('po tažení funguje Esc a let hraje s novou hlasitostí', r[0] === 'play' && near(r[1], 0.033, 0.003), r);
  await G.ctx.close();

  // ---------- 2) převod starých nastavení
  G = await game({ 'xm:T-host:lowfx': true, 'xm:T-host:snd': false, 'xm:T-host:mus': true });
  r = await G.ev(() => [__fx.gfx(), __fx.isLowFx(), +__t.k44().K.toFixed(2), __fx.SFX.vol('s'), __fx.SFX.vol('m')]);
  ok('staré „méně efektů“ → Nízká, vypnutý zvuk → 0 %, hudba 80 %', r.join() === 'low,true,1,0,80', r);
  await G.page.click('#akSetB'); await G.page.click('[data-gf=mid]'); await G.page.reload(); await G.W(900);
  r = await G.ev(() => [__fx.gfx(), __fx.isLowFx()]); ok('vlastní volba má přednost před starým nastavením', r.join() === 'mid,false', r);
  await G.ctx.close();

  // ---------- 3) stupně grafiky
  G = await game({}, { vp: VP.tl[0], touch: true, dsf: 3 });
  await G.ev(() => { window.__frz = true; window.__god = true; window.__f = (raw, n) => { for (let i = 0; i < n; i++) __t.k44do.tick(raw); }; window.__s = () => [__fx.gfx(), __fx.isLowFx(), +__t.k44().K.toFixed(2), document.getElementById('c').width]; });
  const vyber = async (q) => { await G.ev((q) => { if (__t.g().st !== 'play') __t.start(); __t.pause(true); document.querySelector(`[data-gf=${q}]`).click(); }, q); const s = await G.ev(() => __s().concat(document.querySelector('.ak-gf .on').dataset.gf, document.getElementById('pzK').textContent)); await G.ev(() => __t.pause(false)); return s; };
  r = await vyber('high'); ok('Vysoká: plné rozlišení (2×), všechny efekty', r[2] === 2 && r[3] === 1920 && !r[1] && r[4] === 'high', r);
  r = await G.ev(() => { __f(16.7, 400); __f(40, 1200); return __s(); }); ok('Vysoká: ani dlouhé sekání rozlišení nesníží', r[2] === 2, r);
  r = await vyber('mid'); ok('Střední: automatika od výchozího rozlišení', r[2] === 1.34 && !r[1] && /Rozlišení: 100 %/.test(r[5]), r);
  r = await vyber('low'); ok('Nízká: méně efektů a nižší rozlišení', r[1] === true && r[2] === 1 && r[3] === 960 && /75 %/.test(r[5]), r);
  r = await G.ev(() => { __f(16.7, 400); __f(8, 1200); const a = __s()[2]; __f(28, 300); return [a, __s()[2], localStorage.getItem('nr-kv2')]; });
  ok('Nízká: nestoupá, při sekání klesne až na dno a zkušenost Střední nepřepíše', r[0] === 1 && r[1] < 1 && !r[2], r);
  r = await vyber('mid'); await G.ev(() => { __f(16.7, 400); __f(28, 190); }); r = await G.ev(() => __s()); ok('Střední: opakované sekání sníží (K44 běží)', r[2] === 1, r);
  await vyber('high'); await G.page.reload(); await G.W(900); r = await G.ev(() => [__fx.gfx(), +__t.k44().K.toFixed(2)]); ok('Vysoká přežije načtení', r.join() === 'high,2', r);
  await G.ctx.close();

  // ---------- 4) celá obrazovka, úvodní stránka, odhlášení
  G = await game({}, { sid: 'T-u1' });
  await G.page.click('#akSetB'); await G.page.click('[data-tg=fs]'); await G.W(700);
  r = [await G.ev(() => !!document.fullscreenElement), await G.ev(() => document.querySelector('[data-tg=fs]').classList.contains('on'))];
  await G.page.click('[data-tg=fs]'); await G.W(700); r.push(await G.ev(() => !!document.fullscreenElement), await G.ev(() => document.querySelector('[data-tg=fs]').classList.contains('on')));
  ok('přepínač celé obrazovky zapne i vypne a ukazuje skutečný stav', r.join() === 'true,true,false,false', r);
  await G.page.click('#pzO'); await G.page.click('.nso [data-n]'); r = await G.ev(() => [!document.querySelector('.nso'), !!document.querySelector('.ak-pz'), localStorage.getItem('__auth')]);
  ok('Odhlásit se → Zrušit: nic se nestane', r[0] && r[1] && !r[2], r);
  await G.ev(() => { window.__ne = true; }); await G.page.click('#pzO'); await G.page.click('.nso [data-y]'); await G.W(400);
  r = await G.ev(() => [document.querySelector('.nso p').textContent, !!sessionStorage.getItem('gy-user-test')]); ok('odhlášení bez připojení: hláška, hráč zůstává', /připojení/.test(r[0]) && r[1], r);
  await G.ev(() => { window.__ne = false; }); await G.page.click('.nso [data-y]'); await G.page.waitForURL(/index\.html$/, { timeout: 15000 }); await G.W(500);
  r = await G.ev(() => [localStorage.getItem('__auth'), sessionStorage.getItem('gy-user-test'), localStorage.getItem('xm:T-u1:tut'), !document.getElementById('f').hidden]);
  ok('odhlášení: zavolá signOut, smaže přihlášení, postup v zařízení nechá, ukáže přihlášení', r[0] === '["signOut","signOut"]' && r[1] === null && r[2] === '3' && r[3], r);
  await G.page.goto(ORG + '/hra.html'); await G.W(600); ok('po odhlášení se do hry bez přihlášení nedostane', !/hra\.html/.test(G.page.url()), G.page.url());
  await G.ctx.close();
  G = await game(); await G.page.click('#akSetB');
  r = await G.ev(() => [!!document.querySelector('#pzO'), document.querySelector('#pzL').textContent, document.querySelector('#pzI').getAttribute('href')]); ok('host: místo Odhlásit se je Přihlásit se', !r[0] && r[1] === 'Přihlásit se' && r[2] === 'index.html', r);
  r = await G.ev(() => ['pzL', 'pzU'].map((i) => document.getElementById(i).getAttribute('href')).concat(document.getElementById('pzU').textContent)); ok('K92-ucet host: Přihlásit se vede na formulář, Založit účet na nového hráče', r[0] === 'index.html?ucet=mam' && r[1] === 'index.html?ucet=novy' && r[2] === 'Založit účet', r);
  await G.page.click('#pzI'); await G.page.waitForURL(/index\.html$/); ok('Úvodní stránka vede na přihlášení', true); await G.ctx.close();

  // ---------- 5) vejde se, dotykové plochy, tažení prstem
  for (const k in VP) {
    G = await game({}, { vp: VP[k][0], touch: VP[k][1], sid: 'T-u1', dsf: VP[k][1] ? 2 : 1 });
    const fit = (sel) => G.ev((sel) => {
      const st = document.querySelector('.ak-st').getBoundingClientRect(), P = document.querySelector(sel), p = P.getBoundingClientRect(), o = [];
      if (p.left < st.left || p.right > st.right || p.top < st.top || p.bottom > st.bottom || p.left < 0 || p.right > innerWidth || p.top < 0 || p.bottom > innerHeight) o.push('okno');
      const L = [...P.querySelectorAll('button, a, .ak-vl, .ak-gf, #pzK, span, p')].filter((e) => e.getClientRects().length);
      for (const e of L) { const b = e.getBoundingClientRect(); if (!e.matches('.svx') && (b.left < p.left - 1 || b.right > p.right + 1 || b.top < p.top - 1 || b.bottom > p.bottom + 1)) o.push('mimo ' + e.textContent); if (e.matches('button, a, span')) { const R = document.createRange(); R.selectNodeContents(e); const q = R.getBoundingClientRect(); if (q.left < b.left - 4 || q.right > b.right + 4 || q.top < b.top - 4 || q.bottom > b.bottom + 4) o.push('text ' + e.textContent); } }
      const C = [...P.querySelectorAll('.nsg>*:not(hr), .ns3>*, .nst>*')].filter((e) => e.getClientRects().length && !e.matches('.ns3, .ak-pzb')).map((e) => [e.textContent, e.getBoundingClientRect()]);
      for (let i = 0; i < C.length; i++) for (let j = 0; j < i; j++) { const a = C[i][1], b = C[j][1]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) o.push('přes sebe ' + C[i][0] + ' / ' + C[j][0]); }
      return o;
    }, sel);
    const shot = (t) => OUT && G.page.screenshot({ path: `${OUT}/nastaveni-${t}-${k}.png` });
    await G.page.click('#akSetB'); await G.W(200); r = await fit('.ak-pzp.set'); ok(k + ': Nastavení v menu se vejde', !r.length, r); await shot('menu');
    if (VP[k][1]) {
      // tah prstem (skutečné dotyky přes CDP), začíná 14 px pod pruhem a končí mimo okno
      const cd = await G.ctx.newCDPSession(G.page), b = await G.ev(() => { const r = document.querySelector('[data-vl=s] b').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }), rot = k === 'tp';
      const at = (p, d) => (rot ? { x: b[0] + b[2] / 2 - d, y: b[1] + b[3] * p } : { x: b[0] + b[2] * p, y: b[1] + b[3] / 2 + d });
      const T = (type, p) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
      await T('touchStart', at(0.7, 14)); for (const q of [0.6, 0.45, 0.3]) await T('touchMove', at(q, 20)); await T('touchMove', at(0.25, 60)); await T('touchEnd'); await G.W(200);
      r = await G.ev(() => [__fx.SFX.vol('s'), __fx.SFX.vol('m'), !!document.querySelector('.ak-pzp.set')]); ok(k + ': posuvník jde táhnout prstem i vedle pruhu, okno zůstane', near(r[0], 25, 2) && r[1] === 80 && r[2], r);
      r = await G.ev(() => { const h = (s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(), c = getComputedStyle(e, '::after'), z = r.height < r.width ? r.height / e.offsetHeight : r.width / e.offsetHeight; return Math.round((e.offsetHeight - parseFloat(c.top) - parseFloat(c.bottom)) * z); }; return [h('[data-vl=m]'), h('[data-gf=low]')]; }); ok(k + ': dotyková výška posuvníku a stupňů aspoň 40 px', Math.min(...r) >= 40, r);
    }
    await G.page.click('#pzO'); await G.W(150); r = await fit('.nso .ak-pzp'); ok(k + ': dotaz na odhlášení se vejde', !r.length, r); await shot('odhlasit');
    await G.page.keyboard.press('Escape'); r = await G.ev(() => [!!document.querySelector('.nso'), !!document.querySelector('.ak-pzp.set')]); ok(k + ': Esc zavře jen horní okno', !r[0] && r[1], r);
    await G.ev(() => { __t.menu(); window.__god = true; __t.start(); }); await G.W(2500); await G.ev(() => __t.pause(true)); await G.W(300);
    r = await fit('.ak-pzp.game'); ok(k + ': pauza se vejde', !r.length, r); await shot('pauza');
    await G.ctx.close();
  }
  G = await game({}, { vp: VP.sm[0], touch: 1 }); // iPhone: bez celé obrazovky
  await G.page.addInitScript(() => { for (const p of ['fullscreenEnabled', 'webkitFullscreenEnabled']) Object.defineProperty(document, p, { get: () => false }); }); await G.page.reload(); await G.W(900); await G.page.click('#akSetB');
  r = await G.ev(() => [document.querySelector('[data-tg=fs]').getClientRects().length, document.querySelector('.set .oh-in').offsetWidth, document.querySelector('.set .ak-gf').offsetWidth]); ok('bez podpory celé obrazovky přepínač zmizí a Napsat autorovi vyplní řádek', r[0] === 0 && r[1] === r[2], r);
  await G.ctx.close();
  ok('žádné chyby na stránce', !E.length, E.slice(0, 4));
  await browser.close(); srv.close();
  console.log(bad ? `SELHALO ${bad} z ${n}` : `${n} OK`); process.exit(bad ? 1 : 0);
})();
