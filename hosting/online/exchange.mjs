// Small, authenticated address book. Game payloads do not go through this
// channel. The node doing a simulation is decided separately by zone.mjs.
import {randomBytes} from 'node:crypto';
import {maxLinks,topology} from './mesh-topology.mjs';
import {dataSignal,stunFor} from './ice-policy.mjs';
export function exchange({clock,send,players}){
 const pairs=new Map(),plan=topology();
 const session=p=>p.meshTag;
 const name=(a,b)=>[session(a),session(b)].sort().join(':');
 const link=(a,b)=>{
   const id=name(a,b);
   if(!pairs.has(id))pairs.set(id,{key:randomBytes(32).toString('base64'),
     generation:randomBytes(6).toString('hex'),consent:new Set(),approved:false});
   return pairs.get(id)
 };
 const online=p=>!!(p.ws&&p.zones&&p.meshTag&&p.started&&!p.disconnected&&!p.hidden&&!p.transit&&!(p.hp<=0));
 function fresh(p){
   p.meshTag=p.mesh?randomBytes(9).toString('hex'):'';
   p.meshLinks=new Map();p.meshHelp=new Map();p.meshUsed=0;p.meshSince=clock();
   p.meshHigh=p.meshMask=0;p.meshReported=0;p.meshSig=null;
 }
 function share(p,q){
   if(!p.zReady?.size||!q.zReady?.size)return false;
   for(const k of p.zReady)if(q.zReady.has(k))return true;
   return false
 }
 // Only peers advertising the interest-aware client can form a remote
 // candidate. Old clients retain the previous shared-cell boundary.
 const eligible=(p,q)=>p.meshCity&&q.meshCity||share(p,q);
 let last=0;
 function tick(t){
   if(players.size&&t-last<520)return;last=t;
   const all=[...players.values()].filter(online).sort((a,b)=>a.slot-b.slot);
   const book=plan(all,eligible);
   function add(p,q){
     book.get(p).set(q,false);book.get(q).set(p,false)
   }
   // A failed direct pair can request up to two additional bridges. Do
   // not ask distant peers to probe one another across the whole city.
   for(const p of all){
     for(const [q,until] of p.meshHelp){
       if(until<t||!book.get(p).get(q)){p.meshHelp.delete(q);continue}
       const left=book.get(p),right=book.get(q);
       let n=0;
       for(const o of left.keys())if(right.has(o))n++;
       if(n>=2||left.size===maxLinks&&right.size===maxLinks)continue;
       const options=all.filter(o=>o!==p&&o!==q&&(share(o,p)||share(o,q)||
         p.meshCity&&q.meshCity&&o.meshCity&&(left.has(o)||right.has(o))));
       const offset=(Math.min(p.slot,q.slot)*3+Math.max(p.slot,q.slot))%Math.max(1,options.length);
       const order=options.slice(offset).concat(options.slice(0,offset));
       for(const o of order){
         const a=!left.has(o),b=!right.has(o);
         if(!a&&!b||o.reading&&o.activity||book.get(o).size+Number(a)+Number(b)>maxLinks||
            a&&left.size>=maxLinks||b&&right.size>=maxLinks)continue;
         if(a)add(p,o);
         if(b)add(q,o);
         if(++n===2)break;
       }
     }
   }
   // A new subscription must never reuse a key with a reset sequence.
   const live=new Set();
   for(const [p,links] of book)for(const q of links.keys())live.add(name(p,q));
   for(const id of pairs.keys())if(!live.has(id))pairs.delete(id);
   for(const p of players.values()){
     if(!p.ws||!p.meshTag)continue;
     const table=[...(book.get(p)||[])].sort(([a],[b])=>a.slot-b.slot);
     const sig=(p.meshCity?'1':'0')+table.map(([o,watch])=>o.meshTag+(watch?'1':'0')).join(',');
     if(sig===p.meshSig)continue;
     p.meshSig=sig;p.meshLinks=new Map();
     const list=[],icePairs={};
     for(const [q,watch] of table){
       p.meshLinks.set(q.slot,q);
       const pair=link(p,q);
       list.push([q.slot,q.meshTag,pair.key,watch?1:0,p.wire&&q.wire?1:0]);
       if(p.meshCity&&q.meshCity)icePairs[q.slot]=pair.generation;
     }
     send(p,{t:'zone.links',...(p.meshCity?{city:1,ice:1,icePairs}:{}),self:p.meshTag,list});
   }
 }
 function handle(p,m){
   const t=clock();
   if(m.t==='zone.mesh'){
     if(typeof m.on!=='boolean'||m.on===!!p.mesh)return;
     if(!m.on){p.mesh=false;fresh(p)}
     else if(t-(p.meshToggled||0)>1800){p.mesh=true;fresh(p);p.meshToggled=t}
     return
   }
   if(!online(p))return;
   const q=p.meshLinks?.get(m.to);
   if(!q||!online(q)||q.meshTag!==m.tag||q.meshLinks?.get(p.slot)!==p||!eligible(p,q))return;
   if(t-p.meshSince>5000){p.meshUsed=0;p.meshSince=t}
   if(++p.meshUsed>70)return;
   if(m.t==='zone.assist'){
     if(eligible(p,q))p.meshHelp.set(q,t+14000);
     return
   }
   if(m.t!=='zone.signal'||typeof m.id!=='string'||!/^[a-f\d]{12}$/.test(m.id))return;
   const pair=pairs.get(name(p,q));
   if(!pair||m.grant!=null&&m.grant!==pair.generation)return;
   if(m.kind==='consent'){
     if(!p.meshCity||!q.meshCity||m.id!==pair.generation||pair.approved||m.sdp)return;
     pair.consent.add(p.slot);
     if(pair.consent.has(q.slot)){
       pair.approved=true;
       for(const [a,b] of [[p,q],[q,p]])send(a,{t:'zone.signal',from:b.slot,tag:b.meshTag,
         id:pair.generation,kind:'grant',stun:stunFor(a.ws)})
     }
     return
   }
   const approved=pair.approved&&m.grant===pair.generation;
   let sdp='';
   if(m.kind==='restart'){
     if(p.slot<=q.slot||m.sdp||t<pair.restartAt)return;
     pair.restartAt=t+3500
   }else if(m.kind==='offer'||m.kind==='answer'){
     const offer=m.kind==='offer';
     if((p.slot<q.slot)!==offer)return;
     if(offer?t<pair.offerAt||pair.previous===m.id:pair.open!==m.id||t>pair.until)return;
     sdp=dataSignal(m.sdp,m.kind,p.ws,approved);
     if(!sdp)return;
     if(offer){
       pair.previous=pair.open=m.id;pair.offerAt=t+1200;pair.until=t+7600
     }else pair.open=null
   }else return;
   send(q,{t:'zone.signal',from:p.slot,tag:p.meshTag,id:m.id,kind:m.kind,sdp,
     ...(approved?{grant:pair.generation}:{})})
 }
 return {fresh,tick,handle}
}
