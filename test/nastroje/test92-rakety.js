// K92-rakety: barvy pohonů (pevné, kupují se zvlášť), Dračí křídla a Lodní dělo (vlastní pohyb, sety), oživené pohony,
// zpětná slučitelnost vzhledu (look), starý a nový server. node test92-rakety.js
const { open, FILE, klic } = require('./h.js');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const LS0 = { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 };
// podvržený server: kv = verze ceníku (stará = bez kv), refuse = odmítne nákup
function mock(o) {
  sessionStorage.setItem('gy-user-test', JSON.stringify({ sid: o.sid, name: 'Testík', cls: 'Web', teach: false, web: true, test: true, t: new Date().toISOString() }));
  const p = 'xm:' + o.sid + ':';
  if (!localStorage.getItem(p + 'tv')) for (const [k, v] of [['tv', '3'], ['fl', '40'], ['intro', '1'], ['tut', '3'], ['sec', '7'], ['pas', '2']]) localStorage.setItem(p + k, v);
  const S = (window.__S = { d: 60000, own: ['rocket:jet', 'char:rytir'], calls: [], refuse: false, C: null });
  const pen = () => Object.assign({ d: S.d, own: S.own.slice(), gad: [], up: {}, one: {}, col: 0, ms: 5 }, o.kv ? { kv: o.kv } : {});
  const F = {
    nr_info: () => ({ meritko: 'posun', kosm: {}, nej: {} }), nr_pen_stav: () => ({ ok: true, pen: pen() }),
    nr_pen_kup: (a) => {
      S.calls.push(a);
      if (S.refuse) return { ok: false, duvod: 'Na to nemáš dost dárků.', pen: pen() };
      if (a.p_druh === 'kos') { if (!S.C.kos[a.p_id]) return { ok: false, duvod: 'Tohle se neprodává.', pen: pen() }; S.d -= S.C.kos[a.p_id]; S.own.push(a.p_id); }
      else if (a.p_druh === 'barva') { if (!o.kv) return { ok: false, duvod: 'Neznámý nákup.', pen: pen() }; S.d -= S.C.barvy[a.p_id]; S.own.push('v:' + a.p_id); }
      return { ok: true, kolekce: 0, pen: pen() };
    },
    nr_zebricek: () => [], nr_profil_uloz: () => ({ ok: true }), nr_postup_nacti: () => null, nr_postup_uloz: () => ({ ok: true }), nr_odmeny: () => [],
  };
  const cl = { rpc: (fn, a) => { const f = F[fn]; return new Promise((r) => setTimeout(() => r({ data: f ? f(a || {}) : null, error: f ? null : { message: 'function ' + fn + ' does not exist' } }), 20)); },
    from: () => ({ select: () => cl, eq: () => cl, maybeSingle: () => Promise.resolve({ data: null }) }), auth: { getSession: () => Promise.resolve({ data: {} }) } };
  window.supabase = { createClient: () => cl };
}
(async () => {
  let bad = 0;
  const L = [], ok = (n, c, x) => { L.push((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
  const allErrs = [];
  // ---------- A) bez serveru: data, kresba, obchod, nákup, starší barvy, vzhled
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: LS0, wait: 600, q: '?obchod=stary' });
    allErrs.push(errs);
    const R = await page.evaluate(() => {
      const T = window.__t, D = T.k17do, out = [], ok = (n, c, x) => out.push([n, !!c, x]);
      T.k7day('2026-12-28'); T.set('nFl', 40); T.sec(7);
      const K = () => T.k17(), V = K().vars, PB = K().PB;
      // 1) data
      const buy = (id) => V[id].filter((v) => v.buy);
      ok('A1 každý pohon s barvami má výchozí barvu zdarma a 2 až 5 barev ke koupi za 1 000 až 2 500',
        ['rk', 'jet', 'prop', 'twin', 'wing', 'star', 'hul', 'draci', 'delo'].every((id) => V[id] && V[id][0].p === 0 && V[id][0].has && buy(id).length >= 2 && buy(id).length <= 5 && buy(id).every((v) => v.p >= 1000 && v.p <= 2500 && !v.has && PB[v.id])),
        Object.keys(V).map((id) => id + ':' + buy(id).length));
      ok('A2 výběr barev je u každého typu jiný, výchozí raketa se jmenuje Červená', new Set(Object.keys(V).map((id) => buy(id).map((v) => v.id).join())).size === Object.keys(V).length && V.rk[0].n === 'Červená' && V.rk[0].id === 'grey');
      ok('A3 Zlatá kometa (za výkon) a starší kusy barvy nemají', !V.comet && !V.sack && !V.ufo);
      // 2) kresba: barva pohonu nezávisí na postavě
      const img = (L, o, f) => { const c = document.createElement('canvas'); c.width = c.height = 240; const x = c.getContext('2d', { willReadFrequently: true }); x.translate(140, 120); x.scale(1.6, 1.6); if (f != null) window.__f92(f); D.fig(x, L, Object.assign({ sw: 2, pv: 1 }, o)); return x.getImageData(0, 0, 240, 240).data; };
      window.__f92 = (v) => T.flame92(v);
      const cnt = (d, col) => { const n = parseInt(col.slice(1), 16); let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 255 && d[i] === n >> 16 && d[i + 1] === ((n >> 8) & 255) && d[i + 2] === (n & 255)) k++; return k; };
      const diff = (a, b) => { let k = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) k++; return k; };
      const packOnly = (pk, pv, o, f) => { const c = document.createElement('canvas'); c.width = c.height = 240; const x = c.getContext('2d', { willReadFrequently: true }); x.translate(170, 120); x.scale(1.6, 1.6); if (f != null) T.flame92(f); T.pack92(x, { char: 'santa', cv: 'red', pack: pk, pv }, o || {}); return x.getImageData(0, 0, 240, 240).data; };
      const same = ['jet', 'prop', 'twin', 'wing', 'star', 'rk', 'draci', 'delo', 'hul'].filter((pk) => { const a = (ch) => { const c = document.createElement('canvas'); c.width = c.height = 240; const x = c.getContext('2d', { willReadFrequently: true }); x.translate(170, 120); x.scale(1.6, 1.6); T.flame92(0.3); T.pack92(x, { char: ch, cv: ch === 'santa' ? 'red' : '', pack: pk, pv: null }, { flame: true }); return x.getImageData(0, 0, 240, 240).data; }; return diff(a('santa'), a('rytir')) + diff(a('santa'), a('santaZ')) > 0; });
      ok('A4 pohon vypadá stejně na Santovi, Rytíři i zlatém Santovi (barva se neřídí postavou)', same.length === 0, same);
      const colOK = Object.keys(V).filter((id) => id !== 'rk').map((id) => buy(id).filter((v) => cnt(packOnly(id, v.id), PB[v.id].b) < 60 || diff(packOnly(id, v.id), packOnly(id, null)) < 200).map((v) => id + ':' + v.id)).flat();
      ok('A5 každá koupitelná barva pohon opravdu přebarví (hlavní barva je na kresbě)', colOK.length === 0, colOK);
      ok('A6 neznámá barva, barva jiného pohonu i neznámý pohon se nakreslí (výchozí), nic nespadne', diff(packOnly('jet', 'modra'), packOnly('jet', null)) === 0 && diff(packOnly('jet', 'nesmysl'), packOnly('jet', 'zakl')) === 0 && packOnly('neznamy', 'x').length > 0 && diff(packOnly('rk', 'zakl'), packOnly('rk', 'grey')) === 0);
      // 3) pohyb nových pohonů
      const up = [0.02, 0.12, 0.24, 0.35].map((f) => packOnly('draci', null, { flame: true, pu: 1 }, f)), dn = [0.05, 0.55].map((f) => packOnly('draci', null, { flame: false, pu: 0 }, f));
      const bb = (d) => { let y0 = 999, y1 = 0; for (let y = 0; y < 240; y++) for (let x = 0; x < 240; x++) if (d[(y * 240 + x) * 4 + 3] > 200) { if (y < y0) y0 = y; if (y > y1) y1 = y; } return [y0, y1]; };
      const tops = up.map((d) => bb(d)[0]);
      ok('A7 Dračí křídla při stoupání mávají (čtyři různé fáze, konec křídla se hýbe aspoň o 20 bodů) a nemají plamen', new Set(up.map((d) => bb(d).join())).size >= 3 && Math.max(...tops) - Math.min(...tops) > 20 && cnt(up[0], '#FF8A1F') === 0, tops);
      ok('A8 Dračí křídla při klesání plachtí: skoro se nehýbou a jsou jinak než při stoupání', diff(dn[0], dn[1]) < diff(up[0], up[2]) / 3 && diff(dn[0], up[2]) > 500, [diff(dn[0], dn[1]), diff(up[0], up[2])]);
      const c1 = packOnly('delo', null, { flame: true, pu: 1 }, 0.01), c2 = packOnly('delo', null, { flame: true, pu: 1 }, 0.11), c0 = packOnly('delo', null, { flame: false, pu: 0 }, 0.01);
      ok('A9 Lodní dělo při tahu střílí (záblesk a zpětný ráz se s časem mění), bez tahu záblesk nemá', cnt(c1, '#FF8A1F') > 80 && diff(c1, c2) > 400 && cnt(c0, '#FF8A1F') === 0, [cnt(c1, '#FF8A1F'), diff(c1, c2), cnt(c0, '#FF8A1F')]);
      ok('A10 oživené pohony: Křídla s tryskou a Vrtulový batoh vypadají při stoupání jinak než při klesání', diff(packOnly('wing', null, { flame: false, pu: 1 }, 0.3), packOnly('wing', null, { flame: false, pu: 0 }, 0.3)) > 400 && diff(packOnly('prop', null, { flame: false, pu: 1 }, 0.3), packOnly('prop', null, { flame: false, pu: 0 }, 0.3)) > 100);
      ok('A11 sety: Rytíř + Dračí křídla a Pirát + Lodní dělo, jiná kombinace set není', D.set92({ char: 'rytir', pack: 'draci' }) && D.set92({ char: 'pirat', pack: 'delo' }) && !D.set92({ char: 'santa', pack: 'draci' }) && !D.set92({ char: 'rytir', pack: 'delo' }) && !D.set92({ char: 'rytir', pack: 'rk' }));
      // 4) obchod: kolečka, náhled, nákup barvy
      T.bank(5000); D.own(['rocket:jet']); D.sel({ char: 'santa', rocket: 'rk', trail: 'fire' });
      T.k4do.shop('rocket');
      const q = (s) => document.querySelector(s), qa = (s) => [...document.querySelectorAll(s)];
      q('.sh-cd[data-i="rk"]').click();
      ok('A12 u Rakety je 6 koleček (Červená + 5 barev), nekoupené mají zámek, vybraná je Červená', qa('.sh-vb').length === 6 && qa('.sh-vb.lk').length === 5 && q('.sh-vb.on').dataset.v === 'grey' && q('.sh-vn').textContent === 'Červená', qa('.sh-vb').map((b) => b.className + b.dataset.v));
      q('.sh-vb[data-v="fialova"]').click();
      const b0 = K();
      ok('A13 klepnutí na nekoupenou barvu ji jen ukáže: nic se neodečte, na sobě zůstává Červená, tlačítko „Koupit barvu“ s cenou 1 500', b0.bank === 5000 && b0.L.pv === 'grey' && q('.sh-vb.on').dataset.v === 'fialova' && q('.sh-vn').textContent === 'Fialová' && /Koupit barvu/.test(q('#actB').textContent) && /1\s?500/.test(q('#actB').textContent), q('#actB') && q('#actB').textContent);
      const col0 = T.col92();
      q('#actB').click();
      const b1 = K();
      ok('A14 koupě barvy: 5 000 − 1 500, barva je ve sbírce jako v:rocket:rk:fialova, hned nasazená, do kolekce se nepočítá', b1.bank === 3500 && b1.own.includes('v:rocket:rk:fialova') && b1.L.pv === 'fialova' && b1.L.pack === 'rk' && T.col92().join() === col0.join() && /Vybráno/.test(q('.sh-act').textContent), { bank: b1.bank, L: b1.L, col: T.col92() });
      q('.sh-vb[data-v="grey"]').click();
      ok('A15 zpět na Červenou jedním klepnutím (koupená barva zůstává)', K().L.pv === 'grey' && K().own.includes('v:rocket:rk:fialova') && qa('.sh-vb.lk').length === 4);
      q('.sh-vb[data-v="cerna"]').click();
      T.bank(2000); T.k4do.shop('rocket'); q('.sh-cd[data-i="rk"]').click(); q('.sh-vb[data-v="cerna"]').click();
      ok('A16 barva dražší než konto: tlačítko zamčené s „Chybí 500“, nic se nekoupí', !q('#actB') && /chybí\s500/i.test(q('.sh-act').textContent) && K().bank === 2000, q('.sh-act').textContent);
      // pohon, který hráč nemá: barvy jdou prohlížet, tlačítko kupuje pohon
      T.bank(51000); T.k4do.shop('rocket'); q('.sh-cd[data-i="draci"]').click(); q('.sh-vb[data-v="zelena"]').click();
      ok('A17 Dračí křídla (nekoupená): 5 koleček, štítek „Set: Rytíř“, tlačítko ukazuje cenu pohonu 45 000', qa('.sh-vb').length === 5 && /Set: Rytíř/.test(q('.k17tg').textContent) && /45\s?000/.test(q('#actB').textContent) && !/barvu/.test(q('#actB').textContent), q('#actB').textContent);
      q('#actB').click();
      const b2 = K();
      ok('A18 koupě pohonu při prohlížení barvy: koupí se jen pohon (51 000 − 45 000), nasadí se ve výchozí barvě, barvu nabídne tlačítko', b2.bank === 6000 && b2.own.includes('rocket:draci') && !b2.own.some((e) => /^v:rocket:draci/.test(e)) && b2.sel.rocket === 'draci' && b2.L.pv === 'zakl' && /Koupit barvu/.test(q('#actB').textContent), { bank: b2.bank, L: b2.L });
      q('#actB').click();
      ok('A19 pak barva Zelená za 1 000', K().bank === 5000 && K().L.pv === 'zelena' && K().own.includes('v:rocket:draci:zelena'));
      T.k4do.shop('char'); q('.sh-cd[data-i="rytir"]').click();
      ok('A20 u Rytíře štítek „Set: Dračí křídla“, u Santy žádný', /Set: Dračí křídla/.test(q('.k17tg').textContent) && (q('.sh-cd[data-i="santa"]').click(), !/Set:/.test(document.querySelector('.k17tg').textContent)));
      // 5) starší koupené barvy a uložený výběr
      D.own(['v:rocket:rk:red', 'v:rocket:rk:rainbow', 'rocket:jet']); D.sel({ char: 'santa', rocket: 'rk', v: { 'rocket:rk': 'red' } });
      T.k4do.shop('rocket'); q('.sh-cd[data-i="rk"]').click();
      ok('A21 hráč se starší celobarevnou raketou: zůstává nasazená, v kolečkách je navíc (6 + 2), nic se neztratilo', K().L.pv === 'red' && qa('.sh-vb').length === 8 && q('.sh-vb.on').dataset.v === 'red' && !q('.sh-vb[data-v="red"]').classList.contains('lk') && !q('.sh-vb[data-v="gold"]'), qa('.sh-vb').map((b) => b.dataset.v));
      D.sel({ rocket: 'jet', v: { 'rocket:jet': 'ledova' } });
      ok('A22 uložená barva, kterou hráč nemá (jiné zařízení, starý zápis), se nenasadí: výchozí', K().L.pv === 'zakl' && K().L.pack === 'jet');
      // 6) vzhled pro server
      D.own(['rocket:jet', 'v:rocket:jet:cerna']); D.sel({ char: 'rytir', rocket: 'jet', v: { 'rocket:jet': 'cerna' } }); D.own(['rocket:jet', 'v:rocket:jet:cerna', 'char:rytir']); D.sel({ char: 'rytir' });
      const lk = JSON.parse(T.look92());
      ok('A23 vzhled pro server má dál tvar {c, cv, p, pv} a je krátký', JSON.stringify(Object.keys(lk)) === '["c","cv","p","pv"]' && lk.c === 'rytir' && lk.p === 'jet' && lk.pv === 'cerna' && T.look92().length < 120, lk);
      const k85 = ['{"c":"rytir","cv":"","p":"delo","pv":"zlata"}', '{"c":"pirat","p":"draci","pv":"x"}', '{"c":"santa","cv":"red","p":"rk","pv":"grey"}', '{"c":"santa","cv":"blue","p":"novy2027","pv":"cokoli"}', '', null, '{"c":"neznama"}'].map((s) => { try { return T.k85look92(s).char; } catch (e) { return 'CHYBA ' + e; } });
      ok('A24 vzhled soupeře s novým, starým i neznámým pohonem a barvou: zapíchnutý soupeř se určí bez chyby', k85.every((c) => typeof c === 'string' && !/CHYBA/.test(c)), k85);
      // 7) let s novými pohony: náhoda hry stejná, bez chyb (i méně efektů)
      const fly = (sel, low) => {
        D.own(['rocket:draci', 'rocket:delo', 'char:rytir', 'char:pirat', 'v:rocket:draci:cerna']); D.sel(sel); T.low92(!!low); window.__god = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); T.sec(1); T.pause(false);
        let s = 5; Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
        const dn = Date.now; Date.now = () => 1700000012345;
        T.start(); Date.now = dn; for (let i = 0; i < 360; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 300); T.step(1 / 60); if (i % 6 === 0) T.draw(); }
        const G = T.g(); return JSON.stringify(G.obs.map((o) => [Math.round(o.x), Math.round(o.y), o.k])) + '|' + G.prs.length;
      };
      const f0 = fly({ char: 'santa', rocket: 'rk', trail: 'fire' }), f1 = fly({ char: 'rytir', rocket: 'draci', trail: 'fire', v: { 'rocket:draci': 'cerna' } }), f2 = fly({ char: 'pirat', rocket: 'delo', trail: 'stars' }), f3 = fly({ char: 'rytir', rocket: 'draci', trail: 'snow' }, 1), f4 = fly({ char: 'pirat', rocket: 'delo', trail: 'fire' }, 1);
      ok('A25 let s Dračími křídly a Lodním dělem má stejné překážky jako se základní raketou; s méně efekty (jiskry berou méně náhodných čísel) jsou stejné mezi sebou', f0 === f1 && f0 === f2 && f3 === f4, [f0, f1, f2, f3, f4].map((x) => x.slice(0, 50)));
      T.low92(false);
      D.sel({ char: 'rytir', rocket: 'draci', trail: 'fire' }); T.csForce(1); T.scene('e', 0);
      for (let i = 0; i < 400; i++) { T.step(1 / 60); if (i % 20 === 0) T.draw(); }
      ok('A26 scéna konce kapitoly s Rytířem a Dračími křídly proběhne', true);
      return out;
    });
    for (const [n, c, x] of R) ok(n, c, x);
    await browser.close();
  }
  // ---------- B) rozložení: kolečka barev se vejdou (starý obchod i Šatna)
  for (const [w, h, novy] of [[1280, 720, 0], [844, 390, 0], [667, 375, 0], [390, 844, 0], [1280, 720, 1], [844, 390, 1]]) {
    const { browser, page, errs } = await open({ width: w, height: h }, { ls: LS0, wait: 600, touch: w < 1000, q: novy ? '?obchod=novy' : '?obchod=stary' });
    allErrs.push(errs);
    const r = await page.evaluate(() => {
      const T = window.__t, bad = [];
      T.k7day('2026-12-28'); T.set('nFl', 40); T.sec(7); T.bank(500);
      T.k17do.own(['rocket:draci', 'rocket:hul', 'v:rocket:rk:red', 'v:rocket:rk:cyan']); T.k4do.shop('rocket');
      for (const id of ['rk', 'jet', 'twin', 'draci', 'delo', 'hul', 'comet']) {
        document.querySelector('.sh-cd[data-i="' + id + '"]').click();
        const P = document.querySelector('.sh-pv, .stP').getBoundingClientRect(), vb = [...document.querySelectorAll('.sh-vb')].map((e) => e.getBoundingClientRect());
        for (const e of document.querySelectorAll('.sh-vb, .sh-vs, .sh-vn, .stO, .k17tg > *, .stG > *, .sh-act, .stA')) { const b = e.getBoundingClientRect(); if (b.width && e.closest('.sh-pv, .stP') && (b.left < P.left - 1 || b.right > P.right + 1 || b.top < P.top - 1 || b.bottom > P.bottom + 1)) bad.push([id, e.className, 'mimo']); }
        for (let i = 0; i < vb.length; i++) for (let j = i + 1; j < vb.length; j++) if (vb[i].left < vb[j].right - 1 && vb[j].left < vb[i].right - 1 && vb[i].top < vb[j].bottom - 1 && vb[j].top < vb[i].bottom - 1) bad.push([id, 'kolečka se překrývají']);
        const act = document.querySelector('.sh-act, .stA'), a = act && act.getBoundingClientRect();
        if (a) for (const b of vb) if (b.left < a.right - 1 && a.left < b.right - 1 && b.top < a.bottom - 1 && a.top < b.bottom - 1) bad.push([id, 'kolečko přes tlačítko']);
        const nm = document.querySelector('.sh-vn, .stO'), nb = nm && nm.getBoundingClientRect();
        if (a && nb && nb.width && nb.left < a.right - 1 && a.left < nb.right - 1 && nb.top < a.bottom - 1 && a.top < nb.bottom - 1) bad.push([id, 'název barvy přes tlačítko']);
        if (vb.length && Math.min(...vb.map((b) => Math.min(b.width, b.height))) < 20) bad.push([id, 'kolečko menší než 20 bodů', Math.min(...vb.map((b) => b.width))]);
      }
      return bad;
    });
    ok(`B ${w}×${h}${novy ? ' Šatna' : ''}: kolečka barev, název barvy, štítek setu a tlačítko se vejdou a nepřekrývají`, r.length === 0, r.slice(0, 6));
    await browser.close();
  }
  // ---------- C) přihlášený hráč: starý server (bez kv) = „Brzy“, nový server = nákup druhem barva, odmítnutí vrátí dárky
  for (const kv of [0, 2]) {
    const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route(/^https?:/, (r) => r.abort());
    await klic(ctx);
    await ctx.addInitScript(mock, { sid: 'T-k92-' + kv, kv });
    const page = await ctx.newPage();
    const errs = []; allErrs.push(errs);
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    await page.goto(FILE + '?obchod=stary');
    const ev = (f, a) => page.evaluate(f, a);
    await ev((c) => (window.__S.C = c), await ev(() => __t.pendo.cenik()));
    await page.waitForTimeout(900);
    const p0 = await ev(() => ({ p: __t.pen(), s: __t.k17().srv92 }));
    if (!kv) {
      ok('C1 starý server (ceník bez barev): obchod otevřený, nové věci se neprodávají', p0.p.srv && p0.p.open && p0.s === false, p0.s);
      const r = await ev(() => { const T = __t; T.k4do.shop('rocket'); const q = (s) => document.querySelector(s); const card = q('.sh-cd[data-i="draci"] small').textContent; q('.sh-cd[data-i="draci"]').click(); const a1 = q('.sh-act').textContent + '|' + !!q('#actB'); q('.sh-cd[data-i="jet"]').click(); q('.sh-vb[data-v="cerna"]').click(); const a2 = q('.sh-act').textContent + '|' + !!q('#actB'); const st = T.k17().list.rocket.filter((x) => x.st === 'soon').map((x) => x.id); return { card, a1, a2, st, buy: T.k17do.buyV('jet', 'cerna'), bank: T.k17().bank, calls: window.__S.calls.length }; });
      ok('C2 starý server: Dračí křídla a Lodní dělo mají „Brzy“ (karta i tlačítko), jiné pohony se prodávají dál', r.card === 'Brzy' && r.a1 === 'Brzy|false' && r.st.join() === 'draci,delo,boure,ohnkr,mlhov', r);
      ok('C3 starý server: barva koupeného pohonu jde prohlédnout, tlačítko „Brzy“, koupit nejde, dárky zůstávají, server se nevolá', r.a2 === 'Brzy|false' && r.buy === false && r.bank === 60000 && r.calls === 0, r);
    } else {
      ok('C4 nový server (kv 2): nové věci se prodávají', p0.p.srv && p0.p.open && p0.s === true, p0.s);
      await ev(() => { const q = (s) => document.querySelector(s); __t.k4do.shop('rocket'); q('.sh-cd[data-i="jet"]').click(); q('.sh-vb[data-v="cerna"]').click(); q('#actB').click(); });
      await page.waitForTimeout(400);
      const r = await ev(() => ({ k: __t.k17(), calls: window.__S.calls, sd: window.__S.d }));
      ok('C5 koupě barvy přihlášeného hráče: server dostane druh „barva“ a id rocket:jet:cerna, konto hry = konto serveru (60 000 − 2 500), barva nasazená', r.calls.length === 1 && r.calls[0].p_druh === 'barva' && r.calls[0].p_id === 'rocket:jet:cerna' && r.sd === 57500 && r.k.bank === 57500 && r.k.own.includes('v:rocket:jet:cerna') && r.k.L.pv === 'cerna', { calls: r.calls, bank: r.k.bank });
      await ev(() => { const q = (s) => document.querySelector(s); window.__S.refuse = true; __t.k4do.shop('rocket'); q('.sh-cd[data-i="jet"]').click(); q('.sh-vb[data-v="ledova"]').click(); q('#actB').click(); });
      await page.waitForTimeout(400);
      const r2 = await ev(() => ({ k: __t.k17(), n: window.__S.calls.length }));
      ok('C6 server barvu odmítne: dárky se vrátí, barva ve sbírce není, na sobě zůstává poslední koupená', r2.n === 2 && r2.k.bank === 57500 && !r2.k.own.includes('v:rocket:jet:ledova') && r2.k.L.pv === 'cerna', { bank: r2.k.bank, L: r2.k.L });
      await ev(() => { const q = (s) => document.querySelector(s); window.__S.refuse = false; __t.k4do.shop('rocket'); q('.sh-cd[data-i="delo"]').click(); q('#actB').click(); });
      await page.waitForTimeout(400);
      const r3 = await ev(() => ({ k: __t.k17(), c: window.__S.calls[2] }));
      ok('C7 Lodní dělo: běžný nákup kosmetiky (druh kos, rocket:delo) za 45 000', r3.c && r3.c.p_druh === 'kos' && r3.c.p_id === 'rocket:delo' && r3.k.bank === 12500 && r3.k.sel.rocket === 'delo', { c: r3.c, bank: r3.k.bank });
    }
    await browser.close();
  }
  ok('bez chyb na stránce', allErrs.flat().length === 0, allErrs.flat().slice(0, 4));
  console.log(L.join('\n'));
  console.log(bad ? `\n${bad} CHYB` : `\nvše OK (${L.length})`);
  process.exit(bad ? 1 : 0);
})();
