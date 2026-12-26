  // ---------- GADGETY (API sdílené UI a logikou). Kupují se v obchodě (od 2. kapitoly), do letu se bere JEDEN.
  // K25: gadgety dřív 1 200 / 1 500 / 1 500 / 1 800 / 1 800 / 2 400 / 3 000
  const GAD = [
    { id: "bag2", p: 4000 },
    { id: "cap", p: 5000 },
    { id: "glove", p: 5000 },
    { id: "star", p: 6000 },
    { id: "coat", p: 6000 },
    { id: "bell", p: 8000 },
    { id: "bomb", p: 10000 },
  ];
  for (const q of GAD) {
    q.n = TXT4.gad[q.id][0];
    q.d = TXT4.gad[q.id][1];
  }
  let gadOwn = LS.get("xm-santa-gad", []) || [],
    gadSel = (LS.get("xm-santa-gsel", []) || []).filter((g2) => gadOwn.indexOf(g2) >= 0).slice(0, 1);
  const gadHas = (id) => gadSel[0] === id;
  // gadHas = co je vybrané (obchod), gadFx = co platí v letu. K82: gadget platí i v Rudém měsíci (ráno 26. 12. byl vypnutý).
  const gadFx = (id) => gadHas(id);
  function gadBuy(id) {
    const x = GAD.find((q) => q.id === id);
    if (!x || !unl().gad || gadOwn.indexOf(id) >= 0) return false;
    const c = NAB.cena("gad:" + id, x.p); // K51: nabídka dne
    if (bank < c) return false;
    bank -= c;
    statSpend(c);
    gadOwn.push(id);
    LS.set("xm-santa-gad", gadOwn);
    LS.set("xm-santa-bank", bank);
    c < x.p ? NAB.buy() : PEN.buy("gad", id);
    if (!gadSel.length) gadToggle(id);
    return true;
  }
  function gadToggle(id) {
    if (gadOwn.indexOf(id) < 0) return;
    gadSel = gadSel[0] === id ? [] : [id];
    LS.set("xm-santa-gsel", gadSel);
    // kdo má Bombu nebo Pytel navíc, nekoupí si k tomu štít na start: už koupené štíty se vrátí
    if (shBlock()) while (ONE.sh > 0) oneBack("sh");
  }
  const GIC = {
    bag2: '<path d="M8 8c-5 3-6 8-5 11 1 2 3 3 9 3s8-1 9-3c1-3 0-8-5-11z" fill="#a06f3f"/><path d="M8 8c-1-2-3-3-2-5h12c1 2-1 3-2 5z" fill="#c4915a"/><rect x="7" y="7" width="10" height="2.5" rx="1.2" fill="#fde68a"/><path d="M12 12v6M9 15h6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
    bomb: '<circle cx="10.5" cy="14" r="7.5" fill="#1f2937"/><circle cx="8" cy="11.5" r="2.2" fill="rgba(255,255,255,.35)"/><rect x="13" y="5.5" width="4" height="4" rx="1" transform="rotate(45 15 7.5)" fill="#64748b"/><path d="M16.5 6c1.5-2 3-2.5 4.5-2" fill="none" stroke="#d6b98a" stroke-width="1.6" stroke-linecap="round"/><path d="M21 1.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z" fill="#fbbf24"/>',
    glove:
      '<path d="M6 21V11c0-3 1-5 3-5V4.5a1.5 1.5 0 0 1 3 0V6h1V4a1.5 1.5 0 0 1 3 0v3h.5a1.5 1.5 0 0 1 1.5 1.5V14l2-2.5a1.6 1.6 0 0 1 2.4 2L18 19v2z" fill="#dc2626"/><rect x="5" y="18" width="14" height="4" rx="2" fill="#f8fafc"/>',
    cap: '<path d="M4 16c0-6 3.5-10 8-10s8 4 8 10z" fill="#16a34a"/><rect x="3" y="15" width="18" height="4" rx="2" fill="#f8fafc"/><circle cx="12" cy="5" r="2.4" fill="#f8fafc"/><path d="M9 9h2v3a1 1 0 0 0 2 0V9h2v3a3 3 0 0 1-6 0z" fill="#ef4444"/><path d="M9 9h2v1.4H9zM13 9h2v1.4h-2z" fill="#e5e7eb"/>',
    bell: '<path d="M12 3a6 6 0 0 1 6 6v4l2 3H4l2-3V9a6 6 0 0 1 6-6z" fill="#fbbf24"/><path d="M12 3a6 6 0 0 0-6 6v4l-2 3h4V9a5 5 0 0 1 4-5z" fill="#f59e0b"/><circle cx="12" cy="18.5" r="2.5" fill="#b45309"/><path d="M9 2l3 2 3-2" fill="none" stroke="#dc2626" stroke-width="1.8" stroke-linecap="round"/>',
    coat: '<path d="M8 2h8l5 5-2.500 4-1.500-1v12H7V10l-1.500 1L3 7z" fill="#3D8BFF"/><path d="M7 13h10M7 17h10" stroke="#27439A" stroke-width="1.6"/><path d="M12 2v20" stroke="#FFFFFF" stroke-width="1.4"/><path d="M8 2l4 3 4-3" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round"/>',
    star: '<path d="M12 1.5l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L12 18l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z" fill="#fde047" stroke="#d97706" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 6l1.6 3.4 3.7.5" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>',
  };

  // ---------- GADGETY: efekty ve hře a zlatý dárek (stav GG se nuluje na startu letu)
  let GG = {};
  function gadStart() {
    GG = {
      bomb: gadFx("bomb") ? 1 : 0,
      bag2: gadFx("bag2") ? 1 : 0,
      fx: [],
      sack: null,
      goldZ: -1,
      goldAt: 0,
      goldG: 0,
    };
    gadChap();
  }
  // začátek letu a každého úseku
  function gadChap() {
    if (gadFx("cap")) magT = Math.max(magT, GADK.cap, magD());
    if (gadFx("bell")) {
      const k = ["mag", "x2", "shield", "sled"][Math.floor(Math.random() * 4)];
      if (k === "mag") magT = Math.max(magT, magD());
      else if (k === "x2") x2T = Math.max(x2T, x2D());
      else if (k === "sled") sledT = Math.max(sledT, sledD());
      else shGive();
      GG.fx.push({ k: "bell", x: PX, y: y - 50, u: 0, c: k });
    }
    // zlatý dárek: jednou za kapitolu v náhodné chvíli
    GG.goldZ = zi;
    GG.goldAt = K21.fly ? Math.min(RMP.P - 6, 6 + Math.random() * 18) : Math.floor(t / CHT) * CHT + Math.min(CHT - 6, 8 + Math.random() * 22); // K82: v Rudém měsíci jednou za kapitolu (30 s)
  }
  // vrací true = srážku zachytil gadget (krok 0 = před štítem, 1 = před Druhou šancí)
  function gadHit(ox, oy, k) {
    if (k === 0) {
      if (GG.bomb > 0) {
        GG.bomb = 0;
        // bomba překážku opravdu odstraní (trám, sloup, bránu, řetěz; kouli maže volající)
        for (const o of obs) if (o.x === ox && o.y === oy) o.gone = 1;
        for (const c of lcs) if (c.x === ox && c.y === oy) c.gone = 1;
        k4Boom(ox, oy);
        invT = Math.max(invT, 0.8);
        return true;
      }
      return false;
    }
    if (GG.bag2 > 0) {
      GG.bag2 = 0;
      k4SackDrop();
      invT = 1.6;
      juice("hit");
      return true;
    }
    return false;
  }
  function gadStep(dt, v) {
    for (const f of GG.fx) {
      f.u += dt * (f.k === "boom" ? 1.9 : 1.4);
      if (f.k === "boom") f.x -= v * dt;
    }
    GG.fx = GG.fx.filter((f) => f.u < 1);
    if (GG.sack) {
      const q = GG.sack;
      q.vy += 900 * dt;
      q.x += (q.vx - v * 0.6) * dt;
      q.y += q.vy * dt;
      q.r += dt * 7;
      if (q.y > GROUND - 10) {
        q.y = GROUND - 10;
        q.vy = 0;
        q.vx = 0;
        q.r = 1.3;
      }
      if (q.x < -80) GG.sack = null;
    }
    // zlatý dárek
    if ((K21.fly ? Math.floor(GG.goldZ / 3) === pas : GG.goldZ === zi) && t >= GG.goldAt && GG.goldAt > 0) {
      // jeden dárek z řady, která právě vjíždí, zezlátne
      const c = prs.filter((p) => !p.got && !p.gold && p.r && p.x > VW + 20 && p.x < VW + 420);
      if (c.length) {
        c[Math.floor(c.length / 2)].gold = 1;
        GG.goldAt = 0;
      }
    }
  }
  // zlatý dárek je obyčejný dárek z řady (stejný magnet, sebrání i řada); navíc dá body a 50 do banky
  function goldGot(q) {
    GG.goldG += 50;
    add(250, "gift");
    k5Add(50, "gold");
    ring(q.x, q.y, "#fbbf24", 30);
    spk(q.x, q.y, 9, { sp: 140, ml: 0.5, s: 7 });
    GG.fx.push({ k: "gold", x: q.x, y: q.y, u: 0 });
  }
  function goldPic(x, yy, s) {
    g.save();
    g.translate(x, yy + Math.sin(flame * 4) * 3);
    g.scale(s, s);
    akSpr("gold", 0, 0, 58, 62, 25, 32, () => akGiftPic([AK.y, AK.yd, AK.r], 15, -0.08), 5);
    if (lowFx) {
      akStar(AK.w, 21, -23, 5);
      akStar(AK.w, -23, 15, 4);
    } else
      for (let i = 0; i < 3; i++) {
        const a = flame * 2 + i * 2.1;
        akStar(i ? AK.w : AK.y, Math.cos(a) * 28, Math.sin(a) * 28 - 2, 4 + 2.5 * Math.abs(Math.sin(flame * 5 + i)));
      }
    g.restore();
  }
  // vrstva 0 = pod Santou, 1 = nad Santou (světové souřadnice)
  function gadDraw(layer) {
    if (st === "menu") return;
    if (layer === 0) {
      if (GG.sack) k4SackDraw(GG.sack);
      return;
    }
    if (k10Hide()) return;
    for (const f of GG.fx) {
      if (f.k === "boom") {
        k4BoomDraw(f);
      } else if (f.k === "gold") {
        goldPic(f.x, f.y - f.u * 40, 1 - f.u * 0.6);
      } else if (f.k === "bell") {
        g.globalAlpha = Math.max(0, 1 - f.u);
        g.fillStyle = "#fbbf24";
        g.save();
        g.translate(f.x, f.y - f.u * 30);
        g.rotate(Math.sin(flame * 14) * 0.3);
        g.beginPath();
        g.moveTo(-9, 6);
        g.quadraticCurveTo(-9, -12, 0, -12);
        g.quadraticCurveTo(9, -12, 9, 6);
        g.closePath();
        g.fill();
        g.fillStyle = "#b45309";
        g.beginPath();
        g.arc(0, 8, 3, 0, 7);
        g.fill();
        g.restore();
        g.globalAlpha = 1;
      }
    }
  }
  // HUD: nabitá bomba / pytel navíc / rukavice (obrazovkové souřadnice v HUD řádku bonusů)
  function gadHud(bx) {
    const it = [];
    if (gadFx("bomb")) it.push(["bomb", GG.bomb > 0]);
    if (gadFx("bag2")) it.push(["bag2", GG.bag2 > 0]);
    for (const [k, on] of it) {
      g.globalAlpha = on ? 1 : 0.35;
      g.fillStyle = "rgba(8,14,30,.55)";
      g.beginPath();
      g.arc(bx + 15, 43, 14, 0, 7);
      g.fill();
      if (k === "bomb") {
        g.fillStyle = "#e5e7eb";
        g.beginPath();
        g.arc(bx + 14, 45, 7, 0, 7);
        g.fill();
        g.fillStyle = "#f97316";
        g.fillRect(bx + 17, 34, 3, 5);
      } else {
        g.fillStyle = "#c4915a";
        g.beginPath();
        g.ellipse(bx + 15, 45, 7, 8, 0, 0, 7);
        g.fill();
        g.fillStyle = "#fde68a";
        g.fillRect(bx + 10, 36, 10, 3);
      }
      g.globalAlpha = 1;
      bx += 34;
    }
    return bx;
  }
