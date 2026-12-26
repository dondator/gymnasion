// K58: vánoční dárek za první dny. node test58.js   (OUT=složka → snímky van-*.png)
// Přihlášený hráč proti podvrženému serveru: bez dárku žádné okno, po letu (nr_info pošle vanoce) okno v menu, rozbalení vyzvedne dárek
// a připíše dárky, Nasadit uloží rámeček a titul, podruhé nic; chyba sítě dárek nezahodí; rámeček je vidět na kartě a v žebříčku.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const { FILE, klic } = require('./h.js');
const OUT = process.env.OUT || '', SID = 'T-00000000-0000-0000-0000-0000000000d9';
let bad = 0;
const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
function mock(sid) {
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Matyáš Dlouhý', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const p = 'xm:' + sid + ':';
  if (!localStorage.getItem(p + 'tv')) for (const [k, v] of [['tv', 3], ['fl', 5], ['intro', 1], ['tut', 3], ['sec', 7], ['pas', 2]]) localStorage.setItem(p + k, String(v));
  const S = (window.__S = { d: 1200, van: null, own: false, fail: false, fr: null, ti: null, calls: [], odm: [] });
  const pen = () => ({ d: S.d, own: [], gad: [], up: {}, one: {}, col: 0, ms: 5 });
  const look = (c, cv) => JSON.stringify({ c, cv: cv || null, p: 'rk', pv: 'grey', lp: 40 });
  const F = {
    nr_info: () => ({ meritko: 'rm', kosm: { ramecky: S.own ? ['doma', 'vanoce26'] : ['doma'], tituly: S.own ? ['novacek', 'odzacatku'] : ['novacek'] }, nej: {}, vanoce: S.van, ramecek: S.fr, titul: S.ti }),
    nr_vyzvednout: (a) => { if (!S.van || a.p_id !== S.van.id) return { ok: false, darky: 0 }; S.d += S.van.darky; S.van = null; return { ok: true, darky: 500, veci: {}, pen: pen() }; },
    nr_profil_uloz: (a) => { if (a.p_ramecek != null) S.fr = a.p_ramecek; if (a.p_titul != null) S.ti = a.p_titul; return { ok: true }; },
    nr_pen_stav: () => ({ ok: true, pen: pen() }), nr_let_start: () => ({ ok: true, id: 1 }),
    nr_let_konec: (a) => { S.van = { id: 77, darky: 500 }; S.own = true; return { ok: true, stav: 'ok', skore: 1000, rekord: 1000, misto: 4, hracu: 6, okoli: F.nr_zebricek().map((q) => Object.assign({ skore: q.hodnota }, q)), pripsano: 0, odmitnuto: 0, pen: pen() }; },
    nr_karta: (a) => ({ jmeno: a.p_jmeno, lvl: 12, serie: 2, rekord: 90000, misto: 2, look: look('peng'), ramecek: 'vanoce26', titul: 'odzacatku', uspechy: {}, nej: {}, med: 9 }),
    nr_zebricek: () => ['santa', 'medved', 'cert', 'pernik2', 'pirat', 'rytir'].map((c, i) => ({ misto: i + 1, jmeno: ['Anna', 'Kuba', 'Eliška', 'Matyáš Dlouhý', 'Tom', 'Bára'][i], hodnota: 90000 - i * 9000, lvl: 12 - i, look: look(c, c === 'santa' ? 'red' : null), ramecek: ['venec_zlaty', 'vanoce26', null, 'vanoce26', 'doma', 'vanoce26'][i], titul: i === 3 ? 'odzacatku' : null, ja: i === 3, rn: i + 1 })),
    nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => S.odm,
  };
  const cl = { rpc: (fn, a) => { S.calls.push(fn); const f = S.fail && fn === 'nr_vyzvednout' ? null : F[fn]; return new Promise((r) => setTimeout(() => r({ data: f ? f(a || {}) : null, error: f ? null : { message: 'Failed to fetch' } }), 20)); },
    from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
  window.supabase = { createClient: () => cl };
}
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const errs = [];
  for (const [vw, vh, dsf] of [[1280, 720, 1], [844, 390, 2]]) {
    const T = vw + '×' + vh + ' ', ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: dsf, hasTouch: vw < 900, isMobile: vw < 900 });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, SID);
    const page = await ctx.newPage(), ev = (f, a) => page.evaluate(f, a), W = (ms) => page.waitForTimeout(ms), shot = (n) => OUT && page.screenshot({ path: `${OUT}/van-${n}-${vw}.png` });
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR|Failed to load/.test(m.text())) errs.push(m.text()); });
    await page.goto(FILE);
    await page.waitForFunction(() => __S.calls.includes('nr_pen_stav'));
    await W(1600);
    ok(T + 'bez dárku na serveru se okno neukáže', await ev(() => !document.querySelector('.n8van')));
    await ev(() => { __t.set('norev', 1); __t.start(); for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); for (let i = 0; i < 60; i++) __t.step(1 / 60); __t.n8die(); });
    await page.waitForFunction(() => __t.n8().info && __t.n8().info.vanoce, null, { timeout: 8000 });
    ok(T + 'po letu na obrazovce výsledku okno nevyskočí', await ev(() => !document.querySelector('.n8van')));
    await ev(() => { __S.odm = [{ id: 5, druh: 'd', obdobi: '2026-12-24', darky: 1500, misto: 1, hracu: 9, posun: 100, popis: '1. místo dne', podium: [] }]; });
    await page.waitForSelector('#akHome', { timeout: 15000 });
    await W(900);
    await ev(() => document.querySelector('#akHome').click()); // Domů po letu = skutečná cesta do menu
    await page.waitForSelector('.n8ov', { timeout: 6000 });
    await W(500);
    // výsledky dne a dárek se nepřekryjí (je vidět vždy jen jedno okno); zavřít výsledky → přijde dárek
    ok(T + 'dvě okna najednou nikdy', await ev(() => document.querySelectorAll('.n8ov').length === 1));
    if (await ev(() => !document.querySelector('.n8van'))) { await ev(() => (__S.odm = [])); await page.click('.n8ov .n8x'); }
    await page.waitForSelector('.n8van', { timeout: 5000 });
    ok(T + 'dárek pod stromečkem v menu', true);
    await W(150); await shot('1');
    const fit = () => ev(() => { const p = document.querySelector('.n8vp').getBoundingClientRect(), t = document.querySelector('.n8vt'); return p.left >= 0 && p.top >= 0 && p.right <= innerWidth + 1 && p.bottom <= innerHeight + 1 && t.scrollWidth <= t.clientWidth + 1 && [...t.querySelectorAll('h3,.n8vq,b,.n8ttl,.n8btn,.n8vi>div')].every((e) => { const q = e.getBoundingClientRect(), o = e.parentNode.getBoundingClientRect(), x = document.querySelector('.n8vp .n8x').getBoundingClientRect(); return q.left >= p.left && q.right <= o.right + 1 && q.left >= o.left - 1 && q.right <= p.right && q.bottom <= p.bottom && !(q.right > x.left && q.left < x.right && q.top < x.bottom && q.bottom > x.top); }); });
    ok(T + 'okno i texty se vejdou', await fit());
    await ev(() => (__S.fail = true));
    await page.click('.n8van .n8vb'); await W(150);
    ok(T + 'chyba sítě: hláška, dárek zůstává', await ev(() => /Zkus/.test(document.querySelector('.n8ve').textContent) && !document.querySelector('.n8vb').disabled && __S.van));
    await ev(() => (__S.fail = false));
    const b0 = await ev(() => __t.pen().bank);
    await page.click('.n8van .n8vb');
    await page.waitForSelector('.n8van.op'); await W(200); await shot('2');
    ok(T + 'rozbaleno: rámeček, titul a +500 v kontě i v menu', await ev((b) => __t.pen().bank === b + 500 && document.querySelector('#sackN').textContent.replace(/\D/g, '') === String(b + 500) && !!document.querySelector('.n8van .n8f-vanoce26') && /U toho od začátku/.test(document.querySelector('.n8vi').textContent), b0));
    ok(T + 'druhý krok se vejde', await fit());
    await page.click('.n8van .n8vb'); await W(300);
    ok(T + 'Nasadit: rámeček a titul uložené na serveru, okno zavřené', await ev(() => __S.fr === 'vanoce26' && __S.ti === 'odzacatku' && !document.querySelector('.n8van')));
    await ev(() => __t.menu()); await W(2000); await shot('5-menu');
    ok(T + 'menu: rámeček u obrázku hráče v horní liště', await ev(() => { const a = document.querySelector('.ak-menu #akAva'); return a.classList.contains('n8f-vanoce26') && getComputedStyle(a.querySelector('.akHol')).display !== 'none'; }));
    ok(T + 'podruhé se neukáže', await ev(() => !document.querySelector('.n8van')));
    await ev(() => __t.k7do.card()); await W(700); await shot('3-karta');
    ok(T + 'vlastní karta: rámeček kolem obrázku a titul', await ev(() => !!document.querySelector('.k7own .n8cav.n8f-vanoce26') && /U toho od začátku/.test(document.querySelector('.k7own .n8ch').textContent)));
    await ev(() => { document.querySelectorAll('.k7w').forEach((e) => e.remove()); __t.n8do.card('Kuba'); }); await W(500);
    ok(T + 'karta cizího hráče: rámeček a titul', await ev(() => !!document.querySelector('.n8cp .n8cav.n8f-vanoce26') && !!document.querySelector('.n8cp .n8ttlb')));
    await ev(() => document.querySelectorAll('.n8ov').forEach((e) => e.remove()));
    await ev(() => __t.n8u.openBoard('week')); await W(500); await shot('4-zebricek');
    const hasB = await ev(() => document.querySelectorAll('.n8r .n8f-vanoce26').length);
    ok(T + 'žebříček: rámeček u tří hráčů', hasB === 3, hasB);
    await ev(() => { document.querySelectorAll('.n8ov').forEach((e) => e.remove()); __t.start(); for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); for (let i = 0; i < 60; i++) __t.step(1 / 60); __t.n8die(); });
    await page.waitForSelector('.k11br.me', { timeout: 15000, state: 'attached' }); await W(1500); await shot('6-po-letu-cesta'); await ev(() => document.getElementById('p3M').click()); await W(200); await shot('6-po-letu');
    const e6 = await ev(() => { const R = [...document.querySelectorAll('.k11br')]; return { n: R.length, av: R.filter((e) => e.querySelector('.k11av img')).length, fr: R.filter((e) => e.querySelector('.n8f-vanoce26')).length, me: !!document.querySelector('.k11br.me .n8f-vanoce26'), nm: R.every((e) => { const q = e.querySelector('.k11nm>span:last-child'); return q.scrollWidth <= q.clientWidth + 1 || q.clientWidth > (innerWidth < 900 ? 70 : 110); }), ava: !!document.querySelector('.p3y .me .p3av.n8f-vanoce26'), avi: !!document.querySelector('.p3y .me .p3av.n8f-vanoce26 img') }; }); // K87: portrét na cestě celým rokem je od K81 v .p3y (dřív .p3tr)
    ok(T + 'po letu: v malém žebříčku obrázky a rámeček (já i ostatní) a rámeček u mě na cestě', e6.av === e6.n && e6.fr >= (e6.n > 3 ? 2 : 1) && e6.me && e6.nm && e6.ava && e6.avi, e6);
    await ctx.close();
  }
  await browser.close();
  ok('bez chyb na stránce', !errs.length, errs.slice(0, 3));
  console.log(L.join('\n'));
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + L.length + ' kontrol');
  process.exit(bad ? 1 : 0);
})();
