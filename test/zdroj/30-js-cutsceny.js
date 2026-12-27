  // >>> CS
  // =====================================================================================================
  // ---------- CUTSCÉNY VE SVĚTĚ HRY „ARKÁDA“ (samostatný blok)
  // Scény se odehrávají přímo ve světě hry a plynule navazují na let: svět jede dál, postava letí sama,
  // shora a zdola zajedou černé filmové pruhy (0,4 s) a po scéně zase odjedou. Žádné titulky ani prolnutí do tmy.
  // Děj: úvod (st intro) Krampus ukradne Santovi saně se sobem a pytlem; konec kapitoly 1–3 (st pdone) Krampus na saních
  // mizí k další kapitole (město, nad mraky, zasažen bleskem k pólu); finále (st home) nouzové přistání u Santova domu,
  // skřítci Krampuse chytí; útěk (st ynew) Krampus znovu uletí = úvod dalšího roku. Podrobné časy jsou u každé scény.
  // Opakování: úvod jen při úplně prvním letu; plná verze konce kapitoly a finále jen poprvé v roce 1, jinak krátká
  // verze; útěk se hraje jednou, hned po finále. Evidence je v xm-santa-csseen podle roku a scény.
  // Přeskakování: při prvním zhlédnutí v roce 1 jen tlačítkem po 2 s, jinak klepnutím nebo mezerníkem.
  // Evidence zhlédnutí: xm-santa-csseen = { "rok:scéna": 1 }, scény i (úvod), e0–e2 (konec kapitoly), h (finále), n (útěk po finále).
  // Starý tvar bez roku (i, e0, e1, e2, h) se převede na rok 1.
  function csSeenLoad() {
    const o = LS.get("xm-santa-csseen", {}) || {},
      n = {};
    for (const k in o) {
      if (!o[k]) continue;
      if (/^\d+:(i|e[0-2]|h|n)$/.test(k)) n[k] = 1;
      else if (/^(i|e[0-2]|h)$/.test(k)) n["1:" + k] = 1;
    }
    return n;
  }
  const CS = { key: "", seen: csSeenLoad(), btn: null, P: {}, bar: 0, fall: [], done: false, bkF: -1, force: 0 };
  const csKey = () => (st === "intro" ? "i" : st === "pdone" ? "e" + Math.min(2, pas) : st === "home" ? "h" : st === "ynew" ? "n" : "");
  const PD = { v0: 0, y0: 0, skip: false };
  const csT = (k) => (k === "i" ? FX.it : k === "n" ? ynT : homeT);
  const csEnd = (k) => (k === "i" ? CI.end : k === "n" ? (C3.peace ? YPE : C3.V.yEnd) : k === "h" ? HT.end : C3.end);
  // po finále hned následuje útěk Krampuse: pruhy mezi scénami neodjedou
  const csKeep = (k) => k === "h" && C3.next;
  // rok, ke kterému se scéna počítá (hra mimo Další rok je vždy rok 1)
  const csYr = () => (yMode ? yr : 1);
  const csSeen = (k) => !!CS.seen[C3.Y + ":" + k];
  // klepnutím jde přeskočit scéna už viděná v tomto roce a každá scéna od roku 2 (první zhlédnutí v roce 1 jen tlačítkem)
  const csFree = (k) => tScn || C3.Y >= 2 || (csSeen(k) && !CS.done) || C3.short;
  // K90: každá scéna se v každém roce hraje jednou, a to celá; podruhé ve stejném roce se přeskočí (csRep). short = už viděná.
  // (CS.force: 1 = vždy plná, 2 = krátká verze jako do K89, jen pro nástroje)
  const csShort = (k) => (CS.force ? CS.force === 2 : !tScn && csSeen(k)),
    csRep = () => C3.short && !CS.force;
  function csMark(k) {
    if (tScn || csSeen(k)) return;
    CS.seen[C3.Y + ":" + k] = 1;
    LS.set("xm-santa-csseen", CS.seen);
  }
  // klepnutí kamkoli nebo mezerník (0,35 s po začátku, aby scénu neodklepl stisk z letu)
  function csTap() {
    const k = csKey();
    if (k && csFree(k) && csT(k) > 0.35) csSkip();
  }
  function csSkip() {
    const k = csKey();
    if (!k) return;
    csMark(k);
    SFX.csCut();
    if (st === "ynew") ySkipF = true;
    else storySkip();
  }
  // malé tlačítko „přeskočit“ v horním pruhu (prvek stránky, aby fungovalo i při otočeném plátně)
  function csBtn(show) {
    let b = CS.btn;
    if (!b) {
      if (!show) return;
      b = CS.btn = document.createElement("button");
      b.type = "button";
      b.id = "csSkip";
      b.title = "Přeskočit";
      b.setAttribute("aria-label", "Přeskočit");
      b.style.cssText =
        "position:absolute;right:1%;top:0;width:8%;height:8.5%;padding:0;margin:0;border:0;background:none;cursor:pointer;z-index:6;display:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation";
      b.innerHTML =
        '<svg viewBox="0 0 64 42" style="height:64%;display:block;margin:auto"><rect x="2" y="7" width="60" height="32" rx="10" fill="#6E8CDB"/><rect x="2" y="3" width="60" height="32" rx="10" fill="#fff"/><path d="M17 11l12 8-12 8zM30 11l12 8-12 8z" fill="#27439A"/><rect x="44" y="11" width="4.5" height="16" rx="1.5" fill="#27439A"/></svg>';
      b.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        e.preventDefault();
      });
      const go = (e) => {
        e.stopPropagation();
        e.preventDefault();
        csSkip();
      };
      b.addEventListener("pointerup", go);
      b.addEventListener("click", go);
      wrap.appendChild(b);
    }
    const d = show ? "block" : "none";
    if (b._d !== d) b.style.display = b._d = d;
  }
  // ----- pomocné kreslení (c = plátno, souřadnice návrhu)
  const csP = (d) => CS.P[d] || (CS.P[d] = new Path2D(d));
  const cF = (c, col, d) => {
    c.fillStyle = col;
    c.fill(csP(d));
  };
  const cR = (c, col, x, y, w, h, r) => {
    c.fillStyle = col;
    if (r) {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    } else c.fillRect(x, y, w, h);
  };
  const cC = (c, col, x, y, r) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  const cE = (c, col, x, y, rx, ry, a) => {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, rx, ry, a || 0, 0, 7);
    c.fill();
  };
  const cS = (c, col, w, d) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = "round";
    c.stroke(csP(d));
  };
  // vlastní pevná náhoda (stejné kulisy při každém spuštění)
  const csRng = (s) => () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const csStar4 = (c, col, x, y, r) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x, y - r);
    c.lineTo(x + r * 0.22, y - r * 0.22);
    c.lineTo(x + r, y);
    c.lineTo(x + r * 0.22, y + r * 0.22);
    c.lineTo(x, y + r);
    c.lineTo(x - r * 0.22, y + r * 0.22);
    c.lineTo(x - r, y);
    c.lineTo(x - r * 0.22, y - r * 0.22);
    c.fill();
  };
  // vzdálený smrček (silueta)
  function csTreeD(c, x, yb, h) {
    const s = h / 100;
    c.save();
    c.translate(x - 30 * s, yb - h);
    c.scale(s, s);
    cF(c, "#15357F", "M30 0 50 40H40L56 72H44L60 100H0L16 72H4L20 40H10Z");
    cF(c, "#102A68", "M30 0 50 40H40L56 72H44L60 100H30Z");
    cF(c, "#7C9AE8", "M30 0 41 22 34 18 30 25 26 18 19 22Z");
    c.restore();
  }
  // dárek s mašlí a tvrdým stínem (střed x,y; s = měřítko; k = barva 0–3)
  const CS_GC = [
    ["#F0303A", "#C81C28", "#FFD21F"],
    ["#3D8BFF", "#2364D6", "#fff"],
    ["#1FBF74", "#178F57", "#fff"],
    ["#FFD21F", "#F2B400", "#F0303A"],
    ["#B14DFF", "#8A2FD6", "#FFD21F"],
  ];
  function csGift(c, x, y, s, rot, k, noSh) {
    const G = CS_GC[k % CS_GC.length];
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    c.scale(s, s);
    if (!noSh) cR(c, "#050D2E", -7, -7, 24, 24, 5);
    cF(c, G[2], "M0 -10C-5 -26 -22 -22 -13 -10Z M0 -10C5 -26 22 -22 13 -10Z");
    cR(c, G[0], -12, -12, 24, 24, 5);
    cR(c, G[1], 0, -12, 12, 24, [0, 5, 5, 0]);
    cR(c, G[2], -2.64, -12, 5.28, 24);
    cR(c, G[2], -12, -3.36, 24, 4.8);
    c.restore();
  }
  // pytel s dárky (souřadnice saní; samostatně se posouvá o [82,70])
  function csSackArt(c) {
    cF(c, "#7A5230", "M-124 -24 Q-150 -96 -92 -112 Q-44 -124 -28 -82 Q-18 -50 -40 -24Z");
    cF(c, "#573920", "M-70 -116 Q-44 -124 -28 -82 Q-18 -50 -40 -24 H-66 Q-46 -70 -70 -116Z");
    c.save();
    c.translate(-89, -119);
    c.rotate(-0.245);
    cR(c, "#F0303A", -15, -15, 30, 30, 4);
    cR(c, "#FFD21F", -3, -17, 7, 30);
    c.restore();
    c.save();
    c.translate(-53, -123);
    c.rotate(0.21);
    cR(c, "#3D8BFF", -13, -13, 26, 26, 4);
    cR(c, "#fff", -3, -13, 6, 26);
    c.restore();
    cF(c, "#3E2619", "M-110 -112 Q-80 -96 -40 -108 L-36 -98 Q-80 -84 -114 -100Z");
  }
  function csSack(c, x, y, s, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    c.scale(s, s);
    c.translate(82, 70);
    csSackArt(c);
    c.restore();
  }
  // sáně (souřadnice soupravy): sanice se vzpěrami a korba v barvě col se stínem col2 a zlatým lemem
  function csSleighRun(c) {
    cS(c, "#F2B400", 9, "M-128 44 Q-60 66 60 58 Q126 54 146 10 Q152 -6 138 -12");
    cR(c, "#F2B400", -90, 30, 8, 26);
    cR(c, "#F2B400", 40, 30, 8, 26);
  }
  function csSleighBody(c, col, col2) {
    cF(c, col, "M-132 -26 H-20 Q20 -24 60 -44 Q96 -62 112 -36 Q122 -14 100 14 Q84 36 40 36 H-110 Q-134 34 -134 8Z");
    cF(c, "#FFD21F", "M-132 -26 H-20 Q20 -24 60 -44 Q96 -62 112 -36 L104 -30 Q92 -48 64 -34 Q22 -14 -20 -16 H-132Z");
    cF(c, col2, "M-134 8 Q-134 34 -110 36 H40 Q84 36 100 14 Q60 26 20 24 H-100 Q-124 24 -134 8Z");
  }
  function csSleighArt(c, col, col2) {
    csSleighRun(c);
    csSleighBody(c, col, col2);
  }
  // Krampus v saních (souřadnice postavy krampus(), zvětšené 2,4× na sedadle). Dvoubarevné stínování bez obrysu.
  // o.look 0–1 ohlédnutí, o.laugh 0–1 smích, o.whip 0–1 švih otěžemi, o.scare > 0,5 leknutí; plášť vlaje podle o.ph.
  // Do C3.hx/hy uloží ruku, která drží otěže.
  // K26: všechno se hýbe v jednom rytmu smíchu (hh, ~5 „ha“ za sekundu): ramena poskočí, hlava se zakloní kolem krku
  // a pusa se otevře. Hlava je připojená ke krku (otáčí se kolem něj, ne kolem svého středu), ohlédnutí je jedno otočení
  // hlavy (zúžení a překlopení v polovině); zadní ruka se plynule zvedne a ukazuje dozadu, přední drží otěže.
  function csRider(c, o, ph) {
    const D = "#150A26",
      D2 = "#261440",
      D3 = "#3A2466",
      la = o.laugh || 0,
      lk = o.look || 0,
      sc = (o.scare || 0) > 0.5,
      wh = o.whip || 0,
      hh = Math.abs(Math.sin(ph * 16)),
      sm = (u) => u * u * (3 - 2 * u),
      pw = sm(Math.min(la, lk)),
      rw = sm(la) * (1 - pw),
      bx = 44,
      by = -54 - la * hh * 3.2;
    c.save();
    c.translate(bx, by);
    c.scale(2.4, 2.4);
    c.rotate(-0.14 * la - 0.03 * la * hh + 0.12 * wh);
    // plášť
    const w1 = Math.sin(ph * 9),
      w2 = Math.sin(ph * 9 - 1.3);
    c.fillStyle = D3;
    c.beginPath();
    c.moveTo(-1, -17);
    c.quadraticCurveTo(-24, -23 + w1 * 2, -45 - w2 * 3, -11 + w2 * 5);
    c.lineTo(-37, -2 + w1 * 3);
    c.lineTo(-48 - w1 * 3, 8 + w2 * 5);
    c.quadraticCurveTo(-26, 10 + w1 * 2, -8, 14);
    c.fill();
    c.fillStyle = "#4A2F80";
    c.beginPath();
    c.moveTo(-1, -17);
    c.quadraticCurveTo(-24, -23 + w1 * 2, -45 - w2 * 3, -11 + w2 * 5);
    c.lineTo(-37, -2 + w1 * 3);
    c.quadraticCurveTo(-20, -11, -3, -9);
    c.fill();
    // ruce: a0 zadní, a1 přední; ukazování dozadu (pw) a zvednutá pěst při smíchu (rw) se prolínají plynule
    let a0 = 0.45 + (-1.9 + Math.sin(ph * 16) * 0.18 - 0.45) * rw + (-2.45 + Math.sin(ph * 16) * 0.12 - 0.45) * pw,
      a1 = 0.3 - 1.7 * wh;
    if (sc) {
      a0 = -2.2 + Math.sin(ph * 30) * 0.15;
      a1 = -0.9 - Math.sin(ph * 30) * 0.15;
    }
    csArm(c, D, -4, -9, a0, 15);
    // trup a srst na hrudi
    cE(c, "#4A2F80", -1.6, 0.6, 16.6, 19.4);
    cE(c, D, 0, 2, 16, 19);
    cE(c, D2, -6, 3, 7, 13);
    cF(c, D3, "M4 -12 L11 -5 L6 -5 L9 3 L3 1 L4 9 L-1 -2Z");
    // krk (spojuje hlavu s tělem i při záklonu)
    cE(c, D, 3, -14, 7.5, 6);
    // hlava: otáčí se kolem krku [3, -14]; ohlédnutí = zúžení a překlopení, záklon při smíchu v rytmu hh
    c.save();
    c.translate(3, -14);
    const hs = Math.cos(lk * Math.PI),
      hx = (hs < 0 ? -1 : 1) * (0.58 + 0.42 * Math.abs(hs));
    c.scale(hx, 1);
    c.rotate(-(0.3 + 0.12 * hh) * la - 0.12 * wh - 0.1 * (1 - Math.abs(hs)) + (sc ? Math.sin(ph * 30) * 0.06 : 0));
    c.translate(3, -10);
    cC(c, "#4A2F80", -1.3, -1.3, 13.5);
    cC(c, D, 0, 0, 13);
    cE(c, D3, 11, 4, 9.5, 6.5);
    cF(c, D3, "M-10 -2 L-21 -7 L-10 4Z");
    cF(c, "#E3D2A8", "M-6 -10 Q-12 -30 -30 -32 Q-18 -24 -14 -7Z");
    cF(c, "#B8A27A", "M-14 -7 Q-18 -24 -30 -32 Q-20 -21 -18 -8Z");
    cF(c, "#E3D2A8", "M3 -12 Q6 -32 24 -36 Q13 -26 10 -11Z");
    cF(c, "#B8A27A", "M10 -11 Q13 -26 24 -36 Q16 -24 14 -12Z");
    if (sc) {
      cC(c, "#fff", 6, -2, 5.2);
      cC(c, "#050D2E", 7.5, -2, 2);
      cE(c, "#7A0F1A", 14, 9, 3, 3.6);
    } else if (la > 0.3) {
      // smích: přimhouřené oko a pusa otevřená v rytmu hh (velikost roste s la, takže nic neskočí)
      c.strokeStyle = "#FFD21F";
      c.lineWidth = 2.4;
      c.lineCap = "round";
      c.beginPath();
      c.arc(6, -1, 3.4, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
      const op = sm(Math.min(1, (la - 0.3) / 0.5)) * (0.45 + 0.55 * hh);
      cE(c, "#7A0F1A", 13, 8.5 + 1.2 * op, 6 + 1.5 * op, 1.6 + 5.2 * op);
      cE(c, "#F0303A", 12.5, 9 + 3.6 * op, 3.4 + 0.8 * op, 0.8 + 1.6 * op);
      cF(c, "#fff", "M7.5 6 L9.5 9.4 L11.5 6Z M14 6 L16 9.4 L18 6Z");
    } else {
      cC(c, "#F0303A", 6, -2, 3.2);
      c.save();
      c.translate(6, -6.5);
      c.rotate(0.35);
      cR(c, D3, -5, -1.5, 10, 3, 1.5);
      c.restore();
      cF(c, "#fff", "M12 7 L15 13 L17 7Z");
    }
    c.restore();
    csArm(c, D3, 6, -8, a1, 16);
    c.restore();
    // otěže drží přední ruka (při leknutí je pustí do zadní)
    const ha = sc ? a0 : a1,
      hx0 = sc ? -4 : 6,
      hy0 = sc ? -9 : -8,
      hl = sc ? 15 : 16;
    C3.hx = bx + 2.4 * (hx0 + Math.cos(ha) * hl);
    C3.hy = by + 2.4 * (hy0 + Math.sin(ha) * hl);
  }
  // Souprava: sob v postroji, sáně s pytlem a Krampus s otěžemi. Kreslí do g; o = C3 nebo { rider, sack, gal, look, laugh, … }.
  // Počátek je uprostřed korby, sanice končí 66 pod ním, sob stojí kopyty ve stejné výšce.
  function csRig(x, y, s, rot, o) {
    const c = g,
      ph = o.ph || 0,
      soot = (o.soot || 0) > 0.5,
      dh = o.dh || 0;
    c.save();
    c.translate(x, y);
    c.scale(s * (o.sq || 1), s);
    c.rotate(rot || 0);
    if (o.deer !== false) {
      c.strokeStyle = "#573920";
      c.lineWidth = 6;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(138, 0);
      c.lineTo(300, -22 - dh);
      c.stroke();
      c.save();
      c.translate(304, 66 - dh);
      c.rotate(o.dr || 0);
      csDeer(0, 0, 3, o.gk == null ? (o.gal ? 1 : 0) : o.gk, ph);
      c.restore();
    }
    csSleighRun(c);
    cF(c, soot ? "#1E1418" : "#7C1F14", "M-126 -30 H-24 Q20 -28 58 -46 L64 0 H-126Z");
    if (o.sack) {
      c.save();
      c.translate(-86, -24);
      c.rotate(o.sway || 0);
      c.scale(0.9, 0.9 * o.sack);
      c.translate(80, 24);
      csSackArt(c);
      c.restore();
    }
    if (o.rider) csRider(c, o, ph);
    csSleighBody(c, soot ? "#4A2A30" : "#F0303A", soot ? "#2A1418" : "#C81C28");
    slSleighDeco(c, soot);
    if (soot) {
      cE(c, "#1E1418", -60, 4, 30, 12, 0.2);
      cE(c, "#1E1418", 40, -8, 22, 10, -0.3);
      cE(c, "#1E1418", 96, -30, 12, 8, 0.4);
    }
    if (o.rider && o.deer !== false) {
      // otěže od ruky k obojku soba, při švihu se zvlní
      const ex = 361,
        ey = -29 - dh,
        wv = (o.whip || 0) * Math.sin(ph * 30) * 16;
      c.strokeStyle = "#3E2619";
      c.lineWidth = 3;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(C3.hx, C3.hy);
      c.quadraticCurveTo((C3.hx + ex) / 2, Math.max(C3.hy, ey) + 16 + wv, ex, ey);
      c.stroke();
    }
    c.restore();
  }
  // starší volání (malá silueta v dálce uprostřed kapitoly)
  function csKr(c, x, y, s, rot, o) {
    o = o || {};
    C3.T1.sack = o.sack === false ? 0 : 1;
    C3.T1.ph = flame;
    if (o.flip) {
      g.save();
      g.translate(x, y);
      g.scale(-1, 1);
      csRig(0, 0, s, rot, C3.T1);
      g.restore();
    } else csRig(x, y, s, rot, C3.T1);
  }
  function csPuff(c, col, x, y, s, col2) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    if (col2) {
      c.fillStyle = col2;
      c.beginPath();
      c.arc(-52, 4, 30, 0, 7);
      c.arc(-10, -20, 44, 0, 7);
      c.arc(44, -6, 36, 0, 7);
      c.arc(84, 10, 24, 0, 7);
      c.fill();
      c.fillRect(-82, 4, 190, 30);
    }
    c.fillStyle = col;
    c.beginPath();
    c.arc(-56, 2, 28, 0, 7);
    c.arc(-16, -22, 42, 0, 7);
    c.arc(38, -8, 34, 0, 7);
    c.arc(78, 8, 22, 0, 7);
    c.fill();
    c.beginPath();
    c.roundRect(-84, 0, 184, 30, 15);
    c.fill();
    c.restore();
  }
  // okna v mřížce
  function csWin(c, r, x, y, w, h, ww, wh, px, py, lit, dark, p) {
    const n = Math.max(1, Math.floor((w - 4) / px)),
      x0 = x + (w - (n - 1) * px - ww) / 2;
    for (let yy = y; yy + wh < y + h - 4; yy += py)
      for (let i = 0; i < n; i++) {
        const q = r();
        c.fillStyle = q < p ? (r() < 0.25 ? "#FFAE2B" : lit) : dark;
        c.fillRect(x0 + i * px, yy, ww, wh);
      }
  }
  // obecný dům: L = 1 střední řada, 2 přední řada; roof 0 rovná, 1 sedlová, 2 nástavba
  function csBld(c, r, L, x, top, w, base, roof) {
    const F = L === 2,
      col = F ? "#050F36" : "#0B1B55",
      col2 = F ? "#030A28" : "#081545",
      sw = F ? 10 : 8,
      sn = F ? "#fff" : "#A9BEF0";
    cR(c, col, x, top, w, base - top);
    cR(c, col2, x + w - sw, top, sw, base - top);
    if (F) csWin(c, r, x, top + 10, w - sw, base - top - 10, 7, 10, 13, 19, "#FFD21F", "#0F2262", 0.42);
    else csWin(c, r, x, top + 10, w - sw, base - top - 10, 5, 7, 10, 15, "#FFD21F", "#16307F", 0.45);
    if (roof === 1) {
      const rh = F ? 32 : 22;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x - 4, top);
      c.lineTo(x + w / 2, top - rh);
      c.lineTo(x + w + 4, top);
      c.fill();
      c.fillStyle = sn;
      c.beginPath();
      c.moveTo(x - 4, top);
      c.lineTo(x + w / 2, top - rh);
      c.lineTo(x + w / 2 + 9, top - rh + 8);
      c.lineTo(x + 12, top);
      c.fill();
      if (F) {
        cR(c, col, x + w * 0.66, top - rh + 4, 9, 24);
        cR(c, "#fff", x + w * 0.66 - 2, top - rh + 1, 13, 5, 2);
      }
    } else {
      if (roof === 2) {
        cR(c, col, x + 7, top - 14, w - 16, 14);
        cR(c, sn, x + 5, top - 17, w - 12, F ? 6 : 4, 2);
      }
      cR(c, sn, x - 3, top - 5, w + 6, F ? 7 : 5, F ? 3.5 : 2.5);
      if (F) cR(c, "#D5E2FF", x + w * 0.6, top - 5, w * 0.4 + 3, 7, 3.5);
    }
  }
  // girlanda světýlek mezi dvěma body
  function csString(c, x0, y0, x1, y1, sag) {
    const mx = (x0 + x1) / 2,
      my = (y0 + y1) / 2 + sag;
    c.strokeStyle = "#02071C";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(mx, my, x1, y1);
    c.stroke();
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 13));
    for (let i = 1; i < n; i++) {
      const u = i / n,
        v = 1 - u;
      cC(c, ["#FFD21F", "#fff", "#39E08A", "#F0303A"][(i - 1) % 4], v * v * x0 + 2 * v * u * mx + u * u * x1, v * v * y0 + 2 * v * u * my + u * u * y1, 3.4);
    }
  }
  // zadní a střední řada města mezi x0 a x1 nad linkou base
  function csCityBack(c, x0, x1, base, seed) {
    const r = csRng(seed);
    for (let x = x0; x < x1; ) {
      const w = 27 + r() * 33,
        h = 56 + r() * 112;
      cR(c, "#112766", x, base - h, w, h);
      if (r() < 0.3) {
        c.beginPath();
        c.moveTo(x, base - h);
        c.lineTo(x + w / 2, base - h - 18);
        c.lineTo(x + w, base - h);
        c.fill();
      }
      for (let i = 0; i < 5; i++) cR(c, r() < 0.5 ? "#4D6FD6" : "#FFAE2B", x + 5 + Math.floor(r() * ((w - 12) / 9)) * 9, base - h + 10 + Math.floor(r() * ((h - 20) / 12)) * 12, 4, 5);
      x += w + 1 + r() * 5;
    }
    for (let x = x0 + 20; x < x1; ) {
      const w = 35 + r() * 34,
        h = 80 + r() * 100,
        q = r();
      csBld(c, r, 1, x, base - h, w, base, q < 0.5 ? 0 : q < 0.75 ? 1 : 2);
      x += w + 4 + r() * 6;
    }
  }
  // přední řada města přesně podle návrhu (ox posouvá, base = 552)
  function csCityFront(c, ox, seed) {
    const r = csRng(seed || 3);
    c.save();
    c.translate(ox, 0);
    // dům se sedlovou střechou a komínem
    csBld(c, r, 2, 640, 448, 60, 552, 1);
    // dům s vodojemem
    csBld(c, r, 2, 708, 384, 54, 552, 0);
    cR(c, "#050F36", 722, 356, 4, 28);
    cR(c, "#050F36", 742, 356, 4, 28);
    cR(c, "#050F36", 716, 340, 36, 22, 3);
    cF(c, "#fff", "M714 340 L734 326 L754 340Z");
    // stupňovitý dům
    cR(c, "#050F36", 768, 434, 72, 118);
    cR(c, "#030A28", 830, 434, 10, 118);
    csWin(c, r, 768, 444, 62, 108, 7, 10, 13, 19, "#FFD21F", "#0F2262", 0.42);
    cR(c, "#050F36", 780, 406, 48, 28);
    cR(c, "#050F36", 792, 386, 24, 20);
    cR(c, "#FFD21F", 787, 414, 8, 10);
    cR(c, "#FFD21F", 813, 414, 8, 10);
    cR(c, "#FFAE2B", 800, 392, 8, 10);
    for (const [bx, by, bw] of [
      [765, 429, 16],
      [827, 429, 16],
      [777, 401, 16],
      [815, 401, 16],
      [789, 381, 30],
    ]) {
      cR(c, "#fff", bx, by, bw, 7, 3.5);
      cR(c, "#D5E2FF", bx + bw * 0.58, by, bw * 0.42, 7, 3.5);
    }
    // věž s hodinami
    cR(c, "#050F36", 852, 316, 56, 236);
    cR(c, "#030A28", 898, 316, 10, 236);
    csWin(c, r, 852, 396, 46, 156, 7, 12, 15, 24, "#FFD21F", "#0F2262", 0.6);
    cR(c, "#050F36", 846, 312, 68, 10);
    cR(c, "#fff", 843, 307, 74, 7, 3.5);
    cR(c, "#D5E2FF", 886.8, 307, 30.2, 7, 3.5);
    cR(c, "#050F36", 858, 286, 44, 28);
    for (const wx of [865, 877, 889]) cR(c, "#FFD21F", wx, 292, 6, 16, 3);
    cF(c, "#050F36", "M854 286 L880 224 L906 286Z");
    cF(c, "#fff", "M854 286 L880 224 L887 238 L868 286Z");
    cR(c, "#050F36", 878.5, 204, 3, 22);
    csStar4(c, "#FFD21F", 880, 200, 8);
    cC(c, "#C28400", 875, 350, 21);
    cC(c, "#FFF1C2", 875, 350, 17);
    cS(c, "#050D2E", 3.2, "M875 350 V338 M875 350 L884 355");
    // dům s kopulí
    csBld(c, r, 2, 916, 420, 66, 552, 0);
    cF(c, "#050F36", "M926 416 A23 23 0 0 1 972 416Z");
    cF(c, "#fff", "M926 416 A23 23 0 0 1 949 393 Q938 402 938 416Z");
    cR(c, "#050F36", 947.5, 376, 3, 18);
    // dům s nástavbou
    cR(c, "#050F36", 988, 356, 58, 196);
    cR(c, "#030A28", 1036, 356, 10, 196);
    csWin(c, r, 988, 366, 48, 186, 7, 10, 13, 19, "#FFD21F", "#0F2262", 0.55);
    cR(c, "#050F36", 998, 330, 38, 26);
    cR(c, "#FFD21F", 1005, 338, 7, 10);
    cR(c, "#FFD21F", 1022, 338, 7, 10);
    for (const [bx, by, bw] of [
      [985, 351, 14],
      [1035, 351, 14],
      [995, 325, 44],
    ]) {
      cR(c, "#fff", bx, by, bw, 7, 3.5);
      cR(c, "#D5E2FF", bx + bw * 0.58, by, bw * 0.42, 7, 3.5);
    }
    // nejvyšší věž s anténou a červeným světlem
    cR(c, "#050F36", 1052, 284, 62, 268);
    cR(c, "#030A28", 1104, 284, 10, 268);
    csWin(c, r, 1052, 294, 52, 258, 7, 10, 13, 19, "#FFAE2B", "#0F2262", 0.6);
    cF(c, "#050F36", "M1060 284 L1068 250 H1098 L1106 284Z");
    cR(c, "#FFD21F", 1072, 258, 8, 14);
    cR(c, "#FFD21F", 1086, 258, 8, 14);
    for (const [bx, by, bw] of [
      [1049, 279, 12],
      [1103, 279, 12],
      [1065, 245, 36],
    ]) {
      cR(c, "#fff", bx, by, bw, 7, 3.5);
      cR(c, "#D5E2FF", bx + bw * 0.58, by, bw * 0.42, 7, 3.5);
    }
    cR(c, "#050F36", 1081, 180, 4, 70);
    cR(c, "#050F36", 1073, 222, 20, 3);
    cR(c, "#050F36", 1076, 204, 14, 3);
    cC(c, "#7A0F1A", 1083, 176, 13);
    cC(c, "#F0303A", 1083, 176, 7);
    // dům s reklamou
    csBld(c, r, 2, 1120, 402, 74, 552, 0);
    cR(c, "#050F36", 1130, 370, 4, 32);
    cR(c, "#050F36", 1176, 370, 4, 32);
    cR(c, "#F0303A", 1124, 362, 62, 26, 4);
    csStar4(c, "#fff", 1142, 375, 8);
    csStar4(c, "#FFD21F", 1160, 375, 6);
    csStar4(c, "#fff", 1174, 375, 5);
    csBld(c, r, 2, 1200, 366, 52, 552, 1);
    csBld(c, r, 2, 1256, 432, 44, 552, 0);
    csString(c, 735, 334, 852, 320, 28);
    csString(c, 908, 316, 988, 354, 24);
    csString(c, 1036, 330, 1052, 284, 8);
    csString(c, 1114, 284, 1200, 336, 24);
    csString(c, 670, 414, 708, 384, 12);
    c.restore();
  }
  function csBridge(c) {
    cF(c, "#3657BC", "M372 602 V528 H660 V602 H636 A34 34 0 0 0 568 602 H544 A34 34 0 0 0 476 602 H452 A34 34 0 0 0 384 602Z");
    cR(c, "#3657BC", 360, 518, 312, 12);
    cR(c, "#fff", 360, 515, 312, 5, 2.5);
    for (const px of [443, 571]) {
      cR(c, "#3657BC", px, 426, 18, 96);
      cR(c, "#27439A", px + 12, 426, 6, 96);
      c.fillStyle = "#fff";
      c.beginPath();
      c.moveTo(px - 3, 426);
      c.lineTo(px + 9, 408);
      c.lineTo(px + 21, 426);
      c.fill();
      cR(c, "#FFD21F", px + 5, 442, 8, 12, 4);
    }
    c.strokeStyle = "#3657BC";
    c.lineWidth = 3;
    c.stroke(csP("M452 428 Q516 512 580 428 M452 428 Q410 488 362 516 M580 428 Q622 488 670 516"));
    for (const [hx, hy] of [
      [467, 446.4],
      [483, 459.5],
      [499, 467.4],
      [515, 470],
      [531, 467.4],
      [547, 459.5],
      [563, 446.4],
    ])
      cR(c, "#3657BC", hx, hy, 2, 518 - hy);
    for (let i = 0; i < 9; i++) cC(c, ["#FFD21F", "#fff", "#39E08A", "#F0303A"][i % 4], 376 + i * 35, 512, 3.2);
  }
  // jiskřičky při sebrání nebo chycení (u = 0..1)
  function csBurst(c, x, y, u, n, rad) {
    if (u <= 0 || u >= 1) return;
    const e = 1 - (1 - u) * (1 - u);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + 0.4,
        d = (rad || 70) * e * (0.6 + (i % 3) * 0.2);
      csStar4(c, i % 2 ? "#FFD21F" : "#fff", x + Math.cos(a) * d, y + Math.sin(a) * d, (i % 2 ? 9 : 6) * (1 - u));
    }
  }
  // vykřičník nad postavou
  function csBang(c, x, y, u) {
    if (u <= 0) return;
    const s = Math.min(1, u * 5);
    c.save();
    c.translate(x, y - 10 * s);
    c.scale(s, s);
    cR(c, "#050D2E", -9, -29, 24, 40, 8);
    cR(c, "#FFD21F", -12, -32, 24, 40, 8);
    cR(c, "#050D2E", -3, -26, 6, 18, 3);
    cC(c, "#050D2E", 0, -1, 3.6);
    c.restore();
  }
  const CS_RD = [[8, 8, 0, 0], [5, 5, 0, 0], [0, 5, 0, 0], [9, 9], []];
  function csHouse(c, x, yb) {
    const top = yb - 150;
    // komín
    cR(c, "#9C2A1B", x + 60, yb - 242, 34, 80);
    cR(c, "#7C1F14", x + 82, yb - 242, 12, 80);
    cR(c, "#fff", x + 54, yb - 252, 46, 13, 6.5);
    cR(c, "#D5E2FF", x + 82, yb - 252, 18, 13, 6.5);
    // štít a stěny
    c.fillStyle = "#9C2A1B";
    c.beginPath();
    c.moveTo(x - 132, top + 2);
    c.lineTo(x, top - 96);
    c.lineTo(x + 132, top + 2);
    c.fill();
    cR(c, "#C9432B", x - 125, top, 250, 150);
    cR(c, "#9C2A1B", x + 88, top, 37, 150);
    c.fillStyle = "#9C2A1B";
    for (let i = 0; i < 14; i++) c.fillRect(x - 118 + ((i * 67) % 190), top + 8 + ((i * 41) % 9) * 15, 20, 6);
    cR(c, "#7C1F14", x - 125, yb - 12, 250, 12);
    // kulaté okno ve štítu
    cC(c, "#fff", x, top - 36, 17);
    cC(c, "#FFD21F", x, top - 36, 12);
    cR(c, "#7C1F14", x - 1.5, top - 48, 3, 24);
    cR(c, "#7C1F14", x - 12, top - 37.5, 24, 3);
    // sníh na střeše
    c.fillStyle = "#fff";
    c.beginPath();
    c.moveTo(x - 158, top + 8);
    c.lineTo(x, top - 114);
    c.lineTo(x + 158, top + 8);
    c.quadraticCurveTo(x + 150, top + 20, x + 138, top + 6);
    c.quadraticCurveTo(x + 124, top + 4, x + 118, top - 8);
    c.lineTo(x, top - 92);
    c.lineTo(x - 118, top - 8);
    c.quadraticCurveTo(x - 124, top + 4, x - 138, top + 6);
    c.quadraticCurveTo(x - 150, top + 20, x - 158, top + 8);
    c.fill();
    c.fillStyle = "#D5E2FF";
    c.beginPath();
    c.moveTo(x, top - 114);
    c.lineTo(x + 158, top + 8);
    c.quadraticCurveTo(x + 150, top + 20, x + 138, top + 6);
    c.quadraticCurveTo(x + 124, top + 4, x + 118, top - 8);
    c.lineTo(x, top - 92);
    c.fill();
    // rámy oken
    for (let i = 0; i < 2; i++) {
      const wx = i ? x + 42 : x - 92;
      cR(c, "#fff", wx - 6, top + 30, 62, 56, 6);
      cR(c, "#FFAE2B", wx, top + 36, 50, 44);
      cR(c, "#fff", wx - 10, top + 82, 70, 9, 4.5);
    }
    // dveře s věncem
    cR(c, "#fff", x - 45, yb - 84, 54, 84, CS_RD[0]);
    cR(c, "#19A866", x - 40, yb - 78, 44, 78, CS_RD[1]);
    cR(c, "#0E7F4C", x - 12, yb - 78, 16, 78, CS_RD[2]);
    cC(c, "#FFD21F", x - 4, yb - 36, 3.5);
    c.strokeStyle = "#0E4A63";
    c.lineWidth = 7;
    c.beginPath();
    c.arc(x - 18, yb - 56, 11, 0, 7);
    c.stroke();
    cC(c, "#F0303A", x - 18, yb - 45, 4.5);
    cC(c, "#F0303A", x - 26, yb - 62, 2.4);
    cC(c, "#F0303A", x - 9, yb - 61, 2.4);
    // závěje u paty a cukrové hole
    cE(c, "#fff", x - 120, yb + 2, 40, 12);
    cE(c, "#fff", x + 110, yb + 2, 46, 13);
    for (let i = 0; i < 2; i++) {
      const px = i ? x + 190 : x - 345;
      c.lineCap = "round";
      c.strokeStyle = "#fff";
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(px, yb);
      c.lineTo(px, yb - 76);
      c.arc(px + 13, yb - 76, 13, Math.PI, 0);
      c.stroke();
      c.strokeStyle = "#F0303A";
      c.lineCap = "butt";
      c.setLineDash(CS_RD[3]);
      c.stroke();
      c.setLineDash(CS_RD[4]);
      cE(c, "#fff", px, yb + 2, 16, 6);
    }
  }
  // ----- průběh scén (CS3): společné stroje
  // C3 = stav scén: souprava saní (x, y, s, r…), Krampus pěšky (K), póza Santy (S), částice (sp jiskry, sm kouř), kamera (cy).
  const C3 = {
    Y: 1, short: false, next: false, end: 6.5, V: null, ev: 0, d0: 0, v: 0, cy: 0, lit: false, bk0: 0.1, bkT: 2.6,
    on: false, hide: false, far: 0, x: 0, y: 0, s: 0.44, r: 0, rv: 0, vx: 0, vy: 0, sq: 1, bob: 1, ph: 0, hx: 0, hy: 0,
    look: 0, laugh: 0, whip: 0, scare: 0, soot: 0, smoke: false, rider: true, gal: 1, dr: 0, dh: 0, sack: 1, sway: 0,
    sp: [], sm: [], spI: 0, smI: 0, spA: 0, smA: 0, o: [0, 0, 0, 0], pt: [0, 0], rf: null, rfC: null, gar: 0,
    S: { flip: false, sx: 1, sy: 1, rot: 0, walk: false, flame: true, rocket: true },
    K: { on: false, back: false, x: 0, y: 0, s: 1, pose: "stand", flip: false, rot: 0, tied: 0, snow: false },
    T1: { rider: true, sack: 1, gal: 1, ph: 0 },
  };
  C3.V = CVF;
  for (let i = 0; i < 36; i++) C3.sp.push({ x: 0, y: 0, vx: 0, vy: 0, l: 0, s: 1 });
  for (let i = 0; i < 22; i++) C3.sm.push({ x: 0, y: 0, vx: 0, vy: 0, l: 0, s: 1 });
  const csOn = () => st === "intro" || st === "pdone" || st === "home" || st === "ynew";
  const csBump = (T, a, b) => (T <= a || T >= b ? 0 : Math.sin((Math.PI * (T - a)) / (b - a)));
  const csLin = (T, a, b) => clamp01((T - a) / (b - a));
  const csRnd = (a, b) => a + Math.random() * (b - a);
  // událost scény nastane jen jednou (n = 0–30)
  const csEv = (n) => {
    const m = 1 << n;
    if (C3.ev & m) return false;
    C3.ev |= m;
    return true;
  };
  // K37: zvuk scény v čase t0, jen jednou (n = číslo události pro csEv, 13–30 jsou volná pro zvuky)
  const csSnd = (T, t0, n, name) => {
    if (T > t0 && csEv(n)) SFX.cs(name);
  };
  function csReset(keep) {
    const S = C3.S,
      K = C3.K;
    C3.tail = false;
    C3.cin = C3.sin = null;
    C3.ev = 0;
    C3.cy = 0;
    C3.on = C3.hide = C3.smoke = C3.lit = false;
    C3.far = C3.look = C3.laugh = C3.whip = C3.scare = C3.soot = C3.dr = C3.dh = C3.sway = C3.gar = 0;
    C3.sq = C3.bob = C3.gal = C3.sack = 1;
    C3.gk = null;
    C3.rider = true;
    C3.bk0 = 0.1;
    C3.bkT = 2.6;
    for (const p of C3.sp) p.l = 0;
    for (const p of C3.sm) p.l = 0;
    S.flip = S.walk = false;
    S.sx = S.sy = 1;
    S.rot = 0;
    S.flame = S.rocket = true;
    K.on = K.back = K.flip = K.snow = false;
    K.rot = K.tied = 0;
    K.pose = "stand";
    if (!keep) CS.fall.length = 0;
  }
  // po úvodu zůstane chalupa s popadanými dárky ve světě, dokud neodjede z obrazu
  function csTail(dt) {
    if (st !== "play" || C3.d0 - dist < -780) {
      C3.tail = false;
      CS.fall.length = 0;
      return;
    }
    if (!paused) csFallStep(dt, speed());
  }
  // přiblížení kamery ve scéně: [zoom, střed x]; země zůstává na místě (úvod začíná přiblížený, při startu oddálí)
  // Při méně efektů se nepřibližuje: změna měřítka nutí překreslit všechny předkreslené obrázky.
  function csZoom() {
    if (lowFx) return null;
    if (st === "home" || st === "ynew") return homeZoom();
    if (st !== "intro") return null;
    const u = 1 - ease((FX.it - 4.15) / 0.9);
    return u <= 0 ? null : [1 + 0.34 * u, 480 + (358 - 480) * u];
  }
  // póza Santy ve scéně (volá santa() po posunu na místo): zmáčknutí a natažení od chodidel, otočení, náklon
  function csSantaXf() {
    const S = C3.S;
    g.translate(0, 24);
    g.scale(S.flip ? -S.sx : S.sx, S.sy);
    g.translate(0, -24);
    g.rotate(S.rot);
  }
  // hladká dráha přes klíče [t, a, b, …] (Hermite s tečnami ze sousedů); výsledek v C3.o
  function csHerm(K, T) {
    const o = C3.o,
      n = K.length,
      w = K[0].length;
    if (T <= K[0][0] || T >= K[n - 1][0]) {
      const e = T <= K[0][0] ? K[0] : K[n - 1];
      for (let j = 1; j < w; j++) o[j - 1] = e[j];
      return o;
    }
    let i = 0;
    while (K[i + 1][0] < T) i++;
    const a = K[i],
      b = K[i + 1],
      p = K[i - 1] || a,
      q = K[i + 2] || b,
      h = b[0] - a[0],
      u = (T - a[0]) / h,
      u2 = u * u,
      u3 = u2 * u;
    for (let j = 1; j < w; j++) {
      const m0 = ((b[j] - p[j]) / (b[0] - p[0])) * h,
        m1 = ((q[j] - a[j]) / (q[0] - a[0])) * h;
      o[j - 1] = (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * m1;
    }
    return o;
  }
  // Pohyb soupravy: poloha je daná scénou, náklon se počítá z rychlosti (air = dopředná rychlost vůči světu, < 0 = stojí)
  // a dotahuje ho málo tlumená pružina, takže se sáně do stoupání a klesání naklánějí s přetažením.
  function csRigGo(dt, x, y, s, air, r0) {
    if (!C3.on) {
      C3.on = true;
      C3.x = x;
      C3.y = y;
      C3.vx = C3.vy = C3.rv = 0;
      C3.r = r0 || 0;
    }
    if (dt > 0) {
      const k = Math.min(1, dt * 12);
      C3.vx += ((x - C3.x) / dt - C3.vx) * k;
      C3.vy += ((y - C3.y) / dt - C3.vy) * k;
    }
    C3.x = x;
    C3.y = y;
    C3.s = s;
    const tr = (air < 0 ? 0 : Math.max(-1.2, Math.min(0.9, Math.atan2(C3.vy, Math.max(240, C3.vx + air)) * 0.9))) + (r0 || 0),
      d = Math.min(dt, 0.034);
    C3.rv += ((tr - C3.r) * 70 - C3.rv * 9) * d;
    C3.r += C3.rv * d;
    C3.sway = Math.max(-0.3, Math.min(0.3, -C3.rv * 0.1));
    // sob plynule přechází ze stání do letu (K26)
    C3.gk = C3.gk == null || dt <= 0 ? C3.gal : C3.gk + (C3.gal - C3.gk) * Math.min(1, dt * 7);
  }
  // bod soupravy ve světě (C3.pt)
  function csRigPt(lx, ly) {
    const s = C3.s,
      c = Math.cos(C3.r),
      n = Math.sin(C3.r),
      X = lx * C3.sq;
    C3.pt[0] = C3.x + s * (c * X - n * ly);
    C3.pt[1] = C3.y + s * (n * X + c * ly);
    return C3.pt;
  }
  // jiskry za sanicemi a kouř (jen v běžném režimu); částice jsou předem připravené, nic se nevytváří
  function csFxStep(dt, v) {
    for (const p of C3.sp)
      if (p.l > 0) {
        p.l -= dt * 2.1;
        p.x += (p.vx - v) * dt;
        p.y += p.vy * dt;
        p.vy += 240 * dt;
      }
    for (const p of C3.sm)
      if (p.l > 0) {
        p.l -= dt * 0.85;
        p.x += (p.vx - v * 0.7) * dt;
        p.y += p.vy * dt;
      }
    if (lowFx || !C3.on || C3.hide) return;
    const k = C3.s / 0.44;
    if (C3.gal && Math.hypot(C3.vx + v, C3.vy) > 70) {
      C3.spA += dt;
      while (C3.spA > 0.03) {
        C3.spA -= 0.03;
        const P = csRigPt(csRnd(-130, -60), 58),
          p = C3.sp[C3.spI++ % C3.sp.length];
        p.x = P[0];
        p.y = P[1];
        p.vx = C3.vx * 0.35 + csRnd(-50, 10) * k;
        p.vy = C3.vy * 0.35 + csRnd(-40, 40) * k;
        p.l = 1;
        p.s = k * csRnd(0.6, 1.3);
      }
    }
    if (C3.smoke) {
      C3.smA += dt;
      while (C3.smA > 0.075) {
        C3.smA -= 0.075;
        const P = csRigPt(csRnd(-110, -40), -50),
          p = C3.sm[C3.smI++ % C3.sm.length];
        p.x = P[0];
        p.y = P[1];
        p.vx = C3.vx * 0.25;
        p.vy = C3.vy * 0.25 - csRnd(30, 70) * k;
        p.l = 1;
        p.s = k * csRnd(0.8, 1.25);
      }
    }
  }
  function csFxDraw() {
    if (lowFx) return;
    let i = 0;
    for (const p of C3.sm) {
      i++;
      if (p.l > 0) cC(g, i % 2 ? "#2A2A33" : "#4B4B55", p.x, p.y, p.s * (5 + 13 * (1 - p.l)) * Math.min(1, p.l * 3.5));
    }
    for (const p of C3.sp) {
      i++;
      if (p.l > 0) csStar4(g, i % 3 ? "#FFD21F" : "#fff", p.x, p.y, 8 * p.s * p.l);
    }
  }
  // souprava podle stavu C3 (lehké houpání navíc) a její částice
  function csRigDraw() {
    if (C3.on && !C3.hide) {
      const k = (C3.s / 0.44) * C3.bob;
      C3.ph = flame;
      csRig(C3.x, C3.y + Math.sin(flame * 2.6) * 5 * k, C3.s, C3.r + Math.sin(flame * 2.6 + 1.2) * 0.03 * C3.bob, C3);
    }
    csFxDraw();
  }
  // Krampus pěšky podle C3.K
  function csKDraw() {
    const K = C3.K;
    if (!K.on) return;
    krampus({ x: K.x, y: K.y, s: K.s, flip: K.flip, pose: K.pose, flap: flame * 4, rot: K.rot, tied: K.tied });
    if (K.snow) {
      cE(g, "#D5E2FF", K.x + 4, GROUND + 6, 46, 15);
      cE(g, "#fff", K.x, GROUND + 4, 42, 14);
    }
  }
  // ----- dárky vysypané z pytle
  // m: 0 = dopad do sněhu, 1 = chalupa z úvodu (hřeben nebo sníh), 2 = rovná střecha (a = výška, b = levý okraj),
  // 3 = první domy města na konci lesa (střechy CS_EDGE nebo sníh). Vyletí obloukem, točí se, jednou až dvakrát se odrazí a zůstanou ležet.
  function csDrop(x, y, s, k, m, vx, vy, a, b) {
    if (CS.fall.length > 40) return;
    CS.fall.push({ x, y, vx, vy, r: k * 1.3, vr: (k % 2 ? 1 : -1) * (5 + (k % 4) * 2), s, k, m, a: a || 0, b: b || 0, on: false, n: 0 });
  }
  // dárek vypadne z pytle soupravy: rychlost po směru saní + vyhození nahoru
  function csSpill(k, s, m, a, b) {
    const P = csRigPt(-72 - (k % 3) * 14, -112),
      q = C3.s / 0.44;
    csDrop(P[0], P[1], s, k, m, C3.vx * 0.45 + (((k * 37) % 5) * 26 - 80) * q, C3.vy * 0.3 - (150 + ((k * 53) % 4) * 36) * q, a, b);
  }
  function csFloor(f) {
    const h = 12 * f.s;
    if (f.m === 1) {
      const lx = f.x - (C3.d0 - dist);
      return lx > 100 && lx < 594 ? CI.RY + 4 - h : GROUND + 3 - h;
    }
    if (f.m === 2) return f.x > f.b ? f.a + 3 - h : 9999;
    if (f.m === 3) {
      // první domy města (csEdgeArt): nejvyšší střecha, která je pod dárkem
      const lx = f.x - C3.we,
        py = f.y - f.vy * C3.dt - 2;
      for (const r of CS_EDGE) if (lx > r[0] && lx < r[1] && GROUND + 10 - r[2] - h >= py) return GROUND + 10 - r[2] + 2 - h;
    }
    return GROUND + 3 - h;
  }
  function csSnow(f) {
    if (lowFx || parts.length > 150) return;
    for (let i = 0; i < 4; i++)
      parts.push({ x: f.x + csRnd(-8, 8), y: f.y + 10 * f.s, vx: csRnd(-80, 80), vy: csRnd(-120, -30), l: csRnd(0.3, 0.5), s: csRnd(3, 6), sh: "o", c: "#fff", g: 500 });
  }
  function csFallStep(dt, v) {
    let n = 0;
    C3.dt = dt;
    for (const f of CS.fall) {
      if (f.on) {
        f.x -= v * dt * (f.m === 3 && f.y < GROUND - 40 ? C3.wk : 1);
      } else {
        f.vx += (-v - f.vx) * Math.min(1, dt * 0.9);
        f.vy += 900 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.r += f.vr * dt;
        const fl = csFloor(f);
        if (f.y > fl && f.vy > 0) {
          f.y = fl;
          if (f.vy > 170 && f.n < 2) {
            f.n++;
            f.vy *= -0.42;
            f.vx = (f.vx + v) * 0.35 - v;
            f.vr *= -0.5;
          } else {
            f.on = true;
            f.r = ((f.k % 3) - 1) * 0.17;
            if (f.m < 2 || (f.m === 3 && f.y > GROUND - 40)) f.y += 4 * f.s;
          }
          csSnow(f);
        }
      }
      if (f.x > -60) CS.fall[n++] = f;
    }
    CS.fall.length = n;
  }
  // dárky ve světě (m 0–2); ležící ve sněhu jsou zpola zabořené
  function csFallDraw() {
    for (const f of CS.fall) {
      csGift(g, f.x, f.y, f.s, f.r, f.k, f.s < 0.4);
      if (f.on && (f.m < 2 || (f.m === 3 && f.y > GROUND - 40))) {
        cE(g, "#D5E2FF", f.x + 3 * f.s, f.y + 11 * f.s, 18 * f.s, 5 * f.s);
        cE(g, "#fff", f.x, f.y + 10 * f.s, 16 * f.s, 4.5 * f.s);
      }
    }
  }
  // každý snímek z step(): evidence zhlédnutí a pruhy (CS.bar 0..1 jede k cíli rychlostí 1/0,4 s)
  function csStep(dt) {
    const k = csKey();
    if (C3.tail) csTail(dt);
    if (CS.key !== k) {
      CS.key = k;
      CS.done = false;
    }
    let on = 0;
    if (k) {
      const T = csT(k),
        end = csEnd(k);
      // scéna dohraná (skoro) do konce se zapíše jako viděná
      if (T > end - 0.6 && !CS.done) {
        CS.done = true;
        csMark(k);
      }
      on = T < end - 0.45 || csKeep(k) ? 1 : 0;
    }
    const d = on - CS.bar,
      m = dt / 0.4;
    CS.bar += d > m ? m : d < -m ? -m : d;
  }
  // pruhy, záblesk rozsvícení domu a tlačítko přeskočit (souřadnice obrazovky, volá storyPost)
  function csOverlay() {
    if (st === "home" && HS.flash > 0 && !lowFx) {
      g.globalAlpha = HS.flash * 0.3;
      g.fillStyle = "#FFE680";
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1;
    }
    if (CS.bar > 0) {
      const h = Math.round(46 * ease(CS.bar));
      g.fillStyle = "#02061A";
      g.fillRect(-4, -4, W + 8, h + 4);
      g.fillRect(-4, H - h, W + 8, h + 4);
    }
    const k = CS.key;
    csBtn(!!k && !csFree(k) && csT(k) >= 2 && csT(k) < csEnd(k) - 0.3);
  }
  // ----- ÚVOD (st intro, 7,2 s): Santa na střeše chalupy hodí dárek do komína, Krampus se vyhoupne zpoza hřebene,
  // skočí do saní, vysměje se a odletí, z pytle se sypou dárky. Santa popadne raketu a prázdný pytel a letí za ním;
  // svět se rozjede a hráč plynule dostane řízení. Časy: hod 0,75 · Krampus vykoukne 1,25 · skok 2,0–2,45 · smích do 3,45
  // · odlet 3,75 · Santa bere raketu 4,5 · zážeh 4,9 · start 5,3 · pruhy pryč 6,75 · řízení 7,2.
  const CI = {
    end: 7.2,
    RY: 332,
    rig: [
      [3.3, 390, 0, 0.5],
      [3.45, 390, 0, 0.5],
      [3.75, 380, 0, 0.5],
      [4.15, 446, -28, 0.5],
      [4.6, 610, -100, 0.48],
      [5.0, 770, -170, 0.45],
      [5.45, 960, -232, 0.41],
      [5.9, 1260, -290, 0.36],
    ],
    fly: [
      [5.0, 0],
      [5.3, 0],
      [5.9, -24],
      [6.5, -52],
      [7.2, -60],
      [7.6, -60],
    ],
    spill: [3.98, 4.14, 4.3, 4.48, 4.68, 4.9, 5.12],
  };
  function csCabin(c) {
    const RY = CI.RY,
      yb = GROUND + 8;
    c.save();
    c.translate(-40, -270);
    // srub
    cR(c, "#7A5230", 86, 404, 524, yb - 404);
    for (let yy = 420; yy < yb; yy += 16) cR(c, "#573920", 86, yy, 524, 4);
    cR(c, "#573920", 86, 404, 12, yb - 404);
    cR(c, "#573920", 598, 404, 12, yb - 404);
    for (const x of [150, 250, 470]) {
      cR(c, "#3E2619", x - 5, 421, 54, 44, 4);
      cR(c, "#FFD21F", x, 426, 44, 34);
      cR(c, "#FFAE2B", x, 446, 44, 14);
      cR(c, "#3E2619", x + 20, 426, 4, 34);
      cR(c, "#fff", x - 8, 462, 60, 6, 3);
    }
    cR(c, "#3E2619", 366, 416, 52, yb - 416, [6, 6, 0, 0]);
    cR(c, "#573920", 372, 422, 40, yb - 422, [4, 4, 0, 0]);
    cC(c, "#FFD21F", 404, 452, 3.5);
    // střecha se sněhem
    cF(c, "#3E2619", "M58 404 H642 L636 416 H64Z");
    cF(c, "#fff", "M56 408 Q60 396 74 392 L104 " + RY + " H596 L626 392 Q640 396 644 408Z");
    cF(c, "#D5E2FF", "M56 408 Q60 396 74 392 L80 384 Q200 398 350 394 Q500 390 620 384 L626 392 Q640 396 644 408Z");
    cR(c, "#fff", 96, RY - 7, 508, 14, 7);
    cR(c, "#D5E2FF", 110, RY + 3, 480, 4, 2);
    for (const [x, w] of [
      [210, 60],
      [330, 90],
      [520, 50],
    ])
      cR(c, "#D5E2FF", x, RY + 22 + (x % 3) * 9, w, 4, 2);
    // rampouchy pod okapem
    cF(c, "#D4F5FF", "M120 416 L124 432 L129 416Z M300 416 L303 426 L307 416Z M318 416 L323 438 L328 416Z M540 416 L544 430 L549 416Z M566 416 L569 424 L573 416Z");
    // komín
    cR(c, "#C9432B", 128, 288, 34, RY - 280);
    cR(c, "#9C2A1B", 153, 288, 9, RY - 280);
    cR(c, "#9C2A1B", 128, 304, 25, 3);
    cR(c, "#9C2A1B", 128, 320, 25, 3);
    cR(c, "#7C1F14", 124, 284, 42, 8, 2);
    cR(c, "#fff", 122, 277, 46, 10, 5);
    // závěje u paty
    cE(c, "#fff", 110, yb, 60, 12);
    cE(c, "#fff", 590, yb, 70, 13);
    cE(c, "#D5E2FF", 330, yb + 2, 90, 8);
    c.restore();
  }
  // prázdný pytel (splasklý)
  function csSackE(x, yy, s, rot) {
    g.save();
    g.translate(x, yy);
    g.rotate(rot || 0);
    g.scale(s, s);
    cF(g, "#7A5230", "M-16 6 Q-22 -6 -10 -12 Q-2 -14 0 -22 L8 -20 Q8 -12 14 -8 Q22 -2 16 6Z");
    cF(g, "#573920", "M2 6 Q10 -4 4 -12 Q8 -12 14 -8 Q22 -2 16 6Z");
    cR(g, "#3E2619", -3, -17, 12, 4, 2);
    g.restore();
  }
  function storyStep(dt) {
    FX.sh = Math.max(0, FX.sh - dt * 40);
    FX.sx = FX.sh ? (Math.random() - 0.5) * FX.sh : 0;
    FX.sy = FX.sh ? (Math.random() - 0.5) * FX.sh : 0;
    FX.fl = Math.max(0, FX.fl - dt * 1.6);
    FX.bump = Math.max(0, FX.bump - dt * 5);
    for (const r of FX.rings) r.l += dt * 2.2;
    FX.rings = FX.rings.filter((r) => r.l < 1);
    for (const p of FX.sparks) p.u += dt * 2.4;
    FX.sparks = FX.sparks.filter((p) => p.u < 1);
    if (FX.ban > 0 && st === "play") FX.ban -= dt;
    if (K21.kT > 0 && st === "play" && !paused) K21.kT -= dt;
    if (st !== "intro") return false;
    FX.it += dt;
    flame += dt;
    const T = FX.it,
      S = C3.S,
      K = C3.K,
      RY = CI.RY,
      v = baseV(t) * ease((T - 5.3) / 1.3);
    C3.v = v;
    dist += v * dt;
    for (const p of prs) p.x -= v * dt;
    const ox = C3.d0 - dist;
    // --- Santa
    let sx = 230,
      sy = RY - 22;
    S.walk = false;
    S.sy = 1 - 0.1 * csBump(T, 0.5, 0.75) + 0.08 * csBump(T, 0.75, 1.0) + 0.1 * csBump(T, 4.5, 4.7) - 0.12 * csBump(T, 4.9, 5.3) + 0.1 * csBump(T, 5.3, 5.65);
    S.sx = 1;
    S.rot = 0;
    sy -= 10 * csBump(T, 1.4, 1.7) + 16 * csBump(T, 2.5, 2.85) + 8 * csBump(T, 4.62, 4.85);
    S.flip = T < 2.62 || (T > 4.0 && T < 4.62);
    if (T > 3.5) {
      sx = 230 + 38 * ease(csLin(T, 3.5, 3.9)) - 66 * ease(csLin(T, 4.15, 4.5));
      S.walk = (T < 3.9 || T > 4.15) && T < 4.5;
    }
    S.rocket = T >= 4.5;
    S.flame = T >= 4.9;
    if (T > 4.95 && T < 5.3) sx += Math.sin(T * 60) * 1.2;
    if (T > 5.25) {
      sx += (PX - 202) * ease(csLin(T, 5.3, 6.6));
      sy += csHerm(CI.fly, T)[0];
      S.rot = -0.2 * csBump(T, 5.3, 7.1);
    } else if (T > 4.62 && T < 4.9) S.rot = -0.1;
    dx = sx - PX + (T < 5.3 ? ox : 0);
    y = sy;
    if (T > 4.9 && T < 5.5 && !lowFx && parts.length < 150 && Math.random() < dt * 30)
      parts.push({ x: PX + dx - 14 + csRnd(-8, 8), y: y + 26, vx: csRnd(-90, 30), vy: csRnd(-30, 20), l: csRnd(0.4, 0.7), s: csRnd(6, 11), sh: "o", c: "#D5E2FF", g: -40 });
    // --- Krampus pěšky: vykoukne zpoza hřebene, rozhlédne se a skočí do saní
    const seatX = ox + 390 + 44 * 0.5,
      seatY = RY - 33 - 46 * 0.5;
    K.on = T > 1.25 && T < 2.45;
    K.s = 1.2;
    if (K.on) {
      if (T < 2.0) {
        K.back = true;
        K.x = ox + 296;
        K.y = RY + 62 - 78 * ease(csLin(T, 1.25, 1.7)) + 7 * csBump(T, 1.86, 2.0);
        K.flip = T < 1.82;
        K.pose = "stand";
        K.rot = 0;
      } else {
        const u = csLin(T, 2.0, 2.45);
        K.back = false;
        K.x = ox + 296 + (seatX - ox - 296) * u;
        K.y = RY - 16 + (seatY - RY + 16) * u - 70 * Math.sin(u * Math.PI);
        K.flip = false;
        K.pose = "happy";
        K.rot = -0.35 + 0.7 * u;
      }
    }
    // --- souprava: stojí na hřebeni, po dosednutí Krampuse se zhoupne, pak couvne a vyrazí vzhůru
    C3.rider = T >= 2.45;
    if (C3.rider && csEv(1)) {
      C3.rv += 1.6;
      FX.sh = 4;
    }
    C3.dh = 12 * csBump(T, 2.45, 2.75);
    C3.look = ease(csLin(T, 2.5, 2.66)) - ease(csLin(T, 3.32, 3.46)) + ease(csLin(T, 4.2, 4.4));
    C3.laugh = ease(csLin(T, 2.6, 2.8)) - ease(csLin(T, 3.3, 3.45)) + ease(csLin(T, 4.25, 4.45));
    C3.whip = csBump(T, 3.46, 3.74);
    C3.gal = T > 3.56 ? 1 : 0;
    C3.dr = -0.3 * csBump(T, 3.5, 3.95);
    C3.bob = csLin(T, 3.75, 4.3);
    const P = csHerm(CI.rig, T),
      fly = T > 3.75;
    csRigGo(dt, (T < 5.3 ? ox : 0) + P[0], RY - 66 * P[2] + P[1], P[2], fly ? 60 : -1, -0.1 * csBump(T, 3.4, 3.8));
    C3.hide = T > 5.9;
    for (let i = 0; i < CI.spill.length; i++) if (T > CI.spill[i] && csEv(2 + i)) {
      csSpill(i, 0.5 + ((i * 7) % 5) * 0.07, 1);
      SFX.cs("kfall", i);
    }
    csSnd(T, 2.6, 20, "klaugh");
    csSnd(T, 3.75, 21, "kfly");
    // --- opravdové dárky k sebrání: řada položená do oblouku, jako by se vysypala za saněmi
    if (T > 5.9 && csEv(12) && !tScn) {
      const pts2 = [];
      for (let i = 0; i < 10; i++) pts2.push([VW + 70 + i * 60 + ((i * 37) % 23) - 11, 150 + 150 * ease(i / 9) + ((i * 53) % 31) - 15]);
      giftRow(pts2, []);
    }
    csFxStep(dt, v);
    csFallStep(dt, v);
    if (T > CI.end) storyEnd();
    return true;
  }
  function storyStart() {
    k10CsIn(false);
    st = "intro";
    FX.it = 0;
    hold = false;
    csReset();
    C3.Y = csYr();
    C3.d0 = dist;
    C3.S.flame = C3.S.rocket = false;
    C3.S.flip = true;
    dx = 20;
    y = CI.RY - 22;
    vy = 0;
  }
  function storyEnd() {
    if (st !== "intro") return;
    const cut = FX.it < CI.end;
    csReset(!cut && !tScn);
    C3.tail = !cut && !tScn;
    // ukázka úvodu z učitelské lišty: po scéně zpět do menu
    if (tScn) {
      st = "menu";
      hold = false;
      tScn = false;
      showMenu();
      return;
    }
    st = "play";
    dx = 0;
    vy = 0;
    // po přeskočení Santa začne ve výšce letu
    if (cut) y = 250;
    y = Math.max(CEIL + 40, Math.min(GROUND - 40, y));
    hold = false;
    // místo pro řadu vysypaných dárků před první překážkou
    nextObs = Math.max(nextObs, dist + 450);
    LS.set("xm-santa-intro", 1);
    FX.ban = 2.6;
    FX.banP = pas;
  }
  function storySkip() {
    if (st === "pdone" && homeT > 0.1) PD.skip = true;
    if (st === "home" && homeT > 0.1 && !won) {
      homeT = Math.max(homeT, HT.end + 0.01);
      C3.skip = true;
    }
    if (st === "intro" && FX.it > 0.1) storyEnd();
  }
  function csIntroDraw() {
    const T = FX.it,
      ox = C3.d0 - dist,
      RY = CI.RY,
      K = C3.K,
      sx = PX + dx;
    if (K.on && K.back) csKDraw();
    if (ox > -720) spr("cs3cab", ox + 40, 270, 620, 220, 0, 0, () => csCabin(g));
    // raketa opřená o komín a prázdný pytel, než je Santa popadne
    if (T < 4.5) {
      g.save();
      g.translate(ox + 196, RY - 24);
      g.rotate(-0.12);
      pack(g, loadout(), { flame: false });
      g.restore();
      csSackE(ox + 208, RY - 2, 0.8, 0.1);
    } else if (T < 6.9) csSackE(sx - 22, y + 14, 0.8 * (1 - ease(csLin(T, 6.4, 6.9))), 0.5 + Math.sin(T * 9) * 0.15);
    csRigDraw();
    if (K.on && !K.back) csKDraw();
    // dárek v ruce a jeho let do komína
    if (T < 0.75) csGift(g, sx - 20, y + 2 - 4 * csBump(T, 0.5, 0.75), 0.5, -0.1, 0, true);
    else if (T < 1.22) {
      const u = (T - 0.75) / 0.47;
      csGift(g, sx - 20 + (ox + 145 - sx + 20) * u, y + (286 - y) * u - 66 * Math.sin(u * Math.PI), 0.5 * (1 - 0.3 * u), -u * 7, 0, true);
    }
    if (!lowFx) csBurst(g, ox + 145, 270, (T - 1.22) / 0.5, 7, 34);
    csFallDraw();
    bubble(sx + 2, y - 60, "!", T > 2.55 && T < 3.4 ? Math.min((T - 2.55) * 6, (3.4 - T) * 4) : 0);
  }
  // ----- KONEC KAPITOLY 1–3 (st pdone)
  // Plná verze jen při prvním dokončení kapitoly v roce 1 (csShort): les 6,0 s, město 7,1 s, mraky 6,7 s.
  // Jinak krátká verze 2,1 s: pruhy, Krampus mizí v dálce u kulisy další kapitoly, Santa vyrazí za ním.
  function pdStart() {
    k10CsIn(true);
    PD.v0 = baseV(t);
    PD.y0 = y;
    PD.skip = false;
    sledT = 0;
    magT = 0;
    x2T = 0;
    vy = 0;
    dx = 0;
    csReset();
    C3.Y = csYr();
    C3.d0 = dist;
    C3.short = csShort("e" + Math.min(2, pas));
    C3.end = C3.short ? 2.1 : [6.0, 7.1, 6.7][Math.min(2, pas)];
    C3.we = VW + 70;
    C3.wk = 0.42;
    if (C3.short) {
      C3.bk0 = 0;
      C3.bkT = 1.1;
    } else if (pas === 2) {
      C3.bk0 = 2.3;
      C3.bkT = 2.4;
    }
  }
  function storyDone(dt) {
    homeT += dt;
    flame += dt;
    const T = homeT;
    if (C3.short) csEs(T, dt);
    else if (pas === 0) csE0(T, dt);
    else if (pas === 1) csE1(T, dt);
    else csE2(T, dt);
    const v = C3.v;
    dist += v * dt;
    for (const p of prs) p.x -= v * dt;
    csFxStep(dt, v);
    csFallStep(dt, v);
    if ((T > C3.end || PD.skip || csRep()) && !passDone) {
      passDone = true;
      CS.fall.length = 0;
      SFX.play("chapter");
      if (!yMode) {
        scN = pas * 3 + 3;
        secP0 = pts;
        hhSet(scN, 0);
      }
      unlock(pas + 1);
      fin();
      st = "dead";
      deadT = 9;
      hidden = true;
      showEnd();
    }
  }
  // Santa na začátku scény: plynule do výšky letu yc, houpe se
  function csSantaIn(T, yc) {
    const S = C3.S,
      u = ease(T / 1.3);
    S.flame = S.rocket = true;
    S.flip = S.walk = false;
    S.sx = S.sy = 1;
    S.rot = Math.sin(u * Math.PI) * 0.12 * Math.sign(yc - PD.y0);
    return PD.y0 + (yc - PD.y0) * u + Math.sin(T * 2.6) * 6;
  }
  // 1) Konec lesa (6,0 s): svět jede dál a zprava přijíždí Velkoměsto v běžné hloubce hry (csWipeBack: první domy a za nimi
  // kulisy 2. kapitoly, ulice místo sněhu), takže scéna končí už ve městě. Krampus letí vpředu ve stejné rovině jako Santa:
  // přiletí zprava (0,15–1,4), město vyjíždí od 1,5; ohlédne se a vysměje (1,45–2,4), švihne otěžemi (2,45), saně couvnou (2,95), zrychlí
  // a uletí vpravo nad střechami (4,9 mimo obraz). Pět dárků vypadne z pytle (2,8–4,0) a dopadne obloukem na střechy
  // prvních domů a do sněhu. Santa se lekne (1,0), přibrzdí, nakrčí se (3,5) a vyrazí za ním (4,1).
  const CE0 = [
    [0.15, VW + 200, 70],
    [1.4, 690, 192],
    [2.5, 700, 186],
    [2.95, 682, 194],
    [3.6, 800, 172],
    [4.2, 1010, 142],
    [4.9, 1420, 104],
  ];
  function csE0(T, dt) {
    const S = C3.S;
    C3.v = PD.v0 * (1 - 0.3 * (ease(T / 1.2) - ease((T - 3.9) / 0.9)));
    // město vyjede zprava až po Krampusově smíchu (od 1,5 s), aby saně byly nejdřív vidět proti obloze
    if (T < 1.5) C3.d1 = dist;
    C3.wk = 0.6;
    C3.we = VW + 70 - C3.wk * (dist - C3.d1);
    const P = csHerm(CE0, T);
    csRigGo(dt, P[0], P[1], 0.46, C3.v, 0);
    C3.hide = T > 4.9;
    C3.look = ease(csLin(T, 1.45, 1.62)) - ease(csLin(T, 2.3, 2.45)) + ease(csLin(T, 3.7, 3.9));
    C3.laugh = ease(csLin(T, 1.55, 1.75)) - ease(csLin(T, 2.25, 2.4)) + ease(csLin(T, 3.75, 3.95));
    C3.whip = csBump(T, 2.45, 2.75);
    C3.dr = -0.25 * csBump(T, 2.5, 3.0);
    for (let i = 0; i < 5; i++) if (T > 2.8 + i * 0.3 && csEv(i)) {
      csSpill(i + 1, 0.54 + ((i * 3) % 4) * 0.06, 3);
      SFX.cs("kfall", i);
    }
    csSnd(T, 0.4, 20, "kfly");
    csSnd(T, 1.55, 21, "klaugh");
    csSnd(T, 3.2, 22, "kfly");
    // Santa
    const c = csLin(T, 4.1, 6.0);
    y = csSantaIn(T, 250) - 18 * csBump(T, 1.0, 1.3) - c * c * 24;
    dx = -28 * csBump(T, 3.5, 4.3) + c * c * 840;
    S.sy = 1 - 0.08 * csBump(T, 3.5, 4.2);
    if (T > 3.5) S.rot = -0.1 * csBump(T, 3.5, 4.2) + 0.14 * ease(csLin(T, 4.1, 4.6));
  }
  // 2) Konec města: svět zastaví u střechy, na které Krampus sedí v saních. Otočí se a vysměje (1,5–2,9), švihne (3,0),
  // saně couvnou a strmě vystoupají (3,35–3,75), z nakloněného pytle vypadnou dárky na střechu. Kamera jede vzhůru (od 3,9),
  // město klesá, shora přijíždí vrstva mraků. K26: souprava stoupá jedním obloukem vpravo nahoru, zůstává v obraze
  // a vletí do mraků (5,5–6,1; mrak ji zakryje, rozvíří se, vypadnou tři dárky). Santa letí za ní po stejném oblouku
  // zleva a zmizí v mracích na stejném místě (6,2–6,5); konec 7,1. Dráhy jsou v souřadnicích obrazovky (CE1, CE1S), do světa přes kameru.
  function csE1(T, dt) {
    const S = C3.S,
      RT = 346;
    C3.v = PD.v0 * (1 - ease(T / 1.5));
    const rx = 560 + (C3.d0 + 0.75 * PD.v0 - dist),
      y0 = RT - 66 * 0.44;
    C3.rx = rx;
    C3.cy = 520 * ease((T - 3.9) / 3.1);
    if (T < 3.75) {
      const P = csHerm(CE1, T);
      csRigGo(dt, rx + 130 + P[0], y0 + P[1], 0.44, T > 3.35 ? 40 : -1, -0.12 * csBump(T, 2.95, 3.5));
    } else {
      // oblouk do mraků: x od místa vzletu, y na obrazovce (kamera jede vzhůru)
      const P = csHerm(CE1F, T);
      csRigGo(dt, rx + 130 + P[0], P[1] - C3.cy, P[2], 40, 0);
    }
    C3.bob = csLin(T, 3.4, 3.9) * (1 - csLin(T, 5.2, 5.8));
    C3.gal = T > 3.1 ? 1 : 0;
    // místo, kde souprava vletí do mraků (pro rozvíření a Santu)
    if (T > 5.8 && !C3.cin) C3.cin = [C3.x + 40 * C3.s, -186, T];
    if (T > 6.3 && !C3.sin) C3.sin = [PX + dx + 10, -186, T];
    C3.hide = T > 6.15;
    C3.look = ease(csLin(T, 1.4, 1.6)) - ease(csLin(T, 2.85, 3.0));
    C3.laugh = ease(csLin(T, 1.6, 1.85)) - ease(csLin(T, 2.75, 2.92));
    C3.whip = csBump(T, 2.98, 3.3);
    C3.dr = -0.32 * csBump(T, 3.05, 3.5);
    for (let i = 0; i < 4; i++) if (T > 3.5 + i * 0.14 && csEv(i)) {
      csSpill(i + 3, 0.52 + ((i * 3) % 4) * 0.06, 2, RT, rx - 6);
      SFX.cs("kfall", i);
    }
    csSnd(T, 1.6, 20, "klaugh");
    csSnd(T, 3.4, 21, "kfly");
    // při vletu do mraků vypadnou z pytle tři dárky a padají dolů
    for (let i = 0; i < 3; i++) if (T > 5.78 + i * 0.12 && csEv(5 + i)) {
      csSpill(i + 1, 0.4, 0);
      SFX.cs("kfall", i + 2);
    }
    // Santa: souřadnice obrazovky, do světa přes kameru; nos míří po směru letu
    let ys, xs;
    if (T < 4.0) {
      ys = T < 3.4 ? csSantaIn(T, 290) - 18 * csBump(T, 1.5, 1.8) : 290 + 6 * csBump(T, 3.4, 4.0) + Math.sin(T * 2.6) * 6 * (1 - csLin(T, 3.4, 4.0));
      xs = PX + 60 * ease(T / 1.4) - 22 * csBump(T, 3.2, 4.0);
      S.sy = 1 - 0.08 * csBump(T, 3.2, 3.9);
      S.rot = T > 3.2 ? 0.12 * csBump(T, 3.2, 3.9) : S.rot;
    } else {
      const q = csHerm(CE1S, T),
        x1 = q[0],
        y1 = q[1],
        r = csHerm(CE1S, T + 0.05);
      xs = x1 + (rx + 170 - 960) * ease(csLin(T, 4.0, 5.4));
      ys = y1;
      S.sy = 1;
      S.rot = Math.atan2(r[1] - y1, Math.max(1, r[0] - x1)) * ease(csLin(T, 4.0, 4.4));
    }
    y = ys - C3.cy;
    dx = xs - PX;
  }
  const CE1 = [
      [2.7, 0, 0],
      [3.0, 0, 0],
      [3.35, -12, 2],
      [3.75, 52, -76],
      [4.2, 104, -340],
    ],
    // [t, x od místa vzletu, y na obrazovce, měřítko]
    CE1F = [
      [3.35, -12, 290, 0.44],
      [3.75, 52, 214, 0.44],
      [4.3, 80, 168, 0.4],
      [5.0, 72, 172, 0.34],
      [5.6, 52, 166, 0.3],
      [6.0, 40, 138, 0.27],
      [6.3, 30, 100, 0.25],
      [6.6, 20, 60, 0.24],
    ],
    // Santa [t, x, y] na obrazovce; x se posune tak, aby mířil do místa vletu soupravy (počítáno pro vlet v x 960)
    CE1S = [
      [3.6, 262, 296],
      [4.0, 266, 292],
      [4.8, 440, 302],
      [5.6, 690, 292],
      [6.2, 900, 268],
      [6.6, 1010, 226],
      [7.0, 1060, 160],
      [7.4, 1090, 80],
    ];
  // 3) Konec mraků: Krampus vpředu se ohlédne a směje (1,3–2,1), shora připluje bouřkový mrak, ve 2,4 do saní udeří blesk:
  // saně poskočí, zčernají a kouří, Krampus se vyděsí. Zprava přijíždí Severní pól, saně se kymácejí, klesají k němu
  // a zapadnou za hory (5,5). Santa se lekne, vzepne se (3,9) a pustí se střemhlav za nimi (4,3).
  function csE2(T, dt) {
    const S = C3.S,
      B = CSB[3],
      tx = B.x0 + B.fx,
      ty = B.y + B.fy,
      hit = 2.4;
    C3.v = PD.v0 * (1 - 0.45 * (ease(T / 1.4) - ease((T - 4.3) / 1.0)));
    if (!C3.kP) C3.kP = [];
    const K = C3.kP;
    if (!K.length || K[9][1] !== tx)
      K.splice(0, 99, [0.15, VW + 190, 150, 0.44], [1.3, 680, 238, 0.44], [hit, 690, 236, 0.44], [2.55, 694, 276, 0.44], [3.1, 712, 262, 0.43], [3.8, 762, 236, 0.36], [4.4, 792, 194, 0.26], [5.0, tx + 40, ty - 34, 0.13], [5.5, tx + 6, ty + 10, 0.08], [5.7, tx, ty + 26, 0.06]);
    const P = csHerm(K, T),
      z = T > hit ? 1 : 0;
    if (z && csEv(0)) {
      C3.rv += 3;
      FX.sh = 9;
      SFX.cs("zap"); // K43
      SFX.cs("thunder");
      if (!lowFx) {
        FX.fl = 0.35;
        FX.flc = "224,231,255";
      }
    }
    csRigGo(dt, P[0], P[1], P[2], C3.v, z * (0.22 + Math.sin(T * 7) * 0.13 * (1 - csLin(T, 4.6, 5.4))));
    C3.soot = z;
    C3.smoke = !!z;
    C3.scare = T > hit && T < 3.5 ? 1 : 0;
    // K26: za kulisu přejde až nad horami (na čistém nebi), pak klesá za hřeben k domu – nezmizí naráz
    C3.far = T > 4.45 ? 1 : 0;
    C3.hide = T > 5.7;
    C3.bob = 1 - z;
    C3.look = ease(csLin(T, 1.3, 1.46)) - ease(csLin(T, 2.0, 2.15));
    C3.laugh = ease(csLin(T, 1.4, 1.6)) - ease(csLin(T, 1.95, 2.1));
    C3.dh = 14 * csBump(T, hit, hit + 0.3);
    csSnd(T, 0.4, 20, "kfly");
    csSnd(T, 1.4, 21, "klaugh");
    csSnd(T, 4.3, 22, "kfly"); // padají za hory k pólu
    // bouřkový mrak a blesk (kreslí csWorld)
    C3.stx = 560 + 480 * (1 - ease((T - 0.4) / 1.5)) - 150 * ease((T - 2.9) / 3);
    // Santa
    const c = csLin(T, 4.3, 6.7);
    y = csSantaIn(T, 280) - 20 * csBump(T, hit + 0.05, hit + 0.4) - 14 * csBump(T, 3.8, 4.5) + c * c * 420;
    dx = -18 * csBump(T, 3.8, 4.5) + c * c * 660;
    S.sy = 1 - 0.07 * csBump(T, 3.8, 4.4);
    if (T > 3.8) S.rot = -0.25 * csBump(T, 3.8, 4.5) + 0.8 * ease(csLin(T, 4.3, 5.0));
  }
  // Krátká verze: souprava už je daleko vpředu a mizí u kulisy (1,3), Santa vyrazí za ní (0,9–2,1)
  function csEs(T, dt) {
    if (pas === 0) {
      // les: město přijíždí rychleji, saně se zprava ukážou, Krampus se vysměje a zmizí vpravo mezi domy
      const c = csLin(T, 0.9, 2.1),
        u = csLin(T, 0.1, 1.6);
      C3.v = PD.v0;
      C3.wk = 1.15;
      C3.we = VW + 70 - C3.wk * (dist - C3.d0);
      csRigGo(dt, VW + 210 - 380 * Math.sin(u * Math.PI), 176 + 26 * Math.sin(u * Math.PI) - 60 * u * u, 0.46, C3.v, 0);
      C3.hide = u <= 0 || u >= 1;
      C3.look = C3.laugh = csLin(T, 0.3, 0.5) - csLin(T, 1.0, 1.2);
      if (T > 0.9 && csEv(0)) {
        csSpill(2, 0.56, 3);
        SFX.cs("kfall", 0);
      }
      csSnd(T, 0.3, 20, "klaugh");
      csSnd(T, 0.9, 21, "kfly");
      y = csSantaIn(T, 250) - c * c * 24;
      dx = c * c * 700;
      if (c > 0) C3.S.rot = 0.12 * ease(c * 3);
      return;
    }
    const S = C3.S,
      p = Math.min(2, pas),
      B = CSB[p + 1],
      tx = B.x0 + B.fx,
      ty = B.y + B.fy,
      u = csLin(T, 0.15, 1.3),
      e = u * u * (3 - 2 * u),
      c = csLin(T, 0.9, 2.1);
    C3.v = PD.v0 * (1 - 0.3 * csBump(T, 0, 1.8));
    csSnd(T, 0.3, 20, "kfly");
    csRigGo(dt, tx - 170 * (1 - e), ty + (p === 1 ? 90 : -150) * (1 - e), 0.15 - 0.1 * e, 80, p === 2 ? 0.2 : 0);
    C3.far = 1;
    C3.bob = 0;
    C3.hide = T < 0.15 || T > 1.3;
    C3.soot = p === 2 ? 1 : 0;
    C3.smoke = p === 2;
    y = csSantaIn(T, 250) + c * c * (p === 1 ? -150 : p === 2 ? 150 : 20);
    dx = c * c * 660;
    if (c > 0) S.rot = (p === 1 ? -0.45 : p === 2 ? 0.45 : 0.12) * ease(c * 3);
  }
  // kulisy další kapitoly: kreslí se jednou do pomocného plátna (spr), pata y ve světě, x0 = konečná levá hrana,
  // fx/fy = místo v kulise, kam Krampus letí. Přijíždějí zprava za nejvzdálenější vrstvou úseku.
  function csBkCloud(c, low) {
    const r = csRng(12);
    // mrakodrapy v dálce, jejichž špičky trčí z oblak
    for (let i = 0; i < 6; i++) {
      const x = 50 + i * 96 + r() * 30,
        w = 30 + r() * 18,
        h = 210 + r() * 120;
      cR(c, "#0B1B55", x, -h, w, h);
      cR(c, "#081545", x + w - 7, -h, 7, h);
      c.fillStyle = "#0B1B55";
      c.beginPath();
      c.moveTo(x + 2, -h);
      c.lineTo(x + w / 2, -h - 26 - r() * 20);
      c.lineTo(x + w - 2, -h);
      c.fill();
      csWin(c, r, x, -h + 12, w - 7, h - 12, 4, 6, 9, 14, "#FFD21F", "#16307F", 0.45);
      if (!low) cC(c, "#F0303A", x + w / 2, -h - 30, 3);
    }
    // oblačné věže: stohy oblaků, nahoře světlejší
    for (const [x, n, s] of [
      [110, 3, 1.15],
      [330, 5, 1.35],
      [540, 4, 1.15],
    ])
      for (let k = 0; k < n; k++) {
        const top = k === n - 1;
        csPuff(c, top ? "#3D5FC8" : k ? "#24479F" : "#1D3C96", x + Math.sin(k * 2.1) * 22, -30 - k * 52 * s, s * (1.05 - k * 0.08), top ? "#2B4DB3" : "#152C73");
      }
    for (let i = 0; i < 7; i++) csPuff(c, "#24479F", 10 + i * 100, -6, 1.15, "#1D3C96");
  }
  function csBkPole(c, low) {
    // hory
    cF(c, "#164A7C", "M0 0 L70 -150 L130 -90 L230 -210 L330 -100 L400 -160 L500 -60 L560 -120 L620 -70 V0Z");
    cF(c, "#103A66", "M230 -210 L330 -100 L300 -70 L255 -150Z M70 -150 L130 -90 L110 -70 L85 -120Z M400 -160 L500 -60 L470 -40 L420 -120Z");
    cF(c, "#7F9BE4", "M230 -210 L254 -184 L240 -186 L230 -174 L220 -186 L206 -182Z M70 -150 L88 -132 L78 -134 L70 -124 L62 -134 L52 -130Z M400 -160 L420 -140 L408 -142 L400 -132 L392 -142 L380 -138Z");
    // zasněžený kopec se Santovým domem
    cF(c, "#2C4BA8", "M150 0 Q250 -92 360 -96 Q470 -92 560 0Z");
    cF(c, "#3D5FC0", "M200 0 Q280 -70 360 -74 Q440 -70 520 0Z");
    for (const [x, h] of [
      [214, 40],
      [238, 30],
      [482, 36],
      [506, 28],
    ])
      csTreeD(c, x, -40 + (x > 400 ? 8 : 6), h);
    c.save();
    c.translate(360, -72);
    c.scale(0.27, 0.27);
    csHouse(c, 0, 0);
    c.restore();
    csStar4(c, "#FFD21F", 360, -130, 8);
  }
  const CSB = [
    null,
    null, // město přijíždí jako skutečné kulisy 2. kapitoly (csWipeBack)
    { w: 640, h: 420, y: 436, x0: 370, fx: 330, fy: -250, fn: csBkCloud },
    { w: 620, h: 240, y: 388, x0: 360, fx: 345, fy: -84, fn: csBkPole },
  ];
  const csBkX = (B) => B.x0 + (VW + 30 - B.x0) * (1 - ease((homeT - C3.bk0) / C3.bkT));
  // ----- rozhraní les → Velkoměsto na konci lesa: vpravo od hrany C3.we se kreslí kulisy a ulice 2. kapitoly,
  // hranu kryjí první domy (jedou s ní rychlostí C3.wk × rychlost světa). Střechy pro dopad dárků: [x0, x1, výška].
  const CS_EDGE = [
    [-30, 120, 332],
    [120, 272, 214],
    [272, 410, 268],
  ];
  const csWipeX = () => (st === "pdone" && pas === 0 && C3.we < VW + 40 ? C3.we : null);
  function csEdgeArt(c) {
    const r = csRng(33),
      col = ["#0B1B55", "#112766", "#0B1B55"],
      sh = ["#081545", "#0B1B55", "#081545"];
    for (let i = 0; i < 3; i++) {
      const [x0, x1, h] = CS_EDGE[i],
        w = x1 - x0;
      cR(c, col[i], x0, -h, w, h);
      cR(c, sh[i], x1 - 16, -h, 16, h);
      for (let yy = -h + 26; yy < -24; yy += 32)
        for (let x = x0 + 16; x < x1 - 34; x += 28) {
          const u = r();
          if (u > 0.3) cR(c, u > 0.8 ? "#FFAE2B" : u > 0.52 ? "#FFD21F" : "#16307F", x, yy, 13, 19);
        }
      cR(c, "#16307F", x0 - 4, -h - 5, w + 8, 10, 3);
      cR(c, "#D5E2FF", x0 - 5, -h - 10, w + 10, 7, 3.5);
      cR(c, "#fff", x0 - 5, -h - 12, w + 10, 5, 2.5);
    }
    // anténa, komín a vodojem na střechách
    cR(c, "#112766", 8, -394, 4, 56);
    cR(c, "#112766", 0, -380, 20, 3);
    cC(c, "#F0303A", 10, -396, 4);
    cR(c, "#9C2A1B", 214, -246, 22, 30);
    cR(c, "#fff", 211, -250, 28, 7, 3);
    cR(c, "#16307F", 330, -318, 54, 34, 5);
    cR(c, "#112766", 340, -286, 6, 14);
    cR(c, "#112766", 368, -286, 6, 14);
    cF(c, "#fff", "M328 -318 Q357 -332 386 -318Z");
  }
  // volá drawWorldBack po vrstvách a stromech lesa
  function csWipeBack() {
    const we = csWipeX();
    if (we == null) return;
    const x0 = Math.max(0, we);
    g.save();
    g.beginPath();
    g.rect(x0, 168, VW - x0 + 2, VB);
    g.clip();
    skyFill();
    const mA = 1 - (R5 ? 0.2 : 0.7) * fx.fog - fx.storm * 0.85;
    if (mA > 0.05) moonSpr(wl(), mA);
    g.restore();
    g.save();
    g.beginPath();
    g.rect(x0, 0, VW - x0 + 2, VB);
    g.clip();
    bgLayers(3, 1);
    g.restore();
    spr("cs3edge", we, GROUND + 10, 460, 410, 40, 400, () => csEdgeArt(g));
  }
  // volá draw() po zemi: vpravo od hrany ulice města, na hraně závěj
  function csWipeGround() {
    const we = csWipeX();
    if (we == null) return;
    const x0 = Math.max(0, we),
      z0 = zi;
    g.save();
    g.beginPath();
    g.rect(x0, GROUND - 40, VW - x0 + 2, VB);
    g.clip();
    zi = 3;
    try {
      drawGround();
    } finally {
      zi = z0;
    }
    g.restore();
    cE(g, "#D5E2FF", we + 6, GROUND + 36, 54, 26);
    cE(g, "#fff", we, GROUND + 32, 50, 24);
  }
  // volá bgLayers hned po nejvzdálenější vrstvě úseku
  function csBack() {
    if (st !== "pdone" || CS.bkF === BG.fr) return;
    CS.bkF = BG.fr;
    const p = pas + 1,
      B = CSB[p];
    if (!B || (p === 2 && !C3.short)) return;
    const bx = csBkX(B),
      lo = lowFx ? "l" : "";
    if (C3.far) csRigDraw();
    spr("csbk" + p + lo, bx, B.y, B.w, B.h, 0, B.h, () => B.fn(g, lowFx));
  }
  // střecha domu, na které Krampus sedí na konci města (svět, levý horní roh [0, 0])
  function csRoofArt(c) {
    cR(c, "#0B1B55", 0, 0, 440, 260);
    cR(c, "#081545", 0, 0, 14, 260);
    const r = csRng(21);
    for (let yy = 34; yy < 250; yy += 34)
      for (let x = 30; x < 420; x += 30) {
        const u = r();
        if (u > 0.3) cR(c, u > 0.78 ? "#FFAE2B" : u > 0.5 ? "#FFD21F" : "#16307F", x, yy, 14, 20);
      }
    cR(c, "#16307F", -8, -6, 456, 12, 3);
    cR(c, "#D5E2FF", -10, -12, 460, 8, 4);
    cR(c, "#fff", -10, -14, 460, 6, 3);
    // vodojem a anténa
    cR(c, "#112766", 330, -70, 8, 60);
    cR(c, "#112766", 382, -70, 8, 60);
    cR(c, "#16307F", 318, -104, 84, 46, 6);
    cR(c, "#0B1B55", 376, -104, 26, 46, [0, 6, 6, 0]);
    cF(c, "#fff", "M316 -104 Q360 -124 404 -104Z");
    cR(c, "#112766", 30, -74, 4, 62);
    cR(c, "#112766", 20, -62, 24, 3);
    cC(c, "#F0303A", 32, -76, 4);
  }
  // spodek oblačné vrstvy, do které se na konci města stoupá (počátek vlevo dole): boule dolů, spodek tmavší
  function csPuffD(c, col, x, y, s, col2) {
    c.save();
    c.translate(x, y);
    c.scale(s, -s);
    csPuff(c, col, 0, 0, 1, col2);
    c.restore();
  }
  function csDeckArt(c) {
    cR(c, "#1F3F9E", 0, -335, 1060, 236);
    for (let i = 0; i < 9; i++) csPuffD(c, "#16307F", 70 + i * 128, -84 - (i % 3) * 10, 1.25);
    for (let i = 0; i < 9; i++) csPuffD(c, "#1F3F9E", -6 + i * 134, -104 - (i % 2) * 14, 1.5);
    for (let i = 0; i < 6; i++) csPuffD(c, "#27439A", 80 + i * 190, -190 - (i % 2) * 26, 1.2);
    for (let i = 0; i < 5; i++) csPuffD(c, "#3158C4", 170 + i * 210, -280 - (i % 2) * 18, 1.1);
  }
  // hvězdy nad horním okrajem světa (vidět jen při jízdě kamery vzhůru)
  function csStarsArt(c) {
    const r = csRng(9);
    for (let i = 0; i < 90; i++) {
      const u = r();
      cC(c, u > 0.7 ? "#FFFFFF" : u > 0.35 ? "#A9BEF0" : "#6E8CDB", r() * 960, r() * 290, 0.8 + r() * 1.2);
    }
  }
  // bouřkový mrak: tmavý, při blesku prosvětlený (počátek vlevo nahoře, 360 × 150)
  function csStormArt(c, lit) {
    const a = lit ? "#6E8CDB" : "#0B1B55",
      b = lit ? "#A9BEF0" : "#16307F",
      d = lit ? "#3158C4" : "#050F36";
    cR(c, d, 24, 96, 318, 44, 22);
    for (const [x, yy, r] of [
      [70, 96, 44],
      [140, 70, 58],
      [222, 62, 62],
      [296, 92, 46],
    ])
      cC(c, a, x, yy, r);
    cR(c, a, 30, 84, 306, 44, 22);
    for (const [x, yy, r] of [
      [120, 62, 34],
      [196, 46, 40],
      [262, 70, 28],
    ])
      cC(c, b, x, yy, r);
    cR(c, a, 60, 78, 250, 30, 15);
  }
  const CS_BOLT = [0, 0, -20, 0.3, 8, 0.36, -16, 0.66, 6, 0.72, -4, 1];
  function csBolt(x0, y0, x1, y1) {
    g.lineJoin = "miter";
    g.lineCap = "round";
    for (let k = 0; k < 2; k++) {
      g.strokeStyle = k ? "#fff" : "#FFD21F";
      g.lineWidth = k ? 4 : 10;
      g.beginPath();
      for (let i = 0; i < CS_BOLT.length; i += 2) {
        const u = CS_BOLT[i + 1];
        g.lineTo(x0 + (x1 - x0) * u + CS_BOLT[i], y0 + (y1 - y0) * u);
      }
      g.stroke();
    }
  }
  // svislý posun kamery ve scéně (konec města); platí i pod obrazovkou po letu, dokud se nezačne nový let
  const csCam = () => (C3.cy && (st === "pdone" || (st === "dead" && passDone)) && !menuBg() ? C3.cy : 0);
  // děj scény ve světě (kreslí draw() těsně před Santou)
  function csWorld() {
    if (st === "intro" || C3.tail) return csIntroDraw();
    if (st === "home" || st === "ynew") return csHomeDraw();
    if (st !== "pdone") return;
    const T = homeT,
      sx = PX + dx,
      full = !C3.short;
    let bang = 0;
    if (full && pas === 1) {
      if (!lowFx && C3.cy > 0) spr("cs3stars", 0, -300, 960, 300, 0, 0, () => csStarsArt(g));
      spr("cs3roof", C3.rx, 346, 480, 400, 20, 130, () => csRoofArt(g));
    }
    if (!C3.far) csRigDraw();
    if (full && pas === 0) bang = 1.0;
    else if (full && pas === 1) bang = 1.5; // vrstvu mraků kreslí csFront až po Santovi
    else if (full && pas === 2) {
      const lit = !lowFx && ((T > 2.12 && T < 2.2) || (T > 2.4 && T < 2.62));
      spr(lit ? "cs3stL" : "cs3st", C3.stx, 26, 364, 150, 0, 0, () => csStormArt(g, lit));
      if ((T > 2.4 && T < 2.5) || (T > 2.54 && T < 2.63)) csBolt(C3.stx + 190, 154, C3.x - 8, C3.y - 36);
      if (!lowFx) csBurst(g, C3.x, C3.y - 20, (T - 2.4) / 0.45, 9, 70);
      bang = 2.48;
    }
    csFallDraw();
    if (bang) bubble(sx + 2, y - 60, "!", T > bang && T < bang + 0.9 ? Math.min((T - bang) * 6, (bang + 0.9 - T) * 4) : 0);
  }
  // K26: vrstva mraků na konci města se kreslí až po Santovi, aby do ní zaletěla souprava i Santa; v místě vletu se mrak
  // rozvíří: pod spodním okrajem vrstvy (svět y -186) se nafouknou obláčky a zase splasknou (bez průhlednosti;
  // při méně efektů dva místo pěti).
  function csFront() {
    if (st !== "pdone" || C3.short || pas !== 1) return;
    spr("cs3deck", -50, -164, 1060, 340, 0, 335, () => csDeckArt(g));
    for (const E of [C3.cin, C3.sin]) {
      if (!E) continue;
      const u = (homeT - E[2]) / 0.9;
      if (u < 0 || u > 1) continue;
      const n = lowFx ? 2 : 5;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI * (0.15 + (0.7 * i) / (n - 1 || 1)),
          d = 14 + 46 * ease(u),
          r = (16 + ((i * 7) % 3) * 5) * Math.sin(Math.PI * Math.min(1, u * 1.15));
        if (r > 0.5) {
          const px = E[0] + Math.cos(a) * d * 1.5,
            py = E[1] - Math.sin(a) * d * 0.4;
          cE(g, "#16307F", px, py + 6, r * 1.5 + 2, r + 2);
          cE(g, i % 2 ? "#27439A" : "#3158C4", px, py, r * 1.5, r);
        }
      }
    }
  }
  // ----- postavy domova ve stylu Arkáda (plné barvy, bez obrysu; kreslí do g ve světových souřadnicích)
  // Krampus: o = { x, y, s, flip, pose (fly, laugh, stand, grumpy, scared, happy), flap, rot, a, coal, gift, scarf, hat, sack }
  // výchozí směr doprava, nohy končí 32 pod středem
  function csArm(c, col, x, y, ang, len) {
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    cR(c, col, -2.5, -2.5, len + 2.5, 5.5, 2.75);
    cC(c, col, len, 0, 3.6);
    c.restore();
  }
  function krampus(o) {
    const P = o.pose || "fly",
      fl = o.flap || 0,
      fly = P === "fly" || P === "laugh",
      c = g,
      D = "#150A26",
      D2 = "#261440",
      D3 = "#3A2466";
    c.save();
    c.translate(o.x, o.y);
    c.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
    if (o.rot) c.rotate(o.rot);
    if (o.a != null) c.globalAlpha = o.a;
    // ocas
    c.strokeStyle = D;
    c.lineWidth = 4;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-10, 12);
    c.quadraticCurveTo(-30, 16 + Math.sin(fl * 0.7) * 3, -29, -2);
    c.stroke();
    cF(c, D, "M-29 -10 L-23 0 L-35 0Z");
    // křídla
    if (fly) {
      const wa = Math.sin(fl) * 0.5;
      for (let k = 0; k < 2; k++) {
        c.save();
        c.translate(-6 + k * 4, -12);
        c.rotate(-0.2 + wa + k * 0.3);
        cF(c, k ? D3 : D2, "M0 0 L-38 -26 L-33 -13 L-44 -7 L-31 -1 L-35 9 L-15 5Z");
        c.restore();
      }
    }
    if (o.sack) csSack(c, -24, -4, 0.3, -0.25);
    // nohy a kopyta
    if (fly) {
      cR(c, D, -10, 12, 8, 13, 4);
      cR(c, D, 3, 12, 8, 11, 4);
    } else {
      const sw = P === "scared" ? Math.sin(fl * 10) * 1.5 : 0;
      cR(c, D, -10 + sw, 12, 8, 18, 3);
      cR(c, D, 3 - sw, 12, 8, 18, 3);
      cR(c, "#050D2E", -11 + sw, 27, 10, 5, 2);
      cR(c, "#050D2E", 2 - sw, 27, 10, 5, 2);
    }
    // zadní ruka
    const wv = Math.sin(fl * 3) * 0.25;
    let a0 = 2.0,
      a1 = 1.25;
    if (P === "happy") ((a0 = -2.3 + wv), (a1 = -0.8 - wv));
    else if (P === "scared") ((a0 = -2.0 + Math.sin(fl * 12) * 0.1), (a1 = -1.0));
    else if (P === "laugh") ((a0 = 2.2), (a1 = -0.9 + wv));
    else if (P === "grumpy") ((a0 = 0.35), (a1 = 0.15));
    else if (o.gift) ((a0 = 0.15), (a1 = 0.3));
    csArm(c, D, -6, -10, a0, 16);
    // tělo
    cE(c, D, 0, 2, 16, 19);
    cE(c, D2, -6, 3, 7, 13);
    if (o.coal) {
      cE(c, "#2A2A33", -16, 16, 12, 10);
      cC(c, "#4B4B55", -22, 9, 3.4);
      cC(c, "#4B4B55", -15, 9, 3.4);
      cC(c, "#4B4B55", -9, 9, 3.4);
    }
    // hlava, čenich, ucho, rohy
    cC(c, D, 6, -24, 13);
    cE(c, D2, 17, -20, 9, 6);
    cF(c, D, "M-4 -26 L-14 -30 L-4 -20Z");
    cF(c, "#E3D2A8", "M0 -34 Q-6 -54 -24 -56 Q-12 -48 -8 -31Z");
    cF(c, "#B8A27A", "M-8 -31 Q-12 -48 -24 -56 Q-14 -45 -12 -32Z");
    cF(c, "#E3D2A8", "M9 -36 Q12 -56 30 -60 Q19 -50 16 -35Z");
    cF(c, "#B8A27A", "M16 -35 Q19 -50 30 -60 Q22 -48 20 -36Z");
    // oči a pusa podle nálady
    if (P === "happy" || P === "laugh") {
      c.strokeStyle = "#FFD21F";
      c.lineWidth = 2.2;
      c.beginPath();
      c.arc(12, -25, 3.2, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
    } else if (P === "scared") {
      cC(c, "#fff", 12, -26, 5);
      cC(c, "#050D2E", 13.5, -26, 2);
    } else if (P === "grumpy") {
      c.save();
      c.translate(12, -26);
      c.rotate(0.35);
      cR(c, "#F0303A", -4, -1.4, 8, 3, 1.5);
      c.restore();
    } else cC(c, "#F0303A", 12, -26, 3.2);
    if (P === "laugh") {
      cE(c, "#7A0F1A", 19, -15, 6, 4);
      cE(c, "#F0303A", 18, -13.5, 3.4, 2);
    } else if (P === "happy") {
      cF(c, "#fff", "M13 -17 Q19 -11 25 -18 Q19 -14 13 -17Z");
    } else if (P === "scared") cE(c, "#7A0F1A", 20, -15, 3, 3.5);
    else cF(c, "#fff", "M18 -17 L21 -11 L23 -17Z");
    if (o.scarf) {
      cR(c, "#F0303A", -6, -14, 24, 6, 3);
      cR(c, "#fff", 0, -14, 4, 6);
      cR(c, "#fff", 9, -14, 4, 6);
      c.save();
      c.translate(-2, -10);
      c.rotate(0.25 + Math.sin(fl * 2) * 0.1);
      cR(c, "#F0303A", -2.5, 0, 6, 15, 2);
      cR(c, "#fff", -2.5, 6, 6, 3);
      c.restore();
    }
    if (o.hat) {
      cF(c, "#F0303A", "M-5 -34 L19 -37 L-6 -56Z");
      cF(c, "#C81C28", "M-5 -34 L4 -35 L-6 -56Z");
      cR(c, "#fff", -7, -38, 28, 6, 3);
      cC(c, "#fff", -6, -57, 4);
    }
    // omotaný světelným řetězem (o.tied 0–1)
    if (o.tied > 0)
      for (let i = 0; i < Math.ceil(o.tied * 3 - 0.01); i++) {
        c.strokeStyle = "#0E7F4C";
        c.lineWidth = 2.4;
        c.beginPath();
        c.ellipse(0, -6 + i * 8, 17, 4, -0.16, 0, Math.PI);
        c.stroke();
        for (let k = 0; k < 4; k++) cC(c, CS_GC[(i + k) % 4][0], -13 + k * 9, -4 + i * 8 + (k === 1 || k === 2 ? 2.4 : 0.4), 2.6);
      }
    // přední ruka a dárek
    if (o.gift) csGift(c, 24, -4, 0.75, -0.08, 4, true);
    csArm(c, D3, 6, -8, a1, 16);
    c.restore();
  }
  // skřítek: stojí na zemi (yb), s = velikost, w = mávání 0/1, run = běh
  function elfPic(x, yb, s, flip, w, run) {
    const c = g,
      st2 = run ? Math.sin(flame * 20) * 5 : 0,
      hop = w ? Math.abs(Math.sin(flame * 7 + x)) * 4 : 0;
    c.save();
    c.translate(x, yb - hop);
    c.scale(flip ? -s : s, s);
    cR(c, "#0E7F4C", -6 - st2 * 0.4, -11, 5, 10, 2);
    cR(c, "#0E7F4C", 1 + st2 * 0.4, -11, 5, 10, 2);
    cE(c, "#C81C28", -5 - st2, -1, 4.5, 2.6);
    cE(c, "#C81C28", 5 + st2, -1, 4.5, 2.6);
    csArm(c, "#178F57", -4, -22, run ? 2.0 - st2 * 0.08 : 2.2, 9);
    cF(c, "#1FBF74", "M-9 -9 L9 -9 L6 -27 L-6 -27Z");
    cF(c, "#178F57", "M2 -9 L9 -9 L6 -27 L2 -27Z");
    cR(c, "#FFD21F", -8, -15, 16, 3.5);
    csArm(c, "#1FBF74", 4, -22, w ? -2.0 + Math.sin(flame * 12 + x) * 0.35 : run ? 1.0 + st2 * 0.08 : 1.25, 9);
    cC(c, "#F7C9A0", 0, -32, 7);
    cF(c, "#F7C9A0", "M-6 -33 L-12 -37 L-6 -29Z M6 -33 L12 -37 L6 -29Z");
    cR(c, "#050D2E", 1, -34, 2, 2.4);
    cR(c, "#050D2E", -3, -34, 2, 2.4);
    cF(c, "#C81C28", "M-2.5 -30 Q0 -27 2.5 -30Z");
    cF(c, "#F0303A", "M-8 -36 L8 -36 Q4 -48 13 -52Z");
    cR(c, "#fff", -9, -38, 18, 4, 2);
    cC(c, "#FFD21F", 13, -52, 2.5);
    c.restore();
  }
  // sob soupravy ve scénách (K26: stejná kresba jako ve hře, slDeerArt); kopyta na yb, f = 1 let, 0 stojí
  function csDeer(x, yb, s, f, ph) {
    const c = g;
    c.save();
    c.translate(x, yb - 27 * s);
    c.scale(s, s);
    slDeerArt(c, 1, flame * 16 + ph, f);
    c.restore();
  }
  // bublina nad postavou: "!" nebo "?" (jen tvary, žádné písmo)
  function bubble(x, yy, ch, a) {
    if (a <= 0) return;
    const s = Math.min(1, a * 5);
    g.save();
    g.translate(x, yy + 10);
    g.scale(0.62 * s, 0.62 * s);
    cR(g, "#050D2E", -9, -29, 24, 40, 8);
    cR(g, "#FFD21F", -12, -32, 24, 40, 8);
    if (ch === "!") {
      cR(g, "#050D2E", -3, -26, 6, 18, 3);
      cC(g, "#050D2E", 0, -1, 3.6);
    } else {
      g.strokeStyle = "#050D2E";
      g.lineWidth = 5;
      g.lineCap = "round";
      g.stroke(csP("M-6 -19 Q-6 -27 0 -27 Q7 -27 7 -20 Q7 -15 0 -12 V-8"));
      cC(g, "#050D2E", 0, -1, 3.4);
    }
    g.restore();
  }
  // Santův dům ve světě (x = střed, pata na GROUND + 6): nové kulisy, okna a dveře podle děje
  function home() {
    const x = homeX(),
      yb = GROUND + 6;
    csHouse(g, x, yb);
    cR(g, homeLit() ? "#FFE680" : "#FFAE2B", x + 42, yb - 114, 50, 44);
    cR(g, "#7C1F14", x + 65.5, yb - 114, 3, 44);
    cR(g, "#7C1F14", x + 42, yb - 93.5, 50, 3);
    if (!lowFx)
      for (let k = 0; k < 4; k++) {
        const p = (flame * 0.4 + k / 4) % 1;
        cC(g, k % 2 ? "#A9BEF0" : "#D5E2FF", x + 77 + Math.sin(p * 6 + k) * 10, yb - 262 - p * 70, (7 + p * 10) * (1 - p * 0.6));
      }
    // otevřené dveře (op = jak moc): uvnitř svítí
    const op = csDoor();
    if (op > 0) {
      cR(g, "#FFE680", x - 40, yb - 78, 44, 78);
      cR(g, "#19A866", x - 40, yb - 78, 44 * (1 - op * 0.85), 78);
    }
    homeExtra(x, yb, 150);
  }
  // doplňky domova: stromek s dárky v okně, sobi se saněmi, světlo na sněhu, Krampus a skřítci
  function homeExtra(x, yb, h) {
    const lit = homeLit(),
      wx = x - 92,
      wy = yb - h + 36;
    cR(g, lit ? "#FFE680" : "#FFAE2B", wx, wy, 50, 44);
    g.fillStyle = "#0E4A63";
    g.beginPath();
    g.moveTo(wx + 25, wy + 6);
    g.lineTo(wx + 40, wy + 37);
    g.lineTo(wx + 10, wy + 37);
    g.fill();
    cC(g, "#F0303A", wx + 20, wy + 24, 2.3);
    cC(g, "#3D8BFF", wx + 30, wy + 30, 2.3);
    cC(g, "#fff", wx + 26, wy + 16, 2.3);
    cR(g, "#F0303A", wx + 8, wy + 36, 9, 8);
    cR(g, "#1FBF74", wx + 35, wy + 36, 9, 8);
    cR(g, "#7C1F14", wx + 23.5, wy, 3, 44);
    cR(g, "#7C1F14", wx, wy + 20.5, 50, 3);
    if (lit && !lowFx) {
      cE(g, "#FFF1C2", x - 67, yb + 8, 34, 4);
      cE(g, "#FFF1C2", x + 67, yb + 8, 34, 4);
    }
    krHome(x, yb);
  }
  // <<< CS
