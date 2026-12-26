  // ---------- Rozmístění s řádem (jako u Jetpack Joyride): skupina překážek + řada dárků,
  // která vede bezpečnou mezerou. Dárky ani bonusy nikdy neleží v překážce.
  let laneY = 300;
  function obBlocks(o, x, yy, m) {
    // je bod (x,yy) v dosahu překážky o (s rezervou m)? počítá i s otáčením a houpáním
    if (o.mg) return Math.abs(x - o.x) < thr(o) + m && Math.abs(yy - o.mg.gc0) > o.mg.gh / 2 - o.mg.amp - thr(o) - m;
    if (o.spin) return Math.hypot(x - o.x, yy - o.y) < o.len / 2 + thr(o) + m;
    if (o.bob) {
      for (let k = -1; k <= 1; k++) {
        const oy = o.y0 + k * o.bob;
        if (segDistAt(x, yy, o, oy) < thr(o) + m) return true;
      }
      return false;
    }
    return segDistAt(x, yy, o, o.y) < thr(o) + m;
  }
  function segDistAt(px, py, o, oy) {
    const dx = (Math.cos(o.a) * o.len) / 2,
      dy = (Math.sin(o.a) * o.len) / 2,
      x1 = o.x - dx,
      y1 = oy - dy,
      vx = 2 * dx,
      vy2 = 2 * dy;
    let u = ((px - x1) * vx + (py - y1) * vy2) / (vx * vx + vy2 * vy2 || 1);
    u = Math.max(0, Math.min(1, u));
    return Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy2));
  }
  function safeY(group, x, pref, m) {
    // nejbližší volná výška k pref v místě x (přes celou šířku skupiny)
    let best = null,
      bd = 1e9;
    for (let yy = CEIL + 34; yy <= GROUND - 34; yy += 8) {
      let ok = true;
      for (const o of group) {
        const hx = Math.abs(Math.cos(o.a) * o.len) / 2 + 30;
        for (let k = -hx; k <= hx && ok; k += 15) if (obBlocks(o, o.x + k, yy, m)) ok = false;
        if (!ok) break;
      }
      if (ok) {
        const d = Math.abs(yy - pref) + Math.abs(yy - 260) * 0.15;
        if (d < bd) {
          bd = d;
          best = yy;
        }
      }
    }
    return best;
  }
  function mkObstacle(x, kindForce) {
    const ch = pas,
      maxL = dfv("mL"),
      zw = [
        [0.28, 0.5],
        [0.5, 0.62],
        [0.26, 0.42],
        [0.22, 0.6],
        [0.42, 0.6],
        [0.24, 0.46],
        [0.3, 0.52],
      ][zone] || [0.3, 0.55],
      kind = kindForce != null ? kindForce : rnd();
    let o;
    if (kind < zw[0]) {
      const h = R(120, maxL + 10);
      o = { k: "ch", x, y: GROUND - h / 2, len: h, a: Math.PI / 2, spin: 0 };
    } else if (kind < zw[1]) {
      const h = R(110, maxL);
      o = { k: "ic", x, y: CEIL - 10 + h / 2, len: h, a: Math.PI / 2, spin: 0 };
    } else {
      const len = R(130, maxL);
      let a = rnd() < 0.3 ? 0 : rnd() < 0.45 ? Math.PI / 2 : (rnd() < 0.5 ? 1 : -1) * R(0.5, 1.05);
      const spin = (pas > 0 || t > 50) && rnd() < dfv("sp") ? (rnd() < 0.5 ? 1 : -1) * R(0.7, 1.2) : 0;
      const hy = (Math.abs(Math.sin(a)) * len) / 2;
      o = { k: "cc", x, y: spin ? R(CEIL + len / 2 + 10, GROUND - len / 2 - 10) : R(CEIL + hy + 30, GROUND - hy - 30), len, a, spin };
      if (!spin && (pas > 0 || t > 60) && rnd() < dfv("bb")) {
        o.bob = R(40, 75);
        o.ph = R(0, 6);
        o.y0 = Math.max(CEIL + o.len / 2 + o.bob, Math.min(GROUND - o.len / 2 - o.bob, o.y));
      }
    }
    o.min = 999;
    return o;
  }
  function giftRow(pts2, group) {
    // pts2 = [[x,y],…]; vynechá body v dosahu překážek; řada s >=3 dárky
    const ok = pts2.filter(([x, yy]) => !obs.concat(group).some((o) => obBlocks(o, x, yy, 20)));
    if (ok.length < 3) return;
    const id = ++rowId;
    rows[id] = { n: ok.length, got: 0, dead: false };
    for (const [x, yy] of ok) prs.push({ x, y: Math.max(CEIL + 24, Math.min(GROUND - 24, yy)), c: Math.floor(rnd() * 3), r: id, z: zi });
  }
  // dárek nikdy v překážce: řada skončí před překážkou a zbytek řady se nevytvoří
  const giftBad = (x, yy) => obs.some((o) => Math.abs(o.x - x) < o.len / 2 + 60 && obBlocks(o, x, yy, 18)) || lcBad(x, yy, 18);
  function giftFix(o) {
    // nová překážka: dárky řady od prvního zasaženého dál zmizí
    const cut = {};
    for (const p of prs)
      if (!p.got && p.r && Math.abs(p.x - o.x) < o.len / 2 + 60 && obBlocks(o, p.x, p.y, 18)) cut[p.r] = Math.min(cut[p.r] ?? 1e9, p.x);
    if (!Object.keys(cut).length) return;
    prs = prs.filter((p) => p.got || !(p.r in cut) || p.x < cut[p.r]);
    for (const id in cut) {
      const r = rows[id];
      if (r) r.n = prs.filter((p) => p.r == id).length;
    }
  }
  // >>> K42 ROK 3 – PRAVIDLO: MÍCHÁNÍ PŘEKÁŽEK. Část skupin (p po kapitolách) se NAHRADÍ překážkou z jiné kapitoly, počet se nemění.
  // T[kapitola] = [váha, druh, odkud]: "" = komín / visící / trám ve vzhledu a s pohybem (točení, houpání) své kapitoly (o.pz),
  // "lc" = světelný řetěz, "mg" = ledová brána. K = hodnoty, které si cizí překážka bere ze své kapitoly (ydv).
  const R3M = {
    fz: -1,
    p: [0.3, 0.3, 0.3, 0.3],
    K: { sp: 1, bb: 1, lc2: 1, lcW: 1, lcL: 1, mgH: 1, mgA: 1, mgW: 1 },
    T: [
      [[6, "", 1], [3, "lc", 1]],
      [[3, "", 0], [4, "", 2], [2, "mg", 3]],
      [[4, "", 1], [3, "", 3], [2, "mg", 3]],
      [[6, "", 2], [2, "", 1], [1, "lc", 1]],
    ],
  };
  const r3Is = () => yMode && (K21.fly ? K21.k >= 3 : yFl === 3); // K60: v Rudém měsíci od kola 3
  function r3Mix(x) {
    R3M.fz = -1;
    if (!r3Is()) return -1;
    const h = prPas(x); // kapitola, na jejímž území překážka stojí (K32)
    if (rnd() >= R3M.p[h]) return -1;
    const L = R3M.T[h];
    let r = rnd() * L.reduce((a, q) => a + q[0], 0),
      i = 0;
    while (i < L.length - 1 && (r -= L[i][0]) >= 0) i++;
    // řetěz a brána mají stejná pravidla jako doma (nejvýš dvě hrozby, ne přes hranici kapitol); jinak první běžný druh
    if (L[i][1] && (!k6Can(L[i][1]) || prNoK6(x))) i = 0;
    const [, k, z] = L[i];
    R3M.fz = z;
    if (!k) return z;
    if (k === "lc") lcSpawn(x, false);
    else mgSpawn(x, false);
    R3M.fz = -1;
    return -2;
  }
  // <<< K42 pravidlo
  function spawn() {
    const x = VW + 140,
      ch = pas,
      maxL = dfv("mL"),
      zw = [
        [0.28, 0.5],
        [0.5, 0.62],
        [0.26, 0.42],
        [0.22, 0.6],
        [0.42, 0.6],
        [0.24, 0.46],
        [0.3, 0.52],
      ][zone];
    if (nvSpawn(x)) return;
    const r3z = r3Mix(x); // K42: rok 3 – cizí překážka místo běžné (−2 = už vznikla, −1 = běžná, jinak její kapitola)
    if (r3z === -2 || (r3z < 0 && k6Spawn(x))) return;
    // k6f = nová mechanika úseku vynucená samostatně (po chvíli klidu), viz k6Spawn
    const k6f = K6.force,
      kind = k6f === "spin" ? 0.99 : rnd() * (K21.fly ? zw[1] + (1 - zw[1]) * rmE("cc") : forest1() ? zw[1] : 1); // K82: volných trámů přibývá s časem letu
    K6.force = "";
    let o;
    if (kind < zw[0]) {
      const h = R(Math.min(120, maxL - 10), maxL + 10);
      o = { k: "ch", x, y: GROUND - h / 2, len: h, a: Math.PI / 2, spin: 0 };
    } else if (kind < zw[1]) {
      const h = R(Math.min(110, maxL - 10), maxL);
      o = { k: "ic", x, y: CEIL - 10 + h / 2, len: h, a: Math.PI / 2, spin: 0 };
    } else {
      const len = R(Math.min(130, maxL - 10), k6f === "spin" ? Math.min(maxL, 190) : maxL);
      let a = rnd() < 0.3 ? 0 : rnd() < 0.45 ? Math.PI / 2 : (rnd() < 0.5 ? 1 : -1) * R(0.5, 1.05);
      const spin = k6Spin(k6f);
      const hy = (Math.abs(Math.sin(a)) * len) / 2;
      o = { k: "cc", x, y: spin ? R(CEIL + len / 2 + 10, GROUND - len / 2 - 10) : R(CEIL + hy + 30, GROUND - hy - 30), len, a, spin };
    }
    if (o.k === "cc" && !o.spin && (pas > 0 || (yMode && t > 60)) && (K6.due === "bob" || rnd() < dfv("bb")) && k6Can("bob")) {
      if (K6.due === "bob") K6.due = "";
      o.bob = R(40, 75);
      o.ph = R(0, 6);
      o.y0 = Math.max(CEIL + o.len / 2 + o.bob, Math.min(GROUND - o.len / 2 - o.bob, o.y));
    }
    o.min = 999;
    R3M.fz = -1;
    if (r3z >= 0) o.pz = r3z;
    if (o.k === "ic") ckSet(o);
    obs.push(o);
    nvTag(o);
    giftFix(o);
    let gated = false;
    if (o.k === "ch" && rnd() < dfv("gate")) {
      gated = true;
      const gh = FS[ch].gh ? dfv("gh") : DF.gh[ch] + (yMode ? (K21.fly ? rmE("gh") : 0) : e57("gh")), // K57, K82
        h = GROUND - (o.y - o.len / 2) - CEIL + 10 - gh;
      if (h > 60) {
        const o2 = { k: "ic", x, y: CEIL - 10 + h / 2, len: h, a: Math.PI / 2, spin: 0, min: 999 };
        if (r3z >= 0) o2.pz = r3z;
        ckSet(o2);
        obs.push(o2);
        giftFix(o2);
      }
    }
    const n = 5 + Math.floor(rnd() * 4),
      gyI = yMode ? 0 : e57("gy"), // K57: v lese roku 1 dárky nelákají ke kraji
      gy = R(CEIL + 50 + gyI, GROUND - 50 - gyI),
      amp = R(-70, 70),
      vNow = baseV(t),
      // férovost: po překážce u země a pak u stropu (nebo naopak) je potřeba čas na přelet
      turn = (lastK === "ch" && o.k === "ic") || (lastK === "ic" && o.k === "ch") ? (DF.turn * (lastLen + o.len)) / 300 : 0,
      gap = vNow * (dfv("gT") + turn + (gated ? 0.15 : 0) + (k6f ? K6.calm : 0)),
      id = ++rowId;
    rows[id] = { n, got: 0, dead: false };
    laneY = gy;
    for (let i = 0; i < n; i++) {
      const yy = Math.max(CEIL + 24, Math.min(GROUND - 24, gy + Math.sin((i / (n - 1)) * Math.PI) * amp));
      const gx = x + Math.min(gap * 0.32, 220) + i * 38;
      if (giftBad(gx, yy)) break;
      prs.push({ x: gx, y: yy, c: Math.floor(rnd() * 3), r: id, z: zi });
      rows[id].n = i + 1;
    }
    nextObs = dist + gap + R(0, 0.2 * vNow);
    lastK = o.k;
    lastLen = o.len;
  }
  function spawnPU() {
    const x = VW + 60,
      near = obs.concat(lcSolid()).filter((o) => Math.abs(o.x - x) < 260);
    if (near.some((o) => Math.abs(o.x - x) < 140)) {
      nextPU = t + 0.4;
      return;
    }
    const k13w = K4S.te != null ? K13.GAP - (K4S.ft - K4S.te) : 0;
    if (k13Act() || K4S.cd > 0 || k13w > 0) {
      nextPU = t + Math.max(K4S.cd || 0, k13w, 0) + 0.3;
      return;
    }
    const k = (K4S.lk = k13Kind());
    K4S.ns = (K4S.ns || 0) + 1;
    // bonus leží na dráze (u poslední bezpečné výšky), ne náhodně
    const yy = safeY(near.length ? near : [], x, laneY, 50);
    pus.push({ x, y: yy != null ? yy : laneY, k });
    nextPU = t + k4PuGap();
  }
  function thr(o) {
    return o.k === "ch" ? 34 : o.k === "ic" ? 26 : 24;
  }
  function segDist(px, py, o) {
    const dx = (Math.cos(o.a) * o.len) / 2,
      dy = (Math.sin(o.a) * o.len) / 2,
      x1 = o.x - dx,
      y1 = o.y - dy,
      x2 = o.x + dx,
      y2 = o.y + dy,
      vx = x2 - x1,
      vy2 = y2 - y1;
    let u = ((px - x1) * vx + (py - y1) * vy2) / (vx * vx + vy2 * vy2);
    u = Math.max(0, Math.min(1, u));
    segDist.x = x1 + u * vx;
    segDist.y = y1 + u * vy2;
    return Math.hypot(px - segDist.x, py - segDist.y);
  }
  // =====================================================================================================
  // ---------- KROK 6: NOVÉ HROZBY KAPITOL 2–4 (světelné řetězy, blesky, pohyblivé ledové brány, cedulky)
  // Samostatný blok. Do zbytku hry vedou jen krátká volání: k6Start (start letu), k6Sec (nový úsek),
  // k6Spawn / k6Spin / k6Can (spawn), k6BallOk (koule), k6Step (krok), k6Draw + mgDraw (kreslení ve světě), k6Hud (cedulka).
  // Pravidla: každá nová hrozba má varování aspoň 1 s, nejvýš dvě různé zvláštní hrozby na obrazovce
  // (koule/holub, řetěz, točení, houpání, pohyblivá brána, blesky), nová mechanika v prvním úseku kapitoly samostatně.
  // Všechny texty jsou v TXT6 (později se sloučí do společné tabulky textů).
  const TXT6 = {
    warn: "Pozor",
    lc: ["Blikající řetězy", "Zhasnuté neublíží. Když blikají, rozsvítí se."],
    bob: ["Holubi a houpající se trámy", "Trámy se houpou nahoru a dolů."],
    spin: ["Točící se překážky", "Obleť je obloukem."],
    lt: ["Blesky", "Uhni z varovné čáry, než udeří."],
    mg: ["Pohyblivé ledové brány", "Mezera jezdí nahoru a dolů."],
    wave: "Bouřka! Uhýbej bleskům",
  };
  // calm = chvíle klidu (s) před a po nové mechanice v úseku, kde je samostatně; banT = délka cedulky
  // dead = která nová hrozba ukončila let (jen pro měření botem); due = nová mechanika úseku, která má přijít hned jako první (aby po cedulce nenechala čekat)
  const K6 = { force: "", due: "", dead: "", calm: 0.6, lcN: 0, ban: null, banT: 2.5 };
  // lead = kolik s před příletem k hráči se řetěz rozsvítí; thr = vzdálenost zásahu (jako u trámu)
  const LC = { lead: 0.25, tOn: 0.9, tOff: 0.8, lock: 1, thr: 22, col: ["#F0303A", "#FFD21F", "#1FBF74", "#3D8BFF"], off: ["#4A4470", "#4D4F6C", "#3B5578", "#3F5390"] };
  let lcs = [];
  // Blesky: ph 0 = klid, 1 = příprava (2 s nepřilétají překážky, obloha tmavne), 2 = blesky jdou po sobě
  // thr = polovina zasaženého pásu, strike = jak dlouho blesk pálí, gap = pauza mezi blesky
  // wx = o kolik s je delší varování za každou čáru navíc (K13: dvojité a trojité blesky)
  // K61: vlna = událost, kterou je potřeba přežít. frz = postup stojí (čas kapitoly t, skóre, pruh, rekord vzdálenosti): od chvíle, kdy
  // z obrazu zmizí poslední překážka, do konce vlny. pz / py = o kolik s je delší pauza mezi vlnami proti tabulkám (lw) v rocích
  // a v příběhu (dřív se do ní počítala i sama vlna), kr / ky = klid po přežité vlně (s; v rocích po kapitolách), wr / wy = delší varování, gr / gy = nejmenší pohodlné
  // místo mezi dvěma čarami, dir = kam blesk hráče poslal naposledy (střídá se).
  const LT = { ph: 0, next: 0, n: 0, q: 0, cur: null, dark: 0, thr: 26, strike: 0.38, gap: 0.22, prep: 2, wx: 0.3, frz: false, pz: 13, dir: 0, wy: 0.4, wr: 0, gy: 200, gr: 180, ky: 8, kr: [5, 5, 5.5, 7], py: 14 };
  const k6Solo = () => (yMode ? "" : SOLO6[zi] || "");
  function k6Start() {
    lcs = [];
    K6.dead = "";
    K6.force = "";
    K6.lcN = 0;
    K6.ban = null;
    LT.ph = 0;
    LT.cur = null;
    LT.dark = 0;
    LT.next = 0;
    LT.frz = false;
    LT.dir = 0;
    k15LtStart();
    k6Sec();
  }
  // začátek úseku (start letu nebo hranice za letu): cedulka nové mechaniky, první vlna blesků až po chvíli
  function k6Sec() {
    const k = yMode ? "" : NEW6[zi] || "";
    // cedulka nové mechaniky se ukáže jen jednou za celou dobu (ne při každém letu)
    const seen6 = LS.get("xm-santa-k6seen", {}) || {};
    if (k && tut >= 3 && !boostTo && !seen6[k]) {
      seen6[k] = 1;
      LS.set("xm-santa-k6seen", seen6);
      K6.ban = { k, l: K6.banT, on: false, wt: 0 };
      // první překážka přiletí, až cedulka skoro zmizí (ať ji nezakrývá)
      nextObs = Math.max(nextObs, dist + baseV(t) * 2);
    }
    K6.due = k;
    const nx = t + (k === "lt" ? 5 : R(4, 6.5));
    // K43: v lese a ve městě roku 4 nový úsek pauzu mezi vlnami nezkrátí (jinak by vln bylo moc a bylo by to odpočívadlo)
    // K82: v Rudém měsíci (úsek 10 s) se první vlna plánuje jen na začátku kapitoly
    if (!LT.ph && !(K21.fly && zi % 3)) LT.next = k43On() && pas < 2 && t > 1 && t % PE() > 1 ? Math.max(nx, LT.next) : nx;
  }
  // které zvláštní hrozby jsou právě na obrazovce
  function k6Kinds() {
    const ks = { n: 0 },
      ad = (k) => {
        if (!ks[k]) {
          ks[k] = 1;
          ks.n++;
        }
      };
    if (balls.length) ad("ball");
    if (LT.ph === 2) ad("lt");
    for (const c of lcs) if (c.x > -80) ad("lc");
    for (const o of obs) {
      if (o.x < -60) continue;
      if (o.spin) ad("spin");
      else if (o.bob) ad("bob");
      else if (o.mg) ad("mg");
    }
    return ks;
  }
  // smí teď přibýt hrozba k? (nejvýš dvě různé; nová mechanika úseku vždy sama; při blescích nic)
  function k6Can(k) {
    if (LT.ph) return false;
    if (K6.force && K6.force !== k) return false;
    const ks = k6Kinds(),
      solo = k6Solo();
    if (solo && ((ks[solo] && k !== solo) || (k === solo && ks.n > (ks[solo] ? 1 : 0)))) return false;
    return ks[k] ? ks.n <= 2 : ks.n < 2;
  }
  function k6BallOk() {
    if (k6Can("ball")) return true;
    nextBall = t + 0.4;
    return false;
  }
  // rychlost točení nového trámu (0 = netočí se). f = vynucená mechanika z k6Spawn
  function k6Spin(f) {
    const sg = rnd() < 0.5 ? 1 : -1,
      sv = (yMode ? 0 : dfv("spv")) || 1;
    if (f === "spin") return sg * R(0.7, 1.2) * sv;
    if (k6Solo() === "spin") return 0;
    if (!(pas > 0 || (yMode && t > 50)) || rnd() >= dfv("sp") || !k6Can("spin")) return 0;
    return sg * R(0.7, 1.2) * sv;
  }
  // volá spawn(): vrací true, když místo běžné skupiny vznikla nová hrozba (nebo chvíle klidu před ní)
  function k6Spawn(x) {
    if (pas === 0) return false;
    const solo = k6Solo();
    if (K6.force) {
      const f = K6.force;
      if (f === "spin") return false;
      K6.force = "";
      if (f === "lc") lcSpawn(x, true);
      else mgSpawn(x, true);
      return true;
    }
    const r = rnd(),
      pl = dfv("lc"),
      pm = dfv("mg"),
      ps = solo === "spin" ? dfv("sp") : 0,
      k = K6.due && K6.due === solo ? solo : r < pl ? "lc" : r < pl + pm ? "mg" : r < pl + pm + ps ? "spin" : "";
    if (!k || !k6Can(k)) return false;
    if (solo === k) {
      K6.due = "";
      // nová mechanika samostatně: nejdřív chvíle klidu, pak ona sama (a po ní zase klid)
      K6.force = k;
      nextObs = dist + baseV(t) * K6.calm;
      return true;
    }
    if (k === "spin") return false;
    if (prNoK6(x)) return false; // K32: řetězy a ledové brány jen na území své kapitoly a mimo klid na hranici
    if (k === "lc") lcSpawn(x, false);
    else mgSpawn(x, false);
    return true;
  }
  // řada dárků vodorovně přes bod (x, gy)
  function k6Gifts(x, gy, n) {
    const id = ++rowId;
    let m = 0;
    for (let i = 0; i < n; i++) {
      const gx = x - (n - 1) * 19 + i * 38;
      if (giftBad(gx, gy)) continue;
      prs.push({ x: gx, y: Math.max(CEIL + 24, Math.min(GROUND - 24, gy)), c: Math.floor(rnd() * 3), r: id, z: zi });
      m++;
    }
    if (m) rows[id] = { n: m, got: 0, dead: false };
  }
  // K47: výjimka z „dárek nikdy v překážce“: řada u ledové brány pokračuje i její mezerou. Doplní stojící dárky, které k6Gifts
  // kvůli bráně samé vynechal (kvůli jiné překážce ne). Barva bez rnd(), aby se nezměnila náhoda, a tím trať.
  // Rudý měsíc zůstává beze změny (srovnatelné výsledky).
  function mgRow(x, mg) {
    if (K21.fly) return;
    const id = rowId,
      yy = mg.gc0;
    for (let i = 0; i < 6; i++) {
      const gx = x - 95 + i * 38;
      if (prs.some((q) => q.r === id && Math.abs(q.x - gx) < 1)) continue;
      if (obs.some((o) => o.mg !== mg && Math.abs(o.x - gx) < o.len / 2 + 60 && obBlocks(o, gx, yy, 18)) || lcBad(gx, yy, 18)) continue;
      const j = prs.findIndex((q) => q.r === id && q.x > gx);
      prs.splice(j < 0 ? prs.length : j, 0, { x: gx, y: yy, c: Math.floor(mg.ph * 5 + i) % 3, r: id, z: zi });
      if (rows[id]) rows[id].n++;
      else rows[id] = { n: 1, got: 0, dead: false };
    }
  }
  // ---- SVĚTELNÉ ŘETĚZY: zhasnutý je neškodný, před rozsvícením problikává (varování), rozsvícený zabíjí
  // st: 0 zhasnutý, 1 problikává, 2 svítí. Řetěz pravidelně střídá: svítí (LC.tOn) → zhasnutý (LC.tOff) → problikává
  // (warn, aspoň 1 s) → svítí… Rytmus je načasovaný podle doby do příletu k hráči (lcState), takže je předem dané,
  // v jakém stavu řetěz bude: lit = u hráče svítí (rozbliká se nejpozději warn + LC.lead před ním a už nezhasne),
  // jinak u hráče nesvítí (zhasne LC.lock před ním a už se nerozsvítí). Pravidlo pro hráče: co blízko bliká, to se rozsvítí.
  function lcState(c, tA) {
    const P = c.warn + LC.tOff + LC.tOn;
    c.u = 0;
    if (c.lit) {
      const s2 = tA - LC.lead;
      if (s2 < 0) return 2;
      const m = s2 % P;
      if (m < c.warn) {
        c.u = 1 - m / c.warn;
        return 1;
      }
      return m < c.warn + LC.tOff ? 0 : 2;
    }
    const s2 = tA - LC.lock;
    if (s2 < 0) return 0;
    const m = s2 % P;
    if (m < LC.tOn) return 2;
    if (m < LC.tOn + c.warn) {
      c.u = 1 - (m - LC.tOn) / c.warn;
      return 1;
    }
    return 0;
  }
  const lcMk = (y0, len, a, lit, warn) => ({ k: "lc", x: 0, y: y0, len, a, spin: 0, lit, warn, st: 0, u: 0, v: Math.floor(rnd() * 997), gone: false });
  const lcSolid = () => lcs.filter((c) => c.lit && !c.gone);
  const lcBad = (x, yy, m) => lcs.some((c) => c.lit && !c.gone && Math.abs(c.x - x) < c.len / 2 + 60 && segDistAt(x, yy, c, c.y) < LC.thr + m);
  function lcSpawn(x0, solo) {
    const v = baseV(t),
      warn = Math.max(1, dfv("lcW") || 1.1),
      add = [];
    if (!solo && rnd() < dfv("lc2")) {
      // závěs: dva řetězy nad sebou přes celou výšku, rozsvítí se jen jeden, druhým se proletí
      const mid = R(205, 307),
        up = rnd() < 0.5,
        a0 = CEIL - 4,
        b0 = GROUND + 4;
      add.push(lcMk((a0 + mid - 9) / 2, mid - 9 - a0, Math.PI / 2, up, warn), lcMk((mid + 9 + b0) / 2, b0 - mid - 9, Math.PI / 2, !up, warn));
    } else {
      const len = R(175, dfv("lcL") || 260),
        q = rnd(),
        a = q < 0.45 ? Math.PI / 2 : q < 0.62 ? 0 : (rnd() < 0.5 ? 1 : -1) * R(0.6, 1.0),
        hy = (Math.abs(Math.sin(a)) * len) / 2,
        // v úseku, kde se řetězy učí: dva se rozsvítí, třetí zůstane zhasnutý a dárky vedou skrz něj
        lit = solo ? K6.lcN++ % 3 !== 2 : rnd() < 0.72;
      add.push(lcMk(R(CEIL + hy + 14, GROUND - hy - 14), len, a, lit, warn));
    }
    // varování musí být celé vidět: při vyšší rychlosti řetěz vzniká dál vpravo (u okraje ho hlásí značka)
    const hx = Math.max(...add.map((c) => (Math.abs(Math.cos(c.a)) * c.len) / 2)),
      x = Math.max(x0, PX + hx + v * (warn + LC.lead + 0.1));
    for (const c of add) {
      c.x = x;
      lcs.push(c);
      if (c.lit) giftFix(c);
    }
    const dim = add.find((c) => !c.lit),
      gy = dim ? dim.y : safeY(add, x, laneY, 34);
    if (gy != null) {
      k6Gifts(x, gy, 6);
      laneY = gy;
    }
    nextObs = dist + (x - x0) + hx + v * (dfv("gT") + (solo ? K6.calm : 0.15));
    lastK = "lc";
    lastLen = 0;
  }
  // ---- POHYBLIVÁ LEDOVÁ BRÁNA: dva ledové sloupy (v obs jako typ "ig"), mezera mezi nimi jezdí nahoru a dolů
  const mgGap = (m, tt) => m.gc0 + Math.sin(tt * m.w + m.ph) * m.amp;
  function mgUpd(o, tt) {
    const m = o.mg,
      gc = mgGap(m, tt == null ? t : tt);
    if (o.low) {
      o.len = Math.max(10, GROUND - (gc + m.gh / 2));
      o.y = GROUND - o.len / 2;
    } else {
      o.len = Math.max(10, gc - m.gh / 2 - (CEIL - 10));
      o.y = CEIL - 10 + o.len / 2;
    }
  }
  function mgSpawn(x, solo) {
    const gh = dfv("mgH") || 220,
      amp = dfv("mgA") || 60,
      lo = CEIL + gh / 2 + amp + 14,
      hi = GROUND - gh / 2 - amp - 14,
      mg = { gc0: lo < hi ? R(lo, hi) : (lo + hi) / 2, amp, w: dfv("mgW") || 2, ph: R(0, 6.283), gh };
    for (const low of [1, 0]) {
      const o = { k: "ig", x, y: 0, len: 0, a: Math.PI / 2, spin: 0, min: 999, mg, low };
      mgUpd(o);
      obs.push(o);
      giftFix(o);
    }
    k6Gifts(x, mg.gc0, 6);
    mgRow(x, mg);
    laneY = mg.gc0;
    nextObs = dist + baseV(t) * (dfv("gT") + 0.25 + (solo ? K6.calm : 0));
    lastK = "ig";
    lastLen = 0;
  }
  // K13L zůstává jen kvůli starým nástrojům
  const K13L = { free: 100, d0: 220, d1: 260 };
  // =====================================================================================================
  // ---------- K15: BLESKY SE STUPŇUJÍ POSTUPEM (ne náhodou podle úseku)
  // K61 (24. 12.): každý blesk má dvě nebo tři čáry daleko od sebe (k15LtN, k15Lay). LTK = počítadlo blesků v kapitole příběhu:
  // prvních ltF má vždycky dvě čáry.
  // K15L.free = 2 × výška postavy: postava se blesku dotkne, když je její střed blíž než LT.thr = 26 px od čáry,
  // tedy se k blesku chová jako tělo vysoké 2 × 26 = 52 px → 104 px (kreslený Santa s raketou je ~70 px, s plamenem ~90 px;
  // skutečná průletná výška mezi čarami je tedy aspoň 104 + 52 = 156 px).
  const K15L = { free: 104, edge: 40, Y0: CEIL + 16, Y1: GROUND - 18 };
  let LTK = { pas: -1, s0: 0, p0: -1, n: 0, p: 0, prev: 0, log: [] };
  function k15LtStart() {
    LTK = { pas: -1, s0: zoneAt(t), p0: pas, n: 0, p: 0, prev: 0, log: [] };
  }
  const k15Cap = () => Math.max(1, Math.round(dfv("ltM") || 1));
  // K61: blesk má vždycky aspoň dvě čáry (do K61 1–4 a mohly být natěsno u sebe). Roky a Rudý měsíc: tři čáry s podílem lt3.
  function k15LtN() {
    if (yMode) return rnd() < Math.min(0.45, dfv("lt3") + 0.03 * Math.min(5, yK())) * yLtK() ? 3 : 2;
    const cap = k15Cap(),
      F = Math.round(dfv("ltF") || 3);
    if (LTK.pas !== pas) {
      LTK.pas = pas;
      LTK.n = 0;
    }
    LTK.n++;
    const n = cap > 3 && LTK.n > F && rnd() < 0.4 ? 3 : 2;
    if (LTK.log.length < 200) LTK.log.push([+t.toFixed(1), n, cap]);
    return n;
  }
  // volná místa pro střed postavy mezi pásy zásahu (a stropem / zemí): [[od, do], ...]
  function k15Free(ys) {
    const q = ys.slice().sort((a, b) => a - b),
      out = [];
    let a = K15L.Y0;
    for (const by of q) {
      if (by - LT.thr > a) out.push([a, by - LT.thr]);
      a = Math.max(a, by + LT.thr);
    }
    if (K15L.Y1 > a) out.push([a, K15L.Y1]);
    return out;
  }
  const k15Ok = (ys, lo, hi) => {
    const f = k15Free(ys),
      big = (r) => r[1] - r[0] >= K15L.free - 0.01;
    return ys.every((q) => q >= lo - 0.01 && q <= hi + 0.01) && f.some(big) && f.every((r) => big(r) || ((r[0] === K15L.Y0 || r[1] === K15L.Y1) && r[1] - r[0] >= K15L.edge - 0.01));
  };
  // K61: n čar (2 nebo 3), jedna vždycky vede hráčem (py), takže se musí uhnout. Mezi pásy zásahu i mezi pásem a stropem / zemí je buď
  // nic (čára přímo u kraje), nebo aspoň K15L.free pro střed postavy (u kraje obrazu může zbýt i proužek K15L.edge navíc): žádné dvě čáry těsně u sebe a průletné místo je vždycky.
  // Nejbližší volné místo se střídá: jednou nad hráčem, podruhé pod ním (LT.dir).
  function k15Lay(n, lo, hi, py) {
    const S = 2 * LT.thr + K15L.free;
    let best = null,
      bs = -1e9;
    for (let tr = 0; tr < 80; tr++) {
      const c = [Math.max(lo, Math.min(hi, py + R(-20, 20)))];
      for (let k = 1; k < n; k++) c.push(rnd() < 0.35 ? (rnd() < 0.5 ? lo : hi) : R(lo, hi));
      // u stropu a u země nesmí zbýt neprůletný proužek: čára se přimkne ke kraji, nebo nad ní zbude aspoň K15L.edge
      const e0 = K15L.Y0 + LT.thr + K15L.edge,
        e1 = K15L.Y1 - LT.thr - K15L.edge;
      for (let k = 0; k < n; k++) c[k] = c[k] < e0 ? (c[k] < (lo + e0) / 2 ? lo : e0) : c[k] > e1 ? (c[k] > (hi + e1) / 2 ? hi : e1) : c[k];
      const ys = c.slice().sort((a, b) => a - b);
      if (ys.some((q, i) => i && q - ys[i - 1] < S - 0.01) || !k15Ok(ys, lo, hi)) continue;
      const m = k15Move(ys, py);
      if (!m || !ys.some((q) => Math.abs(q - py) < LT.thr)) continue; // nevede hráčem
      const sc = Math.min(70, Math.abs(m)) + (Math.sign(m) !== LT.dir ? 60 : 0) + rnd() * 25;
      if (n < 3 && !k15Free(ys).some((q) => q[1] - q[0] >= (yMode ? LT.gr : LT.gy))) continue; // aspoň jedno místo pohodlnější
      if (sc > bs) {
        bs = sc;
        best = ys;
      }
    }
    if (!best && n > 2) return k15Lay(2, lo, hi, py); // tři čáry se kolem této výšky nevejdou
    if (!best) best = py < 256 ? [lo, 256] : [256, hi];
    LT.dir = Math.sign(k15Move(best, py)) || LT.dir;
    return best;
  }
  // o kolik se hráč z výšky py musí hnout, aby ho nic nezasáhlo (− nahoru, + dolů, 0 = nemusí)
  function k15Move(ys, py) {
    let m = 0,
      d = 1e9;
    for (const q of k15Free(ys)) {
      if (q[1] - q[0] < K15L.free - 0.01) continue; // proužek u kraje se nepočítá
      const e = Math.max(q[0], Math.min(q[1], py)) - py;
      if (Math.abs(e) < d) {
        d = Math.abs(e);
        m = e;
      }
    }
    return m;
  }
  // kolik blesků má vlna: vždycky aspoň tři, v příběhu dva až tři
  const ltCnt = () => (yMode ? Math.max(3, Math.round(dfv("ltN"))) : t < 2 * CHT ? 2 : 3);
  // ---- BLESKY: vlna přichází sama. 2 s předem přestanou přilétat překážky a obloha potemní, pak jdou 2–4 blesky
  // po sobě: tenká varovná čára (aspoň 1 s), úder přes celou obrazovku. Během vlny nic nepřilétá, ani dárky (K61: postup stojí, čekáním ve vlně se nesmí nic získat).
  function ltWaveOk() {
    if (boostTo > 0 || storyCalm() || sledT > 0) return false;
    const dur = LT.prep + 1, // K61: ve vlně čas kapitoly stojí, běží jen příprava, než odletí poslední překážky
      // příprava se vejde do úseku; klid po vlně se nepotká s klidem na konci kapitoly ani se závěrečnou bouří na pólu
      end = K21.fly ? RMP.P - 3.6 - LT.kr[pas] : Math.min((zoneAt(t) + 1) * CHT - 0.5, PEND - 3.6 - (yMode ? LT.kr[pas] : LT.ky), !yMode && pas === 3 ? PEND - 22.5 : 1e9); // K82
    return t + dur < end;
  }
  // K61: odměna za přežitou vlnu: po ní chvíle klidu (LT.ky, LT.kr) a v ní dvě až tři řady dárků. Postup už zase běží.
  function ltGift(v) {
    const m = Math.max(2, Math.round(((yMode ? LT.kr[pas] : LT.ky) - 0.5) / 2.2));
    for (let k = 0; k < m; k++) {
      const x0 = VW + 60 + v * (0.4 + k * 2.2),
        gy = R(130, 380),
        am = R(-60, 60),
        id = ++rowId;
      rows[id] = { n: 7, got: 0, dead: false };
      for (let i = 0; i < 7; i++) prs.push({ x: x0 + i * 38, y: gy + Math.sin((i / 6) * Math.PI) * am, c: Math.floor(rnd() * 3), r: id, z: zi });
    }
  }
  function ltBolt() {
    const lo = CEIL + 40,
      hi = GROUND - 40,
      warn = Math.max(1, dfv("ltW") || 1.1) + (yMode ? LT.wr : LT.wy), // K61: v příběhu delší varování
      ys = k15Lay(k15LtN(), lo, hi, y);
    const wn = warn + LT.wx * (ys.length - 1); // víc čar = delší varování (čitelnost, vyvážení)
    return { ys, w: wn, w0: wn, s: 0, hit: false, sd: Math.floor(rnd() * 997) };
  }
  // krok nových hrozeb; vrací true = konec letu (náraz)
  function k6Step(dt, v) {
    if (K6.ban) k13BanStep(dt);
    for (const o of obs) if (o.mg) mgUpd(o);
    for (const c of lcs) {
      c.x -= v * dt;
      if (c.gone) continue;
      c.st = lcState(c, (c.x - (Math.abs(Math.cos(c.a)) * c.len) / 2 - PX) / v);
      if (c.st === 2 && c.x > PX - c.len / 2 - 60 && (segDistAt(PX, y, c, c.y) < LC.thr + (sledT > 0 ? 22 : 0) || (sledT > 0 && segDistAt(PX + SLK.D1, y + 6 + SLK.D1 * slRot(), c, c.y) < LC.thr + 12))) {
        npx = PX + 20;
        npy = y;
        K6.dead = "lc";
        if (hit(c.x, c.y)) return true;
        K6.dead = "";
        // štít, sáně a podobně: řetěz se přepálí a zhasne (K15: během oživení se nic neničí)
        if (!k15Ghost()) {
          slHitLc(c);
          c.gone = true;
          c.st = 0;
        }
      }
    }
    lcs = lcs.filter((c) => c.x > -220);
    // blesky
    const lw = dfv("lw");
    if (!LT.ph && lw > 0 && t > LT.next && ltWaveOk()) {
      LT.ph = 1;
      LT.q = LT.prep;
      LT.n = ltCnt();
      LT.cur = null;
      toasts.push({ l: 2.2, txt: TXT6.wave, z: 1 });
      SFX.play("thunder", 0.3); // K43: vzdálené zahřmění, jednou na vlnu
    }
    LT.dark += ((LT.ph ? 1 : 0) - LT.dark) * Math.min(1, dt * 2.2);
    if (LT.ph) {
      // během vlny nic jiného nepřilétá
      nextObs = Math.max(nextObs, dist + v * 0.9);
      nextBall = Math.max(nextBall, t + 2.5);
      nextPU = Math.max(nextPU, t + 1.5);
      K6.force = "";
    }
    if (LT.ph === 1) {
      LT.q -= dt;
      LT.frz = !balls.length && !obs.some((o) => o.x > PX - 70) && !lcs.some((c) => c.x > PX - 150);
      if (LT.q <= 0 && LT.frz) {
        LT.ph = 2;
        LT.q = 0;
      }
    } else if (LT.ph === 2) {
      const b = LT.cur;
      if (!b) {
        LT.q -= dt;
        if (LT.q <= 0) {
          if (LT.n-- > 0) LT.cur = ltBolt();
          else {
            LT.ph = 0;
            LT.frz = false;
            LT.next = t + (lw + (yMode ? LT.pz : LT.py)) * R(0.85, 1.15);
            nextObs = dist + v * (0.35 + (yMode ? LT.kr[pas] : LT.ky));
            ltGift(v);
          }
        }
      } else if (b.w > 0) {
        b.w -= dt;
        if (b.w <= 0) {
          b.s = LT.strike;
          SFX.play("zap"); // K43
          SFX.play("thunder");
          FX.fl = Math.max(FX.fl, 0.34);
          FX.flc = "224,231,255";
          FX.sh = Math.max(FX.sh || 0, 5);
        }
      } else {
        b.s -= dt;
        if (!b.hit)
          for (const by of b.ys)
            if (Math.abs(y - by) < LT.thr + (sledT > 0 ? 10 : 0)) {
              b.hit = true;
              npx = PX;
              npy = by;
              K6.dead = "lt";
              if (hit(PX, by)) return true;
              K6.dead = "";
              break;
            }
        if (b.s <= 0) {
          LT.cur = null;
          LT.q = LT.gap;
        }
      }
    }
    return false;
  }
  // ---- kreslení ve světových souřadnicích (mezi camOn a camOff)
  const k6h = (a, b) => {
    const s2 = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return s2 - Math.floor(s2);
  };
  function lcDraw(c) {
    const cx = (Math.cos(c.a) * c.len) / 2,
      sy = (Math.sin(c.a) * c.len) / 2,
      x1 = c.x - cx,
      y1 = c.y - sy,
      x2 = c.x + cx,
      y2 = c.y + sy,
      st2 = c.gone ? 0 : c.st;
    if (Math.max(x1, x2) < -30) return;
    if (Math.min(x1, x2) > VW + 16) {
      // ještě za okrajem: nic se nekreslí (výstražnou značku u řetězů Dominik nechce, 19. 12.; varuje jen blikání řetězu)
      return;
    }
    const n = Math.max(4, Math.round(c.len / 26)),
      line = (w, col, d) => {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x1 + (d || 0), y1 + (d || 0));
        g.lineTo(x2 + (d || 0), y2 + (d || 0));
        g.stroke();
      };
    // tři stavy: zhasnutý = tenký šedomodrý drát a matné žárovky (neublíží), blikající = drát žlutě problikává
    // čím dál rychleji, rozsvícený = silný žhavý pás a velké žárovky
    const bl = st2 === 1 && Math.floor(flame * 2 * (2.5 + 5 * c.u)) % 2 === 0;
    if (c.pst !== st2) {
      // okamžik rozsvícení: jiskry z obou konců
      if (st2 === 2 && c.pst != null && !lowFx) {
        spk(x1, y1, 3, { sp: 150, ml: 0.4, s: 7, c: AK.y });
        spk(x2, y2, 3, { sp: 150, ml: 0.4, s: 7, c: AK.y });
      }
      c.pst = st2;
    }
    g.save();
    g.lineCap = "round";
    if (st2 === 2) {
      if (!lowFx) {
        g.globalAlpha = 0.16 + 0.06 * Math.sin(flame * 9 + c.v);
        line(2 * LC.thr, AK.or);
        g.globalAlpha = 1;
      }
      line(15, AK.sh, 5);
      line(15, AK.or);
      line(9, AK.y);
      line(3, AK.w);
    } else if (st2 === 1) {
      line(bl ? 11 : 5, AK.sh, 4);
      line(bl ? 11 : 5, bl ? AK.y : "#8A6A1E");
      if (bl) line(3, AK.w);
    } else line(3, R5 ? "#7C9CB4" : "#44598F"); // K48: na tmavých domech roku 5 by šedomodrý drát zanikl
    for (const [ex, ey] of [
      [x1, y1],
      [x2, y2],
    ]) {
      if (st2) akDot(AK.sh, ex + 3, ey + 4, 8);
      akDot(st2 ? AK.nv : "#243A7A", ex, ey, 8);
      akDot(st2 === 2 || bl ? AK.y : st2 ? AK.ydd : "#5469A8", ex, ey, 4);
    }
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        bx = x1 + (x2 - x1) * u,
        by = y1 + (y2 - y1) * u,
        ci = (i + c.v) % 4,
        on = st2 === 2 || bl;
      if (on) {
        const r = st2 === 2 ? 8.5 : 7;
        akDot(AK.sh, bx + 3, by + 4, r);
        akDot(LC.col[ci], bx, by, r);
        akDot(AK.w, bx - 2.2, by - 2.4, r * 0.34);
      } else {
        if (st2) akDot(AK.sh, bx + 2, by + 3, 5.5);
        akDot(LC.off[ci], bx, by, 5.5);
      }
    }
    if (st2 === 2 && !lowFx) {
      // výstražné jiskření podél rozsvíceného řetězu
      const fr = Math.floor(flame * 9);
      for (let k = 0; k < 2; k++) {
        const u = k6h(fr + k * 7, c.v),
          sd = k6h(fr, k + c.v) < 0.5 ? -1 : 1,
          ln = Math.hypot(x2 - x1, y2 - y1) || 1;
        akStar(k ? AK.w : AK.y, x1 + (x2 - x1) * u - ((y2 - y1) / ln) * 16 * sd, y1 + (y2 - y1) * u + ((x2 - x1) / ln) * 16 * sd, 6);
      }
    }
    g.restore();
  }
  // ledový sloup pohyblivé brány: hrot míří do mezery, šipka ukazuje, kam právě jede
  function mgDraw(o) {
    if (o.x < -70 || o.x > VW + 70) return;
    const w = 34,
      low = o.low,
      tip = low ? o.y - o.len / 2 : o.y + o.len / 2,
      base = low ? VB + 6 : VT - 6,
      d = low ? 1 : -1,
      x = o.x,
      h = w / 2,
      vel = Math.cos(t * o.mg.w + o.mg.ph),
      sil = (c, dd) =>
        akPoly(c, [x - h + dd, base + dd, x - h + dd, tip + d * 26 + dd, x - h + 6 + dd, tip + d * 12 + dd, x + dd, tip + dd, x + h - 6 + dd, tip + d * 12 + dd, x + h + dd, tip + d * 26 + dd, x + h + dd, base + dd]);
    sil(AK.sh, 6);
    sil(AK.i2, 0);
    // světlá a tmavá ploška (sbíhají se do hrotu)
    akPoly(AK.i1, [x - h, base, x - h, tip + d * 26, x - h + 6, tip + d * 12, x, tip, x - h + 11, tip + d * 30, x - h + 11, base]);
    akPoly(AK.i3, [x + h, base, x + h, tip + d * 26, x + h - 6, tip + d * 12, x, tip, x + h - 8, tip + d * 30, x + h - 8, base]);
    if (o.len > 70) {
      g.fillStyle = AK.w;
      g.fillRect(x - h + 3, low ? tip + 40 : tip - Math.min(120, o.len * 0.7), 3, Math.min(120, o.len * 0.7) - 40);
    }
    // praskliny
    g.strokeStyle = AK.i3;
    g.lineWidth = 2;
    g.beginPath();
    for (let k = 1; k * 62 + 30 < o.len; k++) {
      const yy = tip + d * (k * 62 + 22);
      g.moveTo(x - h + 11, yy);
      g.lineTo(x + ((k % 2 ? 1 : -1) * w) / 7, yy + d * 8);
      g.lineTo(x + h - 8, yy - d * 3);
    }
    g.stroke();
    // šipka směru pohybu u hrotu (jen když se mezera hýbe znatelně)
    if (Math.abs(vel) > 0.25) {
      const s2 = vel < 0 ? -1 : 1,
        ay = tip + d * 50;
      akDot(AK.nv, x, ay, 12);
      akPoly(AK.w, [x, ay + s2 * 8, x - 7, ay - s2 * 3, x - 3, ay - s2 * 3, x - 3, ay - s2 * 8, x + 3, ay - s2 * 8, x + 3, ay - s2 * 3, x + 7, ay - s2 * 3]);
    }
  }
  function ltDraw() {
    if (LT.dark > 0.01) {
      g.fillStyle = "rgba(4,6,24," + (0.42 - 0.14 * R3.b) * LT.dark + ")";
      g.fillRect(0, VT, VW, VB - VT);
    }
    const b = LT.cur;
    if (!b) return;
    g.save();
    g.lineJoin = "miter";
    for (const by of b.ys) {
      const hz = LT.thr - 7;
      if (b.w > 0) {
        // varování: pruh, kam udeří (okraje = hranice zásahu), uprostřed běžící čárkovaná čára, která houstne
        // a bliká čím dál rychleji; na obou krajích výstražný trojúhelník
        const u = 1 - b.w / b.w0,
          on = Math.floor(flame * (4 + 10 * u)) % 2 === 0;
        g.fillStyle = "rgba(255,210,31," + (0.1 + 0.12 * u) + ")";
        g.fillRect(0, by - hz, VW, 2 * hz);
        g.fillStyle = AK.ydd;
        g.fillRect(0, by - hz - 2, VW, 2);
        g.fillRect(0, by + hz, VW, 2);
        g.lineCap = "butt";
        g.setLineDash([22, 14]);
        g.lineDashOffset = -flame * 160;
        g.strokeStyle = on ? AK.w : AK.y;
        g.lineWidth = 3 + 3 * u;
        g.beginPath();
        g.moveTo(0, by);
        g.lineTo(VW, by);
        g.stroke();
        g.setLineDash([]);
        if (on || u < 0.5) {
          // K61: nahoře jsou skóre, dárky, mise a pauza: značky se posunou dovnitř, ať jsou vždycky vidět
          const up = by < 175;
          const dy = by < 100 ? 14 : 0; // pod kartu splněné mise
          akWarn(up ? 268 : 52, by + dy, 0);
          akWarn(VW - (up ? 128 : 36), by + dy, 0);
        }
      } else {
        // úder: klikatý blesk přes celou obrazovku, pruh ukazuje, kde zasáhne
        const fr = Math.floor(flame * 24),
          path = (amp, off, d) => {
            g.beginPath();
            g.moveTo(-10, by + d);
            for (let i = 1; i <= 17; i++) g.lineTo(i * 60 - 10, by + d + (k6h(i + off + b.sd, fr) - 0.5) * amp);
            g.stroke();
          };
        if (b.s < 0.1) g.globalAlpha = Math.max(0, b.s / 0.1);
        g.fillStyle = "rgba(255,241,194,.3)";
        g.fillRect(0, by - LT.thr - 3, VW, 2 * LT.thr + 6);
        g.lineCap = "round";
        g.strokeStyle = AK.sh;
        g.lineWidth = 15;
        path(24, 0, 5);
        g.strokeStyle = AK.or;
        path(24, 0, 0);
        g.strokeStyle = AK.y;
        g.lineWidth = 10;
        path(24, 0, 0);
        g.strokeStyle = AK.w;
        g.lineWidth = 4;
        path(24, 0, 0);
        g.globalAlpha = 1;
      }
    }
    g.restore();
  }
  function k6Draw() {
    if ((st !== "play" && st !== "dead") || menuBg()) {
      lcs.length = 0;
      LT.ph = 0;
      LT.frz = false;
      LT.cur = null;
      LT.dark = 0;
      K6.ban = null;
      return;
    }
    ltDraw();
    for (const c of lcs) lcDraw(c);
  }
  // obrázek na cedulku (malý, kolem bodu 0,0 v rámečku asi 44 × 44)
  function k6Icon(k) {
    g.lineCap = "round";
    g.lineJoin = "round";
    if (k === "lc") {
      g.strokeStyle = AK.wl;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-18, -12);
      g.quadraticCurveTo(0, 14, 18, -12);
      g.stroke();
      for (let i = 0; i < 4; i++) {
        const u = (i + 0.5) / 4,
          bx = -18 + 36 * u,
          by = -12 + 26 * 2 * u * (1 - u);
        g.fillStyle = LC.col[i];
        g.beginPath();
        g.arc(bx, by + 4, 5, 0, 7);
        g.fill();
      }
    } else if (k === "bob" || k === "spin") {
      g.save();
      g.rotate(k === "spin" ? -0.6 : 0);
      g.fillStyle = AK.y;
      g.beginPath();
      g.roundRect(-17, -4.5, 34, 9, 4.5);
      g.fill();
      g.fillStyle = AK.r;
      for (let i = -1; i <= 1; i++) g.fillRect(i * 10 - 2, -4.5, 4, 9);
      g.restore();
      g.strokeStyle = "#fff";
      g.fillStyle = "#fff";
      g.lineWidth = 2.5;
      if (k === "bob")
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(0, s * 9);
          g.lineTo(0, s * 15);
          g.stroke();
          g.beginPath();
          g.moveTo(0, s * 20);
          g.lineTo(-5, s * 14);
          g.lineTo(5, s * 14);
          g.fill();
        }
      else {
        g.beginPath();
        g.arc(0, 0, 18, 0.5, 2.1);
        g.stroke();
        g.beginPath();
        g.arc(0, 0, 18, 0.5 + Math.PI, 2.1 + Math.PI);
        g.stroke();
        for (const a of [2.1, 2.1 + Math.PI]) {
          g.save();
          g.translate(Math.cos(a) * 18, Math.sin(a) * 18);
          g.rotate(a + Math.PI / 2);
          g.beginPath();
          g.moveTo(6, 0);
          g.lineTo(-3, -5);
          g.lineTo(-3, 5);
          g.fill();
          g.restore();
        }
      }
    } else if (k === "lt") {
      g.fillStyle = AK.y;
      g.beginPath();
      g.moveTo(4, -19);
      g.lineTo(-10, 3);
      g.lineTo(-1, 3);
      g.lineTo(-5, 19);
      g.lineTo(11, -4);
      g.lineTo(2, -4);
      g.fill();
    } else if (k === "mg") {
      g.fillStyle = AK.i2;
      g.beginPath();
      g.moveTo(-7, -21);
      g.lineTo(7, -21);
      g.lineTo(7, -12);
      g.lineTo(0, -6);
      g.lineTo(-7, -12);
      g.fill();
      g.beginPath();
      g.moveTo(-7, 21);
      g.lineTo(7, 21);
      g.lineTo(7, 12);
      g.lineTo(0, 6);
      g.lineTo(-7, 12);
      g.fill();
      g.fillStyle = "#fff";
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(15, s * 9);
        g.lineTo(10, s * 2);
        g.lineTo(20, s * 2);
        g.fill();
      }
    }
  }
  // ---- K13: značka nové mechaniky. Jednou za celou hru (xm-santa-k6seen), nikdy současně s uvedením kapitoly (FX.ban)
  // ani s hláškou úseku (toasts): počká, až zmizí, pak ~2,5 s malý průhledný štítek vpravo nahoře pod misemi
  // (ikona + krátký název, mimo dráhu postavy a mimo ostatní HUD).
  const TXT13 = { lc: "Blikající řetězy", bob: "Houpající trámy", spin: "Točící se překážky", lt: "Blesky", mg: "Pohyblivé brány" };
  const K13B = { r: 842, y: 48, h: 22, f: "700 13px 'Baloo 2',Arial" };
  function k13BanStep(dt) {
    const b = K6.ban;
    if (!b.on) {
      if (FX.ban > 0 || toasts.length) {
        b.wt += dt;
        return;
      }
      b.on = true;
    }
    if ((b.l -= dt) <= 0) K6.ban = null;
  }
  // cedulka nové mechaniky (obrazovkové souřadnice, volá storyPost)
  function k6Hud() {
    const b = K6.ban;
    // 18. 12.: cedulka nové mechaniky se nekreslí (uživatel: zbytečné; varování mají jen koule, holub apod.)
    if (true || !b || !b.on || st !== "play" || paused) return;
    const T = K6.banT - b.l,
      a = Math.max(0, Math.min(1, T * 4, b.l * 2.5)),
      t1 = TXT13[b.k] || TXT6[b.k][0],
      w = akTW(K13B.f, t1) + 38,
      x0 = K13B.r - w,
      y0 = K13B.y - (1 - Math.min(1, T * 4)) * 6;
    g.save();
    g.globalAlpha = 0.72 * a;
    akRR(AK.sh, x0, y0, w, K13B.h, K13B.h / 2);
    g.globalAlpha = a;
    g.translate(x0 + 13, y0 + K13B.h / 2);
    g.scale(0.38, 0.38);
    k6Icon(b.k);
    g.restore();
    g.save();
    g.globalAlpha = 0.9 * a;
    g.textAlign = "left";
    g.fillStyle = AK.w;
    g.font = K13B.f;
    g.fillText(t1, x0 + 28, y0 + 15.5);
    g.restore();
    g.globalAlpha = 1;
  }
  // háček pro nástroje (jen při otevření ze souboru): stav nových hrozeb pro bota a zkoušky
  if (location.protocol === "file:")
    window.__k6 = {
      g: () => ({ lcs, LT, LC, K6, FS, ycU, ySel, yr, kinds: k6Kinds() }),
      mgAt: (o, tt) => {
        const gc = mgGap(o.mg, tt);
        return [gc - o.mg.gh / 2, gc + o.mg.gh / 2];
      },
      set: (k, v) => {
        if (k === "FS") for (const p in v) Object.assign(FS[p], v[p]);
        if (k === "LT") Object.assign(LT, v);
        if (k === "LC") Object.assign(LC, v);
        if (k === "yck") ycU = ySel = v;
      },
      yStartSet,
      yStartMax,
      yStartGet,
      spawn: (k) => (k === "lc" ? lcSpawn(VW + 140, false) : k === "mg" ? mgSpawn(VW + 140, false) : null),
      wave: () => {
        LT.next = t;
      },
      now: () => t,
    };
