'use strict';
/* ---------- 數一數 ----------
   只是在旁邊看著記：這一關繞了幾圈、放手幾次，印 A5 的時候會寫上去。不會影響螃蟹怎麼走。 */
let loops=0,lifts=0,way=[],led=0,seen=null;
function stepTally(){if(finger.down){if(seen)led+=hypot(crab.x-seen[0],crab.y-seen[1]);seen=[crab.x,crab.y];countLoop()}else if(seen){if(led>24)lifts++;led=0;seen=null}}
/* 走回剛才經過的地方，而且這一路方向大約轉了一整圈，就算繞了一圈 */
function countLoop(){const l=way[way.length-1];if(!l){way.push([crab.x,crab.y,0,0,null]);return}const dx=crab.x-l[0],dy=crab.y-l[1],d=hypot(dx,dy);if(d<8)return;
  const h=atan2(dy,dx),s=l[2]+d,w=l[3]+(l[4]===null?0:wrap(h-l[4]));for(const p of way){const n=s-p[2];if(n<150)break;if(n<1500&&hypot(p[0]-crab.x,p[1]-crab.y)<42&&abs(w-p[3])>4.7&&abs(w-p[3])<8){loops++;way=[];break}}
  way.push([crab.x,crab.y,s,w,h]);if(way.length>190)way.shift()}
