// K21: Rudý měsíc (týdenní soutěž). node test21.js
// Pravidla režimu (start v lese, bez záchytných bodů, bez oživení a pomocné ruky, vylepšení / Náskok / Štít bez účinku,
// gadget funguje, kolo 2 po pólu a rychlejší, skóre kol = server), klasický postup a rekord se nezmění, nejlepší výsledek
// týdne a dne se uloží (nový týden začíná od nuly), rudý měsíc za letu, obrazovky (karta v menu, před startem, po letu
// Rudého měsíce i klasiky) a jejich tlačítka, rozložení bez přetečení a překryvů v 1280×720, 844×390, 667×375 a 390×844
// (otočeně), bez chyb na stránce. Obrázky do $OUT (k21-*.png), když je nastavené.
const { open } = require('./h.js');
const OUT = process.env.OUT || '';
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'xm:T-host:best': 40472, 'xm:T-host:bank': 5000, 'xm:T-host:fl': 3 };
const mk = (a) => a.map(([n, s, l], i) => ({ pos: i + 1, display_name: n, score: s, lvl: l, is_me: n === 'Ty' }));
const BW = mk([['Klára', 71340, 7], ['Tomáš', 48900, 5], ['Bára Nováková', 43200, 3], ['Ty', 41480, 2], ['Ondra', 29760, 4], ['Eliška', 18200, 1]]);
(async () => {
  let bad = 0;
  const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
  const allErrs = [];
  // ---------- A) pravidla a logika (1280×720)
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { name: 'Ty', ls: LS0 });
    const ev = (f, a) => page.evaluate(f, a);
    await ev(() => { const T = __t; T.k7day('2026-12-23'); T.set('nFl', 30); T.sec(7); T.bank(5000); T.set('gad', 'bomb'); T.menu(); });
    await page.waitForTimeout(400);
    // karta v menu a obrazovka před startem
    ok('A1 karta Rudý měsíc v menu (po návodu)', await ev(() => !!document.getElementById('k21C') && __t.k21().show));
    await page.click('#k21C');
    await page.waitForTimeout(300);
    const pre = await ev(() => ({ s: __t.econ().screen, on: __t.k21().on, go: (document.getElementById('go') || {}).textContent, sl: document.querySelectorAll('.k21sl .ak-sl1').length, one: document.querySelectorAll('.k21sl [data-one]').length, rb: (document.querySelector('.k21rb') || {}).textContent, tabs: [...document.querySelectorAll('.k21tb')].map((b) => b.textContent) }));
    ok('A2 klepnutí na kartu: obrazovka před startem, Letět, jen slot Gadget (K82: gadget zase platí)', pre.s === 'rm' && pre.on && /Letět/.test(pre.go) && pre.sl === 1 && pre.one === 0 && pre.rb === 'Rudý měsíc' && pre.tabs.join() === 'Týden,Dnes', pre);
    await page.click('#k21Bk');
    await page.waitForTimeout(200);
    ok('A3 šipka zpět vede do menu (klasika)', await ev(() => __t.econ().screen === 'menu' && !__t.k21().on));
    // klasický stav před Rudým měsícem: výběr startu v roce 1 úsek 7, vylepšení na maximu, Náskok + 2 štíty, pomocná ruka
    const keys = ['best', 'ybest', 'sec', 'pas', 'yr', 'yck', 'bdp', 'maxt', 'tot', 'hh', 'one', 'pbt'];
    const snap = () => ev((ks) => { const o = {}; for (const k of ks) o[k] = localStorage.getItem('xm:T-host:xm-santa-' + k); const e = __t.econ(); o._ = [e.best, e.ybest, e.secU, e.secSel, e.tot, e.yr, JSON.stringify(e.hh), e.pasSel]; return JSON.stringify(o); }, keys);
    await ev(() => { const T = __t; T.set('upl', { mag: 5, x2: 5, sled: 5, gval: 5, met: 5 }); T.set('one', { head: 1, sh: 2 }); T.set('hh', [7, 5]); T.set('norev', 0); T.sec(7, 7); });
    const s0 = await snap();
    const cl = await ev(() => __t.k4().EF);
    const r1 = await ev(() => { const T = __t; window.__frz = true; T.k21do.pre(); document.getElementById('go').click(); const k = T.k21(), g = T.g(), k4 = T.k4(), y = T.y16(); return { k, g: { pas: g.pas, t: g.t, shield: g.shield, boostTo: g.boostTo, st: g.st }, one: k4.ONE, gg: k4.GG.bomb, hhOn: T.econ().hhOn, B: y.B }; });
    ok('A4 start vždy v lese od 0 s, kolo 1 (i když klasika stojí v úseku 2.2)', r1.k.fly && r1.g.pas === 0 && r1.g.t === 0 && r1.k.k === 1 && r1.k.yMode && r1.g.st === 'play', r1);
    ok('A5 bez záchytných bodů (celé kolo jeden blok)', JSON.stringify(r1.B) === '[0]', r1.B);
    ok('A6 vylepšení bez účinku (úrovně 0 za letu)', r1.k.lvF.every((v) => v === 0), r1.k.lvF);
    ok('A7 Náskok a Štít neplatí a nespotřebují se', r1.g.shield === 0 && r1.g.boostTo === 0 && r1.one.head === 1 && r1.one.sh === 2, r1);
    ok('A8 pomocná ruka nedá štít', r1.g.shield === 0 && !r1.hhOn);
    ok('A9 gadget funguje (Bomba v letu; K82)', r1.gg === 1, r1.gg);
    ok('A10 trvání bonusů a měřič jako bez vylepšení (klasika s vylepšeními má delší / kratší)', r1.k.magD < cl.mag && r1.k.x2D < cl.x2 && r1.k.sledD < cl.sled && r1.k.met > cl.met, [r1.k, cl]);
    // náraz: žádná druhá šance (konto má dost dárků), jeden pád = konec
    // (první náraz spotřebuje Bombu – gadget platí (K82) –, další je konec)
    const r2 = await ev(() => { const T = __t; let bomb = 0; for (let k = 0; k < 4 && T.g().st === 'play'; k++) { const g = T.g(); T.k5set({ obs: [{ k: 'ch', x: g.PX, y: g.y, len: 200, a: Math.PI / 2, spin: 0, min: 999 }] }); for (let i = 0; i < 20 && T.g().st === 'play'; i++) T.step(1 / 60); if (T.g().st === 'play') bomb++; } return { st: T.g().st, scr: T.econ().screen, used: T.g().usedRev, bomb }; });
    ok('A11 náraz = konec, bez nabídky druhé šance (Bomba jeden náraz zachrání)', r2.st === 'dead' && r2.scr !== 'rev' && r2.bomb >= 1, r2);
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(600);
    const s1 = await snap();
    ok('A12 klasický postup, rekordy, Náskok/Štít a pomocná ruka beze změny', s0 === s1, [s0, s1]);
    const w1 = await ev(() => __t.k21());
    ok('A13 výsledek se uložil jako rekord týdne a dne', w1.S.wb === w1.res.sc && w1.S.db === w1.res.sc && w1.S.n === 1 && w1.res.sc > 0, w1.S);
    // kontrola: v klasice stejný náraz nabídne druhou šanci (sada A11 opravdu něco hlídá)
    const rc = await ev(() => { const T = __t; T.menu(); T.start(); const g = T.g(); T.k5set({ obs: [{ k: 'ch', x: g.PX, y: g.y, len: 200, a: Math.PI / 2, spin: 0, min: 999 }] }); for (let i = 0; i < 20 && T.g().st === 'play'; i++) T.step(1 / 60); const r = { st: T.g().st, shield: T.k4().shield }; return r; });
    ok('A14 kontrola: klasika s 2 štíty náraz přežije (štít platí jen tam)', rc.st === 'play' || rc.st === 'rev', rc);
    await ev(() => { const T = __t; T.set('norev', 1); window.__god = false; if (T.g().st === 'play') T.n8die(); });
    await page.waitForTimeout(300);
    // K82 kola: kapitola 30 s, kolo 120 s; přes pól do kola 2, skóre navazuje; rychlost roste s časem letu (ne skokem na hranici kola)
    const r3 = await ev(() => {
      const T = __t; T.menu(); T.set('norev', 1); window.__god = true; T.k21do.go();
      const pe = T.k21().pe;
      T.setT(10); T.step(1 / 60); const v1 = T.k21().v;
      const pass = () => { T.setT(pe - 0.02); for (let i = 0; i < 3; i++) T.step(1 / 60); };
      for (let p = 0; p < 3; p++) pass();
      const p3 = T.k21();
      T.setT(pe - 0.02); T.step(1 / 60); const vA = T.k21();
      T.step(1 / 60); T.step(1 / 60);
      const a = T.k21();
      for (let i = 0; i < 60 * 6; i++) T.step(1 / 60);
      T.setT(10); T.step(1 / 60); const v2 = T.k21().v;
      for (let p = 0; p < 4; p++) pass();
      T.setT(10); T.step(1 / 60); const b = T.k21();
      return { pe, p3: [p3.pas, p3.k], a: [a.pas, a.k, a.kT, a.score], vA: [vA.k, vA.pos, vA.v], vB: [a.pos, a.v], v1, v2, v3: b.v, k3: b.k, ck: T.y16().ycU, sec: T.econ().secU };
    });
    ok('A15 kapitola má 30 s; po pólu (120 s) začne kolo 2 v lese, stuha „Kolo 2“', r3.pe === 30 && r3.p3[0] === 3 && r3.p3[1] === 1 && r3.a[0] === 0 && r3.a[1] === 2 && r3.a[2] > 2, r3);
    ok('A16 skóre navazuje: začátek kola 2 = konec kola 1 (88 800 = 500·120 + 2·120²)', Math.abs(r3.a[3] - 88800) < 100, r3.a[3]);
    ok('A17 rychlost roste s časem letu: 10 s < 130 s < 250 s, nikdy přes strop 880', r3.v2 > r3.v1 * 1.2 && r3.v3 > r3.v2 && r3.v3 <= 880 && r3.k3 === 3, [r3.v1, r3.v2, r3.v3]);
    ok('A17b přes hranici kola rychlost neskočí (rozdíl do 1 px/s)', r3.vA[0] === 1 && r3.vB[0] > 120 && r3.vB[0] < 120.1 && Math.abs(r3.vB[1] - r3.vA[2]) < 1, [r3.vA, r3.vB]);
    ok('A18 přelet kapitol neodemkne klasické záchytné body', r3.ck === 0 && r3.sec === 7, r3);
    // K82 skóre = vzorec serveru (nr_skore_rm): jen z času letu p, floor((250000·q + q²) / 500000), q = p v tisícinách s; přesně
    const r4 = await ev(() => {
      const T = __t, bad = []; let prev = -1;
      for (let i = 0; i <= 9600; i += 3) {
        const p = i / 4, k = Math.floor(p / 120) + 1, q = p - (k - 1) * 120, pas = Math.min(3, Math.floor(q / 30)), tt = q - pas * 30;
        const ms = Math.round(p * 1000), want = Math.floor((250000 * ms + ms * ms) / 500000), got = T.k21do.sc(k, pas, tt);
        if (want !== got || got < prev || got !== T.k21do.scP(p)) bad.push([p, want, got]);
        prev = got;
      }
      return bad.slice(0, 5);
    });
    ok('A19 skóre = vzorec serveru (500·p + 2·p², přesně, stále roste, přes kola bez skoku)', !r4.length, r4);
    // K82 obtížnost podle času letu: lehký začátek, rozestupy se ustálí, u stropu rychlosti houstnou; nic neskáče na hranici kola
    const r4b = await ev(() => {
      const D = __t.k21do, R = __t.k21().RM, o = { v: [0, 10, 40, 60, 165, 330, 600, 3000].map((T) => Math.round(D.v(T))), g: [0, 30, 120, 270, 600].map((T) => +D.g(T).toFixed(2)), step: 0, vmono: true, cc: [D.e('cc', 0), D.e('cc', R.w), D.e('cc', 1e4)], sN: [D.e('sN', 0), D.e('sN', 30), D.e('sN', 300)], V: R.V, P: R.P };
      for (let T = 0; T < 1200; T += 0.5) { const a = D.v(T), b = D.v(T + 0.5); if (b < a) o.vmono = false; o.step = Math.max(o.step, b - a, Math.abs(D.g(T + 0.5) - D.g(T)) * 100); }
      return o;
    });
    ok('A19b rychlost: 300 px/s prvních 15 s (K88), potom plynule ke stropu 880 (čím rychleji, tím pomaleji), nikdy přes něj', r4b.v[0] === 300 && r4b.v[1] === 300 && r4b.v[2] > 380 && r4b.v[2] < 430 && r4b.v[3] > r4b.v[2] && r4b.v[3] < 500 && r4b.v[4] > r4b.v[3] && r4b.v[5] > r4b.v[4] && r4b.v[5] - r4b.v[4] < 2 * (r4b.v[4] - r4b.v[3]) + 80 && r4b.v[7] <= 880 && r4b.v[7] > 870 && r4b.vmono, r4b);
    ok('A19c rozestupy: začátek aspoň 4 s, ve 120 s kolem 2,5 s, potom (K88: od 120 s) houstnou nejvýš na 1,5 s; změna plynulá', r4b.g[0] >= 4 && r4b.g[1] < r4b.g[0] && r4b.g[2] > 2.3 && r4b.g[2] < 2.8 && r4b.g[4] >= 1.45 && r4b.g[3] < r4b.g[2] && r4b.g[4] <= r4b.g[3] && r4b.step < 12, r4b);
    ok('A19d rozehřátí: zpočátku žádné volné trámy ani zvláštní překážky, přibývají s časem; verze pravidel 3, kapitola 30 s', r4b.cc[0] === 0 && r4b.cc[1] === 0 && r4b.cc[2] > 0.3 && r4b.sN[0] === 0 && r4b.sN[1] === 0 && r4b.sN[2] >= 1 && r4b.V === 3 && r4b.P === 30, r4b);
    // HUD: u poháru rekord týdne, ne klasický rekord; měsíc rudý
    const r5 = await ev(() => { const T = __t; window.__god = false; T.n8die(); T.menu(); window.__god = true; T.k21do.go(); return T.k21().wb0; });
    const wb = (await ev(() => __t.k21())).S.wb;
    ok('A20 HUD: rekord u poháru = rekord týdne', r5 === wb && wb !== 40472, [r5, wb]);
    // pixely v okolí měsíce: kolik je rudých (r > 220, g < 140) a kolik světle žlutých (r, g > 225, b > 160)
    const px = async () => ev(() => { const T = __t; T.draw(); const c = document.getElementById('c'), k = c.width / 960, x = c.getContext('2d'), d = x.getImageData(Math.round(700 * k), Math.round(40 * k), Math.round(200 * k), Math.round(150 * k)).data; let r = 0, y = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 220 && d[i + 1] < 140) r++; if (d[i] > 225 && d[i + 1] > 225 && d[i + 2] > 160 && d[i + 2] < 235) y++; } return [r, y]; });
    await ev(() => __t.k5set({ obs: [], prs: [] }));
    const mr = await px();
    await ev(() => { const T = __t; window.__god = false; T.n8die(); T.menu(); T.start(); T.k5set({ obs: [], prs: [] }); });
    const my = await px();
    ok('A21 za letu rudý měsíc, v klasice žlutý', mr[0] > 500 && my[0] < 50 && my[1] > 500, [mr, my]);
    // nový týden: rekord týdne od nuly, starý výsledek se nepočítá
    const r6 = await ev(() => { const T = __t; window.__god = false; T.n8die(); T.k7day('2026-12-28'); return T.k21().S; });
    ok('A22 nový týden (pondělí) začíná od nuly', r6.w === '2026-12-28' && r6.wb === 0 && r6.n === 0, r6);
    // 19. 12.: skóre přes hranici kol snímek po snímku – roste, bez skoku (kolo 2 navazuje na skutečné skóre konce kola 1)
    const r7 = await ev(() => {
      const T = __t; T.k7day('2026-12-23'); T.menu(); T.set('norev', 1); window.__god = true; T.k21do.go();
      for (let p = 0; p < 3; p++) { T.setT(29.98); for (let i = 0; i < 3; i++) T.step(1 / 60); }
      T.setT(29.5); T.step(1 / 60);
      const sc = []; let k0 = T.k21().k;
      for (let i = 0; i < 90; i++) { T.step(1 / 60); const q = T.k21(); sc.push([q.k, q.score]); }
      let jump = 0, down = 0; for (let i = 1; i < sc.length; i++) { const d = sc[i][1] - sc[i - 1][1]; jump = Math.max(jump, d); if (d < 0) down++; }
      window.__god = false; T.n8die();
      return { k0, k1: sc[sc.length - 1][0], jump, down, a: sc[0][1], b: sc[sc.length - 1][1] };
    });
    ok('A24 skóre přes konec kola 1 do kola 2 snímek po snímku: neklesá, kolem 980 b/s (žádný skok)', r7.k0 === 1 && r7.k1 === 2 && !r7.down && r7.jump <= 40 && r7.a > 86000 && r7.b < 91000, r7);
    // K63: Rudý měsíc se odemkne za Vesnicí; dokud je na řadě, je na jeho místě zámek s větou
    const lk = await ev(() => { const T = __t; T.set('gad', null); T.set('nFl', 3); T.sec(2); T.menu(); const b = document.getElementById('odN'); const o = { has: !!document.getElementById('k21C'), txt: b && b.textContent, open: T.k21().open }; b && b.click(); o.scr = T.econ().screen; o.on = T.k21().on; return o; });
    ok('A25 před dokončením Vánice: jen zámek „Odemkne se za Vánicí“ (K90)', !lk.has && /Rudý měsíc.*Odemkne se za Vánicí/.test(lk.txt) && !lk.open, lk);
    ok('A26 klepnutí na zámek do režimu nepustí', lk.scr === 'menu' && !lk.on, lk);
    const ul = await ev(() => { const T = __t; T.sec(3); T.menu(); const b = document.getElementById('k21C'); return { lk: b.classList.contains('lk'), moon: !!b.querySelector('.k21m'), open: T.k21().open }; });
    ok('A27 po dokončení Vánice (3 úseky) odemčeno', !ul.lk && ul.moon && ul.open, ul);
    // 19. 12.: cenovka slotu Náskok / Štít podle konta (28 dárků jako na fotce: Náskok 60, Štít 80 → ztlumené, klepnutí nekoupí)
    const sl = await ev(() => {
      const T = __t; T.sec(7); T.set('gad', null); T.set('one', { head: 0, sh: 0 }); T.bank(28); T.menu();
      const q = (k) => { const e = document.querySelector('[data-one="' + k + '"] .ak-slp'); return e ? { no: e.classList.contains('no'), bg: getComputedStyle(e).backgroundColor, p: +e.dataset.p } : null; };
      const a = { head: q('head'), sh: q('sh') };
      document.querySelector('[data-one="head"]').click();
      a.after = { bank: T.econ().bank, one: T.k4().ONE.head };
      T.bank(5000); T.menu();
      a.rich = { head: q('head'), sh: q('sh') };
      return a;
    });
    ok('A28 28 dárků: cenovky Náskoku a Štítu ztlumené (ne žluté), klepnutí nic nekoupí', sl.head && sl.sh && sl.head.no && sl.sh.no && sl.head.bg !== 'rgb(255, 210, 31)' && sl.after.bank === 28 && sl.after.one === 0, sl);
    ok('A29 dost dárků: cenovky zase žluté', sl.rich.head && !sl.rich.head.no && sl.rich.head.bg === 'rgb(255, 210, 31)' && !sl.rich.sh.no, sl.rich);
    ok('A23 týden začíná v pondělí', (await ev(() => [__t.k21do.mon('2026-12-20'), __t.k21do.mon('2026-12-14'), __t.k21do.mon('2026-12-16')])).join() === '2026-12-14,2026-12-14,2026-12-14');
    allErrs.push(...errs);
    await browser.close();
  }
  // ---------- B) obrazovky a tlačítka ve 4 velikostech; rozložení bez přetečení a překryvů
  const VPS = [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1], ['sm', { width: 667, height: 375 }, 1], ['tp', { width: 390, height: 844 }, 1]];
  for (const [n, vp, touch] of VPS) {
    const { browser, page, errs } = await open(vp, { name: 'Ty', ls: LS0, touch });
    const ev = (f, a) => page.evaluate(f, a);
    await ev((BW) => { const T = __t; T.k7day('2026-12-23'); T.set('nFl', 30); T.sec(7); T.bank(5000); T.set('gad', 'bomb'); T.lbBoard({ week: BW, day: BW.slice(0, 3), all: BW }); T.menu(); }, BW);
    await page.waitForTimeout(500);
    // obdélníky v CSS px okna; vnitřek plochy; překryvy; text uvnitř svého boxu
    const LAY = (sel) => {
      const st = document.querySelector('#ov .ak-st'), S = st.getBoundingClientRect(), R = (e) => e.getBoundingClientRect(), out = [], over = [], clip = [];
      const els = sel.map((s) => [s, document.querySelector(s)]).filter((q) => q[1] && q[1].offsetParent !== null && !q[1].hidden);
      for (const [s, e] of els) { const r = R(e); if (r.left < S.left - 1 || r.top < S.top - 1 || r.right > S.right + 1 || r.bottom > S.bottom + 1) out.push(s); }
      for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { const a = R(els[i][1]), b = R(els[j][1]); if (a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom - 2 && a.bottom > b.top + 2) over.push(els[i][0] + ' × ' + els[j][0]); }
      for (const e of st.querySelectorAll('.k21r span,.k21r b,.k85ru span,.k85ti b,.k85lp,.k21h,.k21l,.k21if div,.k21if p,.k21wl span,.k11rec,.k21rb span')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).textOverflow !== 'ellipsis') clip.push(e.className || e.tagName);
      return { out, over, clip };
    };
    const m = await ev(LAY, ['#k21C', '#mapB', '#go', '#misB', '#shopO', '.ak-slots', '.ak-logo', '.mnTL', '.mnTR', '#pfDaily']);
    ok(`B1 ${n}: karta v menu uvnitř plochy, nic nepřekrývá`, !m.out.length && !m.over.length && !m.clip.length, m);
    const gap = await ev(() => { const a = document.getElementById('k21C').getBoundingClientRect(), b = document.getElementById('mapB').getBoundingClientRect(), S = document.querySelector('#ov .ak-st').getBoundingClientRect(), k = Math.max(S.width, S.height) / 1280; return Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom) / k; });
    ok(`B2 ${n}: karta není nalepená na mapu (mezera aspoň 12)`, gap >= 12, gap);
    if (OUT && n === 'pc') await page.screenshot({ path: OUT + '/k21-menu-' + n + '.png' });
    // před startem (skutečné klepnutí)
    await page.click('#k21C');
    await page.waitForTimeout(400);
    const p = await ev(LAY, ['.k21pl', '.k85w', '.k85ru', '.k85ic', '.k21pr', '#go', '.k21sl', '.ak-top']);
    ok(`B3 ${n}: před startem uvnitř plochy, bez překryvů a přetečení textu`, !p.out.length && !p.over.length && !p.clip.length, p);
    const rows = await ev(() => [...document.querySelectorAll('#k21Rows .k21r')].map((r) => r.className + ':' + r.textContent));
    ok(`B4 ${n}: žebříček Týden (6 řádků, vlastní fialový)`, rows.length === 6 && /me:4\.Ty/.test(rows[3]), rows);
    const meBg = await ev(() => getComputedStyle(document.querySelector('#k21Rows .k21r.me')).backgroundColor);
    ok(`B5 ${n}: vlastní řádek fialový`, meBg === 'rgb(122, 60, 240)', meBg);
    await page.click('.k21tb[data-s="day"]');
    await page.waitForTimeout(200);
    ok(`B6 ${n}: přepínač Dnes`, await ev(() => document.querySelectorAll('#k21Rows .k21r').length === 3 && document.querySelector('.k21tb.on').dataset.s === 'day'));
    // Letět skutečným klepnutím, let, náraz → po letu
    await page.click('#go');
    await page.waitForTimeout(300);
    ok(`B7 ${n}: Letět spustí Rudý měsíc`, await ev(() => __t.g().st === 'play' && __t.k21().fly && __t.g().pas === 0));
    // 19. 12.: za letu nahoře uprostřed štítek „KOLO 1“ a krátký pruh kapitoly (K40), mezi skóre a misemi
    const hud = await ev(() => { __t.draw(); return __t.k21().hud; });
    ok(`B7b ${n}: za letu štítek „KOLO 1“ s pruhem kapitoly vystředěný, mimo skóre a mise`, hud && hud.lab === 'KOLO 1' && Math.abs(hud.x + hud.w / 2 - 480) < 1 && hud.x > 330 && hud.x + hud.w < 640, hud);
    await ev(() => { window.__frz = true; window.__god = true; for (let i = 0; i < 60 * 3; i++) __t.step(1 / 60); window.__god = false; __t.lb({ rank: 2, rank_old: 4, new_best: true, best: 58240, total: 24, passed: [], passed_n: 2 }); __t.n8die(); window.__frz = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end' && document.querySelector('.k79p'), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(3600);
    const e = await ev(() => ({ rib: (document.querySelector('.p3nr') || {}).textContent, rec: (document.querySelector('.p3fr') || {}).textContent, lb: (document.querySelector('.k11bh span') || {}).textContent, sl: document.querySelectorAll('.ak-end .p3o').length, go: getComputedStyle(document.getElementById('go')).backgroundColor, strip: document.querySelectorAll('.ak-end .k21s,.ak-end .ak-chap').length, tb: (document.querySelector('.k79 .k21ph span') || {}).textContent, rows: [...document.querySelectorAll('#k79L .k21r em')].map((x) => x.textContent).join(''), iff: (document.querySelector('.k79p') || {}).textContent || '', me: (document.querySelector('#k79L .k21r.me') && getComputedStyle(document.querySelector('#k79L .k21r.me')).backgroundColor) }));
    // K79 (26. 12.): místo pruhu 4 krajin je po letu tabulka týdne (okno 5 řádků kolem hráče), pruh se už nekreslí
    ok(`B8 ${n}: po letu stuha, rekord týdne v Podrobnostech, tabulka Týden (řádky 2.–6.) místo pruhu krajin`, /^(Rudý měsíc|Nový rekord)$/.test(e.rib) && /rekord týdne · kolo 1/i.test(e.rec) && e.strip === 0 && e.tb === 'Týden' && e.rows === '2.3.4.5.6.' && e.lb === 'Týden', e);
    ok(`B9 ${n}: fialové Znovu a vlastní řádek, bez Náskoku a Štítu`, e.go === 'rgb(122, 60, 240)' && e.me === 'rgb(122, 60, 240)' && e.sl === 0, e);
    ok(`B10 ${n}: karta „Kdyby týden skončil teď“: místo, odměna, kolik chybí`, /Kdyby týden skončil teď/.test(e.iff) && /4\. místo/.test(e.iff) && /3\s000/.test(e.iff) && /do 3\. místa chybělo 3\ss1\s721 bodů/.test(e.iff), e);
    const q = await ev(LAY, ['.p3h', '.k79', '.k79p', '.p3sum', '.p3nr', '#p3M', '#go', '.p3sq', '#shopO']);
    ok(`B11 ${n}: po letu uvnitř plochy, bez překryvů a přetečení textu`, !q.out.length && !q.over.length && !q.clip.length, q);
    if (OUT && n === 'pc') await page.screenshot({ path: OUT + '/k21-poletu-' + n + '.png' });
    // Znovu = rovnou další pokus Rudého měsíce
    await page.click('#go');
    await page.waitForTimeout(300);
    ok(`B12 ${n}: Znovu startuje rovnou Rudý měsíc (bez obrazovky před startem)`, await ev(() => __t.g().st === 'play' && __t.k21().fly && __t.k21().k === 1 && __t.g().pas === 0));
    await ev(() => { __t.n8die(); });
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1500);
    // bez dat ze serveru karta „Kdyby…“ není
    await page.click('#akHome');
    await page.waitForTimeout(300);
    ok(`B13 ${n}: Domů vede do menu, režim vypnutý`, await ev(() => __t.econ().screen === 'menu' && !__t.k21().on && !__t.k21().fly));
    // klasika po letu: žebříček Celkem, žluté Znovu, sloty GADGET / NÁSKOK / ŠTÍT
    await ev(() => { __t.lbBoard({ all: [] }); __t.lb(null); window.__frz = true; __t.start(); for (let i = 0; i < 60; i++) __t.step(1 / 60); __t.n8die(); window.__frz = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const c = await ev(() => ({ lb: (document.querySelector('.k11bh span') || {}).textContent, go: getComputedStyle(document.getElementById('go')).backgroundColor, sl: document.querySelectorAll('.ak-end .p3o').length, k21: !!document.querySelector('.k21e,.p3wk,.k79,.k79p'), fly: __t.k21().fly }));
    ok(`B14 ${n}: klasika po letu: žebříček Celkem, žluté Znovu, Náskok a Štít, nic z Rudého měsíce`, c.lb === 'Celkem' && c.go === 'rgb(255, 210, 31)' && c.sl === 2 && !c.k21 && !c.fly, c);
    allErrs.push(...errs.map((x) => n + ': ' + x));
    await browser.close();
  }
  // ---------- C) nový hráč: karta není (dokud není hotový návod)
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { first: 1, ls: { 'xm:T-host:intro': 1 } });
    ok('C1 nový hráč: menu bez karty Rudý měsíc', await page.evaluate(() => !document.getElementById('k21C')));
    ok('C2 po Vesnici je na jeho místě zámek, za Vánicí karta', await page.evaluate(() => { const T = __t; T.sec(2); T.menu(); const a = !document.getElementById('k21C') && /Rudý měsíc/.test(document.getElementById('odN').textContent); T.sec(3); T.menu(); return a && !!document.getElementById('k21C') && !/Rudý měsíc/.test((document.getElementById('odN') || {}).textContent || ''); }));
    allErrs.push(...errs);
    await browser.close();
  }
  // ---------- E) 19. 12.: bez připojení (ukazatel místo žebříčku před startem i po letu), dvouvrstvý pruh po letu
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { name: 'Ty', ls: LS0 });
    const ev = (f, a) => page.evaluate(f, a);
    await ev(() => { const T = __t; T.k7day('2026-12-23'); T.set('nFl', 30); T.sec(7); T.bank(5000); T.lbBoard(null); T.menu(); });
    await page.waitForTimeout(300);
    await page.click('#k21C');
    await page.waitForTimeout(400);
    const pre = await ev(() => { const e = document.querySelector('#k21Rows .k21off'); return { t: e ? e.textContent : '', ic: !!(e && e.querySelector('svg')), old: /není dostupný/.test(document.getElementById('k21Rows').textContent) }; });
    ok('E1 před startem bez serveru: ukazatel „Bez připojení“ s ikonou a vysvětlením (ne holá věta)', /Bez připojení/.test(pre.t) && /do žebříčku nepočítají/.test(pre.t) && pre.ic && !pre.old, pre);
    // kolo 1: pád ve Městě → jedna vrstva
    await ev(() => { const T = __t; window.__frz = true; window.__god = true; T.set('norev', 1); document.getElementById('go').click(); T.setT(29.98); for (let i = 0; i < 3; i++) T.step(1 / 60); T.setT(15); T.step(1 / 60); window.__god = false; T.n8die(); window.__frz = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(3000);
    const e1 = await ev(() => ({ off: (document.querySelector('#k11B .k21off') || {}).textContent || '', t: (document.querySelector('#k79L .k21off') || {}).textContent || '', me: (document.querySelector('#k79L .k21r.me') || {}).textContent || '', n: (document.getElementById('k79N') || {}).textContent || '', strip: document.querySelectorAll('.ak-end .k21s,.ak-end .ak-chap').length, card: !!document.querySelector('.k79p'), st: __t.k79() }));
    ok('E2 po letu bez serveru: ukazatel „Bez připojení“ v místě žebříčku (Podrobnosti)', /Bez připojení/.test(e1.off), e1);
    // K79 (26. 12.): pruh kapitol se po letu nekreslí (dřívější E3–E6 kontrolovaly jeho jednu / dvě vrstvy a plnění);
    // na jeho místě je tabulka týdne, bez serveru ukazatel „Bez připojení“ s vlastním řádkem a rekordem týdne
    ok('E3 po letu bez serveru: místo tabulky „Bez připojení“ + vlastní řádek s rekordem týdne, žádný pruh, žádná karta odměny', /Bez připojení/.test(e1.t) && /do žebříčku nepočítají/.test(e1.t) && /^–Ty/.test(e1.me) && /Nový rekord týdne · kolo 1/.test(e1.n) && e1.strip === 0 && !e1.card && e1.st.st === 'off', e1);
    // kolo 2: pád v Mracích ve 2. kole → nahoře „Kolo 2“, pod tabulkou rekord s kolem 2, pruh není
    await page.click('#go');
    await page.waitForTimeout(200);
    await ev(() => { const T = __t; window.__frz = true; window.__god = true; for (let p = 0; p < 6; p++) { T.setT(29.98); for (let i = 0; i < 3; i++) T.step(1 / 60); } T.setT(10); T.step(1 / 60); window.__god = false; T.n8die(); window.__frz = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end' && /kolo 2/i.test((document.querySelector('.p3h') || {}).textContent || ''), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(2500);
    const e2 = await ev(() => ({ rec: document.querySelector('.p3h').textContent, n: (document.getElementById('k79N') || {}).textContent || '', strip: document.querySelectorAll('.ak-end .k21s,.ak-end .ak-chap').length, off: !!document.querySelector('#k79L .k21off') }));
    ok('E4 kolo 2 bez serveru: číslo kola nahoře i v řádku rekordu, žádný pruh', /kolo 2/i.test(e2.rec) && /Nový rekord týdne · kolo 2/.test(e2.n) && e2.strip === 0 && e2.off, e2);
    allErrs.push(...errs);
    await browser.close();
  }
  // ---------- F) 19. 12.: přihlášení (index.html) na iPhonu naležato – #wrap hlásí starou výšku po otočení (797 = 844 − výřez),
  // stránka zůstane odrolovaná po klávesnici. Chromium s emulací (WebKit tu není), skutečný iPhone ověřen není.
  {
    const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
    const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
    const lg = async (vp, stale) => {
      const ctx = await b.newContext({ viewport: vp, hasTouch: vp.width < 900, isMobile: vp.width < 900 });
      await ctx.route(/^https?:/, (r) => r.abort());
      await ctx.addInitScript((stale) => {
        const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve({ data: { id: 'u1', display_name: 'DoMm', blocked: false }, error: null }) };
        const cl = { auth: { getSession: () => Promise.resolve({ data: { session: { user: { id: 'u1' } } } }), signOut: () => Promise.resolve({}) }, from: () => q, rpc: () => Promise.resolve({ data: null, error: null }) };
        window.supabase = { createClient: () => cl };
        if (stale) new MutationObserver(() => { const w = document.getElementById('wrap'); if (w && !w.__p) { w.__p = 1; Object.defineProperty(w, 'clientHeight', { get: () => stale }); } }).observe(document, { childList: true, subtree: true });
      }, stale);
      const p = await ctx.newPage();
      p.on('pageerror', (e) => allErrs.push('prihlaseni: ' + e));
      await p.goto('file://' + require('path').resolve(__dirname, '..', 'index.html'));
      await p.waitForTimeout(700);
      const box = () => p.evaluate(() => { const r = document.getElementById('st').getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), W: innerWidth, H: innerHeight, sy: scrollY, ws: document.getElementById('wrap').scrollTop }; });
      return { ctx, p, box };
    };
    let L = await lg({ width: 844, height: 390 }, 797);
    let r = await L.box();
    ok('F1 přihlášení 844×390, #wrap hlásí starou výšku 797: plocha celá vidět (žádný černý pruh nahoře)', r.t >= 0 && r.b <= 391 && r.t <= 1 && r.l >= 0 && r.r <= 845, r);
    // odrolování (jako po klávesnici na iPhonu) se po opuštění políčka vrátí na 0
    await L.p.evaluate(() => { document.getElementById('out').click(); });
    await L.p.waitForTimeout(200);
    await L.p.focus('#nick');
    await L.p.evaluate(() => { document.getElementById('wrap').scrollTop = 120; document.getElementById('st').scrollTop = 40; });
    await L.p.evaluate(() => document.getElementById('nick').blur());
    await L.p.waitForTimeout(600);
    r = await L.p.evaluate(() => ({ ws: document.getElementById('wrap').scrollTop, ss: document.getElementById('st').scrollTop, sy: scrollY }));
    ok('F2 po zavření klávesnice (opuštění políčka) není stránka odrolovaná', r.ws === 0 && r.ss === 0 && r.sy === 0, r);
    await L.ctx.close();
    // počítač a Android bez chyby měření: rozložení stejné jako dřív (vystředěná plocha, celá vidět)
    for (const vp of [{ width: 1280, height: 720 }, { width: 1600, height: 800 }, { width: 844, height: 390 }, { width: 390, height: 844 }]) {
      L = await lg(vp, 0);
      r = await L.box();
      const k = Math.min(vp.width / (vp.height > vp.width * 1.1 ? 600 : 1280), vp.height / (vp.height > vp.width * 1.1 ? 1300 : 720));
      const w = Math.round((vp.height > vp.width * 1.1 ? 600 : 1280) * k), h = Math.round((vp.height > vp.width * 1.1 ? 1300 : 720) * k);
      ok(`F3 přihlášení ${vp.width}×${vp.height}: plocha vystředěná jako dřív`, Math.abs(r.l - Math.round((vp.width - w) / 2)) <= 1 && Math.abs(r.t - Math.round((vp.height - h) / 2)) <= 1 && Math.abs(r.r - r.l - w) <= 1, [r, w, h]);
      await L.ctx.close();
    }
    await b.close();
  }
  // G: karta cizího hráče (hlavička, dlaždice, Rudý měsíc týdne, nejcennější cedulky)
  for (const vp of [{ width: 1280, height: 720 }, { width: 844, height: 390 }]) {
    const { browser, page, errs } = await open(vp, { ls: LS0, wait: 900 });
    const n = vp.width + '×' + vp.height;
    const C = { jmeno: 'Kája_Raketa', look: JSON.stringify({ c: 'peng', cv: 0, lp: 62 }), lvl: 14, ramecek: 'venec_zlaty', titul: 'vitez_tydne', serie: 9, rekord: 412300, nejdal: 'Rok 2 · Mraky', misto: 2, med: 12, rm: { misto: 3, skore: 184200 },
      uspechy: { vyhry_tyden: 2, vyhry_den: 5, top3_tyden: 4 }, nej: { best: 2, fl: 1, air: 3, g: 1, gMx: 2, del: 3, near: 1, row: 2, gold: 3, pu: 1, lng: 2, delMx: 3 } };
    const card = (c, more) => page.evaluate(([c, more]) => {
      const T = window.__t; T.menu(); document.querySelectorAll('.n8ov').forEach((e) => e.remove()); T.n8u.card(c);
      const w = document.querySelector('.n8cp'), st = document.querySelector('.ak-st').getBoundingClientRect(), r = w.getBoundingClientRect(), q = (s) => w.querySelector(s);
      if (more) q('.n8more').click();
      const in_ = (e) => { const b = e.getBoundingClientRect(); return b.left >= r.left - 1 && b.right <= r.right + 1 && b.top >= r.top - 1 && b.bottom <= w.getBoundingClientRect().bottom + 1; };
      const x = q('.n8x').getBoundingClientRect(), hit = [...w.querySelectorAll('.n8cn,.n8ttlb,.n8ct,.n8cfl,.n8cmd')].filter((e) => { const b = e.getBoundingClientRect(); return b.right > x.left && b.left < x.right && b.bottom > x.top && b.top < x.bottom; }).length;
      return { fit: r.top >= st.top - 1 && w.getBoundingClientRect().bottom <= st.bottom + 1, out: [...w.querySelectorAll('.n8ct,.n8crm,.n8cnej,.n8tp:not(.n8hid),.n8more,.n8ch,.n8cfl,.n8cmd,.n8ttlb')].filter((e) => !in_(e)).map((e) => e.className),
        cut: [...w.querySelectorAll('.n8ct b,.n8ct span,.n8cn')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent), hit,
        tiles: w.querySelectorAll('.n8ct').length, eq: [...w.querySelectorAll('.n8cg')].every((g) => { const ws = [...g.children].map((e) => Math.round(e.getBoundingClientRect().width)); return Math.max(...ws) - Math.min(...ws) <= 1; }), fl: q('.n8cfl b') ? q('.n8cfl b').textContent : null, md: q('.n8cmd') ? q('.n8cmd').textContent : '', st: /na stupních(?! týdne)/.test(w.innerText), vis: [...w.querySelectorAll('.n8tp')].filter((e) => e.offsetParent).length, more: q('.n8more') ? q('.n8more').textContent : null,
        bar: q('.n8lbar i') ? q('.n8lbar i').style.width : null, rm: q('.n8crm').innerText.replace(/\s+/g, ' '), off: q('.n8crm').classList.contains('off'), txt: w.innerText.replace(/\s+/g, ' '),
        frame: q('.n8cav').className, wd: !!q('.n8cwd .ak-ic'), fs: parseFloat(getComputedStyle(q('.n8cn')).fontSize) };
    }, [c, more]);
    let r = await card(C, 0);
    if (OUT) await page.screenshot({ path: `${OUT}/k21-karta-${n}.png` });
    ok(`G1 ${n}: karta se vejde, nic nepřetéká ani není pod křížkem`, r.fit && !r.out.length && !r.cut.length && !r.hit, r);
    ok(`G2 ${n}: pět dlaždic (Nejdál přes celou šířku + 4 stejně široké), plamen série 9 u jména, medaile 12 / 60 u úrovně, modrá korunka dne, rámeček u avataru`, r.tiles === 5 && r.eq && r.fl === '9' && /12 \/ 60/.test(r.md) && r.wd && r.st && /n8f-venec_zlaty/.test(r.frame), r);
    ok(`G3 ${n}: úroveň s pruhem 62 %, Rudý měsíc 3. místo a 184 200`, r.bar === '62%' && /3\. místo/.test(r.rm) && /184.200/.test(r.rm) && !r.off, r);
    ok(`G4 ${n}: tři nejcennější cedulky a „+9 dalších“ v jednom řádku`, r.vis === 3 && /\+9/.test(r.more), r);
    r = await card(C, 1);
    if (OUT) await page.screenshot({ path: `${OUT}/k21-karta-vse-${n}.png` });
    ok(`G5 ${n}: po rozbalení všech 12 cedulek, karta se pořád vejde`, r.vis === 12 && r.fit && /Méně/.test(r.more), r);
    r = await card({ jmeno: 'Maxmilián_Veliký1', look: '{"c":"santa","cv":"blue"}', lvl: 1, titul: 'pomocnik', uspechy: {}, nej: {} }, 0);
    ok(`G6 ${n}: nováček – dlouhé jméno celé, bez pruhu úrovně, Rudý měsíc „neletěl“, bez cedulek`, r.fit && !r.cut.length && !r.hit && r.bar === null && r.off && /neletěl/.test(r.rm) && r.vis === 0 && r.more === null && r.fs < 58 && r.fl === null, r);
    const sy = await page.evaluate(() => { const T = window.__t; T.menu(); document.querySelectorAll('.n8ov').forEach((e) => e.remove()); T.n8do.card('Někdo'); const e = document.querySelector('.n8say'); return e ? e.textContent : null; });
    ok(`G7 ${n}: bez serveru klepnutí na hráče ukáže hlášku`, /není dostupná/.test(sy || ''), sy);
    allErrs.push(...errs); await browser.close();
  }
  // ---------- H) K79 (26. 12.): po letu Rudého měsíce tabulka týdne kolem hráče a posun o místa
  for (const [n, vp, touch] of [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1]]) {
    const { browser, page, errs } = await open(vp, { name: 'Ty', ls: Object.assign({ 'xm-santa-k21': null }, LS0), touch });
    const ev = (f, a) => page.evaluate(f, a);
    const W0 = mk([['Klára', 971340, 7], ['Tomáš', 948900, 5], ['Bára Nováková', 943200, 3], ['Jan Maximilián Dlouhý', 941480, 2], ['Ondra', 929760, 4], ['Ty', 600, 1], ['Eliška', 400, 1], ['Petr', 300, 1], ['Adéla', 200, 1]]);
    // let: odpověď serveru d podstrčená před nárazem, tabulka W po něm; kolik = délka letu ve snímcích
    const fly = async (d, W, fr, wb, lo) => {
      await ev(([W0, lo, wb]) => { const T = __t; T.k21do.set({ S: { v: 3, w: '2026-12-21', wb, wk: 1, n: 1, days: ['2026-12-21'], d: '2026-12-23', db: wb } }); T.k7day('2026-12-23'); T.set('nFl', 30); T.sec(7); T.bank(5000); T.set('gad', 'bomb'); __fx.setLowFx(!!lo); T.lbBoard(W0 ? { week: W0, day: W0, all: W0 } : null); T.menu(); T.k21do.pre(); }, [W, lo, wb]);
      await page.waitForTimeout(300);
      await ev(([d, fr]) => { const T = __t; window.__frz = true; window.__god = true; T.set('norev', 1); document.getElementById('go').click(); for (let i = 0; i < fr; i++) T.step(1 / 60); window.__god = false; T.lb(d); T.n8die(); window.__frz = false; }, [d, fr]);
      await page.waitForFunction(() => __t.econ().screen === 'end' && __t.k79() && __t.k79().st !== undefined && !document.querySelector('#k79L .k21em'), null, { timeout: 15000 }).catch(() => {});
    };
    const SNAP = () => { const L = document.getElementById('k79L'), R = [...L.querySelectorAll('.k21r')], me = L.querySelector('.k21r.me'), u = L.querySelector('.k79u'), cs = (e) => getComputedStyle(e), S = document.querySelector('#ov .ak-st').getBoundingClientRect(), k = S.width / (S.width > S.height ? 1280 : 720);
      let fmin = 99; document.querySelectorAll('.k79 *, .k79p *').forEach((e) => { if ([...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) fmin = Math.min(fmin, parseFloat(cs(e).fontSize) * k); });
      return { pos: R.map((r) => r.querySelector('em').textContent).join(''), mi: R.indexOf(me), meBg: me && cs(me).backgroundColor, meTf: me && me.style.transform, u: u && u.textContent, uBg: u && cs(u).backgroundColor, uVis: u && cs(u).visibility, uAft: u && getComputedStyle(u, '::before').borderBottomWidth, note: document.getElementById('k79N').textContent, noteC: cs(document.getElementById('k79N')).color, card: (document.querySelector('.k79p') || {}).textContent || '', strip: document.querySelectorAll('.ak-end .k21s,.ak-end .ak-chap,.ak-end .p3wk').length, slot: document.querySelectorAll('.ak-end .ak-slots,.ak-end .ak-sl1,.ak-end .p3o,.ak-end [data-gad]').length, emoji: /[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u25B2]/u.test(document.querySelector('.ak-end .p3a').textContent + ((document.querySelector('.k79p') || {}).textContent || '')), fmin: +fmin.toFixed(2), st: __t.k79(), rows: R.map((r) => Math.round(r.getBoundingClientRect().top)), h: (document.querySelector('.p3h') || {}).textContent, go: cs(document.getElementById('go')).backgroundColor, btn: ['#akHome', '#mapB', '#p3M', '#go'].map((q) => !!document.querySelector(q)).join() }; };
    const LAY2 = (sel) => { const st = document.querySelector('#ov .ak-st'), S = st.getBoundingClientRect(), R = (e) => e.getBoundingClientRect(), out = [], over = [], clip = [];
      const els = sel.map((s) => [s, document.querySelector(s)]).filter((q) => q[1] && q[1].offsetParent !== null && !q[1].hidden);
      for (const [s, e] of els) { const r = R(e); if (r.left < S.left - 1 || r.top < S.top - 1 || r.right > S.right + 1 || r.bottom > S.bottom + 1) out.push(s); }
      for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { const a = R(els[i][1]), b = R(els[j][1]); if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) over.push(els[i][0] + ' × ' + els[j][0]); }
      for (const e of st.querySelectorAll('.k79 .k21r b,.k79 .k21r em,.k79n,.k79p strong,.k79p b,.k79p h4,.k79 .k21ph')) if (e.scrollWidth > e.clientWidth + 2) clip.push(e.className || e.tagName);
      const L = document.getElementById('k79L'), l = R(L); for (const r of L.children) { const q = R(r); if (q.bottom > l.bottom + 1 || q.top < l.top - 1) clip.push('řádek mimo tabulku'); }
      return { out, over, clip }; };
    const SEL = ['.p3h', '.k79 .k21ph', '#k79L', '#k79N', '.k79p', '.p3sum', '.p3nr', '#p3M', '#go', '.p3sq', '#shopO'];
    // 1) posun o 2 místa s novým rekordem týdne (6. → 4.); dlouhé jméno soupeře
    const sc1 = 3 * 60;
    await fly({ rank: 4, rank_old: 6, new_best: true, best: 0, total: 24, passed: [], passed_n: 2 }, null, sc1, 0);
    // tabulka po letu: hráč čtvrtý, přeskočil dva
    const mine = await ev(() => __t.k21().res.sc);
    const W1 = mk([['Klára', mine + 9000, 7], ['Tomáš', mine + 5000, 5], ['Bára Nováková', mine + 1721, 3], ['Ty', mine, 2], ['Jan Maximilián Dlouhý', mine - 10, 2], ['Ondra', mine - 20, 4], ['Eliška', 400, 1], ['Petr', 300, 1]]);
    // (tabulka se čte až po odpovědi letu – podstrčit ji je potřeba před nárazem, proto let ještě jednou se známým skóre)
    await fly({ rank: 4, rank_old: 6, new_best: true, best: mine, total: 24, passed: [], passed_n: 2 }, W1, sc1, 600);
    const a0 = await ev(SNAP);
    ok(`H1 ${n}: před dojezdem stojí řádek hráče na staré pozici (o 2 řádky níž, pořadí „6.“), šipka ještě není vidět`, a0.st.anim && /translateY\(98px\)/.test(a0.meTf || '') && a0.pos === '2.3.6.4.5.' && a0.uVis === 'hidden', a0);
    await page.waitForFunction(() => __t.k79().done, null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(700);
    const a1 = await ev(SNAP);
    ok(`H2 ${n}: tabulka týdne: 5 řádků kolem hráče (2.–6.), hráč uprostřed, řádky pod sebou po 49`, a1.pos === '2.3.4.5.6.' && a1.mi === 2 && a1.st.n === 5 && !a1.meTf && a1.rows.every((y, i) => !i || Math.abs(y - a1.rows[i - 1] - 49 * (vp.height / 720)) < 1.5), a1);
    ok(`H3 ${n}: řádek hráče fialově zvýrazněný`, a1.meBg === 'rgb(122, 60, 240)', a1.meBg);
    ok(`H4 ${n}: zelený štítek se šipkou nahoru a počtem míst „2“ (CSS trojúhelník, žádný znak ani emoji)`, a1.u === '2' && a1.uBg === 'rgb(31, 191, 116)' && a1.uVis === 'visible' && a1.uAft === '11px' && !a1.emoji && a1.st.up === 2, a1);
    ok(`H5 ${n}: pod tabulkou „Nový rekord týdne · kolo 1“ žlutě, karta odměny s místem a tím, kolik chybí`, /^Nový rekord týdne · kolo 1$/.test(a1.note) && a1.noteC === 'rgb(255, 210, 31)' && /4\. místo/.test(a1.card) && /3\s000/.test(a1.card) && /do 3\. místa chybělo 4\ss1\s722 bodů/.test(a1.card), a1);
    ok(`H6 ${n}: žádný pruh kapitol, žádný slot gadgetu; Znovu fialové, Domů / Mapa / Podrobnosti na místě`, a1.strip === 0 && a1.slot === 0 && a1.go === 'rgb(122, 60, 240)' && a1.btn === 'true,true,true,true', a1);
    let q = await ev(LAY2, SEL);
    ok(`H7 ${n}: posun – vše uvnitř plochy, nic se nepřekrývá ani nepřetéká, nejmenší písmo aspoň 12 px`, !q.out.length && !q.over.length && !q.clip.length && a1.fmin >= 12, [q, a1.fmin]);
    if (OUT) await page.screenshot({ path: OUT + '/k79-posun-' + n + '.png' });
    // 2) bez posunu a bez rekordu: kratší let, tabulka beze změny
    await fly({ rank: 4, rank_old: 4, new_best: false, best: mine, total: 24, passed: [], passed_n: 0 }, W1, 40, mine);
    await page.waitForTimeout(1500);
    const b1 = await ev(SNAP);
    ok(`H8 ${n}: bez posunu: řádek na svém místě, žádná šipka, pod tabulkou „Tento let … · rekord týdne …“`, b1.pos === '2.3.4.5.6.' && b1.mi === 2 && b1.u === null && !b1.st.anim && !b1.meTf && /^Tento let[\d\s]+· rekord týdne[\d\s]+$/.test(b1.note) && b1.note.replace(/\s/g, '').endsWith(String(mine)) && b1.strip === 0 && b1.slot === 0, [b1, mine]);
    q = await ev(LAY2, SEL);
    ok(`H9 ${n}: bez posunu – vše uvnitř plochy, bez překryvů a přetečení, písmo aspoň 12 px`, !q.out.length && !q.over.length && !q.clip.length && b1.fmin >= 12, [q, b1.fmin]);
    // 3) první trojice → řádky 1–5; posun o 4 místa z místa mimo okno → jeden řádek nad hráčem, vyjíždí zespodu okna
    const W3 = mk([['Klára', mine + 9000, 7], ['Ty', mine, 2], ['Tomáš', mine - 5, 5], ['Bára Nováková', mine - 9, 3], ['Ondra', mine - 20, 4], ['Eliška', 400, 1]]);
    await fly({ rank: 2, rank_old: 2, new_best: false, best: mine, total: 24, passed: [], passed_n: 0 }, W3, 40, mine);
    await page.waitForTimeout(800);
    const c1 = await ev(SNAP);
    ok(`H10 ${n}: hráč v první trojici: řádky 1.–5., hráč druhý`, c1.pos === '1.2.3.4.5.' && c1.mi === 1, c1);
    const W4 = mk([['A', mine + 90, 7], ['B', mine + 80, 7], ['C', mine + 70, 7], ['D', mine + 60, 7], ['Ty', mine + 55, 2], ['E', mine + 50, 5], ['F', mine + 40, 3], ['G', mine + 30, 4], ['H', mine + 20, 1], ['I', mine + 10, 1]]);
    await fly({ rank: 5, rank_old: 9, new_best: true, best: mine + 55, total: 24, passed: [], passed_n: 4 }, W4, sc1, 600, 1);
    await page.waitForTimeout(600);
    const d1 = await ev(SNAP);
    ok(`H11 ${n}: posun o 4 místa při „méně efektů“: bez animace, hned na místě, štítek „4“, okno 4.–8.`, d1.pos === '4.5.6.7.8.' && d1.mi === 1 && d1.u === '4' && d1.uVis === 'visible' && !d1.st.anim && !d1.meTf, d1);
    await ev(() => __fx.setLowFx(false));
    // 4) bez připojení
    await fly(null, null, 40, mine);
    await page.waitForTimeout(800);
    const o1 = await ev(() => ({ off: (document.querySelector('#k79L .k21off') || {}).textContent || '', rows: document.querySelectorAll('#k79L .k21r').length, card: !!document.querySelector('.k79p'), st: __t.k79().st }));
    q = await ev(LAY2, SEL);
    ok(`H12 ${n}: bez připojení: ukazatel „Bez připojení“ místo tabulky, vejde se`, /Bez připojení/.test(o1.off) && o1.rows <= 1 && !o1.card && o1.st === 'off' && !q.out.length && !q.over.length && !q.clip.length, [o1, q]);
    // 5) klasický let: nic z K79
    await ev(() => { const T = __t; T.menu(); T.lbBoard({ all: [] }); T.lb(null); window.__frz = true; T.start(); for (let i = 0; i < 60; i++) T.step(1 / 60); T.n8die(); window.__frz = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(800);
    ok(`H13 ${n}: klasický let po letu nemá tabulku týdne ani kartu odměny (cesta pasáží zůstala)`, await ev(() => !document.querySelector('.k79,.k79p,.k21e') && !!document.querySelector('.p3y') && document.querySelectorAll('.p3yn').length >= 9));
    allErrs.push(...errs.map((x) => 'K79 ' + n + ': ' + x));
    await browser.close();
  }
  // ---------- I) K84 + K85 (26. 12.): soupeři v letu („zapíchnutí hlavou“, ukazatel, předletění bez hlášek), mety týdne a první let dne,
  // nové rozložení před startem (cesta krajin) a po letu (karta met vlevo)
  {
    const rmSc = (p) => { const q = Math.round(p * 1000); return Math.floor((250000 * q + q * q) / 500000); };
    const LK = ['{"c":"peng"}', '{"c":"robot"}', '', '{"c":"elf"}', '{"c":"neexistuje"}', 'rozbité', '{"c":"snow"}'];
    const tab = (a) => a.slice().sort((x, y) => y[1] - x[1]).map(([nm, p, c], i) => ({ pos: i + 1, display_name: nm, score: rmSc(p), lvl: 2, look: c ? JSON.stringify({ c }) : LK[i % LK.length], is_me: nm === 'Ty' }));
    // časy letu soupeřů (s): Matěj 2 s je před hranicí P0 (postavu nemá), Bára + Viktorie + Petr jsou u sebe (jedna postava +2)
    const WT = [['Klára', 31], ['Jan Maximilián Dlouhý', 24.5], ['Bára Nováková', 19.3], ['Viktorie', 19.15], ['Petr', 19], ['Ty', 15], ['Ondra', 11], ['Eliška', 7.5], ['Matěj', 2]];
    const INFO = (mam, je) => ({ rm_mety: { p: [[37200, 300], [120000, 1000], [330000, 3000]], mam, den: { s: 20, d: 200, je } } });
    const mkPre = (page) => async (W, wbp, info, lo) => {
      await page.evaluate(([W, wb, info, lo]) => { const T = __t; T.k21do.set({ S: { v: 3, w: '2026-12-21', wb, wk: 1, n: 1, days: ['2026-12-21'], d: '2026-12-23', db: wb } }); T.k7day('2026-12-23'); T.set('nFl', 30); T.sec(7); T.bank(5000); __fx.setLowFx(!!lo); T.k84do.rows(null); T.lbBoard(W ? { week: W, day: W, all: W } : null); T.n8().info = info || null; T.menu(); T.k21do.pre(); }, [W, wbp ? rmSc(wbp) : 0, info, lo]);
      await page.waitForTimeout(350);
    };
    // rozložení: hlavní bloky uvnitř plochy, žádné dva se nepřekrývají ani nedotýkají (mezera aspoň 3,5 jednotky plochy 1280×720), text nepřetéká
    const BOX = ([sel, clipSel, skip]) => { const st = document.querySelector('#ov .ak-st'), S = st.getBoundingClientRect(), R = (e) => e.getBoundingClientRect(), k = Math.max(S.width, S.height) / 1280;
      const els = sel.map((s) => [s, st.querySelector(s)]).filter((q) => q[1] && q[1].offsetParent !== null && !q[1].hidden), out = [], over = [], clip = [];
      for (const [s, e] of els) { const r = R(e); if (r.left < S.left - 1 || r.top < S.top - 1 || r.right > S.right + 1 || r.bottom > S.bottom + 1) out.push(s); }
      for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { const a = R(els[i][1]), b = R(els[j][1]), g = Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom) / k, nm = els[i][0] + ' × ' + els[j][0]; if (g < 3.5 && skip.indexOf(nm) < 0) over.push(nm + ' ' + Math.round(g * 10) / 10); }
      for (const e of st.querySelectorAll(clipSel)) { if (!e.offsetParent) continue; const p = e.closest('.k85m, .k85ru>div, .k85ti, .k85ic, .k21r, .k79p') || e.parentNode, r = R(e), q = R(p); if (e.scrollWidth > e.clientWidth + 2 || (!e.closest('.k85ti') && (r.right > q.right + 1.5 || r.left < q.left - 1.5))) clip.push((e.className || e.tagName) + ':' + e.textContent.slice(0, 14)); }
      return { n: els.length, out, over, clip }; };
    const SELP = ['.ak-top', '.ak-tr', '.k21rb', '.k21pl', '.k85w', '.k85ru', '.k85ic', '.k21pr', '.k85mh', '.k85m', '#go', '.k21sl', '.k84d'], CLP = '.k85m .r b, .k85m .r em, .k85m .f span, .k85ru span, .k85ti b, .k85lp, .k21pr .k21r span, .k21pr .k21r b';
    const SKP = ['.k21rb × .k85w', '#go × .k84d']; // stuha leží šikmo (obdélník přesahuje, kresba ne); štítek prvního letu dne vyjíždí zpoza tlačítka
    const SELE = ['.p3h', '.p3nr', '.k85m', '.k79', '.k79p', '.p3got', '#p3M', '#go', '.p3sq', '#shopO'], CLE = '.k85m h4, .k85m .r b, .k85m .r em, .k85m .f span, .k79p strong, .k79p h4, .k79n';
    const PRE = () => { const st = document.querySelector('#ov .ak-st'), S = st.getBoundingClientRect(), R = (e) => e.getBoundingClientRect(), k = Math.max(S.width, S.height) / 1280, cs = (e) => getComputedStyle(e), tx = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : null);
      const d = st.querySelector('.k84d'), go = R(st.querySelector('#go')), m = st.querySelector('.k85m'), mo = st.querySelector('.k21mo'), rb = st.querySelector('.k21rb');
      let fmin = 99; st.querySelectorAll('.k85m *, .k85mh, .k84d, .k84d *, .k85ru *, .k85ti b, .k85lp').forEach((e) => { if ([...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) fmin = Math.min(fmin, parseFloat(cs(e).fontSize) * k); });
      const bar = m && m.querySelector('.bar>u');
      return { rows: m ? [...m.querySelectorAll('.r')].map((e) => e.className.replace('r ', '') + ':' + tx(e) + (e.querySelector('em .ak-ic[viewBox]') && !/\+/.test(e.textContent) ? ' ✓' : '')) : [], ft: m ? tx(m.querySelector('.f span')) : null, bar: bar ? parseFloat(bar.style.width) : null, ticks: m ? [...m.querySelectorAll('.bar>s')].map((s) => s.style.left).join() : null, mh: tx(st.querySelector('.k85mh')), mTop: m ? Math.round((R(m).top - R(st.querySelector('.k21pr')).bottom) / k) : null,
        day: d ? tx(d) : null, dayVis: d ? (go.left - R(d).left) / k : 0, dayTxt: d ? R(d.querySelector('.ak-ic')).right <= go.left + 1 : null,
        hero: !!st.querySelector('.k21hero, #ech, .ak-hero'), moon: mo && rb ? [Math.round((R(mo).left + R(mo).width / 2 - S.left) / k), Math.round(R(mo).width / k), R(mo).top < R(rb).bottom && R(mo).bottom > R(rb).top] : null,
        tiles: [...st.querySelectorAll('.k85ti')].map((e) => tx(e.querySelector('b')) + (e.querySelector('u') ? '*' + tx(e.querySelector('u')) : '') + (e.querySelector('svg') ? '' : '!')), tileX: [...st.querySelectorAll('.k85ti')].map((e) => Math.round(R(e).left)), loop: tx(st.querySelector('.k85lp')), path: st.querySelectorAll('.k85w>svg path').length,
        ru: [...st.querySelectorAll('.k85ru>div span')].map(tx), ruY: [...st.querySelectorAll('.k85ru>div')].map((e) => Math.round(R(e).top)), ic: [...st.querySelectorAll('.k85ic>i')].map((e) => (e.classList.contains('no') ? 'x' : 'v') + ':' + e.getAttribute('aria-label')), icY: [...st.querySelectorAll('.k85ic>i')].map((e) => Math.round(R(e).top)),
        nt: !!st.querySelector('.k21nt, .k21rt, .k21ru, .k84m'), slot: st.querySelectorAll('.k21sl .ak-sl1').length, emoji: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(st.textContent.replace('∞', '')), fmin: Math.round(fmin * 10) / 10 }; };
    for (const [n, vp, touch] of [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1]]) {
      const { browser, page, errs } = await open(vp, { name: 'Ty', ls: Object.assign({ 'xm-santa-k21': null }, LS0), touch });
      const ev = (f, a) => page.evaluate(f, a);
      const pre = mkPre(page);
      const go = () => ev(() => { window.__frz = true; window.__god = true; __t.set('norev', 1); document.getElementById('go').click(); });
      // let po snímcích do času T (s); vrací, co se cestou stalo: polohu postavy v okamžiku předletění, největší šířku ukazatele, hlášky pod pruhem…
      const flyTo = (T) => ev((T) => { const t = __t, o = { cross: [], hudMax: 0, hudMinX: 999, cds: [], vis: 0, tiles: {}, fig: {}, sprMax: 0 }; let ti = t.k84().ti, n = 0;
        while (t.k21().pos < T - 1e-6 && n++ < 30000) { const k0 = t.k84(), T0 = t.k21().pos; t.step(1 / 60); if (n % 6 === 0) t.draw(); const k = t.k84();
          if (k.ti > ti) { t.draw(); const q = k0.T[ti], g = k.G.find((s) => Math.abs(s.p - q.p) < 1e-9); o.cross.push({ nm: q.nm, me: q.me, T: t.k21().pos, p: q.p, x: q.me ? (k.me || {}).x : g ? g.x : null, v: t.k21().v, PX: k.PX }); ti = k.ti; }
          if (k.hud) { o.hudMax = Math.max(o.hudMax, k.hud.x + k.hud.w); o.hudMinX = Math.min(o.hudMinX, k.hud.x); o.tiles[k.hud.nm + '|' + k.hud.sub] = 1; if (n % 30 === 0 && k.T[k.ti] && k.hud.cd) o.cds.push([+k.hud.cd, Math.ceil(k.T[k.ti].p - T0 - 1e-6), Math.ceil(k.T[k.ti].p - t.k21().pos - 1e-6)]); }
          for (const g of k.G.concat(k.me ? [Object.assign({ nm: 'TY' }, k.me)] : [])) if (g.P != null && g.y != null && g.x > 0 && g.x < 900) o.fig[g.nm] = { P: g.P, lk: g.lk, dy: Math.round((g.y - k.gy) * 10) / 10, top: Math.round(g.y - g.top), w: g.w, z: g.z };
          for (const q of k.ts) if (/za tebou|rekord týdne/i.test(q || '')) o.toast = q;
          o.vis = Math.max(o.vis, k.vis); o.sprMax = Math.max(o.sprMax, k.spr); }
        t.draw(); return o; }, T);
      // 1) postavy: počet, poloha podle skóre, seskupení, skin a póza
      const W = tab(WT);
      await pre(W, 15, INFO([], false));
      await go();
      const k0 = await ev(() => { const k = __t.k84(), d = __t.k84do; return { k, chk: k.T.map((q) => [Math.abs(d.P(q.sc) - q.p) < 1e-9, __t.k21do.scP(q.p) - q.sc]), D: [0, 10, 40, 100, 300].map((T) => { let s = 0; for (let i = 0; i < T * 200; i++) s += __t.k21do.v((i + 0.5) / 200) / 200; return [Math.round(s), Math.round(d.D(T))]; }), g: { o: __t.g().obs.length, b: __t.g().balls.length, p: __t.g().prs.length },
        pz: k.G.map((g) => { const p = __t.k85do.pose(g.nm); return p.pz === g.z.pz && p.fl === g.z.fl && p.bin === g.z.bin && p.pz >= 0 && p.pz < 5; }), poz: __t.k85do.poz, lk: ['{"c":"santaG"}', '{"c":"santa","cv":"purple"}', '{"c":"capy"}', '{"c":"lyzar"}', '', 'x', null, '{"c":"nic"}'].map((l) => { const L = __t.k85do.look(l); return L.char + '/' + L.cv; }) }; });
      ok(`I1 ${n}: cíle = 8 soupeřů + vlastní rekord, seřazené podle skóre; čas z obráceného vzorce skóre`, k0.k.on && k0.k.T.length === 9 && k0.k.T.every((q, i, A) => !i || A[i - 1].sc <= q.sc) && k0.k.T.filter((q) => q.me).length === 1 && k0.chk.every((c) => c[0] && Math.abs(c[1]) <= 1), [k0.k.T, k0.chk]);
      ok(`I2 ${n}: dráha rmD = integrál rychlosti rmV (0, 10, 40, 100, 300 s)`, k0.D.every((q) => Math.abs(q[0] - q[1]) <= 2), k0.D);
      ok(`I3 ${n}: postavy: Matěj (2 s) žádnou, tři u sebe jedna s „+2“, vlastní rekord zvlášť („TY“)`, k0.k.G.map((g) => g.nm + '+' + g.n).join() === 'Eliška+0,Ondra+0,Petr+2,Jan Maximilián Dlouhý+0,Klára+0' && !!k0.k.me && Math.abs(k0.k.me.p - 15) < 0.01, k0.k.G);
      ok(`I3b ${n}: skin z dat tabulky (look), neznámý, chybějící a rozbitý = výchozí Santa; barvy Santy; pět póz, póza, zrcadlení a městský podklad pevně z přezdívky`, k0.k.G.map((g) => g.z.char).join() === 'peng,snow,santa,robot,peng' && k0.pz.every(Boolean) && k0.poz.length === 5 && !/čepice/.test(k0.poz[4]) && k0.lk.join() === 'santa/green,santa/purple,capy/,santa/red,santa/red,santa/red,santa/red,santa/red', [k0.k.G.map((g) => g.z), k0.lk, k0.poz]);
      ok(`I4 ${n}: postavy nejsou překážky, koule ani dárky (seznamy trati beze změny)`, k0.g.o === 0 && k0.g.b === 0 && k0.g.p === 0, k0.g);
      const f1 = await flyTo(32.5);
      const tol = (c) => Math.abs(c.x - c.PX) <= c.v / 60 + 3;
      ok(`I5 ${n}: postava leží tam, kde hráč soupeře předletí (v okamžiku předletění je u Santy; 5 postav + vlastní rekord)`, f1.cross.length === 9 && f1.cross.filter((c) => c.x != null).length === 6 && f1.cross.filter((c) => c.x != null).every(tol) && f1.cross.every((c) => c.T - c.p >= -1e-6 && c.T - c.p < 0.05), f1.cross);
      const k1 = await ev(() => __t.k84());
      ok(`I6 ${n}: postavy se neslévají: rozestup aspoň 250 px, jmenovka nejvýš 250 px, jméno na jmenovce aspoň 12 px obrazovky`, k1.G.every((g, i, A) => (!i || g.d - A[i - 1].d >= 250) && g.w > 40 && g.w <= 250) && 18 * k1.K >= 12, [k1.G.map((g) => [Math.round(g.d), g.w]), 18 * k1.K]);
      const fg = f1.fig;
      ok(`I6b ${n}: les: podklad závěj (krajina 0, vzhled kola 0), postava sedí na čáře země (do 6 px), jmenovka nad ní; vlastní rekord má svou; Klára (31 s) už leží ve městě`, ['Eliška', 'Ondra', 'Petr', 'Jan Maximilián Dlouhý', 'TY'].every((q) => fg[q] && fg[q].P === 0 && Math.abs(fg[q].dy + 2) <= 6 && fg[q].top > 80 && fg[q].top < 190) && fg.Eliška.lk === 0 && fg.Klára.P === 1, fg);
      ok(`I7 ${n}: ukazatel v liště: vpravo od pruhu kola (x ≥ 612), vlevo od pauzy (≤ 893), odpočet = sekundy do dorovnání`, f1.hudMinX >= 612 && f1.hudMax <= 893 && f1.cds.length > 20 && f1.cds.every((c) => c[0] === c[1] || c[0] === c[2]), [f1.hudMinX, f1.hudMax, f1.cds.slice(0, 6)]);
      const lg = k1.log.map((q) => q.k + ':' + q.nm + (q.txt ? '!' : ''));
      ok(`I8 ${n}: předletění bez hlášky: záznam jen pro ukazatel (9 předletěných v pořadí), žádný text pod pruhem`, lg.join('|') === 'past:Matěj|past:Eliška|past:Ondra|rec:TY|past:Petr|past:Viktorie|past:Bára Nováková|past:Jan Maximilián Dlouhý|past:Klára' && !f1.toast, [lg, f1.toast]);
      ok(`I9 ${n}: ukazatel přeskakuje na dalšího; vlastní rekord „Tvůj rekord“, po překonání chvíli „Nový rekord týdne · 6. místo“, na konci „Jsi první · Nový rekord týdne“`, ['Eliška|8. místo', 'Ondra|7. místo', 'Tvůj rekord|6. místo', 'Nový rekord týdne|6. místo', 'Petr|5. místo', 'Klára|1. místo'].every((q) => f1.tiles[q]) && k1.hud && k1.hud.nm === 'Jsi první' && k1.hud.sub === 'Nový rekord týdne' && !k1.hud.cd && k1.ti === 9, [Object.keys(f1.tiles), k1.hud]);
      // výkon: kreslení postav v průměru za snímek (600 snímků, postavy na obrazovce); pláten v zásobě jen pár
      const pf = await ev(() => { const t = __t; t.menu(); t.k21do.pre(); window.__frz = true; window.__god = true; document.getElementById('go').click(); t.k84do.pf(1); let on = 0; const mk0 = t.k84().mk, t0 = performance.now(); for (let i = 0; i < 600; i++) { t.step(1 / 60); t.draw(); on += t.k84().vis ? 1 : 0; } const all = (performance.now() - t0) / 600, p = t.k84().pf, k = t.k84(); t.k84do.pf(0); return { ms: p.ms / p.n, n: p.n, on, all, mk: k.mk - mk0, spr: k.spr, CN: k.CN }; });
      ok(`I10 ${n}: výkon: kreslení postav v průměru pod 0,3 ms na snímek (2 % z 16,7 ms; bez grafické karty); předkreslené obrázky se nevyrábějí znovu (nejvýš 2 na postavu) a zásoba nepřeroste`, pf.n === 600 && pf.on > 100 && pf.ms < 0.3 && pf.mk <= 6 && pf.spr <= pf.CN && f1.sprMax <= pf.CN, pf);
      // žádná kolize: bez nesmrtelnosti po zemi skrz dvě postavy a vlastní rekord (překážky a koule se průběžně odklízejí, ať rozhodují jen postavy)
      await pre(tab([['Klára', 6.3], ['Ty', 5.6], ['Ondra', 5]]), 5.6, null);
      const col = await ev(() => { window.__frz = true; window.__god = false; __t.set('norev', 1); document.getElementById('go').click(); const t = __t; let n = 0, yMax = 0, near = 0;
        while (t.g().st === 'play' && t.k21().pos < 7.5 && n++ < 2000) { const G = t.g(); G.obs.length = 0; G.balls.length = 0; t.hold(false); t.step(1 / 60); if (n % 10 === 0) t.draw(); yMax = Math.max(yMax, t.g().y); const k = t.k84(); for (const g of k.G.concat(k.me ? [k.me] : [])) if (Math.abs(g.x - k.PX) < 30) near++; }
        const k = t.k84(); window.__god = true; return { st: t.g().st, pos: t.k21().pos, yMax, ti: k.ti, near, signs: k.G.length + (k.me ? 1 : 0), up: k.me.up }; });
      ok(`I4b ${n}: žádná kolize: Santa bez nesmrtelnosti proletí po zemi skrz 2 postavy a vlastní rekord a letí dál; jmenovka „TY“ těsně u soupeře je o patro výš`, col.st === 'play' && col.pos >= 7.5 && col.ti === 3 && col.signs === 3 && col.near >= 9 && col.yMax > 440 && col.up === 1, col);
      await ev(() => { window.__frz = false; __t.menu(); });
      // podklad podle krajiny: město (kupa sněhu i kontejner podle přezdívky), mraky (obláček, výš nad zemí), pól (díra v ledu)
      await pre(tab([['Zuzka', 49.05, 'cert'], ['Viktorie', 49.95, 'robot'], ['Bára', 79.2, 'elf'], ['Jakub', 103.7, 'ghost'], ['Ty', 104.5]]), 104.5, null);
      await go();
      const f3 = (await flyTo(106)).fig;
      ok(`I6c ${n}: podklad podle krajiny: město kupa sněhu (Zuzka) i kontejner (Viktorie), mraky obláček o 8 px nad zemí, pól díra v ledu na čáře země; kontejner je vyšší`, f3.Zuzka && f3.Viktorie && f3.Bára && f3.Jakub && f3.TY && f3.Zuzka.P === 1 && f3.Zuzka.z.bin === 0 && f3.Viktorie.P === 1 && f3.Viktorie.z.bin === 1 && f3.Viktorie.top > f3.Zuzka.top + 15 && f3.Bára.P === 2 && f3.Bára.dy === -12 && f3.Jakub.P === 3 && Math.abs(f3.Jakub.dy) <= 6 && f3.TY.P === 3, f3);
      await ev(() => { window.__frz = false; __t.menu(); });
      // vzhled kola: kolo 3 (Svítání) a kolo 4 (Bouře) mají vlastní barvy podkladu (jiný předkreslený obrázek)
      await pre(tab([['Honza', 261.9, 'capy'], ['Lucka', 399.0, 'pern'], ['Ty', 399.6]]), 399.6, null);
      await go();
      const f4 = (await flyTo(400.5)).fig;
      ok(`I6d ${n}: barvy podle vzhledu kola: postava v kole 3 má vzhled 3, v kole 4 vzhled 4`, f4.Honza && f4.Lucka && f4.Honza.lk === 3 && f4.Honza.P === 0 && f4.Lucka.lk === 4 && f4.Lucka.P === 1, f4);
      await ev(() => { window.__frz = false; __t.menu(); });
      // 2) jsem první, rekord přede mnou; a méně efektů
      await pre(tab([['Ty', 12], ['Klára', 9], ['Ondra', 6]]), 12, null, 1);
      await go();
      const f2 = await flyTo(10);
      const k2 = await ev(() => __t.k84());
      ok(`I11 ${n}: jsem první: „Jsi první · tvůj rekord“ s odpočtem; při „méně efektů“ se postavy kreslí taky (úsporná podoba)`, k2.hud && k2.hud.nm === 'Jsi první' && k2.hud.sub === 'tvůj rekord' && k2.hud.cd === '2' && f2.vis >= 1 && f2.cross.length === 2, [k2.hud, f2.vis]);
      await ev(() => __fx.setLowFx(false));
      // 3) bez serveru, prázdná tabulka, klasika: nic
      const offs = [];
      for (const W0 of [null, []]) { await pre(W0, 15, null); await go(); const f = await flyTo(4); const k = await ev(() => __t.k84()); offs.push([k.on, k.hud, f.vis, k.G.length, k.log.length]); }
      await ev(() => { const T = __t; T.menu(); T.k84do.rows([{ pos: 1, display_name: 'Klára', score: 5000 }]); window.__frz = true; T.start(); for (let i = 0; i < 120; i++) { T.step(1 / 60); T.draw(); } });
      const kc = await ev(() => __t.k84());
      ok(`I12 ${n}: bez připojení, s prázdnou tabulkou a v klasickém letu se nekreslí nic`, offs.every((q) => q[0] === false && q[1] == null && q[2] === 0 && q[3] === 0 && q[4] === 0) && kc.on === false && !kc.hud, [offs, kc.on, kc.hud]);
      await ev(() => { window.__frz = false; __t.menu(); });
      // 4) před startem: cesta krajin, pravidla, ikony, karta met a první let dne
      await pre(W, 131, INFO([1], false));
      const p1 = await ev(PRE), b1 = await ev(BOX, [SELP, CLP, SKP]);
      ok(`I13 ${n}: před startem karta „Mety týdne“ pod odměnami: Bronz splněný s fajfkou, Stříbro zvýrazněné, Zlato; „do Stříbra chybí 19 s“, pruh 44 % se značkami Bronzu a Stříbra`, p1.mh === 'Mety týdne' && p1.rows.length === 3 && p1.rows[0] === 'ok:Bronz ✓' && /^nx:Stříbro ?\+1\s000$/.test(p1.rows[1]) && /^of:Zlato ?\+3\s000$/.test(p1.rows[2]) && /^do Stříbra chybí 19\ss$/.test(p1.ft) && p1.bar === 44 && p1.ticks === '20%,50%' && p1.mTop >= 20, p1);
      ok(`I14 ${n}: štítek „První let dne +200“ vedle tlačítka Letět, celý text vidět`, /^První let dne \+200$/.test((p1.day || '').trim()) && p1.dayVis > 150 && p1.dayTxt === true, [p1.day, p1.dayVis, p1.dayTxt]);
      ok(`I14b ${n}: rozložení „cesta“: bez Santy, rudý měsíc uprostřed za nápisem, čtyři obrázkové dlaždice v řadě (START na Lese), smyčka s „dokola“, tři pravidla v jednom řádku, sedm ikon (3 neplatí, 4 platí) v jednom řádku, slot Gadget`, !p1.hero && p1.moon && Math.abs(p1.moon[0] - 640) <= 2 && p1.moon[1] >= 130 && p1.moon[2] && p1.tiles.join() === 'Les*Start,Město,Mraky,Pól' && p1.tileX.every((x, i, A) => !i || x > A[i - 1]) && p1.loop === 'dokola' && p1.path === 6 && p1.ru.length === 3 && new Set(p1.ruY).size === 1 && p1.ic.join('|') === 'x:Tady neplatí: vylepšení|x:Tady neplatí: Náskok|x:Tady neplatí: Štít|v:Platí: postava|v:Platí: pohon|v:Platí: stopa|v:Platí: gadget' && new Set(p1.icY).size === 1 && !p1.nt && p1.slot === 1, p1);
      ok(`I15 ${n}: před startem se vše vejde: ${b1.n} bloků uvnitř plochy, nic se nepřekrývá ani nedotýká, text nepřetéká, písmo aspoň ${touch ? 8.5 : 15} px, žádné emoji`, b1.n === 13 && !b1.out.length && !b1.over.length && !b1.clip.length && p1.fmin >= (touch ? 8.5 : 15) && !p1.emoji, [b1, p1.fmin]);
      await pre(W, 310, INFO([1, 2, 3], true));
      const p2 = await ev(PRE), b2 = await ev(BOX, [SELP, CLP, SKP]);
      ok(`I16 ${n}: vše splněno a první let dne vybrán: tři fajfky, „Všechny mety splněny“, plný pruh, štítek není`, p2.rows.join() === 'ok:Bronz ✓,ok:Stříbro ✓,ok:Zlato ✓' && p2.ft === 'Všechny mety splněny' && p2.bar === 100 && p2.day === null && !b2.out.length && !b2.over.length && !b2.clip.length, [p2, b2]);
      await pre(W, 131, { meritko: 'rm', rm_v: 3 });
      const p3 = await ev(PRE), b3 = await ev(BOX, [SELP, CLP, SKP]);
      ok(`I17 ${n}: server bez met (starší SQL): karta met ani štítek nejsou, rozložení drží (cesta, pravidla a ikony na stejném místě)`, !p3.rows.length && p3.mh === null && p3.day === null && p3.tiles.length === 4 && p3.tileX.join() === p1.tileX.join() && p3.ruY.join() === p1.ruY.join() && p3.icY.join() === p1.icY.join() && b3.n === 10 && !b3.out.length && !b3.over.length && !b3.clip.length, [p3, b3]);
      // 5) po letu: karta met vlevo (nová meta zvýrazněná), karta prvního letu dne, součet dárků, odstup ve vteřinách
      await pre(W, 15, INFO([1], false));
      await go();
      await flyTo(22);
      const sc = await ev((d) => { window.__god = false; __t.lb(d); __t.n8die(); window.__frz = false; return __t.k21().res.sc; }, { rank: 3, rank_old: 6, new_best: true, total: 9, passed: [], passed_n: 3, meta: [{ m: 2, d: 1000 }], den: 200 });
      await ev((W2) => __t.lbBoard({ week: W2, all: W2 }), tab(WT.map((q) => (q[0] === 'Ty' ? ['Ty', 22] : q))).map((r) => (r.is_me ? Object.assign(r, { score: sc }) : r)));
      await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 }).catch(() => {});
      // oslavné karty jdou po dvou za sebou (první může být splněná mise): sbírá se 10 s, co se ukázalo, a jestli něco zakryly
      await ev(() => { const seen = (window.__c84 = { t: [], cls: [], over: false }), st = document.querySelector('#ov .ak-st'), R = (e) => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 6 && a.right > b.left + 6 && a.top < b.bottom - 6 && a.bottom > b.top + 6; // 6 px: karta při naskočení na okamžik přeroste (akPop)
        const iv = setInterval(() => { if (!st.isConnected) return clearInterval(iv); const S = R(st); for (const c of st.querySelectorAll('.p3cel .p3c:not(.out)')) { const x = c.textContent.replace(/\s+/g, ' '); if (seen.t.indexOf(x) < 0) { seen.t.push(x); seen.cls.push(c.className); }
          for (const q of ['#go', '.k79', '.k79p', '.k85m']) { const e = st.querySelector(q); if (e && hit(R(c), R(e))) seen.over = q; } if (R(c).right > S.right + 1 || R(c).left < S.left - 1) seen.over = 'mimo plochu'; } }, 120); });
      await page.waitForFunction(() => window.__c84.t.some((x) => /První let dne/.test(x)), null, { timeout: 12000 }).catch(() => {});
      await page.waitForTimeout(900);
      const END = () => { const st = document.querySelector('#ov .ak-st'), S = st.getBoundingClientRect(), R = (e) => e.getBoundingClientRect(), k = Math.max(S.width, S.height) / 1280, tx = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : null), m = st.querySelector('.k85m'), nr = st.querySelector('.p3nr'), yr = st.querySelector('.p3h .yrt'), cnt = st.querySelector('#cnt'), card = st.querySelector('.k79p'), sum = st.querySelector('.p3sum');
        return { rows: m ? [...m.querySelectorAll('.r')].map((e) => e.className.replace('r ', '') + ':' + tx(e)) : null, po: !!m && m.classList.contains('po'), mh: m ? tx(m.querySelector('h4')) : null, ft: m ? tx(m.querySelector('.f span')) : null, mx: m ? [Math.round((R(m).left - S.left) / k), Math.round((R(st.querySelector('.k79')).left - R(m).right) / k)] : null, nwBg: m && m.querySelector('.r.nw') ? getComputedStyle(m.querySelector('.r.nw')).backgroundColor : null,
          nr: nr ? [tx(nr), Math.round((R(yr || cnt).left - R(nr).right) / k), Math.abs(R(nr).top + R(nr).height / 2 - R(cnt).top - R(cnt).height / 2) / k < 24] : null, rm: !!st.querySelector('.p3nr.rm'), c84: st.querySelectorAll('.p3cel .k84c').length,
          cards: (window.__c84 ? window.__c84.t : []).filter((x) => !/Mise|Úroveň|medaile|Odemčeno/.test(x)), cls: (window.__c84 ? window.__c84.cls : []).filter((c) => /k84c/.test(c)), cOver: window.__c84 ? window.__c84.over : false, sum: sum.textContent.replace(/\s/g, ''), res: __t.k84().res, endB: __t.k84().endB, info: (__t.n8().info || {}).rm_mety, card: card ? tx(card) : '', small: card && card.querySelector('small') && getComputedStyle(card.querySelector('small')).display !== 'none' ? Math.round(parseFloat(getComputedStyle(card.querySelector('small')).fontSize) * k * 10) / 10 : 0, off: !!st.querySelector('#k79L .k21off') }; };
      const e1 = await ev(END), be1 = await ev(BOX, [SELE, CLE, []]);
      const earn = +e1.sum.replace(/\D/g, '');
      ok(`I18 ${n}: po letu karta „Mety týdne“ vlevo od tabulky: Bronz s fajfkou, Stříbro právě získané (fialově zvýrazněné, +1 000), Zlato další, „do Zlata chybí 278 s“; zvláštní oslavná karta mety není, „První let dne +200“ ano`, e1.po && e1.mh === 'Mety týdne' && e1.rows.length === 3 && e1.rows[0] === 'ok:Bronz' && /^nw:Stříbro ?\+1\s000$/.test(e1.rows[1]) && /^nx:Zlato ?\+3\s000$/.test(e1.rows[2]) && e1.nwBg === 'rgb(122, 60, 240)' && /^do Zlata chybí 278\ss$/.test(e1.ft) && e1.mx[0] >= 30 && e1.mx[1] >= 8 && e1.cards.length === 1 && /^První let dne ?\+200$/.test(e1.cards[0]) && e1.cls.length === 1 && JSON.stringify(e1.res) === '{"meta":[2],"den":200}', e1);
      ok(`I18b ${n}: štítek „Nový rekord“ stojí vlevo před skóre (ve stejné výšce), štítek „Rudý měsíc“ není`, e1.nr && /^Nový rekord$/i.test(e1.nr[0]) && e1.nr[1] >= 15 && e1.nr[2] && !e1.rm, e1.nr);
      ok(`I19 ${n}: součet dárků po letu obsahuje i mety (aspoň 1 200) a stav met je hned srovnaný (Stříbro mám, první let dne vybrán)`, e1.endB === 1200 && earn >= 1200 && e1.info.mam.join() === '1,2' && e1.info.den.je === true, [e1.sum, e1.info]);
      ok(`I20 ${n}: odstup i ve vteřinách: „do 2. místa chybělo 3 s“, body menším písmem (na telefonu se kvůli místu neukazují); po letu se nic nepřekrývá ani nedotýká (${be1.n} bloků), karty nic nezakrývají`, /do 2\. místa chybělo 3\ss ?[\d\s]+ bodů/.test(e1.card) && (touch ? e1.small === 0 : e1.small >= 17) && be1.n >= 9 && !be1.out.length && !be1.over.length && !be1.clip.length && !e1.cOver, [e1.card, be1, e1.cOver]);
      await ev(() => { __t.end(true); });
      await page.waitForTimeout(500);
      const e2 = await ev(() => ({ cards: document.querySelectorAll('.p3cel .p3c').length, sum: +document.querySelector('.p3sum').textContent.replace(/\D/g, ''), nw: document.querySelectorAll('.k85m.po .r.nw').length, ok: document.querySelectorAll('.k85m.po .r.ok').length }));
      ok(`I21 ${n}: návrat na obrazovku po letu: karty se neopakují, součet zůstává, karta met je tam dál`, e2.cards === 0 && e2.sum === earn && e2.nw === 1 && e2.ok === 1, e2);
      await ev(() => { __t.menu(); __t.k21do.pre(); });
      await page.waitForTimeout(300);
      const p4 = await ev(PRE);
      ok(`I22 ${n}: další start: Stříbro splněno, Zlato další („do Zlata chybí“), štítek prvního letu dne zmizel`, /^ok:Stříbro ✓$/.test(p4.rows[1]) && /^nx:Zlato/.test(p4.rows[2]) && /^do Zlata chybí \d+\ss$/.test(p4.ft) && p4.day === null, p4);
      // odpověď letu bez met (starší server) a let bez odměny: žádné karty, žádná chyba
      await pre(W, 15, INFO([1], true));
      await go();
      await flyTo(8);
      await ev((d) => { window.__god = false; __t.lb(d); __t.n8die(); window.__frz = false; }, { rank: 6, rank_old: 6, new_best: false, total: 9, passed: [], passed_n: 0 });
      await page.waitForFunction(() => __t.econ().screen === 'end' && document.querySelector('.k79p'), null, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(700);
      const e3 = await ev(END), e3w = await ev(() => !!__t.k84().W);
      ok(`I23 ${n}: let bez rekordu a bez odměny: žádný štítek u skóre, žádná oslavná karta; v kartě met nic nového (Bronz s fajfkou, „do Stříbra chybí“); odstup „chybí“ (ne „chybělo“); tabulka uložená pro další pokus`, (e3.nr === null && e3.c84 === 0 && e3.res === null && e3.endB === 0 && e3.rows.join('|').replace(/\s/g, '') === 'ok:Bronz|nx:Stříbro+1000|of:Zlato+3000' && /^do Stříbra chybí \d+\ss$/.test(e3.ft) && /do 5\. místa chybí \d+\ss/.test(e3.card) && e3w), e3);
      allErrs.push(...errs.map((x) => 'K84 ' + n + ': ' + x));
      await browser.close();
    }
    // 6) rozložení před startem a po letu ve všech čtyřech velikostech (včetně 667×375 a 390×844 otočeně): nic se nepřekrývá ani nedotýká
    for (const [n, vp, touch] of [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1], ['se', { width: 667, height: 375 }, 1], ['ot', { width: 390, height: 844 }, 1]]) {
      const { browser, page, errs } = await open(vp, { name: 'Ty', ls: Object.assign({ 'xm-santa-k21': null }, LS0), touch });
      const ev = (f, a) => page.evaluate(f, a), pre = mkPre(page), W = tab(WT), bad2 = (b) => b.out.length || b.over.length || b.clip.length;
      const R = {};
      await pre(W, 131, INFO([1], false)); R.pred = await ev(BOX, [SELP, CLP, SKP]);
      await pre(tab(WT.filter((q) => q[0] !== 'Ty')), 0, INFO([], false)); R.nic = await ev(BOX, [SELP, CLP, SKP]);
      await pre(W, 131, { meritko: 'rm', rm_v: 3 }); R.stary = await ev(BOX, [SELP, CLP, SKP]);
      await pre(null, 131, null); R.off = await ev(BOX, [SELP, CLP, SKP]);
      const offM = await ev(() => !!document.querySelector('.k85m, .k84d'));
      ok(`I24 ${n}: před startem (mety rozpracované / bez rekordu / starší server / bez připojení) se nic nepřekrývá ani nedotýká a nic nepřetéká; bez připojení karta met ani štítek nejsou`, R.pred.n === 13 && R.nic.n === 13 && R.stary.n === 10 && R.off.n === 10 && !offM && !bad2(R.pred) && !bad2(R.nic) && !bad2(R.stary) && !bad2(R.off), R);
      // po letu: nový rekord + všechny tři mety naráz + první let dne (nejširší stav), a bez připojení
      const end = async (Wk, wbp, info, T, d) => { await pre(Wk, wbp, info); await ev(([T]) => { window.__frz = true; window.__god = true; __t.set('norev', 1); document.getElementById('go').click(); const t = __t; let n = 0; while (t.k21().pos < T - 1e-6 && n++ < 30000) t.step(1 / 60); }, [T]);
        const sc = await ev((d) => { window.__god = false; if (d) __t.lb(d); __t.n8die(); window.__frz = false; return __t.k21().res.sc; }, d);
        if (Wk) await ev((W2) => __t.lbBoard({ week: W2, all: W2 }), Wk.map((r) => (r.is_me ? Object.assign({}, r, { score: sc }) : r)).sort((a, b) => b.score - a.score).map((r, i) => Object.assign({}, r, { pos: i + 1 })));
        await page.waitForFunction(() => __t.econ().screen === 'end' && document.querySelector('#k79L .k21r, #k79L .k21off'), null, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(1500); };
      await end(W, 15, INFO([], false), 301, { rank: 1, rank_old: 6, new_best: true, total: 9, passed: [], passed_n: 5, meta: [{ m: 1, d: 300 }, { m: 2, d: 1000 }, { m: 3, d: 3000 }], den: 200 });
      const ea = await ev(BOX, [SELE, CLE, []]), ra = await ev(() => ({ nw: document.querySelectorAll('.k85m.po .r.nw').length, ft: (document.querySelector('.k85m .f span') || {}).textContent, nr: !!document.querySelector('.p3h .p3nr'), kolo: (document.querySelector('.p3h .yrt') || {}).textContent }));
      await ev(() => __t.menu());
      await end(null, 15, null, 9, null);
      const eo = await ev(BOX, [SELE, CLE, []]), ro = await ev(() => ({ m: !!document.querySelector('.k85m'), off: !!document.querySelector('#k79L .k21off'), nr: !!document.querySelector('.p3nr') }));
      ok(`I25 ${n}: po letu (rekord, kolo 3, tři nové mety, první let dne) se nic nepřekrývá ani nedotýká; bez připojení ukazatel „Bez připojení“ a karta met není`, ea.n >= 9 && !bad2(ea) && ra.nw === 3 && ra.ft === 'Všechny mety splněny' && ra.nr && ra.kolo === 'Kolo 3' && !bad2(eo) && !ro.m && ro.off && !ro.nr, [ea, ra, eo, ro]);
      allErrs.push(...errs.map((x) => 'K85 ' + n + ': ' + x));
      await browser.close();
    }
  }
  ok('D1 bez chyb na stránce', !allErrs.length, allErrs.slice(0, 5));
  console.log(L.join('\n'));
  console.log(bad ? `SELHALO ${bad} z ${L.length}` : `vše OK (${L.length})`);
  process.exit(bad ? 1 : 0);
})();
