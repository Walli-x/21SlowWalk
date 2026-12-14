'use strict';
/* ---------- 用照片換顏色的畫面 ----------
   照片只在這台裝置上縮小來看，不會上傳，也不會存下來；存的只有三個顏色。 */
const tintUi=$('tint'),photo=$('photo'),tintNote=$('tintNote'),NOTE='照片只在這台裝置上看，不會上傳';
let swatches=null,proof=null,bookCol=col;     /* bookCol：這次回到開場之前，這本拓印冊的顏色 */

/* 按鈕、桌面這些不在沙灘上的東西，也跟著換 */
function dressPage(){const s=root.style,T=theme('day'),set=(k,v)=>col?s.setProperty(k,v):s.removeProperty(k),q=unhex(T.crab[1]);set('--desk',T.desk);set('--crab',T.crab[1]);set('--btn',hexOf([min(.52,q[0]),q[1],q[2]]));
  /* 變身關：沙灘上的紙籤和兩旁的桌面也跟著變，拓印冊還是原本的紙 */
  const K2=SKINS[pal.name];for(const id of['hint','corner','book','film'])for(const[k,v]of[['--paper',0],['--text',1],['color',1]])K2?$(id).style.setProperty(k,K2.page[v]):$(id).style.removeProperty(k);K2?s.setProperty('--around',K2.desk):s.removeProperty('--around')}
function setColors(c){col=hexes(c);rollP=null;pages.forEach((p,i)=>{if(!p)thumbs[i]=null});dressPage();hand=buildHand();saveBook();goLevel(level);if(tinting())stayUp()}
function openTint(note=NOTE){if(!opening)return;tintNote.textContent=note;photo.hidden=!proof;if(proof)photo.replaceChildren(proof);
  const now=col||BASE,list=swatches||now;idle=0;document.body.classList.add('tinting');if(!tinting()){tintUi.hidden=false;stayUp()}
  ROLES.forEach((role,r)=>{const name=['海','沙','螃蟹'][r];$(role+'Row').replaceChildren(...list.map((c,i)=>{const b=document.createElement('button'),on=c===now[r];b.type='button';b.className='chip';b.style.setProperty('--c',c);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',`${name}用第 ${i+1} 個顏色`);
    b.addEventListener('click',()=>{const n=[...(col||BASE)];n[r]=c;setColors(n);openTint();$(role+'Row').children[i].focus({preventScroll:true})});return b}))})}
/* 面板蓋住下半片沙灘，螃蟹待在上面讓人看得到顏色 */
function tinting(){return!tintUi.hidden}
function stayUp(){ghost.lv=-1;if(phase==='walk'){crab.y=min(crab.y,area().t+14);plant()}}
function closeTint(){if(tinting())ghost.lv=-1;tintUi.hidden=true;document.body.classList.remove('tinting')}

/* 手機的照片很大，縮小再看就夠了 */
async function readPhoto(file){let img,url='';
  try{url=URL.createObjectURL(file);img=new Image();img.src=url;await img.decode()}catch(_){img=await createImageBitmap(file)}
  try{const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;if(!w||!h)throw 0;
    const small=(k,c=document.createElement('canvas'))=>{c.width=max(1,round(w*k));c.height=max(1,round(h*k));const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height);return c};
    const s=small(min(1,84/max(w,h))),d=s.getContext('2d').getImageData(0,0,s.width,s.height).data;return{chips:pickChips(d),print:small(min(1,240/max(w,h)))}}
  finally{if(url)URL.revokeObjectURL(url);if(img.close)img.close()}}
const pickFile=$('photoIn');
pickFile.addEventListener('change',async()=>{const f=pickFile.files[0];pickFile.value='';if(!f||!opening)return;
  try{const r=await readPhoto(f);if(!r.chips)throw 0;if(!opening)return;swatches=r.chips;proof=r.print;setColors(castRoles(swatches));openTint()}catch(_){if(opening)openTint('這張圖打不開，換一張試試')}});
$('tintBtn').addEventListener('click',()=>{if(!opening)return;if(col)openTint();else pickFile.click()});
$('againBtn').addEventListener('click',()=>pickFile.click());
$('plainBtn').addEventListener('click',()=>{swatches=proof=null;setColors(null);closeTint()});
$('keepBtn').addEventListener('click',closeTint);
