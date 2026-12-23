'use strict';
/* ---------- 印成 A5 ----------
   走過的每一關都拓在同一張 A5 上：上面是手撕的沙灘，貼著拓印；下面是走了多少，和一句書裡的話。
   版面照著書做：白底、手撕邊的圖。1 毫米是 3 個單位，整張 444 × 630，印出來 300 dpi。 */
const CW=444,CH=630,DPI=[1748,2480],KAI='"Kaiti TC","BiauKaiTC","BiauKai","DFKai-SB","STKaiti","KaiTi","PingFang TC","Noto Serif TC",serif';
const cardBox=$('card'),cardNote=$('cardNote'),printBtn=$('printBtn'),keepCard=$('keepCard'),paperImg=$('paperImg');
let cardJob=0,cardUrl='',cardBlob=null;

/* ---------- 走了多少 ---------- */
function tally(){const got=pages.filter(Boolean),sum=f=>got.reduce((s,r)=>s+f(r),0);
  return{n:got.length,steps:sum(r=>r.p.filter(p=>p[5]!=='tail'&&p[5]!=='pit'&&p[5]!=='groove'&&p[4]!==.3).length),loops:sum(r=>r.m?r.m[0]:0),lifts:sum(r=>r.m?r.m[1]:0),told:got.every(r=>r.m),carry:sum(r=>r.c.length)}}
function tallyText(t){const num=v=>v.toLocaleString('en-US');return[`${t.n} 片沙灘`,`${num(t.steps)} 個腳印`,...(t.told?[t.loops?`繞了 ${t.loops} 個圈`:'一個圈也沒繞',t.lifts?`放手 ${t.lifts} 次`:'一次也沒放手']:[])].join('，')+'。'}
/* 哪些句子適合這個人。挑過的先不挑，同一台裝置上全部輪完才從頭來。
   不同的手機沒辦法互相知道對方拿到哪一句，所以大家用同一疊洗好的句子，看現在幾點來抽：每半秒換下一句，一分鐘內前後走完的人就很難一樣。
   和走法有關的句子，走法對了才會出現；每一句的機會一樣大 */
const SAID='slow-walk.said.v1';
function wordDeck(){const r=rng(2121),d=WORDS.map((w,i)=>i).filter(i=>!WORDS[i][0]);for(let i=d.length-1;i>0;i--){const j=r()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return d}
function pickWord(t){const has={loop:t.loops>1,rest:t.told&&t.lifts/t.n>=4,hold:t.told&&t.lifts/t.n<=1.5,carry:t.carry>2,round:!!pages[1],kid:!!(pages[12]||pages[19]||pages[20]),rock:!!(pages[5]||pages[8]),away:pages.some(p=>p&&p.st),night:!!pages[19],few:t.n<3,many:t.n>9,all:t.n===21};
  let said=[];try{said=JSON.parse(localStorage.getItem(SAID))||[]}catch(_){}
  const fit=WORDS.map((w,i)=>i).filter(i=>!WORDS[i][0]||has[WORDS[i][0]]);let left=fit.filter(i=>!said.includes(i));if(!left.length){said=said.filter(i=>!fit.includes(i));left=fit}
  const own=left.filter(i=>WORDS[i][0]),any=left.filter(i=>!WORDS[i][0]);let i;
  if(own.length&&(!any.length||Math.random()*left.length<own.length))i=own[Math.random()*own.length|0];
  else{const deck=wordDeck();let at=Math.floor(Date.now()/500)%deck.length;while(!any.includes(deck[at]))at=(at+1)%deck.length;i=deck[at]}
  try{localStorage.setItem(SAID,JSON.stringify([...said,i]))}catch(_){}return i}
/* 一本拓印冊配一句話；又多走了幾關，才會換一句 */
function wordFor(t){if(!quote||quote.n!==t.n||!WORDS[quote.i]){quote={i:pickWord(t),n:t.n};saveBook()}return WORDS[quote.i]}

/* ---------- 畫 ---------- */
/* 手撕的直邊：大的起伏加細的毛邊 */
function rip(a,b,r,amp){const L=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,out=[],f=r()*9,p=r()*.02+.03;let n=0;for(let s=0;s<L;s+=1.4+r()*2.4){n=n*.6+(r()-.5)*amp;const d=n+sin(s*p+f)*amp*.9+sin(s*p*2.7+f*2)*amp*.5;out.push([a[0]+(b[0]-a[0])*s/L+nx*d,a[1]+(b[1]-a[1])*s/L+ny*d])}return out}
const ripBox=(x0,y0,x1,y1,seed,amp)=>{const r=rng(seed);return[...rip([x0,y0],[x1,y0],r,amp),...rip([x1,y0],[x1,y1],r,amp),...rip([x1,y1],[x0,y1],r,amp),...rip([x0,y1],[x0,y0],r,amp)]};
/* 幾張拓印怎麼排才最大；每一排的張數盡量一樣 */
function cardGrid(list,x,y,w,h,gap){const n=list.length,ratio=list.reduce((s,r)=>s+r.h/r.w,0)/n;let best=null;for(let c=1;c<=n;c++){const rows=ceil(n/c),cw=min((w-gap*(c-1))/c,((h-gap*(rows-1))/rows)/ratio);if(!best||cw>best.cw)best={rows,cw}}
  const{rows,cw}=best,ch=cw*ratio,out=[],top=y+(h-rows*ch-gap*(rows-1))/2;let i=0;for(let j=0;j<rows;j++){const m=floorTo(n/rows,1)+(j<n%rows?1:0),left=x+(w-m*cw-gap*(m-1))/2;for(let q=0;q<m;q++,i++)out.push({rec:list[i],x:left+q*(cw+gap)+cw/2,y:top+j*(ch+gap)+ch/2,w:cw,h:ch})}return out}
/* 斷行：一行放不下，先找最靠近中間的標點斷開；還是放不下才一個字一個字斷，標點不放在一行的開頭 */
function wrapText(g,text,w){const out=[];const parts=text.split('\n').flatMap(p=>{if(g.measureText(p).width<=w)return[p];let at=0;for(let i=1;i<p.length-1;i++)if('，。？！；：'.includes(p[i-1])&&!'」』'.includes(p[i])&&abs(i-p.length/2)<abs(at-p.length/2))at=i;return at?[p.slice(0,at),p.slice(at)]:[p]});
  for(const part of parts){let s='';for(const c of part){if(s&&g.measureText(s+c).width>w&&!'，。、；：？！」』）…'.includes(c)){out.push(s);s=''}s+=c}out.push(s)}return out}
/* 借用全域的紙色和解析度，畫完就還回去 */
function onCard(k,fn){const keep=[pal,K];pal=theme('day');K=k;try{return fn(pal)}finally{[pal,K]=keep}}
function cardBeach(g,k,seed){onCard(k,T=>{const x0=26,y0=26,x1=CW-26,y1=476,outer=ripBox(x0,y0,x1,y1,seed,3.4),inner=ripBox(x0+3.4,y0+3.4,x1-3.4,y1-3.4,seed+1,3);
  g.save();g.shadowColor='rgba(58,42,20,.34)';g.shadowBlur=5*k;g.shadowOffsetX=1*k;g.shadowOffsetY=2.2*k;g.fillStyle='#FBF7EC';trace(g,outer);g.closePath();g.fill();g.restore();
  const b=layer(CW,CH,k);b.fillStyle=T.sand;trace(b,inner);b.closePath();b.fill();rollGrain(b,0,CW,0,CH,.8,0);b.globalCompositeOperation='source-atop';
  /* 沙紋 */
  const r=rng(seed+5);for(let i=0;i<9;i++){const x=40+r()*300,y=124+i*38+r()*14,l=40+r()*60;ripple(b,{k:i%2?'slit':'strip',x,w:2.4+r()*1.6,p:[[0,0],[l*.3,-3+r()*3],[l*.65,2],[l,-2+r()*4]]},y,r)}
  /* 海：四張手撕的紙，最底下先露出一條濕沙 */
  const strip=(sd,y,amp,c,rim)=>{const q=rng(sd),p=[];for(let x=-20,s=q()<.5?1:-1;x<CW+60;x+=30+q()*44){p.push([x,y+s*amp*(.35+q()*.65)]);s=-s}const e=tear(curve(p,4),q,2),t=layer(CW,CH,k),fill=(z,col)=>{t.fillStyle=col;trace(t,[[-30,-9],...z,[CW+30,-9]]);t.closePath();t.fill()};
    fill(e,rim);fill(e.map(v=>[v[0],v[1]-2.4-1.1*sin(v[0]/21+sd)]),c);rollGrain(t,0,CW,0,CH,.8,sd);b.save();b.shadowColor='rgba(58,42,20,.36)';b.shadowBlur=4*k;b.shadowOffsetX=1.2*k;b.shadowOffsetY=3*k;b.drawImage(t.canvas,0,0,CW,CH);b.restore();t.canvas.width=0};
  strip(seed+11,110,6,T.base,T.core);strip(seed+12,99,8,T.sea[0],T.rim);strip(seed+13,83,9,T.sea[2],T.rim);strip(seed+14,63,8,T.sea[3],T.rim);strip(seed+15,45,6,T.sea[4],T.rim);
  g.drawImage(b.canvas,0,0,CW,CH);b.canvas.width=0;
  /* 題名 */
  const t=piece([[-45,-17],[-8,-18.4],[44,-16.6],[45.6,1],[44,17],[4,18.2],[-44,16.8],[-46,-2]],T.paper,{seed:78,raw:1,pure:1});g.save();g.translate(86,58);put(g,t,0,0,-.035,1,1.6,3,.34);put(g,t,0,0,-.035);g.rotate(-.035);g.fillStyle='#5A4726';g.textAlign='center';g.textBaseline='middle';g.font=`700 23px ${FACE}`;g.fillText('慢 慢 走',0,1);g.restore()})}
function cardRub(g,k,c,i){onCard(k,()=>{const s=min(c.w/c.rec.w,c.h/c.rec.h),m=rng(c.rec.seed+i),img=inkSheet(c.rec,k*s);g.save();g.translate(c.x+(m()-.5)*2,c.y+(m()-.5)*2);g.rotate((m()-.5)*.045);g.scale(s,s);g.drawImage(img,-c.rec.w/2-PAD,-c.rec.h/2-PAD,c.rec.w+PAD*2,c.rec.h+PAD*2);g.restore();img.width=0})}
function cardWalk(g,k,seed){onCard(k,()=>{/* 底下那排足跡，和走到這裡的螃蟹 */
  const r=rng(seed+31),way=x=>448+sin(x/47+seed)*3.4;for(let x=46;x<352;x+=8.4)for(const s of[-1,1])press(g,{x:x+r()*2.4+(s>0?3.4:0),y:way(x)+s*5.4+(r()-.5)*1.8,a:(r()-.5)*.5,f:s,k:.95,kind:['twin','twin','fork','dash','twin','broken'][r()*6|0],seed:r()*1e6|0,s:.54});
  const was=[dug,carried,level,P];dug=0;carried=[];level=0;P=buildCrab();g.save();g.translate(378,way(378)-3);g.scale(.46,.46);withPose(rollCrab(0,0),()=>drawCrab(g));g.restore();[dug,carried,level,P]=was})}
function cardText(g,t,[,from,text]){const ink='#3A4650',L=CW/2;g.textBaseline='alphabetic';g.textAlign='center';
  g.fillStyle='#A8432B';g.font=`400 12px ${KAI}`;g.fillText(tallyText(t),L,503);
  const size=text.length>38?16:18;g.fillStyle=ink;g.font=`400 ${size}px ${KAI}`;const lines=wrapText(g,text,360),lh=size*1.5,top=549-(lines.length-1)*lh/2+(lines.length>2?2:0);lines.forEach((s,i)=>g.fillText(s,L,top+i*lh));
  g.font=`400 10px ${KAI}`;g.fillStyle='#3F7C99';g.fillText(from?`《潮水沒有帶走的》${from}`:'慢慢走',L,592);
  const d=new Date();g.fillStyle='#7C8288';g.font=`400 8.5px ${FACE}`;g.textAlign='left';g.fillText(`${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`,28,608);g.textAlign='right';g.fillText('walli-x.github.io/21SlowWalk',CW-28,608)}
/* JPEG 寫上 300 dpi，別的軟體打開才知道這是 148 × 210 毫米 */
async function dpiOf(blob){const b=new Uint8Array(await blob.arrayBuffer());if(b[6]===74&&b[7]===70&&b[8]===73&&b[9]===70){b[13]=1;b[14]=b[16]=1;b[15]=b[17]=44}return new Blob([b],{type:'image/jpeg'})}
async function makeCard(tell=()=>{},alive=()=>true){const list=pages.filter(Boolean),t=tally(),k=DPI[0]/CW,c=document.createElement('canvas'),seed=list[0].seed%900+list.length;[c.width,c.height]=DPI;const g=c.getContext('2d'),rest=()=>new Promise(r=>setTimeout(r,0));
  g.fillStyle='#FFFFFF';g.fillRect(0,0,...DPI);g.setTransform(k,0,0,k,0,0);cardBeach(g,k,seed);
  const cells=cardGrid(list,42,122,CW-84,300,list.length>9?7:10);for(let i=0;i<cells.length;i++){await rest();if(!alive())return null;tell(i+1,cells.length);cardRub(g,k,cells[i],i)}
  await rest();if(!alive())return null;cardWalk(g,k,seed);cardText(g,t,wordFor(t));const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.93));c.width=0;return blob&&dpiOf(blob)}

/* ---------- 打開來看、列印、存 ---------- */
async function openCard(){view('card');clearTimeout(filling);const job=++cardJob,n=pages.filter(Boolean).length;$('title').textContent='我的 A5';$('rule').textContent=n?n===21?'二十一片沙灘，都在這一張紙上':`走過的 ${n} 關，都在這一張紙上`:'走完一關，就能印出來';
  printBtn.disabled=keepCard.disabled=true;cardBox.replaceChildren();cardNote.textContent='';dropCard();if(!n)return;cardNote.textContent='正在拓印';
  try{const blob=await makeCard((i,m)=>{if(job===cardJob)cardNote.textContent=`正在拓印 ${i} / ${m}`},()=>job===cardJob);if(job!==cardJob||!blob)return;
    cardBlob=blob;cardUrl=URL.createObjectURL(blob);const im=new Image();im.alt=`A5 拓印：${tallyText(tally())}${WORDS[quote.i][2].replace('\n','')}`;im.src=paperImg.src=cardUrl;await Promise.all([im.decode(),paperImg.decode()]).catch(()=>{});if(job!==cardJob)return;cardBox.replaceChildren(im);
    if(!calm.matches&&im.animate)im.animate([{transform:'translateY(-28px) rotate(-1.4deg)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'ease-out'});paperSound(.8);
    cardNote.textContent='';printBtn.disabled=keepCard.disabled=false}
  catch(_){if(job===cardJob)cardNote.textContent='這台裝置畫不出來，換一台再試一次'}}
function dropCard(){if(cardUrl)URL.revokeObjectURL(cardUrl);cardUrl='';cardBlob=null;paperImg.removeAttribute('src')}
function closeCard(){cardJob++;cardBox.replaceChildren();dropCard()}
/* 有些 App 裡面的瀏覽器按了列印沒有反應，要告訴人家改用存的 */
let printed=false;addEventListener('beforeprint',()=>{printed=true});
printBtn.addEventListener('click',()=>{if(!cardUrl)return;printed=false;try{print()}catch(_){}setTimeout(()=>{if(!printed&&cardUrl)cardNote.textContent='這裡不能直接列印，請先存圖片'},1500)});
printBtn.parentNode.hidden=typeof print!=='function'||!!(window.claude&&window.claude.use);
/* 手機用系統的分享：可以存進相簿、傳給別人，也可以從那裡列印；電腦直接下載 */
keepCard.addEventListener('click',async()=>{if(!cardBlob)return;cardNote.textContent='';const name='慢慢走-A5.jpg',file=new File([cardBlob],name,{type:'image/jpeg'}),hold='長按上面的圖，就能存起來';
  if(window.claude&&window.claude.use){const d=await getSaver();if(!d){cardNote.textContent=hold;return}try{await d.save({filename:name,data:cardBlob});cardNote.textContent='圖片存好了'}catch(e){cardNote.textContent=e&&e.code==='declined'?'這次沒有存，想存再按一次':hold}return}
  if(matchMedia('(pointer:coarse)').matches){if(navigator.canShare&&navigator.canShare({files:[file]}))try{await navigator.share({files:[file]});return}catch(e){if(e&&e.name==='AbortError')return}cardNote.textContent=hold;return}
  const a=document.createElement('a');a.href=cardUrl;a.download=name;a.click();cardNote.textContent='圖片存好了'});
$('cardBtn').addEventListener('click',()=>{paperSound(.7);openCard()});
