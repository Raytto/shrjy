// A patch covers one half-metre square. Its upright leaves are opaque and
// depth-tested against the actual soles. Only the main camera sees them.
const LawnGrass=(()=>{
 const step=.5,radius=.34,radii={value:new T.Vector4()};
 // Keep the same fifteen blades in each patch. Only their joint and
 // the extent of the surrounding meadow depend on the rendering budget.
 const levels=compactScene?[[6,19],[8,25],[10,30]]:[[6,19],[9,30],[12,39]];
 const [maxNear,maxRange]=levels[levels.length-1];
 const material=new T.ShaderMaterial({
   uniforms:{...uniforms,grassRadii:radii},side:T.DoubleSide,
   vertexShader:sampleShadow+`
    uniform vec4 grassRadii,pave0Rect,pave1Rect;
    uniform sampler2D pave0,pave1;
    uniform float clock;
    attribute vec4 stem;
    attribute vec4 leaf;
    attribute vec2 straighten;
    varying vec3 colour;
    float lawn(vec2 at){
      // The two-metre city bitmap is a broad phase. Classify each root
      // again on the same centimetre-scale paintings as the paving shader.
      if(at.x< -2120.||at.x>=1080.||at.y< -4880.||at.y>=1880.)return 1.;
      vec2 flip=vec2(1.,-1.);
      float d=max(length(at-cameraPosition.xz),abs(cameraPosition.y)*.4);
      vec3 ink=d<.87*pave0Rect.w?
        textureLod(pave0,.5+(at-pave0Rect.xy)*pave0Rect.z*flip,0.).rgb:
        textureLod(pave1,.5+(at-pave1Rect.xy)*pave1Rect.z*flip,0.).rgb;
      return smoothstep(.026,.065,min(ink.g-ink.r,(ink.g-ink.b)*.62));
    }
    void main(){
      vec3 centre=instanceMatrix[3].xyz;
      vec3 offset=centre-cameraPosition;
      float d=max(max(abs(offset.x),abs(offset.z)),1.5*abs(offset.y));
      // Fold the joint onto the triangle's edges before switching meshes.
      float coarse=smoothstep(grassRadii.x*.58,grassRadii.x-.44,d);
      vec2 jitter=vec2(instanceMatrix[1].z,(instanceMatrix[1].x-1.)*13.);
      vec2 base=stem.xy+stem.zw*jitter;
      vec2 ground=centre.xz+instanceMatrix[0].xz*base.x+instanceMatrix[2].xz*base.y;
      float scatter=fract(leaf.w*7.+jitter.x*.37);
      float away=smoothstep(grassRadii.y*(.43+.21*scatter),grassRadii.y-.52,d);
      float growth=(1.-away)*lawn(ground);
      // Bend foreground blades out of a ground-level lens. Leave the
      // silhouettes at the subject's feet and behind it in the shot.
      float lowLens=1.-smoothstep(.21,.52,abs(offset.y));
      float range=length(ground-cameraPosition.xz);
      growth*=mix(1.,.15+.85*smoothstep(1.54,2.45,range),lowLens);
      if(growth<.003){gl_Position=vec4(0.,0.,2.,1.);colour=vec3(0.);return;}
      vec2 local=base+(position.xz-stem.xy+coarse*straighten)*growth;
      vec3 root=instanceMatrix[0].xyz*local.x+instanceMatrix[2].xyz*local.y;
      vec3 p=centre+root;
      float gust=sin(dot(p.xz,vec2(1.73,.83))+clock*1.7);
      float tip=leaf.x;
      root.xz+=vec2(.83,.36)*tip*tip*growth*(gust*.0021+shower.x*.004);
      root.y+=(position.y+.003)*instanceMatrix[1].y*growth-.003;
      gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(offset+root),1.);
      // Light at the roots, including the player's moving shadow. Interpolate
      // along each blade so a shoe-level shot doesn't shade every overdrawn pixel.
      float shade=shadow(p,vec3(0.,1.,0.));
      float sunlit=max(0.,sun.y)*shade;
      vec3 lamps=cityLight(p)+vec3(.268,.238,.154)*cycle.z*(1.-smoothstep(1.,19.,d));
      vec3 green=mix(vec3(.397,.567,.176),vec3(.615,.811,.326),tip);
      green+=vec3(.082,.042,-.023)*leaf.w;
      green*=leaf.y*instanceMatrix[1].x;
      vec3 light=ambientColor()*.91+sunColor()*sunlit+lamps;
      colour=green*light*(.718+.089*tip-.068*shower.x)+lamps*.132;
      colour=(colour-.42)*1.071+.423;
    }`,
   fragmentShader:`varying vec3 colour;void main(){gl_FragColor=vec4(colour,1.);}`
 });
 function field(fine,capacity){
   const points=[],stems=[],leaves=[],indices=[],tufts=[],straighten=[];
   // Both levels consume the same private sequence. Never perturb the
   // district's seeded buildings, traffic or actor palettes.
   let state=38497;
   const pick=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
   for(let i=0;i<15;i++){
     // A few spaced candidates break up rows even from a grazing angle.
     // Consider the next copy of the pattern when measuring separation.
     let u,v,best=-1;
     for(let k=0;k<6;k++){
       const a=(pick()-.5)*.446,b=(pick()-.5)*.446;
       let gap=1;
       for(const p of tufts){
         const x=abs(a-p.u),z=abs(b-p.v);
         gap=min(gap,min(x,step-x)**2+min(z,step-z)**2)
       }
       if(gap>best){best=gap;u=a;v=b}
     }
     tufts.push({u,v});
     const jx=pick()*2-1,jz=pick()*2-1;
     const yaw=TAU*pick(),dry=pick()**3,c=cos(yaw),s=sin(yaw);
     const h=.154+pick()*.034,reach=.044+pick()*.049;
     const w=.042+pick()*.012,tint=.9+pick()*.19,x=u,z=v;
     {
       const base=points.length/3;
       function point(side,at,bend,edge=side){
         points.push(x+reach*c*bend-s*side,at?h*at:-.003,z+reach*s*bend+c*side);
         straighten.push(reach*c*(at-bend)-s*(edge-side),reach*s*(at-bend)+c*(edge-side));
         // Contain even the largest per-instance jitter inside the tested disc.
         stems.push(x,z,jx*min(.037,.24-abs(x)),jz*min(.037,.24-abs(z)));
         leaves.push(at,tint,at>0&&at<1?1:0,dry)
       }
       point(-w,0,0);point(w,0,0);
       if(fine){
         point(-w*.64,.61,.055,-w*.39);point(w*.64,.61,.055,w*.39);
         indices.push(base,base+1,base+2,base+1,base+3,base+2)
       }
       const k=points.length/3;
       point(0,1,1);indices.push(k-2,k-1,k)
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));
   geo.setAttribute('stem',new T.BufferAttribute(new Float32Array(stems),4));
   geo.setAttribute('leaf',new T.BufferAttribute(new Float32Array(leaves),4));
   geo.setAttribute('straighten',new T.BufferAttribute(new Float32Array(straighten),2));
   geo.setIndex(indices);
   const mesh=new T.InstancedMesh(geo,material,capacity);
   mesh.name=fine?'草坪 · 近景':'草坪 · 中景';mesh.visible=false;mesh.count=0;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   mesh.frustumCulled=false;mesh.renderOrder=1;scene.add(mesh);return mesh
 }
 // Count both edges, including a lens exactly on a tile centre.
 const capacity=r=>(ceil(2*r/step)+1)**2;
 const near=field(true,capacity(maxNear)),mid=field(false,capacity(maxRange));
 const rotation=new T.Quaternion(),axes=[1,0,-1,0];
 const rings=[],cache=new Map(),wanted=[],live=[],slope={dx:0,dz:0};
 // Ground markers sit 39 mm above the floor. Flatten only the patches
 // under the submitted halo, leaving upstairs items and the world alone.
 let markers=new Set(),pending=new Set();
 function clearDrop(x,y,z,r){
   if(abs(y-LawnSurface.height(x,z))>.21)return;
   const reach=min(2.5,r)+radius;
   for(let i=floor((x-reach)/step);i<=floor((x+reach)/step);i++){
     for(let j=floor((z-reach)/step);j<=floor((z+reach)/step);j++){
       if(((i+.5)*step-x)**2+((j+.5)*step-z)**2<=reach*reach)pending.add(i*131072+j)
     }
   }
 }
 function updateMarkers(){
   if(!pending.size&&!markers.size)return;
   if(pending.size!==markers.size)dirty=true;
   if(!dirty)for(const key of pending)if(!markers.has(key)){dirty=true;break}
   const tmp=markers;markers=pending;pending=tmp;pending.clear()
 }
 const limit=ceil(maxRange/step);
 for(let i=-limit;i<=limit;i++)for(let j=-limit;j<=limit;j++){
   const distance=max(abs(i),abs(j));
   rings.push({i,j,distance})
 }
 rings.sort((a,b)=>a.distance-b.distance);
 let lastX=Infinity,lastZ=Infinity,lastY=0,
     lastFov=0,lastAspect=0,centreX=Infinity,centreZ=Infinity,
     next=0,check=0,retry=0,revision,guardAt,urgent=0,refresh=true,dirty=false;
 function select(p,range){
   const model=camera.matrixWorldInverse.elements,lens=camera.projectionMatrix.elements;
   const side=1/lens[0],high=1/lens[5],dx=floor(p.x/step),dz=floor(p.z/step);
   const relief=p.x>=-1390&&p.x<=228&&p.z>=-2710&&p.z<=-2290;
   const border=ceil(range/step);
   if(abs(centreX-p.x)+abs(centreZ-p.z)>4){
     centreX=p.x;centreZ=p.z;
     for(const [key,t] of cache)if(max(abs(t.x-p.x),abs(t.z-p.z))>maxRange+5)cache.delete(key)
   }
   wanted.length=live.length=next=0;
   for(const ring of rings){
     if(ring.distance>border)break;
     const i=dx+ring.i,j=dz+ring.j,x=(i+.5)*step,z=(j+.5)*step;
     const X=x-p.x,Z=z-p.z;
     if(max(abs(X),abs(Z))>range)continue;
     const key=i*131072+j;
     let t=cache.get(key);
     // Only the mounds in Guixi need a height estimate before culling.
     const Y=(t?.y??(relief?LawnSurface.height(x,z):0))-p.y;
     const front=-(model[2]*X+model[6]*Y+model[10]*Z);
     if(front<-.59||1.5*abs(Y)>range||
        abs(model[0]*X+model[4]*Y+model[8]*Z)>(front+.56)*side+.57||
        abs(model[1]*X+model[5]*Y+model[9]*Z)>(front+.56)*high+.81)continue;
     if(!t){
       t={x,z,key,y:null,at:-1,dx:0,dz:0};
       cache.set(key,t)
     }
     wanted.push(t);
     if(t.y!=null)live.push(t)
   }
   lastX=p.x;lastY=p.y;lastZ=p.z;lastFov=lens[5];lastAspect=lens[0];
   rotation.copy(camera.quaternion);dirty=true;refresh=false
 }
 function sample(t){
   slope.dx=slope.dz=0;
   t.y=LawnSurface.sample(t.x,t.z,radius,slope);t.at=frame;
   if(t.y==null)return;
   t.dx=slope.dx;t.dz=slope.dz;live.push(t);dirty=true
 }
 function fill(jump){
   const version=LawnSurface.revision;
   if(revision!==version){revision=version;check=retry=0;urgent=6}
   // Keep rebuilding local after excavations without invalidating a
   // whole view whenever an unrelated building across town comes down.
   const maxChecks=urgent?64:16,wait=urgent?0:10;
   if(urgent)urgent--;
   for(let n=0;n<min(maxChecks,live.length);n++){
     if(check>=live.length)check=0;
     const t=live[check];
     if(frame-t.at>=wait){
       t.at=frame;
       if(!LawnSurface.valid(t.x,t.y,t.z,radius)){
         t.y=null;live[check]=live[live.length-1];live.pop();dirty=true;continue
       }
     }
     check++
   }
   const stop=performance.now()+(jump?1.55:.47);
   let left=jump?140:96;
   while(next<wanted.length&&left){
     const t=wanted[next++];
     if(t.at>=0)continue;
     sample(t);left--;
     if(!(left%8)&&performance.now()>stop)return
   }
   // A formerly empty patch may become turf again after a reset or repair.
   for(let n=0;n<min(18,wanted.length)&&left>0;n++){
     if(retry>=wanted.length)retry=0;
     const t=wanted[retry++];
     if(t.y==null&&t.at>=0&&frame-t.at>(urgent?8:190)){
       sample(t);if(--left%4===0)break
     }
   }
 }
 function upload(p,r,range){
   near.count=mid.count=0;
   const mask=uniforms.lawnRoots.value;
   const x0=floor(p.x/step)-16,z0=floor(p.z/step)-16;
   uniforms.lawnOrigin.value.set(x0,z0,0,0);mask.fill(0);
   for(const t of live){
     const d=max(abs(t.x-p.x),abs(t.z-p.z),1.5*abs(t.y-p.y));
     if(d>range)continue;
     const mesh=d<r?near:mid;
     if(d<7.55)mask[floor(t.z/step)-z0]|=1<<(floor(t.x/step)-x0);
     let n=Math.imul(t.key^t.key>>>16,0x7feb352d);
     n=Math.imul(n^n>>>15,0x846ca68b);n^=n>>>16;
     const c=axes[n&3],s=axes[(n+1)&3];
     const m=mesh.instanceMatrix.array,k=16*mesh.count++;
     // Ground tangent axes and translation. The middle column packs
     // independent colour, height and tuft variation for the custom shader.
     m[k]=c;m[k+1]=t.dx*c+t.dz*s;m[k+2]=s;
     m[k+4]=.925+(n>>>8&255)*.00058;m[k+5]=.965+(n>>>16&255)*.00027;m[k+6]=(n>>>24)/127.5-1;
     if(markers.size&&markers.has(t.key))m[k+5]=.11;
     m[k+8]=-s;m[k+9]=-t.dx*s+t.dz*c;m[k+10]=c;
     m[k+12]=t.x;m[k+13]=t.y;m[k+14]=t.z
   }
   for(const mesh of [near,mid])if(mesh.count){
     const a=mesh.instanceMatrix;
     a.clearUpdateRanges();a.addUpdateRange(0,mesh.count*16);a.needsUpdate=true
   }
   dirty=false
 }
 function show(){
   updateMarkers();
   const p=camera.position,tier=budget.tier;
   const [r,range]=levels[tier<2?0:tier<5?1:2];
   if(!(camera.layers.mask&1)||p.y<-.38||p.y>range+.2&&
      (p.y>23+range||p.x< -1390||p.x>228||p.z< -2710||p.z> -2290)){
     refresh=true;near.count=mid.count=0;return
   }
   if(guardAt!==guard){guardAt=guard;cache.clear();refresh=true}
   const lens=camera.projectionMatrix.elements;
   const travel=(p.x-lastX)**2+(p.y-lastY)**2+(p.z-lastZ)**2;
   if(refresh||travel>.041||abs(rotation.dot(camera.quaternion))<.99984||
      abs(lastFov-lens[5])>.026||abs(lastAspect-lens[0])>.018||radii.value.y!==range){
     radii.value.set(r,range,0,0);select(p,range)
   }
   fill(travel>64);
   if(dirty)upload(p,r,range);
   near.visible=near.count>0;mid.visible=mid.count>0
 }
 function hide(){near.visible=mid.visible=false}
 return {show,hide,clearDrop}
})();
