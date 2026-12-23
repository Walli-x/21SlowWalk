'use strict';
/* ---------- 開場與展場模式 ----------
   開場不是影片：沙灘是真的，一隻紙剪的手牽著螃蟹示範，足跡、拓印、潮水都照平常的規則走，
   只是不會記進拓印冊。沒有人碰的話就一關一關示範下去；碰一下沙灘或按鈕就輪到觀眾。
   走到一半放著不動六十秒，也會回到這裡。 */
let opening=false,home=0,idle=0,hand=null;        /* home：觀眾自己走到第幾關 */
const IDLE=60,openUi=$('opening'),goBtn=$('goBtn'),freshTag=$('freshTag');
const ghost={x:0,y:0,t:0,lv:-1,path:[],j:0,stay:0,press:0,away:1};

function labelOpening(){const n=pages.filter(Boolean).length;goBtn.textContent=n===21?'看我的那張 A5':n||home?`接著走第 ${home+1} 關`:'開始走';freshTag.hidden=!(n||home)}
function raiseOpening(){opening=true;idle=0;bookCol=col;ghost.lv=-1;ghost.away=1;labelOpening();document.body.classList.add('opening');openUi.classList.remove('gone');hush()}
/* 網頁剛打開：示範從第一關開始，觀眾走到哪一關先記著 */
function firstOpening(){home=level;level=nextLevel=0;raiseOpening()}
function showOpening(){if(opening||film||!ground)return;if(rub)keepRub();home=phase==='walk'||phase==='omen'?level:nextLevel;closeBook();raiseOpening();goLevel(0)}
function leaveOpening(lv){closeTint();opening=false;idle=0;finger.down=false;document.body.classList.remove('opening');openUi.classList.add('gone');goLevel(lv)}
goBtn.addEventListener('click',()=>{if(!opening)return;const all=pages.every(Boolean);leaveOpening(home);if(all)openCard()});
$('freshBtn').addEventListener('click',()=>{if(!opening)return;freshBook();leaveOpening(0)});
$('homeBtn').addEventListener('click',showOpening);

/* 裝置設定成減少動態效果的時候，才會出現這個按鈕 */
const moveBtn=$('moveBtn');function showMove(){$('moveTag').hidden=!still.matches;moveBtn.textContent=lively?'減少動態':'打開動態'}
moveBtn.addEventListener('click',()=>{lively=!lively;try{localStorage.setItem('slow-walk.lively',lively?'1':'0')}catch(_){}showMove()});if(still.addEventListener)still.addEventListener('change',showMove);showMove();

/* ---------- 示範的手 ---------- */
function buildHand(){const keep=pal;pal=theme('day');
  const p=curve([[0,-2],[5.4,.6],[7.2,9],[7.6,24],[8.4,39],[13,36.5],[19,38],[22,42],[27,41],[33,45],[35,50],[39.5,56],[39.5,72],[34,88],[32,106],[4,107],[1,94],[-10,82],[-18,68],[-20.5,57],[-16,53.5],[-10.5,58],[-7.4,60],[-7,44],[-7.4,26],[-7,9],[-5.2,.6],[0,-2]],3);
  const palm=piece(ragged(p,rng(611),.7),'#F6EFDF',{seed:612,raw:1,pure:1,inside:g=>{g.strokeStyle='rgba(120,92,52,.5)';g.lineCap='round';g.lineWidth=1.5;for(const l of[[[8.6,40],[10,52],[8,60]],[[21.5,43],[23,54],[21.5,62]],[[33.5,50],[34.5,59],[33,66]],[[-7,61],[-1,68],[7,69]]]){trace(g,curve(l));g.stroke()}
    g.lineWidth=1;trace(g,curve([[-4,7],[-3.4,2.6],[0,1.4],[3.6,2.8],[4,7]]));g.stroke()}});
  const cuff=piece([...tear(curve([[-3,97],[16,95],[38,98]]),rng(613),1.6),[43,131],[18,134],[-7,130]],pal.sea[2],{seed:614,raw:1,pure:1});pal=keep;return[palm,cuff]}
function drawHand(g){if(!hand||ghost.away>=1)return;const a=ease(ghost.away),up=1-ghost.press,x=ghost.x+a*130,y=ghost.y+a*(UH-ghost.y+30)-up*9,s=.9;
  g.save();g.translate(x,y);g.rotate(-.42+a*.3);g.scale(s,s);
  const c=cos(.42-a*.3),n=sin(.42-a*.3),sh=(dx,dy,o)=>{for(const p of hand)put(g,p,0,0,0,1,dx*c-dy*n,dx*n+dy*c,o)};
  sh(3+up*5,6+up*13,.26);for(const p of[...hand].reverse()){put(g,p,0,0,0,1,1,2,.4);put(g,p,0,0)}g.restore()}
/* 手一直走在螃蟹前面一點，螃蟹用平常的方法跟上來 */
function stepDemo(dt){const G=ghost,walk=phase==='walk'&&!calm.matches&&dug<=0,near=(k,v,r)=>G[k]+=(v-G[k])*(1-Math.exp(-dt*r));
  /* 裝置設定成減少動態效果：不自己走，手停在旁邊，螃蟹伸出一隻螯 */
  if(calm.matches&&phase==='walk'){G.away=0;G.press=1;finger.down=true;finger.x=G.x=crab.x+54;finger.y=G.y=crab.y+4;return}
  if(G.lv!==level){if(!walk){if(G.away<1)G.away=min(1,G.away+dt/.9);near('press',0,8);finger.down=false;return}
    G.lv=level;G.t=G.j=G.stay=0;G.path=filmPath(level,null).map(p=>[p[0],min(p[1],tinting()?area().t+36:UH-190)]);const p=G.path[0];G.x=crab.x+(p[0]<crab.x?-92:92);G.y=crab.y+16}
  if(!walk){finger.down=false;G.away=min(1,G.away+dt/.9);near('press',0,8);return}
  G.t+=dt;G.away=max(0,G.away-dt/1.1);near('press',G.away>0?0:1,7);if(G.press<.8){finger.down=false;return}
  awake=true;G.stay+=dt;let p=G.path[G.j];if(hypot(p[0]-crab.x,p[1]-crab.y)<30||G.stay>7){G.stay=0;G.j=(G.j+1)%G.path.length;p=G.path[G.j]}
  const d=hypot(p[0]-crab.x,p[1]-crab.y)||1;near('x',clamp(crab.x+(p[0]-crab.x)/d*104,20,UW-46),1.5);near('y',clamp(crab.y+(p[1]-crab.y)/d*104,330*seaK,UH-130),1.5);
  finger.down=true;finger.x=G.x;finger.y=G.y}

/* ---------- 六十秒沒人碰 ----------
   放縮時、長卷自己展開、拓印和漲潮的時候本來就不用碰，不會在那中間跳走 */
let lastAt='';
for(const t of['pointerdown','pointerup','touchstart','wheel','keydown','scroll'])addEventListener(t,()=>{idle=0},{capture:true,passive:true});
addEventListener('pointermove',e=>{const at=e.screenX+','+e.screenY;if(at!==lastAt){lastAt=at;idle=0}},{capture:true,passive:true});
function stepIdle(s){if(opening&&!tintUi.hidden){idle+=min(s,1);if(idle>=IDLE)closeTint();return}if(opening||film||saving||finger.down){idle=0;return}
  idle+=min(s,1);if(viewer.hidden&&phase!=='walk')idle=min(idle,IDLE-20);if(idle>=IDLE)showOpening()}

/* ---------- 全螢幕 ----------
   iPhone 的 Safari 不讓網頁自己變全螢幕，那裡就不放這個按鈕 */
const root=document.documentElement,fullBtn=$('fullBtn'),fullOn=()=>document.fullscreenElement||document.webkitFullscreenElement;
let lamp=null;
/* 全螢幕時請裝置不要自己關螢幕 */
async function keepLamp(){try{if(fullOn()&&!document.hidden)lamp=await navigator.wakeLock.request('screen');else if(lamp){await lamp.release();lamp=null}}catch(_){}}
if(document.fullscreenEnabled||document.webkitFullscreenEnabled){$('fullTag').hidden=false;
  fullBtn.addEventListener('click',()=>{try{const p=fullOn()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(root.requestFullscreen||root.webkitRequestFullscreen).call(root);if(p&&p.catch)p.catch(()=>{$('fullTag').hidden=true})}catch(_){$('fullTag').hidden=true}});
  for(const t of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(t,()=>{fullBtn.textContent=fullOn()?'離開全螢幕':'全螢幕';keepLamp()});
  document.addEventListener('visibilitychange',keepLamp)}
