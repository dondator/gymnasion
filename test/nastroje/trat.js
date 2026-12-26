// K36: otisk trati (překážky, dárky, koule, bonusy při vzniku) pro 60 pevných letů: město po úsecích, roky 2 a 3. Asi 2 min.
// Stejná trať ve dvou verzích: HRA=stara.html node trat.js a.txt; node trat.js b.txt; cmp a.txt b.txt
// K42: ROKY='[2,4,5,-1]' = které roky (0 = rok 1, -1 = Rudý měsíc, celé kolo), LETU=4 = letů na rok.
// K60: RMS=955 = délka letu Rudého měsíce v s (955 = skoro celá kola 1 a 2; ta musí být shodná s verzí před K60).
// Hodiny a Math.random jsou zmrazené už před načtením stránky, jinak se dva běhy téže verze liší (roky 2+).
// K84: K84=1 = lety Rudého měsíce s tabulkou Týden (cedulky soupeřů v letu zapnuté); otisk musí být stejný jako bez ní.
// Vypíše i městské překážky: n = počty druhů, tri = tři stejné za sebou, pair = stejné vidět zároveň (obojí má být 0), two = snímky se dvěma.
const { open } = require('./h.js'); const crypto=require('crypto');
(async () => { const { browser, page, errs } = await open({ width: 1280, height: 720 }, { ls: { 'xm:T-host:intro': 1, 'xm:T-host:tut': 3 } });
 await page.addInitScript(()=>{ let s=4242; Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296); window.__CL=1700000000000; Date.now=()=>window.__CL; performance.now=()=>window.__CL-1699999990000; window.requestAnimationFrame=()=>0; });
 await page.reload(); await page.waitForTimeout(900);
 const RK=JSON.parse(process.env.ROKY||'[0,2,3]'); const r = await page.evaluate(([RK, RN, RMS, K84]) => { window.requestAnimationFrame=()=>0;  const T=__t, out=[], cn={n:[0,0,0],same:0,tri:0,pair:0,seq:'',two:0,lens:[]};
  for (const yr of RK) for (let sd=1; sd<=RN; sd++) { let s=sd*77; Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
   window.__CL=1700000000000+sd*37; window.__god=true; T.menu(); T.set('tut',3); T.set('norev',1); T.set('upl',{});
   T.set('k21on',false); if(yr<0){T.sec(12);T.set('yr',3);T.set('k21on',true);} else if(yr){T.sec(12);T.set('yr',yr);T.set('yOld',0);T.set('ycU',7);T.set('yPick',true);T.y16do.yStartSet(2);} else {T.set('yPick',false);T.sec(3+sd%3);}
   if(K84&&yr<0){const W=[[3,371340],[9,148900],[14,83200],[20,41480],[21,41000],[22,40500],[30,29760],[41,18200],[55,4000]].map(([n,sc],i)=>({pos:i+1,display_name:'Hráč '+n,score:sc,is_me:i===3}));T.lbBoard({week:W});T.k84do.rows(W);} if(yr<0)T.k21do.go(); else T.start(); if(yr<0&&T.k84&&T.k84().on)cn.k84=(cn.k84||0)+T.k84().G.length; T.pause(false); const L=[]; const seen=new WeakSet(); let last=[];
   for(let i=0;i<60*(yr<0?RMS:yr?130:39);i++){ let G=T.g(); if(G.st!=='play')break; T.hold(G.y+G.vy*.13>200+110*Math.sin(i/70)); T.step(1/60); if(i%24===0)T.draw(); G=T.g();
     for(const [n,A] of [['o',G.obs],['p',G.prs],['b',G.balls],['u',G.pus]]) for(const q of A) if(!seen.has(q)){seen.add(q); L.push([n,i,q.k,q.x,q.y,q.len,q.a,q.spin,q.bob,q.ph,q.c]);
       if(n==='o'&&q.k==='ic'&&G.pas===1&&q.ck!=null){cn.n[q.ck]++; cn.lens.push(q.len|0); if(sd<4)cn.seq+=q.ck; if(last[0]===q.ck){cn.same++; if(last[1]===q.ck)cn.tri++;} last=[q.ck,last[0]];}}
     const vis=G.obs.filter(o=>o.k==='ic'&&!o.gone&&o.pz===1&&o.x>-25&&o.x<1305&&o.ck!=null); if(vis.length>1){cn.two++; if(new Set(vis.map(o=>o.ck)).size<Math.min(3,vis.length))cn.pair++;} }
   if(sd<4)cn.seq+=' '; const G=T.g(); L.push([G.y,G.t,T.state().score]); out.push([yr,sd,L.length,L.filter(q=>q[0]==='o').length,JSON.stringify(L)]); }
  cn.lens.sort((a,b)=>a-b); cn.lens=[0,.1,.25,.5,.75,.9,.97,1].map(p=>cn.lens[Math.min(cn.lens.length-1,cn.lens.length*p|0)]); return [out,cn]; }, [RK, +process.env.LETU || 20, +process.env.RMS || 500, !!process.env.K84]);
 const h=r[0].map(q=>[q[0],q[1],q[2],q[3],crypto.createHash('sha1').update(q[4]).digest('hex').slice(0,12)].join(' '));
 require('fs').writeFileSync(process.argv[2]||'/tmp/trat.txt',h.join('\n')+'\n'); console.log(h.length,'letů, překážek',r[0].reduce((a,q)=>a+q[3],0),'záznamů',r[0].reduce((a,q)=>a+q[2],0),JSON.stringify(r[1]),errs.slice(0,3)); await browser.close(); })();
