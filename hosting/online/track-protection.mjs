// One shield per physical route in this lobby. Concurrent heats can share
// asphalt. Only the last settlement or abandonment opens that route.
import tracks from './race-tracks.mjs';
import exits from './track-exits.mjs';
import RaceWard from './race-ward.mjs';

export default function createWard(ctx){
 const live=new Map(),noticeAt=new WeakMap(),flashAt=new WeakMap();
 const here=(q,p,r=0)=>q.inside(p.x,p.y,p.z,r);
 function sync(p,clear){
   const m={t:'activity.wards',tracks:[...live.keys()],clear};
   if(p)ctx.send(p,m);else ctx.broadcast(m)
 }
 function inside(p,r=0){
   for(const {q} of live.values())if(here(q,p,r))return true;
   return false
 }
 function denied(p){
   if(p.activity!=='race'&&!inside(p))return false;
   const t=ctx.clock();
   if(!(noticeAt.get(p)>t)){noticeAt.set(p,t+850);ctx.notice(p,'这里不能使用武器')}
   return true
 }
 function relocate(p,margin=2.6){
   // Crossings can be shared by two different active courses. Search both
   // sides rather than bouncing between the two nearest edges forever.
   if(!inside(p,.1))return p;
   // An outward normal can point into the river or off a high bridge. Pick
   // a shoulder checked against the actual walking and driving surfaces.
   let nearest=null,best=Infinity,crowded=null,space=-1,backup=Infinity;
   const car=margin>=4;
   for(const [id,{q}] of live){
     if(!here(q,p,.1))continue;
     for(const [x,y,z,wide] of exits[id]){
       if(car&&!wide)continue;
       const d=(x-p.x)**2+(z-p.z)**2+3*(y-p.y)**2;
       if(d>=best||inside({x,y,z},car?2.95:.68))continue;
       // A close but occupied shoulder must never beat a free dry one.
       // Several sampled poses can describe the same parking space.
       let gap=1;
       for(const other of ctx.players.values()){
         if(other===p||other.ride&&other.ride.id===p.id||Math.abs(y-other.y)>2.6)continue;
         const distance=(x-other.x)**2+(z-other.z)**2,need=car||other.ride?26:1.52;
         if(distance<need)gap=Math.min(gap,distance/need)
       }
       if(gap===1){best=d;nearest={x,y,z}}
       else if(!nearest&&(gap>space||gap===space&&d<backup)){
         // When every dry slot is busy, maximize clearance before
         // considering distance. Never choose unchecked water instead.
         space=gap;backup=d;crowded={x,y,z}
       }
     }
   }
   if(nearest||crowded)return nearest||crowded;
   for(const {q} of live.values()){
     const at=q.out(p.x,p.y,p.z,margin);
     if(!inside(at,.4))return at
   }
   for(let r=margin;r<180;r+=2)for(let i=0;i<24;i++){
     const a=i*Math.PI/12,o={x:p.x+Math.cos(a)*r,y:p.y,z:p.z+Math.sin(a)*r};
     if(!inside(o,margin))return o
   }
   return p
 }
 function open(r){
   const id=r.track,q=RaceWard.from(tracks[id]);
   if(!live.has(id))live.set(id,{q,rooms:new Set()});
   live.get(id).rooms.add(r.id);
   sync(null,id);
   ctx.modules?.motor?.clearCourse?.(q,relocate);
   for(const p of ctx.players.values()){
     if(p.activity==='race'||p.transit||p.ride||!here(q,p))continue;
     const {x,y,z}=relocate(p);
     if(ctx.teleport(p,x,y,z,p.a,true))ctx.notice(p,'比赛即将开始，已移到赛道外')
   }
 }
 function close(r){
   const a=live.get(r.track);
   if(!a?.rooms.delete(r.id)||a.rooms.size)return;
   live.delete(r.track);sync()
 }
 // Check a real 3D segment. Bridges do not absorb shots on other decks.
 function hit(a,b,margin=0){
   if(!live.size)return null;
   const dir={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z};
   let best=null,d=Math.hypot(dir.x,dir.y,dir.z)+.025;
   for(const {q} of live.values()){
     const h=q.hit(a,dir,d,margin);
     if(h){best=h;d=h.d}
   }
   return best
 }
 function impact(p,h){
   const t=ctx.clock();
   if(!h||flashAt.get(p)>t)return;
   flashAt.set(p,t+68);
   const m={t:'activity.impact',p:h.p,n:h.n};
   for(const u of ctx.players.values())
     if(u===p||Math.hypot(u.x-h.p.x,u.z-h.p.z)<270)ctx.send(u,m)
 }
 function stop(p,b,margin=0,radius=0){
   if(!live.size)return null;
   let h=hit({x:p.x,y:p.y+1.42,z:p.z},b,margin);
   if(!h&&radius)for(const {q} of live.values())if((h=q.contact(b,radius)))break;
   if(h)impact(p,h);
   return h
 }
 // Rubble messages have a stable 2D address rather than a world-space y.
 // Protect the supporting column of each 2 m patch and check its real ID:
 // moving the reported epicentre must not open a hole under another car.
 function column(x,z,r){
   for(const {q} of live.values())
     if(q.hit({x,y:650,z},{x:0,y:-1,z:0},800,r))return true;
   return false
 }
 function damage(p,m,a){
   if(!live.size)return false;
   if(p.activity==='race'||inside(p))return true;
   const type=m.k[0];
   if(type==='e'||type==='p'){
     return m.d?.some(id=>{
       const col=id%36;
       return column(a.x-5+(col%6)*2,a.z-5+Math.floor(col/6)*2,1.42)
     })
   }
   if(type==='s'||type==='v')return column(a.x,a.z,6.05);
   if(type==='b'&&m.f)return column(a.x,a.z,a.r);
   return column(m.x,m.z,.55)||column(a.x,a.z,1)
 }
 return {sync,open,close,relocate,inside,denied,hit,stop,impact,damage,get active(){return live.size>0}}
}
