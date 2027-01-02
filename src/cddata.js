// Database © OpenStreetMap contributors · ODbL 1.0 · openstreetmap.org/copyright
// The CDR1 schema and reproducible extraction steps are in tools/chengdu/.
const CDData=(()=>{
 /* @include chengdu-map/data-v1.js */
 /* @include chengdu-map/south-data.js */
 /* @include chengdu-map/pidu-data.js */
 /* @include chengdu-map/outer-data.js */
 /* @include chengdu-map/wangjiang-water.js */
 /* @include chengdu-map/jiangan-water.js */
 /* @include chengdu-map/xinchuan-water.js */
 /* @include chengdu-map/yixin-water.js */
 /* @include chengdu-map/swun-water.js */
 /* @include chengdu-map/city-crossings.js */
 const roads=[],rivers=[],pidu={roads:[],rivers:[]},outer={roads:[],rivers:[]};
 const kinds=['motorway','trunk','primary','secondary','tertiary','unclassified','residential','service','living_street','pedestrian'];
 const channels=['river','canal','stream'];
 const lon0=104.073,lat0=30.5425,east=95540,north=109600;
 const xy=(lon,lat)=>[(lon-lon0)*east,(lat0-lat)*north];
 const lonlat=(x,z)=>[lon0+x/east,lat0-z/north];
 let pending=null,baseRoads=0,baseRivers=0;
 function unpackedLength(data){
   const tail=atob(data.slice(-8)),p=tail.length-4;
   return (tail.charCodeAt(p)|tail.charCodeAt(p+1)<<8|tail.charCodeAt(p+2)<<16|tail.charCodeAt(p+3)<<24)>>>0
 }
 async function unpack(data,inflate,size,prior,total,output){
   const {roads,rivers}=output;
   const raw=atob(data),zip=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)zip[i]=raw.charCodeAt(i);
   const stream=new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'));
   const buf=inflate?await inflate(stream,size,prior,total):new Uint8Array(await new Response(stream).arrayBuffer());
   let i=4,x=0,z=0;
   function read(){
     let y=0,b,n=0;
     do{b=buf[i++];y|=(b&127)<<n;n+=7}while(b>=128);
     return y
   }
   function delta(){const q=read();return (q>>>1)^-(q&1)}
   function line(hasY){
     const n=read(),pts=new Array(n);
     let y=0;
     for(let p=0;p<n;p++){
       x+=delta();z+=delta();
       if(hasY>0)y+=delta();
       pts[p]=hasY<0?[x/10,z/10,read()/2]:[x/10,z/10,y/200]
     }
     return pts
   }
   if(buf[0]!==67||buf[1]!==68||buf[2]!==82||buf[3]!==49)throw new Error('Unsupported road data');
   const length=read(),names=new TextDecoder().decode(buf.subarray(i,i+length)).split('\0');
   i+=length;
   const nr=read(),nw=read();
   const interactive=typeof StreetStart!=='undefined';
   for(let id=0;id<nr;id++){
     const flags=buf[i++],lane=buf[i++],width=read()/20,name=names[read()];
     roads.push({id:roads.length,name,kind:kinds[flags&15],lanes:lane&127,width,oneway:!!(flags&16),
       bridge:!!(flags&32),tunnel:!!(flags&64),link:!!(flags&128),pts:line(lane&128)});
     if(interactive&&(id&255)===255)await StreetStart.yieldToUI()
   }
   for(let id=0;id<nw;id++){
     const kind=channels[buf[i++]],width=read()/20,name=names[read()];
     rivers.push({id:rivers.length,name,kind,width,pts:line(-1)});
     if(interactive&&(id&31)===31)await StreetStart.yieldToUI()
   }
   if(i!==buf.length)throw new Error('Invalid road data length');
 }
 async function decode(inflate){
   const base=unpackedLength(payload),south=extension?unpackedLength(extension):0;
   const northwest=typeof piduData==='string'?unpackedLength(piduData):0;
   const ring=typeof outerData==='string'?unpackedLength(outerData):0;
   const total=base+south+northwest+ring,old={roads,rivers};
   await unpack(payload,inflate,base,0,total,old);
   baseRoads=roads.length;baseRivers=rivers.length;
   if(typeof fitZongfu==='function')fitZongfu(roads);
   // Apply before junctions, map queries and the collision survey so they
   // all see the same profile. Keep all four original end nodes and IDs.
   for(const id of [17444,17447,21078,21079]){
     const r=roads[id];
     if(r?.bridge)roads[id]=jiuyan.fit(r,r.pts)
   }
   for(const id of [16430,16435]){
     const r=roads[id];
     if(r?.bridge)roads[id]={...r,stoneCrossing:true}
   }
   if(extension)await unpack(extension,inflate,south,base,total,old);
   if(northwest){
     await unpack(piduData,inflate,northwest,base+south,total,pidu);
     if(typeof fitPiduCrossings==='function')fitPiduCrossings(pidu.roads,roads)
   }
   if(ring){
     await unpack(outerData,inflate,ring,base+south+northwest,total,outer);
     fitGuanghua(outer.roads)
   }
   return roads
 }
 function load(inflate){
   if(!pending)pending=decode(inflate);
   return pending
 }
 // Stream crossings and short links between the campus paths.
 // Keep the same support and elevation for tyres, feet and water queries.
 const campusSpans=[
   [40.79,-598.21,34,10.9,Math.PI/4],
   [78.4,-598,34.7,5.63,Math.atan2(-30,36)],
   [425.22,-498.19,26.8,6.74,Math.atan2(-74,24)],
   [-300.7,46.91,26.4,9.74,Math.atan2(10,58)],
   [-434,-725,26.4,11.48,0],
   [-485,-912,24.8,3.76,0]
 ].map(([u,v,w,d,a])=>({u,v,w,d,a,c:Math.cos(a),s:Math.sin(a),top:.152}));
 // Liulin campus is a hand-built inset with a shortened commute.
 // Join the two carriageways to Nanxun Avenue south of the campus,
 // keeping its gates, clock tower and the former lane slots intact.
 function fitGuanghua(list){
   const [east,west,local,cross]=list.slice(16290,16294);
   if(!cross||east.name!=='光华大道二段'||west.name!==east.name)return;
   const p=(x,z)=>[x-14760,z-14910,0];
   const lower=p(-56,137),upper=p(-47.5,118);
   east.pts=[...east.pts.slice(0,2),p(-393,12),p(-286,108),p(-242,132),lower,p(42,171)];
   west.pts=[p(53,118),p(31,118),upper,p(-236,114),p(-274,94),p(-380,-1),...west.pts.slice(-2)];
   local.pts=[local.pts[0],lower];cross.pts=[lower,upper]
 }
 // The west lake boardwalk crosses the shore twice and lands on an
 // island in between. Reuse its centre line in collision and rendering.
 const qBoardwalk=[[-381,-232],[-340,-247],[-302,-281],[-275,-289],[-253,-312],[-228,-312]];
 const qDecks=qBoardwalk.slice(1).map(([x,z],i)=>{
   const [X,Z]=qBoardwalk[i],a=Math.atan2(z-Z,x-X);
   return {u:(X+x)*.5,v:(Z+z)*.5,w:Math.hypot(x-X,z-Z)+.98,d:4.19,a,c:Math.cos(a),s:Math.sin(a),top:.202+(i%2)*.019}
 });
 const allSpans=campusSpans.concat(qDecks);
 function campusTop(x,z,limit=1e4){
   const X=x+14130.8629,Z=z+22637.3328;
   if(Math.abs(X)>1140||Math.abs(Z)>1190||limit<.145)return null;
   const u=X*.807069515574+Z*.590456431103,v=Z*.807069515574-X*.590456431103;
   let top=null;
   for(const o of allSpans){
     const a=u-o.u,b=v-o.v;
     const lot=o.support;
     if(Math.abs(a*o.c+b*o.s)>o.w*.5+.05||Math.abs(b*o.c-a*o.s)>o.d*.5+.05)continue;
     if(o.top>limit+.004||lot?.down||lot?.ruptures?.some(h=>Math.abs(h.x-x)<h.r&&Math.abs(h.z-z)<h.r&&Math.abs(h.y-o.top)<h.r))continue;
     top=Math.max(o.top,top||0)
   }
   return top
 }
 const campusDeck=(x,z)=>campusTop(x,z)!==null;
 // Local X follows the road towards the east bank. Both slow lanes, the
 // stonework and the carriageways share a single crown over the fairway.
 const jiuyan=(()=>{
   const x=1295.24,z=-10957.35,angle=-.639,c=Math.cos(angle),s=Math.sin(angle);
   const top=u=>6.54-.000095*u*u;
   function fit(r,line){
     const walk=r.kind==='pedestrian',side=r.id===17444||r.id===21079?-1:1;
     for(let j=1;j<line.length-1;j++){
       const p=line[j],u=(p[0]-x)*c+(p[1]-z)*s,v=(walk?10.79:3.76)*side;
       const t=Math.max(0,Math.min(1,(Math.abs(u)-55)/27));
       const blend=walk?t:Math.max(0,Math.min(1,(Math.abs(u)-77)/14));
       p[0]+=(x+c*u-s*v-p[0])*(1-blend);
       p[1]+=(z+s*u+c*v-p[1])*(1-blend);
       p[2]+=(top(u)+(walk?.105:0)-p[2])*(1-t)
     }
     return {...r,jiuyan:true,width:walk?6.56:7.52,lanes:walk?0:2}
   }
   return {x,z,angle,top,fit}
 })();
 return {load,roads,rivers,pidu,outer,wangjiangWater,jianganWater,xinchuanWater,yixinWater,swunWater,campusSpans,qBoardwalk,qDecks,campusDeck,campusTop,jiuyan,xy,lonlat,get baseRoads(){return baseRoads},get baseRivers(){return baseRivers}}
})();
