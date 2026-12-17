// Filmový pás cutscén (scény běží ve světě hry, pruhy zajedou a odjedou):
//   node sceny.js [složka] [přípona] ['{"low":1,"vp":"tl","only":"k1,k2","sheet":1,"cols":3,"real":1}']
// Scény spouští háček __t.scene (stejné jako tlačítka učitelské lišty) a krokuje je po 1/60 s.
// __t.csForce(1) vynutí plnou verzi, csForce(2) krátkou (jinak rozhoduje evidence xm-santa-csseen a rok).
// "sheet":1 navíc složí snímky každé scény do jednoho obrázku pas-<jméno>.png (potřebuje python3 s PIL).
const { open } = require('./h.js');
const OUT = process.argv[2] || require('os').tmpdir(), SUF = process.argv[3] || '';
const O = JSON.parse(process.argv[4] || '{}');
const VP = { pc: { width: 1280, height: 720 }, tl: { width: 844, height: 390 } }[O.vp || 'pc'];
// [jméno, scéna, kapitola, verze (1 plná, 2 krátká), časy snímků v sekundách od začátku scény]
const S = [
  ['uvod', 'i', 0, 1, [0.3, 1.0, 1.7, 2.25, 2.9, 3.6, 4.0, 4.4, 4.75, 5.2, 5.8, 6.5, 7.1, 7.6]],
  ['k1', 'e', 0, 1, [0.4, 1.2, 1.9, 2.7, 3.1, 3.5, 3.9, 4.3, 4.7, 5.2, 5.8, 6.5]],
  ['k2', 'e', 1, 1, [0.5, 1.3, 2.2, 3.1, 3.5, 3.9, 4.4, 5.0, 5.8, 6.6, 7.3]],
  ['k3', 'e', 2, 1, [0.5, 1.2, 1.8, 2.42, 2.58, 3.1, 3.9, 4.6, 5.3, 6.2, 7.1]],
  ['finale', 'h', 3, 1, [0.5, 1.1, 1.55, 1.9, 2.3, 2.9, 3.45, 4.0, 4.5, 5.2, 6.0, 7.0]],
  ['utek', 'h', 3, 1, [7.6, 8.5, 9.2, 10.0, 10.5, 11.0, 11.6, 12.1, 12.6, 13.3, 13.9, 14.5]],
  ['k1-kratka', 'e', 0, 2, [0.3, 0.7, 1.1, 1.5, 1.9]],
  ['k2-kratka', 'e', 1, 2, [0.3, 0.7, 1.1, 1.5, 1.9]],
  ['k3-kratka', 'e', 2, 2, [0.3, 0.7, 1.1, 1.5, 1.9]],
  ['finale-kratke', 'y', 3, 2, [0.4, 0.8, 1.2, 1.6, 2.2, 2.7, 3.2, 3.6, 4.1, 4.5, 5.0, 5.6, 6.2]],
];
(async () => {
  const { browser, page, errs } = await open(VP, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 1 }, wait: 600 });
  for (const [name, k, p, ver, times] of S) {
    if (O.only && !O.only.split(',').includes(name)) continue;
    const ok = await page.evaluate(([k, p, low, ver, real]) => {
      const T = window.__t;
      window.__god = true; window.__frz = true; T.set('tut', 3); T.set('upl', {}); T.set('yPick', false);
      window.__fx.setLowFx(!!low);
      T.csForce(ver);
      T.pause(false); T.scene(k, p);
      if (real) T.set('tScn', false); // jako u hráče: po úvodu pokračuje hra, řada dárků se vytvoří
      const want = k === 'i' ? 'intro' : k === 'e' ? 'pdone' : 'home';
      for (let i = 0; i < 60 * 12 && T.scT().st !== want; i++) { T.hold(T.g().y > 250); T.step(1 / 60); }
      T.hold(false);
      return T.scT().st === want;
    }, [k, p, O.low, ver, O.real]);
    if (!ok) { console.log('scéna se nespustila:', name); continue; }
    let cur = 0;
    const files = [];
    for (const tt of times) {
      const st = await page.evaluate(([n]) => { const T = window.__t; for (let i = 0; i < n; i++) T.step(1 / 60); T.draw(); T.post(); return T.scT().st; }, [Math.round((tt - cur) * 60)]);
      cur = tt;
      const f = `${OUT}/sc-${name}-${String(tt.toFixed(2)).padStart(5, '0')}${SUF}.png`;
      await page.screenshot({ path: f });
      files.push(f);
      if (st === 'menu' || st === 'play') break;
    }
    if (O.sheet) {
      const py = "import sys\nfrom PIL import Image\nfs=sys.argv[3:];c=int(sys.argv[2]);ims=[Image.open(f).convert('RGB') for f in fs];w,h=ims[0].size;k=640/w;w2,h2=int(w*k),int(h*k);r=(len(ims)+c-1)//c\nS=Image.new('RGB',(c*w2+(c-1)*4,r*h2+(r-1)*4),(255,0,255))\nfor i,im in enumerate(ims): S.paste(im.resize((w2,h2),Image.LANCZOS),((i%c)*(w2+4),(i//c)*(h2+4)))\nS.save(sys.argv[1])";
      require('child_process').spawnSync('python3', ['-c', py, `${OUT}/pas-${name}${SUF}.png`, String(O.cols || 2), ...files]);
    }
  }
  console.log('hotovo', OUT, 'chyby:', errs);
  await browser.close();
  process.exit(errs.length ? 1 : 0);
})();
