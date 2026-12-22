// Shared damage is described by original wall/room addresses, never by client
// particle IDs. The offline sandbox uses the same heaps without timed repair.
const RubbleNet=(()=>{
 const jobs=new Map(),outbox=[];
 let network=false,remote=0,owner=null,clock=0,credit=0,serial=0;
 let roots=new WeakMap(),panels=new Map(),belong=new WeakMap();
 const round20=x=>round(x*20)/20;
 const dirty=()=>{shadowDirty=reflectDirty=bedDirty=true};
 /* @include online/rubble-remnants.js */
 /* @include online/rubble-heap.js */
 /* @include online/rubble-archive.js */
 /* @include online/rubble-transfer.js */
 /* @include online/rubble-sharing.js */
 /* @include online/rubble-wire.js */
 /* @include online/rubble-city.js */
 /* @include online/rubble-earth.js */
 /* @include online/rubble-crew.js */
 /* @include online/rubble-shear.js */
 /* @include online/rubble-cuts.js */
 /* @include online/rubble-lots.js */
 /* @include online/rubble-local.js */
 let leaveHook=false;
 function init(){
   Heap.init();
   if(!leaveHook&&typeof window!=='undefined'&&window.parkOnline?.archive){
     window.addEventListener('pagehide',()=>{SiteArchive.save(true)});leaveHook=true
   }
 }
 function join(){
   reset();network=true;clock=performance.now()*.001;credit=10
 }
 function reset(){
   CityProps.reset();
   // restart() reconstructs all static geometry. Don't write to last
   // session's GPU slots after that reconstruction.
   if(network)SiteArchive.save(true);SiteArchive.reset();
   network=false;remote=0;owner=null;clock=serial=credit=0;
   Lots.reset();jobs.clear();outbox.length=0;roots=new WeakMap();panels=new Map();belong=new WeakMap();
   Heap.reset();Crew.reset();Shared.reset();
   if(typeof CDRoads!=='undefined')CDRoads.earth?.reset()
 }
 function tick(dt){
   clock=network?performance.now()*.001:sim;
   if(network){
     credit=min(12,credit+clamp(dt,0,.25)*22);
     while(outbox.length&&credit>=1){
       const j=outbox[0];
       if(jobs.get(j.k)!==j||!j.queue.length){outbox.shift();continue}
       const a=j.queue[0];
       if(!Shared.send(j,{t:'rubble.break',k:j.k,x:j.x,z:j.z,d:a.d,f:a.f}))break;
       j.sentAt=clock;--credit;j.queue.shift();
       if(!j.queue.length)outbox.shift()
     }
     for(const j of jobs.values()){
       // A dropped prediction must not leave a local hole forever. During
       // a reconnect the authoritative snapshot resolves the pending edits.
       if(!j.queue.length&&((j.s&&clock>j.end+6)||(!j.s&&j.sentAt!=null&&clock-j.sentAt>8&&Online.connected))){
         finish(j);continue
       }
       Crew.tick(j,dt)
     }
   }
   Lots.tick();Heap.tick();if(network)Shared.tick()
 }
 function draw(){
   Lots.draw();Heap.draw();
   if(network&&!Online.arena)Crew.draw()
 }
 function receive(m){
   if(!network)return;
   if(m?.t==='rubble.break'&&m.b){m=expandBreak(m);if(!m)return}
   if(m&&Shared.receive(m))return;
   if(m?.t==='rubble.sync'){
     const live=new Map(m.live.map(([k,s,v])=>[k,{s,v}]));
     for(const j of jobs.values()){
       const state=live.get(j.k);
       // During a reconnect the construction crew may already have
       // rebuilt a block at our feet. Only suppress relocation when an
       // incoming snapshot is about to damage the same block again.
       if(!state)finish(j);
       else if(state.s!==j.s||state.v!==j.v||j.queue.length||j.unsettled?.size)finish(j,true)
     }
     return
   }
   if(typeof m?.k!=='string')return;
   const old=jobs.get(m.k);
   if(m.t==='rubble.undo'||m.t==='rubble.done'){
     if(old&&(!old.s||!m.s||old.s<=m.s))finish(old);
     return
   }
   if(m.t!=='rubble.break'&&m.t!=='rubble.scare')return;
   if(old&&(old.s>m.s||old.s===m.s&&old.v>m.v))return;
   if(old&&old.s&&old.s!==m.s)finish(old);
   const j=site(m.k,m.x,m.z);
   if(!j)return;
   const before=j.s,now=performance.now()*.001;
   clock=now;
   j.s=m.s;j.v=m.v;j.life=m.life;j.end=now+m.left;j.resume=now+m.pause;
   if(!before||m.x!==j.x||m.z!==j.z){j.x=m.x;j.z=m.z;Crew.position(j)}
   if(m.t==='rubble.scare'){
     if(j.cached)SiteArchive.modify();
     Crew.run(j);
     if(m.by===Online.me?.id)Online.notice('施工人员已撤离，维修暂停 '+Math.ceil(m.pause)+' 秒');
     return
   }
   Shared.notice(j,m);
   if(m.k[0]==='l'||m.k[0]==='a'){Lots.receive(j,m);return}
   if(m.same)return; // replay() and fall() also resolve an earlier rollback by the local shooter.
   const p=V(j.x,.83,j.z),late=!!m.initial||camera.position.distanceToSquared(p)>235*235;
   ++remote;
   try{
     if(m.d?.length)replay(j,m.d,p,late);
     if(m.f)fall(j,m.f,p,late);
   }finally{--remote}
 }
 function stats(){
   return {...Heap.stats(),lots:Lots.stats(),sharing:Shared.stats(),terrain:SiteTransfer.stats(),archive:SiteArchive.stats(),network,sites:jobs.size,waitingToSend:outbox.length,
     crew:Crew.count(),panels:panels.size,orders:[...jobs.values()].map(j=>[j.k,j.s,j.saved.size,j.life,round(j.end-clock),j.pos?.x,j.pos?.z])}
 }
 return {init,join,tick,draw,receive,reset,stats,destroy,collapse,split,looseSite,dig,metro:Earthworks.dig,localSites,loadSite,
  // Read-only damage query. The school only checks existing jobs, even
  // when a player is far outside streaming range.
  schoolDamage(fn){for(const j of jobs.values())if(fn(j))return true;return false},
  get schoolRevision(){return serial},
  lotDown:k=>!!jobs.get(k)?.lot?.down,
  propBroken:(k,id)=>!!jobs.get(k)?.seen.has(id),
  peer:SiteTransfer.handle,saveCache:SiteArchive.save,lotHit:Lots.hit,renderCut:LotCuts.register,refreshCut:LotCuts.refresh,lotBlast:Lots.blast,stream:Lots.stream,unstream:Lots.unstream,scratch:Lots.scratch,
  get active(){return network},get remote(){return remote>0},
  get owner(){return owner},set owner(value){owner=value},
  get any(){return Heap.any},surface:Heap.surface,shoot:Crew.shoot}
})();
