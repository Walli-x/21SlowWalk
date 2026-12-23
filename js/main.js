'use strict';
/* ---------- 手指 ---------- */
function read(e){const b=cv.getBoundingClientRect();finger.x=(e.clientX-b.left)/b.width*UW;finger.y=(e.clientY-b.top)/b.height*UH}
cv.addEventListener('pointerdown',e=>{if(film||(e.pointerType==='mouse'&&e.button))return;if(opening)leaveOpening(home);if(finger.down)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}
  finger.down=true;finger.id=e.pointerId;read(e);if(!awake){awake=true;hintLeft=min(hintLeft,4)}wake()});
cv.addEventListener('pointermove',e=>{if(film||opening||!finger.down||e.pointerId!==finger.id)return;
  /* 手指動得快的時候，瀏覽器會把好幾點併成一次，全部都要 */
  const all=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of all.length?all:[e]){read(q);if(lineOn)addLine(finger.x,finger.y)}});
for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(e.pointerId===finger.id){finger.down=false;finger.id=null}});
/* iPhone：擋掉長按放大鏡和頁面捲動 */
for(const t of['touchstart','touchmove'])cv.addEventListener(t,e=>e.preventDefault(),{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- 紙籤上的一句話 ---------- */
const hint=$('hint');
let hintLeft=0;                         /* 還要顯示幾秒；沒人碰的時候不倒數 */
function say(title,text,secs){if(opening)return;$('hintTitle').textContent=title;$('hintText').textContent=text;hint.classList.remove('gone');hintLeft=secs}
function hush(){hint.classList.add('gone')}

/* ---------- 迴圈 ---------- */
let raf=0,last=0;
function update(dt){time+=dt;if(opening)stepDemo(dt);if(hintLeft>0&&(awake||phase!=='walk')&&(hintLeft-=dt)<=0)hush();if(fade>0&&(fade-=dt/1.1)<=0){shot.canvas.width=0;shot=null}
  if(dug>0)tuck(dt,dug);else if(phase!=='rub'){stepBody(dt);stepLegs(dt);stepClaws(dt)}                    /* 拓印的時候，螃蟹乖乖待在紙下面 */
  stepThings(dt);stepTide(dt)}
/* 沙灘以上的東西；縮時也用這一段 */
function paintScene(g){drawWet(g);g.drawImage(marks,0,0,UW,UH);if(!film)drawLine(g);drawThings(g);drawHermit(g);if(LEVELS[level].kid)drawKid(g);const X=dug>0&&exitOf();if(!X)drawCrab(g);else if(!X.over)drawExit(g,X);drawSea(g);if(X&&X.over)drawExit(g,X);if(film)drawSky(g)}
function draw(){ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(ground,0,0);ctx.setTransform(K,0,0,K,0,0);paintScene(ctx);
  if(fade>0){ctx.globalAlpha=ease(fade);ctx.drawImage(shot.canvas,0,0,UW,UH);ctx.globalAlpha=1}
  drawSky(ctx);drawRub(ctx);if(opening)drawHand(ctx)}
function frame(now){stepIdle((now-last)/1000);const dt=min(.04,(now-last)/1000||.016);last=now;if(film){stepFilm(dt);if(film)drawFilm()}else if(viewer.hidden){update(dt);if(!film)draw()}soundTick(dt);raf=requestAnimationFrame(frame)}
function wake(){if(ground&&!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}}

function setup(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  const first=!ground,pw=round(w*min(devicePixelRatio||1,3)),ph=round(h/w*pw);
  if(!first&&pw===cv.width&&ph===cv.height)return;
  const cut=film&&dropFilm();                                       /* 縮時放到一半轉了方向：回到原本那一關 */
  cv.width=pw;cv.height=ph;K=pw/UW;UH=ph/K;seaK=clamp(UH/800,.8,1.06);pal=theme(themeOf(level));dressPage();
  dropTrail();jobs=[];ready=null;shot=null;fade=0;props=[];outlines=[];blocks=[];zones=[];things=[];carried=[];
  measureSea();ground=buildGround(level);marks=layer(UW,UH).canvas;sea=[0,1,2,3,4].map(buildSheet);wetSand=buildWetSand();P=buildCrab();bits=buildBits();buildPad();hand=buildHand();ghost.lv=-1;
  if(rub||phase==='dig')next('rise');rub=null;if(dug>0)dug=1;if(!first&&phase!=='walk'&&phase!=='fall')jobs=sceneJobs(nextLevel=phase==='omen'?level:nextLevel);   /* 拓到一半轉了方向：這張就算了，直接漲潮 */
  if(first)water.low=LEVELS[level].low||0;
  crab.goal=null;const A=area();if(first||!prints.length){crab.x=UW/2;crab.y=A.t+(A.b-A.t)*.36}crab.x=clamp(crab.x,A.l,A.r);crab.y=clamp(crab.y,A.t,A.b);plant();
  prints=prints.filter(p=>!props.some(o=>hypot(p.x-o[0],p.y-o[1])<o[2]));for(const p of prints)press(marksG(),p);
  if(first){startLevel();announce();const lv=pages.findLastIndex(Boolean);if(lv>=0)showLatest(lv)}
  else if(cut)startLevel();else{for(const p of echoes)press(marksG(),p);if(LEVELS[level].kid)placeKid()}
  draw();wake()}
let later;new ResizeObserver(()=>{clearTimeout(later);later=setTimeout(setup,120)}).observe(cv);
document.addEventListener('visibilitychange',()=>{finger.down=false;cancelAnimationFrame(raf);raf=0;wake()});
/* 紙籤和桌面也用同一種紙 */
document.documentElement.style.setProperty('--grain',`url(${paperTile.toDataURL()})`);
dressPage();firstOpening();setup();
