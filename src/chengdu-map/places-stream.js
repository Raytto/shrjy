 // Record only the final drawing primitives. Walking the authored scene
 // once still creates every hit volume, map label, lot, UV address and
 // repair range before the first frame. No game callback is replayed.
 let recordDetails=false;
 const awaiting=new Set(),residentDetails=new Set(),retiringDetails=new Set();
 const phoneView=()=>typeof MobileScene==='undefined'?null:MobileScene?.view;
 const BOX=1,POST=2,RING=3,ROD=4,LETTER=5,FACE=6,TRIANGLE=7;
 function detailPlan(){return {plan:[],rows:0,v:{length:0},i:{length:0}}}
 function reserveDetail(quads,triangles,...row){
   // Small pages of doubles keep the original transforms without retaining
   // a JS array and several short-lived points for every remote face.
   const offset=(target.rows++&127)*16;
   if(!offset)target.plan.push(new Float64Array(2048));
   target.plan.at(-1).set(row,offset);
   target.v.length+=12*quads+9*triangles;
   target.i.length+=6*quads+3*triangles
 }
 function paintDetail(rows,start,end){
   for(let i=start;i<end;i++){
     const b=rows[i>>7],p=(i&127)*16;
     switch(b[p]){
       case BOX:box(b[p+1],b[p+2],b[p+3],b[p+4],b[p+5],b[p+6],b[p+7],b[p+8],b[p+9]);break;
       case POST:drum(b[p+1],b[p+2],b[p+3],b[p+4],b[p+5],b[p+6],b[p+7],b[p+8],b[p+9],b[p+10],b[p+11],b[p+12]);break;
       case RING:ring(b[p+1],b[p+2],b[p+3],b[p+4],b[p+5],b[p+6],b[p+7],b[p+8],b[p+9],b[p+10],b[p+11]);break;
       case ROD:rod([b[p+1],b[p+2],b[p+3]],[b[p+4],b[p+5],b[p+6]],b[p+7],b[p+8],b[p+9],b[p+10]);break;
       case LETTER:letter(b[p+1],b[p+2],b[p+3],b[p+4],b[p+5],b[p+6],b[p+7],b[p+8]);break;
       case FACE:case TRIANGLE:
         quad([b[p+1],b[p+2],b[p+3]],[b[p+4],b[p+5],b[p+6]],[b[p+7],b[p+8],b[p+9]],
           b[p]===FACE?[b[p+10],b[p+11],b[p+12]]:null,b[p+13],b[p+14]);break
     }
   }
 }
 // Switch back to the regular builder if a site needs its buffers now.
 function expandDetail(buf){
   const rows=buf.plan,n=buf.rows,prev=target,props=buf.props;
   buf.plan=null;Object.assign(buf,arrays(),{props});target=buf;
   try{paintDetail(rows,0,n)}finally{target=prev}
 }
 function detailMesh(site){
   const plan=site.detail,mesh=attach(plan,site.name+' · 近景');
   if(!mesh||!plan.plan)return mesh;
   queueDetail({site,mesh,plan});
   return mesh
 }
 function queueDetail(job){
   const {site,mesh}=job;
   job.cursor=0;site.pending=job;
   awaiting.add(job);
   // A repair or a collapse can arrive before a remote detail is visible.
   // Keep the same mesh handle for the entire lifetime of the site. First
   // explicit geometry access commits its remaining rows before any edit.
   Object.defineProperty(mesh,'geometry',{configurable:true,get(){
     buildDetail(job,Infinity);return mesh.geometry
   }})
 }
 function buildDetail(job,end){
   const {site,mesh,plan}=job,rows=plan.plan,n=plan.v.length/3;
   const previous=model,dest=target;
   try{
     model=site;
     // These columns contain no measurements for placement or collision.
     // Write directly into the final-sized render buffers at float precision.
     target=job.buf??={v:new Column(Float32Array,3*n),c:new Column(Uint8Array,4*n),
        uv:new Column(Uint8Array,2*n),i:new Column(n>65535?Uint32Array:Uint16Array,plan.i.length)};
     while(job.cursor<plan.rows){
       const next=Math.min(job.cursor+16,plan.rows);
       paintDetail(rows,job.cursor,next);job.cursor=next;
       if(end!==Infinity&&performance.now()>=end)return
     }
     if(target.v.length!==plan.v.length||target.i.length!==plan.i.length)
       throw Error('Landmark detail span changed: '+site.name);
     const geo=geometry({v:target.v.data,c:target.c.data,uv:target.uv.data,i:target.i.data});
     Object.defineProperty(mesh,'geometry',{value:geo,writable:true,configurable:true});
     awaiting.delete(job);site.pending=null;scene.add(mesh);
     if(phoneView()){job.buf=null;residentDetails.add(job)}
   }finally{model=previous;target=dest}
 }
 // Distance to the visibility threshold matters more than centre distance
 // for large campuses. Changing destination immediately changes priority.
 function distanceToDetail(s,x,z){return Math.hypot(s.x-x,s.z-z)-s.near}
 // A tile jump cancels unfinished distant work as well as already drawn
 // close-ups. Keep edited meshes (including remote multiplayer cuts) live.
 let lastDetailX=Infinity,lastDetailZ=Infinity,lastView;
 function trimDetails(x,z){
   const view=phoneView();
   if(!view||lastView===view&&Math.abs(x-lastDetailX)+Math.abs(z-lastDetailZ)<64)return;
   lastDetailX=x;lastDetailZ=z;lastView=view;
   SurfacePages.trim(x,z,view.retain);
   retiringDetails.clear();
   for(const job of awaiting)if(job.buf&&distanceToDetail(job.site,x,z)>view.retain)retiringDetails.add(job);
   for(const job of residentDetails)if(distanceToDetail(job.site,x,z)>view.retain)retiringDetails.add(job)
 }
 // Marking old pages is cheap. Driver disposal and re-arming the lazy
 // geometry getters belong after input, simulation and the visible draw.
 function recycle(x,z,end){
   const view=phoneView();
   if(!view)return;
   SurfacePages.recycle(x,z,view.retain,end);
   for(const job of retiringDetails){
     if(performance.now()>=end)return;
     retiringDetails.delete(job);
     if(distanceToDetail(job.site,x,z)<=view.retain)continue;
     if(job.site.pending){job.buf=null;job.cursor=0;continue}
     const mesh=job.mesh,geo=mesh.geometry;
     if(SurfacePages.changed(mesh))continue;
     mesh.visible=false;scene.remove(mesh);geo.dispose();
     residentDetails.delete(job);queueDetail(job)
   }
 }
 function approaching(x,z,margin=48){
   const view=phoneView();
   if(view){
     margin=Math.min(margin,view.prepare);
     if(SurfacePages.needed(x,z,margin))return true
   }
   for(const {site} of awaiting)if(distanceToDetail(site,x,z)<margin)return true;
   return false
 }
 function pump(x,z,end,margin=Infinity,local=false){
   const view=phoneView();
   if(view){
     margin=Math.min(margin,view.prepare);
     if(SurfacePages.needed(x,z,margin,end,local))return
   }
   while(awaiting.size&&performance.now()<end){
     let next=null,best=margin;
     for(const job of awaiting){
       const d=distanceToDetail(job.site,x,z);
       if(d<best){best=d;next=job}
     }
     if(!next)return;
     buildDetail(next,end)
   }
 }
 function arrival(x,z,end=0,local=false){
   trimDetails(x,z);
   const margin=local?0:80;
   if(end)pump(x,z,end,margin,local);
   let count=phoneView()?SurfacePages.needed(x,z,margin,0,local):0;
   for(const {site} of awaiting)if(distanceToDetail(site,x,z)<margin)count++;
   return count
 }
