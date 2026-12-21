// One visible object per claim. The server owns pickup arbitration. This module
// only finds the closest unobstructed claim and renders the resulting world.
const ArenaLoot=(()=>{
 const items=new Map(),hidden=new Map(),placed=new Map(),sources=new Map();
 const visibleDrops=[],clusters=new Set(),nearDrops=[];
 let sortedAt=-1,sortedX=0,sortedY=0,sortedZ=0,priority=0;
 const active=()=>typeof Arena!=='undefined'&&Arena.active;
 const live=()=>active()&&Arena.live&&player&&!vehicle&&!player.fly&&!player.swim&&!player.stool;
 let version=0,cast=null,cue=null,previous='',lastHint=-1,swingAt=-2,propBound=false;
 let reviewAt=0,supports=null,asking=0,againAt=0;
 // Match the centimetre precision of the shared map, without a second
 // rounding step at boundaries such as x=1.049 m.
 const kAt=(x,y,z)=>round(x*100)+'/'+round(y*100)+'/'+round(z*100);
 const command=(op,data={})=>Online.send({t:'arena.loot',v:version,op,...data});
 const asProp={bench:'bench',tread:'treadmill',arcade:'arcade',ping:'pingpong',table:'mahjong'};
 const nowTime=()=>Online.serverNow;
 /* @include arena/loot-art.js */
 /* @include arena/loot-street.js */
 /* @include arena/loot-pose.js */
 /* @include arena/loot-arms.js */
 /* @include arena/loot-firearm.js */
 function init(){
   if(cue||!window.parkOnline)return;
   cue=document.createElement('div');cue.id='alCue';cue.hidden=true;
   document.body.append(cue);
   cue.addEventListener('pointerdown',e=>{e.stopPropagation()});
   cue.addEventListener('click',e=>{
     e.stopPropagation();
     const btn=e.target.closest('[data-al]');
     if(!btn||!live()||ArenaFlight.choosing||gate)return;
     Online.userInput();
     if(btn.dataset.al==='0')ArenaKit.toggle();
     else key({code:'Key'+btn.dataset.al})
   })
 }
 function bindProps(){
   if(propBound||!placed.size||!player||!parkStops.length)return;
   propBound=true;
   function locate(p){
     const o=p.o;
     if(!o||!asProp[p.kind])return;
     const anchor=placed.get(kAt(o.x,o.y,o.z));
     if(!anchor||asProp[p.kind]!==anchor.item.id)return;
     anchor.source=o;anchor.station=p;sources.set(o,anchor);
     if(anchor.gone)vanish(anchor)
   }
   for(const p of parkStops)locate(p);
   for(const list of streetSeats.values())for(const p of list)if(!sources.has(p.o))locate(p);
   for(const o of Angling.tables)if(o.mahjong)locate({o,kind:'table',title:'麻将桌',x:o.x,y:o.y+.386,z:o.z})
 }
 function vanish(rec){
   rec.gone=true;
   const o=rec.source;if(!o||o.dead||o.falling)return;
   hidden.set(o,rec.item.id);
   setHidden(o);shadowDirty=reflectDirty=true
 }
 function clear(){
   if(cue){cue.hidden=true;cue.replaceChildren()}
   previous='';lastHint=-1;version=0;cast=null;swingAt=-2;swingItem=null;swingSide=-1;propBound=false;
   // A mode switch can precede or follow the city's own reset. Never restore
   // transforms into a new city's recycled instance slots.
   if(hidden.size){
     const current=new Set(parts);
     for(const [o,id] of hidden){
       if(!current.has(o)||o.falling)continue;
       o.dead=false;
       for(const r of o.draw){r.B.mesh.setMatrixAt(r.k,r.m);r.B.dirty=true}
       if(id==='mahjong'&&!Angling.tables.includes(o))Angling.tables.push(o)
     }
     shadowDirty=reflectDirty=true
   }
   hidden.clear();items.clear();sources.clear();placed.clear();supports=null;reviewAt=0;asking=againAt=0;resetWeaponPose();
   visibleDrops.length=nearDrops.length=0;clusters.clear();sortedAt=-1;priority=0
 }
 let pickupAt=-Infinity,pickupCount=0;
 function pickup(text){
   const hint=$('akHint'),t=performance.now();
   pickupCount=t-pickupAt<2400?pickupCount+1:1;pickupAt=t;
   const line=text+(pickupCount>1?' · '+pickupCount+' 次':'');
   if(gate==='arenaKit'&&hint){
     hint.dataset.pickup=line;UI.write(hint,line);
     setTimeout(()=>{if(hint.dataset.pickup===line){delete hint.dataset.pickup;hint.textContent=''}},2450)
   }else if(Arena.live&&!gate)Online.notice(line)
 }
 function receive(m){
   if(m.t!=='arena.loot')return false;
   if(m.op==='reset'){
     if(m.v<version)return true;
     clear();version=m.v;
     const gone=new Set(m.gone);
     for(const [i,[x,y,z,id]] of m.props.entries()){
       const key=-i-1,item={id,qty:1,tier:ArenaKit.catalog[id]?.tier||({arcade:3,treadmill:3,mahjong:2,pingpong:2})[id]||1};
       const rec={key,x,y,z,item,object:true,gone:gone.has(key)};
       if(!rec.gone)items.set(key,rec);
       placed.set(kAt(x,y,z),rec)
     }
     bindProps()
   }
   if(m.v!==version)return true;
   if(m.op==='supply'){
     for(const [key,x,y,z,id,tier,qty,loaded,hp] of m.rows){
       if(key<=0||items.has(key))continue;
       const item={id,tier,qty};if(loaded>=0)item.loaded=loaded;if(hp>=0)item.hp=hp;
       items.set(key,{key,x,y,z,item,object:false})
     }
   }else if(m.op==='settle'){
     for(const [key,y] of m.rows){
       const o=items.get(key);if(!o||o.object||o.y<=y)continue;
       o.drop={y:o.y,t:sim};o.y=y
     }
   }else if(m.op==='erase'){
     const o=items.get(m.key);
     if(o?.object)vanish(o);
     if(asking===m.key)asking=againAt=0;
     items.delete(m.key)
   }else if(m.op==='cast')cast=m;
   else if(m.op==='end')cast=null;
   else if(m.op==='got'){
     const switched=m.equipped&&m.equipped===ArenaKit.current()?.id;
     if(switched)AutoEquip.release();
     sfx('chime',.58);pickup((m.caught?'钓到':'拾取')+' · '+(ArenaKit.catalog[m.id]?.name||'物资')+(m.qty>1?' × '+m.qty:'')+
       (switched?' · 已装备'+ArenaKit.catalog[m.equipped].name+(ArenaKit.current().loaded?'':'，请换弹'):''))
   }
   lastHint=sortedAt=-1;
   return true
 }
 const horizontal=(o,p)=>hypot(o.x-p.x,o.z-p.z);
 const displayLevel=o=>o.drop?max(o.y,o.drop.y-9*(sim-o.drop.t)**2):o.y;
 function visible(rec){
   const o=rec.source;
   if(rec.object)return !!o&&!o.dead&&!o.falling&&stationClear(rec.station);
   if(rec.drop&&displayLevel(rec)>rec.y+.35)return false;
   const r=V(rec.x-player.x,rec.y+.27-player.y-1.56,rec.z-player.z),len=r.length();
   if(len<.36)return true;
   const ray=scanRay(V(player.x,player.y+1.56,player.z),r.normalize(),len-.24,false,true);
   return !ray.o||ray.d>=len-.26
 }
 function nearby(){
   if(!live()||!version||cast)return [];
   bindProps();
   const a=[];
   for(const o of items.values()){
     if(abs(o.x-player.x)>3.6||abs(o.z-player.z)>3.6||abs(o.y-player.y)>(o.object?1.65:1.55))continue;
     const d=horizontal(o,player);
     if(d>(o.object?3.6:2.7)||!visible(o))continue;
     a.push({key:o.key,item:o.item,d,object:o.object})
   }
   return a.sort((p,q)=>p.d-q.d||p.key-q.key)
 }
 function take(key){
   if(!live()||ArenaFlight.choosing||!version||cast)return false;
   const o=items.get(Number(key));
   if(!o||!nearby().some(r=>r.key===o.key)){Online.notice('请靠近物品后再试');return false}
   if(asking===o.key&&performance.now()<againAt)return true;
   if(!command('take',{key:o.key}))return false;
   asking=o.key;againAt=performance.now()+420;return true
 }
 function focus(){
   const all=nearby(),loose=all.find(o=>!o.object);
   let obj,score=-1e4;
   for(const e of all){
     if(!e.object)continue;
     const o=items.get(e.key);
     const dot=((o.x-player.x)*sin(player.a)-(o.z-player.z)*cos(player.a))/max(.01,e.d);
     const q=dot*2.6-e.d;
     if(q>score&&(dot>.23||e.d<1.45)){obj=e;score=q}
   }
   const target=!cast&&!loose&&!obj&&Angling.near();
   return {obj,loose,fish:target?.kind==='fish'?target:null,count:all.length}
 }
 const withBait=()=>!!ArenaKit.kit?.slots.some(s=>s?.id==='bait'&&s.qty);
 function key(e){
   if(!live()||!version||ArenaFlight.choosing||gate||!['KeyE','KeyF'].includes(e.code))return false;
   const f=e.code==='KeyF';
   if(cast){if(!e.repeat)command(f?'cancel':'reel');return true}
   const {obj,loose,fish}=focus();
   const choice=f?obj:loose;
   if(choice){if(!e.repeat)take(choice.key);return true}
   if(fish&&(!f||withBait())){
     if(!e.repeat)command('cast',{x:fish.x,y:fish.y,z:fish.z,bait:f});
     return true
   }
   return false
 }
 // Re-check support in small batches. Stable objects cost no network traffic.
 // Only report drops, never a positive correction from a passer-by's car.
 function checkSupports(t){
   if(t<reviewAt)return;
   reviewAt=t+310;
   // District rebuilds must not resurrect a piece already in a player's kit.
   for(const o of hidden.keys())if(!o.dead&&!o.falling){
     setHidden(o);shadowDirty=reflectDirty=true
   }
   if(!ZoneNet.ready)return;
   const rows=[];let n=0;
   if(!supports)supports=items.values();
   while(n<16){
     const o=supports.next().value;
     if(!o){supports=null;break}
     if(o.object||o.y<.16||abs(o.x-player.x)>92||abs(o.z-player.z)>92||!ZoneNet.owns(o.x,o.z))continue;
     n++;
     const y=floorAt(o.x,o.y+.04,o.z,.16);
     if(y>=-12&&y<o.y-.17)rows.push([o.key,ZoneNet.lease(o.x,o.z).epoch,o.y,round(y*100)/100])
   }
   if(rows.length)command('settle',{rows})
 }
 function tick(){
   if(!cue)return;
   if(gate||ArenaFlight.choosing||!live()||!version||paused||hudPause){cue.hidden=true;previous='';return}
   bindProps();
   const t=performance.now();
   checkSupports(t);
   if(t<lastHint)return;
   lastHint=t+(cast?55:115);
   const button=(k,txt,c='#8cf5cf')=>'<button type="button" data-al="'+k+'" style="--al:'+c+'">'+(touchUI?'':'<b>'+k+'</b>')+'<span>'+txt+'</span></button>';
   const describe=({key,item})=>{
     const def=ArenaKit.catalog[item.id],title=def?.name||'物资';
     return button(key<0?'F':'E',(key<0?'抄起':'拾取')+' '+title+
      (item.qty>1?' ×'+item.qty:def?.kind==='gear'?' Lv.'+item.tier:''),ArenaKit.itemColor(item))
   };
   let html='';
   if(cast){
     const n=nowTime(),bite=n>=cast.bite;
     const rest=ceil(max(0,(bite?cast.until:cast.bite)-n)/100)/10;
     html=(bite?button('E','收线！ '+rest.toFixed(1)+'s','#ffd277'):'<small>'+(cast.bait?'已挂饵':'等咬钩')+' · '+rest.toFixed(1)+'s</small>')+button('F','收竿','#c1d1d9')
   }else{
     const {loose,obj,fish,count}=focus();
     if(priority!==(loose?.key||0)){priority=loose?.key||0;sortedAt=-1}
     if(loose)html+=describe(loose);
     if(obj)html+=describe(obj);
     if(count>1)html+=button('0','附近 '+count+' 件　选择拾取','#cfdeec');
     if(fish)html+=button('E','抛竿')+(withBait()?button('F','挂饵抛竿','#ffd277'):'')
   }
   if(previous!==html){cue.innerHTML=html;previous=html}
   cue.hidden=!html
 }
 // A late circle can contain hundreds of discarded items. Group nearby
 // overlapping meshes by storey, but keep every claim and inventory row.
 // Sorting from the feet keeps the E target visible even behind the hero.
 function shortlist(){
   const px=player.x,py=player.y,pz=player.z;
   if(sim>=sortedAt&&sim-sortedAt<.18&&(px-sortedX)**2+(py-sortedY)**2+(pz-sortedZ)**2<.65)return;
   sortedAt=sim;sortedX=px;sortedY=py;sortedZ=pz;
   visibleDrops.length=nearDrops.length=0;clusters.clear();
   for(const o of items.values()){
     if(o.object)continue;
     o.sq=(o.x-px)**2+(o.z-pz)**2+(o.y-py)**2;
     if(o.key===priority&&o.sq<12)o.sq=-1;
     if(o.sq<157*157)nearDrops.push(o)
   }
   nearDrops.sort((a,b)=>a.sq-b.sq||a.key-b.key);
   const n=nearDrops.length,spacing=n>270?2.42:n>125?1.81:n>48?1.31:0;
   const maxDrops=budget.tier<2?82:130;
   for(const o of nearDrops){
     if(spacing){
       const step=o.sq<10?min(1.13,spacing):spacing;
       const k=(floor(o.x/step)*32768+floor(o.z/step))*1024+floor((o.y+.45)/1.85);
       if(clusters.has(k))continue;
       clusters.add(k)
     }
     visibleDrops.push(o);
     if(visibleDrops.length>=maxDrops)break
   }
 }
 function draw(){
   if(!active()||!version)return;
   bindProps();
   const c=camera.position;
   shortlist();
   let detail=budget.tier<2?38:budget.tier<4?64:88;
   for(const rec of visibleDrops){
     const {x,y,z,item}=rec;
     const h=displayLevel(rec);
     if(rec.drop&&h<=y)rec.drop=null;
     reward(x,h,z,item.id,ItemGrade.arena(item.id,item.tier),rec.key,h>y,detail--<=0||dyn.mesh.count>dyn.cap-1300)
   }
   for(const rec of placed.values()){
     if(rec.gone||!rec.source||rec.source.dead||rec.source.falling)continue;
     const d2=(rec.x-c.x)**2+(rec.z-c.z)**2+(rec.y-c.y)**2;
     if(d2<=32*32)furnitureSpot(rec.station,sqrt(d2),ItemGrade.arena(rec.item.id,rec.item.tier))
   }
   if(cast&&live())drawFloat(cast)
 }
 return {init,clear,receive,tick,draw,key,take,nearby,hand,customHand,pose,cap,reward,furnitureSpot,crateGlow,
  swing,muzzle,hasSource:o=>sources.has(o),get fishing(){return !!cast}}
})();
