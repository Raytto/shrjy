// Local pickups commit synchronously. Online receipts must match a request
// and the subsequent authoritative quantity increase. A manual choice wins.
const AutoEquip=(()=>{
 const requests=new Map();
 let spent=null,taken=null,choice=null,carried=null;
 let automatic=false;
 function disarm(){
   if(carried)carried.g.packOrder++;
   carried=null
 }
 function cancel(){
   disarm();
   if(automatic)return;
   if(typeof guard!=='undefined'&&guard)delete guard.pendingGain;
   spent=taken=choice=null;requests.clear()
 }
 function apply(g,id,shopShortcut=false){
   automatic=true;
   try{return Pack.gained(g,id,shopShortcut)}finally{automatic=false}
 }
 function available(){
   return guard&&guard.hp>0&&!guard.ended&&!paused&&!gate&&!director&&!vehicle&&!race?.cup&&
     !Online.arena&&(!Online.active||Online.connected&&!Online.me?.activity)&&
     !(typeof shootout!=='undefined'&&shootout)&&!player.stool
 }
 function release(){
   // Do not spend the next weapon or a capture orb on a held trigger.
   handFire=fireKey=false;
   if(typeof pressing!=='undefined'&&pressing&&!pressing.drag)pressing=null;
   if(typeof Controller!=='undefined')Controller.releaseTrigger?.();
   cool=max(cool,.15)
 }
 function hand(orb){
   if(!available())return false;
   const same=guard.slot===4&&guard.orbMode===orb&&OrbTeam.selection<0;
   if(orb)guard.orbFound=true;
   beltPick(4,true,false,orb?'orb':'fist');
   if(guard.slot!==4||guard.orbMode!==orb)return false;
   release();
   if(!same&&typeof CityLife!=='undefined')CityLife.signal?.(orb?'orb':'fists');
   return true
 }
 function request(id,distance){
   // A vehicle can collect a street drop. Remember its receipt without
   // interrupting the driver. Only tick() can equip after dismounting.
   if(!guard||guard.hp<=0||guard.ended||Online.arena||Online.me?.activity)return;
   requests.set(id,distance);
   if(requests.size>64)requests.delete(requests.keys().next().value)
 }
 function reconcile(g){
   if(!carried||g!==carried.g)return;
   const cells=g.packCells,{slot,back,id,path}=carried,current=cells.indexOf(id);
   if(g.hp<=0){carried=null;return}
   if(current>=0){
     if(current!==slot)carried.slot=-1;
     return
   }
   // Return the gun after using the last charge, provided both shortcuts
   // stayed where we left them. Never overwrite a later drag or trade.
   if(slot>=0&&cells[slot]===null&&cells[back]==='path-'+path){
     cells[slot]=cells[back];cells[back]=null;g.packOrder++;Pack.saveBelt?.(g)
   }
   carried=null
 }
 function held(g){
   return carried&&g===carried.g&&g.hp>0&&g.slot===0&&g.path===carried.path&&
     !vehicle&&!Online.arena&&g.packCells.includes(carried.id)?carried.id:null
 }
 const table={id:'street/table',tier:2};
 function art(g){
   if(g?.slot===5&&g.planPick===2&&g.mahjong&&!Online.arena&&!vehicle)return table;
   const key=held(g);
   if(!key)return null;
   if(!carried.art){
     const item=key==='slot-6'?'med':key.split('-')[1],ammo=key.startsWith('reserve-');
     if(key==='meal-0')return carried.art={id:'fish',tier:0};
     carried.art={id:ammo?ItemGrade.ammoArt(item):ItemGrade.streetWear(item),
       tier:ammo?ItemGrade.of(item):ItemGrade.outfit(item)}
   }
   return carried.art
 }
 function empty(g){
   if(g.slot!==0||held(g)||g.rushMode)return false;
   // A zero optimistic ammo count is not evidence that the room accepted
   // the last shot. A temporarily empty magazine with reserves is usable.
   return Online.active?FieldNet.empty(g.path):g.clip===0
 }
 function hold(g,id){
   g.slot=0;tool=0;
   carried={g,path:g.path,id,slot:g.packCells.indexOf(id),back:g.displacedPath?.id===id?g.displacedPath.back:-1};
   lifting=.76;
   release();syncUI()
 }
 function use(g){
   const id=held(g);
   if(!id||!available())return;
   release();
   Pack.useCarried(g,id)
 }
 function pickup(m){
   const distance=requests.get(m.id);requests.delete(m.id);
   if(distance==null||m.healed||m.kind&&!['gun','ammo','gear'].includes(m.kind))return;
   const g=guard,key=m.key;
   if(m.kind==='gear'&&OutfitData.catalog[key]?.cut)return;
   if(m.kind==='gear'||m.stored){
     const gear=m.kind==='gear',amount=gear?g.kit.items[key]:g.reserveAmmo?.[key];
     taken={key,distance,id:(gear?'wear-':'reserve-')+key,gear,before:amount||0};
     return gear
   }
   // Additional ammunition entering an existing live magazine is not
   // a new item. A dry gun made usable again can be handed back.
   if(m.kind==='ammo'&&!empty(g)&&FieldNet.ammo(key)>0)return;
   taken={key,distance,id:'path-'+key,gun:true,licensed:!!g.unlocked[key],before:FieldNet.ammo(key)}
 }
 function inventory(grant){
   const g=guard;
   reconcile(g);
   if(grant&&g.packCells.includes(grant)){
     taken=null;
     return apply(g,grant,true)
   }
   if(!taken)return;
   const pick=taken;taken=null;
   if(!g.hp||g.ended||Online.arena)return;
   if(pick.gun){
     if(!g.unlocked[pick.key]||pick.licensed&&FieldNet.ammo(pick.key)<=pick.before)return
   }else{
     const count=pick.gear?g.kit.items[pick.key]:g.reserveAmmo?.[pick.key];
     if(!(count>pick.before)||!g.packCells.includes(pick.id))return
   }
   if(choice&&choice.distance<=pick.distance){Pack.placeGain?.(g,pick.id);return}
   if(choice)Pack.placeGain?.(g,choice.id);
   choice=pick
 }
 function shot(k,seq){
   if(guard.slot===0&&guard.path===k&&!FieldNet.ammo(k))spent={key:k,seq,confirmed:false}
 }
 function confirm(ack,ammo,refused){
   if(!spent||!(ack>=spent.seq))return;
   if(refused||ammo?.[spent.key]!==0)spent=null;
   else spent.confirmed=true
 }
 function next(g){
   const keys=g.packCells.filter(k=>k?.startsWith('path-')).map(k=>k.slice(5));
   const start=keys.indexOf(g.path)+1;
   return [...keys.slice(start),...keys.slice(0,start),...Object.keys(g.unlocked)]
     .find(k=>k!==g.path&&g.unlocked[k]&&FieldNet.ammo(k)>0)
 }
 function tick(){
   if(!choice&&!spent?.confirmed)return;
   const g=guard;
   if(!available()){if(!g?.hp||g?.ended)cancel();return}
   const empty=spent?.confirmed&&g.slot===0&&g.path===spent.key&&!FieldNet.ammo(g.path);
   const pick=choice,picked=pick?.gun&&pick.key;
   choice=null;
   if(spent?.confirmed)spent=null;
   if(pick&&apply(g,pick.id)){
     if(picked)Online.notice((empty?'子弹耗尽 · ':'')+'拾取并切换到 '+g.gear.name+(g.reload>0?' · 装填中':''));
     else{
       const info=Pack.heldStatus(g,pick.id);
       Online.notice((pick.gear?Pack.txt('拾取 ','Picked up '):'')+info[1]+' · '+Pack.shortcut(g,pick.id,info[4]))
     }
     return
   }
   if(!empty)return;
   const old=g.gear.name,k=next(g);
   if(k){FieldNet.select(k,true);release()}
   else if(!hand(false))return;
   Online.notice(old+'子弹耗尽 · '+(k?'已切换到 '+g.gear.name:'所有枪已空，切换为拳头'))
 }
 return {cancel,disarm,release,available,hand,held,reconcile,art,empty,use,hold,request,pickup,inventory,shot,confirm,tick}
})();
