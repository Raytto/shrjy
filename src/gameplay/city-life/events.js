// Short local reactions use the current scene, never the network inventory.
// A sound keeps its actual witnesses. Walking into a crowd after firing must
// not make strangers in another street react to the old shot.
const StreetTalk=(()=>{
 const cooldown=new Map();
 let motions,prior,lastTable,ride,burst,pending,sunAt,sunUntil,quiet,gunAt,weatherAt;
 function reset(){
   motions=new WeakMap();cooldown.clear();
   prior=lastTable=ride=burst=pending=null;
   sunAt=sunUntil=quiet=gunAt=weatherAt=-100
 }
 reset();
 function primary(){
   return !alive()||paused||gate||director||viewer||mutedUI||player.fly||player.swim||race||
     shootout||aiming||playing(guard)||guard.alarmTime>0||busyScene||now<talkEnd+.33||
     $('onToasts')?.childElementCount>0||voice&&voice.priority>=3&&sim<voice.end
 }
 const eligible=n=>able(n)&&!n.panic&&!(n.stayQuiet>sim)&&!(n.rn?.alarm>sim);
 function say(p,n,k,{leaving=false,gesture='',force=false,other=null}={}){
   if(!eligible(n)||primary()||sim<(cooldown.get(k)??-100)||!force&&(sim<quiet||heard.get(n)>sim||
      voice&&sim<voice.end&&voice.priority>=2)||monsterTopic(p))return false;
   const mate=!leaving&&!vehicle&&(other||n.gathering?.people.find(m=>m!==n&&!m.lie&&eligible(m)&&
     !(heard.get(m)>sim)&&spotDistance(p,m)<23**2&&visibleFrom(p,m)));
   const local=DistrictTalk.reaction(n,k);
   if(!local&&!fresh(k,!mate))return false;
   const pair=local||bestLine(k,!mate);
   if(!speak(n,pair,k,2))return false;
   if(leaving){
     voice.departure=true;
     voice.end=min(voice.end,sim+2.77*1.5)
   }else if(mate&&pair[2])answer={mate,pair,k,at:voice.end+.18,until:voice.end+1.1};
   if(gesture)motions.set(n,{at:sim,gesture});
   cooldown.set(k,sim+24);quiet=voice.end+(pair[2]?4.8:2.4);
   return true
 }
 function nearest(p,r,allow){
   return neighbors(p,r).find(({n})=>allow(n)&&eligible(n)&&visibleFrom(p,n))?.n
 }
 function sky(stage,p,leap){
   const v=uniforms.shower.value,snow=v.z>.5&&v.x>.032;
   const wet=!snow&&(stage==='rain'||v.x>=.032||BasinRain.mode()===2);
   const bright=stage==='sun',old=prior;
   prior={snow,wet,bright};
   if(!old||leap){
     burst=null;sunUntil=-1;
     if(leap&&pending&&spotDistance(p,pending)>60**2)pending=null;
     return
   }
   if(old.wet===wet&&old.bright===bright&&old.snow===snow)return;
   if(bright&&!old.bright){sunAt=sim;sunUntil=sim+20}
   if(!bright)sunUntil=-1;
   const downpour=wet&&!old.wet,cleared=!wet&&old.wet&&!snow;
   if(downpour||cleared||snow&&!old.snow){
     for(const o of groups)if(!o.gone){
       o.inspect=sim;
       if(downpour&&o.people.length&&!busy(o)&&o.kind!=='rain'&&o.kind!=='late')o.urgent=true
     }
   }
   if(sim<weatherAt||primary())return;
   let n,k;
   if(downpour){
     n=nearest(p,22,m=>m.gathering?.urgent);
     const o=n?.gathering;
     if(!n)n=nearest(p,15,m=>!m.gathering);
     k=o?.tiles?'rainTiles':o?.kind==='tent'||o?.kind==='mat'?'rainCamp':o?.kind==='cake'?'rainSnack':'rainRun'
   }else if(cleared){
     n=nearest(p,18,m=>m.gathering?.kind==='rain');k='wetStool'
   }else if(snow&&!old.snow){
     n=nearest(p,18,m=>!m.gathering);k='snowDay'
   }
   if(n&&say(p,n,k,{leaving:!!n.gathering,force:true,gesture:'cover'}))weatherAt=sim+4
 }
 function wantsSun(at){
   return sim<sunUntil&&at.nearStreet&&spotDistance(at,vehicle||player)<30**2
 }
 function shade(o,p){
   if(o.kind!=='sun'||!prior?.bright||sim<weatherAt||sim-o.start<5||spotDistance(o,p)>21**2||primary())return;
   const n=o.people.find(n=>eligible(n)&&visibleFrom(p,n));
   if(n&&say(p,n,'shadeMove',{leaving:true}))weatherAt=sim+5
 }
 function shot(p,loud=false){
   if(!p||!alive()||gate||paused||sim<gunAt)return;
   if(burst&&sim-burst.last<.7){
     burst.count++;burst.last=sim;return
   }
   // Same radius and vertical separation as the pedestrian avoidance pass.
   // Also require an unobstructed path, so captions never come through a wall.
   const reach=12+24*(Math.log2(loud?11:7)*.081+(loud?5.1:3.3)*.059+(loud?.26:0));
   const witnesses=[];
   for(const {n} of neighbors(p,reach)){
     if(!eligible(n)||!visibleFrom(p,n))continue;
     witnesses.push(n);DistrictTalk.mark(n,'gun',4.8);
     if(!n.lie&&!n.bringStool)motions.set(n,{at:sim+witnesses.length*.036,gesture:'duck'});
     if(witnesses.length===4)break
   }
   burst={x:p.x,y:p.y,z:p.z,last:sim,count:1,witnesses,reach};
   if(!witnesses.length)gunAt=sim+.58
 }
 function remark(p,b){
   if(sim-b.last<.72)return;
   if(sim-b.last>3.7||spotDistance(b,p)>b.reach**2){burst=null;return}
   if(primary()||monsterTopic(p)||sim<quiet)return;
   const list=b.witnesses.filter(n=>eligible(n)&&!(heard.get(n)>sim)&&abs(n.y-p.y)<=3.2&&
     spotDistance(n,p)<=b.reach**2&&visibleFrom(p,n));
   if(!list.length)return;
   const n=list[0],o=n.gathering;
   const k=b.count>=3?'burst':o?.tiles?'bangTiles':({
     cake:'bangCake',work:'bangDesk',d5:'bangDesk',tent:'bangCamp',mat:'bangCamp',
     parcel:'bangBox',lunch:'bangBox',river:'bangFish'
   })[o?.kind]||'bang';
   const other=!vehicle&&list.find(m=>m!==n&&!m.lie&&spotDistance(n,m)<5**2&&
      (!o||m.gathering===o)&&spotDistance(p,m)<22**2);
   if(say(p,n,k,{other})||k!=='bang'&&say(p,n,'bang',{other})){
     burst=null;gunAt=sim+12
   }
 }
 const signals={orb:'orb',fists:'fists',metro:'metroExit',wage:'wage',
     table:'openTable',boat:'shore',wyrm:'skyRide'};
 function signal(id){
   const p=vehicle||player,k=signals[id];
   if(!k||!p||!guard||guard.ended||Online.arena||director||viewer||sim<(cooldown.get(k)??-100))return;
   pending={k,id,until:sim+(id==='wage'?90:7),x:p.x,y:p.y,z:p.z};
   if(id==='orb'||id==='fists')burst=null
 }
 function update(p){
   if(abs(p.y)>=6.5)sky(phase(),p,false);
   if(burst)remark(p,burst);
   if(prior?.bright&&sim>=sunAt+2.1&&sim<sunUntil&&sim>=weatherAt&&!primary()){
     const n=nearest(p,23,n=>n.gathering?.kind==='sun'&&!n.bringStool&&!(heard.get(n)>sim));
     if(n&&seatsInSun(n.gathering)&&say(p,n,'warmBack',{gesture:'sun'}))sunUntil=-1
   }
   const table=typeof Angling!=='undefined'&&Angling.tables?.at(-1);
   if(lastTable!==table){
     lastTable=table;
     if(table?.mahjong&&!table.houseTable&&!table.dead&&table.placedAt>=0&&
       sim-table.placedAt<1&&spotDistance(table,p)<12**2)signal('table')
   }
   const special=vehicle?.wyrm?'wyrm':vehicle?.support===1?'boat':null;
   if(ride!==special){ride=special;if(ride)signal(ride)}
   if(!pending)return;
   const {id,k,until}=pending;
   if(sim>=until||spotDistance(p,pending)>(id==='wage'?60:32)**2||
      (id==='orb'||id==='fists')&&(vehicle||guard.slot!==4||!!guard.orbMode!==(id==='orb'))||
      (id==='boat'||id==='wyrm')&&ride!==id||id==='table'&&(!table||table.dead)){
     pending=null;return
   }
   if(sim<quiet||primary())return;
   const n=nearest(p,id==='wage'?20:16,n=>!n.lie&&!(heard.get(n)>sim));
   if(n&&say(p,n,k))pending=null
 }
 function gesture(n,base,head,face){
   const g=motions.get(n);
   if(!g)return 0;
   const t=sim-g.at,duck=g.gesture==='duck',sun=g.gesture==='sun';
   const duration=duck?.86:sun?2.18:1.27;
   if(t>=duration){motions.delete(n);return 0}
   if(t<0||n.dead||n.pooled||n.lie||n.bringStool||n.captured||n.down)return 0;
   const b=clamp(min(t,duration-t)*(duck?8:5));
   head.multiply(trs(nodMat,0,duck?-.09*b:0,0,1,1,1,0,(duck?.29:-.16)*b,.047*b));
   if(voice?.n===n&&sim<voice.end)face.expression='talk';
   const skin=People.of(n),lod=People.detail(n);
   for(const q of [-1,1]){
     const high=sun&&q<0?0:b;
     const x=duck?.227:sun?.073:.162;
     People.art.arm(skin,base,q,V(.354*q,.358,0),V(q*(.409+.088*high),.147+.235*high,.119+.128*high),
       V(q*mix(.386,x,high),mix(-.13,duck?.53:.708,high),mix(.06,duck?.055:.247,high)),lod)
   }
   return 2
 }
 function canReply(until){return !until||sim<=until&&!primary()&&!monsterTopic(vehicle||player)}
 return {reset,sky,shade,wantsSun,signal,shot,update,gesture,canReply,primary,
   inspect:()=>({pending:pending?.id,witnesses:burst?.witnesses.length||0,burst:burst?.count||0,sunUntil})}
})();
