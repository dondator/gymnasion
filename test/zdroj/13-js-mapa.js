  // ---------- MAPA: 4 kapitoly po 3 úsecích, odemčený úsek jde vybrat a letí se rovnou z něj
  // K16: mapa ukazuje jeden rok (mapYr). Rok 1 = 4 kapitoly × 3 úseky; rok 2 = 4 kapitoly, každá jedním záchytným bodem;
  // roky 3 a 4 = 4 kapitoly, roky 5 a 6 = dva bloky po dvou kapitolách; rok 7+ = jedna cesta se startem a cílem. Přepínač roků = karty mapYrs (K50),
  // výchozí je nejvyšší odemčený rok.
  let mapYr = 1;
  // K50: cesta roků nahoře v mapě (varianta B2): karty s krajinou v barvě roku. Hotový rok fajfka, aktuální stejné kolečko, ale
  // prázdné, nejbližší další zámek a krajina, vzdálenější jen zámek, od roku YRQ otazník. Rok bez vlastního vzhledu (víc než YRV)
  // měl neutrální náhled rok-0.jpg; od K80 mají roky 6 a 7 kresbu YRS a rok 8+ náhled vzhledu, který střídá (rokVz). Vidět je 6 roků; řada se posouvá podle prohlíženého roku, od roku 5 jsou v hlavičce i šipky.
  const YRV = 5,
    YRQ = 6,
    YRN = { 3: "Svítání", 4: "Bouře", 5: "Cesta zpět", 6: "Perníkový svět", 7: "Hvězdná cesta", 8: "Tajný rok" },
    // K80: náhled roku 6 a 7 je malá kresba přímo tady (žádný nový soubor); rok 8 a další ukazují náhled vzhledu, který střídají
    YRS = (() => {
      const u = (s) => "url('data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice">' + s + "</svg>").replace(/'/g, "%27") + "')",
        st = (p, c) => '<g fill="' + c + '">' + p.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>').join("") + "</g>";
      return {
        8: u('<g transform="translate(24 0) scale(.7 1)"><rect width="40" height="90" fill="#EC8562"/><rect x="40" width="40" height="90" fill="#3A3F62"/><rect x="80" width="40" height="90" fill="#6C3644"/><rect x="120" width="40" height="90" fill="#231E62"/><path d="M0 60L20 38L40 60V90H0Z" fill="#74387E"/><path d="M40 52H52V40H64V56H72V46H80V90H40Z" fill="#171330"/><path d="M80 62L100 36L120 62V90H80Z" fill="#5E3A30"/><path d="M80 62L100 36L107 45L100 43L95 49L89 50Z" fill="#E6D4BA"/><circle cx="140" cy="26" r="9" fill="#A498E2"/><path d="M120 60L142 42L160 60V90H120Z" fill="#1A1E62"/></g><path d="M0 78Q50 70 100 76T160 74V90H0Z" fill="#fff"/>'),
        6:
          u('<rect width="160" height="90" fill="#3C1C34"/><path d="M0 0H160V16Q110 26 70 20T0 24Z" fill="#26122C"/><path d="M0 52Q50 44 90 50T160 44V90H0Z" fill="#6C3644"/>' +
            st([[20, 12, 1], [58, 8, 0.8], [96, 22, 0.9], [72, 34, 0.8], [146, 30, 0.9]], "#C9A9B4") +
            '<circle cx="128" cy="20" r="11" fill="#FFE6BE"/><circle cx="124" cy="17" r="2.6" fill="#DDA868"/><circle cx="132" cy="24" r="3.2" fill="#DDA868"/><circle cx="133" cy="15" r="1.5" fill="#DDA868"/>' +
            '<path d="M-6 74L34 30L74 74Z" fill="#5E3A30"/><path d="M34 30L74 74H42L30 48Z" fill="#4A2C26"/><path d="M34 30L48 45L42 43L37 47L31 42L25 46L20 45Z" fill="#D2BCA0"/>' +
            '<path d="M70 76L112 38L154 76Z" fill="#5E3A30"/><path d="M112 38L154 76H120L108 54Z" fill="#4A2C26"/><path d="M112 38L126 51L120 49L115 53L109 48L103 52L98 51Z" fill="#D2BCA0"/>' +
            '<path d="M0 70Q40 58 80 68T160 62V90H0Z" fill="#7C4C40"/><path d="M0 70Q40 58 80 68T160 62V66Q150 72 142 67Q134 75 126 68Q118 74 110 69Q102 77 94 70Q86 76 80 71Q72 78 64 69Q56 74 48 67Q40 73 32 67Q24 75 16 69Q8 75 0 72Z" fill="#E6D4BA"/>' +
            '<path d="M0 84Q50 76 100 82T160 78V90H0Z" fill="#FFFFFF"/>'),
        7:
          u('<rect width="160" height="90" fill="#0C0B30"/><path d="M0 0H160V14Q110 24 70 18T0 22Z" fill="#03040F"/><path d="M-10 60L120 -8L150 2L10 76Z" fill="#231E62"/><path d="M0 60L124 -4L140 2L16 68Z" fill="#3A2E7E"/><path d="M14 56L128 -2L134 0L22 60Z" fill="#59469A"/>' +
            st([[12, 10, 1], [30, 30, 0.8], [52, 12, 1.1], [70, 40, 0.8], [88, 8, 0.8], [100, 30, 1], [150, 40, 0.9], [140, 8, 0.8], [42, 44, 0.9], [78, 22, 0.9], [20, 48, 0.8], [112, 46, 0.8]], "#FFFFFF") +
            st([[24, 20, 0.8], [62, 26, 0.8], [94, 18, 0.8], [8, 36, 0.8], [132, 50, 0.8], [56, 36, 0.8], [84, 34, 0.7], [108, 12, 0.7]], "#A9BEF0") +
            '<ellipse cx="122" cy="26" rx="24" ry="6" transform="rotate(-24 122 26)" fill="none" stroke="#6C66C0" stroke-width="3"/><circle cx="122" cy="26" r="12" fill="#A498E2"/><path d="M111 21.500L131 17.500L133 21L111.500 25.500ZM112 30L133.500 25.500L133 29.500L114 33.500Z" fill="#8072C8"/><path d="M99 35.800A24 6 -24 0 0 145 16.200" fill="none" stroke="#9A94E0" stroke-width="3"/>' +
            '<path d="M-6 76L32 40L70 76Z" fill="#1A1E62"/><path d="M32 40L70 76H40L28 56Z" fill="#141650"/><path d="M32 40L45 53L39 51L34 55L28 50L22 54L19 52Z" fill="#8A90D6"/>' +
            '<path d="M74 78L114 46L154 78Z" fill="#1A1E62"/><path d="M114 46L154 78H122L110 60Z" fill="#141650"/><path d="M114 46L127 57L121 55L116 59L110 54L104 58L100 57Z" fill="#8A90D6"/>' +
            '<path d="M0 72Q40 62 80 70T160 64V90H0Z" fill="#262A78"/><path d="M0 84Q50 76 100 82T160 78V90H0Z" fill="#FFFFFF"/>'),
      };
    })(),
    MPO = '<svg class="mpo" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="',
    MPD = MPO + '#1FBF74" stroke="#fff" stroke-width="2"/><path d="M7 12.500l3.500 3.500 6.500-7.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    MPE = MPO + '#0C1B4D" stroke="#fff" stroke-width="2"/></svg>';
  const mapYrArr = (N) =>
    yFin()
      ? '<em class="mpfin">' + TXTU.finM + "</em>" // K92: dohráno – všech 7 roků je vidět naráz, šipky nejsou potřeba
      : yr < 5
      ? ""
      : '<div class="ak-ysw"><button class="ak-ya" data-yv="' + (N - 1) + '"' + (N <= 1 ? " disabled" : "") + ' aria-label="' + TXTU.yPrev + '">' + ai("back") + '</button><button class="ak-ya nx" data-yv="' + (N + 1) + '"' + (N >= Math.min(YMAX, yr) ? " disabled" : "") + ' aria-label="' + TXTU.yNextY + '">' + ai("back") + "</button></div>";
  function mapYrs(N) {
    // K92: nejvýš YMAX roků (řada končí rokem 7); po dohrání všech 7 karet a tajný rok 8 naráz, každá jde vybrat
    const F = yFin(),
      Y = Math.max(1, Math.min(YMAX, yr)),
      a = F ? 1 : Math.max(1, Math.min(Y - 3, N - 1, YMAX - 5));
    let h = '<div class="mpr' + (F ? " fin" : "") + '">';
    for (let k = a; k < (F ? YTOP + 1 : a + 6); k++) {
      const c = F || k <= Y ? (F || k < Y ? "dn" : "nw") : k >= YRQ ? "qq" : k === Y + 1 ? "nx" : "fr",
        v = k === 8 ? 8 : rokVz(k),
        im = c === "qq" || c === "fr" ? "" : ' style="background-image:' + (v <= YRV ? "url(rok-" + v + ".jpg)" : YRS[v] || "url(rok-0.jpg)") + '"';
      h +=
        '<button class="mpy ' + c + (k === N ? " on" : "") + (im && v > YRV && !YRS[v] ? " neu" : "") + " " + pzB(k) + '" data-yv="' + k + '"' + im + ' aria-label="' + tx("year", { n: k }) + '">' +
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
    const N = Math.max(1, Math.min(yFin() ? YTOP : yr >= 2 ? yr : 1, mapYr));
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
    if (N === 8) {
      const w = r8Wb();
      return '<button class="mpk k18w r8m nw" data-k="0" aria-label="Tajný rok 8"><span class="r8t"><b>Tajný rok 8</b><span>Krajiny se pokaždé zamíchají a překážek pořád přibývá. Do konce se doletět nedá, počítají se vteřiny.</span></span><span class="r8r"><em>Tvůj rekord</em><b>' + (w ? w + " s" : "–") + "</b></span></button>";
    }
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
    mapYr = typeof N === "number" ? N : yFin() ? (yPick ? yP() : 1) : Math.max(1, yr); // K92: dohraný hráč vidí rok, který má vybraný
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
        if (v > (yFin() ? YTOP : Math.max(1, yr))) return shake(b);
        if (v < 1) return;
        if (yFin()) {
          // K92: po dohrání karta roku rovnou vybírá, co poletí tlačítko Hrát (mapa zůstane otevřená kvůli záchytným bodům)
          yFinPick(v);
          if (v < 2) selSec(0);
          const go = document.getElementById("go");
          if (go && screen === "menu") {
            go.outerHTML = mnGoH();
            document.getElementById("go").addEventListener("click", start);
          }
        }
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
