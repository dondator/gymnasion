// K92-menu: výzvy (medaile na jedno splnění) se za letu splní, když mají, a nesplní omylem. node test92.js
// Let v bezpečí (__god), bez překážek; výška, dárky a počítadla se nastavují háčky. Plus: hláška v letu, medaile po letu čeká, odměna jednou.
const { open } = require('./h.js');
const X = 'xm:T-host:';
const LS0 = { [X + 'intro']: 1, [X + 'tut']: 3, [X + 'fl']: 60, [X + 'pas']: 4, [X + 'sec']: 12, [X + 'yr']: 3, [X + 'yck']: [0, 0], [X + 'y16']: 1, [X + 'y27']: 1, [X + 'bank']: 1000 };
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else nBad++; console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0, wait: 700 });
  // jeden let: o = { sec | yr+ysel | rm, gad, one, s: vteřin (nejvýš), kazdy: 'js' každý snímek (má T, G, i, tt), az: 'konec' = letět až do konce letu (pasáž, domov) }
  const let1 = (o) => page.evaluate((o) => {
    const T = __t; T.k12do.set({ S: { vz: {} }, got: {}, clm: {} });
    T.set('norev', true); T.set('gad', o.gad || null); T.set('one', o.one || {}); T.set('hh', [0, 0]); T.set('upl', {});
    if (o.rm) { T.sec(12); T.k21do.go(); }
    else if (o.yr) { T.sec(12); T.set('yr', o.yr); T.set('yOld', 0); T.set('yPick', true); window.__k6.set('yck', o.ysel || 0); window.__k6.yStartSet(o.ysel || 0); T.start(); }
    else { T.set('yPick', false); T.sec(12, o.sec); T.start(); }
    window.__god = true; window.__j = 0;
    const f = o.kazdy ? new Function('T', 'G', 'i', 'tt', o.kazdy) : null, q = [];
    let i = 0, tt = 0;
    for (; i < 60 * (o.s || 700); i++) {
      const G = T.g();
      if (o.az && (G.st === 'dead' || (i > 60 && !T.k7().fl))) break;
      if (G.st === 'play') { tt += 1 / 60; if (!o.darky) T.k5set({ obs: [], nextObs: 1e9 }); T.k5set({ nextBall: 1e9 }); G.balls.length = 0; if (window.__k6.g().lcs) window.__k6.g().lcs.length = 0; if (!o.zem) T.k5set({ y: 300, vy: 0 }); if (!o.darky) T.k5set({ prs: [] }); if (f) f(T, G, i, tt); }
      for (const x of T.k7().q || []) if (x.med && !q.includes(x.txt)) q.push(x.txt);
      T.step(1 / 60);
    }
    if (o.padni) { window.__god = false; T.n8die(); }
    const fl = !!T.k7().fl;
    window.__god = false;
    return { vz: Object.keys(T.v92().vz).sort().join(), q: q.join('|'), t: +tt.toFixed(1), st: T.g().st, fl, wait: T.k12().wait.join(), mx: T.v92().X && T.v92().X.mx, nw: T.k12().nw.map((b) => b.k).join() };
  }, o);
  const N = await page.evaluate(() => __t.v92().N);
  ok('čísla výzev: 60 s bez země, 6 těsně v úseku, 8 komínů za sebou, aspoň 20 dárků v úseku, 120 s Rudého měsíce', N.vzd === 60 && N.tes === 6 && N.kom === 8 && N.ukl === 20 && N.rm === 120, N);
  // --- Nohy ze země
  let r = await let1({ sec: 0, s: 62, padni: 1 });
  ok('Nohy ze země: 61 s ve vzduchu splní, hláška „Nová medaile“ v letu, po letu čeká na vyzvednutí', r.vz === 'vvzd' && /Nová medaile: Nohy ze země/.test(r.q) && r.wait.includes('vvzd') && r.nw.includes('vvzd'), r);
  r = await let1({ sec: 0, s: 62, padni: 1, kazdy: 'if (i === 1800) T.k5set({ y: G.GROUND - 18, vy: 0 });' });
  ok('Nohy ze země: dotyk země po 30 s počítání vynuluje (30 + 31 s nestačí)', r.vz === '' && r.mx.air < 35, r);
  r = await let1({ sec: 0, s: 59, padni: 1 });
  ok('Nohy ze země: pád po 59 s nestačí', r.vz === '', r);
  // --- O vlásek
  r = await let1({ sec: 0, s: 20, padni: 1, kazdy: 'if (i > 60 && i % 60 === 0 && i <= 420) T.k5().N.near++;' });
  ok('O vlásek: 6 těsných průletů v jednom úseku splní (5 ne)', r.vz === 'vtes', r);
  r = await let1({ sec: 0, s: 50, padni: 1, kazdy: 'if ([2000, 2100, 2200, 2500, 2600, 2700].includes(i)) T.k5().N.near++;' });
  ok('O vlásek: 3 + 3 přes hranici úseku (40 s) nestačí', r.vz === '' && r.mx.tes === 3, r);
  // --- Komín za komínem
  r = await let1({ sec: 0, s: 5, padni: 1, kazdy: 'if (i === 100) T.k5().k5.chS = 7;' });
  ok('Komín za komínem: série 7 nestačí', r.vz === '', r);
  r = await let1({ sec: 0, s: 5, padni: 1, kazdy: 'if (i === 100) T.k5().k5.chS = 8;' });
  ok('Komín za komínem: série 8 splní', r.vz === 'vkom', r);
  // --- Uklizeno: dárky nechat chodit a každý přitáhnout k Santovi
  r = await let1({ sec: 0, s: 50, padni: 1, darky: 1, kazdy: 'for (const p of G.prs) if (p.x < G.PX + 200) { p.x = G.PX; p.y = G.y; }' });
  ok('Uklizeno: všechny dárky prvního úseku sebrané = splněno (úsek má desítky dárků)', r.vz.includes('vukl') && r.mx.sp[0] && r.mx.sp[0][1] === r.mx.sp[0][2] && r.mx.sp[0][2] >= 40, r);
  r = await let1({ sec: 0, s: 50, padni: 1, darky: 1, kazdy: 'for (const p of G.prs) if (p.x < G.PX + 200) { if (tt > 20 && tt < 20.5) p.vynech = 1; if (p.vynech) p.y = 60; else { p.x = G.PX; p.y = G.y; } }' });
  ok('Uklizeno: půl vteřiny minutých dárků a úsek se nepočítá', !r.vz.includes('vukl') && r.mx.sp[0] && r.mx.sp[0][1] < r.mx.sp[0][2], r);
  r = await let1({ sec: 0, s: 15, padni: 1, darky: 1, kazdy: 'for (const p of G.prs) if (p.x < G.PX + 200) { p.x = G.PX; p.y = G.y; }' });
  ok('Uklizeno: pád uprostřed úseku nic nedá', !r.vz.includes('vukl'), r);
  r = await let1({ sec: 0, s: 50, padni: 1, darky: 1, one: { head: 1 }, kazdy: 'for (const p of G.prs) if (p.x < G.PX + 200) { p.x = G.PX; p.y = G.y; }' });
  ok('Uklizeno: s Náskokem se první úsek nepočítá', !r.vz.includes('vukl'), r);
  // --- Bez dárku
  r = await let1({ sec: 0, az: 'konec' });
  ok('Bez dárku: celá pasáž (120 s) bez dárku až do konce kapitoly = splněno; vedle toho jen Nohy ze země', r.vz === 'vbez,vvzd' && r.t > 119 && r.mx.pg.join() === '0', r);
  r = await let1({ sec: 0, az: 'konec', darky: 1, kazdy: 'if (tt < 100) T.k5set({ prs: [] }); else if (!window.__j && G.prs.length) { G.prs[0].x = G.PX; G.prs[0].y = G.y; window.__j = 1; }' });
  ok('Bez dárku: jediný sebraný dárek a je po všem', !r.vz.includes('vbez') && r.mx.pg[0] >= 1, r);
  r = await let1({ sec: 0, s: 3, padni: 1 });
  ok('Bez dárku: pád po 3 s bez dárku nic nedá', r.vz === '', r);
  r = await let1({ sec: 1, az: 'konec' });
  ok('Bez dárku: start od záchytného bodu uprostřed pasáže se nepočítá', !r.vz.includes('vbez') && r.mx.pg.join() === '-1', r);
  r = await let1({ sec: 0, az: 'konec', one: { head: 1 } });
  ok('Bez dárku: s Náskokem se nepočítá', !r.vz.includes('vbez'), r);
  // --- Holýma rukama
  r = await let1({ sec: 9, az: 'konec' });
  ok('Holýma rukama: celá poslední pasáž až domů bez ničeho = splněno', r.vz.includes('vhol') && r.t > 119, r);
  r = await let1({ sec: 10, az: 'konec' });
  ok('Holýma rukama: od záchytného bodu uprostřed poslední pasáže ne', !r.vz.includes('vhol'), r);
  r = await let1({ sec: 9, az: 'konec', gad: 'bell' });
  ok('Holýma rukama: s gadgetem ne', !r.vz.includes('vhol'), r);
  r = await let1({ sec: 9, az: 'konec', one: { sh: 1 } });
  ok('Holýma rukama: se Štítem ne', !r.vz.includes('vhol'), r);
  r = await let1({ sec: 6, az: 'konec' });
  ok('Holýma rukama: konec třetí pasáže (není domov) ne', !r.vz.includes('vhol'), r);
  // --- Jedním dechem (rok 2+ jedním letem)
  r = await let1({ yr: 2, ysel: 0, az: 'konec' });
  ok('Jedním dechem: rok 2 od začátku až domů jedním letem = splněno (a s ním Holýma rukama)', r.vz.includes('vdec') && r.vz.includes('vhol') && r.t > 479, r);
  r = await let1({ yr: 2, ysel: 2, az: 'konec' });
  ok('Jedním dechem: rok 2 od záchytného bodu ne (Holýma rukama ano: poslední pasáž proletěl celou)', !r.vz.includes('vdec') && r.vz.includes('vhol'), r);
  r = await let1({ yr: 2, ysel: 0, az: 'konec', one: { head: 1 } });
  ok('Jedním dechem: s Náskokem ne', !r.vz.includes('vdec'), r);
  // --- Rudá hlídka
  r = await let1({ rm: 1, s: 119, padni: 1 });
  ok('Rudá hlídka: 119 s Rudého měsíce nestačí a klasické výzvy se v něm neplní', r.vz === '', r);
  r = await let1({ rm: 1, s: 122, padni: 1 });
  ok('Rudá hlídka: 2 minuty Rudého měsíce = splněno, nic dalšího', r.vz === 'vrm', r);
  // --- odměna jednou, medaile nejde splnit podruhé
  const c = await page.evaluate(() => { const b0 = __t.econ().bank, a = __t.k12do.medClaim('vrm'), b = __t.k12do.medClaim('vrm'); return { a, b, d: __t.econ().bank - b0, n: __t.k12().n }; });
  ok('vyzvednutí výzvy: +2 500 právě jednou', c.a === 2500 && c.b === 0 && c.d === 2500 && c.n === 1, c);
  console.log(`\n${nOk} OK, ${nBad} FAIL; chyby na stránce: ${JSON.stringify(errs)}`);
  await browser.close();
  process.exit(nBad || errs.length ? 1 : 0);
})();
