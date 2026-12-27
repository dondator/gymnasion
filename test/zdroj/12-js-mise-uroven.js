  // =====================================================================================================
  // ===================== KROK 7: MISE ZA HVĚZDY, ÚROVEŇ HRÁČE, DENNÍ DÁREK, SÉRIE DNÍ, VÝKONY ==========
  // Mise dávají jen hvězdy, hvězdy plní úroveň hráče, nová úroveň dá dárky. Vždy 3 mise (lehká 1, střední 2,
  // těžká 3 hvězdy) + mise dne (5 hvězd, stejná pro všechny, mění se o půlnoci místního času).
  // Uložení (jeden objekt na oblast): xm-santa-k7ms (mise a profil hráče), xm-santa-k7lv (úroveň),
  // xm-santa-k7day (dny: série, denní dárek, nejvyšší viděné datum), xm-santa-k7ach (výkony).
  // Rozhraní pro kosmetiku a server: lvlGet(), streakGet(), achHas(id), ACH.
  const TXT7 = {
    ms: "Mise",
    dm: "Mise dne",
    one: " v jednom letu",
    sum: "celkem ",
    done: "Splněno",
    lvl: "Úroveň",
    lvlUp: "Nová úroveň",
    stars: "hvězd",
    rMs: "Mise",
    rLvl: "Nová úroveň",
    daily: "Denní dárek",
    dayN: "Den {n}",
    take: "Vyzvednout",
    taken: "Zítra další",
    streak: "Série dní",
    streakD: "Jeden vynechaný den sérii nezruší.",
    days: ["den", "dny", "dní"],
    card: "Profil",
    rec: "Rekord",
    far: "Nejdál",
    flights: "Letů",
    char: "Postava",
    frame: "Rámeček",
    title: "Titul",
    soon: "Brzy",
    close: "Zavřít",
    home: "Santa je doma",
    year: "Rok {n}",
  };
  Object.assign(AKP, {
    flame:
      '<path d="M12 1.2c1.2 4.3 6.8 6.6 6.8 13a6.8 6.8 0 0 1-13.6 0c0-3.4 1.7-5.4 3.4-6.8 0 2.2.9 3.6 2.3 4C10.4 7.8 10.9 4.4 12 1.2Z" fill="#F0303A"/><path d="M12 10.6c.7 2.2 3.4 3.3 3.4 6.2a3.4 3.4 0 0 1-6.8 0c0-1.8.9-2.7 1.8-3.4.1 1.1.6 1.7 1.1 1.8-.2-1.8 0-3.3.5-4.6Z" fill="#FFD21F"/>',
    time: '<rect x="9" y="1" width="6" height="3.2" rx="1.2" fill="#fff"/><circle cx="12" cy="13.5" r="9" fill="#fff"/><circle cx="12" cy="13.5" r="6.3" fill="#12276A"/><path d="M12 9.3v4.6l3.1 2" stroke="#FFD21F" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
    shield:
      '<path d="M12 1.5 21 5v6.5c0 5.5-4 9.5-9 11-5-1.5-9-5.5-9-11V5Z" fill="#3D8BFF"/><path d="M12 1.5 21 5v6.5c0 5.5-4 9.5-9 11Z" fill="#2364D6"/><path d="M7.5 12l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    // K11: ikona bonusu (blesk v kolečku) – stejná jako na konci měřiče bonusu za letu a u vylepšení Měřič bonusu
    bonus: '<circle cx="12" cy="12" r="10.5" fill="#FFD21F"/><path d="M13.6 4.6 7.6 13.3h3.9l-1.4 6.1 6-8.7h-3.9z" fill="#0C1B4D"/>',
    sled: '<rect x="4" y="6" width="13" height="7" rx="2" fill="#F0303A"/><rect x="4" y="6" width="13" height="2.6" rx="1.2" fill="#FFD21F"/><path d="M7 13v5M15 13v5" stroke="#fff" stroke-width="2.2"/><path d="M2 18h17.5a2.6 2.6 0 0 0 2.6-2.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
  });
  // ladění: násobky průměru hráče za jeden let (one) a souhrnně (sum) pro obtížnost 1–3
  const K7D = {
    one: [0, 0.22, 0.9, 1.45],
    sum: [0, 0.45, 2.2, 4.5],
    // lehká mise (K8): podíl průměru za let, souhrnně přes lety
    easy: 0.06,
    easyMin: 3,
    easyT: 15, // K45: dřív 5 (po krátkých letech se mise zmenšila na 5 s a splnila se skoro sama)
    easyTk: 0.15,
    tm: [0, 0.3, 1, 1.5],
    ema: 0.2,
    gift: [150, 200, 300, 400, 500, 700, 1500], // K25: dřív [50, 75, 100, 125, 150, 200, 500]
    dmStars: 5,
  };
  // potřeba hvězd z úrovně L na L+1 a odměna v dárcích za dosažení úrovně L
  const lvlNeed = (L) => Math.min(80, 20 + 5 * (L - 1));
  const lvlGift = (L) => Math.min(1000, 100 + 50 * (L - 1));
  // --- dny (místní datum). __t.k7day("YYYY-MM-DD") podstrčí dnešek pro zkoušky
  let k7Fake = null;
  const k7Ds = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const k7DN = (s) => {
    const p = String(s).split("-").map(Number);
    return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5);
  };
  const k7DS = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
  let K7Y = Object.assign({ mx: "", last: "", st: 0, best: 0, gift: "", gd: 0 }, LS.get("xm-santa-k7day", null) || {});
  const k7SaveY = () => LS.set("xm-santa-k7day", K7Y);
  // dnešek nikdy necouvne: posun hodin zpět drží poslední viděné datum, takže nic nejde dostat dvakrát
  function k7Today() {
    const r = k7Fake || k7Ds(new Date());
    if (r > K7Y.mx) {
      K7Y.mx = r;
      k7SaveY();
    }
    return K7Y.mx;
  }
  // série: dny po sobě s aspoň jedním letem; jeden vynechaný den ji nepřeruší
  function streakGet() {
    const td = k7Today(),
      gap = K7Y.last ? k7DN(td) - k7DN(K7Y.last) : 99,
      alive = gap <= 2;
    return { n: alive ? K7Y.st : 0, today: gap === 0, alive, best: K7Y.best || 0, next: gap === 0 ? K7Y.st : alive ? K7Y.st + 1 : 1 };
  }
  function k7Played() {
    const td = k7Today();
    if (K7Y.last === td) return;
    const s = streakGet();
    K7Y.st = s.next;
    K7Y.last = td;
    K7Y.best = Math.max(K7Y.best || 0, K7Y.st);
    k7SaveY();
  }
  // --- denní dárek: 7denní cyklus podle série (den 7 velký)
  const k7GiftDay = () => ((Math.max(1, streakGet().next) - 1) % 7) + 1;
  const k7GiftReady = () => unl().shop && K7Y.gift !== k7Today();
  function k7GiftTake() {
    if (!k7GiftReady()) return 0;
    const d = k7GiftDay(),
      amt = K7D.gift[d - 1];
    K7Y.gift = k7Today();
    K7Y.gd = d;
    k7SaveY();
    bank += amt;
    LS.set("xm-santa-bank", bank);
    PEN.ev({ k: "denni", d, den: K7Y.gift, e: amt }); // K30: server zaplatí jednou za den (den série podle svých letů)
    return amt;
  }
  // --- úroveň hráče
  let K7L = Object.assign({ lvl: 1, st: 0, tot: 0 }, LS.get("xm-santa-k7lv", null) || {});
  const lvlGet = () => ({ lvl: K7L.lvl, stars: K7L.st, need: lvlNeed(K7L.lvl), tot: K7L.tot });
  // přidá hvězdy; vrací seznam nových úrovní [{lvl, gifts}]
  function k7Stars(n) {
    const ups = [];
    K7L.st += n;
    K7L.tot += n;
    while (K7L.st >= lvlNeed(K7L.lvl)) {
      K7L.st -= lvlNeed(K7L.lvl);
      K7L.lvl++;
      ups.push({ lvl: K7L.lvl, gifts: lvlGift(K7L.lvl) });
    }
    LS.set("xm-santa-k7lv", K7L);
    return ups;
  }
  // --- výkony: od K12 jsou součástí medailí (blok K12: MEDS, achHas(id) se starými id, medFlag). achCheck zůstává kvůli volání.
  const achCheck = () => 0;
  // --- mise
  const k7Pl = (n, f) => (n === 1 ? f[0] : n >= 2 && n <= 4 ? f[1] : f[2]);
  // typy: ic = ikona, one/sum = text za jeden let / souhrnně, d = obtížnosti, f = jen jeden let
  const K7T = {
    g: { ic: "gift", w: (n) => n + " " + k7Pl(n, ["dárek", "dárky", "dárků"]), v: "Seber" },
    row: { ic: "row", w: (n) => n + " " + k7Pl(n, ["celou řadu", "celé řady", "celých řad"]), v: "Seber" },
    del: { ic: "chim", w: (n) => n + " " + k7Pl(n, ["dárek", "dárky", "dárků"]) + " do komínů", v: "Doruč" },
    near: { ic: "near", w: (n) => n + "× těsně", v: "Proleť" },
    pu: { ic: "bonus", w: (n) => n + " " + k7Pl(n, ["bonus", "bonusy", "bonusů"]), v: "Seber" },
    chs: { ic: "chim", f: 1, t: (n) => "Trefuj " + n + " " + k7Pl(n, ["komín", "komíny", "komínů"]) + " za sebou" },
    t: { ic: "time", f: 1, t: (n) => "Leť " + n + " s v kuse" },
    cl: { ic: "shield", f: 1, t: (n) => "Leť " + n + " s bez nárazu" },
    sec: { ic: "gate", f: 1, t: (n) => (n === 1 ? "Proleť celý úsek" : "Proleť " + n + " úseky") + " v jednom letu" },
    z: { ic: "pin", f: 1, t: (n) => "Doleť do úseku " + ZN[Math.min(11, n)] },
    sled: { ic: "sled", t: (n) => "Leť na saních" + (n > 1 ? " " + n + "×" : "") },
    // K8: čas letu souhrnně přes lety (jen lehká mise; přispěje každý let, i krátký bez dárků)
    tt: { ic: "time", w: (n) => n + " s", v: "Leť" },
  };
  // výchozí profil (průměr za let) podle nejdál odemčeného úseku; potom se učí z letů hráče
  const K7P0 = [
    { g: 70, row: 3.5, del: 3.5, near: 1.8, pu: 1.3, chs: 1.6, t: 55, cl: 50, sec: 0.7, sled: 0.06 },
    { g: 45, row: 2.8, del: 1.8, near: 1.4, pu: 0.8, chs: 1.2, t: 32, cl: 28, sec: 0.35, sled: 0.04 },
  ];
  const k7P0 = (u) => {
    const a = K7P0[0],
      b = K7P0[1],
      k = Math.min(1, u / 4),
      o = {};
    for (const q in a) o[q] = a[q] + (b[q] - a[q]) * k;
    return o;
  };
  let K7M = Object.assign({ m: [], pf: null, n: 0, dm: null, dmN: 0, fl: 0 }, LS.get("xm-santa-k7ms", null) || {});
  const k7SaveM = () => LS.set("xm-santa-k7ms", K7M);
  const k7Nice = (n) => (n <= 12 ? Math.round(n) : n <= 60 ? Math.round(n / 5) * 5 : n <= 300 ? Math.round(n / 10) * 10 : Math.round(n / 50) * 50);
  // pseudonáhoda mise z počítadla (aby se po obnovení stránky nic nezměnilo)
  const k7R = (i) => {
    let h = (i * 2654435761) >>> 0;
    h ^= h >>> 15;
    h = Math.imul(h, 2246822507) >>> 0;
    return (h >>> 0) / 4294967296;
  };
  function k7Gen(d, skip) {
    const P = K7M.pf || k7P0(secU),
      r = () => k7R(++K7M.n + 7919 * d);
    const C = [];
    const add = (k, s, n, w) => {
      if (skip.indexOf(k) < 0 && n >= 1) C.push({ k, s, n: k7Nice(n), w: w || 1 });
    };
    const one = K7D.one[d],
      sum = K7D.sum[d];
    // K8: lehká mise musí vyjít skoro každý let (i když čtvrtina letů skončí do 10 s): jen souhrnná přes lety
    // s malým cílem, nikdy „v jednom letu“ ani „leť N s v kuse“. Hlavně dárky (sbírají se pořád), ostatní jen
    // když se jich za let posbírá dost a dárky jsou zabrané jinou misí.
    if (d === 1) {
      // K45: nový cíl není nikdy menší než poslední splněný stejného druhu
      const eg = K7M.eg || {};
      // kdo za let sbírá málo dárků (časté lety bez dárku), dostane hlavně čas
      add("g", 0, Math.max(K7D.easyMin, eg.g || 0, P.g * K7D.easy), P.g >= 40 ? 1 : 0.3);
      add("tt", 0, Math.max(K7D.easyT, eg.tt || 0, P.t * K7D.easyTk), 1.5);
      // „tt“ je jen u lehké mise, takže je volná vždy (nikdy nekoliduje se střední ani těžkou)
    }
    for (const k of d === 1 ? [] : ["g", "row", "del", "near", "pu"]) {
      const mn = k === "g" ? 10 : 1;
      // lehká mise jen z toho, čeho hráč za let posbírá hodně (malé počty kolísají a lehká by nebyla jistá)
      if (d > 1 || k === "g" || P[k] * one >= 2) add(k, 1, Math.max(mn, P[k] * one), k === "g" ? 1.4 : 1);
      if (d > 1 || k === "g" || P[k] * sum >= 2) add(k, 0, Math.max(mn, P[k] * sum), d === 1 ? 1 : 0.8);
    }
    if (d > 1) add("t", 1, Math.max(12, P.t * K7D.tm[d]), 0.7);
    if (d > 1) {
      if (!(skip.indexOf("t") >= 0)) add("cl", 1, Math.max(20, P.cl * K7D.tm[d]), 0.5);
      add("chs", 1, Math.max(2, Math.round(P.chs * (d === 2 ? 1.2 : 1.9) + 0.4)), 0.7);
      // K16: v roce 2+ nejsou úseky – mise „proleť N úseků“ se tam nenabízí
      if (!k16NoSec() && P.sec * (d === 2 ? 1 : 0.4) < 0.75) add("sec", 1, d === 2 ? 1 : 2, 0.8);
    }
    let tw = 0;
    for (const c of C) tw += c.w;
    let x = r() * tw;
    for (const c of C) {
      x -= c.w;
      if (x <= 0) return { k: c.k, s: c.s, n: c.n, d, p: 0 };
    }
    const c = C[C.length - 1];
    return { k: c.k, s: c.s, n: c.n, d, p: 0 };
  }
  // K16: hráč hraje Další rok (bez úseků)
  const k16NoSec = () => yPick && yr >= 2;
  // typy, které se navzájem vylučují (dva podobné úkoly vedle sebe nejsou hezké)
  const k7Fam = (k) => (k === "t" || k === "cl" ? ["t", "cl"] : k === "del" || k === "chs" ? ["del", "chs"] : k === "z" || k === "sec" ? ["z", "sec"] : [k]);
  function k7Fix() {
    let ch = false;
    for (let d = 1; d <= 3; d++) {
      const m = K7M.m[d - 1];
      if (m && K7T[m.k] && m.d === d && !(m.k === "z" && (m.n <= secU || m.n > 11)) && !(m.k === "sec" && k16NoSec())) continue;
      const skip = [];
      for (const q of K7M.m) if (q && q !== m) skip.push(...k7Fam(q.k));
      K7M.m[d - 1] = k7Gen(d, skip);
      ch = true;
    }
    if (ch) k7SaveM();
  }
  // mise dne: stejná pro všechny podle data, odměna 5 hvězd
  const K7DM = [
    { k: "g", n: 150, t: "Seber dnes 150 dárků", ic: "gift" },
    { k: "del", n: 12, t: "Doruč dnes 12 dárků do komínů", ic: "chim" },
    { k: "near", n: 8, t: "Proleť dnes 8× těsně", ic: "near" },
    { k: "row", n: 8, t: "Seber dnes 8 celých řad", ic: "row" },
    { k: "pu", n: 5, t: "Seber dnes 5 bonusů", ic: "bonus" },
    { k: "fl", n: 6, t: "Odehraj dnes 6 letů", ic: "play" },
    { k: "t", n: 300, t: "Nalétej dnes 5 minut", ic: "time" },
  ];
  const k7DmPick = (ds) => {
    let h = 7;
    for (const c of ds) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h % K7DM.length;
  };
  function k7DmIdx(ds) {
    const i = k7DmPick(ds),
      y = k7DmPick(k7DS(k7DN(ds) - 1));
    return i === y ? (i + 1) % K7DM.length : i;
  }
  function k7Dm() {
    const td = k7Today();
    if (!K7M.dm || K7M.dm.d !== td) {
      K7M.dm = { d: td, i: k7DmIdx(td), p: 0, done: 0 };
      k7SaveM();
    }
    return K7M.dm;
  }
  const k7DmInfo = () => {
    const s = k7Dm();
    return Object.assign({}, K7DM[s.i], s);
  };
  // --- stav letu
  let k7F = null,
    k7Q = [];
  const k7F0 = () => ({ g: 0, row: 0, del: 0, chs: 0, near: 0, pu: 0, t: 0, cl: 0, clc: 0, sec: 0, sled: 0, smash: 0, z0: zi, zmax: zi, sl: 0, fl: 1 });
  function k7Start() {
    k7Fix();
    k7Dm();
    k7F = k7F0();
    k7Q = [];
    for (const m of K7M.m) m.fd = 0;
    medStart();
  }
  // náraz (pohlcený štítem, gadgetem nebo druhou šancí) přeruší „let bez nárazu“
  function k7Hit() {
    if (k7F) k7F.clc = 0;
  }
  const k7Val = (m, F) => (m.k === "z" ? (F.zmax >= m.n ? 1 : 0) : m.k === "sled" ? F.sled : m.k === "tt" ? Math.round(F.t) : F[m.k] || 0);
  const k7Prog = (m, F) => (m.k === "z" ? (F && F.zmax >= m.n ? m.n : 0) : (m.s ? 0 : m.p || 0) + (F ? k7Val(m, F) : 0));
  function k7Upd(dt) {
    const F = k7F;
    if (!F) return;
    F.g = gifts;
    F.row = N.row;
    F.del = N.del;
    F.near = N.near;
    F.pu = N.pu;
    F.smash = N.smash;
    F.chs = Math.max(F.chs, k5.chS);
    if (sledT > 0 && !F.sl) F.sled++;
    F.sl = sledT > 0 ? 1 : 0;
    if (dt) {
      F.t += dt;
      F.clc += dt;
      F.cl = Math.max(F.cl, F.clc);
    }
    if (!yMode) {
      const zz = st === "pdone" || st === "home" ? pas * 3 + 3 : zi;
      F.zmax = Math.max(F.zmax, zz);
      F.sec = Math.max(0, F.zmax - F.z0);
    }
    v92Step(dt); // K92: výzvy
  }
  // msCheck = volání ze hry (každý snímek letu a na konci kapitoly)
  function msCheck(dt) {
    if (!k7F || tScn || tJump || MER.on) return;
    k7Upd(dt);
    medFly(dt);
    const ms = unl().mise; // K63: dokud mise nejsou odemčené, neplní se
    for (const m of K7M.m)
      if (ms && !m.fd && k7Prog(m, k7F) >= m.n) {
        m.fd = 1;
        k7Q.push({ txt: k7Short(m), s: m.d, l: 2.4 });
      }
    const dm = K7M.dm;
    if (ms && dm && !dm.done && !dm.fd && dm.p + k7DmV(k7F) >= K7DM[dm.i].n) {
      dm.fd = 1;
      k7Q.push({ txt: TXT7.dm, s: K7D.dmStars, l: 2.4 });
    }
    if (dt && k7Q.length) {
      k7Q[0].l -= dt;
      if (k7Q[0].l <= 0) k7Q.shift();
    }
  }
  const k7DmV = (F) => (K7DM[K7M.dm.i].k === "fl" ? F.fl : F[K7DM[K7M.dm.i].k] || 0);
  // text mise (sh = krátký pro hlášku v letu)
  function k7Txt(m, sh) {
    const T = K7T[m.k];
    if (T.t) {
      const s = T.t(m.n);
      return sh ? s.replace(TXT7.one, "") : s;
    }
    return T.v + " " + (m.s || sh ? "" : TXT7.sum) + T.w(m.n) + (m.s && !sh ? TXT7.one : "");
  }
  const k7Short = (m) => k7Txt(m, 1);
  // konec letu: připíše postup, vymění splněné mise, přidá hvězdy; vrací souhrn pro obrazovku po letu
  function k7End() {
    const R = { done: [], stars: 0, dm: null, lv0: lvlGet(), ups: [], gifts: 0 };
    if (!k7F || tScn || tJump) {
      R.lv1 = R.lv0;
      return R;
    }
    msCheck(0);
    const F = k7F;
    k7F = null;
    R.F = F;
    K7M.fl = (K7M.fl || 0) + 1;
    const ms = unl().mise;
    for (let i = 0; i < 3; i++) {
      const m = K7M.m[i];
      if (!m || !ms) continue;
      if (!m.s && m.k !== "z") m.p = (m.p || 0) + k7Val(m, F);
      if (m.fd || k7Prog(m, null) >= m.n) {
        R.done.push({ txt: k7Txt(m), ic: K7T[m.k].ic, s: m.d, i });
        R.stars += m.d;
        if (m.d === 1 && !m.s) (K7M.eg = K7M.eg || {})[m.k] = Math.max(K7M.eg[m.k] || 0, m.n);
        K7M.m[i] = null;
      }
    }
    const dm = K7M.dm;
    if (ms && dm && !dm.done) {
      dm.p += k7DmV(F);
      if (dm.p >= K7DM[dm.i].n) {
        dm.done = 1;
        K7M.dmN = (K7M.dmN || 0) + 1;
        R.dm = { txt: K7DM[dm.i].t, s: K7D.dmStars };
        R.stars += K7D.dmStars;
      }
    }
    // profil hráče: klouzavý průměr za let (podle něj se staví nové mise)
    const P = K7M.pf || k7P0(secU),
      a = K7D.ema;
    for (const q in P) P[q] = P[q] * (1 - a) + (q === "sled" ? F.sled : F[q] || 0) * a;
    K7M.pf = P;
    for (const m of K7M.m) if (m) m.fd = 0;
    k7Fix();
    R.ups = R.stars ? k7Stars(R.stars) : [];
    R.gifts = R.ups.reduce((s, u) => s + u.gifts, 0);
    R.lv1 = lvlGet();
    k7Played();
    achCheck();
    k7SaveM();
    return R;
  }
  // --- v letu: mise vpravo nahoře (3 malé ukazatele) a nejvýš jedna hláška o splnění pod ukazatelem kapitoly
  const K7I = {};
  function k7Img(k) {
    if (!K7I[k]) {
      const im = new Image();
      im.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" style="color:#fff">' + (AKP[k] || AKP.star) + "</svg>");
      K7I[k] = im;
    }
    return K7I[k];
  }
  // K56: obrázek ze SVG prohlížeč při každém nakreslení počítá znovu; stojící se proto jednou překreslí do plátna (na stejný zlomek
  // bodu, takže vypadá stejně) a dál se jen kopíruje. Když se hýbe nebo je zvětšený animací, kreslí se rovnou.
  const SVGC = new Map();
  function svgDraw(im, x, y, w, h) {
    if (!im.complete || !im.width) return;
    const m = g.getTransform(),
      X = m.a * x + m.e,
      Y = m.d * y + m.f,
      px = Math.floor(X),
      py = Math.floor(Y),
      k = [X, Y, m.a, w].map((v) => v.toFixed(2)).join();
    let c = SVGC.get(im);
    if (m.b || m.c || !c || c.k !== k) {
      g.drawImage(im, x, y, w, h);
      if (m.b || m.c) return;
      if (!c) SVGC.set(im, (c = {}));
      c.n = c.k0 === k ? c.n + 1 : 0;
      c.k0 = k;
      if (c.n < 3) return;
      const q = c.q || (c.q = document.createElement("canvas"));
      q.width = Math.ceil(w * m.a) + 2;
      q.height = Math.ceil(h * m.d) + 2;
      q.getContext("2d").drawImage(im, X - px, Y - py, w * m.a, h * m.d);
      c.k = k;
      return;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(c.q, px, py);
    g.setTransform(m);
  }
  function k7Star(x, yy, r, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.45 : r;
      p.push(x + Math.cos(a) * q, yy + Math.sin(a) * q);
    }
    akPoly(c, p);
  }
  // K56: hláška, která se posouvá (nad ní přibyla nebo zmizela jiná), doklouže na nové místo; dřív v jednom snímku skočila o 27 px
  function toastY(q, ty) {
    q.yS = q.yS == null ? ty : q.yS + (ty - q.yS) * Math.min(1, Math.max(0, flame - q.yF) * 12);
    q.yF = flame;
    return q.yS;
  }
  // K62: za letu žádné ukazatele misí (jsou v pauze). Splněná mise, mise dne a nová medaile = karta vlevo od pauzy: najede shora, 2,4 s
  // je vidět a odjede. Pevná šířka: nahoře nadpis a odměna, pod nimi text (zmenší se nejvýš na 13). Méně efektů: jen prolnutí.
  const MSC = { x: 640, w: 236, y: 13, h: 48, L: 2.4, a: 0.28 };
  function mskDraw() {
    const q = k7Q[0];
    if (!q || !k7F) return;
    const M = MSC,
      a = Math.max(0, Math.min(1, (M.L - q.l) / M.a, q.l / M.a)),
      e = 1 - Math.pow(1 - a, 3),
      low = isLowFx(),
      yy = M.y - (low ? 0 : (1 - e) * (M.h + M.y + 8)),
      dm = q.txt === TXT7.dm,
      hd = q.med ? "Nová medaile" : dm ? "Mise dne" : "Mise splněna",
      tx = q.med ? q.txt.replace(TXT12.nw + ": ", "") : dm ? "Splněno!" : q.txt,
      s = q.med ? "" : "+" + q.s,
      rw = q.med ? 0 : akTW(AKF.p, s) + 28,
      mw = M.w - 48 - 12;
    let f = 17;
    const F = (n) => "800 " + n + "px 'Baloo 2',Arial";
    while (f > 13 && akTW(F(f), tx) > mw) f -= 0.5;
    g.save();
    if (low) g.globalAlpha = a;
    akRR(q.med ? AK.ydd : AK.grd, M.x, yy + 4, M.w, M.h, 15);
    akRR(q.med ? AK.y : AK.gr, M.x, yy, M.w, M.h, 15);
    akDot(AK.w, M.x + 25, yy + 24, 15);
    if (q.med) k7Star(M.x + 25, yy + 24.5, 10, AK.ydd);
    else {
      g.strokeStyle = AK.gr;
      g.lineWidth = 4.5;
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      g.moveTo(M.x + 18, yy + 24.5);
      g.lineTo(M.x + 23, yy + 29.5);
      g.lineTo(M.x + 32, yy + 18.5);
      g.stroke();
      g.lineCap = "butt";
    }
    g.textAlign = "left";
    g.fillStyle = q.med ? AK.sh : AK.w;
    g.font = F(13);
    g.fillText(hd, M.x + 48, yy + 18);
    g.font = F(f);
    g.fillText(tx, M.x + 48, yy + 37);
    if (s) {
      g.font = AKF.p;
      g.fillStyle = AK.y;
      g.fillText(s, M.x + M.w - rw, yy + 20);
      k7Star(M.x + M.w - 17, yy + 13.5, 8, AK.y);
    }
    g.restore();
  }
  // --- HTML: mise v menu, v pauze a po letu
  const msBar = (pr) => '<span class="ak-bar"><i style="width:' + Math.round(Math.max(0, Math.min(1, pr)) * 100) + '%"></i></span>',
    msRew = (n) => '<span class="ak-mr">' + ai("star") + n + "</span>";
  // mise dne: el = "div", nebo "button" s dalšími atributy (karta v menu)
  function k7DmH(el, at) {
    const D = k7DmInfo();
    return "<" + el + ' class="k7dm' + (D.done ? " done" : "") + (at || '"') + '><span class="k7dt">' + TXT7.dm + "</span>" + ai(D.done ? "check" : D.ic) + '<span class="ak-mt">' + D.t + "</span>" + msRew(K7D.dmStars) + msBar(D.done ? 1 : D.p / D.n) + "</" + el + ">";
  }
  function msHtml(dn) {
    k7Fix();
    const bar = msBar,
      rew = msRew;
    let h = '<div class="ak-ms k7ms">' + k7DmH("div") + '<div class="ak-mh">' + TXT7.ms + "</div>";
    for (let i = 0; i < 3; i++) {
      const q = (dn || []).find((x) => x.i === i),
        m = K7M.m[i];
      if (q) h += '<div class="ak-m done k7d">' + ai("check") + '<span class="ak-mt">' + q.txt + "</span>" + rew(q.s) + bar(1) + "</div>";
      else if (m) h += '<div class="ak-m k7l' + m.d + '">' + ai(K7T[m.k].ic) + '<span class="ak-mt">' + k7Txt(m) + "</span>" + rew(m.d) + bar(k7Prog(m, null) / m.n) + "</div>";
    }
    return h + "</div>";
  }
  // --- profil v menu: úroveň na avataru, série jako ohýnek, pruh hvězd, denní dárek
  const k7Lb = (L) => '<span class="k7lb">' + ai("star") + "<b>" + L + "</b></span>";
  const k7Fl = (n) => '<span class="k7fl">' + ai("flame") + "<b>" + n + "</b></span>";
  function k7LvBar(L, cls) {
    return '<span class="k7bar' + (cls || "") + '"><span class="ak-bar"><i style="width:' + Math.round((L.stars / L.need) * 100) + '%"></i></span></span>';
  }
  function k7Menu(L0) {
    const scr = ov.querySelector(".ak-menu, .ak-end");
    if (!scr || !unl().mise) return;
    achCheck();
    const L = L0 || lvlGet(),
      S = streakGet(),
      $ = (id) => document.getElementById(id);
    const lv = $("pfLvl"),
      sk = $("pfStreak"),
      dy = $("pfDaily"),
      rc = scr.querySelector(".ak-pn .ak-rec");
    if (lv) {
      lv.innerHTML = k7Lb(L.lvl);
      lv.hidden = false;
    }
    if (sk && S.n > 0) {
      sk.innerHTML = k7Fl(S.n);
      sk.hidden = false;
    }
    const pn = scr.querySelector(".ak-pn");
    if (pn) {
      if (rc) rc.remove();
      pn.insertAdjacentHTML("beforeend", '<div class="k7pb">' + k7LvBar(L) + '<em class="k11pn">' + L.stars + "/" + L.need + "</em></div>");
    }
    if (dy) {
      dy.outerHTML = '<button class="ak-chip sq k7dy' + (k7GiftReady() ? " rdy" : "") + '" id="pfDaily" aria-label="' + TXT7.daily + '">' + ai("gift") + (k7GiftReady() ? '<i class="ak-dot"></i>' : "") + "</button>";
      const b = $("pfDaily");
      b.addEventListener("pointerdown", (e) => e.stopPropagation());
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        k7DailyOpen();
      });
    }
    const pf = scr.querySelector(".ak-ava");
    const opn = (e) => {
      e.stopPropagation();
      k7CardOpen();
    };
    for (const el of [pf, pn])
      if (el) {
        el.classList.add("k7tap");
        el.addEventListener("pointerdown", (e) => e.stopPropagation());
        el.addEventListener("click", opn);
      }
  }
  // okno přes plochu (karta hráče, denní dárek); zavře se křížkem, klepnutím vedle nebo Esc
  function k7Win(inner, cls) {
    const old = ov.querySelector(".k7w");
    if (old) old.remove();
    const st0 = ov.querySelector(".ak-st");
    if (!st0) return null;
    st0.insertAdjacentHTML(
      "beforeend",
      '<div class="ak-pz ovl k7w"><div class="ak-pzp k7p ' + (cls || "") + '"><button class="svx" aria-label="' + TXT7.close + '">' + ai("x") + "</button>" + inner + "</div></div>",
    );
    const w = st0.querySelector(".k7w");
    w.addEventListener("pointerdown", (e) => e.stopPropagation());
    w.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target === w || e.target.closest(".svx")) w.remove();
    });
    return w;
  }
  // K27: vlastní karta ve vzhledu karty cizího hráče (N8U.cardHtml) + dole Rámeček, Titul, Statistiky.
  // Místní hodnoty hned; místo v Celkem, výhry, Rudý měsíc a cedulky ze serveru (nr_karta, poslední odpověď v N8.st().myCard).
  function k7MyCard() {
    const L = lvlGet(),
      S8 = N8.st(),
      I = (N8.on() && S8.info) || {};
    let look = null;
    try { const o = loadout(); look = JSON.stringify({ c: o.char, cv: o.cv, p: o.pack, pv: o.pv }); } catch (e) {}
    return Object.assign({}, S8.myCard || {}, {
      jmeno: GU.name || "",
      look,
      lp: L.need > 0 ? Math.max(0, Math.min(100, Math.round((L.stars / L.need) * 100))) : 0,
      ramecek: I.ramecek || null,
      titul: I.titul || null,
      serie: streakGet().n,
      lvl: L.lvl,
      med: medCnt(),
      rekord: postupMy(),
      nejdal: k12Far(),
    });
  }
  function k7CardOpen(fresh) {
    const B = N8U.cardHtml(k7MyCard());
    const w = k7Win(
      B.html +
        '<div class="k7ft"><div class="k7slot" data-k="frame"><i></i><span>' +
        TXT7.frame +
        '</span></div><div class="k7slot" data-k="title"><i></i><span>' +
        TXT7.title +
        '</span></div><button class="ak-btn k12sb">' +
        ai("trophy") +
        TXT12.stat +
        "</button></div>",
      "k7card k7own n8cp",
    );
    if (!w) return;
    const P = w.querySelector(".k7p");
    N8U.cardWire(w, P, B.nn);
    // K12: Moje statistiky (vidí jen hráč sám)
    w.querySelector(".k12sb").addEventListener("click", (e) => {
      e.stopPropagation();
      statOpen();
    });
    if (N8.on()) N8.slots(w); // K20: výběr rámečku a titulu
    // údaje ze serveru: jednou za otevření, karta se překreslí jen když se něco změnilo
    if (!fresh && N8.on() && GU.name)
      N8.rpc("nr_karta", { p_jmeno: GU.name })
        .then((c) => {
          if (!c) return;
          const S8 = N8.st(),
            pick = (o) => JSON.stringify([o.misto, o.uspechy, o.rm, o.nej]),
            ch = !S8.myCard || pick(S8.myCard) !== pick(c);
          S8.myCard = c;
          if (ch && w.isConnected && !ov.querySelector(".n8ov")) k7CardOpen(true);
        })
        .catch(() => {});
  }
  // K8: hodnoty v dlaždicích karty se vždy vejdou celé (bez tří teček): nejdřív zalomit na 2 řádky, pak zmenšit písmo.
  // Měří se jednou při otevření okna (ne každý snímek).
  function k8FitTiles(w) {
    w.querySelectorAll(".k7s b").forEach((b) => {
      for (let f = 24; f >= 13; f--) {
        b.style.fontSize = f + "px";
        const lines = Math.round(b.scrollHeight / (f * 1.02));
        if (b.scrollWidth <= b.clientWidth + 1 && lines <= 2) break;
      }
    });
  }
  const tx2 = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, q) => (o && o[q] != null ? o[q] : ""));
  function k7DailyOpen() {
    const ready = k7GiftReady(),
      d = ready ? k7GiftDay() : K7Y.gd || 1,
      S = streakGet();
    let cal = "";
    for (let i = 1; i <= 7; i++)
      cal +=
        '<div class="k7day' +
        (i < d || (!ready && i === d) ? " got" : i === d ? " now" : "") +
        (i === 7 ? " big" : "") +
        '"><span>' +
        tx2(TXT7.dayN, { n: i }) +
        "</span>" +
        ai(i < d || (!ready && i === d) ? "check" : i === d ? "giftw" : "gift") +
        "<b>" +
        akN(K7D.gift[i - 1]) +
        "</b></div>";
    const w = k7Win(
      '<div class="ak-pzt">' +
        TXT7.daily +
        '</div><div class="k7cal">' +
        cal +
        '</div><div class="k7dyf">' +
        (S.n > 0 ? '<span class="k7sk">' + k7Fl(S.n) + "<span>" + TXT7.streakD + "</span></span>" : "") +
        '<button class="ak-btn main k7take"' +
        (ready ? "" : " disabled") +
        ">" +
        (ready ? ai("gift") + TXT7.take : TXT7.taken) +
        "</button></div>",
      "k7daily",
    );
    if (!w || !ready) return;
    const b = w.querySelector(".k7take");
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      if (b.disabled) return;
      const amt = k7GiftTake();
      if (!amt) return;
      SFX.play("claim");
      b.disabled = true;
      b.innerHTML = TXT7.taken;
      const now = w.querySelector(".k7day.now");
      if (now) {
        now.classList.remove("now");
        now.classList.add("got", "pop");
        now.querySelector(".ak-ic").outerHTML = ai("check");
      }
      const dot = document.querySelector("#pfDaily .ak-dot");
      document.querySelectorAll("#pfDaily").forEach((e) => e.classList.remove("rdy"));
      if (dot) dot.remove();
      const root = ov.querySelector(".ak-st");
      flyTo(root, now || b, 0.5, 0.5, lowFx ? 4 : 10, amt, 250, (a) => SK.add(a), "k14mf"); // K69: nad oknem
      setTimeout(() => {
        SK.set(bank);
        if (w.isConnected) w.remove();
        if (screen === "menu") mnRight(1); // K50: na místě dárku se ukáže Tvůj týden
      }, 2300);
    });
  }
  // --- obrazovka po letu: řádek misí, pruh úrovně, nová úroveň
  function k7EndRows(K, row) {
    if (!K) return "";
    let h = "";
    if (K.stars)
      h +=
        '<div class="ak-r k7rs' +
        (K.stars ? "" : " z") +
        '">' +
        ai("check") +
        "<span>" +
        TXT7.rMs +
        '</span><span class="ak-rv">' +
        (K.stars ? "+" + K.stars : "0") +
        ai("star") +
        "</span></div>";
    for (const u of K.ups) h += row("star", TXT7.rLvl, null, u.gifts).replace('class="ak-r', 'class="ak-r k7ru');
    return h;
  }
  // ===================== K11: obrazovka po letu – jen mise, které se letem pohnuly =====================
  // k11Pre() před k7End() zapamatuje postup misí a mise dne, k11Mv() po něm vybere ty, které se pohnuly:
  // splněné (i „v jednom letu“), souhrnné s přírůstkem a mise dne s přírůstkem. Mise „v jednom letu“ bez splnění
  // se nepočítá (postup se jí po letu nuluje, nic se nepohnulo).
  function k11Pre() {
    return {
      on: !!k7F && !tScn && !tJump,
      m: K7M.m.map((m) => m && { o: m, p: m.s ? 0 : m.p || 0 }),
      dm: K7M.dm ? { o: K7M.dm, p: K7M.dm.p || 0, done: !!K7M.dm.done } : null,
    };
  }
  function k11Mv(P, R) {
    const o = { m: [], dm: null };
    if (!P || !P.on || !R) return o;
    P.m.forEach((q, i) => {
      if (!q) return;
      const d = R.done.find((x) => x.i === i);
      if (d) o.m.push({ i, done: d, p0: q.p, n: q.o.n });
      else if (K7M.m[i] === q.o && !q.o.s && (q.o.p || 0) > q.p) o.m.push({ i, p0: q.p, p1: q.o.p, n: q.o.n, d: q.o.d, t: k7Txt(q.o), ic: K7T[q.o.k].ic });
    });
    const D = K7M.dm;
    if (P.dm && !P.dm.done && D === P.dm.o && (D.done || (D.p || 0) > P.dm.p))
      o.dm = { p0: P.dm.p, p1: D.p || 0, n: K7DM[D.i].n, done: !!D.done, t: K7DM[D.i].t, ic: K7DM[D.i].ic };
    return o;
  }
  // ===================== konec bloku K11 (mise po letu) =====================
  // starý systém úkolů (zrušen): kvůli načítání starých kódů uložení zůstává prázdný objekt
  let MS = { lv: {}, act: [] };
  const msFix = () => {};
  // ===================== konec bloku KROK 7 (logika) =====================
  function maxTg() {
    if (!maxT && bestD > 0) {
      let d = 0,
        tt = 0;
      while (d < bestD && tt < TEND) {
        d += baseV(tt) * 0.1;
        tt += 0.1;
      }
      maxT = tt;
      LS.set("xm-santa-maxt", maxT);
    }
    return maxT;
  }
  const TRP =
    '<svg class="trp" viewBox="0 0 24 24"><path d="M6 3h12v5a6 6 0 0 1-12 0z" fill="#fbbf24"/><path d="M6 5H3v2a4 4 0 0 0 4 4M18 5h3v2a4 4 0 0 1-4 4" fill="none" stroke="#fbbf24" stroke-width="2"/><path d="M10.5 14h3v3h-3zM7 19h10v2.5H7z" fill="#fbbf24"/></svg>';
  // nejlepší dosažený čas v každé pasáži (PEND = dokončeno)
  function pbtGet() {
    let a = LS.get("xm-santa-pbt", null);
    if (!Array.isArray(a) || a.length !== 4) {
      a = [0, 0, 0, 0];
      for (let i = 0; i < 4; i++) if (pasU > i) a[i] = PEND;
    }
    return a;
  }
  const PST = [
    // [obloha nahoře, obloha dole, akcent]
    ["#0b1f45", "#2b5c8a", "#9bd3ff"],
    ["#160f3a", "#55308a", "#f5a3ff"],
    ["#10215a", "#5571c4", "#dbe4ff"],
    ["#04262b", "#0f7a6e", "#8ff5d9"],
  ];
  // K18: ikony kapitol jako malé ploché scény se svou oblohou (les, velkoměsto, nad mraky, severní pól), čitelné i ve 44 px;
  // obdélník 64×60 se zaoblením 12, takže se dají položit na jakoukoli dlaždici
  const PIC = [
    '<rect width="64" height="60" rx="12" fill="#0A3550"/><path d="M0 30Q18 22 34 28T64 24V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#0E4A63"/><circle cx="48" cy="14" r="7.5" fill="#FFF1C2"/><path d="M43 19a7.5 7.5 0 0 0 12.4-7.6A7.5 7.5 0 0 1 43 19Z" fill="#F3E0A4"/><circle cx="46" cy="12" r="1.4" fill="#E6CF8C"/><circle cx="50.5" cy="16.5" r="1" fill="#E6CF8C"/><path d="M13 7.8L13.9 10.1L16.2 11L13.9 11.9L13 14.2L12.1 11.9L9.8 11L12.1 10.1Z" fill="#FFFFFF"/><path d="M27 4L27.6 5.4L29 6L27.6 6.6L27 8L26.4 6.6L25 6L26.4 5.4Z" fill="#A9BEF0"/><circle cx="34" cy="15" r="0.9" fill="#FFFFFF"/><circle cx="6" cy="21" r="0.8" fill="#A9BEF0"/><circle cx="59" cy="27" r="0.9" fill="#A9BEF0"/><rect x="53.1" y="43.5" width="1.8" height="2.4" fill="#10556C"/><path d="M54 27L50.5 34.1L54 34.1L54 27Z" fill="#13617A"/><path d="M54 27L57.5 34.1L54 34.1L54 27Z" fill="#10556C"/><path d="M52.3 31.4L48.7 38.9L54 38.9L54 31.4Z" fill="#13617A"/><path d="M55.7 31.4L59.3 38.9L54 38.9L54 31.4Z" fill="#10556C"/><path d="M51.8 35.8L47 44L54 44L54 35.8Z" fill="#13617A"/><path d="M56.2 35.8L61 44L54 44L54 35.8Z" fill="#10556C"/><path d="M49.9 34.5Q52.1 32.2 53.3 33.7Q54.5 32 55.8 33.5Q56.8 32.7 58.1 34.5Q54 35.6 49.9 34.5Z" fill="#3E7F98"/><path d="M48.1 39.3Q51.1 37 52.9 38.4Q54.8 36.8 56.7 38.3Q58.3 37.5 59.9 39.3Q54 40.3 48.1 39.3Z" fill="#3E7F98"/><path d="M46.4 44.4Q50.2 42.1 52.6 43.5Q55.1 41.9 57.5 43.4Q59.6 42.6 61.6 44.4Q54 45.4 46.4 44.4Z" fill="#3E7F98"/><path d="M54 26.5L55.3 29.7Q54 28.9 52.7 29.7Z" fill="#3E7F98"/><rect x="7.2" y="43.5" width="1.6" height="2.1" fill="#10556C"/><path d="M8 29L5 35.3L8 35.3L8 29Z" fill="#13617A"/><path d="M8 29L11 35.3L8 35.3L8 29Z" fill="#10556C"/><path d="M6.5 32.9L3.4 39.5L8 39.5L8 32.9Z" fill="#13617A"/><path d="M9.5 32.9L12.6 39.5L8 39.5L8 32.9Z" fill="#10556C"/><path d="M6.1 36.8L2 44L8 44L8 36.8Z" fill="#13617A"/><path d="M9.9 36.8L14 44L8 44L8 36.8Z" fill="#10556C"/><path d="M4.4 35.7Q6.4 33.6 7.4 34.9Q8.5 33.4 9.5 34.8Q10.4 34 11.6 35.7Q8 36.6 4.4 35.7Z" fill="#3E7F98"/><path d="M2.8 39.9Q5.5 37.8 7.1 39.1Q8.7 37.6 10.3 39Q11.6 38.2 13.2 39.9Q8 40.8 2.8 39.9Z" fill="#3E7F98"/><path d="M1.4 44.4Q4.7 42.3 6.8 43.6Q8.9 42.1 11 43.5Q12.8 42.7 14.6 44.4Q8 45.3 1.4 44.4Z" fill="#3E7F98"/><path d="M8 28.5L9.1 31.4Q8 30.7 6.9 31.4Z" fill="#3E7F98"/><rect x="39.7" y="47.5" width="2.6" height="3.1" fill="#5B3A29"/><path d="M41 26L36 35.2L41 35.2L41 26Z" fill="#1F9375"/><path d="M41 26L46 35.2L41 35.2L41 26Z" fill="#11665B"/><path d="M38.6 31.7L33.4 41.4L41 41.4L41 31.7Z" fill="#1F9375"/><path d="M43.4 31.7L48.6 41.4L41 41.4L41 31.7Z" fill="#11665B"/><path d="M37.8 37.4L31 48L41 48L41 37.4Z" fill="#1F9375"/><path d="M44.2 37.4L51 48L41 48L41 37.4Z" fill="#11665B"/><path d="M35.4 35.6Q38.3 32.8 40 34.6Q41.8 32.5 43.5 34.5Q45 33.4 46.6 35.6Q41 37.1 35.4 35.6Z" fill="#FFFFFF"/><path d="M32.8 41.8Q36.8 38.9 39.5 40.8Q42.1 38.6 44.8 40.6Q47.1 39.6 49.2 41.8Q41 43.2 32.8 41.8Z" fill="#FFFFFF"/><path d="M30.4 48.4Q35.5 45.5 39 47.4Q42.5 45.2 46 47.2Q49 46.2 51.6 48.4Q41 49.8 30.4 48.4Z" fill="#FFFFFF"/><path d="M41 25.5L42.9 29.5Q41 28.5 39.1 29.5Z" fill="#FFFFFF"/><rect x="21.1" y="46.5" width="3.9" height="5" fill="#5B3A29"/><path d="M23 11L15.5 26.1L23 26.1L23 11Z" fill="#22A37E"/><path d="M23 11L30.5 26.1L23 26.1L23 11Z" fill="#137062"/><path d="M19.4 20.4L11.6 36.2L23 36.2L23 20.4Z" fill="#22A37E"/><path d="M26.6 20.4L34.4 36.2L23 36.2L23 20.4Z" fill="#137062"/><path d="M18.2 29.7L8 47L23 47L23 29.7Z" fill="#22A37E"/><path d="M27.8 29.7L38 47L23 47L23 29.7Z" fill="#137062"/><path d="M14.9 26.5Q18.9 22.1 21.5 25.1Q24.1 21.6 26.8 24.9Q29 23.1 31.1 26.5Q23 29.1 14.9 26.5Z" fill="#FFFFFF"/><path d="M11 36.6Q16.7 32.2 20.7 35.2Q24.7 31.7 28.7 34.9Q32.1 33.2 35 36.6Q23 39.2 11 36.6Z" fill="#FFFFFF"/><path d="M7.4 47.4Q14.8 43 20 46Q25.3 42.5 30.5 45.7Q35 44 38.6 47.4Q23 50 7.4 47.4Z" fill="#FFFFFF"/><path d="M23 10.5L25.9 16.8Q23 15 20.2 16.8Z" fill="#FFFFFF"/><rect x="8.2" y="48.5" width="1.7" height="2" fill="#5B3A29"/><path d="M9 35L5.8 40.9L9 40.9L9 35Z" fill="#1F9375"/><path d="M9 35L12.3 40.9L9 40.9L9 35Z" fill="#11665B"/><path d="M7.4 38.6L4.1 44.8L9 44.8L9 38.6Z" fill="#1F9375"/><path d="M10.6 38.6L13.9 44.8L9 44.8L9 38.6Z" fill="#11665B"/><path d="M6.9 42.3L2.5 49L9 49L9 42.3Z" fill="#1F9375"/><path d="M11.1 42.3L15.5 49L9 49L9 42.3Z" fill="#11665B"/><path d="M5.2 41.3Q7.2 39.3 8.4 40.5Q9.5 39.1 10.6 40.4Q11.6 39.7 12.9 41.3Q9 42.1 5.2 41.3Z" fill="#FFFFFF"/><path d="M3.5 45.2Q6.3 43.2 8 44.4Q9.7 43 11.5 44.3Q13 43.6 14.5 45.2Q9 46 3.5 45.2Z" fill="#FFFFFF"/><path d="M1.9 49.4Q5.4 47.4 7.7 48.6Q10 47.2 12.3 48.5Q14.2 47.8 16.1 49.4Q9 50.2 1.9 49.4Z" fill="#FFFFFF"/><path d="M9 34.5L10.2 37.2Q9 36.6 7.8 37.2Z" fill="#FFFFFF"/><path d="M0 47Q10 42 22 46Q34 50 46 45Q56 42 64 46V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#D5E2FF"/><path d="M0 50Q14 46 28 50Q42 53 52 49Q59 47 64 49V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#FFFFFF"/><path d="M49 51Q53 49 57 51" stroke="#D5E2FF" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
    '<rect width="64" height="60" rx="12" fill="#173A9C"/><path d="M9 6.4L9.7 8.3L11.6 9L9.7 9.7L9 11.6L8.3 9.7L6.4 9L8.3 8.3Z" fill="#FFFFFF"/><circle cx="20" cy="5.5" r="0.9" fill="#FFFFFF"/><circle cx="52" cy="8" r="0.9" fill="#A9BEF0"/><path d="M57 15L57.6 16.4L59 17L57.6 17.6L57 19L56.4 17.6L55 17L56.4 16.4Z" fill="#A9BEF0"/><path d="M2 50V30h6v-4h5v8h4V24h6v26ZM40 50V28h5v-5h4v5h4v-9h7v31Z" fill="#2B5BE0"/><path d="M52 50V15h2.4v35Z" fill="#0B1B55"/><path d="M38 16.5h25v2H38Z" fill="#0B1B55"/><path d="M53.2 11L58 16.5h-9.6Z" fill="#0B1B55"/><path d="M41 18.5v8" stroke="#0B1B55" stroke-width="1"/><rect x="39.4" y="26.4" width="3.2" height="2.6" fill="#FFAE2B"/><circle cx="53.2" cy="10.6" r="1.3" fill="#F0303A"/><rect x="57.5" y="18.5" width="4.5" height="3.2" fill="#0B1B55"/><rect x="4" y="33" width="11" height="19" fill="#112766"/><rect x="12.8" y="33" width="2.2" height="19" fill="#050F36" opacity=".55"/><rect x="3.4" y="31.6" width="12.2" height="2" rx="1" fill="#FFFFFF"/><rect x="6" y="36.5" width="2.4" height="2.6" fill="#FFAE2B"/><rect x="9.9" y="36.5" width="2.4" height="2.6" fill="#FFD21F"/><rect x="6" y="41.1" width="2.4" height="2.6" fill="#27439A"/><rect x="9.9" y="41.1" width="2.4" height="2.6" fill="#FFAE2B"/><rect x="6" y="45.7" width="2.4" height="2.6" fill="#FFD21F"/><rect x="14" y="20" width="13" height="32" fill="#0B1B55"/><rect x="24.8" y="20" width="2.2" height="32" fill="#050F36" opacity=".55"/><rect x="13.4" y="18.6" width="14.2" height="2" rx="1" fill="#FFFFFF"/><rect x="16" y="23.5" width="2.4" height="2.6" fill="#FFD21F"/><rect x="16" y="28.1" width="2.4" height="2.6" fill="#FFAE2B"/><rect x="19.9" y="28.1" width="2.4" height="2.6" fill="#FFD21F"/><rect x="19.9" y="32.7" width="2.4" height="2.6" fill="#FFD21F"/><rect x="16" y="37.3" width="2.4" height="2.6" fill="#FFD21F"/><rect x="16" y="41.9" width="2.4" height="2.6" fill="#FFD21F"/><rect x="19.9" y="41.9" width="2.4" height="2.6" fill="#27439A"/><rect x="16" y="46.5" width="2.4" height="2.6" fill="#FFAE2B"/><rect x="19.9" y="46.5" width="2.4" height="2.6" fill="#FFD21F"/><rect x="27" y="10" width="11" height="42" fill="#112766"/><rect x="35.8" y="10" width="2.2" height="42" fill="#050F36" opacity=".55"/><rect x="26.4" y="8.6" width="12.2" height="2" rx="1" fill="#FFFFFF"/><rect x="29" y="13.5" width="2.4" height="2.6" fill="#FFD21F"/><rect x="32.9" y="13.5" width="2.4" height="2.6" fill="#27439A"/><rect x="32.9" y="18.1" width="2.4" height="2.6" fill="#FFD21F"/><rect x="29" y="22.7" width="2.4" height="2.6" fill="#27439A"/><rect x="32.9" y="22.7" width="2.4" height="2.6" fill="#FFAE2B"/><rect x="29" y="27.3" width="2.4" height="2.6" fill="#FFD21F"/><rect x="32.9" y="27.3" width="2.4" height="2.6" fill="#27439A"/><rect x="29" y="31.9" width="2.4" height="2.6" fill="#FFAE2B"/><rect x="32.9" y="31.9" width="2.4" height="2.6" fill="#FFD21F"/><rect x="32.9" y="36.5" width="2.4" height="2.6" fill="#FFD21F"/><rect x="29" y="41.1" width="2.4" height="2.6" fill="#FFD21F"/><rect x="29" y="45.7" width="2.4" height="2.6" fill="#FFD21F"/><rect x="32.9" y="45.7" width="2.4" height="2.6" fill="#27439A"/><rect x="38" y="26" width="12" height="26" fill="#0B1B55"/><rect x="47.8" y="26" width="2.2" height="26" fill="#050F36" opacity=".55"/><rect x="37.4" y="24.6" width="13.2" height="2" rx="1" fill="#FFFFFF"/><rect x="40" y="29.5" width="2.4" height="2.6" fill="#FFAE2B"/><rect x="43.9" y="29.5" width="2.4" height="2.6" fill="#FFD21F"/><rect x="40" y="34.1" width="2.4" height="2.6" fill="#27439A"/><rect x="43.9" y="34.1" width="2.4" height="2.6" fill="#FFAE2B"/><rect x="40" y="38.7" width="2.4" height="2.6" fill="#FFD21F"/><rect x="40" y="43.3" width="2.4" height="2.6" fill="#FFAE2B"/><rect x="43.9" y="43.3" width="2.4" height="2.6" fill="#FFD21F"/><rect x="49" y="34" width="13" height="18" fill="#112766"/><rect x="59.8" y="34" width="2.2" height="18" fill="#050F36" opacity=".55"/><rect x="48.4" y="32.6" width="14.2" height="2" rx="1" fill="#FFFFFF"/><rect x="51" y="37.5" width="2.4" height="2.6" fill="#FFD21F"/><rect x="54.9" y="37.5" width="2.4" height="2.6" fill="#27439A"/><rect x="54.9" y="42.1" width="2.4" height="2.6" fill="#FFD21F"/><rect x="51" y="46.7" width="2.4" height="2.6" fill="#27439A"/><rect x="54.9" y="46.7" width="2.4" height="2.6" fill="#FFAE2B"/><rect x="32" y="1.5" width="1.4" height="8" fill="#0B1B55"/><circle cx="32.7" cy="2.6" r="1.6" fill="#F0303A"/><rect x="29.5" y="5.5" width="7" height="1.2" fill="#0B1B55"/><path d="M0 50Q16 47 32 49Q48 51 64 48V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#D5E2FF"/><path d="M0 53Q20 50 38 53Q52 55 64 52V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#FFFFFF"/>',
    '<rect width="64" height="60" rx="12" fill="#3F5BC0"/><path d="M0 22Q32 16 64 22V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#5874D0"/><path d="M10 7L10.8 9.2L13 10L10.8 10.8L10 13L9.2 10.8L7 10L9.2 9.2Z" fill="#FFFFFF"/><path d="M38 4L38.6 5.4L40 6L38.6 6.6L38 8L37.4 6.6L36 6L37.4 5.4Z" fill="#A9BEF0"/><circle cx="24" cy="14" r="0.9" fill="#FFFFFF"/><circle cx="58" cy="30" r="0.8" fill="#A9BEF0"/><circle cx="5" cy="27" r="0.8" fill="#A9BEF0"/><path d="M30 22.4L30.4 23.6L31.6 24L30.4 24.4L30 25.6L29.6 24.4L28.4 24L29.6 23.6Z" fill="#FFFFFF"/><circle cx="50" cy="14" r="9" fill="#FFF1C2"/><circle cx="54.5" cy="10.5" r="7.6" fill="#3F5BC0"/><circle cx="45.5" cy="17" r="1.1" fill="#E6CF8C"/><path d="M0 40Q6 34 13 38Q18 31 27 36Q33 30 41 35Q49 29 56 35Q61 33 64 36V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#A9BEF0"/><path d="M0 45Q8 39 16 43Q22 36 31 42Q39 37 46 42Q54 38 64 42V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#D5E2FF"/><path d="M0 50Q7 44 15 48Q22 42 31 47Q38 42 46 47Q55 43 64 47V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#FFFFFF"/><path d="M6 54Q14 52 22 54M36 55Q44 53 52 55" stroke="#D5E2FF" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M4 34a5.5 5.5 0 0 1 4.5-9 8 8 0 0 1 15-1.5 6 6 0 0 1 3.5 10.5Z" fill="#27439A"/><path d="M8 34a4.5 4.5 0 0 1 3.5-7" stroke="#5874D0" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M17.5 31.5l-5.5 10h5l-3.2 9.5 10-12.5h-5.5l3.4-7Z" fill="#FFD21F" stroke="#C28400" stroke-width="1.1" stroke-linejoin="round"/>',
    '<rect width="64" height="60" rx="12" fill="#071238"/><path d="M2 22Q12 8 24 15Q34 21 44 9Q52 2 62 8V15Q52 10 45 17Q34 28 23 21Q12 15 2 28Z" fill="#1FBF74"/><path d="M6 14Q16 4 26 10Q35 15 44 5Q48 2 54 3Q47 5 44 9Q34 21 24 15Q15 10 6 18Z" fill="#8FF5D9"/><circle cx="10" cy="34" r="0.9" fill="#FFFFFF"/><path d="M57 21.6L57.7 23.3L59.4 24L57.7 24.7L57 26.4L56.3 24.7L54.6 24L56.3 23.3Z" fill="#FFFFFF"/><circle cx="36" cy="30" r="0.8" fill="#A9BEF0"/><circle cx="4" cy="6" r="0.8" fill="#A9BEF0"/><rect x="16" y="35" width="28" height="16" fill="#C9432B"/><rect x="36" y="35" width="8" height="16" fill="#9C2A1B"/><path d="M17 39h26M17 43h26M17 47h26" stroke="#9C2A1B" stroke-width=".9"/><rect x="35" y="21" width="5" height="10" fill="#9C2A1B"/><rect x="34" y="19.5" width="7" height="3" rx="1.5" fill="#FFFFFF"/><path d="M11 37.5L30 21.5L49 37.5Z" fill="#7C1F14"/><path d="M14 36L30 22.5L46 36Z" fill="#9C2A1B"/><path d="M30 19.6L41.5 29.3Q39 31.5 37 29.6Q35 32.5 32.5 30Q30 33 27.5 30.2Q25 32.2 23 29.8Q20.5 31.5 18.5 29.3Z" fill="#FFFFFF"/><path d="M30 19.6L41.5 29.3Q39 31.5 37 29.6Q35 32.5 32.5 30Z" fill="#D5E2FF"/><path d="M10 37.3Q30 35.6 50 37.3Q50 39.6 47.5 39Q46 41 44 39.3Q30 40 16 39.3Q14 41 12.5 39.1Q10 39.6 10 37.3Z" fill="#FFFFFF"/><rect x="19" y="40" width="8" height="7" rx="1" fill="#FFD21F"/><path d="M23 40v7M19 43.5h8" stroke="#C9432B" stroke-width="1"/><rect x="18.5" y="47" width="9" height="1.4" rx=".7" fill="#FFFFFF"/><path d="M31 51V43.5a3 3 0 0 1 6 0V51Z" fill="#5B2A12"/><circle cx="35.6" cy="47.5" r=".7" fill="#FFD21F"/><rect x="52" y="30" width="3" height="21" fill="#FFFFFF"/><path d="M52 32.5l3-2.5v3l-3 2.5ZM52 38.5l3-2.5v3l-3 2.5ZM52 44.5l3-2.5v3l-3 2.5Z" fill="#F0303A"/><circle cx="53.5" cy="29" r="2.6" fill="#FFD21F"/><circle cx="52.7" cy="28.2" r=".8" fill="#FFFFFF"/><path d="M0 50Q12 47 24 50Q40 53 52 50Q58 48 64 50V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#D5E2FF"/><path d="M0 52Q14 49 28 52Q44 55 64 51V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#FFFFFF"/><path d="M8 50Q12 48 16 50" stroke="#D5E2FF" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
  ];
