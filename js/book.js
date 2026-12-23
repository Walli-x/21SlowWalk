'use strict';
/* ---------- 拓印冊 ----------
   先看到二十一頁的總覽，點一頁放大，左右滑或按按鈕翻頁。每一頁都可以再走一次 */
let thumbs=Array(21).fill(null),leaf=-1,filling=0;      /* leaf：正在看第幾頁，-1 總覽，-2 長卷，-3 圖片 */
const viewer=$('viewer'),grid=$('grid'),page=$('page');
/* 縮小的拓印只畫一次，存起來重複用 */
function shrink(img){const w=min(240,img.width||1),h=round(w*(img.height||1)/(img.width||1)),o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);return o}
/* 還沒走的關卡是一張白紙 */
const blankRec=lv=>({lv,col,st:LEVELS[lv].skin,x:13,w:364,h:round(UH-14-300*seaK),seed:900+lv});
const sheetFor=(lv,k)=>pages[lv]?inkSheet(pages[lv],k):blankSheet(blankRec(lv),k).canvas;
const cells=LEVELS.map((L,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),s=document.createElement('span');b.type='button';b.className='cell';s.textContent=`${i+1} ${L.name}`;b.append(c,s);b.addEventListener('click',()=>turnTo(i));grid.append(b);return{b,c}});
const copyOf=(t,c=document.createElement('canvas'))=>{c.width=t.width;c.height=t.height;c.getContext('2d').drawImage(t,0,0);return c};
const thumbOf=i=>thumbs[i]||(thumbs[i]=shrink(sheetFor(i,.6)));
const PARTS={grid:['grid','extras'],spread:['spread'],roll:['roll','rollNav'],shot:['shot'],card:['card','cardNav']};
/* 換看總覽、單頁、長卷或圖片 */
function view(name){viewer.hidden=false;finger.down=false;finale=false;if(name!=='roll')closeRoll();if(name!=='card')closeCard();for(const k in PARTS)for(const id of PARTS[k])$(id).hidden=k!==name;$('allTag').hidden=name==='grid';$('shelfTag').hidden=name!=='grid'||!shelf.length;leaf={grid:-1,spread:0,roll:-2,shot:-3,card:-4}[name]}
function openBook(){paperSound(.7);showGrid()}
function showGrid(){view('grid');const n=pages.filter(Boolean).length;
  $('title').textContent='拓印冊';$('rule').textContent=n===21?'二十一張都在這裡了':n?`拓好 ${n} 張，點一張放大看`:'走完一關，就會多一張';
  $('cardBtn').disabled=!n;cells.forEach(({b},i)=>{b.setAttribute('aria-label',`第 ${i+1} 關 ${LEVELS[i].name}${pages[i]?'':'，還沒走過'}`);b.classList.toggle('now',i===level)});
  /* 一次畫一格，打開時才不會停住 */
  clearTimeout(filling);let i=0;const go=()=>{if(viewer.hidden||leaf!==-1)return;copyOf(thumbOf(i),cells[i].c);if(++i<21)filling=setTimeout(go,10)};go()}
function turnTo(lv,dir=0){if(lv<0||lv>20)return;view('spread');leaf=lv;clearTimeout(filling);paperSound(.6);
  $('title').textContent=`第 ${lv+1} 關 ${LEVELS[lv].name}`;$('rule').textContent=LEVELS[lv].rule;$('walkBtn').textContent=pages[lv]?'再走一次':'走這一關';$('prevBtn').disabled=lv===0;$('nextBtn').disabled=lv===20;
  const rec=pages[lv]||blankRec(lv),w=rec.w+PAD*2,h=rec.h+PAD*2,k=min((page.clientWidth||340)/w,(page.clientHeight||500)/h),show=img=>{img.style.width=w*k+'px';img.style.height=h*k+'px';page.replaceChildren(img)};
  /* 先放小圖，再換成清楚的 */
  const c=copyOf(thumbOf(lv));show(c);
  if(dir&&!calm.matches&&c.animate)c.animate([{transform:`translateX(${dir*46}px) rotate(${dir*3}deg)`,opacity:.2},{transform:'rotate(-.6deg)',opacity:1}],{duration:240,easing:'ease-out'});
  setTimeout(()=>{if(leaf===lv&&!viewer.hidden)show(sheetFor(lv,k*min(devicePixelRatio||1,3)))},dir?270:40)}
function closeBook(){viewer.hidden=true;leaf=-1;page.replaceChildren();$('shot').replaceChildren();closeRoll();closeCard();wake()}
$('bookBtn').addEventListener('click',openBook);
$('closeBtn').addEventListener('click',closeBook);
$('allBtn').addEventListener('click',showGrid);
$('prevBtn').addEventListener('click',()=>turnTo(leaf-1,-1));
$('nextBtn').addEventListener('click',()=>turnTo(leaf+1,1));
$('shelfBtn').addEventListener('click',()=>{lastBook();paperSound(.7);showGrid()});
$('walkBtn').addEventListener('click',()=>{const lv=leaf;closeBook();goLevel(lv)});
let swipe=null;
page.addEventListener('pointerdown',e=>{swipe=e.clientX});
page.addEventListener('pointerup',e=>{if(swipe===null)return;const d=e.clientX-swipe;swipe=null;if(abs(d)>40)turnTo(leaf+(d<0?1:-1),d<0?1:-1)});
page.addEventListener('pointercancel',()=>{swipe=null});
addEventListener('keydown',e=>{if(viewer.hidden)return;if(e.key==='Escape')leaf===-1?closeBook():showGrid();else if(leaf===-2&&/^Arrow(Left|Right)$/.test(e.key)){stopDrift();roll.scrollBy({left:e.key==='ArrowLeft'?-160:160,behavior:calm.matches?'auto':'smooth'});e.preventDefault()}else if(leaf>=0&&e.key==='ArrowLeft')turnTo(leaf-1,-1);else if(leaf>=0&&e.key==='ArrowRight')turnTo(leaf+1,1)});
