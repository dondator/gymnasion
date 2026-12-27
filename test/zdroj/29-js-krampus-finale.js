  // ---------- Denní dárek
  function dayGet() {
    return LS.get("xm-santa-daily", { d: "", s: 0 }) || { d: "", s: 0 };
  }
  const dayPrev = () => {
    const d = new Date(TD + "T12:00:00");
    d.setDate(d.getDate() - 1);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const DGI =
    '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="22" ry="4" fill="rgba(0,0,0,.35)"/><rect x="10" y="26" width="44" height="30" rx="4" fill="#dc2626"/><rect x="10" y="26" width="44" height="30" rx="4" fill="url(#dgg)"/><rect x="28" y="26" width="8" height="30" fill="#fde68a"/><g class="dgl"><rect x="7" y="18" width="50" height="11" rx="3" fill="#ef4444"/><rect x="28" y="18" width="8" height="11" fill="#fde047"/><path d="M32 18c-6-10-16-10-14-3 2 5 9 3 14 3zM32 18c6-10 16-10 14-3-2 5-9 3-14 3z" fill="#fde047" stroke="#d97706" stroke-width="1.4"/></g><defs><linearGradient id="dgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.18)"/><stop offset="1" stop-color="rgba(0,0,0,.18)"/></linearGradient></defs></svg>';
  // ---------- Menu a obrazovka po letu
  function featMenu() {
    const scr = ov.querySelector(".scr");
    if (!scr) return;
    N8.menu();
    UCN.check(); // K92-ucet: nabídka účtu hostovi
    if (FEAT.badges) {
      medCheck(null, false);
      if (medOldR) N8.say(TXT12.old.replace("{n}", akN(medOldR)), 4200), (medOldR = 0); // K92: vyplacené zrušené medaile
      featBdgB(scr);
      if (medNew.length) featToast(scr);
    }
    if (FEAT.daily && dayGet().d !== TD) {
      scr.insertAdjacentHTML("beforeend", '<button class="dgb" id="dgB" aria-label="Denní dárek">' + DGI + "</button>");
      const b = document.getElementById("dgB");
      b.addEventListener("pointerdown", (e) => e.stopPropagation());
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (b.classList.contains("op")) return;
        const o = dayGet(),
          s2 = o.d === dayPrev() ? Math.min(7, (o.s || 0) + 1) : 1,
          amt = 100 + 50 * (s2 - 1);
        SFX.play("claim");
        LS.set("xm-santa-daily", { d: TD, s: s2 });
        const sn = document.getElementById("sackN");
        let shown = bank;
        bank += amt;
        LS.set("xm-santa-bank", bank);
        b.classList.add("op");
        b.insertAdjacentHTML("beforeend", '<span class="dgs">' + "<i></i>".repeat(7) + "</span>");
        b.querySelectorAll(".dgs i").forEach((el, i) => {
          if (i < s2) el.classList.add("on");
        });
        flyTo(scr, b, 0.5, 0.4, 14, amt, 380, (a) => {
          shown += a;
          if (sn) sn.textContent = shown;
        });
        setTimeout(() => {
          b.classList.add("gone");
          setTimeout(() => b.remove(), 400);
        }, 2600);
      });
    }
  }
  // tlačítko Medaile v horní řadě (menu i po letu): tečka = medaile k vyzvednutí. K92: v menu jen ikona (počet je v okně Medaile)
  function featBdgB(scr) {
    const tl = scr.querySelector(".tl2"),
      n = medCnt();
    if (!tl || (scr.classList.contains("mn") && !mnVidi("med"))) return;
    tl.insertAdjacentHTML("beforeend", '<button class="bdgb" id="bdgB" aria-label="' + TXT12.med + '">' + BDI + (scr.classList.contains("mn") ? "" : "<b>" + n + "/" + MEDN + "</b>") + (medWait().length ? '<i class="ak-dot"></i>' : "") + "</button>");
    const b = document.getElementById("bdgB");
    b.addEventListener("pointerdown", (e) => e.stopPropagation());
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      bdgOpen();
    });
  }
  function featToast(scr) {
    const list = medNew.slice(0, 3);
    medNew = [];
    list.forEach((b, i) => {
      setTimeout(
        () => {
          if (!scr.isConnected) return;
          const el = document.createElement("div");
          el.className = "bdgt";
          el.innerHTML = '<span class="bdgi">' + K12MED(b.tier || 3) + '</span><b><i class="bdgn">' + TXT12.nw + "<s>:</s></i> " + b.n + (b.tier ? " – " + MEDT[b.tier] : "") + "</b>";
          scr.appendChild(el);
          setTimeout(() => el.classList.add("out"), 2600);
          setTimeout(() => el.remove(), 3100);
        },
        700 + i * 3200,
      );
    });
  }
  // ---------- KRAMPUS: zlobivý padouch příběhu (kreslí se ve světových souřadnicích)
  // během letu se Krampus jednou za pasáž mihne daleko na obzoru
  function krPeek() {
    if (st !== "play" || tut < 3 || paused) return;
    const u = (t - 52) / 3.2;
    if (u < 0 || u > 1) return;
    const x = VW + 60 - u * (VW + 160),
      yy = GROUND - 175 - Math.sin(u * Math.PI) * 40;
    // malá silueta ukradených saní v dálce (kulisa, ne překážka)
    g.globalAlpha = 0.6;
    csKr(g, x, yy - 40, 0.2, 0.1, { flip: true });
    g.globalAlpha = 1;
  }
  // ---------- FINÁLE U SANTOVA DOMU (st home) A ÚTĚK KRAMPUSE (st ynew) ----------
  // Plná verze (první dokončení roku 1): 0,1–1,6 kouřící saně spadnou z oblohy a tvrdě dosednou · 1,6–2,35 Krampus vyletí
  // ze saní a zapíchne se hlavou do závěje · 2,5 vybíhají skřítci, 3,3 ho vytáhnou, 3,6–4,2 omotají světelným řetězem
  // · Santa přistane (3,4), odloží raketu, dojde k saním a pohladí pytel (4,4): saně zase svítí novotou · 5,6 dům se
  // rozsvítí, ohňostroj · 7,2 konec. Hned potom útěk (jen když následuje nový rok): kalendář přeskočí (1,0), Krampus se
  // vyvlékne (1,5), proplíží se za sobem (2,2), skočí do saní (3,1–3,5), vysměje se, švihne (4,3) a odletí (4,5);
  // Santa si povzdechne (4,6), dojde pro raketu (5,4), zážeh (6,0), start (6,25), konec 7,5.
  // Krátká verze (opakování a roky 2+): přistání 0,9, skřítci, konec 2,8; útěk: kalendář 0,5, skok 0,7, odlet 1,8, konec 3,6.
  const HT = { end: 7.2 };
  const clamp01 = (u) => (u < 0 ? 0 : u > 1 ? 1 : u);
  const CVF = { in0: 0.1, touch: 1.6, rest: 2.15, kOut: 2.35, elf: 2.5, pull: 3.3, up: 3.6, tied: 4.2, sLand: 3.4, pat: 4.4, lit: 5.6, end: 7.2, cal: 1.0, wig: 1.5, sneak: 2.2, hop: 3.1, sit: 3.5, whip: 4.3, go: 4.5, yEnd: 7.5 },
    CVS = { in0: 0.05, touch: 0.9, rest: 1.3, kOut: 1.5, elf: 1.0, pull: -1, up: 1.5, tied: 99, sLand: 99, pat: 99, lit: 1.9, end: 2.8, cal: 0.5, wig: -1, sneak: -1, hop: 0.7, sit: 1.2, whip: 1.6, go: 1.8, yEnd: 3.6 };
  // cíle skřítků vůči domu a místa finále vůči domu (dům stojí na x = 760)
  const ELF = [-182, -100, -58],
    CH = { rig: -405, k: -145, seat: -383, s: 0.5 };
  const homeXAt = (T) => {
    const u = Math.min(1, T / 1.8);
    return VW + 260 - (VW + 260 - 760) * (1 - Math.pow(1 - u, 3));
  };
  // volá goHome()
  function csHomeStart() {
    csReset();
    C3.Y = csYr();
    C3.short = csShort("h");
    C3.next = yMode || yr < 2 || tYS;
    C3.peace = false; // K93: po posledním roce místo útěku usmíření (yPeace)
    C3.V = C3.short ? CVS : CVF;
    HT.end = C3.V.end;
    hidden = false;
    C3.skip = false;
    C3.soot = 1;
    C3.smoke = true;
  }
  // přiblížení kamery v plné verzi: [zoom, střed x ve světě]; země zůstává na místě
  function homeZoom() {
    if (C3.short) return null;
    const zt = 1.25,
      f1 = Math.max(480 / zt, Math.min(960 - 480 / zt, homeX() - 300)),
      ft = C3.peace ? f1 + (960 - 480 / zt - f1) * ease(csLin(ynT, 5.4, 6.8)) : f1, // K93: na konci kamera přejede k oknu
      u = C3.peace ? 1 : st === "ynew" ? 1 - ease((ynT - C3.V.go) / 0.9) : ease((homeT - 2.3) / 1.0);
    if (u <= 0) return null;
    return [1 + (zt - 1) * u, 480 + (ft - 480) * u];
  }
  const homeLit = () => C3.lit;
  const csDoor = () => (C3.peace ? csLin(ynT, 4.5, 4.8) - csLin(ynT, 6.5, 6.8) : st === "home" ? csBump(homeT, C3.V.elf - 0.15, C3.V.elf + 1.25) : 0);
  function csSnowBurst(x, n) {
    for (let i = 0; i < (lowFx ? 3 : n); i++)
      parts.push({ x: x + csRnd(-36, 36), y: GROUND, vx: csRnd(-170, 170), vy: csRnd(-170, -30), l: csRnd(0.4, 0.8), s: csRnd(5, 9), sh: "o", g: 300, c: "#fff" });
  }
  // souprava po dosednutí a pevná místa finále
  const csGy = () => GROUND + 6 - 66 * CH.s;
  function homeFull(dt) {
    if (csRep() && homeT > 0.1) storySkip(); // K90: finále už v tomto roce viděné
    const T = homeT,
      V = C3.V,
      S = C3.S,
      K = C3.K,
      hx = homeX(),
      G = GROUND - 18,
      gy = csGy(),
      ky = GROUND + 6 - 40;
    HS.flash = Math.max(0, HS.flash - dt * 2);
    // --- souprava: pád z oblohy, dosednutí s odskokem, smyk
    if (T < V.touch) {
      const u = csLin(T, V.in0, V.touch),
        X0 = homeXAt(V.touch) + CH.rig - 45;
      csRigGo(dt, X0 + 46 * (1 - u) * (1 - u), -110 + (gy + 110) * (0.35 * u + 0.65 * u * u), CH.s, 1000 + 5000 * u * u, (0.1 + Math.sin(T * 8) * 0.1) * (1 - u * u));
      C3.gal = 1;
      C3.bob = 0;
      C3.scare = 1;
      C3.rider = true;
    } else {
      const e = 1 - Math.pow(1 - csLin(T, V.touch, V.rest), 2);
      if (csEv(0)) {
        FX.sh = 7;
        csSnowBurst(C3.x + 20, 14);
        C3.rv += 2.2;
      }
      csRigGo(dt, hx + CH.rig - 45 + 45 * e, gy - 15 * csBump(T, V.touch + 0.02, V.touch + 0.32), CH.s, -1, 0.03 + 0.1 * csBump(T, V.touch, V.touch + 0.5));
      if (e < 1 && !lowFx && parts.length < 150 && Math.random() < dt * 40)
        parts.push({ x: C3.x + csRnd(20, 80), y: GROUND, vx: csRnd(40, 200), vy: csRnd(-150, -40), l: csRnd(0.3, 0.6), s: csRnd(4, 8), sh: "o", g: 400, c: "#fff" });
      C3.gal = 0;
      C3.dr = -0.14 * (1 - e);
      C3.rider = false;
      C3.scare = 0;
    }
    C3.smoke = T < V.rest + 0.6;
    csSnd(T, V.in0 + 0.1, 20, "kfly");
    // slavnostní fanfára, když se rozsvítí dům; při přeskočení scény hned
    csSnd(T, V.lit, 23, "finale");
    C3.soot = 1 - ease(csLin(T, V.pat, V.pat + 0.4));
    // --- Krampus: vyletí ze saní; v plné verzi se zapíchne do závěje, skřítci ho vytáhnou a omotají řetězem
    const kx = hx + CH.k;
    K.on = T >= V.touch;
    K.back = false;
    K.s = 1.2;
    K.flip = false;
    K.snow = false;
    K.tied = 0;
    if (T < V.kOut) {
      const u = csLin(T, V.touch, V.kOut),
        x0 = hx + CH.seat;
      K.x = x0 + (kx - x0) * u;
      K.y = gy - 23 + (ky + (C3.short ? 0 : 12) - gy + 23) * u - 105 * Math.sin(u * Math.PI);
      K.rot = u * Math.PI * (C3.short ? 2 : 3);
      K.pose = "scared";
    } else if (T < V.pull) {
      K.x = kx + Math.sin(T * 26) * 1.5;
      K.y = ky + 12;
      K.rot = Math.PI;
      K.pose = "scared";
      K.snow = true;
      if (csEv(1)) csSnowBurst(kx, 10);
    } else if (T < V.up) {
      const u = csLin(T, V.pull, V.up);
      K.x = kx;
      K.y = ky + 12 * (1 - u) - 44 * Math.sin(u * Math.PI);
      K.rot = Math.PI * (1 - u);
      K.pose = "scared";
      if (csEv(2)) csSnowBurst(kx, 8);
    } else {
      K.x = kx + (T < V.tied ? Math.sin(T * 30) * 1.4 : 0);
      K.y = ky;
      K.rot = T < V.tied ? Math.sin(T * 9) * 0.08 : 0;
      K.tied = C3.short ? 0 : csLin(T, V.up + 0.1, V.tied);
      K.pose = T < V.tied ? "scared" : "grumpy";
    }
    // --- Santa
    let sx,
      sy,
      sq = 1;
    S.sx = 1;
    S.rot = 0;
    S.flip = S.walk = false;
    if (T < V.sLand - 1.2) {
      const u = ease(T / 1.6);
      sx = PX + (C3.short ? 50 : 34) * u;
      sy = HS.y0 + ((C3.short ? 320 : 300) - HS.y0) * ease(T / 1.5) + Math.sin(T * 3) * 6 - 16 * csBump(T, V.touch + 0.05, V.touch + 0.4);
      S.flame = S.rocket = true;
    } else if (T < V.sLand) {
      const u = csLin(T, V.sLand - 1.2, V.sLand);
      sx = PX + 34 + 6 * u;
      sy = 300 + Math.sin(T * 3) * 6 * (1 - u) + (G - 300) * u * u;
      S.rot = 0.1 * csBump(T, V.sLand - 1.2, V.sLand);
      S.flame = S.rocket = true;
    } else {
      if (csEv(3)) {
        FX.sh = 3;
        csSnowBurst(PX + 40, 10);
      }
      S.flame = false;
      S.rocket = T < V.sLand + 0.25;
      sx = PX + 40 + 16 * ease(csLin(T, V.sLand + 0.45, V.pat - 0.15));
      S.walk = T > V.sLand + 0.45 && T < V.pat - 0.15;
      sy = G - 16 * Math.abs(Math.sin(Math.max(0, T - V.pat - 0.2) * 7)) * (T < V.lit - 0.1 ? 1 : 0);
      sq = 1 - 0.14 * csBump(T, V.sLand, V.sLand + 0.3) - 0.08 * csBump(T, V.pat - 0.1, V.pat + 0.1);
    }
    S.sy = sq;
    dx = sx - PX;
    y = sy;
    if (T > V.lit && csEv(4)) {
      C3.lit = true;
      HS.flash = 1;
    }
    csFxStep(dt, 0);
  }
  // skřítek i: vyběhne ze dveří (x - 18), doběhne ke Krampusovi; cheer = jásá, look: -1 doleva, 1 doprava
  function csElves(x, yb, T, cheer, flee) {
    const V = C3.V;
    for (let i = 0; i < 3; i++) {
      const t0 = V.elf + i * 0.2,
        u = clamp01((T - t0) / 0.8);
      if (T < t0) continue;
      const ex = x - 18 + (ELF[i] + 18) * ease(u) - flee * (30 + i * 12),
        run = u < 1 || (flee > 0 && flee < 1);
      elfPic(ex, yb, 1.1 - i * 0.05, run ? true : cheer ? i === 0 : i > 0, !run && cheer ? 1 : 0, run ? 1 : 0);
    }
  }
  function csGarland(x, yy, n) {
    for (let i = 0; i < n; i++) {
      g.strokeStyle = "#0E7F4C";
      g.lineWidth = 2.5;
      g.beginPath();
      g.ellipse(x + (i - 1) * 7, yy - i * 2, 20 - i * 3, 5, 0, 0, 7);
      g.stroke();
      for (let k = 0; k < 4; k++) cC(g, CS_GC[(i + k) % 4][0], x + (i - 1) * 7 + Math.cos(k * 1.6 + i) * (20 - i * 3), yy - i * 2 + Math.sin(k * 1.6 + i) * 5, 2.6);
    }
  }
  // ohňostroj nad vsí: rakety vyletí a rozprsknou se do hvězdiček, stále dokola (při méně efektů menší)
  const CFW = [
      [-560, 190, 0],
      [-170, 250, 1],
      [-420, 280, 2],
      [40, 230, 3],
      [-640, 260, 4],
      [-90, 180, 5],
      [-330, 170, 1],
      [-500, 300, 3],
      [-20, 290, 0],
    ],
    CFWC = ["#FFD21F", "#F0303A", "#3D8BFF", "#1FBF74", "#B14DFF", "#fff"];
  function csFw(T, x, yb) {
    const n = CFW.length,
      per = n * 0.4,
      m = lowFx ? 8 : 14;
    for (let i = 0; i < n; i++) {
      const a = T - i * 0.4;
      if (a < 0) continue;
      const q = a % per,
        f = CFW[i],
        cx = x + f[0],
        cy = yb - f[1];
      if (q < 0.35) {
        const u = q / 0.35;
        cR(g, "#FFF1C2", cx - 1.5, yb - 20 + (cy - yb + 20) * (1 - (1 - u) * (1 - u)), 3, 14);
        continue;
      }
      const u = (q - 0.35) / 1.25;
      if (u >= 1) continue;
      const r = 22 + 72 * (1 - Math.pow(1 - u, 3)),
        fall = u * u * 26;
      for (let k = 0; k < m; k++) {
        const an = (k / m) * 6.283 + i;
        csStar4(g, CFWC[f[2]], cx + Math.cos(an) * r, cy + Math.sin(an) * r + fall, 10 * (1 - u));
      }
      if (!lowFx)
        for (let k = 0; k < 7; k++) {
          const an = (k / 7) * 6.283 + i * 0.5;
          csStar4(g, "#fff", cx + Math.cos(an) * r * 0.52, cy + Math.sin(an) * r * 0.52 + fall, 6 * (1 - u));
        }
    }
  }
  // kreslí home() za zemí: světla domu, ohňostroj, kalendář
  function krHome(x, yb) {
    const V = C3.V,
      y2 = st === "ynew";
    homeLights(x, yb);
    if (C3.lit && (!y2 || C3.peace || ynT < V.go)) csFw((y2 ? V.end + ynT : homeT) - V.lit - 0.1, x, yb);
    if (C3.peace) yPeaceOkno(x, yb);
    else if (y2) csCal(ynT, x, yb, 150);
  }
  // kreslí csWorld() před kulisami u země: souprava, postavy, dárky
  function csHomeDraw() {
    const V = C3.V,
      K = C3.K,
      x = homeX(),
      yb = GROUND + 6,
      y2 = st === "ynew",
      T = y2 ? V.end + ynT : homeT,
      Y = y2 ? ynT : -1;
    if (K.on && K.back) csKDraw();
    csRigDraw();
    // odložená raketa
    if (!C3.S.rocket && !hidden) {
      g.save();
      g.translate(PX + 18, GROUND - 16);
      g.rotate(-0.1);
      pack(g, loadout(), { flame: false });
      g.restore();
    }
    if (C3.gar > 0) csGarland(x + CH.k + 4, yb - 3, 3);
    if (K.on && !K.back) csKDraw();
    csElves(x, yb, T, T > Math.min(V.tied, V.lit) && (Y < V.sit || Y < 0 || C3.peace), y2 && !C3.peace ? ease(csLin(Y, V.go + 0.1, V.go + 0.9)) : 0);
    csFallDraw();
    if (!lowFx && !C3.short) csBurst(g, x + CH.rig - 40, yb - 60, (T - V.pat) / 0.6, 10, 80);
    const sx = PX + dx;
    bubble(sx + 2, y - 60, "!", !y2 && T > V.touch && T < V.touch + 0.9 ? Math.min((T - V.touch) * 6, (V.touch + 0.9 - T) * 4) : 0);
    if (C3.peace) return yPeaceDraw(sx);
    if (y2) {
      bubble(sx + 2, y - 60, "!", Y > V.sit + 0.1 && Y < V.sit + 0.9 ? Math.min((Y - V.sit - 0.1) * 6, (V.sit + 0.9 - Y) * 4) : 0);
      bubble(x + ELF[0], yb - 66, "!", Y > V.sit + 0.25 && Y < V.sit + 1.0 ? Math.min((Y - V.sit - 0.25) * 6, (V.sit + 1.0 - Y) * 4) : 0);
      // povzdech: obláček páry od úst
      if (!C3.short) {
        // (17. 12.: zvětšeno, ať je povzdech čitelný: tři velké obláčky stoupají od úst a rostou)
        const u = csLin(Y, V.go + 0.15, V.go + 1.15);
        if (u > 0 && u < 1) {
          const f = Math.sin(u * Math.PI);
          cC(g, "#D5E2FF", sx + 24 + u * 46, y - 14 - u * 30, 8 + 16 * u);
          cC(g, "#fff", sx + 20 + u * 34, y - 12 - u * 20, 6 + 11 * f);
          cC(g, "#fff", sx + 16 + u * 20, y - 10 - u * 9, 4 + 7 * f);
        }
      }
    }
  }
  // světýlka na střeše
  function homeLights(x, yb) {
    if (homeLit()) {
      for (let i = 0; i <= 12; i++) {
        const u = i / 12,
          lx = x - 151 + u * 302,
          ly = yb - 150 + 4 - (1 - Math.abs(u - 0.5) * 2) * 112;
        g.fillStyle = ["#ef4444", "#fde047", "#22c55e", "#60a5fa"][(i + Math.floor(flame * 3)) % 4];
        g.beginPath();
        g.arc(lx, ly, 4, 0, 7);
        g.fill();
      }
    }
  }
  // ohňostroj nad domem (T od začátku, n raket)
  function homeFw(T, x, yb, h, n) {
    if (T < 0) return;
    for (let i = 0; i < n; i++) {
      const t0 = 0.1 + i * 0.45,
        a = T - t0,
        f = YFW[i % YFW.length];
      if (a < 0 || a > 1.7) continue;
      const cx = x + f[0],
        cy = yb - h - 150 - f[1] * 40;
      if (a < 0.4) {
        const u = a / 0.4;
        g.fillStyle = "#fff7c2";
        g.fillRect(cx - 1.5, yb - 30 + (cy - (yb - 30)) * (1 - (1 - u) * (1 - u)), 3, 12);
        continue;
      }
      const u = (a - 0.4) / 1.3,
        r = 20 + 86 * (1 - Math.pow(1 - u, 3)),
        fall = u * u * 30;
      g.globalAlpha = Math.max(0, 1 - u);
      g.fillStyle = f[2];
      for (let k = 0; k < 16; k++) {
        const an = (k / 16) * 6.283 + i;
        g.fillRect(cx + Math.cos(an) * r - 3, cy + Math.sin(an) * r + fall - 3, 6, 6);
      }
      g.globalAlpha = 1;
    }
  }
  // ---------- KONEC PASÁŽE: klid, přistání, stopa, odlet, náznak další pasáže
  function storyCalm() {
    return st === "play" && !(yMode && (pas < 3 || yLp())) && t > PEND - 3.2; // K32: v roce klid na hranici řídí prHold
  }
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  function banPanel(cx, cy, w, h, a) {
    g.globalAlpha = a;
    akRR(AK.sh, cx - w / 2, cy - h / 2 + 5, w, h, h / 2);
    akRR(AK.nv, cx - w / 2, cy - h / 2, w, h, h / 2);
  }
  function passBadge(cx, cy, n, a) {
    g.globalAlpha = a;
    g.fillStyle = "#fbbf24";
    g.beginPath();
    g.arc(cx, cy, 20, 0, 7);
    g.fill();
    g.fillStyle = "#1a1400";
    g.font = "800 22px 'Baloo 2',Arial";
    g.textAlign = "center";
    g.fillText(String(n), cx, cy + 8);
  }
  // ---------- KAMERA SVĚTA
  function camOn() {
    W = VW;
    H = VB;
    const hz = csZoom();
    if (hz) g.setTransform(K * hz[0], 0, 0, K * hz[0], K * (480 - hz[1] * hz[0] + FX.sx), K * (GROUND * (1 - hz[0]) + FX.sy));
    else g.setTransform(K * CAM.z, 0, 0, K * CAM.z, FX.sx * K, FX.sy * K + (CAM.oy + csCam()) * CAM.z * K);
    // obloha nad stropem (kousek navíc nahoře), pak běžná obloha od 0
    g.fillStyle = hx(skyC[0]);
    g.fillRect(0, VT - 2 - csCam(), VW, -VT + 4 + csCam());
  }
  function camOff() {
    // strop: tmavší okraj nad herním prostorem, na kterém visí rampouchy a městské překážky
    const c = skyC[0];
    g.fillStyle = "rgba(" + Math.round(c[0] * 0.6) + "," + Math.round(c[1] * 0.6) + "," + Math.round(c[2] * 0.6) + ",.85)";
    g.fillRect(0, VT - 2, VW, -VT);
    if (!csCam()) {
      g.fillStyle = "rgba(255,255,255,.08)";
      g.fillRect(0, -3, VW, 2);
    }
    W = 960;
    H = 540;
    g.setTransform(K, 0, 0, K, 0, 0);
  }
  function storyPost() {
    g.setTransform(K, 0, 0, K, 0, 0);
    // kroužky (bonus, náraz, komín)
    akRings();
    // uvedení pasáže
    if (FX.ban > 0 && st === "play" && !paused && tut >= 3) {
      const T = 2.6 - FX.ban,
        a = Math.min(1, T * 4, FX.ban * 2.5),
        cy = 150 - (1 - Math.min(1, T * 3)) * 30,
        // K16: v roce 2+ „Rok 2 · Velkoměsto“ a tečky bloků roku místo úseků
        name = K21.fly ? tx("k21kolo", { n: K21.k }) + " · " + PAS[FX.banP].n : yMode ? tx("year", { n: yP() }) + " · " + PAS[FX.banP].n : PAS[FX.banP].n,
        nd = yMode ? yBl(yP()).length : 3,
        di = yMode ? yBlOf(yHalfAt(pas, t), yP()) : zi % 3,
        w = 120 + name.length * 17;
      // K32: při letu přes hranici kapitol je název v pruhu země, ať nezakrývá překážky
      if (yMode && PR.lo) {
        const w2 = 76 + name.length * 12.5,
          y2 = 512;
        banPanel(W / 2, y2, w2, 38, a);
        g.save();
        g.translate(W / 2 - w2 / 2 + 22, y2);
        g.scale(0.66, 0.66);
        passBadge(0, 0, FX.banP + 1, a);
        g.restore();
        g.globalAlpha = a;
        g.fillStyle = "#fff";
        g.font = "800 20px 'Baloo 2',Arial";
        g.textAlign = "left";
        g.fillText(name, W / 2 - w2 / 2 + 46, y2 + 7);
        g.globalAlpha = 1;
      } else {
      banPanel(W / 2, cy, w, 58, a);
      passBadge(W / 2 - w / 2 + 34, cy, FX.banP + 1, a);
      g.fillStyle = "#fff";
      g.font = "800 28px 'Baloo 2',Arial";
      g.textAlign = "left";
      g.fillText(name, W / 2 - w / 2 + 64, cy + 10);
      for (let i = 0; nd > 1 && i < nd; i++) {
        g.fillStyle = i === di ? "#fde68a" : "rgba(226,232,240,.35)";
        g.beginPath();
        g.arc(W / 2 - (nd - 1) * 7 + i * 14, cy + 40, 4, 0, 7);
        g.fill();
      }
      }
      g.globalAlpha = 1;
    }
    k6Hud();
    k21Rib();
    // filmové pruhy cutscén a tlačítko přeskočit
    csOverlay();
    // záblesk
    if (FX.fl > 0.01) {
      g.globalAlpha = FX.fl;
      g.fillStyle = "rgb(" + FX.flc + ")";
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1;
    }
    g.textAlign = "left";
  }
