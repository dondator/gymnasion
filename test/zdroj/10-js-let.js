  // ---------- JISKRY: nenápadné potvrzení bodů bez čísel (světové souřadnice, posouvají se se světem)
  // Jednotný styl: čtyřcípé hvězdičky, zlatá/bílá, život do 0,5 s, pevný limit.
  const SPK = [],
    SPK_MAX = 48;
  function spk(x, yy, n, o) {
    o = o || {};
    if (lowFx) n = Math.ceil(n / 2);
    for (let i = 0; i < n && SPK.length < SPK_MAX; i++) {
      const a = o.a != null ? o.a + R(-0.4, 0.4) : R(0, 6.283),
        sp = o.sp != null ? o.sp * R(0.6, 1) : R(40, 120);
      SPK.push({
        x: x + (o.dx || 0) * R(-1, 1),
        y: yy + (o.dy || 0) * R(-1, 1),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        l: 0,
        ml: o.ml || R(0.32, 0.5),
        s: o.s || R(4, 7),
        c: o.c || (rnd() < 0.7 ? "#FFD21F" : "#fff"),
        k: o.k || "s",
        r: R(0, 6.283),
        w: o.w || 0,
      });
    }
  }
  // události (volá herní logika)
  function spkGift(x, yy) {
    spk(x, yy, 1, { sp: 0, ml: 0.22, s: 9, c: "#fff" });
    spk(x, yy, 2, { sp: 60, ml: 0.28, s: 4 });
  }
  function spkDel(x, yy) {
    spk(x, yy, 5, { a: -Math.PI / 2, sp: 110, ml: 0.42, s: 6.5, dx: 8 });
  }
  function spkSmash(x, yy, c) {
    spk(x, yy, 6, { sp: 180, ml: 0.45, s: 6, c, k: "q", dx: 10, dy: 10 });
  }
  function spkStep(dt, v) {
    for (let i = SPK.length - 1; i >= 0; i--) {
      const p = SPK[i];
      p.l += dt;
      if (p.l >= p.ml) {
        SPK.splice(i, 1);
        continue;
      }
      if (p.l < 0) continue;
      p.x += (p.vx - v) * dt;
      p.y += p.vy * dt;
      p.vx *= 0.9;
      p.vy = p.vy * 0.9 + (p.k === "q" ? 520 * dt : 0);
      p.r += dt * 6;
    }
  }
  function spkDraw() {
    if (!SPK.length) return;
    // plné barvy: jiskra se neztrácí průhledností, ale zmenšuje se
    for (const p of SPK) {
      if (p.l < 0) continue;
      const u = p.l / p.ml,
        a = u < 0.2 ? 0.4 + (u / 0.2) * 0.6 : 1 - ((u - 0.2) / 0.8) * 0.85;
      if (p.k === "q") {
        // úlomek překážky
        g.fillStyle = p.c;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.r);
        g.fillRect((-p.s * a) / 2, (-p.s * a) / 3, p.s * a, (p.s * a * 2) / 3);
        g.restore();
      } else akStar(p.c, p.x, p.y, p.s * a);
    }
  }
  // barva úlomků podle pasáže (překážky v pasáži)
  const SMC = ["#ef4444", "#facc15", "#cbd5e1", "#7dd3fc"];
  function boom(x, yy, c1, c2, n) {
    for (let i = 0; i < n; i++)
      parts.push({ x, y: yy, vx: R(-260, 260), vy: R(-320, 120), l: R(0.5, 1.1), c: rnd() < 0.5 ? c1 : c2, s: 6 });
  }
  // ---------- KROK 5: komíny (nízký průlet, dosednutí, násobič), těsné průlety, štít na čas, odezva u skóre
  // Všechno nové je v tomto bloku; ze step(), hit(), add(), santa() a HUD sem vedou jen krátká volání.
  // Texty (kvůli pozdější angličtině); jiné nápisy tento krok nemá, vše ostatní jsou ikony.
  const TXT5 = { mul: "×", plus: "+" };
  const K5 = {
    HW: 34, // půlka šířky vršku komína (= tloušťka zásahu thr)
    ST: 34, // výška středu postavy nad vrškem, když na komíně stojí (= thr, nohy na sněhové čepici)
    SIDE: 10, // kdo je středem aspoň o tolik nad vrškem, ještě dosedne; níž je to náraz do boku
    CHW: 90, // okno: dárek spadne, když postava letí nejvýš o tolik nad polohou „stojí na komíně“
    CHMAX: 5, // strop násobiče komínů
    SHT: 20, // trvání sebraného štítu (s)
    NEARW: 38, // těsný průlet = mezera pod tolik px (jako dřív)
    INC: 20, // přírůstek u skóre se ukáže od tolika bodů
  };
  // chS = série tref do komínů, nrS = série těsných průletů, shT = zbývající čas sebraného štítu
  // (shield dál znamená celkový počet štítů; trvalé = shield − (shT > 0 ? 1 : 0)),
  // inc/incT = přírůstek u skóre, bump = poskočení skóre, fl = záblesky těsných průletů, py = výška v minulém snímku
  let k5 = { chS: 0, nrS: 0, shT: 0, inc: 0, incT: 0, bump: 0, fl: [], py: 300 };
  function k5Reset() {
    k5 = { chS: 0, nrS: 0, shT: 0, inc: 0, incT: 0, bump: 0, fl: [], py: 300 };
    k10P = [];
  }
  const k5ChM = () => Math.max(1, Math.min(K5.CHMAX, k5.chS));
  // --- štít: sebraný je na čas, štít ze startu a z pomocné ruky vydrží do nárazu
  function shGive() {
    if (k5.shT <= 0) shield = (+shield || 0) + 1;
    k5.shT = K5.SHT;
  }
  function shUse() {
    // nejdřív se spotřebuje štít na čas (stejně by vypršel), trvalé zůstávají
    if (k5.shT > 0) k5.shT = 0;
    shield = Math.max(0, (+shield || 0) - 1);
  }
  const shPerm = () => Math.max(0, (+shield || 0) - (k5.shT > 0 ? 1 : 0));
  function k5Step(dt) {
    k5.py = y;
    if (k5.shT > 0) {
      k5.shT -= dt;
      if (k5.shT <= 0) {
        k5.shT = 0;
        shield = Math.max(0, (+shield || 0) - 1);
        ring(PX, y, "#7dd3fc", 28);
      }
    }
    k5.incT = Math.max(0, k5.incT - dt);
    k5.bump = Math.max(0, k5.bump - dt * 4.5);
    for (const f of k5.fl) f.l += dt;
    if (k5.fl.length) k5.fl = k5.fl.filter((f) => f.l < 0.16);
  }
  // --- komín jako plošina: true = dotyk shora (letí nad vrškem nebo na něm stojí), náraz se nepočítá
  function k5Top(o) {
    if (o.k !== "ch" || o.spin || o.bob || Math.abs(Math.sin(o.a)) < 0.99 || Math.abs(PX - o.x) >= K5.HW) return false;
    const top = o.y - o.len / 2,
      sy = top - K5.ST;
    if (y <= sy) return true;
    if (o.on || k5.py <= sy + 2 || y <= top - K5.SIDE) {
      o.on = 1;
      y = sy;
      if (vy > 0) vy = 0;
      return true;
    }
    return false;
  }
  // --- komín a dárek: volá se, dokud je komín pod postavou. true = teď shoď dárek (trefa)
  function k5Chim(o) {
    if (o.x < PX - K5.HW) {
      // komín je za postavou a dárek nespadl: minutí vynuluje násobič
      o.dl = 1;
      if (gifts > 0) k5.chS = 0;
      return false;
    }
    const sy = o.y - o.len / 2 - K5.ST;
    if (gifts <= 0 || y > sy + 6 || y < sy - K5.CHW) return false;
    o.dl = 1;
    k5.chS++;
    return true;
  }
  // --- těsný průlet: přesně ve chvíli, kdy se překážka začne vzdalovat. d = vzdálenost v tomto snímku
  function k5Near(o, d) {
    if (o.done) return;
    if (d > o.min + 2 && o.min < thr(o) + K5.NEARW) {
      o.done = true;
      if (sledT > 0 || o.on) return;
      add(30, "near");
      gAdd(GBV.near * (gadFx("glove") ? GADK.glove : 1), "near");
      N.near++;
      k5.nrS++;
      const qx = o.x + (o.nox || 0),
        qy = o.noy == null ? y : o.noy,
        L = Math.hypot(qx - PX, qy - y) || 1,
        ux = (qx - PX) / L,
        uy = (qy - y) / L,
        m = Math.max(20, (26 + L - (thr(o) - 18)) / 2);
      // K10: místo bílé čárky přes mezeru jen pár jisker v mezeře
      k10Near(PX + ux * m, y + uy * m, GBV.near * (gadFx("glove") ? GADK.glove : 1));
    } else if (o.x < PX - 90) {
      // překážka je pryč a těsně to nebylo: série těsných průletů končí
      o.done = true;
      k5.nrS = 0;
    }
  }
  // --- poslední dárek řady: drobné roztrysknutí v barvách dárků (K10; dřív dva velké kroužky a konfety)
  function k5RowBoom(x, yy) {
    k10Row(x, yy, GBV.row);
  }
  // --- body: přírůstek a poskočení skóre (volá add)
  function k5Add(n, key) {
    if (n <= 0 || st !== "play") return;
    if (key === "gift" || key === "smash") {
      k5.bump = Math.max(k5.bump, 0.3);
      return;
    }
    k5.inc = (k5.incT > 0 ? k5.inc : 0) + n;
    k5.incT = 0.9;
    k5.bump = 1;
  }
  // --- kreslení ve světě (K10; bílá čárka těsného průletu i popisky jsou pryč)
  function k5Draw() {
    k10Draw();
  }
  // ---------- K10: drobné efekty za letu a bonusy ve scénách
  // Těsný průlet: 4 malé jiskry v mezeře u překážky (0,35 s). Celá řada: 6 jisker v barvách dárků.
  // Popisky „+1“ / „+2“ zrušil K11. Při „méně efektů“ nic. Pravidla a počty dárků se nemění.
  const K10 = { SPL: 0.35 };
  const K10GC = ["#F0303A", "#3D8BFF", "#1FBF74", "#FFD21F", "#F0303A", "#3D8BFF"];
  let k10P = [];
  function k10Near(x, yy, n) {
    if (!lowFx) spk(x, yy, 4, { sp: 70, ml: K10.SPL, s: 5.5, dx: 4, dy: 4 });
  }
  function k10Row(x, yy, n) {
    // vějíř nahoru a dozadu: nic neletí dopředu přes překážky
    if (!lowFx) for (let i = 0; i < 6; i++) spk(x, yy - 6, 1, { a: -Math.PI * (0.18 + (0.7 * i) / 5), sp: 150, ml: K10.SPL, s: 6, c: K10GC[i] });
  }
  // K11: popisky „+1“ / „+2“ jsou zrušené (nikdo je nečetl); zůstaly jen jiskry. k10P zůstává prázdné kvůli háčku __t.k10().
  function k10Step() {}
  function k10Draw() {}
  // začátek scény: end = let scénou končí (konec kapitoly, finále) → časované bonusy (magnet, dvojnásobné dárky,
  // saně, sebraný štít na 20 s) skončí; trvalý štít a gadget zůstanou v proměnných, ale ve scéně se nekreslí.
  // Úvod (end = false) je na začátku letu: nic sebraného ještě není, časy stojí a po scéně let pokračuje se vším.
  function k10CsIn(end) {
    if (end) {
      magT = x2T = sledT = 0;
      if (k5.shT > 0) {
        k5.shT = 0;
        shield = Math.max(0, (+shield || 0) - 1);
      }
      invT = 0;
    }
    k10P = [];
    SPK.length = 0;
    FX.rings = [];
  }
  // ve scéně se bonusy kolem Santy nekreslí (bublina štítu, kroužek magnetu, efekty gadgetů)
  const k10Hide = () => csOn();
  // --- kroužek štítu kolem postavy (souřadnice postavy); u trvalého štítu se nekreslí nic navíc
  function k5ShArc() {
    if (k5.shT <= 0) return;
    if (k5.shT < 3 && Math.floor(k5.shT * 6) % 2) return;
    g.strokeStyle = "#e0f2fe";
    g.lineWidth = 4;
    g.lineCap = "round";
    g.beginPath();
    g.arc(0, -4, 50, -Math.PI / 2, -Math.PI / 2 + 6.2832 * (k5.shT / K5.SHT));
    g.stroke();
    g.lineCap = "butt";
  }
  // --- HUD: kroužek kolem ikony štítu (obrazovkové souřadnice, střed ikony)
  function k5ShHud(cx, cy) {
    if (k5.shT <= 0) return;
    g.strokeStyle = AK.nv2;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cy, 17, 0, 7);
    g.stroke();
    if (k5.shT < 3 && Math.floor(k5.shT * 6) % 2) return;
    g.strokeStyle = "#39B8F2";
    g.beginPath();
    g.arc(cx, cy, 17, -Math.PI / 2, -Math.PI / 2 + 6.2832 * (k5.shT / K5.SHT));
    g.stroke();
  }
  // --- HUD: poskočení skóre. Vrací true, když otevřelo g.save() (volající pak zavolá g.restore())
  function k5Bump(x, yy) {
    if (k5.bump <= 0.01) return false;
    const s = 1 + 0.1 * k5.bump;
    g.save();
    g.translate(x, yy - 2 * k5.bump);
    g.scale(s, s);
    g.translate(-x, -yy);
    return true;
  }
  // --- HUD: odznak násobiče komínů hned za počtem dárků a přírůstek „+3“ za ním, o řádek níž počítadlo těsných průletů.
  // R = rozložení z akHud: cy střed řádku dárků, bk měřítko odznaku, gx / xi začátek odznaku / přírůstku,
  // yt účaří přírůstku, x2 začátek počítadla těsných průletů, y2 střed druhého řádku.
  // K40: patří k dárkům (trefený komín v řadě dává víc dárků, postup nemění).
  const k5ChW = () => (k5ChM() > 9 ? 78 : 66); // ×10 a víc: širší odznak
  function k5Hud(R) {
    if (st !== "play") return;
    g.textAlign = "left";
    const m = k5ChM(),
      on = k5.chS >= 2;
    if (on) {
      const mx = m >= K5.CHMAX,
        tx = TXT5.mul + m,
        bw = k5ChW();
      g.save();
      g.translate(R.gx + 33 * R.bk, R.cy);
      g.scale(R.bk, R.bk);
      g.rotate(-0.07);
      akRR(mx ? AK.ydd : AK.rdd, -33, -11, bw, 30, 10);
      akRR(mx ? AK.y : AK.r, -33, -15, bw, 30, 10);
      // komínek
      g.fillStyle = mx ? AK.sh : AK.w;
      g.fillRect(-24, -5, 13, 13);
      g.fillRect(-26.5, -9, 18, 5);
      g.fillStyle = mx ? AK.y : AK.r;
      g.fillRect(-24, -0.5, 13, 1.5);
      g.fillRect(-18.2, -5, 1.5, 4.5);
      g.fillRect(-21, 1, 1.5, 7);
      g.fillRect(-15, 1, 1.5, 7);
      g.font = AKF.b;
      g.fillStyle = mx ? AK.sh : AK.w;
      g.fillText(tx, -6, 7);
      g.restore();
    }
    if (k5.nrS >= 2) {
      const tx = TXT5.mul + k5.nrS,
        w = akNW(AKF.t, tx) + 34,
        x2 = R.x2,
        yy = R.y2 - 10;
      akRR(AK.i3, x2, yy + 2, w, 20, 10);
      akRR(AK.i1, x2, yy, w, 20, 10);
      // letící čárky = těsný průlet
      g.fillStyle = AK.nv;
      g.fillRect(x2 + 8, yy + 5, 12, 2.5);
      g.fillRect(x2 + 12, yy + 9, 12, 2.5);
      g.fillRect(x2 + 8, yy + 13, 9, 2.5);
      g.font = AKF.t;
      g.fillText(tx, x2 + 28, yy + 15);
    }
    if (k5.incT > 0) {
      const up = (0.9 - k5.incT) * 9;
      g.globalAlpha = Math.min(1, k5.incT / 0.3);
      g.font = AKF.i;
      akTxt(TXT5.plus + k5.inc, R.xi, R.yt - up, AK.y, AK.sh, 3);
      g.globalAlpha = 1;
    }
  }
  function hit(ox, oy) {
    // vrací true = konec
    if (boostTo > 0 || tScn || (location.protocol === "file:" && window.__god)) return false;
    if (sledT > 0) {
      add(5, "smash");
      gAdd(GBV.smash, "smash");
      N.smash++;
      if (K6.dead === "lt" || lowFx) spkSmash(ox, oy, SMC[pas] || "#fff");
      spk(ox, oy, 3, { sp: 90, ml: 0.3, s: 5 });
      if (st === "play") slGift(ox, oy);
      return false;
    }
    if (invT > 0) return false;
    k7Hit();
    // K91: štít jde první; bomba se šetří na náraz, který by štít nezachytil (dřív se spotřebovala bomba a štít zůstal)
    if (shield <= 0 && gadHit(ox, oy, 0)) return false;
    if (shield > 0) {
      shUse();
      invT = 1.2;
      juice("hit");
      spk(PX, y, 8, { sp: 150, ml: 0.45, s: 6, c: "#bae6fd" });
      return false;
    }
    if (gadHit(ox, oy, 1)) return false;
    k12Snap();
    // druhá šance: hra se zastaví a nabídne oživení za dárky (k4Rev…)
    if (k4RevOffer()) return false;
    die();
    return true;
  }
  function die() {
    if (!tJump && !yLp()) {
      // pomocná ruka: v roce se nárazy počítají v bloku (K16 yHK), v roce 1 v úseku
      const hk = yMode ? yHK(yHalfAt(pas, t)) : zi;
      hhSet(hk, hh[0] === hk ? hh[1] + 1 : 1);
    }
    st = "dead";
    deadT = 0;
    SFX.play("crash");
    boom(PX, y, "#fbbf24", "#fff", 16);
    {
      let nx = PX - npx,
        ny = y - npy;
      const nl = Math.hypot(nx, ny) || 1;
      nx /= nl;
      ny /= nl;
      dx = 0;
      dvx = nx * 260 - 60;
      dvy = ny * 220 - 240;
      rot = Math.max(-0.3, Math.min(0.35, vy / 1300));
      drot = (nx < 0 ? -1 : 1) * (5 + Math.random() * 4);
    }
    fin();
  }
  let finAt = 0;
  function fin() {
    finAt = performance.now();
    if (MER.on) return void merRec(0); // K35: měřený let se nikam nepočítá
    const sc = score();
    // učitelský záznam hraní (jen učitel): pasáž, čas, dokončeno, dárky, body letu, úroveň vylepšení, banka
    if (GU.teach && !tJump)
      try {
        const L = LS.get("xm-santa-tlog", []);
        L.push([
          yMode ? "Y" : pas + 1,
          Math.round(t),
          passDone || won ? 1 : 0,
          gifts,
          Math.floor(rawP >= 0 ? rawP : pts),
          Object.values(upl).reduce((a, b) => a + b, 0),
          bank,
          Math.round(Date.now() / 1000),
        ]);
        LS.set("xm-santa-tlog", L.slice(-300));
      } catch (e) {}
    // K20: GYW.flight se volá až na konci fin() (souhrn letu die.k7 a dárky die.gEarn už jsou spočítané)
    // K53: t běží v každé kapitole od nuly i v příběhu; bez pas × PEND server od 2. kapitoly lety odmítal (cíl před startem)
    const n8pos = K21.fly ? k21End() : R8.fly ? Math.min(479, r8T()) : pas * PEND + (passDone || won ? PEND : t);
    maxTg();
    fin.pm = maxT;
    if (!yMode && t > maxT) {
      maxT = t;
      LS.set("xm-santa-maxt", maxT);
    }
    // K21: let v Rudém měsíci mění jen rekord týdne a dne, ne postup klasické hry
    if (R8.fly) r8Fin();
    if (K21.fly) k21Fin(sc);
    else if (yMode) {
      if (sc > ybest) {
        ybest = sc;
        LS.set("xm-santa-ybest", ybest);
      }
    } else if (sc > best) {
      best = sc;
      LS.set("xm-santa-best", best);
      hubBest(best);
    }
    if (!yMode && !passDone && !won && dist - NV.dw > (bdp[pas] || 0)) {
      bdp[pas] = dist - NV.dw;
      LS.set("xm-santa-bdp", bdp);
    }
    const k11p = k11Pre();
    die.k7 = k7End();
    die.k11 = k11Mv(k11p, die.k7);
    // K30: odměna za dokončený rok (dřív až v yHomeEnd po fin) je tu, aby šla na server s letem
    const cil = (won ? PENC.domov : 0) + (passDone ? PENC.kap * (pas + 1) : 0) + (yMode && won && !K21.fly ? PENC.rok : 0);
    die.bonus = die.k7.gifts + cil + (GG.goldG || 0);
    die.gEarn = k4Earn();
    bank += die.gEarn + die.bonus;
    LS.set("xm-santa-bank", bank);
    // K30: co hra právě připsala, jde do fronty peněženky (server ověří a připíše; druhá šance se odečte na serveru)
    let rvC = 0;
    for (let i = 0; i < usedRev; i++) rvC += REVC[Math.min(REVC.length - 1, i)];
    die.pen = PEN.flight({
      e: die.gEarn + die.bonus - rvC,
      rm: !!K21.fly,
      ear: { g: die.gEarn, gold: GG.goldG || 0, cil, lvl: die.k7.gifts, lv: (die.k7.lv1 || lvlGet()).lvl, ups: (die.k7.ups || []).length, rev: usedRev },
    });
    lastAdd = Math.floor(rawP >= 0 ? rawP : pts);
    if (!K21.fly) {
      tot += lastAdd;
      LS.set("xm-santa-tot", tot);
    }
    featFin();
    if (GYW) GYW.flight(sc, n8pos);
  }
  function unlock(n) {
    if (n > pasU) {
      pasU = n;
      LS.set("xm-santa-pas", pasU);
    }
    secUnlock(n * 3);
    selSec(secU);
  }
  function goDone() {
    msCheck();
    st = "pdone";
    homeT = 0;
    pdStart();
    obs = [];
    balls = [];
    pus = [];
    drops = [];
    hold = false;
    invT = 0;
    dx = 0;
  }
  function goHome() {
    msCheck();
    k10CsIn(true);
    st = "home";
    homeT = 0;
    HF = true;
    HS.y0 = y;
    HS.sc = 1;
    HS.flip = false;
    HS.fly = true;
    HS.land = false;
    HS.pop = false;
    HS.flash = 0;
    HS.boom = false;
    csHomeStart();
    obs = [];
    balls = [];
    pus = [];
    drops = [];
    prs = [];
    hold = false;
    sledT = 0;
    invT = 0;
    dx = 0;
  }
  // pozadí menu: jen krajina vybrané pasáže, bez zbytků posledního letu
  const menuBg = () => screen === "menu" && ov.style.display !== "none" && st !== "play" && st !== "intro";
  function menuScene() {
    obs = [];
    balls = [];
    pus = [];
    prs = [];
    drops = [];
    PR.on = false;
    rokVzhled(1); // K42/K43: menu je vždycky noční (základní vzhled)
    const p = yPick ? 0 : Math.min(3, pasSel);
    if (zi !== p * 3) {
      zi = p * 3;
      zone = PAS[p].look[0];
      sc = [];
      scEdge = dist * 0.35 - 60;
      fillSc();
    }
  }
  function step(dt) {
    if (menuBg()) menuScene();
    csStep(dt);
    const wn0 = 20 + 120 * fx.fog,
      wind = wn0 + (260 - wn0) * R3.b,
      fl4 = 1 + 0.6 * fx.fog + (3.4 - 0.6 * fx.fog) * R3.b;
    for (const f of flakes) {
      f[1] += f[3] * dt * fl4;
      f[0] -= (st === "play" ? speed() * 0.12 + wind : 20) * dt;
      if (f[1] > VB) {
        f[1] = VT - 4;
        f[0] = Math.random() * VW;
      }
      if (f[0] < -4) f[0] = VW + 4;
    }
    const k = Math.min(1, dt * 0.55);
    const WLc = wl();
    for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) skyC[a][b] += (WLc.sky[a][b] - skyC[a][b]) * k;
    for (const q of ["aur", "fog", "star", "cl", "city", "ice", "storm"]) fx[q] += ((WLc[q] || 0) - fx[q]) * k;
    if (PR.on) prCol();
    fillSc();
    for (const p of parts) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.g == null ? 700 : p.g) * dt;
      p.l -= dt;
    }
    parts = parts.filter((p) => p.l > 0);
    if (lowFx) fxTrim();
    for (const p of pops) {
      p.y -= 40 * dt;
      p.l -= dt;
    }
    pops = pops.filter((p) => p.l > 0);
    k10Step(dt);
    for (const q of toasts) q.l -= dt;
    toasts = toasts.filter((q) => q.l > 0);
    if (storyStep(dt)) return;
    if (st === "ynew") {
      yScene(dt);
      return;
    }
    if (st === "rev") {
      k4RevStep(dt);
      return;
    }
    if (st === "dead") {
      deadT += dt;
      dvy += 1700 * dt;
      dx += dvx * dt;
      y += dvy * dt;
      rot += drot * dt;
      if (y > GROUND - 13) {
        y = GROUND - 13;
        if (dvy > 130) {
          dvy = -dvy * 0.36;
          dvx *= 0.6;
          drot *= 0.55;
          for (let i = 0; i < 8; i++)
            parts.push({
              x: PX + dx + R(-14, 14),
              y: GROUND - 2,
              vx: R(-90, 90),
              vy: R(-150, -40),
              l: R(0.3, 0.6),
              s: 5,
              sh: "o",
              c: "#fff",
              g: 500,
            });
        } else {
          dvy = 0;
          dvx -= dvx * Math.min(1, dt * 2.2);
          drot = 0;
          const tg = Math.round((rot - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2;
          rot += (tg - rot) * Math.min(1, dt * 10);
        }
      }

      if (deadT > 1.5 && ov.style.display === "none") showEnd();
      return;
    }
    if (st === "pdone") {
      featStep(dt);
      storyDone(dt);
      return;
    }
    if (st === "home") {
      homeT += dt;
      const u = Math.min(1, homeT / 1.8),
        v = baseV(t) * (1 - u * u * (3 - 2 * u)) * 0.8;
      dist += v * dt;
      flame += dt;
      for (const p of prs) p.x -= v * dt;
      if (HF) homeFull(dt);
      else if (0) {
        const hx = homeX(),
          tx = hx - PX - 18,
          ty = GROUND - 46;
        if (homeT > 1.2 && !hidden) {
          const k = Math.min(1, dt * 2.6);
          dx += (tx - dx) * k;
          y += (ty - y) * k;
          if (Math.abs(tx - dx) < 6 && Math.abs(ty - y) < 6 && homeT > 2.4) hidden = true;
        }
        if (hidden) homeT = Math.max(homeT, 2.6);
      }
      if (homeT > (HF ? HT.end : 4.4) && !won) {
        won = true;
        if (!yMode) {
          scN = 12;
          secP0 = pts;
          hhSet(11, 0);
        }
        unlock(4);
        yHomeEnd();
      }
      return;
    }
    if (st !== "play" || paused) return;
    const wt = nvWait() || LT.frz; // K45: před „Drž“ a „Pusť“ se let nepočítá; K61: ani ve vlně blesků (postup stojí, krajina letí)
    msCheck(wt ? 0 : dt);
    dt = nvStep(dt);
    const bk = boostTo > 0 ? boostK : 1;
    if (boostTo > 0) {
      nextObs = dist + 700;
      nextPU = t + 2.5;
      nextBall = t + 3;
      obs = [];
      balls = [];
      prs = [];
    }
    if (!wt) t += dt * bk;
    const v = speed();
    dist += v * dt * bk;
    if (wt) NV.dw += v * dt * bk;
    else if (K84.on) k84Step(); // K84: předletění soupeře
    flame += dt;
    const dp = wt ? 0 : ((v * dt * bk) / 30) * mult();
    pts += dp;
    S.dist += dp;
    if (boostTo > 0 && t >= boostTo) {
      boostTo = 0;
      invT = 1.6;
      nextObs = dist + 420;
    }
    magT = Math.max(0, magT - dt);
    x2T = Math.max(0, x2T - dt);
    invT = Math.max(0, invT - dt);
    k15RevStep(dt);
    k5Step(dt);
    k13Step(dt);
    if (sledT > 0) {
      sledT -= dt;
      if (sledT <= 0) {
        sledT = 0;
        invT = 1.5;
        slOut();
      }
    }
    const ci = zoneAt(t);
    if (pas * 3 + ci !== zi) {
      zi = pas * 3 + ci;
      zone = PAS[pas].look[ci];
      zoneT = 3;
      // K16: v roce 2+ úseky nejsou (žádná hláška); záchytné body bloků řeší yCkpt
      if (!yMode) secCross(zi);
      if (!yLp()) gadChap(); // K82: v Rudém měsíci (úsek 10 s) působí gadgety jen na začátku kapitoly (yNextPas, k21Round), tedy po 30 s
      k6Sec();
    }
    if (MER.on && merStep()) return; // K35: konec měřeného bloku
    // K27: záchytný bod v polovině kapitoly (rok 2)
    yHalfStep();
    gadStep(dt, v);
    featStep(dt);
    zoneT = Math.max(0, zoneT - dt);
    prStep(dt * bk, v);
    if (k6Step(dt, v)) return;
    if (t >= PE()) {
      if (yLp() && pas === 3) {
        if (R8.fly) r8Round();
        else k21Round();
        return;
      }
      if (yMode && pas < 3) {
        yNextPas();
        return;
      }
      if (pas < 3) goDone();
      else goHome();
      return;
    }
    vy += (hold ? -1850 : 1600 * k4Fall()) * dt;
    vy = Math.max(-520, Math.min(610, vy));
    y += vy * dt;
    if (y > GROUND - 18) {
      y = GROUND - 18;
      vy = 0;
    }
    if (y < CEIL + 16) {
      y = CEIL + 16;
      vy = 0;
    }
    // K21: na zemi (běží po sněhu) klidná letová póza, ne vyděšená padací; padá jen ve vzduchu bez tahu
    K17.pu += ((hold || y >= GROUND - 19 ? 1 : 0) - K17.pu) * Math.min(1, dt / 0.12);
    K17.gr += ((y >= GROUND - 19 && !hold ? 1 : 0) - K17.gr) * Math.min(1, dt / 0.1);
    k17Wing(dt);
    nvHover(dt);
    if (hold && rnd() < 0.6) trail();
    if (hold && sledT <= 0) {
      const pk = sel.rocket,
        q = rnd();
      if (pk === "sack" && q < 0.13)
        parts.push({
          x: PX - 26,
          y: y + 16,
          vx: R(-120, -40),
          vy: R(40, 140),
          l: R(0.6, 1),
          s: 10,
          sh: "p",
          c: ["#ef4444", "#22c55e", "#3b82f6"][Math.floor(rnd() * 3)],
        });
      else if (pk === "soda" && q < 0.5) parts.push(mkTrail("bub", PX - 26, y + 26));
      else if ((pk === "bat" || pk === "angel") && q < 0.06)
        parts.push({
          x: PX - 40,
          y: y - 8,
          vx: R(-140, -60),
          vy: R(-20, 60),
          l: R(0.6, 1),
          s: 9,
          sh: "f",
          g: 90,
          c: pk === "bat" ? "#6d28d9" : "#f8fafc",
        });
      else if (pk === "ufo" && q < 0.2)
        parts.push({ x: PX, y: y + 40, vx: 0, vy: 160, l: 0.45, s: R(16, 30), sh: "b", g: 0, c: "#22d3ee" });
      else if (pk === "ext" && q < 0.55)
        parts.push({
          x: PX - 22 + R(-4, 4),
          y: y + 40,
          vx: R(-160, -80),
          vy: R(60, 160),
          l: R(0.35, 0.6),
          s: R(8, 15),
          sh: "o",
          g: -40,
          c: "rgba(248,250,252,.85)",
        });
      else if (pk === "duck" && q < 0.15)
        parts.push({ x: PX - 30, y: y + 36, vx: R(-140, -60), vy: R(20, 90), l: R(0.5, 0.8), s: R(6, 11), sh: "b", g: -60, c: "#bae6fd" });
      else k17Fx(pk, PX, y);
    }
    if (dist > nextObs && !storyCalm() && !prHold()) spawn();
    if (t > nextPU && !storyCalm()) spawnPU();
    for (const o of obs) {
      o.x -= v * dt;
      o.a += o.spin * dt;
      if (o.bob) o.y = o.y0 + Math.sin(t * 2.2 + o.ph) * o.bob;
      if (o.k === "ch" && !o.dl && !o.brk && o.x < PX + K5.HW) {
        if (k5Chim(o)) {
          const sk = sel.rocket === "sack" && sledT <= 0;
          drops.push({ o, sx: PX - o.x - (sk ? 26 : 0), sy: y + (sk ? -16 : 12), u: 0, c: Math.floor(rnd() * 3), sk, z: zi, m: k5ChM() });
          if (sk)
            for (let i = 0; i < 5; i++)
              parts.push({
                x: PX - 26,
                y: y - 18,
                vx: R(-90, 90),
                vy: R(-240, -90),
                l: R(0.4, 0.7),
                s: 8,
                sh: "p",
                g: 600,
                c: ["#ef4444", "#22c55e", "#3b82f6"][i % 3],
              });
        }
      }
      if (o.gone || o.brk) continue;
      const d = segDist(PX, y, o);
      if (d < o.min) {
        o.min = d;
        o.nox = segDist.x - o.x;
        o.noy = segDist.y;
      }
      if (!k5Top(o) && (d < thr(o) + (sledT > 0 ? 22 : 0) || (sledT > 0 && slReach(o)))) {
        npx = segDist.x;
        npy = segDist.y;
        k12K = o;
        if (hit(o.x, o.y)) return;
        if (!k15Ghost()) slHit(o);
        continue;
      }
      k5Near(o, d);
    }
    spkStep(dt, v);
    slStep(dt, v);
    for (const d of drops) {
      d.u += dt / 0.34;
      if (d.u >= 1 && !d.done) {
        d.done = 1;
        const tp = d.o.y - d.o.len / 2 - 8;
        add(dV() * (d.m || 1), "del");
        gAdd(GBV.del * (gadFx("star") ? GADK.star : 1) * (d.m || 1), "del");
        N.del++;
        juice("del", d.o.x, tp);
        spkDel(d.o.x, tp);
      }
    }
    drops = drops.filter((d) => !d.done);
    obs = obs.filter((o) => o.x > -200 && !o.gone);
    for (const p of prs) {
      p.x -= v * dt;
      const d = Math.hypot(p.x - PX, p.y - y);
      if ((magT > 0 || sledT > 0) && d < (sledT > 0 ? 300 : 230) && d > 1) {
        const a = (v + 640) * dt;
        p.x += ((PX - p.x) / d) * a;
        p.y += ((y - p.y) / d) * a;
      }
      if (!p.got && d < 40) {
        p.got = 1;
        gifts++;
        v92Gift(p); // K92: výzva „všechny dárky v úseku“
        add(gV(), "gift");
        k4Gift();
        if (x2T > 0) k4X2(); // K101: 2× zdvojnásobí i cennější dárek (dřív jen + 1)
        k5Add(1, "gift");
        juice("gift", p.x, p.y);
        spkGift(p.x, p.y);
        if (p.gold) goldGot(p);
        const r = rows[p.r];
        if (r) {
          r.got++;
          if (r.got === r.n && !r.dead) {
            add(Math.round(r.n * gV()), "row");
            gAdd(GBV.row, "row");
            N.row++;
            k5RowBoom(p.x, p.y);
          }
        }
      } else if (p.x < -30 && !p.got) {
        juice("miss");
        const r = rows[p.r];
        if (r) r.dead = true;
      }
    }
    prs = prs.filter((p) => p.x > -40 && !p.got);
    for (const u of pus) {
      u.x -= v * dt;
      if (Math.hypot(u.x - PX, u.y - y) < 44) {
        u.got = 1;
        if (u.k === "mag") magT = magD();
        else if (u.k === "x2") x2T = x2D();
        else if (u.k === "sled") {
          sledT = sledD();
          invT = 0;
        } else shGive();
        K4S.nb = (K4S.nb || 0) + 1;
        N.pu++;
        juice("pu", u.x, u.y, u.k);
        spk(u.x, u.y, 6, { sp: 110, ml: 0.4, s: 6 });
      }
    }
    pus = pus.filter((u) => u.x > -50 && !u.got);
    if (t > nextBall && !storyCalm() && !prHoldBall() && k6BallOk()) {
      const f0 = pas === 0;
      balls.push({ w: f0 ? 1.5 : 1.1, y, x: VW + 30, fired: false });
      // K16: v roce les jako 3. úsek roku 1 (čas yTe), koule podle hustoty roku (yDnK)
      nextBall = t + (pas === 0 ? (Math.max(3.2, R(6, 10) - (yMode ? yTe(t) : t) * 0.03) * DF.bl[0] * 1.35 * (yMode ? (K21.fly ? rmE("bl") : 1) : e57("bl"))) / (yMode ? yDnK() : 1) : (dfv("bl") * R(0.8, 1.25)) / (yMode ? yDnK() : 1));
    }
    for (const b of balls) {
      if (!b.fired) {
        b.w -= dt;
        if (b.w > 0.35) b.y += (y - b.y) * Math.min(1, dt * 4);
        if (b.w <= 0) b.fired = true;
      } else {
        b.x -= (v + 520) * dt;
        if (!b.gone && (Math.hypot(b.x - PX, b.y - y) < 30 + (sledT > 0 ? 20 : 0) || (sledT > 0 && b.x > PX && b.x < PX + SLK.D1 + 50 && Math.abs(b.y - y) < 46))) {
          npx = PX + 30;
          npy = y + 8;
          k12K = "ball";
          if (hit(b.x, b.y)) {
            dvx = -430;
            dvy = -230;
            drot = -9;
            return;
          }
          slHitBall(b);
          b.gone = true;
        }
      }
    }
    balls = balls.filter((b) => b.x > -60 && !b.gone);
  }
  function shp(c, p, s2) {
    if (k17Shp(c, p, s2)) return 1;
    const sh = p.sh,
      rt = (p.r || 0) + flame * 6;
    if (sh === "z") {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(rt);
      c.fillStyle = "#fbbf24";
      c.beginPath();
      c.moveTo(0, -s2 * 0.6);
      c.lineTo(s2 * 0.55, s2 * 0.5);
      c.lineTo(-s2 * 0.55, s2 * 0.5);
      c.fill();
      c.fillStyle = "#d97706";
      c.fillRect(-s2 * 0.6, s2 * 0.4, s2 * 1.2, s2 * 0.22);
      c.fillStyle = "#dc2626";
      c.beginPath();
      c.arc(0, 0, s2 * 0.13, 0, 7);
      c.arc(s2 * 0.18, s2 * 0.28, s2 * 0.11, 0, 7);
      c.arc(-s2 * 0.2, s2 * 0.26, s2 * 0.11, 0, 7);
      c.fill();
      c.restore();
      return 1;
    }
    if (sh === "n") {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(rt);
      c.strokeStyle = "#fde047";
      c.lineWidth = s2 * 0.32;
      c.lineCap = "round";
      c.beginPath();
      c.arc(0, -s2 * 0.35, s2 * 0.7, 0.5, 2.6);
      c.stroke();
      c.fillStyle = "#78350f";
      c.beginPath();
      c.arc(Math.cos(0.5) * s2 * 0.7, -s2 * 0.35 + Math.sin(0.5) * s2 * 0.7, s2 * 0.12, 0, 7);
      c.fill();
      c.restore();
      return 1;
    }
    if (sh === "m") {
      const sq = Math.abs(Math.cos(rt * 1.3));
      c.fillStyle = "#b45309";
      c.beginPath();
      c.ellipse(p.x, p.y, s2 * 0.55 * sq + 0.6, s2 * 0.55, 0, 0, 7);
      c.fill();
      c.fillStyle = "#fbbf24";
      c.beginPath();
      c.ellipse(p.x, p.y, s2 * 0.45 * sq + 0.4, s2 * 0.45, 0, 0, 7);
      c.fill();
      if (sq > 0.5) {
        c.fillStyle = "#fef3c7";
        c.fillRect(p.x - s2 * 0.08, p.y - s2 * 0.25, s2 * 0.16, s2 * 0.5);
      }
      return 1;
    }
    return 0;
  }
  const RB = ["#ef4444", "#f97316", "#fde047", "#22c55e", "#3b82f6", "#a855f7"];
  function mkTrail(k, x, yy) {
    const b = { x, y: yy, vx: R(-160, -60), vy: R(80, 200), l: R(0.2, 0.45), s: 6 },
      q = rnd(),
      P = (a) => a[Math.floor(rnd() * a.length)];
    if (k === "snow") {
      b.sh = q < 0.18 ? "*" : "o";
      b.c = q < 0.75 ? "#fff" : "#e0f2fe";
      b.s = b.sh === "*" ? R(3.5, 5) : R(3, 7.5);
      b.l = R(0.5, 1);
      b.vx = R(-150, -70);
      b.vy = R(20, 110);
      b.g = R(30, 90);
    } else if (k === "stars") {
      if (q < 0.28) {
        b.sh = "o";
        b.c = "#fff";
        b.s = R(2, 3.5);
        b.l = R(0.25, 0.5);
        b.vx = R(-200, -100);
      } else {
        b.sh = "*";
        b.c = P(["#FFD21F", "#fff7c2", "#FFD21F", "#FFD21F"]);
        b.s = R(5.5, 10);
        b.l = R(0.4, 0.85);
      }
      b.g = R(90, 220);
    } else if (k === "rainbow") {
      b.c = RB[Math.floor(flame * 14) % 6];
      b.sh = "o";
      b.s = R(8, 11.5);
      b.l = R(0.45, 0.75);
      b.vx = R(-135, -95);
      b.vy = R(25, 65);
      b.g = 35;
    } else if (k === "bub") {
      b.c = P(["#bae6fd", "#a5f3fc", "#e0f2fe"]);
      b.sh = q < 0.15 ? "o" : "b";
      b.s = b.sh === "o" ? R(2.5, 4) : 5 + rnd() * rnd() * 12;
      b.l = R(0.6, 1.1);
      b.vx = R(-150, -60);
      b.vy = R(-30, 50);
      b.g = R(-140, -70);
    } else if (k === "ice") {
      b.sh = q < 0.2 ? "*" : "o";
      b.c = b.sh === "*" ? "#f0f9ff" : P(["#67e8f9", "#a5f3fc", "#e0f2fe", "#cffafe", "#22d3ee"]);
      b.s = b.sh === "*" ? R(4, 6) : R(4.5, 9);
      b.l = R(0.3, 0.6);
      b.g = R(60, 180);
    } else if (k === "conf") {
      b.c = P(["#F0303A", "#FF8A1F", "#FFD21F", "#1FBF74", "#3D8BFF", "#a855f7", "#ec4899", "#22d3ee"]);
      b.sh = q < 0.5 ? "f" : "";
      b.s = b.sh ? R(7, 11) : R(4, 6.5);
      b.l = R(0.5, 1);
      b.g = R(180, 300);
      b.vy = R(-80, 60);
    } else if (k === "pizza" || k === "banana") {
      b.c = k === "pizza" ? "#FFD21F" : "#FFD21F";
      b.sh = k === "pizza" ? "z" : "n";
      b.s = R(10, 15.5);
      b.l = R(0.55, 0.95);
      b.g = R(360, 460);
      b.vx = R(-170, -70);
      b.vy = R(-90, 40);
      b.r = R(0, 6.3);
    } else if (k === "gold") {
      if (q < 0.18) {
        b.sh = "*";
        b.c = P(["#fff7c2", "#FFD21F"]);
        b.s = R(3, 5);
        b.l = R(0.25, 0.5);
        b.g = 80;
      } else {
        b.c = "#FFD21F";
        b.sh = "m";
        b.s = R(7.5, 11.5);
        b.l = R(0.5, 0.9);
        b.g = R(460, 580);
        b.vy = R(-150, 0);
        b.r = R(0, 6.3);
      }
    } else {
      // K17: jiskry v barvách postavy (K17.fp = plamen ladění, K17.pa = paleta postavy); stejný počet volání náhody
      const F = K17.fp || TONE.warm.fl,
        A2 = (K17.pa || [0, "#FFD21F"])[1];
      b.sh = q < 0.12 ? "" : "o";
      b.c = q < 0.12 ? F[3] : P([F[2], F[2], A2 === "#FFFFFF" ? F[2] : A2, F[1], F[1], F[0]]);
      b.s = q < 0.12 ? R(2, 3) : R(4, 8);
      b.l = R(0.18, 0.5);
      b.g = R(200, 420);
      if (q < 0.12) b.vx = R(-240, -140);
    }
    return b;
  }
  function trail() {
    const pk = sel.rocket,
      fl = pk === "rk" || pk === "tanks" || (K17P[pk] === 1 && pk !== "prop");
    // K92: pohon bez plamene jiskry nedělá, ale náhodu hry spotřebuje stejně jako pohon s plamenem (stejná trať s každým pohonem)
    // K95: stopa určuje, co létá, pohon jak: křídla mají místo stopy poryv větru (k95Vitr), Bez stopy nic
    if ((sel.trail === "fire" && !fl) || sel.trail === "none" || K96W[pk]) return void mkTrail("fire", 0, 0);
    const o = {
      rk: [-26, 22],
      tanks: [-28, 22],
      sack: [-26, 18],
      soda: [-26, 26],
      prop: [-22, 10],
      bat: [-40, -4],
      angel: [-40, -4],
      ufo: [0, 40],
      cloud: [-24, 26],
      ext: [-24, 40],
      chair: [-50, 12],
      duck: [-34, 34],
      jet: [-24, 27],
      twin: [-27, 22],
      wing: [-26, 20],
      star: [-29, 21],
      comet: [-27, 27],
    }[pk] || (K59.at(pk) || {}).at || [-26, 22];
    // K17: náhoda hry se spotřebuje vždy stejně (jako u jisker); jiné stopy berou vlastní náhodu kosmetiky K17.cs
    const L = loadout();
    K17.fp = k92Tone(L).fl;
    K17.pa = k92Pal(L);
    const b = mkTrail("fire", PX + o[0], y + o[1]);
    if (sel.trail === "fire") return void k95Dej(parts, pk, () => b, PX, y);
    const sd = seed;
    seed = K17.cs;
    try {
      k95Dej(parts, pk, () => k17Trail(sel.trail, b.x, b.y, L), PX, y);
    } finally {
      K17.cs = seed;
      seed = sd;
    }
  }
  function gi() {
    return '<svg class="gi" viewBox="0 0 20 20"><rect x="2" y="7" width="16" height="11" rx="2" fill="#ef4444"/><rect x="8.5" y="7" width="3" height="11" fill="#fde68a"/><circle cx="7.5" cy="5" r="2.6" fill="#fde68a"/><circle cx="12.5" cy="5" r="2.6" fill="#fde68a"/></svg>';
  }
