 // Roads can occupy several mesh tiles and several levels of detail. Make
 // every decision in the permanent spatial index, never in the visible set.
 function roadNeighbours(s,visitWay,walks=false){
   const padding=walks?7:2;
   const margin=(s.taper?max(...s.taper):s.half)*1.48+padding+.5;
   const left=floor((min(s.a[0],s.b[0])-margin)/step),right=floor((max(s.a[0],s.b[0])+margin)/step);
   const top=floor((min(s.a[1],s.b[1])-margin)/step),end=floor((max(s.a[1],s.b[1])+margin)/step);
   const seen=left===right&&top===end?null:new Set();
   for(let i=left;i<=right;i++)for(let j=top;j<=end;j++){
     const slot=fine.get(id(i,j));if(!slot)continue;
     for(const b of slot.ways){
       if(b===s||!walks&&b.r.kind==='pedestrian'||seen?.has(b))continue;
       seen?.add(b);
       const cross=abs(s.co*b.si-s.si*b.co),dot=abs(s.co*b.co+s.si*b.si);
       // Test both axes before allocating a polygon, including mitred ends.
       if(!s.taper&&!b.taper&&(abs(across(s,b.x,b.z))>s.half+padding+1.51*b.half+cross*b.len*.5||
          abs(across(b,s.x,s.z))>b.half+padding+1.51*s.half+cross*s.len*.5||
          abs(along(s,b.x,b.z)-s.len*.5)>s.len*.5+margin+dot*b.len*.5+b.half*1.51+padding))continue;
       visitWay(b,cross)
     }
   }
 }
 // Carry elevation, transverse coordinate and arc length through cuts. This
 // preserves lane dash phase on both sides of a branch. All points are [x,y,z,v,u].
 const turnXZ=(a,b,p)=>(b[0]-a[0])*(p[2]-a[2])-(b[2]-a[2])*(p[0]-a[0]);
 function validFace(poly){
   if(poly.length<3)return false;
   let area=0;
   for(let j=2;j<poly.length;j++)area+=turnXZ(poly[0],poly[j-1],poly[j]);
   return abs(area)>.000001
 }
 function pavement(s){
   const w=s.half,d=s.len;
   // A mitre already meets the adjoining road exactly. Extending BOTH it
   // and its neighbour at every knot produced a strip of overlapping paint.
   const extend=s.r.kind!=='pedestrian'&&!s.dy;
   const lo=s.j0&&!s.prev&&extend?-min(w*.5,1.45):0;
   const hi=s.j1&&!s.next&&extend?d+min(w*.5,1.45):d;
   const point=(t,v,y)=>{
     const p=strip(s,t,v,y+.056);
     p.push(v,t);return p
   };
   return roadFaces(point(lo,-w,s.y),point(lo,w,s.y),point(hi,w,s.y+s.dy),point(hi,-w,s.y+s.dy),s.dy)
 }
 function roadFaces(a,b,c,e,sloping){
   // A very short segment on a hairpin can fold its inside edge. Keep the
   // outside triangle there. A sloping mitre is represented by two planes.
   const ab=turnXZ(a,b,c),ce=turnXZ(c,e,a);
   if(!sloping&&ab<0&&ce<0&&turnXZ(b,c,e)<0&&turnXZ(e,a,b)<0)return [[a,b,c,e]];
   const faces=[];
   if(ab<-.000001)faces.push([a,b,c]);
   if(ce<-.000001)faces.push([a,c,e]);
   return faces
 }
 function splitRoad(poly,distance,out){
   const inside=[],outside=out?[]:null;
   let a=poly[poly.length-1],d=distance(a);
   for(const b of poly){
     const h=distance(b);
     if(d*h<0){
       const f=d/(d-h),p=[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f),mix(a[3],b[3],f),mix(a[4],b[4],f)];
       inside.push(p);outside?.push(p)
     }
     if(h<=0)inside.push(b);
     if(h>=0)outside?.push(b);
     a=b;d=h
   }
   if(outside&&validFace(outside))out.push(outside);
   return inside
 }
 function intersectRoad(poly,face,sloping,out,clearance=.052){
   for(let j=0;j<face.length;j++){
     const a=face[j],b=face[(j+1)%face.length];
     poly=splitRoad(poly,p=>turnXZ(a,b,p),out);
     if(poly.length<3)return null
   }
   // Do not cut a surface just because its map projection overlaps. A
   // flyover, tunnel and surface street must each keep their own floor.
   if(sloping){
     const [a,b,c]=face,den=turnXZ(a,b,c);
     const dy=p=>p[1]-a[1]-(turnXZ(a,p,c)*(b[1]-a[1])+turnXZ(a,b,p)*(c[1]-a[1]))/den;
     poly=splitRoad(poly,p=>dy(p)-clearance,out);
     if(poly.length<3)return null;
     poly=splitRoad(poly,p=>-dy(p)-clearance,out)
   }
   return validFace(poly)?poly:null
 }
 // A strict, load-order-independent priority. At a shared patch exactly one
 // road owns the surface. A major route can never be cut by a minor road
 // that will disappear at a lower detail level.
 // A slip road inherits its parent's class, e.g. the single-lane Tianfu
 // U-turn is primary but lands on a secondary through road. Its square
 // end and both of its side stripes must stop OUTSIDE that through road.
 const pavingOrder=s=>s.k>=5?s.k+5:s.k+(s.r.link?5:0);
 function drawPriority(s,b){
   return pavingOrder(s)-pavingOrder(b)||b.half-s.half||s.r.id-b.r.id||s.off-b.off
 }
 // Find the actual mouths on each side of the winning road. The clipped
 // polygon still has the original cross-section coordinates, even where
 // a ramp meets the kerb at an acute angle or crosses a tile boundary.
 function mouth(s,overlap,open){
   for(const side of [-1,1]){
     let a=Infinity,b=-Infinity;
     for(const p of overlap)if(p[3]*side>s.half-.001){a=min(a,p[4]);b=max(b,p[4])}
     if(b-a>.015)open.push([a-.19,b+.19,side<0?8192:16384])
   }
 }
 function markedRoad(g,s,poly,style,open){
   if(poly.length<3)return;
   if(!open.length)return writePavement(g,s,poly,style);
   // Split only the unmarked kerb intervals. Do not interrupt the other
   // edge, centre or lane lines and do not add a layer of occluding paint.
   const bounds=open.flatMap(o=>[o[0],o[1]]).sort((a,b)=>a-b);
   let prev=-Infinity;
   for(const edge of bounds){
     if(edge===prev)continue;
     let bits=0;
     for(const [lo,hi,flag] of open)if(prev>=lo&&edge<=hi)bits|=flag;
     const before=[];
     poly=splitRoad(poly,p=>edge-p[4],before);
     if(before.length)writePavement(g,s,before[0],style+bits);
     if(poly.length<3)return;
     prev=edge
   }
   writePavement(g,s,poly,style)
 }
 function writePavement(g,s,poly,style,zone=0,origin=0){
   if(!validFace(poly))return;
   const i=g.xyz.length/3;
   for(const p of poly){
     g.xyz.push(p[0],p[1],p[2]);
     // Interpolating a fixed lane width across a trapezoid makes the
     // centreline kink at its internal triangle edge. Use metres on
     // each side, including at newly clipped intersection vertices.
     const w=s.taper?widthAt(s,p[4]):s.half;
     const v=s.taper?across(s,p[0],p[2]):p[3];
     g.attr.push(v,zone>=2?abs(p[4]-origin):s.off+p[4],w,style+zone*2048)
   }
   for(let j=2;j<poly.length;j++)g.index.push(i,i+j-1,i+j)
 }
 // The zebra and stop bar are part of the asphalt shader. They cannot
 // fight the asphalt or a cross street in the depth buffer.
 function laneBands(s,bands,lod){
   bands.sort((a,b)=>a[0]-b[0]);
   const joined=[];
   for(const band of bands){
     const prev=joined[joined.length-1];
     if(prev&&band[0]-prev[1]<12.6){prev[1]=max(prev[1],band[1]);prev[2]||=band[2]}
     else joined.push(band)
   }
   const walk=lod===3&&(s.k>=2&&s.k<=4||tianfuCross(s))&&s.half>2.84&&!s.r.link&&s.len>15&&!s.y&&!s.dy;
   const out=[];
   for(const [a,b,major] of joined){
     if(walk&&a>=6.4)out.push([a-5.9,a,2,a,major]);
     out.push([a,b,1,0]);
     if(walk&&s.len-b>=6.4)out.push([b,b+5.9,3,b,major])
   }
   return out
 }
 // Four one-way carriageways around a tight signal junction describe a
 // small hole over the centre of the crossroads. Fill only the unclaimed
 // interior. Leave roundabouts and wide landscaped medians alone.
 function paveMedian(g,s,style){
   const short=b=>!b.y&&!b.dy&&b.r.oneway&&!b.r.link&&b.r.lanes>1&&b.k>=2&&b.k<=4&&b.len<42;
   if(!short(s))return;
   const same=(a,b)=>abs(a[0]-b[0])+abs(a[1]-b[1])<.055;
   function left(a){
     const q=fine.get(cell(a.b[0],a.b[1]));
     if(!q)return;
     let exit=null,count=0;
     for(const b of q.ways){
       if(same(a.b,b.b))count++;
       if(!same(a.b,b.a))continue;
       count++;
       if(b!==a&&short(b)&&a.co*b.si-a.si*b.co<-.9)exit=b
     }
     return count>=3?exit:null
   }
   const b=left(s),c=b&&left(b),d=c&&left(c);
   if(!d||!same(d.b,s.a)||drawPriority(s,b)>0||drawPriority(s,c)>0||drawPriority(s,d)>0)return;
   if((s.len-b.half-d.half)*(b.len-s.half-c.half)>155)return;
   const loop=[s,b,c,d].map(l=>[l.a[0],.056,l.a[1],0,0]);
   let pieces=[loop];
   const ways=new Set();
   for(const a of [s,b,c,d])for(const v of fine.get(cell(a.x,a.z)).ways)
     if(v.r.kind!=='pedestrian'&&min(v.y,v.y+v.dy)<.06&&max(v.y,v.y+v.dy)>-.06)ways.add(v);
   for(const road of ways)for(const face of pavement(road)){
     const next=[];
     for(const p of pieces){
       const outside=[];
       if(intersectRoad(p,face,road.dy,outside))next.push(...outside);
       else next.push(p)
     }
     pieces=next;
     if(!pieces.length)return
   }
   for(const p of pieces)writePavement(g,s,p,style,1)
 }
 // The low concrete walks are separate from asphalt, but they must also
 // be a single surface. At a corner their original rectangular ribbons
 // overlapped each other and continued underneath every crossing road.
 function footStrips(s){
   const walk=s.r.kind==='pedestrian',w=s.half;
   const point=(u,v)=>{
     const p=strip(s,u,v,walk?.024:.029);
     p.push(v,u);return p
   };
   const lane=(l,r)=>roadFaces(point(0,l),point(0,r),point(s.len,r),point(s.len,l),false);
   if(walk)return lane(-w,w);
   const edge=w+(s.walkWidth??(s.k<2?.92:s.k===5?1.74:1.92));
   return lane(-edge,-w).concat(lane(w,edge))
 }
 function groundWalk(g,s){
   const walk=s.r.kind==='pedestrian';
   let pieces=footStrips(s);
   function trim(faces,slope){
     for(const face of faces){
       const next=[];
       for(const p of pieces){
         const outside=[];
         if(intersectRoad(p,face,slope,outside,.118))next.push(...outside);
         else next.push(p)
       }
       pieces=next
     }
   }
   roadNeighbours(s,b=>{
     if(!pieces.length||min(b.y,b.y+b.dy)>.095||max(b.y,b.y+b.dy)<-.15)return;
     const path=b.r.kind==='pedestrian';
     // All road surfaces take precedence at this level. For adjoining
     // walkways use the road ordering, with free-standing paths last.
     if(!path)trim(pavement(b),b.dy);
     const hasWalk=path?abs(b.y)+abs(b.dy)<.07:
       b.k<=4&&!b.r.link&&min(b.y,b.y+b.dy)>=-.01&&max(b.y,b.y+b.dy)<=.07;
     // Supplementary local pavements yield to every existing walkway.
     // Keep the original arterial, ramp and pedestrian clipping unchanged.
     if(s.laneWalk){
       if(hasWalk||b.laneWalk&&drawPriority(s,b)>0)trim(footStrips(b),false)
     }else if(hasWalk&&(path===walk?drawPriority(s,b)>0:walk))trim(footStrips(b),false)
   },true);
   const colour=walk?0xc3ad91:s.k<2?0x73766b:0xb9b2a4;
   for(const p of pieces){
     const i=g.xyz.length/3;
     for(const v of p){
       g.xyz.push(v[0],v[1],v[2]);
       if(s.laneWalk)g.attr.push(v[4]*3.6,(abs(v[3])-s.half)*4.54,0xcac3b3,-10);
       else g.attr.push(0,0,colour,0)
     }
     for(let j=2;j<p.length;j++)g.index.push(i,i+j-1,i+j)
   }
 }
 // Flush footpath crossings yield to the traffic lane. The entire
 // staircase remains on a physically distinct level over a street.
 function paveWalk(g,s,lod,style){
   let pieces=pavement(s);
   const lo=min(s.y,s.y+s.dy)-.87,hi=max(s.y,s.y+s.dy)+.87;
   roadNeighbours(s,b=>{
     if(!pieces.length||min(b.y,b.y+b.dy)>hi||max(b.y,b.y+b.dy)<lo)return;
     for(const face of pavement(b)){
       const next=[];
       for(const p of pieces){
         const outside=[];
         if(intersectRoad(p,face,s.dy||b.dy,outside,.87))next.push(...outside);
         else next.push(p)
       }
       pieces=next
     }
   });
   for(const p of pieces){
     writePavement(g,s,p,style);
     if(lod<2)continue;
     const q=p.map(v=>[v[0],v[1]-.43,v[2]]);
     for(let i=2;i<q.length;i++)g.triangle(q[0],q[i],q[i-1],0x9a9c93)
   }
 }
 function paveRoad(g,s,lod,style){
   if(g)paveMedian(g,s,style);
   const original=pavement(s),bands=[],open=[];
   let pieces=original;
   const low=min(s.y,s.y+s.dy)-.052,high=max(s.y,s.y+s.dy)+.052;
   roadNeighbours(s,(b,cross)=>{
     if(!pieces.length||min(b.y,b.y+b.dy)>high||max(b.y,b.y+b.dy)<low)return;
     const cut=drawPriority(s,b)>0;
     const junction=cross>.42&&s.r!==b.r&&!s.r.link&&!b.r.link&&
       (s.k>=2&&b.k>=2&&b.k<=4||tianfuJunction(s,b));
     const branch=g&&!cut&&!junction&&s.r!==b.r&&cross>.018;
     if(!cut&&!junction&&!branch)return;
     for(const face of pavement(b)){
       const sloping=s.dy||b.dy;
       if(junction||branch){
         // Keep an intersection clear even when the junction spans four
         // separate nodes of two divided avenues.
         for(const poly of original){
           const overlap=intersectRoad(poly,face,sloping,null);
           if(!overlap)continue;
           if(branch){mouth(s,overlap,open);continue}
           let a=Infinity,e=-Infinity;
           for(const p of overlap){a=min(a,p[4]);e=max(e,p[4])}
           bands.push([a-.84,e+.84,(b.k<=3||tianfuCross(s)&&b.k===4&&!!b.r.name)&&
             cross>.79&&b.r.lanes>=2&&s.r.name!==b.r.name&&
             max(abs(b.co),abs(b.si))>.85&&(abs(b.co)>.71)!==(abs(s.co)>.71)])
         }
       }
       if(!cut)continue;
       const next=[];
       for(const poly of pieces){
         const outside=[];
         if(intersectRoad(poly,face,sloping,outside))next.push(...outside);
         else next.push(poly)
       }
       pieces=next
     }
   });
   if(!pieces.length)return [[0,s.len]];
   if(!g)return bands.length?laneBands(s,bands,lod):[];
   // Share the exact cut with the ceiling. Overlapping tunnel slabs used
   // to draw a separate pair of strip lights through every neighbouring bore.
   if(lod>1&&min(s.y,s.y+s.dy)+.056<cover){
     for(const poly of pieces){
       const top=splitRoad(poly,p=>p[1]-cover-.056).map(p=>[p[0],p[1]+5.32,p[2],p[3],p[4]]);
       writePavement(g,s,top,-13)
     }
   }
   const zones=bands.length?laneBands(s,bands,lod):[];
   for(let poly of pieces){
     for(const [a,b,zone,origin] of zones){
       const before=[];
       poly=splitRoad(poly,p=>a-p[4],before);
       if(before.length)markedRoad(g,s,before[0],style,open);
       if(poly.length<3)break;
       const after=[];
       const inside=splitRoad(poly,p=>p[4]-b,after);
       writePavement(g,s,inside,style,zone,origin);
       poly=after[0]||[];
       if(poly.length<3)break
     }
     markedRoad(g,s,poly,style,open)
   }
   return zones
 }
