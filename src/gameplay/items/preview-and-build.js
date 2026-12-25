function previewBuild(r){
 const g=guard,a=placeSpot(g,r);
 const {x,y,z,w,d,h,theta,err}=a;
 if(a.hidden){previewGhost.scale.setScalar(.00001);g.placeHint=err;return}
 previewGhost.position.set(x,y+h/2+.06,z);previewGhost.rotation.y=a.kind!=='ride'?theta:-theta;previewGhost.scale.set(w/1.52,h/1.52,d/1.52);
 previewGhost.material.color.setHex(err?0xff5c42:0x4bffd7);
 const d4=a.kind==='plan'&&a.id===1;
 const label=a.remove?.length?'移除 '+a.remove.length+' 处街景':r.d>90?round(r.d)+' 米':a.name;
 g.placeHint=err?err+(a.kind==='plan'?' · 背包有滨河空地':' · 换块空地'):(d4?'D4 · 含 B1'+(a.remove?.length?' · 将清场':''):label)+' · '+(touchUI?'点准星放置':'左键放置　R 旋转');
 if(a.kind==='plan'){
    const color=err?0xff6e5c:0x54ffda,c=cos(theta),s=sin(theta);
    const bar=(u,t,v,W,H,D)=>dyn.add(trs(m1,x+u*c+v*s,y+t,z-u*s+v*c,W,H,D,theta),color,7);
    if(d4)NewLots.ghost(bar);
   else{
   for(let i of [-1,1]){
       bar(0,.154,i*21.12,46.6,.152,.23);bar(i*23.2,.14,0,.21,.158,42.33);
       bar(28.48,.152,i*9.37,10.64,.103,.236);
       bar(0,6.35,i*20.11,43.87,.179,.197);bar(i*21.87,6.35,0,.176,.194,40.28);
       for(let j of [-1,1]){
          bar(i*21.88,12.71,j*20.14,.259,25.4,.259);
          bar(i*20.01,169.31,j*18.4,.41,11.96,.41);
          bar(i*6.21,187,j*6.21,.31,24,.31);
       }
    }
    bar(33.8,.146,0,.21,.173,18.84);
    for(let i=-1;i<=1;i++)bar(31.9-i*1.5,.52,i*1.05,1.9,.187,.37);
   bar(0,201.06,0,.46,14.62,.46);
   }
 }else if(a.kind==='table'){
   Angling.ghost(a)
 }else{
    // Give a square or distant vehicle preview an unambiguous nose direction.
    const c=cos(theta),s=sin(theta),col=err?0xff6244:0x49efcf;
    for(let i of [-1,1]){
       const u=w*.155*i,v=d*.289;
       dyn.add(trs(m1,x+u*c+v*s,y+.16,z+u*s-v*c,w*.46,.135,w*.087,-theta-i*.776),col,7)
    }
 }
 for(let i of [-1,1])for(let j of [-1,1]){
   const col=err?0xff6244:0x49efcf;
   const ax=previewGhost.rotation.y,X=x+i*w*.5*cos(ax)+j*d*.5*sin(ax),Z=z+j*d*.5*cos(ax)-i*w*.5*sin(ax);
   dyn.add(trs(m1,X,y+.32,Z,.092,.64,.092),col,7)
 }
}
// Allocate city storage only when a player actually runs out of reusable slots.
function roomForBuild(n,batch=stat){
  const need=batch.size+n-(batch.returned?.length||0);
  if(need<=batch.cap)return true;
  const ceiling=batch!==stat?128000:budget.limit<=1||budget.tier===0?650000:budget.tier<=2?756000:967000;
  if(need>ceiling)return false;
  const next=min(ceiling,ceil((need+7200)/32000)*32000);
  function grow(src,n,fill=0){
    let dest=new src.constructor(n*next);if(fill)dest.fill(fill);dest.set(src);return dest
  }
  // Never replace indirect render buffers. They remain paged by distance.
  const storage=batch.frames?null:grow(batch.storage,16),paint=grow(batch.paint,3);
  const a=new T.InstancedBufferAttribute(grow(batch.a.array,4),4);
  Object.assign(batch,{storage,paint,a,map:grow(batch.map,1,-1),plot:grow(batch.plot,1),culled:grow(batch.culled,1),epoch:grow(batch.epoch,1),gids:grow(batch.gids,1),cap:next,changed:true});return true
}
// Return only fully collapsed player lots. Intact partial floors retain their exact instance IDs.
function freeParkSpace(){
 const gone=new Set(playerSites.filter(b=>b.placed&&!b.fall&&b.active===0&&b.all.every(o=>o.dead)));
 if(!gone.size)return 0;
 const prune=(a,match)=>{
    let j=0;for(let i=0;i<a.length;i++)if(!match(a[i]))a[j++]=a[i];a.length=j
 };
 const own=o=>o.b&&gone.has(o.b);
 if(typeof D4Access!=='undefined'){
   prune(D4Access.lots,b=>gone.has(b));D4Access.sync();
   for(const a of [parkStops,parkEstate.spinners,parkEstate.sliders])prune(a,o=>gone.has(o.b||o.o?.b))
 }
 for(const b of gone){
   for(const p of b.all)for(const r of p.draw)if((r.B===stat||r.B===pillars||r.B===greens)&&r.k>=0){r.B.epoch[r.k]++;(r.B.returned??=[]).push(r.k);r.k=-1}
 }
 for(const a of [playerSites,houses,parcels,indoorList])prune(a,b=>gone.has(b));
 prune(parts,own);prune(placards,q=>own(q[0]));prune(waterSteps,q=>own(q.o));
 for(const [key,a] of grid.editable?.()??grid){prune(a,own);if(!a.length)grid.delete(key)}
 if(typeof parkLifts!=='undefined'){
   prune(parkLifts,own);
   for(const [key,a] of parkLiftCells){prune(a,own);if(!a.length)parkLiftCells.delete(key)}
 }
 stat.changed=true;
 return gone.size
}
function buildSite(a){
 const {x,z,w,d,h,theta}=a,needed=25400;
 if(playerSites.some(b=>!b.active&&!b.fall))freeParkSpace();
 if(a.id===1)return NewLots.create(a);
 const lo=stat.mesh.count,first=parts.length;
 if(!roomForBuild(needed)){toast('本区建筑过多 · 拆除旧楼可继续建造');return false}
 const b=royalTower(x,z,w,d,h,theta);
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
   const u=i*4.11,v=j*3.77,X=x+u*b.co+v*b.si,Z=z-u*b.si+v*b.co;
   const bot=groundAt(X,Z,.01);
   if(bot<-.21&&bot>=Peak.floorY-.13)blockAt(b,0,'foot',u,bot*.5-.014,v,3.97,-bot,3.64,0x777b7e,48)
 }
 b.raised=sim;
 b.placed=true;playerSites.push(b);if(b.kind==='royal')indoorList.push(b);if(typeof noticeBuild==='function')noticeBuild(first,lo);
 // No changes to the street on preview, rejection or capacity failure.
 for(const o of a.remove||[])if(!o.dead)setHidden(o);
 stats.placed++;shadowDirty=reflectDirty=bedDirty=true;return true
}
function parkAt(a,origin='world'){
 const {id,x,y,z,theta}=a;
 let c;
 if(id<15){
   c=addCar(x,z,theta,Motor.spec[id].color,id,false,false);c.y=y;c.stop=0;c.siren=false
 }else{
   let i=id-14,hp=rigs[i].hull;
   c={type:'rig',support:i,rig:true,x,y:y+(i===1?.02:i===2?.64:.4),z,a:theta,sp:0,turn:0,roll:0,pitch:0,vx:0,vy:0,vz:0,slip:0,door:0,bot:false,drive:0,step:0,trip:0,shot:1.3,dmg:0,light:0,locked:0,hull:hp,hullMax:hp,park:true};
   parkedRigs.push(c)
 }
 c.invOrigin=origin;c.ticket=id;
 if(guard&&typeof applyRideRank==='function')applyRideRank(c,id);
 return c
}
