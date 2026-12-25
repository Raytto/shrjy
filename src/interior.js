// Interior decks are independent of the coarse facade bands used at skyline scale.
// A plan persists for every occupiable building. Only nearby bays use collision
// cells and render instances. A broken member stays broken after a page leaves.
const Interior=(()=>{
 const kinds=new Set(('house block outer suburb profile royal campusCourt campusWing campusTower campusTowerC spawn parkRing expoGarden expoHotel expoPark expoTea expo northBlock parkGX compound splitArc gallery diamond twin arch sctv mall pod atrium amphi').split(' '));
 const freeform=new Set(['campusCourt','campusWing','profile','diamond','compound','twin','splitArc','arch','sctv','expoGarden','northBlock','royal']);
 function isOffice(b){
   if(['campusWing','campusTowerC','campusTower','spawn','compound','twin','sctv','diamond','splitArc','pod'].includes(b.kind))return true;
   if(!['block','profile','northBlock','outer','house'].includes(b.kind)||b.H<8||
      /车库|停车|公寓|住宅|小区|酒店|饭店|购物|商场|商业|商铺|商店|街区|剧场|学校|小学|运动|场馆|展厅|演艺|花园|大堂|水榭|店街|餐厅/.test(b.name))return false;
   return /软件园 [ABEG]|办公|写字楼|大厦|金融|科技|研发|创新|科研|信息技术|通讯|国际中心|时代中心|希顿国际|抖音集团|商务楼|商务中心|孵化园|设计空间|创意园|东方希望中心|新希望国际|芯云中心/.test(b.name)
 }
 const kit={box,host,project,covering};
 const plans=[],live=new Map(),byZone=new Map(),fresh=new Set();
 const v=V(),out=new Batch(cube,34000,true,true,false);
 const record={mesh:{setMatrixAt(k,m){k.copy(m)}},dirty:false};
 const maxCells=2500, stride=64, tileKey=(i,j)=>i*8192+j;
 let tick=0,lastX=-1e6,lastY=-1e6,lastZ=-1e6,sweep=0,cost=0;
 function project(b,x,z){const u=x-b.x,w=z-b.z;return [u*b.co-w*b.si,w*b.co+u*b.si]}
 // Box collisions use the drawn yaw. An enclosing world-aligned wall can
 // otherwise block several metres of open space in a rotated stairwell.
 function fitSolid(o){
   if(o.ow||!o.solid)return;
   const m=o.draw[0]&&originalElements(o.draw[0]);
   if(!m||abs(m[1])+abs(m[4])+abs(m[6])+abs(m[9])>.02||
      abs(o.x-m[12])+abs(o.z-m[14])>.03||abs(o.h-abs(m[5]))>.05||
      abs(o.w-abs(m[0])-abs(m[8]))+abs(o.d-abs(m[2])-abs(m[10]))>.055)return;
   const w=hypot(m[0],m[2]),d=hypot(m[8],m[10]);
   if(w<.015||d<.015)return;
   o.oc=m[0]/w;o.os=-m[2]/w;o.ow=w;o.od=d
 }
 function dims(o,b){
   const m=o.draw[0]&&originalElements(o.draw[0]);
   if(!m||abs(m[1])+abs(m[4])+abs(m[6])+abs(m[9])>.02)return null;
   const [x,z]=project(b,m[12],m[14]),w=hypot(m[0],m[2]),d=hypot(m[8],m[10]),a=atan2(-m[2],m[0])-b.rot;
   if(w<1.55||d<1.55||o.h>1.28)return null;
   return {o,x,z,w,d,c:cos(a),s:sin(a),a,y:o.y+o.h*.5}
 }
 function within(r,x,z,eps=0){
   const u=x-r.x,w=z-r.z;
   return abs(r.c*u-r.s*w)<=r.w*.5+eps&&abs(r.s*u+r.c*w)<=r.d*.5+eps
 }
 function covering(rows,x,z,slack=.14){
   if(rows)for(const r of rows)if(within(r,x,z,slack))return r;
   return null
 }
 /* @include buildings/interior/floor-plan.js */
 /* @include buildings/interior/stairs-and-lifts.js */
 /* @include buildings/interior/construction.js */
 /* @include buildings/interior/furnishings.js */
 /* @include buildings/interior/office-layout.js */

 /* @include buildings/interior/visibility.js */
 /* @include buildings/interior/structural-support.js */
 function flush(b){
   if(b){if(fresh.has(b.framePlan))release(b.framePlan);return}
   if(fresh.size)for(const d of fresh)release(d)
 }
 function onFall(b,cut){
   const doc=b.framePlan;if(!doc)return;
   // Always show the section at the breach, even from a distant aircraft.
   // Complete small towers; on big complexes page the exposed wings first.
   const {nx,nz,floors}=doc;
   const [x,z]=project(b,cut.x,cut.z);
   const area=nx*nz*max(1,floors.length-rank(doc,cut.base));
   const maxR=area<700?Infinity:doc.center?26:34;
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
     const [u,w]=at(doc,i,j);if((u-x)**2+(w-z)**2>maxR*maxR)continue;
     for(let n=rank(doc,cut.base);n<floors.length-1;n++){
       if(cost>47000||live.size>maxCells)return;
       occupy(doc,n,i,j,abs(floors[n].y-cut.base)<13&&hypot(x-u,w-z)<23)
     }
   }
 }
 function stats(){
   const kinds={},liveTypes={};
   for(const d of plans)kinds[d.b.kind]=(kinds[d.b.kind]||0)+1;
   for(const c of live.values())for(const a of c.objects)if(!a.dead)liveTypes[a.type]=(liveTypes[a.type]||0)+1;
   return {buildings:plans.length,levels:plans.reduce((n,d)=>n+d.floors.length-1,0),kinds,
      resident:live.size,liveTypes,cost,drawn:out.mesh.count}
 }
 // Shared damage must survive cells being paged out. Applying a remote
 // removal never queues a second local chain reaction.
 function sharedLoss(b,key,uid){
   const doc=b?.framePlan;
   if(!doc||key<0||key>=doc.nx*doc.nz*doc.floors.length)return;
   const c=live.get(doc.id*1048576+key);
   if(uid===511){doc.failed.add(key);if(c)c.failed=true}
   else{
     let set=doc.removed.get(key);
     if(!set)doc.removed.set(key,set=new Set());
     set.add(uid);if(c)c.lost=set
   }
   if(c)for(const o of c.objects)if(!o.dead&&!o.falling&&(uid===511||uid===o.uid))setHidden(o)
 }
 function refit(b){
   const doc=b?.framePlan;if(!doc)return;
   doc.failed.clear();doc.removed.clear();doc.cut.clear();doc.drop.clear();doc.fresh.length=0;
   fresh.delete(doc);
   for(const a of doc.byFloor){a.weight=a.x=a.z=0;a.cut.clear()}
   for(const c of live.values())if(c.doc===doc){
     c.failed=true;for(const o of c.objects)o.falling=false
   }
   prune(camera.position);lastX=1e9
 }
 // Late infill keeps the addresses of every original room and lift.
 function append(b){
   if(b===houses.at(-1)&&!b.framePlan)design(b,houses.length-1)
 }
 return {reset,resetSteps,append,draw,prime,lost,check,flush,onFall,stats,cabs,stops,resolveStop,sharedLoss,refit}
})();

