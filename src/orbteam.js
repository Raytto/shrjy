// 伙伴球 · finite captures, three companions and a reusable dragon seal.
// State belongs to a single city run, including a temporary visit to free play.
const OrbTeam=(()=>{
 const slots=[null,null,null],fx=[],supply=[],sea=['泡泡鳐','灯笼团子'];
 const aqua=0x38e6bd,amber=0xffca59,personChance=.81;
 const fullText='你已收服满三个，不能再携带更多。先选一格放出来吧！';
 let count=10,selection=-1,serial=0,cooldown=0,shot=null,pending=false,spawnIn=0,metCoder=false;
 const held=()=>!!guard&&!vehicle&&guard.slot===4&&guard.orbMode!==false&&!race?.cup;
 const selected=()=>held()&&selection>=0?slots[selection]:null;
 const seal=()=>({id:'dragon',name:'烬羽 · 龙盘',color:0xff8d36,kind:'dragon'});
 function changed(){
  serial++;
  if(guard)guard.orbVersion=serial
 }
 function reset(){
  slots.fill(null);fx.length=supply.length=0;selection=-1;count=10;shot=null;cooldown=0;spawnIn=4;pending=metCoder=false;
  if(typeof OrbView!=='undefined')OrbView.clear();
  changed()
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
   if(u<worldLeft||u>east||v<north||v>south||overWater(u,v)||isRiver(u,v))continue;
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
   supply.splice(i,1);count+=10;flash('caught',o,amber);changed();sfx('chime',.52);
   toast('精灵球 +10　·　现有 '+count+' 个',1.99)
  }
 }
 function store(item){
  const k=slots.indexOf(null);
  if(k<0)return false;
  slots[k]=item;changed();return true
 }
 function dragon(g){
  if(!g.emberPact||slots.some(p=>p?.id==='dragon'))return;
  pending=!store(seal());
  if(pending)toast('已获得龙盘 · 腾出一个携带格后自动放入')
 }
 function fish(kind,color){
  const id=kind==='fish1'?0:1;
  return store({id:kind,kind,name:sea[id],color,group:'mob'})
 }
 // The surface simulation is suspended in transit. Settle the local throw on
 // impact, without disturbing the equipped item or any pending street cast.
 function stationBlock(){
  if(metCoder||!guard||guard.ended||!Subway.active())return '已结束';
  if(shot)return '出站后先完成地面投球';
  if(!slots.includes(null))return '三格已满，出站后先放出一位伙伴吧';
  return count?'':'球用完啦，出站后找发光的精灵球吧'
 }
 function stationCatch(){
  if(stationBlock())return -1;
  if(Math.random()>=personChance){count--;changed();return 0}
  const person=Partners.commuter();
  if(!person)return -1;
  count--;metCoder=guard.packNews=true;
  const item={...person,group:'person'};
  store(item);return slots.indexOf(item)+1
 }
 function status(){
  const item=selected();
  return item?['orb',item.name,item.id==='dragon'?'∞':'放出','#ffcd64','伙伴']:['orb','精灵球',count,'#62f8d1','收服']
 }
 function hint(){
  const item=selected();
  if(item)return (touchUI?'点击':'左键')+'投出 '+item.name+(item.id==='dragon'?' · 可反复召唤':'');
  if(!slots.includes(null))return touchUI?'三格已满 · 点击伙伴后放出':'三格已满 · Shift + 1 / 2 / 3 选择伙伴';
  if(!count)return '路边找发光的精灵球　每次 +10';
  return (touchUI?'点向':'瞄准后点击')+'小怪、路人或载具　·　精灵球 ×'+count
 }
 function base(){selection=-1;changed()}
 function select(i){
  if(!guard||guard.ended||i<0||i>=3||gate||paused||director||race?.cup)return;
  if(!slots[i]){toast('空携带格 · 用精灵球收服伙伴');return}
  if(vehicle){toast('下车后可投出伙伴');return}
  if(shot)return;
  beltPick(4,true);guard.orbMode=true;selection=i;changed();syncUI();
  toast(slots[i].name+'　·　对准前方空地投出',1.48);sfx('click')
 }
 function key(e,k){
  if(!guard||gate||director||race?.cup||paused||guard.ended)return false;
  let i=-1;
  if(e.shiftKey&&/^Digit[1-3]$/.test(k))i=Number(k.at(-1))-1;
  else if(k==='BracketLeft'||k==='BracketRight'){
   const dir=k==='BracketLeft'?-1:1,start=selection<0?(dir===1?2:0):selection;
   for(let j=1;j<=3;j++){const p=(start+j*dir+3)%3;if(slots[p]){i=p;break}}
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
 function ground(item,v){
  const a=atan2(v.x,-v.z),cx=player.x,cz=player.z;
  const car=item.c,rig=!!car?.rig,body=car?.def;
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
    const spot=emptySlot(x,z,{kind:'ride',id,w,d,h},a);
    if(spot.err)continue;
    return {x,z,y:spot.y,a}
   }
   if(obAt(x,y+.09,z,.47,h)||carNear(x,y,z))continue;
   if(item.group==='person'&&!roomForPerson(x,y,z))continue;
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
  let target=h&&{n:h.n,type:h.n.wild?'wild':'enemy',d:h.d,p:h.p};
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
  for(const n of crowd){
   if(n.seated||n.captured||n.pooled||n.dead||abs(n.x-a.x)>range+1||abs(n.z-a.z)>range+1)continue;
   let d=personHit(n,a,v,.39);
   const soft=!Number.isFinite(d);
   if(soft)d=personHit(n,a,v,touchUI?.76:.586);
   const previous=soft?assist:direct;
   if(d>=wall.d||previous&&d>=previous.d)continue;
   const p=V(n.x,n.y+.94,n.z);
   if(!clearPath(a,p,range+.6))continue;
   const hit={n,type:'person',d,p,identity:n.rn};
   if(soft)assist=hit;else direct=hit
  }
  const person=direct||assist;
  if(person&&(!target||person.d<target.d))target=person;
  for(const c of cars)if(!c.dead&&!c.captured&&!c.cupBot){
   const hit=StreetDamage.carRay(c,a,v,wall.d,target&&target===direct?0:.154);
   if(hit&&(!target||target.d>hit.d))target={n:c,type:'vehicle',d:hit.d,p:a.clone().addScaledVector(v,hit.d)}
  }
  for(const c of parkedRigs)if(!c.dead&&!c.captured&&!c.wyrm)
   consider(c,'vehicle',V(c.x,c.y+.76,c.z),c.support===1?1.52:2.37,1.71);
  // Reject targets that a third-person camera can see around the corner.
  if(target){
   const origin=V(player.x,player.y+1.41,player.z);
   if(target.type==='person'){
    if(!clearPath(origin,target.p,33,true))target=null;
    else target.origin=origin
   }else{
    const delta=target.p.clone().sub(origin),d=delta.length();
    if(d>33||scanRay(origin,delta.normalize(),max(.08,d-.39),false).o)target=null
   }
  }
  return {target,v,end:wall.p}
 }
 function catchAt(target,p){
  const n=target?.n,type=target?.type;
  if(!n||n.dead||n.captured||n===vehicle||type==='enemy'&&!monsters.includes(n)){
   flash('miss',p);toast('球落空了，瞄准身旁的目标再试');return
  }
  if(type==='person'&&(target.identity!==n.rn||!crowd.includes(n)||!Partners.describe(n)||
      !clearPath(target.origin,V(n.x,n.y+.94,n.z),33,true))){
   count++;changed();flash('miss',p);toast('目标已离开或被遮挡，球已收回');return
  }
  if(n.captain||n.giant||n.dragon||n.wyrm){flash('miss',p);toast('首领无法收服');return}
  const weakened=Number.isFinite(n.hp)&&n.top?clamp(1-n.hp/n.top):0;
  const chance=type==='vehicle'?1:type==='person'?personChance:.66+weakened*.29;
  if(Math.random()>=chance){
   flash('miss',p,amber);sfx('click');
   if(type==='person')say(n,'差点就要住进球里了！',1.88);
   if(type==='wild')OrbWild.hurt(n,4);
   if(type==='enemy')wound(n,4,'orb');
   toast('挣脱了！再试一次吧',1.69);return
  }
  if(!slots.includes(null)){count++;changed();toast(fullText);return}
  let item;
  if(type==='vehicle'){
   item=captureCar(n);
   if(!item){count++;changed();flash('miss',p);return}
  }else if(type==='person'){
   const details=Partners.capture(n);
   if(!details){count++;changed();flash('miss',p);return}
   item={...details,group:'person',n};
   if(n===buddy)buddy=null;
  }else{
   item={...OrbWild.describe(n),group:'mob',n};
   if(type==='wild')OrbWild.capture(n);
   else{
    n.captured=n.dead=true;
    guard.waveKills++;
    for(let j=hazards.length-1;j>=0;j--)if(hazards[j].n===n)hazards.splice(j,1)
   }
  }
  store(item);guard.packNews=true;
  flash('caught',p,item.color||aqua,.74);sfx('chime',.73);ring(p,1.66,aqua,.41);
  toast('收服了 '+item.name+'！　'+(touchUI?'点伙伴格再投出':'按 Shift + '+(slots.indexOf(item)+1)+' 选择伙伴'),2.52)
 }
 function release(item,dst,index){
  if(slots[index]!==item)return;
  if(item.id==='dragon'){
   if(vehicle||gate)return;
   Firefriend.summon()
  }else{
   const {x,y,z,a}=dst;
   if(item.group==='vehicle')releaseCar(item,dst,a);
   else if(item.group==='person'){
    if(!roomForPerson(x,y,z)||carNear(x,y,z)||
       !clearPath(dst.origin,V(x,y+.96,z))||!Partners.release(item,x,y,z)){
     toast('伙伴没有站稳 · 请换个空地');return
    }
   }
   else OrbWild.release(item,x,y,z);
   slots[index]=null;
   if(pending){slots[index]=seal();pending=false}
   toast('已放出 '+item.name+(item.group==='vehicle'?(touchUI?'　·　靠近上车':'　·　靠近按 F 上车'):''),1.85)
  }
  flash('out',V(dst.x,dst.y+1,dst.z),item.color||aqua,.78);
  sfx('place',.6);base()
 }
 function cast(x,y){
  if(!held()||gate||director||paused||cooldown>0||shot||cool>0)return;
  const item=selected();
  if(!item){
   if(!slots.includes(null)){toast(fullText);cool=.35;return}
   if(count<=0){toast('球用完啦！在路边寻找发光的精灵球');cool=.36;return}
  }
  const {target,v,end}=find(x,y),src=V(player.x+cos(player.a)*.26,player.y+1.38,player.z+sin(player.a)*.26);
  src.addScaledVector(forward(player.a),.48);
  let dst=null,to=target?.p||end;
  if(item){
   dst=ground(item,v);
   if(!dst&&item.id==='dragon')dst={x:player.x+sin(player.a)*4,z:player.z-cos(player.a)*4,y:player.y,a:player.a};
   if(!dst){toast(item.c?.support===1?'快艇需要一片水面':'空间不够，换个空旷的位置投出');cool=.3;return}
   if(item.group==='person')dst.origin=V(player.x,player.y+1.15,player.z);
   to=V(dst.x,dst.y+.4,dst.z)
  }else{
   const n=target?.n;
   if(n&&(n.captain||n.giant||n.dragon||n.wyrm)){toast('首领无法收服 · 击败天龙获得龙盘');cool=.42;return}
   if(target?.type==='person'&&!Partners.describe(n)){toast('对方暂时无法加入伙伴队伍');cool=.35;return}
   count--;changed()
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
  supplies(t);
  if(shot){
   const {fxBall,src,to,target,item,life,dst,index}=shot,s=clamp(fxBall.age/life);
   const n=target?.n;
   if(!item&&n&&!n.dead&&hypot(n.x-to.x,n.z-to.z)<8){
    to.x=n.x;to.z=n.z;
    to.y=n.y+(target.type==='person'?.97:target.type==='vehicle'?(n.def?.h||1.65)*.5:n.height*.5)
   }
   fxBall.x=mix(src.x,to.x,s);fxBall.z=mix(src.z,to.z,s);
   fxBall.y=mix(src.y,to.y,s)+sin(s*PI)*min(1.36,life*1.42);
   if(s>=1){
    shot=null;
    if(item)release(item,dst,index);else catchAt(target,to);
    syncUI()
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
 return {get count(){return count},get selection(){return selection},get serial(){return serial},get supply(){return supply},
  get metCoder(){return metCoder},stationBlock,stationCatch,
  fx,slots,held,selected,status,hint,reset,setup,dragon,select,key,base,cast,tick,draw,reward,fish}
})();
