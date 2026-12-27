  // ---------- K17: KOSMETIKA (data a pravidla; kreslení doplňků je v bloku „K17 KRESBA“ u pack())
  const K17 = {
    END: "2027-01-15", // poslední den prodeje vánočních limitovaných kusů (Vánoce 2026); kdo je koupil, má je napořád
    LIM: "Vánoce 2026",
    // podmínky kusů za výkon (text na kartě místo ceny)
    ACH: { zombie: "Doleť domů v\u00a0roce\u00a03", goldSanta: "Doleť domů v\u00a0roce\u00a05", legRocket: "Hraj 30 dní v sérii", korunky: "Za 1. místo v týdnu", krampus: "Doleť domů v\u00a0roce\u00a07" },
    cs: 99991, // vlastní náhoda kosmetiky (částice stop nemění náhodu hry)
    hide: false, // jen pro měření kontrastu: postava se nekreslí
  };
  // ladění doplňků: b/b2 = hlavní plocha a stín, t = lem, l = světlá, fl = plamen zvenku dovnitř, p = částice stopy
  const TONE = {
    warm: { b: "#F0303A", b2: "#C81C28", t: "#FFD21F", l: "#FFF1C2", fl: ["#F0303A", "#FF8A1F", "#FFD21F", "#FFF7D6"], p: ["#FFD21F", "#FF8A1F", "#F0303A", "#FFF1C2"] },
    ice: { b: "#6FCBF5", b2: "#2B86CC", t: "#FFFFFF", l: "#D4F5FF", fl: ["#2B86CC", "#6FCBF5", "#D4F5FF", "#FFFFFF"], p: ["#D4F5FF", "#6FCBF5", "#FFFFFF", "#3D8BFF"] },
    gold: { b: "#FFD21F", b2: "#C28400", t: "#FFFFFF", l: "#FFF7D6", fl: ["#F2B400", "#FFD21F", "#FFF1C2", "#FFFFFF"], p: ["#FFD21F", "#FFF1C2", "#F2B400", "#FFFFFF"] },
    // legendární kusy: jedna vlastní podoba laděná ke zlatému Santovi (zlatá, bílá, rudá)
    leg: { b: "#FFD21F", b2: "#E09A00", t: "#F0303A", l: "#FFFFFF", fl: ["#FF8A1F", "#FFD21F", "#FFF7D6", "#FFFFFF"], p: ["#FFD21F", "#FFFFFF", "#FFE680", "#F0303A"] },
  };
  const k17M = (cat, id) => {
    const it = SHOP[cat][1].find((x) => x[0] === id);
    return (it && it[5]) || {};
  };
  // postava pro kreslení: Santa v barvě je figura „santa“ s variantou (starší verze hry ji tak umí nakreslit taky)
  const k17Fig = (id, v) => {
    const m = k17M("char", id);
    return { char: m.f || id, cv: m.cv || v };
  };
  // ladění a paleta doplňků podle nakreslené postavy (L.char = figura, L.cv = barva)
  const K17SC = { red: "santa", blue: "santaB", green: "santaG", gold: "santaZ", purple: "santaB", black: "santa" };
  function k17Look(L) {
    const id = L && L.char === "santa" ? K17SC[L.cv] || "santa" : (L && L.char) || "santa",
      m = k17M("char", id);
    return { id, tone: m.tone || "warm", pal: m.pal || ["#F0303A", "#FFD21F"] };
  }
  const k17Tone = (L) => TONE[k17Look(L).tone];
  // kus za výkon: medaile nebo příznak serveru přes medFlag (zombie, goldSanta, legRocket, korunky)
  function k17Ach(f) {
    try {
      // korunky: příznak ze serveru (K20, medFlag("korunky") = 1. místo v týdnu)
      return !!medFlag(f);
    } catch (e) {
      return false;
    }
  }
  // jen pro zkoušky: korunky = příznak N8 (xm-santa-n8k), ten jinak nastavuje server
  const k17SetFlag = (f, v) => {
    if (f === "korunky") LS.set("xm-santa-n8k", v ? 1 : 0);
  };
  // dnešek pro limitované kusy (podstrčitelný přes __t.k7day)
  const k17Day = () => {
    try {
      return k7Today();
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
  };
  const k17LimOn = () => k17Day() <= K17.END;
  // 21. 12.: nenápadný odpočet pod názvem hry v menu, dokud jsou vánoční kusy v prodeji
  const k17LeftH = () => {
    if (!k17LimOn()) return "";
    const n = Math.round((Date.parse(K17.END) - Date.parse(k17Day())) / 864e5) + 1;
    return '<span class="ak-xm">' + (n <= 1 ? "Vánoční kusy jen dnes" : "Vánoční kusy ještě " + n + (n < 5 ? " dny" : " dní")) + "</span>";
  };
  // je kus v prodeji: ne starší, ne za výkon, limitovaný jen do K17.END
  const k17Sale = (cat, id) => {
    const m = k17M(cat, id);
    return !m.old && !m.ach && (!m.lim || k17LimOn());
  };
  // >>> K59 – NOVÉ POSTAVY, POHONY A STOPY (24. 12.). Kresby ze stejných dílů jako K17: ch = postava v letu, hd = hlava zepředu, pk = pohon, tr = stopa,
  // IT = nabídka [id, název, vzácnost, cena, údaje]. ZASOBA = hotové kusy, které se zatím neprodávají (hra je nezná).
  // VYDÁNÍ KUSU: smazat jeho id ze ZASOBA a dopsat cenu do nr_pen_cenik() v nr8_server.sql (hlídá test29 C1); postavě předtím dokreslit hd a barvu ab.
  const ZASOBA = {
    char: ["lyzar", "polarnice", "andel", "mikulas", "kuchar", "zajic", "vcela", "kure"],
    rocket: ["balon", "ohnost", "motyl"],
    trail: ["kvet", "noty"],
  };
  // K96: mávání křídel podle fáze wp (K94), společné pro ohnivá křídla: [úhel, roztažení, fáze, řídí hráč]
  const k96Mach = (u, gr, wp) => {
    const hr = wp != null,
      fp = hr ? -Math.sin(wp * 2 * Math.PI) : Math.sin(flame * 13.5);
    return [(hr ? 0.34 + Math.sin(flame * 5) * 0.04 + fp * 0.52 : (0.36 + Math.sin(flame * 5) * 0.05) * (1 - u) + (0.2 + fp * 0.55) * u) * (1 - gr) - 0.62 * gr, (hr ? 1.07 - 0.18 * Math.max(0, fp) : 1.07 - 0.2 * u * (0.5 + fp * 0.5)) * (1 - 0.34 * gr), fp, hr];
  };
  const K96W = { draci: 1, ohnkr: 1 }; // pohony, které mávají na klepnutí
  const K59 = (() => {
    const wv = (k) => Math.sin(flame * (k || 26)),
      el = (c, col, x, y, rx, ry, a) => {
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(x, y, rx, ry, a || 0, 0, 7);
        c.fill();
      },
      // elipsa s tmavší pravou částí
      elS = (c, col, col2, x, y, rx, ry, x0) => {
        el(c, col, x, y, rx, ry);
        c.save();
        c.clip();
        c.fillStyle = col2;
        c.fillRect(x0, y - ry, rx * 2, ry * 2);
        c.restore();
      },
      // předmět v přední ruce (kreslí se těsně před rukou, dlaň ho drží)
      hold = (h, f) => {
        const G = k17ArmG(h.u, h.bob, 1, false)[2];
        K17.q.push(() => f(G[0] + 1, G[1]));
      },
      stroke = (c, col, w, f) => {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.lineCap = "round";
        c.lineJoin = "round";
        c.beginPath();
        f();
        c.stroke();
      };
    const ch = {
      // --- K96 MYTICKÉ (a Krampus za rok 7)
      // Hvězdný Santa: tělo z noční oblohy (mlhovina, blikající hvězdy, světlý obrys), kolem obíhají jiskry
      hvezd: (c, h) => {
        const { l, R, C, P } = h,
          N = "#4A35C4",
          N2 = "#2A1B86",
          LM = "#CDBDFF",
          SK = "#F5C9A6",
          sky = (pth, seedK) => {
            c.beginPath();
            pth();
            c.fillStyle = N;
            c.fill();
            c.save();
            c.clip();
            el(c, N2, 14, 6, 13, 34, 0.35);
            el(c, "#B04BE0", -9, 9, 15, 5.5, -0.5);
            el(c, "#FF7AD9", -7, 8, 9, 2.6, -0.5);
            el(c, "#3E7BFF", 2, -34, 14, 4, -0.4);
            for (let i = 0; i < 11; i++) {
              const x = ((i * 37 + seedK * 11) % 34) - 17,
                y2 = ((i * 53 + seedK * 7) % 64) - 44,
                s = 0.7 + 1.5 * Math.abs(Math.sin(flame * 2.6 + i * 1.9));
              i % 3 ? C("#FFFFFF", x, y2, s * 0.62) : k17Star(c, i % 2 ? "#FFE27A" : "#FFFFFF", x, y2, s * 1.9, s * 0.55, 4, 0);
            }
            c.restore();
            c.strokeStyle = LM;
            c.lineWidth = 1.3;
            c.lineJoin = "round";
            c.beginPath();
            pth();
            c.stroke();
          };
        h.backArm(N, SK, 6, LM);
        h.legs(N, "#160C4A", 8, "#5A45D6");
        sky(() => c.roundRect(-15, -8, 30, 24, 10), 1);
        R("#FFE27A", -14.5, 6.5, 29, 4, 0);
        k17Star(c, "#FFFFFF", 3, 8.5, 5, 2.2, 5, 0);
        h.arm("#6A55EA", SK, 7, 3.7, LM);
        C(SK, 3, -17, 12);
        h.eye(7.5, -19, 2.4, SK);
        h.eye(13, -19, 2.1, SK);
        // vousy jako mléčná dráha
        c.fillStyle = "#F1ECFF";
        c.beginPath();
        c.moveTo(-8, -17);
        c.quadraticCurveTo(-10, -2, 4, 2 + wv(9) * 0.5);
        c.quadraticCurveTo(17, 0, 16.5, -12);
        c.quadraticCurveTo(9, -9, 2, -13);
        c.quadraticCurveTo(-3, -14, -4, -19);
        c.fill();
        el(c, "#CDBDFF", 0, -5, 6, 1.6, 0.4);
        el(c, "#B8F0FF", 8, -4, 4, 1.2, -0.2);
        C("#FF9FC9", 14.5, -14.5, 2.6);
        const w = wv(10);
        sky(() => {
          c.moveTo(-11, -24);
          c.quadraticCurveTo(-9, -41, 5, -40);
          c.quadraticCurveTo(12, -37, 15, -25);
          c.lineTo(-11, -24);
          c.moveTo(-4, -38);
          c.quadraticCurveTo(l(-14, -20), -42 + w, l(-18, -25), l(-27, -36) + w);
          c.quadraticCurveTo(-14, -34, -9, -29);
        }, 4);
        R("#F1ECFF", -13, -27, 30, 6, 3);
        k17Star(c, "#FFE27A", l(-18, -26), l(-26, -35) + w, 6.4, 2.8, 5, flame * 1.5);
        for (let i = 0; i < 3; i++) {
          const a = flame * 1.7 + i * 2.1;
          k17Star(c, i ? "#FFFFFF" : "#FFE27A", Math.cos(a) * 25, -8 + Math.sin(a) * 27, 2.6 + Math.sin(a * 3), 0.8, 4, 0);
        }
      },
      // Ledový král: hranatý led, plášť z ker, koruna z rampouchů, kolem krouží vločky
      ledkral: (c, h) => {
        const { l, R, C, P, Lb } = h,
          M = "#9ADBFA",
          D = "#4C9FE0",
          W = "#EAFBFF",
          B = "#1F5FC2",
          w = wv(12);
        // plášť
        // se Sněžnou bouří (sada) plášť není, ať neschová vír
        if (!h.ms && !h.set) {
          P(B, [-6, -9, l(-22, -34), l(12, -2) + w, l(-20, -29), l(21, 8) + w, l(-14, -26), l(19, 14) + w, l(-10, -16), 24, -1, 15]);
          P("#2F7FE0", [-6, -9, l(-17, -26), l(13, 0) + w, l(-11, -20), l(17, 9) + w, -4, 15]);
        }
        h.backArm(M, W, 6, B);
        h.legs(D, "#17479C", 7.5, "#6DBBEE");
        h.body(M, -14, -8, 28, 23, 5);
        P(W, [-14, -4, -6, -8, 0, -8, -9, 6, -14, 8]);
        P("#C8F0FF", [0, 15, 7, 0, 14, 4, 14, 13]);
        P(D, [-3, 15, 2, 3, 7, 15]);
        R(B, -14, 6.5, 28, 3.6, 0);
        P(W, [3, 4, 7, 8.3, 3, 12.6, -1, 8.3]);
        h.arm("#7CC6F0", W, 6.8, 3.7, B);
        // límec z krystalů
        P(W, [-13, -5, -15, -15, -8, -9, -6, -16, -1, -8, 6, -12, 9, -7, 16, -11, 14, -4]);
        P("#C4EAFB", [-9, -29, -11, -17, -6, -8, 6, -6, 15, -9, 17, -19, 14, -29, 3, -32]);
        P("#8FCBEF", [-9, -29, -11, -17, -6, -8, 0, -7, -3, -18, -2, -31]);
        // vousy = rampouchy
        P(W, [-6, -13, 17, -13, 14.5, -5, 12, -9, 9.5, 0, 6.5, -7, 3.5, 4, 0, -7, -2.5, -2]);
        P("#A9DDF6", [3.5, 4, 6.5, -7, 3.5, -12, 1.8, -7]);
        h.eye(6, -20, 2.4, "#8FCBEF");
        h.eye(12.6, -20, 2.1, "#8FCBEF");
        P(W, [2, -24.5, 9.6, -22.4, 9.2, -21, 2, -22.4]);
        P(W, [16.4, -24, 10.8, -22.4, 11, -21, 16.4, -22]);
        // koruna
        P("#2F7FE0", [-12, -27, -14, -40, -7.5, -33, -4, -43.5, 1.5, -34, 6, -46, 10, -34, 16, -41, 16.5, -27]);
        P("#8FE0FF", [-12, -27, -14, -40, -9, -32, -7, -27, -4.5, -27, -4, -43.5, -0.8, -33, 0, -27, 4.6, -27, 6, -46, 7.4, -27, 13, -27, 16, -41, 16.5, -27]);
        R(W, -13, -29.5, 30.5, 4.6, 2);
        C("#FF5E8A", 2.4, -27.2, 2);
        for (let i = 0; i < 4; i++) {
          const a = flame * 1.5 + i * 1.57,
            x = 1 + Math.cos(a) * 27,
            y2 = -8 + Math.sin(a) * 24;
          stroke(c, "#FFFFFF", 1.1, () => {
            for (let k = 0; k < 3; k++) {
              const b = a + (k * Math.PI) / 3;
              c.moveTo(x - Math.cos(b) * 3, y2 - Math.sin(b) * 3);
              c.lineTo(x + Math.cos(b) * 3, y2 + Math.sin(b) * 3);
            }
          });
        }
      },
      // Fénix: ohnivý pták, hořící chochol a ocas
      fenix: (c, h) => {
        const { l, R, C, P } = h,
          M = "#FF7A1F",
          D = "#E23A1C",
          G = "#FFD21F",
          Y = "#FFF1A8",
          jz = (col, x, y0, len, wd, a, ph) => {
            const s = wv(22) * 1.6 * (ph % 2 ? 1 : -1),
              q = len * (1 + 0.12 * Math.sin(flame * 17 + ph));
            c.save();
            c.translate(x, y0);
            c.rotate(a);
            c.fillStyle = col;
            c.beginPath();
            c.moveTo(-wd, 0);
            c.quadraticCurveTo(-wd * 1.1, -q * 0.55, s, -q);
            c.quadraticCurveTo(wd * 1.1, -q * 0.45, wd, 0);
            c.fill();
            c.restore();
          };
        // ocas
        for (const [a, n, cl] of [[-2.7, 26, D], [-2.15, 28, D], [-2.45, 22, M], [-2.4, 14, G]]) jz(cl, -8, 11, n * l(0.8, 1), 5, a + l(-0.35, 0), n);
        h.backArm(D, G, 6, null);
        h.legs(D, "#FFB21F", 5.5, M);
        h.body(M, -14, -9, 28, 24, 11);
        el(c, G, 5, 5, 8, 9);
        for (const [x, y2] of [[2, 1], [8, 1], [5, 5.5], [0.5, 9], [9.5, 9]]) el(c, "#FFB21F", x, y2, 2.4, 1.5);
        h.arm("#FF8F2E", G, 7, 3.6, null);
        // chochol
        for (const [x, a, n, cl, wd] of [[-7, -1.05, 20, D, 5], [0, -0.55, 20, D, 6], [6, -0.05, 14, D, 5], [-4, -0.8, 15, M, 4], [1, -0.45, 15, G, 4], [5, -0.05, 9.5, G, 3]]) jz(cl, x, -26, n, wd, a - l(0, 0.35), n);
        // ptačí hlava: krk z peří, líce do špiček, zahnutý zobák, oko dravce s tmavou linkou
        P(D, [-10, -14, -15, -3, -9.5, -5, -8, 1, -3.5, -3, 0, 3, 3.5, -3, 8, 0, 8.5, -5, 13, -5, 11, -14]);
        P(M, [-8.5, -15, -11, -6.5, -6.5, -8, -4.5, -2.5, -1, -6.5, 2.5, -1, 5.5, -6.5, 10, -4, 10, -15]);
        c.fillStyle = M;
        c.beginPath();
        c.moveTo(-10.5, -15);
        c.quadraticCurveTo(-12, -29, 1.5, -31);
        c.quadraticCurveTo(11.5, -31.5, 16.5, -22.5);
        c.lineTo(15.5, -13.5);
        c.quadraticCurveTo(8, -7, -1, -8.5);
        c.quadraticCurveTo(-9.5, -9.5, -10.5, -15);
        c.fill();
        P(G, [13.5, -13, 7, -7.6, 6.2, -10.6, 0, -6.8, 0.8, -11, -6.5, -9.6, -3, -13.6, -9, -15.8, -1.5, -17.4, 6, -14.5]);
        // zobák: spodní čelist, horní s hákem, ozobí a nozdra
        P("#A85500", [13, -14, 23, -13.6, 19, -10, 13.5, -10.6]);
        c.fillStyle = G;
        c.beginPath();
        c.moveTo(12.5, -22.6);
        c.quadraticCurveTo(24.5, -23.6, 28.6, -15.6);
        c.quadraticCurveTo(29.4, -12, 27, -8.6);
        c.quadraticCurveTo(25.6, -13.2, 21, -13.8);
        c.lineTo(12.8, -13.4);
        c.fill();
        c.fillStyle = "#FFF1A8";
        c.beginPath();
        c.moveTo(12.5, -22.6);
        c.quadraticCurveTo(17.6, -23.2, 18.4, -18);
        c.quadraticCurveTo(17, -14.6, 12.8, -13.4);
        c.fill();
        C("#8E1F2E", 17.4, -18.6, 0.95);
        // oko dravce
        P("#5A1020", [-1.5, -22.4, 5, -25.6, 12.4, -21.4, 13.4, -17.8, 8, -16.4, 2, -17.6]);
        C("#FFE27A", 7.2, -20.4, 3.7);
        C("#160A12", 8.2, -20.3, 1.9);
        C("#FFFFFF", 9, -21.4, 0.8);
        P(D, [-4, -27, 4, -27.4, 13.6, -22, 13, -20.6, 5, -23.6, -3, -24.2]);
        for (let i = 0; i < 4; i++) {
          const q = (flame * 0.9 + i * 0.25) % 1;
          C(i % 2 ? G : "#FF8A1F", -14 + i * 9 + Math.sin(flame * 5 + i) * 3 - q * 12, 2 - q * 44, 2.2 * (1 - q));
        }
      },
      // Krampus po usmíření: Santova šála s rolničkou, vyplazený jazyk
      kramp: (c, h) => {
        const { l, R, C, P } = h,
          M = "#5B3F94",
          D = "#3E2870",
          H = "#F0DDB0",
          H2 = "#B8A27A";
        stroke(c, D, 3.6, () => {
          c.moveTo(-10, 12);
          c.quadraticCurveTo(l(-22, -30), 18 + wv(9) * 2, l(-24, -31), l(2, 4));
        });
        P(D, [l(-24, -31), l(-6, -4), l(-18, -25), l(5, 7), l(-30, -37), l(5, 7)]);
        h.backArm(M, "#7A5BB8", 6.5, null);
        h.legs(D, "#120A24", 7.5, M);
        h.body(M, -15, -8, 30, 24, 10);
        el(c, "#8C6CCB", 5, 7, 7.5, 7.5);
        h.arm(M, "#8C6CCB", 7, 3.8, null);
        // rohy
        for (const [x, k, cl, c2] of [[-6, -1, H2, "#96825C"], [8, 1, H, H2]]) {
          c.fillStyle = cl;
          c.beginPath();
          c.moveTo(x - k * 4.5, -28);
          c.quadraticCurveTo(x - k * 2, -42, x + k * 13, -46);
          c.quadraticCurveTo(x + k * 9, -38, x + k * 4.5, -28);
          c.fill();
          c.save();
          c.clip();
          stroke(c, c2, 1.5, () => { c.moveTo(x - k * 9, -33.5); c.lineTo(x + k * 9, -32); c.moveTo(x - k * 9, -38.5); c.lineTo(x + k * 12, -37); });
          c.restore();
        }
        P(D, [-8, -24, -20, -28 + wv(7), -10, -15]);
        C(M, 2, -18.5, 13.4);
        h.clipC(2, -18.5, 13.4, "#4C3482", 10);
        for (const [x, y2] of [[-2, -31], [2, -33], [6, -31]]) P(D, [x - 3, y2 + 3, x, y2 - 3, x + 3, y2 + 3]);
        el(c, "#8C6CCB", 12, -13.5, 8, 5.6);
        C("#120A24", 18, -16.4, 2.3);
        for (const x of [5.6, 12]) {
          C("#FFE27A", x, -21, 2.9);
          C("#120A24", x + 0.9, -20.8, 1.4);
        }
        P(D, [1.5, -26.5, 8.6, -23.6, 8, -22, 1.5, -24.4]);
        P(D, [16, -26.5, 10.4, -23.6, 10.8, -22, 16, -24.2]);
        stroke(c, "#120A24", 1.3, () => { c.moveTo(6.5, -11.6); c.quadraticCurveTo(12, -8, 18, -11.8); });
        P("#FFFFFF", [8, -11, 10.4, -10.2, 9, -7]);
        c.fillStyle = "#F0303A";
        c.beginPath();
        c.moveTo(12, -10);
        c.quadraticCurveTo(12, -2 + wv(14) * 0.7, 15, -2 + wv(14) * 0.7);
        c.quadraticCurveTo(17.6, -4, 16.4, -10.6);
        c.fill();
        // šála
        if (!h.ms) P("#C81C28", [-9, -6, l(-12, -23), l(5, -2) + wv() * 2, l(-9, -21), l(9, 3) + wv() * 2, -6, -1]);
        R("#F0303A", -12, -8, 25, 5.6, 2.8);
        for (const x of [-7, 1]) R("#FFFFFF", x, -8, 3, 5.6, 0);
        C("#C28400", 8.6, -2.6, 3.4);
        C("#FFD21F", 8, -3.2, 3.2);
      },
      // --- ZIMA
      medved: (c, h) => {
        const { l, R, C, P, Lb } = h,
          M = "#EEF4FF",
          M2 = "#C6D6F5",
          B = "#2B5BE0";
        C(M2, -14, 9, 4);
        h.backArm(M, M2, 7, null);
        h.legs(M, "#A9BEF0", 8.5);
        h.body(M, -15, -8, 30, 23, 10);
        el(c, "#FFFFFF", 5, 6, 8, 7.5);
        h.arm(M, M2, 7.5, 3.9, null);
        for (const [x, y] of [[-7, -29.5], [9, -31]]) C(M2, x, y, 4.8), C("#7E9BD8", x + 0.6, y + 0.6, 2.4);
        C(M, 2, -18.5, 13.4);
        h.clipC(2, -18.5, 13.4, M2, 10);
        el(c, "#FFFFFF", 13, -13.5, 7.4, 5.4);
        el(c, "#17265C", 18, -16.8, 3, 2.3);
        if (h.u > 0.5) stroke(c, "#17265C", 1.2, () => c.arc(13.6, -13, 3, 0.25, Math.PI - 0.5));
        else C("#17265C", 14, -10.6, 1.8);
        h.eye(5.5, -21, 2.2, M);
        h.eye(11.4, -21.5, 1.9, M);
        if (!h.ms) P(shd(B, 0.8), [-9, -6, l(-12, -23), l(4, -3 + wv() * 2), l(-9, -21), l(8, 1 + wv() * 2), -6, -2]);
        R(B, -12, -8.5, 25, 5.5, 2.7);
        for (const x of [-6, 2, 9]) R("#FFFFFF", x, -8.5, 2.6, 5.5, 0);
      },
      sob2: (c, h) => {
        const { l, R, C, P, Lb } = h,
          M = "#B9804F",
          M2 = shd(M, 0.84),
          T = "#F2DDBB",
          A = "#8A5A34";
        h.backArm(M, "#5B3B2A", 6, null);
        h.legs(M, "#5B3B2A", 7);
        h.body(M, -14, -8, 28, 22, 9);
        el(c, T, 5, 5, 7.5, 8);
        // postroj s rolničkami
        R("#F0303A", -14, 4.5, 28, 4, 0);
        for (const x of [-8, 0, 8]) C("#FFD21F", x, 6.5, 2.3), C("#B07A00", x, 7.4, 0.7);
        h.arm(M, "#5B3B2A", 6.5, 3.3, null);
        // paroží (zadní tmavší)
        const an = (x, col, k) => {
          Lb(col, 2.6, [x, -29], [x - 4.5 * k, -34.5], [x - 3 * k, -38.5]);
          Lb(col, 2.2, [x - 3 * k, -33], [x + 2.6, -36.8]);
          Lb(col, 2.2, [x - 4.4 * k, -34.5], [x - 9.5 * k, -37]);
        };
        an(8, shd(A, 0.8), 0.7);
        an(-2, A, 1);
        P(M2, [-8, -24, -18, -28 + wv() * 1, -17, -21, -8, -18]);
        C(M, 1, -19.5, 12);
        h.clipC(1, -19.5, 12, M2, 8);
        el(c, T, 11.5, -13.5, 7.6, 6);
        C("#F0303A", 18, -16.5, 3.9);
        C("#FFFFFF", 17, -18, 1.1);
        stroke(c, "#7A4A2A", 1.2, () => c.arc(12, -12.6, 3, 0.25, Math.PI - 0.5));
        h.eye(5.5, -21.5, 2.3, M);
        h.eye(10.4, -21.5, 1.8, M);
      },
      lyzar: (c, h) => {
        const { l, R, C, P, Lb, u, f } = h,
          M = "#FF7A2E",
          N = "#2B5BE0",
          S = "#F5C9A6";
        h.backArm(M, "#2A3550", 6, "#FFFFFF");
        // lyže pod botami: s pohonem špičky nahoru dozadu nakloněné, při pádu vodorovně
        const ski = (x, y, col) => {
          c.save();
          c.translate(x, y);
          c.rotate(l(0.05, -0.16));
          R(col, -15, 0, 30, 3, 1.5);
          Lb(col, 3, [13.5, 1.4], [18, -2.5]);
          c.restore();
        };
        ski(l(-4, -9) + f, l(27.5, 24.5), "#C79A00");
        h.legs(N, "#2A3550", 7);
        ski(l(6, -1) - f, l(27.5, 26), "#FFD21F");
        h.body(M, -14, -8, 28, 22, 8);
        P("#FFD21F", [-14, -1, 14, -5, 14, 0, -14, 4]);
        R("#2A3550", -14, 10.5, 28, 3, 0);
        // hůlka v ruce míří dozadu
        hold(h, (x, y) => {
          Lb("#D5E2FF", 1.8, [x + 3, y - 6], [x - 8, y + 17]);
          Lb("#F0303A", 2.4, [x - 8.6, y + 12.5], [x - 3.6, y + 14.8]);
        });
        h.arm(M, "#2A3550", 6.5, 3.5, "#FFFFFF");
        C(S, 3, -17, 11.5);
        h.clipC(3, -17, 11.5, "#E8AE8A", 10);
        // helma s pruhem
        c.fillStyle = "#F3F6FF";
        c.beginPath();
        c.arc(2, -19.5, 13.6, Math.PI * 0.86, Math.PI * 2.02);
        c.closePath();
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = "#C8D6F7";
        c.fillRect(9, -34, 10, 20);
        R("#F0303A", -1, -34, 5.5, 20, 0);
        c.restore();
        R("#F3F6FF", -11.5, -20, 6, 9, 3);
        // brýle
        R("#2A3550", -9, -24, 14, 4, 0);
        R("#2A3550", 2, -26, 16, 10, 4.5);
        R("#FFB02E", 3.6, -24.5, 13, 7, 3.4);
        P("#FFE9A8", [6, -24.5, 9.5, -24.5, 7, -17.5, 4, -17.5]);
        // nákrčník
        R(N, -8, -9.5, 22, 5.5, 2.7);
        if (u > 0.5) Lb("#8A3B22", 1.3, [10, -12], [14.5, -12.8]);
        else C("#8A3B22", 11.5, -12, 1.7);
      },
      polarnice: (c, h) => {
        const { R, C, P, Lb } = h,
          M = "#E8A21C",
          F = "#FFF3DC",
          S = "#F0BE99";
        h.backArm(M, "#5A67A0", 7, F);
        h.legs("#5A67A0", "#F2E2C4", 7.5);
        h.body(M, -15, -8, 30, 23, 8);
        R(F, -15.5, 11, 31, 5, 2.5);
        R(shd(M, 0.7), 2.5, -7, 2, 18, 0);
        R("#3D8BFF", -9, 0.5, 9, 6.5, 1.5);
        R("#2B5BE0", -9, 0.5, 9, 2.2, [1.5, 1.5, 0, 0]);
        h.arm(M, "#5A67A0", 7.5, 3.9, F);
        // kapuce s kožešinou kolem obličeje
        C(M, 0, -19, 14);
        P(M, [-13, -15, -12, -6, 6, -5, 6, -12]);
        for (let i = 0; i < 11; i++) {
          const a = (i / 11) * Math.PI * 2;
          C(i % 2 ? F : "#EAD3A6", 6 + Math.cos(a) * 9.4, -18.5 + Math.sin(a) * 11.2, 3.7);
        }
        el(c, S, 7, -19, 8, 9.6);
        // hnědá ofina, cop přes rameno, brýle na čele
        P("#8A4B2A", [-1, -23, 4, -29, 14, -27, 14.5, -23.5, 9, -25, 5, -22, 1, -18.5]);
        for (const [x, y, r] of [[-2, -9.5, 3.4], [-4, -4.5, 3.1], [-5.2, 0, 2.6]]) C("#8A4B2A", x, y, r);
        R("#F0303A", -7.6, 1.6, 4.6, 2, 1);
        P("#8A4B2A", [-7.4, 3.4, -3.2, 3.4, -5.8, 8]);
        C("#FF9F8E", 5, -14, 2.2);
        h.eye(6.4, -18.6, 2.2, S);
        h.eye(11.8, -18.8, 2, S);
        Lb("#5B2E18", 1.1, [4, -19.4], [2.4, -20.6]);
        if (h.u > 0.5) stroke(c, "#A5452E", 1.2, () => c.arc(10.6, -14.2, 2.2, 0.2, Math.PI - 0.4));
        else C("#A5452E", 11, -13, 1.5);
        R("#2A3550", -2, -30.5, 17, 6, 3);
        R("#22D3EE", 0.5, -29.4, 13, 3.8, 1.9);
      },
      // --- POHÁDKA
      andel: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          M = "#F4F8FF",
          S = "#FFD3B0",
          G = "#FFD21F";
        // křídlo přes pohon (jemně mává)
        const wg = (dx, dy, col, col2) => {
          c.save();
          c.translate(-7 + dx, -2 + dy);
          c.rotate(l(0.35, 0.05) + wv(9) * 0.1);
          el(c, col2, -10, -9, 12, 5.2, 0.75);
          el(c, col, -11, -4, 11.5, 4.6, 0.3);
          el(c, col, -8.5, 1, 9, 3.8, -0.1);
          c.restore();
        };
        if (!h.ms) wg(3, -3, "#BCD0F5", "#A9BEF0");
        h.backArm(M, S, 5.5, G);
        h.legs("#FFD3B0", "#E09A5A", 5.5);
        P("#D5E2FF", [-10, 4, -16, 19, 15, 19, 10, 4]);
        P(M, [-10, 4, -16, 19, 6, 19, 5, 4]);
        h.body(M, -12, -7, 24, 17, 8);
        R(G, -12.5, 5, 25, 3.2, 1.6);
        R(G, -16, 17, 31, 2.6, 1.3);
        if (!h.ms) wg(0, 0, "#FFFFFF", "#D5E2FF");
        h.arm(M, S, 6, 3, G);
        C(S, 3, -18, 12);
        h.clipC(3, -18, 12, "#F2B48E", 10.5);
        // blond kudrliny
        const H = "#FFC93C",
          H2 = "#E5A413";
        C(H2, -8, -12, 4.4);
        for (const [x, y, r] of [[-9, -18, 5.4], [-7, -25, 5.6], [-1, -29.5, 5.6], [6, -30, 5], [11.5, -27.5, 3.8]]) C(H, x, y, r);
        h.eye(7, -18, 2.2, S);
        h.eye(12, -18, 1.9, S);
        C("#FF9F8E", 5, -13, 1.9);
        if (u > 0.5) stroke(c, "#A5452E", 1.2, () => c.arc(10.5, -13.4, 2.2, 0.2, Math.PI - 0.4));
        else C("#A5452E", 11, -12, 1.6);
        // svatozář
        stroke(c, G, 2.6, () => c.ellipse(1, -38 + wv(7) * 0.7, 9, 2.8, -0.08, 0, 7));
      },
      cert: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          M = "#B07048",
          M2 = shd(M, 0.82),
          K = "#EF4B45";
        // ocas se šipkou
        const w = wv(14) * 3;
        if (!h.ms) {
          stroke(c, M2, 2.8, () => {
            c.moveTo(-8, 10);
            c.quadraticCurveTo(-20, 14 + w, -23, 3 + w);
          });
          P(K, [-23, -4 + w, -27.5, 4 + w, -19, 4.5 + w]);
        }
        h.backArm(M, K, 6, null);
        h.legs(M, "#4A2C48", 7);
        h.body(M, -14, -8, 28, 22, 8);
        P(M, [-14, 9, -12, 18, -8, 12, -5, 19, -1, 12, 3, 19, 6, 12, 10, 18, 14, 9]);
        P(shd(M, 0.7), [-9, -4, -6, 1, -3, -4]);
        P(shd(M, 0.7), [6, 1, 9, 6, 12, 1]);
        // řetěz místo pásku
        for (let i = 0; i < 7; i++) stroke(c, i % 2 ? "#C9D4EE" : "#FFFFFF", 1.7, () => c.ellipse(-12 + i * 4, 6.5 + (i % 2) * 0.8, 2.3, 1.7, 0, 0, 7));
        h.arm(M, K, 6.5, 3.2, null);
        C(K, 2, -18.5, 13);
        h.clipC(2, -18.5, 13, shd(K, 0.84), 9);
        P(K, [-9, -21, -19, -27, -9, -12]);
        P(shd(K, 0.75), [-10, -19.5, -15.5, -23.5, -10, -15]);
        // chlupatá čupřina a obočí
        P("#3B2340", [-11.5, -21, -14, -27, -9, -27.5, -8, -31.5, -2, -29.5, 3, -33, 6, -29.5, 12, -30.5, 12.5, -26.5, 3, -25.5]);
        // rohy: dva zahnuté dopředu
        const rh = (x, y, k, col, col2) => {
          c.save();
          c.translate(x, y);
          c.scale(k, k);
          c.fillStyle = col;
          c.beginPath();
          c.moveTo(-4, 1);
          c.quadraticCurveTo(-6.5, -10, 4, -14.5);
          c.quadraticCurveTo(1, -8, 4, 1);
          c.fill();
          c.restore();
          Lb(col2, 1.1, [x - 4 * k, y - 4.6 * k], [x + 1.8 * k, y - 5.6 * k]);
        };
        rh(9.5, -27.5, 0.62, "#E2CC9A", "#B79B62");
        rh(-3.5, -28, 0.76, "#FFF0CC", "#CDB27A");
        h.eye(6.5, -18.5, 2.5, K);
        h.eye(12.5, -18.5, 2.2, K);
        P("#3B2340", [2.5, -24.5, 9.5, -21.6, 9.2, -20.3, 2.5, -22.4]);
        P("#3B2340", [10.8, -20.3, 16, -23.4, 15.8, -21.6, 11, -19.2]);
        // úsměv se zuby a vyplazený jazyk
        c.fillStyle = "#4A1420";
        c.beginPath();
        c.moveTo(3.5, -13.5);
        c.quadraticCurveTo(10, -11, 15, -14.5);
        c.quadraticCurveTo(13, -7.4, 8.5, -7.4);
        c.quadraticCurveTo(4.6, -8, 3.5, -13.5);
        c.fill();
        P("#FFFFFF", [5, -13, 7.5, -12.4, 6.4, -10.2]);
        P("#FFFFFF", [11, -12.7, 13.6, -13.6, 12.7, -11]);
        R("#FF8FA0", 8, -10, 4.2, l(6, 4.6), 2.1);
      },
      mikulas: (c, h) => {
        const { l, R, C, P, Lb } = h,
          W = "#F4F8FF",
          V = "#8B3FD9",
          G = "#FFD21F",
          S = "#FFCDA6";
        h.backArm(V, "#FFFFFF", 6, G);
        h.legs("#D5E2FF", "#5A3826", 7);
        P("#D5E2FF", [-11, 2, -15, 19, 14, 19, 11, 2]);
        P(W, [-11, 2, -15, 19, 6, 19, 5, 2]);
        h.body(W, -13, -8, 26, 20, 8);
        // štóla a plášť
        R(G, 3, -6, 4.5, 25, 0);
        R("#F0303A", 4.3, 7, 2, 7, 0);
        R("#F0303A", 2.9, 9.2, 4.8, 2, 0);
        P(V, [-13, -9, 1, -8, -4, 5, -9, 20, -20, 17]);
        P(shd(V, 0.8), [-13, -9, -9, -9, -14, 18.5, -20, 17]);
        P(G, [1, -8, 3, -7, -7, 20.5, -9, 20]);
        // berla
        hold(h, (x, y) => {
          Lb("#E0A800", 2.6, [x + 1, y + 17], [x + 1, y - 22]);
          stroke(c, G, 2.8, () => c.arc(x + 4.5, y - 23, 4.3, Math.PI, Math.PI * 2.55));
        });
        h.arm(V, "#FFFFFF", 6.5, 3.4, G);
        C(S, 3, -16, 11.5);
        // mitra
        c.fillStyle = W;
        c.beginPath();
        c.moveTo(-9, -21);
        c.quadraticCurveTo(-11, -34, 2, -44);
        c.quadraticCurveTo(16, -34, 14, -21);
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = "#D5E2FF";
        c.fillRect(8, -44, 10, 26);
        c.restore();
        R(G, -10, -24.5, 25, 5, 1.5);
        R("#F0303A", 2, -38, 3, 12, 0);
        R("#F0303A", -1.5, -34.5, 10, 3, 0);
        h.eye(7, -16.5, 2, S);
        h.eye(12.6, -16.5, 1.8, S);
        // vousy
        c.fillStyle = "#FFFFFF";
        c.beginPath();
        c.moveTo(-9, -18);
        c.quadraticCurveTo(-10, -4, 3, 1);
        c.quadraticCurveTo(14, -1, 15, -12);
        c.quadraticCurveTo(8, -9, 3, -13);
        c.quadraticCurveTo(-3, -13, -5, -19);
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = "#D5E2FF";
        c.fillRect(8, -20, 10, 24);
        c.restore();
        el(c, "#FFFFFF", 11, -11.5, 5, 2.4, -0.1);
        C("#FF8E7C", 13.4, -13.8, 2.5);
      },
      pernik2: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          M = "#C98243",
          M2 = shd(M, 0.84),
          W = "#FFFFFF",
          zig = (x0, x1, y, n, a) => stroke(c, W, 1.7, () => { for (let i = 0; i <= n; i++) c.lineTo(x0 + ((x1 - x0) * i) / n, y + (i % 2 ? a : -a)); });
        h.backArm(M, M2, 7, W);
        h.legs(M, null, 8.5);
        const A = [l(-4, -10) + h.f, l(25, 22)],
          B = [l(5, -2) - h.f, l(25, 23.5)];
        for (const q of [A, B]) stroke(c, W, 1.7, () => { c.moveTo(q[0] - 3.4, q[1] - 2.5); c.quadraticCurveTo(q[0], q[1] - 0.5, q[0] + 3.4, q[1] - 2.5); });
        h.body(M, -14, -8, 28, 22, 9);
        zig(-11, 11.5, 10, 8, 1.2);
        C("#F0303A", 5, -1.5, 2.2);
        C("#1FBF74", 5, 5, 2.2);
        h.arm(M, M, 7.5, 3.8, W);
        C(M, 2, -18.5, 14);
        h.clipC(2, -18.5, 14, M2, 10.5);
        // poleva: vlnka na čele
        stroke(c, W, 2, () => { for (let i = 0; i <= 10; i++) c.lineTo(-8 + i * 2.1, -27 + (i % 2 ? 1.2 : -1.2) + Math.abs(i - 5) * 0.55); });
        C("#FF9F8E", 3.5, -14, 2.2);
        C("#FF9F8E", 15, -14.6, 1.4);
        if (u > 0.5) {
          C("#4A2A14", 6.5, -19, 2.2);
          C("#4A2A14", 12.6, -19, 2);
          C(W, 7.2, -19.8, 0.8);
          C(W, 13.2, -19.8, 0.7);
          stroke(c, W, 1.8, () => c.arc(9.8, -14.6, 3.6, 0.25, Math.PI - 0.35));
        } else {
          h.eyeOff(6.5, -19, 2.2);
          h.eyeOff(12.6, -19, 2);
          C(W, 10, -12.4, 1.9);
        }
        // mašle
        P("#F0303A", [2, -7, -4, -10, -4, -3.4]);
        P("#C81C28", [2, -7, 8, -10, 8, -3.4]);
        C("#FF6A5E", 2, -6.8, 2);
      },
      // --- DOBRODRUZI
      rytir: (c, h) => {
        const { l, R, C, P, Lb } = h,
          M = "#D3DCF2",
          D = "#8E9CC9",
          N = "#2B5BE0",
          G = "#FFD21F";
        h.backArm(M, D, 6, D);
        h.legs(D, "#5A67A0", 6.5, "#AEBBE0");
        // meč u pasu
        Lb("#EEF3FF", 3, [-9, 7], [-19, 19]);
        Lb(G, 2.4, [-11.5, 4], [-5.5, 9]);
        h.body(M, -14, -8, 28, 20, 7);
        // varkoč s korunkou
        P(N, [-9, -8, 13, -8, 13, 17, 8, 13, 2, 18, -4, 13, -9, 17]);
        P(shd(N, 0.82), [8, -8, 13, -8, 13, 17, 8, 13]);
        P(G, [-2, 4, -2, -1.5, 0.5, 1, 3, -2.5, 5.5, 1, 8, -1.5, 8, 4]);
        R("#7A4A2A", -14, 7.5, 28, 3, 0);
        h.arm(M, D, 6.5, 3.6, D);
        // chochol
        const w = wv(18);
        c.fillStyle = "#F0303A";
        c.beginPath();
        c.moveTo(4, -31);
        c.quadraticCurveTo(2, -39.5, l(-6, -9), -38.5 + w * 0.5);
        c.quadraticCurveTo(l(-14, -18), -36 + w, l(-15, -21), l(-28, -31) + w * 1.6);
        c.quadraticCurveTo(-10, -33, -4, -29);
        c.fill();
        // helma
        R(M, -11, -32, 26, 25, [13, 13, 6, 6]);
        c.save();
        c.beginPath();
        c.roundRect(-11, -32, 26, 25, [13, 13, 6, 6]);
        c.clip();
        c.fillStyle = shd(M, 0.86);
        c.fillRect(-11, -32, 8, 26);
        c.restore();
        P("#EEF3FF", [-1, -25, 18.5, -20.5, 17, -10, 4, -7, -1, -10]);
        P(D, [10, -22.4, 18.5, -20.5, 17, -10, 10, -8.4]);
        P("#050D2E", [2, -20.6, 17.6, -17.6, 17.3, -14.4, 2, -16.8]);
        C(l(0, 1) ? "#FFD21F" : "#FFFFFF", 7.5, -17.6, 1.4);
        C(l(0, 1) ? "#FFD21F" : "#FFFFFF", 13, -16.7, 1.3);
        for (const x of [6, 9, 12]) R("#5A67A0", x, -12.4, 1.5, 2.6, 0.7);
        R(G, 1, -34, 5, 3.5, 1.5);
        C(D, -1, -17, 2);
      },
      pirat: (c, h) => {
        const { l, R, C, P, Lb, u, f } = h,
          M = "#3F62C9",
          S = "#F0BE99",
          G = "#FFD21F";
        h.backArm(M, S, 6, G);
        // vzadu dřevěná noha, vpředu bota
        Lb("#5A6BA8", 7.5, [-4, 12], [l(-5, -6), l(18, 17)]);
        Lb("#C98A4B", 3.8, [l(-5, -6), l(18, 17)], [l(-4, -11) + f, l(27, 25)]);
        Lb("#6F82C2", 7.5, [4, 12], [l(5, 1), l(19, 19)], [l(5, -2) - f, l(25, 23)]);
        R("#7A4A2A", l(5, -2) - f - 5, l(25, 23) - 6, 9, 5, 2);
        R("#5A3826", l(5, -2) - f - 4, l(25, 23) - 2, 11, 5.5, 2.7);
        h.body("#FFFFFF", -14, -8, 28, 22, 8);
        c.save();
        c.beginPath();
        c.roundRect(-14, -8, 28, 22, 8);
        c.clip();
        for (let i = 0; i < 4; i++) c.fillStyle = "#F0303A", c.fillRect(-14, -6 + i * 5.2, 28, 2.6);
        c.restore();
        P(M, [-14, -6, -8, -8, 1, -8, -3, 6, -5, 17, -16, 15]);
        P(shd(M, 0.82), [11, -7, 14, -3, 14, 14, 10, 13]);
        R("#2A1810", -14, 6, 28, 4, 0);
        R(G, 1, 5, 6, 6, 1.5);
        R("#2A1810", 2.6, 6.6, 2.8, 2.8, 0.5);
        // hák místo ruky
        h.arm(M, null, 6.5, 0, G);
        const H = k17ArmG(h.u, h.bob, 1, false)[2];
        K17.q.push(() => stroke(c, "#E4EAF7", 2.6, () => {
          c.moveTo(H[0] + 1.5, H[1]);
          c.lineTo(H[0] + 5, H[1] - 1);
          c.arc(H[0] + 6, H[1] - 4.6, 3.6, Math.PI * 0.55, -Math.PI * 0.75, true);
        }));
        C(S, 3, -17.5, 12);
        h.clipC(3, -17.5, 12, "#DDA47C", 10);
        // plnovous
        c.fillStyle = "#7A3B1E";
        c.beginPath();
        c.moveTo(-9, -18);
        c.quadraticCurveTo(-9, -3, 6, -1.5);
        c.quadraticCurveTo(16, -4, 15, -13.5);
        c.quadraticCurveTo(10, -11, 5, -13.5);
        c.quadraticCurveTo(-3, -13, -5, -19);
        c.fill();
        if (u > 0.5) stroke(c, "#FFE7CF", 1.4, () => c.arc(10, -10.6, 2.4, 0.1, Math.PI - 0.3));
        else C("#3B1A10", 10.5, -9, 2);
        C("#E8906C", 14.4, -15.6, 2.2);
        // páska a oko
        Lb("#1B2347", 1.4, [-7, -23], [15, -21]);
        R("#1B2347", 9.4, -22, 6.4, 5.6, 2.4);
        h.eye(5.4, -18.6, 2.3, S);
        C(G, -7.5, -12.5, 1.9);
        // třírohý klobouk s lebkou
        c.fillStyle = "#4659AC";
        c.beginPath();
        c.moveTo(-18, -27);
        c.quadraticCurveTo(-9, -29, -8, -37);
        c.quadraticCurveTo(3, -42, 12, -36);
        c.quadraticCurveTo(13, -28, 20, -25);
        c.quadraticCurveTo(4, -19, -18, -27);
        c.fill();
        stroke(c, G, 1.8, () => {
          c.moveTo(-17, -27);
          c.quadraticCurveTo(4, -19.6, 19, -25);
        });
        C("#FFFFFF", 4, -31.5, 3.5);
        R("#FFFFFF", 2.2, -29.5, 3.6, 3, 1);
        C("#4659AC", 2.8, -31.6, 0.9);
        C("#4659AC", 5.4, -31.6, 0.9);
      },
      kuchar: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          M = "#F6F9FF",
          S = "#F5C9A6";
        h.backArm(M, S, 6.5, "#F0303A");
        h.legs("#7A8BC4", "#3E4A7A", 7);
        h.body(M, -15, -8, 30, 23, 10);
        for (const y of [-3, 2.5, 8]) C("#F0303A", 3, y, 1.4), C("#F0303A", 9.5, y, 1.4);
        // pánev s palačinkou
        hold(h, (x, y) => {
          Lb("#3E4A7A", 2.8, [x, y], [x + 8, y - 4]);
          el(c, "#5A67A0", x + 14, y - 6.4, 7.6, 3.4, -0.35);
          el(c, "#2A3550", x + 14, y - 7.2, 6.4, 2.5, -0.35);
          el(c, "#FFC65C", x + 14, y - l(17, 11.5) + wv(11) * 1.2, 5.6, 2.2, l(0.3, -0.15));
        });
        h.arm(M, S, 7, 3.3, "#F0303A");
        C(S, 3, -16.5, 12);
        h.clipC(3, -16.5, 12, "#E8AE8A", 10.5);
        P("#F0303A", [-8, -8, 13, -8, 9, -3.6, 4, -2.5, -4, -3.6]);
        P("#C81C28", [3, -5, 1, 1.5, 6.5, 0.6]);
        C("#FF9F8E", 4, -12.6, 2.2);
        h.eye(7, -17.5, 2.1, S);
        h.eye(12, -17.5, 1.8, S);
        // knír
        const K = "#7A3B1E";
        for (const s of [-1, 1]) {
          c.fillStyle = s < 0 ? K : shd(K, 0.85);
          c.beginPath();
          c.moveTo(11, -13.6);
          c.quadraticCurveTo(11 + s * 5, -14.6, 11 + s * 8, -11 - (u > 0.5 ? 2.4 : 0));
          c.quadraticCurveTo(11 + s * 4.5, -8.6, 11, -10.8);
          c.fill();
        }
        C("#F08E72", 12, -14.6, 2.4);
        // kuchařská čepice
        for (const [x, y, r, cl] of [[12, -34, 6, "#D5E2FF"], [-6, -34.5, 6.5, "#FFFFFF"], [3, -37.5, 7.5, "#FFFFFF"]]) C(cl, x, y, r);
        R("#FFFFFF", -8, -35, 19, 11, 0);
        R("#D5E2FF", 9, -35, 5.5, 11, 0);
        R("#E8EFFF", -9.5, -28, 25, 6, 2);
        R("#C8D6F7", 9, -28, 6.5, 6, [0, 2, 2, 0]);
      },
      // --- JARO (příprava na další sezónu)
      zajic: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          M = "#E8C9A4",
          M2 = shd(M, 0.85),
          V = "#1FB5A8";
        C("#FFFFFF", -14, 8, 4.6);
        h.backArm(M, M2, 5.5, null);
        h.legs(M, "#FFFFFF", 7);
        h.body(M, -13, -7, 26, 21, 9);
        P(V, [-13, -6, -4, -7.5, 3, 4, -2, 12, -13, 12]);
        P(shd(V, 0.82), [10, -7, 13, -4, 13, 11, 7, 11, 4, 4]);
        // malované vajíčko
        hold(h, (x, y) => {
          c.save();
          c.translate(x + 4, y - 3);
          c.rotate(0.25);
          elS(c, "#FF6FA5", "#D94C86", 0, 0, 5.6, 7.2, 2.4);
          c.beginPath();
          c.ellipse(0, 0, 5.6, 7.2, 0, 0, 7);
          c.clip();
          R("#FFD21F", -6, -1.6, 12, 3, 0);
          for (const xx of [-3.5, 0, 3.5]) C("#FFFFFF", xx, -4.2, 0.9), C("#FFFFFF", xx, 4, 0.9);
          c.restore();
        });
        h.arm(M, M, 5.8, 3.1, null);
        // uši: za letu dozadu, při pádu nahoru
        const ear = (x, col, inn, k) => {
          c.save();
          c.translate(x, -27);
          c.rotate(l(0.12, -0.75 - k) + wv(16) * 0.04);
          el(c, col, 0, -9.5, 4.2, 11.5);
          el(c, inn, 0.8, -9.5, 2, 8.4);
          c.restore();
        };
        ear(6, M2, "#E59A92", -0.18);
        C(M, 2, -18, 12.4);
        h.clipC(2, -18, 12.4, M2, 10);
        ear(-2, M, "#FFB3AC", 0);
        el(c, "#FFF6EA", 12, -13.2, 5.6, 4.6);
        P("#FF7C8A", [12, -17.6, 17.6, -17, 14.8, -14]);
        R("#FFFFFF", 12.2, -10.4, 3.6, 3.6, 0.8);
        R("#D9C2A8", 13.8, -10.4, 0.5, 3.6, 0);
        h.eye(5.8, -19.5, 2.3, M);
        h.eye(11.2, -20, 1.9, M);
        C("#FF9F8E", 4.5, -13.2, 2);
      },
      vcela: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          M = "#FFC928",
          M2 = "#E59E00",
          D = "#4A3A6B";
        P("#EEF3FF", [-13, 11, -20, 16, -11, 16]);
        h.backArm(D, D, 4, null);
        h.legs(D, null, 4.6);
        // zadeček s pruhy
        elS(c, M, M2, -1, 4, 15.5, 12.5, 7);
        c.save();
        c.beginPath();
        c.ellipse(-1, 4, 15.5, 12.5, 0, 0, 7);
        c.clip();
        R(D, -10.5, -10, 5, 30, 0);
        R(D, -1, -10, 5, 30, 0);
        R(D, 8.4, -10, 4.4, 30, 0);
        c.restore();
        // křídla kmitají nad zády
        if (!h.ms)
          for (const [k, col] of [[1, "#A9D8F5"], [0, "#E3F6FF"]]) {
            c.save();
            c.translate(-6 + k * 4, -7);
            c.rotate(-0.75 - k * 0.32 + wv(60) * 0.16);
            el(c, col, 0, -10.5, 5.6, 11.5);
            c.restore();
          }
        h.arm(D, D, 4, 2.8, null);
        // tykadla
        for (const [x, d] of [[7, 5], [0, -3]]) {
          Lb(D, 1.9, [x, -29], [x + l(d, d - 4), -36], [x + l(d + 2, d - 6), -39 + wv() * 0.7]);
          C(M, x + l(d + 2, d - 6), -39.5 + wv() * 0.7, 2.5);
        }
        C(M, 2.5, -18, 13);
        h.clipC(2.5, -18, 13, M2, 11);
        c.fillStyle = D;
        c.beginPath();
        c.arc(2.5, -18, 13, Math.PI * 0.75, Math.PI * 1.42);
        c.quadraticCurveTo(-3, -20, -6.8, -8.8);
        c.fill();
        h.eye(7, -18.5, 3.1, M);
        h.eye(12.5, -18.5, 2.4, M);
        C("#FF8E5C", 5, -12, 2.1);
        if (u > 0.5) stroke(c, "#7A3B1E", 1.3, () => c.arc(11, -13.2, 2.6, 0.2, Math.PI - 0.4));
        else C("#7A3B1E", 11.4, -11.6, 1.9);
      },
      kure: (c, h) => {
        const { l, R, C, P, Lb, u, f } = h,
          M = "#FFD838",
          M2 = "#EDB200",
          OR = "#FF8A1F",
          W = "#F6F9FF";
        R(shd(OR, 0.85), l(-6, -12) + f, l(22, 21), 10, 4.6, 2.3);
        R(OR, l(3, -4) - f, l(22, 23), 10, 4.6, 2.3);
        elS(c, M, M2, 0, -8, 15, 20, 9);
        // křidélko mává
        // skořápka dole s cikcakem
        const sh = () => {
          c.beginPath();
          c.moveTo(-17, 1);
          const Z = [-13, 5.5, -9, 0, -4.5, 5.5, 0, 0, 4.5, 5.5, 9, 0, 13, 5.5, 17, 1];
          for (let i = 0; i < Z.length; i += 2) c.lineTo(Z[i], Z[i + 1]);
          c.bezierCurveTo(18, 14, 9, 22, 0, 22);
          c.bezierCurveTo(-9, 22, -18, 14, -17, 1);
          c.closePath();
        };
        sh();
        c.fillStyle = W;
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = "#CBD8F7";
        c.fillRect(8, 0, 12, 24);
        c.restore();
        for (const [x, y, r] of [[-9, 11, 2], [-2, 16, 1.6], [3, 9.5, 2.1]]) C("#8FC7F5", x, y, r);
        K17.q.push(() => {
          c.save();
          c.translate(-3, -3);
          c.rotate(l(-0.9, 0.25) + wv(l(40, 14)) * 0.18);
          el(c, "#C98F00", 6, 1.2, 8, 4.4);
          el(c, "#F4BE12", 6, 0, 8, 4.2);
          c.restore();
        });
        h.eye(6, -16.5, 3, M);
        h.eye(12.2, -16.5, 2.6, M);
        C("#FF9A6B", 3, -11, 2.2);
        P(OR, [12, -13.6, 21, -11.6, 12, l(-7.4, -9.4)]);
        P(shd(OR, 0.82), [12, -11, 19, -11, 12, l(-6, -9)]);
        // čepička ze skořápky
        c.save();
        c.translate(0, l(-2.5, 0) + wv(12) * 0.4);
        c.fillStyle = W;
        c.beginPath();
        c.moveTo(-12, -23);
        c.bezierCurveTo(-11, -34, -5, -38, 0, -38);
        c.bezierCurveTo(6, -38, 12, -33, 13, -23);
        for (const [x, y] of [[9, -26.5], [5, -22], [1, -26.5], [-3, -22], [-7.5, -26.5]]) c.lineTo(x, y);
        c.closePath();
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = "#CBD8F7";
        c.fillRect(6, -39, 10, 20);
        c.restore();
        C("#8FC7F5", -3, -31, 1.9);
        c.restore();
      },
      // --- K92: šest starších kusů v novém vzhledu (id, ceny a podmínky beze změny; údaje v SHOP, barvy dlaždic v K17AB)
      skel: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          W = "#F4F7FF",
          W2 = "#C3D2F5",
          D = "#3A4670",
          N = "#17204A",
          K = "#6FCBF5",
          j = l(2.4, 0);
        h.backArm(W, W, 4.2, null);
        h.legs(W, W, 4.4);
        // tmavý trup s namalovanými žebry, páteří a pánví
        h.body(D, -14, -8, 28, 22, 9);
        R(W, 1.6, -5, 2.8, 13, 1.4);
        for (const [y, w] of [[-3.6, 8.5], [0.6, 9.5], [4.8, 8.5]])
          stroke(c, W, 2.3, () => {
            c.moveTo(3 - w, y + 1.4);
            c.quadraticCurveTo(3, y - 2.4, 3 + w, y + 1.4);
          });
        el(c, W, -1.6, 10.4, 4.8, 2.9);
        el(c, W, 7.6, 10.4, 4.8, 2.9);
        C(D, -1.6, 10.6, 1.3);
        C(D, 7.6, 10.6, 1.3);
        h.arm(W, W, 4.8, 3, null);
        // ledová šála: cíp vlaje dozadu, při pádu visí
        if (!h.ms) P(shd(K, 0.8), [-9, -6, l(-12, -23), l(4, -3 + wv() * 2), l(-9, -21), l(8, 1 + wv() * 2), -6, -2]);
        R(K, -12, -8.5, 25, 5.5, 2.7);
        for (const x of [-7, 0, 7]) R("#FFFFFF", x, -8.5, 2.2, 5.5, 0);
        // lebka: čelist při pádu spadne
        if (u <= 0.5) R(N, 4, -11.6, 11.5, 4, 1.5);
        R(W, 3, -11.2 + j, 13, 6.2, [1.5, 1.5, 4, 4]);
        R(W2, 12, -11.2 + j, 4, 6.2, [0, 1.5, 4, 0]);
        for (const x of [6, 8.7, 11.4, 13.8]) R(N, x, -10.4 + j, 0.9, 3.6, 0);
        C(W, 2, -19.5, 13);
        h.clipC(2, -19.5, 13, W2, 10.5);
        el(c, N, 6.2, -20, 3.8, 4.4);
        el(c, N, 13.2, -20.3, 2.9, 3.9);
        C(K, 6.9, -19.7, u > 0.5 ? 1.5 : 2.1);
        C(K, 13.6, -20, u > 0.5 ? 1.2 : 1.7);
        P(N, [10.4, -16, 11.9, -13.2, 8.9, -13.2]);
        stroke(c, W2, 1.1, () => {
          c.moveTo(-4.5, -30);
          c.lineTo(-2.5, -27);
          c.lineTo(-5, -25);
          c.lineTo(-3.5, -23);
        });
      },
      alien: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          G = "#8BD13B",
          G2 = shd(G, 0.8),
          S = "#D3DCF2",
          D = "#4A5670",
          K = "#22C3E6";
        h.backArm(S, G, 6, K);
        h.legs(S, D, 7);
        h.body(S, -14, -8, 28, 22, 9);
        R(D, -14, 9, 28, 3.2, 0);
        C(D, 5.5, 1.6, 4.8);
        C(K, 5.5, 1.6, 3.3);
        C("#BDF3FF", 4.5, 0.6, 1.2);
        P(K, [-14, -2, -6, -8, -3, -8, -14, 1.5]);
        h.arm(S, G, 6.5, 3.5, K);
        // tykadla s kuličkou (kývají se)
        const an = (x, k, col) => {
          const w = wv(11) * 1.1 * k;
          stroke(c, col, 1.9, () => {
            c.moveTo(x, -29);
            c.quadraticCurveTo(x - 1.5 * k, -34.5, x + 3.2 * k + w, -35.6);
          });
          C("#D4FF5A", x + 3.4 * k + w, -36.2, 2.5);
        };
        an(8, 1, G2);
        an(-3, -1, G);
        // velká hlava
        elS(c, G, G2, 2, -19, 15, 12.5, 11.5);
        C(G2, -6, -24.5, 1.7);
        C(G2, -9, -19.5, 1.1);
        C(G2, -3, -27.5, 1);
        R(D, -8, -9.6, 21, 5.2, 2.6);
        R(K, -7, -7.9, 19, 1.5, 0.7);
        const ey = (x, y, rx, ry, a) => {
          el(c, "#101A3A", x, y, rx, ry, a);
          C("#FFFFFF", x + rx * 0.2, y - ry * 0.45, rx * 0.32);
          C("#7FE9FF", x - rx * 0.15, y + ry * 0.4, rx * 0.2);
        };
        if (u > 0.5) {
          ey(6, -19.6, 3.4, 5, 0.5);
          ey(13.4, -20, 2.7, 4.4, 0.4);
          stroke(c, "#3F6B14", 1.2, () => c.arc(11, -12.6, 2.4, 0.25, Math.PI - 0.4));
        } else {
          ey(6, -19.6, 4.2, 4.9, 0);
          ey(13.6, -20, 3.3, 4.3, 0);
          C("#3F6B14", 11.4, -11.6, 1.5);
        }
      },
      pern: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          M = "#B5652B",
          M2 = shd(M, 0.84),
          K = "#6E3D20",
          K2 = "#55301A",
          W = "#FFFFFF";
        h.backArm(M, K, 7, W);
        h.legs(M, null, 8.5);
        // nohy namočené v čokoládě
        const A = [l(-4, -10) + h.f, l(25, 22)],
          B = [l(5, -2) - h.f, l(25, 23.5)];
        C(K2, A[0], A[1] + 0.6, 4.5);
        C(K, B[0], B[1] + 0.6, 4.5);
        h.body(M, -14, -8, 28, 22, 9);
        // cukrové knoflíky
        for (const [y, col] of [[-3, "#F0303A"], [4, "#FFD21F"], [10.6, "#1FBF74"]]) C(W, 9.6, y, 2.6), C(col, 9.6, y, 1.8);
        h.arm(M, K, 7.5, 3.9, W);
        C(M, 2, -18.5, 14);
        h.clipC(2, -18.5, 14, M2, 10.5);
        // čokoládová poleva: čepička se stékajícími kapkami a barevným sypáním
        c.fillStyle = K;
        c.beginPath();
        c.arc(2, -18.5, 14.2, Math.PI + 0.22, -0.22);
        c.closePath();
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = K2;
        c.fillRect(11, -34, 8, 14);
        c.restore();
        for (const [x, n, col] of [[-10.4, 5.4, K], [-5, 3.2, K], [0.2, 6, K], [12.6, 3.6, K2]]) R(col, x, -23, 3.8, n + 1.4, 1.9);
        for (const [x, y, a, col] of [[-5, -28, 0.6, "#FF6FA5"], [0, -30.5, -0.5, "#FFD21F"], [5.5, -29, 0.9, "#6FE0FF"], [9.5, -26, -0.3, "#FFFFFF"], [-1.5, -26, 0.1, "#8BE36B"]])
          Lb(col, 1.3, [x, y], [x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2]);
        C("#FF9F8E", 4.5, -12.4, 2.1);
        h.eye(7, -16.6, 2.3, M);
        h.eye(12.8, -16.8, 2, M);
        if (u > 0.5) stroke(c, W, 1.7, () => c.arc(10.4, -12.2, 3.2, 0.25, Math.PI - 0.35));
        else C(W, 10.8, -10.6, 1.8);
      },
      deer: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          M = "#8A5A3A",
          M2 = shd(M, 0.84),
          T = "#F6E6C8",
          A = "#EAD3A6",
          N = "#2E1D16",
          S = "#F0303A";
        C(T, -14, 9.5, 3.6);
        h.backArm(M, N, 6, null);
        h.legs(M, N, 7);
        h.body(M, -14, -8, 28, 22, 9);
        el(c, T, 5, 5.5, 7.5, 8);
        // světlé skvrnky na zádech
        for (const [x, y, r] of [[-9.5, -1, 1.5], [-6, 3.5, 1.2], [-10, 6, 1.3]]) C("#C9A27A", x, y, r);
        h.arm(M, N, 6.5, 3.3, null);
        // krátké světlé parůžky
        const an = (x, col, k) => {
          Lb(col, 2.5, [x, -29], [x - 2.2 * k, -33.5], [x - 0.6 * k, -36.5]);
          Lb(col, 2.1, [x - 1.8 * k, -32.5], [x + 2.8, -34.6]);
        };
        an(8, shd(A, 0.8), 0.7);
        an(-2, A, 1);
        P(M2, [-8, -25, -19, -26 + wv() * 1, -16.5, -18.5, -8, -17.5]);
        P("#E8A08C", [-9.5, -23.5, -16.5, -24 + wv() * 1, -15, -20, -9.5, -19.5]);
        C(M, 1, -19.5, 12);
        h.clipC(1, -19.5, 12, M2, 8);
        P(M2, [-3, -31, 1, -34.5, 2.5, -31, 5.5, -33, 6, -29.5]);
        el(c, T, 11.5, -13.5, 7.4, 5.8);
        el(c, N, 17.3, -16.4, 3, 2.4);
        C("#6A5048", 16.6, -17.2, 0.8);
        if (u > 0.5) stroke(c, "#7A4A2A", 1.2, () => c.arc(12, -12.6, 3, 0.25, Math.PI - 0.5));
        else C("#7A4A2A", 13, -10.8, 1.7);
        C("#FF9F8E", 3.5, -14.5, 2);
        h.eye(5.5, -21.3, 2.4, M);
        h.eye(10.6, -21.5, 1.9, M);
        // pruhovaná šála s rolničkou
        if (!h.ms) P(shd(S, 0.8), [-9, -6, l(-12, -23), l(4, -3 + wv() * 2), l(-9, -21), l(8, 1 + wv() * 2), -6, -2]);
        R(S, -12, -8.5, 25, 5.5, 2.7);
        for (const x of [-6, 2, 9]) R("#FFFFFF", x, -8.5, 2.6, 5.5, 0);
        C("#FFD21F", 6.5, -1.8, 2.3);
        C("#B07A00", 6.5, -1, 0.7);
      },
      shiba: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          M = "#F29A3A",
          M2 = shd(M, 0.85),
          T = "#FFF3E0",
          N = "#2E1D16",
          S = "#F0303A";
        // stočený ocas
        C(M2, -15.5, 5.5, 5.4);
        C(T, -16.2, 5, 2.7);
        h.backArm(M, T, 6, null);
        h.legs(M, T, 7);
        h.body(M, -14, -8, 28, 22, 9);
        el(c, T, 5, 5.5, 7.8, 8.3);
        h.arm(M, T, 6.5, 3.4, null);
        // uši: zadní tmavší, přední s růžovým vnitřkem
        P(M2, [5.5, -28, 10.5, -38, 13.5, -27]);
        C(M, 2, -18.5, 13);
        h.clipC(2, -18.5, 13, M2, 10.5);
        P(M, [-9.5, -24.5, -5.5, -38, 2, -29]);
        P("#FFC9A8", [-6.8, -27.5, -5.2, -34.4, -1, -29.4]);
        // světlá maska a čumák
        el(c, T, 9, -13.4, 8.4, 6);
        el(c, T, 14.6, -14.6, 5.4, 4.4);
        el(c, N, 19, -16.8, 2.5, 2.1);
        if (u > 0.5) {
          stroke(c, N, 1.2, () => c.arc(14.2, -13.4, 3, 0.2, Math.PI - 0.5));
          R("#FF7C8A", 12.6, -10.8, 3.4, 4.2, 1.7);
        } else C(N, 14.6, -11.4, 1.7);
        C("#FF9F8E", 4.6, -13.6, 2);
        h.eye(6, -20.2, 2.3, M);
        h.eye(11.6, -20.6, 1.9, M);
        C(T, 5.6, -24.6, 1.4);
        C(T, 11.6, -24.8, 1.2);
        // červený šátek s puntíky: uzel vzadu, cíp na prsou
        if (!h.ms) P(shd(S, 0.8), [-9, -7, l(-13, -19), l(1, -8 + wv() * 1.6), l(-10, -17), l(4, -3 + wv() * 1.6), -7, -3]);
        R(S, -11, -8.6, 24, 5, 2.5);
        P(S, [1, -5.5, 13, -6, 7.6, 3.6]);
        for (const [x, y] of [[5, -3.4], [9.4, -3.6], [7.4, 0], [-4, -6.1], [-8, -6.1]]) C("#FFFFFF", x, y, 0.8);
      },
      capy: (c, h) => {
        const { l, R, C, P, Lb, u } = h,
          M = "#A9774A",
          M2 = shd(M, 0.84),
          D = "#6B4426",
          N = "#3E2716",
          mw = wv(8) * 0.5;
        h.backArm(M, D, 7, null);
        h.legs(M, D, 8);
        h.body(M, -15, -8, 30, 23, 10);
        el(c, "#C99C6E", 5, 6, 7.6, 7.6);
        h.arm(M, D, 7.5, 3.7, null);
        // hranatá hlava s oušky
        C(M2, 8, -28.5, 2.8);
        R(M, -10.5, -28.5, 30, 21.5, [10, 8, 9, 10]);
        R(M2, 12.5, -28.5, 7, 21.5, [0, 8, 9, 0]);
        C(D, -5, -28, 3.2);
        C("#E8A08C", -4.8, -27.5, 1.5);
        el(c, N, 16.2, -21, 1.3, 2);
        stroke(c, N, 1.2, () => {
          c.moveTo(19, -14.2);
          c.quadraticCurveTo(15, -12.4, 11.5, -13.6);
        });
        C("#E8907A", 3.5, -15, 2.2);
        // klidné přivřené oko; při pádu se otevře
        if (u > 0.5) stroke(c, N, 1.7, () => c.arc(6, -21.6, 2.6, 0.15, Math.PI - 0.15));
        else h.eyeOff(6, -21, 2.1), Lb(N, 1.2, [3.4, -24.6], [8, -25.4]);
        // mandarinka na hlavě
        C("#E06A10", 3.6 + mw, -31.6, 4.9);
        C("#FF8A1F", 3 + mw, -32.2, 4.8);
        C("#FFC27A", 1.3 + mw, -34, 1.4);
        P("#1FBF74", [3 + mw, -36.4, 7.4 + mw, -39, 8.2 + mw, -35.8]);
        Lb("#128A52", 1.2, [3 + mw, -36.6], [2.7 + mw, -37.8]);
      },
    };
    // hlavy zepředu (jednotky jako k17Head: střed [0,0], obrys asi ±22)
    const hd = {
      hvezd: (c, { C, P, R, E, eyes }) => {
        C("#F5C9A6", 0, 2, 13);
        c.fillStyle = "#F1ECFF";
        c.beginPath();
        c.moveTo(-14, 1);
        c.quadraticCurveTo(-15, 19, 0, 20);
        c.quadraticCurveTo(15, 19, 14, 1);
        c.quadraticCurveTo(8, 8, 0, 6);
        c.quadraticCurveTo(-8, 8, -14, 1);
        c.fill();
        E("#CDBDFF", -5, 13, 5, 1.5);
        E("#B8F0FF", 5, 15, 4, 1.2);
        eyes(0, 2.2, 5.2);
        C("#FF9FC9", 0, 4.6, 2.8);
        P("#4A35C4", [-14, -6, -10, -19, 2, -24, 12, -20, 20, -11, 14, -13, 14, -6]);
        P("#B04BE0", [-11, -10, -3, -19, 1, -18, -6, -8]);
        for (const [x, y, s] of [[-6, -13, 2.4], [3, -18, 3], [8, -11, 2], [1, -10, 1.6]]) k17Star(c, "#FFFFFF", x, y, s, s * 0.3, 4, 0);
        R("#F1ECFF", -16, -8, 32, 6.5, 3.2);
        k17Star(c, "#FFE27A", 20, -9, 6, 2.6, 5, 0);
      },
      ledkral: (c, { C, P, R, eyes }) => {
        P("#2F7FE0", [-15, -8, -17, -22, -9, -14, -5, -27, 0, -15, 5, -27, 9, -14, 17, -22, 15, -8]);
        P("#8FE0FF", [-15, -8, -17, -22, -10, -8, -7, -8, -5, -27, -2, -8, 2, -8, 5, -27, 7, -8, 10, -8, 17, -22, 15, -8]);
        P("#C4EAFB", [-14, -8, 14, -8, 16, 3, 11, 14, -11, 14, -16, 3]);
        P("#8FCBEF", [4, -8, 14, -8, 16, 3, 11, 14, 5, 14]);
        P("#EAFBFF", [-14, 5, 14, 5, 11, 15, 8, 11, 5, 21, 0, 13, -5, 21, -8, 11, -11, 15]);
        eyes(0, 2.2, 5.6, "#17479C");
        P("#EAFBFF", [-11, -4.6, -2, -2.4, -2.4, -0.8, -11, -2.4]);
        P("#EAFBFF", [11, -4.6, 2, -2.4, 2.4, -0.8, 11, -2.4]);
        R("#EAFBFF", -16, -10.5, 32, 5, 2);
        C("#FF5E8A", 0, -8, 2.2);
      },
      fenix: (c, { C, P, E, half, eyes }) => {
        P("#E23A1C", [-13, -6, -17, -20, -8, -15, -6, -27, 0, -16, 6, -28, 8, -15, 17, -21, 13, -6]);
        P("#FFD21F", [-7, -8, -8, -17, -3, -12, 0, -22, 3, -12, 8, -18, 7, -8]);
        C("#FF7A1F", 0, 1, 14.5);
        half(0, 1, 14.5, "#F2601A");
        P("#FFD21F", [-13, 5, -4, 1, 0, 3, 4, 1, 13, 5, 9, 7, 10, 12, 4.5, 10, 0, 14, -4.5, 10, -10, 12, -9, 7]);
        P("#5A1020", [-11.5, -1.5, -5, -4.5, -1.4, 0.5, -3, 4, -8.5, 3.4]);
        P("#5A1020", [11.5, -1.5, 5, -4.5, 1.4, 0.5, 3, 4, 8.5, 3.4]);
        for (const x of [-5.6, 5.6]) {
          C("#FFE27A", x, 0.2, 3);
          C("#160A12", x, 0.4, 1.5);
        }
        P("#E23A1C", [-10, -5, -2.4, -2.4, -3, -0.8, -10, -3]);
        P("#E23A1C", [10, -5, 2.4, -2.4, 3, -0.8, 10, -3]);
        P("#FFD21F", [-5, 4, 5, 4, 0, 13]);
        P("#C77A00", [-2.6, 8.3, 2.6, 8.3, 0, 13]);
      },
      kramp: (c, { C, P, E, R, half }) => {
        for (const s of [-1, 1]) {
          c.fillStyle = s < 0 ? "#F0DDB0" : "#D9C493";
          c.beginPath();
          c.moveTo(s * 4, -10);
          c.quadraticCurveTo(s * 7, -24, s * 18, -25);
          c.quadraticCurveTo(s * 14, -17, s * 11, -8);
          c.fill();
          P("#3E2870", [s * 11, -4, s * 22, -8, s * 13, 4]);
        }
        C("#5B3F94", 0, 1, 14.5);
        half(0, 1, 14.5, "#4C3482");
        P("#3E2870", [-6, -9, -4, -16, 0, -11, 4, -16, 6, -9]);
        E("#8C6CCB", 0, 7.5, 9, 6);
        for (const s of [-1, 1]) {
          C("#FFE27A", s * 5.4, -1.4, 3.2);
          C("#120A24", s * 5.4, -1, 1.5);
          P("#3E2870", [s * 10, -7, s * 2.2, -3.8, s * 2.6, -2, s * 10, -4.8]);
        }
        E("#120A24", 0, 4.2, 3, 2);
        c.fillStyle = "#F0303A";
        c.beginPath();
        c.ellipse(0, 13.5, 3, 4.6, 0, 0, Math.PI);
        c.fill();
        stroke(c, "#120A24", 1.3, () => { c.moveTo(-6, 9.4); c.quadraticCurveTo(0, 12, 6, 9.4); });
        P("#FFFFFF", [-5, 10, -2.6, 10.8, -4, 13.6]);
        P("#FFFFFF", [5, 10, 2.6, 10.8, 4, 13.6]);
        R("#F0303A", -12, 15, 24, 5.5, 2.7);
        C("#FFD21F", 0, 18, 3);
      },
      medved: (c, { C, E, half, eyes, R }) => {
        const M = "#EEF4FF",
          M2 = "#C6D6F5";
        for (const s of [-1, 1]) C(M2, s * 12, -13, 5.6), C("#7E9BD8", s * 12, -12.4, 2.8);
        C(M, 0, 0, 16);
        half(0, 0, 16, M2);
        E("#FFFFFF", 0, 6.5, 8.5, 6.5);
        E("#17265C", 0, 3, 3.6, 2.6);
        eyes(-3, 2.1, 6.2);
        stroke(c, "#17265C", 1.4, () => c.arc(0, 6.5, 3.4, 0.3, Math.PI - 0.3));
        R("#2B5BE0", -13, 14, 26, 6, 3);
        for (const x of [-7, -1.3, 4.4]) R("#FFFFFF", x, 14, 2.6, 6, 0);
      },
      sob2: (c, { C, E, P, half, eyes }) => {
        const M = "#B9804F";
        for (const s of [-1, 1]) {
          const A = s < 0 ? "#6E4426" : "#5B3820";
          k17Limb(c, A, 2.8, s * 6, -11, s * 11, -18, s * 9, -24);
          k17Limb(c, A, 2.4, s * 10.5, -17.5, s * 18, -20);
          P(shd(M, 0.82), [s * 10, -6, s * 21, -9, s * 18, 0, s * 10, 1]);
        }
        E(M, 0, 0, 13, 14);
        half(0, 0, 13.4, shd(M, 0.86));
        E("#F2DDBB", 0, 9.5, 10, 8);
        eyes(-3, 2.2, 5.2);
        C("#F0303A", 0, 5.5, 4.8);
        C("#FFFFFF", -1.5, 3.9, 1.4);
        stroke(c, "#7A4A2A", 1.4, () => c.arc(0, 10, 4, 0.35, Math.PI - 0.35));
      },
      pernik2: (c, { C, P, half, eyes }) => {
        const M = "#C98243";
        C(M, 0, 0, 17);
        half(0, 0, 17, shd(M, 0.86));
        stroke(c, "#FFFFFF", 2.2, () => { for (let i = 0; i <= 10; i++) c.lineTo(-12 + i * 2.4, -9.5 + (i % 2 ? 1.4 : -1.4) + Math.abs(i - 5) * 0.7); });
        eyes(-1, 2.5, 6, "#4A2A14");
        for (const s of [-1, 1]) C("#FF9F8E", s * 10.5, 4.5, 2.4);
        stroke(c, "#FFFFFF", 2.2, () => c.arc(0, 3, 5.4, 0.3, Math.PI - 0.3));
        P("#F0303A", [0, 17, -8, 12.5, -8, 21.5]);
        P("#C81C28", [0, 17, 8, 12.5, 8, 21.5]);
        C("#FF6A5E", 0, 17, 2.8);
      },
      cert: (c, { C, P, R, half }) => {
        const K = "#EF4B45";
        for (const s of [-1, 1]) {
          c.fillStyle = s < 0 ? "#FFF0CC" : "#E2CC9A";
          c.beginPath();
          c.moveTo(s * 4, -11);
          c.quadraticCurveTo(s * 6, -20, s * 15, -23);
          c.quadraticCurveTo(s * 11.5, -15, s * 12, -8);
          c.fill();
          P(shd(K, s < 0 ? 1 : 0.84), [s * 11, -5, s * 22, -8, s * 12, 5]);
        }
        C(K, 0, 1, 14.5);
        half(0, 1, 14.5, shd(K, 0.84));
        P("#3B2340", [-13, -4, -13, -12, -8, -10, -6, -16, -1, -11.5, 4, -16.5, 7, -10.5, 13, -12, 13, -4, 6, -8, 0, -6, -6, -8]);
        for (const s of [-1, 1]) {
          C("#FFFFFF", s * 5.2, 0, 3);
          C("#050D2E", s * 4.6, 0.4, 1.6);
          P("#3B2340", [s * 1.5, -2, s * 10, -5.6, s * 10, -3.6, s * 1.5, 0]);
        }
        c.fillStyle = "#4A1420";
        c.beginPath();
        c.moveTo(-7.5, 6);
        c.quadraticCurveTo(0, 9, 7.5, 6);
        c.quadraticCurveTo(5, 14, 0, 14);
        c.quadraticCurveTo(-5, 14, -7.5, 6);
        c.fill();
        P("#FFFFFF", [-5.5, 6.8, -2.6, 7.6, -4, 10.4]);
        P("#FFFFFF", [5.5, 6.8, 2.6, 7.6, 4, 10.4]);
        R("#FF8FA0", -2.4, 10.5, 4.8, 7.5, 2.4);
      },
      pirat: (c, { C, P, R, E, half }) => {
        const S = "#F0BE99",
          B = "#7A3B1E";
        C(S, 0, 2, 13);
        half(0, 2, 13, "#DDA47C");
        c.fillStyle = B;
        c.beginPath();
        c.moveTo(-13.6, 0);
        c.quadraticCurveTo(-14, 19, 0, 21);
        c.quadraticCurveTo(14, 19, 13.6, 0);
        c.quadraticCurveTo(10, 7.5, 0, 6.5);
        c.quadraticCurveTo(-10, 7.5, -13.6, 0);
        c.fill();
        stroke(c, "#FFE7CF", 1.6, () => c.arc(0, 9.5, 3.6, 0.3, Math.PI - 0.3));
        C("#E8906C", 0, 4.5, 2.8);
        C("#050D2E", -5, 0.5, 2.1);
        C("#FFFFFF", -4.3, -0.2, 0.75);
        k17Limb(c, "#1B2347", 1.6, -12, -6, 12, 0);
        R("#1B2347", 1.6, -3, 7.6, 7, 3);
        C("#FFD21F", -14, 7, 2.2);
        c.fillStyle = "#4659AC";
        c.beginPath();
        c.moveTo(-22, -7);
        c.quadraticCurveTo(-13, -9, -11, -18);
        c.quadraticCurveTo(0, -26, 11, -18);
        c.quadraticCurveTo(13, -9, 22, -7);
        c.quadraticCurveTo(0, 1, -22, -7);
        c.fill();
        stroke(c, "#FFD21F", 2, () => {
          c.moveTo(-21, -7);
          c.quadraticCurveTo(0, 0.6, 21, -7);
        });
        C("#FFFFFF", 0, -13.5, 4.2);
        R("#FFFFFF", -2.2, -11, 4.4, 3.4, 1.1);
        for (const s of [-1, 1]) C("#4659AC", s * 1.6, -13.3, 1.1);
      },
      rytir: (c, { C, P, R }) => {
        const M = "#D3DCF2",
          D = "#8E9CC9";
        c.fillStyle = "#F0303A";
        c.beginPath();
        c.moveTo(-3, -14);
        c.quadraticCurveTo(-6, -25, 4, -25);
        c.quadraticCurveTo(17, -25, 18, -12);
        c.quadraticCurveTo(10, -17, 3, -14);
        c.fill();
        R(M, -14, -16, 28, 35, [14, 14, 9, 9]);
        R(shd(M, 0.84), 5, -16, 9, 35, [0, 14, 9, 0]);
        P("#EEF3FF", [-15, -5, 0, -8, 0, 17, -10, 13]);
        P("#BCC8E6", [15, -5, 0, -8, 0, 17, 10, 13]);
        P("#050D2E", [-12, -1.5, 0, -3.5, 12, -1.5, 12, 3.5, 0, 2, -12, 3.5]);
        for (const s of [-1, 1]) {
          C("#FFD21F", s * 5.6, 0.6, 1.8);
          C(D, s * 14.4, 0, 2.4);
          for (const y of [7, 10.5]) R("#5A67A0", s * 5 - 2, y, 4, 1.6, 0.8);
        }
        R("#FFD21F", -3, -18.5, 6, 4, 1.8);
      },
      // --- K92: hlavy šesti starších kusů v novém vzhledu
      skel: (c, { C, E, P, R, half }) => {
        const W = "#F4F7FF",
          W2 = "#C3D2F5",
          N = "#17204A",
          K = "#6FCBF5";
        R(W, -8.5, 6, 17, 10, [2, 2, 5, 5]);
        R(W2, 3, 6, 5.5, 10, [0, 2, 5, 0]);
        C(W, 0, -3, 15.5);
        half(0, -3, 15.5, W2);
        for (const s of [-1, 1]) {
          E(N, s * 6.2, -2.5, 4.7, 5.3);
          C(K, s * 6.2, -2, 1.9);
        }
        P(N, [0, 3, -2.2, 7.2, 2.2, 7.2]);
        R(N, -6.5, 10.4, 13, 1, 0);
        for (const x of [-4.4, -1.5, 1.4, 4.3]) R(N, x - 0.45, 8.6, 0.9, 5, 0);
        stroke(c, W2, 1.2, () => {
          c.moveTo(-7, -17);
          c.lineTo(-4.6, -13.5);
          c.lineTo(-7.4, -11);
        });
        R(K, -12, 16, 24, 6, 3);
        for (const x of [-7, -1.1, 4.8]) R("#FFFFFF", x, 16, 2.2, 6, 0);
      },
      alien: (c, { C, R }) => {
        const G = "#8BD13B",
          G2 = shd(G, 0.8);
        for (const s of [-1, 1]) {
          stroke(c, s < 0 ? G : G2, 2.2, () => {
            c.moveTo(s * 5, -9);
            c.quadraticCurveTo(s * 6, -17, s * 11, -19.5);
          });
          C("#D4FF5A", s * 11.6, -20, 3);
        }
        elS(c, G, G2, 0, 2, 17, 14, 6.5);
        C(G2, -10, -6, 1.8);
        C(G2, -6.5, -9, 1.1);
        for (const s of [-1, 1]) {
          el(c, "#101A3A", s * 7, 1.5, 4.5, 6.6, s * 0.5);
          C("#FFFFFF", s * 7 + 1.2, -1.6, 1.5);
          C("#7FE9FF", s * 7 - 1, 4.4, 0.9);
        }
        stroke(c, "#3F6B14", 1.4, () => c.arc(0, 9.6, 3, 0.35, Math.PI - 0.35));
        R("#4A5670", -11, 15, 22, 6, 3);
        R("#22C3E6", -9.5, 17, 19, 1.7, 0.8);
      },
      pern: (c, { C, R, half }) => {
        const M = "#B5652B",
          K = "#6E3D20",
          W = "#FFFFFF";
        C(M, 0, 1, 17);
        half(0, 1, 17, shd(M, 0.86));
        c.fillStyle = K;
        c.beginPath();
        c.arc(0, 1, 17.2, Math.PI + 0.3, -0.3);
        c.closePath();
        c.fill();
        for (const [x, n] of [[-13.5, 5], [-7.6, 3], [-1.8, 6.4], [4.6, 3.4], [10, 5.4]]) R(K, x, -5, 4, n + 1.5, 2);
        for (const [x, y, a, col] of [[-8, -9, 0.6, "#FF6FA5"], [-2, -12.5, -0.5, "#FFD21F"], [5, -11, 0.9, "#6FE0FF"], [9.5, -7.5, -0.3, W], [0.5, -7.6, 0.1, "#8BE36B"]])
          k17Limb(c, col, 1.5, x, y, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6);
        for (const s of [-1, 1]) {
          C(W, s * 6, 4.6, 3.3);
          C("#4A2A14", s * 6, 4.9, 1.9);
          C(W, s * 6 + 0.7, 4.1, 0.65);
          C("#FF9F8E", s * 11, 9.5, 2.3);
        }
        stroke(c, W, 2.1, () => c.arc(0, 8, 5, 0.3, Math.PI - 0.3));
      },
      deer: (c, { C, E, P, R, half, eyes }) => {
        const M = "#8A5A3A",
          N = "#2E1D16";
        for (const s of [-1, 1]) {
          const A = s < 0 ? "#EAD3A6" : "#CDB58A";
          k17Limb(c, A, 2.8, s * 6, -11, s * 9, -17.5, s * 7.5, -22);
          k17Limb(c, A, 2.3, s * 8.6, -16.5, s * 13.5, -19);
          P(shd(M, 0.82), [s * 10, -6, s * 21.5, -8, s * 18, 1, s * 10, 2]);
          P("#E8A08C", [s * 12, -4.5, s * 19, -5.6, s * 16.6, -0.6, s * 12, 0]);
        }
        E(M, 0, 0, 13, 14);
        half(0, 0, 13.4, shd(M, 0.86));
        P(shd(M, 0.8), [-4, -12.5, -1, -17, 1, -13.5, 3.5, -16, 5, -12]);
        E("#F6E6C8", 0, 8.5, 9.6, 7.2);
        eyes(-2.5, 2.3, 5.4);
        for (const s of [-1, 1]) C("#FF9F8E", s * 9.6, 3.4, 2.1);
        E(N, 0, 5, 3.6, 2.7);
        C("#6A5048", -1, 4, 0.9);
        stroke(c, "#7A4A2A", 1.4, () => c.arc(0, 9, 3.6, 0.35, Math.PI - 0.35));
        R("#F0303A", -12, 15, 24, 6, 3);
        for (const x of [-7, -1.3, 4.4]) R("#FFFFFF", x, 15, 2.6, 6, 0);
      },
      shiba: (c, { C, E, P, R, half, eyes }) => {
        const M = "#F29A3A",
          T = "#FFF3E0",
          N = "#2E1D16",
          S = "#F0303A";
        for (const s of [-1, 1]) {
          P(s < 0 ? M : shd(M, 0.85), [s * 4, -11, s * 13.5, -23.5, s * 16.5, -5]);
          P("#FFC9A8", [s * 7.5, -11.5, s * 12.8, -19, s * 14, -8.5]);
        }
        C(M, 0, 1, 15);
        half(0, 1, 15, shd(M, 0.86));
        for (const s of [-1, 1]) E(T, s * 7, 7.5, 7.4, 6.6), C(T, s * 6, -6.4, 1.8);
        E(T, 0, 8.4, 7, 6.4);
        eyes(-1.4, 2.2, 6);
        for (const s of [-1, 1]) C("#FF9F8E", s * 11, 6, 2);
        E(N, 0, 5, 2.9, 2.2);
        stroke(c, N, 1.3, () => {
          c.arc(-2.6, 8.4, 2.6, 0.1, Math.PI - 0.5);
          c.moveTo(5.2, 8.6);
          c.arc(2.6, 8.4, 2.6, 0.1, Math.PI - 0.5);
        });
        R("#FF7C8A", -1.9, 10.2, 3.8, 4.6, 1.9);
        R(S, -12, 15.2, 24, 5.4, 2.7);
        P(S, [-7, 18.5, 7, 18.5, 0, 25]);
        for (const [x, y] of [[-8, 17.6], [-3, 20], [3, 20], [8, 17.6], [0, 17.4]]) C("#FFFFFF", x, y, 0.9);
      },
      capy: (c, { C, E, P, R }) => {
        const M = "#A9774A",
          M2 = shd(M, 0.84),
          D = "#6B4426",
          N = "#3E2716";
        for (const s of [-1, 1]) C(D, s * 12.5, -7, 3.8), C("#E8A08C", s * 12.3, -6.4, 1.8);
        R(M, -15, -9, 30, 27, [12, 12, 10, 10]);
        R(M2, 6.5, -9, 8.5, 27, [0, 12, 10, 0]);
        E("#C99C6E", 0, 10.5, 9.6, 6.6);
        for (const s of [-1, 1]) {
          E(N, s * 3.2, 7.4, 1.3, 2);
          stroke(c, N, 1.8, () => c.arc(s * 8, 0.6, 2.8, 0.15, Math.PI - 0.15));
          C("#E8907A", s * 11, 6.6, 2.2);
        }
        stroke(c, N, 1.3, () => {
          c.moveTo(-3.6, 12.6);
          c.quadraticCurveTo(0, 14.6, 3.6, 12.6);
          c.moveTo(0, 10.6);
          c.lineTo(0, 13.4);
        });
        C("#E06A10", 0.7, -14.4, 6.6);
        C("#FF8A1F", 0, -15, 6.4);
        C("#FFC27A", -2.2, -17.4, 1.8);
        P("#1FBF74", [0, -20.6, 6, -24.5, 6.8, -19.8]);
        k17Limb(c, "#128A52", 1.5, 0, -20.6, -0.4, -22.4);
      },
    };
    const ab = { medved: "#2B5BE0", sob2: "#1FBF74", pernik2: "#3D8BFF", cert: "#FFAE2B", pirat: "#1FB5A8", rytir: "#F0303A", hvezd: "#7A3FE0", ledkral: "#1F6FD0", fenix: "#8E1F2E", kramp: "#1FBF74" };
    const pk = {
      // --- K96 pohony k mytickým
      // Mlhovina: točící se galaxie na zádech, při tahu z ní prší hvězdy
      mlhov: (c, T, fl) => {
        const cx = -27,
          cy = 1,
          v = flame * (fl ? 5 : 1.8);
        if (fl)
          for (let i = 0; i < 6; i++) {
            const q = (flame * 2.4 + i / 6) % 1;
            k17Star(c, ["#FFFFFF", "#FFE27A", "#FF7AD9"][i % 3], cx - 8 + ((i * 7) % 17) - q * 12, cy + 12 + q * 34, 5.4 * (1 - q * 0.8), 1.7 * (1 - q * 0.8), 4, q * 3);
          }
        k17C(c, "#CDBDFF", cx, cy, 20);
        k17C(c, "#1B0F63", cx, cy, 18.4);
        c.lineCap = "round";
        for (const [w, col] of [[6.5, "#6A3BE0"], [3.6, "#E25FD8"], [1.4, "#FFE3F8"]])
          for (let k = 0; k < 3; k++) {
            c.strokeStyle = col;
            c.lineWidth = w;
            c.beginPath();
            for (let i = 2; i <= 14; i++) {
              const a = -v + k * 2.094 + i * 0.22,
                r = i * 1.08;
              c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
            }
            c.stroke();
          }
        k17C(c, "#FFE27A", cx, cy, 5);
        k17C(c, "#FFFFFF", cx, cy, 3);
        for (let i = 0; i < 5; i++) {
          const a = v * 0.6 + i * 1.257;
          k17C(c, "#FFFFFF", cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, 0.7 + 0.5 * Math.sin(flame * 6 + i * 2));
        }
      },
      // Sněžná bouře: malý vír sněhu a krystalů, při tahu se roztočí a natáhne
      boure: (c, T, fl, u) => {
        const cx = -28,
          v = flame * (fl ? 17 : 7),
          H = 38 + 12 * u;
        for (let i = 0; i < 7; i++) {
          const q = i / 6,
            r = 18 * (1 - q) + 4.5,
            x = cx + Math.sin(v * 0.35 + q * 3.4) * 3.4 * q - q * 5,
            yy = -19 + q * H;
          c.fillStyle = ["#EAFBFF", "#A8E2FA", "#6DBBEE"][i % 3];
          c.beginPath();
          c.ellipse(x, yy, r, r * 0.34 + 1.6, -0.08, 0, 7);
          c.fill();
          c.strokeStyle = "#FFFFFF";
          c.lineWidth = 1.8;
          c.lineCap = "round";
          c.beginPath();
          c.ellipse(x, yy, r * 0.8, r * 0.24 + 0.8, -0.08, v + i, v + i + 1.7);
          c.stroke();
        }
        for (let i = 0; i < 5; i++) {
          const a = v * 0.7 + i * 1.257,
            q = i / 5,
            r = 21 - q * 12,
            x = cx + Math.cos(a) * r - q * 4,
            yy = -17 + q * H + Math.sin(a) * 4;
          k17Poly(c, i % 2 ? "#FFFFFF" : "#4CB4F0", [x, yy - 4, x + 2.3, yy, x, yy + 4, x - 2.3, yy]);
        }
      },
      // Ohnivá křídla: mávají na klepnutí stejně jako dračí, pera od rudé po zlatou
      ohnkr: (c, T, fl, u, gr, wp) => {
        const [a, sp, fp, hr] = k96Mach(u, gr, wp),
          wing = (rot, back) => {
            c.save();
            c.translate(-11, -7);
            c.rotate(rot);
            c.scale(sp * (back ? 1 : 1.1), back ? 1 : 1.1);
            const pera = [[-0.16, 52], [0.1, 56], [0.38, 50], [0.68, 41], [1.0, 31]];
            for (const [k, cols] of [[1, back ? "#B5271A" : "#E23A1C"], [0.78, back ? "#D8501A" : "#FF7A1F"], [0.52, back ? "#E89A1A" : "#FFD21F"]])
              pera.forEach(([r, n], i) => {
                const s = n * k * (1 + 0.05 * Math.sin(flame * 14 + i * 2)),
                  w2 = 7.6 * (0.55 + k * 0.45);
                c.save();
                c.rotate(-r);
                c.fillStyle = cols;
                c.beginPath();
                c.moveTo(2, -4);
                c.quadraticCurveTo(-s * 0.6, -w2 * 1.5, -s, -1 + Math.sin(flame * 16 + i) * 1.4);
                c.quadraticCurveTo(-s * 0.62, w2, 2, 5);
                c.fill();
                c.restore();
              });
            c.restore();
          };
        wing(a + 0.3 * (1 - gr * 0.6) + 0.14 * (hr ? 1 : u) * fp, 1);
        wing(a, 0);
        k17C(c, "#E23A1C", -12, -6, 5.6);
        k17C(c, "#FFF1A8", -12.8, -6.8, 2.6);
      },
      // Metla: svazek proutí s mašlí, konce proutků hoří
      metla: (c, T, fl) => {
        const cx = -27;
        c.save();
        c.translate(cx, 0);
        c.rotate(0.12);
        if (fl) for (const [x, k] of [[-7, 0.85], [7, 0.85], [0, 1.2]]) { c.save(); c.translate(x, 0); k17Flame(c, 0, 24, k, ["#8B3FD9", "#F0303A", "#FF8A1F", "#FFE27A"]); c.restore(); }
        for (let i = 0; i < 9; i++) {
          const q = (i - 4) / 4,
            s = Math.sin(flame * 18 + i) * (fl ? 0.9 : 0.3);
          k17Limb(c, i % 2 ? "#8A5A34" : "#6B4226", 2.7, q * 4, -5, q * 8.5, 11, q * 11 + s, 26 - Math.abs(q) * 3);
        }
        k17R(c, "#A9764A", -3.4, -34, 6.8, 32, 3);
        k17R(c, "#7E522F", 0.6, -34, 2.8, 32, 1.4);
        k17R(c, "#F0303A", -7, -7, 14, 8, 3);
        k17R(c, "#C81C28", 2, -7, 5, 8, [0, 3, 3, 0]);
        k17Poly(c, "#F0303A", [-6, -3, -16, -9, -15, 3]);
        k17Poly(c, "#C81C28", [-6, -3, -13, 6, -8, 8]);
        k17C(c, "#FFD21F", -6.4, -3, 2.8);
        c.restore();
      },
      // lízátková raketa: bílo-červené proužky, zelená mašle
      hul: (c, T, fl) => {
        // K92: proužky v barvě pohonu (výchozí červená), mašle zelená; u zelené hole červená
        const cx = -27,
          G = T.b === "#1FBF74" ? ["#C81C28", "#F0303A", "#FF9AA0"] : ["#17995C", "#1FBF74", "#7CE6AE"];
        k17Poly(c, G[0], [cx - 9, 6, cx - 19, 22, cx - 8, 18]);
        k17Poly(c, G[1], [cx + 9, 6, cx + 18, 22, cx + 8, 18]);
        k17R(c, "#FFFFFF", cx - 10, -30, 20, 49, 10);
        c.save();
        c.beginPath();
        c.roundRect(cx - 10, -30, 20, 49, 10);
        c.clip();
        for (let i = 0; i < 6; i++) k17Poly(c, T.b, [cx - 12, -28 + i * 11, cx + 12, -38 + i * 11, cx + 12, -32.5 + i * 11, cx - 12, -22.5 + i * 11]);
        c.fillStyle = "rgba(5,13,46,.16)";
        c.fillRect(cx + 3.5, -31, 8, 52);
        c.restore();
        k17Poly(c, G[1], [cx, -8, cx - 11, -14, cx - 11, -2]);
        k17Poly(c, G[0], [cx, -8, cx + 11, -14, cx + 11, -2]);
        k17C(c, G[2], cx, -8, 3.4);
        k17R(c, "#6F83BD", cx - 6, 18, 12, 4, 1.5);
        if (fl) k17Flame(c, cx, 22, 1.2, T.fl);
      },
      // svazek balónků: bez plamene, houpe se
      balon: (c, T) => {
        const w = Math.sin(flame * 5) * 1.6;
        const B = [[-36, -30, "#3D8BFF"], [-20, -38, "#FFD21F"], [-29, -45, "#F0303A"], [-44, -43, "#1FBF74"]];
        for (const [x, y] of B) {
          c.strokeStyle = "#D5E2FF";
          c.lineWidth = 1.1;
          c.beginPath();
          c.moveTo(-13, 2);
          c.quadraticCurveTo(-22, -10, x + w, y + 10);
          c.stroke();
        }
        for (const [x, y, col] of B) {
          k17Poly(c, shd(col, 0.8), [x + w, y + 9, x + w - 2.6, y + 13, x + w + 2.6, y + 13]);
          c.fillStyle = col;
          c.beginPath();
          c.ellipse(x + w, y, 9, 10.6, 0, 0, 7);
          c.fill();
          c.save();
          c.clip();
          c.fillStyle = shd(col, 0.82);
          c.fillRect(x + w + 3, y - 12, 8, 24);
          c.restore();
          c.fillStyle = "#FFFFFF";
          c.beginPath();
          c.ellipse(x + w - 3.4, y - 4, 1.7, 2.8, 0.5, 0, 7);
          c.fill();
        }
        k17R(c, "#7A4A2A", -18, -4, 8, 14, 3);
      },
      // silvestrovská raketa: papírová raketa na špejli, z trysky prskavka
      ohnost: (c, T, fl) => {
        const cx = -27;
        k17Limb(c, "#D9A86A", 2.6, cx - 8, 0, cx - 8, 30);
        k17Body(c, "#5B2BD0", "#43209C", cx - 9, -18, 18, 35, 2, 0.34);
        k17R(c, "#FFD21F", cx - 9, -14, 18, 4, 0);
        k17R(c, "#FFD21F", cx - 9, 9, 18, 4, 0);
        k17Star(c, "#FFFFFF", cx, -1.5, 6.4, 2.8, 5, 0);
        k17Poly(c, "#F0303A", [cx - 13, -17, cx, -38, cx, -17]);
        k17Poly(c, "#C81C28", [cx + 13, -17, cx, -38, cx, -17]);
        k17R(c, "#44568F", cx - 4, 17, 8, 3, 1);
        if (fl) {
          k17Flame(c, cx, 19, 0.8, TONE.gold.fl);
          for (let i = 0; i < 8; i++) {
            const u = (flame * 2.6 + i / 8) % 1,
              a = Math.PI / 2 + ((i * 2.4) % 1.6) - 0.8;
            k17Star(c, ["#FFFFFF", "#FFD21F", "#FF6FA5", "#6FCBF5"][i % 4], cx + Math.cos(a) * u * 24, 24 + Math.sin(a) * u * 24, 3.8 * (1 - u * 0.6), 1.3, 4, 0);
          }
        }
      },
      // motýlí křídla (jaro): mávají, místo plamene pyl
      motyl: (c, T, fl) => {
        const k = 0.72 + 0.28 * Math.abs(Math.sin(flame * 13)),
          wing = (s, col, col2, sp) => {
            c.save();
            c.translate(-11, -2);
            c.rotate(s);
            c.scale(k, 1);
            c.fillStyle = col;
            c.beginPath();
            c.moveTo(0, 0);
            c.bezierCurveTo(-8, -30, -34, -38, -42, -24);
            c.bezierCurveTo(-46, -12, -30, -1, 0, 0);
            c.fill();
            c.fillStyle = col2;
            c.beginPath();
            c.moveTo(-8, -5);
            c.bezierCurveTo(-13, -21, -28, -27, -34, -20);
            c.bezierCurveTo(-36, -13, -26, -6, -8, -5);
            c.fill();
            k17C(c, sp, -28, -18, 3.2);
            k17C(c, sp, -20, -12, 2.2);
            c.fillStyle = col;
            c.beginPath();
            c.moveTo(0, 2);
            c.bezierCurveTo(-12, 0, -30, 6, -27, 18);
            c.bezierCurveTo(-22, 27, -8, 20, 0, 2);
            c.fill();
            c.fillStyle = sp;
            c.beginPath();
            c.ellipse(-18, 13, 5, 4, 0.4, 0, 7);
            c.fill();
            c.restore();
          };
        wing(0.42, "#C2417C", "#E873A5", "#FFD9E8");
        wing(0, "#FF6FA5", "#FFB3CF", "#FFF1C2");
        k17R(c, "#4A3A6B", -17, -8, 7, 19, 3.5);
      },
    };
    const PET = ["#FF9FC4", "#FFC2DA", "#FFFFFF", "#FFE27A"];
    const tr = {
      // cukroví: perníčky a cukrové hůlky
      cukr: (b, P) => {
        b.sh = P(["ck", "ck", "ph"]);
        b.c = b.sh === "ck" ? "#F0303A" : P(["#C98243", "#B8712F"]);
        b.s = R(12, 16);
        b.l = R(0.55, 0.9);
        b.g = R(200, 320);
        b.vy = R(-90, 30);
      },
      // ohňostroj: záblesky, které se rozprsknou
      silv: (b, P) => {
        b.sh = rnd() < 0.45 ? "fw" : "*";
        b.c = P(["#FFD21F", "#FF6FA5", "#6FCBF5", "#7CFFC4", "#FFFFFF"]);
        b.s = b.sh === "fw" ? R(17, 26) : R(3.5, 6);
        b.l = b.sh === "fw" ? R(0.45, 0.75) : R(0.3, 0.6);
        b.g = b.sh === "fw" ? 30 : 160;
        b.vx = R(-190, -80);
        b.vy = R(-60, 130);
      },
      // květy: okvětní lístky a kytičky
      kvet: (b, P) => {
        b.sh = rnd() < 0.4 ? "kv" : "pl";
        b.c = P(PET);
        b.s = b.sh === "kv" ? R(11, 15) : R(7, 10);
        b.l = R(0.7, 1.15);
        b.g = R(40, 110);
        b.vy = R(-20, 90);
        b.vx = R(-150, -70);
      },
      // noty (celoroční)
      noty: (b, P) => {
        b.sh = P(["n1", "n2"]);
        b.c = P(["#FFFFFF", "#FFD21F", "#6FCBF5", "#FF6FA5"]);
        b.s = R(13, 17);
        b.l = R(0.6, 1);
        b.g = -40;
        b.vy = R(-30, 60);
        b.r = R(-0.3, 0.3);
      },
    };
    const shpN = (c, p, s) => {
      const q = p.sh,
        h = s / 2;
      if (!/^(ck|ph|fw|kv|pl|n1|n2)$/.test(q)) return 0;
      c.save();
      c.translate(p.x, p.y);
      if (q !== "fw") c.rotate((p.r || 0) * (q[0] === "n" ? 1 : 0.5) + (q === "pl" || q === "kv" ? flame * 2 : 0));
      if (q === "ck") {
        const pt = () => {
          c.beginPath();
          c.moveTo(-h * 0.35, h);
          c.lineTo(-h * 0.35, -h * 0.4);
          c.arc(h * 0.15, -h * 0.4, h * 0.5, Math.PI, 0);
        };
        c.lineCap = "round";
        c.lineWidth = s * 0.24;
        c.strokeStyle = "#FFFFFF";
        pt();
        c.stroke();
        c.lineCap = "butt";
        c.strokeStyle = p.c;
        c.setLineDash([s * 0.2, s * 0.2]);
        pt();
        c.stroke();
        c.setLineDash([]);
      } else if (q === "ph") {
        // perníkové srdíčko s polevou
        const H = (k) => {
          c.beginPath();
          c.moveTo(0, h * 0.85 * k);
          c.bezierCurveTo(-h * 1.5 * k, -h * 0.1 * k, -h * 0.8 * k, -h * 1.1 * k, 0, -h * 0.35 * k);
          c.bezierCurveTo(h * 0.8 * k, -h * 1.1 * k, h * 1.5 * k, -h * 0.1 * k, 0, h * 0.85 * k);
        };
        H(1.15);
        c.fill();
        c.strokeStyle = "#FFFFFF";
        c.lineWidth = s * 0.09;
        H(0.72);
        c.stroke();
      } else if (q === "fw") {
        const g = Math.min(1, 1.35 - Math.min(1, p.l * 1.5));
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + (p.r || 0),
            r1 = p.s * 0.5 * g;
          k17Limb(c, p.c, 1.9, Math.cos(a) * r1 * 0.45, Math.sin(a) * r1 * 0.45, Math.cos(a) * r1, Math.sin(a) * r1);
          k17C(c, "#FFFFFF", Math.cos(a) * r1 * 1.25, Math.sin(a) * r1 * 1.25, 1.1);
        }
      } else if (q === "pl") {
        c.beginPath();
        c.ellipse(0, 0, h, h * 0.55, 0, 0, 7);
        c.fill();
      } else if (q === "kv") {
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5;
          c.beginPath();
          c.arc(Math.cos(a) * h * 0.55, Math.sin(a) * h * 0.55, h * 0.42, 0, 7);
          c.fill();
        }
        k17C(c, p.c === "#FFE27A" ? "#FF8A1F" : "#FFC21A", 0, 0, h * 0.36);
      } else {
        c.beginPath();
        c.ellipse(-h * 0.35, h * 0.6, h * 0.38, h * 0.28, -0.3, 0, 7);
        c.fill();
        c.fillRect(-h * 0.1, -h * 0.75, h * 0.17, h * 1.35);
        if (q === "n1") k17Poly(c, p.c, [-h * 0.1, -h * 0.75, h * 0.6, -h * 0.25, h * 0.5, h * 0.15, h * 0.05, -h * 0.25]);
        else {
          c.beginPath();
          c.ellipse(h * 0.6, h * 0.4, h * 0.38, h * 0.28, -0.3, 0, 7);
          c.fill();
          c.fillRect(h * 0.82, -h * 0.95, h * 0.17, h * 1.35);
          k17Poly(c, p.c, [-h * 0.1, -h * 0.75, h * 0.99, -h * 0.95, h * 0.99, -h * 0.5, -h * 0.1, -h * 0.3]);
        }
      }
      c.restore();
      return 1;
    };
    // id, název, vzácnost, cena, údaje K17 (tone, pal, lim = vánoční do K17.END, pev = barvy neladí s postavou); at = kde z pohonu vychází stopa, nofl = pohon bez plamene
    const IT = {
      char: [
        ["medved", "Lední medvěd", 1, 9000, { tone: "ice", pal: ["#3D8BFF", "#FFFFFF"] }],
        ["sob2", "Sob Rudolf", 1, 8000, { tone: "warm", pal: ["#F0303A", "#B9804F"], lim: 1 }],
        ["lyzar", "Lyžař", 1, 12000, { tone: "warm", pal: ["#FF7A2E", "#2B5BE0"] }],
        ["polarnice", "Polárnice", 1, 10000, { tone: "ice", pal: ["#E8A21C", "#3D8BFF"] }],
        ["andel", "Anděl", 1, 8000, { tone: "gold", pal: ["#FFD21F", "#FFFFFF"], lim: 1 }],
        ["cert", "Čert", 2, 24000, { tone: "warm", pal: ["#B07048", "#EF4B45"] }],
        ["mikulas", "Mikuláš", 1, 8000, { tone: "gold", pal: ["#8B3FD9", "#FFD21F"], lim: 1 }],
        ["pernik2", "Perníček", 1, 5000, { tone: "warm", pal: ["#C98243", "#FFFFFF"], lim: 1 }],
        ["rytir", "Rytíř", 3, 65000, { tone: "ice", pal: ["#2B5BE0", "#FFD21F"] }],
        ["pirat", "Pirát", 3, 60000, { tone: "warm", pal: ["#4659AC", "#FFD21F"] }],
        ["kuchar", "Kuchař", 1, 9000, { tone: "warm", pal: ["#F0303A", "#FFFFFF"] }],
        ["zajic", "Zajíček", 1, 9000, { tone: "gold", pal: ["#1FB5A8", "#FF6FA5"] }],
        ["vcela", "Včelka", 2, 24000, { tone: "gold", pal: ["#FFC928", "#4A3A6B"] }],
        ["kure", "Kuřátko", 1, 8000, { tone: "gold", pal: ["#8FC7F5", "#FFD838"] }],
        // K96: mytické (vzácnost 4) a Krampus za dohrání roku 7
        ["kramp", "Krampus", 3, 0, { ach: "krampus", tone: "warm", pal: ["#8B3FD9", "#F0303A"] }],
        ["ledkral", "Ledový král", 4, 180000, { k92: 3, tone: "ice", pal: ["#6FCBF5", "#FFFFFF"] }],
        ["fenix", "Fénix", 4, 200000, { k92: 3, tone: "warm", pal: ["#FF7A1F", "#FFD21F"] }],
        ["hvezd", "Hvězdný Santa", 4, 150000, { k92: 3, tone: "gold", pal: ["#8B3FD9", "#FFE27A"] }],
      ],
      rocket: [
        ["hul", "Cukrová hůl", 1, 8000, { lim: 1, pev: 1, fl: [-27, 22, 1.2], at: [-27, 25] }],
        ["balon", "Balónky", 1, 8000, { pev: 1, nofl: 1, at: [-16, 12] }],
        ["ohnost", "Prskavka", 2, 24000, { pev: 1, at: [-27, 23] }],
        ["motyl", "Motýlí křídla", 2, 24000, { pev: 1, nofl: 1, at: [-24, 12] }],
        // K92: dva pohony s vlastním pohybem; set = postava, ke které patří (kresba je u pack() v bloku K92)
        ["draci", "Dračí křídla", 3, 45000, { pev: 1, nofl: 1, at: [-34, 4], set: "rytir", k92: 1 }],
        ["delo", "Lodní dělo", 3, 45000, { pev: 1, at: [-41, 22], set: "pirat", k92: 1 }],
        ["metla", "Ohnivá metla", 3, 0, { ach: "krampus", pev: 1, at: [-29, 26], set: "kramp" }],
        ["boure", "Sněžná bouře", 4, 150000, { k92: 3, pev: 1, nofl: 1, at: [-32, 26], set: "ledkral" }],
        ["ohnkr", "Ohnivá křídla", 4, 150000, { k92: 3, pev: 1, nofl: 1, at: [-34, 4], set: "fenix" }],
        ["mlhov", "Mlhovina", 4, 100000, { k92: 3, pev: 1, nofl: 1, at: [-30, 16], set: "hvezd" }],
      ],
      trail: [
        ["cukr", "Cukroví", 1, 8000, { lim: 1, pev: 1 }],
        ["silv", "Ohňostroj", 2, 24000, { pev: 1 }],
        ["kvet", "Květy", 1, 8000, { pev: 1 }],
        ["noty", "Noty", 0, 1500, { pev: 1 }],
      ],
    };
    const on = (k, id) => IT[k].some((q) => q[0] === id) && ZASOBA[k].indexOf(id) < 0, // vydané (v obchodě)
      at = (id) => (on("rocket", id) ? IT.rocket.find((q) => q[0] === id)[4] : null);
    // starší kusy zůstávají v nabídce poslední
    for (const k in IT) {
      const S = SHOP[k][1],
        i = S.findIndex((q) => q[5] && q[5].old);
      S.splice(i < 0 ? S.length : i, 0, ...IT[k].filter((q) => on(k, q[0])).map((q) => [q[0], q[1], q[2], q[3], null, q[4]]));
    }
    return { ch, hd, ab, pk, tr, shp: shpN, IT, on, at };
  })();
  // >>> K92 – BARVY POHONŮ (27. 12.). Barva pohonu se už neřídí postavou: každý pohon má svou výchozí barvu a několik barev ke koupi
  // (u každého typu jiný výběr). Barva = varianta pohonu (SHOP[..][4], sel.v["rocket:id"], vlastnictví "v:rocket:id:barva", v look jako pv).
  // PB = barvy (stejný tvar jako TONE: b/b2 plocha a stín, t lem, l světlá, fl plamen, p částice), PBN = název a kolečko v obchodě.
  // Ceny barev drží i server (nr_pen_cenik → barvy, nákup druhem „barva“). Starší barvy rakety (red … rainbow) zůstávají těm, kdo je mají.
  const PB = {
    cervena: TONE.warm,
    ledova: TONE.ice,
    zlata: TONE.gold,
    modra: { b: "#2B5BE0", b2: "#1B3FA8", t: "#FFD21F", l: "#CFE0FF", fl: ["#2B5BE0", "#3D8BFF", "#9CC8FF", "#FFFFFF"], p: ["#9CC8FF", "#3D8BFF", "#FFFFFF", "#FFD21F"] },
    zelena: { b: "#1FBF74", b2: "#14895A", t: "#FFD21F", l: "#D6FFE9", fl: ["#14895A", "#1FBF74", "#A8F5C8", "#FFFFFF"], p: ["#A8F5C8", "#1FBF74", "#FFFFFF", "#FFD21F"] },
    fialova: { b: "#8B3FD9", b2: "#5F23A8", t: "#FFD21F", l: "#EBD9FF", fl: ["#6A2BC0", "#B05CFF", "#E2C6FF", "#FFFFFF"], p: ["#E2C6FF", "#B05CFF", "#FFFFFF", "#FFD21F"] },
    ruzova: { b: "#FF6FA5", b2: "#D9457F", t: "#FFFFFF", l: "#FFE3F1", fl: ["#D9457F", "#FF6FA5", "#FFC2DA", "#FFFFFF"], p: ["#FFC2DA", "#FF6FA5", "#FFFFFF", "#FFE3F1"] },
    cerna: { b: "#2A3550", b2: "#161D33", t: "#F0303A", l: "#C9D3EA", fl: ["#F0303A", "#FF8A1F", "#FFD21F", "#FFF7D6"], p: ["#FFD21F", "#FF8A1F", "#F0303A", "#C9D3EA"] },
    tyrkys: { b: "#1FB5A8", b2: "#117F78", t: "#FFD21F", l: "#D2FFF8", fl: ["#117F78", "#1FB5A8", "#9FF2E6", "#FFFFFF"], p: ["#9FF2E6", "#1FB5A8", "#FFFFFF", "#FFD21F"] },
    oranz: { b: "#FF8A1F", b2: "#D4620A", t: "#FFFFFF", l: "#FFE9CC", fl: ["#F0303A", "#FF8A1F", "#FFD21F", "#FFF7D6"], p: ["#FFD21F", "#FF8A1F", "#FFFFFF", "#FFE9CC"] },
    // lodní dělo: černé železo se zlatými obručemi
    zelezo: { b: "#4E5F8C", b2: "#2F3B63", t: "#FFD21F", l: "#AEBBE0", fl: ["#F0303A", "#FF8A1F", "#FFD21F", "#FFF7D6"], p: ["#FFD21F", "#FF8A1F", "#FFFFFF", "#AEBBE0"] },
  };
  const PBN = {
    cervena: ["Červená", "#F0303A", 1000],
    modra: ["Modrá", "#2B5BE0", 1000],
    zelena: ["Zelená", "#1FBF74", 1000],
    ledova: ["Ledová", "#6FCBF5", 1000],
    tyrkys: ["Tyrkysová", "#1FB5A8", 1000],
    oranz: ["Oranžová", "#FF8A1F", 1000],
    fialova: ["Fialová", "#8B3FD9", 1500],
    ruzova: ["Růžová", "#FF6FA5", 1500],
    zlata: ["Zlatá", "#FFD21F", 2000],
    cerna: ["Černá", "#2A3550", 2500],
    zelezo: ["Železná", "#4E5F8C", 0],
  };
  const K92 = {
    // pohon: [výchozí barva, barvy ke koupi]
    B: {
      rk: ["cervena", ["modra", "zelena", "fialova", "ruzova", "cerna"]],
      jet: ["cervena", ["ledova", "tyrkys", "oranz", "cerna"]],
      prop: ["cervena", ["ledova", "zelena", "zlata"]],
      twin: ["cervena", ["ledova", "fialova", "zlata", "cerna"]],
      wing: ["cervena", ["ledova", "zelena", "ruzova", "zlata"]],
      star: ["cervena", ["ledova", "tyrkys", "fialova", "zlata"]],
      hul: ["cervena", ["zelena", "ruzova"]],
      draci: ["cervena", ["zelena", "ledova", "fialova", "cerna"]],
      delo: ["zelezo", ["cervena", "tyrkys", "zlata"]],
    },
    // sety: pohon → postava; kdo má na sobě obojí, tomu pohon za letu jiskří v barvě setu
    SET: { draci: ["rytir", "#FFD21F"], delo: ["pirat", "#1FB5A8"], metla: ["kramp", "#FF8A1F"], boure: ["ledkral", "#D4F5FF"], ohnkr: ["fenix", "#FFD21F"], mlhov: ["hvezd", "#FFE27A"] },
    ZAKL: "zakl", // id výchozí barvy (u základní rakety z dřívějška „grey“)
    prev: {}, // "rocket:jet" → barva nasazená před posledním nákupem barvy (kdyby server nákup odmítl)
  };
  for (const id in K92.B) {
    const it = SHOP.rocket[1].find((x) => x[0] === id);
    if (!it) continue; // kus v zásobě
    const B = K92.B[id],
      old = id === "rk" ? it[4].slice(1) : [];
    // varianta: [id, název, cena, kolečko, –, skrytá, 1 = barva K92 ke koupi]
    it[4] = [[id === "rk" ? "grey" : K92.ZAKL, PBN[B[0]][0], 0, PBN[B[0]][1]]].concat(
      B[1].map((v) => [v, PBN[v][0], PBN[v][2], PBN[v][1], 0, 0, 1]),
      old,
    );
  }
  // barva pohonu pro kreslení: koupená barva, jinak výchozí barva pohonu (neznámá nebo cizí barva = výchozí)
  function k92Tone(L) {
    const id = (L && L.pack) || "rk",
      B = K92.B[id];
    if (id === "comet") return TONE.leg;
    if (!B) return TONE.warm;
    return PB[B[1].indexOf(L.pv) >= 0 ? L.pv : B[0]];
  }
  // jiskry z plamene: [hlavní, doplňková] barva pohonu
  const k92Pal = (L) => {
    const T = k92Tone(L);
    return [T.b, T.t];
  };
  // má hráč na sobě celý set (postava i pohon)?
  const k92Set = (L) => !!L && !!K92.SET[L.pack] && K92.SET[L.pack][0] === L.char;
  // <<< K92
