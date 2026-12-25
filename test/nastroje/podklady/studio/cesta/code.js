(function(){
"use strict";
var HEAD=__HEAD__;
var SVG="http://www.w3.org/2000/svg";
var HUES=[["#4B5FA8","#35457F"],["#B07A2A","#855A1B"],["#2A7F86","#1C5C61"],["#A0475A","#763241"]];
var DX=[0,46,74,46,0,-46,-74,-46];
var planEl=document.getElementById("plan"),stateEl=document.getElementById("state");
var plan=JSON.parse(planEl.textContent),state=JSON.parse(stateEl.textContent);
if(!state.done)state.done={};
var app=document.getElementById("app");
var art=null,artKnown=false,dirty=false,timer=null,saveMsg="",saveWarn=false,openId=null;
var desk=null,deskState="";
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v);}catch(e){}return null;}
openId=ss("rozv-pop")||null;
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function sv(tag,at){var e=document.createElementNS(SVG,tag);for(var k in at)e.setAttribute(k,at[k]);return e;}
function isDone(id){return state.done[id]===true;}
function stepStat(s){var d=0;s.items.forEach(function(it){if(isDone(it.id))d++;});return {d:d,n:s.items.length};}
function trackStat(t){var d=0,n=0;t.steps.forEach(function(s){var x=stepStat(s);d+=x.d;n+=x.n;});return {d:d,n:n};}
function pct(x){return x.n?Math.round(100*x.d/x.n):0;}
function nowStep(){
  for(var i=0;i<plan.length;i++){var t=plan[i];if(!t.main)continue;
    for(var j=0;j<t.steps.length;j++){var x=stepStat(t.steps[j]);if(x.d<x.n)return {t:t,s:t.steps[j]};}}
  return null;}
function fmtDate(iso){var p=String(iso||"").split("-");return p.length===3?(Number(p[2])+". "+Number(p[1])+". "+p[0]):"";}
function setSave(msg,warn){saveMsg=msg;saveWarn=!!warn;var e=document.getElementById("save");if(e){e.textContent=msg;e.className="save"+(warn?" warn":"");}}
function mark(){
  var s=sv("svg",{viewBox:"0 0 48 48","class":"mark",role:"img","aria-label":"Znak studia Ostrakon Games"});
  s.appendChild(sv("path",{d:"M7 11 L29 4 L44 17 L39 39 L15 45 L4 29 Z",fill:"#D9A860",stroke:"#8A5A1E","stroke-width":"2","stroke-linejoin":"round"}));
  s.appendChild(sv("path",{d:"M29 4 L31 12 M44 17 L36 20 M4 29 L11 27",stroke:"#8A5A1E","stroke-width":"1.5",fill:"none","stroke-linecap":"round"}));
  s.appendChild(sv("circle",{cx:"18",cy:"24",r:"6.5",fill:"none",stroke:"#13202E","stroke-width":"2.6"}));
  s.appendChild(sv("path",{d:"M36 20.5 A6.5 6.5 0 1 0 36.5 28 L36.5 25 L32 25",fill:"none",stroke:"#13202E","stroke-width":"2.6","stroke-linecap":"round","stroke-linejoin":"round"}));
  return s;}
function check(){var s=sv("svg",{viewBox:"0 0 24 24","aria-hidden":"true"});s.appendChild(sv("path",{d:"M5 12.5l4.5 4.5L19 7.5",fill:"none",stroke:"currentColor","stroke-width":"3.2","stroke-linecap":"round","stroke-linejoin":"round"}));return s;}
function gateIcon(){var s=sv("svg",{viewBox:"0 0 24 24","aria-hidden":"true"});
  s.appendChild(sv("path",{d:"M4 21V9a8 8 0 0 1 16 0v12M4 21h16M9 21v-7h6v7",fill:"none",stroke:"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"}));return s;}
function goNow(){var ns=nowStep();if(!ns)return;openId=ns.s.id;ss("rozv-pop",openId);render();var e=document.getElementById("stop-"+ns.s.id);if(e)e.scrollIntoView({block:"start",behavior:"smooth"});}
function render(){
  app.textContent="";
  var all={d:0,n:0};plan.forEach(function(t){var x=trackStat(t);all.d+=x.d;all.n+=x.n;});
  var ns=nowStep();
  var bar=el("header","bar"),bi=el("div","bar-in");
  var id=el("div","id");id.appendChild(mark());
  var nm=el("div","names");nm.appendChild(el("div","studio","Ostrakon Games"));nm.appendChild(el("div","game","Rozvážka"));id.appendChild(nm);
  var ring=el("div","ring"),rs=sv("svg",{viewBox:"0 0 58 58","aria-hidden":"true"}),C=2*Math.PI*24;
  rs.appendChild(sv("circle",{cx:"29",cy:"29",r:"24",fill:"none",stroke:"rgba(255,255,255,.16)","stroke-width":"6"}));
  rs.appendChild(sv("circle",{cx:"29",cy:"29",r:"24",fill:"none",stroke:"#D9A860","stroke-width":"6","stroke-linecap":"round","stroke-dasharray":(C*pct(all)/100).toFixed(1)+" "+C.toFixed(1)}));
  ring.appendChild(rs);ring.appendChild(el("b",null,pct(all)+" %"));ring.setAttribute("role","img");ring.setAttribute("aria-label","Celkem hotovo "+pct(all)+" procent");id.appendChild(ring);
  bi.appendChild(id);
  var segs=el("div","segs");
  plan.forEach(function(t){var x=trackStat(t);var sg=el("div","seg"+(x.d===x.n?" full":""));sg.title=t.name+": "+x.d+" z "+x.n;var i=el("i");i.style.width=pct(x)+"%";sg.appendChild(i);segs.appendChild(sg);});
  bi.appendChild(segs);
  var meta=el("div","meta");
  if(ns){var nb=el("button","nowbtn");nb.type="button";nb.appendChild(el("span",null,"Teď: "));nb.appendChild(document.createTextNode(ns.s.name));nb.addEventListener("click",function(ev){ev.stopPropagation();goNow();});meta.appendChild(nb);}
  else meta.appendChild(el("span",null,"Všechno hotovo"));
  meta.appendChild(el("span","count",all.d+" / "+all.n));
  bi.appendChild(meta);
  var se=el("div","save"+(saveWarn?" warn":""),saveMsg);se.id="save";bi.appendChild(se);
  if(desk&&deskState==="available"){var ib=el("button","inst","Nainstalovat jako aplikaci");ib.type="button";
    ib.addEventListener("click",function(ev){ev.stopPropagation();try{desk.install.request().then(function(){deskState="installed";render();},function(){});}catch(e){}});bi.appendChild(ib);}
  bar.appendChild(bi);app.appendChild(bar);
  var main=el("main");
  plan.forEach(function(t,ti){
    var x=trackStat(t),hue=HUES[ti%HUES.length];
    var sec=el("section","unit");sec.id=t.id;sec.style.setProperty("--u",hue[0]);sec.style.setProperty("--u-shade",hue[1]);
    sec.style.setProperty("--u-soft","color-mix(in srgb,"+hue[0]+" 16%,var(--card))");
    var uh=el("div","uhead"),ul=el("div");
    ul.appendChild(el("div","eb",t.eb||""));ul.appendChild(el("h2",null,t.name));ul.appendChild(el("p",null,t.goal));
    uh.appendChild(ul);uh.appendChild(el("span","upill",x.d+" / "+x.n));sec.appendChild(uh);
    var path=el("div","path");
    t.steps.forEach(function(s,si){
      var sx=stepStat(s),isNow=!!(ns&&ns.s.id===s.id);
      var k=sx.d===sx.n?"full":(isNow?"isnow":(sx.d>0?"part":"todo"));
      var stop=el("div","stop "+k+(isNow&&k!=="isnow"?" isnow":""));stop.id="stop-"+s.id;stop.style.setProperty("--dx",DX[si%DX.length]+"px");
      if(isNow)stop.appendChild(el("div","tag","Teď"));
      var nb=el("button","node");nb.type="button";nb.style.setProperty("--p",pct(sx));
      nb.setAttribute("aria-expanded",openId===s.id?"true":"false");nb.setAttribute("aria-label",s.name+", hotovo "+sx.d+" z "+sx.n);
      var core=el("span","core");if(k==="full")core.appendChild(check());else core.textContent=String(si+1);nb.appendChild(core);
      nb.addEventListener("click",function(ev){ev.stopPropagation();openId=(openId===s.id)?null:s.id;ss("rozv-pop",openId);render();
        if(openId){var p=document.getElementById("pop");if(p)p.scrollIntoView({block:"nearest",behavior:"smooth"});}});
      stop.appendChild(nb);
      var lb=el("div","lbl",s.name);lb.appendChild(el("small",null,sx.d+" / "+sx.n));stop.appendChild(lb);
      if(openId===s.id)stop.appendChild(pop(s,sx));
      path.appendChild(stop);});
    sec.appendChild(path);
    if(t.gate){var g=el("div","gate");g.appendChild(gateIcon());var gt=el("div");gt.appendChild(el("b",null,"Brána"));gt.appendChild(document.createTextNode(t.gate));g.appendChild(gt);sec.appendChild(g);}
    main.appendChild(sec);});
  var ft=el("p","foot","Poslední změna "+fmtDate(state.updated)+". Odškrtnutí se ukládá pro všechna zařízení. Podrobnosti a zdroje jsou v dokumentu ");
  var fa=el("a",null,"Ostrakon Games – plán studia");fa.href="https://claude.ai/artifact/EANAvJkFvPoRoAV7Mpt9Va";ft.appendChild(fa);ft.appendChild(document.createTextNode("."));
  main.appendChild(ft);
  app.appendChild(main);
}
function pop(s,sx){
  var p=el("div","pop");p.id="pop";p.setAttribute("role","dialog");p.setAttribute("aria-label",s.name);
  p.addEventListener("click",function(ev){ev.stopPropagation();});
  var h=el("div","phead");h.appendChild(el("h3",null,s.name));
  var x=el("button","x","×");x.type="button";x.setAttribute("aria-label","Zavřít");x.addEventListener("click",function(){openId=null;ss("rozv-pop",null);render();});h.appendChild(x);p.appendChild(h);
  var pb=el("div","pbar"),pi=el("i");pi.style.width=pct(sx)+"%";pb.appendChild(pi);p.appendChild(pb);
  p.appendChild(el("div","pstat","Hotovo "+sx.d+" z "+sx.n));
  if(s.note)p.appendChild(el("p","note",s.note));
  var its=el("div","items");
  s.items.forEach(function(it){
    var row=el("div","item"+(isDone(it.id)?" on":""));
    var cb=el("input");cb.type="checkbox";cb.id="c-"+it.id;cb.checked=isDone(it.id);
    cb.addEventListener("change",function(){toggle(it.id,cb.checked);});
    var lb=el("label",null,it.t);lb.htmlFor=cb.id;
    row.appendChild(cb);row.appendChild(lb);row.appendChild(el("span","who",it.w));its.appendChild(row);});
  p.appendChild(its);return p;}
function toggle(id,on){
  if(on)state.done[id]=true;else delete state.done[id];
  state.updated=new Date().toISOString().slice(0,10);
  dirty=true;var y=window.scrollY;render();window.scrollTo(0,y);schedule();}
function schedule(){
  if(!artKnown){setSave("Čeká na uložení");return;}
  if(!art){setSave("Změny se tady neuloží, stránka je jen ke čtení",true);return;}
  setSave("Ukládám");clearTimeout(timer);timer=setTimeout(publish,1500);}
function buildDoc(){
  var css=document.getElementById("css").textContent,code=document.getElementById("code").textContent;
  var st=JSON.stringify(state).replace(/</g,"\\u003c");
  return '<!DOCTYPE html>\n<html lang="cs">\n<head>\n'+HEAD+'<style id="css">'+css+'</style>\n</head>\n<body>\n<div id="app"></div>\n'+
    '<script type="application/json" id="plan">'+planEl.textContent+'<\/script>\n<script type="application/json" id="state">'+st+'<\/script>\n'+
    '<script id="code">'+code+'<\/script>\n</body>\n</html>\n';}
function publish(){
  if(!art||!dirty)return;dirty=false;ss("rozv-y",String(window.scrollY));
  art.publish(buildDoc()).then(function(){setSave("Uloženo");},function(err){
    var c=String(err&&(err.code||err.message)||"");
    if(c.indexOf("conflict")>=0)setSave("Mezitím se uložila jiná změna, načítám novou verzi",true);
    else if(c.indexOf("not_")>=0)setSave("Změny se tady neuloží, stránka je jen ke čtení",true);
    else{dirty=true;setSave("Uložení se nepovedlo, zkus odškrtnout znovu",true);}});}
document.addEventListener("click",function(){if(openId){openId=null;ss("rozv-pop",null);render();}});
document.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&openId){openId=null;ss("rozv-pop",null);render();}});
render();
var y0=ss("rozv-y");if(y0){ss("rozv-y",null);window.scrollTo(0,Number(y0)||0);}
if(window.claude&&typeof window.claude.use==="function"){
  window.claude.use("artifact").then(function(a){art=a||null;artKnown=true;if(dirty)schedule();},
    function(){artKnown=true;if(dirty)schedule();});
  window.claude.use("desktop").then(function(d){if(!d||!d.install||typeof d.install.state!=="function")return null;desk=d;return d.install.state();})
    .then(function(s){if(s){deskState=String(s);render();}},function(){});
}else{artKnown=true;}
})();
