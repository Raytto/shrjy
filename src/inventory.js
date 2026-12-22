// Loadout, city blueprints and loose vehicle keys live only for the current play session.
const plans=[['皇庭国际中心',43.2,39.6,208.15],['软件园 D4',64.8,72.8,20.625],['麻将桌',1.36,1.36,.84]];
const parkedRigs=[],deliveries=[],playerSites=[];
const stockSlots=[0,2,0,1,3,2,2,2,2,0],isPlacing=g=>!!g&&(g.slot===5||g.slot===7||g.slot===8);
const rideName=i=>i>=15?rigs[i-14].name:carNames[i];
const hasNova=g=>g.rushMode||g.crowns>0;
const nova={name:'裂隙重炮',tier:4,k:'nova',crowns:3,color:0xffb52f,reload:1.02,cap:20};
let reserve=null,placeLatch=false;
/* @include gameplay/combat/auto-equip.js */
Object.assign(items,{outfit:['随身装备',0x75d9b5,'◆'],firstAid:['随身急救包',0xff6e78,'✚'],planV:['载具钥匙',0x84caff,'♦']});
function clearPack(){
 AutoEquip.cancel();
 OrbTeam.reset();
 Secrets.clear();
 parkedRigs.length=deliveries.length=playerSites.length=0;
 reserve=null;placeLatch=false;
 if($('belt')){$('healFloat').hidden=true;$('belt').dataset.sig='';$('belt').innerHTML='';$('learn').hidden=$('switchGuide').hidden=true}
 if(typeof clearActivities==='function')clearActivities()
}
function startPack(g){
 Object.assign(g,{stock:Array(18).fill(0),firstAid:2,stockPick:16,rot:0,trial:nova.cap,
  novaTime:0,trialGuide:false,switchGuide:false,slot:0,orbMode:true,placeHint:'',newsTime:0,placements:0,bagTab:0,paid:[],fireCount:0});
 // The jeep is reusable. Supercar and aircraft keys are consumed on placement.
 g.rideRanks=Array(18).fill(0);g.rideRanks[4]=1;
 for(const id of [6,16,17])g.stock[id]=g.rideRanks[id]=1;
 g.kit={rev:0,items:{},wear:{}};g.packCells=Array(40).fill(null);
 g.packCells.splice(0,12,'slot-4','path-pulse','slot-2','slot-1','slot-5','car-4','car-6','car-16','car-17',null,'slot-3','slot-6');
 g.packCells[19]='pact';
 g.packCells[12]='plan-1';g.planPick=0;g.mahjong=0;
 g.packOrder=0;g.packNoticed=new Set(g.packCells.filter(Boolean));
 Secrets.start(g);
 if(g.free)return;
 const stash=(x,z,k,i)=>{
   let p=dropAt({x,z,y:0},k,i);
   p.x=x;p.z=z;p.y=terrainDeck(x,z)+.61;p.local=true
 };
 // Loose souvenirs are picked up on contact only, even during intermissions.
 stash(-62.1,162.6,'firstAid',1);stash(-74.85,117.4,'planV',7);
 stash(-58.7,162.6,'outfit','canvas');
 stash(-9.14,seaStart-6.31,'planV',15);stash(6.4,seaStart-5.2,'firstAid',1);
 for(let i=1;i<districts.length;i++){
   const d=districts[i],a=i*2.419;
   if(d.eastCourt||!Number.isFinite(d.a)||!Number.isFinite(d.b))continue;
   for(let j=0;j<8;j++){
     const x=d.a+sin(a+j)*5.8,z=d.b+cos(a+j)*5.8;
     if(overWater(x,z)||obAt(x,terrainDeck(x,z)+.18,z,.44,1.7))continue;
     if(i%3)stash(x,z,'firstAid',1);else stash(x,z,'planV',[5,6,7,8,9,12,13,14][(i/3-1)%8]);break
   }
 }
 if(typeof startActivities==='function')startActivities(g)
}
function randomRide(g){
 let options=[5,7,8,9,12,13,14];
 if(g.done>0)options.push(6,15);
 if(g.done>1)options.push(10,11);
 if(g.done>2)options.push(16);if(g.done>3)options.push(17);
 return options[floor(nextRoll()*options.length)]
}
function creditRide(g,id,collecting=false){
 if(id<5||id>17)return;
 if(!collecting&&!Online.active&&!Pack.canGain(g,'car-'+id)){
   // Non-repeatable rewards (e.g. daily attendance) remain reachable.
   const o=dropAt(vehicle||player,'planV',id);
   o.local=o.blocked=true;
   return false
 }
 g.stock[id]++;g.rideRanks[id]||=1;
 if(!collecting&&!Online.active)Pack.gained(g,'car-'+id);
 return true
}
function collectBlueprint(p){
 const g=guard,i=p.val;
 if(p.k==='firstAid'){
   if(g.firstAid>=9)return '急救包已满';
   g.firstAid++;return '随身急救包 +1　·　'+Pack.shortcut(g,'slot-6','使用')
 }
 creditRide(g,i);return rideName(i)+' +1　·　'+Pack.shortcut(g,'car-'+i,'放置')
}
function portableAid(g){
 if(g.hp<=0)return;
 if(g.firstAid<=0&&!g.rushMode){toast('急救包用完了 · 路边和怪物会掉落');return}
 if(g.hp>=g.maxHP&&g.ward>=g.maxWard){toast('生命和护盾已满 · 急救包已保留',1.46);return}
 const n=plusLife(g,32,'急救包'),shield=min(g.maxWard-g.ward,12);
 g.ward+=shield;g.safe=max(g.safe,.56);if(!g.rushMode)g.firstAid--;
 g.pickup=(n?'生命 +'+n+(shield?'　':''):'')+(shield?'护盾 +'+round(shield):'');
 g.pickFor=1.76;g.bloom=.23;sfx('chime',.79);syncUI();
 const icon=$('belt').children[g.packCells.indexOf('slot-6')];if(icon?.animate)icon.animate([{transform:'translateY(-5px)',filter:'brightness(2)'},{transform:'none'}],{duration:385})
}
function beltPick(k,quiet=false,fromPack=false,mode=''){
 if(Online.arena)return;
 if(Online.active&&![0,4,9].includes(k)&&!(k===5&&guard?.planPick===2&&guard.mahjong))return;
 const g=guard,inside=fromPack&&gate==='pack'&&liveOverlay();
 if(!g||director||(paused||gate)&&!inside)return;
 if(typeof courtHint==='function'&&shootout){shootout=null;cool=.166;handFire=fireKey=false}
 if(k===9){openBag();return}
 if(k===5&&g.planPick===2&&!g.mahjong)g.planPick=0;
 if(!mode&&!inside&&freeCursor&&!touchUI)playMouse();
 if(k===6){
   if(AutoEquip.held(g)!=='slot-6')AutoEquip.cancel();
   portableAid(g);
   if(!g.firstAid&&!g.rushMode){Pack.refresh(g);AutoEquip.cancel()}
   return
 }
 if(vehicle&&k!==0&&k!==2){toast(touchUI?'请先下车，再使用工具':'请先下车，再使用工具');return}
 if(k===2&&!hasNova(g)&&g.trial<1){
    g.trialGuide=g.phase==='ready';
    if(playing(g))toast('重炮子弹用完了。击败蛛后，拾取金箱就能解锁无限重炮。',3);
    syncBelt(g);return
 }
 if(k===8&&g.stock[g.stockPick]<1&&!g.rushMode){
    let next=g.stock.findIndex(q=>q>0);
    if(next<0){openBag(2);return}g.stockPick=next
 }
 if(mode!=='fist')AutoEquip.cancel();
 if(k===4)g.orbMode=mode?mode==='orb':Online.active?
   !!g.orbFound&&g.slot===4&&!quiet&&(!g.orbMode||OrbTeam.selection>=0):
   !(g.slot===4&&!quiet&&OrbTeam.selection<0&&g.orbMode);
 OrbTeam.base();
 if(!quiet&&k===0)g.switchGuide=false;
 g.slot=k;tool=stockSlots[k];g.placeHint='';lifting=.87;cool=min(cool,.21);tipTime=now+4;
 if(!quiet){sfx('click');g.newTool=.96}
 syncUI()
}
function wheelPick(dir){Pack.wheel(dir)}
/* @include gameplay/items/special-tools.js */
/* @include gameplay/items/placement.js */
/* @include gameplay/items/preview-and-build.js */
/* @include gameplay/items/vehicles-and-loot.js */
// Only an explicit selection of Solo starts with this loadout. Neither
// prebuilding the city nor a resumed account is an entry into Solo.
let soloBoostChoice;
function soloBoostEnabled(){
 return soloBoostChoice??=window.parkOnline?.soloBoost?.()??true
}
function setSoloBoost(enabled){
 soloBoostChoice=enabled;
 window.parkOnline?.soloBoost?.(enabled)
}
function enterSoloBoost(){
 if(Online.hosted&&!Online.active&&!Online.arena&&!gate&&guard&&!guard.awaitStart&&
    !guard.rushMode&&soloBoostEnabled())toggleRampage(true)
}
function toggleRampage(automatic=false){
 if(Online.active||Online.arena||Online.hosted&&guard?.awaitStart)return;
 const g=guard;
 if(!g||g.ended||!['','pack','pause'].includes(gate))return;
 if(player.stool)standUp(true);
 if(vehicle?.rig)returnRig();else if(vehicle)board();
 let pool=[monsters,hazards,cargo,podShots,rays,labels,flying,deliveries,vortices];
 if(!g.rushMode){
   reserve={g,tool,scene:pool.map(a=>a.splice(0)),pos:{x:player.x,y:player.y,z:player.z,a:player.a,p:player.p},run:race};
   race=null;
   const p=guard={...g,phase:'ready',done:5,crowns:5,wave:5,dragonWave:false,rushMode:true,free:false,stage:0,level:25,hp:999,maxHP:999,ward:999,maxWard:999,boss:null,bossPos:null,activeChampion:null,buff:0,aid:-1,front:-1,
    rides:[true,true,true,true],ready:[0,0,0,0],trips:[0,0,0,0],earned:[],found:{},kinds:{},history:[],waveLog:[],queue:[],cleared:[],stock:Array(18).fill(1),firstAid:5,stockPick:16,trialGuide:false,novaTime:0,
    unlocked:Object.fromEntries(Object.entries(arsenal).map(([k,v])=>[k,v.hi])),novaLevel:10,nextRide:4,gem:false,tripCD:0,rest:0,alarmTime:0,xp:0,options:[],ended:'',rare:false,wonCycle:false,
    shots:0,kills:0,lastTarget:null,pickFor:0,tag:0,levelTime:0,power:max(1.32,g.power),rate:1.24,mag:max(g.mag,1.62),crit:.29,safe:0,hurt:0};
   p.kit=structuredClone(g.kit);p.packCells=g.packCells.slice();p.packNoticed=new Set(g.packNoticed);p.rideRanks=Array(18).fill(5);
   p.paid=g.paid.slice();
   // The fresh Solo loadout starts in free roam. The player's J or
   // mobile challenge button still leaves roaming and starts endless mode.
   if(automatic)p.touring=true;
   equip('shell');p.slot=2;
   nearDelivery(16,'cheat',1.69);
   const carrier=parkTrainingCarrier();
   $('hud').classList.remove('cruising');
   if(gate)closeSheet(true);
   p.tipLeft=4.6;p.lastSupport=(carrier?'装甲车停在 D4 西侧空地 · ':'')+'顶级装备与无限载具已加入背包'+(touchUI?'':' · I 查看');
   if(!automatic)toast(touchUI?'火力全开 · 暂停后可返回原进度':'火力全开 · F2 返回原进度',3.43)
 }else{
   if(!reserve)return;
   for(let a of [cars,parkedRigs])for(let j=a.length-1;j>=0;j--)if(a[j].invOrigin==='cheat')a.splice(j,1);
   const q=reserve;guard=q.g;tool=q.tool;race=q.run;
   if(guard.skateboard!==g.skateboard){guard.skateboard=g.skateboard||0;Pack.refresh(guard)}
   for(let i=0;i<pool.length;i++){pool[i].length=0;pool[i].push(...q.scene[i])}
   Object.assign(player,q.pos,{vx:0,vy:0,vz:0,fly:false});
   if(obAt(player.x,player.y+.09,player.z)){const [x,z]=clearSpot(player.x,player.z);player.x=x;player.z=z;player.y=terrainDeck(x,z)}
   guard.safe=max(guard.safe,2.97);reserve=null;
   $('hud').classList.toggle('cruising',guard.free);
   if(gate)closeSheet(true);toast('已恢复原有装备与挑战 · 街区变化保留',3.18)
 }
 if(Online.hosted&&!automatic)setSoloBoost(!!guard.rushMode);
 put('modeButton',guard.rushMode?'火力全开':guard.free?'环湾':'街区');
 cool=0;shaking=0;restorePerspective(null);syncUI();viewCamera(.05);
 if(typeof musicCue==='function')musicCue(playing(guard)?'raid':'street')
}

