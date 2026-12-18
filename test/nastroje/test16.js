// K16: struktura roků – bloky podle roku, odemykání záchytných bodů, výběr startu (mapa, přepínač roků), převod starých dat,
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
      // 1) struktura
      ok('1a bloky: rok 2 = 4 kapitoly, rok 3 = 2 bloky (les, nad mraky), rok 4 a 9 = celá cesta',
        JSON.stringify([Y.yBl(2), Y.yBl(3), Y.yBl(4), Y.yBl(9)]) === '[[0,1,2,3],[0,2],[0],[0]]', [Y.yBl(2), Y.yBl(3), Y.yBl(4)]);
      ok('1b názvy bloků', Y.yBlName(1, 2) === 'Velkoměsto' && /les.*\+.*Velkoměsto/i.test(Y.yBlName(0, 3)) && Y.yBlName(0, 4) === T.TXTU.yAll, [Y.yBlName(1, 2), Y.yBlName(0, 3), Y.yBlName(0, 4)]);
      // 2) odemykání: rok 3 – přelet les→město nic neodemkne, město→nad mraky odemkne bod 2; rok 4 nic
      window.__god = true;
      yr(3); T.start(); T.setT(118.5); run(3, mid);
      let s = T.y16(); ok('2a rok 3: přes hranici les→město se letí dál, bod se neodemkne', T.g().st === 'play' && T.g().pas === 1 && s.ycU === 0, s);
      T.setT(118.5); run(3, mid); s = T.y16();
      ok('2b rok 3: na začátku nad mraky se odemkne 2. záchytný bod a uloží', T.g().pas === 2 && s.ycU === 2 && JSON.stringify(JSON.parse(localStorage.getItem('xm:T-host:yck'))) === '[3,2]', s);
      ok('2c hláška „Záchytný bod“', !!T.g && T.TXTU.yCk === 'Záchytný bod');
      yr(4); T.start(); for (let p = 0; p < 3; p++) { T.setT(118.5); run(3, mid); }
      s = T.y16(); ok('2d rok 4: celou cestou žádný záchytný bod', T.g().pas === 3 && s.ycU === 0 && T.g().st === 'play', s);
      yr(2); T.start(); for (let p = 0; p < 3; p++) { T.setT(118.5); run(3, mid); }
      s = T.y16(); ok('2e rok 2: záchytný bod na začátku každé kapitoly', s.ycU === 3, s);
      // 3) výběr startu: jen odemčený, zaokrouhlení dolů na začátek bloku
      yr(3, 2); ok('3a rok 3: start z kapitoly 1 = začátek bloku (les)', Y.yStartSet(1) === 0);
      ok('3b rok 3: start z kapitoly 3 = záchytný bod nad mraky', Y.yStartSet(3) === 2);
      yr(3, 0); ok('3c zamčený záchytný bod nejde', Y.yStartSet(2) === 0);
      // 4) skóre: rok 1 končí na SVC[12], rok 2 začíná tam, plynule, bez skoků (i přes hranici kapitol), konec roku = začátek dalšího
      ok('4a rok 2 začíná přesně na dohraném roce 1 (součet SV)', Y.yBase(2) === SVC[12] && Y.yScAt(2, 0, 0) === SVC[12], [Y.yBase(2), SVC[12]]);
      yr(2); Y.yStartSet(0); T.start(); ok('4b start roku 2 od lesa = součet SV', T.state().score === SVC[12], T.state().score);
      { T.setT(110); let prev = T.state().score, mx = 0, dec = 0; run(20, () => { mid(); const v = T.state().score; mx = Math.max(mx, v - prev); if (v < prev) dec++; prev = v; });
        ok('4c skóre roste plynule i přes hranici kapitol (žádný pokles, krok za snímek nejvýš ~1/60 s × body/s)', dec === 0 && mx <= Math.ceil(Y.yRate(2) / 60) + 1 && T.g().pas === 1, { dec, mx }); }
      yr(2, 1); T.start(); ok('4d start ze záchytného bodu = hodnota bodu', T.state().score === Y.yScAt(2, 1, 0) && T.g().pas === 1, T.state().score);
      ok('4e body za sekundu v dalších rocích mírně rostou (rok 3 o 5 %)', Y.yRate(3) > Y.yRate(2) && Y.yRate(3) / Y.yRate(2) < 1.06, [Y.yRate(2), Y.yRate(3)]);
      ok('4f konec roku N = začátek roku N + 1', Y.yScAt(2, 3, 120) === Y.yBase(3) && Y.yScAt(3, 3, 120) === Y.yBase(4));
      ok('4g kdo je dál, má víc: rok 2 na konci < rok 3 na začátku < rok 3 nad mraky', Y.yScAt(2, 3, 119) < Y.yScAt(3, 0, 0) && Y.yScAt(3, 0, 1) < Y.yScAt(3, 2, 0));
      // 5) dokončení roku: finále → rok 3, záchytné body od začátku, skóre = začátek roku 3, rekord, medaile a statistika
      yr(2, 3); T.start(); T.setT(116); run(14, () => { mid(); return T.g().st === 'play' || T.g().st === 'home'; });
      for (let i = 0; i < 60 * 12 && T.scT().st !== 'dead'; i++) { T.csTap && i % 30 === 0 && T.csTap(); T.step(1 / 60); }
      s = T.y16(); ok('5a po finále roku 2 je rok 3, záchytné body od lesa', s.yr === 3 && s.ycU === 0 && s.ySel === 0 && s.yPick, s);
      ok('5b rekord roku = konec roku 2 = začátek roku 3', T.econ().ybest === Y.yBase(3), [T.econ().ybest, Y.yBase(3)]);
      { const m = T.k12().meds.find((q) => q.id === 'yr'); ok('5c medaile Další roky počítá dokončené roky (1 + rok 2 = 2 → „Dokonči rok 2“)', m && m.v === 2 && m.t[0] === 2, m); }
      T.k12do.stat(); const st = document.querySelector('.k12w, .k12b') ? document.body.innerText : '';
      ok('5d statistika „Nejvyšší rok“ = Rok 3', /Nejvyšší rok\s*Rok 3/i.test(st.replace(/\n/g, ' ')) || /Nejvyšší rok[\s\S]{0,20}Rok 3/i.test(st), st.slice(0, 200));
      document.querySelectorAll('.k12w, .svw').forEach((e) => e.remove());
      // 6) pomocná ruka v roce 2 (blok = kapitola): 5 nárazů v bloku → štít; dolet na další blok ji vynuluje
      window.__god = false; yr(2, 1); T.set('hh', [0, 0]);
      const crash = (p) => { Y.yStartSet(p == null ? 1 : p); T.start(); run(90, () => { T.hold(false); return T.g().st === 'play'; }); return T.g().st; };
      const st5 = []; for (let i = 0; i < 5; i++) st5.push(crash());
      s = T.y16(); ok('6a 5 nárazů v kapitole roku 2 se počítá v bloku', s.hh[0] === 201 && s.hh[1] === 5, { hh: s.hh, st5 });
      Y.yStartSet(1); T.start(); s = T.y16(); ok('6b šestý let má štít zdarma (pomocná ruka)', s.hhOn && T.g().shield >= 1, { hhOn: s.hhOn, sh: T.g().shield });
      window.__god = true; T.setT(118.5); run(3, mid); s = T.y16(); ok('6c dolet na další blok pomocnou ruku vynuluje', s.hh[0] === 202 && s.hh[1] === 0, s.hh);
      window.__god = false; T.set('hh', [201, 4]); crash(2); s = T.y16(); ok('6d náraz v jiném bloku počítá znovu od 1', s.hh[0] === 202 && s.hh[1] === 1, s.hh);
      // 7) restart po letu (pravidlo jako v roce 1)
      window.__god = true;
      yr(2, 2); Y.yStartSet(2); T.start(); Y.ySelBack(); ok('7a pád v nejdál odemčeném bloku → znovu odtud', T.y16().ySel === 2);
      Y.yStartSet(0); T.start(); T.setT(118.5); run(3, mid); Y.ySelBack(); ok('7b pád ve starším bloku → znovu odtamtud, kde hráč startoval', T.y16().ySel === 0, T.y16());
      Y.yStartSet(2); T.start(); T.setT(118.5); run(3, mid); Y.ySelBack(); ok('7c dolet na nový záchytný bod → další let od něj', T.y16().ySel === 3 && T.y16().ycU === 3, T.y16());
      // 8) žádný „Start od kapitoly“, štítek místa a mapa
      yr(2, 1); Y.yStartSet(1); T.menu();
      const chip = document.getElementById('mapC').textContent;
      ok('8a štítek místa „Rok 2 · Velkoměsto“', /Rok 2\s*·\s*Velkoměsto/i.test(chip), chip);
      ok('8b nikde „Start od kapitoly“ ani „od kapitoly“', !/od kapitoly/i.test(document.body.innerHTML) && T.TXTU.yStart === undefined && T.TXTU.yearFrom === undefined);
      T.map(); ok('8c mapa otevřená na nejvyšším roce: nadpis Rok 2, 4 body kapitol bez úseků', /Rok 2/.test(document.querySelector('.ak-maph').textContent) && document.querySelectorAll('.mpk').length === 4 && !document.querySelectorAll('.mpb').length);
      ok('8d bez „Start od kapitoly“ i v mapě', !/od kapitoly/i.test(document.querySelector('.mapw').textContent));
      ok('8e stav bodů: 1 hotový, 2 aktuální, 3–4 zamčené', ['dn', 'nw', 'lk', 'lk'].every((c, i) => document.querySelectorAll('.mpk')[i].classList.contains(c)));
      { const p0 = T.g().pas, t0 = T.g().t; document.querySelector('.mpk[data-k="3"]').click(); ok('8f zamčený bod nespustí let', !!document.querySelector('.mapw') && T.g().pas === p0 && T.g().t === t0); }
      document.querySelector('.ak-yt[data-yv="1"]').click(); ok('8g přepínač: Rok 1 ukáže 12 úseků', document.querySelectorAll('.mpb').length === 12 && /Rok 1/.test(document.querySelector('.ak-maph').textContent));
      document.querySelector('.mpb[data-s="4"]').click(); ok('8h úsek roku 1 spustí příběh (ne rok)', !T.econ().yMode && T.g().zi === 4 && T.g().st === 'play', { y: T.econ().yMode, zi: T.g().zi });
      T.menu(); ok('8i štítek pak ukazuje úsek roku 1', !/Rok 2/.test(document.getElementById('mapC').textContent));
      yr(3, 0); T.menu(); T.map(); ok('8j rok 3: mapa 2 bloky přes dvě kapitoly', document.querySelectorAll('.mpk').length === 2 && document.querySelector('.mpk[data-k="2"]').style.gridColumn.indexOf('span 2') >= 0);
      document.querySelector('.ak-yt[data-yv="2"]').click(); ok('8k starší rok 2: všechny body odemčené', document.querySelectorAll('.mpk.lk').length === 0 && document.querySelectorAll('.mpk').length === 4);
      document.querySelector('.mpk[data-k="2"]').click(); s = T.y16(); ok('8l start ze staršího roku 2 (nad mraky)', T.econ().yMode && s.yP === 2 && s.yOld === 2 && T.g().pas === 2 && s.yr === 3, s);
      T.setT(118.5); run(3, mid); ok('8m starší rok neodemyká body aktuálního roku', T.y16().ycU === 0);
      T.set('yOld', 0); T.map(); ok('8n výchozí v mapě je zase nejvyšší rok', /Rok 3/.test(document.querySelector('.ak-maph').textContent));
      document.querySelector('.mapw') && document.querySelector('.mapw').remove();
      // K18: rok 4+ = jedna dlaždice přes celou šířku s ikonami kapitol a pruhem „nejdál“ (dřív štítek „Cíl“ .mpk-f)
      yr(5, 0); T.set('ybest', Y.yBase(5) + Y.yRate(5) * 170); T.menu(); T.map();
      { const w = document.querySelector('.mpk.k18w'), fi = w && w.querySelector('.k18b>i'), fl = w && w.querySelector('.k18b>em'), R = (e) => e.getBoundingClientRect();
        ok('8o rok 5: jedna dlaždice, 4 kapitoly s ikonou nad pruhem, bez „Nejdál“', document.querySelectorAll('.mpk').length === 1 && !!w && w.querySelectorAll('.k18n .k18i').length === 4 && !/nejdál/i.test(w.textContent));
        const pc = parseFloat(fi.style.width), ex = 170 / 480 * 100, fr = R(fi).right, pl = R(fl);
        ok('8o2 výplň = nejdál (170 s z 480) a končí přesně u stožáru vlaječky', Math.abs(pc - ex) < 0.2 && fr >= pl.left - 0.6 && fr <= pl.right + 0.6, { pc, ex, fr, pl: [pl.left, pl.right] });
        ok('8o3 vlaječka menší (≤ 18 px na ploše 1280)', fl.querySelector('svg').getBoundingClientRect().width <= 18 * R(document.querySelector('.ak-st')).width / 1280 + 0.5);
        ok('8o4 nedoletěné kapitoly ztlumené (Nad mraky, Severní pól)', [...w.querySelectorAll('.k18n')].map((e) => e.classList.contains('fd')).join() === 'false,false,true,true'); }
      document.querySelector('.mapw').remove();
      // K18: záložky roků jen čísla, vystředěná a stejně široká; rok 2 = 4 velké dlaždice-tlačítka bez řádku vysvětlení
      yr(3, 0); T.menu(); T.map(2);
      { const tb = [...document.querySelectorAll('.ak-yt')], R = (e) => e.getBoundingClientRect();
        ok('8p záložky roků jen číslo, stejně široké, text vystředěný', tb.length >= 2 && tb.every((b) => /^\d+$/.test(b.textContent.trim()) && /Rok \d/.test(b.getAttribute('aria-label')) && getComputedStyle(b).justifyContent === 'center' && Math.abs(R(b).width - R(tb[0]).width) < 0.5));
        const ks = [...document.querySelectorAll('.mpk')];
        ok('8q rok 2: 4 dlaždice s ikonou a názvem, žádný řádek vysvětlení ani druhá řada tlačítek', ks.length === 4 && ks.every((k) => k.querySelectorAll('.k18i').length === 1 && k.querySelector('.k18n b')) && !document.querySelector('.ak-mhint') && !document.querySelector('.mpb'));
        const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        ok('8r název nikdy nezasahuje do stavu ani čísla', ks.every((k) => !hit(R(k.querySelector('.k18n b')), R(k.querySelector(':scope>u'))) && !hit(R(k.querySelector('.k18n b')), R(k.querySelector(':scope>i'))))); }
      document.querySelector('.mapw').remove(); T.map(3);
      { const ks = [...document.querySelectorAll('.mpk')], R = (e) => e.getBoundingClientRect(), tops = ks.flatMap((k) => [...k.querySelectorAll('.k18i')].map((e) => Math.round(R(e).top)));
        ok('8s rok 3: obě dlaždice stejně – dvě ikony vedle sebe s „+“', ks.length === 2 && ks.every((k) => k.querySelectorAll('.k18i').length === 2 && k.querySelector('.k18pl')) && tops.every((v) => Math.abs(v - tops[0]) <= 1), tops); }
      document.querySelector('.mapw').remove();
      // 9) mise „proleť úsek“ se v roce 2+ nenabízí
      yr(2); let secM = 0; for (let i = 0; i < 300; i++) if (T.k7do.k7Gen(2 + (i % 2), []).k === 'sec') secM++;
      ok('9a mise „proleť N úseků“ v roce 2+ není', secM === 0, secM);
      // 10) obtížnost: bez skoku mezi rokem 1 a 2, další roky po malých krocích
      T.set('yPick', false); T.sec(12, 2); T.start(); T.setT(119.9); const v1end = T.vel();
      yr(2); Y.yStartSet(0); T.start(); const v2s = T.vel(); T.setT(40); const v2_40 = T.vel();
      ok('10a rychlost: začátek roku 2 v lese do 4 % od konce lesa v roce 1', Math.abs(v2s / v1end - 1) <= 0.04, { v1end, v2s });
      ok('10b prvních 40 s roku 2 nerychlejší než konec úseku 1.3', v2_40 <= v1end + 0.01, { v2_40, v1end });
      const gT = (n, p, tt) => { yr(n, p); Y.yStartSet(p); T.start(); T.setT(tt); return K6.g ? Y.y1v('gT', p, 80 + tt / 3) / T.y16().dnK : 0; };
      ok('10c hustota: rozestupy v prvních 40 s roku 2 ≥ konec úseku 1.3 (nehustší)', gT(2, 0, 0) >= 1.25 && gT(2, 0, 40) >= 1.25, [gT(2, 0, 0), gT(2, 0, 40)]);
      yr(3); const k3 = T.y16(); yr(2); const k2 = T.y16(); yr(12); const k12 = T.y16();
      ok('10d rok 3: rychlost +3,5 %, hustota +4 %; strop rychlosti ×1,2 a hustoty ×1,3', Math.abs(k3.spK - 1.035) < 1e-9 && Math.abs(k3.dnK - 1.04) < 1e-9 && k2.spK === 1 && k12.spK === 1.2 && k12.dnK <= 1.3, { k3, k12 });
      // přes hranici kapitol v jednom letu (rok 3) se rychlost srovná plynule
      yr(3); T.start(); T.setT(118); let vmx = 0, vp = T.vel(); run(8, () => { mid(); const v = T.vel(); vmx = Math.max(vmx, Math.abs(v - vp)); vp = v; });
      ok('10e rok 3 přes hranici les→město: rychlost bez cuknutí (nejvýš 2 px/s za snímek)', vmx < 2, vmx);
      // 11) banner a HUD v roce 3 se kreslí bez chyby
      yr(3, 2); Y.yStartSet(2); T.start(); run(0.5, mid); T.draw(); T.post();
      window.__god = false;
      return out;
    });
    for (const [n, c, x] of R) ok(n, c, x);
    allErrs.push(...errs);
    await browser.close();
  }
  // ---------- B) převod uložených dat (staré yck a rekord po staru)
  for (const [yr, yck, exp, nm] of [[2, [2, 3], 3, 'rok 2, kapitola 4 → bod 4'], [3, [3, 1], 0, 'rok 3, kapitola 2 → les (dolů na začátek bloku)'], [3, [3, 3], 2, 'rok 3, kapitola 4 → nad mraky'], [4, [4, 2], 0, 'rok 4, kapitola 3 → start'], [3, [2, 3], 0, 'záznam z minulého roku → start']]) {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:pas': 4, 'xm:T-host:sec': 12, 'xm:T-host:yr': yr, 'xm:T-host:yck': yck, 'xm:T-host:ybest': 987654 }, wait: 600 });
    const r = await page.evaluate(() => ({ s: __t.y16(), best: __t.econ().ybest, sc0: __t.y16do.yScAt(__t.y16().yr, __t.y16().ycU, 0), chip: document.getElementById('mapC') && document.getElementById('mapC').textContent, mark: localStorage.getItem('xm:T-host:y16') }));
    ok('B převod: ' + nm, r.s.ycU === exp && r.s.ySel === exp && r.s.yPick && r.s.yr === yr, r.s);
    ok('B převod: rekord roku přepočten na skóre C (hodnota bodu), štítek „Rok ' + yr + '“', r.best === r.sc0 && new RegExp('Rok ' + yr).test(r.chip) && r.mark === '1', r);
    // druhé otevření už nepřepočítává (rekord zůstane, i když je vyšší)
    if (yr === 2) {
      // (h.js při novém načtení znovu podstrčí starý rekord 987654; značka y16 už je uložená, takže se nepřepočítá)
      await page.reload(); await page.waitForTimeout(600);
      ok('B převod proběhne jen jednou', (await page.evaluate(() => __t.econ().ybest)) === 987654);
    }
    allErrs.push(...errs);
    await browser.close();
  }
  console.log(L.join('\n'));
  const n = L.filter((x) => x.startsWith('OK')).length;
  console.log(n + ' OK, ' + bad + ' FAIL; chyby na stránce: ' + JSON.stringify(allErrs));
  process.exit(bad || allErrs.length ? 1 : 0);
})();
