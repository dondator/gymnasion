// K16 + K27: struktura roků (rok 2 po půlkách kapitol) – bloky podle roku, odemykání záchytných bodů, výběr startu (mapa, přepínač roků), převod starých dat,
// skóre plynulé a navazující, žádný „Start od kapitoly“, pomocná ruka a restart po letu v roce 2+, obtížnost bez skoku.
// node test16.js  (obrázky nedělá; vzhled viz k16shot.js)
const { open } = require('./h.js');
(async () => {
  let bad = 0;
  const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
  const allErrs = [];
  // ---------- A) hlavní běh
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 }, wait: 600 });
    const R = await page.evaluate(() => {
      const T = window.__t, Y = T.y16do, K6 = window.__k6, out = [];
      const ok = (n, c, x) => out.push([n, !!c, x]);
      const run = (sec, f) => { for (let i = 0; i < Math.round(sec * 60); i++) { if (f && f() === false) break; T.step(1 / 60); } };
      const mid = () => { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 300); };
      const { SVC } = T.SV();
      T.set('tut', 3); T.set('norev', 1);
      const yr = (n, c) => { T.sec(12); T.set('yr', n); T.set('yOld', 0); T.set('ycU', c || 0); T.set('yPick', true); };
      // 1) struktura (K27: body v půlkách kapitol 0–7)
      ok('1a bloky (půlky): rok 2 = 8 půlek, roky 3 a 4 = 4 kapitoly, roky 5 a 6 = 2 × dvě kapitoly, rok 7 a 9 = celá cesta (K39)',
        JSON.stringify([2, 3, 4, 5, 6, 7, 9].map(Y.yBl)) === '[[0,1,2,3,4,5,6,7],[0,2,4,6],[0,2,4,6],[0,4],[0,4],[0],[0]]', [2, 3, 4, 5, 6, 7, 9].map(Y.yBl));
      ok('1b názvy bloků', Y.yBlName(3, 2) === 'Mezi mrakodrapy' && Y.yBlName(0, 2) === 'Lesem ke vsi' && Y.yBlName(1, 3) === 'Velkoměsto' && Y.yBlName(1, 4) === 'Velkoměsto' && /les.*\+.*Velkoměsto/i.test(Y.yBlName(0, 5)) && /mraky.*\+.*pól/i.test(Y.yBlName(1, 6)) && Y.yBlName(0, 7) === T.TXTU.yAll, [Y.yBlName(3, 2), Y.yBlName(1, 3), Y.yBlName(0, 5), Y.yBlName(0, 7)]);
      ok('1c půlka podle času: kapitola 1 v 59,9 s = 2, v 60 s = 3', Y.yHalfAt(1, 59.9) === 2 && Y.yHalfAt(1, 60) === 3 && Y.yHalfAt(3, 119) === 7);
      // 2) odemykání: rok 5 – přelet les→město nic neodemkne, město→nad mraky odemkne bod 4; rok 7 nic
      window.__god = true;
      yr(5); T.start(); T.setT(118.5); run(3, mid);
      let s = T.y16(); ok('2a rok 5: přes hranici les→město se letí dál, bod se neodemkne', T.g().st === 'play' && T.g().pas === 1 && s.ycU === 0, s);
      T.setT(118.5); run(3, mid); s = T.y16();
      ok('2b rok 5: na začátku nad mraky se odemkne 2. záchytný bod (půlka 4) a uloží', T.g().pas === 2 && s.ycU === 4 && JSON.stringify(JSON.parse(localStorage.getItem('xm:T-host:yck'))) === '[5,4]', s);
      ok('2c hláška „Uloženo“ (K40)', T.TXTU.yCk === 'Uloženo');
      yr(7); T.start(); for (let p = 0; p < 3; p++) { T.setT(118.5); run(3, mid); }
      s = T.y16(); ok('2d rok 7: celou cestou žádný záchytný bod', T.g().pas === 3 && s.ycU === 0 && T.g().st === 'play', s);
      yr(3); T.start(); T.setT(58.5); run(3, mid); const c3h = T.y16().ycU;
      for (let p = 0; p < 3; p++) { T.setT(118.5); run(3, mid); }
      s = T.y16(); ok('2e rok 3: záchytný bod na začátku každé kapitoly, v půlce ne', c3h === 0 && s.ycU === 6, { c3h, s });
      yr(4); T.start(); T.setT(118.5); run(3, mid); s = T.y16(); ok('2e2 rok 4: záchytný bod na začátku Velkoměsta (K39)', s.ycU === 2 && T.g().pas === 1, s);
      // rok 2: bod v půlce kapitoly (hláška a pár vteřin klidu jako na začátku kapitoly)
      yr(2); T.start(); T.setT(58.5); let to0 = T.k13().toasts; run(2, mid); let to1 = T.k13().toasts; run(1, mid);
      s = T.y16(); ok('2f rok 2: v polovině lesa se odemkne bod (půlka 1) s hláškou a uloží', s.ycU === 1 && to1 > to0 && JSON.stringify(JSON.parse(localStorage.getItem('xm:T-host:yck'))) === '[2,1]', { s, to0, to1 });
      T.setT(118.5); run(3, mid); s = T.y16(); ok('2g rok 2: začátek Velkoměsta = půlka 2', s.ycU === 2 && T.g().pas === 1, s);
      for (let p = 0; p < 5; p++) { T.setT(p % 2 ? 118.5 : 58.5); run(3, mid); }
      s = T.y16(); ok('2h rok 2: postupně až do 2. půlky pólu (bod 8 = půlka 7)', s.ycU === 7 && T.g().pas === 3, s);
      // klid po záchytném bodu v půlce: nová překážka nejdřív ~2 s po bodu
      yr(2); T.start(); T.setT(55); run(4.9, mid); { const n0 = T.g().obs.filter((o) => o.x > T.g().PX + 200).length; T.setT(59.9); const L0 = T.g().obs.length; let spawned = 0, pk = L0, kdy = null; run(1.6, () => { mid(); const n = T.g().obs.length; if (n > pk && T.g().t > 60.02) { spawned++; kdy = [+T.g().t.toFixed(2), T.g().obs.map((o) => o.k + ' ' + Math.round(o.x)).join()]; } pk = n; }); // posledních 0,1 s před bodem se překážka ještě narodit smí
        ok('2i rok 2: po bodu v půlce kapitoly pár vteřin bez nové překážky', spawned === 0, { spawned, n0, kdy }); }
      // 3) výběr startu: jen odemčený, zaokrouhlení dolů na začátek bloku
      yr(5, 4); ok('3a rok 5: start z půlky 2 = začátek bloku (les)', Y.yStartSet(2) === 0);
      ok('3b rok 5: start z půlky 6 = záchytný bod nad mraky (4)', Y.yStartSet(6) === 4);
      yr(5, 0); ok('3c zamčený záchytný bod nejde', Y.yStartSet(4) === 0);
      yr(2, 5); ok('3d rok 2: odemčená půlka jde, zamčená ne', Y.yStartSet(3) === 3 && Y.yStartSet(7) === 5);
      yr(3, 4); ok('3e rok 3: start z půlky 5 = začátek kapitoly (4)', Y.yStartSet(5) === 4);
      yr(2, 3); Y.yStartSet(3); T.start();
      ok('3f rok 2: start z 2. půlky Velkoměsta = kapitola 1, čas 60 s, skóre = hodnota bodu', T.g().pas === 1 && T.g().t === 60 && T.state().score === Y.yScAt(2, 1, 60) && T.g().zi === 4, { pas: T.g().pas, t: T.g().t, sc: T.state().score, zi: T.g().zi });
      run(2, mid); ok('3g start z půlky: bod se znovu neohlásí (ycU zůstane, let běží)', T.y16().ycU === 3 && T.g().st === 'play');
      // 4) skóre: rok 1 končí na SVC[12], rok 2 začíná tam, plynule, bez skoků (i přes hranici kapitol a půlek)
      ok('4a rok 2 začíná přesně na dohraném roce 1 (součet SV)', Y.yBase(2) === SVC[12] && Y.yScAt(2, 0, 0) === SVC[12], [Y.yBase(2), SVC[12]]);
      yr(2); Y.yStartSet(0); T.start(); ok('4b start roku 2 od lesa = součet SV', T.state().score === SVC[12], T.state().score);
      { T.setT(50); let prev = T.state().score, mx = 0, dec = 0; run(20, () => { mid(); const v = T.state().score; mx = Math.max(mx, v - prev); if (v < prev) dec++; prev = v; });
        ok('4c skóre roste plynule i přes půlku kapitoly (žádný pokles ani skok)', dec === 0 && mx <= Math.ceil(Y.yRate(2) / 60) + 1, { dec, mx }); }
      { T.setT(110); let prev = T.state().score, mx = 0, dec = 0; run(20, () => { mid(); const v = T.state().score; mx = Math.max(mx, v - prev); if (v < prev) dec++; prev = v; });
        ok('4c2 skóre roste plynule i přes hranici kapitol', dec === 0 && mx <= Math.ceil(Y.yRate(2) / 60) + 1 && T.g().pas === 1, { dec, mx }); }
      yr(2, 2); T.start(); ok('4d start ze záchytného bodu = hodnota bodu', T.state().score === Y.yScAt(2, 1, 0) && T.g().pas === 1, T.state().score);
      ok('4e body za sekundu v dalších rocích mírně rostou (rok 3 o 5 %)', Y.yRate(3) > Y.yRate(2) && Y.yRate(3) / Y.yRate(2) < 1.06, [Y.yRate(2), Y.yRate(3)]);
      ok('4f konec roku N = začátek roku N + 1', Y.yScAt(2, 3, 120) === Y.yBase(3) && Y.yScAt(3, 3, 120) === Y.yBase(4));
      ok('4g kdo je dál, má víc: rok 2 na konci < rok 3 na začátku < rok 3 nad mraky', Y.yScAt(2, 3, 119) < Y.yScAt(3, 0, 0) && Y.yScAt(3, 0, 1) < Y.yScAt(3, 2, 0));
      // 5) dokončení roku: finále → rok 3, záchytné body od začátku, skóre = začátek roku 3, rekord, medaile a statistika
      yr(2, 7); T.start(); T.setT(116); run(14, () => { mid(); return T.g().st === 'play' || T.g().st === 'home'; });
      for (let i = 0; i < 60 * 12 && T.scT().st !== 'dead'; i++) { T.csTap && i % 30 === 0 && T.csTap(); T.step(1 / 60); }
      s = T.y16(); ok('5a po finále roku 2 je rok 3, záchytné body od lesa', s.yr === 3 && s.ycU === 0 && s.ySel === 0 && s.yPick, s);
      ok('5b rekord roku = konec roku 2 = začátek roku 3', T.econ().ybest === Y.yBase(3), [T.econ().ybest, Y.yBase(3)]);
      { const m = T.k12().meds.find((q) => q.id === 'yr1'), n = T.k12().meds.find((q) => q.id === 'yr2'); ok('5c medaile Rok 2 je po doletu domů v roce 2 splněná, Rok 3 ne (K92)', m && m.lv === 1 && n && n.lv === 0, [m, n]); }
      T.k12do.stat(); const st = document.querySelector('.k12w, .k12b') ? document.body.innerText : '';
      ok('5d statistika „Nejvyšší rok“ = Rok 3', /Nejvyšší rok\s*Rok 3/i.test(st.replace(/\n/g, ' ')) || /Nejvyšší rok[\s\S]{0,20}Rok 3/i.test(st), st.slice(0, 200));
      document.querySelectorAll('.k12w, .svw').forEach((e) => e.remove());
      // 6) pomocná ruka v roce 2 (blok = půlka): 5 nárazů v bloku → štít; dolet na další blok ji vynuluje
      window.__god = false; yr(2, 2); T.set('hh', [0, 0]);
      const crash = (p) => { Y.yStartSet(p == null ? 2 : p); T.start(); run(90, () => { T.hold(false); return T.g().st === 'play'; }); return T.g().st; };
      const st5 = []; for (let i = 0; i < 5; i++) st5.push(crash());
      s = T.y16(); ok('6a 5 nárazů v půlce roku 2 se počítá v bloku (klíč 202)', s.hh[0] === 202 && s.hh[1] === 5, { hh: s.hh, st5 });
      Y.yStartSet(2); T.start(); s = T.y16(); ok('6b šestý let má štít zdarma (pomocná ruka)', s.hhOn && T.g().shield >= 1, { hhOn: s.hhOn, sh: T.g().shield });
      window.__god = true; T.setT(58.5); run(3, mid); s = T.y16(); ok('6c dolet na další blok (půlka) pomocnou ruku vynuluje', s.hh[0] === 203 && s.hh[1] === 0, s.hh);
      window.__god = false; yr(2, 4); T.set('hh', [202, 4]); crash(4); s = T.y16(); ok('6d náraz v jiném bloku počítá znovu od 1', s.hh[0] === 204 && s.hh[1] === 1, s.hh);
      yr(2, 3); T.set('hh', [203, 5]); Y.yStartSet(3); T.start(); s = T.y16(); ok('6e štít pomocné ruky i při startu z 2. půlky', s.hhOn && s.hk === 203, s);
      // 7) restart po letu (pravidlo jako v roce 1)
      window.__god = true;
      yr(2, 4); Y.yStartSet(4); T.start(); Y.ySelBack(); ok('7a pád v nejdál odemčeném bloku → znovu odtud', T.y16().ySel === 4);
      Y.yStartSet(2); T.start(); T.setT(58.5); run(3, mid); Y.ySelBack(); ok('7b pád ve starším bloku → znovu odtamtud, kde hráč startoval', T.y16().ySel === 2, T.y16());
      Y.yStartSet(4); T.start(); T.setT(58.5); run(3, mid); Y.ySelBack(); ok('7c dolet na nový záchytný bod v půlce → další let od něj', T.y16().ySel === 5 && T.y16().ycU === 5, T.y16());
      yr(3, 2); Y.yStartSet(2); T.start(); T.setT(70); Y.ySelBack(); ok('7d rok 3: pád v 2. půlce kapitoly → znovu od jejího začátku', T.y16().ySel === 2, T.y16());
      // 8) žádný „Start od kapitoly“, štítek místa a mapa
      yr(2, 3); Y.yStartSet(3); T.menu();
      const chip = document.querySelector('.mnY').textContent + ' · ' + document.querySelector('.mnP em').textContent;
      ok('8a tlačítko Hrát ukazuje „Rok 2 · Mezi mrakodrapy“ (K50)', /Rok 2 · 4\/8\s*·\s*Mezi mrakodrapy/i.test(chip), chip);
      ok('8b nikde „Start od kapitoly“ ani „od kapitoly“', !/od kapitoly/i.test(document.body.innerHTML) && T.TXTU.yStart === undefined && T.TXTU.yearFrom === undefined);
      T.map(); const hb = () => [...document.querySelectorAll('.mapw [data-k]')];
      ok('8c mapa roku 2: karta Rok 2, 4 sloupce kapitol po dvou půlkách (8 tlačítek)', /Rok 2/.test(document.querySelector('.mpy.on').textContent) && document.querySelectorAll('.k27c').length === 4 && hb().length === 8 && document.querySelectorAll('.k27c .k27h').length === 8 && !document.querySelector('.mapw [data-s]'));
      ok('8d bez „Start od kapitoly“ i v mapě; půlky mají vlastní názvy (TXTU.yHalf)', !/od kapitoly/i.test(document.querySelector('.mapw').textContent) && hb().every((b, i) => b.textContent.indexOf(T.TXTU.yHalf[i]) >= 0 && +b.dataset.k === i));
      ok('8e stav bodů: 1–3 hotové, 4 aktuální, 5–8 zamčené; sloupce pólu a mraků zamčené', ['dn', 'dn', 'dn', 'nw', 'lk', 'lk', 'lk', 'lk'].every((c, i) => hb()[i].classList.contains(c)) && [...document.querySelectorAll('.k27c')].map((c) => c.classList.contains('lk')).join() === 'false,false,true,true');
      { const R = (e) => e.getBoundingClientRect(), bs = hb();
        ok('8e2 texty půlek se vejdou (nepřetékají) a tlačítko je v sloupci', bs.every((b) => { const sp = b.querySelector('span'); return sp.scrollWidth <= sp.clientWidth + 1 && R(b).right <= R(b.closest('.k27c')).right + 0.5; }));
        ok('8e3 mapa se vejde do obrazovky', R(document.querySelector('.ak-map')).bottom <= innerHeight + 0.5, R(document.querySelector('.ak-map')).bottom); }
      { const p0 = T.g().pas, t0 = T.g().t; document.querySelector('.mapw [data-k="5"]').click(); ok('8f zamčený bod nespustí let', !!document.querySelector('.mapw') && T.g().pas === p0 && T.g().t === t0); }
      document.querySelector('.mpy[data-yv="1"]').click(); ok('8g přepínač: Rok 1 ukáže 12 úseků', document.querySelectorAll('.mpb[data-s]').length === 12 && /Rok 1/.test(document.querySelector('.mpy.on').textContent));
      document.querySelector('.mpb[data-s="4"]').click(); ok('8h úsek roku 1 spustí příběh (ne rok)', !T.econ().yMode && T.g().zi === 4 && T.g().st === 'play', { y: T.econ().yMode, zi: T.g().zi });
      T.menu(); ok('8i Hrát pak ukazuje úsek roku 1', /Rok 1/.test(document.querySelector('.mnY').textContent));
      yr(2, 3); T.menu(); T.map(); document.querySelector('.mapw [data-k="3"]').click();
      ok('8i2 klik na odemčenou 2. půlku spustí let z poloviny kapitoly', T.econ().yMode && T.g().pas === 1 && T.g().t === 60 && T.g().st === 'play', { pas: T.g().pas, t: T.g().t });
      yr(5, 0); T.menu(); T.map(); ok('8j rok 5: mapa 2 bloky přes dvě kapitoly', document.querySelectorAll('.mpk').length === 2 && document.querySelector('.mpk[data-k="4"]').style.gridColumn.indexOf('span 2') >= 0 && document.querySelector('.mpk[data-k="4"]').style.gridColumn.indexOf('3') === 0);
      document.querySelector('.mpy[data-yv="3"]').click(); ok('8k starší rok 3: 4 kapitoly, všechny odemčené', document.querySelectorAll('.mpk.lk').length === 0 && document.querySelectorAll('.mpk').length === 4 && [...document.querySelectorAll('.mpk')].map((b) => b.dataset.k).join() === '0,2,4,6');
      document.querySelector('.mpy[data-yv="2"]').click(); ok('8k2 starší rok 2: 8 půlek, všechny hotové', hb().length === 8 && hb().every((b) => b.classList.contains('dn')));
      document.querySelector('.mapw [data-k="5"]').click(); s = T.y16(); ok('8l start ze staršího roku 2 (nad mraky, 2. půlka)', T.econ().yMode && s.yP === 2 && s.yOld === 2 && T.g().pas === 2 && T.g().t === 60 && s.yr === 5, s);
      T.setT(118.5); run(3, mid); ok('8m starší rok neodemyká body aktuálního roku', T.y16().ycU === 0);
      T.set('yOld', 0); T.map(); ok('8n výchozí v mapě je zase nejvyšší rok', /Rok 5/.test(document.querySelector('.mpy.on').textContent));
      document.querySelector('.mapw') && document.querySelector('.mapw').remove();
      // K18: rok 7+ = jedna dlaždice přes celou šířku s ikonami kapitol a pruhem „nejdál“
      yr(7, 0); T.set('ybest', Y.yBase(7) + Y.yRate(7) * 170); T.menu(); T.map();
      { const w = document.querySelector('.mpk.k18w'), fi = w && w.querySelector('.k18b>i'), fl = w && w.querySelector('.k18b>em'), R = (e) => e.getBoundingClientRect();
        ok('8o rok 7: jedna dlaždice, 4 kapitoly s ikonou nad pruhem, bez „Nejdál“', document.querySelectorAll('.mpk').length === 1 && !!w && w.querySelectorAll('.k18n .k18i').length === 4 && !/nejdál/i.test(w.textContent));
        const pc = parseFloat(fi.style.width), ex = 170 / 480 * 100, fr = R(fi).right, pl = R(fl);
        ok('8o2 výplň = nejdál (170 s z 480) a končí uprostřed hvězdy', Math.abs(pc - ex) < 0.2 && fr >= pl.left - 0.6 && fr <= pl.right + 0.6, { pc, ex, fr, pl: [pl.left, pl.right] });
        ok('8o3 hvězda na konci pruhu (≤ 34 px na ploše 1280), žádná vlaječka', fl.querySelector('svg').getBoundingClientRect().width <= 34 * R(document.querySelector('.ak-st')).width / 1280 + 0.5);
        ok('8o4 nedoletěné kapitoly ztlumené (Nad mraky, Severní pól)', [...w.querySelectorAll('.k18n')].map((e) => e.classList.contains('fd')).join() === 'false,false,true,true'); }
      document.querySelector('.mapw').remove();
      // K18: záložky roků jen čísla; rok 3 = 4 velké dlaždice-tlačítka bez řádku vysvětlení
      yr(6, 0); T.menu(); T.map(3);
      { const tb = [...document.querySelectorAll('.mpy')], R = (e) => e.getBoundingClientRect();
        ok('8p cesta roků: 6 karet „Rok N“, jedna vybraná a větší', tb.length === 6 && tb.every((b) => /^Rok \d$/.test(b.getAttribute('aria-label')) && b.textContent.includes(b.getAttribute('aria-label'))) && document.querySelectorAll('.mpy.on').length === 1);
        const ks = [...document.querySelectorAll('.mpk')];
        ok('8q rok 3: 4 dlaždice s ikonou a názvem, žádný řádek vysvětlení ani druhá řada tlačítek', ks.length === 4 && ks.every((k) => k.querySelectorAll('.k18i').length === 1 && k.querySelector('.k18n b')) && !document.querySelector('.ak-mhint') && !document.querySelector('.mpb'));
        const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        ok('8r název nikdy nezasahuje do stavu ani čísla', ks.every((k) => !hit(R(k.querySelector('.k18n b')), R(k.querySelector(':scope>u'))) && !hit(R(k.querySelector('.k18n b')), R(k.querySelector(':scope>i'))))); }
      document.querySelector('.mapw').remove(); T.map(4); ok('8r2 rok 4: 4 dlaždice jako rok 3', [...document.querySelectorAll('.mpk')].map((b) => b.dataset.k).join() === '0,2,4,6');
      document.querySelector('.mapw').remove(); T.map(6);
      { const ks = [...document.querySelectorAll('.mpk')], R = (e) => e.getBoundingClientRect(), tops = ks.flatMap((k) => [...k.querySelectorAll('.k18i')].map((e) => Math.round(R(e).top)));
        ok('8s rok 6: obě dlaždice stejně – dvě ikony vedle sebe s „+“', ks.length === 2 && ks.every((k) => k.querySelectorAll('.k18i').length === 2 && k.querySelector('.k18pl')) && tops.every((v) => Math.abs(v - tops[0]) <= 1), tops); }
      document.querySelector('.mapw').remove();
      // 9) mise „proleť úsek“ se v roce 2+ nenabízí
      yr(2); let secM = 0; for (let i = 0; i < 300; i++) if (T.k7do.k7Gen(2 + (i % 2), []).k === 'sec') secM++;
      ok('9a mise „proleť N úseků“ v roce 2+ není', secM === 0, secM);
      // 10) obtížnost a rychlost (K27: stlačené pásmo)
      const V = 720, cap = 880;
      const bands = [[0.85, 0.9], [0.9, 0.95], [0.95, 1], [1, 1.03]];
      { let bad2 = [];
        for (const N of [2, 3, 4, 6, 9]) for (let p = 0; p < 4; p++) for (const u of [0, 0.5, 1]) {
          const ex = Math.min(cap, V * (bands[p][0] + (bands[p][1] - bands[p][0]) * u) * T.y16().Y16.vN[Math.min(7, N)]), v = Y.yVAt(N, p, u * 120);
          if (Math.abs(v - ex) > 1e-6) bad2.push([N, p, u, v, ex]); }
        ok('10b rychlost roku N: pásmo 85→103 % V × Y16.vN (K78: 0,95–0,97), strop 880', !bad2.length, bad2.slice(0, 4)); }
      ok('10c pásmo bez skoku na hranicích kapitol (konec = začátek další)', [2, 3, 5].every((N) => [0, 1, 2].every((p) => Math.abs(Y.yVAt(N, p, 120) - Y.yVAt(N, p + 1, 0)) < 1e-9)));
      ok('10d strop 880 platí ve všech rocích', [2, 5, 12, 31].every((N) => [0, 1, 2, 3].every((p) => Y.yVAt(N, p, 120) <= cap)));
      yr(2); Y.yStartSet(0); T.start(); const v2s = T.vel(); T.setT(119.9); const v2e = T.vel();
      ok('10e rok 2 ve hře: start 581 px/s (85 % V = 720 × 0,95), konec lesa 616 (90 %)', Math.abs(v2s - 581.4) < 0.5 && Math.abs(v2e - 615.6) < 0.5, { v2s, v2e });
      const gT = (n, p, tt) => { yr(n, p); Y.yStartSet(p); T.start(); T.setT(tt); return K6.g ? Y.y1v('gT', p >> 1, 80 + tt / 3) / T.y16().dnK : 0; };
      ok('10f hustota roku 2 (K78): základní rozestup v lese 1,2–2 s', gT(2, 0, 0) >= 1.2 && gT(2, 0, 0) <= 2 && gT(2, 0, 40) >= 1.2 && gT(2, 0, 40) <= 2, [gT(2, 0, 0), gT(2, 0, 40)]);
      // K39: hustota roků 3+ podle tabulek Y16.dN / sN / lN (řádek 7 platí dál × dK7), rok 2 = 1, Rudý měsíc po staru
      { const Q = T.y16().Y16, at = (n, h) => { yr(n, h); Y.yStartSet(h); T.start(); return T.y16(); }, bad2 = [];
        const k2 = at(2, 0), k3 = at(3, 0);
        ok('10g rychlost roku 2 a 3 z tabulky Y16.vN, hustota roku 2 z tabulky', Math.abs(k3.spK - Q.vN[3]) < 1e-9 && k2.spK === Q.vN[2] && k2.dnK === Q.dN[2][0], [k2.dnK, k3.spK]);
        for (const n of [2, 3, 4, 5, 6, 7, 15]) { at(n, 0); const g = 1 /* K92: rok nad 7 se neletí; hráč v roce 15 je dohraný a letí rok 7 bez přirážky dK7 */, q = Math.min(7, n);
          for (let p = 0; p < 4; p++) { if (p) { T.setT(119.98); for (let i = 0; i < 3; i++) T.step(1 / 60); } if (T.g().pas !== p) bad2.push([n, p, 'kapitola', T.g().pas]); T.setT(60); const ex = Q.dN[q][p] * g;
            if (Math.abs(T.y16().dnK - ex) > 1e-9 || Math.abs(Y.ydv('gT') - Y.y1v('gT', p, 100) / ex) > 1e-9 || Math.abs(Y.ydv('bb') - Y.y1v('bb', p, 100) * Q.sN[q][p]) > 1e-9 || Math.abs(Y.yLtK() - Q.lN[q][p]) > 1e-9) bad2.push([n, p, T.y16().dnK, ex]);
            if (ex < 0.3 || ex > 3) bad2.push([n, p, 'mimo 0,3–3', ex]); } }
        ok('10g2 roky 2+: hustota, zvláštní překážky a blesky podle tabulek Y16, hustota 0,3–3 (K78)', !bad2.length, bad2.slice(0, 4));
        { const D = T.e57(), b5 = [], f = (z, k) => { yr(0); T.set('yPick', false); T.sec(z, z); T.start(); return K6.g && T.e57v(k, 1); };
          for (const k of ['gT', 'v', 'bl', 'gh', 'len', 'gy', 'sN']) if (D[k].length !== 13) b5.push(k);
          ok('10g5 rok 1 (K78): zmírnění má 13 hodnot a drží celý rok (rozestupy aspoň × 1,4, rychlost nejvýš × 1)', !b5.length && D.gT.every((x) => x >= 1.4) && D.v.every((x) => x <= 1) && Math.abs(f(2, 'gT') - D.gT[2]) < 1e-9, b5); }
        // K82: Rudý měsíc má vlastní pravidla (RMP ve hře): rychlost, rozestupy i zvláštní překážky jen podle času letu T (kolo = 120 s),
        // tabulky roků (Y16.vN / dN / sN / eN) ani zmírnění roku 1 (K57E) se ho netýkají. Dřív 10g3 / 10g4 hlídaly staré vzorce
        // (kolo N = rok N, hustota + 4 % a rychlost × 1,035 za kolo); ty v Rudém měsíci od K82 neplatí.
        yr(5); T.menu(); T.k21do.go(); const bad3 = [], b4 = [], R = T.k21().RM, D = T.k21do;
        for (const k of [1, 2, 3, 6, 9, 14]) { T.k21do.set({ k }); const TT = (k - 1) * 4 * R.P, dn = Math.min(R.dMx, 1 + R.dK * Math.max(0, TT - R.tc)), g = (R.g1 + (R.g0 - R.g1) * Math.exp(-TT / R.tg)) / dn,
            v = 880 - (880 - R.v0) * Math.exp(-Math.max(0, TT - R.tw) / R.tv);
          if (Math.abs(T.y16().dnK - dn) > 1e-9 || Math.abs(Y.ydv('gT') - g) > 1e-9 || Math.abs(Y.ydv('gate') - Math.min(0.65, Y.y1v('gate', 0, 80) * D.e('sN', TT))) > 1e-9 || Math.abs(Y.ydv('mL') - Y.y1v('mL', 0, 80) * D.e('len', TT)) > 1e-9
            || Y.yLtK() !== (k < 4 ? 1 : T.y16().Y16.lN[4][0]) || T.y16().yL !== undefined && T.y16().yL !== 0) bad3.push([k, T.y16().dnK, dn, Y.ydv('gT'), g]);
          if (Math.abs(T.vel() - v) > 1e-9 || T.vel() !== Y.yV(0) || T.vel() > cap || (k === 1 && T.vel() !== 300)) b4.push([k, T.vel(), v]); }
        { const Q = T.y16().Y16, d0 = JSON.stringify(Q.dN), v0 = JSON.stringify(Q.vN); T.k21do.set({ k: 3 }); const a = [T.vel(), Y.ydv('gT'), Y.ydv('bl')];
          for (const n in Q.dN) { Q.dN[n] = Q.dN[n].map((x) => x * 3); Q.vN[n] *= 0.5; }
          const b = [T.vel(), Y.ydv('gT'), Y.ydv('bl')]; Q.dN = JSON.parse(d0); Q.vN = JSON.parse(v0);
          if (JSON.stringify(a) !== JSON.stringify(b)) bad3.push(['tabulky roků mění Rudý měsíc', a, b]); }
        ok('10g4 Rudý měsíc (K82): rychlost jen podle času letu, ke stropu 880 (tabulka vN ani kolo ji nemění), bez klidu navíc', !b4.length && Y.yCalm() === 0, b4);
        ok('10g3 Rudý měsíc (K82): rozestupy, hustota u stropu rychlosti a zvláštní překážky podle času letu (tabulky roků se ho netýkají; K60: podíl vícenásobných blesků od kola 4 jako rok 4)', !bad3.length, bad3);
        T.menu(); }
      // přes hranici kapitol i půlek v jednom letu bez cuknutí
      // (základní rychlost bez saní / bonusů: Y.yV = baseV)
      const bv = () => Y.yV(T.g().t);
      yr(3); T.start(); T.setT(118); let vmx = 0, vp = bv(); run(8, () => { mid(); const v = bv(); vmx = Math.max(vmx, Math.abs(v - vp)); vp = v; });
      ok('10h rok 3 přes hranici les→město: rychlost bez cuknutí (nejvýš 2 px/s za snímek)', vmx < 2, vmx);
      yr(2); T.start(); T.setT(57); vmx = 0; vp = bv(); run(6, () => { mid(); const v = bv(); vmx = Math.max(vmx, Math.abs(v - vp)); vp = v; });
      ok('10i rok 2 přes půlku kapitoly: rychlost bez cuknutí', vmx < 2, vmx);
      // 11) banner a HUD v roce 2 (start z půlky) a 4 se kreslí bez chyby
      yr(2, 3); Y.yStartSet(3); T.start(); run(0.5, mid); T.draw(); T.post();
      yr(4, 4); Y.yStartSet(4); T.start(); run(0.5, mid); T.draw(); T.post();
      yr(6, 4); Y.yStartSet(4); T.start(); run(0.5, mid); T.draw(); T.post();
      window.__god = false;
      return out;
    });
    for (const [n, c, x] of R) ok(n, c, x);
    allErrs.push(...errs);
    await browser.close();
  }
  // ---------- B) převod uložených dat (K27: rok N ≥ 2 → N + 1, bod na stejném místě cesty, rekord přepočten)
  const SB = (N, sec) => `(__t.y16do.yBase(${N}) + __t.y16do.yRate(${N}) * ${sec})`;
  for (const [yr, yck, y16, best, expY, expC, expSec, nm] of [
    [2, [2, 3], 0, 987654, 3, 6, 360, 'rok 2 (před K16), kapitola 4 → rok 3, půlka 6'],
    [3, [3, 1], 0, 987654, 4, 0, 0, 'rok 3, kapitola 2 → rok 4, les (dolů na začátek tehdejšího bloku)'],
    [3, [3, 3], 0, 987654, 4, 4, 240, 'rok 3, kapitola 4 → rok 4, nad mraky (půlka 4)'],
    [4, [4, 2], 0, 987654, 5, 0, 0, 'rok 4, kapitola 3 → rok 5, start'],
    [3, [2, 3], 0, 987654, 4, 0, 0, 'záznam z minulého roku → start'],
    [2, [2, 1], 1, 'Y2_200', 3, 2, 200, 'rok 2 se skóre C (200 s, Velkoměsto) → rok 3, půlka 2, rekord na 200 s roku 3'],
    [2, [2, 0], 1, 'Y2_9999', 3, 0, 479, 'rekord nad koncem roku → nejvýš konec roku'],
  ]) {
    // rekord po K16 (skóre C) se spočítá na stránce: Y2_200 = yBase(2) + 200 × yRate(2)
    const ls = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:pas': 4, 'xm:T-host:sec': 12, 'xm:T-host:yr': yr, 'xm:T-host:yck': yck, 'xm:T-host:ybest': typeof best === 'number' ? best : 285000 + 1100 * +best.split('_')[1] };
    if (y16) ls['xm:T-host:y16'] = 1;
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls, wait: 600 });
    const r = await page.evaluate((e) => ({ s: __t.y16(), best: __t.econ().ybest, ex: Math.floor(eval(e)), sv: __t.SV().SVC[12], chip: (document.querySelector('.mnY') || {}).textContent, mark: localStorage.getItem('xm:T-host:y27'), yck: localStorage.getItem('xm:T-host:yck'), lyr: localStorage.getItem('xm:T-host:yr') }), SB(expY, expSec));
    ok('B převod: ' + nm, r.s.yr === expY && r.s.ycU === expC && r.s.ySel === expC && r.s.yPick && r.lyr === String(expY) && r.yck === JSON.stringify([expY, expC]), r);
    ok('B převod: rekord = stejné místo v novém roce, Hrát „Rok ' + expY + '“, značka y27', r.best === r.ex && new RegExp('Rok ' + expY).test(r.chip) && r.mark === '1', r);
    if (yr === 2 && !y16) {
      // h.js při novém načtení znovu podstrčí staré hodnoty; značka y27 už je uložená, takže se nic nepřevádí
      await page.reload(); await page.waitForTimeout(600);
      const q = await page.evaluate(() => ({ yr: __t.y16().yr, best: __t.econ().ybest }));
      ok('B převod proběhne jen jednou', q.yr === 2 && q.best === 987654, q);
    }
    allErrs.push(...errs);
    await browser.close();
  }
  // K39: uložený záchytný bod ze staré struktury se zaokrouhlí dolů na platný začátek bloku, jinak se nic nepřevádí
  for (const [yr, h, exp] of [[4, 4, 4], [4, 5, 4], [5, 0, 0], [5, 6, 4], [6, 3, 0], [7, 4, 0]]) {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:pas': 4, 'xm:T-host:sec': 12, 'xm:T-host:yr': yr, 'xm:T-host:yck': [yr, h], 'xm:T-host:y16': 1, 'xm:T-host:y27': 1 }, wait: 600 });
    const r = await page.evaluate(() => { const s = __t.y16(); __t.map(); __t.start(); return { yr: s.yr, ycU: s.ycU, ySel: s.ySel, pas: __t.g().pas, t: __t.g().t }; });
    ok(`B2 uložený rok ${yr}, půlka ${h} → start z půlky ${exp}`, r.yr === yr && r.ycU === exp && r.ySel === exp && r.pas === exp >> 1 && r.t === 0, r);
    allErrs.push(...errs);
    await browser.close();
  }
  {
    // hráč v roce 1 se nepřevádí
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:sec': 5 }, wait: 600 });
    const r = await page.evaluate(() => ({ yr: __t.y16().yr, mark: localStorage.getItem('xm:T-host:y27') }));
    ok('B rok 1 beze změny (značka uložena)', r.yr < 2 && r.mark === '1', r);
    allErrs.push(...errs);
    await browser.close();
  }
  console.log(L.join('\n'));
  const n = L.filter((x) => x.startsWith('OK')).length;
  console.log(n + ' OK, ' + bad + ' FAIL; chyby na stránce: ' + JSON.stringify(allErrs));
  process.exit(bad || allErrs.length ? 1 : 0);
})();
