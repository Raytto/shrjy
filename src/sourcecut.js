// Split the actual closed source mesh in its own coordinate system. Every
// instance in a city batch shares the same geometry. Cache only the clipped
// topology, never an object's transform, surface, state or texture rectangle.
const SourceCut=(()=>{
 const cache=new Map(),tmp=M(),matrix=M(),point=V(),spin=new T.Quaternion();
 const film=[.272,.126].map(opacity=>new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
 function faces(g){
   const {position:p,normal:n,uv}=g.attributes,idx=g.index,arr=[];
   for(let i=0;i<(idx?idx.count:p.count);i+=3){
     const f=[];
     for(let j=i;j<i+3;j++){
       const k=idx?idx.getX(j):j;
       f.push({p:V().fromBufferAttribute(p,k),n:V().fromBufferAttribute(n,k),u:uv.getX(k),v:uv.getY(k)})
     }
     arr.push(f)
   }
   return arr
 }
 // The same intersection is used on both sides of a cut, including where
 // a texture seam duplicates a vertex. Cap the ring with opposing windings.
 function bisect(fs,n,offset){
   const pairs=[[],[]],ring=[];
   for(const f of fs){
     const half=[[],[]];
     for(let i=0;i<f.length;i++){
       const a=f[i],b=f[(i+1)%f.length],x=n.dot(a.p)-offset,y=n.dot(b.p)-offset;
       half[x>0?1:0].push(a);
       if((x>0)===(y>0))continue;
       const t=x/(x-y),p=a.p.clone().lerp(b.p,t);
       const h={p,n:a.n.clone().lerp(b.n,t).normalize(),u:mix(a.u,b.u,t),v:mix(a.v,b.v,t)};
       half[0].push(h);half[1].push(h);
       if(!ring.some(r=>r.distanceToSquared(p)<1e-13))ring.push(p)
     }
     for(let j=0;j<2;j++)if(half[j].length>=3)pairs[j].push(half[j])
   }
   if(ring.length<3)return [fs];
   const c=ring.reduce((p,r)=>p.add(r),V()).multiplyScalar(1/ring.length);
   const u=ring[0].clone().sub(c).normalize(),v=V().crossVectors(n,u).normalize();
   const loop=ring.map(p=>{const d=p.clone().sub(c),x=u.dot(d),y=v.dot(d);return {p,u:x-4,v:y,angle:atan2(y,x)}});
   loop.sort((a,b)=>a.angle-b.angle);
   for(let j=0;j<2;j++){
     const normal=n.clone().multiplyScalar(j?-1:1);
     pairs[j].push(loop.map(a=>({...a,n:normal})));loop.reverse()
   }
   return pairs
 }
 function solid(fs){
   const pos=[],norm=[],uv=[],corners=[],minP=V(Infinity,Infinity,Infinity),maxP=V(-Infinity,-Infinity,-Infinity);
   const center=V(),cross=V();let vol=0,caps=0;
   for(const f of fs){
     if(f[0].u<-2)caps++;
     for(let j=1;j<f.length-1;j++){
       const a=f[0],b=f[j],c=f[j+1],mass=a.p.dot(cross.crossVectors(b.p,c.p))/6;
       vol+=mass;
       for(const h of [a,b,c]){
          center.addScaledVector(h.p,mass*.25);
          pos.push(h.p.x,h.p.y,h.p.z);norm.push(h.n.x,h.n.y,h.n.z);uv.push(h.u,h.v);
          minP.min(h.p);maxP.max(h.p);
          if(!corners.some(p=>p.distanceToSquared(h.p)<1e-13))corners.push(h.p)
       }
     }
   }
   if(abs(vol)<1e-10)throw Error('Degenerate source mesh');
   center.multiplyScalar(1/vol);
   const g=new T.BufferGeometry();
   for(const [key,data,stride] of [['position',pos,3],['normal',norm,3],['uv',uv,2]])
      g.setAttribute(key,new T.BufferAttribute(new Float32Array(data),stride));
   // Delay GPU allocation until a visible instance needs this particular cut.
   return {g,center,vol:abs(vol),caps,corners,span:maxP.sub(minP),batches:[]}
 }
 // A sheared source (especially a sloped kerb or a wedge of earth)
 // does not have world-aligned faces. Retain its actual supporting planes
 // relative to its mass centre. Faces may have multiple coplanar triangles.
 function restPlanes(part){
   if(part.planes)return part.planes;
   const planes=[],p=part.g.attributes.position,a=V(),u=V(),v=V();
   for(let i=0;i<p.count;i+=3){
     a.fromBufferAttribute(p,i);
     u.fromBufferAttribute(p,i+1).sub(a);
     v.fromBufferAttribute(p,i+2).sub(a);
     u.cross(v);
     if(u.lengthSq()<1e-14)continue;
     u.normalize();a.sub(part.center);
     if(u.dot(a)<0)u.negate();
     const h=u.dot(a);
     if(h<1e-7||planes.some(q=>u.dot(q.n)>.999997&&abs(h-q.h)<.00002))continue;
     planes.push({n:u.clone(),h})
   }
   return part.planes=planes
 }
 const planeMatrix=M(),dirs=[],vertical=V(0,1,0);
 function restPose(b){
   if(!b.part?.corners||b.vehiclePart)return null;
   const planes=restPlanes(b.part);
   if(planes.length<4)return null;
   // The inverse transpose carries a face normal through unequal scales
   // and shear. Its length converts plane offset into metres.
   const e=planeMatrix.copy(b.pose).invert().elements;
   vertical.set(0,1,0).applyQuaternion(spin.copy(b.q).invert());
   let best=Infinity,pick=null;
   for(let i=0;i<planes.length;i++){
     const u=dirs[i]??=V(),q=planes[i];
     const {x,y,z}=q.n;
     u.set(e[0]*x+e[1]*y+e[2]*z,e[4]*x+e[5]*y+e[6]*z,e[8]*x+e[9]*y+e[10]*z);
     const k=1/max(u.length(),1e-12);
     u.multiplyScalar(k);u.dist=q.h*k
   }
   for(let i=0;i<planes.length;i++){
     const u=dirs[i],cost=u.dist*(1+.63*(1+u.dot(vertical)));
     if(cost>=best)continue;
     // The orthogonal projection of the centre must lie *on* the chosen
     // face. Otherwise the shard would tip or remain balanced on a point.
     let inside=true;
     for(let k=0;k<planes.length;k++){
       const v=dirs[k];
       if(u.dist*u.dot(v)>v.dist+.00002){inside=false;break}
     }
     if(inside){best=cost;pick=u}
   }
   if(!pick)return null;
   point.copy(pick).applyQuaternion(b.q);
   return new T.Quaternion().setFromUnitVectors(point,vertical.set(0,-1,0)).multiply(b.q).normalize()
 }
 function mesh(r){
   if(r.B.soil||r.B.prism||r.B.cityHull||r.B===lilyFabric)return r.B.g;
   const g=r.B.g||r.B.drawn?.geometry;
   if(!g||g.type==='BoxGeometry')return cube;
   if(g.type==='CylinderGeometry')return barrel;
   if(g.type==='IcosahedronGeometry')return orb;
   if(g.type==='DodecahedronGeometry')return boulder;
   return cube
 }
 function volume(r){
   if(!r?.m||r.B.g?.type==='PlaneGeometry')return 0;
   const g=mesh(r);
   return abs(r.m.determinant())*(g===cube?1:topology(g,-1,false,false)[0].vol)
 }
 function topology(g,axis,fine,flip){
   const key=g.id*64+(axis+1)*4+(fine?2:0)+(flip?1:0);
   if(cache.has(key))return cache.get(key);
   let list=[faces(g)];
   if(axis>=0){
     const next=(axis+1)%3,third=(axis+2)%3;
     const n=V().setComponent(axis,1).setComponent(next,flip?-.39:.39).setComponent(third,.24).normalize();
     const m=V().setComponent(next,1).setComponent(axis,flip?.44:-.44).setComponent(third,-.21).normalize();
     const origin=g.prism?V(.5,1/3,0):V();
     list=bisect(list[0],n,n.dot(origin)+.037);
     if(fine)list=list.flatMap((f,i)=>bisect(f,m,m.dot(origin)+(i?-.087:.092)))
   }
   const result=list.map(solid);
   cache.set(key,result);return result
 }
 // Break slabs in plan, preserving both faces on each chunk. Long light
 // boxes split along the fascia, never through the thin depth dimension.
 function courses(nx,ny,slab){
   const key='sections/'+nx+'/'+ny+'/'+slab;
   if(cache.has(key))return cache.get(key);
   function divide(fs,count,alongX,k){
     let tail=fs,parts=[];
     for(let i=1;i<count;i++){
       const sign=(k+i)%2?1:-1;
       const n=alongX?V(1,.043*sign,.061):slab?V(.047,.048*sign,1):V(.044,1,.054*sign);
       const halves=bisect(tail,n,i/count-.5+sign*.023/count);
       if(halves.length===2){parts.push(halves[0]);tail=halves[1]}
     }
     parts.push(tail);return parts
   }
   const cells=divide(faces(cube),nx,true,0).flatMap((f,i)=>divide(f,ny,false,i)).map(solid);
   cache.set(key,cells);return cells
 }
 const major=new Set(['wall','wallInner','core','floor','lintel','girder','bearing','bridge','span']);
 function substance(o,r){
   if(o.roadPiece||o.type==='hedge'){
     if(r.t===48)return 'stone';
     if(r.t===52||r.B===greens&&o.type==='hedge')return 'foliage';
     if(r.t===4||r.t===5)return 'metal'
   }
   if(o.fracture)return o.fracture;
   const t=floor(r.t+.5);
   if(t===51)return 'wood';
   if(t===52)return 'foliage';
   if(t===624)return 'stone';
   if(t===617)return 'metal';
   if(t===615||t===616||t===625)return 'glass';
   if(t===6||o.type==='wall'&&(t>=8&&t<=23||t>=62&&t<80||t===145||t===146||t>=180&&t<250||t>=390))return 'glass';
   if(t===4||t===5||t===7||t===58)return 'metal';
   if(t===48||t===49||major.has(o.type))return 'stone';
   return PropDebris.material(o)
 }
 // The body rotation is relative to the source pose. Retaining the entire
 // linear map is important on skewed triangles as well as rotated beams.
 function row(o,r,p,force,falling=false,impact=false,coarse=false,sections=null,accept=null){
   const m=o.bay?.matrix?matrix.multiplyMatrices(o.bay.matrix,r.m):r.m,e=m.elements;
   const sx=hypot(e[0],e[1],e[2]),sy=hypot(e[4],e[5],e[6]),sz=hypot(e[8],e[9],e[10]);
   const edge=max(sx,sy,sz),small=min(sx,sy,sz);
   if(edge<.055||small<.001)return;
   if(r.B.g?.type==='PlaneGeometry')return; // Water surfaces are liquid.
   const g=mesh(r),material=substance(o,r),axis=edge===sx?0:edge===sy?1:2;
   const cut=edge>.74||material==='glass'&&edge>.36;
   const fine=cut&&!coarse&&edge>1.25&&min(sx+sy+sz-edge-small,edge)>.49;
   let slices=sections;
   if(!slices&&g===cube&&cut){
     const slab=o.type==='floor'&&sy>=.12&&sy<=.56&&min(sx,sz)>=.52;
     const sign=o.type==='trim'&&r.t>=590&&r.t<=610;
     if(slab||sign){
       const sparse=coarse||rubble.length>debrisMaximum()*.78;
       const side=sign?1.22:sparse?1.6:.84,limit=sign?8:sparse?3:5;
       slices=courses(clamp(ceil(sx/side),1,limit),sign?1:clamp(ceil(sz/side),1,limit),slab)
     }
   }
   if(!slices)slices=topology(g,cut?axis:-1,fine,cut&&!coarse&&rnd()<.5);
   const a=r.B.a,k=r.k,u=a?a.getY(k):r.t===61?o.x:1,v=a?a.getZ(k):r.t===61?o.z:1,ao=a?a.getW(k):1;
   const source=m.clone(),basis=m.clone().setPosition(0,0,0);
   const rotation=new T.Quaternion().setFromRotationMatrix(tmp.extractRotation(m)).normalize();
   basis.premultiply(tmp.makeRotationFromQuaternion(spin.copy(rotation).invert()));
   let index=0;
   for(const part of slices){
     const at=point.copy(part.center).applyMatrix4(m);
     let dx=at.x-p.x,dz=at.z-p.z,dy=at.y-p.y;
     if(impact&&vehicle){
       const speed=vehicle.sp||0;
       dx+=sin(vehicle.a)*speed*.41;dz-=cos(vehicle.a)*speed*.41
     }
     const f=force*rr(.47,.96)/(hypot(dx,dy,dz)+.88)*(falling?.57:1);
     const w=sx*part.span.x,h=sy*part.span.y,d=sz*part.span.z,size=max(w,h,d)*.51;
     const priority=major.has(o.type)&&r===o.draw[0]?23:size>.32?15:6;
     const b=chip(at.x,at.y,at.z,dx*f+rr(-1.6,1.6),clamp(dy*f,-4,6)+rr(1.35,falling?3.2:5.6),
       dz*f+rr(-1.6,1.6),size/budget.size,r.c,r.t,0,1,1,1,36,priority);
     const pose=basis.clone().setPosition(point.copy(part.center).applyMatrix4(basis).negate());
     const hull=new Float32Array(part.corners.length*3);
     for(let i=0;i<part.corners.length;i++)point.copy(part.corners[i]).applyMatrix4(pose).toArray(hull,i*3);
     const twist=clamp(6/(size+.45),.78,8);
     if(r.film)b.col=r.film.gold?0xfadba5:0x89bed2;
     Object.assign(b,{source,part,pose,hull,u,v,ao,film:r.film?(r.film.gold?2:1):0,rigid:true,kind:material==='foliage'?'crown':'part',
       material,w,h,d,earth:o.type==='block'||o.type==='pave',contact:0,clear:0,extent:h*.5,check:sim+.32,q:rotation.clone(),
       wx:rr(-twist,twist),wy:rr(-twist,twist),wz:rr(-twist,twist),
       invI:clamp(12/(w*w+h*h+d*d),.04,240),grip:material==='metal'?.42:.66,
       rebound:material==='glass'?.25:.32,drag:material==='foliage'?.84:.16,indoor:!!o.b});
     if(accept)accept(b,index++);
     support(b,tmp.makeRotationFromQuaternion(b.q).elements)
   }
 }
 // All sections hinge together about the same cut before they separate.
 // End planes, splinters and even the crown are taken from the original mesh.
 const timberCache=new Map();
 function timber(g,count){
   const id=g.id*8+count;
   if(timberCache.has(id))return timberCache.get(id);
   const list=[],kinds=[];
   let rest=faces(g);
   for(let i=0;i<=count;i++){
      let section=rest;
      if(i<count){
        const slope=i%2?-.047:.036;
        [section,rest]=bisect(rest,V(slope,1,.023).normalize(),-.447+i*.947/count)
      }
      if(i>0&&i<3){
        const cut=bisect(section,V(i===1?-1:1,.077,.11).normalize(),.364);
        if(cut.length===2){section=cut[0];list.push(solid(cut[1]));kinds.push('splinter')}
      }
      list.push(solid(section));kinds.push(i?'log':'stump')
   }
   const pieces={list,kinds};timberCache.set(id,pieces);return pieces
 }
 function tree(o,p,force,impact){
   if(PropDebris.far(o.x,o.z))return true;
   const stem=o.draw.find(r=>r.t===51&&abs(r.m.elements[5])>.86);
   if(!stem){for(const r of o.draw)row(o,r,p,force,false,impact,true);return true}
   const e=stem.m.elements,h=hypot(e[4],e[5],e[6]),count=clamp(round(h/1.17),3,5);
   const pivot=V(0,-.447,0).applyMatrix4(stem.m),direction=V(o.x-p.x,0,o.z-p.z);
   if(impact&&vehicle){
     const c=vehicle;
     direction.set(sin(c.a)*c.sp+cos(c.a)*(c.slip||0)+(c.vx||0),0,-cos(c.a)*c.sp+sin(c.a)*(c.slip||0)+(c.vz||0))
   }
   if(direction.lengthSq()<1e-6)direction.x=1;
   direction.normalize();
   const power=clamp(force*.081,.41,1.42),axis=V(direction.z,0,-direction.x);
   const hinge={pivot,axis,duration:.31-.068*power,angle:.49+.17*power};
   const {list,kinds}=timber(mesh(stem),count);
   let logs=0;
   function link(b,i){
     if(b.kind==='stump'){b.rest=true;b.wx=b.wy=b.wz=b.vx=b.vy=b.vz=0;b.priority=22;return}
     const log=b.kind==='log',leaf=b.kind==='crown',side=log?++logs%2?1:-1:i%2?-1:1;
     const height=clamp((b.y-pivot.y)/h);
     const along=(2+5.6*power)*(.67+height*.37),across=side*rr(1.9,3.3)*power;
     b.vx=direction.x*along-direction.z*across;b.vz=direction.z*along+direction.x*across;
     b.vy=rr(.83,2.98)*power-height;
     b.hinge=hinge;b.phase=0;b.q0=b.q.clone();b.offset=V(b.x,b.y,b.z).sub(pivot);
     b.priority=log?28:leaf?10:15;
     b.wx=axis.x*rr(3,6)+direction.x*side;b.wz=axis.z*rr(3,6)+direction.z*side
   }
   row(o,stem,p,force,false,impact,false,list,(b,i)=>{b.kind=kinds[i];link(b,i)});
   let i=0;
   for(const r of o.draw){
     if(r===stem)continue;
     const e=r.m.elements;
     const slice=r.t===52&&max(hypot(e[0],e[1],e[2]),hypot(e[4],e[5],e[6]),hypot(e[8],e[9],e[10]))>1.68;
     row(o,r,p,force,false,impact,true,topology(mesh(r),slice?0:-1,slice,i%2!==0),b=>{
       b.kind=r.t===52?'crown':r.t===51?'branch':'part';link(b,i++)
     })
   }
   return true
 }
 function tip(b,t){
   const a=b.hinge;
   b.phase=min(1,b.phase+t/a.duration);
   spin.setFromAxisAngle(a.axis,a.angle*b.phase*(.27+.73*b.phase));
   point.copy(b.offset).applyQuaternion(spin).add(a.pivot);
   b.x=point.x;b.y=point.y;b.z=point.z;b.q.multiplyQuaternions(spin,b.q0);
   if(b.phase===1)b.hinge=b.offset=b.q0=null
 }
 function split(o,p,force,falling,impact){
   if(!o.draw.length)return false;
   if(o.type==='tree')return tree(o,p,force,impact);
   const eye=director?camera.position:vehicle||player||camera.position;
   const d=(o.x-eye.x)**2+(o.z-eye.z)**2;
   if(d>budget.liveDistance**2)return true;
   const coarse=falling||breakCount>36||d>budget.minorDistance**2;
   const full=rubble.length>=debrisMaximum();
   // Protect nearby silhouettes when a whole block is falling outside the view.
   if(full&&coarse&&d>budget.minorDistance**2)return true;
   const limit=coarse?full?1:4:32;
   for(let i=0;i<min(limit,o.draw.length);i++)row(o,o.draw[i],p,force,falling,impact,coarse);
   return true
 }
 function support(b,e){
   const a=b.hull;let low=Infinity,j=0,hi=-Infinity;
   for(let i=0;i<a.length;i+=3){
     const y=e[1]*a[i]+e[5]*a[i+1]+e[9]*a[i+2];
     if(y<low){low=y;j=i}
     hi=max(hi,y)
   }
   b.rx=e[0]*a[j]+e[4]*a[j+1]+e[8]*a[j+2];
   b.rz=e[2]*a[j]+e[6]*a[j+1]+e[10]*a[j+2];
   b.top=hi;return b.extent=-low
 }
 function transform(b,k,out){
   return out.makeRotationFromQuaternion(b.q).scale(point.setScalar(k)).setPosition(b.x,b.y,b.z).multiply(b.pose)
 }
 function draw(b,k){
   const slots=b.film===1?(b.part.clear??=[]):b.film===2?(b.part.warm??=[]):b.part.batches;let i=0;
   while(slots[i]&&slots[i].mesh.count===slots[i].cap)i++;
   if(!slots[i])slots.push(new Batch(b.part.g,b.film?48:192,true,!b.film,false,b.film?film[b.film-1]:facets.mesh.material));
   slots[i].add(transform(b,k,tmp),b.col,b.id,b.u,b.v,b.ao)
 }
 // A facade cut is a convex polygon. Triangulate it into finite pieces
 // of the wall. Their unit triangular prism is shared forever, while the
 // affine basis of each piece comes from its actual two edges and depth.
 let wafer=null;
 function panel(m,tint,glass,p,force){
   if(!wafer){
     const points=[V(),V(1,0,0),V(0,1,0),V(0,0,1),V(1,0,1),V(0,1,1)];
     const faces=[[0,2,1],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]].map((ids,j)=>{
       const [a,b,c]=ids.map(i=>points[i]);
       const n=V().crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize();
       return ids.map(i=>({p:points[i],n,u:j>1?-4:points[i].x,v:points[i].y}))
     });
     wafer=[solid(faces)]
   }
   const r={t:glass?6:-9,B:{},m,c:tint};
   row({type:'wall',draw:[r],fracture:glass?'glass':'stone'},r,p,force,false,false,false,wafer)
 }
 return {panel,row,tip,split,draw,transform,support,substance,topology,courses,restPose,volume}
})();
