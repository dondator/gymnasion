  if (location.protocol === "file:")
    window.__t = {
      // K40: horní pruh (stav, praporek, značka nejdál), kam nejdál
      k40: () => ({ u: lisU(), s: k40Pct(), name: lpName(), now: lpNow(), next: lpNext(lisBl()), a: lisBl().a, b: lisBl().b, an: LPA.on ? (flame - LPA.t0) / LPT.T : -1, fl: flame - LPA.sv, yc: lpY(), rm: rmOn, far: k40Far(), score: score(), dist, toasts: toasts.map((q) => q.txt) }),
      bod2: () => (B2.d == null ? null : PX + B2.d - dist), // BOD2-NÁVRH
      k40nm: () => ZN.map((q) => ["rok 1", q]).concat(TXTU.yHalf.map((q) => ["rok 2+", q])).map((q) => q.concat([lpFont(q[1], lpMw())])), // všechny názvy nad pruhem a jejich písmo
      lisSvg: () => Array.from({ length: 13 }, (q, i) => lpSvg(i)),
      buy: (pr) => {
        let n = 0;
        for (;;) {
          const c = UPG.filter((u) => lv(u.id) < u.max && !uLock(u))
            .map((u) => [ucost(u, lv(u.id)) * (pr && pr.indexOf(u.id) >= 0 ? 0.25 : 1), u])
            .sort((a, b) => a[0] - b[0]);
          if (c.length) c[0][0] = ucost(c[0][1], lv(c[0][1].id));
          if (!c.length || c[0][0] > bank) break;
          bank -= c[0][0];
          upl[c[0][1].id] = lv(c[0][1].id) + 1;
          n++;
        }
        LS.set("xm-santa-up", upl);
        return n;
      },
      econ: () => ({ bank, upl, best, tot, pasU, pasSel, secU, secSel, scN, hh, hhOn, yMode, yPick, screen, ovd: ov.style.display, pts, secP: pts - secP0, yr, ybest }),
      sec: (u, sel) => {
        secU = u;
        pasU = Math.max(pasU, Math.floor(u / 3));
        selSec(sel == null ? u : sel);
        odSet();
      },
      od: () => Object.assign({ nx: (odNx() || {}).id, unl: unl(), nFl }, od()), // K63
      SV: () => ({ SV, SVC }),
      leh: () => LEH, hhSet, // K100
      e57: () => K57E, // K57: zmírnění roku 1
      e57v,
      // K16: roky (stav a přímá volání)
      y16: () => ({ yr, yOld, yP: yP(), yK: yK(), yMode, yPick, ycU, ySel, max: yStartMax(), B: yBl(yP()), hk: yMode ? yHK(yHalfAt(pas, t)) : zi, hh, hhOn, ybest, mapYr, Y16, spK: ySpK(), dnK: yDnK() }),
      parts: () => parts, // K95
      wing93: () => K17.wp, // K94: fáze mávání křídel
      r8: () => ({ fly: R8.fly, k: R8.k, z: R8.z.slice(), res: R8.res, wb: R8.wb, T: r8T(), dn: r8Dn(), P: R8P, R3z: R3.z.slice(), yrG: R3.yr }), // K93
      yfin: () => ({ fin: yFin(), last: yLast(), YMAX, yP: yP(), yOld, yPick, yr }), yfinDo: { card: yFinCard, pick: yFinPick, load: yFinLoad },
      ak: () => ({ n: AKS.size, k: [...AKS.keys()], map: akMap, lk: akLkOf, AK: JSON.stringify(AK), AK0: JSON.stringify(AK0) }), // K92: zásoba obrázků překážek a převod barev
      rok: () => ({ R4, R5, R6, R7, vz: rokVz, kol: kolN, w: JSON.stringify(WL.map((w) => ROKW.map((q) => w[q]))), look: rokLook(), pal: JSON.stringify([BGT, WL, BGCITY, BGNEAR, BGICE, R3.G]), K43LT, on: k43On(), zc: BG.zc.length, sky: BGT.map((T) => T.sky.join()), dv: (k) => dfv(k) }), // K43
      y16do: { yBl, yBlOf, yBlStart, yBlEnd, yBlName, yBase, yRate, yScAt, yPickYear, yStartSet, yStartMax, yHK, yHalfAt, yVAt, y1v, ydv, yLtK, yCalm, ySelBack, yV: (tt) => baseV(tt) },
      gb: () => Object.assign({ gEarn: die.gEarn }, GB),
      // krok 4: stav ekonomiky a přímé volání (jen pro zkoušky)
      k4: () => ({ K4S, ONE, ONEP, REVC, GADK, nFl, unl: unl(), usedRev, bank, gifts, gb: gbSum(), nextPU, shield, boostTo, magT, x2T, sledT, invT, vy, GG, gadSel, gadOwn, upl, tab, UPG: UPG.map((u) => ({ id: u.id, max: u.max, c: u.c })), GAD: GAD.map((q) => ({ id: q.id, p: q.p })), TXT4, EF: { met: EF.met(lvF("met")), gval: EF.gval(lvF("gval")), mag: magD(), x2: x2D(), sled: sledD() } }),
      k4do: { oneBuy, oneBack, oneInfo, gadBuy, gadToggle, revEnd: k4RevEnd, upConv, shop: (tb) => { tab = tb || "up"; pick = null; showShop(); } },
      menu: showMenu,
      end: showEnd,
      lb: (d) => GYW && GYW.fake(d),
      v92: () => ({ X: V92, vz: S12.vz, N: V92N }), // K92: stav výzev v letu
      pos92: (n) => GYW && GYW.setPos(n), // K92: pořadí u poháru pro zkoušku šířky panelu
      // K11: stav žebříčku po letu (st: load/ok/empty, rows = jména v okně, me = můj řádek, from = odkud vyjel, anim, done)
      k11: () => ({ lb: GYW && GYW.lbSt(), mv: die.k11 || null, K11L: GYW && GYW.K11L }),
      lbBoard: (d) => GYW && GYW.fakeB(d),
      // K21: Rudý měsíc – stav (on, fly, kolo k, stuha kT, uložený týden S, rekord týdne před letem wb0, výsledek res)
      k21: () => ({ on: K21.on, fly: K21.fly, k: K21.k, kT: K21.kT, S: Object.assign({}, k21Load()), wb0: K21.wb0, res: K21.res, rk: K21.rk || 0, yMode, pas, t, score: score(), pos: K21.fly ? k21Pos() : 0, show: k21Show(), open: k21Open(), hud: { x: W / 2 - 124, y: 9, w: 248, h: 37, lab: k40Kolo() }, screen, lvF: ["mag", "x2", "sled", "gval", "met"].map(lvF), magD: magD(), x2D: x2D(), sledD: sledD(), met: EF.met(lvF("met")), v: baseV(t), RM: RMP, pe: PE(), gT: K21.fly ? rmG(rmT()) : 0, dn: K21.fly ? rmCap(rmT()) : 1 }),
      // pre = obrazovka před startem, go = start letu (jako tlačítko Letět), sc = skóre (kolo, kapitola, čas), round = konec pólu
      // K32: přechod mezi kapitolami (stav, PR = konstanty, kind = barvy úlomků, pz = kapitola pod Santou, f = podíl nové krajiny)
      rok3: (n) => (n == null ? { z: R3.z.slice(), a: R3.a, b: R3.b, G: R3.G, sck: sc.map((o) => o.z), yr: R3.yr, on: R3.on, M: R3M, sky: BGT[zi].sky.slice(), aur: WL[10].aur } : rokPal(n === true ? 3 : +n)),
      k32: () => ({ kind: slKind, lcs, fx, sky: skyC, on: PR.on, lo: PR.lo, hd: PR.hd, qi: PR.qi, qn: PR.q ? PR.q.length : 0, pz: prPas(PX), f: prF(PX), m: PR.m, L: PR.L, q: prQ(), v: speed(), z0: PR.z0, z1: PR.z1, PR }),
      
      k84: () => ({ on: K84.on, W: K84.W, T: K84.T.map((q) => ({ nm: q.nm, sc: q.sc, p: q.p, me: !!q.me, pos: q.pos })), ti: K84.ti, mi: K84.mi, vis: K84.vis || 0, hud: K84.hud, log: K84.log.slice(), res: K84.res, endB: K84.endB, info: k84Info(), pf: K84.pf || null,
        G: K84.G.map((s) => ({ nm: s.q.nm, n: s.n, p: s.p, d: s.d, a: s.a, w: s.w || 0, x: st === "menu" ? null : k84X(s, true), y: s.y, top: s.top, P: s.P, lk: s.lk, z: { pz: s.q.z.pz, fl: s.q.z.fl, bin: s.q.z.bin, char: s.q.z.L.char, cv: s.q.z.L.cv } })),
        me: K84.me ? { p: K84.me.p, d: K84.me.d, x: k84X(K84.me, true), y: K84.me.y, top: K84.me.top, P: K84.me.P, up: K84.me.up || 0, w: K84.me.w || 0, z: { pz: K84.me.q.z.pz, fl: K84.me.q.z.fl, bin: K84.me.q.z.bin, char: K84.me.q.z.L.char, cv: K84.me.q.z.L.cv } } : null, gy: GROUND + 4, PX, VW, spr: K85.C.size, mk: K85.mk, CN: K85.CN, K, ts: toasts.map((q) => q.txt) }),
      // K85: přehled postav na cizí plátno (items: [{ c, cv, pz, fl, P, bin, x, y, s }]), póza z přezdívky, skin z dat
      k85do: { pose: k85Pose, look: k85Look, poz: K85POZ.map((z) => z.n), ids: () => SHOP.char[1].map((q) => q[0]).concat(ZASOBA.char.map((q) => (Array.isArray(q) ? q[0] : q))),
        gal: (cv, items) => { const g0 = g; g = cv.getContext("2d"); try { for (const it of items) { g.save(); g.translate(it.x, it.y); g.scale(it.s, it.s); k85One({ L: k85Look({ c: it.c, cv: it.cv }), pz: it.pz || 0, fl: it.fl || 0, P: it.P || 0, bin: it.bin, G: GR0, T: BGT[6].gc, I: ["#2B86CC", "#1B5FA0", "#5FB4E0"] }); g.restore(); } } finally { g = g0; } } },
      k84do: { P: rmP, D: rmD, gap: k84Gap, rows: k84Rows, pf: (v) => (K84.pf = v ? { ms: 0, n: 0 } : null), off: (v) => (K84.on = !v && K84.T.length > 0) },
      k79: () => K79.st, k21do: { pre: k21Pre, go: () => { K21.on = true; start(); }, sc: k21Sc, scP: rmSc, v: rmV, g: rmG, e: rmE, round: k21Round, place: k21Place, mon: k21Mon, left: k21Left, wb: k21Wb, set: (o) => { if (o.k != null) K21.k = o.k; if (o.S) { K21.S = o.S; LS.set("xm-santa-k21", o.S); } if (o.rk != null) K21.rk = o.rk; } },
      // K20: server krok 8 (stav a přímá volání)
      n8: () => N8.st(),
      hst: () => HST, // K97
      k98: { K: K98, karta: k98Karta, ukaz: k98Ukaz },
      postup: { sc: postupSc, at: postupAt, my: postupMy },
      // K44: rozlišení plátna (tick = jako by přišel snímek dlouhý raw ms)
      k44: () => ({ K, Kcap, perf, PERF, KST, min: kMin(wrap.offsetWidth || W), txt: perfTxt() }),
      k44do: { tick: perfTick, hold: perfHold },
      n8do: N8,
      ucn: UCN, // K92-ucet: nabídka účtu hostovi
      n8u: N8U,
      // K35: režim měření
      mer: () => ({ on: MER.on, blk: MER.blk, cur: MER.cur, sh: MER.sh, fl: MER.fl, log: MER.log, last: MER.last, B: MERB, text: MER.on ? merText() : "", dn: yDnK(), v: baseV(t), hhOn, ONE, screen }),
      n8die: () => { if (st === "play") die(); },
      TXTU,
      nabidka: (o) => { NABT = o; document.dispatchEvent(new Event("nabidka")); return nabidkaDne(); }, // K50
      mn: { vidi: (k) => mnVidi(k), ukaz: (k, v) => mnUkaz(k, v), klice: () => Object.keys(MNP), go: () => mnGo() },
      map: mapOpen,
      gg: () => ({ GG, gadSel, gadOwn, invT, magT, x2T, sledT, shield, gifts, st, t, zi }),
      vel: () => speed(),
      sl: () => ({ SL, SLK, n: SL.P.length, brk: obs.filter((o) => o.brk).length }),
      g: () => ({ obs, prs, pus, balls, y, vy, PX, GROUND, CEIL, sledT, invT, boostTo, st, zone, zi, pas, t, hold, shield, usedRev, thr }),
      set: (k, v) => {
        if (k === "upl") upl = v;
        if (k === "norev") {
          K4S.norev = !!v;
          revAll = !v;
        }
        if (k === "one") ONE = Object.assign({ head: 0, sh: 0 }, v);
        if (k === "nFl") nFl = v;
        if (k === "secU") secU = v; // K51: odemčené části obchodu
        if (k === "passDone") passDone = !!v;
        if (k === "gad") {
          gadOwn = v ? [v] : [];
          gadSel = v ? [v] : [];
        }
        if (k === "pas") pasSel = v;
        if (k === "hh") hh = v;
        if (k === "leh") LEH.u = LEH.f = v; // K100
        if (k === "yr") yr = v;
        if (k === "nFl" || k === "secU" || k === "yr") odSet();
        if (k === "yOld") yOld = v;
        if (k === "ycU") ycU = ySel = v;
        if (k === "tut") {
          // K19: tut 3 = návod hotový (jen pro tento běh stránky), méně = nový návod od začátku
          NV.off = v >= 3 ? 1 : 0;
          if (v < 3) NV.d = {};
        }
        if (k === "yPick") yPick = v;
        if (k === "ybest") ybest = v;
        if (k === "tScn") tScn = v;
        if (k === "DF") for (const q in v) DF[q] = v[q];
      },
      tilt: (v) => (v == null ? isTilt() : setTilt(v)),
      // ukázka scén jako z učitelské lišty: "i" úvod, "e" konec kapitoly p (0–2), "h" domov s novým rokem, "y" domov v Dalším roce
      scene: (k, p) => {
        if (k === "y") {
          yr = Math.max(2, yr);
          yPick = true;
          start();
          tut = 3;
          goHome();
        } else startAt(k === "h" ? 3 : k === "i" ? 0 : p, k === "i" ? 0 : 115);
        tScn = k !== "y";
        tJump = true;
        if (k === "i") storyStart();
        if (k === "h") tYS = true;
      },
      scT: () => ({ st, homeT, it: FX.it, ynT, HF, yMode, t, short: C3.short, Y: C3.Y, end: C3.end, hEnd: HT.end, yEnd: C3.V.yEnd, bar: CS.bar, btn: !!(CS.btn && CS.btn._d === "block"), yr }),
      cs: () => ({ seen: Object.assign({}, CS.seen), key: csKey(), free: csKey() ? csFree(csKey()) : null }),
      csForce: (v) => (CS.force = v | 0),
      csTap,
      step,
      draw,
      post: () => storyPost(),
      start,
      pause: setPause,
      ms: () => MS,
      // krok 7: stav misí, úrovně, dnů a výkonů; k7day podstrčí dnešek („YYYY-MM-DD“, null = skutečný)
      k7: () => ({ M: K7M, L: K7L, Y: K7Y, A: M12.got, last: die.k7 || null, lvl: lvlGet(), streak: streakGet(), ready: k7GiftReady(), gday: k7GiftDay(), today: k7Today(), fl: k7F, q: k7Q, dm: k7DmInfo(), txt: K7M.m.map((m) => m && k7Txt(m)), unl: unl() }),
      // K12: medaile a statistiky
      k12: () => ({ S: S12, M: M12, n: medCnt(), N: MEDN, wait: medWait(), meds: MEDS.map((m) => ({ id: m.id, n: m.n, t: m.t.slice(), r: m.r.slice(), v: m.v(null), lv: medLv(m) })), dthN: DTHN, pub: statPublic(), flags: [...new Set(Object.keys(MEDF).concat("goldSanta"))].filter(medFlag), q: medQ, nw: medNew.slice() }),
      k12do: { medCheck, medClaim, medFin, medSilent, statSpend, achHas, medFlag, statPublic, open: bdgOpen, stat: statOpen, statTop, set: (o) => { if (o.S) Object.assign(S12, o.S); if (o.got) M12.got = o.got; if (o.clm) M12.clm = o.clm; if (o.v) M12.v = o.v; } },
      // K17: kosmetika (stav, přímá volání; hide = true skryje postavu, "pk" jen pohon – měření kontrastu)
      k17: () => ({ K17, sel: Object.assign({}, sel), own: own.slice(), bank, L: loadout(), look: k17Look(loadout()), lim: k17LimOn(), day: k17Day(), list: Object.fromEntries(Object.keys(SHOP).map((c) => [c, SHOP[c][1].map((it) => ({ id: it[0], n: it[1], r: it[2], p: it[3], m: it[5] || {}, has: has(c, it[0]), sale: k17Sale(c, it[0]), st: k17State(c, it[0]) }))])), vis: Object.fromEntries(Object.keys(SHOP).map((c) => [c, k17List(c).map((it) => it[0])])), RAR, TONE, PB, K92, vars: Object.fromEntries(SHOP.rocket[1].filter((it) => it[4]).map((it) => [it[0], it[4].map((v) => ({ id: v[0], n: v[1], p: v[2], buy: !!v[6], has: hasV("rocket", it[0], v[0]) }))])), srv92: k92Srv() }),
      // K92 (test92-rakety.js): čas kresby, pohon sám, kolekce, vzhled pro server, vzhled soupeře, méně efektů
      flame92: (v) => (flame = v),
      pack92: (c, L, o) => pack(c, L, o || {}),
      col92: () => COL().concat(colC),
      look92: () => { const L = loadout(); return JSON.stringify({ c: L.char, cv: L.cv, p: L.pack, pv: L.pv }); },
      k85look92: (s) => k85Look(s),
      low92: (v) => setLowFx(v),
      k17do: {
        hide: (v) => (K17.hide = v),
        fig: (c, L, o) => figure(c, L, o || {}),
        ava: (id, sz) => k17Ava(id, null, sz || 64, { d: 1 }),
        pos: () => ({ x: PX * K, y: y * K, k: K }),
        sel: (o) => { for (const c in o) if (c === "v") Object.assign(sel.v, o.v); else sel[c] = o[c]; },
        own: (a) => { own = a.slice(); },
        conv: () => { k17Conv(); for (const c in SHOP) if (!has(c, sel[c])) sel[c] = SHOP[c][1][0][0]; },
        sync: k17Sync,
        flag: k17SetFlag,
        tone: (L) => k17Look(L || loadout()),
        tone92: (L) => k92Tone(L || loadout()), // K92: barva pohonu
        buyV: (id, v) => k92Buy("rocket", id, v),
        set92: (L) => k92Set(L || loadout()),
        trail: (k, n) => { const L = loadout(), sd = seed; seed = 7; K17.fp = k92Tone(L).fl; K17.pa = k92Pal(L); const r = []; for (let i = 0; i < (n || 20); i++) r.push(k === "fire" ? mkTrail("fire", 0, 0) : k17Trail(k, 0, 0, L)); seed = sd; return r.map((p) => ({ c: p.c, sh: p.sh })); },
        reload: () => location.reload(),
      },
      k7day: (d) => {
        k7Fake = d;
        return k7Today();
      },
      k7do: { k7Fix, k7Gen, k7Stars, k7GiftTake, k7End, msCheck, achCheck, achHas, lvlGet, streakGet, lvlNeed, lvlGift, card: k7CardOpen, k8fit: k8FitTiles, daily: k7DailyOpen, set: (o) => { if (o.M) K7M = Object.assign(K7M, o.M); if (o.L) K7L = Object.assign(K7L, o.L); if (o.Y) K7Y = Object.assign(K7Y, o.Y); }, F: (o) => Object.assign(k7F, o) },
      state: () => ({ st, t, y, score: score(), obs: obs.length, prs: prs.length, gifts, bank, zone, S, magT, x2T, sledT, shield }),
      hold: (v) => {
        hold = v;
      },
      give: (k) => {
        pus.push({ x: PX + 5, y, k });
      },
      k5: () => ({ k5, K5, TXT5, N, S, pts, shPerm: shPerm(), rows, FX }),
      // K13: stav bonusů (K4S.ft čas letu, te konec bonusu, gaps mezery, bs začátky, nb sebrané, lk poslední druh)
      k15: () => ({ K15, K15L, invT, ghost: k15Ghost(), LTK, LT, cap: k15Cap(), lim: { lo: CEIL + 40, hi: GROUND - 40, thr: LT.thr } }),
      k15do: { lay: (n, py) => k15Lay(n, CEIL + 40, GROUND - 40, py), n: k15LtN, start: k15LtStart, free: k15Free, ok: (ys) => k15Ok(ys, CEIL + 40, GROUND - 40), bad: () => !!k15Bad(), inv: (v) => { invT = v; } },
      k13: () => ({ K13, K4S, K13L, act: k13Act(), need: EF.met(lvF("met")), hold: k13Hold(), nextPU, t, pus, LT, ban: K6.ban, fxBan: FX.ban, toasts: toasts.length }),
      k13do: {
        kind: k13Kind,
        spawn: spawnPU,
        ys: (y1) => {
          const lo = CEIL + 40,
            hi = GROUND - 40;
          return k13LtYs(y1, lo, hi, (q) => (q > hi - 75 ? hi : q < lo + 75 ? lo : q));
        },
        set: (o) => {
          if (o.magT != null) magT = o.magT;
          if (o.x2T != null) x2T = o.x2T;
          if (o.sledT != null) sledT = o.sledT;
          if (o.shT != null) k5.shT = o.shT;
          if (o.pus) pus = o.pus;
          if (o.ban !== undefined) K6.ban = o.ban;
          if (o.fxBan != null) FX.ban = o.fxBan;
          if (o.toasts) toasts = o.toasts;
          if (o.LT) Object.assign(LT, o.LT);
        },
        lim: () => ({ lo: CEIL + 40, hi: GROUND - 40, thr: LT.thr }),
      },
      // K10: drobné efekty a bonusy ve scénách
      k10: () => ({ hide: k10Hide(), cs: csOn(), shield, perm: shPerm(), shT: k5.shT, magT, x2T, sledT, invT, pops: k10P.map((q) => ({ n: q.n, l: q.l, x: q.x, y: q.y })), K10, spk: SPK.length, rings: FX.rings.length, spkL: SPK.map((p) => ({ x: p.x, y: p.y, s: p.s, ml: p.ml, c: p.c })), lowFx, gad: gadSel.slice(), GB: Object.assign({}, GB) }),
      k5set: (o) => {
        if (o.y != null) y = o.y;
        if (o.vy != null) vy = o.vy;
        if (o.gifts != null) gifts = o.gifts;
        if (o.obs) obs = o.obs;
        if (o.prs) prs = o.prs;
        if (o.rows) rows = o.rows;
        if (o.nextObs != null) nextObs = o.nextObs;
        if (o.nextBall != null) nextBall = o.nextBall;
        if (o.nextPU != null) nextPU = o.nextPU;
        if (o.magT != null) magT = o.magT;
        if (o.x2T != null) x2T = o.x2T;
        if (o.sledT != null) sledT = o.sledT;
        if (o.shield != null) shield = o.shield;
        if (o.goldAt != null) GG.goldAt = o.goldAt;
        if (o.gb) Object.assign(GB, o.gb);
      },
      setT: (v) => {
        t = v;
        LPA.q = -1;
      },
      loopDt: (raw) => loopDt(raw),
      // K19: návod prvního letu (d = hotové kroky, lk = právě ukázaný štítek, lr/sr/pr = obdélník štítku / Santy / dráhy)
      nv: () => ({ wait: nvWait(), dw: NV.dw, ndg: NV.ndg, off: NV.off, d: Object.assign({}, NV.d), hv: NV.hv, lk: NV.lk, lo: NV.lo, la: NV.la, fs: NV.fs, lr: NV.lr, sr: NV.sr, pr: NV.pr, sp: Object.assign({}, NV.sp), mt: NV.mt, ck: NV.ck, act: nvAct(), skip: nvSk.classList.contains("on"), sc: (cv.clientWidth || 960) / 960 }),
      nvdo: { done: nvDone, off: nvOff, fresh: () => { NV.off = 0; NV.d = {}; LS.set("xm-santa-nav", {}); } },
      // K34: open / ask = okno a karta hned, due = má se ptát, q = uložený stav, ctx = údaje ke zprávě, P = prahy
      ohlas: { open: ohOpen, ask: ohAsk, due: ohDue, q: ohQ, ctx: ohCtx, P: OHP, fl: (n) => (S12.fl = n) },
      toast: (txt, z) => {
        toasts.push({ l: 2.4, txt, z });
      },
      bank: (v) => {
        bank = v;
      },
      // K30: peněženka na serveru (stav W, fronta Q) a přímá volání
      pen: () => Object.assign(PEN.st(), { srv: PEN.srv(), live: PEN.live(), open: PEN.open(), bank }),
      nab: nabidkaDne, // K51
      nabdo: NAB,
      pendo: { cenik: penCenik, prahy: medPrahy, apply: PEN.apply, flush: PEN.flush, sync: PEN.sync, reset: PEN.reset },
    };
  lay();
  showMenu();
  requestAnimationFrame(loop);
})();
</script>
</body>
</html>
