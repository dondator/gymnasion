// K98: karta po letu, který odemkl Zombíka / Zlatého Santu
const { open } = require('./h.js'); let bad = 0; const ok = (m, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (c ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
(async () => {
  for (const vp of [{ width: 1280, height: 720 }, { width: 844, height: 390 }]) {
    const { browser, page, errs } = await open(vp, { ls: { 'xm:T-host:intro': 1 }, wait: 300 });
    const r = await page.evaluate(() => { const T = __t, o = {}; T.set('nFl', 60); T.sec(12, 0); T.set('norev', 1); T.set('tut', 3); T.menu(); T.k7day('2027-01-05');
      const v = T.k12().meds.filter((m) => /^v/.test(m.id)).map((m) => m.id);
      T.k12do.set({ got: Object.fromEntries(v.slice(1).map((i) => [i, '2027-01-04'])), clm: {}, S: { vz: Object.fromEntries(v.slice(1).map((i) => [i, 1])) } }); T.k12do.medCheck(null, false); o.pred = T.k98.K.ceka.slice();
      T.k12do.set({ S: { vz: Object.fromEntries(v.map((i) => [i, 1])) } }); T.k12do.medCheck(null, false); o.po = T.k98.K.ceka.slice(); T.k12do.medCheck(null, false); o.znovu = T.k98.K.ceka.slice(); T.k98.ukaz(); return o; });
    ok(vp.width + ' osmá výzva připraví kartu Zlatého Santy právě jednou', !r.pred.includes('goldSanta') && r.po.filter((f) => f === 'goldSanta').length === 1 && r.znovu.length === r.po.length, r);
    await page.waitForTimeout(400); await page.screenshot({ path: '/tmp/k98-' + vp.width + '.png' });
    const k = await page.evaluate(() => { const w = document.querySelector('.k7w .k7p'), b = w && w.getBoundingClientRect(); if (!w) return null; const t = w.textContent; w.querySelector('.yfb .main').click(); return { t, in: b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth, zav: !document.querySelector('.k7w'), sel: __t.k17 ? (__t.k17().sel || {}).char : null }; });
    ok(vp.width + ' karta se vejde a Nasadit postavu nasadí', k && /je tvůj/.test(k.t) && k.in && k.zav && k.sel === 'santaZ', k);
    ok(vp.width + ' bez chyb', !errs.length, errs); await browser.close();
  }
  console.log(bad ? 'SELHALO ' + bad : 'VŠE OK'); process.exit(bad ? 1 : 0);
})();
