'use strict';
/* ---------- 座標：寬度固定為 390 單位，高度隨螢幕 ---------- */
const UW=390;
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let UH=844,K=1,seaK=1;
/* 這一關的場景：紙色、不留腳印的地方、拓印要描的輪廓、擋路的、地形、會動的 */
let pal,props=[],outlines=[],blocks=[],zones=[],things=[],longSun=false;
let ground,marks;                       /* ground 是乾淨的沙灘，marks 是只有足跡的透明層 */
/* 裝置關掉動畫的時候，搖晃和抖動都收起來；開場可以按「打開動態」全部打開 */
const still=matchMedia('(prefers-reduced-motion: reduce)');let lively=false;try{lively=localStorage.getItem('slow-walk.lively')==='1'}catch(_){}
const calm={get matches(){return still.matches&&!lively}};
const {sin,cos,PI,hypot,atan2,min,max,abs,round,ceil}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
const wrap=a=>a-2*PI*round(a/(2*PI));
function rng(s){return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function layer(w,h,k=K){const o=document.createElement('canvas');o.width=ceil(w*k);o.height=ceil(h*k);const g=o.getContext('2d');g.setTransform(k,0,0,k,0,0);return g}

/* ---------- 紙：顆粒、斑駁、纖維 ---------- */
const TILE=320;
const paperTile=(()=>{
  const n=480,r=rng(2114),o=document.createElement('canvas');o.width=o.height=n;
  const g=o.getContext('2d'),d=g.createImageData(n,n),m=12,lat=Array.from({length:m*m},r);
  const mottle=(x,y)=>{const u=x/n*m,v=y/n*m,i=u|0,j=v|0,s=t=>t*t*(3-2*t),a=s(u-i),b=s(v-j),at=(p,q)=>lat[(p%m)+(q%m)*m];
    return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b};
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){
    const v=(r()+r()-1)*.75+(mottle(x,y)-.5)*.22,dark=v<0;
    d.data[i]=dark?74:255;d.data[i+1]=dark?54:249;d.data[i+2]=dark?30:232;d.data[i+3]=min(1,abs(v))*105}
  g.putImageData(d,0,0);
  for(let i=0;i<230;i++){const x=r()*n,y=r()*n,a=r()*2*PI,l=5+r()*15,b=a+(r()-.5)*1.6;
    g.strokeStyle=r()<.45?'rgba(84,62,34,.2)':'rgba(255,251,238,.42)';g.lineWidth=.6+r()*.7;
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+cos(a)*l*.5,y+sin(a)*l*.5,x+cos(b)*l,y+sin(b)*l);g.stroke()}
  return o})();
/* 每張紙取不同的位置和方向，才不會看起來像同一張紙 */
function grain(g,seed,strength){if(pal&&pal.flat)return;const r=rng(seed);g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=strength;
  g.translate(r()*TILE,r()*TILE);g.rotate(r()*2*PI);const s=TILE/paperTile.width;g.scale(s,s);
  g.fillStyle=g.createPattern(paperTile,'repeat');g.fillRect(-4000,-4000,8000,8000);g.restore()}

/* ---------- 刀工 ---------- */
function curve(p,step=2){const out=[];for(let i=0;i<p.length-1;i++){
  const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c,n=max(2,ceil(hypot(c[0]-b[0],c[1]-b[1])/step));
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3);out.push([f(0),f(1)])}}
  out.push(p[p.length-1]);return out}
/* 剪刀：一刀長一刀短，接點有小小的角 */
function snip(p,r,a=7,b=20,j=.7){const out=[p[0]];let left=a;for(let i=1;i<p.length;i++){left-=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
  if(left<=0){out.push([p[i][0]+(r()-.5)*j,p[i][1]+(r()-.5)*j]);left=a+r()*(b-a)}}out.push(p[p.length-1]);return out}
/* 手撕：毛毛的短邊 */
function tear(p,r,amp){let n=0;return snip(p,r,1.6,4.2,0).map(q=>{n=n*.55+(r()-.5)*amp;return[q[0],q[1]+n]})}
/* 一片一片剪出來的圓弧，大小深淺都不一樣 */
function lobes(x,list){const out=[];for(const[w,d,skew,y0,y1]of list){const n=ceil(w/3);
  for(let i=0;i<=n;i++){const t=i/n;out.push([x+w*t,y0+(y1-y0)*t+d*Math.pow(sin(PI*Math.pow(t,skew)),.8)])}x+=w}return out}
function trace(g,p){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]))}
function soft(g,p){const n=p.length;g.beginPath();for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;i?g.quadraticCurveTo(a[0],a[1],mx,my):g.moveTo(mx,my)}
  g.quadraticCurveTo(p[0][0],p[0][1],(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2);g.closePath()}
/* 中間胖兩頭尖的長條 */
function sliver(pts,w,r){const d=snip(curve(pts),r,6,13,.5),n=d.length,top=[],bot=[];
  d.forEach((q,i)=>{const a=d[max(0,i-1)],b=d[min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,
    k=w/2*Math.pow(sin(PI*clamp((i+.15)/(n-.7),0,1)),.6)*(.8+r()*.4);top.push([q[0]+nx*k,q[1]+ny*k]);bot.unshift([q[0]-nx*k,q[1]-ny*k])});return top.concat(bot)}

/* 一張上緣貼齊畫面、下緣剪出形狀的紙 */
function sheet(edge,o){const g=layer(UW,UH),r=rng(o.seed);
  const fill=(p,c)=>{g.fillStyle=c;trace(g,[[-30,-10],...p,[UW+30,-10]]);g.closePath();g.fill()};
  if(o.torn){
    /* 手撕的紙：白色紙芯露出來的寬度時寬時窄，兩條邊各有各的毛 */
    const rip=tear(edge,r,3.4);fill(rip,o.core);let w=o.torn,n=0;const drift=[r()*6,r()*6];
    fill(rip.map(q=>{n=n*.5+(r()-.5)*1.5;w=o.torn*(1+.5*sin(q[0]/23+drift[0])+.32*sin(q[0]/9+drift[1]));return[q[0],q[1]-max(1,w)+n]}),o.face)}
  else{const p=snip(edge,r,o.a||7,o.b||20,.8);fill(p,o.core);fill(p.map(q=>[q[0]+.2,q[1]-1.5]),o.face)}
  grain(g,o.seed,o.grain||.8);
  if(o.holes){g.globalCompositeOperation='destination-out';g.fillStyle='#000';for(const h of o.holes){trace(g,sliver(h.p,h.w,r));g.closePath();g.fill()}g.globalCompositeOperation='source-over'}
  return g.canvas}
/* 光從左上來：貼近的硬影加上一層稍遠的影子 */
function lay(g,img,h=1,w=UW,hh=UH){g.save();
  for(const[a,b,x,y]of[[.3,7*h,2.4*h,6*h],[.34,1.6,.8,2*h]]){g.shadowColor=`rgba(58,42,20,${a})`;g.shadowBlur=b*K;g.shadowOffsetX=x*K;g.shadowOffsetY=y*K;g.drawImage(img,0,0,w,hh)}
  g.restore();img.width=img.height=0}

/* 天色：小東西的紙跟著變暗或變暖 */
const shade=c=>{const n=parseInt(c.slice(1),16),t=pal.tint;return`rgb(${round((n>>16)*t[0])},${round((n>>8&255)*t[1])},${round((n&255)*t[2])})`};
/* 一小片紙：先烤成圖，再連同影子一起貼 */
function piece(pts,color,o={}){const pad=12,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=min(...xs)-pad,y0=min(...ys)-pad,w=max(...xs)-x0+pad,h=max(...ys)-y0+pad;
  const g=layer(w,h),shape=()=>{if(o.raw){trace(g,pts);g.closePath()}else soft(g,pts)};g.translate(-x0,-y0);shape();g.fillStyle=o.pure?color:shade(color);g.fill();
  g.save();g.globalCompositeOperation='source-atop';
  g.lineWidth=pal.line?pal.line[1]:2.4;g.strokeStyle=pal.line?pal.line[0]:pal.night?'rgba(214,220,235,.22)':'rgba(255,226,198,.34)';shape();g.stroke();
  if(o.inside)o.inside(g);g.restore();
  grain(g,o.seed||5,o.grain||.8);
  const s=layer(w,h);s.shadowColor='rgba(58,38,18,1)';s.shadowBlur=2.6*K;s.shadowOffsetX=3000;s.drawImage(g.canvas,-3000/K,0,w,h);
  return{img:g.canvas,sh:s.canvas,x:x0,y:y0,w,h,pts}}
let flat=false;                          /* 拓印時只要形狀，不要影子 */
function put(g,p,x,y,a=0,flip=1,dx=0,dy=0,alpha=0){if(alpha&&flat)return;g.save();g.translate(x+dx,y+dy);g.rotate(a);g.scale(1,flip);
  if(alpha){g.globalAlpha=alpha;g.drawImage(p.sh,p.x,p.y,p.w,p.h)}else g.drawImage(p.img,p.x,p.y,p.w,p.h);g.restore()}
function glue(g,p,x,y,a,h=1){outlines.push(p.pts.map(q=>[x+q[0]*cos(a)-q[1]*sin(a),y+q[0]*sin(a)+q[1]*cos(a)]));if(longSun)castLong(g,p,x,y,a,h*.5);put(g,p,x,y,a,1,2*h,4*h,.28);put(g,p,x,y,a,1,.7,1.5,.4);put(g,p,x,y,a)}
/* 太陽很低時的長影子：同一片影子往右下拉開 */
function castLong(g,p,x,y,a,k=1,f=1){for(let i=1;i<=10;i++)put(g,p,x,y,a,f,i*11*k,i*3.6*k,.065)}
/* 一圈不規則的紙邊 */
function ring(rx,ry,seed,rough=.13,n=11){const r=rng(seed),p=Array.from({length:n},(_,i)=>{const t=(i+(r()-.5)*.5)/n*2*PI,d=1+(r()-.5)*2*rough;return[cos(t)*rx*d,sin(t)*ry*d]}),out=[];
  for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],e=[(b[0]+c[0])/2,(b[1]+c[1])/2];for(let k=0;k<7;k++){const t=k/7,u=1-t;out.push([u*u*m[0]+2*u*t*b[0]+t*t*e[0],u*u*m[1]+2*u*t*b[1]+t*t*e[1]])}}return out}
const ragged=(p,r,amp)=>p.map(q=>[q[0]+(r()-.5)*amp,q[1]+(r()-.5)*amp]);
const moved=(p,x,y)=>p.map(q=>[q[0]+x,q[1]+y]),thin=(p,n=26)=>{const k=ceil(p.length/n);return p.filter((_,i)=>i%k===0)};
const mix=(a,b,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
