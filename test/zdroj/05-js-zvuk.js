  // =====================================================================================================
  // ---------- ZVUK (samostatný blok; Web Audio, zvuky se vyrábějí v kódu; nahrané varianty K55 jsou volitelné)
  // Použití odjinud:  SFX.play("jméno")  — gift (2. parametr = pořadí v řadě), row, del, pu (2. parametr
  //   "mag" | "x2" | "sled" | "shield"), near, hit, crash, rev, sec, chapter, record, click, buy, warn,
  //   claim (vyzvednutá odměna), whoosh (průlet střely; 2. parametr 0–1 = jak blízko).
  //   zap (úder blesku), thunder (hrom; 2. parametr = síla, 0.3 = z dálky).
  //   Nahrané přírodní zvuky (K55): SFX.rec, soubory test/zvuky/, přehled v README K55.
  //   Zvuky scén (K37): SFX.cs("kfly" | "kfall" | "klaugh" | "finale", parametr); SFX.csCut() je měkce utne.
  // Nastavení (K49): SFX.setVol("m" hudba | "s" zvuky, 0–100), stav SFX.vol("m" | "s"). Pamatuje se v zařízení (nr-vol), výchozí VDEF.
  //   0 = vypnuto; samostatný vypínač není (setSound / setMusic(bool) zůstaly pro kontroly). Hudba (K33): soubory test/hudba/*.mp3 (viz MUS), skladbu
  //   si přehrávač vybírá sám podle st a pas; popis v test/nastroje/README.md, oddíl K33.
  // Zvuk se odemkne až prvním dotykem nebo klávesou. Když prohlížeč Web Audio nemá, všechno tiše nedělá nic.
  const SFX = (() => {
    const AC = window.AudioContext || window.webkitAudioContext,
      VOL = 0.55, // celková hlasitost efektů (jednotlivé zvuky mají špičku asi 0,1–0,3)
      THR_ON = false, // K33: stálý zvuk rakety vypnutý (majitele otravoval); true = zase hučí
      THR = 0.045, // tah rakety: jen tiché hluboké hučení, ať neruší
      MVOL = 0.131; // hudba (soubory −16 LUFS). K68: o 4,5 dB tišší než dřív (0,22), aby byly při stejných posuvnících zvuky zřetelně nad hudbou
    let ac = null,
      out = null,
      thrG = null,
      thrOn = false,
      gest = false,
      snd = true,
      mus = true,
      preT = 0, // K49: do kdy hraje hudba i v pauze (ukázka při tažení posuvníku)
      gN = 0,
      gAt = 0,
      gT0 = 0, // K38: kdy začal nepřetržitý sběr
      gT1 = -9999, // a kdy byl sebraný poslední dárek
      lastAny = 0;
    // K49: hlasitost v procentech. VDEF = přesně hlasitost před K49, 100 % = o 3,9 dB víc; křivka je kvadratická, ať je půlka
    // posuvníku i pro ucho asi půlka. Dokud hráč nic neposune, platí převod starých vypínačů: vypnuto = 0 %.
    const VDEF = 80,
      vg = (k) => Math.pow(vol[k] / VDEF, 2),
      vol = { m: LS.get("xm-santa-mus", true) === false ? 0 : VDEF, s: LS.get("xm-santa-snd", true) === false ? 0 : VDEF };
    try {
      const o = JSON.parse(localStorage.getItem("nr-vol")) || {};
      for (const k in vol) if (o[k] >= 0 && o[k] <= 100) vol[k] = +o[k];
    } catch (e) {}
    snd = vol.s > 0;
    mus = vol.m > 0;
    const lastAt = {},
      seen = { st: "", row: 0, near: 0, balls: 0, rec: false, arm: false };
    // měkký šum (2 s, konec plynule navazuje na začátek, aby smyčka nelupala)
    function noiseOf(c) {
      if (c._nz) return c._nz;
      const n = Math.floor(c.sampleRate * 2),
        L = Math.floor(c.sampleRate * 0.1),
        raw = new Float32Array(n + L),
        b = c.createBuffer(1, n, c.sampleRate),
        d = b.getChannelData(0);
      let v = 0,
        sd = 4343;
      for (let i = 0; i < n + L; i++) {
        sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; // vlastní náhoda (K43): neposouvá náhodu hry
        v += (sd / 2147483648 - 1 - v) * 0.22;
        raw[i] = v * 1.6;
      }
      for (let i = 0; i < n; i++) d[i] = i < L ? raw[i] * (i / L) + raw[n + i] * (1 - i / L) : raw[i];
      return (c._nz = b);
    }
    // tón s měkkým náběhem a dozněním; o = { v hlasitost, w tvar vlny, to cílová výška, a náběh v s }
    function tone(c, d, t, f, dur, o) {
      o = o || {};
      const os = c.createOscillator(),
        gn = c.createGain();
      os.type = o.w || "sine";
      os.frequency.setValueAtTime(f, t);
      if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(o.v == null ? 0.15 : o.v, t + (o.a || 0.008));
      gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      os.connect(gn);
      gn.connect(d);
      os.start(t);
      os.stop(t + dur + 0.03);
    }
    const semi = (f, n) => f * Math.pow(2, n / 12),
      SCALE = [0, 2, 4, 7, 9], // K38: řada dárků stoupá jen G4–E5 (dřív až H5)
      // G dur pentatonika v Hz (H = české h)
      NT = { G3: 196, A3: 220, H3: 246.94, D4: 293.66, E4: 329.63, G4: 392, A4: 440, H4: 493.88, D5: 587.33, E5: 659.26, G5: 783.99, A5: 880, H5: 987.77, D6: 1174.66, G6: 1567.98 },
      // akordy bonusů: n tóny, s rozklad v s, d délka, v hlasitost, a náběh
      PUC = {
        mag: { n: [NT.E4, NT.H4, NT.E5], s: 0.05, d: 0.36, v: 0.075 },
        x2: { n: [NT.D5, NT.G5, NT.D5, NT.G5], s: 0.09, d: 0.2, v: 0.1 },
        sled: { n: [NT.G5, NT.H5, NT.G5, NT.H5, NT.D6], s: 0.06, d: 0.16, v: 0.08 },
        shield: { n: [NT.G3, NT.D4, NT.G4], s: 0, d: 0.55, v: 0.06, a: 0.07 },
        _: { n: [NT.G4, NT.H4, NT.D5], s: 0.04, d: 0.38, v: 0.075 },
      };
    // tón ve stylu dárku: sinus a slabá kratší oktáva
    function nt(c, d, t, f, dur, v, a) {
      tone(c, d, t, f, dur, { v, a });
      tone(c, d, t, f * 2, dur * 0.6, { v: v * 0.23, a });
    }
    // jednotlivé zvuky: (kontext, výstup, čas začátku, parametr)
    const SND = {
      // sebraný dárek (K38): krátké tiché ťuknutí, výška stoupá s pořadím v řadě (pentatonika G4–E5);
      // o = { v: násobek hlasitosti, c: rozladění v centech } počítá giftO()
      gift(c, d, t, n, o) {
        const f = semi(392, SCALE[Math.max(0, Math.min(SCALE.length - 1, n | 0))] + (o ? o.c / 100 : 0));
        tone(c, d, t, f, 0.1, { v: 0.095 * (o ? o.v : 1), a: 0.013 });
      },
      // ----- K33: ostatní zvuky jsou „rodina“ dárku: stejný tón (nt), stupnice G A H D E, dobré stoupá, špatné klesá
      // celá řada: rychlé arpeggio nahoru (o chlup za posledním dárkem, ať se nesčítá jeho náběh)
      row(c, d, t) {
        [NT.G5, NT.H5, NT.D6].forEach((f, i) => nt(c, d, t + 0.05 + i * 0.065, f, 0.2, 0.072));
      },
      // dárek do komína: dva klidné tóny nahoru, níž než řada
      del(c, d, t) {
        nt(c, d, t, NT.G4, 0.16, 0.08);
        nt(c, d, t + 0.1, NT.D5, 0.3, 0.08);
      },
      // bonus: jemný akord, každý druh má jiný
      pu(c, d, t, k) {
        const P = PUC[k] || PUC._;
        P.n.forEach((f, i) => nt(c, d, t + i * P.s, f, P.d, P.v * 0.7, P.a));
      },
      // těsný průlet: skoro neslyšné ťuknutí
      near(c, d, t) {
        tone(c, d, t, NT.A5, 0.09, { v: 0.017, a: 0.015 });
      },
      // zásah do štítu: krátký měkký tón dolů
      hit(c, d, t) {
        tone(c, d, t, NT.E4, 0.2, { v: 0.11, to: NT.A3, w: "triangle" });
      },
      // náraz: hluboký krátký sestup D–H–G
      crash: (c, d, t, v) => CRV[v || CRASH](c, d, t), // K68: náraz (pád), tři podoby níž
      // druhá šance (oživení): z hloubky zpátky nahoru
      rev(c, d, t) {
        [NT.G3, NT.D4, NT.G4, NT.D5].forEach((f, i) => nt(c, d, t + i * 0.09, f, 0.24 + i * 0.04, 0.12));
      },
      // dokončený úsek: dva tóny a na druhém tercie
      sec(c, d, t) {
        nt(c, d, t, NT.D5, 0.18, 0.1);
        nt(c, d, t + 0.12, NT.G5, 0.42, 0.09);
        nt(c, d, t + 0.12, NT.H4, 0.42, 0.06);
      },
      // dokončená kapitola: fanfára nahoru a dlouhý akord G dur
      chapter(c, d, t) {
        [NT.G4, NT.H4, NT.D5, NT.E5].forEach((f, i) => nt(c, d, t + i * 0.12, f, 0.26, 0.11));
        [NT.G4, NT.D5, NT.G5, NT.H5].forEach((f) => nt(c, d, t + 0.5, f, 1, 0.06, 0.02));
      },
      // nový rekord: vysoká třpytivá fanfára celou stupnicí
      record(c, d, t) {
        [NT.D5, NT.E5, NT.G5, NT.A5, NT.H5].forEach((f, i) => nt(c, d, t + i * 0.075, f, 0.2, 0.09));
        [NT.G5, NT.D6].forEach((f) => nt(c, d, t + 0.4, f, 0.6, 0.075));
      },
      // klepnutí na tlačítko
      click(c, d, t) {
        tone(c, d, t, NT.D5, 0.045, { v: 0.05, a: 0.004 });
      },
      // nákup: dva tóny a vysoký cink
      buy(c, d, t) {
        nt(c, d, t, NT.G4, 0.12, 0.11);
        nt(c, d, t + 0.08, NT.D5, 0.14, 0.11);
        tone(c, d, t + 0.17, NT.G6, 0.38, { v: 0.05 });
      },
      // varování před hrozbou: dvojí pípnutí na jedné výšce (K38: o víc než oktávu výš, delší a o 5 dB silnější, ať je slyšet přes hudbu)
      warn(c, d, t) {
        tone(c, d, t, NT.H5, 0.15, { v: 0.143 });
        tone(c, d, t + 0.17, NT.H5, 0.15, { v: 0.143 });
      },
      // K38: vyzvednutá odměna: tři měkké tóny nahoru a tiché cinknutí
      claim(c, d, t, n) {
        const q = SCALE[Math.max(0, Math.min(SCALE.length - 1, n | 0))]; // K46: n = kolikátá odměna rychle za sebou, tóny stoupají
        [NT.H4, NT.D5, NT.G5].forEach((f, i) => nt(c, d, t + i * 0.07, semi(f, q), 0.2, 0.075, 0.018));
        tone(c, d, t + 0.21, semi(NT.D6, q), 0.23, { v: 0.032 });
      },
      // K38: průlet střely: tichý klouzavý tón, nejsilnější ve chvíli míjení (0,13 s); q = 0–1 jak blízko (nic = nejblíž)
      whoosh(c, d, t, q) {
        const os = c.createOscillator(),
          gn = c.createGain();
        os.frequency.setValueAtTime(NT.G5, t);
        os.frequency.exponentialRampToValueAtTime(NT.A5, t + 0.12);
        os.frequency.exponentialRampToValueAtTime(NT.D5, t + 0.34);
        gn.gain.setValueAtTime(0.0001, t);
        gn.gain.linearRampToValueAtTime(0.042 * (0.6 + 0.4 * (q == null ? 1 : q)), t + 0.13);
        gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
        os.connect(gn);
        gn.connect(d);
        os.start(t);
        os.stop(t + 0.37);
      },
    };
    // ----- K37: zvuky scén (stejná rodina: sinus / trojúhelník, G A H D E)
    // průlet Krampusových saní: klouzavý tón se přiblíží (nahoru a zesílí) a odletí (dolů a do ztracena)
    SND.kfly = (c, d, t) => {
      for (const [m, v] of [[1, 0.11], [2, 0.025]]) {
        const os = c.createOscillator(),
          gn = c.createGain();
        os.frequency.setValueAtTime(NT.G4 * m, t);
        os.frequency.exponentialRampToValueAtTime(NT.H5 * m, t + 0.3);
        os.frequency.exponentialRampToValueAtTime(NT.D5 * m, t + 0.8);
        gn.gain.setValueAtTime(0.0001, t);
        gn.gain.exponentialRampToValueAtTime(v, t + 0.26);
        gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
        os.connect(gn);
        gn.connect(d);
        os.start(t);
        os.stop(t + 0.83);
      }
    };
    // padající dárek: čtyři drobné tóny dolů; n = pořadí dárku, každý další začíná o stupeň níž
    const DN = [NT.D6, NT.H5, NT.A5, NT.G5, NT.E5, NT.D5, NT.H4, NT.A4, NT.G4];
    SND.kfall = (c, d, t, n) => {
      const k = Math.max(0, n | 0) % 6;
      for (let i = 0; i < 4; i++) nt(c, d, t + i * 0.05, DN[k + i], 0.16, 0.075);
    };
    // Krampusův smích: hluboké „ha-ha-ha-há“ na dvou tónech (G–E), každé „ha“ trochu klesne; oktáva navíc pro malé reproduktory
    SND.klaugh = (c, d, t) => {
      [NT.G3, NT.E4 / 2, NT.G3, NT.E4 / 2].forEach((f, i) => {
        const u = t + i * 0.17,
          l = i === 3 ? 0.34 : 0.14;
        tone(c, d, u, f * 1.07, l, { v: 0.16, to: f * 0.97, w: "triangle", a: 0.015 });
        tone(c, d, u, f * 2.14, l * 0.8, { v: 0.05, to: f * 1.94, a: 0.015 });
      });
    };
    // finále: fanfára celou stupnicí nahoru, dlouhý akord G dur a dvě jiskry
    SND.finale = (c, d, t) => {
      [[NT.D4, 0], [NT.G4, 0.13], [NT.H4, 0.26], [NT.D5, 0.39], [NT.H4, 0.63], [NT.D5, 0.76], [NT.E5, 0.89]].forEach(([f, u]) => nt(c, d, t + u, f, 0.3, 0.1));
      [NT.G4, NT.D5, NT.G5, NT.H5].forEach((f) => nt(c, d, t + 1.05, f, 1.35, 0.06, 0.02));
      [NT.D6, NT.G6].forEach((f, i) => tone(c, d, t + 1.3 + i * 0.13, f, 0.7, { v: 0.035 }));
    };
    // ----- K43: blesk a hrom. Jediné šumové zvuky ve hře (prásknutí a dunění z tónů udělat nejde), schválně měkké.
    // šum přes filtr: ty druh, f → f2 kmitočet filtru, env = [[čas, hlasitost], …], off = místo v šumu (s)
    function hiss(c, d, t, dur, ty, f, f2, env, off) {
      const s = c.createBufferSource(),
        q = c.createBiquadFilter(),
        gn = c.createGain();
      s.buffer = noiseOf(c);
      s.loop = true;
      q.type = ty;
      q.frequency.setValueAtTime(f, t);
      q.frequency.exponentialRampToValueAtTime(f2, t + dur);
      gn.gain.setValueAtTime(0.0001, t);
      for (const [u, v] of env) gn.gain.linearRampToValueAtTime(Math.max(0.0001, v), t + u);
      s.connect(q);
      q.connect(gn);
      gn.connect(d);
      s.start(t, off || 0);
      s.stop(t + dur + 0.03);
    }
    // ----- K68: náraz a pád. Kreslený, měkký, do 0,9 s. CRASH = která podoba hraje ve hře (<<< změna jedním číslem), všechny tři jsou
    // ve Zkoušce zvuků jako Náraz 1–3.
    const CRASH = 1;
    // zvoneček: základ a neharmonický druhý tón (rolnička)
    const bell = (c, d, t, f, v, l) => (tone(c, d, t, f, l, { v, a: 0.003 }), tone(c, d, t, f * 2.76, l * 0.5, { v: v * 0.35, a: 0.002 }));
    // hvízdnutí dolů: drží sílu skoro do konce a lehce se chvěje (tone() by dozněl moc brzy)
    function slide(c, d, t, f, to, l, v) {
      const os = c.createOscillator(),
        gn = c.createGain();
      for (let i = 0; i <= 16; i++) os.frequency[i ? "linearRampToValueAtTime" : "setValueAtTime"](f * Math.pow(to / f, i / 16) * (1 + 0.02 * Math.sin(i * 1.9)), t + (l * i) / 16);
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(v, t + 0.03);
      gn.gain.linearRampToValueAtTime(v * 0.7, t + l * 0.75);
      gn.gain.linearRampToValueAtTime(0.0001, t + l);
      os.connect(gn);
      gn.connect(d);
      os.start(t);
      os.stop(t + l + 0.02);
    }
    const CRV = {
      // 1: měkké „bonk“, hvízdnutí dolů a dvě rolničky
      1(c, d, t) {
        tone(c, d, t, 330, 0.17, { v: 0.2, to: 105, a: 0.003 });
        tone(c, d, t, 760, 0.07, { v: 0.09, to: 380, w: "triangle", a: 0.002 });
        hiss(c, d, t, 0.09, "lowpass", 900, 250, [[0.004, 0.22], [0.09, 0]], 0.2);
        slide(c, d, t + 0.12, 830, 235, 0.4, 0.085);
        slide(c, d, t + 0.12, 1660, 470, 0.4, 0.02);
        bell(c, d, t + 0.52, NT.D6, 0.04, 0.24);
        bell(c, d, t + 0.61, NT.H5, 0.045, 0.27);
      },
      // 2: dřevěné ťuk-ťuk a jedno smířlivé cinknutí
      2(c, d, t) {
        for (const [u, f, v] of [[0, 520, 1], [0.1, 390, 0.75]]) {
          tone(c, d, t + u, f, 0.075, { v: 0.26 * v, to: f * 0.86, w: "triangle", a: 0.002 });
          hiss(c, d, t + u, 0.035, "bandpass", 1300, 800, [[0.002, 0.5 * v], [0.035, 0]], 0.5 + u);
        }
        bell(c, d, t + 0.26, NT.E5, 0.09, 0.55);
        bell(c, d, t + 0.36, NT.D5, 0.06, 0.5);
      },
      // 3: sněhové „puf“ a smutná fanfárka o třech tónech
      3(c, d, t) {
        hiss(c, d, t, 0.26, "lowpass", 2600, 350, [[0.012, 0.4], [0.08, 0.2], [0.26, 0]], 0.9);
        tone(c, d, t, 190, 0.14, { v: 0.16, to: 80, a: 0.004 });
        [[0.2, NT.D5, 0.13], [0.34, NT.H4, 0.13], [0.48, NT.G4, 0.38]].forEach(([u, f, l], i) => {
          tone(c, d, t + u, f, l, { v: 0.11, to: f * (i === 2 ? 0.92 : 0.99), w: "triangle", a: 0.015 });
          tone(c, d, t + u, f * 2, l * 0.8, { v: 0.03, to: f * 2 * (i === 2 ? 0.92 : 0.99), a: 0.015 });
        });
      },
    };
    // úder blesku: krátké prásknutí (šum, jehož strop rychle padá) a klesající tón pod ním
    SND.zap = (c, d, t) => {
      hiss(c, d, t, 0.22, "lowpass", 5000, 900, [[0.002, 0.42], [0.03, 0.26], [0.055, 0.34], [0.12, 0.09], [0.22, 0]], 0.3);
      tone(c, d, t, 900, 0.16, { v: 0.1, to: 150, w: "triangle", a: 0.002 });
    };
    // hrom: hluboké dunění ve třech valech s dozvukem; q = síla (nic = úder, 0,3 = vzdálené zahřmění před vlnou). K67: hlavní díl je
    // kolem 300–700 Hz, protože hluboké dunění reproduktor telefonu nezahraje a přes hudbu nebylo hrom slyšet.
    let thN = 0;
    SND.thunder = (c, d, t, q) => rumble(c, d, t, q || 1);
    function rumble(c, d, t, v) {
      const E = [[0.05, 0.9], [0.2, 0.5], [0.42, 1], [0.66, 0.5], [0.88, 0.7], [1.25, 0.32], [1.6, 0.2], [2.2, 0]],
        off = (thN++ % 4) * 0.45;
      hiss(c, d, t, 2.2, "lowpass", 190, 80, E.map(([u, g]) => [u, g * 0.56 * v]), off);
      hiss(c, d, t, 2.2, "bandpass", 420, 230, E.map(([u, g]) => [u, g * 0.68 * v]), off);
      hiss(c, d, t, 0.9, "bandpass", 1100, 420, [[0.03, 0.32 * v], [0.2, 0.12 * v], [0.42, 0.19 * v], [0.9, 0]], off + 0.2);
    }
    // K67: nabíjení blesku = náběh po celou dobu varování: stoupající sykot a tón a praskání, které houstne. q = [zbývá, celé varování] (s),
    // takže po pauze pokračuje odtud, kde bylo. Končí přesně úderem.
    SND.charge = (c, d, t, q) => {
      const [w, w0] = q || [1.3, 1.3],
        u0 = Math.max(0, 1 - w / w0),
        lv = (u) => 0.2 + 0.8 * u * u, // hlasitost 0,2 → 1
        f = (a, b, u) => a * Math.pow(b / a, u),
        pts = [0.25, 0.5, 0.75, 0.97].map((x) => u0 + (1 - u0) * x);
      hiss(c, d, t, w, "bandpass", f(500, 3400, u0), 3400, [[0.03, 0.34 * lv(u0)], ...pts.map((u) => [(u - u0) * w0, 0.34 * lv(u)]), [w, 0]], 0.7);
      for (const [m, v] of [[1, 0.05], [2.01, 0.022]]) {
        const os = c.createOscillator(),
          gn = c.createGain();
        os.type = "triangle";
        os.frequency.setValueAtTime(f(170, 760, u0) * m, t);
        os.frequency.exponentialRampToValueAtTime(760 * m, t + w);
        gn.gain.setValueAtTime(0.0001, t);
        gn.gain.linearRampToValueAtTime(v * lv(u0), t + 0.03);
        for (const u of pts) gn.gain.linearRampToValueAtTime(v * lv(u), t + (u - u0) * w0);
        gn.gain.linearRampToValueAtTime(0.0001, t + w);
        os.connect(gn);
        gn.connect(d);
        os.start(t);
        os.stop(t + w + 0.02);
      }
      // praskání: od 6 do 26 za sekundu
      for (let x = u0 * w0 + 0.05, k = 1; x < w0 - 0.03 && k < 60; k++) {
        const u = x / w0;
        hiss(c, d, t + x - u0 * w0, 0.022, "highpass", 1800, 1800, [[0.002, 0.5 * (0.35 + 0.65 * u) * (k % 3 ? 0.7 : 1)], [0.022, 0]], (k * 0.137) % 1.7);
        x += (1 / (6 + 20 * u)) * (0.7 + 0.6 * ((k * 0.618) % 1));
      }
    };
    // nejkratší odstup stejného zvuku v ms (jinak 40); GAPL = tiché zvuky, které v souběhu s jiným vynechá
    const GAP = { gift: 120, claim: 90, whoosh: 1200, row: 250, del: 90, pu: 120, near: 300, hit: 150, crash: 60, sec: 500, chapter: 1000, record: 1000, click: 60, warn: 400, kfly: 400, kfall: 90, klaugh: 700, finale: 2000, zap: 340, thunder: 1500, charge: 60 },
      GAPL = { near: 1, click: 1 };
    // ----- K55: nahrané přírodní zvuky (test/zvuky/<role>-a|b.mp3). Role = zvuk v SND, jen vzdálený hrom ("far"), pták ("bird",
    // průlet holuba) a saně-bonus ("sled") jsou zvlášť. Číslo = zesílení [A, B], aby špička ve hře odpovídala dnešnímu
    // zvuku (spočítá test55.js; po výměně souboru přepsat). Bez načteného souboru hraje dnešní zvuk z SND.
    const REC = {
        zap: [0.477, 0.452], thunder: [0.225, 0.335], far: [0.11, 0.111], bird: [0.05, 0.0504], whoosh: [0.0498, 0.0503],
        sled: [0.0771, 0.0835], kfly: [0.164, 0.159], klaugh: [0.245, 0.247], crash: [0.399, 0.399], hit: [0.127, 0.127],
      },
      // výchozí volba pro všechny hráče = výběr majitele 24. 12.; "" = tónový zvuk z SND
      RSEL = { zap: "b", thunder: "b", far: "b", bird: "a", whoosh: "b", sled: "b", kfly: "b", klaugh: "b", hit: "b" }, // K68: pád bez nahrávky, hraje CRASH
      RSYN = { far: ["thunder", 0.3], bird: ["whoosh"], sled: ["pu", "sled"] }, // dnešní zvuk role, když se jmenuje jinak
      rbuf = {}; // { "zap-a": AudioBuffer | "ceka" | "chyba" }
    let rcb = null, // zkouška zvuků: co udělat po načtení
      rtst = null;
    if (ZKUS && GU && GU.test) Object.assign(RSEL, LS.get("xm-santa-zvuky3", null) || {});
    const recRole = (name, arg, role) => role || (name === "thunder" && arg && arg < 1 ? "far" : name === "pu" ? (arg === "sled" ? "sled" : "") : name);
    // načte a rovnou rozbalí jeden soubor (jde to i před prvním dotykem, kdy zvukový výstup ještě není)
    function recLoad(k) {
      if (rbuf[k] && rbuf[k] !== "chyba") return;
      const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext,
        end = (v) => {
          rbuf[k] = v;
          if (rcb) rcb(k);
        };
      if (!OC) return end("chyba");
      rbuf[k] = "ceka";
      try {
        const x = new XMLHttpRequest();
        x.open("GET", "zvuky/" + k + ".mp3");
        x.responseType = "arraybuffer";
        x.onerror = () => end("chyba");
        x.onload = () => {
          if ((x.status && x.status !== 200) || !x.response || !x.response.byteLength) return end("chyba");
          try {
            const q = new OC(1, 1, 44100).decodeAudioData(x.response, end, () => end("chyba"));
            if (q && q.catch) q.catch(() => {});
          } catch (e) {
            end("chyba");
          }
        };
        x.send();
      } catch (e) {
        end("chyba");
      }
    }
    // předem jen to, co se opravdu hraje; všechno až při otevření zkoušky zvuků
    const recPre = (all) => {
      for (const n in REC) for (const v of ["a", "b"]) if (all || RSEL[n] === v) recLoad(n + "-" + v);
    };
    // zahraje nahrávku; false = není zvolená nebo načtená (hraje se dnešní zvuk)
    function rec(c, d, t, role, src, arg) {
      const b = REC[role] && (src === "a" || src === "b") && rbuf[role + "-" + src];
      if (!b || !b.duration) return false;
      const s = c.createBufferSource(),
        gn = c.createGain();
      s.buffer = b;
      gn.gain.value = REC[role][src === "a" ? 0 : 1] * (role === "whoosh" || role === "bird" ? 0.6 + 0.4 * (arg == null ? 1 : arg) : 1);
      s.connect(gn);
      gn.connect(d._hi || d);
      s.start(t);
      if (role === "thunder") rumble(c, d, t, 0.6); // K67: nahraný hrom je jen prásknutí, dunivý dozvuk mu přidá syntéza
      return true;
    }
    function recSet(role, src) {
      if (!REC[role]) return;
      RSEL[role] = src || "";
      if (src) recLoad(role + "-" + src);
      if (ZKUS && GU && GU.test) LS.set("xm-santa-zvuky3", RSEL);
    }
    // zkouška zvuků: hned zahraje danou verzi (bez omezení četnosti) a utne předchozí; vrací "a" | "b" | "" = co opravdu hraje
    function recTest(role, src) {
      if (!snd || !ac || ac.state !== "running" || !REC[role]) return null;
      const t = ac.currentTime + 0.02,
        y = RSYN[role] || [role];
      if (rtst) for (const g of [rtst, rtst._hi]) g.gain.setTargetAtTime(0, ac.currentTime, 0.01);
      rtst = sub(ac, out);
      if (rec(ac, rtst, t, role, src)) return src;
      SND[y[0]](ac, rtst, t, y[1]);
      return "";
    }
    // mezistupeň se dvěma cestami jako chain(): běžnou a bez stropu výšek
    function sub(c, o) {
      const a = c.createGain();
      a._hi = c.createGain();
      a.connect(o);
      a._hi.connect(o._hi || o);
      return a;
    }
    // ----- K55: zvuky prostředí: tiché smyčky zvuky/amb-*.mp3 za letu, asi 12 dB pod hudbou. Všem hraje jen Bouře v roce 4;
    // ostatní místa jsou vypnutá (AMB.on = přepínač ve zkoušce zvuků, jen ve zkušební verzi).
    // Soubor má na konci 0,4 s navíc = opakovaný začátek, smyčka se točí uvnitř něj, takže zpoždění mp3 na švu nevadí.
    const AMB = { on: false, g: 0.174, L: 348390 / 44100, k: "", s: null, tm: 0, t1: 0 };
    if (ZKUS && GU && GU.test && LS.get("xm-santa-prostredi", false) === true) AMB.on = true;
    const ambWant = () => (!snd || st !== "play" ? "" : rokLook() === 4 ? "boure" : AMB.on ? ["", "mesto", "mraky", "pol"][pas] || "" : "");
    function ambTick() {
      try {
        if (!ac || ac.state !== "running") return;
        const k = performance.now() < AMB.t1 ? AMB.k : ambWant(),
          b = k && rbuf["amb-" + k];
        if (k && !b) recLoad("amb-" + k);
        else if (yr === 4 && !b) recLoad("amb-boure"); // bouře předem už v menu, jen kdo je v roce 4
        if (AMB.s) AMB.s.g.gain.setTargetAtTime(AMB.s.k === k ? AMB.g * vg("s") * (st === "play" && paused ? 0.35 : 1) : 0, ac.currentTime, 0.4);
        if (AMB.s && AMB.s.k !== k) {
          AMB.s.s.stop(ac.currentTime + 2.5);
          AMB.s = null;
        }
        if (k && !AMB.s && b && b.duration) {
          const s = ac.createBufferSource(),
            g = ac.createGain();
          s.buffer = b;
          s.loop = true;
          s.loopStart = 0.15;
          s.loopEnd = 0.15 + AMB.L;
          g.gain.value = 0;
          s.connect(g);
          g.connect(ac.destination);
          s.start(ac.currentTime, 0.15);
          AMB.s = { k, s, g };
        }
      } catch (e) {}
    }
    const ambRun = () => {
      if (!AMB.tm) AMB.tm = setInterval(ambTick, 150);
    };
    ambRun();
    function ambSet(v) {
      AMB.on = !!v;
      if (ZKUS && GU && GU.test) LS.set("xm-santa-prostredi", AMB.on);
      ambRun();
    }
    // poslech ve zkoušce zvuků: 8 s (k = "" utne)
    function ambPlay(k) {
      AMB.k = k;
      AMB.t1 = k ? performance.now() + 8000 : 0;
      ambRun();
    }
    // společná cesta efektů ven: hlasitost, strop výšek a pojistka proti přebuzení při souběhu
    function chain(c) {
      const o = c.createGain(),
        lp = c.createBiquadFilter(),
        cmp = c.createDynamicsCompressor();
      o.gain.value = VOL * vg("s");
      lp.type = "lowpass";
      lp.frequency.value = 5000;
      cmp.threshold.value = -10;
      cmp.knee.value = 6;
      cmp.ratio.value = 4;
      o.connect(lp);
      lp.connect(cmp);
      cmp.connect(c.destination);
      // K55: nahrávky jdou mimo strop výšek (rolničky, ptáka a prásknutí by ztlumil), ale přes stejnou hlasitost a pojistku
      o._hi = c.createGain();
      o._hi.gain.value = VOL * vg("s");
      o._hi.connect(cmp);
      return o;
    }
    let acT = -1,
      acN = 0;
    // první dotyk / klávesa: založí a odemkne AudioContext
    function unlock(ev) {
      gest = true;
      try {
        if (!ac && AC) {
          ac = new AC();
          // K55: když výstup přeruší systém (hovor, Siri, sluchátka), zkusí se probudit sám; jinak to udělá první dotyk
          ac.onstatechange = () => {
            if (ac.state !== "running" && !document.hidden) setTimeout(() => ac.state !== "running" && !document.hidden && unlock(), 300);
          };
          out = chain(ac);
          if (THR_ON) {
            // tah rakety: stále běžící tichý šum, mění se jen jeho hlasitost (plynule)
            const s = ac.createBufferSource(),
              f = ac.createBiquadFilter();
            thrG = ac.createGain();
            thrG.gain.value = 0;
            s.buffer = noiseOf(ac);
            s.loop = true;
            f.type = "lowpass";
            f.frequency.value = 240;
            f.Q.value = 0.3;
            s.connect(f);
            f.connect(thrG);
            thrG.connect(out);
            s.start();
          }
        }
        // K55: iPhone po hovoru, Siri nebo zamknutí občas hlásí „running“, ale čas stojí: s dotykem se výstup uspí a znovu probudí
        if (ac && ev && ac.state === "running" && !document.hidden) {
          const n = performance.now();
          if (ac.currentTime !== acT) (acT = ac.currentTime), (acN = n);
          else if (n - acN > 400 && ac.suspend) {
            acN = n;
            const q = ac.suspend(),
              go = () => ac.resume();
            if (q && q.then) q.then(go, go);
            go(); // hned v dotyku, jinak ho Safari neuzná
          }
        }
        if (ac && ac.state !== "running" && !document.hidden) {
          const p = ac.resume();
          if (p && p.catch) p.catch(() => {});
        }
      } catch (e) {}
      // stisk prstu ještě není pro prohlížeč „dotyk, po kterém smí hrát hudba“, tím je až zvednutí
      if (!ev || ev.type !== "pointerdown" || ev.pointerType === "mouse") MU.prime(!!ev);
    }
    // K37: zvuky scén jdou přes vlastní zesílení, aby je šlo při přeskočení scény měkce utnout
    let csG = null;
    function cs(name, arg) {
      try {
        if (!ac || !out) return;
        if (!csG) {
          csG = sub(ac, out);
        }
        play(name, arg, csG);
      } catch (e) {}
    }
    function csCut() {
      if (!csG) return;
      const o = csG;
      csG = null;
      for (const k of ["kfly", "kfall", "klaugh", "finale", "zap", "thunder"]) delete lastAt[k];
      try {
        for (const g of [o, o._hi]) {
          g.gain.setTargetAtTime(0, ac.currentTime, 0.04);
          setTimeout(() => g.disconnect(), 400);
        }
      } catch (e) {}
    }
    // K38: hlasitost a rozladění dalšího dárku. Po 2 s sbírání slábne o 1 dB za vteřinu, nejvýš o 4 dB; delší pauza
    // než GPAU ho vrátí. (Řady trvají jen 0,2–0,5 s a mezi nimi bývají 1–2 s, proto se krátká mezera za pauzu nepočítá.)
    const GPAU = 2500;
    function giftO() {
      const s = (performance.now() - gT0) / 1000;
      return { v: Math.pow(10, (Math.random() * 2 - 1 - Math.max(0, Math.min(4, s - 2))) / 20), c: Math.random() * 12 - 6 };
    }
    // K46: víc vyzvednutých odměn rychle za sebou: nový zvuk ten předchozí do pár setin ztlumí, tóny stoupají (do 1,2 s od minulé)
    let clG = null,
      clN = 0,
      clT = -9999;
    function claimAt(c, d, t, n, old) {
      if (old) old.gain.setTargetAtTime(0, t, 0.01);
      const b = c.createGain();
      b.gain.setValueAtTime(1, t);
      b.connect(d);
      SND.claim(c, b, t, n);
      return b;
    }
    function play(name, arg, bus, role) {
      try {
        if (!snd || !ac || ac.state !== "running" || document.hidden || !SND[name]) return;
        const now = performance.now();
        if (now - (lastAt[name] || -9999) < (GAP[name] || 40)) return;
        if (GAPL[name] && now - lastAny < 140) return; // K38: 140 (dřív 120), ať se nevejdou mezi dva dárky v řadě
        lastAt[name] = lastAny = now;
        if (name === "claim") {
          clN = now - clT < 1200 ? clN + 1 : 0;
          clT = now;
          clG = claimAt(ac, bus || out, ac.currentTime + 0.005, clN, clG);
          return true;
        }
        if (name === "thunder" && !(arg < 1)) MU.bolt(); // K67: při úderu se hudba na chvíli stáhne
        const rl = recRole(name, arg, role);
        if (RSEL[rl] && !(name === "crash" && arg) && rec(ac, bus || out, ac.currentTime + 0.005, rl, RSEL[rl], arg)) return true; // K55
        SND[name](ac, bus || out, ac.currentTime + 0.005, arg, name === "gift" ? giftO() : undefined);
        return true;
      } catch (e) {}
    }
    // napojení na juice(k, x, yy, c)
    function juice(k, c) {
      if (k === "gift") {
        const now = performance.now();
        if (now - gAt >= 700) gN = 0;
        gAt = now;
        if (now - gT1 > GPAU) gT0 = now;
        gT1 = now;
        if (play("gift", gN)) gN++; // K38: výška stoupá jen po zvucích, které opravdu zazněly
      } else if (k === "miss") gAt = 0;
      else if (k === "pu") play("pu", c);
      else if (k === "del" || k === "hit" || k === "rev") play(k);
    }
    function thrust(on) {
      if (!thrG || on === thrOn) return;
      thrOn = on;
      thrG.gain.setTargetAtTime(on ? THR : 0, ac.currentTime, on ? 0.15 : 0.2);
    }
    // K67: nabíjení blesku hraje, dokud běží varování (LT.cur.w); po pauze naváže, zrušený blesk (bomba, pád, menu) ho utne
    let chB = null, // blesk, ke kterému nabíjení zní
      chG = null;
    function charge() {
      const b = snd && st === "play" && !paused && !document.hidden && LT.cur && LT.cur.w > 0.06 ? LT.cur : null;
      if (b === chB) return;
      if (chG) {
        const g = chG;
        for (const x of [g, g._hi]) x.gain.setTargetAtTime(0, ac.currentTime, 0.015);
        setTimeout(() => (g.disconnect(), g._hi.disconnect()), 300);
        chG = null;
      }
      chB = null;
      if (!b || !ac || ac.state !== "running") return;
      const g = sub(ac, out);
      if (!play("charge", [b.w, b.w0], g)) return void (g.disconnect(), g._hi.disconnect());
      chB = b;
      chG = g;
    }
    // jednou za snímek (volá loop): tah rakety a události, které hra nehlásí přes juice
    function frame() {
      try {
        const fly = st === "play" && !paused;
        charge();
        if (fly) {
          if (N.row > seen.row) play("row");
          if (N.near > seen.near) play("near");
          if (balls.length > seen.balls) play("warn");
          // K38: střela proletí blízko hráče (ne zásah, ten má svůj zvuk); začne 0,13 s předem
          for (const b of balls) {
            if (!b.fired || b.wh || b.gone || b.x - PX > (speed() + 520) * 0.13) continue;
            b.wh = 1;
            const q = Math.abs(b.y - y);
            if (q > 40 && q < 150) play("whoosh", (150 - q) / 110, null, b.pz === 1 ? "bird" : ""); // K55: holub (město) má vlastní nahrávku
          }
          const rb = K21.fly ? K21.wb0 : R8.fly ? R8.wb : yMode ? ybest : best,
            rec = rb > 0 && (R8.fly ? r8T() : score()) > rb;
          if (rec && !seen.rec && seen.arm) play("record");
          if (!rec) seen.arm = true;
          seen.rec = rec;
        } else if (st !== "play") seen.arm = seen.rec = false;
        seen.row = N.row;
        seen.near = N.near;
        seen.balls = balls.length;
        seen.st = st; // fanfáry konce kapitoly a finále hrají samy scény (K37)
        thrust(snd && fly && hold && sledT <= 0 && !document.hidden);
      } catch (e) {}
    }
    // ---------- K33: hudba po kapitolách
    // Dva prvky <audio> přes Web Audio (na iPhonu jinak nejde měnit hlasitost); jeden hraje, druhý se chystá a prolíná.
    // Skladbu vybírá want() podle stavu hry. Soubor se načte až ve chvíli, kdy je potřeba. Chybějící = ticho.
    const MU = (() => {
      const DIR = "hudba/",
        KAP = ["les", "mesto", "mraky", "pol"],
        XCH = 3, // prolnutí mezi kapitolami (s)
        XIN = 1.5, // nástup skladby na začátku letu
        XMENU = 2.5, // nástup hudby v menu
        XOUT = 1.2, // tolik po pádu hraje skladba kapitoly dál (tišeji), pak se prolne do menu; rychlé „Znovu“ ji nepřeruší
        XSTOP = 0.4, // vypnutí a zapnutí hudby
        XLOOP = 2, // prolnutí konce skladby do jejího začátku
        XEND = 1.5, // K37: poslední vteřina a půl souboru se nehraje: skladby tam doznívají do ticha a prolnutí by mělo díru
        DUCK = 0.5, // K37: hlasitost skladby kapitoly ve scéně na jejím konci (−6 dB)
        DUCKP = 0.35, // K55: v pauze hudba nezmizí, jen se ztlumí (−9 dB)
        DUCKV = 0.625, // rychlost ztlumení a návratu za s (na polovinu za 0,8 s)
        WAITN = 30000, // nejdéle tolik ms čeká stará skladba na načtení nové (pomalá síť); dřív 4 s a pak ticho
        AGAIN = 15000, // nenačtená skladba se po této době zkusí znovu (výpadek sítě), nejvýš 3×
        PRE = 10, // tolik s předem se chystá další kapitola nebo druhé kolo skladby
        KEEP = 60000, // do minuty se skladba vrátí tam, kde přestala (opakované pokusy nezačínají stále stejně)
        TICK = 60,
        SIL = "data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQgAAAAAAAAAAAAAAA==";
      let E = null, // [{ a prvek, g zesílení, k skladba, v hlasitost 0–1, to cíl, r změna za s }]
        cur = null,
        tm = 0,
        clk = 0, // čas přehrávače v s (jen pro kontroly)
        lt = 0;
      const bad = {}, // skladba → kdy se nenačetla
        badN = {},
        pos = {};
      const isBad = (k) => bad[k] && (badN[k] > 3 || performance.now() - bad[k] < AGAIN);
      // co má právě hrát: "" = ticho
      function want() {
        if (st === "play" || st === "rev") return KAP[pas] || "";
        if (st === "pdone") return KAP[pas] || ""; // scéna na konci kapitoly: hraje dál, jen tišeji (DUCK)
        if (st === "dead" && deadT < XOUT) return KAP[pas] || "menu";
        return "menu";
      }
      // K55: kolikrát tišeji: scéna na konci kapitoly, pauza, chvíle po pádu
      const duck = () => (st === "pdone" || (st === "dead" && deadT < XOUT) ? DUCK : st === "play" && paused && performance.now() >= preT ? DUCKP : 1); // ukázka při tažení posuvníku v pauze (K49) hraje naplno
      // K67: blesk. Při nabíjení hudba mírně ustoupí (BD.c), při úderu se stáhne na BD.h, BD.t ms tak zůstane a za BD.r s se vrátí.
      // Násobí se s ostatním ztlumením (scéna, pauza) i s posuvníkem Hudba.
      const BD = { c: 0.7, h: 0.38, t: 200, r: 1.2 };
      let bv = 1,
        bh = -1e9;
      function boltV(now, dt) {
        const to = now - bh < BD.t ? BD.h : chG ? BD.c : 1;
        bv = to === BD.h ? BD.h : to < bv ? Math.max(to, bv - dt) : Math.min(to, bv + (dt * (1 - BD.h)) / BD.r);
        return bv;
      }
      function bolt() {
        bh = performance.now();
        if (tm) tick();
      }
      const allowed = () => mus && gest && !document.hidden;
      // první dotyk: prvky vzniknou a hned se v něm přehraje ticho, od té chvíle smí hrát kdykoli
      function prime(ges) {
        try {
          if (!mus || document.hidden) return;
          if (!E) {
            if (!ges) return;
            E = [0, 1].map(() => {
              const e = { a: new Audio(), g: null, k: "", v: 0, dk: 1, to: 0, r: 1, tp: 0, tp0: 0, ok: false, gl: 0, at: 0 };
              if (ac) {
                const n = ac.createMediaElementSource(e.a);
                e.g = ac.createGain();
                e.g.gain.value = 0;
                n.connect(e.g);
                e.g.connect(ac.destination);
              }
              e.a.preload = "auto";
              e.a.addEventListener("error", () => {
                if (!e.a.error || !e.k) return;
                bad[e.k] = performance.now();
                badN[e.k] = (badN[e.k] || 0) + 1;
                e.k = "";
                e.v = e.to = 0;
                if (cur === e) cur = null;
              });
              // Safari umí nastavení času před načtením zahodit a skladba by začala od začátku
              e.a.addEventListener("loadedmetadata", () => {
                if (e.k && e.at > 0.5 && e.a.currentTime < e.at - 1 && e.at < e.a.duration - XEND - XLOOP) e.a.currentTime = e.at;
                e.at = 0;
              });
              e.a.addEventListener("ended", () => {
                if (e.k) delete pos[e.k];
              });
              e.a.src = SIL;
              return e;
            });
          }
          // prohlížeč některý z druhů dotyku neuznal: zkusí se to při dalším
          if (ges) for (const e of E) if (!e.ok) pl(e);
          if (!tm) {
            lt = performance.now();
            tm = setInterval(tick, TICK);
          }
        } catch (e) {}
      }
      function pl(e) {
        e.tp = performance.now();
        const p = e.a.play();
        if (p && p.then) p.then(() => (e.ok = true), () => {});
      }
      function save(e) {
        if (e.k && e.v > 0) pos[e.k] = [e.a.currentTime, performance.now()];
      }
      function stop(e) {
        if (!e.a.paused) {
          save(e);
          e.a.pause();
        }
      }
      // připraví skladbu do prvku (bez přehrání)
      function load(e, k, at) {
        perfHold(PERF.load); // K44
        stop(e);
        e.k = k;
        e.v = e.to = 0;
        e.a.src = DIR + k + ".mp3";
        e.dk = 1;
        e.at = at || 0;
        if (at > 0.5) e.a.currentTime = at;
      }
      const other = () => (E[0] === cur ? E[1] : E[0]);
      // rozehraje skladbu k; loop = další kolo téže skladby (od začátku)
      function start(k, sec, loop, fresh) {
        const same = loop ? [] : E.filter((e) => e !== cur && e.k === k).sort((a, b) => b.v - a.v || b.a.currentTime - a.a.currentTime),
          o = same[0] || (cur ? other() : E[0].v <= E[1].v ? E[0] : E[1]),
          p = pos[k],
          at = !loop && !fresh && p && performance.now() - p[1] < KEEP ? p[0] : 0;
        // potřebný prvek ještě dohrává něco jiného: rychle ho ztlumí a začne o chvilku později (ať to nelupne)
        if (o.v > 0 && (o.k !== k || loop)) {
          o.to = 0;
          o.r = Math.max(o.r, 5);
          return false;
        }
        if (o.k === k && !loop) {
          // skladba v prvku ještě je: pokračuje, kde byla (po delší době od začátku)
          if (o.a.paused && Math.abs(o.a.currentTime - at) > 0.5) o.a.currentTime = at;
        } else if (o.k !== k || !o.a.paused || o.a.currentTime > 0.05) load(o, k, at);
        cur = o;
        o.to = 1;
        o.r = 1 / sec;
        o.tp0 = performance.now();
        pl(o);
        return true;
      }
      function tick() {
        try {
          const now = performance.now(),
            dt = Math.min(0.25, (now - lt) / 1000);
          lt = now;
          clk += dt;
          let k = want();
          const on = allowed(),
            ply = st === "play" || st === "rev" || st === "pdone";
          if (cur && !cur.k) cur = null;
          // K55: skladbu nejde načíst → místo ticha hraje dál ta, co hraje, jinak kterákoli načtená (menu)
          if (isBad(k)) k = cur && !isBad(cur.k) ? cur.k : isBad("menu") ? "" : "menu";
          if (cur && cur.k !== k && on) {
            // nová skladba; stará zní dál, dokud se nová opravdu nerozehraje
            const from = cur,
              x = !k ? XOUT : ply && from.k !== "menu" ? (yLp() ? 1 : XCH) : ply ? XIN : XMENU; // K88: v Rudém měsíci (změna po 30 s) prolnutí jen 1 s
            if (!k) cur = null;
            if (!cur || start(k, x, false, ply && from.k !== "menu" && from.v > 0)) {
              from.to = 0;
              from.r = 1 / x;
            }
          } else if (on && k && !cur) start(k, ply ? XIN : XMENU, false);
          if (cur && on) {
            const a = cur.a,
              o = other(),
              D = a.duration,
              left = D > 0 && isFinite(D) ? D - a.currentTime : 1e9,
              xl = Math.min(XLOOP, D * 0.2 || XLOOP),
              xe = Math.min(XEND, D * 0.1 || 0);
            if (cur.to !== 1) {
              cur.to = 1;
              cur.r = 1 / XSTOP;
            }
            if (a.ended || left <= xl + xe) {
              // konec skladby: prolne se do svého začátku
              const e = cur;
              if (start(e.k, a.ended ? 0.2 : xl, true)) {
                e.to = 0;
                e.r = 1 / xl;
              }
            } else if (a.paused && now - cur.tp > 700) pl(cur);
            else if (o.v === 0 && o.to === 0) {
              // chystání dopředu: další kapitola, nebo druhé kolo téže skladby
              const nx = st === "play" && t > PE() - PRE && (yLp() || (yMode && pas < 3)) ? KAP[(pas + 1) % 4] : left < PRE ? cur.k : "";
              if (nx && !isBad(nx) && (o.k !== nx || o.a.currentTime > 0.05)) load(o, nx, 0);
            }
          }
          let busy = false;
          const bk = boltV(now, dt);
          for (const e of E) {
            if (!on && e.to) {
              e.to = 0;
              e.r = 1 / XSTOP;
            }
            // nová skladba nabíhá, až když opravdu hraje; stará na ni nejdéle 4 s počká
            const run = !e.a.paused && e.a.readyState > 2,
              wait = cur && e !== cur && e.to === 0 && cur.to === 1 && cur.v === 0 && !(cur.a.readyState > 2 && !cur.a.paused) && now - cur.tp0 < WAITN;
            // ztlumení ve scéně na konci kapitoly; dohrávající skladba si své ztlumení nechá
            const dk = duck();
            if (e.v === 0) e.dk = dk;
            else if (e.to) e.dk += Math.max(-dt * DUCKV, Math.min(dt * DUCKV, dk - e.dk));
            if (e.to > e.v ? run : !wait) e.v = e.to > e.v ? Math.min(e.to, e.v + dt * e.r) : Math.max(e.to, e.v - dt * e.r);
            // dohrávající skladba, které dřív dojde soubor, stihne doznít
            if (!e.to && e.v > 0 && e.k && e.a.duration - e.a.currentTime < e.v / e.r) e.r = Math.min(20, e.v / Math.max(0.05, e.a.duration - e.a.currentTime));
            const g = Math.sin((e.v * Math.PI) / 2) * MVOL * vg("m") * e.dk * bk, // stejná síla po celou dobu prolnutí
              g0 = e.gl;
            if (g !== e.gl) {
              e.gl = g;
              if (e.g) e.g.gain.setTargetAtTime(g, ac.currentTime, 0.03);
              else e.a.volume = g;
            }
            // zastaví se až o krok později, když zesílení opravdu dojelo k nule (jinak by to lehce luplo)
            if (e.v === 0 && e.to === 0 && e.k && g0 === 0) stop(e);
            if (e.v > 0 || e.to > 0 || g0 > 0) busy = true;
          }
          if (!busy && !mus) halt();
        } catch (e) {}
      }
      function halt() {
        clearInterval(tm);
        tm = 0;
      }
      // skrytá karta: ticho hned
      function hide() {
        if (!E) return;
        halt();
        for (const e of E) {
          stop(e);
          e.v = e.to = e.gl = 0;
          if (e.g) {
            e.g.gain.cancelScheduledValues(0);
            e.g.gain.value = 0;
          }
        }
      }
      // po návratu připojení se nenačtené soubory zkusí znovu
      window.addEventListener("online", () => {
        for (const k in bad) delete bad[k], delete badN[k];
      });
      return { prime, hide, bolt, info: () => ({ bv, on: !!tm, clk, cur: cur ? cur.k : "", want: want(), bad: Object.keys(bad).filter(isBad), els: (E || []).map((e) => ({ k: e.k, v: e.v, dk: e.dk, gl: e.gl, g: e.g ? e.g.gain.value : e.a.volume, to: e.to, playing: !e.a.paused, t: e.a.currentTime, d: e.a.duration })) }) };
    })();
    // K49: k = "m" hudba / "s" zvuky, p = 0–100 %; účinek hned
    function setVol(k, p) {
      vol[k] = Math.max(0, Math.min(100, Math.round(p)));
      try {
        localStorage.setItem("nr-vol", JSON.stringify(vol));
      } catch (e) {}
      if (k === "s") {
        snd = vol.s > 0;
        if (out) for (const g of [out, out._hi]) g.gain.setTargetAtTime(VOL * vg("s"), ac.currentTime, 0.02);
        if (!snd) thrust(false), csCut();
      } else {
        mus = vol.m > 0;
        preT = performance.now() + 2500;
        if (mus && gest) MU.prime(true); // 0 % ztlumí a zastaví tick()
      }
    }
    const setSound = (v) => setVol("s", v ? vol.s || VDEF : 0),
      setMusic = (v) => (setVol("m", v ? vol.m || VDEF : 0), (preT = 0));
    try {
      for (const ev of ["pointerdown", "pointerup", "touchend", "keydown", "click"])
        window.addEventListener(ev, unlock, { capture: true, passive: true });
      // skrytá stránka: všechno ztichne hned (kontext se uspí), po návratu se probudí
      document.addEventListener("visibilitychange", () => {
        try {
          if (document.hidden) {
            thrust(false);
            MU.hide();
            if (ac && ac.state === "running") ac.suspend();
          } else if (gest) unlock();
        } catch (e) {}
      });
      // návrat tlačítkem Zpět z paměti prohlížeče
      window.addEventListener("pageshow", (e) => {
        if (e.persisted && gest && !document.hidden) unlock();
      });
      // klepnutí na tlačítka: jeden posluchač na dokumentu; když klepnutí ubralo dárky z pytle, zní nákup
      document.addEventListener(
        "click",
        (e) => {
          const b = e.target && e.target.closest && e.target.closest("button,a,[role=button]");
          if (!b) return;
          const b0 = bank;
          // K38: vyzvednutí odměny má vlastní zvuk (claim), klik by zněl zároveň s ním
          if (b.matches("#dgGo,.k7take,.k12take,.n8take,.dgb,.k35z [data-r],.k35z [data-a],.k35z [data-z]")) return; // K55: ani ve zkoušce zvuků
          setTimeout(() => play(bank < b0 ? "buy" : "click"), 0);
        },
        true,
      );
    } catch (e) {}
    if (document.readyState === "complete") recPre();
    else window.addEventListener("load", () => recPre());
    return { play, cs, csCut, juice, frame, rec: { REC, sel: RSEL, set: recSet, test: recTest, pre: recPre, buf: rbuf, on: (f) => (rcb = f) }, amb: { set: ambSet, play: ambPlay, on: () => AMB.on, info: () => ({ want: ambWant(), k: AMB.s ? AMB.s.k : "", g: AMB.s ? AMB.s.g.gain.value : 0 }), A: AMB }, _rec: rec, setVol, vol: (k) => vol[k], setSound, setMusic, sound: () => snd, musicOn: () => mus, _out: () => (out ? out.gain.value : null), unlock, _claim: claimAt, _snd: SND, _chain: chain, _mu: MU.info, _thr: () => !!thrG };
  })();
  if (location.protocol === "file:") window.__fx = { SFX, setLowFx, isLowFx, setGfx, gfx: () => gfx, PF };
  // ---------- konec bloku ZVUK
  let best = +LS.get("xm-santa-best", 0) || 0,
    bank = +LS.get("xm-santa-bank", 0) || 0,
    tot = +LS.get("xm-santa-tot", -1);
  if (!(tot >= 0)) {
    tot = best * 3;
    LS.set("xm-santa-tot", tot);
  }
  // K17: kosmetika – čtyři stupně vzácnosti (štítek na kartě v obchodě)
  const RAR = [
    ["Běžná", "#A9BEF0"],
    ["Vzácná", "#3D8BFF"],
    ["Epická", "#B05CFF"],
    ["Legendární", "#FFD21F"],
    ["Mytická", "#FF5E8A"], // K96
  ];
  // Položka: [id, název, vzácnost, cena, barevné varianty | null, K17 údaje]
  // K17 údaje: f/cv = kreslí se jako jiná postava v dané barvě (Santa), tone = ladění doplňků (warm / ice / gold),
  // pal = [hlavní, doplňková] barva pro základní raketu a jiskry, lim = vánoční limitovaný kus (prodej do K17.END),
  // ach = jen za výkon (příznak medFlag nebo K17 příznak serveru), old = starší kus (neprodává se, vlastníkům zůstává).
  // Varianty: [id, název, cena, barva, barva2, skrytá]; od K17 se barvy neprodávají, přepínač ukazuje jen dřív koupené.
  // K25: ceny kosmetiky dřív 800–1 000 (běžné), 5 000–10 000 (vzácné), 15 000 (epické); teď 1 500 (běžné) / 8 000–15 000 (vzácné) / 24 000–36 000 (epické; dřív 15 000–25 000).
  // Sněhulák (vánoční, do 15. 1.) zůstal na 8 000, aby se dal stihnout.
  const SHOP = {
    char: [
      "Postava",
      [
        [
          "santa",
          "Santa červený",
          0,
          0,
          [
            ["red", "Červený", 0, "#F0303A"],
            ["blue", "Modrý", 200, "#3D8BFF", 0, 1],
            ["green", "Zelený", 200, "#1FBF74", 0, 1],
            ["purple", "Fialový", 300, "#7c3aed"],
            ["black", "Černý", 450, "#2A3550"],
            ["gold", "Zlatý", 750, "#FFC21A", 0, 1],
          ],
          { tone: "warm", pal: ["#F0303A", "#FFD21F"] },
        ],
        ["santaB", "Santa modrý", 0, 1500, null, { f: "santa", cv: "blue", tone: "ice", pal: ["#3D8BFF", "#FFFFFF"] }],
        ["santaG", "Santa zelený", 0, 1500, null, { f: "santa", cv: "green", tone: "gold", pal: ["#1FBF74", "#FFD21F"] }],
        ["peng", "Tučňák", 1, 9000, null, { tone: "ice", pal: ["#FF8A1F", "#6FCBF5"] }],
        [
          "robot",
          "Robot",
          1,
          12000,
          // K17: barevné varianty zrušené (nová kresba má pevné barvy); dřív koupené zápisy v:char:… v sbírce zůstávají
          null,
          { tone: "ice", pal: ["#3D8BFF", "#FFD21F"] },
        ],
        [
          "astro",
          "Astronaut",
          2,
          30000,
          // K17: barevné varianty zrušené (nová kresba má pevné barvy); dřív koupené zápisy v:char:… v sbírce zůstávají
          null,
          { tone: "warm", pal: ["#FF8A1F", "#3D8BFF"] },
        ],
        [
          "ninja",
          "Nindža",
          2,
          36000,
          // K17: barevné varianty zrušené (nová kresba má pevné barvy); dřív koupené zápisy v:char:… v sbírce zůstávají
          null,
          { tone: "warm", pal: ["#F0303A", "#FFD21F"] },
        ],
        [
          "elf",
          "Elf",
          1,
          5000,
          // K17: barevné varianty zrušené (nová kresba má pevné barvy); dřív koupené zápisy v:char:… v sbírce zůstávají
          null,
          { lim: 1, tone: "warm", pal: ["#1FBF74", "#F0303A"] },
        ],
        ["snow", "Sněhulák", 1, 8000, null, { lim: 1, tone: "ice", pal: ["#3D8BFF", "#F0303A"] }],
        ["mumie", "Mumie", 1, 15000, null, { tone: "gold", pal: ["#E8DFC4", "#9CC08A"] }],
        ["ghost", "Přízrak", 2, 24000, null, { tone: "ice", pal: ["#B4A8E6", "#D4FF5A"] }],
        ["zomb", "Zombík", 3, 0, null, { ach: "zombie", tone: "gold", pal: ["#7FA262", "#C9B98A"] }],
        ["santaZ", "Santa zlatý", 3, 0, null, { f: "santa", cv: "gold", ach: "goldSanta", tone: "gold", pal: ["#FFD21F", "#F0303A"] }],
        ["skel", "Kostlivec", 3, 4500, null, { old: 1, tone: "ice", pal: ["#FFFFFF", "#6FCBF5"] }],
        ["alien", "Mimozemšťan", 3, 5250, null, { old: 1, tone: "gold", pal: ["#8BD13B", "#6FCBF5"] }],
        ["pern", "Čokoperník", 1, 1200, null, { old: 1, tone: "warm", pal: ["#C9752B", "#FFFFFF"] }],
        ["deer", "Sob", 2, 2400, null, { old: 1, tone: "warm", pal: ["#9C6B43", "#F0303A"] }],
        ["shiba", "Shiba", 2, 2700, null, { old: 1, tone: "warm", pal: ["#FF8A1F", "#FFFFFF"] }],
        ["capy", "Kapybara", 3, 6000, null, { old: 1, tone: "gold", pal: ["#9C6B43", "#FF8A1F"] }],
      ],
    ],
    rocket: [
      "Pohon",
      [
        [
          "rk",
          "Raketa",
          0,
          0,
          [
            // K92: první = výchozí barva (červená, dřív „Podle postavy“); barvy ke koupi doplňuje blok K92 (kosmetika-data).
            // Starší celobarevné rakety se neprodávají od K17, kdo je má, tomu zůstávají.
            ["grey", "Červená", 0, "#F0303A"],
            ["red", "Celá červená", 200, "#ef4444"],
            ["cyan", "Celá ledová", 200, "#22d3ee"],
            ["pink", "Celá růžová", 200, "#ec4899"],
            ["gold", "Celá zlatá", 600, "#eab308"],
            ["black", "Celá černá", 750, "#1f2937"],
            ["rainbow", "Duhová", 1500, "rainbow"],
          ],
          { auto: 1 },
        ],
        ["jet", "Raketový batoh", 0, 1500, null, { fl: [-24, 23, 1.25] }],
        ["prop", "Vrtulový batoh", 0, 1500, null, {}],
        ["twin", "Dvojitá raketa", 1, 8000, null, { fl: [-34, 19, 0.72, -19, 21, 0.72] }],
        ["wing", "Křídla s tryskou", 1, 8000, null, { fl: [-27, 17, 0.9] }],
        ["star", "Hvězdný motor", 2, 24000, null, { fl: [-28, 18, 1.35] }],
        ["comet", "Zlatá kometa", 3, 0, null, { ach: "legRocket", leg: 1, fl: [-27, 24, 1.5] }],
        ["sack", "Pytel s dárky", 1, 750, null, { old: 1 }],
        ["soda", "Limonáda", 1, 1000, null, { old: 1 }],
        ["tanks", "Kyslíkové bomby", 2, 2000, null, { old: 1 }],
        ["bat", "Netopýří křídla", 2, 2300, null, { old: 1 }],
        ["angel", "Andělská křídla", 2, 2600, null, { old: 1 }],
        ["ufo", "Létající talíř", 3, 7500, null, { old: 1 }],
        ["cloud", "Obláček", 2, 2800, null, { old: 1 }],
        ["ext", "Hasicí přístroj", 1, 1100, null, { old: 1 }],
        ["chair", "Kancelářská židle", 2, 3000, null, { old: 1 }],
        ["duck", "Gumová kachna", 3, 8500, null, { old: 1 }],
      ],
    ],
    trail: [
      "Stopa",
      [
        ["fire", "Jiskry", 0, 0, null, { auto: 1 }],
        ["none", "Bez stopy", 0, 0, null, { pev: 1 }], // K95: zdarma, jen čistý pohon
        ["snow", "Vločky", 0, 1500, null, {}],
        ["conf", "Konfety", 0, 1500, null, {}],
        ["stars", "Hvězdičky", 1, 8000, null, {}],
        ["gifts", "Dárečky", 1, 8000, null, {}],
        ["aur", "Polární záře", 2, 24000, null, {}],
        ["crown", "Korunky", 3, 0, null, { ach: "korunky", leg: 1 }],
        ["bub", "Bubliny", 1, 600, null, { old: 1 }],
        ["ice", "Ledový plamen", 2, 1800, null, { old: 1 }],
        ["rainbow", "Duha", 2, 2200, null, { old: 1 }],
        ["pizza", "Pizza", 1, 1000, null, { old: 1 }],
        ["banana", "Banány", 2, 2400, null, { old: 1 }],
        ["gold", "Zlaté mince", 3, 6000, null, { old: 1 }],
      ],
    ],
  };
