  // ===================== K12: MEDAILE A MOJE STATISTIKY =====================
  // Jeden seznam medailí: 4 příběhové (jeden stupeň) + 10 řad po pěti stupních = 54 stupňů (K46).
  // Odměna v dárcích se připíše právě jednou (při získání stupně). Medaile se kontrolují na konci letu (featFin → medFin),
  // v menu (featMenu) a za letu jen kvůli hlášce (medFly z msCheck; připíše se až na konci letu).
  // Uložení: xm-santa-med = { got: { "id": datum }, seen: počet viděných, v }, xm-santa-stat = počítadla (stejná pro medaile
  // i okno Statistiky). Staré odznaky (xm-santa-bdg) a výkony (xm-santa-k7ach) se při prvním spuštění jednorázově smažou;
  // příběhové medaile, za které už hráč odměnu dostal, se jen označí bez odměny.
  // Rozhraní: achHas(id), medFlag(jméno) (zlatý Santa, titul, legendární pohon, Zombík), statPublic() pro server.
  // K46 (23. 12.): prahy podle bota (kariera.js, 20 min denně, 10 s mezi lety, kupuje vylepšení). Za hodinu hraní: dobrý hráč 7 600 dárků,
  // 140 komínů, 160 těsně, 300 řad, 103 letů; výborný 17 000 / 340 / 255 / 790 / 41. Bronz = první den (ne první let), stříbro pár dní,
  // zlato týden až dva, ametyst celý leden, diamant pro pár nejvytrvalejších. Změna odměn: přepsat i ceník nr_pen_cenik (hlídá test29 C1).
  const MEDT = ["", "Bronz", "Stříbro", "Zlato", "Ametyst", "Diamant"];
  // K92 (27. 12.): JEDNA medaile za každý rok + výzvy na jedno splnění; řady se stupni zůstaly. Dřív 4 příběhové (konce pasáží roku 1,
  // dohromady 2 200) a řada „Další roky“; majitel: za rok 1 medaile 1 000, ale za jeho dokončení v letu 2 500, to nedává smysl.
  // Roky drží STARÁ id (home = rok 1, yr1…yr5 = roky 2, 3, 4, 5 a 7), aby vyplacené medaile na serveru i kosmetika (MEDF) platily dál;
  // rok 6 je nový (yr6). g = skupina v okně (1 roky, 2 výzvy), sk = [řada, pořadí] v prazích serveru (nr_med_prahy), nv = platí je až
  // server s ceníkem K92 (PEN.medV() >= 2); se starším serverem čekají (nic nepropadne).
  const medYr = () => (pasU >= 4 ? Math.max(1, yr - 1) : 0);
  const medR = (id, N, sub, r, sk) => ({ id, g: 1, nv: 1, n: "Rok " + N, d: "Doleť domů: " + sub, t: [N], r: [r], v: medYr, sk });
  const medV = (id, n, d, r) => ({ id, g: 2, nv: 1, n, d, t: [1], r: [r], v: () => (S12.vz[id] ? 1 : 0) });
  // výzvy: co se měří, je ve v92Step. Čísla z textů: V92N.
  const V92N = { tes: 6, kom: 8, vzd: 60, ukl: 20, rm: 120 };
  const MEDS = [
    medR("home", 1, "první rok", 3000),
    medR("yr1", 2, "Soumrak", 5000, ["yr", 0]),
    medR("yr2", 3, "Svítání", 8000, ["yr", 1]),
    medR("yr3", 4, "Bouře", 12000, ["yr", 2]),
    medR("yr4", 5, "Cesta zpět", 16000, ["yr", 3]),
    medR("yr6", 6, "Perníkový svět", 20000, ["yr", 5]),
    medR("yr5", 7, "Hvězdná cesta", 25000, ["yr", 4]),
    medV("vvzd", "Nohy ze země", "Leť " + V92N.vzd + " vteřin a nedotkni se země", 1500),
    medV("vtes", "O vlásek", "Proleť " + V92N.tes + "× těsně v jednom úseku", 2000),
    medV("vkom", "Komín za komínem", "Tref " + V92N.kom + " komínů za sebou", 2000),
    medV("vrm", "Rudá hlídka", "Vydrž v Rudém měsíci 2 minuty", 2500),
    medV("vbez", "Bez dárku", "Proleť celou pasáž bez jediného dárku", 3000),
    medV("vukl", "Uklizeno", "Seber všechny dárky v jednom úseku", 3000),
    medV("vhol", "Holýma rukama", "Celá poslední pasáž bez gadgetu, Náskoku, Štítu a druhé šance", 4000),
    medV("vdec", "Jedním dechem", "Proleť rok 2 nebo vyšší jedním letem bez druhé šance", 6000),
    { id: "lv", n: "Úroveň hráče", d: (x) => "Dosáhni úrovně " + x, t: [5, 10, 20, 50, 120], r: [300, 1000, 3000, 5000, 10000], v: () => K7L.lvl },
    { id: "dm", n: "Mise dne", d: (x) => "Splň " + x + " " + k7Pl(x, ["misi", "mise", "misí"]) + " dne", t: [3, 7, 15, 30, 75], r: [200, 600, 1500, 3000, 7000], v: () => K7M.dmN || 0 },
    { id: "st", n: "Série dní", d: (x) => "Hraj " + x + " " + k7Pl(x, TXT7.days) + " v sérii", t: [3, 7, 14, 30, 60], r: [200, 600, 1500, 3000, 7000], v: () => Math.max(K7Y.best || 0, streakGet().n) },
    { id: "gt", n: "Dárky celkem", d: (x) => "Seber " + akN(x) + " dárků", t: [4000, 15000, 50000, 180000, 600000], r: [150, 800, 3000, 6000, 13000], v: (L) => S12.g + (L ? L.g : 0), live: 1 },
    { id: "ch", n: "Komíny celkem", d: (x) => "Doruč " + akN(x) + " dárků do komínů", t: [100, 350, 1000, 3500, 12000], r: [150, 800, 3000, 4500, 9000], v: (L) => S12.del + (L ? L.del : 0), live: 1 },
    { id: "nr", n: "Těsné průlety celkem", d: (x) => "Proleť " + akN(x) + "× těsně", t: [100, 400, 1200, 4000, 12000], r: [150, 800, 3000, 4500, 9000], v: (L) => S12.near + (L ? L.near : 0), live: 1 },
    { id: "rw", n: "Celé řady celkem", d: (x) => "Seber " + akN(x) + " celých řad", t: [150, 600, 2000, 7000, 25000], r: [150, 800, 3000, 4500, 9000], v: (L) => S12.row + (L ? L.row : 0), live: 1 },
    // celý rok (480 s) jedním letem s plnými vylepšeními dá výbornému hráči asi 3 000 dárků – proto tu stupně nerostou násobně
    { id: "g1", n: "Dárky v jednom letu", d: (x) => "Seber " + akN(x) + " dárků v jednom letu", t: [400, 800, 1400, 2000, 2600], r: [150, 500, 2000, 4000, 8000], v: (L) => Math.max(S12.gMx, L ? L.g : 0), live: 1 },
    { id: "fl", n: "Počet letů", d: (x) => "Odehraj " + akN(x) + " letů", t: [50, 200, 700, 2200, 7000], r: [100, 500, 2000, 4000, 8000], v: () => S12.fl },
  ];
  // zrušené medaile konců pasáží roku 1 (K92): kdo je měl splněné a nevyzvednuté, dostane je při převodu vyplacené (medConv)
  const MED_OLD = { p1: 200, p2: 400, p3: 600 };
  // id stupně: příběh = id medaile, řada = id + číslo stupně (yr1, lv3…). Celkem stupňů:
  const MEDN = MEDS.reduce((a, m) => a + m.t.length, 0);
  const medKey = (m, i) => (m.t.length === 1 ? m.id : m.id + (i + 1));
  const MEDK = {};
  for (const m of MEDS) m.t.forEach((x, i) => (MEDK[medKey(m, i)] = 1));
  // příznaky pro kosmetiku (staví se jinde): jméno → id stupně
  // K98 (27. 12.): Zombík = domů v roce 5 (dřív 3), zlatý Santa = všech 8 výzev (dřív rok 5). Zlatá kometa = 30 dní v sérii (texty podmínek: K17.ACH)
  const MEDF = { zombie: "yr4", title: "yr4", legRocket: "st4", krampus: "yr5" };
  // staré id výkonů z kroku 7 → nové stupně (achHas je zachované rozhraní)
  const ACHMAP = { home: "home", y2: "yr1", st3: "st1", st7: "st2", st14: "st3", lv5: "lv1", lv10: "lv2", lv20: "lv3", dm10: "dm2" };
  // --- počítadla (od nasazení; počet letů převzat z dřívějšího počítadla)
  const S12_0 = () => ({ vz: {}, v: 1, fl: 0, air: 0, lng: 0, g: 0, gMx: 0, del: 0, delMx: 0, near: 0, nearMx: 0, row: 0, rowMx: 0, gold: 0, goldMx: 0, pu: 0, puMx: 0, ms: [0, 0, 0], spent: 0, rev: 0, chr: {}, dth: {}, win: 0 });
  let S12 = LS.get("xm-santa-stat", null);
  if (!S12 || typeof S12 !== "object") {
    S12 = S12_0();
    S12.fl = +LS.get("xm-santa-fl", 0) || 0;
    S12.win = pasU >= 4 ? Math.max(1, yr - 1) : 0;
    LS.set("xm-santa-stat", S12);
  } else S12 = Object.assign(S12_0(), S12);
  if (!S12.vz || typeof S12.vz !== "object") S12.vz = {}; // K92: splněné výzvy
  const statSave = () => LS.set("xm-santa-stat", S12);
  // útrata v obchodě (záporné = vrácení věci) – krátká volání z nákupů
  function statSpend(n) {
    S12.spent = Math.max(0, S12.spent + (n | 0));
    statSave();
  }
  // --- co hráče zabilo: hit() si těsně před nabídkou druhé šance uloží druh překážky (k12K nastaví místo nárazu)
  let k12K = null,
    k12D = "";
  function k12Snap() {
    const o = k12K,
      pas = prPz(o);
    k12K = null;
    k12D = K6.dead ? K6.dead : o === "ball" ? "ball" + pas : !o ? "" : o.mg ? "mg" : o.spin ? "spin" : o.bob ? "bob" : o.k === "ch" ? "ch" : o.k + pas;
  }
  const DTHN = {
    ch: "Komín",
    ic0: "Rampouch",
    ic1: "Městská překážka",
    ic2: "Bouřkový mrak",
    ic3: "Rampouch",
    cc0: "Cukrová hůl",
    cc1: "Ocelový nosník",
    cc2: "Výboj",
    cc3: "Obří lízátko",
    spin: "Točící se překážka",
    bob: "Houpající se trám",
    mg: "Ledová brána",
    lc: "Světelný řetěz",
    lt: "Blesk",
    ball0: "Sněhová koule",
    ball1: "Holub",
    ball2: "Kulový blesk",
    ball3: "Sněhová koule",
  };
  // nejčastější překážka podle jména (rampouch v lese i na pólu je jeden)
  function statTop(o, nm) {
    const sum = {};
    for (const k in o) {
      const q = nm ? nm[k] || k : k;
      sum[q] = (sum[q] || 0) + o[k];
    }
    let b = null;
    for (const k in sum) if (!b || sum[k] > b[1]) b = [k, sum[k]];
    return b;
  }
  // --- stav medailí + jednorázový převod
  let M12 = LS.get("xm-santa-med", null);
  if (!M12 || typeof M12 !== "object" || !M12.got) {
    const old = LS.get("xm-santa-bdg", null) || {};
    M12 = { v: 2, got: {}, clm: {} };
    // příběhová medaile, za kterou hráč odměnu už dostal (starý odznak), se rovnou označí jako vyzvednutá (bez nové odměny)
    for (const id of ["p1", "p2", "p3", "home"]) if (old[id]) M12.got[id] = M12.clm[id] = "old";
    try {
      for (const k of ["bdg", "k7ach"]) localStorage.removeItem("xm:" + SID + ":" + k);
    } catch (e) {}
    LS.set("xm-santa-med", M12);
  }
  if (!M12.clm) {
    // uložení z doby před vyzvedáváním (odměny se připisovaly hned): všechno splněné je už vyzvednuté
    M12.clm = {};
    for (const k in M12.got) M12.clm[k] = M12.got[k];
  }
  const medSave = () => LS.set("xm-santa-med", M12);
  // K53: vyplacené stupně drží server. Co server nezaplatil a nečeká ve frontě, jde znovu vyzvednout; co zaplatil (třeba na jiném
  // zařízení), je vyzvednuté. "old" = převzaté bez odměny, to se nevrací.
  PEN.onMed((paid, wait) => {
    let ch = false;
    for (const k in M12.clm) if (M12.clm[k] !== "old" && paid.indexOf(k) < 0 && wait.indexOf(k) < 0) delete M12.clm[k], (ch = true);
    for (const k of paid) if (!M12.clm[k]) (M12.clm[k] = k7Today()), (ch = true);
    if (!ch) return;
    medSave();
    setTimeout(featDot, 0);
  });
  // got = splněno (kosmetika, achHas), clm = odměna vyzvednutá. Medaile se počítá jako získaná až po vyzvednutí.
  const medGot = (k) => !!M12.got[k];
  const medClm = (k) => !!M12.clm[k];
  // K92: jen medaile, které hra zná (zrušené p1 až p3 zůstávají v uložení i na serveru, do počtu nepatří)
  const medCnt = () => Object.keys(M12.clm).filter((k) => MEDK[k] && medGot(k)).length;
  // stupně 4 a 5 umí zaplatit jen server s ceníkem K46 (peněženka hlásí ms = 5); starší je nechá čekat, nic nepropadne
  // K92: roky a výzvy (nv) platí jen server s ceníkem K92; starší by zaplatil staré částky (roky) nebo nic (výzvy, rok 6)
  const medPay = (m, i) => (i < 3 || i < PEN.medMax()) && (!m.nv || PEN.medV() >= 2);
  const medWait = () => MEDS.reduce((a, m) => a.concat(m.t.map((x, i) => (medPay(m, i) ? medKey(m, i) : "")).filter((k) => k && medGot(k) && !medClm(k))), []);
  // K46: nové prahy – stupeň, na který hráč podle nich ještě nemá, se odebere (jednou); vyzvednutá odměna zůstává (clm) a podruhé se neplatí
  function medConv() {
    if (M12.v < 2) {
      M12.v = 2;
      for (const m of MEDS) if (m.t.length > 1) m.t.forEach((x, i) => m.v(null) < x && delete M12.got[medKey(m, i)]);
    }
    // K92: medaile konců pasáží roku 1 skončily. Splněné a nevyzvednuté se vyplatí teď (jednou; server je v ceníku dál má),
    // vyzvednuté zůstanou v uložení jako zaplacené. Roky mají stará id, takže se nic nepřevádí a nic se neplatí dvakrát.
    if (M12.v < 3) {
      M12.v = 3;
      const ks = Object.keys(MED_OLD).filter((k) => medGot(k) && !medClm(k)),
        r = ks.reduce((a, k) => a + MED_OLD[k], 0);
      for (const k of ks) M12.clm[k] = k7Today();
      if (r) {
        bank += r;
        LS.set("xm-santa-bank", bank);
        PEN.ev({ k: "med", keys: ks, e: r });
        medOldR = r;
      }
    }
  }
  let medOldR = 0;
  // kolik stupňů řady má hráč (0–5)
  const medLv = (m) => m.t.filter((x, i) => medGot(medKey(m, i))).length;
  let medNew = [],
    medQ = {};
  // projde všechny medaile; nově splněné stupně přejdou do stavu „k vyzvednutí“ (dárky se nepřipíšou, vyzvedne si je hráč
  // v okně medailí – medClaim). Vrací součet odměn čekajících z této kontroly. silent = rovnou vyzvednuté bez odměny (načtený postup)
  function medCheck(L, silent) {
    let got = 0;
    medConv();
    const pred = Object.keys(K98.T).filter(medFlag); // K98
    for (const m of MEDS) {
      const v = m.v(L);
      m.t.forEach((x, i) => {
        const k = medKey(m, i);
        if (medGot(k) || v < x) return;
        M12.got[k] = silent ? "old" : k7Today();
        if (medClm(k)) return; // odměna už vyzvednutá podle dřívějších prahů
        if (silent) {
          M12.clm[k] = "old";
          return;
        }
        got += m.r[i];
        medNew.push({ k, n: m.n, tier: m.t.length > 1 ? i + 1 : 0, r: m.r[i], fly: !!medQ[k] });
      });
    }
    if (!silent && !L) for (const f in K98.T) if (pred.indexOf(f) < 0 && medFlag(f)) K98.ceka.push(f);
    medSave();
    return got;
  }
  // vyzvednutí odměny medaile id (všechny čekající stupně řady naráz); vrací připsané dárky, podruhé 0
  function medClaim(id) {
    const m = MEDS.find((q) => q.id === id);
    if (!m) return 0;
    let r = 0;
    const ks = [];
    m.t.forEach((x, i) => {
      const k = medKey(m, i);
      if (medGot(k) && !medClm(k) && medPay(m, i)) {
        M12.clm[k] = k7Today();
        r += m.r[i];
        ks.push(k);
      }
    });
    if (!r) return 0;
    medSave();
    bank += r;
    LS.set("xm-santa-bank", bank);
    PEN.ev({ k: "med", keys: ks, e: r }); // K30: server zaplatí každý stupeň jednou (částky ze svého ceníku)
    return r;
  }
  const medPend = (m) => m.t.reduce((a, x, i) => a + (medGot(medKey(m, i)) && !medClm(medKey(m, i)) && medPay(m, i) ? m.r[i] : 0), 0);
  // načtený kód uložení: splněné příběhové medaile jen označit (odměna už byla v původním zařízení)
  function medSilent() {
    for (const m of MEDS.filter((q) => q.id === "home")) if (m.v() >= 1 && !medClm(m.id)) M12.got[m.id] = M12.clm[m.id] = "old";
    medSave();
  }
  // K92: ch1 až ch3 (konce pasáží roku 1) už nejsou medaile, platí podle postupu
  const achHas = (id) => (/^ch[123]$/.test(id) ? pasU >= +id[2] : medGot(ACHMAP[id] || id));
  // K20: korunky = legendární stopa za 1. místo v týdnu (příznak ze serveru, N8)
  // K98: kdo kus získal za dřívější podmínku (medaile splněná do 27. 12. 2026), tomu zůstává napořád
  const M98 = { zombie: "yr2", goldSanta: "yr4" },
    M98D = "2026-12-27",
    m98Old = (f) => { const d = M98[f] && M12.got[M98[f]]; return !!d && (d === "old" || String(d) <= M98D); },
    vyzvy = () => MEDS.filter((m) => m.g === 2),
    vyzvySpl = () => vyzvy().filter((m) => medGot(m.id)).length;
  const medFlag = (f) => (f === "korunky" ? N8.korunky() : (f === "goldSanta" && vyzvySpl() === vyzvy().length) || m98Old(f) || (!!MEDF[f] && medGot(MEDF[f])));
  // K98: karta „je tvůj“ po letu, který postavu odemkl (Krampus má vlastní na konci roku 7, yFinCard)
  const K98 = { ceka: [], T: { zombie: ["zomb", "Zombík", "Odměna za rok 5."], goldSanta: ["santaZ", "Zlatý Santa", "Splnil jsi všech 8 výzev."] } };
  function k98Karta(f) {
    const q = K98.T[f],
      w = k7Win('<div class="ak-pzt">Nová postava</div><div class="yfk"><span></span><p><b>' + q[1] + ' je tvůj!</b> ' + q[2] + '</p></div><div class="yfb"><button class="ak-btn main">Nasadit</button><button class="ak-btn sec">Teď ne</button></div>', "in-w yfin");
    if (!w) return;
    w.querySelector(".yfk span").appendChild(k17Ava(q[0], null, 92, { d: 1 }));
    const [ano, ne] = w.querySelectorAll(".yfb .ak-btn");
    ano.addEventListener("click", (e) => {
      e.stopPropagation();
      if (has("char", q[0])) {
        sel.char = q[0];
        LS.set("xm-santa-sel3", sel);
      }
      w.remove();
    });
    ne.addEventListener("click", (e) => {
      e.stopPropagation();
      w.remove();
    });
  }
  function k98Ukaz() {
    if (K98.ceka.length && !ov.querySelector(".k7w")) k98Karta(K98.ceka.shift());
  }
  // --- za letu: když živý postup překročí stupeň, malá hláška v letu (stejná jako u splněné mise, s dárkem); připíše se po letu
  let medT = 0;
  function medFly(dt) {
    if (!FEAT.badges || !k7F || tScn || tJump || (medT += dt || 0) < 0.25) return;
    medT = 0;
    const L = { g: gifts + gbSum(), del: N.del, near: N.near, row: N.row };
    for (const m of MEDS) {
      if (!m.live) continue;
      const v = m.v(L);
      m.t.forEach((x, i) => {
        const k = medKey(m, i);
        if (v < x || medGot(k) || medQ[k]) return;
        medQ[k] = 1;
        k7Q.push({ txt: TXT12.nw + ": " + m.n + (m.t.length > 1 ? " – " + MEDT[i + 1] : ""), s: m.r[i], l: 2.4, med: 1 });
      });
    }
  }
  // ===================== K92: VÝZVY – měření za letu =====================
  // Platí jen v klasické hře (vrm jen v Rudém měsíci), nikdy v měřeném ani zkušebním letu (k7F tam není). Stav jednoho letu:
  // nic = bez gadgetu, Náskoku a Štítu; pOk = pasáž letěná od začátku (ne od záchytného bodu uprostřed, ne s Náskokem);
  // zOk totéž pro první úsek; g0 / n0 = dárky / těsné průlety na začátku pasáže / úseku; air = vteřiny od posledního dotyku země;
  // sp / gt = kolik dárků se v úseku objevilo / kolik jich hráč sebral (v92Gift z letu).
  let V92 = null;
  function v92Start() {
    const hd = !!ONE.head && tut >= 3 && !K21.fly;
    V92 = { nic: !gadSel[0] && !ONE.head && !ONE.sh, pas, pOk: t < 0.5 && !hd, g0: 0, z: zi, z0: zi, zOk: t % CHT < 0.5 && !hd, n0: 0, air: 0, sp: {}, gt: {}, yr0: yMode && !K21.fly && pas === 0 && t < 0.5 && !hd, fin: 0, mx: { air: 0, tes: 0, kom: 0, sp: [], pg: [] } };
  }
  function v92Got(id) {
    if (S12.vz[id]) return;
    S12.vz[id] = 1;
    statSave();
    const m = MEDS.find((q) => q.id === id);
    if (!m || medGot(id) || medQ[id]) return;
    medQ[id] = 1;
    k7Q.push({ txt: TXT12.nw + ": " + m.n, s: m.r[0], l: 2.4, med: 1 });
  }
  const v92Gift = (p) => V92 && (V92.gt[p.z] = (V92.gt[p.z] || 0) + 1);
  // konec pasáže (v roce 2+ přechod do další, jinak konec kapitoly nebo domov)
  function v92Pas(X) {
    X.mx.pg.push(X.pOk ? gifts - X.g0 : -1);
    if (X.pOk && gifts - X.g0 === 0) v92Got("vbez");
  }
  // volá k7Upd: každý snímek letu (dt > 0), při čekání nápovědy (dt = 0) a na konci letu (k7End)
  function v92Step(dt) {
    const X = V92;
    if (!X || !k7F) return;
    if (K21.fly) {
      if (k7F.t >= V92N.rm) v92Got("vrm");
      return;
    }
    if (R8.fly) return; // K93: v roce 8 (krajiny po 30 s) se výzvy neplní
    const end = passDone || won;
    if (zi !== X.z) {
      X.z = zi;
      X.n0 = N.near;
    }
    X.mx.tes = Math.max(X.mx.tes, N.near - X.n0);
    X.mx.kom = Math.max(X.mx.kom, k5.chS);
    if (N.near - X.n0 >= V92N.tes) v92Got("vtes");
    if (k5.chS >= V92N.kom) v92Got("vkom");
    // země: při Náskoku se nepočítá ani jedno
    if (dt && boostTo <= 0 && st === "play") {
      if (y < GROUND - 18.5) {
        X.air += dt;
        X.mx.air = Math.max(X.mx.air, X.air);
        if (X.air >= V92N.vzd) v92Got("vvzd");
      } else X.air = 0;
    }
    // dárky po úsecích: úsek se uzavře, až z něj na ploše nic nezbývá
    for (const p of prs)
      if (!p.v9) {
        p.v9 = 1;
        X.sp[p.z] = (X.sp[p.z] || 0) + 1;
      }
    for (const z in X.sp)
      if ((+z < zi || end) && !prs.some((p) => p.z === +z)) {
        X.mx.sp.push([+z, X.gt[z] || 0, X.sp[z]]);
        if ((X.gt[z] || 0) >= X.sp[z] && X.sp[z] >= V92N.ukl && (+z !== X.z0 || X.zOk) && boostTo <= 0) v92Got("vukl");
        delete X.sp[z];
        delete X.gt[z];
      }
    if (pas !== X.pas && !end) {
      v92Pas(X);
      X.pas = pas;
      X.pOk = true;
      X.g0 = gifts;
    }
    if (end && !X.fin) {
      X.fin = 1;
      v92Pas(X);
      if (won && usedRev === 0) {
        if (X.nic && X.pas === 3 && X.pOk) v92Got("vhol");
        if (X.yr0) v92Got("vdec");
      }
    }
  }
  const medStart = () => {
    v92Start();
    medQ = {};
    medT = 0;
    k12K = null;
    k12D = "";
  };
  // konec letu: připíše počítadla letu a zkontroluje medaile. Dárky za medaile se po letu nepřipisují (hráč si je vyzvedne),
  // die.bdg je proto vždy 0 (rozpis po letu sedí s pytlem)
  function medFin() {
    const K = die.k7,
      F = K && K.F;
    if (F) {
      const e = die.gEarn || 0;
      S12.fl++;
      S12.air += F.t;
      S12.lng = Math.max(S12.lng, F.t);
      S12.g += e;
      S12.gMx = Math.max(S12.gMx, e - (GB.bag || 0)); // K46: nejvíc v letu bez zdvojnásobení Pytlem navíc
      for (const [a, b] of [
        ["del", "delMx"],
        ["near", "nearMx"],
        ["row", "rowMx"],
      ]) {
        S12[a] += F[a] || 0;
        S12[b] = Math.max(S12[b], F[a] || 0);
      }
      S12.pu += F.pu || 0;
      S12.puMx = Math.max(S12.puMx || 0, F.pu || 0);
      // K14: zlaté dárky a bonusy mají i „nejvíc v letu“ (dřív jediné číslo spadlo do druhého sloupce)
      const gN = Math.round((GG.goldG || 0) / 50);
      S12.gold += gN;
      S12.goldMx = Math.max(S12.goldMx || 0, gN);
      for (const q of K.done) if (q.s >= 1 && q.s <= 3) S12.ms[q.s - 1]++;
      S12.rev += usedRev || 0;
      S12.chr[sel.char] = (S12.chr[sel.char] || 0) + 1;
      if (won) S12.win++;
      if (!won && !passDone && st === "dead" && k12D) S12.dth[k12D] = (S12.dth[k12D] || 0) + 1;
      statSave();
    }
    die.kd = won || passDone ? "" : k12D; // K97: do čeho let narazil (pro přehled hráčů)
    k12D = "";
    return medCheck(null, false);
  }
  // základ profilu pro ostatní hráče (pozdější server): jen to, co vidí všichni
  function statPublic() {
    const L = lvlGet(),
      S = streakGet(),
      ch = item("char", sel.char);
    return { name: GU.name || "", lvl: L.lvl, streak: S.n, best: Math.max(best, ybest), far: k12Far(), char: ch ? ch[1] : sel.char };
  }
  // 21. 12.: po dohrání příběhu „Santa je doma“ jen do prvního letu v roce 2; pak „Rok N · kapitola“, kam hráč v roce doletěl
  function k12Far() {
    if (pasU < 4) return ZN[Math.min(11, secU)];
    const N = Math.max(2, yr),
      f = k18Far(N);
    if (N === 2 && ycU === 0 && f <= 0) return TXT7.home;
    return tx2(TXT7.year, { n: N }) + " · " + PAS[Math.max(ycU >> 1, Math.min(3, Math.floor(f * 4)))].n;
  }
  function featFin() {
    if (FEAT.badges) {
      medFin();
      die.bdg = 0;
    }
  }
  // ===================== K12: okna Medaile a Statistiky (styl Arkáda, plocha 1280×720) =====================
  const TXT12 = {
    med: "Medaile",
    nw: "Nová medaile",
    take: "Vyzvednout",
    stat: "Statistiky",
    next: "Další",
    all: "Vše získáno",
    cek: "Odměna po aktualizaci hry",
    old: "Za dřívější medaile ti přibylo {n} dárků",
    page: "Strana",
    g: {
      fly: "Lety",
      prog: "Postup",
      col: "Sbírání",
      ms: "Mise a úroveň",
      shop: "Obchod",
      dth: "Pády",
    },
    sum: "celkem",
    one: "nejvíc v letu",
    none: "Zatím nic",
    times: "×",
  };
  // medaile v barvách palety podle stupně (0 = zamčená, 1 bronz, 2 stříbro, 3 zlato, 4 ametyst, 5 diamant).
  // Stupně 1–3 jsou kulaté; 4 = šestihranný fialový kámen, 5 = ledový krystal na zlaté záři (poznat i podle obrysu)
  const MEDC = [
    ["#27439A", "#1B3A96", "#16307F", "#2B5BE0", "#6E8CDB"],
    ["#F0303A", "#C81C28", "#9C2A1B", "#E0843A", "#FFFFFF"],
    ["#3D8BFF", "#2364D6", "#7F9BE4", "#D5E2FF", "#FFFFFF"],
    ["#F0303A", "#C81C28", "#C28400", "#FFD21F", "#FFFFFF"],
    ["#FFD21F", "#E09A00", "#6A1FB8", "#B05CFF", "#FFFFFF"],
    ["#3D8BFF", "#2364D6", "#2B86CC", "#D4F5FF", "#FFFFFF"],
  ];
  const K46STAR = '<path d="M24 21.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="#FFFFFF"/></svg>';
  const K12MED = (lv) => {
    const c = MEDC[lv];
    if (lv > 3) {
      const rb = '<svg class="ak-ic" viewBox="0 0 48 48"><path d="M13 2h9l3 14h-9z" fill="' + c[0] + '"/><path d="M35 2h-9l-3 14h9z" fill="' + c[1] + '"/>';
      if (lv === 4)
        return rb + '<path d="M24 17l13.5 7.2v14.6L24 47l-13.5-8.2V24.2z" fill="#6A1FB8"/><path d="M24 14l13.5 7.5v15L24 44l-13.5-7.5v-15z" fill="#B05CFF"/><path d="M24 14l13.5 7.5-4.2 2.6L24 19l-9.3 5.1-4.2-2.6z" fill="#DDB3FF"/><path d="M33.3 24.1l4.2-2.6v15l-4.2-2.6z" fill="#8E3BE6"/>' + K46STAR;
      return (
        rb +
        '<path d="M24 11l4.6 6.8 8-1.6.2 8.2 7.2 4-5.2 6.3 2.2 7.9-8.2.4L24 48l-8.8-5-8.2-.4 2.2-7.9L4 28.4l7.2-4 .2-8.2 8 1.6z" fill="#FFD21F"/>' +
        '<path d="M16 18h16l7 9.2L24 46 9 27.2z" fill="#2B86CC"/><path d="M16 16h16l7 9.2L24 43.5 9 25.2z" fill="#D4F5FF"/>' +
        '<path d="M9 25.2h9.2L24 43.5z" fill="#6FCBF5"/><path d="M39 25.2h-9.2L24 43.5z" fill="#3D8BFF"/><path d="M18.2 25.2h11.6L24 43.5z" fill="#A8E4FF"/><path d="M16 16l2.2 9.2L24 16l5.8 9.2L32 16z" fill="#FFFFFF"/></svg>'
      );
    }
    return (
      '<svg class="ak-ic" viewBox="0 0 48 48"><path d="M13 3h9l3 15h-9z" fill="' + c[0] + '"/><path d="M35 3h-9l-3 15h9z" fill="' + c[1] + '"/>' +
      '<circle cx="24" cy="31" r="14" fill="' + c[2] + '"/><circle cx="24" cy="29.5" r="12.5" fill="' + c[3] + '"/>' +
      '<path d="M24 21.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="' + c[4] + '"/></svg>'
    );
  };
  // starší jména (okno žebříčku a menu je ještě používají)
  const K8MED = (on) => K12MED(on ? 3 : 0);
  const BDI = K12MED(3);
  const TXT8 = { bdg: TXT12.med, lb: "Žebříček", all: "Celkem", day: "Dnes", load: "Načítám…", none: "Žebříček není dostupný.", guest: "Do žebříčku se dostaneš s účtem.", err: "Žebříček se nepodařilo načíst.", empty: "Zatím nikdo. Buď první.", emptyDay: "Dnes ještě nikdo nehrál. Buď první." };
  // karta jedné medaile: příběhová (jeden stupeň) nebo řada (tři kolečka, pruh postupu, odměna dalšího stupně)
  function medCard(m) {
    const lv = medLv(m),
      n = m.t.length,
      pend = medPend(m),
      done = lv >= n && !pend,
      v = Math.max(0, m.v(null)),
      // čeká-li stupeň na vyzvednutí, karta ukáže jeho podmínku (ne až další stupeň)
      pi = pend ? m.t.findIndex((q, i) => !medClm(medKey(m, i))) : -1,
      x = m.t[pi >= 0 ? pi : Math.min(lv, n - 1)],
      d = typeof m.d === "function" ? m.d(x) : m.d;
    // K92: splněná medaile, kterou starší server neumí zaplatit (medPay), není „získaná“: čeká s poznámkou
    const cek = n === 1 && lv === 1 && !pend && !medClm(m.id);
    let h = '<div class="k12c' + (done && !cek ? " on" : "") + (pend ? " cl" : "") + (n > 1 ? " ser" : "") + (d.length > 40 ? " l2" : "") + '" data-m="' + m.id + '">' + K12MED(n > 1 ? lv : lv ? 3 : 0) + '<div class="k12t"><div class="k12n"><b>' + m.n + "</b>";
    if (n > 1) {
      h += '<span class="k12d">';
      for (let i = 0; i < n; i++) h += '<i class="t' + (i + 1) + (i < lv ? " on" : "") + '"></i>';
      h += "</span>";
    }
    h += '</div><span class="k12q">' + d + "</span>";
    const rw = cek ? '<em class="k12r k12ce">' + TXT12.cek + "</em>" : '<em class="k12r">' + (done ? ai("check") : "") + "+" + akN(m.r[done ? n - 1 : Math.min(lv, n - 1)]) + ai(done ? "gift" : "giftw") + "</em>";
    if (pend) h += '<div class="k12p"><button class="k12take" data-m="' + m.id + '">' + TXT12.take + " +" + akN(pend) + ai("giftw") + "</button></div>";
    else if (n > 1 && !done && lv < n) h += '<div class="k12p"><span class="ak-bar"><i style="width:' + Math.round(Math.min(1, v / x) * 100) + '%"></i></span><span class="k12v">' + akN(Math.min(v, x)) + " / " + akN(x) + "</span>" + rw + "</div>";
    else h += '<div class="k12p">' + (n > 1 ? '<span class="k12v k12all">' + TXT12.all + "</span>" : "") + rw + "</div>";
    return h + "</div></div>";
  }
  // K92: popis medaile, který se nevejde na jeden řádek, dostane dva (třída l2); tři tečky se nikdy neukážou
  function k92Fit(root) {
    root.querySelectorAll(".k12c:not(.l2) .k12q").forEach((q) => q.scrollWidth > q.clientWidth + 1 && q.closest(".k12c").classList.add("l2"));
  }
  // stránkované okno (medaile i statistiky): pages = pole HTML stran, šipky + tečky + přejetí prstem
  function k12Pager(w, pages, i0) {
    let i = i0 || 0;
    const body = w.querySelector(".k12b"),
      dots = w.querySelector(".k12dots"),
      pv = w.querySelector(".k12pv"),
      nx = w.querySelector(".k12nx");
    const go = (j) => {
      i = Math.max(0, Math.min(pages.length - 1, j));
      body.innerHTML = pages[i];
      k92Fit(body);
      if (dots) dots.innerHTML = pages.map((p, k) => '<i class="' + (k === i ? "on" : "") + '"></i>').join("");
      if (pv) pv.disabled = i === 0;
      if (nx) nx.disabled = i === pages.length - 1;
      w.dataset.pg = i;
    };
    for (const [b, d] of [
      [pv, -1],
      [nx, 1],
    ])
      if (b)
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          go(i + d);
        });
    let sx = null;
    body.addEventListener("pointerdown", (e) => (sx = [e.clientX, e.clientY]));
    body.addEventListener("pointerup", (e) => {
      if (!sx) return;
      // přejetí ve směru delší strany plochy (otočený telefon: plocha je otočená, proto obě osy)
      const dx = e.clientX - sx[0],
        dy = e.clientY - sx[1],
        rot = !!document.querySelector(".rot"),
        q = rot ? dy : -dx;
      sx = null;
      if (Math.abs(q) > 50 && Math.abs(q) > Math.abs(rot ? dx : dy)) go(i + (q > 0 ? 1 : -1));
    });
    go(i);
    go.pages = pages;
    return go;
  }
  const k12Head = (ic, t, extra) =>
    '<div class="k12h">' + ic + '<span class="k12hn">' + t + "</span>" + (extra || "") + '<span class="k12sp"></span><button class="k12pv k12arr" aria-label="Předchozí">' + ai("back") + '</button><span class="k12dots"></span><button class="k12nx k12arr" aria-label="Další">' + ai("back") + "</button></div>";
  // ===================== K14: vyzvednutí medaile – jiskry na kartě a dárky do počitadla konta v hlavičce okna =====================
  const k14BkH = () => '<span class="k14bk" id="k14bk">' + ai("bag") + "<b>" + akN(bank) + "</b></span>";
  // nejvyšší stupeň, který právě čeká na vyzvednutí (1–5; příběhová medaile = 3 = zlatá)
  function k14Tier(m) {
    if (m.t.length < 2) return 3;
    let t = 1;
    m.t.forEach((x, i) => {
      if (medGot(medKey(m, i)) && !medClm(medKey(m, i)) && medPay(m, i)) t = i + 1;
    });
    return t;
  }
  // poloha prvku v souřadnicích plochy root (platí i v otočené ploše)
  function k14Pos(root, el, ax, ay) {
    let x = el.offsetWidth * ax,
      y = el.offsetHeight * ay;
    while (el && el !== root) {
      x += el.offsetLeft;
      y += el.offsetTop;
      el = el.offsetParent;
    }
    return [x, y];
  }
  function k14Claim(root, w, card, btn, r, tier) {
    const bk = w.querySelector("#k14bk"),
      col = MEDC[tier] || MEDC[3],
      [cx, cy] = k14Pos(root, card, 0.12, 0.45);
    // jiskry z medaile na kartě
    for (let i = 0; i < (isLowFx() ? 6 : 12); i++) {
      const e = document.createElement("i"),
        a = (i / 12) * 6.283 + Math.random() * 0.4,
        d = 80 + Math.random() * 60;
      e.className = "k14sp";
      e.style.cssText = "left:" + cx.toFixed(0) + "px;top:" + cy.toFixed(0) + "px;background:" + [col[2], col[3], col[1]][i % 3] + ";--x:" + (Math.cos(a) * d).toFixed(0) + "px;--y:" + (Math.sin(a) * d).toFixed(0) + "px";
      root.appendChild(e);
      setTimeout(() => e.remove(), 850);
    }
    if (!bk) return;
    const nb = bk.querySelector("b"),
      k = Math.max(6, Math.min(16, Math.round(r / 50))),
      v0 = bank - r;
    let got = 0,
      arr = 0;
    nb.textContent = akN(v0);
    flyIc(root, btn, 0.5, 0.5, bk, k, 220, "gift", () => {
      arr++;
      got = Math.round((r * arr) / k);
      if (!nb.isConnected) return;
      nb.textContent = akN(v0 + got);
      bk.classList.remove("bump");
      void bk.offsetWidth;
      bk.classList.add("bump");
    }, "k14mf");
  }
  function bdgOpen(pg) {
    const n = medCnt(),
      w = k7Win(k12Head(K12MED(3), TXT12.med, '<b class="k12hk">' + n + "<i>/" + MEDN + "</i></b>" + k14BkH()) + '<div class="k12b"></div>', "k8bdg k12w k12m");
    if (!w) return;
    // K92: strana 1 roky (vždy v pořadí 1 až 7), strana 2 výzvy, strany 3 a 4 řady se stupni. Uvnitř výzev a řad platí pořadí K90:
    // k vyzvednutí, rozdělané, hotové nakonec. Otevře se strana, kde něco čeká na vyzvednutí.
    const pr = (m) => (medPend(m) ? 0 : medLv(m) >= m.t.length ? 2 : 1),
      srt = (L) => L.map((m, i) => [pr(m), i, m]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((q) => q[2]),
      S = srt(MEDS.filter((m) => !m.g)),
      P = [MEDS.filter((m) => m.g === 1), srt(MEDS.filter((m) => m.g === 2)), S.slice(0, 5), S.slice(5)];
    if (pg == null) pg = Math.max(0, P.findIndex((q) => q.some((m) => medPend(m))));
    const go = k12Pager(w, P.map((q) => '<div class="k12g">' + q.map(medCard).join("") + "</div>"), pg);
    // vyzvednutí: dárky letí do Obchodu (číslo SK), karta přejde do stavu „získáno“; dvojí klepnutí nic nezdvojí
    w.querySelector(".k12b").addEventListener("click", (e) => {
      const b = e.target.closest(".k12take");
      if (!b) return;
      e.stopPropagation();
      if (b.disabled) return;
      b.disabled = true;
      const id = b.dataset.m,
        m0 = MEDS.find((q) => q.id === id),
        tr = m0 ? k14Tier(m0) : 3,
        r = medClaim(id);
      if (!r) return;
      SFX.play("claim");
      const m = MEDS.find((q) => q.id === id),
        c = b.closest(".k12c"),
        root = ov.querySelector(".ak-st");
      c.classList.add("pop");
      // K14: oslava na kartě (jiskry v barvě stupně), dárky vyletí z tlačítka do počitadla konta v hlavičce okna
      // (okno leží nad Obchodem, proto dřívější let do Obchodu nebyl vidět); číslo na Obchodu se srovná hned
      if (root) k14Claim(root, w, c, b, r, tr);
      SK.set(bank);
      setTimeout(() => {
        SK.set(bank);
        if (!c.isConnected) return;
        c.outerHTML = medCard(m);
        k92Fit(w);
        const hk = w.querySelector(".k12hk");
        if (hk) hk.innerHTML = medCnt() + "<i>/" + MEDN + "</i>";
        P.forEach((q, i) => (go.pages[i] = '<div class="k12g">' + q.map(medCard).join("") + "</div>"));
        featDot();
      }, 700);
    });
  }
  // tečka na tlačítku medailí = aspoň jedna medaile čeká na vyzvednutí; číslo = vyzvednuté / 54 stupňů
  function featDot() {
    const b = document.getElementById("bdgB");
    if (!b) return;
    const d = b.querySelector(".ak-dot"),
      w = medWait().length > 0;
    if (d && !w) d.remove();
    if (!d && w) b.insertAdjacentHTML("beforeend", '<i class="ak-dot"></i>');
    const n = b.querySelector("b");
    if (n) n.textContent = medCnt() + "/" + MEDN;
  }
  const fmtT = (s) => {
    s = Math.round(s || 0);
    const h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60);
    return h ? h + " h " + m + " min" : m ? m + " min " + (s % 60) + " s" : s + " s";
  };
  // okno Statistiky (jen pro hráče samotného): 2 strany po dvou sloupcích skupin
  function statPages() {
    const S = S12,
      L = lvlGet(),
      row = (a, b, c) => '<div class="k12sr"><span>' + a + "</span><b>" + N8.mk(a, 0) + b + "</b>" + (c != null ? "<b>" + N8.mk(a, 1) + c + "</b>" : "") + "</div>",
      grp = (t, body, cls) => '<div class="k12gr ' + (cls || "") + '"><div class="k12gt">' + t + "</div>" + body + "</div>";
    const ch = statTop(S.chr),
      chN = ch ? (item("char", ch[0]) || [0, ch[0]])[1] : "–",
      dth = statTop(S.dth, DTHN),
      PZ = postupSc(postupMy()); // K41
    const p1 =
      '<div class="k12sc">' +
      grp(TXT12.g.fly, row("Počet letů", akN(S.fl)) + row("Celkem ve vzduchu", fmtT(S.air)) + row("Nejdelší let", fmtT(S.lng)) + row("Průměrný let", fmtT(S.fl ? S.air / S.fl : 0))) +
      grp(
        TXT12.g.prog,
        row("Nejdál", PZ ? pzH(PZ, "pzS") : k12Far()) + row("Dohraná hra", akN(S.win) + TXT12.times) + row("Nejvyšší rok", pasU >= 4 ? tx2(TXT7.year, { n: Math.max(2, yr) }) : "–"),
      ) +
      "</div>" +
      '<div class="k12sc">' +
      grp(
        TXT12.g.col,
        '<div class="k12sr k12sh"><span></span><b>' + TXT12.sum + "</b><b>" + TXT12.one.replace(" v ", "<br>v ") + "</b></div>" +
          row("Dárky", akN(S.g), akN(S.gMx)) +
          row("Komíny", akN(S.del), akN(S.delMx)) +
          row("Těsné průlety", akN(S.near), akN(S.nearMx)) +
          row("Celé řady", akN(S.row), akN(S.rowMx)) +
          row("Zlaté dárky", akN(S.gold), akN(S.goldMx || 0)) +
          row("Sebrané bonusy", akN(S.pu), akN(S.puMx || 0)),
        "k12w2",
      ) +
      "</div>";
    const p2 =
      '<div class="k12sc">' +
      grp(
        TXT12.g.ms,
        row("Lehké mise", akN(S.ms[0])) + row("Střední mise", akN(S.ms[1])) + row("Těžké mise", akN(S.ms[2])) + row("Mise dne", akN(K7M.dmN || 0)) + row("Hvězdy celkem", akN(K7L.tot || 0)) + row("Nejdelší série", akN(Math.max(K7Y.best || 0, streakGet().n)) + " " + k7Pl(Math.max(K7Y.best || 0, streakGet().n), TXT7.days)),
      ) +
      "</div>" +
      '<div class="k12sc">' +
      grp(TXT12.g.shop, row("Utracené dárky", akN(S.spent)) + row("Druhé šance", akN(S.rev)) + row(TXT7.char, (item("char", sel.char) || [0, "–"])[1]) + row("Nejčastější postava", chN)) +
      grp(TXT12.g.dth, dth ? '<div class="k12dth"><b>' + dth[0] + "</b><em>" + akN(dth[1]) + TXT12.times + "</em></div>" : row(TXT12.none, "")) +
      "</div>";
    return ['<div class="k12st">' + p1 + "</div>", '<div class="k12st">' + p2 + "</div>"];
  }
  function statOpen(pg) {
    const w = k7Win('<button class="k12bk k12arr" aria-label="Zpět">' + ai("back") + "</button>" + k12Head(ai("trophy"), TXT12.stat) + '<div class="k12b"></div>', "k12w k12s");
    if (!w) return;
    k12Pager(w, statPages(), pg || 0);
    w.querySelector(".k12bk").addEventListener("click", (e) => {
      e.stopPropagation();
      k7CardOpen();
    });
  }
