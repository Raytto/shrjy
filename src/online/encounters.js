// Shared street encounters. Visual motion is local, damage and all inventory
// changes are settled by the room. The clip is a subset of the total supply.
const FieldNet=(()=>{
 let poseGuns=[],units=[],drops=[],sites=[],fallen=[],bag={},guns={},homes=[],routes=[],tourPaid=0,serial=0,lastTip=0,lastImpact=0,restPoint=false;
 let hospitals=[],vests=[],shopPage='loadout',maxHp=80,askItem=null,localShot=0;
 const queued=new Map(),clips=new Map(),asked=new Map(),receipts=new Set();
 const hpTop={web:55,pup:88,moth:68,glob:125,ram:198};
 const send=(t,data={})=>Online.send({t:'field.'+t,...data});
 const ammo=k=>max(0,(bag.ammo?.[k]||0)-Array.from(queued.values()).reduce((n,v)=>n+(v===k?1:0),0));
 const empty=k=>bag.ammo?.[k]===0;
 const distance=(o,c=vehicle||player)=>hypot(c.x-o.x,c.z-o.z);
 const title=k=>(k==='storm'?'AK · ':'')+arsenal[k].names[0],money=n=>Online.money(n);
 const btn=(action,label,primary=false,disabled=false)=>'<button type="button" class="onBtn'+(primary?' primary':'')+'" data-field="'+action+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
 const row=(l,r)=>'<div class="onRow"><b>'+l+'</b><strong>'+r+'</strong></div>';
 const hint=t=>'<p class="onNote">'+t+'</p>';
 const card=t=>'<div class="onCard">'+t+'</div>';
 const site=i=>i>=1600?CDPlaces.marks.find(m=>m.id===i)?.short||'地标入口':districts[i].short;
 const idAt=i=>Number.isInteger(i)&&routes[i];
 function reset(){
   if(typeof OrbWild!=='undefined')OrbWild.disconnect?.();
   AutoEquip.cancel();
   if(guard)delete guard.streetAK;
   BossAtlas.reset();Hunt.reset();units=[];drops=[];sites=[];fallen=[];bag={};guns={};routes=[];homes=[];hospitals=[];vests=[];shopPage='loadout';askItem=null;
   serial=lastTip=lastImpact=localShot=0;restPoint=false;queued.clear();clips.clear();asked.clear();receipts.clear()
 }
 function join(){
   reset();bag={ammo:{pulse:20},home:null,kills:0,parcels:0};
   const g=guard;
   g.streetAK=!Online.arena;g.packCells.fill(null);g.rideRanks.fill(0);
   delete g.gearReturn;
   g.kit={rev:0,items:{},wear:{}};g.reserveAmmo={};g.unlocked={pulse:1};g.orbMode=g.orbFound=false;g.packNews=false;
   g.packCells[0]='slot-4';g.packCells[1]='path-pulse';g.restoreBelt=true;g.packOrder++;
   delete g.pendingGain;delete g.savedBelt;delete g.nextPick;delete g.specialStamp;
   g.packNoticed=new Set(g.packCells.filter(Boolean));syncUI()
 }
 function select(k,automatic=false){
   if(!Object.hasOwn(bag.ammo||{},k))return;
   if(!automatic)AutoEquip.cancel();
   const g=guard;clips.set(g.path,g.clip);
   const wait=cool;equip(k);cool=max(wait,.12);
   g.clip=min(g.gear.cap,clips.get(k)??g.gear.cap,ammo(k));
   if(!g.clip&&ammo(k)>0)refill();
   g.newTool=1.23;syncUI()
 }
 function load(g){return min(g.gear.cap,ammo(g.path))}
 function ready(g){
   if(Online.arena)return Arena.live&&Online.connected&&!ArenaKit.kit?.reload&&ArenaKit.current()?.id===g.path&&g.clip>0;
   if(!Online.connected||!Online.me?.hp||Online.me?.activity)return false;
   if(ammo(g.path)>0)return true;
   if(bag.ammo?.[g.path])return false; // Last round still awaiting acknowledgement.
   const t=performance.now();if(t-lastTip>2200){Online.notice('弹药用尽 · '+(touchUI?'点拳头近战，手机里可补给':padActive?'LB 切格，← 打开手机补给':'1 出拳，P 打开手机补给'));lastTip=t}
   return false
 }
 // Intersect the very same line segments used for walls and ballistics.
 // A vehicle body shields its occupants. For an ordinary shot, only one
 // occupied seat can be hit. The server applies cabin and armour reduction.
 function peerHit(o,v,limit,size,wall){
   let nearest=null;
   for(const peer of Online.peers.values()){
     if(!peer.hp||peer.activity||peer.ride&&peer.ride.id===Online.me.ride?.id)continue;
     if(peer.ride&&wall?.motorId===peer.ride.id){
       if(nearest&&nearest.d<limit-.01)continue;
       if(nearest&&nearest.seat<=peer.ride.seat)continue;
       nearest={id:peer.id,d:limit,p:o.clone().addScaledVector(v,limit),seat:peer.ride.seat};continue
     }
     const dx=peer.x-o.x,dy=peer.y+(peer.ride?1.12:.94)-o.y,dz=peer.z-o.z;
     const w=(peer.ride?.82:.425)+size,h=(peer.ride?.72:1)+size;
     const ix=1/(w*w),iy=1/(h*h),a=(v.x*v.x+v.z*v.z)*ix+v.y*v.y*iy;
     const b=(dx*v.x+dz*v.z)*ix+dy*v.y*iy,c=(dx*dx+dz*dz)*ix+dy*dy*iy-1;
     const disc=b*b-a*c;
     if(disc<0||b<0&&c>0)continue;
     const d=max(.035,(b-sqrt(disc))/a);
     if(d>limit||nearest&&d>=nearest.d)continue;
     nearest={id:peer.id,d,p:o.clone().addScaledVector(v,d)}
   }
   return nearest
 }
 function fire(k,p,target,rival,absorbed=false){
   if(Online.arena)return Arena.shot(k,p,target,rival);
   const seq=++serial;
   const wildlife=absorbed?{absorbed:true}:typeof OrbWild!=='undefined'&&OrbWild.proposal?.(k,p,target,rival);
   if(!send('shot',{gun:k,seq,rival:absorbed?null:rival,x:p.x,y:p.y,z:p.z,hit:!absorbed&&target?.net?target.id:null,...wildlife}))return false;
   queued.set(seq,k);localShot=seq;AutoEquip.shot(k,seq);
   if(!absorbed&&target?.net){guard.lastTarget=target;guard.tag=1.8;target.hurt=.12}
   return true
 }
 function confirm(ack,refused=false){
   for(const key of queued.keys())if(key<=ack)queued.delete(key);
   AutoEquip.confirm(ack,bag.ammo,refused);
   guard.clip=min(guard.clip,load(guard));guard.packOrder++
 }
 function inventory(m){
   const acquired=m.acquired,pickId=m.pickId;
   if(acquired){m={...m};delete m.acquired;delete m.pickId}
   if(m.patch){
     const {patch,removed,...next}=m;
     m={...bag,...next};
     for(const key of removed||[])delete m[key]
   }
   const g=guard;
   if(m.order!==bag.order)askItem=null;
   if(bag.job?.started&&routes[bag.job.id]?.[9]&&m.parcels>bag.parcels&&typeof CityLife!=='undefined')
     CityLife.delivered?.(routes[bag.job.id]);
   bag=m;BossAtlas.inventory(m);g.kills=bag.kills;g.maxHP=maxHp;g.maxWard=75;g.ward=bag.armor||0;g.hp=m.hp;
   for(const k of Object.keys(g.unlocked))if(!Object.hasOwn(bag.ammo,k)){
     delete g.unlocked[k];clips.delete(k)
   }
   for(const k of Object.keys(bag.ammo))if(arsenal[k])g.unlocked[k]=arsenal[k].lo;
   if(!g.unlocked[g.path]&&g.path!=='pulse')select('pulse');
   if(m.orbs)OrbTeam.importData(m.orbs,g);
   const firstGun=g.restoreBelt&&!Online.arena&&!m.arrived&&m.firstGun;
   Pack.syncKit(g,m);
   if(firstGun&&ammo(firstGun)>0)select(firstGun,true);
   if(typeof Angling!=='undefined')Angling.syncNet?.(g,m);
   serial=max(serial,m.ack||0);
   confirm(m.ack);
   Online.me.hp=m.hp;
   AutoEquip.inventory(acquired&&pickId>=(g.nextPick||0)?acquired:null);
   if(acquired&&Number.isSafeInteger(pickId))g.nextPick=max(g.nextPick||0,pickId+1);
   if(!g.clip&&ammo(g.path)>0&&g.slot===0)refill();
   g.packOrder++;syncUI();
   const page={'装备商店':'kit','蓉城跑腿':'jobs','蓉城外卖':'takeout','我的公寓':'housing'}[Online.page];
   if(page){
     const y=$('onContent').scrollTop;open(page,true);$('onContent').scrollTop=y
   }
 }
 // A checkpoint carries absolute combat totals, never replayable rewards.
 // Do not run pickup, gear switching or delivery side effects a second time.
 function assetDelta(update,cashChanged=false){
   if(!Online.me||!bag.ammo)return;
   if(update){
     if(update.kills!=null)guard.kills=bag.kills=update.kills;
     if(update.hp!=null)guard.hp=Online.me.hp=bag.hp=update.hp;
     if(update.armor!=null)guard.ward=bag.armor=update.armor;
     if(update.ammo&&update.ack>=(bag.ack||0)){
       bag.ammo=update.ammo;bag.ack=update.ack;
       // Shots still awaiting confirmation stay deducted by ammo().
       guard.clip=min(guard.clip,load(guard))
     }
   }
   // The final wallet checkpoint may arrive after the bag where the
   // sale was made. Refresh the amount without resetting a pending drag.
   const total=cashChanged&&$('packMoney');
   if(total)total.textContent=money(Online.me.cash);
   if(!cashChanged||!['装备商店','我的公寓'].includes(Online.page))return;
   const el=$('onContent');if(!el)return;
   const y=el.scrollTop,focused=document.activeElement?.dataset?.field;
   const offer=el.querySelector('[data-field^="home-"]')?.dataset.field;
   el.innerHTML=offer?houseOffer(Number(offer.slice(5))):balanceRow()+(Online.page==='装备商店'?kit():housing());
   if(focused)el.querySelector('[data-field="'+focused+'"]')?.focus({preventScroll:true});
   el.scrollTop=y
 }
 const Hunt=createHunt(()=>units,send);
 function sync(m){
   Hunt.update(m.targets,m.targetsHi);
   const old=new Map(units.map(n=>[n.id,n]));
   units=m.units.map(([id,kind,x,y,z,a,hp,hit,owner,epoch,number,stop,meta])=>{
     const fly=kind==='moth',height=fauna[kind][3];
     let ground=floorAt(x,y+.4,z,.34);
     if(!Number.isFinite(ground)||abs(ground-y)>4)ground=y;
     const dest=ground+(meta?.[4]??(fly?2.4:0));
     const n=old.get(id)||{net:true,id,kind,x,y:dest,z,a,size:1,top:hpTop[kind],height,radius:fauna[kind][4],walk:0,hurt:0,wind:0,phase:1,spawn:.41};
     if(hit&&hp<n.hp)n.hurt=.15;
     const predict=owner===n.owner&&epoch===n.epoch&&n.number>number&&performance.now()-n.decision<450&&
       !stop&&hypot(x-n.tx,z-n.tz)<3;
     Object.assign(n,{hp,owner,epoch,stop});
     if(!predict)Object.assign(n,{number,ground:y,tx:x,ty:dest,tz:z,ta:a});
     if(meta)BossView.sync(n,meta);
     return n
   });
   drops=m.drops;
   const ids=new Set(drops.map(o=>o.id));
   for(const id of asked.keys())if(typeof id==='number'&&!ids.has(id))asked.delete(id);
   for(const o of drops)o.floor=floorAt(o.x,o.y+.35,o.z)
 }
 function receive(m){
   switch(m.t){
    case 'field.clothes':return ClothesShop.receipt(m);
    case 'field.streetCrash':return StreetImpacts.receive(m);
    case 'field.eating':return Daylife.eating(m.id,m.order,m.ms);
    case 'field.mealEnd':return Daylife.cancelled(m.order,m.reason);
    case 'field.meal':return Daylife.served(m.id,m.amount,m.order,'',m.energy);
    case 'field.find':return Hunt.find(m);
    case 'field.boss':return BossAtlas.update(m.states);
    case 'field.blast':return BossView.blast(units.find(n=>n.id===m.unit),m);
    case 'field.wild':return OrbWild.apply(m);
    case 'field.parkBoat':return ParkBoats.sync(m);
    case 'field.coaster':return CDPlaces.coaster.sync(m);
    case 'field.wildAllies':return OrbWild.peers(m);
    case 'field.init':
      if(m.wildlife&&typeof OrbWild!=='undefined')OrbWild.connect(m.wildlife);
      BossAtlas.init(m);Hunt.setup(m);hospitals=m.hospitals||[];vests=m.vests||[];maxHp=m.maxHp||80;HospitalNet.set(hospitals);guns=m.guns;poseGuns=Object.keys(guns);routes=m.routes;tourPaid=m.tourPaid||0;homes=m.homes;queued.clear();return;
    case 'field.outfit':{
      const other=Online.peers.get(m.id);
      if(other)other.outfit=m.wear;
      return
    }
    case 'field.float':case 'field.catchResult':return Angling.response(m);
    case 'field.freshResult':return freshFishResult(m);
    case 'field.bag':return inventory(m);
    case 'field.ammo':
      bag.ack=max(bag.ack||0,m.ack||0);
      if(Object.hasOwn(bag.ammo,m.k))bag.ammo[m.k]=m.left;
      if(m.refused&&queued.get(m.ack)===m.k){
        if(m.k===guard.path)guard.clip++;
        else if(clips.has(m.k))clips.set(m.k,clips.get(m.k)+1)
      }
      confirm(m.ack,m.refused);return;
    case 'field.s':return sync(m);
    case 'field.sites':
      sites=m.sites;fallen=[];
      for(const site of sites){
        site.floor=floorAt(site.x,site.y+.25,site.z);
        for(const o of site.items){
          o.floor=floorAt(o.x,o.y+.25,o.z);o.site=site.id;o.ready=site.ready;o.until=site.until;
          o.locked=site.owner===Online.me.id;fallen.push(o)
        }
      }
      for(const id of asked.keys())if(typeof id==='string'&&!fallen.some(o=>o.id===id))asked.delete(id);
      atlasTime=-10;return;
    case 'field.safe':bag.shieldUntil=m.until;return;
    case 'field.heal':guard.hp=Online.me.hp=bag.hp=m.hp;return;
    case 'field.hit':{
      if(m.impactId!=null){
        if(!Number.isSafeInteger(m.impactId)||m.impactId<=lastImpact)return;
        lastImpact=m.impactId
      }
      const p=m.unit!=null?units.find(n=>n.id===m.unit):Online.peers.get(m.id);hitTick=now+.18;
      impactNumber(p,m.hpLoss??m.amount,m.armorLoss??0,
        {person:m.unit==null,helmet:m.helmet,down:m.down,generic:m.hpLoss==null});
      return
    }
    case 'field.hurt':
      guard.ward=bag.armor=m.armor||0;bag.hp=m.hp;
      guard.hp=Online.me.hp=m.hp;guard.hurt=.64;guard.hurtAngle=atan2(m.x-player.x,player.z-m.z);
      shaking=max(shaking,.08);sfx('bonk',.6);
      if(!m.hp){cancelInput();if(gate==='phone')Online.close();else if(gate==='pack')closeSheet(true)}
      else if(m.by!=null){
        const by=Online.bySlot.get(m.by);
        if(by&&performance.now()-lastTip>2000){Online.notice(by.name+' 击中了你　−'+m.amount);lastTip=performance.now()}
      }
      return;
    case 'field.trace':{
      const p=Online.bySlot.get(m.slot);if(!p)return;
      const color=arsenal[m.k]?.color||0xffcf76;
      p.flash=.105;
      const end=V(m.x,m.y,m.z);
      trace(V(p.x,p.y+1.36,p.z),end,color,.125,.034);
      if(m.stopped===1)streetShotEcho(p,end);
      if(!Online.arena&&!p.offline&&!p.activity&&p.hp>0&&typeof CityLife!=='undefined')
        CityLife.alarmNoise?.(p,'gun',m.k==='shell'||!!p.ride);
      return
    }
    case 'field.kill':{
      const n=units.find(n=>n.id===m.id);
      if(n){
        if(!Online.arena)CityLife.cheer('kill',n,n.dragon?'dragon':n.kind);
        const q=enemyCenter(n);ring(q,1.7,fauna[n.kind][10],.24);
        for(let j=0;j<9;j++)spark(q,rr(1.1,4.1),fauna[n.kind][9]);
        units=units.filter(o=>o!==n)
      }
      return
    }
    case 'field.taken':{
      // A partial stack can be taken again only after another request.
      if(receipts.has(m.id)&&!asked.has(m.id))return;
      if(receipts.size>=128)receipts.delete(receipts.values().next().value);
      receipts.add(m.id);
      const gearInHand=AutoEquip.pickup(m);
      drops=drops.filter(o=>o.id!==m.id);asked.delete(m.id);sfx('chime',.7);guard.bloom=.24;
      if(m.kind){
        fallen=fallen.filter(o=>o.id!==m.id);
        if(m.healed)Online.notice(Pack.txt('背包已满 · 就地急救　生命 +','Bag full · First aid +')+m.healed);
        else if(m.kind==='gear'){
          const item=OutfitData.catalog[m.key];
          const worn=item.slot==='bag'&&!guard.kit.wear.bag;
          if(worn||!gearInHand)Online.notice((worn?Pack.txt('自动穿戴 ','Equipped '):Pack.txt('拾取 ','Picked up '))+Pack.itemName(m.key))
        }
        if(m.kind==='gun')Online.notice('拾取 '+title(m.key));
        if(m.kind==='plate')Online.notice('拾取护甲片　+'+m.qty);
        if(m.kind==='ammo')Online.notice(title(m.key)+'　+'+m.qty+' 发'+(m.stored?' · 已存入备用弹药':''));
        return
      }
      Online.notice((Object.hasOwn(bag.ammo,m.key)?'补充 ':'获得 ')+title(m.key)+'　+'+m.qty+' 发');return
    }
   }
 }
 function tick(t){
   if(!Online.me||Online.arena)return;
   const g=guard;g.hp=Online.me.hp;g.ward=bag.armor||0;
   AutoEquip.tick();Pack.flushGain?.(guard);
   if(Online.me.activity){units=[];drops=[];return}
   Hunt.tick();
   const f=1-exp(-t*11);
   for(const n of units){
      const d=hypot(n.tx-n.x,n.tz-n.z);
      n.x+=(n.tx-n.x)*f;n.z+=(n.tz-n.z)*f;n.y+=(n.ty-n.y)*f;
      n.a+=ang(n.a,n.ta)*f;
      n.walk+=min(t*8,d*f*3)+t*(n.kind==='moth'?3.4:.24);
      n.spawn=max(0,n.spawn-t);n.hurt=max(0,n.hurt-t);
      if(n.bounty)BossView.animate(n,t,d*f)
   }
   if(gate||!Online.connected||!g.hp)return;
   const time=performance.now();
   // Medkits use the same approach radius as weapon drops. Stay within
   // the authority's 3.5 m reach and retain the floor and ownership tests.
   for(const o of fallen)if(!o.locked&&Online.serverNow>=o.ready&&Online.serverNow<o.until&&
     distance(o)<(o.kind==='gear'&&o.key==='med'?3.45:2.35)&&
     abs(o.y-(vehicle||player).y)<2.6&&time-(asked.get(o.id)||-1e4)>1300){
     asked.set(o.id,time);if(send('take',{id:o.id}))AutoEquip.request(o.id,distance(o))
   }
   for(const o of drops)if(distance(o)<3.45&&abs(o.y-(vehicle||player).y)<4.9&&time-(asked.get(o.id)||-1e4)>1050){
     asked.set(o.id,time);if(send('take',{id:o.id}))AutoEquip.request(o.id,distance(o))
   }
 }
 const cross=M();
 const {dropArt,dropGrade}=ItemGrade;
 const dropTint=o=>o.kind==='cash'?'#ffce63':ItemGrade.hud(dropGrade(o));
 const dropName=o=>o.kind==='gear'?Pack.itemName(o.key):o.kind==='gun'?title(o.key):o.kind==='cash'?money(o.qty):o.kind==='plate'?'护甲片 +'+o.qty:title(o.key)+' · '+o.qty+' 发';
 function draw(){
   if(!Online.me||Online.me.activity)return;
   for(const n of units)if(n.bounty)BossView.draw(n);else beast(n);
   for(const q of sites){
     if(q.loose||q.until<=Online.serverNow)continue;
     const y=floorAt(q.x,q.y+.25,q.z);
     // A small stone marker stays after the stretcher has gone. Never collides.
     const h=clamp((Online.serverNow-q.ready-3200)/570);
     if(!h)continue;
     trs(cross,q.x,y,q.z,1,h,1,-camera.rotation.y);
     model(cross,0,.09,0,.61,.18,.46,0x495360);
     model(cross,0,.72,0,.17,1.18,.14,0xe5e6df);
     model(cross,0,.947,0,.79,.16,.15,0xe5e6df);
     model(cross,0,.94,0,.196,.195,.165,q.id===bag.lastFall?.id?0xffba55:0x6ad9f0,7)
   }
   for(const o of fallen)if(o.until>Online.serverNow){
     o.floor=floorAt(o.x,o.y+.25,o.z);
     ArenaLoot.reward(o.x,o.floor,o.z,dropArt(o),dropGrade(o),o.phase)
   }
   for(const o of drops)ArenaLoot.reward(o.x,Number.isFinite(o.floor)?o.floor:o.y,o.z,ItemGrade.streetWeapon(o.key),ItemGrade.of(o.key),o.id);
 }
 // The server still tests the actual handover point. Only substitute a
 // local waypoint while walking inside D4. Never book a cab to a stair.
 function onFootExit(){
   if(!player||vehicle||player.fly||player.swim)return;
   const b=D4Access.at(player.x,player.z);if(!b?.westStairs||b.fall)return;
   const X=player.x-b.x,Z=player.z-b.z,u=X*b.co-Z*b.si,v=Z*b.co+X*b.si;
   if(abs(u)>32.6||abs(v)>36.5||player.y<-.3||player.y>b.step*4+.6)return;
   if(player.y<.9){
     // West arcade crest is 0.775 m high. The two east sliding doors
     // sit 4.042 m in from the centres of the north and south wings.
     const [x,z]=worldPair(b,u<0?-33.1:33.1,u<0?0:Math.sign(v)*21.675);
     return {x,z,y:.1,label:'先出 D4 大厅'}
   }
   const l=ceil((player.y-.35)/b.step)-1;
   let best,near=Infinity;
   for(const levels of [b.stairStops,b.eastSouth,...b.westStairs.map(s=>s.levels)]){
     const flight=levels?.[l];
     if(!flight||[flight.half,flight.back,...flight.steps].some(o=>o.dead||o.falling))continue;
     const step=flight.steps[player.y-l*b.step>b.step*.53?19:9];
     if(!step)continue;
     const d=hypot(step.x-player.x,step.z-player.z);
     if(d<near){near=d;best={x:step.x,y:step.y,z:step.z,label:'楼梯 · 下到一楼'}}
   }
   return best
 }
 function goal(){
   if(!Online.active&&Online.solo)return Online.solo.workTarget;
   const drive=MotorNet.driver.goals();
   if(drive)return drive;
   const j=bag.job,r=idAt(j?.id);
   if(r)return parcelGoal(j,r);
   const h=homes[bag.home];
   return restPoint&&h?{x:h[2],z:h[3],label:'回家 · '+site(h[1])}:null
 }
 function parcelGoal(j,r){
   const i=j.started?4:1,exit=onFootExit();
   return {x:r[i+1],z:r[i+2],label:r[9]?(j.started?'送餐 · '+site(r[i]):'取餐 · '+r[9]):(j.started?'送件':'取件')+' · '+site(r[i]),
     ...exit,indoor:!!exit,task:'courier',stage:j.started?'2 / 2':'1 / 2',start:j.accepted||j.started,fee:r[7]}
 }
 function marks(c){
   if(typeof RiverSport!=='undefined'&&RiverSport.active())return;
   if(Online.me.activity)return;
   for(const n of units)if(n.bounty)BossView.marks(n,c);
   const target=goal();
   if(target){
     const {x,z,label}=target,dist=round(distance(target,c)),p=projected(x,target.indoor?target.y+1.75:terrainDeck(x,z)+3.4,z);
     const title=label+'　'+dist+' m',tint=target.aboard?'#81f9d0':'#ffdc7a';
     if(p.in)worldText(title,clamp(p.x,80,W-80),max(78,p.y-5),tint,15);
     else offPin(target,c,tint,target.indoor&&H>W?.65:.92,title);
     if(!target.task&&dist<35)restPoint=false
   }
   if(bag.lastFall&&bag.lastFall.until>Online.serverNow&&distance(bag.lastFall,c)>6){
     const q=bag.lastFall,dist=round(distance(q,c)),p=projected(q.x,q.y+2.35,q.z);
     const text=(window.parkLanguage.en?'Last fall':'上次倒下')+' · '+dist+' m';
     if(p.in)worldText(text,p.x,max(84,p.y-8),'#ffb561',14);
     else offPin(q,c,'#ffb561',.83,text)
   }
   for(const o of fallen){
     if(distance(o,c)>32||o.until<=Online.serverNow)continue;
     const p=projected(o.x,o.floor+1.05+.35*(o.phase%3),o.z);
     if(p.in&&(typeof ClassroomSeats==='undefined'||ClassroomSeats.visibleDrop(o)))worldText(dropName(o),p.x,p.y,dropTint(o),13)
   }
   for(const o of drops){
     if(distance(o,c)>42)continue;
     const p=projected(o.x,o.floor+2.08,o.z);
     if(p.in&&(typeof ClassroomSeats==='undefined'||ClassroomSeats.visibleDrop(o)))worldText(title(o.key)+' ×'+o.qty,p.x,p.y,ItemGrade.hud(ItemGrade.of(o.key)),13)
   }
 }
 function hud(g){
   if(Online.arena)return Arena.hud();
   const n=bag.kills||0,j=goal();
   put('roundLabel',gate==='auth'?'ONLINE':'ONLINE   /   '+(Online.peers.size+1)+' 人在线');
   put('killcount','× '+n);
   put('roundName',placeName(vehicle||player));
   StreetHud.task(j);
   put('record','送达 '+(bag.parcels||0)+' 单');
   const safe=clamp(ceil(((bag.shieldUntil||0)-Online.serverNow)/1000),0,15);
   put('shieldNumber',safe?'保护 '+safe+' s':'护甲 '+g.ward);put('runTime',round(Online.latency)+' ms');
   fillID('waveProgress',((bag.parcels||0)%6)/6);
   put('legendHint','');
 }
 const emergency=()=>!!(bag.ammo&&guns.pulse)&&Online.me.cash<guns.pulse[3]&&!Object.keys(bag.ammo).some(k=>ammo(k));
 function summary(){
   const dest=goal(),app=dest?.task==='driver'?'driver':dest&&!bag.job?'housing':routes[bag.job?.id]?.[9]?'takeout':'jobs';
   return '<button type="button" id="onEmergency" data-app="emergency" class="onBtn primary"'+(emergency()?'':' hidden')+'>应急手枪弹 8 发 · 去免费领取</button>'+
    (dest?'<button data-app="'+app+'" class="onBtn">'+Online.esc(dest.label)+' · '+round(distance(dest))+' m</button>':'')+
    hint('已击退 '+bag.kills+' 只异兽　·　已送达 '+bag.parcels+' 单')
 }
 const labelled=(id,text,t)=>'<span class="onGun" data-grade="'+t+'" title="'+ItemGrade.name(t)+'" style="color:'+ItemGrade.hud(t)+'">'+glyph(id)+text+'</span>';
 const art=k=>labelled(k,title(k),ItemGrade.of(k));
 const wearArt=k=>labelled('wear'+OutfitData.catalog[k].slot,Pack.itemName(k),ItemGrade.outfit(k));
 const account=()=>Online.me||Online.solo;
 const quote=n=>ItemPrice.tag(n,account().cash,money);
 function kit(){
   const local=!Online.me,u=account(),g=guard;
   const stock=local?g.unlocked:bag.ammo,plates=local?OutfitData.vests:vests,list=local?OutfitData.guns:guns;
   const armor=local?floor(g.ward):bag.armor,hpCap=local?g.maxHP:maxHp;
   const vestArt=i=>labelled('vest',plates[i][0],1+Number(i));
   const poverty=!local&&emergency();
   const tabs=[['loadout','我的装备'],['guns','枪械'],['armor','防弹衣'],['wear',Pack.txt('随身物品','Gear')]];
   const nav='<div class="onShopTabs">'+tabs.map(([id,text])=>btn('tab-'+id,text,shopPage===id)).join('')+'</div>';
   const owns=k=>local?!!stock[k]:Object.hasOwn(stock,k);
   const costButton=(key,cost)=>btn(key,u.cash<cost?'还差 '+money(cost-u.cash):'购买　'+quote(cost),true,u.cash<cost);
   const equipped=k=>g.slot===0&&g.path===k&&!AutoEquip.held?.(g);
   const selectBtn=k=>btn('select-'+k,equipped(k)?'使用中':'装备',true,equipped(k));
   const stats=k=>{
     const s=gearStats(k,g.level);
     return arsenal[k].tag+'　·　弹匣 '+s.cap+' 发　·　伤害 '+s.hit+(s.pellets>1?' × '+s.pellets:'')
   };
   if(askItem){
     const {kind,k}=askItem,gear=kind==='gear',gun=kind==='gun';
     const item=gear&&OutfitData.catalog[k],amount=gear?item.price:gun?list[k][4]:plates[k][2];
     const detail=gear?Pack.description(k):gun?(local?stats(k):'倒下不掉枪，随附 '+list[k][2]+' 发弹药。'):
        '立即穿戴，替换当前防弹衣。护甲变为 '+plates[k][1]+' 点。';
     return (gear?nav:'')+card(row(gear?wearArt(k):gun?art(k):vestArt(k),quote(amount))+hint(detail)+
      row('购买后余额',money(max(0,u.cash-amount)))+'<div class="onGrid">'+btn('tab-'+shopPage,'取消')+btn('pay','确认购买',true,u.cash<amount)+'</div>')
   }
   if(shopPage==='wear')return nav+hint(Pack.txt('首个背包自动穿戴，其他物品可在背包中使用。','Your first pack equips automatically. Open inventory to use your gear.'))+
     Object.entries(OutfitData.catalog).filter(([,item])=>!item.bound&&!item.stall).map(([k,item])=>card(row(wearArt(k),quote(item.price))+
       hint(Pack.description(k))+costButton('gear-'+k,item.price))).join('');
   const soloHint=g.rushMode?'火力全开已提供全部枪械和护甲，切回常规进度后可购买。':'本局解锁，弹匣打空自动换弹。';
   if(shopPage==='guns')return nav+hint(local?soloHint:'每件武器自带一包弹药。街头拾取也能解锁，倒下后保留。'+Pack.txt('高阶首领抵抗轻武器，建议带 AK。',' Elite bosses resist light arms. Bring an AK.'))+
     Object.entries(list).map(([k,[power,,pack,price,cost]])=>card(row(art(k),owns(k)?'已拥有':quote(cost))+
       hint(local?stats(k):(bag.reserve?.[k]?'备用 '+bag.reserve[k]+' 发 · ':'')+arsenal[k].tag+'　·　对异兽 '+power+' 伤害　·　补给 '+pack+' 发 '+quote(price))+
       (owns(k)?selectBtn(k):costButton('gun-'+k,cost)))).join('');
   if(shopPage==='armor')return nav+row('当前护甲',armor+' / '+(local?g.maxWard:75))+
     hint(local&&g.rushMode?soloHint:'每点护甲抵消 1 点伤害。购买后立即穿戴，替换现有护甲。')+
     plates.map(([name,n,price],i)=>card(row(vestArt(i),quote(price))+
       '<div class="onArmor"><i style="width:'+round(n/75*100)+'%"></i></div>'+hint('护甲 '+n+' 点')+
       (armor>=n?btn('none',armor===n?'已穿戴':'已穿戴更强护甲',false,true):costButton('vest-'+i,price)))).join('');
   return nav+card(row('生命 '+u.hp+' / '+hpCap,'护甲 '+armor)+
     btn('buy-aid',u.hp>=hpCap?'体力已满':'使用急救包　'+quote(25),false,u.hp>=hpCap||u.cash<25))+
    Object.keys(list).filter(owns).map(k=>{
      if(local)return card(row(art(k),'Lv.'+g.unlocked[k])+hint(stats(k))+selectBtn(k));
      const rescue=poverty&&k==='pulse';
      const [, ,pack,price]=guns[k],bulk=['storm','pulse','rapid'].includes(k)&&!rescue&&ammo(k)+pack*6<=999;
      return card(row(art(k),ammo(k)+' 发')+
       '<div class="onGrid">'+selectBtn(k)+btn('buy-'+k,rescue?'应急 8 发 · 免费':'+'+guns[k][2]+' 发　'+quote(guns[k][3]),rescue)+'</div>'+
       (bulk?btn('bulk-'+k,Pack.txt('整箱补给','Ammo box')+'　+'+(pack*6)+Pack.txt(' 发',' rds')+'　'+quote(price*6),false,Online.me.cash<price*6):''))
    }).join('')+hint(local?soloHint:'弹药数量含弹匣。拾取异兽掉落的光柱可获得枪和弹药，清剿铸角犀有机会获得重型武器。')
 }
 function jobs(food=false,local=null){
   return jobList(food,local||bag,local?.routes||routes,local?.tourPaid??tourPaid)
 }
 function jobList(food,bag,routes,tourPaid){
   const j=bag.job,stamps=routes.filter(r=>r[8]),got=i=>!!((bag.cityStamps||0)&(1<<(i-1)));
   const total=stamps.filter(r=>got(r[8])).length;
   const next=6-((bag.parcels||0)%6);
   const bike=food&&MotorNet.riderInfo();
   if(j&&!!routes[j.id]?.[9]!==food)return card(hint('已有进行中的'+(food?'跑腿':'外卖')+'订单，一次只能接一单。')+
     btn('switch',food?'查看跑腿订单':'查看外卖订单',true));
   return (food&&!j?hint(bike.owned?'首单赠骑手黄外套。接单免费送电瓶车，也可稍后换车。':'首单送电瓶车和骑手黄外套，送完也归你。'):'')+
    hint((food?'步行、骑车或开车，在小吃摊 14 米内取餐，到收餐点 24 米内送达。':'步行或开车靠近地面入口，园区 48 米、城区地标 60 米内自动交接。')+'再送 '+next+' 单加奖 ¥1,500。')+
    (food&&j&&!j.bikeReady?card(btn('scooter','免费送电瓶车到身边',true)+(bike.swap?hint('送车时，当前停放的私家车将送回车库。'):'')):'')+
    (!food&&stamps.length?card(row('成都印章　'+total+' / '+stamps.length,total<stamps.length?'集齐 +'+money(tourPaid):'已领 '+money(tourPaid))+
      '<progress aria-label="成都印章" style="width:100%;accent-color:#43ddc5" max="'+stamps.length+'" value="'+total+'"></progress>'+
      hint(total<stamps.length?'从环球中心出发，沿天府大道到春熙路。每段首送盖章，顺序不限。':'市区八段已全部送达。再次接单仍有运费。')):'')+
    routes.map((r,i)=>({r,i,d:round(distance({x:r[2],z:r[3]}))})).sort((a,b)=>a.d-b.d).map(({r,i,d})=>{
      if(!!r[9]!==food||j&&j.id!==i)return '';
      const metres=n=>n>=1000?(n/1000).toFixed(1)+' km':round(n)+' m';
      return card(row((r[8]?(got(r[8])?'已盖章　':'第 '+r[8]+' 段　'):'')+r[0],money(r[7]))+hint((r[9]||site(r[1]))+' → '+site(r[4])+'　·　直线 '+metres(hypot(r[2]-r[5],r[3]-r[6])))+
       (food?hint('备注　'+r[10]):'')+
       (j?hint(goal()?.indoor?goal().label:(food?(j.started?'前往送餐点':'前往取餐点'):j.started?'送往收件点':'前往取件点')+'　·　'+round(distance(goal()))+' m')+'<div class="onGrid">'+btn('route',food?'继续配送':'继续送件',true)+btn('plan','查看路线')+'</div>'+btn('cancel','放弃订单'):
          btn('job-'+i,(food?'接单　·　距取餐点 ':'接单　·　距取件点 ')+metres(d),d<80)))
    }).join('')
 }
 function housing(){
   return hint('可购置一处公寓。倒下后在附近医院恢复。到家后可免费恢复体力，每 30 分钟还能领取手枪补给。')+
    homes.map((h,i)=>{
      if(bag.home!==null&&bag.home!==i)return '';
      const d=round(distance({x:h[2],z:h[3]}));
      return card(row(h[0],bag.home===i?'已入住':quote(h[4]))+hint(site(h[1])+'　·　距你 '+d+' m')+
       (bag.home===i?btn(d<=65?'rest':'guide',d<=65?'回家休息':'标记回家方向',true,!!bag.job&&d>65):
       btn('ask-'+i,Online.me.cash<h[4]?'尚差 '+money(h[4]-Online.me.cash):'查看购房信息',true,Online.me.cash<h[4])))
    }).join('')
 }
 const balanceRow=()=>row('可用余额','<span id="onWallet">'+money(account().cash)+'</span>');
 function houseOffer(id){
   const h=homes[id];
   return card(row(h[0],quote(h[4]))+hint('确认购置这套公寓？每位玩家仅能购置一套，暂不支持转售。')+btn('home-'+id,'确认付款',true,Online.me.cash<h[4])+btn('back','取消'))
 }
 function open(page,stay=false,tab='loadout'){
   const owner=account(),solo=page==='kit'&&!Online.me&&owner;
   if(!solo?.hp&&(!Online.me?.hp||!bag.ammo))return;
   if(page==='kit'&&!stay){askItem=null;shopPage=tab}
   const el=Online.phone(({kit:'装备商店',jobs:'蓉城跑腿',takeout:'蓉城外卖',housing:'我的公寓'})[page],balanceRow()+({kit,jobs,takeout:()=>jobs(true),housing})[page]());
   if(!el)return;
   el.onclick=e=>{
     if(el.isConnected===false||account()!==owner)return;
     const b=e.target.closest('[data-field]');if(!b||b.disabled)return;
     const [op,k]=b.dataset.field.split('-'),id=Number(k);
     if(op==='switch')return open(page==='jobs'?'takeout':'jobs');
     if(op==='tab'){shopPage=k;askItem=null;open(page,true);return}
     if(op==='gun'||op==='vest'||op==='gear'){askItem={kind:op,k};open(page,true);return}
     if(solo){
       if(op==='select'){Pack.shopSelect(k);Online.close();return}
       const order=op==='pay'?askItem:op==='buy'&&k==='aid'?{kind:'aid'}:null;
       if(!order)return;
       b.disabled=true;askItem=null;
       const result=Pack.shopSolo(order.kind,order.k);
       open(page,true);if(result)Online.notice(result);
       return
     }
     if(op==='select'){select(k);Online.close();return}
      if(op==='ask'){el.innerHTML=houseOffer(id);return}
     if(op==='back')return open(page);
     if(op==='plan'){
       const dest=goal();
       if(dest?.indoor){Online.close();Online.notice(dest.label);return}
       return Online.locate(dest,dest?.label)
     }
     if(op==='guide')restPoint=true;
     if(op==='route'||op==='guide')return Online.close();
     if(!Online.connected)return Online.notice('请稍候，正在重连');
     if(op==='pay'&&askItem){
        const {kind,k:sku}=askItem;
        send('buy',{order:bag.order,kind,...(kind==='gun'||kind==='gear'?{gun:sku}:{id:Number(sku)})})
     }
     if(op==='buy')send('buy',{gun:k,order:bag.order});
     if(op==='bulk')send('buy',{kind:'ammo',gun:k,packs:6,order:bag.order});
     if(op==='job'){send('job',{id,...(routes[id]?.[9]?{point:MotorNet.riderPoint()}:{})});Online.close()}
     if(op==='scooter'&&bag.job){send('scooter',{order:bag.job.accepted,point:MotorNet.riderPoint()});Online.close()}
     if(op==='cancel')send('job',{cancel:true});
     if(op==='home')send('home',{id});
     if(op==='rest')send('rest');
     b.disabled=true;setTimeout(()=>b.disabled=false,700)
   }
 }
 function radar(dot){
   if(Online.arena)return;
   for(const n of units)dot(n.x,n.z,6,'#ff5954');
   for(const o of drops)dot(o.x,o.z,5,ItemGrade.hud(ItemGrade.of(o.key)));
   // Personal recovery and the route home belong to the compass.
   for(const q of sites)if(!q.loose&&q.items.length&&q.until>Online.serverNow&&q.id!==bag.lastFall?.id)
     dot(q.x,q.z,7,'#e0e6ea');
   for(const q of Online.peers.values())if(q.hp&&!q.offline&&(!Online.me||q.id!==Online.me.id)){
     const p=q.mapPos||q;
     dot(p.x,p.z,Online.tracked===q?12:9,Online.playerTint(q.id),true)
   }
 }
 // Four bits identify the weapon, seven carry pitch, and two carry the
 // melee/swim poses. Other people need no per-limb network updates.
 function pose(){
   const held=guard.slot===0&&tool===0&&!AutoEquip.held(guard)?1+poseGuns.indexOf(guard.path):0;
   const pitch=typeof BodyFacing!=='undefined'?BodyFacing.pitch(player):player.p;
   return held|(clamp(round(pitch*40+63),0,127)<<4)|(player.strike>.15||punchTime>.24?2048:0)|(player.swim?4096:0)
 }
 function weapon(bits){return poseGuns[(bits&15)-1]}
 function meal(id){
   if(Online.arena||!Online.active||!Number.isInteger(bag.order))return;
   if(!send('buy',{kind:'meal',id,order:bag.order}))Online.notice('连接恢复后再试')
 }
 function finishMeal(order,cancel=false){
   return send('mealAction',{order,cancel,finish:!cancel})
 }
 return {gunPrice:k=>guns[k]?.[4]||0,meal,finishMeal,fast:Hunt.fast,pose,weapon,peerHit,goal,reset,join,receive,assetDelta,load,ready,fire,ammo,empty,select,draw,tick,marks,hud,summary,emergency,open,radar,
   jobs,parcelGoal,get order(){return bag.order},
   get streetOrder(){
     if(!Online.active&&Online.solo)return Online.solo.deliveryStep||'';
     const job=bag.job,route=idAt(job?.id);
     return !route?'':route[9]?(job.started?'deliver':'pickup'):job.started?'drop':'collect'
   },
   get localShot(){return localShot},get lastFall(){return bag.lastFall},get units(){return units}}
})();
