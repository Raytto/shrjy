 const ear=(()=>{
   const sites=earSites(),seats=new Map();
   let sequence=0,ticket=null;
   function reset(){seats.clear();ticket=null}
   function seat(id){
     const v=seats.get(id);
     if(!v||!connected||inArena)return null;
     const elapsed=Math.max(0,(netNow()-v.start)/1000);
     return elapsed<v.duration?{...v,elapsed}:null
   }
   function peer(p){
     for(const v of seats.values())if(v.owner===p.id&&v.slot===p.slot)return seat(v.id)
   }
   function pending(id){return !!ticket&&ticket.id===id&&!ticket.confirmed}
   function reserved(x,z){return sites.some(c=>(c.x-x)**2+(c.z-z)**2<2.6**2)}
   function start(id){
     if(!me||!connected||inArena||!me.hp||me.ride||me.activity||ticket||
        document.hidden||!sites.some(c=>c.id===id)||seat(id))return false;
     position(true);
     const req=++sequence;
     if(!send({t:'ear.start',id,req}))return false;
     ticket={id,req,confirmed:false};return true
   }
   function stop(id){
     if(!ticket||ticket.id!==id)return false;
     const {req}=ticket;ticket=null;
     if(seats.get(id)?.mine)seats.delete(id);
     return send({t:'ear.stop',id,req})
   }
   function receive(m){
     if(m.t==='ear.denied'){
       if(!ticket||m.req!==ticket.req||m.id!==ticket.id||ticket.confirmed)return;
       ticket=null;
       const en=window.parkLanguage.en;
       return notice(m.why==='busy'?(en?'The chair is taken. Watch for a moment.':'刚有客人坐下，先看一会儿嘛。'):
         m.why==='slow'?(en?'Try again in a moment.':'稍等一下再坐。'):
         (en?'Stand by the chair first.':'请先走到采耳椅旁。'))
     }
     if(m.t!=='ear.state')return;
     seats.clear();
     for(const [id,slot,start,req] of m.rows){
       const site=sites.find(c=>c.id===id),mine=slot===me.slot,guest=slot===-1;
       if(!site)continue;
       if(mine){
         // A cancelled request can still be on the way to the room.
         if(!ticket||ticket.id!==id||ticket.req!==req)continue;
         ticket.confirmed=true
       }
       const owner=guest?null:mine?me.id:bySlot.get(slot)?.id;
       seats.set(id,{id,slot,start,duration:site.duration,owner,guest,mine})
     }
     if(ticket?.confirmed&&!seats.get(ticket.id)?.mine)ticket=null
   }
   return {start,stop,seat,pending,peer,receive,reset,reserved}
 })();
