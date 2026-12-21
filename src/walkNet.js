// Stable pedestrian identities survive network ownership changes, but never
// become the local player's followers, drivers, passengers or staff.
const WalkNet=(()=>{
 const active=new Map(),homes=new Map(),idle=[];
 let next=0;
 /* @include online/walk-state.js */
 /* @include online/walk-supply.js */
 /* @include online/walk-events.js */
 function apply(row,mine,initial){
    if(!valid(row))return;
    const [id,x,y,z,a,kind]=row;
    let n=active.get(id);
    if(n&&n.walkKind!==kind)return;
    const created=!n;
    if(created){
       n=kind?borrow(x,z):homes.get(id).n;
       Object.assign(n,{walkId:id,walkKind:kind,seated:false,pooled:false,extra:kind===1,gait:null,x,y,z,a});
       if(kind)dress(n);
       active.set(id,n)
    }
    if(mine||created||hypot(x-n.x,y-n.y,z-n.z)>11){
       Object.assign(n,{x,y,z,a,gait:null,sleep:0})
    }
    if(kind===1&&(created||mine||initial))n.path=[[row[22],row[23]],[row[24],row[25]]];
    unpack(n,row,mine);
    if(kind===2&&!RoadWalks.restore(n,row)){drop(id);return}
    if(created&&typeof Partners!=='undefined')Partners.bind?.(n);
    n.walkRow=row;n.walkAge=0;n.walkAt=performance.now()+n.id%13*11
 }
 function focus(n,target){
    let best=target,d=min(7.5**2,(n.x-target.x)**2+(n.z-target.z)**2+(n.y-target.y)**2);
    for(const p of Online.peers.values()){
       if(!p.hp||p.ride||p.activity)continue;
       const r=(n.x-p.x)**2+(n.z-p.z)**2+(n.y-p.y)**2;
       if(r<d){d=r;best=p}
    }
    return best
 }
 function tick(dt){
    if(Online.arena||!ZoneNet.ready||!Online.connected)return;
    const t=performance.now();
    if(t>=next){next=t+325;fixed(t)}
    const c=vehicle||player;
    for(const [id,n] of active){
       if(!ZoneNet.local(id)){drift(n,dt);continue}
       if(t<n.walkAt)continue;
       if(!ordinary(n))continue;
       const close=(n.x-c.x)**2+(n.z-c.z)**2<94**2||visibleToPeer(n.x,n.z,94);
       n.walkAt=t+(n.down||n.rescuedDown>0?102:close?185:433);
       const row=pack(n),last=n.walkRow;
       if(last&&row.length===last.length&&row.every((v,i)=>v===last[i]))continue;
       if(ZoneNet.put(row))n.walkRow=row
    }
 }
 return {join,tick,reset,apply,drop,impact,spawn,supply,sidewalk,visibleToPeer,borrow,retire,focus,car,knock,punch,hurt,scare,wave,rescue}
})();
