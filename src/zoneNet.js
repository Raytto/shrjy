// One writer per cell. Loss of a transport never elects a new writer.
// Rows are data snapshots, never executable actions or inventory changes.
const ZoneNet=(()=>{
 // Keep the server checkpoint separate from the most recent visual pose.
 const checkpoints=new Map(),pending=new Map(),newest=new Map();
 const mesh=typeof window!=='undefined'?window.parkOnline?.mesh:null;
 const motion=typeof window!=='undefined'?window.parkOnline?.motion:null;
 const archive=typeof window!=='undefined'?window.parkOnline?.archive:null;
 const saved=new Map(),offered=new Map();
 let nextArchive=0,revision=0,sight=null;
 // Passengers don't submit their own movement. Their last walking position
 // can still be at the pickup point while the car is several cells away.
 // Follow only the matching live seat, without changing the account pose.
 function viewpoint(p){
   if(!(p.ride?.seat>0))return p;
   const car=p===Online.me&&typeof vehicle!=='undefined'&&vehicle?.motorId===p.ride.id
     ?vehicle:typeof MotorNet!=='undefined'&&MotorNet.carFor?.(p.ride.id);
   return car&&!car.dead&&car.motorId===p.ride.id?car:p
 }
 // Server capabilities apply only to this visit. Without them a legacy
 // room still receives the original lease protocol.
 function interested(slot,r){
   if(!sight)return true;
   const other=Online.bySlot?.get(slot);
   if(!other||other.hp<=0)return false;
   const range=sight[r[0][0]],eye=viewpoint(other);
   return (eye.x-r[1])**2+(eye.z-r[3])**2<=range*range
 }
 function saveCache(force=false){
   if(Online.arena||!archive||!ready||!epoch||!book.size)return;
   const now=performance.now();if(!force&&now<nextArchive)return;
   nextArchive=now+5000;
   const groups=new Map();
   for(const {key,row} of book.values()){
     if(!groups.has(key))groups.set(key,[]);
     groups.get(key).push(row)
   }
   const stamp=Date.now();
   for(const [k,list] of groups){
     list.sort((a,b)=>a[0]<b[0]?-1:1);
     saved.delete(k);saved.set(k,[k,stamp,list])
   }
   for(const [k,row] of saved)if(stamp-row[1]>140000||saved.size>48)saved.delete(k);
   archive.write('traffic',{world:epoch,views:[...saved.values()]})
 }
 async function checkCache(world,ver){
   if(Online.arena||!archive?.digest)return;
   try{
     const data=await archive.read('traffic');if(data?.world!==world||!Array.isArray(data.views))return;
     const hints=[];
     await Promise.all(data.views.slice(-48).map(async ([k,t,rows])=>{
       if(!Number.isInteger(k)||!Number.isFinite(t)||Date.now()-t>140000||!Array.isArray(rows)||
          !rows.length||rows.length>190||!rows.every(valid))return;
       const hash=await archive.digest(rows);
       if(!hash||ver!==revision)return;
       offered.set(k,[k,t,rows,hash]);hints.push([k,rows.length,hash])
     }));
     if(hints.length&&ver===revision)send('local',{instance:world,cells:hints})
   }catch{}
 }
 const cells=new Map(),book=new Map(),dirty=new Map(),outcomes=new Map();
 let epoch='',ready=false,seq=0,serial=0,sent=0,beat=0,head=0,nonce='',urgentAt=0;
 const key=(x,z)=>floor(x/256)*512+floor(z/256);
 const lease=(x,z)=>cells.get(key(x,z))||null;
 const kind=id=>id[0]==='n'?(typeof WalkNet!=='undefined'?WalkNet:null):(typeof FleetNet!=='undefined'?FleetNet:null);
 // A Ring driver temporarily simulates passing road traffic in an
 // otherwise unowned cell. No pedestrian or parked car updates should
 // use the peer channel before the ordinary owner returns.
 const through=r=>r?.[0]?.[0]==='c'&&r[17]===1;
 const trafficOnly=()=>typeof race!=='undefined'&&race?.online&&race.course?.ring;
 const owns=(x,z,passing=false)=>!!lease(x,z)?.mine&&Online.connected&&(passing||!trafficOnly());
 const local=id=>!!cells.get(book.get(id)?.key)?.mine&&Online.connected&&(!trafficOnly()||through(book.get(id)?.row));
 const send=(op,obj={})=>Online.send({t:'zone.'+op,...obj});
 // A coarse estimate of work we could take on, not a hardware identifier.
 // Measure completed gameplay frames only. Cap isolated stalls and never
 // send raw timings, refresh rates or an additional network message.
 let samples=0,elapsed=0,busy=0,slow=0;
 function clearFrames(){samples=elapsed=busy=slow=0}
 function sampleFrame(gap,cpu){
   if(!ready||!(gap>0&&gap<1000&&cpu>=0&&cpu<1000))return;
   samples++;elapsed+=Math.min(gap,150);busy+=Math.min(cpu,100);
   if(gap>34||cpu>23)slow++
 }
 function capacity(){
   if(!ready||samples<4||elapsed<550)return;
   const gap=elapsed/samples,cpu=busy/samples,miss=slow/samples;
   if(gap<=19&&cpu<=9&&miss<=.08)return 4;
   if(gap<=24&&cpu<=13&&miss<=.15)return 3;
   if(gap<=32&&cpu<=18&&miss<=.30)return 2;
   return gap<=42&&cpu<=24?1:0
 }
 function forget(id,why){
   const before=book.get(id);
   if(!before)return;
   book.delete(id);dirty.delete(id);checkpoints.delete(id);pending.delete(id);newest.delete(id);
   kind(id)?.drop?.(id,why)
 }
 function reset(){
   clearFrames();
   saveCache(true);saved.clear();offered.clear();revision++;nextArchive=0;
   for(const id of [...book.keys()])forget(id,'reset');
   cells.clear();book.clear();dirty.clear();checkpoints.clear();pending.clear();newest.clear();outcomes.clear();seq=serial=head=sent=beat=urgentAt=0;ready=false;epoch='';
   nonce=Math.random().toString(36).slice(2,10)
 }
 function uid(type){return type+nonce+'-'+(++serial).toString(36)}
 function valid(row){
   return Array.isArray(row)&&row.length>=5&&row.length<=27&&typeof row[0]==='string'&&
     /^[nc][\w.-]{1,39}$/.test(row[0])&&row.slice(1).every(v=>Number.isFinite(v)&&abs(v)<1e10)
 }
 function put(row){
   if(!valid(row)||!Online.connected||trafficOnly()&&!through(row))return false;
   const id=row[0],k=book.get(id)?.key??key(row[1],row[3]),c=cells.get(k);
   if(!c?.mine)return false;
   book.set(id,{key:k,row});dirty.set(id,[k,c.epoch,row]);return true
 }
 function end(id){
   if(trafficOnly()&&!through(book.get(id)?.row))return false;
   const k=book.get(id)?.key,c=cells.get(k);if(!c?.mine||!Online.connected)return false;
   dirty.set(id,[k,c.epoch,id]);book.delete(id);checkpoints.delete(id);pending.delete(id);newest.delete(id);return true
 }
 function event(id,nums){
   if(!book.has(id)||!Online.connected)return false;
   flush();
   return send('ask',{n:nonce+'-'+(++serial).toString(36),id,nums})
 }
 // First sight, cell crossing, health/driver changes and removals are
 // never speculative. Pure movements can go straight to the subscribers.
 function regular(id,r,base,k,e){
   if(!base||base.k!==k||base.e!==e||typeof r==='string'||key(r[1],r[3])!==k)return false;
   const prev=base.r;
   if(r[5]!==prev[5]||r.length!==prev.length||motion&&!motion.compatible(r,prev))return false;
   return id[0]==='c'?r[7]===prev[7]&&r[8]===prev[8]&&!((r[10]^prev[10])&3):
     !((r[13]^prev[13])&127)&&!!(r[11]&2047)===!!(prev[11]&2047)
 }
 // Allow an isolated collision to publish immediately. An explosion
 // involving many vehicles still uses the next batched send.
 function urgent(id){
   const now=performance.now();
   if(!dirty.has(id)||now<urgentAt)return;
   urgentAt=now+44;flush(true,id)
 }
 function flush(force=true,one=''){
   const t=performance.now(),groups=new Map(),final=new Set();
   // Recover sparse object streams without paying for every pose twice.
   // A change of writer/cell, damage, or a failed delivery still goes now.
   const keep=sight?1450:490;
   if(!one){
     for(const [id,v] of pending)if(!dirty.has(id)&&(force||t-(checkpoints.get(id)?.t??0)>keep+30))dirty.set(id,v);
     // The RTC channel can lose the last sample before a car stops.
     // Confirm a quiet object's pose once, not on every moving frame.
     for(const [id,b] of checkpoints)if(b.fast&&!dirty.has(id)&&!pending.has(id)&&(force||t-b.t>770)){
       dirty.set(id,[b.k,b.e,b.r]);final.add(id)
     }
   }
   if(!dirty.size)return;
   function group(mask){
     if(!groups.has(mask))groups.set(mask,[]);
     return groups.get(mask)
   }
   for(const [id,v] of dirty){
     if(one&&id!==one)continue;
     const [k,e,r]=v,c=cells.get(k),base=checkpoints.get(id);
     if(!c?.mine||e!==c.epoch||trafficOnly()&&typeof r!=='string'&&!through(r)){dirty.delete(id);pending.delete(id);continue}
     let mask=-1,hi=0;
     if(!force&&!final.has(id)&&regular(id,r,base,k,e)){
       mask=0;
       for(const slot of c.members)if(slot!==Online.me.slot&&slot>=0&&slot<60&&interested(slot,r)){
         if(slot<30)mask|=1<<slot;else hi|=1<<(slot-30)
       }
     }
     group(hi?mask+":"+hi:mask).push(v)
   }
   for(const [key,list] of groups)for(let i=0;i<list.length;i+=35){
     const [mask,hi]=typeof key==='string'?key.split(':').map(Number):[key,0];
     const batch=list.slice(i,i+35),n=++seq;
     let fast=0,fastHi=0;
     const compact=!!(motion&&mask>=0),encoded=compact?batch.map(motion.pack):batch;
     if((mask>0||hi)&&mesh?.active){
       // Only suppress the WSS copy for subscribers actually reached by RTC.
       const data=[0,n,encoded];
       for(let bits=mask;bits;bits&=bits-1){
         const slot=31-Math.clz32(bits&-bits);
         if(mesh.send(slot,data))fast|=1<<slot
       }
       for(let bits=hi;bits;bits&=bits-1){
         const slot=31-Math.clz32(bits&-bits);
         if(mesh.send(slot+30,data))fastHi|=1<<slot
       }
     }
     const d=mask!==fast||hi!==fastHi?batch:batch.filter(([, ,r])=>t-(checkpoints.get(r[0])?.t??0)>=keep);
     if(d.length){
       const packet=d===batch?encoded:compact?d.map(motion.pack):d;
       if(!send('push',{seq:n,d:packet,...(compact?{packed:1}:{}),...(fast?{fast}:{}),...(fastHi?{fastHi}:{})}))return
     }
     for(const v of batch){
       const [k,e,r]=v,id=typeof r==='string'?r:r[0];
       if(dirty.get(id)===v)dirty.delete(id);
       if(typeof r==='string')continue;
       if(d.includes(v)){pending.delete(id);checkpoints.set(id,{k,e,r,t,fast:fast||fastHi})}
       else pending.set(id,v)
     }
   }
 }
 function fast(slot,n,batch){
   if(!ready||!Online.connected||!Number.isSafeInteger(n)||n<1||!Array.isArray(batch)||batch.length>35)return;
   const eye=sight&&viewpoint(Online.me);
   for(const v of batch){
     if(!Array.isArray(v))continue;
     const row=v.length===3?v:motion?.read(v,book.get(v[2])?.row);
     if(!row)continue;
     const [k,e,r]=row,c=cells.get(k);
     if(!c||c.mine||c.epoch!==e||c.slot!==slot||!valid(r))continue;
     const old=book.get(r[0]);
     if(sight&&(eye.x-r[1])**2+(eye.z-r[3])**2>(sight[r[0][0]]+sight.edge)**2)continue;
     if(old?.key!==k||!regular(r[0],r,{k,e,r:old.row},k,e)||abs(r[2])>6000||abs(r[4])>10000)continue;
     apply(k,e,r,false,slot,n)
   }
 }
 function tick(){
   if(!Online.connected)return;
   const t=performance.now();
   if(t-beat>965){
     const tier=capacity();
     if(send('beat',tier==null?{}:{tier})){beat=t;clearFrames()}
   }
   mesh?.tick(t);saveCache();
   if(t-sent>96){sent=t;flush(false)}
 }
 function apply(k,e,row,initial,source=-1,n=0){
   if(!valid(row))return;
   const c=cells.get(k);
   if(!c||e<c.epoch)return;
   const id=row[0],old=book.get(id);
   const prev=newest.get(id);
   if(old?.key!==k||initial){
     dirty.delete(id);newest.delete(id);checkpoints.delete(id);pending.delete(id)
   }else if(n&&prev?.key===k&&prev.e===e&&prev.source===source&&n<=prev.n)return;
   if(n)newest.set(id,{key:k,e,source,n});
   book.set(id,{key:k,row});
   kind(id)?.apply?.(row,c.mine&&(!trafficOnly()||through(row)),initial||!old)
 }
 function receive(m){
   if(m.t==='zone.links'||m.t==='zone.signal')return mesh?.handle(m);
   if(m.t==='zone.hello'){
     clearFrames();
     checkpoints.clear();pending.clear();newest.clear();
     if(epoch!==m.instance)reset();
     else{
       ready=false;dirty.clear();
       for(const cell of cells.values())cell.mine=false
     }
     if(Number.isSafeInteger(m.seq))seq=Math.max(seq,m.seq);
     sight=m.sight||null;
     epoch=m.instance;head=m.head;offered.clear();checkCache(epoch,++revision);
     for(const c of cells.values())c.stale=true;
     return
   }
   if(m.t==='zone.view'){
     if(m.gone.length)saveCache();
     const removed=new Set(m.gone);
     for(const k of removed)cells.delete(k);
     for(const [id,v] of book)if(removed.has(v.key))forget(id,'out');
     for(const k of m.added){
       const prev=cells.get(k);
       if(prev?.stale)for(const [id,v] of book)if(v.key===k)forget(id,'resync');
       cells.set(k,{key:k,epoch:0,slot:-1,mine:false,members:[],backup:-1})
     }
     for(const [k,e,h] of m.reuse||[]){
       const cached=offered.get(k);
       if(cached?.[3]!==h)continue;
       for(const row of cached[2])apply(k,e,row,true);
     }
     for(const k of m.added)offered.delete(k);
     return
   }
   if(m.t==='zone.sync'){
     send('ready',{keys:m.keys,head:m.head,city:1,rowsVersion:motion?.rowsVersion});return
   }
   if(m.t==='zone.map'){
     const live=new Set(m.list.map(r=>r[0])),changed=new Set();
     for(const k of cells.keys())if(!live.has(k))cells.delete(k);
     let subscribed=false;
     for(const [k,e,slot,backup,view,high] of m.list){
       const members=Array.isArray(view)?view:[];
       if(Number.isInteger(view)&&view>=0&&view<2**30){
         for(let bits=view;bits;bits&=bits-1)members.push(31-Math.clz32(bits&-bits));
         if(Number.isInteger(high)&&high>0&&high<2**30)
           for(let bits=high;bits;bits&=bits-1)members.push(30+31-Math.clz32(bits&-bits))
       }
       if(members.includes(Online.me.slot))subscribed=true;
       const mine=Online.me.slot===slot&&members.includes(slot),old=cells.get(k);
       if(old?.mine!==mine||old?.epoch!==e)changed.add(k);
       cells.set(k,{key:k,epoch:e,slot,mine,backup,members})
     }
     for(const [id,v] of book){
       if(!live.has(v.key))forget(id,'out');
       else if(changed.has(v.key)){
         dirty.delete(id);checkpoints.delete(id);pending.delete(id);newest.delete(id);
         kind(id)?.apply?.(v.row,cells.get(v.key).mine&&(!trafficOnly()||through(v.row)),true)
       }
     }
     head=max(head,m.head);ready=subscribed;
     return
   }
   if(m.t==='zone.rows'){
     head=max(head,m.head);
     for(const id of m.gone)forget(id,'end');
     for(const part of m.d){
       const v=part.length===3?part:motion?.read(part,book.get(part[2])?.row);
       if(v)apply(v[0],v[1],v[2],!!m.initial,m.source,m.seq)
     }
     return
   }
   if(m.t==='zone.spare'){
     const c=cells.get(m.k);
     if(c&&!c.mine&&c.backup===Online.me.slot&&c.epoch===m.e&&book.get(m.id)?.key===m.k)
       kind(m.id)?.preview?.(m.id,m.n,m.nums);
     return
   }
   if(m.t==='zone.verdict'){
     head=max(head,m.head);kind(m.id)?.resolve?.(m.id,m.n);return
   }
   if(m.t==='zone.event'){
     const c=cells.get(m.k);
     if(!c?.mine||c.epoch!==m.e||book.get(m.id)?.key!==m.k)return;
     let out=outcomes.get(m.n);
     if(out===undefined){
       out=kind(m.id)?.impact?.(m.id,m.nums,m.slot);
       if(out===undefined||out!==null&&out!==false&&(!valid(out)||out[0]!==m.id))out=false;
       if(out){book.set(m.id,{key:m.k,row:out});dirty.delete(m.id)}
       if(out===null)forget(m.id,'impact');
       outcomes.set(m.n,out);
       if(outcomes.size>360)outcomes.delete(outcomes.keys().next().value)
     }
     checkpoints.delete(m.id);pending.delete(m.id);
     send('commit',{n:m.n,e:m.e,k:m.k,out,seq:++seq})
   }
 }
 return {key,lease,owns,local,has:id=>book.has(id),get:id=>book.get(id)?.row,uid,put,end,event,urgent,flush,fast,reset,join:reset,tick,receive,sampleFrame,
   saveCache,get ready(){return ready},get head(){return head},get cells(){return cells}}
})();
