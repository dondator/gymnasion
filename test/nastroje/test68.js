// K68: tři podoby nárazu a tišší hudba: poměr zvuků a hudby nad 250 Hz (reproduktor telefonu) při výchozích 80 %. node test68.js
const { open } = require('./h.js');
let bad = 0, n = 0;
const ok = (t, c, x) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + t + (x === undefined ? '' : '  ' + JSON.stringify(x).slice(0, 700))); };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
  const m = await page.evaluate(async () => {
    const S = __fx.SFX, O = OfflineAudioContext, SR = 44100, R = { hud: {}, z: {} };
    const get = (u) => new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open('GET', u); x.responseType = 'arraybuffer'; x.onload = () => new O(1, 1, SR).decodeAudioData(x.response, res, rej); x.onerror = rej; x.send(); });
    const hp = async (d) => { const c = new O(1, d.length, SR), b = c.createBuffer(1, d.length, SR), s = c.createBufferSource(), h = c.createBiquadFilter(); b.copyToChannel(d, 0); h.type = 'highpass'; h.frequency.value = 250; s.buffer = b; s.connect(h); h.connect(c.destination); s.start(); return (await c.startRendering()).getChannelData(0); };
    const win = (d, w) => { const o = []; for (let i = 0; i + w <= d.length; i += w) { let q = 0; for (let k = i; k < i + w; k++) q += d[k] * d[k]; o.push(10 * Math.log10(q / w + 1e-12)); } return o; };
    for (const k of ['les', 'mesto', 'mraky', 'pol']) { const b = await get('hudba/' + k + '.mp3'), w = win(await hp(b.getChannelData(0).slice(30 * SR, 60 * SR).map((x) => x * 0.131)), 4410).sort((a, b) => a - b); R.hud[k] = +w[w.length >> 1].toFixed(1); }
    S.rec.pre(true); for (let i = 0; i < 100 && (Object.keys(S.rec.buf).length < 20 || Object.values(S.rec.buf).includes('ceka')); i++) await new Promise((r) => setTimeout(r, 50));
    const L = { gift: ['gift', 0], row: ['row'], del: ['del'], pu: ['pu'], hit: ['hit', null, 'b'], near: ['near'], warn: ['warn'], 'náraz 1': ['crash', 1], 'náraz 2': ['crash', 2], 'náraz 3': ['crash', 3] };
    for (const k in L) { const [a, q, v] = L[k], c = new O(1, SR * 4, SR), o = S._chain(c), z = c.createConstantSource(); z.offset.value = 1e-6; z.connect(o); z.start(); if (v) S._rec(c, o, 1.5, a, v); else S._snd[a](c, o, 1.5, q);
      const d = (await c.startRendering()).getChannelData(0).slice(1.5 * SR), f = await hp(d); let last = 0, pk = 0; for (let i = 0; i < d.length; i++) { if (Math.abs(d[i]) > 0.002) last = i; pk = Math.max(pk, Math.abs(d[i])); } R.z[k] = { db: +Math.max(...win(f, 2205)).toFixed(1), ms: Math.round(last / 44.1), pk: +pk.toFixed(3), tvar: win(f, 4410).slice(0, 10).map(Math.round).join(' ') }; }
    return R;
  });
  const top = Math.max(...Object.values(m.hud));
  console.log('     hudba nad 250 Hz [dBFS] teď ' + JSON.stringify(m.hud) + ', před K68 o 4,5 dB víc'); for (const k in m.z) console.log(`     ${k}: ${m.z[k].db} dB = ${(m.z[k].db - top).toFixed(1)} dB nad nejhlasitější skladbou (dřív ${(m.z[k].db - top - 4.5).toFixed(1)}), ${m.z[k].ms} ms, špička ${m.z[k].pk} | ${m.z[k].tvar}`);
  ok('dárek, řada, komín, bonus i štít aspoň 5 dB nad nejhlasitější skladbou', ['gift', 'row', 'del', 'pu', 'hit'].every((k) => m.z[k].db >= top + 5));
  ok('náraz 1–3: do 0,95 s, aspoň 10 dB nad hudbou, špička do 0,4, hlasitostí do 4 dB od sebe', [1, 2, 3].every((i) => { const z = m.z['náraz ' + i]; return z.ms > 400 && z.ms <= 950 && z.db >= top + 10 && z.pk <= 0.4; }) && Math.max(...[1, 2, 3].map((i) => m.z['náraz ' + i].db)) - Math.min(...[1, 2, 3].map((i) => m.z['náraz ' + i].db)) <= 4);
  // ve hře: pád hraje právě zvolenou podobu, jednou; ve zkoušce zvuků každé tlačítko svoji
  await page.mouse.click(5, 5); await page.waitForTimeout(400);
  const g = await page.evaluate(async () => { const S = __fx.SFX, L = [], f = S._snd.crash; S._snd.crash = (c, d, t, a) => (L.push(a || 0), f(c, d, t, a)); const T = __t, W = (t) => new Promise((r) => setTimeout(r, t)); T.sec(3); T.set('norev', 1); T.start(); await W(300); T.n8die(); await W(500); const a = L.slice(); for (const i of [1, 2, 3]) { S.play('crash', i); await W(350); } return [a, L.slice(a.length), S.rec.sel.crash || '']; });
  ok('pád ve hře zazní jednou (podoba CRASH), Náraz 1–3 každý svůj', g[0].join() === '0' && g[1].join() === '1,2,3' && g[2] === '', g);
  ok('bez chyb na stránce', !errs.length, errs.slice(0, 3));
  console.log(bad ? `\n${bad} selhalo z ${n}` : `\nVše v pořádku (${n})`);
  await browser.close(); process.exit(bad ? 1 : 0);
})();
