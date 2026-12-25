 // The elevation field is always available. Only nearby cameras cause
 // high-resolution meshes to be materialized. The shared frame budget
 // spreads the 20 m ridge (4 m shoulders) over spare frames after entry.
 // A cold warp needs an exact foothold but only silhouettes in the distance.
 const meshStride=5,wide=COUNT+1;
 const gridIndex=new Int32Array(wide*wide);
 const gridCells=new Uint16Array(wide*wide);
 const gridFaces=new Uint16Array(COUNT*COUNT*6);
 let fullIndex=null,horizon=null,coarseCount=0,fineCount=0;
 function geometry(tile,fine,preview=false){
   const {i:i0,j:j0}=tile,{W,height,signed,dist,arc}=grid;
   let count=0,faces=0;
   if(fine){
     count=wide*wide;
     if(!fullIndex){
       const full=new Uint16Array(COUNT*COUNT*6);
       for(let j=0;j<COUNT;j++)for(let i=0;i<COUNT;i++){
         const k=j*wide+i;
         full[faces++]=k;full[faces++]=k+wide;full[faces++]=k+wide+1;
         full[faces++]=k;full[faces++]=k+wide+1;full[faces++]=k+1
       }
       fullIndex=full
     }
   }else if(preview&&horizon){
     count=horizon.cells.length
   }else{
     gridIndex.fill(-1);
     const step=preview?12:meshStride;
     const point=(i,j)=>{
       const k=i+j*wide;
       if(gridIndex[k]<0){gridIndex[k]=count;gridCells[count++]=k}
       return gridIndex[k]
     };
     // Keep both sides of every tile boundary at full resolution so
     // neighbouring detail levels agree without vertical skirts.
     const dense=(i,j)=>i<0||j<0||i>=COUNT||j>=COUNT||!preview&&dist[(j0+j+2)*W+i0+i+2]<41;
     for(let j=0;j<COUNT;j+=step)for(let i=0;i<COUNT;i+=step){
       const a=i+step,b=j+step;
       if(dense(i,j)){
         for(let z=j;z<b;z++)for(let x=i;x<a;x++){
           const u=point(x,z),v=point(x+1,z+1);
           gridFaces[faces++]=u;gridFaces[faces++]=point(x,z+1);gridFaces[faces++]=v;
           gridFaces[faces++]=u;gridFaces[faces++]=v;gridFaces[faces++]=point(x+1,z)
         }
         continue
       }
       const l=dense(i-step,j),r=dense(a,j),n=dense(i,j-step),s=dense(i,b);
       if(!l&&!r&&!n&&!s){
         const u=point(i,j),v=point(a,b);
         gridFaces[faces++]=u;gridFaces[faces++]=point(i,b);gridFaces[faces++]=v;
         gridFaces[faces++]=u;gridFaces[faces++]=v;gridFaces[faces++]=point(a,j);
         continue
       }
       const c=point(i+(step>>1),j+(step>>1));
       let p=point(i,j);
       const fan=(x,z)=>{
         gridFaces[faces++]=c;gridFaces[faces++]=p;gridFaces[faces++]=p=point(x,z)
       };
       for(let z=j;z<b;){z+=l?1:step;fan(i,z)}
       for(let x=i;x<a;){x+=s?1:step;fan(x,b)}
       for(let z=b;z>j;){z-=r?1:step;fan(a,z)}
       for(let x=a;x>i;){x-=n?1:step;fan(x,j)}
     }
     if(preview)horizon={cells:gridCells.slice(0,count),index:gridFaces.slice(0,faces)}
   }
   const cells=preview?horizon.cells:gridCells;
   const P=new Float32Array(count*3),R=new Float32Array(count*3),N=new Int16Array(count*2);
   for(let id=0;id<count;id++){
     const k=fine?id:cells[id],i=i0+k%wide,j=j0+floor(k/wide),q=i+j*W,o=id*3;
     P[o]=grid.x0+i*stride;P[o+1]=height[q];P[o+2]=grid.z0+j*stride;
     if(preview){
       // A 48 m sample cannot describe a 14 m road. Leave distant road
       // paint to the calibrated mesh, which is prioritized by distance.
       R[o]=96;R[o+2]=96
     }else{R[o]=signed[q];R[o+1]=arc[q];R[o+2]=dist[q]}
     slope(grid,q,N,id*2)
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(P,3));
   geo.setAttribute('slope',new T.BufferAttribute(N,2,true));
   geo.setAttribute('routeData',new T.BufferAttribute(R,3));
   // Meshes share immutable CPU arrays but own their Three.js bindings:
   // disposing one near tile must not invalidate neighbouring GPU buffers.
   geo.setIndex(new T.BufferAttribute(fine?fullIndex:preview?horizon.index:gridFaces.slice(0,faces),1));
   return geo
 }
 function place(tile,geometry){
   if(tile.m){tile.m.geometry=geometry;return}
   tile.m=new T.Mesh(geometry,material);tile.m.name='龙泉山';
   tile.m.visible=false;scene.add(tile.m)
 }
 function ensure(tile,fine){
   if(!tile.coarse){
     tile.coarse=geometry(tile,false);coarseCount++;
     place(tile,tile.coarse);
     if(tile.preview){tile.preview.dispose();tile.preview=null}
   }
   if(fine&&!tile.fine){tile.fine=geometry(tile,true);fineCount++}
 }
 function refresh(g,x,z,r){
   g.thumbnail=null;g.contours?.clear();
   for(const tile of tiles){
     if(!tile.m||abs(x-tile.x)>span*.5+r||abs(z-tile.z)>span*.5+r)continue;
     for(const geo of [tile.fine,tile.coarse,tile.preview]){
       if(!geo)continue;
       const {position:a,slope:n}=geo.attributes;
       for(let k=0;k<a.count;k++){
         const id=round((a.getX(k)-g.x0)/stride)+round((a.getZ(k)-g.z0)/stride)*g.W;
         a.setY(k,g.height[id]);slope(g,id,n.array,2*k)
       }
       a.needsUpdate=n.needsUpdate=true;geo.boundingSphere=null
     }
   }
 }
 function distanceSq(t,x,z){
   return max(0,abs(t.x-x)-span*.5)**2+max(0,abs(t.z-z)-span*.5)**2
 }
 const nearPass=(x,z,d)=>built&&x>=foot-d&&x<=crestX+d&&z>=grid.z0-d&&z<=grid.z1+d;
 let visible=false,order=[],lastX=Infinity,lastZ=Infinity;
 function prepare(x,z,urgent=false){
   if(!nearPass(x,z,3570))return;
   // Vehicles on the pass already have 4 m precision in the coarser
   // mesh. Off-road, also pin the active tile to the collision grid.
   const road=roadAt(x,z);
   for(const tile of tiles){
     const d=distanceSq(tile,x,z);
     if(d<(urgent?158:95)**2)ensure(tile,!road&&d<22**2)
   }
 }
 // A cold trip can cross the entire pass in a single frame. Keep the
 // graded surface and nearby road paint behind the ordinary arrival mask.
 // Calling without a deadline is a query and cannot create a mesh.
 function arrival(x,z,end=0,local=false){
   if(!nearPass(x,z,910))return 0;
   let left=0;
   for(const tile of tiles){
     const d=distanceSq(tile,x,z),fine=d<158**2;
     if(d>=(local?158:910)**2||tile.coarse&&(!fine||tile.fine))continue;
     if(end&&performance.now()<end)ensure(tile,fine);
     else left++
   }
   return left
 }
 function pump(x,z,deadline){
   if(!built||performance.now()>=deadline)return;
   const near=nearPass(x,z,5100);
   if(!near&&coarseCount===tiles.length&&!fineCount)return;
   // Cache the work order, not the distance: the latter matters at the
   // high speeds of a timed descent and can change substantially per frame.
   if(abs(x-lastX)+abs(z-lastZ)>110){
     lastX=x;lastZ=z;
     order=tiles.slice().sort((a,b)=>distanceSq(a,x,z)-distanceSq(b,x,z))
   }
   let seeded=0;
   for(const tile of order){
     const d=distanceSq(tile,x,z);
     if(tile.fine&&d>1050**2){
       tile.m.geometry=tile.coarse;tile.fine.dispose();tile.fine=null;fineCount--;
       if(performance.now()>=deadline)return
     }
     if(tile.coarse)continue;
     // After the first play frame a remote pass can use at most one tile
     // per idle slice. No shader upload occurs until it is actually seen.
     if(performance.now()+.48>=deadline)return;
     ensure(tile,false);
     if(!near||++seeded>=4||performance.now()>=deadline)return
   }
   if(!near)return;
   for(const tile of order){
     if(!tile.fine&&distanceSq(tile,x,z)<(quality?655:415)**2){
       if(performance.now()+.5>=deadline)return;
       ensure(tile,true);
       if(performance.now()>=deadline)return
     }
   }
 }
 function draw(){
   const {x,z}=camera.position;
   if(!nearPass(x,z,8200)){
     if(visible)for(const t of tiles)if(t.m)t.m.visible=false;
     visible=false;return
   }
   visible=true;
   let projected=false;
   for(const t of tiles){
     const d=distanceSq(t,x,z);
     if(d>8050**2){if(t.m)t.m.visible=false;continue}
     // A director camera can be far from the player. Ensure its immediate
     // surroundings even if a warp or a paused preview preempts streaming.
     if(!t.coarse&&d<95**2)ensure(t,false);
     if(!t.m&&d>520**2&&camera.isPerspectiveCamera){
       // Only the cold warp path needs temporary silhouettes. Do not
       // materialize those behind the camera. Keep all nearby casters.
       if(!projected){camera.updateMatrixWorld();projected=true}
       // The compact game renderer exports camera matrices, not Frustum.
       // Test a conservative 424 m bounding sphere against the side planes.
       const e=camera.matrixWorld.elements,p=camera.projectionMatrix.elements;
       const dx=t.x-x,dy=185-camera.position.y,dz=t.z-z;
       const depth=-(dx*e[8]+dy*e[9]+dz*e[10]);
       if(depth< -424)continue;
       const right=dx*e[0]+dy*e[1]+dz*e[2],up=dx*e[4]+dy*e[5]+dz*e[6];
       if(abs(right*p[0])>depth+424*sqrt(1+p[0]**2)||
          abs(up*p[5])>depth+424*sqrt(1+p[5]**2))continue
     }
     if(!t.m){t.preview=geometry(t,false,true);place(t,t.preview)}
     t.m.visible=true;
     t.m.geometry=t.fine&&d<(quality?565:337)**2?t.fine:t.coarse||t.preview
   }
 }
 function stats(){
   let coarse=0,fine=0,drawn=0,preview=0;
   for(const t of tiles){if(t.coarse)coarse++;if(t.preview)preview++;if(t.fine)fine++;if(t.m?.visible)drawn++}
   return {coarse,fine,preview,drawn}
 }
