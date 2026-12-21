// Each mound uses the same NW-SE triangles as Peak. The original grass,
// path and lane texture is sampled in world space, even on a tilted face.
const ParkRelief=(()=>{
 const hills=[[-941,-2496,115,119,21.4],[-1158,-2539,54,48,4.1],
   [-1245,-2465,75,66,3.3],[-423,-2532,65,65,6.2],[-468,-2414,48,49,2.96],
   [104,-2591,41,39,3.84]];
 const cells=new Map(),patches=[];
 const near=(x,z)=>z>=-2680&&z<=-2320&&x>=-1360&&x<=198;
 const get=(x,z)=>near(x,z)?cells.get(gkey(x,z)):null;
 function prepare(){
   if(patches.length)return;
   for(const [cx,cz,w,d,h] of hills){
     const x0=floor((cx-w)/2)*2,z0=floor((cz-d)/2)*2;
     const W=ceil((cx+w-x0)/2)+1,H=ceil((cz+d-z0)/2)+1,points=[],indices=[],uv=[];
     const patch={};
     for(let j=0;j<H;j++)for(let i=0;i<W;i++){
       const x=x0+i*2,z=z0+j*2,u=(x-cx)/w,v=(z-cz)/d;
       const q=max(0,1-u*u-v*v),rise=h*q*q*(1+.061*sin(4*u+v)*cos(v*5)+.028*sin(8*v+u*3));
       points.push(x,rise,z);uv.push(i*.5,j*.5)
     }
     for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){
       const x=x0+i*2,z=z0+j*2,k=i+j*W;
       const corners=[k,k+W,k+W+1,k+1],y=corners.map(n=>points[n*3+1]);
       if(max(...y)<.0001)continue;
       const id=gkey(x,z);
       if(cells.has(id)||isRiver(x+1,z+1))continue;
       cells.set(id,{y,patch,index:indices.length});
       indices.push(k,k+W,k+W+1,k,k+W+1,k+1)
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));
     g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
     g.setIndex(indices);g.computeVertexNormals();
     patch.batch=new Batch(g,1);patch.batch.mesh.frustumCulled=true;
     patch.original=g.index.array;patches.push(patch)
   }
 }
 function reset(){
   for(const p of patches){
     const k=p.batch.g.index;
     k.array.set(p.original);k.needsUpdate=true;
     // Keep the material just above the cut terrain's detailed LOD.
     p.batch.add(M().makeTranslation(0,.013,0),0xffffff,61)
   }
   for(const o of parts){
     if(!near(o.x,o.z)||o.b||o.dead||!get(o.x,o.z))continue;
     const y=Peak.ground(o.x,o.z);
     if(y>0)Arcades.shift(o,y)
   }
 }
 function cut(x,z){
   const r=get(x,z);if(!r)return;
   const k=r.patch.batch.g.index;
   k.array.fill(0,r.index,r.index+6);k.needsUpdate=true
 }
 return {near,get,prepare,reset,hills,cut}
})();