  // ---------- OBCHOD ve stylu Arkáda (krok 4). Záložky: up = Vylepšení, one = Na let, gad = Gadgety,
  // char / rocket / trail = Postavy (pod jednou záložkou, s přepínačem Postavy / Pohony / Stopy).
  let tab = "up",
    pick = null,
    pickV = null,
    pvRaf = 0,
    upPick = "mag";
  // TI = ikona postavy pro mise (používá ji msHtml a mic); ikony obchodu jsou v SHI
  const TI = { char: '<circle cx="12" cy="7" r="4.5" fill="currentColor"/><path d="M3 22c0-6 4-9 9-9s9 3 9 9z" fill="currentColor"/>' };
  const SHI = {
    up: '<path d="M12 3l8 9h-5v9H9v-9H4z" fill="currentColor"/>',
    one: '<path d="M4 5l7 7-7 7zM12 5l7 7-7 7z" fill="currentColor"/>',
    gad: '<circle cx="10.5" cy="14" r="7.5" fill="currentColor"/><path d="M15 8l2.500-2.500M17.500 5.500c1-1 2-1.400 3-1.300" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    char: '<circle cx="12" cy="7" r="4.500" fill="currentColor"/><path d="M3 22c0-6 4-9 9-9s9 3 9 9z" fill="currentColor"/>',
    lock: '<path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.600"/><rect x="5" y="10" width="14" height="10" rx="2.500" fill="currentColor"/>',
    ok: '<path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>',
    head: '<path d="M3 5l8 7-8 7z" fill="#F0303A"/><path d="M12 5l8 7-8 7z" fill="#FFD21F"/>',
    sh: '<path d="M12 2l8 3v7c0 5-3.500 8-8 10-4.500-2-8-5-8-10V5z" fill="#2B5BE0"/><path d="M12 4.500l5.500 2v5.500c0 3.700-2.300 6-5.500 7.600z" fill="#3D8BFF"/><path d="M8 12l3 3 5-6" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',
    sh2: '<path d="M9 1.500l7 2.600v6c0 4.300-3 7-7 8.700-4-1.700-7-4.400-7-8.700v-6z" fill="#27439A"/><path d="M14 6l8 3v6.500c0 4-3 6.300-8 8-5-1.700-8-4-8-8V9z" fill="#2B5BE0"/><path d="M14 8.500l5.500 2v5c0 2.800-2 4.500-5.500 5.800z" fill="#3D8BFF"/><path d="M10.500 15l2.500 2.500 4.500-5" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const shSvg = (p, c) => '<svg viewBox="0 0 24 24"' + (c ? ' class="' + c + '"' : "") + ">" + p + "</svg>";
  const shTop = () => (tab === "rocket" || tab === "trail" ? "char" : tab);
  // zámek záložky: prázdný text = odemčeno
  const shLock = (tb) => {
    const u = unl();
    return !u.shop ? odTx("obchod") : tb === "char" && !u.chars ? odTx("postavy") : tb === "one" && !u.one ? odTx("naskok") : tb === "gad" && !u.gad ? odTx("gadgety") : "";
  };
  function shHead() {
    let h = '<div class="sh-top"><div class="sh-tabs">';
    for (const [c, n] of [
      ["up", obchNovy() ? TXT74.h : TXT4.tabUp],
      ["one", TXT4.tabOne],
      ["gad", TXT4.tabGad],
      ["char", obchNovy() ? TXT75.h : TXT4.tabChar],
    ]) {
      const lk = shLock(c),
        nx = odNx();
      // K63: ze zamčených záložek jen ta, která je na řadě
      if (lk && !(nx && { postavy: "char", naskok: "one", gadgety: "gad" }[nx.id] === c)) continue;
      h +=
        '<button class="sh-tab' +
        (c === shTop() ? " on" : "") +
        (lk ? " lk" : "") +
        '" data-t="' +
        c +
        '">' +
        shSvg(lk ? SHI.lock : SHI[c]) +
        n +
        (c === "up" && canUp() && shTop() !== "up" ? (obchNovy() ? '<i class="dlQ">' + dilN() + "</i>" : '<i class="sh-dot"></i>') : "") +
        "</button>";
    }
    return h + '</div><span class="sh-bal" id="shBal">' + gi() + "<b>" + bank + '</b></span><button class="sh-back" id="backB">' + TXT4.back + "</button></div>";
  }
  // tlačítko karty: cena / chybí / zámek s podmínkou / hotovo
  function shBtn(o) {
    // o: {cls, attr, price, lock, done, sub}
    if (o.lock) return '<button class="sh-buy lk"' + o.attr + ' aria-disabled="true">' + shSvg(SHI.lock) + "<span>" + o.lock + "</span></button>";
    if (o.done) return '<button class="sh-buy ' + (o.cls || "ok") + '"' + o.attr + ">" + o.done + "</button>";
    const can = o.price <= bank;
    return (
      '<button class="sh-buy' +
      (can ? "" : " no") +
      '"' +
      o.attr +
      (can ? "" : ' aria-disabled="true"') +
      "><span>" +
      (o.old > o.price ? "<s>" + o.old + "</s> " : "") +
      gi() +
      " " +
      o.price +
      "</span>" +
      (can ? "" : "<small>" + TXT4.miss + " " + (o.price - bank) + "</small>") +
      "</button>"
    );
  }
  const shShake = (b) => {
    b.classList.remove("sh-shk");
    void b.offsetWidth;
    b.classList.add("sh-shk");
  };
  function shUp(fx) {
    let h = '<div class="sh-body"><div class="sh-row">';
    const lk = shLock("up");
    for (const x of UPG) {
      const l = lv(x.id),
        m = l >= x.max,
        cc = m ? 0 : ucost(x, l);
      let cb = "";
      for (let i = 0; i < x.max; i++) cb += '<i class="' + (i < l ? "on" : "") + (fx === x.id && i === l - 1 ? " lit" : "") + '"></i>';
      h +=
        '<div class="sh-card sh-up' +
        (m ? " mx" : "") +
        (fx === x.id ? " pop" : "") +
        '" data-u="' +
        x.id +
        '"><span class="sh-ic">' +
        shSvg(UIC[x.id]) +
        '</span><b class="sh-nm">' +
        x.n +
        '</b><span class="sh-ds">' +
        x.d +
        '</span><span class="sh-lv">' +
        cb +
        '</span><span class="sh-val">' +
        x.v(l) +
        (m ? "" : "<em> › " + x.v(l + 1) + "</em>") +
        x.un +
        "</span>" +
        shBtn({ attr: ' data-u="' + x.id + '"', price: cc, lock: lk, done: m ? TXT4.max : "", cls: "mx" }) +
        "</div>";
    }
    return h + "</div></div>";
  }
  function shOne(fx) {
    const ih = oneInfo("head"),
      is = oneInfo("sh");
    const C = [
      // [klíč textu, ikona, druh, připraveno, cena, zámek, jde vrátit]
      ["head", SHI.head, "head", ih.n >= 1, ONEP.head, ih.lock, ih.n >= 1],
      ["sh", SHI.sh, "sh", is.n >= 1, ONEP.sh[0], is.n === 0 ? is.lock : shBlock() ? TXT4.noShield : "", is.n === 1],
      ["sh2", SHI.sh2, "sh", is.n >= 2, ONEP.sh[1], !unl().one ? odTx("naskok") : shBlock() ? TXT4.noShield : secU < 6 ? TXT4.lockCh3 : "", is.n === 2],
    ];
    let h = '<div class="sh-body sh-col"><div class="sh-row sh-row3">';
    for (const [k, ic, kind, rdy, price, lock, back] of C) {
      const wait = k === "sh2" && !lock && !rdy && is.n < 1; // druhý štít až po prvním
      h +=
        '<div class="sh-card sh-one' +
        (rdy ? " rdy" : "") +
        (fx === k ? " pop" : "") +
        '"><span class="sh-ic big">' +
        shSvg(ic) +
        '</span><b class="sh-nm">' +
        TXT4.one[k][0] +
        '</b><span class="sh-ds">' +
        TXT4.one[k][1] +
        "</span>" +
        (rdy
          ? '<span class="sh-rdy">' + shSvg(SHI.ok) + TXT4.ready + "</span>" + (back ? '<button class="sh-ret" data-ob="' + kind + '">' + TXT4.giveBack + "</button>" : '<span class="sh-ret0"></span>')
          : wait
            ? '<button class="sh-buy no" aria-disabled="true"><span>' + gi() + " " + price + "</span></button>"
            : shBtn({ attr: ' data-o="' + kind + '" data-k="' + k + '"', price, lock })) +
        "</div>";
    }
    return h + '</div><p class="sh-note">' + TXT4.oneNote + "</p></div>";
  }
  function shGad(fx) {
    const lk = shLock("gad");
    let h = '<div class="sh-body"><div class="sh-gg">';
    for (const x of GAD) {
      const o = gadOwn.indexOf(x.id) >= 0,
        on = gadHas(x.id);
      h +=
        '<div class="sh-card sh-gad' +
        (on ? " sel" : "") +
        (fx === x.id ? " pop" : "") +
        '"><span class="sh-gh"><span class="sh-ic">' +
        shSvg(GIC[x.id]) +
        '</span><b class="sh-nm">' +
        x.n +
        '</b></span><span class="sh-ds">' +
        x.d +
        "</span>" +
        shBtn({
          attr: ' data-g="' + x.id + '"',
          price: o ? x.p : NAB.cena("gad:" + x.id, x.p),
          old: x.p,
          lock: lk,
          done: on ? shSvg(SHI.ok) + TXT4.gadOn : o ? TXT4.gadUse : "",
          cls: on ? "ok" : "use",
        }) +
        "</div>";
    }
    return h + '<div class="sh-gnote">' + shSvg(SHI.gad) + "<span>" + TXT4.gadOne + "</span></div></div></div>";
  }
  // ---------- K17: karty a náhledy kosmetiky v obchodě (třídy sh-cd, k17-…). Texty v TXT17.
  const TXT17 = {
    lim: "Vánoce 2026",
    limTo: "V prodeji do 15. 1. 2027",
    old: "Starší kus",
    olds: "Starší kusy",
    pick: "Vybrat",
    sel: "Vybráno",
    gone: "Už se neprodává",
    auto: "Barvy ladí s postavou",
    // K92
    soon: "Brzy",
    buyV: "Koupit barvu",
    set: "Set: ",
  };
  // pořadí v mřížce: podle vzácnosti (běžná → legendární), v ní podle ceny, kusy za výkon na konci své vzácnosti;
  // dole starší kusy, které hráč vlastní
  // K65: barvy téhož Santy = jedna karta v obchodě s přepínačem barev v náhledu. Jen zobrazení: každá barva zůstává vlastním
  // kusem (id, cena, vlastnictví, server, sbírka i nabídka dne beze změny). Klíč = kus, pod kterým karta stojí.
  const K65G = { santa: { n: "Santa", k: [["santa", "#F0303A"], ["santaB", "#3D8BFF"], ["santaG", "#1FBF74"]] } };
  const k65Of = (cat, id) => (cat === "char" && Object.keys(K65G).find((q) => K65G[q].k.some((x) => x[0] === id))) || "";
  const k65Card = (cat, id) => k65Of(cat, id) || id; // id karty, na které kus v mřížce je
  function k17List(cat) {
    const L = SHOP[cat][1],
      g = (it) => ((it[5] || {}).old ? 1 : 0),
      a = (it) => ((it[5] || {}).ach ? 1 : 0),
      vis = L.filter((it) => {
        const m = it[5] || {};
        if (k65Card(cat, it[0]) !== it[0]) return false; // K65: další barva je v kartě první
        if (m.old) return own.indexOf(cat + ":" + it[0]) >= 0;
        if (m.lim) return k17LimOn() || has(cat, it[0]);
        return true;
      });
    return vis.slice().sort((p, q) => g(p) - g(q) || p[2] - q[2] || a(p) - a(q) || p[3] - q[3]);
  }
  // kusy za výkon, které hráč odemkl, se zapíšou mezi vlastněné (kód uložení, sbírka)
  function k17Sync() {
    let ch = 0;
    for (const c in SHOP)
      for (const it of SHOP[c][1]) {
        const m = it[5] || {};
        if (m.ach && k17Ach(m.ach) && own.indexOf(c + ":" + it[0]) < 0) {
          own.push(c + ":" + it[0]);
          ch = 1;
        }
      }
    if (ch) LS.set("xm-santa-own3", own);
  }
  // stav karty: "on" vybráno, "own" vlastní, "lk" zamčeno (za výkon), "buy" koupit, "gone" neprodává se
  function k17State(cat, id) {
    const m = k17M(cat, id);
    if (sel[cat] === id) return "on";
    if (has(cat, id)) return "own";
    if (m.ach) return "lk";
    if (m.k92 && !k92Srv(m.k92)) return "soon"; // K92: server tenhle kus ještě nezná
    return k17Sale(cat, id) ? "buy" : "gone";
  }
  // >>> K92 – BARVY POHONŮ V OBCHODĚ. Kolečka pod náhledem: výchozí barva, barvy ke koupi a starší barvy, které hráč má.
  // Klepnutí barvu ukáže na postavě; koupená se rovnou nasadí, nekoupenou koupí velké tlačítko (jen k pohonu, který hráč má).
  // k92Srv: nové pohony a barvy jdou koupit bez serveru, nebo když je jeho ceník zná (nr_pen_json → kv ≥ 2); jinak „Brzy“.
  // K96: kus s údajem k92: 3 potřebuje ceník kv ≥ 3 (mytické)
  const k92Srv = (v) => !PEN.srv() || ((PEN.st().W || {}).kv | 0) >= Math.max(2, v | 0);
  const k92Vs = (cat, id) => {
    const vs = vars(cat, id);
    return vs ? vs.filter((q) => !q[5] && (q === vs[0] || q[6] || own.indexOf("v:" + cat + ":" + id + ":" + q[0]) >= 0)) : [];
  };
  const k92Bg = (cat, q) => (q[3] === "rainbow" ? "conic-gradient(#ef4444,#fde047,#22c55e,#3b82f6,#a855f7,#ef4444)" : q[3]);
  // řada koleček; nekoupená barva má zámek
  const k92Sw = (cat, id, vo, vv) =>
    vo.length > 1
      ? '<div class="sh-vs">' +
        vo.map((q) => '<button class="sh-vb' + (q[0] === vv[0] ? " on" : "") + (hasV(cat, id, q[0]) ? "" : " lk") + '" data-v="' + q[0] + '" aria-label="' + q[1] + '"><i style="background:' + k92Bg(cat, q) + '">' + (hasV(cat, id, q[0]) ? "" : shSvg(SHI.lock)) + "</i></button>").join("") +
        "</div>"
      : "";
  // štítek setu u pohonu (Set: Rytíř) i u jeho postavy (Set: Dračí křídla)
  function k92SetTag(cat, id) {
    let n = "";
    if (cat === "rocket" && K92.SET[id]) n = item("char", K92.SET[id][0])[1];
    else if (cat === "char") for (const p in K92.SET) if (K92.SET[p][0] === id && K59.on("rocket", p)) n = item("rocket", p)[1];
    return n ? '<em class="k17x in k92s">' + TXT17.set + n + "</em>" : "";
  }
  // nákup barvy (hra hned, server potvrdí; odmítnutí vrátí stav serveru)
  function k92Buy(cat, id, v) {
    const q = (vars(cat, id) || []).find((x) => x[0] === v);
    if (!q || !q[6] || !has(cat, id) || hasV(cat, id, v) || !k92Srv() || bank < q[2]) return false;
    K92.prev[cat + ":" + id] = curV(cat, id);
    bank -= q[2];
    statSpend(q[2]);
    own.push("v:" + cat + ":" + id + ":" + v);
    PEN.buy("barva", cat + ":" + id + ":" + v, 0);
    return true;
  }
  // <<< K92
  const k17Tag = (it) => '<em class="k17r" style="--rc:' + RAR[it[2]][1] + '">' + RAR[it[2]][0] + "</em>";
  function shCard(cat, it) {
    const m = it[5] || {},
      G = K65G[k65Of(cat, it[0])], // K65: karta s barvami
      inG = (id) => (G ? G.k.some((x) => x[0] === id) : id === it[0]),
      s = G && inG(sel[cat]) ? "on" : k17State(cat, it[0]),
      pk = pick && pick[0] === cat && inG(pick[1]),
      vis = G ? (inG(sel[cat]) ? sel[cat] : pk ? pick[1] : it[0]) : it[0], // na kartě barva, kterou má hráč na sobě
      cn = s === "buy" ? NAB.cena(cat + ":" + it[0], it[3]) : it[3], // K51
      nb = cn < it[3] || (G && G.k.some((x) => NAB.cena(cat + ":" + x[0], 1e9) < 1e9));
    const foot =
      s === "on"
        ? '<small class="k17s on">' + shSvg(SHI.ok) + TXT17.sel + "</small>"
        : s === "own"
          ? '<small class="k17s own">' + TXT17.pick + "</small>"
          : s === "lk"
            ? '<small class="k17s lk">' + shSvg(SHI.lock) + "<span>" + K17.ACH[m.ach] + "</span></small>"
            : s === "gone" || s === "soon"
              ? '<small class="k17s lk"><span>' + (s === "soon" ? TXT17.soon : TXT17.gone) + "</span></small>"
              : '<small class="k17s buy' + (cn > bank ? " no" : "") + '">' + (nb ? "<s>" + akN(it[3]) + "</s>" : "") + gi() + " " + akN(cn) + "</small>";
    return (
      '<button class="sh-cd k17c' +
      (s === "on" ? " on" : "") +
      (pk ? " pk" : "") +
      (s === "lk" || s === "buy" || s === "gone" || s === "soon" ? " lock" : "") +
      '" data-i="' +
      it[0] +
      '" style="--rc:' +
      RAR[it[2]][1] +
      '">' +
      (nb ? '<em class="k17x nabK">−' + nabidkaDne().sleva + "\u00a0%</em>" : m.lim ? '<em class="k17x">' + TXT17.lim + "</em>" : m.old ? '<em class="k17x old">' + TXT17.old + "</em>" : "") +
      '<canvas width="96" height="84" data-c="' +
      cat +
      '" data-i="' +
      vis +
      '"></canvas>' +
      (G ? '<span class="k65d">' + G.k.map((x) => '<i style="background:' + x[1] + '"></i>').join("") + "</span>" : "") +
      "<b>" +
      (G ? G.n : it[1]) +
      "</b>" +
      k17Tag(it) +
      foot +
      "</button>"
    );
  }
  // měřítko velkého náhledu v obchodě: obrys kombinace se změří (několik fází plamene) a vměstná do plátna
  const K8PV = 1.72;
  const K17BB = new Map();
  function k17Box(L, o) {
    const key = JSON.stringify(L) + JSON.stringify(o);
    let b = K17BB.get(key);
    if (b) return b;
    const W = 360,
      cc = document.createElement("canvas");
    cc.width = cc.height = W;
    const x = cc.getContext("2d", { willReadFrequently: true }),
      f0 = flame;
    let x0 = W,
      y0 = W,
      x1 = -1,
      y1 = -1;
    try {
      for (const ph of [0.02, 0.1, 0.21, 0.33, 0.47, 0.56, 0.64, 0.79, 0.9]) {
        flame = ph;
        x.setTransform(1, 0, 0, 1, W / 2, W / 2);
        if (o.pk) pack(x, L, o);
        else figure(x, L, o);
      }
    } finally {
      flame = f0;
    }
    const d = x.getImageData(0, 0, W, W).data;
    for (let yy = 0; yy < W; yy++)
      for (let xx = 0; xx < W; xx++)
        if (d[(yy * W + xx) * 4 + 3] > 8) {
          if (xx < x0) x0 = xx;
          if (xx > x1) x1 = xx;
          if (yy < y0) y0 = yy;
          if (yy > y1) y1 = yy;
        }
    b = x1 < 0 ? { x0: -20, y0: -20, x1: 20, y1: 20 } : { x0: x0 - W / 2 - 1, y0: y0 - W / 2 - 1, x1: x1 - W / 2 + 2, y1: y1 - W / 2 + 2 };
    if (K17BB.size > 80) K17BB.clear();
    K17BB.set(key, b);
    return b;
  }
  // náhled kombinace (postava + pohon + stopa v pohybu); stopa se kreslí jen uvnitř plátna (okraj zůstane průhledný)
  const K17PV = { parts: [], key: "", t: 0 };
  function k17Combo(c, L, tr, o) {
    o = o || {};
    const x = c.getContext("2d"),
      w = c.width,
      h = c.height,
      fo = { sw: 2, flame: true, pv: 1 },
      b = k17Box(L, fo),
      bw = b.x1 - b.x0,
      bh = b.y1 - b.y0,
      k = Math.min(o.k || K8PV, (h - 16) / bh, (w * (o.fw || 0.62)) / bw),
      cx = o.right ? w - 10 - b.x1 * k - (o.dx || 0) : (w - (b.x0 + b.x1) * k) / 2, // obchod: náhled na střed políčka
      cy = (h - (b.y0 + b.y1) * k) / 2 + Math.sin(flame * 6) * 2;
    x.clearRect(0, 0, w, h);
    // částice stopy: vlastní seznam, vlastní náhoda (náhled nemění hru)
    const key = tr + JSON.stringify(L);
    if (K17PV.key !== key) {
      K17PV.key = key;
      K17PV.parts = [];
    }
    const pk = L.pack,
      hasFl = pk === "rk" || pk === "tanks" || (K17P[pk] === 1 && pk !== "prop"),
      em = { rk: [-26, 22], jet: [-24, 27], twin: [-27, 22], wing: [-26, 20], star: [-29, 21], comet: [-27, 27], prop: [-22, 10] }[pk] || (K59.at(pk) || {}).at || [-26, 22],
      sd = seed;
    seed = K17.cs;
    try {
      const dt = 1 / 30;
      for (const p of K17PV.parts) {
        p.x += (p.vx - 90) * dt;
        p.y += p.vy * dt;
        p.vy += (p.g == null ? 700 : p.g) * dt;
        p.l -= dt;
      }
      K17PV.parts = K17PV.parts.filter((p) => p.l > 0);
      if (K96W[pk]) {
        // K95: v náhledu mávají křídla podle času, poryv při každém mávnutí dolů
        const n = Math.floor((flame * 13.5) / (2 * Math.PI) + 0.4);
        if (n !== K17PV.wn) k95Mavnuti(pk, K17PV.parts, 0, 0);
        K17PV.wn = n;
      } else if (tr !== "none" && (tr !== "fire" || hasFl))
        for (let i = 0; i < 2; i++) {
          K17.fp = k92Tone(L).fl;
          K17.pa = k92Pal(L);
          const p = tr === "fire" ? mkTrail("fire", em[0], em[1]) : k17Trail(tr, em[0], em[1], L);
          p.x += R(-3, 3);
          K17.cs = seed;
          k95Dej(K17PV.parts, pk, () => p, 0, 0);
          seed = K17.cs;
        }
      if (K17PV.parts.length > 90) K17PV.parts.splice(0, K17PV.parts.length - 90);
    } finally {
      K17.cs = seed;
      seed = sd;
    }
    x.save();
    x.beginPath();
    x.rect(4, 4, w - 8, h - 8);
    x.clip();
    x.translate(cx, cy);
    x.scale(k, k);
    // bez průhlednosti (Arkáda): dohasínající částice se jen zmenšují
    for (const p of K17PV.parts) {
      const s2 = p.s * Math.max(0.2, Math.min(1, p.l * 2.5));
      x.fillStyle = p.c;
      if (shp(x, p, s2)) {
      } else if (p.sh === "o") {
        x.beginPath();
        x.arc(p.x, p.y, s2 / 2, 0, 7);
        x.fill();
      } else if (p.sh === "b") {
        x.strokeStyle = p.c;
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(p.x, p.y, s2 / 2, 0, 7);
        x.stroke();
      } else if (p.sh === "f") {
        x.beginPath();
        x.ellipse(p.x, p.y, s2 / 2, s2 / 5, p.l * 4, 0, 7);
        x.fill();
      } else if (p.sh === "*") {
        k17Star(x, p.c, p.x, p.y, s2, s2 * 0.4, 5, 0);
      } else x.fillRect(p.x - s2 / 2, p.y - s2 / 2, s2, s2);
    }
    x.restore();
    x.save();
    x.translate(cx, cy);
    x.scale(k, k);
    figure(x, L, fo);
    x.restore();
  }
  // malá karta: postava bez pohonu, pohon sám (barvy podle vybrané postavy), stopa jako vzorek částic
  function thumb(c, cat, id, big, v) {
    const x = c.getContext("2d"),
      w = c.width,
      h = c.height;
    const L = loadout();
    if (big) {
      // velký náhled = celá kombinace
      if (cat === "char") Object.assign(L, k17Fig(id, v || curV("char", id)));
      else if (cat === "rocket") {
        L.pack = id;
        L.pv = v || curV("rocket", id);
      }
      return k17Combo(c, L, cat === "trail" ? id : sel.trail);
    }
    x.clearRect(0, 0, w, h);
    x.save();
    if (cat === "char") {
      Object.assign(L, k17Fig(id, v || curV("char", id)));
      const o = { sw: 2, flame: false, pv: 1, noRocket: true },
        b = k17Box(L, o),
        k = Math.min(1.45, (h - 6) / (b.y1 - b.y0), (w - 8) / (b.x1 - b.x0));
      x.translate(w / 2 - ((b.x0 + b.x1) / 2) * k, h / 2 - ((b.y0 + b.y1) / 2) * k);
      x.scale(k, k);
      figure(x, L, o);
    } else if (cat === "rocket") {
      L.pack = id;
      L.pv = v || curV("rocket", id);
      const o = { flame: false, pv: 1, pk: 1 },
        b = k17Box(L, o),
        k = Math.min(1.9, (h - 8) / (b.y1 - b.y0), (w - 10) / (b.x1 - b.x0));
      x.translate(w / 2 - ((b.x0 + b.x1) / 2) * k, h / 2 - ((b.y0 + b.y1) / 2) * k);
      x.scale(k, k);
      pack(x, L, o);
    } else if (id === "none") {
      // K95 Bez stopy: přeškrtnuté kolečko
      x.strokeStyle = "#9CB4F0";
      x.lineWidth = h * 0.07;
      x.lineCap = "round";
      x.beginPath();
      x.arc(w / 2, h / 2, h * 0.27, 0, 7);
      x.moveTo(w / 2 - h * 0.19, h / 2 + h * 0.19);
      x.lineTo(w / 2 + h * 0.19, h / 2 - h * 0.19);
      x.stroke();
    } else {
      // vzorek stopy: šikmý pruh částic zprava nahoře doleva dolů
      const sd = seed;
      seed = id.length * 977 + id.charCodeAt(0);
      K17.fp = k92Tone(L).fl;
      K17.pa = k92Pal(L);
      const f0 = flame,
        n = id === "aur" ? 26 : 11;
      for (let i = 0; i < n; i++) {
        if (id === "aur") flame = f0 + i * 0.04;
        const px = w * 0.86 - i * ((w * 0.8) / n),
          py = id === "aur" ? h * 0.52 + Math.sin(i * 0.3) * 4 : h * 0.3 + i * ((h * 0.5) / n) + Math.sin(i * 2.1) * 5,
          p = id === "fire" ? mkTrail("fire", px, py) : k17Trail(id, px, py, L);
        flame = f0;
        x.fillStyle = p.c;
        const s2 = p.s * (p.sh === "a" ? 1 : 1.3) * (1 - i / (n * 2.4));
        if (shp(x, p, s2)) {
        } else if (p.sh === "o") {
          x.beginPath();
          x.arc(p.x, p.y, s2 / 2, 0, 7);
          x.fill();
        } else if (p.sh === "b") {
          x.strokeStyle = p.c;
          x.lineWidth = 1.5;
          x.beginPath();
          x.arc(p.x, p.y, s2 / 2, 0, 7);
          x.stroke();
        } else if (p.sh === "*") k17Star(x, p.c, p.x, p.y, s2, s2 * 0.4, 5, 0);
        else x.fillRect(p.x - s2 / 2, p.y - s2 / 2, s2, s2);
      }
      seed = sd;
    }
    x.restore();
  }
  function shCol() {
    const [n, m] = COL(),
      nx = Math.min(m, (colC + 1) * 3),
      pv = colC * 3;
    return (
      '<div class="sh-coll" title="Sbírka"><b>' +
      n +
      "/" +
      m +
      '</b><span class="sh-cbar"><i style="width:' +
      (n >= m ? 100 : Math.round(((n - pv) / (nx - pv)) * 100)) +
      '%"></i></span>' +
      (n >= m ? "" : "<em>+" + colRw(colC) + " " + gi() + "</em>") +
      "</div>"
    );
  }
  function shSkin() {
    if (shLock("char"))
      return '<div class="sh-body sh-col"><div class="sh-lockp">' + shSvg(SHI.lock) + "<b>" + shLock("char") + "</b></div></div>";
    k17Sync();
    if (!pick || pick[0] !== tab) {
      pick = [tab, sel[tab]];
      pickV = curV(tab, sel[tab]);
    }
    const cat = pick[0],
      id = pick[1],
      it = item(cat, id),
      m = it[5] || {},
      o = has(cat, id),
      vs = vars(cat, id),
      vv = vs ? vs.find((q) => q[0] === pickV) || vs[0] : null,
      on = sel[cat] === id && (!vs || curV(cat, id) === vv[0]);
    // K92: kolečka barev pohonu (výchozí, ke koupi, starší koupené); u postav jen dřív koupené barvy (K17)
    const vo = k92Vs(cat, id),
      bv = o && vv && !hasV(cat, id, vv[0]); // prohlíží si barvu, kterou nemá
    const sw = vo.length > 1 && (o || cat === "rocket") ? k92Sw(cat, id, vo, vv) + '<div class="sh-vn">' + vv[1] + "</div>" : "";
    const st = on ? "on" : bv ? "bv" : o ? "own" : m.ach ? "lk" : m.k92 && !k92Srv(m.k92) ? "soon" : k17Sale(cat, id) ? "buy" : "gone",
      cn = bv ? vv[2] : o ? it[3] : NAB.cena(cat + ":" + id, it[3]), // K51: cena po slevě
      pr = (!bv && cn < it[3] ? "<s>" + akN(it[3]) + "</s> " : "") + gi() + " " + akN(cn),
      miss = cn - bank,
      note = m.lim && st === "buy" ? '<div class="sh-vn k17lt">' + TXT17.limTo + "</div>" : cat === "trail" && K96W[sel.rocket] && id !== "none" ? '<div class="sh-vn">Křídla mají vlastní efekt, stopa u nich není vidět</div>' : cat === "trail" && !m.leg && !m.pev ? '<div class="sh-vn">' + TXT17.auto + "</div>" : "";
    let h =
      '<div class="sh-body"><div class="sh-pv"><div class="sh-pod"><canvas id="pv" width="300" height="242"></canvas>' +
      (cat === "char" && k65Of(cat, id)
        ? '<div class="k65v">' + K65G[k65Of(cat, id)].k.map((x) => '<button class="k65b' + (x[0] === id ? " on" : "") + '" data-i="' + x[0] + '" aria-label="' + item(cat, x[0])[1] + '"><i style="background:' + x[1] + '">' + (has(cat, x[0]) ? "" : shSvg(SHI.lock)) + "</i></button>").join("") + "</div>"
        : "") +
      '</div><b class="sh-pn">' +
      it[1] +
      '</b><div class="k17tg">' +
      k17Tag(it) +
      (m.lim ? '<em class="k17x in">' + TXT17.lim + "</em>" : m.old ? '<em class="k17x in old">' + TXT17.old + "</em>" : "") +
      k92SetTag(cat, id) +
      "</div>" +
      sw +
      note +
      (st === "on"
        ? '<button class="sh-buy ok sh-act" disabled>' + shSvg(SHI.ok) + TXT17.sel + "</button>"
        : st === "own"
          ? '<button class="sh-buy sh-act" id="actB">' + TXT17.pick + "</button>"
          : st === "lk"
            ? '<button class="sh-buy lk sh-act" disabled>' + shSvg(SHI.lock) + "<span>" + K17.ACH[m.ach] + "</span></button>"
            : st === "gone" || st === "soon" || (bv && !k92Srv())
              ? '<button class="sh-buy lk sh-act" disabled><span>' + (st === "gone" ? TXT17.gone : TXT17.soon) + "</span></button>"
              : miss > 0
                ? '<button class="sh-buy no sh-act" disabled><span>' + pr + "</span><small>" + TXT4.miss + " " + akN(miss) + "</small></button>"
                : '<button class="sh-buy sh-act" id="actB"><span>' + (bv ? TXT17.buyV + " " : "") + pr + "</span></button>") +
      '</div><div class="sh-sr"><div class="sh-sub">';
    for (const [c, n] of [
      ["char", TXT4.subChar],
      ["rocket", TXT4.subRocket],
      ["trail", TXT4.subTrail],
    ])
      h += '<button class="sh-sb' + (c === tab ? " on" : "") + '" data-t="' + c + '">' + n + "</button>";
    h += shCol() + '</div><div class="sh-grid k17g">';
    let olds = false;
    for (const x of k17List(tab)) {
      if ((x[5] || {}).old && !olds) {
        olds = true;
        h += '<div class="k17h">' + TXT17.olds + "</div>";
      }
      h += shCard(tab, x);
    }
    // šipka „seznam pokračuje“ (posune mřížku o řadu; schová se na konci)
    return h + '</div><button class="k17more" id="k17more" aria-label="Další">' + shSvg('<path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>') + "</button></div></div>";
  }
  // >>> K74 – DÍLNA (nový obchod, jen s obchNovy()): všechna trvalá vylepšení najednou, každé = sloupec úrovní (nejvyšší nahoře).
  // Kreslí ji showShop místo záložky Vylepšení; nákup, server, zavřený obchod bez internetu i Zpět zůstávají v showShop (tlačítko .sh-buy[data-u]).
  const TXT74 = { h: "Dílna", miss: "Chybí", done: "Hotovo" };
  // kolik vylepšení má na další úroveň dost dárků (= kolik žlutých tlačítek v Dílně svítí)
  const dilN = () => UPG.filter((u) => !uLock(u) && lv(u.id) < u.max && ucost(u, lv(u.id)) <= bank).length;
  function dilCol(u, fx) {
    const l = lv(u.id),
      m = l >= u.max,
      lk = shLock("up"),
      c = m ? 0 : ucost(u, l),
      a = ' data-u="' + u.id + '"';
    let h = '<div class="dlC"' + a + '><span class="sh-ic">' + shSvg(UIC[u.id]) + '</span><b class="dlN">' + u.n + '</b><div class="dlR">';
    for (let i = u.max; i > 0; i--)
      h += '<div class="dlV ' + (i <= l ? "on" : i === l + 1 ? "nx" : "") + (fx === u.id && i === l ? " lit" : "") + '">' + (i <= l ? shSvg(SHI.ok) : "") + "<span>" + u.v(i) + (i <= l + 1 ? u.un : "") + "</span></div>";
    h += "</div>";
    if (m) return h + '<div class="dlK ok">' + shSvg(SHI.ok) + TXT74.done + "</div></div>";
    if (lk) return h + '<button class="sh-buy dlK lk"' + a + ' aria-disabled="true">' + shSvg(SHI.lock) + "<span>" + lk + "</span></button></div>";
    const ps = '<span class="dlP">' + gi() + akN(c) + "</span>";
    return (
      h +
      (c <= bank
        ? '<button class="sh-buy dlK"' + a + "><small>" + u.v(l) + " › " + u.v(l + 1) + "</small>" + ps + "</button>"
        : '<button class="sh-buy dlK no"' + a + ' aria-disabled="true">' + ps + "<b>" + TXT74.miss + " " + akN(c - bank) + '</b><i class="dlM"><i style="width:' + Math.floor((bank / c) * 100) + '%"></i></i></button>') +
      "</div>"
    );
  }
  function dilH(fx, shut) {
    const u = unl();
    return (
      '<div class="dlT"><b>' + TXT74.h + '</b><span class="sh-bal" id="shBal">' + gi() + "<b>" + akN(bank) + '</b></span></div><div class="dlB"><div class="dlL">' +
      (u.chars ? '<button class="dlS" id="dlS">' + ai("swap") + TXT75.h + "</button>" : "") +
      '<button class="sh-back" id="backB">' + ai("back") + TXT4.back + "</button></div>" +
      (shut || UPG.map((x) => dilCol(x, fx)).join("")) +
      "</div>"
    );
  }
  // tlačítko Dílna v řadě výbavy nad Hrát: pod názvem jen číslo, kolik úrovní jde právě koupit
  const dilNr = () => (dilN() ? '<span class="ak-slp dlQ">' + dilN() + "</span>" : ""),
    dilSl = () => '<div class="ak-sl1 dlW"><button class="ak-slot" data-dil="1" aria-label="' + TXT74.h + '">' + ai("up") + dilNr() + '</button><span class="ak-slab">' + TXT74.h + "</span></div>";
  function dilRe() {
    const b = ov.querySelector("[data-dil]");
    if (!b) return;
    b.querySelectorAll(".dlQ").forEach((e) => e.remove());
    b.insertAdjacentHTML("beforeend", dilNr());
  }
  function dilBind() {
    // K75: zamčený Gadget má v řadě jen název; kdy se odemkne, řekne klepnutí
    const z = ov.querySelector(".dl4 .odG");
    if (z) z.addEventListener("click", (e) => (e.stopPropagation(), N8.say(ODK[5].l)));
    const b = ov.querySelector("[data-dil]");
    if (b)
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        tab = "up";
        pick = null;
        showShop();
      });
  }
  // <<< K74
  // >>> K75 – ŠATNA (nový obchod, jen s obchNovy()): postavy, pohony a stopy. Kreslí ji showShop místo záložky Postavy; výběr, nákup,
  // server, nabídka dne i barvy Santy jsou stejné tlačítka jako ve starém obchodě (.sh-cd, .k65b, .sh-vb, .sh-sb, #actB, #nabS), obsluhuje je showShop.
  const TXT75 = { h: "Šatna", buy: "Koupit", use: "Použít" };
  const SHI75 = {
    char: SHI.char,
    rocket: '<path d="M12 1.500c3.600 2.700 5 6.200 5 9.700V16H7v-4.800c0-3.500 1.400-7 5-9.700z" fill="currentColor"/><path d="M6 11.500 2.500 16v4L7 17.500zM18 11.500l3.500 4.500v4L17 17.500zM9.500 17.500h5L12 23z" fill="currentColor"/><circle cx="12" cy="9" r="2" fill="#12276a"/>',
    trail: '<path d="M16 1.500l1.900 4.600 4.600 1.900-4.600 1.900L16 14.500l-1.900-4.600L9.500 8l4.600-1.900z" fill="currentColor"/><circle cx="8.500" cy="14.500" r="2.200" fill="currentColor"/><circle cx="12.500" cy="18.500" r="1.500" fill="currentColor"/><circle cx="3.500" cy="20" r="1.700" fill="currentColor"/>',
    snow: '<path d="M12 2v20M3.300 7l17.400 10M3.300 17 20.700 7M9 3.500l3 3 3-3M9 20.500l3-3 3 3" fill="none" stroke="#2b5be0" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  // plátno s jemnějším rozlišením: data-s = kolikrát; thumb() kreslí dál ve svých rozměrech
  function satC(c) {
    const k = +c.dataset.s;
    if (!k) return c;
    const x = c.getContext("2d");
    x.setTransform(k, 0, 0, k, 0, 0);
    return { width: c.width / k, height: c.height / k, dataset: {}, getContext: () => x };
  }
  const satPr = (c, o) => (o > c ? "<s>" + akN(o) + "</s>" : "") + gi() + akN(c);
  // karta v mřížce; u Santy ukazuje barvu, kterou si hráč prohlíží (jinak tu, kterou má na sobě)
  function satCard(cat, it0) {
    const G = K65G[k65Of(cat, it0[0])],
      ks = G ? G.k.map((x) => x[0]) : [it0[0]],
      pk = pick[0] === cat && ks.indexOf(pick[1]) >= 0,
      id = pk ? pick[1] : ks.indexOf(sel[cat]) >= 0 ? sel[cat] : it0[0],
      it = item(cat, id),
      m = it[5] || {},
      s = k17State(cat, id),
      c = NAB.cena(cat + ":" + id, it[3]),
      n = s === "own" || s === "on" ? null : nabidkaDne(),
      nb = n && !n.koupeno && ks.some((x) => n.kus === cat + ":" + x),
      f = {
        on: () => '<small class="k17s on">' + shSvg(SHI.ok) + TXT17.sel + "</small>",
        own: () => '<small class="k17s own">' + TXT17.pick + "</small>",
        lk: () => '<small class="k17s lk">' + shSvg(SHI.lock) + "<span>" + K17.ACH[m.ach] + "</span></small>",
        gone: () => '<small class="k17s lk"><span>' + TXT17.gone + "</span></small>",
        soon: () => '<small class="k17s lk"><span>' + TXT17.soon + "</span></small>",
        buy: () => '<small class="k17s buy' + (c > bank ? " no" : "") + '">' + satPr(c, it[3]) + "</small>",
      }[s]();
    return (
      '<button class="sh-cd k17c' + (s === "on" ? " on" : "") + (pk ? " pk" : "") + '" data-i="' + it0[0] + '" style="--rc:' + RAR[it[2]][1] + '">' +
      (nb ? '<em class="k17x nabK">−' + n.sleva + "\u00a0%</em>" : "") +
      (m.lim ? '<em class="stX" title="' + TXT17.lim + '">' + shSvg(SHI75.snow) + "</em>" : "") +
      '<canvas width="192" height="168" data-s="2" data-c="' + cat + '" data-i="' + id + '"></canvas>' +
      (G ? '<span class="k65d">' + G.k.map((x) => '<i style="background:' + x[1] + '"></i>').join("") + "</span>" : "") +
      "<b>" + (G ? G.n : it[1]) + "</b>" + f + "</button>"
    );
  }
  // velké tlačítko vpravo dole: koupit / chybí / použít / vybráno / zamčeno
  function satAct(cat, id, st, vv) {
    const it = item(cat, id),
      c = st === "bv" ? vv[2] : NAB.cena(cat + ":" + id, it[3]), // K92: bv = barva pohonu
      ps = '<span class="dlP">' + satPr(c, st === "bv" ? c : it[3]) + "</span>";
    if (st === "on") return '<div class="dlK stA ok">' + shSvg(SHI.ok) + TXT17.sel + "</div>";
    if (st === "own") return '<button class="sh-buy dlK stA us" id="actB">' + TXT75.use + "</button>";
    if (st === "soon") return '<div class="sh-buy dlK stA lk"><span>' + TXT17.soon + "</span></div>";
    if (st !== "buy" && st !== "bv") return '<div class="sh-buy dlK stA lk">' + (st === "lk" ? shSvg(SHI.lock) + "<span>" + K17.ACH[it[5].ach] : "<span>" + TXT17.gone) + "</span></div>";
    return c <= bank
      ? '<button class="sh-buy dlK stA" id="actB"><b>' + (st === "bv" ? TXT17.buyV : TXT75.buy) + "</b>" + ps + "</button>"
      : '<button class="sh-buy dlK stA no" id="actB" aria-disabled="true">' + ps + "<b>" + TXT74.miss + " " + akN(c - bank) + '</b><i class="dlM"><i style="width:' + Math.floor((bank / c) * 100) + '%"></i></i></button>';
  }
  function satH(shut) {
    const lk = shLock("char"),
      hd = (x) => '<div class="dlT"><b>' + TXT75.h + "</b>" + x + '<span class="sh-bal" id="shBal">' + gi() + "<b>" + akN(bank) + "</b></span></div>",
      dB = '<button class="dlS" id="dlS">' + ai("up") + TXT74.h + "</button>",
      bB = '<button class="sh-back" id="backB">' + ai("back") + TXT4.back + "</button>";
    if (shut || lk) return hd("") + '<div class="dlB"><div class="dlL">' + dB + bB + "</div>" + (shut || '<div class="sh-lockp">' + shSvg(SHI.lock) + "<b>" + lk + "</b></div>") + "</div>";
    k17Sync();
    if (!pick || pick[0] !== tab) {
      pick = [tab, sel[tab]];
      pickV = curV(tab, sel[tab]);
    }
    const cat = tab,
      id = pick[1],
      it = item(cat, id),
      m = it[5] || {},
      G = K65G[k65Of(cat, id)],
      vs = vars(cat, id),
      vv = vs ? vs.find((q) => q[0] === pickV) || vs[0] : null,
      // K92: barvy pohonu (výchozí, ke koupi, starší koupené); u postav jen dřív koupené barvy tomu, kdo je má
      vo = has(cat, id) || cat === "rocket" ? k92Vs(cat, id) : [],
      st0 = sel[cat] === id && (!vs || curV(cat, id) === vv[0]) ? "on" : has(cat, id) ? (vv && !hasV(cat, id, vv[0]) ? "bv" : "own") : k17State(cat, id),
      st = st0 === "bv" && !k92Srv() ? "soon" : st0,
      nb = nabH();
    let h =
      hd(shCol()) +
      '<div class="stB"><div class="stP"><canvas id="pv" width="424" height="316" data-s="1.55"></canvas><b class="stN sh-pn">' + it[1] + '</b><div class="stG">' + k17Tag(it) +
      (m.lim ? '<em class="stX">' + shSvg(SHI75.snow) + TXT17.lim + "</em>" : m.old ? '<em class="stX old">' + TXT17.old + "</em>" : "") +
      k92SetTag(cat, id) + "</div>" +
      k92Sw(cat, id, vo, vv) +
      (G
        ? '<div class="k65v">' + G.k.map((x) => '<button class="k65b' + (x[0] === id ? " on" : "") + '" data-i="' + x[0] + '" aria-label="' + item(cat, x[0])[1] + '"><i style="background:' + x[1] + '">' + (has(cat, x[0]) ? "" : shSvg(SHI.lock)) + "</i></button>").join("") + "</div>"
        : m.lim && st === "buy" ? '<div class="stO x">' + TXT17.limTo.replace(/do .*/, (q) => q.replace(/ /g, "\u00a0")) + "</div>" : vo.length > 1 && vv ? '<div class="stO">' + vv[1] + "</div>" : cat === "trail" && K96W[sel.rocket] && id !== "none" ? '<div class="sh-vn">Křídla mají vlastní efekt, stopa u nich není vidět</div>' : cat === "trail" && !m.leg && !m.pev ? '<div class="stO">' + TXT17.auto.replace(" s ", " s\u00a0") + "</div>" : "") +
      '</div><div class="stR' + (nb ? "" : " no") + '">' + nb + '<div class="sh-grid k17g">',
      olds = false;
    for (const x of k17List(cat)) {
      if ((x[5] || {}).old && !olds) {
        olds = true;
        h += '<div class="k17h">' + TXT17.olds + "</div>";
      }
      h += satCard(cat, x);
    }
    h += '</div></div></div><div class="stF"><div class="stT">';
    for (const [c, n] of [["char", TXT4.subChar], ["rocket", TXT4.subRocket], ["trail", TXT4.subTrail]])
      h += '<button class="sh-sb' + (c === tab ? " on" : "") + '" data-t="' + c + '">' + shSvg(SHI75[c]) + n + "</button>";
    return h + "</div>" + satAct(cat, id, st, vv) + '</div><div class="dlL stL">' + dB + bB + "</div>";
  }
  // <<< K75
  function showShop(fx) {
    fsShow(false);
    const back = screen === "shop" ? showShop.back : screen;
    showShop.back = back;
    screen = "shop";
    const top = shTop(),
      gr0 = ov.querySelector(".sh-grid"),
      gr1 = gr0 && showShop.tab === tab, // mřížka téže záložky zůstává
      sy = gr1 ? gr0.scrollTop : 0;
    showShop.tab = tab;
    ov.className = "shopOn";
    // K30: bez připojení je obchod zavřený (nákupy drží server); záložky a Zpět fungují dál
    const shut = !PEN.open(),
      dil = top === "up" && obchNovy(), // K74
      sat = top === "char" && obchNovy(), // K75
      offH = shut ? '<div class="sh-off"><div class="k21off">' + ai("nowifi") + "<div><b>" + TXT30.shopH + "</b><span>" + TXT30.shopL + "</span></div></div></div>" : "",
      nab = shut || dil || sat ? "" : nabH(), // K51 (Šatna si ho kreslí sama)
      say0 = ov.querySelector(".sh-root .n8say"); // hláška (odmítnutý nákup) přežije překreslení
    ov.innerHTML = dil ? '<div class="sh-root dil">' + dilH(fx, offH) + "</div>" : sat ? '<div class="sh-root dil sat">' + satH(offH) + "</div>" :
      '<div class="sh-root' + (nab ? " nabOn" : "") + '">' +
      shHead() +
      nab +
      (shut ? offH : top === "up" ? shUp(fx) : top === "one" ? shOne(fx) : top === "gad" ? shGad(fx) : shSkin()) +
      "</div>";
    ov.style.display = "flex";
    clearTimeout(pvRaf);
    document.getElementById("backB").addEventListener("click", () => {
      pick = null;
      ov.className = "";
      screen = back;
      back === "end" ? showEnd.again() : back === "rm" ? k21Pre() : showMenu();
    });
    ov.querySelectorAll(".sh-tab,.sh-sb").forEach((b) =>
      b.addEventListener("click", () => {
        tab = b.dataset.t;
        pick = null;
        showShop();
      }),
    );
    const dlS = document.getElementById("dlS");
    if (dlS)
      dlS.addEventListener("click", () => {
        tab = sat ? "up" : "char"; // K75: Dílna ↔ Šatna
        pick = null;
        showShop();
      });
    if (say0) ov.querySelector(".sh-root").appendChild(say0);
    nabBind();
    // nákup úrovně vylepšení
    ov.querySelectorAll(".sh-buy[data-u]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const u = UPG.find((x) => x.id === b.dataset.u),
          L = lv(u.id);
        if (L >= u.max || uLock(u)) return;
        const c = ucost(u, L);
        if (bank < c) return shShake(b);
        bank -= c;
        statSpend(c);
        upl[u.id] = L + 1;
        upPick = u.id;
        LS.set("xm-santa-up", upl);
        LS.set("xm-santa-bank", bank);
        PEN.buy("up", u.id);
        showShop(u.id);
      }),
    );
    // věci na jeden let
    ov.querySelectorAll(".sh-buy[data-o]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (oneBuy(b.dataset.o)) showShop(b.dataset.k);
        else shShake(b);
      }),
    );
    ov.querySelectorAll(".sh-ret").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        oneBack(b.dataset.ob);
        showShop();
      }),
    );
    // gadgety: koupit / vzít do letu / odložit
    ov.querySelectorAll(".sh-buy[data-g]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = b.dataset.g;
        if (shLock("gad")) return shShake(b);
        if (gadOwn.indexOf(id) >= 0) {
          gadToggle(id);
          showShop(id);
        } else if (gadBuy(id)) showShop(id);
        else shShake(b);
      }),
    );
    if (shut || top !== "char" || shLock("char")) return;
    // postavy, pohony, stopy (čistě kosmetické; K17: vzácnost, vánoční a výkonové kusy)
    const cat = pick[0],
      id = pick[1],
      it = item(cat, id),
      m = it[5] || {},
      vs = vars(cat, id),
      vv = vs ? vs.find((q) => q[0] === pickV) || vs[0] : null;
    const gr = ov.querySelector(".sh-grid");
    gr.scrollTop = sy;
    if (sat && !gr1) { const c = gr.querySelector(".pk"); if (c && c.offsetTop + c.offsetHeight > gr.offsetTop + gr.clientHeight) gr.scrollTop = c.offsetTop - gr.offsetTop - (gr.clientHeight - c.offsetHeight) / 2; } // K75: vybraný kus je hned vidět
    ov.querySelectorAll(".sh-cd canvas").forEach((c) => thumb(satC(c), c.dataset.c, c.dataset.i));
    const mo = document.getElementById("k17more"),
      moUp = () => mo && mo.classList.toggle("end", gr.scrollTop + gr.clientHeight >= gr.scrollHeight - 4);
    if (mo) {
      moUp();
      gr.addEventListener("scroll", moUp);
      mo.addEventListener("click", (e) => {
        e.stopPropagation();
        const cd = gr.querySelector(".sh-cd");
        gr.scrollBy({ top: cd ? cd.offsetHeight + 10 : 120, behavior: "smooth" });
      });
    }
    const pv = document.getElementById("pv"),
      pvC = satC(pv);
    (function an() {
      if (screen !== "shop" || !pv.isConnected) return;
      if (st !== "play") flame += 0.033;
      thumb(pvC, cat, id, 1, vv ? vv[0] : null);
      pvRaf = setTimeout(an, 33);
    })();
    const save = () => {
      LS.set("xm-santa-sel3", sel);
      LS.set("xm-santa-own3", own);
      LS.set("xm-santa-bank", bank);
    };
    const choose = (c, i) => {
      if (own.indexOf(c + ":" + i) < 0 && k17M(c, i).ach) own.push(c + ":" + i);
      sel[c] = i;
    };
    ov.querySelectorAll(".sh-cd,.k65b").forEach((b) =>
      b.addEventListener("click", () => {
        let i = b.dataset.i;
        // K65: karta s barvami otevře barvu, kterou má hráč na sobě (jinak první); barvu mění kolečka v náhledu
        if (b.classList.contains("sh-cd") && k65Of(tab, i) && k65Of(tab, sel[tab]) === k65Of(tab, i)) i = sel[tab];
        pick = [tab, i];
        pickV = curV(tab, i);
        if (has(tab, i)) {
          choose(tab, i);
          save();
        }
        showShop();
      }),
    );
    ov.querySelectorAll(".sh-vb").forEach((b) =>
      b.addEventListener("click", () => {
        pickV = b.dataset.v;
        if (has(cat, id) && hasV(cat, id, pickV)) {
          sel.v[cat + ":" + id] = pickV;
          choose(cat, id);
          save();
        }
        showShop();
      }),
    );
    const a = document.getElementById("actB");
    if (a)
      a.addEventListener("click", () => {
        // K92: pohon hráč má, prohlíží si barvu, kterou nemá = tlačítko kupuje barvu
        if (has(cat, id) && vs && !hasV(cat, id, vv[0])) {
          if (!k92Buy(cat, id, vv[0])) return shShake(a);
        }
        if (!has(cat, id)) {
          const c = NAB.cena(cat + ":" + id, it[3]); // K51: nabídka dne
          if (!k17Sale(cat, id) || bank < c) return shShake(a);
          bank -= c;
          statSpend(c);
          own.push(cat + ":" + id);
          colCheck();
          // K30: server ověří cenu a konto; kusy za výkon v kolekci posílá hra (server jich uzná nejvýš tolik, kolik jich je)
          const ac = own.filter((e) => { const q = e.split(":"); return q[0] !== "v" && k17M(q[0], q[1]).ach; }).length;
          c < it[3] ? NAB.buy(ac) : PEN.buy("kos", cat + ":" + id, ac);
        }
        choose(cat, id);
        if (vs && hasV(cat, id, vv[0])) sel.v[cat + ":" + id] = vv[0];
        save();
        showShop();
      });
  }
  function bind() {
    const on = (id, f) => {
      const b = document.getElementById(id);
      if (b)
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          f();
        });
    };
    const shop = (tb) => () => {
      tab = tb;
      pick = null;
      showShop();
    };
    {
      const ps = document.getElementById("gyPs");
      if (ps && GYW) GYW.fillPos(ps, screen === "end" && !endQuiet);
    }
    document.getElementById("go").addEventListener("click", start);
    // K21: mapa patří klasické hře – z obrazovky Rudého měsíce nejdřív zpět do menu
    on("mapB", () => {
      if (K21.on) showMenu();
      mapOpen();
    });
    on("shopO", shop("up"));
    ov.querySelectorAll("[data-gs]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        shop("gad")();
      }),
    );
    ov.querySelectorAll("[data-look]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        shop("char")();
      }),
    );
    on("akSetB", akSettings);
    on("akFs", fsToggle);
    on("akHome", akEndMenu);
    k4SlotBind();
  }
  function lerpC(a, b, u) {
    const p = (n) => parseInt(n, 16),
      f = (i) =>
        Math.round(p(a.substr(i, 2)) + (p(b.substr(i, 2)) - p(a.substr(i, 2))) * u)
          .toString(16)
          .padStart(2, "0");
    return "#" + f(1) + f(3) + f(5);
  }
  function deerPic() {
    g.strokeStyle = "#5b3a1e";
    g.lineWidth = 5;
    g.lineCap = "round";
    const sw = Math.sin(flame * 22) * 7;
    g.beginPath();
    g.moveTo(-8, 10);
    g.lineTo(-10 - sw, 24);
    g.moveTo(8, 10);
    g.lineTo(10 + sw, 24);
    g.stroke();
    g.fillStyle = "#8b5a2b";
    g.beginPath();
    g.ellipse(0, 2, 20, 13, 0, 0, 7);
    g.fill();
    g.beginPath();
    g.ellipse(22, -12, 11, 9, -0.3, 0, 7);
    g.fill();
    g.fillStyle = "#f1e3cf";
    g.beginPath();
    g.ellipse(-2, 7, 11, 6, 0, 0, 7);
    g.fill();
    g.strokeStyle = "#d6b98a";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(18, -19);
    g.lineTo(14, -32);
    g.moveTo(16, -26);
    g.lineTo(9, -30);
    g.moveTo(24, -20);
    g.lineTo(27, -33);
    g.moveTo(26, -27);
    g.lineTo(33, -30);
    g.stroke();
    g.fillStyle = "#111";
    g.beginPath();
    g.arc(25, -14, 2, 0, 7);
    g.fill();
    g.fillStyle = "#ef4444";
    g.beginPath();
    g.arc(33, -10, 5, 0, 7);
    g.fill();
    g.fillStyle = "rgba(239,68,68,.25)";
    g.beginPath();
    g.arc(33, -10, 10, 0, 7);
    g.fill();
  }
