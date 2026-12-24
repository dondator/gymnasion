// Gymnasion – sdílený vzhled odznaků (ikony a barvy kapitol převzaté ze hry)
const PST = [
    // [obloha nahoře, obloha dole, akcent]
    ["#0b1f45", "#2b5c8a", "#9bd3ff"],
    ["#160f3a", "#55308a", "#f5a3ff"],
    ["#10215a", "#5571c4", "#dbe4ff"],
    ["#04262b", "#0f7a6e", "#8ff5d9"],
  ];
const PIC = [
    '<path d="M32 6l13 18h-7l10 14H36v8h-8v-8H16l10-14h-7z" fill="#eaf6ff"/><path d="M14 30l7 10h-4l6 8h-6v4h-6v-4H5l6-8H7z" fill="#cfe3f5"/><path d="M50 28l6 9h-3l5 8h-5v4h-6v-4h-5l5-8h-3z" fill="#cfe3f5"/>',
    '<path d="M8 56V30h12v26zM22 56V14h16v42zM40 56V24h14v32z" fill="#e9dcff"/><path d="M26 20h3v4h-3zM32 20h3v4h-3zM26 28h3v4h-3zM32 34h3v4h-3zM12 36h3v3h-3zM44 30h3v4h-3zM48 40h3v4h-3z" fill="#fbbf24"/>',
    '<path d="M16 44a9 9 0 0 1 2-18 13 13 0 0 1 25-3 10 10 0 0 1 6 21z" fill="#eef2ff"/><path d="M40 14l3-8 3 8 8 3-8 3-3 8-3-8-8-3z" fill="#fde68a"/>',
    '<path d="M10 34L32 16l22 18v22H10z" fill="#e6fffa"/><path d="M6 36L32 13l26 23" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="27" y="40" width="10" height="16" fill="#0f766e"/><rect x="15" y="38" width="8" height="8" fill="#fbbf24"/><rect x="41" y="38" width="8" height="8" fill="#fbbf24"/><rect x="42" y="18" width="6" height="10" fill="#e6fffa"/>',
  ];
const YSTAR =
    '<svg viewBox="0 0 24 24" style="width:1em;height:1em;vertical-align:-2px"><path d="M12 2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17l-6 3.4 1.3-6.7-5-4.7 6.8-.8z" fill="currentColor"/></svg>';
const PAS = [
    { n: "Zasněžený les", c: ["Les", "Vesnice", "Vánice"], look: [0, 1, 2] },
    { n: "Velkoměsto", c: ["Předměstí", "Centrum", "Mrakodrapy"], look: [4, 4, 4] },
    { n: "Nad mraky", c: ["Oblaka", "Bouře", "Hvězdná noc"], look: [5, 5, 5] },
    { n: "Severní pól", c: ["Ledové kry", "Polární záře", "Santova dílna"], look: [3, 3, 6] },
  ];
function gyBadge(p, y, sz) {
  p = Math.max(0, Math.min(4, +p || 0));
  if (p >= 4) { const n = Math.max(2, +y || 2); return '<span class="gyb gyy" style="width:' + sz + 'px;height:' + sz + 'px" title="Rok ' + n + '">' + YSTAR + "<i>" + n + "</i></span>"; }
  return '<span class="gyb" style="width:' + sz + "px;height:" + sz + "px;--a:" + PST[p][0] + ";--b:" + PST[p][1] + '" title="' + PAS[p].n + '"><svg viewBox="0 0 64 60">' + PIC[p] + "</svg></span>";
}
const gyStage = (p, y) => (+p >= 4 ? "Rok " + Math.max(2, +y || 2) : PAS[Math.max(0, Math.min(3, +p || 0))].n);
// jemné podbarvení řádku podle biomu; dokončená hra (roky) zlatofialová
const gyTint = (p) => (+p >= 4 ? "rgba(217,119,6,.30)" : PST[Math.max(0, Math.min(3, +p || 0))][1] + "66");
const gyYr = (p, y) => (+p >= 4 ? '<span class="gyyr">' + YSTAR + Math.max(2, +y || 2) + "</span>" : "");
