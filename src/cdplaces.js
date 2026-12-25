// Landmarks use the same local metre grid as CDData. No dependency on destructible
// parcel IDs or the street-object broad phase. Geometry is batched by site and LOD.
const CDPlaces=(()=>{
 const marks=[],sites=[],signs=[],footpaths=[],twice=Math.PI*2;
 const gold=0xeebc53,lamp=0xffcc79,cream=0xf0e9d4,glass=0x577787,
       stone=0xb9b5a8,slate=0x384456,red=0x9d483b,green=0x558347;
 // Different materials share one program. Label alpha occupies a small separate atlas.
 const pane=1,mirrorGlass=2,bronze=3,light=4,water=5,shingle=6,paver=7,beacon=8,
       seat=9,grass=10,ribbon=11,whiteLight=12,jet=13;
 let model,target,material,minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
 /* @include chengdu-map/places-paving-height.js */
 /* @include chengdu-map/places-geometry.js */
 /* @include chengdu-map/places-stream.js */
 /* @include chengdu-map/places-pages.js */
 /* @include chengdu-map/places-shading.js */
 /* @include chengdu-map/places-square.js */
 /* @include chengdu-map/places-towers.js */
 /* @include chengdu-map/places-river.js */
 /* @include chengdu-map/places-districts.js */
 const Avenue=(()=>{
 /* @include chengdu-map/places-avenue.js */
 /* @include chengdu-map/places-avenue-south.js */
 /* @include chengdu-map/places-avenue-middle.js */
 /* @include chengdu-map/places-avenue-centre.js */
   /* @include chengdu-map/places-south.js */
   /* @include chengdu-map/places-ocean.js */
   /* @include chengdu-map/places-malls.js */
   /* @include chengdu-map/places-luhu.js */
   /* @include chengdu-map/places-lakeside.js */
   /* @include chengdu-map/places-parks.js */
   /* @include chengdu-map/places-expo.js */
   /* @include chengdu-map/places-avenue-spine.js */
   const park=(()=>{
     /* @include chengdu-map/places-peoples-park.js */
     /* @include chengdu-map/places-peoples-park-vistas.js */
     /* @include chengdu-map/places-peoples-park-rides.js */
     return {parkReplaced,peoplesPark,parkMap,parkLawn,parkOutside,coaster,walkLinks,teaAccess,teaDropOff}
   })();
   const schools=(()=>{
     /* @include chengdu-map/places-schools.js */
     /* @include chengdu-map/places-schools-gallery.js */
     /* @include chengdu-map/places-schools-shouts.js */
     /* @include chengdu-map/places-schools-rooms.js */
     /* @include chengdu-map/places-schools-doorman.js */
     /* @include chengdu-map/places-schools-garden.js */
     /* @include chengdu-map/places-schools-sports.js */
     /* @include chengdu-map/places-schools-roofs.js */
     /* @include chengdu-map/places-schools-gate.js */
     /* @include chengdu-map/places-schools-hall.js */
     /* @include chengdu-map/places-schools-wenmiao.js */
     /* @include chengdu-map/places-schools-link.js */
     /* @include chengdu-map/places-schools-street.js */
     /* @include chengdu-map/places-schools-shuhua.js */
     return {sections:schoolSteps,heji,replaced,campusLot:key=>replaces.has(key),campusCount:replaces.size,drawMap,patch,trim,shadeTree,classroomStep,roofShape,tileRoof,fixture,fittedShuttle,basketball,doorman}
   })();
   const wen=(()=>{
     /* @include chengdu-map/places-wen.js */
     /* @include chengdu-map/places-wen-centre.js */
     /* @include chengdu-map/places-wen-bridge.js */
     return {wenLots,wenMap,wenSteps,walkLinks}
   })();
   /* @include chengdu-map/places-mall-space.js */
   const chunxi=(()=>{
     /* @include chengdu-map/places-chunxi.js */
     /* @include chengdu-map/places-chunxi-west.js */
     /* @include chengdu-map/places-chunxi-ifs.js */
     /* @include chengdu-map/places-chunxi-east.js */
     /* @include chengdu-map/places-chunxi-lanes.js */
     return {sections,replaced,drawMap,shader}
   })();
   const uestc=(()=>{
     /* @include chengdu-map/places-campus-uestc.js */
     /* @include chengdu-map/places-campus-uestc-halls.js */
     /* @include chengdu-map/places-campus-uestc-commons.js */
     /* @include chengdu-map/places-campus-uestc-shahe.js */
     /* @include chengdu-map/places-campus-uestc-interiors.js */
     /* @include chengdu-map/places-campus-uestc-dorms.js */
     /* @include chengdu-map/places-campus-uestc-architecture.js */
     /* @include chengdu-map/places-campus-uestc-community.js */
     /* @include chengdu-map/places-campus-uestc-pinxue.js */
     /* @include chengdu-map/places-campus-uestc-woodland.js */
     /* @include chengdu-map/places-campus-uestc-forest.js */
     /* @include chengdu-map/places-campus-uestc-paths.js */
     /* @include chengdu-map/places-campus-uestc-lawn.js */
     /* @include chengdu-map/places-campus-uestc-qingshui.js */
     /* @include chengdu-map/places-campus-uestc-lakes.js */
     /* @include chengdu-map/places-campus-uestc-xuanbang.js */
     /* @include chengdu-map/places-campus-uestc-sports.js */
     /* @include chengdu-map/places-campus-uestc-district.js */
     return {sections,replaced,drawMap,walkLinks,interiors,dormitories,commons,campusTrips}
   })();
   const scu=(()=>{
     /* @include chengdu-map/places-campus-scu.js */
     /* @include chengdu-map/places-campus-scu-wangjiang.js */
     /* @include chengdu-map/places-campus-scu-huaxi.js */
     /* @include chengdu-map/places-campus-scu-jiangan.js */
     return {sections,replaced,drawMap,walkLinks}
   })();
   const ringSites=(()=>{
     /* @include chengdu-map/places-secondring.js */
     /* @include chengdu-map/places-secondring-lanes.js */
     /* @include chengdu-map/places-secondring-station.js */
     /* @include chengdu-map/places-secondring-south.js */
     /* @include chengdu-map/places-secondring-axis.js */
     return {sections,replaced,drawMap}
   })();
   const innerMalls=(()=>{
     /* @include chengdu-map/places-inner-malls.js */
     /* @include chengdu-map/places-inner-malls-facades.js */
     return {sections,replaced,drawMap}
   })();
   const zooPark=(()=>{
     /* @include chengdu-map/places-zoo.js */
     /* @include chengdu-map/places-zoo-habitats.js */
     return {sections,replaced,drawMap,walkLinks}
   })();
   const swufe=(()=>{
     /* @include chengdu-map/places-swufe-cake.js */
     /* @include chengdu-map/places-swufe.js */
     return {sections,replaced,drawMap,walkLinks}
   })();
   const extras=[chunxi,uestc,scu,ringSites,innerMalls,zooPark,swufe];
   function* sections(){
     for(const create of [southAvenue,middleAvenue,centralAvenue,polarCoast,mallCircuit,
        luhuHomes,lakeside,gardenStops,conventionDistrict]){create();yield}
     yield* tianfuSpine();
   }
   return {sections,segment,link,plots,schools,park,wen,estate,extras,uestc}
 })();
 const homes=(()=>{
   /* @include chengdu-map/places-homes.js */
   /* @include chengdu-map/home-architecture.js */
   /* @include chengdu-map/home-interiors.js */
   /* @include chengdu-map/home-plans.js */
   /* @include chengdu-map/home-tv.js */
   /* @include chengdu-map/home-tours.js */
   return {build,config,status,arrival,lift,prompt,interact,tick,watch,showFlat,tour,touring,endTour,renderGuide}
 })();
 function init(){for(const _ of initSteps()){}}
 function* initSteps(streamDetails=false){
   if(sites.length)return;
   recordDetails=streamDetails;
   for(const create of [centralSquare,scienceHall,cityMuseum,shufeng,pandaTower,anshun,
      chongli,phoenixHill,jinsha,musicPark,culturalQuarter]){create();yield}
   yield* Avenue.sections();homes.build();yield;
   yield* Avenue.schools.sections();
   yield* Avenue.park.peoplesPark();
   yield* Avenue.wen.wenSteps();
   for(const area of Avenue.extras)yield* area.sections();
   sealSite();scratch.length=0;recordDetails=false;
   marks.sort((a,b)=>a.id-b.id);
   material=makePlaceMaterial();yield;
   for(const s of sites){
     minX=Math.min(minX,s.x-s.rx);maxX=Math.max(maxX,s.x+s.rx);
     minZ=Math.min(minZ,s.z-s.rz);maxZ=Math.max(maxZ,s.z+s.rz);
     s.base=attach(s.base,s.name);
     const groves=s.uestc?.groves;
     if(groves)for(let j=0;j<groves.length;j++){
       groves[j]=attach(groves[j],'清水河 · 林地');if(j%4===3)yield
     }
     s.detail=detailMesh(s);Avenue.link(s);
     if(streamDetails&&phoneView())SurfacePages.track(s);
     indexContacts(s);yield
   }
   model=target=null;contactReady=true;
 }
 // The first nearby landmark may enter the reflection camera long before
 // it is visible on the road. Queue just its shared material while road
 // geometry is still being indexed. Do not traverse the entire city again.
 function warm(){warmWorld(sites[0].base)}
 // Keep the same broad walls and roof planes in both distant passes.
 function hasOutline(s){return s.h>=34||s.h>=16&&Math.max(s.w,s.d)>75}
 function broadFaces(src,kept){
   const a=src.attributes.position,I=src.index.array,A=V(),B=V(),C=V();
   for(let j=0;j<I.length;j+=3){
     A.fromBufferAttribute(a,I[j]);B.fromBufferAttribute(a,I[j+1]);C.fromBufferAttribute(a,I[j+2]);
     if(Math.max(A.y,B.y,C.y)>5&&B.sub(A).cross(C.sub(A)).lengthSq()>=100)kept.push(I[j],I[j+1],I[j+2])
   }
 }
 function silhouette(s){
   let geo=s.distant;
   if(!geo){
     const src=s.base.geometry,kept=[];
     geo=new T.BufferGeometry();
     for(const k in src.attributes)geo.setAttribute(k,src.attributes[k]);
     broadFaces(src,kept);
     geo.setIndex(kept);geo.boundingSphere=src.boundingSphere
   }
   const m=s.outline=new T.Mesh(geo,s.base.material);m.name=s.name+' · 远景';
   m.matrixAutoUpdate=false;scene.add(m)
 }
 function update(x,z,y=0,managed=false){
   let made=0;
   trimDetails(x,z);
   if(!managed&&phoneView())SurfacePages.needed(x,z,0,Infinity);
   Avenue.schools.classroomStep(x,z,y);
   Avenue.uestc.interiors.show(x,z,y);
   if(material&&typeof inGameTime==='function')material.uniforms.cityHour.value=inGameTime();
   for(const s of sites){
     const d2=(x-s.x)**2+(z-s.z)**2+Math.max(0,y-s.h)**2;
     // Keep the outline on screen until the complete mesh is attached.
     // Crossing a distance threshold can outpace a background decode.
     s.base.visible=d2<s.far*s.far&&(!s.distant||!!s.base.parent);
     if(s.uestc?.groves)for(const m of s.uestc.groves){
       const {center,radius}=m.geometry.boundingSphere;
       m.visible=s.base.visible&&(x-center.x)**2+(z-center.z)**2<(1750+radius)**2
     }
     const far=!s.base.visible&&d2<9070**2&&hasOutline(s);
     if(s.distant&&SurfacePages.changed(s.base))SurfacePages.discardOutline(s);
     if(far&&!s.outline&&made++<2)silhouette(s);
     if(s.outline)s.outline.visible=far;
     if(s.detail){
       s.detail.visible=d2<s.near*s.near;
       // Direct camera shots don't pass through travel or the frame loop.
       if(!managed&&s.detail.visible&&s.pending)buildDetail(s.pending,Infinity)
     }
   }
 }
 function distance(x,z){
   let nearest=Infinity;
   for(const s of sites){
     const a=x-s.x,b=z-s.z;
     const u=Math.abs(a*s.c+b*s.t)-s.w,v=Math.abs(b*s.c-a*s.t)-s.d;
     nearest=Math.min(nearest,Math.max(u,v))
   }
   return nearest
 }
 function reserve(x,z,r=0){
   for(const s of sites){
     // These infill buildings occupy surveyed gaps. Reserving their full
     // block would renumber existing destructible lots in saved worlds.
     if(s.infill){
       // Street trees and lamps use radii <= 9 m. Suppress those on a
       // measured doorway or bridge without changing parcel RNG draws.
       if(s.detailReserve&&r<=9&&Math.abs(x-s.x)<=s.rx+r&&Math.abs(z-s.z)<=s.rz+r&&s.detailReserve(x,z,r))return true;
       continue
     }
     const a=x-s.x,b=z-s.z;
     if(Math.abs(a)>s.rx+r*1.42||Math.abs(b)>s.rz+r*1.42)continue;
     if(Math.abs(a*s.c+b*s.t)<=s.w+r&&Math.abs(b*s.c-a*s.t)<=s.d+r)return true
   }
   if(pathReserved(x,z,r))return true;
   for(const d of marks)if((r<=9||!d.infill)&&Math.abs(x-d.a)<r+8&&Math.abs(z-d.b)<r+8)return true;
   return false
 }
 function pathReserved(x,z,r){
   // Retain the walk to the road when loading a garden after the player
   // has already selected a route from across town.
   for(const p of footpaths){
     if(x<p.l-r||x>p.h+r||z<p.n-r||z>p.s+r)continue;
     const t=Math.max(0,Math.min(1,((x-p.x)*p.dx+(z-p.z)*p.dz)/p.len2));
     if((x-p.x-t*p.dx)**2+(z-p.z-t*p.dz)**2<=(p.r+r)**2)return true
   }
   return false
 }
 function lawnSpace(x,z,r){
   const nearby=contactReady&&r<=contactPad?siteCells.get(contactKey(x,z,256)):sites;
   if(nearby)for(const s of nearby){
     const a=x-s.x,b=z-s.z;
     if(Math.abs(a*s.c+b*s.t)>s.w+r||Math.abs(b*s.c-a*s.t)>s.d+r)continue;
     if(s.avenue!==72||!Avenue.park.parkOutside(x,z,r)&&!Avenue.park.parkLawn(x,z,r+.18))return false
   }
   return !pathReserved(x,z,r)
 }
 // Retain shopfronts along the two driving approaches. Higher buildings
 // can grow again immediately outside the sight wedge. The centre line
 // follows the measured alignment of Tianfu Avenue / Renmin South Road.
 function clearance(x,z,r,h){
   if(h<10||z> -4880||z< -13250||x> -310||x< -1235)return h;
   const a=x+597-.02475*z;
   for(const s of sites){
     if(!s.avenue||s.avenue>=27)continue;
     const d=Math.abs(z-s.z)-s.d-r;
     if(d>483)continue;
     const edge=s.x+597-.02475*s.z;
     if(a*edge<0||Math.abs(a)>Math.abs(edge)+s.w+r)continue;
     const reach=1-(Math.abs(a)-s.w-r)/Math.max(38,Math.abs(edge));
     if(d>Math.min(483,reach*455+18))continue;
     h=Math.min(h,8.81+Math.min(17,s.h*.083)+Math.max(0,d-271)*.041+Math.abs(Math.sin(x+z)) * 2.7)
   }
   return h
 }
 // The broad phase uses fixed bounds only. Store live references in the
 // same order as the original scans, so a broken seat, façade or attached
 // prop becomes passable immediately, without rebuilding a spatial index.
 // Inflate the cells at construction for normal pedestrian and car queries.
 // Larger tools and blast radii deliberately retain the full-width scan.
 const siteCells=new Map(),contactPad=4,emptyContacts=[];
 let contactReady=false;
 function contactKey(x,z,size){return Math.floor(x/size)*8192+Math.floor(z/size)}
 function registerContact(cells,o,size){
   const x0=Math.floor((o.x-o.rx-contactPad)/size),x1=Math.floor((o.x+o.rx+contactPad)/size);
   const z0=Math.floor((o.z-o.rz-contactPad)/size),z1=Math.floor((o.z+o.rz+contactPad)/size);
   for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
     const key=i*8192+j;
     let a=cells.get(key);if(!a){a=[];cells.set(key,a)}
     a.push(o)
   }
 }
 function indexContacts(s){
   registerContact(siteCells,s,256);
   if(s.hit.length<96)return;
   const bins=s.contactCells=new Map();
   for(const o of s.hit)registerContact(bins,o,24)
 }
 // Both avatar and car clearance queries reach here. Physics is independent
 // of mesh visibility, including for a destination selected before a teleport.
 // A cylinder only passes if its full radius and relevant vertical span
 // fit inside the removed material. Ignore a narrow chip under a shoe.
 function remainder(cuts,x,z,r,high,low){
   let top=high;
   for(let i=0;i<cuts.length&&top>low;i++){
     const p=cuts[i],bottom=p.y-p.r;
     if(p.y+p.r<top-1e-6||bottom>=top||Math.abs(x-p.x)+r>p.r||Math.abs(z-p.z)+r>p.r)continue;
     top=bottom;i=-1
   }
   return top
 }
 // Advance through the UNION of gaps, preserving a rear wall or the
 // newly exposed back of a thick solid. The normal belongs to the cut.
 function through(cuts,o,d,lo,hi){
   let axis=-1;
   for(let i=0;i<cuts.length;i++){
     const p=cuts[i],rx=o.x-p.x,ry=o.y-p.y,rz=o.z-p.z;
     if(Math.abs(rx+d.x*lo)>p.r+.00001||Math.abs(ry+d.y*lo)>p.r+.00001||
        Math.abs(rz+d.z*lo)>p.r+.00001)continue;
     const tx=Math.abs(d.x)<1e-10?Infinity:(Math.sign(d.x)*p.r-rx)/d.x;
     const ty=Math.abs(d.y)<1e-10?Infinity:(Math.sign(d.y)*p.r-ry)/d.y;
     const tz=Math.abs(d.z)<1e-10?Infinity:(Math.sign(d.z)*p.r-rz)/d.z;
     const exit=Math.min(tx,ty,tz);
     if(exit<=lo+1e-6)continue;
     if(exit>=hi-.00001)return false;
     lo=exit;axis=tx===exit?0:ty===exit?1:2;i=-1
   }
   return axis===-1?null:{lo,n:V(axis===0?-Math.sign(d.x):0,axis===1?-Math.sign(d.y):0,axis===2?-Math.sign(d.z):0)}
 }
 function contact(x,y,z,r,h,step,obstacle){
   let top=-Infinity;
   if(z-r>maxZ||z+r<minZ||x-r>maxX||x+r<minX)return obstacle?false:top;
   const indexed=contactReady&&r<=contactPad;
   const nearby=indexed?siteCells.get(contactKey(x,z,256)):sites;
   if(!nearby)return obstacle?false:top;
   for(const s of nearby){
     const a=x-s.x,b=z-s.z;
     if(Math.abs(a)>s.rx+r||Math.abs(b)>s.rz+r)continue;
     const u=a*s.c+b*s.t,v=b*s.c-a*s.t;
     let boxes=indexed&&s.contactCells?s.contactCells.get(contactKey(u,v,24))||emptyContacts:s.hit;
     if(s.avenue===83)boxes=Avenue.uestc.interiors.contact(boxes,u,v,y,r,obstacle?h:.48);
     for(const o of boxes){
       if(o.unseated||o.parcel?.down||o.accessory?.dead)continue;
       const holes=o.parcel?.ruptures;
       if(obstacle?(y+step>=o.top||y+h-.04<=o.base):((o.roof||holes?o.base:o.top)>y+.472||o.top<=top))continue;
       const dx=u-o.x,dz=v-o.z;
       if(Math.abs(dx)>o.rx+r||Math.abs(dz)>o.rz+r)continue;
       if(o.round){
         if(o.w===o.d?dx*dx+dz*dz>(o.w+r)**2:(dx/(o.w+r))**2+(dz/(o.d+r))**2>1)continue
       }else{
         const ex=Math.max(0,Math.abs(dx*o.c+dz*o.t)-o.w),ez=Math.max(0,Math.abs(dz*o.c-dx*o.t)-o.d);
         if(ex*ex+ez*ez>r*r)continue
       }
       let high=o.roof?o.roof.height(u,v):o.top;
       if(holes){
         const low=obstacle?Math.max(y+step,o.base):o.base;
         high=remainder(holes,x,z,r,obstacle?Math.min(high,y+h-.04):high,low);
         if(high<=low)continue
       }
       if(obstacle){if(high>y+step)return true}
       else if(high>top&&high<=y+.472)top=high
     }
   }
   return obstacle?false:top
 }
 function blocked(x,y,z,r=.32,h=1.72,step=.39){return contact(x,y,z,r,h,step,true)}
 function floor(x,y,z,r=.29){return contact(x,y,z,r,0,0,false)}
 // Segment AABB first: camera and tool rays in the original neighbourhood
 // stop here. A second slab test skips all shapes of a distant landmark.
 function ray(o,d,limit){
   const X=o.x+d.x*limit,Z=o.z+d.z*limit;
   if(Math.min(o.z,Z)>maxZ||Math.max(o.z,Z)<minZ||Math.min(o.x,X)>maxX||Math.max(o.x,X)<minX)return null;
   let result=null;
   for(const s of sites){
     const a=o.x-s.x,b=o.z-s.z;
     if(Math.abs(a)>s.rx+Math.abs(d.x)*limit||Math.abs(b)>s.rz+Math.abs(d.z)*limit)continue;
     if(Math.abs(a*d.z-b*d.x)>s.rx*Math.abs(d.z)+s.rz*Math.abs(d.x))continue;
     const x=a*s.c+b*s.t,z=b*s.c-a*s.t,dx=d.x*s.c+d.z*s.t,dz=d.z*s.c-d.x*s.t;
     const flat=dx*dx+dz*dz;
     // A short eye or tool ray fits into the same padded cell as feet.
     let boxes=s.hit;
     if(s.avenue===83){
       if(s.contactCells&&limit<=contactPad)boxes=s.contactCells.get(contactKey(x,z,24))||emptyContacts;
       boxes=Avenue.uestc.interiors.ray(boxes,x,z,o.y,dx,dz,d.y,limit)
     }
     for(const q of boxes){
       if(q.unseated||q.parcel?.down||q.accessory?.dead)continue;
       let lo=0,hi=limit,nx=0,ny=0,nz=0;
       if(Math.abs(d.y)<1e-9){
         if(o.y<q.base||o.y>q.top)continue
       }else{
         let t=(q.base-o.y)/d.y,e=(q.top-o.y)/d.y;
         if(t>e){const k=e;e=t;t=k}
         if(t>lo){lo=t;ny=d.y>0?-1:1}
         hi=Math.min(hi,e);if(lo>hi)continue
       }
       const u=x-q.x,v=z-q.z;
       if(q.round){
         // Solve the horizontal ray in the unit-aspect circle. The
         // outward normal uses the inverse transpose of the stretch.
         const k2=(q.w/q.d)**2,L=k2===1?flat:dx*dx+dz*dz*k2;
         const r2=u*u+v*v*k2-q.w*q.w;
         if(L<1e-12){if(r2>0)continue}
         else{
           const h=u*dx+v*dz*k2,disc=h*h-L*r2;
           if(disc<0)continue;
           const k=Math.sqrt(disc),t=(-h-k)/L;
           hi=Math.min(hi,(-h+k)/L);
           if(t>lo){
             const A=u+dx*t,B=(v+dz*t)*k2,f=k2===1?q.w:Math.hypot(A,B)||1;
             lo=t;nx=A/f;nz=B/f;ny=0
           }
         }
       }else{
         for(let j=0;j<2;j++){
           const c=j?-q.t:q.c,t=j?q.c:q.t;
           const p=c*u+t*v,r=c*dx+t*dz,w=j?q.d:q.w;
           if(Math.abs(r)<1e-9){if(Math.abs(p)>w){hi=-1;break}continue}
           const sign=r>0?-1:1,start=(sign*w-p)/r;
           if(start>lo){lo=start;nx=sign*c;nz=sign*t;ny=0}
           hi=Math.min(hi,(-sign*w-p)/r);
           if(hi<lo)break
         }
       }
       if(lo>hi||lo>=limit)continue;
       if(q.roof&&o.y+lo*d.y>=q.roof.height(x+lo*dx,z+lo*dz)-1e-6){
         const tile=q.roof.ray(x,o.y,z,dx,d.y,dz,lo,hi);
         if(!tile)continue;
         [lo,nx,ny,nz]=tile
       }
       let normal=null;
       if(q.parcel?.ruptures){
         const left=through(q.parcel.ruptures,o,d,lo,hi);
         if(left===false)continue;
         if(left){
           lo=left.lo;normal=left.n;
           if(q.roof&&o.y+lo*d.y>q.roof.height(x+lo*dx,z+lo*dz))continue
         }
       }
       if(lo<=.04||lo>=limit)continue;
       limit=lo;
       result={d:lo,p:V(o.x+lo*d.x,o.y+lo*d.y,o.z+lo*d.z),n:normal||V(nx*s.c-nz*s.t,ny,nx*s.t+nz*s.c),o:q.accessory||{...terrainSolid,landmark:true,parcel:q.parcel}}
     }
   }
   return result
 }
 function stats(){
   let base=0,detail=0,visible=0,triangles=0,hit=0;
   for(const s of sites){
     hit+=s.hit.length;
     for(const m of [s.base,s.detail])if(m){
       const n=m===s.detail&&s.pending?s.pending.plan.i.length/3:m.geometry.index.count/3;
       if(m===s.base)base+=n;else detail+=n;
       if(m.visible){visible++;triangles+=n}
     }
   }
   return {locations:marks.length,sites:sites.length,frontages:Avenue.plots.size,hit,base,detail,visible,triangles}
 }
 return {init,initSteps,warm,update,blocked,floor,ray,distance,reserve,marks,sites,footpaths,stats,frontages:Avenue.plots,clearance,homes,
   arrival,pump,approaching,recycle,get queued(){return awaiting.size},
   get retiring(){return retiringDetails.size+SurfacePages.retiring},
   pavingHeight:pavingHeight.at,pavingDecal:pavingHeight.decal,
   schools:Avenue.schools,heji:Avenue.schools.heji,extras:Avenue.extras,parkMap:Avenue.park.parkMap,wenMap:Avenue.wen.wenMap,
   parkLawn:Avenue.park.parkLawn,lawnSpace,coaster:Avenue.park.coaster,
   park:{walkLinks:Avenue.park.walkLinks,teaAccess:Avenue.park.teaAccess,teaDropOff:Avenue.park.teaDropOff},
   wen:{walkLinks:Avenue.wen.walkLinks}}
})();
const ChengduHomes=CDPlaces.homes;
