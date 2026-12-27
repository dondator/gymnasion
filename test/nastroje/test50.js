// K50: hlavní menu (A4, varianta 1), cesta roků v mapě, žádné červené vlaječky. node test50.js   (OUT=složka → snímky)
const { open, DIR } = require('./h.js');
const fs = require('fs'), OUT = process.env.OUT || '';
const X = 'xm:T-host:', NAB = { kus: 'char:peng', cena: 6300, puvodni: 9000, sleva: 30, konec: Date.parse('2026-12-24T23:00') };
const LS0 = { [X + 'intro']: 1, [X + 'tut']: 3, [X + 'fl']: 60, [X + 'pas']: 4, [X + 'sec']: 12, [X + 'yr']: 2, [X + 'yck']: [2, 6], [X + 'y16']: 1, [X + 'y27']: 1 };
const BW = ['Ondra', 'Ema', 'Ty', 'Jan', 'Bára'].map((n, i) => ({ pos: i + 9, display_name: n, score: 300000 - i * 9000, is_me: i === 2 }));
(async () => {
  let bad = 0; const all = [];
  const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
  // ---------- vlaječky: v celém souboru žádná ikona ani kresba
  {
    const s = fs.readFileSync(DIR + '/hra.html', 'utf8');
    ok('1 žádná ikona „flag“ ani vlaječka v kódu', !/["']flag["']|\bflag:\s*'<|vlaječk|praporek ve světě/i.test(s.replace(/flag: k17SetFlag|žádná vlaječka/g, '')) && !/bgPoly\("#F0303A"/.test(s), (s.match(/.{30}(["']flag["']|vlaječk).{30}/i) || [])[0]);
  }
  for (const [n, vp, touch] of [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1], ['sm', { width: 667, height: 375 }, 1]]) {
    const { browser, page, errs } = await open(vp, { touch, ls: LS0, now: '2026-12-24T18:00', name: 'Ty', wait: 600 });
    all.push(errs);
    const ev = (f, a) => page.evaluate(f, a), W = (t) => page.waitForTimeout(t), shot = (q) => (OUT ? page.screenshot({ path: `${OUT}/50-${n}-${q}.png` }) : 0);
    const tap = async (q) => { const b = await (await page.$(q)).boundingBox(); if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await W(300); };
    const menu = (o) => ev(([o, BW]) => { const T = __t; document.querySelectorAll('.mapw,.k7w,.gybd').forEach((e) => e.remove()); T.bank(7460); T.k7do.set({ Y: { last: '2026-12-23', st: 2, best: 2, gift: o.got ? '2026-12-24' : '', gd: 3 } }); T.lbBoard(o.week ? { week: BW, day: BW, all: BW } : null); T.nabidka(o.nab || null); T.menu(); }, [o, BW]).then(() => W(250));
    // co je vidět, uvnitř plochy a bez překryvů; ozdobné štítky smí přesahovat jen vlastní prvek
    const lay = () => ev(() => {
      const S = document.querySelector('.ak-st').getBoundingClientRect(), R = (e) => e.getBoundingClientRect(), q = ['.mnTL', '.mnTR', '#mnBk', '.ak-logo', '#nabC', '#pfDaily', '#wkC', '#dmC', '#go', '.ak-slots', '#k21C', '#mapB', '#misB', '#shopO'];
      const E = q.map((s) => [s, document.querySelector(s)]).filter((x) => x[1]), U = [...document.querySelectorAll('.mnN>u, .mnC>.k7dt')].map((e) => [e.textContent, e]), out = [], over = [], clip = [];
      for (const [s, e] of E.concat(U)) { const r = R(e); if (r.left < S.left - 1 || r.right > S.right + 1 || r.top < S.top - 1 || r.bottom > S.bottom + 1) out.push(s); }
      const hit = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
      for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) if (hit(R(E[i][1]), R(E[j][1]))) over.push(E[i][0] + ' × ' + E[j][0]);
      for (const [t, u] of U) { for (const [s, e] of E) if (!e.contains(u) && hit(R(u), R(e))) over.push(t + ' × ' + s); for (const [t2, u2] of U) if (t < t2 && hit(R(u), R(u2))) over.push(t + ' × ' + t2); }
      for (const e of document.querySelectorAll('.mn .mnP em, .mn .mnR, .mn .mnB, .mn .mnN>b, .mn .k21n')) if (e.scrollWidth > e.clientWidth + 1) clip.push(e.className + ': ' + e.textContent);
      return { out, over, clip, vid: E.map((x) => x[0]).join() };
    });
    // skutečná klepací plocha každého tlačítka (px)
    const plocha = () => ev(() => [...document.querySelectorAll('.mn button')].map((e) => { const b = e.getBoundingClientRect(), cx = b.x + b.width / 2, cy = b.y + b.height / 2, inE = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); }, ext = (dx, dy) => { let k = 0; while (k < 150 && inE(cx + dx * (k + 0.5), cy + dy * (k + 0.5))) k += 0.5; return k; }; return [e.id || e.className, Math.round(ext(1, 0) + ext(-1, 0)), Math.round(ext(0, 1) + ext(0, -1))]; }).filter((q) => Math.min(q[1], q[2]) < 43.5));
    const good = (L) => !L.out.length && !L.over.length && !L.clip.length;
    const VID = [['2 dárek čeká + nabídka', { nab: NAB }, /nabC.*pfDaily/], ['3 dárek čeká, bez nabídky', {}, /^(?!.*nabC).*pfDaily/], ['4 po vyzvednutí Tvůj týden + nabídka', { nab: NAB, got: 1, week: 1 }, /nabC.*wkC/], ['5 po vyzvednutí bez připojení mise dne', { got: 1 }, /dmC/]];
    for (const [t, o, re] of VID) {
      await menu(o); const L = await lay();
      ok(`${n} ${t}: nic nepřetéká ani se nepřekrývá`, good(L) && re.test(L.vid) && ['.mnTL', '.mnTR', '#mnBk', '#go', '.ak-slots', '#k21C', '#mapB', '#misB', '#shopO'].every((q) => L.vid.includes(q)), L);
      if (touch) { const P = await plocha(); ok(`${n} ${t}: klepací plocha tlačítek aspoň 44 px`, !P.length, P); }
      await shot('menu' + t[0]);
    }
    ok(`${n} 6 bez šipky zpět, věšáčku a celé obrazovky v menu; v Nastavení je Úvodní stránka`, await ev(() => { const a = !document.querySelector('.ak-back, .ak-swap, #akFs, .ak-menu a'); document.getElementById('akSetB').click(); const h = document.querySelector('.ak-pz #pzI'), p = document.querySelector('.ak-pzp').getBoundingClientRect(); return a && !!h && p.top >= 0 && p.bottom <= innerHeight; }));
    const sy = await (menu({}), W(300), ev(() => { const R = (s) => document.querySelector(s).getBoundingClientRect(), a = R('.mnTL'), b = R('.mnTR'), l = R('.ak-logo'), S = R('.ak-st'); return [a.width - b.width, a.left - S.left - (S.right - b.right), (l.left + l.right) / 2 - (S.left + S.right) / 2]; }));
    ok(`${n} 7 horní lišta symetrická, název uprostřed`, sy.every((v) => Math.abs(v) < 1.5), sy);
    // klepnutí (skutečná)
    const K = [['#mapB', () => !!document.querySelector('.mapw')], ['#misB', () => document.querySelectorAll('.mnMw .ak-m').length === 3 && !!document.querySelector('.mnMw .k7dm')], ['#shopO', () => __t.econ().screen === 'shop'], ['#k21C', () => __t.econ().screen === 'rm'], ['.ak-hero', () => !!document.querySelector('.sh-cd.k17c')], ['.ak-pn', () => !!document.querySelector('.k7card')], ['#gyPs', () => !!document.querySelector('.gybd')], ['#bdgB', () => !!document.querySelector('.k12w')], ['#akSetB', () => !!document.querySelector('.ak-pz')], ['.mn [data-gs]', () => __t.econ().screen === 'shop'], ['#pfDaily .mnI', () => document.querySelectorAll('.k7day').length === 7], ['#nabC .mnI', () => { const c = document.querySelector('.sh-cd.pk'); return !!c && c.dataset.i === 'peng'; }], ['#nabC .mnB', () => { const c = document.querySelector('.sh-cd.pk'); return !!c && c.dataset.i === 'peng'; }], ['#go', () => __t.g().st === 'play' && __t.econ().yMode]];
    const kb = [];
    for (const [q, f] of K) { await menu({ nab: NAB }); await tap(q); if (!(await ev('(' + f + ')()'))) kb.push(q); }
    await ev(() => { __t.pause(true); document.getElementById('pzM').click(); });
    ok(`${n} 8 klepnutí: ${K.length} prvků menu dělá, co má`, !kb.length, kb);
    await menu({ got: 1, week: 1 }); await tap('#wkC'); const k1 = await ev(() => __t.econ().screen); await menu({ got: 1 }); await tap('#dmC');
    ok(`${n} 9 Tvůj týden otevře Rudý měsíc, mise dne okno misí`, k1 === 'rm' && (await ev(() => !!document.querySelector('.mnMw'))), k1);
    await menu({ week: 1 }); await tap('#dgGo'); await page.waitForSelector('#wkC', { timeout: 8000 }).catch(() => {}); await W(100);
    const dg = await ev(() => ({ b: __t.econ().bank, s: +document.getElementById('sackN').textContent.replace(/\D/g, ''), g: !!document.querySelector('#pfDaily'), w: document.querySelectorAll('#wkC .k21r').length, me: (document.querySelector('#wkC .me') || {}).textContent, r: __t.k7().ready }));
    ok(`${n} 10 Vyzvednout: +300 na konto, na místě karty Tvůj týden (já a dva sousedé)`, dg.b === 7760 && dg.s === 7760 && !dg.g && dg.w === 3 && /^11\.Ty/.test(dg.me) && !dg.r, dg);
    await menu({}); await tap('.mn [data-one=head]');
    ok(`${n} 11 Náskok: koupí se klepnutím, nebo (bez serveru) hláška; řada zůstane nad Hrát (K66)`, await ev(() => { const a = document.querySelector('.ak-slots').getBoundingClientRect(), g = document.getElementById('go').getBoundingClientRect(); return document.querySelectorAll('.mn .ak-slot').length === 3 && a.bottom < g.top + 1; }));
    await ev(() => __t.set('one', { head: 0, sh: 0 }));
    // 12) Hrát ukazuje to, co se spustí
    const go = await ev(() => { const T = __t, o = [], q = () => { T.menu(); const g = T.mn.go(); o.push([g.N, g.nm, g.done, document.querySelector('.mnY').textContent, document.querySelector('.mnP em').textContent]); }; T.y16do.yStartSet(6); q(); T.y16do.yStartSet(2); q(); T.set('yPick', false); T.sec(12); T.set('yPick', true); T.set('yr', 4); T.set('ycU', 4); q(); T.set('yOld', 3); T.y16do.yStartSet(0); q(); T.set('yOld', 0); T.set('yr', 2); T.set('ycU', 6); return o; });
    ok(`${n} 12 Hrát: nejdál → Kry pod září, starší pasáž → Cesta do centra (Splněno), rok 4, starší rok 3`, go[0][1] === 'Kry pod září' && !go[0][2] && go[1][1] === 'Cesta do centra' && go[1][2] && /Splněno/.test(go[1][4]) && go[2][0] === 4 && go[2][1] === 'Oblaky do bouře' && go[3][0] === 3 && go[3][2] && /3/.test(go[3][3]), go);
    // 13) mapa: roky 2 a 4 a 7
    for (const [yr, cl] of [[2, 'dn,nw on,nx,fr,fr,qq'], [4, 'dn,dn,dn,nw on,nx,qq'], [7, 'dn,dn,dn,dn,dn,nw on']]) {
      const m = await ev((yr) => { const T = __t; T.set('yr', yr); T.set('ycU', yr === 7 ? 0 : 4); T.set('yPick', true); T.menu(); T.map(); const R = (e) => e.getBoundingClientRect(), a = R(document.querySelector('.ak-map')), c = [...document.querySelectorAll('.mpy')]; return { cl: c.map((e) => e.className.replace(/mpy |rk\d| neu/g, '').trim()).join(), chk: c.map((e) => e.querySelectorAll('.mpo path').length).join(''), ring: c.filter((e) => e.querySelector('.mpo') && !e.querySelector('.mpo path')).map((e) => e.dataset.yv).join(), in: a.top >= 0 && a.bottom <= innerHeight && c.every((e) => R(e).right <= a.right && R(e).left >= a.left), svg: c.filter((e) => /^url\(.data:image\/svg/.test(e.style.backgroundImage) && !e.classList.contains('neu')).length, im: c.filter((e) => e.style.backgroundImage).map((e) => (/rok-(\d)/.exec(e.style.backgroundImage) || [])[1]).join('') }; }, yr);
      ok(`${n} 13 mapa, hráč v roce ${yr}: hotové s fajfkou, aktuální prázdné kolečko, další zámek s krajinou, otazník od roku 6`, m.cl === cl && m.ring === String(yr) && m.in && m.im === { 2: '123', 4: '12345', 7: '2345' }[yr] && (yr !== 7 || m.svg === 2), m); // K80: roky 6 a 7 mají místo neutrálního rok-0.jpg vlastní kresbu (SVG v hra.html); K92: řada končí rokem 7 (v roce 7 jsou vidět roky 2 až 7, rok 8 neexistuje)
      await shot('mapa' + yr);
    }
    await tap('.mpy[data-yv="4"]'); const y4 = await ev(() => [document.querySelector('.mpy.on').dataset.yv, document.querySelectorAll('.mpk').length, document.querySelector('.mpy').dataset.yv]);
    await tap('.ak-ya:not(.nx)'); const y3 = await ev(() => document.querySelector('.mpy.on').dataset.yv);
    ok(`${n} 14 mapa přepíná roky klepnutím na kartu i šipkou (K92: v roce 7 řada stojí na rocích 2 až 7)`, y4.join() === '4,4,2' && y3 === '3', [y4, y3]);
    await ev(() => { __t.set('yr', 2); __t.set('ycU', 6); __t.menu(); __t.map(); }); await tap('.mpy[data-yv="3"]');
    ok(`${n} 15 zamčený rok se neotevře`, await ev(() => document.querySelector('.mpy.on').dataset.yv === '2' && __t.g().st !== 'play'));
    // 16) ukázat / schovat jeden prvek
    const uk = await ev(() => { const T = __t, Q = { pohar: '#gyPs', med: '#bdgB', darek: '#pfDaily', rm: '#k21C', mapa: '#mapB', mise: '#misB', obchod: '#shopO', vybava: '.ak-slots', prevlek: '.mnHt' }, o = []; T.k7do.set({ Y: { gift: '' } }); for (const k in Q) { T.menu(); T.mn.ukaz(k, false); const a = !!document.querySelector(Q[k]); T.mn.ukaz(k, null); if (a || !document.querySelector(Q[k])) o.push(k); } return o; });
    ok(`${n} 16 každý prvek jde samostatně schovat a vrátit (mnUkaz)`, !uk.length, uk);
    await browser.close();
    // 17) úplně nový hráč
    const b = await open(vp, { touch, first: true, ls: { [X + 'intro']: 1 }, wait: 600 });
    all.push(b.errs);
    const nv = await b.page.evaluate(() => ({ b: [...document.querySelectorAll('.mn button')].map((e) => e.id || e.className).join(), c: document.querySelectorAll('.mnC, .mnMd, .ak-slots, .mnN, .mnHt').length, r: document.querySelector('.mnY').textContent }));
    ok(`${n} 17 nový hráč: jen Santa, Hrát, Nastavení a zámek Obchodu`, nv.b === 'akSetB,ak-hero,go' && nv.c === 1 && nv.r === 'Rok 1 · 1/12', nv);
    if (OUT) await b.page.screenshot({ path: `${OUT}/50-${n}-novy.png` });
    await b.browser.close();
  }
  const E = all.flat(); ok('žádná chyba na stránce', !E.length, E.slice(0, 5));
  console.log(bad ? 'CHYB: ' + bad : 'VŠE OK'); process.exit(bad ? 1 : 0);
})();
