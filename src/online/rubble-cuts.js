// An active parcel owns only the triangles touched by a shot. The surrounding
// geometry, its shaders and its original index addresses remain shared. No
// render texture per building, extra physics step or network entity per chip.
const LotCuts=(()=>{
 const more=new WeakMap(),resident=new WeakMap(),epsilon=1e-6;
 let patches=0,triangles=0;
 // Clip in world coordinates, interpolating colour, atlas and facade
 // coordinates with the very same ratio as the geometric edge.
 function divide(poly,distance){
   const inside=[],outside=[];
   let a=poly.at(-1),da=distance(a);
   for(const b of poly){
     const db=distance(b);
     if(da>epsilon&&db< -epsilon||db>epsilon&&da< -epsilon){
       const t=da/(da-db),m=a.map((x,i)=>x+t*(b[i]-x));
       inside.push(m);outside.push(m)
     }
     if(db<=epsilon)inside.push(b);
     if(db>=-epsilon)outside.push(b);
     a=b;da=db
   }
   return [inside,outside]
 }
 function size(poly){
   if(poly.length<3)return 0;
   const a=poly[0];let x=0,y=0,z=0;
   for(let i=2;i<poly.length;i++){
     const b=poly[i-1],c=poly[i],u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2];
     x+=v*(c[2]-a[2])-w*(c[1]-a[1]);y+=w*(c[0]-a[0])-u*(c[2]-a[2]);z+=u*(c[1]-a[1])-v*(c[0]-a[0])
   }
   return .5*hypot(x,y,z)
 }
 function subtract(poly,q,removed){
   const {x,y,z,r}=q,rest=[];
   let inner=poly;
   for(let k=0;k<3;k++){
     const mid=k===0?x:k===1?y:z;
     let low=Infinity,high=-Infinity;
     for(const a of inner){low=min(low,a[k]);high=max(high,a[k])}
     if(low>=mid+r-epsilon||high<=mid-r+epsilon)return [poly];
     for(const side of [-1,1]){
       if(side===-1?low>=mid-r:high<=mid+r)continue;
       const [part,piece]=divide(inner,p=>(p[k]-mid)*side-r);
       if(size(part)<epsilon)return [poly];
       inner=part;if(size(piece)>epsilon)rest.push(piece)
     }
   }
   if(removed)removed(inner);
   return rest
 }
 // An axis-aligned punch has six potential reveal faces. Clip each against
 // the actual oriented wall, column, or slab before subtracting later hits.
 // A thin wall therefore has four jambs and no solid back across its hole.
 function caps(b,cuts,paint){
   const solids=b.bounds;
   if(!solids)return;
   for(let i=0;i<cuts.length;i++){
     const q=cuts[i],{x,y,z,r}=q,center=[x,y,z];
     const X=b.ox+(x-b.x)*b.co+(z-b.z)*b.si,Z=b.oz+(z-b.z)*b.co-(x-b.x)*b.si;
     for(const o of solids){
       if(o.unseated||o.accessory||o.top<=y-r||o.base>=y+r||
          abs(X-o.x)>o.rx+1.415*r||abs(Z-o.z)>o.rz+1.415*r)continue;
       const u=p=>X+(p[0]-x)*b.co+(p[2]-z)*b.si,v=p=>Z+(p[2]-z)*b.co-(p[0]-x)*b.si;
       const clip=[p=>o.base-p[1],p=>p[1]-(o.roof?o.roof.height(u(p),v(p)):o.top)];
       if(o.round){
         for(let j=0;j<12;j++){
           const c=cos(j*TAU/12)/o.w,s=sin(j*TAU/12)/o.d;
           clip.push(p=>(u(p)-o.x)*c+(v(p)-o.z)*s-1)
         }
       }else{
         for(const a of [-1,1]){
           clip.push(p=>a*((u(p)-o.x)*o.c+(v(p)-o.z)*o.t)-o.w,
             p=>a*((v(p)-o.z)*o.c-(u(p)-o.x)*o.t)-o.d)
         }
       }
       for(let k=0;k<3;k++)for(const a of [-1,1]){
         let poly=[];
         for(const [c,d] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
           const p=center.slice();p[k]+=a*r;p[(k+1)%3]+=c*r;p[(k+2)%3]+=d*r;
           poly.push(p)
         }
         for(const f of clip){
           poly=divide(poly,f)[0];if(poly.length<3)break
         }
         if(size(poly)<epsilon)continue;
         let polys=[poly];
         for(let j=0;j<cuts.length;j++)if(j!==i){
           const h=cuts[j],span=r+h.r;
           if(abs(h.x-x)>=span||abs(h.y-y)>=span||abs(h.z-z)>=span)continue;
           polys=polys.flatMap(p=>subtract(p,h))
         }
         for(const p of polys)paint(p,k)
       }
     }
   }
 }
 function release(layer){
   const {mesh,overlay,original}=layer;
   if(!overlay)return;
   const p=mesh.geometry.attributes.position;
   for(const [i,a] of original)p.array.set(a,i*3);
   p.addUpdateRange(layer.lo,layer.hi-layer.lo);p.needsUpdate=true;
   mesh.remove(overlay);triangles-=overlay.geometry.index.count/3;patches--;
   overlay.geometry.dispose();
   layer.overlay=layer.original=null;
   shadowDirty=reflectDirty=true
 }
 function layerFor(mesh,lo,hi,b,base=false){
   return {mesh,lo,hi,b,base}
 }
 // Most surfaces use four private vertices per face. Curved signs, roof
 // eaves and triangulated courtyards can share them. Include the whole
 // connected island so no uncut neighbour stretches to a moved vertex.
 function cutLayer(layer,spawn=null){
   release(layer);
   const {mesh,lo,hi,b}=layer,cuts=b.ruptures;
   if(!cuts?.length||!mesh?.geometry||!(hi>lo))return;
   const g=mesh.geometry,a=g.attributes,P=a.position.array,I=g.index?.array;
   const loV=lo/3,hiV=hi/3,n=I?I.length:hiV;
   const active=new Set(),source=new Set();
   let start=Infinity,end=0;
   for(let j=I?0:loV;j<n;j+=3){
     const u=I?I[j]:j;if(u<loV||u>=hiV)continue;
     const v=I?I[j+1]:j+1,w=I?I[j+2]:j+2;
     if(u===v||u===w||v===w||v<loV||w<loV||v>=hiV||w>=hiV)continue;
     if(j<start)start=j;end=j+3;
     const A=3*u,B=3*v,C=3*w;
     for(const q of cuts){
       const {x,y,z,r}=q;
       if(max(P[A+1],P[B+1],P[C+1])<=y-r||min(P[A+1],P[B+1],P[C+1])>=y+r||
          max(P[A],P[B],P[C])<=x-r||min(P[A],P[B],P[C])>=x+r||
          max(P[A+2],P[B+2],P[C+2])<=z-r||min(P[A+2],P[B+2],P[C+2])>=z+r)continue;
       active.add(u).add(v).add(w);source.add(j);break
     }
   }
   if(!source.size)return;
   if(I){
     let changed;
     do{
       changed=false;
       for(let j=start;j<end;j+=3){
         if(source.has(j))continue;
         const u=I[j],v=I[j+1],w=I[j+2];
         if(!(active.has(u)||active.has(v)||active.has(w))||u===v||u===w||v===w)continue;
         if(min(u,v,w)<loV||max(u,v,w)>=hiV)continue;
         active.add(u).add(v).add(w);source.add(j);changed=true
       }
     }while(changed)
   }
   const keys=['position',...Object.keys(a).filter(k=>k!=='position')],channels=keys.map(k=>a[k]);
   const data=channels.map(()=>[]),indices=[],vertices=new Map();
   function vertex(i){
     if(!vertices.has(i)){
       const p=[];
       for(const c of channels)for(let k=0;k<c.itemSize;k++)p.push(c.array[i*c.itemSize+k]);
       vertices.set(i,p)
     }
     return vertices.get(i)
   }
   function fragment(poly){
     const j=data[0].length/3;
     for(const p of poly){
       let offset=0;
       for(let i=0;i<channels.length;i++){
         const c=channels[i],integer=!(c.array instanceof Float32Array||c.array instanceof Float64Array);
         for(let k=0;k<c.itemSize;k++)data[i].push(integer?round(p[offset++]):p[offset++])
       }
     }
     for(let k=2;k<poly.length;k++)indices.push(j,j+k-1,j+k)
   }
   const index=k=>keys.indexOf(k),offset=k=>channels.slice(0,index(k)).reduce((n,c)=>n+c.itemSize,0);
   const ink=a.ink?offset('ink'):-1,profile=a.profile?offset('profile'):-1;
   function reveal(poly,k){
     const c=[0x6f6561,0x827b72,0x544d4b][k];
     fragment(poly.map(v=>{
       const p=[v[0],v[1],v[2]];
       for(let i=1;i<channels.length;i++){
         if(keys[i]==='ink')p.push(c>>16,c>>8&255,c&255,0);
         else if(keys[i]==='profile')p.push(0,0,c,0);
         else for(let h=0;h<channels[i].itemSize;h++)p.push(0)
       }
       return p
     }))
   }
   function jambs(inner,q){
     // Non-interior streamed city walls are single sheets. Give the new
     // edges the same thickness as the panels shed during collapse.
     const direction=V().crossVectors(V().fromArray(inner[1]).sub(V().fromArray(inner[0])),
       V().fromArray(inner[2]).sub(V().fromArray(inner[0]))).normalize();
     if(direction.x*(q.x-b.x)+direction.z*(q.z-b.z)+direction.y*(q.y-b.h*.5)>0)direction.negate();
     direction.multiplyScalar(Shear.thickness);
     const back=p=>[p[0]+direction.x,p[1]+direction.y,p[2]+direction.z];
     for(let j=0;j<inner.length;j++){
       const p=inner[j],t=inner[(j+1)%inner.length];
       for(let k=0;k<3;k++){
         if(abs(p[k]-t[k])>.00001||abs(abs(p[k]-(k===0?q.x:k===1?q.y:q.z))-q.r)>.00001)continue;
         let edges=[[p,t,back(t),back(p)]];
         for(const c of cuts)if(q!==c)edges=edges.flatMap(e=>subtract(e,c));
         for(const e of edges)reveal(e,k);
         break
       }
     }
   }
   let hit=false;
   for(const j of source){
     let polys=[[vertex(I?I[j]:j),vertex(I?I[j+1]:j+1),vertex(I?I[j+2]:j+2)]];
     for(const q of cuts){
       if(!polys.length)break;
       polys=polys.flatMap(poly=>subtract(poly,q,inner=>{
         hit=true;
         if(!b.bounds){
           jambs(inner,q);
           // Keep the thin roof deck only under the polygon actually hit.
           // A courtyard or a concave footprint must not grow a floating slab.
           if(layer.base&&inner.every(a=>abs(a[1]-b.h)<.006)&&!CDRoads.roomBelow?.(b,q.x,q.z))
             reveal(inner.map(([x,y,z])=>[x,b.h-.15,z]),1)
         }
         if(!spawn||q!==cuts.at(-1))return;
         const p=inner[0],tint=ink>=0?(round(p[ink])<<16)+(round(p[ink+1])<<8)+round(p[ink+2]):
           profile>=0&&p[profile+2]>255?round(p[profile+2]):b.c;
         const style=ink>=0?p[ink+3]:profile>=0?p[profile+3]:0;
         const glass=ink>=0?[1,2,240,242].includes(style):style===-1;
         if(spawn.length<96)spawn.push({inner,tint,glass,area:size(inner)})
       }))
     }
     for(const p of polys)fragment(p)
   }
   if(!hit)return;
   if(layer.base)caps(b,cuts,reveal);
   const geo=new T.BufferGeometry();
   for(let i=0;i<channels.length;i++){
     const c=channels[i];
     geo.setAttribute(keys[i],new T.BufferAttribute(new c.array.constructor(data[i]),c.itemSize,c.normalized))
   }
   geo.setIndex(indices);
   const overlay=layer.overlay=new T.Mesh(geo,mesh.material);
   overlay.matrixAutoUpdate=false;overlay.name='破口 · '+mesh.name;
   overlay.renderOrder=mesh.renderOrder;overlay.layers.mask=mesh.layers.mask;
   overlay.castShadow=mesh.castShadow;overlay.receiveShadow=mesh.receiveShadow;
   const original=layer.original=new Map();
   for(const u of active){
     const i=3*u;
     original.set(u,[P[i],P[i+1],P[i+2]]);
     P[i]=b.x;P[i+1]=-.29;P[i+2]=b.z
   }
   a.position.addUpdateRange(lo,hi-lo);a.position.needsUpdate=true;
   mesh.add(overlay);triangles+=indices.length/3;patches++;
   shadowDirty=reflectDirty=true
 }
 function pieces(rows,cut,j){
   if(!rows.length)return;
   const old=owner,saved=seed;
   owner=j;
   try{
     rows.sort((a,b)=>b.area-a.area);
     let n=0;
     for(const r of rows){
       if(r.area<.0009)break;
       const poly=r.inner;
       for(let k=2;k<poly.length;k++){
         const a=V().fromArray(poly[0]),ac=V().fromArray(poly[k]).sub(a),ab=V().fromArray(poly[k-1]).sub(a);
         const normal=V().crossVectors(ab,ac),area=normal.length()*.5;
         if(area<.0009)continue;
         const depth=r.glass?.045:min(Shear.thickness,.04+sqrt(area)*.31);
         normal.normalize().multiplyScalar(depth);
         if(normal.x*(cut.x-j.x)+normal.y*cut.y+normal.z*(cut.z-j.z)>0){normal.negate();const t=ac.clone();ac.copy(ab);ab.copy(t)}
         const m=M().makeBasis(ab,ac,normal).setPosition(a);
         SourceCut.panel(m,r.tint,r.glass,cut,min(7,2.9+cut.r*1.7));
         if(++n>=(budget.tier<2?5:10))return
       }
     }
   }finally{seed=saved;owner=old}
 }
 function apply(b,t,all,emit,j){
   let pair=resident.get(b);
   if(pair&&pair.mesh===t.mesh&&pair.close===t.close&&b.ruptures?.length===all.length)return;
   if(!pair||pair.mesh!==t.mesh||pair.close!==t.close){
     if(pair)for(const a of pair.layers)release(a);
     const layers=[];
     if(t.mesh)layers.push(layerFor(t.mesh,b.begin,b.end,b,true));
     if(t.close&&b.near)layers.push(layerFor(t.close,b.near.begin,b.near.end,b));
     pair={mesh:t.mesh,close:t.close,layers};resident.set(b,pair)
   }
   b.ruptures=all;b.cutRev=(b.cutRev||0)+1;
   const rows=emit?[]:null;
   for(const a of pair.layers)cutLayer(a,rows);
   if(more.has(b))for(const a of more.get(b))cutLayer(a,rows);
   if(rows)pieces(rows,all.at(-1),j);
   if(!t.custom)CDRoads.infill?.attach(b,t)
 }
 function register(mesh,start,end,b){
   if(!mesh?.geometry||!b||!(end>start))return ()=>{};
   let layers=more.get(b);if(!layers)more.set(b,layers=new Set());
   const a=layerFor(mesh,start,end,b);layers.add(a);
   if(!b.down&&b.ruptures?.length)cutLayer(a);
   return ()=>{release(a);layers.delete(a)}
 }
 function refresh(b){
   if(!b?.ruptures?.length||b.down)return;
   for(const a of resident.get(b)?.layers||[])cutLayer(a);
   for(const a of more.get(b)||[])cutLayer(a)
 }
 function clear(b){
   if(!b||!resident.has(b))return;
   CDRoads.infill?.drop(b);
   for(const a of resident.get(b).layers)release(a);
   for(const a of more.get(b)||[])release(a);
   resident.delete(b);
   b.ruptures=undefined;b.cutRev=(b.cutRev||0)+1
 }
 const stats=()=>({openSurfaces:patches,cutTriangles:triangles});
 return {register,refresh,clear,apply,stats}
})();
