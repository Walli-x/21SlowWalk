'use strict';
/* ---------- 長卷 ----------
   二十一張拓印由左到右裱成一整卷。整卷就是一片長長的沙灘：上緣是海，
   底下一路走著足跡，走到卷尾就是螃蟹。螢幕上分成一段一段畫，存檔時畫成一整張。 */
const RH=660,RUB={y:96,h:444,gap:30},HEAD=236,TAIL=270;
const roll=$('roll'),rollNote=$('rollNote');
let rollJob=0,drift=0;
/* 每一段的位置和寬度：0 是卷頭，1 到 21 是拓印，22 是卷尾 */
function rollPlan(){const list=[{x:0,w:HEAD}];let x=HEAD;for(let i=0;i<21;i++){const rec=pages[i]||blankRec(i),w=rec.w*RUB.h/rec.h;list.push({x,w:w+RUB.gap,rec,lv:i,rw:w});x+=w+RUB.gap}
  list.push({x,w:TAIL});list.total=x+TAIL;return list}
/* 從頭到尾連續的波浪邊；每一張海紙的起伏都不一樣 */
const rollEdges={};
function rollEdge(seed,y,amp,total,torn){const key=seed+'|'+round(total);if(rollEdges[key])return rollEdges[key];
  const r=rng(seed),p=[];for(let x=-60,s=1;x<total+120;x+=38+r()*58){p.push([x,y+s*amp*(.35+r()*.65)]);s=-s}
  return rollEdges[key]=tear(curve(p,4),rng(seed+1),torn)}
const slice=(e,x0,x1)=>e.filter(q=>q[0]>x0-24&&q[0]<x1+24);
/* 紙的顆粒跟著整卷的座標走，段和段之間才看不到接縫 */
function rollGrain(g,x0,w,y0,y1,strength,dx){const s=TILE/paperTile.width;g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=strength;g.translate(dx,dx*.7);g.scale(s,s);g.fillStyle=g.createPattern(paperTile,'repeat');g.fillRect((x0-dx-4)/s,(y0-dx*.7)/s,(w+8)/s,(y1-y0)/s);g.restore()}
/* 畫第 i 段。g 的座標已經是整卷的座標，k 是每單位幾個像素 */
function paintRoll(g,plan,i,k){const keepPal=pal,keepK=K,T=theme('day'),o=plan[i],{x,w}=o,X=x+w,total=plan.total;pal=T;K=k;
  try{g.save();g.beginPath();g.rect(x,0,w+.5,RH);g.clip();
    /* 底紙 */
    const L=34,R=total-34,x0=max(x-4,L),x1=min(X+4,R);
    g.save();g.shadowColor='rgba(58,42,20,.5)';g.shadowBlur=8*k;g.shadowOffsetY=4*k;g.fillStyle=T.sand;g.fillRect(x0,14,x1-x0,RH-34);g.restore();
    const layerUp=layer(w+8,RH,k);layerUp.translate(4-x,0);
    const bodyG=layerUp;bodyG.save();bodyG.beginPath();bodyG.rect(L,14,R-L,RH-34);bodyG.clip();bodyG.fillStyle=T.sand;bodyG.fillRect(x-4,0,w+8,RH);rollGrain(bodyG,x,w,0,RH,.8,0);
    /* 最底下一條深一點的沙，然後是四層海紙，越上面越淺 */
    const strip=(e,c,seed,up)=>{const t=layer(w+8,RH,k);t.translate(4-x,0);const p=slice(e,x-4,X+4),far=up?-20:RH+20,fill=(q,col)=>{t.fillStyle=col;trace(t,[[x-40,far],[x-40,q[0][1]],...q,[X+40,q[q.length-1][1]],[X+40,far]]);t.closePath();t.fill()};
      fill(p,T.rim);fill(p.map(q=>[q[0],q[1]+(up?-1:1)*(2.6+1.2*sin(q[0]/23+seed))]),c);rollGrain(t,x,w,0,RH,.8,seed*13);
      bodyG.save();bodyG.shadowColor='rgba(58,42,20,.36)';bodyG.shadowBlur=5*k;bodyG.shadowOffsetX=1.5*k;bodyG.shadowOffsetY=(up?4:-1.5)*k;bodyG.drawImage(t.canvas,x-4,0,w+8,RH);bodyG.restore();t.canvas.width=0};
    strip(rollEdge(51,624,4,total,1.4),T.base,3,false);
    for(const[seed,y,a,c]of[[61,72,11,T.sea[0]],[62,57,9,T.sea[2]],[63,42,10,T.sea[3]],[64,27,6,T.sea[4]]])strip(rollEdge(seed,y,a,total,2.4),c,seed-58,true);
    /* 沙紋 */
    const r=rng(900+i);for(let n=0;n<3;n++){const a=x+r()*w*.7,y=RUB.y+RUB.h+34+r()*38,l=40+r()*60;ripple(bodyG,{k:n%2?'slit':'strip',x:a,w:3+r()*2,p:[[0,0],[l*.3,-4+r()*3],[l*.65,2],[l,-2+r()*4]]},y,r)}
    bodyG.restore();
    /* 底下那條一路走到卷尾的足跡 */
    const way=q=>594+sin(q/83)*5+sin(q/31)*2,end=total-218;
    for(let n=floorTo(x,15);n<min(X+15,end);n+=15){if(n<HEAD*.62)continue;const m=rng(n*7+5);for(const s of[-1,1])press(bodyG,{x:n+m()*4+(s>0?6:0),y:way(n)+s*9.5+(m()-.5)*3,a:(m()-.5)*.5+.1*sin(n/40),f:s,k:.95,kind:['twin','twin','fork','dash','twin','broken'][m()*6|0],seed:m()*1e6|0,s:.95})}
    g.drawImage(layerUp.canvas,x-4,0,w+8,RH);layerUp.canvas.width=0;
    const word=(t,X,Y,size,bold,a='center')=>{g.fillStyle='#5A4726';g.textAlign=a;g.textBaseline='middle';g.font=`${bold?700:500} ${size}px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif`;g.fillText(t,X,Y)};
    if(o.rec){const rec=o.rec,s=RUB.h/rec.h,img=pages[o.lv]?inkSheet(rec,k*s):blankSheet(rec,k*s).canvas,m=rng(o.lv+40);K=k;pal=T;
      g.save();g.translate(x+RUB.gap/2+o.rw/2,RUB.y+RUB.h/2+(m()-.5)*5);g.rotate((m()-.5)*.02);g.scale(s,s);g.drawImage(img,-rec.w/2-PAD,-rec.h/2-PAD,rec.w+PAD*2,rec.h+PAD*2);g.restore();img.width=0;
      word(`${o.lv+1}　${LEVELS[o.lv].name}`,x+w/2,RUB.y+RUB.h+19,15,false)}
    else if(i===0){/* 卷頭：題簽是一張歪歪的紙 */
      const t=piece(tear([...curve([[-31,-138],[2,-141],[32,-136]]),...curve([[31,-40],[33,60],[30,136]]),...curve([[0,139],[-32,137]]),...curve([[-33,40],[-30,-60]])],rng(77),1.4),'#F4EDDB',{seed:78,raw:1,pure:1});
      g.save();g.translate(132,300);put(g,t,0,0,-.02,1,3,6,.3);put(g,t,0,0,-.02,1,.8,1.8,.4);put(g,t,0,0,-.02);g.rotate(-.02);[...'慢慢走'].forEach((c,n)=>word(c,0,-78+n*66,42,true));word('二十一張拓印',0,117,9,false);g.restore()}
    else{/* 卷尾：一路走過來的螃蟹 */
      const was=[dug,carried,level];dug=0;carried=[];level=0;const p=rollCrab(total-138,576);const body=P;P=rollP||(rollP=buildCrab());withPose(p,()=>drawCrab(g));P=body;[dug,carried,level]=was}
    /* 兩端的木軸 */
    for(const q of[L,R])if(q>x-30&&q<X+30){const t=piece([[-12,-318],[11.5,-318.6],[12.2,-110],[11.4,120],[12,318],[-11.6,317.5],[-12.3,90],[-11.4,-130]],'#A07C54',{seed:88,raw:1,pure:1,inside:g=>{g.fillStyle='rgba(70,44,20,.3)';g.fillRect(4,-330,10,660);g.strokeStyle='rgba(84,56,28,.4)';g.lineWidth=1;for(const u of[-6,-1]){g.beginPath();g.moveTo(u,-318);g.quadraticCurveTo(u+2,0,u-1,318);g.stroke()}}}),
        cap=piece([[-8,-9],[8,-9],[9,0],[8,9],[-8,9],[-9,0]],'#7A5A38',{seed:89,pure:1});
      for(const y of[7,RH-13])put(g,cap,q,y);put(g,t,q,RH/2-3,0,1,3,4,.34);put(g,t,q,RH/2-3)}
    g.restore()}finally{pal=keepPal;K=keepK}}
let rollP=null;
const floorTo=(x,n)=>Math.floor(x/n)*n;
const rollCrab=(x,y)=>({x,y,a:0,l:legs.map((l,i)=>[x+l.home[0]*S+(l.group?4:-4),y+l.home[1]*S]),c:[[-1,-1.2,.16],[-.8,-1.5,.34]]});

/* ---------- 打開來看 ---------- */
function openScroll(unroll=false){view('roll');clearTimeout(filling);const n=pages.filter(Boolean).length,job=++rollJob,plan=rollPlan();
  $('title').textContent='長卷';$('rule').textContent=n===21?'左右滑，從第一關走到第二十一關':`走好 ${n} 關，還沒走的先留白`;rollNote.textContent='';
  const s=max(120,roll.clientHeight-4)/RH,k=s*min(devicePixelRatio||1,2);roll.scrollLeft=0;
  const parts=plan.map((o,i)=>{const c=document.createElement('canvas');c.style.width=o.w*s+'px';c.style.height=RH*s+'px';c.style.marginRight='-.3px';return c});roll.replaceChildren(...parts);
  let i=0;const go=()=>{if(job!==rollJob)return;const o=plan[i],c=parts[i];c.width=ceil(o.w*k);c.height=ceil(RH*k);const g=c.getContext('2d');g.setTransform(k,0,0,k,-o.x*k,0);paintRoll(g,plan,i,k);if(++i<plan.length)setTimeout(go,16)};go();
  getSaver();if(unroll&&!calm.matches)startDrift()}
/* 剛走完二十一關時，長卷會自己慢慢展開；一碰就停 */
function startDrift(){cancelAnimationFrame(drift);let was=performance.now(),x=0;const go=t=>{const dt=min(.05,(t-was)/1000);was=t;x+=dt*46;roll.scrollLeft=x;if(!viewer.hidden&&leaf===-2&&x<roll.scrollWidth-roll.clientWidth)drift=requestAnimationFrame(go)};drift=requestAnimationFrame(go)}
const stopDrift=()=>cancelAnimationFrame(drift);
function closeRoll(){rollJob++;stopDrift();for(const c of roll.children)c.width=0;roll.replaceChildren()}
/* 筆電：滾輪往下就是往右，也可以按住拖 */
roll.addEventListener('wheel',e=>{stopDrift();if(abs(e.deltaY)>abs(e.deltaX)){roll.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
let pull=null;
roll.addEventListener('pointerdown',e=>{stopDrift();if(e.pointerType==='mouse'&&!e.button){pull=[e.clientX,roll.scrollLeft];roll.setPointerCapture(e.pointerId)}});
roll.addEventListener('pointermove',e=>{if(pull)roll.scrollLeft=pull[1]-(e.clientX-pull[0])});
for(const t of['pointerup','pointercancel'])roll.addEventListener(t,()=>{pull=null});

/* ---------- 存成圖片 ---------- */
/* 一整張：手機的 canvas 有大小上限，所以控制在 1600 萬個像素以內 */
async function rollImage(tell,shrinkBy=1){const plan=rollPlan(),k=min(2,Math.sqrt(16e6/(plan.total*RH)),16000/plan.total)*shrinkBy,c=document.createElement('canvas');c.width=Math.floor(plan.total*k);c.height=Math.floor(RH*k);
  const g=c.getContext('2d');g.scale(k,k);g.fillStyle=theme('day').desk;g.fillRect(0,0,plan.total,RH);rollGrain(g,0,plan.total,0,RH,.8,0);
  for(let i=0;i<plan.length;i++){paintRoll(g,plan,i,k);tell(i+1,plan.length);await new Promise(r=>setTimeout(r,0))}
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));c.width=0;
  if(!blob&&shrinkBy>.5)return rollImage(tell,shrinkBy*.7);return blob}
/* claude.ai 的頁面要用它的下載功能；放在一般網站時用普通的下載連結 */
let saver;
function getSaver(){return saver||(saver=window.claude&&window.claude.use?window.claude.use('downloads').catch(()=>null):Promise.resolve(null))}
let saving=false;
async function saveRoll(){if(saving)return;saving=true;const btn=$('saveBtn');btn.disabled=true;const job=rollJob;
  try{const blob=await rollImage((i,n)=>{if(job===rollJob)rollNote.textContent=`正在裱成一張 ${i} / ${n}`});if(!blob)throw 0;
    if(!(window.claude&&window.claude.use)){if(matchMedia('(pointer:coarse)').matches){if(job===rollJob)showShot(blob);return}   /* 手機：把圖放出來長按，才會進相簿 */
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='慢慢走-長卷.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);rollNote.textContent='圖片存好了';return}
    const d=await Promise.race([getSaver(),new Promise(r=>setTimeout(r,4000,null))]);
    if(d)try{await d.save({filename:'慢慢走-長卷.jpg',data:blob});rollNote.textContent='圖片存好了';return}
      catch(e){if(e&&e.code==='declined'){rollNote.textContent='這次沒有存，想存再按一次';return}}
    if(job===rollJob)showShot(blob)}
  catch(_){rollNote.textContent='這台裝置畫不出這麼大的圖，換電腦再試一次'}
  finally{saving=false;btn.disabled=false}}
/* 不能直接下載時，把圖放出來，長按就能存 */
let shotUrl='';
function showShot(blob){const im=new Image();im.alt='二十一張拓印裱成的長卷';if(shotUrl)URL.revokeObjectURL(shotUrl);im.src=shotUrl=URL.createObjectURL(blob);view('shot');$('title').textContent='長卷';$('rule').textContent='長按圖片就能存起來';$('shot').replaceChildren(im)}
$('rollBtn').addEventListener('click',()=>openScroll());
$('saveBtn').addEventListener('click',saveRoll);
