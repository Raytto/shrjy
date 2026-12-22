// Furniture is generated locally. Only an existing nearby fixture can
// supply the final position or angle of another player.
const homeRest=(()=>{
 const watching=new Map(),sets=new Map();
 let owner=null,request=0,visit=null,enteredShift=null;
 const now=()=>me?netNow():performance.now();
 function reset(){owner=visit=enteredShift=null;watching.clear();sets.clear()}
 function session(){
   const current=me||guard;
   if(current!==owner){reset();owner=current}
 }
 function start(kind,id){
   session();
   if(visit||inArena||!guard||kind!=='sofa'&&kind!=='bed'||typeof id!=='string'||!id.endsWith('/'+kind))return false;
   if(me&&(!connected||!me.hp||me.activity||me.ride))return false;
   const req=++request;
   visit={id,kind,req,at:now(),duration:0,confirmed:!me,paid:false};
   if(me){
     enteredShift=shift;
     position(true);
     if(!send({t:'homeRest.start',id,req}))visit=null
   }
   return !!visit
 }
 function settle(){
   if(!visit)return false;
   if(!me)return true;
   const {id,req}=visit;
   position(true);
   if(!send({t:'homeRest.settle',id,req}))stop();
   return !!visit
 }
 function stop(){
   const ended=visit;
   visit=null;
   if(!me||!connected)return;
   // Denied requests and server-side interruptions also stand up locally.
   // Send the exit point straight away, before a sparse movement checkpoint.
   // A warp changes the shift before standUp runs. The old room's floor
   // must never be sent as the player's position at the new destination.
   if(enteredShift===shift)position(true);
   enteredShift=null;
   if(ended)send({t:'homeRest.stop',id:ended.id,req:ended.req})
 }
 function grant(q){
   if(!visit||visit.kind!=='bed'||visit.paid||q?.p?.id!==visit.id||!guard||q.done)return;
   visit.paid=true;guard.energy=(guard.energy||0)+1;
   q.done=1;q.notice=window.parkLanguage.en?'Energy +1':'精力 +1';q.noticeAt=q.age+2
 }
 function step(q,dt){
   session();
   if(!visit||q?.p?.id!==visit.id||document.hidden||guard?.ended||
      me&&(!connected||!me.hp||me.ride||me.activity||!visit.confirmed&&now()-visit.at>5000)){
     return false
   }
   if(!me&&visit.kind==='bed'){
     visit.duration+=Math.max(0,dt);
     if(visit.duration>=6-1e-6)grant(q)
   }
   return true
 }
 function toggle(id){
   session();
   if(!guard||inArena||typeof id!=='string'||!id.endsWith('/tv'))return false;
   if(me){
     if(!connected||!me.hp||me.ride||me.activity)return false;
     position(true);
     return send({t:'homeRest.toggle',id,req:++request})
   }
   if(sets.has(id))sets.delete(id);
   else sets.set(id,{at:now(),seen:now(),x:player.x,y:player.y,z:player.z});
   return true
 }
 function tick(){
   if(!owner)return;
   session();
   if(me||!sets.size)return;
   const t=now();
   for(const [id,v] of sets){
     if(Math.abs(player.y-v.y)<1.15&&(player.x-v.x)**2+(player.z-v.z)**2<196)v.seen=t;
     else if(t-v.seen>=45000)sets.delete(id)
   }
 }
 function television(id){session();return sets.has(id)}
 function tvSeconds(id){session();const v=sets.get(id);return v?Math.max(0,(now()-v.at)/1000):0}
 // Only suppress offers for seats the room has confirmed. Simultaneous
 // requests for an empty seat are still decided by the server.
 function occupied(id){
   session();
   for(const v of watching.values())if(v.id===id)return true;
   return false
 }
 function receive(m){
   if(!me||!connected||inArena)return;
   session();
   if(m.t==='homeRest.denied'){
     if(visit?.req===m.req)visit=null;
     const en=window.parkLanguage.en;
     notice(m.why==='busy'?(en?'Already in use':'已经有人在用了'):
       m.why==='rate'?(en?'Please wait a moment':'稍等一下再试'):(en?'Move closer to the furniture':'请走到家具旁再试'));
     return
   }
   if(m.t==='homeRest.energy'){
     if(visit?.confirmed&&visit.req===m.req&&visit.id===m.id)grant(player.stool);
     return
   }
   if(m.t!=='homeRest.state')return;
   watching.clear();sets.clear();
   let mine=false;
   for(const [slot,who,id,at,req] of m.rows){
     if(who===me.id){
       if(visit?.req===req&&visit.id===id){visit.at=at;visit.confirmed=mine=true}
     }else watching.set(who,{id,slot,at,kind:id.endsWith('/bed')?'bed':'sofa'})
   }
   if(visit?.confirmed&&!mine)visit=null;
   for(const [id,at] of m.tv)sets.set(id,{at})
 }
 function peer(p){
   const v=watching.get(p.id);
   if(!v||p.slot!==v.slot||typeof WalkupLife==='undefined')return null;
   const pose=WalkupLife.peer(p,v.kind);
   if(pose?.stool?.p?.id!==v.id)return null;
   pose.stool.age=Math.max(0,(now()-v.at)/1000);
   return {...pose,roof:v.kind==='bed'?1.08:1.49}
 }
 return {start,settle,stop,step,toggle,television,tvSeconds,occupied,receive,peer,reset,tick,
   get activeTV(){session();return sets.size}}
})();
