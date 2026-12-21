// The metre-scale street kit and the existing destruction path share these same anchors.
const Streetscape=(()=>{
 const all=[],active=[],scatter=[],crossings=[],added=[];
 const transform=M(),matrix=M(),zero=M().makeScale(0,0,0);
 const lampKind=new Set(['lamp','signal','sign']);
 let hidden=0,snaps=0,flicks=0,settled=0,bumped=0,limitSound=0,impact=null,nextCross=0,items=0;
 const height=r=>r.m.elements[13];
 const unit=(p,q)=>{const r=hypot(p,q)||1;return [p/r,q/r]};
 const iron=0x203841,post=0x3d535a,cream=0xf3f4dd,cyan=0x087b83,orange=0xf07125;
 /* @include destruction/street/support.js */

 /* @include destruction/street/separation.js */
 /* @include destruction/street/debris.js */
 /* @include destruction/street/physics.js */
 /* @include destruction/street/impacts.js */
 function tick(dt){
    trim(active);trim(scatter);
    for(let j=active.length-1;j>=0;j--){
       const t=active[j];t.age+=dt;
       if(!t.retired&&poleTick(t,dt))continue;
       if(t.tag.live===t)t.tag.live=null;
       active.splice(j,1)
    }
    for(let j=scatter.length-1;j>=0;j--)if(!scatterTick(scatter[j],dt))scatter.splice(j,1)
 }
 function draw(){

    const eye=camera.position,r=max(73,budget.liveDistance);
    for(const t of active){
      const {o}=t.tag;
      if(t.retired||abs(o.x-eye.x)>r||abs(o.z-eye.z)>r)continue;
      if(t.lean){rows(o.draw,swing(t,transform),false);continue}
      const p=t.parts;
      if(p.base.length){
         hinge(transform,0,1,0,o.x,t.pivot,o.z,o.x,t.pivot+t.dip,o.z);
         rows(p.base,transform,true)
      }
      swing(t,transform);
      rows(p.body,transform,true);
      if(!t.loose){
         rows(p.head,transform,true);rows(p.secondary,transform,true);rows(p.arm,transform,true)
      }
    }
    for(const q of scatter){
       if(abs(q.x-eye.x)>r||abs(q.z-eye.z)>r)continue;
       const b=q.b;
       hinge(transform,q.dx,q.dz,q.a,b.x,b.y,b.z,q.x,q.y,q.z);
       rows(q.list,transform,true)
    }
 }

 function report(){
   let types={};
   for(const p of all)types[p.kind]=(types[p.kind]||0)+1;
   return {types,hidden,snaps,flicks,bumped,settled,added:added.length,active:active.length,fragments:scatter.length,walks:crossings.length,studs:crossings.reduce((s,q)=>s+q.studs.length,0),items}
 }
 const debrisCount=()=>active.length+scatter.length;
 function restore(o){
   for(let i=active.length-1;i>=0;i--)if(active[i].tag.o===o)active.splice(i,1);
   for(let i=scatter.length-1;i>=0;i--)if(scatter[i].t?.tag?.o===o)scatter.splice(i,1);
   if(o.streetTag){o.streetTag.live=null;o.streetTag.knocks=0;hidden=max(0,hidden-1)}
   skyTime.paint=-1
 }
 return {reset,hit,restore,breakProp,tick,draw,report,debrisCount,touches,take,fit}
})();
