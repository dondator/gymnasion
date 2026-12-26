  function figure(c, L, o) {
    // K17 kolo 2: s pohonem se postava lehce zakloní (zapře), při pádu se lehce předkloní; celé i s pohonem
    if (K17C2[L.char] && !o._ln) {
      const u = k17U(o);
      c.save();
      c.translate(0, 5);
      c.rotate(0.05 - 0.15 * u);
      c.translate(0, -5);
      figure(c, L, Object.assign({}, o, { _ln: 1 }));
      c.restore();
      return;
    }
    if (K17.hide === true) return;
    const id = L.char,
      vc = vCol("char", id, L.cv),
      M = vc[0],
      M2 = vc[1];
    const sw = o.sw || 0,
      Lg = (col, boot) => {
        c.strokeStyle = col;
        c.lineWidth = 9;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-6, 12);
        c.lineTo(-8 - sw, 24);
        c.moveTo(7, 12);
        c.lineTo(9 + sw, 24);
        c.stroke();
        c.strokeStyle = boot;
        c.lineWidth = 8;
        c.beginPath();
        c.moveTo(-8 - sw, 25);
        c.lineTo(-3 - sw, 25);
        c.moveTo(9 + sw, 25);
        c.lineTo(14 + sw, 25);
        c.stroke();
        c.strokeStyle = "rgba(0,0,0,.22)";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(-8 - sw, 28);
        c.lineTo(-2 - sw, 28);
        c.moveTo(9 + sw, 28);
        c.lineTo(15 + sw, 28);
        c.stroke();
      };
    const B = (col) => {
        c.fillStyle = lift(col);
        c.beginPath();
        c.ellipse(0, 2, 17, 17, 0, 0, 7);
        c.fill();
        // dvoubarevné stínování: pravá třetina tmavší, u hodně tmavých barev navíc světlejší levá strana
        c.save();
        c.clip();
        c.fillStyle = "rgba(5,13,46,.22)";
        c.fillRect(6, -16, 14, 38);
        c.restore();
      },
      A = (col, hand, x2, y2) => {
        c.strokeStyle = col;
        c.lineWidth = 8;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(8, -4);
        c.lineTo(x2 || 20, y2 == null ? 4 : y2);
        c.stroke();
        c.fillStyle = hand;
        c.beginPath();
        c.arc((x2 || 20) + 2, (y2 == null ? 4 : y2) + 1, 5, 0, 7);
        c.fill();
      };
    const H = (col, r) => {
        c.fillStyle = lift(col);
        c.beginPath();
        c.arc(6, -20, r || 11, 0, 7);
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = "rgba(5,13,46,.13)";
        c.fillRect(6 + (r || 11) * 0.45, -34, 12, 28);
        c.restore();
      },
      E = (x, yy, r, col) => {
        c.fillStyle = col || "#111";
        c.beginPath();
        c.arc(x, yy, r || 1.8, 0, 7);
        c.fill();
      },
      belt = (col) => {
        c.fillStyle = "#111827";
        c.fillRect(-17, 0, 34, 6);
        c.fillStyle = col || "#FFD21F";
        c.fillRect(-4, -1, 9, 8);
        c.fillStyle = "#111827";
        c.fillRect(-2, 1, 5, 4);
      };
    if (!o.noRocket && K17.hide !== "pk") pack(c, L, o);
    if (K17C2[L.char] && L.char !== "santa") return k17Chibi(c, L, o, L.char);
    const it = item("char", id),
      legs = (a, b) => {
        if (!o.noLegs) Lg(a, b);
      };
    if (id === "santa") {
      // Santa podle návrhu Arkáda: bez obrysu, plné barvy, vpravo tmavší odstín
      const S2 = shd(M, 0.82),
        SA = ART.sa,
        d = sw / ART.k,
        R4 = (col, x, y, w, h, r) => {
          c.fillStyle = col;
          c.beginPath();
          c.roundRect(x, y, w, h, r);
          c.fill();
        },
        C = (col, x, y, r) => {
          c.fillStyle = col;
          c.beginPath();
          c.arc(x, y, r, 0, 7);
          c.fill();
        };
      c.save();
      c.translate(0, 2);
      c.scale(ART.k, ART.k);
      c.translate(-129, -150);
      if (!o.noLegs) {
        // nohy (kývou se o d), boty s podrážkou a kožíšek
        c.strokeStyle = S2;
        c.lineWidth = 24;
        c.lineCap = "butt";
        c.beginPath();
        // K17 kolo 2: s pohonem zapnutým nohy vlají dozadu (zadní víc, lehce kmitají), při pádu jsou pod tělem
        // o.lg = jak moc nohy vlají dozadu (menu: 0,35 – postava se vznáší, nohy má pod tělem, ne pod raketou)
        const u2 = k17U(o) * (o.lg != null ? o.lg : 1),
          fl2 = Math.sin(flame * 26) * 4 * u2,
          bA = -26 * u2 + fl2,
          bB = -16 * u2 - fl2,
          yA = -10 * u2,
          yB = -6 * u2;
        c.moveTo(108, 188);
        c.lineTo(108 - d + bA, 218 + yA);
        c.moveTo(146, 188);
        c.lineTo(146 + d + bB, 218 + yB);
        c.stroke();
        R4("#5A3826", 90 - d + bA, 212 + yA, 38, 24, 10);
        R4("#5A3826", 130 + d + bB, 212 + yB, 42, 24, 10);
        R4("#2A1810", 90 - d + bA, 228 + yA, 38, 8, 4);
        R4("#2A1810", 130 + d + bB, 228 + yB, 42, 8, 4);
        R4("#fff", 92 - d + bA, 204 + yA, 32, 11, 5.5);
        R4("#fff", 131 + d + bB, 204 + yB, 32, 11, 5.5);
      }
      // kabát
      R4(M, 80, 100, 98, 106, 44);
      c.save();
      c.clip();
      c.fillStyle = S2;
      c.fillRect(148, 100, 40, 110);
      c.restore();
      R4("#fff", 78, 188, 102, 20, 10);
      R4("#D5E2FF", 146, 188, 34, 20, 10);
      c.fillStyle = "#2A1810";
      c.fillRect(80, 152, 98, 18);
      R4("#FFD21F", 130, 147, 28, 28, 6);
      R4("#2A1810", 138, 155, 12, 12, 2);
      // K17: ruce Santy (V1) – geometrie k17ArmG v herních jednotkách; kreslí se po obličeji (zadní, pak přední rukáv),
      // vousy jsou nad rukávem, palčák při pádu přes okraj vousů
      {
        const u2 = k17U(o);
        {
          K17.sArm = (part) => {
            c.save();
            c.translate(129, 150);
            c.scale(1 / ART.k, 1 / ART.k);
            c.translate(0, -2);
            k17Arm5(c, k17ArmG(u2, Math.sin(flame * 7) * 2.2 * u2, 1.12, false), { col: M, hand: shd(M, 0.9), w: 7.4, hr: 3.6, cuff: "#FFFFFF", mitten: 1, part });
            c.restore();
          };
          K17.sBack = () => {
            c.save();
            c.beginPath();
            c.rect(58, 58, 196, 190); // K56: jen okolí ruky; ořez přes celé plátno stál 0,7 ms na snímek
            c.roundRect(80, 100, 98, 106, 44);
            c.clip("evenodd");
            c.translate(129, 150);
            c.scale(1 / ART.k, 1 / ART.k);
            c.translate(0, -2);
            k17Arm5(c, k17ArmG(u2, Math.sin(flame * 7) * 2.2 * u2, 1.12, true), { col: M, hand: shd(M, 0.9), w: 7.4, hr: 3.6, cuff: "#FFFFFF", back: 1, mitten: 1 });
            c.restore();
          };
        }
      }
      // hlava
      C("#FFCDA6", 134, 78, 36);
      C("#FF9F8E", 110, 86, 7);
      C("#FF9F8E", 160, 86, 7);
      // kolo 6: ruce nad obličejem (zadní, pak přední rukáv), vousy zůstávají nad rukávem
      {
        K17.sBack();
        K17.sArm("all");
      }
      const r3 = true;
      c.save();
      if (r3) {
        c.translate(135, 0);
        c.scale(0.92, 1);
        c.translate(-135, 0);
      }
      c.fillStyle = "#E4ECFF";
      c.fill(SA.beard);
      c.fillStyle = "#CBD8F7";
      c.fill(SA.beard2);
      c.restore();
      // K17 kolo 5: při pádu je ruka zvednutá – palčák se kreslí přes okraj vousů (rukáv zůstává pod nimi)
      if (K17.av && r3 && k17U(o) < 0.5 && K17.sArm) K17.sArm("hand");
      c.fillStyle = "#fff";
      c.beginPath();
      c.ellipse(121, 97, 18, 9.5, 0, 0, 7);
      c.ellipse(151, 97, 18, 9.5, 0, 0, 7);
      c.fill();
      C("#FF8E7C", 136, 88, 8);
      if (r3) {
        // výraz: se zapnutým pohonem soustředěný (přivřené oči, obočí dolů), při pádu překvapený (vykulené oči, zvednuté obočí, pusa)
        const u3 = k17U(o);
        if (u3 > 0.5) {
          C("#050D2E", 122, 76, 5.5);
          C("#050D2E", 150, 76, 5.5);
          c.fillStyle = "#FFCDA6";
          c.fillRect(114, 66, 44, 8);
          k17Poly(c, "#FFFFFF", [110, 64, 132, 68, 131, 73, 110, 70]);
          k17Poly(c, "#FFFFFF", [140, 68, 162, 64, 162, 70, 141, 73]);
        } else {
          C("#FFFFFF", 122, 74, 8);
          C("#FFFFFF", 150, 74, 8);
          C("#050D2E", 123, 75, 4);
          C("#050D2E", 151, 75, 4);
          C("#fff", 124.5, 73.5, 1.4);
          C("#fff", 152.5, 73.5, 1.4);
          k17R(c, "#FFFFFF", 110, 56, 22, 6, 3);
          k17R(c, "#FFFFFF", 140, 56, 22, 6, 3);
          c.fillStyle = "#7A1F2A";
          c.beginPath();
          c.ellipse(137, 110, 7, 8, 0, 0, 7);
          c.fill();
        }
      } else {
        C("#050D2E", 122, 75, 5);
        C("#050D2E", 150, 75, 5);
        C("#fff", 123.5, 73.5, 1.7);
        C("#fff", 151.5, 73.5, 1.7);
      }
      // čepice (kolo 3: nižší, ať se Santa vejde do limitu velikosti)
      c.save();
      if (r3) {
        c.translate(136, 60);
        c.scale(0.9, 0.68);
        c.translate(-136, -60);
      }
      c.fillStyle = M;
      c.fill(SA.hat);
      c.fillStyle = S2;
      c.fill(SA.hat2);
      c.fill(SA.tail);
      if (!K17.meas) {
        C("#fff", 78, 40, 14);
        C("#D5E2FF", 82, 44, 8);
      }
      c.restore();
      R4("#fff", 94, 50, 84, 20, 10);
      R4("#D5E2FF", 150, 50, 28, 20, 10);
      // K17: zlatý Santa (legendární) má kolem sebe dvě blikající jiskry
      if (L.cv === "gold" && !K17.meas)
        for (let i = 0; i < 2; i++) {
          const u = (flame * 1.7 + i * 0.5) % 1,
            r = 9 + 7 * Math.sin(u * Math.PI);
          k17Star(c, "#FFFFFF", i ? 206 : 66, i ? 70 : 120, r, r * 0.3, 4, 0);
        }
      c.restore();
    } else if (id === "skel") {
      const bone = "#f8fafc",
        dk = "#0f172a";
      if (!o.noLegs) {
        c.strokeStyle = bone;
        c.lineWidth = 4;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-5, 12);
        c.lineTo(-8 - sw, 25);
        c.moveTo(6, 12);
        c.lineTo(9 + sw, 25);
        c.stroke();
        c.fillStyle = bone;
        c.beginPath();
        c.ellipse(-6 - sw, 26.5, 4.5, 2.4, 0, 0, 7);
        c.ellipse(11 + sw, 26.5, 4.5, 2.4, 0, 0, 7);
        c.fill();
        E(-6.5 - sw / 2, 18.5, 2.6, bone);
        E(7.5 + sw / 2, 18.5, 2.6, bone);
      }
      B("#1e293b");
      c.strokeStyle = "rgba(148,163,184,.55)";
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(0, 2, 16, -1.3, 0.9);
      c.stroke();
      c.fillStyle = bone;
      c.beginPath();
      c.ellipse(-2.5, 12.5, 4.5, 3, -0.35, 0, 7);
      c.ellipse(4.5, 12.5, 4.5, 3, 0.35, 0, 7);
      c.fill();
      c.beginPath();
      for (let yy = -10; yy < 11; yy += 4) c.roundRect(-0.5, yy, 3, 2.8, 1.2);
      c.fillStyle = bone;
      c.fill();
      c.strokeStyle = bone;
      c.lineWidth = 2.6;
      c.lineCap = "round";
      c.beginPath();
      for (const yy of [-6, -0.5, 5]) {
        const w = yy > 3 ? 7 : 9;
        c.moveTo(1 - w, yy - 1);
        c.quadraticCurveTo(1, yy + 5, 1 + w + 1, yy - 1);
      }
      c.stroke();
      c.lineWidth = 3.6;
      c.beginPath();
      c.moveTo(9, -5);
      c.lineTo(21, 3);
      c.stroke();
      E(9.5, -5, 2.8, bone);
      E(21, 3, 2.6, bone);
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(22, 4);
      c.lineTo(26, 4.5);
      c.moveTo(22, 4.5);
      c.lineTo(25.5, 7.5);
      c.moveTo(21, 5);
      c.lineTo(22.5, 8.5);
      c.stroke();
      H(bone);
      c.fillStyle = bone;
      c.beginPath();
      c.roundRect(2, -13, 12, 6, 2);
      c.fill();
      c.strokeStyle = "#94a3b8";
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-1, -29);
      c.lineTo(1.5, -26.5);
      c.lineTo(-0.5, -24.5);
      c.lineTo(1, -22.5);
      c.stroke();
      E(4, -21, 3.3, dk);
      E(12, -21, 3.5, dk);
      E(4.6, -21, 1.1, "#67e8f9");
      E(12.6, -21, 1.2, "#67e8f9");
      c.fillStyle = dk;
      c.beginPath();
      c.moveTo(8.5, -17.5);
      c.lineTo(6.8, -14.3);
      c.lineTo(10.2, -14.3);
      c.fill();
      c.strokeStyle = dk;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(2.5, -10);
      c.lineTo(13.5, -10);
      for (const x of [5, 8, 11]) {
        c.moveTo(x, -12.5);
        c.lineTo(x, -7.5);
      }
      c.stroke();
    } else if (id === "pern") {
      const dough = "#b45309",
        ice = "#fff",
        zz = (x0, yy, n) => {
          c.moveTo(x0, yy);
          for (let i = 1; i <= n; i++) c.lineTo(x0 + i * 2, yy + (i % 2 ? 2 : 0));
        };
      legs(dough, "#7c2d12");
      if (!o.noLegs) {
        c.strokeStyle = ice;
        c.lineWidth = 1.5;
        c.lineCap = "round";
        c.lineJoin = "round";
        c.beginPath();
        zz(-12 - sw, 19.5, 4);
        zz(4.5 + sw, 19.5, 4);
        c.stroke();
      }
      B(dough);
      c.fillStyle = "rgba(124,45,18,.45)";
      for (const q of [
        [-9, -3],
        [-6, 6],
        [9, -2],
        [7, 4],
        [-11, 2],
      ]) {
        c.beginPath();
        c.arc(q[0], q[1], 0.8, 0, 7);
        c.fill();
      }
      c.strokeStyle = ice;
      c.lineWidth = 2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-12, 10);
      c.quadraticCurveTo(-6, 6, 0, 10);
      c.quadraticCurveTo(6, 6, 12, 10);
      c.moveTo(-9, -10);
      c.quadraticCurveTo(-4, -7, 1, -10);
      c.quadraticCurveTo(6, -7, 11, -10);
      c.stroke();
      for (const g of [
        [1, -3.5, "#F0303A"],
        [1, 3, "#1FBF74"],
      ]) {
        E(g[0], g[1], 2.7, g[2]);
        E(g[0] - 0.9, g[1] - 0.9, 0.9, "rgba(255,255,255,.75)");
      }
      A(dough, dough);
      c.strokeStyle = ice;
      c.lineWidth = 1.5;
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(19.2, -1.3);
      c.lineTo(18.9, 0.9);
      c.lineTo(17, 2);
      c.lineTo(16.7, 4.2);
      c.lineTo(14.8, 5.3);
      c.stroke();
      H("#c2410c");
      E(10, -23, 2.3, ice);
      E(4, -23, 2.3, ice);
      E(10.6, -22.6, 1, "#3b1d0a");
      E(4.6, -22.6, 1, "#3b1d0a");
      E(14, -18, 1.7, "#fda4af");
      E(1.5, -18, 1.5, "#fda4af");
      c.strokeStyle = ice;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(8, -18, 5, 0.3, 2.8);
      c.stroke();
      c.lineWidth = 1.5;
      c.setLineDash([3, 2.2]);
      c.beginPath();
      c.arc(6, -20, 13, -2.7, -0.4);
      c.stroke();
      c.setLineDash([]);
      c.lineJoin = "miter";
    } else if (id === "deer") {
      const fur = "#8b5a2b",
        ant = "#d6b98a";
      legs("#6b4423", "#1c1917");
      B(fur);
      c.fillStyle = "#f1e3cf";
      c.beginPath();
      c.ellipse(4, 6, 10, 9, 0, 0, 7);
      c.fill();
      c.beginPath();
      c.moveTo(-5, 1);
      for (let i = 0; i < 5; i++) c.lineTo(-3 + i * 3.6, i % 2 ? -3.5 : -1);
      c.lineTo(13, 3);
      c.fill();
      c.strokeStyle = "rgba(0,0,0,.18)";
      c.lineWidth = 1.2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-12, -2);
      c.lineTo(-10, 1);
      c.moveTo(-13, 5);
      c.lineTo(-11, 8);
      c.moveTo(-8, 10);
      c.lineTo(-6, 13);
      c.stroke();
      A(fur, "#3f2a14");
      c.fillStyle = "#C81C28";
      c.fillRect(-14, -10, 30, 5);
      c.fillStyle = "#fff";
      for (const x of [-9, -2, 9]) c.fillRect(x, -10, 2, 5);
      c.fillStyle = "rgba(0,0,0,.2)";
      c.fillRect(-14, -6.5, 30, 1.5);
      E(1, -4, 3.4, "#FFD21F");
      E(1, -3, 1.1, "#7c2d12");
      E(0, -5.2, 1, "rgba(255,255,255,.8)");
      c.strokeStyle = ant;
      c.lineWidth = 3.2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(2, -29);
      c.quadraticCurveTo(-2, -36, -2, -45);
      c.moveTo(0, -37);
      c.lineTo(-8, -41);
      c.moveTo(-1.5, -41.5);
      c.lineTo(3, -47);
      c.moveTo(10, -29);
      c.quadraticCurveTo(14, -36, 14, -45);
      c.moveTo(12.5, -37);
      c.lineTo(20, -40);
      c.moveTo(14, -41.5);
      c.lineTo(10, -48);
      c.stroke();
      c.strokeStyle = "rgba(255,255,255,.35)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-1, -36);
      c.lineTo(-1, -43);
      c.moveTo(15, -36);
      c.lineTo(15, -43);
      c.stroke();
      c.fillStyle = fur;
      c.beginPath();
      c.ellipse(-5, -27, 6, 3, -0.6, 0, 7);
      c.fill();
      c.fillStyle = "#e7b98c";
      c.beginPath();
      c.ellipse(-5, -27, 3.6, 1.4, -0.6, 0, 7);
      c.fill();
      H(fur);
      E(11, -22, 2.1);
      E(11.7, -22.8, 0.75, "#fff");
      c.strokeStyle = "#1c1917";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(8.5, -24.5);
      c.lineTo(7.5, -26);
      c.stroke();
      c.fillStyle = "#f1e3cf";
      c.beginPath();
      c.ellipse(13, -15, 7, 5, 0, 0, 7);
      c.fill();
      c.strokeStyle = "#7c4a21";
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(14, -14, 3, 0.4, 2.2);
      c.stroke();
      c.fillStyle = "rgba(239,68,68,.22)";
      c.beginPath();
      c.arc(19, -16, 8, 0, 7);
      c.fill();
      E(19, -16, 4, "#F0303A");
      E(17.8, -17.4, 1.3, "rgba(255,255,255,.75)");
    } else if (id === "shiba") {
      const fur = "#e8913a",
        cream = "#fff7ed";
      legs(fur, "#7c3d12");
      c.save();
      c.translate(-15, -2);
      c.strokeStyle = fur;
      c.lineWidth = 7;
      c.lineCap = "round";
      c.beginPath();
      c.arc(-4, -6, 7, 0.6, 5.2);
      c.stroke();
      c.strokeStyle = cream;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(-4, -6, 7, 3.4, 5);
      c.stroke();
      c.restore();
      B(fur);
      c.fillStyle = cream;
      c.beginPath();
      c.ellipse(4, 6, 10, 10, 0, 0, 7);
      c.fill();
      c.beginPath();
      c.moveTo(-5, 2);
      for (let i = 0; i < 5; i++) c.lineTo(-3 + i * 3.6, i % 2 ? -6 : -3);
      c.lineTo(13, 3);
      c.fill();
      A(fur, cream);
      c.strokeStyle = "rgba(124,45,18,.5)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(23, 4);
      c.lineTo(26, 4.5);
      c.moveTo(23, 6.5);
      c.lineTo(25.5, 7.5);
      c.stroke();
      c.fillStyle = fur;
      c.beginPath();
      c.moveTo(-2, -27);
      c.lineTo(-1, -40);
      c.lineTo(6, -30);
      c.fill();
      c.beginPath();
      c.moveTo(8, -30);
      c.lineTo(14, -41);
      c.lineTo(17, -27);
      c.fill();
      c.fillStyle = "#7c2d12";
      c.beginPath();
      c.moveTo(0, -29);
      c.lineTo(0, -36);
      c.lineTo(4, -30);
      c.fill();
      c.beginPath();
      c.moveTo(10, -30);
      c.lineTo(14, -37);
      c.lineTo(15, -29);
      c.fill();
      H(fur, 12);
      c.fillStyle = cream;
      c.beginPath();
      c.ellipse(13, -15, 9, 6.5, 0, 0, 7);
      c.fill();
      c.beginPath();
      c.ellipse(3, -14, 5, 4, 0, 0, 7);
      c.fill();
      c.beginPath();
      c.arc(6, -27, 1.8, 0, 7);
      c.arc(13, -27, 1.8, 0, 7);
      c.fill();
      c.fillStyle = "#C81C28";
      c.beginPath();
      c.roundRect(-6, -11, 22, 4, 2);
      c.fill();
      E(9, -5.5, 2.6, "#FFD21F");
      E(8.2, -6.3, 0.8, "rgba(255,255,255,.8)");
      c.fillStyle = "#f472b6";
      c.beginPath();
      c.ellipse(17, -11.5, 2, 2.6, 0.2, 0, Math.PI);
      c.fill();
      c.strokeStyle = "#111";
      c.lineWidth = 2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(4, -23);
      c.lineTo(9, -23);
      c.moveTo(12, -23);
      c.lineTo(16, -23);
      c.stroke();
      E(8, -22, 1.5);
      E(15.5, -22, 1.5);
      E(8.5, -22.5, 0.55, "#fff");
      E(16, -22.5, 0.55, "#fff");
      E(21, -17, 2.6, "#111");
      E(20.2, -17.8, 0.8, "rgba(255,255,255,.7)");
      c.strokeStyle = "#7c2d12";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(21, -14);
      c.quadraticCurveTo(17, -10, 13, -12);
      c.stroke();
      E(9, -15, 2.2, "rgba(244,163,163,.7)");
    } else if (id === "capy") {
      const fur = "#a0703f",
        dk = "#8b5e34",
        ink = "#2b1a0e";
      legs("#7a5230", "#4a2f1c");
      c.fillStyle = fur;
      c.beginPath();
      c.roundRect(-17, -12, 34, 30, 12);
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = "rgba(0,0,0,.18)";
      c.beginPath();
      c.ellipse(-6, 16, 22, 10, 0.2, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.12)";
      c.beginPath();
      c.ellipse(6, -8, 10, 5, -0.3, 0, 7);
      c.fill();
      c.restore();
      c.strokeStyle = "rgba(60,35,15,.35)";
      c.lineWidth = 1.2;
      c.lineCap = "round";
      c.beginPath();
      for (const q of [
        [-11, -4],
        [-6, 2],
        [-12, 7],
        [3, 6],
        [9, 0],
        [-2, -6],
      ]) {
        c.moveTo(q[0], q[1]);
        c.lineTo(q[0] + 1.5, q[1] + 2.5);
      }
      c.stroke();
      A(dk, "#6b4423");
      c.strokeStyle = "rgba(43,26,14,.55)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(24, 4.5);
      c.lineTo(26.5, 5);
      c.moveTo(23.5, 7);
      c.lineTo(25.5, 8.5);
      c.stroke();
      c.fillStyle = fur;
      c.beginPath();
      c.roundRect(-8, -33, 38, 20, 8);
      c.fill();
      c.fillStyle = "#6b4423";
      c.beginPath();
      c.ellipse(-4, -32, 3.5, 3, 0, 0, 7);
      c.ellipse(3, -34, 3.5, 3, 0, 0, 7);
      c.fill();
      c.fillStyle = "#4a2f1c";
      c.beginPath();
      c.ellipse(-4, -32.5, 1.8, 1.4, 0, 0, 7);
      c.ellipse(3, -34.5, 1.8, 1.4, 0, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.12)";
      c.beginPath();
      c.roundRect(-4, -31, 26, 3, 1.5);
      c.fill();
      c.fillStyle = dk;
      c.beginPath();
      c.roundRect(16, -30, 15, 17, 6);
      c.fill();
      c.fillStyle = "rgba(0,0,0,.12)";
      c.fillRect(-8, -17, 38, 4);
      c.strokeStyle = ink;
      c.lineWidth = 2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(6, -27);
      c.quadraticCurveTo(9, -25, 12, -27);
      c.stroke();
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(6.5, -29.5);
      c.quadraticCurveTo(9, -30.5, 11.5, -29.5);
      c.stroke();
      E(11, -21.5, 2.4, "rgba(244,163,163,.45)");
      c.fillStyle = ink;
      c.beginPath();
      c.ellipse(26, -26.5, 1.1, 1.8, 0.4, 0, 7);
      c.ellipse(29.2, -26, 1, 1.6, 0.4, 0, 7);
      c.fill();
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(24, -18);
      c.quadraticCurveTo(26.5, -16.5, 29, -18);
      c.stroke();
      c.fillStyle = "#FF8A1F";
      c.beginPath();
      c.arc(4, -41, 7.5, 0, 7);
      c.fill();
      c.fillStyle = "rgba(194,65,12,.45)";
      c.beginPath();
      c.ellipse(5, -37, 6, 3, 0, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.4)";
      c.beginPath();
      c.arc(1.5, -43.5, 2.5, 0, 7);
      c.fill();
      c.fillStyle = "rgba(124,45,18,.35)";
      for (const q of [
        [7, -42],
        [3, -38.5],
        [8.5, -38.5],
      ]) {
        c.beginPath();
        c.arc(q[0], q[1], 0.6, 0, 7);
        c.fill();
      }
      c.fillStyle = "#19A866";
      c.beginPath();
      c.ellipse(8, -49, 5, 2.4, -0.5, 0, 7);
      c.fill();
      c.strokeStyle = "#86efac";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(4.5, -47);
      c.lineTo(11.5, -51);
      c.stroke();
      c.strokeStyle = "#365314";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(4, -48);
      c.lineTo(5, -51);
      c.stroke();
    } else {
      const lime = "#a3e635";
      legs("#94a3b8", "#475569");
      B("#cbd5e1");
      c.fillStyle = "#1FBF74";
      c.beginPath();
      c.roundRect(-8, -14, 22, 6, 3);
      c.fill();
      c.fillStyle = "#15803d";
      c.fillRect(-6, -10, 18, 1.5);
      E(2, 2, 5, "#0e7490");
      E(2, 2, 3.8, "#22d3ee");
      E(0.8, 0.8, 1.2, "rgba(255,255,255,.85)");
      c.strokeStyle = "rgba(71,85,105,.45)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-14, 8);
      c.quadraticCurveTo(0, 13, 15, 8);
      c.stroke();
      A("#cbd5e1", lime);
      E(25.5, 3.5, 1.6, lime);
      E(23.5, 8, 1.6, lime);
      c.strokeStyle = "#65a30d";
      c.lineWidth = 2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0, -30);
      c.quadraticCurveTo(-1, -37, -5, -41);
      c.moveTo(12, -30);
      c.quadraticCurveTo(13, -37, 17, -41);
      c.stroke();
      c.fillStyle = "rgba(163,230,53,.28)";
      c.beginPath();
      c.arc(-5, -42, 5, 0, 7);
      c.arc(17, -42, 5, 0, 7);
      c.fill();
      E(-5, -42, 3, lime);
      E(17, -42, 3, lime);
      E(-6, -43, 1, "#fff");
      E(16, -43, 1, "#fff");
      c.fillStyle = lime;
      c.beginPath();
      c.ellipse(6, -22, 14, 11, 0, 0, 7);
      c.ellipse(6, -14, 7, 6, 0, 0, 7);
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = "rgba(54,83,20,.22)";
      c.beginPath();
      c.ellipse(-2, -12, 14, 7, 0.3, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.22)";
      c.beginPath();
      c.ellipse(10, -29, 6, 2.5, -0.2, 0, 7);
      c.fill();
      c.restore();
      E(-3, -28, 1.2, "rgba(77,124,15,.45)");
      E(1, -31, 0.9, "rgba(77,124,15,.45)");
      c.fillStyle = "#0f172a";
      c.beginPath();
      c.ellipse(1, -22, 4, 6, 0.5, 0, 7);
      c.fill();
      c.beginPath();
      c.ellipse(12, -22, 4, 6, -0.5, 0, 7);
      c.fill();
      E(0, -24, 1.5, "#fff");
      E(11, -24, 1.5, "#fff");
      E(2.2, -20, 0.7, "#fff");
      E(13.2, -20, 0.7, "#fff");
      c.strokeStyle = "#3f6212";
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(7, -14.5, 2.5, 0.4, 2.7);
      c.stroke();
    }
  }
  // ===== K24: SÁNĚ – sob a červené saně; překážky se o spřežení rozbijí na kusy =====
  // (20. 12. večer: jeden sob místo dvou – dva zabírali moc místa; rozbití na kusy platí pro každé zničení dotykem,
  // tedy i se štítem, gadgetem, při nezranitelnosti a Náskoku, ne jen na saních)
  // SL.u = přílet sobů (0→1), SL.out = spřežení odlétá po konci bonusu, SL.P = úlomky a dárky z rozbitých překážek.
  const SL = { on: 0, u: 1, out: null, P: [] };
  const SLK = { IN: 0.4, OUT: 0.75, WARN: 2, D1: 136, STUMP: 44, STUB: 26, N: 11, NL: 4, TILT: 0.4 };
  const slR = (a, b) => a + Math.random() * (b - a); // efekty mimo herní náhodu (ta řídí překážky)
  function slReset() {
    SL.on = 0;
    SL.u = 1;
    SL.out = null;
    SL.P.length = 0;
  }
  // sob v letu (střed těla v [x, y]); lead = červený nos. Detailní kresba: dvoudílné nohy, světlé břicho a náprsenka,
  // ucho, oko s odleskem, větvené paroží, postroj s rolničkami a dečka.
  function slLeg(c, lx, ly, a1, a2, far) {
    const u = far ? "#6B4630" : "#8A5C34", l = far ? "#5A3A22" : "#7A5230";
    c.save();
    c.translate(lx, ly);
    c.rotate(a1);
    cR(c, u, -3.6, -2, 7.2, 13, 3.4);
    c.translate(0, 10);
    c.rotate(a2);
    cR(c, l, -2.3, -1, 4.6, 12, 2);
    cR(c, "#2A1A12", -3, 9.5, 6.4, 4.2, 1.6);
    c.restore();
  }
  function slDeer(x, yy, s, lead, ph) {
    const c = g;
    c.save();
    c.translate(x, yy + Math.sin(flame * 8 + ph) * 2.5);
    c.scale(s, s);
    slDeerArt(c, lead, flame * 16 + ph, 1);
    c.restore();
  }
  // Kresba soba (K26: společná pro hru i scény). Střed těla v počátku, kopyta při stání 27 pod ním.
  // a = fáze cvalu, f = 1 let (nohy natažené dopředu a dozadu, střídají se), 0 = stojí (nohy svisle); mezi tím plynule.
  function slDeerArt(c, lead, a, f) {
    const sw = Math.sin(a) * f,
      sw2 = Math.cos(a) * f,
      q = 1 - f;
    c.rotate((-0.06 + sw * 0.03) * f);
    // vzdálené nohy
    slLeg(c, -13, 4, 0.75 * f + 0.05 * q - sw * 0.3, 0.5 * f + sw2 * 0.25, 1);
    slLeg(c, 12, 4, -0.7 * f - 0.05 * q - sw * 0.3, -0.45 * f + sw2 * 0.25, 1);
    // ocas
    cE(c, "#7A5230", -22, -4, 5.5, 4, -0.5);
    cE(c, "#F4EAD2", -24.5, -4.5, 3.4, 2.8, -0.5);
    // tělo
    cE(c, "#9C6A3C", 0, 0, 22, 11.5);
    cE(c, "#B58450", 3, -4.5, 15, 5);
    cE(c, "#D9BC8C", 1, 7, 15, 4.2);
    // krk a hlava
    cF(c, "#9C6A3C", "M10 -5 L20 -26 L30 -21 L23 2Z");
    cE(c, "#F4EAD2", 17.5, 1.5, 6, 8.5, 0.55);
    cF(c, "#7A5230", "M17 -29 L11 -37 L21 -33Z");
    cF(c, "#E58A8F", "M16.6 -30.2 L13.4 -34.6 L19 -32.4Z");
    cE(c, "#9C6A3C", 29, -25, 10, 6.6, 0.15);
    cE(c, "#D9BC8C", 35, -22.5, 5.4, 4, 0.2);
    cC(c, lead ? "#F0303A" : "#3E2619", 39.5, -23.5, lead ? 4.2 : 3.2);
    if (lead) cC(c, "#FF9CA0", 38.4, -24.9, 1.5);
    cC(c, "#FFFFFF", 28.6, -27.6, 2.5);
    cC(c, "#050D2E", 29.2, -27.4, 1.7);
    cC(c, "#FFFFFF", 29.8, -28, 0.6);
    // paroží: dvě lodyhy s výsadami, dvoubarevné
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = "#B99A62";
    c.lineWidth = 3.4;
    c.stroke(csP("M27 -31 Q30 -42 36 -47 L41 -53 M33 -44 L40 -44 M30 -38 L36 -37"));
    c.strokeStyle = "#E9D9AE";
    c.lineWidth = 3.4;
    c.stroke(csP("M23 -31 Q18 -42 20 -50 L17 -58 M20 -50 L26 -57 M19.5 -44 L12 -49 M21 -38 L14 -39"));
    // postroj: obojek s rolničkami, popruh a dečka
    cF(c, "#C81C28", "M-9 -11 Q0 -14 9 -11 L8 -1 Q0 -3 -8 -1Z");
    cF(c, "#FFD21F", "M-8.4 -3.4 Q0 -5.4 8.4 -3.4 L8 -1 Q0 -3 -8 -1Z");
    cR(c, "#C81C28", -1.8, -2, 3.6, 13, 1.5);
    cF(c, "#F0303A", "M11.5 -9 L24 -13 L25.5 -8 L13 -3.6Z");
    cC(c, "#FFD21F", 14.5, -3.2, 2.3);
    cC(c, "#FFD21F", 19, -4.6, 2.7);
    cC(c, "#FFD21F", 23.4, -6.4, 2.3);
    cC(c, "#C28400", 19, -3.9, 0.9);
    // bližší nohy
    slLeg(c, -16, 3, 1.0 * f - 0.04 * q + sw * 0.3, 0.6 * f - sw2 * 0.25, 0);
    slLeg(c, 15, 3, -1.0 * f + 0.04 * q + sw * 0.3, -0.5 * f - sw2 * 0.25, 0);
  }
  // část za postavou: šmouhy rychlosti, postroj, sobi, pytel. fly = let s hráčem (přílet sobů, šmouhy)
  function slBack(fly) {
    const c = g,
      e = fly ? 1 - Math.pow(1 - SL.u, 3) : 1,
      dx = (e - 1) * 460;
    if (fly && !lowFx && boostTo <= 0)
      for (let i = 0; i < 6; i++) {
        const yy = -22 + i * 10,
          L = 40 + ((i * 53 + flame * 700) % 90),
          x0 = -64 - ((i * 37 + flame * 500) % 60);
        cR(c, i % 3 ? "#A9BEF0" : "#FFD21F", x0 - L, yy, L, 3, 1.5);
      }
    c.strokeStyle = "#573920";
    c.lineWidth = 3;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(50, 2);
    c.lineTo(SLK.D1 + 20 + dx, -2 + Math.sin(flame * 8) * 2.5);
    c.stroke();
    slDeer(SLK.D1 + dx, 6, 1.3, 1, 0);
    // pytel s dárky za Santou
    cR(c, "#1FBF74", -52, -27, 13, 13, 2.5);
    cR(c, "#FFD21F", -47, -27, 3, 13);
    cR(c, "#3D8BFF", -41, -33, 12, 12, 2.5);
    cR(c, "#FFFFFF", -36.5, -33, 3, 12);
    cE(c, "#8A5A2B", -33, -3, 17, 19, -0.2);
    cE(c, "#A8733C", -37, -8, 9, 11, -0.2);
    cE(c, "#6E4520", -29, 5, 13, 10, -0.2);
    cF(c, "#8A5A2B", "M-34 -20 L-44 -29 L-30 -31 L-24 -22Z");
    cR(c, "#FFD21F", -36, -23.5, 12, 3.6, 1.8);
  }
  // část před postavou: korba a sanice (tvary saní ze scén, zmenšené)
  function slFront() {
    const c = g;
    c.save();
    c.translate(0, 9);
    c.scale(0.5, 0.5);
    csSleighRun(c);
    csSleighBody(c, "#F0303A", "#C81C28");
    slSleighDeco(c, 0);
    c.restore();
  }
  // Ozdoby saní (K26: společné pro hru i scény, souřadnice saní ze scén): lucerna, zlatá linka, ornament, hvězda, kožíšek.
  // soot = začouzené po blesku (konec mraků).
  function slSleighDeco(c, soot) {
    c.save();
    c.translate(8, 14);
    // lucerna na předním oblouku sanic
    cR(c, "#573920", 138, -16, 3, 12);
    cR(c, "#050D2E", 131, -6, 17, 5, 2);
    cR(c, soot ? "#B89A50" : "#FFE680", 133, -2, 13, 16, 3);
    cR(c, soot ? "#8A6A2A" : "#FFAE2B", 137, 3, 5, 8, 2.5);
    cR(c, "#050D2E", 131, 13, 17, 4, 2);
    c.restore();
    // zlatá linka, ornament a hvězda na boku
    c.lineCap = "round";
    c.strokeStyle = soot ? "#8A7430" : "#FFD21F";
    c.lineWidth = 5;
    c.stroke(csP("M-122 -10 H-22 Q20 -8 58 -27 Q88 -42 100 -26"));
    c.lineWidth = 4;
    c.stroke(csP("M-112 18 Q-86 2 -62 14 Q-46 22 -34 12 M34 14 Q52 4 70 12 Q82 17 90 6"));
    akStar(soot ? "#8A7430" : "#FFD21F", 0, 10, 15);
    akStar(soot ? "#B8A878" : "#FFF1C2", 0, 10, 7);
    // bílý kožíšek na horním okraji
    c.strokeStyle = soot ? "#4B4B55" : "#D5E2FF";
    c.lineWidth = 15;
    c.stroke(csP("M-126 -24 H-20 Q20 -22 60 -42 Q90 -58 106 -40"));
    c.strokeStyle = soot ? "#6B6B78" : "#FFFFFF";
    c.lineWidth = 11;
    c.stroke(csP("M-126 -27 H-20 Q20 -25 60 -45 Q90 -61 106 -43"));
  }
  // náklon spřežení (menší než u samotné postavy, aby sobi neutíkali od směru letu)
  const slRot = () => (TILT ? Math.max(-0.3, Math.min(0.35, vy / 1300)) * SLK.TILT : 0);
  // dosah spřežení: překážka se rozbije už o soby, ne až o Santu
  function slReach(o) {
    const q = thr(o) + 12,
      r = slRot();
    return segDist(PX + SLK.D1, y + 6 + SLK.D1 * r, o) < q || segDist(PX + SLK.D1 + 44, y - 20 + SLK.D1 * r, o) < q - 10;
  }
  const slPc = (x, yy, c, sh, w, h) => SL.P.push({ x, y: yy, sx: slR(70, 330), sy: slR(-430, -110), a: slR(0, 6), va: slR(-9, 9), w, h: h || w, c, sh, l: 0, ml: slR(0.6, 0.95) });
  // barvy a tvar úlomků podle druhu překážky a kapitoly: [tvar, barvy…]
  function slKind(o, pz) {
    const pas = prPz(o, pz); // K32: podle území, na kterém překážka stojí
    if (o === "ball") return pas === 1 ? ["t", "#B9C6F2", "#7C8FD6", "#93A4E4"] : pas === 2 ? ["s", AK.y, AK.w, "#8E7CF0"] : pas === 3 ? ["t", AK.i1, AK.i2, AK.i3] : ["d", AK.w, AK.ws, AK.w];
    if (o === "lc") return ["d", AK.r, AK.y, AK.b, AK.gr];
    if (o.mg) return ["t", AK.i1, AK.i2, AK.i3];
    if (o.k === "ch") return pas === 1 ? ["r", "#E0703A", "#B54E1F", AK.y, AK.wl] : pas === 2 ? ["r", "#8A5FD6", "#55278F", "#B58CF5", "#3F1A70"] : pas === 3 ? ["r", AK.i2, AK.i3, AK.i1, AK.w] : ["r", AK.br, AK.brd, AK.brl, AK.brdd];
    if (o.k === "ic") return pas === 1 ? ckKind(o) : pas === 2 ? ["d", "#8E7CF0", AK.wl, AK.y] : ["t", AK.i1, AK.i2, AK.i3];
    return pas === 1 ? ["r", AK.y, AK.sh, AK.y, AK.yd] : pas === 2 ? ["t", AK.y, AK.or, AK.w] : pas === 3 ? ["r", AK.w, "#35C6D6", AK.w, "#19A3B8"] : ["r", AK.w, AK.r, AK.w, AK.rd];
  }
  // úlomky podél úsečky překážky (y0…y1 omezí výšku: z komína letí jen horní část)
  function slBurst(K, cx, cy, len, a, y0, y1) {
    const n = lowFx ? SLK.NL : SLK.N,
      ca = Math.cos(a),
      sa = Math.sin(a);
    for (let i = 0; i < n; i++) {
      const u = slR(-0.5, 0.5),
        px = cx + ca * len * u + slR(-12, 12),
        py = Math.max(y0, Math.min(y1, cy + sa * len * u));
      slPc(px, py, K[1 + (i % (K.length - 1))], K[0], K[0] === "r" ? slR(18, 28) : slR(9, 16), K[0] === "r" ? slR(10, 15) : 0);
    }
    if (!lowFx) {
      slPc(cx, Math.max(y0, Math.min(y1, cy)), AK.y, "s", 13);
      slPc(cx + 14, Math.max(y0, Math.min(y1, cy - 20)), AK.w, "s", 9);
    }
  }
  // saně rozbily překážku: komín a věci visící ze stropu nechají pahýl (o.brk), ostatní zmizí celé
  function slHit(o) {
    const still = !o.spin && !o.bob && !o.mg && Math.abs(Math.sin(o.a)) > 0.99,
      K = slKind(o);
    if (still && o.k === "ch" && o.len > SLK.STUMP + 30) {
      o.brk = 1;
      slBurst(K, o.x, o.y, o.len, o.a, 0, GROUND - SLK.STUMP - 8);
      if (!lowFx) for (let i = 0; i < 3; i++) slPc(o.x + slR(-24, 24), o.y - o.len / 2, AK.w, "d", slR(10, 16));
    } else if (still && o.k === "ic" && o.len > SLK.STUB + 30) {
      o.brk = 1;
      slBurst(K, o.x, o.y, o.len, o.a, CEIL + SLK.STUB + 8, H);
    } else {
      o.gone = true;
      slBurst(K, o.x, o.y, o.len, o.a, 0, H);
    }
  }
  function slHitBall(b) {
    slBurst(slKind("ball", b.pz), b.x, b.y, 20, 0, 0, H);
  }
  function slHitLc(c) {
    slBurst(slKind("lc"), c.x, c.y, c.len, c.a, 0, H);
  }
  // dárek za rozbitou věc letí do pytle (jen kresba; připsání je v hit())
  function slGift(x, yy) {
    SL.P.push({ x, y: yy, x0: x, y0: yy, sh: "g", c: Math.floor(Math.random() * 3), l: 0, ml: 0.5 });
  }
  function slStep(dt, v) {
    if (sledT > 0 && !SL.on) {
      SL.on = 1;
      SL.u = 0;
      SL.out = null;
    }
    if (sledT <= 0) SL.on = 0;
    if (SL.u < 1) SL.u = Math.min(1, SL.u + dt / SLK.IN);
    if (SL.out && (SL.out.u += dt / SLK.OUT) >= 1) SL.out = null;
    for (let i = SL.P.length - 1; i >= 0; i--) {
      const p = SL.P[i];
      p.l += dt;
      if (p.l >= p.ml) {
        SL.P.splice(i, 1);
        continue;
      }
      if (p.sh === "g") {
        const u = p.l / p.ml,
          e = u * u * (3 - 2 * u);
        p.x0 -= v * dt * 0.4;
        p.x = p.x0 + (PX - 30 - p.x0) * e;
        p.y = p.y0 + (y - 6 - p.y0) * e - Math.sin(u * Math.PI) * 70;
        continue;
      }
      p.x += p.sx * dt;
      p.y += p.sy * dt;
      p.sx -= 520 * dt;
      p.sy += 1050 * dt;
      p.a += p.va * dt;
    }
  }
  // konec bonusu: prázdné saně se soby odletí dopředu
  function slOut() {
    if (st === "play") SL.out = { u: 0, x: PX, y };
  }
  function slDraw() {
    for (const p of SL.P) {
      if (p.sh === "g") {
        akGift(p.x, p.y, Math.floor(zi / 3) % 4, p.c, 0);
        continue;
      }
      const u = p.l / p.ml,
        k = u > 0.6 ? 1 - ((u - 0.6) / 0.4) * 0.8 : 1;
      if (p.sh === "s") {
        akStar(p.c, p.x, p.y, p.w * k);
        continue;
      }
      if (p.sh === "d") {
        akDot(p.c, p.x, p.y, (p.w / 2) * k);
        continue;
      }
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.scale(k, k);
      if (p.sh === "t") akPoly(p.c, [-p.w / 2, p.w / 2, 0, -p.w, p.w / 2, p.w / 2]);
      else {
        g.fillStyle = p.c;
        g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      g.restore();
    }
    const o = SL.out;
    if (o) {
      g.save();
      g.translate(o.x + 1150 * o.u * o.u, o.y - 110 * o.u);
      g.rotate(-0.12 * o.u);
      slBack(0);
      slFront();
      g.restore();
    }
  }
  // pahýl rozbité překážky: stejná kresba, oříznutá klikatou hranou
  function slClip(o) {
    const x = o.x;
    g.beginPath();
    if (o.k === "ch") {
      const yT = GROUND - SLK.STUMP;
      g.moveTo(x - 80, H + 20);
      g.lineTo(x - 80, yT + 8);
      for (const [dx, dy] of [[-30, 10], [-18, -5], [-6, 12], [6, -3], [18, 10], [30, -2], [80, 7]]) g.lineTo(x + dx, yT + dy);
      g.lineTo(x + 80, H + 20);
    } else {
      const yB = CEIL + SLK.STUB;
      g.moveTo(x - 80, -20);
      g.lineTo(x - 80, yB + 6);
      for (const [dx, dy] of [[-30, -6], [-18, 8], [-6, -8], [6, 6], [18, -7], [30, 5], [80, -4]]) g.lineTo(x + dx, yB + dy);
      g.lineTo(x + 80, -20);
    }
    g.closePath();
  }
  function santa() {
    if (hidden || menuBg()) return;
    const sled = (sledT > 0 || boostTo > 0) && st === "play";
    if (invT > 0 && st === "play" && Math.floor(invT * 12) % 2 === 0) return;
    g.save();
    const cs = csOn();
    g.translate(PX + (st === "dead" || cs ? dx : 0), y);
    if (cs) csSantaXf();
    else g.rotate(st === "dead" ? rot : TILT ? Math.max(-0.3, Math.min(0.35, vy / 1300)) * (sled ? SLK.TILT : 1) : 0);
    if (boostTo > 0) {
      g.strokeStyle = "rgba(253,230,138,.55)";
      g.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const yy = -40 + i * 13,
          L = 80 + ((i * 53 + flame * 900) % 120);
        g.beginPath();
        g.moveTo(-60 - L, yy);
        g.lineTo(-50, yy);
        g.stroke();
      }
    }
    if (sled) slBack(1);
    (lowFx && (st === "play" || st === "dead") ? figFast : figure)(g, loadout(), {
      sw: (y >= GROUND - 19 && st === "play") || (cs && C3.S.walk) ? Math.sin(flame * 22) * 7 : 2,
      flame: (hold && st === "play") || (cs && C3.S.flame),
      noRocket: sled || (cs && !C3.S.rocket),
      noLegs: sled,
      pu: st === "play" ? K17.pu : undefined,
    });
    if (sled) slFront();
    if (shield && !k10Hide()) {
      g.strokeStyle = "rgba(125,211,252,.9)";
      g.lineWidth = 3;
      g.fillStyle = "rgba(125,211,252,.16)";
      g.beginPath();
      g.arc(0, -4, 44, 0, 7);
      g.fill();
      g.stroke();
      k5ShArc();
    }
    if (magT > 0 && !k10Hide()) {
      g.strokeStyle = "rgba(239,68,68," + (0.25 + 0.2 * Math.sin(flame * 8)) + ")";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, 60 + ((flame * 60) % 40), 0, 7);
      g.stroke();
    }
    g.restore();
  }
  function cloudP(x, yb, s, i) {
    g.fillStyle = "rgba(203,213,245,.55)";
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.arc(x + (k - 1.5) * s * 0.45, yb - s * 0.35 - ((i + k) % 3) * s * 0.12, s * (0.42 + ((i * 3 + k) % 4) * 0.06), 0, 7);
      g.fill();
    }
    g.fillStyle = "rgba(255,255,255,.35)";
    g.beginPath();
    g.arc(x - s * 0.2, yb - s * 0.5, s * 0.32, 0, 7);
    g.fill();
  }
  function homeX() {
    const u = Math.min(1, homeT / 1.8);
    return VW + 260 - (VW + 260 - 760) * (1 - Math.pow(1 - u, 3));
  }
  function icon(k, x, yy, r) {
    g.save();
    g.translate(x, yy);
    const s = r / 22;
    g.scale(s, s);
    if (k === "mag") {
      g.strokeStyle = "#ef4444";
      g.lineWidth = 8;
      g.lineCap = "butt";
      g.beginPath();
      g.arc(0, -1, 10, Math.PI, 0);
      g.moveTo(-10, -1);
      g.lineTo(-10, 11);
      g.moveTo(10, -1);
      g.lineTo(10, 11);
      g.stroke();
      g.fillStyle = "#e5e7eb";
      g.fillRect(-14, 7, 8, 6);
      g.fillRect(6, 7, 8, 6);
    } else if (k === "x2") {
      g.fillStyle = "#1a1400";
      g.font = "bold 22px Arial";
      g.textAlign = "center";
      g.fillText("2×", 0, 8);
    } else if (k === "sled") {
      g.fillStyle = "#b91c1c";
      g.beginPath();
      g.moveTo(-13, -3);
      g.lineTo(8, -3);
      g.quadraticCurveTo(13, -3, 13, -10);
      g.lineTo(15, -10);
      g.quadraticCurveTo(16, 6, 8, 6);
      g.lineTo(-11, 6);
      g.fill();
      g.strokeStyle = "#7c2d12";
      g.lineWidth = 3;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-13, 12);
      g.lineTo(11, 12);
      g.quadraticCurveTo(16, 12, 16, 7);
      g.stroke();
    } else {
      g.fillStyle = "#38bdf8";
      g.beginPath();
      g.moveTo(0, -13);
      g.lineTo(11, -8);
      g.quadraticCurveTo(11, 8, 0, 14);
      g.quadraticCurveTo(-11, 8, -11, -8);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.6)";
      g.beginPath();
      g.moveTo(0, -9);
      g.lineTo(-7, -6);
      g.quadraticCurveTo(-7, 5, 0, 9);
      g.fill();
    }
    g.restore();
  }
  const PC = { mag: "#fecaca", x2: "#fbbf24", sled: "#fde68a", shield: "#e0f2fe" };
  const MIC = {};
  function mic(k) {
    if (!MIC[k]) {
      const im = new Image();
      const src = { g: IC.gift, z: IC.time, d: IC.chim, n: IC.near, r: IC.row, p: IC.pu, s: IC.smash, k: TI.char }[k];
      im.src =
        "data:image/svg+xml," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" style="color:#fde68a">' +
            src.replace(/#0b1326/g, "#1e293b") +
            "</svg>",
        );
      MIC[k] = im;
    }
    return MIC[k];
  }
