  // >>> K62 – OBRAZOVKA PO LETU (vybráno 24. 12.: návrh „Cesta“; K81 26. 12.: „Celý rok jako cesta“). Nadpis rok · pořadí pasáže · název ·
  // procento, pod ním jedna cesta celým rokem (já nad ní, nejbližší soupeř z žebříčku pod ní), přírůstek dárků, Znovu a u něj Náskok a Štít.
  // Splněné mise, nová úroveň, medaile a posun v žebříčku jen naskočí a zmizí. Všechno ostatní je v okně Podrobnosti.
  showEnd.again = function () {
    showEnd(true);
  };
  let endQuiet = false;
  // pasáže, které let opravdu proletěl (od místa startu po místo pádu). tt = čas od začátku roku (rok 1: kapitoly). k = pořadí v roce od 0
  function akFlown(tt) {
    const from = yMode ? yFromP : secFrom % 3,
      L = yMode ? YH : CHT,
      max = yMode ? 7 : 2,
      P = [];
    for (let k = from; k <= max && (k === from || tt >= k * L); k++)
      P.push({ k: yMode ? k : pas * 3 + k, u: Math.max(0, Math.min(1, (tt - k * L) / L)), im: yMode ? LPH[k] : pas * 3 + k });
    return P;
  }
  // soupeř z řádků žebříčku ({ pos, nm, sc, me, r }): nejbližší nad námi a porovnání postupu
  function p3Riv(rows) {
    const mi = (rows || []).findIndex((r) => r.me),
      up = mi > 0 ? rows[mi - 1] : null;
    if (!up || !(up.sc >= rows[mi].sc)) return null;
    const a = postupSc(rows[mi].sc),
      b = postupSc(up.sc);
    if (!a || !b) return null;
    const d = a.s8 == null && a.N === b.N && a.i === b.i ? b.pc - a.pc : -1,
      nm = "<b>" + esc(up.nm || "") + "</b>";
    return { nm: up.nm || "", sc: up.sc, b, look: up.r && up.r.look, fr: up.r && up.r.frame, tx: d >= 0 ? nm + " je " + (d < 1 ? "těsně" : d + "\u00a0%") + " před tebou" : nm + " už je dál: " + (b.N !== a.N ? "Rok " + b.N + " · " : "") + posT(b) + " · " + b.nm };
  }
  // fr = rámeček hráče (K58), jen u přihlášených
  const p3Ava = (look, sz, fr) => {
    if (fr && N8.on() && N8U.FR[fr]) return N8U.head(look || null, sz, fr, "p3av");
    let u = "";
    try {
      u = avaH(look || null, sz * 2);
    } catch (e) {}
    return u ? '<img src="' + u + '" alt="" width="' + sz + '" height="' + sz + '">' : '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '">' + AKP.trophy + "</svg>";
  };
  // K81: obrázek pasáže v plných tlumených barvách (šedší a tmavší), bez filtru: přepočítá barvy v SVG
  const p3Dim = (svg, sat, mix) =>
    svg.replace(/#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/gi, (m, h) => {
      if (h.length === 3) h = h.replace(/./g, "$&$&");
      const n = parseInt(h, 16),
        y = 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255),
        f = (c, t) => Math.round((c + (y - c) * sat) * (1 - mix) + t * mix);
      return "rgb(" + f(n >> 16, 27) + "," + f((n >> 8) & 255, 42) + "," + f(n & 255, 94) + ")";
    });
  // Náskok a Štít u Znovu: klepnutí dělá to samé co v menu (oneNx, K66): Náskok 0 ↔ 1, Štít 0 → 1 → 2 → 0
  function p3One(k) {
    const i = oneInfo(k),
      nx = oneNx(k),
      no = !i.n && (nx === "lock" || bank < i.price),
      nm = k === "head" ? TXT4.head : TXT4.shield;
    return (
      '<button class="p3o' + (i.n ? " on" : "") + (no ? " no" : "") + '" data-p3="' + k + '" data-nx="' + nx + '"><svg viewBox="0 0 24 24">' + SHI[k] + "</svg><b>" + nm + (k === "sh" && i.n ? " " + i.n + "×" : "") + "</b>" +
      (nx === "back" ? '<u class="vr">' + TXT4.giveBack + "</u>" : nx === "lock" ? "<u>" + ai("lock") + "</u>" : "<u>" + (i.n ? "+" : "") + gi() + i.price + "</u>") + "</button>"
    );
  }
  // oslavy: naskočí (dvě vedle sebe, jen když se obě vejdou), 2,8 s stojí, zmizí. Místo pro ně je v rozložení pořád volné.
  const p3Chip = (q, i) =>
    '<div class="p3c ' + q.c + '" style="animation-delay:' + 0.3 * i + 's"><i>' + (q.svg || ai(q.ic)) + (q.n ? "<b>" + q.n + "</b>" : "") + "</i><span>" + (q.t ? "<small>" + q.h + "</small>" + q.t : q.h) + "</span>" + (q.r || "") + "</div>";
  function p3Run(box, C, konec) {
    let i = 0,
      on = false;
    const step = () => {
      if (!box.isConnected) return;
      box.innerHTML = "";
      on = i < C.length;
      box.classList.toggle("on", on);
      if (!on) return konec();
      box.innerHTML = C.slice(i, i + 2).map(p3Chip).join("");
      const w = [...box.children].reduce((a, e) => a + e.offsetWidth + 16, 0),
        n = box.children.length < 2 || w > 1130 - box.parentNode.querySelector(".p3sum").offsetWidth ? 1 : 2;
      if (n < 2 && box.children.length > 1) box.lastChild.remove();
      SFX.play("claim");
      i = Math.min(C.length, i + n);
      const T = Math.max(...C.slice(i - n, i).map((q) => q.T || 2800));
      setTimeout(() => box.isConnected && [...box.children].forEach((e) => e.classList.add("out")), T);
      setTimeout(step, T + 350);
    };
    if (C.length) {
      on = true;
      setTimeout(step, 1000);
    }
    // přidat oslavu později (posun v žebříčku ze serveru)
    return (q) => {
      C.push(q);
      if (!on) {
        on = true;
        setTimeout(step, 60);
      }
    };
  }
  // čísla letu v Podrobnostech: osm dlaždic, pod popiskem dárky, které přinesly; mimořádné odměny jako řádek štítků
  function p3Nums(gf, n, gb, X) {
    const C = (ic, lab, c, g) => '<span class="p3v' + (c > 0 || g > 0 ? "" : " z") + '" data-g="' + g + '"><b>' + ai(ic) + akN(c) + "</b><em>" + lab + "</em><i>" + (g > 0 ? "+" + akN(g) + ai("gift") : "") + "</i></span>",
      E = (lab, g) => (g > 0 ? '<span class="x" data-g="' + g + '">' + lab + " <b>+" + akN(g) + "</b>" + ai("gift") + "</span>" : "");
    return (
      '<div class="p3vs">' +
      C("gift", TXTU.rGift, gf, gf + gb.x2 + gb.val + (gb.let || 0) + gb.bag) + C("row", TXTU.rRow, n.row, gb.row) + C("chim", TXTU.rChim, n.del, gb.del) + C("near", TXTU.rNear, n.near, gb.near) +
      C("smash", TXTU.rSmash, n.smash, gb.smash) + C("bonus", TXTU.k18pu, X.pu, 0) + C("k14gold", TXTU.k18gold, X.goldN, X.gold) + C("star", TXTU.k18st, X.st, 0) +
      '</div><div class="p3ex">' + E(X.won ? (yMode ? TXTU.k14yr : TXTU.k14home) : TXTU.k11ch, X.chp) + E(TXTU.k18lv, X.lvG) + E(TXTU.k11bdg, X.bdg) + "</div>"
    );
  }
  function showEnd(quiet) {
    if (MER.on) return merEnd(0);
    screen = "end";
    endQuiet = !!quiet;
    fsShow(true);
    ov.className = "akOn";
    // K21: po letu v Rudém měsíci skóre, rekord týdne a pruh čtyř krajin místo cesty
    const R21 = K21.fly && K21.res,
      R8E = R8.fly && R8.res, // K93: rok 8 = vteřiny
      sc = R21 ? K21.res.sc : score(),
      rec = R21 ? K21.res.wb : yMode ? ybest : best,
      isBest = R21 ? K21.res.nw : R8E ? R8E.nw : sc >= rec && sc > 0 && (yMode || !(ybest > 0)),
      tt = passDone || won ? PEND : t,
      bt0 = pbtGet();
    if (!quiet && !yMode && tt > bt0[pas]) {
      bt0[pas] = tt;
      LS.set("xm-santa-pbt", bt0);
    }
    // přírůstek konta = dárky z letu + zlatý dárek + kapitola / domov / rok + nová úroveň
    const K7 = die.k7 || null,
      lvG = (K7 && K7.gifts) || 0,
      bdg = die.bdg || 0,
      gold = Math.min(Math.max(0, (die.bonus || 0) - lvG), GG.goldG || 0),
      chp = Math.max(0, (die.bonus || 0) - lvG - gold),
      earn = (die.gEarn || 0) + (die.bonus || 0) + bdg,
      next = passDone && pas < 3,
      full = next || won,
      ods = quiet ? [] : odStep(), // K63: co se tímhle letem odemklo
      ms = mnVidi("mise"),
      MV = (ms && die.k11) || { m: [], dm: null },
      F7 = (K7 && K7.F) || {},
      F = R21 || R8E ? [] : akFlown(!yMode ? tt : won ? 4 * PEND : pas * PEND + t),
      z = F[F.length - 1] || { k: 0, u: 0, im: 0 },
      nP = yMode ? 8 : 12,
      Y = lpY(),
      pc = full ? 100 : lpPc(z.u),
      nIm = z.k + 1 >= nP ? 12 : yMode ? LPH[z.k + 1] : z.k + 1,
      nNm = nIm === 12 ? "Domů" : lpNm(yMode, z.k + 1),
      nm = lpNm(yMode, z.k),
      buy = mnVidi("obchod") && canUp(), // Obchod jen když má hráč na nové vylepšení (jinak přes Domů)
      ones = mnVidi("vybava") && !R21 && !R8E ? ["head", "sh"].map((k) => '<div class="p3os">' + p3One(k) + "</div>") : ["", ""],
      star = (n) => '<em class="p3s">+' + n + ai("star") + "</em>",
      gift = (n) => '<em class="p3g">+' + akN(n) + ai("gift") + "</em>",
      BT = (ic, lab) => '<button class="ak-btn main go" id="go">' + ai(ic) + lab + "</button>";
    const C = [];
    if (!quiet) {
      if (ods.length) C.push({ c: "ptr", ic: "check", h: "Odemčeno", t: ods.map((q) => q.n).join(", "), T: 2800 + 500 * (ods.length - 1) });
      if (chp > 0) C.push({ c: "pmi", ic: "check", h: won ? (yMode ? TXTU.k14yr : TXTU.k14home) : TXTU.ribChap, r: gift(chp) });
      for (const q of MV.m) if (q.done) C.push({ c: "pmi", ic: "check", h: "Mise splněna", t: q.done.txt, r: star(q.done.s) });
      if (MV.dm && MV.dm.done) C.push({ c: "pmi", ic: "check", h: "Mise dne splněna", t: MV.dm.t, r: star(K7D.dmStars) });
      for (const u of (ms && K7 && K7.ups) || []) C.push({ c: "plv", ic: "star", h: "Úroveň " + u.lvl, r: gift(u.gifts), n: u.lvl });
      if (mnVidi("med")) for (const b of medNew) C.push({ c: "pmd", svg: K12MED(b.tier || 3), h: TXT12.nw, t: b.n + (b.tier ? " – " + MEDT[b.tier] : "") });
      medNew = [];
    }
    SK.v = bank;
    const badge = isBest ? '<div class="p3nr">' + TXTU.ribBest + "</div>" : "", // K85: v Rudém měsíci bez rekordu žádný štítek
      // K81: celý rok jako jedna cesta. Ikony všech pasáží roku a domek; px(q) = střed q-té ikony. Dřív hotové (před startem letu) zeleně,
      // tenhle let žlutě od ikony se štítkem START po portrét, zbytek tlumeně. Poloha v poslední pasáži = podíl mezery mezi ikonami
      // (yX), takže je znát i 9 %. U portrétu není procento (je v nadpisu), ale cíl: jméno příští pasáže.
      yW = nP > 8 ? 54 : 64,
      ySt = (1160 - yW) / nP,
      px = (q) => yW / 2 + q * ySt,
      yA = F.length ? F[0].k : 0,
      yX = full ? px(z.k + 1) : px(z.k) + yW / 2 + 5 + z.u * (ySt - yW - 10),
      still = quiet || isLowFx(),
      yCh = (k) => Math.min(3, (k / (nP / 4)) | 0),
      yIm = (k) => (k >= nP ? 12 : yMode ? LPH[k] : k),
      path = () => {
        let o =
          '<div class="p3y" style="--w:' + yW + 'px" role="img" aria-label="Pasáž ' + (z.k + 1) + " z " + nP + '" data-a="' + yA + '" data-k="' + z.k + '" data-u="' + z.u.toFixed(4) + '" data-x="' + yX.toFixed(1) + '">' +
          '<s class="p3ys g" style="left:' + px(0) + "px;width:" + (px(nP) - px(0)) + 'px"></s>' + (yA > 0 ? '<s class="p3ys d" style="left:' + px(0) + "px;width:" + (px(yA) - px(0)) + 'px"></s>' : "") +
          '<s class="p3ys y" style="left:' + px(yA) + "px;width:" + (still ? yX - px(yA) : 0) + 'px"></s>';
        for (let c = 0; c < 4; c++) o += '<span class="p3yc' + (yCh(yA) <= c && c <= yCh(z.k) ? " on" : "") + '" style="left:' + (px((c * nP) / 4) - yW / 2) + "px;width:" + ((nP / 4 - 1) * ySt + yW) + "px;--cc:" + LPC[c] + '">' + PAS[c].n + "</span>";
        for (let k = 0; k <= nP; k++) {
          const c = k === nP ? (won ? "y hm" : "f hm") : k < yA ? "d" : k <= z.k ? "y" + (quiet ? "" : " nw") : "f",
            svg = lpSvg(yIm(k));
          o += '<span class="p3yn ' + c + (k === yA ? " st" : "") + '" style="left:' + (px(k) - yW / 2) + "px;--d:" + (0.3 + 0.12 * (k - yA)).toFixed(2) + 's"><svg viewBox="0 0 64 60">' + (c[0] === "f" ? p3Dim(svg, 0.7, 0.45) : c === "d" ? p3Dim(svg, 0.25, 0.2) : svg) + "</svg>" + (k < nP ? "<i>" + (k === yA ? "start" : k + 1) + "</i>" : "") + "</span>";
        }
        const dal = "<span><small>další:</small> " + (nIm === 12 ? "domů" : nNm) + "</span>";
        return o + '<span class="me" style="left:' + (still ? yX : px(yA)) + 'px">' + p3Ava(null, 56, (N8.st().info || {}).ramecek) + "<b>" + (won ? "<span>doma!</span>" : next ? "<span>hotovo!</span>" + dal : dal) + "</b></span></div>";
      },
      PM = R21 ? null : postupSc(postupMy());
    ov.innerHTML =
      '<div class="ak-st scr ak-end p3' + (R21 ? " k21e" : "") + (quiet ? " qk" : "") + (next ? " p3nxt" : "") + (isLowFx() ? " p3lo" : "") + '">' +
      akScene("end") +
      '<div class="p3a">' + (R21 ? "" : badge) +
      (R21
        ? '<div class="p3h">' + badge + (K21.res.k > 1 ? '<em class="yrt">' + t21("kolo", { n: K21.res.k }) + "</em>" : "") + '<span id="cnt">' + akN(quiet ? sc : 0) + "</span></div>" + k79H()
        : R8E ? '<div class="p3h r8h"><em class="yrt rk6">Tajný rok 8</em><span>' + R8E.s + ' s</span></div><p class="r8p">' + (R8E.nw && R8E.wb && R8.wb ? "O " + (R8E.s - R8.wb) + " s dál než minule" : R8E.nw ? "První zápis. Teď ho překonej." : "Rekord " + R8E.wb + " s, chybí " + (R8E.wb - R8E.s) + " s") + '</p><div class="r8k">' + R8.z.map((n, i) => '<span class="' + (R8E.k || i <= R8E.pas ? "on" : "") + '"><svg viewBox="0 0 64 60">' + PIC[i] + "</svg><b>" + PAS[i].n + "</b><i>" + (n ? "z roku " + n : "z roku 1") + "</i></span>").join("") + "</div>" : '<div class="p3h" style="font-size:' + Math.min(60, 1060 / (nm.length + 6)).toFixed(1) + 'px"><em class="yrt ' + pzB(Y) + '">' + tx("year", { n: Y }) + " · " + (z.k + 1) + "/" + nP + '</em><span id="cnt">' + nm + " · " + pc + " %</span></div>" + path()) +
      '<div class="p3got"><div class="p3sum"><span>+' + akN(quiet ? earn + (R21 ? K84.endB : 0) : 0) + "</span>" + ai("gift") + '</div><div class="p3cel"></div></div></div>' +
      '<div class="p3b">' + ones[0] + (next ? BT("next", TXTU.next) : BT("retry", TXTU.again)) + ones[1] + "</div>" +
      '<div class="p3sq">' + akSq("akHome", "home", TXTU.home).replace("</button>", ((od().b && od().b !== "naskok") || od().n.length ? '<i class="odt"></i>' : "") + "</button>") + (mnVidi("mapa") ? akSq("mapB", "map", TXTU.map) : "") + (next ? akSq("goR", "retry", TXTU.again) : "") + "</div>" +
      (buy
        ? '<button class="ak-btn sec ak-shop" id="shopO" aria-label="' + TXTU.shop + '">' + ai("shop") + '<span class="ak-shc"><span class="ak-sht">' + TXTU.shop + '</span><span class="ak-shn">' + ai("bag") + '<span id="sackN">' + akN(bank) + '</span></span></span><i class="ak-dot"></i></button>'
        : "") +
      '<button class="p3m" id="p3M">' + TXTU.det + ai("next") + "</button>" +
      '<div class="p3d" id="p3D" role="dialog" aria-label="' + TXTU.det + '" hidden><div class="p3db' + (ms ? "" : " nm") + '"><button class="svx" aria-label="' + TXTU.close + '">' + ai("x") + '</button><div class="p3dl"><h3>' + TXTU.thisFl + "</h3>" +
      p3Nums(gifts, N, GB, { lvG, gold, chp, bdg, won, pu: F7.pu || 0, goldN: Math.round((GG.goldG || 0) / 50), st: (K7 && K7.stars) || 0 }) +
      (PM ? '<div class="p3fr ' + pzB(PM.N) + '"><svg viewBox="0 0 64 60">' + lpSvg(PM.i) + "</svg><div><span><em>" + TXTU.ribFar + "</em>" + tx("year", { n: PM.N }) + " · " + posT(PM) + "<b>" + posP(PM) + '</b></span><strong>' + PM.nm + '</strong><p><i style="width:' + PM.pc + '%"></i></p></div></div>' : R21 ? '<div class="p3fr rmf">' + k21MoonH(76) + "<div><span><em>" + TXT21.name + "</em></span><strong>" + (isBest ? t21("recNew", { k: K21.res.k }) : t21("rec", { n: akN(rec), k: K21.res.k })) + "</strong></div></div>" : "") +
      '</div><div class="p3dr">' + (ms ? "<h3>" + TXT7.ms + "</h3>" + msHtml() : "") + (GYW && mnVidi("pohar") ? '<button class="k11b" id="k11B" aria-label="' + TXTU.board + '"></button>' : "") + "</div></div></div></div>";
    ov.style.display = "block";
    const root = ov.querySelector(".scr"),
      $ = (q) => root.querySelector(q);
    bind();
    if (next) {
      // „Další kapitola“ pokračuje hned za dokončenou, „Znovu“ ji letí od začátku
      selSec(pas * 3 + 3);
      $("#goR").addEventListener("click", (e) => {
        e.stopPropagation();
        selSec(pas * 3);
        start();
      });
    } else akSelBack();
    root.classList.toggle("k14s", root.getBoundingClientRect().width < 896); // telefon: větší drobné písmo
    // K81: cíl u portrétu stojí vpravo; kdyby přečníval cestu, přejde vlevo (měří se skutečná šířka textu)
    if (!R21 && !R8E && yX + 44 + $(".p3y .me b").offsetWidth > 1160) $(".p3y .me").classList.add("r");
    // cesta dojede na místo (při méně efektech tam stojí hned), počet dárků a skóre Rudého měsíce doběhnou od nuly
    if (!quiet) {
      if (!R21 && !R8E && !still)
        setTimeout(() => {
          if (!root.isConnected) return;
          $(".p3ys.y").style.width = yX - px(yA) + "px";
          $(".p3y .me").style.left = yX + "px";
        }, 260);
      const cs = $(".p3sum span"),
        cn = R21 && $("#cnt"),
        t0 = performance.now();
      (function an() {
        if (!cs.isConnected) return;
        const u = Math.min(1, (performance.now() - t0) / 900),
          e = 1 - Math.pow(1 - u, 3);
        cs.textContent = "+" + akN(Math.round(earn * e) + (R21 ? K84.endB : 0));
        if (cn) cn.textContent = akN(Math.round(sc * e));
        if (u < 1) setTimeout(an, 33);
        else endSumDone = true;
      })();
    }
    let endSumDone = !!quiet;
    const D = $(".p3d");
    // Náskok a Štít se představí tady u Znovu, až doběhnou oslavy (v menu leží pod Hrát, kam se bublina nevejde)
    const naskok = () => {
        const o = od();
        if (o.b !== "naskok" || !root.isConnected || !D.hidden || !odBub(root, ODK[4], "[data-p3=head]")) return;
        o.b = "";
        odUloz();
      },
      add = p3Run($(".p3cel"), C, naskok);
    // žebříček dorazí až po odpovědi serveru: soupeř (nejbližší nad hráčem) má větu pod cestou a ve stejném roce i hlavičku na cestě.
    // Rudý měsíc: místo v týdnu a kolik chybí na vyšší.
    const onRows = (rows, d) => {
      if (!root.isConnected) return;
      if (R21) {
        // K84: mety týdne a první let dne, které server právě připsal → oslavné karty a součet dárků
        if (!quiet && !K84.res) {
          const C84 = k84Cards(d);
          C84.forEach(add);
          if (C84.length && $(".p3sum span") && endSumDone) $(".p3sum span").textContent = "+" + akN(earn + K84.endB);
        }
        // K85: karta met týdne vlevo (jen se serverem, který mety zná, a s připojením); nově získané jsou v ní zvýrazněné
        const M84 = rows && k84Info(),
          om = $("#k85M");
        if (om) om.remove();
        if (M84) $(".p3a").insertAdjacentHTML("afterend", k85MetyH(M84, { po: 1, wb: k21Wb(), nw: (K84.res && K84.res.meta) || [] }));
        // K79: tabulka týdne kolem hráče, posun o místa, karta „Kdyby týden skončil teď“
        return k79Fill(root, rows, d, { sc, best: isBest, k: K21.res.k, quiet });
      }
      if (!quiet && d && d.rank && d.rank_old != null && d.rank < d.rank_old) add({ c: "ptr", ic: "trophy", h: TXTU.k11lb, t: "Teď jsi na " + d.rank + ". místě" });
      const v = p3Riv(rows);
      if (R8E) return;
      if (!v || v.sc <= sc) return; // tenhle let ho už překonal (server o něm ještě neví)
      // K81: je-li ve stejném roce, jeho hlavička visí pod cestou v mezeře mezi ikonami (čísla pasáží jsou pod ikonami, nepřekryje je);
      // kdo to je a o kolik je dál, říká věta pod cestou
      const rk = v.b.home ? nP - 1 : Math.max(0, Math.min(nP - 1, v.b.k - 1));
      if (v.b.N === Y && rk === yA) $(".p3yn.st").classList.add("p3sl"); // štítek START uhne doleva, hlavička je hned za ním
      if (v.b.N === Y) $(".p3y").insertAdjacentHTML("beforeend", '<span class="rv" data-k="' + rk + '" style="left:' + (px(rk) + yW / 2 + Math.max(20, Math.min(ySt - yW - 20, 5 + v.b.u * (ySt - yW - 10)))).toFixed(1) + 'px">' + p3Ava(v.look, 30, v.fr) + "</span>");
      $(".p3y").insertAdjacentHTML("beforeend", '<span class="p3rl">' + p3Ava(v.look, 30, v.fr) + "<span>" + v.tx + "</span></span>");
    };
    if (GYW) GYW.endBoard($("#k11B") || document.createElement("button"), 3, quiet, !!R21, onRows);
    else if (R21) onRows(null);
    const det = (v) => (e) => {
        e.stopPropagation();
        D.hidden = !v;
        if (v) k18Fit(root);
      };
    $("#p3M").addEventListener("click", det(true));
    $(".p3d .svx").addEventListener("click", det(false));
    D.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target === D) D.hidden = true;
    });
    (function bnd() {
      root.querySelectorAll("[data-p3]").forEach((b) =>
        (b.onclick = (e) => {
          e.stopPropagation();
          const k = b.dataset.p3,
            i = oneInfo(k);
          if (!PEN.open()) return N8.say(TXT30.slot), shShake(b);
          const nx = oneNx(k);
          if (nx === "back") while (ONE[k] > 0) oneBack(k);
          else if (nx === "lock") return N8.say(i.lock), shShake(b);
          else if (!oneBuy(k)) return shShake(b);
          SK.set(bank);
          if (!canUp() && $("#shopO")) $("#shopO").remove();
          root.querySelectorAll("[data-p3]").forEach((q) => (q.outerHTML = p3One(q.dataset.p3)));
          bnd();
        }));
    })();
    if (!quiet) k98Ukaz();
  }
  // <<< K62
  // pauza s nastavením: Pokračovat, Znovu, Menu a přepínače (klávesy Esc/P a mezerník řeší posluchač kláves)
  function setPause(v) {
    if (st !== "play" || paused === v) return;
    paused = v;
    hold = false;
    if (v) {
      screen = "pause";
      ov.className = "akOn akPz";
      ov.innerHTML = '<div class="ak-st"><div class="ak-pz">' + akSetH(true) + "</div></div>";
      ov.style.display = "block";
      const on = (id, f) =>
        document.getElementById(id).addEventListener("click", (e) => {
          e.stopPropagation();
          f();
        });
      on("resB", () => setPause(false));
      on("pzR", akRestart);
      on("pzM", akToMenu);
      akSetBind(ov);
      // dlouhý text mise zmenšit, aby se vešel na řádek i s počtem
      ov.querySelectorAll(".pzm span").forEach((e) => {
        for (let f = 21; f >= 15 && e.scrollWidth > e.clientWidth; f--) e.style.fontSize = f + "px";
      });
    } else {
      screen = "play";
      ov.style.display = "none";
      ov.innerHTML = "";
      last = performance.now();
      odpStart();
    }
  }
