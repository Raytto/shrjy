const tints=[0xc04731,0x326693,0x9a5038,0xd68029,0x267563,0x383f4b,0x75617b,0xb39476,0xe4c26a,0xd6dadb];
const stoolColors=[0xc53929,0xe0b341,0x2a7291,0x268371,0xe6dec3];
const bottleKind=key=>['water','lime','cola','can'][floor(unit(key+907)*4)];
const titles={
 sun:['借块太阳','Borrow some sun'],tent:['野餐垫旁的折叠凳','Picnic stool'],river:['河坝坝茶座','Riverside tea'],
 bench:['街角长椅','Street bench'],tea:['盖碗茶摊','Tea stall'],cake:['试一锅蛋烘糕','Try the egg cake pan'],
 lunch:['跟同事选午饭','Pick lunch'],plant:['帮同事看绿萝','Mind the plant'],d5:['到底哪个 D5？','Which D5?'],
 rain:['一起躲雨','Share an umbrella'],late:['还没下班？','Still at work?'],
 sugar:['转糖饼儿','Sugar painting'],mat:['草地歇脚','A spot in the sun'],work:['露天工位','Park office'],
 parcel:['巷口等快递','Waiting for a parcel'],maps:['帮忙认路','Compare directions'],stroll:['一起散散步','Walk together']
};
const sitTypes=new Set(['sun','river','tent','tea','bench','mat','work']);
const local=(o,x,z)=>({x:o.x+x*o.c+z*o.s,z:o.z-x*o.s+z*o.c});
const plate=(o,u,v,y)=>({...local(o,u,v),y:o.y+y,id:'table-'+o.key,kind:bottleKind(o.key+3)});
function sceneAt(at,stage){
 const {key,r,x,z,park,bank}=at,lease=MarketMoves.slot(at,stage),spice=lease.spice;
 const pick=unit(spice+418),out=stage==='sun'&&directSun(x,at.y,z);
 const start=sim,night=stage==='night',rain=stage==='rain';
 const aroundD5=hypot(x+90,z-169)<235||hypot(x+702,z+1410)<184;
 const old=hypot(x+925,z+12911)<5310;
 const office=z<850&&z> -6350&&x> -2010&&x<410&&inGameTime()>8.15;
 const evening=night&&at.lawn&&nightMarket();
 const set=at.solo?(rain?['rain']:night&&!evening?['late']:at.lawn?['stroll','maps','stroll']:
   old?['parcel','maps','parcel']:['maps','parcel','plant']):
   evening?['stroll','tea','stroll','cake','late','tea','sugar','stroll']:night?['late']:
   rain?['rain']:
   bank&&out?['river','sun','river','tent','tea','river','mat']:
   at.lawn&&out?['sun','tent','mat','stroll','tent','tea',office?'work':'sun','cake','tea','stroll','sugar']:
   at.lawn?['tea','stroll','maps','tea','cake','stroll','sugar']:
   aroundD5?['d5','plant','cake','d5','parcel','lunch','plant','tea']:
   old?['sugar','tea','cake','maps','sugar',out?'sun':'tea','lunch']:
   office&&out?['plant','cake','work','lunch','maps','tea','cake','sun']:
   out?['plant','cake','sun','lunch','parcel','tea','sugar','sun']:
   park?['stroll','tea','maps','lunch','plant','cake']:['lunch','cake','plant','maps','tea','sugar','cake'];
 let kind=set[floor(pick*set.length)];
 // Prefer a different scene within the same sightline. The weather and
 // time filters still apply even when the group budget is full.
 const seen=k=>!lease.online&&groups.some(g=>g.kind===k&&!g.gone&&(k!=='stroll'||g.walk)&&spotDistance(g,at)<38**2);
 const fits=k=>r>=3||!(k==='tent'||k==='mat');
 if(!fits(kind)||seen(kind)){
   const alternatives=set.filter(k=>fits(k)&&!seen(k));
   if(alternatives.length)kind=alternatives[floor(unit(spice+231)*alternatives.length)];
   else if(!fits(kind))kind='sun'
 }
 // Keep daylight settings away from real building shadows, including a
 // second sample on the mat. Occupants walk a short, already verified arc.
 if(out&&!lease.online&&!at.solo&&!seen('sun')&&StreetTalk.wantsSun(at))kind='sun';
 // Preserve a walking pair near a busy lawn. Online, the rolling room
 // seed decides, regardless of what has streamed in for either camera.
 if(at.lawn&&!at.solo&&!rain&&(!night||evening)&&!lease.online&&
    !groups.some(g=>g.walk&&!g.gone&&spotDistance(g,at)<53**2)&&
    groups.some(g=>g.lawn&&!g.gone&&(g.tiles||g.vendor)&&spotDistance(g,at)<40**2))kind='stroll';
 if(['sun','tent','river','work','mat'].includes(kind)&&
    !seatsInSun({...at,kind,c:cos(at.a),s:sin(at.a)}))kind=seen('plant')?'maps':'plant';
 if(lease.kind&&!at.solo&&fits(lease.kind))kind=lease.kind;
 if(at.parkTea)kind='tea';
 if(at.petWalk)kind='stroll';
 if(at.petGuide!=null)kind='maps';
 // A single neighbour asking for directions may instead be mid-call.
 const calling=at.solo&&at.nearStreet&&PhoneUncle.choose(at,stage,spice);
 if(calling)kind='maps';
 if(kind==='river'){
   const bankSite=RiverUncle.table(at);
   if(!bankSite)kind='sun';
   else if(RiverUncle.occupied(bankSite))return null;
   else at=bankSite
 }
 const sun=['sun','tent','river','work','mat'].includes(kind);
 const vendor=!at.parkTea&&kind==='tea'||kind==='cake'||kind==='sugar';
 const a=at.a,c=cos(a),s=sin(a),tone=stoolColors[floor(unit(spice+171)*stoolColors.length)];
 const o={...at,start,expiry:start+62+67*unit(spice+81),inspect:sim+1.65,
   kind,people:[],gone:0,vendor,sun,c,s,tone,spent:0,spoken:false,bottle:null};
 // Everyone approaching this spot sees the same occupied seats. A fourth
 // guest is an actual player or an NPC, never a duplicate vendor or stool.
 o.tiles=kind==='tea'&&!at.solo&&!at.parkTea&&(lease.online?unit(key+4210)<.71:
   !groups.some(g=>!g.gone&&g.tiles&&spotDistance(g,o)<61**2));
 if(lease.kind===kind&&!at.parkTea&&!at.solo)o.tiles=lease.tiles;
 if(o.tiles){o.full=unit(key+6143)<.42;o.vendor=false}
 const add=(u,v,angle,pose='',job=-1)=>{
   const id=(Math.abs(key*7)+o.people.length*13)%99001+9100;
   const p=local(o,u,v),coat=tints[floor(unit(id+9)*tints.length)];
   const n={...p,type:'citizen',x0:p.x,z0:p.z,y:o.y,id,styleId:id,jobStyle:job,
     a:a+angle,rest:a+angle,variant:floor(unit(id+35)*6),palette:coat,
     step:0,tilt:0,phase:TAU*unit(id),speed:0,down:0,wave:0,look:0,
     gathering:o,pose,u,v,courtSit:pose==='sit',lie:pose==='lie',index:o.people.length};
   o.people.push(n);return n
 };
 let u=0,v=0,off=0,sit=sitTypes.has(kind);
 if(at.solo){
   add(0,0,.07,kind==='rain'?'umbrella':kind==='plant'?'plant':kind==='maps'?'paper':
     kind==='parcel'?'box':'phone',kind==='parcel'?5:1);
   v=.19
 }else if(kind==='stroll'&&at.lawn){
   // A small loop on ground already tested for feet, cars and furniture.
   // Stay inside the ordinary street-impact radius, even through turns.
   o.walk=true;
   add(0,0,0,'',1);
   if(at.petWalk)PetCircle.members(o,add);
   else if(unit(spice+191)>.42)add(.96,.14,0,'',5)
 }else if(kind==='sugar'){
   add(.46,-.64,-.16,'syrup',3);v=.67;
   o.bottle=plate(o,1.026,-.21,.948)
 }else if(kind==='cake'){
   add(0,-.69,.04,'cook',3);v=.64;
   o.bottle=plate(o,.854,.038,.961)
 }else if(kind==='mat'){
   add(-.76,.57,-.087,'lie');add(.91,-.09,-1.09,'sit');
   add(.09,-1.11,.033,'sit');
   u=.41;v=1.41;off=-2.77;
   o.bottle=plate(o,.156,.474,.066)
 }else if(kind==='tent'){
   add(-.76,.46,-.02,'lie');add(1.19,.02,-.93,'sit');
   if(unit(spice)>.41)add(-1.81,-.38,.91,'sit');
   u=.66;v=1.37;off=-2.64;
   o.bottle=plate(o,.213,.655,.355)
 }else if(kind==='river'){
   Object.assign(add(-1,-.7,0,'sit'),at.fishingLine,{folk:'uncle',hello:-2,watch:0});
   add(.02,-.92,-.25,'sit');add(1.16,-.68,-.46,'sit');
   u=1.47;v=.41;off=-1.33;
   o.bottle=plate(o,-.29,.24,.604)
 }else if(kind==='sun'||kind==='tea'||kind==='work'){
   add(-1.04,-.21,1.33,'sit');add(.08,-1.01,.044,'sit');add(1.02,-.122,-1.23,'sit');
   if(o.full){
     o.people[0].folk='uncle';
     add(0,1.12,PI,'sit')
   }
   else if(kind==='tea'&&!o.tiles&&(!at.parkTea||x===-1624))add(-1.14,-1.48,.2,'pot',3);
   u=0;v=1.12;off=PI;
   o.bottle=o.tiles?plate(o,.414,.245,.61):plate(o,.28,.11,.61)
 }else{
   const office=kind==='plant'||kind==='lunch'||kind==='d5'||kind==='late';
   add(-.72,0,1.19,kind==='plant'?'plant':kind==='d5'?'paper':kind==='lunch'?'box':kind==='rain'?'umbrella':'phone',office?0:5);
   add(.72,.09,-1.3,kind==='rain'?'umbrella':'phone',office?1:8);
   if(kind==='lunch'&&unit(spice+5)>.38)add(.14,-1.12,.17,'box',0);
   v=kind==='d5'?.84:kind==='plant'?.89:.25
 }
 if(!at.solo&&!o.walk&&!o.bottle&&unit(key+27)>.31){
   const p=local(o,-1.45,.91);
   o.bottle={...p,y:o.y,id:'lawn-'+key,kind:bottleKind(key)}
 }
 if((kind==='tea'&&!o.tiles||kind==='sun'||kind==='river')&&o.people[0]?.pose==='sit'){
   const tea=o.people[kind==='river'?1:0];tea.streetLook='teaCup';tea.folk=kind==='tea'&&unit(o.key+34)>.5?'aunt':'uncle'
 }
 const spot=local(o,u,v),sa=a+off,model={...spot,y:o.y+.236,h:.444,dead:false};
 if(kind==='mat')model.picnic=true;
 const lang=english()?1:0;
 o.stop={kind:sit&&!o.tiles?'bench':'streetAct',streetScene:o,title:o.tiles?(lang?'One seat free':'三缺一'):titles[kind][lang],
   ...spot,y:o.y+(sit?.63:1.12),py:o.y,seatY:o.y+.018,openAir:true,o:model,
   seatOffset:0,a:sa,reach:sit?1.96:2.36,px:spot.x+sin(sa)*1.11,pz:spot.z+cos(sa)*1.11,
   verb:sit?(lang?'Sit':'坐下'):kind==='cake'?(lang?'Start':'摊饼'):kind==='sugar'?(lang?'Spin':'拨转盘'):(lang?'Chat':'搭话')};
 if(!sit&&kind!=='cake')o.stop.reach=2.78;
 if(o.tiles){
   o.stop.o.tiles=true;
   Object.assign(o.stop,{verb:lang?'Join game':'加入牌局',openAir:false,reach:2.68})
 }
 if(at.parkTea)o.stop.title=lang?'Heming · Courtyard tea':'鹤鸣茶社 · 坝坝茶';
 if(calling)PhoneUncle.start(o,spice);
 if(o.bottle)o.bottle.owner=o.stop.o;
 MarketMoves.open(o,lease);
 return o
}
function occupiedTiles(o,priority=false){
 if(!o.tiles||o.full||!Online.active)return false;
 const seat=o.stop;
 for(const p of Online.peers.values())if(p.pose===8272&&p.hp&&!p.ride&&!p.activity&&
    abs(p.y-o.y)<.52&&spotDistance(p,seat)<.73**2&&(!priority||p.slot<Online.me?.slot))return true;
 return false
}
function freeTiles(o){
 return !o.full&&!o.brokenSeats&&!occupiedTiles(o)&&!o.people.some(n=>n.captured||n.streetDown||!n.courtSit)
}
function busy(o){return !!o&&(player?.stool?.p?.streetScene===o||busyScene?.o===o||occupiedTiles(o)||
 Sugar.busy(o)||BottleFlip.holding(o.stop.o))}
function retire(o){
 if(typeof StreetImpacts!=='undefined')StreetImpacts.unmount(o);
 MarketMoves.retire(o);
 Sugar.cancel(o);
 o.stop.o.dead=true;
 for(const n of o.people){n.dead=true;heard.delete(n)}
 if(busyScene?.o===o)endPan();
 if(answer?.mate?.gathering===o)answer=null
}
function disperse(o){
 retire(o);
 const i=groups.indexOf(o);if(i>=0)groups.splice(i,1);
 cells.delete(o.key);publish()
}
function walkGroup(o){
 if(o.streetCast)return StreetCast.walk(o);
 if(o.pack||o.entry)return MarketMoves.step(o);
 if(o.petGroup)return PetCircle.walk(o);
 if(o.walk){
   const now=MarketMoves.clock(),long=o.r-.77,wide=.78;
   const t=now*(1.29/long)+unit(o.key+227)*TAU,si=sin(t),co=cos(t);
   const a=o.a+atan2(wide*co,-long*si);
   for(const n of o.people){
     const k=n.index ? .5 : o.people.length===1?0:-.5;
     const p=local(o,k+wide*si,long*co+n.v);
     n.x=p.x;n.z=p.z;n.a=a;n.speed=1.29*hypot(wide*co/long,si);n.step=now*6.5+n.phase
   }
   // Keep prompts, sight checks and the stop's collision proxy on the
   // walkers, not on the centre of their empty patch.
   const p=o.stop,n=o.people[0];
   p.a=a;p.x=p.o.x=n.x;p.z=p.o.z=n.z;
   p.px=n.x+sin(a);p.pz=n.z+cos(a);
   return
 }
 const elapsed=sim-o.start;
 if(o.kind==='plant')plantAct(o);
 for(const n of o.people){
   const j=n.index,t=elapsed-.14*j;
   shuffleAlong(n,o);
   let k=o.gone?clamp((sim-o.gone-.12*j)/(o.urgent?1.43:2.5)):1-clamp(t/1.38);
   if(n.pose==='lie'){
     const t=o.gone?clamp((sim-o.gone)/(o.urgent?.54:1.03)):0;
     n.rising=t*t*(3-2*t);n.lie=t<1;
     k=t<1?0:o.urgent?clamp((sim-o.gone-.54)/1.13):clamp((sim-o.gone-1.03)/1.61)
   }else if(o.kind==='bench')k=0;
   const side=n.u<0?-1:1;
   const u=n.u+side*k*(o.solo?.13:o.kind==='tent'?.62:.75),v=n.v-k*(o.solo?.16:o.kind==='tent'?.25:.73);
   const pos=local(o,u,v);
   n.x=pos.x;n.z=pos.z;
   n.speed=k>.05&&k<1?.93:0;n.step=t*7.4;
   n.bringStool=n.pose==='sit'&&o.kind!=='bench'&&k>=.19;
   n.courtSit=(n.pose==='sit'||!!n.onChair)&&k<.19&&!(o.brokenSeats&(1<<(11+n.index)));
   if(o.kind==='plant'&&j===1&&o.turn>0&&!n.courtSit&&o.turn<1)n.speed=.87;
   const target=atan2(side*(o.gone?1:-1),o.gone?-1:1)+o.a;
   n.a=n.rest+ang(n.rest,target)*clamp(k*2.3);
   const a=applause.get(n);
   if(a&&sim>=a.at&&sim<a.end&&!n.lie&&!o.gone)n.a+=clamp(ang(n.a,a.angle),-1.21,1.21)*clamp(min(sim-a.at,a.end-sim)*4)
 }
}
function canAskWalker(n){
 return !DistrictTalk.finished(n)&&!(voice?.priority>2&&sim<voice.end)
}
function near(extend=0){
 if(!alive()||vehicle||player.stool||player.fly||player.swim||race||shootout||gate&&gate!=='bottle')return null;
 let best=null,high=-99;
 for(const o of [...FixedBenches.active,...groups]){
   const p=o.stop;
   if(o.streetCast)StreetCast.label(o);
   if(o.petGuide!=null||o.petSpeaker||o.people.at(-1)?.hound)StreetPets.label(o);
   if(o.fixed){p.title=titles.bench[english()?1:0];p.verb=english()?'Sit':'坐下'}
   const owner=o.petSpeaker||o.people[0];
   if(o.phoneCall){
     if(!PhoneUncle.canChat(owner))continue;
     PhoneUncle.label(o)
   }
   if(o.gone||o.entry||p.o.dead||(o.petGroup?!o.petSpeaker:o.streetCast?!o.people.some(StreetCast.invites):owner?.streetDown||owner?.captured)||abs(player.y-o.y)>.67)continue;
   if((o.walk||o.petGuide!=null)&&!canAskWalker(owner))continue;
   if(o.tiles&&!freeTiles(o))continue;
   const dx=p.x-player.x,dz=p.z-player.z,seat=hypot(dx,dz);
   let d=seat,dot=(dx*sin(player.a)-dz*cos(player.a))/max(.2,d);
   if(o.tiles){
     const X=o.x-player.x,Z=o.z-player.z,center=hypot(X,Z);
     d=min(seat,center);
     dot=max(dot,(X*sin(player.a)-Z*cos(player.a))/max(.2,center));
     p.verb=english()?'Join game':'加入牌局';p.title=english()?'One seat free':'三缺一'
   }
   if(d>p.reach+extend)continue;
   if(dot<(d<.7?-.3:.23)&&busyScene?.o!==o||!stationClear(p))continue;
   const score=dot*2-d;
   if(score>high){best=p;high=score}
 }
 if(best?.streetScene.kind==='d5')labelD5(best.streetScene);
 return best
}
const pan=document.createElement('div');
pan.id='streetPan';pan.hidden=true;pan.setAttribute('translate','no');
pan.innerHTML='<span></span><i><b></b><em></em></i><small></small>';document.body.append(pan);
const panPeg=pan.querySelector('em');
function endPan(){
 if(busyScene)busyScene.o.stop.verb=english()?'Start':'摊饼';
 busyScene=null;pan.hidden=true
}
function takePan(o){
 const n=o.people[0];
 if(busyScene?.o===o){
   const q=(sim-busyScene.start)/busyScene.length;
   const k=q<.495?'early':q>.728?'burnt':'good';
   o.cake=k;o.done=sim;
   endPan();speak(n,bestLine(k),k,3);
   if(k==='good'){reaction(n,player);tone(563,745,.1,.046,'sine');tone(824,963,.1,.036,'sine',.104)}
   else sfx('click',.46);
   return
 }
 if(busyScene||o.spent&&sim-o.spent<.72||watching(o))return;
 o.cake='';o.spent=sim;
 const flame=monsterTopic(o)==='dragon';
 busyScene={o,start:sim,length:flame?2.68:4.06};
 pan.firstElementChild.textContent=english()?(flame?'Dragon flame':'Egg cake'):(flame?'龙火烘糕':'蛋烘糕');
 pan.lastElementChild.textContent=english()?'Lift in green · Walk away to stop':'进绿格收锅，走开就算了';
 pan.hidden=false;o.stop.verb=english()?'Lift':'收锅';
 speak(n,flame?['龙师傅，文火！文火！','Gentle, dragon! A low flame!']:NeighTalk.addressed(['锅给你，起泡泡就收哈！','Your turn. Lift when it bubbles!'],n),'cake',2)
}
function paintCooking(){
 if(!busyScene)return;
 const {o,start,length}=busyScene;
 if(gate||o.gone||vehicle||!alive()||spotDistance(player,o.stop)>2.64**2){endPan();return}
 const t=(sim-start)/length;
 if(t>=1){takePan(o);return}
 panPeg.style.left=(t*100).toFixed(2)+'%'
}
function use(p){
 if(!p?.streetScene||p.o.dead||!alive()||gate||player.stool||vehicle)return;
 const o=p.streetScene,n=o.petSpeaker||o.people[0];
 const strolling=o.walk||o.petGuide!=null;
 if(o.petGroup&&!o.petSpeaker||strolling&&!canAskWalker(n))return;
 if(o.gone||o.entry||!o.streetCast&&n?.captured)return;
 if(o.tiles){
   if(!freeTiles(o)||near(.12)!==p||obAt(p.x,o.y+.12,p.z,.37,1.7,.16)||
      abs(floorAt(p.x,.32,p.z,.28)-o.y)>.22)return;
   return Mahjong.street(p)
 }
 if(spotDistance(p,player)>(p.reach+.12)**2)return;
 if(o.phoneCall)return PhoneUncle.talk(n,true);
 if(o.streetCast){
   let best=null,d=Infinity;
   for(const person of o.people){
     if(!StreetCast.invites(person)||!visibleFrom(player,person))continue;
     const score=spotDistance(person,player);
     if(score<d){best=person;d=score}
   }
   if(best)StreetCast.chat(best,true);
   return
 }
 if(o.kind==='sugar')return Sugar.spin(o);
 if(o.kind==='cake')return takePan(o);
 if(o.kind==='d5')return passMenu(o);
 if(o.kind==='plant')return admirePlant(o);
 if(sim-o.spent<.53&&o.spent)return;
 o.spent=sim;
 if(p.kind==='bench'){
   if(obAt(p.x,o.y+.12,p.z,.44,1.7,.16)||abs(floorAt(p.x,.32,p.z,.28)-o.y)>.22)return;
   sitDown(p);
   if(n){
     const k=o.kind;
     if(['sun','river','bench','tea'].includes(k)&&NeighTalk.role(n)){
       speak(n,NeighTalk.addressed(bestLine('join'+k),n),'join'+k,2)
     }else exchange(n,k,2)
   }
 }else if(n){
   // A pet owner can introduce the animal, chat and say goodbye. Keep
   // the limit on that person, not the group, petting or the flying disc.
   const spoke=strolling&&DistrictTalk.closing(n)?
     speak(n,StreetPets.farewell(n)||DistrictTalk.farewell(n),'farewell',2):exchange(n,o.kind,2);
   if(strolling&&spoke)DistrictTalk.record(n,0,n.hound?3:undefined);
   reaction(n,player,false);
 }
}
