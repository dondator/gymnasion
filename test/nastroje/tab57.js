// K57: vyhodnocení mer57.js. node tab57.js štítek[,štítek] [soubor.csv]
// Režim „zivoty“: nárazy v bloku → dolet p (bez pomocné ruky) a ph (s ní) pro daný počet životů; E = Σ(k<5)(1−p)^k + (1−p)^5/ph.
// kit "0" = 1 život, kit roku N = 1 + štíty + druhé šance, náskok = prvních 10 s bloku se nepočítá.
// Rozdělení nárazů se vyrovná negativní binomickou křivkou (menší rozptyl než prostý podíl doletů); ± = směrodatná chyba (bootstrap).
// Režim „primo“: skutečné dolety, p z řádků hh = 0, ph z hh = 1.
const fs = require('fs'); const { KIT, BL } = require('./mer57.js');
const PN = ['Les', 'Velkoměsto', 'Nad mraky', 'Pól'];
const bn = (N, s) => { if (N === 1) return (1 + Math.floor(s / 3)) + '.' + (1 + (s % 3)); const B = BL[N].concat(8), e = B[B.indexOf(s) + 1]; return e - s === 1 ? PN[s >> 1] + ' ' + ((s & 1) + 1) + '/2' : e - s === 2 ? PN[s >> 1] : e - s === 8 ? 'celá cesta' : PN[s >> 1] + '+' + PN[(e >> 1) - 1]; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const cdf = (a, L) => { const m = mean(a), v = mean(a.map((x) => (x - m) ** 2)) * a.length / Math.max(1, a.length - 1); if (m === 0) return 1; let s = 0, p;
  if (v > m * 1.02) { const r = m * m / (v - m), q = r / (r + m); p = Math.pow(q, r); for (let k = 0; k <= L; k++) { s += p; p *= (k + r) / (k + 1) * (1 - q); } } else { p = Math.exp(-m); for (let k = 0; k <= L; k++) { s += p; p *= m / (k + 1); } } return Math.min(1, s); };
const E = (p, ph) => { let e = 0; for (let k = 0; k < 5; k++) e += Math.pow(1 - p, k); return ph > 0 ? e + Math.pow(1 - p, 5) / ph : Infinity; };
const f = (x) => (x === Infinity ? '∞' : x < 10 ? x.toFixed(1) : String(Math.round(x)));
const res = (tags, file) => {
  const D = {}, O = [];
  for (const l of fs.readFileSync(file || '/home/claude/out/obtiz2/let.csv', 'utf8').trim().split('\n')) { const q = l.split(';'); if (!tags.includes(q[0])) continue; const k = [q[0], q[1], q[4], q[5], q[2]].join('|'); ((D[k] = D[k] || {})[q[3]] = D[k][q[3]] || []).push(q); }
  for (const k in D) { const [tag, mode, lvl, kit, yr] = k.split('|'), K = KIT[kit], sv = K ? K.sh + K.rev : 0; let e = 0, ve = 0, T = 0; const rows = [];
    for (const s of BL[yr]) { const Q = D[k][s]; if (!Q) continue; let ev;
      if (mode === 'zivoty') { const H = Q.map((q) => (q[10] ? q[10].split('/').map(Number).filter((x) => !K || x >= 10.5).length : 0)); ev = (A) => { const p = cdf(A, sv), ph = cdf(A, sv + 1); return [E(p, ph), p, ph, mean(A)]; }; const v = ev(H), bs = []; for (let i = 0; i < 200; i++) bs.push(ev(H.map(() => H[Math.floor(Math.random() * H.length)]))[0]); 
        // čas: pokus končí nárazem číslo životy + 1, jinak na konci bloku; mezi lety 10 s
        const len = (L) => mean(Q.map((q) => { const h = (q[10] ? q[10].split('/').map(Number) : []).filter((x) => !K || x >= 10.5); return Math.max(0, (h[L] != null ? h[L] : +q[9]) - (K && K.head ? 8.4 : 0)); })), a5 = [0, 1, 2, 3, 4].reduce((x, k) => x + Math.pow(1 - v[1], k), 0);
        const min = (a5 * (len(sv) + 10) + (v[0] - a5) * (len(sv + 1) + 10)) / 60, m = mean(bs), sd = Math.sqrt(mean(bs.map((x) => (x - m) ** 2))); rows.push({ s: +s, n: H.length, e: v[0], sd, p: v[1], ph: v[2], hit: v[3], min, g: mean(Q.map((q) => +q[11])) }); }
      else { const A = Q.filter((q) => q[6] === '0'), B = Q.filter((q) => q[6] === '1'), p = A.length ? mean(A.map((q) => +q[8])) : 0, ph = B.length ? mean(B.map((q) => +q[8])) : 0, e0 = E(p, ph);
        // chyba E: přes chybu obou podílů
        const sp = Math.sqrt(Math.max(p * (1 - p), 1 / A.length) / A.length), sh = Math.sqrt(Math.max(ph * (1 - ph), 1 / Math.max(1, B.length)) / Math.max(1, B.length)), d1 = E(Math.min(1, p + sp), ph) - e0, d2 = E(p, ph + sh) - e0; const fl = Q.map((q) => +q[9]).sort((a, b) => a - b); rows.push({ s: +s, n: A.length, nh: B.length, e: e0, sd: Math.hypot(d1, d2), p, ph, med: A.map((q) => +q[9]).sort((a, b) => a - b)[A.length >> 1], len: mean(fl), g: mean(Q.map((q) => +q[11])) }); }
      const r = rows[rows.length - 1]; e += r.e; ve += r.sd ** 2; if (r.len) T += r.e * (r.len + 10); else T += r.min * 60; }
    O.push({ tag, mode, lvl, kit, yr: +yr, e, sd: Math.sqrt(ve), min: T / 60, rows }); }
  return O.sort((a, b) => a.yr - b.yr || (a.kit > b.kit ? 1 : -1));
};
module.exports = { res, bn, f, E };
if (require.main === module) for (const o of res((process.argv[2] || 'x').split(','), process.argv[3])) {
  console.log(`\nrok ${o.yr} ${o.lvl} kit ${o.kit} (${o.tag}, ${o.mode}): E ${f(o.e)} ± ${f(o.sd)}${o.min ? ', ' + Math.round(o.min) + ' min hraní' : ''}`);
  console.log('  ' + o.rows.map((r) => `${bn(o.yr, r.s)}: E ${f(r.e)} ± ${f(r.sd)} (${(100 * r.p).toFixed(1)} / ${(100 * r.ph).toFixed(1)} %, ${r.hit != null ? r.hit.toFixed(2) + ' nárazu' : 'medián ' + r.med + ' s'}, ${Math.round(r.g)} d., n ${r.n}${r.nh != null ? '+' + r.nh : ''})`).join('\n  '));
}
