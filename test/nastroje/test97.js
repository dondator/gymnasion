// K97: lety bez účtu (co a kdy se posílá) a jména věcí v ucitel.html proti hře
const { open } = require('./h.js'), fs = require('fs'), path = require('path');
let bad = 0; const ok = (m, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + m + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) bad++; };
(async () => {
  const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1 }, wait: 300 });
  await page.goto(page.url().split('?')[0] + '?art=1'); await page.waitForTimeout(700);
  const hra = await page.evaluate(() => { const o = {}; for (const k of ['char', 'rocket', 'trail']) for (const q of window.__gyArt.SHOP[k][1]) o[k + ':' + q[0]] = q[1]; return o; });
  const u = fs.readFileSync(path.join(__dirname, '../ucitel.html'), 'utf8'), vec = JSON.parse(u.match(/const VEC = (\{.*?\});/)[1]);
  ok('1 ucitel.html zná jména všech postav, pohonů a stop', JSON.stringify(Object.entries(hra).sort()) === JSON.stringify(Object.entries(vec).sort()), Object.keys(hra).filter((k) => hra[k] !== vec[k]));
  const r = await page.evaluate(() => {
    const T = window.__t, H = T.hst(), P = T.pre ? T.pre() : null, out = {};
    out.na = H.na(); H.zk = true; out.na2 = H.na();
    const a = H.zaznam(30, false), b = H.zaznam(90, false), c = H.zaznam(95, false), d = H.zaznam(200, true);
    return Object.assign(out, { a, b, c, d });
  });
  ok('2 zkušební verze sama nic neposílá', r.na === false, r);
  ok('3 první let: nový den, žádná meta; druhý už není první', r.a.prvni === true && r.a.d === 0 && !r.a.m.includes('ves') && r.b.prvni === false, r);
  ok('4 meta Vesnice odejde právě jednou', r.b.m.includes('ves') && !r.c.m.includes('ves'), r);
  ok('5 Rudý měsíc: bez roku a met', r.d.rm === true && r.d.yr === 1 && !r.d.m.length, r.d);
  ok('6 v záznamu není nic, co by hráče označilo', Object.keys(r.a).sort().join() === 'd,dotyk,kd,m,n,p0,p1,prvni,rm,s,yr', Object.keys(r.a));
  ok('7 bez chyb na stránce', !errs.length, errs);
  console.log(bad ? 'SELHALO ' + bad : 'VŠE OK'); await browser.close(); process.exit(bad ? 1 : 0);
})();
