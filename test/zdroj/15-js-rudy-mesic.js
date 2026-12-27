  // >>> K21 – RUDÝ MĚSÍC (týdenní soutěž, schváleno 18. 12. večer, návrh /home/claude/out/tt3)
  // Samostatný režim: start vždy v lese, bez záchytných bodů a bez oživení přes les → město → mraky → pól a zase od lesa
  // („kolo 2“, „kolo 3“…). K82 (26. 12., pravidla verze 2, blok „K82“ u deklarace K21): kapitola má 30 s, kolo 2 minuty; obtížnost
  // roste plynule s časem letu (RMP: rychlost ke stropu 880, rozestupy v sekundách, u stropu houstne), ne podle kola; skóre jen
  // z uletěného času (rmSc = nr_skore_rm na serveru). Číslo kola dál určuje vzhled, míchání překážek (od kola 3) a blesky ve všech
  // kapitolách (od kola 4; K60). Dřív: kolo N = obtížnost a skóre roku N, kolo 1 = celý rok 1 (8 minut). Jeden pád = konec. Neplatí vylepšení
  // (lvF), Náskok a Štít (k4Start), pomocná ruka ani druhá šance; postava, pohon, stopa a gadget ano. Dárky a mise
  // jako v klasice. Let nemění postup klasické hry (best, ybest, maxT, bdp, záchytné body, tot) – jen rekord týdne a dne
  // (xm-santa-k21) a na serveru let druhu „rm“ (nr_rm_start), který je měřítkem Týdne a Dne (nr_cfg meritko = 'rm').
  // Bez serveru (host, offline, SQL ještě nespuštěné) se hraje stejně, žebříček jen chybí (TXT21.noLb).
  const TXT21 = {
    name: "Rudý měsíc",
    tag: "Soutěž týdne",
    rank: "Jsi <b>{n}.</b> · zbývá <b>{t}</b>",
    left: "Zbývá <b>{t}</b>",
    kolo: "Kolo {n}",
    koloSub: "Zase les, ale rychlejší",
    week: "Týden",
    day: "Dnes",
    prizes: "Odměny týdne",
    pz: ["1. místo", "2. místo", "3. místo", "4.–10. místo", "Účast (3 dny)"],
    no: "Tady neplatí",
    noL: ["vylepšení", "Náskok", "Štít"],
    yes: "Platí",
    yesL: ["postava", "pohon", "stopa", "gadget"],
    rules: ["Start vždy<br>v lese", "Jeden pád<br>= konec", "Pokusů,<br>kolik chceš"],
    route: ["Les", "Město", "Mraky", "Pól"],
    start: "Start",
    loop: "dokola",
    go: "Letět",
    recNew: "Nový rekord týdne · kolo {k}",
    rec: "Rekord týdne {n} · kolo {k}",
    endsIn: "Týden končí za {t}",
    ifEnd: "Kdyby týden skončil teď",
    place: "{n}. místo",
    need: "Na {m}. místo ti chybí {n} bodů",
    top: "Drž první místo do konce týdne!",
    noLb: "Žebříček teď není dostupný.",
    // 19. 12.: bez připojení / bez přihlášení / server režim ještě neumí – ukazatel místo žebříčku. Offline let se později
    // nedoposílá (let se musí na serveru otevřít už při startu, nr_rm_start); místní rekord ale zůstane a se zálohou
    // postupu (N8.save) se dostane i na jiné zařízení – proto ne „jen v tomhle zařízení“.
    offH: "Bez připojení",
    offL: "Lety bez připojení se do žebříčku nepočítají. Rekord si hra pamatuje.",
    // 19. 12.: odemkne se po dokončení 2. úseku klasické hry (Zasněžený les: Les → Vesnice → Vánice)
    me: "Ty",
    back: "Zpět do menu",
  };
  const t21 = (k, o) => String(TXT21[k]).replace(/\{(\w+)\}/g, (m, q) => (o && o[q] != null ? o[q] : ""));
  // kolo a čas v kapitole → pozice od startu (s) a skóre; stejné vzorce má server (nr_skore_rm)
  // K82: kapitola má RMP.P s, kolo 4 kapitoly; skóre rmSc jen z pozice
  const k21Pos = () => rmT();
  const k21Sc = (k, p, tt) => rmSc(((k - 1) * 4 + p) * RMP.P + Math.max(0, Math.min(RMP.P, tt)));
  // po pádu platí pozice na desetiny sekundy: tu dostane server (N8.end), takže skóre ve hře a na serveru je stejné číslo
  const k21End = () => Math.round(k21Pos() * 10) / 10;
  // týden = od pondělí (místní datum; k7Today umí podstrčený den)
  function k21Mon(ds) {
    const d = new Date(ds + "T12:00:00");
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return k7Ds(d);
  }
  function k21Load() {
    const td = k7Today(),
      wk = k21Mon(td);
    let S = K21.S || LS.get("xm-santa-k21", null) || {};
    // K82: rekord nahraný podle starých pravidel (bez v nebo jiná verze) se nepočítá
    if (S.w !== wk || (S.v || 1) !== RMP.V) S = { v: RMP.V, w: wk, wb: 0, wk: 0, n: 0, days: [], d: td, db: 0 };
    if (S.d !== td) {
      S.d = td;
      S.db = 0;
    }
    K21.S = S;
    return S;
  }
  // rekord týdne: místní, nebo ze serveru (jiné zařízení), co je víc
  const k21Wb = () => Math.max(k21Load().wb || 0, (N8.rmOn() && +((N8.st().info || {}).rm_tyden || 0)) || 0);
  function k21Fin(sc) {
    sc = rmSc(k21End());
    const S = k21Load(),
      nw = sc > K21.wb0 && sc > 0;
    if (sc > S.wb) {
      S.wb = sc;
      S.wk = K21.k;
    }
    if (sc > S.db) S.db = sc;
    S.n = (S.n || 0) + 1;
    if (S.days.indexOf(S.d) < 0) S.days.push(S.d);
    LS.set("xm-santa-k21", S);
    K21.res = { sc, k: K21.k, nw, wb: Math.max(K21.wb0, sc), pos: k21End(), pas, t };
  }
  // konec pólu: další kolo od lesa, rychlejší (stuha „Kolo N“ místo uvedení kapitoly)
  function k21Round() {
    msCheck();
    yVc = 0; // K82: rychlost je spojitá v čase letu
    K21.k++;
    if (R3.z[0] !== kolN(K21.k)) rokPal(kolN(K21.k)); // jen při skoku bez předchozího kroku (zkoušky); jinak vzhled připravil rokStep
    pas = 0;
    t -= RMP.P;
    nextBall -= RMP.P;
    nextPU -= RMP.P;
    zi = 0;
    zone = PAS[0].look[0];
    zoneT = 3;
    lastK = "";
    lastLen = 0;
    FX.ban = 0;
    K21.kT = K21T.rib;
    prCross();
    gadChap();
    k6Sec();
  }
  const K21T = { rib: 2.8 };
  // do konce týdne / dne (ms): ze serveru, jinak místní půlnoc
  function k21Until(day) {
    const I = N8.st().info || {},
      sv = new Date(day ? I.konec_dne : I.konec_tydne).getTime();
    if (sv > Date.now()) return sv - Date.now();
    const d = new Date();
    d.setHours(24, 0, 0, 0);
    if (!day) while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
    return d.getTime() - Date.now();
  }
  function k21Left(ms) {
    ms = Math.max(0, ms);
    const d = Math.floor(ms / 864e5),
      h = Math.floor((ms % 864e5) / 36e5),
      m = Math.max(1, Math.floor((ms % 36e5) / 6e4));
    return d ? d + "\u00a0d " + h + "\u00a0h" : h ? h + "\u00a0h " + m + "\u00a0min" : m + "\u00a0min";
  }
  // řádky žebříčku Rudého měsíce (week | day): { rows } nebo { rows: null, msg }. Bez serveru s měřítkem 'rm' nic.
  function k21Board(scope) {
    const fb = GYW && GYW.fakeGet();
    if (fb && fb[scope]) return Promise.resolve({ rows: fb[scope] });
    if (N8.rmOn()) return N8.board(scope).then((r) => (r.error ? { rows: null, msg: TXT8.err } : { rows: r.data || [] }));
    return Promise.resolve({ rows: null, msg: N8.offTxt() || TXT21.noLb });
  }
  // místo, odměna a kolik chybí na vyšší místo (karta „Kdyby týden skončil teď“ a řádek v menu)
  function k21Place(rows) {
    const me = (rows || []).find((r) => r.is_me);
    if (!me) return null;
    const I = N8.st().info || {},
      P = I.odmeny_tyden || [20000, 12000, 8000, 3000, 3000, 3000, 3000, 3000, 3000, 3000],
      up = rows.filter((r) => r.pos < me.pos && r.score > me.score).sort((a, b) => b.pos - a.pos)[0];
    return { pos: me.pos, g: me.pos <= P.length ? +P[me.pos - 1] || 0 : 0, up: up ? { pos: up.pos, n: up.score - me.score + 1 } : null };
  }
  const k21Show = () => k21Open() && !tScn;
  const k21Open = () => unl().rm;
  // ukazatel „Bez připojení“ místo žebříčku (před startem i po letu)
  const k21OffH = () => '<div class="k21off">' + ai("nowifi") + "<div><b>" + TXT21.offH + "</b><span>" + TXT21.offL + "</span></div></div>";
  const k21CardL = () => (K21.rk ? t21("rank", { n: K21.rk, t: k21Left(k21Until()) }) : t21("left", { t: k21Left(k21Until()) }));
  function k21MoonH(sz) {
    const u = sz / 48;
    return (
      '<span class="k21m" style="width:' +
      sz +
      "px;height:" +
      sz +
      'px"><i style="left:' +
      8 * u +
      "px;top:" +
      9 * u +
      "px;width:" +
      14 * u +
      "px;height:" +
      14 * u +
      'px"></i><i style="left:' +
      28 * u +
      "px;top:" +
      28 * u +
      "px;width:" +
      17 * u +
      "px;height:" +
      17 * u +
      'px"></i><i style="left:' +
      34 * u +
      "px;top:" +
      6 * u +
      "px;width:" +
      7 * u +
      "px;height:" +
      7 * u +
      'px"></i></span>'
    );
  }
  function k21MenuBind() {
    const b = document.getElementById("k21C");
    if (!b) return;
    b.addEventListener("pointerdown", (e) => e.stopPropagation());
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      k21Pre();
    });
    // pořadí v týdnu (jen se serverem) doplní řádek karty
    k21Board("week").then((r) => {
      const p = r && r.rows && k21Place(r.rows);
      K21.rk = p ? p.pos : 0;
      const l = b.isConnected && b.querySelector(".k21l");
      if (l) l.innerHTML = k21CardL();
    });
  }
  // --- obrazovka před startem
  let k21Sc0 = "week";
  function k21Pre() {
    K21.on = true;
    K21.fly = false;
    screen = "rm";
    fsShow(true);
    ov.className = "akOn";
    const rec = Math.max(best, ybest),
      I = N8.st().info || {},
      P = I.odmeny_tyden || [20000, 12000, 8000, 3000],
      pz = [P[0], P[1], P[2], P[3] || 3000, I.odm_ucast || 1000],
      rc = ["#14506B", "#2B5BE0", "#5A6FC0", "#2F8FB8"],
      M84 = k84Info(); // K84: mety týdne a první let dne (jen když je server zná)
    ov.innerHTML =
      '<div class="ak-st scr ak-menu k21p">' +
      akScene("rm") +
      '<div class="ak-top"><button class="ak-chip sq ak-back" id="k21Bk" aria-label="' +
      TXT21.back +
      '">' +
      ai("back") +
      "</button>" +
      akProfile(rec) +
      '<div class="tl2">' +
      (GYW ? GYW.posH(rec) : "") +
      '<span id="pfDaily" class="ak-pf" hidden></span>' +
      "</div></div>" +
      akTR() +
      '<div class="k21rb"><span>' +
      TXT21.name +
      "</span></div>" +
      '<div class="k21pl"><div class="k21ph">' +
      ai("trophy") +
      '<button class="k21tb" data-s="week">' +
      TXT21.week +
      '</button><button class="k21tb" data-s="day">' +
      TXT21.day +
      '</button><span class="k21end">' +
      ai("time") +
      '<span id="k21Lf"></span></span></div><div class="k21rows" id="k21Rows"></div></div>' +
      k85PreH() +
      '<div class="k21pr"><div class="k21ph">' +
      TXT21.prizes +
      "</div>" +
      TXT21.pz.map((n, i) => '<div class="k21r"><span>' + n + "</span>" + ai("gift") + "<b>" + akN(pz[i]) + "</b></div>").join("") +
      "</div>" +
      (M84 ? k85MetyH(M84, { wb: k21Wb() }) + k84DayH(M84) : "") +
      '<div class="ak-slots k21sl">' +
      gadSlotsH(true) +
      "</div>" +
      '<div class="ak-row"><div class="ak-rl"></div><button class="ak-btn main go k21go" id="go">' +
      ai("play") +
      TXT21.go +
      '</button><div class="ak-rr"></div></div></div>';
    ov.style.display = "block";
    const root = ov.querySelector(".scr");
    k14Small(root);
    akAvaFill();
    bind();
    const on = (el, f) =>
      el &&
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        f(e);
      });
    on(document.getElementById("k21Bk"), () => showMenu());
    root.querySelectorAll(".k21tb").forEach((b) =>
      on(b, () => {
        k21Sc0 = b.dataset.s;
        k21PreLb(root);
      }),
    );
    k21PreLb(root);
    if (k21Sc0 !== "week") k21Board("week").then((r) => k84Rows(r.rows)); // K84: cedulky potřebují Týden, i když je otevřená záložka Dnes
    k7Menu();
    featMenu();
  }
  // žebříček na obrazovce před startem: Týden / Dnes, vlastní řádek fialový, odpočet do konce týdne (dne)
  function k21PreLb(root) {
    const sc = k21Sc0,
      L = root.querySelector("#k21Rows"),
      lf = root.querySelector("#k21Lf");
    root.querySelectorAll(".k21tb").forEach((b) => b.classList.toggle("on", b.dataset.s === sc));
    if (lf) lf.textContent = k21Left(k21Until(sc === "day"));
    L.innerHTML = '<div class="k21em">' + TXT8.load + "</div>";
    k21Board(sc).then((r) => {
      if (sc === "week") k84Rows(r.rows); // K84: zásoba pro cedulky soupeřů v letu
      if (!L.isConnected || k21Sc0 !== sc) return;
      const S = k21Load(),
        my = sc === "day" ? S.db : k21Wb(),
        row = (p, nm, v, me) => '<div class="k21r' + (me ? " me" : "") + '"><em>' + p + '</em><span class="k21n">' + esc(nm) + "</span><b>" + akN(v) + "</b></div>";
      if (!r.rows) {
        L.innerHTML = k21OffH() + (my > 0 ? row("–", GU.name || TXT21.me, my, 1) : "");
        return;
      }
      if (!r.rows.length) {
        L.innerHTML = '<div class="k21em">' + (sc === "day" ? TXT8.emptyDay : TXT8.empty) + "</div>";
        return;
      }
      const R = r.rows.slice().sort((a, b) => a.pos - b.pos),
        mi = R.findIndex((q) => q.is_me),
        W = mi < 6 ? R.slice(0, 6) : R.slice(0, 3).concat(R.slice(mi - 1, mi + 2));
      L.innerHTML = W.map((q) => row(q.pos + ".", q.display_name || "", q.score, q.is_me)).join("");
    });
  }
  // pruh čtyř krajin po letu (Les, Město, Mraky, Pól) s místem pádu v kole, kde let skončil.
  // 19. 12.: od kola 2 dvě vrstvy – spodní světlejší (k21u) = předchozí kolo celé, nahoře sytější = aktuální kolo do pádu;
  // k18Fill nejdřív naplní spodní vrstvu, potom horní a nakonec značku pádu
  function k21Strip() {
    const R = K21.res || { pas: 0, t: 0, k: 1 },
      two = (R.k || 1) >= 2;
    let h = '<div class="ak-chap k21s' + (two ? " k2" : "") + '" data-k="' + (R.k || 1) + '">';
    for (let k = 0; k < 4; k++) {
      const u = k < R.pas ? 1 : k > R.pas ? 0 : Math.max(0, Math.min(1, R.t / RMP.P)),
        here = k === R.pas;
      h +=
        '<div class="' +
        (u >= 1 ? "ok" : here ? "now" : "") +
        '"><span class="ak-cn">' +
        TXT21.route[k] +
        '</span><span class="ak-bar">' +
        (two ? '<i class="k21u" data-u="100"></i>' : "") +
        '<i data-w="' +
        Math.round(u * 100) +
        '"></i>' +
        (here ? '<svg class="ak-fall" style="left:clamp(21px,' + Math.round(u * 100) + '%,calc(100% - 21px))" viewBox="0 0 24 24">' + AKP.fall + "</svg>" : "") +
        "</span></div>";
    }
    return h + "</div>";
  }
  // >>> K79 – RUDÝ MĚSÍC PO LETU: tabulka týdne a posun (26. 12.). Místo pruhu kapitol (k21Strip se po letu už nekreslí) je hlavním
  // prvkem žebříček Týden: okno 5 řádků kolem hráče (vzhled řádků k21r z obrazovky před startem, vlastní řádek fialový).
  // Posun: odpověď letu (rank_old) × pořadí v tabulce → řádek vyjede ze staré pozice na novou a dostane zelený štítek se šipkou
  // a počtem míst (.k79u). Pod tabulkou řádek .k79n (nový rekord týdne · kolo N, nebo „Tento let X · rekord týdne Y“),
  // vpravo karta .k79p „Kdyby týden skončil teď“ (k21Place). Bez serveru ukazatel k21OffH a vlastní řádek s rekordem týdne.
  const K79 = { N: 5, H: 49, AT: 700, MOVE: 600 };
  const TXT79 = { fl: "Tento let", wb: "rekord týdne", upA: "o {n} výš", need: "do {m}. místa chybí" };
  const k79H = () =>
    '<div class="k79" id="k79"><div class="k21ph">' + ai("trophy") + "<span>" + TXT21.week + '</span><span class="k21end">' + ai("time") + "<span>" + k21Left(k21Until()) + '</span></span></div><div class="k79l" id="k79L"><div class="k21em">' + TXT8.load + '</div></div><div class="k79n" id="k79N"></div></div>';
  // okno řádků: první trojice → řádky 1–5; jinak dva nad hráčem, on, dva pod ním (při posunu o 3+ jen jeden nad ním, ať jsou vidět přeskočení)
  function k79Win(R, mi, k) {
    if (mi < 0 || mi < 3) return 0;
    return Math.max(0, Math.min(mi - (k >= 3 ? 1 : 2), R.length - K79.N));
  }
  // o: { sc: skóre letu, best: nový rekord týdne, k: kolo, quiet }. rows = řádky Týdne (null = bez serveru), d = odpověď letu
  function k79Fill(root, rows, d, o) {
    const L = root.querySelector("#k79L"),
      Nn = root.querySelector("#k79N");
    if (!L) return;
    const wb = k21Wb(),
      row = (p, nm, v, me, up) => '<div class="k21r' + (me ? " me" : "") + '"><em>' + p + '</em><span class="k21n">' + esc(nm) + "</span>" + (up ? '<i class="k79u" role="img" aria-label="' + TXT79.upA.replace("{n}", up) + '">' + up + "</i>" : "") + "<b>" + akN(v) + "</b></div>",
      note = (rec) => {
        Nn.className = "k79n" + (o.best ? " nr" : "");
        Nn.innerHTML = o.best ? t21("recNew", { k: o.k }) : TXT79.fl + "<b>" + akN(o.sc) + "</b>· " + TXT79.wb + "<b>" + akN(Math.max(rec || 0, wb, o.sc)) + "</b>";
      };
    K79.st = { st: "off", n: 0, me: -1, up: 0, anim: false };
    k84Rows(rows); // K84: čerstvá tabulka pro další pokus (Znovu startuje bez obrazovky před startem)
    if (!rows) {
      L.classList.add("off");
      L.innerHTML = k21OffH() + (wb > 0 ? row("–", GU.name || TXT21.me, wb, 1) : "");
      return note(wb);
    }
    const R = rows.slice().sort((a, b) => a.pos - b.pos),
      mi = R.findIndex((q) => q.is_me);
    if (!R.length) {
      L.innerHTML = '<div class="k21em">' + TXT8.empty + "</div>";
      K79.st.st = "empty";
      return note(wb);
    }
    const me = R[mi],
      k = me && d && d.new_best && d.rank_old != null && d.rank_old > me.pos ? d.rank_old - me.pos : 0,
      s = k79Win(R, mi, k),
      W = R.slice(s, s + K79.N),
      wi = mi - s,
      kk = k ? Math.min(k, W.length - 1 - wi) : 0,
      anim = k > 0 && kk > 0 && !o.quiet && !isLowFx();
    L.innerHTML = W.map((q) => row(q.pos + ".", q.display_name || "", q.score, q.is_me, q.is_me ? k : 0)).join("");
    note(me ? me.score : wb);
    const E = [...L.children],
      pill = L.querySelector(".k79u"),
      p = k21Place(rows);
    if (p) {
      const old = root.querySelector(".k79p");
      if (old) old.remove();
      root.querySelector(".p3a").insertAdjacentHTML(
        "afterend",
        '<div class="k79p"><h4>' + TXT21.ifEnd + "</h4><strong>" + t21("place", { n: p.pos }) + "</strong>" + (p.g ? "<b>+" + akN(p.g) + ai("gift") + "</b>" : "") + "<p>" + (p.pos === 1 ? TXT21.top : p.up ? t84(o.best ? "gapB" : "gap", { m: p.up.pos }) + " <u>" + k84Gap(me.score, me.score + p.up.n) + "\u00a0s</u><small>" + t84("pts", { n: akN(p.up.n) }) + "</small>" : "") + "</p></div>"
      );
    }
    K79.st = { st: "ok", n: W.length, me: wi, up: k, from: wi + kk, anim, pos: W.map((q) => q.pos) };
    if (!anim) return pill && pill.classList.add("in");
    // výchozí stav: hráč stojí pod přeskočenými (stará pozice nebo spodek okna), přeskočení o řádek výš se starým pořadím
    const ty = (e, n) => (e.style.transform = n ? "translateY(" + n * K79.H + "px)" : "");
    ty(E[wi], kk);
    E[wi].firstChild.textContent = d.rank_old + ".";
    for (let i = wi + 1; i <= wi + kk; i++) {
      ty(E[i], -1);
      E[i].firstChild.textContent = W[i].pos - 1 + ".";
    }
    setTimeout(() => {
      if (!L.isConnected) return;
      void L.offsetWidth;
      L.classList.add("k79a");
      E.forEach((e, i) => {
        ty(e, 0);
        e.firstChild.textContent = W[i].pos + ".";
      });
      setTimeout(() => {
        if (!L.isConnected) return;
        L.classList.remove("k79a");
        pill.classList.add("in");
        K79.st.done = true;
      }, K79.MOVE + 40);
    }, K79.AT);
  }
  // ===================== konec bloku K79 =====================
  const K21C = { p: "#7A3CF0", pd: "#45199C", pl: "#A77BFF", lab: "#B79BFF" };
  // stuha „KOLO N“ s podtitulkem po přeletu pólu (K21.kT ubývá za letu)
  function k21Rib() {
    if (!(K21.kT > 0) || st !== "play" || paused) return;
    const T = K21T.rib - K21.kT,
      a = Math.max(0, Math.min(1, T * 4, K21.kT * 2.5)),
      cx = W / 2,
      cy = 190 - (1 - Math.min(1, T * 3)) * 24,
      lab = t21("kolo", { n: K21.k }).toUpperCase(),
      ff = "800 40px 'Baloo 2',Arial",
      w = akTW(ff, lab) + 104,
      h = 62,
      nt = 18;
    g.save();
    g.globalAlpha = a;
    // K32: při letu přes hranici je stuha malá v pruhu země, ať nezakrývá překážky
    if (PR.on) {
      g.translate(cx, 510);
      g.scale(0.62, 0.62);
    } else g.translate(cx, cy);
    g.rotate(-0.052);
    const rib = (c, dy) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-w / 2, -h / 2 + dy);
      g.lineTo(w / 2, -h / 2 + dy);
      g.lineTo(w / 2 - nt, dy);
      g.lineTo(w / 2, h / 2 + dy);
      g.lineTo(-w / 2, h / 2 + dy);
      g.lineTo(-w / 2 + nt, dy);
      g.closePath();
      g.fill();
    };
    rib(K21C.pd, 7);
    rib(K21C.p, 0);
    g.font = ff;
    g.textAlign = "center";
    g.fillStyle = AK.w;
    g.fillText(lab, 0, 15);
    g.restore();
    if (PR.on) return void (g.textAlign = "left");
    g.save();
    g.globalAlpha = a;
    g.font = "800 20px 'Baloo 2',Arial";
    g.textAlign = "center";
    akTxt(TXT21.koloSub, cx, cy + h / 2 + 34, AK.w, AK.sh, 2);
    g.restore();
    g.textAlign = "left";
  }
  // >>> K84 – RUDÝ MĚSÍC: SOUPEŘI V LETU, METY TÝDNE, PRVNÍ LET DNE (26. 12.). Důvod letět znovu: hráč za letu vidí, koho a kdy předletí.
  // Data = řádky Týdne, které hra stahuje před startem a po letu (K84.W; za letu žádný dotaz). Skóre soupeře → čas letu (rmP, obrácený
  // vzorec skóre) → dráha (rmD, integrál rychlosti rmV). V krajině je v tom místě soupeř „zapíchnutý hlavou“ se jmenovkou (K85: k85Put;
  // blízcí se seskupí do jednoho s „+N“), vlastní rekord týdne má žlutou jmenovku „TY · tvůj rekord“ s lucernou.
  // Kreslí se za herní vrstvou (před dárky a překážkami), nejsou překážka a trať ani její náhodu nemění. Vpravo od pruhu kola ukazatel
  // nejbližšího soupeře (k84Hud: za kolik sekund ho dorovnám); při předletění jen přeskočí na dalšího (k84Step, žádná hláška). Bez serveru,
  // bez připojení a s prázdnou tabulkou se nekreslí nic. Mety týdne a první let dne přiděluje server (nr_rm_bonus), hra je jen ukazuje:
  // před startem a po letu karta met (K85: k85MetyH), po letu karta prvního letu dne (k84Cards; odpověď letu rm_mety, rm_den).
  const K84 = { on: false, W: null, T: [], G: [], me: null, ti: 0, MIN: 250, P0: 4, bump: -9, recT: -9, RT: 2.6, log: [], av: new Map(), endB: 0, res: null, ms: 0 };
  const TXT84 = {
    me: "TY",
    za: "za",
    place: "{n}. místo",
    rec: "Tvůj rekord",
    recS: "rekord týdne",
    first: "Jsi první",
    firstS: "tvůj rekord",
    recNew: "Nový rekord týdne",
    meS: "tvůj rekord",
    mety: "Mety týdne",
    mN: ["Bronz", "Stříbro", "Zlato"],
    mG: ["Bronzu", "Stříbra", "Zlata"],
    to: "do {m} chybí",
    from2: "{m}: od {n} s letu",
    all: "Všechny mety splněny",
    day: "První let dne",
    gap: "do {m}. místa chybí",
    gapB: "do {m}. místa chybělo",
    pts: "{n} bodů",
  };
  const t84 = (k, o) => String(TXT84[k]).replace(/\{(\w+)\}/g, (m, q) => (o && o[q] != null ? o[q] : ""));
  // skóre → čas letu v s (obrácený vzorec 500·p + 2·p²); čas letu → uletěná dráha v px při rychlosti rmV (bez saní a vln blesků)
  const rmP = (sc) => (Math.sqrt(250000 + 8 * Math.max(0, sc)) - 500) / 4;
  const rmD = (T) => {
    const a = Math.max(0, Math.min(T, RMP.tw)),
      b = Math.max(0, T - RMP.tw);
    return RMP.v0 * a + YVMAX * b - (YVMAX - RMP.v0) * RMP.tv * (1 - Math.exp(-b / RMP.tv));
  };
  // o kolik sekund delší let je potřeba ze skóre a na skóre b (celé sekundy, aspoň 1)
  const k84Gap = (a, b) => Math.max(1, Math.ceil(rmP(b) - rmP(a) - 1e-6));
  // řádky Týdne do zásoby (před startem a po letu); null = bez serveru
  const k84Rows = (rows) => (K84.W = rows && rows.length ? rows.map((r) => ({ nm: r.display_name || "", sc: +r.score || 0, me: !!r.is_me, look: r.look || "", pos: r.pos })) : null);
  // hlavička hráče (plátno 30 px ve 2×); bez uloženého vzhledu výchozí Santa
  function k84Av(look) {
    let c = K84.av.get(look || "");
    if (c !== undefined) return c;
    c = null;
    try {
      const o = look ? (typeof look === "string" ? JSON.parse(look) : look) : null;
      if (o && o.c && item("char", o.c)[0] === o.c) c = k17Ava(o.c, o.cv, 30, { px: 2 });
    } catch (e) {}
    if (!c)
      try {
        c = k17Ava("santa", "red", 30, { px: 2 });
      } catch (e) {}
    if (K84.av.size > 60) K84.av.clear();
    K84.av.set(look || "", c);
    return c;
  }
  const k84Cut = (f, s, mw) => {
    s = String(s || "");
    if (akTW(f, s) <= mw) return s;
    while (s.length > 1 && akTW(f, s + "…") > mw) s = s.slice(0, -1);
    return s.trim() + "…";
  };
  // start letu: cíle seřazené podle skóre (soupeři + vlastní rekord týdne) a cedulky seskupené podle dráhy
  function k84Start() {
    K84.on = false;
    K84.T = [];
    K84.G = [];
    K84.me = null;
    K84.ti = 0;
    K84.bump = -9;
    K84.log = [];
    K84.endB = 0;
    K84.res = null;
    K84.vis = 0;
    K84.hud = null;
    K84.recT = -9;
    const fb = GYW && GYW.fakeGet(),
      rows = K84.W;
    if (!K21.fly || !rows || !((fb && fb.week) || (N8.rmOn() && navigator.onLine !== false))) return;
    const T = rows.filter((r) => !r.me && r.sc > 0).map((r) => ({ nm: r.nm, sc: r.sc, p: rmP(r.sc), look: r.look, pos: r.pos, z: Object.assign(k85Pose(r.nm), { L: k85Look(r.look) }) }));
    if (K21.wb0 > 0) {
      const lo = loadout(),
        my = rows.find((r) => r.me);
      T.push({ me: 1, nm: TXT84.me, sc: K21.wb0, p: rmP(K21.wb0), z: Object.assign(k85Pose((my && my.nm) || GU.name), { L: k85Look({ c: lo.char === "santa" ? K17SC[lo.cv] || "santa" : lo.char, cv: lo.cv }) }) });
    }
    if (!T.length) return;
    T.sort((a, b) => a.sc - b.sc || (a.me ? 1 : 0) - (b.me ? 1 : 0));
    K84.T = T;
    K84.mi = T.findIndex((q) => q.me);
    let c = null;
    for (const q of T) {
      if (q.p < K84.P0) continue; // u startu by stála na Santovi
      const d = rmD(q.p);
      if (q.me) {
        K84.me = { d, p: q.p, q, a: null };
        continue;
      }
      if (c && d - c.d < K84.MIN) c.n++;
      else K84.G.push((c = { d, p: q.p, q, n: 0, i: K84.G.length, a: null }));
    }
    // vlastní rekord těsně u soupeře: jmenovka „TY“ o patro výš, ať se nepřekrývají
    if (K84.me && K84.G.some((s) => Math.abs(s.d - K84.me.d) < 200)) K84.me.up = 1;
    K84.on = true;
  }
  // místo na obrazovce: z času letu (přesně sedí i se saněmi), u pravého okraje se ukotví do dráhy a dál jede se zemí
  function k84X(o, wt) {
    if (o.a != null) return PX + o.a - dist;
    const T = rmT();
    if (o.p - T > 6) return 1e9; // dál než 6 s letu: na obrazovce být nemůže (ani se saněmi), nepočítá se
    const v0 = rmV(T),
      x = PX + (rmD(o.p) - rmD(T)) * (v0 > 0 ? speed() / v0 : 1);
    if (x < VW + 150 && !wt && st === "play") o.a = dist + x - PX;
    return x;
  }
  // ---- K85: soupeř „zapíchnutý hlavou“ v místě, kam tento týden nejdál doletěl (schválené návrhy /home/claude/out/navrhy4). Každý skin má
  // vlastní kresbu toho, co trčí (k85Fig), a vedle leží jeho poznávací věc (k85Prop); podklad podle krajiny (k85One: les závěj, město kupa
  // odhrnutého sněhu nebo otevřený kontejner, mraky obláček, pól díra v ledu) v barvách vzhledu kola; pět póz, každá i zrcadlově (K85POZ),
  // volba pevně z přezdívky (k85Pose). Nad postavou jmenovka (k85Tag). Postava s podkladem i jmenovka se předkreslí jednou (k85Spr),
  // za letu jen drawImage. Kulisa bez kolize, mírně ztlumená (barvy o K85.MU k tmavě modré) a menší než hráč.
  const K85 = { C: new Map(), CN: 40, S: 0, mk: 0, ZS: 1.15, MU: 0.1, mu: new Map(), F: { n: "800 18px 'Baloo 2',Arial", s: "800 15px 'Baloo 2',Arial", b: "800 24px 'Baloo 2',Arial", m: "800 15px 'Baloo 2',Arial" }, M: { 1: ["#FFD21F", "#C28400", "#4A3000"], 2: ["#E4ECFF", "#8FA3CF", "#22305C"], 3: ["#F0A060", "#A85A28", "#431E06"] } };
  const zm = (c) => {
    if (c[0] !== "#" || c.length !== 7) return c;
    let v = K85.mu.get(c);
    if (v) return v;
    const n = parseInt(c.slice(1), 16),
      t = [12, 27, 77],
      f = (a, b) => Math.round(a + (b - a) * K85.MU);
    v = "rgb(" + f(n >> 16, t[0]) + "," + f((n >> 8) & 255, t[1]) + "," + f(n & 255, t[2]) + ")";
    K85.mu.set(c, v);
    return v;
  };
  const zP = (c, p) => akPoly(zm(c), p),
    zD = (c, x, y, r) => akDot(zm(c), x, y, r),
    zR = (c, x, y, w, h, r) => akRR(zm(c), x, y, w, h, r),
    zE = (c, x, y, rx, ry, a) => {
      g.fillStyle = zm(c);
      g.beginPath();
      g.ellipse(x, y, rx, ry, a || 0, 0, 7);
      g.fill();
    },
    zL = (c, w, p, cap) => {
      g.strokeStyle = zm(c);
      g.lineWidth = w;
      g.lineCap = cap || "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.stroke();
    },
    zQ = (c, w, x0, y0, cx, cy, x1, y1) => {
      g.strokeStyle = zm(c);
      g.lineWidth = w;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(cx, cy, x1, y1);
      g.stroke();
    };
  // pózy: [stehno L, holeň L, špička L, stehno P, holeň P, špička P] (úhly od svislice), raketa [x, natočení, kouř, leží], čepice: 0 nic, 1 leží vedle
  const K85POZ = [
    { n: "rovně nahoru", a: [-0.07, -0.07, -1, 0.07, 0.07, 1], r: [31, 0.42, 1, 0], hat: 0 },
    { n: "do V", a: [-0.55, -0.5, -1, 0.55, 0.5, 1], r: [-37, -0.5, 0, 0], hat: 1 },
    { n: "jedna pokrčená", a: [-0.12, -0.12, -1, 0.5, 1.62, -1], r: [57, 0, 0, 1], hat: 1 },
    { n: "kope", a: [-0.75, 0.25, -1, 0.2, 1.2, 1], r: [-36, -0.12, 1, 0], hat: 0 },
    { n: "do O", a: [-0.6, 0.5, -1, 0.6, -0.5, 1], r: [40, 0.75, 1, 0], hat: 0 },
  ];
  // skiny: c noha, b bota/kopyto, cf lem u boty, bum zadek, f druh chodidla, st pruhy [poloha 0..1, barva, šířka], w tloušťka, k délka
  const K85SK = {
    santa: { c: "#F0303A", cf: "#FFFFFF", b: "#5A2F1B", f: "boot", hem: "#FFFFFF" },
    robot: { c: "#AEB9DE", b: "#5A6CA8", bum: "#B8C3E6", f: "boot", st: [[0.02, "#C9D3F0", 3], [0.62, "#FFD21F", 2.5]], kn: "#C9D3F0" },
    astro: { c: "#F4F7FF", b: "#8C9AC8", bum: "#F4F7FF", f: "boot", st: [[0.55, "#FF8A1F", 3.5]], hem: "#FF8A1F" },
    ninja: { c: "#8E97D6", b: "#5C66A8", bum: "#8E97D6", f: "boot", st: [[0.75, "#E0303A", 3]], hem: "#E0303A" },
    elf: { c: "#F4F7FF", b: "#5A2F1B", bum: "#1FA35C", f: "curl", st: [[0.2, "#1FBF74", 3], [0.6, "#1FBF74", 3]], hem: "#E0303A" },
    mumie: { c: "#E8DFC4", b: "#D6CBA8", bum: "#E8DFC4", f: "bare", st: [[0.1, "#B5A97F", 2], [0.42, "#B5A97F", 2], [0.74, "#B5A97F", 2]] },
    zomb: { c: "#56608F", b: "#3A3550", b2: "#7FA262", bum: "#B4A878", f: "boot", f2: "bare", rag: 1 },
    medved: { c: "#F4F8FF", b: "#F4F8FF", pad: "#8FB0EA", bum: "#F4F8FF", f: "paw", w: 11, tail: "tuft", tc: "#F4F8FF" },
    sob2: { c: "#B07848", b: "#4A2E22", bum: "#B07848", f: "hoof", tail: "tuft", tc: "#F6E6C8" },
    deer: { c: "#8A5A3A", b: "#2E1D16", bum: "#8A5A3A", f: "hoof", tail: "tuft", tc: "#F6E6C8" },
    cert: { c: "#B07048", b: "#3A2540", bum: "#B07048", f: "hoof", tail: "cert", fur: "#8A5234" },
    pernik2: { c: "#C98243", b: "#C98243", bum: "#C98243", f: "stub", ice: 1, w: 10 },
    pern: { c: "#B5652B", b: "#6E3D20", bum: "#B5652B", f: "stub", ice: 1, w: 10 },
    rytir: { c: "#C2CCE8", b: "#7C89B8", bum: "#2B5BE0", f: "boot", st: [[0.02, "#2B5BE0", 4], [0.66, "#8E9BC6", 2]], hem: "#FFD21F" },
    pirat: { c: "#4659AC", b: "#8A4A22", cf: "#C27A3C", bum: "#4659AC", f: "boot", f2: "peg", hem: "#F0303A" },
    skel: { c: "#F4F7FF", b: "#F4F7FF", bum: "#3A4670", f: "bone", w: 4.5 },
    alien: { c: "#D3DCF2", b: "#4A5670", bum: "#D3DCF2", f: "boot", st: [[0.3, "#22C3E6", 2.5]] },
    shiba: { c: "#F29A3A", b: "#FFFFFF", bum: "#F29A3A", f: "paw", pad: "#F6A8B8", w: 9, tail: "curl" },
    capy: { c: "#A9774A", b: "#6B4426", bum: "#A9774A", f: "hoof", k: 0.72, w: 10, bw: 17 },
  };
  const K85SC = { red: "#F0303A", blue: "#3D8BFF", green: "#1FBF74", purple: "#8B4DF0", black: "#3A4670", gold: "#FFC21A" };
  function k85Leg(hx, a1, a2, toe, S, right) {
    const k = S.k || 1,
      w = S.w || 8.5,
      kx = hx + Math.sin(a1) * 15 * k,
      ky = 3 - Math.cos(a1) * 18 * k,
      ax = kx + Math.sin(a2) * 13 * k,
      ay = ky - Math.cos(a2) * 13 * k,
      sx = Math.sin(a2),
      sy = -Math.cos(a2),
      fx = Math.cos(a2) * toe,
      fy = Math.sin(a2) * toe,
      f = (right && S.f2) || S.f,
      b = (right && S.b2) || S.b;
    if (f === "peg") {
      zL(S.c, w, [hx, 4, kx, ky]);
      zL("#A8763C", 4.5, [kx, ky, ax + sx * 6, ay + sy * 6]);
      zL("#E0B878", 1.6, [kx - 1, ky, ax + sx * 6 - 1, ay + sy * 6]);
      zL("#5A3A1E", 6.5, [kx, ky, kx + sx * 1.5, ky + sy * 1.5], "butt");
      return [ax + sx * 6, ay + sy * 6, sx, sy];
    }
    if (f === "bone") {
      zL(S.c, w, [hx, 4, kx, ky]);
      zL(S.c, w - 0.5, [kx, ky, ax, ay]);
      zD(S.c, kx, ky, 3.6);
      zD("#C3D2F5", kx + 1, ky + 0.6, 1.3);
      zD(S.c, ax, ay, 3.2);
      zL(S.c, 3.4, [ax, ay, ax + fx * 8, ay + fy * 8]);
      for (const d of [-2.2, 0, 2.2]) zL(S.c, 1.5, [ax + fx * 8, ay + fy * 8, ax + fx * 11.5 + sx * d, ay + fy * 11.5 + sy * d]);
      return [ax, ay, sx, sy];
    }
    zL(S.c, w, [hx, 4, kx, ky, ax, ay]);
    // stín pravé strany nohy
    g.globalAlpha = 0.2;
    zL("#0C1B4D", w * 0.36, [hx + w * 0.3, 4, kx + w * 0.3, ky, ax + w * 0.3, ay], "butt");
    g.globalAlpha = 1;
    if (S.kn) zD(S.kn, kx, ky, 3);
    if (S.fur) for (const t of [0.25, 0.6]) zP(S.fur, [kx + (ax - kx) * t - 5, ky + (ay - ky) * t, kx + (ax - kx) * t - 1, ky + (ay - ky) * t - 3, kx + (ax - kx) * t - 1, ky + (ay - ky) * t + 3]);
    for (const s of S.st || []) {
      const px = kx + (ax - kx) * s[0],
        py = ky + (ay - ky) * s[0];
      zL(s[1], s[2], [px - sy * (w / 2), py + sx * (w / 2), px + sy * (w / 2), py - sx * (w / 2)], "butt");
    }
    if (S.ice) {
      const px = kx + (ax - kx) * 0.55,
        py = ky + (ay - ky) * 0.55,
        q = [];
      for (let i = -2; i <= 2; i++) q.push(px - sy * i * 2.4 + sx * (i % 2 ? 1.6 : -1.6), py + sx * i * 2.4 + sy * (i % 2 ? 1.6 : -1.6));
      zL("#FFFFFF", 1.8, q);
    }
    if (S.rag) zP(S.c, [ax - sy * 5, ay + sx * 5, ax + sx * 4 - sy * 2, ay + sy * 4 + sx * 2, ax, ay, ax + sx * 5 + sy * 2, ay + sy * 5 - sx * 2, ax + sy * 5, ay - sx * 5]);
    if (f === "boot") {
      zL(b, w + 0.5, [ax + sx * 1, ay + sy * 1, ax + sx * 5, ay + sy * 5]);
      zL(b, 7.5, [ax + sx * 4, ay + sy * 4, ax + sx * 4 + fx * 6, ay + sy * 4 + fy * 6]);
      g.globalAlpha = 0.28;
      zL("#0C1B4D", 2, [ax + sx * 7 - fx * 2.5, ay + sy * 7 - fy * 2.5, ax + sx * 7 + fx * 7, ay + sy * 7 + fy * 7], "butt");
      g.globalAlpha = 1;
      if (S.cf) zL(S.cf, w + 2.5, [ax - sx * 2.5, ay - sy * 2.5, ax + sx * 0.5, ay + sy * 0.5], "butt");
    } else if (f === "curl") {
      zL(b, w, [ax + sx * 1, ay + sy * 1, ax + sx * 4, ay + sy * 4]);
      zQ(b, 6.5, ax + sx * 4, ay + sy * 4, ax + sx * 5 + fx * 9, ay + sy * 5 + fy * 9, ax - sx * 1 + fx * 11, ay - sy * 1 + fy * 11);
      zD("#FFD21F", ax - sx * 2.5 + fx * 11.5, ay - sy * 2.5 + fy * 11.5, 2.4);
      zL("#E0303A", w + 2, [ax - sx * 2, ay - sy * 2, ax + sx * 0.5, ay + sy * 0.5], "butt");
    } else if (f === "hoof") {
      zL(b, w + 1, [ax + sx * 1.5, ay + sy * 1.5, ax + sx * 4.5, ay + sy * 4.5]);
      zL(b, 6, [ax + sx * 4, ay + sy * 4, ax + sx * 4 + fx * 3.5, ay + sy * 4 + fy * 3.5]);
    } else if (f === "paw") {
      zE(b, ax + sx * 3 + fx * 2, ay + sy * 3 + fy * 2, 7.5, 6, Math.atan2(fy, fx));
      zD(S.pad, ax + sx * 5 + fx * 2, ay + sy * 5 + fy * 2, 2.6);
      for (const d of [-3.4, 0.6, 4.6]) zD(S.pad, ax + sx * 8.4 + fx * d, ay + sy * 8.4 + fy * d, 1.3);
    } else if (f === "bare") {
      zL(b, w - 0.5, [ax + sx * 2, ay + sy * 2, ax + sx * 3 + fx * 6, ay + sy * 3 + fy * 6]);
      for (const d of [-2.5, 0, 2.5]) zD(b, ax + sx * (5.5 + d * 0.5) + fx * 9.5, ay + sy * (5.5 + d * 0.5) + fy * 9.5, 1.9);
    } else if (f === "stub") {
      zD(b, ax + sx * 1.5, ay + sy * 1.5, (w + 1.5) / 2);
    }
    return [ax + sx * 6, ay + sy * 6, sx, sy];
  }
  // čepice Santy (leží vedle)
  function k85Hat(x, y, rot, col) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    zP(col, [-9, 0, -2, -15, 9, 0]);
    zP(col, [-2, -15, 9, -10, 4, -4]);
    g.globalAlpha = 0.2;
    zP("#0C1B4D", [3, 0, 0, -12, 9, 0]);
    g.globalAlpha = 1;
    zD("#FFFFFF", 10, -9, 3.6);
    zR("#D5E2FF", -11, -2, 22, 6.5, 3.2);
    zR("#FFFFFF", -11, -3, 22, 5.5, 2.7);
    g.restore();
  }
  function k85Prop(id, x, d, L) {
    g.save();
    g.translate(x, 0);
    g.scale(d, 1);
    if (id === "peng") {
      k85Hat(0, -1, 0.25, "#E0303A");
    } else if (id === "robot") {
      zQ("#7C89B8", 2, -3, 1, 2, -9, 5, -14);
      zD("#FFD21F", 5, -15, 3.4);
      zD("#FFF1C2", 4.2, -16, 1.3);
      for (const [a, b, k] of [[-10, -12, 1], [14, -7, -1]]) zP("#FFD21F", [a, b - 6, a + 3 * k, b - 6, a + 0.5 * k, b - 1, a + 4 * k, b - 1, a - 2 * k, b + 7, a - 0.5 * k, b + 1, a - 3 * k, b + 1]);
      zD("#8C9AC8", -9, -2, 3.6);
      zD("#3A4A7A", -9, -2, 1.5);
    } else if (id === "astro") {
      zR("#C2CCE8", -8, -13, 16, 14, 4);
      zR("#F4F7FF", -8, -13, 11, 14, 4);
      zR("#FF8A1F", -8, -8, 16, 3, 0);
      zD("#3D8BFF", -3, -2.5, 1.8);
      zQ("#8C9AC8", 2, 6, -10, 14, -16, 12, -3);
    } else if (id === "ninja") {
      for (let i = 0; i < 4; i++) {
        g.save();
        g.translate(0, -6);
        g.rotate(0.3 + (i * Math.PI) / 2);
        zP(i % 2 ? "#8C9AC8" : "#C2CCE8", [0, -2.5, 9, 0, 0, 2.5]);
        g.restore();
      }
      zD("#3A4A7A", 0, -6, 1.6);
      zQ("#E0303A", 3, -16, -2, -10, -8, -5, -2);
    } else if (id === "elf") {
      g.save();
      g.rotate(-0.25);
      zP("#1FBF74", [-9, 0, 1, -17, 9, 0]);
      zP("#1FBF74", [1, -17, 10, -15, 5, -8]);
      g.globalAlpha = 0.2;
      zP("#0C1B4D", [3, 0, 1, -14, 9, 0]);
      g.globalAlpha = 1;
      zD("#FFD21F", 11, -15, 3);
      zR("#E0303A", -10, -4, 20, 5.5, 2);
      g.restore();
    } else if (id === "snow") {
      // cylindr + mrkev
      g.save();
      g.translate(0, 0);
      g.rotate(-0.3);
      zR("#1B2140", -10, -3.5, 20, 4, 2);
      zR("#2A3260", -6.5, -16, 13, 13, 2);
      zR("#E0303A", -6.5, -8, 13, 3.5, 0);
      g.restore();
      zP("#FF8A1F", [12, -1, 15.5, -13, 18.5, -1]);
      zL("#C85F0A", 1.2, [14.5, -5, 16.8, -5]);
    } else if (id === "mumie") {
      zQ("#E8DFC4", 3.2, -6, -1, 0, -10, 6, -3);
      zQ("#E8DFC4", 3.2, 6, -3, 10, 2, 14, -2);
      zQ("#B5A97F", 1, -5, -1.5, 0, -9, 5, -3.5);
    } else if (id === "ghost") {
      // malý plamínek duše
      zP("#B4A8E6", [-6, -9, -3, -19, 0, -14, 3, -21, 6, -9]);
      zD("#B4A8E6", 0, -9, 6.2);
      zD("#2A1F52", 0, -9, 4.2);
      zD("#D4FF5A", -1.6, -9.5, 1.3);
      zD("#D4FF5A", 1.9, -9.5, 1.3);
    } else if (id === "zomb") {
      g.save();
      g.rotate(0.2);
      zR("#3A3550", -7, -6.5, 14, 7, 3.2);
      zR("#3A3550", -7, -11, 7, 9, 2.5);
      zR("#1F1C30", -7, -1.5, 14, 2, 1);
      g.restore();
      zP("#7FA262", [12, 0, 12, -8, 14, -5, 15.5, -10, 17, -5, 19, -8, 19, 0]);
    } else if (id === "medved") {
      zQ("#2B5BE0", 5.5, -9, -2.5, 0, -8, 9, -2.5);
      zL("#FFFFFF", 5.5, [-3.6, -4.8, -1.2, -5.5], "butt");
      zL("#FFFFFF", 5.5, [3.2, -5.2, 5.4, -4.4], "butt");
      zR("#2B5BE0", 8, -5, 5, 5, 1);
    } else if (id === "sob2") {
      g.globalAlpha = 0.3;
      zD("#FF6A6A", 0, -6, 9.5);
      g.globalAlpha = 1;
      zD("#C81C28", 0.6, -5.4, 6);
      zD("#F0303A", 0, -6, 5.6);
      zD("#FFB4B4", -1.8, -7.8, 1.6);
    } else if (id === "deer") {
      zL("#E8D2A8", 3, [0, 1, 0, -9, -5, -17]);
      zL("#E8D2A8", 2.6, [0, -9, 6, -15]);
      zL("#E8D2A8", 2.4, [-2.6, -13, -8, -12]);
    } else if (id === "cert") {
      for (let i = 0; i < 4; i++) {
        g.strokeStyle = zm(i % 2 ? "#C2CCE8" : "#8C9AC8");
        g.lineWidth = 1.8;
        g.beginPath();
        g.ellipse(-8 + i * 5.2, -3 + (i % 2 ? -1.6 : 0), 3.6, 2.6, 0.2, 0, 7);
        g.stroke();
      }
      zP("#F4E6C8", [12, 0, 14, -9, 18, -11, 17, 0]);
    } else if (id === "pernik2") {
      zP("#E0303A", [0, -6, -8, -11, -8, -1]);
      zP("#E0303A", [0, -6, 8, -11, 8, -1]);
      zD("#B01C24", 0, -6, 2.3);
      zD("#C98243", 13, -2, 2.2);
      zD("#C98243", 17, -4.5, 1.4);
    } else if (id === "pern") {
      zD("#E0303A", -4, -4, 4);
      zD("#FF8A8A", -5.2, -5.4, 1.3);
      zD("#1FBF74", 5, -3.5, 3.5);
      zD("#8AE8B8", 4, -4.7, 1.1);
      zD("#B5652B", 12, -2, 1.8);
    } else if (id === "rytir") {
      g.save();
      g.rotate(0.28);
      zP("#F0303A", [-3, -13, -12, -22, -4, -21, 2, -26, 4, -14]);
      zR("#C2CCE8", -8.5, -15, 17, 16, 6);
      zR("#8C9AC8", 2, -15, 6.5, 16, 3);
      zR("#22305C", -6, -9, 10, 2.6, 1);
      zL("#22305C", 1.2, [-3, -5, -3, -1]);
      zL("#22305C", 1.2, [0.5, -5, 0.5, -1]);
      g.restore();
    } else if (id === "pirat") {
      g.save();
      g.rotate(-0.12);
      zP("#27357A", [-14, -1, -9, -8, 0, -14, 9, -8, 14, -1, 0, -4]);
      zP("#3A4CA8", [-14, -1, -9, -8, 0, -14, 3, -12, -2, -4]);
      zL("#FFD21F", 1.6, [-13, -1.5, 0, -4.5, 13, -1.5]);
      zD("#FFFFFF", 0, -8.5, 2.7);
      zR("#FFFFFF", -1.6, -7.5, 3.2, 2.6, 0.8);
      zD("#27357A", -1, -8.8, 0.8);
      zD("#27357A", 1, -8.8, 0.8);
      g.restore();
    } else if (id === "skel") {
      g.save();
      g.translate(0, -4);
      g.rotate(-0.35);
      zL("#F4F7FF", 3.4, [-7, 0, 7, 0]);
      for (const [a, b] of [[-8, -2], [-8, 2], [8, -2], [8, 2]]) zD("#F4F7FF", a, b, 2.4);
      g.restore();
    } else if (id === "alien") {
      // zelená ruka mává ze sněhu
      zL("#8BD13B", 5.5, [0, 2, 1, -9]);
      zL("#8BD13B", 3.2, [1, -9, -4, -15]);
      zL("#8BD13B", 3.2, [1, -9, 1.5, -17]);
      zL("#8BD13B", 3.2, [1, -9, 6.5, -14]);
      for (const [a, b] of [[-4, -15], [1.5, -17], [6.5, -14]]) zD("#B4F060", a, b, 2.3);
    } else if (id === "shiba") {
      zQ("#E0303A", 3.4, -8, -2, 0, -9, 8, -2);
      zD("#FFD21F", 0, -3.2, 2.6);
      zD("#C28400", 0, -2.6, 0.9);
    } else if (id === "capy") {
      zD("#E06A10", 0.8, -5.4, 6.4);
      zD("#FF8A1F", 0, -6, 6);
      zD("#FFC27A", -2, -8, 1.6);
      zP("#1FBF74", [0, -11, 6, -16, 7, -11]);
      zL("#128A52", 1.4, [0, -11, -1, -13.5]);
    }
    g.restore();
  }
  function k85Tail(S) {
    if (S.tail === "tuft") zD(S.tc, 0, -5, 4.6);
    else if (S.tail === "curl") {
      g.strokeStyle = zm("#F29A3A");
      g.lineWidth = 6;
      g.lineCap = "round";
      g.beginPath();
      g.arc(-1, -13, 6.5, 1.2, 1.2 + 4.6);
      g.stroke();
      zD("#FFFFFF", -1 + Math.cos(5.8) * 6.5, -13 + Math.sin(5.8) * 6.5, 3);
    } else if (S.tail === "cert") {
      g.strokeStyle = zm("#E8443E");
      g.lineWidth = 3.2;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-10, -1);
      g.bezierCurveTo(-22, -6, -14, -22, -24, -27);
      g.stroke();
      zP("#E8443E", [-31, -33, -20.5, -31.5, -27, -22]);
    }
  }
  // samotná postava: počátek = místo, kde mizí v podkladu; vrací výšku
  function k85Fig(L, pz) {
    const id = L.char,
      Z = K85POZ[pz],
      a = Z.a;
    if (id === "snow") {
      // sněhulák vzhůru nohama: prostřední koule napůl ve sněhu, na ní velká spodní koule; větvičkové ruce mávají podle pózy
      zL("#6B4A2E", 2.6, [-9, -6, -25 + a[0] * 5, -15 + a[0] * 8]);
      zL("#6B4A2E", 2, [-20, -12, -27, -8]);
      zL("#6B4A2E", 2, [-21, -13, -24, -21]);
      zL("#6B4A2E", 2.6, [9, -6, 25 + a[4] * 2, -13 - a[4] * 5]);
      zL("#6B4A2E", 2, [20, -11, 28, -9 - a[4] * 3]);
      zL("#6B4A2E", 2, [20, -11, 22, -19 - a[4] * 3]);
      for (const [cx, cy, r] of [[0, -2, 12.5], [0.5, -25, 15.5]]) {
        zD("#FFFFFF", cx, cy, r);
        g.save();
        g.beginPath();
        g.arc(cx, cy, r, 0, 7);
        g.clip();
        zR("#C3D2F5", cx + r * 0.38, cy - r, r, r * 2, 0);
        g.restore();
      }
      zE("#C3D2F5", 0, -13.2, 9, 1.8);
      zD("#22305C", -1, -8, 1.9);
      zD("#22305C", -2, -19, 2.1);
      zD("#22305C", -2.5, -28, 2.1);
      return -46;
    }
    if (id === "peng") {
      zP("#3A4A8C", [-3, -24, 0, -33, 4, -24]);
      zE("#5A6DB4", 0, -9, 15.5, 18);
      g.save();
      g.beginPath();
      g.ellipse(0, -9, 15.5, 18, 0, 0, 7);
      g.clip();
      zR("#3F5196", 6, -30, 12, 36, 0);
      zE("#FFFFFF", -2, 0, 9, 12);
      g.restore();
      for (const [hx, an, k] of [[-7, a[1] * 0.9 - 0.25, -1], [7, a[4] * 0.9 + 0.25, 1]]) {
        const sx = Math.sin(an),
          sy = -Math.cos(an),
          bx = hx + sx * 2,
          by = -23 + (1 - Math.abs(sy)) * 6;
        zL("#FF8A1F", 4.5, [bx, by, bx + sx * 7, by + sy * 7]);
        zP("#FF8A1F", [bx + sx * 5, by + sy * 5, bx + sx * 13 - sy * 7 * k * -1 * 0.2 - sy * 6, by + sy * 13 + sx * 6, bx + sx * 15, by + sy * 15, bx + sx * 13 + sy * 6, by + sy * 13 - sx * 6]);
        zL("#C85F0A", 1.2, [bx + sx * 9, by + sy * 9, bx + sx * 14, by + sy * 14]);
      }
      // křidélka
      zE("#3F5196", -16, -9, 4, 10, 0.5);
      zE("#3F5196", 16, -9, 4, 10, -0.5);
      return -40;
    }
    if (id === "ghost") {
      // cáry pláště místo nohou
      const tip = (hx, an, k) => {
        const sx = Math.sin(an) * 30,
          sy = -Math.cos(an) * 30;
        zP("#A996E0", [hx - 9, 3, hx + 9, 3, hx + sx + 5, sy + 4, hx + sx + 2, sy - 3, hx + sx - 1, sy + 3, hx + sx - 4, sy - 1, hx + sx - 7, sy + 5]);
        g.globalAlpha = 0.22;
        zP("#0C1B4D", [hx + 3, 3, hx + 9, 3, hx + sx + 5, sy + 4, hx + sx + 2, sy - 3]);
        g.globalAlpha = 1;
      };
      zE("#8E7BC8", 0, 1, 15, 9);
      tip(-6, a[1] * 0.8 - 0.12);
      tip(6, a[4] * 0.8 + 0.12);
      zQ("#6F5CB0", 2.2, -12, -3, 0, -8, 12, -3);
      return -34;
    }
    const S0 = K85SK[id] || K85SK.santa,
      S = id === "santa" ? Object.assign({}, S0, { c: K85SC[L.cv] || S0.c, bum: K85SC[L.cv] || S0.c }) : S0;
    k85Tail(S);
    zE(S.bum || S.c, 0, 2, S.bw || 14, 8.5);
    if (S.hem) zQ(S.hem, 3.2, -12.5, -1, 0, -7.5, 12.5, -1);
    const e1 = k85Leg(-6.5, a[0], a[1], a[2], S, 0),
      e2 = k85Leg(6.5, a[3], a[4], a[5], S, 1);
    return Math.min(e1[1], e2[1]) - 8;
  }
  // hladká hromádka: seznam [x, y] vrcholů, dole přesahuje do země (žádný šev)
  function k85Mound(c, pts, dn) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(pts[0][0], dn);
    g.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1],
        q = pts[i];
      g.bezierCurveTo((p[0] + q[0]) / 2, p[1], (p[0] + q[0]) / 2, q[1], q[0], q[1]);
    }
    g.lineTo(pts[pts.length - 1][0], dn);
    g.fill();
  }
  function k85Smoke(x, y, big) {
    akDot("#55648F", x + 2, y - 6, big ? 6 : 5);
    akDot("#6E7FAE", x + 7, y - 16, big ? 8 : 6.5);
    akDot("#8FA3CF", x + 3, y - 28, big ? 6 : 5);
    if (big) akDot("#8FA3CF", x + 10, y - 38, 4);
  }
  // raketa soupeře (šedá, ztlumená): špička v (0,-20), tryska v (0,15)
  function k85Rkt(x, y, rot, s) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(s, s);
    akPoly("#8E2630", [-8, 4, -15, 17, -8, 13]);
    akPoly("#8E2630", [8, 4, 15, 17, 8, 13]);
    akRR("#8D9AC0", -8, -12, 16, 26, 5);
    akRR("#B4C0E0", -8, -12, 10, 26, 5);
    akPoly("#B52A36", [-8, -9, 0, -23, 8, -9]);
    akDot("#22305C", 0, -1, 4.6);
    akDot("#5C86D8", 0, -1, 3.2);
    akRR("#3A4468", -5, 14, 10, 4, 1.5);
    g.restore();
  }
  const k85El = (c, x, y, rx, ry) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 7);
    g.fill();
  };
  // kresba jednoho soupeře; počátek: x soupeře, y = čára země v tom místě (nad mraky hladina oblaků).
  // O: { L: { char, cv }, pz, fl, P: krajina 0–3, bin: kontejner (jen město), G: barvy země vzhledu kola, T: barvy oblaků, I: voda a praskliny ledu, low }
  // Tři vrstvy: zadní část podkladu, raketa a postava (oříznuté v místě, kde mizí), přední okraj podkladu. Vrací výšku nejvyššího bodu postavy.
  function k85One(O) {
    const P = O.P,
      Z = K85POZ[O.pz],
      d = O.fl ? -1 : 1,
      id = O.L.char,
      G = O.G,
      T = O.T,
      I = O.I,
      sn = P === 3 ? G.ice : G.snow,
      rx = Z.r[0] * d,
      px = -Math.sign(rx) * (id === "snow" ? 36 : 31);
    let y0 = 0; // kde mizí postava
    // 1) zadní část podkladu
    if (P === 2) {
      y0 = -16;
      for (const [a, b, r] of [[-30, -2, 15], [-9, -9, 19], [14, -8, 18], [33, -1, 14], [rx * 1.1, -2, 14], [px, 0, 13]]) akDot(T[1], a, b + 4, r);
      akRR(T[1], -46, 0, 92, 50, 8);
    } else if (O.bin) {
      y0 = -31;
      // otevřené víko kontejneru vzadu
      zP("#128A52", [-21, -31, -15, -57, 27, -57, 21, -31]);
      zP("#0E6E42", [-21, -31, -15, -57, -11, -57, -17, -31]);
      zR("#0A2A3A", -20, -33, 40, 6, 2);
    } else if (P === 3) {
      // vzpříčené kry vzadu
      akPoly(sn[1], [-30, 4, -22, -17, -8, 4]);
      akPoly(I[0], [-22, -17, -8, 4, -14, 4]);
      akPoly(sn[1], [6, 4, 19, -21, 30, 4]);
      akPoly(I[0], [19, -21, 30, 4, 23, 4]);
      akPoly(sn[0], [-12, 4, -2, -12, 9, 4]);
    } else if (P === 1) k85Mound(sn[1], [[-58, 1], [-34, -15], [-8, -31], [14, -25], [36, -9], [60, 1]], 1);
    else k85Mound(sn[1], [[-46, 1], [-22, -14], [3, -19], [25, -10], [46, 1]], 1);
    // 2) raketa (zabořená špičkou, nebo leží)
    const ry = P === 2 ? -10 : 0;
    g.save();
    g.beginPath();
    g.rect(-90, -120, 180, 120 + ry + 3);
    g.clip();
    if (Z.r[3]) k85Rkt(rx, ry - 8, (Math.PI / 2 + 0.12) * d, 1);
    else k85Rkt(rx, ry - 9, Math.PI + Z.r[1] * d, 1.05);
    g.restore();
    if (Z.r[2] && !O.low) k85Smoke(rx + Math.sin(Z.r[1] * d) * 17 - 3, ry - 9 - Math.cos(Z.r[1]) * 17, O.pz === 3);
    // 3) postava
    g.save();
    g.translate(0, y0);
    g.beginPath();
    g.rect(-70, -120, 140, 120 + 3.5);
    g.clip();
    g.scale(d, 1);
    const top = k85Fig(O.L, O.pz) + y0;
    g.restore();
    // 4) přední okraj podkladu
    if (P === 2) {
      for (const [a, b, r] of [[-22, 4, 13], [-4, 1, 14], [15, 3, 13], [rx, 2, 11], [rx + 13 * d, 7, 9], [-36, 9, 10], [36, 9, 10]]) akDot(T[0], a, b, r);
      akDot(T[0], px, 6, 10);
    } else if (O.bin) {
      zR("#128A52", -21, -30, 42, 31, 3);
      zR("#1FBF74", -21, -30, 31, 31, 3);
      zR("#128A52", -23, -32, 46, 5, 2);
      zR("#3BD98C", -23, -32, 34, 3, 1.5);
      zR("#128A52", -13, -20, 3, 16, 1);
      zR("#128A52", -4, -20, 3, 16, 1);
      zR("#128A52", 5, -20, 3, 16, 1);
      // sníh na okraji a u paty (navazuje na zem)
      akDot(sn[0], -16, -33, 5);
      akDot(sn[0], -9, -32, 4);
      akDot(sn[0], 14, -33, 4.5);
      k85Mound(sn[0], [[-36, 5], [-22, -4], [0, -1], [22, -5], [38, 5]], 9);
      k85Mound(sn[0], [[rx - 22, 5], [rx, -7], [rx + 22, 5]], 9);
    } else if (P === 3) {
      // díra v ledu, praskliny a úlomky
      akPoly(sn[0], [-34, 4, -26, -5, -13, 4]);
      akPoly(sn[2], [-26, -5, -13, 4, -19, 4]);
      akPoly(sn[0], [12, 4, 24, -7, 34, 4]);
      akPoly(sn[2], [12, 4, 24, -7, 19, 4]);
      k85El(I[0], 0, 3, 17, 4.5);
      k85El(I[1], 0, 4, 13, 3);
      g.strokeStyle = I[2];
      g.lineWidth = 1.6;
      g.lineCap = "round";
      g.beginPath();
      for (const [a, b, c, e, f, h] of [[-17, 5, -30, 9, -44, 7], [16, 5, 31, 10, 47, 8], [-6, 8, -11, 14, -24, 17], [8, 8, 14, 15, 10, 21], [rx - 6, 5, rx - 12, 10, rx - 20, 9], [rx + 6, 5, rx + 13, 9, rx + 22, 12]]) {
        g.moveTo(a, b);
        g.lineTo(c, e);
        g.lineTo(f, h);
      }
      g.stroke();
      akPoly(sn[0], [rx - 9, 5, rx - 5, -4, rx + 1, 5]);
      akPoly(sn[1], [rx + 2, 5, rx + 8, -3, rx + 11, 5]);
    } else {
      const w = P === 1 ? 1.15 : 1;
      k85Mound(sn[0], [[-40 * w, 5], [-21 * w, -4], [-6, -1], [8, -1], [22 * w, -5], [40 * w, 5]], 9);
      k85Mound(sn[0], [[rx - 20, 5], [rx - 4, -6], [rx + 10, -3], [rx + 22, 5]], 9);
      k85El(sn[1], 0, 0.5, 13, 2.6);
      if (P === 1) {
        // hrudky odhrnutého sněhu
        akDot(sn[0], -44, 1, 6);
        akDot(sn[0], 49, 2, 5);
        akDot(sn[1], -34, -9, 3);
        akDot(sn[0], 33, -9, 4.5);
      }
    }
    // 5) co leží vedle (poznávací věc skinu; Santa čepici jen v pózách, kde spadla)
    g.save();
    g.translate(0, P === 2 ? -6 : 1);
    if (id === "santa") {
      if (Z.hat === 1) k85Hat(px, 0, -0.2 * d, K85SC[O.L.cv] || "#F0303A");
    } else k85Prop(id, px, -Math.sign(px), O.L);
    g.restore();
    if (P === 2) akDot(T[0], px - 8, 6, 7);
    // 6) odlétlý kousek
    if (!O.low) akDot(P === 2 ? T[0] : P === 3 ? sn[2] : sn[0], -Math.sign(px) * 17, y0 - 11, 2.4);
    return top;
  }
  // póza, zrcadlení a městský podklad pevně z přezdívky (stejný hráč = vždy stejně)
  function k85Pose(nm) {
    let h = 0;
    for (const ch of String(nm || "ty")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return { pz: h % 5, fl: (h >> 4) & 1, bin: (h >> 5) & 1 };
  }
  // skin z dat tabulky (look = '{"c":…,"cv":…}'); neznámý nebo chybějící = výchozí Santa
  function k85Look(look) {
    try {
      const o = look ? (typeof look === "string" ? JSON.parse(look) : look) : null;
      if (o && o.c && item("char", o.c)[0] === o.c) {
        const f = k17Fig(o.c, o.cv);
        if (f.char === "santa" || f.char === "peng" || f.char === "snow" || f.char === "ghost" || K85SK[f.char]) return { char: f.char, cv: f.char === "santa" ? (K85SC[f.cv] ? f.cv : "red") : "" };
      }
    } catch (e) {}
    return { char: "santa", cv: "red" };
  }
  // zásoba předkreslených obrázků: nejvýš K85.CN pláten, nejstarší se zahazuje; při změně měřítka se zahodí všechna
  function k85Spr(key, x, y, w, h, ax, ay, fn) {
    const S = Math.round(K * CAM.z * 1000) / 1000,
      C = K85.C;
    if (K85.S !== S) {
      C.clear();
      K85.S = S;
    }
    let c = C.get(key);
    if (!c) {
      while (C.size >= K85.CN) C.delete(C.keys().next().value);
      c = document.createElement("canvas");
      c.width = Math.max(1, Math.ceil(w * S));
      c.height = Math.max(1, Math.ceil(h * S));
      const x2 = c.getContext("2d"),
        g0 = g;
      x2.setTransform(S, 0, 0, S, 0, 0);
      x2.translate(ax, ay);
      g = x2;
      try {
        c.k85 = fn();
      } finally {
        g = g0;
      }
      C.set(key, c);
      K85.mk++;
    }
    const m = g.getTransform();
    if (m.b === 0 && m.c === 0 && Math.abs(m.a - S) < 0.002 && Math.abs(m.d - S) < 0.002) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(c, Math.round(m.a * (x - ax) + m.e), Math.round(m.d * (y - ay) + m.f));
      g.setTransform(m);
    } else g.drawImage(c, x - ax, y - ay, w, h);
    return c.k85;
  }
  const k85T = (f, c, s, x, y, al) => {
    g.font = f;
    g.fillStyle = c;
    g.textAlign = al || "left";
    g.fillText(s, x, y);
    g.textAlign = "left";
  };
  // jmenovka nad postavou: pořadí a přezdívka; první tři místa medaile s číslem, korunka a rámeček v barvě medaile; vlastní rekord žlutá „TY · tvůj rekord“.
  // Počátek = špička šipky (střed dole). q: { pos, nm, me, n: počet dalších ve skupině }
  function k85TagM(q) {
    const F = K85.F,
      me = q.me,
      m = me ? null : K85.M[q.pos],
      nm = me ? TXT84.me : k84Cut(F.n, q.nm, 130),
      rk = me || !q.pos ? "" : q.pos + ".",
      pl = q.n ? "+" + q.n : "",
      pw = pl ? Math.ceil(akTW(F.s, pl)) + 14 : 0,
      cw = me ? akTW(F.s, TXT84.meS) + 8 : m ? 28 : rk ? akTW(F.n, rk) + 5 : 0,
      w = Math.ceil(akTW(me ? F.b : F.n, nm) + cw + 22 + (pw ? pw + 5 : 0));
    // hw = půlka šířky obrázku (vlastní rekord má vedle lucernu), up / dn = kolik místa nad a pod špičkou šipky
    return { me, m, nm, rk, pl, pw, cw, w, pos: q.pos, h: me ? 36 : 32, hw: Math.max(Math.ceil(w / 2) + 4, me ? 90 : 0), up: me ? 52 : m ? 70 : 48, dn: me ? 18 : 2 };
  }
  function k85Tag(T) {
    const F = K85.F,
      { me, m, nm, rk, pl, pw, cw, w, h } = T,
      q = T,
      x0 = -w / 2,
      yt = -11 - h,
      bd = m ? m[0] : me ? "#C28400" : "#3158C4",
      by = yt + h / 2 + 6.5;
    akPoly(bd, [-7, yt + h, 7, yt + h, 0, yt + h + 9]);
    akRR(m ? m[1] : me ? "#8A5C00" : "#050D2E", x0 - 2.5, yt - 2.5, w + 5, h + 8, 14);
    akRR(bd, x0 - 2.5, yt - 2.5, w + 5, h + 5, 14);
    akRR(me ? "#FFD21F" : "#0C1B4D", x0, yt, w, h, 11.5);
    if (m) {
      // korunka a medaile s číslem
      akPoly(m[1], [-15, yt - 3, -17, yt - 19, -8, yt - 11, 0, yt - 22, 8, yt - 11, 17, yt - 19, 15, yt - 3]);
      akPoly(m[0], [-13, yt - 3, -15, yt - 16, -7.5, yt - 9, 0, yt - 19, 7.5, yt - 9, 15, yt - 16, 13, yt - 3]);
      const cx = x0 + 21,
        cy = yt + h / 2 + 2,
        r = 11;
      akPoly("#3D8BFF", [cx - r * 0.85, cy - r * 1.55, cx - r * 0.1, cy - r * 1.55, cx + r * 0.3, cy - r * 0.5, cx - r * 0.45, cy - r * 0.5]);
      akPoly("#2B5BE0", [cx + r * 0.85, cy - r * 1.55, cx + r * 0.1, cy - r * 1.55, cx - r * 0.3, cy - r * 0.5, cx + r * 0.45, cy - r * 0.5]);
      akDot(m[1], cx, cy + 1.5, r);
      akDot(m[0], cx, cy, r - 0.5);
      k85T(F.m, m[2], String(q.pos), cx, cy + r * 0.48, "center");
      k85T(F.n, "#FFFFFF", nm, x0 + 11 + cw, by);
    } else if (me) {
      k85T(F.b, "#3A2600", nm, x0 + 11, yt + h / 2 + 8.5);
      k85T(F.s, "#7A5200", TXT84.meS, x0 + 11 + akTW(F.b, nm) + 8, yt + h / 2 + 6);
    } else {
      if (rk) k85T(F.n, "#7C9AE8", rk, x0 + 11, by);
      k85T(F.n, "#FFFFFF", nm, x0 + 11 + cw, by);
    }
    if (pl) {
      // skupina blízkých soupeřů: kolik dalších spadlo hned vedle
      akRR(m ? m[1] : "#27439A", x0 + w - pw - 6, yt + 5, pw, h - 10, 11);
      k85T(F.s, m ? m[2] : "#D5E2FF", pl, x0 + w - pw / 2 - 6, yt + h / 2 + 5.5, "center");
    }
    return w + 5;
  }
  // lucerna u vlastního rekordu (po překonání svítí naplno; při „méně efektů“ bez záře)
  function k85Lant(x, y, lit, low) {
    if (!low) {
      g.globalAlpha = lit ? 0.3 : 0.14;
      akDot("#fde047", x, y - 14, 21);
      g.globalAlpha = 1;
    }
    akPoly("#1f2937", [x - 9, y - 25, x, y - 33, x + 9, y - 25]);
    akRR("#1f2937", x - 7, y - 5, 14, 5, 1);
    akRR(lit ? "#FFD21F" : "#D9B860", x - 5.5, y - 25, 11, 20, 1);
    akRR(lit ? "#FFF7D6" : "#F0DC9A", x - 2, y - 21, 4, 11, 1);
  }
  // krajina a vzhled kola v místě x: pevně od ukotvení (za přechodu mezi kapitolami patří místo vpravo od hranice už nové krajině)
  function k85Where(o, x) {
    if (o.P != null) return o;
    const z = PR.on ? (x > PR.m ? PR.z1 : PR.z0) : zi;
    let P = PR.on ? Math.floor(z / 3) : pas;
    if (PR.on && P === 3 && WL[PR.z1].gr !== "ice") P = 0; // pól → les: zem se kreslí už sněhová
    const w = { P, lk: PR.on ? R3.z[z] : R3.yr, gc: P === 2 ? (BGT[z] && BGT[z].gc) || BGT[6].gc : null };
    if (o.a != null) Object.assign(o, w);
    return w;
  }
  // jeden soupeř (nebo vlastní rekord) v krajině: postava s podkladem z předkresleného obrázku a jmenovka nad ní
  function k85Put(o, x, low, lit) {
    const q = o.q,
      w = k85Where(o, x),
      P = w.P,
      bin = P === 1 && q.z.bin ? 1 : 0,
      L = q.z.L,
      gy = P === 2 ? GROUND - 8 : GROUND + 2 + Math.sin((x + dist) / 70) * 4 + Math.sin((x + dist) / 23) * 1.5,
      ZS = K85.ZS,
      top = k85Spr("f" + L.char + "|" + L.cv + "|" + q.z.pz + q.z.fl + P + bin + "|" + w.lk + (w.gc ? w.gc[0] + w.gc[1] : "") + (low ? "l" : ""), x, gy, 216, P === 2 ? 152 : 106, 108, 92, () => {
        const Q = (ROKPAL[w.lk] && ROKPAL[w.lk].gr) || GR0;
        g.scale(ZS, ZS);
        return rokAs(w.lk, () => k85One({ L, pz: q.z.pz, fl: q.z.fl, P, bin, G: Q, T: w.gc, I: w.lk ? [BGICE.b[0], BGICE.sea, BGICE.sh] : ["#2B86CC", "#1B5FA0", "#5FB4E0"], low }));
      }),
      ya = Math.min(top, -44) * ZS - 4 - (o.up ? 46 : 0),
      lx = q.me ? (K85POZ[q.z.pz].r[0] * (q.z.fl ? -1 : 1) > 0 ? -1 : 1) * 66 : 0;
    // tyč lucerny až k zemi (délka podle místa, proto mimo obrázek)
    if (q.me) akRR("#4A3220", x + lx - 2.5, gy + ya + 6, 5, -ya - 3 + (P === 2 ? 12 : 0), 2);
    const T = o.tm || (o.tm = k85TagM({ pos: q.pos, nm: q.nm, me: q.me, n: o.n }));
    o.w = k85Spr("t" + (q.me ? "me" + (lit ? 1 : 0) + (q.z.pz + "" + q.z.fl) + P : q.pos + "|" + q.nm + "|" + (o.n || 0)) + (low ? "l" : ""), x, gy + ya, T.hw * 2, T.up + T.dn, T.hw, T.up, () => {
      if (q.me) k85Lant(lx, 8, lit, low); // lucerna na tyči vedle (na straně bez rakety)
      return k85Tag(T);
    });
    o.y = gy;
    o.top = gy + ya - 11 - (q.me ? 36 : 32);
  }
  function k84Draw() {
    if (!K84.on || !K21.fly || st === "menu") return;
    const t0 = K84.pf ? performance.now() : 0,
      low = isLowFx(),
      wt = nvWait() || LT.frz;
    let n = 0;
    for (const s of K84.G) {
      const x = k84X(s, wt);
      if (x > -140 && x < VW + 140) k85Put(s, x, low, 0), n++;
    }
    if (K84.me) {
      const x = k84X(K84.me, wt);
      if (x > -140 && x < VW + 140) k85Put(K84.me, x, low, K84.mi >= 0 && K84.ti > K84.mi), n++;
    }
    K84.vis = n;
    if (K84.pf) (K84.pf.ms += performance.now() - t0), K84.pf.n++;
  }
  // krok letu: koho hráč právě předletěl (skóre letu je vyšší než jeho) → ukazatel v liště přeskočí na dalšího (žádná hláška);
  // vlastní rekord týdne → ukazatel chvíli říká „Nový rekord týdne“
  function k84Step() {
    const T = K84.T;
    if (K84.ti >= T.length) return;
    const sc = score();
    if (sc <= T[K84.ti].sc) return;
    while (K84.ti < T.length && sc > T[K84.ti].sc) {
      const q = T[K84.ti++];
      if (q.me) K84.recT = flame;
      K84.log.push({ k: q.me ? "rec" : "past", nm: q.nm, T: Math.round(rmT() * 10) / 10 });
    }
    K84.bump = flame;
  }
  // ukazatel nejbližšího soupeře vpravo od pruhu kola (tam, kam najíždí karta splněné mise – ta má přednost)
  function k84Hud() {
    K84.hud = null;
    if (!K84.on || (st !== "play" && st !== "dead") || (k7Q[0] && k7F)) return;
    const T = K84.T,
      q = T[K84.ti],
      opp = T.slice(K84.ti).filter((o) => !o.me).length,
      fN = AKF.t,
      fS = "700 13px 'Baloo 2',Arial",
      fC = AKF.b;
    let nm, sub, cd = "", subC = AK.wl, tile = 0;
    if (!q) {
      nm = TXT84.first;
      sub = TXT84.recNew;
      subC = AK.y;
      tile = 2;
    } else if (flame - K84.recT < K84.RT) {
      // právě překonaný vlastní rekord: chvíli stav „Nový rekord týdne“, pak další soupeř
      nm = TXT84.recNew;
      sub = t84("place", { n: opp + 1 });
      subC = AK.y;
      tile = 3;
    } else {
      cd = String(Math.max(1, Math.ceil(q.p - rmT() - 1e-6)));
      if (q.me) {
        nm = opp ? TXT84.rec : TXT84.first;
        sub = opp ? t84("place", { n: opp + 1 }) : TXT84.firstS;
        tile = 1;
      } else {
        nm = k84Cut(fN, q.nm, 122);
        sub = q.pos ? t84("place", { n: q.pos }) : "";
      }
    }
    const tw = Math.max(akTW(fN, nm), akTW(fS, sub)),
      cw = cd ? akTW(fS, TXT84.za) + 5 + akNW(fC, cd) + 3 + akTW(fC, "s") : 0,
      w = Math.ceil(42 + tw + (cw ? 14 + cw : 0) + 13),
      x = 892 - w,
      b = isLowFx() ? 0 : Math.max(0, 1 - (flame - K84.bump) / 0.3),
      y0 = 6 - 5 * Math.sin(b * Math.PI);
    K84.hud = { x, y: 6, w, h: 43, nm, sub, cd, tile };
    akRR(AK.sh, x, y0 + 3, w, 40, 12);
    akRR(AK.nv, x, y0, w, 40, 12);
    if (tile) {
      akRR(tile > 1 ? AK.y : K21C.p, x + 6, y0 + 6, 28, 28, 8);
      g.font = "800 13px 'Baloo 2',Arial";
      g.fillStyle = tile > 1 ? AK.sh : AK.w;
      g.textAlign = "center";
      g.fillText(tile === 2 ? "1." : TXT84.me, x + 20, y0 + 25);
      g.textAlign = "left";
    } else {
      const av = k84Av(q.look);
      if (av) g.drawImage(av, x + 6, y0 + 6, 28, 28);
    }
    g.font = fN;
    g.fillStyle = AK.w;
    g.fillText(nm, x + 42, y0 + 18.5);
    g.font = fS;
    g.fillStyle = subC;
    g.fillText(sub, x + 42, y0 + 33);
    if (cd) {
      let cx = x + w - 13 - cw;
      g.fillStyle = AK.wl;
      g.fillText(TXT84.za, cx, y0 + 27);
      cx += akTW(fS, TXT84.za) + 5;
      g.font = fC;
      g.fillStyle = AK.y;
      for (const ch of cd) {
        g.fillText(ch, cx, y0 + 27.5);
        cx += akTW(fC, ch);
      }
      g.fillText("s", cx + 3, y0 + 27.5);
    }
  }
  // ---- mety týdne a první let dne (stav ze serveru: nr_info.rm_mety = { p: [[skóre, dárky] × 3], mam: [1, 2], den: { s, d, je } }) ----
  function k84Info() {
    const m = (N8.st().info || {}).rm_mety;
    if (!m || !Array.isArray(m.p) || m.p.length !== 3 || m.p.some((q) => !Array.isArray(q) || !(+q[0] > 0) || !(+q[1] > 0))) return null;
    return { p: m.p.map((q) => [+q[0], +q[1]]), mam: Array.isArray(m.mam) ? m.mam.map(Number) : [], den: m.den && +m.den.d > 0 ? { d: +m.den.d, s: +m.den.s || 0, je: !!m.den.je } : null };
  }
  // K85: karta met týdne (před startem malá pod odměnami, po letu velká vlevo: o.po). Tři řádky s medailí: splněná má fajfku, právě získaná
  // (o.nw = čísla met z odpovědi letu) je zvýrazněná fialově, před startem je zvýrazněná nejbližší nesplněná. Pod nimi kolik sekund letu
  // chybí k další metě (podle rekordu týdne o.wb) a pruh 0 → Zlato se značkami Bronzu a Stříbra.
  function k85MetyH(I, o) {
    const wb = o.wb || 0,
      nw = o.nw || [],
      nx = [0, 1, 2].find((i) => I.mam.indexOf(i + 1) < 0),
      P = I.p.map((q) => rmP(q[0])),
      done = I.mam.filter((m) => m >= 1 && m <= 3).length,
      row = (q, i) => {
        const ok = I.mam.indexOf(i + 1) >= 0,
          c = nw.indexOf(i + 1) >= 0 ? "nw" : ok ? "ok" : i === nx ? "nx" : "of";
        return '<div class="r ' + c + '" data-m="' + (i + 1) + '"><i>' + K12MED(i + 1) + "</i><b>" + TXT84.mN[i] + "</b><em>" + (c === "ok" ? ai("check") : "+" + akN(q[1]) + ai("gift")) + "</em></div>";
      },
      ft =
        nx == null
          ? TXT84.all
          : wb > 0 && wb >= I.p[nx][0]
            ? t84("from2", { m: TXT84.mN[nx], n: Math.round(P[nx]) })
            : t84("to", { m: TXT84.mG[nx] }) + " <u>" + k84Gap(wb, I.p[nx][0]) + "\u00a0s</u>";
    return (
      (o.po ? "" : '<div class="k85mh">' + TXT84.mety + "</div>") +
      '<div class="k85m' + (o.po ? " po" : "") + '" id="k85M" role="group" aria-label="' + TXT84.mety + '"><h4>' + TXT84.mety + '</h4><div class="rs"><div class="ln"><u style="height:' + (done >= 3 ? 128 : done >= 2 ? 64 : 0) + 'px"></u></div>' +
      I.p.map(row).join("") +
      '</div><div class="f"><span>' + ft + '</span><div class="bar"><u style="width:' + Math.round(Math.max(0, Math.min(1, rmP(wb) / P[2])) * 100) + '%"></u><s style="left:' + Math.round((P[0] / P[2]) * 100) + '%"></s><s style="left:' + Math.round((P[1] / P[2]) * 100) + '%"></s></div></div></div>'
    );
  }
  // K85: střed obrazovky před startem – cesta čtyř krajin se smyčkou zpět, tři pravidla v řádku, sedm ikon (neplatí × / platí fajfka)
  const k85Ic = () => ({
    up: '<g color="#FFD21F">' + SHI.up + "</g>",
    head: SHI.head,
    sh: SHI.sh,
    char: '<g color="#FFFFFF">' + SHI.char + "</g>",
    pack: '<path d="M12 1.500c3.200 2.600 4.700 6 4.700 10v5.500H7.300v-5.500c0-4 1.500-7.400 4.700-10z" fill="#E4ECFF"/><circle cx="12" cy="9.500" r="2.300" fill="#2B5BE0"/><path d="M7.300 12.500l-3.300 4v3.500l3.300-2zM16.700 12.500l3.300 4v3.500l-3.300-2z" fill="#F0303A"/><path d="M9.500 18h5L12 23z" fill="#FFD21F"/>',
    trail: '<path d="M16.500 2l1.800 4.200 4.200 1.800-4.200 1.800-1.800 4.200-1.800-4.200L10.500 8l4.200-1.800z" fill="#FFD21F"/><circle cx="9" cy="14.500" r="2.800" fill="#FFAE2B"/><circle cx="4.800" cy="19" r="2" fill="#F2B400"/><circle cx="2" cy="22" r="1.100" fill="#C28400"/>',
    gad: '<g color="#B9ACF5">' + SHI.gad + "</g>",
  });
  function k85PreH() {
    const IC = k85Ic(),
      ic = (k, i, no) => '<i class="' + (no ? "no" : "ya") + '" role="img" aria-label="' + (no ? TXT21.no : TXT21.yes) + ": " + (no ? TXT21.noL : TXT21.yesL)[i] + '"><svg viewBox="0 0 24 24">' + IC[k] + "</svg><u>" + ai(no ? "x" : "check") + "</u></i>";
    return (
      '<div class="k85w" role="img" aria-label="' + TXT21.route.join(" → ") + " → " + TXT21.loop + '"><svg viewBox="0 0 452 152" aria-hidden="true">' +
      '<path d="M75 47H378" fill="none" stroke="#3158C4" stroke-width="7" stroke-dasharray="2 13" stroke-linecap="round"/>' +
      '<path d="M415 47h14a16 16 0 0 1 16 16v64a16 16 0 0 1-16 16H23a16 16 0 0 1-16-16v-64a16 16 0 0 1 16-16h6" fill="none" stroke="#3158C4" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M23 38L40 47L23 56z" fill="#FFD21F"/>' +
      [126, 227, 328].map((x) => '<path d="M' + (x - 6) + " 40L" + (x + 6) + " 47L" + (x - 6) + ' 54z" fill="#FFD21F"/>').join("") +
      "</svg>" +
      TXT21.route.map((n, i) => '<div class="k85ti" style="left:' + (38 + i * 101) + 'px"><svg viewBox="0 0 64 60">' + PIC[i] + "</svg><b>" + n + "</b>" + (i ? "" : "<u>" + TXT21.start + "</u>") + "</div>").join("") +
      '<span class="k85lp"><svg viewBox="0 0 24 24"><path d="M19.500 12a7.500 7.500 0 1 1-2.600-5.700" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M14.500 3.200l5.800 1.300-1.500 5.800z" fill="currentColor"/></svg>' + TXT21.loop + "</span></div>" +
      '<div class="k85ru">' + ["play", "x", "loop"].map((k, i) => "<div><u>" + (k === "loop" ? "∞" : ai(k)) + "</u><span>" + TXT21.rules[i] + "</span></div>").join("") + "</div>" +
      '<div class="k85ic" id="k85I">' + ["up", "head", "sh"].map((k, i) => ic(k, i, 1)).join("") + "<s></s>" + ["char", "pack", "trail", "gad"].map((k, i) => ic(k, i, 0)).join("") + "</div>"
    );
  }
  const k84DayH = (I) => (I.den && !I.den.je ? '<div class="k84d" id="k84D">' + TXT84.day + " <b>+" + akN(I.den.d) + "</b>" + ai("gift") + "</div>" : "");
  // po letu: co server právě připsal (odpověď letu). První let dne = oslavná karta; nové mety se ukážou zvýrazněné v kartě met vlevo
  // (K85, k85MetyH – zvláštní kartu nemají). Stav v nr_info se srovná hned, ať další start ukazuje pravdu.
  function k84Cards(d) {
    const M = d && Array.isArray(d.meta) ? d.meta.filter((q) => q && +q.m >= 1 && +q.m <= 3 && +q.d > 0) : [],
      den = d ? +d.den || 0 : 0,
      C = [];
    if (!M.length && !den) return C;
    if (den) C.push({ c: "k84c dn", ic: "check", h: TXT84.day, r: '<em class="p3g">+' + akN(den) + ai("gift") + "</em>" });
    K84.res = { meta: M.map((q) => +q.m), den };
    K84.endB = M.reduce((a, q) => a + +q.d, 0) + den;
    const R = (N8.st().info || {}).rm_mety;
    if (R) {
      if (Array.isArray(R.mam)) for (const q of M) if (R.mam.indexOf(+q.m) < 0) R.mam.push(+q.m);
      if (den && R.den) R.den.je = true;
    }
    return C;
  }
  // ===================== konec bloku K84 =====================
  // <<< K21
