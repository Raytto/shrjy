// Peripheral Chengdu blocks stream in 448 m tiles. Survey addresses include
// a stable suffix for multiple footprints in a 32 m square. Earlier seeded
// jobs must never migrate onto a newly surveyed building in the same square.
const Lots=(()=>{
 const byTile=new Map(),settling=new Set(),LOT=32,MAX=sceneDamage.lotLimit,STEP=8192;
 const key=(x,z)=>'l'+floor(x/LOT)+'.'+floor(z/LOT);
 const tile=(x,z)=>CDRoads.id(floor(x/CDRoads.tileSpan),floor(z/CDRoads.tileSpan));
 const at=k=>typeof k==='string'?CDPlaces.frontages.get(k):CDRoads.tiles.get(k);
 const plot=(j,t)=>t?.custom?t.lots[0]:t?.built&&t.lots.find(b=>b.survey?b.key===j.k:key(b.x,b.z)===j.k);
 const visible=(x,z,r)=>(camera.position.x-x)**2+(camera.position.z-z)**2<r*r;
 function parcel(j){
   const k=j.k[0]==='a'?j.k:tile(j.x,j.z);
   let set=byTile.get(k);
   if(!set)byTile.set(k,set=new Set());
   set.add(j);
   const b=j.k[0]==='a'?at(k)?.lots[0]:null;
   return j.lot={k,limit:b?.limit||MAX,step:b?536870912:STEP,score:0,hits:[],scars:new Map(),deposited:0,started:0,time:0,finished:false,stage:0,loads:null,frame:null,nextDust:0}
 }
 // The renderer splits each raked panel along the lower-left to upper-right
 // diagonal. Project onto these same two triangles, clamping to their real
 // edges when a shot hits a support or a projecting piece of decoration.
 function rakedHit(q,x,y,z){
   const ax=q.w*q.ux,az=q.w*q.uz,sx=q.skewX||0,sz=q.skewZ||0;
   const dx=ax+q.stepX+sx,dy=q.dy+q.h1,dz=az+q.stepZ+sz;
   const dd=dx*dx+dy*dy+dz*dz,pd=x*dx+y*dy+z*dz;
   let best=Infinity,u=0,v=0;
   for(let side=0;side<2;side++){
     const a=side?ax:q.stepX-sx,b=side?q.dy:q.h0,c=side?az:q.stepZ-sz;
     const ss=a*a+b*b+c*c,sd=a*dx+b*dy+c*dz,ps=x*a+y*b+z*c;
     const det=ss*dd-sd*sd;
     // t and k weight the side vertex and the common diagonal end.
     const test=(t,k)=>{
       const d=(x-a*t-dx*k)**2+(y-b*t-dy*k)**2+(z-c*t-dz*k)**2;
       if(d<best){best=d;u=side?t+k:k;v=side?k:t+k}
     };
     if(det>1e-12){
       const t=(ps*dd-pd*sd)/det,k=(pd*ss-ps*sd)/det;
       if(t>=0&&k>=0&&t+k<=1){test(t,k);continue}
     }
     test(clamp(ps/max(ss,1e-12)),0);test(0,clamp(pd/max(dd,1e-12)));
     const f=clamp((pd-ps+ss-sd)/max(1e-12,dd+ss-2*sd));
     test(1-f,f)
   }
   return {d:best,u,v}
 }
 // The 10-bit U and V coordinates address a point on the actual wall
 // or chamfer. They remain valid after a different graphics tier joins.
 function encodeWing(b,p){
   let rank=Infinity,hit=0;
   for(let i=0;i<b.skins.length;i++){
     const q=b.skins[i],dx=p.x-q.x,dz=p.z-q.z;
     if(q.stepX||q.stepZ||q.skewX||q.skewZ){
       const {u,v,d}=rakedHit(q,dx,p.y-q.y,dz);
       if(d<rank){rank=d;hit=i*1048576+round(v*1023)*1024+round(u*1023)}
       continue
     }
     const u=clamp((dx*q.ux+dz*q.uz)/q.w);
     const v=clamp((p.y-q.y-q.dy*u)/mix(q.h0,q.h1,u));
     const d=(dx-u*q.w*q.ux)**2+(dz-u*q.w*q.uz)**2+(p.y-q.y-q.dy*u-v*mix(q.h0,q.h1,u))**2;
     if(d>=rank)continue;
     rank=d;hit=i*1048576+round(v*1023)*1024+round(u*1023)
   }
   return hit
 }
 // Reuse the existing 0..5119 wire range. Allocate wall columns in
 // proportion to perimeter, including the inner walls of an open court.
 function surveyGrid(b){
   const rows=clamp(round(sqrt(4096*b.h/b.perimeter)),4,64);
   return [rows,floor(4096/rows)]
 }
 function wallPosition(b,p,along=0){
   let best=Infinity,result,run=0;
   for(const q of b.outline())for(let i=0;i<q.length;i++){
     const a=q[i],c=q[(i+1)%q.length],dx=c[0]-a[0],dz=c[1]-a[1];
     const width=hypot(dx,dz),u=dx/width,v=dz/width;
     const t=p?clamp((p.x-a[0])*u+(p.z-a[1])*v,0,width):clamp(along-run,0,width);
     const x=a[0]+t*u,z=a[1]+t*v,d=p?(p.x-x)**2+(p.z-z)**2:abs(along-run-t);
     if(d<best){best=d;result={x,z,nx:v,nz:-u,at:run+t}}
     if(!p&&along<=run+width)return result;
     run+=width
   }
   return result
 }
 function encodeSurvey(b,p){
   if(p.y>=b.h-.025){
     const dx=p.x-b.x,dz=p.z-b.z;
     const u=(dx*b.co+dz*b.si)/b.w,v=(dz*b.co-dx*b.si)/b.d;
     return 4096+clamp(floor((u+1)*16),0,31)+32*clamp(floor((v+1)*16),0,31)
   }
   const [rows,cols]=surveyGrid(b);
   const row=clamp(floor(p.y/b.h*rows),0,rows-1);
   return row*cols+min(cols-1,floor(wallPosition(b,p).at/b.perimeter*cols))
 }
 function surveyPoint(b,id){
   if(id>=4096){
     const k=id-4096,u=((k%32+.5)/16-1)*b.w,v=((floor(k/32)+.5)/16-1)*b.d;
     const p={side:4,x:b.x+b.co*u-b.si*v,z:b.z+b.si*u+b.co*v,y:b.h,a:-b.a};
     if(b.rings&&b.distance(p.x,p.z)>0){
       const q=wallPosition(b,p);p.x=q.x-.016*q.nx;p.z=q.z-.016*q.nz
     }
     return p
   }
   const [rows,cols]=surveyGrid(b),row=min(rows-1,floor(id/cols));
   const p=wallPosition(b,null,(id%cols+.5)*b.perimeter/cols);
   return {side:1,x:p.x+p.nx*.047,z:p.z+p.nz*.047,y:(row+.5)*b.h/rows,a:atan2(p.nx,p.nz)}
 }
 function encode(b,p){
   if(b.survey)return encodeSurvey(b,p);
   if(b.skins)return encodeWing(b,p);
   const x=p.x-b.x,z=p.z-b.z,u=(x*b.co+z*b.si)/b.w,v=(z*b.co-x*b.si)/b.d;
   const face=p.y>b.h-.025?4:abs(u)>abs(v)?(u<0?0:1):(v<0?2:3);
   const col=clamp(floor(((face<2?v:u)+1)*8),0,15);
   const row=clamp(floor((face===4?(v+1)*.5:p.y/b.h)*64),0,63);
   return face*1024+row*16+col
 }
 function point(b,id){
   if(b.survey)return surveyPoint(b,id);
   if(b.skins){
     const q=b.skins[floor(id/1048576)],u=(id%1024)/1023,v=(floor(id/1024)%1024)/1023;
     if(q.stepX||q.stepZ||q.skewX||q.skewZ){
       const k=min(u,v),bias=2*k-v;
       return {side:1,x:q.x+q.ux*q.w*u+q.stepX*v+(q.skewX||0)*bias+q.nx*.081,
         y:q.y+q.dy*u+q.h0*v+(q.h1-q.h0)*k,
         z:q.z+q.uz*q.w*u+q.stepZ*v+(q.skewZ||0)*bias+q.nz*.081,a:atan2(q.nx,q.nz)}
     }
     return {side:1,x:q.x+q.ux*q.w*u+q.nx*.081,y:q.y+q.dy*u+mix(q.h0,q.h1,u)*v,
       z:q.z+q.uz*q.w*u+q.nz*.081,a:atan2(q.nx,q.nz)}
   }
   const side=floor(id/1024),u=(id%16+.5)/8-1,v=(floor(id/16)%64+.5)/64;
   let y=side===4?b.h:v*b.h;
   const variation=floor(abs(b.x+b.z))%5;
   let lip=y<.55?.447:y<3.12?.233:y<3.65&&variation<3?.545:y<3.75?.233:y<4.21?.354:.041;
   if(side===4&&abs(u)<.28+variation*.075&&abs(v-.5)<.308)y+=b.office?3.15:1.9;
   if(!b.office&&side>=2&&side<4&&variation<=2&&abs(u)<.24&&y>4.25)lip=.58;
   const X=side<2?(side?1:-1)*(b.w+lip):b.w*u;
   const Z=side===4?(v*2-1)*b.d:side<2?u*b.d:(side===2?-1:1)*(b.d+lip);
   return {side,x:b.x+X*b.co-Z*b.si,y,z:b.z+X*b.si+Z*b.co,a:-b.a+(side<2?HPI:0)}
 }
 // Faceted cavities and hairline cracks use the same panel coordinate on
 // every client. At close range chips settle at the wall's foot as well.
 function scar(b,id,charge){
   const {x,y,z,a,side}=point(b,id),flat=side===4,tilt=flat?HPI:0;
   const k=(.26+.17*abs(sin(id*2.733)))*min(2.31,sqrt(.69+.36*charge));
   const C=cos(a),S=sin(a),sign=(side&1)?1:-1;
   const mark=(batch,u,v,off,w,h,d,roll,col,t=0)=>{
     const n=flat?v:sign*off;
     batch.add(trs(m1,x+k*(C*u+S*n),y+k*(flat?off:v),z+k*(C*n-S*u),w*k,h*k,d*k,a,tilt,roll),col,t)
   };
   mark(loose,0,0,.02,1.67,1.45,.217,-.53,0x484349,-9);
   mark(frag,.037,.04,.11,1.26,1.09,.219,.337,0x242227);
   if(!visible(x,z,74))return;
   const offset=sin(id*5.64)*3;
   for(let i=0;i<6;i++){
     const e=offset+i*2.4,r=.77+sin(id*.23+i*2.41)*.13,c=cos(e),s=sin(e);
     if(i!==3)mark(frag,c*r,s*r,.096,.27,.31+.173*abs(c),.252,e+1.31,i===1?0x675d52:0x988c7f,-9);
     if(i>=4)continue;
     const l=.28+abs(cos(id*1.933+i))*.59;
     mark(dyn,c*(.65+l*.5),s*(.65+l*.5),-.057,l+.06,.067,.177,e,0x342f2d);
     if(i<2){
       const f=e+.62;
       mark(dyn,c*(.65+l)+cos(f)*.143,s*(.65+l)+sin(f)*.143,-.072,.349,.043,.197,f,0x3b3736)
     }
   }
 }
 function settleChips(j,b){
   const v=j.lot;
   while(v.deposited<v.hits.length){
     const {mark,amount,at}=v.hits[v.deposited++],p=Object.assign(point(b,mark),at);
     if(p.side===4)continue;
     const reach=(p.side&1)?.56:-.56;
     const x=p.x+sin(p.a)*reach,z=p.z+cos(p.a)*reach;
     if(!CDRoads.onRoad(x,z,0)){
       const chips=.063*amount;
       Heap.add(j,x,z,0,chips);
       v.chips=(v.chips||0)+chips
     }
   }
 }
 function scratch(p,j){
   if(!visible(p.x,p.z,125))return 0;
   const old=owner,saved=seed;
   owner=j||null;
   try{
     for(let i=0;i<5;i++){
       const a=i*2.26,s=.075+i*.036;
       chip(p.x,p.y+.1,p.z,sin(a)*2.3,1.35+i*.69,cos(a)*2.8,s,
         i%2?0x81796f:0x9aabb1,-9,i%2,1.34,.74,.96,1.8)
     }
     smoke(p.x,p.y,p.z,0,.74,0,1.46,.69,0xb4aea4,.39)
   }finally{seed=saved;owner=old}
   return 0
 }
 function hit(b,p,power,shot=null,ram=false){
   if(!b||b.down||shot?.claimed||RaceProtection.absorb(p,.1))return 0;
   if(typeof SchoolGuard!=='undefined'&&SchoolGuard.target(b,p))return 0;
   if(ram&&!network)return 0;
   const k=b.key??key(b.x,b.z),mark=encode(b,p);
   if(network){
     // Ammunition is consumed by field.shot first. Only the room decides
     // the new cumulative loss, even on the shooter's own screen.
     const m={t:'rubble.lot',k,x:round20(b.x),z:round20(b.z),hit:mark};
     if(ram){
       Online.position(true);
       m.ram=[round20(p.x),round20(p.y),round20(p.z)]
     }
     if(!Shared.send(null,m))return 0;
     if(shot)shot.claimed=true;
     return 1
   }
   const j=site(k,b.x,b.z),v=j.lot||parcel(j);
   if(shot){
     if(v.score>=v.limit)return 0;
     power=sceneDamage.lotPower[shot.gear.k];
     shot.claimed=true
   }
   const score=min(v.limit,v.score+(shot?power:clamp(round(power),1,10)));
   receive(j,{d:[score*v.step+mark],cuts:[[score,round(p.x*50),round(p.y*50),round(p.z*50)]]});return 1
 }
 function blast(p,r,force,shot=null){
   if(!CDRoads.active||shot?.claimed)return 0;
   if(!CDTerrain.plain(p.x,p.z)&&!shot?.parcel)return 0;
   let first=null,gap=Infinity;
   // Prefer the wall actually struck at a shared corner. Only use live
   // collision parcels in range, never a skyline mesh or an unloaded tile.
   function candidate(b){
     const x=p.x-b.x,z=p.z-b.z;
     const d=b.rings?hypot(b.distance(p.x,p.z),max(0,-p.y,p.y-b.h)):
       hypot(max(0,abs(x*b.co+z*b.si)-b.w),max(0,abs(z*b.co-x*b.si)-b.d),max(0,-p.y,p.y-b.h));
     if(d<=r+.035&&(d<gap||b===shot?.parcel)){first=b;gap=b===shot?.parcel?-1:d}
   }
   CDRoads.nearLots(p.x,p.z,min(40,r+1),candidate);
   for(const t of CDPlaces.frontages.values()){
     const b=t.lots[0];
     if(b.down||abs(p.x-b.x)>b.w+b.d+r||abs(p.z-b.z)>b.w+b.d+r)continue;
     candidate(b)
   }
   return first?hit(first,p,max(1,r*.91+force*.24),shot):0
 }
 // Write only this building's private span. Road surfaces, gardens, the
 // plaza, and all other buildings in the same draw call retain their bytes.
 function transform(b,t,phase,shear=false){
   reshape(t.mesh?.geometry,b,b,phase,shear);
   if(t.close)reshape(t.close.geometry,b.near,b,phase,false)
 }
 function reshape(g,span,b,phase,shear){
   if(!g||!span.end||span.end<=span.begin){span.collapse=null;return}
   const a=g.attributes.position;
   let saved=span.collapse;
   if(!saved||saved.id!==g.id){
     if(phase===0)return;
     saved=span.collapse={id:g.id,points:a.array.slice(span.begin,span.end),phase:-1}
   }
   if(saved.phase===phase&&saved.shear===shear)return;
   saved.phase=phase;saved.shear=shear;
   if(phase===0){a.array.set(saved.points,span.begin);span.collapse=null}
   else{
     const q=saved.points,e=a.array,u=phase*phase;
     const tilt=sin(phase*PI)*.071,dy=(b.h+11.28)*u;
     const driftX=sin(b.x+b.z)*tilt,driftZ=cos(2*b.x-b.z)*tilt;
     if(shear&&b.skins&&!saved.mask){
       saved.mask=new Uint8Array(q.length/3);
       for(const f of b.skins){
         const i=(f.offset-span.begin)/3;
         saved.mask.fill(1,i,i+4)
       }
     }
     for(let i=0;i<q.length;i+=3){
       const v=i+span.begin,h=q[i+1],height=h-dy;
       if(height<-.29||phase===1||shear&&(saved.mask?saved.mask[i/3]:i<(b.wallCount||4)*12)){
         e[v]=phase===1?b.x:q[i];e[v+1]=-.29;e[v+2]=phase===1?b.z:q[i+2];continue
       }
       e[v]=q[i]+driftX*h;e[v+2]=q[i+2]+driftZ*h;
       e[v+1]=height-(q[i]-b.x)*driftX-(q[i+2]-b.z)*driftZ
     }
   }
   a.addUpdateRange(span.begin,span.end-span.begin);a.needsUpdate=true;
   if(!phase||phase===1||!saved.nextShade||clock>saved.nextShade){
     saved.nextShade=clock+.116;shadowDirty=reflectDirty=true
   }
 }
 function deposits(j,b){
   const loads=Array.from({length:9},()=>[]);
   let n=(Math.imul(j.ix,312233)+j.iz*775283)>>>0;
   const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
   // Keep the spill within the seeded setback. An adjacent ramp must
   // never acquire a permanent curb as a side effect of loading this tile.
   let rows=ceil(b.w*.96),cols=ceil(b.d*.96);
   if(b.survey&&rows*cols>360){
     // Bound the worst-case packed vertex count on very large warehouses.
     rows=clamp(floor(sqrt(360*rows/cols)),1,360);cols=max(1,floor(360/rows))
   }
   // Break a square outline into a few overlapping slip cones. A narrow
   // skirt retains isolated fragments outside the foot of the main pile.
   const turn=random()*TAU,c=cos(turn),s=sin(turn);
   const lobe=(u,v,w)=>max(0,1-(u*u+v*v)/(w*w))**2;
   for(let i=0;i<rows;i++)for(let k=0;k<cols;k++){
     const u=2*(i+.23+.54*random())/rows-1,v=2*(k+.23+.54*random())/cols-1;
     const x=b.x+u*b.w*b.co-v*b.d*b.si,z=b.z+u*b.w*b.si+v*b.d*b.co;
     if(b.rings&&b.distance(x,z)>0)continue;
     if(b.survey&&!CDRoads.streetSpace(x,z,4.7))continue;
     const a=c*u+s*v,f=c*v-s*u,edge=u*u+v*v;
     const rim=1.03+.105*cos(6*a+3*f)+.097*sin(9*f-5*a);
     if(!b.rings&&(edge>rim+.23*random()||edge>rim&&random()>.24))continue;
     const depth=.019+.23*lobe(a,f,1.13)+1.3*lobe(a-.17,f+.23,.632)
       +.96*lobe(a+.44,f+.04,.52)+.91*lobe(a-.04,f-.48,.53)+.79*lobe(a-.57,f-.21,.37);
     const w=(8+min(42,b.h*.61))*(.36+random()*.98)*depth;
     if(!CDRoads.onRoad(x,z,0))loads[floor(random()*9)].push([x,z,w])
   }
   // Catch tiny or very narrow footprints whose sample fell in a court.
   if(b.survey&&!loads.some(list=>list.length)){
     const [x,z]=b.distance(b.x,b.z)===0?[b.x,b.z]:b.rings[0][0];
     if(!CDRoads.onRoad(x,z,0))loads[0].push([x,z,1])
   }
   // The streamed building is a hollow shell. Integrate its real
   // sheared walls at the same 193 mm thickness, excluding chips already
   // shed. No invisible slab volume and no dependence on the LOD tier.
   const target=max(0,(b.area||4*(b.w+b.d)*b.h)*Shear.thickness-(j.lot.chips||0));
   let weight=0;
   for(const list of loads)for(const item of list)weight+=item[2];
   if(weight)for(const list of loads)for(const item of list)item[2]*=target/weight;
   return loads
 }
 // Each street sees the same sparse lower layer, then the core, then the
 // final cap. Replaying a completed site applies the same sequence at once.
 function bury(j,b,u){
   const v=j.lot,goal=clamp(floor((u-.11)*11.68),0,9);
   if(goal<=v.stage)return;
   if(!v.loads)v.loads=deposits(j,b);
   while(v.stage<goal)for(const [x,z,w] of v.loads[v.stage++])Heap.add(j,x,z,0,w);
   if(goal===9)v.loads=null
 }
 function spray(j,b,u){
   const d=clock;
   const focus=j.lot.focus;
   if(d<j.lot.nextDust||!visible(focus?.x??b.x,focus?.z??b.z,155))return;
   j.lot.nextDust=d+.105;
   const saved=seed,prev=owner;
   owner=j;
   try{
     seed=(round((b.x+b.z)*521)+floor(u*217))>>>0;
     for(let i=0;i<4;i++){
       const a=rr(0,TAU),x=focus?focus.x+5*sin(a):b.x+b.w*sin(a),z=focus?focus.z+5*cos(a):b.z+b.d*cos(a);
       const h=rr(.3,2.25),s=rr(.22,.91);
       smoke(x,h,z,sin(a)*4,rr(.74,3.1),cos(a)*4,rr(6.1,11.6),rr(1.54,2.8),0xb6b0a7,.43,8);
       chip(x,h,z,sin(a)*4.5,rr(1.1,6.25),cos(a)*4.5,s,
         i%2?b.c:0x928477,-9,i%2,1.42,.57,1.14,2.52)
     }
   }finally{owner=prev;seed=saved}
 }
 // Non-owners only draw the transient facade. Do not run the road
 // setback sampler or apportion shell volume on every observer.
 function project(j){
   const v=j.lot,b=plot(j,at(v.k));
   if(!b||network&&!Shared.projects(j))return false;
   settleChips(j,b);
   if(v.down&&v.finished)bury(j,b,1);
   return true
 }
 function hydrate(j,data){
   const v=j.lot;
   v.deposited=v.hits.length;
   v.loads=null;
   if(v.down)v.stage=9;
   else v.chips=data.list.reduce((sum,p)=>sum+p[3]*1e-6,0)
 }
 // Both streamed footprints and custom wings keep the same old address,
 // loss threshold and repair life. Precision is supplemental: a coarse
 // face grid from an older street can still be replayed without a point.
 function openings(b,v){
   const list=[];
   for(const h of v.hits){
     const c=h.at||point(b,h.mark);
     if(!Number.isFinite(c.x+c.y+c.z))continue;
     const glass=b.finish===1||!b.skins&&b.office;
     // A light tool only chips masonry. The distinct stepped cavities
     // overlap for adjacent impacts and open passages on heavier hits.
     const r=(glass?.42:.30)+.205*(h.amount-1);
     list.push({x:c.x,y:c.y,z:c.z,r})
   }
   return list
 }
 function apply(j,t,emit=false){
   const b=plot(j,t),v=j.lot;
   if(!b)return;
   if(!v.frame){
     v.frame={x:b.x,z:b.z,w:2*b.w,d:2*b.d,co:b.co,si:-b.si};
     v.extent=hypot(b.w,b.d);
     if(j.pos)Crew.position(j)
   }
   const solve=!network||Shared.projects(j);
   if(solve)settleChips(j,b);
   if(v.score<v.limit){
     if(v.hits.length&&!b.down)LotCuts.apply(b,t,openings(b,v),emit,j);
     return
   }
   // The collapse pass takes its own unmodified mesh snapshot once.
   // Never bake cut vertices into the source used for a later repair.
   LotCuts.clear(b);
   b.down=true;
   if(!v.time)v.time=clamp(.96+sqrt(b.h/13),1.8,4.8);
   const u=v.finished?1:clamp((clock-v.started)/v.time);
   transform(b,t,u,Shear.update(v,t,b,u));
   if(solve)bury(j,b,u);
   if(u<1){spray(j,b,u);return}
   v.finished=true;settling.delete(j)
 }
 function receive(j,m){
   const v=j.lot||parcel(j),t=at(v.k),b=plot(j,t);
   let fresh=null;
   for(const id of m.d||[]){ 
     const score=floor(id/v.step);
     if(score<=v.score)continue;
     const mark=id%v.step,amount=score-v.score;
     const c=m.cuts?.find(q=>q[0]===score);
     const exact=c?.length===4&&c.every(Number.isSafeInteger)?{x:c[1]/50,y:c[2]/50,z:c[3]/50}:null;
     v.score=score;v.hits.push({mark,amount,at:exact});
     v.scars.set(mark,(v.scars.get(mark)||0)+amount);
     if(!m.initial&&b){
       const p=fresh=exact||point(b,mark);
       scratch(p,j);
       if((!network||m.by===Online.me?.id)&&visible(p.x,p.z,128)){
          const text=score>=v.limit?'楼体失稳':'结构受损 '+round(score/v.limit*100)+'%';
          const color=score>=v.limit?'#ffba6a':'#ffeac6';
          if(labels.includes(v.notice)){
             Object.assign(v.notice,{x:p.x,y:p.y+.33,z:p.z,text,c:color,age:0})
          }else{
             floatLabel(p,text,color,1.02,true);v.notice=labels.at(-1)
          }
       }
     }
   }
   if(v.score>=v.limit&&!v.down){
     CDRoads.vista?.invalidate();
     // From the far side of a long industrial hall the centre may be
     // outside the effects radius even when the impact is at arm's length.
     if(b&&!m.initial&&!visible(j.x,j.z,155))v.focus=v.hits.at(-1).at||point(b,v.hits.at(-1).mark);
     const x=v.focus?.x??j.x,z=v.focus?.z??j.z;
     v.down=true;v.started=clock;v.finished=!!m.initial||!b||!visible(x,z,290);
     if(!v.finished){
       settling.add(j);
       if(typeof CityLife!=='undefined')CityLife.alarmNoise?.(b,'collapse');
       const p=V(x,1,z),gain=clamp(53/(camera.position.distanceTo(p)+15),.12,.95);
       sfx('fall',gain,p);shaking=max(shaking,.21*gain);stats.toppled++
     }
   }
   if(t)apply(j,t,!!fresh&&visible(fresh.x,fresh.z,110))
 }
 function stream(t){
   const set=byTile.get(t.key);
   if(set)for(const j of set){
     j.loading=!!j.cached;
     apply(j,t);
     if(j.cached)Shared.apply(j);
     j.loading=false
   }
 }
 // Distant districts retain only hit IDs, timer and a footprint. Do not
 // keep their physical cells resident across long walks or teleportation.
 function unstream(t){
   const set=byTile.get(t.key);
   if(!set)return;
   for(const j of set){
     const v=j.lot,b=plot(j,t);
     Shear.release(v);LotCuts.clear(b);if(b)b.collapse=null;
     if(v.down){v.finished=true;settling.delete(j)}
     Heap.clear(j);j.queuedInputs=null;v.loads=null;v.stage=v.deposited=v.chips=0
   }
 }
 function tick(){
   for(const j of settling){
     const t=at(j.lot.k);
     if(!t?.built){Shear.release(j.lot);j.lot.finished=true;settling.delete(j)}
     else apply(j,t)
   }
 }
 function draw(){
   if(!byTile.size)return;
   for(const [k,set] of byTile){
     const t=at(k);
     if(!t?.mesh||t.level===1)continue;
     for(const j of set){
        if(j.lot.down||!visible(j.x,j.z,189+(j.lot.extent||0)))continue;
        const b=plot(j,t);
        if(b&&!b.ruptures?.length)for(const [id,n] of j.lot.scars)scar(b,id,n)
     }
   }
 }
 function restore(j){
   const l=j.lot,k=l.k,t=at(k),b=plot(j,t);
   Shear.release(l);LotCuts.clear(b);
   const message=labels.indexOf(l.notice);
   if(message>=0)labels.splice(message,1);
   CDRoads.vista?.invalidate();
   if(b){b.down=false;transform(b,t,0);b.collapse=null}
   settling.delete(j);
   const set=byTile.get(k);set?.delete(j);
   if(!set?.size)byTile.delete(k)
 }
 function reset(){
   for(const j of jobs.values())if(j.lot)restore(j);
   byTile.clear();settling.clear()
 }
 function stats(){
   let affected=0,down=0,bytes=0,loaded=0;
   for(const [k,set] of byTile){
     const t=at(k);
     for(const j of set){
       const b=plot(j,t);
       affected++;if(j.lot.down)down++;if(b)loaded++;
       bytes+=(b?.collapse?.points.byteLength||0)+(b?.near?.collapse?.points.byteLength||0)+(b?.collapse?.mask?.byteLength||0)
     }
   }
   return {affected,down,loaded,bytes,falling:settling.size,...Shear.stats(),...LotCuts.stats()}
 }
 return {hit,blast,stream,unstream,receive,restore,reset,tick,draw,stats,scratch,hydrate,project}
})();
