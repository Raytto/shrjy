// 西岭 · shared surface mesh with sparse cut intervals beneath it.
// Exposed walls and tunnels still use the same 2 m by 1 m by 2 m cells.
const Peak=(()=>{
 // Retain the original dense cell addresses of the urban subsoil.
 // The first 240 columns now occupy a distinct western world rectangle.
 const minX=CDTerrain.xilingLeft,seam=CDTerrain.xilingFoot,offX=seam+360,offZ=gz(42,1247)+24+191.2;
 const minZ=north,maxX=east,maxZ=coast,floorY=-14,unit=2,NX=(maxX-worldLeft)/unit,NZ=(maxZ-minZ)/unit;
 const mx=(seam-minX)/unit,N=NX*NZ,sz=15,nx=ceil(NX/sz),nz=ceil(NZ/sz),sector=unit*sz,span=nx*nz;
 const slopeX=i=>minX+i*unit,x0=i=>(i<mx?minX:worldLeft)+i*unit,z0=j=>minZ+j*unit;
 const ix=x=>x<seam?floor((x-minX)/unit):max(mx,floor((x-worldLeft)/unit)),iz=z=>floor((z-minZ)/unit);
 const inWorld=(x,z)=>x>=west&&x<maxX&&z>=minZ&&z<maxZ||CDTerrain.xiling(x,z);
 const idx=(i,j)=>i<0||i>=NX||j<0||j>=NZ?-1:i+j*NX;
 const chunkID=(i,j)=>floor(i/sz)+floor(j/sz)*nx;
 const shores=new Uint8Array(span),ramp=[],cuts=new Map(),supports=new Map();
 // Keep the original cell keys for tunnels, supports and replicated cuts.
 // Dry, unmodified subsoil shares a single read-only page on mobile.
 const pageBits=globalThis.parkMobileDevice?7:25,pageMask=(1<<pageBits)-1;
 function bedPage(n){return {top:new Float32Array(n),cap:new Uint8Array(n),band:new Uint8Array(n)}}
 const flat=bedPage(min(N,pageMask+1)),bed=new Array(ceil(N/(pageMask+1))).fill(flat);
 const bedTop=k=>bed[k>>>pageBits]?.top[k&pageMask],bedCap=k=>bed[k>>>pageBits]?.cap[k&pageMask],
       bedKind=k=>bed[k>>>pageBits]?.band[k&pageMask];
 function writeBed(k,h,layers,kind){
   const i=k>>>pageBits,p=k&pageMask;
   let b=bed[i];
   if(b===flat&&bed.length>1){
     b=bed[i]=bedPage(pageMask+1);
     b.top.set(flat.top);b.cap.set(flat.cap);b.band.set(flat.band)
   }
   b.top[p]=h;b.cap[p]=layers;b.band[p]=kind
 }
 const road=[],entryPose={x:offX-372,y:0,z:offZ-191.2,a:-PI/2},summit={x:offX-540,y:76,z:offZ-351,a:1.14},start={x:offX-379,z:offZ-180,y:0,a:-PI/2};
 const ROAD=1,LOT=2,ROOF=3,LOW=4,FLOOR=5,EARTH=6,GRAVEL=7,CROWN=8,BAY=9;
 const lookouts=[{name:'锦城弯',index:186},{name:'雪松坪',index:298}];
 function prepareStops(){
   for(const b of lookouts){
     const i=b.index,r=road[i],a=road[i-1],c=road[i+1],dx=c[0]-a[0],dz=c[1]-a[1],l=hypot(dx,dz);
     b.u=r[0];b.v=r[1];b.tx=dx/l;b.tz=dz/l;b.nx=-b.tz;b.nz=b.tx;
     b.y=round(r[2]*4)*.25;b.yaw=atan2(-b.tz,b.tx);b.a=atan2(b.nx,-b.nz);
     b.x=b.u+b.nx*17.83;b.z=b.v+b.nz*17.83;b.p=i===186?-.071:.264;
     if(i===298)b.a=-.214
   }
 }
 function bayAt(x,z){
   for(const b of lookouts){
     if(abs(x-b.x)>19||abs(z-b.z)>19)continue;
     const a=x-b.u,c=z-b.v,u=a*b.tx+c*b.tz,v=a*b.nx+c*b.nz;
     if(v>3.31&&v<21.32&&abs(u)<9.61-max(0,v-17.9)*.567)return b
   }
   return null
 }
 function vistaGap(x,z,h){
   const forward=x-offX+522;
   if(forward>=0&&forward<34&&h>66&&abs(z-offZ+346+.235*forward)<7+1.22*forward)return true;
   for(const b of lookouts){
     const u=(x-b.u)*b.tx+(z-b.v)*b.tz,v=(x-b.u)*b.nx+(z-b.v)*b.nz;
     if(v>6&&v<24&&abs(u)<12.51||v>=19&&v<46&&abs(u)<min(23,6+.677*(v-19))&&h>b.y-8)return true;
     if(b.index===298){
       const side=(x-b.x)*cos(b.a)+(z-b.z)*sin(b.a);
       const reach=(x-b.x)*sin(b.a)-(z-b.z)*cos(b.a);
       if(reach>0&&reach<105&&abs(side)<min(30,4+reach*.438)&&h+7>b.y+.124*reach)return true
     }
   }
   return false
 }

 /* @include city/mountain/continuous-slope.js */
 /* @include city/mountain/terrain.js */
 /* @include city/mountain/collision-and-digging.js */


 /* @include city/mountain/material.js */


 /* @include city/mountain/tiles.js */
 /* @include city/mountain/rendering.js */


 /* @include city/mountain/roadside.js */


 function reset(){for(const _ of resetSteps()){}}
 function* resetSteps(){
   yield* establishSteps();pass(false);
   if(!low)yield* buildGridSteps();
   if(remote){scene.remove(remote);remote.geometry.dispose();vertexBytes-=remote.geometry.peakSize;remote=null}
   for(let key=0;key<span;key++)if(special[key])release(key);
   cuts.clear();supports.clear();dirty.clear();special.fill(0);mask.fill(0);seen.length=0;
   focusX=focusZ=Infinity;refine.length=0;pending=false;lastTier=-1;peakFaces=peakVisible=frameCost=removed=props=0;
   yield* furnishSteps()
 }
 function report(){
   let pairs=0;
   for(let run of cuts.values())pairs+=run.length/2;
   return {stock,removed,highest,sampled,detailBuilt,queued:refine.length,route:round(length*10)*.1,points:road.length,step:unit,chunkSize:sector,
    touched:cuts.size,runs:pairs,special:special.reduce((a,b)=>a+b,0),dirty:dirty.size,
    scenePatches:seen.length+(peakFaces?1:0)+(remote?1:0),meshCount:highBuilt,rebuilt:generations,
    detailTriangles:peakVisible-peakFaces-(remote?remote.geometry.index.count/3:0),
    slopeDraw:low?.geometry.groups[0].count/3||0,
    farTriangles:peakFaces+(remote?remote.geometry.index.count/3:0),faces:peakVisible,maxFaces:frameCost,bufferMB:round(vertexBytes/10485.76)/100,props}
 }
 return {preheat,minX,maxZ,floorY,ground,occupied,roadAt,ray,dig,bedLayer,expose,draw,pass,prepare,pump,reset,resetSteps,report,road,summit,start,entry:entryPose,radar,lookouts,layer}
})();
