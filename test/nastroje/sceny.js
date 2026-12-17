// Filmový pás cutscén (scény běží ve světě hry, pruhy zajedou a odjedou): node sceny.js [složka] [přípona] ['{"low":1,"vp":"tl","only":"k1"}']
// Scény spouští háček __t.scene (stejné jako tlačítka učitelské lišty) a krokuje je po 1/60 s.
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir(), SUF = process.argv[3] || '';
const O = JSON.parse(process.argv[4] || '{}');
const VP = { pc: { width: 1280, height: 720 }, tl: { width: 844, height: 390 } }[O.vp || 'pc'];
// [jméno, scéna, kapitola, časy snímků v sekundách od začátku scény]
const S = [
  ['uvod', 'i', 0, [0.3, 0.8, 1.5, 2.0, 2.5, 3.2, 4.0, 4.9]],
  ['k1', 'e', 0, [0.2, 0.5, 1.2, 2.0, 2.8, 3.6, 4.6, 5.8]],
  ['k2', 'e', 1, [0.2, 0.5, 1.2, 2.0, 2.8, 3.6, 4.6, 5.8]],
  ['k3', 'e', 2, [0.2, 0.5, 1.2, 2.0, 2.8, 3.6, 4.6, 5.8]],
  ['domov', 'h', 3, [0.5, 2.0, 4.0, 5.5, 7.5, 9.5, 11.5, 13.0, 15.3]],
  ['novyrok', 'h', 3, [16.5, 18.5, 20.5]],
  ['domov-rok', 'y', 3, [0.5, 1.5, 2.5, 3.5, 4.2, 5.5]],
];
(async () => {
  const { browser, page, errs } = await open(VP, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
  for (const [name, k, p, times] of S) {
    if (O.only && O.only !== name) continue;
    const ok = await page.evaluate(([k, p, low]) => {
      const T = window.__t;
      window.__god = true; window.__frz = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false);
      window.__fx.setLowFx(!!low);
      T.pause(false); T.scene(k, p);
      const want = k === 'i' ? 'intro' : k === 'e' ? 'pdone' : 'home';
      for (let i = 0; i < 60 * 12 && T.scT().st !== want; i++) { T.hold(T.g().y > 250); T.step(1 / 60); }
      T.hold(false);
      return T.scT().st === want;
    }, [k, p, O.low]);
    if (!ok) { console.log('scéna se nespustila:', name); continue; }
    let cur = 0;
    for (const tt of times) {
      const st = await page.evaluate(([n]) => { const T = window.__t; for (let i = 0; i < n; i++) T.step(1 / 60); T.draw(); T.post(); return T.scT().st; }, [Math.round((tt - cur) * 60)]);
      cur = tt;
      await page.screenshot({ path: `${OUT}/sc-${name}-${String(tt.toFixed(1)).padStart(4, '0')}${SUF}.png` });
      if (st === 'dead' || st === 'menu' || st === 'play') break;
    }
  }
  console.log('hotovo', OUT, 'chyby:', errs);
  await browser.close();
  process.exit(errs.length ? 1 : 0);
})();
