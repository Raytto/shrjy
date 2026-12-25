 function mount(geo,name){
   const obj=new T.Mesh(geo,layer());
   obj.name='西岭 · '+name;scene.add(obj);
   const a=geo.attributes;
   geo.peakSize=geo.index.array.byteLength+a.position.array.byteLength+a.normal.array.byteLength+a.land.array.byteLength;
   vertexBytes+=geo.peakSize;obj.visible=false;
   return obj
 }
 function release(key){
   const m=loaded[key];if(!m)return;
   scene.remove(m);m.geometry.dispose();vertexBytes-=m.geometry.peakSize;loaded[key]=null;highBuilt--
 }
 // The terrain and the underwater floor used to share one city-sized
 // bounding sphere. Keep a single buffer, but give each a draw range.
 const stripRows=8,strips=new Uint32Array(ceil(nz/stripRows)+1),clip=M();
 // The physical surface, walls and props stay authoritative at every
 // distance. Submit a 6 m lattice for the remote mountain. Its exact 2 m
 // road faces and pull-offs are promoted around the camera in small batches.
 const detail=new Uint8Array(span),refine=[];
 let focusX=Infinity,focusZ=Infinity,detailBuilt=0;
 function* buildGridSteps(){
   const g=new TileData();
   const streaming=typeof StreetStart!=='undefined'&&!!window.parkOnline;
   for(let i=0;i<span;i++){
     if(i%96===0)yield;
     if(streaming&&finer[i]&&i%nx*sz<mx&&z0(floor(i/nx)*sz)>=CDTerrain.westJoin){
       const start=g.ids.length;
       intactTile(g,i%nx*sz,floor(i/nx)*sz);
       loRanges[i]=[start,g.ids.length];detail[i]=1
     }else loRanges[i]=roughTile(g,i)
   }
   yield;
   // Packing the entire ridge and scanning its bounds are independent
   // full-buffer passes. Keep the mesh private until both are complete.
   const geo=g.sphere(false);yield;
   geo.computeBoundingSphere();yield;
   low=mount(geo,'地形');loIDs=geo.index.array.slice();
   geo.index.setUsage(T.DynamicDrawUsage);
   low.material=[layer(),layer()];
   geo.addGroup(0,0,0);geo.addGroup(0,0,1)
 }
 function upgrade(key){
   if(loaded[key])return;
   const g=fineTile(key);
   loaded[key]=mount(g.sphere(),'岩层 '+key);
   highBuilt++;generations++;if(detail[key])detailBuilt++
 }
 function prepare(x,z){
   if(!initial||!low||abs(x-focusX)+abs(z-focusZ)<21)return;
   focusX=x;focusZ=z;
   refine.length=0;
   if(x>seam+480||x<minX-480||z<CDTerrain.westJoin-480||z>maxZ+480)return;
   const i0=clamp(floor((x-minX)/sector),0,nx-1),j0=clamp(floor((z-minZ)/sector),0,nz-1);
   for(let j=max(0,j0-15);j<=min(nz-1,j0+15);j++)for(let i=max(0,i0-15);i<=min(nx-1,i0+15);i++){
     const key=j*nx+i;
     if(!detail[key]||loaded[key]||special[key])continue;
     const d=(x-minX-(i+.5)*sector)**2+(z-minZ-(j+.5)*sector)**2;
     if(d<43**2)upgrade(key);
     else if(d<429**2)refine.push({key,d})
   }
   refine.sort((a,b)=>b.d-a.d)
 }
 function pump(deadline){
   let count=0;
   while(refine.length&&count<3&&performance.now()<deadline){
     const {key}=refine.pop();
     if(!loaded[key]&&!special[key]){upgrade(key);count++;pending=true}
   }
 }
 function indices(){
   const geo=low.geometry,index=geo.index,dest=index.array;
   let end=0;
   function copy(a,b){dest.set(loIDs.subarray(a,b),end);end+=b-a}
   const across=mx/sz;
   for(let j=0;j<nz;j++){
     if(j%stripRows===0)strips[j/stripRows]=end;
     for(let i=0;i<across;i++){
       const key=i+nx*j;
       if(mask[key])continue;
       const r=loRanges[key];copy(r[0],r[1]);
       if(r.length<6)continue;
       for(let q=0;q<4;q++){
         if(mask[key+ADJ[q]]===1||(q===0&&i===0)||(q===1&&i===across-1)||(q===2&&j===0)||(q===3&&j===nz-1))copy(r[q+1],r[q+2])
       }
     }
   }
   strips[strips.length-1]=end;
   const bed=geo.groups[1];bed.start=end;
   for(let j=0;j<nz;j++)for(let i=across;i<nx;i++){
     const key=i+nx*j;
     if(!mask[key]&&shores[key]){
       const r=loRanges[key];copy(r[0],r[1])
     }
   }
   bed.count=end-bed.start;
   index.clearUpdateRanges();if(end>0)index.addUpdateRange(0,end);
   index.needsUpdate=true;geo.setDrawRange(0,end);
   peakFaces=end/3
 }
 // A conservative box test against the six view planes. Only the first
 // and last visible strips matter, so turning never rewrites the buffer.
 function clipSlopes(cam){
   const e=clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements;
   const step=sector*stripRows,range=low.geometry.groups[0];
   let first=-1,last=0;
   stripsLoop:for(let i=0;i<strips.length-1;i++){
     if(strips[i]===strips[i+1])continue;
     const z0=minZ+i*step;
     for(let axis=0;axis<3;axis++)for(let side=-1;side<=1;side+=2){
       const x=e[3]+side*e[axis],y=e[7]+side*e[axis+4],z=e[11]+side*e[axis+8];
       const d=e[15]+side*e[axis+12];
       if(x*(x>0?seam+1:minX-1)+y*(y>0?highest+1:floorY-1)+z*(z>0?z0+step+1:z0-1)+d<0)continue stripsLoop
     }
     if(first<0)first=strips[i];
     last=strips[i+1]
   }
   range.start=max(0,first);range.count=last-range.start
 }
 function remoteLayer(){
   if(remote){scene.remove(remote);remote.geometry.dispose();vertexBytes-=remote.geometry.peakSize;remote=null}
   const g=new TileData();
   if(stock===removed){
     g.flat(minX,CDTerrain.westJoin,seam-minX,maxZ-CDTerrain.westJoin,floorY,FLOOR);
     g.flat(west,minZ,maxX-west,maxZ-minZ,floorY,FLOOR)
   }
   else for(let key=0;key<span;key++)if(mask[key]===2)roughTile(g,key,true);
   if(g.ids.length)remote=mount(g.sphere(),'远处变形')
 }
 function pass(on){
   if(typeof Horizon!=='undefined')Horizon.pass(on);
   if(!low)return;
   if(on)clipSlopes(camera);
   low.visible=!!on&&peakFaces>0;
   if(remote)remote.visible=!!on;
   for(let m of seen)m.visible=!!on
 }
 function boundaryHeight(z){
   const t=clamp((z-minZ)/unit,0,NZ),j=min(NZ-1,floor(t));
   return mix(crest[j*rowWidth],crest[(j+1)*rowWidth],t-j)
 }
 function draw(cam,tier=1){
   if(!initial)reset();
   if(typeof Horizon!=='undefined')Horizon.draw(cam,tier,boundaryHeight);
   for(const [o,legs] of roofLinks)if(!o.dead&&legs.every(q=>q.dead))setHidden(o);
   const x=cam.position.x,z=cam.position.z,y=cam.position.y;
   tunnelSight.value=y<-.02&&(CDTerrain.tubeView()||CDRoads.inTube(x,y,z))?1:0;
   if(!pending&&!dirty.size&&abs(x-lastX)<3&&abs(z-lastZ)<3&&abs(y-lastY)<8&&lastTier===tier)return;
   const warp=abs(x-lastX)+abs(z-lastZ)>47||lastTier!==tier;
   lastX=x;lastY=y;lastZ=z;lastTier=tier;
   const near=NEAR[tier]||126,visible=[],todo=[],next=new Uint8Array(span);
   let farDirty=false;
   for(let key of dirty){if(mask[key]===2)farDirty=true;release(key)}
   dirty.clear();
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
     const key=i+j*nx;
     if(!special[key]&&!shores[key]&&!detail[key])continue;
     const d=(x-x0(i*sz)-sector*.5)**2+(z-(minZ+(j+.5)*sector))**2;
     if(stock===removed){next[key]=2;continue}
     const radius=(detail[key]?near+91:shores[key]&&!special[key]?80:near)+(mask[key]===1?17:0)+(special[key]?28:0);
     if(d>radius*radius||y>285){
       if(special[key]){next[key]=2;if(!loaded[key]&&mask[key]!==2)farDirty=true}
       continue
     }
     if(loaded[key])visible.push(key);else todo.push({key,d})
   }
   pending=false;
   if(todo.length){
     todo.sort((a,b)=>a.d-b.d);
     let budget=warp?11:3;
     for(const {key,d} of todo){
       if(budget<=0&&!special[key]&&d>55*55){pending=true;continue}
       upgrade(key);visible.push(key);budget--
     }
   }
   for(let key of visible)next[key]=1;
   let changed=lastTier<0||(!peakFaces&&!remote);
   for(let i=0;i<span;i++)if(next[i]!==mask[i]){
      changed=true;
      if(mask[i]===2||next[i]===2||ADJ.some(j=>mask[i+j]===2||next[i+j]===2))farDirty=true
   }
   for(const a of seen)a.visible=false;
   seen.length=0;mask=next;
   if(changed)indices();
   if(farDirty)remoteLayer();
   peakVisible=peakFaces+(remote?remote.geometry.index.count/3:0);
   for(const key of visible){
     const m=loaded[key];seen.push(m);peakVisible+=m.geometry.index.count/3;
   }
   frameCost=max(frameCost,peakVisible);
   pass(true)
 }
 let relief=null,contours=null;
 function radar(g,x,z,rx,rz){
   if(!initial)return;
   if(x-rx>seam+100||x+rx<minX||z-rz>maxZ||z+rz<CDTerrain.westJoin)return;
   contours??=contourInk(minX,CDTerrain.westJoin,seam,maxZ,(u,v)=>
     bedTop(min(mx-1,ix(u))+min(NZ-1,iz(v))*NX),100);
   const detailed=contours.draw(g,x,z,rx,rz);
   if(!detailed&&!relief){
     if(typeof document==='undefined')return;
     const canvas=document.createElement('canvas');canvas.width=mx;canvas.height=NZ;
     const ctx=canvas.getContext('2d'),c=ctx.createImageData(mx,NZ);
     for(let j=0;j<NZ;j++)for(let i=0;i<mx;i++){
       if(z0(j)<CDTerrain.westJoin)continue;
       const id=i+NX*j,h=bedTop(id),r=i+j*mx,k=r*4,v=h/99;
       const dx=bedTop(min(i+1,mx-1)+j*NX)-bedTop(max(0,i-1)+j*NX),dz=bedTop(i+max(0,j-1)*NX)-bedTop(i+min(NZ-1,j+1)*NX);
       const a=clamp(1+.072*(dx+dz)+(round(h)%16===0&&h>8?.19:0),.57,1.37);
       c.data[k]=(29+v*85)*a;c.data[k+1]=(73+v*48)*a;c.data[k+2]=(68+v*49)*a;c.data[k+3]=255
     }
     ctx.putImageData(c,0,0);relief=canvas
   }
   g.save();if(!detailed)g.drawImage(relief,minX,minZ,seam-minX,maxZ-minZ);
   g.beginPath();for(let j=0;j<road.length;j++){
     const [x,z]=road[j];if(j)g.lineTo(x,z);else g.moveTo(x,z)
   }
   g.lineCap=g.lineJoin='round';g.lineWidth=11;g.strokeStyle='#607476';g.stroke();
   g.lineWidth=2.2;g.strokeStyle='#ffd37a';g.stroke();
   g.fillStyle='#d5ab5e';g.beginPath();g.arc(summit.x,summit.z,14,0,TAU);g.fill();
   g.strokeStyle='#fef1cf';g.lineWidth=1.4;g.stroke();
   g.fillStyle='#233a42';g.font='bold 13px sans-serif';g.textAlign='center';g.textBaseline='middle';
   g.fillText('H',summit.x,summit.z);
   for(const b of lookouts){
     g.fillStyle='#173f52';g.strokeStyle='#e8f8ff';g.lineWidth=1.2;
     g.beginPath();g.arc(b.x,b.z,7.2,0,TAU);g.fill();g.stroke();
     g.fillStyle='#fff3dc';g.font='bold 10px sans-serif';g.fillText('P',b.x,b.z)
   }
   g.restore()
 }
