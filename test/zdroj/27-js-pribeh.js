  // ---------- PŘÍBĚH A ŠŤÁVA (úvod, uvedení pasáže, přechod, efekty). Bez gradientů v každém snímku.
  const FX = {
    sh: 0,
    sx: 0,
    sy: 0,
    fl: 0,
    flc: "255,255,255",
    rings: [],
    sparks: [],
    streak: 0,
    bump: 0,
    it: 0,
    rip: false,
    ban: 0,
    banP: 0,
    bump2: 0,
  };
  const SCX = 40,
    SCY = 32;
  function juice(k, x, yy, c) {
    SFX.juice(k, c);
    if (k === "hit") {
      FX.sh = Math.max(FX.sh, 6);
      FX.fl = 0.22;
      FX.flc = "186,230,253";
      ring(PX, y, "#7dd3fc", 70);
    } else if (k === "rev") {
      FX.sh = Math.max(FX.sh, 9);
      FX.fl = 0.28;
      FX.flc = "254,202,202";
      ring(PX, y, "#ef4444", 90);
    } else if (k === "pu") {
      FX.fl = Math.max(FX.fl, 0.08);
      FX.flc = c === "mag" ? "254,202,202" : c === "x2" ? "253,230,138" : c === "sled" ? "254,243,199" : "224,242,254";
      ring(x, yy, c === "mag" ? "#f87171" : c === "x2" ? "#fbbf24" : c === "sled" ? "#fde68a" : "#7dd3fc", 30);
    } else if (k === "gift") {
      FX.streak++;
      FX.bump = 1;
    } else if (k === "miss") FX.streak = 0;
    else if (k === "del") ring(x, yy, "#fde68a", 26);
  }
  function ring(x, yy, c, r) {
    if (FX.rings.length < 8) FX.rings.push({ x, y: yy, c, r, l: 0 });
  }
  // vrací true, když krok hry přebírá příběh (úvod)
  // ---------- NÁPADY (FEAT). Všechno jen přes krátká volání: featStart, featStep, featDraw, featFin, featMenu, featEnd.
  const STORM = { a: 0, wx: -60 };
  const stormOn = () => FEAT.storm && pas === 3 && st === "play" && !boostTo && t > PEND - 22 && t < PEND - 3.2;
  const featMult = () => (stormOn() ? 1.5 : 1);
  const PET = { x: PX - 70, y: 260, vy: 0, on: false, got: 0 };
  function featStart() {
    STORM.a = 0;
    PET.on = FEAT.pet && pasU >= 1;
    PET.x = PX - 70;
    PET.y = y - 40;
    PET.got = 0;
  }
  function featStep(dt) {
    if (FEAT.storm) STORM.a += ((stormOn() ? 1 : 0) - STORM.a) * Math.min(1, dt * 1.6);
    if (PET.on && (st === "play" || st === "pdone")) {
      const ty = Math.max(CEIL + 30, Math.min(GROUND - 40, y - 46 + Math.sin(flame * 2.3) * 10));
      PET.y += (ty - PET.y) * Math.min(1, dt * 3.2);
      PET.x = PX - 66 + Math.sin(flame * 1.7) * 8;
      if (st === "play")
        for (const p of prs) {
          if (p.got || Math.abs(p.x - PET.x) > 30 || Math.abs(p.y - PET.y) > 30) continue;
          p.got = 1;
          gifts++;
          PET.got++;
          add(gV(), "gift");
          juice("gift", p.x, p.y);
          const r = rows[p.r];
          if (r) {
            r.got++;
            if (r.got === r.n && !r.dead) {
              add(Math.round(r.n * gV()), "row");
              N.row++;
            }
          }
        }
    }
  }
  // kreslí se ve světových souřadnicích (mezi camOn a camOff)
  function featDraw() {
    if (FEAT.storm && STORM.a > 0.01) stormDraw(STORM.a);
    if (PET.on && (st === "play" || st === "pdone") && !hidden) petDraw();
  }
  function stormDraw(a) {
    // tmavá bouřková stěna u levého okraje, víří a blýská se (málo volání kreslení kvůli výkonu)
    const wx = -30 + a * 130 + Math.sin(flame * 1.3) * 14;
    g.save();
    g.globalAlpha = 0.85 * a;
    g.fillStyle = "#0b1020";
    g.fillRect(-200, -60, wx + 200, H + 120);
    for (let c = 0; c < 2; c++) {
      g.fillStyle = c ? "#1b2340" : "#141a33";
      g.beginPath();
      for (let i = c; i < 9; i += 2) {
        const yy = -30 + i * 78,
          r = 70 + ((i * 37) % 30) + Math.sin(flame * 2 + i) * 10,
          cx = wx + Math.sin(flame * 1.7 + i * 1.3) * 18;
        g.moveTo(cx + r, yy);
        g.arc(cx, yy, r, 0, 7);
      }
      g.fill();
    }
    g.globalAlpha = 0.3 * a;
    g.strokeStyle = "#cbd5f5";
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < 12; i++) {
      const p = (flame * 1.4 + i / 12) % 1,
        yy = ((i * 97) % (H + 60)) - 30,
        x0 = wx + 40 + p * 240;
      g.moveTo(x0, yy);
      g.lineTo(x0 + 34, yy + 4);
    }
    g.stroke();
    const fl = Math.max(0, Math.sin(flame * 2.1) * Math.sin(flame * 6.3) - 0.85) * 6;
    if (fl > 0) {
      g.globalAlpha = Math.min(1, fl) * a;
      g.strokeStyle = "#e0e7ff";
      g.lineWidth = 3;
      const bx = wx - 10;
      g.beginPath();
      g.moveTo(bx, CEIL);
      g.lineTo(bx + 20, CEIL + 90);
      g.lineTo(bx + 4, CEIL + 110);
      g.lineTo(bx + 28, CEIL + 220);
      g.stroke();
    }
    g.restore();
  }
  function petDraw() {
    g.save();
    g.translate(PET.x, PET.y);
    g.scale(0.65, 0.65);
    // malé křidélka, ať je jasné, že letí
    const wv = Math.sin(flame * 18) * 0.5;
    g.fillStyle = "rgba(255,255,255,.85)";
    g.save();
    g.translate(-4, -8);
    g.rotate(-0.6 + wv);
    g.beginPath();
    g.ellipse(-12, 0, 14, 6, 0, 0, 7);
    g.fill();
    g.restore();
    deerPic();
    g.restore();
  }

