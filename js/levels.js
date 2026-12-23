'use strict';
/* ---------- 二十一關 ----------
   每一關只加一條新規則（rule），前面出現過的東西會再回來搭配。
   x 是 0 到 390，f 是在沙灘上的高低（0 靠海，1 最下面）。螃蟹能走的範圍大約是 x 74 到 316、f .18 到 .82。 */
const LEVELS=[
  {name:'退潮',rule:'按住沙灘，牽著螃蟹慢慢走',walk:26,set:[['weed',62,.125,-.12],['shell',338,.27,.42],['clam',296,.315,-.5],['star',40,.5,.3],['twig',330,.8,-.2],['clam',366,.6,.9],['pebbles',48,.825],['chips',232,.9]]},
  {name:'大貝殼',rule:'有東西擋路，螃蟹會自己繞過去',walk:26,set:[['bigshell',200,.5,-.3],['star',350,.3,.8],['weed',318,.1,.2],['pebbles',44,.3],['twig',60,.88,.25],['clam',362,.72,.4],['chips',300,.91]]},
  {name:'夾娃娃機',rule:'走過去碰一下，就把娃娃揹到背上',walk:28,skin:'claw',set:[['pick',112,.34],['pick',282,.5],['pick',128,.74],['weed',330,.12,-.3],['shell',48,.2,-.4],['twig',346,.86,.5],['star',352,.64,-.2],['chips',60,.9]]},
  {name:'水窪',rule:'踩過水，接下來幾步的腳印會比較深',walk:28,set:[['pool',218,.5,74,42],['pick',100,.72],['pick',318,.76],['pebbles',46,.36],['shell',344,.2,.5],['weed',70,.1,.1],['clam',352,.62,-.4],['twig',80,.92,-.1]]},
  {name:'小浪',rule:'中途會先來一道小浪，收走上面的腳印',walk:30,waves:[.45],set:[['bigshell',128,.62,.5],['pick',292,.72],['star',350,.36,.1],['weed',60,.13,-.3],['chips',330,.56],['pebbles',318,.9],['clam',40,.4,.6]]},
  {name:'67',rule:'沒有人知道是什麼意思，只有黑石頭踩不出來',walk:28,skin:'six',set:[['rock',208,.52,82,50],['pick',96,.3],['pick',96,.78],['weed',334,.12,.4],['star',356,.8,.5],['shell',42,.55,-.7],['chips',180,.91]]},
  {name:'軟沙',rule:'沙洲又鬆又軟，走得慢，腳印比較重',walk:30,set:[['bar',190,.56,118,66],['pick',190,.55],['shell',346,.18,.2],['weed',56,.1,-.1],['pebbles',350,.88],['clam',36,.82,.3],['twig',54,.3,-.5]]},
  {name:'我回來了',rule:'彈幕一直飄過去，也會慢慢吹淡舊的腳印',walk:28,wind:1,skin:'live',set:[['pool',130,.36,56,32],['bigshell',270,.64,.2],['pick',110,.78],['weed',330,.13,.2],['twig',52,.6,.9],['star',350,.36,-.4],['chips',70,.92]]},
  {name:'日出',rule:'天亮了，整片海灘換一種紙的顏色',walk:28,theme:'dawn',set:[['rock',124,.6,62,40],['pick',276,.34],['pick',292,.74],['shell',44,.22,-.3],['weed',320,.11,-.2],['star',354,.54,.6],['pebbles',56,.9]]},
  {name:'人浪',rule:'球可以推著走，推進下面的球門看看',walk:30,theme:'dawn',skin:'ball',set:[['stone',196,.56],['stone',120,.4],['weed',64,.1,.2],['shell',342,.24,.6],['twig',332,.86,-.4],['clam',42,.7,-.2],['chips',350,.6]]},
  {name:'海藻',rule:'踩上海藻會滑一下，停不太住',walk:28,set:[['kelp',196,.44,100,34],['kelp',214,.76,72,26],['pick',100,.62],['pick',310,.6],['star',42,.3,.4],['shell',352,.2,.1],['pebbles',44,.9]]},
  {name:'大退潮',rule:'海退得更遠，露出平常看不到的沙地',walk:30,low:76,set:[['pool',112,.16,54,28],['star',206,.04,.5],['shell',314,.1,-.2],['stone',236,.5],['pick',286,.24],['pick',120,.7],['weed',52,.42,-.8],['twig',336,.8,.2],['clam',356,.5,.5]]},
  {name:'小螃蟹',rule:'後面跟來一隻小的，也會留下小腳印',walk:30,kid:1,set:[['bigshell',214,.6,.6],['pick',102,.4],['weed',328,.12,.1],['star',40,.66,.2],['pebbles',346,.38],['chips',318,.9],['twig',70,.93,.1]]},
  {name:'星際大蟹',rule:'隕石坑裡有鄰居，走近就縮回去',walk:28,skin:'space',set:[['hole',112,.34],['hole',284,.42],['hole',196,.64],['hole',104,.82],['hole',312,.76],['shell',346,.18,.4],['weed',58,.1,-.2],['clam',36,.56,.8],['chips',352,.6]]},
  {name:'黃昏',rule:'太陽低了，影子比螃蟹還長',walk:28,theme:'dusk',long:1,set:[['bigshell',126,.5,-.2],['stone',248,.66],['pick',282,.36],['twig',330,.84,-.3],['star',350,.22,.3],['weed',60,.1,.1],['pebbles',48,.8]]},
  {name:'裝睡',rule:'拖鞋飛過來，螃蟹會先裝睡不動',walk:30,theme:'dusk',skin:'quilt',birds:[.22,.62],set:[['bar',206,.5,104,52],['pick',116,.76],['pick',300,.8],['shell',44,.24,-.5],['weed',324,.1,-.2],['clam',350,.66,.3],['chips',52,.9]]},
  {name:'下雨',rule:'雨點在沙上打出小坑，蓋住一些腳印',walk:28,theme:'rain',rain:1,set:[['pool',268,.4,60,34],['kelp',136,.64,70,26],['pick',296,.72],['star',42,.34,.1],['shell',346,.2,.3],['twig',70,.9,.3],['pebbles',340,.9]]},
  {name:'徒手爬樓',rule:'雲一階一階壓下來，能爬的牆越來越少',walk:30,theme:'rain',skin:'tower',creep:.3,set:[['rock',260,.72,56,36],['pick',120,.42],['pick',130,.8],['hole',300,.4],['weed',64,.12,-.3],['shell',350,.2,.2],['clam',38,.66,.4]]},
  {name:'寄居蟹',rule:'另一個趕路的人，牠的腳印會和你的交錯',walk:30,theme:'dusk',hermit:1,set:[['bigshell',240,.42,.1],['hole',108,.66],['pick',300,.78],['star',350,.2,-.3],['weed',58,.11,.2],['twig',338,.6,1.1],['pebbles',48,.88]]},
  {name:'夜裡',rule:'天黑了，腳印變成亮的，拓印也深淺相反',walk:30,theme:'night',kid:1,set:[['pool',150,.4,62,34],['rock',268,.66,54,36],['pick',104,.72],['shell',344,.2,.4],['weed',56,.1,-.1],['star',350,.42,.2],['chips',70,.9]]},
  {name:'走過的路',rule:'前面走過的腳印，淡淡地都還在',walk:30,theme:'dawn',echo:1,kid:1,set:[['pick',196,.5],['weed',62,.125,-.12],['shell',338,.27,.42],['star',40,.5,.3],['twig',330,.8,-.2],['clam',366,.6,.9],['pebbles',48,.825],['chips',232,.9]]}];

/* 縮時用的短說法：這一關多了什麼 */
['牽著螃蟹慢慢走','會擋路的貝殼','揹得走的娃娃','會弄濕腳的水窪','中途來的小浪','沒人懂的 6 和 7','走得慢的軟沙','吹淡腳印的彈幕','日出的紙色','推得動的足球','踩了會滑的海藻','退得更遠的海','跟在後面的小螃蟹','會躲起來的外星人','拉得長長的影子','飛過去的拖鞋','打出小坑的雨','一階一階的雲','趕路的寄居蟹','深淺相反的夜晚','前面走過的路'].forEach((t,i)=>{LEVELS[i].add=t});

/* ---------- 一天裡的紙色 ----------
   mark：刻痕的深邊、底、受光邊、拖痕；tint：小東西和螃蟹跟著天色變一點 */
const THEMES={
  day:{base:'#D9C9A2',sand:'#E8DCC0',core:'#F5EEDC',strip:'#D9CAA4',slit:'#D3C39C',slitD:'#AF9C6E',wet:['#D5C59C','#EBE1C6'],damp:'#8A6A38',sea:['#C3DDD5','#86B9B7','#3E7C84','#6AA0A3','#A9C8C6'],rim:'#F8F5EA',mark:['#8D784E','#B9A77E','#F8F1DF','#BDAB80'],tint:[1,1,1],ink:'#2C5660',paper:'#F6F0E1'},
  dawn:{base:'#DEC4A8',sand:'#EFDCC8',core:'#FAF0E2',strip:'#E0C6AC',slit:'#D8BDA0',slitD:'#B08F70',wet:['#D9BFA6','#F0DECB'],damp:'#8C5F40',sea:['#DDD9CF','#A3BDB9','#4B7F87','#84A9A7','#E3C4B1'],rim:'#FBF4EA',mark:['#946F50','#C2A083','#FBF1E4','#C7A78B'],tint:[1,.97,.94],ink:'#5A4C66',paper:'#F8EEE2'},
  dusk:{base:'#D0A97A',sand:'#E6C79C',core:'#F6E2C2',strip:'#D4AE80',slit:'#C99F6E',slitD:'#9A7044',wet:['#C79D70','#E4C59B'],damp:'#6E4226',sea:['#CDBFA4','#7F9A96','#35606B','#6E8886','#D89A6C'],rim:'#F9E9CF',mark:['#835F36','#B0834F','#FBE9CB','#B78D5C'],tint:[.98,.9,.82],ink:'#4B3B4F',paper:'#F7E8CF'},
  rain:{base:'#BDB7A2',sand:'#D3CEBD',core:'#E9E5D7',strip:'#BFB9A3',slit:'#B7B199',slitD:'#8C866F',wet:['#B5AE97','#D4CEBA'],damp:'#4F4A3A',sea:['#BFCFCB','#86A3A3','#40666E','#6C8B8E','#9DB0B0'],rim:'#EEEDE4',mark:['#736B54','#A0977C','#ECE8DA','#A69E85'],tint:[.9,.92,.93],ink:'#35505A',paper:'#EEEBDF'},
  night:{base:'#667080',sand:'#7A8493',core:'#A4ACB7',strip:'#6C7687',slit:'#647082',slitD:'#454E5F',wet:['#606A7C','#8992A0'],damp:'#27324A',sea:['#7C98A4','#4C707D','#1F434F','#2F5663','#3F6472'],rim:'#C6CDD2',mark:['#4A5364','#CDD1D4','#DDE0E2','#ABB2BB'],tint:[.7,.73,.84],ink:'#D9D5C3',paper:'#26353F',night:true}};
/* crab：深、主色、中間、背上那片；desk：沙灘以外的桌面 */
for(const k in THEMES)Object.assign(THEMES[k],{name:k,crab:['#983A26','#B5482F','#A7412B','#9F3E29'],desk:'#CDBD97'});
pal=THEMES.day;
const themeOf=lv=>LEVELS[lv].skin||LEVELS[lv].theme||'day';
/* 同一組沙紋，每一關左右翻、上下挪，才不會每張都一樣 */
function ripplesFor(lv){return lv?RIPPLES.map(o=>{const f=.1+(o.f-.1+lv*.131)%.7;if(!(lv%2))return{...o,f};return{...o,f,x:UW-o.x,p:o.p.map(q=>[-q[0],q[1]]).reverse()}}):RIPPLES}

/* ---------- 換關 ----------
   下一關的沙灘在拓印完、畫面靜止時分幾次剪好，等水蓋滿再換上去 */
let level=0,nextLevel=0,jobs=[],ready=null,shot=null,fade=0;
function sceneJobs(lv){const n={lv,pal:theme(themeOf(lv))},list=[()=>{n.ground=inScene(n,()=>buildGround(lv))}];
  if(n.pal!==pal){n.sea=[];n.newLook=true;for(let i=0;i<5;i++)list.push(()=>{n.sea[i]=inScene(n,()=>buildSheet(i))});list.push(()=>{n.wetSand=inScene(n,buildWetSand)},()=>{n.P=inScene(n,buildCrab)},()=>{n.bits=inScene(n,buildBits)})}
  list.push(()=>{ready=n});return list}
/* 借用一下全域的場景變數，剪好就還回去 */
function inScene(n,fn){const keep=[pal,props,outlines,blocks,zones,things];pal=n.pal;if(n.s)[props,outlines,blocks,zones,things]=n.s;else[props,outlines,blocks,zones,things]=[[],[],[],[],[]];
  try{return fn()}finally{if(!n.s)n.s=[props,outlines,blocks,zones,things];[pal,props,outlines,blocks,zones,things]=keep}}
function swapScene(){while(jobs.length)jobs.shift()();const n=ready;ready=null;if(!n)return;
  shot=layer(UW,UH);shot.setTransform(1,0,0,1,0,0);shot.drawImage(cv,0,0);fade=1;       /* 舊畫面慢慢淡掉 */
  ground.width=0;ground=n.ground;[props,outlines,blocks,zones,things]=n.s;pal=n.pal;dressPage();
  if(n.newLook){for(const s of sea)s.img.width=0;sea=n.sea;wetSand=n.wetSand;P=n.P;bits=n.bits}
  level=n.lv;wipeMarks();startLevel()}
function startLevel(){const L=LEVELS[level];steps=loops=lifts=0;way=[];carried=[];wetFeet=0;scared=0;bird=null;rainClock=0;scraps=[];since=0;walker=null;echoes=[];
  if(L.kid&&!(dug&&kid.on))placeKid();kid.on=!!L.kid;if(L.hermit)walker={x:-24,y:0,u:0,step:0};
  if(L.echo){const r=rng(2121);for(const rec of pages.slice(0,20)){if(!rec)continue;const all=rec.p.filter(p=>p[5]!=='tail'&&p[5]!=='pit'&&p[5]!=='groove'),n=min(24,all.length),k=r()*9|0;
      /* 每關取一段連續的路，看得出方向 */
      const from=max(0,min(all.length-n,k*12));for(const p of all.slice(from,from+n))echoes.push({x:p[0],y:p[1]*(UH/rec.uh),a:p[2],f:p[3],k:.3,kind:p[5],seed:p[6],s:p[8]||1})}
    for(const p of echoes)press(marksG(),p)}}
/* 從拓印冊直接挑一關來走 */
function goLevel(lv){if(rub&&!opening)keepRub();jobs=sceneJobs(lv);ready=null;rub=null;nextLevel=lv;water.a=water.base=0;water.low=LEVELS[lv].low||0;water.wet=0;dug=0;crab.goal=null;dropCord();swapScene();next('walk');awake=false;
  const A=area();crab.x=UW/2;crab.y=A.t+(A.b-A.t)*.2;crab.a=crab.vx=crab.vy=crab.va=0;plant();if(LEVELS[lv].kid)placeKid();
  dropIn=!!exitOf()&&!opening;if(dropIn)dug=1;                                    /* 直接挑變身關，也要有登場：夾子把螃蟹放下來 */
  announce();saveBook()}
function announce(){const L=LEVELS[level];say(`第 ${level+1} 關　${L.name}`,L.rule,6.5)}
