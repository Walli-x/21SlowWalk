'use strict';
/* ---------- 二十一縮時 ----------
   大約三十秒，從第一關放到第二十一關。每一關是一張紙卡，疊在前一張上面；
   卡片裡是真的沙灘，螃蟹照著你走過的路再走一次，只是快很多。 */
let film=null;
const CLIP=1.36,LEAD_IN=.6,TAIL_OUT=1.5,FAST=7;
const filmUi=$('film'),rest=(ms=0)=>new Promise(r=>setTimeout(r,ms));
/* 走過的路：把拓印裡的足跡十個十個平均，就是身體經過的地方。沒走過的關卡用預設的路 */
function filmPath(lv,rec=pages[lv]){const A={l:76,r:UW-76,t:392*seaK-(LEVELS[lv].low||0),b:UH-100},fit=p=>[clamp(p[0],A.l,A.r),clamp(p[1],A.t,A.b)];
  if(rec){const p=rec.p.filter(q=>STEP(q[5])&&q[4]>.4&&!(q[8]<.8)),out=[];for(let i=0;i+10<=p.length;i+=6){let x=0,y=0;for(let j=0;j<10;j++){x+=p[i+j][0];y+=p[i+j][1]*UH/rec.uh}out.push(fit([x/10,y/10]))}if(out.length>6)return out}
  const top=286*seaK,at=f=>top+f*(UH-top),go=LEVELS[lv].set.filter(o=>o[0]==='pick'||o[0]==='stone').map(o=>[o[1],at(o[2])]);return[[lv%2?290:104,at(.3)],...go,[lv%2?110:284,at(.6)],[lv%2?270:120,at(.78)]].map(fit)}

async function playFilm(after){if(film)return;stopDrift();viewer.hidden=true;leaf=-1;closeRoll();finger.down=false;if(rub)keepRub();finale=false;
  const me=film={t:0,load:0,i:-1,acc:0,after,level,k:K,scenes:[],looks:{}};jobs=[];ready=null;rub=null;dug=0;crab.goal=null;dropTrail();fade=0;shot=null;
  document.body.classList.add('filming');filmUi.hidden=false;$('filmTitle').textContent='二十一縮時';$('filmAdd').textContent='正在把沙灘一片一片排好';hush();wake();
  /* 桌面、卡片先照螢幕的解析度做好 */
  const r=rng(333),w=UW,h=UH,m=13;film.desk=layer(UW,UH);film.desk.fillStyle=theme('day').desk;film.desk.fillRect(0,0,UW,UH);grain(film.desk,7,.8);film.pile=layer(UW,UH);film.pile.drawImage(film.desk.canvas,0,0,UW,UH);
  film.hole=ragged(ring4(w,h),r,2.2);const rim=ragged(ring4(w+m*2,h+m*2),r,2.6).map(q=>[q[0]-m,q[1]-m]);film.s=min(300/UW,(UH-226)/UH);film.cy=58+UH*film.s/2;
  film.card=layer((w+60)*film.s,(h+60)*film.s);film.card.scale(film.s,film.s);film.card.translate(30,30);film.card.shadowColor='rgba(58,42,20,.5)';film.card.shadowBlur=9*K;film.card.shadowOffsetX=2.4*K;film.card.shadowOffsetY=6*K;film.card.fillStyle=theme('day').rim;trace(film.card,rim);film.card.closePath();film.card.fill();film.card.shadowColor='transparent';grain(film.card,9,.6);
  /* 場景用比較小的解析度，二十一片才放得進手機的記憶體；原本的場景先收掉 */
  for(const s of sea)s.img.width=0;wetSand.img.width=0;ground.width=0;marks.width=0;K=min(K,1.5);
  for(let lv=0;lv<21;lv++){await rest();if(film!==me)return;const n={lv,theme:themeOf(lv),pal:theme(themeOf(lv))};n.ground=inScene(n,()=>buildGround(lv));
    if(!me.looks[n.theme]){const k=K;me.looks[n.theme]=inScene(n,()=>{if(SKINS[n.theme])K=min(K,1);const a={sea:[0,1,2,3,4].map(buildSheet),wetSand:buildWetSand()};K=k;return{...a,P:buildCrab(),bits:buildBits()}})}
    me.scenes.push(n);me.load=(lv+1)/21}
  marks=layer(UW,UH).canvas;me.load=2;last=performance.now()}
const ring4=(w,h)=>[...curve([[0,0],[w*.3,-1.5],[w*.7,1.5],[w,0]],9),...curve([[w,0],[w+1.5,h*.4],[w-1,h*.7],[w,h]],9),...curve([[w,h],[w*.6,h+1.5],[w*.25,h-1],[0,h]],9),...curve([[0,h],[-1.5,h*.6],[1,h*.3],[0,0]],9)];

function filmClip(i){const n=film.scenes[i],o=film.looks[n.theme],r=rng(i*31+4),L=LEVELS[i];if(film.i>=0){const p=film.pile,k=film.k;p.setTransform(k,0,0,k,0,0);filmCard(p,1);film.scenes[film.i].ground.width=0}
  film.i=i;film.ct=0;film.a=(r()-.5)*.07;film.x=(r()-.5)*12;film.y=(r()-.5)*8;
  pal=n.pal;dressPage();ground=n.ground;[props,outlines,blocks,zones,things]=n.s;sea=o.sea;wetSand=o.wetSand;P=o.P;bits=o.bits;level=i;
  wipeMarks();Object.assign(water,{a:0,base:0,low:L.low||0,wetAt:0,wet:0});phase='walk';clock=L.walk*(L.waves?.4:L.creep?.26:L.birds?.13:0);awake=true;
  film.path=filmPath(i);film.j=1;film.stay=0;Object.assign(crab,{x:film.path[0][0],y:film.path[0][1],a:0,vx:0,vy:0,va:0,lift:1});plant();startLevel();
  if(walker)walker.u=.3;
  $('filmTitle').textContent=`第 ${i+1} 關　${L.name}`;$('filmAdd').textContent=(i?'＋ ':'')+L.add;paperSound(.5)}
function stepFilm(dt){if(film.load<2)return;film.t+=dt;const u=film.t-LEAD_IN;if(u<0)return;const i=min(20,Math.floor(u/CLIP));
  if(i>film.i)filmClip(film.i+1);film.ct+=dt;
  if(u>=21*CLIP){if(!film.end){film.end=true;$('filmTitle').textContent='二十一關，慢慢走完';$('filmAdd').textContent='每一關，多一點點'}if(u>=21*CLIP+TAIL_OUT){stopFilm();return}}
  film.acc=min(film.acc+dt*FAST,.5);while(film.acc>1/40){film.acc-=1/40;
    const p=film.path,q=p[film.j];film.stay+=1/40;if(hypot(q[0]-crab.x,q[1]-crab.y)<34||film.stay>2.5){film.stay=0;film.j=min(p.length-1,film.j+1)}
    const t=p[film.j],d=hypot(t[0]-crab.x,t[1]-crab.y)||1;crab.goal=t;finger.down=true;finger.x=t[0]+(t[0]-crab.x)/d*70;finger.y=t[1]+(t[1]-crab.y)/d*70;update(1/40)}}
/* 一張卡片：e 是滑進來的程度 */
function filmCard(g,e){const s=film.s;g.save();g.translate(UW/2+film.x+(1-e)*440,film.cy+film.y-(1-e)*30);g.rotate(film.a+(1-e)*.22);g.drawImage(film.card.canvas,-(UW/2+30)*s,-(UH/2+30)*s,(UW+60)*s,(UH+60)*s);
  g.scale(s,s);g.translate(-UW/2,-UH/2);trace(g,film.hole);g.closePath();g.clip();g.drawImage(ground,0,0,UW,UH);paintScene(g);g.restore()}
function drawFilm(){const k=film.k;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(film.pile.canvas,0,0);ctx.setTransform(k,0,0,k,0,0);
  if(film.i>=0){const q=min(1,film.ct/.3);filmCard(ctx,calm.matches?1:1-Math.pow(1-q,3))}
  /* 一關一對足跡，慢慢走成一排 */
  const y=film.cy+UH*film.s/2+30,n=film.load<2?round(film.load*21):film.i+1,keep=pal;pal=theme('day');for(let i=0;i<21;i++){const p=filmDots[i]||(filmDots[i]={f:i%2?1:-1,a:PI/2+(rng(i)()-.5)*.4,kind:'twin',seed:i*97+3,s:.95});p.x=45+i*15;p.y=y+(i%2?4:-4);press(ctx,p,i<n?(film.load<2?.4:1):.16)}pal=keep}
const filmDots=[];
/* 收工：把場景放掉，回到原本那一關 */
function dropFilm(){const f=film;film=null;K=f.k;level=f.level;for(const n of f.scenes)n.ground.width=0;for(const o of Object.values(f.looks)){for(const s of o.sea)s.img.width=0;o.wetSand.img.width=0}
  f.desk.canvas.width=f.pile.canvas.width=f.card.canvas.width=0;finger.down=false;crab.goal=null;phase='walk';document.body.classList.remove('filming');filmUi.hidden=true;return f}
function stopFilm(){const f=dropFilm();marks=layer(UW,UH).canvas;pal={...pal,name:''};goLevel(level);if(f.after)f.after()}
$('filmBtn').addEventListener('click',()=>playFilm(()=>{if(pages.some(Boolean))openScroll();else openBook()}));
$('skipBtn').addEventListener('click',()=>{if(film)stopFilm()});
