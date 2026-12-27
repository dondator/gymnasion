  // >>> K32 – PLYNULÝ PŘECHOD MEZI KAPITOLAMI BEZ BRÁNY (roky 2+ a Rudý měsíc)
  // Mezi kapitolami je pás země široký PR.L px, jede rychlostí světa a jeho střed projede Santou přesně v t = PEND.
  // prF(x) = 0 (stará kapitola) … 1 (nová) v místě x na obrazovce; řídí se jím země, oblaka, kopce i domy.
  // Vše plnými barvami: krajina se posouvá a zkosí (jeden drawImage na díl), průhledností mizí jen hory v oparu a měsíc.
  // Konstanty: T = náběh v sekundách letu (šířka pásu; celý přechod = náběh + přelet obrazovky), pre = kolik s před hranicí se
  // začnou chystat vrstvy, klid bez překážek (s): cA = poslední překážka před hranicí, cB = první za ní, cT = nejmenší délka.
  // Stav: on = přechod běží, lo = název kapitoly dole, m = střed pásu na obrazovce, L = šířka, z0/z1 = úseky před/za, hd = klid vyřízen
  const PR = { on: false, lo: false, hd: false, T: 4, pre: 9, cA: 0.8, cB: 0.5, cT: 2, q: null, qi: 0, lt: -1e9, m: 0, L: 1400, z0: 0, z1: 0, sky: {}, c0: null, f0: null };
  const prF = (x) => Math.max(0, Math.min(1, (x - PR.m) / PR.L + 0.5));
  const prQ = () => Math.max(0, Math.min(1, 1 - (PR.m + PR.L / 2) / (VW + PR.L)));
  const prPas = (x) => (PR.on ? Math.floor((x > PR.m ? PR.z1 : PR.z0) / 3) : pas);
  // blízké kulisy se doplňují za pravým okrajem: nejdřív smíšeně, pak už jen nové
  const prScZ = () => (Math.random() < prF(VW + 160) * 1.7 - 0.05 ? PR.z1 : PR.z0);
  // území překážky (pz se zapíše při prvním nakreslení), jinak právě hraná kapitola
  const prPz = (o, pz) => (pz != null ? pz : o && o.pz != null ? o.pz : pas);
  // střed pásu: do hranice se k Santovi blíží podle zbývajícího ČASU (za zbývající vteřiny urazí zbývající dráhu), takže
  // projde Santou přesně v t = PEND i když mezitím přibudou nebo skončí saně (1,6× rychlost); žádný skok, jen se pás
  // proti zemi nepatrně posune. Za hranicí už jede se zemí.
  function prStep(dt, v) {
    if (K21.fly) rokStep();
    else if (R8.fly) r8Step();
    if (!PR.on) {
      if (!yMode || !(pas < 3 || yLp()) || t >= PE()) return;
      const m = PX + baseV(t) * (PE() - t + 0.6 * Math.min(sledT, PE() - t)),
        L = Math.round(baseV(t) * PR.T);
      if (m > VW + L / 2 + 60) return;
      PR.L = L;
      PR.on = PR.lo = true;
      PR.hd = false;
      PR.lt = -1e9;
      PR.m = m;
      PR.z0 = pas * 3 + 2;
      PR.z1 = ((pas + 1) % 4) * 3;
      PR.c0 = skyC.map((c) => c.slice());
      PR.f0 = Object.assign({}, fx);
      return;
    }
    if (LT.ph) PR.lt = dist; // kde skončila bouřka (klid se počítá i od ní)
    if (PR.m > PX) {
      const r = PE() - t;
      if (r > 0) PR.m = PX + ((PR.m - PX) * r) / (r + dt);
      else PR.m = PX + v * r;
    } else PR.m -= v * dt;
    if (PR.m + PR.L / 2 < -260) {
      PR.on = false;
      BG.z = zi;
      BG.p = -1;
      if (R8.fly) r8Step();
      if (K21.fly) rokStep(); // K60: hned v tomtéž kroku, jinak by jeden snímek problikl starý vzhled
    }
  }
  // klid na hranici: poslední překážka staré kapitoly doletí k Santovi nejpozději PR.cA s před hranicí, další nejdřív
  // PR.cB (+ Y16.cN roku, K39) s za ní a zároveň PR.cT s po ní (měřeno od okraje překážky). Rozhoduje se jednou, při první překážce, která by do
  // klidu spadla. Dárky a bonusy v klidu být smějí. Vrací true = teď překážku netvořit.
  function prHold() {
    if (!PR.on || PR.hd || PR.m <= PX) return false;
    const bv = baseV(t),
      x = VW + 140;
    if (x < PR.m - PR.cA * bv) return false;
    let e = Math.max(PR.m - PR.cA * bv, PX + PR.lt - dist);
    for (const o of obs.concat(lcs)) if (!o.gone) e = Math.max(e, o.x + (o.spin ? o.len / 2 : (Math.abs(Math.cos(o.a)) * o.len) / 2));
    PR.hd = true;
    nextObs = dist + Math.max(PR.m + (PR.cB + yCalm()) * bv, e + PR.cT * bv + 100) - x; // 100 = polovina delší ležaté překážky
    return nextObs > dist;
  }
  // koule, holubi, kulové blesky: žádná, která by k Santovi doletěla v klidu (varování 1,1–1,5 s + let asi 0,7 s)
  const prHoldBall = () => PR.on && PR.m > PX && PE() - t < 2.8;
  // řetězy a ledové brány patří jen do své kapitoly; před hranicí ani do klidu (řetěz vzniká až o 300 px dál než překážka)
  const prNoK6 = (x) => PR.on && (PR.m > PX ? x + 300 > PR.m - PR.cA * baseV(t) : false);
  // přelet hranice (yNextPas, k21Round)
  function prCross() {
    nextBall = Math.max(nextBall, t + 1.5 + yCalm());
    if (!PR.on) nextObs = Math.max(nextObs, dist + baseV(t) * PR.cT);
  }
  // předkreslení: PR.pre s před hranicí se začnou chystat vrstvy další kapitoly, každý snímek nejvýš jedna věc, takže
  // první snímek přechodu už nic velkého nekreslí. Volá drawWorldBack (potřebuje kameru světa). Hotové vrstvy se do začátku
  // přechodu „osahávají“, aby je úklid pruhů nesmazal.
  function prPre() {
    if (st !== "play" || !yMode || !(pas < 3 || yLp()) || t < PE() - PR.pre || t >= PE()) {
      PR.q = null;
      return;
    }
    const z = ((pas + 1) % 4) * 3;
    if (!PR.q) {
      const Z = bgZone(z);
      PR.q = Z.L.filter((l) => l.lo || !lowFx).map((l) => () => bgTouch(l));
      if (R3.z[z] === 4) for (const l of r4Str(z)) PR.q.push(() => bgTouch(l)); // K43
      if (!lowFx) for (const k of new Set((BGDL[WL[z].gr] || []).filter((q) => typeof q === "string"))) PR.q.push(() => ((R3.sc = 1), spr("gd" + k, -4000, 0, ...BGDS[k], BGD[k]), (R3.sc = 0), undefined));
      if (lowFx && WL[z].aur) PR.q.push(() => aurLow(-4000));
      PR.q = PR.q.map((f) => () => rokAs(R3.z[z], f)); // K60: vrstvy ve vzhledu své kapitoly
      PR.qi = 0;
    }
    // (změna velikosti okna nebo úsporného režimu: chybějící vrstva se nakreslí znovu, zase po jedné)
    for (let i = 0; i < PR.qi; i++) if (PR.q[i]() === 1) return;
    while (PR.qi < PR.q.length) if (PR.q[PR.qi++]() !== 0) return;
  }
  function prCol() {
    const u = ease(prQ()),
      A = WL[PR.z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) skyC[a][b] = PR.c0[a][b] + (A.sky[a][b] - PR.c0[a][b]) * u;
    for (const q of ["aur", "fog", "star", "cl", "city", "ice", "storm"]) fx[q] = PR.f0[q] + ((A[q] || 0) - PR.f0[q]) * u;
  }
  // pruh vrstvy se svislým posunem D·s(x), s(x) = lineární náběh od xa (0) do xb (1). Kreslí se po svislých sloupcích
  // se stejným posunem v celých pixelech, tedy 1:1 bez přepočítávání obrazu (zkosení přes transform bylo na CPU 3× dražší)
  function prSkew(l, xa, xb, D) {
    bgStrip(l.id, dist * l.par, l.top, l.h, l.P, l.fn, (c, S, x0) => {
      const m = g.getTransform(),
        N = Math.round(D * S),
        w1 = Math.ceil(VW * S),
        sx = Math.round(-x0 * S),
        y0 = Math.round(m.d * l.top + m.f),
        ex = Math.round(m.e),
        off = (px) => Math.round(N * Math.max(0, Math.min(1, (px / S - xa) / (xb - xa)))),
        st = Math.max(2, Math.floor(Math.abs((xb - xa) * S) / Math.max(1, N)));
      g.setTransform(1, 0, 0, 1, 0, 0);
      let a = 0,
        o = off(0);
      for (let x = st; ; x += st) {
        const e = x >= w1,
          q = e ? NaN : off(x);
        if (q === o) continue;
        const b = e ? w1 : x;
        if (o < N) g.drawImage(c, sx + a, 0, b - a, c.height, ex + a, y0 + o, b - a, c.height);
        if (e) break;
        a = b;
        o = q;
      }
      g.setTransform(m);
    });
  }
  // panorama: domy vyrůstají zpoza kopců po jednom, zprava doleva
  // (1:1 v celých pixelech bez přepočítávání obrazu; sousední domy se stejným posunem jedním drawImage, pod zemí se nekreslí)
  function prRise(l, seed, D) {
    bgStrip(l.id, dist * l.par, l.top, l.h, l.P, l.fn, (c, S, x0) => {
      const B = PR.sky[seed] || [],
        m = g.getTransform(),
        ox = Math.round(m.a * x0 + m.e),
        oy = Math.round(m.d * l.top + m.f),
        bt = Math.round((500 - l.top) * S);
      let a0 = 0,
        a1 = -1,
        d0 = 0;
      const put = () => {
        const h = Math.min(c.height, bt - d0);
        if (a1 > a0 && h > 0) g.drawImage(c, a0, 0, a1 - a0, h, ox + a0, oy + d0, a1 - a0, h);
        a1 = -1;
      };
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (let rep = 0; rep < 2; rep++)
        for (let i = 0; i < B.length; i++) {
          const a = B[i].x + rep * l.P - 3,
            b = (i + 1 < B.length ? B[i + 1].x : l.P) + rep * l.P - 3,
            X = x0 + a;
          if (X > VW || X + b - a < 0) continue;
          const u = 1 - ease((prF(X + (b - a) / 2) - 0.05) / 0.8);
          if (u >= 1) continue;
          const d = Math.round(((B[i].bh || (seed > 50 ? 260 : 150)) + D) * u * S),
            s0 = Math.max(0, Math.round(a * S)),
            s1 = Math.min(c.width, Math.round(b * S));
          if (a1 === s0 && d === d0) a1 = s1;
          else {
            put();
            a0 = s0;
            a1 = s1;
            d0 = d;
          }
        }
      put();
      g.setTransform(m);
    });
  }
  function prHaze(l, a, col) {
    if (a <= 0.01) return;
    g.globalAlpha = a;
    bgStrip(l.id, dist * l.par, l.top, l.h, l.P, l.fn);
    g.fillStyle = col;
    g.fillRect(0, l.top + l.h - 1, VW, 492 - l.top - l.h);
    g.globalAlpha = 1;
  }
  const PR_MC = (T) => (T.k === "ice" ? BGICE.m[0] : T.m[0]);
  function prBack(mA) {
    const q = prQ(),
      A = bgZone(PR.z0),
      N = bgZone(PR.z1),
      up = N.T.k === "cloud", // stoupání nad mraky: celé město klesá pod nás
      La = WL[PR.z0],
      Lb = WL[PR.z1];
    BG.fr++;
    BG.z = zi;
    BG.p = -1;
    const l0 = R3.z[PR.z0],
      l1 = R3.z[PR.z1],
      ml = (l) => (l === 4 ? r4Moon() : mA);
    if (l0 !== l1) {
      // K60: jiný vzhled v dalším kole Rudého měsíce: měsíce se prolnou
      const u = ease(q);
      if (u < 0.99) moonSpr(La, ml(l0) * (1 - u), l0);
      if (u > 0.01) moonSpr(Lb, ml(l1) * u, l1);
    } else if (R3.on || !!La.big === !!Lb.big) moonSpr(La, ml(l0));
    else {
      // velký měsíc hvězdné noci se plynule zmenší: uložený obrázek velkého měsíce se jen kreslí menší
      const c = SPR.get("moon1" + (lowFx ? 1 : 0) + (K21.fly ? "r" : ""));
      if (!c || !La.big) moonSpr(La, mA);
      else {
        const r = (c.width / sprK / 2) * (1 + (46 / 66 - 1) * ease(q * 1.1));
        g.globalAlpha = mA;
        g.drawImage(c, 800 - r, 112 - r, 2 * r, 2 * r);
        g.globalAlpha = 1;
      }
    }
    if (R3.b > 0) r4Sky();
    const xs = (f) => PR.m + (f - 0.5) * PR.L, // místo na obrazovce, kde prF = f
      ok = (l) => l.lo || !lowFx,
      mt = (Z) => Z.T.k === "hills" || Z.T.k === "ice";
    const old = (i) => rokAs(l0, () => old0(i)),
      nw = (i) => rokAs(l1, () => nw0(i));
    const old0 = (i) => {
      const l = A.L[i];
      if (!ok(l)) return;
      if (up) {
        const D = Math.round(ease(q * 1.15) * [270, 330, 90][i]);
        g.save();
        g.translate(0, D);
        bgStrip(l.id, dist * l.par, l.top, l.h, l.P, l.fn);
        g.restore();
      } else if (!i && mt(A)) prHaze(l, 1 - ease(q * 1.6 - 0.1), PR_MC(A.T));
      else prSkew(l, xs(0.15), xs(1), 492 - l.top);
    };
    const nw0 = (i) => {
      const l = N.L[i];
      if (!ok(l)) return;
      if (!i && mt(N)) prHaze(l, ease(q * 1.8 - 0.5), PR_MC(N.T));
      else if (N.T.k === "city" && i < 2) prRise(l, (i ? 51 : 41) + PR.z1, 70);
      else if (N.T.k === "ice" && i === 1) {
        // moře s krami: hladina musí zůstat vodorovná, vystoupá celá najednou (za ustupujícími oblaky)
        g.save();
        g.translate(0, Math.round((1 - ease(q * 1.5 - 0.1)) * (492 - l.top)));
        bgStrip(l.id, dist * l.par, l.top, l.h, l.P, l.fn);
        g.restore();
      } else prSkew(l, xs(0.62), xs(0.05), 492 - l.top);
    };
    // vzadu hory a panorama, pak kopce staré kapitoly (kryjí patu toho, co za nimi vyrůstá)
    old(0);
    nw(0);
    if (N.T.k === "city") nw(1);
    old(1);
    if (N.T.k !== "city") nw(1);
    nw(2);
    old(2);
    if (A.L[3]) old(3);
    if (N.L[3]) nw(3);
    const bgx = dist * 0.35;
    for (const o of sc) {
      const x = o.wx - bgx;
      let D = 0;
      if (o.z === PR.z0 && up) D = ease(q * 1.1) * 400;
      else if (o.z === PR.z0 && A.T.k === "cloud") D = prF(x) * 110;
      if (D > 360) continue;
      if (D) {
        g.save();
        g.translate(0, Math.round(D));
      }
      drawSc(o, x);
      if (D) g.restore();
    }
  }
  const prDeco = (x, gt) => {
    const a = WL[PR.z0].gr,
      b = WL[PR.z1].gr;
    if (a === b) return true;
    const f = prF(x);
    // ve městě až za koncem sněhového pásu (ten se kreslí přes zem), jinak kousek dřív
    return gt === a ? f < 0.3 : b === "street" ? prF(x - 60) >= 1 : f > 0.72;
  };
  function prGround() {
    const a = WL[PR.z0].gr,
      b = WL[PR.z1].gr,
      z = zi;
    // spodní (pevná) země: město pod oblaky, led pod oblaky, ulice pod sněhem
    zi = b === "cloud" ? PR.z0 : PR.z1;
    try {
      drawGround();
    } finally {
      zi = z;
    }
    if (a === "snow" && b === "street") prSnow();
  }
  // sníh přes ulici: spodní okraj se zvedá od kraje obrazu až k obrubníku, na silnici zbývají stále menší ostrůvky
  function prSnow() {
    const f1 = (x) => {
      const u = prF(x),
        n = Math.sin((x + dist) / 61) * 9 + Math.sin((x + dist) / 23) * 4;
      const e = Math.max(0, Math.min(1, u * 1.25));
      return GROUND + 19 + (1 - ease(e)) * 62 + n * Math.min(1, e * 4) * (1 - e);
    };
    const xe = Math.min(W + 20, PR.m + PR.L / 2);
    if (xe <= 0) return;
    const top = (x) => GROUND + 1 + Math.sin((x + dist) / 70) * 4 + Math.sin((x + dist) / 23) * 1.5,
      sh = (x) => GROUND + 30 + Math.sin((x + dist) / 120) * 5 + Math.sin((x + dist) / 47) * 2;
    const band = (c, a, b) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, a(0));
      for (let x = 10; x < xe; x += 10) g.lineTo(x, a(x));
      g.lineTo(xe, a(xe));
      g.lineTo(xe, b(xe));
      for (let x = Math.ceil(xe / 10) * 10 - 10; x >= 0; x -= 10) g.lineTo(x, b(x));
      g.fill();
    };
    // ostrůvky sněhu na silnici
    for (let k = 0; k < 2; k++) {
      g.fillStyle = k ? "#FFFFFF" : R3.G.str[3];
      g.beginPath();
      for (let i = 0; i < 26; i++) {
        const x = ((((i * 113 + (i % 5) * 37 - dist) % 2938) + 2938) % 2938) - 200,
          u = prF(x);
        if (u <= 0.15 || u >= 0.99 || x > W + 80) continue;
        const r = (1 - u) * (34 + ((i * 7) % 5) * 13),
          y0 = GROUND + 37 + ((i * 11) % 4) * 7;
        if (r < 5) continue;
        g.moveTo(x + r, y0 + (k ? 0 : 3));
        g.ellipse(x, y0 + (k ? 0 : 3), r, r * 0.17 + 1.5, 0, 0, 7);
        g.moveTo(x + r * 1.5, y0 + 2 + (k ? 0 : 3));
        g.ellipse(x + r * 0.8, y0 + 2 + (k ? 0 : 3), r * 0.7, r * 0.12 + 1, 0, 0, 7);
      }
      g.fill();
    }
    band(R3.G.snow[1], top, (x) => f1(x) + 5);
    band("#FFFFFF", top, (x) => Math.min(f1(x), Math.max(sh(x), GROUND + 19)));
  }
  // moře oblaků s hustotou podle místa: obláčky zprava přibývají a rostou (nad mraky), nebo řídnou (na pól)
  function prSea() {
    const Ca = WL[PR.z0].gr === "cloud",
      Cb = WL[PR.z1].gr === "cloud";
    if (!Ca && !Cb) return;
    const T = BGT[Ca ? PR.z0 : PR.z1],
      s = (x) => ease(Cb ? prF(x) * 1.35 - 0.05 : 1.2 - prF(x) * 1.35);
    for (let k = 0; k < 2; k++) {
      g.fillStyle = T.gc[1 - k];
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const x = ((((i * 83 + k * 41 - dist) % 1328) + 1328) % 1328) - 90,
          u = s(x);
        if (u <= 0.02) continue;
        const r = ((k ? 30 : 36) + ((i * 7 + k * 3) % 4) * 6) * (0.35 + 0.65 * u),
          yy = GROUND + (k ? 34 : 16) + (i % 3) * 5 + (1 - u) * 62;
        g.moveTo(x + r, yy);
        g.arc(x, yy, r, 0, 7);
      }
      // výplň pod obláčky
      const y0 = k ? 38 : 9;
      g.moveTo(0, H + 40);
      for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, GROUND + y0 + (1 - s(x)) * 76);
      g.lineTo(W + 20, H + 40);
      g.fill();
    }
  }
  // <<< K32
  // konec domova: v roce nový rok, při prvním dohrání odemčení roku; v obou případech scénka
  function yHomeEnd() {
    let scene = false,
      fin7 = false;
    if (yLast()) {
      // K92: dolet domů v posledním roce = konec hry. Místo útěku Krampuse usmíření (K93, yPeace), po obrazovce letu karta s tajným rokem 8 (yFinCard)
      yFrom = yr;
      yr = YMAX + 1;
      yCkReset();
      yOld = YMAX;
      LS.set("xm-santa-yfs", YMAX);
      fin7 = true;
      scene = true;
    } else if (yMode && !yOldOn()) {
      // K16: dokončen aktuální rok → další rok od začátku (starší rok z přepínače mapy rok nemění)
      yFrom = yr;
      yr = Math.min(31, yr + 1);
      yCkReset();
      scene = true;
    } else if (!yMode && (yr < 2 || tYS)) {
      yFrom = yr < 2 ? 1 : yr - 1;
      yr = Math.max(2, yr);
      // K16: po dohrání příběhu se tlačítko Hrát a mapa přepnou na rok 2
      yPick = true;
      yOld = 0;
      yCkReset();
      scene = true;
    }
    tYS = false;
    LS.set("xm-santa-yr", yr);
    fin(); // K30: odměna 1 500 za dokončený rok se připisuje už ve fin() (PENC.rok)
    if (scene) {
      C3.peace = fin7;
      if (fin7) C3.lit = true;
      st = "ynew";
      ynT = 0;
      ySkipF = false;
      return;
    }
    st = "dead";
    deadT = 9;
    hidden = true;
    showEnd();
  }
  // K92: karta po dohrání posledního roku (jednou; znovu jde ukázat z __t). Tlačítko vede do mapy, kde se vybírá rok.
  function yFinCard() {
    const w = k7Win('<div class="ak-pzt">' + TXTU.finT + '</div><div class="yfk"><span id="yFinK"></span><p><b>Krampus je tvůj!</b> I s Ohnivou metlou.</p><button class="ak-btn sec" id="yFinO">Nasadit</button></div><p>' + TXTU.finP + '</p><div class="yfb"><button class="ak-btn main" id="yFinB">' + ai("play") + TXTU.finB + '</button><button class="ak-btn sec" id="yFinM">' + ai("map") + TXTU.map + "</button></div>", "in-w yfin");
    if (!w) return;
    // K96: velká cena za rok 7 = Krampus s Ohnivou metlou (kusy za medaili yr5 = rok 7)
    w.querySelector("#yFinK").appendChild(k17Ava("kramp", null, 92, { d: 1 }));
    w.querySelector("#yFinO").addEventListener("click", (e) => {
      e.stopPropagation();
      if (!has("char", "kramp")) return;
      sel.char = "kramp";
      sel.rocket = "metla";
      LS.set("xm-santa-sel3", sel);
      e.currentTarget.textContent = "Nasazeno";
      e.currentTarget.disabled = true;
    });
    w.querySelector("#yFinB").addEventListener("click", (e) => {
      e.stopPropagation();
      yFinPick(8);
      start();
    });
    w.querySelector("#yFinM").addEventListener("click", (e) => {
      e.stopPropagation();
      showMenu();
      mapOpen();
    });
  }
  // útěk Krampuse po finále (úvod dalšího roku); časy v CVF / CVS
  const CYG = [
    [0, 0, 0, 0.5],
    [0.4, 55, -22, 0.5],
    [0.9, 215, -150, 0.48],
    [1.4, 440, -285, 0.45],
    [1.8, 690, -380, 0.42],
    [2.3, 1000, -470, 0.4],
  ];
  // >>> K93 – KONEC POSLEDNÍHO ROKU: Santa donese Krampusovi dárek, ten ho rozbalí, přestane krást a jdou spolu slavit.
  // 0,3–1,7 Santa jde ke svázanému Krampusovi · 1,7 Krampus se lekne · 2,1–2,6 dárek přeletí, světla spadnou · 2,9 radost ·
  // 4,3–6,2 oba jdou do domu, dveře se otevřou a zavřou · 6,8 v okně jsou oba · 8,6 konec, po letu karta yFinCard.
  const YPE = 8.6;
  function yPeace() {
    const T = ynT,
      S = C3.S,
      K = C3.K,
      hx = homeX(),
      G = GROUND - 18,
      ky = GROUND + 6 - 40,
      kx = hx + CH.k,
      dv = hx - 20,
      x1 = kx - 74;
    HS.flash = Math.max(0, HS.flash - 0.03);
    S.sx = S.sy = 1;
    S.rot = 0;
    S.flip = S.rocket = S.flame = false;
    const a = ease(csLin(T, 0.3, 1.7)),
      b = csLin(T, 4.6, 6.2);
    let sx = PX + 56 + (x1 - PX - 56) * a + (dv - x1) * b;
    S.walk = (T > 0.3 && T < 1.65) || (b > 0 && b < 1);
    y = G - 13 * Math.abs(Math.sin(Math.max(0, T - 3) * 6.5)) * (T < 4.05 ? 1 : 0);
    if (T > 6.1) S.sx = S.sy = 1 - 0.25 * csLin(T, 6.1, 6.35);
    hidden = T > 6.35;
    dx = sx - PX;
    const c = csLin(T, 4.3, 5.6);
    K.on = T < 5.8;
    K.back = K.snow = false;
    K.s = 1.2 * (1 - 0.25 * csLin(T, 5.55, 5.8));
    K.x = kx + (dv - kx) * c;
    K.y = ky - 20 * Math.abs(Math.sin(Math.max(0, T - 2.9) * 6)) * (T < 4.0 ? 1 : 0) - (c > 0 && c < 1 ? Math.abs(Math.sin(T * 13)) * 5 : 0);
    K.rot = 0;
    K.flip = T > 0.9 && T < 4.2;
    K.tied = 1 - csLin(T, 2.2, 2.65);
    K.pose = T < 1.7 ? "grumpy" : T < 2.75 ? "scared" : "happy";
    if (K.tied < 0.34) C3.gar = 1;
    csSnd(T, 2.9, 24, "finale");
    if (T > 2.9 && csEv(9)) spk(K.x - 20, K.y - 20, 16, { sp: 220, ml: 0.8, s: 7, c: "#FFD21F" });
    csFxStep(1 / 60, 0);
    if (ySkipF || C3.skip || T > YPE) {
      C3.peace = false;
      st = "dead";
      deadT = 9;
      hidden = true;
      csReset();
      showEnd();
      yFinCard();
    }
  }
  const yPeSrd = (x, yy, s) => {
    g.save();
    g.translate(x, yy);
    g.scale(s, s);
    g.fillStyle = "#F0303A";
    g.beginPath();
    g.moveTo(0, 9);
    g.bezierCurveTo(-16, -3, -9, -14, 0, -6);
    g.bezierCurveTo(9, -14, 16, -3, 0, 9);
    g.fill();
    g.restore();
  };
  // dárek v rukou a srdíčka
  function yPeaceDraw(sx) {
    const T = ynT,
      K = C3.K,
      u = csLin(T, 2.1, 2.6),
      gx = u < 1 ? sx + 26 + (K.x - 30 - sx - 26) * u : K.x + (K.flip ? -30 : 30),
      gy = u < 1 ? y - 2 - 46 * Math.sin(u * Math.PI) : K.y + 6;
    if (K.on) {
      g.save();
      g.translate(gx, gy);
      g.scale(1.25, 1.25);
      akGiftPic(AKGP[0][0], 11.5, -0.06);
      g.restore();
    }
    bubble(K.x + 2, K.y - 62, "!", T > 1.7 && T < 2.7 ? Math.min((T - 1.7) * 6, (2.7 - T) * 4) : 0);
    for (let i = 0; i < 5; i++) {
      const q = (T - 2.95 - i * 0.22) / 1.3;
      if (q > 0 && q < 1) yPeSrd((sx + K.x) / 2 + (i - 2) * 24 + Math.sin(q * 5 + i) * 7, K.y - 46 - q * 78, 1.3 * Math.min(1, q * 5, (1 - q) * 4));
    }
  }
  // okno domu: po zavření dveří jsou v něm vidět oba a z komína letí srdíčka
  function yPeaceOkno(x, yb) {
    const T = ynT,
      a = csLin(T, 6.8, 7.1);
    if (a <= 0) return;
    const wy = yb - 114;
    g.save();
    g.beginPath();
    g.rect(x + 42, wy, 50, 44);
    g.clip();
    const h = 44 * (1 - a),
      b = Math.sin(T * 7) * 2;
    cC(g, "#5A3426", x + 80, wy + 34 + h - b, 11);
    g.fillStyle = "#FFF1C2";
    for (const d of [-1, 1]) {
      g.beginPath();
      g.moveTo(x + 80 + d * 4, wy + 26 + h - b);
      g.lineTo(x + 80 + d * 12, wy + 11 + h - b);
      g.lineTo(x + 80 + d * 10, wy + 29 + h - b);
      g.fill();
    }
    cC(g, "#FFD2B0", x + 56, wy + 36 + h + b, 10);
    cC(g, "#fff", x + 56, wy + 43 + h + b, 9);
    g.fillStyle = "#F0303A";
    g.beginPath();
    g.moveTo(x + 45, wy + 31 + h + b);
    g.lineTo(x + 58, wy + 10 + h + b);
    g.lineTo(x + 67, wy + 31 + h + b);
    g.fill();
    cR(g, "#fff", x + 44, wy + 29 + h + b, 24, 5, 2);
    g.restore();
    cR(g, "#7C1F14", x + 65.5, wy, 3, 44);
    for (let i = 0; i < 3; i++) {
      const q = (T - 6.9 - i * 0.4) / 1.4;
      if (q > 0 && q < 1) yPeSrd(x + 77 + Math.sin(q * 5 + i) * 10, yb - 262 - q * 60, 1.5 * Math.min(1, q * 5, (1 - q) * 4));
    }
  }
  // <<< K93
  function yScene(dt) {
    ynT += dt;
    flame += dt;
    if (C3.peace) return yPeace();
    const T = ynT,
      V = C3.V,
      S = C3.S,
      K = C3.K,
      hx = homeX(),
      G = GROUND - 18,
      gy = csGy(),
      ky = GROUND + 6 - 40,
      kx = hx + CH.k,
      seatX = hx + CH.seat,
      seatY = gy - 23;
    HS.flash = Math.max(0, HS.flash - dt * 2);
    // --- Krampus
    K.on = T < V.sit;
    K.s = 1.2;
    K.snow = false;
    K.rot = 0;
    K.back = false;
    if (C3.short && T < V.hop) {
      K.x = kx;
      K.y = ky;
      K.pose = "scared";
      K.tied = 0;
      K.flip = false;
    } else if (T < V.wig) {
      K.x = kx;
      K.y = ky;
      K.pose = "grumpy";
      K.tied = 1;
      K.flip = false;
    } else if (T < V.sneak) {
      K.x = kx + Math.sin(T * 34) * 2.2;
      K.y = ky;
      K.pose = "grumpy";
      K.tied = 1 - csLin(T, V.wig, V.sneak - 0.15);
      C3.gar = K.tied < 0.34 ? 1 : 0;
      K.flip = T > V.sneak - 0.2;
    } else if (T < V.hop) {
      const u = csLin(T, V.sneak, V.hop);
      K.x = kx + (hx - 292 - kx) * u;
      K.y = ky - Math.abs(Math.sin(u * Math.PI * 5)) * 4;
      K.pose = "stand";
      K.rot = 0.14;
      K.flip = true;
      K.tied = 0;
      K.back = true;
      C3.gar = 1;
    } else {
      const u = csLin(T, V.hop, V.sit),
        x0 = C3.short ? kx : hx - 292;
      K.x = x0 + (seatX - x0) * u;
      K.y = ky + (seatY - ky) * u - (C3.short ? 110 : 66) * Math.sin(u * Math.PI);
      K.pose = "happy";
      K.flip = true;
      K.rot = 0.3 - 0.6 * u;
      K.tied = 0;
      K.back = !C3.short && u < 0.25;
    }
    // --- souprava
    C3.rider = T >= V.sit;
    if (C3.rider && csEv(8)) {
      C3.rv += 1.6;
      C3.soot = 0;
      C3.smoke = false;
    }
    C3.dh = 12 * csBump(T, V.sit, V.sit + 0.3);
    C3.look = ease(csLin(T, V.sit + 0.05, V.sit + 0.2)) - ease(csLin(T, V.whip - 0.2, V.whip - 0.05)) + ease(csLin(T, V.go + 0.6, V.go + 0.8));
    C3.laugh = ease(csLin(T, V.sit + 0.1, V.sit + 0.3)) - ease(csLin(T, V.whip - 0.25, V.whip - 0.1)) + ease(csLin(T, V.go + 0.65, V.go + 0.85));
    C3.whip = csBump(T, V.whip - 0.04, V.go - 0.02);
    C3.gal = T > V.whip + 0.08 ? 1 : 0;
    C3.dr = -0.3 * csBump(T, V.whip, V.go + 0.25);
    C3.bob = csLin(T, V.go, V.go + 0.5);
    const P = csHerm(CYG, T - V.go);
    csRigGo(dt, hx + CH.rig - 9 * ease(csLin(T, V.whip, V.go)) + (T > V.go ? P[0] + 9 : 0), gy + P[1], P[2], T > V.go ? 60 : -1, 0.03 * (1 - csLin(T, V.sit, V.go)) - 0.1 * csBump(T, V.whip, V.go + 0.1));
    C3.hide = T > V.go + 2.3;
    for (let i = 0; i < 3; i++) if (T > V.go + 0.3 + i * 0.22 && csEv(9 + i)) {
      csSpill(i + 2, 0.55 + i * 0.07, 0);
      SFX.cs("kfall", i);
    }
    csSnd(T, V.sit + 0.1, 24, "klaugh");
    csSnd(T, V.go, 25, "kfly");
    // --- Santa
    S.sx = S.sy = 1;
    S.rot = 0;
    S.flip = S.walk = false;
    if (C3.short) {
      const c = csLin(T, V.go + 0.5, V.yEnd);
      S.flame = S.rocket = true;
      dx = 50 + c * c * 800;
      y = 320 + Math.sin((homeT + T) * 3) * 6 * (1 - c) - 18 * csBump(T, V.sit + 0.1, V.sit + 0.4) - c * c * 170;
      S.rot = -0.3 * ease(c * 3);
    } else {
      const tw = V.go + 0.95,
        tr = V.go + 1.3,
        ti = V.go + 1.5,
        tl = V.go + 1.75,
        c = csLin(T, tl, V.yEnd);
      let sx = PX + 56 - 30 * ease(csLin(T, tw, tr)) + c * c * 800;
      S.walk = T > tw && T < tr;
      S.flip = T > tw && T < tr + 0.1;
      S.rocket = T >= tr;
      S.flame = T >= ti;
      S.sy = 1 - 0.1 * csBump(T, V.go + 0.1, tw) + 0.1 * csBump(T, tr, tr + 0.2) - 0.12 * csBump(T, ti, tl) + 0.1 * csBump(T, tl, tl + 0.3);
      S.rot = 0.12 * csBump(T, V.go + 0.1, tw) - 0.5 * ease(csLin(T, tl, tl + 0.5)) + 0.2 * ease(csLin(T, tl + 0.5, V.yEnd));
      if (T > ti && T < tl) sx += Math.sin(T * 60) * 1.2;
      dx = sx - PX;
      y = G - 12 * csBump(T, V.cal + 0.3, V.cal + 0.6) - 16 * csBump(T, V.sit + 0.1, V.sit + 0.4) - c * c * 330;
    }
    csFxStep(dt, 0);
    csFallStep(dt, 0);
    if (ySkipF || C3.skip || T > V.yEnd) {
      st = "dead";
      deadT = 9;
      hidden = true;
      csReset();
      showEnd();
    }
  }
  const YFW = [
    [-170, 0, "#fde047"],
    [150, 1, "#f472b6"],
    [-40, 2, "#60a5fa"],
    [230, 0, "#34d399"],
    [-250, 1, "#f97316"],
    [60, 2, "#a78bfa"],
    [190, 1, "#fde047"],
    [-120, 0, "#f87171"],
    [10, 1, "#60a5fa"],
  ];
  // kalendář nad střechou se přetočí na nový rok (T = čas útěku, přetočení v C3.V.cal)
  function csCal(T, x, yb, h) {
    const cA = Math.max(0, Math.min(1, (T - C3.V.cal + 0.7) / 0.35)),
      ccx = x - 270,
      ccy = yb - h - 70;
    if (cA > 0) {
      const sc = 0.6 + 0.4 * (1 - (1 - cA) * (1 - cA)),
        F = T - C3.V.cal;
      g.save();
      g.translate(ccx, ccy + Math.sin(flame * 2) * 3);
      g.scale(sc, sc);
      g.globalAlpha = cA;
      g.fillStyle = "rgba(253,230,138,.16)";
      g.beginPath();
      g.arc(0, 0, 84, 0, 7);
      g.fill();
      g.fillStyle = "#fff7ed";
      g.beginPath();
      g.roundRect(-46, -50, 92, 102, 12);
      g.fill();
      g.fillStyle = "#dc2626";
      g.beginPath();
      g.roundRect(-46, -50, 92, 26, [12, 12, 0, 0]);
      g.fill();
      g.fillStyle = "#7f1d1d";
      for (const kx of [-22, 22]) {
        g.beginPath();
        g.arc(kx, -50, 4.5, 0, 7);
        g.fill();
      }
      let num = yFrom,
        sy = 1;
      if (F > 0 && F < 0.5) {
        sy = Math.abs(Math.cos((F / 0.5) * Math.PI));
        num = F < 0.25 ? yFrom : yr;
      } else if (F >= 0.5) num = yr;
      g.save();
      g.translate(0, 14);
      g.scale(1, Math.max(0.04, sy));
      g.fillStyle = "#7c2d12";
      g.font = "800 54px 'Baloo 2',Arial";
      g.textAlign = "center";
      g.fillText(String(num), 0, 19);
      g.restore();
      if (F >= 0.5 && F < 1.6) {
        g.strokeStyle = "rgba(253,224,71," + Math.max(0, 1 - (F - 0.5) / 1.1) + ")";
        g.lineWidth = 4;
        g.beginPath();
        g.arc(0, 0, 62 + (F - 0.5) * 70, 0, 7);
        g.stroke();
      }
      g.restore();
      g.textAlign = "left";
    }
  }
  const YSTAR =
    '<svg viewBox="0 0 24 24" style="width:1em;height:1em;vertical-align:-2px"><path d="M12 2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17l-6 3.4 1.3-6.7-5-4.7 6.8-.8z" fill="currentColor"/></svg>';
  function rankH(R, w, cls) {
    return (
      '<div class="pro' +
      (cls || "") +
      '"><span class="prm">' +
      medal(R.col, R.i, 44) +
      '</span><span class="prt"><b>' +
      R.nm +
      '</b><span class="prb"><i id="rkI" style="width:' +
      w +
      '%"></i></span></span><span class="prn">' +
      medal(RANK[R.nx][2], R.nx, 22) +
      "</span></div>"
    );
  }
  // postava na obrazovkách: v menu se vznáší před měsícem, po letu sedí v závěji (bez plamene)
  // K11: postava v menu opticky na střed měsíce (i s raketou a plamenem). Obrys se změří jednou pro každý vzhled:
  // postava se nakreslí do pomocného plátna, najde se, kde je vidět, a posun vodorovně vyrovná její střed na střed plátna.
  const K11H = { k: "", dx: 0 };
  function k11HeroDx(c) {
    const L = loadout(),
      k = JSON.stringify(L) + c.width + "x" + c.height;
    if (K11H.k === k) return K11H.dx;
    K11H.k = k;
    K11H.dx = 0;
    try {
      const w = c.width,
        h = c.height,
        o = document.createElement("canvas");
      o.width = w;
      o.height = h;
      const x = o.getContext("2d", { willReadFrequently: true });
      x.translate(w * 0.55, w * 0.5 + (h - w) / 3);
      x.rotate(0.1);
      x.scale(w / 84, w / 84);
      figure(x, L, { sw: 2, flame: true, pv: 1 });
      const px = x.getImageData(0, 0, w, h).data;
      let x0 = w,
        x1 = -1;
      for (let yy = 0; yy < h; yy += 2)
        for (let xx = 0; xx < w; xx++)
          if (px[(yy * w + xx) * 4 + 3] > 40) {
            if (xx < x0) x0 = xx;
            if (xx > x1) x1 = xx;
          }
      if (x1 > x0) K11H.dx = Math.round(w / 2 - (x0 + x1) / 2);
    } catch (e) {}
    return K11H.dx;
  }
  function k17HeroFit(c, L, end) {
    const w = c.width,
      h = c.height,
      s0 = end ? w / 104 : w / 84,
      x0 = end ? w * 0.5 : w * 0.55 + k11HeroDx(c),
      y0 = end ? w * 0.52 : w * 0.5 + (h - w) / 3,
      b = k17Box(L, { sw: 2, flame: !end, pv: 1 }),
      ca = Math.cos(end ? -0.17 : 0.1),
      sa = Math.sin(end ? -0.17 : 0.1),
      P = [
        [b.x0, b.y0],
        [b.x1, b.y0],
        [b.x0, b.y1],
        [b.x1, b.y1],
      ].map((q) => [q[0] * ca - q[1] * sa, q[0] * sa + q[1] * ca]),
      bx0 = Math.min(...P.map((q) => q[0])),
      bx1 = Math.max(...P.map((q) => q[0])),
      by0 = Math.min(...P.map((q) => q[1])),
      by1 = Math.max(...P.map((q) => q[1])),
      m = 4 + w * 0.016;
    if (x0 + bx0 * s0 > m && x0 + bx1 * s0 < w - m && y0 + by0 * s0 > m && y0 + by1 * s0 < h - m) return { x: x0, y: y0, s: s0 };
    const s = Math.min(s0, (w - 2 * m) / (bx1 - bx0), (h - 2 * m) / (by1 - by0));
    return { x: w / 2 - ((bx0 + bx1) / 2) * s, y: h / 2 - ((by0 + by1) / 2) * s, s };
  }
  function hero(ex, now) {
    const c = ex.canvas,
      w = c.width;
    ex.clearRect(0, 0, w, c.height);
    ex.save();
    if (screen === "end") {
      const f = k17HeroFit(c, loadout(), 1);
      ex.translate(f.x, f.y);
      ex.rotate(-0.17);
      ex.scale(f.s, f.s);
      figure(ex, loadout(), { sw: 2, flame: false, pv: 1 });
    } else {
      const sh = Math.sin(now / 400);
      // plátno v menu je vyšší než tlačítko (K8): plamen rakety i vysoké čepice mají místo, nic se neuřízne
      // K17: širší / vyšší pohony (křídla, vrtule, kometa) – když se kombinace nevejde, zmenší se a vycentruje podle obrysu
      const f = k17HeroFit(c, loadout());
      ex.translate(f.x, f.y + sh * w * 0.014);
      ex.rotate(0.1);
      ex.scale(f.s, f.s);
      figure(ex, loadout(), { sw: 2, flame: true, pv: 1, lg: 0.35 });
    }
    ex.restore();
  }
  // náhled grafiky pro ladění (jen s ?art=1 v adrese; nic nemění)
  if (ZKUS && /[?&]art=1/.test(location.search))
    window.__gyArt = {
      figure: (c, L, o) => figure(c, L, o || {}),
      SHOP,
      mkTrail,
      // K17 (kosmetika.js): doplňky, stopy, náhled kombinace, ladění
      pack: (c, L, o) => pack(c, L, o || {}),
      k17Trail: (k, x, y, L) => k17Trail(k, x, y, L),
      shp: (c, p, s2) => shp(c, p, s2),
      combo: (c, L, tr, o) => k17Combo(c, L, tr, Object.assign({ right: 1 }, o)),
      fig: k17Fig,
      look: k17Look,
      star: k17Star,
      TONE,
      RAR,
      K17,
      flame: (v) => (v == null ? flame : (flame = v)),
      ava: (id, v, sz, o) => k17Ava(id, v, sz, o),
      head: (c, id, cv) => k17Head(c, id, cv),
      seed: (v) => (v == null ? seed : (seed = v)),
      K59,
    };
