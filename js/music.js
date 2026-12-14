'use strict';
/* ---------- 背景音樂 ----------
   也是當場合成的，沒有音檔。紙雕沙灘：一分鐘六十幾拍，四個和弦慢慢輪，上面撥幾個五聲音階的音，每一關的旋律不同。
   變身關：一關一首自己的短曲，旋律都是為這裡寫的。預設是開的，按「關音樂」就只剩海聲，會記得。 */
let tunes=true,tune=null;
try{tunes=localStorage.getItem('slow-walk.music')!=='0'}catch(_){}
/* 半音數，從 C4 算起 */
const CHORDS=[[[-7,0,4,9],[-3,0,4,7],[-10,0,5,9],[-12,-1,2,7]],[[-12,0,4,7],[-8,-1,4,7],[-7,0,4,9],[-5,-1,2,7]],[[-3,0,4,7],[-7,0,5,9],[-12,0,4,7],[-5,-1,2,7]]];
const PENTA=[0,2,4,7,9,12,14,16,19];
const pitchOf=n=>261.63*Math.pow(2,n/12);
function note(s,f,t,d,v,type='triangle',soft=2200,rise=.018){const c=s.c,o=c.createOscillator(),q=c.createBiquadFilter(),g=c.createGain();o.type=type;o.frequency.value=f;q.type='lowpass';q.frequency.value=soft;q.Q.value=.3;rise=min(rise,d*.5);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q);q.connect(g);g.connect(s.band);o.start(t);o.stop(t+d+.05)}

/* ---------- 樂器 ----------
   f 頻率、t 時間、d 長度 */
const PLAY={
  toy(s,f,t){note(s,f,t,.22,.026,'square',2600,.004);note(s,f*2,t,.12,.012,'triangle',5000,.004)},
  chip(s,f,t,d){note(s,f,t,max(.09,d*.8),.02,'square',3400,.004)},
  oom(s,f,t){note(s,f,t,.2,.06,'triangle',900,.006)},
  sub(s,f,t,d){note(s,f,t,d*1.1,.07,'sine',500,.01);note(s,f*2,t,d*.8,.028,'triangle',700,.01)},
  bell(s,f,t){note(s,f,t,1.1,.04,'sine',6000,.004);note(s,f*2.76,t,.3,.009,'sine',8000,.003)},
  box(s,f,t){note(s,f,t,2,.046,'sine',6000,.004);note(s,f*4,t,.42,.008,'sine',9000,.003)},
  pluck(s,f,t){note(s,f,t,.5,.036,'triangle',2600,.006)},
  horn(s,f,t,d){for(const k of[.996,1.004])note(s,f*k,t,d*1.12,.021,'sawtooth',1150,.07)},
  pad(s,f,t,d){for(const k of[.995,1.005])note(s,f*k,t,d*1.25,.0085,'sawtooth',800,d*.35)},
  air(s,f,t,d){note(s,f,t,d*1.3,.02,'sine',1400,d*.4)}};
const DRUM={k(s,t){const c=s.c,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(46,t+.11);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.12,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g);g.connect(s.band);o.start(t);o.stop(t+.25);hit({f:1800,d:.02,v:.12,at:t,into:s.band},s)},
  c(s,t){for(const a of[0,.012,.026])hit({f:1500,q:.9,d:a?.11:.03,v:.3,at:t+a,into:s.band},s)},
  h(s,t){hit({type:'highpass',f:7000,d:.035,v:.16,at:t,into:s.band},s)},
  t(s,t){hit({type:'lowpass',f:190,d:.4,v:.48,at:t,into:s.band},s)}};

/* ---------- 一關一首 ----------
   每一格一個字：. 是空拍；0–9、a–z 是從根音往上數的半音（a=10、c=12…）。一串是一小節，四小節或八小節一輪。
   bpm 是速度，div 是一拍切幾格；key 是根音；oct 是這一部往上幾個八度；鼓的 k、c、h、t 是大鼓、拍手、沙沙、咚 */
const SONGS={
  /* 夾娃娃機：遊樂場的叮叮咚咚 */
  claw:{bpm:118,div:4,key:0,parts:[
    {on:'toy',oct:1,p:['0.4.7.4.9.7.4...','2.5.9.5.b.9.7...','0.4.7.c.b.9.7.4.','5.4.2.b.7.......','9.7.4.7.9.c.9...','5.9.c.9.7.5.4...','2.4.5.7.9.b.c.b.','c...7...c.......']},
    {on:'oom',oct:-1,p:['0...7...0...7...','2...9...7...2...','0...7...9...4...','5...7...7...2...','9...4...9...4...','5...0...5...0...','2...9...7...b...','0...7...0.......']},
    {drum:1,p:['k.h.c.h.k.h.c.hh']}]},
  /* 67：一小節六格、一小節七格，輪流來，怎麼打拍子都差一格 */
  six:{bpm:92,div:2,key:-5,parts:[
    {on:'sub',oct:-1,p:['0..0..','0...3.5','0..0..','0..5.31']},
    {on:'bell',oct:1,p:['7.7.a.','7.7.a.c','7.7.5.','3...5.0']},
    {drum:1,p:['k.hc.h','k.hkc.h','k.hc.h','khkhcch']}]},
  /* 我回來了：開台前的暖場 */
  live:{bpm:108,div:4,key:2,parts:[
    {on:'pad',oct:0,len:16,chord:1,p:['9...............','5...............','0...............','7...............'],set:{9:[-3,0,4],5:[-7,0,5],0:[-5,0,4],7:[-5,-1,2]}},
    {on:'pluck',oct:1,p:['0.0.4...7...4.0.','0.0.5...9...5.4.','4.4.7...c...b.7.','7...b.9.7.4.2...']},
    {on:'oom',oct:-2,p:['..9...9...9...9.','..5...5...5...5.','..c...c...c...c.','..7...7...7...7.']},
    {drum:1,p:['k.h.k.h.k.h.k.hh','k.h.k.h.k.h.kch.']}]},
  /* 人浪：看台的鼓聲和拍手，號角一呼一應 */
  ball:{bpm:104,div:2,key:5,parts:[
    {on:'horn',oct:0,p:['0.0.4.7.','9...7...','5.5.4.2.','4.......','0.0.4.7.','c...9...','7.5.4.2.','0.......']},
    {on:'oom',oct:-1,p:['0...7...','5...0...','5...7...','0...7...','0...7...','9...5...','7...2...','0...0...']},
    {drum:1,p:['t...t...','t.c.ccc.','t...t...','t.c.ccc.']}]},
  /* 星際大蟹：很慢、很大、很認真地往前走 */
  space:{bpm:66,div:2,key:-3,parts:[
    {on:'pad',oct:0,len:8,chord:1,p:['0.......','a.......','5.......','7.......'],set:{0:[-12,0,3,7],a:[-14,-2,2,5],5:[-7,0,5,8],7:[-5,-1,2,7]}},
    {on:'horn',oct:0,p:['0...3.2.','5.......','8...7.5.','7.......','c...a.8.','a.......','8.7.5.3.','2.......']},
    {on:'bell',oct:2,p:['......7.','..5.....','.....0..','...2....']},
    {drum:1,p:['t.......','t.....tt']}]},
  /* 裝睡：三拍的音樂盒 */
  quilt:{bpm:84,div:2,key:0,parts:[
    {on:'box',oct:1,p:['4...7.','9.7.4.','5...9.','7.....','4...7.','c.b.9.','7.5.2.','0.....']},
    {on:'air',oct:-1,len:2,p:['0.7.7.','0.9.9.','5.c.c.','7.b.b.','0.7.7.','9.c.c.','7.b.b.','0.7...']}]},
  /* 徒手爬樓：一路往上爬的八位元 */
  tower:{bpm:126,div:4,key:-2,parts:[
    {on:'chip',oct:1,p:['0.3.7.a.c...a...','0.3.7.a.c.f.c...','5.8.c.8.a.8.7...','7.a.e.a.7...2...','0.3.7.a.c...f...','h.f.c.a.c...7...','8.7.5.3.5.7.8.a.','7...b...c.......']},
    {on:'oom',oct:-1,p:['0.0.c.0.0.0.c.0.','0.0.c.0.0.0.c.0.','5.5.h.5.5.5.h.5.','7.7.j.7.7.7.b.7.','0.0.c.0.0.0.c.0.','0.0.c.0.0.0.c.0.','8.8.k.8.a.a.m.a.','7.7.j.7.0.0.0...']},
    {drum:1,p:['k.h.c.h.k.h.c.h.','k.h.c.h.k.k.c.hh']}]}};
const skinAt=lv=>LEVELS[lv].skin||'';
/* 一關一小段動機：八個半拍，重複的時候偶爾換一兩個音 */
function composeFor(lv){const r=rng(lv*53+11);let at=2+r()*3|0;const line=Array.from({length:16},(_,i)=>{if(i%8===0||r()<.42){at=clamp(at+(r()*5|0)-2,0,PENTA.length-1);return at}return-1});
  return{lv,skin:skinAt(lv),song:SONGS[skinAt(lv)],line,set:CHORDS[lv%CHORDS.length],r,i:0,bar:0,t:0,from:0}}
/* 沙灘的慢板：走一格 */
function stroll(s){const{line,set,r,i,t}=tune,half=30/64,chord=set[(i/8|0)%4];
  if(i%8===0){note(s,pitchOf(chord[0]-12),t,half*7.6,.055,'sine',500);chord.slice(1).forEach((n,j)=>note(s,pitchOf(n),t+.03+j*.05,half*7.2,.017,'sine',1200))}
  let n=line[i%16];if(n>=0&&i%32>15&&r()<.3)n=clamp(n+(r()<.5?-1:1),0,PENTA.length-1);
  if(n>=0&&i%64<56){const f=pitchOf(PENTA[n]),d=2.6*(.8+r()*.4),v=.042*(.75+r()*.4),late=t+r()*.02;note(s,f,late,d,v,'triangle',2400);note(s,f*2,late,d*.5,v*.18,'sine',5000)}
  tune.i++;tune.t+=half}
/* 變身關的曲子：走一格 */
function march(s){const{song,bar,i,t}=tune,cell=60/song.bpm/song.div,row=p=>p.p[bar%p.p.length],size=row(song.parts[0]).length;
  for(const p of song.parts){const line=row(p),ch=line[i];if(!ch||ch==='.')continue;if(p.drum){DRUM[ch](s,t);continue}
    let n=1;while(i+n<size&&line[i+n]==='.')n++;const d=cell*(p.len||n),up=song.key+p.oct*12;
    for(const k of p.chord?p.set[ch]:[parseInt(ch,36)])PLAY[p.on](s,pitchOf(k+up),t,d)}
  tune.t+=cell;if(++tune.i>=size){tune.i=0;tune.bar++}}
/* 每一格先排好接下來零點幾秒要響的音 */
function musicTick(s=snd,now=s&&s.c.currentTime,ahead=.35){if(!s)return;if(!s.band){s.band=s.c.createGain();s.band.gain.value=0;s.band.connect(s.bus)}
  const quiet=!tunes||muted;
  if(quiet)tune=null;
  else if(!tune)(tune=composeFor(level)).t=now+.4;
  /* 換主題：舊的先收掉，停一下，新的再開始；一般關之間接著同一拍換旋律 */
  else if(tune.lv!==level&&!film){if(tune.skin!==skinAt(level)){tune=composeFor(level);tune.t=now+.9;tune.from=now+.85}else if(tune.i%8===0){const t=tune.t;tune=composeFor(level);tune.t=t}}
  const gap=quiet||now<tune.from;                                  /* from 以前是換曲子的空檔 */
  s.band.gain.setTargetAtTime(gap?0:film?.75:1,now,gap?.14:.05);if(quiet)return;
  if(tune.t<now-.2)tune.t=now+.1;                                  /* 切到別的分頁再回來 */
  while(tune.t<now+ahead)tune.song?march(s):stroll(s)}
/* 進球：三個往上的音，加一片遠遠的歡呼 */
function cheer(){if(!snd||muted)return;const t=snd.c.currentTime;hit({f:900,to:1500,q:.5,d:2.4,in:.4,v:.5});if(snd.band&&tunes)[0,4,7,12].forEach((n,i)=>note(snd,pitchOf(n+5),t+i*.11,.9,.06))}
const musicBtn=$('musicBtn');
function showTunes(){musicBtn.textContent=tunes?'關音樂':'開音樂'}
musicBtn.addEventListener('click',()=>{tunes=!tunes;try{localStorage.setItem('slow-walk.music',tunes?'1':'0')}catch(_){}showTunes();if(tunes&&muted)soundBtn.click()});
showTunes();
