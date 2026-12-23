'use strict';
/* ---------- 變身關的退場和進場 ----------
   紙雕沙灘用臥沙；變身關各有各的走法。dug 從 0 走到 1 是離開，從 1 走回 0 是登場。
   over：畫在海的上面；secs、back：離開和登場各幾秒；kick：腳會亂踢；duck：螯收起來 */
const exitOf=()=>EXITS[pal.name];
const seg=(q,a,b)=>ease(clamp((q-a)/(b-a),0,1));
/* 把整隻螃蟹搬開、轉、縮放 */
function bodyAt(g,dx=0,dy=0,a=0,sx=1,sy=sx){if(abs(sx)<.02||abs(sy)<.02)return;g.save();g.translate(crab.x+dx,crab.y+dy);g.rotate(a);g.scale(sx,sy);g.translate(-crab.x,-crab.y);drawCrab(g);g.restore()}
/* 離地以後，影子留在地上，越高越小 */
function spot(g,h){const k=clamp(1-h/420,0,1);if(k>0)fillOf(g,moved(disc(52*k,24*k),crab.x+h*.06,crab.y+14),`rgba(40,20,40,${.22*k})`)}
/* 登場和退場是每個主題的一部分，減少動態的時候也照樣演完，只是不搖不抖 */
function drawExit(g,X){X.draw(g,dug,phase==='dig'||phase==='rise'||phase==='high')}
/* 用直的剪、再套上描邊的小零件 */
const cutOf=(g,p,c,e)=>{fillOf(g,p.map(q=>[q[0]+1.6,q[1]+3.2]),'rgba(40,20,40,.26)');fillOf(g,p,c);if(e){g.strokeStyle=e;g.lineWidth=2;g.stroke()}};

let dropIn=false;                        /* 直接挑這一關進來，不是跟著潮水來的 */
const EXITS={
/* 夾娃娃機：夾起來、滑掉、再夾一次才成功 */
claw:{secs:4.4,back:2.2,over:1,kick:1,
  draw(g,q,out){const top=crab.y+170;let lift=0,hook=0,open=1,tilt=0;                    /* hook：爪子離螃蟹多高 */
    if(out){if(q<.2)hook=top*(1-seg(q,0,.2));else if(q<.27)open=1-seg(q,.2,.27);
      else if(q<.45){open=0;lift=hook=105*seg(q,.27,.45)}
      else if(q<.6){const f=clamp((q-.45)/.075,0,1);open=min(1,f*1.6);hook=105+22*f;lift=f<1?105*(1-f*f):abs(sin((q-.525)/.075*PI))*13;tilt=f<1?f*.3:.3*(1-seg(q,.525,.6))}
      else if(q<.7)hook=127*(1-seg(q,.6,.7));else if(q<.77)open=1-seg(q,.7,.77);else{open=0;lift=hook=top*Math.pow((q-.77)/.23,1.6)}}
    else if(q>.34){open=0;lift=hook=top*seg(q,.34,1)}else{open=1-seg(q,.24,.34);hook=top*(1-seg(q,0,.24))}
    spot(g,lift);const sw=calm.matches?0:sin(time*5)*min(.09,lift/900);
    bodyAt(g,sw*lift*.5,-lift,sw+tilt);metal(g,crab.x+sw*lift*.5,crab.y-hook,open)}},

/* 67：翻面，翻成數字，混進海裡 */
six:{secs:2.2,back:1.7,
  draw(g,q){const f=q<1||calm.matches?q*3:3+Math.floor(time/.7),turn=q<1?f*PI:3*PI,face=round(q<1?f:f),w=abs(cos(turn)),hop=calm.matches?0:abs(sin(q<1?turn:time/.7*PI))*16;
    if(face===0){bodyAt(g,0,-hop,0,max(.03,w),1);return}
    g.save();g.translate(crab.x,crab.y-hop-4);g.scale(max(.03,w),1);g.font=`900 168px Arial,${FACE}`;g.textAlign='center';g.textBaseline='middle';const s=face%2?'6':'7';g.fillStyle='rgba(20,20,20,.28)';g.fillText(s,6,12);g.lineJoin='round';g.lineWidth=15;g.strokeStyle='#141414';g.strokeText(s,0,0);g.fillStyle='#1F4CC0';g.fillText(s,0,0);g.restore()}},

/* 直播：像老電視關機，縮成一條線、一個點，換上離線的牌子 */
live:{secs:2.3,back:1.6,
  draw(g,q,out){const flatQ=seg(q,.05,.38),dot=seg(q,.38,.56),card=seg(q,.6,.78);
    if(q<.38)bodyAt(g,calm.matches?0:sin(time*70)*4*flatQ*(1-flatQ)*4,0,-crab.a*flatQ,1+flatQ*.5,1-flatQ*.96);
    if(q>.2&&q<.6){g.globalAlpha=seg(q,.2,.38);fillOf(g,moved(box(230*(1-dot)+21,19,rng(1),0),crab.x,crab.y),'#05071A');fillOf(g,moved(box(230*(1-dot)+9,7,rng(1),0),crab.x,crab.y),'#FFFFFF');g.globalAlpha=1}
    if(card>0){g.save();g.translate(clamp(crab.x,112,UW-112),crab.y);g.rotate(-.04);g.scale(card,card);cutOf(g,box(206,122,rng(6),4),'#14172E','#FFFFFF');fillOf(g,moved(disc(21,14),0,-26),'#8E97D8');for(const s of[-1,1]){fillOf(g,moved(disc(8,7),s*25,-39),'#8E97D8');fillOf(g,moved(disc(2.4),s*6,-30),'#14172E')}
      word(g,out?'主播已離線':'馬上回來',0,14,27,'#FFFFFF');word(g,out?'明天退潮再開台':'先去喝口海水',0,42,15,'#FFD21F',{b:700});g.restore()}}},

/* 人浪：先跳三下，等看台湧過來，被一雙一雙手傳出場外 */
ball:{secs:1.9,back:1,over:1,kick:1,
  draw(g,q){const f=frontAt(crab.x),u=clamp((f-crab.y+30)/(UH-30-crab.y),0,1),e=ease(u);if(!u){const hop=dropIn?Math.pow(q,1.6)*(crab.y+130):abs(sin(q*PI*3))*30;spot(g,hop);bodyAt(g,0,-hop);return}
    const up=e*(crab.y+130),x=calm.matches?0:sin(u*7)*38,hop=calm.matches?0:abs(sin(time*7))*11;
    /* 下面撐著的手 */
    if(up<crab.y+110)for(let i=0;i<9;i++){const s=i-4,b=calm.matches?0:sin(time*7+i*1.9)*6,X=crab.x+x+s*15,Y=crab.y-up+20+abs(s)*-2;fillOf(g,[[X-4,Y+50],[X-3.4,Y+b],[X-7,Y-9+b],[X-2,Y-5+b],[X,Y-13+b],[X+2,Y-5+b],[X+7,Y-9+b],[X+3.4,Y+b],[X+4,Y+50]],['#F2D0A9','#D9A574','#A56D43','#6E4630'][i%4])}
    bodyAt(g,x,-up-hop,wrap(-crab.a)*min(1,u*5)+(calm.matches?0:sin(time*4)*.16))}},

/* 星際大蟹：飛碟來接 */
space:{secs:3.6,back:2.6,over:1,kick:1,
  draw(g,q){const come=seg(q,0,.28),go=seg(q,.82,1),side=crab.x>UW/2?-1:1,X=crab.x+side*(1-come)*-330+side*go*340,Y=crab.y-168-(1-come)*90-go*go*260+(calm.matches?0:sin(time*3)*4),beam=min(seg(q,.28,.38),1-seg(q,.74,.82)),up=seg(q,.4,.74);
    spot(g,up*150);
    /* 光束也是紙：一格一格的橫條 */
    if(beam>0)for(let i=0;i<9;i++){const a=i/9,b=a+.085;if(a>beam)break;const y=v=>Y+14+v*(crab.y+34-Y-14),w=v=>19+v*66;fillOf(g,[[X-w(a),y(a)],[X+w(a),y(a)],[X+w(b),y(b)],[X-w(b),y(b)]],i%2?'rgba(255,213,74,.62)':'rgba(255,240,190,.62)')}
    if(up<1){const k=1-up*.86;bodyAt(g,(X-crab.x)*up,-up*158,calm.matches?0:up*5,k)}
    if(q>0&&q<1)saucer(g,X,Y,side*(1-come)*.25-side*go*.3)}},

/* 裝睡：被子自己蓋上來 */
quilt:{secs:2.2,back:1.4,duck:1,
  draw(g,q){drawCrab(g);const u=seg(q,.05,.9);if(u<=0)return;const puff=calm.matches?0:sin(time*1.9)*1.6*q,y1=86,y0=86-104*u;g.save();g.translate(crab.x,crab.y);g.rotate(crab.a);g.scale(S,S);
    const side=s=>Array.from({length:9},(_,i)=>{const t=i/8;return[s*(96+sin(t*PI)*(9+puff)),y0+(y1-y0)*t]}),p=[...side(-1),...side(1).reverse()];
    fillOf(g,p.map(v=>[v[0]+3,v[1]+6]),'rgba(70,10,34,.3)');fillOf(g,p,'#DCE8F4');g.save();trace(g,p);g.closePath();g.clip();for(let i=-4;i<5;i++)if(i%2)fillOf(g,[[i*24-12,y0],[i*24+12,y0],[i*25+12,y1],[i*25-12,y1]],'#6FA3D0');g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;g.setLineDash([6,5]);for(let y=y1-26;y>y0;y-=26){g.beginPath();g.moveTo(-120,y);g.quadraticCurveTo(0,y-8-puff*2,120,y);g.stroke()}g.restore();
    /* 反摺的被頭 */
    fillOf(g,[[-99,y0-9],[-40,y0-13-puff],[40,y0-13-puff],[99,y0-9],[97,y0+13],[0,y0+8],[-97,y0+13]],'#FFFDF6');g.restore()}},

/* 徒手爬樓：原來有電梯 */
tower:{secs:3,back:2.2,
  draw(g,q){const w=178,h=166,X=clamp(crab.x,w/2+12,UW-w/2-12),x=X-w/2,y=crab.y-h/2-6,grow=seg(q,0,.2),shut=seg(q,.36,.7);g.save();
    g.beginPath();g.rect(X-(w/2+12)*grow,y-40,(w+24)*grow,h+56);g.clip();g.fillStyle='#1B0F18';g.fillRect(x-12,y-12,w+24,h+24);g.fillStyle='#D9D4C6';g.fillRect(x-8,y-8,w+16,h+16);g.fillStyle='#F6D56A';g.fillRect(x,y,w,h);g.fillStyle='#C99A3A';g.fillRect(x,y+h-34,w,34);g.fillStyle='#E8BE55';for(let i=1;i<5;i++)g.fillRect(x+i*w/5-2,y,4,h-34);g.restore();
    if(shut<1)drawCrab(g);
    if(shut>0){const d=w/2*shut;for(const s of[-1,1]){const l=s<0?x:x+w-d;g.fillStyle='#1B0F18';g.fillRect(l,y,d,h);g.fillStyle='#A9B4BC';g.fillRect(l+(s>0?3:0),y,max(0,d-3),h);if(d>26){g.fillStyle='#CDD6DB';g.fillRect(l+(s<0?d-20:13),y+8,7,h-16)}}}}}};

/* 娃娃機的爪子：open 是張開多少 */
function metal(g,x,y,open){const Y=y-74,e='#3A1830';g.fillStyle=e;g.fillRect(x-3.5,-20,7,Y+20);g.fillStyle='#C9CFDA';g.fillRect(x-1.6,-20,3.2,Y+20);
  for(const s of[-1,0,1]){const o=s*(30+open*26),p=s?[[x+s*8,Y],[x+o*1.05,Y+22],[x+o*1.12,Y+58],[x+o*.62,Y+84],[x+o*.5,Y+77],[x+o*.86,Y+54],[x+o*.8,Y+27],[x+s*3,Y+12]]:[[x-5,Y],[x+5,Y],[x+6,Y+52+open*4],[x,Y+66+open*4],[x-6,Y+52+open*4]];cutOf(g,p,s?'#DCE1EA':'#B4BBC9',e)}
  cutOf(g,[[x-25,Y-4],[x-17,Y-26],[x+17,Y-26],[x+25,Y-4],[x+16,Y+9],[x-16,Y+9]],'#E8608A',e);fillOf(g,moved(disc(5),x,Y-9),'#FFF27A')}
function saucer(g,x,y,a){g.save();g.translate(x,y);g.rotate(a);cutOf(g,[[-27,-6],[-24,-27],[-12,-40],[12,-40],[24,-27],[27,-6]],'#BFE0E6');if(bits.peek)g.drawImage(bits.peek.img,bits.peek.x,bits.peek.y-17,bits.peek.w,bits.peek.h);cutOf(g,disc(68,18,26),'#8E88A6');cutOf(g,moved(disc(58,11,24),0,-5),'#DAD6E2');for(let i=-2;i<3;i++)fillOf(g,moved(disc(4.6,3.6,10),i*21,7-abs(i)*1.6),(i+(calm.matches?0:time*4|0))%2?'#FFD54A':'#E2452F');g.restore()}

/* ---------- 各自的聲音 ---------- */
/* 一個會滑音的單音，不受「關音樂」影響 */
function blip(f,to,at,d,v,type='triangle'){const c=snd.c,t=c.currentTime+.01+at,o=c.createOscillator(),q=c.createBiquadFilter(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);q.type='lowpass';q.frequency.value=2600;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.setValueAtTime(v,t+d*.6);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q);q.connect(g);g.connect(snd.bus);o.start(t);o.stop(t+d+.05)}
function leaveSound(out){if(!exitOf()){digSound();return}if(!snd||muted)return;const X=exitOf(),T=out?X.secs:X.back,now=snd.c.currentTime,at=q=>(out?q:1-q)*T,clack=q=>hit({f:2600,q:3,d:.07,v:.8,at:now+q});
  ({claw(){if(out){blip(150,120,0,at(.2),.03,'square');clack(at(.27));blip(120,170,at(.27),at(.18),.03,'square');blip(620,150,at(.45),.3,.1);hit({type:'lowpass',f:240,d:.16,v:.7,at:now+at(.525)});blip(150,120,at(.6),at(.1),.03,'square');clack(at(.77));blip(120,210,at(.77),at(.23),.035,'square');[0,4,7,12].forEach((n,i)=>blip(523*2**(n/12),523*2**(n/12),at(.8)+i*.09,.16,.05))}else{blip(190,120,0,T*.6,.03,'square');clack(T*.68)}},
    six(){for(let i=0;i<3;i++){const q=at((i+.5)/3);hit({f:1500+i*300,q:1,d:.07,v:.6,at:now+q});blip(i%2?196:165,i%2?196:165,q,.22,.1)}},
    live(){if(out){blip(1400,90,at(.05),T*.45,.06);hit({f:3000,to:400,q:.5,d:T*.4,v:.3})}else{blip(90,1300,T*.44,T*.4,.05);blip(880,880,T*.9,.12,.05)}},
    ball(){for(let i=0;i<3;i++)hit({type:'lowpass',f:150,d:.14,v:.7,at:now+at((i+1)/3)});hit({f:900,to:1400,q:.5,d:3.4,in:.6,v:.42})},
    space(){for(let i=0;i<9;i++)blip(i%2?520:390,i%2?390:520,i*T/9,T/9,.03,'sine');if(out)blip(240,1250,at(.4),T*.34,.045,'sine');else blip(1250,240,T*.26,T*.34,.045,'sine')},
    quilt(){for(let i=0;i<3;i++)hit({f:700+i*160,q:.5,d:.42,in:.16,v:.34,at:now+i*T/4});if(out)blip(330,247,T*.95,.7,.035,'sine')},
    tower(){const d=out?.12:0;blip(784,784,d,.5,.075,'sine');blip(622,622,d+.28,.8,.075,'sine');hit({type:'lowpass',f:420,d:T*.34,in:.2,v:.4,at:now+at(out?.36:.7)});hit({type:'lowpass',f:200,d:.12,v:.8,at:now+at(out?.7:.36)})}})[pal.name]()}
