// Přihlášení (test/index.html): snímky všech stavů + kontroly chování, s podvrženým Supabase.
// node prihlaseni.js [složka]   (snímky prihlaseni-<stav>-<šířka>.png; na konci „N OK“ nebo SELHALO)
// Podvrh (m): sign = 'bad' | 'ok' (signInWithPassword), zna = true | false | null (nr_ucet_je; null = funkce na serveru chybí),
//             up = 'ok' | 'taken' (signUp), ses = true (už přihlášený), load = true (načítání bez konce)
// K92-ucet: novy = zařízení, kde se nikdo nepřihlásil (bez značky gy-byl), q = '?ucet=novy' (adresa), ls = { klíč: text } do localStorage
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const path = require('path'), OUT = process.argv[2] || '/tmp/prihlaseni';
require('fs').mkdirSync(OUT, { recursive: true });
const { INDEX: FILE, OSTRA } = require('./h.js');
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else { nBad++; console.log('SELHALO: ' + t, x === undefined ? '' : JSON.stringify(x)); } };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const errs = [];
  async function run(name, vp, m, act) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: vp.width < 900, isMobile: vp.width < 900 });
    await ctx.route(/^https?:/, (r) => r.abort());
    await ctx.addInitScript((m) => {
      // hra (po přechodu z přihlášení): jen otisk úložiště, jak ho přihlášení předalo, než s ním hra cokoliv udělá
      if (/hra\.html$/.test(location.pathname)) { window.__ls0 = Object.assign({}, localStorage); return; }
      if (!localStorage.getItem('__jednou')) {
        localStorage.setItem('__jednou', '1');
        if (!m.novy) localStorage.setItem('gy-byl', '1'); // zařízení, kde se už někdo přihlásil: bez postupu hosta začíná na formuláři
        for (const k in m.ls || {}) localStorage.setItem(k, m.ls[k]);
      }
      window.__m = m; window.__calls = [];
      const prof = { id: 'u1', display_name: 'Dodo', blocked: false };
      let ses = !!m.ses, hasProf = true;
      const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve({ data: ses && hasProf ? prof : null, error: null }) };
      const cl = {
        auth: {
          getSession: () => (m.load ? new Promise(() => {}) : Promise.resolve({ data: ses ? { session: { user: { id: 'u1' } } } : {} })),
          signInWithPassword: () => { __calls.push('in'); if (m.sign === 'ok') { ses = true; return Promise.resolve({ error: null }); } return Promise.resolve({ error: { message: 'Invalid login credentials' } }); },
          signUp: () => { __calls.push('up'); if (m.up === 'taken') return Promise.resolve({ data: {}, error: { message: 'User already registered' } }); ses = true; hasProf = false; return Promise.resolve({ data: { session: {} }, error: null }); },
          signOut: () => { ses = false; return Promise.resolve({}); },
        },
        from: () => q,
        rpc: (f) => { __calls.push(f); if (f === 'nr_ucet_je') return Promise.resolve(m.zna === null || m.zna === undefined ? { data: null, error: { message: 'Could not find the function' } } : { data: m.zna, error: null }); if (f === 'register_player') { hasProf = true; return Promise.resolve({ data: prof, error: null }); } return Promise.resolve({ data: null, error: null }); },
      };
      window.supabase = { createClient: () => cl };
    }, m);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(name + ': ' + e));
    await p.goto(FILE + (m.q || ''));
    await p.waitForTimeout(500);
    if (act) await act(p);
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    await p.waitForTimeout(450);
    // karta i tlačítko hosta se musí vejít do plochy
    const g = await p.evaluate(() => {
      const st = document.getElementById('st').getBoundingClientRect(), c = document.querySelector('.card').getBoundingClientRect(), k = st.width / document.getElementById('st').offsetWidth;
      return { over: Math.round((c.bottom + 14 * k - st.bottom) / k), left: Math.round((c.left - st.left) / k) };
    });
    ok(name + ': karta se vejde na plochu', g.over <= 0 && g.left >= 0, g);
    await p.screenshot({ path: path.join(OUT, name + '.png') });
    return { p, ctx };
  }
  const st = (p) => p.evaluate(() => ({
    msg: document.getElementById('msg').textContent, again: !document.getElementById('again').hidden, reg: document.getElementById('st').classList.contains('reg'),
    btn: document.getElementById('goT').textContent, dis: document.getElementById('goBtn').disabled, hint: document.getElementById('hint').textContent,
    inn: !document.getElementById('in').hidden, calls: window.__calls, zpet: !document.getElementById('zpet').hidden, zpetT: document.getElementById('zpet').textContent,
    uvod: !document.getElementById('uvod').hidden, f: !document.getElementById('f').hidden, uv: document.getElementById('st').classList.contains('uv'),
    about: document.getElementById('about').textContent,
    err: ['nick', 'pin', 'pin2'].filter((x) => document.getElementById(x + 'W').classList.contains('err')).join(','),
  }));
  const HOST = 'xm:' + (OSTRA ? 'V-' : 'T-') + 'host:', POSL = OSTRA ? 'gy-posl-vr' : 'gy-posl-test';
  const L = { width: 1280, height: 720 }, T = { width: 844, height: 390 }, P = { width: 390, height: 844 };
  const fill = async (p, n, pw, pw2) => { await p.fill('#nick', n); await p.fill('#pin', pw); if (pw2 !== undefined) await p.fill('#pin2', pw2); };
  const send = async (p) => { await p.evaluate(() => document.getElementById('f').requestSubmit()); await p.waitForTimeout(150); };
  for (const [s, vp] of [['1280', L], ['844', T], ['390', P]]) {
    let r, q;
    r = await run('prihlaseni-' + s, vp, {}, (p) => fill(p, 'Dodo', '123456'));
    q = await st(r.p); ok(s + ' zařízení, kde už byl účet: formulář, záložka Přihlásit, bez druhého hesla, Zpět vidět', q.f && !q.uvod && !q.again && !q.reg && q.btn === 'Přihlásit' && q.zpet, q); await r.ctx.close();

    // K92-ucet: nové zařízení vidí jen velké HRÁT a malé „Mám účet“ (žádný formulář); „Mám účet“ vede na přihlášení, z něj Zpět
    const vid = (p) => p.evaluate(() => ['.about', '.note', '#hint'].map((x) => { const e = document.querySelector(x); return e && e.offsetParent ? e.textContent : ''; }));
    const hrat = (p) => p.evaluate(() => { const st = document.getElementById('st'), k = st.getBoundingClientRect().width / st.offsetWidth, R = (i) => { const e = document.getElementById(i), r = e.getBoundingClientRect(), s = st.getBoundingClientRect(); return { vis: !!e.offsetParent, w: Math.round(r.width / k), h: Math.round(r.height / k), in: r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top && r.bottom <= s.bottom + 1, t: e.textContent.trim(), top: r.top, bot: r.bottom }; }; const L = document.querySelector('.logo').getBoundingClientRect(); return { h: R('hrat'), m: R('mam'), logo: L.bottom, card: getComputedStyle(document.querySelector('.card')).backgroundColor }; });
    r = await run('uvod-nove-zarizeni-' + s, vp, { novy: true });
    q = await st(r.p); ok(s + ' nové zařízení: první obrazovka bez formuláře', q.uvod && q.uv && !q.f && !q.inn && !q.zpet, q);
    let g = await hrat(r.p);
    ok(s + ' nové zařízení: velké HRÁT a menší Přihlásit se, obojí na ploše a pod logem', g.h.vis && g.h.t === 'Hrát' && g.m.vis && g.m.t === 'Přihlásit se' && g.h.in && g.m.in && g.h.w >= 500 && g.h.h >= 120 && g.m.h <= 70 && g.h.top > g.logo && g.m.top > g.h.bot && /rgba\(0, 0, 0, 0\)/.test(g.card), g);
    await r.p.click('#mam'); await r.p.waitForTimeout(250);
    q = await st(r.p); ok(s + ' Mám účet: formulář na záložce Přihlásit, Zpět vidět', q.f && !q.uvod && !q.uv && !q.reg && !q.again && q.btn === 'Přihlásit' && q.zpet && /Zpět$/.test(q.zpetT), q);
    let v = await vid(r.p); ok(s + ' Přihlásit: zapomenuté heslo řeší autor hry', !v[0] && !v[1] && v[2] === 'Zapomenuté heslo? Napiš autorovi hry.', v);
    await r.p.screenshot({ path: path.join(OUT, 'uvod-mam-ucet-' + s + '.png') });
    await r.p.click('#tReg'); q = await st(r.p); ok(s + ' z Mám účet jde přepnout na Nový hráč', q.reg && q.again && q.btn === 'Založit účet' && q.zpet, q);
    v = await vid(r.p); ok(s + ' Nový hráč: co hra je a kdo obnoví heslo', /Krampuse/.test(v[0]) && /Heslo si zapiš/.test(v[1]) && !v[2], v);
    await r.p.click('#zpet'); await r.p.waitForTimeout(250);
    q = await st(r.p); ok(s + ' Zpět z formuláře: zase první obrazovka', q.uvod && q.uv && !q.f && !q.reg && !q.zpet, q); await r.ctx.close();

    // vracející se host (už letěl): taky rovnou HRÁT; i na zařízení, kde kdysi byl účet, když naposledy hrál host
    r = await run('uvod-vraci-se-host-' + s, vp, { novy: true, ls: { [HOST + 'fl']: '12', [HOST + 'tv']: '3' } });
    q = await st(r.p); ok(s + ' host, který už hrál: velké HRÁT, žádný formulář', q.uvod && !q.f, q); await r.ctx.close();
    r = await run('uvod-host-po-uctu-' + s, vp, { ls: { [HOST + 'fl']: '12', [POSL]: 'host' } });
    q = await st(r.p); ok(s + ' býval tu účet, naposledy hrál host: HRÁT', q.uvod && !q.f, q); await r.ctx.close();
    r = await run('uvod-odhlaseny-' + s, vp, { novy: true, ls: { [HOST + 'fl']: '12', [POSL]: 'ucet' } });
    q = await st(r.p); ok(s + ' naposledy hrál hráč s účtem (odhlášený): formulář Přihlásit, Zpět vede na HRÁT', q.f && !q.uvod && !q.reg && q.zpet, q); await r.ctx.close();
    r = await run('uvod-odkaz-mam-' + s, vp, { novy: true, q: '?ucet=mam' });
    q = await st(r.p); ok(s + ' ?ucet=mam (Přihlásit se ze hry): formulář Přihlásit', q.f && !q.uvod && !q.reg, q); await r.ctx.close();

    r = await run('prihlaseni-spatne-heslo-' + s, vp, { sign: 'bad', zna: true }, async (p) => { await fill(p, 'Dodo', '123456'); await send(p); });
    q = await st(r.p); ok(s + ' špatné heslo: „Špatné heslo.“, žádné založení účtu', q.msg === 'Špatné heslo.' && !q.again && !q.reg && q.err === 'pin' && !q.calls.includes('up'), q); await r.ctx.close();

    r = await run('prihlaseni-neznama-' + s, vp, { sign: 'bad', zna: false }, async (p) => { await fill(p, 'Dodoo', '123456'); await send(p); });
    q = await st(r.p); ok(s + ' neznámá přezdívka', q.msg === 'Tuhle přezdívku neznám. Hraješ poprvé? Klepni na Nový hráč.' && !q.again && q.err === 'nick', q); await r.ctx.close();

    r = await run('prihlaseni-bez-funkce-' + s, vp, { sign: 'bad', zna: null }, async (p) => { await fill(p, 'Dodo', '123456'); await send(p); });
    q = await st(r.p); ok(s + ' server bez nr_ucet_je: společná zpráva', q.msg === 'Špatná přezdívka nebo heslo.' && !q.again, q); await r.ctx.close();

    r = await run('prihlaseni-3-chyby-' + s, vp, { sign: 'bad', zna: true }, async (p) => { await fill(p, 'Dodo', '123456'); for (let i = 0; i < 3; i++) await send(p); });
    q = await st(r.p); ok(s + ' po 3 chybách nápověda, tlačítko ještě jde', /Napiš autorovi hry/.test(q.hint) && !q.dis && q.btn === 'Přihlásit', q); await r.ctx.close();

    r = await run('prihlaseni-5-chyb-' + s, vp, { sign: 'bad', zna: true }, async (p) => { await fill(p, 'Dodo', '123456'); for (let i = 0; i < 5; i++) await send(p); });
    q = await st(r.p); ok(s + ' po 5 chybách čekání', q.dis && /^Počkej \d+ s$/.test(q.btn), q);
    const before = q.calls.filter((x) => x === 'in').length;
    await send(r.p); q = await st(r.p); ok(s + ' během čekání se nic neodešle', q.calls.filter((x) => x === 'in').length === before, q);
    await r.p.click('#tReg'); q = await st(r.p); ok(s + ' čekání neblokuje záložku Nový hráč', q.reg && !q.dis && q.btn === 'Založit účet', q);
    await r.p.click('#tLog'); q = await st(r.p); ok(s + ' zpět na Přihlásit: čekání trvá', q.dis && /^Počkej/.test(q.btn), q);
    await r.p.evaluate(() => localStorage.setItem('gy-login-wait', Date.now() - 1)); await r.p.waitForTimeout(400);
    q = await st(r.p); ok(s + ' po čekání tlačítko zase jde', !q.dis && q.btn === 'Přihlásit', q); await r.ctx.close();

    r = await run('prihlaseni-novy-hrac-' + s, vp, {}, async (p) => { await p.click('#tReg'); await fill(p, 'Dodo', '123456', '123456'); });
    q = await st(r.p); ok(s + ' Nový hráč: druhé heslo a zelené tlačítko', q.again && q.reg && q.btn === 'Založit účet' && /Krampuse/.test(q.about), q);
    await fill(r.p, 'Dodo', '123', '123'); await send(r.p); q = await st(r.p); ok(s + ' Nový hráč: krátké heslo', /aspoň 6/.test(q.msg) && q.err === 'pin' && !q.calls.includes('up'), q);
    await fill(r.p, 'Dodo', '123456', '123457'); await send(r.p); q = await st(r.p); ok(s + ' Nový hráč: hesla nejsou stejná', /nejsou stejná/.test(q.msg) && q.err === 'pin2' && !q.calls.includes('up'), q);
    await fill(r.p, 'Dodo', '123456', '123456'); await send(r.p); await r.p.waitForTimeout(200); q = await st(r.p);
    ok(s + ' Nový hráč: účet založen, hráč je uvnitř', q.inn && q.calls.includes('up') && q.calls.includes('register_player') && !q.calls.includes('in') && !q.zpet && !q.reg, q);
    ok(s + ' Nový hráč bez postupu hosta: nic se nepřevádí', await r.p.evaluate(() => !localStorage.getItem('gy-prevod') && !Object.keys(localStorage).some((k) => /^xm:/.test(k))));
    await r.ctx.close();

    r = await run('prihlaseni-zabrana-' + s, vp, { up: 'taken' }, async (p) => { await p.click('#tReg'); await fill(p, 'Dodo', '123456', '123456'); await send(p); });
    q = await st(r.p); ok(s + ' Nový hráč: zabraná přezdívka', /už je zabraná/.test(q.msg) && q.err === 'nick' && !q.inn, q); await r.ctx.close();

    r = await run('prihlaseni-chyba-' + s, vp, {}, async (p) => { await fill(p, 'D', '123456'); await send(p); });
    q = await st(r.p); ok(s + ' krátká přezdívka se neodešle', /2–16/.test(q.msg) && !q.calls.includes('in'), q); await r.ctx.close();

    r = await run('prihlaseni-ok-' + s, vp, { sign: 'ok' }, async (p) => { await fill(p, 'Dodo', '123456'); await send(p); await p.waitForTimeout(200); });
    q = await st(r.p); ok(s + ' správné heslo: hráč je uvnitř', q.inn && !q.zpet && !q.uvod, q); await r.ctx.close();

    r = await run('prihlaseni-prihlasen-' + s, vp, { ses: true });
    q = await st(r.p); ok(s + ' přihlášený: Pokračovat, žádné HRÁT ani Zpět', q.inn && !q.zpet && !q.uvod, q);
    await r.p.click('#out'); await r.p.waitForTimeout(300); q = await st(r.p); ok(s + ' Jiný hráč: zpět na formulář', !q.inn && q.f && q.zpet, q); await r.ctx.close();
    r = await run('prihlaseni-prihlasen-odkaz-' + s, vp, { ses: true, q: '?ucet=novy' });
    q = await st(r.p); ok(s + ' přihlášený s odkazem ?ucet=novy: dál Pokračovat', q.inn && !q.f, q); await r.ctx.close();

    r = await run('prihlaseni-nacitani-' + s, vp, { load: true });
    q = await st(r.p); ok(s + ' načítání: nic dalšího vidět', !q.zpet && !q.uvod && !q.f, q); await r.ctx.close();

    const SID = (OSTRA ? 'V-' : 'T-'), UK = OSTRA ? 'gy-user-vr' : 'gy-user-test';
    const user = (p) => p.evaluate((k) => JSON.parse(sessionStorage.getItem(k) || 'null'), UK);
    r = await run('uvod-hrat-' + s, vp, { novy: true });
    let nav = r.p.waitForURL(/hra\.html/, { timeout: 4000 }).then(() => true, () => false);
    await r.p.click('#hrat');
    ok(s + ' HRÁT otevře hru hned', await nav);
    let u = await user(r.p);
    ok(s + ' host má oddělený postup ' + SID + 'host', u && u.sid === SID + 'host' && u.name === 'Host', u);
    ok(s + ' zařízení si pamatuje, že naposledy hrál host', (await r.p.evaluate(() => window.__ls0))[POSL] === 'host'); await r.ctx.close();

    // K92-ucet: host přišel ze hry založit účet (?ucet=novy) → po založení má jeho postup nový účet, host začíná od nuly, hra dostane značku
    const POSTUP = { fl: '23', tv: '3', yr: '0', pas: '1', sec: '4', bank: '3210', own3: '["char:santa","char:santaB","rocket:rk"]', up: '{"mag":2,"x2":1}', gad: '["bag2"]', med: '{"got":{"p1":"2026-12-27"},"clm":{"p1":"2026-12-27"}}', stat: '{"fl":23,"air":1500,"g":4100}', k7ms: '{"dmN":2}', lowfx: '1', mus: '40' };
    const hostLs = (o) => Object.fromEntries(Object.entries(o).map(([k, x]) => [HOST + k, x]));
    r = await run('prevod-ze-hry-' + s, vp, { novy: true, q: '?ucet=novy', ls: Object.assign(hostLs(POSTUP), { [HOST + 'pen']: '{"d":1}', [HOST + 'penq']: '[]', [HOST + 'ucn']: '{"n":1,"fl":9}', ['xm:' + SID + 'jiny:bank']: '77' }) }, async (p) => { await fill(p, 'Dodo', '123456', '123456'); });
    q = await st(r.p); ok(s + ' ze hry: záložka Nový hráč, věta o postupu, Zpět do hry', q.f && q.reg && q.again && /Postup z tohoto zařízení si vezmeš s sebou/.test(q.about) && /Zpět do hry$/.test(q.zpetT), q);
    nav = r.p.waitForURL(/hra\.html/, { timeout: 4000 }).then(() => true, () => false);
    await send(r.p);
    ok(s + ' ze hry: po založení účtu rovnou zpět do hry', await nav);
    u = await user(r.p); ok(s + ' ze hry: hraje pod novým účtem', u && u.sid === SID + 'u1' && u.name === 'Dodo', u);
    let ls = await r.p.evaluate(() => window.__ls0), N = 'xm:' + SID + 'u1:';
    ok(s + ' převod: nový účet má stejný rok, pasáže, dárky, koupené věci, vylepšení, medaile, statistiky i nastavení', Object.keys(POSTUP).every((k) => ls[N + k] === POSTUP[k]), Object.keys(POSTUP).filter((k) => ls[N + k] !== POSTUP[k]));
    ok(s + ' převod: peněženka serveru, fronta a počítadlo nabídky se nepřenášejí', !(N + 'pen' in ls) && !(N + 'penq' in ls) && !(N + 'ucn' in ls), Object.keys(ls).filter((k) => k.startsWith(N)));
    ok(s + ' převod: hostovi nic nezůstalo (další host začíná od nuly)', !Object.keys(ls).some((k) => k.startsWith(HOST)), Object.keys(ls).filter((k) => k.startsWith(HOST)));
    const zn = JSON.parse(ls['gy-prevod'] || 'null');
    ok(s + ' převod: značka pro hru (jednou poslat serveru)', zn && zn.sid === SID + 'u1' && Date.now() - zn.t < 60000 && !zn.p, zn);
    ok(s + ' převod: cizí postup v zařízení beze změny', ls['xm:' + SID + 'jiny:bank'] === '77' && ls[POSL] === 'ucet'); await r.ctx.close();

    // totéž přes první obrazovku (Mám účet → Nový hráč): postup se převezme taky, hráč pak vidí „Hraješ jako“
    r = await run('prevod-z-uvodu-' + s, vp, { novy: true, ls: hostLs(POSTUP) }, async (p) => { await p.click('#mam'); await p.click('#tReg'); await fill(p, 'Dodo', '123456', '123456'); await send(p); await p.waitForTimeout(200); });
    q = await st(r.p); ok(s + ' z úvodu: účet založen, hráč je uvnitř', q.inn && !q.f, q);
    ls = await r.p.evaluate(() => Object.assign({}, localStorage));
    ok(s + ' z úvodu: postup hosta je pod novým účtem', ls[N + 'bank'] === '3210' && ls[N + 'own3'] === POSTUP.own3 && !Object.keys(ls).some((k) => k.startsWith(HOST)) && !!ls['gy-prevod'], Object.keys(ls));
    // převod nejde dvakrát: druhý účet na stejném zařízení už nemá co převzít
    await r.p.click('#out'); await r.p.waitForTimeout(300); await r.p.evaluate(() => localStorage.removeItem('gy-prevod'));
    await r.p.click('#tReg'); await fill(r.p, 'Dodo', '123456', '123456'); q = await st(r.p);
    ok(s + ' podruhé: věta o postupu už není', /Krampuse/.test(q.about), q.about);
    await send(r.p); await r.p.waitForTimeout(200);
    ok(s + ' podruhé: nic se nepřevádí a první převod zůstává', await r.p.evaluate((N) => !localStorage.getItem('gy-prevod') && localStorage.getItem(N + 'bank') === '3210', N)); await r.ctx.close();

    // přihlášení do existujícího účtu postup hosta nepřevezme (jen čerstvě založený účet)
    r = await run('prevod-ne-prihlaseni-' + s, vp, { novy: true, sign: 'ok', ls: hostLs(POSTUP) }, async (p) => { await p.click('#mam'); await fill(p, 'Dodo', '123456'); await send(p); await p.waitForTimeout(200); });
    q = await st(r.p); ls = await r.p.evaluate(() => Object.assign({}, localStorage));
    ok(s + ' přihlášení do starého účtu: postup hosta zůstává hostovi', q.inn && ls[HOST + 'bank'] === '3210' && !ls['gy-prevod'] && !Object.keys(ls).some((k) => k.startsWith(N)), Object.keys(ls)); await r.ctx.close();

    // účet, který už v zařízení postup má, se nepřepíše
    r = await run('prevod-ne-prepsat-' + s, vp, { novy: true, ls: Object.assign(hostLs(POSTUP), { [N + 'bank']: '5' }) }, async (p) => { await p.click('#mam'); await p.click('#tReg'); await fill(p, 'Dodo', '123456', '123456'); await send(p); await p.waitForTimeout(200); });
    ls = await r.p.evaluate(() => Object.assign({}, localStorage));
    ok(s + ' účet s vlastním postupem v zařízení se nepřepíše', ls[N + 'bank'] === '5' && ls[HOST + 'bank'] === '3210' && !ls['gy-prevod'], Object.keys(ls)); await r.ctx.close();

    // Zpět do hry: host se vrací do hry se svým postupem
    r = await run('prevod-zpet-do-hry-' + s, vp, { novy: true, q: '?ucet=novy', ls: hostLs(POSTUP) });
    nav = r.p.waitForURL(/hra\.html/, { timeout: 4000 }).then(() => true, () => false);
    await r.p.click('#zpet');
    u = (await nav) && (await user(r.p)); ls = await r.p.evaluate(() => window.__ls0 || {});
    ok(s + ' Zpět do hry: hraje dál jako host s postupem', u && u.sid === SID + 'host' && ls[HOST + 'bank'] === '3210' && !ls['gy-prevod'], u); await r.ctx.close();
  }
  await b.close();
  ok('bez chyb na stránce', errs.filter((e) => !/uvod-hrat|prevod-ze-hry|prevod-zpet/.test(e)).length === 0, errs);
  console.log(nBad ? 'SELHALO ' + nBad + ' (OK ' + nOk + ')' : nOk + ' OK', '· snímky:', OUT);
  process.exit(nBad ? 1 : 0);
})();
