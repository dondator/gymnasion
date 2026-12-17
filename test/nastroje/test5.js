// Krok 5 (+ K10: malé efekty těsného průletu a celé řady): komíny (nízký průlet, dosednutí, násobič), těsné průlety, odezva u skóre, řada dárků, štít na čas, zlatý dárek.
// Spuštění: node test5.js   (obrázky HUD uloží do $OUT nebo do dočasné složky jako k5-*.png)
const { open } = require('./h.js');
const fs = require('fs'), path = require('path');
const OUT = process.env.OUT || require('os').tmpdir();
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
  // ikony v HUD se načítají až při prvním kreslení: jednou nakreslit s oběma počítadly a chvíli počkat
  await page.evaluate(() => { const T = window.__t; T.set('tut', 3); T.start(); const k = T.k5().k5; k.chS = 2; k.nrS = 2; T.draw(); T.menu(); });
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const T = window.__t, L = [], shots = {}, ok = (n, c, x) => L.push((c ? 'OK   ' : 'FAIL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : ''));
    const FAR = { nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 };
    const G = () => T.g(), K = () => T.k5(), K5 = T.k5().K5;
    // nový let bez náhodných překážek
    const fresh = (o) => { window.__god = false; T.set('hh', [0, 0]); T.set('upl', (o && o.upl) || {}); T.set('norev', 1); T.set('one', (o && o.one) || {}); if (o && o.hh) T.set('hh', o.hh); T.sec(0); T.start(); T.k5set(Object.assign({ obs: [], prs: [], rows: {} }, FAR)); T.hold(false); };
    const ch = (dx, h) => ({ k: 'ch', x: G().PX + dx, y: G().GROUND - h / 2, len: h, a: Math.PI / 2, spin: 0, min: 999 });
    const ic = (dx, h) => ({ k: 'ic', x: G().PX + dx, y: G().CEIL - 10 + h / 2, len: h, a: Math.PI / 2, spin: 0, min: 999 });
    const topOf = (o) => o.y - o.len / 2, syOf = (o) => topOf(o) - K5.ST;
    // letí v pevné výšce yy, dokud f() nevrátí true (nejvýš sec vteřin)
    const fly = (yy, sec, f) => { for (let i = 0; i < sec * 60 && G().st === 'play'; i++) { if (yy != null) T.k5set({ y: typeof yy === 'function' ? yy() : yy, vy: 0 }); T.k5set(FAR); T.step(1 / 60); if (f && f()) return true; } return false; };
    // přelet jednoho komínu ve výšce „o gap px nad polohou stání“
    const pass = (gap, h) => { const o = ch(260, h || 200); T.k5set({ obs: G().obs.concat([o]) }); fly(syOf(o) - gap, 3, () => o.x < G().PX - 120); return o; };
    const snap = (n) => { document.getElementById('c').getContext('2d').globalAlpha = 1; T.draw(); T.post(); shots[n] = document.getElementById('c').toDataURL('image/png'); };

    // ---------- 1) komín: dárek jen při nízkém průletu
    fresh(); T.k5set({ gifts: 3 });
    let d0 = K().N.del; pass(50); fly(100, 0.6);
    ok('1a nízký průlet (50 px nad vrškem) shodí dárek', K().N.del === d0 + 1 && K().k5.chS === 1, { del: K().N.del, chS: K().k5.chS });
    d0 = K().N.del; pass(K5.CHW + 60); fly(100, 0.6);
    ok('1b vysoký průlet komín mine a vynuluje sérii', K().N.del === d0 && K().k5.chS === 0, { del: K().N.del, chS: K().k5.chS });
    d0 = K().N.del; pass(K5.CHW - 5); fly(100, 0.6);
    ok('1c na horní hraně okna (' + (K5.CHW - 5) + ' px) ještě trefa', K().N.del === d0 + 1);
    fresh(); T.k5set({ gifts: 0 }); pass(30); fly(100, 0.6);
    ok('1d bez dárků se nic neshodí a série se nemění', K().N.del === 0 && K().k5.chS === 0);

    // ---------- 2) dosednutí na vršek, náraz do boku
    fresh(); T.k5set({ gifts: 2 });
    { const o = ch(260, 220); T.k5set({ obs: [o] });
      fly(syOf(o) - 12, 3, () => Math.abs(o.x - G().PX) < 31); // těsně nad komínem, pak pustit a nechat spadnout
      let stood = 0, minY = 1e9, maxY = -1e9;
      for (let i = 0; i < 60 && Math.abs(o.x - G().PX) < K5.HW - 2; i++) { T.k5set(FAR); T.step(1 / 60); if (Math.abs(G().y - syOf(o)) < 0.01) stood++; maxY = Math.max(maxY, G().y); }
      snap('komin');
      ok('2a dosednutí shora nezabije a postava stojí na vršku', G().st === 'play' && stood >= 2 && maxY <= syOf(o) + 1, { st: G().st, stood, maxY, sy: syOf(o) });
      fly(null, 1.2); ok('2c po přejetí komínu spadne na zem a letí dál', G().st === 'play' && G().y > syOf(o) + 100, { st: G().st, y: G().y });
      ok('2b dosednutí shodí dárek', K().N.del === 1, K().N.del);
    }
    fresh();
    { const o = ch(260, 220); T.k5set({ obs: [o] }); fly(topOf(o) + 50, 3);
      ok('2d náraz do boku komínu zabije', G().st === 'dead', G().st); }
    fresh();
    { const o = ch(260, 220); T.k5set({ obs: [o] }); fly(topOf(o) - 2, 3);
      ok('2e náraz těsně pod hranou vršku je bok (zabije)', G().st === 'dead', G().st); }
    fresh();
    { const o = ic(260, 200); T.k5set({ obs: [o] }); fly(o.y + o.len / 2 + 10, 3);
      ok('2f překážka od stropu zabíjí jako dřív (i zespodu)', G().st === 'dead', G().st); }
    fresh();
    { const o = ch(260, 220); T.k5set({ obs: [o] });
      // stojí na komíně, drží tlačítko: vzlétne
      fly(syOf(o) - 30, 3, () => Math.abs(o.x - G().PX) < 30); T.k5set(FAR); T.step(1 / 60); T.step(1 / 60); T.hold(true);
      for (let i = 0; i < 6; i++) T.step(1 / 60);
      ok('2g z komínu jde vzlétnout', G().st === 'play' && G().y < syOf(o) - 1, { y: G().y, sy: syOf(o) }); T.hold(false); }

    // ---------- 3) série tref = násobič, strop, minutí nuluje
    fresh(); T.k5set({ gifts: 5 });
    { const s0 = K().S.del; pass(20); fly(100, 0.6); const B = Math.round(K().S.del - s0); // B = základ za komín (vylepšení + postava)
      pass(20); pass(20); fly(100, 0.6);
      const got = Math.round(K().S.del - s0);
      ok('3a tři trefy: body 1× + 2× + 3× (základ ' + B + ')', B > 0 && got === 6 * B && K().k5.chS === 3, { got, chS: K().k5.chS });
      snap('nasobic');
      pass(20); pass(20); pass(20); pass(20); fly(100, 0.6);
      const got2 = Math.round(K().S.del - s0);
      ok('3b strop násobiče ×' + K5.CHMAX, got2 === B * (6 + 4 + 5 + 5 + 5) && K().k5.chS === 7, { got2, chS: K().k5.chS });
      pass(K5.CHW + 80); fly(100, 0.4);
      ok('3c minutí vynuluje násobič', K().k5.chS === 0, K().k5.chS);
      const s1 = K().S.del; pass(20); fly(100, 0.6);
      ok('3d po minutí zase od 1×', Math.round(K().S.del - s1) === B, Math.round(K().S.del - s1)); }

    // ---------- 4) + 5) + 6) těsný průlet: počítadlo, okamžik, záblesk, přírůstek u skóre
    fresh(); T.k5set({ gifts: 0 });
    { const o = ch(260, 200); T.k5set({ obs: [o] });
      const p0 = K().pts; let at = null, fl = 0, dp = 0, prev = K().pts;
      fly(syOf(o) - 20, 3, () => { const k = K(); if (at == null && k.N.near === 1) { at = o.x - G().PX; const q = T.k10(); fl = q.pops.length === 0 && q.spk >= 3 && q.spk <= 4 && !k.k5.fl.length ? 1 : 0; dp = k.pts - prev; snap('zablesk'); } prev = k.pts; return o.x < G().PX - 120; });
      ok('5a těsný průlet se počítá ve chvíli průletu (ne až 90 px za postavou)', at != null && at > -25 && at < 10, { dxPriZapocteni: at });
      ok('5b ve stejném snímku jiskry (bez čáry a bez popisku „+1“) i body', fl === 1 && dp >= 30 && dp < 33, { fl, dp });
      ok('6a přírůstek u skóre a poskočení', K().k5.inc === 1 && K().k5.incT > 0, { inc: K().k5.inc, incT: K().k5.incT });
      fly(G().y, 0.4); ok('5c po průletu nic nezůstává (jiskry do 0,35 s pryč, žádný popisek)', T.k10().pops.length === 0 && T.k10().spkL.filter((p) => p.ml === T.k10().K10.SPL).length === 0 && T.k10().K10.SPL <= 0.35, T.k10());
      pass(20); const two = K().k5.nrS; snap('tesne');
      ok('4a dva těsné průlety po sobě drží počítadlo', two === 2 && K().N.near === 2, { nrS: two, near: K().N.near });
      pass(160); fly(100, 0.3);
      ok('4b průlet daleko od překážky počítadlo vynuluje', K().k5.nrS === 0 && K().N.near === 2, K().k5.nrS);
      fly(100, 1.2); ok('6b přírůstek sám zmizí', K().k5.incT === 0 && K().k5.bump === 0, K().k5); }

    // ---------- 7) celá řada dárků: výraznější výbuch
    fresh();
    { const PX = G().PX, mk = (i, id) => ({ x: PX + 200 + i * 38, y: 250, c: i % 3, r: id, z: 0 });
      T.k5set({ prs: [mk(0, 1), mk(1, 1)], rows: { 1: { n: 3, got: 0, dead: false } } }); fly(250, 1.2);
      const ringsA = K().FX.rings.length, rowA = K().N.row, popA = T.k10().pops.length + T.k10().spkL.filter((p) => p.ml === T.k10().K10.SPL).length;
      T.k5set({ prs: [mk(0, 2), mk(1, 2), mk(2, 2)], rows: { 2: { n: 3, got: 0, dead: false } } });
      let mx = 0, inc = 0, pop = null, sp = null; fly(250, 1.4, () => { const q = T.k10(); mx = Math.max(mx, K().FX.rings.length); inc = Math.max(inc, K().k5.inc); if (q.pops.length) pop = q.pops[0]; if (!sp && K().N.row) sp = q.spkL.filter((p) => p.ml === q.K10.SPL); });
      ok('7a neúplná řada: bez efektu řady', rowA === 0 && ringsA === 0 && popA === 0, { rowA, ringsA, popA });
      ok('7b poslední dárek celé řady: 5–6 jisker, přírůstek za řadu, žádný kroužek ani popisek „+2“', K().N.row === 1 && !pop && sp && sp.length >= 5 && sp.length <= 6 && mx === 0 && inc === 2, { row: K().N.row, pop, sp: sp && sp.length, rings: mx, inc });
      const KK = T.k10().K10;
      ok('7c efekty jsou malé: jiskry drobné a krátké, nic před Santou', KK.SPL <= 0.35 && sp.every((p) => p.s <= 6 && p.ml <= 0.35 && p.x < G().PX + 60), { K10: KK, sp }); }
    // méně efektů: ani jiskry, ani popisek
    fresh(); window.__fx.setLowFx(true);
    { const PX = G().PX, mk = (i) => ({ x: PX + 200 + i * 38, y: 250, c: i % 3, r: 3, z: 0 });
      T.k5set({ prs: [mk(0), mk(1), mk(2)], rows: { 3: { n: 3, got: 0, dead: false } } });
      let pop = 0, sp = 0; fly(250, 1.4, () => { const q = T.k10(); pop += q.pops.length; sp += q.spkL.filter((p) => p.ml === q.K10.SPL).length; });
      ok('7d „méně efektů“: celá řada se započte, ale bez jisker i popisku', K().N.row === 1 && pop === 0 && sp === 0, { row: K().N.row, pop, sp }); }
    window.__fx.setLowFx(false);

    // ---------- 8) štít: sebraný 20 s, trvalé do nárazu
    fresh(); fly(250, 0.1); T.give('shield'); fly(250, 0.1);
    ok('8a sebraný štít: 1 kus, čas ' + K5.SHT + ' s', G().shield === 1 && K().k5.shT > K5.SHT - 0.2 && K().shPerm === 0, { sh: G().shield, shT: K().k5.shT });
    fly(250, 8); snap('stit');
    fly(250, K5.SHT - 9); ok('8b těsně před koncem ještě drží', G().shield === 1 && K().k5.shT > 0, K().k5.shT);
    fly(250, 1.5); ok('8c po 20 s zmizí', !G().shield && K().k5.shT === 0, { sh: G().shield, shT: K().k5.shT });
    fresh({ hh: [0, 5] });
    ok('8d pomocná ruka: štít bez času', G().shield === 1 && T.econ().hhOn && K().k5.shT === 0 && K().shPerm === 1, { sh: G().shield, shT: K().k5.shT });
    fly(250, 25); ok('8e štít pomocné ruky vydrží i po 25 s', G().shield === 1, G().shield);
    T.give('shield'); fly(250, 0.1);
    ok('8f k trvalému sebraný na čas: 2 kusy', G().shield === 2 && K().shPerm === 1 && K().k5.shT > 19, { sh: G().shield, perm: K().shPerm });
    snap('stit2');
    { const o = ic(200, 200); T.k5set({ obs: [o] }); fly(o.y, 1.2, () => G().shield < 2);
      ok('8g náraz spotřebuje nejdřív štít na čas, trvalý zůstane', G().st === 'play' && G().shield === 1 && K().k5.shT === 0 && K().shPerm === 1, { st: G().st, sh: G().shield, shT: K().k5.shT });
      T.k5set({ obs: [] }); fly(250, 22); ok('8h trvalý štít pak čas neubírá', G().shield === 1, G().shield);
      const o2 = ic(200, 200); T.k5set({ obs: [o2] }); fly(o2.y, 1.2, () => G().shield < 1); T.k5set({ obs: [] });
      ok('8i trvalý štít vydrží právě jeden náraz', G().st === 'play' && !G().shield, { st: G().st, sh: G().shield }); }
    fresh({ one: { sh: 1 } }); // krok 4: štít ze startu už není vylepšení sh0, ale věc na jeden let
    fly(250, 25); ok('8j štít ze startu (věc na jeden let) vydrží i po 25 s', G().shield === 1 && K().shPerm === 1, G().shield);
    fresh(); fly(250, 0.1); T.give('shield'); fly(250, 5); T.give('shield'); fly(250, 0.1);
    ok('8k druhý sebraný štít jen obnoví čas (nepřibude)', G().shield === 1 && K().k5.shT > 19.5, { sh: G().shield, shT: K().k5.shT });

    // ---------- 9) zlatý dárek = obyčejný dárek
    fresh();
    { const PX = G().PX, a = { x: PX + 150, y: 250 - 90, c: 0, r: 1, z: 0 }, b = { x: PX + 150, y: 250 + 90, c: 1, r: 1, z: 0, gold: 1 };
      T.k5set({ prs: [a, b], rows: { 1: { n: 2, got: 0, dead: false } }, magT: 5 });
      const ya = a.y, yb = b.y; fly(250, 0.1);
      ok('9a magnet táhne zlatý stejně jako obyčejný', Math.abs(a.y - ya + (b.y - yb)) < 1 && Math.abs(a.y - ya) > 3, { da: a.y - ya, db: b.y - yb });
      fly(250, 1.2);
      ok('9b sebrání: počítá se do dárků i do řady, navíc 50 do banky', T.state().gifts === 2 && K().N.row === 1 && T.gg().GG.goldG === 50, { gifts: T.state().gifts, row: K().N.row, goldG: T.gg().GG.goldG }); }
    fresh();
    { const PX = G().PX, b = { x: PX + 60, y: 250, c: 1, r: 1, z: 0, gold: 1 };
      T.k5set({ prs: [b], rows: { 1: { n: 2, got: 0, dead: false } } }); fly(250 - 100, 1);
      ok('9c minutý zlatý dárek zkazí řadu jako každý jiný', K().rows[1].dead === true && T.gg().GG.goldG === 0, K().rows[1]); }
    ok('10 tabulka textů TXT5', K().TXT5.mul === '×' && K().TXT5.plus === '+', K().TXT5);
    window.__god = false;
    return { L, shots };
  });
  for (const n in r.shots) fs.writeFileSync(path.join(OUT, 'k5-' + n + '.png'), Buffer.from(r.shots[n].split(',')[1], 'base64'));
  console.log(r.L.join('\n')); console.log('obrázky:', Object.keys(r.shots).map((n) => path.join(OUT, 'k5-' + n + '.png')).join(' ')); console.log('page errors:', errs);
  await browser.close();
  process.exit(r.L.some((x) => x.startsWith('FAIL')) || errs.length ? 1 : 0);
})();
