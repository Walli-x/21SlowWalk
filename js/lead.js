'use strict';
/* ---------- 牽著走 ----------
   手指和螃蟹之間像有一小段繩子：手指離開超過繩子的長度，牠就跟上來；手指停，牠就停；放手，滑一小段就站好。
   不記手指畫過哪裡，也不會自己走完，要一直牽著。 */
const ROPE=44,QUICK=250;                 /* 繩子多長；最快每秒走多少 */
let rope=ROPE,held=false,led=0;          /* led：這一次牽著走了多遠 */
let loops=0,lifts=0,way=[];              /* 這一關繞了幾圈、放手幾次，印 A5 的時候會寫上去 */
function dropRope(){held=false;rope=ROPE;led=0}
/* 一按下去就牽住：按在螃蟹身上，繩子就先短一點，手一動牠馬上動，邊走再邊放長，才不會一直被手指蓋住 */
function holdRope(){const d=hypot(finger.x-crab.x,finger.y-crab.y);
  if(finger.down&&!held){held=true;led=0;rope=clamp(d,8,ROPE)}
  else if(!finger.down&&held){held=false;if(led>30)lifts++}
  return d}
/* 回傳還差多遠要跟上；繩子鬆的時候是 0 */
function tug(dt){const d=holdRope();if(!held||scared>0)return 0;const v=hypot(crab.vx,crab.vy);led+=v*dt;rope=min(ROPE,rope+v*dt*.3);const far=d-rope;return far>(crab.going?.5:4)?far:0}
/* 直著走的時候身體比較窄，可以更靠邊 */
const sideRoom=()=>8+abs(cos(crab.a))*66+abs(sin(crab.a))*36;
/* 走回剛才經過的地方，而且這一路方向大約轉了一整圈，就算繞了一圈 */
function countLoop(){const l=way[way.length-1];if(!l){way.push([crab.x,crab.y,0,0,null]);return}const dx=crab.x-l[0],dy=crab.y-l[1],d=hypot(dx,dy);if(d<8)return;
  const h=atan2(dy,dx),s=l[2]+d,w=l[3]+(l[4]===null?0:wrap(h-l[4]));for(const p of way){const n=s-p[2];if(n<150)break;if(n<1500&&hypot(p[0]-crab.x,p[1]-crab.y)<42&&abs(w-p[3])>4.7&&abs(w-p[3])<8){loops++;way=[];break}}
  way.push([crab.x,crab.y,s,w,h]);if(way.length>190)way.shift()}
