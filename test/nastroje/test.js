const { open } = require('./h.js');
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
  const r = await page.evaluate(() => {
    const T = window.__t, L = [], ok = (n, c, x) => L.push((c ? 'OK   ' : 'FAIL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : ''));
    const run = (sec, f) => { for (let i = 0; i < sec * 60; i++) { if (f) f(); T.step(1 / 60); } };
    const mid = () => { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 300); };
    const { SV, SVC } = T.SV();
    T.set('tut', 3);
    // 1) hranice úseku
    window.__god = true; T.sec(0); T.start();
    let E = T.econ(); ok('start v úseku 0', E.scN === 0 && Math.abs(T.g().t) < 0.01, { scN: E.scN, t: T.g().t });
    run(39.5, mid); const before = T.state().score, ob0 = T.g().obs.length;
    ok('skóre v úseku 0 roste plynule k hranici', before > SV[0] * 0.97 && before < SV[0], before);
    run(1, mid); E = T.econ();
    ok('po hranici: odemčen úsek 1, skóre = pevná hranice', E.secU === 1 && E.scN === 1 && T.state().score >= SVC[1] && T.state().score < SVC[1] + 600, { secU: E.secU, sc: T.state().score });
    // klid po hranici: 2 s se neobjeví nová překážka vpravo
    let newOb = 0; for (let i = 0; i < 90; i++) { mid(); T.step(1 / 60); if (T.g().obs.some((o) => o.x > 1300 && !o._s)) { newOb++; T.g().obs.forEach((o) => (o._s = 1)); } }
    ok('klid po hranici (žádná nová překážka 1,5 s)', newOb === 0, newOb);
    // les 1: jen sloupy
    // 2) náraz -> Znovu z úseku, kde skončil
    window.__god = false; T.hold(false);
    let guard = 0; while (T.g().st === 'play' && guard++ < 60 * 200) { T.hold(guard % 240 < 120); T.step(1 / 60); }
    ok('náraz', T.g().st === 'dead', { st: T.g().st, t: T.g().t });
    const dzi = T.g().zi; run(2); E = T.econ();
    ok('konec letu: další start ze stejného úseku', E.secSel === dzi && E.screen === 'end', { secSel: E.secSel, dzi });
    ok('tlačítko Mapa na konci letu', !!document.getElementById('mapB'));
    ok('pomocná ruka počítá 1. náraz', E.hh[0] === dzi && E.hh[1] === 1, E.hh);
    T.start(); ok('Znovu startuje na začátku úseku', Math.abs(T.g().t - (dzi % 3) * 40) < 0.01 && T.g().zi === dzi, T.g().t);
    // 3) pomocná ruka
    for (let k = 0; k < 4; k++) { guard = 0; while (T.g().st === 'play' && guard++ < 60 * 200) { T.hold(guard % 240 < 120); T.step(1 / 60); } run(2); if (k < 3) { T.start(); ok('bez štítu po ' + (k + 2) + '. nárazu', !T.econ().hhOn && !T.g().shield, T.g().shield); } }
    E = T.econ(); ok('5 nárazů za sebou', E.hh[1] === 5, E.hh);
    T.start(); ok('6. pokus má štít zdarma', T.econ().hhOn && T.g().shield === 1, T.g().shield);
    // štít vydrží do nárazu a po doletění úseku se pomoc vypne
    window.__god = true; run(41, mid); E = T.econ(); ok('doletěl -> počítadlo vynulováno', E.hh[1] === 0 && E.secU === dzi + 1, E);
    // 4) konec kapitoly
    T.sec(2); T.start(); T.setT(116); run(20, mid);
    E = T.econ(); ok('kapitola dokončena', E.pasU === 1 && E.secU === 3 && T.state().score === SVC[3] && E.screen === 'end', { pasU: E.pasU, secU: E.secU, sc: T.state().score, scr: E.screen, st: T.g().st });
    ok('Další kapitola: start v úseku 3', E.secSel === 3, E.secSel);
    ok('text tlačítka', /Další kapitola/.test(document.getElementById('go').textContent), document.getElementById('go').textContent);
    T.start(); ok('2. kapitola od začátku', T.g().pas === 1 && T.g().t < 0.01 && T.econ().scN === 3, T.g().t);
    run(3, mid); ok('skóre ve 2. kapitole navazuje', T.state().score > SVC[3] && T.state().score < SVC[3] + 2500, T.state().score);
    // 5) start od záchytného bodu uprostřed kapitoly
    T.sec(7); T.start(); ok('start v úseku 7', T.g().pas === 2 && Math.abs(T.g().t - 40) < 0.01 && T.g().zi === 7 && T.state().score === SVC[7], { t: T.g().t, sc: T.state().score });
    // návrat do staršího úseku rekord nezvedne
    T.sec(7, 1); T.start(); run(5, mid); ok('starší úsek: skóre pod hranicí nejdál odemčeného', T.state().score < SVC[7], T.state().score);
    // 6) konec hry
    T.sec(11); T.start(); T.setT(118); run(40, mid);
    E = T.econ(); ok('hra dokončena', E.pasU === 4 && E.secU === 12 && T.state().score === SVC[12], { pasU: E.pasU, secU: E.secU, sc: T.state().score, st: T.g().st });
    // 7) další rok
    run(3); T.menu(); T.map();
    ok('mapa nabízí Další rok', !!document.querySelector('.mpy'), T.econ().yr);
    document.querySelector('.mpy').click(); E = T.econ(); ok('rok se spustil', E.yMode && T.g().st !== 'menu', { y: E.yMode, st: T.g().st });
    run(8, mid); ok('rok běží', T.state().score > 0, T.state().score);
    // 8) mapa: zamčený úsek nejde, odemčený spustí let
    window.__god = false; T.set('yPick', false); T.sec(4); T.menu(); T.map();
    document.querySelector('.mpb[data-s="6"]').click(); ok('zamčený úsek nespustí let', !!document.querySelector('.mapw'));
    document.querySelector('.mpb[data-s="2"]').click(); ok('odemčený úsek spustí let odtud', T.g().zi === 2 && Math.abs(T.g().t - 80) < 0.01 && T.g().st !== 'dead', { zi: T.g().zi, t: T.g().t, st: T.g().st });
    return L;
  });
  console.log(r.join('\n')); console.log('page errors:', errs);
  await browser.close();
  process.exit(r.some((x) => x.startsWith('FAIL')) || errs.length ? 1 : 0);
})();
