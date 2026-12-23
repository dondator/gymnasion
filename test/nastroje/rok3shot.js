// Rok 3 „Svítání“ (prototyp): tentýž snímek v nové a dnešní paletě, čtyři kapitoly + telefon. node rok3shot.js složka
const { open } = require('./h.js');
const OUT = process.argv[2] || '/tmp/rok3';
require('fs').mkdirSync(OUT, { recursive: true });
const C = [['les', 0, 20], ['mesto', 1, 70], ['mraky', 2, 20], ['pol', 3, 20], ['tel', 0, 20, [844, 390]]].map(([name, p, t0, vp]) => ({ name, p, t0, vp, yr: 3, seed: 32, ts: [t0 + 9 - 120] }));
(async () => {
  for (const c of C) {
    const [w,h]=c.vp||[1280,720];
    const { browser, page, errs } = await open({ width: w, height: h }, { touch: w<1000, ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3, 'xm:T-host:lowfx': !!c.low } });
    await page.evaluate((c)=>{ let s=c.seed||5; Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
      window.__god=true; window.__frz=true; const T=__t; T.sec(12); T.set('yr',c.fly?1:(c.yr||2)); T.set('yOld',0); T.set('ycU',4); T.set('tut',3); T.set('norev',1); T.set('upl',{});
      if(c.fly){ T.set('k21on',true);} T.set('yPick',!c.fly); if(!c.fly) T.y16do.yStartSet(0);
      if(c.fly&&T.k21do) (T.k21do.on||(()=>{}))(true);
      if(c.fly) T.k21do.go(); else T.start(); T.hold(false); if(c.T) (T.k32().PR.T=c.T);
      // na konec kapitoly p rychle
      for(let k=0;k<=c.p;k++){ T.setT(k<c.p?119.9:c.t0||119.9-20); const n=k<c.p?30:0; for(let i=0;i<n;i++){T.step(1/60);} }
      window.__tt=()=>{const G=T.g(); return (G.pas===c.p?G.t-120:(G.t));};
      window.__fly=(to)=>{ let n=0; while(window.__tt()<to-1e-6&&n++<5000){ const G=T.g();
          const X=G.PX, near=G.obs.filter(o=>o.x>X-60&&o.x<X+300);
          // nejlepší výška: mimo překážky, u dárků
          let best=1e9,ty=250; for(let yy=70;yy<430;yy+=12){ let q=Math.abs(yy-250)*.15+Math.abs(yy-G.y)*.12; const pr=G.prs.find(p=>p.x>X&&p.x<X+200); if(pr) q+=Math.abs(pr.y-yy)*.4;
            for(const o of near){ const dx=Math.cos(o.a)*o.len/2,dy=Math.sin(o.a)*o.len/2; let d=1e9; for(let u=-1;u<=1;u+=.1) { const ex=o.x+dx*u, ey=o.y+dy*u; d=Math.min(d,Math.abs(ey-yy)+ (Math.abs(ex-X)>150?60:0)); } if(d<85) q+=(85-d)*6; } if(q<best){best=q;ty=yy;} }
          T.hold(G.y+G.vy*0.13>ty); T.step(1/60); if(n%6==0) T.draw();} T.draw(); T.post(); return [window.__tt().toFixed(2),n,T.g().pas,T.g().obs.filter(o=>o.x>-40&&o.x<1000).map(o=>o.k+Math.round(o.x)).join(' '),JSON.stringify((()=>{const q=T.k32();delete q.PR;return q;})())]; };
    }, c);
    const r = await page.evaluate((x) => __fly(x), c.ts[0]); console.log(c.name, JSON.stringify(r));
    for (const on of [true, false]) {
      await page.evaluate((on) => { __t.rok3(on); for (let i = 0; i < 10; i++) __t.draw(); __t.post(); }, on);
      await page.waitForTimeout(80); await page.screenshot({ path: `${OUT}/${c.name}-${on ? 'svitani' : 'noc'}.png` });
    }
    console.log(errs.slice(0,3)); await browser.close();
  }
})();
