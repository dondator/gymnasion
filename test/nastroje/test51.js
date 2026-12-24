// K51: nabídka dne. node test51.js   (OUT=složka → snímky k51-*.png: obchod s nabídkou a po koupi, počítač 1280×720 a telefon 844×390)
// A) host: žádná nabídka. B) přihlášený hráč, podvržený server v prohlížeči: nabidkaDne(), pruh, štítek v mřížce, koupě za cenu
//    nabídky (server dostane 'nab' bez ceny), po koupi „Koupeno“, odmítnutá koupě, půlnoc, gadget, zamčené postavy, bez připojení nic.
// C) starší server bez nr_nabidka: null, obchod beze změny. Pravidla výběru a účtování hlídá test/server/test/penize.test.sql.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const { open, FILE, klic } = require('./h.js');
const OUT = process.env.OUT || '', U = '00000000-0000-0000-0000-0000000000f1', SID = 'T-' + U;
let bad = 0;
const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };

function mock(o) {
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid: o.sid, name: 'Testík', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const p = 'xm:' + o.sid + ':', ls = { tv: '3', fl: '5', intro: '1', tut: '3', sec: String(o.sec), pas: o.sec > 5 ? '2' : '0' };
  for (const k in ls) localStorage.setItem(p + k, ls[k]);
  window.__on = true;
  Object.defineProperty(Navigator.prototype, 'onLine', { get: () => window.__on, configurable: true });
  const S = (window.__S = { d: 21450, up: { mag: 2, x2: 1 }, own: ['char:santaB', 'trail:snow'], gad: [], one: {}, col: 0, calls: [], refuse: false,
    nab: Object.assign({ kus: 'rocket:star', puvodni: 24000, cena: 19200, sleva: 20, koupeno: false, konec: 'x', zbyva: 18723 }, o.nab || {}) });
  const pen = () => ({ d: S.d, own: S.own.slice(), gad: S.gad.slice(), up: S.up, one: S.one, col: S.col, ms: 5 });
  const F = {
    nr_info: () => ({ meritko: 'posun', kosm: {}, nej: {} }), nr_pen_stav: () => ({ ok: true, pen: pen() }),
    nr_pen_kup: (a) => {
      if (a.p_druh === 'nab') {
        if (S.refuse || !S.nab || S.nab.kus !== a.p_id) return { ok: false, duvod: 'Tahle nabídka dne už skončila.', pen: pen() };
        const q = a.p_id.split(':');
        S.d -= S.nab.cena; S.nab.koupeno = true; q[0] === 'gad' ? S.gad.push(q[1]) : S.own.push(a.p_id);
      } else { S.d -= 1500; S.own.push(a.p_id); }
      return { ok: true, pen: pen() };
    },
    nr_nabidka: () => ({ ok: true, nab: S.nab && Object.assign({}, S.nab) }),
    nr_zebricek: () => [], nr_profil_uloz: () => ({ ok: true }), nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [],
  };
  if (o.old) delete F.nr_nabidka;
  const cl = { rpc: (fn, a) => { S.calls.push([fn, a]); if (!window.__on) return Promise.resolve({ data: null, error: { message: 'Failed to fetch' } }); const f = F[fn]; return new Promise((r) => setTimeout(() => r({ data: f ? f(a || {}) : null, error: f ? null : { message: 'function ' + fn + ' does not exist' } }), 30)); },
    from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
  window.supabase = { createClient: () => cl };
}
(async () => {
  const errs = [], T = (s) => (s || '').replace(/\u00a0/g, ' ');
  {
    const h = await open({ width: 1280, height: 720 });
    await h.page.evaluate(() => __t.k4do.shop('char'));
    ok('A1 host bez účtu: nabidkaDne() = null, obchod bez pruhu', await h.page.evaluate(() => __t.nab() === null && !document.querySelector('.nabS,.nabK')));
    errs.push(...h.errs);
    await h.browser.close();
  }
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const hra = async (o = {}, vp = { width: 1280, height: 720 }, tel = false) => {
    const ctx = await browser.newContext({ viewport: vp, hasTouch: tel, isMobile: tel, deviceScaleFactor: tel ? 2 : 1 });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, Object.assign({ sid: SID, sec: 7 }, o));
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(FILE);
    await page.waitForFunction((old) => (old ? __S.calls.some((c) => c[0] === 'nr_nabidka') : __t.nab()) || (window.__n = (window.__n || 0) + 1) > 200, !!o.old || o.sec === 1, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(200);
    return page;
  };
  const cekej = (p, f) => p.waitForFunction(f, null, { timeout: 8000 }).then(() => true, () => false);
  const snim = async (p, n) => { if (OUT) { await p.waitForTimeout(n === 'odmitnuto' ? 0 : 500); await p.screenshot({ path: OUT + '/k51-' + n + '.png' }); } };
  // ---------- B) počítač
  {
    const p = await hra(), ev = (f, a) => p.evaluate(f, a);
    const n = await ev(() => { const x = __t.nab(); return Object.assign({ za: Math.round((x.konec - Date.now()) / 1000) }, x); });
    ok('B1 nabidkaDne(): kus, cena, puvodni, sleva, konec, koupeno', n.kus === 'rocket:star' && n.cena === 19200 && n.puvodni === 24000 && n.sleva === 20 && n.koupeno === false && n.za > 18600 && n.za <= 18723, n);
    ok('B2 načte se po spuštění sama a jednou', await ev(() => { for (let i = 0; i < 20; i++) __t.nab(); return __S.calls.filter((c) => c[0] === 'nr_nabidka').length === 1; }));
    for (const t of ['up', 'one', 'gad', 'char']) {
      const r = await ev((t) => { __t.k4do.shop(t); const s = document.querySelector('.nabS'), R = document.querySelector('.sh-root').getBoundingClientRect(); const over = [...document.querySelectorAll('.sh-root .sh-card, .sh-root .sh-note, .sh-root .sh-pv')].some((e) => e.getBoundingClientRect().bottom > R.bottom + 1 || e.getBoundingClientRect().top < s.getBoundingClientRect().bottom); return { txt: s && s.textContent, over }; }, t);
      ok('B3 pruh v záložce ' + t + ' a nic pod ním nepřetéká', /Nabídka dne.*Hvězdný motor.*−20 %.*24 000.*19 200.*Ještě 5 h 1\d min/.test(T(r.txt)) && !r.over, r);
      if (t !== 'char') await snim(p, 'obchod-' + t);
    }
    await p.click('#nabS');
    const d = await ev(() => { const c = document.querySelector('.sh-cd[data-i="star"]'), r = c.getBoundingClientRect(), g = document.querySelector('.sh-grid').getBoundingClientRect(); return { pn: document.querySelector('.sh-pn').textContent, buy: document.querySelector('#actB') && document.querySelector('#actB').textContent, cd: c.textContent, ks: document.querySelectorAll('.nabK').length, vid: r.top >= g.top - 2 && r.bottom <= g.bottom + 2 }; });
    ok('B4 klepnutí na pruh ukáže věc: tlačítko i karta s přeškrtnutou cenou a cenou po slevě, štítek jen u ní', d.pn === 'Hvězdný motor' && /24 000 *19 200/.test(T(d.buy)) && /−20 %.*24 000 *19 200/.test(T(d.cd)) && d.ks === 1 && d.vid, d);
    await snim(p, 'obchod');
    // odmítnutá koupě (server: nabídka skončila)
    await ev(() => (__S.refuse = true));
    await p.click('#actB');
    await cekej(p, () => __t.pen().busy === 0 && __t.state().bank === 21450);
    await cekej(p, () => __t.nab() && !__t.nab().koupeno);
    ok('B5 odmítnutá koupě: dárky zpět, nabídka znovu ze serveru, hláška', await ev(() => __t.state().bank === 21450 && !__t.nab().koupeno && /skončila/.test((document.querySelector('.n8say') || {}).textContent || '') && !!document.querySelector('#actB s')), await ev(() => ({ b: __t.state().bank, n: __t.nab(), say: (document.querySelector('.n8say') || {}).textContent, act: (document.querySelector('#actB') || {}).textContent, calls: __S.calls.slice(-4).map((c) => c[0]) })));
    await snim(p, 'odmitnuto');
    await ev(() => (__S.refuse = false));
    await p.click('#actB');
    // hra si hned připíše i 200 za třetí kus sbírky (kolekce), podvržený server ji nezná: 2450, po jeho odpovědi 2250
    const hned = await ev(() => ({ b: __t.state().bank, t: document.querySelector('.nabS').textContent, k: document.querySelectorAll('.nabK').length }));
    await cekej(p, () => __t.pen().busy === 0);
    const po = await ev(() => ({ b: __t.state().bank, d: __S.d, own: __S.own, a: __S.calls.filter((c) => c[0] === 'nr_pen_kup').pop()[1], n: __t.nab() }));
    ok('B6 koupě za 19 200: hned v obchodě, server potvrdil', [2250, 2450].includes(hned.b) && po.b === po.d && po.d === 2250 && po.own.includes('rocket:star'), { hned, po });
    ok('B7 hra posílá jen kus, žádnou cenu', JSON.stringify(Object.keys(po.a).sort()) === '["p_ach","p_druh","p_id"]' && po.a.p_druh === 'nab' && po.a.p_id === 'rocket:star', po.a);
    ok('B8 po koupi „Koupeno“ a odpočet do další, štítek slevy pryč', /Koupeno.*Další za 5 h/.test(T(hned.t)) && hned.k === 0 && po.n.koupeno === true, { hned, n: po.n });
    await snim(p, 'koupeno');
    // jiný kus za plnou cenu
    await ev(() => { document.querySelector('.sh-cd[data-i="jet"]').click(); });
    await p.click('#actB');
    await cekej(p, () => __t.pen().busy === 0);
    ok('B9 ostatní věci dál obyčejným nákupem', await ev(() => { const a = __S.calls.filter((c) => c[0] === 'nr_pen_kup').pop()[1]; return a.p_druh === 'kos' && a.p_id === 'rocket:jet'; }));
    // bez připojení
    await ev(() => { __on = false; dispatchEvent(new Event('offline')); __t.k4do.shop('char'); });
    ok('B10 bez připojení: null, obchod zavřený, žádný pruh', await ev(() => __t.nab() === null && !document.querySelector('.nabS') && !!document.querySelector('.sh-off')));
    // půlnoc: včerejší nabídka zmizí, přijde nová (gadget)
    await ev(() => { __on = true; __S.nab = { kus: 'gad:bomb', puvodni: 10000, cena: 7500, sleva: 25, koupeno: false, zbyva: 86000 }; __S.d = 9000; const D = Date.now, t = D() + 6 * 36e5; Date.now = () => t + (D() - t + 6 * 36e5); dispatchEvent(new Event('online')); });
    ok('B11 po půlnoci stará nabídka neplatí', await ev(() => { const n = __t.nab(); return n === null || n.kus === 'gad:bomb'; }));
    await p.waitForTimeout(5200);
    await ev(() => __t.pendo.flush().then(() => __t.nabdo.load(true)));
    ok('B12 a server pošle novou', await cekej(p, () => __t.nab() && __t.nab().kus === 'gad:bomb'));
    await ev(() => { __t.pendo.apply({ d: 9000, own: [], gad: [], up: {}, one: {}, col: 0, ms: 5 }); __t.k4do.shop('up'); });
    await p.click('#nabS');
    ok('B13 gadget v nabídce: pruh vede do Gadgetů, cena po slevě', /10000 *7500/.test(T(await ev(() => document.querySelector('.sh-buy[data-g="bomb"]').textContent))));
    await snim(p, 'gadget');
    await p.click('.sh-buy[data-g="bomb"]');
    await cekej(p, () => __t.pen().busy === 0);
    ok('B14 gadget koupený za 7 500', await ev(() => __S.d === 1500 && __t.state().bank === 1500 && __S.gad[0] === 'bomb' && /Koupeno/.test(document.querySelector('.nabS').textContent)), await ev(() => ({ d: __S.d, b: __t.state().bank, g: __S.gad })));
    await p.context().close();
  }
  // telefon: pruh se vejde, písmo aspoň 12 px
  {
    const p = await hra({ sid: SID + '-t', nab: { kus: 'char:elf', puvodni: 5000, cena: 3500, sleva: 30 } }, { width: 844, height: 390 }, true);
    await p.evaluate(() => { __t.k4do.shop('char'); document.getElementById('nabS').click(); });
    const m = await p.evaluate(() => { const s = document.querySelector('.nabS'), r = s.getBoundingClientRect(); return { sir: s.scrollWidth <= s.clientWidth + 1, vej: r.left >= 0 && r.right <= innerWidth, pis: Math.min(...[...s.querySelectorAll('small,b,em,s')].map((e) => parseFloat(getComputedStyle(e).fontSize))), txt: s.textContent }; });
    ok('T1 telefon 844×390: pruh celý v obrazovce, písmo aspoň 12 px', m.sir && m.vej && m.pis >= 12, m);
    await snim(p, 'tel-obchod');
    await p.evaluate(() => document.getElementById('actB').click());
    await cekej(p, () => __t.pen().busy === 0);
    await snim(p, 'tel-koupeno');
    await p.context().close();
  }
  // K65: nabídnutá barva Santy (zelená) – pruh ji otevře v kartě Santa, koupí se sleva, ostatní barvy beze změny
  {
    const p = await hra({ sid: SID + '-g', nab: { kus: 'char:santaG', puvodni: 1500, cena: 980, sleva: 35 } });
    const a = await p.evaluate(() => { __t.k4do.shop('up'); document.getElementById('nabS').click(); return { n: document.querySelector('.sh-pn').textContent, b: document.getElementById('actB').textContent, k: document.querySelector('.sh-cd[data-i="santa"] .nabK') && document.querySelectorAll('.nabK').length }; });
    ok('G1 nabídka na barvu Santy: pruh otevře zelenou, cena po slevě, štítek na kartě Santa', a.n === 'Santa zelený' && /1 500 *980/.test(T(a.b)) && a.k === 1, a);
    await p.evaluate(() => document.getElementById('actB').click());
    await cekej(p, () => __t.pen().busy === 0);
    ok('G2 server dostal kus char:santaG a hráč ho má', await p.evaluate(() => __S.calls.filter((c) => c[0] === 'nr_pen_kup').pop()[1].p_id === 'char:santaG' && __S.d === 20470 && __t.k17().sel.char === 'santaG' && !document.querySelector('.nabK')));
    await p.context().close();
  }
  {
    const p = await hra({ sid: SID + '-z', sec: 0 });
    ok('L1 postavy ještě zamčené: nabídka se neukazuje', await p.evaluate(() => { __t.k4do.shop('up'); return __t.nab() === null && !document.querySelector('.nabS'); }), await p.evaluate(() => ({ n: __t.nab(), u: __t.k4().unl })));
    await p.context().close();
  }
  {
    const p = await hra({ sid: SID + '-o', old: 1 });
    const r = await p.evaluate(() => { __t.k4do.shop('char'); for (let i = 0; i < 9; i++) __t.nab(); __t.nabdo.load(true); return { n: __t.nab(), s: !!document.querySelector('.nabS'), q: __S.calls.filter((c) => c[0] === 'nr_nabidka').length, open: __t.pen().open, cd: document.querySelectorAll('.sh-cd').length }; });
    ok('C1 starší server bez nabídky: null, obchod jako dřív, ptá se jen jednou', r.n === null && !r.s && r.q === 1 && r.open && r.cd > 5, r);
    await p.context().close();
  }
  await browser.close();
  ok('Z bez chyb na stránce', errs.length === 0, errs.slice(0, 3));
  console.log(L.join('\n'));
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + L.length + ' kontrol');
  process.exit(bad ? 1 : 0);
})();
