// K38: dárky za letu (četnost, únava, odchylka), zvuk vyzvednutí na všech místech, průlet střely. node test38.js
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const path = require('path');
const FILE = 'file://' + (process.env.HRA || path.resolve(__dirname, '..', 'hra.html')), SID = 'T-00000000-0000-0000-0000-0000000000eb';
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else nBad++; console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x).slice(0, 700))); };
// podvržený server: odměna za Rudý měsíc (window.__S.odm), vyzvednutí (vz: 1 = projde), odměna za první zprávu
function mock(sid) {
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid, name: 'Testík', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const p = 'xm:' + sid + ':';
  if (!localStorage.getItem(p + 'tv')) for (const [k, v] of [['tv', 3], ['fl', 5], ['intro', 1], ['tut', 3], ['sec', 12], ['pas', 4]]) localStorage.setItem(p + k, JSON.stringify(v));
  const S = (window.__S = { d: 1000, odm: null, vz: 1, posl: 0 }), pen = () => ({ d: S.d, own: [], gad: [], up: {}, one: {}, col: 0 });
  const F = {
    nr_info: () => ({ meritko: 'posun', ohlasy: true, kosm: { ramecky: [], tituly: ['novacek'] }, nej: {} }),
    nr_pen_stav: () => ({ ok: true, pen: pen() }), nr_let_start: () => ({ ok: true, id: 1 }), nr_let_konec: () => ({ ok: true, stav: 'ok', skore: 1000, rekord: 1000, misto: 1, hracu: 1, okoli: [], pripsano: 0, pen: pen() }),
    nr_ohlas_posli: () => (S.posl++ ? { ok: true, id: 2 } : { ok: true, id: 1, odmena: { darky: 300, titul: 'radce' }, pen: pen() }),
    nr_odmeny: () => (S.odm ? [S.odm] : []), nr_vyzvednout: () => { if (!S.vz) return { ok: false }; S.odm = null; S.d += 1000; return { ok: true, darky: 1000, pen: pen() }; },
    nr_zebricek: () => [], nr_profil_uloz: () => ({ ok: true }), nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_pen_denni: () => ({ ok: true, pen: pen() }), nr_pen_med: () => ({ ok: true, pen: pen() }),
  };
  const cl = { rpc: (fn, a) => { const f = F[fn]; return new Promise((r) => setTimeout(() => r({ data: f ? JSON.parse(JSON.stringify(f(a || {}))) : null, error: f ? null : { message: 'function ' + fn + ' does not exist' } }), 30)); },
    from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
  window.supabase = { createClient: () => cl };
}
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), errs = [];
  await ctx.route(/^https?:/, (r) => r.abort()); await ctx.addInitScript(mock, SID);
  const page = await ctx.newPage(); page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(FILE); await page.waitForTimeout(900);
  const ev = (f, a) => page.evaluate(f, a), W = (ms) => page.waitForTimeout(ms), tap = (q) => page.locator(q).first().dispatchEvent('click'); // ikony se pohupují, běžné klepnutí by čekalo na klid
  await page.mouse.click(5, 5); await W(300);
  await ev(() => { const S = __fx.SFX._snd; window.__log = []; for (const n in S) S[n] = (c, d, t, a, o) => __log.push({ n, a, o, t: performance.now() }); });
  const log = () => ev(() => __log.splice(0).map((x) => x.n)), only = (l, w) => l.join() === w;

  // ---------- A) sběr dárků
  const g = await ev(async () => {
    const J = __fx.SFX.juice, P = performance, now0 = P.now.bind(P); let ms = now0() + 1e5; P.now = () => ms;
    const run = (n, dt) => { __log.length = 0; const t0 = ms; for (let i = 0; i < n; i++) { J('gift'); ms += dt; } return __log.map((x) => ({ a: x.a, t: x.t - t0, db: 20 * Math.log10(x.o.v), c: x.o.c })); };
    const A = run(120, 50); ms += 1000; const B = run(20, 50); ms += 3000; const C = run(20, 50); ms += 3000;
    const D = run(4, 200); ms += 800; const E = run(3, 200); ms += 3000;
    P.now = now0; __log.length = 0; return { A, B, C, D, E };
  });
  const av = (l) => l.reduce((q, x) => q + x.db, 0) / l.length, win = (a, b) => g.A.filter((x) => x.t >= a && x.t < b);
  ok('rychlý sběr (20 dárků za vteřinu): 6–8 zvuků za vteřinu', win(1000, 2000).length >= 6 && win(1000, 2000).length <= 8, win(1000, 2000).length);
  ok('první 2 s plná síla, pak slábne, nejvýš o 4 dB (± 1 dB náhodně)', Math.abs(av(win(0, 2000))) < 0.7 && av(win(3500, 4500)) < -1 && g.A.every((x) => x.db > -5.01 && x.db < 1.01) && av(win(4000, 6000)) < av(win(2000, 4000)) - 0.8, [av(win(0, 2000)), av(win(2000, 4000)), av(win(4000, 6000))]);
  ok('mezera 1 s mezi řadami není pauza, po 3 s se síla vrátí', av(g.B) < -3 && Math.abs(av(g.C)) < 0.8, [av(g.B), av(g.C)]);
  ok('odchylka: hlasitost i výška se mění, nejvýš 6 centů', new Set(g.A.map((x) => x.c)).size > 10 && g.A.every((x) => Math.abs(x.c) <= 6));
  ok('výška stoupá po zvucích, které zazněly, nová řada začíná znovu', g.D.map((x) => x.a).join() === '0,1,2,3' && g.E.map((x) => x.a).join() === '0,1,2' && g.A.every((x, i) => x.a === i), [g.D, g.E]);

  // ---------- B) vyzvednutí: všude právě jeden zvuk claim, žádný klik ani nákup navíc
  await ev(() => { __t.k7do.set({ Y: { gift: '' } }); __t.menu(); }); await W(100); await tap('#pfDaily'); await W(250); await log();
  await tap('.k7take'); await W(400); let l = await log();
  ok('denní dárek', only(l, 'claim'), l);
  await W(2600); await log();
  await ev(() => { __t.k12do.set({ S: { g: 3200, del: 120, near: 40, row: 35, gMx: 70, fl: 60 }, got: {}, clm: {} }); __t.k12do.medCheck(null, false); __t.k12do.open(0); }); await W(250); await log();
  await tap('.k12c.cl .k12take'); await W(500); l = await log();
  ok('medaile', only(l, 'claim'), l);
  // K46: dvě odměny 150 ms po sobě = dva zvuky, druhý o stupeň výš; po pauze zase od základu
  { await W(1200); const r = await ev(async () => { const S = __fx.SFX, w = (t) => new Promise((q) => setTimeout(q, t)); __log.length = 0; S.play('claim'); await w(150); S.play('claim'); await w(1500); S.play('claim'); return __log.splice(0).map((x) => x.n + x.a); }); ok('dvě odměny rychle po sobě zazní obě, druhá výš, po pauze od základu', r.join() === 'claim0,claim1,claim0', r); }
  await W(500); await ev(() => document.querySelector('.k7w .svx').click()); await W(200);
  // Rudý měsíc: okno s výsledkem z podvrženého serveru; nejdřív odmítnuté vyzvednutí, pak úspěšné
  const od = { id: 7, druh: 'w', obdobi: '2026-12-14', misto: 2, hracu: 9, darky: 1000, popis: 'dárků', podium: [] };
  for (const vz of [0, 1]) {
    await ev(([od, vz]) => { __S.odm = od; __S.vz = vz; __t.n8().odmT = 0; __t.menu(); }, [od, vz]);
    await page.waitForSelector('.n8take', { timeout: 5000 }); await W(200); await log();
    await ev(() => (__S.odm = null)); await tap('.n8take'); await W(400); l = await log();
    ok(vz ? 'odměna týdne (Rudý měsíc)' : 'odměna týdne: když ji server neuzná, nehraje nic', only(l, vz ? 'claim' : ''), l);
  }
  // odměna za první zprávu; druhá zpráva už bez ní
  for (const i of [1, 2]) {
    await tap('#akSetB'); await tap('[data-oh]'); await page.fill('.oh-f textarea', 'Líbilo by se mi závodit s kamarádem.'); await W(200); await log();
    await tap('.oh-send'); await W(400); l = await log();
    ok(i === 1 ? 'odměna za první zprávu (klepnutí na Odeslat a pak claim)' : 'další zpráva bez odměny: jen klik', only(l, i === 1 ? 'click,claim' : 'click'), l);
    await tap('.ohw .svx'); await W(150); if (await page.$('.ak-pz.ovl .svx')) await tap('.ak-pz.ovl .svx'); await W(100);
  }
  // splněné mise a nová úroveň po letu
  for (const up of [1, 0]) {
    await ev((up) => { __t.k7do.set({ L: { lvl: 2, st: up ? 24 : 0 } }); __t.set('norev', true); __t.set('yPick', false); __t.sec(0); window.__god = true; __t.start(); const M = __t.k7().M.m; M[0] = { k: 'g', s: 1, n: 5, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6, d: 2, p: 0 }; for (let i = 0; i < 300; i++) __t.step(1 / 60); __t.k5set({ gifts: 40 }); window.__god = false; __t.n8die(); }, up);
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 30000 }); await ev(() => { __log.length = 0; window.__sk = []; if (window.__mo) __mo.disconnect(); (window.__mo = new MutationObserver((L) => L.forEach((x) => { const c = [...x.addedNodes].filter((e) => e.classList && e.classList.contains('p3c')); if (c.length) __sk.push(c.map((e) => e.textContent)); }))).observe(document.body, { childList: true, subtree: true }); }); await W(10000);
    const q = await ev(() => ({ l: __log.map((x) => [x.n, Math.round(x.t)]), k: __t.k7().last, sk: __sk, lb: !!document.querySelector('.n8ov') }));
    const c = q.l.filter((x) => x[0] === 'claim').map((x) => x[1]);
    // K62: odměny po letu chodí po skupinkách (1–2 štítky), každá skupinka cinkne právě jednou
    ok(up ? 'splněné mise a nová úroveň: každá skupinka štítků cinkne jednou, aspoň 1 s po sobě' : 'splněné mise bez nové úrovně: každá skupinka štítků cinkne jednou', q.k.ups.length === up && q.k.done.length >= 2 && q.sk.length > 0 && c.length === q.sk.length && c.every((t, i) => !i || t - c[i - 1] > 1000) && q.l.every((x) => x[0] === 'claim'), [q.sk, q]);
  }
  ok('nákup dál hraje buy a klik click', await ev(async () => { const r = []; const b = document.createElement('button'); document.body.appendChild(b); __log.length = 0; b.click(); await new Promise((q) => setTimeout(q, 80)); r.push(__log.map((x) => x.n).join()); await new Promise((q) => setTimeout(q, 300)); __log.length = 0; b.onclick = () => __t.bank(__t.econ().bank - 1); b.click(); await new Promise((q) => setTimeout(q, 80)); r.push(__log.map((x) => x.n).join()); b.remove(); return r.join() === 'click,buy'; }));

  // ---------- C) průlet střely
  const w = await ev(() => {
    __fx.SFX.rec.sel.whoosh = ''; // počítá se tónový zvuk, výchozí nahrávku (K64) vypnout
    const T = __t, P = performance, now0 = P.now.bind(P); let ms = now0() + 1e6; P.now = () => ms;
    window.__god = true; T.set('norev', true); T.sec(3); T.start();
    const one = (dy, wait) => {
      ms += wait; const G = T.g(); G.balls.length = 0; T.k5set({ y: 250, vy: 0, obs: [], prs: [], nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 }); __fx.SFX.frame(); __log.length = 0;
      const b = { w: 0, y: 250 + dy, x: 1200, fired: true }; G.balls.push(b); let near = null;
      for (let i = 0; i < 200 && !(b.x < G.PX - 40); i++) { T.k5set({ y: 250, vy: 0, obs: [] }); T.step(1 / 60); ms += 1000 / 60; const n = __log.length; __fx.SFX.frame(); if (__log.length > n && __log[__log.length - 1].n === 'whoosh') near = [(b.x - G.PX) / (T.vel() + 520), __log[__log.length - 1].a]; }
      return { n: __log.filter((x) => x.n === 'whoosh').length, near };
    };
    const r = { blizko: one(60, 5000), dal: one(-130, 5000), daleko: one(200, 5000), zasah: one(0, 5000), a: one(60, 5000), hned: one(60, 0) };
    P.now = now0; window.__god = false; return r;
  });
  ok('střela těsně kolem zasviští jednou, 0,1–0,13 s před minutím', w.blizko.n === 1 && w.blizko.near[0] > 0.08 && w.blizko.near[0] <= 0.131, w);
  ok('vzdálenější je tišší, daleká a zásah bez zvuku', w.dal.n === 1 && w.dal.near[1] < w.blizko.near[1] && !w.daleko.n && !w.zasah.n, w);
  ok('nejvýš jednou za 1,2 s', w.a.n === 1 && w.hned.n === 0, w);
  ok('bez chyb na stránce', !errs.length, errs);
  await browser.close();
  console.log(`${nOk} OK, ${nBad} selhalo`); process.exit(nBad ? 1 : 0);
})();
