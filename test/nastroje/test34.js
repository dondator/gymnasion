// K34: zpětná vazba. node test34.js   (OUT=složka → snímky stavba-napsat.png, stavba-odmena.png a pomocné k34-*.png)
// A) host: okno jen ve variantě B, hned řekne proč to nejde, nic se neodešle, otázka „Baví tě to?“ se neukáže.
// B) přihlášený hráč proti podvrženému serveru: vstup z nastavení a pauzy, odeslání (druh, text, údaje), odměna jen poprvé,
//    hláška serveru, bez připojení nic a text zůstane, okno při psaní na telefonu nad klávesnicí.
// C) pravidla otázky: 20 letů, druhý den, jen po návratu z letu, ne přes jiné okno, odklad 3 dny nejvýš dvakrát, známka hned,
//    druhé kolo po 7 dnech, pak konec; nepodařené uložení = znovu zítra.
// D) přihlašovací stránka: značka ?z=… se po registraci pošle jednou, neplatná vůbec, u přihlášení starého účtu nikdy.
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const path = require('path');
const { open, FILE, INDEX, klic } = require('./h.js');
const OUT = process.env.OUT || '';
const SID = 'T-00000000-0000-0000-0000-0000000000ea';
let bad = 0;
const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };

// podvržený server: window.__S (d = dárky, posl = přijaté ohlasy, radce, err = odmítnutí), window.__on = připojení
function mock(sid) {
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Testík', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const p = 'xm:' + sid + ':';
  if (!localStorage.getItem(p + 'tv')) {
    localStorage.setItem(p + 'tv', '3'); localStorage.setItem(p + 'fl', '5'); localStorage.setItem(p + 'intro', '1'); localStorage.setItem(p + 'tut', '3');
    localStorage.setItem(p + 'sec', '7'); localStorage.setItem(p + 'pas', '2');
  }
  window.__on = true;
  Object.defineProperty(Navigator.prototype, 'onLine', { get: () => window.__on, configurable: true });
  const S = (window.__S = { d: 1000, posl: [], radce: false, err: '', id: 0 });
  const pen = () => ({ d: S.d, own: [], gad: [], up: {}, one: {}, col: 0 });
  const F = {
    nr_info: () => ({ meritko: 'posun', ohlasy: true, kosm: { ramecky: [], tituly: ['novacek'] }, nej: {} }),
    nr_pen_stav: () => ({ ok: true, pen: pen() }),
    nr_let_start: () => ({ ok: true, id: ++S.id }),
    nr_let_konec: () => ({ ok: true, stav: 'ok', skore: 1000, rekord: 1000, misto: 1, hracu: 1, okoli: [], pripsano: 0, pen: pen() }),
    nr_ohlas_posli: (a) => {
      if (S.err) return { ok: false, duvod: S.err };
      S.posl.push(a);
      if (a.p_druh === 'bavi' || S.radce || a.p_text.trim().length < 20) return { ok: true, id: S.posl.length };
      S.radce = true; S.d += 300;
      return { ok: true, id: S.posl.length, odmena: { darky: 300, titul: 'radce' }, pen: pen() };
    },
    nr_zebricek: () => [], nr_profil_uloz: () => ({ ok: true }), nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [], nr_pen_denni: () => ({ ok: true, pen: pen() }), nr_pen_med: () => ({ ok: true, pen: pen() }),
  };
  const cl = { rpc: (fn, a) => { if (!window.__on) return Promise.resolve({ data: null, error: { message: 'Failed to fetch' } }); const f = F[fn]; return new Promise((r) => setTimeout(() => r({ data: f ? JSON.parse(JSON.stringify(f(a || {}))) : null, error: f ? null : { message: 'function ' + fn + ' does not exist' } }), 30)); },
    from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
  window.supabase = { createClient: () => cl };
}
const TXT = 'Líbilo by se mi závodit s kamarádem ve stejném levelu.';

(async () => {
  const errs = [];
  // ---------- A) host
  {
    const { browser, page, errs: e } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
    await page.evaluate(() => { __t.sec(9); __t.menu(); });
    await page.click('#akSetB'); await page.click('[data-oh]');
    const a = await page.evaluate(() => ({ n: document.querySelectorAll('.ohw').length, m: document.querySelector('.oh-m').textContent, tabs: [...document.querySelectorAll('.oh-tab')].map((q) => q.textContent).join(), dis: document.querySelector('.oh-send').disabled }));
    ok('A1 okno z nastavení: štítky Nápad, Chyba, Pochvala a hláška, že psát jde jen z účtu', a.n === 1 && a.tabs === 'Nápad,Chyba,Pochvala' && /jen z účtu/.test(a.m) && a.dis, a);
    await page.fill('.oh-f textarea', TXT); await page.click('.oh-send'); await page.waitForTimeout(150);
    const b = await page.evaluate(() => ({ m: document.querySelector('.oh-m').textContent, v: document.querySelector('.oh-f textarea').value, ok: !!document.querySelector('.oh-ok') }));
    ok('A2 host: neodešle se, text zůstane, hláška v okně', /jen z účtu/.test(b.m) && b.v === TXT && !b.ok, b);
    const c = await page.evaluate(() => { __t.ohlas.fl(50); localStorage.setItem('xm:T-host:ohq', JSON.stringify({ d0: 1 })); return __t.ohlas.due(); });
    ok('A3 host: otázka „Baví tě to?“ se neukáže', !c);
    errs.push(...e); await browser.close();
  }
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const game = async (vp, touch) => {
    const ctx = await browser.newContext({ viewport: vp, hasTouch: !!touch, isMobile: !!touch });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, SID);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(FILE); await page.waitForTimeout(900);
    return { ctx, page, ev: (f, a) => page.evaluate(f, a) };
  };
  // ---------- B) odeslání
  {
    const { ctx, page, ev } = await game({ width: 1280, height: 720 });
    await page.click('#akSetB'); await page.click('[data-oh]');
    ok('B1 přihlášený hráč: žádná hláška, prázdné pole = Odeslat nejde', await ev(() => !document.querySelector('.oh-m').textContent && document.querySelector('.oh-send').disabled));
    await page.fill('.oh-f textarea', TXT);
    if (OUT) { await page.waitForTimeout(300); await page.screenshot({ path: OUT + '/stavba-napsat.png' }); }
    // bez připojení: hláška, text zůstane, po připojení jde poslat
    await ev(() => (window.__on = false));
    await page.click('.oh-send'); await page.waitForTimeout(150);
    const o = await ev(() => ({ m: document.querySelector('.oh-m').textContent, v: document.querySelector('.oh-f textarea').value, n: __S.posl.length }));
    ok('B2 bez připojení: krátká hláška, nic se neodešle, text zůstane', /Bez připojení/.test(o.m) && o.v === TXT && o.n === 0, o);
    await ev(() => { window.__on = true; __S.err = 'Dnes už to stačí. Zkus to zítra.'; });
    await page.click('.oh-send'); await page.waitForTimeout(200);
    ok('B3 odmítnutí serveru (limit) ukáže jeho text', (await ev(() => document.querySelector('.oh-m').textContent)) === 'Dnes už to stačí. Zkus to zítra.');
    await ev(() => (__S.err = ''));
    await page.click('.oh-tab:nth-child(2)');
    await ev(() => { const b = document.querySelector('.oh-send'); b.click(); b.click(); });
    await page.waitForTimeout(400);
    const s = await ev(() => ({ p: __S.posl, t: (document.querySelector('.oh-ok') || {}).textContent, bank: __t.state().bank, ti: __t.n8().kosm.tituly }));
    const c = (s.p[0] || {}).p_ctx || {};
    ok('B4 dvojí klepnutí pošle jednu zprávu se správným druhem a textem', s.p.length === 1 && s.p[0].p_druh === 'chyba' && s.p[0].p_text === TXT && s.p[0].p_znamka === null, s.p);
    ok('B5 údaje: verze, rok, kapitola, půlka, počet letů, zařízení', !!c.verze && c.rok === 1 && c.kap >= 1 && c.kap <= 4 && (c.pul === 1 || c.pul === 2) && c.let >= 0 && c.w === 1280 && c.h === 720 && c.dotyk === false && c.ua.length <= 120, c);
    ok('B6 poprvé: poděkování s odměnou, dárky hned na kontě, titul Rádce k výběru', /Díky!/.test(s.t) && /300 dárků/.test(s.t) && /Titul Rádce/.test(s.t) && s.bank === 1300 && s.ti.includes('radce'), s);
    if (OUT) { await page.waitForTimeout(300); await page.screenshot({ path: OUT + '/stavba-odmena.png' }); }
    await page.click('.ohw .svx');
    // podruhé z pauzy: jen „Díky!“
    await ev(() => { __t.menu(); __t.start(); for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); });
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    await page.click('[data-oh]'); await page.fill('.oh-f textarea', TXT + ' mezerník  a P');
    await page.click('.oh-send'); await page.waitForTimeout(300);
    const z = await ev(() => ({ t: (document.querySelector('.oh-ok') || {}).textContent, n: __S.posl.length, st: __t.state().st }));
    ok('B7 podruhé (z pauzy) jen „Díky!“ bez odměny, let čeká dál', z.t === 'Díky!' && z.n === 2 && z.st === 'play', z);
    await ctx.close();
    // telefon: při psaní zůstane pole, štítky i Odeslat nad klávesnicí (190 px z 390)
    const m = await game({ width: 844, height: 390 }, true);
    await m.ev(() => { __t.menu(); __t.ohlas.open(); });
    await m.page.tap('.oh-f textarea'); await m.page.keyboard.type('Ahoj'); await m.page.waitForTimeout(200);
    const k = await m.ev(() => Math.max(...[...document.querySelectorAll('.oh-tab,.oh-f,.oh-send')].map((q) => q.getBoundingClientRect().bottom)));
    ok('B8 telefon: při psaní je vše důležité nad klávesnicí', k <= 200, k);
    if (OUT) await m.page.screenshot({ path: OUT + '/k34-napsat-telefon.png' });
    await m.page.tap('.oh-send'); await m.page.waitForTimeout(400);
    ok('B9 telefon: krátký text se odešle bez odměny', (await m.ev(() => document.querySelector('.oh-ok') && document.querySelector('.oh-ok').textContent)) === 'Díky!');
    await m.ctx.close();
  }
  // ---------- C) otázka
  {
    const { ctx, page, ev } = await game({ width: 1280, height: 720 });
    const day0 = Math.floor(Date.now() / 864e5) + 2, D = (n) => new Date((day0 + n) * 864e5).toISOString().slice(0, 10);
    const day = (n) => ev((d) => __t.k7day(d), D(n));
    // návrat z letu: počet letů +1 a menu (skutečný let je C9)
    const ret = async (fl) => { await ev((n) => { __t.ohlas.fl(n); __t.menu(); }, fl); await page.waitForTimeout(1150); return ev(() => !!document.querySelector('.oh-q')); };
    const q = () => ev(() => __t.ohlas.q());
    await ev(() => localStorage.removeItem('xm:' + JSON.parse(sessionStorage.getItem('gy-user-test')).sid + ':ohq'));
    await day(0);
    ok('C1 první den se neptá ani po 25 letech', !(await ret(25)), await q());
    await day(1);
    ok('C2 druhý den s 19 lety se neptá', !(await ret(19)), await q());
    ok('C3 menu bez návratu z letu se neptá', !(await ret(19)));
    await ev(() => __t.ohlas.fl(20));
    await ev(() => { __t.menu(); document.querySelector('#akSetB').click(); });
    await page.waitForTimeout(1600);
    ok('C4 přes otevřené okno (nastavení) se neukáže', await ev(() => !!document.querySelector('.ak-pz') && !document.querySelector('.oh-q')));
    await page.click('.ak-pz .svx'); await page.waitForTimeout(700);
    ok('C5 po zavření okna se ukáže (20 letů, druhý den)', await ev(() => !!document.querySelector('.oh-q')), await q());
    if (OUT) await page.screenshot({ path: OUT + '/k34-otazka.png' });
    await page.click('.oh-q .svx');
    ok('C6 křížek: karta pryč, nic se neodeslalo, logo zpět', await ev(() => !document.querySelector('.oh-q') && !document.querySelector('.ohq') && __S.posl.length === 0));
    await day(3);
    ok('C7 dva dny po odkladu se neptá', !(await ret(22)), await q());
    await day(4);
    ok('C8 tři dny po odkladu se ptá podruhé', await ret(23), await q());
    // skutečný let: během letu karta není, po něm (za 3 dny) ano, potřetí a naposled
    await day(7);
    const fly = await ev(() => { __t.start(); for (let i = 0; i < 900 && __t.state().st !== 'play'; i++) __t.step(1 / 60); for (let i = 0; i < 60; i++) __t.step(1 / 60); const c = document.querySelector('.oh-q'), v = !!c && c.offsetParent !== null; __t.set('norev', 1); __t.n8die(); return v; });
    // čekat na obrazovku po letu, ne pevnou dobu: na vytíženém počítači tu dřív ještě ležela skrytá karta z menu
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 });
    await page.waitForTimeout(700);
    const end = await ev(() => !!document.querySelector('.oh-q'));
    await ev(() => __t.menu()); await page.waitForTimeout(1150);
    ok('C9 skutečný let: za letu a na obrazovce po letu nic, v menu otázka', !fly && !end && (await ev(() => !!document.querySelector('.oh-q'))), { fly, end, q: await q() });
    await page.click('.oh-q .svx');
    await day(11);
    ok('C10 po dvou odkladech se první kolo vzdá (další otázka nejdřív za 7 dní)', !(await ret(40)) && (await q()).k === 2, await q());
    await day(14);
    ok('C11 druhé kolo po 7 dnech', await ret(41), await q());
    // chyba při ukládání: kolo zůstane otevřené, zítra znovu
    await ev(() => (window.__on = false));
    await page.click('.oh-fc:nth-child(1)'); await page.waitForTimeout(200);
    const f = await q();
    ok('C12 známka se neuložila (bez připojení) → kolo zůstává, zeptá se zítra', f.k === 2 && f.nx === day0 + 15, f);
    await ev(() => (window.__on = true));
    await day(15);
    ok('C13 druhý den znovu', await ret(42), await q());
    await page.click('.oh-fc:nth-child(3)'); await page.waitForTimeout(200);
    const p1 = await ev(() => __S.posl.slice());
    ok('C14 známka se uloží hned po klepnutí (Baví = 3, kolo 2)', p1.length === 1 && p1[0].p_druh === 'bavi' && p1[0].p_znamka === 3 && p1[0].p_ctx.kolo === 2 && p1[0].p_text === null, p1);
    await page.click('.oh-fc:nth-child(3)'); await page.click('.oh-fc:nth-child(2)');
    await page.fill('.oh-q textarea', 'Víc měst.'); await page.click('.oh-qb .y'); await page.waitForTimeout(300);
    const p2 = await ev(() => ({ p: __S.posl.slice(1), t: document.querySelector('.oh-q').textContent, bank: __t.state().bank }));
    ok('C15 jiná tvář známku opraví, stejná neposílá nic; text jde s ní, bez odměny', p2.p.length === 2 && p2.p[0].p_znamka === 2 && p2.p[1].p_znamka === 2 && p2.p[1].p_text === 'Víc měst.' && p2.t === 'Díky!' && p2.bank === 1000, p2);
    await page.waitForTimeout(1900);
    ok('C16 poděkování samo zmizí', await ev(() => !document.querySelector('.oh-q')));
    await day(60);
    ok('C17 po druhém kole už se neptá', !(await ret(90)) && (await q()).k === 3, await q());
    await ctx.close();
  }
  // ---------- D) značka zdroje na přihlašovací stránce
  {
    const run = async (search, act) => {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      await ctx.route(/^https?:/, (r) => r.abort());
      await ctx.addInitScript(() => {
        window.__c = []; let ses = false, prof = null;
        const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve({ data: prof, error: null }) };
        window.supabase = { createClient: () => ({ from: () => q,
          auth: { getSession: () => Promise.resolve({ data: ses ? { session: { user: { id: 'u1' } } } : {} }), signOut: () => Promise.resolve({}),
            signInWithPassword: () => { ses = true; prof = { id: 'u1', display_name: 'Dodo', blocked: false }; return Promise.resolve({ error: null }); },
            signUp: () => { ses = true; return Promise.resolve({ data: { session: {} }, error: null }); } },
          rpc: (f, a) => { __c.push([f, a]); if (f === 'register_player') prof = { id: 'u1', display_name: 'Dodo', blocked: false }; return Promise.resolve({ data: prof, error: null }); } }) };
      });
      const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push('index: ' + e));
      const U = INDEX;
      await p.goto(U + search); await p.waitForTimeout(300);
      if (act.znovu) { await p.goto(U); await p.waitForTimeout(300); }
      if (await p.isVisible('#mam')) await p.click('#mam'); /* K92-ucet: formulář je za „Mám účet“ */ await p.click(act.reg ? '#tReg' : '#tLog'); // K45: nové zařízení začíná na Nový hráč
      await p.fill('#nick', 'Dodo'); await p.fill('#pin', 'zkouska'); if (act.reg) await p.fill('#pin2', 'zkouska');
      await p.evaluate(() => document.getElementById('f').requestSubmit()); await p.waitForTimeout(300);
      const r = await p.evaluate(() => ({ z: __c.filter((x) => x[0] === 'nr_zdroj').map((x) => x[1].p_z), inn: !document.getElementById('in').hidden, ls: localStorage.getItem('gy-zdroj') }));
      await ctx.close(); return r;
    };
    let r = await run('?z=trida-2a', { reg: 1 });
    ok('D1 registrace z odkazu ?z=trida-2a pošle značku jednou a zapomene ji', r.inn && r.z.join() === 'trida-2a' && r.ls === null, r);
    r = await run('?z=insta', { reg: 1, znovu: 1 });
    ok('D2 značka přežije i otevření stránky bez ní', r.z.join() === 'insta', r);
    r = await run('?z=Moc%20dlouh%C3%A9%20a%20divn%C3%A9%21', { reg: 1 });
    ok('D3 neplatná značka se neposílá, registrace projde', r.inn && r.z.length === 0, r);
    r = await run('?z=trida-2a', {});
    ok('D4 přihlášení existujícího účtu značku neposílá', r.inn && r.z.length === 0, r);
  }
  await browser.close();
  ok('Z bez chyb na stránce', errs.length === 0, errs.slice(0, 3));
  console.log(L.join('\n'));
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + L.length + ' kontrol');
  process.exit(bad ? 1 : 0);
})();
