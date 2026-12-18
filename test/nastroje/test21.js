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
    await ev(() => { window.__frz = true; window.__god = true; for (let i = 0; i < 60 * 3; i++) __t.step(1 / 60); window.__god = false; __t.lb({ rank: 2, rank_old: 4, new_best: true, best: 58240, total: 24, passed: [], passed_n: 2 }); __t.n8die(); window.__frz = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end' && document.querySelector('.k21if'), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(3600);
    const e = await ev(() => ({ rib: (document.querySelector('.ak-rib') || {}).textContent, rec: (document.querySelector('.k11rec') || {}).textContent, lb: (document.querySelector('.k11bh span') || {}).textContent, sl: document.querySelectorAll('.ak-end .ak-slots .ak-sl1').length, go: getComputedStyle(document.getElementById('go')).backgroundColor, strip: document.querySelectorAll('.k21s>div').length, wl: !!document.querySelector('.k21wl'), iff: (document.querySelector('.k21if') || {}).textContent || '', ifv: !!(document.querySelector('.k21if') && !document.querySelector('.k21if').hidden), me: (document.querySelector('.k11br.me') && getComputedStyle(document.querySelector('.k11br.me')).backgroundColor) }));
    ok(`B8 ${n}: po letu stuha Rudý měsíc, rekord týdne, pruh 4 krajin, žebříček Týden`, e.rib === 'Rudý měsíc' && /rekord týdne · kolo 1/i.test(e.rec) && e.strip === 4 && e.lb === 'Týden' && e.wl, e);
    ok(`B9 ${n}: fialové Znovu a vlastní řádek, jen slot Gadget`, e.go === 'rgb(122, 60, 240)' && e.me === 'rgb(122, 60, 240)' && e.sl === 1, e);
    ok(`B10 ${n}: karta „Kdyby týden skončil teď“ (místo, odměna, kolik chybí)`, /Kdyby týden skončil teď/i.test(e.iff) && /4\. místo/.test(e.iff) && /600/.test(e.iff) && /Na 3\. místo ti chybí 1\s721 bodů/.test(e.iff) && e.ifv, e);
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
    ok('C3 po návodu se karta ukáže', await page.evaluate(() => !!document.getElementById('k21C')));
    allErrs.push(...errs);
    await browser.close();
  }
  ok('D1 bez chyb na stránce', !allErrs.length, allErrs.slice(0, 5));
  console.log(L.join('\n'));
  console.log(bad ? `SELHALO ${bad} z ${L.length}` : `vše OK (${L.length})`);
  process.exit(bad ? 1 : 0);
})();
