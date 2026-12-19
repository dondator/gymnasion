// Připomínky 19. 12. (Rudý měsíc 2): obrázky ze skutečné hry 1280×720. node k21shot2.js složka
// menu-zamceno, menu-odemceno, menu-sloty-bez-darku (28 dárků), predstartem-offline, let (štítek kola),
// poletu-kolo1, poletu-kolo2 (po doběhnutí animace, obě vrstvy pruhu), prihlaseni-844 (přihlášení 844×390).
const { open } = require('./h.js');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const path = require('path');
const OUT = process.argv[2] || '/tmp/k21b';
require('fs').mkdirSync(OUT, { recursive: true });
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:best': 40472, 'xm:T-host:bank': 2450, 'xm:T-host:fl': 3 };
const mk = (a) => a.map(([n, s, l], i) => ({ pos: i + 1, display_name: n, score: s, lvl: l, is_me: n === 'Dominik' }));
const WEEK = (sc) => mk([['Klára', 571340, 7], ['Tomáš', 448900, 5], ['Dominik', sc, 2], ['Bára Nováková', 283200, 3], ['Ondra', 129760, 4]]);
const killToast = () => { const k = () => document.querySelectorAll('.bdgt:not(.k21lt)').forEach((e) => (e.style.display = 'none')); k(); setInterval(k, 30); };
const init = ([sec, bank]) => { const T = __t; T.k7day('2026-12-23'); T.k7do.set({ L: { lvl: 2, st: 12 }, Y: { last: '2026-12-22', st: 4, best: 4 } }); T.set('nFl', 30); T.sec(sec); T.bank(bank); T.set('gad', 'bomb'); T.menu(); };
(async () => {
  const errsAll = [];
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { name: 'Dominik', ls: LS0 });
    const ev = (f, a) => page.evaluate(f, a);
    await ev(killToast);
    // zamčeno (dokončený jen Les), po klepnutí hláška
    await ev(init, [1, 2450]);
    await page.waitForTimeout(900);
    await page.click('#k21C', { force: true });
    await page.waitForTimeout(500);
    await page.screenshot({ path: OUT + '/menu-zamceno.png' });
    await ev(init, [7, 2450]);
    await page.waitForTimeout(900);
    await page.screenshot({ path: OUT + '/menu-odemceno.png' });
    await ev(init, [7, 28]);
    await page.waitForTimeout(900);
    await page.screenshot({ path: OUT + '/menu-sloty-bez-darku.png' });
    // před startem bez serveru
    await ev(() => { __t.bank(2450); __t.lbBoard(null); __t.k21do.pre(); });
    await page.waitForTimeout(900);
    await page.screenshot({ path: OUT + '/predstartem-offline.png' });
    // let
    await ev(() => { window.__god = true; __t.set('norev', 1); document.getElementById('go').click(); });
    await page.waitForTimeout(4200);
    await page.screenshot({ path: OUT + '/let.png' });
    // po letu v kole 1 (pád ve Městě)
    await ev(() => { const T = __t; window.__frz = true; T.setT(119.98); for (let i = 0; i < 3; i++) T.step(1 / 60); T.setT(70); window.__frz = false; });
    let sc = await ev(() => { window.__god = false; __t.n8die(); return __t.k21().res.sc; });
    await ev(([W, sc]) => { const T = __t; T.lbBoard({ week: W, all: W }); T.lb({ rank: 3, rank_old: 3, new_best: false, best: sc, total: 24, passed: [], passed_n: 0 }); }, [WEEK(sc), sc]);
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 });
    await page.waitForTimeout(6500);
    await page.screenshot({ path: OUT + '/poletu-kolo1.png' });
    // kolo 2: přes pól, pád v Mracích
    await ev(() => { const T = __t; T.menu(); window.__god = true; T.set('norev', 1); T.k21do.go(); window.__frz = true; for (let p = 0; p < 6; p++) { T.setT(119.98); for (let i = 0; i < 3; i++) T.step(1 / 60); } T.setT(50); window.__frz = false; });
    sc = await ev(() => { window.__god = false; __t.n8die(); return __t.k21().res.sc; });
    await ev(([W, sc]) => { const T = __t; T.lbBoard({ week: W, all: W }); T.lb({ rank: 3, rank_old: 4, new_best: true, best: sc, total: 24, passed: [], passed_n: 1 }); }, [WEEK(sc), sc]);
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 });
    await page.waitForTimeout(8000);
    await page.screenshot({ path: OUT + '/poletu-kolo2.png' });
    errsAll.push(...errs);
    await browser.close();
  }
  {
    // přihlášení 844×390 (přihlášený hráč); #wrap hlásí starou výšku 797 px jako iPhone po otočení
    const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    await ctx.route(/^https?:/, (r) => r.abort());
    await ctx.addInitScript(() => {
      const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve({ data: { id: 'u1', display_name: 'DoMm', blocked: false }, error: null }) };
      const cl = { auth: { getSession: () => Promise.resolve({ data: { session: { user: { id: 'u1' } } } }), signOut: () => Promise.resolve({}) }, from: () => q, rpc: () => Promise.resolve({ data: null, error: null }) };
      window.supabase = { createClient: () => cl };
      addEventListener('DOMContentLoaded', () => { const w = document.getElementById('wrap'); Object.defineProperty(w, 'clientHeight', { get: () => 797 }); });
    });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errsAll.push('prihlaseni: ' + e));
    await p.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
    await p.waitForTimeout(900);
    await p.screenshot({ path: OUT + '/prihlaseni-844.png' });
    await b.close();
  }
  console.log('hotovo', OUT, 'chyby:', JSON.stringify(errsAll));
})();
