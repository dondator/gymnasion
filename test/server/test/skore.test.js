// Shoda výpočtu skóre: hra (test/hra.html: SV, Y16, score/yBase/yScAt) × server (nr8_server.sql: nr_cfg + nr_skore).
// node test/server/test/skore.test.js   (s místním PostgreSQL navíc porovná i skutečnou funkci nr_skore: PGHOST=… PGPORT=…)
const fs = require('fs'), path = require('path');
const hra = fs.readFileSync(path.join(__dirname, '../../hra.html'), 'utf8');
const sql = fs.readFileSync(path.join(__dirname, '../nr8_server.sql'), 'utf8');
let ok = 0, bad = 0;
const t = (c, m) => (c ? ok++ : (bad++, console.log('SELHALO', m)));
// --- hra
const SV = JSON.parse(hra.match(/const SV = (\[[^\]]+\])/)[1]);
const Y16 = eval('(' + hra.match(/const Y16 = (\{[\s\S]*?\});/)[1] + ')');
const CHT = +hra.match(/const CHT = (\d+)/)[1], PEND = +hra.match(/PEND = (\d+)/)[1];
const SVC = SV.reduce((a, v) => (a.push(a[a.length - 1] + v), a), [0]);
const yRate = (N) => Y16.r0 * (1 + Y16.rK * Math.max(0, N - 2));
const yBase = (N) => { let b = SVC[12]; for (let j = 2; j < N; j++) b += 4 * PEND * yRate(j); return b; };
// skóre hry v roce 1: scN = úsek, t = čas v kapitole (stejně jako score())
const game1 = (pos) => { const pas = Math.min(3, Math.floor(pos / PEND)), tt = pos - pas * PEND, scN = Math.min(12, pas * 3 + Math.floor(tt / CHT));
  if (pos >= 4 * PEND) return SVC[12];
  return Math.floor(SVC[scN] + SV[scN] * Math.max(0, Math.min(1, (tt - (scN % 3) * CHT) / CHT))); };
const gameY = (N, pos) => { const p = Math.min(3, Math.floor(pos / PEND)); if (pos >= 4 * PEND) return Math.floor(yBase(N + 1));
  return Math.floor(yBase(N) + yRate(N) * (p * PEND + Math.max(0, Math.min(PEND, pos - p * PEND)))); };
// --- server (nastavení ze SQL)
const cfg = (k) => JSON.parse(sql.match(new RegExp("\\('" + k + "',\\s*'([^']+)'\\)"))[1]);
t(JSON.stringify(cfg('sv')) === JSON.stringify(SV), 'tabulka úseků SV na serveru = ve hře');
t(cfg('y_r0') === Y16.r0 && cfg('y_rk') === Y16.rK, 'roky: r0 a rK na serveru = ve hře');
t(cfg('cht') === CHT && cfg('pend') === PEND, 'délka úseku a kapitoly');
// zrcadlo nr_skore v JS
const sv = cfg('sv'), r0 = cfg('y_r0'), rk = cfg('y_rk');
const srv = (yr, pos) => { pos = Math.max(0, Math.min(pos, 480)); let base = sv.reduce((a, b) => a + b, 0);
  if (yr <= 1) { const s = Math.min(12, Math.floor(pos / 40)); base = sv.slice(0, s).reduce((a, b) => a + b, 0); return s >= 12 ? base : Math.floor(base + sv[s] * Math.min(1, (pos - s * 40) / 40)); }
  for (let j = 2; j < yr; j++) base += 480 * r0 * (1 + rk * (j - 2)); return Math.floor(base + r0 * (1 + rk * (yr - 2)) * pos); };
const grid = [];
for (let p = 0; p <= 480; p += 2.5) grid.push([1, p]);
for (const N of [2, 3, 4, 7]) for (let p = 0; p <= 480; p += 7.5) grid.push([N, p]);
for (const [y, p] of grid) { const g = y === 1 ? game1(p) : gameY(y, p); t(Math.abs(srv(y, p) - g) <= 1, `rok ${y} pozice ${p}: hra ${g}, server ${srv(y, p)}`); }
// skutečná funkce v PostgreSQL (když je k dispozici)
if (process.env.PGHOST) {
  const { execSync } = require('child_process');
  const q = grid.map(([y, p]) => `select ${y}, ${p}, nr_skore(${y}, ${p})`).join(' union all ');
  const out = execSync(`psql -U postgres -d ${process.env.PGDATABASE || 'nr8_test'} -At -F, -c "${q}"`).toString().trim().split('\n');
  for (const l of out) { const [y, p, s] = l.split(',').map(Number); const g = y === 1 ? game1(p) : gameY(y, p); t(Math.abs(s - g) <= 1, `SQL rok ${y} pozice ${p}: hra ${g}, SQL ${s}`); }
}
// K21 Rudý měsíc: pozice přes všechna kola, kolo N = rok N (hra k21Sc, server nr_skore_rm)
const gameRm = (pos) => { const k = Math.floor(pos / 480) + 1, q = pos - (k - 1) * 480; return k === 1 ? game1(q) : gameY(k, q); };
t(/function k21Sc\(k, p, tt\) \{\s*if \(k >= 2\) return yScAt\(k, p, tt\);/.test(hra), 'hra: k21Sc = skóre roku N od kola 2');
if (process.env.PGHOST) {
  const { execSync } = require('child_process');
  const G = []; for (let p = 0; p <= 2400; p += 12.5) G.push(p);
  const out = execSync(`psql -U postgres -d ${process.env.PGDATABASE || 'nr8_test'} -At -F, -c "${G.map((p) => `select ${p}, nr_skore_rm(${p})`).join(' union all ')}"`).toString().trim().split('\n');
  for (const l of out) { const [p, s] = l.split(',').map(Number); t(Math.abs(s - gameRm(p)) <= 1, `SQL Rudý měsíc pozice ${p}: hra ${gameRm(p)}, SQL ${s}`); }
}
console.log(bad ? `SELHALO ${bad}, OK ${ok}` : `OK ${ok} kontrol shody skóre`);
process.exit(bad ? 1 : 0);
