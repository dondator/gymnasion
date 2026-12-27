  // >>> K50 – HLAVNÍ MENU (schváleno 24. 12.: A4, varianta 1). Nahoře profil a pohár + medaile + nastavení ve dvou stejných panelech, uprostřed
  // Santa (klepnutím se převléká), Hrát s rokem a pasáží, ze které se poletí, pod ním výbava na příští let; dole Rudý měsíc, Mapa, Mise a Obchod,
  // každé tlačítko svou barvou. Vlevo Nabídka dne (jen když ji nabidkaDne() vrátí), vpravo Denní dárek; po vyzvednutí na jeho místě Tvůj
  // týden (Rudý měsíc), bez žebříčku mise dne.
  // Každý prvek má klíč v MNP = pravidlo, kdy ho hráč vidí (dnešní postupné odemykání unl()). mnUkaz(klíč, true / false / null) ho ukáže,
  // schová, nebo vrátí k pravidlu – jediné místo pro budoucí odemykání s bublinami.
  const MNP = {
      pohar: () => unl().rm,
      // K92: konce pasáží už medaile nejsou, tlačítko se proto ukáže po první dokončené pasáži jako dřív (jinak až s první medailí)
      med: () => unl().shop && (medCnt() > 0 || medWait().length > 0 || pasU >= 1),
      nab: () => unl().chars,
      darek: () => unl().shop,
      tyden: () => k21Open(),
      rm: () => k21Show(),
      mapa: () => secU > 0 || yr >= 2,
      mise: () => unl().mise,
      obchod: () => unl().shop,
      vybava: () => unl().one,
      prevlek: () => unl().chars,
    },
    MNO = {},
    mnVidi = (k) => (MNO[k] == null ? !!MNP[k]() : MNO[k]);
  function mnUkaz(k, v) {
    if (v == null) delete MNO[k];
    else MNO[k] = !!v;
    if (screen === "menu") showMenu();
  }
  // Nabídka dne je z K51 (nabidkaDne(), událost "nabidka"); NABT = podstrčená nabídka pro zkoušky (__t.nabidka).
  const TXT50 = { tom: "Zítra ", week: "Tvůj týden", rew: "Odměna", look: "Převléknout", done: "Splněno", vzat: "Vyzvednuto" };
  // malá zimní krajina do karet: stejné barvy jako pozadí menu
  const mnSc = (m, my = 46) =>
      '<svg viewBox="0 0 312 172" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="250" cy="' + my + '" r="27" fill="#FFF1C2"/>' +
      akStars([[30, 34, 5], [66, 78, 4], [206, 26, 4], [292, 92, 4], [110, 22, 4]], "#fff") +
      '<path d="M0 118Q60 92 120 112T236 104T312 114V172H0Z" fill="#142C74"/><path d="M0 134Q70 116 140 130T312 124V172H0Z" fill="#1B3A96"/>' +
      akTree(8, 96, 34, 54) + akTree(40, 108, 26, 42) + akTree(272, 98, 34, 54) +
      '<path d="M0 ' + m + "Q80 " + (m - 10) + " 160 " + (m - 1) + "T312 " + (m - 5) + 'V172H0Z" fill="#fff"/></svg>',
    mnMap =
      '<svg viewBox="0 0 78 66"><path d="M4 14L27 6V54L4 61Z" fill="#FFF1C2"/><path d="M27 6L51 14V61L27 54Z" fill="#F3DDA0"/><path d="M51 14L74 6V53L51 61Z" fill="#FFF1C2"/><path d="M4 47Q15 38 27 42V54L4 61Z" fill="#1FBF74"/><path d="M27 42Q40 48 51 44V61L27 54Z" fill="#12834E"/><path d="M51 44Q64 36 74 40V53L51 61Z" fill="#1FBF74"/><path d="M12 27L18 37H6Z M20 23L26 34H14Z" fill="#0E6B5C"/><path d="M14 45Q26 26 38 34T60 26" fill="none" stroke="#F0303A" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/><circle cx="62" cy="22" r="9" fill="#fff"/><circle cx="62" cy="22" r="5.500" fill="#3D8BFF"/></svg>',
    mnMis =
      '<svg viewBox="0 0 78 66"><rect x="17" y="6" width="44" height="54" rx="8" fill="#fff"/><path d="M53 6a8 8 0 0 1 8 8V52a8 8 0 0 1-8 8H47V6Z" fill="#FFE3C2"/><rect x="28" y="1" width="22" height="11" rx="5" fill="#7A3C08"/><circle cx="27" cy="24" r="5.500" fill="#1FBF74"/><path d="M24.500 24l2 2 3.500-4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="36" y="21" width="18" height="6" rx="3" fill="#C9A27A"/><circle cx="27" cy="38" r="5.500" fill="#E8D2B8"/><rect x="36" y="35" width="18" height="6" rx="3" fill="#C9A27A"/><circle cx="27" cy="51" r="5.500" fill="#E8D2B8"/><rect x="36" y="48" width="11" height="6" rx="3" fill="#C9A27A"/><path d="M61 34l4.300 8.700 9.600 1.400-7 6.800 1.700 9.600L61 56l-8.600 4.500 1.700-9.600-7-6.800 9.600-1.400z" fill="#FFD21F" stroke="#B85A08" stroke-width="2.500" stroke-linejoin="round"/></svg>',
    mnSho =
      '<svg viewBox="0 0 78 66"><rect x="12" y="28" width="54" height="34" rx="4" fill="#fff"/><rect x="42" y="37" width="16" height="25" rx="3" fill="#7C1F14"/><circle cx="54" cy="50" r="1.800" fill="#FFD21F"/><rect x="18" y="37" width="18" height="15" rx="3" fill="#FFD21F"/><path d="M27 37v15M18 44h18" stroke="#fff" stroke-width="2"/><path d="M12 6H66L74 24H4Z" fill="#F0303A"/><path d="M25 6H36L34 24H19ZM47 6H57L64 24H49Z" fill="#fff"/><path d="M4 24h15a7.500 7.500 0 0 1-15 0ZM34 24h15a7.500 7.500 0 0 1-15 0ZM64 24h10a5 5 0 0 1-10 0Z" fill="#F0303A"/><path d="M19 24h15a7.500 7.500 0 0 1-15 0ZM49 24h15a7.500 7.500 0 0 1-15 0Z" fill="#fff"/></svg>';
  // co se spustí tlačítkem Hrát (výběr z mapy, jinak nejdál): rok, pasáž, kolik z cesty k dalšímu bodu hráč už zaletěl, obrázek cíle.
  // Hotový blok (starší výběr) = done, celý pruh.
  function mnGo() {
    const M = postupSc(postupMy());
    if (yPick && yFin() && yP() === 8) return Object.assign(postupAt(8, r8Wb()), { nx: LPH[2], done: false });
    if (yPick && yr >= 2) {
      const N = yP(),
        q = yBlStart(ySel, N),
        i = yBlOf(q, N),
        e = yBlEnd(i, N),
        o = postupAt(N, q * YH),
        hM = M && M.N === N && !M.home ? LPH.indexOf(M.i) : -1,
        done = N < yr || q < ycU;
      return Object.assign(!done && hM >= q && hM < e ? M : o, { nx: e >= 8 ? 12 : LPH[e], done });
    }
    const k = Math.min(11, secSel),
      done = secU > k;
    return Object.assign(!done && M && M.N === 1 && M.i === k ? M : postupAt(1, k * CHT), { nx: k + 1, done });
  }
  function mnGoH() {
    const o = mnGo(),
      p = o.done ? 100 : o.pc,
      T = (i) => '<svg viewBox="0 0 64 60" aria-hidden="true">' + lpSvg(i) + "</svg>";
    return (
      '<button class="ak-btn main go ' + pzB(o.N) + '" id="go"><span class="mnG">' + ai("play") + TXTU.play + '<i class="mnY" style="font-style:normal">' + tx("year", { n: o.N }) + (o.s8 != null ? "" : " · " + posT(o)) + '</i></span><span class="mnP">' + T(o.i) +
      "<span><em>" + (o.s8 != null ? "Tajný rok" : o.nm) + "<b>" + (o.done ? TXT50.done : o.s8 != null ? (o.s8 ? "rekord " + posP(o) : "na vteřiny") : p + "\u00a0%") + '</b></em><span class="mnBr"><i style="width:' + Math.max(4, p) + '%"></i></span></span>' + T(o.nx) + "</span></button>"
    );
  }
  function mnBtns() {
    const N = (k, id, c, ic, t, u) => (mnVidi(k) ? '<button class="mnN ' + c + '" id="' + id + '">' + (u || "") + ic + t + "</button>" : ""),
      D = mnVidi("mise") ? (k7Fix(), k7DmInfo()) : null,
      xm = mnVidi("prevlek") ? k17LeftH().replace(/<[^>]*>/g, "") : "",
      q = odNx(),
      L = q && { obchod: "sh", mise: "mi", rm: "rm" }[q.id];
    return (
      N("rm", "k21C", "rm", k21MoonH(56), '<b class="k21h">' + TXT21.name + "</b>", '<u class="k21l">' + k21CardL() + "</u>") +
      N("mapa", "mapB", "ma", mnMap, "<b>" + TXTU.map + "</b>") +
      N("mise", "misB", "mi", mnMis, "<b>" + TXT7.ms + "</b>", D && '<u class="l' + (D.done ? " g" : "") + '">' + TXT7.dm + " " + (D.done ? ai("check") : Math.min(D.n, Math.floor(D.p)) + "/" + D.n) + "</u>") +
      // K92: stav konta je v liště pod jménem (mnBkH); dlaždice má jen nápis jako Mise a Mapa
      N("obchod", "shopO", "sh", mnSho, "<b>" + TXTU.shop + "</b>" + (canUp() ? '<i class="ak-dot"></i>' : ""), xm && !obchNovy() && '<u class="r">' + xm + "</u>") +
      // K63: nejbližší zamčená věc na svém budoucím místě
      (L ? '<div class="mnN ' + L + ' lk" id="odN">' + ai("lock") + "<b>" + q.n + "</b><u>" + q.l + "</u></div>" : "")
    );
  }
  function mnMise() {
    k7Win('<div class="ak-pzt">' + TXT7.ms + "</div>" + msHtml(), "mnMw");
  }
  // --- Nabídka dne vlevo
  const mnLeft = (t, got) => {
    const m = Math.max(1, Math.ceil((t - Date.now()) / 6e4));
    return (got ? TXT51.next : TXT51.left) + (m >= 60 ? Math.floor(m / 60) + "\u00a0h" : m + "\u00a0min");
  };
  function mnOffer() {
    const s = ov.querySelector(".ak-menu.mn"),
      old = s && s.querySelector(".mnC.l");
    if (old) old.remove();
    const n = s && mnVidi("nab") && nabidkaDne();
    if (!n) return;
    const [c, id] = n.kus.split(":"),
      gd = c === "gad" ? GAD.find((x) => x.id === id) : null,
      it = gd ? null : ((SHOP[c] || [0, []])[1].find((x) => x[0] === id) || null);
    if (!gd && !it) return;
    s.insertAdjacentHTML(
      "beforeend",
      '<div class="mnC l" id="nabC" role="button" style="--rc:' + (gd ? "#FFD21F" : RAR[it[2]][1]) + '"><span class="k7dt">' + TXT51.h + "</span>" +
        '<span class="mnI">' + mnSc(158) + (n.koupeno ? "" : '<em class="mnZ">−' + n.sleva + "\u00a0%</em>") + (gd ? '<svg class="ak-ic" viewBox="0 0 24 24">' + GIC[id] + "</svg>" : '<canvas width="460" height="403"' + (c === "char" ? "" : ' style="left:57%;width:152px;height:133px;bottom:14px"') + "></canvas>") + "</span>" +
        '<span class="mnR"><span' + ((gd ? gd.n : it[1]).length > 12 ? ' style="font-size:20px"' : "") + ">" + (gd ? gd.n : it[1]) + "</span><small>" + ai("time") + '<span id="nabCt">' + mnLeft(n.konec, n.koupeno) + "</span></small></span>" +
        '<button class="mnB' + (n.koupeno ? " ok" : "") + '">' + (n.koupeno ? shSvg(SHI.ok) + TXT51.got : "<s>" + akN(n.puvodni) + "</s>" + ai("gift") + akN(n.cena)) + "</button></div>",
    );
    const e = s.querySelector("#nabC"),
      cv = e.querySelector("canvas");
    if (cv) {
      // stejný náhled jako na políčku obchodu, jen kreslený větší
      const k = 4.8,
        x = cv.getContext("2d");
      x.setTransform(k, 0, 0, k, 0, 0);
      thumb({ width: cv.width / k, height: cv.height / k, dataset: {}, getContext: () => x }, c, id);
    }
    const open = (ev) => {
      ev.stopPropagation();
      tab = c === "gad" ? "gad" : "char";
      pick = gd ? null : [c, id];
      if (!gd) {
        tab = c;
        pickV = curV(c, id);
      }
      showShop(gd ? id : undefined);
      const cd = ov.querySelector('.sh-cd[data-i="' + k65Card(c, id) + '"]');
      if (cd) cd.scrollIntoView({ block: "nearest" });
    };
    e.addEventListener("click", open);
    const tm = setInterval(() => {
      const t = document.getElementById("nabCt");
      if (!t || !e.isConnected) return clearInterval(tm);
      if (!nabidkaDne()) return mnOffer();
      t.textContent = mnLeft(n.konec, n.koupeno);
    }, 10000);
  }
  document.addEventListener("nabidka", () => screen === "menu" && mnOffer());
  // --- vpravo: denní dárek, po vyzvednutí Tvůj týden nebo mise dne
  const MNCK = '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // an = nová karta se objeví plynule (po vyzvednutí denního dárku)
  function mnRight(an) {
    const s = ov.querySelector(".ak-menu.mn");
    if (!s) return;
    s.querySelectorAll(".mnC.r, .mnMd").forEach((e) => e.remove());
    const add = (h, f) => {
      s.insertAdjacentHTML("beforeend", h);
      const e = s.lastElementChild;
      if (an) e.classList.add("nova");
      e.addEventListener("click", (ev) => (ev.stopPropagation(), f(ev)));
      return e;
    };
    if (mnVidi("darek") && k7GiftReady()) {
      const d = k7GiftDay();
      const e = add(
        '<div class="mnC r mnGf rdy" id="pfDaily" role="button" aria-label="' + TXT7.daily + '"><span class="k7dt">' + TXT7.daily + '</span><span class="mnI">' + mnSc(150, 66) + ai("gift") + "</span>" +
          '<span class="mnR">' + tx2(TXT7.dayN, { n: d }) + "<small>" + TXT50.tom + akN(K7D.gift[d % 7]) + "</small></span>" +
          '<span class="mnD">' + K7D.gift.map((q, i) => '<i class="' + (i + 1 < d ? "got" : i + 1 === d ? "now" : i === 6 ? "la" : "") + '">' + (i + 1 < d ? MNCK : i + 1) + "</i>").join("") + "</span>" +
          '<button class="mnB red" id="dgGo">' + TXT7.take + " " + akN(K7D.gift[d - 1]) + ai("giftw") + "</button></div>",
        k7DailyOpen,
      );
      const b = e.querySelector("#dgGo");
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const amt = k7GiftTake();
        if (!amt) return;
        SFX.play("claim");
        // K69: dárek z obrázku se rozletí k počitadlu konta (K92: lišta pod jménem), karta ukáže zítřek a pak se prolne do další
        const n = lowFx ? 4 : 10;
        flyTo(s, e.querySelector(".mnI"), 0.5, 0.6, n, amt, 0, (a) => SK.add(a));
        e.classList.add("vzat");
        b.classList.replace("red", "ok");
        b.innerHTML = ai("check") + TXT50.vzat;
        e.querySelector(".mnR").innerHTML = "<span>" + TXT50.tom + "</span><b>+" + akN(K7D.gift[d % 7]) + "</b>";
        const nw = e.querySelector(".mnD .now");
        if (nw) {
          nw.className = "got pop";
          nw.innerHTML = MNCK;
        }
        setTimeout(() => {
          SK.set(bank);
          if (!e.isConnected || (!mnVidi("tyden") && !mnVidi("mise"))) return; // nic dalšího není: karta zůstane na zítřku
          e.classList.add("pryc");
          setTimeout(() => e.isConnected && mnRight(1), 260);
        }, lowFx ? 2300 : 2900);
      });
      return;
    }
    const mise = () => mnVidi("mise") && s.isConnected && !s.querySelector(".mnC.r, .mnMd") && add(k7DmH("button", ' mnMd" id="dmC"'), mnMise);
    if (!mnVidi("tyden")) return void mise();
    k21Board("week").then((R) => {
      if (!s.isConnected || s.querySelector(".mnC.r, .mnMd")) return;
      const p = R.rows && k21Place(R.rows);
      if (!p) return void mise();
      const L = R.rows.slice().sort((a, b) => a.pos - b.pos),
        m = L.findIndex((q) => q.is_me),
        a = Math.max(0, Math.min(L.length - 3, m - 1));
      add(
        '<button class="mnC r sm mnWk" id="wkC"><span class="k7dt">' + TXT50.week + "</span>" +
          L.slice(a, a + 3).map((q) => '<span class="k21r' + (q.is_me ? " me" : "") + '"><em>' + q.pos + '.</em><span class="k21n">' + esc(q.display_name || "") + "</span><b>" + akN(q.score) + "</b></span>").join("") +
          '<span class="mnR"><span>' + (p.g ? TXT50.rew + " <b>" + akN(p.g) + "</b>" + ai("gift") : p.up ? "Do " + p.up.pos + ". místa <b>" + akN(p.up.n) + "</b>" : "") + "</span><span>" + ai("time") + k21Left(k21Until()) + "</span></span></button>",
        k21Pre,
      );
    });
  }
  function showMenu() {
    if (MER.on) return merMenu();
    // K21: menu = klasická hra (Rudý měsíc má vlastní obrazovku před startem a po letu)
    K21.on = K21.fly = R8.fly = false;
    screen = "menu";
    fsShow(true);
    ov.className = "akOn";
    const rec = Math.max(best, ybest),
      nx = odNx() || {},
      sl = mnVidi("vybava") || nx.id === "naskok",
      tl = mnVidi("pohar") || mnVidi("med"),
      bk = mnVidi("obchod"); // K92: lišta se stavem konta pod jménem
    ov.innerHTML =
      '<div class="ak-st scr ak-menu mn' + (sl ? " sl" : "") + (bk ? " bk" : "") + '">' +
      akScene("menu") +
      '<div class="mnTop mnTL"></div><div class="ak-top">' +
      akProfile(rec, 1) +
      "</div>" + (bk ? mnBkH() : "") + '<div class="mnTop mnTR' + (tl ? "" : " one") + '">' +
      (tl ? '<div class="tl2">' + (mnVidi("pohar") ? (GYW ? GYW.posH(rec) : "") : "") + "</div>" : "") +
      '<div class="ak-tr"><button class="ak-plain" id="akSetB" aria-label="' + TXTU.settings + '">' + ai("gear") + novTag() + "</button></div></div>" +
      '<div class="ak-logo"><span class="l1">' + TXTU.logo1 + '</span><span class="l2">' + TXTU.logo2 + "</span></div>" +
      '<button class="ak-hero"' + (mnVidi("prevlek") ? ' data-look="1"' : ' tabindex="-1"') + ' aria-label="' + TXTU.look + '"><canvas id="ech" width="560" height="800"></canvas></button>' +
      (mnVidi("prevlek") ? '<span class="mnHt">' + ai("swap") + TXT50.look + "</span>" : nx.id === "postavy" ? '<span class="mnHt" id="odN">' + ai("lock") + nx.n + " se odemknou " + nx.l.replace("Odemknou se ", "") + "</span>" : "") +
      mnGoH() +
      (mnVidi("vybava") ? hbsH() : nx.id === "naskok" ? '<div class="ak-slots' + (obchNovy() ? " dl4" : "") + '"><div class="odS" id="odN">' + ai("lock") + "<b>" + nx.n + "</b><u>" + nx.l + "</u></div></div>" : "") +
      mnBtns() +
      "</div>";
    // hvězdičky pod názvem hry a za panely by rušily
    ov.querySelectorAll(".ak-scene rect[transform]").forEach((q) => +q.getAttribute("y") < 155 && q.remove());
    ov.style.display = "block";
    SK.set(bank);
    akAvaFill();
    bind();
    const mb = document.getElementById("misB");
    if (mb) mb.addEventListener("click", (e) => (e.stopPropagation(), mnMise()));
    k21MenuBind();
    heroLoop("menu");
    featMenu();
    k7Menu();
    mnRight();
    mnOffer();
    SK.set(bank);
    rotMenu();
    mnFit();
    const nove = !!od().b;
    odMenu();
    // nejvýš jedna bublina naráz: nejdřív „Odemčeno“
    if (!nove) {
      ohMenu(); // K34: „Baví tě to?“
      inMenu(); // K64: „Přidej si hru na plochu“
    }
  }
  // K92 (varianta B, majitel 27. 12. večer): stav konta (pytel + počet dárků) je malá lišta VLEVO pod panelem se jménem; sem letí
  // dárky z denního dárku a oken (flyTo) a číslo se tu přičítá (SK). id sackN zůstalo, na obrazovce po letu je dál v tlačítku
  // Obchod (tam horní panely nejsou). Karta Nabídka dne a otázky pod ní jsou kvůli liště níž a nabídka menší (.mn.bk v CSS).
  const mnBkH = () => '<span class="mnBk" id="mnBk" aria-label="' + TXTU.bag + '">' + ai("bag") + '<span id="sackN">' + akN(SK.v) + "</span></span>";
  // pravý panel má pevnou šířku: kdyby se pořadí, medaile a kolečko nevešly, zmenší se nejdřív mezery a pak písmo (pojistka)
  function mnFit() {
    const p = ov.querySelector(".mn .mnTR"),
      t = p && p.querySelector(".tl2"),
      r = p && p.querySelector(".ak-tr");
    if (!t || !r) return;
    const cs = getComputedStyle(p),
      av = () => p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - r.offsetWidth - 8;
    p.style.removeProperty("--mg");
    p.style.removeProperty("--mf");
    for (const g of [18, 12]) if (t.offsetWidth > av()) p.style.setProperty("--mg", g + "px");
    for (let f = 26; f >= 18 && t.offsetWidth > av(); f -= 2) p.style.setProperty("--mf", f + "px");
  }
  // <<< K50
  // >>> K64 – HRA NA PLOŠE: tlačítko v Nastavení (dokud hra neběží z plochy) a jednou bublina v menu od 3. letu. Kde to prohlížeč umí
  // (událost beforeinstallprompt: Chrome, Edge, Samsung), ukáže se jeho okno; iPhone, iPad a ostatní telefony dostanou návod.
  const INT = {
    b: "Přidat na plochu", t: "Na ploše se hraje nejlíp – přes celou obrazovku.",
    i1: "Klepni na Sdílet", i1b: "(není vidět? je pod třemi tečkami)", a1: "Otevři nabídku prohlížeče", a1b: "(tři tečky nebo tři čárky)", i2: "Vyber „Přidat na plochu“",
    p: "Při prvním spuštění z plochy se přihlas, postup na tebe počká.",
    nT: "Hra už vyšla!", n: "Tohle je jen zkušební verze. Hraj teď tu ostrou. Máš zkušební verzi na ploše? Smaž její ikonu a přidej si novou.", nB: "Otevřít hru",
  };
  const INIO = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
    INSH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9.500H5.500V21.500H18.500V9.500H16M12 15V2.500M8 6.300 12 2.300 16 6.300"/></svg>',
    INPL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4.500"/><path d="M12 8v8M8 12h8"/></svg>',
    IN = { ev: null, done: STANDALONE };
  const inKey = "nr-naplochu", // v zařízení: bublina zavřená nebo použitá, víckrát se neukáže
    inCan = () => !IN.done && !MER.on && (!!IN.ev || INIO || TOUCH),
    inBtnH = () => '<button class="oh-in in-b" data-in' + (inCan() ? "" : " hidden") + "><i>" + (INIO ? INSH : INPL) + "</i>" + INT.b + "</button>";
  const inSync = () => ov.querySelectorAll("[data-in]").forEach((b) => (b.hidden = !inCan()));
  function inOff() {
    try {
      localStorage.setItem(inKey, "1");
    } catch (e) {}
    ov.querySelectorAll(".in-q").forEach((e) => e.remove());
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    IN.ev = e;
    inSync();
    inMenu();
  });
  window.addEventListener("appinstalled", () => {
    IN.ev = null;
    IN.done = true;
    inSync();
    inOff();
  });
  function inGo() {
    inOff();
    if (IN.ev) {
      const e = IN.ev;
      IN.ev = null; // událost jde použít jen jednou, další pošle prohlížeč
      try {
        e.prompt();
        Promise.resolve(e.userChoice).then((c) => {
          if (c && c.outcome === "accepted") IN.done = true;
          inSync();
        });
      } catch (x) {}
      return;
    }
    const st = (n, ic, a, b) => "<li><u>" + n + "</u><span>" + a + (b ? "<small>" + b + "</small>" : "") + "</span>" + (ic ? "<i>" + ic + "</i>" : "") + "</li>";
    k7Win(
      '<div class="ak-pzt">' + INT.b + "</div><p>" + INT.t + "</p><ol>" + (INIO ? st(1, INSH, INT.i1, INT.i1b) : st(1, "", INT.a1, INT.a1b)) + st(2, INPL, INT.i2) + "</ol>" + (akAcc() ? "<p>" + INT.p + "</p>" : ""),
      "in-w",
    );
  }
  function inMenu() {
    let off = 1;
    try {
      off = localStorage.getItem(inKey);
    } catch (e) {}
    const m = ov.querySelector(".ak-menu.mn");
    if (off || !m || !inCan() || rotOn()) return; // K71: hned od prvního menu (dřív až od 3. letu)
    setTimeout(() => {
      if (!m.isConnected || !inCan() || rotOn() || m.querySelector(".odb, .oh-q, .in-q, .ak-pz, .mapw, .n8ov, .k19rc")) return;
      m.insertAdjacentHTML("beforeend", '<div class="oh-q in-q"><button class="svx" aria-label="' + TXTU.close + '">' + ai("x") + "</button><p>" + INT.t + '</p><button class="oh-in" data-in><i>' + (INIO ? INSH : INPL) + "</i>" + INT.b + "</button></div>");
      const w = m.lastElementChild;
      w.addEventListener("pointerdown", (e) => e.stopPropagation());
      w.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target.closest(".svx")) inOff();
        else if (e.target.closest("[data-in]")) inGo();
      });
    }, 1500);
  }
  // zkušební verze po vydání ostré hry (v nadřazené složce leží hra.html): v menu jednou za načtení pošle hráče na ostrou
  if (ZKUS && /\/test\//.test(location.pathname) && /^http/.test(location.protocol))
    fetch("../hra.html", { method: "HEAD", cache: "no-store" })
      .then((q) => {
        if (!q.ok) return;
        const go = () => {
          if (screen !== "menu" || !ovOpen() || ov.querySelector(".ak-pz, .mapw, .n8ov")) return void setTimeout(go, 800);
          k7Win('<div class="ak-pzt">' + INT.nT + "</div><p>" + INT.n + '</p><a class="ak-btn main" href="../">' + INT.nB + "</a>", "in-w");
        };
        setTimeout(go, 600);
      })
      .catch(() => {});
  // <<< K64
  // >>> K19 zámek otáčení: telefon na výšku se zamčeným otáčením = hra otočená přes CSS (wrap.rot) a ne přes celou obrazovku.
  // Karta v menu při každém otevření hry (Rozumím = jen teď, Už neukazovat = nikdy); dokud je hra otočená, zůstane
  // u ozubeného kola nenápadná ikona zámku, která kartu znovu otevře. Na šířku (nativně) ikona ani karta nejsou.
  const ROT = { seen: false };
  const ROTI = (x) =>
    '<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><path d="M24 6a18 18 0 1 1-17.3 13" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M2.5 13.5l4.4 7.4 7-4.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="15" y="22" width="18" height="14" rx="3" fill="currentColor"/><path d="M18.5 22v-4a5.5 5.5 0 0 1 11 0v4" fill="none" stroke="currentColor" stroke-width="3.6"/>' +
    (x ? '<circle cx="24" cy="29" r="2.4" fill="#FFD21F"/><path d="M40 8L8 40" stroke="#F0303A" stroke-width="4.5" stroke-linecap="round"/>' : "") +
    "</svg>";
  const rotOn = () => wrap.classList.contains("rot");
  function rotCard(show) {
    const st2 = ov.querySelector(".ak-st.ak-menu"),
      old = document.getElementById("rotC");
    if (!show || !st2) return void (old && old.remove());
    if (old) return;
    st2.insertAdjacentHTML(
      "beforeend",
      '<div class="k19rc" id="rotC" role="dialog"><div class="k19rh"><i>' +
        ROTI(1) +
        "</i><div><div class=\"k19rt\">" +
        TXT19.rotT +
        "</div><span>" +
        TXT19.rotS +
        '</span></div></div><div class="k19rb"><button class="k19ro" id="rotOk">' +
        TXT19.ok +
        '</button><button class="k19rn" id="rotNo">' +
        TXT19.no +
        "</button></div></div>",
    );
    const c = document.getElementById("rotC");
    c.addEventListener("pointerdown", (e) => e.stopPropagation());
    document.getElementById("rotOk").addEventListener("click", (e) => {
      e.stopPropagation();
      ROT.seen = true;
      rotCard(false);
    });
    document.getElementById("rotNo").addEventListener("click", (e) => {
      e.stopPropagation();
      ROT.seen = true;
      LS.set("xm-santa-rotno", 1);
      rotCard(false);
    });
  }
  // volá se po vykreslení menu a při změně rozložení (otočení telefonu)
  function rotMenu() {
    const tr = ov.querySelector(".ak-menu .ak-tr");
    if (!tr) return;
    let b = document.getElementById("rotB");
    if (rotOn() && !b) {
      tr.insertAdjacentHTML("afterbegin", '<button class="ak-plain k19ri" id="rotB" aria-label="' + TXT19.rotT + '">' + ROTI(0) + "</button>");
      b = document.getElementById("rotB");
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        rotCard(!document.getElementById("rotC"));
      });
    } else if (!rotOn() && b) b.remove();
    rotCard(rotOn() && !ROT.seen && !LS.get("xm-santa-rotno", 0));
  }
  const TXT19 = { rotT: "Vypni zámek otáčení", rotS: "Hra bude přes celou obrazovku", ok: "Rozumím", no: "Už neukazovat" };
  // <<< K19 zámek otáčení
  const IC = {
    chim: '<rect x="6" y="8" width="12" height="14" fill="currentColor"/><rect x="4" y="5" width="16" height="4" rx="1" fill="currentColor"/><path d="M12 1v3M9 2l1 2M15 2l-1 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    time: '<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v5l3 2M9 3h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="2" fill="currentColor"/><rect x="10.5" y="9" width="3" height="12" fill="#0b1326"/><circle cx="9" cy="6" r="3" fill="currentColor"/><circle cx="15" cy="6" r="3" fill="currentColor"/>',
    row: '<rect x="2" y="9" width="5" height="6" rx="1" fill="currentColor"/><rect x="9.5" y="9" width="5" height="6" rx="1" fill="currentColor"/><rect x="17" y="9" width="5" height="6" rx="1" fill="currentColor"/><path d="M3 19h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    near: '<path d="M3 17c5 0 6-10 18-10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="13" y="12" width="4" height="9" rx="1" fill="currentColor"/>',
    pu: '<path d="M12 2l3 6 6.5 1-4.7 4.6 1.1 6.4L12 17l-5.9 3 1.1-6.4L2.5 9 9 8z" fill="currentColor"/>',
    smash: '<path d="M4 20l6-7 3 3-7 6zM13 4l2 4 4-1-2 4 4 2-5 1-1 5-2-4" fill="currentColor"/>',
  };
  // ---------- K9: společná kostra menu a obrazovky po letu (pravý horní roh, čtvercová tlačítka, obchod se stavem konta)
  // stav konta na tlačítku Obchod: číslo se mění jen přes SK, aby letící dárky, nákup ve slotu a denní dárek nepřepisovaly jeden druhého
  const SK = {
    v: 0,
    paint() {
      const e = document.getElementById("sackN");
      if (e) e.textContent = akN(this.v);
      akSlpNo();
    },
    set(v) {
      this.v = v;
      this.paint();
    },
    // nikdy neukáže víc, než je skutečně na kontě (souběh letících dárků, nákupu a denního dárku)
    add(a) {
      this.v = Math.min(bank, this.v + a);
      this.paint();
    },
  };
  // vpravo nahoře jen ozubené kolo (a celá obrazovka); pytel s počtem dárků je po letu v tlačítku Obchod, v menu v liště pod jménem (K92)
  const akTR = () =>
    '<div class="ak-tr"><button class="ak-plain" id="akSetB" aria-label="' +
    TXTU.settings +
    '">' +
    ai("gear") +
    "</button>" +
    (fsOk ? '<button class="ak-plain" id="akFs" aria-label="' + TXTU.full + '">' + ai("full") + "</button>" : "") +
    "</div>";
  // malé čtvercové tlačítko v dolní řadě (mapa, domů, znovu): jen obrázek
  const akSq = (id, ic, lab) => '<button class="ak-btn sec sq" id="' + id + '" aria-label="' + lab + '" title="' + lab + '">' + ai(ic) + "</button>";
  // po nákupu ve slotu: číslo na Obchodu a tečka „jde koupit vylepšení“
  function akShopDot() {
    const b = document.getElementById("shopO");
    if (!b) return;
    const d = b.querySelector(".ak-dot");
    if (canUp() && !d) b.insertAdjacentHTML("beforeend", '<i class="ak-dot"></i>');
    else if (!canUp() && d) d.remove();
  }
  // sloty pod logem: jeden gadget a věci na jeden let (náskok, štít). Před 2. kapitolou nejsou vidět.
  // K21: onlyGad = jen slot gadgetu (Rudý měsíc: Náskok a Štít v něm neplatí)
  const gadSlotsH = (onlyGad) => {
    if (!unl().one || (onlyGad && !unl().gad)) return "";
    const id = gadSel[0],
      x = id && GAD.find((q) => q.id === id);
    // K63: dokud gadgety nejsou, na jejich místě zámek a kdy budou
    let h = !unl().gad ? '<div class="ak-sl1 odG" id="odN">' + ai("lock") + "<b>" + ODK[5].n + "</b><u>" + ODK[5].l.replace("Odemknou se ", "") + "</u></div>" :
      '<div class="ak-sl1"><button class="ak-slot' +
      (x ? "" : " em") +
      '" data-gs="1" title="' +
      (x ? x.n : TXT4.gadNone) +
      '" aria-label="' +
      (x ? x.n : TXT4.gadNone) +
      '">' +
      (x ? '<svg viewBox="0 0 24 24">' + GIC[id] + "</svg>" : ai("plus")) +
      '</button><span class="ak-slab">' +
      TXTU.gadget +
      "</span></div>";
    if (onlyGad) return h;
    for (const k of ["head", "sh"]) {
      const i = oneInfo(k),
        nx = oneNx(k),
        nm = k === "head" ? TXT4.head : TXT4.shield;
      h +=
        '<div class="ak-sl1"><button class="ak-slot' +
        (i.n ? "" : " em") +
        (i.lock && !i.n ? " lk" : "") +
        (nx === "buy" && bank < i.price ? " no" : "") +
        (i.n ? " ma" : "") +
        '" data-nx="' +
        nx +
        '" data-one="' +
        k +
        '" title="' +
        nm +
        '" aria-label="' +
        nm +
        '"><svg viewBox="0 0 24 24">' +
        SHI[k] +
        "</svg>" +
        (i.n ? '<i class="ak-sln">' + i.n + "</i>" : "") +
        // 19. 12.: cenovka podle konta (dřív svítila žlutě i bez dárků – chyběla kontrola bank >= cena)
(nx === "back" ? '<span class="ak-slp vr">' + TXT4.giveBack + "</span>" : nx === "buy" ? '<span class="ak-slp' + (bank < i.price ? " no" : "") + '" data-p="' + i.price + '">' + (i.n ? "+" : "") + gi() + i.price + "</span>" : "") +
        '</button><span class="ak-slab">' +
        nm +
        (k === "sh" && i.n ? '<b class="mnX"> ' + i.n + "×</b>" : "") +
        "</span></div>";
    }
    return h;
  };
  // K66: co udělá klepnutí na slot: koupit další kus / vrátit všechny / zamčeno. Štít 0 → 1 → 2 → 0; když druhý koupit nejde, 1 → 0.
  const oneNx = (k) => {
    const i = oneInfo(k);
    return i.n ? (i.can ? "buy" : "back") : i.lock ? "lock" : "buy";
  };
  function oneSlotRe() {
    const sl = ov.querySelector(".ak-slots");
    if (!sl) return;
    sl.outerHTML = hbsH();
    ov.querySelectorAll("[data-gs]").forEach((q) =>
      q.addEventListener("click", (ev) => {
        ev.stopPropagation();
        tab = "gad";
        pick = null;
        showShop();
      }),
    );
    k4SlotBind();
  }
  // cenovky slotů srovnat se stavem konta (nákup, denní dárek, dárky po letu)
  function akSlpNo() {
    dilRe(); // K74
    // tlačítko musí vždy ukazovat, co klepnutí udělá (na druhý štít přibyly nebo ubyly dárky)
    if ([...ov.querySelectorAll(".ak-slots:not(.k21sl) [data-one]")].some((b) => b.dataset.nx !== oneNx(b.dataset.one))) return void oneSlotRe();
    ov.querySelectorAll(".ak-slp[data-p]").forEach((e) => {
      const no = bank < +e.dataset.p;
      e.classList.toggle("no", no);
      const b = e.closest(".ak-slot");
      if (b) b.classList.toggle("no", no);
    });
  }
  // K66: klepnutí na slot věci na let (oneNx): koupí další kus, nebo vrátí všechny (oneBack jako v obchodě)
  function k4SlotBind() {
    dilBind(); // K74
    ov.querySelectorAll("[data-one]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const k = b.dataset.one,
          i = oneInfo(k),
          bk0 = bank;
        // K30: Náskok a Štít kupuje server – bez připojení jen krátká hláška (let jde dál bez nich)
        if (!PEN.open()) {
          N8.say(TXT30.slot);
          return shShake(b);
        }
        if (oneNx(k) === "back") while (ONE[k] > 0) oneBack(k);
        else if (oneNx(k) === "lock") {
          tab = "one";
          pick = null;
          return showShop();
        } else if (!oneBuy(k)) return shShake(b);
        // číslo na Obchodu se posune o útratu (i když do něj zrovna letí dárky po letu)
        SK.add(bank - bk0);
        akShopDot();
        oneSlotRe();
      }),
    );
  }
  // K74: v novém režimu je v řadě navíc Dílna (jen v menu)
  const hbsH = () => (screen === "menu" && obchNovy() ? '<div class="ak-slots dl4">' + gadSlotsH() + dilSl() + "</div>" : '<div class="ak-slots">' + gadSlotsH() + "</div>");
  const TIER = [
    ["#d9a273", "#7a4a28", "#4a2a14"],
    ["#e5e7eb", "#7b8794", "#374151"],
    ["#fde68a", "#d97706", "#78350f"],
    ["#a5f3fc", "#0891b2", "#164e63"],
    ["#fda4af", "#be123c", "#4c0519"],
    ["#ddd6fe", "#7c3aed", "#2e1065"],
  ];
  function medal(col, i, sz) {
    const T = TIER[i],
      id = "eg" + i + "_" + sz + "_" + (medal.n = (medal.n || 0) + 1);
    let h =
      '<svg viewBox="0 -10 64 76" width="' +
      sz +
      '" height="' +
      Math.round((sz * 76) / 64) +
      '"><defs><linearGradient id="' +
      id +
      '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' +
      T[0] +
      '"/><stop offset=".55" stop-color="' +
      T[1] +
      '"/><stop offset="1" stop-color="' +
      T[2] +
      '"/></linearGradient></defs>';
    if (i >= 5) {
      for (const sx of [1, -1]) {
        h += '<g transform="translate(32 0) scale(' + sx + ' 1)">';
        for (let k = 0; k < 6; k++) {
          const a = -1.15 + k * 0.42,
            x = -27 * Math.cos(a) * 0.98,
            y = 34 - 27 * Math.sin(a) * -1;
          h +=
            '<ellipse cx="' +
            (-26 * Math.cos(a)).toFixed(1) +
            '" cy="' +
            (34 + 26 * Math.sin(a)).toFixed(1) +
            '" rx="5.500" ry="2.600" fill="#fbbf24" stroke="#92400e" stroke-width=".800" transform="rotate(' +
            Math.round(a * 57 + 60) +
            " " +
            (-26 * Math.cos(a)).toFixed(1) +
            " " +
            (34 + 26 * Math.sin(a)).toFixed(1) +
            ')"/>';
        }
        h += "</g>";
      }
    }
    if (i >= 2)
      for (const sx of [1, -1])
        h +=
          '<path transform="translate(32 0) scale(' +
          sx +
          ' 1)" d="M-14 22C-24 15-31 17-33 24c5-1 8 1 10 4-5-1-8 1-9 5 5-1 9 1 11 4-4 0-6 2-6 5 5-2 10-1 14 2z" fill="' +
          T[0] +
          '" stroke="' +
          T[2] +
          '" stroke-width="1.5" stroke-linejoin="round"/>';
    h +=
      '<path d="M32 4l19 6v19c0 13-8 22-19 27-11-5-19-14-19-27V10z" fill="url(#' +
      id +
      ')" stroke="' +
      T[2] +
      '" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 10l13.500 4.300v15c0 9.500-5.800 16.300-13.500 20.300-7.700-4-13.500-10.800-13.500-20.300v-15z" fill="rgba(8,14,30,.42)"/><path d="M32 4l19 6v6C40 13 28 18 13 30V10z" fill="rgba(255,255,255,.2)"/>';
    if (i < 3) {
      for (let k = 0; k <= i; k++) {
        const y = 36 - k * 8 + i * 4;
        h +=
          '<path d="M23 ' +
          (y - 4) +
          'l9 6.500 9-6.500" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>';
      }
    } else {
      h +=
        '<path d="M32 17l3.900 8 8.800 1.2-6.400 6.200 1.600 8.700-7.900-4.200-7.900 4.200 1.600-8.700-6.400-6.200 8.800-1.2z" fill="#fff" stroke="' +
        T[2] +
        '" stroke-width="1.2" stroke-linejoin="round"/>';
    }
    if (i >= 4)
      h +=
        '<path d="M20 5l4-12 8 8 8-8 4 12z" fill="#fbbf24" stroke="#92400e" stroke-width="1.5" stroke-linejoin="round"/><circle cx="24" cy="-7.500" r="2" fill="#fde68a"/><circle cx="40" cy="-7.500" r="2" fill="#fde68a"/><circle cx="32" cy="0" r="2.2" fill="#ef4444"/>';
    return h + "</svg>";
  }
  // dárky letí k počitadlu konta: v menu k liště pod jménem (K92, #mnBk), po letu do tlačítka Obchod (#shopO);
  // nejvýš 28 ikon úměrně počtu, zbytek dopočítá číslo
  function flyTo(root, src, fx, fy, n, amount, delay, onAdd, cls) {
    const sk = root.querySelector("#mnBk") || root.querySelector("#shopO");
    if (!sk || !src || amount <= 0) return;
    if (src.offsetWidth == null) src = src.parentElement; // K69: ikona (SVG) nezná svou polohu, dárky by letěly z „NaN“ a nebyly vidět
    const k = Math.max(1, n <= 10 ? Math.round(n) : Math.min(28, Math.round(10 + (n - 10) * 0.3)));
    let given = 0,
      arr = 0;
    flyIc(root, src, fx, fy, sk, k, delay, "gift", () => {
      arr++;
      const add = Math.round((amount * arr) / k) - given;
      given += add;
      onAdd(add);
      sk.classList.remove("bump");
      void sk.offsetWidth;
      sk.classList.add("bump");
    }, cls);
    SK.let = performance.now() + (delay || 0) + 2600; // do té doby číslo nepřepisuje odpověď serveru
  }
  // k ikon (ai(ic)) přeletí po oblouku ze src do dst; land() se zavolá při každém doletu; všechny ikony hýbe jedna smyčka
  function flyIc(root, src, fx, fy, dst, k, delay, ic, land, cls) {
    const pos = (el, ax, ay) => {
      let x = el.offsetWidth * ax,
        y = el.offsetHeight * ay;
      while (el && el !== root) {
        x += el.offsetLeft;
        y += el.offsetTop;
        el = el.offsetParent;
      }
      return [x, y];
    };
    const gap = Math.min(70, 1400 / k),
      P = [];
    setTimeout(() => {
      if (!root.isConnected || !src.isConnected || !dst.isConnected) return;
      const a = pos(src, fx, fy),
        b = pos(dst, 0.5, 0.5),
        t0 = performance.now();
      for (let i = 0; i < k; i++) {
        const e = document.createElement("div");
        e.className = "ak-fly" + (cls ? " " + cls : "");
        e.innerHTML = ai(ic);
        e.style.display = "none";
        root.appendChild(e);
        P.push({
          e,
          t0: i * gap,
          D: 760 + Math.random() * 200,
          ox: (Math.random() - 0.5) * 70,
          oy: (Math.random() - 0.5) * 50,
          cx: a[0] + (b[0] - a[0]) * 0.25 + (Math.random() - 0.5) * 260,
          // oblouk vede vždy nad vyšším z obou bodů (zdroj i cíl můžou být dole: postava → Obchod); hvězdy do profilu
          // letí nahoru k okraji, proto nižší oblouk, a nikdy ne nad horní okraj plochy
          cy: Math.max(20, Math.min(a[1], b[1]) - 40 - Math.random() * (cls ? 60 : 170)),
        });
      }
      (function an() {
        if (!root.isConnected) return;
        const now = performance.now() - t0;
        let live = 0;
        for (const p of P) {
          if (p.done) continue;
          live++;
          const u = (now - p.t0) / p.D;
          if (u < 0) continue;
          if (u >= 1) {
            p.e.remove();
            p.done = true;
            land();
            continue;
          }
          const q = u * u * (3 - 2 * u),
            r = 1 - q,
            px = r * r * (a[0] + p.ox) + 2 * r * q * p.cx + q * q * b[0],
            py = r * r * (a[1] + p.oy) + 2 * r * q * p.cy + q * q * b[1];
          p.e.style.display = "";
          p.e.style.transform = "translate(" + (px - 22).toFixed(1) + "px," + (py - 22).toFixed(1) + "px) rotate(" + Math.round(u * 360) + "deg) scale(" + (1.15 - 0.45 * u).toFixed(2) + ")";
        }
        if (live) requestAnimationFrame(an);
      })();
    }, delay);
  }
  AKP.k14gold =
    '<path d="M12 7C10 1 3 2 6 7Z M12 7C14 1 21 2 18 7Z" fill="#FFFFFF"/><rect x="3" y="11" width="18" height="11" rx="2" fill="#FFD21F"/><rect x="2" y="6.5" width="20" height="5.5" rx="1.6" fill="#F2B400"/><rect x="10.2" y="6.5" width="3.6" height="15.5" fill="#F0303A"/>';
  // malá plocha (telefon): dlaždice jen ikona + „+N“ (větší písmo místo drobného)
  function k14Small(root) {
    const r = root.getBoundingClientRect();
    root.classList.toggle("k14s", Math.max(r.width, r.height) / 1280 < 0.7);
  }
  TXTU.k18pu = "Bonusy";
  TXTU.k18gold = "Zlaté dárky";
  TXTU.k18st = "Hvězdy";
  TXTU.det = "Podrobnosti";
  TXTU.thisFl = "Tento let";
  TXTU.k18lv = "Nová úroveň";
  // pruh čtyř krajin Rudého měsíce se plní postupně zleva: díl za dílem stejnou rychlostí, značka pádu naskočí až na konci výplně
  const K18S = { full: 0.6, t0: 450 };
  function k18Fill(root, quiet) {
    const bars = [...root.querySelectorAll(".ak-chap .ak-bar i[data-w]")],
      und = [...root.querySelectorAll(".ak-chap .ak-bar i[data-u]")],
      fall = root.querySelector(".ak-chap .ak-fall");
    // K21: s dvěma vrstvami (kolo 2+) při „méně efektů“ bez animace
    if (quiet || (und.length && isLowFx())) {
      und.forEach((f) => (f.style.width = f.dataset.u + "%"));
      bars.forEach((f) => (f.style.width = f.dataset.w + "%"));
      if (fall) fall.classList.add("in");
      return 0;
    }
    let d = K18S.t0;
    // K21: nejdřív spodní vrstva (předchozí kolo celé), krátká pauza, pak aktuální kolo
    for (const f of und) {
      const u = (K18S.full * +f.dataset.u) / 100;
      f.style.transition = "width " + u.toFixed(3) + "s linear " + d + "ms";
      f.style.width = f.dataset.u + "%";
      d += u * 1000;
    }
    if (und.length) d += 250;
    for (const f of bars) {
      const w = +f.dataset.w;
      if (w <= 0) continue;
      const u = (K18S.full * w) / 100;
      f.style.transition = "width " + u.toFixed(3) + "s linear " + d + "ms";
      f.style.width = w + "%";
      d += u * 1000;
    }
    setTimeout(() => fall && fall.isConnected && fall.classList.add("in"), d);
    return d;
  }
  // dlouhý text mise: zmenšit písmo, aby se vešel na jeden řádek (nejmíň 13 px na ploše 1280), teprve potom tři tečky
  // na malé ploše (k14s) nejmíň 15 px a mise dne smí na dva řádky (je na to místo, jinak by písmo bylo nečitelné)
  function k18Fit(root) {
    const sm = !!root.closest(".k14s") || root.classList.contains("k14s"),
      mn = sm ? 15 : 13;
    root.querySelectorAll(".p3dr .ak-mt").forEach((e) => {
      if (sm && e.closest(".k7dm")) return;
      e.style.fontSize = "";
      let f = parseFloat(getComputedStyle(e).fontSize);
      e.classList.remove("k18w2");
      while (e.scrollWidth > e.clientWidth + 0.5 && f > mn) e.style.fontSize = (f -= 0.5) + "px";
      // 21. 12.: nevejde-li se ani nejmenším písmem, zalomí se na dva řádky (dřív tři tečky: „… v jednom le…“)
      if (e.scrollWidth > e.clientWidth + 0.5) e.classList.add("k18w2");
    });
  }
  // ===================== konec bloku K18 (obrazovka po letu) =====================
