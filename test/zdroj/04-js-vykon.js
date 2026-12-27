  // =====================================================================================================
  // ---------- VÝKON A „MÉNĚ EFEKTŮ“ (samostatný blok; do kreslení se napojuje jen krátkými voláními)
  // lowFx = méně efektů: bez sněhu, hvězdy a polární záře nehybné, méně částic a drobných kulis.
  // K49: zapíná ho stupeň grafiky Nízká (setGfx). Dřívější přepínač „méně efektů“ (xm-santa-lowfx) se čte jen do první volby
  // stupně: zapnutý = Nízká, jinak Střední. Sama hra efekty neubírá.
  if (!gfx) {
    gfx = LS.get("xm-santa-lowfx", null) ? "low" : "mid";
    if (gfx === "low") perfInit();
  }
  let lowFx = gfx === "low";
  const PF = { bad: 0, alt: 0, sky: null, skyKey: "", key: "", n: 0, gg: {} };
  function setLowFx(v) {
    lowFx = !!v;
    PF.bad = 0;
    PF.skyKey = PF.key = "";
  }
  const isLowFx = () => lowFx;
  // K49: stupeň grafiky low / mid / high (účinek hned, i v pauze za letu)
  function setGfx(q) {
    gfx = q;
    try {
      localStorage.setItem("nr-gfx", JSON.stringify(q));
    } catch (e) {}
    perfInit();
    fit();
    perfHold(PERF.fit);
    setLowFx(q === "low");
  }
  // volá perfTick jednou za 45 snímků: avg = průměrná délka snímku v ms, slow = počet snímků nad 30 ms
  function fxAuto(avg, slow) {}
  // méně efektů: z nově vzniklých částic zůstane každá druhá, najednou nejvýš 40 (náhodu hry to nemění)
  function fxTrim() {
    for (const p of parts) if (p._k == null) p._k = PF.alt ^= 1;
    parts = parts.filter((p) => p._k);
    if (parts.length > 40) parts.splice(0, parts.length - 40);
  }
  // Obloha ve stylu Arkáda: čtyři plné pásy s hvězdami. Když se barvy nemění, vykreslí se jednou do pomocného
  // plátna a pak se jen kopíruje; během přeměny barev mezi úseky se kreslí přímo (bgSkyPaint).
  // Méně efektů: jedna barva, bez hvězd, bez pomocného plátna.
  function skyFill() {
    const m = g.getTransform(),
      q = (c) => c.map((v) => Math.max(0, Math.min(255, Math.round(v / 4) * 4))),
      a = q(rmSky(skyC[0], 0)),
      b = q(rmSky(skyC[1], 1));
    if (lowFx) {
      g.fillStyle = hx(a.map((v, i) => v + (b[i] - v) * 0.62 + [19, -24, 32][i] * R3.a));
      g.fillRect(0, 0, W, GROUND + 18);
      return;
    }
    const sa = fx.star > 0.02 ? Math.round(Math.min(1.5, fx.star) * 8) : 0,
      key = hx(a) + hx(b) + sa + "|" + Math.round(R3.a * 32) + "|" + cv.width + "|" + cv.height;
    if (key === PF.key) PF.n++;
    else {
      PF.key = key;
      PF.n = 0;
    }
    const flat = g.canvas === cv && !m.b && !m.c && Math.abs(m.a - K) < 1e-6 && Math.abs(m.d - K) < 1e-6;
    if (!flat || PF.n < 8) return bgSkyPaint(g, a, b, sa / 8);
    if (PF.skyKey !== key) {
      const c = PF.sky || (PF.sky = document.createElement("canvas")),
        ch = Math.min(cv.height, Math.ceil((GROUND + 18) * K));
      if (c.width !== cv.width || c.height !== ch) {
        c.width = cv.width;
        c.height = ch;
      }
      const x = c.getContext("2d", { alpha: false });
      x.setTransform(K, 0, 0, K, 0, 0);
      bgSkyPaint(x, a, b, sa / 8);
      PF.skyKey = key;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(PF.sky, Math.round(m.e), Math.round(m.f));
    g.setTransform(m);
  }
  // Měsíc jako předkreslený obrázek: kotouč s krátery a dvojitým kotoučem záře (při méně efektů bez záře).
  // lk = vzhled, pod kterým se kreslí (0 = noc): rok 3 má místo měsíce slunce, Rudý měsíc ve vzhledu roku 3 a 4 viz rmMoon (K60)
  function moonSpr(L, mA, lk = R3.yr) {
    if (lk === 3 || lk === 4) {
      if (K21.fly) return rmMoon(lk, mA);
      if (lk === 3) return r3Sun(mA);
    }
    if (!K21.fly && lk === 7) return r7Planet(L, mA); // K80: Hvězdná cesta má místo měsíce planetu s prstencem
    if (!K21.fly && lk === 6) return moonDr("6" + (L.big ? 1 : 0) + (lowFx ? 1 : 0), 800, 112, L.big ? 66 : 46, mA, MOONC.p); // K80: měsíc jako máslová sušenka
    // K21: v Rudém měsíci je měsíc červený s červenou září (barvy z návrhu), v klasické hře žlutý
    return moonDr((L.big ? 1 : 0) + "" + (lowFx ? 1 : 0) + (K21.fly ? "r" : ""), 800, 112, L.big ? 66 : 46, mA, K21.fly ? MOONC.r : MOONC.y);
  }
  const MOONC = { r: ["rgba(255,96,80,", "#FF7458", "#F4614A", "#D64631", "#E6543D"], y: ["rgba(96,128,232,", "#FFF1C2", "#F3E0A4", "#E6CF8C", "#F0DC9C"], p: ["rgba(214,150,110,", "#FFE6BE", "#F4CE96", "#DDA868", "#EABB80"] };
  function moonDr(key, mx, my, R, mA, MC) {
    const R2 = Math.ceil(R * (lowFx ? 1 : 1.74)) + 2;
    g.globalAlpha = mA;
    spr("moon" + key, mx, my, R2 * 2, R2 * 2, R2, R2, () => {
      if (!lowFx) {
        g.fillStyle = MC[0] + ".2)";
        g.beginPath();
        g.arc(0, 0, R * 1.72, 0, 7);
        g.fill();
        g.fillStyle = MC[0] + ".26)";
        g.beginPath();
        g.arc(0, 0, R * 1.36, 0, 7);
        g.fill();
      }
      g.fillStyle = MC[1];
      g.beginPath();
      g.arc(0, 0, R, 0, 7);
      g.fill();
      g.save();
      g.clip();
      const u = R / 84;
      g.strokeStyle = MC[2];
      g.lineWidth = 28.6 * u;
      g.beginPath();
      g.arc(-18.5 * u, -16.8 * u, 90.7 * u, 0, 7);
      g.stroke();
      for (const [x, y, r] of [
        [-35.3, -31.9, 16.8],
        [25.2, 30.2, 21],
        [35.3, -35.3, 9.2],
        [-42, 35.3, 8.4],
        [-4.2, 1.7, 5.9],
        [52.1, 1.7, 6.7],
        [-8.4, 55.4, 5.9],
      ]) {
        g.fillStyle = MC[3];
        g.beginPath();
        g.arc(x * u, y * u, r * u, 0, 7);
        g.fill();
        g.fillStyle = MC[4];
        g.beginPath();
        g.arc((x + r * 0.16) * u, (y + r * 0.18) * u, r * 0.8 * u, 0, 7);
        g.fill();
      }
      g.restore();
    });
    g.globalAlpha = 1;
    return true;
  }
  // Sníh (při „méně efektů“ se nekreslí). Jedna cesta se všemi vločkami vyšla v měření nejlevněji.
  function flakesDraw() {
    if (lowFx) return;
    if (R3.b > 0.98) return; // K43: v roce 4 padá sníh za herní vrstvou (r4Snow)
    g.globalAlpha = 1 - R3.b;
    g.fillStyle = fx.cl > 0.5 && fx.storm < 0.5 ? "rgba(255,255,255,.45)" : "rgba(255,255,255,.8)";
    g.beginPath();
    for (const f of flakes) {
      g.moveTo(f[0] + f[2], f[1]);
      g.arc(f[0], f[1], f[2], 0, 7);
    }
    g.fill();
    g.globalAlpha = 1;
  }
  // Postava v letu z předkresleného obrázku (jen při „méně efektů“). Kreslení postavy po částech je
  // nejdražší jednotlivá věc snímku (desítky malých tvarů). Plamen bliká ve 4 uložených fázích, nohy při
  // běhu mají 5 poloh. Obrázek je ve dvojnásobném rozlišení, aby při naklonění zůstal ostrý.
  const FIGC = new Map();
  let figS = 0;
  function figFast(c, L, o) {
    if (c !== g || g.canvas !== cv) return figure(c, L, o);
    const S = Math.min(4, K * 2);
    if (figS !== S) {
      FIGC.clear();
      figS = S;
    }
    if (o.wp != null) o.wp = L.pack === "draci" ? (Math.round(o.wp * 8) % 8) / 8 : undefined; // K94: osm předkreslených poloh křídel
    const sw = o.sw === 2 ? 2 : Math.round((o.sw || 0) / 3.5) * 3.5,
      bl = Math.floor(flame * 2) % 2,
      ph = o.wp != null ? 0 : o.flame ? Math.floor(flame * 16) % 4 : bl,
      key = JSON.stringify(L) + sel.trail + "|" + sw + (o.flame ? "f" : "n") + ph + (o.noRocket ? "R" : "") + (o.noLegs ? "L" : "") + (o.gr > 0.5 ? "g" : "") + (o.wp ? "w" + o.wp : "") + (o.pu != null ? "p" + Math.round(o.pu * 4) : "");
    let sp = FIGC.get(key);
    if (!sp) {
      if (FIGC.size > 90) FIGC.clear();
      const BW = 280,
        BH = 260,
        ox = 150,
        oy = 130,
        big = document.createElement("canvas");
      big.width = Math.ceil(BW * S);
      big.height = Math.ceil(BH * S);
      const x = big.getContext("2d", { willReadFrequently: true }),
        f0 = flame;
      x.setTransform(S, 0, 0, S, ox * S, oy * S);
      flame = o.flame ? [0.02, 0.1, 0.56, 0.64][ph] : bl * 0.5 + 0.01;
      try {
        figure(x, L, Object.assign({}, o, { sw }));
      } finally {
        flame = f0;
      }
      // oříznutí na pokreslenou část (hrubé vzorkování po 3 bodech, s okrajem)
      const d = x.getImageData(0, 0, big.width, big.height).data;
      let x0 = big.width,
        y0 = big.height,
        x1 = 0,
        y1 = 0;
      for (let yy = 0; yy < big.height; yy += 3)
        for (let xx = 0; xx < big.width; xx += 3)
          if (d[(yy * big.width + xx) * 4 + 3]) {
            if (xx < x0) x0 = xx;
            if (xx > x1) x1 = xx;
            if (yy < y0) y0 = yy;
            if (yy > y1) y1 = yy;
          }
      if (x1 < x0) return figure(c, L, o);
      x0 = Math.max(0, x0 - 6);
      y0 = Math.max(0, y0 - 6);
      x1 = Math.min(big.width, x1 + 7);
      y1 = Math.min(big.height, y1 + 7);
      const cc = document.createElement("canvas");
      cc.width = x1 - x0;
      cc.height = y1 - y0;
      cc.getContext("2d").drawImage(big, -x0, -y0);
      sp = { c: cc, x: x0 / S - ox, y: y0 / S - oy, w: cc.width / S, h: cc.height / S };
      FIGC.set(key, sp);
    }
    c.drawImage(sp.c, sp.x, sp.y, sp.w, sp.h);
  }
  // ---------- konec bloku VÝKON
