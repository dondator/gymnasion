// VYROBENO skriptem test/nastroje/vydani.js. Vždy nejdřív síť (aby se úpravy projevily hned), mezipaměť jen jako záloha bez připojení.
// K83: ostrá hra má navíc úplný seznam svých souborů (SOUBORY, HUDBA, CIZI) – vyplňuje ho vydani.js ze skutečného obsahu, ručně se nepíše.
//   Podle něj se po první návštěvě stáhne do mezipaměti celá hra, takže pak jde hrát bez připojení včetně hudby.
//   Zkušební verze má seznam prázdný: chová se jako dřív (ukládá jen to, co si stránka sama vyžádala; hudbu ne).
const P = "rozvazka-ostra-", V = "594b0477a158", VH = "ae75624393b2";
const SOUBORY = ["hra.html","index.html","manifest.webmanifest","rozvazka.html","icon-180.png","icon-192.png","icon-512.png","icon-maskable.png","prihlaseni-bg.jpg","prihlaseni-santa.png","rok-0.jpg","rok-1.jpg","rok-2.jpg","rok-3.jpg","rok-4.jpg","rok-5.jpg","zvuky/amb-boure.mp3","zvuky/amb-mesto.mp3","zvuky/amb-mraky.mp3","zvuky/amb-pol.mp3","zvuky/bird-a.mp3","zvuky/bird-b.mp3","zvuky/crash-a.mp3","zvuky/crash-b.mp3","zvuky/far-a.mp3","zvuky/far-b.mp3","zvuky/hit-a.mp3","zvuky/hit-b.mp3","zvuky/kfly-a.mp3","zvuky/kfly-b.mp3","zvuky/klaugh-a.mp3","zvuky/klaugh-b.mp3","zvuky/sled-a.mp3","zvuky/sled-b.mp3","zvuky/thunder-a.mp3","zvuky/thunder-b.mp3","zvuky/whoosh-a.mp3","zvuky/whoosh-b.mp3","zvuky/zap-a.mp3","zvuky/zap-b.mp3","js/sb.js"],
  HUDBA = ["hudba/menu.mp3","hudba/les.mp3","hudba/mesto.mp3","hudba/mraky.mp3","hudba/pol.mp3"],
  CIZI = ["https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&display=swap","https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js"];
const C = P + "hra-" + V, // stránky, skripty, obrázky, zvuky, písmo a knihovna; nové vydání = nové jméno, staré se smaže
  CH = P + "hudba-" + VH, // skladby zvlášť: jméno se mění jen se skladbami, takže se po úpravě hry nestahují znovu
  KOREN = new URL("./", location.href).href,
  adr = (f) => new URL(f, KOREN).href,
  klic = (u) => u.split(/[?#]/)[0], // ?v=2, ?z=… a podobné značky jsou pořád tatáž stránka
  CEKEJ = 5000, // síť do 5 s neodpověděla (slabý signál): poslouží uložená kopie
  ODKLAD = 4000, // skladby se začnou stahovat až chvíli po načtení stránky, ať nezdrží první spuštění
  ZNOVU = 60000, // nepovedlo se (bez připojení): další pokus nejdřív za minutu
  PISMO = /^fonts\.(googleapis|gstatic)\.com$/;
const cekej = (ms) => new Promise((f) => setTimeout(f, ms));
const jeCizi = (u) => PISMO.test(u.hostname) || CIZI.includes(u.href);

// jeden soubor hry do mezipaměti; no-cache = zeptat se serveru, jestli se nezměnil (GitHub Pages jinak drží 10 minut starou verzi)
async function uloz(c, f) {
  const res = await fetch(adr(f), { cache: "no-cache" });
  if (res.status !== 200) throw new Error(f + ": " + res.status);
  if (f === "index.html") await c.put(KOREN, res.clone()); // adresa hry bez jména souboru je tatáž stránka
  await c.put(adr(f), res);
}
// knihovna a písmo z cizích adres: s CORS, aby šla odpověď uložit a přečíst; z popisu písma se rovnou stáhnou soubory s českými znaky
async function ulozCizi(c, u) {
  const res = await fetch(u, { mode: "cors", credentials: "omit" });
  if (!res.ok) throw new Error(u + ": " + res.status);
  const css = PISMO.test(new URL(u).hostname) ? await res.clone().text() : "";
  await c.put(u, res);
  if (!css) return;
  const vse = [...css.matchAll(/url\((https:\/\/[^)"']+)\)/g)].map((m) => m[1]),
    lat = [...css.matchAll(/\/\*\s*latin(-ext)?\s*\*\/[^}]*?url\((https:\/\/[^)"']+)\)/g)].map((m) => m[2]);
  for (const w of (lat.length ? lat : vse).slice(0, 8)) if (!(await c.match(w))) await ulozCizi(c, w).catch(() => {});
}
// všechno kromě hudby: co v mezipaměti chybí, to se stáhne (nejvýš 4 soubory naráz). Vrací počet souborů, které se nepovedly.
async function zaklad() {
  const c = await caches.open(C),
    mam = new Set((await c.keys()).map((q) => q.url)),
    L = SOUBORY.filter((f) => !mam.has(adr(f))).map((f) => () => uloz(c, f)).concat(CIZI.filter((u) => !mam.has(u)).map((u) => () => ulozCizi(c, u)));
  let zle = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (L.length) await L.shift()().catch(() => zle++);
  }));
  return zle;
}
// skladby: celé soubory (ne po částech), jedna po druhé, na pozadí. Co už uložené je, se znovu nestahuje.
async function hudbaStahni() {
  const c = await caches.open(CH),
    mam = new Set((await c.keys()).map((q) => q.url));
  let zle = 0;
  for (const f of HUDBA) {
    if (mam.has(adr(f))) continue;
    try {
      const res = await fetch(adr(f), { cache: "no-cache" });
      if (res.status !== 200) throw 0;
      await c.put(adr(f), res);
    } catch (e) {
      zle++;
    }
  }
  return zle;
}
let bezi = null,
  hotovo = !SOUBORY.length && !HUDBA.length && !CIZI.length,
  dalsi = 0;
// Doplnění mezipaměti na pozadí. Spouští ho kterýkoli požadavek stránky; běží nejvýš jednou naráz a po dokončení už nic nedělá.
function dopln(e) {
  if (hotovo || bezi || Date.now() < dalsi) return;
  bezi = (async () => {
    await cekej(ODKLAD);
    let zle = await zaklad();
    // úsporný režim dat v telefonu: hudbu předem nestahovat (hraje dál ze sítě)
    if (!(self.navigator.connection && self.navigator.connection.saveData)) zle += await hudbaStahni();
    if (zle) throw 0;
    hotovo = true;
  })()
    .catch(() => {
      dalsi = Date.now() + ZNOVU;
    })
    .then(() => {
      bezi = null;
    });
  e.waitUntil(bezi);
}

// Požadavek na část souboru (hlavička Range; <audio> na iPhonu jinak nehraje): odpověď 206 vyříznutá z uloženého celého souboru.
async function vyrez(r, res) {
  const rg = r.headers.get("range");
  if (!rg || res.status !== 200) return res;
  const b = await res.blob(),
    n = b.size,
    typ = res.headers.get("content-type") || "application/octet-stream",
    m = /^bytes=(\d*)-(\d*)$/.exec(rg.trim());
  let a = 0,
    z = n - 1;
  if (m && m[1]) {
    a = +m[1];
    if (m[2]) z = Math.min(+m[2], n - 1);
  } else if (m && m[2]) a = Math.max(0, n - +m[2]); // „posledních N bajtů“
  if (!m || (!m[1] && !m[2]) || a > z || a >= n) return new Response(null, { status: 416, statusText: "Range Not Satisfiable", headers: { "Content-Range": "bytes */" + n } });
  return new Response(b.slice(a, z + 1, typ), {
    status: 206,
    statusText: "Partial Content",
    headers: { "Content-Type": typ, "Content-Range": "bytes " + a + "-" + z + "/" + n, "Content-Length": String(z - a + 1), "Accept-Ranges": "bytes" },
  });
}
// hudba: uložená skladba jde z mezipaměti (i po částech), neuložená rovnou ze sítě jako dřív
async function hudba(r) {
  const res = await caches.match(klic(r.url), { cacheName: CH });
  return res ? vyrez(r, res) : fetch(r);
}
// knihovna a písmo: jednou stažené se berou z mezipaměti (adresa knihovny nese číslo verze, písmo se obnoví s vydáním hry)
async function cizi(r) {
  const ul = await caches.match(r.url, { cacheName: C });
  if (ul) return ul;
  let res;
  try {
    res = await fetch(r.url, { mode: "cors", credentials: "omit" });
  } catch (e) {
    return fetch(r);
  }
  if (res.ok) {
    const cp = res.clone();
    caches.open(C).then((c) => c.put(r.url, cp)).catch(() => {});
  }
  return res;
}
// všechno ostatní: nejdřív síť, mezipaměť jako záloha (bez připojení hned, při slabém signálu po CEKEJ)
function sit(r) {
  const k = klic(r.url),
    zal = () => caches.match(k).then((x) => (x ? vyrez(r, x) : null)).catch(() => null),
    net = fetch(r).then((res) => {
      if (res.status === 200) {
        const cp = res.clone();
        caches.open(C).then((c) => c.put(k, cp)).catch(() => {});
      }
      return res;
    });
  return new Promise((ok, chyba) => {
    let hot = false;
    const t = setTimeout(() => zal().then((x) => x && !hot && ((hot = true), ok(x))), CEKEJ);
    net.then(
      (res) => {
        clearTimeout(t);
        if (!hot) ok(res);
        hot = true;
      },
      (e) => {
        clearTimeout(t);
        if (!hot) zal().then((x) => (hot ? 0 : ((hot = true), x ? ok(x) : chyba(e))));
      },
    );
  });
}

// instalace: základ hry se uloží hned (stránku to nezdrží, ta se mezitím načítá ze sítě); chyba instalaci nezastaví, doplní se později
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(zaklad().catch(() => {}));
});
// mezipaměti minulých vydání téže verze hry se smažou (zkušební a ostrá verze si navzájem nic nemažou)
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((K) => Promise.all(K.filter((k) => k.startsWith(P) && k !== C && k !== CH).map((k) => caches.delete(k))))
      .catch(() => {})
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (r.method !== "GET") return;
  // zkušební verze a uložená stará hra leží pod stejnou adresou, ale do ostré hry nepatří
  if (/\/(test|stara)\//.test(u.pathname)) return;
  dopln(e);
  if (u.origin !== location.origin) {
    if (jeCizi(u)) e.respondWith(cizi(r));
    return;
  }
  if (/\/hudba\//.test(u.pathname)) return e.respondWith(hudba(r));
  e.respondWith(sit(r));
});
