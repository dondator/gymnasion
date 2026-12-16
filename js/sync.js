// Průběžné ukládání postupu Noční rozvážky na server (každých pár sekund, jen když se něco změnilo)
(function () {
  let u = null;
  try { u = JSON.parse(sessionStorage.getItem("gy-user")); } catch (e) {}
  if (!u || !u.sid || !u.web) return;
  const pre = "xm:" + u.sid + ":";
  let last = sessionStorage.getItem("gy-sync-last") || "", busy = false;
  function snap() {
    const o = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(pre)) o[k.slice(pre.length)] = localStorage.getItem(k);
    }
    return o;
  }
  async function push() {
    if (busy) return;
    const o = snap(), j = JSON.stringify(o);
    if (j === last || j === "{}") return;
    let best = 0;
    try { best = Math.max(0, Math.min(10000000, Math.floor(+JSON.parse(o.best || "0") || 0))); } catch (e) {}
    busy = true;
    try {
      const { error } = await sb.from("game_progress").upsert({ user_id: u.sid, game: GAME_ID, best_score: best, data: o });
      if (!error) { last = j; try { sessionStorage.setItem("gy-sync-last", j); } catch (e) {} }
    } catch (e) {}
    busy = false;
  }
  setInterval(push, 5000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) push(); });
  addEventListener("pagehide", push);
})();
