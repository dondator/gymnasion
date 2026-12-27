  // ---------- VZHLED POSTAV „ARKÁDA“ (pomocné tvary a barvy; souřadnice Santy a rakety jsou z návrhu grafika-les.html,
  // do herních jednotek se převádějí měřítkem ART.k se středem těla v [129,150] -> [0,2])
  const ART = { k: 0.34, rk: null, sa: null, sh: {} };
  if (typeof Path2D !== "undefined") {
    const P = (d) => new Path2D(d);
    ART.rk = {
      finL: P("M8 212 L30 146 L36 200Z"),
      finR: P("M84 160 L104 210 L80 200Z"),
      nose: P("M30 108 Q30 58 57 44 Q84 58 84 108Z"),
      nose2: P("M57 44 Q84 58 84 108L64 108Q65 66 57 44Z"),
    };
    ART.sa = {
      beard: P("M96 76 Q90 128 112 140 Q118 150 128 144 Q136 154 144 144 Q156 150 160 138 Q180 126 174 76 Q160 98 134 96 Q110 98 96 76Z"),
      beard2: P("M134 96 Q160 98 174 76 Q180 126 160 138 Q156 150 144 144 Q140 150 134 150Z"),
      hat: P("M100 60 Q104 16 144 18 Q174 24 172 60Z"),
      hat2: P("M144 18 Q174 24 172 60H150Q158 36 144 18Z"),
      tail: P("M144 18 Q100 0 74 34 L90 48 Q108 30 150 40Z"),
    };
  }
  // tmavší odstín plné barvy (#rrggbb); jiné zápisy vrací beze změny
  function shd(col, k) {
    k = k || 0.8;
    const key = col + k;
    let v = ART.sh[key];
    if (v) return v;
    const m = /^#([0-9a-f]{6})$/i.exec(col);
    if (!m) return col;
    const n = parseInt(m[1], 16);
    v = "#" + [n >> 16, (n >> 8) & 255, n & 255].map((q) => Math.round(q * k).toString(16).padStart(2, "0")).join("");
    return (ART.sh[key] = v);
  }
  const isDark = (col) => {
    const m = /^#([0-9a-f]{6})$/i.exec(col);
    if (!m) return false;
    const n = parseInt(m[1], 16);
    return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 62;
  };
  // hodně tmavé plochy o něco zesvětlí, aby postava bez obrysu nesplývala s noční oblohou
  function lift(col) {
    if (!isDark(col)) return col;
    const key = "L" + col;
    let v = ART.sh[key];
    if (v) return v;
    const n = parseInt(col.slice(1), 16),
      to = [58, 74, 128];
    v = "#" + [n >> 16, (n >> 8) & 255, n & 255].map((q, i) => Math.round(q + (to[i] - q) * 0.45).toString(16).padStart(2, "0")).join("");
    return (ART.sh[key] = v);
  }
  // naklánění postavy při letu: volba xm-santa-tilt
  let TILT = LS.get("xm-santa-tilt", 1) !== 0;
  function setTilt(v) {
    TILT = !!v;
    LS.set("xm-santa-tilt", TILT ? 1 : 0);
    if (typeof FIGC !== "undefined") FIGC.clear();
  }
  const isTilt = () => TILT;
  // končetina jako tlustá zaoblená čára
  function k17Limb(c, col, w, x1, y1, x2, y2, x3, y3) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    if (x3 != null) c.lineTo(x3, y3);
    c.stroke();
  }
  // ---------- K17 KOLO 2: „chibi“ postavy – velká výrazná hlava, kompaktní trup, krátké nohy. Všechny mají stejný obrys
  // (výška ~ −33…26, šířka trupu −14…13) a trup kolem středu zásahu [0,0], r ≈ 15. Póza u: 0 = padá, 1 = pohon zapnutý.
  const K17C2 = { santa: 1, zomb: 1, ninja: 1, peng: 1, robot: 1, astro: 1, elf: 1, snow: 1, mumie: 1, ghost: 1, skel: 1, alien: 1, pern: 1, deer: 1, shiba: 1, capy: 1 }; // K92: šest starších kusů má novou kresbu v K59.ch
  for (const q of K59.IT.char) if (K59.on("char", q[0])) K17C2[q[0]] = 1;
  function k17Chibi(c, L, o, id) {
    // stejná velikost obrysu jako Santa: kresba o 15 % větší kolem středu zásahu
    c.save();
    c.translate(0, 2);
    c.scale(1.15, 1.15);
    c.translate(0, -2);
    K17.q = [];
    k17ChibiIn(c, L, o, id);
    // K17 kolo 6: ruce se kreslí až po hlavě (zadní, pak přední); zadní je schovaná jen tam, kde ji zakrývá trup
    const q = K17.q;
    K17.q = null;
    for (const f of q) f();
    c.restore();
  }
  function k17ChibiIn(c, L, o, id) {
    const u = k17U(o),
      l = (a, b) => a + (b - a) * u,
      sw = o.sw || 0,
      walk = !o.flame && o.pu == null && sw > 3,
      f = Math.sin(flame * 26) * 1.6 * u,
      ms = K17.meas,
      R = (col, x, y, w, h, r) => k17R(c, col, x, y, w, h, r),
      C = (col, x, y, r) => k17C(c, col, x, y, r),
      P = (col, pts) => k17Poly(c, col, pts),
      Lb = (col, w, a, b, d) => k17Limb(c, col, w, a[0], a[1], b[0], b[1], d && d[0], d && d[1]),
      body = (col, x, y, w, h, r, k) => k17Body(c, col, shd(col, 0.84), x, y, w, h, r, k || 0.3),
      clipC = (x, y, r, col, x0) => {
        c.save();
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.clip();
        c.fillStyle = col;
        c.fillRect(x0, y - r, 40, r * 2);
        c.restore();
      },
      // nohy: s pohonem vlají dozadu, při pádu visí pod tělem, při chůzi (scéna) kráčí
      legs = (col, boot, w, col2) => {
        if (o.noLegs) return;
        const k = walk ? sw * 0.9 : 0,
          A = [l(-4 - k, -10) + f, l(25, 22)],
          B = [l(5 + k, -2) - f, l(25, 23.5)],
          kA = [l(-5, -6), l(19, 18)],
          kB = [l(5, 1), l(19, 19)];
        Lb(shd(col, 0.8), w, [-4, 12], kA, A);
        if (boot) R(shd(boot, 0.8), A[0] - 4, A[1] - 2, 10, 5.5, 2.7);
        Lb(col2 || col, w, [4, 12], kB, B);
        if (boot) R(boot, B[0] - 4, B[1] - 2, 10, 5.5, 2.7);
      },
      // K17 kolo 4: přední ruka – ze zadního ramene (u pohonu), pokrčená, předloktí přes trup; ruka trčí jen pár jednotek
      // před tělo a lehce se pohupuje s letem (bob). Rukáv tmavší než trup + stín pod paží + světlá manžeta + dlaň.
      // Při pádu se zvedne nahoru do strany. Zadní ruka: s pohonem naznačená za trupem, při pádu rozhozená za tělem.
      bob = Math.sin(flame * 7) * 2.2 * u,
      sleeve = (col, w, P3, sh) => {
        const d = shd(col, sh || 0.74);
        Lb(shd(col, 0.55), w + 1.6, [P3[0][0], P3[0][1] + 1.4], [P3[1][0], P3[1][1] + 1.4], [P3[2][0], P3[2][1] + 1.4]);
        Lb(d, w, P3[0], P3[1], P3[2]);
      },
      cuffHand = (P3, w, hand, cuff, hr) => {
        const a = Math.atan2(P3[2][1] - P3[1][1], P3[2][0] - P3[1][0]),
          cx = P3[2][0] - Math.cos(a) * 1.2,
          cy = P3[2][1] - Math.sin(a) * 1.2;
        if (cuff) Lb(cuff, w + 0.8, [cx - Math.cos(a) * 1.4, cy - Math.sin(a) * 1.4], [cx + Math.cos(a) * 0.4, cy + Math.sin(a) * 0.4]);
        if (hand) C(hand, P3[2][0] + Math.cos(a) * 1.2, P3[2][1] + Math.sin(a) * 1.2, hr || 3.2);
      },
      arm = (col, hand, w, hr, cuff, sh) => {
        w = w || 6;
        if (K17.av) {
          const G3 = k17ArmG(u, bob, 1, false),
            f = () => k17Arm5(c, G3, { col, hand, w, hr: hr || 3.2, cuff: cuff === undefined ? "#FFFFFF" : cuff });
          if (K17.q) K17.q.push(f);
          else f();
          return G3[2];
        }
        const P3 = [
          [l(3, -4), l(-4, -3)],
          [l(12, -3), l(-2, 8)],
          [l(13.5, 12 + bob), l(-10, 3 - bob * 0.3)],
        ];
        sleeve(col, w, P3, sh);
        cuffHand(P3, w, hand, cuff === undefined ? "#FFFFFF" : cuff, hr);
        return [P3[2][0] + 1.2, P3[2][1]];
      },
      backArm = (col, hand, w, cuff) => {
        w = w || 5.5;
        if (K17.av) {
          const f = () => {
            c.save();
            c.beginPath();
            c.rect(-48, -48, 100, 96);
            c.roundRect(-14, -8, 28, 22, 8);
            c.clip("evenodd");
            k17Arm5(c, k17ArmG(u, bob, 1, true), { col, hand, w: w + 0.5, hr: 3.1, cuff: cuff === undefined ? "#FFFFFF" : cuff, back: 1 });
            c.restore();
          };
          if (K17.q) K17.q.push(f);
          else f();
          return;
        }
        const P3 = [
          [-5, -3],
          [l(-11, -9), l(-8, 4)],
          [l(-15, -12), l(-15, 9)],
        ];
        Lb(shd(col, 0.62), w, P3[0], P3[1], P3[2]);
        cuffHand(P3, w, hand && shd(hand, 0.85), cuff === undefined ? "#D5E2FF" : cuff, 3);
      },
      eyeOn = (x, y, r, lid) => {
        C("#FFFFFF", x, y, r);
        C("#050D2E", x + r * 0.3, y + r * 0.1, r * 0.55);
        R(lid, x - r - 0.5, y - r - 0.5, r * 2 + 1, r * 0.95, 0);
      },
      eyeOff = (x, y, r) => {
        C("#FFFFFF", x, y, r * 1.12);
        C("#050D2E", x + r * 0.15, y, r * 0.42);
        C("#FFFFFF", x + r * 0.32, y - r * 0.2, r * 0.16);
      },
      eye = (x, y, r, lid) => (u > 0.5 ? eyeOn(x, y, r, lid) : eyeOff(x, y, r));
    if (K59.ch[id]) return void K59.ch[id](c, { o, u, l, f, bob, ms, set: k92Set(L), R, C, P, Lb, body, clipC, legs, arm, backArm, eye, eyeOff });
    if (id === "zomb" || id === "mumie" || id === "ghost") {
      // K17: Zombík (Z1, klasický), Mumie (Z3) a Přízrak (Z2, není zombie – světlé hadry, svítící oči).
      // Obecné žánrové rysy, žádná konkrétní známá postava. K17.zv = Z1–Z4 jen pro obrázky návrhů.
      const zv = /^Z/.test(K17.zv || "") ? K17.zv : id === "mumie" ? "Z3" : id === "ghost" ? "Z2" : "Z1",
        mean = u > 0.5,
        jaw = l(4, 1.6);
      const SKN = { Z1: ["#9DBF7E", "#7FA262", "#5E7D47"], Z2: ["#E4E8FF", "#C3CAEE", "#9AA3D6"], Z3: ["#9CC08A", "#7EA46E", "#5C7E50"], Z4: ["#A3C489", "#84A86C", "#62834E"] }[zv],
        [SK, SK2, SK3] = SKN,
        CL = { Z1: "#C9B98A", Z2: "#B4A8E6", Z3: "#E8DFC4", Z4: "#C8343A" }[zv],
        PN = { Z1: "#5F6C9E", Z2: "#8C82C4", Z3: "#D8CDAE", Z4: "#4A5A86" }[zv],
        hand = zv === "Z3" ? "#E8DFC4" : SK;
      // napřažené ruce (krátké) – zadní za tělem
      const arms = (back) => {
        const dx = back ? 4 : 0,
          dy = back ? -2 : 0,
          S0 = [-2 + dx, -3 + dy],
          E0 = [l(5, 5) + dx, l(-2, 1) + dy],
          H0 = [l(11, 11 + bob * 0.5) + dx, l(-9, -2) + dy],
          sc = back ? shd(CL, 0.72) : CL,
          hc = back ? shd(hand, 0.8) : hand;
        if (!back) Lb(shd(CL, 0.6), 7.2, [S0[0], S0[1] + 1.3], [E0[0], E0[1] + 1.3]);
        Lb(sc, 6.2, S0, E0);
        if (zv === "Z3") {
          Lb(hc, 5, E0, H0);
          for (let i = 0; i < 2; i++) Lb(shd(hc, 0.85), 0.8, [E0[0] + (H0[0] - E0[0]) * (0.3 + i * 0.35), E0[1] + (H0[1] - E0[1]) * (0.3 + i * 0.35) - 1.8], [E0[0] + (H0[0] - E0[0]) * (0.3 + i * 0.35) + 0.8, E0[1] + (H0[1] - E0[1]) * (0.3 + i * 0.35) + 1.8]);
        } else {
          // potrhaný rukáv končí u lokte, dál holá šedozelená paže
          P(sc, [E0[0] - 3, E0[1] - 3.5, E0[0] + 3, E0[1] - 3.5, E0[0] + 2, E0[1] + 3, E0[0], E0[1] + 1.4, E0[0] - 2.5, E0[1] + 3]);
          Lb(hc, 4.6, E0, H0);
        }
        C(hc, H0[0], H0[1], 3);
        const a = Math.atan2(H0[1] - E0[1], H0[0] - E0[0]);
        for (let i = -1; i <= 1; i++) Lb(shd(hc, 0.82), 1.3, [H0[0] + Math.cos(a) * 2, H0[1] + Math.sin(a) * 2 + i * 1.6], [H0[0] + Math.cos(a) * 4.5, H0[1] + Math.sin(a) * 4.5 + i * 2]);
      };
      // kolo 6: ruce až po hlavě – zadní (schovaná za trupem), pak přední
      K17.q.push(() => {
        c.save();
        c.beginPath();
        c.rect(-48, -48, 100, 96);
        c.roundRect(-14, -8, 28, 22, 8);
        c.clip("evenodd");
        arms(true);
        c.restore();
      });
      // nohy
      if (!o.noLegs) {
        const k = walk ? sw * 0.9 : 0,
          A = [l(-4 - k, -10) + f, l(25, 22)],
          B = [l(5 + k, -2) - f, l(25, 23.5)],
          kB = [l(5, 1), l(19, 19)];
        Lb(shd(PN, 0.8), 7, [-5, 12], [l(-5, -6), l(19, 18)], A);
        R(zv === "Z3" ? "#BFB394" : zv === "Z2" ? "#6E64A8" : "#3E3A4E", A[0] - 4, A[1] - 2, 10, 5.5, 2.7);
        Lb(PN, 7, [5, 12], kB, B);
        if (zv === "Z1") Lb(SK2, 5, [kB[0] + (B[0] - kB[0]) * 0.55, kB[1] + (B[1] - kB[1]) * 0.55], B);
        R(zv === "Z3" ? "#D8CDAE" : zv === "Z2" ? "#7C72B8" : "#4A4458", B[0] - 4, B[1] - 2, 10, 5.5, 2.7);
      }
      // trup (shrbený)
      c.save();
      c.translate(0, 6);
      c.rotate(0.12);
      c.translate(0, -6);
      if (zv === "Z2") {
        // hadry: dlouhý cár pláště, roztřepený
        body(CL, -14, -8, 28, 22, 8);
        P(CL, [-14, 10, -12, 20, -9, 13, -6, 21, -2, 13, 2, 20, 6, 13, 10, 19, 14, 11, 14, 8, -14, 8]);
        P(shd(CL, 0.8), [2, -7, 6, -7, 4, 14, 1, 14]);
        Lb("#6E64A8", 1.6, [-14, 5], [14, 3]);
      } else if (zv === "Z3") {
        body(CL, -14, -8, 28, 22, 8);
        // obvazy jen uvnitř obrysu těla
        c.save();
        c.beginPath();
        c.roundRect(-14, -8, 28, 22, 8);
        c.clip();
        for (let i = 0; i < 6; i++) Lb(shd(CL, 0.84), 1, [-14, -6 + i * 3.6], [14, -4.2 + i * 3.6 - (i % 2) * 1.6]);
        c.restore();
        P(SK2, [-6, 2, 1, 1, 0, 5, -5, 6]);
        C(SK3, -3, 3.6, 0.9);
      } else if (zv === "Z4") {
        body(CL, -14, -8, 28, 22, 8);
        P(CL, [-14, 10, -11, 16, -8, 11, -4, 17, 0, 11, 4, 16, 8, 11, 11, 15, 14, 10, 14, 8, -14, 8]);
        // vánoční vzor: bílý pruh s cikcakem a stromečky, utržené vlákno, díra s kůží
        R("#FFFFFF", -14, -1, 28, 5, 0);
        c.strokeStyle = CL;
        c.lineWidth = 1.2;
        c.beginPath();
        for (let i = 0; i <= 14; i++) c.lineTo(-14 + i * 2, i % 2 ? 0 : 3);
        c.stroke();
        for (const xx of [-10, -2, 6]) P("#1FBF74", [xx, -3, xx + 2.5, -7, xx + 5, -3]);
        P(SK2, [4, 6, 10, 5, 11, 10, 5, 11]);
        Lb("#FFFFFF", 0.8, [7, 11], [8.5, 15]);
      } else {
        // Z1: potrhaná košile s knoflíky, provaz místo pásku, díra s vyčnívajícím žebrem
        body(CL, -14, -8, 28, 22, 8);
        P(CL, [-14, 10, -11, 17, -8, 12, -5, 18, -1, 12, 3, 17, 7, 12, 10, 16, 13, 11, 14, 9, -14, 9]);
        for (const yy of [-4, 1]) C("#6B5A3A", 9, yy, 0.9);
        Lb("#8C7A4A", 2, [-14, 8], [14, 7]);
        P(SK2, [-8, -4, -1, -5, -1, 3, -7, 3]);
        R("#F4F1E4", -7, -2.5, 5.5, 1.4, 0.7);
        R("#F4F1E4", -7, 0.2, 5, 1.4, 0.7);
      }
      c.restore();
      // hlava
      c.save();
      c.translate(2, -7);
      c.rotate(0.16);
      c.translate(-2, 7);
      if (zv === "Z1") {
        // hranatější lebka, malé zapadlé oči, mohutná vystrčená čelist se zuby
        R("#3B1A24", 3, -13, 13, 3 + jaw, 1.5);
        R(SK2, 1, -11.5 + jaw, 16, 6, [1, 1, 3.5, 3.5]);
        for (const xx of [6, 9.5, 13]) R("#F4F1E4", xx, -12.6 + jaw, 2, 2, 0.4);
        R(SK, -10, -32, 25, 22, 10);
        c.save();
        c.beginPath();
        c.roundRect(-10, -32, 25, 22, 10);
        c.clip();
        c.fillStyle = SK2;
        c.fillRect(9, -32, 8, 24);
        c.restore();
        C(SK2, -10, -20, 3);
        R(SK3, 2.5, -25, 13, 6.5, 3);
        C("#F7F4D8", 6, -21.8, l(2.6, 1.9));
        C("#F7F4D8", 12.5, -21.8, l(2.2, 1.6));
        C("#E83A2A", 6.3, -21.6, 0.8);
        C("#E83A2A", 12.7, -21.6, 0.7);
        if (mean) P(SK, [2, -26, 16, -24, 16, -22.5, 2, -23.5]);
        else P(SK, [2, -27.5, 16, -27.5, 16, -26, 2, -25.5]);
        Lb("#4A5A3A", 1, [-7, -30], [1, -27]);
        for (const xx of [-5.5, -3, -0.5]) Lb("#4A5A3A", 0.8, [xx - 0.4, -30.4 + (xx + 7) * 0.37], [xx + 0.4, -27.6 + (xx + 7) * 0.37]);
        if (!ms) for (const [a, b, cc, d] of [[-8, -28, -12, -31], [-5, -31, -8, -35], [1, -32, 0, -36], [7, -31, 10, -34]]) Lb("#3E4A2E", 1.3, [a, b], [cc, d]);
      } else if (zv === "Z2") {
        // kápě z hadrů: tvář ve stínu, svítící oči; při pádu kápě sklouzne a oči se rozšíří
        c.fillStyle = shd(CL, 0.85);
        c.beginPath();
        c.moveTo(-14, -6);
        c.quadraticCurveTo(-18, -26, -10, -32);
        c.quadraticCurveTo(0, -37, 10, -32);
        c.quadraticCurveTo(18, -28, 17, -10);
        c.lineTo(10, -7);
        c.closePath();
        c.fill();
        c.fillStyle = CL;
        c.beginPath();
        c.moveTo(-12, -8);
        c.quadraticCurveTo(-15, -26, -7, -31);
        c.quadraticCurveTo(2, -35.5, 9, -30);
        c.lineTo(4, -20);
        c.lineTo(-2, -8);
        c.closePath();
        c.fill();
        c.fillStyle = "#2A2350";
        c.beginPath();
        c.ellipse(9, -20, 7.5, 10, 0.15, 0, 7);
        c.fill();
        const gl = "#D4FF5A";
        if (mean) {
          P(gl, [4, -22, 9, -21, 9, -19.5, 4, -20.5]);
          P(gl, [10.5, -21, 14.5, -22, 14.5, -20.5, 10.5, -19.5]);
        } else {
          C(gl, 6.5, -21, 2.3);
          C(gl, 12.5, -21, 2);
          C("#1A1330", 6.8, -21, 0.8);
          C("#1A1330", 12.7, -21, 0.7);
        }
        // roztřepený okraj kápě
        P(shd(CL, 0.85), [10, -7, 14, -3, 15, -8, 17, -4, 17, -10]);
      } else if (zv === "Z3") {
        // mumie: hlava v obvazech, škvírou kouká jedno svítící oko a kus zelené kůže
        C(CL, 2, -20, 12.5);
        clipC(2, -20, 12.5, shd(CL, 0.86), 8);
        c.save();
        c.beginPath();
        c.arc(2, -20, 12.5, 0, 7);
        c.clip();
        for (let i = 0; i < 6; i++) Lb(shd(CL, 0.8), 1, [-11, -31 + i * 4.4], [15, -29 + i * 4.4 - (i % 2) * 2]);
        P(SK2, [4, -24, 15, -23, 15, -17, 4, -18.5]);
        c.restore();
        C("#F7F4D8", 9, -21, l(2.6, 1.7));
        C(mean ? "#E83A2A" : "#050D2E", 9.3, -20.8, l(1.1, 0.9));
        C(SK3, 13.5, -20.5, 0.9);
        R("#3B1A24", 6, -14.5, 8, 2 + jaw * 0.6, 1);
        // utržený konec obvazu (tenký, nepočítá se do obrysu)
        if (!ms) P(CL, [-9, -26, -18, -30 + Math.sin(flame * 26) * 2, -17, -27 + Math.sin(flame * 26) * 2, -9, -23]);
      } else {
        // Z4: vánoční zombík – čepice s bambulí, zašitá pusa, jedno oko povislé, okousané ucho
        C(SK, 2, -20, 12.5);
        clipC(2, -20, 12.5, SK2, 8);
        P(SK2, [-11, -19, -8, -23, -6, -19, -8, -15]);
        C("#C9B8F0", 6.5, -19.5, 4.4);
        C("#F7F4D8", 6.5, -20.5, l(3.6, 3));
        C("#1A1420", 7, -20.3, l(1.1, 1.5));
        c.beginPath();
        c.arc(12.5, -20, 2.4, 0, Math.PI);
        c.fillStyle = "#F7F4D8";
        c.fill();
        C("#1A1420", 12.8, -19.2, 0.9);
        Lb(SK3, 1.4, [10, l(-21, -22.5)], [15, l(-20.4, -22)]);
        Lb(SK3, 1.3, [3, l(-25, -26.5)], [9.5, l(-24.2, -26)]);
        if (mean) {
          Lb("#3B1220", 1.2, [5, -12.5], [13.5, -13.5]);
          for (const xx of [6.5, 9, 11.5]) Lb("#3B1220", 0.9, [xx, -14.6], [xx, -11.4]);
        } else {
          R("#3B1A24", 5.5, -14, 8, 2 + jaw, 1.5);
          R("#F4F1E4", 7.5, -14, 1.8, 1.8, 0.4);
          for (const xx of [6.5, 9, 11.5]) Lb("#3B1220", 0.9, [xx, -14.6], [xx, -13]);
        }
        // čepice
        c.fillStyle = "#1FBF74";
        c.beginPath();
        c.moveTo(-10, -25);
        c.quadraticCurveTo(-8, -36, 3, -36);
        c.quadraticCurveTo(13, -36, 15, -26);
        c.closePath();
        c.fill();
        R("#FFFFFF", -11, -27, 27, 4, 2);
        if (!ms) C("#FFFFFF", -6, -37, 3);
        Lb("#0E7F4C", 1, [-6, -33], [-2, -27]);
        Lb("#0E7F4C", 1, [3, -35], [4, -27]);
      }
      c.restore();
      K17.q.push(() => arms(false));
      return;
    }
    if (id === "ninja") {
      // Nindža: meč přes rameno, vlající čelenka, šerpa, přimhouřené oči v masce
      const M = "#93A3D8",
        M2 = shd(M, 0.84),
        RD = "#F0303A",
        w = Math.sin(flame * 30);
      if (!ms) {
        P(RD, [-10, -24, -20 - 3 * u, -27 + w * 2, -19 - 3 * u, -23 + w * 2, -10, -21]);
        P(shd(RD, 0.8), [-10, -22, -18 - 2 * u, -18 + w * 2.5, -15.5 - 2 * u, -16.5 + w * 2.5, -10, -20]);
      }
      backArm(M, "#F5C9A6", 6, "#F0303A");
      legs(M, "#5A67A0", 6.5);
      body(M, -14, -7, 28, 21, 9);
      R("#C9D4EE", -14, 6, 28, 2, 0);
      R(RD, -14, 2, 28, 5, 0);
      P(RD, [-12, 4, -17, 10, -14, 11, -10, 6]);
      // nunčaky zastrčené za šerpou (dvě krátké tyčky spojené řetízkem)
      Lb("#7A4A2A", 3, [-6, 0], [-3, 12]);
      Lb("#9C6B43", 3, [1, 1], [3, 12]);
      R("#FFD21F", -6.5, 0, 3.5, 1.6, 0.6);
      R("#FFD21F", 0, 0.5, 3.5, 1.6, 0.6);
      c.strokeStyle = "#C9D4EE";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-5.5, -0.5);
      c.quadraticCurveTo(-2, -4, 1.5, 0);
      c.stroke();
      R(RD, -14, 2, 28, 5, 0);
      const fh = arm(M, "#F5C9A6", 6.5, 3.2, "#F0303A");
      C(M, 2, -18.5, 13.4);
      clipC(2, -18.5, 13.4, M2, 9);
      R("#F5C9A6", 3, -22, 13, 8, 4);
      R(RD, -10, -28, 26, 4.5, 2);
      if (u > 0.5) {
        P("#050D2E", [5, -19.6, 10, -18.6, 10, -17, 5, -17.6]);
        P("#050D2E", [11.6, -18.6, 15.5, -19.4, 15.5, -17.4, 11.6, -17]);
        P(M, [4, -22.5, 11, -22.5, 11, -19.6, 4, -21.5]);
        P(M, [11, -22.5, 16.5, -22.5, 16.5, -20.8, 11, -19.2]);
      } else {
        eyeOff(7.5, -18, 2.1);
        eyeOff(13, -18, 2);
      }
      void fh;
    } else if (id === "peng") {
      // Tučňák: vyšší vejčitý tvar, velká tvář a oči, čepice, šála s cípem, krátké ploutve u těla
      const B = "#6F82C2",
        B2 = shd(B, 0.84),
        OR = "#FF8A1F",
        w = Math.sin(flame * 28);
      c.save();
      c.translate(-6, -4);
      c.rotate(l(0.9, -0.3));
      c.fillStyle = shd(B, 0.55);
      c.beginPath();
      c.ellipse(-5, 0, 7, 3.4, 0, 0, 7);
      c.fill();
      c.restore();
      if (!o.noLegs) {
        const k = walk ? sw * 0.8 : 0;
        R(shd(OR, 0.85), l(-6 - k, -13) + f, l(20, 21), 10, 5, 2.5);
        R(OR, l(3 + k, -5) - f, l(20, 23), 10, 5, 2.5);
      }
      c.fillStyle = B;
      c.beginPath();
      c.ellipse(0, -6, 16, 25, 0, 0, 7);
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = B2;
      c.fillRect(-16, -31, 6, 52);
      c.restore();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.ellipse(6, 3, 9, 14, 0, 0, 7);
      c.fill();
      c.beginPath();
      c.ellipse(6.5, -15, 9.5, 9, 0, 0, 7);
      c.fill();
      R("#F0303A", -13, -8, 27, 5, 2.5);
      R("#FFFFFF", -2, -8, 3, 5, 0);
      R("#FFFFFF", 6, -8, 3, 5, 0);
      if (!ms) P("#F0303A", [-11, -7, l(-13, -22), l(5, -6 + w * 2), l(-10, -20), l(9, -3 + w * 2), -8, -4]);
      // přední ploutev (kolo 5: přes šálu): krátká, u těla (se zapnutým pohonem lehce dopředu, při pádu odtažená nahoru)
      c.save();
      c.translate(-1 + l(0, bob * 0.6), -2);
      c.rotate(l(-1.0, 0.7));
      c.fillStyle = shd(B, 0.62);
      c.beginPath();
      c.ellipse(5.5, 1, 6.5, 3.2, 0, 0, 7);
      c.fill();
      c.fillStyle = shd(B, 0.8);
      c.beginPath();
      c.ellipse(5.5, 0, 6.5, 3, 0, 0, 7);
      c.fill();
      c.restore();
      eye(5.5, -16.5, 3, "#FFFFFF");
      eye(12, -16.5, 2.7, "#FFFFFF");
      P(OR, [13.5, -12.5, 21, -11, 13.5, l(-8, -9.5)]);
      if (u < 0.5) P(shd(OR, 0.8), [14, -9, 19, -8, 14, -7]);
      // čepice: kužel, který při letu (zapnuto) jen ohne špičku dozadu – nikdy nezmizí
      P("#F0303A", [-10, -27, l(-6, -7), l(-35, -34), l(-6, -15), l(-38, -38 + w), l(2, -1), l(-36, -35), 13, -28]);
      P(shd("#F0303A", 0.82), [6, -28, l(2, -1), l(-36, -35), 13, -28]);
      if (!ms) C("#FFFFFF", l(-6, -15), l(-40, -38.5 + w), 3);
      R("#FFFFFF", -11, -30, 25, 5, 2.5);
    } else if (id === "robot") {
      // Robot: hranatý trup s panelem, hlava s hledím (oči podle pózy), anténa, kloubová ruka s klepetem
      const M = "#C3CCE6",
        DK = "#7D89B3";
      backArm(DK, "#E4EAF7", 4.5, "#22D3EE");
      legs(DK, "#3D4A75", 5.5);
      body(M, -15, -8, 31, 22, 5);
      R(DK, -15, 9, 31, 3, 0);
      R("#5A67A0", -8, -3, 14, 9, 2);
      C("#1FBF74", -4, 1.5, 1.7);
      C(u > 0.5 ? "#F0303A" : "#FFD21F", 1, 1.5, 1.7);
      for (const xx of [-9, -5]) R(DK, xx, 10, 2, 3, 0);
      const H = arm(DK, null, 4.5, 0, "#22D3EE", 0.8);
      // klepeto (kreslí se až s rukou)
      const claw = () => {
        C("#E4EAF7", H[0], H[1], 3);
        P("#E4EAF7", [H[0] + 0.5, H[1] - 3, H[0] + 3.5, H[1] - 2.5, H[0] + 1.5, H[1] - 0.5]);
        P("#E4EAF7", [H[0] + 0.5, H[1] + 3, H[0] + 3.5, H[1] + 2.5, H[0] + 1.5, H[1] + 0.5]);
      };
      if (K17.q) K17.q.push(claw);
      else claw();
      R(DK, -2, -11, 8, 4, 1);
      // anténka: s pohonem svítí zeleně a stojí, při pádu bliká červeně a je ohnutá
      Lb(DK, 2, [2, -30], [l(5, 2), l(-31.5, -32)]);
      C(u > 0.5 ? "#1FBF74" : Math.sin(flame * 40) > 0 ? "#F0303A" : "#FFD21F", l(5.5, 2), l(-32, -32.5), 2.2);
      body(M, -11, -31, 27, 21, 5, 0.28);
      R("#050D2E", -2, -27, 17, 10, 4);
      if (u > 0.5) {
        // soustředěný: šikmé proužky
        P("#22D3EE", [1, -23, 6, -24.5, 6, -22, 1, -21.5]);
        P("#22D3EE", [8, -24.5, 13, -23, 13, -21.5, 8, -22]);
      } else {
        // poplach: kroužky a „vlnka“ pusy na displeji
        c.strokeStyle = "#FFD21F";
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(3.5, -23, 2.3, 0, 7);
        c.moveTo(12.8, -23);
        c.arc(10.5, -23, 2.3, 0, 7);
        c.stroke();
      }
      R(DK, 3, -14, 9, 2, 1);
      C(DK, -11, -21, 3);
    } else if (id === "astro") {
      // Astronaut: robustnější skafandr (ne koule), velká přilba s hledím a obličejem uvnitř, panel na hrudi
      const M = "#F1F5F9",
        G = "#CBD5E1";
      backArm(M, "#94A3B8", 7, "#FF8A1F");
      legs("#E2E8F0", "#8E9AC2", 7.5);
      body(M, -16, -7, 32, 22, 9);
      R("#FF8A1F", -16, 9, 32, 3, 0);
      R("#E2E8F0", -6, -3, 13, 8, 2);
      C("#3D8BFF", -2, 1, 1.5);
      C("#F0303A", 3, 1, 1.5);
      const H = arm(M, "#94A3B8", 7.5, 3.8, "#FF8A1F", 0.8);
      void H;
      C(M, 2, -18, 14);
      clipC(2, -18, 14, G, 10);
      R("#FF8A1F", -13, -21, 4, 7, 1);
      // zrcadlové hledí bez obličeje; odlesk se s pózou lehce posune
      R("#1E4B8F", 0, -26, 16, 14, 7);
      R("#2B6FD6", 0, -26, 16, 6, [7, 7, 0, 0]);
      P("#FFD21F", [0.5, -16, 15.5, -16, 15.5, -14, 0.5, -14]);
      R("#9FD4FF", l(3, 6), -24.5, 5, 2.2, 1.1);
      C("#FFFFFF", l(12, 13.5), l(-20, -22), 1.3);
    } else if (id === "elf") {
      // Elf: drobný proporcemi (útlé končetiny, užší trup), velká čepice s rolničkou, špičaté ucho, pruhované punčochy
      const M = "#16A34A",
        RD = "#DC2626",
        SK = "#F5C9A6",
        w = Math.sin(flame * 24);
      backArm(M, SK, 4.5, "#DC2626");
      if (!o.noLegs) {
        const k = walk ? sw * 0.9 : 0,
          A = [l(-3 - k, -10) + f, l(25, 22)],
          B = [l(4 + k, -2) - f, l(25, 23.5)];
        Lb("#E5E7EB", 4.5, [-3, 12], [l(-4, -6), l(19, 18)], A);
        Lb("#FFFFFF", 4.5, [4, 12], [l(4, 1), l(19, 19)], B);
        for (const [q, z] of [[A, 0.8], [B, 1]]) {
          P(shd("#7C2D12", z), [q[0] - 3, q[1] - 1.5, q[0] + 5, q[1] - 2, q[0] + 9, q[1] - 6, q[0] + 6, q[1] + 2.5, q[0] - 3, q[1] + 2.5]);
          // rolnička na zahnuté špičce boty
          C(shd("#FFD21F", z), q[0] + 9.3, q[1] - 6.6, 1.9);
          C(shd("#C28400", z), q[0] + 9.3, q[1] - 6, 0.6);
        }
      }
      body(M, -12, -6, 24, 20, 8);
      P(M, [-12, 10, -9, 17, -6, 12, -2, 17, 2, 12, 6, 17, 10, 12, 12, 10]);
      R("#2A1810", -12, 4, 24, 3.5, 0);
      R("#FFD21F", -1, 3.5, 5, 4.5, 1);
      P(RD, [-12, -6, -9, -1, -5, -6, -1, -1, 3, -6, 7, -1, 11, -6]);
      arm(M, SK, 4.5, 2.8, "#DC2626");
      P(SK, [-6, -22, -15, -31, -6, -14]);
      P("#EBA98C", [-7, -20.5, -12, -26, -7, -16]);
      C(SK, 2, -17, 12);
      clipC(2, -17, 12, "#EBA98C", 10);
      P("#B45309", [-9, -22, 14, -22, 13, -18.5, -8, -17.5]);
      eye(7.5, -16.5, 2.1, SK);
      eye(12.5, -16.5, 1.9, SK);
      C("#F9A8B4", 8, -11.5, 1.6);
      if (u < 0.5) C("#7C2D12", 11.5, -10.5, 1.3);
      else Lb("#7C2D12", 1.2, [9.5, -10.5], [13, -11]);
      // velká čepice (zahnutá dozadu, při letu vlaje)
      P(M, [-11, -24, 15, -24, 6, -33, l(-10, -12.5), l(-35.5, -34 + w), l(-14, -17), l(-32, -30 + w)]);
      P(shd(M, 0.84), [6, -33, l(-10, -12.5), l(-36, -34 + w), l(-6, -9), l(-33, -27 + w)]);
      R(RD, -12, -27, 28, 5, 2.5);
      if (!ms) C("#FFD21F", l(-10.5, -14.5), l(-37, -34.5 + w), 2.8);
    } else if (id === "snow") {
      // Sněhulák: tři koule, natočený doprava (obličej, knoflíky, ruka), větvičky; při pádu větvičky nahoru, pusa „o“
      const ball = (x, y, r) => {
        C("#FFFFFF", x, y, r);
        c.save();
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.clip();
        c.fillStyle = "#D5E2FF";
        c.fillRect(x + r * 0.4, y - r, r, r * 2);
        c.restore();
      };
      const TW = "#7C4A26";
      Lb(shd(TW, 0.85), 2.2, [-6, -4], [l(-13, -12), l(-12, 0)]);
      ball(0, 13.2, 15.2);
      ball(1, -2, 11.5);
      for (const yy of [-3, 3, 10]) C("#2A3550", 8, yy, 1.5);
      const H = [l(14, 13), l(-12, 2)];
      Lb(TW, 2.4, [4, -2], [l(9, 9), l(-6, 3)], H);
      Lb(TW, 1.6, [H[0] - 2, H[1]], [H[0] + 1, H[1] - 3]);
      ball(3, -19, 10);
      R("#F0303A", -8, -11, 21, 4.5, 2);
      if (!ms) P("#F0303A", [-7, -10, l(-12, -18), l(0, -6 + Math.sin(flame * 26) * 2), l(-9, -16), l(2, -3 + Math.sin(flame * 26) * 2), -4, -8]);
      eye(6, -21, 1.8, "#FFFFFF");
      eye(11, -21, 1.7, "#FFFFFF");
      P("#FF8A1F", [11, -18.5, 20, -17, 11, -15.5]);
      if (u < 0.5) C("#2A3550", 8.5, -13.5, 1.6);
      else for (const xx of [5, 7.5, 10]) C("#2A3550", xx, -14 + (xx === 7.5 ? 0.6 : 0), 0.9);
      R("#2A3550", -7, -29, 19, 3.4, 1);
      R("#2A3550", -3, -34.5, 12, 6.5, 2);
      R("#F0303A", -3, -31, 12, 2.2, 0);
    }
  }
  // ---------- K17 KOLO 5: varianty rukou (K17.av = 1–4). Jedna geometrie pro obě ruce: zadní ruka kopíruje přední
  // (stejný tvar a úhel, posunutá doprava a zčásti za trupem), zvedají se spolu. Herní jednotky, k = měřítko postavy.
  K17.av = 1; // schváleno: V1 (stejná barva, jemný stín pod paží, manžeta)
  const k17Tint = (col, t) => {
    const m = /^#([0-9a-f]{6})$/i.exec(col);
    if (!m) return col;
    const n = parseInt(m[1], 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((q) => Math.round(q + (255 - q) * t).toString(16).padStart(2, "0")).join("");
  };
  function k17ArmG(u, bob, k, back) {
    const l = (a, b) => a + (b - a) * u,
      dx = back ? 5 : 0,
      dy = back ? -1.5 : 0;
    return [
      [(-5 + dx) * k, (-3 + dy) * k],
      [(l(2, -1) + dx) * k, (l(3, 7) + dy) * k],
      [(l(10, 8 + bob) + dx) * k, (l(-7, 2 - bob * 0.3) + dy) * k],
    ];
  }
  // část: "all" = rukáv + manžeta + ruka, "hand" = jen manžeta a ruka (Santa: ruka přes vousy při pádu)
  function k17Arm5(c, P3, o) {
    const v = K17.av,
      back = o.back,
      w = o.w * (v === 3 ? 1.3 : 1),
      base = back ? shd(o.col, 0.78) : o.col,
      sl = v === 2 ? shd(base, 0.86) : base,
      L3 = (col, ww, dy) => k17Limb(c, col, ww, P3[0][0], P3[0][1] + (dy || 0), P3[1][0], P3[1][1] + (dy || 0), P3[2][0], P3[2][1] + (dy || 0));
    if (o.part !== "hand") {
      if (!back) L3(shd(o.col, 0.66), w + 1.2, 1.3);
      L3(sl, w);
      if (v === 4) {
        // světlejší horní hrana (světlo zleva shora), drží tvar paže bez obrysu
        k17Limb(c, k17Tint(sl, 0.22), w * 0.38, P3[0][0] - w * 0.12, P3[0][1] - w * 0.26, P3[1][0] - w * 0.12, P3[1][1] - w * 0.26, P3[2][0] - w * 0.2, P3[2][1] - w * 0.26);
      }
    }
    const a = Math.atan2(P3[2][1] - P3[1][1], P3[2][0] - P3[1][0]),
      ca = Math.cos(a),
      sa = Math.sin(a),
      hx = P3[2][0] + ca * 1.4,
      hy = P3[2][1] + sa * 1.4,
      hr = o.hr * (v === 3 ? 1.45 : 1),
      glove = v === 3 ? o.glove || shd(o.col, 0.55) : o.hand;
    if (o.cuff) k17Limb(c, back ? shd(o.cuff, 0.85) : o.cuff, w + (v === 3 ? 1.6 : 0.8), P3[2][0] - ca * 1.6, P3[2][1] - sa * 1.6, P3[2][0] + ca * 0.3, P3[2][1] + sa * 0.3);
    if (glove) {
      const gc = back ? shd(glove, 0.85) : glove;
      k17C(c, gc, hx, hy, hr);
      if (o.mitten || v === 3) k17C(c, gc, hx + ca * hr * 0.2 + sa * hr * 0.75, hy + sa * hr * 0.2 - ca * hr * 0.75, hr * 0.5);
      if (v === 4 && !back) k17C(c, k17Tint(gc, 0.25), hx - ca * hr * 0.25 - sa * hr * 0.3, hy - sa * hr * 0.25 + ca * hr * 0.3 - hr * 0.3, hr * 0.32);
    }
  }
  // ---------- K17 AVATARY: hlava postavy ZEPŘEDU (souměrná, vycentrovaná), jednotky: střed [0,0], obrys asi ±22.
  // k17Head(c, id, cv) kreslí hlavu; k17Ava(cv, id, v, sz) vyrobí dlaždici avataru (styl S1: zaoblená dlaždice v barvě
  // postavy s tmavším spodním pruhem). Starší kusy bez vlastní hlavy: výřez horní části letící postavy.
  const K17AB = { santa: "#1FBF74", santaB: "#FF8A1F", santaG: "#F0303A", santaZ: "#B05CFF", peng: "#6FCBF5", robot: "#1FBF74", astro: "#3D8BFF", ninja: "#B05CFF", elf: "#F0303A", snow: "#3D8BFF", mumie: "#FF8A1F", ghost: "#2B5BE0", zomb: "#F0303A", skel: "#B05CFF", alien: "#2B5BE0", pern: "#1FBF74", deer: "#3D8BFF", shiba: "#1FB5A8", capy: "#6FCBF5" };
  function k17Head(c, id, cv) {
    const C = (col, x, y, r) => k17C(c, col, x, y, r),
      R = (col, x, y, w, h, r) => k17R(c, col, x, y, w, h, r),
      P = (col, pts) => k17Poly(c, col, pts),
      E = (col, x, y, rx, ry) => {
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, 7);
        c.fill();
      },
      eyes = (y, r, gap, col) => {
        for (const s of [-1, 1]) {
          C(col || "#050D2E", s * gap, y, r);
          C("#FFFFFF", s * gap + r * 0.35, y - r * 0.35, r * 0.35);
        }
      },
      half = (x, y, r, col) => {
        c.save();
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.clip();
        c.fillStyle = col;
        c.fillRect(x + r * 0.35, y - r, r, r * 2);
        c.restore();
      };
    // čepice jako jeden souvislý tvar: lem (x0..x1, y), kopule do výšky top, cíp se ohne doprava dolů ke špičce tip
    const hat = (col, x0, x1, y, top, tip, ball, bcol) => {
      const pth = () => {
        c.beginPath();
        c.moveTo(x0, y);
        c.bezierCurveTo(x0, top, (x0 + x1) / 2 + 2, top - 2, tip[0] - 4, tip[1] - 8);
        c.quadraticCurveTo(tip[0] + 1, tip[1] - 4, tip[0], tip[1]);
        c.quadraticCurveTo(tip[0] - 4, tip[1] - 4, x1 - 2, y - (y - top) * 0.45);
        c.lineTo(x1, y);
        c.closePath();
      };
      pth();
      c.fillStyle = col;
      c.fill();
      c.save();
      pth();
      c.clip();
      c.fillStyle = shd(col, 0.82);
      c.fillRect((x0 + x1) / 2 + (x1 - x0) * 0.18, top - 10, 40, 60);
      c.restore();
      if (ball) k17C(c, bcol || "#FFFFFF", tip[0], tip[1], ball);
    };
    if (K59.hd[id]) return void K59.hd[id](c, { C, R, P, E, eyes, half, hat });
    const f = k17Fig(id, null);
    if (f.char === "santa") {
      const M = vCol("char", "santa", cv || f.cv || "red")[0] || "#F0303A",
        M2 = shd(M, 0.82);
      // čepice: jeden tvar (kopule plynule do cípu s bambulí), bílý lem
      hat(M, -14, 14, -7, -25, [20, -1], 4.2);
      C("#D5E2FF", 21, 0, 2.2);
      // obličej
      C("#FFCDA6", 0, 2, 12.5);
      C("#FF9F8E", -8, 5, 2.6);
      C("#FF9F8E", 8, 5, 2.6);
      // vousy (souměrné, vpravo stín)
      c.fillStyle = "#E4ECFF";
      c.beginPath();
      c.moveTo(-13, 3);
      c.quadraticCurveTo(-15, 17, -6, 21);
      c.quadraticCurveTo(0, 25, 6, 21);
      c.quadraticCurveTo(15, 17, 13, 3);
      c.quadraticCurveTo(0, 10, -13, 3);
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = "#CBD8F7";
      c.fillRect(3, 0, 14, 26);
      c.restore();
      E("#FFFFFF", -4.5, 9, 6, 3.2);
      E("#FFFFFF", 4.5, 9, 6, 3.2);
      C("#FF8E7C", 0, 6, 2.8);
      eyes(0.5, 1.9, 4.6);
      R("#FFFFFF", -15, -10, 30, 6, 3);
      R("#D5E2FF", 5, -10, 10, 6, [0, 3, 3, 0]);
      if ((cv || f.cv) === "gold") k17Star(c, "#FFFFFF", -17, -12, 4, 1.2, 4, 0);
      return;
    }
    if (id === "ninja") {
      const M = "#93A3D8";
      C(M, 0, 0, 16);
      half(0, 0, 16, shd(M, 0.86));
      R("#F5C9A6", -10, -3, 20, 9, 4.5);
      // přimhouřené oči a obočí
      for (const s of [-1, 1]) {
        P("#050D2E", [s * 2, 0.5, s * 7.5, -0.5, s * 7.5, 2, s * 2, 2.6]);
        P("#2A3550", [s * 1.5, -2, s * 8, -3.4, s * 8, -2.2, s * 1.5, -1]);
      }
      R("#F0303A", -16, -9, 32, 5, 2.5);
      P("#F0303A", [12, -8, 21, -12, 20, -8.5]);
      P("#C81C28", [12, -6, 21, -3, 19, -1.5]);
      return;
    }
    if (id === "peng") {
      const B = "#6F82C2";
      E(B, 0, 3, 16, 17);
      half(0, 3, 16, shd(B, 0.86));
      C("#FFFFFF", -5.5, 4, 7.5);
      C("#FFFFFF", 5.5, 4, 7.5);
      E("#FFFFFF", 0, 10, 9, 8);
      eyes(3, 2.2, 4.8);
      P("#FF8A1F", [-3.5, 8, 3.5, 8, 0, 13]);
      P("#E07015", [0, 8, 3.5, 8, 0, 13]);
      // čepice: jeden tvar s bambulí
      hat("#F0303A", -12, 12, -9, -25, [18, -8], 3.4);
      R("#FFFFFF", -14, -11, 28, 5, 2.5);
      return;
    }
    if (id === "robot") {
      const M = "#C3CCE6",
        DK = "#7D89B3";
      k17Limb(c, DK, 2, 0, -15, 0, -20);
      C("#1FBF74", 0, -21, 2.8);
      C(DK, -16, 1, 3.5);
      C(DK, 16, 1, 3.5);
      R(M, -15, -15, 30, 28, 6);
      R(shd(M, 0.86), 6, -15, 9, 28, [0, 6, 6, 0]);
      R("#050D2E", -11, -9, 22, 13, 5);
      P("#22D3EE", [-8, -4, -2.5, -5.5, -2.5, -2.5, -8, -1.5]);
      P("#22D3EE", [8, -4, 2.5, -5.5, 2.5, -2.5, 8, -1.5]);
      R(DK, -6, 7, 12, 2.4, 1.2);
      return;
    }
    if (id === "astro") {
      C("#F1F5F9", 0, 0, 18);
      half(0, 0, 18, "#CBD5E1");
      R("#FF8A1F", -20, -4, 4, 8, 1.5);
      R("#FF8A1F", 16, -4, 4, 8, 1.5);
      R("#1E4B8F", -12, -9, 24, 17, 8.5);
      R("#2B6FD6", -12, -9, 24, 7, [8.5, 8.5, 0, 0]);
      R("#9FD4FF", -7, -7, 7, 2.6, 1.3);
      C("#FFFFFF", 7, 2, 1.6);
      R("#FFD21F", -11, 6, 22, 2, 1);
      return;
    }
    if (id === "elf") {
      const SK = "#F5C9A6";
      P(SK, [-11, -1, -21, -9, -10, 6]);
      P(SK, [11, -1, 21, -9, 10, 6]);
      C(SK, 0, 3, 12);
      half(0, 3, 12, "#EBA98C");
      P("#B45309", [-12, -2, 12, -2, 10, 2, 4, 0, 0, 2, -4, 0, -10, 2]);
      eyes(4, 1.9, 4.6);
      C("#F9A8B4", -7, 9, 1.8);
      C("#F9A8B4", 7, 9, 1.8);
      k17Limb(c, "#7C2D12", 1.3, -3, 10.5, 3, 10.5);
      // čepice s rolničkou: jeden tvar, cíp přes pravou stranu
      hat("#16A34A", -12, 12, -4, -26, [19, -18], 3, "#FFD21F");
      R("#DC2626", -13, -7, 26, 5, 2.5);
      return;
    }
    if (id === "snow") {
      C("#FFFFFF", 0, 3, 14);
      half(0, 3, 14, "#D5E2FF");
      eyes(0, 2.1, 4.6, "#2A3550");
      P("#FF8A1F", [-2, 5, 2, 5, 0, 10]);
      C("#FF8A1F", 0, 5.5, 2.2);
      for (const x of [-5, -2.5, 0, 2.5, 5]) C("#2A3550", x, 11 + Math.abs(x) * -0.25, 1);
      R("#2A3550", -15, -11, 30, 4, 1.5);
      R("#2A3550", -9, -24, 18, 14, 2);
      R("#F0303A", -9, -14, 18, 3, 0);
      return;
    }
    if (id === "mumie") {
      const CL = "#E8DFC4";
      C(CL, 0, 0, 15);
      half(0, 0, 15, shd(CL, 0.88));
      c.save();
      c.beginPath();
      c.arc(0, 0, 15, 0, 7);
      c.clip();
      for (let i = 0; i < 7; i++) k17Limb(c, shd(CL, 0.8), 1, -16, -13 + i * 4.4, 16, -11 + i * 4.4 - (i % 2) * 2);
      R("#9CC08A", -13, -4, 26, 7, 3);
      c.restore();
      C("#F7F4D8", -5, -0.5, 2.6);
      C("#F7F4D8", 5, -0.5, 2.2);
      C("#E83A2A", -5, -0.3, 1.1);
      C("#050D2E", 5, -0.3, 1);
      R("#3B1A24", -4, 8, 8, 2.4, 1.2);
      P(CL, [12, -10, 22, -14, 21, -10, 13, -6]);
      return;
    }
    if (id === "ghost") {
      const CL = "#B4A8E6";
      c.fillStyle = CL;
      c.beginPath();
      c.moveTo(-18, 18);
      c.quadraticCurveTo(-20, -16, 0, -20);
      c.quadraticCurveTo(20, -16, 18, 18);
      c.closePath();
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = shd(CL, 0.86);
      c.fillRect(7, -22, 14, 42);
      c.restore();
      E("#2A2350", 0, 2, 10, 12);
      C("#D4FF5A", -4, 0, 2.4);
      C("#D4FF5A", 4, 0, 2.4);
      P(shd(CL, 0.86), [-18, 18, -14, 13, -10, 18, -6, 13, -2, 18]);
      return;
    }
    if (id === "zomb") {
      const SK = "#9DBF7E",
        SK2 = "#7FA262";
      R(SK2, -10, 6, 20, 9, 4);
      R("#3B1A24", -7, 6, 14, 4, 1.5);
      for (const x of [-5, -1, 3]) R("#F4F1E4", x, 6, 2, 2, 0.4);
      R(SK, -13, -16, 26, 24, 9);
      R(SK2, 4, -16, 9, 24, [0, 9, 9, 0]);
      R("#5E7D47", -10, -6, 20, 6, 3);
      C("#F7F4D8", -5, -3, 2.6);
      C("#F7F4D8", 5, -3, 2.1);
      C("#E83A2A", -5, -3, 0.9);
      C("#E83A2A", 5, -3, 0.8);
      k17Limb(c, "#4A5A3A", 1, -9, -12, 0, -10);
      for (const x of [-7, -4.5, -2]) k17Limb(c, "#4A5A3A", 0.8, x, -12.6, x + 0.6, -9.6);
      for (const [a, b, cc, d] of [[-9, -15, -12, -19], [-3, -16, -4, -21], [3, -16, 4, -21], [9, -15, 12, -19]]) k17Limb(c, "#3E4A2E", 1.3, a, b, cc, d);
      C(SK2, -13, -2, 2.6);
      C(SK2, 13, -2, 2.6);
      return;
    }
    return false;
  }
  // avatar: dlaždice S1. Vrací plátno (sz × sz CSS px, ostré na displeji s vyšší hustotou)
  function k17Ava(id, v, sz, opt) {
    opt = opt || {};
    const d = opt.px || Math.min(3, Math.max(1, window.devicePixelRatio || 1)) * (opt.d || 1),
      cv = document.createElement("canvas");
    cv.width = cv.height = Math.round(sz * d);
    cv.style.width = cv.style.height = sz + "px";
    cv.className = "k17av";
    const x = cv.getContext("2d"),
      f = k17Fig(id, v),
      key = f.char === "santa" ? (K17SC[f.cv] || "santa") : id,
      bg = K17AB[key] || K59.ab[key] || "#2B5BE0",
      r = sz * 0.24;
    x.scale(d, d);
    x.fillStyle = shd(bg, 0.62);
    x.beginPath();
    x.roundRect(0, sz * 0.06, sz, sz * 0.94, r);
    x.fill();
    x.beginPath();
    x.roundRect(0, 0, sz, sz * 0.94, r);
    x.save();
    x.clip();
    x.fillStyle = bg;
    x.fillRect(0, 0, sz, sz);
    x.fillStyle = shd(bg, 0.8);
    x.fillRect(0, sz * 0.64, sz, sz);
    x.translate(sz / 2, sz * 0.5);
    x.scale(sz / 56, sz / 56);
    if (k17Head(x, f.char === "santa" ? "santa" : id, f.cv) === false) {
      // starší kus: horní část letící postavy
      x.translate(-2, 22);
      x.scale(0.85, 0.85);
      figure(x, { char: f.char, cv: f.cv, pack: "rk", pv: "grey" }, { sw: 2, pv: 1, noRocket: true, noLegs: true, pu: 0.5 });
    }
    x.restore();
    return cv;
  }
  // K17 kolo 2: póza 0 = pohon vypnutý (padá), 1 = zapnutý; ve hře plynule za ~0,12 s (K17.pu), jinak podle plamene
  K17.pu = K17.gr = 0;
  // K94 fáze mávání křídel: wp běží k cíli wg (celá čísla = klid). Stisk přidá jedno mávnutí; stisk uprostřed mávnutí ho zrychleně dokončí
  // a hned naváže další (čeká nejvýš jedno). Při držení se cíl posouvá, takže křídla mávají plynule dál; po puštění mávnutí doběhne do klidu.
  K17.wp = K17.wg = 0;
  K17.wh = false;
  const k17Wing = (dt) => {
    if (hold && !K17.wh) K17.wg = Math.min(Math.ceil(K17.wp - 1e-6) + 1, K17.wg + 1);
    K17.wh = hold;
    const w0 = K17.wp;
    if (hold && K17.wp >= K17.wg - 0.02) K17.wg++;
    if (K17.wp < K17.wg) K17.wp = Math.min(K17.wg, K17.wp + dt * (K17.wg - K17.wp > 1.02 ? 5 : hold ? 2.2 : 2.8));
    if (K96W[sel.rocket] && Math.floor(w0 + 0.84) < Math.floor(K17.wp + 0.84)) k95Mavnuti(sel.rocket, parts, PX, y);
    if (K17.wp > 1000) (K17.wp -= 1000), (K17.wg -= 1000);
  };
  const k17U = (o) => (o.pu != null ? o.pu : o.flame ? 1 : 0);
