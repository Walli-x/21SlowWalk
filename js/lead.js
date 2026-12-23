'use strict';
/* ---------- 牽著慢慢走 ----------
   螃蟹還是原本的腳步，不會因為手指快就跑起來。差別只在牠記得手指剛剛帶牠繞過哪裡：
   像一條軟軟的繩子放在沙上，牠順著繩子走，不抄近路，圓形和愛心才走得出來。
   手指停，牠跟到手指旁邊就停；放手，繩子就收掉，滑一小段站好。 */
const NEAR=60,LONG=380;                  /* 離手指多近就停；繩子最長多長，再長就從後面收掉 */
let cord=[],at=0,held=false,led=0,stall=0,wasAt=[0,0,0];       /* cord 的每一點是 [x, y, 從頭算起多長]；at 是螃蟹走到哪裡 */
let loops=0,lifts=0,way=[];              /* 這一關繞了幾圈、放手幾次，印 A5 的時候會寫上去 */
function dropCord(){cord=[];at=0;held=false;led=0}
const cordEnd=()=>cord.length?cord[cord.length-1][2]:0;
function cordAt(s){const n=cord.length;if(s<=cord[0][2])return cord[0];if(s>=cord[n-1][2])return cord[n-1];let a=0,b=n-1;while(b-a>1){const m=a+b>>1;cord[m][2]<=s?a=m:b=m}
  const p=cord[a],q=cord[b],t=(s-p[2])/(q[2]-p[2]||1);return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,s]}
/* 手指往回帶：和剛才的路疊在一起的那一段就收掉，牠馬上跟著回頭，不用先走到底 */
function foldBack(x,y){const n=cord.length,end=cord[n-1][2];for(let i=0;i<n-3;i++){const p=cord[i];if(p[2]<at-4)continue;const len=end-p[2];if(len<26)return;if(hypot(p[0]-x,p[1]-y)>15)continue;
    let area=0;for(let k=i;k<n;k++){const a=cord[k],b=k<n-1?cord[k+1]:p;area+=a[0]*b[1]-b[0]*a[1]}
    if(abs(area)/2/len<6){cord.length=i+1;return}}}
function layCord(x,y){const A=area();x=clamp(x,58,UW-58);y=clamp(y,A.t,A.b);
  /* 帶到石頭上，就沿著石頭旁邊走 */
  for(const o of blocks){const R=o.r+41,dx=x-o.x,dy=y-o.y,d=hypot(dx,dy)||1;if(d<R){x=clamp(o.x+dx/d*R,58,UW-58);y=clamp(o.y+dy/d*R,A.t,A.b)}}
  if(!cord.length)cord.push([crab.x,crab.y,0]);let l=cord[cord.length-1];if(hypot(x-l[0],y-l[1])<4)return;
  foldBack(x,y);l=cord[cord.length-1];const d=hypot(x-l[0],y-l[1]);if(d>1)cord.push([x,y,l[2]+d]);
  at=min(at,cordEnd());if(cordEnd()-at>LONG)at=cordEnd()-LONG;
  let n=0;while(n<cord.length-2&&cord[n+1][2]<at-110)n++;if(n)cord.splice(0,n)}
function holdCord(){if(finger.down){if(!held){dropCord();held=true}layCord(finger.x,finger.y)}else if(held){held=false;if(led>24)lifts++;cord=[];at=0}}
/* 接下來往哪裡走：[x, y, 還差多遠]；已經跟上了就回傳 null */
function follow(dt,A){holdCord();if(!held||scared>0||cord.length<2)return null;led+=hypot(crab.vx,crab.vy)*dt;
  const end=cordEnd(),off=p=>hypot(p[0]-crab.x,p[1]-crab.y);let best=at,near=off(cordAt(at));for(let u=at+2;u<=min(end,at+24);u+=2){const d=off(cordAt(u));if(d<=near){near=d;best=u}}at=best;const moved=hypot(crab.x-wasAt[0],crab.y-wasAt[1])+abs(wrap(crab.a-wasAt[2]))*20;stall=moved>dt*5?0:stall+dt;wasAt=[crab.x,crab.y,crab.a];
  /* 手指被邊緣或石頭擋在外面的時候，可以跟得更近一點 */
  const l=cord[cord.length-1],gap=max(0,NEAR-hypot(finger.x-l[0],finger.y-l[1])),left=end-at+max(0,near-10)-gap;if(left<=(crab.going?1.5:7))return null;
  let s=min(end,at+12),p=cordAt(s);while(s<end&&blocks.some(o=>hypot(p[0]-o.x,p[1]-o.y)<o.r+36)){s=min(end,s+6);p=cordAt(s)}
  const x=clamp(p[0],A.l,A.r),y=clamp(p[1],A.t,A.b);
  /* 貼著邊、壓在石頭上，有些地方到不了：已經在旁邊了，就看下一段 */
  if(hypot(x-p[0],y-p[1])>1&&hypot(x-crab.x,y-crab.y)<7||stall>.6)at=min(end,at+dt*70);
  return[x,y,left]}
/* 腳也踩在走過的弧線上：前面的腳踩還沒走的那一段，後面的腳踩剛走過的，拓出來的形狀才清楚 */
function homeOf(l,t=0){const a=crab.a+crab.va*t,x=crab.x+crab.vx*t,y=crab.y+crab.vy*t,base=toWorld(l.home,a,x,y);if(unit!==1||crab.goal||!crab.going||cord.length<3)return base;
  const here=cordAt(at),w=clamp(1.3-hypot(here[0]-crab.x,here[1]-crab.y)/18,0,1);if(!w)return base;
  const f=cordAt(at+5),b=cordAt(at-5),sg=(f[0]-b[0])*cos(crab.a)+(f[1]-b[1])*sin(crab.a)<0?-1:1,s=at+hypot(crab.vx,crab.vy)*t+sg*l.home[0]*S;if(s<cord[0][2]+4||s>cordEnd()-4)return base;
  const p=cordAt(s),n=cordAt(s+7),m=cordAt(s-7),d=hypot(n[0]-m[0],n[1]-m[1])||1,ux=(n[0]-m[0])/d*sg,uy=(n[1]-m[1])/d*sg,k=l.home[1]*S,X=base[0]+(p[0]-uy*k-base[0])*w,Y=base[1]+(p[1]+ux*k-base[1])*w;
  const h=toWorld(l.hip,a,x,y),r=hypot(X-h[0],Y-h[1])||1,c=clamp(r,17*S,50*S)/r;return[h[0]+(X-h[0])*c,h[1]+(Y-h[1])*c]}
/* 直著走的時候身體比較窄，可以更靠邊 */
const sideRoom=()=>8+abs(cos(crab.a))*66+abs(sin(crab.a))*36;
/* 走回剛才經過的地方，而且這一路方向大約轉了一整圈，就算繞了一圈 */
function countLoop(){const l=way[way.length-1];if(!l){way.push([crab.x,crab.y,0,0,null]);return}const dx=crab.x-l[0],dy=crab.y-l[1],d=hypot(dx,dy);if(d<8)return;
  const h=atan2(dy,dx),s=l[2]+d,w=l[3]+(l[4]===null?0:wrap(h-l[4]));for(const p of way){const n=s-p[2];if(n<150)break;if(n<1500&&hypot(p[0]-crab.x,p[1]-crab.y)<42&&abs(w-p[3])>4.7&&abs(w-p[3])<8){loops++;way=[];break}}
  way.push([crab.x,crab.y,s,w,h]);if(way.length>190)way.shift()}
