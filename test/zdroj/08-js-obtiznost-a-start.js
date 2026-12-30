  // ---------- ÚSEKY A ZÁCHYTNÉ BODY (krok 2 přestavby)
  // 12 úseků = 4 pasáže × 3 po CHT s. secU = počet dokončených úseků (0–12) = číslo nejdál odemčeného.
  // secSel = úsek, ze kterého startuje další let; scN = kolik úseků je hotových v tomto letu (pro skóre);
  // secP0 = body letu ve chvíli vstupu do aktuálního úseku.
  let secU = Math.max(pasU * 3, Math.min(12, +LS.get("xm-santa-sec", 0) || 0)),
    secSel = Math.min(secU, 11),
    scN = 0,
    secFrom = 0,
    secP0 = 0,
    boostK = 1;
  pasSel = Math.floor(secSel / 3);
  // Pevná hodnota každého úseku (roste postupně). Měřeno botem 16. 12. 2026 s dnešními vylepšeními na maximu:
  // tolik bodů v úseku nasbírá jen výjimečný let, takže kdo je dál, je vždycky výš. Body z rozletěného úseku
  // se počítají nejvýš do jeho hodnoty a dokončení úseku skóre doplní přesně na pevnou hranici.
  // Po změně vylepšení (krok 4) a rychlostí (krok 6) přeměřit: tools bot, režim god + stopAtSec.
  const SV = [10000, 11000, 12000, 18000, 20000, 22000, 24000, 26000, 28000, 34000, 38000, 42000],
    SVC = SV.reduce((a, v) => (a.push(a[a.length - 1] + v), a), [0]);
  // Pomocná ruka: [úsek, počet nárazů za sebou v něm]. Po 5 nárazech štít zdarma, dokud hráč úsek nedoletí.
  let hh = LS.get("xm-santa-hh", [0, 0]) || [0, 0],
    hhOn = false;
  const HHN = 5;
  // ---------- REŽIM „DALŠÍ ROK“: jeden let přes všechny 4 pasáže bez zastavení; odemkne se po prvním příchodu domů
  let yr = Math.max(0, Math.min(31, +LS.get("xm-santa-yr", 0) || 0)),
    ybest = +LS.get("xm-santa-ybest", 0) || 0,
    yPick = false,
    yMode = false,
    tScn = false,
    rmT0 = -1,
    rmHit = false,
    tJump = false,
    tYS = false,
    tlog0 = Date.now(),
    ynT = 0,
    yFrom = 1,
    ySkipF = false;
  if (pasU >= 4 && yr < 2) {
    yr = 2;
    LS.set("xm-santa-yr", yr);
  }
  // K21 Rudý měsíc (blok „K21“): on = obrazovky a lety režimu (před startem, let, po letu), fly = právě hraný / poslední let
  // je Rudý měsíc (do návratu do menu), k = kolo (1 = obtížnost roku 1, 2 = roku 2 …), kT = stuha „Kolo N“ za letu,
  // S = uložený nejlepší výsledek týdne a dne (xm-santa-k21), wb0 = rekord týdne před tímto letem.
  const K21 = { on: false, fly: false, k: 1, kT: 0, S: null, wb0: 0, res: null, pos: 0 };
  // >>> K82 – NOVÝ RUDÝ MĚSÍC (26. 12.): kolo = 4 krajiny po RMP.P s, obtížnost roste plynule s časem letu T (s od startu přes všechna
  // kola, ne skokem na hranici kola). Hlavní páka je rychlost: v(T) = YVMAX − (YVMAX − v0)·e^(−T/tv), tedy čím rychleji, tím pomaleji
  // přidává. Rozestupy překážek jsou v sekundách (gT): g1 + (g0 − g1)·e^(−T/tg) = lehký začátek, potom stálé; teprve u stropu rychlosti
  // (od T = tc) rozestupy pomalu houstnou (÷ (1 + dK·(T − tc)), nejvýš ÷ dMx) a přibývá zvláštních překážek (sK, nejvýš × sMx).
  // Rozehřátí: prvních w s jen sloupy od země a od stropu, kratší (len0 → 1 za lenT s), brány vyšší (gh0 px → 0 za ghT s), zvláštní
  // překážky od podílu s0 → 1 za sT s, první koule nejdřív v b0 s. V = verze pravidel (server jinou verzi do Týdne nepočítá).
  // Skóre jen z uletěného času: 500·p + 2·p² (p v s; počítá se celočíselně z tisícin, stejně jako nr_skore_rm na serveru).
  // Laděno botem (README K82). Příběh a roky tohle nečtou: PE() a PE3() vrací mimo Rudý měsíc PEND a CHT.
  // K88 (26. 12. večer, pravidla verze 3): strmější růst – rozehřátí 15 s, rychlost tv 125, houstnutí od 120 s (README K88)
  const RMP = { V: 3, P: 30, v0: 300, tw: 15, tv: 125, g0: 4.2, g1: 2.4, tg: 20, tc: 120, dK: 0.014, dMx: 1.6, w: 55, c0: 0, cMx: 0.5, cT: 150, len0: 0.5, lenT: 70, gh0: 60, ghT: 70, s0: 0, sT0: 35, sT: 160, sK: 0.012, sMx: 1.4, b0: 80, bl0: 3, blT: 160, lt0: 150, ltw0: 0.6, ltwT: 300 };
  // >>> K93 – TAJNÝ ROK 8: odemkne se dohráním roku 7 (yFin) a vybírá se v mapě. Krajiny po R8P.P s pořád dokola, každá ve vzhledu
  // náhodného roku (losuje se na začátku letu), hustota, rychlost i podíl zvláštních překážek rostou s časem letu bez stropu, takže dohrát nejde.
  // Hraje se na vteřiny. Pro server je to obyčejný let v roce 8 (pozice = vteřiny, nejvýš 479), pořadí v žebříčku tedy dělají vteřiny.
  // Gadget a vylepšení platí, Náskok, Štít na start ani Druhá šance ne (a neutratí se).
  const R8 = { fly: false, k: 0, z: [0, 3, 4, 2], res: null, wb: 0 },
    R8P = { P: 30, dn0: 0.6, dn: 0.0085, v0: 0.9, vT: 300, s0: 0.6, sT: 170, gh0: 36, ghT: 90, bl0: 2, blT: 130, len0: 0.85, lenT: 120 };
  const yLp = () => K21.fly || R8.fly, // krajiny po 30 s dokola (Rudý měsíc a rok 8)
    r8T = (tt) => (R8.k * 4 + pas) * R8P.P + Math.max(0, Math.min(R8P.P, tt == null ? t : tt)),
    r8Dn = () => R8P.dn0 + R8P.dn * r8T(),
    r8Wb = () => +LS.get("xm-santa-r8", 0) || 0;
  // <<< K93
  const PE = () => (K21.fly ? RMP.P : R8.fly ? R8P.P : PEND),
    PE3 = () => (yLp() ? PE() / 3 : CHT);
  // čas letu od startu (s) v čase kapitoly tt
  const rmT = (tt) => ((K21.k - 1) * 4 + pas) * RMP.P + Math.max(0, Math.min(RMP.P, tt == null ? t : tt));
  const rmV = (T) => YVMAX - (YVMAX - RMP.v0) * Math.exp(-Math.max(0, T - RMP.tw) / RMP.tv),
    rmCap = (T) => Math.min(RMP.dMx, 1 + RMP.dK * Math.max(0, T - RMP.tc)),
    rmG = (T) => (RMP.g1 + (RMP.g0 - RMP.g1) * Math.exp(-T / RMP.tg)) / rmCap(T),
    rmE = (k, T) => {
      if (T == null) T = rmT();
      if (k === "cc") return RMP.c0 + (RMP.cMx - RMP.c0) * Math.max(0, Math.min(1, (T - RMP.w) / RMP.cT));
      if (k === "bl") return RMP.bl0 + (1 - RMP.bl0) * Math.min(1, T / RMP.blT);
      if (k === "ltW") return RMP.ltw0 * (1 - Math.min(1, T / RMP.ltwT));
      return k === "len" ? RMP.len0 + (1 - RMP.len0) * Math.min(1, T / RMP.lenT) : k === "gh" ? RMP.gh0 * (1 - Math.min(1, T / RMP.ghT)) : Math.min(RMP.sMx, (RMP.s0 + (1 - RMP.s0) * Math.max(0, Math.min(1, (T - RMP.sT0) / (RMP.sT - RMP.sT0)))) * (1 + RMP.sK * Math.max(0, T - RMP.tc)));
    };
  // skóre z pozice p (s od startu): celá čísla z tisícin sekundy, aby hra i server daly přesně totéž
  const rmSc = (p) => {
    const q = Math.round(Math.max(0, p) * 1000);
    return Math.floor((250000 * q + q * q) / 500000);
  };
  // <<< K82
  // obtížnost (laděno botem)
  // Obtížnost po pasážích: [začátek, konec pasáže], mezi tím lineárně podle t/PEND.
  // gT = čas mezi skupinami překážek v sekundách (ne v pixelech), aby rychlost nedělala hru nehratelnou.
  const DF = {
    v: [
      [300, 680],
      [540, 780],
      [620, 830],
      [670, 860],
    ],
    gT: [
      [1.0, 0.48],
      [0.72, 0.52],
      [0.62, 0.46],
      [0.52, 0.39],
    ],
    mL: [
      [150, 245],
      [220, 250],
      [230, 258],
      [235, 265],
    ],
    sp: [
      [0, 0.22],
      [0.2, 0.32],
      [0.26, 0.38],
      [0.3, 0.42],
    ],
    bb: [
      [0, 0.38],
      [0.35, 0.5],
      [0.4, 0.55],
      [0.45, 0.6],
    ],
    gate: [
      [0, 0],
      [0.2, 0.35],
      [0.3, 0.42],
      [0.35, 0.48],
    ],
    gh: [230, 215, 200, 190],
    bl: [1, 0.85, 0.75, 0.65],
    turn: 0.22,
  };
  // Příběh má pomalejší hodnoty; Další rok se od nich odvozuje (K16: yV, ydv), původní rychlé hodnoty DFY zrušeny.
  DF.v[0] = [300, 460];
  DF.v[1] = [440, 560];
  DF.v[2] = [540, 640];
  DF.v[3] = [620, 720];
  // Zasněžený les po úsecích [začátek, konec úseku]:
  // 1 = jen sloupy od země a od stropu s dvojnásobnými rozestupy, 2 = volné trámy a brány, 3 = první koule.
  const F1 = {
    gT: [
      [1.9, 1.6],
      [1.4, 1.2],
      [1.4, 1.25],
    ],
    mL: [
      [150, 175],
      [165, 200],
      [170, 195],
    ],
    gate: [
      [0, 0],
      [0.2, 0.26],
      [0.22, 0.3],
    ],
    sp: [
      [0, 0],
      [0, 0],
      [0, 0],
    ],
    bb: [
      [0, 0],
      [0, 0],
      [0, 0],
    ],
  };
  // Krok 6: stejná tabulka po úsecích pro kapitoly 2–4 (FS[pasáž][klíč][úsek] = [začátek, konec úseku]).
  // První úsek kapitoly = všechno předchozí v běžné hustotě + nová mechanika samostatně (solo) a pomalu,
  // druhý ji rozvine, třetí kombinuje. Laděno botem (úroveň good): podíl doletů viz test/nastroje/README.md.
  // Klíče navíc k F1: spv = rychlost točení (násobek), bl = průměrná doba mezi koulemi/holuby v s,
  // lc = podíl světelných řetězů mezi překážkami, lc2 = podíl „závěsů“ (dva řetězy nad sebou, svítí jeden),
  // lcW = varování řetězu v s, lcL = největší délka řetězu (px), gh = výška mezery pevné brány (px), mg = podíl pohyblivých bran, mgA = rozkmit mezery (px), mgW = rychlost kmitu (rad/s),
  // mgH = výška mezery (px), lw = pauza mezi vlnami blesků v s (0 = žádné), ltN = nejvíc blesků ve vlně (nejmíň o 1 méně,
  // aspoň 2), ltW = varování blesku v s, lt2 = podíl dvojitých blesků.
  const FS = [
    F1,
    {
      // 2. Velkoměsto: 2.1 řetězy samostatně, 2.2 řetězy + holubi + houpání, 2.3 kombinace
      // 17. 12.: hustota roste plynule přes celou hru (rozhodnutí majitele): každá kapitola začíná zhruba tam, kde předchozí skončila
      gT: [[1.12, 1.08], [1.14, 1.1], [1.1, 1.06]],
      mL: [[185, 195], [170, 180], [175, 185]],
      gate: [[0.2, 0.24], [0.2, 0.24], [0.22, 0.28]],
      gh: [[230, 228], [226, 224], [222, 218]],
      sp: [[0, 0], [0, 0], [0, 0]],
      bb: [[0, 0], [0.15, 0.2], [0.15, 0.2]],
      bl: [[11, 10], [9.5, 9], [8.5, 8]],
      lc: [[0.36, 0.38], [0.22, 0.24], [0.22, 0.26]],
      lc2: [[0, 0], [0.3, 0.4], [0.4, 0.5]],
      lcW: [[1.5, 1.45], [1.25, 1.2], [1.15, 1.1]],
      lcL: [[215, 225], [250, 260], [260, 270]],
    },
    {
      // 3. Nad mraky: 3.1 pomalé točení samostatně, 3.2 vlny blesků, 3.3 obojí střídavě (i dvojité blesky)
      gT: [[1.0, 0.96], [0.95, 0.91], [0.9, 0.86]],
      mL: [[195, 205], [195, 205], [200, 215]],
      gate: [[0.2, 0.24], [0.2, 0.24], [0.22, 0.28]],
      gh: [[225, 225], [225, 225], [220, 216]],
      sp: [[0.26, 0.3], [0.12, 0.16], [0.2, 0.26]],
      spv: [[0.42, 0.48], [0.55, 0.65], [0.8, 0.95]],
      bb: [[0.2, 0.22], [0.2, 0.22], [0.24, 0.28]],
      bl: [[12, 11], [8, 7.5], [7, 6.5]],
      lc: [[0.1, 0.1], [0.08, 0.08], [0.1, 0.12]],
      lc2: [[0.3, 0.3], [0.3, 0.3], [0.4, 0.4]],
      lcW: [[1.1, 1.1], [1.1, 1.1], [1.05, 1.05]],
      lcL: [[250, 250], [250, 250], [260, 260]],
      lw: [[0, 0], [6.5, 6], [7, 6]],
      // K13: blesky se stupňují – 3.2 jedna čára, 3.3 často dvě současně a občas tři; aby průchodnost 3.3 zůstala
      // na křivce (bot good ±5 bodů), má vlna ve 3.3 nejvýš 3 blesky (dřív 4) a vícečarové blesky delší varování (LT.wx)
      ltN: [[0, 0], [3, 3], [3, 3]],
      ltW: [[0, 0], [1.3, 1.2], [1.15, 1.05]],
      lt2: [[0, 0], [0, 0], [0.35, 0.4]],
      lt3: [[0, 0], [0, 0], [0.08, 0.12]],
      // K15: počet čar se stupňuje postupem v kapitole (k15LtN); ltM = strop čar v úseku (3.2 dvě, 3.3 tři, od půlky čtyři),
      // ltK = po kolika bleskových událostech přibude stupeň (lt2/lt3 výš platí už jen v Dalším roce)
      ltM: [[0, 0], [2, 2], [3, 4]],
      ltK: [[3, 3], [3, 3], [3, 3]],
      ltF: [[3, 3], [3, 3], [3, 3]],
    },
    {
      // 4. Severní pól: 4.1 pohyblivé brány samostatně, 4.2 mix všeho, 4.3 finále (bouře a Krampus beze změny)
      gT: [[0.88, 0.84], [0.84, 0.8], [0.8, 0.76]],
      mL: [[195, 205], [200, 210], [200, 215]],
      gate: [[0.05, 0.05], [0.06, 0.06], [0.08, 0.08]],
      gh: [[225, 225], [222, 220], [218, 214]],
      sp: [[0.16, 0.2], [0.2, 0.24], [0.24, 0.3]],
      spv: [[0.7, 0.8], [0.85, 0.95], [0.9, 1.05]],
      bb: [[0.22, 0.26], [0.26, 0.3], [0.3, 0.36]],
      bl: [[11, 10.5], [8, 7.5], [7, 6.5]],
      lc: [[0.08, 0.08], [0.1, 0.1], [0.1, 0.12]],
      lc2: [[0.3, 0.3], [0.4, 0.4], [0.4, 0.5]],
      lcW: [[1.05, 1.05], [1.05, 1.05], [1, 1]],
      lcL: [[250, 250], [250, 250], [260, 260]],
      mg: [[0.2, 0.24], [0.18, 0.2], [0.2, 0.22]],
      mgA: [[45, 55], [60, 70], [70, 82]],
      mgW: [[1.5, 1.7], [2.0, 2.3], [2.3, 2.7]],
      mgH: [[240, 235], [228, 222], [218, 210]],
      lw: [[0, 0], [18, 16], [14, 12]],
      ltN: [[0, 0], [3, 3], [4, 4]],
      ltW: [[0, 0], [1.15, 1.1], [1.05, 1.0]],
      // K13: 4.2 často dvě čáry, 4.3 dvě i tři
      lt2: [[0, 0], [0.4, 0.45], [0.35, 0.4]],
      lt3: [[0, 0], [0, 0], [0.1, 0.14]],
      // K15: 4.2 nejvýš tři čáry, 4.3 čtyři; na pólu je blesků méně (delší pauzy mezi vlnami), proto stupeň po dvou
      ltM: [[0, 0], [3, 3], [4, 4]],
      ltK: [[2, 2], [2, 2], [2, 2]],
      ltF: [[2, 2], [2, 2], [2, 2]],
    },
  ];
  // nová mechanika úseku (zi), která se v něm ukazuje poprvé: cedulka + v prvním úseku kapitoly samostatně
  const NEW6 = { 3: "lc", 4: "bob", 6: "spin", 7: "lt", 9: "mg" },
    SOLO6 = { 3: "lc", 6: "spin", 9: "mg" };
  const forest1 = () => (K21.fly ? K21.k < 2 && pas === 0 && t < RMP.w : !yMode && pas === 0 && t < CHT); // K82: rozehřátí Rudého měsíce
  // K57 – LEHČÍ ZAČÁTEK ROKU 1 (jen příběh; roky 2+ a Rudý měsíc berou F1 / FS / DF přímo a tohle se jich netýká).
  // 13 hodnot = začátek úseku 1.1, 1.2 … 4.3 a konec cesty, mezi nimi plynule. gT, bl = násobek rozestupů překážek a koulí,
  // v = násobek rychlosti, gh = o kolik px je vyšší mezera pevné brány,
  // len = násobek největší délky komínů, visících věcí a trámů, gy = o kolik px dál od stropu a země vedou řady dárků, sN = násobek podílu zvláštních překážek a bran.
  const K57E = {
    gT: [1, 1.1, 1.25, 1.3, 1.35, 1.4, 1.4, 1.4, 1.4, 1.4, 1.4, 1.4, 1.35],
    bl: [1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.25, 1.2, 1.2],
    v: [1.18, 1.1, 1.04, 1.01, 0.99, 0.97, 0.97, 0.97, 0.97, 0.97, 0.97, 0.97, 0.97],
    gh: [40, 40, 36, 34, 32, 30, 28, 26, 24, 22, 20, 18, 16],
    len: [0.85, 0.85, 0.85, 0.85, 0.86, 0.87, 0.88, 0.9, 0.9, 0.92, 0.93, 0.94, 0.95],
    gy: [60, 50, 45, 35, 25, 15, 10, 5, 0, 0, 0, 0, 0],
    sN: [0.9, 0.9, 0.85, 0.8, 0.8, 0.8, 0.8, 0.8, 0.85, 0.85, 0.85, 0.85, 0.85],
  };
  // >>> K100 – TĚŽŠÍ KLASIKA S ÚLEVOU (29. 12.): K57E a Y16.vN / dN / sN / eN = plná obtížnost, K57L a Y16.L = lehké hodnoty z K78 / K93.
  // LEH.u (0 až 1) = úleva hráče: od LEH.od nárazů za sebou ve stejném úseku (hh) přidá každý další náraz LEH.plus, dokončený úsek ubere LEH.min.
  // Za letu platí LEH.f (zmrazená na startu), takže se trať uprostřed letu nezmění. Rudý měsíc, rok 8 ani režim měření úlevu nemají.
  const LEH = { od: 5, plus: 0.1, min: 0.2, cap: [1, 1, 1, 1, 0.95, 0.85, 0.7, 0.55], // K101: cap = nejvyšší úleva v roce (konec příběhu zůstává těžký)
    u: Math.max(0, Math.min(1, +LS.get("xm-santa-leh", 0) || 0)), f: 0 };
  const lehMix = (a, b) => a + (b - a) * LEH.f;
  function lehSet(u) {
    LEH.u = Math.max(0, Math.min(1, Math.round(u * 100) / 100));
    LS.set("xm-santa-leh", LEH.u);
  }
  const K57L = {
    gT: [1.4, 1.9, 2.1, 2.2, 2.3, 2.4, 2.5, 2.5, 2.5, 2.4, 2.3, 2.2, 2.1],
    bl: [1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.7, 1.7, 1.7, 1.7, 1.6, 1.6, 1.5],
    v: [1, 0.96, 0.93, 0.9, 0.89, 0.89, 0.9, 0.9, 0.9, 0.9, 0.91, 0.92, 0.92],
    gh: [60, 60, 60, 60, 58, 56, 54, 50, 46, 42, 38, 34, 30],
    len: [0.65, 0.65, 0.65, 0.65, 0.68, 0.7, 0.74, 0.78, 0.8, 0.82, 0.84, 0.86, 0.88],
    gy: [80, 80, 75, 60, 45, 30, 20, 10, 0, 0, 0, 0, 0],
    sN: [0.5, 0.5, 0.45, 0.4, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.75],
  };
  // <<< K100
  const e57 = (k, tt) => {
    const z = Math.max(0, Math.min(11.999, pas * 3 + (tt == null ? t : tt) / CHT)),
      i = Math.floor(z),
      q = (a) => a[i] + (a[i + 1] - a[i]) * (z - i);
    return lehMix(q(K57E[k]), q(K57L[k])); // K100
  };
  const e57v = (k, v) => (k === "gT" || k === "bl" ? v * e57(k) : k === "gh" ? v + e57("gh") : k === "mL" ? v * e57("len") : k === "sp" || k === "bb" || k === "gate" || k === "lc" || k === "mg" ? v * e57("sN") : v);
  const dfv = (k) => {
    if (yMode) return ydv(k);
    return e57v(k, dfv1(k));
  };
  // rok 1 bez zmírnění (tabulky F1 / FS / DF)
  const dfv1 = (k) => {
    const F = FS[pas];
    if (F[k]) {
      const ci = zoneAt(t),
        u = Math.max(0, Math.min(1, (t - ci * CHT) / CHT)),
        a = F[k][ci];
      return a[0] + (a[1] - a[0]) * u;
    }
    if (!DF[k]) return 0;
    const a = DF[k][pas],
      u = Math.max(0, Math.min(1, t / PEND));
    return a[0] + (a[1] - a[0]) * u;
  };
  let lastK = "",
    lastLen = 0;
  let boostTo = 0,
    homeT = 0,
    hidden = false,
    won = false,
    HF = false,
    HS = { y0: 0, sc: 1, flip: false, fly: false, land: false, puff: false, pop: false, flash: 0, boom: false };
  const SKY = [
    [
      [10, 18, 48],
      [36, 59, 107],
    ],
    [
      [20, 16, 51],
      [59, 47, 107],
    ],
    [
      [42, 51, 80],
      [90, 103, 133],
    ],
    [
      [4, 18, 31],
      [15, 59, 74],
    ],
    [
      [9, 8, 26],
      [52, 38, 84],
    ],
    [
      [12, 22, 62],
      [78, 104, 168],
    ],
    [
      [22, 12, 40],
      [96, 46, 74],
    ],
  ];
  const hx = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const baseV = (tt) => {
    if (yMode) return yV(tt);
    const a = DF.v[pas],
      u = Math.max(0, Math.min(1, tt / PEND));
    return (a[0] + (a[1] - a[0]) * u) * e57("v", tt); // K57
  };
  const speed = () => baseV(t) * (sledT > 0 ? 1.6 : 1);
  const mult = () => (x2T > 0 ? 2 : 1) * CM[pas] * featMult();
  // Skóre přes celý příběh: pevná odměna za každou dokončenou pasáž (MSC = součet) + let v té nejvzdálenější.
  // Odměny jsou vyšší, než jde nahrát v pasáži bez jejího dokončení (měřeno botem s plnými vylepšeními),
  // takže kdo je dál, je vždycky výš, a návrat do starší pasáže skóre nezvedne. Rok má skóre zvlášť.
  // (Zrušeno v kroku 2: pevné odměny za pasáže MSC. Nově skóre = součet hodnot dokončených úseků SVC
  // + body z rozletěného úseku, nejvýš do jeho hodnoty. Rok má skóre zvlášť: carry + pts.)
  let carry = 0,
    rawP = -1,
    lastAdd = 0;
  // Skóre C (rozhodnuto 16. 12.): skóre je jen postup. V úseku roste plynule s časem a na jeho konci
  // má každý přesně pevnou hranici SVC, takže žádný skok. Dárky, komíny, řady a těsné průlety dávají
  // jen dárky do pytle (GB), na skóre vliv nemají. Rok má zatím skóre po staru (carry + pts).
  // K16: v roce také jen postup (yScAt), navazuje na konec předchozího roku.
  const score = () =>
    K21.fly
      ? k21Sc(K21.k, pas, t)
      : yMode
      ? won
        ? yBase(yFl + 1)
        : R8.fly
        ? Math.floor(yBase(8) + yRate(8) * Math.min(479, r8T()))
        : yScAt(yFl, pas, t)
      : Math.floor(SVC[scN] + (scN < 12 && !passDone && !won ? SV[scN] * Math.max(0, Math.min(1, (t - (scN % 3) * CHT) / CHT)) : 0));
  // dárky navíc za výkony v letu: x2 (dvojnásobné dárky), row (celá řada), del (komín), near (těsně), smash (saně)
  let GB = { x2: 0, row: 0, del: 0, near: 0, smash: 0, val: 0, let: 0, bag: 0 }; // K90: let = odměna za samotný let
  const GBV = { row: 2, del: 1, near: 1, smash: 1 };
  function gAdd(n, key) {
    n = Math.round(n);
    if (n <= 0) return;
    GB[key] += n;
    k5Add(n, key);
  }
  const gbSum = () => GB.x2 + GB.row + GB.del + GB.near + GB.smash + GB.val + GB.let + GB.bag;
  // vzdálenost, kterou by hráč uletěl od začátku pasáže do času tt (start od záchytného bodu)
  function distAt(tt) {
    let d = 0;
    for (let q = 0; q < tt; q += 0.25) d += baseV(q) * 0.25;
    return d;
  }
  function secUnlock(k) {
    if (k > secU) {
      secU = Math.min(12, k);
      LS.set("xm-santa-sec", secU);
    }
  }
  function selSec(k) {
    secSel = Math.max(0, Math.min(11, secU, k));
    pasSel = Math.floor(secSel / 3);
  }
  function hhSet(a, n) {
    if (n >= LEH.od) lehSet(LEH.u + LEH.plus); // K100: úleva po opakovaných nárazech, dokončený úsek ji zase ubírá
    else if (!n && LEH.u) lehSet(LEH.u - LEH.min);
    hh = [a, n];
    LS.set("xm-santa-hh", hh);
  }
  // hranice úseku za letu: odemkne další, skóre se doplní na pevnou hranici, pár vteřin klidu
  function secCross(k) {
    SFX.play("sec");
    secUnlock(k);
    nvCk(k);
    scN = k;
    secP0 = pts;
    hhSet(k, 0);
    const v = baseV(t);
    nextObs = Math.max(nextObs, dist + v * 2.4);
    nextBall = Math.max(nextBall, t + 4);
    lpSave();
    rmSet();
  }
  function add(n, key, txt, px, py) {
    n = Math.round(n * mult());
    pts += n;
    S[key] += n;
  }
  function reset() {
    rmT0 = -1;
    rmHit = false;
    LPA.q = -1;
    LEH.f = yLp() || MER.on ? 0 : LEH.u * LEH.cap[yMode ? Math.min(7, yP()) : 1]; // K100
    SPK.length = 0;
    k5Reset();
    seed = (Date.now() % 100000) + 7;
    ckS = seed;
    ckH = [];
    t = 0;
    dist = 0;
    secP0 = 0;
    hhOn = false;
    GB = { x2: 0, row: 0, del: 0, near: 0, smash: 0, val: 0, let: 0, bag: 0 };
    pts = 0;
    rawP = -1;
    gifts = 0;
    y = 300;
    vy = 0;
    obs = [];
    prs = [];
    balls = [];
    parts = [];
    pus = [];
    pops = [];
    rows = {};
    rowId = 0;
    nextObs = 700;
    nextBall = 30;
    nextPU = 12;
    hold = false;
    magT = x2T = sledT = invT = 0;
    slReset();
    shield = false;
    S = { dist: 0, gift: 0, row: 0, near: 0, smash: 0, del: 0 };
    // K21: Rudý měsíc = let v režimu roku (bez záchytných bodů), vždy od lesa a od kola 1
    K17.wp = K17.wg = 0;
    K21.fly = K21.on;
    K21.k = 1;
    K21.kT = 0;
    if (K21.fly) {
      K21.wb0 = k21Wb();
      K21.res = null;
    }
    k84Start(); // K84: soupeři v letu (jen Rudý měsíc s tabulkou Týden)
    yMode = K21.fly || (yPick && yr >= 2);
    R8.fly = !K21.fly && yMode && yFin() && yOld === 8;
    R8.k = 0;
    if (R8.fly) {
      R8.wb = r8Wb();
      R8.res = null;
      r8Los();
    }
    carry = 0;
    PR.on = PR.lo = false;
    yVc = 0;
    // K16: rok tohoto letu (po dokončení roku se yr zvýší, skóre a obrazovka po letu počítají s hraným rokem)
    yFl = yP();
    if (yMode && !K21.fly) yStartSet(ySel);
    yFromP = ySel;
    // K27: v roce je ySel půlka kapitoly (start v kapitole ySel >> 1, lichá půlka v polovině kapitoly)
    pas = K21.fly ? 0 : yMode ? ySel >> 1 : pasSel;
    {
      // start od záchytného bodu: úsek s0 vybrané pasáže
      const yt0 = yMode && !K21.fly ? (ySel & 1) * YH : 0,
        s0 = yMode ? zoneAt(yt0) : Math.floor(secSel / 3) === pas ? secSel % 3 : 0;
      t = yMode ? yt0 : s0 * CHT;
      yHc = K21.fly ? 0 : yMode ? ySel : 0;
      dist = distAt(t);
      nextObs = dist + 700;
      nextPU = t + 12;
      nextBall = K21.fly ? RMP.b0 : !yMode && pas === 0 ? Math.max(2 * CHT + 4, t + 6) : t + 6; // K82: první koule Rudého měsíce v RMP.b0 s
      zi = pas * 3 + s0;
      zone = PAS[pas].look[s0];
      scN = zi;
      secFrom = zi;
    }
    rmSet();
    // K40: obrázky pruhu předem, ať při přeletu bodu neproblikne prázdný čtvereček
    if (yLp()) for (let i = 0; i < 4; i++) lisPic(i);
    else for (let i = 0; i < 13; i++) lpImg(i);
    if (K21.fly) N8.rmStart();
    else N8.start(yMode ? yFl : 1, yMode ? ySel * YH : zi * CHT);
    zoneT = 0;
    passDone = false;
    lastK = "";
    lastLen = 0;
    laneY = 300;
    toasts = [];
    drops = [];
    tutA = 0;
    nvReset();
    dx = 0;
    rot = 0;
    N = { row: 0, near: 0, pu: 0, smash: 0, del: 0 };
    paused = false;
    ODP.t = 0;
    boostTo = 0;
    homeT = 0;
    hidden = false;
    won = false;
    sc = [];
    scEdge = dist * 0.35 - 60;
    if (R8.fly) r8Vzhled();
    else rokVzhled(); // K42/K43: vzhled podle roku tohoto letu
    fillSc();
  }
  function start() {
    if (MER.on) merPrep(); // K35: blok a podmínky měření
    tScn = false;
    tJump = false;
    fsShow(false);
    reset();
    st = "play";
    ov.style.display = "none";
    usedRev = 0;
    K15.rv = K15.clr = 0;
    k7Start();
    // věci na jeden let (štít na start, náskok) se spotřebují tímto letem
    k4Start();
    FX.streak = 0;
    FX.rings = [];
    FX.sparks = [];
    if (!yLp() && hh[0] === (yMode ? yHK(yHalfAt(pas, t)) : zi) && hh[1] >= HHN) {
      // pomocná ruka: štít zdarma, vydrží do nárazu
      shield += 1;
      hhOn = true;
      FX.rings.push({ x: PX, y, r: 70, l: 0, c: "#7dd3fc" });
    }
    gadStart();
    featStart();
    k6Start();
    if (MER.on) shield = MER.sh ? 1 : 0; // K35: jen zvolený štít (i s gadgetem, který štít na start zakazuje)
    if (!LS.get("xm-santa-intro", 0) && !boostTo && !K21.fly) storyStart();
    else {
      FX.ban = 2.6;
      FX.banP = pas;
    }
  }
