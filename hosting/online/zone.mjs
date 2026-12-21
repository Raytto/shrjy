// Interest and leases only: no road graph, steering, collision or NPC AI.
// Car and pedestrian rows are opaque apart from identity and position.
import {motionCodec} from './motion.mjs';
import {exchange} from './exchange.mjs';
import {randomBytes,createHash} from 'node:crypto';
const SPAN=256,ANCHOR=512,EDGE=22,GRACE=1350,HEART=3700;
export const zoneKey=(x,z)=>Math.floor(x/SPAN)*ANCHOR+Math.floor(z/SPAN);
const pos=k=>{const x=Math.floor((k+256)/ANCHOR);return [(x+.5)*SPAN,(k-x*ANCHOR+.5)*SPAN]};
const finite=n=>Number.isFinite(n)&&Math.abs(n)<1e10;
const identity=id=>typeof id==='string'&&/^[nc][\w.-]{1,39}$/.test(id);
const valid=r=>Array.isArray(r)&&r.length>=5&&r.length<=27&&identity(r[0])&&
 r.slice(1).every(finite)&&r[1]>-24500&&r[1]<=37800&&Math.abs(r[2])<6000&&Math.abs(r[3])<33000;
const inside=(c,x,z,margin)=>Math.abs(c.x-x)<=SPAN*.5+margin&&Math.abs(c.z-z)<=SPAN*.5+margin;
const hasView=p=>p.started&&p.zones&&!p.disconnected&&!p.hidden&&!p.transit&&p.hp>0;
const client=p=>hasView(p)&&!p.activity;
const score=(c,p)=>Math.hypot(c.x-p.x,c.z-p.z)+(p.reading?245:0)+(p.ride?.seat>0?50:0);

// A lease keeps simulation work alive. It does not subscribe everyone in
// the cell to moving objects. A little hysteresis avoids rapid respawns at
// the boundary. New readers always get a full baseline before any deltas.
const sight={n:144,c:248,edge:12};
function inView(p,c,row){
 if(!p.meshCity||c.owner===p)return true;
 const id=row[0],r=sight[id[0]]+(p.zSeen.has(id)?sight.edge:0),v=p.zView||p;
 return (row[1]-v.x)**2+(row[3]-v.z)**2<=r*r
}

export function focus(p){
 const out=new Set(),speed=p.ride?Math.min(145,Math.max(0,p.zoneSpeed||0)):0;
 const far=Math.min(640,Math.max(0,speed-13)*6.4),r=p.meshCity?288:264;
 function add(x,z,range){
   for(let ix=Math.floor((x-range)/SPAN);ix<=Math.floor((x+range)/SPAN);ix++){
     for(let iz=Math.floor((z-range)/SPAN);iz<=Math.floor((z+range)/SPAN);iz++){
       const dx=Math.max(0,Math.abs((ix+.5)*SPAN-x)-SPAN*.5);
       const dz=Math.max(0,Math.abs((iz+.5)*SPAN-z)-SPAN*.5);
       if(dx*dx+dz*dz<=range*range)out.add(ix*ANCHOR+iz)
     }
   }
 }
 const view=p.zView||p;
 add(view.x,view.z,r);
 if(far>20){
   const dx=p.zoneDir?.[0]??Math.sin(p.a),dz=p.zoneDir?.[1]??-Math.cos(p.a);
   for(let i=1;i<=Math.ceil(far/170);i++){
     const d=170+Math.min(far,170*i);add(view.x+d*dx,view.z+d*dz,172)
   }
 }
 return out
}

// The device can reuse a recent cell only if the server's current rows
// hash to the very same content. No client cache is accepted as a write.
function matches(c,hint){
 if(!hint||!c.rows.size||hint[1]!==c.rows.size)return false;
 const rows=[...c.rows.values()].sort((a,b)=>a[0]<b[0]?-1:1);
 return createHash('sha256').update(JSON.stringify(rows)).digest('hex')===hint[2]
}
export default function create(ctx){
 const {players,clock,send}=ctx;
 const mesh=exchange(ctx),motion=motionCodec();
 function unpack(entries){
   const list=[];
   for(const a of entries){
      if(!Array.isArray(a)||!identity(a[2]))continue;
      const item=motion.read(a,book.get(a[2])?.rows.get(a[2]));
      if(item)list.push(item)
   }
   return list
 }
 const cells=new Map(),book=new Map(),tombs=new Map(),intents=new Map(),used=new Map();
 const instance=randomBytes(6).toString('hex');
 let epoch=0,serial=0,revision=0,next=0,dirty=true,gc=0,head=0;
 function ensure(k,t){
   let c=cells.get(k);
   if(!c){
     const [x,z]=pos(k);
     c={key:k,x,z,epoch:0,owner:null,backup:null,head:0,rows:new Map(),watch:new Set(),seen:t,
       n:0,c:0,since:0,token:++serial};cells.set(k,c)
   }
   return c
 }
 function authority(x,z){
   const c=cells.get(zoneKey(x,z));
   return c?.owner&&!c.owner.activity?c:null
 }
 function sendRows(p,rows,gone=[],initial=false,source=-1,seq=0,cache=null){
   // Most subscribers in a crowd receive exactly the same rows. Reuse
   // encoded bytes within this push only, and only for identical selections.
   if(!p.wire||gone.length)cache=null;
   if(cache){
     if(cache.version===p.zVersion&&cache.rows?.length===rows.length&&rows.every((v,i)=>v===cache.rows[i])){
       for(const msg of cache.packets)send(p,msg);
       return
     }
     cache.version=p.zVersion;cache.rows=rows;cache.packets=[]
   }
   // Bound WebSocket records even for neighbourhood snapshots.
   const chunks=Math.max(Math.ceil(rows.length/45),Math.ceil(gone.length/128));
   for(let i=0;i<chunks;i++){
     const msg={t:'zone.rows',d:rows.slice(i*45,i*45+45),gone:gone.slice(i*128,i*128+128),initial,head,source,seq};
     const packet=p.wire&&motion.packet(msg,p.zVersion)||msg;
     if(cache)cache.packets.push(packet);
     send(p,packet)
   }
 }
 function forgetView(p){
   if(p.zCells)for(const k of p.zCells)cells.get(k)?.watch.delete(p);
   p.zSeen=new Set();p.zChecked=null;p.zView=null;p.zFocusAt=0;p.zFocusRide=null;
   p.zCells=new Set();p.zReady=new Set();p.zLayout='';p.zLast=null;p.zVersion=1;p.zWide=false;
   p.zAt=0;dirty=true
 }
 function join(p){
   if(!p.zones)return;
   forgetView(p);mesh.fresh(p);p.zAt=clock();p.zHints=null;
   send(p,{t:'zone.hello',instance,head,span:SPAN,hold:GRACE,...(p.meshCity?{sight}:{}),...(p.zSeq?{seq:p.zSeq}:{})})
 }
 function resume(p){
   join(p);
   // Retain an old owner's right during a brief gap, but do not accept
   // updates until that owner has acknowledged its replacement snapshot.
   for(const c of cells.values())if(c.owner===p)c.recoverUntil=clock()+GRACE
 }
 function leave(p){
   forgetView(p);
   for(const c of cells.values()){
     if(c.owner===p)c.left=true;
     if(c.backup===p)c.backup=null
   }
   dirty=true
 }
 function subscribe(p,t){
   const eligible=hasView(p),keys=eligible?focus(p):new Set(),added=[],gone=[];
   for(const k of p.zCells)if(!keys.has(k)){
     const c=cells.get(k);
     // Only the lease has a wider exit band. Its rows remain subject
     // to the normal pedestrian and vehicle sight checks below.
     if(eligible&&p.meshCity&&c){
       const v=p.zView||p,dx=Math.max(0,Math.abs(c.x-v.x)-SPAN*.5),dz=Math.max(0,Math.abs(c.z-v.z)-SPAN*.5);
       if(dx*dx+dz*dz<=(288+sight.edge)**2){keys.add(k);continue}
     }
     c?.watch.delete(p);p.zReady.delete(k);gone.push(k);
     if(c&&p.meshCity)for(const id of c.rows.keys())p.zSeen.delete(id)
   }
   for(const k of keys){
     const c=ensure(k,t);c.seen=t;
     if(p.zCells.has(k))continue;
     c.watch.add(p);added.push(k)
   }
   if(!added.length&&!gone.length)return;
   p.zCells=keys;
   const reuse=[],rows=[];
   for(const k of added){
     const c=cells.get(k),hint=p.zHints?.get(k);
     const initial=p.meshCity?[...c.rows.values()].filter(row=>inView(p,c,row)):c.rows.values();
     if(p.meshCity)for(const row of initial)p.zSeen.add(row[0]);
     if(hint&&(!p.meshCity||initial.length===c.rows.size)&&matches(c,hint))reuse.push([k,c.epoch,hint[2]]);
     else for(const row of initial)rows.push([k,c.epoch,row]);
     p.zHints?.delete(k)
   }
   send(p,{t:'zone.view',added,gone,head,...(reuse.length?{reuse}:{})});
   sendRows(p,rows,[],true);
   if(added.length)send(p,{t:'zone.sync',keys:added,head})
 }
 function refreshView(p){
   if(!p.meshCity||!p.ws||!hasView(p))return;
   const prior=p.zChecked,{x,z}=p.zView||p;
   if(prior&&prior.x===x&&prior.z===z&&prior.layout===p.zLayout)return;
   p.zChecked={x,z,layout:p.zLayout};
   const added=[],gone=[];
   for(const k of p.zCells){
     const c=cells.get(k);if(!c?.rows.size)continue;
     for(const [id,row] of c.rows){
       const need=inView(p,c,row),known=p.zSeen.has(id);
       if(need===known)continue;
       if(need){p.zSeen.add(id);added.push([k,c.epoch,row])}
       else{p.zSeen.delete(id);gone.push(id)}
     }
   }
   if(added.length||gone.length)sendRows(p,added,gone,true)
 }
 function eligible(p,c,t,traffic=false){
   return p&&hasView(p)&&p.zReady?.has(c.key)&&c.watch.has(p)&&p.ws&&t-p.zAt<HEART&&
     (!p.activity||traffic&&p.activity==='race'&&ctx.modules?.activity?.streetTraffic?.(p,t))
 }
 function elect(c,t){
   // Select the two best eligible writers in one pass. A runner-up
   // changing by centimetres should not rewire every visitor in the cell.
   const old=c.owner,spare=c.backup;
   let lo=0,hi=0,first=null,second=null,oldCost=Infinity,spareCost=Infinity,a=Infinity,b=Infinity;
   for(const v of c.watch){
     if(!v.zReady?.has(c.key))continue;
     if(v.slot<30)lo|=1<<v.slot;else hi|=1<<(v.slot-30);
     if(!eligible(v,c,t,true))continue;
     // A street racer is a last resort for moving cars, never preferable
     // to an ordinary client. No extra cells, members or interaction rights.
     const cost=score(c,v)+(v.activity?2000:0);
     if(v===old)oldCost=cost;
     if(v===spare)spareCost=cost;
     if(cost<a||cost===a&&v.slot<first.slot){
       second=first;b=a;first=v;a=cost
     }else if(cost<b||cost===b&&v.slot<second.slot){second=v;b=cost}
   }
   let chosen=old;
   if(oldCost===Infinity){
     // A short outage must not promote the backup on one missed frame.
     const hold=old&&!c.left&&(old.disconnected&&t-old.disconnected<GRACE||
        old.ws&&t<(c.recoverUntil||0)&&!old.zReady?.has(c.key));
     if(!hold)chosen=spareCost<Infinity&&(!spare.activity||first?.activity)?spare:first
   }else if(first!==old&&(old.activity&&!first.activity||t-c.since>2600&&oldCost-a>112)){
     chosen=first
   }
   if(chosen!==old){
     c.epoch=++epoch;c.owner=chosen;c.since=t;c.left=false;c.recoverUntil=0;
     for(const event of intents.values())if(event.k===c.key)event.sent=0;
   }
   const candidate=chosen===first?second:first;
   const stable=spare&&spare!==chosen&&spareCost<Infinity&&spareCost<=(chosen===first?b:a)+24;
   c.backup=stable?spare:candidate;
   const alt=c.backup?.slot??-1;
   if(c.wireEpoch!==c.epoch||c.alt!==alt||c.lo!==lo||c.hi!==hi){
     c.wireEpoch=c.epoch;c.alt=alt;c.lo=lo;c.hi=hi;c.revision=++revision;
     const members=[];
     for(let i=0;i<60;i++)if((i<30?lo:hi)&(1<<(i%30)))members.push(i);
     c.members=members;
     c.compact=hi&&String(lo).length+1+String(hi).length<JSON.stringify(members).length
   }
 }
 function layout(p,t){
   // A cell revision includes owner epoch, backup and both membership
   // masks. Most layouts never change during a tick. Skip serializing them.
   let sig=p.zWide?'W':String(p.zVersion);
   for(const k of p.zCells)sig+='.'+cells.get(k).revision;
   if(sig!==p.zLayout){
     const list=[];
     for(const k of p.zCells){
       const c=cells.get(k),row=[k,c.epoch,c.owner?.slot??-1,c.alt];
       if(p.zWide&&c.compact)row.push(c.lo,c.hi);
       else row.push(p.zVersion===2&&!c.hi?c.lo:c.members);
       list.push(row)
     }
     p.zLayout=sig;
     send(p,{t:'zone.map',list,head,at:t})
   }
   refreshView(p)
 }
 function erase(id,until=0){
   const c=book.get(id);if(!c)return;
   c.rows.delete(id);c[id[0]]--;book.delete(id);
   if(until)tombs.set(id,until);
   c.head=++head;
   for(const q of c.watch)if(!q.meshCity||q.zSeen.delete(id))sendRows(q,[],[id]);
 }
 function stream(p,entries,t,seq=0,fast=0,packed=false,fastHi=0){
   const packets=new Map();
   const batch=q=>{
     if(!packets.has(q))packets.set(q,{rows:[],gone:[]});
     return packets.get(q)
   };
   for(const msg of entries){
     if(!Array.isArray(msg)||msg.length!==3)continue;
     const [k,e,r]=msg,c=cells.get(k);
     if(!c||c.owner!==p||c.epoch!==e||!eligible(p,c,t,true))continue;
     const id=typeof r==='string'?r:r?.[0];
     if(!identity(id))continue;
     const current=book.get(id);
     // Only the established road-following format (type 1), never people,
     // parked cars or other entities. Ordinary drivers retain priority.
     if(p.activity){
       const old=current?.rows.get(id);
       if(id[0]!=='c'||current&&old?.[17]!==1||typeof r!=='string'&&
          (r[17]!==1||r.length!==23||!(r[10]&1)||old&&(r[7]!==old[7]||r[8]!==old[8])))continue;
     }
     if(current&&current!==c){
       if(current.watch.has(p)&&inView(p,current,current.rows.get(id))){
         if(p.meshCity)p.zSeen.add(id);
         batch(p).rows.push([current.key,current.epoch,current.rows.get(id)])
       }
       else batch(p).gone.push(id);
       continue
     }
     if(typeof r==='string'){
       if(current)erase(id,t+8000);
       continue
     }
     if(!valid(r))continue;
     // Busy streets need spare slots for arriving drivers as well as the
     // ambient fleet. Retain the small-area bound away from player crowds.
     const capacity=id[0]==='n'?96:64+Math.min(20,Math.ceil(Math.max(0,c.watch.size-20)/2));
     if(!current&&(tombs.get(id)>t||c[id[0]]>=capacity||!inside(c,r[1],r[3],.02))){
       batch(p).gone.push(id);continue
     }
     if(!inside(c,r[1],r[3],EDGE+73))continue;
     let dest=c;
     if(!inside(c,r[1],r[3],EDGE)){
       const other=cells.get(zoneKey(r[1],r[3]));
       if(other?.owner&&other.watch.size)dest=other;
     }
     if(dest!==c){
       c.rows.delete(id);c[id[0]]--;
       for(const q of c.watch)if(!dest.watch.has(q)&&(!q.meshCity||q.zSeen.delete(id)))batch(q).gone.push(id);
       for(const event of intents.values())if(event.id===id){event.k=dest.key;event.sent=0}
     }
     if(!current||dest!==c)dest[id[0]]++;
     // A reliable full update can still travel in the lossless motion
     // format when the immutable appearance and cell have not changed.
     const compatible=current&&dest===c&&(packed||motion.compatible(r,c.rows.get(id)));
     dest.rows.set(id,r);book.set(id,dest);
     dest.head=++head;dest.seen=t;
     const v=[dest.key,dest.epoch,r];
     let delta;
     for(const q of dest.watch){
       const known=!q.meshCity||q.zSeen.has(id);
       if(!inView(q,dest,r)){
         if(known){q.zSeen.delete(id);batch(q).gone.push(id)}
         continue
       }
       if(!known)q.zSeen.add(id);
       if(q===p&&dest===c)continue;
       if(known&&current&&dest===c&&q.zReady?.has(k)&&((q.slot<30?fast:fastHi)&(1<<(q.slot%30)))&&
          p.meshLinks?.get(q.slot)===q&&q.meshLinks?.get(p.slot)===p)continue;
       batch(q).rows.push(known&&compatible&&q.motion&&q.zReady?.has(k)&&(packed||q.zVersion===2)?(delta??=motion.pack(v)):v)
     }
   }
   const cache={};
   for(const [peer,{rows,gone}] of packets)sendRows(peer,rows,gone,false,p.slot,seq,cache)
 }

 function resolve(job,settled){
   // A backup may render a short cue. It cannot apply damage or mint
   // another event. Send the actual verdict even for a rejected intent.
   const p=job.spare;
   if(p?.ws)send(p,{t:'zone.verdict',n:job.n,id:job.id,settled,head});
   intents.delete(job.n)
 }
 function deliver(job,t){
   const c=book.get(job.id);
   if(!c?.owner)return;
   if(c.backup&&job.spare!==c.backup&&eligible(c.backup,c,t)){
     job.spare=c.backup;
     send(c.backup,{t:'zone.spare',n:job.n,id:job.id,k:c.key,e:c.epoch,slot:job.slot,nums:job.nums,head})
   }
   if(!eligible(c.owner,c,t)||t-job.sent<520)return;
   job.sent=t;job.k=c.key;
   send(c.owner,{t:'zone.event',n:job.n,k:c.key,e:c.epoch,id:job.id,nums:job.nums,slot:job.slot})
 }
 function ask(p,m,t){
   const c=book.get(m.id);
   if(!client(p)||!c?.watch.has(p)||!Array.isArray(m.nums)||m.nums.length>12||!m.nums.every(finite)||
      typeof m.n!=='string'||!/^[a-zA-Z0-9_-]{3,36}$/.test(m.n)||intents.size>=160)return;
   const n=p.slot+'-'+m.n;
   if(used.has(n)||intents.has(n))return;
   const row=c.rows.get(m.id);
   if(!row||Math.hypot(row[1]-p.x,row[3]-p.z)>287)return;
   const op=m.nums[0],harm=m.id[0]==='c'?op===1||op===3:op>=1&&op<=4;
   const target={x:row[1],y:row[2],z:row[3]};
   if(harm&&ctx.ward?.active&&(ctx.ward.inside(p)||ctx.ward.inside(target)||ctx.ward.hit(p,target)))return;
   if(harm&&(ctx.school?.inside(p)||ctx.school?.hit(p,target)))return;
   const job={n,id:m.id,slot:p.slot,k:c.key,nums:m.nums,sent:0,until:t+5200};
   if(harm&&ctx.school)job.impact={origin:{x:p.x,z:p.z},target};
   intents.set(n,job);deliver(job,t)
 }
 function commit(p,m,t){
   const event=intents.get(m.n);if(!event)return;
   const c=book.get(event.id);
   if(!c||!eligible(p,c,t)||c.owner!==p||c.key!==m.k||c.epoch!==m.e)return;
   if(m.out!==false&&m.out!==null&&(!valid(m.out)||m.out[0]!==event.id))return;
   // A delayed verdict may cross the start of the school event. Check
   // the original path as well as both accepted and proposed positions.
   if(event.impact&&m.out!==false){
     const {origin,target}=event.impact,row=c.rows.get(event.id);
     if(ctx.school.hit(origin,target)||row&&ctx.school.hit(origin,{x:row[1],z:row[3]})||
        m.out&&ctx.school.hit(origin,{x:m.out[1],z:m.out[3]})){
       used.set(m.n,t+60000);resolve(event,false);return
     }
   }
   if(Number.isSafeInteger(m.seq)&&m.seq>(p.zSeq||0))p.zSeq=m.seq;
   if(m.out!==false)stream(p,[[c.key,c.epoch,m.out??event.id]],t,p.zSeq||0);
   used.set(m.n,t+60000);resolve(event,m.out!==false)
 }
 // Transfer a parked car back to road authority without changing its id.
 function park(row){
   if(!valid(row)||row[0][0]!=='c'||book.has(row[0]))return false;
   const c=ensure(zoneKey(row[1],row[3]),clock());
   tombs.delete(row[0]);book.set(row[0],c);c.c++;c.rows.set(row[0],row);
   c.head=++head;c.seen=clock();
   for(const q of c.watch)if(inView(q,c,row)){
     if(q.meshCity)q.zSeen.add(row[0]);
     sendRows(q,[[c.key,c.epoch,row]])
   }
   return true
 }
 function handle(p,m){
   if(!p.zones||!p.zCells||!p.ws)return;
   const t=clock();p.zAt=t;
   if(m.t==='zone.local'){
     if(m.instance!==instance||p.zHints||!Array.isArray(m.cells)||m.cells.length>48)return;
     p.zHints=new Map();
     for(const item of m.cells)if(Array.isArray(item)&&item.length===3&&Number.isSafeInteger(item[0])&&
       Number.isSafeInteger(item[1])&&typeof item[2]==='string'&&/^[a-f0-9]{64}$/.test(item[2]))
       p.zHints.set(item[0],item);
     return
   }
   if(m.t==='zone.ready'){
     if(!Array.isArray(m.keys)||m.keys.length>64)return;
     if(p.wire&&m.rowsVersion===2){p.zVersion=2;p.zWide=p.meshCity&&m.city===1}
     for(const k of m.keys)if(p.zCells.has(k))p.zReady.add(k);
     dirty=true;return
   }
   if(m.t==='zone.focus'){
     if(!p.meshCity||!client(p)||p.ride?.seat!==0||p.shift!==m.shift||t-p.zFocusAt<300||
        !Number.isSafeInteger(m.x)||!Number.isSafeInteger(m.z))return;
     const x=(m.x+.5)*64,z=(m.z+.5)*64;
     if(x< -24500||x>37832||Math.abs(z)>33000||
        Math.hypot(x-p.x,z-p.z)>48+180*Math.min(5.6,Math.max(0,t-p.stamp)*.001))return;
     p.zView={x,z};p.zFocusAt=t;p.zFocusRide=p.ride;return
   }
   if(m.t==='zone.beat')return;
   if(m.t==='zone.mesh'||m.t==='zone.signal'||m.t==='zone.assist')return mesh.handle(p,m);
   if(m.t==='zone.ask')return ask(p,m,t);
   if(m.t==='zone.commit')return commit(p,m,t);
   if(m.t==='zone.push'&&Array.isArray(m.d)&&m.d.length<=100){
     if(!Number.isSafeInteger(m.seq)||m.seq<1||m.seq<=(p.zSeq||0))return;
     p.zSeq=m.seq;
     stream(p,m.d,t,m.seq,Number.isInteger(m.fast)&&m.fast>=0&&m.fast<2**30&&p.mesh?m.fast:0,m.packed===1,
       Number.isInteger(m.fastHi)&&m.fastHi>=0&&m.fastHi<2**30&&p.mesh?m.fastHi:0);
   }
 }
 function velocity(p,t){
   const last=p.zLast,span=last?(t-last.t)/1000:0;
   if(p.ride&&last&&last.shift===p.shift&&span>.05&&span<1.5){
     const x=p.x-last.x,z=p.z-last.z,d=Math.hypot(x,z);
     if(d>1)p.zoneDir=[x/d,z/d];
     p.zoneSpeed=Math.min(160,Math.max(d/span,(p.zoneSpeed||0)*.76))
   }else if(!p.ride||last?.shift!==p.shift){p.zoneDir=null;p.zoneSpeed=0}
   if(!last||span>.05)p.zLast={x:p.x,z:p.z,t,shift:p.shift}
 }
 function tick(dt,t){
   if(!dirty&&t<next)return;
   dirty=false;next=t+186;
   // Resolve the whole crew before subscribing: a passenger may precede
   // the driver in the roster. Only the most recent validated driver hint
   // follows that seat. It never changes the car, distance or player pose.
   let views;
   for(const p of players.values())if(p.zView){
     if(p.ride?.seat!==0||p.zFocusRide!==p.ride||!p.meshCity||!p.ws||!client(p)||t-p.zFocusAt>5600){
       p.zView=null;p.zFocusRide=null
     }else if(p.ride.id!=null)(views??=new Map()).set(p.ride.id,p.zView)
   }
   for(const p of players.values())if(p.zones&&p.zCells){
     if(p.ride?.seat>0&&p.meshCity&&p.ws&&client(p))p.zView=views?.get(p.ride.id)||null;
     velocity(p,t);subscribe(p,t)
   }
   for(const c of cells.values())if(c.watch.size||c.owner)elect(c,t);
   for(const p of players.values())if(p.zones&&p.zCells&&p.ws)layout(p,t);
   mesh.tick(t);
   for(const [n,event] of intents){
     if(t>=event.until||!book.has(event.id))resolve(event,false);
     else deliver(event,t)
   }
   if(t<gc)return;gc=t+5000;
   for(const [key,until] of used)if(t>until)used.delete(key);
   for(const [key,until] of tombs)if(t>until)tombs.delete(key);
   for(const [k,c] of cells){
     if(c.watch.size||c.owner||t-c.seen<(!c.rows.size?9000:cells.size>320?45000:150000))continue;
     for(const id of c.rows.keys())book.delete(id);
     cells.delete(k)
   }
 }
 // Empty rooms still release their final leases, peer keys and expired
 // checkpoints. Do not advance any world simulations to do this.
 function idle(t){
   if(dirty||t>=gc&&(cells.size||tombs.size||used.size||intents.size))tick(0,t)
 }
 // Local lookup only. Never walk all pedestrians and cars in the city.
 function nearbyCars(x,z,r,visit){
   for(let i=Math.floor((x-r)/SPAN);i<=Math.floor((x+r)/SPAN);i++)
    for(let j=Math.floor((z-r)/SPAN);j<=Math.floor((z+r)/SPAN);j++){
      const cell=cells.get(i*ANCHOR+j);
      if(cell?.c)for(const row of cell.rows.values())if(row[0][0]==='c'&&
          Math.abs(row[1]-x)<=r&&Math.abs(row[3]-z)<=r)visit(row)
    }
 }
 return {nearbyCars,join,resume,leave,unpack,readPacket:motion.readPacket,framePacket:motion.packet,disconnect(){dirty=true},idle,tick,handle,authority,
   get:id=>book.get(id)?.rows.get(id),
   park,take:(id,until)=>erase(id,until),suppress:(id,until)=>tombs.set(id,until),
   stats:()=>({cells:cells.size,simulated:[...cells.values()].filter(c=>c.owner).length,
      objects:book.size,pending:intents.size,seen:used.size,epoch,head})}
}
