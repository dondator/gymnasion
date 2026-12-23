// Krok 7: mise za hvězdy, úroveň hráče, denní dárek, série dní, karta hráče, výkony. node test7.js
// Datum se podstrkuje háčkem __t.k7day("YYYY-MM-DD") (null = skutečný dnešek).
// K35: hodiny stránky stojí na 20. 12. 2026 (NOW): hra bere pozdější ze skutečného a podstrčeného dne (dnešek necouvne), takže
// po 20. 12. 2026 podstrčené starší datum neplatilo a kontroly padaly.
const { open: open0 } = require('./h.js');
const NOW = '2026-12-20T10:00:00', open = (vp, o) => open0(vp, Object.assign({ now: NOW }, o));
const OUT = process.env.OUT || require('os').tmpdir();
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:best': 5000, 'xm:T-host:bank': 1000 };
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else nBad++; console.log((c ? 'OK ' : 'FAIL ') + t + (c ? '' : ' ' + JSON.stringify(x))); };
// let s pevnými misemi: f(M) upraví mise před letem, do = co se stane za letu (v kontextu stránky)
const fly = (page, sec, js) => page.evaluate(([sec, js]) => {
  __t.set('norev', true); window.__god = true; __t.start();
  for (let i = 0; i < 60 * sec; i++) __t.step(1 / 60);
  if (js) new Function(js)();
  for (let i = 0; i < 6; i++) __t.step(1 / 60);
}, [sec, js || '']);
const crash = async (page) => { await page.evaluate(() => { __t.set('norev', true); window.__god = false; for (let i = 0; i < 60 * 60 && __t.g().st === 'play'; i++) __t.step(1 / 60); }); };
(async () => {
  const errsAll = [];
  // ---------------- 1) mise
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0 });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    await ev(() => __t.k7day('2026-12-20'));
    let K = await ev(() => { __t.menu(); return __t.k7(); });
    ok('3 mise s obtížností 1, 2, 3', K.M.m.length === 3 && K.M.m.map((m) => m.d).join() === '1,2,3', K.M.m);
    const fam = (k) => (k === 't' || k === 'cl' ? 't' : k === 'del' || k === 'chs' ? 'del' : k === 'z' || k === 'sec' ? 'z' : k);
    ok('mise jsou různého druhu', new Set(K.M.m.map((m) => fam(m.k))).size === 3, K.M.m);
    ok('menu ukazuje misi dne a 3 mise s hvězdami', await ev(() => !!document.querySelector('.ak-menu .k7dm') && document.querySelectorAll('.ak-menu .k7ms .ak-m').length === 3 && /5/.test(document.querySelector('.k7dm .ak-mr').textContent)));
    // texty: jeden let vs souhrnně
    const tx = await ev(() => {
      const o = [];
      for (let d = 1; d <= 3; d++) for (let i = 0; i < 30; i++) { const m = __t.k7do.k7Gen(d, []); __t.k7().M.m[0] = m; o.push([m.k, m.s, __t.k7().txt[0]]); }
      __t.k7().M.m[0] = null; __t.k7do.k7Fix();
      return o;
    });
    const T1 = ['t', 'cl', 'chs', 'z', 'sec'];
    ok('text odliší jeden let a souhrnně', tx.every(([k, s, t]) => (T1.includes(k) ? true : s ? /v jednom letu/.test(t) : /celkem/.test(t)) && !(s && /celkem/.test(t))), tx.filter(([k, s, t]) => !(T1.includes(k) ? true : s ? /v jednom letu/.test(t) : /celkem/.test(t))));
    ok('žádná emoji v textech', tx.every((x) => !/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(x[2])));
    // mise dne: stejná pro všechny (podle data), jiná další den, 5 hvězd
    const dmA = await ev(() => __t.k7().dm.t);
    const dmB = await ev(() => { __t.k7day('2026-12-21'); return __t.k7().dm.t; });
    ok('mise dne se o půlnoci změní', dmA !== dmB, [dmA, dmB]);
    await ev(() => __t.k7day('2026-12-20'));
    ok('posun hodin zpět nevrátí včerejšek', (await ev(() => __t.k7().today)) === '2026-12-21');
    const { browser: b2, page: p2 } = await open({ width: 800, height: 600 }, { ls: { 'xm:T-host:intro': 1 } });
    const dmC = await p2.evaluate(() => { __t.k7day('2026-12-21'); return __t.k7().dm.t; });
    await b2.close();
    ok('mise dne je stejná i pro jiného hráče', dmB === dmC, [dmB, dmC]);
    // splnění za letu: lehká mise 5 dárků v jednom letu, hláška nahoře, jedna naráz
    await ev(() => { const M = __t.k7().M.m; M[0] = { k: 'g', s: 1, n: 5, d: 1, p: 0 }; M[1] = { k: 'g', s: 0, n: 1000, d: 2, p: 990 }; M[2] = { k: 'near', s: 1, n: 50, d: 3, p: 0 }; });
    const L0 = await ev(() => __t.lvl || __t.k7().lvl);
    await fly(page, 3, '__t.k5set({ gifts: 12 });');
    K = await ev(() => __t.k7());
    ok('za letu se mise splní hned (příznak a hláška)', K.M.m[0].fd === 1 && K.M.m[1].fd === 1 && K.q.length === 2, [K.M.m, K.q]);
    const q1 = await ev(() => { for (let i = 0; i < 60 * 2.5; i++) __t.step(1 / 60); return __t.k7().q.length; });
    ok('hlášky se ukazují po jedné (první zmizí po 2,4 s)', q1 === 1, q1);
    const ms0 = await ev(() => JSON.stringify(__t.k7().M.m[2]));
    await crash(page);
    K = await ev(() => __t.k7());
    ok('po letu: hvězdy za splněné mise (1 + 2)', K.last && K.last.stars === 3 && K.L.tot === L0.tot + 3, K.last);
    ok('splněné mise vyměněny za nové', K.M.m[0].k !== 'g' || K.M.m[0].n !== 5, K.M.m);
    ok('nesplněná zůstala (jeden let: postup se nepřenáší)', JSON.stringify(Object.assign({}, K.M.m[2], { fd: undefined })) === JSON.stringify(Object.assign(JSON.parse(ms0), { fd: undefined })) && K.M.m[2].p === 0, [K.M.m[2], ms0]);
    ok('nové mise mají správnou obtížnost', K.M.m.map((m) => m.d).join() === '1,2,3');
    // souhrnná mise přenáší postup
    await ev(() => { const M = __t.k7().M.m; M[1] = { k: 'g', s: 0, n: 500, d: 2, p: 0 }; });
    await fly(page, 2, '__t.k5set({ gifts: 40 });'); await crash(page);
    const p1 = await ev(() => __t.k7().M.m[1].p);
    await fly(page, 2, '__t.k5set({ gifts: 30 });'); await crash(page);
    const p2v = await ev(() => __t.k7().M.m[1].p);
    ok('souhrnná mise sčítá postup přes lety', p1 >= 40 && p2v >= p1 + 30, [p1, p2v]);
    // milníky skóre zrušeny: za letu nepřibývají dárky za body
    const bk = await ev(() => { window.__god = true; __t.start(); const b = __t.econ().bank; for (let i = 0; i < 60 * 30; i++) __t.step(1 / 60); return [b, __t.econ().bank, __t.state().score]; });
    ok('za skóre se už nic nepřipisuje (žádné milníky)', bk[0] === bk[1] && bk[2] > 0, bk);
    ok('ve hře nezůstala hláška „bodů +“', await ev(() => !__t.k7().q.some((q) => /bodů/.test(q.txt))));
    await crash(page);
    // let do úseku X: mise „z“
    const z = await ev(() => { __t.sec(1); __t.k7do.k7Fix(); const M = __t.k7().M.m; M[2] = { k: 'z', s: 1, n: 2, d: 3, p: 0 }; return __t.k7().txt[2]; });
    ok('mise „Doleť do úseku“ jmenuje úsek', /Doleť do úseku \S/.test(z), z);
    await page.screenshot({ path: OUT + '/k7-t-end.png' });
    await browser.close();
  }
  // ---------------- 2) úroveň, 3) denní dárek a série, 6) rozhraní
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0 });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    const A = await ev(() => {
      const D = __t.k7do, o = {};
      o.lg = D.lvlGet();
      o.need = [1, 2, 3, 5, 10, 30].map(D.lvlNeed);
      o.gift = [2, 3, 5, 10, 30].map(D.lvlGift);
      const b0 = __t.econ().bank;
      o.ups = D.k7Stars(o.need[0] + 2);
      o.lg2 = D.lvlGet();
      o.bank = __t.econ().bank - b0;
      return o;
    });
    ok('lvlGet() → {lvl, stars, need}', A.lg.lvl === 1 && A.lg.stars === 0 && A.lg.need === A.need[0], A.lg);
    ok('potřeba hvězd roste pozvolna', A.need.every((n, i) => i === 0 || n >= A.need[i - 1]) && A.need[1] - A.need[0] <= 10, A.need);
    ok('odměna za úroveň roste', A.gift.every((n, i) => i === 0 || n >= A.gift[i - 1]) && A.gift[0] > 0, A.gift);
    ok('hvězdy přes hranici = nová úroveň a zbytek', A.ups.length === 1 && A.ups[0].lvl === 2 && A.lg2.lvl === 2 && A.lg2.stars === 2, A);
    // denní dárek a série
    const S = await ev(() => {
      const D = __t.k7do, o = [], R = { L: o };
      const play = () => { __t.set('norev', true); window.__god = false; __t.start(); for (let i = 0; i < 60 * 30 && __t.g().st === 'play'; i++) __t.step(1 / 60); };
      __t.k7day('2027-01-04');
      o.push(['den1 připraven', __t.k7().ready, __t.k7().gday]);
      const b0 = __t.econ().bank, a1 = D.k7GiftTake(), a2 = D.k7GiftTake();
      o.push(['take', a1, a2, __t.econ().bank - b0]);
      play();
      o.push(['série po letu', D.streakGet().n]);
      play();
      o.push(['druhý let týž den', D.streakGet().n]);
      __t.k7day('2027-01-05');
      o.push(['den2', __t.k7().ready, __t.k7().gday, D.streakGet().n]);
      play();
      o.push(['série den2', D.streakGet().n]);
      __t.k7day('2027-01-07'); // 6. vynechán
      o.push(['po 1 vynechaném dni', D.streakGet().n, __t.k7().gday]);
      play();
      o.push(['série den4', D.streakGet().n]);
      __t.k7day('2027-01-10'); // 8. a 9. vynechány
      o.push(['po 2 vynechaných', D.streakGet().n, __t.k7().gday]);
      play();
      o.push(['nová série', D.streakGet().n]);
      // 7denní cyklus: odměny podle dne
      const g = [];
      for (let i = 0; i < 8; i++) { __t.k7day('2027-02-' + String(1 + i).padStart(2, '0')); g.push(D.k7GiftTake()); play(); }
      o.push(['cyklus', g]);
      // posun hodin zpět: nic znovu
      __t.k7day('2027-02-03');
      o.push(['zpět', __t.k7().today, __t.k7().ready, D.k7GiftTake(), D.streakGet().n]);
      R.ach = [D.achHas('st7'), D.achHas('st3'), D.achHas('st14'), D.achHas('nic')];
      R.sg = D.streakGet();
      return R;
    });
    const g = (k) => S.L.find((x) => x[0] === k);
    ok('denní dárek je připraven', g('den1 připraven')[1] === true && g('den1 připraven')[2] === 1, g('den1 připraven'));
    ok('dárek jde vzít jen jednou za den', g('take')[1] > 0 && g('take')[2] === 0 && g('take')[3] === g('take')[1], g('take'));
    ok('série začíná prvním letem dne', g('série po letu')[1] === 1 && g('druhý let týž den')[1] === 1, S);
    ok('další den: dárek znovu, den 2 cyklu', g('den2')[1] === true && g('den2')[2] === 2 && g('den2')[3] === 1, g('den2'));
    ok('série roste den po dni', g('série den2')[1] === 2, S);
    ok('série přežije jeden vynechaný den', g('po 1 vynechaném dni')[1] === 2 && g('série den4')[1] === 3, S);
    ok('po delší pauze série od 1', g('po 2 vynechaných')[1] === 0 && g('po 2 vynechaných')[2] === 1 && g('nová série')[1] === 1, S);
    const cy = g('cyklus')[1];
    ok('odměna roste se sérií, 7. den velká, pak znovu od 1. dne', cy.slice(0, 7).every((v, i) => i === 0 || v > cy[i - 1]) && cy[6] >= 2 * cy[5] && cy[7] === cy[0], cy);
    ok('posun hodin zpět: dnešek necouvne, nic dvakrát', g('zpět')[1] === '2027-02-08' && g('zpět')[2] === false && g('zpět')[3] === 0, g('zpět'));
    ok('výkony: série 3 a 7 získány, 14 ne', S.ach[0] && S.ach[1] && !S.ach[2] && !S.ach[3], S.ach);
    ok('streakGet() → {n, today, alive, best}', ['n', 'today', 'alive', 'best'].every((k) => k in S.sg) && S.sg.best >= 8, S.sg);
    // K12: výkony (k7ach) jsou součástí medailí (xm-santa-med), starý klíč se smaže
    const keys = await ev(() => { const s = localStorage; return Object.keys(s).filter((k) => /^xm:T-host:(k7|med$|bdg$)/.test(k)).sort(); });
    ok('data v LS, jeden objekt na oblast', keys.join() === 'xm:T-host:k7day,xm:T-host:k7lv,xm:T-host:k7ms,xm:T-host:med', keys);
    await browser.close();
  }
  // ---------------- 7) postupné odemykání: před prvním letem nic
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { first: true, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
    errsAll.push(errs);
    const r = await page.evaluate(() => ({ u: __t.k7().unl.mise, ms: !!document.querySelector('.ak-ms') && getComputedStyle(document.querySelector('.ak-ms')).display, d: document.getElementById('pfDaily').hidden, l: document.getElementById('pfLvl').hidden, ready: __t.k7().ready }));
    ok('před prvním letem mise, úroveň ani denní dárek nejsou vidět', !r.u && r.ms === 'none' && r.d && r.l && !r.ready, r);
    // K9: Obchod (se stavem konta), Mapa a sloty se před prvním letem neukazují, starý pytel nahoře už není nikde
    const r9 = await page.evaluate(() => { const v = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }; return { shop: v('#shopO'), map: v('#mapB'), sl: v('.ak-slots'), bag: !!document.querySelector('#shopB, .ak-bag'), go: v('#go') }; });
    ok('K9: před prvním letem jen Hrát (bez Obchodu, Mapy, slotů a pytle)', !r9.shop && !r9.map && !r9.sl && !r9.bag && r9.go, r9);
    await browser.close();
  }
  // ---------------- 4) obrazovka po letu: rozpis sedí, nová úroveň; 5) karta hráče; 8) rozložení ve 4 velikostech
  for (const [n, vp, touch] of [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1], ['sm', { width: 667, height: 375 }, 1], ['tp', { width: 390, height: 844 }, 1]]) {
    const { browser, page, errs } = await open(vp, { touch, ls: Object.assign({}, LS0, { 'xm:T-host:fl': 3 }) });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    const inside = (sel) => ev((sel) => { const r = document.querySelector('.ak-st').getBoundingClientRect(); const bad = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).filter((e) => { const b = e.getBoundingClientRect(); return b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1; }); return bad.map((e) => e.className); }, sel);
    await ev(() => { __t.k7day('2026-12-20'); __t.k7do.set({ L: { lvl: 2, st: 20 }, Y: { last: '2026-12-19', st: 4, best: 4 } }); __t.menu(); });
    ok(n + ': menu – úroveň, ohýnek, pruh, denní dárek s tečkou', await ev(() => !document.getElementById('pfLvl').hidden && /2/.test(document.getElementById('pfLvl').textContent) && /4/.test(document.getElementById('pfStreak').textContent) && !!document.querySelector('.k7pb') && !!document.querySelector('#pfDaily .ak-dot')));
    ok(n + ': menu se vejde', (await inside('.ak-st button, .ak-st .ak-m, .ak-st .k7dm, .ak-st .ak-chip, .k7pb')).length === 0, await inside('.ak-st button, .ak-st .ak-m, .ak-st .k7dm, .ak-st .ak-chip, .k7pb'));
    await page.screenshot({ path: OUT + `/k7-menu-${n}.png` });
    // karta hráče klepnutím na profil
    const pn = await (await page.$('.ak-pn')).boundingBox();
    if (touch) await page.touchscreen.tap(pn.x + pn.width / 2, pn.y + pn.height / 2); else await page.mouse.click(pn.x + pn.width / 2, pn.y + pn.height / 2);
    await page.waitForTimeout(250);
    const card = await ev(() => { const c = document.querySelector('.k7card'); return c && { t: c.textContent, s: c.querySelectorAll('.n8ct').length, sl: c.querySelectorAll('.k7slot').length, sb: !!c.querySelector('.k12sb'), nl: !!c.querySelector('.n8crm') && !!c.querySelector('.n8cnej'), cv: !!c.querySelector('canvas') }; });
    ok(n + ': klepnutí na profil otevře kartu hráče', card && card.s === 5 && card.sl === 2 && card.sb && card.nl && /Host/.test(card.t) && /Úroveň 2/i.test(card.t) && /nejdál/i.test(card.t) && !/Rekord/i.test(card.t) && !/Letů/i.test(card.t), card);
    ok(n + ': karta se vejde', (await inside('.k7p, .n8ct, .k7slot, .k12sb, .k7p .svx')).length === 0, await inside('.k7p, .n8ct, .k7slot, .k12sb'));
    await page.screenshot({ path: OUT + `/k7-card-${n}.png` });
    await ev(() => document.querySelector('.k7w .svx').click());
    ok(n + ': křížek kartu zavře', await ev(() => !document.querySelector('.k7w')));
    // denní dárek
    await ev(() => document.getElementById('pfDaily').click());
    await page.waitForTimeout(200);
    ok(n + ': okno denního dárku se 7 dny', await ev(() => document.querySelectorAll('.k7day').length === 7 && !!document.querySelector('.k7day.now') && !!document.querySelector('.k7day.big')));
    ok(n + ': okno dárku se vejde', (await inside('.k7p, .k7day, .k7take')).length === 0, await inside('.k7p, .k7day, .k7take'));
    await page.screenshot({ path: OUT + `/k7-daily-${n}.png` });
    const b0 = await ev(() => __t.econ().bank);
    await ev(() => document.querySelector('.k7take').click());
    await page.waitForTimeout(2600);
    const b1 = await ev(() => [__t.econ().bank, document.getElementById('sackN').textContent.replace(/\D/g, ''), !!document.querySelector('#pfDaily .ak-dot'), __t.k7().ready]);
    ok(n + ': vyzvednutí připíše dárky (den 5 cyklu), tečka zmizí', b1[0] - b0 === 500 && +b1[1] === b1[0] && !b1[2] && !b1[3], [b0, b1]);
    // let s novou úrovní
    await ev(() => { __t.k7do.set({ L: { lvl: 2, st: 24 } }); __t.set('norev', true); window.__god = true; __t.start(); });
    await ev(() => { const M = __t.k7().M.m; M[0] = { k: 'g', s: 1, n: 5, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6, d: 2, p: 0 }; for (let i = 0; i < 60 * 10; i++) __t.step(1 / 60); __t.k5set({ gifts: 40 }); window.__god = false; });
    const bank0 = await ev(() => __t.econ().bank);
    await page.waitForFunction(() => __t.econ().screen === 'end', null, { timeout: 60000 });
    const E0 = await ev(() => ({ k: __t.k7().last, bank: __t.econ().bank }));
    ok(n + ': nová úroveň po letu (3 hvězdy přes hranici)', E0.k && E0.k.ups.length === 1 && E0.k.lv1.lvl === 3, E0.k);
    // K18: pruh úseků se plní díl za dílem (zpoždění dílu = konec předchozího), značka pádu naskočí až po konci výplně
    const S18 = await ev(() => { const b = [...document.querySelectorAll('.ak-end .ak-chap .ak-bar i[data-w]')].filter((f) => +f.dataset.w > 0).map((f) => { const m = f.style.transition.match(/([\d.]+)s linear ([\d.]+)ms/); return m ? [+m[1] * 1000, +m[2]] : null; }), fa = document.querySelector('.ak-end .ak-chap .ak-fall'); return { b, fall: fa ? fa.classList.contains('in') : null }; });
    ok(n + ': pruh úseků se plní postupně, díl po dílu; značka pádu zatím schovaná', S18.b.length >= 1 && S18.b.every((q, i) => q && (i === 0 || Math.abs(q[1] - (S18.b[i - 1][1] + S18.b[i - 1][0])) < 2)) && S18.fall === false, S18);
    await page.waitForTimeout(touch ? 3600 : 3600);
    ok(n + ': oslava nové úrovně na obrazovce', await ev(() => !!document.querySelector('.k7up') && /3/.test(document.querySelector('.k7up .k7ub').textContent)));
    await page.screenshot({ path: OUT + `/k7-endup-${n}.png` });
    await page.waitForTimeout(6000);
    const R = await ev(() => {
      const num = (s) => +String(s).replace(/\D/g, '');
      // K14: výsledky letu jako dlaždice (data-g = dárky za řádek); součet = štítek „+N“ na rohu Obchodu = přírůstek konta
      const T = [...document.querySelectorAll('.k14t')], pills = T.reduce((a, e) => a + +e.dataset.g, 0), lab = document.getElementById('k14p');
      const plus = pills, rows = document.querySelectorAll('.k14l').length, n8 = document.querySelectorAll('.k14l .k14t').length;
      return { plus, pills, rows, nT: T.length, lab: lab && !lab.hidden ? num(lab.textContent) : null, n8, oldRows: document.querySelectorAll('.ak-rows, .ak-plus, #k11gN, .k11xr').length, lvRow: T.some((e) => /úroveň/i.test(e.getAttribute('aria-label'))), msDone: document.querySelectorAll('.k11rc .ak-m.done').length, msNow: [...document.querySelectorAll('.k11rc .ak-m .ak-mt')].map((e) => e.textContent).join('|'), msWant: __t.k7().txt.filter(Boolean).join('|'), fall: !!document.querySelector('.ak-chap .ak-fall.in'),
        lvC: (() => { const b = document.querySelector('.ak-end #pfLvl .k7lb b'), c = getComputedStyle(b); return c.color === 'rgb(255, 255, 255)' && /168, 93, 0/.test(c.textShadow); })(), eb: document.querySelector('.ak-end #pfLvl .k7lb').textContent, mid: !!document.querySelector('#k7eb, .k7eb'), sack: num(document.getElementById('sackN').textContent), bank: __t.econ().bank };
    });
    // K18: stálá tabulka 2 × 4 (8 políček i s nulou) + štítky mimořádných odměn; součet = štítek „+N“ = přírůstek konta
    ok(n + ': tabulka výsledků 2×4 + štítky = štítek „+N“ u Obchodu = přírůstek konta (bez starého rozpisu)', R.plus === R.bank - bank0 && R.lab === R.plus && R.rows === 2 && R.n8 === 8 && R.oldRows === 0, R);
    // K14: štítek „+N“ nezakrývá text, číslo, ikonu ani tečku Obchodu ani jiná tlačítka; dlaždice nezasahují do sloupců vlevo/vpravo
    const OV = await ev(() => {
      const R = (e) => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const lab = document.getElementById('k14p'), L = R(lab), bad = [];
      for (const e of document.querySelectorAll('#shopO .ak-sht, #sackN, #shopO .ak-shn, #shopO .ak-dot, #shopO > .ak-ic, .ak-slots, .ak-row button:not(#shopO), .k11b')) if (e.getClientRects().length && hit(L, R(e))) bad.push(['štítek', e.id || e.className.baseVal || e.className]);
      const tr = document.getElementById('k14r');
      for (const e of document.querySelectorAll('.k11rc, .k11b, .ak-slots, .ak-row button')) if (e.getClientRects().length && hit(R(tr), R(e))) bad.push(['dlaždice', e.id || e.className]);
      return bad;
    });
    ok(n + ': štítek „+N“ nic nezakrývá, dlaždice nezasahují do sloupců ani do tlačítek', OV.length === 0, OV);
    ok(n + ': obě splněné mise po odletu hvězd nahradily nové (vpravo aktuální mise), štítek Nová úroveň, značka pádu ukázaná', R.msDone === 0 && R.msNow === R.msWant && R.msNow.split('|').length === 3 && R.lvRow && R.fall, R);
    ok(n + ': číslo úrovně ve hvězdě bílé s tmavě oranžovým obrysem', R.lvC);
    // K18: mise vpravo nikdy nepřekrývají sloty, žebříček vlevo svisle na středu mezi profilem a Domů
    const L18 = await ev(() => {
      const st = document.querySelector('.ak-st'), top = (e) => { let y = 0, x = e; while (x && x !== st) { y += x.offsetTop; x = x.offsetParent; } return y; }, lf = (e) => { let v = 0, x = e; while (x && x !== st) { v += x.offsetLeft; x = x.offsetParent; } return v; };
      const rc = document.querySelector('.k11rc'), sl = document.querySelector('.ak-end .ak-slots'), b = document.querySelector('.k11b'), pf = document.querySelector('.ak-end .ak-top'), hm = document.getElementById('akHome');
      // žebříček má posun translateY(-50 %), offsetTop ho nezná
      const tf = getComputedStyle(b).transform, by = top(b) + (tf && tf !== 'none' ? new DOMMatrix(tf).m42 : 0), mid = (top(pf) + pf.offsetHeight + top(hm)) / 2;
      return { msBot: top(rc) + rc.offsetHeight, slTop: top(sl), msR: lf(rc) + rc.offsetWidth, slL: lf(sl), bMid: by + b.offsetHeight / 2, mid, bL: lf(b), fit: [...rc.querySelectorAll('.ak-mt')].every((e) => e.scrollWidth <= e.clientWidth + 1) };
    });
    ok(n + ': mise končí nad sloty (nepřekrývají GADGET / NÁSKOK / ŠTÍT), texty na jeden řádek', L18.msBot <= L18.slTop - 6 && L18.fit, L18);
    ok(n + ': žebříček vlevo, svisle na středu mezi profilem a Domů', L18.bL < 100 && Math.abs(L18.bMid - L18.mid) < 14, L18);
    ok(n + ': úroveň v profilu ukazuje novou úroveň, číslo na Obchodu = konto, uprostřed žádný druhý pruh', R.eb === '3' && R.sack === R.bank && !R.mid, R);
    ok(n + ': po letu se vše vejde', (await inside('.ak-st button, .ak-st .ak-m, .k14t, #k14p, .k11rec, .k7pb, .k7dm')).length === 0, await inside('.ak-st button, .ak-st .ak-m, .k14t, #k14p, .k11rec, .k7pb, .k7dm'));
    await page.screenshot({ path: OUT + `/k7-end-${n}.png` });
    // let bez nové úrovně
    // (dřív se čekalo jen na screen === 'end', které po minulém letu ještě platilo: kontrola pak četla starou obrazovku)
    await ev(() => { window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end'); window.__god = true; __t.start(); const M = __t.k7().M.m; M[0] = { k: 'g', s: 1, n: 5, d: 1, p: 0 }; for (let i = 0; i < 60 * 5; i++) __t.step(1 / 60); __t.k5set({ gifts: 20 }); window.__god = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end' && __t.k7().last && __t.k7().last !== window.__k7p && ((e) => !!e && e !== window.__oe && !!e.querySelector('.k7pb'))(document.querySelector('.ak-end')), null, { timeout: 60000 });
    // K9: hvězdy z misí letí do pruhu úrovně v profilu
    await page.waitForTimeout(1700);
    const nSt = await ev(() => document.querySelectorAll('.ak-fly.k9st').length);
    ok(n + ': ze splněné mise letí hvězdy do profilu', nSt > 0, nSt);
    // počkat, až pruh dojede na konečnou šířku (animace), nejvýš 9 s
    await page.waitForFunction(() => { const K = __t.k7().last, i = document.querySelector('.ak-end .k7pb .ak-bar i'); return i && i.style.width === Math.round((K.lv1.stars / K.lv1.need) * 100) + '%' && Math.abs(i.getBoundingClientRect().width - i.parentNode.getBoundingClientRect().width * K.lv1.stars / K.lv1.need) < 2; }, null, { timeout: 9000 }).catch(() => {});
    const R2 = await ev(() => { const K = __t.k7().last, i = document.querySelector('.ak-end .k7pb .ak-bar i'); return { up: !!document.querySelector('.k7up'), ru: [...document.querySelectorAll('.k14t')].some((e) => /úroveň/i.test(e.getAttribute('aria-label'))), w: i.style.width, want: Math.round((K.lv1.stars / K.lv1.need) * 100) + '%', k: K }; });
    ok(n + ': bez nové úrovně jen doplněný pruh', !R2.up && !R2.ru && R2.k.ups.length === 0 && R2.k.stars > 0 && R2.w === R2.want && parseFloat(R2.w) > 0, R2);
    await page.screenshot({ path: OUT + `/k7-end0-${n}.png` });
    // K9: let bez splněné mise – nic neletí, pruh stojí, žádný řádek „Mise 0“
    await ev(() => { window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end'); window.__w0 = document.querySelector('.ak-end .k7pb .ak-bar i').style.width; window.__god = true; __t.start(); const M = __t.k7().M.m; M[0] = { k: 'g', s: 1, n: 5000, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6000, d: 2, p: 0 }; M[2] = { k: 'g', s: 1, n: 7000, d: 3, p: 0 }; for (let i = 0; i < 60 * 2; i++) __t.step(1 / 60); window.__god = false; });
    await page.waitForFunction(() => __t.econ().screen === 'end' && __t.k7().last && __t.k7().last !== window.__k7p && ((e) => !!e && e !== window.__oe && !!e.querySelector('.k7pb'))(document.querySelector('.ak-end')), null, { timeout: 60000 });
    let fl0 = 0;
    for (let i = 0; i < 12; i++) { fl0 += await ev(() => document.querySelectorAll('.ak-fly.k9st').length); await page.waitForTimeout(250); }
    const R3 = await ev(() => ({ st: __t.k7().last.stars, row: document.querySelectorAll('.k11rc .ak-m:not(.done)').length, dn: document.querySelectorAll('.k11rc .ak-m.done').length, w: document.querySelector('.ak-end .k7pb .ak-bar i').style.width, w0: window.__w0, ck: document.querySelectorAll('.k9ck').length }));
    ok(n + ': bez splněné mise nic neletí, pruh stojí, vpravo 3 aktuální mise bez fajfky', R3.st === 0 && fl0 === 0 && R3.row === 3 && !R3.dn && R3.w === R3.w0 && R3.ck === 0, [fl0, R3]);
    await browser.close();
  }
  // ---------------- 9) obrazovka po letu dotykem: každé tlačítko reaguje na PRVNÍ klepnutí, i během doplňování
  // pruhu a oslavy nové úrovně; šipka zpět vede do menu hry (ne ze hry ven na index.html)
  for (const [n, vp] of [['tp', { width: 390, height: 844 }], ['tl', { width: 844, height: 390 }]]) {
    const { browser, page, errs } = await open(vp, { touch: true, ls: Object.assign({}, LS0, { 'xm:T-host:fl': 3 }) });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    // úsek 3.x: sloty gadgetů a věcí na let jsou odemčené (i po letu)
    await ev(() => { __t.k7day('2026-12-20'); __t.sec(8); __t.menu(); });
    // let s novou úrovní (oslava), konec letu nárazem; vrátí se, jakmile je obrazovka po letu
    // K11: lb = podstrčená odpověď žebříčku (přeskočení tří hráčů → v žebříčku vpravo můj řádek vyjede nahoru „jako v Kahootu“)
    const BRD = { all: [['Klára', 45210, 7], ['Host', 41020, 2], ['Tomáš', 40990, 5], ['Bára', 39800, 3], ['Ondra', 35120, 4], ['Eliška', 30200, 1]].map(([nm, sc, l], i) => ({ pos: i + 2, display_name: nm, score: sc, lvl: l, is_me: nm === 'Host' })) };
    const LBD = { rank: 3, rank_old: 6, new_best: true, best: 41020, total: 24, above: { name: 'Klára', score: 45210, pas: 1, yr: 2 }, passed: [{ name: 'Tomáš', score: 40990, pas: 1 }, { name: 'Bára', score: 39800, pas: 0 }], passed_n: 3 };
    const endUp = async (lb) => {
      await ev(([lb, b]) => { __t.lb(lb || null); __t.lbBoard(lb ? b : null); }, [lb || null, BRD]);
      await ev(() => {
        window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end');
        __t.k7do.set({ L: { lvl: 2, st: 24 } }); __t.set('norev', true); window.__god = true; __t.start();
        const M = __t.k7().M.m; M[0] = { k: 'g', s: 1, n: 5, d: 1, p: 0 }; M[1] = { k: 'g', s: 1, n: 6, d: 2, p: 0 };
        for (let i = 0; i < 60 * 4; i++) __t.step(1 / 60);
        __t.k5set({ gifts: 40 }); window.__god = false;
        for (let i = 0; i < 60 * 60 && __t.g().st === 'play'; i++) __t.step(1 / 60);
      });
      // K11: čekat na NOVOU obrazovku po letu (screen === 'end' platí ještě z minulého letu)
      await page.waitForFunction(() => __t.econ().screen === 'end' && __t.k7().last !== window.__k7p && !!document.getElementById('go') && ((e) => !!e && e !== window.__oe)(document.querySelector('.ak-end')), null, { timeout: 60000 });
      await ev(() => __t.lb(null));
    };
    const tapSel = async (sel) => {
      const b = await ev((sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, h = document.elementFromPoint(x, y); return { x, y, top: !!h && (h === e || e.contains(h)) }; }, sel);
      if (b) await page.touchscreen.tap(b.x, b.y);
      await page.waitForTimeout(350);
      return b;
    };
    const T = [
      ['Domů → menu hry', '#akHome', () => __t.econ().screen === 'menu' && !/index\.html/.test(location.href) && !!document.querySelector('.ak-menu')],
      ['Znovu', '#go', () => __t.g().st === 'play'],
      ['Mapa', '#mapB', () => !!document.querySelector('.mapw')],
      ['Obchod (se stavem konta)', '#shopO', () => __t.econ().screen === 'shop'],
      ['slot Náskok koupí na příští let', '[data-one=head]', () => !!document.querySelector('[data-one=head] .ak-sln') && +document.getElementById('sackN').textContent.replace(/\D/g, '') <= __t.econ().bank && document.querySelectorAll('.ak-end .ak-slot').length === 3],
      ['slot Gadget otevře obchod', '[data-gs]', () => __t.econ().screen === 'shop'],
      ['profil otevře kartu hráče', '.ak-end .ak-pn', () => !!document.querySelector('.k7card')],
      // K11: pohár, denní dárek a medaile po letu nahoře nejsou (jsou v menu); místo nich tlačítka při okně žebříčku
      ['přeskakování v žebříčku – Znovu', '#go', () => __t.g().st === 'play', 1],
      ['přeskakování v žebříčku – Obchod', '#shopO', () => __t.econ().screen === 'shop', 1],
      ['žebříček vpravo otevře velký žebříček', '#k11B', () => !!document.querySelector('.gybd'), 1],
    ];
    for (const [lab, sel, f, lb] of T)
      for (const [kdy, ms] of lb ? [['hned', 150], ['během přeskakování', 1100]] : [['hned', 150], ['při oslavě', 2700]]) {
        await endUp(lb ? LBD : null);
        await page.waitForTimeout(ms);
        const st = await ev(() => ({ up: !!document.querySelector('.k7up'), fly: document.querySelectorAll('.ak-fly').length, lb: __t.k11().lb }));
        const b = await tapSel(sel);
        const res = await ev('(' + f.toString() + ')()').catch(() => false);
        ok(n + ': po letu ' + kdy + ' – ' + lab + ' na první klepnutí', !!b && b.top && res && (!lb || (st.lb && st.lb.anim)), { b, st, url: page.url().split('/').pop(), scr: await ev(() => __t.econ().screen).catch(() => '?') });
        if (kdy === 'při oslavě' && lab === 'Znovu') ok(n + ': klepnutí šlo během oslavy nové úrovně', st.up, st);
        // zpět do výchozího stavu
        await ev(() => { const w = document.querySelector('.gybd, .mapw, .k7w'); if (w) w.remove(); window.__god = true; if (__t.g().st === 'play') __t.pause(true); __t.menu(); });
        await ev(() => { window.__god = false; });
      }
    // K11: žebříček vpravo – bez přeskočení stojí, bez dat klidný prázdný stav, s přeskočením můj řádek vyjede nad přeskočené
    {
      const pos = () => ev(() => { const r = [...document.querySelectorAll('.k11b .k11br')], me = document.querySelector('.k11b .k11br.me'), y = (e) => parseFloat((e.style.transform.match(/translateY\(([-\d.]+)px/) || [0, 0])[1]); return { lb: __t.k11().lb, n: r.length, y: me && y(me), rk: me && me.querySelector('.k11rk').textContent, below: me ? r.filter((e) => e !== me && y(e) > y(me)).sort((a, b) => y(a) - y(b)).map((e) => e.querySelector('.k11nm').textContent) : null, em: (document.querySelector('.k11bh em') || {}).textContent || '', be: !!document.querySelector('.k11be') }; });
      await ev((b) => __t.lbBoard(b), BRD);
      await endUp({ rank: 3, rank_old: 3, new_best: false, best: 41020, total: 24, passed: [], passed_n: 0 });
      await ev((b) => __t.lbBoard(b), BRD);
      await page.waitForTimeout(1500);
      const B0 = await pos();
      await endUp(null);
      await page.waitForTimeout(600);
      const B1 = await pos();
      ok(n + ': žebříček vpravo bez přeskočení jen stojí (můj řádek, žádný posun); bez dat klidný prázdný stav', B0.lb && B0.lb.st === 'ok' && !B0.lb.anim && B0.lb.from === B0.lb.me && B0.n >= 3 && B1.lb.st === 'empty' && B1.be, [B0, B1]);
      await endUp(LBD);
      await page.waitForTimeout(350);
      const A0 = await pos();
      await page.waitForTimeout(2600);
      const A1 = await pos();
      ok(n + ': při přeskočení začne můj řádek pod přeskočenými se starým pořadím a vyjede nahoru', A0.lb.anim && A0.rk === '6.' && A0.y > A1.y && A0.lb.from > A0.lb.me, [A0, A1]);
      ok(n + ': po dosednutí 3. místo, přeskočení pod ním ve správném pořadí (na telefonu 3 řádky), štítek „+3 příčky“', A1.rk === '3.' && A1.lb.done && A1.below.join() === ['Tomáš', 'Bára', 'Ondra'].slice(0, A1.n - 2).join() && /\+3/.test(A1.em), A1);
      // nic nezasahuje do spodní řady tlačítek (žebříček, sloty, mise, výsledek)
      const O = await ev(() => {
        const st = document.querySelector('.ak-st'), m = st.style.transform || getComputedStyle(st).transform;
        // porovnává se v souřadnicích plochy 1280×720 (offsetTop/Height), aby to platilo i otočeně
        const top = (e) => { let y = 0, x = e; while (x && x !== st) { y += x.offsetTop; x = x.offsetParent; } return y; };
        const rowTop = Math.min(...[...document.querySelectorAll('.ak-row button')].map(top));
        // K18: žebříček je svisle vystředěný posunem translateY(-50 %), offsetTop posun nezná
        const ty = (e) => { const t = getComputedStyle(e).transform; return t && t !== 'none' ? new DOMMatrix(t).m42 : 0; };
        return [...document.querySelectorAll('.k11b, .ak-slots, .k11rc, .k11c')].map((e) => [e.className, Math.round(top(e) + ty(e) + e.offsetHeight), rowTop]).filter((q) => q[1] > q[2] - 8);
      });
      ok(n + ': žebříček, sloty, mise ani výsledek nezasahují do spodní řady', O.length === 0, O);
      await ev(() => { __t.lbBoard(null); __t.menu(); });
    }
    // K9: po letu není šipka zpět ani pytel nahoře; Domů a Mapa jsou malé čtverce vlevo od Znovu, Obchod vpravo
    await endUp();
    const L9 = await ev(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const g = r('#go'), h = r('#akHome'), m = r('#mapB'), o = r('#shopO'), y = g.height > g.width, c = (b) => (y ? b.y + b.height / 2 : b.x + b.width / 2), L = (b) => Math.max(b.width, b.height); return { back: !!document.querySelector('.ak-end .ak-back'), bag: !!document.querySelector('#shopB, .ak-bag'), sq: Math.abs(h.width - h.height) < 2 && Math.abs(m.width - m.height) < 2, ord: c(h) < c(m) && c(m) < c(g) && c(g) < c(o), num: /\d/.test(document.getElementById('sackN').textContent) && L(o) > L(m) }; });
    ok(n + ': po letu bez šipky a pytle; Domů · Mapa · Znovu · Obchod s číslem', !L9.back && !L9.bag && L9.sq && L9.ord && L9.num, L9);
    await ev(() => __t.menu());
    // z menu hry šipka zpět dál vede ze hry ven (jako dosud)
    ok(n + ': šipka zpět v menu vede ze hry ven', await ev(() => { const a = document.querySelector('.ak-menu .ak-back'); return !!a && a.tagName === 'A' && /index\.html$/.test(a.getAttribute('href')); }));
    await browser.close();
  }
  // ---------------- K9) klepací plocha každého tlačítka v menu a po letu aspoň 44 px na telefonu (měří se skutečný zásah
  // elementFromPoint od středu tlačítka do stran, takže se počítá i neviditelné rozšíření ::after a překrytí sousedem)
  for (const [n, vp] of [['tl', { width: 844, height: 390 }], ['sm', { width: 667, height: 375 }], ['tp', { width: 390, height: 844 }]]) {
    // K19: karta zámku otáčení (jen 390×844 otočeně) je okno přes menu; tady vypnutá, její tlačítka měří test19.js (ikona zůstává)
    const { browser, page, errs } = await open(vp, { touch: true, ls: Object.assign({}, LS0, { 'xm:T-host:fl': 3, 'xm:T-host:rotno': 1 }) });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    const hit = () => ev(() => {
      const bad = [];
      for (const e of document.querySelectorAll('.ak-st button, .ak-st a, .ak-st .k7tap')) {
        if (!e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') continue;
        const b = e.getBoundingClientRect(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        const inE = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); };
        if (!inE(cx, cy)) { bad.push([e.id || e.className.baseVal || e.className, 'střed zakrytý']); continue; }
        const ext = (dx, dy) => { let k = 0; while (k < 120 && inE(cx + dx * (k + 0.5), cy + dy * (k + 0.5))) k += 0.5; return k; };
        const w = ext(1, 0) + ext(-1, 0), h = ext(0, 1) + ext(0, -1);
        if (Math.min(w, h) < 43.5) bad.push([e.id || e.className, Math.round(w), Math.round(h)]);
      }
      return bad;
    });
    await ev(() => { __t.k7day('2026-12-20'); __t.sec(8); __t.menu(); });
    const bm = await hit();
    ok(n + ': menu – každé tlačítko má klepací plochu aspoň 44 px', bm.length === 0, bm);
    await ev(() => { window.__k7p = __t.k7().last; window.__oe = document.querySelector('.ak-end'); __t.set('norev', true); window.__god = false; __t.start(); for (let i = 0; i < 60 * 60 && __t.g().st === 'play'; i++) __t.step(1 / 60); });
    await page.waitForFunction(() => __t.econ().screen === 'end' && !!document.getElementById('go'), null, { timeout: 60000 });
    await page.waitForTimeout(5500);
    const be = await hit();
    ok(n + ': po letu – každé tlačítko má klepací plochu aspoň 44 px', be.length === 0, be);
    await browser.close();
  }
  // ---------------- 10) postava v menu a velký náhled v obchodě: plamen ani čepice se neuříznou o okraj plátna
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: Object.assign({}, LS0, { 'xm:T-host:fl': 3, 'xm:T-host:best': 420000 }) });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    // okraj plátna (2 px) musí zůstat průhledný po celou dobu animace (~1,5 s)
    const edge = (id) => ev(async (id) => {
      let hit = 0;
      for (let k = 0; k < 30; k++) {
        const c = document.getElementById(id); if (!c) return -1;
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height;
        for (let x = 0; x < W; x++) for (const y of [0, 1, H - 2, H - 1]) if (d[(y * W + x) * 4 + 3] > 30) hit++;
        for (let y = 0; y < H; y++) for (const x of [0, 1, W - 2, W - 1]) if (d[(y * W + x) * 4 + 3] > 30) hit++;
        await new Promise((r) => setTimeout(r, 50));
      }
      return hit;
    }, id);
    await ev(() => { __t.sec(5); __t.menu(); });
    ok('menu: postava s plamenem se celá vejde do plátna', (await edge('ech')) === 0);
    const bad = [];
    let nPv = 0;
    // K17: velký náhled je celá kombinace (postava + pohon + stopa), proto se projdou i stopy (11 + 7 + 7 kusů)
    for (const tb of ['char', 'rocket', 'trail']) {
      await ev((tb) => { __t.k4do.shop('char'); const b = document.querySelector('.sh-sb[data-t="' + tb + '"]'); if (b) b.click(); }, tb);
      const n = await ev(() => (document.getElementById('pv') ? document.querySelectorAll('.sh-grid .sh-cd').length : 0));
      nPv += n;
      for (let i = 0; i < n; i++) {
        await ev((i) => document.querySelectorAll('.sh-grid .sh-cd')[i].click(), i);
        const e = await edge('pv');
        if (e) bad.push([tb, await ev((i) => document.querySelectorAll('.sh-grid .sh-cd')[i].dataset.i, i), e]);
      }
    }
    ok('obchod: velký náhled (postavy, pohony i stopy) bez uříznutého plamene a čepice', nPv >= 20 && bad.length === 0, [nPv, bad]);
    await browser.close();
  }
  const pe = errsAll.flat();
  console.log(nOk + ' OK, ' + nBad + ' FAIL; chyby na stránce: ' + JSON.stringify(pe));
  process.exit(nBad || pe.length ? 1 : 0);
})();
