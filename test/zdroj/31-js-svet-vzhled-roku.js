  // ===== SVĚT: vzhled 12 kapitol (zi = pas*3 + kapitola) =====
  // sky = [horní, dolní] barva, fx cíle (star, aur, fog, cl, city, ice, storm), gr = typ země, sc = kulisy.
  const WL = [
    {
      sky: [
        [10, 18, 48],
        [36, 59, 107],
      ],
      star: 1,
      gr: "snow",
      sc: "forest",
    },
    {
      sky: [
        [20, 16, 51],
        [59, 47, 107],
      ],
      star: 1,
      gr: "snow",
      sc: "village",
    },
    {
      sky: [
        [42, 51, 80],
        [90, 103, 133],
      ],
      star: 0,
      fog: 1,
      gr: "snow",
      sc: "blizzard",
    },
    {
      sky: [
        [16, 14, 42],
        [78, 56, 100],
      ],
      star: 0.7,
      city: 0.45,
      gr: "street",
      sc: "suburb",
    },
    {
      sky: [
        [9, 8, 28],
        [62, 42, 96],
      ],
      star: 0.45,
      city: 1,
      gr: "street",
      sc: "center",
    },
    {
      sky: [
        [5, 5, 18],
        [44, 26, 86],
      ],
      star: 0.3,
      city: 1,
      gr: "street",
      sc: "tower",
    },
    {
      sky: [
        [34, 52, 120],
        [214, 160, 170],
      ],
      star: 0.25,
      cl: 1,
      gr: "cloud",
      sc: "clouds",
      sun: 1,
    },
    {
      sky: [
        [14, 16, 32],
        [58, 64, 92],
      ],
      star: 0,
      cl: 1,
      storm: 1,
      gr: "cloud",
      sc: "storm",
    },
    {
      sky: [
        [3, 6, 28],
        [24, 44, 112],
      ],
      star: 1.4,
      cl: 1,
      gr: "cloud",
      sc: "starry",
      big: 1,
    },
    {
      sky: [
        [8, 26, 48],
        [52, 104, 136],
      ],
      star: 0.8,
      ice: 1,
      gr: "ice",
      sc: "floes",
    },
    {
      sky: [
        [4, 18, 31],
        [15, 59, 74],
      ],
      star: 1,
      aur: 1,
      ice: 1,
      gr: "ice",
      sc: "aurora",
    },
    {
      sky: [
        [22, 12, 40],
        [96, 46, 74],
      ],
      star: 1,
      aur: 0.6,
      gr: "snow",
      sc: "workshop",
    },
  ];
  const wl = () => WL[zi] || WL[0];
  // ---- předkreslené sprity (statické kulisy se kreslí jednou, pak jen drawImage) ----
  const SPR = new Map();
  let sprK = 0;
  function spr(key, x, y, w, h, ax, ay, fn) {
    // měřítko podle aktuální transformace (kamera světa oddaluje), ne jen podle K
    const S = Math.round(g.getTransform().a * 1000) / 1000;
    if (sprK !== S) {
      SPR.clear();
      sprK = S;
    }
    if (R3.sc && R3.yr) key += "@" + R3.yr; // K60: kulisy dvou vzhledů vedle sebe
    let c = SPR.get(key);
    if (!c) {
      if (SPR.size > 500) SPR.clear();
      c = document.createElement("canvas");
      c.width = Math.max(1, Math.ceil(w * S));
      c.height = Math.max(1, Math.ceil(h * S));
      const x2 = c.getContext("2d");
      x2.setTransform(S, 0, 0, S, 0, 0);
      x2.translate(ax, ay);
      if (R3.sc) r3Ctx(x2);
      const g0 = g;
      g = x2;
      try {
        fn();
      } finally {
        g = g0;
      }
      SPR.set(key, c);
    }
    // bez přeškálování: kreslí se 1:1 v pixelech zařízení (rychlé i na slabých PC)
    const m = g.getTransform();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(c, Math.round(m.a * (x - ax) + m.e), Math.round(m.d * (y - ay) + m.f));
    g.setTransform(m);
  }
  const q4 = (v) => Math.round(v / 4) * 4;
  // =====================================================================================================
  // ---------- ARKÁDA: POZADÍ A KULISY (samostatný blok)
  // Styl: plné barvy, čisté tvary, hloubka z vrstev. Vše, co je pozadí, je schválně tlumené a tmavší než
  // herní vrstva (žádný bílý sníh ani syté barvy ve výšce letu), aby nešlo splést kulisu s překážkou.
  // Vrstvy (hory, kopce, panorama města, oblaka, kry) jsou předkreslené pruhy široké jednu periodu + obrazovku
  // (bgStrip), kreslí se jedním drawImage. Každý z 12 úseků má vlastní sadu (BGT), při změně úseku se sady
  // 2,5 s prolínají. Při „méně efektů“: jednobarevná obloha, jen vrstvy označené lo, bez hvězd a drobností.
  const BGC = new Map(),
    BG = { z: -1, p: -1, t0: 0, fr: 0, zc: [] };
  const bgRnd = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const bgRgb = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));
  const BGT = [
    {
      k: "hills", // les
      sky: ["#050D2E", "#12276A"],
      m: ["#1A3488", "#142A70", "#5673CC", "#4460B8"],
      h: ["#1F3F9E", "#2A4EB4", "#5F7FD8"],
      ft: ["#15357F", "#102A68", "#4668C4"],
      tp: ["#0E4A63", "#093449", "#93ABEA", "#7590DC", "#3E2619", "#5A3A28"],
    },
    {
      k: "hills", // vesnice
      sky: ["#0A0A30", "#262A80"],
      m: ["#22247C", "#191B64", "#5C60C4", "#4A4EAE"],
      h: ["#2A2E94", "#383FAE", "#666ED6"],
      ft: ["#1C1E70", "#15175A", "#5056BC"],
      tp: ["#124460", "#0B3048", "#9AA4EA", "#7A84D8", "#3E2619", "#5A3A28"],
      vil: 1,
    },
    {
      k: "hills", // vánice
      sky: ["#141B3A", "#34447A"],
      m: ["#27335F", "#212C54", "#3C4B7E", "#354374"],
      h: ["#2C3A6C", "#394A80", "#6072A8"],
      ft: ["#243060", "#1D2852", "#4C5E96"],
      tp: ["#1D4258", "#153344", "#8E9FC8", "#7484B0", "#3A2A22", "#4E3A30"],
    },
    { k: "city", sky: ["#080A2E", "#202A7C"], cs: [0.62, 0.5] }, // předměstí
    { k: "city", sky: ["#060828", "#1C2474"], cs: [0.9, 0.85] }, // centrum
    { k: "city", sky: ["#04061E", "#181E66"], cs: [1.15, 1.1] }, // mrakodrapy
    { k: "cloud", sky: ["#0A1040", "#4A4FA6"], c: ["#2A2C8A", "#4448B0", "#7C82DC"], pf: ["#8C92E6", "#6E74D0"], gc: ["#FFFFFF", "#D5E2FF"] }, // oblaka
    { k: "cloud", sky: ["#090C1C", "#272F56"], c: ["#1C2342", "#2C365E", "#4A5788"], pf: ["#55618F", "#444F7A"], gc: ["#A4AED2", "#8490BC"] }, // bouře
    { k: "cloud", sky: ["#03051C", "#14297A"], c: ["#14277A", "#2646AC", "#5E7EDC"], pf: ["#7C9AE8", "#5F7DD0"], gc: ["#FFFFFF", "#D5E2FF"] }, // hvězdná noc
    { k: "ice", sky: ["#04122A", "#134A74"] }, // ledové kry
    { k: "ice", sky: ["#030E20", "#0E3C5E"] }, // polární záře
    {
      k: "hills", // Santova dílna
      sky: ["#140A30", "#47227C"],
      m: ["#2C1A78", "#221362", "#6E56C8", "#5A44B2"],
      h: ["#3A2290", "#4C2EA6", "#7C5ED0"],
      ft: ["#2A1870", "#20125C", "#6048B8"],
      tp: ["#16405E", "#0E2E48", "#AA9EEA", "#8C7ED8", "#3E2619", "#5A3A28"],
      vil: 2,
    },
  ];
  BGT.forEach((t, i) => WL[i] && (WL[i].sky = t.sky.map(bgRgb)));
  const BGCITY = { f: "#16246E", fw: "#34489E", br: "#24389A", b: "#0B1650", s: "#070E3A", sn: "#6E86D8", w0: "#182A78" },
    BGNEAR = { b: "#080F3C", s: "#050A2A", sn: "#5C74C8", w0: "#121E5C", l1: "#C9952A", l2: "#A8702C", lit: 3 },
    BGICE = { m: ["#164A7C", "#103A66", "#4C92C4", "#3A7CB0"], b: ["#2470A8", "#185688", "#5CA8D8"], sea: "#0C3458", fl: "#3C86BA", sh: "#5FA8D4" };
  // >>> K42 ROK 3 „SVÍTÁNÍ“ – VZHLED: vymění barvy nebe, vrstev a země, měsíc -> slunce. Barvy se mění jen při předkreslení,
  // za snímek nic navíc. ROKPAL[rok] = sada barev roku (další rok = další řádek), rokPal(rok) sadu přepne a zahodí
  // předkreslené pruhy a kulisy (0 = noc), rokVzhled() vybere sadu podle letu; volá se jen v reset() a v menu, nikdy za letu.
  // GR0 = barvy země v noci: led, sníh [vršek, stín, proužky], ulice [stín chodníku, obrubník, silnice, stín ostrůvků], stín postavy.
  const GR0 = { ice: ["#D4F5FF", "#8AD4F4", "#FFFFFF"], snow: ["#FFFFFF", "#D5E2FF", "#FFFFFF"], str: ["#D5E2FF", "#3D4F9E", "#0B1650", "#A9BEF0"], sm: ["#5676CC", "#6E8CDB"] };
  // K60: z = vzhled každého z 12 úseků (v přechodu mezi koly Rudého měsíce má pól jiný než les), yr / on / R4 = vzhled, pod kterým se
  // právě kreslí (rokAs ho přepne jen na chvíli), a / b / c / G = podíl vzhledu roku 3 / 4 / 5 a barvy země v tomto snímku (rokFr)
  const R3 = { on: false, yr: 0, N: null, mc: {}, G: GR0, z: Array(12).fill(0), a: 0, b: 0, c: 0 };
  const R3P = (() => {
    const hl = (sky, m, h, ft, tp) => ({ sky, m, h, ft, tp: tp.concat(["#3A1C3E", "#54305A"]) }),
      tA = ["#4A2468", "#381A54", "#B878A8", "#985E94"];
    return [
      hl(["#3C2A78", "#EC8562"], ["#74387E", "#602C6E", "#C4709A", "#A85C8C"], ["#643078", "#552868", "#8A4C8C"], ["#4C2264", "#3C1A52", "#8C4C88"], tA),
      hl(["#44297A", "#F08C5C"], ["#7C387A", "#662C6A", "#CC7494", "#B06086"], ["#6A2E72", "#582462", "#904C86"], ["#502060", "#40184E", "#944C82"], tA),
      hl(["#54466E", "#B47C84"], ["#6E4C74", "#5E4066", "#94688A", "#845C7E"], ["#64446E", "#583A62", "#886488"], ["#4E325A", "#40284C", "#7C5478"], ["#4C305E", "#3C244C", "#A47C9C", "#8C6888"]),
      { sky: ["#42246E", "#EE7E54"] },
      { sky: ["#3A2068", "#E8744E"] },
      { sky: ["#321C60", "#DE6A4C"] },
      { sky: ["#4C3488", "#F29870"], c: ["#8A4686", "#A85C90", "#CC8098"], pf: ["#D08CA4", "#B06C94"], gc: ["#FFF0EA", "#F2C4CC"] },
      { sky: ["#38284E", "#94606C"], c: ["#4C304E", "#624060", "#80587A"], pf: ["#80587A", "#684664"], gc: ["#CDA8B6", "#AC879C"] },
      { sky: ["#3A2A7C", "#E88470"], c: ["#743C80", "#92508C", "#BC7498"], pf: ["#C480A0", "#A46490"], gc: ["#FFF0EA", "#F2C4CC"] },
      { sky: ["#443682", "#EC9478"] },
      { sky: ["#3C3080", "#E48878"] },
      hl(["#482A7C", "#F2905C"], ["#7C387A", "#662C6A", "#CC7494", "#B06086"], ["#6A2E72", "#582462", "#904C86"], ["#502060", "#40184E", "#944C82"], tA),
    ];
  })();
  const R3CITY = { f: "#7A3672", fw: "#A05484", br: "#662C6C", b: "#4A2058", s: "#381646", sn: "#A8648E", w0: "#5E2C68" },
    R3ICE = { m: ["#7C4C92", "#6A3E82", "#CC88A8", "#B07298"], b: ["#94609E", "#7A4C8C", "#C890B0"], sea: "#5A3478", fl: "#B47CA4", sh: "#B88CB8" };
  // natvrdo psané modré barvy blízkých kulis (domky, věže, kry): stejná světlost, odstín do švestkové
  function r3Col(c) {
    if (typeof c !== "string" || c[0] !== "#" || c.length !== 7) return c;
    if (R3.mc[c]) return R3.mc[c];
    const [r, v, b] = bgRgb(c),
      mx = Math.max(r, v, b),
      mn = Math.min(r, v, b);
    let o = c;
    if (b === mx && b - r > 24 && r - v < 20) {
      const l = (r + v + b) / 3,
        q = (mx - mn) * 0.62;
      o = hx([l + q * 0.42, l - q * 0.5, l + q * 0.3].map((x) => Math.max(0, Math.min(255, Math.round(x)))));
    }
    return (R3.mc[c] = o);
  }
  const R3FS = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "fillStyle");
  function r3Ctx(x) {
    const f = R3.on ? r3Col : R6 ? r6Col : null; // K80: rok 6 přebarvuje stejnou cestou (modré do perníkové)
    if (f) Object.defineProperty(x, "fillStyle", { configurable: true, get: () => R3FS.get.call(x), set: (c) => R3FS.set.call(x, f(c)) });
  }
  // t = 12 úseků, city / ice = panorama a kry, star = nejvíc hvězd, aur = polární záře, gr = země a kouř
  const ROKPAL = {
    3: { t: R3P, city: R3CITY, ice: R3ICE, star: 0.2, aur: 0, gr: { ice: ["#F1E6F8", "#C6A4D8", "#FFFFFF"], snow: ["#FFFFFF", "#F0CCDA", "#FFFFFF"], str: ["#F0CCDA", "#93588E", "#35184A", "#D9A8C4"], sm: ["#A67CB8", "#BE96C8"] } },
  };
  // rok 4 se z noční sady dopočítá při prvním použití (r4Mk). w = přepsané hodnoty WL, společné nebo pole po úsecích (u roku 3 jen strop hvězd a aur)
  let R4 = false,
    R2 = false, // K64 rok 2 „Soumrak“ (r2Mk)
    R5 = false, // K48 rok 5 „Cesta zpět“ (r5Mk)
    R6 = false, // K80 rok 6 „Perníkový svět“ (r6Mk)
    R7 = false; // K80 rok 7 „Hvězdná cesta“ (r7Mk)
  const ROKW = ["star", "aur", "storm", "sun", "big", "fog", "city"];
  const rokN = (n) => (n >= 2 && n <= 7 ? n : 0); // rok (kolo) bez vlastní sady = noc
  const rokVz = (n) => (n > 7 ? 2 + ((n - 8) % 6) : n); // K80: rok 8 a další střídají vzhledy roků 2–7 dokola (8 = Soumrak, 9 = Svítání …)
  const ROKMK = { 2: () => r2Mk(), 4: () => r4Mk(), 5: () => r5Mk(), 6: () => r6Mk(), 7: () => r7Mk() };
  const rokQ = (n) => ROKPAL[n] || (ROKMK[n] ? (ROKPAL[n] = ROKMK[n]()) : null);
  // společné barvy (město, blízké domy, led) a přepínače pro vzhled n; za letu se smí volat i vícekrát za snímek
  function rokGl(n) {
    const Q = rokQ(n);
    R3.yr = n;
    R3.on = n === 3;
    R4 = n === 4;
    R5 = n === 5;
    R2 = n === 2;
    R6 = n === 6;
    R7 = n === 7;
    // vždy nejdřív základní (noční) hodnoty, přes ně sada roku: při přímém přepnutí roků se barvy nesmíchají
    Object.assign(BGCITY, R3.N.c, Q ? Q.city : null);
    Object.assign(BGNEAR, R3.N.n, Q ? Q.near : null);
    Object.assign(BGICE, R3.N.i, Q ? Q.ice : null);
  }
  // nakreslí fn ve vzhledu n a vrátí se k původnímu
  function rokAs(n, fn) {
    const o = R3.yr;
    if (o === n) return fn();
    rokGl(n);
    try {
      return fn();
    } finally {
      rokGl(o);
    }
  }
  // úseky a … b − 1 dostanou vzhled n (jen když nejsou vidět, nebo z rokPal)
  function rokZ(n, a, b) {
    const Q = rokQ(n);
    for (let i = a; i < b; i++) {
      const t = BGT[i],
        w = R3.N.w[i];
      Object.assign(t, R3.N.t[i], Q ? Q.t[i] : null);
      Object.assign(WL[i], w, { sky: t.sky.map(bgRgb) }, Q ? (Q.w && Q.w[i]) || Q.w || { star: Math.min(Q.star, w.star || 0), aur: Q.aur } : null);
      R3.z[i] = n;
      BG.zc[i] = undefined;
    }
  }
  // uloží noční hodnoty před prvním přepnutím
  function rokBase() {
    if (!R3.N) R3.N = { t: BGT.map((t) => ({ ...t })), w: WL.map((w) => Object.fromEntries(ROKW.map((q) => [q, w[q]]))), c: { l1: undefined, l2: undefined, ...BGCITY }, n: { ...BGNEAR }, i: { ...BGICE } };
  }
  function rokPal(n) {
    n = rokN(n);
    if (R3.yr === n && R3.z.every((q) => q === n)) return;
    rokBase();
    rokGl(n);
    R5A.c = null;
    rokZ(n, 0, 12);
    BGC.clear();
    SPR.clear();
    BG.zc = [];
    BG.z = BG.p = -1;
    PF.key = PF.skyKey = "";
    PR.q = null;
    skyC = wl().sky.map((c) => c.slice());
    for (const q of ["aur", "fog", "star", "cl", "city", "ice", "storm"]) fx[q] = wl()[q] || 0;
    rokFr();
  }
  // K60: podíly vzhledů v tomto snímku (jen čísla a barvy země; mimo přechod mezi koly 0 nebo 1)
  function rokFr() {
    const l0 = PR.on ? R3.z[PR.z0] : R3.yr,
      l1 = PR.on ? R3.z[PR.z1] : l0,
      gr = (n) => (ROKPAL[n] ? ROKPAL[n].gr : GR0);
    if (l0 === l1) {
      R3.a = +(l0 === 3);
      R3.b = +(l0 === 4);
      R3.c = +(l0 === 5);
      R3.G = gr(l0);
      return;
    }
    const u = ease(prQ()),
      A = gr(l0),
      B = gr(l1),
      G = {};
    R3.a = (l0 === 3) * (1 - u) + (l1 === 3) * u;
    R3.b = (l0 === 4) * (1 - u) + (l1 === 4) * u;
    R3.c = (l0 === 5) * (1 - u) + (l1 === 5) * u;
    for (const k in A) G[k] = A[k].map((c, i) => (c === B[k][i] ? c : hx(bgRgb(c).map((v, j) => v + (bgRgb(B[k][i])[j] - v) * u))));
    R3.G = G;
  }
  // K60: vzhled dalšího kola Rudého měsíce bez záseku. Kousek před předkreslením (PR.pre) ho dostanou jen úseky lesa, po přechodu
  // společné barvy, a až z obrazu odjedou poslední kulisy pólu, i zbytek úseků. Volá prStep, tedy každý krok letu.
  // K64: Soumrak je jen v klasickém roce 2, kolo 2 Rudého měsíce zůstává noční. K80: stejně tak kola 6 a další (Perníkový svět a
  // Hvězdná cesta jsou jen v klasické hře)
  const kolN = (k) => (k === 2 || k > 5 ? 0 : rokN(k));
  function rokStep() {
    const n = kolN(K21.k);
    if (n || R3.yr || kolN(K21.k + 1)) rokBase();
    if (pas === 3) {
      const m = kolN(K21.k + 1);
      if (t > PE() - PR.pre - 0.5 && R3.z[0] !== m) {
        rokZ(m, 0, 3);
        PR.q = null;
      }
    } else if (!PR.on || pas) {
      if (R3.yr !== n) rokGl(n);
      if (R3.z[11] !== n && (pas || !sc.some((o) => o.z > 2))) rokZ(n, 3, 12);
    }
  }
  // rok, jehož vzhled má tento let mít (0 = noc): v klasické hře rok, v Rudém měsíci kolo (K60), v příběhu noc. Přepíná se v
  // reset() = začátek letu, menuScene() = menu (vždy noc) a v Rudém měsíci plynule mezi koly (rokStep)
  const rokLook = () => (yMode ? (K21.fly ? kolN(yP()) : rokVz(yP())) : 0),
    rokVzhled = (menu) => rokPal(menu ? 0 : rokLook());
  // slunce nízko nad obzorem: měkký kotouč ze tří plných kruhů, předkreslený
  function r3Sun(a) {
    const R = 84;
    g.globalAlpha = a;
    spr("sun3" + (lowFx ? 1 : 0), 660, 292, R * 3 + 4, R * 3 + 4, R * 1.5 + 2, R * 1.5 + 2, () => {
      for (const [c, r] of lowFx ? [["#FFCF86", 1]] : [["#F08C6C", 1.46], ["#F8A470", 1.22], ["#FFCF86", 1], ["#FFDDA0", 0.8]]) {
        g.fillStyle = c;
        g.beginPath();
        g.arc(0, 0, R * r, 0, 7);
        g.fill();
      }
    });
    g.globalAlpha = 1;
    return true;
  }
  // <<< K42 vzhled
  // >>> K60 – RUDÝ MĚSÍC VE VZHLEDU ROKU 3 A 4 (schváleno 24. 12.): místo slunce velký rudý měsíc nízko nad obzorem a rudější obloha.
  // V obou kolech na stejném místě, při přechodu z kola 3 do 4 se jen přebarví.
  const RMMC = { 3: ["rgba(226,58,74,", "#E2504F", "#D44548", "#B8343F", "#C83D45"], 4: ["rgba(214,60,66,", "#D9544B", "#C94842", "#A83538", "#BA3F3E"] };
  const RMT = { 3: [[0, -14, -34], [-34, -46, -24]], 4: [[16, -4, -6], [44, -10, -26]] }; // nádech oblohy nahoře / dole
  const rmSky = (c, i) => (K21.fly && (R3.a || R3.b) ? c.map((v, j) => v + RMT[3][i][j] * R3.a + RMT[4][i][j] * R3.b) : c);
  // síla měsíce ve vzhledu bouře: v klasice 0,34, v Rudém měsíci plná
  const r4Moon = () => (K21.fly ? 1 : 0.34);
  const rmMoon = (lk, a) => moonDr("rm" + lk + (lowFx ? 1 : 0), 660, 288, 90, a, RMMC[lk]);
  // <<< K60
  // >>> K43 – ROK 4 „BOUŘE“: vlastní vzhled kulis (herní vrstva zůstává). R4 = zapnuto; nastavuje jen rokPal(), sada barev = ROKPAL[4]
  // barvu kulisy stáhne k ocelové šedi (k = síla) a ztmaví (d)
  function r4Mx(h, k, d) {
    const c = bgRgb(h),
      l = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2,
      s4 = [l * 0.86, l * 0.96, l * 1.3];
    return hx(c.map((v, i) => Math.max(0, Math.min(255, Math.round((v + (s4[i] - v) * k) * d)))));
  }
  function r4Mk() {
    const all = (a, k, d) => a.map((h) => r4Mx(h, k, d)),
      cp = (o) => Object.fromEntries(Object.entries(o).map(([q, v]) => [q, Array.isArray(v) ? v.slice() : v])),
      SKY = { hills: ["#14172F", "#46557A"], city: ["#171330", "#4A4570"], cloud: ["#10101F", "#3A3F62"], ice: ["#0F1B2D", "#3C5A78"] },
      t = R3.N.t.map((T0, i) => {
        const T = cp(T0);
        T.sky = SKY[i > 8 ? "ice" : T.k]; // celý pól má jednu oblohu (dílna by jinak uprostřed kapitoly skočila)
        for (const q of ["m", "h", "ft"]) if (T[q]) T[q] = all(T[q], 0.72, 0.86);
        if (T.tp) T.tp = [...all(T.tp.slice(0, 4), 0.6, 0.72), T.tp[4], T.tp[5]];
        if (T.k === "cloud") Object.assign(T, { c: ["#1B1E36", "#292D4C", "#3D4468"], pf: ["#4C547C", "#3C4368"], gc: ["#8C95B8", "#6A7398"] });
        return T;
      }),
      o = [R3.N.c, R3.N.n, R3.N.i].map((o0, i) => {
        const [k, d] = [[0.7, 0.8], [0.55, 0.85], [0.66, 0.74]][i],
          q = cp(o0);
        for (const n in q) q[n] = typeof q[n] === "string" ? r4Mx(q[n], k, d) : Array.isArray(q[n]) ? all(q[n], k, d) : q[n];
        return q;
      });
    Object.assign(o[0], { l1: "#8F8468", l2: "#6F6658" }); // okna vzdáleného města přitlumit
    const rr = bgRnd(4321);
    for (let i = 0; i < 70; i++) r4F.push([rr() * VW, rr() * 480, 9 + rr() * 12]);
    return { t, city: o[0], near: o[1], ice: o[2], w: { star: 0, storm: 1, aur: 0, sun: 0, big: 0, fog: 0 }, gr: { ...GR0, ice: ["#BDD3E4", "#7E9FBC", "#D5E2EE"] } };
  }
  // blízké kulisy s pevnými barvami (domky, kry, iglú, lucerny): při předkreslení se přetřou ocelovou tmou
  const r4Tint = (fn, a) =>
    R4 || R2 || R7
      ? () => {
          fn();
          g.globalCompositeOperation = "source-atop";
          g.fillStyle = R7 ? "rgba(10,8,44,.46)" : R2 ? "rgba(66,44,120,.28)" : "rgba(24,28,50," + (a || 0.45) + ")";
          g.fillRect(-400, -500, 800, 1000);
          g.globalCompositeOperation = "source-over";
        }
      : fn;
  // těžká vrstva mraků visící shora: spodní okraj z oblouků, světlejší lem dole (předkreslený pruh, 1 drawImage)
  function r4Bank(w, P, yb, seed, col, rim, rmin, rmax) {
    const r = bgRnd(seed),
      C = [];
    let x = 0;
    while (x < P - rmin) {
      const q = rmin + r() * (rmax - rmin);
      C.push([x, q, r()]);
      x += q * (0.9 + r() * 0.8);
    }
    for (const [cc, d] of [[rim, 0], [col, 7]]) {
      g.fillStyle = cc;
      g.beginPath();
      g.rect(0, 0, w, yb - d);
      for (let k = -1; k < 2; k++)
        for (const c of C) {
          const X = c[0] + k * P;
          if (X + c[1] * 1.5 < 0 || X - c[1] * 1.5 > w) continue;
          g.moveTo(X + c[1] * 1.45, yb - d - c[2] * 14);
          g.ellipse(X - d * 0.5, yb - d - c[2] * 14, c[1] * 1.45, c[1] * 0.62, 0, 0, 7);
        }
      g.fill();
    }
  }
  // vrstvy mraků oblohy: dva pruhy, tři řady mraků (v úsporném režimu jedna); barvy podle oblohy úseku, tvar všude stejný = při přechodu se jen přebarví
  function r4Str(z) {
    const T = BGT[z] || BGT[0],
      a = bgRgb(T.sky[0]),
      b = bgRgb(T.sky[1]),
      col = (u) => hx(a.map((v, i) => Math.round(v + (b[i] - v) * u))),
      k = z > 8 ? "ice" : T.k,
      A1 = (w, P) => r4Bank(w, P, 168, 301, col(0.42), col(0.72), 50, 96),
      mk = (n, top, h, P, fn, par, sp) => ({ id: "r4" + n + k, top, h, P, fn, par, sp });
    return [
      // výkon: vrstva a jen tam, kde ji nekryje b; dvě horní vrstvy mraků v jednom pruhu
      lowFx ? mk("al", 0, 260, 1500, A1, 0.015, 5) : mk("a", 88, 172, 1500, A1, 0.015, 5),
      mk("b", 0, 200, 1340, (w, P) => {
        r4Bank(w, P, 104, 317, col(0.2), col(0.46), 44, 84);
        r4Bank(w, P, 42, 331, col(0), col(0.24), 34, 66);
      }, 0.035, 10),
    ].slice(0, lowFx ? 1 : 2);
  }
  // mraky přes oblohu a vzdálený záblesk (kulisa: tlumená fialová uvnitř mraků, nikdy žlutá ani bílá)
  function r4Sky() {
    const put = (l, a) => {
        g.globalAlpha = a;
        bgStrip(l.id, dist * l.par + flame * l.sp, l.top, l.h, l.P, l.fn);
        g.globalAlpha = 1;
      },
      A = r4Str(PR.on ? PR.z0 : zi),
      B = PR.on ? r4Str(PR.z1) : null,
      u = B ? ease(prQ()) : 0,
      f = lowFx ? 0 : Math.max(0, Math.sin(flame * 1.7) * Math.sin(flame * 5.3) - 0.82) * 5,
      // K60: v přechodu kol Rudého měsíce má mraky jen jedna strana: přibývají / ubývají s podílem R3.b
      a4 = !B || R3.z[PR.z0] === 4,
      b4 = B && R3.z[PR.z1] === 4;
    for (let i = 0; i < A.length; i++) {
      if (a4 && u < 0.99) put(A[i], B && !b4 ? 1 - u : 1);
      if (b4 && u > 0.01) put(B[i], u < 0.99 ? u : 1);
      if (i || f * R3.b <= 0.15) continue;
      const bx = 160 + ((Math.floor(flame / 3.7) * 337) % 640);
      for (const [c, m] of [["#4C4A78", 1], ["#67659A", 0.62]]) {
        g.fillStyle = c;
        g.beginPath();
        for (const [dx2, dy, r] of [[-92, 6, 58], [0, 0, 84], [96, 10, 54]]) {
          g.moveTo(bx + dx2 * m + r * m * 1.3, 136 + dy);
          g.ellipse(bx + dx2 * m, 136 + dy, r * m * 1.3, r * m * 0.74, 0, 0, 7);
        }
        g.fill();
      }
    }
  }
  // šikmý sníh: hustá tlumená vrstva a řidší světlá, obě za herní vrstvou (přes překážky, dárky a výstrahy se nekreslí nic)
  function r4Snow() {
    if (lowFx) return;
    g.globalAlpha = R3.b;
    g.lineCap = "butt";
    g.strokeStyle = "#8E9AC2";
    g.lineWidth = 1.6;
    g.beginPath();
    const M = VW + 40;
    for (const f of r4F) {
      const x = (((f[0] - flame * 330 - dist * 0.1) % M) + M) % M,
        yy = (f[1] + flame * 190) % 480;
      g.moveTo(x, yy);
      g.lineTo(x + f[2], yy - f[2] * 0.58);
    }
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,.62)";
    g.lineWidth = 2.4;
    g.beginPath();
    for (let i = 0; i < flakes.length; i += 2) {
      const f = flakes[i],
        l = 4 + f[2] * 4;
      g.moveTo(f[0], f[1]);
      g.lineTo(f[0] + l, f[1] - l * 0.58);
    }
    g.stroke();
    g.globalAlpha = 1;
  }
  // <<< K43 (vzhled; blesky roku 4 = K43LT u ydv)
  // >>> K48 – ROK 5 „CESTA ZPĚT“: hluboká modrozelená noc, velký měsíc a polární záře ve všech úsecích. Zapíná jen rokPal() (R5),
  // barvy = ROKPAL[5], dopočítané z noční sady při prvním použití. Herní vrstva a země zůstávají, trať se nemění.
  function r5Col(h) {
    if (typeof h !== "string" || h[0] !== "#") return h;
    const c = bgRgb(h),
      mx = Math.max(...c),
      mn = Math.min(...c);
    if (c[2] < mx || mx - mn < 14 || mn > 190) return h; // teplé barvy (kmeny, okna), šedé a sníh zůstávají
    const l = (mx + mn) * 0.5 * 0.86,
      d = Math.min(l, Math.max((mx - mn) * 0.5, l * 0.55));
    return hx([l - d, l + d * 0.22, l + d * 0.62].map((v) => Math.max(0, Math.min(255, Math.round(v)))));
  }
  function r5Mk() {
    const all = (o) => Object.fromEntries(Object.entries(o).map(([q, v]) => [q, Array.isArray(v) ? v.map(r5Col) : q === "k" ? v : r5Col(v)])),
      SKY = { hills: ["#03121C", "#0D3A46"], city: ["#02101C", "#0C3448"], cloud: ["#02101C", "#0E3E50"], ice: ["#021018", "#0A3A4C"] },
      t = R3.N.t.map((T, i) => Object.assign(all(T), { sky: SKY[i > 8 ? "ice" : T.k] })); // celý pól jedna obloha
    // přepočet by světlé mraky v popředí obarvil moc sytě: tlumeně, ať z nich překážky vystupují
    t[6].pf = ["#3F9AB4", "#2F7F9A"];
    Object.assign(t[7], { pf: ["#34677A", "#28566A"], gc: ["#8DB3C0", "#6B94A4"] });
    return {
      t,
      city: all(R3.N.c),
      near: all(R3.N.n),
      ice: all(R3.N.i),
      // vánice a bouře měsíc jen zjemní, záře svítí všude. Mlha (fog) zůstává: řídí vločky, ty berou náhodu a změnila by se trať
      w: R3.N.w.map((w) => ({ star: 1, aur: 1, big: 1, sun: 0, fog: w.fog, storm: Math.min(0.3, w.storm || 0), city: Math.min(0.35, w.city || 0) })),
      gr: GR0,
    };
  }
  // závěsy záře: široké plné pásy přes celou oblohu, uvnitř svislé paprsky; horní okraj světlý. Tlumené (tmavší než herní vrstva)
  function r5Aurora(tm) {
    const A = [
      ["#0B4A5C", "#0F5A6A", 40, 96, 0.4, 46],
      ["#0C5E58", "#118068", 112, 74, 2.1, 38],
      ["#0D5468", "#15788A", 196, 52, 4.0, 42],
    ];
    for (const [c, c2, y0, th, ph, st] of A) {
      const f = (x) => y0 + Math.sin(x / 190 + tm * 0.32 + ph) * 34 + Math.sin(x / 83 + tm * 0.2 + ph * 2) * 10,
        b = (x) => f(x) + th + Math.sin(x / 121 + ph + tm * 0.15) * 20;
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, f(0));
      for (let x = 24; x <= VW + 24; x += 24) g.lineTo(x, f(x));
      for (let x = VW + 24; x >= 0; x -= 24) g.lineTo(x, b(x));
      g.fill();
      // paprsky: spodní hrana závěsu nejsvětlejší, nahoru se zužují
      g.fillStyle = c2;
      g.beginPath();
      for (let x = -st, i = 0; x < VW + st; x += st, i++) {
        const w = st * (0.42 + 0.2 * Math.sin(i * 2.3 + ph)),
          h = 0.45 + 0.4 * Math.sin(i * 1.7 + ph * 3 + tm * 0.4);
        g.moveTo(x, b(x));
        g.lineTo(x + w, b(x + w));
        g.lineTo(x + w * 0.62, b(x) - (b(x) - f(x)) * h);
      }
      g.fill();
      g.beginPath();
      g.moveTo(0, b(0) - 7);
      for (let x = 24; x <= VW + 24; x += 24) g.lineTo(x, b(x) - 7);
      for (let x = VW + 24; x >= 0; x -= 24) g.lineTo(x, b(x));
      g.fill();
    }
  }
  // výkon: záře se překresluje jen každý třetí snímek do vlastního plátna (posune se o míň než pixel), jinak se jen kopíruje
  const R5A = { c: null, S: 0, n: 0 };
  function r5Blit(tm) {
    const m = g.getTransform(),
      w = Math.ceil(VW * m.a),
      h = Math.ceil(330 * m.a);
    if (!R5A.c || R5A.S !== m.a) {
      R5A.c = document.createElement("canvas");
      R5A.c.width = w;
      R5A.c.height = h;
      R5A.S = m.a;
      R5A.n = 0;
    }
    if (R5A.n++ % 3 === 0) {
      const x = R5A.c.getContext("2d"),
        g0 = g;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, w, h);
      x.setTransform(m.a, 0, 0, m.a, 0, 0);
      g = x;
      try {
        r5Aurora(tm);
      } finally {
        g = g0;
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(R5A.c, Math.round(m.e), Math.round(m.f));
    g.setTransform(m);
  }
  // <<< K48
  // >>> K64 – ROK 2 „SOUMRAK“: modrofialový večer s posledním světlem na obzoru. Zapíná jen rokPal() (R2), barvy = ROKPAL[2],
  // dopočítané z noční sady při prvním použití. Trať, země a úlomky se nemění.
  function r2Col(h) {
    if (typeof h !== "string" || h[0] !== "#") return h;
    const c = bgRgb(h),
      l = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2;
    if (c[0] > c[2] + 10) return h; // teplá okna a kmeny
    return hx(c.map((x, i) => Math.max(0, Math.min(255, Math.round((x + (l * [0.92, 0.78, 1.5][i] * 1.1 - x) * 0.75) * 0.95)))));
  }
