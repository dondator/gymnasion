module.exports = { nazev: 'Nové blesky na vyzkoušení', popis: 'Dole přepínáš druhy blesků, světla, tmu a mlhu. Let nikdy nekončí, jen se počítají zásahy.',
  start: (T) => {
    const J = [['komin1', 'Komín 1'], ['komin2', 'Komín 2'], ['komin3', 'Komín 3'], ['rytmus', 'Rytmus'], ['lovec', 'Lovec'], ['tunelb', 'Tunel'], ['vice', 'Víc čar'], ['odraz', 'Odraz'], ['vse', 'Vše'], ['svetla', 'Světla'], ['tma', 'Tma'], ['mlha', 'Mlha']];
    let m = 'komin1', lv = 0;
    const go = () => { T.menu(); T.set('nFl', 60); T.sec(12); T.set('tut', 3); T.set('leh', 0); T.set('yr', 4); T.set('yOld', 0); T.set('ycU', 7); T.set('yPick', true); T.y16do.yStartSet(2); T.start(); T.xbSet(m, lv); };
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:0;right:0;bottom:max(4px,env(safe-area-inset-bottom));z-index:9999;display:flex;flex-wrap:wrap;gap:5px;justify-content:center;pointer-events:none;font:700 11.5px system-ui,sans-serif';
    const mk = (tx, f) => { const b = document.createElement('button'); b.textContent = tx; b.style.cssText = 'pointer-events:auto;border:0;border-radius:10px;padding:9px 7px;font:inherit;touch-action:manipulation;-webkit-user-select:none;user-select:none';
      for (const e of ['pointerdown', 'mousedown', 'touchstart']) b.addEventListener(e, (q) => q.stopPropagation()); b.addEventListener('click', (q) => { q.stopPropagation(); f(); b.blur(); on(); }); d.appendChild(b); return b; };
    const B = J.map(([k, n]) => [k, mk(n, () => { m = k; if (T.g().st !== 'play') go(); T.xbSet(m, lv); })]);
    const L = mk('', () => { lv = lv ? 0 : 1; T.xbSet(m, lv); }), Z = document.createElement('span');
    Z.style.cssText = 'background:#050B2C;color:#fff;border-radius:10px;padding:8px 8px'; d.appendChild(Z);
    const on = () => { for (const [k, b] of B) { b.style.background = k === m ? '#FFD21F' : '#fff'; b.style.color = '#0C1B4D'; } L.textContent = lv ? 'Těžší' : 'Lehčí'; L.style.background = lv ? '#F0303A' : '#1FBF74'; L.style.color = '#fff'; };
    document.body.appendChild(d); go(); on();
    setInterval(() => { Z.textContent = '✕ ' + T.xb().hits; }, 150);
  } };
