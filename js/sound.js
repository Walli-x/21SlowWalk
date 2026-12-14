'use strict';
/* ---------- 聲音 ----------
   全部用 WebAudio 合成。底子是一段八秒的雜訊，濾成不同的頻率就變成海浪、潮水、雨、風、腳步和紙。
   瀏覽器規定要先碰一下才能出聲，所以第一次點擊才開始。 */
let AC=null,snd=null,muted=false,sndT=0,lastSea=0,lastStep=0;
try{muted=localStorage.getItem('slow-walk.mute')==='1'}catch(_){}
/* 粉紅雜訊，頭尾接起來聽不出接縫 */
function noiseBuffer(c){const rate=c.sampleRate,n=rate*8|0,m=rate*.6|0,buf=c.createBuffer(2,n,rate);
  for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch),r=rng(77+ch),x=new Float32Array(n+m);let a=0,b=0,e=0;for(let i=0;i<n+m;i++){const w=r()*2-1;a=.99765*a+w*.099046;b=.963*b+w*.2965164;e=.57*e+w*1.0526913;x[i]=(a+b+e+w*.1848)*.16}
    for(let i=0;i<n;i++)d[i]=i<m?x[i]*Math.sqrt(i/m)+x[n+i]*Math.sqrt(1-i/m):x[i]}return buf}
function buildSound(c){const buf=noiseBuffer(c),out=c.createGain(),muffle=c.createBiquadFilter(),safe=c.createDynamicsCompressor();muffle.type='lowpass';muffle.frequency.value=14000;muffle.Q.value=.3;out.gain.value=0;out.connect(muffle);muffle.connect(safe);safe.connect(c.destination);
  const band=(type,f,q,from,rate=1)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b);b.connect(g);g.connect(out);s.start(0,from);return{f:b.frequency,g:g.gain}};
  return{c,buf,out:out.gain,bus:out,muffle:muffle.frequency,deep:band('lowpass',480,.3,0,.8),wash:band('bandpass',1100,.5,3),tide:band('bandpass',700,.6,5,.9),rain:band('highpass',4200,.4,1),wind:band('bandpass',420,1.4,6,.7)}}
/* 一下短短的聲音：腳步、拍墨、紙 */
function hit(o,s=snd){if(!s)return;const c=s.c,t=(o.at??c.currentTime)+.005,src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=s.buf;src.playbackRate.value=o.rate||1;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+o.d);f.Q.value=o.q||.8;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v,t+(o.in||.004));g.gain.exponentialRampToValueAtTime(.0001,t+o.d);src.connect(f);f.connect(g);let end=g;if(c.createStereoPanner&&o.pan){const p=c.createStereoPanner();p.pan.value=clamp(o.pan,-.7,.7);g.connect(p);end=p}end.connect(o.into||s.bus);src.start(t,Math.random()*7);src.stop(t+o.d+.05)}
/* 踩進水窪的一小聲：短短往下滑的音 */
function plip(v,pan,s=snd){if(!s)return;const c=s.c,t=c.currentTime+.005,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(520+Math.random()*160,t);o.frequency.exponentialRampToValueAtTime(240,t+.07);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.1);o.connect(g);g.connect(s.bus);o.start(t);o.stop(t+.12)}
/* 腳尖落地。不同的地面，聲音不一樣 */
function footfall(x,on){if(!snd||muted||film||!viewer.hidden)return;const t=snd.c.currentTime;if(t-lastStep<.035)return;lastStep=t;const pan=(x/UW-.5)*1.1,k=unit===1?1:.45,j=.8+Math.random()*.4;
  if(on==='pool'){plip(.05*k*j,pan);hit({f:1500*j,d:.07,v:.2*k,pan});return}
  if(on==='rock'){hit({f:4200*j,q:2.5,d:.028,v:1.1*k,pan});return}
  if(on==='kelp'){hit({f:900*j,d:.1,in:.02,v:.24*k,pan});return}
  hit({f:(unit===1?2100:3200)*j,d:on==='bar'?.085:.05,v:(on==='bar'?.46:.4)*k,pan});hit({type:'lowpass',f:260,d:.045,v:.2*k,pan})}
const paperSound=v=>hit({f:2600,to:1300,q:.5,d:.2,in:.05,v:.34*v});
const digSound=()=>{if(snd)for(let i=0;i<7;i++)hit({f:1300+Math.random()*700,q:.6,d:.16,in:.05,v:.3,at:snd.c.currentTime+i*.21,pan:(i%2?.3:-.3)})};
const patSound=()=>{hit({type:'lowpass',f:190,d:.1,v:.28});hit({f:900,d:.05,v:.2})};
/* 每一格把音量慢慢推到現在該有的樣子 */
function soundMix(dt,s=snd){sndT+=dt;const live=viewer.hidden&&!film,L=LEVELS[level],v=live&&dt?abs(water.a-lastSea)/dt:0;lastSea=water.a;
  const breath=sin(sndT*.8)*.5+.5,slow=sin(sndT*.19+1)*.5+.5,cover=live?clamp(water.a/fullTide,0,1):0;
  return{deep:.032+.018*slow+.03*cover,wash:.03+.065*breath*(.5+.5*slow),tide:min(.28,v/90*.2),tideF:500+900*min(1,v/90),rain:live&&L.rain?.085:0,wind:live&&L.wind?.16+.14*sin(sndT*.7)*sin(sndT*.23):0,muffle:live&&dug>.9&&!exitOf()&&flooded(crab.x,crab.y)?1500:14000,out:muted?0:opening?.9:viewer.hidden?1.7:.8}}
function soundTick(dt){if(!snd||dt<=0)return;const m=soundMix(dt),t=snd.c.currentTime,to=(p,v,k)=>p.setTargetAtTime(v,t,k);
  musicTick();
  for(const k of['deep','wash','rain','wind'])to(snd[k].g,m[k],.4);to(snd.tide.g,m.tide,.25);to(snd.tide.f,m.tideF,.3);to(snd.muffle,m.muffle,.5);to(snd.out,m.out,muted?.08:.5)}
/* 第一次碰到畫面才開始；iPhone 要等手指放開才算數，所以按下和放開都試 */
function startSound(){if(muted)return;try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();snd=buildSound(AC)}if(AC.state!=='running'&&!document.hidden)AC.resume().catch(()=>{})}catch(_){snd=null}}
for(const t of['pointerdown','pointerup','click','keydown'])addEventListener(t,startSound,true);
const soundBtn=$('soundBtn');
function showMute(){soundBtn.textContent=muted?'開聲音':'靜音'}
soundBtn.addEventListener('click',()=>{muted=!muted;try{localStorage.setItem('slow-walk.mute',muted?'1':'0')}catch(_){}showMute();if(muted){if(snd)snd.out.setTargetAtTime(0,snd.c.currentTime,.06)}else startSound()});
showMute();
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend().catch(()=>{}):muted||AC.resume().catch(()=>{})});
