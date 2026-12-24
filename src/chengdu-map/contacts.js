 // Query the grade compatible with the caller's feet or wheels. Deck edges
 // touch the road plane only on the ramp. A car below a flyover cannot
 // snap upwards when the deck tile becomes visible.
 function deck(x,z,limit=1e4){
   if(!ready||limit<0)return null;
   // A campus crossing does not require a neighbouring street tile.
   const campus=CDData.campusTop?.(x,z,limit);
   if(campus!=null)return campus;
   const q=fine.get(cell(x,z));if(!q)return null;
   let best=null,edge=1e7;
   for(const s of q.ways){
     if(s.y<=0&&s.dy<=0||!nearCurve(s,x,z,.04))continue;
     const u=along(s,x,z),end=max(0,-u,u-s.len),y=s.y+s.dy*clamp(u/s.len);
     if(y<=0||y>limit+.004||end>min(s.half,2.2)||earth.cut(x,z,y))continue;
     if(best===null||(abs(best-y)>1.8?y>best:end<edge-.015||end<edge+.015&&y>best)){best=y;edge=end}
   }
   return best
 }
 function water(x,z){
   if(!ready||!CDTerrain.plain(x,z))return false;
   const q=fine.get(cell(x,z)),lake=SouthLakes.has(x,z);
   if(!q)return lake&&!CDData.campusDeck?.(x,z);
   if(lake||q.water.some(s=>nearCurve(s,x,z,-.28))){
     if(CDData.campusDeck?.(x,z))return false;
     // An untagged small crossing is a causeway, never a break in a street.
     for(const l of q.ways)if(nearCurve(l,x,z,.34)&&abs(height(l,x,z))<.28)return false;
     return true
   }
   return false
 }
 const cover=-5.7;
 // Water may run over a covered road, as on the Kehua crossing. Distinguish
 // moving through the bore from swimming or sailing at the same map position.
 function inTube(x,y,z){
   if(!ready||!Number.isFinite(y)||y>-.025||!CDTerrain.plain(x,z)&&!embedded(x,z))return false;
   const q=fine.get(cell(x,z));if(!q)return false;
   for(const s of q.ways){
     if(min(s.y,s.y+s.dy)>=-.02||!nearCurve(s,x,z,.38))continue;
     const h=height(s,x,z);
     if(y>earth.floorY(x,z,h)-.93&&y<min(-.02,h+(q.water.length||s.inside||SouthLakes.has(x,z)?2.62:5.24)))return true
   }
   return false
 }
 // Wheel and foot probes know their previous elevation. At shallow merges
 // prefer a continuous surface under the probe to the edge of a ramp next
 // to it. A crossing above (or below) the travel band remains independent.
 function support(x,z,y,rise,wheel=false){
   if(!ready||!CDTerrain.plain(x,z)&&!embedded(x,z))return null;
   if(wheel&&y>-.61){
     const top=CDData.campusTop?.(x,z,y+rise);
     if(top!=null)return top
   }
   const q=fine.get(cell(x,z));if(!q)return null;
   let best=null,score=1e5;
   for(const s of q.ways){
     const u=along(s,x,z),end=max(-u,u-s.len,0);
     if(end>1.98)continue;
     const v=abs(across(s,x,z));
     const w=widthAt(s,u);
     if(v>w+.035)continue;
     const raw=s.y+s.dy*clamp(u/s.len),cut=earth.cut(x,z,raw);
     if(cut?.open)continue;
     const yy=cut?earth.floorY(x,z,raw):raw,dy=yy-y;
     if(dy>rise||dy< -1.5)continue;
     // A shallow diverge must not drag the probes down the adjacent
     // lane just because that lane is closer in height for one frame.
     // At a fork, a tyre can be closer to the diverging centreline even
     // when the car still straddles the original branch. Compare all genuine
     // contacts to the centre probe. Never extend the footprint over a void.
     // Keep shallow forks responsive, then penalise an abrupt step. A
     // wheel near the kerb cannot pull the car up a parallel ramp.
     const diff=abs(dy);
     const lateral=v/w;
     const rank=wheel?diff*2.21+.34*lateral+end*.6:
       diff*.28+lateral+end*.26+max(0,diff-.365)*15;
     if(rank<score){score=rank;best=yy}
   }
   return best
 }
 function ground(x,z,limit=1e4){
   const old=!CDTerrain.plain(x,z);
   if(!ready||old&&!embedded(x,z))return null;
   const q=fine.get(cell(x,z));if(!q)return old?null:SouthLakes.has(x,z)?(CDData.campusTop?.(x,z,limit)??-3.65):earth.floorY(x,z,0);
   let hit=null,edge=1e7;
   for(const s of q.ways){
     if(s.y>=0&&s.dy>=0||!nearCurve(s,x,z,.15))continue;
     const u=along(s,x,z),end=max(0,-u,u-s.len),y=s.y+s.dy*clamp(u/s.len);
     if(y>=0||y<cover&&(limit>=-.02||(q.water.length||SouthLakes.has(x,z))&&limit>y+3.38)||end>2.3)continue;
     // At a double bore the ray/driver limit still identifies the lower
     // carriageway, even when a crater is too deep for support() to reach.
     if(hit!==null&&limit<-.02&&abs(y-hit)>1.5){
       if(hit>limit&&y<hit||hit<=limit&&y>hit&&y<=limit){hit=y;edge=end}
       continue
     }
     if(hit===null||end<edge-.01||end<=edge+.01&&y>hit){hit=y;edge=end}
   }
   if(hit!==null)return earth.floorY(x,z,hit);
   if(old)return null;
   return (q.water.length||SouthLakes.has(x,z))&&water(x,z)?-3.65:earth.floorY(x,z,0)
 }
 function onRoad(x,z,y){
   if(!ready)return false;
   const q=fine.get(cell(x,z));if(!q)return false;
   for(const s of q.ways)if(nearCurve(s,x,z,.28)&&(y==null||abs(y-height(s,x,z))<1.58))return true;
   return false
 }
 // Same physical layers and widths as groundWalk/footStrips. A junction
 // cuts the footway, so never return a walk until all carriageways have
 // been tested. The classification is independent of rendering distance.
 function footWidth(s){
   if(s.r.kind==='pedestrian')return 0;
   if(s.laneWalk||s.k<=4&&!s.r.link&&min(s.y,s.y+s.dy)>=-.01&&max(s.y,s.y+s.dy)<=.07)
     return s.walkWidth??(s.k<2?.92:s.k===5?1.74:1.92);
   return 0
 }
 // Grass follows the actual footway, without the furniture clearance
 // on paths, ramps and streets where no sidewalk was built.
 function lawnClear(x,z,r){
   if(!ready||tianfuYardArea(x,z,r))return false;
   for(let a=floor((x-r)/step);a<=floor((x+r)/step);a++)
     for(let b=floor((z-r)/step);b<=floor((z+r)/step);b++){
       const q=fine.get(id(a,b));if(!q)continue;
       for(const s of q.ways)if(nearCurve(s,x,z,r+footWidth(s)))return false;
       for(const s of q.water)if(nearCurve(s,x,z,r+2.1))return false
     }
   return true
 }
 function wheelSurface(x,z,y){
   if(!ready)return null;
   const q=fine.get(cell(x,z));
   let walk=huayangRiver.paving(x,z,y)?'stone':null;
   if(!q)return walk;
   for(const s of q.ways){
     if(!nearCurve(s,x,z,s.walkWidth??1.92)||abs(y-height(s,x,z))>=1.58)continue;
     if(s.r.kind==='pedestrian'){
       if(nearCurve(s,x,z,.04))walk='stone';
     }else if(nearCurve(s,x,z,.04))return 'asphalt';
     else if(!walk&&nearCurve(s,x,z,footWidth(s)))walk=s.laneWalk?'stone':'concrete';
   }
   return walk
 }
 function bearings(s){
   // Offset the pier through a short range when the nominal position
   // would land in a lower carriageway. No posts in through lanes.
   if(s.k<0||max(s.y,s.y+s.dy)<3.65)return;
   const spacing=s.r.link?27:34;
   for(let u=spacing*.5+ceil((s.off-spacing*.5)/spacing)*spacing-s.off;u<s.len;u+=spacing){
     const w=min(1.5,s.half*.21);
     for(const move of [0,4.1,-4.1,8.2,-8.2]){
       const f=u+move;
       if(f<0||f>=s.len)continue;
       const h=s.y+s.dy*f/s.len-1.17;
       if(h<2.5)continue;
       const x=s.a[0]+f*s.co,z=s.a[1]+f*s.si,q=fine.get(cell(x,z));
       if(q.ways.some(b=>b!==s&&nearCurve(b,x,z,w+.9)&&height(b,x,z)<h+.42&&height(b,x,z)>-1.96))continue;
       if(q.piers.some(b=>(b.x-x)**2+(b.z-z)**2<11**2))continue;
       const p={x,z,h,w,s};(s.piers??=[]).push(p);
       visit(x,z,w+4,w+4,v=>cellList(v,'piers').push(p));break
     }
   }
 }
 function merge(q,s,x,y,z,r){
   // A split or merge can keep overlapping shoulders for many metres.
   // Never block a vehicle inside another connected through lane.
   for(const b of q.ways)if(b!==s&&nearCurve(b,x,z,-min(r+.18,b.half*.52))&&
     abs(height(b,x,z)-y)<.43)return true;
   return false
 }
 function blocked(x,y,z,r,h,step,contact=false){
   if(!ready)return false;
   if(!CDTerrain.plain(x,z)&&!embedded(x,z))return false;
   if(earth.blocked(x,y,z,r,h,step))return true;
   ensureLots(x,z);
   const q=fine.get(cell(x,z));if(!q)return false;
   for(const p of q.piers)if(y+h>-.05&&y+step<p.h&&(x-p.x)**2+(z-p.z)**2<(p.w+r)**2&&!p.prop?.dead)return contact&&p.prop||true;
   const lot=lotHit(q,x,y,z,r,h,step,false,contact===2);
   if(lot)return lot;
   for(const s of q.ways){
     if(!s.y&&!s.dy)continue;
     const raised=max(s.y,s.y+s.dy)>.07&&s.r.kind!=='pedestrian';
     const u=along(s,x,z);
     if(raised){
       const hit=deckHit(q,s,x,y,z,r,h,u,contact===2);
       if(hit&&!earth.cut(x,z,height(s,x,z))?.open)return hit
     }
     if(u<-.095||u>s.len+.095)continue;
     const v=abs(across(s,x,z)),w=widthAt(s,u);
     if(v>w+r+.25)continue;
     const yy=s.y+s.dy*clamp(u/s.len);
     if(earth.cut(x,z,yy)?.open)continue;
     if(yy>.15&&v<w+r&&yy>y+max(.86,step)&&yy-min(1.16,yy*.26)<y+h-.13&&!merge(q,s,x,y,z,r))return true;
     if(yy<cover&&y<yy+5.56&&y+h>yy+5.34&&y+step<yy+5.47&&!merge(q,s,x,y,z,r))return true;
     const wall=yy<-.34?y<(yy<cover?yy+5.36:.22):yy>.42&&y<yy+.94;
     if(!raised&&wall&&y+h>yy-.08&&abs(v-w)<r+.05){
       const hit=edgeHit(s,x,y,z,u,r,step,contact===2);
       if(hit&&!merge(q,s,x,y,z,r))return hit
     }
   }
   return false
 }
 function nearest(x,z,y=0,range=96,accept=null){
   let best=null,score=range*range;
   for(let i=floor((x-range)/step);i<=floor((x+range)/step);i++)for(let j=floor((z-range)/step);j<=floor((z+range)/step);j++){
     const q=fine.get(id(i,j));if(!q)continue;
     for(const s of q.ways){
       const d=dist(s,x,z);
       if(d>=score||accept&&!accept(s))continue;
       const u=clamp(along(s,x,z),0,s.len),v=s.y+s.dy*u/s.len,metric=d+(y==null?0:(y-v)**2*2);
       if(metric<score){
         best={x:s.a[0]+s.co*u,z:s.a[1]+s.si*u,y:v,s,d:sqrt(d),a:atan2(s.co,-s.si)};
         score=metric
       }
     }
   }
   return best
 }
 function ray(o,d,limit){
   // Traverse only the grid cells hit by this ray. Tested against actual
   // sloping bridge planes and lot boxes, independently of visual LOD.
   if(!ready||limit<=0)return null;
   let i=floor(o.x/step),j=floor(o.z/step),t=0,hit=null;
   const ax=d.x<0?-1:1,az=d.z<0?-1:1;
   const dx=abs(d.x)>1e-8?step/abs(d.x):1e12,dz=abs(d.z)>1e-8?step/abs(d.z):1e12;
   let tx=d.x?((i+(ax>0))*step-o.x)/d.x:1e12,tz=d.z?((j+(az>0))*step-o.z)/d.z:1e12;
   for(let count=0;count<1200&&t<limit;count++){
     const q=fine.get(id(i,j));
     if(earth.active){
       const a=earth.ray(id(i,j),o,d,limit);
       if(a){hit=a;limit=a.d}
     }
     if(q){
       for(const s of q.ways){
         if(!s.y&&!s.dy)continue;
         const slope=s.dy/s.len,rel=d.y-slope*(d.x*s.co+d.z*s.si);
         if(abs(rel)<.000001)continue;
         const k=(s.y+slope*along(s,o.x,o.z)-o.y)/rel;
         if(k<=.04||k>=limit)continue;
         const x=o.x+k*d.x,z=o.z+k*d.z,u=along(s,x,z);
         if(u<-.05||u>s.len+.05||abs(across(s,x,z))>s.half||earth.cut(x,z,o.y+k*d.y))continue;
         limit=k;hit={d:k,p:V(x,o.y+k*d.y,z),n:V(-slope*s.co,1,-slope*s.si).normalize(),o:terrainSolid}
       }
       for(const b of q.lots){
         const a=lotRay(b,o,d,limit);if(a){hit=a;limit=a.d}
       }
     }
     if(tx<tz){i+=ax;t=tx;tx+=dx}else{j+=az;t=tz;tz+=dz}
   }
   return CDPlaces.ray?.(o,d,limit)||hit
 }
