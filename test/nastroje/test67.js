// K67: zvuk blesku – náběh po celou dobu varování, úder a hrom slyšet přes hudbu i na telefonu (pásmo nad 250 Hz), ztišení hudby. node test67.js
const { open } = require('./h.js');
let bad = 0, n = 0;
const ok = (t, c, x) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + t + (c && x === undefined ? '' : '  ' + JSON.stringify(x).slice(0, 700))); };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  // hlasitost (RMS po 0,1 s, dBFS) na výstupu při výchozích 80 %; ph = jen nad 250 Hz (co zahraje reproduktor telefonu)
  const m = await page.evaluate(async () => {
    const S = __fx.SFX, O = OfflineAudioContext, SR = 44100, R = {};
    const get = (u) => new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open('GET', u); x.responseType = 'arraybuffer'; x.onload = () => new O(1, 1, SR).decodeAudioData(x.response, res, rej); x.onerror = rej; x.send(); });
    const hp = async (d) => { const c = new O(1, d.length, SR), b = c.createBuffer(1, d.length, SR), s = c.createBufferSource(), h = c.createBiquadFilter(); b.copyToChannel(d, 0); h.type = 'highpass'; h.frequency.value = 250; s.buffer = b; s.connect(h); h.connect(c.destination); s.start(); return (await c.startRendering()).getChannelData(0); };
    const win = (d) => { const o = []; for (let i = 0; i + 4410 <= d.length; i += 4410) { let q = 0; for (let k = i; k < i + 4410; k++) q += d[k] * d[k]; o.push(+(10 * Math.log10(q / 4410 + 1e-12)).toFixed(1)); } return o; };
    for (const k of ['les', 'mesto', 'mraky', 'pol']) { const b = await get('hudba/' + k + '.mp3'), w = win(await hp(b.getChannelData(0).slice(30 * SR, 60 * SR).map((x) => x * 0.131))).sort((a, b) => a - b); R[k] = w[w.length >> 1]; }
    S.rec.pre(true); for (let i = 0; i < 100 && (Object.keys(S.rec.buf).length < 20 || Object.values(S.rec.buf).includes('ceka')); i++) await new Promise((r) => setTimeout(r, 50));
    const ren = async (f) => { const c = new O(1, SR * 5, SR), o = S._chain(c), z = c.createConstantSource(); z.offset.value = 1e-6; z.connect(o); z.start(); f(c, o); const d = (await c.startRendering()).getChannelData(0).slice(1.5 * SR); return { pk: +d.reduce((q, v) => Math.max(q, Math.abs(v)), 0).toFixed(3), ph: win(await hp(d)) }; };
    R.charge = await ren((c, o) => S._snd.charge(c, o, 1.5, [1.5, 1.5])); R.naraz = await ren((c, o) => { S._snd.zap(c, o, 1.5); S._snd.thunder(c, o, 1.5); }); R.far = await ren((c, o) => S._snd.thunder(c, o, 1.5, 0.3));
    for (const v of ['a', 'b']) R['nahr' + v] = await ren((c, o) => { S._rec(c, o, 1.5, 'zap', v); S._rec(c, o, 1.5, 'thunder', v); });
    R.crash = await ren((c, o) => S._snd.crash(c, o, 1.5)); return R;
  });
  const hud = Math.max(m.les, m.mesto, m.mraky, m.pol), avg = (a) => 10 * Math.log10(a.reduce((q, x) => q + Math.pow(10, x / 10), 0) / a.length);
  console.log('     hudba nad 250 Hz [dBFS]: ' + JSON.stringify({ les: m.les, mesto: m.mesto, mraky: m.mraky, pol: m.pol })); for (const k of ['charge', 'naraz', 'nahra', 'nahrb', 'far']) console.log('     ' + k + ' ' + JSON.stringify(m[k]));
  ok('náběh: po čtvrtinách zesiluje, poslední čtvrtina aspoň o 8 dB nad první', [0, 1, 2].every((i) => avg(m.charge.ph.slice(3 * i, 3 * i + 4)) < avg(m.charge.ph.slice(3 * i + 3, 3 * i + 7))) && avg(m.charge.ph.slice(11, 15)) - avg(m.charge.ph.slice(0, 4)) >= 8);
  ok('náběh: konec aspoň 6 dB nad nejhlasitější hudbou (i bez ztišení)', avg(m.charge.ph.slice(11, 15)) >= hud + 6, [avg(m.charge.ph.slice(11, 15)), hud]);
  for (const k of ['naraz', 'nahrb']) { ok(`${k === 'naraz' ? 'dnešní' : 'nahraný (B)'} úder s hromem: první 0,3 s aspoň 9 dB nad hudbou`, avg(m[k].ph.slice(0, 3)) >= hud + 9, [avg(m[k].ph.slice(0, 3)), hud]);
    ok(`${k === 'naraz' ? 'dnešní' : 'nahraný (B)'} hrom 0,3–1,2 s aspoň 8 dB nad stlačenou hudbou a zní aspoň 1,2 s`, avg(m[k].ph.slice(3, 12)) >= hud - 8.4 + 8, [avg(m[k].ph.slice(3, 12)), hud]); }
  ok('nic se nepřebudí (špička do 0,75)', ['charge', 'naraz', 'nahra', 'nahrb'].every((k) => m[k].pk <= 0.75), ['charge', 'naraz', 'nahra', 'nahrb'].map((k) => m[k].pk));
  // ve hře: náběh se spustí s varováním a skončí úderem; hudba ustoupí, stáhne se a vrátí
  await page.mouse.click(5, 5); await page.waitForTimeout(500);
  const g = await page.evaluate(async () => {
    const T = __t, S = __fx.SFX, W = (ms) => new Promise((r) => setTimeout(r, ms)), L = [], t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
    for (const k of ['charge', 'zap', 'thunder']) { const f = S._snd[k]; S._snd[k] = (c, d, t, a) => (L.push([k, +now().toFixed(2), k === 'charge' ? +a[0].toFixed(2) : a || 1]), f(c, d, t, a)); }
    S.rec.set('zap', ''); S.rec.set('thunder', ''); window.__god = true; T.sec(12, 7); T.set('yPick', false); T.set('tut', 3); T.set('norev', 1); T.start(); await W(2500); const LT = () => __k6.g().LT, mu = () => S._mu(), o = {};
    __k6.wave(); const wait = async (f, s) => { const a = performance.now(); while (!f() && performance.now() - a < s * 1000) { T.hold(T.g().y > 250); await W(16); } return f(); };
    await wait(() => LT().cur, 15); await W(700); o.nab = mu().bv; await wait(() => LT().cur && LT().cur.w <= 0, 4); const a = performance.now(); await W(100); o.uder = mu().bv; o.gl = mu().els.map((e) => +e.gl.toFixed(3)); await wait(() => 0, 0.5); o.pul = mu().bv; o.L = L.slice(); o.cur = mu().cur;
    // pauza uprostřed náběhu: utne ho, po pauze naváže zbytkem
    await wait(() => LT().cur && LT().cur.w > 0.8, 12); await W(250); const n0 = L.length; T.pause(true); await W(500); o.pau = [L.length - n0]; T.pause(false); await W(120); o.nav = L.slice(n0); o.w0 = LT().cur && LT().cur.w0;
    await wait(() => !LT().ph, 25); await W(1700); o.vel = mu().bv; const u = L.filter((x) => x[0] === 'zap').length; o.pocet = [L.filter((x) => x[0] === 'charge').length, u];
    // zrušený blesk a posuvníky
    __k6.wave(); await wait(() => LT().cur, 15); await W(150); LT().cur = null; await W(80); o.zr = 1; o.vol0 = null; S.setVol('m', 0); S.play('thunder'); await W(700); o.vol0 = mu().els.map((e) => e.gl); S.setVol('m', 80); await W(400); T.menu(); await W(100); return o;
  });
  const I = (k) => g.L.find((x) => x[0] === k);
  ok('náběh začne s varováním a trvá přesně do úderu (± 0,15 s)', I('charge') && I('zap') && Math.abs(I('zap')[1] - I('charge')[1] - I('charge')[2]) < 0.15, g.L);
  ok('hudba: při náběhu asi 70 %, při úderu do 45 %, za 1,7 s zase naplno', g.nab > 0.6 && g.nab <= 0.75 && g.uder <= 0.45 && g.pul > g.uder && g.vel === 1, [g.nab, g.uder, g.pul, g.vel, g.gl, g.cur]);
  ok('pauza náběh utne a po ní naváže zbytkem', g.pau[0] === 0 && g.nav[0] && g.nav[0][0] === 'charge' && g.nav[0][2] < g.w0 - 0.2, [g.pau, g.nav, g.w0]);
  ok('na každý úder jeden náběh (a jeden navíc po pauze)', g.pocet[0] === g.pocet[1] + 1, g.pocet);
  ok('hudba na 0 % zůstane tichá i při úderu', g.vol0.every((x) => x === 0), g.vol0);
  ok('bez chyb na stránce', !errs.length, errs.slice(0, 3));
  console.log(bad ? `\n${bad} selhalo z ${n}` : `\nVše v pořádku (${n})`);
  await browser.close(); process.exit(bad ? 1 : 0);
})();
