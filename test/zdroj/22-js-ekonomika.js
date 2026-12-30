  // ---------- KROK 4: ekonomika. Vylepšení (EF, UPG) a texty (TXT4) jsou nahoře u vylepšení, gadgety výš (GAD, gad…).
  // Tady: postupné odemykání unl(), věci na jeden let (ONE, one…), měřič bonusu, cennější dárky, druhá šance,
  // výbuch bomby a upuštěný pytel. Ze start(), hit(), fin(), step() a HUD sem vedou jen krátká volání.
  const GADK = {
    cap: 12, // magnetická čepice: nejméně tolik s magnetu na začátku úseku
    bag2: 1, // pytel navíc: o tolik víc dárků z letu (1 = dvojnásobek); K88: jen dokud pytel neupustíš
    coat: 0.8, // péřová bunda: násobek gravitace při puštění
    star: 5, // vánoční hvězda: násobek dárků za komín
    glove: 5, // teplé rukavice: násobek dárků za těsný průlet
  };
  const k4Fall = () => (gadFx("coat") ? GADK.coat : 1);
  let nFl = +LS.get("xm-santa-fl", 0) || 0;
  // >>> K63 – POSTUPNÉ ODEMYKÁNÍ. ODK = kroky v pevném pořadí: sec = kolik úseků příběhu musí být hotových, fl = nejpozději po kolika letech
  // (pojistka pro slabší hráče, hráči se neříká). V menu je vidět jen nejbližší zamčený krok (odNx) se zámkem a větou l, další jsou skryté.
  // Po letu oslava „Odemčeno: …“ (i víc věcí naráz), v menu bublina b jen u nejnovější věci, ostatní nové mají tečku, dokud je hráč neotevře.
  // Kdo hraje déle, má při prvním spuštění odemčeno podle postupu, bez bublin a teček.
  // Uloženo xm-santa-odk = { l: kolik kroků, f: počet letů při uložení, b: čekající bublina, n: věci s tečkou }.
  const ODK = [
    { id: "obchod", fl: 1, n: "Obchod", l: "Odemkne se po prvním letu", b: "Za dárky z letů si tu vylepšíš výbavu.", at: "#shopO" },
    { id: "mise", fl: 5, n: "Mise", l: "Odemknou se po 5. letu", b: "Splň úkol a získej hvězdy na novou úroveň.", at: "#misB" },
    { id: "postavy", sec: 2, fl: 12, n: "Postavy", l: "Odemknou se za Vesnicí", b: "Klepni na Santu a vyber si, kdo poletí. Každý den je jedna věc ve slevě.", at: ".mnHt" },
    { id: "rm", sec: 3, fl: 20, n: "Rudý měsíc", l: "Odemkne se za Vánicí", b: "Leť, co nejdál to jde, a poměř se s ostatními.", at: "#k21C" },
    { id: "naskok", sec: 4, fl: 28, n: "Náskok a Štít", l: "Odemknou se za Předměstím", b: "Kup si pomoc na příští let.", at: "[data-one=head]" },
    { id: "gadgety", sec: 5, fl: 40, n: "Gadgety", l: "Odemknou se za Centrem", b: "V obchodě si pořídíš věc, která ti pomůže v každém letu.", at: "[data-gs]" },
  ];
  let OD = null;
  function odCil() {
    let n = 0;
    ODK.forEach((q, i) => {
      if (nFl >= q.fl || (q.sec && secU >= q.sec) || yr >= 2 || (i === 0 && (best > 0 || secU > 0)) || (q.id === "gadgety" && gadOwn.length) || (q.id === "postavy" && own.some((x) => x.slice(0, 2) !== "v:"))) n = i + 1;
    });
    return n;
  }
  const odUloz = () => LS.set("xm-santa-odk", { l: OD.l, f: OD.f, b: OD.b, n: OD.n });
  function od() {
    if (OD) return OD;
    const u = LS.get("xm-santa-odk", null);
    // chybí, nebo postup přišel z jiného zařízení (nesedí počet letů) → rovnou podle postupu, bez bublin
    OD = u && u.f === nFl ? { l: Math.max(0, Math.min(ODK.length, +u.l || 0)), f: nFl, b: u.b || "", n: u.n || [] } : { l: odCil(), f: nFl, b: "", n: [] };
    odUloz();
    return OD;
  }
  const odNx = () => ODK[od().l] || null,
    odTx = (id) => ODK.find((q) => q.id === id).l,
    odSet = () => ((OD = { l: odCil(), f: nFl, b: "", n: [] }), odUloz()); // jen háčky __t (skok v postupu bez letů)
  // konec letu: co všechno se jím odemklo (jména v pořadí kroků); bublina patří nejnovější věci
  function odStep() {
    const o = od(),
      c = odCil(),
      N = ODK.slice(o.l, c);
    if (!N.length) return N;
    if (o.b) o.n.push(o.b);
    N.slice(0, -1).forEach((q) => o.n.push(q.id));
    o.b = N[N.length - 1].id;
    o.l = c;
    odUloz();
    return N;
  }
  // Menu, obchod i Znovu se ptají jen tady.
  function unl() {
    const l = od().l;
    return { shop: l > 0, mise: l > 1, chars: l > 2, rm: l > 3, one: l > 4, gad: l > 5 };
  }
  // místo prvku v ploše 1280×720 (z rozložení, ne z obrazovky – platí i pro hru otočenou na výšku)
  function stBox(root, el) {
    let l = 0,
      t0 = 0;
    for (let e = el; e && e !== root; e = e.offsetParent) {
      const m = new DOMMatrixReadOnly(getComputedStyle(e).transform);
      l += e.offsetLeft + m.m41;
      t0 += e.offsetTop + m.m42;
    }
    return { l, t: t0, w: el.offsetWidth, h: el.offsetHeight };
  }
  // bublina „Odemčeno“ u nového prvku; zmizí klepnutím kamkoli (klepnutí přitom normálně platí). V menu jí na tu chvíli ustoupí postranní
  // karta, takže nezakryje žádné tlačítko. Výbava leží pod Hrát, kam se bublina nevejde: v menu proto ukazuje na Obchod, kde se kupuje.
  function odBub(root, q, at) {
    const el = root.querySelector(at);
    if (!el || root.querySelector(".odb")) return false;
    root.insertAdjacentHTML("beforeend", '<div class="odb" role="status"><small>Odemčeno</small><b>' + q.n + "</b><span>" + q.b + "</span><i></i></div>");
    const e = root.lastElementChild,
      B = stBox(root, el),
      cx = B.l + B.w / 2,
      W = 330;
    if (at === ".mnHt") {
      e.classList.add("lf");
      e.style.left = "826px";
      e.style.top = "250px";
      root.classList.add("odr");
    } else {
      // v menu mimo sloupec s tlačítkem Hrát (420–860)
      const x = Math.max(root.classList.contains("mn") && cx > 640 ? 872 : 24, Math.min(root.classList.contains("mn") ? 1280 - 24 - W : 66, cx - W / 2)); // po letu vlevo od Znovu
      e.style.left = x + "px";
      e.style.top = B.t - e.offsetHeight - (root.classList.contains("mn") ? 42 : 26) + "px";
      e.lastElementChild.style.left = cx - x - 17 + "px";
      root.classList.add(cx > 640 ? "odr" : "odl");
    }
    el.classList.add("odh");
    root.addEventListener(
      "pointerdown",
      () => {
        e.remove();
        el.classList.remove("odh");
        root.classList.remove("odr", "odl");
      },
      { capture: true, once: true },
    );
    return true;
  }
  function odMenu() {
    const o = od(),
      root = ov.querySelector(".ak-menu.mn");
    if (!root) return;
    // tečky „nové“; zmizí prvním klepnutím na danou věc
    for (const id of o.n.slice()) {
      const e = root.querySelector(ODK.find((q) => q.id === id).at);
      if (!e) continue;
      e.insertAdjacentHTML("beforeend", '<i class="odt" aria-label="nové"></i>');
      const f = () => {
        const i = o.n.indexOf(id);
        if (i >= 0) o.n.splice(i, 1);
        odUloz();
        e.querySelectorAll(".odt").forEach((x) => x.remove());
      };
      (id === "postavy" ? root.querySelector(".ak-hero") : e).addEventListener("click", f, { capture: true });
    }
    if (!o.b) return;
    const q = ODK.find((x) => x.id === o.b);
    o.b = "";
    odUloz();
    odBub(root, q, q.id === "naskok" || q.id === "gadgety" ? "#shopO" : q.at);
  }
  // <<< K63
  // --- věci na jeden let: kupují se před startem, platí pro příští let a tím letem se spotřebují
  const ONEP = { head: 80, sh: [120, 500] }; // K25: dřív 60 a [80, 400]
  let ONE = Object.assign({ head: 0, sh: 0 }, LS.get("xm-santa-one", null) || {});
  const shBlock = () => gadFx("bomb") || gadFx("bag2");
  const oneSave = () => {
    LS.set("xm-santa-one", ONE);
    LS.set("xm-santa-bank", bank);
  };
  // stav věci: n = koupeno pro příští let, max, price = cena dalšího kusu, lock = text podmínky (prázdný = jde koupit)
  function oneInfo(k) {
    const u = unl(),
      n = ONE[k] || 0,
      max = k === "head" ? 1 : 2,
      price = k === "head" ? ONEP.head : ONEP.sh[Math.min(1, n)];
    let lock = "";
    if (!u.one) lock = odTx("naskok");
    else if (yPick && yFin() && yOld === 8) lock = "V tajném roce 8 neplatí"; // K93
    else if (k === "sh" && shBlock()) lock = TXT4.noShield;
    else if (k === "sh" && n === 1 && secU < 6) lock = TXT4.lockCh3;
    return { n, max, price, lock, can: !lock && n < max && bank >= price };
  }
  function oneBuy(k) {
    const i = oneInfo(k);
    if (!i.can) return false;
    bank -= i.price;
    statSpend(i.price);
    ONE[k] = i.n + 1;
    oneSave();
    PEN.buy("one", k);
    return true;
  }
  // vrácení ještě nepoužité věci (omyl v menu): dárky se vrátí celé
  function oneBack(k) {
    if (!(ONE[k] > 0)) return false;
    ONE[k]--;
    bank += k === "head" ? ONEP.head : ONEP.sh[Math.min(1, ONE[k])];
    statSpend(-(k === "head" ? ONEP.head : ONEP.sh[Math.min(1, ONE[k])]));
    oneSave();
    PEN.buy("vratit", k);
    return true;
  }
  // >>> K30 – DÁRKY A NÁKUPY PŘES SERVER (21. 12.). Přihlášený hráč (N8.can) má dárky, koupené kusy, gadgety, úrovně
  // vylepšení a věci na let na serveru (nr_penize, test/server/nr8_server.sql). Hra počítá a ukazuje všechno jako dřív
  // (dárky hned po letu, nákup hned v obchodě), server to potvrdí na pozadí a jeho stav vyhrává: PEN.apply → sync přepíše
  // bank, upl, own, gadOwn, ONE a colC. Lety, denní dárek a medaile, které server ještě nepotvrdil, čekají ve frontě
  // xm-santa-penq (i bez internetu, posílá PEN.flush); bank = W.d + součet fronty. Nákupy jen online (PEN.open), bez
  // připojení je obchod zavřený. Host / test / server bez nr_pen_* (S.pen === false): místní ekonomika beze změny.
  const TXT30 = {
    shopH: "Obchod potřebuje internet",
    shopL: "Nákupy a vylepšení jdou jen s připojením. Létat můžeš dál – dárky z letů se připíšou, až budeš zase online.",
    slot: "Náskok a štít jdou koupit jen s připojením.",
    cap: "Z letů bez připojení se za den připíše nejvýš {n} dárků. Zbylých {m} se nepřipsalo.",
    // K53: server medaili (zatím) neuznal; odměna se vrátí mezi čekající
    medN: "Medaile „{n}“ čeká: server zatím zná jen {ma} z {ch}. Nic nepropadá.",
    med0: "Medaile „{n}“ čeká: server zatím nemá všechny tvoje lety. Nic nepropadá.",
    medK: "Medaile „{n}“ čeká, než učitel zkontroluje tvoje lety. Nic nepropadá.",
  };
  // pevné odměny konce kapitoly / cesty / roku (fin); server je zná ze svého ceníku (nr_pen_cenik → cil)
  const PENC = { kap: 250, domov: 1000, rok: 1500 };
  const PEN = (() => {
    let W = LS.get("xm-santa-pen", null),
      Q = (LS.get("xm-santa-penq", []) || []).filter((q) => q && q.cid),
      busy = 0,
      fl = null,
      fP = null,
      chain = Promise.resolve(),
      msg = "",
      medSync = null,
      stT = 0;
    for (const q of Q) q.live = false;
    const S = () => N8.st();
    // ekonomika serveru: přihlášený hráč, server s peněženkou (nebo zatím neznámo – pak raději zavřeno než podvod)
    const srv = () => N8.can() && S().pen !== false;
    const live = () => srv() && S().pen === true && !S().penErr && navigator.onLine !== false;
    const open = () => !srv() || live();
    // K46: kolik stupňů medailí server zaplatí (starší server ms nehlásí = 3; místní ekonomika 5)
    const medMax = () => (srv() ? (W && W.ms) || 3 : 5);
    // K92: verze ceníku medailí na serveru (2 = jedna medaile za rok s novými odměnami + výzvy); starší server mv nehlásí = 1
    const medV = () => (srv() ? (W && W.mv) || 1 : 2);
    let mm = 0;
    const pend = () => Q.reduce((a, q) => a + (q.e || 0), 0);
    const saveQ = () => LS.set("xm-santa-penq", Q.map((q) => Object.assign({}, q, { live: undefined })));
    const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    const DEF = { char: "santa", rocket: "rk", trail: "fire" };
    // zapíše stav serveru do hry (za letu a během nákupu počká)
    function sync() {
      if (!W || !srv() || busy || fl) return;
      if (medSync && W.med) medSync(W.med, Q.reduce((a, q) => a.concat(q.k === "med" ? q.keys : []), []));
      const b0 = bank;
      bank = Math.max(0, W.d + pend());
      upl = Object.assign({}, W.up || {});
      gadOwn = (W.gad || []).slice();
      gadSel = gadSel.filter((q) => gadOwn.indexOf(q) >= 0);
      ONE = { head: (W.one && W.one.head) | 0, sh: (W.one && W.one.sh) | 0 };
      // kusy za výkon a zdarma drží hra sama (podle medailí), koupené jen ze serveru
      const keep = own.filter((e) => {
        const p = e.split(":"),
          it = SHOP[p[0]] && SHOP[p[0]][1].find((x) => x[0] === p[1]),
          m = (it && it[5]) || {};
        return !!it && (!!m.ach || (it[3] === 0 && !m.old));
      });
      own = keep.concat((W.own || []).filter((e) => keep.indexOf(e) < 0));
      colC = W.col | 0;
      for (const c in DEF) if (!has(c, sel[c])) sel[c] = DEF[c];
      LS.set("xm-santa-bank", bank);
      LS.set("xm-santa-up", upl);
      LS.set("xm-santa-gad", gadOwn);
      LS.set("xm-santa-gsel", gadSel);
      LS.set("xm-santa-one", ONE);
      LS.set("xm-santa-own3", own);
      LS.set("xm-santa-sel3", sel);
      LS.set("xm-santa-col", colC);
      if (bank !== b0) {
        const sn = document.getElementById("sackN");
        if (sn && performance.now() > (SK.let || 0)) SK.set(bank); // K69: během letu dárků počítá SK
        const sb2 = document.querySelector("#shBal b");
        if (sb2) sb2.textContent = bank;
        try { akSlpNo(); } catch (e) {}
        if (sb2 && document.querySelector(".dil")) showShop(); // K74: „Chybí N“ a žlutá tlačítka podle nového stavu
      }
    }
    function apply(w) {
      if (!w || typeof w !== "object" || w.d == null) return;
      W = { d: +w.d || 0, own: w.own || [], gad: w.gad || [], up: w.up || {}, one: w.one || {}, col: w.col | 0, ms: w.ms | 0, kv: w.kv | 0, mv: w.mv | 0, med: Array.isArray(w.med) ? w.med : null };
      LS.set("xm-santa-pen", W);
      if (medMax() + 10 * medV() !== mm) mm = medMax() + 10 * medV(), setTimeout(featDot, 0); // stupně 4 a 5 teď jdou (nejdou) vyzvednout
      S().pen = true;
      S().penErr = false;
      sync();
    }
    // odpověď serveru na jednu položku fronty (let, denní dárek, medaile)
    function done(cid, r) {
      const q = Q.find((x) => x.cid === cid);
      Q = Q.filter((x) => x.cid !== cid);
      saveQ();
      if (r && q && q.k === "let" && r.odmitnuto > 0 && r.off) msg = TXT30.cap.replace("{n}", akN(r.strop || 0)).replace("{m}", akN(r.odmitnuto));
      // K53: nesplněné stupně medailí server neproplatí, vrátí se mezi čekající (srovná je medSync ve sync)
      if (r && r.ne && r.ne.length) {
        const n = r.ne[r.ne.length - 1],
          m = MEDS.find((x) => x.id === n.k || x.id === n.k.slice(0, -1)) || {};
        msg = (r.kar > 0 ? TXT30.medK : /^(gt|ch|nr|rw|g1|fl)\d$/.test(n.k) ? TXT30.medN : TXT30.med0).replace("{n}", m.n || "").replace("{ma}", akN(n.ma || 0)).replace("{ch}", akN(n.chce || 0));
      }
      if (r && r.pen) apply(r.pen);
      else sync();
      note();
      if (q && q.k === "let" && Q.length) setTimeout(flush, 0); // medaile čekala na konec letu
    }
    function note() {
      if (!msg || !document.querySelector(".ak-st")) return;
      N8.say(msg, 5200);
      msg = "";
    }
    // fronta → server, jedna položka po druhé (let bez potvrzení online, denní dárek, medaile)
    function flush() {
      if (fP) return fP;
      if (!srv() || S().pen !== true || navigator.onLine === false) return Promise.resolve();
      if (S().penErr) {
        // po výpadku nejdřív stav serveru (když projde, obchod se zase otevře)
        fP = N8.rpc("nr_pen_stav")
          .then((r) => {
            fP = null;
            stT = performance.now();
            apply(r && r.pen);
            return S().penErr ? null : flush();
          })
          .catch(() => (fP = null));
        return fP;
      }
      // K53: medaile až po letu, který se právě zapisuje (server ho k ověření potřebuje)
      const q = Q.find((x) => !x.live && !(x.k === "med" && Q.some((y) => y.live)));
      if (!q) {
        // stav jednou za minutu (vyčistí i penErr po výpadku)
        if (performance.now() - stT > 60000 || !stT) {
          stT = performance.now();
          return N8.rpc("nr_pen_stav").then((r) => apply(r && r.pen)).catch(() => {});
        }
        return Promise.resolve();
      }
      const a =
        q.k === "let"
          ? N8.rpc("nr_pen_let_off", { p_e: Object.assign({ cid: q.cid, let: q.id || null, den: q.den, dur: q.dur, rm: !!q.rm, ear: q.ear }, q.sum ? { sum: q.sum } : {}, q.pos ? { yr: q.pos[0], p0: q.pos[1], p1: q.pos[2] } : {}) })
          : q.k === "denni"
          ? N8.rpc("nr_pen_denni", { p_d: q.d, p_den: q.den, p_cid: q.cid })
          : N8.rpc("nr_pen_med", { p_k: q.keys, p_cid: q.cid });
      fP = a
        .then((r) => {
          fP = null;
          done(q.cid, r);
          return flush();
        })
        .catch(() => {
          fP = null;
          S().penErr = true;
        });
      return fP;
    }
    // začátek letu: dokud let běží, stav serveru se do hry nepromítá (druhá šance odečítá z konta za letu)
    function begin() {
      fl = { t0: performance.now() };
    }
    // konec letu (fin): položka fronty s tím, co hra právě připsala; N8.end ji pošle s letem, jinak PEN.flush
    function flight(o) {
      const f = fl;
      fl = null;
      if (!srv() || !f) return null;
      const q = Object.assign({ k: "let", cid: rid(), den: k7Today(), dur: Math.round((performance.now() - f.t0) / 100) / 10 }, o);
      Q.push(q);
      saveQ();
      sync();
      return q;
    }
    // denní dárek, medaile: hra připíše hned, server potvrdí
    function ev(o) {
      if (!srv()) return;
      Q.push(Object.assign({ cid: rid(), den: k7Today() }, o));
      saveQ();
      flush();
    }
    // nákup (hra už ho provedla): server zkontroluje cenu a konto; odmítnutí vrátí stav serveru
    function buy(druh, id, ach) {
      if (!srv()) return;
      busy++;
      chain = chain
        .then(() => flush())
        .then(() => N8.rpc("nr_pen_kup", { p_druh: druh, p_id: id, p_ach: ach | 0 }))
        .then((r) => {
          busy--;
          if (r && r.ok === false && r.duvod) N8.say(r.duvod);
          if (r && r.pen) apply(r.pen);
          if (r && r.ok === false && druh === "nab") NAB.load(true); // K51: co dnes platí doopravdy
          if (r && r.ok === false && screen === "shop" && !busy) showShop();
        })
        .catch(() => {
          busy--;
          S().penErr = true;
          if (druh === "nab") setTimeout(() => PEN.flush().then(() => NAB.load(true)), 3000);
        });
    }
    // jednou po načtení: uložený stav serveru přebije konto v zařízení (i bez internetu)
    if (srv() && W) sync();
    addEventListener("online", () => flush());
    return { onMed: (f) => ((medSync = f), sync()), saveQ, medMax, medV, srv, live, open, sync, apply, flush, begin, flight, ev, buy, done, note, pend, st: () => ({ W, Q, busy, fl, msg }), reset: () => { W = null; Q = []; LS.set("xm-santa-pen", null); saveQ(); } };
  })();
  // >>> K51 – NABÍDKA DNE. Každý den (v Praze) jedna věc z obchodu se slevou, každému hráči jiná. Vybírá i účtuje ji server
  // (nr_nabidka, nr_pen_kup 'nab'; pravidla v nr_cfg 'nab'). Hra ji jen ukazuje: nabidkaDne() → {kus: "char:peng" | "rocket:jet" |
  // "trail:aur" | "gad:bomb", cena, puvodni, sleva (%), konec (ms, čas zařízení), koupeno} nebo null (host, bez připojení, starší
  // server, zamčená část obchodu, hráč už má všechno). Volat ji jde kdykoliv, sama si řekne serveru; po změně přijde na document
  // událost "nabidka" (obrazovka, která nabídku ukazuje, se má překreslit).
  const TXT51 = { h: "Nabídka dne", got: "Koupeno", left: "Ještě ", next: "Další za " };
  const NAB = (() => {
    let N = null,
      P = null,
      t1 = -1e9, // poslední dotaz
      no = false, // server nabídku neumí
      gen = 0;
    const okKus = (k) => {
      const p = String(k || "").split(":");
      return p[0] === "gad" ? GAD.some((g) => g.id === p[1]) : !!SHOP[p[0]] && SHOP[p[0]][1].some((x) => x[0] === p[1]);
    };
    const sig = () => (N ? N.kus + N.cena + N.koupeno : "");
    function set(n) {
      const a = sig();
      N = n && okKus(n.kus) && n.cena > 0 && n.zbyva > 0 ? { kus: n.kus, cena: n.cena, puvodni: n.puvodni, sleva: n.sleva, konec: Date.now() + n.zbyva * 1000, koupeno: !!n.koupeno } : null;
      if (sig() === a) return;
      document.dispatchEvent(new Event("nabidka"));
      if (screen === "shop") showShop();
    }
    const old = () => !N || Date.now() >= N.konec;
    function load(force) {
      if (P || no || !PEN.live() || PEN.st().busy) return;
      if (!force && performance.now() - t1 < (N && !old() ? 6e5 : N ? 5e3 : 6e4)) return;
      t1 = performance.now();
      const g = gen;
      P = N8.rpc("nr_nabidka")
        .then((r) => {
          P = null;
          if (g === gen) set(r && r.nab);
        })
        .catch((e) => {
          P = null;
          if (/function|does not exist|schema cache|PGRST202/i.test(String((e && (e.message || e.code)) || e))) no = true;
        });
    }
    function get() {
      load();
      if (old() || !PEN.live() || shLock(N.kus.slice(0, 4) === "gad:" ? "gad" : "char")) return null;
      return Object.assign({}, N);
    }
    // cena kusu dnes: u nabízeného cena po slevě, jinak p
    const cena = (kus, p) => {
      const n = get();
      return n && n.kus === kus && !n.koupeno ? n.cena : p;
    };
    // nákup (hra už ho provedla): server ověří, že nabídka platí
    function buy(ach) {
      gen++;
      N.koupeno = true;
      PEN.buy("nab", N.kus, ach);
      document.dispatchEvent(new Event("nabidka"));
    }
    const left = () => {
      const m = N ? Math.max(1, Math.ceil((N.konec - Date.now()) / 6e4)) : 0;
      return m >= 60 ? Math.floor(m / 60) + "\u00a0h" + (m % 60 ? " " + (m % 60) + "\u00a0min" : "") : m + "\u00a0min";
    };
    return { load, get, cena, buy, left };
  })();
  let NABT = null; // K50: jen zkoušky (__t.nabidka)
  const nabidkaDne = () => (NABT && NABT.konec > Date.now() ? NABT : NAB.get());
  // pruh nahoře v obchodě: klepnutí ukáže věc v její záložce, koupí se tam (jediná cesta k nákupu)
  function nabH() {
    const n = nabidkaDne();
    if (!n) return "";
    const [c, i] = n.kus.split(":"),
      g = c === "gad" ? GAD.find((x) => x.id === i) : null,
      it = g ? null : item(c, i);
    return (
      '<button class="nabS' + (n.koupeno ? " got" : "") + '" id="nabS" style="--rc:' + (g ? "#ffd21f" : RAR[it[2]][1]) + '">' +
      (g ? '<span class="sh-ic">' + shSvg(GIC[i]) + "</span>" : '<canvas width="96" height="84" data-c="' + c + '" data-i="' + i + '"></canvas>') +
      '<span class="nabT"><small>' + TXT51.h + "</small><b>" + (g ? g.n : it[1]) + "</b></span>" +
      (n.koupeno
        ? '<span class="nabG">' + shSvg(SHI.ok) + TXT51.got + "</span>"
        : '<em class="nabX">−' + n.sleva + "\u00a0%</em><span class=\"nabP\"><s>" + akN(n.puvodni) + "</s>" + gi() + "<b>" + akN(n.cena) + "</b></span>") +
      '<span class="nabC"><small>' + (n.koupeno ? TXT51.next : TXT51.left) + '</small><b id="nabL">' + NAB.left() + "</b></span></button>"
    );
  }
  let nabTm = 0;
  function nabBind() {
    clearInterval(nabTm);
    const b = document.getElementById("nabS");
    if (!b) return;
    const n = nabidkaDne(),
      [c, i] = n.kus.split(":");
    const cv = b.querySelector("canvas");
    if (cv) thumb(cv, c, i);
    b.addEventListener("click", () => {
      tab = c;
      pick = c === "gad" ? null : [c, i];
      pickV = c === "gad" ? null : curV(c, i);
      showShop(c === "gad" ? i : undefined);
      const cd = ov.querySelector('.sh-cd[data-i="' + k65Card(c, i) + '"]');
      if (cd) cd.scrollIntoView({ block: "nearest" });
    });
    nabTm = setInterval(() => {
      const e = document.getElementById("nabL");
      if (!e || screen !== "shop") return clearInterval(nabTm);
      if (!nabidkaDne()) return showShop(); // půlnoc nebo výpadek; nová nabídka překreslí obchod sama
      e.textContent = NAB.left();
    }, 5000);
  }
  // <<< K51
  // ceník pro server (test29.js ho porovná s nr_pen_cenik v nr8_server.sql)
  // K53: prahy medailí pro server (test29.js C3 je porovná s nr_med_prahy)
  function medPrahy() {
    const o = {};
    // K92: roky 2 až 7 jsou na serveru jedna řada „yr“ (stará id yr1…yr5 + nové yr6), pořadí podle sk
    for (const m of MEDS)
      if (m.sk) (o[m.sk[0]] = o[m.sk[0]] || [])[m.sk[1]] = m.t[0];
      else o[m.id] = m.t.slice();
    for (const k in MED_OLD) o[k] = [1]; // zrušené konce pasáží: server je dál ověřuje a platí dřív splněné
    o.hv = { z: lvlNeed(1), k: lvlNeed(2) - lvlNeed(1), max: lvlNeed(999), let: 6, dm: K7D.dmStars };
    return o;
  }
  function penCenik() {
    const up = {},
      gad = {},
      kos = {},
      lim = {},
      med = {};
    for (const u of UPG) up[u.id] = u.c.slice();
    for (const q of GAD) gad[q.id] = q.p;
    for (const c of ["char", "rocket", "trail"])
      for (const it of SHOP[c][1]) {
        const m = it[5] || {};
        if (it[3] > 0 && !m.old && !m.ach) {
          kos[c + ":" + it[0]] = it[3];
          if (m.lim) lim[c + ":" + it[0]] = K17.END;
        }
      }
    Object.assign(med, MED_OLD); // K92: zrušené medaile konců pasáží server dál vyplatí tomu, kdo je měl splněné
    for (const m of MEDS) m.t.forEach((x, i) => (med[medKey(m, i)] = m.r[i]));
    // K92: barvy pohonů ("rocket:rk:modra": cena); kupují se druhem „barva“, do kolekce se nepočítají
    const barvy = {};
    for (const it of SHOP.rocket[1]) for (const v of it[4] || []) if (v[6]) barvy["rocket:" + it[0] + ":" + v[0]] = v[2];
    let ach = 0;
    for (const c of ["char", "rocket", "trail"]) for (const it of SHOP[c][1]) if (it[5] && it[5].ach && !it[5].old) ach++;
    return {
      up,
      one: { head: ONEP.head, sh: ONEP.sh.slice() },
      rev: REVC.slice(),
      gad,
      kos,
      barvy,
      lim,
      denni: K7D.gift.slice(),
      lvl: { z: lvlGift(1), k: lvlGift(2) - lvlGift(1), max: lvlGift(999) },
      col: { z: colRw(0), k: colRw(1) - colRw(0), po: 3, ach },
      cil: Object.assign({}, PENC),
      med,
    };
  }
  // <<< K30
  // --- stav kroku 4 v letu
  let K4S = { met: 0, metF: 0, acc: 0, rev: null, norev: false };
  function k4Start() {
    od(); // K63: stav před letem
    nFl++;
    LS.set("xm-santa-fl", nFl);
    OD.f = nFl;
    odUloz();
    K4S = { met: 0, metF: 0, acc: 0, rev: null, norev: K4S.norev, nb: 0, cd: 0, on: false, lk: "", bt: 0, ft: 0, te: null, gaps: [], bs: [] };
    shield = shBlock() || yLp() ? 0 : Math.min(2, ONE.sh || 0);
    if (yLp()) {
      nextPU = t + R(16, 22);
      return;
    }
    if (ONE.head && tut >= 3) {
      // náskok se počítá od záchytného bodu a nikdy nepřeletí hranici úseku (úsek má 40 s)
      boostTo = t + HEADT;
      boostK = 6;
    }
    if (ONE.head || ONE.sh) {
      ONE = { head: 0, sh: 0 };
      LS.set("xm-santa-one", ONE);
    }
    // první bonus „na čas“ přiletí později než dřív; hlavním zdrojem bonusů je měřič
    nextPU = t + R(16, 22);
  }
  const HEADT = 10;
  // řídká pojistka: bonus na čas přiletí, jen když dlouho žádný nepřivolal měřič
  const k4PuGap = () => R(40, 55);
  // --- K13: bonus je událost, ne trvalý stav. Měřič se neplní, dokud běží časovaný bonus (magnet, dvojnásobné dárky,
  // saně, sebraný štít) nebo leží bonus na dráze; po konci bonusu pauza K13.CD s a měřič
  // začíná od nuly; další bonus nepřiletí (ani z pojistky) dřív než K13.GAP s po konci. Potřeba měřiče se během letu NEzvyšuje (dlouhý let se nesmí trestat). Stejný bonus nepřijde dvakrát po sobě.
  // K4S.ft = čas letu, K4S.te = konec posledního bonusu, K4S.gaps = mezery normálního letu mezi bonusy (pro měření).
  // CD = měřič stojí po konci bonusu; GAP = nejkratší mezera normálního letu (konec bonusu → další bonus smí přiletět)
  const K13 = { CD: 6, GAP: 10 };
  const k13Act = () => magT > 0 || x2T > 0 || sledT > 0 || k5.shT > 0;
  const k13Hold = () => k13Act() || (K4S.cd || 0) > 0 || pus.length > 0;
  function k13Step(dt) {
    const a = k13Act();
    if (st === "play") K4S.ft = (K4S.ft || 0) + dt;
    if (K4S.on && !a) {
      K4S.cd = K13.CD;
      K4S.met = 0;
      K4S.te = K4S.ft;
      nextPU = Math.max(nextPU, t + k4PuGap());
    }
    if (!K4S.on && a && K4S.te != null) (K4S.gaps = K4S.gaps || []).push(+(K4S.ft - K4S.te).toFixed(2));
    if (!K4S.on && a) (K4S.bs = K4S.bs || []).push(+K4S.ft.toFixed(2));
    K4S.on = a;
    if (K4S.cd > 0) K4S.cd = Math.max(0, K4S.cd - dt);
    if (st === "play") K4S.bt = (K4S.bt || 0) + (a ? dt : 0);
  }
  // druh bonusu: stejné váhy jako dřív, ale bez posledního druhu
  function k13Kind() {
    const w = { mag: 0.34, x2: 0.34, sled: sledT > 0 || t < 25 ? 0 : 0.1, shield: shield ? 0 : 0.22 };
    if (w.sled === 0) w.x2 += 0.1;
    if (w.shield === 0) w.mag += 0.22;
    if (K4S.lk) w[K4S.lk] = 0;
    let s = 0;
    for (const k in w) s += w[k];
    let r = rnd() * s;
    for (const k in w) if ((r -= w[k]) < 0) return k;
    return K4S.lk === "mag" ? "x2" : "mag";
  }
  // --- každý sebraný dárek: cennější dárky (víc dárků do pytle) a měřič bonusu
  // K101: 2× přidá ještě jednou celou hodnotu dárku (i s vylepšením), zbytek po desetinách se střádá
  function k4X2() {
    K4S.ax = (K4S.ax || 0) + EF.gval(lvF("gval"));
    const n = Math.floor(K4S.ax + 1e-6);
    K4S.ax -= n;
    gAdd(n, "x2");
  }
  function k4Gift() {
    const e = EF.gval(lvF("gval")) - 1;
    if (e > 0) {
      K4S.acc += e;
      const n = Math.floor(K4S.acc + 1e-6);
      if (n > 0) {
        K4S.acc -= n;
        gAdd(n, "val");
      }
    }
    if (k13Hold()) return;
    if (++K4S.met >= EF.met(lvF("met"))) {
      K4S.met = 0;
      K4S.metF = 1;
      nextPU = Math.min(nextPU, t); // plný měřič přivolá bonus hned (spawnPU ho položí na bezpečnou dráhu)
      SFX.play("row");
    }
  }
  // dárky z letu do banky; pytel navíc je zdvojnásobí
  function k4Earn() {
    GB.bag = GB.let = 0;
    // K90: odměna za samotný let (aspoň 5 s ve vzduchu): 5 dárků + 1 za každé 2 s, nejvýš 60. Vejde se do stropu dárků z letu na serveru.
    const F = die.k7 && die.k7.F;
    if (F && F.t >= 5) GB.let = Math.min(60, 5 + Math.floor(F.t / 2));
    if (gadFx("bag2") && GG.bag2 > 0) GB.bag = Math.round((gifts + gbSum()) * GADK.bag2); // K88: po upuštění pytle už se nenásobí
    return gifts + gbSum();
  }
  // ukazatel měřiče bonusu v HUD: volá se jedním řádkem u počtu dárků, (x, y) = levý horní roh, zabere 70×8
  // K11: ikona bonusu na plátně (kolečko + blesk), jen cesty bez stínů a gradientů
  function k11Bolt(cx, cy, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(cx, cy, r, 0, 6.2832);
    g.fill();
    const k = r / 10.5;
    g.fillStyle = "#0C1B4D";
    g.beginPath();
    g.moveTo(cx + 1.6 * k, cy - 7.4 * k);
    g.lineTo(cx - 4.4 * k, cy + 1.3 * k);
    g.lineTo(cx - 0.5 * k, cy + 1.3 * k);
    g.lineTo(cx - 1.9 * k, cy + 7.4 * k);
    g.lineTo(cx + 4.1 * k, cy - 1.3 * k);
    g.lineTo(cx + 0.2 * k, cy - 1.3 * k);
    g.closePath();
    g.fill();
  }
  function k4Hud(x, yy) {
    const need = EF.met(lvF("met")),
      u = Math.min(1, K4S.met / need),
      w = 56;
    if (K4S.metF > 0) K4S.metF = Math.max(0, K4S.metF - 0.03);
    const fl = K4S.metF > 0 && Math.floor(K4S.metF * 10) % 2 === 0;
    g.fillStyle = "#27439A";
    g.beginPath();
    g.roundRect(x, yy, w, 6, 3);
    g.fill();
    g.fillStyle = fl ? "#FFFFFF" : "#FFD21F";
    if (K4S.metF > 0) {
      g.beginPath();
      g.roundRect(x, yy, w, 6, 3);
      g.fill();
    } else if (u > 0) {
      g.beginPath();
      g.roundRect(x, yy, Math.max(6, w * u), 6, 3);
      g.fill();
    }
    // K11: na konci ikona bonusu (blesk v kolečku) – hvězda ve hře patří jen misím a úrovni
    k11Bolt(x + w + 9, yy + 3, 7.5, K4S.metF > 0 ? "#FFFFFF" : u > 0.8 ? "#FFD21F" : "#6E8CDB");
  }
  // --- druhá šance: nabídka ve chvíli nárazu. Hra stojí (st = "rev"), 3 s ubíhá kroužek.
  const REVC = [150, 450, 1350]; // K25: dřív [120, 360, 1080] // cena oživení v jednom letu: každé další je trojnásobné, nejvýš tři
  const REVT = 3,
    REVF = 5, // K45: v prvních pěti letech hráče se nenabízí (nFl = počet letů i s tímto)
    REVG = 0.45; // prvních 0,45 s tlačítko nereaguje (hráč právě mačká let)
  const revCost = () => REVC[Math.min(REVC.length - 1, usedRev)];
  const HRT = '<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7-10 13z" fill="#F0303A"/><path d="M12 9v6M9 12h6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
  let revAll = false; // jen kontroly: __t.set("norev", 0) = nabízet i v prvních letech
  function k4RevOffer() {
    if (st === "rev") return true;
    if (st !== "play" || K4S.norev || (nFl <= REVF && !revAll) || yLp() || tJump || tScn || usedRev >= REVC.length || bank < revCost()) return false;
    st = "rev";
    hold = false;
    K4S.rev = { T: REVT, c: revCost() };
    screen = "rev";
    ov.className = "revOn";
    ov.innerHTML =
      '<div class="rv-box"><button class="rv-go" id="rvGo"><span class="rv-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="rv-tr"/><circle cx="50" cy="50" r="44" class="rv-pr" id="rvPr"/></svg><svg viewBox="0 0 24 24" class="rv-hrt">' +
      HRT +
      '</svg></span><span class="rv-tx"><b>' +
      TXT4.rev +
      '</b><span class="rv-s">' +
      TXT4.revS +
      '</span><span class="rv-pc">' +
      gi() +
      " " +
      K4S.rev.c +
      '</span></span></button><div class="rv-bar"><i id="rvBar"></i></div><div class="rv-low"><span class="rv-bal">' +
      TXT4.revHave +
      " " +
      gi() +
      " " +
      bank +
      '</span><button class="rv-no" id="rvNo">' +
      TXT4.revNo +
      "</button></div></div>";
    ov.style.display = "flex";
    document.getElementById("rvGo").addEventListener("click", (e) => {
      e.stopPropagation();
      if (K4S.rev && REVT - K4S.rev.T >= REVG) k4RevEnd(true);
    });
    document.getElementById("rvNo").addEventListener("click", (e) => {
      e.stopPropagation();
      if (K4S.rev && REVT - K4S.rev.T >= REVG) k4RevEnd(false);
    });
    return true;
  }
  function k4RevStep(dt) {
    const r = K4S.rev;
    if (!r) return;
    r.T -= dt;
    const p = document.getElementById("rvPr");
    if (p) p.style.strokeDashoffset = (276.5 * (1 - Math.max(0, r.T) / REVT)).toFixed(1);
    const rb = document.getElementById("rvBar");
    if (rb) rb.style.width = ((100 * Math.max(0, r.T)) / REVT).toFixed(1) + "%";
    if (r.T <= 0) k4RevEnd(false);
  }
  function k4RevEnd(yes) {
    const r = K4S.rev;
    if (!r || st !== "rev") return;
    K4S.rev = null;
    ov.style.display = "none";
    ov.className = "";
    screen = "play";
    last = performance.now();
    st = "play";
    if (!yes || bank < r.c) {
      die();
      return;
    }
    bank -= r.c;
    LS.set("xm-santa-bank", bank);
    usedRev++;
    k15RevGo();
    odpStart(); // K102
    vy = Math.min(vy, 0);
    juice("rev");
    spk(PX, y, 10, { sp: 170, ml: 0.5, s: 6, c: "#FFFFFF" });
  }
  // =====================================================================================================
  // ---------- K15: DRUHÁ ŠANCE JEN „DOJET JEŠTĚ KOUSEK“
  // Dřív: oživení smazalo všechny překážky v pásu 820 px kolem postavy, řetězy, koule i rozběhnutý blesk, odsunulo
  // další překážku a kouli a dalo 2 s nesmrtelnosti (překážky, kterými prolétl, zmizely). Štít oživení nikdy nedávalo
  // (nabídka přijde až po spotřebování všech štítů). Teď: nic se neodklízí, jen K15.RI = 2,5 s nezranitelnosti
  // (Santa bliká a překážkami prolétá, ty ale zůstávají). Když nezranitelnost skončí ve chvíli, kdy je postava právě
  // uvnitř překážky, svítícího řetězu nebo úderu blesku, prodlouží se po krocích jen do vylétnutí (nejvýš K15.RX s);
  // teprve potom by se překážka, ve které uvízl, odklidila. Volání: k15RevGo (k4RevEnd), k15RevStep (krok hry),
  // k15Ghost (smyčka překážek a řetězů: během oživení se nic neničí).
  const K15 = { RI: 2.5, RX: 1, rv: 0, ext: 0, clr: 0 };
  function k15RevGo() {
    invT = K15.RI;
    K15.rv = 1;
    K15.ext = 0;
    K15.clr = 0;
  }
  const k15Ghost = () => K15.rv > 0 && st === "play";
  // co by postavu zasáhlo právě teď (null = nic)
  function k15Bad() {
    for (const o of obs) if (!o.gone && !o.brk && !k5Top(o) && segDist(PX, y, o) < thr(o) + 6) return o;
    for (const c of lcs) if (!c.gone && c.st === 2 && c.x > PX - c.len / 2 - 60 && segDistAt(PX, y, c, c.y) < LC.thr + 6) return c;
    const b = LT.cur;
    if (b && b.w <= 0 && !b.hit && b.ys.some((by) => Math.abs(y - by) < LT.thr + 4)) return b;
    return null;
  }
  function k15RevStep(dt) {
    if (!K15.rv || invT > 0) return;
    const o = k15Bad();
    if (!o) {
      K15.rv = 0;
      return;
    }
    if (K15.ext < K15.RX) {
      K15.ext += dt;
      invT = dt * 0.999; // vydrží přesně tento snímek
      return;
    }
    // uvízl i po prodloužení: odklidí se jen to, v čem je
    if (o === LT.cur) o.hit = true;
    else o.gone = true;
    K15.clr++;
    K15.rv = 0;
  }
  // po oživení zmizí všechno nebezpečné kolem postavy (do K15; teď se nevolá)
  function k4Clear() {
    for (const o of obs)
      if (o.x > PX - 260 && o.x < PX + 560) {
        o.gone = 1;
        spk(o.x, o.y, 4, { sp: 120, ml: 0.4, s: 5, c: "#FFFFFF" });
      }
    for (const c of lcs) if (c.x > PX - 320 && c.x < PX + 620) c.gone = 1;
    for (const b of balls) b.gone = true;
    balls = [];
    LT.cur = null;
    nextBall = Math.max(nextBall, t + 3);
    nextObs = Math.max(nextObs, dist + 320);
  }
  // --- bomba: výrazný výbuch (hvězdice z plných barev, úlomky, otřes)
  function k4Boom(x, yy) {
    GG.fx.push({ k: "boom", x, y: yy, u: 0, r: Math.random() * 6 });
    boom(x, yy, "#FFD21F", "#F0303A", lowFx ? 8 : 18);
    boom(x, yy, "#FFFFFF", "#050D2E", lowFx ? 4 : 10);
    FX.sh = Math.max(FX.sh, 13);
    FX.fl = 0.3;
    FX.flc = "255,210,31";
    ring(x, yy, "#FFD21F", 120);
    ring(x, yy, "#FFFFFF", 70);
    SFX.play("crash");
  }
  function k4Star(x, yy, r, n, rot, col) {
    g.fillStyle = col;
    g.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const rr = i % 2 ? r * 0.58 : r,
        a = rot + (i * Math.PI) / n;
      g.lineTo(x + Math.cos(a) * rr, yy + Math.sin(a) * rr);
    }
    g.fill();
  }
  function k4BoomDraw(f) {
    // 0–0,3 hvězdice vyrazí ven, pak ji vystřídají světlé obláčky kouře, které se zmenšují
    const u = f.u,
      e = 1 - Math.pow(1 - Math.min(1, u / 0.3), 3),
      R0 = 36 + 74 * e;
    if (u > 0.35) {
      const k = (u - 0.35) / 0.65;
      for (let i = 0; i < 7; i++) {
        const a = f.r + i * 0.9,
          d = 34 + 60 * k + (i % 2) * 14,
          rr = Math.max(0, (24 - (i % 3) * 5) * (1 - k));
        g.fillStyle = i % 2 ? "#D5E2FF" : "#FFFFFF";
        g.beginPath();
        g.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d - 24 * k, rr, 0, 7);
        g.fill();
      }
    }
    if (u < 0.6) {
      const sh = u < 0.42 ? 1 : 1 - (u - 0.42) / 0.18;
      k4Star(f.x + 5, f.y + 6, R0 * sh, 9, f.r, "#050D2E");
      k4Star(f.x, f.y, R0 * sh, 9, f.r, "#F0303A");
      k4Star(f.x, f.y, R0 * 0.72 * sh, 8, f.r + 0.4, "#FFD21F");
      if (u < 0.3) k4Star(f.x, f.y, R0 * 0.42, 7, f.r + 0.9, "#FFFFFF");
    }
  }
  // --- pytel navíc: pytel odletí dozadu, dárky se z něj vysypou, počítadlo spadne na nulu
  function k4SackDrop() {
    const n = Math.min(lowFx ? 8 : 16, Math.max(4, gifts));
    GG.sack = { x: PX - 22, y: y + 6, vy: -260, vx: -90, r: 0 };
    for (let i = 0; i < n; i++)
      parts.push({
        x: PX - 22,
        y: y,
        vx: R(-260, 60),
        vy: R(-360, -60),
        l: R(0.8, 1.4),
        c: ["#F0303A", "#3D8BFF", "#1FBF74", "#FFD21F"][i % 4],
        s: 9,
      });
    gifts = 0;
    for (const k in GB) GB[k] = 0;
    K4S.acc = 0;
    k5.inc = 0;
    k5.bump = 1;
    ring(PX, y, "#FFFFFF", 80);
  }
  function k4SackDraw(q) {
    g.save();
    g.translate(q.x, q.y);
    g.rotate(q.r);
    g.fillStyle = "#050D2E";
    g.beginPath();
    g.ellipse(3, 4, 16, 19, 0, 0, 7);
    g.fill();
    g.fillStyle = "#C9432B";
    g.beginPath();
    g.ellipse(0, 0, 16, 19, 0, 0, 7);
    g.fill();
    g.fillStyle = "#9C2A1B";
    g.beginPath();
    g.ellipse(-5, 3, 8, 14, 0, 0, 7);
    g.fill();
    g.fillStyle = "#FFD21F";
    g.fillRect(-10, -19, 20, 5);
    g.fillStyle = "#C9432B";
    g.beginPath();
    g.moveTo(-9, -19);
    g.lineTo(-13, -29);
    g.lineTo(13, -29);
    g.lineTo(9, -19);
    g.fill();
    g.restore();
  }
