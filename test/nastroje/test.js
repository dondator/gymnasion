const { open } = require('./h.js');
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
  const r = await page.evaluate(() => {
    const T = window.__t, L = [], ok = (n, c, x) => L.push((c ? 'OK   ' : 'FAIL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : ''));
    const run = (sec, f) => { for (let i = 0; i < sec * 60; i++) { if (f) f(); T.step(1 / 60); } };
    const mid = () => { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 300); };
    const { SV, SVC } = T.SV();
    T.set('tut', 3);
    T.set('norev', 1); // krok 4: bez nabídky druhé šance (jinak by se hra při nárazu zastavila ve stavu "rev"); nabídku zkouší test4.js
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
    // K16: po dohrání se mapa i Hrát přepnou na rok 2 (dřív tlačítko „Další rok“ v mapě)
    ok('mapa po dohrání ukazuje rok 2', /Rok 2/i.test(document.querySelector('.mpy.on').textContent) && T.econ().yPick && document.querySelectorAll('.mapw [data-k]').length === 8, T.econ().yr);
    document.querySelector('.mapw [data-k="0"]').click(); E = T.econ(); ok('rok se spustil', E.yMode && T.g().st !== 'menu', { y: E.yMode, st: T.g().st });
    run(8, mid); ok('rok běží', T.state().score > 0, T.state().score);
    // 8) mapa: zamčený úsek nejde, odemčený spustí let
    window.__god = false; T.set('yPick', false); T.sec(4); T.menu(); T.map(1); // K16: mapa otevřená na roku 1 (výchozí je nejvyšší rok)
    document.querySelector('.mpb[data-s="6"]').click(); ok('zamčený úsek nespustí let', !!document.querySelector('.mapw'));
    document.querySelector('.mpb[data-s="2"]').click(); ok('odemčený úsek spustí let odtud', T.g().zi === 2 && Math.abs(T.g().t - 80) < 0.01 && T.g().st !== 'dead', { zi: T.g().zi, t: T.g().t, st: T.g().st });
    // ===== krok 6: rychlosti, nové hrozby kapitol 2–4, Další rok =====
    const K6 = window.__k6, kg = () => K6.g();
    // letí bez nárazů a sleduje: f(G, K) každý krok
    const fly = (sec, secs, f) => { window.__god = true; T.set('yPick', false); T.sec(12, sec); T.start(); for (let i = 0; i < secs * 60; i++) { mid(); T.step(1 / 60); if (f(T.g(), kg()) === false) break; } };
    T.sec(12, 3); T.set('yPick', false); T.start(); ok('rychlost 2. kapitoly začíná na 444 (K100)', Math.abs(T.vel() - 444.4) < 3, T.vel());
    T.sec(12, 6); T.start(); ok('rychlost 3. kapitoly začíná na 524 (K100)', Math.abs(T.vel() - 523.8) < 3, T.vel());
    T.sec(12, 9); T.start(); ok('rychlost 4. kapitoly začíná na 601 (K100)', Math.abs(T.vel() - 601.4) < 3, T.vel());
    ok('cedulka nové mechaniky na začátku úseku 4.1', kg().K6.ban && kg().K6.ban.k === 'mg', kg().K6.ban);
    // les: žádná nová hrozba, točení ani houpání
    { let bad = 0; fly(1, 39, (G, K) => { if (K.lcs.length || K.LT.ph || G.obs.some((o) => o.mg || o.spin || o.bob)) bad++; }); ok('les bez nových hrozeb, točení a houpání', bad === 0, bad); }
    // 2.1 řetězy: varování (blikání) aspoň 1 s před rozsvícením, bez točení a houpání, nejvýš dvě zvláštní hrozby
    { const w = {}; let n = 0, minW = 9, bad = 0, max = 0, cyc = 0, offBad = 0;
      fly(3, 39, (G, K) => { max = Math.max(max, K.kinds.n); if (G.obs.some((o) => o.spin || o.bob)) bad++;
        for (const c of K.lcs) { if (!c._id) c._id = ++n;
          // řetěz teď střídá svítí / nesvítí: měří se souvislé blikání před rozsvícením, které hráče zastihne (typ lit, blízko)
          // náhodný bonus saně letí 1,6× rychleji, takže blikání zkrátí (a řetězem prorazí): takový řetěz se do měření nepočítá
          if (G.sledT > 0) c._d = 1;
          if (c.st === 1) w[c._id] = (w[c._id] || 0) + 1 / 60; else if (c.st === 0) w[c._id] = 0;
          if (c.st === 2 && c.x > G.PX) { if (c._p === 0 || c._p === 1) cyc++; }
          if (c.st === 0 && c._p === 2) cyc++;
          if (!c.lit && c.st !== 0 && c.x < G.PX + 300 && c.x > G.PX - 100) offBad++;
          if (c.lit && c.st === 2 && c.x < G.PX + 420 && !c._d) { c._d = 1; minW = Math.min(minW, w[c._id] || 0); }
          c._p = c.st; } });
      ok('2.1: řetězy střídají svítí a nesvítí (K78: řetězů je míň, stačí jeden cyklus)', cyc >= 1, cyc); ok('2.1: řetěz, který má být u hráče zhasnutý, se blízko něj nerozsvítí', offBad === 0, offBad);
      ok('2.1: řetězy přilétají', n >= 2, n); ok('2.1: řetěz bliká aspoň 1 s, než se rozsvítí', minW >= 1 && minW < 9, minW);
      ok('2.1: bez točení a houpání', bad === 0, bad); ok('2.1: nejvýš dvě zvláštní hrozby najednou', max <= 2, max); }
    // rozsvícený řetěz zabíjí, zhasnutý ne
    { T.sec(12, 3); T.start(); window.__god = false; K6.spawn('lc'); const c = kg().lcs[kg().lcs.length - 1]; c.lit = false; c.a = Math.PI / 2; c.len = 600; c.y = 256;
      for (let i = 0; i < 200 && c.x > 100; i++) { mid(); T.step(1 / 60); } ok('zhasnutým řetězem jde proletět', T.g().st === 'play', T.g().st);
      K6.spawn('lc'); const d = kg().lcs[kg().lcs.length - 1]; d.lit = true; d.a = Math.PI / 2; d.len = 600; d.y = 256;
      for (let i = 0; i < 300 && T.g().st === 'play'; i++) { mid(); T.step(1 / 60); } ok('rozsvícený řetěz zabíjí', T.g().st === 'dead', T.g().st); run(2); }
    // 2.2 houpání ano, točení ne; 3.1 točení pomalé
    { let bob = 0, spin = 0; fly(4, 39, (G) => { if (G.obs.some((o) => o.bob)) bob++; if (G.obs.some((o) => o.spin)) spin++; }); ok('2.2: houpání začíná, točení ještě ne', bob > 0 && spin === 0, { bob, spin }); }
    { let mx = 0, n = 0; fly(6, 39, (G) => { for (const o of G.obs) if (o.spin) { n++; mx = Math.max(mx, Math.abs(o.spin)); } }); ok('3.1: točení je pomalé', n > 0 && mx < 0.62, mx); }
    // 3.2 blesky: příprava aspoň 2 s, varovná čára aspoň 1 s, během vlny nic nepřilétá, jen dárky
    { let prep = 0, warn = 0, minWarn = 9, minPrep = 9, newOb = 0, waves = 0, ph0 = 0, bolts = 0, max = 0;
      fly(7, 39.5, (G, K) => { const L2 = K.LT; max = Math.max(max, K.kinds.n);
        if (L2.ph === 1) prep += 1 / 60; if (L2.ph === 2 && ph0 === 1) { minPrep = Math.min(minPrep, prep); prep = 0; waves++; }
        if (L2.ph === 2) { for (const o of G.obs) if (!o._s && o.x > 1000) newOb++; if (G.balls.length) newOb++; }
        for (const o of G.obs) o._s = 1;
        const b = L2.cur; if (b && b.w > 0) warn += 1 / 60; if (b && b.s > 0 && !b._d) { b._d = 1; bolts++; minWarn = Math.min(minWarn, warn); warn = 0; }
        ph0 = L2.ph; });
      ok('3.2: vlny blesků přicházejí', waves >= 1 && bolts >= 2, { waves, bolts }); ok('3.2: před vlnou aspoň 2 s bez překážek', minPrep >= 1.99 && minPrep < 9, minPrep);
      ok('3.2: varovná čára aspoň 1 s před úderem', minWarn >= 1 && minWarn < 9, minWarn); ok('3.2: během vlny nepřilétají překážky', newOb === 0, newOb);
      ok('3.2: nejvýš dvě zvláštní hrozby najednou', max <= 2, max); }
    // blesk zabíjí toho, kdo zůstane na čáře
    { T.sec(12, 7); T.start(); window.__god = false; K6.wave(); let g2 = 0; while (T.g().st === 'play' && g2++ < 60 * 12) { const b = kg().LT.cur; if (b) T.hold(T.g().y + T.g().vy * 0.13 > b.ys[0]); else { window.__god = true; mid(); } if (b) window.__god = false; T.step(1 / 60); }
      ok('blesk zabíjí na varovné čáře', T.g().st === 'dead' && kg().K6.dead === 'lt', { st: T.g().st, d: kg().K6.dead }); run(2); }
    // 4.1 pohyblivé brány: mezera jezdí
    { let n = 0, mv = 0; fly(9, 39, (G) => { for (const o of G.obs) if (o.mg && o.low) { if (o._l != null && Math.abs(o._l - o.len) > 0.2) mv++; else n++; o._l = o.len; } }); ok('4.1: pohyblivé brány přilétají a mezera jezdí', n > 0 && mv > 30, { n, mv }); }
    { let max = 0; fly(10, 39.5, (G, K) => { max = Math.max(max, K.kinds.n); }); ok('4.2: nejvýš dvě zvláštní hrozby najednou', max <= 2, max); }
    // Další rok: záchytné body (K27: rok 2 po půlkách kapitol, ycU/ySel v půlkách), rychlost do stropu 880
    { window.__god = true; T.sec(12); T.set('yr', 2); T.set('yPick', true); K6.set('yck', 0); T.start();
      ok('rok: start od lesa', T.econ().yMode && T.g().pas === 0 && K6.yStartMax() === 0, { p: T.g().pas });
      // K16: výběr startu se po letu nastaví stejně jako v roce 1 (ySelBack z obrazovky po letu)
      T.setT(118.5); run(3, mid); T.y16do.ySelBack(); ok('rok: po kapitole se letí rovnou dál a odemkne se záchytný bod', T.g().st === 'play' && T.g().pas === 1 && K6.yStartMax() === 2 && K6.yStartGet() === 2, { st: T.g().st, pas: T.g().pas, u: K6.yStartMax() });
      T.start(); ok('rok: další let startuje na začátku 2. kapitoly', T.g().pas === 1 && T.g().t < 0.01 && T.state().score === T.y16do.yScAt(2, 1, 0), { pas: T.g().pas, t: T.g().t, sc: T.state().score });
      K6.yStartSet(0); T.start(); ok('rok: jde vybrat i start od lesa', T.g().pas === 0 && T.state().score === SVC[12], T.g().pas);
      ok('rok: zamčený záchytný bod nejde vybrat', K6.yStartSet(5) === 2, K6.yStartGet());
      T.set('yr', 2); K6.yStartSet(0); T.start(); const v2 = T.vel(); T.set('yr', 3); T.start(); const v3 = T.vel(); T.set('yr', 12); T.start(); T.setT(119); const v12 = T.vel();
      ok('rok: rok 2 začíná na 600 (720 × 0,85 × 0,98), rok 3 o trochu rychlejší (K100), strop 880', v3 > v2 && v3 / v2 < 1.03 && v12 <= 880.01 && Math.abs(v2 - 599.76) < 0.5, { v2, v3, v12 });
      let lc = 0; K6.set('yck', 2); T.set('yr', 2); T.start(); for (let i = 0; i < 60 * 30; i++) { mid(); T.step(1 / 60); if (kg().lcs.length) lc++; } ok('rok: nové mechaniky kapitol se objevují také', lc > 0, lc);
      K6.set('yck', 0); T.set('yPick', false); T.set('yr', 2); window.__god = false; }
    return L;
  });
  console.log(r.join('\n')); console.log('page errors:', errs);
  await browser.close();
  process.exit(r.some((x) => x.startsWith('FAIL')) || errs.length ? 1 : 0);
})();
