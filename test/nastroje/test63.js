// K63: postupné odemykání. Nový hráč krok po kroku (pojistka na lety i postup), jeden dlouhý první let přes víc prahů, starý hráč, postup z jiného
// zařízení, host; bublina, tečky, nejbližší zámek, překryvy v menu ve třech velikostech. OUT=složka → snímky, VP=844 → jedna velikost.
const { open } = require('./h.js'), fs = require('fs');
const OUT = process.env.OUT, ONLY = process.env.VP, BL = process.env.BALOO;
const FONT = BL ? ['latin-ext', 'latin'].map((q) => `@font-face{font-family:'Baloo 2';font-weight:400 800;src:url(data:font/woff2;base64,${fs.readFileSync(`${BL}/baloo-2-${q}-wght-normal.woff2`).toString('base64')}) format('woff2');unicode-range:${q === 'latin' ? 'U+0000-00FF,U+2000-206F,U+2212' : 'U+0100-02BA'}}`).join('') : "@font-face{font-family:'Baloo 2';src:local('Poppins Bold'),local('Poppins-Bold');font-weight:100 900}";
let bad = 0; const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
const IDS = ['obchod', 'mise', 'postavy', 'rm', 'naskok', 'gadgety'];
// let bez překážek na sec sekund od začátku úseku; to = kolik úseků přeletět
const fly = ([to, sec]) => { const T = __t, e = () => T.k5set({ obs: [], prs: [], balls: [] }); window.__god = true; T.set('norev', 1); T.start(); T.set('tut', 3);
  for (let i = 0; i < 60 * 60 * 9 && T.econ().secU < to; i++) { if (T.g().st === 'play') e(); else if (i % 20 === 0 && T.csTap) T.csTap(); if (T.econ().screen === 'end') { document.getElementById('go').click(); } T.step(1 / 60); }
  if (sec) { for (let i = 0; i < 60 * sec; i++) { e(); T.step(1 / 60); } } window.__god = false; const pd = T.g().st !== 'play'; for (let i = 0; i < 600 && T.g().st === 'pdone'; i++) { if (i % 20 === 19) T.csTap(); T.step(1 / 60); } if (!pd) { T.n8die(); T.end(); } return T.econ().screen; }; // K90: konec kapitoly ukáže obrazovku po letu sám, podruhé ji nevolat
const menu = () => { const v = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }; const o = __t.od();
  return { l: o.l, nx: o.nx, b: o.b, n: o.n.join(), vid: [['obchod', '#shopO'], ['mise', '#misB'], ['postavy', '.mnHt:not(#odN)'], ['rm', '#k21C'], ['naskok', '[data-one=head]'], ['gadgety', '[data-gs]']].filter((q) => v(q[1])).map((q) => q[0]).join(), zam: [...document.querySelectorAll('#odN')].map((e) => e.textContent), bub: [...document.querySelectorAll('.odb')].map((e) => e.querySelector('b').textContent), tec: document.querySelectorAll('.mn .odt').length, go: v('#go'), dar: v('#pfDaily'), map: v('#mapB'), poh: v('#gyPs'), med: v('#bdgB') }; };
// překryvy v menu: tlačítka mezi sebou, bublina přes tlačítko, texty mimo zamčený prvek
const lay = () => { const S = document.querySelector('.ak-st').getBoundingClientRect(), k = S.width > S.height ? S.width / 1280 : S.height / 1280, vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const E = [...document.querySelectorAll('.odb,#go,.mnN,.mnC,.mnMd,.ak-slot,.odS,.odG,.mnTL,.mnTR,.ak-end .p3o,.ak-end .p3sq button,.p3m,.ak-end #shopO,.p3sum')].filter(vis), R = E.map((e) => e.getBoundingClientRect()), hit = [], out = [];
  R.forEach((a, i) => { if (a.left < S.left - 1 || a.right > S.right + 1 || a.top < S.top - 1 || a.bottom > S.bottom + 1) out.push(E[i].className); R.forEach((b, j) => { if (j > i && !E[i].contains(E[j]) && !E[j].contains(E[i]) && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 * k && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3 * k) hit.push([E[i].id || E[i].className, E[j].id || E[j].className]); }); });
  const cut = [...document.querySelectorAll('#odN')].filter((e) => [...e.children].some((c) => { const a = c.getBoundingClientRect(), b = e.getBoundingClientRect(); return a.right > b.right + 1 || a.left < b.left - 1 || a.bottom > b.bottom + 1; })).map((e) => e.textContent); return { hit, out, cut }; };
(async () => {
  for (const [vn, vp] of [['1280', { width: 1280, height: 720 }], ['844', { width: 844, height: 390 }], ['667', { width: 667, height: 375 }]]) {
    if (ONLY && ONLY !== vn) continue;
    const otevri = async (ls, o = {}) => { const q = await open(vp, Object.assign({ first: true, ls: Object.assign({ 'xm:T-host:intro': 1, 'xm:T-host:rotno': 1 }, ls), now: '2026-12-24T10:00', wait: 500, touch: vn !== '1280', name: 'Dominik' }, o)); await q.page.addStyleTag({ content: FONT }); await q.page.evaluate(() => document.fonts.load("800 15px 'Baloo 2'", 'aěšč')); return q; };
    const snim = async (page, n) => OUT && page.screenshot({ path: `${OUT}/${n}-${vn}.png` });
    // A) pojistka: hráč padá pořád v Lese, kroky přicházejí podle počtu letů
    {
      const { browser, page, errs } = await otevri({ 'xm:T-host:tut': 3 }), ev = (f, a) => page.evaluate(f, a);
      await ev(() => __t.menu()); let m = await ev(menu);
      ok(`${vn} A0 nový hráč: Santa, Hrát, Nastavení a jeden zámek (Obchod)`, m.l === 0 && !m.vid && m.go && !m.dar && !m.map && !m.poh && !m.med && m.zam.length === 1 && /Obchod.*prvním letu/.test(m.zam[0]) && !m.bub.length, m);
      await snim(page, 'od0');
      const kdy = { 1: 1, 5: 2, 12: 3, 20: 4, 28: 5, 40: 6 } /* K90 */; let L = 0;
      for (let i = 1; i <= 40; i++) {
        if (!kdy[i] && i !== 2 && i !== 39) { await ev(() => { __t.set('norev', 1); __t.start(); __t.set('tut', 3); __t.n8die(); __t.end(); }); continue; }
        await ev(fly, [0, 2]); const n = kdy[i];
        if (!n) { const o = await ev(() => __t.od()); ok(`${vn} A let ${i}: nic nového`, o.l === L, o); continue; }
        L = n; await page.waitForFunction(() => document.querySelector('.p3c'), null, { timeout: 15000 }).catch(() => 0);
        const e = await ev(() => ({ o: __t.od(), c: [...document.querySelectorAll('.p3c')].map((q) => q.textContent), odt: !!document.querySelector('#akHome .odt') }));
        ok(`${vn} A let ${i}: odemčeno „${IDS[n - 1]}“, po letu oslava`, e.o.l === n && e.c.some((t) => /^Odemčeno/.test(t)) && e.odt === (n !== 5), e);
        if (n === 5) { await page.waitForFunction(() => document.querySelector('.odb'), null, { timeout: 15000 }).catch(() => 0); const q = await ev(lay), b = await ev(() => document.querySelectorAll('.odb').length); ok(`${vn} A Náskok a Štít: bublina u Znovu, nic nezakrývá`, b === 1 && !q.hit.length && !q.out.length, q); await snim(page, 'od5-poletu'); }
        await ev(() => __t.menu()); await page.waitForTimeout(500); m = await ev(menu);
        ok(`${vn} A menu ${n}: vidět ${IDS.slice(0, n).join()}, zámek jen ${IDS[n] || '–'}, ${n === 5 ? 'bublina už byla' : 'jedna bublina'}`, m.vid === IDS.slice(0, n).join() && m.nx === IDS[n] && m.zam.length === (n < 6 ? 1 : 0) && m.bub.length === (n === 5 ? 0 : 1) && !m.tec && m.dar && m.poh === n > 3, m);
        const q = await ev(lay); ok(`${vn} A menu ${n}: bez překryvů, bublina nezakrývá tlačítka`, !q.hit.length && !q.out.length && !q.cut.length, q);
        await snim(page, 'od' + n);
        await ev(() => document.querySelector('.ak-menu').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await ev(() => __t.menu()); m = await ev(menu); ok(`${vn} A menu ${n}: podruhé už bez bubliny`, !m.bub.length, m);
      }
      ok(`${vn} A chyby stránky`, !errs.length, errs.slice(0, 2)); await browser.close();
    }
    // B) první let rovnou přes pět úseků: souhrn po letu, v menu jedna bublina, ostatní tečky
    {
      const { browser, page, errs } = await otevri({ 'xm:T-host:tut': 3 }), ev = (f, a) => page.evaluate(f, a);
      const s = await ev(fly, [3, 5]); await page.waitForFunction(() => [...document.querySelectorAll('.p3c')].some((q) => /^Odemčeno/.test(q.textContent)), null, { timeout: 15000 }).catch(() => 0);
      let e = await ev(() => ({ o: __t.od(), c: [...document.querySelectorAll('.p3c')].map((q) => q.textContent), w: [...document.querySelectorAll('.p3c')].every((q) => q.getBoundingClientRect().right < innerWidth) }));
      ok(`${vn} B1 dlouhý první let: jedna oslava „Odemčeno: Obchod, Mise, Postavy, Rudý měsíc“`, s === 'end' && e.o.l === 4 && e.c.filter((t) => t === 'OdemčenoObchod, Mise, Postavy, Rudý měsíc').length === 1 && e.w, e);
      await snim(page, 'dlouhy-poletu');
      await ev(() => __t.menu()); await page.waitForTimeout(500); let m = await ev(menu), q = await ev(lay);
      ok(`${vn} B2 menu: bublina jen u Rudého měsíce, tři tečky, zámek Náskok a Štít`, m.bub.join() === 'Rudý měsíc' && m.tec === 3 && /Náskok a Štít/.test(m.zam.join()), m); ok(`${vn} B2 bez překryvů`, !q.hit.length && !q.out.length && !q.cut.length, q);
      await snim(page, 'dlouhy-menu');
      await page.click('#misB'); await page.waitForTimeout(200); m = await ev(menu); ok(`${vn} B3 klepnutím zmizí bublina i tečka Misí, okno se otevře`, !m.bub.length && m.tec === 2 && m.n === 'obchod,postavy' && (await ev(() => !!document.querySelector('.mnMw'))), m);
      await ev(() => __t.menu()); m = await ev(menu); ok(`${vn} B4 znovu v menu: tečky zůstaly jen u neotevřených`, m.tec === 2 && !m.bub.length, m);
      await page.click('#shopO'); await page.waitForTimeout(300); const t = await ev(() => [...document.querySelectorAll('.sh-tab')].map((e) => e.dataset.t + (e.classList.contains('lk') ? '!' : '')).join()); ok(`${vn} B5 obchod: jen odemčené záložky a nejbližší zamčená`, t === 'up,one!,char', t);
      // dál až za Předměstí: Náskok a Štít i Gadgety naráz → bublina v menu na Obchodu
      await ev(() => __t.menu()); await ev(fly, [5, 3]); await ev(() => __t.menu()); await page.waitForTimeout(500); m = await ev(menu); q = await ev(lay);
      ok(`${vn} B6 dva kroky naráz: bublina Gadgety, všechno odemčeno, žádný zámek`, m.l === 6 && m.bub.join() === 'Gadgety' && !m.zam.length && !q.hit.length, [m, q]); await snim(page, 'dlouhy-menu2');
      ok(`${vn} B chyby stránky`, !errs.length, errs.slice(0, 2)); await browser.close();
    }
    if (vn === '1280') {
      // C) starý hráč, postup z jiného zařízení, koupený gadget, nedokončený let
      for (const [n, ls, l] of [['bez letů s rekordem', { best: 5000 }, 1], ['40 letů, Les', { fl: 40, sec: 0 }, 6], ['2 lety, za Vánicí', { fl: 2, sec: 3, pas: 1 }, 4], ['rok 3', { fl: 9, sec: 12, pas: 4, yr: 3 }, 6], ['koupený gadget', { fl: 9, sec: 3, pas: 1, gad: ['cap'] }, 6], ['záloha z jiného zařízení', { fl: 40, sec: 3, pas: 1, odk: { l: 0, f: 0, b: '', n: [] } }, 6]]) {
        const L = { 'xm:T-host:tut': 3 }; for (const k in ls) L['xm:T-host:' + k] = ls[k];
        const { browser, page } = await otevri(L); await page.evaluate(() => __t.menu()); const m = await page.evaluate(menu);
        ok(`C ${n}: odemčeno ${l} kroků, bez bublin a teček`, m.l === l && !m.bub.length && !m.tec, m); await browser.close();
      }
      { const { browser, page } = await otevri({ 'xm:T-host:tut': 3 }); const r = await page.evaluate(() => { __t.start(); __t.pause(true); document.getElementById('pzM').click(); return __t.od(); }); ok('C nedokončený první let (Menu z pauzy) nic neodemkne', r.l === 0 && r.nFl === 1, r); await browser.close(); }
    }
  }
  console.log(bad ? bad + ' chyb' : 'VŠE OK'); process.exit(bad ? 1 : 0);
})();
