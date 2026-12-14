'use strict';
/* ---------- 會動的小東西 ---------- */
let steps=0,carried=[],wetFeet=0,scared=0,bird=null,rainClock=0,scraps=[],walker=null,echoes=[],windClock=0,since=0,bits;
const STEP=k=>k!=='tail'&&k!=='groove'&&k!=='pit'&&k!=='dots';
function within(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const zoneAt=(x,y)=>{for(let i=zones.length-1;i>=0;i--)if(within(zones[i].p,x,y))return zones[i].k;return''};
/* 重複用的紙片 */
function buildBits(){const r=rng(700);return{...stockBits(r),...(pal.bits?pal.bits():{})}}
function stockBits(r){return{
  clam:piece([[-9,3],[-8,-4],[-2,-8],[5,-7],[9,-1],[8,5],[0,7]],'#EFE4CF',{seed:121,inside:g=>{g.strokeStyle='rgba(150,118,84,.55)';g.lineWidth=1;for(const k of[3.2,6.4]){g.beginPath();g.moveTo(-7,4-k*.6);g.quadraticCurveTo(0,-k*1.1,8,3-k*.6);g.stroke()}}}),
  stone:piece([[-15,2],[-13,-9],[-3,-15],[9,-13],[15,-3],[13,9],[3,14],[-9,12]],'#98A09A',{seed:151,inside:g=>{g.strokeStyle='#CFCDBD';g.lineWidth=3;g.beginPath();g.moveTo(-18,-4);g.lineTo(-4,-1);g.lineTo(7,-6);g.lineTo(18,-5);g.stroke()}}),
  peek:piece([[-11,12],[-11,1],[-6,-4],[0,-5],[7,-4],[11,2],[11,12]],'#B9664A',{seed:161}),
  peye:piece([[-2.6,0],[-1.8,-2.1],[.3,-2.7],[2.3,-1.6],[2.5,.6],[1,2.5],[-1.4,2.2]],'#33241A',{seed:162,grain:.4}),
  pstalk:piece([[-1.4,5],[-1.2,-5],[1.3,-5],[1.5,5]],'#984C34',{seed:163,raw:1}),
  conch:piece([[-17,8],[-19,-1],[-13,-12],[-2,-18],[9,-15],[20,-21],[17,-8],[18,3],[11,11],[-4,12]],'#D8B48C',{seed:171,inside:g=>{g.strokeStyle='rgba(140,88,52,.6)';g.lineCap='round';for(const[a,b,c,d,w]of[[-14,-8,-6,9,2],[-5,-15,4,9,1.6],[6,-13,11,6,2.2]]){g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2+4,(b+d)/2-2,c,d);g.stroke()}}}),
  hleg:piece([[-2,-2.2],[9,-1.8],[13,0],[9,2],[-2,2.2]],'#A8573C',{seed:172,raw:1}),
  hhead:piece([[-6,-5],[4,-6],[9,-1],[8,5],[-5,6]],'#B5603F',{seed:173}),
  wing:piece([[0,-5],[16,-13],[36,-14],[58,-3],[40,-4],[20,3],[0,6]],'#F0EDE2',{seed:181,inside:g=>{g.fillStyle='#5E6A6E';g.beginPath();g.moveTo(44,-16);g.lineTo(62,-4);g.lineTo(40,2);g.closePath();g.fill()}}),
  gull:piece([[-17,0],[-10,-5],[6,-6],[17,-3],[25,0],[17,3],[6,6],[-10,5],[-24,7],[-21,0],[-24,-7]],'#FAF7EC',{seed:182}),
  scrap:[0,1,2,3].map(i=>piece(Array.from({length:5},(_,j)=>{const t=j/5*2*PI+r()*.6,d=4+r()*5;return[cos(t)*d*1.5,sin(t)*d]}),['#A9C8C6','#F4EDDB','#D9B38A','#83916A'][i],{seed:190+i,raw:1}))}}
const lay2=(g,p,x,y,a=0,h=1,f=1)=>{put(g,p,x,y,a,f,2*h,4*h,.26);put(g,p,x,y,a,f,.7,1.6,.4);put(g,p,x,y,a,f)};

function stepThings(dt){since+=dt;if(pal.step)pal.step(dt);const L=LEVELS[level],walking=phase==='walk'||phase==='omen';
  for(const o of things){
    if(o.k==='pick'&&!o.got){if(walking&&reachOf(o.x,o.y,8)<1){o.got=true;o.t=0;o.slot=carried.length;carried.push(o)}}
    else if(o.k==='pick'&&o.t<1)o.t=min(1,o.t+dt/.55);
    else if(o.k==='stone')pushStone(o);
    else if(o.k==='hole'){const near=hypot(o.x-crab.x,o.y-crab.y)<96||flooded(o.x,o.y+8),up=!near&&sin(time*.7+o.x)>-.55?1:0;o.h+=(up-o.h)*(1-Math.exp(-dt*(up?3:12)))}}
  if(scared>0)scared-=dt;
  if(L.wind&&walking){windClock+=dt;if(windClock>1.1){windClock=0;const g=marksG();g.save();g.globalAlpha=.05;g.globalCompositeOperation='destination-out';g.fillRect(0,0,UW,UH);g.restore();for(const p of prints)p.k*=.955}}
  if(L.wind&&!calm.matches){if(scraps.length<5&&seedP()<dt*.8)scraps.push({i:seedP()*4|0,x:-20,y:seedP()*UH*.8,v:70+seedP()*60,t:seedP()*6});
    for(const s of scraps){s.t+=dt;s.x+=s.v*(1+.5*sin(s.t*1.7))*dt;s.y+=(14+sin(s.t*2.3)*26)*dt}scraps=scraps.filter(s=>s.x<UW+(pal.scrap?260:30))}
  if(L.rain&&walking&&awake){rainClock+=dt;while(rainClock>.13){rainClock-=.13;const x=seedP()*UW,y=300*seaK+seedP()*(UH-300*seaK);if(flooded(x,y)||zoneAt(x,y)||props.some(p=>hypot(x-p[0],y-p[1])<p[2]))continue;
      const p={x,y,a:seedP()*3,f:1,k:.8,kind:'pit',seed:seedP()*1e6|0};prints.push(p);press(marksG(),p)}}
  if(L.birds&&phase==='walk'&&awake){const q=clock/L.walk;for(const b of L.birds)if(!bird&&q>b&&q<b+.1)bird={t:0,y:crab.y-30,dir:b<.4?1:-1,hit:false}}
  if(bird){bird.t+=dt/4.6;const[sx,sy]=birdShadow();if(!bird.hit&&hypot(sx-crab.x,sy-crab.y)<105){bird.hit=true;scared=1.7}if(bird.t>=1)bird=null}
  if(walker&&walking&&awake)stepHermit(dt);
  if(L.kid&&phase!=='rub'){if(dug>0)asKid(()=>tuck(dt,kidDug()));else if(kid.crab.goal)asKid(()=>{stepBody(dt);stepLegs(dt);stepClaws(dt)});else stepKid(dt)}}
/* 在螃蟹自己的方向上量：小於 1 就是碰到了 */
function reachOf(x,y,r){const dx=x-crab.x,dy=y-crab.y,c=cos(crab.a),s=sin(crab.a);return hypot((dx*c+dy*s)/(52+r),(-dx*s+dy*c)/(32+r))}
/* 石頭抵在螃蟹的側邊往前滾。側邊當成平的，石頭才不會一碰就滑開 */
function pushStone(o){if(phase==='rub')return;const dx=o.x-crab.x,dy=o.y-crab.y,c=cos(crab.a),s=sin(crab.a);let u=dx*c+dy*s,v=-dx*s+dy*c;const U=50+o.r,V=30+o.r;
  if(abs(u)>=U||abs(v)>=V)return;
  if(abs(v)<32||V-abs(v)>U-abs(u)){u=U*(u<0?-1:1);v*=.97}else v=V*(v<0?-1:1);            /* 被推的時候會慢慢滑到正中間 */
  const x=clamp(crab.x+u*c-v*s,20,UW-20),y=clamp(crab.y+u*s+v*c,330*seaK-water.low,UH-40),d=min(6,hypot(x-o.x,y-o.y));if(d<.01)return;
  o.roll+=d/o.r*(x>o.x?1:-1);o.x=x;o.y=y;const len=hypot(x-o.gx,y-o.gy);if(len<6)return;
  if(len<30&&!flooded(x,y)&&!zoneAt(x,y)){const p={x:(x+o.gx)/2,y:(y+o.gy)/2,a:atan2(y-o.gy,x-o.gx),f:1,k:.9,kind:'groove',len,seed:seedP()*1e6|0};prints.push(p);press(marksG(),p)}
  o.gx=x;o.gy=y}
const birdShadow=()=>{const x=-90+(UW+180)*(bird.dir>0?bird.t:1-bird.t);return[x,bird.y+40+bird.t*46]};

/* 寄居蟹：自己走自己的路，靠太近就停下來等你過去 */
const hermitPath=u=>[-24+u*(UW+48),(.3+.4*u+sin(u*7)*.07)*(UH-384*seaK)+384*seaK];
function stepHermit(dt){const w=walker,[x,y]=hermitPath(w.u);w.x=x;w.y=y;w.shy=hypot(x-crab.x,y-crab.y)<86;if(w.shy||w.u>=1)return;
  const[nx,ny]=hermitPath(w.u+.004),v=hypot(nx-x,ny-y)/.004;w.u+=17*dt/v;w.a=atan2(ny-y,nx-x);w.step+=17*dt;
  if(w.step>7){w.step=0;if(!flooded(x,y)&&!zoneAt(x,y)){const p={x:x-cos(w.a)*8,y:y-sin(w.a)*8+6,a:w.a,f:1,k:.85,kind:'dots',seed:seedP()*1e6|0};prints.push(p);press(marksG(),p)}}}
function drawHermit(g){const w=walker;if(!w||w.u>=1)return;const hop=w.shy?0:sin(time*9),tuck=w.shy?-5:0;
  for(let i=0;i<3;i++)lay2(g,bits.hleg,w.x+6+i*4+tuck,w.y+5,.35+i*.3+hop*.2*(i%2?1:-1),.6);
  lay2(g,bits.hhead,w.x+15+tuck,w.y+1,.1,.7);for(const s of[0,1])lay2(g,bits.peye,w.x+21+tuck+s*3,w.y-6-s*2,0,.4);lay2(g,bits.conch,w.x,w.y-3,hop*.04,1)}

/* ---------- 小螃蟹 ----------
   和大螃蟹用同一套走路的方法，只是活在縮小的座標裡 */
const KID=.46,kid={crab:{},legs:[],claws:[],finger:{},turn:1,trail:[]};
function asKid(fn){const keep=[{...crab},legs.map(l=>({...l})),claws.map(c=>({...c})),{...finger},turn];
  Object.assign(crab,kid.crab);legs.forEach((l,i)=>Object.assign(l,kid.legs[i]));claws.forEach((c,i)=>Object.assign(c,kid.claws[i]));Object.assign(finger,kid.finger);turn=kid.turn;unit=KID;
  try{fn()}finally{kid.crab={...crab};kid.legs=legs.map(l=>({...l}));kid.claws=claws.map(c=>({...c}));kid.finger={...finger};kid.turn=turn;unit=1;
    Object.assign(crab,keep[0]);legs.forEach((l,i)=>Object.assign(l,keep[1][i]));claws.forEach((c,i)=>Object.assign(c,keep[2][i]));Object.assign(finger,keep[3]);turn=keep[4]}}
function placeKid(){kid.trail=[];let x=crab.x>UW/2?crab.x-104:crab.x+104,y=min(UH-80,crab.y+26);if(dug)[x,y]=nestNear(x,y,KID,apart(crab.x,crab.y));
  kid.crab={...crab,vx:0,vy:0,va:0,a:0,lift:0,goal:null,x:x/KID,y:y/KID};kid.legs=legs.map(l=>({...l,mate:null,old:null,print:null}));kid.claws=claws.map(c=>({...c,arm:-.8,claw:-1.4,open:.34}));kid.finger={down:false,x:0,y:0};asKid(plant)}
function stepKid(dt){const T=kid.trail,l=T[T.length-1];if(!l||hypot(crab.x-l[0],crab.y-l[1])>4)T.push([crab.x,crab.y]);while(T.length>15)T.shift();
  const[tx,ty]=T[0],kx=kid.crab.x*KID,ky=kid.crab.y*KID,d=hypot(tx-kx,ty-ky),go=d>(kid.finger.down?40:62);
  const ox=kx-crab.x,oy=ky-crab.y,near=hypot(ox,oy)||1;
  /* 太近就往旁邊讓，免得被踩到；被逼到邊上時改往沙灘中間讓 */
  if(near<(kid.shy?96:82)){const side=kx<60||kx>UW-60?sin(atan2(oy,ox))>0?1:-1:0;kid.shy=true;kid.finger.down=true;kid.finger.x=(kx+(side?(UW/2-kx)*.4:ox/near*70))/KID;kid.finger.y=(ky+(side?side*70:oy/near*70))/KID}
  else{kid.shy=false;kid.finger.down=go&&near>92;kid.finger.x=tx/KID;kid.finger.y=ty/KID}
  asKid(()=>{stepBody(dt);stepLegs(dt);stepClaws(dt)})}
function drawKid(g){g.save();g.scale(KID,KID);asKid(()=>drawCrab(g));g.restore()}

/* ---------- 畫 ---------- */
function drawThings(g){for(const o of things){
    if(o.k==='pick'&&!o.got)lay2(g,bits.clam,o.x,o.y,o.a,.8);
    else if(o.k==='stone')lay2(g,bits.stone,o.x,o.y,o.roll,1.1);
    else if(o.k==='hole'&&o.h>.04){g.save();g.beginPath();g.rect(o.x-24,o.y-50,48,52);g.clip();const y=o.y+14-o.h*13;for(const s of[-1,1]){put(g,bits.pstalk,o.x+s*4.5,y-7,s*.12);put(g,bits.peye,o.x+s*5.2,y-13)}put(g,bits.peek,o.x,y,0,1,.6,1.4,.4);put(g,bits.peek,o.x,y);g.restore()}}}
/* 撿到的貝殼坐在背上 */
const SEATS=[[-22,-15],[1,-20],[23,-13],[-8,-4],[12,-3]];
function drawCarried(g,a,bx,by){for(const o of carried){const s=SEATS[o.slot%SEATS.length],[x,y]=toWorld(s,a,bx,by),e=ease(o.t),px=o.x+(x-o.x)*e,py=o.y+(y-o.y)*e-sin(PI*e)*26;
    put(g,bits.clam,px,py,o.a+a,1,.6,1.5+sin(PI*e)*8,.4);put(g,bits.clam,px,py,o.a+a)}}
/* 在海的上面：風裡的紙屑、雨、鳥 */
function drawSky(g){for(const s of scraps)if(pal.scrap)pal.scrap(g,s);else lay2(g,bits.scrap[s.i],s.x,s.y,s.t*1.6,2.4,.35+abs(sin(s.t*2.1))*.65);
  if(LEVELS[level].rain&&phase!=='rub'&&!calm.matches){g.save();g.lineCap='butt';for(const[c,n,w]of[['rgba(238,237,228,.8)',26,1.5],['rgba(64,102,110,.45)',18,1.2]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();
      for(let i=0;i<n;i++){const v=430+i*37%160,y=((time*v+i*211+w*97)%(UH+60))-30,x=((i*97.3+w*31-y*.16)%UW+UW)%UW,l=9+i*5%9;g.moveTo(x,y);g.lineTo(x-l*.16,y+l)}g.stroke()}g.restore()}
  if(bird&&pal.flyer)pal.flyer(g);else if(bird){const[x,y]=birdShadow(),d=bird.dir,beat=calm.matches?.8:.62+.38*sin(bird.t*17);
    const gull=(X,Y,al,k)=>{for(const s of[1,-1]){g.save();g.translate(X,Y);g.scale(d*k,k);g.rotate(s*PI/2-.2);g.scale(beat,s);if(al){g.globalAlpha=al;g.drawImage(bits.wing.sh,bits.wing.x,bits.wing.y,bits.wing.w,bits.wing.h)}else g.drawImage(bits.wing.img,bits.wing.x,bits.wing.y,bits.wing.w,bits.wing.h);g.restore()}
      g.save();g.translate(X,Y);g.scale(d*k,k);const b=bits.gull;if(al){g.globalAlpha=al;g.drawImage(b.sh,b.x,b.y,b.w,b.h)}else g.drawImage(b.img,b.x,b.y,b.w,b.h);g.restore()};
    gull(x,y,.26,1);gull(x-26,y-96,0,1.12)}
  if(pal.top&&!opening)pal.top(g)}
