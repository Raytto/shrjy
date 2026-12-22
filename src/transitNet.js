// Keep the existing trains and elevator panels. Only the server may move
// the character to a different station or floor in an Online street.
const TransitNet=(()=>{
 let journey=null,pending=null,platform=null,surfacePose=null;
 const send=(name,args)=>Online.send({t:'transit.'+name,...args});
 function waitFor(action,body,extra={}){
   if(pending)return false;
   if(!send(action,body)){Online.notice('网络有波动，请稍后再试');return false}
   pending={action,at:performance.now(),...extra};return true
 }
 function enter(e){
   if(!journey&&waitFor('enter',{i:e.i,j:e.j},{walk:!!e.walk,i:e.i,j:e.j})){
     // Only the first flight is locally predictable. No boarding, other
     // exits or server position changes until the station ticket arrives.
     if(e.walk)Subway.startAt({...e,provisional:true})
   }
   return true
 }
 function board(i,dir){
   if(!journey||pending||platform!=null||journey.dir)return false;
   if(!send('board',{id:journey.id,i,dir}))return false;
   journey.dir=dir;return true
 }
 function alight(i){
   if(!journey)return;
   if(!send('alight',{id:journey.id,i})){platform=i;return}
   journey.i=i;journey.dir=0;platform=null
 }
 function exit(i,j){
   if(pending?.action==='enter'){pending.back=true;return}
   if(!journey||platform!=null)return;
   if(waitFor('exit',{id:journey.id,i,j})&&Subway.active())Subway.area().leaving=true
 }
 function lift(p,q,label){
   const b=houses.indexOf(p.b),generated=!!p.generated;
   const shaft=generated?p.b.framePlan.stairs.indexOf(p.shaft):p.shaft;
   if(waitFor('lift',{b,generated,shaft,from:p.level,to:q.level},{label,y:q.py})){
     const status=$('sheet').querySelector('.liftBox .notice');
     if(status)status.textContent='正在前往 '+label
   }
 }
 // Keep only the two samples surrounding the render time. The server
 // sends full lists to this station, so changing exits, a missed heartbeat
 // or a disconnected player cannot leave a permanent duplicate at the door.
 let nextPose=0,lastPose='',lastAt=0;
 const visitors=new Map();
 function updatePose(){
   const m=Subway.area(),now=performance.now();
   if(!m||m.pending||m.leaving||document.hidden||now<nextPose||platform!=null)return;
   const x=round(m.x*100)/100,z=round((m.ride&&!m.auto?m.local:m.z)*100)/100;
   const a=round(Math.atan2(sin(m.a),cos(m.a))*1000)/1000;
   const key=[m.i,m.j,x,z,a,journey.dir].join(',');
   if(key===lastPose&&now-lastAt<420)return;
   if(send('pose',{id:journey.id,i:m.i,j:m.j,x,z,a})){
     nextPose=now+82;lastAt=now;lastPose=key
   }
 }
 function people(m){
   if(!journey||!Subway.active()||!Array.isArray(m.list))return;
   const seen=new Set();
   for(const [slot,j,u,w,r,dir] of m.list){
     const p=Online.bySlot.get(slot);
     if(!p)continue;
     seen.add(p);
     const prev=visitors.get(p)?.current;
     const current={x:u/100,z:w/100,a:r/1000,j,dir,i:m.i,at:m.at};
     const linked=prev&&prev.dir===dir&&prev.j===j&&(prev.i===m.i||dir)&&
       m.at>prev.at&&m.at-prev.at<430&&hypot(prev.x-current.x,prev.z-current.z)<4;
     visitors.set(p,{current,from:linked?prev:null})
   }
   // The two occupants can send their first next-station samples on
   // opposite sides of a room tick. Bridge that one short tunnel gap.
   for(const [p,{current:q}] of visitors)if(!seen.has(p)){
     if(q.dir&&q.dir===Subway.area().ride?.dir&&m.at-q.at<330)continue;
     visitors.delete(p)
   }
 }
 function peer(p){
   const entry=visitors.get(p);
   if(!entry||p.offline||!p.hp||!Online.connected)return;
   const {current:q,from:f}=entry,at=Online.serverNow;
   if(at-q.at>850)return;
   const k=f?clamp((at-112-f.at)/(q.at-f.at)):1;
   const x=f?mix(f.x,q.x,k):q.x,z=f?mix(f.z,q.z,k):q.z,a=f?f.a+ang(f.a,q.a)*k:q.a;
   const pose=Subway.peerPosition(q.i,q.j,x,z,a,q.dir);
   if(!pose)return;
   const speed=f?min(9,hypot(q.x-f.x,q.z-f.z)*1000/(q.at-f.at)):0;
   return {...pose,step:at*.012,speed}
 }
 function reset(walking=false){
   visitors.clear();lastPose='';nextPose=lastAt=0;
   journey=pending=platform=surfacePose=null;
   Subway.reset(walking===true)
 }
 function landing(m){
   // A server warp and its transit.surface are ordered on the same socket.
   // Keep the ongoing trip (and camera) intact until its matching response.
   if(!Subway.active()||!journey&&!pending)return false;
   surfacePose={x:m.x,y:m.y,z:m.z,a:m.a};
   return true
 }
 function abortEntrance(){
   if(!Subway.active()||!Subway.area().pending)return;
   const {i,j}=Subway.area(),e=MetroMap.stops[i].exits[j];
   const x=e.x-sin(e.a)*1.11,z=e.z+cos(e.a)*1.11;
   Object.assign(player,{x,z,y:terrainDeck(x,z,1.6)+.06,vx:0,vy:0,vz:0,ground:true});
   reset();syncUI()
 }
 function surface(m){
   if(pending?.action==='lift'){
     if(m.resume&&abs(player.y-pending.y)<.45)land();
     else pending=null;
     return
   }
   const riding=!!journey||Subway.active();
   const step=!m.emergency&&!m.resume?Subway.surfaceStep(m.i,m.j):null;
   if(riding&&surfacePose){
     const {x,y,z,a}=surfacePose;
     Object.assign(player,{x,y:max(y,floorAt(x,y+.15,z)),z,a,vx:0,vy:0,vz:0,speed:0,ground:true})
   }
   reset(!!step);if(!riding)return;
   for(const d of districts)if(d.metro===m.i)atlasLog.add(d.id);
   step?.();syncUI();shadowDirty=reflectDirty=true;
   const stop=MetroMap.stops[m.i];
   tone(985,1318,.19,.043);
   if(stop)toast(stop.name+'站　'+stop.exits[m.j].code+' 口　·　'+(m.emergency?'已从应急出口离站':'已出站'),2.4)
 }
 function land(){
   const label=pending?.label;pending=null;
   if(gate==='parkLift')closeSheet();
   viewCamera(.08);closestActors();syncUI();sfx('click');
   if(label)toast(label,2.1)
 }
 function receive(m){
   if(m.t==='transit.people')return people(m);
   if(m.t==='transit.denied'){
     if(pending?.action==='enter')abortEntrance();
     if(Subway.active())Subway.area().leaving=false;
     pending=null;
     const el=$('sheet').querySelector('.liftBox .notice');
     if(gate==='parkLift'&&el)el.textContent=m.why;
     else Online.notice(m.why);
     return
   }
   if(m.t==='transit.floor')return land();
   if(m.t==='transit.surface')return surface(m);
   if(m.t!=='transit.metro')return;
   const walk=pending?.action==='enter'&&pending.walk;
   if(walk&&Subway.active()&&pending.i===m.i&&pending.j===m.j&&!m.dir){
     const back=pending.back;
     journey={id:m.id,i:m.i,dir:0};pending=surfacePose=null;
     Subway.area().pending=false;
     if(back)exit(m.i,m.j);
     return
   }
   pending=null;
   // A short interruption can resume on the same moving train. If a
   // board/alight packet was lost, continue from the last confirmed stop.
   if(m.resume&&journey?.id===m.id&&Subway.active()&&journey.dir===m.dir&&journey.i===m.i){
     surfacePose=null;Subway.area().leaving=false;return
   }
   reset();
   journey={id:m.id,i:m.i,dir:m.dir};
   if(m.dir)alight(m.i);
   if(gate||vehicle||race){exit(m.i);return}
   Subway.startAt({...m,walk});
   if(m.why)Online.notice(m.why)
 }
 function tick(){
   if(!Online.connected)return;
   if(platform!=null)alight(platform);
   if(journey)updatePose();
   if(pending&&performance.now()-pending.at>7000){
     if(pending.action==='enter')abortEntrance();
     if(Subway.active())Subway.area().leaving=false;
     pending=null;Online.notice('尚未确认行程，请再试一次')
   }
 }
 return {enter,exit,board,alight,lift,receive,reset,tick,landing,peer}
})();
