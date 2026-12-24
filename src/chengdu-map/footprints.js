 // A roof, its walls, colliders, map and damage share one decoded outline.
 // The data bank stays encoded; only the selected 448 m cells become objects.
 // Source 0: height tag; 1: floors; 2: OSM without height; 3: ML outline.
 const Survey=(()=>{
   const storeys=[3.04,3.16,3.12,3.20,3.96,3.84,3.72,5.25];
   const swatches=[
     [0xba795d,0xd49671,0xb9765c,0xc68663,0xae6951], // weathered brick
     [0xd5be99,0xe2caa5,0xb8b697,0xcbad91,0xd8cead], // patched render
     [0xe0dfca,0xebdbbd,0xd1c9b5,0xd8c3a6,0xd9ddce], // mosaic / enclosed balcony
     [0xe4cfb9,0xbfc5c8,0xe6ded1,0xd9bf9a,0xd7d8d4], // residential towers
     [0x7499ab,0x96adb7,0x7d9caa,0x879ba6,0x6a939e], // vertical curtain wall
     [0xa3b1ba,0xafbcc3,0xbebdb2,0xb6bcbc,0xa0b1b1], // slab and ribbon glazing
     [0xb7aea4,0xc6b29b,0xb0b6b8,0xd1c6b5,0xbfc0b8], // retail
     [0xa8b1af,0xb4b6b5,0xa6a7a3,0xb5b2a8,0xb3b6b2], // industrial
     [0x6d928a,0x769a90,0x83a597,0x72978b,0x88a892]  // scaffold mesh
   ];
   function decode(row,accept,archive=false){
     if(!archive&&row.moved)return eastMovedIn(row,accept);
     if(row.sources){
       for(const source of row.sources)decode(source,accept,archive);
       return
     }
     const [i,j,,,count,data,halls]=row;
     if(!count)return;
     const codes=row.codes||footprintCodes;
     const bytes=atob(data);
     let offset=0,word=0,left=0;
     function read(n){
       while(left<n){word=(word<<8)|bytes.charCodeAt(offset++);left+=8}
       left-=n;return (word>>>left)&((1<<n)-1)
     }
     function prefix(group){
       const table=codes[group];
       let k=0;
       do{k=table[k+read(1)]}while(k>=0);
       return ~k
     }
     function delta(){
       const n=prefix(4)*16+read(4);
       return (n>>>1)^-(n&1)
     }
     let x8=0;
     for(let index=0;index<count;index++){
       x8+=prefix(0)*16+read(4);
       const x=i*448+x8/8,z=j*448+read(12)/8,slot=read(8),flags=prefix(1);
       const levels=flags&127,style=flags>>8&7,variant=flags&128?8:style;
       // Keep outline provenance independent of the height calibration.
       // Origin 0 is the original OSM / Shi layer, 1 CMAB and 2 CBMF.
       const source=flags>>11&3,kind=flags>>13&7,model=flags>>>16&31,origin=flags>>>21;
       const base=Math.round(storeys[style]*levels*100);
       // The high prefix preserves provenance. Estimated decimetres are a
       // small residual from the closest number of full facade storeys.
       const h=model?(Math.floor((base+5)/10)+read(6)-32)/10:source?base/100:read(16)/100;
       const seed=(slot+17*Math.floor(x/164)+43*Math.floor(z/211))>>>0;
       const key='l'+Math.floor(x/32)+'.'+Math.floor(z/32)+'.'+slot.toString(36).padStart(2,'0');
       let a=0,w=0,d=0,rings=null,tris=null,perimeter=0,wallCount=0;
       if(!kind){
         w=(prefix(2)*2+read(1))/16;d=(prefix(3)*2+read(1))/16;
         a=read(11)*Math.PI/2048;
         perimeter=4*(w+d);wallCount=4
       }else{
         const loops=kind===7?read(8):1;
         rings=[];
         let X=x,Z=z;
         for(let k=0;k<loops;k++){
           const n=kind>=6?read(8):kind+3,loop=[];
           wallCount+=n;
           for(let m=0;m<n;m++){
             X+=delta()/8;Z+=delta()/8;
             w=Math.max(w,Math.abs(X-x));d=Math.max(d,Math.abs(Z-z));
             if(m)perimeter+=Math.hypot(X-loop[m-1][0],Z-loop[m-1][1]);
             loop.push([X,Z])
           }
           perimeter+=Math.hypot(X-loop[0][0],Z-loop[0][1]);
           rings.push(loop)
         }
         if(kind===7){
           tris=new Uint8Array(read(9)*3);
           for(let k=0;k<tris.length;k++)tris[k]=read(8)
         }
       }
       // Read the entire delta-coded record before testing replacement.
       // Map, collision and streaming share these exclusions. Old network
       // records keep their addresses and never migrate to a new campus.
       if(!archive&&typeof CDPlaces!=='undefined'&&CDPlaces.schools?.replaced?.(key))continue;
       if(!archive&&typeof EnglandQuarter!=='undefined'&&EnglandQuarter.replaced(key))continue;
       const lot={x,z,w,d,h,a,co:Math.cos(a),si:Math.sin(a),key,c:swatches[variant][seed%5],
         survey:true,source,model,origin,levels,style,variant,seed,office:variant===4||variant===5,
         rings,tris,perimeter,area:perimeter*h,wallCount,outline,distance,look:-22-variant};
       if(halls?.[index])lot.hall=halls[index];
       if(row.postSurvey)lot.postSurvey=true;
       if(row.pidu){
         lot.pidu=true;
         const dx=x+14130.8629,dz=z+22637.3328;
         const u=.807069515574*dx+.590456431103*dz,v=.807069515574*dz-.590456431103*dx;
         // Keep the outer neighbourhoods present behind the campus as
         // nearby buildings yield to the cheaper skyline view.
         if(Math.abs(u)<1840&&v> -2120&&v<1610)lot.campusView=true;
         if(u> -346&&u<924&&v>340&&v<1170&&h<26&&variant<4)lot.shunjiang=true;
         if(key==='l-457.-727.19'){lot.timesMall=true;lot.hall=3;lot.look=-27;lot.c=0xc3c8cc}
         if(typeof ResidenceFronts!=='undefined')ResidenceFronts.pidu(lot,u,v)
       }
       if(!archive&&typeof eastReplaced==='function'&&eastReplaced(lot))continue;
       accept(lot)
     }
     if(offset!==bytes.length)throw Error('Incomplete city tile '+i+','+j)
   }
   function outline(){
     if(this.rings)return this.rings;
     const {x,z,w,d,co,si}=this,u=w*co,v=w*si,r=-d*si,s=d*co;
     return [[[x-u-r,z-v-s],[x+u-r,z+v-s],[x+u+r,z+v+s],[x-u+r,z-v+s]]]
   }
   // Positive distance outside, zero inside. A courtyard toggles the same
   // winding test back to open, including on the far side of a tile seam.
   function distance(x,z){
     if(!this.rings){
       const u=x-this.x,v=z-this.z;
       return Math.hypot(Math.max(0,Math.abs(this.co*u+this.si*v)-this.w),
         Math.max(0,Math.abs(this.co*v-this.si*u)-this.d))
     }
     let inside=false,best=Infinity;
     for(const loop of this.rings){
       let a=loop[loop.length-1];
       for(let k=0;k<loop.length;k++){
         const b=loop[k],dx=b[0]-a[0],dz=b[1]-a[1],u=x-a[0],v=z-a[1];
         if((a[1]>z)!==(b[1]>z)&&u<dx*v/dz)inside=!inside;
         const q=Math.max(0,Math.min(1,(dx*u+dz*v)/(dx*dx+dz*dz)));
         best=Math.min(best,(u-dx*q)**2+(v-dz*q)**2);
         a=b
       }
     }
     return inside?0:Math.sqrt(best)
   }
   function anchor(b){
     return [Math.round(b.x*20)/20,Math.round(b.z*20)/20,Math.ceil(Math.hypot(b.w,b.d)+2)]
   }
   // Exact 1/8 metre coordinates make orientation tests integral. Complex
   // outlines and inner courtyards carry their constrained triangles.
   const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   function roof(b,emit){
     if(b.tris){
       const q=b.rings.flat(),ids=b.tris;
       for(let i=0;i<ids.length;i+=3){
         const a=q[ids[i]],m=q[ids[i+1]],c=q[ids[i+2]];
         if(cross(a,m,c)>0)emit(c,m,a);else emit(a,m,c)
       }
       return
     }
     const q=b.rings[0].slice();
     for(let i=0,missed=0;q.length>2;){
       const n=q.length;
       if(i>=n)i=0;
       const j=(i+n-1)%n,k=(i+1)%n,a=q[j],m=q[i],c=q[k];
       const turn=cross(a,m,c);
       let cut=turn>=0;
       if(turn>0)for(let h=0;h<n;h++){
         if(h===i||h===j||h===k)continue;
         const p=q[h];
         if(cross(a,m,p)>=0&&cross(m,c,p)>=0&&cross(c,a,p)>=0){cut=false;break}
       }
       if(cut){
         if(turn>0)emit(c,m,a);
         q.splice(i,1);missed=0;
         if(i)i--
       }else{
         if(++missed>=n)throw Error('Invalid city roof '+b.key);
         i++
       }
     }
   }
   return {decode,anchor,roof,outline}
 })();

 const surveyedCells=new Map(),footprintAddresses=new Map();
 function prepareFootprints(){
   const lanes=new Set(footprintWalk);
   for(const s of segments){
     if(s.k===5&&s.r.name&&s.r.kind!=='pedestrian'&&!s.r.link&&!s.taper&&s.y===0&&s.dy===0&&
        lanes.has(floor(s.x*8)*1048576+floor(s.z*8)))s.laneWalk=true
   }
   for(const [i,j,data] of footprintShade)tile((i+.5)*tileSpan,(j+.5)*tileSpan).shade=data;
   for(const shade of [reclaimedShade,westBuildingShade,piduShade])for(const [i,j,data] of shade){
     // Each tree uses three bytes. The two base64 streams meet on a byte
     // triplet boundary, preserving the seed order of existing street trees.
     const t=tile((i+.5)*tileSpan,(j+.5)*tileSpan);
     t.shade=(t.shade||'')+data
   }
   const rows=citySurveyRows(footprintTiles);
   for(const row of rows){
     const [i,j,mask,near,n]=row,k=id(i,j);
     if(n)surveyedCells.set(k,row);
     const t=n||near?tile((i+.5)*tileSpan,(j+.5)*tileSpan):tiles.get(k);
     if(!t)continue;
     if(n)t.footprints=row;
     t.owners=near;
     t.replaced=typeof mask==='string'?atob(mask):mask
   }
   if(typeof eastStoreRows==='function')eastStoreRows()
 }
 // Online debris checks can address a distant parcel without triggering a
 // mesh build, stream hook, physics insert or gameplay RNG on this client.
 function footprintCenter(key){
   const moved=typeof eastStoreAddress==='function'&&eastStoreAddress(key);
   if(moved)return moved;
   if(typeof key!=='string')return null;
   const p=/^l(-?\d{1,4})\.(-?\d{1,4})\.([0-9a-z]{2})$/.exec(key);
   if(!p)return null;
   const tileKey=id(floor(+p[1]/14),floor(+p[2]/14)),row=surveyedCells.get(tileKey);
   if(!row)return null;
   let bank=footprintAddresses.get(tileKey);
   if(!bank){
     if(footprintAddresses.size>=8)footprintAddresses.delete(footprintAddresses.keys().next().value);
     bank=new Map();
     Survey.decode(row,b=>bank.set(b.key,Survey.anchor(b)),true);
     footprintAddresses.set(tileKey,bank)
   }
   return bank.get(key)??null
 }
 let ownerEpoch=1;
 function ensureOwners(t){
   if(!t||!t.owners||t.ownerEpoch===ownerEpoch)return;
   t.ownerEpoch=ownerEpoch;
   let bit=1;
   for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
     if(!x&&!z)continue;
     if(t.owners&bit)lots(tiles.get(id(t.i+x,t.j+z)));
     bit<<=1
   }
 }
 function ringHit(b,o,d,limit){
   const nearX=Math.abs(o.x-b.x)-b.w,nearZ=Math.abs(o.z-b.z)-b.d;
   if(nearX>limit*Math.abs(d.x)||nearZ>limit*Math.abs(d.z))return null;
   let near=limit,n=null;
   if(Math.abs(d.y)>1e-9){
     const t=((d.y<0?b.h:0)-o.y)/d.y;
     if(t>.04&&t<near&&b.distance(o.x+t*d.x,o.z+t*d.z)<1e-6){
       near=t;n=V(0,d.y<0?1:-1,0)
     }
   }
   for(const loop of b.rings){
     let a=loop[loop.length-1];
     for(const q of loop){
       const x=q[0]-a[0],z=q[1]-a[1],den=d.x*z-d.z*x;
       if(den< -1e-9){
         const u=a[0]-o.x,v=a[1]-o.z;
         const t=(u*z-v*x)/den,s=(u*d.z-v*d.x)/den,y=o.y+t*d.y;
         if(s>=0&&s<=1&&t>.04&&t<near&&y>=0&&y<=b.h){
           near=t;n=V(z,0,-x).multiplyScalar(1/hypot(x,z))
         }
       }
       a=q
     }
   }
   return n?{p:o.clone().addScaledVector(d,near),d:near,n,
     o:{type:'wall',parcel:b,solid:true,dead:false,draw:[],x:b.x,y:b.h*.5,z:b.z,w:b.w*2,h:b.h,d:b.d*2,color:b.c}}:null
 }

 // Evaluate the actual outward-facing edge rather than the parcel's long
 // axis. A terrace can have shops on the road side and laundry on the back.
 const faceStreet=s=>s.k>=1&&s.k<=5&&!s.r.link&&abs(s.y)+abs(s.dy)<.35;
 // The facade decides both an old shop's saved unit ID and which other
 // sides may hold the stairwell. Keep the pre-extension street geometry
 // for existing walk-ups, even when a new lane is closer to the building.
 const originalFaceStreet=s=>!s.r.postSurvey&&faceStreet(s);
 function streetSides(loop,house){
   const accept=house?.survey&&!house.postSurvey?originalFaceStreet:faceStreet;
   const faces=[];
   for(let i=0;i<loop.length;i++){
     const a=loop[i],b=loop[(i+1)%loop.length],dx=b[0]-a[0],dz=b[1]-a[1];
     const length=hypot(dx,dz);
     if(length<4.1)continue;
     const ux=dx/length,uz=dz/length,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
     const street=nearest(mx+uz*1.45,mz-ux*1.45,0,36,accept);
     if(!street)continue;
     const s=street.s,d=(street.x-mx)*uz-(street.z-mz)*ux;
     if(d<=s.half+.3||d<.59*street.d||d>16&&abs(ux*s.co+uz*s.si)<.57)continue;
     faces.push({a,b,length,i,ux,uz,mx,mz,gap:d-s.half,score:min(46,length)/(1+d*.042)})
   }
   return faces.sort((a,b)=>b.score-a.score).slice(0,2)
 }
 function frontage(g,f,b){
   const {a,length,ux,uz,gap}=f;
   // Every surviving facade was already screened against 1.35+ metres
   // of street clearance. Sample the complete outer strip for extra width.
   let w=clamp(gap-.92,1.04,1.96);
   if(w>1.19){
     const n=ceil(length/2);
     for(let i=0;i<=n;i++){
       const x=a[0]+ux*length*i/n+uz*1.44,z=a[1]+uz*length*i/n-ux*1.44;
       if(!streetSpace(x,z,.78)){w=1.06;break}
     }
   }
   const point=(u,d)=>[a[0]+ux*u+uz*d,.016+(b.seed%5)*.001,a[1]+uz*u-ux*d];
   const tint=b.variant<3?[0xbfb59f,0xb1aa9b,0xc5bba9][b.seed%3]:0xbec0bb;
   g.quad(point(0,0),point(length,0),point(length-.11,w),point(.11,w),tint,-10,length*3.2,w*3.2)
 }
 // Keep the walkable roof plane and wall indices intact. The eaves sit
 // below the roof edge so the height used by a landing never changes.
 function marketEaves(g,b,loop,lod){
   const wood=b.hall===2?0x68352b:0x634f40,trim=b.hall===2?0xba9054:0x9c8b6c;
   for(let i=0;i<loop.length;i++){
     const a=loop[i],c=loop[(i+1)%loop.length],dx=c[0]-a[0],dz=c[1]-a[1],width=hypot(dx,dz);
     if(width<.48)continue;
     const u=dx/width,v=dz/width;
     const P=(l,y,d)=>[a[0]+l*u+d*v,y,a[1]+l*v-d*u];
     const band=(left,right,y,z,d,tone)=>g.quad(P(right,y,d),P(left,y,d),P(left,z,d),P(right,z,d),tone);
     const h=b.h;
     g.quad(P(width,h-.28,.17),P(0,h-.28,.17),P(0,h,0),P(width,h,0),0x414846);
     band(0,width,h-.41,h-.28,.17,0x2d3436);
     band(0,width,h-.62,h-.39,.031,wood);
     if(lod<3||width<2.5||h<3.45)continue;
     band(0,width,h-.56,h-.506,.039,trim);
     const count=min(32,max(1,round(width/3.3)));
     for(let j=0;j<=count;j++){
       const x=.08+(width-.16)*j/count;
       band(x-.074,x+.074,2.57,h-.55,.057,wood);
       band(x-.08,x+.08,h-.77,h-.65,.064,trim)
     }
   }
 }
 // The west mall has a continuous folded white belt above the shops.
 // Keep the door, sign and wall cuts below it on the measured outline.
 function timesFront(g,b,loop,lod){
   const h=b.h,white=0xe8e7df,ink=0x354454;
   for(let i=0;i<loop.length;i++){
     const [x,z]=loop[i],[X,Z]=loop[(i+1)%loop.length],w=hypot(X-x,Z-z);
     if(w<.18)continue;
     const co=(X-x)/w,si=(Z-z)/w;
     const p=(a,y,d)=>[x+co*a+si*d,y,z+si*a-co*d];
     const rect=(l,r,y,Y,d,t)=>g.quad(p(r,y,d),p(l,y,d),p(l,Y,d),p(r,Y,d),t);
     const rim=(a,c,y,d,Y,D,t)=>g.quad(p(c,y,d),p(a,y,d),p(a,Y,D),p(c,Y,D),t);
     rect(0,w,7.76,h-.33,.037,ink);
     const n=max(1,round(w/13.9)),bay=w/n;
     for(let j=0;j<n;j++){
       const l=j*bay,r=l+bay,A=8+4*sin(PI*j/n),B=8+4*sin(PI*(j+1)/n);
       // The field of glass is interrupted by two interlocking ribbons.
       const inset=n>=4&&(j===1||j===n-2);
       const pane=(j+i)%3?0x49677a:0x3d5363;
       if(inset){
         rect(l+.36,r-.36,9,h-2,.135,(j+i)%2?0xc87441:0xa0463e);
         if(lod>1)for(let a=l+.77;a<r-.47;a+=1.21)rect(a,a+.137,9,h-2,.19,0xe8b16b)
       }else{
         rect(l+.071,r-.071,8.41,h-1.36,.087,pane);
         if(lod>1&&w>1){
           const count=max(1,round(bay/2.51));
           for(let k=1;k<count;k++){
             const a=l+k*bay/count;
             rect(a-.066,a+.066,8.41,h-1.36,.17,0x94a4a8)
           }
           for(let k=1;k<4;k++)rect(l,r,8+k*4,8.34+k*4,.222,ink)
         }
       }
       const fold=(a,c,H,d,t)=>g.quad(p(r,c,d),p(l,a,d),p(l,a+H,d),p(r,c+H,d),t);
       fold(A,B,3.19,.59,white);
       fold(A+.71,B+.71,.15,.61,0xb5bcc1);
       if(lod>1)for(const delta of [0,3.19])g.quad(p(l,A+delta,.59),p(r,B+delta,.59),
         p(r,B+delta,0),p(l,A+delta,0),delta?white:0x838e93);
       if(n>3&&j===0)rect(l,min(r,l+1.25),8,h-.41,.31,white)
     }
     rect(0,w,h-2.53,h,.5,white);
     rim(0,w,h,.5,h,0,white);
     rim(0,w,h-2.53,.5,h-2.53,0,0x899190);
     rect(0,w,7.83,8.23,.7,white);
     rim(0,w,7.83,.7,7.83,0,0x818486);
     rim(0,w,8.23,.7,8.23,0,white)
   }
   // Green roofs, grated lightwells and service decks sit flush on the
   // accessible roof. The low kerbs stay below the standard step height.
   const tile=(x,z,w,d,y,col)=>{
     const p=(u,v)=>[-14130.8629+.807069515574*u-.590456431103*v,h+y,
       -22637.3328+.590456431103*u+.807069515574*v];
     g.quad(p(x,z),p(x,z+d),p(x+w,z+d),p(x+w,z),col)
   };
   for(const [x,z,w,d] of [[-751,-354,45,46],[-782,-296,55,65],[-748,-226,15,60],[-758,-134,44,55],[-795,-101,33,31]]){
     tile(x,z,w,d,.029,0xd6cfbc);
     tile(x+1,z+1,w-2,d-2,.053,0x758953);
     const pane=w*.44;
     tile(x+2.5,z+1.5,pane,d-3,.082,0x47565f);
     for(let k=0;k<d-5;k+=4.7)tile(x+2.84,z+1.9+k,pane-.68,min(4.29,d-3.9-k),.102,0x7694a0);
     if(w<23)continue;
     for(let k=0;k<d-14;k+=14){
       tile(x+w-13,z+3+k,9,11,.093,0x637177);
       tile(x+w-12.3,z+3.6+k,7.6,9.8,.156,0xb9bdb7);
       if(lod>1)for(let i=0;i<5;i++)tile(x+w-11.7,z+4.3+k+i*1.79,6.46,.86,.192,0x64747c)
     }
   }
 }
 function measuredBlock(g,b,lod){
   const loops=b.outline(),{h,levels,variant,seed}=b;
   const home=OldHomes.select(b),paint=b.hall===2?0xc9aa83:home?OldHomes.tint(home):b.c;
   const market=b.hall===2||b.hall===3;
   const roof=b.shunjiang?[0xb2543b,0xbc614b,0xac523e,0x9e4834,0x964533][seed%5]:market?0x4a5253:variant===7?0x8a9fa9:variant===0&&levels<=3?0x986c58:
     variant<3?0x8e8981:variant===8?0x827f77:0xa6aaa6;
   const top=p=>[p[0],h,p[1]],ground=p=>[p[0],0,p[1]];
   const fronts=lod===3?streetSides(loops[0],home?b:null):[];
   OldCourts.pave(g,b,loops,lod);
   for(const f of fronts)frontage(g,f,b);
   b.begin=g.xyz.length;
   const wallIndex=g.index.length,module=b.office?2.28:variant===7?5.66:3.35;
   if(lod===3&&variant<=3)b.walkWall=wallIndex;
   for(const loop of loops){
     for(let k=0;k<loop.length;k++){
       const p=loop[k],q=loop[(k+1)%loop.length];
       const width=hypot(q[0]-p[0],q[1]-p[1]),bays=max(1,round(width/module));
       const front=loop===loops[0]&&fronts.some(f=>f.i===k);
       const style=b.look-(home?20:0)-(front?10:0)+(seed%251)*.001;
       // RubbleNet cuts the first wallCount quads into falling panels.
       g.quad(ground(q),ground(p),top(p),top(q),paint,style,bays,levels)
     }
   }
   if(b.shunjiang&&!b.rings&&min(b.w,b.d)>2){
     // Low red tile caps stay within the original roof outline. A narrow
     // ridge and two inset ends pick up the light above each white cornice.
     const q=loops[0],i=b.w>=b.d?0:1,w=max(b.w,b.d),d=min(b.w,b.d);
     const [a,c,e,f]=[q[i],q[i+1],q[i+2],q[(i+3)%4]].map(top);
     const t=min(.42,.44*d/w);
     const hip=k=>[a[0]+k*(c[0]-a[0])+(f[0]-a[0])*.5,h+.245,a[2]+k*(c[2]-a[2])+(f[2]-a[2])*.5];
     const l=hip(t),r=hip(1-t);
     g.quad(a,l,r,c,roof,-31,w*2,d);
     g.quad(f,e,r,l,roof-0x170a05,-31,w*2,d);
     g.triangle(a,f,l,roof-0x220e07,-31);g.triangle(c,r,e,roof+0x0c0906,-31);
     for(const [one,two] of [[a,c],[e,f]]){
       const edge=(p,y)=>[b.x+(p[0]-b.x)*1.005,y,b.z+(p[2]-b.z)*1.005];
       g.quad(edge(one,h-.23),edge(two,h-.23),edge(two,h),edge(one,h),0xf0dec5,-56)
     }
   }else if(!b.rings){
     const q=loops[0];
     g.quad(top(q[3]),top(q[2]),top(q[1]),top(q[0]),roof,-31,b.w*2,b.d*2)
   }else Survey.roof(b,(p,q,r)=>g.triangle(top(p),top(q),top(r),roof,-31));
   if((home||b.hall||b.pidu||variant<=2&&levels>=2)&&lod===3){
     if(home)OldHomes.draw(g,b,home,loops[0],fronts,'shell');
     const shop=OldShops.frontage(b,home,fronts);
     if(shop?.open)OldShops.room(g,b,shop,wallIndex)
   }
   if(market){
     if(b.timesMall)timesFront(g,b,loops[0],lod);
     else if(lod>1&&h>3.2)marketEaves(g,b,loops[0],lod);
     return
   }
   if(b.residence){
     ResidenceFronts.relief(g,b,loops[0],lod);
     if(!fronts.length)return
   }
   if(!fronts.length||h<3.65||variant===8)return;
   // Profile returns cast real shadows. Keep details within the surveyed
   // street setback and above the walker's head, with no raised floor.
   const {length:longest,mx,mz,ux,uz}=fronts[0];
   const P=(u,y,v)=>[mx+u*ux+v*uz,y,mz+u*uz-v*ux];
   function ledge(u,y,w,thick,depth,col){
     const l=u-w*.5,r=u+w*.5;
     const c=P(l,y,depth),d=P(r,y,depth),a=P(l,y+thick,depth),m=P(r,y+thick,depth);
     g.quad(d,c,a,m,col);
     g.quad(m,a,P(l,y+thick,0),P(r,y+thick,0),col);
     g.quad(P(r,y,.008),P(l,y,.008),c,d,0x5e6662)
   }
   const count=max(1,round(longest/module)),bay=longest/count,storey=h/levels;
   function canopy(start,n,tone){
     const l=-longest*.5+bay*(start+.024),r=l+bay*(n-.048);
     const upper=min(storey*.946,3.4),lip=upper-.261,depth=.86+(seed%5)*.042;
     if(lip<2.52)return;
     const a=P(l,upper,.02),q=P(r,upper,.02),c=P(r,lip,depth),d=P(l,lip,depth);
     g.quad(a,q,c,d,tone,-41,r-l,depth);
     g.quad(d,c,P(r,lip-.132,depth),P(l,lip-.132,depth),tone,-41,r-l,.132);
     g.triangle(a,d,P(l,lip,0),tone);g.triangle(q,c,P(r,lip,0),tone);
     if(seed%3)g.quad(P(l+.17,upper-.137,.051),P(r-.17,upper-.137,.051),
       P(r-.17,upper-.082,.051),P(l+.17,upper-.082,.051),0xffdc9c,-3)
   }
   if(variant<3){
     ledge(0,h-.29,longest+.16,.24,.36,variant===0?0x845944:0x9d9d94);
     const palette=[0x397c72,0x637d72,0xb45639,0xb07343,0x547686,0x9b4e3e,0x995437];
     const n=min(count,1+seed%3),j=(seed>>>3)%(count-n+1);
     canopy(j,n,palette[seed%7]);
     if(count>5&&j>1)canopy(0,2,palette[(seed+4)%7]);
     if(!home&&levels>2&&bay>2.5){
       const u=((seed%count)+.5)*bay-longest*.5;
       for(let f=1;f<min(levels,4);f++){
         const y=(f+.221)*storey;
         if(y>2.64)ledge(u,y,bay*.766,.131,.285,0xa89f8c)
       }
     }
   }else if(variant===3){
     ledge(0,min(3.19,h*.9),min(longest*.86,7.09),.28,.65,0x72655c);
     if(!b.residence&&levels>7&&longest>13){
       for(const side of [-1,1]){
         const u=side*longest*.357;
         g.quad(P(u+.31,3.55,.146),P(u-.31,3.55,.146),P(u-.31,h,.146),P(u+.31,h,.146),0xa99983);
         g.quad(P(u+.31,3.55,0),P(u+.31,3.55,.146),P(u+.31,h,.146),P(u+.31,h,0),0x766b5f)
       }
       if(seed%3===0)for(let f=5;f<min(22,levels);f+=6)ledge(0,f*storey,longest,.28,.32,0xaea28d);
       // A narrow projected bay lines up with windows on one vertical
       // stack. Returns and slabs catch the sun from a moving car.
       if(seed%4!==1&&count>=5&&storey>2.56){
         const first=1+(seed>>>6)%(count-3),width=bay*(seed%3?.81:1.81);
         const u=(first+(seed%3?.5:1))*bay-longest*.5,l=u-width*.5,r=u+width*.5;
         const depth=.39+(seed%5)*.041,slab=seed%4===3?0xb5ad9d:0xdedccd;
         const rail=seed%2?0x58777b:0x697a86;
         for(let f=1;f<min(17,levels-1);f++){
           const y=storey*f+.18;
           if(y<2.77)continue;
           ledge(u,y,width,.126,depth,slab);
           g.quad(P(r,y+.126,depth-.034),P(l,y+.126,depth-.034),
             P(l,y+.63,depth-.034),P(r,y+.63,depth-.034),rail);
           g.quad(P(r,y+.63,depth),P(l,y+.63,depth),
             P(l,y+.715,depth),P(r,y+.715,depth),0x493f37);
           for(const side of [l,r]){
             g.quad(P(side,y,.01),P(side,y,depth),P(side,y+.676,depth),P(side,y+.676,.01),rail)
           }
         }
       }
     }
   }else if(variant===7){
     ledge(0,min(4.13,h*.86),min(11.43,longest*.67),.18,.57,0x557784)
   }else{
     ledge(0,min(4.19,h*.87),min(24,longest*.81),.35,.76,variant===4?0x98aeb4:0xddd5bd);
     if(h>28)ledge(0,h-.93,longest+.26,.89,.22,variant===4?0xb69a77:0xdadee0);
     if(variant===4&&longest>14&&h>12)for(const i of [1,count-1]){
       const u=i*bay-longest*.5;
       g.quad(P(u+.43,4.5,.244),P(u-.43,4.5,.244),P(u-.43,h,.244),P(u+.43,h,.244),0x9b7059)
     }
   }
 }

 // All the small domestic objects are drawn once into a shared transparent
 // sheet. The tint, glass, shadow and night lighting remain live underneath.
 // Rows 0-1: old windows. 2-3: courtyard and pavement. 4-5: newer homes and
 // small commercial premises. 6-7: rolling shutters and glazed entrances.
 function makeFrontAtlas(){
   const canvas=document.createElement('canvas');
   const g=canvas.getContext('2d');
   canvas.width=canvas.height=1024;
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   function poly(q,c,stroke=0){
     g.beginPath();g.moveTo(...q[0]);
     for(let i=1;i<q.length;i++)g.lineTo(...q[i]);
     if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}
     else{g.fillStyle=c;g.closePath();g.fill()}
   }
   function disc(x,y,r,c){
     g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()
   }
   const oxide=['#ae5841','#43766e','#ae824e','#537b73','#ac693d','#758a83','#9c5344','#466066'];
   const bone=['#dfdbc8','#b8bfba','#bbb39f','#c2c0ad','#9d9a8f','#d9ceaf','#babda1','#c8c6bb'];
   const cloth=['#c87c63','#8ba9b7','#ebe1cd','#668f88','#d2b459','#8f766b','#a95a52','#b3c4cf'];
   const fern=['#315638','#416641','#607c41','#7e9b55','#577f50'];
   for(let row=0;row<8;row++)for(let k=0;k<8;k++){
     const rng=cityRand(0x6f52b8^(row+1)*803881^k*326771);
     const pick=a=>a[Math.floor(rng()*a.length)];
     const frame=bone[k],accent=oxide[k],ink='#343e3c',metal='#586263',shadow='rgba(28,23,21,.36)';
     g.save();g.translate(128*k,128*row);g.beginPath();g.rect(0,0,128,128);g.clip();
     function plant(x,y,z){
       g.save();g.translate(x,y);g.scale(z,z);
       const p=pick(['#946245','#ac714d','#c9855d','#a7987c']);
       poly([[-6,-8],[6,-8],[4,0],[-4,0]],p);rect(-7,-9,14,3,'#bc8e68');
       for(let i=0;i<15;i++){
         const u=(rng()-.5)*18,v=-9-rng()*13;
         poly([[0,-8],[u-3,v+1],[u,v-3],[u+2,v+2]],pick(fern))
       }
       if(k%3===0){
         disc(5,-18,2.1,'#e2775f');disc(-4,-16,1.8,'#efb6a0')
       }
       g.restore()
     }
     function ac(x,y){
       rect(x-1,y+3,33,20,shadow);rect(x,y,31,19,'#cfcebc');
       rect(x+1,y+1,29,1,'#efede4');rect(x+1,y+17,30,2,'#92988e');
       disc(x+11,y+9.1,7.6,'#444d4d');disc(x+11,y+9.1,5.5,'#777d75');disc(x+11,y+9.1,2.7,metal);
       for(let n=3;n<16;n+=2)rect(x+4,y+n,14,.8,'#a4a99e');
       rect(x+21,y+2,1,14,'#9f9b8f');rect(x+24,y+4,4,2,accent)
     }
     function linen(x,y){
       poly([[x-30,y-3],[x,y],[x+28,y-4]],ink,.93);
       for(let i=0;i<3;i++){
         const u=x-23+i*16,v=y-(i===1?0:1.1),h=8+rng()*11;
         const fabric=pick(cloth);
         if(i===1){
           poly([[u,v],[u+3,v-1],[u+6,v+1],[u+9,v-1],[u+14,v+3],
             [u+11,v+6],[u+9.5,v+4],[u+10,v+14],[u+1,v+14],[u+1,v+4],
             [u-1,v+6],[u-4,v+3]],fabric)
         }else{
           rect(u,v,10,h,fabric);rect(u,v+h-2,10,.8,'#d9d8cc')
         }
         rect(u+.7,v-1,1.2,4,'#ab8d61')
       }
     }
     function windowTrim(x,y,w,h,tone){
       rect(x-3,y-2,w+6,4,ink);rect(x-2,y,2,h,tone);rect(x+w,y,2,h,tone);
       rect(x,y,w,6,'rgba(18,27,32,.46)');
       rect(x,y+h-3,w,3,tone);rect(x-5,y+h,w+10,3,frame);
       rect(x-4,y+h+3,w+8,3,shadow);
       rect(x+w/2-1.3,y,2.6,h,tone);
       if(k%4)rect(x,y+12,w,1.8,tone);
       if(k===2||k===5||k===7){
         rect(x+1,y+2,w*.26,h-6,k===2?'rgba(216,200,160,.67)':'rgba(197,199,182,.48)');
         for(let i=2;i<w*.25;i+=4.4)rect(x+i,y+2,1.2,h-6,'rgba(249,223,193,.3)')
       }
     }
     if(row<2){
       // Weather tracks below window sills.
       const bars=row===1;
       const x=bars?20:28,w=128-2*x;
       for(let n=0;n<20;n++)rect(x+rng()*w,95,1+rng()*4,3+rng()*23,'rgba(76,57,33,.065)');
       windowTrim(x,31,w,62,k===4?'#864f39':bars?'#959987':frame);
       if(k===0||k===5||bars&&k%3===1)linen(64,55);
       if(k%3===1||bars){
         plant(34+rng()*17,89,.8+rng()*.18);
         if(k%2)plant(73+rng()*14,90,.74)
       }
       if(bars){
         const c=k%2?'#aaa998':'#8f958a';
         rect(16,27,96,4,metal);rect(14,25,100,3,c);
         rect(17,66,94,2.4,c);rect(17,82,94,1.8,c);
         for(let i=18;i<=111;i+=6.6)rect(i,29,1.3,66,c);
         rect(16,94,96,5,c);rect(17,99,94,4,shadow)
       }
       if(k===2||k===4||k===6){
         const u=k===2?19:80;
         ac(u,101);
         poly([[u+2,106],[u-4,105],[u-5,93],[u-9,90]],metal,1.4)
       }
       if(k===4||k===7)poly([[2,19],[47,23],[96,23],[126,17]],'#5e5650',1.25)
     }else if(row===2){
       rect(11,18,106,108,'#736556');rect(15,23,98,101,'#333b39');
       if(k%3===0){
         rect(19,28,90,93,'#505755');rect(28,43,74,75,'#293130');
         for(let i=0;i<4;i++)rect(27-i*2,110+i*3,74+i*4,2.3,frame);
         rect(23,33,1.8,72,'#999d91');plant(89,120,1.77)
       }else{
         rect(23,33,83,87,k&1?'#6f7971':'#814f3a');
         for(let i=26;i<104;i+=7)rect(i,34,1.6,86,shadow);
         rect(26,41,32,23,'#37464b');rect(70,41,31,23,'#38484b');
         rect(62,30,3,90,ink);rect(56,77,2,10,'#dfbd78');rect(68,77,2,10,'#dfbd78');
         if(k===2||k===7){
           rect(16,39,4,60,'#b03b2c');rect(108,39,4,60,'#b03b2c');rect(39,26,50,4,'#b84936')
         }
       }
       rect(15,11,98,8,frame);rect(10,122,108,5,'#a59c88');
       rect(90,13,16,6,'#436f74');rect(93,15,10,1.6,'#eee3bf')
     }else if(row===3||row===5){
       // Deep, shaded shopfront. The displays vary between produce racks,
       // a tea counter, small shelves and a bright, quiet glass lobby.
       const modern=row===5,warm=modern?'#d6c4a1':'#e8bf78';
       rect(4,11,120,115,modern?'#525761':'#524b40');
       rect(9,24,110,98,modern?'#45565b':'#343432');
       poly([[10,24],[117,24],[103,40],[25,40]],modern?'#817762':'#74573c');
       rect(25,39,78,65,modern?'#877c69':'#755339');
       rect(28,41,72,57,modern?'#635949':'#423931');
       rect(33,40,60,2.4,'#f8d890');
       for(let n=0;n<5;n++){
         const y=49+n*10;
         rect(29,y+5,70,2.4,'#b49971');
         for(let j=0;j<12;j++){
           const c=modern?pick(bone):pick(cloth);
           rect(31+j*5.4,y+rng()*2,3.8,3.8+rng()*2,c)
         }
       }
       poly([[9,122],[26,100],[102,100],[118,122]],'#9e8667');
       if(!modern&&(k===1||k===4)){
         // A teahouse. Woven back wall, low wooden tables, white gaiwan
         // and a brass kettle. No repeated lettering on the shop signs.
         rect(21,40,85,64,'#67513c');
         for(let i=23;i<106;i+=5)rect(i,40,1.4,64,'#806448');
         for(let j=44;j<104;j+=8)rect(21,j,85,1.5,'#826541');
         for(const x of [29,73]){
           rect(x,48,26,29,'#4b3327');rect(x+3,51,20,23,'#c2ae7e');
           poly([[x+4,70],[x+12,56],[x+16,60],[x+22,57],[x+22,70]],'#86865a');
           poly([[x+4,70],[x+9,63],[x+22,68],[x+22,72]],'#535b43')
         }
         for(const x of [19,91]){
           rect(x,78,17,41,'#64432b');rect(x+2,81,13,20,'#926338');
           for(let j=5;j<15;j+=4)rect(x+j,82,1,19,'#ca9e60');
           rect(x-2,101,21,4,'#b68950')
         }
         rect(36,94,4,23,'#5b3725');rect(85,94,4,23,'#5b3725');
         rect(31,90,63,7,'#855635');rect(31,90,63,2,'#b38959');
         for(const x of [42,61,82]){
           rect(x-7,88,14,2,'#c0b492');
           poly([[x-6,82],[x+6,82],[x+4,88],[x-4,88]],'#dbd5bc');
           poly([[x-7,82],[x-4,80],[x+4,80],[x+7,82]],'#f3ead1');
           rect(x-1,78,2,2,metal)
         }
         if(k===4)plant(101,121,1.29)
       }else if(!modern&&(k===2||k===7)){
         // Stacked bamboo steamers behind the counter.
         rect(21,40,86,64,'#493c34');
         for(let j=23;j<104;j+=22){
           rect(j,43,17,20,'#a73d2e');rect(j+1,47,15,1,'#f1b965');
           rect(j+4,58,9,1,'#ead39d')
         }
         rect(12,91,104,27,'#988877');rect(11,89,105,5,'#b7aa97');
         for(let j=0;j<4;j++){
           const x=14+j*25,h=k===2?2+j:1+(j+2)%4;
           for(let i=0;i<h;i++){
             const y=85-i*6;
             rect(x,y,22,6,'#ae7438');rect(x,y,22,1.7,'#deb372');
             rect(x+2,y,2,5,'#c48b43');rect(x+18,y,2,5,'#79502c')
           }
           rect(x+1,89-h*6,20,2,'#c89651');rect(x+9,87-h*6,4,2,'#c89e61')
         }
         rect(18,98,92,15,'#776c60');rect(27,97,1.4,15,metal);rect(83,97,1.4,15,metal)
       }else if(k%3===0&&!modern){
         for(let n=0;n<3;n++){
           const u=13+n*33;
           rect(u,92,31,21,'#926344');rect(u+2,95,27,9,'#71493a');
           for(let j=0;j<10;j++)disc(u+3+rng()*24,91-rng()*7,3.8,n===0?'#df993a':n===1?'#84a654':'#c96036');
           rect(u+6,94,9,4,'#d9b771')
         }
       }else if(k%3===1){
         const u=modern?14:53;
         rect(u,81,56,35,'#825940');rect(u-2,79,60,5,'#cead78');
         rect(u+6,88,44,22,'#9e6e48');rect(u+11,73,9,7,bone[k]);
         disc(u+27,74,6,bone[k]);plant(modern?94:30,119,1.61)
       }else{
         rect(12,75,43,42,'#98785a');rect(13,72,46,5,'#b18e69');
         for(let i=0;i<3;i++)rect(19+i*11,65,8,7,warm);
         rect(18,84,32,18,'#48463c')
       }
       if(modern||k===1||k===5){
         const c=modern?'#353f46':frame;
         rect(10,27,108,94,'rgba(78,111,126,.36)');
         poly([[11,26],[62,26],[12,89]],'rgba(182,208,210,.18)');
         poly([[88,26],[106,26],[39,120],[19,120]],'rgba(154,197,213,.17)');
         for(let i=0;i<4;i++)rect(9+i*36,26,2.6,95,c);
         rect(9,40,110,2,c);rect(48,75,1.7,16,'#e5d5b6');rect(77,75,1.7,16,'#e5d5b6')
       }
       rect(3,120,122,6,'#adac9d');rect(3,6,122,19,modern?ink:accent);
       rect(4,23,120,2,warm);
       if(k%2===0){
         for(let i=0;i<3;i++){
           const u=25+i*38;
           rect(u,25,1,10,metal);disc(u,37,4.5,'#efc987')
         }
       }
       if(!modern&&k%2===1)for(let j=0;j<3;j++){
         rect(9+j*13,28,11,17,accent);rect(10+j*13,40,9,1.5,bone[k])
       }
     }else if(row===4){
       windowTrim(22,25,84,79,ink);
       const c=k%3===1?'#c4b59f':'#adb8b9';
       if(k%2){
         rect(16,71,96,33,'rgba(55,83,95,.57)');
         for(let i=16;i<=112;i+=24)rect(i,70,1.7,36,ink);
         rect(15,69,98,3,c);rect(14,104,100,5,bone[k]);
         if(k===3||k===7)plant(82,92,1.03)
       }else{
         const u=k===0?83:25;
         for(let i=0;i<6;i++)rect(u,29+4.4*i,20,2.5,'#bbbcac');
         if(k===4)linen(67,69)
       }
     }else if(row===6){
       const d=k%3===0?78:116;
       rect(8,17,112,108,'#4b4a43');rect(11,26,106,95,'#313836');
       if(d<100){plant(33,119,1.6);rect(71,98,33,17,'#695442');rect(71,93,33,5,'#a1895d')}
       rect(11,25,106,d-25,k%2===0?'#838c87':'#819395');
       for(let i=28;i<d;i+=4.2){
         rect(11,i,106,1,shadow);rect(11,i+1.1,106,.9,'rgba(238,233,212,.35)')
       }
       rect(12,d,105,4,ink);rect(7,11,114,14,accent);
       rect(11,120,107,6,frame);
       if(k%2)rect(74,64,19,24,'#cabd9f')
     }else{
       rect(7,10,114,117,ink);rect(10,20,108,101,'#415057');
       for(const pos of [13,49,85]){
         rect(pos,24,31,90,'#546971');
         poly([[pos,26],[pos+29,26],[pos,69]],'rgba(193,217,226,.23)');
         rect(pos,83,31,2,'#a9afaa');rect(pos+2,114,28,3,'#6d7371')
       }
       rect(54,65,2,29,'#d4c7a1');rect(71,65,2,29,'#d4c7a1');
       rect(10,14,108,3,k%3?'#a2a699':'#e3ce9c');
       rect(6,121,116,5,frame);
       if(k%2)plant(96,118,1.75)
     }
     g.restore()
   }
   const texture=new T.CanvasTexture(canvas);
   texture.anisotropy=2;
   texture.colorSpace=T.NoColorSpace;
   return texture
 }
