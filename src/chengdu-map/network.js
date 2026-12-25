 // The old survey already models the upper Kehua viaduct. Its underground
 // tunnel, the financial district loop and the two Zizhou approaches run
 // below that survey. Follow shared below-grade vertices through the seam.
 const originalBores=new Set();
 function* collectBores(roads){
   const pool=[];
   for(let i=0;i<roads.length;i++){
     const r=roads[i];
     if(r.kind!=='pedestrian'&&r.pts.some(([x,z,y])=>x> -512&&x<740&&z>=-4980&&z< -1850&&y<-.28))pool.push(r);
     if((i&1023)===1023)yield
   }
   const key=(x,z)=>round(x*10)*1048576+round(z*10);
   const nodes=new Set();
   function add(r){
     originalBores.add(r);
     for(const [x,z,y] of r.pts)if(y<-.33)nodes.add(key(x,z))
   }
   for(const r of pool)if(/^(科华南路|科华南路辅道|梓州大道|名都路|金融城地下环廊)$/.test(r.name))add(r);
   for(let n=0;n<5;n++){
     let before=originalBores.size;
     for(const r of pool)if(!originalBores.has(r)&&r.pts.some(([x,z,y])=>y<-.33&&nodes.has(key(x,z))))add(r);
     if(originalBores.size===before)break
   }
 }
 // Broad phase for a limited number of additional routes below the legacy
 // city. The original roads remain authoritative over a covered tunnel.
 function embedded(x,z){
   return z>=north-.04&&z< -1800&&x> -544&&x<=east&&!!fine.get(cell(x,z))?.embedded
 }
 function embeddedStreet(x,z,y=0){
   if(!embedded(x,z))return false;
   for(const s of fine.get(cell(x,z)).ways)if(s.inside&&nearCurve(s,x,z,3.4)&&
       abs(y-height(s,x,z))<1.6&&s.r.kind!=='pedestrian')return true;
   return false
 }
 function intersectsOldRoad(x,z,below=false){
   if(!embedded(x,z))return false;
   const q=fine.get(cell(x,z));
   for(const s of q.ways)if(s.inside&&nearCurve(s,x,z,s.r.id===30023?10.6:2.1)&&
       (below||height(s,x,z)>-3.22))return true;
   return false
 }
 // Segment buckets remain valid when their meshes retire. Both ends share
 // the same transformed coordinates, even at the old city boundary.
 // A road cell usually has no water, piers or streamed lots. Allocate
 // each mutable list on its first write and keep all query paths iterable.
 const vacantCellList=Object.freeze([]);
 function cellList(q,key){
   if(q[key]===vacantCellList)q[key]=[];
   return q[key]
 }
 function visit(x,z,w,h,fn,segment,embedded){
   for(let i=floor((x-w)/step),e=floor((x+w)/step);i<=e;i++)
    for(let j=floor((z-h)/step),f=floor((z+h)/step);j<=f;j++){
     const key=id(i,j);
     if(segment){fine.add(key,segment,embedded);continue}
     let q=fine.get(key);if(!q)fine.set(key,q={ways:vacantCellList,water:vacantCellList,piers:vacantCellList,lots:vacantCellList});
     fn(q)
    }
 }
 function tile(x,z){
   const i=floor(x/tileSpan),j=floor(z/tileSpan),key=id(i,j);
   let t=tiles.get(key);
   if(!t)tiles.set(key,t={key,i,j,x:(i+.5)*tileSpan,z:(j+.5)*tileSpan,lines:[],lots:[],level:0,mesh:null,paths:null});
   return t
 }
 // Preserve road widths where the original and extended street grids meet.
 // A linear taper holds the adjacent junctions in place.
 function warp(p,r){
   let [x,z,y=0]=p;
   // A single underground flag covered the whole of Cuma 2nd Street,
   // including three at-grade junctions. Retain only the bypass bore.
   if(r.id===13118&&x<=-9254.8)y=0;
   if(r.id===15551&&z>=-6357){
     // Lower the last three original pieces of the Shiyang flyover
     // into the replacement merge. Maintain clearance above ring 3.
     y=z< -6330?13.42:z< -6300?9.13:7.64
   }
   if(originalBores.has(r)){
     // Let the two Mingdu ramps dive only after the surface cross
     // street and the entrances on Jinyun have joined the main road.
     if((r.id===15496||r.id===15519)&&z>=-4899&&z<=-4874)y=0;
     // The loop exits land on the surveyed Jincheng bridge, whose deck
     // is already 1.6–2.3 metres above the grade of the source centreline.
     if(!y&&!r.name&&x>=542&&x<=573&&z>-4042&&z< -3980){
       y=x>565?(z< -4025?1.68:1.82):x>555?2.12:1.62
     }
     return [x,z,y]
   }
   if(z<north+30&&z>north-150){
     const f=clamp(1-(north-z)/150);
     if(abs(x+713)<53)x+=6*f;
     else if(abs(x+1470)<32)x+=25*f;
     else if(abs(x-187)<27)x-=27*f;
     else if(abs(x+410)<22&&abs(z+4944.5)>=.5){
       // Share the original Mingdu junctions with the tunnel approaches.
       if(abs(x+406.6)<.05&&abs(z+4881.4)<.05)x=-412.47;
       else x-=10*f
     }
     else if(abs(x+1090)<14)x+=5*f;
   }
   if(abs(x-west)<180){
     const f=clamp(1-(west-x)/180);
     if(abs(x+2215.2)<.05&&abs(z+3611.9)<.05)z=-3530.2;
     else if(abs(x+2264.3)<.05&&abs(z+3620.1)<.05)z=-3560.9;
     else if(abs(x+2142.9)<.05&&abs(z+3580.2)<.05)z=-3476.9;
     else if(abs(z+3576)<32)z+=101*f;
     else if(abs(z+3005)<90&&r.kind==='motorway')z+=3*f
   }else if(abs(x-east)<180&&abs(z+3010)<100&&r.kind==='motorway')z-=11*clamp(1-(x-east)/180);
   return [x,z,y]
 }
 // Width estimates at constrained cross-sections. The Jingjusi slip
 // road sits in the median. Using the same three-lane width as the main
 // bridge pushed both of its girders into the surface streets.
 const sectionWidths={
   16419:3.24,16458:3.24,15973:3.14,15974:3.14,
   22238:.53,22239:.53,20722:1.55,21141:1.78,22754:1.78
 };
 // The historic park survey clips at exact metre coordinates. Match
 // each approach to its own carriageway at that plane, including the
 // auxiliary lanes, after splitting long lines. Moving only raw end
 // nodes leaves a gap or a diagonal jump when a line spans the cut.
 // Entries are [axis at the seam, half driveable width].
 const northFit={
   14865:[-697.05,7.11],14866:[-716.5,7.11],14869:[-732.93,3.58],14870:[-680.63,3.58],
   14860:[-1437.89,7.38],14872:[-1452.89,7.38],
   15508:[-1081.1,3.7],15520:[-1088.65,3.7],
   4639:[-431.98,2.61],4646:[-412.36,2.6]
 };
 const westFit={
   15372:[-4640.22,5.44],15373:[-4629.25,5.44],
   14873:[-4226.48,5.8],14871:[-3873.83,5.32],15047:[-3862.45,5.32],
   15045:[-3480.03,4.94],15046:[-3470.02,4.92],4268:[-3462.3,2.05],4267:[-3457.8,2.05],
   14882:[-2225.63,4.1],14883:[-2212.51,5.6]
 };
 const eastFit={15121:[-2314,5.7],15181:[-4285.7,5.55]};
 function fitCut(p,r){
   if(r.seamWidth&&p[0]===west)return r.seamWidth;
   if(r.id===63998&&p[0]===CDTerrain.xilingFoot)return 4.05;
   if(r.id>=40000&&p[0]===east&&r.name==='梓州大道')return 6.25;
   const side=p[1]===north?0:p[0]===west||p[0]===east?1:-1;
   if(side<0)return;
   const fit=(side===0?northFit:p[0]===west?westFit:eastFit)[r.id];
   if(!fit||abs(p[side]-fit[0])>32)return;
   p[side]=fit[0];
   return fit[1]
 }
 // The pre-existing Butterfly Bridge meets the grid at an angle. Its
 // leading cross section comes from RoadReal 'kehua', survey tile 92.
 // Expand both two-lane carriageways across their half of the old six
 // lane deck, matching the actual bearing and not a horizontal trim.
 const butterflyX=159.6482602,butterflyZ=-4878.9923611;
 // Ease the landing into the next span over both bridge sections so the
 // outside front wheel clears the rail even at 90 km/h.
 const butterflySlope=(639-633.6)/(51-26.2);
 const butterflySi=1/hypot(butterflySlope,1),butterflyCo=butterflySlope*butterflySi;
 function butterflyPoint(p,side,cache){
   if(p[1]<=-4929||p[1]>north)return p;
   if(cache.has(p))return cache.get(p);
   const t=(p[1]+4929)/49,k=t*t*(3-2*t),dz=butterflyZ+4929;
   const x=mix(158.67,butterflyX,k)+dz*butterflySlope*t*t*(t-1);
   const tilt=(butterflyX-158.67)*6*t*(1-t)/dz+butterflySlope*t*(3*t-2);
   const w=mix(3.7,6.65,k),v=side*w/hypot(1,tilt);
   const a=[x-v,-4929+dz*t+v*tilt,p[2]];
   a.span=w;if(t===1)a.tip=true;
   cache.set(p,a);return a
 }
 // A retired lane keeps its wire address, never its collision or navigation.
 // Old snapshots must fail closed instead of assigning a driver to another
 // road when the relief tile moves or an artificial boundary turn is removed.
 const formerEnds=new Set([30117,30020,30218,30219,30119,30216,30217,40341,40342,43737,43738,43725,43726]);
 function inNewRange(p){
   return p[0]>=19744&&p[0]<=24544&&p[1]>=-2688&&p[1]<=1152
 }
 function connect(r,river){
   if(!river&&r.id===43720)r={...r,legacyName:r.name,name:'新兴联络路'};
   if(!river)r=tianfuProfile(r);
   if(!river&&(r.id===16419||r.id===16458))r={...r,lanes:2,width:6.48};
   const k=river?-1:grade(r),road=river?r.pts.map(p=>[p[0],p[1],-1.2,p[2]??r.width]):r.pts.map(p=>warp(p,r));
   // Shared footbridge landings shift as one. Do not reorder segments:
   // the server, traffic and map rely on the original road and node IDs.
   const offset=river?null:r.kind==='pedestrian'?walkOffsets[r.id]:deckOffsets[r.id];
   if(offset)for(let i=0;i<offset.length;i+=4){
     const p=road[offset[i]];
     p[0]+=offset[i+1]*.01;p[1]+=offset[i+2]*.01;p[2]+=offset[i+3]*.001
   }
   // Reserve the median for a pair of parallel stair flights at Rennan
   // and use the narrower footway profile in constrained bridge approaches.
   const customWidth=sectionWidths[r.id];
   const shore=river&&typeof SouthLakes!=='undefined'&&SouthLakes.replacesRiver(r.id);
   let last=null,off=0;
   const side=river?0:r.id===15107?1:r.id===14867?-1:0,landing=side?new Map():null;
   function add(a,b){
     if(side&&a[1]<=north&&b[1]<=north){
       a=butterflyPoint(a,side,landing);b=butterflyPoint(b,side,landing)
     }
     const startWidth=a.span||!river&&fitCut(a,r),endWidth=b.span||!river&&fitCut(b,r);
     const dx=b[0]-a[0],dz=b[1]-a[1],len=sqrt(dx*dx+dz*dz);
     if(len<.1)return;
     const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
     const prior=r.id<51000||river&&r.id<61000;
     const retire=(!river&&r.id===51402)||prior&&(formerEnds.has(r.id)||inNewRange(a)||inNewRange(b));
     // The upper Xiaojia stream originally ended at the mountain mask.
     // Its downstream reaches have new, appended addresses in westRoads.
     if(prior&&river&&x>=worldLeft&&x<west&&z>=CDTerrain.westJoin&&z<coast){last=null;return}
     // The two original exclusion windows never consumed a network index.
     // New streets there are appended in their own pass, after legacy roads.
     if(prior&&(x>=4336&&x<=6120&&z>=-1780&&z<=3480&&!(x<=4656&&z>=-1452&&z<=-960)||
                x>=196&&x<east+616&&z>=1880&&z<2860)){last=null;return}
     const inside=!retire&&!CDTerrain.plain(x,z);
     // The final two street stubs cross the survey edge by 35–40 metres
     // to reach the first existing piece of pavement in the older district.
     if(inside&&!r.cityLanding&&!a.tip&&!b.tip&&(!originalBores.has(r)||z<north)){last=null;return}
     const half=river?clamp(((a[3]??r.width)+(b[3]??r.width))*.25,1.7,73):customWidth||clamp(r.width*.5,1.55,27);
     const co=dx/len,si=dz/len;
     const s={r,k,a,b,len,x,z,inside,y:a[2],dy:b[2]-a[2],co,si,off,half,
        x1:-si,z1:co,x2:-si,z2:co,prev:null,next:null,j0:false,j1:false,piers:null};
     if(retire){
       s.netIndex=segments.length;s.retired=k;s.k=-2;segments.push(s);
       off+=len;last=null;return
     }
     // Keep the original unrideable river addresses for saved lane indices.
     // The baked shoreline owns the entire reach including bends and mouths.
     if(shore){
       s.netIndex=segments.length;s.shore=true;segments.push(s);
       off+=len;last=null;return
     }
     const at=tile(x,z);
     if(startWidth||endWidth){
       s.taper=[startWidth||half,endWidth||half];
       if(startWidth){s.x1=a[1]===north?-Math.sign(si):0;s.z1=a[1]===north?0:Math.sign(co)}
       if(endWidth){s.x2=b[1]===north?-Math.sign(si):0;s.z2=b[1]===north?0:Math.sign(co)}
     }
     // Wenmiao Front Street. Keep the 6.6 m two-way lane clear of the
     // old gate piers and spend the rest of its 13 m width on the walks.
     if(!river&&(r.id===7369||r.id===7373)){s.laneWalk=true;s.walkWidth=3.2}
     if(side&&s.taper)s.butterfly=side;
     if(a.tip){s.x1=butterflySi;s.z1=-butterflyCo}
     if(b.tip){s.x2=-butterflySi;s.z2=butterflyCo}
     if(last&&last.b===a){last.next=s;s.prev=last}
     if(!river){
       if(!s.prev)joint(a,s,true);
       if(b===road[road.length-1])joint(b,s,false)
     }
     last=s;off+=len;
     s.netIndex=segments.length;segments.push(s);at.lines.push(s);
     if(k>=0&&k<=3)axes.push(s);
     const m=half*1.5+5;
     const embedded=inside||a.tip||b.tip;
     if(fine.add)visit(x,z,abs(dx)*.5+m,abs(dz)*.5+m,null,s,embedded);
     else visit(x,z,abs(dx)*.5+m,abs(dz)*.5+m,v=>{cellList(v,river?'water':'ways').push(s);if(embedded)v.embedded=true});
   }
   for(let i=1;i<road.length;i++){
     const a=road[i-1],b=road[i],dx=b[0]-a[0],dz=b[1]-a[1];
     let t=[];
     // Split at the exact clipping planes instead of dropping a long way
     // when only one endpoint is in the park.
     if(dx&&(min(a[0],b[0])<east&&max(a[0],b[0])>west)&&max(a[1],b[1])>north){
       for(const xx of [west,east]){const d=(xx-a[0])/dx;if(d>0&&d<1&&a[1]+dz*d>=north)t.push(d)}
     }
     if(dz){const d=(north-a[1])/dz;if(d>0&&d<1&&a[0]+dx*d>=west&&a[0]+dx*d<=east)t.push(d)}
     if(abs(dx)>tileSpan*.5||abs(dz)>tileSpan*.5){
       const n=ceil(hypot(dx,dz)/(tileSpan*.5));for(let j=1;j<n;j++)t.push(j/n)
     }
     let start=a;
     if(t.length)for(const f of t.sort((u,v)=>u-v)){
       const end=[a[0]+dx*f,a[1]+dz*f,mix(a[2],b[2],f),river?mix(a[3],b[3],f):0];add(start,end);start=end
     }
     add(start,b)
   }
 }
 function joint(p,s,a){
   const hash=round(p[0]*10)*1048576+round(p[1]*10);
   let q=knots.get(hash);if(!q)knots.set(hash,q=[]);q.push([s,a])
 }
 // A change of lane count inside a bore must not leave a metre-wide gap
 // at its butt joint. Blend the narrower side into the wider section,
 // carrying the taper around a short bend when a single span is too short.
 function matchBore(s,b){
   if(s.half===b.half||s.k<0||b.k<0||s.j1||b.j0||s.r.kind==='pedestrian'||b.r.kind==='pedestrian'||
      min(s.y,b.y,b.y+b.dy)>=-.01&&s.r.name!=='回转车道'&&b.r.name!=='回转车道'||
      s.co*b.co+s.si*b.si<.65)return;
   const back=s.half<b.half,wide=max(s.half,b.half);
   let t=back?s:b,w=wide;
   for(let j=0;j<4&&t&&w>t.half+.001;j++){
     const widths=t.taper??=[t.half,t.half];
     widths[back?1:0]=max(w,widths[back?1:0]);
     const n=back?t.prev:t.next;
     if(!n||n.r!==t.r||t.co*n.co+t.si*n.si<.84||(back?t.j0:t.j1))break;
     w-=t.len*.22;
     if(w>t.half)widths[back?0:1]=max(w,widths[back?0:1]);
     t=n
   }
 }
 const widthAt=(s,u)=>s.taper?mix(s.taper[0],s.taper[1],clamp(u/s.len)):s.half;
 function* finishJoints(){
   // Give separate OSM ways the same mitre at a layer-preserving joint.
   function seal(q){
     if(q.length===2){
       const [s,i]=q[0],[b,j]=q[1];
       if(i!==j&&abs((i?s.a:s.b)[2]-(j?b.a:b.b)[2])<.24){
         const first=i?b:s,last=i?s:b;first.next=last;last.prev=first
       }else if(i===j&&level(q[0])<-.72&&abs(level(q[0])-level(q[1]))<.24&&
           s.co*b.co+s.si*b.si<-.65&&s.r.kind!=='pedestrian'&&b.r.kind!=='pedestrian'){
         // A two-way road may be digitized from opposite ends. The
         // tunnel lining still needs the same join on both sides.
         const f=1-s.co*b.co-s.si*b.si,px=i?'x1':'x2',pz=i?'z1':'z2';
         b[px]=-(s[px]=(b.si-s.si)/f);
         b[pz]=-(s[pz]=(s.co-b.co)/f);
         if(s.half!==b.half){
           const narrow=s.half<b.half?s:b;
           (narrow.taper??=[narrow.half,narrow.half])[i?0:1]=max(s.half,b.half)
         }
       }else if(abs(s.co*b.co+s.si*b.si)<.89){s[i?'j0':'j1']=true;b[j?'j0':'j1']=true}
     }else if(q.length>2)for(const [s,a] of q)s[a?'j0':'j1']=true
   }
   // A surface footpath or a flyover may end exactly over the seam of
   // two underground sections. Group the physical levels before deciding
   // whether this point needs a junction, a mitre or a lane taper.
   const level=([s,start])=>(start?s.a:s.b)[2];
   let work=0;
   for(const q of knots.values()){
     if((++work&2047)===0)yield;
     if(q.length<=2){seal(q);continue}
     let lo=Infinity,hi=-Infinity;
     for(const item of q){const h=level(item);lo=min(lo,h);hi=max(hi,h)}
     if(hi-lo<1.25){seal(q);continue}
     const list=[...q].sort((a,b)=>level(a)-level(b));
     for(let i=0;i<list.length;){
       let j=i+1;
       while(j<list.length&&level(list[j])-level(list[i])<1.25)j++;
       seal(list.slice(i,j));i=j
     }
   }
   for(const s of segments){
     if((++work&4095)===0)yield;
     if(s.next){
       const b=s.next,f=max(.73,1+s.co*b.co+s.si*b.si);
       s.x2=b.x1=-(s.si+b.si)/f;s.z2=b.z1=(s.co+b.co)/f
     }
     // Round joins at intermediate crossings on a long unsplit centreline.
     if(s.k>=0&&s.prev?.r===s.r){
       const q=knots.get(round(s.a[0]*10)*1048576+round(s.a[1]*10));
       if(q)for(const [other,i] of q)if(other.r!==s.r&&abs((i?other.a:other.b)[2]-s.y)<1.25){
         other[i?'j0':'j1']=s.j0=s.prev.j1=true
       }
     }
   }
   for(const s of segments){
     if((++work&8191)===0)yield;
     if(s.next)matchBore(s,s.next)
   }
   for(const s of segments){
     if((++work&8191)===0)yield;
     if(!s.taper)continue;
     const a=s.taper[0]/s.half,b=s.taper[1]/s.half;
     s.x1*=a;s.z1*=a;s.x2*=b;s.z2*=b
   }
   knots.clear()
 }
 const along=(s,x,z)=>(x-s.a[0])*s.co+(z-s.a[1])*s.si;
 const across=(s,x,z)=>(z-s.a[1])*s.co-(x-s.a[0])*s.si;
 function dist(s,x,z){
   const u=along(s,x,z),v=across(s,x,z),end=max(0,-u,u-s.len);
   return v*v+end*end
 }
 function height(s,x,z){return s.y+s.dy*clamp(along(s,x,z)/s.len)}
 function nearCurve(s,x,z,r=0){const w=(s.taper?widthAt(s,along(s,x,z)):s.half)+r;return w>0&&dist(s,x,z)<=w*w}
 // Slide a small number of legacy trees and lamp columns to the verge
 // of a new exit. Keep their original IDs, seeded shapes and light sources.
 function clearVerge(){for(const _ of vergeSteps()){}}
 function* vergeSteps(){
   let item=0;
   for(const o of parts){
     if(++item%4096===0)yield;
     if(o.b||!o.solid||o.dead||o.type!=='pole'&&o.type!=='tree'||o.y>10||
       !intersectsOldRoad(o.x,o.z))continue;
     const p=nearest(o.x,o.z,0,27,s=>s.inside&&s.y> -3.14);
     if(!p)continue;
     const s=p.s,sign=across(s,o.x,o.z)<0?-1:1;
     for(const k of [1,-1,1.42,-1.42,1.88,-1.88,2.1,-2.1,2.56,-2.56,3,-3]){
       const r=sign*k*(s.half+3.9),x=p.x-s.si*r,z=p.z+s.co*r;
       if(intersectsOldRoad(x,z)||isRiver(x,z)||ranStep(x,z)===2||obAt(x,.07,z,.76,2.03,.18))continue;
       const dx=x-o.x,dz=z-o.z;
       // A lamp arm can reach past its pivot cell in either direction.
       // Remove its whole old footprint and refit it after moving the draw rows.
       const b=o.roadBounds;
       const w=max(2,o.w*.5,b?abs(b.x-o.x)+b.w:0),d=max(2,o.d*.5,b?abs(b.z-o.z)+b.d:0);
       for(let i=floor((o.x-w)/4);i<=floor((o.x+w)/4);i++)
        for(let j=floor((o.z-d)/4);j<=floor((o.z+d)/4);j++){
          const a=grid.get(cellID(i,j));if(!a)continue;
          const n=a.indexOf(o);if(n>=0)a.splice(n,1)
        }
       o.x=x;o.z=z;mapPart(o);
       for(const t of o.draw){
         t.m.elements[12]+=dx;t.m.elements[14]+=dz;
         t.B.mesh.setMatrixAt(t.k,t.m);t.B.dirty=true
       }
       if(b){o.roadBounds=null;Streetscape.fit(o)}
       if(o.type==='pole')for(const l of lamps)if(l.o===o){l.x+=dx;l.z+=dz}
       break
     }
   }
 }
