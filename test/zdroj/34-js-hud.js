  // ===================== ARKÁDA – HUD ZA LETU (obrazovkové souřadnice 960 × 540) =====================
  // Vlevo nahoře dárky s násobičem komínů, měřič a aktivní bonusy (v Rudém měsíci nad nimi skóre). Nahoře uprostřed pruh
  // k dalšímu záchytnému bodu s procentem a názvem pasáže (K40), pod ním hlášky. Vpravo nahoře je volno pro tlačítko pauzy (x > 850), vlevo od něj úkoly.
  const AKW = new Map(); // šířky textů: měří se jednou, ne každý snímek
  function akTW(font, s2) {
    const k = font + "|" + s2;
    let w = AKW.get(k);
    if (w == null) {
      if (AKW.size > 600) AKW.clear();
      g.font = font;
      w = g.measureText(s2).width;
      AKW.set(k, w);
    }
    return w;
  }
  // šířka čísla = součet šířek znaků (číslo se mění skoro každý snímek)
  function akNW(font, s2) {
    let w = 0;
    for (let i = 0; i < s2.length; i++) w += akTW(font, s2[i]);
    return w;
  }
  if (document.fonts && document.fonts.addEventListener)
    document.fonts.addEventListener("loadingdone", () => {
      AKW.clear();
      AKS.clear();
    });
  const akNum = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  const AKF = {
    sc: "800 42px 'Baloo 2',Arial",
    b: "800 20px 'Baloo 2',Arial",
    g: "800 32px 'Baloo 2',Arial",
    s: "800 16px 'Baloo 2',Arial",
    t: "800 15px 'Baloo 2',Arial",
    p: "800 18px 'Baloo 2',Arial",
    m: "800 25px 'Baloo 2',Arial",
    i: "800 22px 'Baloo 2',Arial",
    k1: "800 23px 'Baloo 2',Arial",
    k2: "700 15px 'Baloo 2',Arial",
    k3: "800 13.5px 'Baloo 2',Arial",
  };
  // text s tvrdým stínem pod sebou
  function akTxt(s2, x, yy, c, cs, d) {
    g.fillStyle = cs;
    g.fillText(s2, x, yy + d);
    g.fillStyle = c;
    g.fillText(s2, x, yy);
  }
  // Rudý měsíc: pohárek s nejlepším výsledkem týdne vpravo od skóre, na stejném účaří (yb). nb = tenhle let ho právě
  // překonal (pohárek i číslo žluté). Bez výsledku v tomto týdnu se nekreslí. Dlouhé skóre: zmenší se, aby nedosáhl k pruhu.
  function hudCup(x, yb, nb) {
    if (!(K21.wb0 > 0)) return;
    const s2 = akNum(K21.wb0),
      k = Math.min(1, (344 - x) / (25 + akNW(AKF.p, s2)));
    g.save();
    g.translate(x, yb);
    g.scale(k, k);
    g.globalAlpha = nb ? 1 : 0.85;
    akSpr(
      "htro" + (nb ? 1 : 0),
      10,
      -7,
      26,
      26,
      12,
      12,
      () => {
        g.fillStyle = g.strokeStyle = nb ? AK.y : AK.yd;
        g.beginPath();
        g.moveTo(-7, -8);
        g.lineTo(7, -8);
        g.lineTo(6, 0);
        g.quadraticCurveTo(0, 5, -6, 0);
        g.fill();
        g.fillRect(-1.5, 2, 3, 4);
        g.fillRect(-5, 6, 10, 2.6);
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(-7, -4, 3, Math.PI / 2, (Math.PI * 3) / 2);
        g.moveTo(7, -7);
        g.arc(7, -4, 3, -Math.PI / 2, Math.PI / 2);
        g.stroke();
      },
      2,
    );
    g.font = AKF.p;
    akTxt(s2, 25, 0, nb ? AK.y : AK.wl, AK.sh, 2);
    g.restore();
  }
  function akHud() {
    // K40: klasická hra má vlevo jen dárky a násobiče (postup je na pruhu uprostřed); Rudý měsíc nad nimi skóre a rekord týdne.
    // Řádek dárků: dárek, počet, ×N, +N. Druhý řádek: měřič s bleskem, 2×, těsné průlety. Pod ním bonusy.
    const rm = K21.fly,
      gs = akNum(gifts),
      f = rm ? AKF.m : AKF.g,
      nx = rm ? 62 : 66,
      gw = akNW(f, gs),
      bk = rm ? 0.72 : 0.85,
      gx = nx + gw + 10,
      y2 = rm ? 107 : 77,
      R = { cy: rm ? 79 : 40, yt: rm ? 88.5 : 52, bk, gx, xi: gx + (st === "play" && k5.chS >= 2 ? k5ChW() * bk + 10 : 0), x2: 114, y2 };
    g.textAlign = "left";
    if (rm) {
      const scs = akNum(score());
      g.font = AKF.sc;
      const bp = Math.max(0, k5.bump),
        kb = k5Bump(28, 54);
      g.fillStyle = AK.sh;
      g.fillText(scs, 30, 60);
      akTxt(scs, 28, 54, AK.w, "#2B5BE0", 4);
      if (kb) g.restore();
      hudCup(28 + akNW(AKF.sc, scs) * (1 + 0.1 * bp) + 14, 54, score() > K21.wb0);
      // tmavý podklad pod celým řádkem, ať je čitelný i proti sněhu a měsíci
      const inc = st === "play" && k5.incT > 0 ? 10 + akNW(AKF.i, TXT5.plus + k5.inc) : 0;
      g.globalAlpha = 0.62;
      akRR(AK.sh, 25, 65, R.xi - 10 + inc * Math.min(1, k5.incT / 0.3) + 11 - 25, 29, 14.5);
      g.globalAlpha = 1;
      akSpr("hgiftM", 43, 80, 38, 42, 16.5, 21, () => akGiftPic(AKGP[0][0], 9.5, -0.08), 2.5);
      g.font = f;
      akTxt(gs, nx, R.yt, AK.w, AK.sh, 2.5);
    } else {
      akSpr("hgiftL", 44, 44, 46, 50, 20, 25, () => akGiftPic(AKGP[0][0], 11.5, -0.08), 3);
      g.font = f;
      // poskočení od středu čísla: ani pěticiferné nedosáhne na odznak vedle
      const kb = k5Bump(nx + gw / 2, 52);
      akTxt(gs, nx, 52, AK.w, AK.sh, 3);
      if (kb) g.restore();
    }
    if (x2T > 0) {
      // dvojnásobné dárky právě běží
      akRR(AK.ydd, R.x2, y2 - 7.5, 34, 19, 9.5);
      akRR(AK.y, R.x2, y2 - 9.5, 34, 19, 9.5);
      g.font = AKF.t;
      g.fillStyle = AK.sh;
      g.fillText("2×", R.x2 + 17 - akTW(AKF.t, "2×") / 2, y2 + 5.5);
      R.x2 += 44;
    }
    k5Hud(R);
    k4Hud(30, y2 - 3);
    g.save();
    g.translate(0, rm ? 10 : -20);
    // aktivní bonusy: bílá pilulka, ikona, ubývající pruh
    let bx = 28;
    const by = 112;
    for (const [k, v, m] of [
      ["mag", magT, magD()],
      ["x2", x2T, x2D()],
      ["sled", sledT, sledD()],
    ]) {
      if (v <= 0) continue;
      akRR(AK.wl, bx, by + 3, 92, 28, 14);
      akRR(k === "sled" && v < SLK.WARN && Math.floor(v * 6) % 2 ? AK.y : AK.w, bx, by, 92, 28, 14);
      akSpr("hi" + k, bx + 16, by + 14, 26, 26, 13, 13, () => {
        akRR(AK.y, -11, -11, 22, 22, 7);
        g.scale(0.56, 0.56);
        akIcon(k);
      });
      akRR(AK.ws, bx + 32, by + 10, 52, 8, 4);
      akRR(AK.r, bx + 32, by + 10, Math.max(8, (52 * Math.min(1, v / m)) | 0), 8, 4);
      bx += 100;
    }
    g.save();
    g.translate(0, by + 14 - 43);
    bx = gadHud(bx);
    g.restore();
    if (shield) {
      akDot(AK.wl, bx + 17, by + 17, 14);
      akDot(AK.w, bx + 17, by + 14, 14);
      akSpr("hishield", bx + 17, by + 14, 26, 26, 13, 13, () => {
        g.scale(0.72, 0.72);
        akIcon("shield");
      });
      k5ShHud(bx + 17, by + 14);
      if (shield > 1) {
        g.font = AKF.s;
        akTxt(shield + "×", bx + 38, by + 20, AK.w, AK.sh, 2);
      }
    }
    g.restore();
    // mise letu (vlevo od tlačítka pauzy): krok 7
    lisHud();
    // hlášky pod pruhem
    let tyN = 61;
    g.font = AKF.t;
    for (const q of toasts) {
      if (q.tt == null) q.tt = q.txt.trim();
      if (q.sv) {
        lpSaved(q, toastY(q, tyN));
        tyN += 27;
        continue;
      }
      const ty = toastY(q, tyN),
        done = !!q.ck,
        w = akTW(AKF.t, q.tt) + (q.z ? 30 : 66),
        x = W / 2 - w / 2;
      g.globalAlpha = Math.max(0, Math.min(1, q.l * 2.5));
      g.font = AKF.t;
      akRR(done ? AK.ydd : AK.wl, x, ty + 3, w, 27, 13.5);
      akRR(done ? AK.y : AK.w, x, ty, w, 27, 13.5);
      if (!q.z) {
        akDot(AK.gr, x + 16, ty + 13.5, 9);
        g.strokeStyle = AK.w;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(x + 11.5, ty + 13.5);
        g.lineTo(x + 15, ty + 17);
        g.lineTo(x + 21, ty + 10);
        g.stroke();
        akSpr("hgift", x + w - 19, ty + 15, 30, 32, 13, 16, () => akGiftPic(AKGP[0][0], 7.5, -0.08), 2);
      }
      g.fillStyle = done ? AK.sh : AK.nv;
      g.fillText(q.tt, x + (q.z ? 15 : 31), ty + 19);
      tyN += 34;
    }
    g.globalAlpha = 1;
    mskDraw();
  }
  // ===================== konec bloku ARKÁDA – HUD =====================
  // >>> K40 – PANEL PASÁŽE ZA LETU (schváleno 23. 12.: procenta.png 5, bod.png 4)
  // Vlevo obrázek právě letěné pasáže, vpravo té, do které se letí (domeček = konec roku), mezi nimi název, procento a pruh.
  // Ve světě u záchytného bodu není nic. Skóre (score, yScAt) se tím nemění.
  // LIS.im = načtené obrázky.
  const LIS = { im: {} };
  // čtverečky pasáží: 12 úseků roku 1; pozadí = kapitola, motiv = pasáž. Půlky roku 2 si berou ten, kterým jejich jméno začíná.
  const LPC = ["#138A6B", "#F2992E", "#3D8BFF", "#4B3A9E"],
    LPH = [0, 1, 3, 5, 6, 7, 9, 11],
    LPS = '<path d="M0 50Q16 45 32 49T64 48V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#fff"/>',
    LPW = (a) => a.map((q) => '<rect x="' + q[0] + '" y="' + q[1] + '" width="5" height="6" fill="#FFD21F"/>').join(""),
    LPM = [
      // les: stromek, chalupa, vločka
      LPS + '<rect x="28" y="44" width="8" height="9" fill="#5B2A12"/><path d="M32 5L46 23H40L51 36H44L54 48H10L20 36H13L24 23H18Z" fill="#0A3550"/><path d="M32 5L41 17Q36 21 32 17T23 17ZM20 31L16 36H48L44 31Q38 37 32 32T20 31Z" fill="#fff"/>',
      LPS + '<rect x="42" y="9" width="8" height="16" fill="#7C1F14"/><rect x="14" y="28" width="36" height="24" fill="#C9432B"/><path d="M5 32L32 8L59 32L53 36L32 18L11 36Z" fill="#fff"/><rect x="20" y="34" width="11" height="11" fill="#FFD21F"/><rect x="36" y="34" width="9" height="18" fill="#5B2A12"/>',
      '<g stroke="#fff" stroke-width="5.5" stroke-linecap="round" fill="none"><path id="a" d="M32 7V53M25 11L32 18L39 11M25 49L32 42L39 49"/><path d="M32 7V53M25 11L32 18L39 11M25 49L32 42L39 49" transform="rotate(60 32 30)"/><path d="M32 7V53M25 11L32 18L39 11M25 49L32 42L39 49" transform="rotate(120 32 30)"/></g>',
      // město: lampa v ulici, radnice s hodinami, mrakodrapy
      LPS + '<circle cx="40" cy="20" r="14" fill="#FFE27A"/><path d="M18 54V19Q18 9 28 9H40V15" stroke="#0B1B55" stroke-width="6" fill="none"/><path d="M31 21L35 13H45L49 21Z" fill="#0B1B55"/><rect x="12" y="46" width="12" height="8" fill="#0B1B55"/><circle cx="40" cy="23" r="4.5" fill="#fff"/>',
      LPS + '<rect x="7" y="32" width="50" height="20" fill="#0B1B55"/><rect x="22" y="17" width="20" height="35" fill="#173A9C"/><path d="M19 18L32 3L45 18Z" fill="#0B1B55"/><circle cx="32" cy="26" r="7" fill="#fff"/><path d="M32 22V26H36" stroke="#0B1B55" stroke-width="2.2" fill="none"/>' + LPW([[12, 38], [47, 38]]) + '<rect x="28" y="40" width="8" height="12" fill="#FFD21F"/>',
      LPS + '<rect x="6" y="24" width="16" height="28" fill="#173A9C"/><rect x="42" y="17" width="16" height="35" fill="#173A9C"/><rect x="21" y="8" width="22" height="44" fill="#0B1B55"/><rect x="30.5" y="1" width="3" height="8" fill="#0B1B55"/>' + LPW([[25, 13], [34, 13], [25, 23], [34, 23], [25, 33], [34, 33], [11, 30], [11, 40], [48, 24], [48, 34]]),
      // mraky: oblak s měsícem, blesk, hvězdy
      '<circle cx="43" cy="19" r="12" fill="#FFE27A"/><path d="M14 47a11 11 0 0 1 1-22 14 14 0 0 1 26-3 12.5 12.5 0 0 1 9 25Z" fill="#fff"/>',
      '<path d="M15 34a10 10 0 0 1 0-20 14 14 0 0 1 26-5 12.5 12.5 0 0 1 8 25Z" fill="#0B1B55"/><path d="M36 20L20 41H30L25 57L45 33H34L41 20Z" fill="#FFD21F" stroke="#3D8BFF" stroke-width="2"/>',
      '<path d="M27 9L33 24L49 25L37 35L41 51L27 42L13 51L17 35L5 25L21 24Z" fill="#FFD21F"/><path d="M50 5L52.500 11.500L59 14L52.500 16.500L50 23L47.500 16.500L41 14L47.500 11.500Z" fill="#fff"/><circle cx="54" cy="45" r="3.500" fill="#fff"/>',
      // pól: kra, polární záře, dílna
      '<path d="M0 41Q8 37 16 41T32 41T48 41T64 41V48A12 12 0 0 1 52 60H12A12 12 0 0 1 0 48Z" fill="#2B86CC"/><path d="M8 41L20 20L29 26L38 7L56 41Z" fill="#fff"/><path d="M38 7L56 41H38L33 28Z" fill="#8FD9FF"/>',
      LPS + '<path d="M9 46V22Q20 8 31 20T55 12V36Q43 46 31 36T9 46Z" fill="#1FBF74"/><path d="M9 30V20Q20 6 31 18T55 10V20Q43 30 31 26T9 30Z" fill="#8FF5D9"/>',
      LPS + '<rect x="8" y="26" width="34" height="26" fill="#F0303A"/><path d="M3 28L25 9L47 28Z" fill="#fff"/><rect x="14" y="32" width="9" height="9" fill="#FFD21F"/><rect x="28" y="32" width="9" height="20" fill="#5B2A12"/><path d="M50 53V26Q50 20 55 20T60 26" stroke="#fff" stroke-width="5.500" fill="none"/><path d="M50 53V26Q50 20 55 20T60 26" stroke="#F0303A" stroke-width="5.500" stroke-dasharray="5 5" fill="none"/>',
    ],
    lpSvg = (i) => '<rect width="64" height="60" rx="12" fill="' + (i === 12 ? "#FFD21F" : LPC[(i / 3) | 0]) + '"/>' + (i === 12 ? '<path d="M14 30H50V52H14Z" fill="#fff"/><path d="M5 32L32 8L59 32Z" fill="#F0303A"/><path d="M27 37h10V52H27Z" fill="#0B1B55"/>' : LPM[i]);
  // právě letěná pasáž: rok 1 úsek 0–11, rok 2+ půlka kapitoly 0–7
  const lpQ = () => (yMode ? yHalfAt(pas, Math.min(t, PEND - 0.01)) : pas * 3 + Math.min(2, Math.floor(t / CHT)));
  // její obrázek a obrázek pasáže za záchytným bodem (12 = domov)
  const lpNow = () => (yMode ? LPH[lpQ()] : lpQ());
  const lpNext = (B) => (B.b >= 4 * PEND ? 12 : yMode ? LPH[B.b / YH] : B.b / CHT);
  const lpNm = (y, q) => (y ? TXTU.yHalf[q] : ZN[q]);
  const lpName = () => lpNm(yMode, lpQ());
  function lpImg(i) {
    const k = "p" + i;
    if (!LIS.im[k]) {
      const im = new Image();
      im.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="240" viewBox="0 0 64 60">' + lpSvg(i) + "</svg>");
      LIS.im[k] = im;
    }
    return LIS.im[k];
  }
  // K56: obrázky se chystají už v menu; dřív v prvních snímcích prvního letu svítily bílé čtverečky
  setTimeout(() => { for (let i = 0; i < 13; i++) lpImg(i); for (let i = 0; i < 4; i++) lisPic(i); for (const k in K7T) k7Img(K7T[k].ic); }, 600);
  function lpDraw(i, x, yy, w) {
    const im = lpImg(i),
      h = (w * 60) / 64;
    svgDraw(im, x - w / 2, yy - h / 2, w, h);
  }
  function lpTile(i, x, yy, w) {
    const h = (w * 60) / 64;
    akRR(AK.sh, x - w / 2 - 2, yy - h / 2 + 1, w + 4, h + 4, 10);
    akRR(AK.w, x - w / 2 - 2, yy - h / 2 - 2, w + 4, h + 4, 10);
    lpDraw(i, x, yy, w);
  }
  // PROCENTO: všude stejné pravidlo = podíl právě letěné pasáže (panel za letu, nadpis a panel po letu, „Nejdál“, žebříček).
  // a, b = začátek a konec pasáže (s od začátku roku); Rudý měsíc pasáže neukazuje, tam je to celá kapitola.
  const BLK = { k: -1, a: 0, b: 1 };
  function lisBl() {
    const q = lpQ(),
      L = yMode ? YH : CHT,
      k = K21.fly ? 900 + pas : (yMode ? 100 : 0) + q;
    if (k === BLK.k) return BLK;
    BLK.k = k;
    BLK.a = K21.fly ? pas * RMP.P : q * L;
    BLK.b = BLK.a + (K21.fly ? RMP.P : L);
    return BLK;
  }
  function lisU() {
    const B = lisBl();
    return Math.max(0, Math.min(1, (pas * PE() + Math.min(t, PE()) - B.a) / (B.b - B.a)));
  }
  const lpPc = (u) => Math.floor(u * 100 + 1e-6);
  const PCT = { n: -1, s: "" };
  function k40Pct() {
    const n = lpPc(lisU());
    if (n !== PCT.n) {
      PCT.n = n;
      PCT.s = n + " %";
    }
    return PCT.s;
  }
  // rok letu a jeho barva (stejné jako .rk1–.rk6 v žebříčku Celkem)
  const lpY = () => (yMode ? yFl : 1);
  const LPYC = ["#A9BEF0", "#1FBF74", "#3D8BFF", "#B05CFF", "#FFD21F", "#F0303A"];
  // kam se hráč dostal nejdál (obrazovka po letu): „Rok 2 · Cesta do centra · 59 %“
  function k40Far() {
    let N = 1,
      q = 0,
      u = 0;
    if (yr >= 2) {
      N = yr;
      const p = Math.min(4 * PEND - 0.01, Math.max(ycU * YH, (ybest - yBase(N)) / yRate(N)));
      if (p > 0) {
        q = Math.floor(p / YH);
        u = p / YH - q;
      } else {
        // v novém roce ještě neletěl: konec toho předchozího
        N--;
        q = N > 1 ? 7 : 11;
        u = 1;
      }
    } else {
      q = Math.min(11, secU);
      u = secU > 11 ? 1 : Math.max(0, Math.min(0.99, (best - SVC[q]) / SV[q]));
    }
    return tx("year", { n: N }) + " · " + (q + 1) + "/" + (N > 1 ? 8 : 12) + " · " + lpNm(N > 1, q) + " · " + lpPc(u) + " %";
  }
  function lisPic(p) {
    if (!LIS.im[p]) {
      const im = new Image();
      im.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="240" viewBox="0 0 64 60">' + PIC[p] + "</svg>");
      LIS.im[p] = im;
    }
    return LIS.im[p];
  }
  // Rudý měsíc: dlaždice s obrázkem kapitoly, na konci pólu rudý měsíc (další kolo)
  function lisTile(x, yy, p) {
    const w = 36,
      h = 34;
    akRR(AK.sh, x - w / 2, yy - h / 2 + 3, w, h, 9);
    akRR(AK.w, x - w / 2, yy - h / 2, w, h, 9);
    if (p < 4) {
      const im = lisPic(p);
      svgDraw(im, x - 16, yy - 15, 32, 30);
    } else {
      akRR(AK.sh, x - 16, yy - 15, 32, 30, 7);
      akDot(AK.r, x, yy, 10);
      akDot(AK.rdd, x - 3, yy - 3, 2.4);
      akDot(AK.rdd, x + 4, yy + 2, 3);
      akDot(AK.rdd, x - 3, yy + 5, 1.6);
    }
  }
  // Rudý měsíc: štítek „KOLO N“, pravý okraj v x; bez x vrátí jen šířku
  const k40Kolo = () => t21("kolo", { n: K21.k }).toUpperCase();
  function lisKolo(x, yy) {
    const lab = k40Kolo(),
      w = akTW(AKF.t, lab) + 20;
    if (x == null) return w;
    akRR(K21C.pd, x - w, yy - 12 + 3, w, 24, 9);
    akRR(K21C.p, x - w, yy - 12, w, 24, 9);
    g.font = AKF.t;
    g.textAlign = "left";
    g.fillStyle = AK.w;
    g.fillText(lab, x - w + 10, yy + 5.5);
  }
  // Panel za letu (klasická hra): obrázek pasáže, název a procento, pod nimi pruh, obrázek další pasáže; tenký lem = barva roku.
  // LPT: xa, xb = středy obrázků, x, w = text a pruh mezi nimi, T = délka přejezdu do další pasáže (s).
  const LPT = { xa: 368, xb: 592, y: 31.5, x: 399, w: 162, T: 0.75 };
  // písmo názvu: 15 px; název, který by se nevešel vedle procenta, dostane menší jen on sám (nemění se s procentem)
  const LPF = "800 13.5px 'Baloo 2',Arial",
    lpPos = (q) => q + 1 + (yMode ? "/8" : "/12");
  const lpMw = () => LPT.w - akNW(AKF.t, "88 %") - 7;
  function lpFont(nm, mw) {
    const w = akTW(AKF.t, nm);
    return w <= mw ? AKF.t : "800 " + Math.floor((60 * mw) / w) / 4 + "px 'Baloo 2',Arial";
  }
  // název, procento a pruh jedné pasáže
  // vedle pruhu poloha pasáže v roce „3/8“ (místo má na nejdelší „12/12“ jen v roce 1, aby se pruh za letu neměnil)
  function lpBody(nm, pc, u, pos) {
    const L = LPT;
    g.textAlign = "left";
    g.font = lpFont(nm, lpMw());
    g.fillStyle = AK.w;
    g.fillText(nm, L.x, 28);
    g.font = AKF.t;
    g.fillStyle = AK.y;
    g.fillText(pc, L.x + L.w - akNW(AKF.t, pc), 28);
    const pw = akNW(LPF, yMode ? "8/8" : "12/12") + 7;
    g.font = LPF;
    g.fillStyle = AK.wl;
    g.fillText(pos, L.x + L.w - akNW(LPF, pos), 44.5);
    lpBar(L.x, 35, L.w - pw, 10, u, AK.y, "#FFEB8A");
    lpStop(L.x, 35, L.w - pw, 10, u);
  }
  function lpBar(x, yy, w, h, u, c, cl) {
    akRR(AK.nv2, x, yy, w, h, h / 2);
    const f = Math.max(h, w * u);
    akRR(c, x, yy, f, h, h / 2);
    if (f > 16) akRR(cl, x + 5, yy + 2, f - 10, 2, 1);
  }
  // K61: ve vlně blesků postup stojí: pruh ztmavne a na jeho konci bliká odznak s bleskem
  function lpStop(x, yy, w, h, u) {
    const a = Math.max(0, Math.min(1, (LT.dark - 0.25) * 2));
    if (a < 0.02) return;
    const ga = g.globalAlpha,
      cx = Math.max(x + 11, Math.min(x + w - 11, x + Math.max(h, w * u))),
      cy = yy + h / 2;
    g.globalAlpha = ga * a * 0.55;
    akRR(AK.sh, x, yy, w, h, h / 2);
    g.globalAlpha = ga * a;
    akDot(AK.sh, cx, cy, 11);
    akDot(Math.floor(flame * 3) % 2 ? AK.y : "#FFEB8A", cx, cy, 9);
    akPoly(AK.nv, [cx + 2, cy - 7, cx - 4.5, cy + 1, cx - 0.5, cy + 1, cx - 2, cy + 7, cx + 4.5, cy - 1.5, cx + 0.5, cy - 1.5]);
    g.globalAlpha = ga;
  }
  // Přelet do další pasáže: obrázek cíle přejede zprava doleva (za sebou smaže starý název a pruh a odkryje nové), vpravo naskočí
  // obrázek další pasáže. Méně efektů: jen prolnutí. Na záchytném bodu (lpSave) k tomu záblesk panelu a „Uloženo“ pod ním.
  // q = naposledy nakreslená pasáž (−1 = nový let, bez animace), o* = co bylo v panelu před přeletem.
  const LPA = { q: -1, on: false, t0: 0, sv: -9, oa: 0, ob: 0, on2: "" };
  function lpSave() {
    LPA.sv = flame;
    toasts.push({ l: 1.7, txt: TXTU.yCk, z: 1, ck: 1, sv: 1 });
  }
  function lpClip(x0, x1) {
    g.beginPath();
    g.rect(x0, 0, x1 - x0, 60);
    g.clip();
  }
  // K102: trasa až k záchytnému bodu (jen když je bod dál než na konci téhle pasáže): vlevo letěná pasáž, tečka = konec každé další,
  // vpravo místo záchytného bodu ve žlutém rámečku; pruh i procenta jsou za celou trasu
  function lpWay() {
    if (!yMode || K21.fly) return false;
    const q = lpQ(), i = yBlOf(q, yP()), a = yBl(yP())[i], e = yBlEnd(i, yP()), n = e - a;
    if (!(n >= 2)) return false;
    const u = Math.max(0, Math.min(1, ((pas * PEND + t) / YH - a) / n)), pc = Math.floor(u * 100) + " %", nm = lpName(), w = 300, x0 = W / 2 - w / 2, xa = x0 + 22, xb = x0 + w - 22, l = xa + 27, r = xb - 27;
    akRR(AK.sh, x0, 14, w, 41, 12);
    akRR(AK.nv, x0, 11, w, 41, 12);
    g.save();
    g.strokeStyle = LPYC[Math.min(6, lpY()) - 1];
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(x0 + 1, 12, w - 2, 39, 11);
    g.stroke();
    g.restore();
    g.textAlign = "left";
    g.font = lpFont(nm, r - l - 48);
    g.fillStyle = AK.w;
    g.fillText(nm, l, 28);
    g.font = AKF.t;
    g.fillStyle = AK.y;
    g.fillText(pc, r - akNW(AKF.t, pc), 28);
    lpBar(l, 35, r - l, 10, u, AK.y, "#FFEB8A");
    for (let k = 1; k < n; k++) {
      const x = l + ((r - l) * k) / n;
      akDot(AK.sh, x, 40, 7.5);
      akDot(u * n >= k ? AK.y : AK.wl, x, 40, 5.5);
    }
    lpTile(LPH[q], xa, 31.5, 40);
    lpTile(e >= 8 ? 12 : LPH[e], xb, 31.5, 40);
    g.save();
    g.strokeStyle = AK.y;
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(xb - 22.5, 10, 45, 42.5, 11);
    g.stroke();
    g.restore();
    return true;
  }
  // K102: odpočet 3–2–1 po pauze a po druhé šanci. Svět stojí (loop nevolá step), prst se dá položit předem.
  function odpStart() {
    ODP.t = csOn() ? 0 : ODP.D * 3;
    ODP.n = 0;
  }
  function odpTick(dt) {
    if (ODP.t <= 0 || st !== "play") return false;
    const n = Math.ceil(ODP.t / ODP.D);
    if (n !== ODP.n) (ODP.n = n), SFX.play("click");
    ODP.t -= dt;
    return true;
  }
  function odpDraw() {
    if (ODP.t <= 0 || st !== "play" || paused) return;
    const x = W / 2, yy = 265, R = 78, z = ODP.t / ODP.D, n = Math.ceil(z), f = z - n + 1;
    g.save();
    g.fillStyle = "rgba(5,11,44,.42)";
    g.fillRect(-600, -300, W + 1200, H + 600);
    akDot(AK.sh, x, yy + 6, R);
    akDot(AK.nv, x, yy, R);
    g.lineCap = "round";
    g.lineWidth = 11;
    g.strokeStyle = AK.nv2;
    g.beginPath();
    g.arc(x, yy, R - 12, 0, 7);
    g.stroke();
    g.strokeStyle = AK.y;
    g.beginPath();
    g.arc(x, yy, R - 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f);
    g.stroke();
    g.font = "800 92px 'Baloo 2',Arial";
    g.textAlign = "center";
    akTxt(String(n), x, yy + 32, AK.w, AK.sh, 5);
    g.restore();
  }
  function lpPanel() {
    if (lpWay()) return;
    const L = LPT,
      A = LPA,
      q = lpQ(),
      a = lpNow(),
      b = lpNext(lisBl()),
      nm = lpName(),
      low = isLowFx();
    if (q !== A.q) {
      A.on = A.q >= 0 && q === A.q + 1;
      A.t0 = flame;
      if (A.q < 0) A.sv = -9;
      A.q = q;
    }
    if (!A.on) {
      A.oa = a;
      A.ob = b;
      A.on2 = nm;
    }
    let p = A.on ? (flame - A.t0) / (low ? 0.3 : L.T) : 1;
    if (p >= 1 || p < 0) {
      A.on = false;
      p = 1;
    }
    // záblesk: rychle naskočí a do 0,7 s dohasne
    const fu = (flame - A.sv) / 0.7,
      fl = fu < 0 || fu > 1 ? 0 : fu < 0.12 ? fu / 0.12 : 1 - (fu - 0.12) / 0.88;
    akRR(AK.sh, 346, 14, 268, 41, 12);
    akRR(AK.nv, 346, 11, 268, 41, 12);
    g.save();
    if (fl > 0) {
      g.globalAlpha = fl * 0.8;
      akRR("#3F6BE6", 346, 11, 268, 41, 12);
      g.globalAlpha = 1;
    }
    g.strokeStyle = LPYC[Math.min(6, lpY()) - 1];
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(347, 12, 266, 39, 11);
    g.stroke();
    g.restore();
    if (p >= 1) {
      lpBody(nm, k40Pct(), lisU(), lpPos(q));
      lpTile(a, L.xa, L.y, 40);
      lpTile(b, L.xb, L.y, 40);
    } else if (low) {
      for (const n of [0, 1]) {
        g.save();
        g.globalAlpha = n ? p : 1 - p;
        lpBody(n ? nm : A.on2, n ? k40Pct() : "99 %", n ? lisU() : 1, lpPos(n ? q : q - 1));
        lpTile(n ? a : A.oa, L.xa, L.y, 40);
        lpTile(n ? b : A.ob, L.xb, L.y, 40);
        g.restore();
      }
    } else {
      // přejezd s plynulým rozjezdem i dojezdem v prvních 80 % času
      const k = Math.min(1, p / 0.8),
        e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2,
        x = L.xb + (L.xa - L.xb) * e;
      if (x > L.x) {
        g.save();
        lpClip(340, x);
        lpBody(A.on2, "99 %", 1, lpPos(q - 1));
        g.restore();
      }
      g.save();
      lpClip(x, 620);
      lpBody(nm, k40Pct(), lisU(), lpPos(q));
      g.restore();
      if (e < 1) lpTile(A.oa, L.xa, L.y, 40);
      // nový cíl vyroste na místě, které přejíždějící obrázek uvolnil
      const r = Math.max(0, Math.min(1, (p - 0.45) / 0.5)),
        z = r <= 0 ? 0 : 1 + 2.2 * Math.pow(r - 1, 3) + 1.2 * Math.pow(r - 1, 2);
      if (z > 0.05) {
        g.save();
        g.globalAlpha = Math.min(1, r * 3);
        g.translate(L.xb, L.y);
        g.scale(z, z);
        lpTile(b, 0, 0, 40);
        g.restore();
      }
      lpTile(a, x, L.y, 40);
    }
    if (fl > 0) {
      g.save();
      g.strokeStyle = AK.y;
      g.globalAlpha = fl * 0.35;
      g.lineWidth = 9;
      g.beginPath();
      g.roundRect(343.5, 6.5, 273, 50, 14);
      g.stroke();
      g.globalAlpha = fl;
      g.lineWidth = 3;
      g.stroke();
      g.restore();
    }
  }
  // „Uloženo“: malý tmavý štítek s fajfkou pod panelem (let je na dalším záchytném bodu)
  function lpSaved(q, yy) {
    const f = AKF.k3,
      w = akTW(f, q.tt) + 33,
      x = W / 2 - w / 2;
    g.globalAlpha = Math.max(0, Math.min(1, q.l * 3, (1.7 - q.l) * 5));
    akRR(AK.sh, x, yy + 3, w, 21, 10.5);
    akRR(AK.nv, x, yy, w, 21, 10.5);
    akDot(AK.gr, x + 12.5, yy + 10.5, 7);
    g.strokeStyle = AK.w;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + 9, yy + 10.5);
    g.lineTo(x + 11.7, yy + 13.2);
    g.lineTo(x + 16.2, yy + 7.8);
    g.stroke();
    g.font = f;
    g.fillStyle = AK.w;
    g.fillText(q.tt, x + 24, yy + 15.5);
    g.globalAlpha = 1;
  }
  // K93 rok 8: uprostřed vteřiny, vpravo rekord (nebo o kolik je hráč za ním), dole pruh k rekordu
  function r8Hud() {
    const s = Math.floor(r8T()),
      T = s + " s",
      nw = R8.wb > 0 && s > R8.wb,
      R = nw ? "nový rekord" : R8.wb ? "rekord " + R8.wb + " s" : "Rok 8";
    akRR(AK.sh, 346, 14, 268, 41, 12);
    akRR(AK.nv, 346, 11, 268, 41, 12);
    g.textAlign = "left";
    g.font = AKF.g;
    akTxt(T, 366, 41, nw ? AK.y : AK.w, AK.sh, 2.5);
    g.font = AKF.t;
    g.fillStyle = nw ? AK.y : AK.wl;
    g.fillText(R, 598 - akTW(AKF.t, R), 34);
    if (R8.wb && !nw) lpBar(490, 40, 108, 6, Math.min(1, r8T() / R8.wb), AK.y, AK.y);
  }
  // pruh nahoře uprostřed
  function lisHud() {
    if (R8.fly) return r8Hud();
    if (!K21.fly) return lpPanel();
    // Rudý měsíc: „KOLO N“, kapitoly a fialový pruh na stejném panelu
    const kw = lisKolo() + 7,
      bw = 180 - kw,
      x0 = W / 2 - 90 + kw,
      yy = 26;
    akRR(AK.sh, 350, yy - 17, 260, 40, 12);
    akRR(AK.nv, 350, yy - 20, 260, 40, 12);
    lpBar(x0 + 9, yy - 5, bw - 18, 10, lisU(), K21C.pl, "#E6DBFF");
    lpStop(x0 + 9, yy - 5, bw - 18, 10, lisU());
    lisTile(x0 - 16, yy, pas);
    lisTile(x0 + bw + 16, yy, pas + 1);
    lisKolo(x0 - 41, yy);
    k84Hud(); // K84: nejbližší soupeř před hráčem
  }
