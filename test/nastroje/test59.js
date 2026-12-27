// K59: nové postavy, pohon a stopy + zásoba. node test59.js
// Každý vydaný kus: vlastní kresba (postava v obou pózách, hlava), kryje kruh zásahu, výška přiměřená, trať na něm nezávisí,
// je v ceníku; zásobní kusy hra nezná, ale jejich kresba nespadne a nic z nich není v ceníku ani v obchodě.
const { open } = require('./h.js');
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { q: '?art=1', ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  const R = await page.evaluate(() => {
    const G = __gyArt, N = G.K59, T = __t, out = [], ok = (n, c, x) => out.push([n, !!c, x]), cen = T.pendo.cenik().kos;
    const vyd = {}, zas = {};
    for (const k in N.IT) { vyd[k] = N.IT[k].map((q) => q[0]).filter((id) => N.on(k, id)); zas[k] = N.IT[k].map((q) => q[0]).filter((id) => !N.on(k, id)); }
    ok('1 vydáno 10 postav a 7 pohonů (K96: mytické a Krampus), 2 stopy', vyd.char.join() === 'medved,sob2,cert,pernik2,rytir,pirat,kramp,ledkral,fenix,hvezd' && vyd.rocket.join() === 'hul,draci,delo,metla,boure,ohnkr,mlhov' && vyd.trail.join() === 'cukr,silv', vyd);
    ok('2 vydané kusy jsou v obchodě i v ceníku', Object.keys(vyd).every((k) => vyd[k].every((id) => (['kramp', 'metla'].includes(id) ? !(k + ':' + id in cen) : cen[k + ':' + id] > 0) && G.SHOP[k][1].some((q) => q[0] === id))));
    ok('3 zásoba není v obchodě ani v ceníku', Object.keys(zas).every((k) => zas[k].every((id) => !(k + ':' + id in cen) && !G.SHOP[k][1].some((q) => q[0] === id))), zas);
    // měření obrysu a krytí kruhu zásahu r = 15 (stejný pro všechny postavy, kresba ho nemění)
    const mer = (id, pu) => { const S = 4, W = 480, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d', { willReadFrequently: true }); G.flame(0.3); G.K17.meas = true; x.translate(W / 2, W / 2); x.scale(S, S); G.figure(x, Object.assign({ pack: 'rk', pv: 'grey' }, G.fig(id)), { sw: 2, flame: pu > 0.5, pv: 1, pu, noRocket: true }); G.K17.meas = false;
      const d = x.getImageData(0, 0, W, W).data; let y0 = W, y1 = 0, i = 0, n = 0; for (let p = 0; p < W * W; p++) { const X = p % W, Y = (p / W) | 0, a = d[p * 4 + 3] > 40; if (a) { y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } if ((X - W / 2) ** 2 + (Y - W / 2) ** 2 < (15 * S) ** 2) { n++; if (a) i++; } } return { h: Math.round((y1 - y0) / S), cov: Math.round((100 * i) / n), u: c.toDataURL() }; };
    const M = vyd.char.map((id) => [id, mer(id, 1), mer(id, 0)]);
    ok('4 kresba kryje kruh zásahu aspoň z 95 % v obou pózách, výška 66–82 (mytické a Krampus do 92)', M.every((m) => m.slice(1).every((q) => q.cov >= 95 && q.h >= 66 && q.h <= (['kramp', 'ledkral', 'fenix', 'hvezd'].includes(m[0]) ? 92 : 82))), M.map((m) => [m[0], m[1].h, m[1].cov, m[2].h, m[2].cov]));
    ok('5 dvě různé pózy', M.every((m) => m[1].u !== m[2].u));
    const ref = G.ava('santa', 'red', 64, { d: 1 }).toDataURL(), av = vyd.char.map((id) => G.ava(id, null, 64, { d: 1 }).toDataURL());
    ok('6 vlastní hlava zepředu a barva dlaždice', vyd.char.every((id) => N.hd[id] && N.ab[id]) && new Set(av.concat(ref)).size === av.length + 1);
    // let: stejná trať a výsledek se základním Santou i s novými kusy
    window.__god = true;
    const let1 = (c, r, t) => { let s = 5; const m0 = Math.random, dn = Date.now; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); Date.now = () => 1.8e12; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.pause(false); T.sec(1); T.k17do.sel({ char: c, rocket: r, trail: t }); T.start(); Date.now = dn; for (let i = 0; i < 420; i++) { const q = T.g(); T.hold(q.y + q.vy * 0.13 > 270); T.step(1 / 60); if (i % 30 === 0) T.draw(); } Math.random = m0; const q = T.g(); return JSON.stringify(q.obs.map((o) => [o.k, Math.round(o.x), Math.round(o.y || 0)])) + Math.round(q.y); };
    const z = let1('santa', 'rk', 'fire');
    const L7 = [['santa', 'rk', 'fire'], ['pirat', 'hul', 'silv'], ['sob2', 'rk', 'cukr'], ['rytir', 'hul', 'cukr']].map((q) => let1(...q));
    ok('7 trať a pohyb s novými kusy = se Santou', z.length > 10 && L7.every((q) => q === z), [z].concat(L7).map((q) => q.slice(-60)));
    T.k17do.sel({ char: 'santa', rocket: 'rk', trail: 'fire' });
    let bad = [];
    const x = document.createElement('canvas').getContext('2d');
    for (const id of zas.rocket) try { N.pk[id](x, G.TONE.warm, true); } catch (e) { bad.push(id + e); }
    ok('8 zásoba: každý kus má kresbu', zas.char.every((id) => N.ch[id]) && zas.trail.every((id) => N.tr[id]) && !bad.length, bad);
    // K92: šest starších kusů má novou kresbu (stejná pravidla obrysu jako K59), vlastní hlavu a dál se neprodává
    const st = ['skel', 'alien', 'pern', 'deer', 'shiba', 'capy'], M9 = st.map((id) => [id, mer(id, 1), mer(id, 0)]);
    ok('10 K92 starší kusy: nová kresba kryje kruh zásahu z 97 %, výška 69–79, dvě pózy', st.every((id) => N.ch[id]) && M9.every((m) => m[1].u !== m[2].u && m.slice(1).every((q) => q.cov >= 97 && q.h >= 69 && q.h <= 79)), M9.map((m) => [m[0], m[1].h, m[1].cov, m[2].h, m[2].cov]));
    const av9 = st.map((id) => G.ava(id, null, 64, { d: 1 }).toDataURL());
    ok('11 K92 starší kusy: vlastní hlava zepředu, každá jiná, jiná než nový Sob a Perníček', st.every((id) => N.hd[id]) && new Set(av9.concat(av, [ref])).size === av9.length + av.length + 1);
    ok('12 K92 starší kusy: id, ceny a „starší kus“ beze změny', JSON.stringify(st.map((id) => { const q = G.SHOP.char[1].find((x) => x[0] === id); return [q[3], q[5].old]; })) === '[[4500,1],[5250,1],[1200,1],[2400,1],[2700,1],[6000,1]]' && st.every((id) => !(('char:' + id) in cen) || cen['char:' + id] > 0));
    return out;
  });
  let bad = 0;
  R.push(['13 bez chyb na stránce', !errs.length, errs.slice(0, 3)]);
  for (const [n, c, x] of R) { if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); }
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + R.length + ' kontrol');
  await browser.close(); process.exit(bad ? 1 : 0);
})();
