// K64: rok 2 jen v klasice, pozadí kolem hry, velikost podle viditelné plochy, hra na ploše, odkaz na ostrou. node test64.js
// iPhone se jen napodobuje (rozměry, userAgent, visualViewport, výřez); skutečné Safari tu není.
const http = require('http'), fs = require('fs'), path = require('path'), { open } = require('./h.js');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const DIR = path.resolve(__dirname, '..'), IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
let bad = 0, n = 0; const ok = (t, c, x) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); };
const LS = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 };
(async () => {
  { // rozložení a pozadí
    const { browser, page, errs } = await open({ width: 776, height: 328 }, { touch: 1, ls: LS }); const ev = (f, a) => page.evaluate(f, a), W = (t) => page.waitForTimeout(t);
    const box = () => ev(() => { const r = document.getElementById('wrap').getBoundingClientRect(), g = document.getElementById('go'), b = g && g.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: innerWidth, h: innerHeight, go: b && b.bottom, bg: document.getElementById('bgx').className, tc: document.querySelector('meta[name=theme-color]').content }; });
    let b = await box(); ok('Safari naležato 776×328: celá hra je vidět, vystředěná, na celém bodu', b.t >= -0.5 && b.b <= 328.5 && Number.isInteger(b.l) && Math.abs(b.l - (776 - b.r)) < 1 && b.go < 328, b);
    ok('menu: po stranách pokračuje krajina menu', b.bg === 'menu' && /0c1b4d/i.test(b.tc), b);
    const okr = (q) => ev((q) => { const c = document.querySelector('#bgx canvas'), d = c.getContext('2d').getImageData(q[0], q[1], 1, 1).data; return [...d]; }, q);
    await ev(() => { window.__god = true; __t.set('norev', 1); __t.set('yPick', false); __t.sec(12, 0); __t.start(); }); await W(1500); b = await box(); const sn = await okr([4, 172]), ne = await okr([4, 20]);
    ok('let: pruhy berou barvy z okraje plátna (nahoře nebe, dole sníh)', b.bg === 'let' && sn[2] > 200 && sn[0] > 180 && ne[2] < 140 && ne[3] === 255, [b.bg, sn, ne]);
    await page.keyboard.press('Escape'); await W(400); ok('pauza ztmaví i pruhy', /tma/.test((await box()).bg));
    await page.setViewportSize({ width: 776, height: 380 }); await W(700); b = await box(); ok('po zasunutí lišty se hra zvětší', b.b - b.t > 370, b);
    await ev(() => { __t.menu(); const s = document.getElementById('saf').style; s.paddingLeft = s.paddingRight = '59px'; s.paddingBottom = '21px'; dispatchEvent(new Event('resize')); }); await page.setViewportSize({ width: 700, height: 390 }); await W(700); b = await box();
    ok('výřez po stranách: hra je mimo něj', b.l >= 59 && b.r <= 641, b);
    await page.setViewportSize({ width: 844, height: 390 }); await W(700); b = await box(); ok('domovský pruh dole 21 px: Hrát nad ním', b.go <= 369 && b.t >= -0.5, b);
    await ev(() => document.getElementById('saf').removeAttribute('style'));
    await page.setViewportSize({ width: 390, height: 844 }); await W(700); const p = await ev(() => { const a = document.getElementById('wrap').getBoundingClientRect(), g = document.getElementById('bgx'); return [a.left, a.right, a.top, a.bottom, g.classList.contains('rot')]; });
    ok('na výšku: otočená hra i pozadí', p[0] >= -0.5 && p[1] <= 390.5 && p[2] >= 0 && p[3] <= 844 && p[4], p);
    await page.setViewportSize({ width: 844, height: 390 }); await W(700);
    // jen visualViewport menší než okno (lišta přes stránku)
    await ev(() => { Object.defineProperty(visualViewport, 'height', { get: () => 310, configurable: true }); visualViewport.dispatchEvent(new Event('resize')); }); await W(700); b = await box(); ok('rozhoduje viditelná výška (visualViewport 310 px)', b.b <= 310.5 && b.t >= -0.5, b);
    ok('bez chyb', !errs.length, errs); await browser.close();
  }
  // hra na ploše a odkaz na ostrou: přes http, test/ jako podsložka
  let ostra = 0; const srv = http.createServer((q, s) => { const u = q.url.split('?')[0]; if (u === '/g/hra.html' || u === '/g/') { s.writeHead(ostra ? 200 : 404, { 'content-type': 'text/html' }); return s.end('ostrá'); } const f = path.join(DIR, u.replace('/g/test/', '').replace(/^\/g\/js/, '../js') || 'index.html'); if (!/^\/g\//.test(u) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': /html$/.test(f) ? 'text/html; charset=utf-8' : /js$/.test(f) ? 'text/javascript' : /webmanifest$/.test(f) ? 'application/manifest+json' : 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const U = 'http://127.0.0.1:' + srv.address().port + '/g/test/', br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), errs = [];
  const hra = async (o) => { const c = await br.newContext({ viewport: { width: 844, height: 390 }, hasTouch: !!o.touch, isMobile: !!o.touch, userAgent: o.ua });
    await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
    await c.addInitScript((o) => { if (o.sa) { const m = matchMedia; window.matchMedia = (q) => (/display-mode/.test(q) ? { matches: true, addEventListener() {}, addListener() {} } : m.call(window, q)); } if (!sessionStorage.__a) { sessionStorage.__a = 1; sessionStorage.setItem('gy-user-test', JSON.stringify({ sid: 'T-host', name: 'Host', cls: 'Web', web: true, test: true, t: new Date().toISOString() })); for (const [k, v] of [['tv', 3], ['fl', o.fl], ['intro', 1], ['tut', 3], ['xm-santa-stat', JSON.stringify({ fl: o.fl })]]) localStorage.setItem('xm:T-host:' + k, v); } }, o);
    const p = await c.newPage(); p.on('pageerror', (e) => errs.push(String(e))); await p.goto(U + 'hra.html'); await p.waitForSelector('#go'); await p.waitForTimeout(o.w || 2300); return { c, p, q: (s) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, s) }; };
  const pozvi = (p) => p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); window.__pr = 0; e.prompt = () => window.__pr++; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e); return e.defaultPrevented; });
  let h = await hra({ touch: 1, ua: IP, fl: 4 }); ok('iPhone po 4 letech: bublina v menu', await h.q('.in-q'));
  await h.p.click('.in-q [data-in]'); ok('iPhone: návod Sdílet → Přidat na plochu, bublina pryč', (await h.p.textContent('.in-w')).match(/hraje nejlíp – přes celou obrazovku.*Klepni na Sdílet.*Vyber „Přidat na plochu“/s) && !(await h.q('.in-q')) && (await h.p.$$('.in-w li svg')).length === 2);
  await h.p.click('.in-w .svx'); await h.p.click('#akSetB'); ok('iPhone: v Nastavení místo Celé obrazovky', (await h.q('.ak-pz [data-in]')) && !(await h.q('[data-tg=fs]')));
  await h.p.reload(); await h.p.waitForTimeout(2600); ok('bublina se podruhé neukáže', !(await h.q('.in-q'))); await h.c.close();
  h = await hra({ touch: 1, ua: IP, fl: 1 }); ok('po 1 letu bublina už je (K71: hned od prvního menu)', await h.q('.in-q')); await h.c.close();
  h = await hra({ touch: 1, ua: IP, fl: 9, sa: 1 }); await h.p.click('#akSetB'); ok('z plochy: žádná bublina ani tlačítko', !(await h.q('.in-q')) && !(await h.q('[data-in]'))); await h.c.close();
  h = await hra({ fl: 4 }); ok('počítač bez možnosti instalace: nic', !(await h.q('.in-q'))); ok('počítač: událost zachycena', await pozvi(h.p)); await h.p.waitForTimeout(2000); ok('počítač: bublina po události', await h.q('.in-q'));
  await h.p.click('.in-q [data-in]'); await h.p.waitForTimeout(200); await h.p.click('#akSetB'); ok('počítač: otevře okno prohlížeče jednou, po instalaci tlačítko zmizí', (await h.p.evaluate(() => window.__pr)) === 1 && !(await h.q('[data-in]')));
  const M = await h.p.evaluate(async () => { const l = document.querySelector('link[rel=manifest]').href, m = await (await fetch(l)).json(), r = await navigator.serviceWorker.ready; return { s: new URL(m.scope, l).pathname, u: new URL(m.start_url, l).pathname, d: m.display, o: m.orientation, i: m.icons.map((q) => q.sizes + q.purpose).join(), ok: (await Promise.all(m.icons.map((q) => fetch(new URL(q.src, l)).then((q) => q.ok)))).every(Boolean), sw: new URL(r.scope).pathname, n: m.name }; });
  ok('manifest a service worker zkušební verze mají rozsah jen test/', M.s === '/g/test/' && M.u === '/g/test/' && M.sw === '/g/test/' && M.d === 'fullscreen' && M.o === 'landscape' && M.i === '192x192any,512x512any,512x512maskable' && M.ok, M);
  const cdp = await h.c.newCDPSession(h.p), I = await cdp.send('Page.getInstallabilityErrors').catch((e) => ({ installabilityErrors: [{ errorId: String(e) }] })), J = I.installabilityErrors.filter((e) => !/in-incognito/.test(e.errorId)); ok('Chrome hru uznává jako instalovatelnou', !J.length, J); await h.c.close();
  ostra = 1; h = await hra({ fl: 1 }); ok('zkušební verze po vydání: okno s odkazem na ostrou', (await h.q('.in-w a.ak-btn')) && (await h.p.evaluate(() => new URL(document.querySelector('.in-w a').href).pathname)) === '/g/'); await h.c.close();
  ok('bez chyb na stránkách', !errs.length, errs); await br.close(); srv.close();
  console.log(bad ? 'SELHALO ' + bad + ' z ' + n : n + ' OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
