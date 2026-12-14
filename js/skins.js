'use strict';
/* ---------- 變身關 ----------
   七關整個換一套樣子，下一關就變回來。走路的規則不變，變的是紙色、地面、海、小東西、腳印、螃蟹的打扮和拓印的版面。
   一樣全部用程式剪出來。題材借用 2026 年大家在聊的事，但不畫、也不寫任何真實的人。 */
const FACE='"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';
/* 印上去的字：e 是外框色 */
function word(g,s,x,y,z,c,o={}){g.save();g.translate(x,y);g.rotate(o.a||0);g.scale(o.sx||1,o.sy||1);g.font=`${o.b||900} ${z}px ${FACE}`;g.textAlign=o.l||'center';g.textBaseline='middle';g.lineJoin='round';
  if(o.e){g.strokeStyle=o.e;g.lineWidth=o.w||z*.22;g.strokeText(s,0,0)}g.fillStyle=c;g.fillText(s,0,0);g.restore()}
/* 會動的字先烤成圖，每一格只貼圖；同一句只烤一次，換關就丟掉 */
function stamp(g,s,x,y,z,c,o){const key=s+z+c,all=bits.said||(bits.said={}),w=z*(s.length+.6),h=z*1.5;let p=all[key];if(!p){p=all[key]=layer(w,h);word(p,s,w/2,h/2,z,c,{e:o.e,w:o.w})}
  g.save();g.translate(x,y);g.rotate(o.a||0);g.scale(o.sx||1,o.sy||1);g.drawImage(p.canvas,o.l?-z*.3:-w/2,-h/2,w,h);g.restore()}
/* 剪一片貼上去，但不算進拓印的輪廓 */
function stick(g,pts,c,x,y,a=0,h=.8,o={}){glue(g,piece(pts,c,{raw:1,seed:(abs(x*3+y)|0)+1,...o}),x,y,a,h);outlines.pop()}
/* 同一片，也會拓出來 */
const pasted=(g,pts,c,x,y,a=0,h=1,o={})=>glue(g,piece(pts,c,{raw:1,seed:(abs(x*5+y)|0)+1,...o}),x,y,a,h);
const box=(w,h,r=rng(w*7+h|0),j=2)=>[[-w/2,-h/2],[w*.1,-h/2],[w/2,-h/2],[w/2,h*.1],[w/2,h/2],[-w*.1,h/2],[-w/2,h/2],[-w/2,-h*.1]].map(q=>[q[0]+(r()-.5)*j,q[1]+(r()-.5)*j]);
const disc=(rx,ry=rx,n=18)=>Array.from({length:n},(_,i)=>[cos(i/n*2*PI)*rx,sin(i/n*2*PI)*ry]);
const spiky=(n,R,q,a=0)=>Array.from({length:n*2},(_,i)=>{const t=i/n*PI+a,d=i%2?q:R;return[cos(t)*d,sin(t)*d]});
const fillOf=(g,p,c)=>{trace(g,p);g.closePath();g.fillStyle=c;g.fill()};
/* 螃蟹身上戴的：直接剪，拓印時只留形狀 */
function dress(g,[x,y],a,fn){g.save();g.translate(x,y);g.rotate(a);g.scale(S,S);fn((p,c)=>{if(!flat){g.save();g.translate(1.2,2.6);fillOf(g,p,'rgba(30,20,12,.32)');g.restore()}fillOf(g,p,c)});g.restore()}
/* 海的邊：沿著原本的岸線，換成別種剪法 */
const along=(e,x)=>{let i=1;while(i<e.length-1&&e[i][0]<x)i++;const a=e[i-1],b=e[i],t=clamp((x-a[0])/((b[0]-a[0])||1),0,1);return a[1]+(b[1]-a[1])*t};
const trim=f=>(e,i)=>{const out=[];for(let x=-30;x<=UW+30;x+=2)out.push([x,along(e,x)+f(x,i)]);return out};
/* 一片一片排滿整張海紙 */
function tiled(y0,h,dx,dy,fn){let j=0;for(let y=y0;y<y0+h;y+=dy,j++)for(let x=-34-(j%2)*dx/2,i=0;x<UW+40;x+=dx,i++)fn(x,y,i,j)}
/* 斜斜交叉的車縫線 */
function stitch(g,y0,h,n){g.setLineDash([6,5]);for(let k=-1400;k<1400;k+=n){g.beginPath();g.moveTo(k,y0);g.lineTo(k+h,y0+h);g.moveTo(k+h,y0);g.lineTo(k,y0+h);g.stroke()}g.setLineDash([])}
const skin=(name,o)=>({name,tint:[1,1,1],torn:1.4,cut:0,rim:'#fff',...o});

const CHAT=['等了一整個潮汐','螃蟹出洞了','主播橫著走','聊天室先爆了','回來就好','這次有帶貝殼嗎','左邊一點','ㄅ級分','先讚再看','麥克風被夾斷','點名，我在','殼又大了一點'];
const CRAWL=['很久很久以前','在一片很遠很遠','的沙灘上','一隻螃蟹','帶著兩把紙剪的劍','橫著走過了銀河','因為牠','不會直著走'];
const chunk=document.createElement('canvas');
let goalAt=-9;                          /* 上次進球是什麼時候 */

const SKINS={
/* ---- 第 3 關：夾娃娃機 ---- */
claw:skin('claw',{base:'#FFD9E1',sand:'#FFD9E1',core:'#FFFFFF',strip:'#F7BFCC',slit:'#EBA6B8',slitD:'#B7607C',wet:['#FFD9E1','#FFFFFF'],damp:'#8E3B5C',sea:['#4FB6C9','#F2B33D','#E8608A','#7C6BD0','#4FB6C9'],rim:'#FFFFFF',mark:['#9C3F63','#D77A98','#FFFFFF','#DE93AB'],crab:['#B02A1C','#E5452C','#CF3A25','#BC331F'],desk:'#E8608A',
  ink:'#C2396B',paper:'#FFF6F7',red:'#D8341F',page:['#FFF27A','#8E1F4F'],veil:1,torn:1,line:['#5B2340',2.4],edge:trim((x,i)=>13*Math.sqrt(1-Math.pow(((x+400+i*13)%30-15)/15,2))-7),
  ground(g,at){g.fillStyle='#FFEFF2';g.fillRect(0,0,UW,UH);const n=49;g.fillStyle='#FFCBD7';for(let y=0,j=0;y<UH;y+=n,j++)for(let x=j%2*n;x<UW;x+=n*2)g.fillRect(x,y,n,n);grain(g,43,.5);
    /* 玻璃上的反光 */
    for(const[x,w]of[[40,26],[82,9],[286,40]])fillOf(g,[[x,0],[x+w,0],[x+w-UH*.28,UH],[x-UH*.28,UH]],'rgba(255,255,255,.42)');
    /* 出口 */
    const y=at(.93);stick(g,box(122,64),'#4FB6C9',196,y,-.02,1.6);stick(g,box(98,34),'#3A1830',196,y+9,-.02,.2);word(g,'出口',196,y-19,18,'#FFFFFF');
    stick(g,box(120,58),'#FFF27A',318,at(.31),.07,1.2,{inside:q=>{word(q,'保證取物',0,-11,22,'#D8341F');word(q,'夾到手軟為止',0,14,14,'#5B2340')}})},
  /* 堆成山的扭蛋 */
  wave(g,i,y0,h,r){const c=['#E8608A','#4FB6C9','#F2B33D','#7C6BD0','#63B56A','#F07A3C'];tiled(y0,h+16,30,25,(x,y)=>{g.save();g.translate(x,y);g.rotate(r()*6.3);g.fillStyle='#FFFDF6';g.beginPath();g.arc(0,0,14.4,0,PI);g.fill();g.fillStyle=c[r()*6|0];g.beginPath();g.arc(0,0,14.4,PI,0);g.fill();g.strokeStyle='#5B2340';g.lineWidth=1.8;g.beginPath();g.arc(0,0,14.4,0,7);g.moveTo(-14.4,0);g.lineTo(14.4,0);g.stroke();g.restore();fillOf(g,moved(disc(3.4,2.2,8),x-5,y-7),'rgba(255,255,255,.75)')})},
  things:{
    weed(g,x,y,a){for(const s of[-1,1])stick(g,disc(6,17),'#FFFFFF',x+s*8,y-21,s*.2+a,.6);pasted(g,disc(20,17),'#FFFFFF',x,y,a,1.1,{inside:q=>{for(const s of[-1,1]){fillOf(q,moved(disc(2.2),s*7,-2),'#3A1830');fillOf(q,moved(disc(3,2),s*12,4),'#F7A6C1')}fillOf(q,[[-2,2],[2,2],[0,5]],'#E8608A')}})},
    shell(g,x,y,a){pasted(g,disc(25),'#FFFDF6',x,y,a,1.3,{inside:q=>{q.fillStyle='#7C6BD0';q.fillRect(-30,-30,60,30);q.fillStyle='#5B2340';q.fillRect(-30,-1.4,60,2.8);fillOf(q,moved(disc(6,3.6),-9,-14),'rgba(255,255,255,.8)')}})},
    star(g,x,y,a){pasted(g,spiky(5,27,15,-PI/2),'#F2B33D',x,y,a,1.1,{inside:q=>{for(const s of[-1,1])fillOf(q,moved(disc(1.9,2.8),s*5,-2),'#3A1830');fillOf(q,[[-3,4],[3,4],[0,8]],'#D8341F')}})},
    twig(g,x,y,a){pasted(g,box(54,6),'#FFFFFF',x,y,a,.8);stick(g,disc(17),'#E8608A',x-cos(a)*26,y-sin(a)*26,a,1.1,{inside:q=>{q.strokeStyle='#FFFFFF';q.lineWidth=3.4;q.beginPath();for(let i=0;i<30;i++){const t=i*.42,d=1+i*.5;q.lineTo(cos(t)*d,sin(t)*d)}q.stroke()}})},
    clam(g,x,y,a){token(g,x,y,a)},chips(g,x,y){token(g,x,y,.2);token(g,x+18,y+7,-.3)}},
  /* 小熊 */
  bits(){return{clam:piece([...disc(5.4).slice(8,16).map(q=>[q[0]-11,q[1]-11]),[-5,-14],[5,-14],...disc(5.4).slice(11,19).map(q=>[q[0]+11,q[1]-11]),[16,-3],[15,6],[9,13],[0,15],[-9,13],[-15,6],[-16,-3]],'#C98B52',{seed:121,raw:1,inside:g=>{fillOf(g,moved(disc(7,5.4),0,6),'#F3DDB8');for(const s of[-1,1])fillOf(g,moved(disc(2.1),s*6.4,-2.5),'#2A1410');fillOf(g,moved(disc(2.4,1.7),0,3.5),'#2A1410')}})}},
  /* 背後掛著吊牌：牠也是獎品 */
  wear(g,W,a){dress(g,W([0,44]),a+.12,cut=>{cut([[-1,-12],[1,-12],[1.6,3],[-1.6,3]],'#FFFFFF');cut([[-21,4],[-14,-2],[14,-2],[21,4],[21,24],[-21,24]],'#FFF27A')});const[x,y]=W([-2,57]);word(g,'獎品',x,y,12.5,'#8E1F4F',{a:a+.12})},
  print(g,w,h){g.globalAlpha=.36;const n=49;for(let y=0,j=0;y<h;y+=n,j++)for(let x=j%2*n;x<w;x+=n*2)g.fillRect(x,y,n,n);g.globalAlpha=1;word(g,'保證取物',w/2,48,50,'#000');for(let i=0;i<6;i++){g.beginPath();g.arc(38+i*58,h-34,21,PI,0);g.fill();g.lineWidth=2.4;g.beginPath();g.arc(38+i*58,h-31,21,0,PI);g.stroke()}}}),

/* ---- 第 6 關：67 ---- */
six:skin('six',{flat:1,digits:1,juggle:1,base:'#F5C518',sand:'#F5C518',core:'#FFE27A',strip:'#E9B400',slit:'#E0AC00',slitD:'#111111',wet:['#F5C518','#FFE27A'],damp:'#B98500',sea:['#FFFFFF','#141414','#FFFFFF','#141414','#F5C518'],rim:'#141414',mark:['#141414','#141414','#FFE9A0','#6B5200'],crab:['#12307E','#1F4CC0','#193F9F','#163A94'],desk:'#141414',
  ink:'#141414',paper:'#F8CF3A',red:'#D2371C',page:['#FFFFFF','#141414'],veil:1,torn:2.4,edge:trim((x,i)=>abs((x+60+i*17)%36-18)*1.1-10),
  ground(g,at){g.fillStyle='#F5C518';g.fillRect(0,0,UW,UH);g.textBaseline='middle';g.textAlign='center';g.font=`900 430px Arial,${FACE}`;
    for(const[s,x,f,a,c]of[['6',116,.36,-.13,'#FFFFFF'],['7',290,.68,.1,'#EBA900']]){g.save();g.translate(x,at(f));g.rotate(a);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
    /* 網點 */
    g.fillStyle='#141414';for(let i=0;i<9;i++)for(let j=0;j<12;j++){const d=(9-i)*.42;g.beginPath();g.arc(UW-4-i*9-(j%2)*4.5,at(.2)+j*9,d,0,7);g.fill()}
    for(const[s,x,f,z,a]of[['6',40,.2,42,.3],['7',206,.16,30,-.4],['7',60,.9,54,-.2],['6',330,.93,38,.5],['6',186,.82,24,-.6],['7',360,.5,34,.2]])word(g,s,x,at(f),z,'#141414',{a})},
  wave(g,i,y0,h){const z=[30,46,30,24,60][i];g.font=`900 ${z}px Arial,${FACE}`;g.textBaseline='top';g.fillStyle=['#141414','#FFFFFF','#141414','#F5C518','#141414'][i];let j=0;for(let y=y0+h-z*.7;y>y0-z;y-=z*.98,j++)g.fillText('67'.repeat(26),-40-(j*z*.31)%(z*1.1),y)},
  things:{
    rock(g,x,y,rx,ry){const p=[[-rx,-ry*.5],[-rx*.3,-ry],[rx*.7,-ry*.86],[rx,ry*.1],[rx*.5,ry],[-rx*.7,ry*.8]];stick(g,p,'#141414',x,y,0,1.6);word(g,'？',x-4,y+2,ry*1.35,'#F5C518',{a:-.16});zone('rock',moved(p,x,y))},
    weed(g,x,y,a){pasted(g,[[-34,-6],[-12,-6],[-4,-14],[16,-14],[34,4],[12,4],[4,12],[-18,12]],'#1F4CC0',x,y,a,.8)},
    shell(g,x,y,a){pasted(g,spiky(9,27,16),'#FFFFFF',x,y,a,1);word(g,'67',x,y+1,17,'#141414',{a:-.2})},
    star(g,x,y,a){pasted(g,spiky(5,26,11,-PI/2),'#141414',x,y,a,1)},clam(g,x,y,a){pasted(g,disc(9),'#FFFFFF',x,y,a,.7)},
    chips(g,x,y){pasted(g,box(13,13),'#1F4CC0',x,y,.4,.7);stick(g,disc(5),'#141414',x+15,y+5,0,.6)}},
  bits(){return{clam:piece(disc(14),'#E8742C',{seed:121,raw:1,inside:g=>{g.strokeStyle='#141414';g.lineWidth=1.8;g.beginPath();g.moveTo(-15,0);g.lineTo(15,0);g.moveTo(0,-15);g.lineTo(0,15);g.moveTo(-12,-12);g.quadraticCurveTo(0,0,-12,12);g.moveTo(12,-12);g.quadraticCurveTo(0,0,12,12);g.stroke()}})}},
  /* 方塊墨鏡 */
  wear(g,W,a){dress(g,W([0,-51]),a,cut=>{cut([[-31,-7],[31,-7],[31,-2],[25,-2],[25,5],[20,5],[20,9],[7,9],[7,4],[2,4],[2,-1],[-5,-1],[-5,4],[-10,4],[-10,9],[-23,9],[-23,4],[-28,4],[-28,-2],[-31,-2]],'#0B0B0B');for(const x of[-22,8])cut([[x,-4],[x+4,-4],[x+4,0],[x+8,0],[x+8,4],[x+4,4],[x+4,0],[x,0]],'#FFFFFF')})},
  print(g,w,h){g.globalAlpha=1;g.font=`900 ${w*1.05}px Arial,${FACE}`;g.textAlign='center';g.textBaseline='middle';g.fillText('6',w*.3,h*.34);g.fillText('7',w*.7,h*.7)}}),

/* ---- 第 8 關：我回來了 ---- */
live:skin('live',{flat:1,base:'#1A2150',sand:'#1A2150',core:'#FFFFFF',strip:'#2C3578',slit:'#11163A',slitD:'#0B0E28',wet:['#1A2150','#2C3578'],damp:'#05071A',sea:['#5B2A91','#231645','#D8232F','#170F31','#231645'],rim:'#FFFFFF',mark:['#05071A','#FFFFFF','#FFD21F','#8E97D8'],crab:['#A6321F','#E0482E','#CC3E27','#BB3723'],desk:'#0F1233',
  ink:'#141B4A',paper:'#FFFDF6',red:'#D8232F',page:['#FFD21F','#1A1030'],veil:1,torn:3,line:['#FFFFFF',5],edge:trim((x,i)=>(x+i*29+60)%78<40?9:-9),
  ground(g,at,r){g.fillStyle='#1A2150';g.fillRect(0,0,UW,UH);rays(g,232,at(.46),i=>i%2?'#2C3578':'#D8232F');
    /* 剪報：一張機場、一張海邊，左下角是眼睛打了黑條的河豚 */
    const photo=(x,y,w,h,a,fn)=>stick(g,ragged(box(w,h),r,3),'#CFD6E4',x,y,a,1.4,{inside:fn});
    photo(74,at(.3),130,96,-.1,q=>{q.fillStyle='#7E8CA8';q.fillRect(-70,6,140,60);fillOf(q,[[-50,-10],[26,-18],[44,-34],[50,-32],[42,-12],[54,-6],[-40,2]],'#F5F7FB');fillOf(q,[[-10,-8],[16,-8],[-8,18],[-18,18]],'#B9C3D6')});
    photo(322,at(.24),118,84,.12,q=>{q.fillStyle='#E3C68F';q.fillRect(-70,0,140,60);q.fillStyle='#4F93A6';q.fillRect(-70,-22,140,22);fillOf(q,moved(disc(15,9),4,14),'#D8432B')});
    const py=at(.84);for(let i=0;i<9;i++){const t=i/9*2*PI;stick(g,[[-6,6],[0,-12],[6,6]],'#C9A955',56+cos(t)*49,py+sin(t)*45,t+PI/2,.5)}
    stick(g,disc(46,42),'#E9D79B',56,py,-.1,1.5,{inside:q=>{fillOf(q,moved(disc(40,20),0,26),'#FFFDF0');fillOf(q,moved(disc(7,5),2,12),'#C4574A');q.fillStyle='#111';q.fillRect(-34,-14,64,15)}});
    word(g,'我回來了',198,at(.48),87,'#FFFFFF',{a:-.06,e:'#05071A',w:22});
    word(g,'無漁網直播',214,at(.62),48,'#FFD21F',{a:-.06,e:'#05071A',w:15});word(g,'退潮　全員橫著點名',244,at(.885),21,'#FFFFFF',{a:.03,e:'#D8232F',w:9})},
  wave(g,i,y0,h){if(i===2){for(let x=-700;x<600;x+=30)fillOf(g,[[x,y0],[x+14,y0],[x+14+h*.6,y0+h],[x+h*.6,y0+h]],'#B81A26');return}
    let n=i*5;for(let y=y0+h-34;y>y0-20;y-=25,n++){const c=['#FFD21F','#7FD1C2','#F29AB0','#A9C4FF'][n%4],x=14+n%3*28;fillOf(g,moved(disc(7.5),x,y),c);word(g,CHAT[n*7%CHAT.length],x+13,y+.5,14.5,'#FFFFFF',{l:'left',b:700});word(g,CHAT[(n*5+3)%CHAT.length],x+176,y+.5,14.5,c,{l:'left',b:700})}},
  things:{
    weed(g,x,y,a){pasted(g,[[-30,-12],[24,-14],[34,0],[22,14],[-30,12]],'#FFD21F',x,y,a,1);word(g,'訂閱',x-1,y,19,'#1A1030',{a})},
    star(g,x,y,a){pasted(g,[[0,21],[-21,-1],[-20,-13],[-9,-19],[0,-10],[9,-19],[20,-13],[21,-1]],'#F0607E',x,y,a,1)},
    chips(g,x,y){pasted(g,[[-9,0],[0,-11],[9,0],[0,11]],'#7FD1C2',x,y,.1,.8);pasted(g,[[-6,0],[0,-8],[6,0],[0,8]],'#FFD21F',x+18,y+5,.2,.7)},
    twig(g,x,y,a){pasted(g,[[-34,-5],[12,-6],[12,6],[-34,5]],'#4A4F66',x,y,a,1);stick(g,disc(13,12),'#8D93AD',x+cos(a)*20,y+sin(a)*20,a,.8)},
    /* 電競椅 */
    bigshell(g,x,y,a){const p=[[-35,10],[-31,-20],[-12,-33],[14,-33],[32,-18],[35,12],[22,32],[-20,33]];pasted(g,p,'#14172E',x,y,a,1.6);stick(g,p.map(q=>[q[0]*.66,q[1]*.72]),'#D8232F',x,y-2,a,.8);stick(g,box(22,14),'#FFFFFF',x,y-14,a,.6)}},
  bits(){return{clam:piece([[0,12],[-13,-1],[-12,-9],[-5,-12],[0,-6],[5,-12],[12,-9],[13,-1]],'#F0607E',{seed:121,raw:1})}},
  /* 彈幕從右邊飄到左邊 */
  scrap(g,s){stamp(g,CHAT[(s.v*7|0)%CHAT.length],UW+10-s.x,s.y+30,19+s.i*2,['#FFFFFF','#FFD21F','#BFE8FF','#FFC6D3'][s.i],{l:'left',e:'#05071A',w:5})},
  top(g){const x=26,y=134;fillOf(g,moved(box(64,27,rng(3),1.5),x+16,y),'#D8232F');if(calm.matches||since%1.2<.8)fillOf(g,moved(disc(4),x-5,y),'#fff');word(g,'直播',x+21,y+.5,16,'#fff');word(g,(10+min(5,since/7)).toFixed(1)+' 萬隻在看',x-15,y+29,15,'#FFFFFF',{l:'left',e:'#05071A',w:4})},
  /* 電競耳機 */
  wear(g,W,a){dress(g,W([0,-46]),a,cut=>{cut([[-34,2],[-30,-20],[-12,-31],[12,-31],[30,-20],[34,2],[27,2],[23,-15],[9,-24],[-9,-24],[-23,-15],[-27,2]],'#14172E');for(const s of[-1,1]){cut(moved(box(15,24,rng(8),1),s*31,8),'#14172E');cut(moved(box(6,14,rng(9),1),s*35,8),'#FFD21F')}cut([[-32,17],[-20,27],[-6,27],[-6,32],[-22,32],[-35,20]],'#14172E')})},
  print(g,w,h){g.globalAlpha=.4;rays(g,w*.6,h*.44,i=>i%2?'':'#000');g.globalAlpha=1;word(g,'我回來了',w/2,h*.46,84,'#000',{a:-.06});word(g,'無漁網直播',w*.54,h*.62,46,'#000',{a:-.06});word(g,'直播中',58,38,24,'#000')}}),

/* ---- 第 10 關：人浪 ---- */
ball:skin('ball',{base:'#3F8F4A',sand:'#3F8F4A',core:'#8FCB84',strip:'#36813F',slit:'#2F7538',slitD:'#1F5A2A',wet:['#3F8F4A','#8FCB84'],damp:'#17431F',sea:['#F0EBDD','#2B4C8C','#C83A35','#F2C33C','#2B4C8C'],rim:'#FFFFFF',mark:['#1D5228','#2C6E36','#A5D998','#2C6E36'],crab:['#A8341F','#D9482C','#C23E26','#B43A24'],desk:'#2C6E36',
  ink:'#235C2D',paper:'#F4F6E8',page:['#FFFFFF','#1D4F28'],veil:1,torn:1,edge:trim((x,i)=>5*abs(sin(PI*(x+i*7)/15))-3+7*sin(x/46+i*1.7)),
  ground(g,at){for(let y=0,i=0;y<UH;y+=46,i++){g.fillStyle=i%2?'#3F8F4A':'#4B9E55';g.fillRect(0,y,UW,47)}grain(g,61,.7);pitch(g,at(.44),UH);
    /* 球門網 */
    g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.2;g.beginPath();for(let x=140;x<=250;x+=10){g.moveTo(x,UH-58);g.lineTo(x,UH-16)}for(let y=UH-58;y<=UH-16;y+=10.5){g.moveTo(140,y);g.lineTo(250,y)}g.stroke();
    g.strokeStyle='#FFFFFF';g.lineWidth=6;g.lineJoin='miter';g.beginPath();g.moveTo(137,UH-60);g.lineTo(137,UH-14);g.lineTo(253,UH-14);g.lineTo(253,UH-60);g.stroke()},
  wave(g,i,y0,h,r){const tone=['#F2D0A9','#D9A574','#A56D43','#6E4630'],wear=[['#C83A35','#F0EBDD'],['#F2C33C','#F0EBDD'],['#F0EBDD','#2B4C8C'],['#C83A35','#2B4C8C'],['#F2C33C','#C83A35']][i];
    tiled(y0,h+6,15,17,(x,y,a,b)=>{const c=wear[r()<.7?0:1],up=sin(a*.32+b*.5+i)>.15,s=tone[r()*4|0];g.fillStyle=c;g.beginPath();g.ellipse(x,y+9,6.4,6,0,PI,0);g.fill();if(up){g.strokeStyle=s;g.lineWidth=2.6;g.beginPath();g.moveTo(x-5,y+4);g.lineTo(x-6.5,y-7);g.moveTo(x+5,y+4);g.lineTo(x+6.5,y-7);g.stroke()}g.fillStyle=s;g.beginPath();g.arc(x,y-(up?3:0),4.1,0,7);g.fill();g.fillStyle='#2A1D16';g.beginPath();g.arc(x,y-(up?4.4:1.4),3.5,PI,0);g.fill()})},
  things:{
    weed(g,x,y,a){pasted(g,[[-34,-13],[0,-16],[34,-11],[33,11],[0,8],[-34,13]],'#FFFDF2',x,y,a,1);word(g,'橫著贏',x,y-1,18,'#C83A35',{a})},
    shell(g,x,y,a){pasted(g,[[-19,20],[0,-25],[19,20]],'#F07A2A',x,y,a,1.2);stick(g,[[-12,5],[-8,-6],[8,-6],[12,5]],'#FFFFFF',x,y,a,.4)},
    twig(g,x,y,a){pasted(g,[[-30,-7],[6,-7],[10,-14],[30,-14],[30,13],[10,13],[6,7],[-30,7]],'#F2C33C',x,y,a,1)},
    clam(g,x,y,a){pasted(g,box(15,21),'#F2C33C',x,y,a,.8)},chips(g,x,y){pasted(g,box(15,21),'#C83A35',x,y,.3,.8)}},
  bits(){return{stone:piece(disc(15.5),'#FFFFFF',{seed:151,raw:1,inside:g=>{fillOf(g,moved(disc(5.6,5.6,5),0,0),'#1B1B1B');for(let i=0;i<5;i++){const t=i/5*2*PI;fillOf(g,moved(disc(4.6,4.6,5),cos(t)*15,sin(t)*15),'#1B1B1B');g.strokeStyle='#1B1B1B';g.lineWidth=1.1;g.beginPath();g.moveTo(cos(t)*5,sin(t)*5);g.lineTo(cos(t)*11,sin(t)*11);g.stroke()}}})}},
  step(){if(since<.05&&!things.some(o=>o.in))goalAt=-9;for(const o of things)if(o.k==='stone'&&!o.in&&o.y>UH-70&&o.x>142&&o.x<248){o.in=true;goalAt=since;if(!film)cheer()}},
  /* 進球：紙花從看台飄下來 */
  top(g){const t=since-goalAt;if(goalAt<0||t>4.2)return;const e=min(1,t*5);if(!calm.matches)for(let i=0;i<46;i++){const x=(i*83.7%UW)+sin(t*3+i)*10,y=-30+((i*57)%150)+t*(190+i*31%110);if(y>UH)continue;g.save();g.translate(x,y);g.rotate(t*4+i);g.scale(1,.3+abs(sin(t*5+i)));fillOf(g,[[-6,-4],[6,-3],[5,4],[-6,3]],['#FFFFFF','#F2C33C','#C83A35','#2B4C8C'][i%4]);g.restore()}
    g.globalAlpha=clamp((4.2-t)*2,0,1);stamp(g,'進了！',UW/2,UH*.5,88,'#FFFFFF',{sx:.6+.4*e,sy:.6+.4*e,a:-.08,e:'#1D4F28',w:20});g.globalAlpha=1},
  /* 頭帶和球衣背號 */
  wear(g,W,a,D){dress(g,W([0,-27]),a,cut=>cut([[-44,-2],[-20,-8],[20,-8],[44,-2],[42,5],[20,-1],[-20,-1],[-42,5]],'#FFFFFF'));if(D<.5){const[x,y]=W([0,15]);word(g,'26',x,y,27,'#FFFFFF',{a,e:'#7E2213',w:5})}},
  print(g,w,h){g.save();g.translate(-13,0);g.globalAlpha=.9;pitch(g,h*.36,h+4,'#000');g.restore();g.globalAlpha=.16;for(let y=0;y<h;y+=92)g.fillRect(0,y,w,46)}}),

/* ---- 第 14 關：星際大蟹 ---- */
space:skin('space',{base:'#A9A4B8',sand:'#B4AFC2',core:'#DAD6E2',strip:'#9892AA',slit:'#8F89A2',slitD:'#4A4560',wet:['#A9A4B8','#DAD6E2'],damp:'#1C1930',sea:['#1E1B38','#131226','#24204A','#0D0C1B','#1A1836'],rim:'#8E88A6',mark:['#57516E','#7F7995','#E9E6F0','#8A84A0'],crab:['#8E2F20','#C24A30','#AC4029','#9E3A25'],desk:'#0D0C1B',tint:[.97,.96,1],
  ink:'#E9E4D0',paper:'#12112A',red:'#D9583B',night:true,page:['#12112A','#FFD54A'],veil:.97,torn:2.2,
  ground(g,at,r){g.fillStyle='#A9A4B8';g.fillRect(0,0,UW,UH);grain(g,71,1);
    lay(g,sheet(curve([[-30,at(.5)],[60,at(.47)],[150,at(.53)],[240,at(.6)],[330,at(.55)],[420,at(.62)]]),{seed:72,face:'#B8B3C6',core:'#DAD6E2',torn:3}),.9);
    /* 隕石坑：挖兩層，偏一邊，不會剛好同心 */
    for(const[x,f,a]of[[218,.2,34],[40,.43,26],[352,.3,20],[232,.8,42],[40,.7,18],[160,.5,13],[350,.9,24],[150,.93,16]]){const y=at(f),s=x+a|0;fillOf(g,moved(ragged(ring(a*1.12,a*.74,s,.1),r,1.5),x-1,y-1.5),'#DAD6E2');fillOf(g,moved(ring(a,a*.64,s,.1),x,y),'#7C7692');fillOf(g,moved(ring(a*.78,a*.44,s+3,.14),x+a*.12,y+a*.13),'#948EA8')}},
  wave(g,i,y0,h,r){tiled(y0,h,38,34,(x,y)=>{if(r()<.35)return;const d=.9+r()*r()*5,X=x+r()*34,Y=y+r()*30;fillOf(g,moved(spiky(r()<.5?4:5,d*1.5,d*.55,r()),X,Y),r()<.2?'#FFD54A':r()<.2?'#E98A6A':'#F4F0E2')});
    /* 有環的行星，歪歪地掛在旁邊 */
    if(i===2){g.save();g.translate(292,176*seaK);g.rotate(-.35);g.fillStyle='#E0B27A';g.beginPath();g.ellipse(0,0,64,13,0,PI,0);g.fill();const p=ring(34,33,9,.05);fillOf(g,p,'#C8643F');g.save();trace(g,p);g.closePath();g.clip();for(const[q,c]of[[-14,'#E08A5A'],[4,'#A84A2E'],[17,'#E08A5A']])fillOf(g,sliver([[-38,q],[0,q+5],[38,q-2]],9,r),c);g.restore();fillOf(g,[...Array.from({length:21},(_,k)=>[cos(k/20*PI)*64,sin(k/20*PI)*13]),...Array.from({length:21},(_,k)=>[-cos(k/20*PI)*48,sin(k/20*PI)*6])],'#E0B27A');g.restore()}
    /* 紙飛機編隊 */
    if(i<2)for(let y=y0+h-84,n=0;y>y0;y-=150,n++)for(const[a,b]of[[0,0],[-34,20],[-30,-24]]){g.save();g.translate((n*131+i*70)%300+60+a,y+b);g.rotate(-.35);fillOf(g,[[-16,-9],[17,0],[-9,1]],'#F4F0E2');fillOf(g,[[-9,1],[17,0],[-13,10]],'#B9B3C8');g.restore()}},
  things:{
    weed(g,x,y,a){pasted(g,[[-22,-9],[14,-11],[25,0],[14,11],[-22,9]],'#E9E6F0',x,y,a,1.1);for(const s of[-1,1])stick(g,[[-24,0],[-30,s*13],[-8,s*9]],'#C24A30',x,y,a,.7);stick(g,disc(5),'#3F74C7',x+cos(a)*9,y+sin(a)*9,0,.4)},
    shell(g,x,y,a){pasted(g,[[-3,-26],[3,-26],[3,-12],[22,4],[8,6],[12,22],[0,12],[-12,22],[-8,6],[-22,4],[-3,-12]],'#D8D4E2',x,y,a,1.1);stick(g,disc(7),'#FFD54A',x,y,0,.5)},
    clam(g,x,y,a){pasted(g,[[-9,2],[-5,-7],[5,-8],[10,0],[3,8],[-6,7]],'#8C86A0',x,y,a,.8)},chips(g,x,y){pasted(g,[[-9,2],[-5,-7],[5,-8],[10,0],[3,8],[-6,7]],'#7C7692',x,y,.4,.9)},
    hole(g,x,y){fillOf(g,moved(ragged(ring(25,15.5,x|0,.1),rng(x|0),1.4),x-1,y+.5),'#E3E0EA');const q=moved(ring(21,12,x|0,.1,9),x,y+2);fillOf(g,q,'#2C2842');outlines.push(q)}},
  bits(){return{peek:piece([[-13,14],[-13,0],[-8,-9],[0,-12],[8,-9],[13,0],[13,14]],'#7FB069',{seed:161,inside:g=>{fillOf(g,moved(disc(4,5),0,-1),'#12112A');fillOf(g,moved(disc(1.3),1,-3),'#fff')}}),peye:piece(disc(3.4),'#FFD54A',{seed:162,grain:.3}),pstalk:piece([[-1.2,7],[-1,-5],[1,-5],[1.2,7]],'#5E8F4C',{seed:163,raw:1})}},
  /* 片頭的字：往遠方捲，越遠越小 */
  top(g){if(film||phase==='rub'||since>15)return;const v=calm.matches?6:since*.85;g.save();const fadeOut=clamp((15-since)/1.5,0,1);
    CRAWL.forEach((s,i)=>{const z=1+(v-i*.92)*.42;if(z<.86||z>5)return;const k=1/z;g.globalAlpha=fadeOut*clamp((z-.86)*6,0,1)*clamp((4.4-z)*1.2,0,1);stamp(g,s,UW/2,UH*(.2+.66*k),47,'#FFD54A',{sx:k,sy:k*.72,e:'#12112A',w:9})});g.restore()},
  /* 紙剪的劍：不發光，就是一條兩色的紙 */
  wear(g,W,a,D){if(D>.5)return;for(const c of claws){const u=cos(c.ca),v=sin(c.ca),at=(d,w)=>[c.ex+(u*d-v*w)*S,c.ey+(v*d+u*w)*S],strip=(d,e,w,q)=>fillOf(g,[at(d,-w),at(e,-w*.94),at(e+w*.6,0),at(e,w*.94),at(d,w)],q);
      if(!flat){g.save();g.translate(4,9);strip(22,134,5,'rgba(20,16,40,.26)');g.restore()}strip(46,134,5.2,c.s>0?'#E2452F':'#3F7FD0');strip(47,131,2,'#FFF8E6');strip(21,48,5.6,'#3A3650');strip(27,31,6.2,'#B9B3C8');strip(38,41,6.2,'#B9B3C8')}},
  print(g,w,h){const r=rng(88);g.globalAlpha=1;for(let i=0;i<90;i++){const d=1+r()*r()*5;fillOf(g,moved(spiky(4,d*1.6,d*.5,r()),r()*w,r()*h),'#000')}CRAWL.slice(0,5).forEach((s,i)=>{const z=2.5-i*.36;word(g,s,w/2,h*.02+h*.42/z,37,'#000',{sx:1/z,sy:.72/z})})}}),

/* ---- 第 16 關：裝睡 ---- */
quilt:skin('quilt',{base:'#D6325A',sand:'#E04A6E',core:'#FBD3DB',strip:'#C42A50',slit:'#B82348',slitD:'#8C1735',wet:['#D6325A','#FBD3DB'],damp:'#6E0F2C',sea:['#FFFDF6','#E6EEF6','#FFFDF6','#D3E1EF','#FFFDF6'],rim:'#B9CCE0',mark:['#8C1735','#B82348','#FFC9D4','#B82348'],crab:['#1F4A6E','#2F6A96','#285C84','#24537A'],desk:'#8C1735',
  ink:'#A81F45',paper:'#FFF3EC',red:'#24537A',page:['#FFFDF6','#8C1735'],veil:1,torn:2,edge:trim((x,i)=>6*Math.pow(abs(sin(PI*(x+i*9)/26)),.7)-4),
  ground(g,at){g.fillStyle='#D6325A';g.fillRect(0,0,UW,UH);flowers(g,at);grain(g,81,.8);g.strokeStyle='rgba(255,226,232,.6)';g.lineWidth=1.5;stitch(g,0,UH,78)},
  wave(g,i,y0,h,r){g.strokeStyle=i%2?'rgba(120,150,184,.55)':'rgba(150,178,206,.6)';g.lineWidth=1.4;const n=[44,56,44,36,50][i];stitch(g,y0,h,n);
    tiled(y0,h,n,n/2,(x,y,a,b)=>{if((a+b*2)%5===0)fillOf(g,moved(spiky(5,4.6,2.6,r()),x,y),i%2?'#8FB0D2':'#F0A9B8')})},
  things:{
    /* 枕頭 */
    bar(g,x,y,rx,ry){const p=curve([[-rx*.94,-ry*.8],[0,-ry*.7],[rx*.94,-ry*.84],[rx*.86,0],[rx*.96,ry*.82],[0,ry*.72],[-rx*.95,ry*.84],[-rx*.86,0],[-rx*.94,-ry*.8]],8);stick(g,p,'#FFFDF6',x,y,0,2);
      for(let i=-2;i<3;i++)stick(g,box(9,ry*1.16,rng(i+9),1),'#9FC0DE',x+i*rx*.34,y,0,.1);zone('bar',moved(p,x,y))},
    weed(g,x,y,a){pasted(g,[[-30,-10],[6,-12],[12,-6],[12,14],[2,18],[-6,8],[-30,8]],'#F2B33D',x,y,a,1);stick(g,box(8,20),'#FFFDF6',x-cos(a)*24,y-sin(a)*24,a,.4)},
    shell(g,x,y,a){for(const s of[-1,1])stick(g,disc(7,6),'#F2B33D',x+s*15,y-22,s*.5,.6);pasted(g,disc(24,23),'#3FA39A',x,y,a,1.2);stick(g,disc(18,17),'#FFFDF6',x,y,0,.4);stick(g,[[-1.6,2],[-1.6,-13],[1.6,-13],[1.6,2]],'#333333',x,y,.5,.2);stick(g,[[-1.6,2],[-1.6,-10],[1.6,-10],[1.6,2]],'#333333',x,y,2.4,.2)},
    clam(g,x,y,a){pasted(g,disc(9),'#F2B33D',x,y,a,.8,{inside:q=>{for(const[u,v]of[[-2.5,-2.5],[2.5,-2.5],[2.5,2.5],[-2.5,2.5]])fillOf(q,moved(disc(1.3),u,v),'#8C5A12')}})},
    chips(g,x,y){pasted(g,disc(8),'#3FA39A',x,y,.2,.7);pasted(g,disc(6),'#FFFDF6',x+16,y+5,.2,.6)}},
  bits(){return{clam:piece([[-9,-13],[3,-13],[4,0],[13,4],[13,11],[0,12],[-9,8]],'#FFFDF6',{seed:121,inside:g=>{g.fillStyle='#3FA39A';g.fillRect(-12,-12,18,4);fillOf(g,moved(disc(5,4),12,9),'#F2B33D')}}),
    shoe:piece([[-30,0],[-26,-11],[-10,-13],[8,-12],[24,-13],[33,-5],[34,3],[26,12],[8,11],[-10,12],[-26,11]],'#FDFDF8',{seed:181,inside:g=>{g.strokeStyle='#C9D4E0';g.lineWidth=2;for(let x=-24;x<30;x+=7){g.beginPath();g.moveTo(x,-14);g.lineTo(x,14);g.stroke()}fillOf(g,[[2,-16],[15,-16],[21,0],[15,16],[2,16],[7,0]],'#2462B4');fillOf(g,[[7,-16],[10,-16],[15,0],[10,16],[7,16],[12,0]],'#4E86D0')}})}},
  /* 藍白拖。誰丟的不重要 */
  flyer(g){const[x,y]=birdShadow(),s=bits.shoe,a=calm.matches?.5:bird.t*21*bird.dir;put(g,s,x,y,a,1,0,0,.3);put(g,s,x-22,y-84,a,1,2,4,.2);put(g,s,x-22,y-84,a)},
  top(g){if(phase==='rub'||!(scared>0||dug>.6&&!flooded(crab.x,crab.y-20)))return;const t=calm.matches?.6:since;for(let i=0;i<3;i++){const q=(t*.5+i/3)%1;g.globalAlpha=min(1,(1-q)*2.5);stamp(g,'Z',crab.x+34+q*38+i*3,crab.y-44-q*64,36,'#FFFDF6',{sx:.47+q*.53,sy:.47+q*.53,a:.2-q*.3,e:'#24537A',w:9})}g.globalAlpha=1},
  /* 睡帽；裝睡的時候眼皮會蓋下來 */
  wear(g,W,a,D){if(scared>0||dug>.35&&!flat)for(const s of[-1,1])dress(g,W([s*13.2,-52]),a,cut=>{cut(disc(7,7,12),'#2F6A96');cut([[-6,1],[0,4],[6,1],[6,3],[0,6],[-6,3]],'#12283A')});if(D<.6)dress(g,W([0,-24]),a,cut=>{cut([[-27,0],[-18,-13],[2,-17],[22,-12],[28,0],[46,17],[57,36],[46,37],[30,24],[12,8]],'#F2B33D');cut([[-30,4],[-28,-4],[-4,-9],[26,-5],[31,3],[26,9],[0,3],[-26,10]],'#FFFDF6');cut(moved(disc(9),52,38),'#FFFDF6')})},
  print(g,w,h){g.globalAlpha=.85;g.save();g.translate(-13,0);flowers(g,f=>f*h,true);g.restore();g.globalAlpha=.8;g.strokeStyle='#000';g.lineWidth=1.6;stitch(g,0,h,78)}}),

/* ---- 第 18 關：徒手爬樓 ---- */
tower:skin('tower',{flat:1,base:'#2C8C84',sand:'#2C8C84',core:'#A7E0CF',strip:'#1F6F6C',slit:'#1A5F60',slitD:'#0F3A42',wet:['#2C8C84','#A7E0CF'],damp:'#0F3A42',sea:['#FFFFFF','#DCEBF3','#FFFFFF','#BFDCEB','#7FB9DA'],rim:'#8FB7CC',mark:['#0F3A42','#FFFFFF','#FFFFFF','#CDEBE4'],crab:['#8E1F1A','#E23B2E','#C43026','#AD2A21'],desk:'#5DA3CC',
  ink:'#17585A',paper:'#EFF8F2',page:['#FFFFFF','#0F3A42'],veil:1,torn:5,line:['#1B0F18',3.4],edge:trim((x,i)=>17*Math.pow(abs(sin(PI*(x+i*31)/(58+i*9))),.55)-11),
  ground(g,at,r){g.fillStyle='#1F6F6C';g.fillRect(0,0,UW,UH);const W=39,H=33;for(let y=-6;y<UH;y+=H)for(let x=0;x<UW;x+=W){const v=r();g.fillStyle=v<.12?'#F6D56A':v<.3?'#3FA99C':v<.55?'#2C8C84':'#277D79';g.fillRect(x+3,y+3,W-6,H-6);if(v>.3&&v<.62){g.fillStyle='#8FD8C8';g.fillRect(x+6,y+6,6,3);g.fillRect(x+6,y+6,3,9)}}
    /* 隔幾層一道外挑的簷 */
    for(const f of[.1,.5,.9]){const y=at(f);g.fillStyle='#A7E0CF';g.fillRect(0,y-9,UW,15);g.fillStyle='#0F3A42';g.fillRect(0,y+6,UW,6);g.fillStyle='#1F6F6C';for(let x=12;x<UW;x+=39)g.fillRect(x,y-5,15,9)}
    for(const[n,f]of[[101,.28],[88,.4],[67,.6],[50,.76]])word(g,n+'F',354,at(f),21,'#FFFFFF',{e:'#0F3A42',w:7})},
  wave(g,i,y0,h,r){const c=['#D3E7F1','#FFFFFF','#DCEBF3','#FFFFFF','#FFFFFF'][i];tiled(y0,h,96,62,(x,y)=>{const X=x+r()*40,Y=y+r()*20;for(const[a,b,d]of[[0,0,15],[17,-6,19],[36,0,14]])fillOf(g,moved(disc(d,d*.8),X+a,Y+b),c)})},
  things:{
    /* 冷氣室外機 */
    rock(g,x,y,rx,ry){const p=box(rx*1.9,ry*1.8,rng(4),0);stick(g,p,'#E9E4D6',x,y,0,1.6);for(let i=-2;i<3;i++)stick(g,box(rx*.8,7,rng(i+5),0),'#8D8A80',x-rx*.42,y+i*11,0,.1);stick(g,disc(ry*.52),'#57544C',x+rx*.48,y,0,.1);zone('rock',moved(p,x,y))},
    hole(g,x,y){const w=moved(box(54,58,rng(2),0),x,y-22);fillOf(g,w,'#F3EBD2');g.fillStyle='#14212E';g.fillRect(x-21,y-45,42,47);g.fillStyle='#F3EBD2';g.fillRect(x-33,y+2,66,9);g.fillStyle='#0F3A42';g.fillRect(x-33,y+11,66,3);outlines.push(w)},
    weed(g,x,y,a){pasted(g,[[-36,-13],[36,-13],[36,13],[-36,13]],'#E23B2E',x,y,a,1);word(g,'加油',x,y,21,'#FFFFFF',{a})},
    shell(g,x,y,a){pasted(g,[[-22,-3],[-12,-11],[0,-4],[12,-11],[22,-3],[8,1],[4,9],[-5,9],[-9,1]],'#F4F4F0',x,y,a,1)},
    clam(g,x,y){pasted(g,box(21,15,rng(2),0),'#C7773E',x,y,0,.8);stick(g,spiky(6,12,6),'#5FAF4A',x,y-13,0,.6)}},
  bits(){return{clam:piece(disc(13,14),'#F6C62F',{seed:121,raw:1,inside:g=>{g.fillStyle='#B67A12';g.fillRect(-3,-7,6,14)}}),peek:piece([[-14,15],[-14,-2],[-9,-10],[9,-10],[14,-2],[14,15]],'#F2C79A',{seed:161,raw:1,inside:g=>{g.fillStyle='#2A1A14';g.fillRect(-16,-12,32,8);g.fillRect(-4,7,8,4)}}),peye:piece(box(4,5,rng(1),0),'#FFFFFF',{seed:162,raw:1}),pstalk:piece(box(3,3,rng(1),0),'#F2C79A',{seed:163,raw:1})}},
  /* 整個畫面縮成一百四十格寬，再放大回來，就是一台舊遊戲機 */
  top(g){if(film||phase==='rub')return;const w=140,h=round(w*UH/UW);if(chunk.width!==w||chunk.height!==h){chunk.width=w;chunk.height=h}chunk.getContext('2d').drawImage(cv,0,0,w,h);g.save();g.imageSmoothingEnabled=false;g.drawImage(chunk,0,0,UW,UH);g.restore();
    const n=min(101,round(131-106*(crab.y-286*seaK)/(UH-286*seaK)));word(g,n>100?'101 樓，登頂':n+' 樓',18,138,27,'#FFFFFF',{l:'left',e:'#0F3A42',w:8});if(dug>.25&&!flooded(crab.x,crab.y-100))word(g,'早說有電梯',clamp(crab.x,92,UW-92),crab.y-114,27,'#F6D56A',{e:'#1B0F18',w:9})},
  /* 止滑粉袋 */
  wear(g,W,a,D){if(D<.4)dress(g,W([0,20]),a,cut=>{cut(box(31,24,rng(3),0),'#2B57A6');cut(moved(box(37,8,rng(3),0),0,-12),'#FFFFFF')})},
  print(g,w,h){g.globalAlpha=.75;for(let y=14,j=0;y<h;y+=33,j++)for(let x=8,i=0;x<w;x+=39,i++)if((i*7+j*5)%4)g.fillRect(x,y,30,24);g.globalAlpha=1;for(const f of[.3,.72])g.fillRect(0,h*f,w,12)}})};

/* ---------- 幾種重複用的剪法 ---------- */
function rays(g,x,y,c){for(let i=0;i<22;i++){const t=i/22*2*PI+.07,k=c(i);if(k)fillOf(g,[[x,y],[x+cos(t)*900,y+sin(t)*900],[x+cos(t+.15)*900,y+sin(t+.15)*900]],k)}}
/* 代幣 */
function token(g,x,y,a){pasted(g,disc(9.5),'#F2C33C',x,y,a,.8,{inside:q=>{q.strokeStyle='#B07A12';q.lineWidth=1.6;q.beginPath();q.arc(0,0,5.4,0,7);q.stroke()}})}
function pitch(g,mid,bottom,c='#FFFFFF'){g.strokeStyle=g.fillStyle=c;g.lineWidth=3.4;g.beginPath();g.moveTo(18,-20);g.lineTo(18,bottom-14);g.lineTo(UW-18,bottom-14);g.lineTo(UW-18,-20);g.moveTo(18,mid);g.lineTo(UW-18,mid);g.stroke();g.beginPath();g.arc(UW/2,mid,62,0,7);g.stroke();g.beginPath();g.arc(UW/2,mid,4,0,7);g.fill();g.strokeRect(84,bottom-146,UW-168,132);g.beginPath();g.arc(UW/2,bottom-146,38,PI,0);g.stroke()}
/* 大朵的花布。plain：拓印用，只剪外形 */
function flowers(g,at,plain){for(const[x,f,d]of[[70,.3,46],[300,.2,40],[206,.44,34],[330,.5,48],[86,.62,42],[226,.74,50],[40,.9,40],[350,.9,44],[180,.06,40],[40,.05,34],[160,.98,38]]){const y=at(f);
    for(let k=0;k<3;k++){const t=k*2.2+x;g.save();g.translate(x+cos(t)*d*.95,y+sin(t)*d*.95);g.rotate(t);fillOf(g,curve([[-d*.5,0],[0,-d*.24],[d*.62,0],[0,d*.24],[-d*.5,0]],5),plain?'#000':k%2?'#1F7A55':'#2F9A63');g.restore()}
    if(plain){fillOf(g,moved(spiky(7,d*.78,d*.6,x),x,y),'#000');continue}
    const pink=x%4<2;for(const[m,c,n]of[[1,pink?'#FFFDF6':'#F7B7C6',7],[.74,pink?'#F7B7C6':'#FFFDF6',6],[.46,'#E8708C',5]])for(let i=0;i<n;i++){const t=i/n*2*PI+m*2+x;fillOf(g,moved(ring(d*.4*m,d*.36*m,i+x|0,.12,8),x+cos(t)*d*.52*m,y+sin(t)*d*.52*m),i%2?c:mix(c,'#E8708C',.16))}fillOf(g,moved(disc(d*.13),x,y),'#F2B33D')}}
