<script>(function () {
  // Zkušební verze = true (test/), ostrá hra = false. Přepíná jen test/nastroje/vydani.js, ručně neměnit.
  // Visí na tom: GU.test (Začít od nuly, měření, zkouška zvuků), klíč přihlášení a verze postupu N8V.
  const ZKUS = true,
    UKEY = ZKUS ? "gy-user-test" : "gy-user-vr";
  // >>> K35 REŽIM MĚŘENÍ (jen zkušební verze, adresa ?mer=1): celá stránka běží nad kopií uloženého postupu v paměti.
  // Jméno localStorage je uvnitř hry zastíněné: hra čte a píše do kopie, skutečné úložiště se nezmění ani o bajt.
  // Do skutečného úložiště jde jediný klíč nr-mer:<sid> (záznam pokusů, MER.save). Server: N8.can() a GYW ok() jsou
  // vypnuté a sb.rpc je navíc nahrazené funkcí, která nic neposílá (MER.blk = kolik volání zadržela).
  const MER = { on: false, blk: 0, cur: null, sh: false, fl: null, log: [], key: "" };
  try {
    const u = (ZKUS && JSON.parse(sessionStorage.getItem(UKEY))) || {},
      q = /[?&]mer=1(&|$)/.test(location.search);
    if (u.test === true && (q || sessionStorage.getItem("xm-mer") === "1")) {
      MER.on = true;
      MER.key = "nr-mer:" + u.sid;
      if (!q) history.replaceState(null, "", location.pathname + (location.search ? location.search + "&" : "?") + "mer=1");
    }
    // bez přihlášení hra odchází na přihlašovací stránku a adresa s ?mer=1 se ztratí: zapamatuje se do dalšího otevření
    if (u.test === true) sessionStorage.removeItem("xm-mer");
    else if (q && ZKUS) sessionStorage.setItem("xm-mer", "1");
  } catch (e) {}
  const localStorage = MER.on
    ? (() => {
        const M = new Map(),
          L = window.localStorage;
        for (let i = 0; i < L.length; i++) M.set(L.key(i), L.getItem(L.key(i)));
        return {
          get length() {
            return M.size;
          },
          key: (i) => [...M.keys()][i] ?? null,
          getItem: (k) => (M.has(k) ? M.get(k) : null),
          setItem: (k, v) => void M.set(k, String(v)),
          removeItem: (k) => void M.delete(k),
        };
      })()
    : window.localStorage;
  if (MER.on && typeof sb !== "undefined") {
    const no = () => (MER.blk++, Promise.resolve({ data: null, error: { message: "režim měření" } }));
    try {
      sb.rpc = no;
      sb.from = () => ({ insert: no, update: no, upsert: no, delete: no, select: no });
    } catch (e) {}
  }
  // <<< K35
  // >>> K74 – PŘEPÍNAČ NOVÉHO OBCHODU: klíč nr-obchod = "novy" (nastaví adresa ?obchod=novy, smaže ?obchod=stary). Výchozí = starý obchod.
  // Funguje jen ve zkušební verzi (ZKUS): ostrá hra vyrobená z test/ ho nezapne ani adresou.
  try {
    const q = /[?&]obchod=(novy|stary)(&|$)/.exec(location.search);
    if (ZKUS && q) q[1] === "novy" ? localStorage.setItem("nr-obchod", "novy") : localStorage.removeItem("nr-obchod");
  } catch (e) {}
  function obchNovy() {
    try {
      return ZKUS && localStorage.getItem("nr-obchod") === "novy";
    } catch (e) {
      return false;
    }
  }
  // <<< K74
  const cv = document.getElementById("c");
  let g = cv.getContext("2d");
  const ov = document.getElementById("ov"),
    wrap = document.getElementById("wrap");
  let W = 960,
    H = 540;
  // Kamera světa: svět je oddálený (z), vidět je víc dopředu i nad stropem a pod zemí.
  // Herní souřadnice a fyzika (CEIL..GROUND) se nemění, jen pohled. VW/VT/VB = šířka, horní a dolní okraj pohledu ve světě.
  const CAM = { z: 1, oy: 0 },
    VW = 960 / CAM.z,
    VT = -CAM.oy,
    VB = 540 / CAM.z - CAM.oy;
  const wsx = (x) => x * CAM.z,
    wsy = (yy) => (yy + CAM.oy) * CAM.z;
  const GROUND = 478,
    CEIL = 34,
    PX = 210;
  let K = 1;
  // >>> K44 – ROZLIŠENÍ PLÁTNA. Začíná se na KST, na rychlém zařízení (snímek pod 12 ms) samo stoupne až na 2.
  // Snižuje se až při opakovaném sekání: PERF.of posledních oken po 45 snímcích letu, z toho PERF.bad špatných.
  // Neměří se: první vteřiny po načtení a po začátku letu nebo pauze, předkreslení a přelet hranice kapitoly, načítání skladby,
  // chvíle po změně rozlišení (všechny vrstvy se kreslí znovu) a po snímku nad 200 ms. Když ani nejnižší stupeň nepomůže
  // (telefon v úsporném režimu má strop 30 snímků/s), vrátí se původní rozlišení a do načtení stránky se nesnižuje.
  // Uloženo nr-kv2: u = úroveň, na kterou hra stoupla; n = kolik spuštění po sobě se snižovalo, k = kam, t = kdy. Nižší rozlišení
  // hned od startu platí až od PERF.runs spuštění a jen PERF.keep dní. Staré klíče nr-kcap a nr-kbad se zahazují.
  // K49 (nastavení Grafika, nr-gfx v zařízení): low = nejvýš KLOW a méně efektů, mid = automatika K44 (výchozí), high = vždy plné rozlišení,
  // nic se neměří. Uložené zkušenosti nr-kv2 patří jen ke střednímu stupni.
  const KST = 1.34,
    KLOW = 1,
    PERF = { of: 5, bad: 3, page: 5000, fly: 2500, fit: 1500, load: 1000, runs: 3, keep: 7 };
  const perf = { n: 0, sum: 0, slow: 0, w: [], good: 0, okn: 0, hold: PERF.page, out: 0, bad: 0, from: null, off: false, sv: {}, sv0: null };
  let Kcap = KST,
    gfx = "";
  try {
    localStorage.removeItem("nr-kcap");
    localStorage.removeItem("nr-kbad");
    gfx = JSON.parse(localStorage.getItem("nr-gfx"));
  } catch (e) {}
  if (!/^(low|mid|high)$/.test(gfx)) gfx = ""; // ještě nevybráno: rozhodne převod starého „méně efektů“ (blok VÝKON)
  // začátek podle stupně grafiky (po načtení a po přepnutí)
  function perfInit() {
    Object.assign(perf, { n: 0, sum: 0, slow: 0, w: [], good: 0, okn: 0, bad: 0, from: null, off: false, sv: {}, sv0: null });
    Kcap = gfx === "high" ? 2 : KLOW;
    if (gfx === "high" || gfx === "low") return;
    try {
      perf.sv = JSON.parse(localStorage.getItem("nr-kv2")) || {};
    } catch (e) {}
    Kcap = Math.max(0.5, Math.min(2, +perf.sv.u || KST));
    if (perf.sv.n >= PERF.runs && perf.sv.k > 0) {
      if (Math.abs(Date.now() - perf.sv.t) < PERF.keep * 864e5) {
        Kcap = +perf.sv.k;
        perf.bad = Kcap + 0.34;
      } else perf.sv.n = PERF.runs - 1; // po týdnu se zkusí znovu plné; jedno další potvrzení stačí
    }
  }
  perfInit();
  function perfSave() {
    if (gfx === "low") return;
    try {
      localStorage.setItem("nr-kv2", JSON.stringify(perf.sv));
    } catch (e) {}
  }
  // nejnižší rozlišení: na jemném displeji nejméně 1 bod plátna na 1 CSS pixel (na velkém displeji stačí 960×540)
  const kMin = (w) => ((window.devicePixelRatio || 1) >= 2 ? Math.max(0.67, Math.min(1, w / W)) : 0.67);
  // příštích ms letu neměřit (počítá se jen čas letu); rozdělané okno se zahodí
  function perfHold(ms) {
    perf.hold = Math.max(perf.hold, ms);
    perf.n = perf.sum = perf.slow = 0;
  }
  function perfSet(k) {
    Kcap = k;
    perf.w = [];
    perf.good = 0;
    fit();
    perfHold(PERF.fit);
  }
  function perfTick(raw) {
    if (gfx === "high") return;
    if (st !== "play" || paused) return void (perf.out = 1);
    if (perf.out) {
      perf.out = 0;
      perfHold(PERF.fly);
    }
    if (raw <= 0) return;
    if (raw > 200) return perfHold(PERF.load);
    if (PR.on || (PR.q && PR.qi < PR.q.length)) perfHold(500);
    if (perf.hold > 0) return void (perf.hold -= raw);
    perf.sum += raw;
    if (raw > 30) perf.slow++;
    if (++perf.n < 45) return;
    const avg = perf.sum / perf.n,
      slow = perf.slow,
      bad = avg > 19.5 || slow >= 7;
    perf.n = perf.sum = perf.slow = 0;
    fxAuto(avg, slow);
    perf.w.push(bad ? avg : 0);
    if (perf.w.length > PERF.of) perf.w.shift();
    const B = perf.w.filter((x) => x);
    if (bad && B.length >= PERF.bad && !perf.off) {
      const m = B.reduce((x, y) => x + y) / B.length,
        lo = kMin(wrap.offsetWidth || W);
      if (K > lo + 0.01) {
        if (!perf.from) {
          perf.from = { k: Kcap, m };
          perf.sv0 = Object.assign({}, perf.sv);
          perf.sv.n = Math.min(PERF.runs, (perf.sv.n || 0) + 1);
        }
        perf.bad = perf.bad ? Math.min(perf.bad, K) : K;
        perfSet(Math.max(lo, K - 0.34));
        delete perf.sv.u;
        perf.sv.k = +Kcap.toFixed(2);
        perf.sv.t = Date.now();
        perfSave();
      } else if (perf.from && m > perf.from.m * 0.88) {
        // rozlišením to není: zpátky a dál nesnižovat
        perf.off = true;
        perf.sv = perf.sv0;
        perfSave();
        perfSet(perf.from.k);
      }
      return;
    }
    // delší klidné hraní bez snížení: dřívější špatná spuštění se nepočítají
    if (!bad && ++perf.okn === 60 && !perf.from && perf.sv.n && Kcap >= KST) {
      delete perf.sv.n;
      delete perf.sv.k;
      perfSave();
    }
    if (avg < 12 && !slow && Kcap < (gfx === "low" ? KLOW : 2) && ++perf.good >= 8 && (!perf.bad || Kcap + 0.34 < perf.bad - 0.01)) {
      perfSet(Math.min(gfx === "low" ? KLOW : 2, Kcap + 0.34));
      if (Kcap > KST) {
        perf.sv.u = +Kcap.toFixed(2);
        perfSave();
      }
    } else if (avg >= 13) perf.good = 0;
  }
  document.addEventListener("visibilitychange", () => perfHold(PERF.fly));
  // jen zkušební verze (nastavení a pauza): 100 % = výchozí rozlišení tohoto displeje, víc = hra ho sama zvýšila
  const perfTxt = () => {
    const p = Math.round((100 * K) / Math.min(KST, Math.max(kMin(wrap.offsetWidth || W), ((wrap.offsetWidth || W) * (window.devicePixelRatio || 1)) / W)));
    return "Rozlišení: " + p + " % (" + cv.width + "×" + cv.height + ")" + (p < 97 && (gfx !== "low" || K < KLOW - 0.04) ? " – sníženo" : "");
  };
  // <<< K44
  function fit() {
    const w = wrap.offsetWidth || W,
      k = Math.max(kMin(w), Math.min(2, Kcap, (w * (window.devicePixelRatio || 1)) / W));
    if (Math.abs(k - K) > 0.04) {
      K = k;
      cv.width = Math.round(W * K);
      cv.height = Math.round(H * K);
    }
    wrap.style.setProperty("--z", ((w + 0.6) / 693).toFixed(5)); // o zlomek bodu přes okraj (ořízne ho #wrap), ať na švu s pozadím není vlasová čára
  }
  const fsEl = document.documentElement,
    // iPhone v prohlížeči celou obrazovku pro stránku neumí; když požadavek selže, tlačítko schováme natrvalo
    isIPhone = /iPhone|iPod/.test(navigator.userAgent),
    fsOk0 = !isIPhone && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
    fsNow = () => document.fullscreenElement || document.webkitFullscreenElement;
  let fsOk = fsOk0;
  function fsFail() {
    fsOk = false;
    fsB.classList.remove("on");
    akFsSync();
  }
  function fsToggle() {
    try {
      if (fsNow()) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else {
        const rq = fsEl.requestFullscreen || fsEl.webkitRequestFullscreen;
        if (!rq) return fsFail();
        const r = rq.call(fsEl, { navigationUI: "hide" });
        const lk = () => {
          try {
            screen.orientation.lock("landscape").catch(() => {});
          } catch (e) {}
        };
        if (r && r.then) r.then(lk, fsFail);
        else
          setTimeout(() => {
            if (!fsNow()) fsFail();
            else lk();
          }, 400);
      }
    } catch (e) {
      fsFail();
    }
  }
  const fsB = document.getElementById("fsB");
  fsB.addEventListener("pointerdown", (e) => e.stopPropagation());
  fsB.addEventListener("click", (e) => {
    e.stopPropagation();
    fsToggle();
    fsB.blur();
  });
  const fsShow = (v) => {
    fsB.classList.toggle("on", fsOk && v);
    const tp = document.getElementById("tchP");
    if (tp) tp.style.display = v && screen === "menu" ? "flex" : "none";
  };

  // ---------- Posouvání tažením v překryvu: funguje i v otočeném režimu (telefon na výšku) a při škálování.
  // Prohlížeč gesto nepřebírá (touch-action: none), pohyb prstu přepočítáme do souřadnic prvku.
  (function () {
    const rotQ = { get matches() { return wrap.classList.contains("rot"); } };
    let D = null,
      mom = 0,
      killClick = false;
    const scrollerOf = (el) => {
      for (; el && el !== ov.parentNode; el = el.parentElement) {
        if (el.nodeType !== 1) continue;
        const cs = getComputedStyle(el);
        if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && el.scrollHeight > el.clientHeight + 2) return el;
      }
      return null;
    };
    const local = (dx, dy) => {
      const z = parseFloat(getComputedStyle(wrap).getPropertyValue("--z")) || 1;
      return rotQ.matches ? -dx / z : dy / z;
    };
    ov.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button > 0 || e.target.closest("input,textarea")) return;
        const sc = scrollerOf(e.target);
        cancelAnimationFrame(mom);
        D = sc
          ? { sc, x: e.clientX, y: e.clientY, st: sc.scrollTop, on: false, id: e.pointerId, v: 0, lt: performance.now(), ly: 0 }
          : null;
      },
      true,
    );
    window.addEventListener(
      "pointermove",
      (e) => {
        if (!D || e.pointerId !== D.id) return;
        const d = local(e.clientX - D.x, e.clientY - D.y);
        if (!D.on && Math.abs(d) * (parseFloat(getComputedStyle(wrap).getPropertyValue("--z")) || 1) > 7) D.on = true;
        if (D.on) {
          const now = performance.now(),
            ns = D.st - d;
          D.v = (D.sc.scrollTop - ns) / Math.max(8, now - D.lt);
          D.lt = now;
          D.sc.scrollTop = ns;
          e.preventDefault();
        }
      },
      { passive: false },
    );
    const end = (e) => {
      if (!D || (e && e.pointerId !== D.id)) return;
      if (D.on) {
        killClick = true;
        setTimeout(() => (killClick = false), 60);
        let v = -D.v * 16;
        const sc = D.sc;
        const go = () => {
          if (Math.abs(v) < 0.4) return;
          sc.scrollTop += v;
          v *= 0.92;
          mom = requestAnimationFrame(go);
        };
        mom = requestAnimationFrame(go);
      }
      D = null;
    };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    // klepnutí po tahu nesmí nic koupit ani vybrat
    ov.addEventListener(
      "click",
      (e) => {
        if (killClick) {
          e.stopPropagation();
          e.preventDefault();
        }
      },
      true,
    );
  })();
  // Rozložení počítáme sami ze skutečné velikosti okna (ne z vh/dvh a media dotazů, které po přechodu
  // na celou obrazovku na Androidu zůstávaly staré): na výšku se hra otočí, jinak se vejde do okna.
  const TOUCH = matchMedia("(pointer: coarse)").matches;
  // K64: viditelná plocha = menší z okna a visualViewport (lišty Safari), od ní bezpečné okraje (výřez, domovský pruh). Dole stačí zbytek,
  // o který pruh přesahuje spodní holý okraj obrazovky (4,5 % výšky). Během psaní (klávesnice) se velikost nemění.
  const psani = () => /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "");
  const LAY = { w: 0, h: 0 };
  function lay() {
    const vv = window.visualViewport,
      ok = vv && vv.width > 0 && vv.height > 0 && vv.scale <= 1.01;
    if (psani() && LAY.w && Math.abs(window.innerWidth - LAY.w) < 2) return;
    if (scrollX || scrollY) scrollTo(0, 0);
    const w = ok ? Math.min(window.innerWidth, Math.round(vv.width)) : window.innerWidth,
      h = ok ? Math.min(window.innerHeight, Math.round(vv.height)) : window.innerHeight,
      sa = getComputedStyle(document.getElementById("saf")),
      [sT, sR, sB, sL] = ["Top", "Right", "Bottom", "Left"].map((q) => parseFloat(sa["padding" + q]) || 0);
    LAY.w = window.innerWidth;
    LAY.h = h;
    // na výšku se hra otáčí jen na dotykových zařízeních; na počítači zůstává v úzkém okně na šířku a jen se zmenší
    const rot = (TOUCH || navigator.maxTouchPoints > 0) && h > w && w <= 1100;
    const tight = rot || h <= 520 || !!fsNow();
    const dn = rot ? 0 : Math.max(0, sB - h * 0.045);
    let gw = rot ? Math.min(h - 2 * Math.max(sT, sB), (w * 16) / 9) : Math.min(w - 2 * Math.max(sL, sR), ((h - dn) * 16) / 9);
    gw = Math.floor(gw);
    gw -= ((rot ? h : w) - gw) % 2; // okraj na celém bodu, jinak je na švu s pozadím vidět vlasová čára
    const gh = Math.floor((gw * 9) / 16),
      top = Math.floor(((rot ? w : h - dn) - gh) / 2);
    wrap.classList.toggle("rot", rot);
    wrap.classList.add("lay");
    document.body.classList.toggle("tight", tight);
    for (const e of [wrap, bgx]) {
      e.style.setProperty("--gx", (rot ? w - top - gh / 2 : w / 2) + "px");
      e.style.setProperty("--gy", (rot ? h / 2 : top + gh / 2) + "px");
    }
    wrap.style.setProperty("--gw", gw + "px");
    wrap.style.height = gh + "px";
    bgxLay(rot ? h : w, rot ? w : h, gw, gh, top, rot);
    fit();
    if (screen === "menu" && typeof rotMenu === "function") rotMenu();
    // (17. 12.: nápověda „drž“ po stranách zrušena, majitel ji nechce)
  }
  // >>> K64 – POZADÍ KOLEM HRY: hra zůstává 16 : 9, pruhy po stranách (nahoře, dole) vyplní pokračování obrazovky, ať působí přes celou
  // šířku. Menu a obrazovka po letu = tytéž kopce a sníh protažené do stran (SVG), let a scény = rozmazané okraje plátna.
  const bgx = document.getElementById("bgx"),
    BX = { on: false, cv: null, a: null, t: 0, k: "", c: "", fr: 0 };
  function bgxLay(vw, vh, gw, gh, gy, rot) {
    const gx = (vw - gw) / 2;
    BX.on = gx > 0 || vh - gh > 0;
    BX.g = [vw, vh, gx, gy, gw, gh, vh - gh - gy];
    bgx.classList.toggle("rot", rot);
    bgx.style.width = gw + "px";
    bgx.style.height = gh + "px";
    if (BX.cv) Object.assign(BX.cv.style, { left: -gx + "px", top: -gy + "px", width: vw + "px", height: vh + "px" });
    BX.fr = 0;
  }
  // protažené kopce: na x = 0 a 1280 navazují na akScene()
  function bgxSvg(k, L, R) {
    const wv = (l, r, c, d) => '<path d="M-1600 ' + (l + d) + " Q-1100 " + (l - d) + " -640 " + (l + d) + " T0 " + l + "L1280 " + r + "Q1500 " + (r - d) + " 1920 " + (r + d) + " T2880 " + r + 'V1700H-1600Z" fill="' + c + '"/>',
      st = [[-60, 90, 6], [-150, 210, 5], [-240, 70, 6], [-90, 330, 5], [-330, 260, 6], [-420, 130, 5], [1340, 60, 6], [1420, 190, 5], [1530, 110, 6], [1370, 300, 5], [1610, 250, 6], [1700, 80, 5]];
    return (
      '<svg class="' + k + '" viewBox="0 0 1280 720" width="100%" height="100%"><rect x="-1600" y="-1600" width="4480" height="3300" fill="#0C1B4D"/>' + akStars(st, "#fff") +
      wv(L[0], R[0], "#142C74", 18) + wv(L[1], R[1], "#1B3A96", 14) +
      akTree(-150, 505, 92, 148) + akTree(-262, 480, 110, 176) + akTree(-400, 510, 88, 140) + akTree(1300, 512, 86, 138) + akTree(1404, 486, 106, 170) + akTree(1560, 506, 90, 144) +
      wv(L[2], R[2], "#fff", 8) + wv(L[3], R[3], "#D5E2FF", 6) + (k === "e" ? akTree(-24, 452, 120, 192) : "") + "</svg>"
    );
  }
  function bgxTick(ts) {
    if (!BX.on) return;
    if (!BX.cv) {
      if (typeof akTree !== "function") return;
      bgx.innerHTML = bgxSvg("m", [548, 600, 648, 694], [520, 566, 618, 676]) + bgxSvg("e", [560, 610, 650, 694], [560, 596, 652, 720]) + '<canvas width="320" height="180"></canvas><i></i>';
      BX.cv = bgx.querySelector("canvas");
      BX.a = document.createElement("canvas");
      BX.a.width = BX.a.height = 160;
      layS();
    }
    if (ts - BX.t < 66) return;
    BX.t = ts;
    // co je vidět na herní ploše
    const vis = ov.style.display !== "none",
      sc = vis && ov.querySelector(".ak-scene"),
      k = sc ? (sc.parentNode.classList.contains("ak-end") ? "end" : "menu") : vis && ov.className === "shopOn" ? "obchod" : "let",
      dim = vis && (k === "let" ? ov.className !== "" : !!ov.querySelector(".ak-pz,.k7w,.n8ov,.mapw,.ohw,.nso,.mnw"));
    const key = k + (dim ? " tma" : "") + (bgx.classList.contains("rot") ? " rot" : "");
    if (key !== BX.k) {
      bgx.className = BX.k = key;
      BX.fr = 0;
    }
    const c = k === "let" ? hx(skyC[0].map(Math.round)) : k === "obchod" ? "#050d2e" : "#0C1B4D";
    if (c !== BX.c) {
      BX.c = document.documentElement.style.backgroundColor = c;
      const m = document.querySelector("meta[name=theme-color]");
      if (m) m.content = c;
    }
    if (k !== "let") return;
    // okraje plátna zmenšit na pár bodů a zase roztáhnout: měkké, bez čtení bodů zpátky z grafické karty
    const [vw, vh, gx, gy, gw, gh] = BX.g,
      A = BX.a.getContext("2d"),
      B = BX.cv.getContext("2d"),
      kx = 320 / vw,
      ky = 180 / vh,
      cw = cv.width,
      ch = cv.height;
    A.globalAlpha = B.globalAlpha = BX.fr++ ? 0.4 : 1;
    if (gx > 1) {
      A.drawImage(cv, 0, 0, cw * 0.02, ch, 0, 0, 4, 54);
      A.drawImage(cv, cw * 0.98, 0, cw * 0.02, ch, 8, 0, 4, 54);
      B.drawImage(BX.a, 1, 0.5, 2, 53, 0, gy * ky, gx * kx + 1, gh * ky);
      B.drawImage(BX.a, 9, 0.5, 2, 53, 319 - gx * kx, gy * ky, gx * kx + 1, gh * ky);
    }
    if (gy > 0 || BX.g[6] > 0) {
      A.drawImage(cv, 0, 0, cw, ch * 0.03, 0, 70, 96, 4);
      A.drawImage(cv, 0, ch * 0.97, cw, ch * 0.03, 0, 80, 96, 4);
      if (gy > 0) B.drawImage(BX.a, 0.5, 71, 95, 2, 0, 0, 320, gy * ky + 1);
      B.drawImage(BX.a, 0.5, 81, 95, 2, 0, (gy + gh) * ky - 1, 320, 180);
    }
  }
  // <<< K64
  const layS = () => { lay(); setTimeout(lay, 120); setTimeout(lay, 450); };
  window.addEventListener("resize", layS);
  window.addEventListener("orientationchange", layS);
  document.addEventListener("fullscreenchange", layS);
  document.addEventListener("webkitfullscreenchange", layS);
  if (window.visualViewport) visualViewport.addEventListener("resize", layS);
  window.addEventListener("pageshow", layS);
  document.addEventListener("focusout", () => setTimeout(layS, 50)); // po zavření klávesnice
  // Telefon: první klepnutí na tlačítko Hrát rovnou přepne na celou obrazovku naležato
  // (nainstalovaná aplikace už na celé obrazovce běží, tam se nic nedělá).
  const STANDALONE = matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;
  // K49: kdo celou obrazovku v nastavení vypnul, tomu se klepnutím na Hrát sama nezapne (nr-fsno v zařízení)
  let fsNo = false;
  try {
    fsNo = localStorage.getItem("nr-fsno") === "1";
  } catch (e) {}
  // přepínač jde ukázat: prohlížeč to umí a hra už nemá celou obrazovku jako nainstalovaná aplikace
  const fsCan = () => !!fsNow() || (fsOk && !STANDALONE);
  function fsPick(v) {
    fsNo = !v;
    try {
      if (v) localStorage.removeItem("nr-fsno");
      else localStorage.setItem("nr-fsno", "1");
    } catch (e) {}
    if (!!fsNow() !== v) fsToggle();
  }
  // přepínač ukazuje skutečný stav (celá obrazovka jde opustit i klávesou Esc nebo gestem telefonu)
  function akFsSync() {
    ov.querySelectorAll("[data-tg=fs]").forEach((b) => {
      b.hidden = !fsCan();
      b.classList.toggle("on", !!fsNow());
      b.setAttribute("aria-checked", !!fsNow());
    });
  }
  document.addEventListener("fullscreenchange", akFsSync);
  document.addEventListener("webkitfullscreenchange", akFsSync);
  document.addEventListener("click", (e) => {
    if (!TOUCH || STANDALONE || !fsOk || fsNow() || fsNo) return;
    const b = e.target.closest && e.target.closest("button.go, button.mpb, button.mpk");
    if (b) fsToggle();
  }, true);
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

  const GYX = {
    on: { "2026-12-15": { Trója: 905, Samos: 955 }, "2026-12-16": { Olympie: 905, Pergamon: 955 } },
    TT: {
      Olympie: [
        [1, 9],
        [3, 9],
      ],
      Pergamon: [
        [1, 8],
        [3, 10],
      ],
      Trója: [
        [2, 8],
        [2, 9],
      ],
      Samos: [
        [1, 10],
        [2, 10],
      ],
    },
    HOUR: { 8: 855, 9: 905, 10: 955 },
  };
  const GU = (() => {
    try {
      const u = JSON.parse(sessionStorage.getItem(UKEY));
      if (u && !ZKUS) u.test = false;
      if (u && (!u.t || new Date(u.t).toDateString() === new Date().toDateString())) return u;
    } catch (e) {}
    return null;
  })();
  const TD = (() => {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  })();
  if (!GU) {
    location.replace("./");
    return;
  }
  if (!GU.teach) {
    const n = new Date(),
      m = n.getHours() * 60 + n.getMinutes(),
      inL = (GYX.TT[GU.cls] || []).some(([d, h]) => d === n.getDay() && m >= GYX.HOUR[h] && m < GYX.HOUR[h] + 45),
      xs = GYX.on[TD] && GYX.on[TD][GU.cls];
    let ov2 = "";
    try {
      const o = JSON.parse(localStorage.getItem("gy-ovr"));
      if (o && o.d === TD) ov2 = o.v;
    } catch (e) {}
    if (ov2 === "lock" || (inL && ov2 !== "open" && !(xs && m >= xs - 10))) {
      location.replace("index.html");
      return;
    }
  }
  const SID = GU.teach ? "T" : GU.sid;
  // Reset postupu 16. 12. 2026: učitel a 1. ročník (Trója, Samos) začínají od nuly.
  // Jednorázově smaže uložený postup v zařízení; staré kódy (před nr13) se jim už nenačtou.
  const RSTG = GU.teach || GU.cls === "Trója" || GU.cls === "Samos" || /^(tr|sa)\d/.test(GU.sid || ""),
    RSTV = 1;
  if (RSTG)
    try {
      const rk = "xm:" + SID + ":rst";
      if ((+localStorage.getItem(rk) || 0) < RSTV) {
        const pre = "xm:" + SID + ":",
          del = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(pre)) del.push(k);
        }
        del.forEach((k) => localStorage.removeItem(k));
        if (!GU.teach) {
          const hk = "gy-st:" + GU.sid,
            o = JSON.parse(localStorage.getItem(hk) || "null");
          if (o && o.VNR) {
            delete o.VNR;
            localStorage.setItem(hk, JSON.stringify(o));
          }
        }
        localStorage.setItem(rk, String(RSTV));
      }
    } catch (e) {}
  // Zkušební verze: krok 2 přestavby mění skóre a úseky, proto zkušební postup v zařízení začíná jednou od nuly.
  if (GU.test)
    try {
      const rk = "xm:" + SID + ":tv";
      if ((+localStorage.getItem(rk) || 0) < 3) {
        const pre = "xm:" + SID + ":",
          del = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(pre)) del.push(k);
        }
        del.forEach((k) => localStorage.removeItem(k));
        localStorage.setItem(rk, "3");
      }
    } catch (e) {}
  // Zkušební verze: „Začít od nuly“ v nastavení (N8.reset smaže zálohu a lety na serveru, tady se smaže postup v zařízení)
  if (GU.test)
    try {
      if (!MER.on && sessionStorage.getItem("xm-odnuly") === String(SID)) {
        sessionStorage.removeItem("xm-odnuly");
        const pre = "xm:" + SID + ":",
          del = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(pre) && k !== pre + "tv" && k !== pre + "rst") del.push(k);
        }
        del.forEach((k) => localStorage.removeItem(k));
      }
    } catch (e) {}
  function hubBest(b) {
    if (GU.teach || !GU.sid) return;
    try {
      const k = "gy-st:" + GU.sid,
        o = JSON.parse(localStorage.getItem(k)) || {};
      const x = o.VNR || {};
      if (!(x.b >= b)) {
        o.VNR = { L: x.L || "", d: TD, b };
        localStorage.setItem(k, JSON.stringify(o));
      }
    } catch (e) {}
  }
  // ---------- NÁPADY ZA PŘEPÍNAČI. Vše vypnuté; při false hra nic z toho nekreslí, neukládá ani nepočítá.
  // storm  = Bouře v patách: vrchol každé pasáže, posledních ~20 s se zezadu žene bouře, body ×1,5
  // badges = Odznaky: 12 úkolů na celou hru s odměnou v dárcích, stránka v menu
  // pet    = Sobík pomocník: po dokončení 1. pasáže létá za Santou a sbírá dárky ve druhé řadě
  // daily  = Denní dárek: první otevření hry za den dá dárek do pytle, víc dní za sebou = víc
  const FEAT = { storm: true, badges: true, pet: false, daily: false };
  const LS = {
    get(k, d) {
      k = k.replace("xm-santa-", "xm:" + SID + ":");
      try {
        const v = localStorage.getItem(k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      k = k.replace("xm-santa-", "xm:" + SID + ":");
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch (e) {}
    },
  };
