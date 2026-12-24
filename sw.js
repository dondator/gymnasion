// VYROBENO skriptem test/nastroje/vydani.js. Vždy nejdřív síť (aby se úpravy projevily hned), mezipaměť jen jako záloha bez připojení.
const C = "rozvazka-ostra-v1";
self.addEventListener("install", (e) => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const r = e.request;
  // zkušební verze a uložená stará hra leží pod stejnou adresou, ale do ostré hry nepatří
  if (/\/(test|stara)\//.test(new URL(r.url).pathname)) return;
  // hudba jde rovnou ze sítě (prohlížeč ji čte po částech, ty se do mezipaměti uložit nedají)
  if (/\/hudba\//.test(r.url)) return;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok) {
          const cp = res.clone();
          caches.open(C).then((c) => c.put(r, cp));
        }
        return res;
      })
      .catch(() => caches.match(r, { ignoreSearch: true })),
  );
});
