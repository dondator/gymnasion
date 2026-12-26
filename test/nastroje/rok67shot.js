// K80: snímky roku 6 „Perníkový svět“ a roku 7 „Hvězdná cesta“: 4 kapitoly za letu (1280×720), jedna na telefonu (844×390),
// úsporný režim a mapa roků. node rok67shot.js [složka] ['{"roky":[6,7],"low":1,"mapa":8}']
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), { open } = require('./h.js');
const OUT = process.argv[2] || '/home/claude/out/roky67', A = Object.assign({ roky: [6, 7], low: 1, mapa: 8 }, JSON.parse(process.argv[3] || '{}'));
const KAP = ['les', 'mesto', 'mraky', 'pol'], TMP = path.join(require('os').tmpdir(), 'rok67shot');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const rok = (o) => console.log(execFileSync('node', [path.join(__dirname, 'rokshot.js'), TMP, JSON.stringify(o)], { encoding: 'utf8' }).trim());
(async () => {
  for (const yr of A.roky) {
    rok({ yr, nm: 'a' + yr });
    KAP.forEach((k, p) => fs.copyFileSync(`${TMP}/a${yr}-ob-${p}.png`, `${OUT}/rok${yr}-${k}.png`));
    rok({ yr, nm: 'b' + yr, vp: [844, 390], kap: [0] }); fs.copyFileSync(`${TMP}/b${yr}-ob-0.png`, `${OUT}/rok${yr}-les-844.png`);
    if (A.low) { rok({ yr, nm: 'c' + yr, low: 1, kap: [0, 2] }); fs.copyFileSync(`${TMP}/c${yr}-ob-0.png`, `${OUT}/rok${yr}-les-usporny.png`); fs.copyFileSync(`${TMP}/c${yr}-ob-2.png`, `${OUT}/rok${yr}-mraky-usporny.png`); }
  }
  if (A.mapa) for (const [w, h, nm] of [[1280, 720, 'mapa'], [844, 390, 'mapa-844']]) {
    const { browser, page, errs } = await open({ width: w, height: h }, { touch: w < 1000, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
    await page.evaluate((yr) => { const T = __t; T.sec(12); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 0); T.set('yPick', true); T.menu(); T.map(); }, A.mapa);
    await page.waitForTimeout(500); await page.screenshot({ path: `${OUT}/${nm}.png` });
    if (errs.length) console.log('CHYBY', errs.slice(0, 5)); await browser.close();
  }
})();
