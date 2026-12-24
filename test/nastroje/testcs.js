// Kontroly cutscén (+ K10: bonusy a štít ve scénách, část 8): pravidla opakování, zkrácené verze, přeskakování a evidence xm-santa-csseen (rok:scéna).
//   node testcs.js
// Hra se krokuje ručně (window.__frz), nezranitelnost přes window.__god. Scény se spouštějí jako ve hře (tScn = false),
// takže se zapisují do evidence stejně jako u hráče.
const { open } = require('./h.js');
let ok = 0, bad = 0;
const chk = (name, cond, info) => { cond ? ok++ : bad++; console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
const VP = { width: 1280, height: 720 };
// pomocné funkce ve stránce
const INIT = () => {
  const T = window.__t;
  window.__god = true; window.__frz = true;
  window.cs = {
    // krokuje n sekund (nebo dokud platí podmínka), vrací stav
    run(sec, until) { for (let i = 0; i < Math.round(sec * 60); i++) { if (until && until(T.scT())) break; T.step(1 / 60); } T.draw(); T.post(); return T.scT(); },
    // dovede hru na konec kapitoly p v roce 1 (jako hráč, ne ukázka)
    chapter(p) { T.scene('e', p); T.set('tScn', false); T.set('tut', 3); return this.wait('pdone'); },
    // konec kapitoly v Dalším roce
    chapterY(yr) { T.set('yr', yr); T.set('yPick', true); T.start(); T.set('tut', 3); T.setT(116); return this.wait('pdone'); },
    finale(yr1) { if (yr1) { T.scene('h', 3); T.set('tScn', false); } else T.scene('y', 3); T.set('tut', 3); return this.wait('home'); },
    wait(st) { for (let i = 0; i < 60 * 14 && T.scT().st !== st; i++) { T.hold(T.g().y > 250); T.step(1 / 60); } T.hold(false); return T.scT(); },
    seen: () => T.cs().seen,
    ls: (k) => JSON.parse(localStorage.getItem('xm:T-host:' + k) || 'null'),
  };
};
(async () => {
  // ---------- 1) úplně první let: úvod jen jednou
  let { browser, page, errs } = await open(VP, { ls: { 'xm:T-host:tut': 3 }, wait: 600 });
  await page.evaluate(INIT);
  let r = await page.evaluate(() => { const T = window.__t; T.set('tut', 3); T.start(); return T.scT(); });
  chk('1a první let začíná úvodem', r.st === 'intro', r.st);
  r = await page.evaluate(() => { const a = cs.run(1.0); window.__t.csTap(); const b = cs.run(0.1); return { a, b, key: window.__t.cs() }; });
  chk('1b první zhlédnutí nejde odklepnout a tlačítko zatím není', r.b.st === 'intro' && !r.b.btn && r.key.free === false, { st: r.b.st, btn: r.b.btn });
  r = await page.evaluate(() => cs.run(1.2));
  chk('1c tlačítko přeskočit se ukáže po 2 s', r.st === 'intro' && r.btn === true, { it: +r.it.toFixed(2), btn: r.btn });
  r = await page.evaluate(() => { const a = cs.run(2.5); return { a, bar: a.bar }; });
  chk('1d pruhy jsou během úvodu zajeté', r.a.st === 'intro' && r.bar > 0.99, r.bar);
  r = await page.evaluate(() => { const a = cs.run(4, (s) => s.st !== 'intro'); const g = window.__t.g(); return { st: a.st, it: a.it, prs: g.prs.length, obs: g.obs.length, y: g.y, vy: g.vy, intro: cs.ls('intro'), seen: cs.seen() }; });
  chk('1e úvod trvá 7,2 s a plynule přejde do hry', r.st === 'play' && Math.abs(r.it - 7.2) < 0.1 && r.vy === 0, { st: r.st, it: +r.it.toFixed(2), y: Math.round(r.y) });
  chk('1f po úvodu čeká řada vysypaných dárků a žádná překážka', r.prs >= 8 && r.obs === 0, { prs: r.prs, obs: r.obs });
  chk('1g úvod je zapsaný (intro, 1:i)', r.intro === 1 && r.seen['1:i'] === 1, r.seen);
  r = await page.evaluate(() => { cs.run(0.6); return window.__t.scT().bar; });
  chk('1h pruhy po úvodu odjedou', r < 0.01, r);
  r = await page.evaluate(() => { const T = window.__t; T.start(); const a = T.scT().st; T.menu && 0; T.start(); return [a, T.scT().st]; });
  chk('1i další starty letu už úvod nepřehrají', r[0] === 'play' && r[1] === 'play', r);

  // ---------- 2) konec kapitoly v roce 1: poprvé plná verze, potom krátká
  r = await page.evaluate(() => cs.chapter(0));
  chk('2a konec lesa poprvé: plná verze 6,0 s', r.st === 'pdone' && r.short === false && r.end === 6.0 && r.Y === 1, { short: r.short, end: r.end });
  r = await page.evaluate(() => { cs.run(1.0); window.__t.csTap(); const a = cs.run(0.1); const b = cs.run(1.2); return { a: a.st, btnA: a.btn, btnB: b.btn, T: b.homeT }; });
  chk('2b plná verze: klepnutí nepřeskočí, tlačítko až po 2 s', r.a === 'pdone' && !r.btnA && r.btnB, r);
  r = await page.evaluate(() => { const a = cs.run(6, (s) => s.st !== 'pdone'); return { st: a.st, T: a.homeT, seen: cs.seen(), ls: cs.ls('csseen') }; });
  chk('2c po dohrání scény je zapsáno 1:e0 (i v úložišti)', r.st === 'dead' && Math.abs(r.T - 6.0) < 0.1 && r.seen['1:e0'] === 1 && r.ls && r.ls['1:e0'] === 1, { T: +r.T.toFixed(2), seen: r.seen });
  r = await page.evaluate(() => cs.chapter(0));
  chk('2d konec lesa podruhé v témže roce: krátká verze 2,1 s', r.st === 'pdone' && r.short === true && r.end === 2.1, { short: r.short, end: r.end });
  r = await page.evaluate(() => { const a = cs.run(1.0); return { st: a.st, btn: a.btn, bar: a.bar, free: window.__t.cs().free }; });
  chk('2e krátká verze má pruhy a jde přeskočit klepnutím, bez tlačítka', r.st === 'pdone' && r.bar > 0.99 && !r.btn && r.free === true, r);
  r = await page.evaluate(() => { const a = cs.run(3, (s) => s.st !== 'pdone'); return { st: a.st, T: a.homeT }; });
  chk('2f krátká verze skončí sama po 2,1 s', r.st === 'dead' && Math.abs(r.T - 2.1) < 0.1, { T: +r.T.toFixed(2) });
  r = await page.evaluate(() => { cs.chapter(0); cs.run(0.5); window.__t.csTap(); const a = cs.run(0.1); return { st: a.st, T: a.homeT }; });
  chk('2g krátkou verzi klepnutí přeskočí hned (po 0,35 s)', r.st === 'dead' && r.T < 0.7, r);
  r = await page.evaluate(() => cs.chapter(1));
  chk('2h jiná kapitola (město) má poprvé zase plnou verzi 7,1 s (K26)', r.short === false && r.end === 7.1, { short: r.short, end: r.end });
  r = await page.evaluate(() => { cs.run(2.3); document.getElementById('csSkip').click(); const a = cs.run(0.1); return { st: a.st, seen: cs.seen() }; });
  chk('2i tlačítko přeskočit scénu ukončí a zapíše (1:e1)', r.st === 'dead' && r.seen['1:e1'] === 1, r);
  r = await page.evaluate(() => { const a = cs.chapter(2); const b = cs.run(8, (s) => s.st !== 'pdone'); return { short: a.short, end: a.end, st: b.st, T: b.homeT }; });
  chk('2j konec mraků: plná verze 6,7 s doběhne', r.short === false && r.end === 6.7 && r.st === 'dead' && Math.abs(r.T - 6.7) < 0.1, r);

  // ---------- 3) finále roku 1 a útěk Krampuse (úvod roku 2) jen jednou
  r = await page.evaluate(() => { window.__t.set('yr', 1); return cs.finale(true); });
  chk('3a první finále roku 1: plná verze 7,2 s', r.st === 'home' && r.short === false && r.hEnd === 7.2 && r.Y === 1, { short: r.short, hEnd: r.hEnd });
  r = await page.evaluate(() => { const a = cs.run(9, (s) => s.st !== 'home'); return { st: a.st, T: a.homeT, bar: a.bar, yr: a.yr, yEnd: a.yEnd, seen: cs.seen() }; });
  chk('3b po finále hned navazuje útěk (pruhy zůstanou), rok přeskočí na 2', r.st === 'ynew' && r.bar > 0.99 && r.yr === 2 && r.yEnd === 7.5 && Math.abs(r.T - 7.2) < 0.1, { st: r.st, bar: r.bar, yr: r.yr });
  r = await page.evaluate(() => { cs.run(1.0); window.__t.csTap(); const a = cs.run(0.1); return { st: a.st, btn: a.btn }; });
  chk('3c útěk po prvním finále nejde odklepnout', r.st === 'ynew', r);
  r = await page.evaluate(() => { const a = cs.run(9, (s) => s.st !== 'ynew'); return { st: a.st, T: a.ynT, seen: cs.seen() }; });
  chk('3d útěk trvá 7,5 s, potom obrazovka po letu; zapsáno 1:h a 1:n', r.st === 'dead' && Math.abs(r.T - 7.5) < 0.1 && r.seen['1:h'] === 1 && r.seen['1:n'] === 1, { T: +r.T.toFixed(2), seen: r.seen });
  r = await page.evaluate(() => { const T = window.__t; T.set('yPick', true); T.start(); const a = T.scT(); T.start(); return { st: a.st, st2: T.scT().st, yMode: a.yMode }; });
  chk('3e starty letu v roce 2 žádný úvod nepřehrají', r.st === 'play' && r.st2 === 'play' && r.yMode === true, r);
  r = await page.evaluate(() => { const a = cs.finale(true); const b = cs.run(5, (s) => s.st !== 'home'); return { short: a.short, hEnd: a.hEnd, st: b.st, T: b.homeT, yr: b.yr }; });
  // (ukázkové tlačítko „h“ vynucuje nový rok; skutečné opakování roku 1 ověřuje 3g)
  chk('3f opakované finále roku 1: krátká verze 2,8 s', r.short === true && r.hEnd === 2.8 && Math.abs(r.T - 2.8) < 0.1, r);
  r = await page.evaluate(() => {
    const T = window.__t; cs.run(5, (s) => s.st === 'dead');
    T.set('yr', 2); T.set('yPick', false); T.set('pas', 3); T.start(); T.set('tut', 3); T.setT(116);
    const a = cs.wait('home'); const b = cs.run(5, (s) => s.st !== 'home');
    return { short: a.short, Y: a.Y, st: b.st, yr: b.yr };
  });
  chk('3g rok 1 hraný znovu po odemčení roku 2: krátké finále, bez útěku, rok se nemění', r.short === true && r.Y === 1 && r.st === 'dead' && r.yr === 2, r);

  // ---------- 4) rok 2 a dál: i první zhlédnutí je krátké a jde přeskočit hned
  // v Dalším roce kapitoly navazují bez přerušení (yNextPas), scéna je až finále
  r = await page.evaluate(() => { const T = window.__t; T.set('yr', 2); T.set('yPick', true); T.start(); T.set('tut', 3); T.setT(118); const p0 = T.g().pas; let sc = 0; for (let i = 0; i < 60 * 5; i++) { T.hold(T.g().y > 250); T.step(1 / 60); if (T.scT().st !== 'play') sc++; } T.hold(false); return { p0, p1: T.g().pas, sc, st: T.scT().st }; });
  chk('4a v roce 2 konec kapitoly let nepřeruší (žádná scéna)', r.p1 === r.p0 + 1 && r.sc === 0 && r.st === 'play', r);
  r = await page.evaluate(() => { window.__t.set('yr', 2); const a = cs.finale(false); return { st: a.st, short: a.short, hEnd: a.hEnd, Y: a.Y, yEnd: a.yEnd }; });
  chk('4c finále roku 2: krátká verze 2,8 s + útěk 3,6 s', r.st === 'home' && r.short === true && r.hEnd === 2.8 && r.yEnd === 3.6 && r.Y === 2, r);
  r = await page.evaluate(() => { const a = cs.run(4, (s) => s.st !== 'home'); const b = cs.run(5, (s) => s.st !== 'ynew'); return { a: a.st, yr: a.yr, b: b.st, T: b.ynT, seen: cs.seen() }; });
  chk('4d po finále roku 2 útěk, rok 3; evidence rozlišuje rok (2:h a 2:n vedle 1:h)', r.a === 'ynew' && r.yr === 3 && r.b === 'dead' && Math.abs(r.T - 3.6) < 0.1 && r.seen['2:h'] === 1 && r.seen['2:n'] === 1 && r.seen['1:h'] === 1, r);
  r = await page.evaluate(() => { window.__t.set('yr', 3); cs.finale(false); cs.run(0.5); window.__t.csTap(); const a = cs.run(0.1); return { st: a.st, yr: a.yr, ov: window.__t.econ().ovd }; });
  chk('4e finále v roce 3 jde odklepnout hned, přeskočí se i útěk', r.st === 'dead' && r.yr === 4 && r.ov !== 'none', r);
  r = await page.evaluate(() => { const T = window.__t; T.start(); return T.scT().st; });
  chk('4f nový let po přeskočeném finále začíná bez scény', r === 'play', r);

  // ---------- 5) úsporný režim: scény doběhnou bez chyb
  r = await page.evaluate(() => {
    const T = window.__t; window.__fx.setLowFx(true); T.csForce(1);
    const out = [];
    for (const p of [0, 1, 2]) { cs.chapter(p); const b = cs.run(8, (s) => s.st !== 'pdone'); out.push(b.st + ':' + b.homeT.toFixed(1)); }
    T.set('yr', 1); cs.finale(true); const h = cs.run(9, (s) => s.st !== 'home'); const n = cs.run(9, (s) => s.st !== 'ynew'); out.push(h.st, n.st + ':' + n.ynT.toFixed(1));
    T.csForce(0); window.__fx.setLowFx(false);
    return out;
  });
  chk('5a úsporný režim: plné verze všech scén doběhnou', r.join() === 'dead:6.0,dead:7.1,dead:6.7,ynew,dead:7.5', r);
  const e1 = errs.slice();
  await browser.close();

  // ---------- 6) starý tvar evidence se převede na rok 1; přeskočení úvodu
  ({ browser, page, errs } = await open(VP, { ls: { 'xm:T-host:tut': 3, 'xm:T-host:csseen': { e0: 1, h: 1, y: 1, n: 1, '2:e1': 1 } }, wait: 600 }));
  await page.evaluate(INIT);
  r = await page.evaluate(() => cs.seen());
  chk('6a starý zápis (e0, h) se převede na 1:…, „y“ a „n“ zaniknou', r['1:e0'] === 1 && r['1:h'] === 1 && r['2:e1'] === 1 && !r.y && !r['1:y'] && !r['1:n'] && Object.keys(r).length === 3, r);
  r = await page.evaluate(() => { const a = cs.chapter(0); const b = cs.chapter(1); return [a.short, b.short]; });
  chk('6b převedený zápis platí: les krátce, město plně', r[0] === true && r[1] === false, r);
  const e2 = errs.slice();
  await browser.close();

  // ---------- 7) přeskočení úvodu tlačítkem (čistý začátek)
  ({ browser, page, errs } = await open(VP, { ls: { 'xm:T-host:tut': 3 }, wait: 600 }));
  await page.evaluate(INIT);
  r = await page.evaluate(() => { const T = window.__t; T.set('tut', 3); T.start(); const a = T.scT().st; cs.run(2.2); document.getElementById('csSkip').click(); const b = cs.run(0.2); const g = T.g(); return { a, b: b.st, y: g.y, intro: cs.ls('intro') }; });
  chk('7a úvod jde po 2 s přeskočit tlačítkem; hra začne ve výšce letu', r.a === 'intro' && r.b === 'play' && r.y > 150 && r.y < 350 && r.intro === 1, r);
  const e3 = errs.slice();
  await browser.close();
  // ---------- 8) K10: bonusy ve scénách. Bublina štítu (kruh r = 44 kolem Santy) a kroužek magnetu se ve scéně nekreslí;
  // úvod: let pokračuje, trvalý štít a gadget (Čepice = magnet ze startu) zůstanou a po scéně se zase kreslí;
  // konec kapitoly a finále: časované bonusy (sebraný štít na 20 s, magnet, dvojnásobné dárky) skončí, let scénou končí.
  ({ browser, page, errs } = await open(VP, { ls: { 'xm:T-host:tut': 3 }, wait: 600 }));
  await page.evaluate(INIT);
  const OUTD = process.env.OUT;
  r = await page.evaluate(() => {
    const T = window.__t, P = CanvasRenderingContext2D.prototype, a0 = P.arc, shots = {};
    // počítá nakreslené kruhy bubliny štítu (r = 44) a magnetu (r 60–100) při jednom snímku
    const look = (n) => { let sh = 0, mg = 0; P.arc = function (x, y, rr) { if (rr === 44) sh++; if (rr >= 60 && rr <= 100 && x === 0 && y === 0) mg++; return a0.apply(this, arguments); }; T.draw(); T.post(); P.arc = a0; if (n) shots[n] = document.getElementById('c').toDataURL('image/png'); return { sh, mg }; };
    const o = {};
    // úvod s trvalým štítem ze startu a Čepicí
    T.set('gad', 'cap'); T.set('one', { sh: 1 }); T.set('tut', 3); T.start();
    o.i0 = T.scT().st; cs.run(2.5); o.iIn = Object.assign(look('uvod'), T.k10());
    cs.run(8, (s) => s.st !== 'intro'); cs.run(0.3); o.iOut = Object.assign(look('po-uvodu'), T.k10(), { st: T.scT().st });
    // konec kapitoly: trvalý + sebraný štít, magnet, dvojnásobné dárky
    T.set('gad', null); T.set('one', { sh: 1 }); T.scene('e', 0); T.set('tScn', false); T.set('tut', 3);
    T.give('shield'); cs.run(0.2); T.k5set({ magT: 6 }); o.e0 = Object.assign(look('pred-koncem'), T.k10());
    cs.wait('pdone'); cs.run(1.5); o.eIn = Object.assign(look('konec-kapitoly'), T.k10());
    const e = cs.run(8, (s) => s.st !== 'pdone'); o.eEnd = { st: e.st };
    // finále se sebraným štítem
    T.set('one', { sh: 1 }); T.scene('h', 3); T.set('tScn', false); T.set('tut', 3); T.give('shield'); cs.run(0.2);
    o.h0 = T.k10(); cs.wait('home'); cs.run(2); o.hIn = Object.assign(look('finale'), T.k10());
    T.set('one', {});
    return { o, shots };
  });
  const o = r.o;
  chk('8a úvod: trvalý štít a magnet z Čepice existují, ale ve scéně se nekreslí', o.i0 === 'intro' && o.iIn.cs && o.iIn.shield === 1 && o.iIn.magT > 0 && o.iIn.sh === 0 && o.iIn.mg === 0, o.iIn);
  chk('8b po úvodu let pokračuje: trvalý štít i magnet z gadgetu zůstanou a zase se kreslí', o.iOut.st === 'play' && o.iOut.perm === 1 && o.iOut.magT > 0 && o.iOut.sh >= 1 && o.iOut.mg >= 1 && o.iOut.gad[0] === 'cap', o.iOut);
  chk('8c před koncem kapitoly: trvalý + sebraný štít a magnet se kreslí', o.e0.shield === 2 && o.e0.shT > 0 && o.e0.sh >= 1 && o.e0.mg >= 1, o.e0);
  chk('8d konec kapitoly: sebraný štít a magnet skončí, nic se nekreslí, žádné popisky', o.eIn.cs && o.eIn.shT === 0 && o.eIn.shield === 1 && o.eIn.magT === 0 && o.eIn.x2T === 0 && o.eIn.sledT === 0 && o.eIn.sh === 0 && o.eIn.mg === 0 && o.eIn.pops.length === 0, o.eIn);
  chk('8e let scénou konce kapitoly končí (obrazovka po letu)', o.eEnd.st === 'dead', o.eEnd);
  chk('8f finále: sebraný štít skončí a bublina se nekreslí', o.h0.shT > 0 && o.hIn.cs && o.hIn.shT === 0 && o.hIn.sh === 0 && o.hIn.mg === 0, { h0: o.h0.shT, hIn: o.hIn });
  if (OUTD) for (const n in r.shots) require('fs').writeFileSync(require('path').join(OUTD, 'k10-' + n + '.png'), Buffer.from(r.shots[n].split(',')[1], 'base64'));
  const e4 = errs.slice();
  await browser.close();
  // ---------- 9) K37: zvuky scén – které a kdy (čas scény), každý jednou; stejně i úsporně
  ({ browser, page, errs } = await open(VP, { ls: { 'xm:T-host:tut': 3 }, wait: 600 }));
  await page.evaluate(INIT);
  await page.evaluate(() => {
    const S = window.__fx.SFX, T = window.__t, p0 = S.play; window.L9 = [];
    const tm = () => { const s = T.scT(); return +(s.st === 'intro' ? s.it : s.st === 'ynew' ? s.ynT : s.homeT).toFixed(2); };
    S.cs = (n, a) => L9.push([n + (a == null ? '' : a), tm()]); S.play = (n, a) => (n === 'chapter' ? L9.push([n, tm()]) : p0(n, a));
    S.csCut = () => L9.push(['cut', tm()]);
    window.take = () => { const a = L9.map((x) => x[0] + '@' + x[1].toFixed(1)).join(' '); L9.length = 0; return a; };
  });
  const run9 = (low) => page.evaluate((low) => {
    const T = window.__t, o = {}; window.__fx.setLowFx(low);
    for (const f of [1, 2]) {
      T.csForce(f);
      if (f === 1) { T.scene('i'); take(); cs.run(8, (s) => s.st !== 'intro'); o.uvod = take(); }
      for (const p of [0, 1, 2]) { cs.chapter(p); take(); cs.run(8, (s) => s.st !== 'pdone'); o['k' + (p + 1) + (f > 1 ? 's' : '')] = take(); }
      T.set('yr', 1); cs.finale(true); take(); cs.run(9, (s) => s.st !== 'home'); o['fin' + (f > 1 ? 's' : '')] = take(); cs.run(9, (s) => s.st !== 'ynew'); o['utek' + (f > 1 ? 's' : '')] = take();
    }
    T.csForce(2); cs.chapter(0); take(); cs.run(0.5); T.csTap(); cs.run(0.2); o.preskok = take();
    T.set('yr', 1); cs.finale(true); take(); cs.run(0.5); T.csTap(); cs.run(0.1); o.preskokFin = take();
    T.csForce(0); window.__fx.setLowFx(false); return o;
  }, low);
  const q9 = await run9(false), z9 = await run9(true), names = (s) => s.replace(/@[\d.]+/g, '');
  for (const k in q9) console.log('     ' + k + ': ' + q9[k]);
  const W9 = { uvod: 'klaugh kfly kfall0 kfall1 kfall2 kfall3 kfall4 kfall5 kfall6', k1: 'kfly klaugh kfall0 kfall1 kfly kfall2 kfall3 kfall4 chapter', k2: 'klaugh kfly kfall0 kfall1 kfall2 kfall3 kfall2 kfall3 kfall4 chapter', k3: 'kfly klaugh zap thunder kfly chapter', fin: 'kfly finale', utek: 'klaugh kfly kfall0 kfall1 kfall2',
    k1s: 'klaugh kfall0 kfly chapter', k2s: 'kfly chapter', k3s: 'kfly chapter', fins: 'kfly finale', uteks: 'klaugh kfly kfall0 kfall1 kfall2', preskok: 'klaugh cut chapter', preskokFin: 'kfly cut finale' };
  for (const k in W9) chk('9 zvuky scény ' + k, names(q9[k]) === W9[k], names(q9[k]) === W9[k] ? undefined : q9[k]);
  chk('9 úsporný režim: stejné zvuky ve stejný čas', JSON.stringify(q9) === JSON.stringify(z9), JSON.stringify(q9) === JSON.stringify(z9) ? undefined : z9);
  const e5 = errs.slice();
  await browser.close();
  const E = e1.concat(e2, e3, e4, e5);
  console.log(`\n${ok} OK, ${bad} FAIL; chyby na stránce: ${JSON.stringify(E)}`);
  process.exit(bad || E.length ? 1 : 0);
})();
