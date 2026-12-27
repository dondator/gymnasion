// K19: návod v prvním letu a nápověda k zámku otáčení. node test19.js
// Kroky se ukážou jednou a zmizí po splnění, pokračují v dalším letu, jdou přeskočit, štítek nikdy nezakryje Santu ani dráhu
// (pevné místo a tvar, přes Santu jen průhledně; kontrola obdélníků v každém 2. snímku, 1280×720, 844×390 a otočeně 390×844, pilot nízko, uprostřed i vysoko),
// starý návod a staří hráči, karta zámku otáčení a ikona v menu.
const { open } = require('./h.js');
const KEYS = ['hold', 'rel', 'gift', 'row', 'obs', 'chim', 'met', 'ck'];
(async () => {
  let bad = 0;
  const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
  const allErrs = [];
  // celý první let s pilotem; vrací průběh návodu a porušení obdélníků
  const FLY = ([ty, maxS, god, stopAt]) => {
    const T = window.__t;
    window.__frz = true; window.__god = !!god;
    const hit = (a, b) => a && b && a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
    const seen = [], bad = [], shown = {}, fix = {}, moved = [];
    let over = 0;
    let last = '', fr = 0, hov = null, tw = 0; // tw = čas od startu (G.t do splnění „Drž“ a „Pusť“ stojí, K45)
    for (let i = 0; i < maxS * 60; i++) {
      const G = T.g(), nv = T.nv();
      if (G.st !== 'play') break;
      let tgt = ty, hd;
      const p = G.prs.find((q) => q.x > G.PX - 10 && q.x < G.PX + 260); if (p) tgt = p.y;
      const ch = G.obs.find((o) => o.k === 'ch' && o.x > G.PX - 40 && o.x < G.PX + 200); if (ch) tgt = ch.y - ch.len / 2 - 40;
      const ic = G.obs.find((o) => o.k === 'ic' && o.x > G.PX - 60 && o.x < G.PX + 250); if (ic) tgt = Math.max(tgt, ic.y + ic.len / 2 + 60);
      tw += 1 / 60;
      if (!nv.d.hold) hd = tw > 1.2; else if (!nv.d.rel) hd = false; else hd = G.y + G.vy * 0.13 > tgt;
      if (!nv.d.hold && hov === null && tw > 0.5) hov = { t: G.t, dw: nv.dw, y: G.y, hv: nv.hv };
      T.hold(hd); T.step(1 / 60);
      if (++fr % 2 === 0) {
        T.draw();
        const n2 = T.nv();
        if (n2.lr) {
          shown[n2.lk] = (shown[n2.lk] || 0) + 1;
          const r = n2.lr, f = fix[n2.lk];
          // pevné místo a tvar: šířka, výška a (u Drž/Pusť) x, jinak y se během zobrazení nemění
          const sig = [Math.round(r[2]), Math.round(r[3]), Math.round(n2.lk === 'hold' || n2.lk === 'rel' ? r[0] : r[1])].join(',');
          if (!f) fix[n2.lk] = sig; else if (f !== sig) moved.push([n2.lk, f, sig]);
          if (hit(r, n2.sr) && !(n2.lo && n2.la <= 0.36)) bad.push(['santa', n2.lk, r.map(Math.round), n2.sr.map(Math.round)]);
          if (n2.lo) over++;
          if (n2.pr) for (const q of n2.pr) if (hit(r, q)) bad.push(['draha', n2.lk, r.map(Math.round), q.map(Math.round)]);
          if (r[0] < 0 || r[1] < 0 || r[0] + r[2] > 960 || r[1] + r[3] > 545) bad.push(['mimo', n2.lk, r.map(Math.round)]);
        }
      }
      const n3 = T.nv();
      if (n3.lk && n3.lk !== last) { seen.push(n3.lk); }
      last = n3.lk;
      if (stopAt && n3.d[stopAt]) break;
      if (n3.off) break;
    }
    const nv = T.nv();
    return { seen, bad: bad.slice(0, 6), nbad: bad.length, moved: moved.slice(0, 4), nmoved: moved.length, over, shown, d: nv.d, off: nv.off, t: T.g().t, st: T.g().st, hov, ls: localStorage.getItem('xm:T-host:tut') };
  };
  // ---------- A) celý návod ve třech oknech a třech výškách letu
  for (const [n, vp, touch] of [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1], ['tp', { width: 390, height: 844 }, 1]]) {
    for (const ty of [300, 110, 440]) {
      const { browser, page, errs } = await open(vp, { touch, ls: { 'xm:T-host:intro': 1 }, wait: 700 });
      const r0 = await page.evaluate(() => { const T = __t; T.set('norev', 1); T.set('yPick', false); T.sec(0, 0); T.pause(false); T.start(); return T.nv(); });
      if (n === 'pc' && ty === 300) ok('A0 nový hráč: návod zapnutý, Santa visí před prvním stiskem', r0.act && !r0.off && r0.hv, r0);
      const r = await page.evaluate(FLY, [ty, 70, 1]);
      const tag = n + ' y' + ty;
      ok(`A1 ${tag}: všech 8 kroků po řadě, každý právě jednou`, JSON.stringify(r.seen) === JSON.stringify(KEYS), r.seen);
      ok(`A2 ${tag}: každý štítek se opravdu nakreslil`, KEYS.every((k) => r.shown[k] > 0), r.shown);
      ok(`A3 ${tag}: štítek nikdy nezakryl dráhu, vždy v obraze; přes Santu jen průhledný (≤ 0,35)`, r.nbad === 0, r.bad);
      ok(`A3b ${tag}: štítek se nepřesouvá a nemění tvar (pevné místo vůči věci)`, r.nmoved === 0, r.moved);
      ok(`A4 ${tag}: po návodu hotovo a uloženo (xm-santa-tut)`, r.off === 1 && !!r.ls, { off: r.off, ls: r.ls, t: r.t });
      if (n === 'pc' && ty === 300) {
        ok('A5 před stiskem krajina jede 0,35×, čas letu stojí a Santa drží výšku', r.hov && r.hov.hv && r.hov.t === 0 && r.hov.dw > 0 && r.hov.dw < 100 && Math.abs(r.hov.y - 300) < 30, r.hov);
        // po návodu: další let bez štítků a bez visení
        const r2 = await page.evaluate(() => { const T = __t; T.start(); const a = T.nv(); for (let i = 0; i < 600; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 300); T.step(1 / 60); if (i % 2) T.draw(); if (T.nv().lk || T.nv().lr) return { a, lk: T.nv().lk }; } return { a, lk: '', obs: T.g().obs.length }; });
        ok('A6 hotový návod se už neukáže (další let bez štítku i visení)', !r2.a.hv && !r2.a.act && r2.lk === '', r2);
      }
      allErrs.push(...errs);
      await browser.close();
    }
  }
  // ---------- B) pokračování v dalším letu, přeskočení, staří hráči
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1 }, wait: 700 });
    await page.evaluate(() => { const T = __t; T.set('norev', 1); T.set('yPick', false); T.sec(0, 0); T.start(); });
    let r = await page.evaluate(FLY, [300, 30, 1, 'gift']);
    ok('B1 let skončí po prvním dárku (rozpracovaný návod)', r.d.gift && !r.d.row && !r.off, r.d);
    const b2 = await page.evaluate(() => {
      // hráč hned po prvním dárku začne znovu (Znovu): řada 2, rampouch ani komín ještě nebyly
      const T = __t, st = T.g().st, ls = JSON.parse(localStorage.getItem('xm:T-host:nav') || '{}');
      T.start();
      const a = T.nv();
      return { st, ls, a };
    });
    ok('B2 kroky uložené v xm-santa-nav, nový let: bez visení, Drž/Pusť už ne', b2.ls.hold && b2.ls.rel && b2.ls.gift && !b2.a.hv && b2.a.act, b2);
    r = await page.evaluate(FLY, [300, 30, 1, 'row']);
    ok('B3 další let pokračuje „Celá řada = bonus“ (první řada se znovu nestaví)', r.seen[0] === 'row' && !r.seen.includes('gift') && r.d.row, r);
    // K45: od druhého letu už tlačítko není; pro klepnutí se vrátí na první let
    await page.evaluate(() => { window.__frz = false; window.__god = true; const T = __t; T.start(); });
    await page.waitForTimeout(500);
    ok('B3b „Přeskočit návod“ od druhého letu už není', await page.evaluate(() => __t.nv().act && !document.getElementById('nvSk').classList.contains('on')));
    // přeskočení skutečným klepnutím na tlačítko
    await page.evaluate(() => { const T = __t; T.set('nFl', 0); T.start(); });
    await page.waitForTimeout(500);
    const bx = await page.evaluate(() => { const b = document.getElementById('nvSk'), r = b.getBoundingClientRect(), p = document.getElementById('akPb').getBoundingClientRect(); return { on: b.classList.contains('on'), r: [r.x, r.y, r.width, r.height], p: [p.x, p.y, p.width, p.height], fs: parseFloat(getComputedStyle(b).fontSize) }; });
    ok('B4 „Přeskočit návod“ za letu vidět, pod pauzou, písmo aspoň 12,5 px', bx.on && bx.r[1] >= bx.p[1] + bx.p[3] && bx.fs >= 12.5, bx);
    await page.mouse.click(bx.r[0] + bx.r[2] / 2, bx.r[1] + bx.r[3] / 2);
    await page.waitForTimeout(300);
    const b5 = await page.evaluate(() => ({ nv: __t.nv(), ls: localStorage.getItem('xm:T-host:tut'), hold: __t.g().hold, paused: __t.econ().screen }));
    ok('B5 klepnutí přeskočí návod (uloží se) a nepropadne do hry', b5.nv.off === 1 && !!b5.ls && !b5.hold, b5);
    await page.waitForTimeout(300);
    ok('B6 tlačítko po přeskočení zmizí', await page.evaluate(() => !document.getElementById('nvSk').classList.contains('on')));
    allErrs.push(...errs);
    await browser.close();
  }
  {
    // starý hráč (xm-santa-tut z dřívějška): žádný návod, první překážka běžně
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 700 });
    const r = await page.evaluate(() => { const T = __t; window.__frz = true; window.__god = true; T.sec(0, 0); T.start(); const a = T.nv(); let lk = '', tags = 0, ob = 0; for (let i = 0; i < 60 * 14; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 300); T.step(1 / 60); T.draw(); if (T.nv().lk) lk = T.nv().lk; ob = Math.max(ob, T.g().obs.length); tags += T.g().prs.filter((p) => p.nv).length; } return { a, lk, tags, ob }; });
    ok('C1 hráč s hotovým starým návodem: žádný štítek, visení ani připravené situace', r.a.off && !r.a.hv && !r.lk && !r.tags && r.ob > 0, r);
    allErrs.push(...errs);
    await browser.close();
  }
  // ---------- E) K45: bez hraní se nikam nedoletí
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:fl': 0 }, wait: 700 });
    const e1 = await page.evaluate(() => {
      const T = __t, snap = () => { const G = T.g(); return { st: G.st, t: G.t, sc: T.state().score, ob: G.obs.length, prs: G.prs.length, zi: G.zi, ms: T.k7().M.m.map((m) => m && m.fd), secU: T.k4 ? T.k4().unl : 0, open: T.k21().open, dw: T.nv().dw, ndg: T.nv().ndg, lk: T.nv().lk, F: T.k7().F }; };
      window.__frz = true; T.set('yPick', false); T.sec(0, 0); T.start();
      const run = (s, h) => { for (let i = 0; i < s * 60; i++) { T.hold(h); T.step(1 / 60); } };
      run(180, false); const a = snap();
      run(5, true); const b0 = snap(); run(175, true); const b = snap();
      run(1, false); const c = snap();
      run(1, true); const d = snap();
      return { a, b0, b, c, d };
    });
    ok('E1 3 minuty bez dotyku: čas letu, skóre, mise ani úsek se nehnou', e1.a.st === 'play' && e1.a.t === 0 && e1.a.sc === 0 && e1.a.ob === 0 && !e1.a.ms.some(Boolean) && e1.a.lk === 'hold', e1.a);
    ok('E2 3 minuty jen držení: taky nic, nic se neodemkne (Postavy, Rudý měsíc)', e1.b.st === 'play' && e1.b.t === 0 && e1.b.sc === 0 && !e1.b.ms.some(Boolean) && e1.b.lk === 'rel' && !e1.b.open && !e1.b.secU.chars, e1.b);
    ok('E3 jen držení: „Pusť“ po 6 s znovu naběhne', e1.b0.ndg === 0 && e1.b.ndg >= 25, [e1.b0.ndg, e1.b.ndg]);
    ok('E4 po puštění let začne (čas od nuly, mise se počítají)', e1.c.t > 0 && e1.c.t < 0.7 && e1.d.t > 1.2 && e1.d.sc > 0, [e1.c.t, e1.d.t, e1.d.sc]);
    // tlačítko „Přeskočit návod“: v prvním letu do kroku „Vyhni se“
    const sk = async () => { await page.waitForTimeout(500); return page.evaluate(() => document.getElementById('nvSk').classList.contains('on')); };
    await page.evaluate(() => { __t.set('nFl', 0); __t.nvdo.fresh(); __t.start(); });
    const s1 = await sk(); await page.evaluate(() => ['hold', 'rel', 'gift', 'row', 'obs'].forEach((k) => __t.nvdo.done(k)));
    const s2 = await sk();
    ok('E5 „Přeskočit návod“ v prvním letu je, po „Vyhni se“ zmizí', s1 && !s2, [s1, s2]);
    // nedokončený návod: karta Rudého měsíce se ukáže, jakmile je režim odemčený
    const cd = await page.evaluate(() => { const T = __t, q = () => { T.menu(); const c = document.getElementById('k21C'), z = document.getElementById('odN'); return c ? 'jde' : z && /Rudý/.test(z.textContent) ? 'zámek' : 'není'; }; T.set('nFl', 1); T.sec(2); const a = q(); T.sec(3); const b = q(); T.sec(2); T.nvdo.off(); return [a, b, q()]; });
    ok('E6 Rudý měsíc (K90): za Vesnicí zámek, za Vánicí jde, na návodu nezáleží', cd.join() === 'zámek,jde,zámek', cd);
    allErrs.push(...errs);
    await browser.close();
  }
  // ---------- D) zámek otáčení
  const card = async (page) => page.evaluate(() => {
    const c = document.getElementById('rotC'), b = document.getElementById('rotB');
    const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; };
    let fs = 99;
    const sr = document.querySelector('.ak-st').getBoundingClientRect(), k = Math.max(sr.width, sr.height) / 1280;
    if (c) for (const e of c.querySelectorAll('.k19rt,span,button')) fs = Math.min(fs, parseFloat(getComputedStyle(e).fontSize) * k);
    return { c: R(c), b: R(b), go: R(document.getElementById('go')), map: R(document.querySelector('.mnP')), fs };
  });
  const hit = (a, b) => a && b && a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  for (const [n, vp, touch, rot] of [['pc', { width: 1280, height: 720 }, 0, 0], ['tl', { width: 844, height: 390 }, 1, 0], ['tp', { width: 390, height: 844 }, 1, 1]]) {
    let { browser, page, errs } = await open(vp, { touch, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 900 });
    let s = await card(page);
    if (!rot) { ok(`D1 ${n}: na šířku nativně ani karta, ani ikona`, !s.c && !s.b, s); allErrs.push(...errs); await browser.close(); continue; }
    ok('D2 390×844 otočeně: karta i ikona zámku v menu', s.c && s.b, s);
    ok('D3 karta nezakrývá Hrát ani místo startu, písmo aspoň 12,5 px', !hit(s.c, s.go) && !hit(s.c, s.map) && s.fs >= 12.5, s);
    // klepací plocha tlačítek karty a ikony aspoň 44 px (skutečný zásah od středu do stran, jako v test7.js)
    const tp44 = await page.evaluate(() => ['rotOk', 'rotNo', 'rotB'].map((id) => {
      const e = document.getElementById(id), b = e.getBoundingClientRect(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      const inE = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); };
      const ext = (dx, dy) => { let k = 0; while (k < 120 && inE(cx + dx * (k + 0.5), cy + dy * (k + 0.5))) k += 0.5; return k; };
      return [id, Math.round(ext(1, 0) + ext(-1, 0)), Math.round(ext(0, 1) + ext(0, -1))];
    }));
    ok('D3b Rozumím, Už neukazovat a ikona: klepací plocha aspoň 44 px', tp44.every((q) => Math.min(q[1], q[2]) >= 43.5), tp44);
    const tap = async (id) => { const b = await (await page.$('#' + id)).boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(250); };
    await tap('rotOk');
    s = await card(page);
    ok('D4 Rozumím: karta zmizí, ikona zůstane', !s.c && s.b, s);
    await page.evaluate(() => __t.menu());
    s = await card(page);
    ok('D5 návrat do menu v tomtéž otevření: karta už ne', !s.c && s.b, s);
    await page.waitForTimeout(500); // ikona leží blízko Rozumím: dva rychlé dotyky by prohlížeč vzal jako dvojklep
    await tap('rotB');
    s = await card(page);
    ok('D6 klepnutí na ikonu kartu znovu otevře', !!s.c, s);
    await page.reload(); await page.waitForTimeout(900);
    s = await card(page);
    ok('D7 nové otevření hry: karta znovu', !!s.c, s);
    await tap('rotNo');
    await page.reload(); await page.waitForTimeout(900);
    s = await card(page);
    ok('D8 Už neukazovat: po otevření karta není, ikona zůstane', !s.c && s.b && (await page.evaluate(() => localStorage.getItem('xm:T-host:rotno'))) === '1', s);
    await tap('rotB');
    ok('D9 ikona otevře kartu i po „Už neukazovat“', !!(await card(page)).c);
    // otočení na šířku (nativně): ikona zmizí
    await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(700);
    s = await card(page);
    ok('D10 po otočení na šířku ikona i karta zmizí', !s.c && !s.b, s);
    allErrs.push(...errs);
    await browser.close();
  }
  ok('Z bez chyb na stránce', !allErrs.length, allErrs.slice(0, 4));
  console.log(L.join('\n'));
  console.log(bad ? `\n${bad} FAIL` : `\nvše OK (${L.length})`);
  process.exit(bad ? 1 : 0);
})();
