// K92-roky: obrázky vzhledu překážek podle roku. node k92roky-shot.js [složka] ['{"arch":[2,3,4,5,6,7],"detail":[0,6,7],"vp":[1280,720]}']
// arch = rok N: 4 krajiny v letu na jednom archu (rokshot.js), detail = galerie všech překážek a střel v jednom vzhledu (0 = rok 1),
// detail roku 6 a 7 se složí vedle roku 1 (detail-rokN-vedle-roku-1.png).
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), { open } = require('./h.js');
const OUT = process.argv[2] || '/home/claude/out/k92/roky', A = Object.assign({ arch: [2, 3, 4, 5, 6, 7], detail: [0, 6, 7] }, JSON.parse(process.argv[3] || '{}'));
const TMP = path.join(require('os').tmpdir(), 'k92shot'); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
(async () => {
  for (const yr of A.arch) {
    console.log(execFileSync('node', [path.join(__dirname, 'rokshot.js'), TMP, JSON.stringify({ yr, nm: 'a' + yr })], { encoding: 'utf8' }).trim());
    execFileSync('montage', [0, 1, 2, 3].map((p) => `${TMP}/a${yr}-ob-${p}.png`).concat(['-tile', '2x2', '-geometry', '640x360+0+0', `${OUT}/rok${yr}-arch.png`]));
  }
  for (const lk of A.detail) for (const pz of A.pz || [0]) {
    const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
    const r = await page.evaluate(([yr, pz]) => {
      window.requestAnimationFrame = () => 0; window.__god = window.__frz = true; const T = __t; T.sec(12); T.set('yr', yr || 1); T.set('yOld', 0); T.set('ycU', 7); T.set('tut', 3); T.set('norev', 1); T.set('upl', {}); T.set('yPick', yr > 1);
      if (yr > 1) T.y16do.yStartSet(0); T.start(); T.pause(false);
      for (let k = 0; k < pz; k++) { T.setT(119.95); for (let i = 0; i < 9 && T.g().pas === k; i++) T.step(1 / 60); }
      for (let i = 0; i < 200; i++) { const G = T.g(); T.hold(G.y > 430); T.step(1 / 60); }
      const G = T.g(), H = Math.PI / 2; G.obs.length = 0; G.prs.length = 0; G.balls.length = 0; G.pus.length = 0;
      for (let p = 0; p < 4; p++) {
        const x = 250 + p * 118;
        G.obs.push({ k: 'ic', x, y: G.CEIL - 10 + 75, len: 150, a: H, spin: 0, pz: p, v: 3 + p * 5 });
        G.obs.push({ k: 'ch', x, y: G.GROUND - 70, len: 140, a: H, spin: 0, pz: p, v: 1 + p * 4 });
        G.obs.push({ k: 'cc', x: 700 + (p % 2) * 150, y: 120 + (p >> 1) * 250, y0: 120 + (p >> 1) * 250, len: 120, a: p === 1 ? 0 : 0.5, spin: 0, bob: 0, pz: p, v: p });
        G.balls.push({ fired: true, w: 0, x: 280 + p * 118, y: 262, pz: p });
      }
      for (let i = 0; i < 4; i++) T.draw();
      return [T.ak().n, T.ak().k.filter((k) => /^(ic|ch|ck|st|sb|ib|pg|bl)/.test(k)).join(' ')];
    }, [lk, pz]);
    await page.waitForTimeout(300); await page.evaluate(() => __t.draw()); await page.screenshot({ path: `${OUT}/detail-rok${lk || 1}${pz ? '-k' + pz : ''}.png` }); console.log('detail', lk, pz, r.join(' | '), errs.slice(0, 3)); await browser.close();
  }
  for (const lk of A.detail) if (lk && fs.existsSync(`${OUT}/detail-rok1.png`)) execFileSync('montage', [`${OUT}/detail-rok1.png`, `${OUT}/detail-rok${lk}.png`, '-tile', '2x1', '-geometry', '+4+0', `${OUT}/detail-rok${lk}-vedle-roku-1.png`]);
})();
