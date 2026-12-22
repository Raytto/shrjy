// Nearby replicas are replaceable and loss tolerant. Simulation leases,
// inputs with lasting effects and every settlement stay on the authenticated
// room socket. A switch in this file has no power to change those leases.
function createParkMesh({clock=()=>performance.now(),RTC=window.RTCPeerConnection,wireFactory=parkPeerWire,motion=null}={}){
 const peers=new Map(),transit=new Map(),codec=new TextEncoder(),decode=new TextDecoder('utf-8',{fatal:true});
 const cap=2,maxLinks=6,maxEnvelope=20800,baseRate=70*1024,ok=()=>!!RTC&&!!globalThis.crypto?.subtle&&window.isSecureContext;
 let me=-1,self='',wire,post,consume,next=0,marker=0,sent=0,forwarded=0,usage=0,spent=0,load=0,updated=0;
 // The room grants links, not simulation authority. A city link may stay
 // warm across zones. Only watched peers may exchange their own replicas.
 let packedSent=0,packedReceived=0,city=false,controls=0;
 function clear(){
   const old=[...peers.values()];peers.clear();transit.clear();
   for(const o of old)wire.stop(o);
   self='';city=false;next=marker=spent=load=updated=usage=controls=0
 }
 function stop(){clear();me=-1;wire=post=consume=null}
 function start(slot,send,handle){
   stop();me=slot;post=send;consume=handle;forwarded=sent=usage=packedSent=packedReceived=0;
   wire=wireFactory({self:slot,post,clock,receive,opened,closed,RTC})
 }
 function open(o){
   const state=o?.pc?.connectionState;
   return o?.pipe?.readyState==='open'&&state!=='disconnected'&&state!=='closed'&&state!=='failed'
 }
 function opened(o){o.rx=o.up=clock();o.direct=quality();o.confirm=o.lastAd=0}
 function closed(o){
   o.channel++;o.up=o.confirm=o.lastAd=o.adAt=o.stable=o.uplink=0;
   o.host=false;o.direct=quality();o.ads=[];
   if(o.via===-1)fallback(o);
   for(const p of peers.values()){
     if(p.via===o.slot)fallback(p);
     p.indirect.delete(o.slot);transit.delete(pair(o.slot,p.slot))
   }
 }
 function revoke(o){
   const generation=o.channel;wire.stop(o);
   // A blocked pair may never have had a physical channel. Forget its
   // relay reservations and remove stale adjacency for any reused slot.
   if(o.channel===generation)closed(o);
   o.indirect.clear();o.grant++;
   for(const p of peers.values())p.ads=p.ads.filter(row=>row[0]!==o.slot)
 }
 function quality(){return {ok:0,rtt:0,loss:0,jitter:0,at:0,wait:0,due:0}}
 function fallback(o){
   if(o.via!==-2){o.breakAt=clock();o.switches++;o.via=-2}
 }
 function setPath(o,path){
   if(path===o.via)return;
   o.switches++;o.since=clock();o.via=path;
   // Promote the probe cadence too. A spare may otherwise expire while
   // still waiting for its next slow background check.
   const q=o.indirect.get(path);
   if(q)q.due=o.since;
 }
 function sample(q,echo,t){
   if(q.wait!==echo||!echo)return false;
   const value=t-echo;if(value<0||value>2000)return false;
   if(t-q.at>=1400)q.ok=0;
   q.wait=0;q.jitter=q.ok?q.jitter*.65+Math.abs(value-q.rtt)*.35:0;
   q.rtt=q.ok?q.rtt*.6+value*.4:value;q.ok++;q.at=t;q.loss*=.66;
   return true
 }
 function good(q,t){return q?.ok>=2&&t-q.at<1400&&q.rtt<520&&q.loss<.42}
 function timeout(q,t){
   if(q.wait&&t-q.wait>Math.min(1150,Math.max(650,q.rtt*3))){
     q.wait=0;q.loss=.35+.65*q.loss;q.ok=0;return true
   }
 }
 function directReady(p,t){
   return p?.probe&&open(p)&&good(p.direct,t)&&p.pipe.bufferedAmount<44000
 }
 function advertised(o,p,t){
   if(o===p||!directReady(o,t)||o.pipe.bufferedAmount>32768||!o.stable||o.load>61||o.room<7000||t-o.adAt>2800)return;
   const next=o.ads.find(r=>r[0]===p.slot);
   if(next&&(next[4]||o.transit<cap))return next
 }
 function usable(p,t){
   if(p.via===-1)return directReady(p,t);
   return p.via>=0&&good(p.indirect.get(p.via),t)&&!!advertised(peers.get(p.via),p,t)
 }
 function path(p,t){
   if(!p||!usable(p,t))return {mode:'server',rtt:0};
   const direct=p.via===-1,q=direct?p.direct:p.indirect.get(p.via);
   return {mode:direct?'direct':'relay',via:p.via,host:!!(direct&&p.host),
     rtt:Math.round(q?.rtt||0),jitter:Math.round(q?.jitter||0),loss:Math.round(100*(q?.loss||0))}
 }
 function status(slot){
   const p=peers.get(slot);return path(p?.watch?p:null,clock())
 }
 function reach(slot){
   const p=peers.get(slot);
   if(!p?.probe)return null;
   const t=clock(),r=path(p,t);
   // Only expose measurements and slots. Hints expire even when the game
   // has stopped ticking, and never authorize a packet on their own.
   const neighbors=directReady(p,t)&&t-p.adAt<=2800?p.ads.map(([slot,rtt,jitter,loss])=>({slot,rtt,jitter,loss})):[];
   return {slot,watch:p.watch,open:open(p),reachable:r.mode!=='server',via:-2,jitter:0,loss:0,...r,neighbors,
    ice:!!p.ice,localReflexive:!!p.localReflexive,remoteReflexive:!!p.remoteReflexive,selected:p.selected||'unknown'}
 }
 function report(){
   return {active:ok(),sent,forwarded,packedSent,packedReceived,rate:Math.round(usage),limit:band(),circuits:transit.size,
     links:[...peers.values()].filter(p=>p.probe).map(p=>reach(p.slot)),
     paths:[...peers.values()].filter(p=>p.watch).map(p=>({slot:p.slot,...status(p.slot),switches:p.switches}))}
 }
 function parseKey(s){
   const raw=Uint8Array.from(atob(s),c=>c.charCodeAt(0));
   return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
 }
 function handle(m){
   if(!ok()||me<0)return;
   if(m.t==='zone.signal'){
     const peer=peers.get(m.from);
     if(peer?.probe&&peer.tag===m.tag)return wire.signal(peer,m);
     return
   }
   if(m.t!=='zone.links'||!Array.isArray(m.list)||typeof m.self!=='string')return;
   if(self!==m.self)clear();
   self=m.self;city=m.city===1;
   const living=new Map();
   for(const row of m.list){
     if(!Array.isArray(row))continue;
     const [slot,tag,key]=row;
     if(Number.isInteger(slot)&&slot>=0&&slot<64&&slot!==me&&typeof tag==='string'&&typeof key==='string')living.set(slot,row)
   }
   for(const [slot,p] of peers)if(living.get(slot)?.[1]!==p.tag){peers.delete(slot);revoke(p)}
   const t=clock();
   let count=0;
   for(const [slot,tag,secret,watch,compact] of living.values()){
     let o=peers.get(slot);
     if(!o){
       o={slot,tag,via:-2,indirect:new Map(),ads:[],direct:quality(),watch:false,grant:0,channel:0,
         born:t,retry:t+Math.random()*90,request:t,rx:t,confirm:0,asked:0,seq:0,token:0,
         low:0,high:0,seen:new Set(),switches:0,since:0,breakAt:0,volume:0,count:0,account:t};
       peers.set(slot,o);
       parseKey(secret).then(k=>{o.key=k}).catch(()=>{})
     }
     // An older room may grant more links. Pause extra probes but retain
     // their sequence spaces until the room actually revokes the keys.
     const probe=count++<maxLinks,allowed=probe&&(watch===1||watch===true);
     if(!probe&&o.probe)revoke(o);
     if(o.watch!==allowed)o.grant++;
     if(!probe||!city&&!allowed)fallback(o);
     o.probe=probe;o.compact=compact===1&&!!motion;o.watch=allowed
     wire.authorize?.(o,probe&&city&&m.ice===1?m.icePairs?.[slot]:null)
   }
 }
 // Protect a relayed datagram end to end. A player forwarding the encrypted
 // envelope is not given either endpoint's directional sequence space/key.
 // The key changes on every login, reconnect or opt-out/opt-in.
 function params(src,dst,serial){
   const iv=new Uint8Array(12),v=new DataView(iv.buffer);
   v.setUint32(0,src);v.setUint32(4,dst);v.setUint32(8,serial);
   return {name:'AES-GCM',iv}
 }
 // The outer sequence is local to this peer pair. Unwrap compact
 // packets exclusively as replaceable zone samples, never as room commands.
 function compact(p,data){
   const d=data[2];
   if(!p.compact||data[0]!==2||data[1]>=2**31||d?.[0]!==0||!Array.isArray(d[2]))return;
   return motion.packet({t:'zone.push',seq:d[1],fast:data[1],packed:1,d:d[2]})
 }
 function expand(p,bytes){
   const m=p.compact&&motion.readPacket(bytes);
   if(m?.t!=='zone.push')return;
   packedReceived++;
   return [2,m.fast,[0,m.seq,m.d]]
 }
 function tunnel(p,hop,value){
   if(!p.key||!hop||p.token>=0xfffffffe)return false;
   const part=compact(p,value),data=part||codec.encode(JSON.stringify(value));
   // Account for the GCM tag and base64 before reporting success to
   // ZoneNet. An oversize sample must take the room socket immediately.
   if(data.length+16>maxEnvelope/4*3)return false;
   encrypt(p,hop,++p.token,data,!!part,city&&value[0]!==2);
   return true
 }
 async function encrypt(p,hop,serial,data,packed,probe){
   const grant=p.grant,channel=hop.channel;
   try{
     const buffer=await crypto.subtle.encrypt(params(me,p.slot,serial),p.key,data);
     if(peers.get(p.slot)!==p||peers.get(hop.slot)!==hop||grant!==p.grant||channel!==hop.channel||
        !p.probe||!hop.probe||!open(hop)||!probe&&!p.watch)return;
     const b64=btoa(String.fromCharCode(...new Uint8Array(buffer)));
     const raw=JSON.stringify(probe?[3,p.slot,serial,b64,1]:[3,p.slot,serial,b64]);
     if(wire.send(hop,raw)){sent+=raw.length;if(packed)packedSent++;return}
   }catch{}
   if(p.via===hop.slot)fallback(p)
 }
 async function unwrap(p,hop,serial,b64,probe){
   if(!p.key||serial<=p.low||p.seen.has(serial))return;
   const grant=p.grant,channel=hop.channel;
   try{
     const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
     const plain=await crypto.subtle.decrypt(params(p.slot,me,serial),p.key,bytes);
     if(peers.get(p.slot)!==p||peers.get(hop.slot)!==hop||serial<=p.low||p.seen.has(serial)||
        grant!==p.grant||channel!==hop.channel||!p.probe||!open(hop))return;
     const raw=new Uint8Array(plain);
     const body=raw[0]===145?!probe&&p.watch&&expand(p,raw):JSON.parse(decode.decode(plain));
     p.high=Math.max(serial,p.high);p.low=Math.max(0,p.high-128);p.seen.add(serial);
     if(p.seen.size>180)for(const v of p.seen)if(v<=p.low)p.seen.delete(v);
     if(!Array.isArray(body))return;
     if(body[0]===0&&Number.isFinite(body[1]))return tunnel(p,hop,[1,body[1]]);
     if(body[0]===1){
       const q=p.indirect.get(hop.slot);
       if(q)sample(q,body[1],clock());
     }else if(!probe&&body[0]===2)deliver(p,body)
   }catch{}
 }
 function deliver(p,v){
   if(!p.watch||!Number.isSafeInteger(v[1])||v[1]<1||!Array.isArray(v[2]))return;
   if(v[1]<=p.seq-64||p.delivered?.has(v[1]))return;
   if(!p.delivered)p.delivered=new Set();
   p.seq=Math.max(p.seq,v[1]);p.delivered.add(v[1]);
   if(p.delivered.size>98)for(const i of p.delivered)if(i<=p.seq-64)p.delivered.delete(i);
   consume(p.slot,v[2])
 }
 function band(){
   let b=baseRate;
   for(const p of peers.values())if(p.uplink>0&&open(p))b=Math.min(b,p.uplink*.24);
   return Math.floor(b)
 }
 function busy(){return document.hidden||load>63||spent>=band()||usage>band()*1.12}
 function pair(a,b){return Math.min(a,b)*64+Math.max(a,b)}
 function forward(p,o,v,t,size,probe){
   // Transit datagrams (4) are terminal. Only a live neighbour can originate
   // a route request (3); no nested envelopes or arbitrary destinations.
   // Short, authenticated echo probes have a separate, small packet budget
   // so testing a spare does not occupy one of the two payload circuits.
   const id=pair(p.slot,o.slot),can=probe?controls<32:transit.has(id)||transit.size<cap;
   const msg=probe?[4,p.slot,v[2],v[3],1]:[4,p.slot,v[2],v[3]];
   if(!can||!open(o)||busy()||spent+size>band()||!wire.send(o,JSON.stringify(msg),26000)){
     wire.send(p,JSON.stringify([5,o.slot]));return
   }
   spent+=size;forwarded+=size;
   if(probe)controls++;else transit.set(id,t+1700)
 }
 function receive(o,str){
   if(peers.get(o.slot)!==o||!o.probe||!open(o)||typeof str!=='string'&&!o.watch)return;
   const t=clock();
   if(t-o.account>=1000){o.account=t;o.count=o.volume=0}
   if(++o.count>190||(o.volume+=str.length)>405000)return;
   let v;try{v=typeof str==='string'?JSON.parse(str):expand(o,str)}catch{return}
   if(!Array.isArray(v))return;
   if(v[0]===0){
     if(!Number.isFinite(v[1]))return;
     o.rx=t;
     const short=o.lastAd&&t-o.lastAd<930;
     let info=null;
     if(!short){
       o.lastAd=t;
       const adj=[];
       for(const p of peers.values())if(p!==o&&directReady(p,t)){
         const q=p.direct;
         adj.push([p.slot,Math.round(q.rtt),Math.round(q.jitter),Math.round(q.loss*100),transit.has(pair(p.slot,o.slot))?1:0])
       }
       info=[adj,Math.round(load),Math.max(0,band()-Math.round(usage)),transit.size,busy()?0:Math.min(60,Math.floor((t-o.up)/1000))]
     }
     wire.send(o,JSON.stringify([1,v[1],info]));return
   }
   if(v[0]===1){
     if(!sample(o.direct,v[1],t))return;
     o.rx=t;
     const a=v[2];
     if(Array.isArray(a)&&a.length===5&&Array.isArray(a[0])&&a[0].length<30&&a.slice(1).every(Number.isFinite)&&
        a[1]>=0&&a[1]<=190&&a[2]>=0&&a[2]<=baseRate&&Number.isInteger(a[3])&&a[3]>=0&&a[3]<=cap&&a[4]>=0&&a[4]<=60){
       const rows=new Map();
       for(const r of a[0]){
         if(!Array.isArray(r)||r.length!==5||!r.every(Number.isInteger))continue;
         const [slot,rtt,jitter,loss,held]=r;
         if(slot!==o.slot&&peers.get(slot)?.probe&&rtt>=0&&rtt<=520&&jitter>=0&&jitter<=2000&&
            loss>=0&&loss<=42&&(held===0||held===1))rows.set(slot,r)
       }
       o.ads=[...rows.values()];o.load=a[1];o.room=a[2];o.transit=a[3];o.stable=a[4];o.adAt=t
     }
     return
   }
   if(v[0]===2)return deliver(o,v);
   const other=peers.get(v[1]);if(!other?.probe||other===o)return;
   if(v[0]===5){
     const q=other.indirect.get(o.slot);if(!q)return;
     Object.assign(q,quality(),{retry:t+4500});
     if(other.via===o.slot)fallback(other);
     return
   }
   if(![3,4].includes(v[0])||!Number.isInteger(v[2])||v[2]<1||v[2]>0xffffffff||typeof v[3]!=='string'||v[3].length>maxEnvelope)return;
   const probe=city&&v[4]===1;
   if(probe&&v[3].length>80)return;
   if(v[0]===3)return forward(o,other,v,t,str.length,probe);
   if(other.watch||probe)unwrap(other,o,v[2],v[3],probe)
 }
 function select(p,t){
   if(directReady(p,t)){
     // A returning direct path must work in both directions for a moment.
     if(!p.confirm)p.confirm=t;
     if(p.via!==-1&&t-p.confirm>=360)setPath(p,-1);
     if(p.via===-1)return
   }else{p.confirm=0;if(p.via===-1)fallback(p)}
   if(t-p.born<650||!p.key||peers.size<2)return;
   if(p.watch&&(p.via<0||!peers.get(p.via)?.watch)&&(!p.asked||t-p.asked>6400)){
     post({t:'zone.assist',to:p.slot,tag:p.tag});p.asked=t
   }
   const choices=[];
   for(const o of peers.values()){
     const next=advertised(o,p,t);
     if(!next)continue;
     const q=p.indirect.get(o.slot)||quality();
     p.indirect.set(o.slot,q);
     // An attractive but unresponsive claim must yield its probe slot to
     // other candidates. Only endpoint echoes count as successful probes.
     if(timeout(q,t))q.retry=t+1800;
     if(q.retry>t)continue;
     const raw=o.direct.rtt+next[1]+1.8*(o.direct.jitter+next[2])+460*o.direct.loss+4.6*next[3];
     const measured=good(q,t)?q.rtt+q.jitter*1.7+500*q.loss:raw+12;
     const cost=.68*measured+.32*raw+o.load*.42+o.transit*17+190000/o.room-Math.min(10,o.stable);
     choices.push({o,q,cost})
   }
   choices.sort((a,b)=>a.cost-b.cost||a.o.slot-b.o.slot);
   const prev=choices.find(r=>r.o.slot===p.via);
   if(p.via>=0&&(!prev||!good(prev.q,t)))fallback(p);
   if(!city&&t-p.breakAt<410&&p.switches)return;
   let probes=0;
   for(const {o,q} of choices){
     if(o.slot!==p.via&&++probes>(p.via>=0?1:2))continue;
     if(q.wait||t<q.due)continue;
     q.wait=t;q.due=t+(o.slot===p.via?410:q.ok<2?245:920);
     if(!tunnel(p,o,[0,t])){q.wait=0;q.retry=t+850}
   }
   const best=choices.find(r=>good(r.q,t)&&r.q.rtt<440);
   if(best&&(p.via===-2||(prev&&t-p.since>5400&&prev.cost>best.cost*1.35+15)))setPath(p,best.o.slot)
 }
 function tick(t=clock()){
   if(me<0||!ok()||!peers.size)return;
   if(!updated||t-updated>=1000){
     usage=spent*1000/Math.max(1000,t-updated);
     spent=controls=0;updated=t;
   }
   if(t<next)return;
   const drift=next?Math.max(0,t-next):0;
   load=load*.78+Math.min(190,drift)*.22;
   next=t+110;
   for(const [key,until] of transit)if(until<t)transit.delete(key);
   for(const o of peers.values()){
     if(!o.probe)continue;
     wire.tick(o,t);
     if(o.pipe?.readyState==='open'&&t-o.rx>4200){wire.stop(o,true);continue}
     if(open(o)){
       if(!o.up)opened(o);
       const q=o.direct;
       timeout(q,t);
       if(!q.wait&&t>=q.due){
         if(wire.send(o,JSON.stringify([0,t]))){
           q.wait=t;q.due=t+(q.ok<2?220:o.watch?465:720)
         }
       }
     }
   }
   for(const p of peers.values())if(p.probe&&(city||p.watch))select(p,t)
 }
 function send(slot,value){
   const p=peers.get(slot);
   if(!p?.watch||document.hidden)return false;
   const t=clock();
   if(!usable(p,t)){
     if(p.via!==-2){fallback(p);if(city)select(p,t)}
     if(!usable(p,t))return false
   }
   const data=[2,++marker,value];
   if(p.via===-1){
     const part=compact(p,data),s=part||JSON.stringify(data);
     if(wire.send(p,s)){sent+=s.length;if(part)packedSent++;return true}
   }else{
     const via=peers.get(p.via);
     return tunnel(p,via,data)
   }
   fallback(p);return false
 }
 return Object.freeze({start,stop,send,handle,status,reach,tick,report,
   get active(){return ok()},get supported(){return ok()}})
}
