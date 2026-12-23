'use strict';
/* ---------- 螃蟹 ---------- */
let P,unit=1;                          /* unit：小螃蟹活在縮小的座標裡 */
const S=.8;                             /* 螃蟹的大小 */
/* 甲殼：寬 122、長 81 的扁橢圓，前側兩邊剪出細鋸齒，後緣稍微收窄 */
function carapace(){const r=rng(26),out=[],q=2/2.25,pw=v=>Math.sign(v)*Math.pow(abs(v),q);let k=0;
  for(let d=0;d<360;d+=4.5){const t=d*PI/180,side=abs(cos(t)),front=sin(t)<0,tooth=front&&side>.55&&side<.985;
    const m=tooth?(k++%2?1.032:.985):1+(r()-.5)*.012;
    if(!tooth&&r()<.35)continue;
    out.push([61*pw(cos(t))*m*(front?1:1-.09*sin(t)),40.5*pw(sin(t))*m])}
  return out}
function plate(shell){const r=rng(83),rim=shell.filter(q=>q[1]>5).map(q=>[q[0]*.91,q[1]*.9]);
  return tear(curve([[-53,5],[-36,-3],[-17,1],[3,-6],[24,-2],[40,-7],[53,5]]),r,2.2).concat(rim)}
function buildCrab(){const[DEEP,RED,MID,BACK]=pal.crab,shell=carapace();
  const cut=(p,c,o)=>piece(p.map(q=>[q[0]*S,q[1]*S]),c,o);
  return{skin:SKINS[pal.name]?pal.name:'',
    /* 一條窄紙對折一次，分成上下兩截 */
    thigh:cut([[-7,-6.6],[10,-7.2],[25,-6.8],[29.5,0],[26,6.6],[9,7],[-7,6.6]],DEEP,{seed:21,raw:1}),
    shin:cut([[-4,-6.6],[10,-6.2],[22,-5],[28,-3.4],[29,2.2],[23,5.2],[9,6.4],[-4,6.6]],MID,{seed:22,raw:1}),
    arm:cut([[-8,-7],[4,-8],[15,-7.5],[19,0],[15,7.5],[3,7.5],[-8,7]],DEEP,{seed:23}),
    /* 螯：厚掌連著固定指，另一根活動指，中間留出缺口 */
    claw:cut([[-5,-8],[3,-16],[15,-20.5],[28,-20],[39,-14],[45.5,-3],[45.5,-2],[44,-.5],[38,-3.5],[31,-5],[26,-3],[24,1],[24,8],[19,14.5],[8,15],[-4,9]],RED,{seed:24}),
    thumb:cut([[-5,-5],[-5,4],[3,10.5],[14,11.5],[23,6],[26.5,-3],[26.5,-4],[25,-5.5],[18,-1.5],[11,-1.5],[5,-5]],RED,{seed:25}),
    under:cut(shell.map(q=>[q[0]*1.012,q[1]*1.01+3]),DEEP,{seed:27,raw:1}),
    body:cut(shell,RED,{seed:26,raw:1}),
    /* 最上面貼一片稍深的紙，蓋住甲殼後半截，上緣是手撕的 */
    patch:cut(plate(shell),BACK,{seed:31,raw:1}),
    stalk:cut([[-2.8,6],[-2.6,-9],[2.6,-9.4],[3,6]],DEEP,{seed:28,raw:1}),
    nest:buildNest(),
    eye:cut([[-5.2,0],[-3.9,-3.8],[0,-5.3],[3.8,-3.7],[5.2,.1],[3.6,3.8],[-.2,5.2],[-3.8,3.6]],'#33241A',{seed:29,grain:.5})}}

const crab={x:196,y:470,a:0,vx:0,vy:0,va:0,lift:0,leadSide:0,going:false,goal:null};      /* goal：自己要走去的地方，臥沙和縮時用 */
const finger={down:false,id:null,x:0,y:0};
const LEAD=76,TOP_SPEED=44;            /* 手指和螃蟹的距離、自己走去臥沙時的速度 */
const T1=25*S,T2=28*S;                     /* 大腿、小腿 */
const legs=[];
/* 每側三隻，都往身體兩側伸 */
for(const s of[1,-1])for(let i=0;i<3;i++)legs.push({s,i,group:(i+(s>0?0:1))%2,hip:[s*[47,50,42][i],[-12,7,23][i]],home:[s*[90,94,83][i],[-18,8,32][i]],x:0,y:0,fx:0,fy:0,tx:0,ty:0,t:-1,wait:0});
/* 兩隻螯都用「右邊」的角度記，左邊畫的時候再鏡射 */
const claws=[1,-1].map(s=>({s,arm:-.8,claw:-1.4,open:.34}));
const toWorld=(p,a=crab.a,x=crab.x,y=crab.y)=>[x+(p[0]*cos(a)-p[1]*sin(a))*S,y+(p[0]*sin(a)+p[1]*cos(a))*S];
let prints=[],seedP=rng(Date.now()&0xffff);
function plant(){for(const l of legs){[l.x,l.y]=toWorld(l.home);l.t=-1}}

const REACH=60*S,stretch=(l,a,x,y)=>{const h=toWorld(l.hip,a,x,y);return hypot(l.x-h[0],l.y-h[1])};
function area(){return unit===1?{l:74,r:UW-74,t:384*seaK-water.low,b:UH-98}:{l:34/unit,r:(UW-34)/unit,t:(360*seaK-water.low)/unit,b:(UH-62)/unit}}
/* 繞開擋路的東西：朝著它的切線走 */
function steer(gx,gy,A){for(const o of blocks){const R=o.r+38;let tx=crab.x+gx-o.x,ty=crab.y+gy-o.y;const t=hypot(tx,ty)||1;
    if(t<R+3){const k=(R+3)/t;tx=clamp(o.x+tx*k,A.l,A.r)-o.x;ty=clamp(o.y+ty*k,A.t,A.b)-o.y;gx=o.x+tx-crab.x;gy=o.y+ty-crab.y}
    const ox=o.x-crab.x,oy=o.y-crab.y,d=hypot(ox,oy)||1,g=hypot(gx,gy)||1,ux=gx/g,uy=gy/g,along=ox*ux+oy*uy,off=ox*uy-oy*ux;
    if(along<=0||along>g+R||abs(off)>=R||g<4)continue;
    const way=s=>{const a=atan2(oy,ox)+s*Math.asin(min(1,R/max(d,R)));return[cos(a),sin(a)]},
      open=s=>{const w=way(s),L=max(R,Math.sqrt(max(0,d*d-R*R))),x=crab.x+w[0]*L,y=crab.y+w[1]*L;return x>A.l-6&&x<A.r+6&&y>A.t-6&&y<A.b+6};
    let s=off>0?1:-1;if(!open(s)&&open(-s))s=-s;const w=way(s),n=max(g,26);gx=w[0]*n;gy=w[1]*n;if(d<R){gx-=ox/d*(R-d)*2;gy-=oy/d*(R-d)*2}}
  return[gx,gy]}
function stepBody(dt){const A=area(),big=unit===1,on=big?zoneAt(crab.x,crab.y):'',G=crab.goal,lead=big&&!G,top=big?G?TOP_SPEED*({bar:.66,pool:.82,kelp:1.25}[on]||1):QUICK*({bar:.3,pool:.5}[on]||1)*(phase==='dig'?1.4:1):G?90:230;let wx=0,wy=0,wantA=crab.a;
  if(lead){A.l=sideRoom();A.r=UW-A.l;const far=tug(dt);crab.going=far>0;
    if(far){let gx=clamp(finger.x,A.l,A.r)-crab.x,gy=clamp(finger.y,A.t,A.b)-crab.y;if(blocks.length)[gx,gy]=steer(gx,gy,A);const g=hypot(gx,gy)||1;
      /* 左右軸對準前進方向，永遠轉比較近的那一邊；還沒轉好也先跟著走 */
      const h=atan2(gy,gx);if(far>2)wantA=crab.a+wrap(2*(h-crab.a))/2;
      const v=min(top,far*10,g*8)*(.6+.4*cos(h-crab.a)**2);wx=gx/g*v;wy=gy/g*v}countLoop()}
  else if(G||finger.down){
    const dx=finger.x-crab.x,dy=finger.y-crab.y,d=hypot(dx,dy)||1,lead=clamp(50+(dx>0?UW-finger.x:finger.x),56,LEAD);
    if(G||d>lead){
      let gx=G?G[0]-crab.x:clamp(finger.x-dx/d*lead,A.l,A.r)-crab.x,gy=G?G[1]-crab.y:clamp(finger.y-dy/d*lead,A.t,A.b)-crab.y;if(big&&blocks.length)[gx,gy]=steer(gx,gy,A);const g=hypot(gx,gy);
      crab.going=g>(crab.going?1.5:7);            /* 到了就停，手指微微抖動不會讓牠一直挪 */
      if(crab.going){
        /* 左右軸對準前進方向；快要頭下腳上時，改用另一側帶路 */
        const h=atan2(gy,gx);let a=crab.a+wrap(2*(h-crab.a))/2;
        const u=wrap(a);if(abs(u)>2.1)a-=Math.sign(u)*PI;
        if(g>7)wantA=a;
        const line=abs(cos(h-crab.a)),v=min(top,g*1.5)*Math.pow(line,7);
        if(g<=7&&v<3)crab.going=false;else{wx=gx/g*v;wy=gy/g*v}}}}
  /* 換關時剛好站在障礙物裡：慢慢讓開 */
  if(big)for(const o of blocks){const x=crab.x-o.x,y=crab.y-o.y,d=hypot(x,y);if(d<o.r+26){wx=d?x/d*22:0;wy=d?y/d*22:22}}
  const e=1-Math.exp(-dt*(lead?on==='kelp'?2:crab.going?16:9:big?on==='kelp'?.9:3.2:6));                  /* 慣性：慢慢起步，放手後再滑一小段 */
  crab.vx+=(wx-crab.vx)*e;crab.vy+=(wy-crab.vy)*e;
  crab.va+=(clamp((wantA-crab.a)*(G?2.6:7),G?-1.1:-3.2,G?1.1:3.2)-crab.va)*(1-Math.exp(-dt*(G?7:16)));
  /* 不要用幾乎看不出來的速度一直爬，不然過幾秒腳會突然補一步 */
  if(!wx&&!wy&&abs(wantA-crab.a)<.02&&hypot(crab.vx,crab.vy)<2&&abs(crab.va)<.03)crab.vx=crab.vy=crab.va=0;
  const push=70*dt,X=crab.x+crab.vx*dt;crab.x=clamp(X,min(A.l,max(X,crab.x)+push),max(A.r,min(X,crab.x)-push));   /* 貼著邊轉身時慢慢讓開 */
  crab.y=clamp(crab.y+crab.vy*dt,A.t,A.b);crab.a+=crab.va*dt;
  if(abs(crab.a)>PI)crab.a=wrap(crab.a);
  crab.lift+=((finger.down?1:0)-crab.lift)*(1-Math.exp(-dt*9))}

/* 腳踩住就不動，離家太遠才抬起來換位置；三隻三隻輪流 */
let turn=1;
const swingOf=pace=>clamp(.2-(pace-40)*.0012,.065,.2);
function stepLegs(dt){const pace=hypot(crab.vx,crab.vy)+abs(crab.va)*90;
  if(legs.every(l=>l.t<0)){const off=[0,0];
    for(const l of legs){const[hx,hy]=toWorld(l.home);off[l.group]=max(off[l.group],hypot(l.x-hx,l.y-hy))}
    /* 走路時兩組輪流；停下來只把歪掉的腳擺回去，擺好就不再動 */
    const moving=pace>6;if(max(...off)>(moving?6:9)*S){const g=moving?(off[1-turn]>2?1-turn:turn):(off[0]>off[1]?0:1);turn=g;for(const l of legs)if(l.group===g)lift(l,swingOf(pace),moving)}}
  /* 身體不等腳：快搆不到的那隻，馬上自己補一步 */
  const f=.03;for(const l of legs)if(l.t<0){const n=stretch(l,crab.a+crab.va*f,crab.x+crab.vx*f,crab.y+crab.vy*f);if(n>REACH&&n>stretch(l))lift(l,swingOf(pace),true)}
  for(const l of legs){if(l.t<0)continue;if(l.wait>0){l.wait-=dt;continue}
    l.t+=dt/l.swing;const q=min(1,l.t),e=q*q*(3-2*q);l.x=l.fx+(l.tx-l.fx)*e;l.y=l.fy+(l.ty-l.fy)*e;
    if(q>=1){l.t=-1;const n=stretch(l)/REACH;if(n>1){const h=toWorld(l.hip);l.x=h[0]+(l.x-h[0])/n;l.y=h[1]+(l.y-h[1])/n;l.mate=l.old=null}land(l)}}}
/* 抬腳時就決定要踩哪裡。已經成對的刻痕就踩進去，只有一條的就踩在旁邊湊成一對 */
function lift(l,swing,moving){aim(l,swing,moving);drag(l)}
function aim(l,swing,moving){l.t=0;l.wait=seedP()*(moving?.012:.03);l.swing=swing;l.fx=l.x;l.fy=l.y;l.mate=null;l.old=null;
  const ahead=l.wait+swing*1.55;[l.tx,l.ty]=toWorld(l.home,crab.a+crab.va*ahead,crab.x+crab.vx*ahead,crab.y+crab.vy*ahead);
  if(!moving||unit!==1)return;
  let best=null,near=10*S;for(let i=max(0,prints.length-400);i<prints.length;i++){const p=prints[i],d=hypot(p.x-l.tx,p.y-l.ty);if(!STEP(p.kind)||p.s<.8)continue;
    if(hypot(p.x-l.fx,p.y-l.fy)<11*S)continue;   /* 不要踩回自己剛離開的地方 */
    if(d<near){best=p;near=d}}
  if(!best)return;
  /* 落地時搆不搆得到？太遠就踩自己原本的位置 */
  const t=l.wait+swing,fits=(x,y)=>{const h=toWorld(l.hip,crab.a+crab.va*t,crab.x+crab.vx*t,crab.y+crab.vy*t);return hypot(x-h[0],y-h[1])<55*S};
  if(best.pair){if(fits(best.x,best.y)){l.tx=best.x;l.ty=best.y;l.old=best}return}
  const nx=-sin(best.a),ny=cos(best.a),side=(l.tx-best.x)*nx+(l.ty-best.y)*ny>=0?1:-1;
  const gap=5.6+seedP()*2,px=best.x+nx*side*gap,py=best.y+ny*side*gap;if(fits(px,py)){l.tx=px;l.ty=py;l.mate=best}}

function stepClaws(dt){const e=1-Math.exp(-dt*8);let lead=0;
  if(finger.down&&!dug&&phase!=='dig'&&!(unit===1&&scared>0)){const[lx]=[(finger.x-crab.x)*cos(crab.a)+(finger.y-crab.y)*sin(crab.a)];lead=lx>=0?1:-1;if(abs(lx)<10&&crab.leadSide)lead=crab.leadSide}
  crab.leadSide=lead;
  const duck=dug>0&&!(unit===1&&exitOf()&&!exitOf().duck)||unit===1&&scared>0;         /* 有鳥影、臥沙：兩隻螯收起來 */
  for(const c of claws){let arm=-.8,claw=-1.4,open=.34;
    if(duck){arm=-1.25;claw=-2.1;open=.04}else
    if(c.s===lead){const[sx,sy]=toWorld([c.s*41,-23]),w=atan2(finger.y-sy,finger.x-sx)-crab.a,m=wrap(c.s>0?w:PI-w),far=hypot(finger.x-sx,finger.y-sy);
      if(far>16)c.aim=clamp(m,-1.75,.15);
      if(c.aim!==undefined){arm=c.aim*.6-.3;claw=c.aim;open=.12}}
    else if(lead)claw=-1.2;
    if(pal.juggle&&!duck&&!calm.matches){const u=sin(time*5)*c.s*.42;arm+=u;claw+=u*.8}
    c.arm+=(arm-c.arm)*e;c.claw+=(claw-c.claw)*e;c.open+=(open-c.open)*e}}

function drawCrab(g){
  const sway=calm.matches?0:sin((crab.x+crab.y)*.21)*min(1,hypot(crab.vx,crab.vy)/30),D=flat?0:unit===1?(exitOf()?0:dug):kidDug(),sh=digShake(D),a=crab.a+sway*.034+sh*.055,up=1+crab.lift*.7-D*.65;
  const bx=crab.x+cos(crab.a)*sh*2.6-sin(crab.a)*D*4,by=crab.y-crab.lift*1.6+sin(crab.a)*sh*2.6+cos(crab.a)*D*4,W=p=>toWorld(p,a,bx,by),list=[];
  const add=(p,x,y,r=0,f=1,h=1)=>list.push([p,x,y,r,f,h]);
  for(const l of legs){let[hx,hy]=W(l.hip);const air=l.t>0?sin(PI*min(1,l.t)):0,fx=l.x,fy=l.y-air*5*S;
    const far=hypot(fx-hx,fy-hy)||1,slip=clamp((far-45*S)*.6,-9*S,9*S);hx+=(fx-hx)/far*slip;hy+=(fy-hy)/far*slip;
    const d=clamp(hypot(fx-hx,fy-hy),12,T1+T2-.6),th=atan2(fy-hy,fx-hx),be=Math.acos(clamp((T1*T1+d*d-T2*T2)/(2*T1*d),-1,1))*-l.s;
    const kx=hx+cos(th+be)*T1,ky=hy+sin(th+be)*T1;
    const toe=atan2(fy-ky,fx-kx);l.tipX=kx+cos(toe)*T2;l.tipY=ky+sin(toe)*T2;
    add(P.shin,kx,ky,toe,1,.6+air*1.3);add(P.thigh,hx,hy,th+be,1,.95+air*.3)}
  for(const c of claws){const f=c.s>0?-1:1,tip=c,ang=m=>a+(c.s>0?m:PI-m),[sx,sy]=W([c.s*41,-23]),aa=ang(c.arm),ca=ang(c.claw),ex=sx+cos(aa)*13*S,ey=sy+sin(aa)*13*S;
    tip.ex=ex;tip.ey=ey;tip.ca=ca;add(P.arm,sx,sy,aa,f,up);
    const tx=ex+(cos(ca)*19-sin(ca)*8*f)*S,ty=ey+(sin(ca)*19+cos(ca)*8*f)*S;
    add(P.thumb,tx,ty,ca+c.open*f,f,up*1.05);add(P.claw,ex,ey,ca,f,up*1.15)}
  for(const s of[-1,1]){const[x,y]=W([s*12,-41]);add(P.stalk,x,y,a+s*.12,1,up)}
  /* 先把整隻的影子投在沙上，再由下往上貼紙 */
  for(const[p,x,y,r,f,h]of list)put(g,p,x,y,r,f,2.4*h,5*h,.2);
  if(LEVELS[level].long&&!flat&&D<.6){castLong(g,P.body,bx,by,a,1-D);for(const[p,x,y,r,f]of list)if(p===P.claw||p===P.thigh)castLong(g,p,x,y,r,.9-D,f)}
  put(g,P.body,bx,by,a,1,3.4*up,7*up,.3);
  for(const[p,x,y,r,f]of list){put(g,p,x,y,r,f,.7,1.5,.38);put(g,p,x,y,r,f)}
  put(g,P.under,bx,by,a,1,1,2.4,.42);put(g,P.under,bx,by,a);
  put(g,P.body,bx,by,a,1,.5,1.2,.4);put(g,P.body,bx,by,a);
  put(g,P.patch,bx,by,a,1,.7,1.7,.42);put(g,P.patch,bx,by,a);
  if(unit===1)drawCarried(g,a,bx,by);
  if(D>0){drawNest(g,a,bx,by,D);for(const s of[-1,1]){const[x,y]=W([s*12,-41]);put(g,P.stalk,x,y,a+s*.12,1,.6,1.4,.36);put(g,P.stalk,x,y,a+s*.12)}}
  for(const s of[-1,1]){const[x,y]=W([s*13.2,-52]);put(g,P.eye,x,y,a,1,.8,1.8,.42);put(g,P.eye,x,y,a)}
  if(pal.wear&&unit===1)pal.wear(g,W,a,D)}

/* 記下螃蟹此刻的姿勢；重畫拓印時暫時擺回那個姿勢 */
const n1=v=>round(v*10)/10,n2=v=>round(v*100)/100;
function getPose(){return{x:n1(crab.x),y:n1(crab.y),a:n2(crab.a),l:legs.map(l=>[n1(l.x),n1(l.y)]),c:claws.map(c=>[n2(c.arm),n2(c.claw),n2(c.open)])}}
function withPose(p,fn){const c={...crab},L=legs.map(l=>({...l})),C=claws.map(c=>({...c}));
  Object.assign(crab,{goal:null,x:p.x,y:p.y,a:p.a,vx:0,vy:0,lift:0});legs.forEach((l,i)=>{l.x=p.l[i][0];l.y=p.l[i][1];l.t=-1});claws.forEach((c,i)=>{[c.arm,c.claw,c.open]=p.c[i]});
  try{fn()}finally{Object.assign(crab,c);legs.forEach((l,i)=>Object.assign(l,L[i]));claws.forEach((c,i)=>Object.assign(c,C[i]))}}
