  // ---------- MAPA: 4 kapitoly po 3 úsecích, odemčený úsek jde vybrat a letí se rovnou z něj
  // K16: mapa ukazuje jeden rok (mapYr). Rok 1 = 4 kapitoly × 3 úseky; rok 2 = 4 kapitoly, každá jedním záchytným bodem;
  // roky 3 a 4 = 4 kapitoly, roky 5 a 6 = dva bloky po dvou kapitolách; rok 7+ = jedna cesta se startem a cílem. Přepínač roků = karty mapYrs (K50),
  // výchozí je nejvyšší odemčený rok.
  let mapYr = 1;
  // K50: cesta roků nahoře v mapě (varianta B2): karty s krajinou v barvě roku. Hotový rok fajfka, aktuální stejné kolečko, ale
  // prázdné, nejbližší další zámek a krajina, vzdálenější jen zámek, od roku YRQ otazník. Rok bez vlastního vzhledu (víc než YRV)
  // má neutrální náhled rok-0.jpg. Vidět je 6 roků; řada se posouvá podle prohlíženého roku, od roku 5 jsou v hlavičce i šipky.
  const YRV = 5,
    YRQ = 6,
    YRN = { 3: "Svítání", 4: "Bouře", 5: "Cesta zpět" },
    MPO = '<svg class="mpo" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="',
    MPD = MPO + '#1FBF74" stroke="#fff" stroke-width="2"/><path d="M7 12.500l3.500 3.500 6.500-7.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    MPE = MPO + '#0C1B4D" stroke="#fff" stroke-width="2"/></svg>';
  const mapYrArr = (N) =>
    yr < 5
      ? ""
      : '<div class="ak-ysw"><button class="ak-ya" data-yv="' + (N - 1) + '"' + (N <= 1 ? " disabled" : "") + ' aria-label="' + TXTU.yPrev + '">' + ai("back") + '</button><button class="ak-ya nx" data-yv="' + (N + 1) + '"' + (N >= yr ? " disabled" : "") + ' aria-label="' + TXTU.yNextY + '">' + ai("back") + "</button></div>";
  function mapYrs(N) {
    const Y = Math.max(1, yr),
      a = Math.max(1, Math.min(Y - 3, N - 1));
    let h = '<div class="mpr">';
    for (let k = a; k < a + 6; k++) {
      const c = k <= Y ? (k < Y ? "dn" : "nw") : k >= YRQ ? "qq" : k === Y + 1 ? "nx" : "fr",
        im = c === "qq" || c === "fr" ? "" : ' style="background-image:url(rok-' + (k <= YRV ? k : 0) + '.jpg)"';
      h +=
        '<button class="mpy ' + c + (k === N ? " on" : "") + (im && k > YRV ? " neu" : "") + " " + pzB(k) + '" data-yv="' + k + '"' + im + ' aria-label="' + tx("year", { n: k }) + '">' +
        (c === "dn" ? MPD : c === "nw" ? MPE : c === "qq" ? "<u>?</u>" : "<u>" + ai("lock") + "</u>") +
        (YRN[k] && im ? "<em>" + YRN[k] + "</em>" : "") +
        "<b>" + tx("year", { n: k }) + "</b></button>";
    }
    return h + "</div>";
  }
  function mapCards(N) {
    let h = "";
    for (let p = 0; p < 4; p++) {
      const open = N >= 2 || p * 3 <= secU;
      h +=
        '<div class="ak-mc' +
        (open ? "" : " lk") +
        '" style="--c:' +
        AKC[p] +
        '"><div class="ak-mch"><span class="ak-mci"><svg viewBox="0 0 64 60">' +
        PIC[p] +
        '</svg></span><span class="ak-mcn">' +
        PAS[p].n +
        "</span></div>";
      if (N < 2)
        for (let k = 0; k < 3; k++) {
          const i = p * 3 + k,
            dn = i < secU,
            op = i <= secU && i < 12;
          h +=
            '<button class="mpb' +
            (dn ? " dn" : op ? " nw" : " lk") +
            '" data-s="' +
            i +
            '"><i>' +
            (k + 1) +
            "</i><span>" +
            ZN[i] +
            "</span><u>" +
            ai(dn ? "check" : op ? "ring" : "lock") +
            "</u></button>";
        }
      h += "</div>";
    }
    return h;
  }
  function mapPage() {
    const N = Math.max(1, Math.min(yr >= 2 ? yr : 1, mapYr));
    let h =
      '<div class="mapw"><div class="ak-map' +
      (N >= 2 ? " ym" : "") +
      '"><button class="svx" aria-label="' +
      TXTU.close +
      '">' +
      ai("x") +
      '</button><div class="ak-maph">' +
      ai("map") +
      "<span>" +
      TXTU.map +
      "</span>" +
      mapYrArr(N) +
      "</div>" +
      mapYrs(N) +
      '<div class="ak-mapg' +
      (N >= 2 ? " ym" : "") +
      '">' +
      (N >= 2 ? k18MapY(N) : mapCards(N));
    h += "</div>";
    return h + "</div></div>";
  }
  // ===================== K18: mapa roku 2+ – velké dlaždice kapitol jsou samy tlačítka =====================
  // K27: rok 2 = 4 sloupce kapitol po dvou půlkách (jako mapa roku 1). Roky 3 a 4: 4 dlaždice (číslo vlevo nahoře, stav vpravo
  // nahoře, ikona a název pod ní). Roky 5 a 6: 2 dlaždice, v každé dvě kapitoly vedle sebe s „+“. Rok 7+: jedna dlaždice přes celou šířku, nad každým dílem
  // pruhu ikona a název, pruh vyplněný tam, kam hráč v roce nejdál doletěl (ybest → čas roku), hvězda přesně na konci výplně (K50).
  const k18Pic = (p) => '<span class="k18i"><svg viewBox="0 0 64 60">' + PIC[p] + "</svg></span>";
  function k18Far(N) {
    if (N < yr) return 1;
    return Math.max(0, Math.min(1, (ybest - yBase(N)) / yRate(N) / (4 * PEND)));
  }
  function k18MapY(N) {
    const B = yBl(N),
      mx = N < yr ? B[B.length - 1] : ycU;
    let h = "";
    // K27: rok 2 = 8 půlek – sloupce kapitol jako mapa roku 1 (ikona a název), v každém dvě tlačítka „1. půlka / 2. půlka“
    if (B.length === 8) {
      for (let p = 0; p < 4; p++) {
        const open = 2 * p <= mx || N < yr;
        h +=
          '<div class="ak-mc k27c' +
          (open ? "" : " lk") +
          '" style="--c:' +
          AKC[p] +
          '"><div class="ak-mch"><span class="ak-mci"><svg viewBox="0 0 64 60">' +
          PIC[p] +
          '</svg></span><span class="ak-mcn">' +
          PAS[p].n +
          "</span></div>";
        for (let k = 0; k < 2; k++) {
          const q = 2 * p + k,
            dn = q < mx || N < yr,
            op = q <= mx;
          h +=
            '<button class="mpb k27h' +
            (dn ? " dn" : op ? " nw" : " lk") +
            '" data-k="' +
            q +
            '"><i>' +
            (q + 1) +
            "</i><span>" +
            TXTU.yHalf[q] +
            "</span><u>" +
            ai(dn ? "check" : op ? "ring" : "lock") +
            "</u></button>";
        }
        h += "</div>";
      }
      return h;
    }
    if (B.length === 1) {
      const f = k18Far(N),
        pc = Math.round(f * 1000) / 10;
      h += '<button class="mpk k18w ' + (N < yr ? "dn" : "nw") + '" data-k="' + B[0] + '" aria-label="' + tx("year", { n: N }) + '"><span class="k18c">';
      for (let p = 0; p < 4; p++) h += '<span class="k18n' + (p === 0 || p * 25 < pc ? "" : " fd") + '">' + k18Pic(p) + "<b>" + PAS[p].n + "</b></span>";
      h +=
        '</span><span class="k18b"><i style="width:' +
        pc +
        '%"></i><s style="left:25%"></s><s style="left:50%"></s><s style="left:75%"></s><em style="left:' +
        pc +
        '%">' +
        ai("star") + "</em></span></button>";
      return h;
    }
    // roky 3, 4 (bloky po kapitole) a 5, 6 (po dvou kapitolách): q, L v půlkách, dlaždice přes L / 2 kapitol
    for (let i = 0; i < B.length; i++) {
      const q = B[i],
        c0 = q >> 1,
        L = (yBlEnd(i, N) - q) >> 1,
        dn = q < mx || N < yr,
        op = q <= mx,
        c = dn ? "dn" : op ? "nw" : "lk";
      let in2 = "";
      for (let p = c0; p < c0 + L; p++) in2 += (p > c0 ? '<span class="k18pl">+</span>' : "") + '<span class="k18n">' + k18Pic(p) + "<b>" + PAS[p].n + "</b></span>";
      h +=
        '<button class="mpk k18t ' +
        c +
        (L > 1 ? " k18d" : "") +
        '" data-k="' +
        q +
        '" style="grid-column:' +
        (c0 + 1) +
        " / span " +
        L +
        '"><i>' +
        (i + 1) +
        "</i><u>" +
        ai(dn ? "check" : op ? "ring" : "lock") +
        '</u><span class="k18c">' +
        in2 +
        "</span></button>";
    }
    return h;
  }
  // ===================== konec bloku K18 (mapa) =====================
  function mapOpen(N) {
    const old = ov.querySelector(".mapw");
    if (old) old.remove();
    mapYr = typeof N === "number" ? N : Math.max(1, yr);
    // mapa se staví do plochy obrazovky (1280×720); kdyby žádná nebyla, vytvoří si prázdnou
    let host = ov.querySelector(".ak-st");
    if (!host) {
      ov.insertAdjacentHTML("beforeend", '<div class="ak-st ak-bare"></div>');
      host = ov.lastElementChild;
    }
    host.insertAdjacentHTML("beforeend", mapPage());
    const ww = host.querySelector(".mapw"),
      shake = (b) => {
        b.classList.remove("shk");
        void b.offsetWidth;
        b.classList.add("shk");
      };
    ww.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (e.target === ww) ww.remove();
    });
    ww.querySelector(".svx").addEventListener("click", (e) => {
      e.stopPropagation();
      ww.remove();
    });
    ww.querySelectorAll("[data-yv]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const v = +b.dataset.yv;
        if (v > Math.max(1, yr)) return shake(b);
        if (v < 1) return;
        mapOpen(v);
      }),
    );
    // rok 1: úsek
    ww.querySelectorAll("[data-s]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const i = +b.dataset.s;
        if (i > secU || i > 11) return shake(b);
        yPickYear(1);
        selSec(i);
        K21.on = false;
        start();
      }),
    );
    // rok 2+: záchytný bod bloku (jen odemčený)
    ww.querySelectorAll("[data-k]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (b.classList.contains("lk")) return shake(b);
        yPickYear(mapYr);
        yStartSet(+b.dataset.k);
        K21.on = false;
        start();
      }),
    );
  }
