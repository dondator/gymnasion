  // ---------- WEB (GitHub): žebříček v Supabase. Mimo web (GU.web) se nic z toho nepoužije.
  // >>> K97 – HRANÍ BEZ ÚČTU V PŘEHLEDU: po letu odejde jeden bezejmenný záznam (nr_host_let). Jen: kolikátý let, kolikátý den od prvního
  // hraní, jestli je dnes první, rok, odkud kam doletěl, do čeho narazil, dotyk/myš a nově dosažené mety. Žádné jméno, číslo hráče ani zařízení,
  // takže lety jednoho člověka k sobě na serveru nejdou spojit. s = hrál už před zavedením (do „noví“ a návratů se nepočítá).
  // Bez připojení se nic neposílá ani neschovává. Zkušební verze posílá jen v kontrolách (HST.zk).
  const HST = {
    zk: false,
    na: () => !!GU.web && /-host$/.test(GU.sid || "") && !MER.on && typeof sb !== "undefined" && navigator.onLine !== false && (!ZKUS || HST.zk),
    zaznam(pos, rm) {
      const D = new Date(),
        dn = Math.round(Date.UTC(D.getFullYear(), D.getMonth(), D.getDate()) / 864e5),
        n = S12.fl | 0,
        h = Object.assign({ d0: dn, dn: 0, m: [], s: n > 1 ? 1 : 0 }, LS.get("xm-santa-hst", null) || {}),
        r = Math.max(1, N8.st().yr || 1),
        dal = (y, p) => !rm && (r > y || (r === y && pos >= p)),
        M = { let10: n >= 10, ves: dal(1, 80), rok1: dal(1, 480), rok3: !rm && r >= 3 },
        m = Object.keys(M).filter((k) => M[k] && h.m.indexOf(k) < 0),
        o = { n, d: Math.max(0, dn - h.d0), prvni: h.dn !== dn, s: h.s, yr: rm ? 1 : r, p0: rm ? 0 : N8.st().p0 || 0, p1: Math.round(pos * 10) / 10, rm: !!rm, kd: die.kd || "", dotyk: matchMedia("(pointer:coarse)").matches, m };
      h.dn = dn;
      h.m = h.m.concat(m);
      LS.set("xm-santa-hst", h);
      return o;
    },
    let(pos, rm) {
      try {
        if (HST.na()) sb.rpc("nr_host_let", { p: HST.zaznam(pos, rm) }).then(() => {}, () => {});
      } catch (e) {}
    },
  };
  // <<< K97
  // >>> K99 – CO JE NOVÉHO: štítek „Nové“ u ozubeného kola a u tlačítka v Nastavení, dokud si hráč seznam po updatu neotevře
  // sady kontrol (Playwright) štítek a okno nevidí, aby jim nepřekážely; test73.js si je zapne klíčem nove-ukaz
  const novBot = () => { try { return !!navigator.webdriver && !localStorage.getItem("nove-ukaz"); } catch (e) { return true; } };
  const novCti = (k) => { try { return localStorage.getItem("xm:" + SID + ":" + k) || ""; } catch (e) { return ""; } };
  const novPis = (k, v) => { try { localStorage.setItem("xm:" + SID + ":" + k, v); } catch (e) {} };
  function novTag() {
    if (novBot() || novCti("nove") === NOVE.V[0].v) return "";
    if (!nFl) return novPis("nove", NOVE.V[0].v), ""; // nový hráč: všechno je nové, štítek by nic neříkal
    return '<em class="nvt">' + NOVE.tag + "</em>";
  }
  const novBtnH = () => '<button class="oh-in nv-b" data-nv>' + NOVE.h + novTag() + "</button>";
  function novOpen() {
    const w = k7Win('<div class="ak-pzt">' + NOVE.h + '</div><div class="nvs">' + NOVE.V.map((q, i) =>
      '<section class="nvr"><button class="nvh" aria-expanded="' + !i + '"><i>' + q.v + "</i><b>" + q.n + "</b><small>" + q.d + '</small><s></s></button><ul' + (i ? " hidden" : "") + ">" + q.it.map((t) => "<li>" + t + "</li>").join("") + "</ul></section>").join("") + "</div>", "nvp");
    if (!w) return;
    novPis("nove", NOVE.V[0].v);
    ov.querySelectorAll(".nvt").forEach((e) => e.remove());
    const B = [...w.querySelectorAll(".nvh")];
    B.forEach((b) => b.addEventListener("click", () => {
      const ot = b.getAttribute("aria-expanded") !== "true";
      B.forEach((x) => { const je = x === b && ot; x.setAttribute("aria-expanded", je); x.nextElementSibling.hidden = !je; });
      if (ot) b.parentNode.scrollIntoView({ block: "nearest" });
    }));
  }
  // <<< K99
  const GYW = (() => {
    if (!GU.web) return null;
    document.body.classList.add("gyweb");
    const ok = () => typeof sb !== "undefined" && !MER.on;
    let last = null, boardEl = null, scope = "all";
    const cs = (n) => Number(n || 0).toLocaleString("cs-CZ");
    // odznak hráče: kapitola, kterou právě hraje (ikona a barvy pasáže), po dokončení všech hvězda roku
    function badge(p, y, sz) {
      p = Math.max(0, Math.min(4, +p || 0));
      if (p >= 4)
        return '<span class="gyb gyy" style="width:' + sz + "px;height:" + sz + 'px" title="Rok ' + Math.max(2, +y || 2) + '">' + YSTAR + "<i>" + Math.max(2, +y || 2) + "</i></span>";
      return '<span class="gyb" style="width:' + sz + "px;height:" + sz + "px;--a:" + PST[p][0] + ";--b:" + PST[p][1] + '" title="' + PAS[p].n + '"><svg viewBox="0 0 64 60">' + PIC[p] + "</svg></span>";
    }
    const stage = (p, y) => (+p >= 4 ? "Rok " + Math.max(2, +y || 2) : PAS[Math.max(0, Math.min(3, +p || 0))].n);
    // vzhled hráče: postava, raketa a jejich barvy (jen id, kreslí se tady ve hře)
    function lookNow() {
      try { const L = loadout(); return JSON.stringify({ c: L.char, cv: L.cv, p: L.pack, pv: L.pv }); } catch (e) { return null; }
    }
    function saveLook() {
      const v = lookNow();
      if (v) try { localStorage.setItem("xm:" + SID + ":look", v); } catch (e) {}
    }
    const okV = (cat, id, v) => { const vs = vars(cat, id); return !vs ? null : vs.find((q) => q[0] === v) ? v : vs[0][0]; };
    // K17: avatar = hlava postavy zepředu v dlaždici (k17Ava, styl S1); look = { c: postava (figura), cv: barva }
    function avatar(look, sz) {
      try {
        const o = typeof look === "string" ? JSON.parse(look) : look;
        if (!o || item("char", o.c)[0] !== o.c) return null;
        const u = avaH(typeof look === "string" ? look : JSON.stringify(look), sz);
        if (!u) return null;
        const im = new Image();
        im.src = u;
        im.className = "gyav";
        im.style.width = im.style.height = sz + "px";
        return im;
      } catch (e) {
        return null;
      }
    }
    // místo s data-av / data-me nahradí postavou (když není, nechá odznak kapitoly)
    function fillAv(root, sz) {
      root.querySelectorAll("[data-av]").forEach((sp) => {
        const c = avatar(sp.dataset.me ? lookNow() : sp.dataset.av, sz);
        if (c) { sp.textContent = ""; sp.appendChild(c); sp.classList.add("has"); }
      });
    }
    const plainIc = (p) => (+p >= 4 ? '<span class="gyyi">' + YSTAR + "</span>" : '<svg viewBox="0 0 64 60" class="gypi">' + PIC[Math.max(0, Math.min(3, +p || 0))] + "</svg>");
    const avH = (look, p, y, sz, me) =>
      '<span class="gyavw" style="width:' + sz + "px;height:" + sz + 'px" data-av="' + esc(look || "") + '"' + (me ? ' data-me="1"' : "") + ">" + plainIc(p) + "</span>";
    // barva biomu: kapitoly 0–3 podle hry, dokončená hra (roky) zlatofialová
    const tint = (p) => (+p >= 4 ? "rgba(217,119,6,.30)" : PST[Math.max(0, Math.min(3, +p || 0))][1] + "66");
    const yrTag = (p, y) => (+p >= 4 ? '<span class="gyyr">' + YSTAR + Math.max(2, +y || 2) + "</span>" : "");
    let fakeD = null; // jen pro zkoušení vzhledu (__t.lb)
    function flight(sc, dur) {
      saveLook();
      if (fakeD) return (last = Promise.resolve(fakeD));
      // K21: let Rudého měsíce jde na server jako let druhu „rm“ (bez nové funkce na serveru nic)
      if (K21.fly) {
        HST.let(dur, true);
        return (last = N8.end(dur, die.k7 && die.k7.F, true));
      }
      if (N8.on() || N8.can()) return (last = N8.end(dur, die.k7 && die.k7.F));
      HST.let(dur, false);
      return (last = Promise.resolve(null));
    }
    function countTo(el, from, to, ms) {
      const t0 = performance.now();
      (function f() {
        const u = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - u, 3);
        el.textContent = Math.round(from + (to - from) * e) + ".";
        if (u < 1) requestAnimationFrame(f);
      })();
    }
    // K11: žebříček na obrazovce po letu – natrvalo vpravo několik řádků kolem hráče (pořadí · jméno · úroveň · nejdál, K41),
    // vlastní řádek žlutý. Když hráč novým rekordem někoho přeskočil, jeho řádek povyskočí, vyjede nahoru nad přeskočené
    // a dosedne na nové místo, pořadí se přepíše (jako v Kahootu). Bez přeskočení jen stojí; bez dat klidný prázdný stav.
    // Data: odpověď letu (last, submit_flight) a stejné čtení žebříčku jako velké okno (rpc "lb"); háčky __t.lb / __t.lbBoard.
    const K11L = { H: 54, H3: 70, AT: 700, MOVE: 650, STEP: 110 };
    let lbA = null;
    function lbOver(d) {
      return !!d && !!d.new_best && ((d.passed_n || 0) > 0 || (d.passed || []).length > 0 || (d.rank_old != null && d.rank < d.rank_old));
    }
    // K21: rm = žebříček Týden Rudého měsíce (onRows dostane řádky týdne); jinak Celkem (postup v klasické hře)
    function endBoard(el, N, quiet, rm, onRows) {
      if (!el) return;
      lbA = { st: "load", rows: [], me: -1, from: -1, anim: false, rm: !!rm };
      el.addEventListener("click", (e) => { e.stopPropagation(); openBoard(rm ? "week" : "all"); });
      const head = (em, up) => '<span class="k11bh">' + ai("trophy") + "<span>" + (rm ? TXT21.week : TXTU.k11lb) + "</span>" + (em ? '<em class="' + (up ? "up" : "") + '">' + (up ? ai("up") : "") + em + "</em>" : "") + "</span>";
      const msg = (t) => (el.innerHTML = head() + '<span class="k11be">' + ai("trophy") + "<span>" + t + "</span></span>");
      msg(TXT8.load);
      const pD = last || Promise.resolve(null);
      let rmMsg = "",
        rmOff = false;
      const pB = rm
        ? pD.catch(() => null).then((d0) => k21Board("week").then((r) => { rmMsg = r.msg || ""; rmOff = !r.rows; if (onRows) onRows(r.rows, d0); return r.rows; }))
        : fakeB ? Promise.resolve(fakeB.all || []) : N8.on() ? pD.then((d) => (d && d._rows) || null) : Promise.resolve(null);
      Promise.all([pD, pB]).then(([d, B]) => {
        if (!el.isConnected) return;
        if (d && !rm) setPos(d.rank);
        let rows = (B || []).map((r) => ({ pos: r.pos, nm: r.display_name, sc: r.score, me: !!r.is_me, r }));
        let mi = rows.findIndex((r) => r.me);
        if (mi < 0 && d && d.rank && !rm) {
          // velký žebříček nemáme: řádky z odpovědi letu (hráč před námi, my, přeskočení)
          rows = [];
          if (d.above) rows.push({ pos: d.rank - 1, nm: d.above.name, sc: d.above.score, r: d.above });
          rows.push({ pos: d.rank, nm: GU.name || TXTU.lbMe, sc: d.best, me: true, r: { is_me: true } });
          (d.passed || []).forEach((q, i) => rows.push({ pos: d.rank + 1 + i, nm: q.name, sc: q.score, r: q }));
          mi = rows.findIndex((r) => r.me);
        }
        if (mi < 0) {
          lbA.st = "empty";
          // K21: bez připojení (bez serveru s Rudým měsícem) ukazatel místo holé věty
          if (rm && rmOff) return (el.innerHTML = head() + k21OffH());
          return msg(rmMsg || N8.offTxt() || (lbGuest() ? TXT8.guest : "") || (B && !B.length ? TXT8.empty : TXT8.none));
        }
        if (!rm && onRows) onRows(rows, d);
        const over = !quiet && lbOver(d),
          k = over ? Math.max(1, d.passed_n || (d.passed || []).length || (d.rank_old != null ? d.rank_old - d.rank : 1)) : 0;
        // okno N řádků: při přeskočení jeden řádek nad námi a co nejvíc přeskočených pod námi, jinak my uprostřed
        let s = over ? mi - 1 : mi - Math.floor((N - 1) / 2);
        s = Math.max(0, Math.min(s, rows.length - N));
        const W = rows.slice(s, s + N),
          wi = mi - s,
          kk = Math.min(k, W.length - 1 - wi),
          H = N < 5 ? K11L.H3 : K11L.H;
        const em = over ? (d.rank_old == null ? TXTU.lbNew : TXTU.lbUp[k === 1 ? 0 : k < 5 ? 1 : 2].replace("{n}", k)) : d && d.total ? tx("lbOf", { n: akN(d.total) }) : "";
        // K41: v Celkem místo čísla obrázek pasáže, štítek roku a procento (Rudý měsíc dál číslo)
        const pz = rm ? [] : W.map((r) => postupSc(r.sc));
        el.classList.toggle("k11b3", N < 5);
        el.classList.toggle("k11z", pz.some(Boolean));
        el.classList.toggle("k11a", N8.on()); // K58: obrázek s rámečkem u jména (hvězda úrovně mu v Celkem uvolní místo)
        el.innerHTML =
          head(em, over) +
          '<span class="k11bl" style="height:' + W.length * H + 'px">' +
          W.map((r, i) => '<span class="k11br' + (r.me ? " me" : "") + (pz[i] ? " " + pzB(pz[i].N) : "") + '"><span class="k11rk">' + r.pos + '.</span><span class="k11nm">' + (N8.on() ? N8U.head(r.me ? null : (r.r || {}).look, 32, r.me ? (N8.st().info || {}).ramecek : (r.r || {}).frame, "k11av") : "") + "<span>" + esc(r.nm || "") + "</span></span>" + k8Lv(r.r || {}) + '<span class="k11sc">' + (pz[i] ? pzH(pz[i], "pzE") : akN(r.sc)) + "</span></span>").join("") +
          "</span>";
        const R = [...el.querySelectorAll(".k11br")],
          me = R[wi],
          ty = (e, i, sc) => (e.style.transform = "translateY(" + i * H + "px)" + (sc ? " scale(" + sc + ")" : ""));
        // výchozí stav: před přeskočením stojíme pod přeskočenými (když jsme byli mimo okno, vyjedeme zespodu)
        const from = over ? (kk > 0 ? wi + kk : W.length) : wi;
        R.forEach((e, i) => ty(e, i === wi ? from : i > wi && i <= wi + kk ? i - 1 : i));
        if (over) {
          me.querySelector(".k11rk").textContent = d.rank_old == null ? "–" : d.rank_old + ".";
          for (let i = wi + 1; i <= wi + kk; i++) R[i].querySelector(".k11rk").textContent = W[i].pos - 1 + ".";
        }
        lbA = { st: "ok", rows: W.map((r) => r.nm), me: wi, from, anim: over, d0: d, rm: !!rm };
        if (!over) return;
        void el.offsetWidth;
        el.classList.add("k11ba");
        setTimeout(() => {
          if (!el.isConnected) return;
          // povyskočit, vyjet nahoru nad přeskočené, dosednout
          me.classList.add("up");
          ty(me, from, 1.06);
          setTimeout(() => {
            if (!me.isConnected) return;
            ty(me, wi, 1.06);
            if (d.rank_old != null) countTo(me.querySelector(".k11rk"), d.rank_old, d.rank, 800);
            else me.querySelector(".k11rk").textContent = d.rank + ".";
            for (let i = wi + kk; i > wi; i--) {
              const e = R[i], q = W[i];
              setTimeout(() => { ty(e, i); e.querySelector(".k11rk").textContent = q.pos + "."; }, (wi + kk - i) * K11L.STEP);
            }
          }, 220);
          setTimeout(() => {
            if (!me.isConnected) return;
            ty(me, wi);
            me.classList.remove("up");
            lbA.done = true;
          }, 220 + K11L.MOVE + kk * K11L.STEP);
        }, K11L.AT);
      });
    }
    // vzhled Arkáda (K8): řádek = pořadí · postava · jméno · úroveň (hvězda) · skóre; vlastní řádek žlutý.
    // Načítání dat (rpc "lb", rozsah, limit) je beze změny.
    let fakeB = null; // jen pro zkoušení vzhledu (__t.lbBoard)
    const k8Lv = (r) => {
      const v = r.is_me ? lvlGet().lvl : r.lvl != null ? r.lvl : r.level;
      return v != null && +v > 0 ? k7Lb(+v) : '<span class="k8nl"></span>';
    };
    // K45: host s připojením – žebříček funguje, jen k němu patří účet
    const lbGuest = () => /-host$/.test(GU.sid || "") && navigator.onLine !== false;
    const k8Msg = (t) => '<div class="k8em">' + ai("trophy") + "<span>" + t + "</span></div>";
    function k8More() {
      if (!boardEl) return;
      const L = boardEl.querySelector(".gyl");
      boardEl.querySelector(".k8p").classList.toggle("more", L.scrollHeight - L.clientHeight - L.scrollTop > 6);
    }
    async function fill() {
      const L = boardEl.querySelector(".gyl");
      boardEl.querySelectorAll(".gytb").forEach((b) => b.classList.toggle("on", b.dataset.s === scope));
      L.innerHTML = k8Msg(TXT8.load);
      k8More();
      if (!fakeB && lbGuest()) { L.innerHTML = k8Msg(TXT8.guest); return; }
      if (!fakeB && (!ok() || (!ZKUS && !N8.on()))) { L.innerHTML = k8Msg(TXT8.none); return; }
      const { data, error } = fakeB ? { data: fakeB[scope] || [], error: null } : N8.on() ? await N8.board(scope) : await sb.rpc("lb", { p_game: GAME_ID, p_scope: scope, p_limit: 50 });
      if (!boardEl) return;
      if (error) { L.innerHTML = k8Msg(TXT8.err); return; }
      if (!data || !data.length) { L.innerHTML = k8Msg(scope === "day" ? TXT8.emptyDay : TXT8.empty); return; }
      let h = "", prev = 0;
      data.forEach((r) => {
        if (prev && r.pos > prev + 1) h += '<div class="k8gap"><i></i><i></i><i></i></div>';
        prev = r.pos;
        h +=
          '<div class="k8r' + (r.is_me ? " me" : "") + (r.pos <= 3 ? " p" + r.pos : "") + '" data-nm="' + esc(r.display_name || "") + '">' +
          '<span class="k8rk">' + r.pos + "</span>" + avH(r.look, r.pas, r.yr, 52, r.is_me) +
          '<span class="k8nm"><b>' + esc(r.display_name) + "</b>" + yrTag(r.pas, r.yr) + "</span>" +
          k8Lv(r) + '<span class="k8sc">' + akN(r.score) + "</span></div>";
      });
      L.innerHTML = h;
      fillAv(L, 52);
      const me = L.querySelector(".me");
      if (me) L.scrollTop = Math.max(0, me.offsetTop - L.clientHeight / 2 + me.offsetHeight / 2);
      k8More();
    }
    function closeBoard() { if (boardEl) { boardEl.remove(); boardEl = null; } }
    function openBoard(sc) {
      if (N8.on()) return N8U.openBoard(sc); // K20: nový vzhled žebříčku
      if (sc === "all" || sc === "day" || (sc === "week" && N8.on())) scope = sc;
      closeBoard();
      boardEl = document.createElement("div");
      boardEl.className = "gybd k8b";
      boardEl.innerHTML =
        '<div class="k8p"><button class="gyx svx" aria-label="' + TXT7.close + '">' + ai("x") + "</button>" +
        '<div class="k8h">' + ai("trophy") + "<span>" + TXT8.lb + "</span>" +
        '<div class="k8tb">' + (N8.on() ? '<button class="gytb" data-s="week">' + N8.TX.week + "</button>" : "") + '<button class="gytb" data-s="day">' + TXT8.day + '</button><button class="gytb" data-s="all">' + TXT8.all + "</button></div></div>" +
        '<div class="gyl k8l"></div><div class="k8dn">' + ai("back") + "</div></div>";
      ["pointerdown", "touchstart", "click"].forEach((ev) => boardEl.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
      boardEl.addEventListener("click", (e) => {
        if (e.target === boardEl || e.target.closest(".gyx")) return closeBoard();
        const t = e.target.closest(".gytb");
        if (t && t.dataset.s !== scope) { scope = t.dataset.s; fill(); }
        const rw = e.target.closest(".k8r");
        if (rw && !rw.classList.contains("me")) N8.card(rw.dataset.nm);
      });
      boardEl.querySelector(".gyl").addEventListener("scroll", k8More, { passive: true });
      // do plochy Arkáda 1280×720 (zmenšuje se s ní); mimo ni (nemělo by nastat) přes celé okno
      (ov.querySelector(".ak-st") || document.getElementById("wrap") || document.body).appendChild(boardEl);
      fill();
    }
    window.addEventListener("keydown", (e) => {
      if (!boardEl || !boardEl.isConnected) return;
      if (e.code === "Escape") closeBoard();
      e.stopPropagation();
    }, true);
    // pořadí vlevo nahoře (místo úrovně); klik otevře žebříček
    // K84: poslední známé pořadí (Celkem) se pamatuje v zařízení, ať je u poháru hned po načtení menu; server ho posílá v nr_info
    // (celkem), čte se při startu (N8.probe) a v menu nejvýš jednou za 3 minuty (posRef). Host a hra bez serveru nic neukládají.
    const posK = "xm:" + SID + ":poh";
    let myPos = null,
      posLk = false,
      posT = 0;
    try { myPos = Math.max(0, parseInt(localStorage.getItem(posK), 10) || 0) || null; } catch (e) {}
    const posH = (rec, nb) =>
      '<button class="ak-chip" id="gyPs" aria-label="' + TXTU.board + '">' + ai("trophy") + '<span class="gypn2">' + (myPos ? myPos + "." : "–") + "</span></button>";
    function setPos(n) {
      if (n && n !== myPos) try { localStorage.setItem(posK, String(n)); } catch (e) {}
      myPos = n || myPos;
      const b = document.querySelector("#gyPs .gypn2");
      if (b && myPos) b.textContent = myPos + ".";
      if (b) mnFit(); // K92: delší pořadí se musí vejít vedle počtu dárků
    }
    // odpověď nr_info: celkem = moje místo (null = v žebříčku ještě nejsem → čárka); starší server klíč nemá → false
    function posInfo(d) {
      if (!d || !("celkem" in d)) return false;
      posT = performance.now();
      if (d.celkem > 0) setPos(+d.celkem);
      else {
        myPos = null;
        try { localStorage.removeItem(posK); } catch (e) {}
        const b = document.querySelector("#gyPs .gypn2");
        if (b && !b.closest(".k9rk")) b.textContent = "–";
      }
      return true;
    }
    // tiché obnovení v menu: lehký dotaz nr_info; jen když server místo neposílá (starší SQL), celý žebříček jako dřív
    function posRef() {
      if (posT && performance.now() - posT < 180000) return;
      posT = performance.now();
      return N8.rpc("nr_info")
        .then((d) => posInfo(d) || N8.board("all").then((r) => {
          const me = !r.error && (r.data || []).find((x) => x.is_me);
          if (me) setPos(me.pos);
        }))
        .catch(() => { posT = 0; });
    }
    function fillPos(el, afterFlight) {
      saveLook();
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        // K45: dokud je Rudý měsíc zamčený, otevře se Celkem (týden a dnešek jsou žebříčky Rudého měsíce)
        const lk = !k21Open();
        openBoard(lk ? "all" : posLk ? "week" : undefined);
        posLk = lk;
      });
      // po letu: posun v žebříčku ukáže sám pohár (zežloutne, pořadí odpočítá ke skutečnému)
      if (afterFlight && last)
        return last.then((d) => {
          if (!d) return;
          if (!d._rm) setPos(d.rank); // K84: pohár = Celkem; let Rudého měsíce vrací místo v Týdnu
          const b = el.querySelector(".gypn2");
          const mk = () => {
            el.classList.add("k9rk");
            el.insertAdjacentHTML("beforeend", '<i class="k9rkb">' + ai("up") + "</i>");
          };
          if (el.isConnected && b && d.new_best && d.rank_old != null && d.rank < d.rank_old) {
            mk();
            countTo(b, d.rank_old, d.rank, 1000);
          } else if (el.isConnected && d.new_best && d.rank_old == null) mk();
        });
      if (!ok()) return;
      if (N8.on()) return posRef();
      if (!ZKUS) return; // ostrá hra nikdy nečte žebříček staré verze
      sb.rpc("lb", { p_game: GAME_ID, p_scope: "all", p_limit: 1 }).then((r) => {
        const me = !r.error && (r.data || []).find((x) => x.is_me);
        if (me) setPos(me.pos);
      });
    }
    // karta a tlačítko uprostřed se vždy vejdou na obrazovku: když přetékají, zmenší se
    function fit() {
      const m = ov.querySelector(".scr .mid");
      if (!m) return;
      const ch = [...m.children];
      ch.forEach((c) => (c.style.zoom = ""));
      const mr = m.getBoundingClientRect();
      if (!ch.length || !mr.height) return;
      let top = Infinity, bot = -Infinity;
      ch.forEach((c) => {
        const b = c.getBoundingClientRect(), cs = getComputedStyle(c);
        top = Math.min(top, b.top - (parseFloat(cs.marginTop) || 0));
        bot = Math.max(bot, b.bottom + (parseFloat(cs.marginBottom) || 0) + (parseFloat(cs.paddingBottom) ? 0 : 0));
      });
      const room = mr.height - 16, need = bot - top + 8;
      if (need > room) {
        const z = Math.max(0.5, room / need);
        ch.forEach((c) => (c.style.zoom = z));
      }
    }
    addEventListener("resize", () => requestAnimationFrame(fit));
    return { flight, endBoard, lbSt: () => lbA, K11L, openBoard, closeBoard, posH, fillPos, fit, setPos, posInfo, fake: (d) => (fakeD = d), fakeB: (d) => (fakeB = d), fakeGet: () => fakeB };
  })();
  // >>> K20 – SERVER KROK 8 (N8): lety ověřené serverem, žebříček Dnes / Týden / Celkem, odměny, karta hráče,
  // „nej“ ve statistikách, záloha postupu, offline. Vše za přepínačem SRV8 a jen když server nr8 opravdu existuje
  // (nr_info odpoví). Bez něj zkušební verze běží jako dřív (nic se neposílá). SQL: test/server/nr8_server.sql.
  // Vzhled nových oken je zatím prostý; podoba podle schválených maket přijde zvlášť.
  const SRV8 = true,
    N8V = ZKUS ? 3 : 4; // verze uloženého postupu: po spuštění server bere jen 4, postup ze zkušební verze se do ostré nedostane
  const N8 = (() => {
    const TX = {
      noCard: "Karta hráče teď není dostupná.",
      week: "Týden",
      off: "Bez připojení – let se nepočítá do žebříčku.",
      rej: "Tento let se nepočítá do žebříčku: ",
      kar: "Let čeká na kontrolu učitelem a do žebříčku se zatím nepočítá.",
      res: "Výsledky týdne",
      resD: "Výsledky dne",
      place: "{n}. místo z {m}",
      take: "Vyzvednout",
      gifts: "dárků",
      card: "Hráč",
      lvl: "Úroveň",
      streak: "Série dní",
      rec: "Rekord",
      far: "Nejdál",
      ach: "Úspěchy mezi hráči",
      wW: "× vítěz týdne",
      wD: "× vítěz dne",
      w3: "× na stupních týdne",
      best: ". nejlépe v Celkem",
    };
    const S = { avail: null, nej: {}, kosm: null, info: null, off: "", run: null, odmT: 0, synced: false, pen: null, penErr: false };
    const can = () => !MER.on && !S.ven && SRV8 && GU.web && typeof sb !== "undefined" && !!GU.sid && !/-host$/.test(GU.sid);
    const on = () => can() && S.avail === true;
    const rpc = (f, a) => sb.rpc(f, a || {}).then((r) => (r.error ? Promise.reject(r.error) : r.data));
    // je server nr8 nainstalovaný? (chybějící funkce = ne, chyba sítě = zkusit později)
    function probe() {
      if (!can()) return Promise.resolve(false);
      return rpc("nr_info")
        .then((d) => {
          // po spuštění ostré hry zkušební verze na server nesahá (účty, žebříčky a peněženky jsou společné)
          if (ZKUS && d && d.spusteno) {
            S.ven = true;
            S.avail = S.pen = false;
            pvZnacka(null); // K92-ucet: místní ekonomika, převzatý postup hosta je v zařízení celý
            return false;
          }
          S.avail = true;
          S.info = d;
          S.kosm = d && d.kosm;
          S.nej = (d && d.nej) || {};
          GYW.posInfo(d); // K84: pořadí u poháru hned po startu
          setTimeout(akAvaFr, 0);
          setTimeout(vanCheck, 900); // K58: menu už stojí, když server odpoví
          setTimeout(chyCheck, 1100);
          setTimeout(novCheck, 1300);
          // K71: první menu po načtení vzniká dřív, než server odpoví, a pull() se tehdy přeskočí → postup z jiného zařízení dotáhnout teď
          setTimeout(() => { if (st === "menu" && screen === "menu") pull(); }, 0);
          // K30: peněženka na serveru (chybějící nr_pen_stav = starší SQL → místní ekonomika)
          // K92-ucet: převod postupu hosta musí proběhnout dřív, než stav serveru přepíše dárky a koupené věci v zařízení
          prevod()
            .then(() => rpc("nr_pen_stav"))
            .then((r) => PEN.apply(r && r.pen))
            .then(() => PEN.flush())
            .then(() => NAB.load()) // K51: nabídka dne
            .catch((e) => {
              if (/function|does not exist|schema cache|PGRST202/i.test(String((e && (e.message || e.code)) || e))) S.pen = false;
              else S.penErr = true;
            });
          return true;
        })
        .catch((e) => {
          S.avail = /function|does not exist|schema cache|PGRST202/i.test(String((e && (e.message || e.code)) || e)) ? false : S.avail;
          if (S.avail === false) S.pen = false; // K30: bez serveru nr8 místní ekonomika
          return false;
        });
    }
    // >>> K92-ucet: PŘEVOD POSTUPU HOSTA DO NOVÉHO ÚČTU. Přihlašovací stránka po založení účtu přepíše klíče hosta pod nový účet
    // (rok, pasáže, medaile, mise, statistiky, nastavení jsou tím hotové) a nechá značku gy-prevod = { sid, t }. Dárky, koupené
    // věci a vylepšení ale u účtu drží server (PEN): hra je proto JEDNOU pošle funkci nr_ucet_prevod, dřív než načte stav
    // peněženky. Co posílá, si při prvním pokusu uloží do značky (p) – kdyby server funkci ještě neuměl (starší SQL), jeho
    // prázdná peněženka věci v zařízení přepíše, ale značka je drží a hra to zkouší při každém spuštění dál (7 dní od založení).
    // Hráč se dozví pravdu jednou větou (TXP). Server převod přijme jen jednou a jen do čerstvého účtu, se stropy.
    const PVK = "gy-prevod",
      TXP = {
        ok: "Postup je uložený v účtu.",
        cast: "Postup je v účtu. Část dárků nebo věcí se přenést nepodařila.",
        zatim: "Postup máš v účtu. Dárky a koupené věci se zatím nepřenesly.",
        ne: "Postup máš v účtu. Dárky a koupené věci se přenést nepodařilo.",
      };
    let pvMsg = "";
    function pvZnacka(m) {
      try { m ? localStorage.setItem(PVK, JSON.stringify(m)) : localStorage.removeItem(PVK); } catch (e) {}
    }
    function pvCti() {
      try {
        const m = JSON.parse(localStorage.getItem(PVK) || "null");
        if (m && Date.now() - m.t > 7 * 864e5) return pvZnacka(null), null; // po týdnu už server převod nepřijme
        return m && m.sid === SID ? m : null;
      } catch (e) {
        return null;
      }
    }
    // co měl host v zařízení (tvar pro nr_ucet_prevod); dárky bez letů, které už čekají ve frontě peněženky
    function pvData() {
      return {
        v: 1,
        d: Math.max(0, (bank | 0) - PEN.pend()),
        own: own.slice(0, 300),
        gad: gadOwn.slice(0, 60),
        up: Object.assign({}, upl),
        one: { head: ONE.head | 0, sh: ONE.sh | 0 },
        col: colC | 0,
        lvl: lvlGet().lvl,
        med: Object.keys(M12.clm).filter((k) => M12.clm[k] !== "old"),
        denni: K7Y.gift || "",
        sec: secU | 0,
        st: K7Y.best | 0,
        dm: K7M.dmN | 0,
        stat: { fl: S12.fl | 0, air: Math.round(S12.air || 0), lng: Math.round(S12.lng || 0), g: S12.g | 0, gMx: S12.gMx | 0, del: S12.del | 0, near: S12.near | 0, row: S12.row | 0 },
      };
    }
    function pvSay(t) {
      pvMsg = t;
      pvNote();
    }
    function pvNote() {
      if (!pvMsg || st !== "menu" || !document.querySelector(".ak-st")) return;
      say(pvMsg, 5200);
      pvMsg = "";
    }
    let pvP = null; // běžící pokus (probe se může zavolat víckrát; převod se nesmí poslat dvakrát naráz)
    function prevod() {
      const m = pvCti();
      if (pvP || !m) return pvP || Promise.resolve();
      if (!m.p) {
        m.p = pvData();
        pvZnacka(m);
      }
      return (pvP = rpc("nr_ucet_prevod", { p: m.p })
        .then((d) => {
          pvZnacka(null);
          if (d && d.ok) {
            if (d.pen) PEN.apply(d.pen);
            pvSay(d.vynechano > 0 || d.darky < d.chtel ? TXP.cast : TXP.ok);
            setTimeout(save, 600);
          } else if (!(d && d.duvod === "uz")) pvSay(TXP.ne); // server odmítl (účet není čerstvý, vypnuto); „už proběhl“ = věci v účtu jsou
        })
        .catch((e) => {
          // starší server funkci nemá: značka zůstává, hráč to slyší jednou; chyba sítě = zkusit příště bez řečí
          if (/function|does not exist|schema cache|PGRST202/i.test(String((e && (e.message || e.code)) || e)) && !m.r) {
            m.r = 1;
            pvZnacka(m);
            pvSay(TXP.zatim);
          }
        })
        .then(() => (pvP = null)));
    }
    // <<< K92-ucet
    // --- mačkání během letu: počet stisků, rozptyl délek (ms), nejkratší mezera mezi stisky (ms)
    let P = null, ph = false, pt = 0;
    function pressTick() {
      if (P && st === "play") {
        const n = performance.now();
        if (hold && !ph) {
          if (pt) P.mz = Math.min(P.mz, n - pt);
          P.t0 = n;
          P.st++;
        } else if (!hold && ph && P.t0) {
          const d = n - P.t0;
          P.n++;
          P.s += d;
          P.s2 += d * d;
          pt = n;
        }
        ph = hold;
      }
      requestAnimationFrame(pressTick);
    }
    if (can()) requestAnimationFrame(pressTick);
    const pressSum = () => {
      if (!P) return {};
      const m = P.n ? P.s / P.n : 0,
        sd = P.n > 1 ? Math.sqrt(Math.max(0, P.s2 / P.n - m * m)) : 0;
      return { st: P.st, sd: Math.round(sd), mz: P.mz < 1e9 ? Math.round(P.mz) : 0 };
    };
    // --- start letu (volá start()): rok (1 = příběh) a pozice startu v sekundách od začátku roku
    function start(yr1, pos) {
      PEN.begin();
      S.p0 = Math.round(pos);
      S.yr = yr1;
      P = { st: 0, n: 0, s: 0, s2: 0, mz: 1e9, t0: 0 };
      ph = hold;
      pt = 0;
      S.off = "";
      if (!on()) {
        S.run = null;
        if (can() && (S.avail === null || !navigator.onLine)) S.off = TX.off;
        return;
      }
      S.run = rpc("nr_let_start", { p_yr: yr1, p_pos: Math.round(pos) })
        .then((d) => {
          if (d && d.ok) return d.id;
          S.off = TX.rej + ((d && d.duvod) || "");
          return null;
        })
        .catch(() => {
          S.off = TX.off;
          return null;
        });
    }
    // K21: Rudý měsíc – server ho umí, když nr_info hlásí měřítko 'rm' (nr8_server.sql s blokem K21)
    // K82: a jen když má server stejnou verzi pravidel (rm_v); jinak se hraje bez žebříčku jako bez připojení
    const rmOn = () => on() && (S.info || {}).meritko === "rm" && +(S.info || {}).rm_v === RMP.V;
    function rmStart() {
      PEN.begin();
      S.p0 = 0;
      P = { st: 0, n: 0, s: 0, s2: 0, mz: 1e9, t0: 0 };
      ph = hold;
      pt = 0;
      S.off = "";
      if (!rmOn()) {
        S.run = null;
        if (can() && (S.avail === null || !navigator.onLine)) S.off = TX.off;
        return;
      }
      S.run = rpc("nr_rm_start", { p_v: RMP.V })
        .then((d) => {
          if (d && d.ok) return d.id;
          S.off = TX.rej + ((d && d.duvod) || "");
          return null;
        })
        .catch(() => {
          S.off = TX.off;
          return null;
        });
    }
    // řádek žebříčku ve tvaru, se kterým počítá GYW (pos, display_name, score, is_me, lvl, look)
    const row = (r) => ({ pos: r.misto, display_name: r.jmeno, score: r.skore != null ? r.skore : r.hodnota, is_me: !!r.ja, lvl: r.lvl, look: r.look, frame: r.ramecek, crown: r.korunka, title: r.titul, pas: 0, yr: 0 });
    // --- konec letu: pozice, souhrn letu → odpověď převedená na tvar submit_flight (pro okno po letu)
    function end(pos, F, rm) {
      const run = S.run,
        pe = die.pen; // K30: položka fronty peněženky s dárky z tohoto letu
      S.run = null;
      die.pen = null;
      const sum = Object.assign(
        { g: (die.gEarn || 0) | 0, g1: ((die.gEarn || 0) - (GB.bag || 0)) | 0, del: (F && F.del) || 0, near: (F && F.near) || 0, row: (F && F.row) || 0, gold: Math.round((GG.goldG || 0) / 50), pu: (F && F.pu) || 0 },
        pressSum(),
      );
      if (die.kd) sum.kd = die.kd; // K97
      if (pe) {
        // K53: souhrn a místo letu zůstanou i ve frontě – let bez připojení se tak na serveru počítá do medailí
        pe.sum = Object.assign({}, sum);
        if (!rm) pe.pos = [S.yr, S.p0, Math.round(pos * 10) / 10];
        PEN.saveQ();
      }
      if (!run) {
        PEN.flush();
        return Promise.resolve(null);
      }
      if (pe) {
        sum.cid = pe.cid;
        sum.ear = pe.ear;
        pe.live = true;
      }
      const free = () => {
        if (pe && pe.live) {
          pe.live = false;
          PEN.flush();
        }
      };
      return run
        .then((id) => {
          if (pe && id) pe.id = id;
          return id ? rpc("nr_let_konec", { p_id: id, p_pos: Math.round(pos * 10) / 10, p_sum: sum }) : null;
        })
        .then((d) => {
          if (pe && d && d.pen) {
            pe.live = false;
            PEN.done(pe.cid, d);
          } else free();
          if (!d) return null;
          if (!d.ok) {
            S.off = TX.rej + (d.duvod || "");
            return null;
          }
          if (d.stav === "k") S.off = TX.kar;
          setTimeout(prof, 400);
          setTimeout(save, 900);
          if (rm) {
            // K21: odpověď letu Rudého měsíce – pořadí v Týdnu (měřítko 'rm' = nejlepší let týdne)
            const up = d.novy_rekord && d.tyden_misto_pred != null && d.tyden_misto < d.tyden_misto_pred ? d.tyden_misto_pred - d.tyden_misto : 0;
            if (S.info && d.rekord) S.info.rm_tyden = d.rekord;
            if (!(pe && d.pen) && d.pen && PEN.srv()) PEN.apply(d.pen); // K84: mety připsané letu bez položky peněženky
            return { meta: d.rm_mety, den: d.rm_den, score: d.skore, best: d.rekord, old_best: d.rekord_pred || 0, new_best: !!d.novy_rekord, rank: d.tyden_misto, rank_old: d.tyden_misto_pred, total: d.hracu, day_rank: d.den_misto, week_rank: d.tyden_misto, passed: [], passed_n: up, _rm: true };
          }
          const rows = (d.okoli || []).map(row),
            mi = rows.findIndex((r) => r.is_me);
          return {
            score: d.skore,
            best: d.rekord,
            old_best: d.rekord_pred || 0,
            new_best: !!d.novy_rekord,
            rank: d.misto,
            rank_old: d.misto_pred,
            total: d.hracu,
            day_rank: d.den_misto,
            week_rank: d.tyden_misto,
            above: mi > 0 ? { name: rows[mi - 1].display_name, score: rows[mi - 1].score, lvl: rows[mi - 1].lvl, look: rows[mi - 1].look } : null,
            passed: (d.preskoceni || []).slice(0, 3).map((q) => ({ name: q.jmeno, score: q.skore, lvl: q.lvl, look: q.look })),
            passed_n: d.preskoceni_n || 0,
            _rows: rows,
          };
        })
        .catch(() => {
          free();
          S.off = TX.off;
          return null;
        });
    }
    // --- žebříček: scope all | day | week → { data, error } ve tvaru rpc("lb")
    const SC = { all: "celkem", day: "den", week: "tyden" };
    function board(scope) {
      return rpc("nr_zebricek", { p_rozsah: SC[scope] || "celkem" })
        .then((d) => ({ data: (d || []).map(row), error: null }))
        .catch((e) => ({ data: null, error: e }));
    }
    // --- profil pro ostatní (vzhled, úroveň, medaile); rámeček a titul zatím beze změny (null)
    function prof() {
      if (!on()) return;
      let look = null;
      try { look = localStorage.getItem("xm:" + SID + ":look"); } catch (e) {}
      // postup k další úrovni (0–100) jede ve vzhledu, ať se pro kartu hráče nemění podpis nr_profil_uloz
      try {
        const o = JSON.parse(look || "{}"), lv = lvlGet();
        o.lp = lv.need > 0 ? Math.max(0, Math.min(100, Math.round((lv.stars / lv.need) * 100))) : 0;
        look = JSON.stringify(o);
      } catch (e) {}
      rpc("nr_profil_uloz", { p_look: look, p_ramecek: null, p_titul: null, p_lvl: lvlGet().lvl, p_med: medCnt() })
        .then((d) => { if (d && d.kosm) S.kosm = d.kosm; })
        .catch(() => {});
      rpc("nr_info").then((d) => { S.info = d; S.nej = (d && d.nej) || {}; S.kosm = (d && d.kosm) || S.kosm; GYW.posInfo(d); vanCheck(); chyCheck(); novT = setTimeout(novCheck, 400); akAvaFr(); }).catch(() => {});
    }
    // --- záloha celého postupu (vyhrává verze s víc lety)
    const pre = () => "xm:" + SID + ":";
    function snap() {
      const o = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        // K30: fronta peněženky patří jen tomuto zařízení (jinak by se lety poslaly dvakrát)
        if (k && k.startsWith(pre()) && !/^penq?$/.test(k.slice(pre().length))) o[k.slice(pre().length)] = localStorage.getItem(k);
      }
      return o;
    }
    let saving = false;
    function save() {
      if (!on() || saving || S.dead) return;
      saving = true;
      rpc("nr_postup_uloz", { p_data: snap(), p_v: N8V, p_tot: S12.fl || 0 })
        .then((d) => { if (d && d.novejsi) S.synced = false; })
        .catch(() => {})
        .then(() => (saving = false));
    }
    // zkušební verze: smaže zálohu postupu a lety hráče na serveru; od té chvíle se už nic neukládá (stránka se hned načte znovu)
    function reset() {
      if (!on()) return Promise.resolve();
      S.dead = true;
      return rpc("nr_postup_smaz").catch((e) => {
        S.dead = false;
        throw e;
      });
    }
    // K49: odhlášení. Nejdřív doposlat peněženku a zálohu postupu (nejdéle 4 s), pak zrušit přihlášení; chyba = hráč zůstává přihlášený.
    function bye() {
      if (typeof sb === "undefined" || !sb || !sb.auth) return Promise.reject(new Error("bez knihovny"));
      const lim = (p, ms, er) => Promise.race([p, new Promise((y, n) => setTimeout(er ? n : y, ms))]);
      return lim(on() ? PEN.flush().then(() => rpc("nr_postup_uloz", { p_data: snap(), p_v: N8V, p_tot: S12.fl || 0 })).catch(() => {}) : Promise.resolve(), 4000)
        .then(() => {
          S.dead = true;
          return lim(sb.auth.signOut(), 8000, true);
        })
        .then((r) => {
          if (r && r.error) throw r.error;
        })
        .catch((e) => {
          S.dead = false;
          throw e;
        });
    }
    // jednou za spuštění: když má server novější postup (víc letů), převezme se a hra se načte znovu
    function pull() {
      if (!on() || S.synced) return;
      S.synced = true;
      rpc("nr_postup_nacti")
        .then((d) => {
          if (!d || !d.data || !(+d.tot > (S12.fl || 0))) return save();
          const p = pre(), del = [];
          for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(p) && !/^penq?$/.test(k.slice(p.length))) del.push(k); }
          del.forEach((k) => localStorage.removeItem(k));
          for (const k in d.data) localStorage.setItem(p + k, d.data[k]);
          location.reload();
        })
        .catch(() => {});
    }
    addEventListener("pagehide", () => save());
    document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
    // --- odměny po uzávěrce (menu): okno s výsledkem a vyzvednutím
    let prT = 0;
    function menu() {
      // K30: hra spuštěná bez připojení se k serveru přihlásí, jakmile to jde (fronta peněženky, obchod)
      if (can() && (S.avail !== true || S.pen === null) && navigator.onLine !== false && performance.now() - prT > 15000) {
        prT = performance.now();
        probe();
      }
      if (!on()) return;
      pvNote();
      PEN.flush().then(() => PEN.note());
      PEN.note();
      pull();
      setTimeout(vanCheck, 350);
      setTimeout(chyCheck, 500);
      setTimeout(novCheck, 700);
      if (performance.now() - S.odmT < 60000 && S.odmT) return;
      S.odmT = performance.now();
      rpc("nr_odmeny").then((L) => {
        // K58: přes otevřený vánoční dárek se výsledky neukážou, počkají na další menu
        if (ov.querySelector(".n8van")) S.odmT = 0;
        else if (L && L.length) resWin(L[0]);
      }).catch(() => {});
    }
    // K58: vánoční dárek čeká na serveru → okno v menu, jakmile v něm není jiné. Zavřený bez rozbalení se vrátí při dalším spuštění hry.
    let vanT = 0;
    function vanCheck() {
      clearTimeout(vanT);
      const o = S.info && S.info.vanoce;
      if (!o || S.vanX || !on() || st !== "menu" || screen !== "menu" || !ov.querySelector(".ak-menu")) return;
      if (ov.querySelector(".n8ov,.k7w,.ovl")) return void (vanT = setTimeout(vanCheck, 1500));
      N8U.vanoce(
        o,
        (done) =>
          rpc("nr_vyzvednout", { p_id: o.id })
            .then((d) => {
              // ok = false: dárek už je vyzvednutý na jiném zařízení – rámeček a titul platí i tak, dárky už v peněžence jsou
              S.info.vanoce = null;
              if (d && d.ok) {
                SFX.play("claim");
                if (d.pen) PEN.apply(d.pen);
                const sn = document.getElementById("sackN");
                if (sn) sn.textContent = akN(bank);
              }
              done(true);
              return rpc("nr_info").then((i) => { S.info = i; S.kosm = (i && i.kosm) || S.kosm; }).catch(() => {});
            })
            .catch(() => done(false)),
        () =>
          rpc("nr_profil_uloz", { p_look: null, p_ramecek: VAN26.frame, p_titul: VAN26.title, p_lvl: lvlGet().lvl, p_med: medCnt() })
            .then(() => { if (S.info) S.info.ramecek = VAN26.frame, S.info.titul = VAN26.title; akAvaFr(); say(VAN26.later, 3200); })
            .catch(() => say(VAN26.err)),
        () => (S.vanX = true),
      );
    }
    // K72: odměna za nahlášenou chybu čeká na serveru → stejné okno jako vánoční dárek (ten má přednost). Po vyzvednutí se zeptá na další.
    let chyT = 0;
    function chyCheck() {
      clearTimeout(chyT);
      const o = S.info && S.info.chyba;
      if (!o || S.chyX || !on() || st !== "menu" || screen !== "menu" || !ov.querySelector(".ak-menu")) return;
      if ((S.info.vanoce && !S.vanX) || ov.querySelector(".n8ov,.k7w,.ovl")) return void (chyT = setTimeout(chyCheck, 1500));
      const C = CHYBA, t = o.titul && N8U.TI[o.titul] ? o.titul : null;
      N8U.vanoce(
        o,
        (done) =>
          rpc("nr_vyzvednout", { p_id: o.id })
            .then((d) => {
              S.info.chyba = null;
              if (d && d.ok) {
                SFX.play("claim");
                if (d.pen) PEN.apply(d.pen);
                const sn = document.getElementById("sackN");
                if (sn) sn.textContent = akN(bank);
              }
              if (t && S.kosm && S.kosm.tituly && S.kosm.tituly.indexOf(t) < 0) S.kosm.tituly.push(t);
              done(true);
              return rpc("nr_info").then((i) => { S.info = i; S.kosm = (i && i.kosm) || S.kosm; }).catch(() => {});
            })
            .catch(() => done(false)),
        () => {
          if (t)
            rpc("nr_profil_uloz", { p_look: null, p_ramecek: null, p_titul: t, p_lvl: lvlGet().lvl, p_med: medCnt() })
              .then(() => { if (S.info) S.info.titul = t; say(C.later, 3200); })
              .catch(() => say(C.err));
          chyT = setTimeout(chyCheck, 1200);
        },
        () => (S.chyX = true),
        { h1: C.h1, p1: C.p1, open: C.open, h2: C.h2, p2: t ? C.pT : C.pG, wear: t ? C.wear : C.ok, title: t, titleN: t && N8U.TI[t], ti: C.ti, gi: C.gi, err: C.err },
      );
    }
    // K73/K99: okno „Co je nového“ samo vyskočí jen po velkém updatu (řádek NOVE.V s okno: true), jednou a jen tomu, kdo už hrál. O malých
    // updatech řekne štítek u ozubeného kola (novTag) a seznam v Nastavení (novOpen).
    let novT = 0;
    function novCheck() {
      clearTimeout(novT);
      const q = NOVE.V.find((x) => x.okno);
      if (!q || novBot() || novCti("noveo") === q.v || st !== "menu" || screen !== "menu" || !on() || !ov.querySelector(".ak-menu")) return;
      if (!nFl) return novPis("noveo", q.v);
      if ((S.info && ((S.info.vanoce && !S.vanX) || (S.info.chyba && !S.chyX))) || ov.querySelector(".n8ov,.k7w,.ovl")) return void (novT = setTimeout(novCheck, 1500));
      const host = ov.querySelector(".ak-st");
      host.insertAdjacentHTML("beforeend", '<div class="n8ov n8nov"><div class="n8pn n8np"><button class="n8x">' + ai("x") + '</button><div class="n8hh"><span>' + q.n + '</span><em class="n8nv">' + q.v + '</em></div><div class="n8nl">' + q.it.map((t, i) => (q.hl && i === q.it.length - 1 ? '<div class="n8hl">' : "<div>") + t + "</div>").join("") + '</div><button class="n8btn n8nb">' + NOVE.ok + "</button></div></div>");
      const w = host.lastElementChild;
      w.addEventListener("pointerdown", (e) => e.stopPropagation());
      w.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target !== w && !e.target.closest(".n8x,.n8nb")) return;
        novPis("noveo", q.v);
        w.remove();
      });
    }
    function resWin(o) {
      N8U.results(o, (w) => {
        rpc("nr_vyzvednout", { p_id: o.id })
          .then((d) => {
            if (d && d.ok) {
              SFX.play("claim");
              // K30: odměnu připsal server do peněženky (stav přijde s odpovědí); starší SQL bez peněženky = jako dřív
              if (d.pen) PEN.apply(d.pen);
              else bank += d.darky || 0;
              LS.set("xm-santa-bank", bank);
              if (d.veci && d.veci.stopa === "korunky") LS.set("xm-santa-n8k", 1);
              const sn = document.getElementById("sackN");
              if (sn) sn.textContent = akN(bank);
              save();
            }
            w.remove();
            S.odmT = 0;
            menu();
          })
          .catch(() => w.remove());
      });
    }
    // --- karta jiného hráče (jen základ)
    function card(name) {
      if (!name) return;
      if (!on()) return say(TX.noCard);
      rpc("nr_karta", { p_jmeno: name }).then((c) => (c ? N8U.card(c) : say(TX.noCard))).catch(() => say(TX.noCard));
    }
    // krátká hláška dole na obrazovce (klepnutí, které nemůže nic otevřít, nesmí zůstat bez odezvy)
    function say(t, ms) {
      const h = [...document.querySelectorAll(".ak-st")].pop() || document.querySelector(".sh-root"); // K51: i v obchodě
      if (!h) return;
      h.querySelectorAll(".n8say").forEach((e) => e.remove());
      const e = document.createElement("div");
      e.className = "n8say";
      e.textContent = t;
      h.appendChild(e);
      setTimeout(() => e.remove(), ms || 2400);
    }
    // --- kolečko 1/2/3 u hodnoty ve statistikách (label → klíč souhrnu na serveru)
    const SK = { "Počet letů": ["fl"], "Celkem ve vzduchu": ["air"], "Nejdelší let": ["lng"], Nejdál: ["best"], Dárky: ["g", "gMx"], Komíny: ["del", "delMx"], "Těsné průlety": ["near", "nearMx"], "Celé řady": ["row", "rowMx"], "Zlaté dárky": ["gold", "goldMx"], "Sebrané bonusy": ["pu", "puMx"] };
    function mk(label, i) {
      if (!on()) return "";
      const k = (SK[label] || [])[i],
        m = k && S.nej[k];
      return m >= 1 && m <= 3 ? '<i class="n8m n8m' + m + '">' + m + "</i>" : "";
    }
    const korunky = () => !!LS.get("xm-santa-n8k", 0) || !!(S.kosm && S.kosm.korunky);
    // vlastní karta: sloty Rámeček a Titul ukazují výběr a otevřou nabídku odemčených
    function slots(w) {
      const I = S.info || {};
      w.querySelectorAll(".k7slot").forEach((el) => {
        const fr = el.dataset.k === "frame", cur = fr ? I.ramecek : I.titul, nm = cur && (fr ? N8U.FR : N8U.TI)[cur];
        el.classList.add("n8on");
        if (nm) el.querySelector("span").textContent = nm;
        if (fr && cur) el.querySelector("i").className = "n8sq n8f-" + cur;
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          N8U.pick(el.dataset.k, cur, (v) => {
            rpc("nr_profil_uloz", { p_look: null, p_ramecek: fr ? v : null, p_titul: fr ? null : v, p_lvl: lvlGet().lvl, p_med: medCnt() })
              .then(() => rpc("nr_info"))
              .then((d) => {
                S.info = d;
                S.kosm = d && d.kosm;
                akAvaFr();
                if (w.isConnected) { w.remove(); k7CardOpen(); }
              })
              .catch(() => {});
          });
        });
      });
    }
    document.head.insertAdjacentHTML(
      "beforeend",
      "<style>.n8m{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;font-style:normal;font-size:17px;color:var(--ak-deep);margin-right:8px;vertical-align:middle;padding-top:3px;box-sizing:border-box}" +
        ".n8m1{background:#FFD21F;box-shadow:0 3px 0 #C28400}.n8m2{background:#fff;box-shadow:0 3px 0 #A9BEF0}.n8m3{background:#FFAE2B;box-shadow:0 3px 0 #C28400}" +
        ".n8w{gap:16px}.n8h{display:flex;align-items:center;gap:14px;font-size:40px}.n8h .ak-ic{font-size:48px}.n8h span{font-size:24px;color:var(--ak-ice)}" +
        ".n8pod{display:flex;gap:12px}.n8p{display:flex;align-items:center;gap:8px;font-size:26px;background:var(--ak-bg);border-radius:16px;padding:8px 16px 4px}.n8p i{font-style:normal;color:var(--ak-yellow)}" +
        ".n8me{font-size:30px}.n8g{display:flex;align-items:center;gap:10px;font-size:34px}.n8g .ak-ic{font-size:44px}.n8g span{font-size:22px;color:var(--ak-ice)}" +
        ".n8sg{grid-template-columns:repeat(4,1fr)!important}.n8ach{display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:22px}.n8ach span{background:var(--ak-bg);border-radius:14px;padding:6px 12px 2px}</style>",
    );
    probe();
    addEventListener("online", () => {
      if (S.avail !== true || S.pen === null) probe();
    });
    return { on, can, probe, start, end, board, card, menu, mk, prof, save, reset, bye, korunky, rpc, slots, rmOn, rmStart, say, offTxt: () => S.off, st: () => S, TX };
  })();
  // <<< K20
  // >>> K92-ucet: NABÍDKA ÚČTU HOSTOVI, AŽ HO HRA BAVÍ. Host hraje hned bez účtu; po 8. letu nebo po dokončení Lesa (co přijde
  // dřív) dostane v menu jednou okno „Ulož si postup“, znovu nejdřív za dalších 15 letů a celkem nejvýš třikrát (xm-santa-ucn =
  // { n: kolikrát, fl: při kolikátém letu naposledy }). Nikdy za letu, bez připojení ani přes jiné okno. „Založit účet“ vede na
  // přihlašovací stránku (index.html?ucet=novy), která po založení účtu převezme postup a vrátí hráče do hry. Trvale je stejná
  // cesta v Nastavení (akSetH). Sady kontrol okno nevidí (jako „Co je nového“); zapne ho klíč ucet-ukaz.
  const UCN = (() => {
    const T = { h: "Ulož si postup", p: "S účtem o něj nepřijdeš a dostaneš se do žebříčku.", ano: "Založit účet", ne: "Teď ne" },
      URL = "index.html?ucet=novy",
      PO = 8,
      DALSI = 15,
      MAX = 3;
    let tm = 0;
    const host = () => !!GU.web && /-host$/.test(GU.sid || "") && !MER.on;
    const stav = () => Object.assign({ n: 0, fl: 0 }, LS.get("xm-santa-ucn", null) || {});
    const cas = () => {
      const s = stav();
      return s.n < MAX && (s.n ? nFl - s.fl >= DALSI : nFl >= PO || pasU >= 1);
    };
    function okno() {
      const h = ov.querySelector(".ak-st");
      if (!h || h.querySelector(".n8uc")) return;
      h.insertAdjacentHTML("beforeend", '<div class="n8ov n8uc"><div class="n8pn n8up"><button class="n8x" aria-label="' + TXT7.close + '">' + ai("x") + '</button><h3>' + T.h + "</h3><p>" + T.p + '</p><a class="n8btn" href="' + URL + '">' + T.ano + '</a><button class="ak-chip n8un">' + T.ne + "</button></div></div>");
      const w = h.lastElementChild;
      w.addEventListener("pointerdown", (e) => e.stopPropagation());
      w.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === w || e.target.closest(".n8x,.n8un")) w.remove();
      });
    }
    function check() {
      clearTimeout(tm);
      if (!host() || !cas() || navigator.onLine === false) return;
      try { if (navigator.webdriver && !localStorage.getItem("ucet-ukaz")) return; } catch (e) {}
      tm = setTimeout(() => {
        if (st !== "menu" || screen !== "menu" || !ov.querySelector(".ak-menu") || !cas()) return;
        if (ov.querySelector(".n8ov,.k7w,.ovl,.ak-pz,.mapw,.odb,.oh-q,.in-q,.k19rc,.mnw,.nso,.ohw")) return void check();
        LS.set("xm-santa-ucn", { n: stav().n + 1, fl: nFl });
        okno();
      }, 1400);
    }
    document.head.insertAdjacentHTML(
      "beforeend",
      "<style>.n8up{width:760px;max-width:calc(100% - 40px);padding:44px 48px 36px;gap:18px;align-items:center;text-align:center}.n8up h3{margin:0;font-weight:inherit;font-size:54px;line-height:1.05}" +
        "#ov .n8up p{margin:0 0 10px;font-size:30px;line-height:1.25;color:var(--ak-ice);text-wrap:balance}#ov .n8up .n8btn{text-decoration:none;color:var(--ak-deep)}.n8up .n8un{margin-top:6px}</style>",
    );
    return { check, okno, host, URL, T, stav };
  })();
  // <<< K92-ucet
