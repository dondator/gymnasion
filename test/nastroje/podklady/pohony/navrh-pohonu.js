// NÁVRHY pohonů k postavám, které už ve hře jsou (27. 12. 2026). JEN OBRÁZEK, ve hře nic z toho není.
// node podklady/pohony/navrh-pohonu.js [výstup.png] [flame]     Po schválení se funkce přesune do K92 v zdroj/06 (stejné volání jako K59.pk: c, T, fl, u).
const { open } = require('../../h.js'), fs = require('fs');
function kresby(F) {
  const TAU = 7, C = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); },
    E = (c, col, x, y, a, b, r) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, TAU); c.fill(); },
    R = (c, col, x, y, w, h, r) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r || 0); c.fill(); },
    P = (c, col, p) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); },
    S = (c, col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(c); c.stroke(); },
    // plamen dolů: vrstvy zvenku dovnitř
    J = (c, x, y, w, len, cols) => cols.forEach((col, i) => { const k = 1 - i * 0.27, q = len * k * (1 + 0.14 * Math.sin(F() * 31 + i * 2)); c.fillStyle = col; c.beginPath(); c.moveTo(x - w * k, y); c.quadraticCurveTo(x - w * k * 1.15, y + q * 0.45, x + Math.sin(F() * 24) * 1.5, y + q); c.quadraticCurveTo(x + w * k * 1.15, y + q * 0.45, x + w * k, y); c.fill(); }),
    // částice padající dolů
    D = (n, sp, f) => { for (let i = 0; i < n; i++) { const q = (F() * sp + i / n) % 1; f(q, i); } },
    ot = (c, x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); f(); c.restore(); };
  return {
    // Elf: natahovací klíč hračky, točí se
    n_klic: (c, T, fl) => {
      const X = -27, s = Math.cos(F() * (fl ? 9 : 2.5)), w = 6 + 13 * Math.abs(s);
      if (fl) J(c, X, 16, 6.5, 26, ['#1FBF74', '#8BE36B', '#FFF1C2']);
      R(c, '#C28400', X - 3.5, -4, 7, 21, 3); R(c, '#FFD21F', X - 3.5, -4, 4.5, 21, 2.2);
      for (const k of [-1, 1]) { E(c, k * s > 0 ? '#FFD21F' : '#E0A000', X + k * w * 0.62, -13, w * 0.62 + 2, 11); E(c, '#12804C', X + k * w * 0.62, -13, Math.max(0.6, w * 0.62 - 3.4), 5.4); }
      R(c, '#F0303A', X - 6.5, -6, 13, 6.5, 3); R(c, '#C28400', X - 7.5, 13, 15, 5, 2.4); C(c, '#FFF1C2', X - 2, -3.4, 1.3);
    },
    // Perníček: cukrářský pytlík, místo plamene krém
    n_pytlik: (c, T, fl) => {
      const X = -27;
      if (fl) D(5, 1.7, (q, i) => { const r = 7.4 * (1 - q * 0.65); E(c, i % 2 ? '#FFFFFF' : '#FFD6E6', X + Math.sin(q * 7 + F() * 8) * 3.2, 21 + q * 27, r, r * 0.72); });
      P(c, '#FF8FB8', [X - 15, -21, X + 15, -21, X + 5, 14, X - 5, 14]); P(c, '#FFFFFF', [X - 8.5, -21, X - 1.5, -21, X - 0.5, 14, X - 3, 14]); P(c, '#FFFFFF', [X + 5.5, -21, X + 11, -21, X + 4, 14, X + 1.8, 14]);
      P(c, 'rgba(160,30,90,.22)', [X + 7, -21, X + 15, -21, X + 5, 14, X + 2.4, 14]);
      P(c, '#A9BEF0', [X - 5.6, 12, X + 5.6, 12, X + 3.4, 22, X + 1.2, 19.4, X, 22.6, X - 1.2, 19.4, X - 3.4, 22]); R(c, '#D4E0FF', X - 6, 10.6, 12, 3.4, 1.7);
      C(c, '#FF8FB8', X - 6, -25, 6); C(c, '#FF8FB8', X + 6, -25, 6); R(c, '#F0303A', X - 10, -23.4, 20, 5, 2.5); C(c, '#FFD21F', X, -21, 2.6);
    },
    // Sněhulák: sněžné dělo s větrákem
    n_snezne: (c, T, fl) => {
      const X = -28;
      if (fl) D(12, 1.9, (q, i) => C(c, i % 3 ? '#FFFFFF' : '#BFE6FF', X + (((i * 7) % 17) - 8) * (0.7 + q * 1.1), 18 + q * 30, 3.6 * (1 - q * 0.55)));
      R(c, '#1787A6', X - 13, -18, 26, 36, 8); R(c, '#26B3D1', X - 13, -18, 17, 36, 8); R(c, '#FFD21F', X - 13, -5, 26, 5, 0); P(c, '#0C1B4D', [X - 10, -5, X - 6, -5, X - 9, 0, X - 13, 0]); P(c, '#0C1B4D', [X - 1, -5, X + 3, -5, X, 0, X - 4, 0]); P(c, '#0C1B4D', [X + 8, -5, X + 12, -5, X + 9, 0, X + 5, 0]);
      E(c, '#0C1B4D', X, -18, 13.5, 6); ot(c, X, -18, 0, () => { c.scale(1, 0.44); for (let k = 0; k < 4; k++) ot(c, 0, 0, F() * (fl ? 22 : 4) + k * 1.571, () => E(c, '#D4E0FF', 6, 0, 6, 2.6, 0.3)); }); C(c, '#F0303A', X, -18, 2.6);
      R(c, '#0F5F78', X - 15, 13, 30, 6.5, 3);
    },
    // Sob: velká rolnička, zvoní a duní
    n_rolnicka: (c, T, fl) => {
      const X = -27, a = Math.sin(F() * (fl ? 15 : 4)) * (fl ? 0.3 : 0.12);
      if (fl) D(3, 1.8, (q) => S(c, `rgba(255,226,122,${1 - q})`, 3.6 * (1 - q) + 0.8, (k) => k.arc(X, 6, 17 + q * 22, 0.85, 2.3)));
      S(c, '#F0303A', 5, (k) => { k.moveTo(X - 7, -24); k.quadraticCurveTo(X, -31, X + 7, -24); });
      ot(c, X, -20, a, () => { C(c, '#D99A00', 0, 17, 16.5); C(c, '#FFD21F', -1.6, 15.6, 14.6); E(c, '#FFF1A8', -6.5, 8.5, 4.4, 2.6, -0.7); R(c, '#C28400', -17, 13.6, 34, 4.6, 2.3); S(c, '#7A4A00', 3.4, (k) => { k.moveTo(0, 21); k.lineTo(0, 31); k.moveTo(-5.4, 26); k.lineTo(5.4, 26); }); C(c, '#7A4A00', -6, 25.6, 2.6); C(c, '#7A4A00', 6, 25.6, 2.6); R(c, '#F0303A', -5, -5, 10, 7, 3); });
      P(c, '#1FBF74', [X, -21, X - 13, -28, X - 11, -16]); P(c, '#1FBF74', [X, -21, X + 13, -28, X + 11, -16]); C(c, '#F0303A', X, -21, 3.6);
    },
    // Tučňák: ryba, která chrlí vodu
    n_ryba: (c, T, fl) => {
      const X = -28, m = Math.sin(F() * (fl ? 19 : 5)) * 0.35;
      if (fl) { J(c, X, 20, 6.5, 28, ['#2B86CC', '#6FCBF5', '#FFFFFF']); D(5, 1.6, (q, i) => C(c, '#D4F5FF', X + ((i * 5) % 13) - 6, 24 + q * 28, 2.4 * (1 - q * 0.6))); }
      ot(c, X, -17, m, () => { P(c, '#E8641B', [0, 3, -13, -13, -3, -9, 0, -12, 3, -9, 13, -13]); P(c, '#FFAE2B', [0, 2, -7, -8, -1.6, -5.6]); });
      E(c, '#E8641B', X, 3, 12.5, 20); E(c, '#FF8A1F', X - 1.8, 2, 10.4, 18.5); E(c, '#FFD9A0', X - 5, 4, 4.6, 13);
      ot(c, X + 6, 0, 0.5 + m, () => E(c, '#D1500F', 3, 0, 7.5, 3.6));
      for (const [x, y] of [[1, -9], [5, -4], [0, -2.5]]) S(c, '#D1500F', 1.5, (k) => k.arc(X + x, y, 2.6, 0.2, 2.9));
      C(c, '#FFFFFF', X + 3.6, 11.4, 3.9); C(c, '#0C1B4D', X + 4.2, 12.3, 2.1); C(c, '#FFFFFF', X - 6.2, 12, 3.1); C(c, '#0C1B4D', X - 5.8, 12.8, 1.7);
      E(c, '#A8380A', X, 21.4, 6.4, 3.2); E(c, '#5A1A00', X, 21.6, 4.2, 1.8);
    },
    // Lední medvěd: lodní motor s vrtulí
    n_lodni: (c, T, fl) => {
      const X = -28;
      if (fl) D(8, 1.7, (q, i) => { const x = X + (((i * 7) % 19) - 9) * (0.6 + q), y = 29 + q * 22, s = 4 * (1 - q * 0.6); if (i % 2) ot(c, x, y, q * 4 + i, () => R(c, '#BFEBFF', -s, -s, 2 * s, 2 * s, 1)); else C(c, '#FFFFFF', x, y, s * 0.8); });
      R(c, '#8FA3D6', X - 4.5, -2, 9, 26, 3); R(c, '#C9D6F7', X - 4.5, -2, 5, 26, 2.5);
      R(c, '#B81D2A', X - 14, -25, 28, 23, 8); R(c, '#F0303A', X - 14, -25, 21, 23, 8); R(c, '#FFFFFF', X - 14, -13, 28, 5.4, 0); R(c, '#FFFFFF', X - 9.5, -21.5, 9, 3, 1.5); R(c, '#0C1B4D', X - 11, -4, 22, 5, 2.5);
      S(c, '#0C1B4D', 4, (k) => { k.moveTo(X + 11, -8); k.lineTo(X + 21, -4); }); P(c, '#8FA3D6', [X - 4, 20, X + 4, 20, X + 7, 26, X - 7, 26]);
      const s = Math.cos(F() * (fl ? 26 : 5)); for (const k of [-1, 1]) E(c, k * s > 0 ? '#FFD21F' : '#C28400', X + k * 7.5 * Math.abs(s), 28, 1.8 + 7 * Math.abs(s), 4.2, k * 0.22); C(c, '#0C1B4D', X, 28, 3.2);
    },
    // Robot: baterie s výboji
    n_baterie: (c, T, fl) => {
      const X = -27, n = fl ? 1 + Math.floor((F() * 7) % 4) : 4;
      if (fl) for (const k of [-6, 5]) { const z = (i) => (((Math.floor(F() * 22) + i * 3 + k) % 5) - 2) * 2.6; for (const [w, col] of [[6, '#3D8BFF'], [2.4, '#FFFFFF']]) S(c, col, w, (q) => { q.moveTo(X + k, 20); for (let i = 1; i < 5; i++) q.lineTo(X + k + z(i), 20 + i * 6.4); }); }
      R(c, '#8FA3D6', X - 6, -28, 12, 7, 2.5); R(c, '#1A2A66', X - 14, -23, 28, 42, 6); R(c, '#33469A', X - 14, -23, 9, 42, 5); R(c, '#081436', X - 9.5, -18, 19, 32, 3);
      for (let i = 0; i < 4; i++) R(c, i < n ? (n === 1 ? '#F0303A' : '#5BE36B') : '#1D2E66', X - 7.5, 7.4 - i * 7.6, 15, 6, 1.6);
      P(c, '#FFFFFF', [X + 1.8, -13, X - 5, 0, X - 0.6, 0, X - 2, 9, X + 5, -4, X + 0.8, -4]); R(c, '#FF8A1F', X - 14, 15, 28, 5, 2.4);
    },
    // Mumie: sarkofág se zeleným ohněm
    n_sarkofag: (c, T, fl) => {
      const X = -27;
      if (fl) J(c, X, 20, 9, 30, ['#1FA866', '#7BE05A', '#E9FFC2']);
      P(c, '#B07A00', [X - 8, -30, X + 8, -30, X + 15, -15, X + 9.5, 22, X - 9.5, 22, X - 15, -15]); P(c, '#FFD21F', [X - 8, -30, X + 2.5, -30, X + 7, -15, X + 3.5, 22, X - 9.5, 22, X - 15, -15]);
      for (let i = 0; i < 4; i++) R(c, i % 2 ? '#1F5FC2' : '#F0303A', X - 11.6 + i * 0.75, -3 + i * 6, 22.6 - i * 1.5, 3, 1);
      P(c, '#1F5FC2', [X - 8, -27.5, X + 8, -27.5, X + 11.5, -8, X + 6, -8, X + 5, -20, X - 5, -20, X - 6, -8, X - 11.5, -8]); for (const y of [-22, -17, -12]) { R(c, '#FFD21F', X - 11, y, 4.6, 1.8, 0); R(c, '#FFD21F', X + 6.4, y, 4.6, 1.8, 0); }
      E(c, '#FFE9A0', X, -17, 5.6, 7); for (const k of [-1, 1]) { E(c, '#0C1B4D', X + k * 2.4, -18, 1.5, 1); } S(c, '#0C1B4D', 1, (k) => { k.moveTo(X - 1.6, -13); k.lineTo(X + 1.6, -13); });
    },
    // Přízrak: stará lucerna s duší
    n_lucerna: (c, T, fl) => {
      const X = -27, a = Math.sin(F() * 6) * 0.08;
      if (fl) D(5, 1.3, (q, i) => { const x = X + Math.sin(q * 6 + i * 2) * 7, r = 7 * (1 - q); C(c, i % 2 ? '#7FE3E8' : '#C6F7F4', x, 22 + q * 29, r); });
      ot(c, X, -28, a, () => {
        S(c, '#5A4A8A', 3, (k) => k.arc(0, 2, 6.5, 3.1, 6.3)); P(c, '#3A2C66', [-13, 12, -6, 2, 6, 2, 13, 12]); P(c, '#5A4A8A', [-13, 12, -6, 2, 0, 2, -3, 12]);
        R(c, '#BFF6F2', -10.5, 12, 21, 31, 2); R(c, '#8DE8E6', 2, 12, 8.5, 31, 0);
        const f = 1 + 0.1 * Math.sin(F() * 22); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-6.5, 39); c.quadraticCurveTo(-8.5, 27, 0, 16.5 / f); c.quadraticCurveTo(8.5, 27, 6.5, 39); c.quadraticCurveTo(3, 35, 0, 39.5); c.quadraticCurveTo(-3, 35, -6.5, 39); c.fill();
        C(c, '#0C1B4D', -2.4, 28, 1.5); C(c, '#0C1B4D', 2.8, 28, 1.5); E(c, '#0C1B4D', 0.2, 32.4, 1.4, 2);
        for (const x of [-11.5, 9]) R(c, '#3A2C66', x, 11, 2.6, 33, 1); R(c, '#3A2C66', -14, 42, 28, 6.5, 2.4); R(c, '#5A4A8A', -14, 42, 16, 3, 1.5);
      });
    },
    // Čert: kotel s ohněm pod sebou
    n_kotel: (c, T, fl) => {
      const X = -28;
      if (fl) for (const [x, l] of [[-8, 20], [8, 21], [0, 29]]) J(c, X + x, 16, 6.5, l, ['#F0303A', '#FF8A1F', '#FFE27A']); else for (const x of [-6, 5]) J(c, X + x, 16, 3.6, 8, ['#F0303A', '#FFAE2B']);
      S(c, '#5C6790', 3, (k) => k.arc(X, -11, 13.5, 3.3, 6.1)); C(c, '#232B4E', X, 3, 16.5); C(c, '#3A4574', X - 2.4, 1.6, 13.4); E(c, '#5C6790', X - 8, -2, 2.6, 5.4, 0.4);
      E(c, '#171D3A', X, -10, 17, 5.4); E(c, '#58D13B', X, -10.6, 13.6, 3.6); D(4, 0.9, (q, i) => C(c, i % 2 ? '#8CF05F' : '#58D13B', X - 8 + i * 5.4, -11 - q * 13, 3.4 * (1 - q)));
      R(c, '#171D3A', X - 12, 15, 5, 6, 2); R(c, '#171D3A', X + 7, 15, 5, 6, 2); E(c, '#F2EBD8', X, 4, 5, 4.4); R(c, '#F2EBD8', X - 2.8, 6, 5.6, 4, 1); C(c, '#232B4E', X - 2, 4, 1.4); C(c, '#232B4E', X + 2, 4, 1.4);
    },
    // Astronaut: družice, panely mávají
    n_druzice: (c, T, fl) => {
      const X = -27, a = Math.sin(F() * (fl ? 11 : 3)) * 0.22;
      if (fl) J(c, X, 20, 6, 27, ['#3D8BFF', '#8DE0FF', '#FFFFFF']);
      for (const k of [-1, 1]) ot(c, X + k * 8, -4, k * (a - 0.12), () => { c.scale(k, 1); R(c, '#C9D6F7', 0, -1.6, 6, 3.2, 1); R(c, '#E8EEFF', 4, -10, 20, 20, 2); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) R(c, (i + j) % 2 ? '#2B5BE0' : '#3D8BFF', 5.4 + i * 6, -8.4 + j * 8.8, 5.2, 8, 0.8); });
      R(c, '#C28400', X - 9, -17, 18, 34, 4); R(c, '#FFD21F', X - 9, -17, 12, 34, 4); for (const y of [-8, 4]) R(c, '#C28400', X - 9, y, 18, 2, 0); C(c, '#0C1B4D', X, -0.6, 4); C(c, '#6FCBF5', X - 0.8, -1.4, 2.4);
      S(c, '#C9D6F7', 2, (k) => { k.moveTo(X, -17); k.lineTo(X, -25); }); ot(c, X, -26, -0.5, () => { E(c, '#FFFFFF', 0, 0, 9, 4.6); E(c, '#A9BEF0', 0, -1.2, 6.6, 2.6); }); C(c, Math.sin(F() * 9) > 0 ? '#F0303A' : '#7A1820', X + 1.6, -30, 2.2); P(c, '#8FA3D6', [X - 4, 16, X + 4, 16, X + 7, 22, X - 7, 22]);
    },
    // Nindža: obří šuriken
    n_suriken: (c, T, fl) => {
      const X = -28, Y = 0, v = -F() * (fl ? 13 : 1.6);
      if (fl) { for (let i = 0; i < 3; i++) S(c, `rgba(212,224,255,${0.75 - i * 0.2})`, 3.4 - i * 0.8, (k) => k.arc(X, Y, 25 + i * 3.6, v + i * 2.1, v + i * 2.1 + 1.25)); D(4, 1.9, (q, i) => S(c, `rgba(255,255,255,${1 - q})`, 2, (k) => { const x = X - 10 + i * 6.6; k.moveTo(x, 22 + q * 18); k.lineTo(x, 28 + q * 24); })); }
      ot(c, X, Y, v, () => { for (let k = 0; k < 4; k++) ot(c, 0, 0, k * 1.571, () => { P(c, '#8FA3D6', [0, 0, 8, -7, 25, -3, 8, 7]); P(c, '#E8EEFF', [0, 0, 8, -7, 25, -3]); }); C(c, '#5C6BA6', 0, 0, 8); C(c, '#F0303A', 0, 0, 5.6); C(c, '#0C1B4D', 0, 0, 2.6); });
    },
  };
}
const SEZ = [['elf', 'n_klic', 'Natahovací klíč'], ['pernik2', 'n_pytlik', 'Cukrářský pytlík'], ['snow', 'n_snezne', 'Sněžné dělo'], ['sob2', 'n_rolnicka', 'Velká rolnička'], ['peng', 'n_ryba', 'Vodní ryba'], ['medved', 'n_lodni', 'Lodní motor'], ['robot', 'n_baterie', 'Baterie'], ['mumie', 'n_sarkofag', 'Sarkofág'], ['ghost', 'n_lucerna', 'Lucerna s duší'], ['cert', 'n_kotel', 'Pekelný kotel'], ['astro', 'n_druzice', 'Družice'], ['ninja', 'n_suriken', 'Obří šuriken']];
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1 }, wait: 300 });
  await page.goto(page.url().split('?')[0] + '?art=1'); await page.waitForTimeout(700);
  const d = await page.evaluate(({ src, SEZ, f0 }) => {
    const G = window.__gyArt; let f = f0; const KR = eval('(' + src + ')')(() => f); // kresba se podstrčí místo Mlhoviny (pohon bez společného plamene)
    const W = 400, H = 380, c = document.createElement('canvas'); c.width = W * 4; c.height = H * 3; const x = c.getContext('2d'); x.fillStyle = '#0C1B4D'; x.fillRect(0, 0, c.width, c.height);
    SEZ.forEach(([ch, pk, n], i) => { const X = (i % 4) * W, Y = Math.floor(i / 4) * H; x.fillStyle = '#12276A'; x.beginPath(); x.roundRect(X + 8, Y + 8, W - 16, H - 16, 24); x.fill();
      const fig = (o, fl, px, py, k) => { f = fl; G.flame(fl); G.K59.pk.mlhov = KR[pk]; x.save(); x.translate(px, py); x.scale(k, k); G.figure(x, Object.assign({ pack: 'mlhov', pv: null }, G.fig(ch)), o); x.restore(); };
      fig({ sw: 2, flame: true, pv: 1, pu: 1 }, f0 + i * 0.13, X + 258, Y + 146, 2.65); fig({ sw: 2, flame: false, pv: 1, pu: 0 }, f0 + 0.6, X + 84, Y + 200, 1.4);
      x.textAlign = 'center'; x.fillStyle = '#FFD21F'; x.font = '800 27px Arial'; x.fillText(n, X + W / 2, Y + 326); x.fillStyle = '#CFE0FF'; x.font = '700 20px Arial'; x.fillText(G.SHOP.char[1].find((q) => q[0] === ch)[1], X + W / 2, Y + 353); });
    return c.toDataURL('image/png'); }, { src: kresby.toString(), SEZ, f0: +(process.argv[3] || 0.31) });
  fs.writeFileSync(process.argv[2] || '/tmp/pohony.png', Buffer.from(d.split(',')[1], 'base64')); console.log(errs.length ? errs : 'bez chyb'); await browser.close();
})();
