// VYDÁNÍ: z test/ vyrobí ostrou hru v kořeni repozitáře. Jde pustit opakovaně, ze stejného test/ vyjde vždy totéž.
//   node test/nastroje/vydani.js            vyrobí ostrou verzi (poprvé uloží starou Noční rozvážku do stara/)
//   node test/nastroje/vydani.js --kontrola nic nezapíše, jen řekne, jestli kořen odpovídá test/ (kód 1 = ne)
//   node test/nastroje/vydani.js --zpet     NÁVRAT: do kořene vrátí starou hru ze stara/ (na serveru k tomu patří SQL z POSTUPu)
//   --do=složka                             místo kořene repozitáře jiný cíl (zkouška nanečisto)
// Kořen se nikdy neupravuje ručně: změna patří do test/ a pak znovu spustit tenhle skript.
const fs = require('fs'), path = require('path');
const T = path.resolve(__dirname, '..'), arg = process.argv.slice(2);
const CIL = path.resolve((arg.find((a) => a.startsWith('--do=')) || '').slice(5) || path.resolve(T, '..'));
const ZNAK = '<!-- VYROBENO z test/ skriptem test/nastroje/vydani.js – neupravovat ručně -->';
const STARE = ['index.html', 'rozvazka.html', 'diag.html', 'js/sb.js', 'js/sync.js', 'js/vzhled.js'];
const p = (f) => path.join(CIL, f), je = (f) => fs.existsSync(f), log = (s) => console.log(s);
const konec = (s) => { console.error('CHYBA: ' + s); process.exit(2); };
const cti = (f) => fs.readFileSync(path.join(T, f), 'utf8');

// úprava textu: každý vzor musí být v souboru přesně jednou, jinak se nic nevyrobí
function uprav(f, L) {
  let s = cti(f);
  for (const [a, b] of L) {
    const n = s.split(a).length - 1;
    if (n !== 1) konec(`${f}: čekám právě jeden výskyt, je jich ${n}: ${a.slice(0, 90)}`);
    s = s.split(a).join(b);
  }
  return s;
}
const presmeruj = (nazev, v) => `<!DOCTYPE html>
<html lang="cs"><head>
${ZNAK}
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${nazev}</title>
<script>/* ?v= obchází mezipaměť prohlížeče (GitHub Pages drží stránky 10 minut); značka ?z= se přenese */
location.replace("./" + (location.search ? location.search + "&" : "?") + "v=${v}" + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0;url=./?v=${v}"></noscript>
</head><body><a href="./?v=${v}">${nazev}</a></body></html>
`;

function vyrob() {
  const V = new Map();
  const HLAVA = ['<html lang="cs">\n<head>\n', '<html lang="cs">\n<head>\n' + ZNAK + '\n'], JS = ['src="../js/sb.js"', 'src="js/sb.js"'];
  V.set('hra.html', uprav('hra.html', [HLAVA, JS,
    ['<title>Vánoční rozvážka – zkušební</title>', '<title>Vánoční rozvážka</title>'],
    [' <div id="tstB">ZKUŠEBNÍ VERZE</div>\n', ''],
    ['const ZKUS = true,', 'const ZKUS = false,']]));
  V.set('index.html', uprav('index.html', [HLAVA, JS,
    ['<title>Vánoční rozvážka – zkušební verze</title>', '<title>Vánoční rozvážka</title>'],
    ['  <span class="tag">ZKUŠEBNÍ VERZE</span>\n', ''],
    ['const ZKUS = true;', 'const ZKUS = false;']]));
  V.set('ucitel.html', uprav('ucitel.html', [HLAVA, JS]));
  V.set('manifest.webmanifest', uprav('manifest.webmanifest', [['"Vánoční rozvážka (zkušební)"', '"Vánoční rozvážka"']]));
  V.set('sw.js', uprav('sw.js', [
    ['// Zkušební verze: vždy', '// VYROBENO skriptem test/nastroje/vydani.js. Vždy'],
    ['"rozvazka-test-v1"', '"rozvazka-ostra-v1"'],
    ['  // hudba jde rovnou', '  // zkušební verze a uložená stará hra leží pod stejnou adresou, ale do ostré hry nepatří\n  if (/\\/(test|stara)\\//.test(new URL(r.url).pathname)) return;\n  // hudba jde rovnou']]));
  // stará adresa hry (záložky, ikony na ploše) vede na přihlášení nové hry
  V.set('rozvazka.html', presmeruj('Vánoční rozvážka', 2));
  for (const f of fs.readdirSync(T).sort()) if (/\.(png|jpg)$/.test(f)) V.set(f, fs.readFileSync(path.join(T, f)));
  for (const f of fs.readdirSync(path.join(T, 'hudba')).sort()) if (/\.mp3$/.test(f)) V.set('hudba/' + f, fs.readFileSync(path.join(T, 'hudba', f)));
  for (const f of fs.readdirSync(path.join(T, 'zvuky')).sort()) if (/\.mp3$/.test(f)) V.set('zvuky/' + f, fs.readFileSync(path.join(T, 'zvuky', f)));
  for (const [f, d] of V) if (typeof d === 'string' && /\.html$/.test(f) && /zkušební verze<|ZKUŠEBNÍ VERZE<|\.\.\/js\//.test(d)) konec(f + ': zůstal text nebo cesta zkušební verze');
  return V;
}
const stejne = (f, d) => je(p(f)) && fs.readFileSync(p(f)).equals(Buffer.from(d));
function zapis(f, d) {
  const st = !je(p(f)) ? 'nový  ' : stejne(f, d) ? 'beze změny' : 'změněn';
  if (st !== 'beze změny') { fs.mkdirSync(path.dirname(p(f)), { recursive: true }); fs.writeFileSync(p(f), d); }
  log('  ' + st.padEnd(11) + f + '  (' + Math.round(Buffer.byteLength(d) / 1024) + ' kB)');
}
// soubory, které v kořeni zbyly z minulého vydání a v test/ už nejsou
const navic = (V) => ['', 'hudba', 'zvuky'].flatMap((d) => (je(p(d)) ? fs.readdirSync(p(d)).map((f) => (d ? d + '/' : '') + f) : [])).filter((f) => /\.(png|jpg|mp3)$/.test(f) && !V.has(f));
const jeNova = () => je(p('rozvazka.html')) && fs.readFileSync(p('rozvazka.html'), 'utf8').includes(ZNAK);

if (arg.includes('--zpet')) {
  if (!je(p('stara/rozvazka.html'))) konec('složka stara/ chybí, není co vrátit');
  log('NÁVRAT ke staré hře v ' + CIL);
  const V = vyrob();
  for (const f of STARE) zapis(f, fs.readFileSync(p('stara/' + f)));
  // kdo má novou hru na ploše nebo otevřenou, dostane se zpátky; service worker se sám odhlásí a smaže svou mezipaměť
  zapis('hra.html', presmeruj('Noční rozvážka', 1));
  zapis('sw.js', `// NÁVRAT ke staré hře (vydani.js --zpet): service worker se odhlásí a uklidí po sobě
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.delete("rozvazka-ostra-v1").then(() => self.registration.unregister())));
`);
  for (const f of [...V.keys()]) if (!STARE.includes(f) && !['hra.html', 'sw.js', 'ucitel.html'].includes(f) && je(p(f))) { fs.unlinkSync(p(f)); log('  smazán     ' + f); }
  log('Hotovo. Teď commit a push. Na serveru povolit ukládání staré hry (SQL v POSTUP.md, oddíl Návrat).');
  process.exit(0);
}
const V = vyrob();
if (arg.includes('--kontrola')) {
  const zle = [...V].filter(([f, d]) => !stejne(f, d)).map(([f]) => f).concat(navic(V).map((f) => f + ' (navíc)'));
  log(zle.length ? 'Kořen NEODPOVÍDÁ test/: ' + zle.join(', ') : 'Kořen odpovídá test/ (' + V.size + ' souborů).');
  process.exit(zle.length ? 1 : 0);
}
log('Ostrá verze z ' + T + ' do ' + CIL);
if (!jeNova() && je(p('rozvazka.html'))) {
  log('Stará hra → stara/');
  for (const f of STARE) { const d = fs.readFileSync(p(f)); zapis('stara/' + f, d); }
} else log('Stará hra už je uložená ve stara/, nechávám ji být.');
if (!je(p('js/sb.js'))) { if (path.resolve(CIL) === path.resolve(T, '..')) konec('chybí js/sb.js'); zapis('js/sb.js', fs.readFileSync(path.resolve(T, '../js/sb.js'))); }
log('Nová hra:');
for (const [f, d] of V) zapis(f, d);
for (const f of navic(V)) { fs.unlinkSync(p(f)); log('  smazán     ' + f + ' (v test/ už není)'); }
log('Rozdíly proti test/: bez štítku ZKUŠEBNÍ VERZE, přepínač ZKUS = false (žádné Začít od nuly, měření, zkouška zvuků; klíč gy-user-vr,');
log('  postup xm:V-…, verze postupu 4), název aplikace, cesta js/sb.js, vlastní mezipaměť service workeru, rozvazka.html = přesměrování.');
