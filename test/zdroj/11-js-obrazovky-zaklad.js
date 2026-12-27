  // =====================================================================================================
  // ---------- ARKÁDA: obrazovky hry (úvodní, po letu, pauza s nastavením, mapa). Samostatný blok.
  // Obrazovky se staví do plochy .ak-st o velikosti 1280×720 (stejně jako návrh), která se celá zmenší
  // do překryvu #ov. Všechny texty obrazovek jsou v tabulce TXTU, barvy a zaoblení v CSS proměnných --ak-*.
  const TXTU = {
    logo1: "Vánoční",
    logo2: "Rozvážka",
    play: "Hrát",
    map: "Mapa",
    shop: "Obchod",
    again: "Znovu",
    next: "Další kapitola",
    back: "Zpět do Gymnasionu",
    board: "Žebříček",
    bag: "Dárky",
    settings: "Nastavení",
    full: "Celá obrazovka",
    look: "Vzhled postavy",
    save: "Uložit",
    gadgets: "Gadgety",
    gadget: "Gadget",
    ms: "Mise",
    msCut: [" v jednom letu", " kolem překážky"],
    mile: "Skóre {n}",
    rec: "Rekord {n}",
    year: "Rok {n}",
    ribHome: "Santa je doma",
    ribYear: "Nový rok {n}",
    ribChap: "Kapitola dokončena",
    ribBest: "Nový rekord",
    ribSec: "Úsek dokončen",
    ribFar: "Nejdál",
    rGift: "Dárky",
    rRow: "Celé řady",
    rChim: "Komíny",
    rNear: "Těsně",
    rSmash: "Rozbito",
    rMs: "Mise",
    rBonus: "Bonus",
    lbNew: "Nový v žebříčku",
    lbUp: ["+{n} příčka", "+{n} příčky", "+{n} příček"],
    lbGap: "Na hráče {name} chybí {n}",
    lbTop: "Jsi na špici",
    lbOf: "z {n}",
    lbDay: "dnes {n}.",
    lbMe: "Ty",
    pause: "Pauza",
    resume: "Pokračovat",
    menu: "Menu",
    snd: "Zvuky",
    mus: "Hudba",
    gfx: "Grafika",
    gfxL: { low: "Nízká", mid: "Střední", high: "Vysoká" },
    fs: "Celá obrazovka",
    intro: "Úvodní stránka",
    out: "Odhlásit se",
    outQ: "Opravdu se odhlásit?",
    outS: "Příště se přihlásíš přezdívkou a heslem.",
    outN: "Zrušit",
    outW: "Odhlašuji…",
    outE: "Odhlásit se teď nejde. Zkontroluj připojení.",
    login: "Přihlásit se",
    close: "Zavřít",
    yNext: "Další rok",
    home: "Domů",
    // K16: roky (mapa, štítek, hlášky)
    yCk: "Uloženo",
    yGo: "Start",
    yEnd: "Cíl",
    yAll: "Celá cesta",
    // K27: rok 2 po půlkách kapitol
    // K27: názvy půlek roku 2 (1. půlka = 1. úsek + půl 2., 2. půlka = půl 2. úseku + 3.)
    yHalf: ["Lesem ke vsi", "Vsí do vánice", "Cesta do centra", "Mezi mrakodrapy", "Oblaky do bouře", "Bouří ke hvězdám", "Kry pod září", "Domů do dílny"],
    yPrev: "Předchozí rok",
    finT: "Dohnal jsi Krampuse", // K92: karta po posledním roce a štítek v mapě
    finP: "Tím to nekončí. Odemkl se tajný rok 8, kde překážek pořád přibývá. Kolik vteřin vydržíš?",
    finB: "Zkusit rok 8",
    finM: "Vyber si rok",
    yNextY: "Další rok",
    yLen: ["Celá kapitola naráz", "Dvě kapitoly naráz", "Celá cesta naráz"],
    yHint: [
      "Každou kapitolu proleť celou naráz. Záchytný bod je na začátku kapitoly.",
      "Dvě kapitoly naráz. Záchytný bod je na začátku lesa a nad mraky.",
      "Celá cesta naráz, bez záchytných bodů. Každý další rok je o kousek rychlejší.",
    ],
    hold: "drž",
    // K11: obrazovka po letu a okno žebříčku
    k11g: ["dárek", "dárky", "dárků"],
    k11lv: "Nová úroveň",
    k11ch: "Kapitola",
    k11gold: "Zlatý dárek",
    k11bdg: "Medaile",
    k14gold: "Zlatý dárek",
    k14lv: "Úroveň",
    k14home: "Domov",
    k14yr: "Rok",
    k11lb: "Celkem",
    k21kolo: "Kolo {n}",
  };
  const tx = (k, o) => String(TXTU[k]).replace(/\{(\w+)\}/g, (m, q) => (o && o[q] != null ? o[q] : ""));
  // číslo s mezerou po tisících
  const akN = (n) => String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  // ikony (viewBox 24×24)
  const AKP = {
    gift: '<path d="M12 7C10 1 3 2 6 7Z M12 7C14 1 21 2 18 7Z" fill="#FFD21F"/><rect x="3" y="11" width="18" height="11" rx="2" fill="#F0303A"/><rect x="2" y="6.5" width="20" height="5.5" rx="1.6" fill="#C81C28"/><rect x="10.2" y="6.5" width="3.6" height="15.5" fill="#FFD21F"/>',
    star: '<path d="M12 1.6l3.2 6.6 7.2 1-5.2 5 1.3 7.2L12 18l-6.5 3.4 1.3-7.2-5.2-5 7.2-1z" fill="#FFD21F"/><path d="M12 1.6l3.2 6.6 7.2 1-5.2 5 1.3 7.2L12 18z" fill="#F2B400"/>',
    giftw: '<path d="M12 7C10 1 3 2 6 7Z M12 7C14 1 21 2 18 7Z" fill="#FFD21F"/><rect x="3" y="11" width="18" height="11" rx="2" fill="#fff"/><rect x="2" y="6.5" width="20" height="5.5" rx="1.6" fill="#D5E2FF"/><rect x="10.2" y="6.5" width="3.6" height="15.5" fill="#FFD21F"/>',
    trophy:
      '<path d="M6.5 5H3v2.2a4.3 4.3 0 0 0 4.3 4.3M17.5 5H21v2.2a4.3 4.3 0 0 1-4.3 4.3" fill="none" stroke="#F2B400" stroke-width="2.2"/><path d="M6 2.5h12V9a6 6 0 0 1-12 0Z" fill="#FFD21F"/><path d="M12 2.5h6V9a6 6 0 0 1-6 6Z" fill="#F2B400"/><rect x="10.4" y="14" width="3.2" height="4.5" fill="#F2B400"/><rect x="6.5" y="18" width="11" height="3.8" rx="1.4" fill="#FFD21F"/>',
    gear:
      '<g fill="currentColor">' +
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => '<rect x="10" y="1" width="4" height="6" rx="1.2" transform="rotate(' + a + ' 12 12)"/>').join("") +
      '</g><circle cx="12" cy="12" r="5.6" fill="none" stroke="currentColor" stroke-width="4.2"/>',
    full: '<path d="M4 9.5V4h5.5M14.5 4H20v5.5M20 14.5V20h-5.5M9.5 20H4v-5.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    map: '<path d="M2 6.5 8.5 4v13.5L2 20Z M15.5 6.5 22 4v13.5L15.5 20Z" fill="currentColor"/><path d="M8.5 4l7 2.5V20l-7-2.5Z" fill="#A9BEF0"/>',
    shop: '<rect x="4" y="11" width="16" height="10.5" rx="1.5" fill="currentColor"/><rect x="10" y="14.5" width="4" height="7" rx="1" fill="#A9BEF0"/><path d="M4.5 2.5h15L22 8.5a3.3 3.3 0 0 1-6.6 0 3.4 3.4 0 0 1-6.8 0A3.3 3.3 0 0 1 2 8.5Z" fill="#F0303A"/><path d="M9.7 2.5h4.6l1.1 6a3.4 3.4 0 0 1-6.8 0Z" fill="#fff"/>',
    bag: '<path d="M7.5 2.5 Q12 5 16.5 2.5 L15 7.5 Q22 12 22 17.5 a4.5 4.5 0 0 1-4.5 4.5 H6.5 A4.5 4.5 0 0 1 2 17.5 Q2 12 9 7.5 Z" fill="#F0303A"/><path d="M12 3.7 Q14.5 3.6 16.5 2.5 L15 7.5 Q22 12 22 17.5 a4.5 4.5 0 0 1-4.5 4.5 H12 Z" fill="#C81C28"/><rect x="8" y="6.3" width="8" height="2.8" rx="1.4" fill="#FFD21F"/>',
    play: '<path d="M7 3.5v17a1.5 1.5 0 0 0 2.3 1.2l12-8.5a1.5 1.5 0 0 0 0-2.4l-12-8.5A1.5 1.5 0 0 0 7 3.5Z" fill="currentColor"/>',
    retry: '<path d="M19.5 12a7.5 7.5 0 1 1-3-6" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><path d="M12.5 1.5 19.5 6 13 10Z" fill="currentColor"/>',
    next: '<path d="M3 4.5v15a1.3 1.3 0 0 0 2 1.1L14 13.5v6a1.3 1.3 0 0 0 2 1.1l7-7.6a1.4 1.4 0 0 0 0-2L16 3.4a1.3 1.3 0 0 0-2 1.1v6L5 3.4a1.3 1.3 0 0 0-2 1.1Z" fill="currentColor"/>',
    chim: '<rect x="5" y="8" width="14" height="14" fill="#F0303A"/><rect x="12" y="8" width="7" height="14" fill="#C81C28"/><rect x="3" y="4" width="18" height="6" rx="3" fill="#fff"/><rect x="5" y="14" width="14" height="1.8" fill="#A3121E"/>',
    near: '<rect x="14" y="11" width="7" height="11" rx="1.5" fill="#A9BEF0"/><path d="M2 16 Q8 4 20 5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><path d="M22.5 5 16.5 1.5v7Z" fill="#fff"/>',
    row: '<rect x="1" y="8" width="6.4" height="9" rx="1.4" fill="#F0303A"/><rect x="8.8" y="8" width="6.4" height="9" rx="1.4" fill="#3D8BFF"/><rect x="16.6" y="8" width="6.4" height="9" rx="1.4" fill="#1FBF74"/><path d="M4.2 8v9M12 8v9M19.8 8v9" stroke="#FFD21F" stroke-width="1.8"/>',
    smash: '<path d="M12 1l2.6 6.2L21 4.5l-2.7 6.4L23 14l-6.3.6.6 6.9-5.3-4.3-5.3 4.3.6-6.9L1 14l4.7-3.1L3 4.5l6.4 2.7z" fill="#FFD21F"/><circle cx="12" cy="12.2" r="3.4" fill="#F0303A"/>',
    check: '<circle cx="12" cy="12" r="11" fill="#FFD21F"/><path d="M6.5 12.5l3.7 3.7 7.3-7.7" fill="none" stroke="#050D2E" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    up: '<path d="M12 3 22 15h-6v6H8v-6H2Z" fill="currentColor"/>',
    pin: '<path d="M12 1.5a8 8 0 0 1 8 8c0 5.5-8 13-8 13S4 15 4 9.5a8 8 0 0 1 8-8Z" fill="#FFD21F"/><circle cx="12" cy="9.5" r="3.2" fill="#050D2E"/>',
    fall: '<circle cx="12" cy="12" r="11" fill="#fff"/><circle cx="12" cy="12" r="7.5" fill="#F0303A"/><path d="M9 9l6 6M15 9l-6 6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
    // K50: šipka skrz mezeru mezi překážkami (mise „Proleť celý úsek“) a prázdné kolečko (kde hráč v mapě právě je)
    gate: '<rect x="8.5" y="0.5" width="7" height="7" rx="1.6" fill="#A9BEF0"/><rect x="8.500" y="16.500" width="7" height="7" rx="1.6" fill="#A9BEF0"/><path d="M2 12h12" stroke="#FFD21F" stroke-width="3.600" stroke-linecap="round"/><path d="M13 7.200 22.500 12 13 16.800Z" fill="#FFD21F"/>',
    ring: '<circle cx="12" cy="12" r="9.300" fill="none" stroke="currentColor" stroke-width="3.400"/>',
    swap: '<path d="M12 8V6.5a2.5 2.5 0 1 0-2.5-2.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 8 2.5 15.5a1.8 1.8 0 0 0 1.1 3.2h16.8a1.8 1.8 0 0 0 1.1-3.2Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>',
    lock: '<path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10" fill="none" stroke="currentColor" stroke-width="3"/><rect x="4.5" y="10" width="15" height="11.5" rx="3" fill="currentColor"/>',
    // K21: přeškrtnutá wifi (bez připojení)
    nowifi:
      '<path d="M2.5 9.5a13.5 13.5 0 0 1 19 0M5.8 13a9 9 0 0 1 12.4 0M9.2 16.4a4.2 4.2 0 0 1 5.6 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="20" r="1.9" fill="currentColor"/><path d="M4 3l16.5 18" stroke="#F0303A" stroke-width="3" stroke-linecap="round"/>',
    x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
    back: '<path d="M15 4.5 7.5 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>',
    plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
    pause: '<rect x="5" y="4" width="5" height="16" rx="1.8" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1.8" fill="currentColor"/>',
    home: '<path d="M12 2.5 22 11.5h-3V21h-5v-6h-4v6H5v-9.5H2Z" fill="currentColor"/>',
    save: '<path d="M4 3h13l4 4v14H4Z" fill="currentColor"/><rect x="7" y="3" width="8" height="6" fill="#A9BEF0"/><rect x="7" y="13" width="10" height="8" rx="1" fill="#A9BEF0"/>',
  };
  const ai = (k, cls) => '<svg class="ak-ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24">' + AKP[k] + "</svg>";
  // barva dlaždice kapitoly na mapě
  const AKC = ["#0E4A63", "#2B5BE0", "#6E8CDB", "#1FBF74"];
  // ---------- kulisa obrazovek: noční obloha, kopce, stromky, sníh (jedno SVG, nic se nehýbe)
  const akTree = (x, y, w, h) =>
    '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" viewBox="0 0 100 160"><rect x="44" y="132" width="12" height="28" fill="#050D2E"/>' +
    '<path d="M50 0 87 62H13Z M50 36 95 106H5Z M50 76 100 142H0Z" fill="#0E4A63"/><path d="M50 0 87 62H50Z M50 62 95 106H50Z M50 106 100 142H50Z" fill="#093449"/>' +
    '<path d="M50 0 68 30 58 24 50 34 42 24 32 30Z" fill="#fff"/><path d="M50 36 20 82 34 76 44 86 54 74 66 84 78 78Z" fill="#fff"/><path d="M50 0 68 30 58 24 50 34Z M50 36 78 78 66 84 54 74 50 79Z" fill="#D5E2FF"/></svg>';
  const akHouse = (x, y, w) =>
    '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" viewBox="0 0 120 120"><rect x="78" y="14" width="20" height="40" fill="#A3121E"/><rect x="74" y="8" width="28" height="10" rx="5" fill="#fff"/>' +
    '<rect x="14" y="56" width="92" height="64" fill="#F0303A"/><rect x="60" y="56" width="46" height="64" fill="#C81C28"/><path d="M60 14 116 62H4Z" fill="#fff"/><path d="M60 14 116 62H60Z" fill="#D5E2FF"/>' +
    '<rect x="28" y="74" width="22" height="24" rx="3" fill="#FFD21F"/><rect x="70" y="74" width="22" height="24" rx="3" fill="#FFD21F"/></svg>';
  const akStars = (a, c) =>
    '<g fill="' + c + '">' + a.map((s) => '<rect x="' + (s[0] - s[2] / 2) + '" y="' + (s[1] - s[2] / 2) + '" width="' + s[2] + '" height="' + s[2] + '" transform="rotate(45 ' + s[0] + " " + s[1] + ')"/>').join("") + "</g>";
  function akScene(kind) {
    let h = '<svg class="ak-scene" viewBox="0 0 1280 720" aria-hidden="true"><rect width="1280" height="720" fill="#0C1B4D"/>';
    const mo = '<circle cx="640" cy="300" r="160" fill="#FFF1C2"/><circle cx="555" cy="235" r="24" fill="#F5DF9E"/><circle cx="727" cy="376" r="32" fill="#F5DF9E"/><circle cx="737" cy="209" r="13" fill="#F5DF9E"/><circle cx="550" cy="385" r="12" fill="#F5DF9E"/>';
    if (kind === "menu" || kind === "rm")
      h +=
        akStars([[593, 43, 7], [550, 120, 5], [849, 99, 7], [454, 402, 5], [1255, 303, 6], [27, 323, 6], [838, 442, 5], [300, 150, 5], [1100, 110, 5]], "#fff") +
        akStars([[612, 72, 5], [302, 472, 5], [842, 238, 5], [332, 422, 4], [420, 250, 4], [860, 520, 4]], "#A9BEF0") +
        // K85: na obrazovce Rudého měsíce malý rudý měsíc se září jako kulisa za nápisem (bez postavy)
        (kind === "rm" ? '<g class="k21mo"><circle cx="640" cy="182" r="69" fill="#2A1240"/><circle cx="640" cy="182" r="62" fill="#4A1838"/><g transform="translate(640 182) scale(.35) translate(-640 -300)">' + mo.replace('fill="#FFF1C2"', 'fill="#FF7458"').replace(/#F5DF9E/g, "#E6543D") + "</g></g>" : '<g class="ak-mo">' + mo + "</g>") +
        '<path d="M0 548 Q170 470 340 520 T660 500 T980 486 T1280 520 V720 H0Z" fill="#142C74"/><path d="M0 600 Q210 540 430 586 T870 572 T1280 566 V720H0Z" fill="#1B3A96"/>' +
        akTree(168, 528, 56, 90) +
        akTree(1068, 530, 62, 100) +
        '<path d="M0 648 Q220 606 470 640 T900 634 T1280 618 V720H0Z" fill="#fff"/>' +
        akTree(10, 466, 114, 182) +
        akTree(124, 496, 96, 154) +
        akTree(1112, 520, 80, 128) +
        akTree(1184, 500, 92, 148) +
        '<path d="M0 694 Q300 664 640 690 T1280 676 V720H0Z" fill="#D5E2FF"/>';
    else
      h +=
        akStars([[23, 423, 6], [1258, 112, 5], [452, 300, 6], [842, 250, 5], [848, 500, 5]], "#fff") +
        akStars([[36, 250, 5], [452, 520, 4], [846, 120, 4], [1262, 420, 5]], "#A9BEF0") +
        '<path d="M0 560 Q170 500 340 540 T660 528 T980 548 T1280 560 V720 H0Z" fill="#142C74"/><path d="M0 610 Q210 560 430 600 T870 590 T1280 596 V720H0Z" fill="#1B3A96"/>' +
        '<path d="M0 650 Q220 612 470 642 T900 636 T1280 628 V720H0Z" fill="#fff"/>' +
        akTree(-24, 452, 120, 192) +
        akHouse(1104, 590, 72) +
        akHouse(1176, 574, 96) +
        '<path d="M0 694 Q300 668 640 690 T1280 676 V720H0Z" fill="#D5E2FF"/><path d="M860 720 Q960 694 1040 670 Q1160 636 1280 652 V720Z" fill="#fff"/>';
    return h + "</svg>";
  }
  // ---------- obrázek postavy do profilu: celá postava vměstnaná do čtverečku
  // K17: obrázek hráče do profilu a karty = hlava postavy zepředu (k17Ava)
  function akAvatar(sz) {
    const u = avaH(null, sz);
    if (!u) return null;
    const im = new Image();
    im.src = u;
    im.alt = "";
    im.style.width = im.style.height = sz + "px";
    return im;
  }
  // postup úkolů z posledního letu (jen těch, které během něj byly aktivní)
  let akMsSnap = null,
    akMsP = {};
  // ---------- nastavení (společné pro pauzu i ozubené kolo v menu)
  // K49: posuvníky hlasitosti, tři stupně grafiky, celá obrazovka; v menu navíc Úvodní stránka a Odhlásit se
  const akVolH = (k) =>
    '<div class="ak-vl"><span>' + (k === "m" ? TXTU.mus : TXTU.snd) + '</span><div class="ak-vt" data-vl="' + k + '" role="slider" tabindex="0" aria-label="' + (k === "m" ? TXTU.mus : TXTU.snd) +
    '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + SFX.vol(k) + '" style="--p:' + SFX.vol(k) + '"><b><i></i><u></u></b></div></div>';
  // hráč s účtem (ne host)
  const akAcc = () => !!(GU.web && GU.sid && !/-host$/.test(GU.sid));
  // K62: mise v pauze (za letu ukazatele nejsou): mise dne a tři mise i s tím, co přibylo v tomhle letu
  function pzMs() {
    if (!k7F || K21.fly || !mnVidi("mise")) return "";
    const D = k7DmInfo(),
      row = (dn, ic, t, p, n, lab) =>
        '<div class="pzm' + (dn ? " ok" : "") + (lab ? " d" : "") + '">' + ai(dn ? "check" : ic) + "<span>" + (lab ? "<em>" + lab + "</em>" : "") + t + "<b>" + (dn ? "" : akN(Math.floor(p)) + "/" + akN(n)) + '</b></span><p><i style="width:' + Math.round(Math.max(0, Math.min(1, dn ? 1 : p / n)) * 100) + '%"></i></p></div>',
      dv = D.done ? D.n : D.p + k7DmV(k7F);
    return (
      '<div class="pzms">' + row(D.done || dv >= D.n, D.ic, D.t.replace(" dnes", ""), dv, D.n, TXT7.dm) +
      K7M.m.map((m) => (m ? row(m.fd, K7T[m.k].ic, k7Short(m), m.k === "z" ? 0 : k7Prog(m, k7F), m.k === "z" ? 1 : m.n) : "")).join("") + "</div>"
    );
  }
  function akSetH(game) {
    const oh = '<button class="oh-in" data-oh>' + ohI("pen") + OHT.t + "</button>",
      fs = '<button class="ak-tg' + (fsNow() ? " on" : "") + '" data-tg="fs" role="switch" aria-checked="' + !!fsNow() + '"' + (fsCan() ? "" : " hidden") + "><span>" + TXTU.fs + "</span><i></i></button>",
      gf =
        '<div class="ak-gf" role="radiogroup" aria-label="' + TXTU.gfx + '"><span>' + TXTU.gfx + "</span>" +
        ["low", "mid", "high"].map((q) => '<button data-gf="' + q + '" role="radio" aria-checked="' + (gfx === q) + '"' + (gfx === q ? ' class="on"' : "") + ">" + TXTU.gfxL[q] + "</button>").join("") +
        "</div>",
      res = GU.test ? '<div id="pzK">' + perfTxt() + "</div>" : "";
    if (game) {
      // K62: nahoře dva oddělené bloky (Mise a všechna Nastavení pohromadě), dole pod palci tlačítka: pod levým sloupcem Menu a Znovu, pod pravým
      // přes celou šířku Pokračovat. Bez misí (první lety, Rudý měsíc) je blok Nastavení přes oba sloupce.
      const ms = pzMs();
      return (
        '<div class="ak-pzp game pzd"><div class="ak-pzt">' + TXTU.pause + '</div><div class="pz2b' + (ms ? "" : " bez") + '">' + (ms ? "<section><h3>" + TXT7.ms + "</h3>" + ms + "</section>" : "") +
        "<section><h3>" + TXTU.settings + '</h3><div class="ns3">' + akVolH("m") + akVolH("s") + gf + fs + oh + '</div></section><div class="pzl"><button class="ak-btn sec" id="pzM">' + ai("home") + TXTU.menu +
        '</button><button class="ak-btn sec" id="pzR">' + ai("retry") + TXTU.again + '</button></div><button class="ak-btn main" id="resB">' + ai("play") + TXTU.resume + "</button></div>" + res + "</div>"
      );
    }
    return (
      '<div class="ak-pzp set"><button class="svx" aria-label="' + TXTU.close + '">' + ai("x") + '</button><div class="ak-pzt">' + TXTU.settings +
      '</div><div class="nsg">' + akVolH("m") + akVolH("s") + gf + fs + oh + inBtnH() + novBtnH() + "<hr>" +
      // K92-ucet: host má vedle sebe Úvodní stránku, Přihlásit se a Založit účet (trvalá cesta k účtu); hráč s účtem jako dřív
      (akAcc()
        ? '<a class="ak-chip" id="pzI" href="index.html">' + TXTU.intro + '</a><button class="ak-chip red" id="pzO">' + TXTU.out + "</button>"
        : '<div class="nsu"><a class="ak-chip" id="pzI" href="index.html">' + TXTU.intro + '</a><a class="ak-chip blue" id="pzL" href="index.html?ucet=mam">' + TXTU.login + '</a><a class="ak-chip yel" id="pzU" href="' + UCN.URL + '">' + UCN.T.ano + "</a></div>") +
      "</div>" +
      (GU.test ? '<div class="nst"><button class="ak-chip ak-fso" id="pzZ">Začít od nuly</button><button class="ak-chip ak-fso" id="pzMer">' + TXT35.mer + '</button><button class="ak-chip ak-fso" id="pzSnd">' + TXT35.snd + "</button></div>" : "") +
      res + "</div>"
    );
  }
  // posuvník: tažení i klepnutí kamkoli do pruhu, klávesy šipky / Home / End. Vlastní prvek místo <input type=range>, protože ten po
  // tažení drží klávesnici (Esc a mezerník v pauze by nefungovaly).
  function akVolBind(q) {
    const k = q.dataset.vl,
      bar = q.querySelector("b");
    let on = false;
    const set = (p) => {
        SFX.setVol(k, p);
        q.style.setProperty("--p", SFX.vol(k));
        q.setAttribute("aria-valuenow", SFX.vol(k));
      },
      at = (e) => {
        const r = bar.getBoundingClientRect(),
          p = wrap.classList.contains("rot") ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width; // telefon na výšku: hra je otočená
        set(p < 0.02 ? 0 : p > 0.98 ? 100 : p * 100);
      },
      // ukázka: zvuk po puštění; hudbu v pauze pustí na chvíli SFX.setVol
      end = () => {
        if (!on) return;
        on = false;
        if (k === "s") SFX.play("del");
      };
    q.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      on = true;
      try {
        q.setPointerCapture(e.pointerId);
      } catch (x) {}
      at(e);
    });
    q.addEventListener("pointermove", (e) => on && at(e));
    q.addEventListener("pointerup", end);
    q.addEventListener("pointercancel", end);
    q.addEventListener("click", (e) => e.stopPropagation());
    q.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, Home: -100, End: 100 }[e.code];
      if (!d) return;
      e.preventDefault();
      e.stopPropagation();
      set(SFX.vol(k) + d);
      if (k === "s") SFX.play("del");
    });
  }
  // odhlášení: totéž co „Odhlásit se“ na přihlášení (index.html, sb.auth.signOut), jen se předtím dopošle postup
  function akOut() {
    const stg = ov.querySelector(".ak-st");
    if (!stg || stg.querySelector(".nso")) return;
    stg.insertAdjacentHTML(
      "beforeend",
      '<div class="ak-pz ovl nso"><div class="ak-pzp" role="alertdialog" aria-label="' + TXTU.outQ + '"><div class="ak-pzt">' + TXTU.outQ + '</div><p role="status">' + TXTU.outS +
        '</p><div class="nsg"><button class="ak-chip" data-n>' + TXTU.outN + '</button><button class="ak-chip red" data-y>' + TXTU.out + "</button></div></div></div>",
    );
    const w = stg.lastElementChild,
      y = w.querySelector("[data-y]"),
      p = w.querySelector("p");
    let busy = false;
    w.addEventListener("pointerdown", (e) => e.stopPropagation());
    w.addEventListener("click", (e) => {
      e.stopPropagation();
      if (busy) return;
      if (e.target.closest("[data-n]")) return w.remove();
      if (e.target !== y) return;
      busy = true;
      y.textContent = TXTU.outW;
      N8.bye()
        .then(() => {
          try {
            sessionStorage.removeItem(UKEY);
          } catch (x) {}
          location.replace("index.html");
        })
        .catch(() => {
          busy = false;
          y.textContent = TXTU.out;
          p.textContent = TXTU.outE;
        });
    });
  }
  function akSetBind(root) {
    const oh = root.querySelector("[data-oh]");
    if (oh) oh.addEventListener("click", (e) => { e.stopPropagation(); ohOpen(); });
    const inb = root.querySelector("[data-in]");
    if (inb) inb.addEventListener("click", (e) => (e.stopPropagation(), inGo()));
    const nvb = root.querySelector("[data-nv]"); // K99
    if (nvb) nvb.addEventListener("click", (e) => { e.stopPropagation(); const z = root.querySelector(".svx"); if (z) z.click(); novOpen(); });
    root.querySelectorAll("[data-vl]").forEach(akVolBind);
    root.querySelectorAll("[data-gf]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        setGfx(b.dataset.gf);
        root.querySelectorAll("[data-gf]").forEach((q) => {
          q.classList.toggle("on", q === b);
          q.setAttribute("aria-checked", q === b);
        });
        const t = root.querySelector("#pzK");
        if (t) t.textContent = perfTxt();
      }),
    );
    const fs = root.querySelector("[data-tg=fs]");
    if (fs) fs.addEventListener("click", (e) => { e.stopPropagation(); fsPick(!fsNow()); });
    const lo = root.querySelector("#pzO");
    if (lo) lo.addEventListener("click", (e) => { e.stopPropagation(); akOut(); });
    // zkušební verze: smazat postup účtu (první klepnutí se ptá, druhé maže)
    const z = root.querySelector("#pzZ");
    if (z)
      z.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!z.dataset.ok) {
          z.dataset.ok = 1;
          z.textContent = "Opravdu smazat postup?";
          return;
        }
        z.disabled = true;
        z.textContent = "Mažu…";
        N8.reset()
          .then(() => {
            try {
              sessionStorage.setItem("xm-odnuly", String(SID));
            } catch (e) {}
            location.reload();
          })
          .catch(() => {
            z.disabled = false;
            delete z.dataset.ok;
            z.textContent = "Nejde to – nejdřív spusť SQL";
          });
      });
    const me = root.querySelector("#pzMer"),
      zs = root.querySelector("#pzSnd");
    if (me) me.addEventListener("click", (e) => (e.stopPropagation(), merGo(true)));
    if (zs) zs.addEventListener("click", (e) => (e.stopPropagation(), k35Sounds()));
  }
  // >>> K35: režim měření (MER, viz úplný začátek skriptu) a zkouška zvuků. Popis v test/nastroje/README.md, oddíl K35.
  const TXT35 = {
    amb: "Prostředí", ambT: "Město, mraky a pól za letu: ", ambN: "Tlačítko s místem přehraje 8 s ukázky, potichu pod hudbou, tak jak by hrála za letu. Bouře hraje v roce 4 všem, ostatní místa jen po zapnutí.",
    cmp: "Srovnat nové zvuky", all: "Všechny zvuky", now: "Dnešní", pick: "Žlutá verze hraje i ve hře (jen u tebe).", wait: "Načítám nahrávku…", miss: "Nahrávka se nenačetla, hraje dnešní zvuk.",
    mer: "Měření obtížnosti", snd: "Zkouška zvuků", end: "Ukončit měření", res: "Výsledky měření", list: "Seznam", bare: "Holý let", sh: "Se štítem",
    note: "Klepni na blok a leť, skončíš pádem nebo na konci bloku. Tvůj postup a dárky se nemění.",
    copy: "Zkopírovat výsledky", copied: "Zkopírováno", del: "Smazat měření", del2: "Opravdu smazat?", empty: "Zatím žádný pokus.", manual: "Zkopírovat to samo nešlo. Označ text a zkopíruj ho ručně.",
    fly: "Dolet!", crash: "Pád", again: "Znovu",
  };
  // bloky: [rok, pořadí bloku]; stejné jako mer16.js (yBl)
  // (K39: rok 4 po kapitolách, roky 5 a 6 po dvou kapitolách; vypsáno tady, protože yBl vzniká až níž)
  const MERB = [2, 3, 4, 5, 6].flatMap((N) => (N === 2 ? [0, 1, 2, 3, 4, 5, 6, 7] : N <= 4 ? [0, 2, 4, 6] : [0, 4]).map((h, i) => [N, i, h]));
  if (MER.on) {
    try {
      const L = JSON.parse(window.localStorage.getItem(MER.key));
      if (Array.isArray(L)) MER.log = L;
    } catch (e) {}
    MER.save = () => {
      try {
        if (MER.log.length) window.localStorage.setItem(MER.key, JSON.stringify(MER.log.slice(-1000)));
        else window.localStorage.removeItem(MER.key);
      } catch (e) {}
    };
    LS.set("xm-santa-intro", 1); // žádný úvod (zapíše se jen do kopie)
    const tb = document.getElementById("tstB");
    if (tb) tb.textContent = "REŽIM MĚŘENÍ";
  }
  // zapnutí / vypnutí = nové načtení stránky (tím zmizí i celá kopie v paměti)
  function merGo(on) {
    const u = new URL(location.href);
    if (on) u.searchParams.set("mer", "1");
    else u.searchParams.delete("mer");
    location.replace(u.href);
  }
  // před každým měřeným letem: rok a blok natvrdo, nic navíc (náskok, pomocná ruka, druhá šance, návod)
  function merPrep() {
    merQuit();
    const [N, i, h] = MER.cur || (MER.cur = MERB[0]);
    K21.on = K21.fly = false;
    yr = N;
    yOld = 0;
    yPick = true;
    ycU = ySel = h;
    ybest = 0;
    hh = [-1, 0];
    ONE = { head: 0, sh: 0 };
    tut = 3;
    NV.off = 1;
    K4S.norev = true;
    k12D = "";
    MER.fl = { N, i, h, sh: MER.sh ? "s" : "h", d: 0 };
  }
  const merPos = () => pas * PEND + t;
  // za letu: konec bloku = dolet (true = krok hry skončil)
  function merStep() {
    const F = MER.fl;
    if (!F) return false;
    if (!F.d) F.d = +yDnK().toFixed(3);
    if (merPos() < yBlEnd(F.i, F.N) * YH) return false;
    merRec(1);
    st = "menu";
    hold = false;
    finAt = performance.now();
    SFX.play("chapter");
    merEnd(1);
    return true;
  }
  // zápis pokusu: [rok, půlka startu, "h" holý / "s" se štítem, 1 dolet / 0 pád / 2 přerušeno, uletěné s, kapitola 1–4, čas v ní (s),
  //   příčina (klíč DTHN), datum RRMMDDHHmm, gadget, úrovně vylepšení mag-x2-sled-gval-met, hustota na začátku bloku]
  function merRec(r) {
    const F = MER.fl;
    if (!F) return;
    MER.fl = null;
    const d = new Date(),
      p2 = (n) => String(n).padStart(2, "0"),
      s = r === 1 ? (yBlEnd(F.i, F.N) - F.h) * YH : +(merPos() - F.h * YH).toFixed(1);
    MER.last = [F.N, F.h, F.sh, r, s, pas + 1, +t.toFixed(1), r ? "" : k12D || "?", p2(d.getFullYear() % 100) + p2(d.getMonth() + 1) + p2(d.getDate()) + p2(d.getHours()) + p2(d.getMinutes()), gadSel[0] || "", UPG.map((u) => lv(u.id)).join(""), F.d];
    MER.log.push(MER.last);
    MER.save();
  }
  // let ukončený z pauzy (Znovu, Menu): zapíše se jako přerušený, do pokusů se nepočítá
  function merQuit() {
    if (MER.fl) merRec(2);
  }
  const merName = (N, i) => (N === 2 ? PAS[i >> 1].n + " " + ((i & 1) + 1) + "/2" : yBlName(i, N)),
    merNo = (x) => String(x).replace(".", ","),
    merCause = (k) => DTHN[k] || "neznámá";
  function merStat(N, h, sh) {
    const L = MER.log.filter((a) => a[0] === N && a[1] === h && a[2] === sh && a[3] !== 2),
      S = L.map((a) => a[4]).sort((a, b) => a - b),
      n = L.length,
      m = n >> 1,
      c = {};
    for (const a of L) if (!a[3]) c[merCause(a[7])] = (c[merCause(a[7])] || 0) + 1;
    const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
    return { n, d: L.filter((a) => a[3] === 1).length, med: n ? Math.round((n % 2 ? S[m] : (S[m - 1] + S[m]) / 2) * 10) / 10 : 0, top: top ? top[0] : "" };
  }
  const merPct = (q) => Math.round((100 * q.d) / q.n) + " %";
  function merText() {
    const L = MER.log,
      o = ["MĚŘENÍ OBTÍŽNOSTI, Vánoční rozvážka, pokusů: " + L.filter((a) => a[3] !== 2).length + ", přerušených: " + L.filter((a) => a[3] === 2).length];
    for (const [N, i, h] of MERB)
      for (const sh of ["h", "s"]) {
        const q = merStat(N, h, sh);
        if (q.n) o.push("Rok " + N + " · " + merName(N, i) + " | " + (sh === "h" ? "holý" : "štít") + " | pokusů " + q.n + ", doletů " + q.d + " (" + merPct(q) + "), medián " + merNo(q.med) + " s" + (q.top ? ", nejčastěji " + q.top : ""));
      }
    o.push("MER1 " + JSON.stringify(L));
    return o.join("\n");
  }
  function merShow(h, cls) {
    ov.className = "akOn" + (cls ? " akPz" : "");
    ov.innerHTML = h;
    ov.style.display = "block";
  }
  const merOn = (id, f) => {
    const b = document.getElementById(id);
    if (b) b.addEventListener("click", (e) => (e.stopPropagation(), f(b)));
  };
  const merChip = (id, tx, on) => '<button class="ak-chip' + (on ? " on" : "") + '" id="' + id + '">' + tx + "</button>";
  // seznam bloků
  function merMenu() {
    merQuit();
    K21.on = K21.fly = R8.fly = false;
    st = "menu";
    screen = "mer";
    fsShow(true);
    const g0 = GAD.find((q) => q.id === gadSel[0]),
      sh = MER.sh ? "s" : "h";
    let h = "";
    MERB.forEach(([N, i, a], k) => {
      if (!i) h += '<div class="k35y" style="grid-column:1;grid-row:' + (N === 2 ? "1/3" : N) + '">Rok ' + N + "</div>";
      const q = merStat(N, a, sh),
        w = yBlEndOf(N, i) - a,
        c = 2 + (a >> 1);
      h +=
        '<button class="k35b' + (q.d ? " ok" : "") + '" data-m="' + k + '" style="grid-column:' + c + "/span " + Math.max(1, w >> 1) + ";grid-row:" + (N === 2 ? 1 + (a & 1) : N) + '"><b>' + merName(N, i) +
        "</b><span>pokusy " + q.n + " · dolety " + q.d + "</span></button>";
    });
    merShow(
      '<div class="ak-st scr"><div class="k35"><div class="k35h"><b>' + TXT35.mer + "</b>" + merChip("merH", TXT35.bare, !MER.sh) + merChip("merS", TXT35.sh, MER.sh) + merChip("merR", TXT35.res) + merChip("merX", TXT35.end) +
        '</div><div class="k35n">' + TXT35.note + (g0 ? " Gadget: " + g0.n + "." : "") + '</div><div class="k35g">' + h + "</div></div></div>",
    );
    ov.querySelectorAll("[data-m]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        MER.cur = MERB[+b.dataset.m];
        start();
      }),
    );
    for (const [id, v] of [["merH", false], ["merS", true]])
      merOn(id, () => {
        MER.sh = v;
        merMenu();
      });
    merOn("merR", merResults);
    merOn("merX", () => merGo(false));
  }
  const yBlEndOf = (N, i) => yBlEnd(i, N);
  // po letu
  function merEnd(ok) {
    if (screen === "merEnd") return;
    screen = "merEnd";
    fsShow(true);
    const a = MER.last,
      [N, i, h] = MER.cur,
      q = merStat(N, h, a[2]);
    merShow(
      '<div class="ak-st"><div class="ak-pz"><div class="ak-pzp k35e"><div class="ak-pzt">' + (ok ? TXT35.fly : TXT35.crash) + '</div><div class="r">Rok ' + N + " · " + merName(N, i) + " · " + (a[2] === "s" ? TXT35.sh : TXT35.bare) +
        "<i>" + merNo(a[4]) + " s z " + (yBlEnd(i, N) - h) * YH + " s" + (ok ? "" : " · " + merCause(a[7])) + "</i><i>pokusy " + q.n + " · dolety " + q.d + '</i></div><div class="ak-pz2"><button class="ak-btn main" id="merA">' + ai("retry") + TXT35.again +
        '</button><button class="ak-btn sec" id="merL">' + TXT35.list + "</button></div></div></div></div>",
      1,
    );
    merOn("merA", start);
    merOn("merL", merMenu);
  }
  function merResults() {
    const cell = (q) => (q.n ? "<td class=s>" + q.n + "</td><td>" + q.d + "</td><td>" + merPct(q) + "</td><td>" + merNo(q.med) + " s</td><td class=l>" + (q.top || "–") + "</td>" : "<td class=s>–</td><td></td><td></td><td></td><td></td>");
    let r = "";
    for (const [N, i, h] of MERB) {
      const a = merStat(N, h, "h"),
        b = merStat(N, h, "s");
      if (a.n || b.n) r += "<tr><td>" + N + " · " + merName(N, i) + "</td>" + cell(a) + cell(b) + "</tr>";
    }
    const hd = "<th class=s>pok.</th><th>dol.</th><th>%</th><th>medián</th><th class=l>nejčastější pád</th>";
    screen = "mer";
    merShow(
      '<div class="ak-st scr"><div class="k35"><div class="k35h"><b>' + TXT35.res + "</b>" + (MER.log.length ? merChip("merC", TXT35.copy) + merChip("merD", TXT35.del) : "") + merChip("merL", TXT35.list) + '</div><div class="k35t" id="merT">' +
        (r ? "<table><thead><tr><th>Rok · blok</th><th class=s colspan=5>" + TXT35.bare + "</th><th class=s colspan=5>" + TXT35.sh + "</th></tr><tr><th></th>" + hd + hd + "</tr></thead><tbody>" + r + "</tbody></table>" : '<div class="k35n">' + TXT35.empty + "</div>") +
        "</div></div></div>",
    );
    merOn("merL", merMenu);
    merOn("merC", merCopy);
    merOn("merD", (b) => {
      if (!b.dataset.ok) {
        b.dataset.ok = 1;
        b.textContent = TXT35.del2;
        return;
      }
      MER.log = [];
      MER.save();
      merResults();
    });
  }
  function merCopy(b) {
    const txt = merText(),
      ok = () => (b.textContent = TXT35.copied),
      hand = () => {
        const T = document.getElementById("merT");
        if (!T) return;
        const a = document.createElement("textarea");
        a.className = "k35x";
        a.id = "merTx";
        a.readOnly = true;
        a.value = txt;
        // hra jinak označování, místní nabídku i dotyk ruší
        for (const n of ["selectstart", "contextmenu", "pointerdown", "touchstart", "keydown"]) a.addEventListener(n, (e) => e.stopPropagation());
        const n = document.createElement("div");
        n.className = "k35n";
        n.textContent = TXT35.manual;
        T.replaceWith(n, a);
        a.focus();
        a.select();
        let r = false;
        try {
          r = document.execCommand("copy");
        } catch (e) {}
        if (r) {
          n.remove();
          ok();
        }
      };
    try {
      navigator.clipboard.writeText(txt).then(ok, hand);
    } catch (e) {
      hand();
    }
  }
  // --- zkouška zvuků: [popis, jméno v SFX, parametr, počet, odstup v ms]; „Řada dárků“ = 6 dárků po 80 ms stejnou cestou jako ve hře
  const SND35 = [
    ["Dárek", "gift", 0], ["Řada dárků", "gift", 0, 6, 80], ["Celá řada", "row"], ["Dárek do komína", "del"],
    ["Bonus (obecný)", "pu"], ["Magnet", "pu", "mag"], ["Dvojnásobné dárky", "pu", "x2"], ["Saně", "pu", "sled"],
    ["Štít sebrán", "pu", "shield"], ["Těsný průlet", "near"], ["Náraz do štítu", "hit"], ["Náraz 1", "crash", 1], ["Náraz 2", "crash", 2], ["Náraz 3", "crash", 3],
    ["Druhá šance", "rev"], ["Konec úseku", "sec"], ["Konec kapitoly", "chapter"], ["Rekord", "record"],
    ["Klik", "click"], ["Nákup", "buy"], ["Vyzvednutí odměny", "claim"], ["Výstraha", "warn"], ["Průlet střely", "whoosh"],
    ["Krampusovy saně", "kfly"], ["Padající dárky", "kfall", 0, 4, 160], ["Krampusův smích", "klaugh"], ["Finále", "finale"],
    ["Nabíjení blesku", "charge"], ["Úder blesku", "zap"], ["Hrom", "thunder"],
  ];
  // K55: srovnání přírodních zvuků [role, popis]; pořadí = čísla, kterými majitel odpovídá („1A, 2B…“), neměnit
  const SND55 = [["zap", "Úder blesku"], ["thunder", "Hrom"], ["far", "Hrom z dálky"], ["bird", "Pták (holub)"], ["whoosh", "Průlet střely"],
    ["sled", "Saně"], ["kfly", "Krampusovy saně"], ["klaugh", "Krampusův smích"], ["crash", "Pád"], ["hit", "Náraz do štítu"]];
  function k35Sounds() {
    const stg = ov.querySelector(".ak-st");
    if (!stg) return;
    ov.querySelectorAll(".ak-pz.ovl").forEach((e) => e.remove());
    const R = SFX.rec,
      bt = (n, v, l) => '<button class="ak-chip" data-r="' + n + '" data-v="' + v + '" aria-label="' + l + '">' + l + "</button>";
    stg.insertAdjacentHTML(
      "beforeend",
      '<div class="ak-pz ovl"><div class="ak-pzp k35z"><button class="svx" aria-label="' + TXTU.close + '">' + ai("x") + '</button><div class="ak-pzt">' + TXT35.snd + '</div><div class="k55t"><button class="ak-chip" data-p="0">' + TXT35.cmp + '</button><button class="ak-chip" data-p="1">' + TXT35.all + '</button><button class="ak-chip" data-p="2">' + TXT35.amb +
        '</button></div><div class="k55g">' + SND55.map(([n, l], i) => '<div class="k55r"><b>' + (i + 1) + ". " + l + "</b>" + bt(n, "", TXT35.now) + bt(n, "a", "A") + bt(n, "b", "B") + "</div>").join("") + '</div><div class="k55a"><button class="ak-chip" data-ao></button>' + [["mesto", "Město"], ["mraky", "Nad mraky"], ["pol", "Pól"], ["boure", "Bouře (rok 4)"]].map(([k, l]) => '<button class="ak-chip" data-a="' + k + '">' + l + "</button>").join("") + "<p>" + TXT35.ambN + '</p></div><div class="k55n"></div><div class="k35zg">' +
        SND35.map((q, i) => '<button class="ak-chip" data-z="' + i + '">' + q[0] + "</button>").join("") + '</div><div class="ak-tgs">' + akVolH("m") + akVolH("s") + "</div></div></div>",
    );
    const w = stg.lastElementChild;
    let tm = [], wait = "";
    const stop = () => (tm.forEach(clearTimeout), (tm = []), (wait = "")),
      note = (t) => (w.querySelector(".k55n").textContent = t),
      page = (p) => {
        w.firstElementChild.classList.toggle("all", p === 1);
        w.firstElementChild.classList.toggle("amb", p === 2);
        SFX.amb.play("");
        w.querySelectorAll("[data-p]").forEach((e) => e.classList.toggle("on", +e.dataset.p === p));
      },
      mark = () => w.querySelectorAll("[data-r]").forEach((e) => e.classList.toggle("on", (R.sel[e.dataset.r] || "") === e.dataset.v)),
      aon = () => {
        const b = w.querySelector("[data-ao]");
        b.classList.toggle("on", SFX.amb.on());
        b.textContent = TXT35.ambT + (SFX.amb.on() ? "zapnuto" : "vypnuto");
      },
      bye = () => (stop(), SFX.amb.play(""), R.on(null), w.remove()),
      cmp = (n, v) => {
        const b = v && R.buf[n + "-" + v];
        if (b === "ceka") return (wait = n + "-" + v), note(TXT35.wait);
        R.test(n, v);
        note(b === "chyba" ? TXT35.miss : TXT35.pick);
      };
    // nahrávka, na kterou se čekalo, zahraje hned po načtení
    R.on((k) => {
      if (!w.isConnected) return R.on(null);
      if (k !== wait) return;
      wait = "";
      cmp(k.slice(0, -2), k.slice(-1));
    });
    R.pre(true);
    page(0);
    aon();
    mark();
    note(TXT35.pick);
    w.addEventListener("pointerdown", (e) => e.stopPropagation());
    w.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target === w || e.target.closest(".svx")) return bye();
      const am = e.target.closest("[data-a]");
      if (am) return SFX.amb.play(am.dataset.a);
      if (e.target.closest("[data-ao]")) return SFX.amb.set(!SFX.amb.on()), aon();
      const pg = e.target.closest("[data-p]"), rb = e.target.closest("[data-r]");
      if (pg) return stop(), page(+pg.dataset.p);
      if (rb) {
        stop();
        R.set(rb.dataset.r, rb.dataset.v);
        mark();
        return cmp(rb.dataset.r, rb.dataset.v);
      }
      const b = e.target.closest("[data-z]");
      if (!b) return;
      stop();
      const q = SND35[+b.dataset.z];
      const go = (i) => (q[1] === "gift" && q[3] ? SFX.juice("gift") : SFX.play(q[1], i || q[2]));
      go(0);
      for (let i = 1; i < (q[3] || 1); i++) tm.push(setTimeout(() => go(i), i * q[4]));
    });
    akSetBind(w);
  }
  // <<< K35
  // ozubené kolo v menu
  function akSettings() {
    const stg = ov.querySelector(".ak-st");
    if (!stg || stg.querySelector(".ak-pz")) return;
    stg.insertAdjacentHTML("beforeend", '<div class="ak-pz ovl">' + akSetH(false) + "</div>");
    const w = stg.lastElementChild;
    let dn = null; // tažení posuvníku smí skončit vedle okna, zavírá jen klepnutí, které tam i začalo
    w.addEventListener("pointerdown", (e) => { e.stopPropagation(); dn = e.target; });
    w.addEventListener("click", (e) => {
      e.stopPropagation();
      if ((e.target === w && dn === w) || e.target.closest(".svx")) w.remove();
    });
    akSetBind(w);
  }
  // >>> K34 – ZPĚTNÁ VAZBA (22. 12.): okno „Napsat autorovi“ (nastavení, pauza) a otázka „Baví tě to?“ v menu.
  // Server: nr_ohlas_posli v test/server/nr8_server.sql (limity, odměna za první zprávu). Bez účtu nebo bez připojení se nic
  // neodešle a nikam neukládá, hráč dostane krátkou hlášku přímo v okně.
  const OHV = "K34"; // verze hry v údajích ke zprávě (zvednout s každou větší úpravou)
  // kdy se ptát: od kolikátého letu a dne, druhé kolo nejdřív za tolik dní, odklad ve dnech a kolikrát, počet kol
  const OHP = { letu: 20, den: 2, znovu: 7, odklad: 3, odkladu: 2, kol: 2 };
  const OHT = {
    t: "Napsat autorovi", send: "Odeslat", skip: "Přeskočit", ok: "Díky!", gifts: "dárků", ttl: "Titul",
    host: "Psát jde jen z účtu. Přihlas se.", off: "Bez připojení to nejde odeslat.", no: "Teď to nejde odeslat. Zkus to později.",
    druh: ["napad", "chyba", "pochvala"],
    kind: [["bulb", "Nápad", "Co by hru zlepšilo?"], ["bug", "Chyba", "Co nefunguje?"], ["heart", "Pochvala", "Co se ti líbí?"]],
    q: "Baví tě to?", more: "Chceš něco dodat?", face: [["sad", "Nebaví"], ["mid", "Ujde"], ["fun", "Baví"]],
  };
  // hlava sněhuláka: společný základ, mění se oči, pusa a doplňky
  const ohSnow = (o) =>
    '<circle cx="24" cy="28" r="17" fill="#fff"/><path d="M24 11a17 17 0 0 1 0 34 26 26 0 0 0 0-34Z" fill="#D5E2FF"/>' + o +
    '<path d="M11 15C12 4 25 0 35 6L37.5 15Z" fill="#F0303A"/><path d="M27 3.4Q31.500 3.600 35 6L37.500 15H29Q30.500 9 27 3.400Z" fill="#C81C28"/><path d="M35 6 42 12" stroke="#C81C28" stroke-width="4" stroke-linecap="round"/><circle cx="42.500" cy="13.500" r="3.800" fill="#fff"/><rect x="8" y="12.500" width="32" height="6.500" rx="3.200" fill="#fff"/><path d="M26 12.500h10.800a3.250 3.250 0 0 1 0 6.500H26Z" fill="#D5E2FF"/>';
  const ohNose = '<path d="M22 27.500 33 30.500 22 32.500Z" fill="#FF8A1F"/>',
    ohEy = '<circle cx="17" cy="25.500" r="2.500" fill="#050D2E"/><circle cx="30" cy="25.500" r="2.500" fill="#050D2E"/>',
    ohM = (d) => '<path d="' + d + '" fill="none" stroke="#050D2E" stroke-width="2.600" stroke-linecap="round"/>';
  const OHI = {
    pen: '<path d="M3 21l1.300-5.700L15.500 4.100l4.400 4.400L8.700 19.700Z" fill="#fff"/><path d="M15.500 4.100l1.700-1.700a1.900 1.900 0 0 1 2.700 0l1.700 1.700a1.900 1.900 0 0 1 0 2.700l-1.700 1.700Z" fill="#F0303A"/><path d="M3 21l1.300-5.700 4.400 4.400Z" fill="#FFD21F"/>',
    send: '<path d="M1.500 11 22.500 2 17 21.500 10.800 15.200Z" fill="currentColor"/><path d="M10.800 15.200 22.500 2 8 13.300V21.500Z" fill="currentColor"/><path d="M8.300 13.600 19 5.300 10.700 15.300" fill="none" stroke="var(--oh-cut)" stroke-width="1.500" stroke-linejoin="round"/>',
    bulb: '<path d="M12 1.500a7.700 7.700 0 0 1 4.600 13.900c-.9.700-1.100 1.300-1.100 2.100h-7c0-.8-.2-1.400-1.100-2.100A7.700 7.700 0 0 1 12 1.500Z" fill="#FFD21F"/><path d="M12 1.500a7.700 7.700 0 0 1 4.600 13.900c-.9.700-1.100 1.300-1.100 2.100H12Z" fill="#F2B400"/><rect x="8.500" y="18" width="7" height="2.300" rx="1" fill="#6E8CDB"/><rect x="9.700" y="20.800" width="4.600" height="2.200" rx="1.100" fill="#6E8CDB"/>',
    bug: '<path d="M6.500 9.500 3 7M6 14H1.800M6.500 18 3.200 21M17.500 9.500 21 7M18 14h4.200M17.500 18l3.300 3M9.500 5 7.500 2M14.500 5l2-3" stroke="#6E8CDB" stroke-width="2" stroke-linecap="round"/><path d="M7.500 8a4.500 4.500 0 0 1 9 0Z" fill="#6E8CDB"/><rect x="5.500" y="8" width="13" height="14.500" rx="6.500" fill="#F0303A"/><path d="M12 8a6.500 6.500 0 0 1 6.500 6.500V16a6.500 6.500 0 0 1-6.500 6.500Z" fill="#C81C28"/><path d="M12 8v14.500" stroke="#050D2E" stroke-width="1.500"/><circle cx="8.800" cy="13" r="1.500" fill="#050D2E"/><circle cx="15.200" cy="13" r="1.500" fill="#050D2E"/><circle cx="9.300" cy="17.800" r="1.300" fill="#050D2E"/><circle cx="14.700" cy="17.800" r="1.300" fill="#050D2E"/>',
    heart: '<path d="M12 21.500C5 16 1.500 12.500 1.500 8.300A5.600 5.600 0 0 1 12 5.600 5.600 5.600 0 0 1 22.500 8.300C22.500 12.500 19 16 12 21.500Z" fill="#F0303A"/><path d="M12 5.600A5.600 5.600 0 0 1 22.500 8.300C22.500 12.500 19 16 12 21.500Z" fill="#C81C28"/><path d="M5 8.600a2.600 2.600 0 0 1 2.300-2.600" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>',
    sad: ohSnow('<path d="M13.500 22.500 19 21M34 22.500 28.500 21" stroke="#050D2E" stroke-width="2.200" stroke-linecap="round"/><circle cx="17" cy="26.500" r="2.300" fill="#050D2E"/><circle cx="30" cy="26.500" r="2.300" fill="#050D2E"/><path d="M14.500 30c2 3 2.200 5.500 0 5.500s-2-2.500 0-5.500Z" fill="#3D8BFF"/>' + ohNose + ohM("M18.500 39.500Q24 34.500 29.500 39.500")),
    mid: ohSnow(ohEy + ohNose + ohM("M18.500 38H29.500")),
    fun: ohSnow(ohM("M14.300 26.500Q17 22.500 19.700 26.500M27.300 26.500Q30 22.500 32.700 26.500") + '<circle cx="12.800" cy="31" r="2.300" fill="#FF9AA0"/><circle cx="35" cy="31" r="2.300" fill="#FF9AA0"/>' + ohNose + '<path d="M16.500 35H31.500Q30 42.500 24 42.500T16.500 35Z" fill="#050D2E"/><path d="M20 40.800Q24 37.500 28 40.800 26.500 42.500 24 42.500T20 40.800Z" fill="#F0303A"/>'),
  };
  function ohI(k) {
    return '<svg class="ak-ic" viewBox="0 0 ' + (/sad|mid|fun/.test(k) ? "48 48" : "24 24") + '">' + OHI[k] + "</svg>";
  }
  // společné pro obě pole: klávesy nesmí do hry, na dotyku se okno po dobu psaní posune nad klávesnici
  function ohField(root, box, cls, ch) {
    const a = root.querySelector("textarea");
    for (const k of ["keydown", "keyup"])
      a.addEventListener(k, (e) => { e.stopPropagation(); if (e.key === "Escape") a.blur(); });
    a.addEventListener("focus", () => { if (TOUCH || navigator.maxTouchPoints > 0) box.classList.add(cls); });
    a.addEventListener("blur", () => box.classList.remove(cls));
    a.addEventListener("input", () => ch && ch(a.value));
    // tlačítka vedle pole neberou poli zaměření (jinak by okno pod prstem uskočilo)
    root.querySelectorAll("button").forEach((b) => b.addEventListener("mousedown", (e) => e.preventDefault()));
    return a;
  }
  // proč teď nejde odeslat ("" = jde)
  function ohWhy() {
    if (!N8.can()) return OHT.host;
    if (navigator.onLine === false || N8.st().avail === null) return OHT.off;
    return N8.on() && (N8.st().info || {}).ohlasy ? "" : OHT.no;
  }
  // údaje ke zprávě: v pauze místo letu, jinak nejdál odemčené místo; zařízení bez čehokoli osobního
  function ohCtx() {
    const fly = st === "play",
      pe = fly ? PE() : PEND,
      p = fly ? pas * pe + t : pasU >= 4 ? ycU * YH : Math.min(secU, 11) * CHT;
    return {
      verze: OHV,
      rok: K21.fly ? K21.k || 1 : fly ? (yMode ? yFl : 1) : pasU >= 4 ? yr : 1,
      kap: Math.min(4, Math.floor(p / pe) + 1),
      pul: p % pe >= pe / 2 ? 2 : 1,
      let: S12.fl,
      w: innerWidth,
      h: innerHeight,
      dotyk: !!(TOUCH || navigator.maxTouchPoints > 0),
      ua: String(navigator.userAgent).slice(0, 120),
    };
  }
  // odešle a vrátí { ok, msg, odmena }; stav peněženky a tituly převezme hned
  function ohPost(druh, text, znamka, kolo) {
    const w = ohWhy();
    if (w) return Promise.resolve({ ok: false, msg: w });
    const ctx = ohCtx();
    if (kolo) ctx.kolo = kolo;
    return N8.rpc("nr_ohlas_posli", { p_druh: druh, p_text: text || null, p_znamka: znamka || null, p_ctx: ctx })
      .then((d) => {
        if (!d || !d.ok) return { ok: false, dup: !!(d && d.dup), msg: (d && d.duvod) || OHT.no };
        if (d.pen) PEN.apply(d.pen);
        if (d.odmena) {
          SFX.play("claim");
          const S = N8.st();
          if (S.kosm && S.kosm.tituly && S.kosm.tituly.indexOf(d.odmena.titul) < 0) S.kosm.tituly.push(d.odmena.titul);
        }
        return { ok: true, odmena: d.odmena };
      })
      .catch((e) => ({ ok: false, msg: navigator.onLine === false || /fetch|network/i.test(String((e && e.message) || e)) ? OHT.off : OHT.no }));
  }
  function ohOpen() {
    const stg = ov.querySelector(".ak-st");
    if (!stg || stg.querySelector(".ohw")) return;
    let kind = 0,
      busy = false;
    stg.insertAdjacentHTML(
      "beforeend",
      '<div class="ak-pz ovl ohw"><div class="ak-pzp oh-p"><button class="svx" aria-label="' + TXTU.close + '">' + ai("x") + '</button><div class="ak-pzt">' + OHT.t + '</div><div class="oh-r"><div class="oh-tabs">' +
        OHT.kind.map((k, i) => '<button class="oh-tab' + (i ? "" : " on") + '" data-k="' + i + '">' + ohI(k[0]) + k[1] + "</button>").join("") +
        '</div><div class="oh-f"><textarea maxlength="500" aria-label="' + OHT.t + '" placeholder="' + OHT.kind[0][2] + '"></textarea><div class="oh-ft"><span class="oh-m" role="status"></span><em>0/500</em></div></div>' +
        '<button class="oh-send" disabled>' + ohI("send") + "<span>" + OHT.send + "</span></button></div></div></div>",
    );
    const w = stg.lastElementChild,
      b = w.querySelector(".oh-send"),
      msg = (x) => (w.querySelector(".oh-m").textContent = x || ""),
      a = ohField(w, w, "ohkb", (x) => { w.querySelector("em").textContent = x.length + "/500"; b.disabled = busy || !x.trim(); });
    // bez účtu nebo bez připojení to řekne hned, ne až po napsání
    msg(ohWhy());
    // zavírá jen klepnutí, které vedle okna i začalo (po klepnutí do pole okno uskočí nahoru a prst zůstane „vedle“)
    let dn = null;
    w.addEventListener("pointerdown", (e) => { e.stopPropagation(); dn = e.target; });
    w.addEventListener("click", (e) => {
      e.stopPropagation();
      if ((e.target === w && dn === w) || e.target.closest(".svx")) return w.remove();
      const t2 = e.target.closest(".oh-tab");
      if (t2) {
        kind = +t2.dataset.k;
        w.querySelectorAll(".oh-tab").forEach((q) => q.classList.toggle("on", q === t2));
        a.placeholder = OHT.kind[kind][2];
      }
      if (e.target.closest(".oh-send") && !busy && a.value.trim()) {
        busy = b.disabled = true;
        msg("");
        ohPost(OHT.druh[kind], a.value).then((r) => {
          busy = false;
          if (!w.isConnected) return;
          if (!r.ok) {
            b.disabled = !a.value.trim();
            return msg(r.msg);
          }
          a.blur();
          const o = r.odmena;
          w.querySelectorAll(".ak-pzt,.oh-r").forEach((q) => q.remove());
          w.firstElementChild.style.width = r.odmena ? "700px" : "620px";
          w.firstElementChild.insertAdjacentHTML(
            "beforeend",
            '<div class="oh-ok">' + ohI("heart") + "<b>" + OHT.ok + "</b>" +
              (o ? '<div class="oh-rw"><span>' + ai("gift") + "+" + akN(o.darky) + " " + OHT.gifts + "</span><span>" + ai("trophy") + OHT.ttl + " " + (N8U.TI[o.titul] || "") + "</span></div>" : "") +
              "</div>",
          );
        });
      }
    });
  }
  // --- otázka „Baví tě to?“: stav xm-santa-ohq = { k: kolo (1, 2; víc = konec), n: kolikrát ukázaná v tomto kole,
  // nx: nejdřív který den, d0: první den hraní } (dny jako číslo, k7DN)
  let ohFl = null; // počet letů při minulém menu (jiný = hráč se právě vrátil z letu)
  const ohQ = () => Object.assign({ k: 1, n: 0, nx: 0, d0: 0 }, LS.get("xm-santa-ohq", null) || {});
  function ohDue() {
    const q = ohQ(),
      td = k7DN(k7Today());
    return !ohWhy() && q.k <= OHP.kol && S12.fl >= OHP.letu && td >= q.nx && !!q.d0 && Math.max(td - q.d0 + 1, K7Y.best || 0) >= OHP.den;
  }
  // volá showMenu: po návratu z letu počká, až bude menu volné (výsledky dne, denní dárek…), a zeptá se
  function ohMenu() {
    if (S12.fl > 0 && !ohQ().d0) LS.set("xm-santa-ohq", Object.assign(ohQ(), { d0: k7DN(k7Today()) }));
    const back = ohFl !== null && S12.fl !== ohFl,
      m = ov.querySelector(".ak-menu");
    ohFl = S12.fl;
    if (!back || !m || !ohDue()) return;
    const go = () => {
      if (!m.isConnected || screen !== "menu" || !ovOpen() || st === "play" || st === "intro") return;
      if (ov.querySelector(".ak-pz, .mapw, .n8ov, .k19rc")) return void setTimeout(go, 500);
      if (ohDue()) ohAsk();
    };
    setTimeout(go, 900);
  }
  function ohAsk() {
    const m = ov.querySelector(".ak-menu");
    if (!m || m.querySelector(".oh-q")) return;
    // Už ukázáním se otázka odloží (křížek, start letu i zavření hry tak znamenají totéž) a po posledním odkladu se kolo vzdá.
    const q0 = ohQ(),
      td = k7DN(k7Today()),
      kolo = q0.k,
      next = Object.assign({}, q0, { k: q0.k + 1, n: 0, nx: td + OHP.znovu });
    LS.set("xm-santa-ohq", q0.n >= OHP.odkladu ? next : Object.assign({}, q0, { n: q0.n + 1, nx: td + OHP.odklad }));
    const inq = m.querySelector(".in-q");
    if (inq) inq.remove();
    m.classList.add("ohq");
    m.insertAdjacentHTML(
      "beforeend",
      '<div class="oh-q"><button class="svx" aria-label="' + TXTU.close + '">' + ai("x") + '</button><div class="oh-qt">' + OHT.q + '</div><div class="oh-fs">' +
        OHT.face.map((f, i) => '<button class="oh-fc" data-z="' + (i + 1) + '">' + ohI(f[0]) + f[1] + "</button>").join("") + "</div></div>",
    );
    const w = m.lastElementChild,
      end = () => { w.remove(); m.classList.remove("ohq"); };
    let zn = 0,
      ta = null,
      saved = false,
      chain = Promise.resolve();
    // známka se ukládá hned po klepnutí; když se nepodaří, kolo zůstane otevřené a hra se zeptá zítra
    const post = (text) => {
      const z = zn;
      chain = chain.then(() => ohPost("bavi", text, z, kolo)).then((r) => {
        if (r.ok || r.dup) {
          saved = true;
          LS.set("xm-santa-ohq", next);
        }
        else if (!saved) LS.set("xm-santa-ohq", Object.assign({}, q0, { nx: td + 1 }));
        return r;
      });
      return chain;
    };
    w.addEventListener("pointerdown", (e) => e.stopPropagation());
    w.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target.closest(".svx, .oh-sk")) return end();
      const f = e.target.closest(".oh-fc");
      if (f && +f.dataset.z !== zn) {
        zn = +f.dataset.z;
        LS.set("xm-santa-ohq", next);
        post();
        w.querySelectorAll(".oh-fc").forEach((q) => q.classList.toggle("on", q === f));
        if (!w.classList.contains("on")) {
          w.classList.add("on");
          w.insertAdjacentHTML("beforeend", '<div class="oh-f"><textarea maxlength="500" aria-label="' + OHT.more + '" placeholder="' + OHT.more + '"></textarea></div><div class="oh-qb"><button class="oh-sk">' + OHT.skip + '</button><button class="y">' + OHT.send + "</button></div>");
          ta = ohField(w, w, "kb");
        }
      }
      const y = e.target.closest(".oh-qb .y");
      if (y && !y.disabled) {
        const tx = ta.value.trim();
        y.disabled = true;
        (tx ? post(tx) : chain.then((r) => r || { ok: true })).then((r) => {
          if (!w.isConnected) return;
          y.disabled = false;
          if (!r.ok) return N8.say(r.msg);
          w.className = "oh-q";
          w.innerHTML = '<div class="oh-ok">' + ohI("heart") + "<b>" + OHT.ok + "</b></div>";
          setTimeout(end, 1800);
        });
      }
    });
  }
  // <<< K34
  // odkud letět po „Znovu“ / návratu do menu: nejdál = pokračuj tam; starší úsek z mapy = odtud, kde jsi startoval
  function akSelBack() {
    if (K21.fly) return;
    if (!yMode) selSec(zi >= secU ? Math.min(zi, 11) : secFrom);
    else ySelBack();
  }
  function akRestart() {
    paused = false;
    akSelBack();
    start();
  }
  function akToMenu() {
    paused = false;
    hold = false;
    akSelBack();
    st = "menu";
    showMenu();
  }
  // po letu šipkou zpět do menu: výběr úseku nechá, jak ho připravila obrazovka po letu (i „Další kapitola“)
  function akEndMenu() {
    if (screen !== "end") return;
    paused = false;
    hold = false;
    st = "menu";
    showMenu();
  }
  window.addEventListener("keydown", (e) => {
    if (e.code !== "Escape" || screen === "pause") return;
    const p = ov.querySelectorAll(".ak-pz.ovl, .mapw");
    if (p.length) p[p.length - 1].remove(); // horní okno
  });
  // ---------- tlačítko pauzy nad plátnem (jen za letu); klepnutí mimo něj propadne do hry
  const akPb = document.getElementById("akPb");
  if (akPb) {
    akPb.innerHTML = '<svg viewBox="0 0 24 24">' + AKP.pause + "</svg>";
    akPb.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      setPause(true);
    });
    ["touchstart", "click"].forEach((n) => akPb.addEventListener(n, (e) => e.stopPropagation()));
    setInterval(() => akPb.classList.toggle("on", st === "play" && !paused && !ovOpen()), 200);
  }
  // ---------- místo pro palce: v prázdných pruzích vedle hry jemná nápověda „drž“ (jen dotyková zařízení)
  let akTh = null;
  function akThumbs(w, h, gw, rot) {
    if (!TOUCH) return;
    if (!akTh)
      akTh = [0, 1].map(() => {
        const d = document.createElement("div");
        d.className = "ak-th";
        d.innerHTML =
          '<span><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="5 7" stroke-linecap="round"/><circle cx="24" cy="24" r="11" fill="currentColor"/></svg><em>' +
          TXTU.hold +
          "</em></span>";
        document.body.appendChild(d);
        return d;
      });
    const s = Math.floor(((rot ? h : w) - gw) / 2),
      on = s >= 44;
    akTh.forEach((d, i) => {
      const q = d.style;
      q.display = on ? "flex" : "none";
      if (!on) return;
      q.left = q.right = q.top = q.bottom = "auto";
      if (rot) {
        q.left = "0";
        q.width = "100%";
        q.height = s + "px";
        q[i ? "bottom" : "top"] = "0";
      } else {
        q.top = "0";
        q.height = "100%";
        q.width = s + "px";
        q[i ? "right" : "left"] = "0";
      }
      d.classList.toggle("rot", !!rot);
      q.setProperty("--s", Math.min(s, 96) + "px");
    });
  }
