'use strict';
/* ---------- 沙灘 ---------- */
/* 每一條沙紋都單獨擺：k 是剪口、貼條或摺痕，f 是在沙灘上的高低 */
const RIPPLES=[
  {k:'strip',x:14,f:.13,w:5,p:[[0,0],[26,-7],[58,-5],[84,4],[121,3]]},
  {k:'fold',x:38,f:.165,w:1,p:[[0,0],[22,-4],[47,-1]]},
  {k:'slit',x:212,f:.10,w:3.4,p:[[0,4],[34,-3],[61,0]]},
  {k:'strip',x:-12,f:.35,w:8,p:[[0,-9],[20,3],[46,9],[74,-2],[88,-13]]},
  {k:'slit',x:30,f:.405,w:3,p:[[0,0],[17,3],[39,-2],[52,-7]]},
  {k:'strip',x:246,f:.43,w:4.4,p:[[0,3],[21,-5],[45,-3],[66,6],[97,5],[158,-8]]},
  {k:'fold',x:296,f:.47,w:1,p:[[0,0],[29,3],[60,-3],[96,-4]]},
  {k:'fold',x:92,f:.57,w:1,p:[[0,6],[24,-5],[52,-9],[86,-2],[113,7],[147,3]]},
  {k:'strip',x:118,f:.615,w:6.5,p:[[0,10],[26,-2],[54,-6],[71,-1]]},
  {k:'slit',x:326,f:.665,w:4,p:[[0,0],[23,-6],[78,-3]]},
  {k:'slit',x:18,f:.70,w:2.8,p:[[0,0],[12,-3],[29,-2]]},
  {k:'strip',x:206,f:.765,w:5.5,p:[[0,-4],[24,5],[58,8],[92,0],[112,-10],[131,-12]]},
  {k:'fold',x:252,f:.795,w:1,p:[[0,0],[20,-2],[42,2]]}];
function ripple(g,o,y,r){const pts=o.p.map(q=>[q[0]+o.x,q[1]+y]);
  if(o.k==='fold'){const d=snip(curve(pts),r,9,18,.6);g.lineCap='round';g.lineJoin='round';
    for(const[c,dy]of[[pal.mark[2]+'BF',1.3],[pal.mark[0]+'73',0]]){g.strokeStyle=c;g.lineWidth=1.1;trace(g,d.map(q=>[q[0],q[1]+dy]));g.stroke()}return}
  const s=sliver(pts,o.w,r);g.save();
  if(o.k==='strip'){g.shadowColor='rgba(70,50,22,.36)';g.shadowBlur=1.8*K;g.shadowOffsetX=.7*K;g.shadowOffsetY=1.9*K;g.fillStyle=pal.strip;trace(g,s);g.closePath();g.fill()}
  else{trace(g,s);g.closePath();g.fillStyle=pal.slitD;g.fill();g.clip();g.fillStyle=pal.slit;trace(g,s.map(q=>[q[0]+.8,q[1]+1.7]));g.closePath();g.fill()}
  g.restore()}

function shell(g,x,y,a,m=1){const big=p=>p.map(q=>[q[0]*m,q[1]*m]);
  const fan=[[-5,15],[-13,9],[-24,-3],[-25,-11],[-19,-17],[-14,-16],[-10,-24],[-3,-25],[0,-22],[5,-27],[12,-24],[13,-19],[20,-19],[25,-11],[22,-2],[12,10],[6,15]];
  const ribs=g=>{g.scale(m,m);g.lineCap='round';for(const[tx,ty,w]of[[-19,-9,1.5],[-12,-17,1.9],[-2,-20,1.5],[8,-20,2.1],[17,-13,1.6]]){
    g.strokeStyle='rgba(150,92,66,.62)';g.lineWidth=w;g.beginPath();g.moveTo(tx*.16,9);g.quadraticCurveTo(tx*.5,-2,tx,ty);g.stroke();
    g.strokeStyle='rgba(255,244,226,.6)';g.lineWidth=.8;g.beginPath();g.moveTo(tx*.16+1.2,9);g.quadraticCurveTo(tx*.5+1.4,-2,tx+1.4,ty);g.stroke()}};
  glue(g,piece(big([[-11,9],[-4,7],[5,8],[12,9],[10,16],[2,18],[-9,16]]),'#CFA387',{seed:71}),x+sin(-a)*2,y+2,a);
  glue(g,piece(big(fan),'#E6C3A6',{seed:72,inside:ribs}),x,y,a,1.1)}
function pebbles(g,x,y){
  const band=g=>{g.strokeStyle='#D8D2BF';g.lineWidth=4;g.beginPath();g.moveTo(-24,3);g.lineTo(-6,-3);g.lineTo(9,-2);g.lineTo(26,-9);g.stroke()};
  glue(g,piece([[-21,2],[-17,-10],[-4,-15],[11,-13],[21,-4],[19,8],[6,14],[-11,13]],'#8F9488',{seed:81,inside:band}),x,y,.12,1.1);
  glue(g,piece([[-11,1],[-8,-8],[3,-9],[11,-3],[9,6],[-3,9]],'#B9A88A',{seed:82}),x+24,y+11,-.3,.9)}

/* 海星：五隻腳長短不一，上面剪幾個小洞露出深色底 */
function starfish(g,x,y,a){const arm=[26,22,25,21,24],pts=[];for(let i=0;i<5;i++){const t=i*2*PI/5-PI/2+[0,.09,-.06,.08,-.05][i];
    pts.push([cos(t-.2)*arm[i]*.9,sin(t-.2)*arm[i]*.9],[cos(t)*arm[i]*1.06,sin(t)*arm[i]*1.06],[cos(t+.2)*arm[i]*.88,sin(t+.2)*arm[i]*.88],[cos(t+PI/5)*10,sin(t+PI/5)*10])}
  const dots=g=>{g.fillStyle='rgba(128,78,34,.55)';for(let i=0;i<5;i++){const t=i*2*PI/5-PI/2;for(const d of[6,11.5,16]){g.beginPath();g.ellipse(cos(t)*d+(i%2)*.8,sin(t)*d,1.5-d*.04,1.1,t,0,2*PI);g.fill()}}};
  glue(g,piece(pts,'#CF9A58',{seed:91,inside:dots}),x,y,a,1)}
/* 海草：三條彎彎的紙條疊在一起 */
function seaweed(g,x,y,a){const r=rng(55),strip=(pts,w,c,seed)=>glue(g,piece(bar(pts,[w*.5,w,w*.9,w*.25],r),c,{seed,raw:1}),x,y,a,.8);
  strip([[-34,6],[-18,-3],[4,3],[30,-9]],7,'#6F7F58',101);strip([[-20,0],[-8,-12],[8,-14],[18,-21]],5.5,'#83916A',102);strip([[-6,3],[10,10],[22,7],[36,12]],5.5,'#5F704E',103)}
function twig(g,x,y,a){const r=rng(66),strip=(pts,w,c,seed)=>glue(g,piece(bar(pts,[w,w*.9,w*.85,w*.6],r),c,{seed,raw:1}),x,y,a,.8);
  strip([[-4,0],[4,-9],[13,-14]],3.6,'#8F6F4B',112);strip([[-33,3],[-10,-1],[12,2],[31,-2]],6,'#A5835B',111)}
function clam(g,x,y,a){glue(g,piece([[-9,3],[-8,-4],[-2,-8],[5,-7],[9,-1],[8,5],[0,7]],'#EADFC9',{seed:121+(x|0),inside:g=>{g.strokeStyle='rgba(150,118,84,.5)';g.lineWidth=1;for(const k of[3.2,6.4]){g.beginPath();g.moveTo(-7,4-k*.6);g.quadraticCurveTo(0,-k*1.1,8,3-k*.6);g.stroke()}}}),x,y,a,.7)}
function chips(g,x,y){glue(g,piece([[-7,1],[-4,-6],[4,-6],[7,0],[3,6],[-4,5]],'#A59B88',{seed:131}),x,y,.2,.7);glue(g,piece([[-5,0],[-2,-4],[4,-3],[5,2],[0,4]],'#C7A58A',{seed:132}),x+15,y+5,-.3,.6)}

/* ---------- 地形 ---------- */
function zone(k,p){zones.push({k,p});outlines.push(p)}
/* 水窪：在沙紙上挖一個洞，露出底下兩層水色的紙 */
function pool(g,x,y,rx,ry){const s=x*7+ry|0,r=rng(s),p=moved(ring(rx,ry,s,.14),x,y),rim=ragged(p,r,1.6).map(q=>[x+(q[0]-x)*1.045,y+(q[1]-y)*1.07]);
  const hole=(q,c,sh)=>{g.save();trace(g,q);g.closePath();g.clip();const t=layer(rx*3,ry*3);t.fillStyle=c;t.fillRect(0,0,rx*3,ry*3);grain(t,s+3,.8);g.drawImage(t.canvas,x-rx*1.5,y-ry*1.5,rx*3,ry*3);t.canvas.width=0;
    /* 洞的影子：在洞外面鋪一張紙，讓它的影子落進洞裡 */
    g.shadowColor=`rgba(40,36,30,${sh})`;g.shadowBlur=5*K;g.shadowOffsetX=1.6*K;g.shadowOffsetY=4*K;g.fillStyle='#000';g.beginPath();g.rect(x-rx*2,y-ry*2,rx*4,ry*4);q.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();g.fill('evenodd');g.restore()};
  g.fillStyle=pal.core;trace(g,rim);g.closePath();g.fill();hole(p,pal.sea[1],.5);
  hole(moved(ring(rx*.6,ry*.52,s+5,.2),x-rx*.14,y+ry*.16),pal.sea[3],.4);
  g.fillStyle=pal.sea[0];for(const[a,b,w]of[[.18,-.5,.34],[-.5,-.2,.22]]){trace(g,sliver([[x+rx*a,y+ry*b],[x+rx*(a+w*.5),y+ry*(b-.07)],[x+rx*(a+w),y+ry*(b+.02)]],3,r));g.closePath();g.fill()}
  zone('pool',p)}
/* 岩石：剪刀剪的硬邊，疊三層灰紙 */
function rock(g,x,y,rx,ry){const s=x*5+rx|0,r=rng(s),hard=(a,b,q)=>{const n=10;return Array.from({length:n},(_,i)=>{const t=(i+(r()-.5)*.6)/n*2*PI,d=1+(r()-.5)*q;return[cos(t)*a*d,sin(t)*b*d]})};
  const p=hard(rx,ry,.2);glue(g,piece(p,'#8E918A',{seed:s,raw:1}),x,y,0,1.5);outlines.pop();
  const cracks=g=>{g.strokeStyle='rgba(74,72,62,.5)';g.lineJoin='round';for(const[a,b,c]of[[-.5,-.5,.2],[.1,.5,.5]]){g.lineWidth=1.5;g.beginPath();g.moveTo(rx*a,ry*b);g.lineTo(rx*(a+.2),ry*(b*.3));g.lineTo(rx*(a+.28),ry*(b*.3+.12));g.lineTo(rx*(a+c+.3),ry*(b*.1));g.stroke()}};
  glue(g,piece(hard(rx*.84,ry*.74,.2),'#A5A699',{seed:s+1,raw:1,inside:cracks}),x-rx*.05,y-ry*.1,0,.8);glue(g,piece(hard(rx*.34,ry*.36,.3),'#B7B6A6',{seed:s+2,raw:1}),x-rx*.36,y-ry*.28,0,.6);outlines.pop();
  zone('rock',moved(p,x,y))}
/* 沙洲：手撕的一片淺色沙紙，疊得比旁邊高 */
function sandbar(g,x,y,rx,ry){const s=x*3+rx|0,r=rng(s),p=ragged(ring(rx,ry,s,.15,13),r,1.5),c=pal;
  const raw=(q,f,h)=>{const t=layer(UW,UH);t.fillStyle=c.core;trace(t,moved(q,x,y));t.closePath();t.fill();t.fillStyle=f;trace(t,moved(ragged(q,r,1.2).map(v=>[v[0]*.975,v[1]*.955-.6]),x,y));t.closePath();t.fill();grain(t,s+9,.85);lay(g,t.canvas,h)};
  const light=mix(c.sand,c.core,c.night?.2:.45);raw(p,light,1.3);raw(ring(rx*.62,ry*.5,s+4,.2,10).map(q=>[q[0]+rx*.1,q[1]-ry*.12]),mix(light,c.core,.4),.8);
  for(const[a,b]of[[-.62,.34],[-.2,.62],[.36,.5]])ripple(g,{k:'slit',x:x+rx*a,w:3,p:[[0,0],[rx*.16,-3],[rx*.36,0]]},y+ry*b,r);
  zone('bar',moved(p,x,y))}
/* 海藻：一大叢交錯的長紙條 */
function kelp(g,x,y,rx,ry){const s=x*11+rx|0,r=rng(s),n=9,c=['#5F704E','#6F7F58','#83916A','#56694F'];
  for(let i=0;i<n;i++){const yy=-ry*.8+i/(n-1)*ry*1.6+(r()-.5)*6,w=rx*Math.sqrt(1-(yy/ry*.8)**2)*(.75+r()*.3),k=(r()-.5)*14,ox=(r()-.5)*rx*.3;
    glue(g,piece(bar([[-w+ox,yy+k],[-w*.4+ox,yy-k*.8],[w*.2+ox,yy+k*.7],[w+ox,yy-k]],[2,7+r()*3,8+r()*3,6,1.6],r),c[i%4],{seed:s+i,raw:1}),x,y,(r()-.5)*.14,.8);if(i%2)outlines.pop()}
  zones.push({k:'kelp',p:moved(ring(rx*.95,ry*.95,s,.06),x,y)})}
/* 沙蟹的洞：洞口旁邊有幾粒挖出來的沙 */
function burrow(g,x,y){const r=rng(x|0);for(const[a,b,w]of[[-17,5,5],[14,7,6],[19,0,4],[-12,10,4]]){glue(g,piece(ragged(ring(w,w*.7,x+a|0,.2,7),r,.6),'#D3C39C',{seed:140+w}),x+a,y+b,0,.5);outlines.pop()}
  const p=moved(ring(13,7.5,x|0,.1,9),x,y+2);g.fillStyle=pal.core;trace(g,p.map(q=>[x+(q[0]-x)*1.12,y+2+(q[1]-y-2)*1.2]));g.closePath();g.fill();g.fillStyle=pal.night?'#222A38':'#5C4A30';trace(g,p);g.closePath();g.fill();outlines.push(p)}

/* 名字 → 怎麼畫、哪裡不留腳印、會不會擋路 */
const DRAW={weed:[seaweed,[-16,2,15],[14,-2,15]],shell:[shell,[0,0,26]],clam:[clam,[0,0,9]],star:[starfish,[0,0,24]],twig:[twig,[-22,5,9],[-4,1,9],[16,-4,9]],pebbles:[pebbles,[0,0,23],[24,11,13]],chips:[chips,[0,0,8],[15,5,6]],
  bigshell:[(g,x,y,a)=>{shell(g,x,y,a,1.55);blocks.push({x,y,r:36})},[0,0,38]],hole:[burrow,[0,2,15]]};
const ZONE={pool,rock,bar:sandbar,kelp};

function buildGround(lv=0){const g=layer(UW,UH);longSun=!!LEVELS[lv].long;
  const Y=p=>p.map(q=>[q[0],q[1]*seaK]),top=286*seaK,at=f=>top+f*(UH-top),L=LEVELS[lv];
  if(L.skin)pal.ground(g,at,rng(lv+900));else{
  g.fillStyle=pal.base;g.fillRect(0,0,UW,UH);grain(g,11+lv,.8);
  const b=UH-96,e=[[-30,b+34],[24,b+30],[70,b+14],[116,b+17],[168,b+38],[232,b+42],[280,b+20],[330,b-6],[372,b-2],[420,b+12]];
  lay(g,sheet(curve(lv%2?e.map(q=>[UW-q[0],q[1]]).reverse():e),{seed:12+lv,face:pal.sand,core:pal.core,a:9,b:26}),.8);
  const r=rng(404);for(const o of ripplesFor(lv))ripple(g,o,at(o.f),r);
  /* 平常就濕濕的沙。海在 tide.js，因為它會動 */
  lay(g,sheet(Y(curve([[-30,262],[18,276],[78,309],[140,322],[196,304],[236,279],[288,272],[340,297],[420,306]])),{seed:13,face:pal.wet[0],core:pal.wet[1],torn:1.5}),.5)}
  for(const[k,x,f,a,h]of L.set){const y=at(f);
    const own=L.skin&&pal.things[k];
    if(ZONE[k])(own||ZONE[k])(g,x,y,a,h);
    else if(k==='pick')things.push({k,x,y,a:(x%7)/3-1});
    else if(k==='stone')things.push({k,x,y,r:14,roll:.2,gx:x,gy:y});
    else{const[draw,...hit]=DRAW[k];(own||draw)(g,x,y,a||0);if(own&&k==='bigshell')blocks.push({x,y,r:36});for(const[dx,dy,rad]of hit)props.push([x+dx,y+dy,rad]);if(k==='hole')things.push({k,x,y,h:0})}}
  longSun=false;return g.canvas}
