  // ---------- K17 KRESBA: nové pohony a stopy (ploché barvy Arkáda, bez obrysu, tvrdé tvary). Barvy podle ladění
  // postavy (TONE přes k17Tone), legendární kusy vlastní podobu (TONE.leg). Souřadnice jsou herní jednotky postavy
  // (tělo střed [0,2], poloměr 17; pohon na zádech vlevo). Plamen: k17Flame(x, začátek y, šířka, barvy zvenku dovnitř).
  const K17P = { jet: 1, prop: 1, twin: 1, wing: 1, star: 1, comet: 1 };
  for (const q of K59.IT.rocket) if (K59.on("rocket", q[0])) K17P[q[0]] = q[4].nofl ? 2 : 1; // 2 = bez plamene
  // >>> K92 – DVA POHONY S VLASTNÍM POHYBEM (kresba; data v K59.IT, barvy PB). u = 1 pohon táhne (hráč drží), 0 = klesá.
  // Pohyb jen z času „flame“ (žádné přechody barev ani nové stavy), takže funguje i v obchodě, v menu a z předkreslených obrázků (méně efektů).
  // Dračí křídla (set k Rytíři): při tahu rychle mávají, při klesání roztažená plachtí. Bez plamene.
  // K93: mávání asi 2× za vteřinu (dřív skoro 5×); na zemi (gr = 1) jsou křídla složená a stojí
  K59.pk.draci = (c, T, fl, u, gr, wp) => {
    // K94: za letu řídí mávání fáze wp (K17.wp, celé číslo = klid): klepnutí = jedno mávnutí, držení = mává dál. Bez ní (obchod, menu) podle času.
    const hr = wp != null,
      fp = hr ? -Math.sin(wp * 2 * Math.PI) : Math.sin(flame * 13.5),
      a = (hr ? 0.34 + Math.sin(flame * 5) * 0.04 + fp * 0.52 : (0.36 + Math.sin(flame * 5) * 0.05) * (1 - u) + (0.2 + fp * 0.55) * u) * (1 - gr) - 0.62 * gr, // úhel křídla, kladný = nahoru
      sp = (hr ? 1.07 - 0.18 * Math.max(0, fp) : 1.07 - 0.2 * u * (0.5 + fp * 0.5)) * (1 - 0.34 * gr), // nahoře se křídlo trochu složí
      K = T.t === "#FFFFFF" ? T.l : T.t,
      wing = (rot, col, col2, k, back) => {
        c.save();
        c.translate(-11, -7);
        c.rotate(rot);
        c.scale(k * sp, k);
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(1, -3);
        c.lineTo(-19, -13);
        c.lineTo(-55, -7);
        c.quadraticCurveTo(-45, -1, -47, 11);
        c.quadraticCurveTo(-37, 7, -32, 19);
        c.quadraticCurveTo(-23, 11, -12, 16);
        c.quadraticCurveTo(-8, 8, 2, 6);
        c.closePath();
        c.fill();
        c.strokeStyle = col2;
        c.lineCap = c.lineJoin = "round";
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(1, -2);
        c.lineTo(-19, -12.5);
        c.lineTo(-54, -6.6);
        c.moveTo(-19, -12.5);
        c.lineTo(-46.5, 10);
        c.moveTo(-19, -12.5);
        c.lineTo(-31.5, 18);
        c.stroke();
        if (!back) k17Poly(c, K, [-21.5, -12.5, -22.5, -21.5, -15.5, -14]);
        c.restore();
      };
    wing(a + 0.3 * (1 - gr * 0.6) + 0.14 * (hr ? 1 : u) * fp, T.b2, shd(T.b2, 0.78), 1, 1);
    wing(a, T.b, T.b2, 1.1, 0);
    k17C(c, T.b2, -12, -6, 5.4);
    k17C(c, K, -12.8, -6.8, 2.3);
  };
  // Lodní dělo (set k Pirátovi): hlaveň míří dolů dozadu; při tahu střílí v rytmu (záblesk, kouř, zpětný ráz), jinak z ní jen stoupá dým
  K59.pk.delo = (c, T, fl) => {
    const p = (flame * 5) % 1,
      kick = fl ? Math.max(0, 1 - p * 3.2) : 0,
      K = T.t === "#FFFFFF" ? T.l : T.t,
      W = "#8A5A34",
      W2 = "#6B4226",
      ga = c.globalAlpha;
    // lafeta na zádech
    k17Body(c, W, W2, -31, -14, 17, 27, 4, 0.36);
    k17R(c, W2, -31, -4, 17, 3.5, 0);
    k17C(c, "#44568F", -22.5, 9, 3.6);
    c.save();
    c.translate(-25, -1);
    c.rotate(0.62);
    c.translate(0, -kick * 4.5);
    // kouř a záblesk u ústí
    if (fl) {
      for (let i = 0; i < 3; i++) {
        const q = (p + i / 3) % 1;
        c.globalAlpha = ga * (1 - q) * 0.75;
        k17C(c, i === 1 ? "#C9D3EA" : "#FFFFFF", Math.sin(i * 2.1 + 1) * 6 * q, 30 + q * 30, 4 + q * 7);
      }
      c.globalAlpha = ga;
      if (p < 0.42) {
        const z = 1 - p / 0.42;
        k17Star(c, T.fl[1], 0, 31, 8 + 9 * z, 4 + 3 * z, 7, 0.3);
        k17Star(c, T.fl[2], 0, 30, 5 + 6 * z, 2.4 + 2 * z, 7, 0.75);
        k17C(c, T.fl[3], 0, 28.5, 2.2 + 2.4 * z);
      }
      k17Star(c, K, -7 + Math.sin(flame * 23) * 3, 32 + p * 24, 3.2 * (1 - p * 0.6), 1.2, 4, 0);
    } else {
      const q = (flame * 1.3) % 1;
      c.globalAlpha = ga * (1 - q) * 0.5;
      k17C(c, "#FFFFFF", Math.sin(flame * 3) * 2, 29 + q * 15, 2.5 + q * 3.5);
      c.globalAlpha = ga;
    }
    // hlaveň (k ústí se zužuje), tmavší pravá strana
    k17C(c, T.b2, 0, -26.5, 4.2);
    k17Poly(c, T.b, [-9.5, -22, 9.5, -22, 7, 23, -7, 23]);
    k17Poly(c, T.b2, [2, -22, 9.5, -22, 7, 23, 2, 23]);
    k17R(c, T.b, -8.5, -25, 17, 6, 3);
    k17R(c, K, -10, -15, 20, 4, 1.5);
    k17R(c, K, -8.6, 3, 17.2, 3.5, 1.5);
    k17R(c, T.b, -8.5, 19, 17, 8, 2.5);
    k17R(c, T.b2, 2, 19, 6.5, 8, [0, 2.5, 2.5, 0]);
    k17R(c, K, -8.5, 17.5, 17, 3, 1.5);
    c.fillStyle = "#050D2E";
    c.beginPath();
    c.ellipse(0, 26.6, 5.6, 2, 0, 0, 7);
    c.fill();
    k17C(c, T.l, -4.6, -9, 1.7);
    c.restore();
    // popruh přes hlaveň
    k17Poly(c, W2, [-33, -9, -15, -4.5, -15, -0.5, -33, -5]);
  };
  // <<< K92
  function k17Flame(c, x, y0, k, F) {
    const f = 16 + Math.sin(flame * 40) * 5 + Math.sin(flame * 67 + x) * 2,
      s = Math.sin(flame * 53 + x) * 1.4,
      q = Math.min(1.25, k),
      T = (w, len, cl) => {
        w *= k;
        len *= q;
        c.fillStyle = cl;
        c.beginPath();
        c.moveTo(x - w, y0);
        c.quadraticCurveTo(x - w * 0.95, y0 + len * 0.55, x + s * (len / 24), y0 + len);
        c.quadraticCurveTo(x + w * 0.95, y0 + len * 0.55, x + w, y0);
        c.fill();
      };
    T(6.6, f + 9, F[0]);
    T(5, f + 4, F[1]);
    T(3.4, f * 0.78, F[2]);
    T(1.7, f * 0.42, F[3]);
  }
  function k17Poly(c, col, pts) {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fill();
  }
  function k17R(c, col, x, y, w, h, r) {
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function k17C(c, col, x, y, r) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  // hvězda o n cípech (vnitřní poloměr ri)
  function k17Star(c, col, x, y, r, ri, n, a0) {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const rr = i % 2 ? ri : r,
        a = (a0 || 0) - Math.PI / 2 + (i * Math.PI) / n;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
  }
  // plocha s tmavší pravou částí (dvoubarevné stínování jako u Santy)
  function k17Body(c, col, col2, x, y, w, h, r, k) {
    k17R(c, col, x, y, w, h, r);
    c.save();
    c.clip();
    c.fillStyle = col2;
    c.fillRect(x + w * (1 - (k || 0.34)), y, w, h);
    c.restore();
  }
  function k17Pack(c, L, o, id) {
    // K92: barva podle pohonu (k92Tone), ne podle postavy; u = 1 pohon táhne (stoupá), 0 = klesá
    const T = k92Tone(L),
      fl = o.flame,
      gr = o.gr || 0, // K93: 1 = postava běží po zemi
      u = k17U(o) * (1 - gr),
      MT = "#6F83BD",
      MT2 = "#44568F";
    if (K59.pk[id]) return K59.pk[id](c, T, fl, u, gr, o.wp);
    if (id === "jet") {
      // raketový batoh: hranatá bedna s víkem, boční ploutvička, jedna široká tryska dolů
      k17Poly(c, T.b2, [-36, 0, -45, 15, -36, 12]);
      k17Poly(c, MT, [-31, 12, -17, 12, -14, 23, -34, 23]);
      k17R(c, MT2, -34, 20, 20, 3.5, 1);
      k17Body(c, T.b, T.b2, -38, -18, 27, 32, 7, 0.3);
      k17R(c, T.l, -38, -3, 27, 5, 0);
      k17R(c, T.t === "#FFFFFF" ? T.b2 : T.t, -36, -23, 23, 7, 3);
      k17R(c, "#050D2E", -34, 4, 11, 6, 2);
      k17R(c, T.t === "#FFFFFF" ? "#FFFFFF" : T.t, -32, 5.5, 3, 3, 1);
      k17R(c, T.t === "#FFFFFF" ? "#FFFFFF" : T.t, -27, 5.5, 3, 3, 1);
      if (fl) k17Flame(c, -24, 23, 1.25, T.fl);
    } else if (id === "prop") {
      // vrtulový batoh: kulatý batoh, stožár, vrtule se točí (zúžení listů podle cos), bez plamene
      // K92: při klesání se vrtule točí pomalu (listy jsou vidět), při tahu rychle a nad ní je rozmazaný kotouč
      const bx = -31,
        by = -47,
        w = 3 + 21 * Math.abs(Math.cos(flame * (u > 0.5 ? 55 : 13)));
      k17R(c, MT, bx - 2, by + 2, 4, 32, 1);
      k17Body(c, T.b, T.b2, -37, -15, 24, 29, 10, 0.32);
      k17R(c, T.t === "#FFFFFF" ? T.l : T.t, -37, -4, 24, 5, 0);
      k17R(c, MT2, -33, 5, 14, 5, 2);
      if (u > 0.5) {
        c.globalAlpha *= 0.4;
        c.fillStyle = T.l;
        c.beginPath();
        c.ellipse(bx, by, 25, 4.2, 0, 0, 7);
        c.fill();
        c.globalAlpha /= 0.4;
      }
      c.fillStyle = T.l;
      c.beginPath();
      c.ellipse(bx, by, w, 3.3, 0, 0, 7);
      c.fill();
      c.fillStyle = T.b2;
      c.beginPath();
      c.ellipse(bx, by, w, 3.3, 0, 0, Math.PI);
      c.fill();
      k17C(c, T.t === "#FFFFFF" ? T.b : T.t, bx, by, 3.6);
    } else if (id === "twin") {
      // dvojitá raketa: dvě štíhlé rakety (zadní výš), dva plameny
      const rk = (cx, top, bot, sh) => {
        const w = 11,
          b = sh ? shd(T.l === "#FFFFFF" ? "#EEF3FF" : T.l, 0.9) : T.l === "#FFFFFF" ? "#EEF3FF" : T.l;
        k17Poly(c, T.b2, [cx - w / 2, bot - 13, cx - w / 2 - 6, bot + 3, cx - w / 2, bot]);
        k17Poly(c, T.b2, [cx + w / 2, bot - 13, cx + w / 2 + 6, bot + 3, cx + w / 2, bot]);
        k17Body(c, b, shd(b, 0.86), cx - w / 2, top + 9, w, bot - top - 9, 4, 0.38);
        c.fillStyle = T.b;
        c.beginPath();
        c.moveTo(cx - w / 2, top + 12);
        c.quadraticCurveTo(cx - w / 2, top + 3, cx, top);
        c.quadraticCurveTo(cx + w / 2, top + 3, cx + w / 2, top + 12);
        c.fill();
        k17R(c, T.b2, cx - w / 2, top + 17, w, 3, 0);
        k17R(c, MT, cx - 4, bot - 1, 8, 4, 1);
        if (fl) k17Flame(c, cx, bot + 3, 0.72, T.fl);
      };
      rk(-20, -33, 17, 1);
      rk(-35, -25, 16, 0);
    } else if (id === "wing") {
      // křídla s tryskou: dvě šikmá lomená křídla dozadu, malý motor s tryskou
      // K92: při tahu se křídla sklopí dozadu, při klesání se roztáhnou a lehce se chvějí
      const wa = 0.17 * (1 - u) + Math.sin(flame * 9) * 0.035 * (1 - u) - 0.24 * u;
      c.save();
      c.translate(-15, -4);
      c.rotate(wa * 1.35);
      c.translate(15, 4);
      k17Poly(c, T.b2, [-12, -14, -46, -34, -58, -33, -47, -18, -18, -4]);
      c.restore();
      c.save();
      c.translate(-15, -1);
      c.rotate(wa);
      c.translate(15, 1);
      k17Poly(c, T.b, [-12, -7, -50, -22, -62, -18, -51, -5, -17, 5]);
      k17Poly(c, T.t === "#FFFFFF" ? "#FFFFFF" : T.t, [-50, -22, -62, -18, -59, -14, -48, -18]);
      k17Poly(c, T.l, [-20, -3, -48, -12, -50, -8, -21, 1]);
      c.restore();
      k17Body(c, "#EEF3FF", "#C8D6F7", -34, -6, 15, 20, 6, 0.4);
      k17Poly(c, MT, [-31, 13, -22, 13, -20, 18, -33, 18]);
      if (fl) k17Flame(c, -26.5, 17, 0.9, T.fl);
    } else if (id === "star") {
      // hvězdný motor: kulatý prstenec s hvězdou uprostřed (otáčí se), dvě obíhající jiskry, široký plamen
      const cx = -29,
        cy = -4;
      k17Poly(c, MT, [cx - 7, 9, cx + 7, 9, cx + 9, 18, cx - 9, 18]);
      k17C(c, T.b2, cx, cy, 16);
      k17C(c, T.b, cx, cy, 12.5);
      k17C(c, T.l, cx, cy, 8.5);
      k17Star(c, T.fl[0], cx, cy, 7.5, 3.3, 5, flame * 3);
      for (let i = 0; i < 2; i++) {
        const a = flame * 7 + i * Math.PI;
        k17Star(c, i ? T.t === "#FFFFFF" ? "#FFFFFF" : T.t : T.l, cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, 4, 1.4, 4, 0);
      }
      if (fl) k17Flame(c, cx, 18, 1.35, T.fl);
    } else if (id === "comet") {
      // zlatá kometa (legendární): velká zlatá raketa s hvězdou na špičce, bílé pruhy, rudé ploutve a hvězdný plamen
      const cx = -27;
      k17Poly(c, "#C81C28", [cx - 11, 2, cx - 24, 24, cx - 9, 19]);
      k17Poly(c, "#F0303A", [cx + 11, 2, cx + 22, 24, cx + 9, 19]);
      k17Body(c, T.b, T.b2, cx - 11, -26, 22, 46, 11, 0.36);
      c.save();
      c.beginPath();
      c.roundRect(cx - 11, -26, 22, 46, 11);
      c.clip();
      k17Poly(c, "#FFFFFF", [cx - 11, -6, cx + 11, -16, cx + 11, -11, cx - 11, -1]);
      k17Poly(c, "#FFFFFF", [cx - 11, 6, cx + 11, -4, cx + 11, 0, cx - 11, 10]);
      c.restore();
      k17R(c, "#F0303A", cx - 11, 12, 22, 4, 0);
      k17C(c, "#050D2E", cx, -14, 5.2);
      k17C(c, "#39B8F2", cx, -14, 3.5);
      k17C(c, "#FFFFFF", cx - 1.2, -15.3, 1.2);
      k17R(c, MT, cx - 6, 19, 12, 5, 2);
      k17Star(c, "#E09A00", cx + 1, -33, 11, 4.6, 5, 0);
      k17Star(c, "#FFFFFF", cx, -34, 10, 4.2, 5, 0);
      if (fl) {
        k17Flame(c, cx, 24, 1.5, T.fl);
        for (let i = 0; i < 3; i++) {
          const u = (flame * 2.2 + i / 3) % 1;
          k17Star(c, i % 2 ? "#FFFFFF" : "#FFE680", cx + Math.sin(i * 2.4 + flame * 9) * 6, 30 + u * 26, 3.4 * (1 - u * 0.5), 1.3, 4, 0);
        }
      }
    }
  }
  // stopy K17: nové tvary částic (kreslí shp: x vločka, r konfeta, g dáreček, a pruh záře, k korunka)
  function k17Trail(k, x, yy, L) {
    const T = k === "crown" ? TONE.leg : k17Tone(L),
      lk = k17Look(L),
      tn = k === "crown" ? "leg" : lk.tone,
      P = (a) => a[Math.floor(rnd() * a.length)],
      b = { x, y: yy, vx: R(-160, -60), vy: R(80, 200), l: R(0.2, 0.45), s: 6, r: R(0, 6.3) };
    if (K59.tr[k]) {
      K59.tr[k](b, P);
    } else if (k === "snow") {
      b.sh = rnd() < 0.25 ? "o" : "x";
      b.c = P(tn === "ice" ? ["#FFFFFF", "#D4F5FF", "#6FCBF5"] : tn === "gold" ? ["#FFFFFF", "#FFF1C2", "#FFE680"] : ["#FFFFFF", "#FFFFFF", "#FFF1C2"]);
      b.s = b.sh === "o" ? R(3, 5) : R(7, 10);
      b.l = R(0.6, 1.1);
      b.vx = R(-150, -70);
      b.vy = R(20, 110);
      b.g = R(30, 90);
    } else if (k === "conf") {
      b.sh = "r";
      b.c = P([T.p[0], T.p[1], T.p[2], lk.pal[0], lk.pal[1], T.b]);
      b.s = R(7, 11);
      b.l = R(0.55, 1);
      b.g = R(160, 280);
      b.vy = R(-80, 60);
    } else if (k === "stars") {
      if (rnd() < 0.3) {
        b.sh = "o";
        b.c = "#FFFFFF";
        b.s = R(2, 3.5);
        b.l = R(0.25, 0.5);
        b.vx = R(-200, -100);
      } else {
        b.sh = "*";
        b.c = P([T.p[0], T.p[0], T.p[1], T.p[3]]);
        b.s = R(6, 10.5);
        b.l = R(0.4, 0.85);
      }
      b.g = R(90, 220);
    } else if (k === "gifts") {
      b.sh = "g";
      b.c = P([T.b, lk.pal[0], T.b2, T.p[0]]);
      b.c2 = T.t === "#FFFFFF" ? (tn === "gold" ? "#F0303A" : "#FFFFFF") : T.t;
      if (b.c2 === b.c) b.c2 = "#FFFFFF";
      b.s = R(9, 13);
      b.l = R(0.45, 0.75);
      b.g = R(320, 440);
      b.vx = R(-170, -70);
      b.vy = R(-90, 40);
    } else if (k === "aur") {
      const A = tn === "ice" ? ["#1FBF74", "#6FCBF5", "#3D8BFF", "#7CFFC4"] : tn === "gold" ? ["#FFD21F", "#FFF1C2", "#F2B400", "#FFE680"] : ["#FF8A1F", "#F0303A", "#FFD21F", "#FF5FA2"];
      // závěs polární záře: svislé pruhy (nahoře světlejší), barva se mění pomalu, výška se vlní
      const j = Math.floor(flame * 3) % 4;
      b.sh = "a";
      b.c = A[j];
      b.c2 = shd(A[j], 0.72);
      b.s = 21 + Math.sin(flame * 11) * 7 + R(0, 3);
      b.l = R(0.8, 1.05);
      b.vx = R(-150, -142);
      b.vy = Math.sin(flame * 8) * 30;
      b.g = 0;
    } else if (k === "crown") {
      if (rnd() < 0.35) {
        b.sh = "*";
        b.c = P(["#FFFFFF", "#FFE680"]);
        b.s = R(3.5, 6);
        b.l = R(0.3, 0.6);
        b.g = 60;
      } else {
        b.sh = "k";
        b.c = "#FFD21F";
        b.s = R(13, 17);
        b.l = R(0.55, 0.95);
        b.g = R(260, 380);
        b.vy = R(-120, 20);
        b.r = R(-0.5, 0.5);
      }
    } else return mkTrail(k, x, yy);
    return b;
  }
  // tvary částic K17 (volá shp); vrací 1, když nakreslil
  function k17Shp(c, p, s2) {
    const sh = p.sh;
    if (K59.shp(c, p, s2)) return 1;
    if (sh === "wv") {
      // K95 oblouček vzduchu (srpek, do krajů se ztenčuje), cestou se rozevírá
      const z = s2 * (1 + Math.max(0, 0.5 - p.l) * 1.5);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.r);
      c.beginPath();
      c.moveTo(-z * 0.12, -z * 0.62);
      c.quadraticCurveTo(z * 0.62, 0, -z * 0.12, z * 0.62);
      c.quadraticCurveTo(z * 0.3, 0, -z * 0.12, -z * 0.62);
      c.fill();
      c.restore();
      return 1;
    }
    if (sh === "x") {
      c.save();
      c.translate(p.x, p.y);
      c.rotate((p.r || 0) + flame * 2);
      for (let i = 0; i < 3; i++) {
        c.fillRect(-s2 / 2, -s2 * 0.09, s2, s2 * 0.18);
        c.rotate(Math.PI / 3);
      }
      c.restore();
      return 1;
    }
    if (sh === "r") {
      const sq = Math.cos((p.r || 0) + flame * 9);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.r || 0);
      const hh = s2 * (0.16 + 0.3 * Math.abs(sq));
      c.fillRect(-s2 / 2, -hh / 2, s2, hh);
      c.restore();
      return 1;
    }
    if (sh === "g") {
      const h = s2 / 2;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(((p.r || 0) - 3.1) * 0.15);
      c.fillRect(-h, -h * 0.7, s2, s2 * 0.85);
      c.fillStyle = shd(p.c, 0.8);
      c.fillRect(h * 0.35, -h * 0.7, h * 0.65, s2 * 0.85);
      c.fillStyle = p.c2 || "#FFFFFF";
      c.fillRect(-h * 0.16, -h * 0.7, h * 0.32, s2 * 0.85);
      c.fillRect(-h * 1.08, -h * 0.85, s2 * 1.08, h * 0.3);
      c.beginPath();
      c.arc(-h * 0.3, -h * 1.05, h * 0.3, 0, 7);
      c.arc(h * 0.3, -h * 1.05, h * 0.3, 0, 7);
      c.fill();
      c.restore();
      return 1;
    }
    if (sh === "a") {
      // pruh závěsu: nahoře světlý lem, dole tmavší; husté pruhy vedle sebe dají vlnící se pás
      const w = s2 * 0.42;
      c.fillRect(p.x - w / 2, p.y - s2 * 0.45, w, s2 * 0.6);
      c.fillStyle = p.c2 || p.c;
      c.fillRect(p.x - w / 2, p.y + s2 * 0.15, w, s2 * 0.4);
      c.fillStyle = "#FFFFFF";
      c.fillRect(p.x - w / 2, p.y - s2 * 0.6, w, s2 * 0.15);
      return 1;
    }
    if (sh === "k") {
      const h = s2 / 2;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.r || 0);
      c.beginPath();
      c.moveTo(-h, h * 0.55);
      c.lineTo(-h, -h * 0.45);
      c.lineTo(-h * 0.5, h * 0.05);
      c.lineTo(0, -h * 0.75);
      c.lineTo(h * 0.5, h * 0.05);
      c.lineTo(h, -h * 0.45);
      c.lineTo(h, h * 0.55);
      c.closePath();
      c.fill();
      c.fillStyle = "#E09A00";
      c.fillRect(-h, h * 0.3, s2, h * 0.25);
      c.fillStyle = "#F0303A";
      c.beginPath();
      c.arc(0, h * 0.05, h * 0.17, 0, 7);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(-h, -h * 0.5, h * 0.14, 0, 7);
      c.arc(0, -h * 0.8, h * 0.14, 0, 7);
      c.arc(h, -h * 0.5, h * 0.14, 0, 7);
      c.fill();
      c.restore();
      return 1;
    }
    return 0;
  }
  // >>> K95 – JAK POHON VYPOUŠTÍ STOPU (vlastní náhoda, trať se nemění). Nový pohon bez zvláštního pravidla = plynulý proud.
  // vrtule: kousky odlétají od listů do stran, řidčeji · dělo: shluk jen v okamžiku výstřelu, směrem z hlavně · ostatní: beze změny
  function k95Dej(q, pk, mk, px, py) {
    if (pk !== "prop" && pk !== "delo") return void q.push(mk());
    const sd = seed;
    seed = K17.cs;
    try {
      if (pk === "prop") {
        if (rnd() < 0.45) {
          const p = mk(),
            s = rnd() < 0.5 ? -1 : 1;
          p.x = px - 31 + s * R(8, 22);
          p.y = py - 42 + R(-2, 4);
          p.vx = -90 + s * R(60, 170);
          p.vy = R(-40, 70);
          q.push(p);
        }
      } else if ((flame * 5) % 1 < 0.24)
        for (let i = 0; i < 2; i++) {
          const p = i ? Object.assign({}, mk()) : mk(),
            v = R(210, 400),
            a = 0.62 + R(-0.32, 0.32);
          p.x = px - 41 + R(-4, 4);
          p.y = py + 23 + R(-4, 4);
          p.vx = -Math.sin(a) * v - 40;
          p.vy = Math.cos(a) * v * 0.8;
          q.push(p);
        }
    } finally {
      K17.cs = seed;
      seed = sd;
    }
  }
  // Dračí křídla: jedno mávnutí = jeden malý poryv větru pod křídly (tři obloučky vzduchu a pár obláčků). Patří k pohonu, ne ke stopě: je vždycky, i s Bez stopy
  function k95Vitr(q, px, py) {
    const sd = seed;
    seed = K17.cs;
    try {
      const a = 2.45; // směr poryvu: dozadu a dolů
      [[14, 20, 0], [30, 28, 1], [46, 20, 0]].forEach((w, i) =>
        q.push({ x: px - 30 + Math.cos(a) * w[0], y: py + 4 + Math.sin(a) * w[0], vx: Math.cos(a) * (95 + i * 45), vy: Math.sin(a) * (95 + i * 45), l: 0.5 - i * 0.04, s: w[1], sh: "wv", r: a, g: 0, c: w[2] ? "#FFFFFF" : "#BCD0FF" }),
      );
      for (let i = 0; i < 4; i++) q.push({ x: px - 40 + R(-14, 12), y: py + R(6, 24), vx: R(-190, -90), vy: R(40, 130), l: R(0.25, 0.45), s: R(4, 8), sh: "o", g: 0, c: "#D5E2FF" });
    } finally {
      K17.cs = seed;
      seed = sd;
    }
  }
  // Ohnivá křídla (K96): jedno mávnutí = hrst žhavých jisker a pár per
  function k96Zar(q, px, py) {
    const sd = seed;
    seed = K17.cs;
    try {
      for (let i = 0; i < 9; i++) q.push({ x: px - 40 + R(-18, 14), y: py + R(-4, 22), vx: R(-210, -80), vy: R(20, 150), l: R(0.3, 0.6), s: R(4, 9), sh: "o", g: R(-160, -40), c: ["#FFD21F", "#FF7A1F", "#E23A1C", "#FFF1A8"][i % 4] });
    } finally {
      K17.cs = seed;
      seed = sd;
    }
  }
  const k95Mavnuti = (pk, q, px, py) => (pk === "ohnkr" ? k96Zar : k95Vitr)(q, px, py);
  // <<< K95
  // malé efekty pohonů K17 za letu (jiskry hvězdného motoru a komety); vlastní náhoda, hra se nemění
  function k17Fx(pk, px, py) {
    if (lowFx || sel.trail === "none" || pk === "draci" || (pk !== "star" && pk !== "comet" && pk !== "prop" && pk !== "delo" && pk !== "draci")) return;
    const sd = seed;
    seed = K17.cs;
    try {
      // vrtulový batoh: vzduch od vrtule dolů
      if (pk === "prop") {
        if (rnd() < 0.2) parts.push({ x: px - 31 + R(-14, 14), y: py - 44, vx: R(-60, 0), vy: R(60, 160), l: R(0.25, 0.5), s: R(4, 7), sh: "o", g: 0, c: "#D5E2FF" });
      } else if (pk === "delo" || pk === "draci") {
        // K92: dělo kouří z hlavně; celý set (postava i pohon) jiskří v barvě setu
        const L = loadout(),
          d = pk === "delo";
        if (d && rnd() < 0.3) parts.push({ x: px - 42 + R(-3, 3), y: py + 24 + R(-2, 4), vx: R(-170, -90), vy: R(30, 110), l: R(0.35, 0.65), s: R(7, 12), sh: "o", g: -40, c: "rgba(226,232,246,.7)" });
        if (k92Set(L) && rnd() < 0.28) parts.push({ x: px + (d ? -42 : -40) + R(-10, 6), y: py + (d ? 26 : R(-22, 10)), vx: R(-170, -80), vy: R(-10, 90), l: R(0.35, 0.6), s: R(4.5, 7), sh: "*", g: 50, c: rnd() < 0.4 ? "#FFFFFF" : K92.SET[pk][1] });
      } else if (rnd() < 0.3) {
        const T = k92Tone(loadout());
        parts.push({ x: px + (pk === "star" ? -29 : -27) + R(-6, 6), y: py + R(16, 30), vx: R(-150, -80), vy: R(20, 90), l: R(0.3, 0.55), s: R(4, 6.5), sh: "*", g: 40, c: rnd() < 0.5 ? "#FFFFFF" : T.p[0] });
      }
    } finally {
      K17.cs = seed;
      seed = sd;
    }
  }
  function pack(c, L, o) {
    if (K17P[L.pack]) return k17Pack(c, L, o, L.pack);
    const id = L.pack,
      fl = o.flame,
      E = (x, y, rx, ry, a) => {
        c.beginPath();
        c.ellipse(x, y, rx, ry, a || 0, 0, 7);
        c.fill();
      },
      F = (x, col) => {
        if (!fl) return;
        const f = 16 + Math.sin(flame * 40) * 5 + Math.sin(flame * 67 + x) * 2,
          s = Math.sin(flame * 53 + x) * 1.4,
          T = (w, len, cl) => {
            c.fillStyle = cl;
            c.beginPath();
            c.moveTo(x - w, 22);
            c.quadraticCurveTo(x - w * 0.95, 22 + len * 0.55, x + s * (len / 24), 22 + len);
            c.quadraticCurveTo(x + w * 0.95, 22 + len * 0.55, x + w, 22);
            c.fill();
          };
        T(6.6, f + 9, col ? "#2B86CC" : "#F0303A");
        T(5, f + 4, col || "#FF8A1F");
        T(3.4, f * 0.78, col ? "#D4F5FF" : "#FFD21F");
        T(1.7, f * 0.42, col ? "#ffffff" : "#FFF7D6");
      };
    if (id === "sack") {
      c.fillStyle = "#19A866";
      c.fillRect(-28, -27, 9, 9);
      c.fillStyle = "#FFE680";
      c.fillRect(-24.5, -27, 2, 9);
      c.beginPath();
      c.arc(-25.5, -28, 1.8, 0, 7);
      c.arc(-22, -28, 1.8, 0, 7);
      c.fill();
      c.fillStyle = "#3D8BFF";
      c.fillRect(-21, -24, 7, 7);
      c.fillStyle = "#f8fafc";
      c.fillRect(-21, -21.5, 7, 1.6);
      c.fillStyle = "#8b5e34";
      c.beginPath();
      c.moveTo(-29, -13);
      c.quadraticCurveTo(-41, -5, -39, 8);
      c.quadraticCurveTo(-37, 22, -24, 22);
      c.quadraticCurveTo(-10, 21, -11, 6);
      c.quadraticCurveTo(-12, -5, -19, -13);
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(0,0,0,.16)";
      E(-17, 9, 5, 10, 0.1);
      c.fillStyle = "rgba(255,255,255,.13)";
      E(-33, 2, 3.5, 8, 0.15);
      c.fillStyle = "#7a5130";
      c.beginPath();
      c.moveTo(-29, -12);
      c.lineTo(-34, -20);
      c.quadraticCurveTo(-30, -18, -27, -21);
      c.quadraticCurveTo(-24, -18, -21, -21);
      c.quadraticCurveTo(-18, -18, -15, -20);
      c.lineTo(-19, -12);
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(0,0,0,.18)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-27, -19);
      c.lineTo(-26, -13);
      c.moveTo(-21, -19);
      c.lineTo(-22, -13);
      c.stroke();
      c.fillStyle = "#a47148";
      c.save();
      c.translate(-29, 11);
      c.rotate(-0.2);
      c.fillRect(-4, -3.5, 8, 7);
      c.strokeStyle = "#5b3a1e";
      c.lineWidth = 0.9;
      c.setLineDash([1.6, 1.4]);
      c.strokeRect(-4, -3.5, 8, 7);
      c.setLineDash([]);
      c.restore();
      c.strokeStyle = "#FFE680";
      c.lineWidth = 2.5;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-30, -12);
      c.lineTo(-18, -12);
      c.stroke();
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-24, -12);
      c.quadraticCurveTo(-28, -6, -26, -3);
      c.moveTo(-24, -12);
      c.quadraticCurveTo(-21, -7, -22.5, -4);
      c.stroke();
      c.fillStyle = "#FFE680";
      c.beginPath();
      c.arc(-24, -12, 1.8, 0, 7);
      c.fill();
    } else if (id === "prop") {
      c.fillStyle = "#475569";
      c.beginPath();
      c.roundRect(-30, -8, 13, 22, 5);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.16)";
      c.fillRect(-28, -5, 2.4, 15);
      c.fillStyle = "rgba(0,0,0,.2)";
      c.fillRect(-21, -4, 2.5, 14);
      c.fillStyle = "#334155";
      for (let i = 0; i < 3; i++) c.fillRect(-26, 2 + i * 3, 6, 1.4);
      c.fillStyle = fl ? (Math.floor(flame * 8) % 2 ? "#4ade80" : "#bbf7d0") : "#4ade80";
      c.beginPath();
      c.arc(-23.5, -3, 1.6, 0, 7);
      c.fill();
      c.strokeStyle = "#94a3b8";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-23.5, -8);
      c.lineTo(-23.5, -40);
      c.stroke();
      c.strokeStyle = "rgba(255,255,255,.45)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-24.3, -10);
      c.lineTo(-24.3, -38);
      c.stroke();
      c.fillStyle = "#334155";
      c.fillRect(-26.5, -11, 6, 3);
      const sp = flame * (fl ? 38 : 9),
        w = Math.abs(Math.sin(sp)) * 24 + 3;
      if (fl) {
        c.fillStyle = "rgba(226,232,240,.25)";
        E(-23.5, -41, 26, 4.5);
      }
      c.fillStyle = "rgba(226,232,240,.95)";
      E(-23.5 - w / 2, -41, w / 2, 3.4);
      c.fillStyle = "rgba(148,163,184,.95)";
      E(-23.5 + w / 2, -41, w / 2, 3.4);
      c.fillStyle = "#F0303A";
      c.beginPath();
      c.arc(-23.5, -41, 3.2, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.7)";
      c.beginPath();
      c.arc(-24.6, -42.1, 1, 0, 7);
      c.fill();
    } else if (id === "soda") {
      c.save();
      c.translate(-24, 2);
      c.rotate(0.12);
      c.fillStyle = "#FF8A1F";
      c.beginPath();
      c.roundRect(-8, -16, 16, 30, 6);
      c.fill();
      c.fillStyle = "#ea580c";
      c.fillRect(-6, -15.5, 12, 1.4);
      c.fillRect(-7, -12.5, 14, 1.4);
      c.fillStyle = "rgba(0,0,0,.14)";
      c.fillRect(3.5, -11, 3, 22);
      c.fillStyle = "#fff";
      c.fillRect(-8, -6, 16, 9);
      c.fillStyle = "#F0303A";
      c.fillRect(-8, 1.5, 16, 1.5);
      c.fillStyle = "#FF8A1F";
      c.beginPath();
      c.arc(0, -1.5, 3, 0, 7);
      c.fill();
      c.fillStyle = "#FFD21F";
      c.beginPath();
      c.arc(-0.8, -2.3, 1, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.45)";
      c.fillRect(-5.5, -11, 2.2, 4);
      c.fillRect(-5.5, 5, 2.2, 7);
      c.fillStyle = "#fdba74";
      c.beginPath();
      c.moveTo(-5, 14);
      c.lineTo(5, 14);
      c.lineTo(3, 21);
      c.lineTo(-3, 21);
      c.fill();
      c.fillStyle = "#1d4ed8";
      c.beginPath();
      c.roundRect(-3.8, 20.5, 7.6, 4.5, 1.2);
      c.fill();
      c.fillStyle = "#60a5fa";
      c.fillRect(-2.6, 21.3, 1.2, 3);
      c.restore();
      if (fl) {
        const cl = ["rgba(255,237,213,.9)", "rgba(254,215,170,.85)", "rgba(255,255,255,.85)"];
        for (let i = 0; i < 6; i++) {
          c.fillStyle = cl[i % 3];
          c.beginPath();
          c.arc(-26 + Math.sin(flame * 30 + i * 2) * (2 + i * 0.8), 29 + i * 4.5 + ((flame * 40) % 4.5), 3.2 - i * 0.38, 0, 7);
          c.fill();
        }
      }
    } else if (id === "tanks") {
      c.fillStyle = "#78350f";
      c.fillRect(-38, -1, 20, 4);
      for (const x of [-33, -23]) {
        c.fillStyle = "#64748b";
        c.fillRect(x - 3, 17, 6, 3.5);
        c.fillStyle = "#475569";
        c.fillRect(x - 3.6, 20.5, 7.2, 2);
        c.fillStyle = "#e2e8f0";
        c.beginPath();
        c.roundRect(x - 5, -16, 10, 34, 5);
        c.fill();
        c.fillStyle = "rgba(0,0,0,.12)";
        c.fillRect(x + 1.5, -12, 3, 26);
        c.fillStyle = "rgba(255,255,255,.8)";
        c.fillRect(x - 3.2, -11, 1.8, 22);
        c.fillStyle = "#3D8BFF";
        c.fillRect(x - 5, -7, 10, 4);
        c.fillStyle = "#1d4ed8";
        c.fillRect(x - 5, -3.6, 10, 0.9);
        c.fillStyle = "#94a3b8";
        c.fillRect(x - 1.8, -19, 3.6, 3.5);
        c.fillStyle = "#475569";
        c.fillRect(x - 3, -20, 6, 1.6);
        c.fillStyle = "#b45309";
        c.fillRect(x - 5, 0, 10, 2.4);
        F(x, "#39B8F2");
      }
      c.fillStyle = "#f8fafc";
      c.beginPath();
      c.arc(-33, 8, 2.8, 0, 7);
      c.fill();
      c.strokeStyle = "#475569";
      c.lineWidth = 0.9;
      c.stroke();
      c.strokeStyle = "#F0303A";
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-33, 8);
      c.lineTo(-33 + Math.cos(fl ? -0.6 + Math.sin(flame * 20) * 0.2 : -2.2) * 2.2, 8 + Math.sin(fl ? -0.6 : -2.2) * 2.2);
      c.stroke();
    } else if (id === "bat" || id === "angel") {
      const a = Math.sin(flame * (fl ? 26 : 5)) * (fl ? 0.5 : 0.18),
        col = id === "bat" ? "#4c1d95" : "#f8fafc",
        col2 = id === "bat" ? "#2e1065" : "#cbd5e1";
      c.save();
      c.translate(-10, -6);
      c.rotate(-0.5 + a);
      if (id === "bat") {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(-22, -18, -44, -26);
        c.quadraticCurveTo(-30, -10, -27, 10);
        c.quadraticCurveTo(-19, 3, -12, 14);
        c.quadraticCurveTo(-6, 7, 0, 8);
        c.closePath();
        c.fill();
        c.fillStyle = "rgba(255,255,255,.07)";
        c.beginPath();
        c.moveTo(-3, 2);
        c.quadraticCurveTo(-22, -15, -40, -22);
        c.quadraticCurveTo(-24, -6, -24, 6);
        c.closePath();
        c.fill();
        c.strokeStyle = col2;
        c.lineWidth = 2;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(-22, -18, -44, -26);
        c.moveTo(-14, -9);
        c.lineTo(-27, 10);
        c.moveTo(-6, -4);
        c.lineTo(-12, 14);
        c.stroke();
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-14, -9);
        c.lineTo(-37, -11);
        c.stroke();
        c.fillStyle = "#1e1b4b";
        c.beginPath();
        c.moveTo(-15, -11);
        c.lineTo(-19, -15);
        c.lineTo(-13, -12.5);
        c.fill();
      } else {
        for (let i = 0; i < 5; i++) {
          c.fillStyle = "#e2e8f0";
          E(-15 - i * 7, -9 + i * 4.8, 18 - i * 1.8, 5.5, -0.5 + i * 0.12);
        }
        c.strokeStyle = col2;
        c.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.ellipse(-15 - i * 7, -9 + i * 4.8, 18 - i * 1.8, 5.5, -0.5 + i * 0.12, 0, 7);
          c.stroke();
        }
        for (let i = 0; i < 3; i++) {
          c.fillStyle = col;
          E(-9 - i * 6, -7 + i * 3.6, 11 - i * 1.5, 5, -0.55 + i * 0.12);
          c.beginPath();
          c.ellipse(-9 - i * 6, -7 + i * 3.6, 11 - i * 1.5, 5, -0.55 + i * 0.12, 0, 7);
          c.stroke();
        }
      }
      c.restore();
    } else if (id === "cloud") {
      const P = [
        [-34, 14, 9],
        [-24, 8, 11],
        [-14, 14, 9],
        [-24, 18, 9],
      ];
      c.fillStyle = "rgba(148,163,184,.45)";
      E(-24, 23, 16, 4);
      c.fillStyle = "#cbd5e1";
      for (const q of P) {
        c.beginPath();
        c.arc(q[0], q[1], q[2], 0, 7);
        c.fill();
      }
      c.fillStyle = "#f8fafc";
      for (const q of P) {
        c.beginPath();
        c.arc(q[0] - 1, q[1] - 2.2, q[2] - 1.6, 0, 7);
        c.fill();
      }
      c.fillStyle = "#fff";
      E(-28, 3, 4, 2.4, -0.4);
      E(-37, 10, 2.4, 1.6, -0.6);
      if (fl) {
        for (let i = 0; i < 4; i++) {
          const u = ((flame * 3.2 + i * 0.37) % 1);
          c.fillStyle = "rgba(125,211,252," + (0.9 - u * 0.6).toFixed(2) + ")";
          E(-33 + i * 6, 27 + u * 16, 1.3, 3);
        }
      }
    } else if (id === "ext") {
      c.save();
      c.translate(-25, 2);
      c.rotate(0.08);
      c.fillStyle = "#C81C28";
      c.beginPath();
      c.roundRect(-8, -16, 16, 34, 7);
      c.fill();
      c.fillStyle = "rgba(0,0,0,.16)";
      c.fillRect(3.5, -11, 3, 25);
      c.fillStyle = "#991b1b";
      c.fillRect(-7.5, 14, 15, 2.2);
      c.fillStyle = "rgba(255,255,255,.3)";
      c.fillRect(-5, -12, 3, 26);
      c.fillStyle = "#f8fafc";
      c.fillRect(-8, -3, 16, 8);
      c.fillStyle = "#C81C28";
      c.fillRect(-5, -1, 10, 1.5);
      c.fillRect(-5, 2, 10, 1.5);
      c.fillStyle = "#111827";
      c.fillRect(-3, -22, 6, 7);
      c.fillStyle = "#f8fafc";
      c.beginPath();
      c.arc(-5.5, -18, 2.6, 0, 7);
      c.fill();
      c.strokeStyle = "#111827";
      c.lineWidth = 0.9;
      c.stroke();
      c.strokeStyle = "#1FBF74";
      c.lineWidth = 1.1;
      c.beginPath();
      c.arc(-5.5, -18, 1.7, 3.4, 4.6);
      c.stroke();
      c.strokeStyle = "#111827";
      c.lineWidth = 3;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0, -21);
      c.lineTo(9, -23);
      c.moveTo(2, -19);
      c.quadraticCurveTo(14, -14, 4, 22);
      c.stroke();
      c.fillStyle = "#374151";
      c.beginPath();
      c.moveTo(1.5, 19.5);
      c.lineTo(6.5, 19.5);
      c.lineTo(7.5, 25.5);
      c.lineTo(0.5, 25.5);
      c.fill();
      c.restore();
      if (fl) {
        const f = Math.sin(flame * 36),
          Q = [
            [-21, 32, 7 + f],
            [-27, 38, 8 - f],
            [-17, 40, 6 + f],
            [-23, 46, 9],
          ];
        c.fillStyle = "rgba(203,213,225,.9)";
        for (const q of Q) {
          c.beginPath();
          c.arc(q[0] + 1, q[1] + 1.5, q[2], 0, 7);
          c.fill();
        }
        c.fillStyle = "rgba(248,250,252,.95)";
        for (const q of Q) {
          c.beginPath();
          c.arc(q[0], q[1], q[2] - 1, 0, 7);
          c.fill();
        }
      }
    } else if (id === "chair") {
      const sp = flame * (fl ? 14 : 3);
      c.strokeStyle = "#334155";
      c.lineWidth = 4;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0, 22);
      c.lineTo(0, 34);
      c.stroke();
      c.strokeStyle = "rgba(255,255,255,.25)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-0.8, 24);
      c.lineTo(-0.8, 32);
      c.stroke();
      for (const dx of [-14, 0, 14]) {
        c.strokeStyle = "#334155";
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(0, 34);
        c.lineTo(dx, 38);
        c.stroke();
        c.fillStyle = "#111827";
        c.beginPath();
        c.arc(dx, 40, 3.6, 0, 7);
        c.fill();
        c.strokeStyle = "#64748b";
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(dx + Math.cos(sp) * 3, 40 + Math.sin(sp) * 3);
        c.lineTo(dx - Math.cos(sp) * 3, 40 - Math.sin(sp) * 3);
        c.stroke();
      }
      c.fillStyle = "#1f2937";
      c.beginPath();
      c.roundRect(-30, -22, 10, 40, 5);
      c.fill();
      c.strokeStyle = "rgba(255,255,255,.1)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-29, -8);
      c.lineTo(-21, -8);
      c.moveTo(-29, 4);
      c.lineTo(-21, 4);
      c.stroke();
      c.fillStyle = "rgba(255,255,255,.12)";
      c.fillRect(-28, -18, 3, 30);
      c.fillStyle = "#374151";
      c.beginPath();
      c.roundRect(-20, 16, 40, 8, 4);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.14)";
      c.fillRect(-16, 17, 32, 1.6);
      c.fillStyle = "#94a3b8";
      c.beginPath();
      c.moveTo(-40, 13);
      c.lineTo(-44, 20);
      c.lineTo(-38, 18);
      c.fill();
      c.beginPath();
      c.roundRect(-40, 2, 10, 16, 4);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.4)";
      c.fillRect(-38.5, 5, 1.8, 10);
      c.fillStyle = "#F0303A";
      c.fillRect(-40, 10, 10, 2.4);
      c.beginPath();
      c.moveTo(-40, 2);
      c.lineTo(-35, -5);
      c.lineTo(-30, 2);
      c.fill();
      c.fillStyle = "#475569";
      c.fillRect(-42, 8, 2.2, 8);
      if (fl) {
        const f = 10 + Math.sin(flame * 40) * 4 + Math.sin(flame * 63) * 1.5,
          H = (w, len, cl) => {
            c.fillStyle = cl;
            c.beginPath();
            c.moveTo(-42, 12 - w);
            c.quadraticCurveTo(-42 - len * 0.55, 12 - w * 0.9, -42 - len, 12 + Math.sin(flame * 51) * 0.8);
            c.quadraticCurveTo(-42 - len * 0.55, 12 + w * 0.9, -42, 12 + w);
            c.fill();
          };
        H(4, f + 10, "#FF8A1F");
        H(2.6, f + 3, "#FFD21F");
        H(1.2, f * 0.5, "#fff7d6");
      }
    } else if (id === "duck") {
      c.save();
      c.translate(0, 8);
      c.fillStyle = "#facc15";
      E(-4, 20, 30, 13);
      c.beginPath();
      c.moveTo(-34, 16);
      c.quadraticCurveTo(-42, 8, -36, 4);
      c.quadraticCurveTo(-30, 12, -24, 12);
      c.fill();
      c.fillStyle = "rgba(180,83,9,.25)";
      E(-6, 26, 26, 6);
      c.fillStyle = "rgba(255,255,255,.35)";
      E(-22, 15, 6, 2.2, -0.25);
      c.fillStyle = "#FFD21F";
      c.beginPath();
      c.moveTo(-22, 13);
      c.quadraticCurveTo(-10, 6, 2, 13);
      c.quadraticCurveTo(-8, 21, -22, 13);
      c.fill();
      c.strokeStyle = "#F2B400";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-17, 14.5);
      c.quadraticCurveTo(-10, 12, -3, 14.5);
      c.stroke();
      c.fillStyle = "#facc15";
      c.beginPath();
      c.arc(26, 6, 11, 0, 7);
      c.fill();
      c.fillStyle = "#FF8A1F";
      E(37, 9, 7, 3.6, 0.1);
      c.fillStyle = "#ea580c";
      E(36.5, 10.6, 5.5, 1.6, 0.1);
      c.fillStyle = "rgba(244,114,182,.45)";
      E(29, 10, 2.6, 1.6);
      c.fillStyle = "#111";
      c.beginPath();
      c.arc(28, 3, 2, 0, 7);
      c.fill();
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(28.6, 2.3, 0.7, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.5)";
      c.beginPath();
      c.arc(22, 1, 3, 0, 7);
      c.fill();
      c.fillStyle = "#facc15";
      E(24, -5, 2, 3.5, -0.4);
      if (fl) {
        for (let i = 0; i < 4; i++) {
          c.fillStyle = i % 2 ? "rgba(255,255,255,.85)" : "rgba(186,230,253,.85)";
          c.beginPath();
          c.arc(-30 - i * 7 + Math.sin(flame * 30 + i) * 2, 30 + i * 3 + Math.sin(flame * 22 + i * 2), 3.6 - i * 0.6, 0, 7);
          c.fill();
        }
      }
      c.restore();
    } else if (id === "ufo") {
      if (fl) {
        c.fillStyle = "rgba(34,211,238,.2)";
        c.beginPath();
        c.moveTo(-16, 34);
        c.lineTo(16, 34);
        c.lineTo(26, 62);
        c.lineTo(-26, 62);
        c.fill();
        c.fillStyle = "rgba(165,243,252,.22)";
        for (let i = 0; i < 2; i++) {
          const u = (flame * 1.6 + i * 0.5) % 1,
            yy = 36 + u * 24,
            ww = 16 + u * 9;
          c.fillRect(-ww, yy, ww * 2, 2.4);
        }
      }
      c.fillStyle = "#475569";
      E(0, 35, 16, 5);
      c.fillStyle = "#22d3ee";
      E(0, 37.5, 6, 2);
      c.fillStyle = "#64748b";
      E(0, 33, 34, 8);
      c.fillStyle = "#cbd5e1";
      E(0, 30, 34, 7);
      c.fillStyle = "#e2e8f0";
      E(0, 28.4, 28, 3.6);
      c.fillStyle = "rgba(255,255,255,.7)";
      E(-14, 26.8, 8, 1.2);
      for (let i = -2; i <= 2; i++) {
        const on = (Math.floor(flame * 6) + i + 9) % 3;
        c.fillStyle = on ? "rgba(34,211,238,.3)" : "rgba(253,224,71,.3)";
        c.beginPath();
        c.arc(i * 12, 31.5, 4, 0, 7);
        c.fill();
        c.fillStyle = on ? "#22d3ee" : "#FFD21F";
        c.beginPath();
        c.arc(i * 12, 31.5, 2.4, 0, 7);
        c.fill();
      }
    } else {
      // raketa ve stylu Arkáda: plné barvy, dvoubarevné stínování, okénko, pruhy (souřadnice návrhu, viz ART)
      // K17: základní raketa (bez dřív koupené barvy) se přebarví do palety postavy: špička a ploutve = hlavní barva,
      // horní pruh = doplňková (pro červeného Santu vychází původní vzhled)
      // K92: barva už není podle postavy, ale podle barvy rakety (výchozí červená = dřívější vzhled u červeného Santy);
      // starší celobarevné rakety (red, cyan, pink, gold, black, rainbow) se kreslí jako dřív
      const T92 = k92Tone(L),
        def = !L.pv || !/^(red|cyan|pink|gold|black|rainbow)$/.test(L.pv),
        kp = [T92.b, T92.t],
        rk = def ? "#EEF3FF" : vCol("rocket", "rk", L.pv)[0],
        rk2 = def ? "#C8D6F7" : shd(rk),
        cap = def ? kp[0] : { red: "#FFF1C2", cyan: "#FFFFFF", pink: "#FFE3F1", gold: "#FFF7D6", black: "#FFAE2B", rainbow: "#FFFFFF" }[L.pv] || "#F0303A",
        cap2 = def ? shd(kp[0], 0.82) : shd(cap, 0.84),
        fin = def ? shd(kp[0], 0.82) : rk2,
        fin2 = def ? shd(kp[0], 0.68) : shd(rk2, 0.8),
        str = def ? (kp[1] === "#FFFFFF" ? shd(kp[0], 0.82) : kp[1]) : "#FFD21F";
      c.save();
      c.translate(0, 2);
      c.scale(ART.k, ART.k);
      c.translate(-129, -150);
      c.fillStyle = fin2;
      c.fill(ART.rk.finL);
      c.fillStyle = fin;
      c.fill(ART.rk.finR);
      c.fillStyle = rk;
      c.beginPath();
      c.roundRect(30, 80, 54, 116, 14);
      c.fill();
      c.fillStyle = rk2;
      c.beginPath();
      c.roundRect(62, 80, 22, 116, [0, 14, 14, 0]);
      c.fill();
      c.fillStyle = cap;
      c.fill(ART.rk.nose);
      c.fillStyle = cap2;
      c.fill(ART.rk.nose2);
      c.fillStyle = str;
      c.fillRect(30, 108, 54, 7);
      // K17: spodní pruh a rámeček okýnka v paletě postavy (sklo zůstává světlé)
      c.fillStyle = def ? shd(kp[0], 0.66) : "#2B5BE0";
      c.fillRect(30, 172, 54, 7);
      c.fillStyle = def ? shd(kp[0], 0.45) : "#050D2E";
      c.beginPath();
      c.arc(55, 140, 14, 0, 7);
      c.fill();
      c.fillStyle = def ? k17Tint(kp[1] === "#FFFFFF" ? kp[0] : kp[1], 0.55) : "#39B8F2";
      c.beginPath();
      c.arc(55, 140, 9, 0, 7);
      c.fill();
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(51.5, 136.5, 3.2, 0, 7);
      c.fill();
      c.fillStyle = "#6F83BD";
      c.beginPath();
      c.roundRect(38, 192, 38, 13, 4);
      c.fill();
      c.fillStyle = "#44568F";
      c.beginPath();
      c.roundRect(44, 200, 26, 8, 2);
      c.fill();
      c.restore();
      if (fl) k17Flame(c, -24.5, 22, 1, sel.trail === "ice" && !o.pv ? TONE.ice.fl : def ? T92.fl : TONE.warm.fl);
    }
  }
