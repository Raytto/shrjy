 // Append after every previously addressable segment, including waterways.
 // Route geometry owns its deck and height, including the two pit approaches.
 function* eastCorridors(){
   let n=0;
   for(const [id,name,kind,lanes,width,flags,pts] of easternWays()){
     const bridge=pts.some(p=>p[2]>.4),tunnel=pts.some(p=>p[2]<-.4);
     connect({id,name,kind,lanes,width,oneway:!!(flags&1),link:!!(flags&2),bridge,tunnel,pts},false);
     if((++n&7)===0)yield
   }
 }
 function eastReserved(x,z,r){
   return x+r>=7880&&x-r<=8178&&z+r>=-11823&&z-r<=-11586||
     x+r>=34132&&x-r<=34893&&z+r>=4835&&z-r<=5850
 }
 function eastReplaced(b){
   if(CDTerrain.mountain(b.x,b.z)||eastReserved(b.x,b.z,0))return true;
   // The measured parcel layer carries an industrial use class. Keep the
   // actual bounds and roof rings, including holes in the larger plants.
   if(b.variant===7&&b.x>9250&&b.x<17700&&b.z> -3020&&b.z<4130&&b.h>=5.1)b.factory=true;
   return false
 }
 function eastSector(x,z,r){
   if(x+r<9200)return false;
   if(x+r>=19744&&x-r<=24544&&z+r>=-2688&&z-r<=1152)return true;
   // Only thin the fallback rectangles beyond the surveyed urban fringe.
   // Measured residential blocks and ground-floor shops are untouched.
   return x<=21460&&z>3900&&x>11300&&
     (Math.imul(floor(x/32),73)+Math.imul(floor(z/32),37)&7)<(z<6200?3:5)
 }
 // Scattered settlements use the same 32 m address lattice as the base
 // city. A tile-local seed leaves the established sampling stream intact.
 function eastLots(t,accept){
   if(t.i<48||!t.lines.length)return;
   const town=t.x>22600&&t.x<25100&&t.z< -9890&&t.z> -12000;
   const interchange=t.x>26500&&t.x<29400&&t.z>2450&&t.z<6000;
   const village=town||interchange;
   const density=town?.74:interchange?.24:.069;
   const rnd=cityRand(Math.imul(t.key,0x4c9b87)^73051);
   for(let i=0;i<14;i++)for(let j=0;j<14;j++){
     if(rnd()>density)continue;
     const x=t.i*448+16+i*32,z=t.j*448+16+j*32;
     if(!CDTerrain.plain(x,z)||eastSector(x,z,17)||eastReserved(x,z,30)||
        places().reserve(x,z,25)||!streetSpace(x,z,16))continue;
     const near=nearest(x,z,null,village?131:118,s=>s.k<=4&&!s.r.link);
     if(!near||near.y<-.12||near.s.k<2&&near.d<48)continue;
     const a=atan2(near.s.si,near.s.co),w=7.4+rnd()*3.1,d=5.8+rnd()*2.7;
     const h=(town?2+floor(rnd()*2):1+floor(rnd()*2))*3.2+.27;
     const palette=town?[0xe3dbc3,0xd7cfbb,0xdeddd4,0xcfc5b1,0xe1d1bc]:palePalette;
     const b={x,z,a,w,d,h,co:cos(a),si:sin(a),c:palette[floor(rnd()*palette.length)],
       factory:true,cottage:true,town,office:false};
     b.face=(near.z-z)*b.co-(near.x-x)*b.si<0?-1:1;
     accept(b,hypot(w,d))
   }
 }
 // RubbleNet needs wall faces first. All roof lights, raised panels and
 // loading doors follow the same building's removable geometry range.
 function eastFactory(g,b,lod){
   const {x,z,w,d,h,a,co,si}=b;
   if(b.cottage){
     box(g,x,0,z,w*2,h,d*2,a,b.c,-2,0x595f61);
     if(lod!==3&&(!b.town||lod<2))return;
     const ridge=b.town?1.17:.61;
     const p=(u,v,t)=>[x+u*co-v*si,h+t,z+u*si+v*co];
     for(const sign of [-1,1]){
       const u=(w+.28)*sign,v=(d+.48)*sign;
       g.quad(p(-u,v,.02),p(u,v,.02),p(u,0,ridge),p(-u,0,ridge),b.town?0x495052:0x545d63);
       g.triangle(p(u,v,.02),p(u,-v,.02),p(u,0,ridge),b.c)
     }
     if(lod!==3)return;
     box(g,x,h+ridge-.02,z,w*2+.84,.13,.28,a,0x434c51);
     if(b.town){
       // Whitewashed infill, timber bands, eaves and a pair of lamps on
       // the street side. Keep all ground-level trim flush to the wall.
       const wood=0x714737,ink=0x403632,slate=0x454e54;
       const edge=(u,y,v,W,H,D,c)=>box(g,x+u*co-v*si,y,z+u*si+v*co,W,H,D,a,c);
       const F=b.face;
       edge(0,2.69,F*(d+.34),2*w+.6,.19,.81,slate);
       edge(0,h-.24,F*(d+.19),2*w+.61,.29,.63,ink);
       for(const sign of [-1,1]){
         edge(sign*(w-.2),0,F*d,.34,h,.14,wood);
         edge(sign*(w+.12),h+ridge,.01,.41,.27,.42,ink);
         edge(sign*2.8,2.31,F*(d+.55),.28,.39,.28,0xb6462a);
         edge(sign*2.8,2.24,F*(d+.55),.23,.08,.23,0xc89644)
       }
       edge(0,.01,F*d,2.76,2.62,.18,ink);
       edge(0,.04,F*(d+.087),2.31,2.37,.06,wood);
       edge(0,.04,F*(d+.124),.073,2.37,.041,0x392e28)
     }
     return
   }
   measuredBlock(g,b,lod);
   if(lod<2||max(w,d)<13)return;
   // A naturally lit assembly shed. Rectangular roofs can carry regular
   // clerestories without spanning a courtyard or an open service lane.
   if(!b.rings&&min(w,d)>6){
     const along=w>d,size=along?w:d,depth=along?d:w;
     const n=min(6,max(2,floor(depth/7))),u=along?-si:co,v=along?co:si;
     for(let i=0;i<n;i++){
       const t=((i+.5)/n-.5)*depth*1.68;
       box(g,x+t*u,h,z+t*v,size*1.76,.18,1.62,along?a:a+HPI,0x677d86,0,0xc3dade)
     }
   }
   if(lod!==3)return;
   const loop=b.outline()[0],front=streetSides(loop).find(f=>f.length>=18);
   let longest=0,p,q;
   if(front){longest=front.length;p=front.a;q=front.b}
   else for(let k=0;k<loop.length;k++){
     const m=loop[k],n=loop[(k+1)%loop.length],l=hypot(n[0]-m[0],n[1]-m[1]);
     if(l>longest){longest=l;p=m;q=n}
   }
   if(longest<18)return;
   const u=(q[0]-p[0])/longest,v=(q[1]-p[1])/longest,angle=atan2(v,u);
   const stripe=[0x1b657d,0x26736e,0xb35439,0x385687][b.seed&3];
   const edge=(s,y,t,W,H,D,c)=>box(g,p[0]+s*u+t*v,y,p[1]+s*v-t*u,W,H,D,angle,c);
   edge(longest*.5,h-.87,.052,longest-.3,.53,.136,stripe);
   const bays=min(8,max(1,floor((longest-5)/12)));
   for(let j=0;j<bays;j++){
     const m=(j+.5)*longest/bays;
     edge(m,.035,.036,4.54,3.77,.12,0x404f58);
     edge(m,.12,.117,4.16,3.43,.08,0x89969e);
     edge(m,2.41,.175,4.18,.37,.079,0x354f55);
     edge(m,3.81,.42,5.03,.16,1.04,stripe);
     for(const side of [-1,1])edge(m+side*2.25,.045,.146,.19,1.23,.15,0xe2ac3e)
   }
 }
 // Archive keys stay immutable. A move changes only the centre and the
 // outline translation; the wall, room and damage identities still refer
 // to the same facade. [key, x, z, door wall, collision search radius].
 const foothillStores=[
   ["l620.-33.60",21118,-3037,0,16],["l621.-10.00",21148,-3038,0,10],
   ["l649.-33.5q",21182,-3043,3,21],["l652.-32.4s",21217,-3041,2,11],
   ["l653.-31.13",21245,-3040,1,11],["l621.-78.1f",21273,-3041,2,11],
   ["l622.-77.0z",21304,-3046,2,16],["l647.-74.0a",21335,-3039,1,9],
   ["l655.5.6m",21357,-3038,2,8],["l622.-28.24",21112,-3000,3,10],
   ["l619.-34.2f",21136,-3002,2,10],["l622.-29.72",21158,-3003,0,9],
   ["l644.-26.4y",21181,-2998,0,11],["l650.-18.62",21207,-3001,0,10],
   ["l624.-75.0f",21266,-2980,0,47],["l648.32.29",21326,-2997,3,13]
 ];
 const foothillIndex=new Map(foothillStores.map(a=>[a[0],a]));
 function eastStoreAddress(key){
   const a=foothillIndex.get(key);
   return a?[a[1],a[2],a[4]]:null
 }
 function eastStoreRows(){
   const t=tile(21236,-3020);
   const row=[t.i,t.j,1,0,0,''];
   row.moved=true;
   // Prefer a synthetic row over eager decoding at join. Map-only
   // previews use this same row without creating a destructible block.
   if(t.footprints)throw Error('Occupied foothill parcel tile');
   t.footprints=row;t.replaced=1
 }
 function eastMovedIn(row,accept){
   const sources=new Set();
   for(const [key] of foothillStores){
     const [u,v]=key.slice(1).split('.');
     sources.add(surveyedCells.get(id(floor(+u/14),floor(+v/14))))
   }
   for(const source of sources)Survey.decode(source,b=>{
     const a=foothillIndex.get(b.key);
     if(!a)return;
     const [,x,z,i]=a,dx=x-b.x,dz=z-b.z;
     b.relocated={x:b.x,z:b.z,i};b.x=x;b.z=z;
     if(b.rings)for(const loop of b.rings)for(const p of loop){p[0]+=dx;p[1]+=dz}
     accept(b)
   },true)
 }
