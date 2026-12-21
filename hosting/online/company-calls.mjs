// Per-player work line. Calls are local fiction, never telephone numbers.
// room.mjs saves the account JSON, balance and ledger in one SQLite commit.
import {randomInt} from 'node:crypto';
export const callMS=11900;
const size=10,cases=100,full=(1<<size)-1;
// The UI reorders rows. Only the persisted list maps case IDs to paid bits.
function availableSlot(q,i){
 const slot=Number.isInteger(i)?q.order.indexOf(i):-1;
 return slot>=0&&!(q.called&(1<<slot))?slot:-1
}
const bits=n=>{let count=0;while(n){n&=n-1;count++}return count};
function draw(round,last){
 if(round*size<cases)return Array.from({length:size},(_,i)=>round*size+i);
 // Fisher-Yates without replacement. Never answer the same call back-to-back
 // across a shift change either. Remaining slots can draw from all 99 others.
 const deck=Array.from({length:cases},(_,i)=>i);
 for(let i=0;i<size;i++){
   let j=randomInt(i,cases);
   if(i===0&&deck[j]===last)j=(j+randomInt(1,cases))%cases;
   [deck[i],deck[j]]=[deck[j],deck[i]]
 }
 return deck.slice(0,size)
}
function migrate(v){
 // The old mask records arbitrary choices from eight contacts. A completed
 // legacy round proves all eight were seen. Keep historical fields unchanged.
 const old=(v.called||0)&255,round=Number.isSafeInteger(v.round)&&v.round>0?v.round:0;
 return {version:1,round:0,called:round?255:old,order:draw(0),held:null,
   extra:round?(round-1)*8+bits(old):0}
}
export function callState(v){
 const q=v.company;
 return {round:q.round,called:q.called,callList:q.order,held:q.held,
   pausedCalls:q.paused?Object.keys(q.paused).map(Number):null,
   callCount:q.extra+q.round*size+bits(q.called)}
}
export function companyCalls({save,earn,clock}){
 const active=new Map();
 function stop(p,s){
   active.delete(p);s.call=null
 }
 function pause(p,s){
   if(!s?.call)return;
   const q=p.data.life.company,{i,at,until}=s.call,now=clock();
   q.held=now>until+60000?null:{i,ms:Math.max(q.held?.ms||0,Math.min(callMS,now-at))};
   stop(p,s);save(p)
 }
 function join(p,s,v){
   if(!v.company){v.company=migrate(v);save(p)}
   // A replacement socket can arrive before the previous close callback.
   pause(p,s)
 }
 function expire(p,s,now){
   if(!s.call||now<=s.call.until+60000)return;
   stop(p,s);p.data.life.company.held=null;save(p)
 }
 function tick(_,now){
   for(const [p,s] of active){
     expire(p,s,now);
     if(!s.call)continue;
     // Save the reached line for server restarts. On ordinary disconnect we
     // save the exact elapsed time instead. No ticks or pay while offline.
     const elapsed=now-s.call.at,held=p.data.life.company.held;
     const ms=elapsed>=callMS?callMS:elapsed<2100?0:2100+2350*Math.min(3,Math.floor((elapsed-2100)/2350));
     if(ms>held.ms){held.ms=ms;save(p)}
   }
 }
 function handle(p,s,m,now,reply){
   const q=p.data.life.company;
   const bad=text=>reply(p,'error',text);
   if(m.t==='life.batch'){
     if(s.call||p.ride||q.called!==full)return bad('请先完成本批通话');
     q.order=draw(++q.round,q.last??q.order[size-1]);q.called=0;q.held=null;
     delete q.last;delete q.paused;
     save(p);return reply(p,'batch')
   }
   if(m.t==='life.call'){
     if(s.call||p.ride)return bad('请先结束当前通话或行程');
     const i=m.i;
     if(availableSlot(q,i)<0)return bad('请选择本批未完成的联系人');
     // Keep the old single held-call record for existing saves. If a different
     // contact is chosen, park only that call's server-measured elapsed time.
     if(q.held&&q.held.i!==i)(q.paused??={})[q.held.i]=q.held.ms;
     const ms=q.held?.i===i?q.held.ms:(q.paused?.[i]??0),at=now-ms;
     if(q.paused){delete q.paused[i];if(!Object.keys(q.paused).length)delete q.paused}
     s.call={i,at,until:at+callMS};q.held={i,ms};active.set(p,s);
     save(p);return reply(p,'calling')
   }
   if(m.t==='life.hang'){
     stop(p,s);q.held=null;save(p);return reply(p,'hang','已挂断，本次不计费')
   }
   if(m.t==='life.finish'){
     const c=s.call,slot=availableSlot(q,c?.i);
     if(!c||c.i!==m.i||now<c.until||p.ride||slot<0)
       return bad('尚未完成本次通话');
     if(!earn(p,5,'电话销售 · 通话完成'))return bad('钱包已满');
     q.called|=1<<slot;q.held=null;stop(p,s);
     if(q.called===full)q.last=c.i;
     save(p);return reply(p,'paid','完成一次骚扰电话，+5 元',{i:c.i})
   }
 }
 return {join,pause,expire,tick,handle}
}
