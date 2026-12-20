// Krok 4: vylepšení (5×5), měřič bonusu, věci na jeden let, druhá šance, jeden gadget, kosmetické postavy,
// postupné odemykání a obchod. node test4.js – vše musí být OK.
const { open } = require('./h.js');
const fs = require('fs');
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
  const r = await page.evaluate(() => {
    const T = window.__t, D = T.k4do, L = [], ok = (n, c, x) => L.push((c ? 'OK   ' : 'FAIL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : ''));
    const K = () => T.k4(), G = () => T.g();
    const FAR = { obs: [], prs: [], rows: {}, nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 };
    const mid = () => { const g = G(); T.hold(g.y + g.vy * 0.13 > 280); };
    const run = (n, f) => { for (let i = 0; i < n; i++) { mid(); if (f) f(); T.step(1 / 60); } };
    const fresh = (o) => { o = o || {}; window.__god = false; T.set('tut', 3); T.set('hh', [0, 0]); T.set('yPick', false); T.set('upl', o.upl || {}); T.set('norev', !o.rev); T.set('gad', o.gad || null); T.set('one', o.one || {}); T.sec(o.sec || 0); T.bank(o.bank || 0); T.pause(false); T.start(); T.k5set(FAR); run(30); };
    const gifts = (n) => { const g = G(); T.k5set({ prs: Array.from({ length: n }, (_, i) => ({ x: g.PX + 30 + i * 10, y: g.y, c: 0, r: 0, z: 0 })) }); run(Math.ceil(n * 1.2) + 50); };
    const wall = () => { const g = G(); T.k5set({ obs: [{ k: 'cc', x: g.PX + 60, y: g.y, len: 160, a: 1.3, spin: 0 }] }); for (let i = 0; i < 90 && G().st === 'play' && G().obs.length && K().invT <= 0; i++) { T.hold(false); T.step(1 / 240); } };

    // ---- 1) trvalá vylepšení
    const U = K().UPG;
    ok('1a pět vylepšení po 5 úrovních', U.length === 5 && U.every((u) => u.max === 5 && u.c.length === 5) && U.map((u) => u.id).join() === 'mag,x2,sled,gval,met', U.map((u) => u.id));
    ok('1b ceny rostou, první úroveň 150–200', U.every((u) => u.c.every((c, i) => !i || c > u.c[i - 1]) && u.c[0] >= 150 && u.c[0] <= 200), U.map((u) => u.c[0]));
    T.set('upl', {}); const e0 = K().EF; T.set('upl', { mag: 5, x2: 5, sled: 5, gval: 5, met: 5 }); const e5 = K().EF;
    ok('1c vyšší úroveň = delší trvání, kratší měřič, cennější dárky', e5.mag > e0.mag && e5.x2 > e0.x2 && e5.sled > e0.sled && e5.met < e0.met && e5.gval > e0.gval, { e0, e5 });
    ok('1d převod starých úrovní (do 10) na nové (do 5)', JSON.stringify(D.upConv({ mag: 10, x2: 3, bag: 6, gval: 2, freq: 4, sh0: 3, rev: 2, head: 5, del: 7 })) === JSON.stringify({ mag: 5, x2: 2, gval: 3, met: 2 }), D.upConv({ mag: 10, x2: 3, bag: 6, gval: 2, freq: 4, sh0: 3, rev: 2, head: 5, del: 7 }));
    fresh(); const pu0 = T.k4().nextPU;
    fresh(); T.k5set({ nextPU: 1e9 });
    ok('1e bonus „na čas“ je zředěný (první nejdřív za 16 s)', pu0 - 0 >= 16 - 1, pu0);
    gifts(e0.met - 1); const m1 = K().K4S.met, p1 = K().nextPU;
    gifts(1); const m2 = K().K4S.met, p2 = K().nextPU;
    ok('1f měřič: sebrané dárky ho plní, plný přivolá bonus a vynuluje se', m1 === e0.met - 1 && p1 > 1e8 && m2 === 0 && p2 < 1e8, { m1, m2, p2 });
    fresh({ upl: { gval: 5 } }); gifts(10);
    ok('1g cennější dárky: na 5. úrovni 2 dárky do pytle za každý sebraný', K().gifts === 10 && T.gb().val === 10, { g: K().gifts, val: T.gb().val });
    fresh({ upl: { sh0: 3, rev: 3, head: 5 } });
    ok('1h zrušená vylepšení (štít, druhá šance, náskok) už nic nedělají', G().shield === 0 && !G().boostTo, { sh: G().shield, b: G().boostTo });
    let dr = true; try { T.draw(); } catch (e) { dr = String(e); }
    ok('1i HUD s měřičem se vykreslí', dr === true, dr);

    // ---- 2) věci na jeden let
    T.set('one', {}); T.set('gad', null); T.sec(1); T.bank(5000);
    ok('2a před 2. kapitolou nejdou koupit', !D.oneBuy('head') && !D.oneBuy('sh') && !!D.oneInfo('sh').lock, D.oneInfo('sh'));
    T.sec(3); const b0 = K().bank;
    ok('2b od 2. kapitoly: náskok a první štít', D.oneBuy('head') && D.oneBuy('sh') && K().bank === b0 - K().ONEP.head - K().ONEP.sh[0], K().ONE);
    ok('2c druhý štít až od 3. kapitoly', !D.oneBuy('sh') && !!D.oneInfo('sh').lock, D.oneInfo('sh'));
    T.sec(6); const b1 = K().bank;
    ok('2d druhý štít ve 3. kapitole je hodně drahý', D.oneBuy('sh') && b1 - K().bank === K().ONEP.sh[1] && K().ONEP.sh[1] >= 4 * K().ONEP.sh[0] && !D.oneBuy('sh'), K().ONEP);
    ok('2e vrácení nepoužité věci vrátí dárky', D.oneBack('sh') && K().bank === b1 && K().ONE.sh === 1, K().ONE);
    T.sec(7, 7); T.set('norev', 1); T.start();
    const g1 = G();
    ok('2f start: štít platí, náskok nejvýš 10 s a nepřeletí hranici úseku', g1.shield === 1 && g1.boostTo > g1.t && g1.boostTo - 40 <= 10.001 && g1.boostTo < 80, { sh: g1.shield, t: g1.t, to: g1.boostTo });
    ok('2g letem se spotřebují', K().ONE.head === 0 && K().ONE.sh === 0, K().ONE);
    T.start(); ok('2h další let už je bez nich', G().shield === 0 && !G().boostTo, { sh: G().shield });

    // ---- 3) druhá šance
    fresh({ rev: 1, bank: 50 }); wall();
    ok('3a bez dárků se nabídka neukáže (rovnou konec)', G().st === 'dead', G().st);
    fresh({ rev: 1, bank: 1000 }); wall();
    const c1 = K().K4S.rev && K().K4S.rev.c;
    ok('3b při nárazu se hra zastaví a nabídne druhou šanci', G().st === 'rev' && !!document.getElementById('rvGo') && c1 === K().REVC[0], { st: G().st, c1 });
    const tS = G().t; for (let i = 0; i < 30; i++) T.step(1 / 60);
    ok('3c během nabídky hra stojí', G().t === tS && G().st === 'rev', G().t - tS);
    T.k5set({ obs: [{ k: 'cc', x: G().PX + 200, y: 300, len: 160, a: 1.3, spin: 0 }, { k: 'cc', x: G().PX + 2000, y: 300, len: 160, a: 1.3, spin: 0 }] });
    D.revEnd(true); T.step(1 / 60);
    // K15: oživení nic neodklízí a nedává štít, jen 2,5 s nezranitelnosti (dřív 2 s a zmizely překážky v pásu 820 px)
    ok('3d oživení: platí se dárky, 2,5 s nezranitelnosti, žádný štít, překážky zůstanou', G().st === 'play' && K().bank === 1000 - c1 && Math.abs(K().invT - 2.5) < 0.05 && G().shield === 0 && G().obs.filter((o) => !o.gone).length === 2 && T.k15().ghost, { bank: K().bank, inv: K().invT, sh: G().shield, obs: G().obs.length });
    { const o = G().obs[0]; o.x = G().PX + 30; o.y = G().y; let mx = 0; for (let i = 0; i < 40; i++) { T.hold(false); T.k5set({ y: o.y, vy: 0 }); T.step(1 / 60); }
      ok('3d2 během nezranitelnosti postava překážkou proletí, překážka zůstane (nic se neničí)', G().st === 'play' && !o.gone && G().obs.includes(o), { st: G().st, gone: o.gone }); }
    { // konec nezranitelnosti uvnitř překážky: prodlouží se jen do vylétnutí (krátký trám), dlouhý trám se po K15.RX odklidí
      const Q15 = () => T.k15(), stuck = (len, a) => { const g = G(), o = { k: 'cc', x: g.PX + (a ? 0 : len / 2 - 40), y: g.y, len, a, spin: 0, min: 999 }; T.k5set({ obs: [o], nextObs: 1e9, nextBall: 1e9 }); Q15().K15.rv = 1; Q15().K15.ext = 0; Q15().K15.clr = 0; T.k15do.inv(0.02);
        let n = 0; for (; n < 150 && G().st === 'play' && (Q15().K15.rv || G().invT > 0); n++) { T.hold(false); T.k5set({ y: o.y, vy: 0 }); T.step(1 / 60); }
        return { st: G().st, t: +(n / 60).toFixed(2), clr: Q15().K15.clr, gone: !!o.gone, bad: T.k15do.bad() }; };
      const sA = stuck(160, 1.57), sB = stuck(1400, 0);
      ok('3d3 po konci nezranitelnosti hned neumře: z krátké překážky vyletí bez odklízení, dlouhou odklidí až po K15.RX', sA.st === 'play' && sA.clr === 0 && !sA.gone && sA.t < 0.6 && !sA.bad && sB.st === 'play' && sB.clr === 1 && sB.gone && sB.t <= Q15().K15.RX + 0.1, { sA, sB }); }
    T.k5set(FAR); run(165); wall();
    const c2 = K().K4S.rev && K().K4S.rev.c;
    ok('3e druhá nabídka v témže letu je dražší', G().st === 'rev' && c2 > c1, { c1, c2 });
    D.revEnd(true); T.k5set(FAR); run(165); wall();
    ok('3f nejvýš dvakrát za let', G().st === 'dead' && K().usedRev === 2, { st: G().st, n: K().usedRev });
    fresh({ rev: 1, bank: 1000 }); wall(); for (let i = 0; i < 185 && G().st === 'rev'; i++) T.step(1 / 60);
    ok('3g po 3 s bez odpovědi let končí a nic se neplatí', G().st === 'dead' && K().bank >= 1000, { st: G().st, bank: K().bank });

    // ---- 4) gadgety
    ok('4a sedm gadgetů včetně Péřové bundy', K().GAD.length === 7 && K().GAD.some((q) => q.id === 'coat'), K().GAD.map((q) => q.id));
    T.set('gad', null); T.sec(2); T.bank(99999);
    ok('4b před 2. kapitolou nejde gadget koupit', !D.gadBuy('cap'));
    T.sec(6); D.gadBuy('cap'); D.gadBuy('bell'); D.gadToggle('bell');
    ok('4c do letu jen jeden gadget', K().gadSel.length === 1 && K().gadSel[0] === 'bell' && K().gadOwn.length === 2, K().gadSel);
    D.oneBuy('sh'); const bS = K().bank; D.gadBuy('bomb'); D.gadToggle('bomb');
    ok('4d s Bombou nejde štít na start: koupený se vrátí a další nejde koupit', K().ONE.sh === 0 && K().bank === bS - 10000 + K().ONEP.sh[0] && !D.oneBuy('sh') && !!D.oneInfo('sh').lock, { one: K().ONE, lock: D.oneInfo('sh').lock });
    fresh({ gad: 'bomb', sec: 3 }); wall(); T.step(1 / 60);
    ok('4e bomba: překážka zmizí, let pokračuje, výbuch se kreslí', G().st === 'play' && G().obs.length === 0 && K().GG.fx.some((f) => f.k === 'boom'), { st: G().st, obs: G().obs.length });
    run(80); wall(); ok('4f bomba jen jednou za let', G().st === 'dead', G().st);
    fresh({ gad: 'bag2', sec: 3 }); gifts(12); const gB = K().gifts; wall();
    ok('4g pytel navíc: při prvním nárazu přijde o dárky a letí dál', gB === 12 && G().st === 'play' && K().gifts === 0 && K().gb === 0 && !!K().GG.sack, { gB, g: K().gifts });
    run(100); T.k5set(FAR); gifts(6); wall(); run(5);
    ok('4h pytel navíc: druhý náraz je konec, dárky z nového pytle se zdvojnásobí', G().st === 'dead' && T.gb().gEarn === 12, T.gb());
    fresh({ gad: 'cap', sec: 3 });
    ok('4i magnetická čepice: magnet na začátku úseku', K().magT >= K().GADK.cap - 1, K().magT);
    T.setT(39.8); T.k5set(FAR); const mg0 = K().magT; run(30);
    ok('4j magnetická čepice: znovu na začátku dalšího úseku', K().magT > mg0 && K().magT >= K().GADK.cap - 1, { mg0, m: K().magT });
    let bell = 0; for (let i = 0; i < 6; i++) { fresh({ gad: 'bell', sec: 3 }); const k = K(); if (k.magT > 0 || k.x2T > 0 || k.sledT > 0 || k.shield > 0) bell++; }
    ok('4k kouzelný zvoneček: na začátku úseku vždy nějaký bonus', bell === 6, bell);
    const fall = (gad) => { fresh({ gad, sec: 3 }); T.k5set({ y: 150, vy: 0 }); for (let i = 0; i < 12; i++) { T.hold(false); T.step(1 / 60); } return K().vy; };
    const v0 = fall(null), v1 = fall('coat');
    ok('4l péřová bunda: postava padá pomaleji', v1 > 0 && v1 < v0 * 0.9, { v0, v1 });
    const up = (gad) => { fresh({ gad, sec: 3 }); T.k5set({ y: 400, vy: 0 }); for (let i = 0; i < 12; i++) { T.hold(true); T.step(1 / 60); } T.hold(false); return K().vy; };
    ok('4m péřová bunda: stoupání se nemění', Math.abs(up(null) - up('coat')) < 0.01);
    ok('4n hvězda a rukavice: komíny a těsné průlety dávají víc dárků', K().GADK.star >= 2 && K().GADK.glove >= 2 && /gadHas\("star"\) \? GADK\.star/.test(document.documentElement.innerHTML) && /gadHas\("glove"\) \? GADK\.glove/.test(document.documentElement.innerHTML), K().GADK);

    // ---- 9) K13: bonus jako událost, stupňované blesky, značka nové mechaniky
    const Q = () => T.k13(), Z = T.k13do;
    fresh(); T.k5set({ nextPU: 1e9 }); Z.set({ magT: 5 }); const q0 = Q().K4S.met; gifts(6);
    ok('9a měřič se během bonusu neplní', Q().act && Q().K4S.met === q0, { m: Q().K4S.met, q0 });
    Z.set({ magT: 0.05 }); run(6); const cdA = Q().K4S.cd, mA = Q().K4S.met; gifts(4);
    ok('9b po konci bonusu krátká pauza (měřič stojí) a měřič začíná od nuly', cdA > 4 && mA === 0 && Q().K4S.met === 0, { cdA, mA, m: Q().K4S.met });
    Q().K4S.cd = 0; Q().K4S.te = null; Q().K4S.nb = 4; gifts(3);
    ok('9c potřeba měřiče se s dalšími bonusy nezvyšuje (dlouhý let se netrestá)', Q().need === e0.met && Q().K4S.met === 3, { need: Q().need, m: Q().K4S.met });
    Q().K4S.met = 0; Q().K4S.te = Q().K4S.ft; T.k5set({ nextPU: 0 }); run(60);
    const noPU = Q().pus.length === 0 && Q().nextPU > Q().t;
    Q().K4S.te = Q().K4S.ft - Q().K13.GAP - 0.5; T.k5set({ nextPU: 0 }); run(5);
    ok('9d po bonusu nepřiletí další (ani z pojistky) dřív než za K13.GAP s', Q().K13.GAP >= 10 && noPU && Q().pus.length === 1, { noPU, n: Q().pus.length, gap: Q().K13.GAP });
    { let same = 0; const seen = {}; T.setT(30); for (let i = 0; i < 400; i++) { const lk = Q().K4S.lk, k = Z.kind(); if (k === lk) same++; seen[k] = 1; Q().K4S.lk = k; }
      ok('9e stejný bonus nikdy dvakrát po sobě', same === 0 && Object.keys(seen).length >= 3, { same, seen }); }
    { // K15: počet čar podle postupu v kapitole (počítadlo bleskových událostí LTK), strop podle úseku, mezera ≥ 2 výšky postavy
      const Q15 = () => T.k15(), Y = T.k15do, seqs = {}, caps = {}, up2 = [], first = {}, late = { n: 0, lo: 0 };
      for (const [sec, s0] of [[7, 7], [6, 7], [8, 8], [10, 10], [9, 10], [11, 11]]) {
        seqs[sec] = []; caps[sec] = {};
        for (let rep = 0; rep < 40; rep++) {
          fresh({ sec }); T.setT(s0 % 3 * 40 + 1); Y.start();
          if (sec !== s0) Q15().LTK.s0 = 0; // let ze začátku kapitoly: záchytný bod na začátku, blesky až v dalším úseku
          const sq = [];
          for (let i = 0; i < 16; i++) { T.setT((s0 % 3) * 40 + 1 + i * 2.4); const n = Y.n(), cap = Q15().cap; sq.push(n); caps[sec][cap] = Math.max(caps[sec][cap] || 0, n); if (n > cap) up2.push({ sec, sq, cap }); }
          for (let i = 1; i < sq.length; i++) if (sq[i] > sq[i - 1] + 1) up2.push({ sec, sq });
          for (let i = 8; i < sq.length; i++) { late.n++; if (sq[i] < Math.max(...sq.slice(0, i))) late.lo++; }
          first[sec] = Math.max(first[sec] || 0, sec === s0 ? sq[0] : Math.max(...sq.slice(0, sec < 9 ? 3 : 2)));
          if (rep < 2) seqs[sec].push(sq.join(''));
        } }
      ok('9f blesky: na začátku kapitoly první 3 (na pólu 2) události jedna čára, po startu uprostřed kapitoly první nejvýš dvě; strop 3.2 = 2, 3.3 = 3–4, 4.2 = 3, 4.3 = 4 a dosáhne se ho; nikdy skok o 2; i pozdě občas méně čar',
        first[6] === 1 && first[9] === 1 && first[8] <= 2 && first[10] <= 2 && first[11] <= 2 && !up2.length && caps[7][2] === 2 && !caps[7][3] && caps[8][3] === 3 && caps[8][4] === 4 && caps[10][3] === 3 && !caps[10][4] && caps[11][4] === 4 && late.lo / late.n > 0.1,
        { first, caps, up2: up2.slice(0, 2), late, seqs }); }
    { const L = T.k15().lim, F = T.k15().K15L, res = {}; let bad = null, mn = 1e9;
      for (const n of [1, 2, 3, 4]) { let cnt = 0;
        for (let i = 0; i < 2500; i++) { const py = F.Y0 + Math.random() * (F.Y1 - F.Y0), ys = (n === 1 ? [L.lo + Math.random() * (L.hi - L.lo)] : T.k15do.lay(n, py)).slice().sort((a, b) => a - b), fr = T.k15do.free(ys);
          if (ys.length !== n || ys[0] < L.lo - 0.5 || ys[n - 1] > L.hi + 0.5 || !fr.some((r) => r[1] - r[0] >= F.free - 0.01) || (n > 1 && fr.some((r) => r[1] - r[0] < F.free - 0.01))) bad = { n, ys, fr };
          for (const r of fr) mn = Math.min(mn, r[1] - r[0]); cnt++; }
        res[n] = cnt; }
      ok('9g mezi pásy zásahu blesku (i u stropu a země) buď nic, nebo aspoň 2 výšky postavy (K15L.free = 104 px) pro 1–4 čáry, vždy aspoň jedna taková mezera, čáry v hracím poli', !bad && F.free >= 4 * L.thr && res[4] === 2500, bad || { mn: Math.round(mn), free: F.free, res }); }
    fresh({ sec: 6 }); Z.set({ ban: { k: 'lt', l: 2.5, on: false, wt: 0 }, fxBan: 2, toasts: [] }); run(30); const bA = Object.assign({}, Q().ban);
    Z.set({ fxBan: 0, toasts: [{ l: 1, txt: 'Úsek dokončen', z: 1 }] }); run(20); const bB = Object.assign({}, Q().ban);
    run(60); const bC = Object.assign({}, Q().ban);
    ok('9h značka nové mechaniky počká, až zmizí uvedení kapitoly i hláška úseku, pak se ukáže', !bA.on && bA.l === 2.5 && !bB.on && bC.on && bC.l < 2.5, { bA, bB, bC });
    run(170); ok('9i značka zmizí do ~2,5 s', Q().ban === null, Q().ban);
    // K19: krok snímku nikdy záporný (po pauze / druhé šanci bývá časová značka snímku starší než performance.now();
    // záporné dt vracelo čas kroužků efektů a arc dostal záporný poloměr) – občasná chyba v test4 od 17. 12.
    ok('9j krok snímku: záporný rozdíl časů = 0, jinak nejvýš 0,033 s', T.loopDt(-53) === 0 && T.loopDt(-0.5) === 0 && Math.abs(T.loopDt(16) - 0.016) < 1e-9 && T.loopDt(400) === 0.033 && T.loopDt(NaN) === 0, [T.loopDt(-53), T.loopDt(16), T.loopDt(400)]);

    // ---- 5) postavy jsou jen kosmetické
    const src = document.documentElement.innerHTML;
    ok('5a bonusy postav jsou pryč z kódu (SKB, SB.*, skinB)', !/\bSKB\b|\bskinB\b|\bSB\.[a-z]/.test(src));
    T.set('nFl', 9); T.sec(6); D.shop('char');
    ok('5b obchod u postav neukazuje žádné bonusy', !document.querySelector('.abl,.abx,.cab') && document.querySelectorAll('.sh-cd').length > 5, document.querySelectorAll('.sh-cd').length);

    // ---- 6) postupné odemykání
    T.set('nFl', 0); T.sec(0); const best0 = T.econ().best;
    const u0 = K().unl;
    if (best0 === 0) ok('6a první let: všechno zamčené', !u0.shop && !u0.mise && !u0.chars && !u0.gad, u0); else ok('6a (přeskočeno, hráč už má rekord)', true);
    T.set('nFl', 1); let u = K().unl; ok('6b po prvním letu: vylepšení a mise', u.shop && u.mise && !u.chars && !u.gad, u);
    T.sec(1); u = K().unl; ok('6c po úseku 1.1 ještě ne postavy', !u.chars, u);
    T.sec(2); u = K().unl; ok('6d po úseku 1.2: postavy a pohony', u.chars && !u.gad, u);
    T.sec(3); u = K().unl; ok('6e od 2. kapitoly: gadgety, štít na start, náskok', u.gad, u);
    T.sec(2); D.shop('up');
    const tabs = [...document.querySelectorAll('.sh-tab')].map((b) => b.dataset.t + (b.classList.contains('lk') ? ':zamčeno' : ''));
    ok('6f obchod: čtyři záložky, zamčené podle postupu', tabs.join() === 'up,one:zamčeno,gad:zamčeno,char', tabs);
    D.shop('gad'); ok('6g zamčený gadget ukazuje podmínku', [...document.querySelectorAll('.sh-buy.lk')].length === 7 && /2\. kapitol/.test(document.querySelector('.sh-buy.lk').textContent), document.querySelector('.sh-buy.lk') && document.querySelector('.sh-buy.lk').textContent);
    T.set('gad', null); T.sec(0); T.menu(); const s0 = document.querySelectorAll('.ak-slot').length; T.sec(3); T.menu(); const s1 = document.querySelectorAll('.ak-slot').length;
    ok('6h sloty v menu: před 2. kapitolou žádné, pak gadget + náskok + štít', s0 === 0 && s1 === 3, { s0, s1 });

    // ---- obchod: karty a texty
    T.set('upl', { mag: 2 }); T.bank(1000); D.shop('up');
    ok('7a vylepšení: 5 karet, pruh úrovní 5 dílků, cena na tlačítku', document.querySelectorAll('.sh-up').length === 5 && document.querySelectorAll('.sh-up[data-u="mag"] .sh-lv i').length === 5 && document.querySelectorAll('.sh-up[data-u="mag"] .sh-lv i.on').length === 2 && /1\s?000/.test(document.querySelector('.sh-buy[data-u="mag"]').textContent));
    ok('7b tabulka textů TXT4', !!K().TXT4 && K().TXT4.tabUp === 'Vylepšení' && Object.keys(K().TXT4.gad).length === 7);
    const code = D.svCode(); T.set('upl', {}); const ld = D.svLoad(code);
    ok('7c ukládací kód (nr14) se uloží a načte', ld === true && K().upl.mag === 2, { code, upl: K().upl });
    T.set('norev', 1);
    return L;
  });
  // skutečné klepnutí: nákup úrovně a nabídka druhé šance
  await page.evaluate(() => { const T = window.__t; T.set('nFl', 5); T.sec(6); T.set('upl', {}); T.bank(1000); T.k4do.shop('up'); });
  await page.click('.sh-buy[data-u="met"]');
  const a = await page.evaluate(() => ({ upl: window.__t.k4().upl, bank: window.__t.k4().bank }));
  r.push((a.upl.met === 1 && a.bank === 800 ? 'OK   ' : 'FAIL ') + '8a klepnutí na cenu koupí úroveň  ' + JSON.stringify(a));
  await page.click('.sh-tab[data-t="one"]'); await page.click('.sh-buy[data-o="head"]');
  const b = await page.evaluate(() => ({ one: window.__t.k4().ONE, rdy: document.querySelectorAll('.sh-one.rdy').length }));
  r.push((b.one.head === 1 && b.rdy === 1 ? 'OK   ' : 'FAIL ') + '8b klepnutí v záložce Na let koupí náskok  ' + JSON.stringify(b));
  await page.click('#backB');
  await page.evaluate(() => { const T = window.__t; T.k4do.oneBack('head'); window.__god = false; T.set('norev', 0); T.set('gad', null); T.sec(0); T.bank(500); T.pause(false); T.start(); T.k5set({ obs: [], prs: [], rows: {}, nextObs: 1e9, nextBall: 1e9, nextPU: 1e9 }); for (let i = 0; i < 30; i++) T.step(1 / 60); const g = T.g(); T.k5set({ obs: [{ k: 'cc', x: g.PX + 30, y: g.y, len: 160, a: 1.3, spin: 0 }] }); });
  await page.waitForFunction(() => window.__t.g().st === 'rev', null, { timeout: 5000 });
  await page.waitForTimeout(700);
  await page.click('#rvGo');
  const c = await page.evaluate(() => ({ st: window.__t.g().st, bank: window.__t.k4().bank, ov: document.getElementById('ov').style.display }));
  r.push((c.st === 'play' && c.bank === 350 && c.ov === 'none' ? 'OK   ' : 'FAIL ') + '8c klepnutí na velké tlačítko oživí  ' + JSON.stringify(c));
  console.log(r.join('\n'));
  console.log(r.filter((x) => x.startsWith('OK')).length + ' OK, ' + r.filter((x) => x.startsWith('FAIL')).length + ' FAIL; page errors: ' + JSON.stringify(errs));
  await browser.close();
})();
