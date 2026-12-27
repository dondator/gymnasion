// K12: medaile (K92: 7 roků + 8 výzev + 9 řad po 5 stupních = 60) a moje statistiky. node test12.js
// Počítadla za let (i pád na konkrétní překážku), medaile právě jednou se správnou odměnou, navazující stupně, jednorázový
// převod starých odznaků a výkonů, achHas a příznaky, statistiky ukazují správná čísla, okna se vejdou a nic nepřetéká
// (1280×720, 844×390, 667×375, otočeně 390×844; písmo aspoň ~12,5 px na obrazovce). Obrázky oken do $OUT (k12-*.png).
const { open } = require('./h.js');
const OUT = process.env.OUT || require('os').tmpdir();
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:best': 5000, 'xm:T-host:bank': 1000 };
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else nBad++; console.log((c ? 'OK ' : 'FAIL ') + t + (c ? '' : ' ' + JSON.stringify(x))); };
// let v bezpečí (god) a pak náraz do zadané překážky přímo před Santou: kind = 'ic' | 'ch' | 'cc' | 'ball' | 'lc'
const flyCrash = (page, sec, kind, js) => page.evaluate(([sec, kind, js]) => {
  __t.set('norev', true); window.__god = true; __t.start();
  for (let i = 0; i < 60 * sec; i++) __t.step(1 / 60);
  if (js) new Function(js)();
  const G = __t.g();
  __t.k5set({ obs: [], nextObs: 1e9, nextBall: 1e9 });
  window.__k6.g().lcs.length = 0;
  if (kind === 'ball') G.balls.push({ w: 0, y: G.y, x: G.PX + 60, fired: true });
  else if (kind === 'lc') window.__k6.g().lcs.push({ x: G.PX + 30, y: G.y, len: 200, a: 0, lit: 1, st: 2, gone: false, ph: 0, sd: 1 });
  else if (kind) __t.k5set({ obs: [{ k: kind, x: G.PX + 40, y: G.y, len: 220, a: Math.PI / 2, spin: 0, min: 999 }], nextObs: 1e9, nextBall: 1e9 });
  window.__god = false;
  for (let i = 0; i < 60 * 30 && __t.g().st === 'play'; i++) { __t.hold(false); __t.step(1 / 60); }
  return { st: __t.g().st, t: __t.g().t };
}, [sec, kind || '', js || '']);
(async () => {
  const errsAll = [];
  // ---------------- 1) jednorázový převod starých dat
  {
    const old = Object.assign({}, LS0, { 'xm:T-host:pas': 2, 'xm:T-host:fl': 30, 'xm:T-host:bank': 1000, 'xm:T-host:bdg': { p1: 1, g100: 1, gold: 1 }, 'xm:T-host:k7ach': { ch1: '2026-12-10', lv5: '2026-12-11' }, 'xm:T-host:k7lv': { lvl: 6, st: 3, tot: 150 } });
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: old });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    const A = await ev(() => ({ K: __t.k12(), bank: __t.econ().bank, ls: Object.keys(localStorage).filter((k) => /:(bdg|k7ach|med|stat)$/.test(k)).sort() }));
    ok('K92: 60 medailí v jednom seznamu (7 roků + 8 výzev + 9 řad po 5), prahy i odměny rostou', A.K.meds.every((m) => m.t.every((x, i) => !i || (x > m.t[i - 1] && m.r[i] > m.r[i - 1])) && m.t.length === m.r.length) && A.K.N === 60 && A.K.meds.length === 24 && A.K.meds.filter((m) => m.t.length === 5).length === 9, A.K.meds.map((m) => m.id));
    { const Y = A.K.meds.slice(0, 7); ok('K92: roky 1 až 7 v pořadí, odměny 3 000 až 25 000 rostou s rokem, každá víc než 2 500 za dokončení roku v letu', Y.map((m) => m.n).join() === 'Rok 1,Rok 2,Rok 3,Rok 4,Rok 5,Rok 6,Rok 7' && Y.map((m) => m.r[0]).join() === '3000,5000,8000,12000,16000,20000,25000' && Y.map((m) => m.t[0]).join() === '1,2,3,4,5,6,7' && Y.map((m) => m.id).join() === 'home,yr1,yr2,yr3,yr4,yr6,yr5', Y); }
    ok('K92: konce pasáží roku 1 (p1 až p3) už medaile nejsou', !A.K.meds.some((m) => /^p\d$/.test(m.id)));
    ok('staré klíče odznaků a výkonů smazány, nové uloženy', A.ls.join() === 'xm:T-host:med,xm:T-host:stat', A.ls);
    ok('převod: starý odznak „Les za námi“ jen označen (bez odměny)', A.K.M.got.p1 === 'old', A.K.M.got);
    // Světla města hráč splnil, ale odměnu nikdy nedostal → teď ji dostane; úroveň 6 dá bronz úrovně (300)
    ok('převod: starý odznak je rovnou vyzvednutý (K92: do počtu se už nepočítá), úroveň 5 čeká na vyzvednutí (bez dárků)', A.K.M.clm.p1 === 'old' && !A.K.M.got.p2 && !!A.K.M.got.lv1 && !A.K.M.clm.lv1 && A.bank === 1000 && A.K.n === 0 && A.K.wait.join() === 'lv1', { bank: A.bank, M: A.K.M, w: A.K.wait });
    const Cl = await ev(() => { const b0 = __t.econ().bank, r1 = __t.k12do.medClaim('lv'), r2 = __t.k12do.medClaim('lv'), r3 = __t.k12do.medClaim('p1'); return { r1, r2, r3, d: __t.econ().bank - b0, n: __t.k12().n }; });
    ok('vyzvednutí připíše odměnu právě jednou (podruhé 0, starý odznak 0)', Cl.r1 === 300 && Cl.r2 === 0 && Cl.r3 === 0 && Cl.d === 300 && Cl.n === 1, Cl);
    A.K = await ev(() => __t.k12());
    ok('převod: počet letů převzat (30), ostatní počítadla od nuly', A.K.S.fl === 30 && A.K.S.g === 0 && A.K.S.near === 0, A.K.S);
    // znovu načíst stránku (h.js při načtení znovu vloží staré klíče i konto 1000): převod se nezopakuje a nic se neudělí podruhé
    await page.reload(); await page.waitForTimeout(900);
    const B = await ev(() => ({ K: __t.k12(), bank: __t.econ().bank }));
    ok('po znovunačtení nic dvakrát', B.bank === 1000 && JSON.stringify(B.K.M.got) === JSON.stringify(A.K.M.got), { a: A.bank, b: B.bank, g: B.K.M.got });
    // kód uložení s postupem: příběhové medaile se jen označí
    const C = await ev(() => { __t.k12do.set({ got: {}, clm: {} }); __t.sec(12); const b0 = __t.econ().bank; __t.k12do.medSilent(); const M = __t.k12().M; return { g: M.got, c: M.clm, b: __t.econ().bank - b0, w: __t.k12().wait }; });
    ok('načtený postup (medSilent): medaile za rok 1 rovnou vyzvednutá bez odměny', C.g.home === 'old' && C.c.home === 'old' && !C.g.p1 && C.b === 0 && C.w.length === 0, C);
    await browser.close();
  }
  // ---------------- 1b) K92: převod stávajícího hráče (uložení v2 se starými medailemi) – nic dvakrát, nic nepropadne
  {
    // dokončené roky 1 až 3 (yr = 4); vyzvednuto: Les, Santa je doma (1 000), Další roky bronz (2 000); čekají: Světla města, Nad oblaky, Další roky stříbro
    const med = { v: 2, got: { p1: 'a', p2: 'a', p3: 'a', home: 'a', yr1: 'a', yr2: '2026-12-20' }, clm: { p1: 'a', home: 'a', yr1: 'a' } };
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: Object.assign({}, LS0, { 'xm:T-host:pas': 4, 'xm:T-host:sec': 12, 'xm:T-host:yr': 4, 'xm:T-host:y16': 1, 'xm:T-host:y27': 1, 'xm:T-host:yck': [0, 0], 'xm:T-host:fl': 20, 'xm:T-host:bank': 1000, 'xm:T-host:med': med }) });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    const A = await ev(() => { __t.menu(); const K = __t.k12(); return { bank: __t.econ().bank, M: K.M, n: K.n, w: K.wait, lv: K.meds.slice(0, 7).map((m) => m.lv).join(''), say: (document.querySelector('.n8say, .n8t') || {}).textContent || document.body.textContent.includes('Za dřívější medaile') }; });
    ok('K92 převod: nevyzvednuté konce pasáží (400 + 600) se vyplatí samy a jednou', A.bank === 2000 && !!A.M.clm.p2 && !!A.M.clm.p3 && A.M.v === 3, A);
    ok('K92 převod: vyzvednuté Santa je doma a Další roky bronz = vyzvednuté Rok 1 a Rok 2; splněný Rok 3 čeká', A.n === 2 && A.lv === '1110000' && A.w.join() === 'yr2' && !!A.M.clm.home && !!A.M.clm.yr1, A);
    ok('K92 převod: hráč se o doplatku dozví (hláška v menu)', !!A.say, A.say);
    const B = await ev(() => { const b0 = __t.econ().bank, D = __t.k12do; return { home: D.medClaim('home'), yr1: D.medClaim('yr1'), yr2: D.medClaim('yr2'), yr2b: D.medClaim('yr2'), d: __t.econ().bank - b0, n: __t.k12().n, f: __t.k12().flags.join() }; });
    ok('K92 převod: vyzvednutý rok se podruhé neplatí, čekající Rok 3 dá novou odměnu 8 000 jednou', B.home === 0 && B.yr1 === 0 && B.yr2 === 8000 && B.yr2b === 0 && B.d === 8000 && B.n === 3, B);
    ok('K92 převod: Zombík (rok 3) platí dál', /zombie/.test(B.f) && !/goldSanta/.test(B.f), B.f);
    await page.reload(); await page.waitForTimeout(900);
    const C = await ev(() => { __t.menu(); return { bank: __t.econ().bank, M: __t.k12().M }; });
    ok('K92 převod: po znovunačtení (staré uložení znovu vložené) zase jen jednou', C.bank === 2000 && C.M.v === 3, C);
    // rok 6 dřív medaili neměl: kdo ho má za sebou, může si ji vyzvednout; rok 7 má staré id yr5
    const D = await ev(() => { __t.k12do.set({ got: { home: '2026-12-20', yr1: '2026-12-20', yr2: '2026-12-20', yr3: '2026-12-20', yr4: '2026-12-20', yr5: '2026-12-20' }, clm: { home: 'a', yr1: 'a', yr2: 'a', yr3: 'a', yr4: 'a', yr5: 'a' } }); __t.set('yr', 8); __t.k12do.medCheck(null, false); const w = __t.k12().wait.join(), b0 = __t.econ().bank, r = __t.k12do.medClaim('yr6'); return { w, r, d: __t.econ().bank - b0, n: __t.k12().n, lv: __t.k12().meds.slice(0, 7).map((m) => m.lv).join(''), f: __t.k12().flags.join() }; });
    ok('K92: hráč po roce 7 má roky vyzvednuté, nový Rok 6 si vyzvedne (20 000), zlatý Santa platí', D.w === 'yr6' && D.r === 20000 && D.d === 20000 && D.n === 7 && D.lv === '1111111' && /goldSanta/.test(D.f) && /zombie/.test(D.f), D);
    await browser.close();
  }
  // ---------------- 2) počítadla za let, pády, medaile za letu i po letu
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0 });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    await ev(() => { __t.k7day('2027-01-04'); __t.menu(); });
    const s0 = await ev(() => JSON.parse(JSON.stringify(__t.k12().S)));
    const r = await flyCrash(page, 12, 'ic', '__t.k5set({ gifts: 40 }); const N = __t.k5().N; N.near = 3; N.row = 2; N.del = 4; N.pu = 1;');
    const A = await ev(() => ({ S: __t.k12().S, gb: __t.gb(), F: __t.k7().last.F, top: __t.k12do.statTop(__t.k12().S.dth, __t.k12().dthN) }));
    ok('let skončil nárazem', r.st === 'dead', r);
    ok('počet letů +1, čas ve vzduchu = délka letu', A.S.fl === s0.fl + 1 && Math.abs(A.S.air - A.F.t) < 0.01 && A.S.lng === A.F.t && A.F.t > 11, { S: A.S, t: A.F.t });
    ok('dárky celkem a nejvíc v letu = dárky z letu do pytle', A.S.g === A.gb.gEarn && A.S.gMx === A.gb.gEarn && A.gb.gEarn >= 40, { S: A.S.g, e: A.gb.gEarn });
    ok('komíny, těsné průlety, řady, bonusy z letu', A.S.del === 4 && A.S.near === 3 && A.S.row === 2 && A.S.pu === 1 && A.S.delMx === 4, A.S);
    ok('pád na rampouch v lese se zapíše (ic0 = Rampouch)', A.S.dth.ic0 === 1 && Object.keys(A.S.dth).length === 1 && A.top[0] === 'Rampouch' && A.top[1] === 1, A.S.dth);
    ok('nejčastější postava se počítá', A.S.chr.santa === 1 || Object.values(A.S.chr).reduce((a, b) => a + b, 0) === 1, A.S.chr);
    await flyCrash(page, 3, 'ball');
    await flyCrash(page, 3, 'ch');
    await flyCrash(page, 3, 'ch');
    const B = await ev(() => ({ S: __t.k12().S, top: __t.k12do.statTop(__t.k12().S.dth, __t.k12().dthN) }));
    ok('pád na sněhovou kouli a komín, nejčastější = Komín (2×)', B.S.dth.ball0 === 1 && B.S.dth.ch === 2 && B.top[0] === 'Komín' && B.top[1] === 2 && B.S.fl === s0.fl + 4, B.S.dth);
    // K14: let se zlatým dárkem a sebraným bonusem – Celkem i Nejvíc v letu se zapíšou a okno je ukáže ve správných sloupcích
    const g0 = await ev(() => JSON.parse(JSON.stringify(__t.k12().S)));
    await flyCrash(page, 3, 'ic', "const G = __t.g(); __t.k5set({ prs: [{ x: G.PX + 16, y: G.y, c: 1, r: 99, z: G.zi, gold: 1 }], rows: { 99: { n: 1, got: 0, dead: false } } }); G.pus.push({ x: G.PX + 16, y: G.y, k: 'mag' }); for (let i = 0; i < 40; i++) __t.step(1 / 60);");
    const g1 = await ev(() => JSON.parse(JSON.stringify(__t.k12().S)));
    ok('let se zlatým dárkem a bonusem: zlaté +1 a bonusy +1 celkem, nejvíc v letu aspoň 1', g1.gold === g0.gold + 1 && g1.goldMx >= 1 && g1.pu === g0.pu + 1 && g1.puMx >= 1, { g0, g1 });
    const gT = await ev(async () => { __t.menu(); __t.k7do.card(); document.querySelector('.k12sb').click(); await new Promise((r) => setTimeout(r, 150)); const rw = [...document.querySelectorAll('.k12w2 .k12sr')].map((r) => [...r.children].map((c) => c.textContent.replace(/\s+/g, ' ').trim())); document.querySelector('.k7w').remove(); return rw; });
    const rowOf = (n) => gT.find((r) => r[0] === n) || [];
    ok('statistiky: každý řádek sbírání má Celkem i Nejvíc v letu (zlaté dárky a bonusy už nespadnou do druhého sloupce)', gT.length === 7 && /celkem/i.test(gT[0][1]) && /nejvíc/i.test(gT[0][2]) && gT.slice(1).every((r) => r.length === 3) && rowOf('Zlaté dárky')[1] === String(g1.gold) && rowOf('Zlaté dárky')[2] === String(g1.goldMx) && rowOf('Sebrané bonusy')[1] === String(g1.pu) && rowOf('Sebrané bonusy')[2] === String(g1.puMx), gT);
    // medaile za letu: dárky celkem 3 990 + let s 40 dárky → bronz Dárky celkem; hláška v letu s dárkem, odměna až po letu
    await ev(() => __t.k12do.set({ S: { g: 3990 } }));
    const C = await page.evaluate(() => {
      __t.set('norev', true); window.__god = true; __t.start();
      for (let i = 0; i < 60 * 2; i++) __t.step(1 / 60);
      __t.k5set({ gifts: 40 });
      for (let i = 0; i < 60; i++) __t.step(1 / 60);
      const q = __t.k7().q.slice(), b = __t.econ().bank, got = !!__t.k12().M.got.gt1;
      window.__god = false;
      for (let i = 0; i < 60 * 60 && __t.g().st === 'play'; i++) __t.step(1 / 60);
      return { q, b0: b, got0: got, got: __t.k12().M.got.gt1, b1: __t.econ().bank, earn: __t.gb().gEarn, gold: __t.gg().GG.goldG || 0, bdg: __t.k7().last && window.__t.k12().nw };
    });
    ok('za letu: hláška „Nová medaile: Dárky celkem – Bronz“, medaile ještě nesplněná', C.q.some((x) => x.med && /^Nová medaile: Dárky celkem – Bronz$/.test(x.txt)) && !C.got0, C.q);
    const Cw = await ev(() => ({ w: __t.k12().wait, last: __t.k7().last }));
    ok('po letu: medaile splněná, ale dárky se nepřipíšou (čeká na vyzvednutí)', !!C.got && Cw.w.includes('gt1') && C.b1 - C.b0 === C.earn + C.gold + (Cw.last.gifts || 0), { C, w: Cw.w, last: Cw.last }); // zlatý dárek (50) může v letu náhodou přijít
    const Cc = await ev(() => { const b0 = __t.econ().bank; return [__t.k12do.medClaim('gt'), __t.k12do.medClaim('gt'), __t.econ().bank - b0]; });
    ok('vyzvednutí Dárky celkem: +150 právě jednou', Cc[0] === 150 && Cc[1] === 0 && Cc[2] === 150, Cc);
    const E = await page.evaluate(() => { __t.set('norev', true); window.__god = true; __t.start(); __t.k5set({ gifts: 60 }); for (let i = 0; i < 30; i++) __t.step(1 / 60); window.__god = false; for (let i = 0; i < 60 * 60 && __t.g().st === 'play'; i++) __t.step(1 / 60); return { q: __t.k7().q, got: __t.k12().M.got }; });
    ok('další let: tatáž medaile se neohlásí ani neudělí znovu', !Object.keys(E.got).some((k) => k === 'gt1' && E.got[k] !== C.got) && !(E.q || []).some((x) => x.med && /Dárky celkem/.test(x.txt)), E);
    // stupně navazují: přeskočení všech prahů naráz dá všechny tři stupně, odměna = součet, a jen jednou
    const F = await ev(() => { const b0 = __t.econ().bank; __t.k12do.set({ S: { near: 5000 } }); const r1 = __t.k12do.medCheck(null, false); const r2 = __t.k12do.medCheck(null, false); const d0 = __t.econ().bank - b0; const c1 = __t.k12do.medClaim('nr'), c2 = __t.k12do.medClaim('nr'); const m = __t.k12().meds.find((x) => x.id === 'nr'); return { r1, r2, d0, c1, c2, lv: m.lv, d: __t.econ().bank - b0, got: __t.k12().M.got }; });
    ok('řada: první 3 stupně naráz (5 000 průletů = i ametyst), splnění nic nepřipíše, vyzvednutí 150 + 800 + 3 000 + 4 500 jednou', F.r1 === 8450 && F.r2 === 0 && F.d0 === 0 && F.c1 === 8450 && F.c2 === 0 && F.lv === 4 && F.d === 8450 && F.got.nr4 && !F.got.nr5 && F.got.nr1 && F.got.nr2 && F.got.nr3, F);
    const G = await ev(() => { __t.k12do.set({ S: { row: 600 } }); __t.k12do.medCheck(null, false); const m = __t.k12().meds.find((x) => x.id === 'rw'); return { lv: m.lv, got: __t.k12().M.got }; });
    ok('řada: 600 celých řad = bronz + stříbro, zlato ne', G.lv === 2 && G.got.rw1 && G.got.rw2 && !G.got.rw3, G);
    // achHas se starými id a příznaky
    const H = await ev(() => { __t.k7do.set({ L: { lvl: 10, st: 0 } }); __t.k12do.medCheck(null, false); __t.sec(12); __t.k12do.medCheck(null, false); const D2 = __t.k12do; return { a: ['lv5', 'lv10', 'lv20', 'ch1', 'home', 'nic', 'lv2'].map((x) => D2.achHas(x)), f: __t.k12().flags }; });
    // achHas platí už při splnění (bez vyzvednutí)
    ok('achHas: lv5, lv10 ano, lv20 ne, kapitoly a Santa doma ano, neznámé ne, nová id', H.a.join() === 'true,true,false,true,true,false,true', H.a);
    ok('Santa doma (rok 1) ještě nedá Zombíka ani zlatého Santu', !H.f.includes('zombie') && !H.f.includes('goldSanta'), H.f);
    // útrata v obchodě (vrácení věci odečte)
    const I = await ev(() => { __t.bank(5000); const s0 = __t.k12().S.spent; __t.k4do.oneBuy('head'); const s1 = __t.k12().S.spent; __t.k4do.oneBack('head'); return [s0, s1, __t.k12().S.spent]; });
    ok('utracené dárky: nákup přičte, vrácení odečte', I[1] - I[0] === 80 && I[2] === I[0], I);
    // K46: Série dní 3 / 7 / 14 / 30 / 60 dní, legendární pohon (ametyst) za 30 dní
    const Q = await ev(() => { const m = __t.k12().meds.find((x) => x.id === 'st'); __t.k7do.set({ Y: { best: 29 } }); __t.k12do.medCheck(null, false); const f29 = __t.k12().flags.includes('legRocket'); __t.k7do.set({ Y: { best: 30 } }); __t.k12do.medCheck(null, false); return { t: m.t, f29, f30: __t.k12().flags.includes('legRocket') }; });
    ok('Série dní: stupně 3 / 7 / 14 / 30 / 60, legendární pohon až za 30 dní', Q.t.join() === '3,7,14,30,60' && !Q.f29 && Q.f30, Q);
    // K98: Zombík = domů v roce 5, zlatý Santa = všech 8 výzev; dřívější zisk platí dál (medaile do 27. 12.)
    const YF = await ev(() => { const r = {}; __t.k7day('2027-01-05'); for (const y of [3, 4, 5, 6]) { __t.k12do.set({ got: {}, clm: {} }); __t.set('yr', y); __t.k12do.medCheck(null, false); r[y] = __t.k12().flags.filter((f) => /zombie|goldSanta/.test(f)).join(); } const V = __t.k12().meds.filter((m) => /^v/.test(m.id)).map((m) => m.id), G = (ids, d) => { __t.k12do.set({ got: Object.fromEntries(ids.map((i) => [i, d])), clm: {} }); return __t.k12().flags.filter((f) => /zombie|goldSanta/.test(f)).join(); };
      r.n = V.length; r.v7 = G(V.slice(1), '2027-01-05'); r.v8 = G(V, '2027-01-05'); r.st3 = G(['yr2'], '2026-12-27'); r.st5 = G(['yr2', 'yr4'], '2026-12-20'); r.no3 = G(['yr2'], '2026-12-28'); __t.set('yr', 2); return r; });
    ok('K98 kusy za výkon: Zombík za rok 5, zlatý Santa za všech 8 výzev (ne za rok 5)', YF[4] === '' && YF[5] === '' && YF[6] === 'zombie' && YF.n === 8 && YF.v7 === '' && YF.v8 === 'goldSanta', YF);
    ok('K98 kdo je má za dřívější podmínku, tomu zůstanou', YF.st3 === 'zombie' && YF.st5 === 'zombie,goldSanta' && YF.no3 === '', YF);
    const P = await ev(() => __t.k12().pub);
    ok('statPublic: jen základ (jméno, úroveň, série, rekord, nejdál, postava)', Object.keys(P).sort().join() === 'best,char,far,lvl,name,streak' && P.lvl === 10, P);
    await browser.close();
  }
  // ---------------- 2a) K46: Pytel navíc zdvojnásobí dárky do konta, ale ne „nejvíc v letu“ (medaile Dárky v jednom letu)
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0 });
    errsAll.push(errs);
    const R = [];
    for (const gad of [null, 'bag2']) R.push(await page.evaluate((gad) => {
      const T = window.__t; T.set('norev', true); T.set('gad', gad); T.k12do.set({ S: { g: 0, gMx: 0 }, got: {}, clm: {} });
      window.__god = true; T.start(); for (let i = 0; i < 30; i++) T.step(1 / 60);
      T.k5set({ gifts: 450, prs: [], obs: [], nextObs: 1e9, nextBall: 1e9 }); T.n8die();
      const K = T.k12(), gb = T.gb(); return { g: K.S.g, gMx: K.S.gMx, bag: gb.bag, earn: gb.gEarn, v: K.meds.find((m) => m.id === 'g1').v };
    }, gad));
    const [a, b] = R;
    ok('nejvíc dárků v letu: s Pytlem navíc i bez něj stejné číslo, do konta a Dárky celkem dvojnásobek', a.gMx >= 450 && a.gMx === b.gMx && b.v === b.gMx && a.bag === 0 && b.bag === b.gMx && b.earn === 2 * b.gMx && b.g === b.earn, R);
    await browser.close();
  }
  // ---------------- 2b) K46: uložení podle starých prahů – stupeň se přepočítá, vyzvednutá odměna zůstane a podruhé se neplatí
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: Object.assign({}, LS0, { 'xm:T-host:med': { v: 1, got: { g11: 'a', g12: 'a', fl1: 'a', p1: 'a' }, clm: { g11: 'a', g12: 'a', p1: 'a' } }, 'xm:T-host:stat': { v: 1, gMx: 520, fl: 80 } }) });
    errsAll.push(errs);
    const R = await page.evaluate(() => { __t.menu(); const K = __t.k12(), lv = K.meds.find((m) => m.id === 'g1').lv, b0 = __t.econ().bank; __t.k12do.set({ S: { gMx: 900 } }); __t.k12do.medCheck(null, false); const w = __t.k12().wait, r = __t.k12do.medClaim('g1'), lv2 = __t.k12().meds.find((m) => m.id === 'g1').lv; return { lv, n: K.n, w0: K.wait, w, r, lv2, d: __t.econ().bank - b0, p1: !!K.M.got.p1 }; });
    ok('staré stříbro za 520 dárků = nově bronz; po 900 zase stříbro bez druhé odměny; příběh a čekající bronz zůstanou', R.lv === 1 && R.lv2 === 2 && R.r === 0 && R.d === 0 && R.n === 1 && R.w0.join() === 'fl1' && R.p1, R);
    await browser.close();
  }
  // ---------------- 3) okna: čísla ve statistikách, tlačítko medailí (K92: v menu jen ikona s tečkou, počet x/60 v okně), rozložení ve 4 velikostech
  const VP = { pc: [1280, 720], tl: [844, 390], sm: [667, 375], tp: [390, 844] };
  const SET = {
    S: { fl: 1234, air: 4 * 3600 + 5 * 60, lng: 187, g: 54321, gMx: 312, del: 1500, delMx: 31, near: 820, nearMx: 19, row: 410, rowMx: 15, gold: 12, goldMx: 2, pu: 345, puMx: 6, ms: [101, 52, 17], spent: 98765, rev: 9, chr: { santa: 3, elf: 40 }, dth: { ic0: 30, ic3: 15, ch: 40, lt: 2 }, win: 3 },
  };
  for (const n of Object.keys(VP)) {
    const [w, h] = VP[n], touch = n !== 'pc';
    const { browser, page, errs } = await open({ width: w, height: h }, { touch, ls: LS0 });
    errsAll.push(errs);
    const ev = (f, a) => page.evaluate(f, a);
    // kontrola přetečení: každý prvek okna uvnitř panelu, texty nejsou uříznuté, panel celý na obrazovce, písmo dost velké
    const fit = () => ev(() => {
      const p = document.querySelector('.k7w .k7p'), P = p.getBoundingClientRect(), bad = [];
      const sc = P.width > P.height ? P.width / p.offsetWidth : P.height / p.offsetWidth;
      if (P.left < -1 || P.top < -1 || P.right > innerWidth + 1 || P.bottom > innerHeight + 1) bad.push(['panel mimo obrazovku', P]);
      let minF = 99;
      p.querySelectorAll('*').forEach((e) => {
        const r = e.getBoundingClientRect();
        if (!r.width || e.closest('.svx')) return;
        if (r.left < P.left - 2 || r.right > P.right + 2 || r.top < P.top - 2 || r.bottom > P.bottom + 2) bad.push(['mimo panel', e.className.baseVal != null ? 'svg' : e.className, e.textContent.slice(0, 20)]);
        if (e.children.length === 0 && e.textContent.trim() && !(e instanceof SVGElement)) {
          if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === 'hidden') bad.push(['uříznuto', e.className, e.textContent]);
          minF = Math.min(minF, parseFloat(getComputedStyle(e).fontSize) * sc);
        }
      });
      // K92: popis medaile smí na dva řádky, ale nesmí být oříznutý, vylézt z karty ani zasáhnout do řádku s odměnou
      p.querySelectorAll('.k12c').forEach((c) => {
        const C = c.getBoundingClientRect(), q = c.querySelector('.k12q'), pr = c.querySelector('.k12p'), nm = c.querySelector('.k12n'), Q = q.getBoundingClientRect(), rot = innerHeight > innerWidth;
        const lo = (r) => (rot ? -r.left : r.bottom), hi = (r) => (rot ? -r.right : r.top);
        const rg = document.createRange(); rg.selectNodeContents(q); const ln = new Set([...rg.getClientRects()].map((r) => Math.round(rot ? r.left : r.top))).size;
        if (q.scrollWidth > q.clientWidth + 1 || ln > 2) bad.push(['popis uříznutý nebo na víc než dva řádky', q.textContent, ln]);
        if (/…|\.\.\.$/.test(q.textContent)) bad.push(['tři tečky', q.textContent]);
        if (lo(Q) > hi(pr.getBoundingClientRect()) + 1.5 || hi(Q) < lo(nm.getBoundingClientRect()) - 1.5) bad.push(['popis se překrývá', q.textContent]);
        for (const e of [q, pr, nm]) { const r = e.getBoundingClientRect(); if (r.left < C.left - 1 || r.right > C.right + 1 || r.top < C.top - 1 || r.bottom > C.bottom + 1) bad.push(['mimo kartu', e.className, q.textContent]); }
      });
      return { bad: bad.slice(0, 6), minF: +minF.toFixed(1) };
    });
    // a) prázdné medaile (nic získáno)
    await ev(() => { __t.k12do.set({ got: {}, clm: {} }); __t.menu(); });
    ok(n + ': bez medaile tlačítko není (K63)', await ev(() => !document.getElementById('bdgB')));
    await ev(() => __t.mn.ukaz('med', true));
    const B0 = await ev(() => document.getElementById('bdgB').textContent);
    ok(n + ': K92 tlačítko medailí v menu je jen ikona (bez počtu)', B0 === '' && (await ev(() => !!document.querySelector('#bdgB svg'))), B0);
    for (const [st, js] of [
      ['prazdne', () => { __t.sec(0); __t.set('yr', 1); __t.k12do.set({ S: { g: 0, del: 0, near: 0, row: 0, gMx: 0, fl: 0, vz: {} }, got: {}, clm: {} }); __t.k7do.set({ L: { lvl: 1, st: 0 }, Y: { best: 0 }, M: { dmN: 0 } }); }],
      // čekají: Rok 1, Série dní; vyzvednuté: Komíny, Úroveň hráče
      ['rozpracovane', () => { __t.k12do.set({ S: { g: 3200, del: 120, near: 40, row: 35, gMx: 70, fl: 40, vz: {} }, got: {}, clm: {} }); __t.k7do.set({ L: { lvl: 6, st: 0 }, Y: { best: 4 } }); __t.sec(12); __t.set('yr', 2); __t.k12do.medCheck(null, false); for (const id of ['ch', 'lv']) __t.k12do.medClaim(id); }],
      ['vse', () => { __t.k12do.set({ S: { g: 999999, del: 99999, near: 99999, row: 99999, gMx: 9999, fl: 9999, vz: { vvzd: 1, vtes: 1, vkom: 1, vrm: 1, vbez: 1, vukl: 1, vhol: 1, vdec: 1 } } }); __t.k7do.set({ L: { lvl: 120, st: 0 }, Y: { best: 60 }, M: { dmN: 75 } }); __t.sec(12); __t.set('yr', 8); __t.k12do.medCheck(null, false); for (const m of __t.k12().meds) __t.k12do.medClaim(m.id); }],
    ]) {
      await ev(js);
      await ev(() => __t.menu());
      await page.waitForTimeout(150);
      if (st === 'prazdne') await ev(() => __t.mn.ukaz('med', true));
      await ev(() => document.getElementById('bdgB').click());
      await page.waitForTimeout(250);
      const btn = await ev(() => ({ t: document.querySelector('.k12hk').textContent, dot: !!document.querySelector('#bdgB .ak-dot'), n: __t.k12().n, pg: document.querySelector('.k7w').dataset.pg, dots: document.querySelectorAll('.k12dots i').length }));
      if (st === 'rozpracovane') ok(n + ': okno ukazuje vyzvednuté/60 (2/60), tlačítko tečku = něco čeká', btn.t === '2/60' && btn.n === 2 && btn.dot, btn);
      if (st === 'vse') ok(n + ': vše vyzvednuto = 60/60 bez tečky', btn.t === '60/60' && !btn.dot, btn);
      if (st === 'prazdne') ok(n + ': nic = 0/60 bez tečky', btn.t === '0/60' && !btn.dot, btn);
      ok(n + ': K92 okno má 4 strany a otevře se na první', btn.dots === 4 && btn.pg === '0', btn);
      const dot = await ev(() => !!document.querySelector('#bdgB .ak-dot'));
      if (st === 'rozpracovane') ok(n + ': otevřením okna tečka nezmizí (medaile čekají)', dot);
      for (const pg of [0, 1, 2, 3]) {
        if (pg) await ev(() => document.querySelector('.k12nx').click());
        await page.waitForTimeout(120);
        const f = await fit();
        const cnt = await ev(() => document.querySelectorAll('.k12c').length);
        ok(n + ': medaile ' + st + ' strana ' + (pg + 1) + ' (' + cnt + ' karet) se vejde, nic nepřetéká ani není oříznuté, písmo ≥ 12,5 px', f.bad.length === 0 && f.minF >= 12.5 && cnt === [7, 8, 5, 4][pg], f);
        await page.screenshot({ path: `${OUT}/k12-med-${st}-${pg + 1}-${n}.png` });
        if (pg === 0) ok(n + ': K92 strana 1 = roky 1 až 7 v pořadí (i když některý čeká nebo je hotový)', (await ev(() => [...document.querySelectorAll('.k12c .k12n b')].map((e) => e.textContent).join())) === 'Rok 1,Rok 2,Rok 3,Rok 4,Rok 5,Rok 6,Rok 7');
        if (pg === 1) ok(n + ': K92 strana 2 = osm výzev s jedním stupněm', (await ev(() => [...document.querySelectorAll('.k12c')].every((e) => !e.classList.contains('ser') && /^v/.test(e.dataset.m)))));
        if (pg === 2 && st === 'rozpracovane') ok(n + ': řady: k vyzvednutí první (Série dní), pak rozdělané (K90)', (await ev(() => document.querySelector('.k12c').dataset.m)) === 'st');
      }
      if (st === 'rozpracovane') {
        const R = await ev(() => { document.querySelector('.k12pv').click(); const c = [...document.querySelectorAll('.k12c')].find((e) => /Úroveň hráče/.test(e.textContent)); return { on: c.querySelectorAll('.k12d i.on').length, v: c.querySelector('.k12v').textContent.replace(/\s/g, ' ') }; });
        ok(n + ': řada Úroveň hráče: 1 stupeň, postup 6 / 10', R.on === 1 && /^6 \/ 10$/.test(R.v), R);
        // vyzvednutí v okně: dvojí klepnutí, odměna jednou, karta „získáno“, tečka zmizí až po posledním
        const V = await ev(async () => {
          for (let i = 0; i < 3; i++) document.querySelector('.k12pv').click();
          const b0 = __t.econ().bank, c = document.querySelector('.k12c.cl[data-m=home]'), b = c.querySelector('.k12take');
          b.click(); b.click();
          // K14: dárky vyletí z karty nad oknem (z-index nad oknem) a letí do počitadla konta v hlavičce okna, kolem medaile jiskry
          await new Promise((r) => setTimeout(r, 450));
          const fl = [...document.querySelectorAll('.ak-fly.k14mf')].filter((e) => e.style.display !== 'none'), sp = document.querySelectorAll('.k14sp').length, zw = +getComputedStyle(document.querySelector('.k7w')).zIndex, zf = fl.length ? +getComputedStyle(fl[0]).zIndex : 0, bk = !!document.querySelector('.k12h #k14bk');
          await new Promise((r) => setTimeout(r, 450));
          const on = document.querySelector('.k12c[data-m=home]').className, d1 = __t.econ().bank - b0, dot1 = !!document.querySelector('#bdgB .ak-dot');
          for (let i = 0; i < 2; i++) document.querySelector('.k12nx').click();
          document.querySelector('.k12c.cl[data-m=st] .k12take').click();
          await new Promise((r) => setTimeout(r, 900));
          await new Promise((r) => setTimeout(r, 1600));
          const bkN = +document.querySelector('#k14bk b').textContent.replace(/\D/g, '');
          return { fl: fl.length, sp, zw, zf, bk, bkN, d1, on, dot1, d2: __t.econ().bank - b0, dot2: !!document.querySelector('#bdgB .ak-dot'), hk: document.querySelector('.k12hk').textContent, btn: __t.k12().n + '/' + __t.k12().N, sack: document.getElementById('sackN') && document.getElementById('sackN').textContent.replace(/\D/g, ''), bank: __t.econ().bank };
        });
        ok(n + ': Vyzvednout +3 000 (Rok 1) dvakrát klepnuto = +3 000 jednou, karta získaná', V.d1 === 3000 && /\bon\b/.test(V.on) && !/\bcl\b/.test(V.on) && V.dot1, V);
        ok(n + ': po posledním vyzvednutí tečka zmizí, počet 4/60 v okně, počitadlo v menu ukazuje konto', V.d2 === 3200 && !V.dot2 && V.hk === '4/60' && V.btn === '4/60' && (V.sack == null || +V.sack === V.bank), V);
        ok(n + ': vyzvednutí má animaci: jiskry, dárky letí nad oknem do počitadla konta v hlavičce, číslo dojede na konto', V.fl > 0 && V.sp > 0 && V.zf > V.zw && V.bk && V.bkN === V.bank, V);
        await page.screenshot({ path: `${OUT}/k12-med-vyzvednuto-${n}.png` });
      }
      await ev(() => document.querySelector('.k7w').remove());
    }
    // b) karta hráče → Statistiky (správná čísla)
    await ev((S) => { __t.k12do.set(S); __t.menu(); __t.k7do.card(); }, SET);
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}/k12-karta-${n}.png` });
    const cf = await fit();
    ok(n + ': karta hráče s tlačítkem Statistiky se vejde', cf.bad.length === 0 && (await ev(() => !!document.querySelector('.k7card .k12sb'))), cf);
    await ev(() => document.querySelector('.k12sb').click());
    await page.waitForTimeout(200);
    const T = [];
    for (const pg of [0, 1]) {
      if (pg) await ev(() => document.querySelector('.k12nx').click());
      await page.waitForTimeout(120);
      const f = await fit();
      ok(n + ': statistiky strana ' + (pg + 1) + ' se vejdou, nic nepřetéká, písmo ≥ 12,5 px', f.bad.length === 0 && f.minF >= 12.5, f);
      T.push(await ev(() => [...document.querySelectorAll('.k12sr, .k12dth')].map((r) => [...r.children].map((c) => c.textContent).join(' ').replace(/\s+/g, ' ').trim())));
      await page.screenshot({ path: `${OUT}/k12-stat-${pg + 1}-${n}.png` });
    }
    if (n === 'pc') {
      const all = T.flat().join(' | ');
      const has = (s) => all.includes(s);
      ok('statistiky: lety (počet, čas, nejdelší, průměr)', has('Počet letů 1 234') && has('Celkem ve vzduchu 4 h 5 min') && has('Nejdelší let 3 min 7 s') && has('Průměrný let 12 s'), all);
      ok('statistiky: sbírání celkem a nejvíc v letu', has('Dárky 54 321 312') && has('Komíny 1 500 31') && has('Těsné průlety 820 19') && has('Celé řady 410 15') && has('Zlaté dárky 12 2') && has('Sebrané bonusy 345 6'), all);
      ok('statistiky: mise podle obtížnosti, obchod, druhé šance, postava', has('Lehké mise 101') && has('Střední mise 52') && has('Těžké mise 17') && has('Utracené dárky 98 765') && has('Druhé šance 9') && has('Dohraná hra 3×'), all);
      ok('statistiky: nejčastější překážka sečte rampouchy (les + pól) = Rampouch 45×', has('Rampouch 45×'), all);
    }
    // zpět na kartu
    await ev(() => document.querySelector('.k12bk').click());
    ok(n + ': šipka zpět ze statistik vede na kartu hráče', await ev(() => !!document.querySelector('.k7card')));
    // přejetí prstem / šipky: medaile na 2. stranu
    await ev(() => { document.querySelector('.k7w').remove(); document.getElementById('bdgB').click(); document.querySelector('.k12nx').click(); });
    ok(n + ': šipka další strana', await ev(() => document.querySelector('.k7w').dataset.pg === '1' && !document.querySelector('.k12nx').disabled));
    await ev(() => { document.querySelector('.k12nx').click(); document.querySelector('.k12nx').click(); });
    ok(n + ': na poslední (4.) straně šipka dál zhasne', await ev(() => document.querySelector('.k7w').dataset.pg === '3' && document.querySelector('.k12nx').disabled));
    await browser.close();
  }
  const pe = errsAll.flat();
  console.log(`\n${nOk} OK, ${nBad} FAIL; chyby na stránce: ${JSON.stringify(pe)}`);
  process.exit(nBad || pe.length ? 1 : 0);
})();
