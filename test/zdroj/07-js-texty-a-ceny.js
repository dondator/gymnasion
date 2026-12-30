  // <<< K59
  const COL = () => {
    let n = 0,
      m = 0;
    for (const c of ["char", "rocket", "trail"])
      for (const it of SHOP[c][1])
        if ((it[3] > 0 || (it[5] && it[5].ach)) && !(it[5] && it[5].old)) {
          m++;
          if (own.indexOf(c + ":" + it[0]) >= 0) n++;
        }
    return [n, m];
  };
  let colC = 0;
  const colRw = (k) => 200 + 150 * k;
  function colCheck() {
    const [n] = COL();
    let got = 0;
    while (Math.floor(n / 3) > colC) {
      got += colRw(colC);
      colC++;
    }
    if (got) {
      bank += got;
      LS.set("xm-santa-col", colC);
      LS.set("xm-santa-bank", bank);
    }
    return got;
  }
  const item = (cat, id) => SHOP[cat][1].find((x) => x[0] === id) || SHOP[cat][1][0];
  let own = LS.get("xm-santa-own3", null),
    sel = LS.get("xm-santa-sel3", null);
  if (!own) {
    own = [];
    const o2 = LS.get("xm-santa-own2", []) || [],
      s2 = LS.get("xm-santa-sel2", {}) || {};
    sel = { char: "santa", rocket: "rk", trail: s2.trail || "fire", v: {} };
    for (const e of o2) {
      const [c, i] = e.split(":");
      if (c === "char" && ["blue", "green", "purple", "gold"].indexOf(i) >= 0) own.push("v:char:santa:" + i);
      else if (c === "rocket") own.push("v:rocket:rk:" + i);
      else own.push(e);
    }
    if (s2.char) {
      if (["red", "blue", "green", "purple", "gold"].indexOf(s2.char) >= 0) sel.v["char:santa"] = s2.char;
      else sel.char = s2.char;
    }
    if (s2.rocket) sel.v["rocket:rk"] = s2.rocket;
    LS.set("xm-santa-own3", own);
    LS.set("xm-santa-sel3", sel);
  }
  sel = Object.assign({ char: "santa", rocket: "rk", trail: "fire", v: {} }, sel || {});
  if (!sel.v) sel.v = {};
  // K17: vlastní = koupené, zdarma (základ), nebo kus za výkon s odemčenou podmínkou
  const has = (cat, id) => {
    const it = item(cat, id),
      m = it[5] || {};
    if (it[0] !== id) return false;
    if (own.indexOf(cat + ":" + id) >= 0) return true;
    if (m.ach) return k17Ach(m.ach);
    return it[3] === 0 && !m.old;
  };
  const vars = (cat, id) => item(cat, id)[4] || null;
  const hasV = (cat, id, v) => {
    const vs = vars(cat, id);
    if (!vs) return true;
    const x = vs.find((q) => q[0] === v);
    return !!x && (x[2] === 0 || own.indexOf("v:" + cat + ":" + id + ":" + v) >= 0);
  };
  // K17 převod: barvy Santy koupené dřív (modrá, zelená, zlatá) jsou teď samostatné postavy; nic se neztrácí,
  // dřív vybraná barva zůstane vybraná. Spouští se při načtení a po načtení kódu uložení.
  function k17Conv() {
    const SC = { blue: "santaB", green: "santaG", gold: "santaZ" };
    for (const v in SC) if (own.indexOf("v:char:santa:" + v) >= 0 && own.indexOf("char:" + SC[v]) < 0) own.push("char:" + SC[v]);
    const sv = sel.v && sel.v["char:santa"];
    if (sel.char === "santa" && SC[sv] && own.indexOf("char:" + SC[sv]) >= 0) {
      sel.char = SC[sv];
      delete sel.v["char:santa"];
    }
  }
  const curV = (cat, id) => {
    const vs = vars(cat, id);
    if (!vs) return null;
    const v = sel.v[cat + ":" + id];
    if (v && hasV(cat, id, v)) return v;
    // K92: barva, kterou server odmítl (nebo ji hráč na tomhle zařízení nemá) → barva nasazená před nákupem, jinak výchozí
    const p = K92.prev[cat + ":" + id];
    return p && hasV(cat, id, p) ? p : vs[0][0];
  };
  const vCol = (cat, id, v) => {
    const vs = vars(cat, id);
    if (!vs) return [];
    const x = vs.find((q) => q[0] === v) || vs[0];
    let c = x[3];
    if (c === "rainbow") c = "hsl(" + Math.floor((performance.now() / 8) % 360) + ",90%,60%)";
    return [c, x[4]];
  };
  k17Conv();
  for (const c in SHOP) if (!has(c, sel[c])) sel[c] = SHOP[c][1][0][0];
  LS.set("xm-santa-own3", own);
  LS.set("xm-santa-sel3", sel);
  colC = +LS.get("xm-santa-col", -1);
  if (!(colC >= 0)) {
    colC = Math.floor(COL()[0] / 3);
    LS.set("xm-santa-col", colC);
  }
  const loadout = () => {
    const f = k17Fig(sel.char, curV("char", sel.char));
    return { char: f.char, cv: f.cv, pack: sel.rocket, pv: curV("rocket", sel.rocket) };
  };
  const RANK = [
    [0, "Nováček", "#94a3b8"],
    [5000, "Pomocník", "#38bdf8"],
    [20000, "Letec", "#22c55e"],
    [60000, "Eso", "#a855f7"],
    [150000, "Mistr", "#f97316"],
    [300000, "Legenda", "#fbbf24"],
  ];
  function rankOf(v) {
    let i = 0;
    RANK.forEach((r, k) => {
      if (v >= r[0]) i = k;
    });
    let lo = RANK[i][0],
      hi = RANK[i + 1] ? RANK[i + 1][0] : 0,
      nm = RANK[i][1];
    if (i === 5) {
      const l = Math.floor((v - 300000) / 300000);
      lo = 300000 * (l + 1);
      hi = lo + 300000;
      if (l) nm += " " + ["II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][Math.min(8, l - 1)];
    }
    return { i, nm, col: RANK[i][2], pr: Math.max(3, Math.min(100, Math.round(((v - lo) / (hi - lo)) * 100))), nx: Math.min(5, i + 1) };
  }
  const f1 = (v) => String(Math.round(v * 10) / 10).replace(".", ",");
  // KROK 4: trvalá vylepšení mají 5 úrovní. Síla hráče je jen z nich a z gadgetů (postavy jsou kosmetické).
  // Texty kroku 4 (obchod, věci na let, gadgety, druhá šance) – později se sloučí do společné tabulky textů.
  const TXT4 = {
    tabUp: "Vylepšení", tabOne: "Na let", tabGad: "Gadgety", tabChar: "Postavy",
    subChar: "Postavy", subRocket: "Pohony", subTrail: "Stopy",
    back: "Zpět", max: "Max", miss: "chybí", lvl: "úroveň",
    up: {
      mag: ["Magnet", "Magnet přitahuje dárky. Vydrží déle."],
      x2: ["Dvojnásobné dárky", "Každý dárek se počítá dvakrát. Vydrží déle."],
      sled: ["Sáně", "Na saních prorazíš překážky. Vydrží déle."],
      gval: ["Cennější dárky", "Za každý sebraný dárek jich dostaneš víc."],
      met: ["Měřič bonusu", "Dárky plní pruh, plný pošle bonus. Stačí jich míň."],
    },
    sec: " s", times: "×", gifts: " dárků",
    one: {
      head: ["Náskok", "Prvních 10 s úseku proletíš na saních"],
      sh: ["Štít na start", "Přežiješ s ním první náraz"],
      sh2: ["Druhý štít", "Přežiješ i druhý náraz"],
    },
    oneNote: "Platí jen pro příští let.",
    buy: "Koupit", ready: "Připraveno", giveBack: "Vrátit", noShield: "Ne s Bombou a Pytlem navíc",
    gad: {
      bomb: ["Bomba", "Jednou za let rozstřelí překážku, do které bys narazil"],
      bag2: ["Pytel navíc", "Dvakrát víc dárků. Nárazem přijdeš o všechno v pytli, ale letíš dál"],
      cap: ["Magnetická čepice", "Na začátku každého úseku magnet"],
      bell: ["Kouzelný zvoneček", "Na začátku každého úseku náhodný bonus"],
      star: ["Vánoční hvězda", "Komíny dávají pětkrát víc dárků"],
      glove: ["Teplé rukavice", "Těsné průlety dávají pětkrát víc dárků"],
      coat: ["Péřová bunda", "Padáš pomaleji, líp se míří"],
    },
    gadOne: "Do letu jde jen jeden gadget.", gadOn: "Vybráno", gadUse: "Vzít", gadNone: "Gadget",
    lockCh3: "Za Velkoměstem",
    sel: "Vybráno", use: "Použít", have: "Máš", colors: " barev", afterBuy: " po koupi",
    rev: "Druhá šance", revS: "Poletíš dál z místa pádu", revNo: "Ne, díky", revHave: "Máš",
    head: "Náskok", shield: "Štít",
  };
  const EF = {
    mag: (L) => 9 + 1.2 * L,
    x2: (L) => 8 + 1.4 * L,
    sled: (L) => 6 + L,
    gval: (L) => 1 + 0.2 * L, // dárků do pytle za jeden sebraný dárek
    met: (L) => [20, 18, 16, 14, 12, 10][L], // kolik sebraných dárků naplní měřič bonusu (K13: měřič stojí během bonusu, proto méně než dřív 30–14)
  };
  // K25 (20. 12.): ceny přepočítané podle měření botem (průměrný hráč vydělá letem 2 500–4 400 dárků za hodinu bez vylepšení,
  // 5 000–9 500 s plnými). Dřív: mag/x2 [150,280,500,850,1400], sled [180,320,560,950,1500], gval/met [200,360,620,1000,1600].
  const UPG = [
    // v = hodnota úrovně (číslo jako text), un = jednotka za ní, pre = znak před ní
    { id: "mag", max: 5, c: [150, 400, 1000, 2400, 5000], v: (L) => f1(EF.mag(L)), un: TXT4.sec },
    { id: "x2", max: 5, c: [150, 400, 1000, 2400, 5000], v: (L) => f1(EF.x2(L)), un: TXT4.sec },
    { id: "sled", max: 5, c: [180, 450, 1100, 2600, 5400], v: (L) => f1(EF.sled(L)), un: TXT4.sec },
    { id: "gval", max: 5, c: [200, 500, 1200, 2800, 5800], v: (L) => TXT4.times + f1(EF.gval(L)), un: "" },
    { id: "met", max: 5, c: [200, 500, 1200, 2800, 5800], v: (L) => String(EF.met(L)), un: TXT4.gifts },
  ];
  for (const u of UPG) {
    u.n = TXT4.up[u.id][0];
    u.d = TXT4.up[u.id][1];
  }
  const UIC = {
    mag: '<path d="M5 4h4v8a3 3 0 0 0 6 0V4h4v8a7 7 0 0 1-14 0z" fill="#ef4444"/><path d="M5 4h4v3H5zM15 4h4v3h-4z" fill="#e5e7eb"/>',
    x2: '<circle cx="12" cy="12" r="10" fill="#fbbf24"/><text x="12" y="16.5" text-anchor="middle" font-size="11" font-weight="800" fill="#1a1400" font-family="Arial">2×</text>',
    sled: '<path d="M3 9h11c2 0 3-1 3-4h2c1 8-1 9-4 9H5z" fill="#dc2626"/><path d="M3 19h15c2 0 3-1 3-3" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/><path d="M7 14v5M15 14v5" stroke="#fbbf24" stroke-width="2"/>',
    met: '<rect x="1" y="8.5" width="17" height="7" rx="3.5" fill="#27439A"/><rect x="2.8" y="10.3" width="9" height="3.4" rx="1.7" fill="#FFD21F"/><circle cx="17.6" cy="12" r="5.6" fill="#FFD21F" stroke="#27439A" stroke-width="1.2"/><path d="M18.6 7.9 15.3 12.7h2.1l-.8 3.4 3.3-4.8h-2.1z" fill="#0C1B4D"/>',
    freq: '<circle cx="12" cy="13" r="8" fill="none" stroke="#7dd3fc" stroke-width="2.4"/><path d="M12 8v5l3.5 2M9 2h6" fill="none" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round"/>',
    gval: '<rect x="3" y="9" width="18" height="12" rx="2" fill="#22c55e"/><rect x="10.5" y="9" width="3" height="12" fill="#fde68a"/><circle cx="9" cy="6" r="3" fill="#fde68a"/><circle cx="15" cy="6" r="3" fill="#fde68a"/>',
    del: '<rect x="7" y="10" width="10" height="12" fill="#8a3b2a"/><rect x="5" y="7" width="14" height="4" rx="1.5" fill="#f4f7fb"/><rect x="9" y="1" width="6" height="5" rx="1" fill="#ef4444"/>',
    bag: '<path d="M8 8c-5 3-6 8-5 11 1 2 3 3 9 3s8-1 9-3c1-3 0-8-5-11z" fill="#a06f3f"/><path d="M8 8c-1-2-3-3-2-5h12c1 2-1 3-2 5z" fill="#c4915a"/><rect x="7" y="7" width="10" height="2.5" rx="1.2" fill="#fde68a"/>',
    head: '<path d="M12 2c4 3 6 8 5 13H7C6 10 8 5 12 2z" fill="#e2e8f0"/><circle cx="12" cy="9" r="2.2" fill="#3b82f6"/><path d="M7 13l-4 5h5zM17 13l4 5h-5z" fill="#ef4444"/><path d="M10 16h4l-2 6z" fill="#f97316"/>',
    sh0: '<path d="M12 2l8 3v7c0 5-3.500 8-8 10-4.500-2-8-5-8-10V5z" fill="#38bdf8"/><path d="M12 5l5 2v5c0 3.5-2.2 5.5-5 7z" fill="rgba(255,255,255,.55)"/>',
    rev: '<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7-10 13z" fill="#ef4444"/><path d="M12 9v6M9 12h6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
  };
  let upl = LS.get("xm-santa-up", {}) || {};
  // převod starých úrovní (do 10, deset vylepšení) na nové (do 5, pět vylepšení); zrušená vylepšení zanikají
  function upConv(o) {
    const h = (v) => Math.min(5, Math.ceil((+v || 0) / 2)),
      n = { mag: h(o.mag), x2: h(o.x2), sled: h(o.sled), gval: Math.max(h(o.gval), h(o.bag)), met: h(o.freq) };
    for (const k in n) if (!n[k]) delete n[k];
    return n;
  }
  if (+LS.get("xm-santa-upv", 0) !== 4) {
    upl = upConv(upl);
    LS.set("xm-santa-up", upl);
    LS.set("xm-santa-upv", 4);
  }
  const lv = (id) => Math.min(5, upl[id] || 0),
    ucost = (u, L) => u.c[L],
    uLock = (u) => !unl().shop,
    canUp = () => UPG.some((u) => !uLock(u) && lv(u.id) < u.max && ucost(u, lv(u.id)) <= bank);
  let usedRev = 0;
  // K21: za letu se úroveň vylepšení čte přes lvF (v Rudém měsíci vždy 0)
  const lvF = (id) => (K21.fly ? 0 : lv(id));
  const magD = () => EF.mag(lvF("mag")),
    x2D = () => EF.x2(lvF("x2")),
    sledD = () => EF.sled(lvF("sled")),
    // body za dárek a komín (počítají se už jen do skóre Dalšího roku) jsou pevné
    gV = () => 10,
    dV = () => 20;
  let toasts = [],
    drops = [],
    // K19: starý návod (velké Drž/Pusť a tři karty) nahradil návod v prvním letu (blok „K19“); tut zůstává 3
    tut = 3,
    tutA = 0;
  // >>> K19 návod prvního letu (blok „K19“). Jednou za hru, jen v 1. kapitole roku 1; kroky se ukládají
  // do xm-santa-nav a pokračují v dalším letu. Hotový nebo přeskočený návod = xm-santa-tut (staří hráči ho neuvidí).
  // Kroky: hold (drž), rel (pusť), gift (první dárek), row (celá řada = bonus), obs (první rampouch), chim (doručení),
  // met (měřič bonusu), ck (záchytný bod). Situace pro gift/row/obs/chim staví nvSpawn místo běžného spawn().
  const NVK = ["hold", "rel", "gift", "row", "obs", "chim", "met", "ck"];
  const NVT = {
    hold: "Drž = nahoru",
    holdK: "Drž mezerník nebo myš = nahoru", // K45: zařízení bez dotyku
    rel: "Pusť = dolů",
    gift: "Sbírej dárky",
    row: "Celá řada = bonus",
    obs: "Vyhni se",
    chim: "Leť nízko nad komínem",
    met: "Plný pruh = bonus",
    ck: "Příště začneš tady",
    skip: "Přeskočit návod",
  };
  const NV = { dw: 0, hh: 0, ndg: 0, off: LS.get("xm-santa-tut", 0) ? 1 : 0, d: Object.assign({}, LS.get("xm-santa-nav", null) || {}), hv: false, ha: 0, ra: 0, ft: 0, sp: {}, g0: 0, del0: 0, cp: 0, mt: -1, nb0: 0, ck: 0, ct: 0, la: 0, l0: 0, lk: "", anc: {}, last: null, gh: null, lr: null, sr: null, pr: null, cache: new Map() };
  const nvAct = () => !NV.off && !yMode && pas === 0 && !tScn;
  // K45: dokud hráč nesplní „Drž“ a „Pusť“, let ještě nezačal: čas úseku, body, mise ani vzdálenost neběží (jen ujíždí krajina)
  const nvWait = () => nvAct() && (!NV.d.hold || !NV.d.rel);
  const NVW = 6; // s držení bez puštění, po kterých štítek „Pusť“ znovu naběhne (a pak zase po stejné době)
  function nvDone(k) {
    if (NV.d[k]) return;
    NV.d[k] = 1;
    LS.set("xm-santa-nav", NV.d);
    if (NVK.every((q) => NV.d[q])) nvOff();
  }
  function nvOff() {
    NV.off = 1;
    NV.hv = false;
    LS.set("xm-santa-tut", 1);
  }
  // nový let (reset): co ještě zbývá, se zase připraví
  function nvReset() {
    if (LS.get("xm-santa-tut", 0)) NV.off = 1;
    NV.hv = !NV.off && !NV.d.hold;
    NV.dw = NV.hh = 0;
    NV.ha = NV.ra = NV.ft = NV.cp = NV.ck = NV.la = NV.l0 = 0;
    NV.sp = {};
    NV.g0 = 0;
    NV.del0 = 0;
    NV.mt = -1;
    NV.lk = NV.fk = "";
    NV.lr = NV.sr = NV.pr = null;
    NV.anc = {};
    NV.last = NV.gh = null;
  }
  function nvStep(dt) {
    if (!nvAct()) {
      NV.hv = false;
      return dt;
    }
    const D = NV.d;
    NV.ft += dt;
    if (!D.hold || !D.rel) {
      nextObs = Math.max(nextObs, dist + 430);
      nextPU = Math.max(nextPU, t + 3);
    }
    nvLk();
    if (!D.hold) {
      if (hold) {
        NV.hv = false;
        NV.ha += dt;
        if (NV.ha > 0.6) nvDone("hold");
      }
      // jediné zpomalení: před prvním stiskem Santa visí a svět jede pomalu
      return NV.hv ? dt * 0.35 : dt;
    }
    NV.hv = false;
    if (!D.rel) {
      // puštění se sčítá (kdo ťuká, pustí taky): celkem 0,5 s
      if (!hold) {
        NV.ra += dt;
        NV.hh = 0;
        if (NV.ra > 0.5) nvDone("rel");
      } else if ((NV.hh += dt) > NVW) {
        NV.hh = 0;
        NV.l0 = NV.ft;
        NV.ndg = (NV.ndg || 0) + 1;
      }
      return dt;
    }
    if (!D.gift && gifts > NV.g0) nvDone("gift");
    if (!D.chim && N.del > NV.del0) nvDone("chim");
    for (const o of obs) {
      if (o.nv === "o" && !o.nvp && o.x < PX - 40) {
        o.nvp = 1;
        nvDone("obs");
      }
      if (o.nv === "c" && !o.nvp && o.x < PX - 50) {
        o.nvp = 1;
        if (++NV.cp >= 3) nvDone("chim");
      }
    }
    // druhá řada: když proletí (sebraná nebo ne) a hráč už umí sbírat, „Celá řada = bonus“ je odbytá
    if (NV.sp.r2 && !D.row && D.gift && !prs.some((p) => p.r === NV.sp.r2 && p.x > PX - 20)) nvDone("row");
    if (!D.met) {
      const u = K4S.met / EF.met(lvF("met"));
      if (NV.mt < 0 && u >= 0.75 && D.rel) {
        NV.mt = NV.ft;
        NV.nb0 = K4S.nb || 0;
      }
      if (NV.mt >= 0 && ((K4S.nb || 0) > NV.nb0 || NV.ft - NV.mt > 10)) nvDone("met");
    }
    if (NV.ck === 1 && !toasts.length) {
      NV.ck = 2;
      NV.ct = NV.ft;
    }
    if (NV.ck === 2 && toasts.length) NV.ct += dt; // hláška pod pruhem: štítek počká
    if (NV.ck === 2 && NV.ft - NV.ct > 4) {
      NV.ck = 0;
      nvDone("ck");
    }
    nvLk();
    return dt;
  }
  // Santa visí, dokud hráč poprvé nestiskne (volá se po fyzice letu)
  function nvHover(dt) {
    if (!NV.hv || st !== "play") return;
    vy = 0;
    y += (300 + Math.sin(flame * 3) * 6 - y) * Math.min(1, dt * 4);
  }
  // záchytný bod: po prvním dokončeném úseku 1.1 (štítek až po zmizení hlášky „Uloženo“)
  function nvCk(k) {
    if (nvAct() && !NV.d.ck && k === 1) NV.ck = 1;
  }
  // připravené situace v úseku 1.1: místo běžné překážky (true = spawn() nic dalšího nedělá)
  function nvSpawn(x) {
    if (!nvAct() || zi !== 0 || !NV.d.rel) return false;
    const D = NV.d,
      v = baseV(t),
      row = (key, n, yy, x1) => {
        const id = ++rowId;
        rows[id] = { n, got: 0, dead: false };
        for (let i = 0; i < n; i++) prs.push({ x: x1 + i * 38, y: yy, c: i % 3, r: id, z: zi, nv: key });
        NV.sp[key] = id;
      };
    if (!D.gift && !NV.sp.r1) {
      row("r1", 5, Math.max(170, Math.min(400, y)), x);
      nextObs = dist + v * 1.7;
      return true;
    }
    if (!D.row && !NV.sp.r2) {
      row("r2", 6, Math.max(170, Math.min(380, y)), x);
      nextObs = dist + v * 1.9;
      return true;
    }
    if (!D.obs && !NV.sp.o) {
      const h = 125;
      obs.push({ k: "ic", x, y: CEIL - 10 + h / 2, len: h, a: Math.PI / 2, spin: 0, min: 999, nv: "o" });
      NV.sp.o = 1;
      nextObs = dist + v * 1.9;
      return true;
    }
    if (!D.chim && !NV.sp.c) {
      const h = 100;
      obs.push({ k: "ch", x, y: GROUND - h / 2, len: h, a: Math.PI / 2, spin: 0, min: 999, nv: "c" });
      NV.sp.c = 1;
      nextObs = dist + v * 2.1;
      return true;
    }
    return false;
  }
  // běžný komín, dokud hráč nedoručil: dostane štítek (nejvýš 3 komíny celkem, pak krok odpadá)
  function nvTag(o) {
    if (o.k === "ch" && nvAct() && NV.d.rel && !NV.d.chim) o.nv = "c";
  }
  // štítek: bílá pilulka s ikonou ve žlutém kolečku, předkreslená do pomocného plátna (s = měřítko, txt může mít \n)
  function nvIcon(c, k) {
    const P = (pts, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
      c.closePath();
      c.fill();
    };
    const R2 = (x, yy, w, h, r, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(x, yy, w, h, r);
      c.fill();
    };
    c.fillStyle = "#FFD21F";
    c.beginPath();
    c.arc(0, 0, 13, 0, 7);
    c.fill();
    if (k === "hold" || k === "rel") {
      const on = k === "hold",
        dy = on ? 2 : -2;
      c.fillStyle = "#050D2E";
      c.beginPath();
      c.ellipse(0, 6, 9, 3.2, 0, 0, 7);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.strokeStyle = "#050D2E";
      c.lineWidth = 1.8;
      c.beginPath();
      c.roundRect(-3, -11 + dy, 6, 14, 3);
      c.fill();
      c.stroke();
      c.beginPath();
      c.roundRect(-3, -1 + dy, 11, 9, 3.5);
      c.fill();
      c.stroke();
      c.fillRect(-1.2, dy, 4, 3);
    } else if (k === "gift" || k === "row") {
      R2(-8, -5, 16, 13, 2, "#F0303A");
      R2(-9, -7, 18, 5, 2, "#A3121E");
      c.fillStyle = "#050D2E";
      c.fillRect(-1.6, -7, 3.2, 15);
      if (k === "row") {
        c.fillRect(-12, 9, 24, 2.4);
      }
    } else if (k === "obs") {
      P([0, -10, 10, 8, -10, 8], "#050D2E");
      c.fillStyle = "#FFD21F";
      c.fillRect(-1.6, -4, 3.2, 7);
      c.fillRect(-1.6, 4.5, 3.2, 2.5);
    } else if (k === "chim") {
      R2(-6, -1, 12, 11, 1, "#C9432B");
      c.fillStyle = "#9C2A1B";
      c.fillRect(-6, 4, 12, 1.5);
      R2(-8, -4, 16, 4.5, 2.2, "#FFFFFF");
      P([0, -6, 4.5, -10.5, 1.6, -10.5, 1.6, -13, -1.6, -13, -1.6, -10.5, -4.5, -10.5], "#050D2E");
    } else if (k === "met") {
      P([1.8, -8.5, -5, 1.5, -0.6, 1.5, -2.2, 8.5, 4.7, -1.5, 0.2, -1.5], "#050D2E");
    } else if (k === "ck") {
      c.fillStyle = "#050D2E";
      c.fillRect(-6, -9, 2.6, 18);
      P([-3.4, -9, 8, -4, -3.4, 1], "#F0303A");
    }
  }
  function nvLab(k, txt, s) {
    const key = k + "|" + txt + "|" + s.toFixed(2);
    let L = NV.cache.get(key);
    if (L) return L;
    const ln = txt.split("\n"),
      F = "800 " + (17 * s).toFixed(1) + "px 'Baloo 2',Arial",
      m = document.createElement("canvas").getContext("2d");
    m.font = F;
    const tw = Math.max(...ln.map((q) => m.measureText(q).width)),
      h = Math.round((ln.length > 1 ? 52 : 34) * s),
      w = Math.ceil(tw + 52 * s),
      Q = 2,
      cv2 = document.createElement("canvas");
    cv2.width = w * Q;
    cv2.height = (h + 3) * Q;
    const c = cv2.getContext("2d");
    c.scale(Q, Q);
    c.fillStyle = "#A9BEF0";
    c.beginPath();
    c.roundRect(0, 3, w, h, Math.min(h / 2, 17 * s));
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.roundRect(0, 0, w, h, Math.min(h / 2, 17 * s));
    c.fill();
    c.save();
    c.translate(19 * s, h / 2);
    c.scale(s, s);
    nvIcon(c, k);
    c.restore();
    c.font = F;
    c.fillStyle = "#050D2E";
    c.textBaseline = "middle";
    ln.forEach((q, i) => c.fillText(q, 38 * s, h / 2 + 1 + (i - (ln.length - 1) / 2) * 18 * s));
    L = { c: cv2, w, h };
    if (NV.cache.size > 40) NV.cache.clear();
    NV.cache.set(key, L);
    return L;
  }
  // rozdělení na dva řádky: „Drž = nahoru“ → „Drž“ / „= nahoru“, jinak u mezery nejblíž středu
  function nvSplit(txt) {
    const e = txt.indexOf(" = ");
    if (e > 0) return txt.slice(0, e) + "\n" + txt.slice(e + 1);
    let b = -1;
    for (let i = 0; i < txt.length; i++) if (txt[i] === " " && (b < 0 || Math.abs(i - txt.length / 2) < Math.abs(b - txt.length / 2))) b = i;
    return b > 0 ? txt.slice(0, b) + "\n" + txt.slice(b + 1) : txt;
  }
  const nvHit = (a, b) => a && b && a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  // K19 (2): každý krok má JEDNO pevné místo vůči své věci a jeden tvar (určí se při objevení), štítek se nepřesouvá.
  // Kdyby výjimečně zakryl Santu, jen se zprůhlední. Vrací pozici, nebo null, když štítek ještě není celý v obraze.
  function nvPlace(L, q, s) {
    const tl = 9 * s,
      { ax, ay, dir } = q;
    let x, yy;
    if (dir === "r") (x = ax - tl - L.w), (yy = ay - L.h / 2);
    else if (dir === "l") (x = ax + tl), (yy = ay - L.h / 2);
    else if (dir === "d") (x = ax - L.w / 2), (yy = ay - tl - L.h);
    else (x = ax - L.w / 2), (yy = ay + tl);
    if (q.fx != null) x = q.fx;
    if (dir === "r" || dir === "l") yy = Math.max(6, Math.min(530 - L.h, yy));
    if (x < 4 || x + L.w > 956 || yy < 4 || yy + L.h > 536) return null;
    return { x, y: yy, ax, ay: dir === "r" || dir === "l" ? Math.max(yy + 10 * s, Math.min(yy + L.h - 10 * s, ay)) : ay, dir, r: [x, yy - 2, L.w, L.h + 7] };
  }
  // co se má právě ukázat: klíč, pevné místo c, tvar (two = dva řádky), volné místo dráhy P (jen pro kontrolu), značka
  const nvKb = () => !TOUCH && !(navigator.maxTouchPoints > 0);
  function nvWhat() {
    const D = NV.d;
    // Drž/Pusť: vždy vlevo za Santou (za ním nic není), dva řádky
    // K45: na počítači je u „Drž“ delší text (čím se letí), za Santu se nevejde → pod ním
    if (!D.hold && nvKb()) return { k: "hold", txt: NVT.holdK, c: { ax: PX, ay: Math.min(y + 50, 460), dir: "u" }, P: null, two: true };
    if (!D.hold || !D.rel) return { k: D.hold ? "rel" : "hold", c: { ax: PX - 56, ay: y, dir: "r" }, P: null, two: true };
    // řady: vždy nad řadou (první ještě nic nesebral → „Sbírej dárky“, druhá → „Celá řada = bonus“)
    for (const key of ["r1", "r2"]) {
      const id = NV.sp[key];
      if (!id) continue;
      const k = !D.gift ? "gift" : key === "r2" && !D.row ? "row" : null;
      if (!k) continue;
      const ps = prs.filter((p) => p.r === id && !p.got && p.x > PX + 30);
      if (!ps.length) continue;
      const x0 = ps[0].x,
        x1 = ps[ps.length - 1].x,
        by = ps[0].y;
      // K21: místo štítku nad řadou se určí jednou (ve světě) – dřív se počítalo ze zbylých dárků a skákalo po 19 px
      const A = NV.anc[key + k] != null ? NV.anc[key + k] : (NV.anc[key + k] = (x0 + Math.min(x1, x0 + 4 * 38)) / 2 + dist);
      return { k, o: key, c: { ax: A - dist, ay: by - 22, dir: "d" }, P: [[PX + 40, by - 24, Math.max(0, x1 + 20 - PX - 40), 48]] };
    }
    // rampouch: vždy vpravo vedle jeho těla (nad špičkou, kam se nedá letět)
    if (!D.obs) {
      const o = obs.find((q) => q.nv === "o" && !q.nvp && q.x > PX + 40);
      if (o) {
        const B = o.y + o.len / 2;
        return { k: "obs", o, c: { ax: o.x + 18, ay: Math.max(CEIL + 24, Math.min(B - 24, (CEIL + B) / 2)), dir: "l" }, P: [[o.x - 40, B, 80, GROUND - B]] };
      }
    }
    // komín: vždy vpravo vedle komínu pod vrškem, dva řádky; šipky na vršek
    if (!D.chim) {
      const o = obs.find((q) => q.nv === "c" && !q.nvp && q.x > PX + 20);
      if (o) {
        const T = o.y - o.len / 2;
        return { k: "chim", o, c: { ax: o.x + 33, ay: T + 32, dir: "l" }, P: [[o.x - 40, T - 80, 80, 80]], two: true, chev: [o.x, T - 12] };
      }
    }
    // měřič: vždy pod ním, dva řádky (vejde se vlevo od Santy)
    if (!D.met && NV.mt >= 0) return { k: "met", c: { ax: 58, ay: 80, dir: "u", fx: 8 }, P: null, two: true };
    // záchytný bod: pod obrázkem letěné pasáže (odsud se příště letí)
    if (NV.ck === 2 && !toasts.length) return { k: "ck", c: { ax: W / 2 - 110, ay: 57, dir: "u" }, P: null };
    return null;
  }
  // který štítek je na řadě (počítá se v kroku hry, aby náběh štítku běžel podle času letu)
  function nvLk() {
    const q = nvWhat(),
      k = q ? q.k : "";
    if (k !== NV.lk) {
      NV.lk = k;
      NV.l0 = NV.ft;
    }
  }
  function nvDraw() {
    NV.lr = NV.sr = NV.pr = null;
    NV.lo = false;
    if (paused || csOn()) return;
    let D = NV.d,
      sc = (cv.clientWidth || 960) / 960,
      s = Math.max(1, Math.min(1.4, 14.5 / sc / 17)),
      S = [PX - 48, y - 54, 86, 94]; // obrys Santy s pohonem a okrajem
    // K21 (oprava trhání): štítek, jehož krok skončil, nezmizí naráz – dobledne na svém místě (nvGhost)
    if (!nvAct()) {
      nvLeave(null);
      nvGhost(S);
      return;
    }
    // trajektorie u kroku 1: tenká čárkovaná čára, kam Santa poletí (drž = nahoru, pusť = dolů)
    if (!D.hold || !D.rel) {
      const dr = D.hold ? 1 : -1,
        ex = PX + 230,
        ey = Math.max(CEIL + 40, Math.min(GROUND - 40, y + dr * 110));
      g.save();
      g.setLineDash([2, 12]);
      g.lineDashOffset = isLowFx() ? 0 : -flame * 60;
      g.strokeStyle = "#FFD21F";
      g.lineWidth = 3;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(PX + 40, y);
      g.quadraticCurveTo(PX + 140, y, ex, ey);
      g.stroke();
      g.restore();
      g.save();
      g.translate(ex, ey);
      g.rotate(Math.atan2(ey - y, ex - PX - 140));
      g.fillStyle = "#FFD21F";
      g.beginPath();
      g.moveTo(9, 0);
      g.lineTo(-6, -7);
      g.lineTo(-6, 7);
      g.fill();
      g.restore();
    }
    const q = nvWhat();
    nvLeave(q);
    nvGhost(S);
    if (!q) return;
    if (q.k !== NV.lk) nvLk();
    // velikost se určí jednou při objevení štítku
    if (NV.fk !== q.k) {
      NV.fk = q.k;
      // Drž/Pusť: místo za Santou je úzké (210 px), písmo nejvýš 1,08× (na telefonu ~13 px)
      NV.fs = q.k === "hold" || q.k === "rel" ? Math.min(s, 1.08) : s;
    }
    s = NV.fs;
    NV.la = Math.min(1, (NV.ft - NV.l0) * NVG.inK);
    const L = nvLab(q.k, q.two ? nvSplit(q.txt || NVT[q.k]) : NVT[q.k], s),
      pl = nvPlace(L, q.c, s);
    if (!pl) return;
    NV.lr = pl.r;
    NV.sr = S;
    NV.pr = q.P;
    // zakryl by Santu: jen průhledný, nepřesouvá se
    NV.lo = nvHit(pl.r, S);
    if (NV.lo) NV.la = Math.min(NV.la, 0.35);
    NV.last = { k: q.k, o: q.o || q.k, L, pl, chev: q.chev, a: NV.la, d0: dist, y0: y, mv: q.k === "hold" || q.k === "rel" ? "s" : q.k === "met" || q.k === "ck" ? "" : "w", s };
    nvPaint(L, pl, q.chev, NV.la, s);
  }
  // K21 (oprava trhání návodu): štítek drží místo u své věci (pozice ve světě, ne podle zbylých dárků) a po splnění kroku
  // plynule zmizí (NVG.out s) – pořád u své věci: s krajinou ujíždí doleva, u Drž/Pusť se drží Santy.
  const NVG = { out: 0.45, inK: 4 };
  function nvLeave(q) {
    const P = NV.last;
    if (P && (!q || q.k !== P.k || (q.o || q.k) !== P.o)) {
      NV.gh = Object.assign({}, P, { t0: flame });
      NV.last = null;
    }
  }
  function nvGhost(S) {
    const G = NV.gh;
    if (!G) return;
    const u = (flame - G.t0) / NVG.out;
    if (u >= 1 || u < 0) {
      NV.gh = null;
      return;
    }
    const dx = G.mv === "w" ? G.d0 - dist : 0,
      dy = G.mv === "s" ? y - G.y0 : 0,
      pl = Object.assign({}, G.pl, { x: G.pl.x + dx, ax: G.pl.ax + dx, y: G.pl.y + dy, ay: G.pl.ay + dy });
    pl.r = [pl.x, pl.y - 2, G.L.w, G.L.h + 7];
    if (pl.x + G.L.w < 0) return;
    let a = G.a * (1 - u) * (1 - u);
    if (nvHit(pl.r, S)) a = Math.min(a, 0.35 * (1 - u));
    NV.ga = a;
    nvPaint(G.L, pl, G.chev && [G.chev[0] + dx, G.chev[1] + dy], a, G.s);
  }
  function nvPaint(L, pl, chev, la, s) {
    const q = { chev },
      bob = isLowFx() ? 0 : Math.sin(flame * 4) * 1.5,
      { x, dir, ax, ay } = pl,
      yy = pl.y + bob,
      tl = 9 * s,
      t8 = 8 * s;
    g.save();
    g.globalAlpha = la;
    const tail = (col, d) => {
      g.fillStyle = col;
      g.beginPath();
      if (dir === "r") g.moveTo(x + L.w - 2, ay - t8 + bob + d), g.lineTo(ax, ay + bob + d), g.lineTo(x + L.w - 2, ay + t8 + bob + d);
      else if (dir === "l") g.moveTo(x + 2, ay - t8 + bob + d), g.lineTo(ax, ay + bob + d), g.lineTo(x + 2, ay + t8 + bob + d);
      else if (dir === "d") g.moveTo(ax - t8, yy + L.h - 2 + d), g.lineTo(ax, yy + L.h + tl + d), g.lineTo(ax + t8, yy + L.h - 2 + d);
      else g.moveTo(ax - t8, yy + 2 + d), g.lineTo(ax, yy - tl + d), g.lineTo(ax + t8, yy + 2 + d);
      g.fill();
    };
    tail("#A9BEF0", 3);
    tail("#FFFFFF", 0);
    g.drawImage(L.c, x, yy, L.w, L.h + 3);
    if (q.chev) {
      const [cx, cy] = q.chev,
        b2 = isLowFx() ? 0 : Math.abs(Math.sin(flame * 4)) * 3;
      for (let i = 0; i < 2; i++) {
        const y2 = cy - 20 + i * 9 + b2;
        g.fillStyle = i ? "#FFD21F" : "#C28400";
        g.beginPath();
        g.moveTo(cx - 9, y2);
        g.lineTo(cx, y2 + 8);
        g.lineTo(cx + 9, y2);
        g.lineTo(cx + 9, y2 + 4);
        g.lineTo(cx, y2 + 12);
        g.lineTo(cx - 9, y2 + 4);
        g.fill();
      }
    }
    g.restore();
  }
  // tlačítko „Přeskočit návod“ pod pauzou (klepnutí na něj nepropadne do hry)
  const nvSk = document.createElement("button");
  nvSk.id = "nvSk";
  nvSk.textContent = NVT.skip;
  wrap.appendChild(nvSk);
  nvSk.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    nvOff();
    nvSk.classList.remove("on");
  });
  ["touchstart", "click"].forEach((n) => nvSk.addEventListener(n, (e) => e.stopPropagation()));
  setInterval(() => nvSk.classList.toggle("on", st === "play" && !paused && ov.style.display === "none" && nvAct() && !NV.d.obs && nFl <= 1 && !csOn()), 200);
  // <<< K19
  let dx = 0,
    dvx = 0,
    dvy = 0,
    rot = 0,
    drot = 0,
    npx = 0,
    npy = 0;
  let st = "menu",
    screen = "menu",
    hold = false,
    t = 0,
    dist = 0,
    pts = 0,
    gifts = 0,
    y = 300,
    vy = 0,
    obs = [],
    ckS = 1, // K36: řada čísel a poslední dva druhy městských překážek
    ckH = [],
    prs = [],
    balls = [],
    parts = [],
    pus = [],
    pops = [],
    rows = {},
    rowId = 0,
    nextObs = 700,
    nextBall = 30,
    nextPU = 12,
    deadT = 0,
    flame = 0,
    seed = 1;
  let sc = [],
    scEdge = 0,
    skyC = [
      [10, 18, 48],
      [36, 59, 107],
    ],
    fx = { aur: 0, fog: 0, star: 1, cl: 0, city: 0, ice: 0, storm: 0 };
  const ODP = { t: 0, D: 0.7, n: 0 }; // K102: odpočet po pauze (kód v 34)
  let maxT = +LS.get("xm-santa-maxt", 0) || 0,
    bestD = +LS.get("xm-santa-bestd", 0) || 0,
    bdp = LS.get("xm-santa-bdp", [0, 0, 0, 0]) || [0, 0, 0, 0],
    smI = +LS.get("xm-santa-sm", 0) || 0,
    paused = false,
    N = { row: 0, near: 0, pu: 0, smash: 0, del: 0 };
  const SM = [
    [5000, 25],
    [10000, 50],
    [20000, 100],
    [33000, 150],
    [51000, 300],
    [71000, 500],
    [93000, 800],
    [143000, 1200],
    [205000, 2000],
    [285000, 3000],
  ];
  // (krok 7: dřívější úkoly MT/MS a milníky skóre SM zrušeny; SM a smI zůstávají jen kvůli starým kódům uložení)
  let magT = 0,
    x2T = 0,
    sledT = 0,
    shield = false,
    invT = 0,
    S = { dist: 0, gift: 0, row: 0, near: 0, smash: 0, del: 0 },
    zone = 0,
    zoneT = 0;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const R = (a, b) => a + rnd() * (b - a);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const stars = [];
  for (let i = 0; i < 90; i++) stars.push([Math.random() * VW, VT + Math.random() * 330, Math.random() * 1.4 + 0.4]);
  const flakes = [],
    r4F = []; // K43 rok 4: zadní vrstva šikmého sněhu
  for (let i = 0; i < 130; i++)
    flakes.push([Math.random() * VW, VT + Math.random() * (VB - VT), Math.random() * 1.8 + 0.8, Math.random() * 40 + 30]);
  // 4 pasáže po 3 kapitolách. Kapitola trvá CHT s, pasáž PEND s.
  // look = vzhled krajiny (index do SKY, fillSc, GP a dalších kreslicích funkcí).
  const PAS = [
    { n: "Zasněžený les", c: ["Les", "Vesnice", "Vánice"], look: [0, 1, 2] },
    { n: "Velkoměsto", c: ["Předměstí", "Centrum", "Mrakodrapy"], look: [4, 4, 4] },
    { n: "Nad mraky", c: ["Oblaka", "Bouře", "Hvězdná noc"], look: [5, 5, 5] },
    { n: "Severní pól", c: ["Ledové kry", "Polární záře", "Santova dílna"], look: [3, 3, 6] },
  ];
  const CHT = 40,
    PEND = 120,
    ZN = PAS.flatMap((p) => p.c),
    ZT = [0, CHT, 2 * CHT],
    TEND = PEND,
    CM = [1, 1.25, 1.5, 2];
  const zoneAt = (tt) => Math.max(0, Math.min(2, Math.floor(tt / PE3()))); // K82: v Rudém měsíci úsek = 10 s
  let pas = 0,
    pasU = Math.max(0, Math.min(4, +LS.get("xm-santa-pas", 0) || 0)),
    pasSel = Math.min(pasU, 3),
    zi = 0,
    passDone = false;
