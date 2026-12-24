// K65: barvy Santy v obchodě v jedné kartě. node test65.js   (OUT=složka → k65-*.png)
// Jen zobrazení: santa, santaB a santaG zůstávají třemi kusy (cena, vlastnictví, server). Nabídku dne na barvu hlídá test51.js G1–G2.
const { open } = require('./h.js');
const OUT = process.env.OUT || '';
let bad = 0, n = 0;
const ok = (t, c, x) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); };
(async () => {
  for (const [w, h, o] of [[1280, 720, {}], [844, 390, { touch: true, dsf: 2 }]]) {
    const { browser, page, errs } = await open({ width: w, height: h }, Object.assign({ ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:sec': 7, 'xm:T-host:pas': 2, 'xm:T-host:fl': 9 } }, o));
    const R = await page.evaluate(() => {
      const T = __t, K = () => T.k17(), $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)], r = {};
      const b = (i) => $('.k65b[data-i="' + i + '"]').click(), card = (i) => $('.sh-cd[data-i="' + i + '"]').click();
      T.bank(1500); T.k4do.shop('char');
      r.a = [$$('.sh-cd[data-i^="santa"]').map((e) => e.dataset.i).join(), $$('.k65b').length, $$('.k65b svg').length, $$('.k65d i').length];
      r.kl = $$('.k65b').every((e) => e.getBoundingClientRect().width >= 43.5 && e.getBoundingClientRect().height >= 43.5);
      const p = $('.sh-pod').getBoundingClientRect();
      r.in = $$('.k65b i').every((e) => { const q = e.getBoundingClientRect(); return q.top >= p.top && q.bottom <= p.bottom && q.right <= p.right; });
      b('santaB');
      r.b = [$('.sh-pn').textContent, $('#actB').textContent.replace(/\s/g, ''), T.econ().bank, K().sel.char];
      $('#actB').click();
      r.c = [T.econ().bank, K().own.includes('char:santaB'), K().own.includes('char:santaG'), K().sel.char, $('.sh-cd.on').dataset.i, $$('.k65b svg').length];
      b('santa'); r.d = K().sel.char; b('santaB'); r.d += K().sel.char;
      b('santaG'); r.e = [K().sel.char, /chybí/.test($('.sh-act').textContent)];
      card('peng'); r.f = [$$('.k65b').length, $('.sh-pn').textContent]; card('santa'); r.g = K().sel.char;
      return r;
    });
    const t = w + '×' + h + ' ';
    ok(t + 'jedna karta Santa (zlatý zvlášť), tři barvy, dvě se zámkem', JSON.stringify(R.a) === '["santa,santaZ",3,2,3]', R.a);
    ok(t + 'kolečka aspoň 44 px a celá uvnitř náhledu', R.kl && R.in, [R.kl, R.in]);
    ok(t + 'modrá: náhled a cena, nic se neodečte ani nenasadí', JSON.stringify(R.b) === '["Santa modrý","1500",1500,"santa"]', R.b);
    ok(t + 'po koupi vlastní jen modrý, je vybraný, zelená dál zamčená', JSON.stringify(R.c) === '[0,true,false,"santaB","santa",1]', R.c);
    ok(t + 'vlastněné barvy se přepínají jedním klepnutím', R.d === 'santasantaB', R.d);
    ok(t + 'barva bez dárků: nenasadí se, ukáže kolik chybí', R.e[0] === 'santaB' && R.e[1], R.e);
    ok(t + 'jiná postava bez koleček; návrat na kartu Santa nechá barvu, kterou má hráč na sobě', R.f[0] === 0 && R.f[1] === 'Tučňák' && R.g === 'santaB', [R.f, R.g]);
    ok(t + 'bez chyb na stránce', errs.length === 0, errs);
    if (OUT) await page.screenshot({ path: `${OUT}/k65-${w}.png` });
    await browser.close();
  }
  console.log((bad ? 'SELHALO ' + bad : 'OK') + ' – ' + n + ' kontrol');
  process.exit(bad ? 1 : 0);
})();
