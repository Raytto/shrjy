const arsenal={
 pulse:{lo:1,hi:3,names:['微光手枪','磷火手枪','双晶手枪'],tag:'轻型',tip:'容易控制，适合小目标和逐块拆墙',color:0xffbd44},
 rapid:{lo:2,hi:7,names:['蜂鸣冲锋枪','骤雨冲锋枪','天河双流'],tag:'速射',tip:'短距离连发，连续命中后加速',color:0xff9673},
 storm:{lo:4,hi:10,names:['风暴突击步枪','极昼机枪','日蚀 · 星河'],tag:'风暴',tip:'稳定连射，第五击引爆目标周围',color:0xffcf5d},
 fan:{lo:2,hi:10,names:['火种散射器','日冕散射炮','白昼 · 焰潮'],tag:'扇面',tip:'近距离多束重叠，打散正面兽群',color:0xff7354},
 bolt:{lo:2,hi:10,names:['轻羽弩','极光重弩','霜纹 · 穿云'],tag:'穿透',tip:'贯穿成排目标，附带短暂冰缓',color:0x66efa4},
 rail:{lo:2,hi:10,names:['棱镜激光枪','虹桥聚能束','北辰 · 流明'],tag:'聚能',tip:'持续照射同一只异兽，光束逐渐增幅',color:0x56ddff},
 glaze:{lo:3,hi:10,names:['薄霜投射器','雪幕涌流','凛冬 · 雪崩'],tag:'控场',tip:'冰晶爆开，短暂冻结范围内的异兽',color:0x9eeaff},
 arc:{lo:4,hi:10,names:['电弧线圈','连环闪电','九天 · 雷池'],tag:'弹射',tip:'电弧在周围多个目标间跳跃',color:0xaeb3ff},
 shell:{lo:4,hi:10,names:['星落迫击炮','超新星迫击炮','终焉 · 超重星'],tag:'爆破',tip:'弧线落地，炸开大范围掩体',color:0xcb91ff},
 rift:{lo:6,hi:10,names:['奇点发生器','坍缩引擎','深渊 · 黑洞'],tag:'引力',tip:'牵引异兽和建筑碎片，收缩时爆发',color:0xcd83ff},
 orbit:{lo:6,hi:10,names:['双子引星仪','彗星列阵','熔星 · 天降'],tag:'星落',tip:'两道陨星跟随目标，延迟命中',color:0xffaa38}
};
const bountyGrade=[1,4,5,7,9,10],trainingCap=[3,5,6,8,9,10];
const dpsCurve=[0,53,72,95,136,178,232,307,406,537,698];
function rankName(a,rank){return a.names[rank>=a.hi?2:rank>=ceil((a.lo+a.hi)/2)?1:0]}
const perks={
 surge:['回满状态','恢复生命与护盾，强化 8 秒',g=>{plusLife(g,g.maxHP,'回复');g.ward=g.maxWard;g.buff=max(g.buff,8)}],
 heart:['生命上限 +24','同时恢复 32 点生命',g=>{g.maxHP+=24;plusLife(g,32)}],
 shield:['护盾上限 +15','恢复全部护盾',g=>{g.maxWard+=15;g.ward=g.maxWard}],
 mag:['装载量 +28%','自动装填时间缩短 8%',g=>{g.mag+=.28;g.holster*=.92}],
 focus:['全武器伤害 +12%','换武器后依旧生效',g=>g.power+=.12],
 luck:['暴击率 +9%','暴击造成双倍伤害',g=>g.crit+=.09],
 haste:['移动速度 +12%','拾取范围增加 4 米',g=>{g.haste+=.12;g.magnet+=4}],
 spirit:['击败恢复 +1','每击败一只怪物恢复生命',g=>g.drain+=1],
 coil:['攻速 +10%','震荡冷却缩短 10%',g=>{g.rate+=.1;g.coolFactor*=.9}]
};
function gearStats(k,level,grade=0,g=guard||{power:1,mag:1,rate:1,holster:1}){
 const a=arsenal[k];
 const rank=clamp(grade||g.unlocked?.[k]||a.lo,a.lo,a.hi),q=(rank-a.lo)/max(1,a.hi-a.lo);
 const crowns=clamp(floor((rank-1)*.59),0,5),tier=round((rank-1)*.69);
 const pellets=k==='fan'?(rank>=8?9:rank>=5?7:5):1;
 const [step,rounds,reload,weight]={
   pulse:[.302-q*.089,8+rank*2-2,1.18,1],
   rapid:[.137-q*.066,21+rank*3,1.15,.93],
   storm:[.154-q*.083,25+rank*2.3,1.16,1.019],
   fan:[.654-.211*q,6+rank*.83,1.32,1.47],
   bolt:[.73-.372*q,4+rank*.88,1.12,1.04],
   rail:[.138-.072*q,17+rank*4.16,1.17,.82],
   glaze:[.62-q*.221,7+rank*.831,1.18,.977],
   arc:[.392-q*.19,11+rank*1.34,1.13,.964],
   shell:[1.016-.319*q,4+rank*.42,1.52,1.18],
   rift:[1.46-.272*q,3+rank*.21,1.19,1.26],
   orbit:[1.05-.393*q,4+rank*.338,1.27,1.136]
 }[k];
 let base=dpsCurve[rank]*weight*step*(g.rushMode?1.6:1);
 return {...a,k,rank,tier,name:(k==='storm'&&g.streetAK?'AK · ':'')+rankName(a,rank),hit:max(1,round(base*g.power/pellets)),interval:step/g.rate,cap:round(rounds*g.mag),reload:max(.49,reload*g.holster),pellets,crowns}
}
function novaRank(g){return g.rushMode?10:g.novaLevel||4}
function novaPower(g){return g.rushMode?1410:g.crowns?round(dpsCurve[novaRank(g)]*.845*g.power):65}
function equip(k){
 const g=guard;g.path=k;g.slot=0;g.beamTime=g.stacked=0;g.beam=null;g.gear=gearStats(k,g.level);g.clip=g.gear.cap;g.reload=0;g.flash=0;cool=0;tool=0;lifting=.86;
}
function refill(){
 if(Online.arena)return;
 const g=guard;if(!g||g.rushMode||g.reload>0||g.clip>=g.gear.cap||tool!==0)return;
 if(Online.active&&FieldNet.load(g)<=g.clip)return;
 g.reload=g.gear.reload;tone(187,258,.11,.09,'triangle')
}
function needXP(l){return 21+l*7+floor(l*l*.29)+max(l-3,0)*4}
function shuffleList(input){
 const a=input.slice();
 for(let i=a.length-1;i>0;i--){const j=floor(nextRoll()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function nextRoll(){
 const g=guard;g.roll=(Math.imul(g.roll,1664525)+1013904223)>>>0;return g.roll/4294967296;
}
// Enemy families favor different finds. Missing items take priority over repeats,
// including items the player can already see on the ground but has not picked up.
const spoils={
 web:  [['rapid','bolt','rail'],[7,12,5]],
 moth: [['arc','rail','glaze'],[12,16,6]],
 pup:  [['fan','rapid','storm'],[5,6,7]],
 glob: [['glaze','arc','fan'],[13,9,14]],
 ram:  [['storm','bolt','shell'],[10,11,7]],
 shell:[['shell','storm','orbit'],[11,14,16]],
 seer: [['rift','orbit','arc'],[17,16,6]],
 king: [['orbit','rift','shell'],[17,16,11]],
 dragon:[['rift','orbit','storm'],[16,17,6]]
};
const rideTiers=[[7,12,13],[5,8,9,14],[6,10,15],[11],[16],[17]];
function rideRank(g,id){
 return g?.rideRanks?.[id]||(id===4||g?.stock?.[id]?1:0)
}
function applyRideRank(c,id){
 if(!c||!guard||id<4||id>17||!c.hullMax)return c;
 const rank=max(1,rideRank(guard,id));
 const base=c.baseLootHull??=c.hullMax;
 const hp=round(base*(1+.15*(rank-1)));
 if(hp!==c.hullMax){
    const missing=max(0,c.hullMax-c.hull);
    c.hull=c.hull>0?max(1,hp-missing):0;c.hullMax=hp
 }
 c.rideRank=rank;return c
}
function routeDrop(g,family,grade,rare=false){
 const [pool]=spoils[family]||spoils.web;
 const open=Object.keys(arsenal).filter(k=>arsenal[k].lo<=grade&&(!rare||arsenal[k].hi>=grade));
 const preferred=[...new Set([...pool,...open])].filter(k=>open.includes(k));
 let best=null,score=-Infinity;
 for(const k of preferred){
    const a=arsenal[k],rank=g.unlocked[k]||0;
    const held=cargo.some(p=>!p.taken&&(p.k==='gear'&&p.val===k||p.k==='crown'&&p.path===k));
    const weight=(!rank&&!held?1000:0)+(rank<min(grade,a.hi)?420:0)+(held?-220:0)+
       (pool.includes(k)?80-9*pool.indexOf(k):0)+8*a.lo+min(a.hi,grade)-rank;
    if(weight>score){score=weight;best=k}
 }
 const path=best||'pulse',a=arsenal[path];
 const rank=clamp(rare?grade:max(a.lo,grade-1),a.lo,a.hi);
 return {path,rank}
}
function rideDrop(g,family,prize=0){
 const [,pool]=spoils[family]||spoils.web;
 const tier=clamp(prize||g.crowns,0,5),eligible=rideTiers.slice(0,tier+1).flat();
 let best=eligible[0],score=-Infinity;
 for(const id of eligible){
    const rank=rideRank(g,id),held=cargo.some(p=>!p.taken&&!p.local&&p.k==='planV'&&p.val===id);
    const value=(!rank&&!held?1000:0)+(rank<5?340:0)-(held?240:0)-rank*13+
       (pool.includes(id)?68-6*pool.indexOf(id):0)+(rideTiers[tier].includes(id)?119:0)+
       (prize&&id===[5,10,11,16,17][prize-1]?230:0);
    if(value>score){score=value;best=id}
 }
 return best
}
function grantRideDrop(g,id){
 const rank=min(5,rideRank(g,id)+1);
 creditRide(g,id,true);
 (g.rideRanks??=Array(18).fill(0))[id]=rank;
 for(const a of [cars,parkedRigs])for(const c of a){
    if(!c.dead&&c.ticket===id&&c.invOrigin==='place')applyRideRank(c,id)
 }
 if(vehicle?.rig&&vehicle.ticket===id&&vehicle.invOrigin==='place')applyRideRank(vehicle,id);
 return rideName(id)+' +1 · Lv.'+rank+(rank>1?' 耐久 +'+15*(rank-1)+'%':'')
}
function takeGear(g,path,rank){
 const a=arsenal[path],owned=g.unlocked[path]||0;
 // Passive rewards stay in the pack. Walking up to a street drop can equip it.
 const next=max(owned,min(a.hi,max(rank,owned+1)));
 g.unlocked[path]=next;
 if(g.path===path&&next!==owned){
   g.gear=gearStats(path,g.level);g.clip=g.gear.cap;g.reload=0
 }
 if(next===owned){g.clip=g.gear.cap;g.reload=0;g.buff=max(g.buff,3.6)}
 return (owned?(next===owned?'补给强化 ':'升级 '):'获得 ')+rankName(a,next)+' Lv.'+next
}
function grow(g,crown=false){
 if(!crown)g.xp-=needXP(g.level);
 g.level++;g.maxHP+=5;plusLife(g,6,'升级');
 if(g.crowns&&g.novaLevel<trainingCap[g.crowns])g.novaLevel++;
 if(!crown)g.unlocked.pulse=min(arsenal.pulse.hi,g.unlocked.pulse+1);
 const pool=Object.keys(perks).filter(k=>!(k==='spirit'&&g.drain>=2||k==='haste'&&g.haste>=.36||k==='luck'&&g.crit>=.46||k==='coil'&&g.rate>=1.4||k==='mag'&&g.mag>2.57||k==='focus'&&g.power>1.73));
 const key=g.hp<g.maxHP*.36?'heart':pool[(g.level-2)%pool.length];
 perks[key][2](g);g.gear=gearStats(g.path,g.level);
 g.history.push([g.path,key,g.gear.rank,crown]);
 if(g.history.length>128)g.history.shift();
 g.safe=max(g.safe,.64);g.bloom=.2;
 if(!crown)floatLabel(vehicle||player,'Lv.'+g.level+' · '+perks[key][0],'#ffe6a0',1.42,true);
 tone(392,678,.23,.079,'sine');syncUI()
}
function claimCrown(g,p){
 if(g.phase!=='loot'||g.crowns>=g.done||p.val!==g.done)return '';
 g.crowns=g.done;g.phase='ready';g.gem=g.trialGuide=g.switchGuide=false;
 const grade=bountyGrade[g.crowns],path=p.path||routeDrop(g,'web',grade,true).path;
 g.novaLevel=max(g.novaLevel||0,grade-1);
 grow(g,true);
 const msg=takeGear(g,path,grade);
 if(!Online.active)Pack.gained(g,'path-'+path);
 g.earned.push([g.crowns,rankName(arsenal[path],g.unlocked[path]),g.unlocked[path]]);
 g.wonCycle=g.done===5;g.safe=max(g.safe,2.4);
 g.alarm=g.wonCycle?'五轮守卫完成':'第 '+g.done+' 轮守卫完成';
 g.alarmDetail=g.wonCycle?(touchUI?'3 分钟后进入无尽，点上方可提前开始':'3 分钟后进入无尽，按 J 可提前开始'):
    g.crowns===1?'裂隙重炮已解锁 · 无限充能':(touchUI?'下一轮倒计时已开始，可点上方提前开战':'下一轮倒计时已开始，可按 J 提前开战');
 g.alarmTime=3.68;
 syncUI();sfx('chime');
 return msg
}
const items={
 xp:['经验晶体',0x62ffbe,'◆'],med:['医疗包',0xf54c61,'✚'],ward:['护盾',0x68bfff,'⬡'],burst:['强化弹',0xffbd32,'↑'],
 gear:['装备晶核',0xba8bff,'✦'],crown:['首领武器箱',0xffca3a,'♛'],plan:['扩容箱',0xdf80ff,'★'],support:['载具信标',0x5ae8ff,'✦']
};
function dropAt(o,k,val=0){
 const g=guard;
 // Endless captains issue their encounter supplies through this common drop point.
 if(o.captain&&g.phase==='infinite'&&!o.lootIssued){
    o.lootIssued=true;
    const family=o.dragon?'dragon':o.kind;
    issueGear(o,family,10,true);
    dropAt(o,'planV',rideDrop(g,family,5)).prize=true
 }
 let x=o.x+rr(-.87,.87),z=o.z+rr(-.87,.87);
 if(k==='support'||k==='crown'){x=o.x;z=o.z}
 const p={k,x,z,y:max(groundAt(x,z)+.58,o.y+.73),val,age:0,id:++g.dropID,moving:false};
 if(k==='gear'){p.rank=arsenal[val].lo;p.prize=true}
 cargo.push(p);return p
}
function issueGear(n,family,grade,rare=false){
 const q=routeDrop(guard,family,grade,rare),p=dropAt(n,'gear',q.path);
 p.rank=q.rank;p.prize=true;p.family=family;
 return p
}
function dropsFor(n){
 const g=guard,d=fauna[n.kind],family=n.dragon?'dragon':n.kind;
 if(n.lootIssued)return;
 n.lootIssued=true;
 dropAt(n,'xp',(d?.[7]||8)+(n.elite?10:0));
 const gear=g.kills===1||g.kills!==2&&((g.kinds[family]||1)+(family==='ram'||family==='shell'?1:0))%2===1;
 const reward=gear?issueGear(n,family,trainingCap[g.crowns]):dropAt(n,'planV',rideDrop(g,family));
 reward.prize=true;reward.family=family;
 const r=nextRoll(),low=g.hp<=g.maxHP*.46;
 if(r<(low?.24:.052)||g.kills===3)dropAt(n,'med');
 else if(r<(low?.292:.105))dropAt(n,'ward');
 else if(r<(low?.386:.202)||g.kills===6)dropAt(n,'burst');
 else if(r<(low?.428:.239)||g.kills===11)dropAt(n,'plan',floor(needXP(g.level)*.4));
 if(r>.934||g.kills===2)dropAt(n,'firstAid',1);
 if(g.kills===1||g.kills>0&&g.kills%7===0)dropAt(n,'outfit',g.kills===1?'canvas':['trail','sunset','mint','ember'][g.kills/7%4]);
 if(g.nextRide<4&&g.kills>=g.shipAt[g.nextRide])dropAt(n,'support',g.nextRide++);
}
function collect(p){
 if(p.taken)return;
 const g=guard,k=p.k,t=vehicle||player;
 if(k==='crown'&&g.phase==='loot'&&p.val===g.done&&!p.path)p.path=routeDrop(g,'web',bountyGrade[g.done],true).path;
 const incoming=k==='crown'&&p.path?'path-'+p.path:k==='gear'?'path-'+p.val:k==='outfit'?'wear-'+p.val:k==='firstAid'?'slot-6':
   k==='support'?'car-'+(p.val+14):k==='planV'?'car-'+p.val:null;
 if(incoming&&!Online.active&&!Pack.canGain(g,incoming)){
   p.blocked=true;p.moving=false;p.retry=p.age+.7;return false
 }
 p.taken=true;
 if(k==='xp'){
   g.xp+=p.val;g.gained+=p.val;g.xpFlash=.29;
   tone(500+(g.kills%6)*69,1088,.118,.05);
   floatLabel(p,'+'+p.val+' XP','#8bffcf',.82)
 }else{
   let msg='';
   const priorKits=g.firstAid;
   let intoBag='';
   if(k==='crown')msg=claimCrown(g,p);
   if(k==='gear'){
     msg=takeGear(g,p.val,p.rank);
     intoBag='path-'+p.val;
   }
   if(k==='firstAid'){
     msg=collectBlueprint(p);
     if(g.firstAid>priorKits)intoBag='slot-6'
   }
   if(k==='outfit'){
     const key=p.val,kit=g.kit;
     const auto=OutfitData.catalog[key].slot==='bag'&&!kit.wear.bag;
     if(auto)kit.wear.bag=key;
     else{kit.items[key]=(kit.items[key]||0)+1;intoBag='wear-'+key}
     kit.rev++;g.packOrder++;msg=(auto?'自动穿戴 ':'拾取 ')+Pack.itemName(key)
   }
   if(k==='planV'){
      msg=grantRideDrop(g,p.val);
      intoBag='car-'+p.val;
      if(p.bossKey){
         g.vehicleWins++;if(p.val>=15)g.rides[p.val-14]=true;
         if(p.hint&&g.lastSupport===p.hint){
            g.lastSupport=msg;g.tipLeft=2.5
         }
      }
   }
   if(k==='med'){
     const heal=min(g.maxHP-g.hp,21);
     plusLife(g,heal,'医疗包');g.ward=min(g.maxWard,g.ward+round((21-heal)*.44));
     if(vehicle)repairCar(vehicle,32);
     msg=heal?'恢复 '+heal+' 生命':'护盾补给';
   }
   if(k==='ward'){g.ward=min(g.maxWard,g.ward+19);msg='护盾充能'}
   if(k==='burst'){g.buff=min(12,g.buff+5.6);g.clip=g.gear.cap;g.reload=0;msg='强化弹 · 伤害 +45%'}
   if(k==='plan'){
    g.xp+=p.val;g.gained+=p.val;g.xpFlash=.33;g.mag+=.08;g.gear=gearStats(g.path,g.level);g.clip=g.gear.cap;g.reload=0;
    msg='扩容箱 · 装载 +8%  /  '+p.val+' XP'
   }
   if(k==='support'){
    g.rides[p.val]=true;g.ready[p.val]=0;grantRideDrop(g,p.val+14);intoBag='car-'+(p.val+14);
    msg='解锁 '+rigs[p.val].name+(touchUI?' · 点支援调度':' · G 调度');g.lastSupport=msg;g.tipLeft=6.3;
    [391,587,784].forEach((v,i)=>tone(v,v,.27,.11,'triangle',i*.086))
   }
   if(!Online.active&&intoBag&&Pack.gained(g,intoBag)){
     msg=k==='firstAid'?'随身急救包 +1　·　'+Pack.shortcut(g,intoBag,'使用'):msg+' · 已切换'
   }
   if(k!=='support'&&k!=='crown')sfx(k==='gear'?'chime':'place');
   const prize=k==='gear'||k==='planV'||k==='crown';
   const priority=k==='crown'?3:prize?2:1;
   if(msg&&(g.pickFor<=1.54||priority>=(g.pickPriority||0))){
      g.pickPriority=priority;g.pickup=msg;g.pickFor=k==='crown'?3.74:2.42
   }
   g.bloom=.23;
   floatLabel(p,prize?msg:items[k][0],k==='xp'?hexColor(items[k][1]):ItemGrade.hud(ItemGrade.cargo(p)),prize?1.38:.96);
   if(prize)syncUI()
 }
 g.found[k]=(g.found[k]||0)+1;
}
function tickCargo(t){
 const g=guard,c=vehicle||player;
 for(let j=cargo.length-1;j>=0;j--){
   let p=cargo[j];if(p.taken){cargo.splice(j,1);continue}p.age+=t;
   const dst=hypot(c.x-p.x,c.z-p.z,c.y+.62-p.y);if(p.local&&dst>36)continue;
    const urgent=p.k==='xp'||p.k==='support'||p.prize;
   if(p.leaveFirst){if(dst<3.44)continue;p.leaveFirst=false}
   if(p.blocked&&p.age<p.retry)continue;
   if(!p.moving){
    const level=terrainDeck(p.x,p.z);
    p.y=damp(p.y,level+.63+sin(sim*3+p.id)*.107,5,t);
    const reach=p.k==='firstAid'||p.k==='med'?3.45:2.44;
    p.moving=p.age>(p.prize?.49:.26)&&(p.local?dst<reach&&abs(p.y-.62-c.y)<2.6:(dst<g.magnet+(p.k==='support'?10:0)||urgent&&p.age>4.05||g.rest>0));
    if(p.moving)p.nearby=dst<3.45
   }
   if(p.k==='crown')p.moving=p.age>.85&&(dst<8.8||p.age>3.3);
   if(p.moving){
    let delta=max(.01,hypot(c.x-p.x,c.y+1-p.y,c.z-p.z));
    const a=min(1,t*(21+delta*3.83)/delta);
    p.x+=a*(c.x-p.x);p.z+=a*(c.z-p.z);p.y+=a*(c.y+1-p.y);
    if(delta<1.07){collect(p);if(p.taken)cargo.splice(j,1);continue}
   }
   if(!p.local&&!p.blocked&&!urgent&&p.age>24&&!['crown','firstAid','planV'].includes(p.k))cargo.splice(j,1);
 }
}
function drawCargo(){
 for(const p of cargo){
  const {x,y,z,k}=p,c=k==='xp'?items[k][1]:ItemGrade.glow(ItemGrade.cargo(p)),a=sim*1.7+p.id;
  if(p.local&&(x-camera.position.x)**2+(z-camera.position.z)**2>81*81)continue;
  if(k==='outfit'){
   ArenaLoot.reward(x,p.moving?y-.193:terrainDeck(x,z),z,ItemGrade.streetWear(p.val),ItemGrade.cargo(p),p.id,p.moving);
   continue
  }
  if(typeof ArenaLoot!=='undefined'&&(k==='gear'||k==='med'||k==='firstAid')){
   const level=p.moving?y-.193:terrainDeck(x,z);
   ArenaLoot.reward(x,Number.isFinite(level)?level:y-.62,z,k==='gear'?ItemGrade.streetWeapon(p.val):'med',
     ItemGrade.cargo(p),p.id,p.moving);
   continue
  }
  if(k==='xp'){
   ridges.add(trs(m1,x,y,z,.38,.665,.38,a,.11),c,7);
   ridges.add(trs(m1,x,y+.036,z,.22,.43,.41,-a,.09),0xdffff9,7);
  }else{
   const f=trs(vfxMatrix,x,y,z,1,1,1,a*.53);
   if(k==='med'||k==='firstAid'){
    model(f,0,0,0,.68,.55,.42,k==='med'?0xf4f5e8:0x263955);if(k==='firstAid')model(f,0,.33,0,.36,.125,.195,0xb7c9d0);
    for(let s of [-1,1]){
     model(f,0,0,.226*s,.33,.106,.038,c,7);model(f,0,0,.226*s,.116,.36,.038,c,7)
    }
   }else{
    if(k==='crown'){
      model(f,0,.34,0,1.16,.16,1.16,0xf9aa22,7);model(f,0,-.22,0,1.18,.55,1.17,0x86472a);
      for(let i=0;i<5;i++)model(f,(i-2)*.218,.71+.11*(i%2),0,.216,.33+.19*(i%2),.2,0xffde70,7,.2,0,.2,ridges)
      model(f,0,.02,0,.124,3.61,.132,c,7)
    }
    model(f,0,0,0,.73,.66,.73,0x182b45);model(f,0,.12,0,.767,.126,.767,c,7);
    model(f,0,.36,0,.164,.07,.761,c,7);model(f,0,.36,0,.76,.07,.164,c,7);
    if(k==='gear'){
       const col=c;
       model(f,0,.862,0,.442,.579,.443,col,7,a,.527,.627);
       for(let j=0;j<min(5,ceil(p.rank*.5));j++)model(f,(j-2)*.151,-.129,.374,.096,.176,.046,col,7)
    }else if(k==='planV'){
       for(const s of [-1,1]){
          model(f,s*.144,.982,0,.077,.338,.095,c,7);
          model(f,0,.982+s*.135,0,.278,.079,.095,c,7)
       }
       model(f,0,.638,0,.089,.371,.102,c,7);model(f,.075,.518,0,.181,.083,.102,c,7)
    }else model(f,0,.732,0,.399,.442,.39,c,7,a,.66,.528,ridges)
   }
   for(let i=0;i<3;i++){
    let q=(sim*1.28+i/3)%1;drops.add(trs(m1,x+.41*sin(i*2.1),y+1.81*q,z+.43*cos(i*2.1),.055,.122,.055),c,7)
   }
  }
  if(k!=='xp'&&!p.moving&&typeof ArenaLoot!=='undefined')ArenaLoot.crateGlow(p,ItemGrade.cargo(p));
  else billboard(x,y,z,k==='xp'?1.32:2.35,c,.52,3)
 }
}
