// Natáčení cutscény po snímcích (60/s) rovnou z plátna 1920×1080. node natoc-scena.js složka '{"k":"i","p":0,"sec":8}'
// k: i = úvod, e = konec kapitoly p, h = finále. Viz sceny.js (stejné háčky), natoc.js (záběry z letu).
const { open } = require('./h.js'), fs = require('fs');
const OUT = process.argv[2] || '/tmp/nat-sc', A = Object.assign({ k: 'i', p: 0, sec: 8, ver: 1 }, JSON.parse(process.argv[3] || '{}'));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const { browser, page, errs } = await open({ width: 1920, height: 1080 }, { dsf: 2, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1, 'nr-gfx': 'high' }, wait: 600 });
  const ok = await page.evaluate(([k, p, ver]) => { const T = window.__t; window.__god = window.__frz = window.__nohud = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false); window.__fx.setLowFx(false); T.csForce(ver); T.pause(false); T.scene(k, p);
    const want = k === 'i' ? 'intro' : k === 'e' ? 'pdone' : 'home'; for (let i = 0; i < 720 && T.scT().st !== want; i++) { T.hold(T.g().y > 250); T.step(1 / 60); } T.hold(false); return T.scT().st === want; }, [A.k, A.p, A.ver]);
  if (!ok) { console.log('scéna se nespustila'); await browser.close(); return; }
  let i = 0; for (; i < A.sec * 60; i++) { const m = await page.evaluate(() => { const T = window.__t; T.step(1 / 60); T.draw(); T.post(); return { st: T.scT().st, u: document.getElementById('c').toDataURL('image/jpeg', 0.93) }; });
    fs.writeFileSync(`${OUT}/f${String(i).padStart(4, '0')}.jpg`, Buffer.from(m.u.split(',')[1], 'base64')); if (m.st === 'menu' || m.st === 'play') break; }
  console.log('snímků', i, 'chyby', errs.slice(0, 3)); await browser.close();
})();
