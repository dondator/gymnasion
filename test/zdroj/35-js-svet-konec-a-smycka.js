  // >>> BOD2-NÁVRH – tři velmi nenápadné značky záchytného bodu k výběru, jen ze souboru (?bod2=1..3). Po výběru smazat i s voláními.
  // Místo se určí jednou, za pravým okrajem, a jede se zemí. d = místo v ujeté dráze, b = bod (s roku), hit = čas průletu.
  const BOD2 = location.protocol === "file:" ? +(/[?&]bod2=([1-3])/.exec(location.search) || [])[1] || 0 : 0;
  const B2 = { d: null, b: -1, hit: -1, p: 0 };
  function bod2Step() {
    const now = pas * PEND + t;
    if (yLp() || st === "menu" || Math.abs(now - B2.p) > 3) {
      B2.d = null;
      B2.b = B2.hit = -1;
    }
    B2.p = now;
    if (yLp()) return;
    if (B2.d == null && st === "play") {
      const b = yMode ? yBlEnd(yBlOf(lpQ(), yP()), yP()) * YH : lisBl().b,
        left = b - now;
      if (left > 6 || left <= 0 || b === B2.b || b >= 4 * PEND || (!yMode && b % PEND === 0)) return;
      let x = baseV(t) * 0.6 * Math.min(sledT, left);
      for (let i = 0; i < 8; i++) x += (baseV(t + ((i + 0.5) * left) / 8) * left) / 8;
      if (BOD2 !== 2 && x > VW + 90 - PX) return;
      B2.d = dist + x;
      B2.b = b;
      B2.hit = -1;
    }
    if (B2.d == null) return;
    const x = PX + B2.d - dist;
    if (x <= PX && B2.hit < 0) B2.hit = flame;
    if (x < -700) B2.d = null;
    else if (BOD2 === 1) bod2Dots(x);
    else if (BOD2 === 3) bod2Lamp(x);
  }
  // 1: řídká řada drobných světýlek přes celou výšku; při průletu se rozletí a zhasnou ve zlatém třpytu
  function bod2Dots(x) {
    const u = B2.hit < 0 ? 0 : (flame - B2.hit) / 0.9;
    if (u >= 1 || x > VW + 40) return;
    for (let i = 0; i < 17; i++) {
      const yy = CEIL + 34 + i * ((GROUND - CEIL - 50) / 16),
        tw = 0.5 + 0.5 * Math.sin(flame * 2.2 + i * 1.9),
        sx = x + Math.sin(i * 2.1 + flame * 0.7) * 5;
      if (!u) {
        g.globalAlpha = 0.1 + 0.08 * tw;
        akDot("#FFE27A", sx, yy, 5.5);
        g.globalAlpha = 0.45 + 0.35 * tw;
        akDot("#FFF3C4", sx, yy, 1.7);
      } else {
        // vlna jde od Santy nahoru a dolů
        const v = Math.max(0, Math.min(1, u * 1.5 - Math.abs(yy - y) / 700)),
          dx = Math.sin(i * 5.3) * 34 * v + (PX - x) * 0.55;
        g.globalAlpha = v <= 0 ? 0.6 : (1 - v) * (0.6 + 0.4 * tw);
        akStar(i % 3 ? AK.y : AK.w, sx + dx, yy + Math.cos(i * 3.7) * 22 * v, 3 + 7 * Math.sin(Math.min(1, v * 1.6) * Math.PI));
      }
    }
    g.globalAlpha = 1;
  }
  // 2: svislý závoj záře na obloze za horami (jede pomaleji než země, k Santovi dorazí právě v bodě); při průletu zezlátne a zmizí
  function bod2Sky() {
    if (B2.d == null || yLp()) return;
    const x = PX + (B2.d - dist) * 0.35,
      u = B2.hit < 0 ? 0 : (flame - B2.hit) / 1.6;
    if (u >= 1 || x > VW + 120) return;
    const c = u > 0 ? "255,214,90" : "120,240,205",
      a = u > 0 ? 0.1 * (1 - u) : 0.05,
      q = g.createLinearGradient(0, CEIL - 10, 0, 400);
    q.addColorStop(0, "rgba(" + c + ",0)");
    q.addColorStop(0.25, "rgba(" + c + "," + a + ")");
    q.addColorStop(1, "rgba(" + c + ",0)");
    g.fillStyle = q;
    for (const w of [104, 84, 64, 44, 24]) {
      g.beginPath();
      for (let k = 0; k <= 10; k++) g.lineTo(x - w / 2 + Math.sin(k * 0.7 + flame * 0.8) * 12, CEIL - 10 + k * 40);
      for (let k = 10; k >= 0; k--) g.lineTo(x + w / 2 + Math.sin(k * 0.7 + flame * 0.8 + 0.5) * 12, CEIL - 10 + k * 40);
      g.fill();
    }
  }
  // 3: malá lucerna zapíchnutá ve sněhu (v mracích stojí na oblaku); svítí slabě, při průletu se rozhoří
  function bod2Lamp(x) {
    if (x < -60 || x > VW + 60) return;
    const u = B2.hit < 0 ? 0 : Math.min(1, (flame - B2.hit) / 0.25),
      gy = GROUND + 3 - (pas === 2 ? 14 : 0),
      yy = gy - 33,
      r = 30 + 34 * u,
      q = g.createRadialGradient(x, yy, 0, x, yy, r);
    q.addColorStop(0, "rgba(255,214,90," + (0.3 + 0.45 * u) + ")");
    q.addColorStop(1, "rgba(255,214,90,0)");
    g.fillStyle = q;
    g.fillRect(x - r, yy - r, 2 * r, 2 * r);
    akRR(AK.sh, x - 1.5, gy - 25, 3, 27, 1);
    akRR("#0B1B55", x - 7, yy - 8, 14, 17, 3);
    akRR(u > 0 ? "#FFF3C4" : "#FFC94A", x - 4.5, yy - 5, 9, 11, 2);
    akPoly("#0B1B55", [x - 9, yy - 7, x, yy - 14, x + 9, yy - 7]);
    akRR(AK.w, x - 6, yy - 12.5, 12, 3, 1.5);
    g.fillStyle = pas === 2 ? AK.wl : AK.w;
    g.beginPath();
    g.ellipse(x, gy + 3, 11, 4.5, 0, Math.PI, 0);
    g.fill();
    if (u > 0) for (let i = 0; i < 4; i++) {
      const v = (flame - B2.hit) * 1.1 - i * 0.12;
      if (v <= 0 || v >= 1) continue;
      g.globalAlpha = 1 - v;
      akStar(AK.y, x + Math.sin(i * 2.6) * 16, yy - 10 - v * 46, 5);
      g.globalAlpha = 1;
    }
  }
  // <<< BOD2-NÁVRH
  // <<< K40
  // <<< LISTA
  // K40: značka nejdelšího letu jen v pasáži, kde je hráč opravdu nejdál (nejdál odemčený úsek příběhu); v hotových
  // pasážích, kam se vrátil přes mapu, a po dohraném příběhu není. Počítá se na startu letu a na záchytném bodu.
  let rmOn = false;
  function rmSet() {
    const p = pbtGet()[pas];
    rmOn = !yMode && yr < 2 && secU < 12 && pas === Math.floor(secU / 3) && bdp[pas] > 0 && p > 0 && Math.floor(p / CHT) === secU % 3;
  }
  // Značka nejdelšího letu v pasáži: lucerna na tyči se stuhou v barvě kapitoly (nikdy červená; v lese oranžová).
  const RMC = [
    ["#e8730c", "#9a4205"],
    ["#7c3aed", "#4c1d95"],
    ["#0e7490", "#164e63"],
    ["#1d4ed8", "#1e3a8a"],
  ];
  // značka rekordu: spadne z nebe, zabodne se do sněhu, zakmitá a rozsvítí se
  function recMarker(x, at = 9) {
    const gy = GROUND + 4,
      top = gy - 150,
      c = RMC[pas] || RMC[0],
      w = Math.sin(flame * 3) * 4,
      FALL = 0.5,
      u = Math.min(1, at / FALL),
      sA = at - FALL;
    if (sA >= 0 && !rmHit) {
      rmHit = true;
      for (let i = 0; i < 16; i++)
        parts.push({
          x: x + R(-10, 10),
          y: gy - 4,
          vx: R(-170, 170),
          vy: R(-300, -90),
          l: R(0.4, 0.8),
          c: i % 3 ? "#f8fafc" : "#cbd5e1",
          s: R(4, 8),
          sh: "o",
          g: 900,
        });
      FX.sh = Math.max(FX.sh, 2.5);
    }
    // pád se zrychlením, po dopadu tlumené kmitání kolem paty kůlu
    const dy = sA < 0 ? -560 * (1 - u * u) : 0,
      rot = sA < 0 ? -0.18 * (1 - u) : 0.2 * Math.exp(-4.5 * sA) * Math.sin(17 * sA),
      lit = sA < 0 ? 0.25 : Math.min(1, 0.25 + sA * 1.5);
    g.save();
    g.translate(x, gy);
    g.rotate(rot);
    g.translate(-x, -gy + dy);
    // záblesk lucerny při dopadu
    if (sA >= 0 && sA < 0.6) {
      g.globalAlpha = (1 - sA / 0.6) * 0.5;
      g.fillStyle = "#fde68a";
      g.beginPath();
      g.arc(x, top - 14, 22 + sA * 70, 0, 7);
      g.fill();
    }
    // jemný světelný pruh přes celou výšku, aby značka byla vidět i ve výšce letu
    g.globalAlpha = (0.1 + 0.04 * Math.sin(flame * 2)) * (sA < 0 ? 0 : Math.min(1, sA * 2));
    g.fillStyle = "#fde68a";
    g.fillRect(x - 3, CEIL, 6, gy - CEIL);
    g.globalAlpha = 1;
    // kůl se sněhovou čepičkou
    g.fillStyle = "#5b3a24";
    g.fillRect(x - 4, top, 8, gy - top);
    g.fillStyle = "rgba(0,0,0,.25)";
    g.fillRect(x + 1, top, 3, gy - top);
    g.fillStyle = "#f8fafc";
    g.beginPath();
    g.ellipse(x, top, 8, 4, 0, 0, 7);
    g.fill();
    // lucerna
    g.globalAlpha = lit;
    g.fillStyle = "rgba(253,224,71,.22)";
    g.beginPath();
    g.arc(x, top - 14, 17 + Math.sin(flame * 5) * 1.5, 0, 7);
    g.fill();
    g.globalAlpha = 1;
    g.fillStyle = "#1f2937";
    g.fillRect(x - 6, top - 24, 12, 3);
    g.fillRect(x - 5, top - 4, 10, 3);
    g.fillStyle = "#fde68a";
    g.fillRect(x - 4, top - 21, 8, 17);
    g.fillStyle = "#fff7d6";
    g.fillRect(x - 2, top - 17, 4, 9);
    // stuha (vlaštovčí ocas), vlní se
    const bx = x + 4,
      by = top + 10;
    g.fillStyle = c[1];
    g.beginPath();
    g.moveTo(bx, by + 2);
    g.lineTo(bx + 62, by + 4 + w);
    g.lineTo(bx + 52, by + 20 + w);
    g.lineTo(bx + 62, by + 36 + w);
    g.lineTo(bx, by + 34);
    g.fill();
    g.fillStyle = c[0];
    g.beginPath();
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + 30, by - 2 + w, bx + 60, by + 2 + w);
    g.lineTo(bx + 50, by + 17 + w);
    g.lineTo(bx + 60, by + 32 + w);
    g.quadraticCurveTo(bx + 30, by + 30 + w, bx, by + 32);
    g.fill();
    g.strokeStyle = "#fbbf24";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(bx, by + 3);
    g.quadraticCurveTo(bx + 30, by + 1 + w, bx + 57, by + 5 + w);
    g.moveTo(bx, by + 29);
    g.quadraticCurveTo(bx + 30, by + 27 + w, bx + 57, by + 29 + w);
    g.stroke();
    // pohár na stuze
    const tx = bx + 26,
      ty = by + 16 + w * 0.6;
    g.fillStyle = "#fbbf24";
    g.beginPath();
    g.moveTo(tx - 8, ty - 8);
    g.lineTo(tx + 8, ty - 8);
    g.quadraticCurveTo(tx + 8, ty + 2, tx, ty + 3);
    g.quadraticCurveTo(tx - 8, ty + 2, tx - 8, ty - 8);
    g.fill();
    g.fillRect(tx - 1.5, ty + 3, 3, 4);
    g.fillRect(tx - 5, ty + 7, 10, 2.5);
    g.strokeStyle = "#fbbf24";
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(tx - 8, ty - 4, 3.2, Math.PI / 2, (Math.PI * 3) / 2);
    g.arc(tx + 8, ty - 4, 3.2, -Math.PI / 2, Math.PI / 2);
    g.stroke();
    // závěj u paty
    g.fillStyle = "#eef3fa";
    g.beginPath();
    g.ellipse(x, gy - 1, 20, 6, 0, 0, 7);
    g.fill();
    g.restore();
  }
  // ===== konec SVĚT =====
  function draw() {
    camOn();
    drawWorldBack();
    krPeek();
    if (st === "home" || st === "ynew") home();
    if (PR.on) prGround();
    else drawGround();
    csWipeGround();
    if (rmOn && bdp[pas] > 0 && st !== "menu" && !menuBg()) {
      const fxp = PX + (bdp[pas] + NV.dw - dist);
      if (fxp > -60 && fxp < W + 80) {
        if (rmT0 < 0) rmT0 = flame;
        recMarker(fxp, flame - rmT0);
      }
    }
    if (K84.on) k84Draw(); // K84: cedulky soupeřů a vlastní rekord týdne (za herní vrstvou)
    if (BOD2) bod2Step(); // BOD2-NÁVRH
    for (const p of prs) present(p);
    for (const o of obs) drawOb(o);
    drawCloudSea();
    for (const d of drops) {
      const tp = d.o.y - d.o.len / 2 - 8,
        u = Math.min(1, d.u);
      present({ x: d.o.x + d.sx * (1 - u), y: d.sy + (tp - d.sy) * u - Math.sin(u * Math.PI) * (d.sk ? 70 : 34), c: d.c, z: d.z });
    }
    akPus();
    for (const b of balls) drawBall(b);
    slDraw();
    for (const p of parts) {
      g.globalAlpha = Math.max(0, Math.min(1, p.l * 2));
      g.fillStyle = p.c;
      if (shp(g, p, p.s)) {
      } else if (p.sh === "o") {
        g.beginPath();
        g.arc(p.x, p.y, p.s / 2, 0, 7);
        g.fill();
      } else if (p.sh === "p") {
        g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
        g.fillStyle = "#fde68a";
        g.fillRect(p.x - 1, p.y - p.s / 2, 2, p.s);
        g.fillRect(p.x - p.s / 2, p.y - 1, p.s, 2);
      } else if (p.sh === "f") {
        g.beginPath();
        g.ellipse(p.x, p.y, p.s / 2, p.s / 5, p.l * 4, 0, 7);
        g.fill();
      } else if (p.sh === "b") {
        g.strokeStyle = p.c;
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(p.x, p.y, p.s / 2, 0, 7);
        g.stroke();
        g.fillStyle = "rgba(186,230,253,.18)";
        g.fill();
      } else if (p.sh === "*") {
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? p.s * 0.4 : p.s,
            a = (i * Math.PI) / 5 - Math.PI / 2;
          g.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
        }
        g.fill();
      } else g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    g.globalAlpha = 1;
    gadDraw(0);
    k6Draw();
    if (csOn() || C3.tail) csWorld();
    santa();
    csFront();
    spkDraw();
    k5Draw();
    gadDraw(1);
    featDraw();
    flakesDraw();
    bgFogFront();
    camOff();
    g.textAlign = "left";
    g.globalAlpha = 1;
    if (st !== "menu" && !won && st !== "home" && st !== "pdone" && st !== "intro" && !(st === "dead" && ov.style.display !== "none") && !(location.protocol === "file:" && window.__nohud)) { // __nohud: natáčení záběrů (nastroje/natoc.js)
      akHud();
    }
    if (st === "play" && !(location.protocol === "file:" && window.__nohud)) nvDraw();
    odpDraw();
  }
  let last = 0;
  // krok snímku v s: nejvýš 0,033 a NIKDY záporný. Po pauze a druhé šanci se „last“ nastaví na performance.now(),
  // ale časová značka dalšího snímku (requestAnimationFrame) bývá starší → raw < 0 → čas by běžel pozpátku
  // (kroužky efektů pak měly záporný poloměr: „IndexSizeError … arc … radius is negative“, K19).
  const loopDt = (raw) => Math.max(0, Math.min(0.033, raw / 1000 || 0));
  // měření plynulosti: klávesa F9 zapne/vypne malý panel vlevo dole (pro hráče nic nemění)
  let FPSD = null;
  const fpsBuf = [];
  function fpsTick(raw) {
    fpsBuf.push(raw);
    if (fpsBuf.length > 120) fpsBuf.shift();
    if (fpsBuf.length % 15) return;
    const n = fpsBuf.length, sum = fpsBuf.reduce((a, b) => a + b, 0), worst = Math.max(...fpsBuf),
      slow = fpsBuf.filter((x) => x > 25).length;
    FPSD.textContent = "FPS " + Math.round((1000 * n) / sum) + " | nejhorší " + Math.round(worst) + " ms | sekance " + slow + "/" + n +
      " | kvalita " + K.toFixed(2) + " | plátno " + cv.width + "×" + cv.height;
  }
  addEventListener("keydown", (e) => {
    if (e.code !== "F9") return;
    e.preventDefault();
    if (FPSD) { FPSD.remove(); FPSD = null; return; }
    FPSD = document.createElement("div");
    FPSD.style.cssText = "position:absolute;left:8px;bottom:8px;z-index:99;background:rgba(0,0,0,.75);color:#0f0;font:13px monospace;padding:4px 8px;border-radius:6px;pointer-events:none";
    FPSD.textContent = "měřím…";
    wrap.appendChild(FPSD);
  });
  function loop(ts) {
    if (window.__frz) return void requestAnimationFrame(loop); // zkoušky: krokuje se jen ručně
    const raw = ts - last,
      dt = loopDt(raw);
    last = ts;
    perfTick(raw);
    if (FPSD) fpsTick(raw);
    if (paused || !odpTick(dt)) step(dt); // K102: při odpočtu svět stojí
    SFX.frame();
    draw();
    storyPost();
    bgxTick(ts);
    requestAnimationFrame(loop);
  }
  const ovOpen = () => ov.style.display !== "none";
  function down() {
    if (csKey()) csTap();
    if (st === "play") hold = true;
  }
  function up() {
    hold = false;
  }
  document.addEventListener("pointerdown", (e) => {
    if (ovOpen()) {
      if (
        !GU.web &&
        screen !== "shop" &&
        screen !== "pause" &&
        !e.target.closest("button") &&
        !e.target.closest("a") &&
        !e.target.closest(".eL") &&
        (st === "menu" || (st === "dead" && deadT > 2 && performance.now() - finAt > 900))
      ) {
        start();
        hold = true;
      }
      return;
    }
    e.preventDefault();
    down();
  });
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener("selectstart", (e) => e.preventDefault());
  document.addEventListener(
    "touchstart",
    (e) => {
      if (!ovOpen()) e.preventDefault();
    },
    { passive: false },
  );
  // K45: klávesa smí zmáčknout jen tlačítko, které je opravdu vidět: když jeho střed zakrývá jakékoli okno, nestane se nic
  function btnFree(id) {
    const b = document.getElementById(id);
    if (!b) return false;
    const r = b.getBoundingClientRect(),
      h = r.width > 0 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return !!h && (h === b || b.contains(h));
  }
  window.addEventListener("keydown", (e) => {
    if (e.target && e.target.closest && e.target.closest("input, textarea")) return;
    if ((e.code === "Escape" || e.code === "KeyP") && st === "play") {
      setPause(!paused);
      return;
    }
    if (e.code === "Space" || e.code === "ArrowUp") {
      e.preventDefault();
      if (e.repeat) return;
      if (paused) {
        if (btnFree("resB")) setPause(false);
        return;
      }
      if (csKey()) csTap();
      else if (st === "play") hold = true;
      else if (
        (screen === "merEnd" || btnFree("go")) &&
        ((st === "menu" && (!MER.on || (screen === "merEnd" && performance.now() - finAt > 900))) || (st === "dead" && deadT > 1.6 && performance.now() - finAt > 900))
      ) {
        start();
        hold = true;
      }
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp") up();
  });
  window.addEventListener("blur", () => {
    up();
    setPause(true);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) setPause(true);
  });
  // Záznam: zkopíruje záznam letů učitele do schránky
  function tlogBtn(b) {
    const L = LS.get("xm-santa-tlog", []),
      txt = "NRLOG " + JSON.stringify(L);
    const ok = () => (b.textContent = "Zkopírováno (" + L.length + ")"),
      bad = () => {
        b.textContent = "Kopírování selhalo";
      };
    const legacy = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        const r = document.execCommand("copy");
        ta.remove();
        r ? ok() : bad();
      } catch (e) {
        bad();
      }
    };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, legacy);
    else legacy();
    setTimeout(() => (b.textContent = "Záznam"), 2500);
  }
  function startAt(p, tt) {
    yPick = false;
    pasSel = p;
    start();
    boostTo = 0;
    t = tt;
    zi = p * 3 + zoneAt(tt);
    zone = PAS[p].look[zoneAt(tt)];
    nextObs = dist + 500;
    nextPU = t + 2;
    nextBall = t + 4;
    invT = 2;
    tut = 3;
  }
  {
    const tp = document.getElementById("tchP");
    if (!GU.teach) tp.remove();
    else
      tp.querySelectorAll("button").forEach((b) => {
        b.addEventListener("pointerdown", (e) => e.stopPropagation());
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          if (b.dataset.s === "log") return tlogBtn(b);
          startAt(+b.dataset.p, +b.dataset.t);
          // ukázka scén pro učitele: nezranitelný a scéna se spustí hned
          const sc = b.dataset.s;
          tScn = !!sc;
          tJump = true;
          if (sc === "i") storyStart();
          if (sc === "h") tYS = true;
        });
      });
  }
