// SLOŽENÍ HRY: test/zdroj/*.{html,js} (podle jména za sebou) → test/hra.html. Části jsou kusy jednoho skriptu (společné proměnné), ne moduly.
//   node test/nastroje/slozit.js             složí test/hra.html (napřed zkontroluje, že se skript dá přečíst)
//   node test/nastroje/slozit.js --kontrola  nic nezapíše, kód 1 = hra.html neodpovídá částem
//   node test/nastroje/slozit.js --kde 15686 řádek hra.html → část a řádek v ní (pro chyby z prohlížeče)
// Upravují se JEN části. hra.html je výrobek: ručně se nemění, ale v repozitáři zůstává (GitHub Pages ji posílá hráčům).
const fs = require('fs'), path = require('path'), vm = require('vm');
const T = path.resolve(__dirname, '..'), Z = path.join(T, 'zdroj'), H = path.join(T, 'hra.html');
const casti = () => fs.readdirSync(Z).filter((f) => /^\d\d-.*\.(html|js)$/.test(f)).sort();
const sloz = () => casti().map((f) => fs.readFileSync(path.join(Z, f), 'utf8')).join('');
const kde = (n) => { for (const f of casti()) { const k = fs.readFileSync(path.join(Z, f), 'utf8').split('\n').length - 1; if (n <= k) return f + ':' + n; n -= k; } return casti().pop() + ':' + n; };
// syntaktická chyba → jméno části a řádek v ní
function chyba(s) {
  for (const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g)) try { new vm.Script(m[1], { filename: 'x.js', lineOffset: s.slice(0, m.index).split('\n').length - 1 }); }
    catch (e) { const r = /x\.js:(\d+)/.exec(e.stack || ''); return e.message + ' · ' + (r ? kde(+r[1]) : '?'); }
  return '';
}
module.exports = { sloz, kde, casti, stejne: () => fs.readFileSync(H, 'utf8') === sloz() };
if (require.main === module) {
  const a = process.argv.slice(2);
  if (a[0] === '--kde') return void console.log(kde(+a[1]));
  const s = sloz(), e = chyba(s);
  if (e) { console.error('CHYBA: ' + e); process.exit(2); }
  if (a[0] === '--kontrola') { const ok = fs.readFileSync(H, 'utf8') === s; console.log(ok ? 'hra.html odpovídá částem (' + casti().length + ')' : 'hra.html NEODPOVÍDÁ částem ve zdroj/: někdo ji změnil ručně, nebo chybí node test/nastroje/slozit.js'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(H, s); console.log('hra.html složena z ' + casti().length + ' částí, ' + s.split('\n').length + ' řádků');
}
