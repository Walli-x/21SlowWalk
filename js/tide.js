'use strict';
/* ---------- 海：五張會動的紙 ----------
   由下往上是兩張描圖紙（淺水，看得到底下）和三張不透明的海紙。
   漲潮時描圖紙漫過整片沙灘，深色的海只往前推一點點。 */
const FOLLOW=[1,.64,.1,.06,.03];        /* 每一張跟著潮水走多少 */
const V1=[[-30,238],[16,252],[60,273],[112,285],[160,279],[205,256],[244,241],[290,248],[334,271],[378,269],[420,252]];
const V2=[[-30,206],[20,221],[66,256],[104,281],[142,284],[174,262],[196,232],[240,220],[282,229],[312,256],[348,272],[384,256],[420,230]];
let sea=[],wetSand,front=[],fullTide=500;
const LOW=[1,1,1,.7,.45];               /* 大退潮時，每一張往後退多少 */
/* a：潮水前進多少；base：步步高時站穩的水位；low：退得更遠；wet：沙還有多濕 */
const water={a:0,base:0,low:0,wetAt:0,wet:0};
let time=0;

/* 剪一張往上延伸得夠長的海紙，影子先烤進去；veil 是描圖紙的透明度 */
function cutSheet(edge,o){
  const y0=o.top,w=UW+80,h=max(...edge.map(q=>q[1]))+22-y0,r=rng(o.seed),cutOut=(p,c)=>{const g=layer(w,h);g.translate(40,-y0);g.fillStyle=c;trace(g,[[-34,y0-4],...p,[UW+34,y0-4]]);g.closePath();g.fill();return g};
  const rip=tear(edge,r,pal.cut??3.4),d=[r()*6,r()*6];let n=0;
  const core=cutOut(rip,pal.rim),face=cutOut(rip.map(q=>{n=n*.5+(r()-.5)*1.5;return[q[0],q[1]-max(1,o.torn*(1+.5*sin(q[0]/23+d[0])+.32*sin(q[0]/9+d[1])))+n]}),o.face);
  grain(core,o.seed+50,.7);grain(face,o.seed,.8);
  if(pal.wave){face.save();face.globalCompositeOperation='source-atop';pal.wave(face,o.i,y0,h,r);face.restore()}
  for(const g of[core,face]){g.globalCompositeOperation='destination-out';g.fillStyle='#000';const q=rng(o.seed+9);for(const k of o.holes||[]){trace(g,sliver(k.p,k.w,q));g.closePath();g.fill()}g.globalCompositeOperation='source-over'}
  const out=layer(w,h),all=(g,img)=>g.drawImage(img,0,0,w,h);
  if(o.veil){const keep=layer(w,h);all(keep,core.canvas);lay(out,keep.canvas,o.lift,w,h);
    out.globalCompositeOperation='destination-out';all(out,core.canvas);
    core.save();core.setTransform(K,0,0,K,0,0);core.globalCompositeOperation='destination-out';all(core,face.canvas);core.restore();
    out.globalCompositeOperation='source-over';all(out,core.canvas);out.globalAlpha=o.veil;all(out,face.canvas)}
  else{const g=layer(w,h);all(g,core.canvas);all(g,face.canvas);lay(out,g.canvas,o.lift,w,h)}
  core.canvas.width=face.canvas.width=0;
  return{img:out.canvas,x:-40,y:y0,w,h}}

const Yk=p=>p.map(q=>[q[0],q[1]*seaK]);
/* 量好潮水要走多遠、前緣的形狀 */
let shore,high;
function measureSea(){shore=curve(Yk(V1));high=min(...shore.map(q=>q[1]));fullTide=UH-60-high;
  front=[];for(let x=-30,i=0;x<=UW+30;x+=2){while(i<shore.length-1&&shore[i+1][0]<x)i++;front.push(shore[i][1])}}
/* 剪第 i 張海紙，由下往上 0 到 4 */
function buildSheet(i){const H=h=>h.map(o=>({w:o.w,p:Yk(o.p)})),top=-fullTide*FOLLOW[i]-24,tall=high-fullTide*(FOLLOW[i]-FOLLOW[2])-70,face=pal.sea[i],seaSheet=(e,o)=>cutSheet(pal.edge?pal.edge(e,i):e,{...o,i,...(pal.wave?{holes:[]}:{}),...(pal.torn!==undefined?{torn:pal.torn}:{}),...(o.veil&&pal.veil?{veil:pal.veil}:{})});
  return[
    ()=>seaSheet(shore,{seed:14,face,torn:4.6,lift:.8,veil:.58,top:tall}),
    ()=>seaSheet(curve(Yk(V2)),{seed:19,face,torn:3.2,lift:.7,veil:.5,top:tall}),
    ()=>seaSheet(curve(Yk([[-30,194],[12,206],[40,236],[84,266],[126,268],[156,249],[168,221],[204,200],[256,197],[292,214],[318,242],[350,250],[376,231],[420,202]])),{seed:15,face,torn:3.4,lift:1.1,top,
      holes:H([{w:7,p:[[44,210],[66,224],[94,226],[112,216]]},{w:4.6,p:[[82,241],[99,245],[114,240]]},{w:5.4,p:[[306,210],[326,218],[349,212]]}])}),
    ()=>seaSheet(Yk(lobes(-22,[[58,20,.8,140,150],[86,31,1.25,150,146],[40,13,.9,146,154],[70,27,.7,154,141],[112,36,1.15,141,132],[34,12,1,132,138],[60,24,.85,138,130]])),{seed:16,face,torn:3,lift:1.05,top,
      holes:H([{w:5,p:[[58,150],[78,160],[101,157]]},{w:7,p:[[246,136],[270,149],[303,145]]},{w:4,p:[[262,127],[277,131],[290,129]]}])}),
    ()=>seaSheet(curve(Yk([[-30,88],[40,101],[108,104],[176,91],[238,71],[300,66],[356,80],[420,97]])),{seed:17,face,torn:3.6,lift:1.1,top,
      holes:H([{w:5.6,p:[[66,72],[104,76],[151,68]]},{w:4.4,p:[[286,44],[316,41],[338,45]]}])})][i]()}
/* 濕沙的深色：形狀就是潮水到過的邊 */
function buildWetSand(){const y0=high-fullTide-90*seaK-20,w=UW+80,h=max(...shore.map(q=>q[1]))+14-y0,g=layer(w,h,K/2);g.translate(40,-y0);g.fillStyle=pal.damp;trace(g,[[-34,y0],...tear(shore,rng(23),5),[UW+34,y0]]);g.closePath();g.fill();
  return{img:g.canvas,x:-40,y:y0,w,h}}

const lap=i=>calm.matches?0:(sin(time*.8+i*1.3)*.5+.5)*[9,7,4,3,2][i];
const sway=i=>calm.matches?0:LEVELS[level].wind?sin(time*1.1+i*2)*[6,8,8,7,6][i]+sin(time*2.9+i)*2:sin(time*.43+i*2)*[3,4,3,2.5,2][i];
/* 水的前緣在哪裡 */
const frontAt=x=>front[clamp(round((x-sway(0)+30)/2),0,front.length-1)]+water.a-water.low+lap(0);
const flooded=(x,y)=>y<frontAt(x);
function drawWet(g){if(water.wet<.01)return;g.save();g.globalAlpha=(exitOf()?.12:.3)*water.wet;g.drawImage(wetSand.img,wetSand.x,wetSand.y+water.wetAt-water.low,wetSand.w,wetSand.h);g.restore()}
function drawSea(g){sea.forEach((s,i)=>g.drawImage(s.img,s.x+sway(i),s.y+water.a*FOLLOW[i]-water.low*LOW[i]+lap(i),s.w,s.h))}

/* 水蓋到的地方，足跡被往下拖糊一點、再淡掉一點，重複很多次 */
let washClock=0;
function wash(dt){washClock+=dt;if(washClock<.09)return;washClock=0;
  const g=marks.getContext('2d');g.save();g.beginPath();g.moveTo(-5,-5);for(let x=-5;x<=UW+5;x+=5)g.lineTo(x,frontAt(x)-5);g.lineTo(UW+5,-5);g.closePath();g.clip();
  g.globalAlpha=.34;g.drawImage(marks,(sin(time*3)*.7),1.5,UW,UH);
  g.globalAlpha=.2;g.globalCompositeOperation='destination-out';g.fillRect(0,0,UW,UH);g.restore();
  const dry=p=>!flooded(p.x,p.y+6);prints=prints.filter(dry);echoes=echoes.filter(dry)}
function wipeMarks(){const g=marks.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,marks.width,marks.height);g.restore();prints=[]}

/* ---------- 一關的節奏 ---------- */
const LAST={omen:3.4,rise:7.5,high:1.9,fall:5.6};
let phase='walk',clock=0,awake=false;   /* awake：這一關已經有人碰過了 */
const ease=t=>t*t*(3-2*t);
function next(p){phase=p;clock=0}
const soak=dt=>{water.wetAt=max(water.wet<.02?0:water.wetAt,water.a);water.wet=min(1,water.wet+dt*1.5)};
/* 散步時水位該在哪裡：大部分的關是 0，有些關中途會動 */
function walkLevel(L,q){let a=0;
  for(const w of L.waves||[])a=max(a,fullTide*.46*Math.pow(sin(PI*clamp((q-w)/.24,0,1)),1.3));
  if(L.creep){const s=q*3.4,i=min(3,s|0);water.base=fullTide*L.creep*(i+(i<3?ease(clamp((s-i)*2.4-1.4,0,1)):0))/3;a=max(a,water.base)}
  return a}
function stepTide(dt){const L=LEVELS[level],t=()=>min(1,clock/LAST[phase]);if(phase==='walk')stepWake(dt);
  if(phase==='walk'){if(awake)clock+=dt;const q=clock/L.walk,a=walkLevel(L,q);
    if(a>water.a+.01)soak(dt);else water.wet=max(0,water.wet-dt/9);
    water.a=a;if(a>4)wash(dt);
    /* 沒什麼足跡就不急著漲潮，慢慢等；正畫到一半，也多等幾秒 */
    if(q>=1&&steps>=12&&!(drawing()&&finger.down&&clock<L.walk+6)){next('omen');say('潮水要來了','先把足跡拓下來',3)}return}
  if(phase==='rub'){if(stepRub(dt)){next('dig');startDig()}return}
  if(phase==='dig'){if(stepDig(dt))next('rise');return}
  stepWake(dt);
  clock+=dt;
  if(phase==='omen'){water.a=water.base+34*Math.pow(sin(PI*2*t()),2)*(.6+.4*t());if(t()>=1){water.a=water.base;next('rub');startRub()}}
  else if(phase==='rise'){
    /* 一波一波往上推，每推一次喘一口氣 */
    const q=t();water.a=max(water.a,(fullTide+water.low)*ease(q)-sin(q*PI*6)*24*sin(PI*q));soak(dt);wash(dt);if(q>=1)next('high')}
  else if(phase==='high'){
    /* 水蓋滿的時候，底下換成下一關 */
    if(clock<.25)wash(dt);else if(ready||jobs.length){const was=water.low;swapScene();water.low=LEVELS[level].low||0;water.a+=water.low-was;water.wetAt=water.a;water.base=0}
    if(t()>=1){next('fall');announce()}}
  else if(phase==='fall'){const q=t();water.a=max(0,(fullTide+water.low)*(1-ease(q))+sin(q*PI*4)*12*sin(PI*q));if(q>=1){water.a=0;awake=finger.down;next('walk');if(finale)playFilm(openCard)}}}
