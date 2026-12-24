// K32: výkon přechodu mezi kapitolami. node prechodperf.js '{"ps":[0,1,2],"fly":0,"low":0,"rep":3,"cpu":4}' ; HRA=cesta = jiná verze hry
// K60: "fly":1,"ps":[3],"k":2 = pól → les z kola 2 do kola 3 (jiný vzhled).
// Každý snímek = draw() + vynucené dokreslení plátna (ms). Fáze: před (posledních ~14 s kapitoly), přechod (PR.on), po.
// „vrstvy“ = kolik pomocných pláten v té fázi vzniklo (v přechodu mají vzniknout jen drobné obrázky překážek a kulis).
const { open } = require('./h.js');
const A = Object.assign({ ps: [0, 1, 2], fly: 0, low: 0, rep: 3, yr: 2, cpu: 1, k: 1 }, JSON.parse(process.argv[2] || '{}'));
(async () => {
  for (const p of A.ps) {
    const R = [];
    let errs = [];
    for (let rep = 0; rep < A.rep; rep++) {
      const o = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': !!A.low } });
      errs = errs.concat(o.errs);
      if (A.cpu > 1) await (await o.page.context().newCDPSession(o.page)).send('Emulation.setCPUThrottlingRate', { rate: A.cpu }); // slabší počítač
      R.push(await o.page.evaluate(({ p, fly, yr, rep, kolo }) => {
        let s = 77 + rep * 13; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
        window.__god = true; window.__frz = true;
        const T = __t, st = () => T[T.k32 ? "k32" : "k31"]();
        T.sec(12); T.set('yr', yr); T.set('yOld', 0); T.set('ycU', 7); T.set('tut', 3); T.set('norev', 1); T.set('yPick', true); T.y16do.yStartSet(0);
        if (fly) { T.k21do.go(); if (kolo > 1) T.k21do.set({ k: kolo }); } else T.start();
        for (let k = 0; k <= p; k++) { T.setT(k < p ? 119.9 : 100); if (k < p) for (let i = 0; i < 400; i++) T.step(1 / 60); }
        for (let i = 0; i < 60; i++) { T.step(1 / 60); T.draw(); }
        let nc = 0; const ce = document.createElement; document.createElement = function (t) { if (String(t).toLowerCase() === 'canvas') nc++; return ce.apply(this, arguments); };
        const x = document.getElementById('c').getContext('2d'), B = { pred: [], prechod: [], po: [] }, C = { pred: 0, prechod: 0, po: 0 };
        let was = false; const W = [];
        for (let i = 0; i < 60 * 30; i++) {
          T.hold(T.g().y + T.g().vy * 0.13 > 250); T.step(1 / 60);
          const on = st().on, k = on ? 'prechod' : was ? 'po' : 'pred'; was = was || on; nc = 0;
          const a = performance.now(); T.draw(); x.getImageData(0, 0, 1, 1); { const d = performance.now() - a; B[k].push(d); W.push([+d.toFixed(1), +(T.g().t).toFixed(2), nc, k]); } C[k] += nc;
        }
        return { B, C, F: W.filter((q) => q[3] === 'prechod').slice(0, 6), W: W.sort((a, b) => b[0] - a[0]).slice(0, 5), low: T.isLowFx ? T.isLowFx() : null };
      }, { p, fly: A.fly, yr: A.yr, rep, kolo: A.k }));
      await o.browser.close();
    }
    for (const k of ['pred', 'prechod', 'po']) {
      const s = R.flatMap((r) => r.B[k]).sort((a, b) => a - b), f = (v) => (v || 0).toFixed(1);
      console.log(`${p}→${(p + 1) % 4}${A.fly ? ' RM' : ''}${A.low ? ' úsporný' : ''} | ${k} | n ${s.length} | medián ${f(s[s.length >> 1])} | 95 % ${f(s[Math.floor(s.length * 0.95)])} | max po opakováních ${R.map((r) => f(Math.max(...r.B[k]))).join(' / ')} | nad 20 ms: ${s.filter((v) => v > 20).length} | vrstvy ${R.map((r) => r.C[k]).join('/')}`);
    }
    console.log('  prvních 6 snímků přechodu [ms (plátna)]: ' + R.map((r) => r.F.map((q) => q[0] + (q[2] ? ' (' + q[2] + ')' : '')).join(', ')).join(' | '));
    if (A.w) console.log('nejpomalejší [ms, čas, plátna, fáze]', JSON.stringify(R.map((r) => r.W)));
    if (errs.length) console.log('CHYBY', errs.slice(0, 3));
  }
})();
