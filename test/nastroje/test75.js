// K75: Šatna (nový obchod za přepínačem nr-obchod). node test75.js   (OUT=složka → snímky satna-*.png a menu-*.png)
// Přihlášený hráč proti podvrženému serveru s peněženkou: výchozí stav = starý obchod; s nr-obchod=novy tři záložky, karty = nabídka hry bez
// ZASOBA, nákup, „Chybí N“, barvy Santy v jedné kartě, nabídka dne, přepínání Dílna ↔ Šatna, zámky, bez připojení, 1280×720 i 844×390.
const fs = require('fs');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const { FILE, klic } = require('./h.js');
const OUT = process.env.OUT || '', SID = 'T-00000000-0000-0000-0000-0000000000d8';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
// kusy, které hra zná, ale neprodává: čtou se ze zdrojáku, ať seznam nezestárne
const ZAS = [...fs.readFileSync(FILE.replace('file://', ''), 'utf8').match(/const ZASOBA = \{([\s\S]*?)\};/)[1].matchAll(/(\w+): \[([^\]]*)\]/g)].flatMap((m) => m[2].match(/"[^"]+"/g).map((q) => m[1] + ':' + q.slice(1, -1)));
function mock(sid) {
  const p = 'xm:' + sid + ':';
  if (!localStorage.getItem(p + 'tv')) for (const [k, v] of [['tv', 3], ['fl', 40], ['intro', 1], ['tut', 3], ['sec', 7], ['pas', 2]]) localStorage.setItem(p + k, String(v));
  // hodiny 27. 12. 2026: vánoční kusy jsou v prodeji; __pozde = po 15. 1.
  const D0 = Date, d = new D0(sessionStorage.getItem('__pozde') ? '2027-02-01T12:00' : '2026-12-27T12:00').getTime() - D0.now();
  window.Date = class extends D0 { constructor(...a) { if (a.length) super(...a); else super(D0.now() + d); } static now() { return D0.now() + d; } };
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Matyáš Dlouhý', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const NAB = { kus: 'char:elf', puvodni: 5000, cena: 3250, sleva: 35, koupeno: false, zbyva: 18723 };
  const S = (window.__S = Object.assign({ d: 3280, own: [], one: {}, gad: [], nab: NAB, calls: [] }, JSON.parse(sessionStorage.getItem('__S') || 'null')));
  const sv = () => sessionStorage.setItem('__S', JSON.stringify({ d: S.d, own: S.own, one: S.one, gad: S.gad, nab: S.nab }));
  const pen = () => ({ d: S.d, own: S.own.slice(), gad: S.gad, up: { mag: 2, x2: 3, sled: 1, gval: 4 }, one: S.one, col: 0, ms: 5 });
  const F = {
    nr_info: () => ({ meritko: 'rm', kosm: { ramecky: [], tituly: [] }, nej: {}, vanoce: null, chyba: null, ramecek: null, titul: null }),
    nr_pen_stav: () => ({ ok: true, pen: pen() }),
    nr_nabidka: () => ({ ok: true, nab: S.nab && Object.assign({}, S.nab) }),
    nr_pen_kup: (a) => {
      if (S.no) return { ok: false, duvod: 'Nemáš dost dárků', pen: pen() };
      if (a.p_druh === 'nab') { S.d -= S.nab.cena; S.nab.koupeno = true; S.own.push(a.p_id); }
      else if (a.p_druh === 'kos') { S.d -= S.cena; S.own.push(a.p_id); }
      sv();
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
    const page = await ctx.newPage(), ev = (f, a) => page.evaluate(f, a), W = (ms) => page.waitForTimeout(ms), shot = async (n) => { if (OUT) { await W(700); await page.screenshot({ path: `${OUT}/${n}-${vw}.png` }); } };
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR|Failed to load/.test(m.text())) errs.push(m.text()); });
    const otevri = async (q) => {
      await page.goto(FILE + (q || ''));
      await page.waitForFunction(() => window.__t && document.querySelector('.ak-menu.mn #shopO') && __S.calls.some((c) => c[0] === 'nr_pen_stav') && __t.pen().bank === __S.d && (!__S.nab || __t.nab()), null, { timeout: 15000 });
      await W(300);
    };
    const nastav = async (o) => { await ev((o) => sessionStorage.setItem('__S', JSON.stringify(Object.assign({ d: __S.d, own: __S.own, one: __S.one, gad: __S.gad, nab: __S.nab }, o))), o); await otevri(); };
    const satna = async (t) => { await ev((t) => __t.k4do.shop(t), t || 'char'); await W(120); };
    // nic nepřeteče z obrazovky, texty se nikde neořežou, bloky se nepřekrývají, písmo aspoň 12 px (na telefonu)
    const fit = () => ev(() => {
      const R = (e) => e.getBoundingClientRect(), root = document.querySelector('.sat'), o = [], z = R(root), g = root.querySelector('.sh-grid');
      if (z.left < -1 || z.top < -1 || z.right > innerWidth + 1 || z.bottom > innerHeight + 1) o.push('kořen');
      const jm = (e) => (e.className.baseVal || e.className || e.tagName) + ' ' + e.textContent.slice(0, 30);
      root.querySelectorAll('*').forEach((e) => {
        if (e.closest('svg') && e.tagName !== 'svg') return;
        const a = R(e), v = g && g.contains(e) && e !== g, c = v && e.closest('.sh-cd');
        if (!a.width) return;
        if (a.right > z.right + 1 || a.left < z.left - 1 || (!v && (a.bottom > z.bottom + 1 || a.top < z.top - 1))) o.push('ven: ' + jm(e));
        if (c && !e.matches('.nabK')) { const b = R(c); if (a.left < b.left - 1 || a.right > b.right + 1 || a.top < b.top - 1 || a.bottom > b.bottom + 1) o.push('z karty: ' + jm(e)); }
        if (e !== g && !e.matches('.stL') && e.tagName !== 'svg' && e.clientWidth && e.scrollWidth > e.clientWidth + 1) o.push('text: ' + jm(e));
        const t = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (t && parseFloat(getComputedStyle(e).fontSize) < 12) o.push('písmo: ' + jm(e));
        if (t) { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(), b = R(e.closest('button,.dlK,.stO,.stP,.dlT,.k17h') || root); if (q.left < b.left - (b.width > 400 * z.width / 693 ? 1 : -1) || q.right > b.right - 1) o.push('přes okraj: ' + jm(e)); }
      });
      const B = ['.dlT', '.stP', '.nabS', '.sh-grid', '.stT', '.stA'].map((q) => [q, root.querySelector(q)]).filter((q) => q[1]);
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = R(B[i][1]), b = R(B[j][1]); if (a.right > b.left + 0.5 && b.right > a.left + 0.5 && a.bottom > b.top + 0.5 && b.bottom > a.top + 0.5) o.push('překryv: ' + B[i][0] + ' ' + B[j][0]); }
      const k = root.querySelector('.k65v,.stO'), d = root.querySelector('#dlS'); if (k && R(k).left < R(d).right) o.push('překryv: Dílna a barvy');
      // přeškrtnutá cena, sleva a název v pruhu nabídky vedle sebe
      const n = root.querySelector('.nabS'); if (n) { const c = [n.querySelector('.nabT b'), n.querySelector('.nabX'), n.querySelector('.nabP')].filter(Boolean); for (let i = 1; i < c.length; i++) if (R(c[i - 1]).right > R(c[i]).left) o.push('pruh: ' + jm(c[i])); }
      return o;
    });
    const prst = () => ev(() => [...document.querySelectorAll('.sat button')].map((b) => [b.className + b.id, b.getBoundingClientRect()]).filter((r) => r[1].width < 43.5 || r[1].height < 43.5).map((r) => r[0]));

    // --- výchozí stav = starý obchod
    await otevri();
    ok(T + 'výchozí: tři výbavy v menu, bez Šatny', await ev(() => document.querySelectorAll('.ak-slots .ak-sl1').length === 3 && !document.querySelector('.dl4')));
    await page.click('[data-look]', { position: { x: 100, y: 150 } }); await W(150);
    ok(T + 'výchozí: klepnutí na Santu = staré Postavy', await ev(() => !document.querySelector('.sat') && document.querySelectorAll('.sh-tab').length === 4 && /Postavy/.test(document.querySelector('.sh-tab.on').textContent) && !!document.querySelector('.sh-pv .sh-act')));

    // --- nový režim: řada výbavy
    await otevri('?obchod=novy');
    const rada = () => ev(() => { const o = [], z = innerWidth / document.querySelector('.ak-menu').getBoundingClientRect().width, S = [...document.querySelectorAll('.dl4 .ak-sl1')];
      const w = document.createTreeWalker(document.querySelector('.dl4'), NodeFilter.SHOW_TEXT); let n, min = 99;
      while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect(); if (!q.width) continue;
        const e = n.parentElement, k = e.getBoundingClientRect().width / (e.offsetWidth || e.getBoundingClientRect().width), f = parseFloat(getComputedStyle(e).fontSize) * k, b = e.closest('.ak-sl1,.odS').getBoundingClientRect();
        min = Math.min(min, f); if (q.left < b.left - (b.width > 400 * z.width / 693 ? 1 : -1) || q.right > b.right - 1) o.push('přes: ' + n.textContent); }
      const go = document.querySelector('#go').getBoundingClientRect(), s = document.querySelector('.dl4').getBoundingClientRect(), h = document.querySelector('.mnHt').getBoundingClientRect();
      if (s.bottom > go.top + 1) o.push('přes Hrát'); if (s.top < h.bottom) o.push('přes Převléknout');
      return { min: +min.toFixed(1), o, n: S.length }; });
    let r = await rada();
    ok(T + 'řada výbavy: čtyři tlačítka, písmo aspoň 12 px, nic nepřetéká', r.n === 4 && r.min >= 12 && !r.o.length, r);
    await shot('menu');
    await nastav({ d: 9000, one: { head: 1, sh: 1 }, gad: ['bell'] });
    await ev(() => { __t.k4do.gadToggle('bell'); __t.menu(); }); await W(150);
    r = await rada();
    ok(T + 'řada výbavy s koupeným Náskokem a Štítem (Vrátit, +500)', r.min >= 12 && !r.o.length && (await ev(() => /Vrátit/.test(document.querySelector('.dl4').textContent))), r);
    await shot('menu-vybava');
    await nastav({ one: { head: 1, sh: 2 }, d: 0, gad: [] });
    r = await rada(); ok(T + 'řada výbavy: oba štíty, bez dárků', r.min >= 12 && !r.o.length, r);
    await ev(() => { __t.set('nFl', 30); __t.sec(4); __t.menu(); }); await W(150); // K90: Náskok a Štít za Předměstím / 28, Gadgety za Centrem / 40
    r = await rada(); ok(T + 'řada výbavy se zamčenými Gadgety', r.min >= 12 && !r.o.length && r.n === 4, r);
    await shot('menu-gadgety-zamcene');
    await page.click('.dl4 .odG'); await W(100);
    ok(T + 'klepnutí na zamčené Gadgety řekne kdy', await ev(() => /Odemknou se/.test((document.querySelector('.n8say') || {}).textContent)));
    await ev(() => { __t.set('nFl', 20); __t.sec(3); __t.menu(); }); await W(150); // K90: Rudý měsíc za Vánicí / 20
    r = await rada(); ok(T + 'zamčený Náskok a Štít: věta čitelná', r.min >= 12 && !r.o.length, r);
    await shot('menu-naskok-zamceny');
    await nastav({ d: 3280, one: {}, gad: [], own: [] });

    // --- cesty do Šatny
    await page.click('[data-look]', { position: { x: 100, y: 150 } }); await W(150);
    ok(T + 'klepnutí na Santu v menu otevře Šatnu', await ev(() => !!document.querySelector('.sat') && document.querySelector('.dlT>b').textContent === 'Šatna' && !document.querySelector('.sh-tabs')));
    ok(T + 'konto vpravo nahoře', await ev(() => document.querySelector('#shBal').textContent.replace(/\D/g, '') === '3280'));
    const m1 = await ev(() => { const a = document.querySelector('#dlS').getBoundingClientRect(), b = document.querySelector('#backB').getBoundingClientRect(); return [a.left, a.top, a.width, a.height, b.left, b.top, b.width, b.height].map(Math.round); });
    await page.click('#dlS'); await W(150);
    const m2 = await ev(() => { const a = document.querySelector('#dlS').getBoundingClientRect(), b = document.querySelector('#backB').getBoundingClientRect(); return [a.left, a.top, a.width, a.height, b.left, b.top, b.width, b.height].map(Math.round); });
    ok(T + 'Dílna ze Šatny; tlačítka na stejném místě', (await ev(() => !document.querySelector('.sat') && document.querySelectorAll('.dlC').length === 5)) && m1.join() === m2.join(), [m1, m2]);
    await page.click('#dlS'); await W(150);
    ok(T + 'Šatna z Dílny', await ev(() => !!document.querySelector('.sat') && document.querySelector('#dlS').textContent === 'Dílna'));
    await page.click('#backB'); await W(200);
    ok(T + 'Zpět vede do menu', await ev(() => !!document.querySelector('.ak-menu.mn') && !document.querySelector('.sat')));

    // --- záložky a karty
    await satna();
    ok(T + 'tři záložky, vybrané Postavy', await ev(() => [...document.querySelectorAll('.stT button')].map((b) => b.textContent).join() === 'Postavy,Pohony,Stopy' && document.querySelector('.stT .on').textContent === 'Postavy'));
    for (const [t, n] of [['char', 'Postavy'], ['rocket', 'Pohony'], ['trail', 'Stopy']]) {
      await page.click(`.stT [data-t="${t}"]`); await W(150);
      const nova = await ev(() => [...document.querySelectorAll('.sat .sh-cd')].map((c) => c.dataset.i));
      // stejný seznam jako ve starém obchodě (včetně pořadí), nic ze zásoby
      const stara = await ev((t) => { localStorage.removeItem('nr-obchod'); __t.k4do.shop(t); const a = [...document.querySelectorAll('.sh-cd')].map((c) => c.dataset.i); localStorage.setItem('nr-obchod', 'novy'); __t.k4do.shop(t); return a; }, t);
      ok(T + n + ': karty = nabídka hry (' + nova.length + '), bez zásoby', nova.length > 5 && nova.join() === stara.join() && ZAS.length > 5 && !nova.some((i) => ZAS.includes(t + ':' + i)), [nova, stara]);
      let f = []; // každý kus zvlášť: název, štítky, tlačítko
      for (const i of nova) { await ev((i) => document.querySelector('.sat .sh-cd[data-i="' + i + '"]').click(), i); f = f.concat((await fit()).map((x) => i + ' ' + x)); }
      ok(T + n + ': každý kus se vejde do náhledu, karty i tlačítka', !f.length, [...new Set(f)].slice(0, 6));
      f = await prst(); ok(T + n + ': plochy pro prst aspoň 44 px', !f.length, f);
      await satna(t);
      await shot({ char: 'satna-postavy', rocket: 'satna-pohony', trail: 'satna-stopy' }[t]);
    }
    ok(T + 'žádné červené vlaječky, rámečky ani tituly', await ev(() => !document.querySelector('.sat .k17x:not(.nabK)') && !/Rámeč|Titul/.test(document.querySelector('.sat').textContent)));

    // --- barvy Santy v jedné kartě, nákup
    await satna();
    ok(T + 'Santa = jedna karta, tři kolečka, dvě se zámkem', await ev(() => !!document.querySelector('.sat .sh-cd[data-i=santa]') && !document.querySelector('.sat .sh-cd[data-i=santaB],.sat .sh-cd[data-i=santaG]') && document.querySelectorAll('.k65b').length === 3 && document.querySelectorAll('.k65b svg').length === 2));
    ok(T + 'nosí červeného: „Vybráno“', await ev(() => document.querySelector('.stA').textContent === 'Vybráno' && /Vybráno/.test(document.querySelector('.sh-cd[data-i=santa]').textContent)));
    await page.click('.k65b[data-i="santaB"]'); await W(120);
    ok(T + 'modrý: název, cena na kartě i Koupit 1 500, sám se nenasadí', await ev(() => document.querySelector('.stN').textContent === 'Santa modrý' && /1\s?500/.test(document.querySelector('.sh-cd.pk small').textContent) && /^Koupit\s*1\s?500$/.test(document.querySelector('#actB').textContent) && __t.pen().bank === 3280));
    await shot('satna-koupit');
    await ev(() => (__S.no = true)); await page.click('#actB'); await W(300);
    ok(T + 'odmítnutý nákup: hláška serveru, dárky zpátky, dál v Šatně', await ev(() => __t.pen().bank === 3280 && /Nemáš dost/.test((document.querySelector('.sat .n8say') || {}).textContent) && /Koupit/.test(document.querySelector('#actB').textContent)));
    await ev(() => { __S.no = false; __S.cena = 1500; __S.calls.length = 0; });
    await page.click('#actB');
    ok(T + 'nákup: hned −1 500, vlastní a má na sobě', await ev(() => __t.pen().bank === 1780 && document.querySelector('.stA').textContent === 'Vybráno' && document.querySelectorAll('.k65b svg').length === 1));
    await W(250);
    ok(T + 'nákup šel jednou přes server (kos char:santaB)', await ev(() => { const c = __S.calls.filter((q) => q[0] === 'nr_pen_kup'); return c.length === 1 && c[0][1].p_druh === 'kos' && c[0][1].p_id === 'char:santaB' && __t.pen().bank === __S.d && __S.own.includes('char:santaB'); }));
    await otevri();
    ok(T + 'po novém načtení má modrého na sobě', await ev(() => { __t.k4do.shop('char'); return document.querySelector('.stN').textContent === 'Santa modrý' && document.querySelector('.stA').textContent === 'Vybráno'; }));

    // --- „Chybí N“
    await page.click('.sh-cd[data-i="robot"]'); await W(120);
    ok(T + 'nemá na Robota: cena, Chybí a proužek', await ev(() => { const a = document.querySelector('.stA'), n = +a.querySelector('b').textContent.replace(/\D/g, ''); return a.classList.contains('no') && /^Chybí/.test(a.querySelector('b').textContent) && n === 12000 - __t.pen().bank && Math.abs(parseFloat(a.querySelector('.dlM i').style.width) - (100 * __t.pen().bank) / 12000) <= 1; }));
    const k0 = await ev(() => __t.pen().bank); await page.click('#actB', { force: true }); await W(100);
    ok(T + 'klepnutí na „Chybí“ nic nekoupí', (await ev(() => __t.pen().bank)) === k0 && (await ev(() => !__S.calls.some((q) => q[0] === 'nr_pen_kup'))));
    await shot('satna-chybi');
    let f = await fit(); ok(T + '„Chybí“ se vejde', !f.length, f.slice(0, 5));

    // --- nabídka dne
    await nastav({ d: 3280, own: [], nab: { kus: 'char:elf', puvodni: 5000, cena: 3250, sleva: 35, koupeno: false, zbyva: 18723 } });
    await satna('trail'); await page.click('#nabS'); await W(200);
    ok(T + 'pruh nabídky ukáže kus v mřížce', await ev(() => { const c = document.querySelector('.sh-cd.pk'), g = document.querySelector('.sh-grid').getBoundingClientRect(), q = c.getBoundingClientRect(); return c.dataset.i === 'elf' && q.top >= g.top && q.bottom <= g.bottom + 1 && /−35/.test(c.querySelector('.nabK').textContent) && document.querySelectorAll('.nabK').length === 1 && /5\s?000.*3\s?250/.test(document.querySelector('#nabS .nabP').textContent) && /5\s?000.*3\s?250/.test(document.querySelector('#actB').textContent); }));
    f = await fit(); ok(T + 'nabídka se vejde', !f.length, f.slice(0, 5));
    await shot('satna-nabidka');
    await page.click('#actB'); await W(250);
    ok(T + 'koupě v nabídce: −3 250 přes nab, pruh „Koupeno“', await ev(() => { const c = __S.calls.filter((q) => q[0] === 'nr_pen_kup'); return __t.pen().bank === 30 && c.length === 1 && c[0][1].p_druh === 'nab' && /Koupeno/.test(document.querySelector('#nabS').textContent) && !document.querySelector('.nabK'); }));
    f = await fit(); ok(T + '„Koupeno“ se vejde', !f.length, f.slice(0, 5));
    await nastav({ d: 48000, own: [], nab: { kus: 'rocket:star', puvodni: 24000, cena: 19200, sleva: 20, koupeno: false, zbyva: 40300 } });
    await satna('rocket'); await page.click('#nabS'); await W(150);
    f = await fit(); ok(T + 'delší název a pětimístné ceny se vejdou', !f.length, f.slice(0, 5));
    const y1 = await ev(() => document.querySelector('.sh-cd').getBoundingClientRect().top + document.querySelector('.sh-grid').scrollTop);
    await nastav({ d: 3280, nab: null }); await satna();
    ok(T + 'bez nabídky není pruh a mřížka je výš', (await ev(() => !document.querySelector('.nabS,.nabK'))) && (await ev(() => document.querySelector('.sh-cd').getBoundingClientRect().top)) < y1 - 40);
    f = await fit(); ok(T + 'bez nabídky se vejde', !f.length, f.slice(0, 5));
    await shot('satna-bez-nabidky');

    // --- vánoční kusy: štítek a konec prodeje
    await page.click('.sh-cd[data-i="elf"]'); await W(100);
    ok(T + 'vánoční kus: štítek Vánoce 2026 a do kdy', await ev(() => /Vánoce 2026/.test(document.querySelector('.stG').textContent) && /15\. 1\./.test(document.querySelector('.stO').textContent.replace(/\u00a0/g, ' '))));
    const v0 = await ev(() => document.querySelectorAll('.sat .sh-cd').length);
    await ev(() => sessionStorage.setItem('__pozde', '1')); await otevri(); await satna();
    ok(T + 'po 15. 1. vánoční kusy nejsou', await ev((v) => !document.querySelector('.sh-cd[data-i="elf"]') && document.querySelectorAll('.sat .sh-cd').length < v, v0));
    await ev(() => sessionStorage.removeItem('__pozde'));

    // --- bez připojení, zámek
    await otevri(); await ctx.setOffline(true); await satna();
    ok(T + 'bez připojení zavřeno, Dílna a Zpět zůstávají', await ev(() => !!document.querySelector('.sat .sh-off') && !document.querySelector('.sh-cd') && !!document.querySelector('#dlS') && !!document.querySelector('#backB')));
    f = await fit(); ok(T + '„bez připojení“ se vejde', !f.length, f.slice(0, 5));
    await shot('satna-offline');
    await ctx.setOffline(false);
    await ev(() => { __t.set('nFl', 1); __t.sec(0); __t.k4do.shop('up'); }); await W(100);
    ok(T + 'zamčené Postavy: v Dílně není tlačítko Šatna', await ev(() => !!document.querySelector('.dil') && !document.querySelector('#dlS')));
    await satna(); ok(T + 'zamčená Šatna: zámek s podmínkou, nic ke koupi', await ev(() => /Odemknou se za Vesnicí/.test(document.querySelector('.sat .sh-lockp').textContent) && !document.querySelector('.sh-cd')));

    // --- zbylá místa starého obchodu (Gadgety, Na let) vracejí do Dílny a Šatny
    await otevri(); await satna('gad');
    ok(T + 'ze starých Gadgetů vede záložka Šatna do Šatny', await ev(() => { const b = document.querySelector('.sh-tab[data-t=char]'); const n = b.textContent; b.click(); return n === 'Šatna' && !!document.querySelector('.sat'); }));
    await ctx.close();
  }
  await browser.close();
  ok('bez chyb na stránce', !errs.length, errs.slice(0, 3));
  console.log(L.join('\n'));
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + L.length + ' kontrol');
  process.exit(bad ? 1 : 0);
})();
