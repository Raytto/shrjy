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
 function reset(walking=false){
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
   if(pending&&performance.now()-pending.at>7000){
     if(pending.action==='enter')abortEntrance();
     if(Subway.active())Subway.area().leaving=false;
     pending=null;Online.notice('尚未确认行程，请再试一次')
   }
 }
 return {enter,exit,board,alight,lift,receive,reset,tick,landing}
})();
