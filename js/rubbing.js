'use strict';
/* ---------- 拓印 ----------
   原理和碑拓一樣：紙鋪在沙上拍墨，凸的地方上墨，凹下去的足跡留白。
   螃蟹是第二塊版，用紅色套印，故意沒有對得很準。 */
const KEY='slow-walk.book.v2';
let pages=Array(21).fill(null),finale=false,quote=null;      /* 第幾關就是第幾頁；quote：A5 上配的是哪一句 */
try{const b=JSON.parse(localStorage.getItem(KEY));if(b&&Array.isArray(b.pages)){pages=pages.map((_,i)=>b.pages[i]||null);level=nextLevel=clamp(b.level|0,0,20);col=hexes(b.col);quote=b.quote||null}}catch(_){}
/* 存不了也能繼續玩；空間滿了就先讓出書架上頁數最少的一本，手上這本優先 */
function saveBook(){const s=JSON.stringify({level:opening?home:nextLevel,pages,col,quote});for(;;)try{localStorage.setItem(KEY,s);return}catch(_){if(!shelf.length)return;
  shelf.splice(shelf.indexOf(shelf.reduce((a,b)=>count(b)<count(a)?b:a)),1);try{localStorage.setItem(SHELF,JSON.stringify(shelf))}catch(_){return}}}
/* 書架：換新的一本時，舊的收在這裡，可以拿回來。放不下就先丟頁數最少的，剛收的那本不丟 */
const SHELF='slow-walk.shelf.v1',count=b=>b.pages.filter(Boolean).length;
let shelf=[];try{const s=JSON.parse(localStorage.getItem(SHELF));if(Array.isArray(s))shelf=s.filter(b=>b&&Array.isArray(b.pages))}catch(_){}
function saveShelf(fresh){for(;;){const s=JSON.stringify(shelf);let ok=shelf.length<=6&&s.length<17e5;if(ok||shelf.length<2)try{localStorage.setItem(SHELF,s);return}catch(_){ok=false}
    const old=shelf.filter(b=>b!==fresh);if(!old.length)return;shelf.splice(shelf.indexOf(old.reduce((a,b)=>count(b)<count(a)?b:a)),1)}}
function openPages(b){col=hexes(b.col);quote=b.quote||null;rollP=null;dressPage();hand=buildHand();pages=Array(21).fill(null).map((_,i)=>b.pages[i]||null);thumbs.fill(null);const lv=pages.findLastIndex(Boolean);if(lv<0)thumb.getContext('2d').clearRect(0,0,thumb.width,thumb.height);else showLatest(lv)}
function freshBook(){if(pages.some(Boolean)){const b={level:home,pages,col:bookCol,quote};shelf.push(b);saveShelf(b)}openPages({pages:[],col:col===bookCol?null:col})}   /* 剛剛才挑的顏色，帶到新的這本 */
/* 和書架最上面那本對調；一直按就會輪過每一本 */
function lastBook(){const b=shelf.pop();if(!b)return;let mine=null;if(pages.some(Boolean))shelf.unshift(mine={level,pages,col,quote});openPages(b);saveShelf(mine);goLevel(clamp(b.level|0,0,20))}

function record(){const y=round(300*seaK-water.low);let kidPose=0;if(LEVELS[level].kid)asKid(()=>{kidPose=getPose()});
  const loose=things.filter(o=>o.k==='stone'||o.k==='pick'&&!o.got).map(o=>moved(bits[o.k==='pick'?'clam':'stone'].pts,o.x,o.y));
  return{lv:level,...(LEVELS[level].skin?{st:LEVELS[level].skin}:{}),...(col?{col}:{}),x:13,y,w:364,h:round(UH-14-y),uh:round(UH),sk:n2(seaK),seed:seedP()*1e6|0,pose:getPose(),kid:kidPose,c:carried.map(o=>[o.slot,n2(o.a)]),m:[loops,lifts],
    p:echoes.concat(prints).map(p=>[n1(p.x),n1(p.y),n2(p.a),p.f,n2(p.k),p.kind,p.seed,p.len?n1(p.len):0,...(p.s&&p.s!==1?[p.s]:[])]),
    o:outlines.concat(loose).map(q=>thin(q,40).map(v=>[round(v[0]),round(v[1])]))}}

/* 空白的紙：四邊手撕，影子一起烤好。四周留 14 的空間放影子 */
const PAD=14,inkOf=rec=>SKINS[rec.st]||lookFor(hexes(rec.col))[LEVELS[rec.lv].theme||'day'];     /* 每一張拓印記得自己當時的顏色 */
function blankSheet(rec,k){const{w,h}=rec,r=rng(rec.seed),g=layer(w+PAD*2,h+PAD*2,k),side=(a,b)=>snip(curve([a,[(a[0]+b[0])/2+(r()-.5)*5,(a[1]+b[1])/2+(r()-.5)*5],b]),r,2,6,1.6).slice(0,-1);
  const edge=[...side([0,0],[w,1]),...side([w,1],[w-1,h]),...side([w-1,h],[1,h-1]),...side([1,h-1],[0,0])];
  g.translate(PAD,PAD);g.save();g.shadowColor='rgba(58,42,20,.45)';g.shadowBlur=9*k;g.shadowOffsetX=2*k;g.shadowOffsetY=5*k;g.fillStyle=inkOf(rec).paper;trace(g,edge);g.closePath();g.fill();g.restore();
  g.save();trace(g,edge);g.closePath();g.clip();grain(g,rec.seed%97+200,.75);g.restore();return g}

function inkSheet(rec,k){const{w,h}=rec,T=inkOf(rec),r=rng(rec.seed+1),g=blankSheet(rec,k),ink=layer(w,h,k),red=layer(w,h,k),m=15;
  /* 墨：一下一下拍上去，濃淡不均，邊緣也不齊 */
  const rough=(a,b)=>snip(curve([a,b],4),r,5,14,5).slice(0,-1);
  ink.save();trace(ink,[...rough([m,m],[w-m,m]),...rough([w-m,m],[w-m,h-m]),...rough([w-m,h-m],[m,h-m]),...rough([m,h-m],[m,m])]);ink.closePath();ink.clip();
  ink.fillStyle=T.ink;ink.globalAlpha=.66;ink.fillRect(0,0,w,h);
  for(let i=0;i<w*h/420;i++){const x=r()*w,y=r()*h,s=8+r()*17,q=Array.from({length:9},(_,j)=>{const t=j/9*2*PI,d=s*(.75+r()*.45);return[x+cos(t)*d,y+sin(t)*d]});ink.globalAlpha=.05+r()*.13;soft(ink,q);ink.fill()}
  ink.restore();
  const bite=(c,n,s)=>{c.save();c.globalCompositeOperation='destination-out';const t=TILE/paperTile.width*1.25;c.globalAlpha=s;c.rotate(n);c.scale(t,t);c.fillStyle=c.createPattern(paperTile,'repeat');c.fillRect(-2000,-2000,5000,5000);c.restore()};
  bite(ink,.4,1);bite(ink,1.9,.8);
  if(T.print){ink.save();ink.globalCompositeOperation='destination-out';T.print(ink,w,h);ink.restore()}
  /* 沙紋和小東西的邊緣也會拓出來 */
  ink.save();ink.translate(-rec.x,-rec.y);ink.globalCompositeOperation='destination-out';ink.lineJoin=ink.lineCap='round';
  const top=286*rec.sk,q=rng(404);if(!T.print)for(const o of ripplesFor(rec.lv)){const y=top+o.f*(rec.uh-top),pts=o.p.map(v=>[v[0]+o.x,v[1]+y]);ink.globalAlpha=.5;if(o.k==='fold'){ink.lineWidth=1.1;trace(ink,curve(pts));ink.stroke()}else{trace(ink,sliver(pts,o.w*.7,q));ink.closePath();ink.fill()}}
  ink.globalAlpha=.85;ink.lineWidth=2;for(const o of rec.o){soft(ink,o);ink.stroke()}
  /* 足跡留白 */
  for(const[x,y,a,f,kk,kind,seed,len,m=1]of rec.p){const s=shapeOf({kind,seed,len});ink.save();ink.translate(x,y);ink.rotate(a);ink.scale(m,f*m);ink.globalAlpha=min(1,kk+.15);ink.lineWidth=.9;
    for(const c of s.tail?[s.tail]:s.cut){trace(ink,c);ink.closePath();ink.fill();ink.stroke()}ink.restore()}
  ink.restore();
  /* 紅色的第二塊版 */
  red.translate(-rec.x,-rec.y);flat=true;const was=carried;carried=rec.c.map(([slot,a])=>({slot,a,t:1,x:0,y:0}));const keepPal=pal,same=(rec.st||'')===P.skin&&(rec.st||lookFor(hexes(rec.col))===lookFor(col));pal=T;withPose(rec.pose,()=>drawCrab(red));pal=keepPal;carried=was;
  if(rec.kid){red.save();red.scale(KID,KID);unit=KID;withPose(rec.kid,()=>drawCrab(red));unit=1;red.restore()}
  flat=false;red.setTransform(k,0,0,k,0,0);
  ink.globalCompositeOperation='destination-out';ink.drawImage(red.canvas,0,0,w,h);
  red.globalCompositeOperation='source-atop';red.globalAlpha=same&&!rec.st?.72:.88;red.fillStyle=T.red||T.crab[1];red.fillRect(0,0,w,h);red.globalAlpha=1;red.globalCompositeOperation='source-over';bite(red,.9,.9);
  g.globalCompositeOperation=T.night?'source-over':'multiply';g.drawImage(ink.canvas,0,0,w,h);g.drawImage(red.canvas,1.8,-1.4,w,h);g.globalCompositeOperation='source-over';
  ink.canvas.width=red.canvas.width=0;return g.canvas}

/* ---------- 現場：鋪紙、拍墨、收起來 ---------- */
let rub=null,pad;
const STAGE={lay:1.1,ink:3.6,look:1.3,away:1};
/* 下一關：照順序走；走完第二十一關，就回去補還沒走過的 */
function startRub(){dropTrail();nextLevel=opening?(level+1)%21:level<20?level+1:max(0,pages.findIndex((p,i)=>!p&&i!==level));jobs=[];ready=null;
  const rec=record();rub={rec,s:'lay',t:0,shown:blankSheet(rec,K),full:null,row:0};paperSound(1)}
/* 拓包：包著布的一團棉花，也是紙剪的 */
function buildPad(){pad=[piece([[-19,2],[-16,-11],[-4,-18],[9,-17],[18,-8],[20,4],[12,15],[-3,18],[-15,13]],'#8C7A5C',{seed:141}),piece([[-9,1],[-7,-7],[1,-10],[8,-6],[9,3],[2,9],[-6,7]],'#A8946F',{seed:142}),piece([[-4,0],[-1,-4],[4,-2],[4,3],[-1,4]],'#6E5E45',{seed:143})]}
const ROWS=8;
/* 拓包走的路：來回斜刷，由上往下 */
function padAt(q){const{w,h}=rub.rec,v=q*ROWS,i=min(ROWS-1,v|0),u=ease(clamp(v-i,0,1)),b=h/ROWS;return[i%2?w-u*w:u*w,(i+.5)*b+(u-.5)*b*.5,i]}
function stepRub(dt){rub.t+=dt;const q=min(1,rub.t/STAGE[rub.s]),go=s=>{rub.s=s;rub.t=0};
  /* 看拓印的時候畫面不動，趁機剪下一關的沙灘；隔幾格剪一張，避免卡住 */
  if(rub.s==='look'){if(!jobs.length&&!ready)jobs=sceneJobs(nextLevel);else if(jobs.length&&(rub.n=(rub.n||0)+1)%5===0)jobs.shift()()}
  if(rub.s==='lay'&&q>=1){rub.full=inkSheet(rub.rec,K);rub.from=0;go('ink')}
  else if(rub.s==='ink'){const g=rub.shown,{w,h}=rub.rec,b=h/ROWS,all=()=>{g.globalCompositeOperation='source-atop';g.drawImage(rub.full,-PAD,-PAD,w+PAD*2,h+PAD*2);g.globalCompositeOperation='source-over'};   /* 只改顏色，不然紙的影子會越疊越黑 */
    if(!calm.matches)for(let s=rub.from;s<q;s+=.006){const[x,y]=padAt(s),r=seedP,n=11;g.save();g.beginPath();for(let j=0;j<n;j++){const t=j/n*2*PI,d=b*.62*(.8+r()*.4);g.lineTo(x+cos(t)*d,y+sin(t)*d*1.08)}g.closePath();g.clip();all();g.restore()}
    const beat=q*90/PI/2|0;if(beat!==rub.beat&&q<.95&&!calm.matches)patSound();rub.beat=beat;
    rub.from=q;if(q>.94||calm.matches){g.save();g.globalAlpha=calm.matches?.08:.22;all();g.restore()}
    if(q>=1){all();go('look')}}
  else if(rub.s==='look'&&q>=1&&ready){go('away');paperSound(.8)}
  else if(rub.s==='away'&&q>=1){if(!opening)keepRub(shrink(rub.shown.canvas));rub=null;return true}
  return false}
/* 收進拓印冊；拓到一半被打斷也照樣收好。開場的示範不收 */
function keepRub(img=null){const lv=rub.rec.lv,had=pages.every(Boolean);pages[lv]=rub.rec;finale=!had&&pages.every(Boolean);saveBook();thumbs[lv]=img;showLatest(lv);rub=null}
function drawRub(g){if(!rub)return;const{x,y,w,h}=rub.rec,q=min(1,rub.t/STAGE[rub.s]);let dx=0,dy=0,a=-.012,s=1;
  if(rub.s==='lay'){const e=1-Math.pow(1-q,3);dy=(1-e)*(UH-y+40);a=-.012+(1-e)*.16}
  if(rub.s==='away'){const e=q*q*(3-2*q),[tx,ty,tw]=bookSpot();s=1+(tw/w-1)*e;dx=(tx-(x+w/2))*e;dy=(ty-(y+h/2))*e-sin(PI*e)*30;a=-.012-.05*e}
  g.save();g.translate(x+w/2+dx,y+h/2+dy);g.rotate(a);g.scale(s,s);g.drawImage(rub.shown.canvas,-w/2-PAD,-h/2-PAD,w+PAD*2,h+PAD*2);
  if(rub.s==='ink'&&!calm.matches&&q<.96){const[px,py,i]=padAt(q),X=px-w/2,Y=py-h/2-abs(sin(q*90))*5;pad.forEach((p,j)=>{put(g,p,X,Y-j*2,i*.2,1,2+j,6,.3);put(g,p,X,Y-j*2,i*.2,1,1,2,.4);put(g,p,X,Y-j*2,i*.2)})}
  g.restore()}

/* 左上角掛著最新的一張 */
const $=id=>document.getElementById(id),thumb=$('thumb');
function bookSpot(){if(opening)return[UW+90,70,60];const b=cv.getBoundingClientRect(),t=thumb.getBoundingClientRect(),k=UW/b.width;return[(t.left+t.width/2-b.left)*k,(t.top+t.height/2-b.top)*k,t.width*k]}
function showLatest(lv){const img=thumbOf(lv),g=thumb.getContext('2d'),k=min(thumb.width/img.width,thumb.height/img.height);g.clearRect(0,0,thumb.width,thumb.height);g.imageSmoothingQuality='high';
  g.drawImage(img,(thumb.width-img.width*k)/2,(thumb.height-img.height*k)/2,img.width*k,img.height*k)}
