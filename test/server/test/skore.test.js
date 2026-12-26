// Shoda výpočtu skóre: hra (test/hra.html: SV, Y16, score/yBase/yScAt, rmSc) × server (nr8_server.sql: nr_cfg + nr_skore + nr_skore_rm).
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
// K82 Rudý měsíc, pravidla verze 2: skóre jen z uletěného času (hra rmSc, server nr_skore_rm), 500·p + 2·p² v celých číslech z tisícin sekundy.
// Musí vyjít PŘESNĚ stejné číslo (žádná tolerance): hra posílá pozici na desetiny sekundy a ukazuje skóre z téže pozice (k21End).
const rmSrc = hra.match(/const rmSc = (\(p\) => \{[\s\S]*?\n  \});/);
t(!!rmSrc, 'hra: funkce rmSc nalezena');
const rmSc = rmSrc ? eval('(' + rmSrc[1].replace(/\};?\s*$/, '}') + ')') : () => -1;
t(/const k21Sc = \(k, p, tt\) => rmSc\(\(\(k - 1\) \* 4 \+ p\) \* RMP\.P \+ Math\.max\(0, Math\.min\(RMP\.P, tt\)\)\);/.test(hra), 'hra: k21Sc = rmSc z pozice (kolo, kapitola, čas)');
t(/const k21End = \(\) => Math\.round\(k21Pos\(\) \* 10\) \/ 10;/.test(hra) && /sc = rmSc\(k21End\(\)\);/.test(hra) && /const n8pos = K21\.fly \? k21End\(\)/.test(hra), 'hra: výsledek letu i pozice pro server z téže pozice na desetiny');
const RMV = +(hra.match(/const RMP = \{ V: (\d+), P: (\d+)/) || [])[1], RMPs = +(hra.match(/const RMP = \{ V: (\d+), P: (\d+)/) || [])[2];
t(RMV === +(sql.match(/function public\.nr_rm_v\(\) returns int language sql immutable as \$\$ select (\d+) \$\$/) || [])[1], 'verze pravidel Rudého měsíce: hra RMP.V = server nr_rm_v()');
t(RMPs === 30 && /case when l\.pv >= 2 then 120 else 480 end/.test(sql), 'kolo = 4 × 30 s = 120 s (hra RMP.P, server u učitele)');
t(new RegExp('rpc\\("nr_rm_start", \\{ p_v: RMP\\.V \\}\\)').test(hra) && /\+\(S\.info \|\| \{\}\)\.rm_v === RMP\.V/.test(hra), 'hra: posílá verzi pravidel a bez shody verze se serverem Rudý měsíc neposílá');
// zrcadlo nr_skore_rm v JS (BigInt = celá čísla jako bigint v PostgreSQL)
const srvRm = (p) => { const q = BigInt(Math.round(Math.min(30000, Math.max(0, p)) * 1000)); return Number((250000n * q + q * q) / 500000n); };
const GR = [];
for (let i = 0; i <= 14400; i += 7) GR.push(i / 10);            // desetiny, jak je posílá hra (do 24 minut)
for (let i = 0; i <= 2400; i += 1) GR.push(i);                   // celé sekundy
for (const p of [0.001, 0.049, 0.05, 0.051, 29.999, 30, 30.001, 119.9, 119.999, 120, 120.001, 479.9, 480, 480.1, 999.9, 3600, 29999.9, 30000]) GR.push(p);
let prev = -1, mono = true;
for (const p of GR.slice().sort((a, b) => a - b)) { const v = rmSc(p); if (v < prev) mono = false; prev = v; t(v === srvRm(p), `Rudý měsíc pozice ${p}: hra ${v}, zrcadlo serveru ${srvRm(p)}`); }
t(mono, 'Rudý měsíc: skóre s pozicí nikdy neklesá');
t(rmSc(0) === 0 && rmSc(60) === 37200 && rmSc(120) === 88800 && rmSc(165) === 136950 && rmSc(330) === 382800, 'Rudý měsíc: 60 s = 37 200, 120 s = 88 800, 165 s = 136 950, 330 s = 382 800');
if (process.env.PGHOST) {
  const { execSync } = require('child_process');
  const out = execSync(`psql -U postgres -d ${process.env.PGDATABASE || 'nr8_test'} -At -F, -c "select p, nr_skore_rm(p) from unnest(array[${GR.join(',')}]::numeric[]) p"`, { maxBuffer: 1 << 26 }).toString().trim().split('\n');
  t(out.length === GR.length, 'SQL Rudý měsíc: všechny pozice spočítané');
  for (const l of out) { const [p, s] = l.split(',').map(Number); t(s === rmSc(p), `SQL Rudý měsíc pozice ${p}: hra ${rmSc(p)}, SQL ${s}`); }
}
console.log(bad ? `SELHALO ${bad}, OK ${ok}` : `OK ${ok} kontrol shody skóre`);
process.exit(bad ? 1 : 0);
