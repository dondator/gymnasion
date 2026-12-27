// NÁHLED JEDNÉ VĚCI NA VLASTNÍ ADRESE: test/nahled-<jméno>.html (vedle hry, aby platily cesty k obrázkům a hudbě) + seznam test/nahledy.html
//   node test/nastroje/nahled.js jméno          vyrobí náhled ze současného test/hra.html a scénáře nastroje/nahledy/jméno.js
//   node test/nastroje/nahled.js jméno --hra=/cesta/hra.html   z rozdělané verze (jiný pracovní strom) – do zkušební verze se nic nedostane
//   node test/nastroje/nahled.js --smaz jméno   smaže náhled i scénář      ·  node test/nastroje/nahled.js --seznam   jen přepíše seznam
// Scénář = { nazev, popis, start(T) }: start běží v prohlížeči po načtení, T = __t (stejné háčky jako v kontrolách), např. rovnou obrazovka po letu.
// Náhled má vlastní úložiště (předpona nahled:<jméno>:), hráče „Náhled“ bez přihlášení a žádný server: postup ve zkušební ani ostré hře se nezmění.
const fs = require('fs'), path = require('path');
const T = path.resolve(__dirname, '..'), S = path.join(__dirname, 'nahledy'), a = process.argv.slice(2);
const jm = a.find((x) => !x.startsWith('--')), hra = (a.find((x) => x.startsWith('--hra=')) || '').slice(6) || path.join(T, 'hra.html');
const konec = (s) => { console.error('CHYBA: ' + s); process.exit(2); };
const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const zmen = (s, x, y) => { if (s.split(x).length !== 2) konec('čekám právě jeden výskyt: ' + x.slice(0, 80)); return s.split(x).join(y); };
function seznam() {
  const L = fs.readdirSync(S).filter((f) => f.endsWith('.js')).sort().map((f) => f.slice(0, -3)).filter((n) => fs.existsSync(path.join(T, `nahled-${n}.html`)));
  fs.writeFileSync(path.join(T, 'nahledy.html'), `<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Náhledy – Vánoční rozvážka</title>
<style>body{margin:0;background:#0B1547;color:#fff;font:600 18px/1.4 system-ui,sans-serif;padding:24px;max-width:720px;margin:auto}a{display:block;background:#14266B;border-radius:14px;padding:16px 18px;margin:12px 0;color:#fff;text-decoration:none}b{color:#FFD21F;font-size:20px}</style></head><body>
<h1>Náhledy</h1><p>Každý náhled ukazuje jednu věc. Postup ve hře nemění.</p>
${L.map((n) => { const s = require(path.join(S, n + '.js')); return `<a href="nahled-${n}.html"><b>${html(s.nazev)}</b><br>${html(s.popis)}</a>`; }).join('\n') || '<p>Teď tu nic není.</p>'}
</body></html>
`);
  console.log('seznam: ' + (L.join(', ') || 'prázdný'));
}
if (a.includes('--smaz')) { for (const f of [path.join(T, `nahled-${jm}.html`), path.join(S, jm + '.js')]) if (jm && fs.existsSync(f)) fs.unlinkSync(f); return seznam(); }
if (a.includes('--seznam')) return seznam();
if (!/^[a-z0-9-]+$/.test(jm || '')) konec('jméno náhledu: malá písmena bez háčků, číslice a pomlčky');
const sc = require(path.join(S, jm + '.js'));
let h = fs.readFileSync(hra, 'utf8');
h = zmen(h, '<title>Vánoční rozvážka – zkušební</title>', `<title>Náhled: ${html(sc.nazev)}</title>\n<meta name="robots" content="noindex">`);
h = zmen(h, '<div id="tstB">ZKUŠEBNÍ VERZE</div>', `<div id="tstB">NÁHLED</div>`);
h = zmen(h, '<script src="../js/sb.js"></script>', `<script>/* NÁHLED: vlastní úložiště, bez přihlášení a bez serveru */
window.supabase = { createClient: () => undefined };
window.__NAHLED = true;
(() => { const P = "nahled:${jm}:", O = Storage.prototype, g = O.getItem, s = O.setItem, r = O.removeItem;
  O.getItem = function (k) { return g.call(this, P + k); }; O.setItem = function (k, v) { s.call(this, P + k, v); }; O.removeItem = function (k) { r.call(this, P + k); };
  // každé otevření začíná stejně: starý stav tohoto náhledu pryč
  for (const U of [localStorage, sessionStorage]) for (const k of Object.keys(U)) if (k.startsWith(P)) r.call(U, k);
  sessionStorage.setItem("gy-user-test", JSON.stringify({ sid: "T-nahled", name: "Náhled", cls: "Web", teach: false, web: true, test: true, t: new Date().toISOString() }));
  for (const [k, v] of Object.entries({ tv: 3, fl: 9, intro: 1, tut: 3 })) localStorage.setItem("xm:T-nahled:" + k, JSON.stringify(v)); })();</script>`);
h = zmen(h, '  if (location.protocol === "file:")\n    window.__t = {', '  if (location.protocol === "file:" || window.__NAHLED)\n    window.__t = {');
h = h.replace(/navigator\.serviceWorker\.register\("sw\.js"\)/g, 'Promise.resolve()'); // náhled se neukládá pro hraní bez připojení
h = zmen(h, '\n</body>', `\n<script>window.addEventListener("load", () => setTimeout(() => (${sc.start})(window.__t), 300));</script>\n</body>`);
h = zmen(h, 'if (ZKUS && /\\/test\\//.test(location.pathname)', 'if (!window.__NAHLED && ZKUS && /\\/test\\//.test(location.pathname)'); // bez okna „Hra už vyšla“
fs.writeFileSync(path.join(T, `nahled-${jm}.html`), h);
console.log(`nahled-${jm}.html hotový → https://dondator.github.io/gymnasion/test/nahled-${jm}.html`);
seznam();
