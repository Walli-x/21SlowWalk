'use strict';
/* ---------- 手指畫的線 ----------
   螃蟹不是朝著手指直直追，而是照著手指畫過的線一路走：畫圓就走圓，畫多快牠就跟多快（跟不上就慢一點走完）。
   line 的每一點是 [x, y, 從頭算起多長]，lineAt 是螃蟹走到哪裡。手指放開，剩下的線會走完。 */
let loops=0,lifts=0,way=[];     /* 這一關繞了幾圈、放手幾次，印 A5 的時候會寫上去 */
let line=[],lineAt=0,lineOn=false,lineRest=true,lineStill=0;
const QUICK=118,AHEAD=1000;               /* 最快每秒走多少；線最多留多長還沒走 */
const lineEnd=()=>line.length?line[line.length-1][2]:0;
function dropTrail(){line=[];lineAt=0;lineOn=false;lineRest=true;lineStill=0}
/* 直著走的時候身體比較窄，可以更靠邊 */
const sideRoom=()=>8+abs(cos(crab.a))*66+abs(sin(crab.a))*36;
function addLine(x,y){const A=area();x=clamp(x,58,UW-58);y=clamp(y,A.t,A.b);
  /* 線壓在石頭上，就沿著石頭旁邊走 */
  for(const o of blocks){const R=o.r+41,dx=x-o.x,dy=y-o.y,d=hypot(dx,dy)||1;if(d<R){x=clamp(o.x+dx/d*R,58,UW-58);y=clamp(o.y+dy/d*R,A.t,A.b)}}
  if(!line.length)line.push([crab.x,crab.y,0]);
  const l=line[line.length-1],d=hypot(x-l[0],y-l[1]);if(d<3)return;line.push([x,y,l[2]+d]);
  if(l[2]+d-lineAt>AHEAD)lineAt=l[2]+d-AHEAD;                    /* 畫得太多，就從後面一點的地方接上 */
  let n=0;while(n<line.length-2&&line[n+1][2]<lineAt-150)n++;if(n)line.splice(0,n)}
function lineAtS(s){const n=line.length;if(s<=line[0][2])return line[0];if(s>=line[n-1][2])return line[n-1];let a=0,b=n-1;while(b-a>1){const m=a+b>>1;line[m][2]<=s?a=m:b=m}
  const p=line[a],q=line[b],t=(s-p[2])/(q[2]-p[2]||1);return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,s]}
/* 每一格先看手指：剛按下去就從螃蟹腳邊接一條新的線；放開時，已經停好的就不再走 */
function readLine(){if(finger.down){if(!lineOn){dropTrail();lineOn=true}addLine(finger.x,finger.y)}
  else if(lineOn){lineOn=false;if(lineAt>30)lifts++;if(lineRest)lineAt=lineEnd();
    /* 最後一點不要停在太邊邊 */
    const l=line[line.length-1];if(l)l[0]=clamp(l[0],70,UW-70)}}
/* 還有多長要走：線剩下的，加上螃蟹離線多遠（繞石頭的時候會離開線）。手指按著的時候，留一段距離才不會被手指蓋住 */
function lineLeft(){if(line.length<2)return 0;const edge=finger.x>crab.x?UW-finger.x:finger.x,l=line[line.length-1],h=lineAtS(lineAt);
  return lineEnd()-lineAt+max(0,hypot(h[0]-crab.x,h[1]-crab.y)-12)-(finger.down?max(0,clamp(50+edge,56,LEAD)-hypot(finger.x-l[0],finger.y-l[1])):0)}
const drawing=()=>line.length>1&&!lineRest;        /* 還有線沒走完 */
/* 回傳接下來要去的點；已經到了就回傳 null */
function lineGoal(dt,speed){const left=lineLeft();lineRest=left<=(crab.going?1.5:7)||lineAt>=lineEnd()-1&&lineStill>.8&&speed<12;if(lineRest)return null;
  const end=lineEnd(),bad=p=>blocks.some(o=>hypot(p[0]-o.x,p[1]-o.y)<o.r+36);let s=min(end,lineAt+10+speed*.12),p=lineAtS(s);
  while(s<end&&bad(p)){s=min(end,s+6);p=lineAtS(s)}                /* 線畫過石頭：看對面 */
  /* 螃蟹走到線上的哪裡了 */
  let best=lineAt,near=hypot(lineAtS(lineAt)[0]-crab.x,lineAtS(lineAt)[1]-crab.y);for(let u=lineAt+2;u<=min(end,s+18);u+=2){const q=lineAtS(u),d=hypot(q[0]-crab.x,q[1]-crab.y);if(d<=near){near=d;best=u}}
  /* 到不了的地方（貼著邊、壓在石頭上）不要一直試 */
  lineStill=best>lineAt+.3?0:lineStill+dt;lineAt=best;if(lineStill>.8&&lineAt<end-1){lineAt=min(end,lineAt+12);lineStill=.55}
  return p}
/* 腳也踩在線上：前面的腳踩還沒走的那一段，後面的腳踩剛走過的，轉彎才會彎得準 */
function homeOf(l,t=0){const a=crab.a+crab.va*t,x=crab.x+crab.vx*t,y=crab.y+crab.vy*t,base=toWorld(l.home,a,x,y);
  if(unit!==1||line.length<3||crab.goal)return base;
  const here=lineAtS(lineAt),w=clamp(1.3-hypot(here[0]-crab.x,here[1]-crab.y)/18,0,1);if(!w)return base;
  const f=lineAtS(lineAt+5),b=lineAtS(lineAt-5),sg=(f[0]-b[0])*cos(crab.a)+(f[1]-b[1])*sin(crab.a)<0?-1:1,s=lineAt+hypot(crab.vx,crab.vy)*t+sg*l.home[0]*S;
  if(s<line[0][2]+4||s>lineEnd()-4)return base;
  const p=lineAtS(s),n=lineAtS(s+7),m=lineAtS(s-7),d=hypot(n[0]-m[0],n[1]-m[1])||1,ux=(n[0]-m[0])/d*sg,uy=(n[1]-m[1])/d*sg,k=l.home[1]*S;
  let X=base[0]+(p[0]-uy*k-base[0])*w,Y=base[1]+(p[1]+ux*k-base[1])*w;
  const h=toWorld(l.hip,a,x,y),r=hypot(X-h[0],Y-h[1])||1,c=clamp(r,17*S,50*S)/r;return[h[0]+(X-h[0])*c,h[1]+(Y-h[1])*c]}
/* 走回剛才經過的地方，而且這一路方向大約轉了一整圈，就算繞了一圈 */
function countLoop(){const l=way[way.length-1];if(!l){way.push([crab.x,crab.y,0,0,null]);return}const dx=crab.x-l[0],dy=crab.y-l[1],d=hypot(dx,dy);if(d<8)return;
  const h=atan2(dy,dx),s=l[2]+d,w=l[3]+(l[4]===null?0:wrap(h-l[4]));for(const p of way){const n=s-p[2];if(n<150)break;if(n<1500&&hypot(p[0]-crab.x,p[1]-crab.y)<42&&abs(w-p[3])>4.7&&abs(w-p[3])<8){loops++;way=[];break}}
  way.push([crab.x,crab.y,s,w,h]);if(way.length>190)way.shift()}
/* 還沒走到的線，在沙上點出一排小凹痕，手指一動就看得到 */
function drawLine(g){if(!drawing()||opening&&calm.matches)return;const end=lineEnd()-(finger.down?20:0);g.save();for(let s=ceil((lineAt+46)/13)*13;s<end;s+=13){const p=lineAtS(s),k=2.3+.7*sin(s*1.7);
    g.globalAlpha=.75;g.fillStyle=pal.mark[2];g.beginPath();g.ellipse(p[0]+.9,p[1]+1.2,k,k*.8,0,0,7);g.fill();g.globalAlpha=.8;g.fillStyle=pal.mark[0];g.beginPath();g.ellipse(p[0],p[1],k,k*.74,.4,0,7);g.fill()}g.restore()}
