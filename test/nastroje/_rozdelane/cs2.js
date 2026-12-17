  // ----- jednotlivé obrazy: bg(c, low) = neměnné pozadí, draw(c, T, low) = pohyblivé věci, caps = titulky [od, do, text]
  const csHop = (T, t0, d, h) => (T > t0 && T < t0 + d ? Math.sin(((T - t0) / d) * Math.PI) * h : 0);
  const csMix = (a, b, u) => a + (b - a) * u;
  // společný odlet Santy po dráze: vrací [x, y, natočení, letí]
  function csFly(T, x, y, dirx, diry, len) {
    const u = clamp01((T - PDT.look) / (PDT.fly - PDT.look)),
      e = u * u;
    return [x + dirx * e * len, y + diry * e * len - Math.sin(Math.min(1, u * 3) * Math.PI) * 14, Math.atan2(diry, dirx) * 0.45 * Math.min(1, u * 4), u > 0];
  }
  // --- ÚVOD: Krampus sebere Santovi pytel nad lesem
  CS.SC.i = {
    caps: [[2.1, 4.7, "Krampus ukradl dárky!"]],
    bg(c, low) {
      csSky(c, 51, 420);
      csMoon(c, 1000, 226, 100, low);
      csCloud(c, "#24479F", 120, 150, 190, 20);
      csCloud(c, "#24479F", 170, 168, 150, 16);
      csCloud(c, "#24479F", 640, 118, 170, 18);
      csCloud(c, "#152C73", 420, 300, 220, 20);
      csCloud(c, "#152C73", 480, 318, 150, 16);
      cF(c, "#1A3488", "M0 520 L150 380 L250 470 L400 330 L560 500 L700 410 L860 520 L1010 400 L1150 500 L1280 420 V720 H0Z");
      cF(c, "#142A70", "M400 330 L560 500 L520 520 L455 420Z M150 380 L250 470 L230 500 L185 430Z M1010 400 L1150 500 L1110 520 L1050 450Z M700 410 L860 520 H800Z");
      cF(c, "#7F9BE4", "M400 330 L436 368 L414 362 L400 376 L386 360 L366 368Z M150 380 L176 404 L160 400 L150 412 L140 400 L126 402Z M1010 400 L1040 426 L1022 420 L1010 434 L998 420 L982 424Z");
      cF(c, "#1F3F9E", "M0 520 Q200 470 420 520 T860 510 T1280 500 V720H0Z");
      const r = csRng(5);
      for (let i = 0; i < 16; i++) csTreeD(c, 30 + i * 82 + r() * 30, 536 + r() * 14, 46 + r() * 30);
      cF(c, "#3158C4", "M0 560 Q240 520 500 566 T980 560 T1280 552 V720H0Z");
      for (let i = 0; i < 9; i++) csTree(c, 60 + i * 150 + r() * 50, 640 + r() * 20, 110 + r() * 50, true);
      cF(c, "#7C9AE8", "M0 610 Q300 574 620 612 T1280 600 V720H0Z");
    },
    fg(c) {
      csTree(c, 70, 730, 250);
      csTree(c, 1210, 740, 280);
      csTree(c, 1090, 700, 150);
    },
    draw(c, T, low) {
      const sx0 = 430,
        bob = Math.sin(T * 3) * 10;
      let sx = csMix(-140, sx0, 1 - Math.pow(1 - clamp01(T / 1.3), 3)),
        sy = 372 + bob,
        rot = 0;
      const grab = 1.95,
        got = T >= grab;
      if (got && T < grab + 0.5) sx += Math.sin(T * 60) * 5 * (1 - (T - grab) / 0.5);
      if (T > 3.5) {
        const u = clamp01((T - 3.5) / 1.2),
          e = u * u;
        sx += e * 1100;
        sy -= e * 130;
        rot = -0.22 * Math.min(1, u * 4);
      }
      // Krampus: nálet zprava shora, sebrání pytle, výsměch, útěk přes měsíc
      let kx, ky, ks = 0.62, krot = 0, flip = true;
      if (T < grab) {
        const u = clamp01((T - 0.6) / (grab - 0.6)),
          e = ease(u);
        kx = csMix(1480, sx0 + 30, e);
        ky = csMix(110, 296, e) - Math.sin(u * Math.PI) * 50;
        krot = csMix(0.3, -0.1, e);
      } else if (T < 2.9) {
        const u = clamp01((T - grab) / 0.45),
          e = 1 - (1 - u) * (1 - u);
        kx = sx0 + 30 + e * 210;
        ky = 296 - e * 110 + Math.sin(T * 9) * 5;
        krot = -0.12;
      } else {
        const u = clamp01((T - 2.9) / 1.5),
          e = u * u;
        flip = false;
        kx = csMix(sx0 + 240, 1500, e);
        ky = csMix(186, 150, u) + Math.sin(T * 9) * 3;
        ks = csMix(0.62, 0.46, u);
        krot = -0.14;
      }
      if (T > 0.5 && T < 4.5) csKr(c, kx, ky, ks, krot, { flip, sack: got, jet: T * 6 });
      // dárky, které se při trhnutí vysypou z pytle
      if (got)
        for (let i = 0; i < (low ? 3 : 6); i++) {
          const a = T - grab - i * 0.05;
          if (a < 0) continue;
          const gx = sx0 - 60 + (i * 53 % 7 - 3) * 26 * a * 2.2,
            gy = 360 - (150 + i * 22) * a + 430 * a * a;
          if (gy < 660) csGift(c, gx, gy, 1.15, a * (3 + i), i);
        }
      if (!got) csSack(c, sx - 62, sy + 4, 0.78, -0.25 + (T > 1.5 ? Math.sin(T * 40) * 0.04 : 0));
      if (sx < 1400) csSanta(c, sx, sy, 1, rot + (TILT ? Math.cos(T * 3) * 0.04 : 0), { sw: 2, flame: true });
      csBurst(c, sx0 - 60, 350, (T - grab) / 0.5, 9, 90);
      csBang(c, sx + 8, sy - 96, T > grab + 0.1 && T < 3.3 ? Math.min(T - grab - 0.1, 3.3 - T) : 0);
      this.fg(c);
    },
  };
  // --- KONEC 1. KAPITOLY: Krampus letí do města (obraz z návrhu)
  CS.SC.e0 = {
    bg(c, low) {
      csSky(c, 7, 430);
      csMoon(c, 700, 236, 116, low);
      for (const q of [
        [960, 262, 140, 20],
        [990, 280, 130, 18],
        [1170, 122, 120, 18],
        [560, 96, 170, 18],
        [600, 112, 200, 16],
      ])
        csCloud(c, "#24479F", q[0], q[1], q[2], q[3]);
      csCloud(c, "#152C73", 120, 250, 200, 20);
      csCloud(c, "#152C73", 170, 268, 230, 16);
      csCityBack(c, 420, 1300, 552, 5);
      csCityFront(c, 0, 3);
      csRiver(c, 300, 1280, 558, 64, 11);
      csBridge(c);
      csCloud(c, "#24479F", 520, 330, 170, 20);
      csCloud(c, "#24479F", 480, 348, 130, 16);
      csCloud(c, "#24479F", 760, 150, 150, 18);
      cF(c, "#3158C4", "M0 520 Q150 480 330 548 T640 612 T1280 622 V720H0Z");
      csTreeD(c, 300, 560, 60);
      csTreeD(c, 330, 566, 44);
      cF(c, "#7C9AE8", "M0 570 Q260 540 470 614 T900 634 T1280 630 V720H0Z");
      csTree(c, 40, 520, 300);
      csTree(c, 150, 500, 200);
      csTree(c, 384, 548, 130);
      cF(c, "#fff", "M0 498 Q150 468 300 486 Q400 500 450 560 Q480 600 520 640 V720 H0Z");
      cF(c, "#D5E2FF", "M300 486 Q400 500 450 560 Q480 600 520 640 H440 Q420 560 300 486Z");
    },
    fg(c) {
      csTree(c, -34, 668, 250);
      cF(c, "#D5E2FF", "M0 640 Q120 596 260 622 Q330 636 380 680 H0Z");
    },
    draw(c, T, low) {
      // stopy kopyt na svahu se po nalezení dárku rozsvítí
      const FP = [
        [336, 520],
        [366, 540],
        [392, 562],
        [414, 586],
      ];
      for (let i = 0; i < 4; i++) {
        c.save();
        c.translate(FP[i][0], FP[i][1]);
        c.rotate(0.6);
        cE(c, T > 3.5 + i * 0.16 && T < 6.6 ? "#FFD21F" : "#A9BEF0", 0, 0, 10, 5);
        c.restore();
      }
      csGift(c, 432, 612, 1, 0.28, 1);
      // Krampus pluje přes měsíc k městu a trousí dárky
      const u = clamp01((T - 0.3) / 4.7),
        v = clamp01((T - 5.0) / 1.7);
      const kx = 540 + 200 * u + 560 * v * v,
        ky = 264 - 18 * Math.sin(u * Math.PI) + Math.sin(T * 2.4) * 5 - 120 * v * v;
      if (v < 1) csKr(c, kx, ky, 0.76 * (1 - 0.5 * v), -0.14 - 0.1 * v, { jet: T * 6 });
      // dárek padající ze saní
      if (T > 3.0) {
        const a = clamp01((T - 3.0) / 1.15),
          gx = csMix(590, 468, a),
          gy = csMix(300, 566, a * a);
        if (a < 1 && !low) {
          c.fillStyle = "#A9BEF0";
          for (let i = 1; i < 5; i++) {
            const b = a - i * 0.06;
            if (b > 0) {
              c.beginPath();
              c.arc(csMix(590, 468, b), csMix(300, 566, b * b), 2.4, 0, 7);
              c.fill();
            }
          }
        }
        csGift(c, gx, gy, 1, -0.42 + a * 5, 0, a < 1);
      }
      // ztracený dárek u Santy: zvedne ho
      const px = 344,
        py = 478;
      if (T < 2.55) csGift(c, px, py, 1.25, -0.1, 4);
      else if (T < 2.95) {
        const a = (T - 2.55) / 0.4;
        csGift(c, csMix(px, 268, a), py - Math.sin(a * Math.PI) * 70 - a * 40, 1.25 * (1 - a * 0.6), -a * 3, 4, true);
      }
      // Santa: přílet, dosednutí, poskok, odlet k městu
      const gx0 = 256,
        gy0 = 437;
      let sx, sy, rot = 0, o = { sw: 2 };
      if (T < PDT.land) {
        const e = ease(T / PDT.land);
        sx = csMix(-90, gx0, e);
        sy = csMix(250, gy0, e * e);
        rot = 0.2 * Math.sin(e * Math.PI);
        o = { sw: 2, flame: e < 0.85 };
      } else if (T < PDT.look) {
        sx = gx0;
        sy = gy0 - csHop(T, 2.4, 0.4, 22) - csHop(T, 5.5, 0.45, 32);
      } else {
        const f = csFly(T, gx0, gy0, 1.1, -0.36, 1150);
        sx = f[0];
        sy = f[1];
        rot = f[2];
        o = { sw: 2, flame: true };
      }
      if (sx < 1420) csSanta(c, sx, sy, 1, rot, o);
      if (!low && T > PDT.land && T < PDT.land + 0.5) {
        const a = (T - PDT.land) / 0.5;
        for (let i = 0; i < 6; i++) cC(c, "#fff", gx0 - 50 + i * 20 + (i - 2.5) * 30 * a, 492 - Math.sin(a * Math.PI) * (14 + (i % 3) * 8), 6 * (1 - a));
      }
      csBurst(c, 268, 400, (T - 2.9) / 0.5, 8, 60);
      csBang(c, gx0 + 8, gy0 - 96, T > 1.6 && T < 2.4 ? Math.min(T - 1.6, 2.4 - T) : T > 4.1 && T < 5.2 ? Math.min(T - 4.1, 5.2 - T) : 0);
      this.fg(c);
    },
  };
  // --- KONEC 2. KAPITOLY: Krampus na anténě nad střechami, ujíždí do oblak
  CS.SC.e1 = {
    bg(c, low) {
      csSky(c, 21, 400);
      csMoon(c, 900, 236, 108, low);
      csCloud(c, "#152C73", 80, 210, 220, 20);
      csCloud(c, "#152C73", 140, 228, 170, 16);
      csCloud(c, "#24479F", 380, 300, 180, 18);
      c.save();
      c.translate(-150, 96);
      csCityBack(c, 160, 1500, 552, 9);
      csCityFront(c, 0, 8);
      c.restore();
      c.save();
      c.translate(-790, 96);
      csCityFront(c, 0, 14);
      c.restore();
      // vysílač, na kterém sedí Krampus
      const X = 900;
      cF(c, "#030A28", "M" + (X - 44) + " 700 L" + (X - 10) + " 300 H" + (X + 10) + " L" + (X + 44) + " 700 H" + (X + 34) + " L" + (X + 4) + " 330 H" + (X - 4) + " L" + (X - 34) + " 700Z");
      c.strokeStyle = "#030A28";
      c.lineWidth = 4;
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const y0 = 360 + i * 56,
          y1 = y0 + 56,
          w0 = 8 + (y0 - 300) * 0.085,
          w1 = 8 + (y1 - 300) * 0.085;
        c.moveTo(X - w0, y0);
        c.lineTo(X + w1, y1);
        c.moveTo(X + w0, y0);
        c.lineTo(X - w1, y1);
        c.moveTo(X - w1, y1);
        c.lineTo(X + w1, y1);
      }
      c.stroke();
      cR(c, "#F0303A", X - 15, 420, 30, 12);
      cR(c, "#F0303A", X - 25, 540, 50, 12);
      cR(c, "#030A28", X - 62, 292, 124, 12, 3);
      cR(c, "#fff", X - 66, 286, 132, 8, 4);
      cR(c, "#D5E2FF", X + 10, 286, 56, 8, 4);
      for (const lx of [-58, 58]) {
        cR(c, "#030A28", X + lx - 1.5, 268, 3, 20);
        cC(c, "#7A0F1A", X + lx, 266, 7);
        cC(c, "#F0303A", X + lx, 266, 4);
      }
      // střecha v popředí, na kterou Santa dosedne
      cR(c, "#050F36", 0, 566, 600, 160);
      cR(c, "#030A28", 560, 566, 40, 160);
      for (let i = 0; i < 6; i++) cR(c, i % 3 === 1 ? "#0F2262" : i % 2 ? "#FFAE2B" : "#FFD21F", 40 + i * 88, 596, 34, 30, 4);
      cR(c, "#fff", -10, 552, 624, 20, 10);
      cR(c, "#D5E2FF", 430, 552, 184, 20, 10);
      cF(c, "#fff", "M0 556 Q60 532 130 552 T300 548 T470 554 V566 H0Z");
      // komín a přístavek na střeše
      cR(c, "#C9432B", 56, 448, 62, 108);
      cR(c, "#9C2A1B", 96, 448, 22, 108);
      for (let i = 0; i < 5; i++) cR(c, "#9C2A1B", 62 + (i % 2) * 14, 462 + i * 18, 18, 6);
      cR(c, "#fff", 48, 436, 78, 16, 8);
      cR(c, "#D5E2FF", 96, 436, 30, 16, 8);
      cR(c, "#0B1B55", 470, 500, 70, 56);
      cR(c, "#081545", 520, 500, 20, 56);
      cR(c, "#FFD21F", 484, 516, 16, 22, 3);
      cR(c, "#fff", 464, 492, 82, 10, 5);
      cR(c, "#030A28", 536, 440, 3, 56);
      csString(c, 118, 446, 470, 496, 30);
      // nižší střecha vpravo
      cR(c, "#050F36", 1090, 610, 200, 110);
      cR(c, "#fff", 1082, 600, 210, 16, 8);
      cR(c, "#030A28", 1130, 560, 4, 44);
      cR(c, "#030A28", 1176, 560, 4, 44);
      cR(c, "#0B1B55", 1122, 528, 66, 38, 6);
      cF(c, "#fff", "M1118 530 L1155 506 L1192 530Z");
    },
    fg(c, T, low) {
      // oblaka, do kterých Krampus zmizí
      csPuff(c, "#24479F", 1130, 150, 1.5, "#152C73");
      csPuff(c, "#3158C4", 1250, 190, 1.1, "#24479F");
      csPuff(c, "#24479F", 930, 110, 0.9, "#152C73");
    },
    draw(c, T, low) {
      const X = 900,
        v = clamp01((T - 3.4) / 1.9);
      if (v < 1) {
        const e = v * v;
        csKr(c, X + 4 + 300 * e, 250 - 200 * e - Math.sin(v * Math.PI) * 30 + (v <= 0 ? Math.abs(Math.sin(T * 5)) * -4 : 0), 0.58 * (1 - 0.3 * v), v > 0 ? -0.5 * Math.min(1, v * 3) : 0, { jet: v > 0 ? T * 6 : 0 });
      }
      this.fg(c, T, low);
      const gx0 = 190,
        gy0 = 506;
      let sx, sy, rot = 0, o = { sw: 2 };
      if (T < PDT.land) {
        const e = ease(T / PDT.land);
        sx = csMix(-90, gx0, e);
        sy = csMix(300, gy0, e * e);
        rot = 0.2 * Math.sin(e * Math.PI);
        o = { sw: 2, flame: e < 0.85 };
      } else if (T < PDT.look) {
        const w = clamp01((T - 1.8) / 1.1);
        sx = gx0 + ease(w) * 250;
        sy = gy0 - csHop(T, 3.9, 0.35, 24) - csHop(T, 5.2, 0.45, 34);
        rot = T > 2.9 && T < 3.5 ? Math.sin(((T - 2.9) / 0.6) * Math.PI) * 0.2 : 0;
        o = { sw: w > 0 && w < 1 ? Math.sin(T * 22) * 7 : 2 };
      } else {
        const f = csFly(T, gx0 + 250, gy0, 0.62, -0.78, 900);
        sx = f[0];
        sy = f[1];
        rot = f[2];
        o = { sw: 2, flame: true };
      }
      if (sy > -80) csSanta(c, sx, sy, 1, rot, o);
      csBang(c, sx + 8, sy - 96, T > 1.5 && T < 2.5 ? Math.min(T - 1.5, 2.5 - T) : T > 3.5 && T < 4.3 ? Math.min(T - 3.5, 4.3 - T) : 0);
    },
  };
  // --- KONEC 3. KAPITOLY: nad oblaky, blesk, pytel zpátky, Krampus míří k Santovu domu
  CS.SC.e2 = {
    bg(c, low) {
      csSky(c, 33, 470, ["#0C1B4D", "#071238", "#050D2E"]);
      csMoon(c, 290, 250, 112, low);
      // hory se Santovým domem v dálce
      cF(c, "#1A3488", "M930 600 L1040 430 L1090 480 L1150 400 L1230 500 L1280 460 V600Z");
      cF(c, "#142A70", "M1150 400 L1230 500 L1200 540 L1165 470Z M1040 430 L1090 480 L1070 520Z");
      cF(c, "#7F9BE4", "M1150 400 L1176 432 L1160 428 L1150 440 L1140 428 L1126 434Z M1040 430 L1058 448 L1046 446 L1040 456 L1032 446 L1024 452Z");
      if (!low) cC(c, "#1D3C96", 1104, 470, 34);
      cR(c, "#C9432B", 1086, 462, 36, 22);
      cR(c, "#9C2A1B", 1110, 462, 12, 22);
      cF(c, "#fff", "M1080 464 L1104 444 L1128 464Z");
      cR(c, "#FFD21F", 1092, 468, 7, 9);
      cR(c, "#FFD21F", 1103, 468, 7, 9);
      csStar4(c, "#FFD21F", 1104, 430, 9);
      // bouřkový mrak nahoře
      csPuff(c, "#152C73", 820, 150, 1.6, "#0F2262");
      csPuff(c, "#152C73", 1010, 132, 1.1, "#0F2262");
      csCloud(c, "#24479F", 90, 120, 200, 20);
      csCloud(c, "#24479F", 520, 250, 170, 18);
      // moře oblak ve vrstvách
      const r = csRng(8);
      for (let i = 0; i < 8; i++) csPuff(c, "#24479F", i * 190 - 40 + r() * 60, 520 + r() * 14, 1.5 + r() * 0.5, "#1D3C96");
      cR(c, "#24479F", 0, 540, 1280, 180);
      for (let i = 0; i < 7; i++) csPuff(c, "#3158C4", i * 215 + 40 + r() * 60, 574 + r() * 12, 1.6 + r() * 0.5, "#2B4DB3");
      cR(c, "#3158C4", 0, 596, 1280, 130);
      for (let i = 0; i < 6; i++) csPuff(c, "#7C9AE8", i * 250 - 20 + r() * 70, 624 + r() * 10, 1.7 + r() * 0.4, "#5F80DB");
      cR(c, "#7C9AE8", 0, 650, 1280, 80);
    },
    draw(c, T, low) {
      const hit = 3.0,
        v = clamp01((T - 4.3) / 2.3),
        e = ease(v);
      // Krampus letí vpředu; po blesku bez pytle prchá k domu v dálce
      const kx = csMix(csMix(700, 830, clamp01(T / 3)), 1104, e),
        ky = csMix(300 + Math.sin(T * 3.2) * 9, 452, e),
        ks = csMix(0.66, 0.1, e),
        jolt = T > hit && T < hit + 0.6 ? Math.sin((T - hit) * 30) * 0.16 * (1 - (T - hit) / 0.6) : 0;
      if (v < 1) csKr(c, kx, ky, ks, -0.1 + jolt, { sack: T < hit, jet: T * 6 });
      // blesk z mraku do saní
      if (T > hit - 0.05 && T < hit + 0.4) {
        const bx = kx - 20,
          by = ky - 60;
        c.fillStyle = "#FFD21F";
        c.beginPath();
        c.moveTo(800, 168);
        c.lineTo(836, 168);
        c.lineTo(bx + 34, by - 46);
        c.lineTo(bx + 62, by - 46);
        c.lineTo(bx, by + 30);
        c.lineTo(bx + 12, by - 22);
        c.lineTo(bx - 14, by - 22);
        c.fill();
        c.fillStyle = "#FFF7D6";
        c.beginPath();
        c.moveTo(812, 168);
        c.lineTo(826, 168);
        c.lineTo(bx + 30, by - 38);
        c.lineTo(bx + 46, by - 38);
        c.lineTo(bx + 6, by + 10);
        c.lineTo(bx + 18, by - 28);
        c.lineTo(bx + 2, by - 28);
        c.fill();
        csBurst(c, bx, by + 10, (T - hit) / 0.4, 7, 70);
      }
      // Santa doletí, chytí padající pytel a pak vyrazí za Krampusem
      const gx0 = 400,
        gy0 = 392;
      let sx, sy, rot = 0;
      if (T < PDT.look) {
        const a = ease(clamp01(T / 1.6));
        sx = csMix(-120, gx0, a);
        sy = gy0 + Math.sin(T * 3) * 9 - csHop(T, 3.62, 0.5, 40);
        rot = -0.05;
      } else {
        const f = csFly(T, gx0, gy0, 1, 0.02, 1200);
        sx = f[0];
        sy = f[1] + Math.sin(T * 3) * 9;
        rot = -0.16;
      }
      const cat = 3.87;
      if (T > hit && T < cat) {
        const a = (T - hit) / (cat - hit);
        csSack(c, csMix(kx - 60, sx - 40, a), csMix(ky - 40, sy - 30, a) - Math.sin(a * Math.PI) * 90, 0.74, a * -5);
      }
      if (T >= cat && sx < 1420) csSack(c, sx - 62, sy + 4, 0.78, -0.25);
      if (sx < 1420) csSanta(c, sx, sy, 1, rot + (TILT ? Math.cos(T * 3) * 0.04 : 0), { sw: 2, flame: true });
      csBurst(c, sx - 40, sy - 40, (T - cat) / 0.55, 10, 110);
      if (!low && T > cat && T < cat + 1)
        for (let i = 0; i < 5; i++) {
          const a = T - cat;
          csGift(c, sx - 50 + (i - 2) * 70 * a, sy - 50 - (160 + i * 20) * a + 380 * a * a, 0.9 * (1 - a * 0.5), a * (4 + i), i, true);
        }
      csBang(c, kx + 30, ky - 140, T > hit + 0.15 && T < hit + 1.1 ? Math.min(T - hit - 0.15, hit + 1.1 - T) : 0);
    },
  };
  // --- DOMA (finále, Další rok, nový rok): nové kulisy, postavy řídí původní homeFull / krFull / yDrawScene
  // okno do světa hry: dům stojí ve světě na x = 760, země GROUND + 6; měřítko 1,4
  CS.HZ = 1.4;
  CS.HX = 900 - 760 * 1.4;
  CS.HY = 612 - (GROUND + 6) * 1.4;
  function csHouse(c) {
    const x = 760,
      yb = GROUND + 6,
      top = yb - 150;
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
    for (const wx of [x - 92, x + 42]) {
      cR(c, "#fff", wx - 6, top + 30, 62, 56, 6);
      cR(c, "#FFAE2B", wx, top + 36, 50, 44);
      cR(c, "#fff", wx - 10, top + 82, 70, 9, 4.5);
    }
    // dveře s věncem
    cR(c, "#fff", x - 45, yb - 84, 54, 84, [8, 8, 0, 0]);
    cR(c, "#19A866", x - 40, yb - 78, 44, 78, [5, 5, 0, 0]);
    cR(c, "#0E7F4C", x - 12, yb - 78, 16, 78, [0, 5, 0, 0]);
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
    for (const px of [x - 345, x + 190]) {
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
      c.setLineDash([9, 9]);
      c.stroke();
      c.setLineDash([]);
      cE(c, "#fff", px, yb + 2, 16, 6);
    }
  }
  function csHomeBg(c, low) {
    csSky(c, 77, 380, ["#0C1B4D", "#091541", "#050D2E"]);
    // polární záře: dva plné pruhy
    cF(c, "#0E4A63", "M0 250 Q200 170 430 230 T860 190 T1280 150 V200 Q1060 220 860 240 T430 280 T0 300Z");
    cF(c, "#178F57", "M0 262 Q200 190 430 246 T860 206 T1280 166 V180 Q1060 208 860 220 T430 262 T0 280Z");
    csMoon(c, 230, 196, 78, low);
    cF(c, "#1A3488", "M0 540 L120 400 L230 480 L380 340 L520 470 L640 400 L800 520 L960 380 L1110 470 L1210 410 L1280 460 V720 H0Z");
    cF(c, "#142A70", "M380 340 L520 470 L480 520 L430 420Z M120 400 L230 480 L200 520 L160 440Z M960 380 L1110 470 L1070 520 L1005 440Z");
    cF(c, "#7F9BE4", "M380 340 L416 376 L396 370 L380 386 L366 370 L346 376Z M120 400 L146 424 L130 420 L120 432 L110 420 L96 424Z M960 380 L996 414 L976 408 L960 424 L946 408 L926 414Z");
    cF(c, "#1F3F9E", "M0 530 Q220 480 460 530 T900 520 T1280 500 V720H0Z");
    const r = csRng(15);
    for (let i = 0; i < 12; i++) csTreeD(c, 20 + i * 108 + r() * 40, 548 + r() * 12, 50 + r() * 34);
    cF(c, "#3158C4", "M0 572 Q260 536 520 580 T1000 566 T1280 560 V720H0Z");
    csTree(c, 560, 600, 170, true);
    csTree(c, 1190, 606, 230, true);
    csTree(c, 1262, 610, 150, true);
    cF(c, "#fff", "M0 606 Q300 588 620 604 T1280 600 V720H0Z");
    cF(c, "#D5E2FF", "M0 660 Q300 636 640 652 T1280 646 V720H0Z");
    c.save();
    c.translate(CS.HX, CS.HY);
    c.scale(CS.HZ, CS.HZ);
    csHouse(c);
    c.restore();
  }
  function csHomeDraw(c, T, low, key) {
    const x = 760,
      yb = GROUND + 6;
    c.save();
    c.translate(CS.HX, CS.HY);
    c.scale(CS.HZ, CS.HZ);
    // pravé okno svítí podle děje (levé se stromkem kreslí homeExtra)
    cR(c, homeLit() ? "#FFE680" : "#FFAE2B", x + 42, yb - 114, 50, 44);
    cR(c, "#7C1F14", x + 65.5, yb - 114, 3, 44);
    cR(c, "#7C1F14", x + 42, yb - 93.5, 50, 3);
    if (!low)
      for (let k = 0; k < 4; k++) {
        const p = (flame * 0.4 + k / 4) % 1;
        cC(c, k % 2 ? "#A9BEF0" : "#D5E2FF", x + 77 + Math.sin(p * 6 + k) * 10, yb - 262 - p * 70, (7 + p * 10) * (1 - p * 0.6));
      }
    homeExtra(x, yb, 150);
    if (key === "n") yDrawScene();
    santa();
    if (!low)
      for (const p of parts) {
        c.globalAlpha = Math.max(0, Math.min(1, p.l * 2));
        if (p.sh === "*") csStar4(c, p.c, p.x, p.y, p.s);
        else cC(c, p.c, p.x, p.y, p.s / 2);
      }
    c.globalAlpha = 1;
    c.restore();
    csTree(c, 40, 700, 300);
    if (HS.flash > 0 && !low && key === "h") {
      c.globalAlpha = HS.flash * 0.3;
      cR(c, "#FFE680", 0, 0, 1280, 720);
      c.globalAlpha = 1;
    }
  }
  CS.SC.h = { caps: HCAP, bg: csHomeBg, draw: (c, T, low) => csHomeDraw(c, T, low, "h") };
  CS.SC.y = { caps: [[0.8, 4.0, "Vítej doma, Santo!"]], bg: csHomeBg, draw: (c, T, low) => csHomeDraw(c, T, low, "y") };
  CS.SC.n = { caps: [[2.3, 6.1, "Šťastný nový rok!"]], bg: csHomeBg, draw: (c, T, low) => csHomeDraw(c, T, low, "n") };
  CS.SC.e0.caps = PDCAP[0];
  CS.SC.e1.caps = PDCAP[1];
  CS.SC.e2.caps = PDCAP[2];
  // titulní karta další kapitoly na konci scény (u = 0..1 náběh)
  function csCard(c, nx, u) {
    cR(c, "#071238", 0, 0, 1280, 720);
    cF(c, "#050D2E", "M0 0H1280V250 Q900 300 560 262 T0 290Z");
    const r = csRng(40 + nx);
    for (let i = 0; i < 40; i++) {
      const x = r() * 1280,
        y = 90 + r() * 540;
      if (r() < 0.7) cC(c, "#6E8CDB", x, y, 1.8);
      else csStar4(c, "#fff", x, y, 6);
    }
    const e = 1 - Math.pow(1 - clamp01(u), 3),
      cy = 300 + (1 - e) * 30;
    cC(c, "#C28400", 640, cy - 54, 46);
    cC(c, "#FFD21F", 640, cy - 60, 46);
    c.fillStyle = "#050D2E";
    c.font = "800 58px 'Baloo 2',Arial";
    c.textAlign = "center";
    c.fillText(String(nx + 1), 640, cy - 40);
    c.fillStyle = "#A9BEF0";
    c.font = "800 24px 'Baloo 2',Arial";
    c.fillText("K A P I T O L A", 640, cy + 34);
    c.font = "800 76px 'Baloo 2',Arial";
    c.fillStyle = "#27439A";
    c.fillText(PAS[nx].n, 640, cy + 112);
    c.fillStyle = "#fff";
    c.fillText(PAS[nx].n, 640, cy + 106);
    c.textAlign = "left";
  }
  // jeden snímek cutscény; vrací true, když se kreslila (hra se pak nekreslí)
  function csFrame() {
    const k = csKey();
    if (CS.key && CS.key !== k && CS.done) csMark(CS.key);
    if (CS.key !== k) {
      CS.key = k;
      CS.done = false;
    }
    if (!k) {
      csBtn(false);
      return false;
    }
    const T = csT(k),
      low = lowFx,
      sc = CS.SC[k],
      end = csEnd(k),
      z = cv.width / 1280;
    if (T > end - 0.6) CS.done = true;
    const bk = (k === "y" || k === "n" ? "h" : k) + "|" + cv.width + "|" + (low ? 1 : 0);
    if (CS.bgKey !== bk) {
      if (!CS.bg) CS.bg = document.createElement("canvas");
      if (CS.bg.width !== cv.width || CS.bg.height !== cv.height) {
        CS.bg.width = cv.width;
        CS.bg.height = cv.height;
      }
      const b = CS.bg.getContext("2d");
      b.setTransform(z, 0, 0, z, 0, 0);
      sc.bg(b, low);
      CS.bgKey = bk;
    }
    const card = k[0] === "e" && T > PDT.fly;
    g.globalAlpha = 1;
    if (card) {
      g.setTransform(z, 0, 0, z, 0, 0);
      csCard(g, Math.min(3, pas + 1), (T - PDT.fly) / 0.5);
    } else {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(CS.bg, 0, 0);
      g.setTransform(z, 0, 0, z, 0, 0);
      const g0 = g;
      sc.draw(g, T, low);
      g = g0;
      g.setTransform(z, 0, 0, z, 0, 0);
      if (!low) csSnow(g, T);
    }
    // prolnutí do tmy na začátku, před kartou a na konci
    let dark = Math.max(1 - T / 0.35, 1 - (end - T) / 0.3);
    if (k[0] === "e") dark = Math.max(dark, 1 - Math.abs(T - PDT.fly) / 0.25);
    if (k === "e2" && !low && T > 3.0 && T < 3.25) {
      g.globalAlpha = 1 - (T - 3.0) / 0.25;
      cR(g, "#FFF7D6", 0, 0, 1280, 720);
    }
    if (dark > 0) {
      g.globalAlpha = Math.min(1, dark);
      cR(g, "#02061A", 0, 0, 1280, 720);
    }
    g.globalAlpha = 1;
    // filmové pruhy a titulek v dolním pruhu
    cR(g, "#02061A", 0, 0, 1280, 84);
    cR(g, "#02061A", 0, 636, 1280, 84);
    if (!card)
      for (const [a, b, txt] of sc.caps || []) {
        if (T < a || T > b) continue;
        g.globalAlpha = Math.min(clamp01((T - a) / 0.25), clamp01((b - T) / 0.25));
        g.fillStyle = "#fff";
        g.font = "800 34px 'Baloo 2',Arial";
        g.textAlign = "center";
        g.fillText(txt, 640, 690);
        g.textAlign = "left";
        g.globalAlpha = 1;
      }
    g.setTransform(K, 0, 0, K, 0, 0);
    csBtn(!csFree(k) && T >= 2 && T < end - 0.3);
    return true;
  }
  // <<< CS
