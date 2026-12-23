'use strict';
/* ---------- 臥沙 ----------
   拓印收走以後，螃蟹先走到一塊空的沙地，左右扭著把自己埋進去，只露出眼睛和前面一截殼。
   潮水從牠上面過去，水退了再鑽出來。 */
let dug=0,digWait=0;                    /* dug：0 站著，1 埋好了 */
const kidDug=()=>clamp(dug*1.25-.25,0,1);       /* 小螃蟹慢半拍 */

/* 沙堆：幾條兩頭尖的手撕沙紙，從旁邊推上來圍住螃蟹。座標和甲殼一樣，負 y 是前面 */
function buildNest(){const heap=(a,b,c,seed,marks)=>{const r=rng(seed),q=[...tear(curve(a),r,2.6),...tear(curve(b),r,2.6)].map(v=>[v[0]*S,v[1]*S]);
    return piece(q,c,{seed,raw:1,pure:1,inside:g=>{g.lineJoin='round';g.strokeStyle=pal.core;g.globalAlpha=pal.night?.5:.8;g.lineWidth=2.2;trace(g,q);g.closePath();g.stroke();g.globalAlpha=.6;
      for(const[w,...m]of marks){g.fillStyle=pal.mark[3];trace(g,sliver(m.map(v=>[v[0]*S,v[1]*S]),w,r));g.closePath();g.fill()}}})};
  const crumb=(seed,w)=>piece(ragged(ring(w,w*.75,seed,.22,7),rng(seed),.6),pal.strip,{seed,pure:1}),low=mix(pal.sand,pal.strip,.35),up=pal.night?mix(pal.sand,pal.core,.12):pal.sand;
  return[
    {p:heap([[-58,-74],[-92,-50],[-114,-14],[-110,24],[-84,56],[-46,74],[4,82]],[[-22,64],[-50,44],[-56,14],[-48,-14],[-60,-42]],low,311,[[2.6,[-92,-26],[-100,-4],[-98,14]],[1.8,[-66,50],[-48,62],[-28,68]]]),off:[-40,8],t:[.04,.48]},
    {p:heap([[42,-70],[84,-58],[108,-24],[117,10],[98,44],[66,68],[18,84]],[[26,62],[52,40],[46,10],[54,-12],[46,-44]],low,312,[[2.4,[78,-38],[92,-20],[97,-4]],[1.7,[88,30],[74,48],[56,58]]]),off:[42,4],t:[.18,.62]},
    {p:heap([[-104,30],[-74,10],[-48,2],[-30,-9],[-8,-1],[12,-10],[34,-3],[52,-7],[76,8],[108,24]],[[84,46],[50,56],[20,72],[-16,62],[-48,70],[-82,48]],up,313,[[3,[-70,32],[-52,24],[-30,27]],[2.4,[4,17],[24,11],[48,17]],[1.8,[-14,48],[8,44],[26,49]],[1.5,[66,34],[78,31],[88,33]]]),off:[6,50],t:[.32,.84]},
    {p:heap([[-74,-44],[-44,-47],[-20,-42],[6,-46],[30,-41],[50,-46],[76,-40]],[[60,-62],[34,-76],[2,-70],[-26,-80],[-56,-66]],up,314,[[2,[-30,-62],[-12,-57],[8,-60]]]),off:[0,-34],t:[.55,1]},
    ...[[-124,30,3.6],[-104,62,4.6],[-58,86,3.2],[34,92,4.2],[88,70,3.4],[122,34,4.6],[120,-28,3.2],[-118,-40,3.8]].map(([x,y,w],i)=>({p:crumb(330+i,w),off:[-x*.45,-y*.45],x,y,t:[.1+i*.07,.4+i*.07],hop:1}))]}
/* 扭動的幅度：埋到一半時最大，埋好就不動 */
function digShake(D){if(!D||calm.matches)return 0;return sin(time*17)*Math.pow(4*D*(1-D),.6)}
function drawNest(g,a,x,y,D){for(const n of P.nest){const q=ease(clamp((D-n.t[0])/(n.t[1]-n.t[0]),0,1));if(q<=0)continue;
    const u=(n.x||0)+n.off[0]*(1-q),v=(n.y||0)+n.off[1]*(1-q),[X,Y]=toWorld([u,v],a,x,y),k=.4+.52*q,h=n.hop?sin(PI*q)*13:0,p=n.p;
    g.save();g.translate(X,Y-h);g.rotate(a);g.scale(k,k);const al=min(1,q*4);
    /* 影子永遠往右下，不跟著螃蟹轉 */
    const sh=(d,e,o)=>{const c=cos(-a),s=sin(-a);g.globalAlpha=o*al;g.drawImage(p.sh,p.x+d*c-e*s,p.y+d*s+e*c,p.w,p.h)};
    sh(2,4+h*.6,.24);sh(.7,1.5,.36);g.globalAlpha=al;g.drawImage(p.img,p.x,p.y,p.w,p.h);g.restore()}}

/* 這裡夠不夠空？這一關和下一關的沙灘都要看，換景後才不會埋在石頭裡 */
function roomAt(x,y,k){const sets=[[props,blocks,zones,things]];if(ready)sets.push([ready.s[0],ready.s[2],ready.s[3],ready.s[4]]);
  for(const[pp,bb,zz,tt]of sets){
    for(let i=0;i<=10;i++){const t=i/10*2*PI,m=i<10?1:0,px=x+cos(t)*78*k*m,py=y+sin(t)*66*k*m;if(zz.some(z=>z.k!=='bar'&&within(z.p,px,py)))return false}
    if(zz.some(z=>z.k!=='bar'&&z.p.some(q=>hypot(q[0]-x,q[1]-y)<56*k)))return false;
    if(bb.some(o=>hypot(o.x-x,o.y-y)<o.r+74*k)||pp.some(p=>hypot(p[0]-x,p[1]-y)<p[2]+50*k))return false;
    if(tt.some(o=>(o.k==='stone'||o.k==='pick'&&!o.got)&&hypot(o.x-x,o.y-y)<16+60*k))return false}
  return true}
/* 離現在最近的空地；找不到就原地 */
function nestNear(x,y,k,ok=()=>true){const low=ready?LEVELS[ready.lv].low||0:water.low,m=k===1?70:40,A={l:m,r:UW-m,t:388*seaK-min(low,water.low)+water.base+(k===1?0:-10),b:UH-(k===1?98:66)};x=clamp(x,A.l,A.r);y=clamp(y,A.t,A.b);
  /* 先找寬一點的，真的沒有才將就 */
  for(const wide of[1.2,1.05,.85])for(let d=0;d<(wide>1.1?150:380);d+=13)for(let i=0;i<(d?18:1);i++){const t=i/18*2*PI+d,X=x+cos(t)*d,Y=y+sin(t)*d;if(X>=A.l&&X<=A.r&&Y>=A.t&&Y<=A.b&&ok(X,Y)&&roomAt(X,Y,k*wide))return[X,Y]}
  return[x,y]}
const apart=(gx,gy)=>(x,y)=>hypot((x-gx)/1.25,y-gy)>92;
function startDig(){digWait=0;crab.goal=nestNear(crab.x,crab.y,1);
  if(LEVELS[level].kid){const[x,y]=nestNear(kid.crab.x*KID,kid.crab.y*KID,KID,apart(...crab.goal));kid.crab.goal=[x/KID,y/KID]}}
const there=(c,u)=>!c.goal||hypot(c.goal[0]-c.x,c.goal[1]-c.y)*u<7;
/* 回傳 true 就是埋好了 */
function stepDig(dt){if(!dug){digWait+=dt;if(digWait<6&&!(there(crab,1)&&(!LEVELS[level].kid||there(kid.crab,KID))))return false;leaveSound(true)}
  dug=min(1,dug+dt/(exitOf()?exitOf().secs:2.1));return dug>=1}
/* 水退到螃蟹後面，牠就鑽出來 */
function stepWake(dt){if(!dug||!(phase==='walk'||phase==='fall'&&frontAt(crab.x)<crab.y-58))return;if(dug===1)leaveSound(false);
  dug-=dt/(exitOf()?exitOf().back:1.5);if(dug<=0)standUp()}
function standUp(){dropIn=false;dropCord();dug=0;crab.goal=null;plant();if(LEVELS[level].kid&&kid.legs.length)asKid(()=>{crab.goal=null;plant()})}
/* 埋著的時候身體不走，腳往肚子底下收 */
function tuck(dt,D){crab.vx=crab.vy=crab.va=0;crab.going=false;crab.lift*=Math.exp(-dt*9);const e=1-Math.exp(-dt*12),sh=unit===1&&exitOf()?(exitOf().kick&&!calm.matches?sin(time*15)*D:0):digShake(D);
  legs.forEach((l,i)=>{const[x,y]=toWorld([l.home[0]*(1-.34*D)+sh*(l.group?5:-5),l.home[1]*(1-.2*D)+6*D]);l.t=-1;l.print=null;l.x+=(x-l.x)*e;l.y+=(y-l.y)*e});stepClaws(dt)}
