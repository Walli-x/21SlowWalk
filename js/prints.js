'use strict';
/* ---------- 足跡 ----------
   形狀由「哪隻腳、怎麼踩」決定。x 沿著短線，負 y 朝腳尖外側，正 y 朝身體 */
function bar(pts,ws,r){const d=curve(pts,1.5),n=d.length,m=ws.length-1,a=[],b=[];d.forEach((q,i)=>{const p=d[max(0,i-1)],t=d[min(n-1,i+1)],l=hypot(t[0]-p[0],t[1]-p[1])||1,
    nx=-(t[1]-p[1])/l,ny=(t[0]-p[0])/l,u=i/(n-1)*m,k=min(m-1,u|0),w=(ws[k]+(ws[k+1]-ws[k])*(u-k))/2*(.88+r()*.24);a.push([q[0]+nx*w,q[1]+ny*w]);b.unshift([q[0]-nx*w,q[1]-ny*w])});return a.concat(b)}
const MARKS={
  /* 兩趾並排：一次就是一對小短線 */
  twin(r){const L=4.2+r()*1.6,M=L*(.72+r()*.3),o=(r()-.5)*2.4,b=(r()-.5)*1.6,h=r()<.5?1:-1;return[
    bar([[-L*h,-2.7+b*.5],[0,-2.9-b*.3],[L*h,-2.5+b*.4]],[1.2,3,1.1],r),bar([[(o-M)*h,2.4],[o*h,2.8+b*.3],[(o+M)*h,2.5-b*.4]],[1.1,2.7,.9],r)]},
  /* 平踩：一道微彎的短線，一頭重一頭輕 */
  dash(r){const L=4.6+r()*2.6,b=(r()-.5)*3,h=r()<.5?1:-1;return[bar([[-L*h,b],[-L*.3*h,-b*.3],[L*.4*h,-b*.3],[L*h,b*.7]],[1.8,3.9,3.2,1],r)]},
  /* 腳尖戳進沙裡，帶出兩道分岔 */
  fork(r){const a=3.6+r()*1.8,c=3.4+r()*2,u=r()<.5?1:-1;return[bar([[-.8*u,-3.6],[-a*.6*u,0],[-a*u,5+r()*1.5]],[3,2.9,1],r),bar([[1.6*u,-2.6],[c*.75*u,.4],[(c+.8)*u,3.2+r()]],[2.4,2.2,.8],r)]},
  /* 踩下後往身體勾一下 */
  hook(r){const u=r()<.5?1:-1,e=4.5+r()*2.5;return[bar([[-6*u,.8],[-1.5*u,-1.6],[3.2*u,-1.4],[5.4*u,1.4],[4.6*u,e]],[1.2,3.4,3.5,2.6,.9],r)]},
  /* 沒踩實：線斷成一長一短 */
  broken(r){const u=r()<.5?1:-1,g=r()*1.2;return[bar([[-6.6*u,.6],[-3*u,-.5],[.8*u,0]],[1.4,3.5,2],r),bar([[(3.2+g)*u,.2],[(5+g)*u,.5],[(6.4+g)*u,1.2]],[2,2.7,1.2],r)]},
  /* 轉身：腳尖在原地擰，刮出一道彎痕和一絲細線 */
  twist(r){const u=r()<.5?1:-1,k=2.4+r()*2.6,L=6+r()*2.5;return[bar([[-L*u,k],[-L*.4*u,-.6],[L*.35*u,-.9],[L*.9*u,k*.5]],[.7,2.6,4,1.6],r),
    ...(r()<.55?[bar([[-L*.5*u,k+2.8],[0,2.9],[L*.5*u,3.4]],[.5,1.2,.5],r)]:[])]}};
Object.assign(MARKS,{
  /* 岩石上：只刮出一兩道細痕 */
  scratch(r){const L=4+r()*3,u=r()<.5?1:-1;return[bar([[-L*u,.4],[0,-.5],[L*u,.2]],[.5,1.3,.4],r),...(r()<.6?[bar([[-L*.4*u,2.4],[L*.7*u,2.1]],[.4,1,.3],r)]:[])]},
  /* 雨點打出來的小坑 */
  pit(r){const d=1.3+r()*1.3;return[Array.from({length:7},(_,i)=>{const t=i/7*2*PI,k=d*(.8+r()*.4);return[cos(t)*k,sin(t)*k]})]},
  /* 寄居蟹：左右兩排小點 */
  dots(r){return[-6,-3,4,7].map((y,i)=>{const x=(i%2)*3+(r()-.5)*2,d=1.1+r()*.6;return Array.from({length:6},(_,j)=>{const t=j/6*2*PI;return[x+cos(t)*d*1.5,y+sin(t)*d]})})}});
Object.assign(MARKS,{
  six(r){return[bar([[3.2,-6],[-.6,-5],[-3.6,-.6],[-3.4,3.8],[0,6],[3.5,4],[3.1,.7],[0,-.7],[-2.8,1.2]],[1.5,2,2.3,2.3,2.2,2.2,2,1.8,1.2],r)]},
  seven(r){return[bar([[-4,-5.4],[0,-5.6],[3.7,-5.5],[4,-5],[1.6,-.6],[-.4,6.2]],[2,2.2,2.2,2.3,2.2,1.8],r)]}});
/* 以成對的短線為主，再依每隻腳的習慣穿插別的踩法 */
const HABIT=[['twin','fork','twin','fork','dash'],['twin','dash','twin','broken'],['twin','dash','twin','hook','twin','flap']];
const marksG=()=>marks.getContext('2d');
const spinning=()=>unit===1&&abs(crab.va)*18>hypot(crab.vx,crab.vy);
function land(l){l.print=null;if(spinning()){steps++;return}const x=l.x*unit,y=l.y*unit;if(flooded(x,y))return;        /* 水底下不留痕跡 */
  const on=zoneAt(x,y);if(unit===1)steps++;footfall(x,on);
  if(on==='pool'){if(unit===1)wetFeet=14;return}
  if(on==='kelp'||unit!==1&&seedP()<.5)return;                                  /* 小螃蟹很輕，一半的腳步不留痕跡 */
  if(l.old){press(marksG(),l.old,.35);return}                                   /* 踩進舊的刻痕，把它踩深一點 */
  if(hypot(l.x-l.fx,l.y-l.fy)<3||props.some(p=>hypot(x-p[0],y-p[1])<p[2]))return;
  const r=seedP,[hx,hy]=toWorld(l.hip),out=atan2(l.y-hy,l.x-hx),a=l.mate?l.mate.a+(r()-.5)*.3:out+PI/2+(r()-.5)*.36,habit=HABIT[l.i];
  let kind=abs(crab.va)>.45&&r()<.7?'twist':habit[r()*habit.length|0];if(kind===l.last)kind=habit[r()*habit.length|0];l.last=kind;
  if(on==='rock')kind='scratch';else if(on==='bar'&&r()<.4)kind='flap';
  const slow=1-min(1,hypot(crab.vx,crab.vy)/TOP_SPEED),heavy=on==='bar',size=unit===1?(heavy?1.22:1):.58;
  const p={x,y,a,f:cos(out-a+PI/2)>=0?1:-1,k:heavy?1:min(1,.74+r()*.2+slow*.14),kind,seed:r()*1e6|0,pair:!!l.mate||kind==='twin'||kind==='fork',s:size};
  if(unit===1&&wetFeet>0&&on!=='rock'){wetFeet--;p.w=.3+wetFeet*.04}
  if(pal.digits&&kind!=='scratch'){p.kind=l.s>0?'seven':'six';p.a=(r()-.5)*.6;p.f=1;p.s=size*1.5;p.pair=true}
  if(l.mate)l.mate.pair=true;l.print=p;prints.push(p);press(marksG(),p)}
/* 抬腳時腳尖沒完全離地，往下一步的方向拖出一條淺痕；後腳比較常拖 */
function drag(l){if(spinning()){l.print=null;return}const o=l.print,r=seedP;l.print=null;if(!o||unit!==1||o.kind==='scratch'||r()>(zoneAt(l.x,l.y)==='bar'?.8:[.22,.3,.5][l.i])||flooded(l.x,l.y))return;
  const d=hypot(l.tx-l.fx,l.ty-l.fy);if(d<9)return;
  const p={x:l.fx,y:l.fy,a:atan2(l.ty-l.fy,l.tx-l.fx),f:1,k:.62,kind:'tail',len:min(12,d*.45)*(.6+r()*.5),seed:r()*1e6|0};prints.push(p);press(marksG(),p)}
/* 同一個種子永遠剪出同一個形狀 */
const SHAPES=new WeakMap();
function shapeOf(p){let s=SHAPES.get(p);if(s)return s;const r=rng(p.seed);s={cut:[]};
  if(p.kind==='tail'){const c=(r()-.5)*3,L=p.len;s.tail=bar([[1.5,0],[L*.5+1.5,c],[L+2,c*.6]],[2.1,1.5,.4],r)}
  /* 石頭推過的溝：兩道邊，中間淺淺凹下去 */
  else if(p.kind==='groove'){const L=p.len/2+1.2,j=()=>(r()-.5)*1.1;s.cut=[-11,11].map(y=>bar([[-L,y+j()],[L,y+j()]],[2.2,2.5],r));s.bed=bar([[-L,j()],[L,j()]],[19,19],r)}
  else if(p.kind==='pit'||p.kind==='dots')s.cut=MARKS[p.kind](r);
  else{const size=.8+r()*.26,fit=q=>q.map(v=>[v[0]*size,v[1]*size]);
    if(p.kind==='flap'){const w=4+r()*1.6,h=3.4+r()*1.2,t=(r()-.5)*2,moon=(H,k)=>Array.from({length:11},(_,i)=>{const q=i/10*PI;return[-cos(q)*w*k+t*sin(q),sin(q)*H-.4]});
      s.cut=[fit(moon(h,1))];s.flap=fit(moon(-h*.72,.96))}
    else{s.cut=MARKS[p.kind](r).map(fit);
      if(r()<.6){const L=3+r()*2.4,o=(r()-.5)*4,y={fork:7.6,twin:6.4,twist:7,hook:7}[p.kind]||4.2;s.ridge=fit(bar([[o-L,y],[o,y+.9],[o+L,y-.1]],[.8,2.3,.7],r))}}}
  SHAPES.set(p,s);return s}
/* 壓進沙紙：下緣受光、上緣有紙的切面、裡面露出深一層的紙 */
function press(g,p,k=p.k){const s=shapeOf(p),at=(q,dx,dy,c)=>{g.save();g.translate(dx,dy);g.rotate(p.a);g.scale(p.s||1,p.f*(p.s||1));trace(g,q);g.closePath();g.restore();if(c){g.fillStyle=c;g.fill()}};
  g.save();g.translate(p.x,p.y);g.globalAlpha=k;
  if(s.tail){at(s.tail,.5,.8,pal.mark[2]+'CC');at(s.tail,0,0,pal.mark[3]);g.restore();return}
  if(s.bed){g.globalAlpha=k*.45;at(s.bed,0,0,pal.mark[3]);g.globalAlpha=k}
  /* 濕腳：沙被沾濕的一小塊 */
  if(p.w){g.globalAlpha=p.w*.5;g.fillStyle=pal.damp;soft(g,ring(9,6.5,p.seed,.2,7).filter((_,i)=>i%4===0));g.fill();g.globalAlpha=k}
  if(p.kind==='scratch'){for(const q of s.cut)at(q,0,0,pal.night?'#D5DAE0':'#E6E3D4');g.restore();return}
  for(const q of s.cut)at(q,.9,1.3,pal.mark[2]);
  for(const q of s.cut){at(q,0,0,pal.mark[0]);g.save();g.clip();at(q,.9,1.35,pal.mark[1]);g.restore()}
  const up=s.flap||s.ridge;if(up&&k>.5){g.globalAlpha=1;g.shadowColor='rgba(70,50,22,.42)';g.shadowBlur=(s.flap?1.8:1)*K;g.shadowOffsetX=(s.flap?.9:.4)*K;g.shadowOffsetY=(s.flap?1.7:.8)*K;at(up,0,0,mix(pal.sand,pal.core,s.flap?.65:.4))}
  g.restore()}
