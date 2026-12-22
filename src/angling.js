// 水边互动。水域、桥、遮挡和浮标都使用游戏正在绘制的几何。
const Angling=(()=>{
 const ponds=[],tables=[],catalog=[
  ['麻将桌','河底三缺一，等你很久了。',0,0x15885d,'table'],
  ['灯笼金鱼','带着两片落日的颜色。',13,0xff9234,'gold'],
  ['魔鬼鱼','一张会在水底飞的地毯。',25,0x416c95,'ray'],
  ['打工墨鱼','今天的周报写到一半，它把墨用完了。',21,0x8969be,'ink'],
  ['吐司河豚','水温刚好，烤成两面金黄。',15,0xfbba57,'bread'],
  ['练功木人','从上游一路扎着马步漂来。',20,0xb5743a,'wood'],
  ['青花鲤','尾巴上藏着一朵青花。',16,0x418ac2,'carp'],
  ['插座鳐','两孔带电，请勿用它给手机充电。',23,0x14b7b3,'plug'],
  ['小笼包鱼','肚子里藏着一口热汤。',19,0xffe2be,'bao'],
  ['霓虹带鱼','夜班刚结束，招牌还亮着。',17,0xe86cb3,'ribbon'],
  ['青豆潜艇','船长，下一站是碗里。',18,0x91bd46,'sub'],
  ['晚霞水母','它收集了最后一片晚霞。',24,0xff7e7b,'jelly'],
  ['泡泡鳐','一拍翅，水泡就排着队替你冲锋。',18,0x43d7e7,'fish1'],
  ['灯笼团子','带一盏暖灯在头顶，喜欢找人结伴。',22,0xffa64b,'fish2']
 ];
 let game=null,memo=null;
 /* @include gameplay/stone-flight.js */
 /* @include gameplay/stone-view.js */
 /* @include gameplay/stone-game.js */
 /* @include gameplay/fishing-room.js */
 function reset(){
  if(game)CityLife.endCheers('angling');
  if(game?.stone)Skipping.clear();
  Skipping.offer(null);
  ponds.length=tables.length=visiting.length=0;game=memo=null;
  document.body.classList.remove('casting')
 }
 // Separate ornamental ponds from the river mask. The pool surface, float
 // and reflected eye share the same local level.
 const pondY=.072;
 function pond(id,x,z,r,k,n,m){
  const a={id,x,z,r,k,n,m,tiles:[]};ponds.push(a);return a.tiles
 }
 function pondLevel(x,z){
   let edge=24;
   for(const p of ponds){
     if(abs(x-p.x)>p.r+edge||abs(z-p.z)>p.r*p.k+edge)continue;
     edge=min(edge,hypot(x-p.x,(z-p.z)/p.k)-p.r)
   }
   const t=clamp(edge/24);
   return pondY*(1-t*t*(3-2*t))
 }
 function surface(x,z){
  if(!CDTerrain.inBounds(x,z,1))return null;
  if(overWater(x,z))return currentAt(x,z).h;
  for(const p of ponds){
   if(abs(x-p.x)>p.r||abs(z-p.z)>p.r*p.k)continue;
   const u=(x-p.x)/p.r,v=(z-p.z)/(p.r*p.k),q=atan2(v,u);
   const rim=p.id===1?.716+.229*cos(q*6+.71)+.047*sin(q*3):
     p.id===2?.84+.089*cos(3*q)+.038*sin(6*q):.797+.154*cos(q*5+.419);
   if(u*u+v*v>=rim*rim)continue;
   const i=floor((u/1.036+1)*p.n*.5),j=floor((v/1.036+1)*p.m*.5);
   if(p.tiles[i*p.m+j]&&!p.tiles[i*p.m+j].dead)return pondY
  }
  return null
 }
 function open(x,z){
  const h=surface(x,z);
  if(h===null||bridgeTop(x,z)>h+.08)return null;
  return h
 }
 // Allow low rails, but not a wall, bridge deck, tree or an island in the casting lane.
 function aim(){
  const {x,y,z,a}=player,X=sin(a),Z=-cos(a);
  let first=0,h=0,last=0;
  for(let d=.6;d<=25;d+=.93){
   const t=open(x+X*d,z+Z*d);
   if(t===null){
    if(first||d>=5.9)break;
    continue
   }
   if(!first){h=t;first=d;if(y-h>11.6||y-h<-.36)return null}
   if(abs(t-h)>.49)break;
   last=d
  }
  if(!first||last-first<4.2)return null;
  // Test the full landing patch. Narrow canals, puddles and the backs of piers fail.
  for(let d=min(22,last-2.14);d>=first+1.92;d-=1.29){
   const u=x+X*d,v=z+Z*d;
   let clear=true;
   for(let i=-1;i<=1&&clear;i++)for(let j=-1;j<=1;j++){
    const t=open(u+2.02*(i*X+j*Z),v+2.02*(i*Z-j*X));
    if(t===null||abs(h-t)>.45){clear=false;break}
   }
   if(!clear)continue;
   for(let k=.5;k<d+.5;k+=.68){
    const b=min(1,k/d),Y=mix(y+1.655,h+.187,b)+.91*sin(PI*b);
    if(obAt(x+k*X,Y-.054,z+k*Z,.109,.24,.061)){clear=false;break}
   }
   if(!clear)continue;
   const westView=hypot(x-144.416,z-350.285)<10.8&&X<-.68&&y>3.44;
   return {kind:'fish',x:u,y:surface(u,v),z:v,d,X,Z,reach:27,westView,
    title:westView?'马蹄莲桥 · 西望欧洲中心':z>=seaStart?'海岸抛竿':h===pondY?'水池垂钓':'临水抛竿'}
  }
  return null
 }
 function shore(){
  const p=player;
  if(!p||!guard||guard.ended||vehicle||p.stool||p.swim||p.fly||!p.ground||director||viewer||race||shootout)return null;
  if(!memo||memo.p!==p||memo.x!==p.x||memo.z!==p.z||abs(memo.y-p.y)>.1||memo.a!==p.a||abs(sim-memo.t)>.15){
   memo={p,x:p.x,z:p.z,y:p.y,a:p.a,t:sim,target:aim()}
  }
  return memo.target
 }
 // A placed table lives in its owner's inventory. Other clients only
 // project an active meeting spot, never a second inventory object.
 const visiting=[];
 function syncTables(rooms=[]){
   visiting.length=0;
   for(const r of rooms){
     const p=r.site;
     if(r.kind!=='mahjong'||!p?.placed||r.table.startsWith('p:'+Online.me?.id+':'))continue;
     visiting.push({visitTable:r.table,x:p.x,y:p.y+.42,z:p.z,face:p.a,mahjong:true})
   }
 }
 function near(extend=0){
  if(!guard||vehicle||player.fly||player.swim||player.stool)return null;
  let best=null,high=-Infinity;
  for(let i=0;i<tables.length+visiting.length;i++){
   const o=i<tables.length?tables[i]:visiting[i-tables.length];
   if(o.dead||o.falling||abs(player.y-o.y)>.91)continue;
   const dx=o.x-player.x,dz=o.z-player.z;
   if(abs(dx)>3.48+extend||abs(dz)>3.48+extend)continue;
   const d=hypot(dx,dz),dot=(dx*sin(player.a)-dz*cos(player.a))/max(.01,d);
   if(d>3.48+extend||dot<.28)continue;
   // Adjacent tables can both be in reach. Match the direction and distance
   // weighting used for walk-up services, independent of placement order.
   const score=dot*2.3-d;
   if(score<=high)continue;
   const t={kind:o.cards?'cards':'table',o,x:o.x,y:o.y+.386,z:o.z,
     title:o.cards?'斗地主':o.visitTable?'加入麻将桌':o.houseTable?'四川麻将 · 血战到底':'麻将桌',reach:3.48};
   if(stationClear(t)){best=t;high=score}
  }
  if(best)return best;
  // Picking a table up automatically puts it in the player's hands.
  // E can cast again while the primary button continues placing it.
  return shore()
 }
 function click(x,y){
  const p=shore();if(!p)return false;
  const q=projected(p.x,p.y+.24,p.z);
  if(!q.in||hypot(q.x-x,q.y-y)>max(30,H*.09))return false;
  start();return true
 }
 function placement(g,r,def){
  const {x,z}=r.p,theta=g.rot*HPI,skip=err=>({...def,x,y:r.p.y,z,theta,hidden:true,err});
  if(!g.mahjong)return skip('背包里没有麻将桌');
  if(!r.o||r.o.type==='water'||r.n?.y<.62||r.d>70)return skip('准星对准平面');
  if(Online.active&&(hypot(player.x-x,player.z-z)>12||abs(player.y-r.p.y)>2.9))return skip('请在身边找一处空地');
  const y=floorAt(x,r.p.y+.04,z,.05),a={...def,x,y,z,theta,err:''};
  if(abs(y-r.p.y)>.49||!Number.isFinite(y))return skip('这里没有支撑');
  if(abs(player.x-x)<1.04&&abs(player.z-z)<1.04)a.err='给自己留点空间';
  for(let i of [-1,0,1])for(let j of [-1,0,1]){
   const u=x+.536*i,v=z+.536*j,t=surface(u,v);
   if(abs(floorAt(u,y+.01,v,.06)-y)>.139||t!==null&&y<t+.08)a.err='请找一块平坦的地面';
   if(obAt(u,y+.032,v,.265,.96,.093))a.err='这里有东西'
  }
  return a
 }
 function install(a,house=null,cards=false){
  const o=Scenery.furniture(anchor(house,'trim',a.x,a.y+.42,a.z,1.362,.84,1.362,0x643424),'wood');
  AnglingArt.table(a.x,a.y,a.z,a.theta,1,false,false,0,0,o.draw,cards);
  o.face=a.theta;o.mahjong=!cards;o.cards=cards;o.houseTable=!!house;
  o.placedAt=house?-1:sim;tables.push(o);return o
 }
 function place(g,a){
  if(!g.mahjong||a.err||g!==guard)return;
  if(Online.active){
    cool=.23;
    return Online.send({t:'field.table',action:'place',rev:g.fishRev,x:a.x,y:a.y,z:a.z,rot:g.rot})
  }
  install(a);
  g.mahjong--;g.planPick=0;g.placements++;beltPick(0,true);cool=.23;cityFeat('tableSet');syncUI();
  sfx('chime');toast(touchUI?'麻将桌已摆好 · 靠近点入座或收回':'麻将桌已摆好 · 靠近后按提示入座或收回',2.85)
 }
 function retrieve(p){
  const o=p.o,i=tables.indexOf(o);
  if(i<0||o.dead||o.falling||o.houseTable||!guard)return;
  if(!Pack.canGain(guard,'plan-2'))return;
  if(Online.active){
    if(o.tableId)Online.send({t:'field.table',action:'retrieve',rev:guard.fishRev,id:o.tableId});
    return
  }
  setHidden(o);tables.splice(i,1);guard.mahjong++;Pack.gained(guard,'plan-2');
  sfx('chime');syncUI();toast('麻将桌已收回背包',1.85)
 }
 function next(g,p){
  const found=g.creel||(g.creel=new Set());
  if(p.westView&&!found.has(0))return 0;
  let deck=g.fishDeck;
  if(!deck?.length){
   deck=g.fishDeck=catalog.map((_,i)=>i).filter(i=>found.size===catalog.length||!found.has(i));
   for(let j=deck.length-1;j>0;j--){
    const k=floor(Math.random()*(j+1));[deck[j],deck[k]]=[deck[k],deck[j]]
   }
   // Give the first shore catch a gentle path, and a table by the third success.
   if(!found.size){
    const k=deck.indexOf(0);deck.splice(k,1);deck.push(0);
    const i=deck.indexOf(1);deck.splice(i,1);deck.push(1)
   }
  }
  return deck.at(-1)
 }
 function awardCatch(s,receipt=null){
  if(s.awarded)return;
  const g=guard,id=s.id,[name,story,hp]=catalog[id],caught=g.creel;
  if(Online.active&&!receipt){
    s.settling=true;s.deadline=performance.now()+8500;
    if(!Online.send({t:'field.caught',seq:s.seq,inputs:s.inputs}))fail(s,'正在重连，请重新抛竿');
    return
  }
  if(!receipt&&!hp&&!Pack.canGain(g,'plan-2'))return fail(s,'背包已满，整理后再试');
  const key=catalog[id][4],partner=key==='fish1'||key==='fish2';
  if(!receipt&&hp&&g.hp>=g.maxHP&&!(partner&&Pack.roomFor(g))&&!Pack.canGain(g,'meal-0'))return fail(s,'背包已满，整理后再试');
  s.awarded=true;
  const fresh=receipt?receipt.fresh:!caught.has(id);caught.add(id);
  if(g.fishDeck)g.fishDeck=g.fishDeck.filter(v=>v!==id);
  const hpUp=receipt?receipt.heal:hp?plusLife(g,hp,name):0;
  const reserve=receipt?receipt.stored:hp&&!hpUp&&(!partner||g.fishMeals||Pack.roomFor(g,2))?addSnacks(1,g):0;
  const joined=receipt?receipt.joined:partner&&OrbTeam.fish(key,catalog[id][3]);
  if(!hp&&!receipt){g.mahjong++;Pack.gained(g,'plan-2')}
  g.anglingScore=(g.anglingScore||0)+1;
  cityFeat('angler');cityFeat('species',caught.size);
  if(!hp)cityFeat('tableFind');
  s.label=hpUp?'生命 +'+hpUp:reserve?'鱼干 +1':hp?'生命和鱼干已满':'已收入背包 · 可自由摆放';
  if(partner){
    if(!hpUp&&!reserve)s.label=g.fishMeals>=9?'鱼干已满':'背包已满，未存鱼干';
    s.label=(joined?'新伙伴入队':'伙伴未入队')+' · '+s.label
  }
  s.fresh=fresh;syncUI();sfx('chime',.88);
  tone(587,762,.117,.066,'sine');tone(879,1174,.24,.048,'sine',.13)
 }
 function hud(){
  return '<div class="fishHud"><div class="fishTop"><div class="fishName"><i></i><span id="fishPlace"></span></div><button type="button" id="fishBack">收竿　'+(padActive?'B':touchUI?'×':'Esc')+'</button></div>'+
   '<div class="fishBand" id="fishBand"><div class="fishHead" id="fishPercent"></div><div class="fishRail"><div id="fishZone"></div><div id="fishIcon"><svg viewBox="0 0 48 35"><path d="M3 17Q17 -3 34 14L45 7V29L34 21Q17 39 3 17Z" fill="#ffbe43" stroke="#47230e" stroke-width="2"/><circle cx="15" cy="15" r="3" fill="#302517"/></svg></div></div><div class="fishMeter"><i id="fishScore"></i></div></div>'+
   '<div class="fishResult" id="fishResult" hidden><button id="fishTag" type="button" aria-expanded="false" aria-controls="fishPages"></button><h2 id="fishTitle"></h2><div id="fishStory"></div><div id="fishReward"></div></div>'+
   '<div class="fishBottom"><div id="fishHow" aria-live="polite"></div><button id="fishHold" type="button">按住上提</button><div id="fishActions" hidden><button id="fishAgain">再钓一竿</button><button id="fishLeave">收竿</button></div><div id="fishPages" hidden><button data-page="-1" aria-label="上一件">上一件</button><div><b id="fishPageNo"></b><span id="fishPins"></span></div><button data-page="1" aria-label="下一件">下一件</button><button id="fishReturn">返回收获</button></div></div></div>'
 }
 function start(){
  if(gate||paused)return;
  memo=null;const p=shore();if(!p)return;
  Skipping.offer(null);
  document.body.classList.add('casting');
  openSheet('angling',hud());
  const sheet=$('sheet');
  sheet.onpointerdown=e=>{
   if(gate!=='angling'||e.button!==0||e.target.closest('#fishActions,#fishBack'))return;
   if(game?.phase==='landed'||game?.phase==='lost')return;
   if(e.cancelable)e.preventDefault();game.pointer=e.pointerId;
   if(e.isTrusted)sheet.setPointerCapture(e.pointerId)
  };
  sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=e=>{
   if(game?.pointer===e.pointerId)game.pointer=null
  };
  $('fishBack').onclick=()=>exit();
  $('fishLeave').onclick=()=>exit(game.awarded&&game.id===0);
  $('fishAgain').onclick=again;
  $('fishTag').onclick=$('fishReturn').onclick=()=>page();
  for(const v of $('fishPages').querySelectorAll('button[data-page]'))v.onclick=()=>page(+v.dataset.page);
  game={target:p};again();display(.016)
 }
 function again(){
  if(game)CityLife.endCheers('angling');
  guard.creel??=new Set();
  const p=game.target,id=Online.active?1:next(guard,p),easy=!guard.anglingScore;
  game={target:p,id,phase:'casting',time:0,clock:0,score:.27,zone:.41,half:easy?.174:.147,
   fish:.48,dy:0,held:false,pointer:null,easy,awarded:false,seed:Math.random()*TAU};
  $('fishPlace').textContent=p.title;
  $('fishHow').textContent='浮漂入水后，用绿色区域跟住鱼';
  $('fishResult').hidden=$('fishActions').hidden=$('fishBand').hidden=true;
  $('fishHold').hidden=false;$('fishHold').textContent=padActive?'按住 RT 或 A 上提':touchUI?'按住屏幕上提':'按住鼠标或空格上提';
  $('fishZone').style.height=game.half*200+'%';
  sfx('splash',.43);
  if(Online.active)castRoom(game)
 }
 function exit(placeNow=false){
  if(!game)return;
  CityLife.endCheers('angling');
  CityLife.anglers.respond(game);
  if(game.stone)Skipping.clear();
  const sheet=$('sheet');
  sheet.onpointerdown=sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=null;
  document.body.classList.remove('casting');game=memo=null;
  closeSheet(true);cool=.24;
  if(placeNow&&guard.mahjong){
   guard.planPick=2;beltPick(5,true);
   // Start the preview on a nearby usable patch, keeping free aim and rotation.
   const heading=player.a,look=player.p;
   let ok=false,best;
   for(let turn of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6]){
    player.a=heading+turn*PI/6;
    for(let pitch of [-.493,-.682,-.788,-.385]){
     player.p=pitch;viewCamera(.08);
     const spot=placeSpot(guard,placementRay(guard));
     if(spot.err)continue;
     if(hypot(player.x-spot.x,player.z-spot.z)<=3.42){ok=true;break}
     best??=[player.a,pitch]
    }
    if(ok)break
   }
   if(!ok){[player.a,player.p]=best||[heading,look]}
  }
  syncUI();display(.016)
 }
 function key(e,k){
  if(game?.stone)return Skipping.key(game.stone,e,k);
  if(k==='Tab')return true;
  if(k==='Enter'&&e.target.tagName==='BUTTON')return true;
  e.preventDefault();if(e.repeat)return true;
  if(game.book!=null){
   if(k==='Escape'||k==='Enter')page();
   else if(k==='ArrowLeft'||k==='ArrowRight')page(k==='ArrowLeft'?-1:1);
   return true
  }
  if(k==='Escape')exit();
  else if(k==='Space'||k==='Enter'){
   if(game.phase==='landed'||game.phase==='lost')again();else game.held=true
  }
  return true
 }
 function up(k){
  if(game?.stone)return Skipping.release(game.stone,k);
  if(game&&(k==='Space'||k==='Enter'))game.held=false
 }
 function release(){
  if(game?.stone)return Skipping.cancel(game.stone);
  if(game){game.held=false;game.pointer=null}
 }
 if(typeof MiniExit!=='undefined')MiniExit.bind('angling',()=>{
  const s=game;
  if(!s||s.book!=null||s.stone?.farewell)return;
  return {title:s.stone?['退出打水漂？','Leave stone skipping?']:['收竿离开？','Stop fishing?'],
    detail:s.req?['联机垂钓仍在计时。','The online fishing clock keeps running.']:null,
    valid:()=>game===s,pause:release,leave:()=>s.stone?Skipping.finishRound(s.stone):exit()}
 });
 function complete(s,win){
  s.phase=win?'reeling':'lost';s.time=0;
  $('fishHold').hidden=$('fishBand').hidden=true;$('fishHow').textContent='';
  if(win){awardCatch(s);sfx('splash',.89)}
  else{
   $('fishHow').textContent='鱼溜了！试试短按几次，把绿区停在鱼身上。';
   $('fishActions').hidden=false;$('fishLeave').textContent='收竿';sfx('click')
  }
 }
 // Page through the actual 3D models, without re-rolling or giving another reward.
 function page(dir=0){
  const s=game;if(!s||s.phase!=='landed')return;
  if(s.book!=null&&!dir){
   delete s.book;$('fishPages').hidden=true;result(s);display(.016);return
  }
  const ids=Array.from(guard.creel).sort((a,b)=>a-b);
  const at=(ids.indexOf(s.book??s.id)+dir+ids.length)%ids.length;
  s.book=ids[at];
  const [name,story,hp]=catalog[s.book];
  $('fishTitle').textContent=name;
  $('fishStory').textContent=story;
  $('fishReward').textContent=/^fish/.test(catalog[s.book][4])?'水生伙伴 · 可放出助战 · 恢复 '+hp+' 点生命':hp?'恢复 '+hp+' 点生命 · 满血时做成鱼干':'家具 · 靠近可入座打牌或收回';
  $('fishTag').textContent='锦江图鉴　'+ids.length+' / '+catalog.length+'　·　返回收获';
  $('fishTag').setAttribute('aria-expanded','true');
  $('fishActions').hidden=true;$('fishPages').hidden=false;
  $('fishPages').querySelectorAll('button[data-page]').forEach(v=>v.disabled=ids.length===1);
  $('fishPins').innerHTML=catalog.map((c,i)=>'<i class="'+(i===s.book?'pick':guard.creel.has(i)?'seen':'')+'" style="--catch:#'+c[3].toString(16).padStart(6,'0')+'"></i>').join('');
  $('fishPageNo').textContent='No. '+String(s.book+1).padStart(2,'0');display(.016)
 }
 function result(s){
  const [name,story]=catalog[s.id];s.phase='landed';s.time=0;
  $('fishTag').textContent=(s.fresh?'新发现':'本次收获')+'　·　图鉴 '+guard.creel.size+' / '+catalog.length+'　›';
  $('fishTag').setAttribute('aria-expanded','false');
  $('fishTitle').textContent=(s.id?'钓到了':'恭喜获得')+name;
  $('fishStory').textContent=story;$('fishReward').textContent=s.label;
  $('fishLeave').textContent=s.id?'收竿':'拿去摆放';
  $('fishActions').hidden=$('fishResult').hidden=false
 }
 function tick(s,t){
  s.time+=t;s.clock+=t;
  if(s.phase==='casting'&&s.time>.89){
   s.phase='bite';s.time=0;
   $('fishBand').hidden=false;$('fishHow').textContent='咬钩了！按住上提，松开下沉';
   tone(821,1290,.17,.079,'sine')
  }else if(s.phase==='bite'){
   const v=s.time*(s.easy?.98:1.2+s.id%4*.078);
   s.fish=clamp(.493+sin(v*1.93)*.225+sin(v*.99+s.seed)*.122+sin(v*4.65+s.seed)*.058,.063,.937);
   const held=s.held||s.pointer!==null;
   s.dy=clamp(s.dy*exp(-4.32*t)+(held?4.75:-3.88)*t,-.769,.873);
   s.zone=clamp(s.zone+s.dy*t,s.half,1-s.half);
   if(s.zone===s.half||s.zone===1-s.half)s.dy*=-.28;
   s.hit=abs(s.zone-s.fish)<=s.half;
   s.score=clamp(s.score+t*(s.hit?(s.easy?.316:.264):s.time<1?-.071:-.176));
   if(s.score>=1||s.score<=0||s.time>=29)complete(s,s.score>=1)
  }else if(s.phase==='reeling'&&!s.settling&&s.time>.96){
    result(s);
    CityLife.cheer('fish',player,catalog[s.id][4])
  }
 }
 function step(t){
  if(!game)return;
  if(!game.req&&typeof MiniExit!=='undefined'&&MiniExit.active('angling'))return;
  sim+=t;
  if(game.stone)return Skipping.step(game.stone,t);
  if(game.req)roomStep(game,t);
  else{const n=max(1,ceil(t*90));for(let i=0;i<n;i++)tick(game,t/n)}
  if(game.phase!=='bite')return;
  const s=game;
  $('fishIcon').style.bottom=100*s.fish+'%';$('fishZone').style.bottom=100*s.zone+'%';
  $('fishZone').classList.toggle('hooked',s.hit);$('fishHold').classList.toggle('lifting',s.held||s.pointer!==null);
  $('fishPercent').textContent=floor(s.score*100)+'%';$('fishScore').style.height=s.score*100+'%'
 }
 function eye(){if(game?.stone)StoneView.eye(game.stone);else AnglingArt.eye(game)}
 function draw(){
  if(gate||paused||race||player?.stool||vehicle||!guard||Online.arena)Skipping.offer(null);
  if(game?.stone&&gate!=='angling'){
    Skipping.clear();game=memo=null;document.body.classList.remove('casting')
  }
  for(const o of visiting)if(!Mahjong.playing(o)&&hypot(camera.position.x-o.x,camera.position.z-o.z,camera.position.y-o.y)<107){
    AnglingArt.table(o.x,o.y-.42,o.z,o.face,1,false,false,0,0,null,false)
  }
  for(let i=tables.length-1;i>=0;i--){
   const o=tables[i];
   if(o.dead||o.falling){tables.splice(i,1);continue}
   if(!Mahjong.playing(o)&&hypot(camera.position.x-o.x,camera.position.z-o.z,camera.position.y-o.y)<107){
    const u=clamp((sim-o.placedAt)/.385),a=clamp(u/.764);
    const bounce=u<.764?.47*(1-a*a):.042*sin((u-.764)/.236*PI);
    AnglingArt.table(o.x,o.y-.42+bounce,o.z,o.face,.54+.46*(1-(1-a)**3),false,false,.16*(1-a),-.054*(1-a),null,o.cards)
   }
  }
  if(game?.stone)StoneView.draw(game.stone);
  else if(game)AnglingArt.draw(game,catalog[game.book??game.id]);
  else if(!gate&&guard&&!isPlacing(guard)&&!director&&!paused&&!viewer){
   const t=shore();if(t)AnglingArt.ring(t.x,t.y+.085,t.z,1.02+.093*sin(sim*3.86),0xffdc74,27,true)
  }
 }
 return {response,syncNet,reset,pond,pondY,pondLevel,near,click,start,step,draw,eye,release,key,up,retrieve,placement,place,install,tables,syncTables,
  stones:Skipping,ghost(a){AnglingArt.table(a.x,a.y+.008,a.z,a.theta,1,true,a.err)}}
})();
