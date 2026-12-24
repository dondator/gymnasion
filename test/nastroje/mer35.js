// K35: srovnání měření skutečného hráče s botem. Text z tlačítka „Zkopírovat výsledky“ ulož do souboru a spusť:
//   node mer35.js mereni.txt              (nebo: node mer35.js < mereni.txt; víc vložených textů v jednom souboru se spojí)
// Čte jen řádky „MER1 [...]“. Bloky jsou stejné jako v mer16.js. p = dolety / pokusy bez štítu, ph = se štítem (bot: pomocná ruka),
// v závorce 90% Wilsonův interval, E = Σ_{k<5} (1−p)^k + (1−p)^5 / ph (jen když jsou změřené oboje podmínky).
const fs = require('fs');
// bot pro bez vylepšení po K57 (README K57, mer57.js, n = 100 na blok): [p, ph] v %
const BOT = { '2.0': [27, 60.6], '2.1': [13.3, 40.1], '2.2': [16, 45.4], '2.3': [13.8, 41.1], '2.4': [13.1, 39], '2.5': [9.6, 32.2], '2.6': [12.5, 38.5], '2.7': [13.3, 40.1],
  '3.0': [0.5, 2.9], '3.2': [0.2, 1.7], '3.4': [0.4, 2.6], '3.6': [0.5, 3.4], '4.0': [0.2, 1.6], '4.2': [0.2, 1.1], '4.4': [0.1, 0.7], '4.6': [0.1, 0.7],
  '5.0': [0, 0.2], '5.4': [0, 0.1], '6.0': [0, 0], '6.4': [0, 0] };
const PN = ['Les', 'Velkoměsto', 'Nad mraky', 'Pól'];
const name = (N, h) => `rok ${N} · ` + (N === 2 ? `${PN[h >> 1]} ${(h & 1) + 1}/2` : N <= 4 ? PN[h >> 1] : N <= 6 ? `${PN[h >> 1]}+${PN[(h >> 1) + 1]}` : 'celá cesta');
const E = (p, ph) => { let e = 0; for (let k = 0; k < 5; k++) e += Math.pow(1 - p, k); return p >= 1 ? e : ph > 0 ? e + Math.pow(1 - p, 5) / ph : Infinity; };
const wil = (d, n) => { const z = 1.645, p = d / n, a = p + (z * z) / (2 * n), b = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)), c = 1 + (z * z) / n; return [(a - b) / c, (a + b) / c].map((x) => Math.round(100 * Math.min(1, Math.max(0, x)))); };
function parse(txt) {
  const seen = new Set(), out = [];
  for (const m of txt.matchAll(/^\s*MER1 (\[.*\])\s*$/gm)) for (const a of JSON.parse(m[1])) { const k = JSON.stringify(a); if (!seen.has(k)) { seen.add(k); out.push(a); } }
  return out;
}
function table(L) {
  const R = ['| blok | hustota | hráč bez štítu | bot | hráč se štítem | bot | medián (s) | E hráč | E bot |', '|---|---|---|---|---|---|---|---|---|'];
  for (const k in BOT) {
    const [N, h] = k.split('.').map(Number), S = (sh) => L.filter((a) => a[0] === N && a[1] === h && a[2] === sh && a[3] !== 2), A = S('h'), B = S('s');
    if (!A.length && !B.length) continue;
    const d = (X) => X.filter((a) => a[3] === 1).length, c = (X) => (X.length ? `${Math.round((100 * d(X)) / X.length)} % (${wil(d(X), X.length).join('–')}), n = ${X.length}` : '–');
    const s = (A.length ? A : B).map((a) => a[4]).sort((x, y) => x - y), m = s.length >> 1, e = A.length && B.length ? E(d(A) / A.length, d(B) / B.length) : null, f = (x) => (x == null ? '–' : x === Infinity ? '∞' : x.toFixed(1).replace('.', ','));
    R.push(`| ${name(N, h)} | ${[...new Set(A.concat(B).map((a) => a[11]))].join(' / ')} | ${c(A)} | ${BOT[k][0]} % | ${c(B)} | ${BOT[k][1]} % | ${f(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2)} | ${f(e)} | ${f(E(BOT[k][0] / 100, BOT[k][1] / 100))} |`);
  }
  return R.join('\n');
}
module.exports = { parse, table, BOT };
if (require.main === module) {
  const L = parse(fs.readFileSync(process.argv[2] || 0, 'utf8'));
  console.log(`${L.length} zápisů, přerušených ${L.filter((a) => a[3] === 2).length}; gadgety: ${[...new Set(L.map((a) => a[9] || 'žádný'))].join(', ')}; vylepšení: ${[...new Set(L.map((a) => a[10]))].join(', ')}\n` + table(L));
}
