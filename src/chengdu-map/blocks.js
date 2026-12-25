 // Within the survey boundary, every footprint comes from the packed
 // outlines. Preserve the previous seeded 32 m lots outside that region,
 // including their RNG sequence on partially covered boundary tiles.
 const blocks=new Set();
 const glassPalette=[0x8c9ea6,0xbab7ac,0x9aaab5,0x959c99,0x8ea1a9,0xbcbfbe];
 const palePalette=[0xe1d2b9,0xdac6b2,0xefdcc5,0xc7bca9,0xbcb3a6,0xc8c4bd,0xc9b4a0];
 function cityRand(seed){
   let q=seed|0;
   return ()=>{q=Math.imul(q,1664525)+1013904223|0;return (q>>>0)/4294967296}
 }
 // Protect both the framing ray and the lower foreground of a sweeping
 // postcard. Shorter residential buildings still fill the buffer naturally.
 function sightline(x,z,r,h){
   for(const m of places().marks){
     const [u,v,eye,X,Z,target]=m.shot;
     const dx=X-u,dz=Z-v,length=hypot(dx,dz);
     if(!length||abs(x-u)>length+r+85||abs(z-v)>length+r+85)continue;
     const t=((x-u)*dx+(z-v)*dz)/(length*length);
     if(t<-.12||t>.97)continue;
     const off=abs((x-u)*dz-(z-v)*dx)/length;
     if(off>r+13+63*t)continue;
     h=min(h,mix(eye,target,t)-29)
   }
   return places().clearance?.(x,z,r,h)??h
 }
 function lots(t){
   if(!t||t.built)return;
   t.built=true;blocks.add(t);
   if(t.footprints)Survey.decode(t.footprints,b=>{
     b.rx=abs(b.w*b.co)+abs(b.d*b.si)+4;
     b.rz=abs(b.d*b.co)+abs(b.w*b.si)+4;
     t.lots.push(b);
     visit(b.x,b.z,b.rx,b.rz,q=>cellList(q,'lots').push(b))
   });
   if(t.replaced!==1)seedLots(t,(b,radius)=>{
     t.lots.push(b);
     visit(b.x,b.z,radius+4,radius+4,q=>cellList(q,'lots').push(b))
   });
   RubbleNet.stream(t)
 }
 // Keep the deterministic fallback sampler free of geometry, networking and
 // grid registrations so the city atlas can project unvisited outskirts.
 function seedLots(t,accept){
   const rnd=cityRand(Math.imul(t.key,0x82ba33)^843544);
   const focus=hypot(t.x+570,t.z+12410);
   const south=t.z>2070&&t.z<16640&&abs(t.x+136)<2670;
   const outerEast=t.x>1260&&t.x<12800&&t.z> -2630&&t.z<4350;
   const core=clamp(1.12-focus/20900,.32,1);
   const density=max(core,south?.76-.41*abs(t.x+136)/2670:outerEast?.63-.26*t.x/12800:0);
   const size=32,limit=tileSpan/size;
   const style=rnd();
   for(let i=0;i<limit;i++)for(let j=0;j<limit;j++){
     const x=t.i*tileSpan+(i+.5)*size+(rnd()-.5)*4,z=t.j*tileSpan+(j+.5)*size+(rnd()-.5)*4;
     const radius=10+rnd()*4;
     // Protect the entire cloverleaf and its sight lines, including the
     // inner lawns beyond the verge buffer. Avoid the multi-level islands.
     if(abs(x+738)/344+abs(z+6280)/265<1.07||abs(x-3321)<168&&abs(z+11309)<152||
        abs(x+3497)<195&&abs(z+16355)<195||abs(x+5150)<156&&abs(z+14275)<160)continue;
     if(!CDTerrain.plain(x,z)||x>21460||abs(x)<185&&abs(z+4880)<260||SouthLakes.near(x,z,radius+34)||places().reserve(x,z,radius+20))continue;
     if((south||outerEast)&&gardens.some(p=>((x-p[0])/(p[2]+radius))**2+((z-p[1])/(p[3]+radius))**2<1))continue;
     if(typeof MetroMap!=='undefined'&&MetroMap.reserved?.(x,z,radius+4))continue;
     // Avoid placing at a visual seam inside the detailed park or in the
     // uncharted strip on either side of the eastern approach.
     if(occupied(x,z,radius)||x>west-29&&x<east+29&&z>north-29&&z<coast+29)continue;
     const near=nearest(x,z,null,90+64*density);
     if(!near)continue;
     const s=near.s;
     if(near.d<s.half+radius+2.72||s.k===0&&near.d<42||s.r.link&&near.d<56)continue;
     let reserved=false;
     for(let a=floor((x-radius-5)/step);a<=floor((x+radius+5)/step)&&!reserved;a++)
      for(let b=floor((z-radius-5)/step);b<=floor((z+radius+5)/step);b++){
        const q=fine.get(id(a,b));if(!q)continue;
        if(q.ways.some(o=>nearCurve(o,x,z,radius+(o.k<=1?7:3.13)))||q.water.some(o=>nearCurve(o,x,z,radius+7))){
          reserved=true;break
        }
      }
     if(reserved||rnd()>.69*density+.19)continue;
     let a=atan2(s.si,s.co);
     if(near.d>67)a=round(a/1.5708)*1.5708+style*.14;
     let w=radius*(.64+rnd()*.13),d=sqrt(radius*radius-w*w);
     const office=rnd()<.27&&density>.46&&s.k<=4;
     const high=office?floor(10+rnd()**2*26):floor(3+pow(rnd(),2)*(7+density*13));
     const storey=office?3.85:3.14;
     const h=floor(sightline(x,z,radius,high*storey+.4)/storey)*storey+.4;
     const colors=office?glassPalette:palePalette;
     const b={x,z,w,d,a,co:cos(a),si:sin(a),office,h,c:colors[floor(rnd()*colors.length)]};
     if(h<8)continue;
     const k=i*limit+j;
     if(t.replaced&&(t.replaced.charCodeAt(k>>3)&(1<<(k&7))))continue;
     // Reserve the new district after sampling the existing parcel. This
     // keeps addresses and the rest of the tile's RNG sequence unchanged.
     if(typeof eastSector==='function'&&eastSector(x,z,radius))continue;
     // Match the legacy cell only after consuming its original RNG draws.
     const address='l'+(t.i*limit+i)+'.'+(t.j*limit+j);
     if(typeof CDPlaces!=='undefined'&&CDPlaces.extras?.some(site=>site.replaced(address,b)))continue;
     accept(b,radius)
   }
   if(typeof eastLots==='function')eastLots(t,accept)
 }
 function freeLots(t){
   if(!t.built)return;
   RubbleNet.unstream(t);
   for(const b of t.lots)visit(b.x,b.z,b.rx??hypot(b.w,b.d)+4,b.rz??hypot(b.w,b.d)+4,q=>{
      const i=q.lots.indexOf(b);if(i>=0)q.lots.splice(i,1)
   });
   if(t.footprints)ownerEpoch++;
   blocks.delete(t);t.built=false;t.lots.length=0
 }
 function ensureLots(x,z){
   if(!ready||!CDTerrain.plain(x,z))return;
   const t=tiles.get(id(floor(x/tileSpan),floor(z/tileSpan)));
   if(t&&!t.built)lots(t);
   ensureOwners(t)
 }
 // Read-only broad phase: never generate or pin a tile just for blast FX.
 function nearLots(x,z,r,fn){
   if(!ready)return;
   const seen=new Set();
   for(let i=floor((x-r)/step);i<=floor((x+r)/step);i++)
    for(let j=floor((z-r)/step);j<=floor((z+r)/step);j++){
      const q=fine.get(id(i,j));if(!q)continue;
      for(const b of q.lots)if(!b.down&&!seen.has(b)){seen.add(b);fn(b)}
    }
 }
 // The active circuits own their reservations, including the new paddock.
 // The former pit and loop in the south are available to the street again.
 function occupied(x,z,r=0,verge=false){
   if(x> -2180-r&&x<1100+r&&z>18630-r)return true;
   if(typeof eastReserved==='function'&&eastReserved(x,z,r,verge))return true;
   if(verge)return false;
   // The memorial's hillside and entrance avenue stay free of towers.
   return x>4320-r&&x<4656+r&&z> -1452-r&&z< -950+r
 }
 function overlapsLot(b,x,z,r){
   const dx=x-b.x,dz=z-b.z;
   const u=abs(dx*b.co+dz*b.si)-b.w,v=abs(dz*b.co-dx*b.si)-b.d;
   if(u>r||v>r)return false;
   if(!b.survey)return true;
   if(b.rings)return b.distance(x,z)<=r;
   return max(0,u)**2+max(0,v)**2<=r*r
 }
 function lotHit(q,x,y,z,r,h,step,reserve=false,detail=false){
   if(y+h<.04)return false;
   for(const b of q.lots){
     if(!reserve&&b.down||y+step>=b.h)continue;
     if(!reserve&&y+step<.923){
       const fence=OldCourts.heightAt(b,x,z,r);
       if(fence&&y+step<fence)return true
     }
     if(!overlapsLot(b,x,z,r))continue;
     if(reserve)return true;
     if(b.ruptures?.length&&y+step>=b.h-.15&&LotRupture.hole(b,x,b.h,z))continue;
     if(OldShops.clear(b,x,y,z,r,h)||WalkUpPlan.clear(b,x,y,z,r,h,step))continue;
     if(b.ruptures?.length&&Infill.clear(b,x,y,z,r,h,step))continue;
     // An empty shell has only the ground beneath the actual notch.
     // Keep its other faces solid, even when the roof has been punctured.
     if(b.ruptures?.length&&y>=-.29&&y<.47&&LotRupture.span(b,x,z,r,y+.01,y+h-.01))continue;
     return detail?{terrain:true,solid:true,parcel:b,type:'wall'}:true
   }
   return false
 }
 function lotFloor(x,y,z,r){
   if(y<-.3||!ready)return -Infinity;
   if(y>=1.5)ensureLots(x,z);
   const q=fine.get(cell(x,z));if(!q)return -Infinity;
   let result=-Infinity;
   for(const b of q.lots){
     if(b.down)continue;
     if(y<2){
       const fence=OldCourts.heightAt(b,x,z,r);
       if(fence&&fence<=y+.47)result=max(fence,result)
     }
     if(!overlapsLot(b,x,z,r))continue;
     if(y+.47>=b.h)result=max(b.ruptures?.length?LotRupture.roof(b,x,z,r):b.h,result);
     else{
       if(WalkUpPlan.home(b))result=max(result,WalkUpPlan.floorAt(b,x,y,z,r));
       if(b.ruptures?.length)result=max(result,Infill.floorAt(b,x,y,z,r??.29))
     }
   }
   return result
 }
 function lotRay(b,o,d,limit){
   if(b.down)return null;
   const fence=OldCourts.ray(b,o,d,limit);
   return shellRay(b,o,d,fence?.d??limit)||fence
 }
 function shellRay(b,o,d,limit){
   if(b.ruptures?.length)return LotRupture.trace(b,o,d,limit);
   const hit=b.rings?ringHit(b,o,d,limit):boxRay(b,o,d,limit);
   const interior=WalkUpPlan.ray(b,o,d,limit,hit);
   if(interior!==undefined)return interior;
   if((!hit||hit.p.y>2.81)&&(o.y>2.81||!overlapsLot(b,o.x,o.z,.045)))return hit;
   return OldShops.ray(b,o,d,limit,hit)
 }
 function boxRay(b,o,d,limit){
   const dx=o.x-b.x,dz=o.z-b.z;
   let near=0,far=limit,n=null;
   for(const [p,v,l,h,X,Y,Z] of [
     [dx*b.co+dz*b.si,d.x*b.co+d.z*b.si,-b.w,b.w,b.co,0,b.si],
     [dz*b.co-dx*b.si,d.z*b.co-d.x*b.si,-b.d,b.d,-b.si,0,b.co],
     [o.y,d.y,0,b.h,0,1,0]]){
     if(abs(v)<1e-8){if(p<l||p>h)return null;continue}
     const f=((v>0?l:h)-p)/v,g=((v>0?h:l)-p)/v;
     if(f>near){near=f;n=V(X,Y,Z).multiplyScalar(v>0?-1:1)}
     far=min(far,g);if(far<near)return null
   }
   if(near<=.04||near>=limit)return null;
   return {p:o.clone().addScaledVector(d,near),d:near,n,
     o:{type:'wall',parcel:b,solid:true,dead:false,draw:[],x:b.x,y:b.h*.5,z:b.z,w:b.w*2,h:b.h,d:b.d*2,color:b.c}}
 }
 function courtyard(g,b){
   const {x,z,w,d,a,co,si,office}=b;
   const U=min(14.6,w+(office?5.85:4.95)),V=min(14.6,d+4.76);
   const P=(u,v)=>[x+u*co-v*si,.018,z+u*si+v*co];
   g.quad(P(-U,-V),P(U,-V),P(U,V),P(-U,V),office?0xb2afa4:0xaaa493,-10,U*2,V*2)
 }
 function forest(g,t,lod){
   for(const b of t.lots){
     const {x,z,w,d,h,c,a,office}=b;
     b.begin=b.end=0;
     if(lod===1&&h<(b.campusView?6.1:b.pidu?10:24))continue;
     if(b.factory&&typeof eastFactory==='function'){
       b.begin=g.xyz.length;eastFactory(g,b,lod);b.end=g.xyz.length;continue
     }
     if(b.survey){
       b.begin=g.xyz.length;
       measuredBlock(g,b,lod);
       b.end=g.xyz.length;
       continue
     }
     if(lod>1&&!OldCourts.pave(g,b,null,lod))courtyard(g,b);
     b.begin=g.xyz.length;
     const wallIndex=g.index.length,home=OldHomes.select(b),loop=home&&OldHomes.seedWalls(g,b,home);
     if(!home)box(g,x,0,z,w*2,h,d*2,a,c,office?-1:-2,office?0x8a9698:0x908e86);
     if(lod===1){b.end=g.xyz.length;continue}
     const variation=floor(abs(x+z))%5;
     box(g,x,h,z,w*(.56+variation*.15),office?3.15:1.9,d*1.23,a,0x969690,0,0xaaa8a1);
     if(lod===2){b.end=g.xyz.length;continue}
     const fronts=home&&streetSides(loop),shop=home&&OldShops.frontage(b,home,fronts);
     if(!office)b.walkWall=wallIndex;
     if(home)OldHomes.draw(g,b,home,loop,fronts,'shell');
     if(shop?.open)OldShops.room(g,b,shop,wallIndex);
     if(office&&variation%2===0){
       const W=w*1.36,D=d*1.67,capHeight=h*.17;
       box(g,x-1.02*b.si,h-capHeight,z+1.02*b.co,W+.4,capHeight+1.24,D+.24,a,0x8599a5,-1,0xb5bcbc);
       box(g,x,h+1.23,z,W+.44,.34,D+.4,a,0xe5dbb7,-3);
       const pos=w*.5;
       for(const side of [-1,1]){
         const u=side*pos;
         box(g,x+u*b.co,h*.48,z+u*b.si,.37,h*.52,d*2+.24,a,0xd8c8a9)
       }
     }else if(!office&&variation<=2){
       // Keep the two original rooftop caps. The walk-up's projecting
       // balconies replace only the old pillars below the roof line.
       for(const sign of [-1,1]){
         const tip=(d-.57)*sign;
         box(g,x-tip*b.si,home?h:4.25,z+tip*b.co,w*.48,home?.42:h-3.83,2.23,a,0x998b79,home?0:-2,0xbcad96)
       }
     }
     if(!office&&variation===4){
       const Y=h-.09;
       box(g,x,Y,z,w*2+.95,.46,d*2+.95,a,0x83664f,0,0xa06b51)
     }
     if(!shop){
       if(!office)b.walkSkirt=g.index.length;
       box(g,x,.016,z,w*2+.83,.49,d*2+.83,a,0xb4afa6);
       box(g,x,.55,z,w*2+.4,3.2,d*2+.4,a,0x677475,-1)
     }
     if(!office)b.walkBand=g.index.length;
     box(g,x,3.75,z,w*2+.63,.45,d*2+.63,a,0xaaa49d);
     if(variation<3){
       const color=office?0x356b80:[0xa64033,0xd59536,0x3a776e][variation];
       box(g,x,3.12,z,w*2+1.02,.53,d*2+1.02,a,color,-3)
     }
     if(office&&h>72){
       box(g,x,h+3.15,z,.34,6.13,.34,a,0x93979a);
       box(g,x,h+9.3,z,.46,.64,.46,a,0xff4e36,-3)
     }
     b.end=g.xyz.length;
   }
 }
 // Five palettes across species, three reusable crown hulls. The
 // widest bulge sits below the sunlit upper ring and above truck clearance.
 const streetLeaves=[
   [0x214635,0x326549,0x43794f,0x709644],
   [0x284d36,0x40723c,0x588844,0x80a54c],
   [0x244938,0x386549,0x467a52,0x588d53],
   [0x36552c,0x547a35,0x79953f,0x9db74d],
   [0x775e27,0xa67f25,0xcfa239,0xe9c851]
 ];
 // The lane survey packs two 1/8 m offsets into a 24-bit integer. Walkable
 // space is checked against the live carriageway and the building catalogue.
 // At least 2.32 m to the kerb leaves a clear 1.5 m band beside the trunk.
 function laneTrees(t,visit){
   if(!t.shade)return;
   const a=atob(t.shade),rnd=cityRand(t.key^18357);
   for(let j=0;j<a.length;j+=3){
     const u=a.charCodeAt(j)+256*a.charCodeAt(j+1)+65536*a.charCodeAt(j+2);
     const x=t.i*tileSpan+floor(u/3584)/8,z=t.j*tileSpan+(u%3584)/8;
     const h=rnd(),w=rnd(),v=rnd(),q=fine.get(cell(x,z));
     if(!q||!streetSpace(x,z,1.6)||lotHit(q,x,0,z,2,2,.4,true))continue;
     visit(x,z,h,w,v)
   }
 }
 function streetOak(g,x,z,size,width,pick,detail,small=false){
   // Keep the two roadside workshop plots clear even when this city
   // tile is first loaded before the street session delivers the sites.
   // This is after the deterministic seed draw and spacing reservation.
   if(abs(x+3671)<5.9&&abs(z+6021.32)<6.1||abs(x-4150)<5.3&&abs(z+5002.84)<5.8)return;
   const tint=pick>.936?4:floor(pick*4.27),tone=streetLeaves[tint],shape=tint===4?2:tint%2;
   const y=small?4.4+size*1.18:5.98+size*1.94;
   const r=(small?1.51+width*.51:2.98+width*1.18)*(shape===2?.726:1);
   const first=g.index.length,w=small?.216+.062*width:.356+.074*width;
   const lower=y-r*.653,rise=r*(shape===2?1.81:shape===1?1.28:1.06);
   const summit=[x-r*.13,y+rise,z+r*.08],heel=[x,lower,z];
   if(!detail){
     // Keep the same height and spread at the near/mid boundary. The
     // lightweight crossed stem and eight crown facets cost twelve triangles.
     g.quad([x-w*.5,0,z],[x+w*.5,0,z],[x+w*.5,y,z],[x-w*.5,y,z],0x654e36,-21);
     g.quad([x,0,z-w*.5],[x,0,z+w*.5],[x,y,z+w*.5],[x,y,z-w*.5],0x654e36,-21);
     const offset=g.index.length-first;
     const belt=[[x-r,y,z],[x,y,z-r],[x+r,y,z],[x,y,z+r]];
     for(let i=0;i<4;i++){
        const p=belt[i],q=belt[(i+1)%4];
        g.triangle(p,q,heel,tone[0],-20);g.triangle(p,summit,q,tone[2],-20)
     }
     CityProps.tag(g,first,'tree',x,0,z,w,y,tone[2],CityProps.crown(x,(y+rise+lower)*.5,z,r,y+rise-lower,tone[2],6+shape,offset));
     return
   }
   box(g,x,0,z,w,y,w,0,0x74523a,-21);
   CityProps.limbs(x,y,z,r,shape,(cx,cy,cz,w,h,a,roll)=>{
     const mx=cos(a),mz=-sin(a),dx=-sin(roll)*h*.5,dy=cos(roll)*h*.5;
     const lo=[cx-dx*mx,cy-dy,cz-dx*mz],hi=[cx+dx*mx,cy+dy,cz+dx*mz];
     for(const [u,v] of [[w*.5,0],[0,w*.5]]){
       const p=([x,y,z],s)=>[x+u*s,y,z+v*s];
       g.quad(p(lo,1),p(lo,-1),p(hi,-1),p(hi,1),0x664a36,-21)
     }
   });
   const offset=g.index.length-first,n=6,splay=shape===0?.77:shape===1?.63:.521;
   const skirt=[],upper=[],rim=[];
   for(let i=0;i<n;i++){
     const a=i*TAU/n+shape*.67,u=cos(a)*r,v=sin(a)*r;
     rim.push([x+u*.664,y-r*(i%2?.452:.377),z+v*.664]);
     skirt.push([x+u,y+(i%2?.078:-.052)*r,z+v]);
     upper.push([x+u*splay-r*.051,y+rise*(i%2?.681:.734),z+v*splay])
   }
   for(let i=0;i<n;i++){
     const j=(i+1)%n;
     g.triangle(rim[i],rim[j],heel,tone[0],-20);
     g.quad(rim[i],skirt[i],skirt[j],rim[j],tone[i%2],-20);
     g.quad(skirt[i],upper[i],upper[j],skirt[j],tone[1+i%2],-20);
     g.triangle(upper[i],summit,upper[j],tone[3],-20)
   }
   CityProps.tag(g,first,'tree',x,0,z,w,y,tone[2],CityProps.crown(x,(y+rise+lower)*.5,z,r,y+rise-lower,tone[2],3+shape,offset))
 }
 // Trunks and crowns share one address without adding individual meshes.
 function* trees(g,t,detail){
   const rnd=cityRand(t.key^75311),extra=cityRand(t.key^48119);
   // Two surveyed segments can place their end trees on the same spot.
   // Reserve space before drawing either kerb, including existing park trees.
   const used=new Set(),key=(i,j)=>i*65536+j;
   for(const o of g.props||[])if(o.type==='tree')used.add(key(floor(o.x/3.2),floor(o.z/3.2)));
   function plant(s,j,sign,rng){
     const [x,,z]=strip(s,j,sign*(s.half+3.87+rng()),0);
     const q=fine.get(cell(x,z));
     if(!q||occupied(x,z,4,true)||q.ways.some(o=>o!==s&&nearCurve(o,x,z,2.8))||places().reserve(x,z,4)||water(x,z)||lotHit(q,x,0,z,1,2,.4,true))return;
     // Consume the same seed sequence even when an old location is crowded.
     const h=rng(),b=rng(),c=rng(),i=floor(x/3.2),k=floor(z/3.2);
     if(typeof MetroMap!=='undefined'&&MetroMap.reserved?.(x,z,1.2,true))return;
     for(let u=i-1;u<=i+1;u++)for(let v=k-1;v<=k+1;v++)if(used.has(key(u,v)))return;
     // Embedded roads can enter mature groves. Keep the original tree
     // footprint reserved even if it was just cut down by a player.
     if(!CDTerrain.plain(x,z)&&typeof grid!=='undefined'){
       for(let u=floor((x-3.2)/4);u<=floor((x+3.2)/4);u++){
         for(let v=floor((z-3.2)/4);v<=floor((z+3.2)/4);v++){
           const id=cellID(u,v),old=grid.read?grid.read(id):grid.get(id);
           if(old&&old.some(p=>p.type==='tree'&&!p.streamed&&(x-p.x)**2+(z-p.z)**2<10.24))return
         }
       }
     }
     if(tianfuYardArea(x,z,2.6))return;
     used.add(key(i,k));
     if(tianfuWalkArea(x,z))return;
     streetOak(g,x,z,h,b,c,detail)
   }
   let stride=0;
   for(const s of t.lines){
     if(++stride%10===0)yield;
     if(s.k<0||s.k>4||s.r.link||abs(s.y)+abs(s.dy)>.3)continue;
     for(let j=8;j<s.len-5;j+=17.5){
       plant(s,j,s.r.oneway||rnd()>.5?1:-1,rnd)
     }
   }
   for(const s of t.lines){
     if(++stride%10===0)yield;
     if(s.k<0||s.k>4||s.r.link||abs(s.y)+abs(s.dy)>.3)continue;
     for(let j=16.75;j<s.len-6;j+=17.5){
       if(s.k<4||extra()>.33)plant(s,j,s.r.oneway||extra()>.5?1:-1,extra)
     }
   }
   laneTrees(t,(x,z,h,w,v)=>{
     if(places().reserve(x,z,3)||water(x,z)||typeof MetroMap!=='undefined'&&MetroMap.reserved?.(x,z,2,true))return;
     const i=floor(x/3.2),k=floor(z/3.2);
     for(let u=i-1;u<=i+1;u++)for(let j=k-1;j<=k+1;j++)if(used.has(key(u,j)))return;
     if(g.props?.some(o=>o.type!=='tree'&&(o.x-x)**2+(o.z-z)**2<5.76))return;
     if(tianfuYardArea(x,z,2.6))return;
     used.add(key(i,k));
     if(tianfuWalkArea(x,z))return;
     streetOak(g,x,z,h,w,v,detail,true)
   })
 }
