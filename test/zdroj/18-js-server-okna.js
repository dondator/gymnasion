  // >>> K20 – VZHLED OKEN SERVERU (Arkáda, plocha 1280×720): velký žebříček Týden / Dnes / Celkem, minulý týden,
  // výsledky týdne, karta jiného hráče, výběr rámečku a titulu. Hlava hráče jen přes avaH() – nový styl hlav (k17)
  // se vymění na jednom místě.
  if (!AKP.crown)
    AKP.crown = '<path d="M2.5 7.5 7.5 12 12 4l4.5 8 5-4.5-2 12h-15Z" fill="#FFD21F"/><path d="M12 4l4.5 8 5-4.5-2 12H12Z" fill="#F2B400"/><rect x="4.5" y="17.5" width="15" height="3" rx="1" fill="#C28400"/>';
  const avaHC = new Map();
  // hlava postavy z uloženého vzhledu (JSON {c, cv, p, pv}; null = vlastní) jako dataURL ve 2×.
  // K17: hlava zepředu ve stylu S1 (k17Ava – dlaždice v barvě postavy s tmavším spodním pruhem)
  function avaH(look, sz) {
    const key = (look || "me") + "|" + sz;
    if (avaHC.has(key)) return avaHC.get(key);
    let url = "";
    try {
      const o = look ? JSON.parse(look) : null,
        id = o && o.c && item("char", o.c)[0] === o.c ? o.c : sel.char,
        v = o && o.c ? o.cv : curV("char", sel.char);
      url = k17Ava(id, v, sz, { px: 2 }).toDataURL();
    } catch (e) {}
    if (look) avaHC.set(key, url);
    return url;
  }
  const avaImg = (look, sz) => {
    const u = avaH(look, sz);
    return u ? '<img src="' + u + '" alt="">' : "";
  };
  // K58: kresby – stromeček s dárkem (.vg dárek, .vl víko, .vs jiskry po rozbalení) a cesmína do rohu rámečku
  const VANSVG = (() => {
    const t = (y, w, h) => '<path d="M190 ' + y + "L" + (190 - w) + " " + (y + h) + "H" + (190 + w) + 'Z" fill="#1FBF74"/><path d="M190 ' + y + "L" + (190 + w) + " " + (y + h) + "H" + (190 + w * 0.25) + 'Z" fill="#17995C"/>',
      b = (x, y, c) => '<circle cx="' + x + '" cy="' + y + '" r="10" fill="' + c + '"/><circle cx="' + (x - 3) + '" cy="' + (y - 3) + '" r="3" fill="#fff"/>',
      s = (x, y, r, c) => '<path d="M' + x + " " + (y - r) + "L" + (x + r * 0.28) + " " + (y - r * 0.28) + "L" + (x + r) + " " + y + "L" + (x + r * 0.28) + " " + (y + r * 0.28) + "L" + x + " " + (y + r) + "L" + (x - r * 0.28) + " " + (y + r * 0.28) + "L" + (x - r) + " " + y + "L" + (x - r * 0.28) + " " + (y - r * 0.28) + 'Z" fill="' + c + '"/>';
    return '<svg class="n8tree" viewBox="0 0 380 500" preserveAspectRatio="xMidYMax slice"><rect width="380" height="500" fill="#0B1B55"/><circle cx="190" cy="215" r="170" fill="#12276A"/>' +
      [[40, 70], [330, 60], [300, 190], [60, 220], [350, 300], [24, 330], [110, 40]].map((q) => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="5" fill="#A9BEF0"/>').join("") +
      '<path d="M0 420Q190 380 380 420V500H0Z" fill="#fff"/><path d="M0 455Q190 425 380 455V500H0Z" fill="#D5E2FF"/><rect x="172" y="370" width="36" height="50" fill="#7A4A2A"/>' +
      t(210, 125, 175) + t(135, 100, 140) + t(68, 72, 110) + b(150, 160, "#F0303A") + b(214, 238, "#3D8BFF") + b(140, 258, "#FFD21F") + b(228, 340, "#F0303A") + b(120, 356, "#3D8BFF") + b(180, 318, "#FFD21F") +
      '<path d="M190 28l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z" fill="#FFD21F"/>' +
      '<g class="vg"><rect x="206" y="386" width="110" height="78" rx="8" fill="#F0303A"/><rect x="280" y="386" width="36" height="78" fill="#C81C28"/><rect x="250" y="386" width="22" height="78" fill="#FFD21F"/><g class="vl"><rect x="198" y="366" width="126" height="28" rx="7" fill="#F0303A"/><path d="M284 366h33a7 7 0 017 7v14a7 7 0 01-7 7h-33z" fill="#C81C28"/><rect x="250" y="366" width="22" height="28" fill="#FFD21F"/><circle cx="246" cy="353" r="14" fill="none" stroke="#FFD21F" stroke-width="9"/><circle cx="276" cy="353" r="14" fill="none" stroke="#FFD21F" stroke-width="9"/></g></g>' +
      '<g class="vs">' + s(261, 340, 26, "#FFD21F") + s(222, 362, 14, "#fff") + s(302, 356, 16, "#fff") + s(292, 312, 11, "#FFE680") + s(230, 316, 10, "#FFE680") + "</g></svg>";
  })();
  const VANHOLLY = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 24Q18 15 12 15 11 9 5 9 5 3 1 2 8 0 12 4 17 3 19 9 24 13 22 23Z" fill="#1FBF74"/><path d="M20 24Q29 25 30 19 36 19 36 13 40 11 39 6 34 5 31 8 25 7 24 13 18 16 20 24Z" fill="#17995C"/><circle cx="16" cy="26" r="6.5" fill="#F0303A"/><circle cx="26" cy="25" r="6.5" fill="#C81C28"/><circle cx="21" cy="33" r="6.5" fill="#F0303A"/><circle cx="14" cy="24" r="1.8" fill="#fff"/><circle cx="19" cy="31" r="1.8" fill="#fff"/></svg>');
  // K58: vánoční dárek za první dny – jména a texty na jednom místě. Data (od, do), nejkratší let a počet dárků má jen server
  // (nr_cfg 'vanoce'); hra ukáže okno, když nr_info pošle vanoce = { id, darky }.
  const VAN26 = {
    frame: "vanoce26", frameN: "První Vánoce", title: "odzacatku", titleN: "U toho od začátku",
    h1: "Veselé Vánoce!", p1: "Pod stromečkem na tebe něco čeká.", open: "Rozbalit",
    h2: "Dárek za první dny", p2: "Rámeček a titul máš napořád. Později už je nikdo nezíská.", wear: "Nasadit", later: "Najdeš je na své kartě hráče.",
    fr: "rámeček", ti: "titul", gi: "dárků", err: "Teď to nejde. Zkus to za chvíli.",
  };
  // K72: odměna za nahlášenou chybu (dává učitel; nr_info pošle chyba = { id, darky, titul }). Stejné okno jako vánoční dárek.
  const CHYBA = {
    h1: "Díky za nahlášenou chybu!", p1: "Pomáháš hru vylepšit. Tady je odměna.", open: "Rozbalit",
    h2: "Odměna za chybu", pG: "Dárky už máš v pytli.", pT: "Titul uvidí ostatní na tvé kartě hráče.", wear: "Nasadit", ok: "Super",
    later: "Titul máš nasazený.", ti: "titul", gi: "dárků", err: "Teď to nejde. Zkus to za chvíli.",
  };
  // K99: seznam novinek v Nastavení (nejnovější nahoře). Při každém updatu, který hráč pozná, přidat řádek: v = verze, d = den, n = krátký název,
  // it = nejvýš 4 věty o tom, co hráč uvidí (smí <b>; opravy a ceny sem nepatří). okno: true jen u velkého updatu = jednou samo vyskočí v menu.
  const NOVE = { h: "Co je nového", ok: "Jdu hrát", tag: "Nové", V: [
    { v: "1.1.6", d: "31. 12.", n: "Poslední vylepšení beta verze", hl: 1, it: ["<b>Obtížnost:</b> každý další rok je o kus těžší.", "<b>Záchytné body</b> jsou v pozdějších rocích častěji a nahoře vidíš celou cestu k nim.", "<b>Po pauze</b> se nejdřív odpočítá 3, 2, 1.", "<b>Co dál:</b> v betě už opravíme jen chyby. Vaše nápady a velké novinky přijdou v plné verzi hry."] },
    { v: "1.1.4", d: "27. 12.", n: "Zlatý Santa a Zombík", it: ["<b>Zlatý Santa</b> je odměna za všech 8 výzev v medailích.", "<b>Zombík</b> je odměna za dokončení roku 5."] },
    { v: "1.1.3", d: "27. 12.", n: "Mytické postavy a Krampus", it: ["<b>Hvězdný Santa, Fénix a Ledový král</b> mají každý svůj pohon.", "<b>Krampus</b> létá s tebou, když dohraješ rok 7.", "<b>Stopy:</b> každý pohon je dělá po svém, nebo si vyber Bez stopy."] },
    { v: "1.1.2", d: "27. 12.", n: "Nové roky a hraní bez účtu", it: ["<b>Roky 6 a 7:</b> Perníkový svět a Hvězdná cesta. Kdo je dohraje, toho čeká překvapení.", "<b>Medaile:</b> jedna za každý rok a osm těžkých výzev.", "<b>Pohony:</b> Dračí křídla, Lodní dělo a barvy, které si vybereš.", "<b>Bez účtu:</b> hrát jde hned, postup si do účtu vezmeš později."] },
    { v: "1.1.1", d: "26. 12.", n: "Rudý měsíc přituhuje", it: ["<b>Rudý měsíc</b> je těžký mnohem dřív.", "<b>Mety týdne:</b> na první stačí 45 vteřin letu."] },
    { v: "1.1", d: "26. 12.", n: "Soupeři v letu", it: ["<b>Soupeři:</b> v Rudém měsíci uvidíš, kam doletěli ostatní.", "<b>Po letu</b> vidíš celou cestu rokem.", "<b>Bez Wi-Fi:</b> hra jde i bez připojení."] },
  ] };
  const N8U = (() => {
    const FR = { pruekopnik: "Průkopník", jiskra: "Jiskra", plamen: "Plamen", ohen: "Oheň", venec_zlaty: "Zlatý věnec", venec_stribrny: "Stříbrný věnec", venec_bronzovy: "Bronzový věnec", polarka: "Polárka", doma: "Santa je doma", hvezdar: "Hvězdář", [VAN26.frame]: VAN26.frameN };
    const TI = { novacek: "Nováček", pruekopnik: "Průkopník", mestsky: "Městský kurýr", pomocnik: "Santův pomocník", veteran: "Veterán Vánoc", vitez_dne: "Vítěz dne", vitez_tydne: "Vítěz týdne", sampion: "Šampion", verny: "Věrný", sberatel: "Sběratel", legenda: "Legenda", radce: "Rádce", helper: "Santa's Little Helper", [VAN26.title]: VAN26.titleN };
    const SN = { best: "Nejdál", fl: "Počet letů", air: "Čas ve vzduchu", lng: "Nejdelší let", g: "Dárky celkem", gMx: "Dárky v letu", del: "Komíny celkem", delMx: "Komíny v letu", near: "Těsné průlety", nearMx: "Těsné průlety v letu", row: "Celé řady", rowMx: "Celé řady v letu", gold: "Zlaté dárky", goldMx: "Zlaté dárky v letu", pu: "Bonusy", puMx: "Bonusy v letu" };
    const MER = {
      posun: ["Posun za týden", "o kolik bodů se dostal dál", "Posun dnes"],
      soucet: ["Uletěno tento týden", "součet bodů ze všech letů", "Uletěno dnes"],
      top10: ["10 nejlepších letů", "součet bodů 10 nejlepších letů týdne", "3 nejlepší lety dnes"],
      forma: ["Forma týdne", "nejlepší let dne v % tvého rekordního letu", "Forma dnes"],
      rm: ["Rudý měsíc", "nejlepší let týdne", "Rudý měsíc dnes"],
    };
    const isForma = () => ((N8.st().info || {}).meritko || "posun") === "forma";
    const isRm = () => (N8.st().info || {}).meritko === "rm";
    const T = {
      lb: "Žebříček", week: "Týden", day: "Dnes", all: "Celkem", end: "Uzávěrka za", prizes: "Odměny týdne", prizesD: "Odměny dne", d3: "3 dny",
      prev: "Minulý týden", back: "Tento týden", player: "Hráč", need: "Do 10. místa ti chybí {n} bodů", empty: "Zatím nikdo. Buď první.",
      note: "Za 3 dny hraní v týdnu dostane odměnu každý. Kdo se dostal nejdál, najdeš v záložce Celkem.", noteD: "Vítěz dne nosí celý další den korunku u jména.",
      frPol: "Rámeček Polárka nosí ten, kdo je právě první v žebříčku Celkem.",
      prevT: "Konečné pořadí", prevNone: "Zatím žádný uzavřený týden.", got: "Tvoje odměna", taken: "vyzvednuto", wait: "čeká v menu",
      res: "Výsledky týdne", place: "Tvoje místo", of: "z {n} hráčů", miss: "Do 10. místa chybělo {n} bodů", take: "Vyzvednout",
      gifts: "dárků", frameW: "rámeček na týden", podium: "na stupních celkem", d3l: "za 3 dny hraní", t10: "pro 4.–10. místo",
      ach: "Úspěchy mezi hráči", inAll: "v Celkem", wW: "vítěz týdne", wD: "vítěz dne", w3: "na stupních týdne", w3s: "na stupních", top: "Teď mezi nejlepšími ve statistikách",
      more: "+{n} dalších", less: "Méně", streak: "Série dní", far: "Nejdál", lvl: "Úroveň {n}", farL: "nejdál", rmW: "Rudý měsíc · týden", rmP: "místo", rmNo: "tento týden neletěl", topNo: "Zatím nic.", frame: "Rámeček", title: "Titul", none: "Žádný", pick: "Vyber",
    };
    const tt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, q) => (o && o[q] != null ? o[q] : ""));
    const md = (n, c) => '<span class="n8md n8md' + n + (c ? " " + c : "") + '">' + n + "</span>";
    const head = (look, sz, fr, cls) => '<span class="n8hd ' + (fr ? "n8f-" + fr : "") + " " + (cls || "") + '" style="width:' + sz + "px;height:" + sz + 'px">' + avaImg(look, sz) + "</span>";
    const mer = () => {
      const i = N8.st().info;
      return MER[(i && i.meritko) || "posun"] || MER.posun;
    };
    function left(ms) {
      ms = Math.max(0, ms);
      const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
      return d ? d + "<i>d</i>" + h + "<i>h</i>" : h + "<i>h</i>" + m + "<i>min</i>";
    }
    let W = null, scope = "week", prev = false;
    function close() {
      if (W) W.remove();
      W = null;
    }
    // --- velký žebříček
    function openBoard(sc) {
      close();
      scope = sc || scope;
      prev = false;
      const host = ov.querySelector(".ak-st") || document.getElementById("wrap") || document.body;
      host.insertAdjacentHTML("beforeend", '<div class="n8ov"><div class="n8pn n8bp"></div></div>');
      W = host.lastElementChild;
      ["pointerdown", "touchstart"].forEach((ev) => W.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
      W.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === W || e.target.closest(".n8x")) return close();
        const t = e.target.closest("[data-s]");
        if (t) return openBoard(t.dataset.s);
        if (e.target.closest(".n8prev")) return showPrev();
        if (e.target.closest(".n8cur")) return openBoard("week");
        const r = e.target.closest(".n8r[data-nm]");
        if (r && !r.classList.contains("me")) N8.card(r.dataset.nm);
      });
      draw(null);
      N8.board(scope).then((r) => W && W.isConnected && draw(r));
    }
    function shell(lf, rt) {
      const tab = (s, l) => '<button class="n8tab' + (s === scope && !prev ? " on" : "") + '" data-s="' + s + '">' + l + "</button>";
      return '<button class="n8x">' + ai("x") + '</button><div class="n8hh">' + ai("trophy") + "<span>" + T.lb + '</span><div class="n8tabs">' + tab("week", T.week) + tab("day", T.day) + tab("all", T.all) + "</div></div>" +
        '<div class="n8bd"><div class="n8lf">' + lf + '</div><div class="n8rt">' + rt + "</div></div>";
    }
    function leftCol() {
      const I = N8.st().info || {}, now = Date.now();
      if (scope === "all")
        return ""; // K41: v Celkem bez levého panelu, řádky přes celou šířku okna
      const end = new Date(scope === "week" ? I.konec_tydne : I.konec_dne).getTime() || now,
        len = scope === "week" ? 7 * 864e5 : 864e5,
        pr = Math.max(0, Math.min(1, 1 - (end - now) / len));
      const P = scope === "week" ? I.odmeny_tyden || [20000, 12000, 8000, 3000] : I.odm_den || [1500, 1000, 600];
      let h = '<div class="n8tile n8cd"><div class="n8lbl">' + ai("time") + T.end + '</div><div class="n8v">' + left(end - now) + '</div><div class="n8bar"><i style="width:' + Math.round(pr * 100) + '%"></i></div></div>';
      h += '<div class="n8tile n8pz"><div class="n8lbl">' + ai("gift") + (scope === "week" ? T.prizes : T.prizesD) + "</div>";
      const FRC = ["venec_zlaty", "venec_stribrny", "venec_bronzovy"];
      for (let i = 0; i < 3; i++)
        h += '<div class="n8pr"><span class="n8k">' + md(i + 1) + '</span><span class="n8g">' + ai("gift") + akN(P[i] || 0) + "</span>" +
          (scope === "week" ? '<span class="n8ex">' + (i === 0 ? "<span>" + ai("crown") + "</span>" : "") + '<span><i class="n8sq n8f-' + FRC[i] + '"></i></span></span>' : "") + "</div>";
      if (scope === "week") {
        h += '<div class="n8pr"><span class="n8k">4.–10.</span><span class="n8g">' + ai("gift") + akN(P[3] || 600) + "</span></div>";
        h += '<div class="n8pr"><span class="n8k">' + T.d3 + '</span><span class="n8g">' + ai("gift") + akN(I.odm_ucast || 1000) + "</span></div>";
        h += '<button class="n8prev">' + ai("back") + T.prev + "</button>";
      }
      h += scope === "week" ? "</div>" : '<div class="n8nt">' + T.noteD + "</div></div>";
      return h;
    }
    function rowsH(rows, sc, opt) {
      let h = "", prevPos = 0;
      const P = scope === "week" ? (N8.st().info || {}).odmeny_tyden || [] : (N8.st().info || {}).odm_den || [];
      rows.forEach((r) => {
        if (prevPos && r.pos > prevPos + 1) h += '<div class="n8gap"><i></i><i></i><i></i></div>';
        prevPos = r.pos;
        const top = r.pos <= 3,
          prize = !opt.noPrize && sc !== "all" && top && P[r.pos - 1],
          z = sc === "all" ? postupSc(r.score) : null; // K41
        h += '<div class="n8r' + (top ? " p" : "") + (r.is_me ? " me" : "") + (z ? " n8rz " + pzB(z.N) : "") + '" data-nm="' + esc(r.display_name || "") + '">' +
          (top ? md(r.pos) : '<span class="n8rk">' + r.pos + "</span>") + head(r.look, 40, r.frame) +
          '<span class="n8nm' + "" + '"><b>' + esc(r.display_name || "") + "</b>" + (r.crown ? ai("crown") : "") + (r.is_me && r.title && TI[r.title] ? '<span class="n8ttl">' + TI[r.title] + "</span>" : "") + "</span>" +
          (prize ? '<span class="n8chip">' + ai("gift") + akN(prize) + "</span>" : "") +
          (r.lvl ? k7Lb(r.lvl) : '<span class="n8nl"></span>') +
          '<span class="n8sc' + (z ? " n8dal" : "") + '">' + (z ? pzH(z) : sc === "all" || isRm() ? akN(r.score) : isForma() ? akN(r.score) + " %" : "+" + akN(r.score)) + "</span></div>";
      });
      return h;
    }
    function draw(r) {
      if (!W) return;
      const P = W.querySelector(".n8pn");
      const M = mer();
      const sub = scope === "all" ? [T.far, ""] : scope === "week" ? [M[0], M[1]] : [M[2], M[1]];
      let rt = '<div class="n8sub"><span>' + T.player + '</span><span class="n8c">' + sub[0] + (sub[1] ? "<small>" + sub[1] + "</small>" : "") + "</span></div>";
      if (!r) rt += '<div class="n8em">' + ai("trophy") + "<span>" + TXT8.load + "</span></div>";
      else if (r.error) rt += '<div class="n8em">' + ai("trophy") + "<span>" + TXT8.err + "</span></div>";
      else if (!r.data.length) rt += '<div class="n8em">' + ai("trophy") + "<span>" + T.empty + "</span></div>";
      else {
        const me = r.data.find((q) => q.is_me), t10 = r.data.find((q) => q.pos === 10);
        // jako v maketě: když je hráč daleko, první tři, mezera a okolí hráče (2 nad, 2 pod); jinak prvních 10
        let L = r.data;
        if (me && L.indexOf(me) > 7) { const mi = L.indexOf(me); L = L.slice(0, 3).concat(L.slice(Math.max(3, mi - 2), mi + 3)); }
        else L = L.slice(0, 10);
        rt += '<div class="n8rows">' + rowsH(L, scope, {}) + "</div>";
        if (scope !== "all" && me && me.pos > 10 && t10) rt += '<div class="n8need">' + tt(T.need, { n: "<b>" + akN(t10.score - me.score + 1) + "</b>" }) + "</div>";
      }
      P.innerHTML = shell(leftCol(), rt);
    }
    // --- minulý týden: konečné pořadí a moje odměna
    function showPrev() {
      if (!W) return;
      prev = true;
      const P = W.querySelector(".n8pn");
      N8.rpc("nr_minuly_tyden")
        .then((d) => {
          if (!W) return;
          const M = MER[(d && d.meritko) || "posun"] || MER.posun;
          let lf = "", rt = "";
          if (!d) rt = '<div class="n8em">' + ai("trophy") + "<span>" + T.prevNone + "</span></div>";
          else {
            const o = d.odmena, ja = d.ja;
            lf = '<div class="n8tile n8cd"><div class="n8lbl">' + ai("trophy") + T.prevT + '</div><div class="n8v n8sm">' + fmtD(d.obdobi) + "–" + fmtD(d.do) + "</div></div>" +
              '<div class="n8tile n8pz"><div class="n8lbl">' + ai("gift") + T.got + "</div>" +
              (ja ? '<div class="n8big">' + ja.misto + ". <i>" + tt(T.of, { n: d.hracu }) + "</i></div>" : "") +
              (o ? '<div class="n8pr"><span class="n8g">' + ai("gift") + akN(o.darky) + '</span><span class="n8st">' + (o.vyzvednuto ? T.taken : T.wait) + "</span></div><div class=\"n8nt\">" + esc(o.popis || "") + "</div>" : '<div class="n8nt">–</div>') +
              '<button class="n8prev n8cur">' + ai("back") + T.back + "</button></div>";
            rt = '<div class="n8sub"><span>' + T.player + '</span><span class="n8c">' + M[0] + "<small>" + M[1] + "</small></span></div>" +
              '<div class="n8rows">' + rowsH((d.radky || []).map((q) => ({ pos: q.misto, display_name: q.jmeno, score: q.hodnota, lvl: q.lvl, look: q.look, is_me: q.ja })), "week", { noPrize: false }) + "</div>";
          }
          P.innerHTML = shell(lf, rt);
          const pb = P.querySelector(".n8tab.on");
          if (pb) pb.classList.remove("on");
        })
        .catch(() => {});
    }
    const fmtD = (s) => {
      const p = String(s || "").split("-");
      return p.length === 3 ? +p[2] + ". " + +p[1] + "." : "";
    };
    // --- výsledky týdne (okno po uzávěrce)
    function results(o, onTake) {
      const host = ov.querySelector(".ak-st");
      if (!host) return;
      const old = host.querySelector(".n8ov");
      if (old) old.remove();
      const K = N8.st().kosm || {},
        pod = o.podium || [],
        pc = (q, b) => q ? '<div class="n8pc' + (q.ja ? " me" : "") + '">' + head(q.look, b === 1 ? 104 : 88, ["venec_zlaty", "venec_stribrny", "venec_bronzovy"][b - 1], "n8bg") + '<div class="n8pn2">' + esc(q.jmeno) + (b === 1 ? ai("crown") : "") + '</div><div class="n8bl n8b' + b + '">' + b + "</div></div>" : '<div class="n8pc"></div>',
        m = o.misto,
        top = m && m <= 3,
        P = (N8.st().info || {}).odmeny_tyden || [20000, 12000, 8000, 3000],
        uc = (N8.st().info || {}).odm_ucast || 1000;
      const byM = (k) => pod.find((q) => q.misto === k);
      let its = '<div class="n8it">' + ai("gift") + "<b>" + akN(o.darky) + "</b><span>" + esc(o.popis || T.gifts) + "</span></div>";
      if (top) its += '<div class="n8it"><i class="n8sq n8big2 n8f-' + ["venec_zlaty", "venec_stribrny", "venec_bronzovy"][m - 1] + '"></i><span>' + T.frameW + "</span></div>" + '<div class="n8it">' + ai("trophy") + "<b>" + (K.top3_tyden || 1) + "×</b><span>" + T.podium + "</span></div>";
      else if (!m || m > 10) its += '<div class="n8it off">' + ai("gift") + "<b>" + akN(P[3] || 600) + "</b><span>" + T.t10 + "</span></div>";
      host.insertAdjacentHTML(
        "beforeend",
        '<div class="n8ov"><div class="n8pn n8rp"><button class="n8x">' + ai("x") + '</button><div class="n8hh">' + ai("trophy") + "<span>" + (o.druh === "w" ? T.res : TXT8.day) + '</span><em class="n8dt">' + fmtD(o.obdobi) + (o.druh === "w" ? "–" + fmtD(addD(o.obdobi, 6)) : "") + "</em></div>" +
          '<div class="n8pod">' + pc(byM(2), 2) + pc(byM(1), 1) + pc(byM(3), 3) + "</div>" +
          '<div class="n8me"><div class="n8pl' + (top ? " n8m" + m : "") + '">' + (m ? m + "." : "–") + '</div><div class="n8tx"><span class="n8lbl">' + T.place + '</span><span class="n8v2">' + tt(T.of, { n: o.hracu || "–" }) + "</span>" +
          (o.posun ? '<span class="n8s">' + mer()[0] + " <b>" + (isForma() ? akN(o.posun) + " %" : isRm() ? akN(o.posun) : "+" + akN(o.posun)) + "</b></span>" : "") + (o.chybi ? '<span class="n8s">' + tt(T.miss, { n: "<b>" + akN(o.chybi) + "</b>" }) + "</span>" : "") + '</div><div class="n8its">' + its + "</div></div>" +
          '<button class="n8btn n8take">' + ai("gift") + T.take + "</button></div></div>",
      );
      const w = host.lastElementChild;
      w.addEventListener("pointerdown", (e) => e.stopPropagation());
      w.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === w || e.target.closest(".n8x")) return w.remove();
        if (e.target.closest(".n8take")) onTake(w);
      });
    }
    const addD = (s, n) => {
      const d = new Date(s + "T12:00:00");
      d.setDate(d.getDate() + n);
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    };
    // --- karta jiného hráče
    // tělo karty (hlavička, dlaždice, Rudý měsíc, nejcennější); stejné pro cizí i vlastní kartu (K27)
    function cardHtml(c) {
      const U = c.uspechy || {},
        NV = 3, // kolik nejcennějších cedulek je vidět hned
        nej = Object.entries(c.nej || {}).filter(([k, m]) => SN[k] && m >= 1 && m <= 3).sort((a, b) => a[1] - b[1] || (a[0] === "best" ? -1 : 0)),
        chips = nej.map(([k, m], i) => '<span class="n8tp' + (i >= NV ? " n8hid" : "") + '">' + md(m) + SN[k] + "</span>").join("") + (nej.length > NV ? '<button class="n8more">' + tt(T.more, { n: nej.length - NV }) + "</button>" : "");
      let lp = c.lp != null ? c.lp : null; // postup k další úrovni (0–100) posílá hráč ve vzhledu; starší profily ho nemají
      if (lp == null) try { lp = JSON.parse(c.look || "{}").lp; } catch (e) {}
      lp = typeof lp === "number" && lp >= 0 ? Math.min(100, lp) : null;
      const tile = (ic, v, l, cls) => '<div class="n8ct' + (cls ? " " + cls : "") + '">' + ic + "<div><b>" + v + "</b><span>" + l + "</span></div></div>",
        RM = c.rm && c.rm.misto ? c.rm : null,
        PZ = postupSc(c.rekord); // K41: místo čísla rekordu rok, pasáž a procento
      return { nn: nej.length, html:
          '<div class="n8ch">' + head(c.look, 132, c.ramecek, "n8cav") + '<div class="n8chn"><div class="n8ch1"><div class="n8cn">' + esc(c.jmeno) + "</div>" + (c.serie > 0 ? '<span class="n8cfl">' + ai("flame") + "<b>" + c.serie + "</b></span>" : "") + (c.titul && TI[c.titul] ? '<span class="n8ttl n8ttlb">' + TI[c.titul] + "</span>" : "") + "</div>" +
          '<div class="n8clv">' + k7Lb(c.lvl || 1) + "<div><span>" + tt(T.lvl, { n: c.lvl || 1 }) + "</span>" + (lp != null ? '<div class="n8lbar"><i style="width:' + lp + '%"></i></div>' : "") + '</div><span class="n8cmd">' + IMED + (c.med || 0) + " / " + MEDN + "</span></div></div></div>" +
          '<div class="n8cg n8cg1">' + (PZ
            ? '<div class="n8ct n8far ' + pzB(PZ.N) + '"><svg viewBox="0 0 64 60">' + lpSvg(PZ.i) + "</svg><div>" + pzH(PZ, "pzK") + '<div class="n8fb"><span>' + T.farL + '</span><p><i style="width:' + PZ.pc + '%"></i></p></div></div></div>'
            : tile(ai("pin"), esc(c.nejdal || "–"), T.farL)) + "</div>" +
          '<div class="n8cg n8cg2">' + tile(c.misto ? '<span class="n8md ' + (c.misto <= 3 ? "n8md" + c.misto : "n8mx") + '">' + c.misto + "</span>" : ai("trophy"), c.misto ? c.misto + "." : "–", T.inAll) +
          tile(ai("crown"), (U.vyhry_tyden || 0) + "×", T.wW) + tile('<span class="n8cwd">' + ai("crown") + "</span>", (U.vyhry_den || 0) + "×", T.wD) + tile(IPOD, (U.top3_tyden || 0) + "×", T.w3s) + "</div>" +
          '<div class="n8cb"><div class="n8crm' + (RM ? "" : " off") + '"><i></i><div><span>' + T.rmW + "</span><b>" + (RM ? RM.misto + ". " + T.rmP : T.rmNo) + "</b>" + (RM ? "<em>" + akN(RM.skore || 0) + "</em>" : "") + "</div></div>" +
          '<div class="n8cnej"><div class="n8lbl">' + T.top + '</div><div class="n8tops">' + (nej.length ? chips : '<span class="n8cno">' + T.topNo + "</span>") + "</div></div></div>" };
    }
    // jméno se zmenší místo tří teček; „+N dalších“ rozbalí cedulky (w = okno, p = panel)
    function cardWire(w, p, nn) {
      const NV = 3,
        nm = w.querySelector(".n8cn");
      if (nm) for (let f = 58; f > 30 && nm.scrollWidth > nm.clientWidth; f -= 2) nm.style.fontSize = f + "px";
      w.addEventListener("click", (e) => {
        const mb = e.target.closest(".n8more");
        if (!mb) return;
        e.stopPropagation();
        const op = p.classList.toggle("n8open");
        mb.textContent = op ? T.less : tt(T.more, { n: nn - NV });
      });
    }
    function card(c) {
      const host = ov.querySelector(".ak-st");
      if (!host || !c) return;
      const B = cardHtml(c);
      host.insertAdjacentHTML("beforeend", '<div class="n8ov"><div class="n8pn n8cp"><button class="n8x">' + ai("x") + "</button>" + B.html + "</div></div>");
      const w = host.lastElementChild;
      cardWire(w, w.querySelector(".n8cp"), B.nn);
      w.addEventListener("pointerdown", (e) => e.stopPropagation());
      w.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === w || e.target.closest(".n8x")) return w.remove();
      });
    }
    const IMED = '<svg class="ak-ic" viewBox="0 0 24 24"><path d="M7 2h10l-3 8h-4z" fill="#F0303A"/><circle cx="12" cy="15" r="6.5" fill="#FFD21F"/><path d="M12 8.5a6.5 6.5 0 010 13z" fill="#F2B400"/></svg>',
      IPOD = '<svg class="ak-ic" viewBox="0 0 24 24"><rect x="2" y="13" width="6.5" height="8" rx="1.5" fill="#A9BEF0"/><rect x="8.8" y="8" width="6.5" height="13" rx="1.5" fill="#FFD21F"/><rect x="15.6" y="15" width="6.5" height="6" rx="1.5" fill="#FFAE2B"/></svg>';
    // --- výběr rámečku a titulu (vlastní karta; jen odemčené)
    function pick(kind, cur, onSave) {
      const K = N8.st().kosm || {},
        list = kind === "frame" ? K.ramecky || [] : K.tituly || [],
        names = kind === "frame" ? FR : TI;
      const host = ov.querySelector(".ak-st");
      if (!host) return;
      host.insertAdjacentHTML(
        "beforeend",
        '<div class="n8ov n8ov2"><div class="n8pn n8kp"><button class="n8x">' + ai("x") + '</button><div class="n8hh"><span>' + (kind === "frame" ? T.frame : T.title) + '</span></div><div class="n8kl">' +
          '<button class="n8ko' + (!cur ? " on" : "") + '" data-v="">' + T.none + "</button>" +
          list.filter((v) => names[v]).map((v) => '<button class="n8ko' + (v === cur ? " on" : "") + '" data-v="' + v + '">' + (kind === "frame" ? '<i class="n8sq n8f-' + v + '"></i>' : "") + names[v] + "</button>").join("") +
          "</div>" + (kind === "frame" ? '<div class="n8kn">' + T.frPol + "</div>" : "") + "</div></div>",
      );
      const w = host.lastElementChild;
      w.addEventListener("pointerdown", (e) => e.stopPropagation());
      w.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === w || e.target.closest(".n8x")) return w.remove();
        const b = e.target.closest(".n8ko");
        if (b) {
          onSave(b.dataset.v);
          w.remove();
        }
      });
    }
    // --- K58: vánoční dárek. onOpen(hotovo(ano/ne)) vyzvedne dárek na serveru, onWear() nasadí rámeček a titul
    function vanoce(o, onOpen, onWear, onX, V) {
      const host = ov.querySelector(".ak-st");
      if (!host) return null;
      V = V || VAN26;
      host.insertAdjacentHTML(
        "beforeend",
        '<div class="n8ov n8van' + (isLowFx() ? " lf" : "") + '"><div class="n8pn n8vp"><button class="n8x">' + ai("x") + "</button>" + VANSVG +
          '<div class="n8vt"><h3>' + V.h1 + '</h3><div class="n8vq">' + V.p1 + '</div><button class="n8btn n8vb">' + ai("gift") + "<span>" + V.open + '</span></button><em class="n8ve"></em></div></div></div>',
      );
      const w = host.lastElementChild;
      let step = 1;
      w.addEventListener("pointerdown", (e) => e.stopPropagation());
      w.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === w || e.target.closest(".n8x")) {
          onX();
          return w.remove();
        }
        const b = e.target.closest(".n8vb");
        if (!b || b.disabled) return;
        if (step === 2) {
          onWear();
          return w.remove();
        }
        b.disabled = true;
        w.querySelector(".n8ve").textContent = "";
        onOpen((good) => {
          if (!w.isConnected) return;
          if (!good) {
            b.disabled = false;
            w.querySelector(".n8ve").textContent = V.err;
            return;
          }
          step = 2;
          w.classList.add("op");
          w.querySelector(".n8vt").innerHTML =
            "<h3>" + V.h2 + '</h3><div class="n8vi">' + (V.frame ? "<div>" + head(null, 92, V.frame) + "<b>" + V.frameN + "</b><span>" + V.fr + "</span></div>" : "") + (V.title ? '<div><span class="n8ttl n8ttlb">' + V.titleN + "</span><span>" + V.ti + "</span></div>" : "") + (o.darky > 0 || V.frame ? "<div>" + ai("gift") + "<b>+" + akN(o.darky || 0) + "</b><span>" + V.gi + "</span></div>" : "") +
            "</div><div class=\"n8vq\">" + V.p2 + '</div><button class="n8btn n8vb">' + V.wear + "</button>";
        });
      });
      return w;
    }
    return { head, openBoard, close, results, vanoce, card, cardHtml, cardWire, pick, FR, TI, isOpen: () => !!(W && W.isConnected) };
  })();
  document.head.insertAdjacentHTML(
    "beforeend",
    "<style>" +
      "#ov .ak-st .n8ov{position:absolute;inset:0;z-index:31;display:flex;align-items:center;justify-content:center;background:rgba(5,13,46,.84);touch-action:none}" +
      ".n8ov.n8ov2{z-index:32}" +
      ".n8pn{position:relative;box-sizing:border-box;background:var(--ak-panel);border-radius:34px;box-shadow:0 14px 0 var(--ak-deep);color:#fff;display:flex;flex-direction:column}" +
      ".n8x{all:unset;cursor:pointer;position:absolute;right:26px;top:24px;width:60px;height:60px;border-radius:var(--ak-r-m);background:#fff;color:var(--ak-deep);box-shadow:0 6px 0 var(--ak-ice);display:flex;align-items:center;justify-content:center;font-size:30px;z-index:2}" +
      ".n8hh{display:flex;align-items:center;gap:16px;height:64px;flex:none;padding-right:84px}.n8hh>.ak-ic{font-size:54px;margin-top:-6px}.n8hh>span{font-size:42px;letter-spacing:.1em;text-transform:uppercase;padding-top:8px}" +
      ".n8dt{font-style:normal;margin-left:auto;font-size:26px;color:var(--ak-ice);padding-top:8px}" +
      ".n8tabs{display:flex;gap:6px;background:var(--ak-deep);border-radius:var(--ak-r-m);padding:6px;margin-left:auto}" +
      ".n8tab{all:unset;cursor:pointer;height:48px;padding:7px 24px 0;box-sizing:border-box;display:flex;align-items:center;border-radius:13px;font-size:23px;letter-spacing:.08em;text-transform:uppercase;color:var(--ak-ice)}" +
      ".n8tab.on{background:var(--ak-yellow);color:var(--ak-deep);box-shadow:0 4px 0 var(--ak-yellow-d)}" +
      ".n8bp{width:1192px;height:648px;padding:24px 30px 26px;gap:14px}" +
      ".n8bd{flex:1;display:flex;gap:22px;min-height:0}.n8lf{width:300px;flex:none;display:flex;flex-direction:column;gap:12px}.n8lf:empty{display:none}" +
      ".n8tile{background:var(--ak-bg);border-radius:var(--ak-r-l);box-shadow:0 6px 0 #081236;padding:14px 18px;box-sizing:border-box}" +
      ".n8lbl{font-size:20px;letter-spacing:.12em;text-transform:uppercase;color:var(--ak-ice);display:flex;align-items:center;gap:8px}.n8lbl .ak-ic{font-size:26px;margin-top:-5px}" +
      ".n8cd .n8v{display:flex;align-items:baseline;gap:4px;font-size:50px;color:var(--ak-yellow);line-height:1;padding-top:8px}.n8cd .n8v i{font-style:normal;font-size:24px;color:var(--ak-ice);margin-right:12px}.n8cd .n8v.n8sm{font-size:34px}" +
      ".n8bar{height:12px;border-radius:6px;background:var(--ak-deep);margin-top:10px;overflow:hidden}.n8bar i{display:block;height:100%;background:var(--ak-yellow);border-radius:6px}" +
      ".n8pz{flex:1;display:flex;flex-direction:column;gap:7px;min-height:0}" +
      ".n8pr{display:flex;align-items:center;gap:10px;height:40px;padding:0 10px 0 6px;border-radius:14px;background:var(--ak-panel);flex:none}" +
      ".n8k{width:64px;display:flex;justify-content:center;font-size:18px;color:var(--ak-ice);white-space:nowrap;padding-top:3px}.n8k .n8md{width:34px;height:34px;font-size:18px}" +
      ".n8g{display:flex;align-items:center;gap:7px;font-size:25px;padding-top:4px;white-space:nowrap}.n8g .ak-ic{font-size:26px;margin-top:-6px}" +
      ".n8ex{margin-left:auto;display:flex;gap:5px}.n8ex>span{width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:var(--ak-bg)}.n8ex .ak-ic{font-size:22px}" +
      ".n8sq{display:inline-block;width:20px;height:20px;border-radius:6px;background:var(--ak-bg)}.n8sq.n8big2{width:44px;height:44px;border-radius:12px}" +
      ".n8nt{margin-top:auto;font-size:19px;line-height:1.15;color:var(--ak-ice)}" +
      ".n8st{margin-left:auto;font-size:18px;color:var(--ak-ice)}.n8big{font-size:44px;color:var(--ak-yellow)}.n8big i{font-style:normal;font-size:22px;color:var(--ak-ice)}" +
      ".n8prev{all:unset;cursor:pointer;flex:none;display:flex;align-items:center;justify-content:center;gap:8px;height:48px;border-radius:14px;background:#fff;color:var(--ak-deep);box-shadow:0 5px 0 var(--ak-ice);font-size:21px;letter-spacing:.06em;text-transform:uppercase;padding-top:4px;margin-top:4px}.n8prev .ak-ic{font-size:22px;margin-top:-4px}" +
      ".n8rt{flex:1;display:flex;flex-direction:column;gap:7px;min-width:0;min-height:0}" +
      ".n8sub{display:flex;align-items:flex-end;justify-content:space-between;color:var(--ak-ice);padding:0 22px 0 70px;height:40px;flex:none;font-size:19px;letter-spacing:.12em;text-transform:uppercase}" +
      ".n8c{text-align:right;line-height:1.05}.n8c small{display:block;font-size:16px;letter-spacing:.02em;text-transform:none;color:var(--ak-dim)}" +
      ".n8rows{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding-bottom:6px}" +
      ".n8r{flex:none;display:flex;align-items:center;gap:14px;height:46px;padding:0 20px 0 8px;border-radius:var(--ak-r-m);background:var(--ak-bg);cursor:pointer}" +
      ".n8r.p{background:var(--ak-hill2);box-shadow:0 4px 0 #0C1B4D}" +
      ".n8rk{width:44px;text-align:center;font-size:25px;color:var(--ak-ice);padding-top:4px;flex:none}" +
      ".n8md{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;font-size:22px;padding-top:4px;box-sizing:border-box;color:var(--ak-deep);flex:none}" +
      ".n8md1{background:#FFD21F;box-shadow:0 4px 0 #C28400}.n8md2{background:#fff;box-shadow:0 4px 0 #A9BEF0}.n8md3{background:#FFAE2B;box-shadow:0 4px 0 #C28400}.n8md.n8mx{background:var(--ak-panel);color:#fff;box-shadow:0 4px 0 #081236}" +
      ".n8hd{position:relative;flex:none;border-radius:14px;background:var(--ak-panel);display:inline-flex;align-items:center;justify-content:center;overflow:hidden}.n8hd img{width:100%;height:100%}" +
      ".n8hd.n8bg{background:var(--ak-bg);border-radius:20px}" +
      ".n8f-venec_zlaty{box-shadow:0 0 0 4px #FFD21F,0 0 0 7px #C28400}.n8f-venec_stribrny{box-shadow:0 0 0 4px #fff,0 0 0 7px #A9BEF0}.n8f-venec_bronzovy{box-shadow:0 0 0 4px #FFAE2B,0 0 0 7px #C28400}" +
      ".n8f-pruekopnik{box-shadow:0 0 0 4px #1FBF74,0 0 0 7px #12834E}.n8f-jiskra{box-shadow:0 0 0 4px #FFAE2B,0 0 0 7px #F0303A}.n8f-plamen{box-shadow:0 0 0 4px #F0303A,0 0 0 7px #FFD21F}.n8f-ohen{box-shadow:0 0 0 4px #F0303A,0 0 0 7px #A3121E,0 0 0 10px #FFD21F}" +
      ".n8f-polarka{box-shadow:0 0 0 4px #D4F5FF,0 0 0 7px #2B86CC}.n8f-doma{box-shadow:0 0 0 4px #F0303A,0 0 0 7px #fff}.n8f-hvezdar{box-shadow:0 0 0 4px #3D8BFF,0 0 0 7px #FFD21F}" +
      ".n8r.me{background:var(--ak-yellow);color:var(--ak-deep);box-shadow:0 5px 0 var(--ak-yellow-d)}.n8r.me .n8rk,.n8r.me .n8sc{color:var(--ak-deep)}.n8r.me .n8nm,.n8r.me .n8nm>:first-child{color:var(--ak-deep)!important}.n8r.me .n8hd{background:var(--ak-yellow-m)}" +
      ".n8r.me .k7lb{background:var(--ak-deep);border-radius:50%}.n8r.me .k7lb .ak-ic{inset:5px;width:auto;height:auto}" +
      ".n8nm{flex:1;min-width:0;display:flex;align-items:center;gap:10px;font-size:28px;padding-top:5px;white-space:nowrap}.n8nm b{overflow:hidden;text-overflow:ellipsis}.n8nm .ak-ic{font-size:28px;margin-top:-8px}" +
      ".n8ttl{display:inline-flex;align-items:center;height:30px;padding:5px 12px 0;box-sizing:border-box;border-radius:10px;background:var(--ak-deep);color:var(--ak-yellow);font-size:16px;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}" +
      ".n8chip{display:flex;align-items:center;gap:6px;height:36px;padding:4px 12px 0;box-sizing:border-box;border-radius:11px;background:#fff;color:var(--ak-deep);font-size:21px;box-shadow:0 3px 0 var(--ak-ice);flex:none}.n8chip .ak-ic{font-size:22px;margin-top:-5px}" +
      ".n8r .k7lb{width:46px;height:46px}.n8nl{width:46px;flex:none}" +
      ".n8sc{width:150px;flex:none;text-align:right;font-size:30px;padding-top:5px;color:var(--ak-yellow)}" +
      ".n8gap{flex:none;display:flex;justify-content:center;gap:10px;height:10px;align-items:center}.n8gap i{width:10px;height:10px;border-radius:50%;background:var(--ak-track)}" +
      ".n8need{flex:none;font-size:19px;color:var(--ak-ice);text-align:right;padding-right:22px}.n8need b{color:var(--ak-yellow)}" +
      ".n8em{margin:auto;display:flex;flex-direction:column;align-items:center;gap:16px;color:var(--ak-ice);font-size:28px;text-align:center}.n8em .ak-ic{font-size:90px;opacity:.35}" +
      ".n8note{display:flex;gap:12px;align-items:flex-start;font-size:21px;line-height:1.2;color:var(--ak-ice)}.n8note .ak-ic{font-size:40px}" +
      /* výsledky týdne */
      ".n8rp{width:1040px;height:600px;padding:24px 40px 0;align-items:center}.n8rp .n8hh{align-self:stretch}" +
      ".n8pod{display:flex;align-items:flex-end;gap:16px;margin-top:34px}" +
      ".n8pc{display:flex;flex-direction:column;align-items:center;width:196px}.n8pn2{font-size:28px;margin:14px 0 6px;display:flex;align-items:center;gap:8px;padding-top:4px}.n8pn2 .ak-ic{font-size:28px;margin-top:-8px}" +
      ".n8pc.me .n8pn2{color:var(--ak-yellow)}" +
      ".n8bl{width:100%;border-radius:18px 18px 0 0;display:flex;justify-content:center;padding-top:12px;font-size:40px;color:var(--ak-deep);line-height:1;box-sizing:border-box}" +
      ".n8b1{height:88px;background:var(--ak-yellow);box-shadow:inset 0 -10px 0 var(--ak-yellow-d)}.n8b2{height:70px;background:#fff;box-shadow:inset 0 -10px 0 var(--ak-ice)}.n8b3{height:58px;background:var(--ak-bronze,#FFAE2B);box-shadow:inset 0 -10px 0 var(--ak-yellow-d)}" +
      ".n8me{width:100%;box-sizing:border-box;margin-top:16px;background:var(--ak-bg);border-radius:var(--ak-r-l);box-shadow:0 6px 0 #081236;padding:16px 22px;display:flex;align-items:center;gap:20px}" +
      ".n8pl{width:96px;height:96px;border-radius:24px;display:flex;align-items:center;justify-content:center;font-size:46px;padding-top:6px;box-sizing:border-box;flex:none;background:var(--ak-panel);box-shadow:0 6px 0 #081236}" +
      ".n8pl.n8m1{background:#FFD21F;color:var(--ak-deep);box-shadow:0 6px 0 #C28400}.n8pl.n8m2{background:#fff;color:var(--ak-deep);box-shadow:0 6px 0 #A9BEF0}.n8pl.n8m3{background:#FFAE2B;color:var(--ak-deep);box-shadow:0 6px 0 #C28400}" +
      ".n8tx{display:flex;flex-direction:column;gap:2px;min-width:0}.n8v2{font-size:40px}.n8s{font-size:22px;color:var(--ak-ice);white-space:nowrap}.n8s b{color:var(--ak-yellow)}" +
      ".n8its{margin-left:auto;display:flex;gap:12px}.n8it{width:140px;height:124px;border-radius:var(--ak-r-m);background:var(--ak-panel);box-shadow:0 5px 0 #081236;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center}" +
      ".n8it .ak-ic{font-size:50px}.n8it b{font-size:30px;line-height:1;padding-top:4px}.n8it span{font-size:17px;color:var(--ak-ice);line-height:1.05;padding:0 6px}.n8it.off{opacity:.4}" +
      ".n8btn{all:unset;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:14px;height:88px;padding:8px 52px 0;box-sizing:border-box;border-radius:26px;background:var(--ak-yellow);color:var(--ak-deep);box-shadow:0 10px 0 var(--ak-yellow-d);font-size:46px;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}.n8btn .ak-ic{font-size:40px;margin-top:-8px}.n8rp .n8take{position:absolute;left:50%;bottom:-44px;transform:translateX(-50%)}" +
      /* karta hráče */
      ".n8say{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);z-index:60;background:#fff;color:var(--ak-deep);font-size:24px;padding:14px 26px 10px;border-radius:26px;box-shadow:0 5px 0 var(--ak-ice);white-space:nowrap;pointer-events:none}" +
      ".n8cp{width:1140px;padding:30px 34px 36px;gap:16px}" +
      ".n8ch{display:flex;align-items:center;gap:30px;padding:8px 90px 6px 10px}.n8cav{border-radius:30px!important;background:none!important}.n8cav img{width:108%!important;height:108%!important;flex:none;margin:0!important}.n8cav:not([class*=n8f-]){box-shadow:0 0 0 6px var(--ak-track)}" +
      ".n8chn{display:flex;flex-direction:column;gap:14px;min-width:0;flex:1}.n8ch1{display:flex;align-items:center;gap:18px;min-width:0}" +
      ".n8cn{font-size:58px;line-height:1.25;padding:2px 0 4px;margin:-6px 0 -8px;white-space:nowrap;overflow:hidden;min-width:0}" +
      ".n8ttlb{flex:none;height:40px;font-size:22px;padding:6px 16px 0;background:var(--ak-yellow);color:var(--ak-deep);box-shadow:0 4px 0 var(--ak-yellow-d)}" +
      ".n8clv{display:flex;align-items:center;gap:12px}.n8clv>div{max-width:354px}.n8cmd{display:flex;align-items:center;gap:6px;margin-left:14px;font-size:24px;white-space:nowrap;padding-top:4px}.n8cmd .ak-ic{font-size:34px;margin-top:-4px}.n8cfl{position:relative;flex:none;display:flex;align-items:flex-end;justify-content:center;width:64px;height:70px;margin:-8px -4px 0}.n8cfl .ak-ic{position:absolute;left:-10px;top:-8px;font-size:84px;width:84px;height:84px}.n8cfl b{position:relative;font-size:27px;line-height:1;padding-bottom:6px;color:#fff;text-shadow:0 2px 0 #A3121E,0 0 6px #A3121E}.n8clv .k7lb{width:54px;height:54px;flex:none}.n8clv .k7lb b{font-size:22px}.n8clv>div{flex:1;display:flex;flex-direction:column;gap:6px}" +
      ".n8clv span{font-size:20px;letter-spacing:.06em;text-transform:uppercase;color:var(--ak-ice)}.n8lbar{height:14px;border-radius:7px;background:var(--ak-deep);overflow:hidden}.n8lbar i{display:block;height:100%;border-radius:7px;background:var(--ak-yellow)}" +
      // K41: řádek Celkem a dlaždice Nejdál
      ".n8sc.n8dal{width:540px;padding-top:0}.n8dal .pz{gap:14px;font-size:26px}.n8dal .pz svg{width:38px;height:36px}.n8dal .pzr{width:160px}.n8dal .pzp{font-size:29px;color:#fff}.n8r.me .n8dal .pzp{color:var(--ak-deep)}" +
      ".n8r.n8rz{box-shadow:inset 0 0 0 2px var(--rc)}.n8r.n8rz.me{box-shadow:inset 0 0 0 3px var(--rc),inset 0 0 0 5px #0B1B55,0 5px 0 var(--ak-yellow-d)}" +
      ".n8kn{font-size:20px;line-height:1.25;color:var(--ak-ice);margin-top:14px}" +
      ".n8ct.n8far{gap:22px;padding:4px 26px 0 24px}.n8far>svg{width:72px;height:68px;border-radius:15px;box-shadow:0 0 0 4px var(--rc);margin-top:-5px}.n8far>div{flex:1;gap:8px}.n8far .pzK{gap:16px;font-size:30px;line-height:1}.n8far .pzK svg{display:none}.n8far .pzr{min-width:88px;margin-top:0}.n8far .pzn{color:#fff;font-size:30px}.n8far .pzp{color:#fff;font-size:34px}" +
      ".n8ct .n8fb{flex-direction:row;align-items:center;gap:16px}.n8fb p{flex:1;margin:0;height:14px;border-radius:7px;background:#081236;overflow:hidden}.n8fb i{display:block;height:100%;border-radius:7px;background:var(--rc)}.n8fb span{width:88px;padding-top:3px}" +
      ".n8cg{display:grid;gap:14px}.n8cg1{grid-template-columns:1fr}.n8cg2{grid-template-columns:repeat(4,1fr)}" +
      ".n8ct{background:var(--ak-bg);border-radius:22px;box-shadow:0 6px 0 #081236;height:108px;display:flex;align-items:center;gap:14px;padding:6px 18px 0;box-sizing:border-box;min-width:0}.n8ct>.ak-ic,.n8cwd .ak-ic{font-size:44px;flex:none}.n8cwd{display:flex;flex:none}" +
      ".n8ct .n8md{width:44px;height:44px;font-size:22px}.n8ct .n8md.n8mx{color:#fff}.n8ct div{display:flex;flex-direction:column;min-width:0}.n8ct b{font-size:30px;line-height:1.05;white-space:nowrap}.n8ct span{font-size:18px;color:var(--ak-ice);white-space:nowrap}" +
      ".n8cwd .ak-ic{filter:hue-rotate(155deg) saturate(.75) brightness(1.15)}" +
      ".n8cb{display:flex;gap:14px;align-items:stretch}.n8crm{width:300px;flex:none;min-height:112px;display:flex;align-items:center;gap:16px;border-radius:22px;background:#5B2BD0;box-shadow:0 6px 0 #34157F;padding:0 22px;box-sizing:border-box}" +
      ".n8crm i{width:46px;height:46px;border-radius:50%;background:#F0303A;box-shadow:inset -8px -6px 0 #A3121E;flex:none}.n8crm div{display:flex;flex-direction:column;gap:1px}.n8crm span{font-size:15px;letter-spacing:.1em;text-transform:uppercase;color:#D9CCFF;white-space:nowrap}" +
      ".n8crm b{font-size:30px;line-height:1}.n8crm em{font-style:normal;font-size:20px;color:#D9CCFF}.n8crm.off{background:var(--ak-bg);box-shadow:0 6px 0 #081236}.n8crm.off i{opacity:.45}.n8crm.off b{font-size:22px;color:var(--ak-ice)}" +
      ".n8cnej{flex:1;min-width:0;min-height:112px;box-sizing:border-box;background:var(--ak-bg);border-radius:22px;box-shadow:0 6px 0 #081236;padding:14px 18px 12px;display:flex;flex-direction:column;gap:8px}.n8cnej .n8lbl{font-size:17px}" +
      ".n8tops{display:flex;flex-wrap:nowrap;gap:8px;align-items:center}.n8open .n8tops{flex-wrap:wrap;max-height:200px;overflow-y:auto}.n8cno{font-size:20px;color:var(--ak-ice)}" +
      ".n8tp{display:flex;align-items:center;gap:8px;height:42px;padding:2px 12px 0 5px;box-sizing:border-box;border-radius:21px;background:var(--ak-panel);font-size:19px;white-space:nowrap;flex:none}.n8tp .n8md{width:32px;height:32px;font-size:17px;padding-top:3px;color:var(--ak-deep)}" +
      ".n8cp:not(.n8open) .n8hid{display:none}.n8more{all:unset;cursor:pointer;height:42px;padding:3px 14px 0;box-sizing:border-box;border-radius:21px;background:#fff;color:var(--ak-deep);font-size:19px;box-shadow:0 3px 0 var(--ak-ice);display:flex;align-items:center;white-space:nowrap;flex:none}" +
      ".n8open .n8cg2{display:none}" +
      /* K58: vánoční rámeček (proužky cukrové hůlky, cesmína v rohu) a okno s dárkem */
      ".n8f-vanoce26{overflow:visible!important;isolation:isolate}.n8hd.n8f-vanoce26:not(.n8cav){position:relative}.n8sq.n8f-vanoce26{position:relative}" +
      ".n8f-vanoce26::before{content:'';position:absolute;inset:-5px;z-index:-1;border-radius:16px;background:repeating-linear-gradient(45deg,#F0303A 0 6px,#fff 6px 12px)}.n8cav.n8f-vanoce26::before{inset:-9px;border-radius:38px;background:repeating-linear-gradient(45deg,#F0303A 0 12px,#fff 12px 24px)}" +
      ".n8hd.n8f-vanoce26::after{content:'';position:absolute;right:-20%;top:-22%;width:52%;height:52%;background:url(\"" + VANHOLLY + "\") center/contain no-repeat;pointer-events:none}" +
      ".n8cav.n8f-vanoce26 img{width:100%!important;height:100%!important}" +
      ".n8sq.n8f-vanoce26::before{inset:-5px;border-radius:9px;background:repeating-linear-gradient(45deg,#F0303A 0 5px,#fff 5px 10px)}.n8sq.n8f-vanoce26::after{content:'';position:absolute;inset:0;border-radius:6px;background:var(--ak-panel)}" +
      // rámeček u obrázku v horní liště (místo bílého okraje) a v malém žebříčku po letu
      ".ak-st .ak-ava.akFr{width:64px;height:64px;margin:6px;border:0;border-radius:15px;background:none}.ak-ava.akFr img{position:relative}.ak-ava.akFr.n8f-vanoce26{box-shadow:none}.ak-ava.akFr.n8f-vanoce26::before{inset:-6px;border-radius:20px}" +
      ".akHol{position:absolute;right:-15px;top:-17px;width:36px;height:36px;background:url(\"" + VANHOLLY + "\") center/contain no-repeat;pointer-events:none}.ak-ava:not(.n8f-vanoce26) .akHol{display:none}" +
      ".k11br .k11nm{display:flex;align-items:center;gap:12px;padding:0 0 0 8px;height:100%}.k11nm>span:last-child{padding-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.k11av{border-radius:8px!important}.k11av.n8f-vanoce26::before{inset:-4px;border-radius:12px}.k11a.k11z .k11br{grid-template-columns:28px minmax(0,1fr) auto;column-gap:5px;padding:0 10px 0 4px}.k11a.k11z .k7lb,.k11a.k11z .k8nl{display:none}.k11a .k11nm{font-size:19px}.k11a.k11b3 .k11nm{font-size:21px;gap:10px}.k11a.k11b3 .k11sc,.k11a.k11z .k11sc{column-gap:8px}" +
      ".n8vp{width:1010px;height:500px;flex-direction:row;align-items:stretch;overflow:hidden}.n8van .n8tree{width:380px;height:100%;flex:none}" +
      ".n8vt{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:40px 34px 34px;text-align:center}" +
      ".n8vt h3{margin:0;font-weight:inherit;font-size:50px;line-height:1.05}.n8van.op .n8vt h3{font-size:42px;align-self:flex-start}.n8vq{font-size:26px;line-height:1.25;text-wrap:balance;color:var(--ak-ice)}.n8van.op .n8vq{font-size:22px}.n8vt .n8btn{margin-bottom:10px}.n8vt .n8btn[disabled]{opacity:.6}.n8ve{font-style:normal;font-size:21px;color:#FFD21F;min-height:24px}" +
      ".n8vi{display:flex;gap:14px;align-self:stretch}.n8vi>div{flex:1 1 0;min-width:0;height:172px;background:var(--ak-bg);border-radius:22px;box-shadow:0 6px 0 #081236;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;padding:0 6px 12px;box-sizing:border-box}.n8vi>div:nth-child(2){gap:22px}" +
      ".n8np{width:820px;max-width:calc(100% - 40px);padding:24px 30px 30px;gap:18px;align-items:stretch}.n8nv{font-style:normal;font-size:24px;color:var(--ak-deep);background:var(--ak-yellow);border-radius:10px;padding:6px 12px 1px;margin-top:6px}.n8np .n8hh{justify-content:flex-start}.n8nl{display:flex;flex-direction:column;gap:8px;width:100%}.n8nl>div{box-sizing:border-box;width:100%;text-align:left;background:var(--ak-bg);border-radius:18px;box-shadow:0 5px 0 #081236;padding:11px 18px 8px;font-size:22px;line-height:1.22;color:#fff}.n8np .n8nl>div b{color:var(--ak-yellow)!important;font-weight:inherit}.n8nl>div small{font-size:18px;color:#c9d4ff}.n8np .n8btn{align-self:center;margin-top:4px;height:72px;font-size:36px;flex:none}" +
      ".n8np .n8nl>div.n8hl{background:var(--ak-yellow);color:var(--ak-deep);border-radius:16px;padding:16px 22px 12px;font-size:30px;line-height:1.25;margin-top:6px}.n8np .n8nl>div.n8hl b{color:var(--ak-deep)!important}" +
      ".n8vi>div:only-child{justify-content:center;gap:10px;padding-bottom:0}" +
      ".n8vi b{font-size:22px;line-height:1.1;padding-top:10px;white-space:nowrap}.n8vi>div>span:last-child{font-size:18px;color:var(--ak-ice);line-height:1.1}.n8vi .ak-ic{font-size:66px}.n8vi .n8ttlb{margin:0;height:auto;white-space:normal;font-size:20px;line-height:1.1;padding:9px 10px 5px;text-align:center}.n8vi .n8hd.n8f-vanoce26::before{inset:-8px;border-radius:28px;background:repeating-linear-gradient(45deg,#F0303A 0 9px,#fff 9px 18px)}" +
      ".n8tree .vg{transform-box:fill-box;transform-origin:50% 100%}.n8van:not(.op) .n8tree .vg{animation:n8vg 1.5s ease-in-out infinite}@keyframes n8vg{0%,70%,100%{transform:none}78%{transform:rotate(-4deg)}86%{transform:rotate(4deg)}94%{transform:rotate(-2deg)}}.n8van.lf:not(.op) .n8tree .vg{animation:none}.n8van.op .n8tree .vl{display:none}.n8van:not(.op) .n8tree .vs{display:none}" +
      /* výběr rámečku a titulu */
      ".n8kp{width:820px;max-height:600px;padding:24px 30px 30px;gap:16px}.n8kl{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;overflow-y:auto}" +
      ".n8ko{all:unset;cursor:pointer;display:flex;align-items:center;gap:12px;height:64px;padding:5px 16px 0;box-sizing:border-box;border-radius:var(--ak-r-m);background:var(--ak-bg);font-size:22px;color:#fff;box-shadow:0 5px 0 #081236}" +
      ".n8ko.on{background:var(--ak-yellow);color:var(--ak-deep);box-shadow:0 5px 0 var(--ak-yellow-d)}.n8ko .n8sq{width:30px;height:30px;border-radius:9px;flex:none}" +
      /* K27: vlastní karta = karta cizího hráče v okně k7Win, dole Rámeček / Titul / Statistiky */
      "#ov .ak-st .k7p.k7own{width:1140px;padding:30px 34px 32px;gap:16px;align-items:stretch}.k7own .n8ch{padding-right:90px}.k7own .k7ft{margin-top:4px}" +
      ".k7slot.n8on{border-style:solid;border-color:var(--ak-blue);color:#fff;cursor:pointer}" +
      /* statistiky: oba sloupce stejné pozadí a větší mezera */
      ".k12w2 .k12sr b+b{background:none!important;box-shadow:none!important;margin-left:18px!important;border-radius:0!important}" +
      "</style>",
  );
  // <<< K20 – vzhled
  function heroLoop(scr) {
    const ec = document.getElementById("ech"),
      ex = ec.getContext("2d");
    (function an() {
      if (screen !== scr || !ec.isConnected) return;
      if (st !== "play") flame += 0.033;
      hero(ex, performance.now());
      // po letu postava jen sedí v závěji: stačí ji nakreslit jednou
      if (scr !== "end") setTimeout(an, 40);
    })();
  }
  // profil vlevo nahoře: obrázek postavy, jméno a rekord. Úroveň hráče (pfLvl), série dní (pfStreak)
  // a denní dárek (pfDaily) zatím neexistují: v rozložení na ně čekají prázdná skrytá místa.
  function akProfile(rec, menu) {
    const PZ = menu ? postupSc(postupMy()) : null; // K41
    return (
      '<div class="ak-ava" id="akAva"><span id="pfLvl" class="ak-pf" hidden></span></div><div class="ak-pn"><div class="ak-name"><span>' +
      esc(GU.name || "") +
      '</span><span id="pfStreak" class="ak-pf" hidden></span></div>' +
      (PZ ? '<div class="ak-rec">' + pzH(PZ, "pzM") + "</div>" : rec > 0 ? '<div class="ak-rec">' + ai("trophy") + tx("rec", { n: akN(rec) }) + "</div>" : "") +
      "</div>"
    );
  }
  function akAvaFill() {
    const a = document.getElementById("akAva"),
      c = a && akAvatar(64);
    if (c) a.insertBefore(c, a.firstChild);
    akAvaFr();
    k11NameFit();
  }
  // K58: vybraný rámeček i kolem obrázku v horní liště (menu a po letu); volá se znovu, když přijde stav ze serveru
  function akAvaFr() {
    const a = document.getElementById("akAva");
    if (!a) return;
    const fr = N8.on() && (N8.st().info || {}).ramecek;
    a.className = a.className.replace(/ ?(akFr|n8f-\w+)/g, "") + (fr && N8U.FR[fr] ? " akFr n8f-" + fr : "");
    if (!a.querySelector(".akHol")) a.insertAdjacentHTML("beforeend", '<i class="akHol"></i>');
  }
  // K11: jméno v profilu má pevnou největší šířku (210 jednotek): dlouhé se nejdřív zmenší (34 → 22 px), pak ořízne
  // třemi tečkami. Ohýnek série tak stojí vždy hned za jménem a nic nevytlačí. Měří se jednou při vykreslení obrazovky.
  function k11NameFit() {
    const e = ov.querySelector(".ak-top .ak-name>span:first-child");
    if (!e) return;
    e.title = e.textContent;
    for (let f = 34; f >= 22; f -= 2) {
      e.style.fontSize = f + "px";
      if (e.scrollWidth <= e.clientWidth + 1) break;
    }
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => e.isConnected && k11NameFit());
  }
