  // ---------- REŽIM „DALŠÍ ROK“: funkce
  // >>> K16 – STRUKTURA ROKŮ (rozhodnuto 18. 12. 2026; K27 21. 12.: půlky kapitol, stlačené pásmo rychlostí)
  // Rok 1 = příběh: 4 kapitoly × 3 úseky, 12 záchytných bodů. Rok 2 a dál („Další rok“, yMode): obtížnost dělá hlavně
  // délka bez záchytného bodu. K27: body roku se vedou v PŮLKÁCH kapitol (h = 0–7, půlka = YH = 60 s, 8 = domov):
  // bloky yBl(N) = začátky v půlkách: rok 2 [0…7] (každá půlka kapitoly), roky 3 a 4 [0,2,4,6] (každá kapitola),
  // roky 5 a 6 [0,4] (Les+Velkoměsto, Nad mraky+Severní pól), rok 7 a dál [0] (celá cesta; K39). Záchytný bod = začátek bloku,
  // odemkne se doletem na něj (yCkpt; v půlce kapitoly hlídá yHalfStep); let pokračuje bez zastavení až domů.
  // yOld = hraný starší rok (2 ≤ yOld < yr) z přepínače roků v mapě; 0 = aktuální (nejvyšší odemčený) rok.
  let yOld = 0,
    yFl = 2,
    yVc = 0,
    yFromP = 0,
    yHc = 0;
  // K92: 7 LET STAČÍ. Dolet domů v roce YMAX hru uzavře: yr se zvedne na YMAX + 1 (= „dohráno“; skóre postupu a medaile s tím počítají
  // jako dřív). Dohraný hráč (yFin; i ten, kdo už byl v roce 8 a dál) hraje vždy „starší rok“ 2 … YMAX, nebo tajný rok 8 na vteřiny (K93, YTOP)
  // (yOld, všechny záchytné body odemčené) nebo rok 1; výběr z mapy se pamatuje (xm-santa-yfs). Rekordy a skóre zůstávají.
  const YMAX = 7,
    YTOP = 8,
    yFin = () => yr > YMAX,
    yLast = () => yMode && !K21.fly && !yOldOn() && yr === YMAX; // právě letěný rok je poslední a letí se poprvé
  const yOldOn = () => (yOld >= 2 && yOld < yr) || yFin();
  // K21: v Rudém měsíci je „rok“ číslo kola (od K82 jen pro vzhled, míchání a blesky; obtížnost jde podle času letu) a celé kolo je jeden blok bez záchytného bodu
  const yP = () => (K21.fly ? K21.k : yFin() ? (yOld >= 2 && yOld <= YTOP ? yOld : YMAX) : yOldOn() ? yOld : yr);
  const yK = () => Math.max(0, yP() - 2);
  const YH = PEND / 2;
  const yBl = (N) => (K21.fly ? [0] : yBlK(N));
  // půlka, ve které je let (kapitola p, čas v kapitole tt)
  const yHalfAt = (p, tt) => Math.max(0, Math.min(7, 2 * p + (tt >= YH ? 1 : 0)));
  function yBlOf(h, N) {
    const B = yBl(N);
    let i = 0;
    while (i + 1 < B.length && B[i + 1] <= h) i++;
    return i;
  }
  const yBlStart = (h, N) => yBl(N)[yBlOf(h, N)];
  // konec bloku i v půlkách (kde začíná další blok; 8 = domov)
  const yBlEnd = (i, N) => (i + 1 < yBl(N).length ? yBl(N)[i + 1] : 8);
  // klíč pomocné ruky v roce: rok a blok (čísla nad 100, úseky roku 1 mají 0–11); h = půlka
  const yHK = (h) => 100 * yP() + yBlStart(h, yP());
  // Obtížnost roku N (k = N − 2). Rok 2 v kapitole p = 3. úsek kapitoly p v roce 1 roztažený přes celou kapitolu
  // (hustota a nové mechaniky plynule od začátku do konce 3. úseku, žádné tři schody). Roky 3+ (K39): vlastní tabulky
  // Y16.vN / dN / sN / lN / cN, v každém roce roste jen jedna věc (délka bloku, nebo hustota s rychlostí). Kola Rudého měsíce (K21.fly) po staru: každé kolo hustota +4 %
  // (rozestupy překážek a koulí kratší, strop × 1,3); podíl zvláštních překážek (točení, houpání, brány, řetězy,
  // pohyblivé brány) +1,5 bodu za kolo, nejvýš +9. Blesky podle roku řeší blok K13 (yK).
  // K27 rychlost (stlačené pásmo): V = konec pólu v roce 1 (DF.v[3][1]); rok 2 plynule přes kapitoly
  // les 85→90 % V, velkoměsto 90→95 %, nad mraky 95→100 %, pól 100→103 % (konec jedné = začátek další, žádný skok);
  // rok 3 a dál × Y16.vN (K39), kola Rudého měsíce × 1,035^(kolo − 2), absolutní strop 880.
  const Y16 = { vB: [0.85, 0.9, 0.95, 1.0, 1.03], vK: 1.035, VMAX: 880, dK: 0.04, dCap: 1.3, pK: 0.015, pCap: 0.09, carry: 4, r0: 1100, rK: 0.05,
    // K57 (ladí se jen tady, řádek = rok, sloupce = Les, Velkoměsto, Nad mraky, Pól; 1 = konec úseku z roku 1). Laděno na bota pro S VYLEPŠENÍMI:
    // vN = rychlost, dN = hustota po kapitolách, sN = násobek podílu zvláštních překážek, lN = násobek podílu dvojitých
    // a trojitých blesků, cN = klid navíc po hranici kapitoly (s). Rok 7 a dál = řádek 7, hustota × (1 + dK7 × (N − 7)), nejvýš × dMx.
    // K101 (30. 12.): laděno na NÁRAZY ZA MINUTU letu bota x-1.2 s výbavou, každý rok o kus víc (README K101); od roku 4 znatelně roste i rychlost
    vN: { 2: 0.98, 3: 1, 4: 1.03, 5: 1.06, 6: 1.09, 7: 1.14 },
    dN: { 2: [1.03, 0.9, 1.35, 1.08], 3: [1.09, 0.93, 1.2, 1.2], 4: [1.34, 1.16, 1.38, 1.44], 5: [1.2, 1, 1.5, 1.5], 6: [1.36, 1.07, 1.55, 1.53], 7: [1.4, 1.17, 1.55, 1.55] },
    sN: { 2: [0.95, 0.95, 0.88, 0.88], 3: [0.95, 0.95, 0.88, 0.88], 4: [0.95, 0.95, 0.88, 0.88], 5: [1, 1, 0.92, 0.92], 6: [1, 1, 0.92, 0.92], 7: [1, 1, 0.92, 0.92] },
    lN: { 2: [1, 1, 0.5, 0.5], 3: [1, 1, 0.45, 0.42], 4: [0, 0.4, 0.6, 0.5], 5: [1, 1, 0.42, 0.4], 6: [1, 1, 0.48, 0.46], 7: [1, 1, 0.5, 0.48] },
    cN: { 2: 0, 3: 0, 4: 0, 5: 2, 6: 2, 7: 2 },
    dK7: 0.04, dMx: 2.2,
    // K78 – měkčí roky 2+ (jen příběh; řádek = rok, sloupce = kapitoly): bl = násobek rozestupu koulí, gh = o kolik px je vyšší mezera
    // pevné brány, len = násobek největší délky komínů, visících věcí a trámů. Navazuje na konec zmírnění roku 1 (K57E) a rok od roku slábne.
    // Rudý měsíc beze změny (yL() = 0). Rok 8 a dál = řádek 7.
    eN: { 2: { bl: [1.26, 1.26, 1.39, 1.39], gh: [18, 18, 18, 18], len: [0.92, 0.92, 0.92, 0.92] },
      3: { bl: [1.25, 1.26, 1.41, 1.43], gh: [17, 18, 19, 20], len: [0.93, 0.92, 0.92, 0.92] },
      4: { bl: [1.18, 1.19, 1.31, 1.32], gh: [13, 14, 14, 15], len: [0.95, 0.94, 0.94, 0.94] },
      5: { bl: [1.18, 1.19, 1.32, 1.34], gh: [12, 13, 14, 15], len: [0.95, 0.95, 0.94, 0.94] },
      6: { bl: [1.13, 1.14, 1.24, 1.25], gh: [9, 10, 11, 11], len: [0.96, 0.96, 0.95, 0.95] },
      7: { bl: [1.09, 1.1, 1.18, 1.19], gh: [7, 8, 8, 9], len: [0.97, 0.97, 0.96, 0.96] } },
    // K100: lehké hodnoty (K78 / K93), ke kterým se blíží hráč s úlevou
    L: {
      vN: { 2: 0.95, 3: 0.95, 4: 0.96, 5: 0.96, 6: 0.97, 7: 0.98 },
      dN: { 2: [0.8, 0.8, 0.65, 0.6], 3: [0.79, 0.74, 0.57, 0.48], 4: [0.9, 0.85, 0.67, 0.59], 5: [0.9, 0.86, 0.6, 0.5], 6: [0.95, 0.9, 0.66, 0.57], 7: [0.99, 0.94, 0.69, 0.6] },
      sN: { 2: [0.75, 0.75, 0.7, 0.7], 3: [0.74, 0.73, 0.65, 0.62], 4: [0.77, 0.76, 0.69, 0.67], 5: [0.76, 0.74, 0.62, 0.6], 6: [0.79, 0.77, 0.69, 0.66], 7: [0.8, 0.78, 0.7, 0.67] },
      eN: { 2: { bl: [1.4, 1.4, 1.6, 1.6], gh: [28, 28, 28, 28], len: [0.88, 0.88, 0.88, 0.88] },
      3: { bl: [1.41, 1.44, 1.68, 1.72], gh: [29, 30, 31, 33], len: [0.88, 0.87, 0.87, 0.86] },
      4: { bl: [1.36, 1.39, 1.61, 1.65], gh: [26, 27, 29, 30], len: [0.89, 0.88, 0.88, 0.87] },
      5: { bl: [1.39, 1.42, 1.71, 1.75], gh: [27, 29, 32, 34], len: [0.88, 0.88, 0.86, 0.86] },
      6: { bl: [1.33, 1.36, 1.62, 1.66], gh: [24, 26, 29, 30], len: [0.89, 0.89, 0.88, 0.87] },
      7: { bl: [1.31, 1.34, 1.59, 1.63], gh: [23, 25, 28, 29], len: [0.89, 0.89, 0.88, 0.87] } } } };
  const YVMAX = Y16.VMAX;
  const yVK = (N) => (K21.fly || N < 2 ? Math.pow(Y16.vK, Math.max(0, N - 2)) : lehMix(Y16.vN[Math.min(7, N)], Y16.L.vN[Math.min(7, N)])),
    ySpK = () => yVK(yP()),
    // K39: roky 3+ mají vlastní tabulky (yL = klíč řádku, 0 = rok 2 a kola Rudého měsíce); Rudý měsíc dál +4 % za kolo
    yL = () => (K21.fly || yP() < 2 ? 0 : Math.min(7, yP())),
    yL7 = () => Math.min(Y16.dMx, 1 + Y16.dK7 * Math.max(0, yP() - 7)),
    yDnK = () => (K21.fly ? rmCap(rmT()) : R8.fly ? r8Dn() : yL() ? lehMix(Y16.dN[yL()][pas], Y16.L.dN[yL()][pas]) * yL7() : Math.min(Y16.dCap, 1 + Y16.dK * yK())), // K82: Rudý měsíc houstne až u stropu rychlosti
    ySpc = (v) => (R8.fly ? v * (R8P.s0 + r8T() / R8P.sT) : yL() ? v * lehMix(Y16.sN[yL()][pas], Y16.L.sN[yL()][pas]) : v + Math.min(Y16.pCap, Y16.pK * yK())),
    yLtK = () => (yL() ? Y16.lN[yL()][pas] : k43On() ? Y16.lN[4][pas] : 1), // K60: blesky od kola 4 jako v roce 4
    yCalm = () => (R8.fly ? 0 : yL() ? Y16.cN[yL()] : 0),
    // K21: kolo 1 Rudého měsíce = rok 1 v čase kapitoly (tt), od kola 2 jako rok N
    // K82: Rudý měsíc = 3. úsek kapitoly roztažený přes RMP.P s (ve všech kolech)
    yTe = (tt) => (yLp() ? 2 * CHT + (Math.max(0, Math.min(PE(), tt)) / PE()) * CHT : 2 * CHT + Math.max(0, Math.min(PEND, tt)) / 3);
  // hodnota roku 1 v kapitole p v čase tt (stejně jako dfv mimo rok)
  function y1v(k, p, tt) {
    const F = FS[p];
    if (F[k]) {
      const ci = zoneAt(tt),
        u = Math.max(0, Math.min(1, (tt - ci * CHT) / CHT)),
        a = F[k][ci];
      return a[0] + (a[1] - a[0]) * u;
    }
    if (!Array.isArray(DF[k])) return 0;
    const a = DF[k][p],
      u = Math.max(0, Math.min(1, tt / PEND));
    return a[0] + (a[1] - a[0]) * u;
  }
  // rychlost roku N v kapitole p v čase tt (bez srovnání přes hranici)
  function yVAt(N, p, tt) {
    const u = Math.max(0, Math.min(1, tt / PEND)),
      B = Y16.vB,
      f = B[p] + (B[p + 1] - B[p]) * u;
    return Math.min(Y16.VMAX, DF.v[3][1] * f * yVK(N));
  }
  function yV(tt) {
    if (K21.fly) return rmV(rmT(tt)); // K82: rychlost Rudého měsíce jen podle času letu
    if (R8.fly) return Math.min(Y16.VMAX, DF.v[3][1] * (R8P.v0 + 0.1 * Math.min(1.5, r8T(tt) / R8P.vT))); // K93: jen podle času letu
    let v = yVAt(yP(), pas, tt);
    // let přes hranici kapitol: rychlost se srovná plynule během prvních Y16.carry s (žádné cuknutí)
    if (yVc && tt < Y16.carry) v = yVc + ((v - yVc) * Math.max(0, tt)) / Y16.carry;
    return v;
  }
  // K43 – ROK 4 „BOUŘE“: vlny blesků ve všech kapitolách. [začátek, konec kapitoly]; význam jako v tabulce FS
  // (lw pauza mezi vlnami v s, ltN nejvíc blesků ve vlně, ltW varování v s, lt2/lt3 podíl dvojitých/trojitých × Y16.lN).
  // Les: jen jednoduché, dlouhé varování; Velkoměsto: občas dvojitý; Nad mraky beze změny (nejsilnější); pól řidší než nad mraky
  // (pauzy z tabulky FS), delší varování a méně dvojitých.
  const K43LT = [
    { lw: [42, 42], ltN: [2, 2], ltW: [1.35, 1.25] },
    { lw: [32, 32], ltN: [3, 3], ltW: [1.35, 1.25], lt2: [0.3, 0.4] },
    null,
    { ltW: [1.15, 1.1], lt2: [0.3, 0.35], lt3: [0, 0] },
  ];
  const k43On = () => yMode && (K21.fly ? K21.k >= 4 : yP() === 4); // K60: v Rudém měsíci od kola 4
  function ydv(k) {
    const q4 = k43On() && K43LT[pas] && K43LT[pas][k];
    if (q4) return q4[0] + (q4[1] - q4[0]) * Math.max(0, Math.min(1, t / PE()));
    let v = y1v(k, R3M.fz >= 0 && R3M.K[k] ? R3M.fz : pas, yTe(t)); // K42: cizí překážka má hodnoty své kapitoly
    if (K21.fly) {
      // K82: druhy překážek podle kapitoly (tabulky roku 1), míra podle času letu
      if (k === "gT") return rmG(rmT());
      if (k === "lw") return rmT() < RMP.lt0 ? 0 : v;
      if (k === "bl") return v * rmE("bl");
      if (k === "ltW") return v + rmE("ltW");
      if ((k === "sp" || k === "bb" || k === "gate" || k === "lc" || k === "mg") && v > 0) return Math.min(0.65, v * rmE("sN"));
      return k === "mL" ? v * rmE("len") : k === "gh" ? v + rmE("gh") : v;
    }
    if (k === "gT") v /= yDnK();
    else if ((k === "sp" || k === "bb" || k === "gate" || k === "lc" || k === "mg") && v > 0) v = Math.min(0.65, ySpc(v));
    else if (R8.fly && (k === "bl" || k === "gh" || k === "mL")) { const T = r8T(), q = (a, b, D) => a + (b - a) * Math.min(1, T / D); v = k === "bl" ? v * q(R8P.bl0, 0.7, R8P.blT) : k === "gh" ? v + q(R8P.gh0, 0, R8P.ghT) : v * q(R8P.len0, 1, R8P.lenT); }
    else if (yL() && (k === "bl" || k === "gh" || k === "mL")) { const w = k === "mL" ? "len" : k, e = lehMix(Y16.eN[yL()][w][pas], Y16.L.eN[yL()][w][pas]); v = k === "gh" ? v + e : v * e; } // K78
    return v;
  }
  // Skóre roku (skóre C): jen postup, plynule. Rok N začíná přesně na konci roku N − 1 (rok 2 na součtu SV = dohraný
  // rok 1) a za sekundu letu dává yRate(N) bodů (rok 2 1 100/s, každý další rok o 5 % víc). Dokončený rok = yBase(N + 1).
  const yRate = (N) => Y16.r0 * (1 + Y16.rK * Math.max(0, N - 2));
  function yBase(N) {
    let b = SVC[12];
    for (let j = 2; j < N; j++) b += 4 * PEND * yRate(j);
    return b;
  }
  const yScAt = (N, p, tt) => Math.floor(yBase(N) + yRate(N) * (p * PEND + Math.max(0, Math.min(PEND, tt))));
  // >>> K41 – POSTUP → ROK, PASÁŽ, PROCENTO. Jediné místo, kde se skóre postupu (skóre C) převádí na to, co vidí hráč.
  // postupAt(N, s) = místo s sekund od začátku roku N; postupSc(skóre) = totéž ze skóre (celé číslo ze serveru i ze hry).
  // Vrací { N, i, nm, u, pc, home }: i = čtvereček pasáže (0–11, 12 = doma, obrázek lpSvg), nm = jméno pasáže, u = podíl
  // této pasáže (stejně jako panel za letu a po letu), pc = celá procenta. Nezávisí na právě hraném letu ani
  // na Rudém měsíci. Bez skóre vrací null (kdo volá, ukáže číslo jako dřív).
  const yBlK = (N) => (N <= 2 ? [0, 1, 2, 3, 4, 5, 6, 7] : N <= 7 ? [0, 2, 4, 6] : [0]); // K101: roky 3 až 7 mají záchytný bod po každé kapitole (2 min); server nr_body (nr13)
  function postupAt(N, s) {
    if (N === 8) {
      const c = Math.floor(Math.max(0, s) / 30) % 4;
      s = Math.floor(Math.max(0, s));
      return { N, i: LPH[2 * c], nm: PAS[c].n, u: Math.min(1, s / 120), pc: Math.min(100, Math.floor(s / 1.2)), home: false, k: 1, n: 1, s8: s };
    }
    if (s >= 4 * PEND) return { N, i: 12, nm: TXT7.home, u: 1, pc: 100, home: true, k: N <= 1 ? 12 : 8, n: N <= 1 ? 12 : 8 };
    s = Math.max(0, s);
    let i, nm, a, b;
    if (N <= 1) {
      i = Math.floor(s / CHT);
      nm = ZN[i];
      a = i * CHT;
      b = a + CHT;
    } else {
      const h = Math.floor(s / YH);
      i = LPH[h];
      nm = TXTU.yHalf[h];
      a = h * YH;
      b = a + YH;
    }
    const u = (s - a) / (b - a);
    return { N, i, nm, u, pc: Math.floor(u * 100), home: false, k: Math.round(a / (b - a)) + 1, n: N <= 1 ? 12 : 8 };
  }
  // K62: poloha pasáže v roce „3/8“ (rok 1 má 12 pasáží, další roky 8); všude u názvu pasáže
  const posT = (o) => (o.s8 != null ? "na vteřiny" : o.k + "/" + o.n);
  const posR = (o) => (o.s8 != null ? "" : " · " + posT(o)); // K101: v roce 8 jen „Rok 8“, vteřiny jsou vpravo
  const posP = (o) => (o.s8 != null ? o.s8 + "\u00a0s" : o.pc + "\u00a0%"); // K93: v roce 8 vteřiny místo procent
  function postupSc(sc) {
    sc = Math.floor(+sc);
    if (!(sc > 0) || sc > 1e9) return null;
    // + 0,5: skóre je zaokrouhlené dolů, hranice pasáží jsou celá čísla (přesně na hranici = začátek další pasáže)
    if (sc < SVC[12]) {
      const k = SVC.findIndex((q) => q > sc) - 1;
      return postupAt(1, (k + (sc - SVC[k]) / SV[k]) * CHT + 1e-6);
    }
    let N = 1;
    while (sc > Math.round(yBase(N + 1))) N++;
    return postupAt(N, sc >= Math.round(yBase(N + 1)) ? 4 * PEND : (sc + 0.5 - yBase(N)) / yRate(N));
  }
  // vlastní hráč: nejlepší skóre postupu, nejmíň odemčený záchytný bod
  function postupMy() {
    return Math.max(best, ybest, pasU < 4 ? SVC[Math.max(0, Math.min(11, secU))] : Math.round(yBase(Math.max(2, yr)) + yRate(Math.max(2, yr)) * ycU * YH));
  }
  // řádek „obrázek pasáže v rámečku barvy roku · Rok N · název · NN %“; o = výsledek postupSc, c = další třída (rozměry podle místa)
  const pzB = (N) => "rk" + Math.max(1, Math.min(6, N)); // třída s barvou roku (--rc lem a rámeček, --rt písmo)
  function pzH(o, c) {
    return '<span class="pz ' + pzB(o.N) + (c ? " " + c : "") + '" title="Rok ' + o.N + posR(o) + " · " + o.nm + " · " + posP(o) + '"><svg viewBox="0 0 64 60">' + lpSvg(o.i) + '</svg><i class="pzr">Rok ' + o.N + posR(o) + '</i><span class="pzn">' + o.nm + '</span><span class="pzp">' + posP(o) + "</span></span>";
  }
  // <<< K41
  // Záchytné body roku: ycU = nejdál odemčený začátek bloku v aktuálním roce (půlka 0–7), ySel = odkud startuje další
  // let roku (půlka). Ve starším roce (yOld) je odemčené všechno.
  let ycU = 0,
    ySel = 0;
  {
    let a = LS.get("xm-santa-yck", [0, 0]) || [0, 0];
    // K27 převod uložených dat (jednou, značka xm-santa-y27): struktura roků se posunula (dnešní rok 2 = dřívější
    // rok 2 po půlkách je nový), takže kdo byl v roce N ≥ 2, je teď v roce N + 1. Záchytný bod (dřív začátek kapitoly)
    // zůstane na stejném místě cesty (kapitola c → půlka 2c), rekord roku ybest se přepočte na stejné místo
    // v novém roce (stejný postup v sekundách roku, skóre nového roku).
    if (!LS.get("xm-santa-y27", 0)) {
      if (yr >= 2) {
        const oN = yr,
          oB = oN <= 2 ? [0, 1, 2, 3] : oN === 3 ? [0, 2] : [0];
        let c = a[0] === oN ? Math.max(0, Math.min(3, +a[1] || 0)) : 0;
        while (oB.indexOf(c) < 0) c--;
        // postup v roce (s): podle rekordu (skóre C od K16), nejmíň odemčený bod; před K16 jen podle bodu
        let prog = c * PEND;
        if (LS.get("xm-santa-y16", 0)) prog = Math.max(prog, Math.min(4 * PEND - 1, (ybest - yBase(oN)) / yRate(oN)));
        yr = Math.min(31, oN + 1);
        a = [yr, 2 * c];
        ybest = Math.floor(yBase(yr) + yRate(yr) * Math.max(0, prog));
        LS.set("xm-santa-yr", yr);
        LS.set("xm-santa-yck", a);
        LS.set("xm-santa-ybest", ybest);
      }
      LS.set("xm-santa-y16", 1);
      LS.set("xm-santa-y27", 1);
    }
    if (a[0] === yr && yr >= 2) ycU = ySel = yBlStart(Math.max(0, Math.min(7, +a[1] || 0)), yr);
  }
  // výchozí je vždy nejvyšší odemčený rok
  if (yr >= 2) yPick = true;
  // K92: dohraný hráč začíná v roce, který si naposledy vybral (výchozí je poslední rok)
  function yFinLoad() {
    if (!yFin()) return;
    const s = Math.max(1, Math.min(YTOP, +LS.get("xm-santa-yfs", YMAX) || YMAX));
    yPick = s >= 2;
    yOld = s >= 2 ? s : 0;
  }
  yFinLoad();
  function yStartMax() {
    return yOldOn() ? yBl(yP())[yBl(yP()).length - 1] : ycU;
  }
  function yStartGet() {
    return ySel;
  }
  function yStartSet(h) {
    ySel = yBlStart(Math.max(0, Math.min(yStartMax(), h | 0)), yP());
    return ySel;
  }
  // výběr roku z mapy: N = 1 příběh, 2 … yr Další rok (starší rok má odemčené všechny body)
  function yPickYear(N) {
    if (N < 2 || yr < 2) {
      yPick = false;
      yOld = 0;
      return;
    }
    yPick = true;
    yOld = N < yr || yFin() ? Math.min(YTOP, N) : 0;
  }
  // K92: dohraný hráč si v mapě vybral rok N (1 … YMAX): poletí se od začátku a tlačítko Hrát ho ukáže
  function yFinPick(N) {
    if (!yFin()) return;
    N = Math.max(1, Math.min(YTOP, N | 0));
    yPickYear(N);
    if (N >= 2) ySel = 0;
    LS.set("xm-santa-yfs", N);
  }
  // za letu na začátku půlky h (2p = začátek kapitoly p, 2p + 1 = její polovina): je-li to začátek bloku, odemkne se
  // záchytný bod
  function yCkpt(h) {
    yHc = h;
    if (yLp()) return;
    const B = yBl(yP());
    if (B.indexOf(h) < 0) return;
    if (!yOldOn() && h > ycU) {
      ycU = Math.min(7, h);
      LS.set("xm-santa-yck", [yr, ycU]);
    }
    hhSet(yHK(h), 0);
    SFX.play("sec");
    lpSave();
    // K32: na hranici kapitol drží klid přechod (prHold, prCross), tady jen v půlce kapitoly
    if (PR.on) return;
    nextObs = Math.max(nextObs, dist + baseV(t) * 2.4);
    nextBall = Math.max(nextBall, t + 4);
  }
  // za letu: přelet poloviny kapitoly (K27, záchytný bod v půlce)
  function yHalfStep() {
    if (!yMode || yLp() || t < YH) return;
    const h = yHalfAt(pas, t);
    if (h !== yHc) yCkpt(h);
  }
  function yCkReset() {
    ycU = ySel = 0;
    LS.set("xm-santa-yck", [yr, 0]);
  }
  // po letu: kdo spadl v nejdál odemčeném bloku, letí znovu odtud; ze staršího bodu znovu odtamtud, kde startoval
  function ySelBack() {
    const mx = yStartMax();
    ySel = yBlStart(yHalfAt(pas, t), yP()) >= mx ? mx : yFromP;
  }
  // texty pro mapu, menu a banner: blok i roku N („Velkoměsto · 2. půlka“, „Nad mraky“, „Les + Velkoměsto“, „Celá cesta“)
  const yBlName = (i, N) => {
    const a = yBl(N)[i],
      b = yBlEnd(i, N);
    if (b - a >= 8) return TXTU.yAll;
    if (b - a === 1) return TXTU.yHalf[a];
    return b - a === 2 ? PAS[a >> 1].n : PAS[a >> 1].n + " + " + PAS[(b >> 1) - 1].n;
  };
  // přechod do další pasáže bez zastavení
  function yNextPas() {
    msCheck();
    yVc = yLp() ? 0 : baseV(t);
    pas++;
    {
      const pe = PE();
      t -= pe;
      nextBall -= pe;
      nextPU -= pe;
    }
    zi = pas * 3;
    zone = PAS[pas].look[0];
    zoneT = 3;
    lastK = "";
    lastLen = 0;
    FX.ban = 2.6;
    FX.banP = pas;
    yCkpt(2 * pas);
    prCross();
    gadChap();
    k6Sec();
  }
  // >>> K93 rok 8: vylosuje vzhledy čtyř krajin (sousední se liší), nastaví je, uzavře kolo a výsledek letu
  function r8Los() {
    const Q = [0, 2, 3, 4, 5, 6, 7]; // 0 = noc (rok 1)
    for (let i = 0; i < 4; i++) {
      let n;
      do n = Q[Math.floor(Math.random() * Q.length)];
      while ((i && R8.z.slice(0, i).includes(n)));
      R8.z[i] = n;
    }
  }
  function r8Vzhled() {
    rokBase();
    rokPal(R8.z[0]);
    for (let p = 1; p < 4; p++) rokZ(R8.z[p], 3 * p, 3 * p + 3);
  }
  // za letu: kreslí se vzhledem krajiny, ve které let je (v přechodu drží starou, míchá rokFr)
  const r8Step = () => !PR.on && R3.yr !== R3.z[zi] && rokGl(R3.z[zi]);
  function r8Round() {
    msCheck();
    R8.k++;
    pas = 0;
    t -= R8P.P;
    nextBall -= R8P.P;
    nextPU -= R8P.P;
    zi = 0;
    zone = PAS[0].look[0];
    zoneT = 3;
    lastK = "";
    lastLen = 0;
    FX.ban = 2.6;
    FX.banP = 0;
    prCross();
    gadChap();
    k6Sec();
  }
  function r8Fin() {
    const s = Math.floor(r8T() + 1e-6);
    R8.res = { s, wb: Math.max(R8.wb, s), nw: s > R8.wb, pas, k: R8.k };
    if (s > R8.wb) LS.set("xm-santa-r8", s);
  }
  // <<< K93
  // <<< K16
