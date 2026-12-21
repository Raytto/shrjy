// The current cell owner chooses viable spawns and runs the pursuit.
// The room grants a single spawn ticket, validates motion against speed
// credit and settles each attack, kill and drop on the same account path.
export function patrol(ctx,{kinds,creatures,field,free,life,street,pick,serial,city=false,reserved=null}){
 const {players,send}=ctx,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const authority=n=>n.camp==null?ctx.modules?.zone?.authority(n.x,n.z):null;
 const fullDistrict=()=>creatures.size>=30&&[...creatures.values()].filter(n=>n.camp==null).length>=30;
 const permit=new Map(),quiet=new Map();
 // Street packs belong to the district. Heading and player id never enter the
 // seed. Shared tickets and a cooldown keep a crowd from spawning a horde.
 const slotAge=240000;
 const mix=i=>{i=Math.imul(i^(i>>>16),0x7feb352d);i=Math.imul(i^(i>>>15),0x846ca68b);return (i^(i>>>16))>>>0};
 function district(p,t){
   p.nextSpawn=t+9200;
   if(fullDistrict()||[...creatures.values()].filter(n=>dist(n,p)<163).length>=2)return;
   for(const h of permit.values())if(h.point&&dist(p,h.point)<172)return;
   const ix=Math.floor(p.x/120),iz=Math.floor(p.z/120),age=Math.floor(t/slotAge);
   const sites=[];
   for(let i=ix-2;i<=ix+2;i++)for(let j=iz-2;j<=iz+2;j++){
     const hash=mix(Math.imul(i,9973)^Math.imul(j,196613)^age);
     const x=i*120+22+hash%77,z=j*120+22+(hash>>>8)%77,key=i+'|'+j;
     const point={x,y:p.y,z},boss=(hash>>>19)%11===0,d=dist(p,point);
     if(d<(boss?116:59)||d>145||(quiet.get(key)||0)>t||reserved?.(point))continue;
     if([...players.values()].some(q=>dist(q,point)<(boss?116:55)))continue;
     if([...creatures.values()].some(q=>dist(q,point)<88||boss&&q.kind==='ram'&&dist(q,point)<490))continue;
     const cell=authority(point);
     if(cell?.owner.ws&&!cell.owner.disconnected)sites.push({point,cell,key,boss,hash})
   }
   if(!sites.length)return;
   const {point,cell,key,boss,hash}=sites.sort((a,b)=>a.hash-b.hash)[0];
   const id=serial(),e=cell.epoch,owner=cell.owner;
   permit.set(id,{e,key,point,boss,owner,end:t+3200});
   quiet.set(key,t+18500);
   send(owner,{t:'field.find',id,e,...point,patch:13,a:hash%628/100})
 }
 function populate(v,m,t){
   const {point,boss,key,owner}=v,lease=authority(point);
   if(v.end<t||lease?.epoch!==m.e||lease.owner!==owner||fullDistrict()||
      !Array.isArray(m.choices)||m.choices.length>6)return;
   for(const a of m.choices){
     if(!Array.isArray(a)||a.length!==3||!a.every(Number.isFinite))continue;
     const [x,y,z]=a,n={x,y,z},live=[...players.values()];
     if(dist(n,point)>13.05||reserved?.(n)||Math.abs(y-point.y)>4.5||street.blocked(x,z,y,.67)||authority(n)?.owner!==owner||
        !live.some(q=>free(q)&&dist(q,n)<158)||live.some(q=>dist(q,n)<(boss?102:42))||
        [...creatures.values()].some(q=>dist(n,q)<72||boss&&q.kind==='ram'&&dist(q,n)<470))continue;
     if(live.some(q=>dist(n,q)<163&&[...creatures.values()].filter(b=>dist(q,b)<163).length>=2))continue;
     const kind=boss?'ram':pick(['web','web','pup','moth','glob']);
     creatures.set(m.id,{id:m.id,kind,x,y,z,hp:kinds[kind][0],until:t+150000,swing:t+3000,hit:0,at:t});
     quiet.set(key,t+slotAge);
     for(const q of live)if(dist(n,q)<174)q.nextSpawn=Math.max(q.nextSpawn||0,t+65000);
     break
   }
 }
 const full=p=>creatures.size>=30||[...creatures.values()].filter(n=>dist(n,p)<95).length>=3;
 function invite(p,t){
   if(p.reading||p.ride||p.y>180||p.z>1870||p.y< -85||t<p.nextSpawn)return;
   if(city)return district(p,t);
   const lease=authority(p);p.nextSpawn=t+2800;
   if(!lease||!lease.owner.ws||full(p))return;
   const target=p,id=serial(),e=lease.epoch,owner=lease.owner;
   permit.set(id,{e,target,owner,end:t+2250});
   send(owner,{t:'field.find',id,e,x:p.x,y:p.y,z:p.z,a:p.a})
 }
 function spawn(p,m,t){
   const v=permit.get(m.id);
   if(!v||p!==v.owner||v.e!==m.e)return;
   permit.delete(m.id);
   if(city)return populate(v,m,t);
   const o=v.target,l=authority(o);
   if(v.end<t||players.get(o.id)!==o||l?.epoch!==m.e||l.owner!==p||!free(o)||o.ride||o.reading||full(o))return;
   if(!Array.isArray(m.choices)||m.choices.length>6)return;
   for(const a of m.choices){
     if(!Array.isArray(a)||a.length!==3||!a.every(Number.isFinite))continue;
     const [x,y,z]=a,n={x,y,z},d=dist(n,o);
     if(d<10||d>40||Math.abs(y-o.y)>4.5||street.blocked(x,z,y,.58)||!street.visible(n,o)||
       [...creatures.values()].some(b=>dist(n,b)<3)||!authority(n))continue;
     const kind=field(o).kills<1?'web':pick(['web','web','pup','moth','glob','ram']);
     creatures.set(m.id,{id:m.id,kind,x,y,z,hp:kinds[kind][0],until:t+120000,swing:t+3000,hit:0,at:t});
     o.nextSpawn=t+11000+Math.random()*12000;
     break
   }
 }
 function update(p,m,t){
   if(!Number.isSafeInteger(m.seq)||m.seq<1||m.seq<=(p.huntSeq||0)||!Array.isArray(m.list)||m.list.length>30)return;
   p.huntSeq=m.seq;
   const delegated=city&&p.nodeHits===true;
   for(const row of m.list){
     if(!Array.isArray(row)||row.length!==7||!row.every(Number.isFinite))continue;
     const [id,e,x,y,z,a,slot]=row,n=creatures.get(id);
     if(!n||n.stop>t||Math.abs(a)>32)continue;
     const c=authority(n);
     if(!c||c.epoch!==e||c.owner!==p)continue;
     const spec=kinds[n.kind],d=Math.hypot(n.x-x,n.z-z);
     const time=Math.min(1.3,Math.max(.001,(t-(n.at||t))/1000));
     n.credit=Math.min(spec[1]*1.4,(n.credit||0)+spec[1]*time);n.at=t;
     if(d>n.credit+.24||Math.abs(n.y-y)>Math.max(.65,d*1.55)||y< -90||y>200)continue;
     if(d>.04&&street.blocked(x,z,y,.28))continue;
     n.credit=Math.max(-.24,n.credit-d);
     // A contact row is also an attack request. Only the room knows the
     // cooldown, so consume every input and keep motion credit current.
     // Don't invalidate every spectator's field.s for an identical pose
     // during that cooldown. New leases, targets and due swings always pass.
     if(delegated){
       if(slot>=0&&t<n.swing&&n.aimSlot===slot&&n.from===e&&
          n.x===x&&n.y===y&&n.z===z&&n.a===a)continue;
       n.aimSlot=slot
     }
     Object.assign(n,{x,y,z,a,seq:m.seq,from:e});
     if(slot<0||t<n.swing)continue;
     // The street lease holder already tested reach, height and cover.
     // Its grant is per creature and epoch. The live object check also
     // excludes a new occupant of a slot since the last targeting pass.
     if(delegated&&(!Number.isInteger(slot)||slot>=60||n.huntEpoch!==e||
        !((slot<30?n.huntLo:n.huntHi)&(1<<(slot%30)))))continue;
     const q=[...players.values()].find(b=>b.slot===slot);
     if(!q||!free(q)||q.ride||life.protectedNow(q,t)||t<(q.mobGrace||0))continue;
     if(delegated){
       if(q!==p&&!ctx.modules.field?.huntTarget?.(p,q))continue
     }else if(dist(n,q)>spec[2]*.4+1.52||Math.abs(n.y-q.y)>3||
       street.blocked(q.x,q.z,q.y,-.05)||!street.visible(n,q))continue;
     if(ctx.ward?.hit(n,q)||ctx.school?.hit(n,q))continue;
     n.swing=t+1700;q.mobGrace=t+700;
     life.hurt(q,n.kind==='ram'?24:14,n,t)
   }
 }
 function trim(t,active){
   if(city)for(const [k,end] of quiet)if(end<=t)quiet.delete(k);
   for(const [id,h] of permit)if(h.end<=t)permit.delete(id);
   for(const n of creatures.values()){
     if(n.camp!=null)continue;
     if(active.some(p=>dist(n,p)<(city?165:112)))n.until=Math.max(n.until,t+40000);
     else if(n.until<=t)creatures.delete(n.id)
   }
 }
 return {invite,spawn,update,trim,authority}
}
