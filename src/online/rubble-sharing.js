// Only the current zone lease holder runs the shared deposition solver.
// Until a receipt arrives, any client can predict loose cosmetic fragments.
// A late arrival reads a height field, not the explosion that produced it.
const Shared=(()=>{
 const PART=16384,powers=sceneDamage.lotPower;
 let seq=0,lastPull=0,reviewed=0,calculated=0,applied=0,sentBytes=0,tokens=0,last=0;
 const enabled=j=>network&&typeof ZoneNet!=='undefined'&&(j?.shared??(ZoneNet.ready||Online.hosted&&Online.active));
 function reset(){SiteTransfer.reset();seq=reviewed=calculated=applied=sentBytes=lastPull=last=0;tokens=24576}
 function anchor(k){
   if(k[0]==='l'&&k.indexOf('.')!==k.lastIndexOf('.'))return CDRoads.footprintCenter(k);
   if(k[0]==='a'){
     const b=CDPlaces.frontages.get(k)?.lots[0];
     return b&&[round20(b.x),round20(b.z)]
   }
   if(k[0]==='b'){
     const b=houses[Number(k.slice(1))];
     return b&&[round(b.x),round(b.z)]
   }
   const [i,l]=k.slice(1).split('.').map(Number),size=k[0]==='l'?32:12;
   return [(i+.5)*size,(l+.5)*size]
 }
 function lease(k){
   if(typeof ZoneNet==='undefined'||!ZoneNet.ready)return null;
   const a=anchor(k);return a?ZoneNet.lease(a[0],a[1]):null
 }
 function projects(j){
   return !enabled(j)||!j.loading&&!j.backlog&&!j.cached&&lease(j.k)?.mine
 }
 function defer(j,fn,args){
   if(!enabled(j))return false;
   if(j.loading||j.k[0]==='s'||j.k[0]==='v')return true;
   if(!j.queuedInputs&&!j.backlog&&lease(j.k)?.mine)return false;
   // Commands awaiting a lease are discarded on receipt. Only a successor
   // with a missing final snapshot has to execute them.
   (j.queuedInputs??=[]).push([fn,...args]);
   return true
 }
 function send(j,m){
   if(!enabled(j))return Online.send(m);
   const l=lease(m.k);
   if(l?.mine)m.e=l.epoch;
   if(m.t==='rubble.lot'&&!m.ram)m.power=powers[Online.me?.gun];
   m.rid=++seq;
   if(!Online.send(m))return false;
   if(j)(j.unsettled??=new Set()).add(m.rid);
   return true
 }
 function review(m){
   const l=lease(m.k);
   if(!l?.mine||l.key!==m.key||l.epoch!==m.e)return;
   const b=m.k[0]==='b'&&houses[Number(m.k.slice(1))];
   // A batch references only the owner's local static geometry. Actual
   // visibility is irrelevant: mark even a currently unloaded street.
   const ok=m.k[0]==='l'||m.k[0]==='a'?Number.isInteger(m.hit)&&(m.ram===1||powers[m.gun]):
      m.f?b&&m.f[0]>=0&&m.f[0]<b.levels:
      m.d?.length&&(m.k[0]!=='b'||b);
   if(Online.send({t:'rubble.reviewed',n:m.n,e:m.e,ok:ok?1:0,power:powers[m.gun]}))reviewed++
 }
 function notice(j,m){
   if(!m.shared){j.shared=false;j.unsettled=null;return}
   j.shared=true;
   if(m.rid&&(m.same||m.by===Online.me?.id))j.unsettled?.delete(m.rid);
   if(j.g!==m.g){
     j.g=m.g;j.outgoing=null;j.incoming=null;j.touched=clock;j.attempt=0;
     if(j.cached)SiteArchive.modify();
     j.provisional=j.peerPlan=j.peerSource=null;
     j.localMesh=j.cached=null;j.ask=0
   }
   j.backlog=!!m.has&&!j.cached
 }
 function waiting(j){return j.queue.length||j.unsettled?.size}
 function encode(j){
   const bytes=[];
   function put(n){
     n=round(n);
     if(!Number.isSafeInteger(n)||n<0||n>=2**48)throw Error('invalid site');
     while(n>127){bytes.push(128+n%128);n=floor(n/128)}
     bytes.push(n)
   }
   put(1);put(j.mass?1:0);put(j.small?.length||0);
   if(j.small)for(const s of j.small){put((s.x+33000)*1000);put((s.z+33000)*1000);put(s.deck*10+2048);put(s.w*1e6)}
   const [x,z]=anchor(j.k),i0=round(x/Heap.spacing),k0=round(z/Heap.spacing),list=[];
   for(const [v,b] of j.gravel){
     const q=v.src[0],i=round(q.x/Heap.spacing)-i0+512,k=round(q.z/Heap.spacing)-k0+512;
     if(i<0||i>=1024||k<0||k>=1024)throw Error('deposit range');
     list.push([(round(q.deck*10)+2048)*1048576+k*1024+i,b.amount,b.h])
   }
   list.sort((a,b)=>a[0]-b[0]);put(list.length);
   let prev=0;
   for(const [id,w,h] of list){put(id-prev);prev=id;put(w);put(h*1e6)}
   let text='';
   for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.slice(i,i+8192));
   return btoa(text)
 }
 function decode(j,body){
   const bytes=atob(body);
   let at=0;
   function next(){
     let n=0,k=1;
     while(at<bytes.length&&k<=2**42){
       const v=bytes.charCodeAt(at++);n+=k*(v&127);
       if(v<128)return n;
       k*=128
     }
     throw Error('short record')
   }
   if(next()!==1)throw Error('format');
   const mass=!!next(),n=next(),small=[],list=[];
   if(n>160)throw Error('loose range');
   for(let u=0;u<n;u++)small.push({j,x:next()/1000-33000,z:next()/1000-33000,deck:(next()-2048)/10,w:next()/1e6,at:clock});
   const [x,z]=anchor(j.k),i0=round(x/Heap.spacing),k0=round(z/Heap.spacing),size=next();
   if(size>20000)throw Error('surface range');
   let id=0;
   for(let u=0;u<size;u++){
     id+=next();
     const i=id%1024+i0-512,k=floor(id/1024)%1024+k0-512,d=floor(id/1048576)-2048;
     const amount=next(),h=next();
     if(!amount||amount>2**40||h>1024e6||d< -140||d>13952)throw Error('surface value');
     list.push([i,k,d/10,amount,h/1e6])
   }
   if(at!==bytes.length)throw Error('extra rows');
   return {mass,small,list}
 }
 function resident(j){return !j.lot||j.k[0]==='a'||CDRoads.tiles.get(j.lot.k)?.built}
 function apply(j){
   if(!j.cached||!resident(j))return;
   try{
     const data=decode(j,j.cached);
     Heap.install(j,data);if(j.lot)Lots.hydrate(j,data);
     j.loading=false;applied++
   }catch{j.cached=null;j.ask=clock+1.7;j.backlog=true}
 }
 function receive(m){
   if(m.t==='rubble.review'){review(m);return true}
   if(m.t!=='rubble.heap')return false;
   const j=jobs.get(m.k);
   if(!j||j.s!==m.s||j.g!==m.g||waiting(j))return true;
   if(m.has){
     j.backlog=!j.cached;
     if(m.hash&&j.backlog&&!SiteTransfer.authorize(j,m))SiteArchive.offer(j,m);
     return true
   }
   if(!m.i)j.incoming=[];
   if(!j.incoming||j.incoming.length!==m.i||m.n>16||typeof m.data!=='string')return true;
   j.incoming.push(m.data);
   if(j.incoming.length===m.n){
     const payload=j.incoming.join('');j.incoming=j.outgoing=j.queuedInputs=null;
     j.backlog=false;j.peerPlan=j.provisional=null;
     if(j.cached===payload)return true;
     j.localMesh=null;j.cached=payload;apply(j);if(j.cached)SiteArchive.modify()
   }
   return true
 }
 // Keep each job's original strike order. Finish nearby piles first, with
 // no upload until the last queued member has reached the height field.
 function catchUp(list){
   if(list.length>1){
     const eye=vehicle||player||camera.position;
     const d=j=>(j.x-eye.x)**2+(j.z-eye.z)**2;
     list.sort((a,b)=>d(a)-d(b))
   }
   const until=performance.now()+3;
   for(const j of list){
     const items=j.queuedInputs;
     let i=0;
     while(i<items.length){
       const end=min(i+24,items.length);
       for(;i<end;i++){
         const [fn,...args]=items[i];
         fn(j,...args)
       }
       if(performance.now()>=until)break
     }
     if(i<items.length){items.splice(0,i);break}
     j.queuedInputs=null;
     if(performance.now()>=until)break
   }
 }
 function tick(){
   if(typeof ZoneNet==='undefined'||!ZoneNet.ready||!Online.connected)return;
   SiteArchive.save();SiteTransfer.tick();
   tokens=min(32768,tokens+min(.5,max(0,clock-last))*26000);last=clock;
   let large,encoded=false;
   for(const j of jobs.values()){
     if(!j.shared||!j.g||!j.s||j.k[0]==='s'||j.k[0]==='v'||waiting(j)||j.cached||!resident(j))continue;
     const l=lease(j.k);
     if(j.backlog){
       if(j.localMesh&&l?.epoch>0){
         j.incoming=j.outgoing=j.queuedInputs=null;
         j.backlog=false;j.cached=j.localMesh;j.localMesh=null;
         apply(j);
         if(j.cached){
           if(!j.peerSource)SiteArchive.used(j.cached);else SiteArchive.modify();
           j.peerPlan=j.peerSource=null;continue
         }
       }
       if(l&&clock>j.ask&&clock-lastPull>.11){
         if(SiteTransfer.request(j,l)){lastPull=clock;continue}
         if(Online.send({t:'rubble.pull',k:j.k,s:j.s,g:j.g})){
           SiteTransfer.fallback(j);j.ask=clock+1.7;lastPull=clock
         }
       }
       continue
     }
     if(!l?.mine){j.outgoing=null;continue}
     if(j.queuedInputs){
       if(j.b&&j.mass){(large??=[]).push(j);continue}
       const items=j.queuedInputs;j.queuedInputs=null;
       for(const [fn,...args] of items)fn(j,...args)
     }
     if(j.lot&&!Lots.project(j))continue;
     if(clock-j.touched<.24||clock<j.attempt||j.lot?.down&&!j.lot.finished||
         j.b&&cascades.some(a=>a.b===j.b)||!Heap.ready(j))continue;
     if(!j.outgoing||j.outgoing.e!==l.epoch){
       if(j.b&&j.mass){
         if(encoded)continue;
         encoded=true
       }
       let body;
       try{body=encode(j)}catch{j.attempt=clock+6;continue}
       if(body.length>PART*16){j.attempt=clock+6;continue}
       calculated++;
       j.outgoing={e:l.epoch,body,i:0,n:ceil(body.length/PART)}
     }
     const o=j.outgoing,data=o.body.slice(o.i*PART,(o.i+1)*PART);
     if(tokens<data.length+150)continue;
     if(!Online.send({t:'rubble.heap',k:j.k,s:j.s,g:j.g,e:l.epoch,i:o.i,n:o.n,data}))continue;
     tokens-=data.length+150;sentBytes+=data.length;
     if(++o.i===o.n){j.provisional=o.body;j.outgoing=null;j.attempt=clock+3}
   }
   if(large)catchUp(large)
 }
 return {reset,lease,defer,send,notice,tick,receive,apply,enabled,projects,
   stats:()=>({reviewed,calculated,applied,sentBytes})}
})();
