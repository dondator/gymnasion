// K35: režim měření, zkouška zvuků. node test35.js   (OUT=složka → snímky)
const { open } = require('./h.js');
const M35 = require('./mer35.js');
const OUT = process.env.OUT;
let nOk = 0, nBad = 0;
const ok = (t, c, x) => { if (c) nOk++; else nBad++; console.log((c ? 'OK ' : 'FAIL ') + t + (c || x === undefined ? '' : ' ' + JSON.stringify(x).slice(0, 700))); };
const SID = 'T-mer1', K = (k) => 'xm:' + SID + ':' + k, MK = 'nr-mer:' + SID;
// bohatý stav hráče: rok 3, body, dárky, mise, medaile, statistiky, fronta peněženky, gadget, vylepšení, náskok a štít
const ST = { [K('intro')]: 1, [K('tut')]: 3, [K('fl')]: 57, [K('best')]: 480000, [K('ybest')]: 700000, [K('yr')]: 3, [K('y16')]: 1, [K('y27')]: 1, [K('yck')]: [3, 2], [K('sec')]: 12, [K('pas')]: 4,
  [K('bank')]: 4321, [K('up')]: { mag: 2, gval: 1 }, [K('upv')]: 4, [K('gad')]: ['star'], [K('gsel')]: ['star'], [K('one')]: { head: 1, sh: 2 }, [K('hh')]: [302, 5],
  [K('penq')]: [{ cid: 'abc-1', t: 'let', e: 120, ear: { g: 120 } }], [K('pen')]: { d: 4201, own: [], gad: ['star'], up: { mag: 2, gval: 1 }, one: { head: 1, sh: 2 }, col: 0 }, 'nr-kcap': 1, 'gy-st:x': { VNR: { b: 5 } } };
const snap = (page) => page.evaluate((mk) => { const L = window.localStorage, o = {}; for (let i = 0; i < L.length; i++) { const k = L.key(i); if (k !== mk) o[k] = L.getItem(k); } return JSON.stringify(Object.entries(o).sort()); }, MK);
const base = { sid: SID, ls: ST, once: 1, rpc: 1, wait: 700 };
// let v měření: počká (krokuje) do konce; god = nezranitelný
const fly = (page, i, sh, god, max) => page.evaluate(([i, sh, god, max]) => {
  const T = window.__t, c = (s) => document.querySelector(s).click();
  if (!document.querySelector('[data-m]')) T.menu();
  c(sh ? '#merS' : '#merH'); c(`[data-m="${i}"]`);
  const G = T.g(), k = T.k4(), y = T.y16(), a = { st: G.st, yr: y.yP, pas: G.pas, t: G.t, B: y.B, v: T.mer().v, dn: T.mer().dn, sh: G.shield, boost: k.boostTo, rev: k.K4S.norev, hhOn: T.mer().hhOn, gad: k.gadSel.slice(), upl: k.upl };
  window.__god = !!god;
  // K61: ve vlně blesků čas kapitoly stojí, proto se počítají jen kroky, kdy běžel (fz = kroky, kdy stál)
  let n = 0, fz = 0; for (let i = 0, t; i < max * 60 && T.g().st === 'play'; i++) { t = T.g().t; T.step(1 / 60); T.g().t === t ? fz++ : n++; }
  for (let j = 0; j < 60 * 3 && T.mer().screen !== 'merEnd'; j++) T.step(1 / 60);
  window.__god = false;
  return Object.assign(a, { scr: T.mer().screen, last: T.mer().last, tx: document.getElementById('ov').textContent, sim: n / 60, fz: fz / 60 });
}, [i, sh, god, max]);
(async () => {
  // ---------- 1) stav hráče bajt po bajtu, nic na server
  {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, base);
    ok('běžná hra: měření vypnuté', !(await page.evaluate(() => __t.mer().on)));
    ok('běžná hra na server volá (počítadlo funguje)', (await page.evaluate(() => __rpc.length)) > 0, await page.evaluate(() => __rpc));
    // otevřít Nastavení → tlačítko → režim měření
    await page.evaluate(() => { window.__frz = true; });
    const S0 = await (async () => { await page.waitForTimeout(300); return snap(page); })();
    await page.click('#akSetB'); await page.click('#pzMer'); await page.waitForFunction(() => window.__t && __t.mer().on && document.querySelector('[data-m]'));
    ok('tlačítko v Nastavení otevře seznam bloků', page.url().endsWith('?mer=1') && (await page.$$('[data-m]')).length === 24, page.url());
    ok('štítek REŽIM MĚŘENÍ', (await page.textContent('#tstB')) === 'REŽIM MĚŘENÍ');
    const S1 = await snap(page);
    ok('zapnutí stav nezmění', S1 === S0, [S0, S1]);
    await page.evaluate(() => { window.__frz = true; });
    // ---------- 2) správná obtížnost
    let a = await fly(page, 8, 0, 0, 300);
    const v3 = await page.evaluate(() => { const D = __t.y16do; return [D.yVAt(3, 0, 0), __t.y16().Y16.dN[3][0]]; });
    ok('rok 3 · Les: rychlost a hustota roku 3', a.st === 'play' && a.yr === 3 && a.pas === 0 && a.t === 0 && Math.abs(a.v - v3[0]) < 0.5 && Math.round(a.v) === 612 && a.dn === v3[1], [a, v3]);
    ok('holý let: bez štítu, náskoku, druhé šance a pomocné ruky', a.sh === 0 && a.boost === 0 && a.rev === true && !a.hhOn, a);
    ok('gadget a vylepšení podle skutečného stavu', a.gad.join() === 'star' && a.upl.mag === 2 && a.upl.gval === 1, a);
    ok('pád: zápis pokusu', a.scr === 'merEnd' && a.last[0] === 3 && a.last[1] === 0 && a.last[2] === 'h' && a.last[3] === 0 && Math.abs(a.last[4] - a.sim) < 0.2 && a.last[5] === 1 && !!a.last[7] && /^\d{10}$/.test(a.last[8]) && a.last[9] === 'star' && a.last[10] === '20010' && a.last[11] === v3[1], [a.last, a.sim]);
    ok('okno Pád s příčinou a tlačítky', /Pád/.test(a.tx) && /Znovu/.test(a.tx) && /Seznam/.test(a.tx) && !/neznámá/.test(a.tx), a.tx);
    const all = []; // začátek každého bloku: rok, kapitola, čas, rychlost, hustota podle tabulek
    for (let i = 0; i < 20; i++) { const q = await fly(page, i, 1, 0, 0.1); all.push(q); await page.evaluate(() => __t.n8die()); }
    const want = await page.evaluate(() => { const D = __t.y16do, Y = __t.y16().Y16; return __t.mer().B.map(([N, i, h]) => [N, h >> 1, (h & 1) * 60, D.yVAt(N, h >> 1, (h & 1) * 60), N < 2 ? 1 : Y.dN[N][h >> 1]]); });
    ok('všech 20 bloků začíná na svém místě se svou rychlostí a hustotou', all.every((q, i) => q.yr === want[i][0] && q.pas === want[i][1] && q.t === want[i][2] && Math.abs(q.v - want[i][3]) < 0.5 && q.dn === want[i][4]), all.map((q, i) => [q.yr, q.pas, q.t, q.v, q.dn, want[i]]));
    ok('se štítem: právě jeden štít na začátku', all.every((q) => q.sh === 1 && q.boost === 0 && !q.hhOn), all.map((q) => q.sh));
    // ---------- 3) dolet: konec bloku přesně, okno Dolet
    const n0 = await page.evaluate(() => __t.mer().log.length);
    for (const [i, len, nm] of [[1, 60, 'rok 2 · Les 2/2'], [9, 120, 'rok 3 · Velkoměsto'], [13, 120, 'rok 4 · Velkoměsto'], [23, 120, 'rok 6 · Severní pól (až domů)']]) {
      a = await fly(page, i, 1, 1, 600);
      ok(nm + ': dolet na konci bloku, žádná cutscéna', a.scr === 'merEnd' && a.last[3] === 1 && a.last[4] === len && Math.abs(a.sim - len) < 0.3 && a.fz < 120 && /Dolet!/.test(a.tx), [a.last, a.sim, a.fz, a.scr]);
    }
    if (OUT) await page.screenshot({ path: OUT + '/k35-dolet.png' });
    ok('zápis: každý let právě jednou', (await page.evaluate(() => __t.mer().log.length)) === n0 + 4);
    // přerušený let (Menu z pauzy)
    await page.evaluate(() => { document.querySelector('#merL').click(); document.querySelector('[data-m="0"]').click(); for (let i = 0; i < 60; i++) __t.step(1 / 60); __t.pause(true); document.querySelector('#pzM').click(); });
    ok('let ukončený z pauzy = přerušený, do pokusů se nepočítá', await page.evaluate(() => { const L = __t.mer().log; return L[L.length - 1][3] === 2 && __t.mer().screen === 'mer' && /přerušených: 1/.test(__t.mer().text) && /Rok 2 · Zasněžený les 1\/2 \| štít \| pokusů 1,/.test(__t.mer().text); }), await page.evaluate(() => [__t.mer().log.slice(-2), __t.mer().screen, __t.g().st, __t.mer().text.slice(0, 400)]));
    // mezerník: v seznamu nic, po letu Znovu
    await page.keyboard.press('Space');
    ok('mezerník v seznamu nic nespustí', (await page.evaluate(() => __t.g().st)) === 'menu');
    ok('nic neodešlo na server ani nebylo co zadržet', await page.evaluate(() => __rpc.length === 0 && __t.mer().blk === 0), await page.evaluate(() => [__rpc, __t.mer().blk]));
    ok('pojistka: přímé volání serveru v měření nikam nejde', await page.evaluate(async () => { const r = await sb.rpc('nr_let_konec', {}); return __rpc.length === 0 && __t.mer().blk === 1 && !!r.error; }));
    ok('stav hráče po 26 letech bajt po bajtu stejný', (await snap(page)) === S0);
    // ---------- 4) text výsledků a srovnání s botem
    const tx = await page.evaluate(() => __t.mer().text), log = await page.evaluate(() => __t.mer().log), P = M35.parse(tx);
    ok('text: řádky po blocích, podrobný seznam jde přečíst zpátky', /Rok 3 · Zasněžený les \| holý \| pokusů 1, doletů 0 \(0 %\), medián [\d,]+ s, nejčastěji /.test(tx) && /Rok 6 · Severní pól \| štít \| pokusů 1, doletů 1 \(100 %\)/.test(tx) && new Set(log.map((x) => JSON.stringify(x))).size === P.length, tx.split("\n").filter((q) => /^Rok [36]/.test(q)));
    ok('mer35.js: tabulka proti botovi', /rok 3 · Les \| [\d.]+ \|/.test(M35.table(P)) && !/NaN|undefined/.test(M35.table(P)), M35.table(P));
    // kopírování: schránka jde / nejde
    await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => ((window.__cb = t), Promise.resolve()) } }); document.querySelector('#merR').click(); document.querySelector('#merC').click(); });
    await page.waitForTimeout(100);
    ok('Zkopírovat výsledky dá text do schránky', await page.evaluate(() => window.__cb === __t.mer().text && document.querySelector('#merC').textContent === 'Zkopírováno'));
    await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('ne')); document.execCommand = () => false; document.querySelector('#merC').click(); });
    await page.waitForTimeout(100);
    ok('schránka nejde: text v poli k označení', await page.evaluate(() => { const a = document.querySelector('#merTx'); return !!a && a.value === __t.mer().text && a.selectionEnd === a.value.length; }));
    // ---------- 5) záznam přežije načtení, ukončení, smazání
    const n1 = log.length;
    await page.reload(); await page.waitForTimeout(500);
    ok('pokusy přežijí nové načtení', (await page.evaluate(() => __t.mer().log.length)) === n1);
    await page.click('#merX'); await page.waitForFunction(() => window.__t && !__t.mer().on);
    const S2 = await page.evaluate(() => [__t.econ().yr, __t.econ().bank, __t.econ().ybest, __t.y16().ycU, __t.k4().ONE.sh]);
    ok('Ukončit měření: běžná hra se stavem hráče', !page.url().includes('mer=1') && S2.join() === '3,4321,700000,2,2', S2);
    ok('po ukončení uložený stav pořád stejný', (await snap(page)) === S0);
    await page.evaluate(() => (location.href = location.pathname + '?mer=1')); await page.waitForTimeout(900); await page.waitForFunction(() => window.__t, null, { timeout: 60000 });
    await page.click('#merR'); await page.click('#merD');
    ok('Smazat měření se napřed ptá', (await page.evaluate(() => __t.mer().log.length)) === n1);
    await page.click('#merD');
    ok('Smazat měření smaže jen měření', (await page.evaluate((k) => __t.mer().log.length === 0 && window.localStorage.getItem(k) === null, MK)) && (await snap(page)) === S0);
    ok('bez chyb na stránce', !errs.length, errs);
    await browser.close();
  }
  // ---------- 6) mimo zkušební verzi nic; adresa bez přihlášení se neztratí
  {
    const { browser, page } = await open({ width: 1280, height: 720 }, Object.assign({}, base, { q: '?mer=1' }));
    ok('adresa ?mer=1 otevře rovnou seznam', await page.evaluate(() => __t.mer().on && !!document.querySelector('[data-m]')));
    const r = await page.evaluate(() => { const u = JSON.parse(sessionStorage.getItem('gy-user-test')); u.test = false; sessionStorage.setItem('gy-user-test', JSON.stringify(u)); });
    await page.reload(); await page.waitForTimeout(700); await page.waitForFunction(() => window.__t, null, { timeout: 60000 });
    ok('mimo zkušební verzi ?mer=1 nic nedělá', await page.evaluate(() => !__t.mer().on && !document.querySelector('[data-m]')));
    await page.evaluate(() => { const u = JSON.parse(sessionStorage.getItem('gy-user-test')); u.test = true; sessionStorage.setItem('gy-user-test', JSON.stringify(u)); sessionStorage.setItem('xm-mer', '1'); location.href = location.pathname; });
    await page.waitForTimeout(900); await page.waitForFunction(() => window.__t, null, { timeout: 60000 });
    ok('po přihlášení se měření z adresy zapne', await page.evaluate(() => __t.mer().on && /mer=1/.test(location.search)));
    await browser.close();
  }
  // ---------- 7) vejde se to na obrazovku + zkouška zvuků
  const B = [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 0], [3, 2], [3, 4], [3, 6], [4, 0], [4, 2], [4, 4], [4, 6], [5, 0], [5, 4], [6, 0], [6, 4]];
  const FULL = B.flatMap(([N, h]) => ['h', 's'].flatMap((s) => Array.from({ length: 12 }, (_, j) => [N, h, s, j % 3 ? 0 : 1, 101.3 + j, 2, 41.3, j % 3 ? 'spin' : '', '2612221200', '', '55555', 1])));
  for (const [n, vp, touch] of [['pc', { width: 1280, height: 720 }], ['tl', { width: 844, height: 390 }, 1], ['sm', { width: 667, height: 375 }, 1], ['tp', { width: 390, height: 844 }, 1]]) {
    const { browser, page, errs } = await open(vp, Object.assign({}, base, { touch, ls: Object.assign({}, ST, { [MK]: FULL }) }));
    const out = (sel) => page.evaluate((sel) => { const r = document.querySelector('.ak-st').getBoundingClientRect(), L = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length); return [L.length, L.filter((e) => { const b = e.getBoundingClientRect(); return b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1 || (e.tagName === 'BUTTON' && (() => { const R = document.createRange(); R.selectNodeContents(e); return R.getBoundingClientRect().width > b.width + 1; })()); }).map((e) => e.textContent.slice(0, 30))]; }, sel);
    const shot = (k) => OUT && page.screenshot({ path: `${OUT}/k35-${k}-${n}.png` });
    await page.click('#akSetB'); let q = await out('.ak-pzp, .ak-pzp button'); await shot('nastaveni');
    ok(n + ': Nastavení s novými tlačítky se vejde', q[0] >= 8 && !q[1].length, q);
    await page.click('#pzSnd'); await page.waitForTimeout(150); q = await out('.k35z, .k35z button'); await shot('zvuky');
    ok(n + ': srovnání zvuků – 10 řádků po 3 tlačítkách se vejde', (await page.$$('.k55r')).length === 10 && (await page.$$('[data-r]')).length === 30 && !q[1].filter((x) => x).length && (await page.evaluate(() => [...document.querySelectorAll('.k55r')].every((e) => { const a = [...e.children].map((c) => { const R = document.createRange(); R.selectNodeContents(c); return R.getBoundingClientRect(); }), b = [...e.children].map((c) => c.getBoundingClientRect()); return [1, 2, 3].every((i) => { const p = i > 1 ? b[i - 1] : a[0], q = b[i]; return p.right <= q.left + 1 || p.bottom <= q.top + 1 || q.bottom <= p.top + 1; }); }) && document.querySelector('.k35z').scrollHeight <= document.querySelector('.k35z').clientHeight + 1)), q);
    if (n === 'pc' || n === 'tl') { // K55: každé ze 30 tlačítek přehraje svou verzi a zůstane vybrané
      const r = await page.evaluate(async () => {
        const S = window.__fx.SFX, R = S.rec, W = (t) => new Promise((r) => setTimeout(r, t)), syn = [], re = [], s0 = AudioBufferSourceNode.prototype.start, f0 = Object.assign({}, S._snd);
        for (let i = 0; i < 200 && (Object.keys(R.buf).length < 20 || Object.values(R.buf).includes('ceka')); i++) await W(50);
        for (const k in S._snd) S._snd[k] = (c, d, t, a) => { syn.push(k + (a != null ? ':' + a : '')); };
        AudioBufferSourceNode.prototype.start = function (...a) { const k = Object.keys(R.buf).find((k) => R.buf[k] === this.buffer); if (k) re.push(k); return s0.apply(this, a); };
        const o = [], order = ['a', 'b', ''];
        for (const row of document.querySelectorAll('.k55r')) for (const v of order) { syn.length = re.length = 0; const b = row.querySelector(`[data-v="${v}"]`); b.click(); await W(30); o.push([b.dataset.r, v, syn.join(), re.join(), b.classList.contains('on') && row.querySelectorAll('.on').length === 1 && (R.sel[b.dataset.r] || '') === v]); }
        AudioBufferSourceNode.prototype.start = s0; Object.assign(S._snd, f0); return o;
      });
      const Y = { far: 'thunder:0.3', bird: 'whoosh', sled: 'pu:sled' };
      ok(n + ': každé z 30 tlačítek přehraje svou verzi (i hned po sobě) a označí se', r.length === 30 && r.every(([k, v, s, e, on]) => on && (v ? s === '' && e === k + '-' + v : e === '' && s === (Y[k] || k))), r.filter(([k, v, s, e, on]) => !(on && (v ? s === '' && e === k + '-' + v : e === '' && s === (Y[k] || k)))));
    }
    await page.click('[data-p="2"]'); q = await out('.k35z, .k55t button, .k55a button, .k55a p'); await shot('zvuky-prostredi');
    ok(n + ': zvuky prostředí – přepínač (výchozí vypnuto) a 4 ukázky se vejdou', q[0] === 10 && !q[1].length && /vypnuto/.test(await page.textContent('[data-ao]')), q);
    if (n === 'pc') { // ukázka hraje jen chvíli a jen vybrané místo; přepínač se pamatuje
      const a = await page.evaluate(async () => { const S = window.__fx.SFX.amb, W = (t) => new Promise((r) => setTimeout(r, t)), P = async (k) => { document.querySelector('[data-a="' + k + '"]').click(); for (let i = 0; i < 100 && S.info().k !== k; i++) await W(50); return S.info().k; }; const o = [await P('boure'), await P('pol')]; document.querySelector('[data-p="0"]').click(); for (let i = 0; i < 100 && S.info().k; i++) await W(50); o.push(S.info().k); document.querySelector('[data-ao]').click(); o.push(S.on(), localStorage.getItem('xm:T-mer1:prostredi')); document.querySelector('[data-ao]').click(); o.push(S.on()); return o; });
      ok(n + ': ukázky prostředí hrají a utnou se, přepínač funguje', JSON.stringify(a) === '["boure","pol","",true,"true",false]', a);
    }
    await page.click('[data-p="1"]'); q = await out('.k35z, .k35z button:not([data-r])'); await shot('zvuky-vse');
    ok(n + ': zkouška zvuků – 30 tlačítek se vejde', (await page.$$('[data-z]')).length === 30 && q[0] === 35 && !q[1].length && (await page.evaluate(() => document.querySelector('.k35z').getBoundingClientRect().height <= document.querySelector('.ak-st').getBoundingClientRect().height)), q);
    if (n === 'pc' || n === 'tl') {
      const pl = await page.evaluate(async () => {
        const S = window.__fx.SFX._snd, log = []; for (const k in S) { const f = S[k]; S[k] = (c, d, t, a) => { log.push([k, a, performance.now()]); f(c, d, t, a); }; }
        const R = [];
        // počká, až doznějí opožděné zvuky z předchozích klepnutí (jinak se občas připletl „klik“ z přepnutí záložky)
        const ticho = async () => { for (let i = 0, n = -1; i < 40 && n !== log.length; i++) { n = log.length; await new Promise((r) => setTimeout(r, 90)); } };
        await new Promise((r) => setTimeout(r, 300));
        for (const b of document.querySelectorAll('[data-z]')) { await ticho(); log.length = 0; b.click(); await new Promise((r) => setTimeout(r, { 1: 700, 24: 700 }[b.dataset.z] || 180)); R.push([b.textContent, log.map((x) => x[0] + (x[1] != null ? ':' + x[1] : '')).join(' ')]); }
        return R;
      });
      const W = ['gift:0', 'gift:0 gift:1 gift:2', 'row', 'del', 'pu', 'pu:mag', 'pu:x2', 'pu:sled', 'pu:shield', 'near', 'hit', 'crash:1', 'crash:2', 'crash:3', 'rev', 'sec', 'chapter', 'record', 'click', 'buy', 'claim:0', 'warn', 'whoosh', 'kfly', 'kfall:0 kfall:1 kfall:2 kfall:3', 'klaugh', 'finale', 'charge', 'zap', 'thunder'];
      ok(n + ': každé tlačítko přehraje právě svůj zvuk', pl.length === 30 && pl.every((x, i) => x[1] === W[i] || (i === 1 && x[1] === W[1] + ' gift:3')), pl); // řada: na vytíženém stroji zazní i čtvrtý dárek
    }
    await page.click('.k35z .svx'); await page.click('#akSetB'); await page.click('#pzMer'); await page.waitForFunction(() => window.__t && __t.mer().on); await page.waitForTimeout(300);
    q = await out('.k35h button, .k35b, .k35h b'); await shot('seznam');
    ok(n + ': seznam bloků se vejde', q[0] === 29 && !q[1].length, q);
    await page.click('#merR'); q = await out('.k35t table, .k35h button'); await shot('vysledky');
    ok(n + ': výsledky (plná tabulka) se vejdou', q[0] === 4 && !q[1].length, q);
    ok(n + ': bez chyb na stránce', !errs.length, errs);
    await browser.close();
  }
  console.log(nBad ? 'SELHALO ' + nBad + ' (OK ' + nOk + ')' : nOk + ' OK');
  process.exit(nBad ? 1 : 0);
})();
