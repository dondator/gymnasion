  function r2Mk() {
    const map = (o) => Object.fromEntries(Object.entries(o).map(([q, x]) => [q, q === "k" || q === "sky" ? x : Array.isArray(x) ? x.map(r2Col) : r2Col(x)])),
      SKY = { hills: ["#141C5C", "#5F4C9A"], city: ["#121A54", "#584692"], cloud: ["#161F64", "#6A55A4"], ice: ["#141F5C", "#5A4E9A"] },
      t = R3.N.t.map((T, i) => Object.assign(map(T), { sky: SKY[i > 8 ? "ice" : T.k] }));
    t[6].gc = t[8].gc = ["#FBF1F9", "#DCC9EA"];
    t[7].gc = ["#C2B0D4", "#9C8BB8"];
    return {
      t,
      city: map(R3.N.c),
      near: map(R3.N.n),
      ice: map(R3.N.i),
      // fog zůstává: řídí vločky, ty berou náhodu a změnila by se trať
      w: R3.N.w.map((w) => ({ star: 0.3, aur: 0, sun: 0, big: 0, fog: w.fog, storm: Math.min(0.2, w.storm || 0), city: 0 })),
      gr: GR0,
    };
  }
  // poslední světlo na obzoru
  function r2Sky() {
    for (const [c, rx, ry] of [["#77589F", 720, 196], ["#9A689E", 590, 146], ["#C08096", 450, 104]]) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(560, 440, rx, ry, 0, Math.PI, 0);
      g.fill();
    }
  }
  // <<< K64
  // >>> K80 – ROK 6 „PERNÍKOVÝ SVĚT“ A ROK 7 „HVĚZDNÁ CESTA“: vlastní vzhled kulis stejnou cestou jako roky 2–5 (rokPal -> R6 / R7,
  // barvy = ROKPAL[6] / ROKPAL[7], dopočítané z noční sady při prvním použití). Herní vrstva, trať a sníh na zemi se nemění.
  // Rudý měsíc tyhle vzhledy nemá (kolN), rok 8 a další je střídají s roky 2–5 (rokVz).
  // ROK 6: modré kulisy do tlumené perníkové hnědé (tmavé = perník, světlé = krémová poleva), teplá švestková obloha
  const R6M = {};
  function r6Col(h) {
    if (typeof h !== "string" || h[0] !== "#" || h.length !== 7) return h;
    if (R6M[h]) return R6M[h];
    const c = bgRgb(h),
      l = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2,
      q = 18 + l * 0.6;
    let o = h;
    if (c[2] === Math.max(...c) && c[2] - c[0] > 24) o = hx((l >= 150 ? [l * 1.04, l * 0.9, l * 0.72] : [q * 1.24, q * 0.78, q * 0.68]).map((v) => Math.max(0, Math.min(255, Math.round(v)))));
    return (R6M[h] = o);
  }
  const R6ICE = ["#A88C74", "#BCA088", "#E6D4BA"]; // poleva na vzdáleném, středním a nejbližším kopci
  function r6Mk() {
    const map = (o) => Object.fromEntries(Object.entries(o).map(([q, x]) => [q, q === "k" || q === "sky" ? x : Array.isArray(x) ? x.map(r6Col) : r6Col(x)])),
      SKY = { hills: ["#1E0E28", "#6C3644"], city: ["#1A0C24", "#5E2E40"], cloud: ["#221030", "#7C4250"], ice: ["#1C0E2A", "#5E3448"] },
      t = R3.N.t.map((T, i) => Object.assign(map(T), { sky: SKY[i > 8 ? "ice" : T.k] }));
    for (const T of t) {
      if (T.m) [T.m[2], T.m[3]] = ["#C8B094", "#AC9278"]; // čepice hor = poleva
      if (T.ft) T.ft[2] = "#C8B094";
      if (T.tp) [T.tp[2], T.tp[3]] = ["#D2BCA0", "#B49C82"];
    }
    // nad mraky: šlehačka a cukrová vata, tlumeně, ať z nich překážky vystupují
    Object.assign(t[6], { c: ["#4E2A3C", "#70404E", "#9A646C"], pf: ["#AE7E80", "#946668"], gc: ["#FFF6EA", "#EFD3C4"] });
    Object.assign(t[7], { c: ["#38202E", "#50303E", "#74505A"], pf: ["#7E5C62", "#68494F"], gc: ["#CDB3AC", "#AC9088"] });
    Object.assign(t[8], { c: ["#48263A", "#6A3C4C", "#94606A"], pf: ["#A8787C", "#8E6064"], gc: ["#FFF6EA", "#EFD3C4"] });
    const ice = map(R3.N.i);
    Object.assign(ice, { b: ["#9A8072", "#7C6458", "#C8B4A0"], sea: "#34192A", fl: "#8A6A5E", sh: "#C4AC9C" });
    [ice.m[2], ice.m[3]] = ["#C8B094", "#AC9278"];
    return {
      t,
      city: Object.assign(map(R3.N.c), { sn: "#C8B094" }),
      near: Object.assign(map(R3.N.n), { sn: "#BCA488" }),
      ice,
      // fog zůstává: řídí vločky, ty berou náhodu a změnila by se trať
      w: R3.N.w.map((w) => ({ star: Math.min(0.55, w.star || 0), aur: 0, sun: 0, big: w.big, fog: w.fog, storm: Math.min(0.2, w.storm || 0), city: Math.min(0.5, w.city || 0) })),
      gr: { ice: ["#FFF8EE", "#EAD3C0", "#FFFFFF"], snow: ["#FFFFFF", "#F2DFCC", "#FFFFFF"], str: ["#F2DFCC", "#8A5642", "#2C1420", "#D6BCA4"], sm: ["#A88C84", "#BEA39A"] },
    };
  }
  // poleva stékající z hřebene kopce: pruh se zaoblenými kapkami (v předkresleném pruhu; mimo rok 6 nic). Vrací funkci výšky.
  function r6Ice(w, P, f, i) {
    if (!R6) return f;
    const d = [13, 16, 20][i],
      n = Math.round(P / d),
      D = P / n;
    g.fillStyle = R6ICE[i];
    g.beginPath();
    g.moveTo(-D, f(-D) - 1);
    for (let x = 0; x <= w + D; x += 12) g.lineTo(x, f(x) - 1);
    for (let k = Math.ceil(w / D) + 1; k >= 0; k--) {
      const x = k * D,
        m = (((k % n) + n) % n) * 2.399, // délka kapky se po periodě pruhu opakuje
        dr = D * (0.3 + 0.3 * Math.abs(Math.sin(m)) + (Math.sin(m * 1.7) > 0.72 ? 0.55 : 0));
      g.quadraticCurveTo(x - D * 0.5, f(x - D * 0.5) + dr * 1.5, x - D, f(x - D) + D * 0.16);
    }
    g.fill();
    return f;
  }
  // vzdálené cukroví na hřebeni: perníkový stromeček s polevou, želé bonbon, lízátko (druh podle výšky, tlumené barvy)
  function r6Far(x, yb, h, pal) {
    const v = Math.floor(h * 7) % 5,
      ic = pal[2];
    if (v < 3) {
      bgPoly(pal[0], [x, yb - h, x + h * 0.32, yb, x - h * 0.32, yb]);
      bgPoly(pal[1], [x, yb - h, x + h * 0.32, yb, x + h * 0.06, yb]);
      g.strokeStyle = ic;
      g.lineWidth = Math.max(1.6, h * 0.06);
      g.lineJoin = "round";
      g.beginPath();
      for (const u of [0.36, 0.68]) {
        const hw = h * 0.32 * u,
          yy = yb - h + h * u;
        g.moveTo(x - hw, yy);
        for (let k = 1; k <= 4; k++) g.lineTo(x - hw + (hw * k) / 2, yy + (k % 2 ? h * 0.09 : 0));
      }
      g.stroke();
      g.fillStyle = ic;
      g.beginPath();
      g.arc(x, yb - h, h * 0.075, 0, 7);
      g.fill();
    } else if (v === 3) {
      const r = h * 0.36;
      g.fillStyle = "#7C3C54";
      g.beginPath();
      g.ellipse(x, yb, r, h * 0.62, 0, Math.PI, 0);
      g.fill();
      g.fillStyle = "#642E46";
      g.beginPath();
      g.ellipse(x, yb, r, h * 0.62, 0, -Math.PI / 2, 0);
      g.lineTo(x + r * 0.2, yb);
      g.ellipse(x + r * 0.2, yb, r * 0.2, h * 0.62, 0, 0, -Math.PI / 2, true);
      g.fill();
      g.fillStyle = ic;
      g.beginPath();
      g.ellipse(x, yb - h * 0.5, r * 0.62, h * 0.14, 0, Math.PI, 0);
      g.fill();
    } else {
      const r = h * 0.3;
      g.fillStyle = ic;
      g.fillRect(x - 1.2, yb - h + r, 2.4, h - r);
      g.fillStyle = "#4C7466";
      g.beginPath();
      g.arc(x, yb - h + r, r, 0, 7);
      g.fill();
      g.strokeStyle = ic;
      g.lineWidth = Math.max(1.4, r * 0.24);
      g.beginPath();
      g.arc(x, yb - h + r, r * 0.52, 0.6, 5.2);
      g.stroke();
    }
  }
  // ROK 7: hluboký vesmírný večer. Modré kulisy do tmavé chladné modrofialové, obloha skoro černá, hodně hvězd a Mléčná dráha.
  function r7Col(h) {
    if (typeof h !== "string" || h[0] !== "#" || h.length !== 7) return h;
    const c = bgRgb(h);
    if (c[2] < Math.max(...c) || c[2] - c[0] <= 24) return h; // teplá okna, kmeny a sníh zůstávají
    return hx([c[0] * 0.56 + 12, c[1] * 0.42 + 8, c[2] * 0.6 + 18].map((v) => Math.max(0, Math.min(255, Math.round(v)))));
  }
  function r7Mk() {
    const map = (o) => Object.fromEntries(Object.entries(o).map(([q, x]) => [q, q === "k" || q === "sky" ? x : Array.isArray(x) ? x.map(r7Col) : r7Col(x)])),
      SKY = { hills: ["#02030E", "#1B1758"], city: ["#02030C", "#17134E"], cloud: ["#03041A", "#241E6A"], ice: ["#02040F", "#141E56"] },
      t = R3.N.t.map((T, i) => Object.assign(map(T), { sky: SKY[i > 8 ? "ice" : T.k] }));
    for (const T of t) {
      if (T.m) [T.m[2], T.m[3]] = ["#8A90D6", "#6C74BE"]; // čepice hor chytají světlo hvězd
      if (T.tp) [T.tp[2], T.tp[3]] = ["#8088CC", "#646CB4"];
    }
    Object.assign(t[6], { c: ["#16145A", "#24207A", "#3C38A0"], pf: ["#4A48B0", "#38369A"], gc: ["#E6E4FF", "#B8B6EC"] });
    Object.assign(t[7], { c: ["#10102E", "#1A1A46", "#2C2C66"], pf: ["#36367A", "#2A2A66"], gc: ["#A6A8D6", "#8486BC"] });
    Object.assign(t[8], { c: ["#121054", "#201C74", "#38349C"], pf: ["#4644AC", "#343296"], gc: ["#E6E4FF", "#B8B6EC"] });
    const ice = map(R3.N.i);
    [ice.m[2], ice.m[3]] = ["#8A90D6", "#6C74BE"];
    return {
      t,
      city: map(R3.N.c),
      near: map(R3.N.n),
      ice,
      // fog zůstává: řídí vločky, ty berou náhodu a změnila by se trať
      w: R3.N.w.map((w) => ({ star: 1.5, aur: 0, sun: 0, big: 1, fog: w.fog, storm: 0, city: Math.min(0.3, w.city || 0) })),
      gr: GR0,
    };
  }
  // Mléčná dráha a pole drobných hvězd: jedno pomocné plátno, kreslí se jen do uložené oblohy (bgSkyPaint), za snímek nic
  const R7C = { c: null, S: 0 };
  function r7Sky(c) {
    const S = Math.round(Math.abs(c.getTransform().a) * 1000) / 1000 || 1,
      H = GROUND + 18;
    if (!R7C.c || R7C.S !== S) {
      const cc = R7C.c || (R7C.c = document.createElement("canvas")),
        r = bgRnd(707),
        gs = () => (r() + r() + r() - 1.5) / 1.5; // přibližně zvonové rozdělení −1 … 1
      cc.width = Math.ceil((VW + 2) * S);
      cc.height = Math.ceil(H * S);
      R7C.S = S;
      const x = cc.getContext("2d");
      x.setTransform(S, 0, 0, S, 0, 0);
      // pás běží zleva dole doprava nahoru (planeta je vpravo vedle něj)
      x.translate(330, 150);
      x.rotate(-0.5);
      const blob = (col, n, wd, r0, r1) => {
        x.fillStyle = col;
        x.beginPath();
        for (let i = 0; i < n; i++) {
          const X = (r() - 0.5) * 1100,
            R = r0 + r() * (r1 - r0),
            Y = gs() * wd * (0.7 + 0.3 * Math.cos(X / 260));
          x.moveTo(X + R * 1.7, Y);
          x.ellipse(X, Y, R * 1.7, R, 0, 0, 7);
        }
        x.fill("nonzero");
      };
      blob("rgba(58,52,150,.17)", 44, 34, 34, 62);
      blob("rgba(86,70,176,.16)", 48, 25, 22, 44);
      blob("rgba(128,92,190,.15)", 44, 16, 13, 28);
      blob("rgba(180,132,208,.13)", 34, 9, 8, 17);
      blob("rgba(216,176,228,.12)", 46, 4, 4, 9);
      for (const [col, n, wd, s0, s1] of [["rgba(150,160,230,.7)", 300, 44, 0.5, 1], ["rgba(255,255,255,.85)", 170, 36, 0.6, 1.25], ["rgba(240,200,236,.8)", 60, 30, 0.6, 1.1]]) {
        x.fillStyle = col;
        x.beginPath();
        for (let i = 0; i < n; i++) {
          const X = (r() - 0.5) * 1120,
            Y = gs() * wd * 1.5,
            q = s0 + r() * (s1 - s0);
          x.rect(X, Y, q * 1.6, q * 1.6);
        }
        x.fill();
      }
      // hvězdy mimo pás po celé obloze (dole řidší, tam je stejně krajina)
      x.setTransform(S, 0, 0, S, 0, 0);
      for (const [col, n, s0, s1] of [["rgba(130,146,224,.75)", 190, 0.5, 1.1], ["rgba(255,255,255,.9)", 90, 0.6, 1.4]]) {
        x.fillStyle = col;
        x.beginPath();
        for (let i = 0; i < n; i++) {
          const q = s0 + r() * (s1 - s0);
          x.rect(r() * VW, r() * r() * 400, q * 1.6, q * 1.6);
        }
        x.fill();
      }
    }
    c.drawImage(R7C.c, 0, 0, VW + 2, H);
  }
  // planeta s prstencem na místě měsíce (předkreslený obrázek)
  function r7Planet(L, mA) {
    const R = L.big ? 60 : 44,
      B = Math.ceil(R * 2.1) + 2;
    g.globalAlpha = mA;
    spr("pl7" + (L.big ? 1 : 0), 800, 112, B * 2, B * 2, B, B, () => {
      const ring = (a0, a1) => {
        for (const [c, rr, lw] of [["#544EA8", 1.86, 0.2], ["#9A94E0", 1.62, 0.13], ["#6C66C0", 1.42, 0.07]]) {
          g.strokeStyle = c;
          g.lineWidth = R * lw;
          g.beginPath();
          g.ellipse(0, 0, R * rr, R * rr * 0.26, -0.42, a0, a1);
          g.stroke();
        }
      };
      ring(Math.PI, Math.PI * 2); // zadní půlka prstence
      g.fillStyle = "#A498E2";
      g.beginPath();
      g.arc(0, 0, R, 0, 7);
      g.fill();
      g.save();
      g.clip();
      g.rotate(-0.42);
      for (const [c, y, h] of [["#BCB2EE", -0.62, 0.2], ["#8E80D4", -0.18, 0.16], ["#B2A6E8", 0.16, 0.1], ["#8072C8", 0.42, 0.22]]) {
        g.fillStyle = c;
        g.fillRect(-R * 1.2, R * y, R * 2.4, R * h);
      }
      g.rotate(0.42);
      // stín na odvrácené straně
      g.fillStyle = "rgba(30,22,96,.5)";
      g.beginPath();
      g.arc(0, 0, R * 1.02, -Math.PI / 2 + 0.5, Math.PI / 2 + 0.5);
      g.arc(-R * 0.62, R * 0.34, R * 1.2, Math.PI / 2 - 0.25, -Math.PI / 2 + 0.75, true);
      g.fill();
      g.restore();
      ring(0, Math.PI); // přední půlka
    });
    g.globalAlpha = 1;
    return true;
  }
  // padající hvězda: jednou za čas krátká tenká čára vysoko na obloze (jen čas, žádná náhoda; v úsporném režimu se bgSkyFx nevolá)
  function r7Shoot() {
    const n = Math.floor(flame / 7.3),
      u = (flame - n * 7.3) / 0.7;
    if (u >= 1 || n % 3 === 2) return;
    const x = 110 + ((n * 337) % 560) + u * 230,
      y = 26 + ((n * 89) % 96) + u * 96,
      l = 78 * Math.min(1, u * 4) * Math.min(1, (1 - u) * 2.5);
    g.globalAlpha = 0.85;
    bgPoly("#AEB8F2", [x, y - 1.1, x + 1.6, y + 0.6, x - l * 0.92, y - l * 0.385]);
    g.globalAlpha = 1;
  }
  // <<< K80
  // ---- předkreslený pruh: fn(w, P) kreslí obsah, který se po P opakuje; y je ve světových souřadnicích ----
  function bgMk(key, top, h, P, fn) {
    const S0 = Math.round(K * CAM.z * 1000) / 1000,
      k2 = key + "|" + S0;
    let e = BGC.get(k2);
    if (!e) {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.ceil((P + VW) * S0));
      c.height = Math.max(1, Math.ceil(h * S0));
      const x2 = c.getContext("2d");
      x2.setTransform(S0, 0, 0, S0, 0, -top * S0);
      r3Ctx(x2);
      const g0 = g;
      g = x2;
      try {
        fn(P + VW, P);
      } finally {
        g = g0;
      }
      BGC.set(k2, (e = { c, S0, nw: 1 }));
    }
    e.u = BG.fr;
    return e;
  }
  // K32: připraví pruh dopředu; 1 = teď vznikl, 0 = už byl. Prohlížeč kreslení do plátna odkládá, dokud ho někdo nepoužije –
  // proto se hned jednou zkopíruje (mimo obraz)
  function bgTouch(l) {
    const e = bgMk(l.id, l.top, l.h, l.P, l.fn);
    if (!e.nw) return 0;
    e.nw = 0;
    g.drawImage(e.c, 0, 0, 2, 2, -4000, 0, 2, 2);
    return 1;
  }
  function bgStrip(key, off, top, h, P, fn, pr) {
    const m = g.getTransform(),
      e = bgMk(key, top, h, P, fn),
      S0 = e.S0;
    e.nw = 0;
    const x = -(((off % P) + P) % P);
    if (pr) return pr(e.c, S0, x);
    if (!m.b && !m.c && Math.abs(m.a - S0) < 1e-3 && Math.abs(m.d - S0) < 1e-3) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(e.c, Math.round(m.a * x + m.e), Math.round(m.d * top + m.f));
      g.setTransform(m);
    } else g.drawImage(e.c, x, top, e.c.width / S0, e.c.height / S0);
  }
  const bgPoly = (col, p) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.fill();
  };
  // pilulka (obdélník s kulatými konci) do právě otevřené cesty
  const bgPill = (x, y, w, h) => {
    const r = h / 2;
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    g.lineTo(x + r, y + h);
    g.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
  };
  // ---- hory se sněhovou čepicí ----
  function bgMount(w, P, base, bot, pal, seed, sc) {
    const r = bgRnd(seed),
      pk = [];
    let x = 0;
    while (x < P - 70) {
      const hw = (105 + r() * 70) * sc,
        hh = (105 + r() * 95) * sc;
      pk.push([x + hw * 0.5, hh, hw]);
      x += hw * (1.0 + r() * 0.55);
    }
    g.fillStyle = pal[0];
    g.fillRect(0, base - 1, w, bot - base + 1);
    for (let rep = -1; rep < 2; rep++)
      for (const [px0, hh, hw] of pk) {
        const px = px0 + rep * P,
          ty = base - hh,
          c = hw * 0.3,
          d = hh * 0.3,
          e = hh * 0.04;
        if (px + hw < 0 || px - hw > w) continue;
        bgPoly(pal[0], [px - hw, base, px, ty, px + hw, base]);
        bgPoly(pal[1], [px, ty, px + hw, base, px + hw * 0.16, base, px - hw * 0.08, ty + hh * 0.36]);
        bgPoly(pal[2], [px, ty, px + c, ty + d, px + c * 0.5, ty + d - e, px + c * 0.2, ty + d + e, px - c * 0.2, ty + d - e, px - c * 0.55, ty + d + e * 0.8, px - c, ty + d]);
        bgPoly(pal[3], [px, ty, px + c, ty + d, px + c * 0.5, ty + d - e, px + c * 0.2, ty + d + e, px - c * 0.08, ty + d - e * 0.5]);
      }
  }
  // ---- kopec (vrací funkci výšky) ----
  function bgHill(w, P, col, base, a1, a2, n1, n2, ph, bot) {
    const f = (x) => base - a1 * Math.sin((x / P) * 6.28318 * n1 + ph) - a2 * Math.sin((x / P) * 6.28318 * n2 + ph * 2.3);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, bot);
    for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, f(x));
    g.lineTo(w + 12, bot);
    g.fill();
    return f;
  }
  function bgFarTree(x, yb, h, pal) {
    if (R6) return r6Far(x, yb, h, pal); // K80: cukroví místo smrčků
    const u = h / 100,
      X = (v) => x + (v - 30) * u,
      Y = (v) => yb - (100 - v) * u;
    bgPoly(pal[0], [X(30), Y(0), X(50), Y(40), X(40), Y(40), X(56), Y(72), X(44), Y(72), X(60), Y(100), X(0), Y(100), X(16), Y(72), X(4), Y(72), X(20), Y(40), X(10), Y(40)]);
    bgPoly(pal[1], [X(30), Y(0), X(50), Y(40), X(40), Y(40), X(56), Y(72), X(44), Y(72), X(60), Y(100), X(30), Y(100)]);
    bgPoly(pal[2], [X(30), Y(0), X(41), Y(22), X(34), Y(18), X(30), Y(25), X(26), Y(18), X(19), Y(22)]);
  }
  // řada vzdálených stromků (a ve vesnici domků s rozsvíceným oknem) na hřebeni kopce
  function bgRow(w, P, f, seed, hmin, hmax, pal, vil) {
    const r = bgRnd(seed),
      it = [];
    let x = 30;
    while (x < P - 40) {
      const n = 1 + Math.floor(r() * 3.4);
      for (let i = 0; i < n && x < P - 40; i++) {
        it.push([x, hmin + r() * (hmax - hmin), 0]);
        x += 20 + r() * 16;
      }
      if (vil && r() < 0.55 && x < P - 70) {
        it.push([x + 14, 0, r() < 0.2 ? 2 : 1, r()]);
        x += 44;
      }
      x += 50 + r() * 170;
    }
    for (let rep = 0; rep < 2; rep++)
      for (const t of it) {
        const X = t[0] + rep * P;
        if (X > w + 30) continue;
        const yb = f(X) + 4;
        if (!t[2]) bgFarTree(X, yb, t[1], pal);
        else if (t[2] === 1) {
          const ww = 20 + t[3] * 8,
            hh = 11;
          g.fillStyle = pal[1];
          g.fillRect(X - ww / 2, yb - hh, ww, hh);
          bgPoly(pal[0], [X - ww / 2 - 3, yb - hh, X, yb - hh - 11, X + ww / 2 + 3, yb - hh]);
          bgPoly(pal[2], [X - ww / 2 - 3, yb - hh, X, yb - hh - 11, X + ww / 2 + 3, yb - hh, X + ww / 2 - 1, yb - hh, X, yb - hh - 7, X - ww / 2 + 1, yb - hh]);
          g.fillStyle = vil === 2 ? "#FFAE2B" : "#FFD21F";
          g.fillRect(X - 5, yb - 8, 3, 4);
          if (t[3] > 0.4) g.fillRect(X + 3, yb - 8, 3, 4);
        } else {
          // kostelík s věží
          g.fillStyle = pal[1];
          g.fillRect(X - 14, yb - 13, 24, 13);
          g.fillRect(X + 4, yb - 30, 9, 30);
          bgPoly(pal[0], [X + 2, yb - 30, X + 8.5, yb - 46, X + 15, yb - 30]);
          bgPoly(pal[2], [X - 16, yb - 13, X - 5, yb - 21, X + 4, yb - 13, X + 4, yb - 15, X - 5, yb - 18.5, X - 14, yb - 13]);
          g.fillStyle = "#FFD21F";
          g.fillRect(X + 7, yb - 25, 3, 5);
          g.fillRect(X - 8, yb - 9, 3, 5);
        }
      }
  }
  // ---- budova (panorama i bližší kulisa): levý dolní roh (x, base) ----
  function bgBld(x, base, bw, bh, t, i, pal, ws, rich) {
    const top = base - bh,
      hsh = (a, b) => (((i * 7 + a * 13 + b * 29 + a * b * 3) % 17) + 17) % 17;
    g.fillStyle = pal.b;
    g.fillRect(x, top, bw, bh);
    let cx = x + bw / 2,
      rt = top;
    if (t < 0.22 && bw > 30) {
      const sw = Math.round(bw * 0.58),
        sh = Math.round(10 + (i % 5) * 4 * ws);
      g.fillRect(x + (bw - sw) / 2, top - sh, sw, sh);
      rt = top - sh;
      if (rich) {
        g.fillStyle = pal.sn;
        g.fillRect(x + (bw - sw) / 2 - 1, top - sh - 2, sw + 2, 2);
      }
      if (i % 2) {
        g.fillStyle = pal.b;
        g.fillRect(cx - 1, rt - 16 * ws, 2, 16 * ws);
      }
    } else if (t < 0.36) {
      bgPoly(pal.b, [x, top, cx, top - bw * 0.55, x + bw, top]);
      if (rich) bgPoly(pal.s, [cx, top - bw * 0.55, x + bw, top, cx, top]);
    } else if (t < 0.5) {
      g.fillRect(cx - 1, top - 22 * ws, 2, 22 * ws);
      g.fillRect(cx - 5, top - 9 * ws, 10, 2);
    } else if (t < 0.62 && bw > 34) {
      g.fillRect(x + bw * 0.16, top - 10 * ws, bw * 0.26, 10 * ws);
      bgPoly(pal.b, [x + bw * 0.13, top - 10 * ws, x + bw * 0.29, top - 15 * ws, x + bw * 0.45, top - 10 * ws]);
    }
    if (rich) {
      g.fillStyle = pal.s;
      g.fillRect(x + bw - Math.round(bw * 0.26), top, Math.round(bw * 0.26), bh);
      if (!(t >= 0.22 && t < 0.36)) {
        g.fillStyle = pal.sn;
        g.fillRect(x - 1, top - 2, bw + 2, 2);
      }
    }
    // okna
    const sx = 9 * ws,
      sy = 12 * ws,
      wx = Math.max(2, Math.round(4 * ws)),
      wy = Math.max(3, Math.round(6 * ws)),
      nc = Math.max(1, Math.floor((bw - 6 * ws) / sx)),
      nr = Math.floor((bh - 10 * ws) / sy),
      x0 = x + (bw - (nc - 1) * sx - wx) / 2;
    const cols = rich ? [pal.l1 || "#FFD21F", pal.l2 || "#FFAE2B", pal.w0] : [pal.fw],
      lit = pal.lit || 4.5;
    for (let k = 0; k < cols.length; k++) {
      g.fillStyle = cols[k];
      g.beginPath();
      for (let a = 0; a < nc; a++)
        for (let b = 0; b < nr; b++) {
          const v = hsh(a, b);
          if (rich ? (k === 0 ? v < lit : k === 1 ? v >= lit && v < lit * 1.6 : v >= 8 && v < 13) : v < 4) g.rect(Math.round(x0 + a * sx), Math.round(top + 7 * ws + b * sy), wx, wy);
        }
      g.fill();
    }
  }
  // ---- panorama města: f = vzdálená řada (s mostem), jinak bližší řada s okny, hodinami a světelnými řetězy ----
  function bgSkyline(w, P, base, bot, sc, seed, pal, rich) {
    const r = bgRnd(seed),
      B = [];
    let x = 0,
      sp = 0;
    while (x < P - 34) {
      if (!sp && x > P * 0.42) {
        sp = 1;
        B.push({ x, sp: 1, bw: rich ? 34 : 250 });
        x += rich ? 40 : 256;
        continue;
      }
      const bw = Math.min(P - x, Math.round(32 + r() * 44)),
        bh = Math.round((56 + r() * r() * 170 + (r() < 0.2 ? 40 : 0)) * sc);
      B.push({ x, bw, bh, t: r(), i: Math.floor(r() * 997) });
      x += bw + (r() < 0.22 ? 5 + r() * 14 : 0);
    }
    PR.sky[seed] = B; // K32: rozmístění domů (domy při přechodu vyrůstají po jednom)
    for (let rep = -1; rep < 2; rep++)
      for (let n = 0; n < B.length; n++) {
        const b = B[n],
          X = b.x + rep * P;
        if (X > w || X + b.bw < 0) continue;
        if (!b.sp) {
          g.fillStyle = rich ? pal.b : pal.f;
          g.fillRect(X - 6, base - 22 * sc, b.bw + 14, bot - base + 22 * sc);
          bgBld(X, bot, b.bw, b.bh + bot - base, b.t, b.i, rich ? pal : { b: pal.f, fw: pal.fw }, rich ? 1 : 0.7, rich);
        } else if (rich) {
          // věž s hodinami
          const th = 150 * sc + 60,
            ty = base - th;
          g.fillStyle = pal.b;
          g.fillRect(X - 6, base - 22 * sc, b.bw + 14, bot - base + 22 * sc);
          g.fillRect(X, ty, 34, th + bot - base);
          g.fillStyle = pal.s;
          g.fillRect(X + 24, ty, 10, th + bot - base);
          bgPoly(pal.b, [X - 3, ty, X + 17, ty - 40, X + 37, ty]);
          bgPoly(pal.sn, [X + 17, ty - 40, X + 37, ty, X + 30, ty, X + 17, ty - 26, X + 10, ty - 14]);
          g.fillStyle = pal.b;
          g.fillRect(X + 16, ty - 52, 2, 14);
          g.fillStyle = "#C28400";
          g.beginPath();
          g.arc(X + 17, ty + 20, 12, 0, 7);
          g.fill();
          g.fillStyle = "#FFF1C2";
          g.beginPath();
          g.arc(X + 17, ty + 20, 9.5, 0, 7);
          g.fill();
          g.fillStyle = "#0B1650";
          g.fillRect(X + 16, ty + 13, 2, 8);
          g.fillRect(X + 16, ty + 19, 7, 2);
          g.fillStyle = "#FFD21F";
          for (let q = 0; q < 3; q++) g.fillRect(X + 8 + q * 7, ty + 42, 4, 8);
        } else {
          // most: pilíře, lana, oblouky a lampy
          const dy = base - 30 * sc - 8,
            bw = b.bw;
          g.fillStyle = pal.br;
          g.fillRect(X - 4, dy, bw + 8, bot - dy);
          g.globalCompositeOperation = "destination-out";
          g.beginPath();
          for (let q = 0; q < 4; q++) {
            const ax = X + 14 + q * ((bw - 28) / 4) + (bw - 28) / 8;
            g.moveTo(ax + 24, bot);
            g.arc(ax, bot, 24, 0, Math.PI, true);
          }
          g.fill();
          g.globalCompositeOperation = "source-over";
          for (const px of [X + bw * 0.24, X + bw * 0.76]) {
            g.fillStyle = pal.br;
            g.fillRect(px - 5, dy - 58, 10, 60);
            bgPoly(pal.br, [px - 7, dy - 58, px, dy - 70, px + 7, dy - 58]);
          }
          g.strokeStyle = pal.br;
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(X, dy);
          g.quadraticCurveTo(X + bw * 0.14, dy - 14, X + bw * 0.24, dy - 56);
          g.quadraticCurveTo(X + bw * 0.5, dy + 26, X + bw * 0.76, dy - 56);
          g.quadraticCurveTo(X + bw * 0.86, dy - 14, X + bw, dy);
          g.stroke();
          g.fillStyle = "#FFD21F";
          g.beginPath();
          for (let q = 0; q <= 10; q++) g.rect(X + 6 + (q * (bw - 12)) / 10 - 1, dy - 4, 2, 3);
          g.fill();
        }
      }
    if (!rich) return;
    // světelné řetězy mezi střechami
    const LC = ["#F0303A", "#FFD21F", "#1FBF74", "#3D8BFF"];
    for (let rep = -1; rep < 2; rep++)
      for (let n = 0; n + 2 < B.length; n += 3) {
        const a = B[n],
          b = B[n + 2];
        if (a.sp || b.sp || B[n + 1].sp) continue;
        const x1 = a.x + a.bw / 2 + rep * P,
          x2 = b.x + b.bw / 2 + rep * P,
          y1 = base - a.bh - 2,
          y2 = base - b.bh - 2,
          mid = B[n + 1].bh;
        if (x2 < 0 || x1 > w || mid > Math.min(a.bh, b.bh) - 8) continue;
        const sag = 14 + ((n * 7) % 12),
          cnt = Math.floor((x2 - x1) / 8);
        for (let q = 1; q < cnt; q++) {
          const u = q / cnt;
          g.fillStyle = LC[(q + n) % 4];
          g.fillRect(Math.round(x1 + (x2 - x1) * u) - 1, Math.round(y1 + (y2 - y1) * u + sag * 4 * u * (1 - u)) - 1, 2.5, 2.5);
        }
      }
  }
  // nízký živý plot se sněhem a lucernami (město, nejbližší pruh)
  function bgHedge(w, P, base, bot, seed) {
    const r = bgRnd(seed),
      f = bgHill(w, P, R4 ? "#1B1F3C" : R5 ? r5Col("#101C5E") : R2 ? r2Col("#101C5E") : R7 ? r7Col("#101C5E") : "#101C5E", base, 4, 2, 3, 7, 1, bot);
    for (let rep = 0; rep < 2; rep++) {
      const r2 = bgRnd(seed + 5);
      for (let x = 60; x < P - 40; x += 150 + r2() * 120) {
        const X = x + rep * P,
          yb = f(X) + 2;
        g.fillStyle = "#070E3A";
        g.fillRect(X - 1.5, yb - 34, 3, 34);
        g.fillRect(X - 5, yb - 37, 10, 3);
        g.fillStyle = "#FFD21F";
        g.fillRect(X - 3, yb - 34, 6, 6);
        g.fillStyle = "#FFAE2B";
        g.fillRect(X, yb - 34, 3, 6);
      }
    }
    void r;
  }
  // ---- val oblaků ----
  function bgBank(w, P, col, base, bot, seed, rmin, rmax) {
    const r = bgRnd(seed),
      C = [];
    let x = 0;
    while (x < P - rmin * 0.5) {
      const R = rmin + r() * (rmax - rmin);
      C.push([x, R, r()]);
      x += R * (0.8 + r() * 0.75);
    }
    g.fillStyle = col;
    g.beginPath();
    g.rect(0, base, w, bot - base);
    for (let rep = -1; rep < 2; rep++)
      for (const c of C) {
        const X = c[0] + rep * P,
          Y = base + c[1] * (0.2 + 0.35 * c[2]);
        if (X + c[1] < 0 || X - c[1] > w) continue;
        g.moveTo(X + c[1], Y);
        g.arc(X, Y, c[1], 0, 7);
      }
    g.fill();
  }
  // ---- ledové kry / ledovce ----
  function bgBerg(x, base, bw, bh, pal, v) {
    const X = (u) => x + u * bw,
      Y = (u) => base - u * bh,
      a = 0.3 + v * 0.2;
    bgPoly(pal[0], [X(0), Y(0), X(0.08), Y(0.5), X(a - 0.14), Y(0.62), X(a), Y(1), X(a + 0.2), Y(0.88), X(a + 0.3), Y(0.56), X(0.9), Y(0.42), X(1), Y(0)]);
    bgPoly(pal[1], [X(a), Y(1), X(a + 0.2), Y(0.88), X(a + 0.3), Y(0.56), X(0.9), Y(0.42), X(1), Y(0), X(a + 0.16), Y(0), X(a + 0.06), Y(0.5)]);
    bgPoly(pal[2], [X(0.08), Y(0.5), X(a - 0.14), Y(0.62), X(a), Y(1), X(a + 0.2), Y(0.88), X(a + 0.15), Y(0.8), X(a + 0.02), Y(0.86), X(a - 0.08), Y(0.52), X(0.1), Y(0.42)]);
  }
  function bgBergs(w, P, base, bot, seed, pal, hmin, hmax, sea, fl) {
    const r = bgRnd(seed),
      it = [];
    let x = 10;
    while (x < P - 200) {
      const bw = 80 + r() * 120;
      it.push([x, bw, hmin + r() * (hmax - hmin), r()]);
      x += bw * (0.75 + r() * 1.3);
    }
    g.fillStyle = sea;
    g.fillRect(0, base - 1, w, bot - base + 1);
    for (let rep = 0; rep < 2; rep++) for (const t of it) if (t[0] + rep * P < w) bgBerg(t[0] + rep * P, base, t[1], t[2], pal, t[3]);
    if (!fl) return;
    const r2 = bgRnd(seed + 3);
    g.fillStyle = fl;
    g.beginPath();
    const F = [];
    for (let xx = 0; xx < P - 80; xx += 70 + r2() * 120) F.push([xx, 30 + r2() * 60, r2()]);
    for (let rep = 0; rep < 2; rep++) for (const f of F) bgPill(f[0] + rep * P, base + 6 + f[2] * (bot - base - 26), f[1], 5);
    g.fill();
  }
  // ---- sady vrstev pro 12 úseků ----
  function bgZone(z) {
    if (BG.zc[z]) return BG.zc[z];
    const T = BGT[z] || BGT[0],
      L = [],
      lk = R3.z[z],
      add = (id, par, top, bot, P, fn, lo) => L.push({ id: "z" + z + id + (lk ? "k" + lk : ""), par, top, h: bot - top, P, fn, lo });
    if (T.k === "hills") {
      add("m", 0.03, 176, 406, 1500, (w, P) => bgMount(w, P, 384, 406, T.m, 11 + z * 7, 1));
      add("a", 0.07, 326, 444, 1320, (w, P) => bgRow(w, P, r6Ice(w, P, bgHill(w, P, T.h[0], 386, 13, 6, 2, 5, 0.6 + z, 444), 0), 21 + z, 22, 40, T.ft, T.vil));
      add("b", 0.14, 368, 468, 1200, (w, P) => bgRow(w, P, r6Ice(w, P, bgHill(w, P, T.h[1], 427, 11, 5, 3, 7, 2.1 + z, 468), 1), 31 + z, 30, 46, T.ft, T.vil), 1);
      add("c", 0.24, 440, 488, 1080, (w, P) => r6Ice(w, P, bgHill(w, P, T.h[2], 455, 8, 3, 2, 5, 4 + z, 488), 2), 1);
    } else if (T.k === "city") {
      add("f", 0.04, 180, 438, 1560, (w, P) => bgSkyline(w, P, 420, 438, T.cs[0], 41 + z, BGCITY, 0));
      add("n", 0.1, 150, 468, 1440, (w, P) => bgSkyline(w, P, 452, 468, T.cs[1], 51 + z, BGCITY, 1), 1);
      add("h", 0.24, 414, 488, 1080, (w, P) => bgHedge(w, P, 461, 488, 61 + z), 1);
    } else if (T.k === "cloud") {
      add("a", 0.03, 270, 424, 1400, (w, P) => bgBank(w, P, T.c[0], 356, 424, 71 + z, 40, 84));
      add("b", 0.08, 336, 462, 1260, (w, P) => bgBank(w, P, T.c[1], 408, 462, 81 + z, 34, 70), 1);
      add("c", 0.18, 390, 492, 1120, (w, P) => bgBank(w, P, T.c[2], 448, 492, 91 + z, 28, 56), 1);
    } else {
      const mb = lk === 3 ? 420 : 410; // K42: na světlé obloze by mezi horami a mořem svítil proužek
      add("m", 0.03, 196, mb, 1500, (w, P) => bgMount(w, P, 392, mb, BGICE.m, 101 + z, 0.85));
      add("b", 0.09, 316, 470, 1380, (w, P) => bgBergs(w, P, 418, 470, 111 + z, BGICE.b, 36, 96, BGICE.sea, BGICE.fl), 1);
      add("c", 0.24, 446, 488, 1080, (w, P) => r6Ice(w, P, bgHill(w, P, BGICE.sh, 459, 5, 3, 2, 5, 4 + z, 488), 2), 1);
    }
    return (BG.zc[z] = { T, L });
  }
  function bgLayers(z, a) {
    if (R3.z[z] !== R3.yr) return rokAs(R3.z[z], () => bgLayers(z, a)); // K60
    const Z = bgZone(z);
    if (a < 1) g.globalAlpha = a;
    for (const l of Z.L) {
      if (l.lo || !lowFx) bgStrip(l.id, dist * l.par, l.top, l.h, l.P, l.fn);
      if (l === Z.L[0]) csBack(); // kulisa další kapitoly v cutscéně
    }
    g.globalAlpha = 1;
  }
  // ---- hvězdy: tři velikosti do uložené oblohy, jiskry blikají zvlášť ----
  const BGS = (() => {
    const r = bgRnd(77),
      a = [];
    for (let i = 0; i < 150; i++) {
      const t = r();
      a.push([Math.round(r() * VW), Math.round(r() * r() * 330 + r() * 60), t < 0.36 ? 0 : t < 0.72 ? 1 : t < 0.91 ? 2 : 3, i >= 100]);
    }
    return a;
  })();
  function bgStars(c, st) {
    const more = st > 1.05;
    c.globalAlpha = Math.min(1, st);
    for (let k = 0; k < 3; k++) {
      c.fillStyle = ["#6E8CDB", "#A9BEF0", "#FFFFFF"][k];
      c.beginPath();
      for (const s of BGS) {
        if (s[2] !== k || (s[3] && !more)) continue;
        if (!k) {
          c.moveTo(s[0] + 1.3, s[1]);
          c.arc(s[0], s[1], 1.3, 0, 7);
        } else {
          const d = k === 1 ? 2.3 : 3.4;
          c.moveTo(s[0], s[1] - d);
          c.lineTo(s[0] + d, s[1]);
          c.lineTo(s[0], s[1] + d);
          c.lineTo(s[0] - d, s[1]);
        }
      }
      c.fill();
    }
    c.globalAlpha = 1;
  }
  function bgSkyPaint(c, a, b, st) {
    // rok 3: prostřední pásy do růžova (jinak by fialová s oranžovou daly šedou)
    const col = (u) => hx(a.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (b[i] - v) * u + R3.a * [20, -26, 34][i] * 4 * u * (1 - u)))))),
      bot = GROUND + 18;
    c.fillStyle = col(0.62);
    c.fillRect(0, 0, VW + 2, bot);
    c.fillStyle = col(0.25);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(VW + 2, 0);
    c.lineTo(VW + 2, 90);
    c.quadraticCurveTo(750, 127, 525, 103);
    c.quadraticCurveTo(300, 79, 0, 120);
    c.fill();
    c.fillStyle = col(0);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(VW + 2, 0);
    c.lineTo(VW + 2, 30);
    c.quadraticCurveTo(675, 55, 420, 39);
    c.quadraticCurveTo(165, 23, 0, 48);
    c.fill();
    c.fillStyle = col(1);
    c.beginPath();
    c.moveTo(0, 300);
    c.quadraticCurveTo(225, 270, 480, 290);
    c.quadraticCurveTo(735, 310, VW + 2, 270);
    c.lineTo(VW + 2, bot);
    c.lineTo(0, bot);
    c.fill();
    if (st > 0.02) bgStars(c, st);
    if (R7) r7Sky(c); // K80: Mléčná dráha a drobné hvězdy, předkreslené
  }
  // blikající jiskry, pruhy mraků na obloze, záře nad městem, polární záře, vzdálené blesky
  function bgSkyFx(L) {
    const col = (u) => hx(skyC[0].map((v, i) => Math.max(0, Math.min(255, Math.round((v + (skyC[1][i] - v) * u) / 4) * 4))));
    if (fx.city > 0.05) {
      g.globalAlpha = Math.min(1, fx.city * 1.4);
      g.fillStyle = col(1.28);
      g.beginPath();
      g.ellipse(480, 452, 620, 150, 0, Math.PI, 0);
      g.fill();
      g.fillStyle = col(1.6);
      g.beginPath();
      g.ellipse(520, 452, 400, 84, 0, Math.PI, 0);
      g.fill();
      g.globalAlpha = 1;
    }
    if (fx.star > 0.02) {
      g.globalAlpha = Math.min(1, fx.star);
      g.fillStyle = "#FFFFFF";
      g.beginPath();
      for (let i = 0; i < BGS.length; i++) {
        const s = BGS[i];
        if (s[2] !== 3 || (s[3] && fx.star < 1.05)) continue;
        const d = [5.5, 4, 0, 4][Math.floor(flame * 1.6 + i * 1.7) & 3];
        if (!d) continue;
        g.moveTo(s[0], s[1] - d);
        g.lineTo(s[0] + d * 0.26, s[1] - d * 0.26);
        g.lineTo(s[0] + d, s[1]);
        g.lineTo(s[0] + d * 0.26, s[1] + d * 0.26);
        g.lineTo(s[0], s[1] + d);
        g.lineTo(s[0] - d * 0.26, s[1] + d * 0.26);
        g.lineTo(s[0] - d, s[1]);
        g.lineTo(s[0] - d * 0.26, s[1] - d * 0.26);
      }
      g.fill();
      g.globalAlpha = 1;
    }
    const kb = 1 - R3.b; // rok 4: mraky a záblesk kreslí r4Sky (v přechodu kol se prolínají)
    if (R7) return r7Shoot(); // K80: čistá hvězdná obloha bez pruhů mraků, občas padající hvězda
    if (kb < 0.02) return;
    // pruhy mraků
    const c3 = col(1.22);
    g.fillStyle = R3.a ? hx(bgRgb(c3).map((v, i) => v + ((skyC[0][i] * 0.4 + skyC[1][i] * 0.6 + [250, 112, 205][i]) / 2 - v) * R3.a)) : c3;
    if (kb < 1) g.globalAlpha = kb;
    g.beginPath();
    const CS = [90, 188, 150, 15, 128, 201, 172, 13, 420, 72, 128, 13, 450, 84, 150, 12, 720, 196, 105, 15, 742, 210, 98, 13, 1010, 240, 128, 12, 1200, 128, 150, 14, 1228, 141, 110, 12];
    for (let i = 0; i < CS.length; i += 4) {
      const x = ((((CS[i] - dist * 0.02 - flame * 3) % 1400) + 1400) % 1400) - 220;
      if (x < VW) bgPill(x, CS[i + 1], CS[i + 2], CS[i + 3]);
    }
    g.fill();
    if (fx.storm > 0.02) {
      const fl = Math.max(0, Math.sin(flame * 1.7) * Math.sin(flame * 5.3) - 0.82) * 5;
      if (fl > 0.15) {
        const bx = 120 + ((Math.floor(flame / 3.7) * 337) % 640);
        g.globalAlpha = Math.min(1, fx.storm) * kb;
        g.fillStyle = "#5A6AA6";
        g.beginPath();
        g.arc(bx - 70, 372, 62, 0, 7);
        g.arc(bx + 20, 356, 84, 0, 7);
        g.arc(bx + 110, 378, 58, 0, 7);
        g.fill();
        g.fillStyle = "#8494CC";
        g.beginPath();
        g.arc(bx + 14, 372, 50, 0, 7);
        g.fill();
        g.globalAlpha = 1;
      }
    }
    g.globalAlpha = 1;
  }
  // úsporný režim: polární záře jako jeden stojící obrázek (rok 5 ji má přes větší kus oblohy)
  const aurLow = (x) => spr("aurS" + (R5 ? 5 : ""), x, R5 ? 0 : 40, VW, R5 ? 330 : 210, 0, R5 ? 0 : -40, () => bgAurora(0));
  function bgAurora(tm) {
    if (R5) return lowFx ? r5Aurora(tm) : r5Blit(tm);
    const A = [
      ["#0A4658", 100, 40, 0],
      ["#0F6A66", 124, 28, 1.9],
      ["#2A2C86", 166, 22, 3.6],
    ];
    for (const [c, y0, th, ph] of A) {
      const f = (x) => y0 + Math.sin(x / 170 + tm * 0.5 + ph) * 34 + Math.sin(x / 71 + tm * 0.3 + ph * 2) * 9;
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, f(0));
      for (let x = 32; x <= VW + 32; x += 32) g.lineTo(x, f(x));
      for (let x = VW + 32; x >= 0; x -= 32) g.lineTo(x, f(x) + th + Math.sin(x / 113 + ph) * 12);
      g.fill();
    }
    const f = (x) => 122 + Math.sin(x / 170 + tm * 0.5 + 1.9) * 34 + Math.sin(x / 71 + tm * 0.3 + 3.8) * 9;
    g.fillStyle = "#17936F";
    g.beginPath();
    g.moveTo(0, f(0));
    for (let x = 32; x <= VW + 32; x += 32) g.lineTo(x, f(x));
    for (let x = VW + 32; x >= 0; x -= 32) g.lineTo(x, f(x) + 5);
    g.fill();
  }
  // ---- bližší kulisy (sc): stromy, domky, budovy, obláčky, kry, iglú, dílna, lucerna ----
  function bgTree(s, pal) {
    const u = s / 324,
      tier = (hw, a, b, d, col, half) => {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(0, a);
        g.lineTo(hw, b);
        g.quadraticCurveTo(hw * 0.75, b + d, hw * 0.5, b - d * 0.25);
        g.quadraticCurveTo(hw * 0.25, b + d * 1.1, 0, b);
        if (!half) {
          g.quadraticCurveTo(-hw * 0.25, b + d * 1.1, -hw * 0.5, b - d * 0.25);
          g.quadraticCurveTo(-hw * 0.75, b + d, -hw, b);
        }
        g.fill();
      };
    g.save();
    g.scale(u, u);
    g.translate(0, -324);
    g.fillStyle = pal[4];
    g.fillRect(-11, 280, 22, 44);
    g.fillStyle = pal[5];
    g.fillRect(-11, 280, 10, 44);
    for (const [a, b, w] of [
      [176, 292, 100],
      [112, 228, 84],
      [52, 160, 66],
      [0, 92, 46],
    ]) {
      tier(w, a, b, 12, pal[0], 0);
      tier(w, a, b, 12, pal[1], 1);
      tier(w * 0.5, a, a + (b - a) * 0.5, 11, pal[2], 0);
      tier(w * 0.5, a, a + (b - a) * 0.5, 11, pal[3], 1);
    }
    g.restore();
  }
  const bgWin = (x, y, w, h, c1, c2, fr) => {
    g.fillStyle = fr;
    g.fillRect(x - 2, y - 2, w + 4, h + 4);
    g.fillStyle = c1;
    g.fillRect(x, y, w, h);
    g.fillStyle = c2;
    g.fillRect(x + w / 2, y, w / 2, h);
    g.fillStyle = fr;
    g.fillRect(x + w / 2 - 1, y, 2, h);
    g.fillRect(x, y + h / 2 - 1, w, 2);
  };
  // chalupa se sedlovou střechou (vesnice); warm = Santova dílna
  function bgCot(w, h, i, warm) {
    const wall = warm ? "#4A1D5C" : ["#27297A", "#2C2470", "#1F2C74", "#2A2F86"][i % 4],
      sh = warm ? "#391448" : ["#1D1F62", "#211A58", "#17225C", "#20256C"][i % 4],
      sn = warm ? "#A898E6" : "#8E9CE6",
      sn2 = warm ? "#8A7AD4" : "#727FD2",
      dk = warm ? "#240A30" : "#12143F",
      rh = w * 0.46;
    // komín (schválně tmavý, ať se neplete s cihlovými komíny ve hře)
    g.fillStyle = dk;
    g.fillRect(w * 0.2, -h - rh * 0.86, w * 0.13, rh * 0.6);
    g.fillStyle = sn;
    g.beginPath();
    bgPill(w * 0.2 - 3, -h - rh * 0.86 - 5, w * 0.13 + 6, 7);
    g.fill();
    g.fillStyle = wall;
    g.fillRect(-w / 2, -h, w, h);
    g.fillStyle = sh;
    g.fillRect(w * 0.24, -h, w * 0.26, h);
    bgPoly(dk, [-w / 2 - 6, -h, 0, -h - rh, w / 2 + 6, -h]);
    bgPoly(sn, [-w / 2 - 11, -h + 4, 0, -h - rh - 6, w / 2 + 11, -h + 4, w / 2 + 3, -h + 4, 0, -h - rh + 8, -w / 2 - 3, -h + 4]);
    bgPoly(sn2, [0, -h - rh - 6, w / 2 + 11, -h + 4, w / 2 + 3, -h + 4, 0, -h - rh + 8]);
    g.fillStyle = sn;
    g.beginPath();
    bgPill(-w / 2 - 13, -h, 16, 8);
    g.fill();
    g.fillStyle = sn2;
    g.beginPath();
    bgPill(w / 2 - 3, -h, 16, 8);
    g.fill();
    const wy = -h * 0.74,
      wh = Math.round(h * 0.34),
      ww = Math.round(w * 0.2);
    bgWin(-w * 0.36, wy, ww, wh, "#FFD21F", "#FFAE2B", dk);
    if (i % 2 || warm) bgWin(w * 0.18, wy, ww, wh, "#FFD21F", "#FFAE2B", dk);
    g.fillStyle = dk;
    g.fillRect(-w * 0.09, -h * 0.5, w * 0.19, h * 0.5);
    g.fillStyle = warm ? "#0E7F4C" : "#3A2A6E";
    g.fillRect(-w * 0.07, -h * 0.47, w * 0.15, h * 0.47);
    g.fillStyle = "#FFD21F";
    g.fillRect(w * 0.03, -h * 0.26, 3, 3);
    if (warm) {
      // štítové okno a věnec
      g.fillStyle = "#FFD21F";
      g.fillRect(-5, -h - rh * 0.36 - 6, 10, 11);
      g.fillStyle = "#FFAE2B";
      g.fillRect(0, -h - rh * 0.36 - 6, 5, 11);
      g.fillStyle = "#0E7F4C";
      g.beginPath();
      g.arc(0, -h * 0.62, 5, 0, 7);
      g.fill();
      g.fillStyle = "#F0303A";
      g.fillRect(-1.5, -h * 0.62 + 3, 3, 3);
    }
  }
  // patrový dům s rovnou střechou (předměstí)
  function bgSub(w, h, i) {
    const P = BGNEAR;
    g.fillStyle = ["#141F66", "#1A1C60", "#10245E", "#1C2470"][i % 4];
    g.fillRect(-w / 2, -h, w, h);
    g.fillStyle = P.b;
    g.fillRect(w / 2 - w * 0.24, -h, w * 0.24, h);
    g.fillStyle = P.s;
    g.fillRect(-w / 2 - 4, -h - 5, w + 8, 6);
    g.fillRect(-w * 0.3, -h - 20, w * 0.16, 16);
    g.fillStyle = P.sn;
    g.beginPath();
    bgPill(-w / 2 - 6, -h - 10, w + 12, 7);
    bgPill(-w * 0.3 - 3, -h - 24, w * 0.16 + 6, 6);
    g.fill();
    const nc = Math.max(2, Math.floor(w / 26)),
      nr = h > 74 ? 2 : 1,
      st2 = (w - 16) / nc;
    for (let a = 0; a < nc; a++)
      for (let b = 0; b < nr; b++) {
        const on = (i * 5 + a * 7 + b * 3) % 3 !== 0,
          x = -w / 2 + 8 + a * st2 + (st2 - 12) / 2,
          y = -h + 12 + b * 30;
        if (b === nr - 1 && a === (i % nc)) continue;
        if (on) bgWin(x, y, 12, 14, "#FFD21F", "#FFAE2B", P.s);
        else {
          g.fillStyle = P.s;
          g.fillRect(x - 2, y - 2, 16, 18);
          g.fillStyle = P.w0;
          g.fillRect(x, y, 12, 14);
        }
      }
    const dx = -w / 2 + 8 + (i % nc) * st2 + (st2 - 14) / 2;
    g.fillStyle = P.s;
    g.fillRect(dx, -26, 14, 26);
    g.fillStyle = "#24389A";
    g.fillRect(dx + 2, -24, 10, 24);
  }
  function bgPuff(s, i, pal) {
    const a = [0.55, 0.7, 0.62, 0.5, 0.74, 0.58][i % 6],
      b = [0.42, 0.5, 0.36, 0.56, 0.4, 0.48][(i + 2) % 6];
    g.fillStyle = pal[0];
    g.beginPath();
    bgPill(-s * 1.3, -s * 0.5, s * 2.6, s * 0.5);
    g.arc(-s * 0.45, -s * 0.5, s * a * 0.62, 0, 7);
    g.moveTo(s * 0.9, -s * 0.52);
    g.arc(s * 0.36, -s * 0.52, s * b, 0, 7);
    g.fill();
    g.fillStyle = pal[1];
    g.beginPath();
    bgPill(-s * 0.5, -s * 0.24, s * 1.8, s * 0.24);
    g.fill();
  }
  function bgIgloo(s) {
    g.fillStyle = "#4C92C4";
    g.beginPath();
    g.arc(0, 0, s, Math.PI, 0);
    g.fill();
    g.fillStyle = "#3A7CB0";
    g.beginPath();
    g.moveTo(0, -s);
    g.arc(0, 0, s, -Math.PI / 2, 0);
    g.lineTo(0, 0);
    g.fill();
    g.fillStyle = "#2A6898";
    for (let k = 1; k < 3; k++) g.fillRect(-s * Math.cos(k * 0.5), -s * Math.sin(k * 0.5) - 1, 2 * s * Math.cos(k * 0.5), 2);
    g.fillStyle = "#3A7CB0";
    g.beginPath();
    g.arc(-s * 0.5, 0, s * 0.36, Math.PI, 0);
    g.fill();
    g.fillStyle = "#06203A";
    g.beginPath();
    g.arc(-s * 0.5, 0, s * 0.25, Math.PI, 0);
    g.fill();
    g.fillStyle = "#FFAE2B";
    g.beginPath();
    g.arc(-s * 0.5, 0, s * 0.13, Math.PI, 0);
    g.fill();
  }
  function bgLantern(s) {
    g.fillStyle = "#240A30";
    g.fillRect(-2, -s, 4, s);
    g.fillRect(-7, -s - 3, 14, 3);
    g.fillRect(-6, -s - 17, 12, 3);
    g.fillStyle = "#FFD21F";
    g.fillRect(-5, -s - 14, 10, 11);
    g.fillStyle = "#FFAE2B";
    g.fillRect(0, -s - 14, 5, 11);
    g.fillStyle = "#A898E6";
    g.beginPath();
    bgPill(-8, -s - 22, 16, 6);
    g.fill();
  }
  // vyplnění kulis podle úseku
  function fillSc() {
    const bgx = dist * 0.35,
      z = PR.on ? prScZ() : zi,
      k = WL[z].sc,
      rr = Math.random,
      id = () => Math.floor(rr() * 999);
    while (scEdge - bgx < VW + 160) {
      const r = rr();
      let o, gap;
      if (k === "forest") ((o = { k: "t", s: r < 0.3 ? 118 + rr() * 44 : 62 + rr() * 44 }), (gap = 84 + rr() * 90));
      else if (k === "village")
        r < 0.62 ? ((o = { k: "h", w: 64 + rr() * 34, h: 42 + rr() * 20, i: id() }), (gap = 140 + rr() * 80)) : ((o = { k: "t", s: 64 + rr() * 60 }), (gap = 84 + rr() * 30));
      else if (k === "blizzard") ((o = { k: "t", s: 62 + rr() * 70 }), (gap = 220 + rr() * 140));
      else if (k === "suburb")
        r < 0.58 ? ((o = { k: "sh", w: 76 + rr() * 40, h: 54 + rr() * 38, i: id() }), (gap = o.w + 34 + rr() * 60)) : ((o = { k: "t", s: 56 + rr() * 46 }), (gap = 84 + rr() * 30));
      else if (k === "center") ((o = { k: "tw", w: 60 + rr() * 50, h: 104 + rr() * 100, i: id(), t: rr() }), (gap = o.w + 10 + rr() * 60));
      else if (k === "tower") ((o = { k: "tw", w: 58 + rr() * 50, h: 140 + rr() * 150, i: id(), t: rr() }), (gap = o.w + 8 + rr() * 50));
      else if (k === "clouds") ((o = { k: "c", s: 34 + rr() * 40, i: id() }), (gap = 150 + rr() * 160));
      else if (k === "storm") ((o = { k: "c", s: 40 + rr() * 50, i: id() }), (gap = 120 + rr() * 130));
      else if (k === "starry") ((o = { k: "c", s: 30 + rr() * 36, i: id() }), (gap = 200 + rr() * 180));
      else if (k === "floes" || k === "aurora")
        r < (k === "floes" ? 0.72 : 0.6)
          ? ((o = { k: "bg", w: 110 + rr() * 110, h: 46 + rr() * 70, i: id() }), (gap = o.w * 0.9 + rr() * 110))
          : ((o = { k: "ig", s: 24 + rr() * 14 }), (gap = 150 + rr() * 60));
      else
        r < 0.3
          ? ((o = { k: "w", w: 104 + rr() * 40, h: 60 + rr() * 22, i: id() }), (gap = 190 + rr() * 80))
          : r < 0.52
            ? ((o = { k: "p", s: 44 + rr() * 22 }), (gap = 90 + rr() * 60))
            : ((o = { k: "t", s: 64 + rr() * 66 }), (gap = 120 + rr() * 80));
      o.wx = scEdge;
      o.z = z;
      sc.push(o);
      scEdge += gap;
    }
    sc = sc.filter((o) => o.wx - bgx > -200);
  }
  function drawSc(o, x) {
    R3.sc = 1;
    try {
      rokAs(R3.z[o.z || 0], () => drawSc0(o, x));
    } finally {
      R3.sc = 0;
    }
  }
  function drawSc0(o, x) {
    if (x < -200 || x > W + 200) return;
    const k = o.k,
      z = o.z || 0,
      T = BGT[z] || BGT[0];
    if (k === "t") {
      const s = Math.round(o.s / 4) * 4,
        pal = T.tp || BGT[0].tp;
      spr("t" + s + "_" + (T.tp ? z : 0), x, 490, s * 0.64 + 4, s + 6, s * 0.32 + 2, s + 2, () => bgTree(s, pal));
    } else if (k === "h") {
      const w = q4(o.w),
        h = q4(o.h);
      spr("h" + w + "_" + h + "_" + (o.i % 4), x, 490, w + 34, h + w * 0.5 + 16, w / 2 + 17, h + w * 0.5 + 12, r4Tint(() => bgCot(w, h, o.i, 0)));
    } else if (k === "sh") {
      const w = q4(o.w),
        h = q4(o.h);
      spr("sh" + w + "_" + h + "_" + (o.i % 12), x, 490, w + 16, h + 30, w / 2 + 8, h + 26, r4Tint(() => bgSub(w, h, o.i % 12)));
    } else if (k === "tw") {
      const w = Math.round(o.w / 8) * 8,
        h = Math.round(o.h / 16) * 16,
        t = Math.floor((o.t || 0) * 8) / 8 + 0.01;
      spr("tw" + w + "_" + h + "_" + (o.i % 16) + "_" + t, x, 490, w + 4, h + 64, w / 2 + 2, h + 62, () => bgBld(-w / 2, 0, w, h, t, o.i % 16, BGNEAR, 1.5, 1));
      if (!lowFx && t >= 0.36 && t < 0.5 && Math.floor(flame * 1.5 + o.i) % 2) {
        g.fillStyle = "#C81C28";
        g.fillRect(x - 2, 490 - h - 37, 4, 4);
      }
    } else if (k === "c") {
      const s = Math.round(o.s / 4) * 4;
      spr("c" + s + "_" + (o.i % 6) + "_" + z, x, 458, s * 2.7, s * 1.3, s * 1.35, s * 1.25, () => bgPuff(s, o.i % 6, T.pf || BGT[6].pf));
    } else if (k === "bg") {
      const w = q4(o.w),
        h = q4(o.h);
      spr("bg" + w + "_" + h + "_" + (o.i % 3), x, 490, w + 4, h + 4, w / 2 + 2, h + 2, () => bgBerg(-w / 2, 0, w, h, R4 ? ["#35536F", "#263F59", "#6A8CA8"] : R5 ? ["#276C88", "#1B526C", "#5C9FB8"] : R2 ? ["#5D4E92", "#483C7A", "#A08AC4"] : R6 ? ["#A88E7E", "#886E60", "#D6C4B0"] : R7 ? ["#262C74", "#1A1E58", "#5A60B0"] : ["#3684BC", "#22649C", "#74B8E0"], (o.i % 3) / 2));
    } else if (k === "ig") {
      const s = Math.round(o.s / 2) * 2;
      spr("ig" + s, x, 490, s * 2 + 4, s + 4, s + 2, s + 2, r4Tint(() => bgIgloo(s)));
    } else if (k === "w") {
      // ve finále doma uvolni místo pro Krampuse, skřítky a sobí spřežení
      if (HF && (st === "home" || st === "ynew") && Math.abs(x - homeX() + 230) < 240) return;
      const w = q4(o.w),
        h = q4(o.h);
      spr("w" + w + "_" + h, x, 490, w + 34, h + w * 0.5 + 16, w / 2 + 17, h + w * 0.5 + 12, r4Tint(() => bgCot(w, h, 1, 1)));
      if (!lowFx) {
        // blikající světýlka pod okapem
        const C = ["#FFD21F", "#F0303A", "#1FBF74", "#3D8BFF"],
          ph = Math.floor(flame * 2 + o.i) % 4;
        for (let k2 = 0; k2 < 7; k2++) {
          if ((k2 + ph) % 4 === 3) continue;
          g.fillStyle = C[k2 % 4];
          g.fillRect(x - w / 2 + (k2 * w) / 6 - 2, 490 - h + 2 + (k2 % 2) * 3, 3.5, 3.5);
        }
      }
    } else if (k === "p") {
      const s = Math.round(o.s / 2) * 2;
      spr("p" + s, x, 490, 20, s + 26, 10, s + 24, r4Tint(() => bgLantern(s), 0.3));
    }
  }
  function drawWorldBack() {
    const L = wl(),
      bgx = dist * 0.35;
    BG.fr++;
    rokFr();
    skyFill();
    if (!lowFx) bgSkyFx(L);
    if (fx.aur > 0.02) {
      g.globalAlpha = Math.min(1, fx.aur);
      rokAs(R3.c > 0 ? 5 : R3.yr, () => (lowFx ? aurLow(0) : bgAurora(flame))); // K60: i v přechodu do kola 5 a z něj záře roku 5
      g.globalAlpha = 1;
    }
    if (BOD2 === 2) bod2Sky(); // BOD2-NÁVRH
    if (lowFx && R7) spr("st7", 0, 0, VW, 400, 0, 0, () => bgStars(g, 1.5)); // K80: úsporná Hvězdná cesta má aspoň stojící hvězdy (jeden obrázek)
    const mA = (1 - (0.7 - 0.5 * R3.c) * fx.fog - fx.storm * 0.85);
    if (R2) r2Sky();
    if (PR.on) {
      prBack(mA);
      if (R3.b > 0) r4Snow();
      return;
    }
    prPre();
    if (R4 || mA > 0.05) moonSpr(L, R4 ? r4Moon() : mA);
    if (R4) r4Sky();
    // vrstvy úseku; při změně úseku se stará a nová sada 2,5 s prolínají
    if (BG.z !== zi) {
      BG.p = st === "play" && t > 0.5 ? BG.z : -1; // na začátku letu a v menu hned, bez prolínání
      BG.z = zi;
      BG.t0 = flame;
    }
    let mix = BG.p < 0 ? 1 : (flame - BG.t0) / 2.5;
    if (mix >= 1 || mix < 0) {
      mix = 1;
      BG.p = -1;
    }
    if (BG.p >= 0) bgLayers(BG.p, 1);
    bgLayers(BG.z, mix);
    for (const o of sc) drawSc(o, o.wx - bgx);
    if (R4) r4Snow();
    csWipeBack(); // konec lesa: zprava přijíždí město
    // úklid pruhů, které se dlouho nekreslily (jiný úsek, jiná velikost okna)
    if (BG.fr % 240 === 0) for (const [k, e] of BGC) if (BG.fr - e.u > 600) BGC.delete(k);
  }
  // ---- drobnosti u země (plot, pařez, cedule…): jedou stejně rychle jako země ----
  const BGD = {
    fence() {
      g.fillStyle = "#3E2619";
      g.fillRect(0, -26, 112, 5);
      g.fillRect(0, -14, 112, 5);
      for (const x of [6, 40, 74, 104]) {
        g.fillStyle = "#6B4630";
        g.fillRect(x, -35, 9, 37);
        g.fillStyle = "#3E2619";
        g.fillRect(x + 5, -35, 4, 37);
      }
      g.fillStyle = "#FFFFFF";
      g.beginPath();
      for (const x of [6, 40, 74, 104]) bgPill(x - 2, -40, 13, 7);
      bgPill(17, -30, 21, 5);
      bgPill(52, -30, 19, 5);
      g.fill();
    },
    stump() {
      g.fillStyle = "#6B4630";
      g.fillRect(-17, -20, 34, 24);
      g.fillStyle = "#3E2619";
      g.fillRect(4, -20, 13, 24);
      g.fillStyle = "#FFFFFF";
      g.beginPath();
      g.ellipse(0, -20, 20, 7.5, 0, 0, 7);
      g.fill();
      g.fillStyle = "#D5E2FF";
      g.beginPath();
      g.ellipse(0, -20, 20, 7.5, 0, -Math.PI / 2, Math.PI / 2);
      g.fill();
    },
    sign() {
      g.fillStyle = "#6B4630";
      g.fillRect(-3, -40, 6, 44);
      g.fillStyle = "#3E2619";
      g.fillRect(0, -40, 3, 44);
      bgPoly("#6B4630", [-20, -38, 14, -38, 23, -30, 14, -22, -20, -22]);
      bgPoly("#3E2619", [-20, -26, 18, -26, 14, -22, -20, -22]);
      g.fillStyle = "#FFFFFF";
      g.beginPath();
      bgPill(-22, -42, 38, 6);
      g.fill();
    },
    rock() {
      bgPoly("#5F7DD0", [-20, 2, -15, -12, -3, -18, 12, -13, 20, 2]);
      bgPoly("#4660B8", [-3, -18, 12, -13, 20, 2, 4, 2]);
      bgPoly("#FFFFFF", [-15, -12, -3, -18, 12, -13, 8, -10, 1, -13, -6, -9, -11, -11]);
    },
    bush() {
      g.fillStyle = "#0E4A63";
      g.beginPath();
      g.arc(-9, -4, 11, 0, 7);
      g.arc(7, -7, 13, 0, 7);
      g.fill();
      g.fillStyle = "#FFFFFF";
      g.beginPath();
      g.arc(-9, -9, 8, Math.PI, 0);
      g.arc(7, -13, 9.5, Math.PI, 0);
      g.fill();
    },
    bench() {
      g.fillStyle = "#070E3A";
      g.fillRect(-22, -12, 4, 14);
      g.fillRect(18, -12, 4, 14);
      g.fillRect(-22, -26, 4, 12);
      g.fillRect(18, -26, 4, 12);
      g.fillStyle = "#24389A";
      g.fillRect(-26, -14, 52, 4);
      g.fillRect(-26, -25, 52, 4);
      g.fillStyle = "#FFFFFF";
      g.beginPath();
      bgPill(-27, -18, 54, 5);
      bgPill(-27, -29, 54, 5);
      g.fill();
    },
    pile() {
      g.fillStyle = "#FFFFFF";
      g.beginPath();
      g.ellipse(0, 2, 34, 15, 0, Math.PI, 0);
      g.fill();
      g.fillStyle = "#D5E2FF";
      g.beginPath();
      g.ellipse(10, 2, 20, 8, 0, Math.PI, 0);
      g.fill();
    },
    bin() {
      g.fillStyle = "#16246E";
      g.fillRect(-8, -22, 16, 24);
      g.fillStyle = "#070E3A";
      g.fillRect(2, -22, 6, 24);
      g.fillStyle = "#FFFFFF";
      g.beginPath();
      bgPill(-10, -27, 20, 7);
      g.fill();
    },
    ice() {
      bgPoly("#9BD8F2", [-22, 2, -16, -15, -2, -21, 9, -9, 22, -12, 26, 2]);
      bgPoly("#6FCBF5", [-2, -21, 9, -9, 22, -12, 26, 2, 4, 2]);
      bgPoly("#FFFFFF", [-16, -15, -2, -21, 9, -9, 3, -10, -3, -15, -12, -11]);
    },
    peng() {
      g.fillStyle = "#06203A";
      g.beginPath();
      g.ellipse(0, -11, 8, 12, 0, 0, 7);
      g.fill();
      g.fillStyle = "#FFFFFF";
      g.beginPath();
      g.ellipse(1.5, -9, 5, 8.5, 0, 0, 7);
      g.fill();
      bgPoly("#FFAE2B", [5, -17, 12, -15, 5, -13]);
      g.fillStyle = "#FFAE2B";
      g.fillRect(-5, -1, 5, 3);
      g.fillRect(2, -1, 5, 3);
      g.fillStyle = "#06203A";
      g.fillRect(2, -19, 2, 2);
    },
    hole() {
      g.fillStyle = "#2B86CC";
      g.beginPath();
      g.ellipse(0, 6, 18, 5, 0, 0, 7);
      g.fill();
      g.fillStyle = "#06203A";
      g.fillRect(16, -26, 2, 30);
      // K50: lucerna na háku
      g.fillRect(16, -26, 11, 2);
      g.fillRect(24, -24, 2, 3);
      g.fillRect(20, -21, 10, 3);
      g.fillRect(20, -8, 10, 2);
      g.fillStyle = "#FFD21F";
      g.fillRect(21, -18, 8, 10);
      g.fillStyle = "#FFF1C2";
      g.fillRect(23.5, -16, 3, 6);
    },
  };
  const BGDL = {
    snow: ["fence", 150, "stump", 640, "bush", 980, "sign", 1420, "rock", 1800, "fence", 2260, "bush", 2700, "stump", 3080],
    street: ["bench", 220, "pile", 700, "bin", 1040, "pile", 1620, "bench", 2100, "bin", 2640, "pile", 3000],
    ice: ["ice", 200, "peng", 620, "hole", 1100, "ice", 1500, "peng", 1560, "ice", 2200, "hole", 2760, "peng", 3100],
  };
  const BGDS = { fence: [118, 46, 2, 41], stump: [44, 34, 22, 29], sign: [48, 50, 23, 44], rock: [44, 24, 22, 20], bush: [46, 28, 22, 24], bench: [58, 34, 29, 30], pile: [72, 20, 36, 16], bin: [24, 32, 12, 28], ice: [52, 26, 24, 22], peng: [24, 28, 10, 24], hole: [52, 40, 20, 28] };
  // ---- země podle typu ----
  function drawGround() {
    const gt = wl().gr,
      T = BGT[zi] || BGT[0],
      px = PX + (st === "dead" ? dx : 0),
      hh = Math.max(0, Math.min(1, (GROUND - y) / 420));
    if (gt === "cloud") {
      g.fillStyle = T.gc ? T.gc[1] : "#D5E2FF";
      g.fillRect(0, GROUND + 12, W, H - GROUND);
    } else {
      const ice = gt === "ice",
        str = gt === "street",
        [c1, c2, c3] = ice ? R3.G.ice : R3.G.snow;
      g.fillStyle = c1;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, GROUND + 1 + Math.sin((x + dist) / 70) * 4 + Math.sin((x + dist) / 23) * 1.5);
      g.lineTo(W + 20, H);
      g.fill();
      if (str) {
        g.fillStyle = R3.G.str[0];
        g.fillRect(0, GROUND + 19, W, 5);
        g.fillStyle = R3.G.str[1];
        g.fillRect(0, GROUND + 24, W, 4);
        g.fillStyle = R3.G.str[2];
        g.fillRect(0, GROUND + 28, W, H - GROUND - 28);
        g.fillStyle = "#FFD21F";
        g.beginPath();
        for (let i = 0; i < 9; i++) g.rect(((((i * 130 - dist) % 1170) + 1170) % 1170) - 60, GROUND + 43, 56, 5);
        g.fill();
      } else {
        g.fillStyle = c2;
        g.beginPath();
        g.moveTo(0, H);
        for (let x = 0; x <= W + 40; x += 40) g.lineTo(x, GROUND + 30 + Math.sin((x + dist) / 120) * 5 + Math.sin((x + dist) / 47) * 2);
        g.lineTo(W + 40, H);
        g.fill();
      }
      if (!lowFx) {
        if (!str) {
          g.fillStyle = c2;
          g.beginPath();
          for (let i = 0; i < 7; i++) {
            const x = ((((i * 197 - dist) % 1379) + 1379) % 1379) - 110;
            bgPill(x, GROUND + 11 + (i % 3) * 4, 54 + (i % 4) * 16, 5);
          }
          g.fill();
          g.fillStyle = c3;
          g.beginPath();
          for (let i = 0; i < 6; i++) {
            const x = ((((i * 241 - dist) % 1446) + 1446) % 1446) - 110;
            bgPill(x, GROUND + 38 + (i % 3) * 7, 46 + (i % 3) * 20, 4);
          }
          g.fill();
        }
        const D = BGDL[gt] || BGDL.snow;
        for (let i = 0; i < D.length; i += 2) {
          const x = ((((D[i + 1] - dist) % 3400) + 3400) % 3400) - 200;
          if (x > W + 20 || (PR.on && !prDeco(x, gt))) continue;
          const d = BGDS[D[i]],
            yy = GROUND + 7 + Math.sin((x + d[0] / 2 - d[2] + dist) / 70) * 4;
          R3.sc = 1;
          rokAs(PR.on ? R3.z[x > PR.m ? PR.z1 : PR.z0] : R3.yr, () => spr("gd" + D[i], x, yy, d[0], d[1], d[2], d[3], BGD[D[i]]));
          R3.sc = 0;
        }
      }
    }
    if (gt !== "cloud") {
      g.fillStyle = gt === "ice" ? R3.G.ice[1] : R3.G.snow[1];
      g.beginPath();
      g.ellipse(px, GROUND + 7, 24 - hh * 12, 5 - hh * 2.5, 0, 0, 7);
      g.fill();
    }
  }
  // moře oblaků v popředí (zakryje paty komínů nad mraky)
  function drawCloudSea() {
    if (PR.on) return prSea();
    if (fx.cl <= 0.02) return;
    const T = BGT[zi] && BGT[zi].gc ? BGT[zi] : BGT[6];
    g.globalAlpha = Math.min(1, fx.cl);
    for (let k = 0; k < 2; k++) {
      g.fillStyle = T.gc[1 - k];
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const x = ((((i * 83 + k * 41 - dist) % 1328) + 1328) % 1328) - 90,
          r = (k ? 30 : 36) + ((i * 7 + k * 3) % 4) * 6,
          yy = GROUND + (k ? 34 : 16) + (i % 3) * 5;
        g.moveTo(x + r, yy);
        g.arc(x, yy, r, 0, 7);
      }
      g.fill();
      if (k) g.fillRect(0, GROUND + 40, W, H - GROUND - 40);
    }
    g.globalAlpha = 1;
  }
  // vánice: pruhy větru přes obraz (mlhu nahrazují tlumené barvy vrstev úseku)
  function bgFogFront() {
    if (fx.fog <= 0.02 || lowFx) return;
    g.globalAlpha = Math.min(1, fx.fog) * 0.5;
    g.fillStyle = "#FFFFFF";
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const x = ((((i * 137 - flame * 900) % 1100) + 1100) % 1100) - 80;
      bgPill(x, (i * 83) % 470, 50 + (i % 3) * 20, 3);
    }
    g.fill();
    g.globalAlpha = 1;
  }
