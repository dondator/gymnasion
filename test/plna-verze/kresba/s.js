// kreslicí knihovna návrhů města
let S=1;const R=()=>{S=(S*1664525+1013904223)>>>0;return S/4294967296},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
function mk(g,P){ // P = paleta a styl
const ink=P.ink||0,fill=(c)=>{g.fillStyle=c},poly=(pts,c,o)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(c){g.fillStyle=c;g.fill()}if(o!==0&&ink){g.strokeStyle=P.inkC;g.lineWidth=o||ink;g.lineJoin='round';g.stroke()}},
rect=(x,y,w,h,c,o)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,o),line=(pts,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()},
ell=(x,y,a,b,c,r)=>{g.beginPath();g.ellipse(x,y,a,b,r||0,0,7);if(c){g.fillStyle=c;g.fill()}},glow=(x,y,r,c,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a==null?1:a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
const fog=(y,h,c)=>{const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,c.replace('A)','0)'));q.addColorStop(1,c.replace('A)',P.fog+')'));g.fillStyle=q;g.fillRect(0,y,1600,h)};
const win=(x,y,w,h,L,arch)=>{const on=R()<L.lit,c=on?pick(L.won):L.wof;g.fillStyle=c;g.beginPath();if(arch){g.moveTo(x,y+h);g.lineTo(x,y+w/2);g.arc(x+w/2,y+w/2,w/2,Math.PI,0);g.lineTo(x+w,y+h)}else g.rect(x,y,w,h);g.fill();
 if(w>11){g.strokeStyle=L.sh;g.lineWidth=Math.max(1.5,w*.09);g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);g.moveTo(x,y+h*.38);g.lineTo(x+w,y+h*.38);g.stroke();g.fillStyle=L.li;g.fillRect(x-w*.18,y+h,w*1.36,Math.max(2,h*.07))}
 if(on&&w>11&&P.halo)glow(x+w/2,y+h/2,w*2.6,c,.16)};
// činžák 1890–1930: římsy, oblouky, mansarda, vikýře, komíny, antény
const dum=(x,b,w,h,L,k)=>{const y=b-h,rh=w*rr(.26,.4),t=pick([0,1,2]);rect(x,y,w,h+40,L.c);fill(L.sh);g.fillRect(x+w*.86,y,w*.14,h+40);
 if(t===0)poly([[x-6*k,y],[x+w*.1,y-rh],[x+w*.9,y-rh],[x+w+6*k,y]],L.r);else if(t===1)poly([[x-6*k,y],[x+w/2,y-rh*1.25],[x+w+6*k,y]],L.r);else{poly([[x-6*k,y],[x+w*.08,y-rh*.8],[x+w*.3,y-rh],[x+w*.7,y-rh],[x+w*.92,y-rh*.8],[x+w+6*k,y]],L.r)}
 // štít
 if(R()<.45&&w>110*k){const sw=w*.3,sx=x+w*.35;poly([[sx,y+2],[sx,y-rh*.55],[sx+sw*.2,y-rh*.75],[sx+sw*.5,y-rh*1.15],[sx+sw*.8,y-rh*.75],[sx+sw,y-rh*.55],[sx+sw,y+2]],L.c);win(sx+sw*.36,y-rh*.62,sw*.28,rh*.42,L,1)}else for(let i=0;i<2;i++){const vx=x+w*(.24+i*.36),vw=w*.14;if(t!==1)poly([[vx,y-rh*.2],[vx,y-rh*.55],[vx+vw/2,y-rh*.8],[vx+vw,y-rh*.55],[vx+vw,y-rh*.2]],L.c),win(vx+vw*.25,y-rh*.52,vw*.5,rh*.28,L)}
 // komíny
 const kn=R()<.8?1+Math.floor(R()*2):0;for(let i=0;i<kn;i++){const cx=x+w*pick([.14,.78,.64]),cw=14*k,ch=rr(34,60)*k;rect(cx,y-rh*.75-ch,cw,ch+10*k,L.c);rect(cx-3*k,y-rh*.75-ch-5*k,cw+6*k,6*k,L.li);if(P.smoke&&R()<.6)for(let q=0;q<5;q++)ell(cx+7*k+q*11*k,y-rh*.75-ch-(14+q*15)*k,(6+q*4)*k,(5+q*3)*k,P.smoke)}
 if(R()<.55){const ax=x+w*rr(.3,.7),ay=y-rh;line([[ax,ay+6],[ax,ay-46*k]],L.sh,2.2*k);for(let q=0;q<4;q++)line([[ax-(12-q*2)*k,ay-(42-q*8)*k],[ax+(12-q*2)*k,ay-(42-q*8)*k]],L.sh,1.6*k)}
 rect(x-5*k,y-4*k,w+10*k,9*k,L.li);const fl=Math.max(2,Math.floor(h/(58*k))),co=Math.max(2,Math.floor(w/(36*k))),ww=w/co;
 for(let f=0;f<fl;f++){for(let c=0;c<co;c++)win(x+ww*c+ww*.28,y+(20+f*58)*k,ww*.44,30*k,L,f===0);if(f<fl-1&&k>.5){fill(L.li);g.fillRect(x,y+(62+f*58)*k,w,2.4*k)}}};
const panel=(x,b,w,h,L,k)=>{const y=b-h;rect(x,y,w,h+40,L.c);fill(L.sh);g.fillRect(x+w*.9,y,w*.1,h+40);rect(x+w*.35,y-22*k,w*.18,24*k,L.sh);line([[x+w*.44,y-22*k],[x+w*.44,y-70*k]],L.sh,2.5*k);const fh=27*k,co=Math.floor(w/(30*k)),cw=w*.9/co;for(let f=0;f*fh<h;f++){fill(L.li);g.fillRect(x,y+f*fh,w*.9,1.6*k);for(let c=0;c<co;c++){const wx=x+c*cw+cw*.16;if(c%4===2){fill(L.sh);g.fillRect(x+c*cw+1,y+f*fh+6*k,cw-2,fh-8*k);if(R()<L.lit)fill(pick(L.won)),g.fillRect(wx,y+f*fh+7*k,cw*.5,11*k);fill(L.li);g.fillRect(x+c*cw+1,y+f*fh+19*k,cw-2,7*k)}else{fill(R()<L.lit?pick(L.won):L.wof);g.fillRect(wx,y+f*fh+7*k,cw*.68,13*k)}}}};
const sklo=(x,b,w,h,L,k)=>{const y=b-h,sl=rr(-.25,.25)*w;poly([[x,b+40],[x,y+Math.max(0,sl)],[x+w,y+Math.max(0,-sl)],[x+w,b+40]],L.c);g.save();g.beginPath();g.moveTo(x,b+40);g.lineTo(x,y+Math.max(0,sl));g.lineTo(x+w,y+Math.max(0,-sl));g.lineTo(x+w,b+40);g.clip();fill(L.li);for(let q=y;q<b;q+=16*k)g.fillRect(x,q,w,1.6*k);const n=Math.floor(w/(13*k));for(let c=0;c<n;c++)for(let q=y;q<b;q+=16*k)if(R()<L.lit*.8){fill(pick(L.won));g.globalAlpha=rr(.35,1);g.fillRect(x+c*w/n+1,q+3*k,w/n-2,10*k);g.globalAlpha=1}fill(L.sh);g.fillRect(x+w*.82,y-50,w*.18,h+90);g.restore();line([[x+w*.5,y+20],[x+w*.5,y-60*k]],L.sh,3*k);glow(x+w*.5,y-60*k,22*k,'#ff3b30',.9);ell(x+w*.5,y-60*k,3.4*k,3.4*k,'#ff6a5c')};
const jerab=(x,b,h,L,k)=>{const y=b-h,c=L.c;for(const d of[0,58*k])line([[x+d,b+30],[x+d*.8+6*k,y]],c,7*k);for(let q=0;q<6;q++)line([[x+2*k,b-q*h/6],[x+56*k,b-(q+1)*h/6]],c,3*k);line([[x-250*k,y-26*k],[x+130*k,y-4*k]],c,9*k);line([[x+30*k,y],[x+30*k,y-80*k],[x-220*k,y-26*k]],c,3.4*k);line([[x+30*k,y-80*k],[x+120*k,y-6*k]],c,3.4*k);rect(x+6*k,y-12*k,44*k,30*k,c);line([[x-190*k,y-22*k],[x-190*k,y+90*k]],c,2*k);rect(x-214*k,y+90*k,48*k,26*k,L.li);glow(x+30*k,y-82*k,20*k,'#ff3b30',.9)};
const kab=(x0,y0,x1,y1,s,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2,Math.max(y0,y1)+s,x1,y1);g.stroke()};
// dron: krabicové tělo, čtyři rotory, jedno oko, zásilka v kleštích
const dron=(x,y,k,o={})=>{g.save();g.translate(x,y);g.rotate(o.r||0);const d=P.dr;if(o.beam){g.save();g.globalCompositeOperation='lighter';const q=g.createLinearGradient(0,0,-430*k,190*k);q.addColorStop(0,d.beam);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.moveTo(-34*k,8*k);g.lineTo(-470*k,60*k);g.lineTo(-400*k,330*k);g.closePath();g.fill();g.restore()}
 for(const s of[-1,1]){line([[s*20*k,-6*k],[s*78*k,-22*k]],d.b2,7*k);rect(s*78*k-6*k,-32*k,12*k,18*k,d.b,ink*.7);g.globalAlpha=.55;ell(s*78*k,-35*k,46*k,4.5*k,d.rot);g.globalAlpha=1;ell(s*78*k,-35*k,5*k,4*k,d.b2)}
 poly([[-44*k,-16*k],[-28*k,-27*k],[30*k,-27*k],[46*k,-14*k],[40*k,14*k],[-34*k,16*k]],d.b);poly([[-44*k,-16*k],[-28*k,-27*k],[30*k,-27*k],[46*k,-14*k]],d.li,0);rect(2*k,-9*k,30*k,5*k,d.ac,0);rect(2*k,0,18*k,4*k,d.ac,0);
 ell(-28*k,0,13*k,13*k,'#0a0c14');ell(-29*k,0,8*k,8*k,d.eye);ell(-31*k,-3*k,2.6*k,2.6*k,'#fff');glow(-29*k,0,46*k,d.eye,.8);
 if(!o.bez){line([[-16*k,15*k],[-20*k,28*k]],d.b2,4*k);line([[20*k,14*k],[24*k,28*k]],d.b2,4*k);rect(-24*k,28*k,52*k,34*k,d.box,ink*.7);rect(-2*k,28*k,8*k,34*k,d.box2,0)}g.restore()};
// kurýr: dospělé proporce, let v náklonu, přilba s hledím, bunda, raketový batoh a balík
// o: r náklon, b:0 bez balíku, fl síla plamene (1), sv posun cípu šály, lg pootočení nohou
const kur=(x,y,k,o={})=>{const c=P.ku;g.save();g.translate(x,y);g.rotate(o.r==null?-.2:o.r);g.scale(k,k);const I=ink?ink/k*.9:0,pl=(p,f)=>{g.beginPath();p.forEach((q,i)=>{if(q.length===2)i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);else g.quadraticCurveTo(q[0],q[1],q[2],q[3])});g.closePath();g.fillStyle=f;g.fill();if(I){g.strokeStyle=P.inkC;g.lineWidth=I;g.lineJoin='round';g.stroke()}};
 // plamen
 g.save();g.globalCompositeOperation=ink?'source-over':'lighter';const FL=o.fl==null?1:o.fl,SV=o.sv||0,LG=o.lg||0,noha=(f)=>{g.save();g.translate(-4,4);g.rotate(LG);g.translate(4,-4);f();g.restore()};for(const[a,b,f]of[[150,17,c.f1],[108,11,c.f2],[62,6,'#fff']])pl([[-40,-34],[-60,-34-b,-46-a*FL,-20+b*.3],[-60,-16+b*.5,-40,-16]],f);g.restore();glow(-90,-24,150*Math.max(.5,FL),c.f1,.5*Math.min(1,FL));
 // zadní noha a ruka
 noha(()=>{pl([[-4,10],[-46,14],[-92,30],[-136,30],[-138,20],[-98,14],[-54,-4],[-8,-10]],c.p2);pl([[-134,31],[-158,36],[-163,24],[-136,18]],c.bo)});
 pl([[66,2],[92,24],[122,26],[124,16],[98,10],[80,-8]],c.j2);
 // přední noha
 noha(()=>{pl([[2,16],[-36,26],[-78,50],[-122,62],[-126,50],[-86,34],[-50,6],[-6,-8]],c.p1);pl([[-119,64],[-146,76],[-154,62],[-125,48]],c.bo)});
 // batoh s raketou
 pl([[-44,-44],[28,-50],[40,-40],[40,-24],[28,-14],[-44,-8]],c.rk);pl([[-44,-44],[28,-50],[40,-40],[-44,-32]],c.rk2);pl([[-44,-46],[-60,-40],[-60,-12],[-44,-6]],c.bo);pl([[-20,-46],[-44,-70],[-40,-44]],c.ac);
 // trup
 pl([[-10,-18],[20,-28,62,-26],[82,-22],[84,0],[70,12],[30,18],[-4,18]],c.j1);pl([[-10,2],[30,6],[72,4],[70,12],[30,18],[-4,18]],c.j2);g.fillStyle=c.ac;g.beginPath();g.moveTo(24,-27);g.lineTo(34,-27.5);g.lineTo(38,17);g.lineTo(28,18);g.fill();
 // balík na popruhu
 if(o.b!==0){pl([[-18,18],[22,24],[16,56],[-24,50]],c.ba);g.strokeStyle=c.pr;g.lineWidth=4;g.beginPath();g.moveTo(2,21);g.lineTo(-4,53);g.moveTo(-21,34);g.lineTo(19,40);g.stroke()}
 // přední ruka
 pl([[62,-18],[78,-16],[104,2],[140,-4],[142,8],[104,18],[86,12],[62,2]],c.j1);pl([[139,-6],[156,-9],[162,-1],[154,8],[141,9]],c.bo);
 // hlava: krk, přilba, hledí, šála
 pl([[70,-22],[94,-30],[98,-8],[78,0]],c.sk);g.save();g.translate(-7,4);pl([[86,-30],[88,-52,110,-54],[132,-52,134,-30],[134,-16,122,-9],[102,-6],[90,-12]],c.he);pl([[110,-42],[132,-40],[135,-26],[128,-17],[110,-20]],c.vi);g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.moveTo(116,-38);g.lineTo(127,-37);g.lineTo(121,-25);g.lineTo(114,-26);g.fill();
 g.restore();if(!I){g.strokeStyle=c.rim;g.lineWidth=2.6;g.beginPath();g.moveTo(81,-34);g.quadraticCurveTo(87,-49,105,-48.5);g.quadraticCurveTo(121,-47,125,-34);g.moveTo(-42,-44);g.lineTo(28,-50);g.moveTo(46,-26.5);g.lineTo(80,-22);g.stroke()}
 pl([[84,-14],[60,-22,40,-44+SV*.25],[14,-62+SV*.7,-16,-60+SV],[6,-52+SV*.8,26,-34+SV*.3],[50,-8,80,-2]],c.sa);g.restore()};
return{g,poly,rect,line,ell,glow,fog,dum,panel,sklo,jerab,kab,dron,kur,fill}}
const row=(f,y,y2,wa,wb,ha,hb,L,k,gap)=>{let x=-60;while(x<1660){const w=rr(wa,wb);f(x,rr(y,y2),w,rr(ha,hb),L,k);x+=w+(gap||0)*R()}};
const desc=(g,a,b)=>{};
