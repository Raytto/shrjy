// 南湾。公路、码头与外海群岛共用一条水线。登陆区索引保存可破坏的实体引用。
const CoastLife=(()=>{
 const sand=0xf2d593,sun=0xffb439,red=0xee5837,ink=0x183247,navy=0x0b4763,ice=0x91eaf3,
       jade=0x008c97,white=0xfff8e9,steel=0x466879,wood=0xac6636,plank=0xc98c51,foam=0xd8fff6;
 const rng=(a,b=0)=>{let n=Math.imul(a*91|0,1597334677)^Math.imul(b*67|0,3812015801);n=Math.imul(n^n>>>16,2246822519);return((n^n>>>13)>>>0)*2.3283064365386963e-10};
 const tint=[0xf5b845,0x76c9ca,0x2e6798,0xf26747,0xe5e7d5,0x2b837a];
 const stripe=(i)=>tint[abs(i)%tint.length];
 const Y=dz=>seaStart+dz;
 const coastRd=[[-2113,1790],[-1984,1789],[-1844,1774],[-1726,1778],[-1550,1817],[-1350,1819],[-1150,1819],[-625,1819],[-606,1812],[-589,1780],[-570,1766],[-473,1766],[-380,1776],[-184,1794],[50,1794],[172,1780],[305,1780],[435,1796],[540,1800],[639,1804],[793,1785],[923,1781],[1069,1806]];
 const strip=13.6,road=spline(coastRd,4);
 const crossPts=[[-1150,1819,.024],[-1120,1819,.914],[-1043,1819,5.83],[-986,1819,7.36],[-916,1819,7.58],[-737,1819,7.58],[-713,1819,6.721],[-641,1819,.68],[-625,1819,.024]];
 const slip=spline([[-39,1794],[-35,1820],[-19,1831],[17,1831],[33,1819],[39,1794]],2);
 const baypath=[[-418,coast-.18],...bayTimingHairpin,[-483,1839]];
 const paths=[road,slip,baypath,bayTimingTurn],pathW=[strip,10.5,12.4,12.4];
 const isles=[
   [188,282,77,70,6,'白鹭灯塔岛'],[-158,283,85,72,6,'椰风岛'],
   [543,612,126,87,9,'东礁帆船港'],[312,1153,98,118,10,'小蓝洞'],
   [-719,704,156,92,10,'长鲸岛'],[-1287,388,118,86,8,'晚霞沙洲'],
   [-1831,1067,187,132,11,'海崖机场'],[-2230,573,121,104,10,'海松礁'],
   [-862,1310,79,65,9,'双帆岩'],[833,1352,64,67,8,'东海角']
 ];
 const tiles=new Map(),banks=[],beacons=[],wheels=[],rotors=[],seats=[];
 let counts={},lastSea=-111,seaCache=null;
 const hash=(x,z)=>floor(x/14)*8192+floor(z/14);
 function index(o,y){
    const x=o.x,z=o.z,w=o.w*.5,d=o.d*.5;
    const b={x,z,y,w,d,o};
    for(let i=floor((x-w)/14);i<=floor((x+w)/14);i++)for(let j=floor((z-d)/14);j<=floor((z+d)/14);j++){
       let n=i*8192+j,a=tiles.get(n);if(a)a.push(b);else tiles.set(n,[b])
    }
    if(o.type==='pier')banks.push(b);
    return o
 }
 function contact(x,z,limit=1e4){
    let q=tiles.get(hash(x,z)),top=null;if(!q)return null;
    for(let b of q)if(!b.o.dead&&b.y<=limit+.0001&&abs(x-b.x)<=b.w+.0001&&abs(z-b.z)<=b.d+.0001&&(!top||b.y>top.y))top=b;
    return top
 }
 function surface(x,z,limit=1e4){return contact(x,z,limit)?.y??null}
 function land(x,z){return tiles.has(hash(x,z))&&contact(x,z)!==null}
 const own=(base,o)=>{if(base&&o&&base!==o)(base.footRails||(base.footRails=[])).push(o);return o};
 const tie=(x,z,o)=>own(contact(x,z)?.o,o);
 const obj=(t,x,y,z,w,h,d,c,solid=true)=>anchor(null,t,x,y,z,w,h,d,c,0,solid);
 function box(o,x,y,z,w,h,d,c,t=0,a=0,p=0,r=0,B=stat,u=1,v=1){return form(o,x,y,z,w,h,d,c,t,a,p,r,u,v,1,B)}
 function post(o,x,y,z,w,h,c,t=4,d=w){return box(o,x,y,z,w,h,d,c,t,0,0,0,pillars)}
 function beam(o,x,y,z,X,H,Z,w,c,t=4,d=w,B=stat){
   const l=hypot(X-x,Z-z),a=atan2(X-x,Z-z),p=atan2(y-H,l);
   return box(o,(x+X)*.5,(y+H)*.5,(z+Z)*.5,w,d,hypot(l,H-y),c,t,a,p,0,B)
 }
 function flat(o,x,y,z,w,h,d,c,t=0,a=0,u=1,v=1){return box(o,x,y,z,w,h,d,c,t,a,0,0,street,u,v)}
 function solid(t,x,y,z,w,h,d,c,tex=0,a=0,B=stat){
   return piece(null,t,x,y,z,w,h,d,c,tex,0,a,1,1,1,B)
 }
 /* @include city/coast/map-and-signs.js */

 /* @include city/coast/islands.js */
 /* @include city/coast/lighthouse-and-bridge.js */
 /* @include city/coast/harbour.js */
 /* @include city/coast/airfield-and-cliffs.js */
 /* @include city/coast/beach.js */

 /* @include city/coast/night-lights.js */

 function pulse(x,y,z,w,h,d,c,t=7,a=0,p=0,r=0){dyn.add(trs(m1,x,y,z,w,h,d,a,p,r),c,t)}
 function drawBay(){
   const cam=camera.position;
   if(!seaCache){
      // Keep the existing 196×104 vertices. Concentrate rows near the shore and stretch
      // only the off-map margins beyond the far plane so high cameras never see a cut.
      const W=bay.w,D=bay.h,sw=9,sh=10;
      const X=new Float32Array(W),Z=new Float32Array(D),cx=new Float32Array(W),wx=new Float32Array(W);
      for(let i=0;i<W;i++){
         let u=(i-sw)/(W-1-2*sw),x=worldLeft+(east-worldLeft)*clamp(u),s=u<0?-1:u>1?1:0;
         if(s)x+=s*(s<0?worldLeft-CDTerrain.left+4256:CDTerrain.right-east+4256)*((s<0?sw-i:i+1+sw-W)/sw)**2;
         X[i]=x;cx[i]=cos(x*.42)
      }
      for(let j=0;j<D;j++){
         const u=j/(D-1-sh);
         Z[j]=seaStart-.414+(south-seaStart+.414)*(u<=1?(.33*u+.67*u**1.49):1)+(u>1?4180*((j+1+sh-D)/sh)**2:0);
         for(let i=0;i<W;i++){
            const k=i+j*W;
            bay.pos.setXYZ(k,X[i],seaDatum,Z[j]);
            bay.aux.setXYZ(k,3,[.64,.295,.087,.026][j]||.018,j<3?.54:.394)
         }
      }
      bay.aux.needsUpdate=true;seaCache={W,D,X,Z,cx,wx}
   }
   const {W,D,X,Z,cx,wx}=seaCache;
   if(cam.z>seaStart-780||lastSea===-111||abs(sim-lastSea)>.56){
      lastSea=sim;
      let p=bay.pos.array;
      for(let i=0;i<W;i++)wx[i]=sin(X[i]*.32+sim*1.89);
      for(let j=0;j<D;j++){
         let a=.092*cos(Z[j]*.42+sim*1.04),b=.041*sin(Z[j]*.29+sim*1.6);
         for(let i=0,k=(j*W)*3+1;i<W;i++,k+=3)p[k]=seaDatum+a*wx[i]+b*cx[i];
      }
      bay.pos.needsUpdate=true
   }
   if(cam.z<seaStart-1830)return;
   for(let b of beacons){
      if(b.o.dead||abs(cam.x-b.x)>1130||abs(cam.z-b.z)>1120)continue;
      let a=sim*1.87+b.x*.11,v=sin(a),w=cos(a),r=b.w*.292;
      pulse(b.x+r*v,b.y,b.z+r*w,.91,.95,.39,0xfffcdf,7,a);
      if((cam.x-b.x)*v+(cam.z-b.z)*w>.972*hypot(cam.x-b.x,cam.z-b.z)){
         pulse(b.x+r*v,b.y,b.z+r*w,3.8,.158,.3,b.c,7,a);
         pulse(b.x+r*v,b.y,b.z+r*w,.17,3.17,.31,b.c,7,a)
      }
   }
   climbSky(cam)
 }

 function park(){
   // The original avenue furniture is created after this crossing. Retire just
   // its two intruding approach fixtures before the first traffic update.
   for(const [x,z,type] of [[-1858,1774,'pole'],[-497,1760,'tree']]){
      region(x,z,1.28,o=>{if(!o.dead&&!o.b&&o.type===type&&abs(o.x-x)<1&&abs(o.z-z)<1)setHidden(o)})
   }
   const spots=[[4,-385,1844,HPI],[6,-100,1824,-HPI],[5,264,1814,HPI],[7,-1396,1847,PI],[8,151,1806,HPI],[16,32,Y(-15),-HPI],[16,-125,Y(-15),PI],[17,99,1708,-HPI],[15,-20,Y(16),PI],[15,20,Y(16),PI],[15,-364,Y(14),PI],[15,249,Y(14),PI],[15,-1410,Y(14),PI],[15,731,Y(14),PI],
     [16,-158,Y(283),PI],[17,-1771,Y(1067),-HPI]];
   for(const [id,x,z,theta] of spots){
      let y=id===15?seaDatum:surface(x,z)??(abs(z-Y(-15))<1?.252:0);
      if(id===15&&!overWater(x,z))continue;
      if((id>=15?parkedRigs:cars).some(o=>o.invOrigin==='bay'&&abs(o.x-x)<1&&abs(o.z-z)<1))continue;
      parkAt({id,x,y,z,theta},'bay')
   }
 }
 function marinaApron(){
   // Pavement colours are painted in a land-only pass: no obstacles,
   // no invented collision at the transition from CDRoads.
   flat(null,0,.009,Y(-29),460,.014,57,0xa49c8e);
   flat(null,-311,.009,Y(-37),86,.014,72,0xe6b36e);
   for(let j=1;j<paths.length;j++){
     const p=paths[j],w=pathW[j];
     for(let i=1;i<p.length;i++){
       const [x,z]=p[i-1],[u,v]=p[i],X=(x+u)/2,Z=min(seaStart-1,(z+v)*.5+shoreShift);
       const angle=atan2(u-x,v-z),len=hypot(u-x,v-z),c=cos(angle),s=sin(angle);
       const height=j===3?.041:.027;
       flat(null,X,height,Z,w,.016,len+.35,0x49515b,0,angle);
       // Stop the two kerb markings at the actual merge. Keep the
       // original shore access open for a car returning from the water.
       for(const t of [-1,1]){
         const off=t*(w*.5-.4),edge=X+c*off;
         if(j===3&&(i<12||t===1&&i>24&&edge< -412.2))continue;
         const inlet=j===2&&i===1&&t===-1;
         const l=inlet?z-1848.3:len;
         flat(null,edge,height+.017,Z-s*off+(len-l)*.5,.216,.013,l+.33,j>=2?ice:white,4,angle)
       }
       if(j===3&&i>=14&&i%10===4||j===2&&i>=4&&i<=57&&i%12===4){
         for(const sign of [-1,1])for(const d of [0,1.7]){
           const side=sign*.68;
           flat(null,X+c*side-s*d,height+.026,Z-s*side-c*d,.25,.015,2.03,d?ice:0x26ccff,4,angle-sign*.78)
         }
       }
     }
   }
 }
 function build(){for(const _ of buildSteps()){}}
 function* buildSteps(){
    const list=[stat,street,greens,pillars],start=list.map(b=>b.size),n=parts.length;
    tiles.clear();for(let a of [banks,beacons,wheels,rotors,seats])a.length=0;
    for(let i=0;i<isles.length;i++){island(isles[i],i,isles);yield}
    cliffs();yield;
    if(typeof Horizon!=='undefined')Horizon.reefs?.(isles,shoreDistance);yield;
    const stages=[list.map((b,i)=>b.size-start[i])];
    for(let s of [-1,1]){lighthouse(s*104,Y(16),21,.04,s<0?1:0);lighthouse(s*178,Y(206),25,.04,s>0?1:0)}
    scenicRoad();stages.push(list.map((b,i)=>b.size-start[i]));
    yield;port();marinaApron();yield;
    skyline();yield;
    stages.push(list.map((b,i)=>b.size-start[i]));
    beach();yield;accent();yield;cliffMoss();
    counts={stages,forms:list.map((b,i)=>b.size-start[i]),anchors:parts.length-n,bins:tiles.size,beacons:beacons.length};
 }
 return {coastRd,shelf,mask,paint,skin,radar,build,buildSteps,park,land,surface,name,drawBay,report:()=>counts}
})();

