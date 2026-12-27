  // ===================== ARKÁDA – HERNÍ VRSTVA: překážky, střely, dárky, bonusy =====================
  // Plné barvy, čisté tvary, tvrdý tmavý stín vpravo dolů (odděluje hru od kulis). Žádné gradienty ani záře
  // každý snímek; neměnné tvary se předkreslí (akSpr). Zásahy se nemění: úsečka o.len pod úhlem o.a, tloušťka thr.
  const AK = {
    sh: "#050D2E",
    w: "#FFFFFF",
    ws: "#D5E2FF",
    wl: "#A9BEF0",
    br: "#C9432B",
    brd: "#9C2A1B",
    brdd: "#7C1F14",
    brl: "#E0593D",
    i1: "#D4F5FF",
    i2: "#6FCBF5",
    i3: "#2B86CC",
    r: "#F0303A",
    rd: "#C81C28",
    rdd: "#A3121E",
    y: "#FFD21F",
    yd: "#F2B400",
    ydd: "#C28400",
    b: "#3D8BFF",
    bd: "#2364D6",
    gr: "#1FBF74",
    grd: "#11965A",
    nv: "#12276A",
    nv2: "#27439A",
    or: "#FF8A1F",
    sm: "#6E8CDB",
  };
  // dárky podle kapitoly: [krabice, stín krabice, stuha]
  const AKGP = [
    [
      [AK.r, AK.rd, AK.y],
      [AK.b, AK.bd, AK.w],
      [AK.gr, AK.grd, AK.y],
    ],
    [
      ["#F0409A", "#C2247A", AK.w],
      ["#19C3E6", "#0E97B8", AK.y],
      ["#8FD92A", "#69AD12", AK.w],
    ],
    [
      ["#FF6B5E", "#D9463B", AK.w],
      [AK.b, AK.bd, AK.y],
      [AK.gr, AK.grd, AK.w],
    ],
    [
      [AK.w, AK.ws, AK.r],
      [AK.w, AK.ws, AK.b],
      [AK.w, AK.ws, AK.gr],
    ],
  ];
  // ---- předkreslené obrázky herní vrstvy (vlastní zásoba, nezávislá na kulisách). sh = posun tvrdého stínu
  const AKS = new Map();
  let akSK = 0;
  function akSpr(key, x, y, w, h, ax, ay, fn, sh) {
    const S = Math.round(K * CAM.z * 1000) / 1000;
    if (akSK !== S) {
      AKS.clear();
      akSK = S;
    }
    let c = AKS.get(key);
    if (!c) {
      if (AKS.size > 420) AKS.clear();
      const mk = () => {
        const q = document.createElement("canvas");
        q.width = Math.max(1, Math.ceil(w * S));
        q.height = Math.max(1, Math.ceil(h * S));
        return q;
      };
      c = mk();
      const x2 = c.getContext("2d");
      x2.setTransform(S, 0, 0, S, 0, 0);
      x2.translate(ax, ay);
      const g0 = g;
      g = x2;
      try {
        fn();
      } finally {
        g = g0;
      }
      if (sh) {
        // stín = stejná silueta, jednobarevná, posunutá vpravo dolů
        const c2 = mk(),
          x3 = c2.getContext("2d"),
          d = Math.round(sh * S);
        x3.drawImage(c, d, d);
        x3.globalCompositeOperation = "source-in";
        x3.fillStyle = AK.sh;
        x3.fillRect(0, 0, c2.width, c2.height);
        x3.globalCompositeOperation = "source-over";
        x3.drawImage(c, 0, 0);
        c = c2;
      }
      AKS.set(key, c);
    }
    const m = g.getTransform();
    if (m.b === 0 && m.c === 0 && Math.abs(m.a - S) < 0.002 && Math.abs(m.d - S) < 0.002) {
      // běžný případ: 1:1 v pixelech zařízení
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(c, Math.round(m.a * (x - ax) + m.e), Math.round(m.d * (y - ay) + m.f));
      g.setTransform(m);
    } else g.drawImage(c, x - ax, y - ay, w, h);
  }
  // stálá „náhoda“ ze semínka (tvar se nemění snímek od snímku)
  function akRnd(seed) {
    let s = (seed * 7919 + 104729) % 233280;
    return () => (s = (s * 9301 + 49297) % 233280) / 233280;
  }
  function akPoly(c, pts) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.fill();
  }
  function akRR(c, x, y, w, h, r) {
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }
  function akDot(c, x, y, r) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  // čtyřcípá hvězdička
  function akStar(c, x, y, r) {
    const q = r * 0.28;
    akPoly(c, [x, y - r, x + q, y - q, x + r, y, x + q, y + q, x, y + r, x - q, y + q, x - r, y, x - q, y - q]);
  }
  // ---- K92: VZHLED PŘEKÁŽEK PODLE ROKU (lk = vzhled území: 0 noc, 2 Soumrak … 7 Hvězdná cesta). Mění se JEN kresba, zásahy ne.
  // Roky 2–5 = posun barev (akMap: ledově modré a cihlové odstíny; fialové bouřkové sloupy a věže z K43 / K64 zůstávají), rok 6 cukroví, rok 7 krystaly a meteory.
  // Předkreslené obrázky: barvy převádí plátno samo (akV, klíč obrázku nese vzhled). Kreslené přímo (trámy): na chvíli vyměněná sada AK (akSw).
  const AK0 = { ...AK },
    AKM = {},
    AKVS = {};
  const AKR = {
    // [odstín 0–360, sytost, světlost] → nové, nebo nic
    2: (h, s, l, B, C) => (B ? [h + 34, s * 0.92, l] : C ? [h - 18, s, l + 0.02] : 0),
    3: (h, s, l, B, C) => (B ? [h - 24, s, l * 0.96] : C ? [h + 10, s, l + 0.05] : 0),
    4: (h, s, l, B, C) => (B ? [h - 10, s * 0.45, l * 0.95 + 0.04] : C ? [h, s * 0.7, l * 0.9] : h >= 65 && h < 170 ? [h, s * 0.7, l] : 0),
    5: (h, s, l, B, C) => (B ? [h - 48, s * 0.95, l] : C ? [h - 14, s, l] : 0),
    6: (h, s, l, B, C) => (B ? [32, s * 0.9, l * 0.72 + 0.27] : C || (h < 34 && s > 0.3 && s < 0.8) ? [24, 0.58, l * 0.9 + 0.03] : 0),
    7: (h, s, l, B, C) => (B ? [h + (h < 235 ? 48 : 12), s, l] : C || (h >= 15 && h < 48 && s > 0.3 && s < 0.8) ? [252, 0.7, l * 0.9 + 0.2] : h >= 290 && h < 338 && s > 0.3 ? [h - 70, s, l] : h >= 35 && h < 62 && s > 0.7 ? [190, 0.95, Math.min(0.9, l + 0.12)] : h >= 20 && h < 35 && s > 0.8 ? [246, 0.85, l + 0.08] : 0),
  };
  const akLkOf = (x) => (PR.on ? R3.z[x > PR.m ? PR.z1 : PR.z0] : R3.yr);
  function akMap(lk, c) {
    const R = AKR[lk];
    if (!R || typeof c !== "string" || c[0] !== "#" || c.length !== 7 || c === AK0.sh) return c;
    const M = AKM[lk] || (AKM[lk] = {});
    if (M[c]) return M[c];
    const [r, v, b] = bgRgb(c).map((x) => x / 255),
      mx = Math.max(r, v, b),
      mn = Math.min(r, v, b),
      d = mx - mn,
      l = (mx + mn) / 2,
      s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    let h = !d ? 0 : mx === r ? ((v - b) / d) % 6 : mx === v ? (b - r) / d + 2 : (r - v) / d + 4;
    h = (h * 60 + 360) % 360;
    const q = R(h, s, l, h >= 170 && h < (lk > 5 ? 262 : 235) && s > 0.12, (h < 22 || h >= 338) && s > 0.3 && s < 0.8);
    if (!q) return (M[c] = c);
    const H = (((q[0] % 360) + 360) % 360) / 60,
      S = Math.max(0, Math.min(1, q[1])),
      L = Math.max(0, Math.min(1, q[2])),
      C = (1 - Math.abs(2 * L - 1)) * S,
      X = C * (1 - Math.abs((H % 2) - 1)),
      m = L - C / 2,
      p = H < 1 ? [C, X, 0] : H < 2 ? [X, C, 0] : H < 3 ? [0, C, X] : H < 4 ? [0, X, C] : H < 5 ? [X, 0, C] : [C, 0, X];
    return (M[c] = hx(p.map((x) => (x + m) * 255)).toUpperCase());
  }
  // obrázek ve vzhledu lk: všechny výplně a tahy na právě kresleném plátně projdou akMap; akRaw = barvy psané rovnou pro tento vzhled
  const AKFS = ["fillStyle", "strokeStyle"].map((k) => [k, Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, k)]);
  let akRawN = 0;
  function akV(lk, fn) {
    if (!AKR[lk]) return fn();
    const x = g;
    for (const [k, D] of AKFS) Object.defineProperty(x, k, { configurable: true, get: () => D.get.call(x), set: (c) => D.set.call(x, akRawN ? c : akMap(lk, c)) });
    return fn();
  }
  function akRaw(fn) {
    akRawN++;
    try {
      return fn();
    } finally {
      akRawN--;
    }
  }
  // přímá kresba ve vzhledu lk: sada AK přepočítaná přes akMap, po kresbě zpět
  function akSw(lk, fn) {
    if (!AKR[lk]) return fn();
    const V = AKVS[lk] || (AKVS[lk] = Object.fromEntries(Object.keys(AK0).map((k) => [k, akMap(lk, AK0[k])])));
    Object.assign(AK, V);
    try {
      return fn();
    } finally {
      Object.assign(AK, AK0);
    }
  }
  const akVK = (lk) => (AKR[lk] ? "v" + lk : "");
  // sněhová čepice: bílá, zespodu modravý stín, nahoře dva hrbolky (fl = zrcadlově)
  function akCap(x0, x1, yt, h, fl) {
    const w = x1 - x0;
    akRR(AK.ws, x0, yt + 3, w, h, 6);
    g.fillStyle = AK.w;
    g.beginPath();
    g.roundRect(x0, yt, w, h - 1, 6);
    g.arc(x0 + w * (fl ? 0.7 : 0.3), yt + 3, h * 0.5, Math.PI, 0);
    g.arc(x0 + w * (fl ? 0.36 : 0.66), yt + 2, h * 0.62, Math.PI, 0);
    g.fill();
  }
  // spáry zdiva (vodorovné a střídavě svislé)
  function akBricks(c, x0, y0, w, y1, rh, cw) {
    g.fillStyle = c;
    let r = 0;
    for (let yy = y0 + rh; yy < y1; yy += rh, r++) {
      g.fillRect(x0, yy - 1, w, 2);
      for (let xx = x0 + (r % 2 ? cw / 2 : cw); xx < x0 + w - 2; xx += cw) g.fillRect(xx - 1, yy - rh, 2, rh);
    }
  }
  // ---- průduch komína (střed x = 0, vršek top, spodek bot). Typy se liší materiálem, límcem a odstínem, vršek je
  // u všech rovný a ve stejné výšce (dosednutí se nemění):
  // 0 červené cihly s límcem, 1 hnědé cihly s dvojitým stupňovitým límcem, 2 pískovcové kvádry s deskou,
  // 3 plechová roura s talířem, 4 tmavší cihly s bíle natřeným pruhem
  const AKFC = [
    [AK.br, AK.brd, AK.brdd, AK.brl, "#B03522"],
    ["#B9582F", "#8C3C1C", "#6B2A12", "#D07446", "#9C4623"],
    ["#DDA468", "#AD7742", "#8A5A2E", "#EFC592", "#C08A50"],
    ["#AEBBEA", "#6F82CC", "#4E60A8", "#DCE4FB", "#8FA0DC"],
    ["#C4503A", "#96301F", "#771F12", "#DB6A50", "#A93B28"],
  ];
  function akFlue(kind, hw, top, bot, v) {
    const C = AKFC[kind] || AKFC[0],
      w = hw * 2,
      sw = Math.max(7, Math.round(hw * 0.42)),
      rr = akRnd(v * 13 + kind * 7 + 5);
    if (kind === 3) {
      // roura je užší než zděný komín, nahoře široký talíř
      const pw = hw - 5;
      g.fillStyle = C[0];
      g.fillRect(-pw, top + 6, pw * 2, bot - top - 6);
      g.fillStyle = C[1];
      g.fillRect(pw - sw, top + 6, sw, bot - top - 6);
      g.fillStyle = C[3];
      g.fillRect(-pw + 4, top + 6, 4, bot - top - 6);
      for (let yy = top + 30; yy < bot - 6; yy += 48) {
        g.fillStyle = C[1];
        g.fillRect(-pw - 2, yy, pw * 2 + 4, 6);
        g.fillStyle = C[2];
        g.fillRect(pw - sw, yy, sw + 2, 6);
        g.fillStyle = C[3];
        g.fillRect(-pw + 1, yy + 2, 2, 2);
        g.fillRect(-2, yy + 2, 2, 2);
      }
      g.fillStyle = C[1];
      g.fillRect(-hw - 7, top, w + 14, 9);
      g.fillStyle = C[4];
      g.fillRect(-hw - 7, top, w + 14, 4);
      g.fillStyle = C[2];
      g.fillRect(hw - 2, top, 9, 9);
      g.fillRect(-pw - 3, top + 9, pw * 2 + 6, 4);
    } else if (kind === 2) {
      // kvádry různé šířky
      g.fillStyle = C[0];
      g.fillRect(-hw, top + 8, w, bot - top - 8);
      g.fillStyle = C[1];
      g.fillRect(hw - sw, top + 8, sw, bot - top - 8);
      for (let yy = top + 10, r = 0; yy + 17 <= bot; yy += 17, r++) {
        g.fillStyle = C[1];
        g.fillRect(-hw, yy + 15, w - sw, 2);
        const cx = -hw + (w - sw) * (0.3 + rr() * 0.4);
        g.fillRect(cx, yy, 2, 15);
        g.fillStyle = C[2];
        g.fillRect(hw - sw, yy + 15, sw, 2);
        if (rr() < 0.4) {
          g.fillStyle = C[3];
          g.fillRect(-hw + 2, yy + 1, Math.max(4, cx + hw - 4), 5);
        }
      }
      g.fillStyle = C[4];
      g.fillRect(-hw - 6, top, w + 12, 11);
      g.fillStyle = C[2];
      g.fillRect(-hw - 6, top + 8, w + 12, 3);
      g.fillRect(hw - 3, top, 9, 11);
    } else {
      g.fillStyle = C[0];
      g.fillRect(-hw, top + 8, w, bot - top - 8);
      g.fillStyle = C[1];
      g.fillRect(hw - sw, top + 8, sw, bot - top - 8);
      akBricks(C[1], -hw, top + 8, w - sw, bot, 14, hw);
      akBricks(C[2], hw - sw, top + 8, sw, bot, 14, 99);
      g.fillStyle = C[3];
      for (let yy = top + 23, r = 1; yy + 13 < bot; yy += 14, r++) if (rr() < 0.34) g.fillRect(r % 2 ? -hw / 2 + 1 : -hw + 1, yy, hw - 2, 11);
      if (kind === 4 && bot - top > 70) {
        g.fillStyle = AK.w;
        g.fillRect(-hw, top + 26, w - sw, 13);
        g.fillStyle = AK.ws;
        g.fillRect(hw - sw, top + 26, sw, 13);
      }
      g.fillStyle = C[4];
      g.fillRect(-hw - 5, top, w + 10, 12);
      g.fillStyle = C[2];
      g.fillRect(-hw - 5, top + 9, w + 10, 3);
      g.fillRect(hw - 4, top, 9, 12);
      if (kind === 1) {
        g.fillStyle = C[4];
        g.fillRect(-hw - 2, top + 12, w + 4, 7);
        g.fillStyle = C[2];
        g.fillRect(-hw - 2, top + 17, w + 4, 2);
        g.fillRect(hw - 4, top + 12, 6, 7);
      }
    }
    akCap(-hw - 8, hw + 8, top - 9, 12, v % 2);
  }
  // ---- překážka od země „ch“ (střed x = 0, vršek v GROUND − L2); v = uložená varianta
  function akChim(pn, L2, v, lk) {
    const top = GROUND - L2,
      bot = GROUND + 14;
    if (pn === 1) {
      // měšťanský dům s rozsvícenými okny a komínem na střeše
      const bw = 74,
        bt = top + 28,
        fc = [
          ["#E0703A", "#B54E1F"],
          ["#D0508F", "#A2336B"],
          ["#2FAE9C", "#1C8275"],
        ][v % 3];
      akFlue([0, 3, 1, 2][Math.floor(v / 3) % 4], 19, top, bt + 2, v);
      g.fillStyle = fc[0];
      g.fillRect(-bw / 2, bt, bw, bot - bt);
      g.fillStyle = fc[1];
      g.fillRect(bw / 2 - 11, bt, 11, bot - bt);
      for (let yy = bt + 16, r = 0; yy < GROUND - 12; yy += 27, r++)
        for (let c = 0; c < 3; c++) {
          const on = (v + r * 3 + c * 7) % 5 < 3;
          g.fillStyle = AK.sh;
          g.fillRect(-bw / 2 + 7 + c * 21, yy - 2, 16, 19);
          g.fillStyle = on ? ((v + r + c) % 3 ? AK.y : "#FFAE2B") : "#27439A";
          g.fillRect(-bw / 2 + 9 + c * 21, yy, 12, 15);
          if (on) {
            g.fillStyle = "#FFF1C2";
            g.fillRect(-bw / 2 + 9 + c * 21, yy, 5, 6);
          }
        }
      g.fillStyle = fc[1];
      g.fillRect(-bw / 2 - 4, bt - 2, bw + 8, 7);
      akRR(AK.ws, -bw / 2 - 6, bt - 6, bw + 12, 8, 4);
      akRR(AK.w, -bw / 2 - 6, bt - 8, bw + 12, 7, 3.5);
      return;
    }
    if (pn === 2) {
      // věž domku v oblacích: fialový kámen, tmavá stříška, zlaté okno, nahoře komín
      const w = 50,
        bt = top + 36,
        tc = [
          ["#9B8CFF", "#6F5FE0", "#3A2A8C", "#2A1D6E"],
          ["#B58CF5", "#8A5FD6", "#55278F", "#3F1A70"],
          ["#7FA0FF", "#5674E0", "#27439A", "#1B3078"],
        ][v % 3];
      if (R2) [tc[0], tc[1]] = [["#CBC3FF", "#9A8CF6"], ["#DCC2FF", "#AE86EE"], ["#B2C7FF", "#7F9AF4"]][v % 3]; // K64: ať věž vystoupí z fialového soumraku
      akFlue([0, 2, 3, 1][Math.floor(v / 3) % 4], 16, top, bt, v);
      g.fillStyle = tc[0];
      g.fillRect(-w / 2, bt, w, bot - bt);
      g.fillStyle = tc[1];
      g.fillRect(w / 2 - 10, bt, 10, bot - bt);
      akBricks(tc[1], -w / 2, bt, w - 10, bot, 20, 26);
      akPoly(tc[2], [-w / 2 - 11, bt + 6, 0, bt - 20, w / 2 + 11, bt + 6]);
      akPoly(tc[3], [0, bt - 20, w / 2 + 11, bt + 6, 6, bt + 6]);
      akRR(AK.sh, -9, bt + 16, 18, 22, [9, 9, 2, 2]);
      akRR(AK.y, -7, bt + 18, 14, 18, [7, 7, 1, 1]);
      g.fillStyle = "#FFF1C2";
      g.fillRect(-7, bt + 26, 6, 10);
      return;
    }
    if (pn === 3) {
      // komín z ledových kvádrů; límec pruhovaný červeně, zeleně, nebo zlatý pás
      const w = 54,
        kd = v % 3,
        big = Math.floor(v / 3) % 2;
      g.fillStyle = AK.i2;
      g.fillRect(-w / 2, top + 8, w, bot - top - 8);
      g.fillStyle = AK.i3;
      g.fillRect(w / 2 - 10, top + 8, 10, bot - top - 8);
      akBricks(AK.i1, -w / 2, top + 8, w - 10, bot, big ? 24 : 18, big ? 44 : 28);
      g.fillStyle = AK.i1;
      g.fillRect(-w / 2, top + 8, 6, bot - top - 8);
      g.fillStyle = AK.w;
      for (let yy = top + 30, r = 0; yy < GROUND - 20; yy += 54, r++) g.fillRect(-w / 2 + 12 + (r % 2) * 14, yy, 9, 4);
      g.fillStyle = kd === 2 ? AK.y : kd ? AK.gr : AK.r;
      g.fillRect(-w / 2 - 5, top, w + 10, 12);
      if (kd < 2) for (let xx = -w / 2 - 5; xx < w / 2 + 5; xx += 16) akPoly(AK.w, [xx + 2, top + 12, xx + 9, top + 12, xx + 14, top, xx + 7, top]);
      else {
        g.fillStyle = "#FFF1C2";
        g.fillRect(-w / 2 - 5, top, w + 10, 3);
      }
      g.fillStyle = kd === 2 ? AK.ydd : kd ? AK.grd : AK.rdd;
      g.fillRect(w / 2 - 4, top, 9, 12);
      akCap(-w / 2 - 8, w / 2 + 8, top - 9, 12, v % 2);
      akRR(AK.ws, -w / 2 - 14, GROUND + 4, w + 28, 14, 7);
      akRR(AK.w, -w / 2 - 16, GROUND + 1, w + 32, 12, 6);
      return;
    }
    // les: pět typů komínů
    akFlue(v % 5, 26, top, bot, v);
    // závěj u paty
    akRR(AK.ws, -40, GROUND + 4, 80, 14, 7);
    akRR(AK.w, -42, GROUND + 1, 84, 12, 6);
  }
  // ---- rampouchy: nepravidelné, 1–4 hroty různé délky a šířky, lehce nakřivo, rostou ze sněhové římsy.
  // Hlavní hrot končí ve špičce zásahu (x = 0, y = tip), vedlejší jsou kratší a drží se u něj.
  function akIcSpec(seed) {
    const r = akRnd(seed),
      q = r(),
      n = q < 0.16 ? 1 : q < 0.52 ? 2 : q < 0.86 ? 3 : 4,
      sp = [{ bx: (r() - 0.5) * 12, hw: 11.5 + r() * 5, f: 1, tx: (r() - 0.5) * 7 }];
    let s = r() < 0.5 ? -1 : 1,
      far = 0;
    for (let i = 1; i < n; i++) {
      const off = 16 + r() * 8 + (i > 2 ? 8 : 0);
      sp.push({
        bx: sp[0].bx + s * off,
        hw: 6.5 + r() * 5,
        f: i === 1 ? 0.34 + r() * 0.36 : 0.16 + r() * 0.3,
        tx: sp[0].bx + s * off + (r() - 0.5) * 9,
      });
      far = Math.max(far, off);
      s = -s;
    }
    return { sp, l: 30 + r() * 18, rr: 30 + r() * 18, d: [r(), r(), r(), r()] };
  }
  function akSpike(bx, hw, tx, ty, cr) {
    const y0 = 5,
      h = ty - y0,
      my = y0 + h * (cr ? 0.62 : 0.5),
      k = cr ? 0.78 : 0.56;
    const body = (c, xa, xb, ka, kb) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(bx + xa * hw, y0);
      if (cr) {
        g.lineTo(bx + (tx - bx) * 0.5 + ka * hw, my);
        g.lineTo(tx, ty);
        g.lineTo(bx + (tx - bx) * 0.5 + kb * hw, my);
      } else {
        g.quadraticCurveTo(bx + (tx - bx) * 0.35 + ka * hw, my, tx, ty);
        g.quadraticCurveTo(bx + (tx - bx) * 0.35 + kb * hw, my, bx + xb * hw, y0);
      }
      g.lineTo(bx + xb * hw, y0);
      g.fill();
    };
    body(AK.i2, -1, 1, -k, k);
    body(AK.i3, 0.4, 1, k * 0.35, k);
    body(AK.i1, -1, -0.15, -k, -k * 0.2);
    if (h > 46 && hw > 7) {
      // úzký odlesk
      g.fillStyle = AK.w;
      g.beginPath();
      g.moveTo(bx - hw * 0.62, y0 + 6);
      g.lineTo(bx - hw * 0.4, y0 + 6);
      g.lineTo(bx + (tx - bx) * 0.3 - hw * 0.3, y0 + h * 0.42);
      g.fill();
    }
  }
  function akIcicles(pn, L2, v, lk) {
    const S = akIcSpec(v + pn * 31),
      tip = CEIL - 10 + L2 + 2,
      cr = pn === 3 || lk === 7; // K92 rok 7: hranaté krystaly ve všech krajinách
    for (let i = S.sp.length - 1; i >= 0; i--) {
      const q = S.sp[i];
      akSpike(q.bx, q.hw, q.tx, i ? CEIL + (tip - CEIL) * q.f : tip, cr);
    }
    // římsa: nepravidelná sněhová závěj pod stropem, pod ní ledový okraj
    const l = -S.l,
      rr = S.rr,
      shape = (dy) => {
        g.beginPath();
        g.moveTo(l, -4);
        g.lineTo(rr, -4);
        g.quadraticCurveTo(rr - 2, 9 + dy + S.d[0] * 4, rr - 12, 9 + dy);
        g.quadraticCurveTo(rr * 0.45, 17 + dy + S.d[1] * 5, 2, 11 + dy);
        g.quadraticCurveTo(l * 0.5, 18 + dy + S.d[2] * 5, l + 12, 9 + dy);
        g.quadraticCurveTo(l + 2, 9 + dy + S.d[3] * 4, l, -4);
        g.fill();
      };
    g.fillStyle = AK.i2;
    if (lk === 6) akRaw(() => (g.fillStyle = "#9D5E2A")); // K92 rok 6: perník pod polevou
    shape(4);
    g.fillStyle = AK.ws;
    shape(1);
    g.fillStyle = AK.w;
    shape(-3);
    // drobné kapky ledu na okraji římsy
    akPoly(AK.i2, [l + 7, 10, l + 12, 10, l + 10 + S.d[0] * 2, 17 + S.d[1] * 7]);
    akPoly(AK.i1, [rr - 13, 10, rr - 8, 10, rr - 11, 16 + S.d[2] * 8]);
    if (lk === 7)
      // K92 rok 7: hvězdný prach na římse
      for (let k = 0; k < 4; k++) akStar(k % 2 ? "#39D0F2" : "#8E7CF0", l + 10 + ((rr - l - 20) * k) / 3, 2 + Math.sin(k * 2.3 + v) * 3, 5 - (k % 2));
    else if (cr || lk === 6) {
      // pól: barevná světýlka na římse (K92 rok 6: bonbony na polevě v obou krajinách)
      const cols = [AK.r, AK.y, AK.gr, AK.b];
      for (let k = 0; k < 5; k++) {
        const xx = l + 8 + ((rr - l - 16) * k) / 4,
          yy = 3 + Math.sin(k * 1.9 + v) * 2;
        akDot(AK.sh, xx + 1, yy + 1.5, 4.5);
        lk === 6 ? akRaw(() => akDot(["#F0303A", "#FFD21F", "#1FBF74", "#F0409A"][(k + v) % 4], xx, yy, 4)) : akDot(cols[(k + v) % 4], xx, yy, 4);
        akDot(AK.w, xx - 1.2, yy - 1.2, 1.3);
      }
    }
  }
  // ---- K36: městské překážky shora – semafor, hodiny, billboard.
  // Druh (o.ck: 0 semafor, 1 hodiny, 2 billboard) a podoba (o.cv) se určí jednou při vzniku překážky z vlastní řady čísel,
  // která se odvodí ze semínka letu, ale do rnd() nesahá: trať zůstává stejná. b = spodní konec kresby (konec zásahu + 4),
  // šířka nejvýš ±25 (hodiny ±29). Zásah = svislice x = 0 od stropu do b - 4, poloměr 26 (thr).
  const CKN = 3,
    CKW = [0.45, 0.3, 0.25],
    CKV = [2, 4, 4], // počet podob: barva světla, čas na hodinách, motiv
    CKC = { bx: "#1F2B60", bx2: "#0A1034", m: "#53659F", m2: "#33427F" }, // společné tmavé pouzdro a závěs
    CKB = [
      ["#2F6BFF", "#1F4FD0"],
      [AK.r, AK.rd],
      [AK.gr, AK.grd],
      ["#8A4BF0", "#6A33CC"],
    ];
  // závěsná tyč od stropu: světlý lem po obou stranách, aby na noční obloze nezanikla
  function ckMast(b, w) {
    akRR(AK.wl, -w / 2, -8, w, b + 8, 0);
    akRR(CKC.m, -w / 2 + 2.5, -8, w - 5, b + 8, 0);
    akRR(CKC.m2, w / 2 - 2.5 - (w - 5) * 0.35, -8, (w - 5) * 0.35, b + 8, 0);
  }
  // objímka mezi tyčí a pouzdrem
  function ckCollar(y) {
    akRR(CKC.m2, -13, y - 9, 26, 10, 3);
    akRR(CKC.m, -13, y - 9, 26, 6, 3);
  }
  // pouzdro se světlým lemem (semafor i billboard)
  function ckBox(y, h, r) {
    akRR(AK.wl, -25, y, 50, h, r);
    akRR(AK.w, -25, y, 50, h - 3, r);
    akRR(CKC.bx2, -21.5, y + 3.5, 43, h - 10, r - 3.5);
    akRR(CKC.bx, -21.5, y + 3.5, 43, h - 13, r - 3.5);
  }
  // semafor: návěstidla se 2–3 světly zaplní co nejvíc délky. Svítí jen červená nebo žlutá, zelená nikdy (neříká „leť“).
  const ckSemH = (n) => n * 37 + 13;
  function ckSem(b, v) {
    const C = [["#FF3B45", "#FFB3AE", "#4E1430"], ["#FFD21F", "#FFF3B0", "#4D3A1C"], ["", "", "#0D4640"]],
      on = v % 2,
      a = b - 8,
      h3 = ckSemH(3),
      set = a >= 2 * h3 + 8 ? [3, 3] : a >= h3 + ckSemH(2) + 8 ? [2, 3] : a >= h3 ? [3] : [2];
    ckMast(b - 30, 16);
    let y = b;
    for (let i = set.length - 1; i >= 0; i--) {
      const n = set[i];
      y -= ckSemH(n);
      ckBox(y, ckSemH(n), 14);
      for (let j = 0; j < n; j++) {
        const cy = y + 25 + j * 37,
          c = C[j],
          lit = j === on;
        akDot("#070B26", 0, cy, 16.5);
        akDot(lit ? c[0] : c[2], 0, cy + 0.5, 14);
        if (lit) akDot(c[1], -4.5, cy + 3, 4);
        // stínítko nad světlem
        g.fillStyle = CKC.m;
        g.beginPath();
        g.arc(0, cy, 18, Math.PI * 1.02, Math.PI * 1.98);
        g.quadraticCurveTo(0, cy - 19, -17.9, cy - 1);
        g.fill();
      }
      if (i || y > 14) ckCollar(y);
      y -= 8;
    }
  }
  // pouliční hodiny na tyči: ciferník co největší, silné ručičky (čitelné i na telefonu)
  function ckClock(b, v) {
    const R = 29,
      cy = b - R,
      ty = cy - R;
    ckMast(cy, 19);
    for (let y = ty - 38; y > 20; y -= 44) {
      akRR(AK.ydd, -13, y, 26, 8, 3);
      akRR(AK.y, -13, y, 26, 5, 2.5);
    }
    akPoly(AK.wl, [-9.5, ty - 12, 9.5, ty - 12, 22, ty + 10, -22, ty + 10]);
    akPoly(CKC.m, [-7, ty - 12, 7, ty - 12, 19, ty + 10, -19, ty + 10]);
    akPoly(CKC.m2, [2.5, ty - 12, 7, ty - 12, 19, ty + 10, 7, ty + 10]);
    akDot(AK.ydd, 0, cy, R);
    akDot(AK.y, -0.8, cy - 1.2, R - 1.4);
    akDot("#16205A", 0, cy, R - 4);
    akDot(AK.w, 0, cy, R - 6);
    g.strokeStyle = "#16205A";
    g.lineCap = g.lineJoin = "round";
    g.lineWidth = 3.6;
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const s = Math.sin((i * Math.PI) / 2),
        c = Math.cos((i * Math.PI) / 2);
      g.moveTo(c * 17.6, cy + s * 17.6);
      g.lineTo(c * 19.4, cy + s * 19.4);
    }
    g.stroke();
    // před půlnocí (11:35, 11:50, 11:45, 11:40): [minutová, hodinová]; blíž k dvanácté by ručičky splynuly
    const [mi, ho] = [[-2.62, -0.22], [-1.05, -0.09], [-1.57, -0.13], [-2.09, -0.17]][v % 4];
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(Math.sin(mi) * 14.5, cy - Math.cos(mi) * 14.5);
    g.lineTo(0, cy);
    g.lineTo(Math.sin(ho) * 10, cy - Math.cos(ho) * 10);
    g.stroke();
    akDot(AK.r, 0, cy, 4);
  }
  // billboard: tmavý kovový rám se světlým lemem, dvě lampy nahoře, lišta dole, jeden velký motiv na syté ploše
  function ckBill(b, v) {
    const k = v % 4,
      C = CKB[k],
      h = Math.min(90, b - 32),
      y0 = b - 8 - h,
      x = 18,
      a = y0 + 7,
      e = y0 + h - 10;
    ckMast(y0 + 6, 16);
    // lišta (lávka) pod panelem na dvou úchytech
    akRR(CKC.m2, -15, b - 12, 5, 8, 0);
    akRR(CKC.m2, 10, b - 12, 5, 8, 0);
    akRR(AK.wl, -20, b - 6, 40, 6, 3);
    akRR(AK.w, -20, b - 6, 40, 3.5, 1.7);
    ckBox(y0, h, 8);
    g.save();
    g.beginPath();
    g.roundRect(-x, a, 2 * x, e - a, 3);
    g.clip();
    g.fillStyle = C[1];
    g.fillRect(-x, a, 2 * x, e - a);
    // světlo lamp na ploše (tvrdé hrany)
    akPoly(C[0], [-15, a, 15, a, x + 8, e - 9, -x - 8, e - 9]);
    ckMot(k, (a + e) / 2 + 1);
    g.restore();
    // lampy na ramínkách nad rámem
    for (const s of [-1, 1]) {
      akPoly(CKC.m2, [s * 6, y0 - 8, s * 6, y0 - 12, s * 15, y0 - 12, s * 15, y0 - 8]);
      akPoly(AK.wl, [s * 15 - 5, y0 - 14, s * 15 + 5, y0 - 14, s * 15 + 9, y0 - 3, s * 15 - 9, y0 - 3]);
      akPoly(CKC.m, [s * 15 - 3.5, y0 - 12, s * 15 + 3.5, y0 - 12, s * 15 + 6.5, y0 - 3, s * 15 - 6.5, y0 - 3]);
      akRR(AK.y, s * 15 - 8, y0 - 4, 16, 5, 2);
    }
  }
  // motivy billboardu: 0 hvězda, 1 dárek, 2 vánoční koule, 3 zvonek
  function ckMot(k, y) {
    if (k === 0) {
      ckStar(AK.ydd, 0, y + 3, 14.5, 5);
      ckStar(AK.y, 0, y, 14.5, 5);
      akPoly("#FFF1A8", [0, y - 14, 0, y, -7, y - 5]);
    } else if (k === 1) {
      akRR("#12A05F", -14, y - 6, 28, 23, 2);
      akRR(AK.gr, -14, y - 6, 20, 23, 2);
      akRR(AK.gr, -16.5, y - 11, 33, 9, 2);
      akRR(AK.y, -4, y - 11, 8, 28, 0);
      g.strokeStyle = AK.y;
      g.lineWidth = 4.5;
      g.lineJoin = "round";
      g.beginPath();
      for (const s of [-1, 1]) {
        g.moveTo(0, y - 12);
        g.quadraticCurveTo(s * 5, y - 23, s * 11, y - 20);
        g.quadraticCurveTo(s * 14, y - 14, 0, y - 12);
      }
      g.stroke();
    } else if (k === 2) {
      akRR(AK.y, -5, y - 19, 10, 9, 2);
      akDot(AK.rdd, 0, y + 4, 16);
      akDot(AK.r, -1.5, y + 2.5, 14.3);
      g.save();
      g.beginPath();
      g.arc(0, y + 4, 16, 0, 7);
      g.clip();
      akRR(AK.y, -17, y + 1, 34, 7, 0);
      g.restore();
      akDot("#FF9A9A", -6, y - 5, 3.2);
    } else {
      akDot(AK.ydd, 0, y + 14, 5.5);
      const bell = (c, q) => {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(-16, y + 11);
        g.quadraticCurveTo(-11, y + 6, -11, y - 4);
        g.quadraticCurveTo(-10, y - 17, 0, y - 17);
        g.quadraticCurveTo(q ? 2 : 10, y - 17, q ? 3 : 11, y - 4);
        g.quadraticCurveTo(q ? 4 : 11, y + 6, q ? 6 : 16, y + 11);
        g.fill();
      };
      bell(AK.yd, 0);
      bell(AK.y, 1);
      akRR(AK.y, -16.5, y + 8, 33, 5, 2.5);
      akDot(AK.y, 0, y - 18, 3.5);
    }
  }
  // zaoblená pěticípá hvězda
  function ckStar(c, x, y, r, lw) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.52 : r;
      g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.closePath();
    g.lineJoin = "round";
    g.fillStyle = g.strokeStyle = c;
    g.lineWidth = lw;
    g.stroke();
    g.fill();
  }
  const CKD = [ckSem, ckClock, ckBill];
  // výběr druhu: vlastní řada čísel (ckS), nesahá do rnd(). Druhy, které budou vidět zároveň s novou překážkou, se vynechají
  // (jsou-li vidět všechny tři, vynechá se jen poslední), třetí stejný za sebou nikdy.
  function ckRnd() {
    let z = (ckS = (ckS + 0x6d2b79f5) | 0);
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  }
  function ckSet(o) {
    if (o.ck != null) return o;
    const w = CKW.slice(),
      no = {};
    for (const q of obs) if (q !== o && q.ck != null && !q.gone && q.x > 95) no[q.ck] = 1;
    if (ckH[0] === ckH[1] && ckH[0] != null) no[ckH[0]] = 1;
    if (Object.keys(no).length >= CKN) for (const k in no) if (+k !== ckH[0]) delete no[k];
    let s = 0;
    for (let k = 0; k < CKN; k++) s += no[k] ? (w[k] = 0) : w[k];
    let r = ckRnd() * s,
      k = 0;
    while (k < CKN - 1 && (r -= w[k]) >= 0) k++;
    while (!w[k]) k--;
    o.ck = k;
    o.cv = Math.floor(ckRnd() * CKV[k]);
    ckH = [k, ckH[0]];
    return o;
  }
  function ckDraw(o, L2, hh, lk) {
    ckSet(o);
    akSpr("ck" + o.ck + akVK(lk) + "_" + L2 + "_" + o.cv, o.x, 0, 90, hh, 36, 0, () => akV(lk, () => CKD[o.ck](CEIL - 6 + L2, o.cv)), 6);
  }
  // barvy úlomků podle druhu
  const ckKind = (o) => (ckSet(o), o.ck === 0 ? ["r", o.cv % 2 ? AK.y : "#FF3B45", CKC.m, AK.w, CKC.m2] : o.ck === 1 ? ["r", AK.y, AK.w, CKC.m, AK.ydd] : ["r", CKB[o.cv % 4][0], AK.w, CKC.m, AK.y]);
  // ---- nad mraky: bouřkový mrak shora, z něj blesk až do špičky zásahu
  function akStorm(L2, v, hot) {
    const bot = CEIL - 10 + L2,
      cb = Math.max(CEIL + 26, bot - 54);
    // blesk
    const zz = [0, cb - 6, 9, cb - 6, 1, cb + (bot - cb) * 0.42, 8, cb + (bot - cb) * 0.42, -2, bot + 2, -9, cb + (bot - cb) * 0.52, -2, cb + (bot - cb) * 0.52, -9, cb - 6];
    akPoly(hot ? AK.w : AK.y, zz);
    if (!hot) akPoly(AK.yd, [9, cb - 6, 1, cb + (bot - cb) * 0.42, 8, cb + (bot - cb) * 0.42, -2, bot + 2, 3, cb + (bot - cb) * 0.36, 4, cb - 6]);
    // sloup mraků
    const c6 = R6 ? ["#C2247A", "#F0409A", "#FF9CCB"] : 0; // K92 rok 6: sloup cukrové vaty
    g.fillStyle = c6 ? c6[0] : R2 ? "#5A4FBC" : R4 ? "#4A3FA0" : "#2E2478";
    g.beginPath();
    for (let yy = -6, i = 0; yy < cb - 8; yy += 22, i++) {
      g.arc(-9 + (i % 2) * 3, yy + 8, 18, 0, 7);
      g.arc(10 - (i % 2) * 3, yy + 14, 18, 0, 7);
    }
    g.arc(0, cb - 8, 19, 0, 7);
    g.fill();
    g.fillStyle = c6 ? c6[1] : R2 ? "#8678E8" : R4 ? "#6F62D2" : "#4B3FA8";
    g.beginPath();
    for (let yy = -6, i = 0; yy < cb - 8; yy += 22, i++) {
      g.arc(-11 + (i % 2) * 3, yy + 5, 15, 0, 7);
      g.arc(7 - (i % 2) * 3, yy + 10, 14, 0, 7);
    }
    g.arc(-3, cb - 12, 15, 0, 7);
    g.fill();
    g.fillStyle = c6 ? c6[2] : R2 ? "#B3A9FF" : R4 ? "#9A8FF0" : "#6A5BD6";
    g.beginPath();
    for (let yy = -6, i = 0; yy < cb - 20; yy += 44, i++) g.arc(-14 + (i % 2) * 5, yy + 6, 8, 0, 7);
    g.fill();
  }
  // ---- volný trám „cc“: les cukrová hůl, město nosník, mraky blesk, pól lízátko. Kreslí se přímo (točí se, houpe).
  function akBeam(o, pn, lk) {
    const L = o.len / 2,
      T = 9;
    // vodítka pohybu: houpání = tečkovaná dráha středu, točení = tečkovaný kruh, který trám opíše
    if (pn === 1) {
      // město: trám visí na jeřábovém háku. Lana a hák jsou jen ozdoba (tenká, tlumená), nezabíjejí.
      const hy = o.spin ? L + 24 : Math.abs(Math.sin(o.a)) * L + 30,
        hx2 = o.x,
        hk = o.y - hy,
        ex = Math.cos(o.a) * (L - 8),
        ey = Math.sin(o.a) * (L - 8);
      g.strokeStyle = "#4A5C9E";
      g.lineWidth = 2;
      g.lineCap = "butt";
      g.beginPath();
      g.moveTo(hx2, -12);
      g.lineTo(hx2, hk - 12);
      g.moveTo(o.x - ex, o.y - ey);
      g.lineTo(hx2, hk + 5);
      g.lineTo(o.x + ex, o.y + ey);
      g.stroke();
      akRR("#4A5C9E", hx2 - 5, hk - 16, 10, 9, 2);
      g.strokeStyle = "#6176BC";
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(hx2, hk - 7);
      g.lineTo(hx2, hk - 1);
      g.arc(hx2 - 4, hk + 1, 4.5, 0, Math.PI * 0.95);
      g.stroke();
    }
    if (o.bob || o.spin) {
      g.strokeStyle = AK.wl;
      g.lineWidth = 2.5;
      g.lineCap = "butt";
      g.setLineDash([7, 9]);
      g.beginPath();
      if (o.bob && pn === 1) {
      } else if (o.bob) {
        g.moveTo(o.x, o.y0 - o.bob - 2);
        g.lineTo(o.x, o.y0 + o.bob + 2);
      } else {
        g.lineDashOffset = -(o.spin > 0 ? 1 : -1) * flame * 40;
        g.arc(o.x, o.y, L + 5, 0, 6.2832);
      }
      g.stroke();
      g.setLineDash([]);
      g.lineDashOffset = 0;
      if (o.bob) {
        akPoly(AK.wl, [o.x - 7, o.y0 - o.bob - 3, o.x + 7, o.y0 - o.bob - 3, o.x, o.y0 - o.bob - 13]);
        akPoly(AK.wl, [o.x - 7, o.y0 + o.bob + 3, o.x + 7, o.y0 + o.bob + 3, o.x, o.y0 + o.bob + 13]);
      }
    }
    g.save();
    g.translate(o.x, o.y);
    // tvrdý stín (vždy vpravo dolů, bez ohledu na natočení)
    g.save();
    g.translate(5, 6);
    g.rotate(o.a);
    g.strokeStyle = AK.sh;
    g.fillStyle = AK.sh;
    g.lineCap = pn === 1 ? "butt" : "round";
    g.lineWidth = pn === 3 ? 9 : 2 * T;
    g.beginPath();
    g.moveTo(pn === 1 ? -L - 2 : -L + 5, 0);
    g.lineTo(pn === 1 ? L + 2 : pn === 3 ? L - 20 : L - 5, 0);
    g.stroke();
    if (pn === 3) {
      g.beginPath();
      g.arc(L - 16, 0, 20, 0, 7);
      g.fill();
    }
    g.restore();
    g.rotate(o.a);
    if (lk === 6 && pn === 1) {
      // K92 rok 6: tabulka čokolády v červeném obalu (stejný obdélník jako nosník)
      g.fillStyle = "#7A4322";
      g.fillRect(-L, -T, o.len, 2 * T);
      g.fillStyle = "#5C2F14";
      g.fillRect(-L, T - 5, o.len, 5);
      const n = Math.max(2, Math.round((o.len - 24) / 20)),
        st2 = (o.len - 24) / n;
      for (let i = 0; i < n; i++) {
        const x0 = -L + 12 + i * st2;
        g.fillStyle = "#5C2F14";
        g.fillRect(x0 + st2 - 2, -T, 2, 2 * T);
        g.fillStyle = "#9A5A2E";
        g.fillRect(x0 + 2, -T + 3, st2 - 6, 3);
        g.fillRect(x0 + 2, -T + 3, 3, 2 * T - 10);
      }
      g.fillStyle = AK0.r;
      g.fillRect(-L - 2, -T - 2, 12, 2 * T + 4);
      g.fillRect(L - 10, -T - 2, 12, 2 * T + 4);
      g.fillStyle = AK0.y;
      g.fillRect(-L + 10, -T - 2, 3, 2 * T + 4);
      g.fillRect(L - 13, -T - 2, 3, 2 * T + 4);
      g.fillStyle = AK0.rdd;
      g.fillRect(-L - 2, T - 3, 12, 5);
      g.fillRect(L - 10, T - 3, 12, 5);
    } else if (lk === 6 && pn === 0) {
      // K92 rok 6: perníkový trám s bílou polevou (stejný obrys jako cukrová hůl)
      g.lineCap = "round";
      g.strokeStyle = "#C47A38";
      g.lineWidth = 2 * T;
      g.beginPath();
      g.moveTo(-L + 5, 0);
      g.lineTo(L - 5, 0);
      g.stroke();
      g.fillStyle = "#9A5826";
      g.fillRect(-L + 5, 4, o.len - 10, T - 4);
      g.strokeStyle = AK0.w;
      g.lineWidth = 3;
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(-L + 8, 0);
      for (let sx = -L + 8, k = 0; sx + 9 <= L - 8; sx += 9, k++) g.lineTo(sx + 9, k % 2 ? 4 : -4);
      g.stroke();
      for (let sx = -L + 22, k = o.v; sx < L - 16; sx += 46, k++) akDot([AK0.r, AK0.y, AK0.gr][k % 3], sx, -T + 3.5, 2.6);
    } else if (lk === 7 && pn === 0) {
      // K92 rok 7: broušený krystal (stejný obrys jako cukrová hůl)
      akPoly(AK.i2, [-L - 3, 0, -L + 11, -T, L - 11, -T, L + 3, 0, L - 11, T, -L + 11, T]);
      akPoly(AK.i1, [-L - 3, 0, -L + 11, -T, L - 11, -T, L - 20, -2, -L + 16, -2]);
      akPoly(AK.i3, [-L + 16, 4, L - 16, 4, L - 11, T, -L + 11, T]);
      akPoly(AK0.w, [-L + 16, -T + 3, -L + 16 + Math.min(30, o.len / 4), -T + 3, -L + 12 + Math.min(30, o.len / 4), -T + 6, -L + 13, -T + 6]);
      for (let sx = -L + 40; sx < L - 30; sx += 52) akPoly(AK.i3, [sx, -2, sx + 5, -2, sx + 12, 4, sx + 7, 4]);
    } else if (pn === 1) {
      // ocelový nosník: žlutý, s příhradou a tmavými čely
      g.fillStyle = AK.y;
      g.fillRect(-L, -T, o.len, 2 * T);
      g.fillStyle = AK.yd;
      g.fillRect(-L, T - 5, o.len, 5);
      g.fillStyle = "#FFF1C2";
      g.fillRect(-L, -T, o.len, 3);
      g.fillStyle = AK.sh;
      const n = Math.max(2, Math.round((o.len - 24) / 20)),
        st2 = (o.len - 24) / n;
      for (let i = 0; i < n; i++) {
        const x0 = -L + 12 + i * st2,
          up = i % 2;
        akPoly(AK.sh, up ? [x0 + 3, -T + 5, x0 + st2 - 3, -T + 5, x0 + st2 / 2, T - 7] : [x0 + 3, T - 7, x0 + st2 - 3, T - 7, x0 + st2 / 2, -T + 5]);
      }
      g.fillStyle = AK.r;
      g.fillRect(-L - 2, -T - 2, 9, 2 * T + 4);
      g.fillRect(L - 7, -T - 2, 9, 2 * T + 4);
      g.fillStyle = AK.rdd;
      g.fillRect(-L - 2, T - 3, 9, 5);
      g.fillRect(L - 7, T - 3, 9, 5);
    } else if (pn === 2) {
      // volný blesk mezi dvěma jiskřišti
      const fr = lowFx ? 0 : Math.floor(flame * 9) % 2,
        n = Math.max(5, Math.round(o.len / 26)),
        path = () => {
          g.beginPath();
          g.moveTo(-L + 4, 0);
          for (let k = 1; k < n; k++) g.lineTo(-L + (o.len * k) / n, ((k + fr) % 2 ? 1 : -1) * (5 + ((o.v + k * 13) % 4)));
          g.lineTo(L - 4, 0);
          g.stroke();
        };
      g.lineJoin = "miter";
      g.lineCap = "round";
      g.strokeStyle = AK.or;
      g.lineWidth = 13;
      path();
      g.strokeStyle = AK.y;
      g.lineWidth = 8;
      path();
      g.strokeStyle = AK.w;
      g.lineWidth = 3;
      path();
      for (const ex of [-L + 2, L - 2]) {
        akDot("#4B3FA8", ex, 0, 10);
        akDot(AK.y, ex, 0, 6.5);
        akDot(AK.w, ex - 1.5, -1.5, 2.6);
      }
    } else if (pn === 3) {
      // obří lízátko: bílá tyčka a větrník
      g.lineCap = "round";
      g.strokeStyle = AK.w;
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(-L + 5, 0);
      g.lineTo(L - 20, 0);
      g.stroke();
      g.fillStyle = AK.ws;
      g.fillRect(-L + 5, 1.5, o.len - 30, 3);
      const cx = L - 16,
        cc = [
          ["#F0409A", "#C2247A"],
          ["#19C3E6", "#0E97B8"],
          [AK.or, "#D9650A"],
        ].map((q) => (lk === 7 ? q.map((c) => akMap(7, c === "#F0409A" ? "#39D0F2" : c === "#C2247A" ? "#1C9CC2" : c)) : q))[o.v % 3], // K92 rok 7: chladné barvy větrníku
        a0 = lowFx || o.spin ? 0 : flame * 1.6;
      akDot(AK.w, cx, 0, 20);
      for (let k = 0; k < 4; k++) {
        const a = a0 + (k * Math.PI) / 2;
        g.fillStyle = k % 2 ? cc[1] : cc[0];
        g.beginPath();
        g.moveTo(cx, 0);
        g.arc(cx, 0, 17, a, a + Math.PI / 4);
        g.fill();
        g.beginPath();
        g.moveTo(cx, 0);
        g.arc(cx, 0, 17, a + Math.PI / 4, a + Math.PI / 2);
        g.fillStyle = AK.w;
        g.fill();
      }
      akDot(cc[0], cx, 0, 5);
      akDot(AK.w, cx - 8, -9, 3);
    } else {
      // cukrová hůl: bílá s červenými šikmými pruhy, spodek ve stínu
      g.lineCap = "round";
      g.strokeStyle = AK.w;
      g.lineWidth = 2 * T;
      g.beginPath();
      g.moveTo(-L + 5, 0);
      g.lineTo(L - 5, 0);
      g.stroke();
      g.fillStyle = AK.ws;
      g.fillRect(-L + 5, 3, o.len - 10, T - 3);
      for (let sx = -L + 9; sx + 20 <= L - 5; sx += 23) {
        akPoly(AK.r, [sx, T, sx + 11, T, sx + 20, -T, sx + 9, -T]);
        akPoly(AK.rd, [sx, T, sx + 11, T, sx + 13.7, 3, sx + 2.7, 3]);
      }
      akRR(AK.w, -L + 8, -T + 3, Math.min(24, o.len / 5), 3, 1.5);
    }
    // střed: čep u točení, objímka u houpání
    if (o.spin) {
      akDot(AK.sh, 0, 0, 8);
      akDot(AK.y, 0, 0, 5);
      akDot(AK.sh, 0, 0, 2);
    } else if (o.bob) {
      akDot(AK.sh, 0, 0, 7);
      akDot(AK.wl, 0, 0, 4);
    }
    g.restore();
  }
  // ---- kouř z komína: plné modré obláčky (jen mimo úsporný režim)
  function akSmoke(x, top, seed) {
    for (let i = 0; i < 3; i++) {
      const p = (flame * 0.42 + i / 3 + seed * 0.37) % 1,
        r = (5 + p * 10) * Math.min(1, (1 - p) * 3.5, p * 6 + 0.35);
      akDot(R3.G.sm[i % 2], x + 4 + p * 24 + Math.sin(p * 6 + i) * 4, top - 20 - p * 56, r);
    }
  }
  function drawOb(o) {
    if (o.pz == null) o.pz = prPas(o.x);
    if (!o.brk) return drawOb0(o);
    if (o.x < -140 || o.x > W + 170) return;
    g.save();
    slClip(o);
    g.clip();
    drawOb0(o);
    g.restore();
  }
  function drawOb0(o) {
    const pas = o.pz; // K32: vzhled podle kapitoly, na jejímž území překážka stojí
    if (o.mg) return mgDraw(o);
    // varianta tvaru se zvolí jednou a uloží do překážky (o.v), nemění se snímek od snímku
    if (o.v == null) o.v = Math.floor(Math.random() * 997);
    if (o.x < -140 || o.x > W + 170) return;
    if (o.lk == null) o.lk = akLkOf(o.x); // K60: vzhled území, na kterém stojí (K92: u všech druhů)
    const lk = o.lk,
      vk = akVK(lk);
    if (o.k === "cc") return akSw(lk, () => akBeam(o, pas, lk));
    const L2 = Math.round(o.len / 2) * 2;
    if (o.k === "ch") {
      const y0 = GROUND - L2 - 26,
        vv = o.v % (pas === 0 ? 10 : pas === 3 ? 6 : 12);
      akSpr("ch" + pas + (R2 ? "r2_" : "_") + vk + L2 + "_" + vv, o.x, 0, 124, H - y0, 54, -y0, () => akV(lk, () => akChim(pas, L2, vv, lk)), 6);
      if (!lowFx && pas !== 2 && !o.brk) akSmoke(o.x, GROUND - L2, o.v);
      return;
    }
    const hh = CEIL + L2 + 22;
    const r4s = o.lk === 4 && pas < 2 && o.v % 3 === 0; // K43 rok 4: část visících překážek = bouřkový mrak (stejný zásah)
    if (pas === 1 && !r4s) ckDraw(o, L2, hh, lk);
    else if (pas === 2 || r4s) {
      const hot = !lowFx && Math.sin(flame * 11 + o.v) > 0.72;
      akSpr("st" + (o.lk === 2 || o.lk === 4 ? o.lk : "") + vk + "_" + L2 + (hot ? "h" : ""), o.x, 0, 96, hh, 40, 0, () => rokAs(o.lk, () => akV(lk, () => akStorm(L2, 0, hot))), 6);
    } else akSpr("ic" + pas + vk + "_" + L2 + "_" + (o.v % 24), o.x, 0, 124, hh, 56, 0, () => akV(lk, () => akIcicles(pas, L2, o.v % 24, lk)), 6);
  }
  // ukázka v nápovědě (cukrová hůl) – dřívější jméno funkce zůstává
  function garland(o) {
    if (o.v == null) o.v = 0;
    akBeam(o, 0);
  }
  // ---- výstraha: žlutý trojúhelník s vykřičníkem (střely, řetěz za okrajem, blesk). ar = červená šipka vlevo
  function akWarn(x, yy, ar) {
    akSpr(
      "warn" + (ar ? 1 : 0),
      x,
      yy,
      84,
      62,
      50,
      30,
      () => {
        g.scale(0.62, 0.62);
        const tri = (c, dy) => {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(0, -40 + dy);
          g.quadraticCurveTo(6, -40 + dy, 9, -34 + dy);
          g.lineTo(38, 20 + dy);
          g.quadraticCurveTo(42, 30 + dy, 32, 30 + dy);
          g.lineTo(-32, 30 + dy);
          g.quadraticCurveTo(-42, 30 + dy, -38, 20 + dy);
          g.lineTo(-9, -34 + dy);
          g.quadraticCurveTo(-6, -40 + dy, 0, -40 + dy);
          g.fill();
        };
        tri(AK.ydd, 7);
        tri(AK.y, 0);
        akRR(AK.sh, -5, -20, 10, 26, 5);
        akDot(AK.sh, 0, 17, 6);
        if (ar) akPoly(AK.r, [-70, 0, -50, -15, -50, 15]);
      },
      4,
    );
  }
  // ---- K92: střely roku 6 a 7 (stejný kruh zásahu, poloměr kresby 18 jako u koulí)
  function akCandy6(k) {
    if (k) {
      // čokoládová kulička s polevou a posypem
      akDot("#5C2F14", 0, 0, 18);
      akDot("#7A4322", -2, -2, 15.5);
      g.fillStyle = "#FFF6E6";
      g.beginPath();
      g.arc(0, 0, 18, Math.PI * 1.02, Math.PI * 1.98);
      g.quadraticCurveTo(13, 4, 9, -2);
      g.quadraticCurveTo(5, 5, 0, -1);
      g.quadraticCurveTo(-5, 7, -10, -2);
      g.quadraticCurveTo(-14, 3, -18, -1);
      g.fill();
      for (const [x, y, c] of [[-9, -9, AK0.r], [-1, -12, AK0.gr], [7, -9, AK0.y], [2, -6, "#F0409A"]]) akRR(c, x - 2.5, y - 1.2, 5, 2.4, 1.2);
      return;
    }
    // větrový bonbon: bílý s červenou spirálou
    akDot("#E8D7DA", 0, 0, 18);
    akDot(AK0.w, -1.5, -1.5, 16);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      g.fillStyle = i % 2 ? AK0.rd : AK0.r;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(Math.cos(a + 0.5) * 9, Math.sin(a + 0.5) * 9, Math.cos(a) * 16.5, Math.sin(a) * 16.5);
      g.arc(0, 0, 16.5, a, a + 0.5);
      g.quadraticCurveTo(Math.cos(a + 0.95) * 9, Math.sin(a + 0.95) * 9, 0, 0);
      g.fill();
    }
    akDot(AK0.w, -7, -8, 2.6);
  }
  function akMeteor7() {
    // meteor: světlý kámen s krátery, žhavý okraj vlevo (letí doleva)
    akDot("#FF8A1F", -2.5, 0, 18);
    akDot("#FFD21F", -1.5, 0, 17);
    akDot("#6F68A6", 1.5, 0, 16.5);
    akDot("#A49CD8", -0.5, -2, 14);
    akDot("#6F68A6", -5, -4, 4.2);
    akDot("#6F68A6", 5, 4, 3.2);
    akDot("#6F68A6", 4, -8, 2.2);
    akDot("#C9C2F2", -8, -9, 2.4);
  }
  function akBird6(up) {
    // perníkový ptáček s polevou (stejná silueta jako holub)
    akPoly("#8A4C1E", [16, 0, 32, -5, 32, 8, 18, 7]);
    g.fillStyle = "#B06A2E";
    g.beginPath();
    g.ellipse(2, 3, 19, 12, 0.08, 0, 7);
    g.fill();
    g.fillStyle = "#8A4C1E";
    g.beginPath();
    g.ellipse(4, 8, 15, 6, 0.08, 0, 7);
    g.fill();
    akDot("#B06A2E", -15, -5, 9.5);
    akRR(AK0.w, -17, 1, 11, 3, 1.5);
    akPoly(AK0.or, [-23, -7, -32, -3, -23, -1]);
    akDot(AK0.w, -17, -8, 3.4);
    akDot(AK0.sh, -17.6, -8, 1.9);
    akPoly("#8A4C1E", up ? [-4, -1, 10, -26, 22, -20, 16, 2] : [-4, 1, 14, 22, 24, 14, 16, -1]);
    akPoly("#B06A2E", up ? [-4, -1, 10, -26, 13, -12, 4, 1] : [-4, 1, 14, 22, 14, 10, 5, 0]);
    g.strokeStyle = AK0.w;
    g.lineWidth = 2;
    g.lineCap = "round";
    g.beginPath();
    for (const x of [-4, 3, 10]) {
      g.moveTo(x, 4);
      g.quadraticCurveTo(x + 3, 9, x + 6, 4);
    }
    g.stroke();
  }
  // ---- STŘELY PODLE KAPITOLY (zásah: kruh r≈30 kolem středu, nemění se)
  function drawBall(b) {
    if (!b.fired) {
      if (Math.floor(b.w * 8) % 2 === 0) akWarn(W - 38, b.y, 1);
      return;
    }
    const x = b.x,
      yy = b.y,
      pas = b.pz == null ? (b.pz = prPas(b.x)) : b.pz,
      lk = b.lk == null ? (b.lk = akLkOf(b.x)) : b.lk, // K92: vzhled roku
      vk = akVK(lk);
    // čáry rychlosti za střelou
    g.fillStyle = AK.w;
    g.fillRect(x + 26, yy - 12, 44, 4);
    g.fillRect(x + 22, yy + 10, 34, 3);
    g.fillStyle = AK.wl;
    g.fillRect(x + 32, yy - 1, 58, 4);
    if (pas === 1) {
      // holub (křídlo mává ve dvou polohách)
      const up = lowFx ? 0 : Math.floor(flame * 9) % 2;
      akSpr(
        "pg" + vk + up,
        x,
        yy,
        76,
        64,
        36,
        34,
        () => akV(lk === 6 ? 0 : lk, () => {
          if (lk === 6) return akBird6(up);
          akPoly("#7C8FD6", [16, 0, 32, -5, 32, 8, 18, 7]);
          g.fillStyle = "#B9C6F2";
          g.beginPath();
          g.ellipse(2, 3, 19, 12, 0.08, 0, 7);
          g.fill();
          g.fillStyle = "#93A4E4";
          g.beginPath();
          g.ellipse(4, 8, 15, 6, 0.08, 0, 7);
          g.fill();
          akDot("#B9C6F2", -15, -5, 9.5);
          akRR(AK.gr, -17, 1, 11, 5, 2.5);
          akPoly(AK.or, [-23, -7, -32, -3, -23, -1]);
          akDot(AK.w, -17, -8, 3.4);
          akDot(AK.sh, -17.6, -8, 1.9);
          akPoly("#5F74C0", up ? [-4, -1, 10, -26, 22, -20, 16, 2] : [-4, 1, 14, 22, 24, 14, 16, -1]);
          akPoly("#7C8FD6", up ? [-4, -1, 10, -26, 13, -12, 4, 1] : [-4, 1, 14, 22, 14, 10, 5, 0]);
        }),
        5,
      );
    } else if (pas === 2) {
      // kulový blesk: bílé jádro, žlutý prstenec, čtyři výboje
      const fr = lowFx ? 0 : Math.floor(flame * 10) % 2;
      akSpr(
        "bl" + vk + fr,
        x,
        yy,
        70,
        70,
        32,
        32,
        () => akV(lk, () => {
          g.rotate(fr * 0.785);
          for (let k = 0; k < 4; k++) {
            g.rotate(Math.PI / 2);
            akPoly(AK.y, [-5, -13, 5, -13, 2, -20, 8, -20, -1, -30, 0, -23, -6, -23]);
          }
          akDot("#8E7CF0", 0, 0, 19);
          akDot(AK.y, 0, 0, 15);
          akDot(AK.w, 0, 0, 10);
          akDot(AK.ws, 3, 3, 4);
        }),
        5,
      );
    } else if (pas === 3) {
      // ledová koule: broušené plošky
      akSpr(
        "ib" + vk,
        x,
        yy,
        56,
        56,
        24,
        24,
        () => akV(lk === 6 ? 0 : lk, () => {
          if (lk === 6) return akCandy6(1);
          akDot(AK.i2, 0, 0, 18);
          akPoly(AK.i1, [-17, -5, -8, -16, 5, -17, 0, -4, -9, 4]);
          akPoly(AK.i3, [16, 7, 6, 17, -6, 17, 2, 6, 13, -3]);
          akPoly(AK.w, [-12, -7, -6, -13, 0, -13, -4, -6]);
        }),
        5,
      );
    } else {
      // sněhová koule
      akSpr(
        "sb" + vk,
        x,
        yy,
        56,
        56,
        24,
        24,
        () => akV(lk === 6 || lk === 7 ? 0 : lk, () => {
          if (lk === 6) return akCandy6(0);
          if (lk === 7) return akMeteor7();
          akDot(AK.ws, 0, 0, 18);
          g.fillStyle = AK.w;
          g.beginPath();
          g.arc(-2.5, -2.5, 15, 0, 7);
          g.fill();
          akDot(AK.wl, 5, 10, 2.6);
          akDot(AK.ws, -6, 3, 2);
        }),
        5,
      );
    }
  }
  // ---- dárek: krabice se stuhou a mašlí, lehce natočená (tl = 0/1), s tvrdým stínem
  function akGiftPic(P, hs, rot) {
    g.rotate(rot);
    g.fillStyle = P[2];
    g.beginPath();
    g.moveTo(0, -hs + 1);
    g.bezierCurveTo(-hs * 0.3, -hs * 1.85, -hs * 1.3, -hs * 1.6, -hs * 0.76, -hs + 1);
    g.moveTo(0, -hs + 1);
    g.bezierCurveTo(hs * 0.3, -hs * 1.85, hs * 1.3, -hs * 1.6, hs * 0.76, -hs + 1);
    g.fill();
    akRR(P[0], -hs, -hs, hs * 2, hs * 2, 4);
    akRR(P[1], 0, -hs, hs, hs * 2, [0, 4, 4, 0]);
    g.fillStyle = P[2];
    g.fillRect(-hs * 0.22, -hs, hs * 0.44, hs * 2);
    g.fillRect(-hs, -hs * 0.28, hs * 2, hs * 0.4);
  }
  function akGift(x, yy, pn, c, tl) {
    akSpr("gf" + pn + c + tl, x, yy, 44, 48, 19, 23, () => akGiftPic((AKGP[pn] || AKGP[0])[c] || AKGP[0][0], 11.5, tl ? 0.1 : -0.1), 4);
  }
  function present(p) {
    if (p.gold) return goldPic(p.x, p.y, 1);
    if (PR.on && !p.pz) {
      p.pz = 1;
      if (p.x > VW - 40) p.z = 3 * prPas(p.x);
    }
    const z = p.z == null ? zi : p.z;
    akGift(p.x, p.y + Math.sin(flame * 5 + p.x * 0.02) * 3, Math.floor(z / 3) % 4, p.c || 0, p.r ? (p.r + (p.c || 0)) & 1 : 0);
  }
  // ---- bonus: mince se žlutým (štít modrým) okrajem a ikonou
  function akIcon(k) {
    if (k === "mag") {
      g.rotate(-0.5);
      g.strokeStyle = AK.r;
      g.lineWidth = 7.5;
      g.lineCap = "butt";
      g.beginPath();
      g.moveTo(-8, 9);
      g.lineTo(-8, -2);
      g.arc(0, -2, 8, Math.PI, 0);
      g.lineTo(8, 9);
      g.stroke();
      g.fillStyle = AK.wl;
      g.fillRect(-11.75, 4.5, 7.5, 5.5);
      g.fillRect(4.25, 4.5, 7.5, 5.5);
    } else if (k === "x2") {
      g.fillStyle = AK.nv;
      g.font = "800 21px 'Baloo 2',Arial";
      g.textAlign = "center";
      g.fillText("2×", 0, 7.5);
    } else if (k === "sled") {
      g.fillStyle = AK.r;
      g.beginPath();
      g.moveTo(-13, -4);
      g.lineTo(7, -4);
      g.quadraticCurveTo(12, -4, 12, -11);
      g.lineTo(15, -11);
      g.quadraticCurveTo(16, 5, 8, 5);
      g.lineTo(-11, 5);
      g.fill();
      g.fillStyle = AK.rdd;
      g.fillRect(-11, 2, 19, 3);
      g.strokeStyle = AK.nv;
      g.lineWidth = 3;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-13, 11);
      g.lineTo(10, 11);
      g.quadraticCurveTo(16, 11, 16, 6);
      g.stroke();
      g.fillStyle = AK.nv;
      g.fillRect(-8, 5, 2.5, 6);
      g.fillRect(4, 5, 2.5, 6);
    } else {
      const sh2 = (c, hf) => {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(0, -13);
        if (!hf) {
          g.lineTo(11, -8);
          g.quadraticCurveTo(11, 8, 0, 14);
        } else g.lineTo(0, 14);
        g.quadraticCurveTo(-11, 8, -11, -8);
        g.fill();
      };
      sh2(AK.bd, 0);
      sh2(AK.b, 1);
      akPoly(AK.w, [-7, -6, -2, -8.5, -2, -2, -7, 0]);
    }
  }
  function akCoin(k, x, yy) {
    akSpr(
      "pu" + k,
      x,
      yy,
      60,
      64,
      28,
      28,
      () => {
        const sh2 = k === "shield";
        akDot(sh2 ? "#1B6FB0" : AK.ydd, 0, 4, 24);
        akDot(sh2 ? "#39B8F2" : AK.y, 0, 0, 24);
        akDot(AK.w, 0, 0, 18);
        akIcon(k);
      },
      4,
    );
  }
  function akPus() {
    for (const q of pus) {
      const yy = q.y + Math.sin(flame * 4 + q.x * 0.01) * 5;
      akCoin(q.k, q.x, yy);
      if (!lowFx) {
        const a = flame * 2.4 + q.x * 0.01;
        akStar(AK.w, q.x + Math.cos(a) * 33, yy + Math.sin(a) * 33, 5);
        akStar(AK.y, q.x - Math.cos(a) * 33, yy - Math.sin(a) * 33, 4);
      }
    }
  }
  // ---- kroužky (bonus, náraz, komín): plná linka, která se rozpíná a tenčí. Obrazovkové souřadnice.
  const AKRC = { "#fde68a": AK.y, "#fbbf24": AK.y, "#7dd3fc": "#39B8F2", "#f87171": AK.r, "#ef4444": AK.r, "#ffffff": AK.w };
  function akRings() {
    for (const r of FX.rings) {
      const u = 1 - r.l;
      g.strokeStyle = AKRC[r.c] || r.c;
      g.lineWidth = 5 * u * u + 1;
      g.beginPath();
      g.arc(wsx(r.x), wsy(r.y), (12 + r.r * (1 - u * u)) * CAM.z, 0, 7);
      g.stroke();
    }
  }
  // ===================== konec bloku ARKÁDA – herní vrstva =====================
