  // >>> CS
  // =====================================================================================================
  // ---------- CUTSCÉNY „ARKÁDA“ (samostatný blok)
  // Úvod, konce kapitol 1–3, finále doma, domov v Dalším roce a nový rok se kreslí jako samostatné filmové
  // obrazy přes celé plátno: neměnné pozadí je předkreslené v pomocném plátně, hýbou se jen postavy.
  // Prostor obrazů je návrhových 1280×720 (měřítko 0,75 vůči hře), pruhy nahoře a dole mají 84.
  // Časování a konce scén dál řídí storyStep (úvod), storyDone (konce kapitol), homeFull a yScene.
  // Přeskakování: při prvním zhlédnutí jen tlačítkem po 2 s, příště klepnutím kamkoli (xm-santa-csseen).
  const CS = { key: "", bg: null, bgKey: "", seen: LS.get("xm-santa-csseen", {}) || {}, btn: null, P: {}, SC: {} };
  const csKey = () =>
    st === "intro" ? "i" : st === "pdone" ? "e" + Math.min(2, pas) : st === "home" ? (HF ? "h" : "y") : st === "ynew" ? "n" : "";
  const csT = (k) => (k === "i" ? FX.it : k === "n" ? ynT : homeT);
  const csEnd = (k) => (k === "i" ? CS.IEND : k === "n" ? 6.4 : k === "h" ? HT.end : k === "y" ? 4.4 : PDT.end);
  CS.IEND = 5;
  const csFree = (k) => !!CS.seen[k] || tScn;
  function csMark(k) {
    if (CS.seen[k]) return;
    CS.seen[k] = 1;
    LS.set("xm-santa-csseen", CS.seen);
  }
  // klepnutí kamkoli nebo mezerník: přeskočí jen scénu, kterou hráč už jednou viděl celou nebo ji přeskočil tlačítkem
  function csTap() {
    const k = csKey();
    if (k && csFree(k)) csSkip();
  }
  function csSkip() {
    const k = csKey();
    if (!k) return;
    if (csT(k) > 0.5) csMark(k);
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
        "position:absolute;right:1%;top:0;width:10%;height:11.7%;padding:0;margin:0;border:0;background:none;cursor:pointer;z-index:6;display:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation";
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
  // noční obloha ve třech pásech a hvězdy
  function csSky(c, seed, yMax, tone) {
    const T3 = tone || ["#0A1640", "#071238", "#050D2E"];
    cR(c, T3[0], 0, 0, 1280, 720);
    cF(c, T3[1], "M0 0H1280V190 Q960 230 620 200 T0 214Z");
    cF(c, T3[2], "M0 0H1280V112 Q900 140 560 120 T0 130Z");
    const r = csRng(seed || 7);
    for (let i = 0; i < 84; i++) {
      const x = r() * 1280,
        y = 86 + r() * ((yMax || 430) - 86),
        q = r();
      if (q < 0.5) cC(c, "#6E8CDB", x, y, 1.6);
      else if (q < 0.8) {
        c.fillStyle = "#A9BEF0";
        c.beginPath();
        c.moveTo(x, y - 3);
        c.lineTo(x + 3, y);
        c.lineTo(x, y + 3);
        c.lineTo(x - 3, y);
        c.fill();
      } else if (q < 0.93) {
        c.fillStyle = "#fff";
        c.beginPath();
        c.moveTo(x, y - 4.5);
        c.lineTo(x + 4.5, y);
        c.lineTo(x, y + 4.5);
        c.lineTo(x - 4.5, y);
        c.fill();
      } else csStar4(c, "#fff", x, y, 7);
    }
  }
  // měsíc s krátery; záře (dva kruhy) jen v běžném režimu
  function csMoon(c, x, y, r, low) {
    if (!low) {
      cC(c, "#122869", x, y, r * 1.72);
      cC(c, "#1D3C96", x, y, r * 1.36);
    }
    cC(c, "#FFF1C2", x, y, r);
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.clip();
    const k = r / 116;
    c.strokeStyle = "#F3E0A4";
    c.lineWidth = 39.4 * k;
    c.beginPath();
    c.arc(x - 25.5 * k, y - 23.2 * k, 125.3 * k, 0, 7);
    c.stroke();
    for (const [ox, oy, cr] of [
      [-48.7, -44.1, 23.2],
      [34.8, 41.8, 29],
      [48.7, -48.7, 12.8],
      [-58, 48.7, 11.6],
      [-5.8, 2.3, 8.1],
      [71.9, 2.3, 9.3],
      [-11.6, 76.6, 8.1],
    ]) {
      cC(c, "#E6CF8C", x + ox * k, y + oy * k, cr * k);
      cC(c, "#F0DC9C", x + (ox + cr * 0.16) * k, y + (oy + cr * 0.18) * k, cr * 0.8 * k);
    }
    c.restore();
  }
  // zasněžený smrk z návrhu (střed paty x, yb; výška h)
  const CS_TF = [
    [176, 292, 100, 58],
    [112, 228, 84, 60.3],
    [52, 160, 66, 60.5],
    [0, 92, 46, 57],
  ];
  function csTree(c, x, yb, h, dim) {
    const s = h / 324;
    c.save();
    c.translate(x - 100 * s, yb - h);
    c.scale(s, s);
    cR(c, "#3E2619", 89, 282, 22, 42);
    cR(c, "#6B4630", 89, 282, 10, 42);
    const G1 = dim ? "#0B3B52" : "#0E4A63",
      G2 = dim ? "#072A3C" : "#093449",
      W1 = dim ? "#C9D8FA" : "#fff",
      W2 = dim ? "#A9BEF0" : "#D5E2FF";
    for (const [y0, y1, hw, sn] of CS_TF) {
      const q = hw / 4,
        sw = (hw * sn) / (y1 - y0),
        sy = y0 + sn;
      c.fillStyle = G1;
      c.beginPath();
      c.moveTo(100, y0);
      c.lineTo(100 + hw, y1);
      c.quadraticCurveTo(100 + hw - q, y1 + 12, 100 + hw - 2 * q, y1 - 3);
      c.quadraticCurveTo(100 + q, y1 + 13, 100, y1);
      c.quadraticCurveTo(100 - q, y1 + 13, 100 - 2 * q, y1 - 3);
      c.quadraticCurveTo(100 - 3 * q, y1 + 12, 100 - hw, y1);
      c.fill();
      c.fillStyle = G2;
      c.beginPath();
      c.moveTo(100, y0);
      c.lineTo(100 + hw, y1);
      c.quadraticCurveTo(100 + hw - q, y1 + 12, 100 + hw - 2 * q, y1 - 3);
      c.quadraticCurveTo(100 + q, y1 + 13, 100, y1);
      c.fill();
      const p = sw / 4;
      c.fillStyle = W1;
      c.beginPath();
      c.moveTo(100, y0);
      c.lineTo(100 + sw, sy);
      c.quadraticCurveTo(100 + sw - p, sy + 11, 100 + sw - 2 * p, sy - 1);
      c.quadraticCurveTo(100 + p, sy + 13, 100, sy + 1);
      c.quadraticCurveTo(100 - p, sy + 14, 100 - 2 * p - 2, sy);
      c.quadraticCurveTo(100 - 3 * p, sy + 10, 100 - sw, sy);
      c.fill();
      c.fillStyle = W2;
      c.beginPath();
      c.moveTo(100, y0);
      c.lineTo(100 + sw, sy);
      c.quadraticCurveTo(100 + sw - p, sy + 11, 100 + sw - 2 * p, sy - 1);
      c.quadraticCurveTo(100 + p, sy + 13, 100, sy + 1);
      c.fill();
    }
    c.restore();
  }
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
  // Krampus na saních: tmavá silueta s rohy, zlaté sanice, pytel; o = { sack, flip, jet, whip }
  function csKr(c, x, y, s, rot, o) {
    o = o || {};
    c.save();
    c.translate(x, y);
    c.scale(o.flip ? -s : s, s);
    c.rotate(rot || 0);
    if (o.jet) {
      const w = o.jet;
      c.fillStyle = "#3A2466";
      for (const [px, py, pr] of [
        [-186, 16, 16],
        [-226, 30, 12],
        [-262, 38, 9],
        [-292, 50, 6],
      ]) {
        c.beginPath();
        c.arc(px - w * 4, py + Math.sin(w * 2 + px) * 2, pr, 0, 7);
        c.fill();
      }
      cF(c, "#B14DFF", "M-152 0 Q-196 12 -152 26Z");
      cF(c, "#F3D6FF", "M-152 6 Q-178 12 -152 20Z");
    }
    cF(c, "#44568F", "M-150 -6 H-128 L-118 22 H-150Z");
    cS(c, "#F2B400", 9, "M-128 44 Q-60 66 60 58 Q126 54 146 10 Q152 -6 138 -12");
    cR(c, "#F2B400", -90, 30, 8, 26);
    cR(c, "#F2B400", 40, 30, 8, 26);
    cF(c, "#7A0F1A", "M-132 -26 H-20 Q20 -24 60 -44 Q96 -62 112 -36 Q122 -14 100 14 Q84 36 40 36 H-110 Q-134 34 -134 8Z");
    cF(c, "#FFD21F", "M-132 -26 H-20 Q20 -24 60 -44 Q96 -62 112 -36 L104 -30 Q92 -48 64 -34 Q22 -14 -20 -16 H-132Z");
    cF(c, "#4E0810", "M-134 8 Q-134 34 -110 36 H40 Q84 36 100 14 Q60 26 20 24 H-100 Q-124 24 -134 8Z");
    if (o.sack !== false) csSackArt(c);
    // Krampus
    cF(c, "#150A26", "M-30 -22 Q-34 -84 10 -92 Q52 -94 56 -44 L52 -22Z");
    cF(c, "#261440", "M-30 -22 Q-34 -60 -14 -80 Q-18 -50 -6 -22Z");
    cF(c, "#150A26", "M20 -70 L74 -46 L70 -34 L22 -48Z");
    cC(c, "#150A26", 76, -40, 9);
    cF(c, "#150A26", "M10 -128 Q-16 -122 -6 -92 Q4 -72 34 -74 L58 -80 Q64 -88 56 -96 L42 -104 Q36 -126 10 -128Z");
    cF(c, "#150A26", "M-4 -106 L-22 -122 L-6 -122Z");
    cF(c, "#261440", "M6 -124 Q-10 -168 -44 -160 Q-22 -152 -14 -120Z");
    cF(c, "#150A26", "M26 -124 Q30 -170 70 -168 Q44 -156 42 -118Z");
    cF(c, "#261440", "M26 -124 Q30 -170 70 -168 Q46 -162 36 -122Z");
    cC(c, "#F0303A", 34, -102, 5);
    cF(c, "#fff", "M40 -84 L58 -80 L44 -78Z");
    c.strokeStyle = "#150A26";
    c.lineWidth = 3;
    c.lineCap = "round";
    c.stroke(csP("M72 -40 Q110 -30 132 -10"));
    c.restore();
  }
  // Santa (figure) v souřadnicích návrhu; s = 1 odpovídá velikosti v návrhu cutscény
  function csSanta(c, x, y, s, rot, o) {
    c.save();
    c.translate(x, y);
    c.scale((o && o.flip ? -1 : 1) * s * 1.82, s * 1.82);
    c.rotate(rot || 0);
    figure(c, loadout(), o || { sw: 2 });
    c.restore();
  }
  // oblak z plných kruhů s rovnou spodní hranou
  function csCloud(c, col, x, y, w, h) {
    cR(c, col, x, y, w, h, h / 2);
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
  // nábřeží s lampami a řeka s odlesky
  function csRiver(c, x0, x1, y, h, seed) {
    cR(c, "#030A28", x0 + 80, y - 12, x1 - x0, 12);
    for (let x = x0 + 350; x < x1; x += 46) {
      cR(c, "#030A28", x, y - 28, 3, 18);
      cC(c, "#FFD21F", x + 1.5, y - 30, 4.5);
    }
    cR(c, "#16307F", x0, y, x1 - x0, h);
    const r = csRng(seed || 11);
    for (let i = 0; i < 52; i++) {
      const q = r();
      cR(c, q < 0.6 ? "#FFD21F" : q < 0.85 ? "#3D5FC8" : "#F0303A", x0 + 120 + r() * (x1 - x0 - 120), y + 6 + Math.floor(r() * ((h - 14) / 9)) * 9, 10 + r() * 26, 4, 2);
    }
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
  // sněžení přes obraz (jen běžný režim): pevné vločky posouvané časem
  function csSnow(c, T) {
    const r = csRng(99);
    for (let i = 0; i < 46; i++) {
      const sp = 26 + r() * 40,
        x = (r() * 1400 - T * (14 + r() * 22) + 2800) % 1400 - 60,
        y = 84 + ((r() * 552 + T * sp) % 552),
        q = r();
      cC(c, q < 0.55 ? "#A9BEF0" : "#fff", x, y, q < 0.55 ? 1.8 : q < 0.9 ? 2.6 : 4);
    }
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
