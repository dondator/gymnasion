// K74: Dílna (nový obchod za přepínačem nr-obchod). node test74.js   (OUT=složka → snímky dilna*.png)
// Přihlášený hráč proti podvrženému serveru s peněženkou: výchozí stav = starý obchod, s nr-obchod=novy sloupce úrovní podle tabulek hry,
// nákup přes server (potvrzený, odmítnutý), „Chybí N“, vše koupeno, bez připojení, cesta do starého obchodu, vejde se na 1280×720 i 844×390.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const { FILE, INDEX, klic } = require('./h.js');
const OUT = process.env.OUT || '', SID = 'T-00000000-0000-0000-0000-0000000000d7';
let bad = 0;
const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
function mock(sid) {
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Matyáš Dlouhý', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const p = 'xm:' + sid + ':';
  if (!localStorage.getItem(p + 'tv')) for (const [k, v] of [['tv', 3], ['fl', 40], ['intro', 1], ['tut', 3], ['sec', 7], ['pas', 2]]) localStorage.setItem(p + k, String(v));
  // server si pamatuje peněženku i přes nové načtení stránky (jinak by se nákup „vrátil“)
  const S = (window.__S = Object.assign({ d: 3280, up: { mag: 2, x2: 3, sled: 1, gval: 4 }, calls: [] }, JSON.parse(sessionStorage.getItem('__S') || 'null')));
  const sv = () => sessionStorage.setItem('__S', JSON.stringify({ d: S.d, up: S.up }));
  const pen = () => ({ d: S.d, own: [], gad: [], up: Object.assign({}, S.up), one: {}, col: 0, ms: 5 });
  const F = {
    nr_info: () => ({ meritko: 'rm', kosm: { ramecky: [], tituly: [] }, nej: {}, vanoce: null, chyba: null, ramecek: null, titul: null }),
    nr_pen_stav: () => ({ ok: true, pen: pen() }),
    nr_pen_kup: (a) => {
      if (S.no) return { ok: false, duvod: 'Nemáš dost dárků', pen: pen() };
      const c = __t.k4().UPG.find((u) => u.id === a.p_id).c[S.up[a.p_id] || 0];
      S.d -= c; S.up[a.p_id] = (S.up[a.p_id] || 0) + 1; sv();
      return { ok: true, pen: pen() };
    },
    nr_zebricek: () => [], nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [],
  };
  const cl = { rpc: (fn, a) => { S.calls.push([fn, a]); const f = F[fn]; return new Promise((r) => setTimeout(() => r({ data: f ? f(a || {}) : null, error: f ? null : { message: 'Failed to fetch' } }), 20)); },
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
    const page = await ctx.newPage(), ev = (f, a) => page.evaluate(f, a), W = (ms) => page.waitForTimeout(ms), shot = async (n) => { if (OUT) { await W(600); await page.screenshot({ path: `${OUT}/${n}-${vw}.png` }); } };
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR|Failed to load/.test(m.text())) errs.push(m.text()); });
    const otevri = async (q) => { await page.goto(FILE + (q || '')); await page.waitForFunction(() => window.__t && document.querySelector('.ak-menu.mn #shopO') && __S.calls.some((c) => c[0] === 'nr_pen_stav') && __t.pen().bank === __S.d, null, { timeout: 15000 }); await W(300); };
    // text se nikde neořízne, nic nepřeteče z obrazovky ani ze svého rámečku, sourozenci se nepřekrývají
    const fit = () => ev(() => {
      const R = (e) => e.getBoundingClientRect(), root = document.querySelector('.dil'), o = [], z = R(root);
      if (z.left < -1 || z.top < -1 || z.right > innerWidth + 1 || z.bottom > innerHeight + 1) o.push('kořen');
      root.querySelectorAll('*').forEach((e) => {
        if (e.closest('svg') && e.tagName !== 'svg') return;
        const a = R(e), b = R(e.parentElement);
        if (a.right > z.right + 1 || a.bottom > z.bottom + 1 || a.left < z.left - 1 || a.top < z.top - 1) o.push('ven: ' + (e.className.baseVal || e.className));
        if (!e.matches('.dlN') && (a.left < b.left - 1 || a.right > b.right + 1 || a.top < b.top - 1 || a.bottom > b.bottom + 1)) o.push('z rodiče: ' + (e.className.baseVal || e.className || e.tagName) + ' ' + e.textContent);
        if (e.tagName !== 'svg' && e.scrollWidth > e.clientWidth + 1 && e.clientWidth) o.push('text: ' + e.textContent);
      });
      root.querySelectorAll('.dlB,.dlL,.dlC,.dlR,.dlT').forEach((p) => { const c = [...p.children]; for (let i = 1; i < c.length; i++) { const a = R(c[i - 1]), b = R(c[i]); if (a.right > b.left + 0.5 && a.bottom > b.top + 0.5) o.push('překryv: ' + c[i].className); } });
      return o;
    });
    const prst = () => ev(() => [...document.querySelectorAll('.dil button')].map((b) => b.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length);

    // --- výchozí stav = starý obchod
    await otevri();
    ok(T + 'výchozí: v menu není Dílna', await ev(() => !document.querySelector('[data-dil]') && document.querySelectorAll('.ak-slots .ak-sl1').length === 3));
    await page.click('#shopO'); await W(150);
    ok(T + 'výchozí: Obchod = staré Vylepšení', await ev(() => !document.querySelector('.dil') && document.querySelectorAll('.sh-up').length === 5 && /Vylepšení/.test(document.querySelector('.sh-tab.on').textContent)));

    // --- přepínač
    await otevri('?obchod=novy');
    ok(T + '?obchod=novy uloží klíč', await ev(() => localStorage.getItem('nr-obchod') === 'novy'));
    await otevri();
    ok(T + 'řada výbavy: Dílna jen s číslem (4 jde koupit)', await ev(() => { const b = document.querySelector('[data-dil]'); return !!b && b.textContent === '4' && b.parentElement.textContent === '4Dílna'; }));
    ok(T + 'řada výbavy: popisky se vejdou do tlačítek', await ev(() => [...document.querySelectorAll('.dl4 .ak-sl1')].every((s) => { const a = s.getBoundingClientRect(); return [...s.querySelectorAll('.ak-slab,.ak-slp')].every((e) => e.getBoundingClientRect().right <= a.right - 1); })));
    ok(T + 'v menu žádná červená vlaječka u Obchodu', await ev(() => !document.querySelector('#shopO u.r')));
    await shot('menu');
    await page.click('#shopO'); await W(150);
    ok(T + 'Obchod otevře Dílnu', await ev(() => !!document.querySelector('.dil') && document.querySelector('.dlT>b').textContent === 'Dílna' && !document.querySelector('.sh-tabs')));
    await page.click('#backB'); await W(200);
    ok(T + 'Zpět vede do menu', await ev(() => !!document.querySelector('.ak-menu.mn') && !document.querySelector('.dil')));
    await page.click('[data-dil]'); await W(150);
    ok(T + 'tlačítko Dílna otevře Dílnu', await ev(() => !!document.querySelector('.dil')));

    // --- sloupce a úrovně podle tabulek hry
    const stav = () => ev(() => { const k = __t.k4(), n = (s) => +s.replace(/\D/g, ''); return k.UPG.map((u) => { const c = document.querySelector('.dlC[data-u="' + u.id + '"]'), l = k.upl[u.id] || 0, V = c ? [...c.querySelectorAll('.dlV')].reverse() : [], b = c && c.querySelector('.dlK'), cena = u.c[l], P = b && b.querySelector('.dlP');
      return !!c && c.querySelector('.dlN').textContent === k.TXT4.up[u.id][0] && V.length === u.max && V.every((v, i) => v.classList.contains('on') === i < l && v.classList.contains('nx') === (i === l) && !!v.querySelector('svg') === i < l) &&
        (l >= u.max ? b.tagName === 'DIV' && b.textContent === 'Hotovo' : n(P.textContent) === cena && (cena <= k.bank ? !b.classList.contains('no') && / › /.test(b.textContent) : b.classList.contains('no') && n(b.querySelector('b').textContent) === cena - k.bank && /^Chybí /.test(b.querySelector('b').textContent) && Math.abs(parseFloat(b.querySelector('.dlM i').style.width) - (100 * k.bank) / cena) <= 1)); }); });
    const vse = (a) => a.length === 5 && a.every(Boolean);
    let s = await stav();
    ok(T + 'sloupce, úrovně, ceny a „Chybí“ sedí s tabulkami hry', vse(s), s);
    ok(T + 'hodnoty úrovní sedí s účinkem ve hře', await ev(() => { const E = __t.k4().EF, t = (id) => { const v = document.querySelectorAll('.dlC[data-u="' + id + '"] .dlV.on'); return v.length ? parseFloat(v[0].textContent.replace('×', '').replace(',', '.')) : null; }; return Math.abs(t('mag') - E.mag) < 0.05 && Math.abs(t('x2') - E.x2) < 0.05 && Math.abs(t('sled') - E.sled) < 0.05 && Math.abs(t('gval') - E.gval) < 0.05; }));
    ok(T + 'konto vpravo nahoře', await ev(() => document.querySelector('#shBal').textContent.replace(/\D/g, '') === '3280'));
    let f = await fit(); ok(T + 'vejde se, nic se nepřekrývá', !f.length, f.slice(0, 5));
    ok(T + 'plochy pro prst aspoň 44 px', (await prst()) === 0);
    await shot('dilna');

    // --- nákup
    await page.click('.dlK[data-u="mag"]');
    ok(T + 'nákup: hned −1 000 a zvýraznění o úroveň výš', await ev(() => __t.pen().bank === 2280 && document.querySelectorAll('.dlC[data-u=mag] .dlV.on').length === 3 && document.querySelector('.dlC[data-u=mag] .dlV.nx').textContent === '13,8 s' && document.querySelector('.dlC[data-u=mag] .dlV.lit').textContent === '12,6 s'));
    await W(250);
    ok(T + 'nákup šel jednou přes server (nr_pen_kup up mag)', await ev(() => { const c = __S.calls.filter((q) => q[0] === 'nr_pen_kup'); return c.length === 1 && c[0][1].p_druh === 'up' && c[0][1].p_id === 'mag' && __S.d === 2280 && __t.pen().bank === 2280; }));
    s = await stav(); ok(T + 'po nákupu sedí všechny sloupce (x2 už chybí 120)', vse(s) && (await ev(() => /Chybí 120/.test(document.querySelector('.dlK[data-u=x2]').textContent))), s);
    await page.click('.dlK[data-u="x2"]', { force: true }); await W(100);
    ok(T + 'klepnutí na „Chybí“ nic nekoupí', await ev(() => __t.pen().bank === 2280 && __S.calls.filter((q) => q[0] === 'nr_pen_kup').length === 1));
    await ev(() => (__S.no = true));
    await page.click('.dlK[data-u="sled"]'); await W(300);
    ok(T + 'odmítnutý nákup: hláška serveru, stav zpátky, dál v Dílně', await ev(() => __t.pen().bank === 2280 && document.querySelectorAll('.dlC[data-u=sled] .dlV.on').length === 1 && /Nemáš dost/.test((document.querySelector('.dil .n8say') || {}).textContent)));
    await ev(() => (__S.no = false));

    // --- nic koupit nejde / všechno koupené
    const nastav = async (d, up) => { await ev(([d, up]) => { __S.d = d; __S.up = up; sessionStorage.setItem('__S', JSON.stringify({ d, up })); }, [d, up]); await otevri(); };
    await nastav(120, { mag: 2, x2: 3, sled: 1, gval: 4 });
    ok(T + 'nejde nic koupit: Dílna bez čísla', await ev(() => document.querySelector('[data-dil]').textContent === ''));
    await page.click('[data-dil]'); await W(150);
    s = await stav(); ok(T + 'nemá na nic: všude „Chybí N“', vse(s) && (await ev(() => document.querySelectorAll('.dlK.no').length === 5)), s);
    f = await fit(); ok(T + '„Chybí“ se vejde', !f.length, f.slice(0, 5));
    await shot('dilna-chybi');
    await nastav(99999, { mag: 5, x2: 5, sled: 5, gval: 5, met: 5 });
    await page.click('[data-dil]'); await W(150);
    s = await stav(); ok(T + 'vše koupeno: pětkrát Hotovo', vse(s) && (await ev(() => document.querySelectorAll('.dlK.ok').length === 5 && document.querySelectorAll('.dlV.on').length === 25)), s);
    f = await fit(); ok(T + '„vše koupeno“ se vejde', !f.length, f.slice(0, 5));
    await shot('dilna-vse');

    // --- zbytek obchodu starou cestou
    await page.click('#dlS'); await W(200);
    ok(T + 'Obchod v Dílně = staré Postavy', await ev(() => !!document.querySelector('.sh-grid') && /Postavy/.test(document.querySelector('.sh-tab.on').textContent) && document.querySelectorAll('.sh-tab').length === 4 && !document.querySelector('.sh-dot')));
    await page.click('.sh-tab[data-t="up"]'); await W(150);
    ok(T + 'záložka Dílna vrátí do Dílny', await ev(() => !!document.querySelector('.dil')));

    // --- bez připojení zavřeno jako dnes
    await ctx.setOffline(true); await ev(() => __t.k4do.shop('up')); await W(150);
    ok(T + 'bez připojení: zavřeno, Zpět funguje', await ev(() => !!document.querySelector('.dil .sh-off') && !document.querySelector('.dlC') && !!document.querySelector('#backB')));
    f = await fit(); ok(T + '„bez připojení“ se vejde', !f.length, f.slice(0, 5));
    await shot('dilna-offline');
    await ctx.setOffline(false);

    // --- odemykání: začátečník po prvním letu
    await ev(() => { __t.set('nFl', 1); __t.sec(0); __t.menu(); });
    ok(T + 'začátečník: v menu bez výbavy, tedy i bez Dílny', await ev(() => !document.querySelector('[data-dil]')));
    await page.click('#shopO'); await W(150);
    ok(T + 'začátečník: Dílna otevřená, cesta k Postavám zamčená', await ev(() => !!document.querySelector('.dil') && !document.querySelector('#dlS')));

    // --- zpátky na starý obchod
    await otevri('?obchod=stary');
    await page.click('#shopO'); await W(150);
    ok(T + '?obchod=stary vrátí starý obchod', await ev(() => localStorage.getItem('nr-obchod') === null && !document.querySelector('.dil') && document.querySelectorAll('.sh-up').length === 5));
    await ctx.close();
  }
  // přepínač jde nastavit i na přihlašovací stránce (adresa zkušební verze bez hra.html)
  {
    const ctx = await browser.newContext(), page = await ctx.newPage();
    await ctx.route(/^https?:/, (r) => r.abort());
    await page.goto(INDEX + '?obchod=novy'); await page.waitForTimeout(300);
    ok('přihlášení: ?obchod=novy uloží klíč', (await page.evaluate(() => localStorage.getItem('nr-obchod'))) === 'novy');
    await ctx.close();
  }
  await browser.close();
  ok('bez chyb na stránce', !errs.length, errs.slice(0, 3));
  console.log(L.join('\n'));
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + L.length + ' kontrol');
  process.exit(bad ? 1 : 0);
})();
