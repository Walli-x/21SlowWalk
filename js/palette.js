'use strict';
/* ---------- 換顏色 ----------
   從照片挑出三到四個主色，分給海、沙、螃蟹。不是直接塗上去：原本每一種紙有自己的深淺，
   這裡只把色相和鮮豔程度換過去，再壓到紙染得出來的範圍，所以再亮的照片也不會變成螢光色。 */
let col=null;                           /* 現在這本的 [海, 沙, 螃蟹]；null 是原本的顏色 */
const ROLES=['sea','sand','crab'],BASE=['#3E7C84','#E8DCC0','#B5482F'];
const hexes=c=>Array.isArray(c)&&c.length===3&&c.every(v=>/^#[0-9a-f]{6}$/i.test(v))?c:null;
/* OKLab：深淺和顏色分開算，換色相時才不會忽明忽暗 */
const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),gam=v=>v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055;
function labOf(r,g,b){r=lin(r/255);g=lin(g/255);b=lin(b/255);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
const unhex=h=>labOf(...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
function toRgb([L,a,b]){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]}
/* 螢幕顯示不出來的顏色，慢慢調淡到顯示得出來為止 */
function hexOf(c){let[L,a,b]=c;L=clamp(L,0,1);let q=toRgb([L,a,b]);for(let i=0;i<24&&q.some(v=>v<-.0005||v>1.0005);i++){a*=.92;b*=.92;q=toRgb([L,a,b])}
  return'#'+q.map(v=>round(clamp(gam(clamp(v,0,1)),0,1)*255).toString(16).padStart(2,'0')).join('')}
const far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

/* ---------- 把挑到的顏色染進整套紙 ---------- */
const GROUP={sea:['sea','ink'],sand:['base','sand','core','strip','slit','slitD','wet','damp','mark','paper','rim','desk'],crab:['crab']};
/* ratio：鮮豔程度最多變幾倍；cap：紙最多染到多鮮豔；deep：照片的深淺影響多少 */
const DYE={sea:{ratio:1.7,cap:.105,deep:.35,lo:-.09,hi:.09},sand:{ratio:1.5,cap:.05,deep:.25,lo:-.09,hi:.01},crab:{ratio:1.1,cap:.16,deep:.5,lo:-.12,hi:.1}};
function dyer(role,pick){const o=DYE[role],A=unhex(BASE[ROLES.indexOf(role)]),B=unhex(pick),ca=hypot(A[1],A[2]),cb=hypot(B[1],B[2]),k=clamp(cb/ca,.12,o.ratio),t=atan2(B[2],B[1])-atan2(A[2],A[1]),dL=clamp((B[0]-A[0])*o.deep,o.lo,o.hi);
  return(day,now)=>{const d=unhex(day),n=unhex(now);let a=(d[1]*cos(t)-d[2]*sin(t))*k,b=(d[1]*sin(t)+d[2]*cos(t))*k;const c=hypot(a,b)||1,s=min(1,o.cap/c);
    /* 日出、黃昏、夜裡和白天差多少，換色以後照樣差多少 */
    return hexOf([n[0]+dL*(n[0]>.93?.4:1),a*s+(n[1]-d[1])*.75,b*s+(n[2]-d[2])*.75])}}
const LOOKS=new Map();
function lookFor(c){if(!c)return THEMES;const key=c.join();if(LOOKS.has(key))return LOOKS.get(key);const out={};
  for(const name in THEMES){const T=THEMES[name],N=out[name]={...T};for(const role of ROLES){const dye=dyer(role,c[ROLES.indexOf(role)]);for(const k of GROUP[role])N[k]=Array.isArray(T[k])?T[k].map((v,i)=>dye(THEMES.day[k][i],v)):dye(THEMES.day[k],T[k])}}
  LOOKS.set(key,out);return out}
/* 變身關有自己的整套顏色，不跟照片走 */
const theme=name=>lookFor(col)[name]||SKINS[name];

/* ---------- 從照片挑主色 ---------- */
/* d：縮小後的像素。先把相近的顏色歸成十堆，再挑出佔得多、夠鮮豔、彼此又不像的四個 */
function pickChips(d){const px=[];for(let i=0;i<d.length;i+=4)if(d[i+3]>127)px.push(labOf(d[i],d[i+1],d[i+2]));if(!px.length)return null;
  const mid=[0,1,2].map(j=>px.reduce((s,p)=>s+p[j],0)/px.length),C=[px.reduce((a,p)=>far(p,mid)<far(a,mid)?p:a)];
  const gap=px.map(p=>far(p,C[0]));while(C.length<10){let n=0;for(let i=1;i<px.length;i++)if(gap[i]>gap[n])n=i;if(gap[n]<.03)break;C.push(px[n]);px.forEach((p,i)=>{gap[i]=min(gap[i],far(p,px[n]))})}
  let sum;for(let t=0;t<12;t++){sum=C.map(()=>[0,0,0,0]);for(const p of px){let n=0,b=9;C.forEach((c,i)=>{const q=far(p,c);if(q<b){b=q;n=i}});const s=sum[n];s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[3]++}
    sum.forEach((s,i)=>{if(s[3])C[i]=[s[0]/s[3],s[1]/s[3],s[2]/s[3]]})}
  const all=C.map((c,i)=>({c,w:sum[i][3]/px.length})).filter(o=>o.w>.006),vivid=o=>.35+min(.2,hypot(o.c[1],o.c[2]))*5,out=[];
  while(out.length<4&&all.length){let n=-1,b=0;all.forEach((o,i)=>{const apart=out.length?min(...out.map(q=>far(o.c,q))):.3,v=Math.pow(o.w,.4)*vivid(o)*min(.3,apart);if(apart>.055&&v>b){b=v;n=i}});if(n<0)break;out.push(all.splice(n,1)[0].c)}
  /* 整張都差不多顏色：同一個顏色調深、調淺 */
  for(const dl of[.22,-.22,.36])if(out.length<3)out.push([clamp(out[0][0]+dl*(out[0][0]>.75&&dl>0?-2.4:1),.15,.95),out[0][1],out[0][2]]);
  return out.map(hexOf)}
/* 誰當海、誰當沙、誰當螃蟹：沙要淺而不鮮豔，海偏藍綠，螃蟹要最搶眼 */
function castRoles(chips){const L=chips.map(unhex),ch=c=>hypot(c[1],c[2]),warm=c=>(c[1]*.8+c[2]*.6),
    sea=c=>-warm(c)*5-abs(c[0]-.55)*.5+min(.1,ch(c))*1.5,sand=c=>c[0]*1.5-ch(c)*1.6+min(.05,warm(c))*3,crab=c=>ch(c)*5+warm(c)*2.5-abs(c[0]-.55)*.6;
  let best=[0,1,2],top=-99;for(let a=0;a<L.length;a++)for(let b=0;b<L.length;b++)for(let c=0;c<L.length;c++){if(a===b||b===c||a===c)continue;const v=sea(L[a])+sand(L[b])+crab(L[c]);if(v>top){top=v;best=[a,b,c]}}
  return best.map(i=>chips[i])}
