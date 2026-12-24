// K50: náhledy krajin roků pro mapu (test/rok-N.jpg, 480×270). Vykreslí je sama hra bez postavy, překážek a lišty.
// node nahledy.js ['[[rok, kapitola 0–3, sekunda], …]']  (bez parametru všechny roky z ROKY; nový vzhled roku = přidat řádek
// sem a zvednout YRV v hra.html). Potřebuje ImageMagick (convert).
// Roky 1 a 2 jsou zrcadlově (měsíc vlevo), aby ho v kartě nezakrývalo kolečko vpravo nahoře; rok 5 je výřez spodních dvou třetin (bez měsíce).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), T = path.resolve(__dirname, '..');
const ROKY = [[1, 0, 5], [2, 3, 62], [3, 1, 85], [4, 2, 30], [5, 0, 60]];
let s = fs.readFileSync(path.join(T, 'hra.html'), 'utf8');
const i0 = s.indexOf('\n  function draw() {'), i1 = s.indexOf('\n  let last = 0;', i0);
let d = s.slice(i0, i1);
for (const q of ['    for (const p of prs) present(p);\n', '    for (const o of obs) drawOb(o);\n', '    akPus();\n', '    for (const b of balls) drawBall(b);\n', '    slDraw();\n', '    gadDraw(0);\n', '    k6Draw();\n', '    santa();\n', '    k5Draw();\n', '    gadDraw(1);\n', '    featDraw();\n', '      akHud();\n', '    if (st === "play") nvDraw();\n']) {
  if (!d.includes(q)) throw new Error('chybí v draw(): ' + q);
  d = d.replace(q, '');
}
d = d.replace('for (const p of parts)', 'for (const p of [])').replace('for (const d of drops)', 'for (const d of [])');
const tmp = path.join(require('os').tmpdir(), 'nahledy-hra.html');
fs.writeFileSync(tmp, s.slice(0, i0) + d + s.slice(i1));
process.env.HRA = tmp;
const { open } = require('./h.js');
(async () => {
  for (const [N, p, tt] of JSON.parse(process.argv[2] || 'null') || ROKY) {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
    const u = await page.evaluate(([N, p, tt]) => {
      let s = 5; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
      window.__god = true; window.__frz = true; const T = __t; T.sec(12); T.set('yr', Math.max(2, N)); T.set('yOld', 0); T.set('ycU', 6); T.set('norev', 1); T.set('upl', {});
      const go = () => { T.set('yPick', N > 1); if (N > 1) T.y16do.yStartSet(2 * p); else T.sec(p * 3); T.start(); T.pause(false); T.setT(tt); };
      go(); for (let i = 0; i < 700; i++) { const G = T.g(); T.hold(G.y + G.vy * 0.13 > 250); T.step(1 / 60); if (i % 6 === 0) T.draw(); }
      for (let i = 0; i < 10; i++) T.draw();
      return document.querySelector('canvas').toDataURL('image/png');
    }, [N, p, tt]);
    const png = path.join(require('os').tmpdir(), 'rok-' + N + '.png');
    fs.writeFileSync(png, Buffer.from(u.split(',')[1], 'base64'));
    execFileSync('convert', [png, ...(N === 5 ? ['-gravity', 'south', '-crop', '66x66%+0+0', '+repage'] : []), '-resize', '480x270!', ...(N < 3 ? ['-flop'] : []), '-quality', '84', path.join(T, 'rok-' + N + '.jpg')]);
    // rok-0 = neutrální náhled pro roky bez vlastního vzhledu (mapa ho podbarví barvou roku)
    if (N === 1) execFileSync('convert', [png, '-resize', '480x270!', '-flop', '-colorspace', 'Gray', '-quality', '80', path.join(T, 'rok-0.jpg')]);
    console.log('rok', N, errs.length ? errs : 'ok');
    await browser.close();
  }
})();
