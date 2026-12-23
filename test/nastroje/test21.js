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
    ok('A2 klepnutí na kartu: obrazovka před startem, Letět, jen slot Gadget', pre.s === 'rm' && pre.on && /Letět/.test(pre.go) && pre.sl === 1 && pre.one === 0 && pre.rb === 'Rudý měsíc' && pre.tabs.join() === 'Týden,Dnes', pre);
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
    ok('A9 gadget funguje (Bomba v letu)', r1.gg === 1, r1.gg);
    ok('A10 trvání bonusů a měřič jako bez vylepšení (klasika s vylepšeními má delší / kratší)', r1.k.magD < cl.mag && r1.k.x2D < cl.x2 && r1.k.sledD < cl.sled && r1.k.met > cl.met, [r1.k, cl]);
    // náraz: žádná druhá šance (konto má dost dárků), jeden pád = konec
    // (první náraz spotřebuje Bombu – gadget platí –, další je konec)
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
    // kola: přes pól do kola 2, rychlejší než kolo 1, skóre navazuje; kolo 3 ještě rychlejší
    const r3 = await ev(() => {
      const T = __t; T.menu(); T.set('norev', 1); window.__god = true; T.k21do.go();
      T.setT(10); T.step(1 / 60); const v1 = T.k21().v;
      const pass = () => { T.setT(119.98); for (let i = 0; i < 3; i++) T.step(1 / 60); };
      for (let p = 0; p < 3; p++) pass();
      const p3 = T.k21();
      pass();
      const a = T.k21();
      for (let i = 0; i < 60 * 6; i++) T.step(1 / 60);
      T.setT(10); T.step(1 / 60); const v2 = T.k21().v;
      for (let p = 0; p < 4; p++) pass();
      T.setT(10); T.step(1 / 60); const b = T.k21();
      return { p3: [p3.pas, p3.k], a: [a.pas, a.k, a.kT, a.score], v1, v2, v3: b.v, k3: b.k, ck: T.y16().ycU, sec: T.econ().secU };
    });
    ok('A15 po pólu začne kolo 2 v lese, stuha „Kolo 2“', r3.p3[0] === 3 && r3.p3[1] === 1 && r3.a[0] === 0 && r3.a[1] === 2 && r3.a[2] > 2, r3);
    ok('A16 skóre navazuje: začátek kola 2 = konec kola 1 (285 000)', Math.abs(r3.a[3] - 285000) < 400, r3.a[3]);
    ok('A17 kolo 2 je rychlejší než kolo 1, kolo 3 než kolo 2', r3.v2 > r3.v1 * 1.2 && r3.v3 > r3.v2 && r3.k3 === 3, [r3.v1, r3.v2, r3.v3]);
    ok('A18 přelet kapitol neodemkne klasické záchytné body', r3.ck === 0 && r3.sec === 7, r3);
    // skóre kol = vzorec serveru (nr_skore_rm): kolo 1 jako rok 1, kolo N jako rok N
    const r4 = await ev(() => {
      const T = __t, S = T.SV(), Y = T.y16do, bad = [];
      const g1 = (q) => { const s = Math.min(12, Math.floor(q / 40)); return s >= 12 ? S.SVC[12] : Math.floor(S.SVC[s] + S.SV[s] * Math.min(1, (q - s * 40) / 40)); };
      for (let p = 0; p <= 2400; p += 7.5) {
        const k = Math.floor(p / 480) + 1, q = p - (k - 1) * 480, pas = Math.min(3, Math.floor(q / 120)), tt = q - pas * 120;
        const want = k === 1 ? g1(q) : Math.floor(Y.yBase(k) + Y.yRate(k) * q), got = T.k21do.sc(k, pas, tt);
        if (Math.abs(want - got) > 1) bad.push([p, want, got]);
      }
      return bad.slice(0, 5);
    });
    ok('A19 skóre kol = vzorec serveru (kolo N = rok N)', !r4.length, r4);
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
      for (let p = 0; p < 3; p++) { T.setT(119.98); for (let i = 0; i < 3; i++) T.step(1 / 60); }
      T.setT(119.5); T.step(1 / 60);
      const sc = []; let k0 = T.k21().k;
      for (let i = 0; i < 90; i++) { T.step(1 / 60); const q = T.k21(); sc.push([q.k, q.score]); }
      let jump = 0, down = 0; for (let i = 1; i < sc.length; i++) { const d = sc[i][1] - sc[i - 1][1]; jump = Math.max(jump, d); if (d < 0) down++; }
      window.__god = false; T.n8die();
      return { k0, k1: sc[sc.length - 1][0], jump, down, a: sc[0][1], b: sc[sc.length - 1][1] };
    });
    ok('A24 skóre přes konec kola 1 do kola 2 snímek po snímku: neklesá, nejvýš ~1 100 b/s (žádný skok)', r7.k0 === 1 && r7.k1 === 2 && !r7.down && r7.jump <= 60, r7);
    // 19. 12.: Rudý měsíc se odemkne po dokončení 2. úseku (za Vesnicí); do té doby zamčená karta, klepnutí jen hláška
    const lk = await ev(() => { const T = __t; T.sec(1); T.menu(); const b = document.getElementById('k21C'); const o = { has: !!b, lk: b && b.classList.contains('lk'), txt: b && b.textContent, moon: !!(b && b.querySelector('.k21m')), lock: !!(b && b.querySelector('.k21k')), open: T.k21().open }; b && b.click(); o.scr = T.econ().screen; o.on = T.k21().on; o.tip = (document.querySelector('.k21lt') || {}).textContent || ''; return o; });
    ok('A25 před dokončením Vesnice: karta zamčená (zámek, „Odemkne se za Vesnicí“, štítek Soutěž týdne)', lk.has && lk.lk && !lk.moon && lk.lock && /Soutěž týdne/.test(lk.txt) && /Odemkne se za Vesnicí/.test(lk.txt) && !lk.open, lk);
    ok('A26 klepnutí na zamčenou kartu: jen hláška, do režimu nepustí', lk.scr === 'menu' && !lk.on && /Vesnici/.test(lk.tip), lk);
    const ul = await ev(() => { const T = __t; T.sec(2); T.menu(); const b = document.getElementById('k21C'); return { lk: b.classList.contains('lk'), moon: !!b.querySelector('.k21m'), open: T.k21().open }; });
    ok('A27 po dokončení Vesnice (2 úseky) odemčeno', !ul.lk && ul.moon && ul.open, ul);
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
      for (const e of st.querySelectorAll('.k21r span,.k21r b,.k21nt,.k21rl span,.k21h,.k21l,.k21rt b,.k21if div,.k21if p,.k21wl span,.k11rec,.k21rb span')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).textOverflow !== 'ellipsis') clip.push(e.className || e.tagName);
      return { out, over, clip };
    };
    const m = await ev(LAY, ['#k21C', '#mapB', '#go', '#shopO', '.ak-slots', '.ak-logo', '.ak-msw', '.ak-top']);
    ok(`B1 ${n}: karta v menu uvnitř plochy, nic nepřekrývá`, !m.out.length && !m.over.length && !m.clip.length, m);
    const gap = await ev(() => { const a = document.getElementById('k21C').getBoundingClientRect(), b = document.getElementById('mapB').getBoundingClientRect(), S = document.querySelector('#ov .ak-st').getBoundingClientRect(), k = Math.max(S.width, S.height) / 1280; return Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom) / k; });
    ok(`B2 ${n}: karta není nalepená na mapu (mezera aspoň 12)`, gap >= 12, gap);
    if (OUT && n === 'pc') await page.screenshot({ path: OUT + '/k21-menu-' + n + '.png' });
    // před startem (skutečné klepnutí)
    await page.click('#k21C');
    await page.waitForTimeout(400);
    const p = await ev(LAY, ['.k21pl', '.k21rt', '.k21hero', '.k21ru', '.k21pr', '#go', '.k21sl', '.ak-top', '.k21rb']);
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
    await page.waitForFunction(() => __t.econ().screen === 'end' && document.querySelector('.k21if'), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(3600);
    const e = await ev(() => ({ rib: (document.querySelector('.ak-rib') || {}).textContent, rec: (document.querySelector('.k11rec') || {}).textContent, lb: (document.querySelector('.k11bh span') || {}).textContent, sl: document.querySelectorAll('.ak-end .ak-slots .ak-sl1').length, go: getComputedStyle(document.getElementById('go')).backgroundColor, strip: document.querySelectorAll('.k21s>div').length, wl: !!document.querySelector('.k21wl'), iff: (document.querySelector('.k21if') || {}).textContent || '', ifv: !!(document.querySelector('.k21if') && !document.querySelector('.k21if').hidden), me: (document.querySelector('.k11br.me') && getComputedStyle(document.querySelector('.k11br.me')).backgroundColor) }));
    ok(`B8 ${n}: po letu stuha Rudý měsíc, rekord týdne, pruh 4 krajin, žebříček Týden`, e.rib === 'Rudý měsíc' && /rekord týdne · kolo 1/i.test(e.rec) && e.strip === 4 && e.lb === 'Týden' && e.wl, e);
    ok(`B9 ${n}: fialové Znovu a vlastní řádek, jen slot Gadget`, e.go === 'rgb(122, 60, 240)' && e.me === 'rgb(122, 60, 240)' && e.sl === 1, e);
    ok(`B10 ${n}: karta „Kdyby týden skončil teď“ (místo, odměna, kolik chybí)`, /Kdyby týden skončil teď/i.test(e.iff) && /4\. místo/.test(e.iff) && /3\s000/.test(e.iff) && /Na 3\. místo ti chybí 1\s721 bodů/.test(e.iff) && e.ifv, e);
    const q = await ev(LAY, ['.k11c', '#k11B', '.k21wl', '.k21if', '.ak-rc', '.ak-slots', '.ak-row', '.ak-top']);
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
    const c = await ev(() => ({ lb: (document.querySelector('.k11bh span') || {}).textContent, go: getComputedStyle(document.getElementById('go')).backgroundColor, sl: document.querySelectorAll('.ak-end .ak-slots .ak-sl1').length, k21: !!document.querySelector('.k21e,.k21if,.k21wl'), fly: __t.k21().fly }));
    ok(`B14 ${n}: klasika po letu: žebříček Celkem, žluté Znovu, tři sloty, nic z Rudého měsíce`, c.lb === 'Celkem' && c.go === 'rgb(255, 210, 31)' && c.sl === 3 && !c.k21 && !c.fly, c);
    allErrs.push(...errs.map((x) => n + ': ' + x));
    await browser.close();
  }
  // ---------- C) nový hráč: karta není (dokud není hotový návod)
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { first: 1, ls: { 'xm:T-host:intro': 1 } });
    ok('C1 nový hráč: menu bez karty Rudý měsíc', await page.evaluate(() => !document.getElementById('k21C')));
    await page.evaluate(() => { __t.set('nFl', 3); localStorage.removeItem('xm:T-host:xm-santa-tut'); __t.menu(); });
    ok('C2 návod ještě neskončil: karta není', await page.evaluate(() => !document.getElementById('k21C')));
    await page.evaluate(() => { __t.nvdo.off(); __t.menu(); });
    // 19. 12.: po návodu je karta vidět, ale zamčená (Rudý měsíc se odemkne až za Vesnicí)
    ok('C3 po návodu se karta ukáže (zamčená, dokud není hotová Vesnice)', await page.evaluate(() => { const b = document.getElementById('k21C'); return !!b && b.classList.contains('lk'); }));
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
    await ev(() => { const T = __t; window.__frz = true; window.__god = true; T.set('norev', 1); document.getElementById('go').click(); T.setT(119.98); for (let i = 0; i < 3; i++) T.step(1 / 60); T.setT(60); T.step(1 / 60); window.__god = false; T.n8die(); window.__frz = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(3000);
    const e1 = await ev(() => ({ off: (document.querySelector('#k11B .k21off') || {}).textContent || '', u: document.querySelectorAll('.k21s .k21u').length, k2: !!document.querySelector('.k21s.k2'), w: [...document.querySelectorAll('.k21s .ak-bar i[data-w]')].map((i) => i.style.width) }));
    ok('E2 po letu bez serveru: ukazatel „Bez připojení“ v místě žebříčku', /Bez připojení/.test(e1.off), e1);
    ok('E3 kolo 1: pruh jedné vrstvy jako dřív (Les celý, Město napůl)', e1.u === 0 && !e1.k2 && e1.w.map((v) => v || '0%').join() === '100%,50%,0%,0%', e1);
    // kolo 2: pád v Mracích ve 2. kole → spodní vrstva celá (kolo 1), horní do místa pádu, značka pádu v Mracích
    await page.click('#go');
    await page.waitForTimeout(200);
    await ev(() => { const T = __t; window.__frz = true; window.__god = true; for (let p = 0; p < 6; p++) { T.setT(119.98); for (let i = 0; i < 3; i++) T.step(1 / 60); } T.setT(30); T.step(1 / 60); window.__god = false; T.n8die(); window.__frz = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end' && document.querySelector('.k21s.k2'), null, { timeout: 15000 }).catch(() => {});
    const mid = await ev(() => new Promise((r) => setTimeout(() => r({ u: [...document.querySelectorAll('.k21s .k21u')].map((i) => Math.round(i.getBoundingClientRect().width)), w: [...document.querySelectorAll('.k21s .ak-bar i[data-w]')].map((i) => Math.round(i.getBoundingClientRect().width)) }), 1500)));
    await page.waitForTimeout(4500);
    const e2 = await ev(() => { const b = (i) => getComputedStyle(i).backgroundColor; const U = [...document.querySelectorAll('.k21s .k21u')], O = [...document.querySelectorAll('.k21s .ak-bar i[data-w]')], f = document.querySelector('.k21s .ak-fall'), seg = f && [...document.querySelectorAll('.k21s>div')].indexOf(f.closest('.k21s>div')); return { k2: !!document.querySelector('.k21s.k2'), u: U.map((i) => i.style.width), uc: U.map(b)[0], w: O.map((i) => i.style.width), oc: O.map(b)[0], fall: f && f.classList.contains('in'), seg, rec: (document.querySelector('.k11rec') || {}).textContent }; });
    ok('E4 kolo 2: spodní vrstva celá (kolo 1), horní do místa pádu (Les, Město celé, Mraky 25 %), značka pádu v Mracích', e2.k2 && e2.u.join() === '100%,100%,100%,100%' && e2.w.map((v) => v || '0%').join() === '100%,100%,25%,0%' && e2.fall && e2.seg === 2, e2);
    ok('E5 kolo 2: vrstvy mají rozdílnou barvu (světlá #A77BFF dole, sytá #6A2FE0 nahoře) a číslo kola je vidět', e2.uc === 'rgb(167, 123, 255)' && e2.oc === 'rgb(106, 47, 224)' && /kolo 2/i.test(e2.rec), e2);
    ok('E6 animace: nejdřív se plní spodní vrstva, horní ještě stojí', mid.u.some((v) => v > 0) && mid.w.every((v) => v === 0), mid);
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
    ok(`G2 ${n}: pět dlaždic (Nejdál přes celou šířku + 4 stejně široké), plamen série 9 u jména, medaile 12 / 34 u úrovně, modrá korunka dne, rámeček u avataru`, r.tiles === 5 && r.eq && r.fl === '9' && /12 \/ 34/.test(r.md) && r.wd && r.st && /n8f-venec_zlaty/.test(r.frame), r);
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
  ok('D1 bez chyb na stránce', !allErrs.length, allErrs.slice(0, 5));
  console.log(L.join('\n'));
  console.log(bad ? `SELHALO ${bad} z ${L.length}` : `vše OK (${L.length})`);
  process.exit(bad ? 1 : 0);
})();
