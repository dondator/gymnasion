// Přihlášení (test/index.html): snímky všech stavů + kontroly chování, s podvrženým Supabase.
// node prihlaseni.js [složka]   (snímky prihlaseni-<stav>-<šířka>.png; na konci „N OK“ nebo SELHALO)
// Podvrh (m): sign = 'bad' | 'ok' (signInWithPassword), zna = true | false | null (nr_ucet_je; null = funkce na serveru chybí),
//             up = 'ok' | 'taken' (signUp), ses = true (už přihlášený), load = true (načítání bez konce)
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
      if (!m.novy) localStorage.setItem('gy-byl', '1'); // K45: jinak by stránka začala na záložce Nový hráč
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
    await p.goto(FILE);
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
    inn: !document.getElementById('in').hidden, calls: window.__calls, host: !document.getElementById('host').hidden,
    err: ['nick', 'pin', 'pin2'].filter((x) => document.getElementById(x + 'W').classList.contains('err')).join(','),
  }));
  const L = { width: 1280, height: 720 }, T = { width: 844, height: 390 }, P = { width: 390, height: 844 };
  const fill = async (p, n, pw, pw2) => { await p.fill('#nick', n); await p.fill('#pin', pw); if (pw2 !== undefined) await p.fill('#pin2', pw2); };
  const send = async (p) => { await p.evaluate(() => document.getElementById('f').requestSubmit()); await p.waitForTimeout(150); };
  for (const [s, vp] of [['1280', L], ['844', T], ['390', P]]) {
    let r, q;
    r = await run('prihlaseni-' + s, vp, {}, (p) => fill(p, 'Dodo', '123456'));
    q = await st(r.p); ok(s + ' výchozí: záložka Přihlásit, bez druhého hesla, host vidět', !q.again && !q.reg && q.btn === 'Přihlásit' && q.host, q); await r.ctx.close();

    // K45: na novém zařízení rovnou Nový hráč, s větou o hře a poznámkou k heslu
    const vid = (p) => p.evaluate(() => ['.about', '.note', '#hint'].map((x) => { const e = document.querySelector(x); return e && e.offsetParent ? e.textContent : ''; }));
    r = await run('prihlaseni-poprve-' + s, vp, { novy: true });
    q = await st(r.p); ok(s + ' nové zařízení: záložka Nový hráč', q.reg && q.again && q.btn === 'Založit účet' && q.host, q);
    let v = await vid(r.p); ok(s + ' nové zařízení: co hra je a kdo obnoví heslo', /Krampuse/.test(v[0]) && /Heslo si zapiš/.test(v[1]) && !v[2], v);
    await r.p.click('#tLog'); v = await vid(r.p); ok(s + ' Přihlásit: zapomenuté heslo řeší autor hry', !v[0] && !v[1] && v[2] === 'Zapomenuté heslo? Napiš autorovi hry.', v); await r.ctx.close();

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
    q = await st(r.p); ok(s + ' Nový hráč: druhé heslo a zelené tlačítko', q.again && q.reg && q.btn === 'Založit účet', q);
    await fill(r.p, 'Dodo', '123', '123'); await send(r.p); q = await st(r.p); ok(s + ' Nový hráč: krátké heslo', /aspoň 6/.test(q.msg) && q.err === 'pin' && !q.calls.includes('up'), q);
    await fill(r.p, 'Dodo', '123456', '123457'); await send(r.p); q = await st(r.p); ok(s + ' Nový hráč: hesla nejsou stejná', /nejsou stejná/.test(q.msg) && q.err === 'pin2' && !q.calls.includes('up'), q);
    await fill(r.p, 'Dodo', '123456', '123456'); await send(r.p); await r.p.waitForTimeout(200); q = await st(r.p);
    ok(s + ' Nový hráč: účet založen, hráč je uvnitř', q.inn && q.calls.includes('up') && q.calls.includes('register_player') && !q.calls.includes('in') && !q.host && !q.reg, q); await r.ctx.close();

    r = await run('prihlaseni-zabrana-' + s, vp, { up: 'taken' }, async (p) => { await p.click('#tReg'); await fill(p, 'Dodo', '123456', '123456'); await send(p); });
    q = await st(r.p); ok(s + ' Nový hráč: zabraná přezdívka', /už je zabraná/.test(q.msg) && q.err === 'nick' && !q.inn, q); await r.ctx.close();

    r = await run('prihlaseni-chyba-' + s, vp, {}, async (p) => { await fill(p, 'D', '123456'); await send(p); });
    q = await st(r.p); ok(s + ' krátká přezdívka se neodešle', /2–16/.test(q.msg) && !q.calls.includes('in'), q); await r.ctx.close();

    r = await run('prihlaseni-ok-' + s, vp, { sign: 'ok' }, async (p) => { await fill(p, 'Dodo', '123456'); await send(p); await p.waitForTimeout(200); });
    q = await st(r.p); ok(s + ' správné heslo: hráč je uvnitř', q.inn && !q.host, q); await r.ctx.close();

    r = await run('prihlaseni-prihlasen-' + s, vp, { ses: true });
    q = await st(r.p); ok(s + ' přihlášený: host schovaný', q.inn && !q.host, q);
    await r.p.click('#out'); await r.p.waitForTimeout(300); q = await st(r.p); ok(s + ' Jiný hráč: zpět na formulář', !q.inn && q.host, q); await r.ctx.close();

    r = await run('prihlaseni-nacitani-' + s, vp, { load: true });
    q = await st(r.p); ok(s + ' načítání: host schovaný', !q.host, q); await r.ctx.close();

    r = await run('prihlaseni-host-' + s, vp, {});
    await r.p.evaluate(() => { location.assign = () => {}; });
    const nav = r.p.waitForURL(/hra\.html/, { timeout: 4000 }).then(() => true, () => false);
    await r.p.click('#host');
    ok(s + ' Hrát bez účtu otevře hru', await nav);
    const u = await r.p.evaluate(() => JSON.parse(sessionStorage.getItem('gy-user-test') || sessionStorage.getItem('gy-user-vr') || 'null'));
    ok(s + ' host má oddělený postup ' + (OSTRA ? 'V-host' : 'T-host'), u && u.sid === (OSTRA ? 'V-host' : 'T-host') && u.name === 'Host', u); await r.ctx.close();
  }
  await b.close();
  ok('bez chyb na stránce', errs.filter((e) => !/prihlaseni-host/.test(e)).length === 0, errs);
  console.log(nBad ? 'SELHALO ' + nBad + ' (OK ' + nOk + ')' : nOk + ' OK', '· snímky:', OUT);
  process.exit(nBad ? 1 : 0);
})();
