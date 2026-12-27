// K30: dárky a nákupy přes server. node test29.js   (OUT=složka → snímky obchodu bez připojení k30-*.png)
// A) host (T-host) beze změny: místní ekonomika, obchod otevřený, nákup a let mění konto v zařízení, žádná fronta.
// B) přihlášený hráč proti podvrženému serveru (v prohlížeči, bez sítě): stav serveru přebije upravené konto,
//    po letu dárky hned + potvrzení serveru (jeho hodnota vyhrává), bez připojení obchod zavřený a sloty nekoupí,
//    offline let ve frontě → po připojení odeslán, nad denní strop hláška, nákup potvrzen / odmítnut serverem,
//    denní dárek přes server. C) ceník ve hře = nr_pen_cenik v test/server/nr8_server.sql.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const path = require('path'), fs = require('fs');
const { open, FILE, klic } = require('./h.js');
const SQL = fs.readFileSync(path.resolve(__dirname, '..', 'server', 'nr8_server.sql'), 'utf8');
const OUT = process.env.OUT || '';
const U = '00000000-0000-0000-0000-0000000000e9', SID = 'T-' + U;
let bad = 0;
const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };

// podvržený server: peněženka v window.__S, window.__on = připojení
function mock(sid) {
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Testík', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const p = 'xm:' + sid + ':';
  if (!localStorage.getItem(p + 'tv')) {
    localStorage.setItem(p + 'tv', '3'); localStorage.setItem(p + 'fl', '5'); localStorage.setItem(p + 'intro', '1'); localStorage.setItem(p + 'tut', '3');
    localStorage.setItem(p + 'sec', '7'); localStorage.setItem(p + 'pas', '2');
    // podvod v zařízení: obří konto a vylepšení na maximu
    localStorage.setItem(p + 'bank', '999999'); localStorage.setItem(p + 'up', JSON.stringify({ mag: 5, x2: 5, sled: 5, gval: 5, met: 5 }));
  }
  window.__on = true;
  Object.defineProperty(Navigator.prototype, 'onLine', { get: () => window.__on, configurable: true });
  const S = (window.__S = { d: 5000, up: { mag: 1 }, own: [], gad: [], one: {}, col: 0, less: 0, refuse: false, offLeft: 4000, calls: [], id: 0, order: [], paid: [], over: null });
  const pen = () => ({ d: S.d, own: S.own.slice(), gad: S.gad.slice(), up: Object.assign({}, S.up), one: Object.assign({}, S.one), col: S.col, ms: S.ms, mv: S.mv, med: S.over ? S.paid.slice() : undefined });
  const E = (e) => (e && e.g | 0) + (e && e.gold | 0) + (e && e.cil | 0) + (e && e.lvl | 0);
  const F = {
    nr_info: () => ({ meritko: 'posun', kosm: {}, nej: {} }),
    nr_pen_stav: () => ({ ok: true, pen: pen() }),
    nr_let_start: () => { S.one = {}; return { ok: true, id: ++S.id }; },
    nr_let_konec: (a) => { S.order.push('let'); const e = a.p_sum.ear, c = e ? Math.max(0, E(e) - S.less) : 0; S.d += c; S.lastSum = a.p_sum;
      return Object.assign({ ok: true, stav: 'ok', skore: 1000, rekord: 1000, misto: 1, hracu: 1, okoli: [] }, e ? { pripsano: c, odmitnuto: E(e) - c, off: false, pen: pen() } : {}); },
    nr_pen_let_off: (a) => { const w = E(a.p_e.ear), c = Math.min(w, S.offLeft); S.offLeft -= c; S.d += c; S.offSeen = a.p_e; return { ok: true, pripsano: c, odmitnuto: w - c, off: true, strop: 4000, pen: pen() }; },
    nr_pen_denni: (a) => { S.d += 150; S.den = a; return { ok: true, pripsano: 150, pen: pen() }; },
    nr_pen_med: (a) => { S.order.push('med');
      if (!S.over) { S.d += 200; return { ok: true, pripsano: 200, pen: pen() }; }
      const ne = a.p_k.filter((k) => !S.over.includes(k)).map((k) => ({ k, ma: 47, chce: 200 })), an = a.p_k.filter((k) => S.over.includes(k));
      let c = 0; for (const k of an) if (!S.paid.includes(k)) { S.paid.push(k); c += S.C.med[k]; }
      S.d += c; return { ok: true, pripsano: c, ne, kar: S.kar || 0, pen: pen() }; },
    nr_pen_kup: (a) => {
      if (S.refuse) return { ok: false, duvod: 'Na to nemáš dost dárků.', pen: pen() };
      const C = S.C;
      if (a.p_druh === 'up') { const n = S.up[a.p_id] | 0; S.d -= C.up[a.p_id][n]; S.up[a.p_id] = n + 1; }
      else if (a.p_druh === 'one') { const n = S.one[a.p_id] | 0; S.d -= a.p_id === 'head' ? C.one.head : C.one.sh[Math.min(1, n)]; S.one[a.p_id] = n + 1; }
      else if (a.p_druh === 'gad') { S.d -= C.gad[a.p_id]; S.gad.push(a.p_id); }
      else if (a.p_druh === 'kos') { S.d -= C.kos[a.p_id]; S.own.push(a.p_id); }
      return { ok: true, pen: pen() };
    },
    nr_zebricek: () => [], nr_profil_uloz: () => ({ ok: true }), nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [],
  };
  if (/-nofn$/.test(sid)) for (const k in F) delete F[k]; // server bez nr8 (starší Supabase)
  const cl = { rpc: (fn, a) => { S.calls.push(fn); if (!window.__on) return Promise.resolve({ data: null, error: { message: 'Failed to fetch' } }); const f = F[fn]; return new Promise((r) => setTimeout(() => r({ data: f ? f(a || {}) : null, error: f ? null : { message: 'function ' + fn + ' does not exist' } }), 30)); },
    from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
  window.supabase = { createClient: () => cl };
}

(async () => {
  const allErrs = [];
  // ---------- C) ceník: hra × SQL
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 });
    const g = await page.evaluate(() => __t.pendo.cenik());
    const m = SQL.match(/nr_pen_cenik\(\)[\s\S]*?select '(\{[\s\S]*?\})'::jsonb/);
    const s = m ? JSON.parse(m[1]) : null;
    const norm = (o) => JSON.stringify(o, Object.keys(o || {}).length ? undefined : undefined, 0);
    const sortK = (o) => (Array.isArray(o) ? o.map(sortK) : o && typeof o === 'object' ? Object.keys(o).sort().reduce((a, k) => ((a[k] = sortK(o[k])), a), {}) : o);
    ok('C1 ceník v nr8_server.sql = ceník ve hře (vylepšení, věci na let, druhá šance, gadgety, kosmetika, denní dárek, úrovně, kolekce, medaile)', !!s && norm(sortK(s)) === norm(sortK(g)), s && Object.keys(g).filter((k) => JSON.stringify(sortK(g[k])) !== JSON.stringify(sortK(s[k]))));
    const pr = await page.evaluate(() => __t.pendo.prahy()), mp = SQL.match(/nr_med_prahy\(\)[\s\S]*?select '(\{[\s\S]*?\})'::jsonb/), sp = mp ? JSON.parse(mp[1]) : null;
    ok('C3 prahy medailí v nr8_server.sql = MEDS ve hře (K92: 60 medailí + 3 zrušené konce pasáží, hvězdy na úrovně)', !!sp && JSON.stringify(sortK(sp)) === JSON.stringify(sortK(pr)) && Object.keys(pr).reduce((a, k) => a + (k === 'hv' ? 0 : pr[k].length), 0) === 63 && pr.yr.join() === '2,3,4,5,7,6', { sp, pr });
    ok('C2 úroveň ve hře = vzorec serveru (úrovně 1–40)', await page.evaluate((c) => { for (let L = 1; L <= 40; L++) if (__t.k7do.lvlGift(L) !== Math.min(c.max, c.z + c.k * (L - 1))) return false; return true; }, g.lvl));
    // ---------- A) host beze změny
    const ev = (f, a) => page.evaluate(f, a);
    const h = await ev(() => { __t.bank(3000); __t.menu(); return __t.pen(); });
    ok('A1 host: místní ekonomika (bez serveru, obchod otevřený)', !h.srv && h.open && h.Q.length === 0, h);
    await ev(() => __t.k4do.shop('up'));
    await page.waitForTimeout(200);
    ok('A2 host: obchod bez hlášky o internetu', await ev(() => !document.querySelector('.sh-off') && !!document.querySelector('.sh-buy[data-u]')));
    await page.click('.sh-buy[data-u="mag"]');
    await page.waitForTimeout(150);
    const a3 = await ev(() => ({ bank: __t.econ().bank, up: __t.econ().upl.mag }));
    ok('A3 host: nákup vylepšení odečte v zařízení (3000 − 150)', a3.bank === 2850 && a3.up === 1, a3);
    const a4 = await ev(() => { __t.start(); for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); for (let i = 0; i < 120; i++) __t.step(1 / 60); __t.set('passDone', true); const b0 = __t.state().bank; __t.n8die(); return { b0, b1: __t.state().bank, q: __t.pen().Q.length }; });
    ok('A4 host: po letu dárky do konta v zařízení, nic do fronty', a4.b1 >= a4.b0 + 250 && a4.q === 0, a4);
    allErrs.push(...errs);
    await browser.close();
  }
  // ---------- B) přihlášený hráč, podvržený server
  {
    const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, SID);
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(FILE);
    const ev = (f, a) => page.evaluate(f, a);
    await ev((c) => (window.__S.C = c), await ev(() => __t.pendo.cenik()));
    await page.waitForTimeout(900);
    const b1 = await ev(() => ({ p: __t.pen(), up: __t.econ().upl, ls: localStorage.getItem('xm:' + JSON.parse(sessionStorage.getItem('gy-user-test')).sid + ':bank') }));
    ok('B1 server nalezen, obchod otevřený', b1.p.srv && b1.p.live && b1.p.open, b1.p);
    ok('B2 upravené konto v zařízení (999 999) přebije stav serveru (5 000), i v úložišti', b1.p.bank === 5000 && b1.ls === '5000', { bank: b1.p.bank, ls: b1.ls });
    ok('B3 upravená vylepšení (vše 5) přebije server (magnet 1)', JSON.stringify(b1.up) === '{"mag":1}', b1.up);
    // let online: dárky hned po letu, server potvrdí méně → jeho hodnota vyhrává
    const fly = () => ev(() => { __t.set('norev', 1); __t.start(); for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); for (let i = 0; i < 60; i++) __t.step(1 / 60); __t.set('passDone', true); const b0 = __t.state().bank; __t.n8die(); return { b0, b1: __t.state().bank, q: __t.pen().Q.map((x) => ({ e: x.e, ear: x.ear })) }; });
    await ev(() => (window.__S.less = 37));
    const f1 = await fly();
    ok('B4 po letu dárky v kontě hned (aspoň +250 za kapitolu) a let čeká ve frontě', f1.b1 >= f1.b0 + 250 && f1.q.length === 1 && f1.q[0].e === f1.b1 - f1.b0 && f1.q[0].ear.cil >= 250, f1);
    await page.waitForTimeout(700);
    const f1b = await ev(() => ({ bank: __t.state().bank, d: window.__S.d, q: __t.pen().Q.length, sum: window.__S.lastSum }));
    ok('B5 server potvrdil let (cid + ear v souhrnu letu) a jeho hodnota vyhrála (o 37 méně)', f1b.q === 0 && f1b.bank === f1b.d && f1b.bank === f1.b1 - 37 && !!f1b.sum.cid && !!f1b.sum.ear, { f1b, b1: f1.b1 });
    // nákup online: hra hned, server potvrdí
    await ev(() => { __t.menu(); __t.k4do.shop('up'); });
    await page.waitForTimeout(200);
    const bk0 = await ev(() => __t.state().bank);
    await page.click('.sh-buy[data-u="x2"]');
    await page.waitForTimeout(400);
    const k1 = await ev(() => ({ bank: __t.state().bank, d: window.__S.d, up: __t.econ().upl, sup: window.__S.up }));
    ok('B6 nákup vylepšení online: odečteno a potvrzeno serverem', k1.bank === bk0 - 150 && k1.d === k1.bank && k1.up.x2 === 1 && k1.sup.x2 === 1, k1);
    // server nákup odmítne → hra se vrátí na stav serveru
    await ev(() => (window.__S.refuse = true));
    // klepnutí a čtení v jednom kroku: server odpoví za chvilku, na vytíženém počítači by se to jinak nestihlo
    const k2a = await ev(() => (document.querySelector('.sh-buy[data-u="mag"]').click(), __t.econ().upl.mag));
    await page.waitForTimeout(400);
    const k2 = await ev(() => ({ bank: __t.state().bank, d: window.__S.d, up: __t.econ().upl }));
    ok('B7 odmítnutý nákup: hra ho nejdřív ukáže, pak vrátí podle serveru', k2a === 2 && k2.up.mag === 1 && k2.bank === k2.d, { k2a, k2 });
    await ev(() => (window.__S.refuse = false));
    // bez připojení: obchod zavřený, sloty nekoupí
    await ev(() => { window.__on = false; dispatchEvent(new Event('offline')); __t.k4do.shop('up'); });
    await page.waitForTimeout(250);
    const o1 = await ev(() => { const e = document.querySelector('.sh-off'); return { txt: e && e.textContent, buy: document.querySelectorAll('.sh-buy').length, open: __t.pen().open }; });
    ok('B8 bez připojení: obchod zavřený s hláškou „Obchod potřebuje internet“, žádné tlačítko koupit', /Obchod potřebuje internet/.test(o1.txt || '') && o1.buy === 0 && !o1.open, o1);
    for (const t of ['one', 'gad', 'char']) {
      await ev((t) => { const b = document.querySelector('.sh-tab[data-t="' + t + '"]'); if (b) b.click(); }, t);
      await page.waitForTimeout(120);
      ok('B9 bez připojení zavřená i záložka ' + t, await ev(() => !!document.querySelector('.sh-off') && !document.querySelector('.sh-buy')));
    }
    if (OUT) await page.screenshot({ path: OUT + '/k30-obchod-offline-1280.png' });
    await page.click('#backB');
    await page.waitForTimeout(250);
    const s0 = await ev(() => ({ bank: __t.state().bank, one: JSON.stringify(__t.k4().ONE), n: document.querySelectorAll('[data-one]').length }));
    await ev(() => { const b = document.querySelector('[data-one="head"]') || document.querySelector('[data-one]'); if (b) b.click(); });
    await page.waitForTimeout(150);
    const s1 = await ev(() => ({ bank: __t.state().bank, one: JSON.stringify(__t.k4().ONE), say: (document.querySelector('.n8say') || {}).textContent }));
    ok('B10 bez připojení: slot Náskok / Štít nic nekoupí a řekne proč', s0.n > 0 && s1.bank === s0.bank && s1.one === s0.one && /jen s připojením/.test(s1.say || ''), { s0, s1 });
    // offline let: dárky hned, ve frontě; po připojení odeslán; nad denní strop hláška
    await ev(() => (window.__S.offLeft = 100));
    const f2 = await fly();
    ok('B11 offline let: dárky hned, let ve frontě', f2.b1 >= f2.b0 + 250 && f2.q.length === 1, f2);
    await page.waitForTimeout(400);
    ok('B12 offline: fronta zůstává (nic se neztratí)', await ev(() => __t.pen().Q.length === 1 && !window.__S.offSeen));
    await ev(() => { window.__on = true; dispatchEvent(new Event('online')); });
    await page.waitForTimeout(900);
    const say13 = await ev(() => (document.querySelector('.n8say') || {}).textContent);
    await ev(() => __t.menu());
    await page.waitForTimeout(300);
    const f2b = await ev(() => ({ q: __t.pen().Q.length, bank: __t.state().bank, d: window.__S.d, seen: window.__S.offSeen, say: (document.querySelector('.n8say') || {}).textContent, open: __t.pen().open }));
    ok('B13 po připojení let odeslán (s délkou letu) a připsáno jen do denního stropu – hodnota serveru', f2b.q === 0 && f2b.bank === f2b.d && !!f2b.seen && typeof f2b.seen.dur === 'number' && !!f2b.seen.sum && f2b.seen.sum.g >= 0 && f2b.seen.yr >= 1 && f2b.seen.p1 >= f2b.seen.p0 && f2b.bank === f2.b0 + 100, { f2b, b0: f2.b0 });
    ok('B14 hráč dostal krátké vysvětlení stropu', /nejvýš 4\s?000 dárků/.test(say13 || ''), say13);
    ok('B15 po připojení obchod zase otevřený', f2b.open);
    // denní dárek přes server
    const dg = await ev(() => { __t.k7day(null); const y = __t.k7(); __t.k7do.set({ Y: { gift: '' } }); const r = __t.k7do.k7GiftTake(); return { r, q: __t.pen().Q.length }; });
    await page.waitForTimeout(400);
    const dg2 = await ev(() => ({ q: __t.pen().Q.length, den: window.__S.den, bank: __t.state().bank, d: window.__S.d }));
    ok('B16 denní dárek: hra hned, server potvrdí (den série + datum)', dg.r > 0 && dg2.q === 0 && !!dg2.den && dg2.den.p_d >= 1 && dg2.bank === dg2.d, { dg, dg2 });
    allErrs.push(...errs);
    // snímek 390×844 (telefon na výšku, hra otočená)
    if (OUT) {
      const c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      await c2.route(/^https?:/, (r) => r.abort());
      await klic(c2);
      await c2.addInitScript(mock, SID);
      const p2 = await c2.newPage();
      p2.on('pageerror', (e) => allErrs.push(String(e)));
      await p2.goto(FILE);
      await p2.waitForTimeout(900);
      await p2.evaluate(() => { window.__on = false; __t.k4do.shop('up'); });
      await p2.waitForTimeout(300);
      await p2.screenshot({ path: OUT + '/k30-obchod-offline-390.png' });
    }
    await browser.close();
  }
  // ---------- D) přihlášený hráč, ale Supabase ještě bez nr8: místní ekonomika jako dřív
  {
    const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, SID + '-nofn');
    const page = await ctx.newPage();
    page.on('pageerror', (e) => allErrs.push(String(e)));
    await page.goto(FILE);
    await page.waitForTimeout(900);
    const d = await page.evaluate(() => __t.pen());
    ok('D1 server bez nr8: místní ekonomika, obchod otevřený, konto ze zařízení', !d.srv && d.open && d.bank === 999999, { srv: d.srv, open: d.open, bank: d.bank });
    await browser.close();
  }
  // ---------- E) K46: starší server (ceník se 3 stupni medailí, ms nehlásí) × nový (ms 5)
  {
    const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, SID + '-med');
    const page = await ctx.newPage();
    page.on('pageerror', (e) => allErrs.push(String(e)));
    await page.goto(FILE);
    await page.waitForTimeout(900);
    const e1 = await page.evaluate(() => { __t.k12do.set({ S: { near: 13000 }, got: {}, clm: {} }); __t.k12do.medCheck(null, false); const w = __t.k12().wait.filter((k) => /^nr/.test(k)).join(), r = __t.k12do.medClaim('nr'); return { srv: __t.pen().srv, w, r, r2: __t.k12do.medClaim('nr'), got5: !!__t.k12().M.got.nr5, clm4: !!__t.k12().M.clm.nr4 }; });
    ok('E1 starší server: vyzvednout jdou jen stupně 1–3, ametyst a diamant čekají (nic nepropadne)', e1.srv && e1.w === 'nr1,nr2,nr3' && e1.r === 3950 && e1.r2 === 0 && e1.got5 && !e1.clm4, e1);
    await page.waitForTimeout(300);
    const e2 = await page.evaluate(async () => { __S.ms = 5; await new Promise((r) => { __t.k7do.k7GiftTake(); setTimeout(r, 500); }); return { w: __t.k12().wait.filter((k) => /^nr/.test(k)).join(), r: __t.k12do.medClaim('nr') }; });
    ok('E2 nový server (ms 5): ametyst a diamant jdou vyzvednout (+4 500 a +9 000)', e2.w === 'nr4,nr5' && e2.r === 13500, e2);
    await browser.close();
  }
  // ---------- F) K53: server ověřuje splnění medailí
  {
    const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, SID + '-over');
    const page = await ctx.newPage();
    page.on('pageerror', (e) => allErrs.push(String(e)));
    await page.goto(FILE);
    await page.waitForTimeout(900);
    const ev = (f, a) => page.evaluate(f, a);
    await ev(() => { __S.C = __t.pendo.cenik(); __S.ms = 5; __S.over = ['fl1', 'nr1']; __t.pendo.apply({ d: __S.d, ms: 5, med: [] }); __t.menu(); __t.k12do.set({ S: { fl: 200, near: 100 }, got: {}, clm: {} }); __t.k12do.medCheck(null, false); });
    const f1 = await ev(() => { const b0 = __t.state().bank; return { b0, r: __t.k12do.medClaim('fl'), b1: __t.state().bank }; });
    await page.waitForFunction(() => __t.pen().Q.length === 0);
    await page.waitForTimeout(150);
    const f2 = await ev(() => ({ bank: __t.state().bank, d: __S.d, c: Object.keys(__t.k12().M.clm), w: __t.k12().wait.filter((k) => /^fl/.test(k)).join(), say: (document.querySelector('.n8say') || {}).textContent }));
    ok('F1 neuznaný stupeň: dárky se vrátí na stav serveru a medaile zase čeká na vyzvednutí', f1.r === 600 && f1.b1 === f1.b0 + 600 && f2.bank === f1.b0 + 100 && f2.bank === f2.d && f2.c.includes('fl1') && !f2.c.includes('fl2') && f2.w === 'fl2', { f1, f2 });
    ok('F2 hráč ví proč: „Medaile … čeká: server zatím zná jen 47 z 200. Nic nepropadá.“', /Počet letů.*47 z 200.*Nic nepropadá/.test(f2.say || ''), f2.say);
    const vejde = await ev(() => { const a = document.querySelector('.n8say').getBoundingClientRect(); return a.left >= 0 && a.right <= innerWidth; });
    ok('F3 hláška se vejde na obrazovku', vejde);
    await ev(() => { __S.over.push('fl2'); __t.k12do.medClaim('fl'); });
    await page.waitForFunction(() => __t.pen().Q.length === 0);
    ok('F4 po splnění vyzvednuto napodruhé', await ev(() => __t.state().bank === __S.d && __t.k12().M.clm.fl2 && __S.paid.includes('fl2')));
    // medaile vyzvednutá hned po letu jde na server až po zápisu letu
    await ev(() => { __S.order = []; __t.start(); for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); for (let i = 0; i < 60; i++) __t.step(1 / 60); __t.n8die(); __t.k12do.medClaim('nr'); });
    await page.waitForFunction(() => __t.pen().Q.length === 0, null, { timeout: 20000 });
    const f5 = await ev(() => ({ o: __S.order.join(), p: __S.paid.includes('nr1'), b: __t.state().bank === __S.d }));
    ok('F5 medaile hned po letu: na server nejdřív let, pak medaile', f5.o === 'let,med' && f5.p && f5.b, f5);
    // vyplacená na jiném zařízení = tady vyzvednutá; vyzvednutá jen v prohlížeči = zase čeká
    const f6 = await ev(() => { __t.k12do.set({ got: { fl1: 'a', ch1: 'a' }, clm: { ch1: 'a', p1: 'old' } }); __t.pendo.apply({ d: __S.d, ms: 5, med: ['fl1'] }); return Object.keys(__t.k12().M.clm).sort().join(); });
    ok('F6 vyplacené stupně drží server (jiné zařízení, upravený prohlížeč)', f6 === 'fl1,p1', f6);
    await browser.close();
  }
  // ---------- G) K92: medaile za roky a výzvy × starší server (mv nehlásí) a server po nr11_update_1_1_2.sql (mv 2)
  {
    const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, SID + '-k92');
    const page = await ctx.newPage();
    page.on('pageerror', (e) => allErrs.push(String(e)));
    await page.goto(FILE);
    await page.waitForTimeout(900);
    const ev = (f, a) => page.evaluate(f, a);
    const g1 = await ev(async () => {
      __S.C = __t.pendo.cenik(); __S.ms = 5; __S.over = ['home', 'yr1', 'vvzd', 'lv1']; __t.pendo.apply({ d: __S.d, ms: 5, med: [] });
      __t.sec(12); __t.set('yr', 3); __t.k7do.set({ L: { lvl: 5, st: 0 } }); __t.k12do.set({ S: { vz: { vvzd: 1 } }, got: {}, clm: {} }); __t.k12do.medCheck(null, false); __t.menu();
      const K = __t.k12(), b0 = __t.state().bank, r = ['home', 'yr1', 'vvzd'].map((k) => __t.k12do.medClaim(k));
      __t.k12do.open(0); await new Promise((q) => setTimeout(q, 200));
      const c = document.querySelector('.k12c[data-m=home]'), o = { srv: __t.pen().srv, got: ['home', 'yr1', 'vvzd'].every((k) => !!K.M.got[k]), w: K.wait.join(), r, d: __t.state().bank - b0, on: c.className, take: !!c.querySelector('.k12take'), txt: c.querySelector('.k12r').textContent, hk: document.querySelector('.k12hk').textContent, calls: __S.order.filter((x) => x === 'med').length };
      document.querySelector('.k7w').remove(); return o;
    });
    ok('G1 starší server: roky a výzvy jsou splněné, ale nejdou vyzvednout (nic se nepřipíše ani neodešle), ostatní medaile ano', g1.srv && g1.got && g1.w === 'lv1' && g1.r.join() === '0,0,0' && g1.d === 0 && g1.calls === 0, g1);
    ok('G2 starší server: karta roku není „získaná“ a říká „Odměna po aktualizaci hry“, bez tlačítka', !/\bon\b|\bcl\b/.test(g1.on) && !g1.take && g1.txt === 'Odměna po aktualizaci hry' && g1.hk === '0/60', g1);
    const g3 = await ev(async () => { __S.mv = 2; await new Promise((r) => { __t.k7do.k7GiftTake(); setTimeout(r, 500); }); const w = __t.k12().wait.join(), b0 = __t.state().bank, r = ['home', 'yr1', 'vvzd'].map((k) => __t.k12do.medClaim(k)); await new Promise((q) => setTimeout(q, 600)); return { w, r, d: __t.state().bank - b0, bank: __t.state().bank, sd: __S.d, n: __t.k12().n, paid: __S.paid.join() }; });
    ok('G3 po SQL (mv 2): roky a výzvy jdou vyzvednout s novými odměnami (3 000, 5 000, 1 500), konto hry = server', g3.w === 'home,yr1,vvzd,lv1' && g3.r.join() === '3000,5000,1500' && g3.d === 9500 && g3.bank === g3.sd && g3.n === 3 && g3.paid === 'home,yr1,vvzd', g3);
    // zrušené konce pasáží: splněné a nevyzvednuté odejdou na server při převodu samy
    const g4 = await ev(async () => { __S.over.push('p2', 'p3'); __S.order = []; __t.k12do.set({ got: { p1: 'a', p2: 'a', p3: 'a', home: 'a', yr1: 'a', vvzd: 'a' }, clm: { p1: 'a', home: 'a', yr1: 'a', vvzd: 'a' }, v: 2 }); const b0 = __t.state().bank; __t.k12do.medCheck(null, false); const d0 = __t.state().bank - b0; await new Promise((q) => setTimeout(q, 600)); __t.k12do.medCheck(null, false); return { d0, d: __t.state().bank - b0, sd: __S.d, bank: __t.state().bank, paid: __S.paid.join(), med: __S.order.join(), v: __t.k12().M.v }; });
    ok('G4 převod: nevyzvednuté Světla města a Nad oblaky (400 + 600) vyplatí server jednou', g4.d0 === 1000 && g4.d === 1000 && g4.bank === g4.sd && /p2,p3$/.test(g4.paid) && g4.med === 'med' && g4.v === 3, g4);
    await browser.close();
  }
  ok('Z bez chyb na stránce', allErrs.length === 0, allErrs.slice(0, 3));
  console.log(L.join('\n'));
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + L.length + ' kontrol');
  process.exit(bad ? 1 : 0);
})();
