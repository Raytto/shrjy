// A filled orb occupies one inventory cell. Only active allies have a limit.
const OrbTeam=(()=>{
 const slots=[null,null,null],fx=[],supply=[],sea=['泡泡鳐','灯笼团子'];
 const aqua=0x38e6bd,amber=0xffca59,personChance=.81,packSize=10;
 let count=10,selection=-1,serial=0,cooldown=0,shot=null,spawnIn=0,metCoder=false;
 let rev=-1,seq=0,request=null,roll=null,lastMiss=-10;
 const held=()=>!!guard&&!vehicle&&guard.slot===4&&guard.orbMode===true&&!race?.cup;
 const selected=()=>held()&&selection>=0?slots[selection]:null;
 const next=()=>slots.includes(null)?slots.indexOf(null):slots.length;
 const free=()=>Pack.canGain(guard,'orb-'+next(),false);
 const text=(cn,en)=>window.parkLanguage?.en?en:cn;
 function news(s,d=1.85){if(Online.active)Online.notice(s);else toast(s,d)}
 function changed(){
  serial++;
  if(guard)guard.orbVersion=serial
 }
 function reset(){
  slots.length=3;slots.fill(null);fx.length=supply.length=0;selection=-1;count=10;shot=null;cooldown=0;spawnIn=4;metCoder=false;
  rev=-1;request=roll=null;lastMiss=-10;
  changed()
 }
 function importData(bag,g){
   if(!Number.isSafeInteger(bag.rev)||bag.rev<=rev||!Array.isArray(bag.slots))return;
   rev=bag.rev;count=bag.count;
   slots.length=max(3,bag.slots.length);
   for(let i=0;i<slots.length;i++)slots[i]=bag.slots[i]?{...bag.slots[i]}:null;
   g.orbFound=count>0;
   if(!slots[selection]){selection=-1;if(!count)g.orbMode=false}
   changed()
 }
 function send(op,data,extra){
   if(request||rev<0)return false;
   const message={...data,t:'orbs.'+op,seq:++seq,rev};
   if(!Online.send(message))return false;
   request={seq,op,age:0,...extra};return true
 }
 function receive(m){
   if(m.t==='orbs.pets')return CityLife.pet.orbs.sync(m.list,m.reset);
   if(m.t==='orbs.world'){for(const item of m.list)Partners.hide(item);return}
   if(m.t==='orbs.hide')return Partners.hide(m.item);
   if(m.t==='orbs.restore')return Partners.restore(m.item,m.dst?.x,m.dst?.y,m.dst?.z);
   if(m.t!=='orbs.result'||m.rev!==rev)return;
   if(m.op==='fish'){
     if(m.result==='caught'&&slots[m.index])Pack.gained(guard,'orb-'+m.index);
     return
   }
   if(!request||m.seq!==request.seq||m.op!==request.op)return;
   const r=request;request=null;
   if(r.op==='capture'&&m.result==='school'){
     roll=null;SchoolGuard.hint();syncUI();return
   }
   if(r.op==='supply'){
     if(m.result==='stock')collect(r.supply);
     else r.supply.age=-1.1;
   }else if(r.op==='commuter'){
     const ok=m.result==='caught';
     if(ok){metCoder=true;Pack.gained(guard,'orb-'+m.index)}
     r.done(ok?m.index+1:m.result==='escaped'?0:-1)
   }else if(r.op==='release'){
     if(m.result==='out'){
       const {x,y,z}=m.dst;
       if(m.item.group==='person')Partners.release(m.item,x,y,z);
       else if(m.item.group==='mob')OrbWild.release(m.item,x,y,z);
       out(m.item,m.dst)
     }else news(text('没放出来，球还在包里','Clear some space. The orb is safe.'))
   }else{
     if(m.result==='caught'&&r.target?.type==='person'){
       const {n,person,peer}=r.target;
       if(!peer&&Partners.describe(n)?.key===person.key)Partners.capture(n);
       Partners.hide(slots[m.index])
     }
     result(m.result,m.index,r.p)
   }
   syncUI()
 }
 function flash(kind,p,color=aqua,life=.65){
  const o={kind,x:p.x,y:p.y,z:p.z,color,age:0,life};fx.push(o);return o
 }
 function pickup(x,z,y,prize=false){
  if(!Number.isFinite(x+y+z))return;
  if(supply.length>=68)supply.splice(supply.findIndex(o=>!o.prize),1);
  supply.push({x,z,y,phase:Math.random()*TAU,prize,age:0})
 }
 function scatter(x,z,inner=6,range=18){
  for(let j=0;j<10;j++){
   const a=Math.random()*TAU,d=inner+Math.random()*range,u=x+sin(a)*d,v=z+cos(a)*d;
   if(hypot(u+151,v-191)<57||u<CDTerrain.left||u>CDTerrain.right||v<CDTerrain.top||v>CDTerrain.bottom||overWater(u,v)||isRiver(u,v))continue;
   const y=terrainDeck(u,v,1.95);
   if(!Number.isFinite(y)||abs(y)>1.8||obAt(u,y+.14,v,.52,1.55)||supply.some(o=>hypot(o.x-u,o.z-v)<6.5))continue;
   pickup(u,v,y+.69);return true
  }
  return false
 }
 function setup(){
  reset();
  // Include local entrances and refresh unvisited areas as the player travels.
  for(const d of districts)if(d.metro==null)scatter(d.a,d.b);
  for(let j=0;j<5;j++)scatter(courtStart.x,courtStart.z,8,40);
  Partners.setup();
  OrbWild.setup()
 }
 function reward(n){
  if(!guard||guard.ended)return;
  const prime=n.captain||n.giant||n.dragon;
  if(!prime&&Math.random()>.21)return;
  pickup(n.x,n.z,terrainDeck(n.x,n.z,min(n.y+1.4,player.y+2))+.74,true)
 }
 function supplies(t){
  const c=vehicle||player;
  if((spawnIn-=t)<=0){
   spawnIn=6.5+Math.random()*5;
   if(c.y<7&&supply.filter(o=>hypot(c.x-o.x,c.z-o.z)<80).length<4)scatter(c.x,c.z,14,38)
  }
  for(let i=supply.length-1;i>=0;i--){
   const o=supply[i];o.age+=t;
   const d=hypot(o.x-c.x,o.y-c.y-.74,o.z-c.z);
   if(o.prize&&o.age>.29&&(d<13||o.age>4)){
    const k=min(1,t*(21/d+4.2));
    o.x=mix(o.x,c.x,k);o.z=mix(o.z,c.z,k);o.y=mix(o.y,c.y+.88,k)
   }
   if(d>2.05||o.age<.23)continue;
   if(!o.prize&&scanRay(V(c.x,c.y+1,c.z),V(o.x-c.x,o.y-c.y-1,o.z-c.z).normalize(),max(.02,d-.3),false).o)continue;
   if(request||shot||cooldown>0||!Pack.canGain(guard,'orb-empty'))continue;
   if(Online.active){
     send('supply',{x:o.x,y:o.y,z:o.z},{supply:o});break
   }
   count+=packSize;changed();collect(o);break
  }
 }
 function collect(o){
  const i=supply.indexOf(o);if(i>=0)supply.splice(i,1);
  guard.orbFound=true;flash('caught',o,amber);sfx('chime',.52);
  Pack.gained(guard,'orb-empty');cooldown=.38;
  news(text('精灵球 +10　·　瞄准猫狗、路人、怪物或载具投球收服','Orbs +10　·　Aim at a pet, person, creature or vehicle'))
 }
 function store(item,exchange=false){
  const k=next();
  if(!exchange&&!Pack.canGain(guard,'partner',false))return false;
  slots[k]=item;changed();Pack.gained(guard,'orb-'+k);return true
 }
 function fish(kind,color){
  const id=kind==='fish1'?0:1;
  return store({id:kind,kind,name:sea[id],color,group:'mob'})
 }
 function stationBlock(){
  if(metCoder||!guard||guard.ended||!Subway.active())return '已结束';
  if(shot||request)return '请稍等，正在投球';
  if(!free())return '背包已满';
  return count?'':'球用完啦，出站后找发光的精灵球吧'
 }
 function stationCatch(done){
  if(stationBlock())return done(-1);
  if(Online.active){if(!send('commuter',{},{done}))done(-1);return}
  if(Math.random()>=personChance){count--;changed();Pack.refresh(guard);return done(0)}
  const person=Partners.commuter();
  if(!person)return done(-1);
  count--;metCoder=guard.packNews=true;
  const item={...person,group:'person'};
  store(item,true);done(slots.indexOf(item)+1)
 }
 function status(){
  const item=selected();
  return item?['orb',item.name,item.id==='dragon'?'∞':'放出','#ffcd64','伙伴']:['orb','精灵球',count,'#62f8d1','收服']
 }
 function hint(){
  const item=selected();
  if(item)return (touchUI?'点向前方放出':'瞄准空地放出')+' '+item.name+(item.id==='dragon'?' · 可反复召唤':'');
  if(!count)return '路边找发光的精灵球　每次 +10';
  return text((touchUI?'点向':'瞄准后点击')+'猫狗、路人、怪物或载具　·　精灵球 ×',
    (touchUI?'Tap':'Aim at')+' a pet, person, creature or vehicle · Orbs ×')+count
 }
 function base(){selection=-1;changed()}
 function select(i){
  if(!guard||guard.ended||i<0||i>=slots.length||gate||paused||director||race?.cup)return;
  if(!slots[i]){toast('空携带格 · 用精灵球收服伙伴');return}
  if(vehicle){toast('下车后可投出伙伴');return}
  if(shot)return;
  beltPick(4,true,false,'orb');guard.orbMode=true;selection=i;changed();syncUI();
  toast(slots[i].name+'　·　对准前方空地投出',1.48);sfx('click')
 }
 function key(e,k){
  if(!guard||gate||director||race?.cup||paused||guard.ended)return false;
  let i=-1;
  if(e.shiftKey&&/^Digit[1-3]$/.test(k))i=Number(k.at(-1))-1;
  else if(k==='BracketLeft'||k==='BracketRight'){
   const dir=k==='BracketLeft'?-1:1,start=selection<0?(dir===1?slots.length-1:0):selection;
   for(let j=1;j<=slots.length;j++){const p=(start+j*dir+slots.length)%slots.length;if(slots[p]){i=p;break}}
  }
  if(i<0)return false;
  e.preventDefault();if(!e.repeat)select(i);return true
 }
 function captureCar(c){
  const list=c.rig?parkedRigs:cars,index=list.indexOf(c);
  if(c===vehicle||c.wyrm||c.cupBot||c.dead||index<0)return;
  if(c.response||typeof RideEvents!=='undefined'&&RideEvents.busy(c)){toast('这辆车正在执行任务');return}
  if(c.driver){eject(c,c.driver,-1);c.driver=null}
  if(c.passenger){eject(c,c.passenger,1);c.passenger=null}
  list.splice(index,1);
  c.bot=false;c.autoFlow=null;c.lane=null;c.captured=true;c.pullout=null;c.lastTaken=sim;
  if(nearCar===c)nearCar=null;
  if(guard.newRide===c){guard.newRide=null;guard.rideHold=0}
  return {id:c.def?.motorbike||c.style===15||c.style===16?'bike':'car',group:'vehicle',name:c.rig?rigs[c.support].name:carNames[c.style],color:c.color||aqua,c}
 }
 function releaseCar(item,p,a){
  const c=item.c;
  Object.assign(c,{x:p.x,z:p.z,y:p.y+(c.rig?c.support===1?.024:c.support===2?.64:.4:.04),a,sp:0,steer:0,turn:0,roll:0,pitch:0,
   vx:0,vy:0,vz:0,locked:0,slip:0,brake:0,idle:0,grounded:true,captured:false,lastTaken:sim,ptrail:null,roadAngle:0});
  if(c.rig){c.park=true;parkedRigs.push(c)}
  else cars.push(c);
  guard.newRide=c;guard.rideHold=4;closestActors()
 }
 function clearPath(from,to,reach=33,checkCars=false){
  const delta=to.clone().sub(from),d=delta.length();
  if(d>reach)return false;
  if(d<=.05)return true;
  delta.normalize();
  if(scanRay(from,delta,d-.04,false).o)return false;
  return !checkCars||!cars.some(c=>!c.dead&&StreetDamage.carRay(c,from,delta,d-.29))
 }
 const carNear=(x,y,z)=>cars.some(c=>!c.dead&&abs(c.y-y)<1.79&&hypot(c.x-x,c.z-z)<c.def.d*.47+.39);
 function roomForPerson(x,y,z){
  return !crowd.some(n=>!n.seated&&!n.captured&&!n.dead&&abs(n.y-y)<1.8&&hypot(n.x-x,n.z-z)<.79)&&
   !parkedRigs.some(c=>!c.dead&&abs(c.y-y)<2.1&&hypot(c.x-x,c.z-z)<2.25)
 }
 function nearPet(x,y,z){
   let near=false;
   CityLife.pet.each(h=>{
     const pt=CityLife.pet.orbs.point(h);
     if(abs(pt.y-y)<1.7&&hypot(pt.x-x,pt.z-z)<.82)near=true
   });
   return near
 }
 function ground(item,v){
  const a=atan2(v.x,-v.z),cx=player.x,cz=player.z;
  const car=item.c||(item.group==='vehicle'?MotorNet.orbBody(item):null),rig=!!car?.rig,body=car?.def;
  const id=rig?14+car.support:-1;
  const [w,d,h]=rig?rideFoot(id):body?[body.w,body.d,body.h]:[.82,.82,1.79];
  const range=car?max(5,d*.65+2.5):3.56;
  const origin=V(cx,player.y+1.15,cz);
  for(let [offset,theta] of [[0,0],[1.9,0],[-1,0],[.3,.26],[.3,-.26],[3,.38],[3,-.38]]){
   const x=cx+sin(a+theta)*(range+offset),z=cz-cos(a+theta)*(range+offset);
   const y=terrainDeck(x,z,player.y+1.63);
   if(!Number.isFinite(y)||abs(y-player.y)>3.2&&id!==15)continue;
   if(id!==15&&(overWater(x,z)&&!bridgeTop(x,z,player.y+1.42)||isRiver(x,z)&&y<.09))continue;
   const delta=V(x,y+.96,z).sub(origin),distance=delta.length();
   if(scanRay(origin,delta.normalize(),distance-.32,false).o)continue;
   if(car){
    const spot=emptySlot(x,z,{kind:'ride',id,w,d,h},a,false,y);
    if(spot.err)continue;
    return {x,z,y:spot.y,a}
   }
   if(obAt(x,y+.09,z,.47,h)||carNear(x,y,z))continue;
   if((item.group==='person'||item.group==='pet')&&!roomForPerson(x,y,z))continue;
   if(item.group==='pet'&&(SchoolGuard.intercept(origin,V(x,y+.36,z),null,player,false)||
      abs(floorAt(x,y+.37,z,.15)-y)>.19||currentAt(x,z).h>y+.125||nearPet(x,y,z)))continue;
   return {x,y,z,a}
  }
  return null
 }
 // Intersect the standing volume, including steep downward shots where the
 // closest point on the ray to the chest is not on the visible silhouette.
 function personHit(n,a,v,r){
  const x=n.x-a.x,z=n.z-a.z,b=x*v.x+z*v.z,k=v.x*v.x+v.z*v.z,c=x*x+z*z-r*r;
  let lo=.04,hi=Infinity;
  if(k<1e-9){if(c>0)return Infinity}
  else{
   const disc=b*b-k*c;
   if(disc<0)return Infinity;
   const span=sqrt(disc);
   lo=max(lo,(b-span)/k);hi=(b+span)/k
  }
  const foot=n.y-a.y-.03,head=foot+1.91;
  if(abs(v.y)<1e-8){if(foot>0||head<0)return Infinity}
  else{lo=max(lo,min(foot/v.y,head/v.y));hi=min(hi,max(foot/v.y,head/v.y))}
  return lo<=hi?lo:Infinity
 }
 // Direct hits on a citizen beat an adjacent vehicle's aim padding, but
 // a real car surface or a wall in front of that citizen still blocks it.
 function find(x,y){
  const a=camera.position.clone(),v=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(a).normalize();
  const range=32+min(8,hypot(a.x-player.x,a.z-player.z)),wall=scanRay(a,v,range,false);
  const h=hitRay(a,v,wall.d,.25)[0];
  let target=h?{n:h.n,type:h.n.wild?'wild':'enemy',d:h.d,p:h.p}:null;
  function consider(n,type,mid,width,height){
   const delta=mid.clone().sub(a),s=delta.dot(v);
   if(s<.15||s>wall.d+width*.33)return;
   const q=a.clone().addScaledVector(v,s).sub(mid),d=s-width*.39;
   if((q.x*q.x+q.z*q.z)/(width*width)+q.y*q.y/(height*height)>1||target&&d>=target.d)return;
   target={n,type,d,p:mid}
  }
  for(const n of OrbWild.list)if(!n.dead&&!n.captured)
   consider(n,'wild',V(n.x,n.y+n.height*.5,n.z),n.radius+.34,n.height*.56+.24);
  let direct=null,assist=null;
  function human(n,peer){
   if(n.captured||n.pooled||n.dead||n.orbMasked||abs(n.x-a.x)>range+1||abs(n.z-a.z)>range+1)return;
   let d=personHit(n,a,v,.421);
   const soft=!Number.isFinite(d);
   if(soft)d=personHit(n,a,v,touchUI?.82:.646);
   const previous=soft?assist:direct;
   if(d>=wall.d||previous&&d>=previous.d)return;
   const p=V(n.x,n.y+(n.seated||n.courtSit?.72:.94),n.z);
   if(!clearPath(a,p,range+.6))return;
   const desc=peer?Partners.playerEcho(n):Partners.describe(n);
   if(!desc)return;
   const {n:actor,...person}=desc;
   const hit={n,type:'person',d,p,identity:n.rn,person,peer};
   if(soft)assist=hit;else direct=hit
  }
  for(const n of crowd)human(n);
  CityLife.npcs?.each(n=>human(n));
  if(Online.active)for(const n of Online.peers.values())if(n.hp>0&&!n.ride&&!n.transit&&!n.activity)human(n,n.id);
  CityLife.pet?.orbs?.targets((n,owner,key)=>{
    const p=CityLife.pet.orbs.point(n),v0=p.clone().sub(a),s=v0.dot(v);
    if(s<.05||s>wall.d+.12)return;
    const r=n.carried?.245:n.cat?.365:.475,half=n.carried?.29:n.cat?.35:.46;
    const u=a.clone().addScaledVector(v,s).sub(p);
    const miss=hypot(hypot(u.x,u.z)/r,u.y/half);
    const soft=miss>1;
    if(miss>(touchUI?1.64:1.28))return;
    const d=max(.01,s-r*.76),prev=soft?assist:direct;
    // A carrier and the owner's body meet at the back or wrists.
    // Prefer the animal only on the same side as the visible opening.
    if(d>=wall.d||prev&&d>=prev.d+(prev.n===owner?.12:0)||!clearPath(a,p,range+.6))return;
    const hit={n,type:'pet',p,d,key};
    if(soft)assist=hit;else direct=hit
  });
  const person=direct||assist;
  if(person&&(!target||person.d<target.d))target=person;
  function motor(c){
   if(!c||c===vehicle||c.dead||c.captured||c.cupBot||c.wyrm||c.jinjiang||abs(a.x-c.x)>range+12||abs(a.z-c.z)>range+12)return;
   if(c.rig){consider(c,'vehicle',V(c.x,c.y+.76,c.z),c.support===1?1.52:2.37,1.71);return}
   const hit=StreetDamage.carRay(c,a,v,wall.d,target&&target===direct?0:.154);
   if(hit&&(!target||target.d>hit.d))target={n:c,type:'vehicle',d:hit.d,p:a.clone().addScaledVector(v,hit.d)}
  }
  for(const c of cars)motor(c);
  for(const c of parkedRigs)motor(c);
  if(Online.active)MotorNet.orbVehicles(motor);
  // Reject targets that a third-person camera can see around the corner.
  if(target){
   const origin=V(player.x,player.y+1.41,player.z);
   if(target.type==='person'||target.type==='pet'){
    if(!clearPath(origin,target.p,33,true))target=null;
    else target.origin=origin
   }else{
    const delta=target.p.clone().sub(origin),d=delta.length();
    if(d>33||scanRay(origin,delta.normalize(),max(.08,d-.39),false).o)target=null
   }
  }
  return {target,v,end:wall.p}
 }
 function eligible(target){
  if(!target)return false;
  const {n,type,person,peer}=target;
  if(!n||n.dead||n.captured||n===vehicle)return false;
  if(type==='pet'){
    const pets=CityLife.pet.orbs;
    return pets.present(n,target.key)&&clearPath(target.origin,pets.point(n),33,true)
  }
  if(type==='person'){
    if(!peer&&(target.identity!==n.rn||Partners.describe(n)?.key!==person.key))return false;
    return clearPath(target.origin,V(n.x,n.y+.94,n.z),33,true)
  }
  if(type==='wild'&&!OrbWild.exposed(n))return false;
  if(type==='enemy'&&!(Online.active?FieldNet.units:monsters).includes(n))return false;
  return true
 }
 function chance(target){
   const n=target.n;
   if(target.type==='person'||target.type==='pet')return personChance;
   if(target.type==='vehicle')return MotorNet.orbChance?.(n)??.77;
   return .66+(n.top?clamp(1-n.hp/n.top):0)*.29
 }
 function result(state,index,p){
   const won=state==='caught',item=slots[index];
   if(roll){roll.end=won?100:0;roll.show=.64}
   if(won&&item){
     if(Online.active)Pack.gained(guard,'orb-'+index);
     flash('caught',p,item.color||aqua,.74);sfx('chime',.73);ring(p,1.66,aqua,.41);
     news(text('收服了 '+item.name+(item.echo?' · 留影':'')+'　·　朝空地再投一次放出',
        'Caught '+(item.en||item.name)+'　·　Throw again to release'),2.3);
   }else{
     flash('miss',p,amber);sfx('click',.41);
     if(state==='escaped')news(text('挣脱了！再试一次吧','It broke free!'));
     else if(state==='full')news(text('背包已满','Backpack full'));
     else if(now-lastMiss>2.4){
       lastMiss=now;news(state==='ground'?text('没投中，瞄准目标再试','Aim at the target and try again'):
         text('目标已离开，球已收回','Out of reach. Orb returned.'))
     }
   }
   if(!Online.active)Pack.refresh(guard)
 }
 function catchAt(target,p){
   if(target&&!eligible(target))return result('miss',-1,p);
   const n=target?.n,type=target?.type||'miss';
   if(Online.active){
     const m=type==='pet'?{key:target.key,breed:n.breed,x:p.x,y:p.y,z:p.z}:type==='miss'?{x:p.x,y:p.y,z:p.z}:type==='vehicle'?MotorNet.orbDescribe(n):type==='person'?
       {person:target.person,peer:target.peer,x:n.x,y:n.y,z:n.z}:{id:type==='wild'?n.den:n?.id};
     if(!m||!send('capture',{...m,type},{target,p}))result('miss',-1,p);
     return
   }
   if(!free())return result('full',-1,p);
   if(!target||Math.random()>=chance(target)){
     count--;changed();
     if(type==='person'&&!n.streetKey&&!target.person.echo)say(n,'差点就要住进球里了！',1.88);
     if(type==='wild')OrbWild.hurt(n,4,'orb');
     if(type==='enemy')wound(n,4,'orb');
     if(!count)guard.orbMode=false;
     result(n?'escaped':'ground',-1,p);return
   }
   let item;
   if(type==='pet'){
     item=petOrb(target.key,n.breed);
     if(item)CityLife.pet.orbs.sync([item])
   }else if(type==='vehicle')item=captureCar(n);
   else if(type==='person'){
     const details=Partners.capture(n);
     if(details)item={...details,group:'person',n};
     if(n===buddy)buddy=null
   }else{
     const mob=OrbWild.describe(n);
     if(mob&&(type!=='wild'||OrbWild.capture(n))){
       item={...mob,group:'mob',n};
       if(type==='enemy'){
        n.captured=n.dead=true;guard.waveKills++;
        for(let j=hazards.length-1;j>=0;j--)if(hazards[j].n===n)hazards.splice(j,1)
       }
     }
   }
   if(!item)return result('miss',-1,p);
   count--;store(item,true);result('caught',slots.indexOf(item),p)
 }
 function out(item,dst){
   flash('out',V(dst.x,dst.y+1,dst.z),item.color||aqua,.78);
   sfx('place',.6);
   if(held()&&(!selected()||selected()===item)){
     base();guard.orbMode=count>0
   }
   Pack.refresh(guard);Pack.saveBelt(guard);
   news(text('已放出 '+item.name+(item.group==='vehicle'?(touchUI?'　·　靠近上车':'　·　靠近后按提示上车'):''),
     'Released '+(item.en||item.name)))
 }
 function release(item,dst,index){
   if(slots[index]!==item)return;
   if(item.id==='dragon'){
     if(vehicle||gate)return;
     Firefriend.summon();return
   }
   const {x,y,z,a}=dst;
   const pet=item.group==='pet';
   if((item.group==='person'||pet)&&(!roomForPerson(x,y,z)||carNear(x,y,z)||obAt(x,y+.09,z,pet?.47:.34,1.78)||
      !clearPath(dst.origin,V(x,y+(pet?.36:.96),z))||pet&&(nearPet(x,y,z)||currentAt(x,z).h>y+.125||
        abs(floorAt(x,y+.37,z,.15)-y)>.19||SchoolGuard.intercept(dst.origin,V(x,y+.36,z),null,player)))){

     news(text('换个空地，球还在包里','Clear some space. The orb is safe.'));return
   }
   if(Online.active){
     if(!send('release',{index,dst:{x,y,z,a}},{}))news(text('稍后再试，球还在包里','Try again. The orb is safe.'));
     return
   }
   if(pet)CityLife.pet.orbs.sync([{...item,dst,ms:180000}]);
   else if(item.group==='vehicle')releaseCar(item,dst,a);
   else if(item.group==='person'){
     if(!Partners.release(item,x,y,z)){news(text('伙伴没有站稳 · 请换个空地','Find a clear space first'));return}
   }else if(!OrbWild.release(item,x,y,z))return;
   slots[index]=null;out(item,dst)
 }
 function cast(x,y){
  if(!held()||gate||director||paused||cooldown>0||shot||request||roll?.show>.3||cool>0)return;
  const item=selected();
  if(!item){
   if(typeof SchoolGuard!=='undefined'&&SchoolGuard.banned(player))return;
   if(!Pack.canGain(guard,'orb-'+next())){cool=.35;return}
   if(count<=0){toast('球用完啦！在路边寻找发光的精灵球');cool=.36;return}
  }
  const {target,v,end}=find(x,y),src=V(player.x+cos(player.a)*.26,player.y+1.38,player.z+sin(player.a)*.26);
  src.addScaledVector(forward(player.a),.48);
  let dst=null,to=target?.p||end;
  if(item){
   dst=ground(item,v);
   if(!dst&&item.id==='dragon')dst={x:player.x+sin(player.a)*4,z:player.z-cos(player.a)*4,y:player.y,a:player.a};
   if(!dst){toast(item.c?.support===1?'快艇需要一片水面':'空间不够，换个空旷的位置投出');cool=.3;return}
   if(item.group==='person'||item.group==='pet')dst.origin=V(player.x,player.y+1.15,player.z);
   to=V(dst.x,dst.y+.4,dst.z)
  }else{
   const n=target?.n;
   if(n&&(n.captain||n.giant||n.dragon||n.wyrm)){toast('首领无法收服');cool=.42;return}
   if(!target&&end.distanceTo(src)>31)to=src.clone().addScaledVector(v,31)
   const edge=typeof SchoolGuard!=='undefined'&&SchoolGuard.intercept(src,to,n,player);
   if(edge){trace(edge.from,edge.p,aqua,.135,.042);cool=.21;return}
  }
  const life=clamp(src.distanceTo(to)/29,.285,.91),color=item?.color||aqua;
  const fxBall=flash('ball',src,color,life+.02);
  shot={target,item,src,to:to.clone(),life,dst,index:selection,fxBall};
  player.strike=.225;kick=.046;lifting=.325;sfx('swing',.66);cooldown=life+.33;cool=life+.21;
  syncUI()
 }
 function tick(t){
  cooldown=max(0,cooldown-t);
  for(let i=fx.length-1;i>=0;i--)if((fx[i].age+=t)>=fx[i].life)fx.splice(i,1);
  if(request&&(request.age+=t)>6){
   const r=request;request=null;
   if(r.op==='commuter')r.done(-1);
   if(r.op==='supply')r.supply.age=-3;
   if(r.op==='capture')roll=null;
   news(text('街区回执延迟，正在同步背包','Syncing the backpack…'));
   Online.send({t:'orbs.sync'})
  }
  if(roll){
   roll.t+=t;
   if(roll.end!=null&&(roll.show-=t)<=0)roll=null
  }
  supplies(t);
  if(shot){
   const {fxBall,src,to,target,item,life,dst,index}=shot,s=clamp(fxBall.age/life);
   const n=target?.n;
   if(!item&&target?.type==='pet'){
    if(CityLife.pet.orbs.present(n,target.key))to.copy(CityLife.pet.orbs.point(n))
   }else if(!item&&n&&!n.dead&&hypot(n.x-to.x,n.z-to.z)<8){
    to.x=n.x;to.z=n.z;
    to.y=n.y+(target.type==='person'?.97:target.type==='vehicle'?(n.def?.h||1.65)*.5:(n.height||1.65)*.5)
   }
   if(!item&&typeof SchoolGuard!=='undefined'&&SchoolGuard.crossing(src,to,0,s,fxBall,n,true,aqua)){
    const i=fx.indexOf(fxBall);if(i>=0)fx.splice(i,1);
    shot=roll=null;syncUI()
   }else{
    fxBall.x=mix(src.x,to.x,s);fxBall.z=mix(src.z,to.z,s);
    fxBall.y=mix(src.y,to.y,s)+sin(s*PI)*min(1.36,life*1.42)
   }
   if(shot&&s>=1){
    if(!item&&target&&!shot.contact&&eligible(target)){
      shot.contact=true;
      roll={p:to,t:0,base:chance(target),end:null,show:0};
      ring(to,.89,aqua,.29);sfx('click',.45)
    }
    if(!shot.contact||roll.t>=1.38){
      shot=null;
      if(item)release(item,dst,index);else catchAt(target,to);
      syncUI()
    }
   }
  }
  Partners.tick(t);
  OrbWild.tick(t)
 }
 function draw(){
  if(!guard||gate==='home'||race?.cup||gate==='angling')return;
  OrbWild.draw();
  Partners.draw();
  if(typeof OrbView!=='undefined')OrbView.draw();
  for(const p of supply){
   const dx=p.x-camera.position.x,dz=p.z-camera.position.z;
   if(dx*dx+dz*dz>73*73)continue;
   if(typeof ArenaLoot!=='undefined'){
    // The magnet already animates prize capsules towards the collector.
    const moving=p.prize&&p.age>.29&&(hypot(player.x-p.x,player.z-p.z)<13||p.age>4);
    ArenaLoot.reward(p.x,p.y-(moving?.22:p.prize?.74:.69),p.z,'orb',ItemGrade.of('orb'),p.phase,moving);
    continue
   }
   const a=sim*1.72+p.phase,y=p.y+.12*sin(a*1.6);
   frag.add(trs(m1,p.x,y,p.z,.44,.43,.44,a),0x168b94,7);
   for(let k=0;k<8;k++){
    const q=a+k*TAU/8,co=cos(q),si=sin(q);
    dyn.add(trs(m1,p.x+si*.212,y+.052*si,p.z+co*.212,.141,.064,.06,q),k%2?amber:0xfff1b6,7);
    if(k%2===0)dyn.add(trs(m1,p.x+si*.363,y-.42,p.z+co*.363,.135,.028,.036,q),aqua,7)
   }
   dyn.add(trs(m1,p.x,y+.115,p.z,.304,.281,.304,a,0,.785),aqua,7)
  }
 }
 function marks(c){
  OrbView.paint();
  if(!guard||Online.arena||gate==='home'||race?.cup||gate==='angling')return;
  const text=(window.parkLanguage?.en?'Capture orb':'精灵球')+' ×'+packSize;
  for(const o of supply){
   if(hypot(c.x-o.x,c.z-o.z)>42||o.prize&&o.age>.29&&(hypot(player.x-o.x,player.z-o.z)<13||o.age>4))continue;
   const p=projected(o.x,o.y+1.33,o.z);
   if(p.in)worldText(text,p.x,p.y,ItemGrade.hud(ItemGrade.of('orb')),13)
  }
 }
 return {get count(){return count},get selection(){return selection},get serial(){return serial},get supply(){return supply},
  importData,receive,free,get roll(){return roll},get metCoder(){return metCoder},stationBlock,stationCatch,
  fx,slots,held,selected,status,hint,reset,setup,select,key,base,cast,tick,draw,marks,reward,fish}
})();
