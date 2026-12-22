 // A unit of streaming is a stair core and one or two flats on one storey.
 // No scene objects, random draws from the city, or new damage identifiers.
 // U runs along the facade, D inwards, Y upwards from the street datum.
 const WalkUpPlan=(()=>{
   const plans=new WeakMap(),hot=new Set();
   const point=OldShops.point,door=.83,lintel=2.32;
   const U=(p,x,z)=>(x-p.x)*p.ux+(z-p.z)*p.uz;
   const D=(p,x,z)=>(z-p.z)*p.ux-(x-p.x)*p.uz;
   const home=b=>!b.factory&&!b.cottage&&!b.office&&(!b.survey||b.variant<=3)&&b.h>=2.4;
   function hash(id){
     let a=2166136261;
     for(let i=0;i<id.length;i++)a=Math.imul(a^id.charCodeAt(i),16777619);
     a=Math.imul(a^(a>>>16),0x7feb352d);
     return (a^(a>>>15))>>>0
   }
   function intersects(l,r,a,b,x,z,X,Z){
     let lo=0,hi=1;
     for(const [v,w,L,R] of [[x,X-x,l,r],[z,Z-z,a,b]]){
       if(abs(w)<1e-8){if(v<L||v>R)return false;continue}
       lo=max(lo,((w>0?L:R)-v)/w);hi=min(hi,((w>0?R:L)-v)/w);
       if(lo>hi)return false
     }
     return true
   }
   // Test the whole inset, including light wells, rather than just corners.
   function inOutline(b,p,l,r,d){
     if(!b.rings)return 2*(p.face%2?b.w:b.d)>d+(p.short?.098:.13);
     for(const loop of b.rings)for(let i=0;i<loop.length;i++){
       if(loop===b.rings[0]&&i===p.face)continue;
       const a=loop[i],q=loop[(i+1)%loop.length];
       if(intersects(l-.11,r+.11,.012,d+.12,U(p,...a),D(p,...a),U(p,...q),D(p,...q)))return false
     }
     const [x,,z]=point(p,0,0,d*.51);
     return b.distance(x,z)<1e-6
   }
   // A shop can occupy the ground floor below a flat. The shared stairs
   // never encroach on a shop or require it to be removed to reach home.
   function meetsShop(p,shop,l,r,d){
     if(!shop?.open)return false;
     const corners=[[-shop.w,-.24],[shop.w,-.24],[shop.w,shop.depth],[-shop.w,shop.depth]]
       .map(([u,v])=>{const [x,,z]=point(shop,u,0,v);return [U(p,x,z),D(p,x,z)]});
     if(corners.some((q,i)=>intersects(l-.19,r+.19,-.18,d+.18,...q,...corners[(i+1)%4])))return true;
     const [x,,z]=point(p,(l+r)/2,0,d/2);
     return abs(U(shop,x,z))<shop.w&&D(shop,x,z)>=0&&D(shop,x,z)<=shop.depth
   }
   function accessible(b,p){
     for(const d of [-1.75,-.96,-.18,.69,1.68,3.3,p.turn+.78]){
       const [x,,z]=point(p,0,0,d);
       if(!CDTerrain.plain(x,z)||water(x,z))return false;
       ensureLots(x,z);
       const q=fine.get(cell(x,z));
       if(q&&(q.lots.some(o=>o!==b&&(o.x!==b.x||o.z!==b.z)&&overlapsLot(o,x,z,.86))||
         q.piers.some(o=>(o.x-x)**2+(o.z-z)**2<(o.w+.86)**2)||
         q.ways.some(a=>(a.y||a.dy)&&height(a,x,z)>.16&&height(a,x,z)<3.9&&nearCurve(a,x,z,.9))))return false;
       if(b.rings&&d<0&&b.distance(x,z)<-d-.012)return false
     }
     return true
   }
   function make(b){
     if(!home(b))return null;
     const count=OldHomes.levelsOf(b),h=b.h/count;
     if(count<1||h<2.4-1e-6||h>(count===1?6:4.25)||min(b.w,b.d)<(count===1?1.44:2.015))return null;
     const lintel=min(2.32,h-.209);
     const key=b.key??('l'+floor(b.x/32)+'.'+floor(b.z/32)),seed=hash(key);
     const shop=OldShops.plan(b),loop=Survey.outline.call(b)[0];
     const faces=[];
     for(let i=0;i<loop.length;i++){
       // Retain every shop frontage and its close-only displays.
       if(shop?.faces.some(f=>f.i===i))continue;
       const a=loop[i],q=loop[(i+1)%loop.length],dx=q[0]-a[0],dz=q[1]-a[1],w=hypot(dx,dz);
       if(w<(count===1?2.91:7.04))continue;
       faces.push({i,a,w,ux:dx/w,uz:dz/w})
     }
     faces.sort((a,b)=>b.w-a.w||a.i-b.i);
     // For shallow plots shorten the two runs, turn the double bed, and
     // align the washroom with the short rear wall. Never scale the avatar.
     for(const compact of [false,true])for(const {i,a,w,ux,uz} of faces){
       const half=compact?1.31:1.59,front=compact?1.73:2.12;
       const run=count===1?0:compact?max(1.93,h*.653):max(2.81,h*.94),turn=front+run;
       const extent=2*(i%2?b.w:b.d);
       const minDepth=compact?max(4.99,turn+1.17):max(7.26,turn+1.42);
       const depth=compact&&!b.rings?min(6.88,max(minDepth,extent-.19)):minDepth;
       if(!b.rings&&extent<=depth+.13)continue;
       for(const two of w>(compact?12.03:13.92)?[true,false]:[false]){
         const width=min(two?7.32:7.06,(w-2*half-.32)/(two?2:1));
         const span=2*half+width*(two?2:1);
         if(width<(compact?4.52:5.08))continue;
         const offsets=[(w-span)*.5];
         if(w>span+.83)offsets.push(.17,w-span-.17);
         if(b.rings&&w>span+8)offsets.push(.25*(w-span),.75*(w-span));
         for(const left of offsets)for(const sign of two?[1]:(seed&1?[1,-1]:[-1,1])){
           const l=-half-(two||sign<0?width:0),r=half+(two||sign>0?width:0);
           const u=left-l;
           const p={key,seed,count,h,half,front,run,turn,depth,door,lintel,l,r,width,compact,
             sides:two?[1,-1]:[sign],x:a[0]+u*ux,z:a[1]+u*uz,ux,uz,offset:u-w*.5,
             face:i,length:w,steps:ceil(h/.36),floors:new Map()};
           if(!inOutline(b,p,l,r,depth)||meetsShop(p,shop,-half,half,depth)||!accessible(b,p))continue;
           p.ground=p.sides.filter(dir=>!meetsShop(p,shop,dir<0?l:half,dir<0?-half:r,depth));
           if(!p.ground.length&&count===1)continue;
           return p
         }
       }
     }
     // Narrow one-storey dwellings get a direct entrance instead of an
     // empty stairwell. Retain real bed, bathroom and living-room clearances.
     if(count===1)for(const {i,a,w,ux,uz} of faces){
       if(w<4.53)continue;
       const width=min(6.72,w-.31),half=width/2,depth=4.88;
       const u=w*.5,p={key,seed,count,h,half,front:1.73,run:0,turn:1.73,depth,door,lintel,
         l:-half,r:half,width,compact:true,studio:true,sides:[1],ground:[1],
         x:a[0]+u*ux,z:a[1]+u*uz,ux,uz,offset:0,face:i,length:w,steps:0,floors:new Map()};
       if(inOutline(b,p,-half,half,depth)&&!meetsShop(p,shop,-half,half,depth)&&accessible(b,p))return p
     }
     // Compact back plots have a shallower pair of rooms. On a very
     // narrow strip the bedroom is behind the washroom, reached by a
     // real side passage. Keep older unit seeds and access sides first.
     const studio=count===1;
     // A taper can clip a full-width room, even if the street-facing
     // edge itself looks wide enough. Try the smallest real suite on
     // these edges after normal-width placements have been exhausted.
     for(const fitted of b.rings?[false,true]:[false])
     for(const narrow of studio?[false,true]:[false])for(const {i,a,w,ux,uz} of faces){
       const full=studio?min(narrow?3.67:6.12,w-.24):min(6.05,w-2.84);
       const least=narrow?2.67:studio?3.72:4.2;
       if(full<least||fitted&&studio&&full<=least+.03)continue;
       const width=fitted?least:full;
       const available=2*(i%2?b.w:b.d);
       const short=!studio&&(fitted||!b.rings&&available<=2.742+max(1.512,h*.529));
       const half=studio?width*.5:1.30,front=short?1.558:1.62;
       const run=studio?0:short?max(1.451,h*.517):max(1.512,h*.529),turn=front+run;
       const minDepth=studio?(narrow?5.68:3.88):turn+(short?.943:.992);
       if(!b.rings&&available<=minDepth+(short?.098:.13))continue;
       const depth=b.rings?minDepth:max(minDepth,min(narrow?7.37:4.88,available-.165));
       const span=studio?width:width+2*half;
       const offsets=[(w-span)*.5];
       if(w>span+.64)offsets.push(.127,w-span-.127);
       if(b.rings&&w>span+3.5)offsets.push(.25*(w-span),.75*(w-span));
       for(const start of offsets)for(const dir of studio?[1]:seed&1?[1,-1]:[-1,1]){
         const l=-half-(dir<0?width:0),r=l+span,u=start-l;
         const p={key,seed,count,h,half,front,run,turn,depth,door,lintel,short,
           l,r,width,compact:true,studio,narrow,micro:true,sides:[dir],
           x:a[0]+u*ux,z:a[1]+u*uz,ux,uz,offset:u-w*.5,face:i,length:w,
           steps:studio?0:ceil(h/.36),floors:new Map()};
         if(!inOutline(b,p,l,r,depth)||meetsShop(p,shop,-half,half,depth)||!accessible(b,p))continue;
         p.ground=!studio&&meetsShop(p,shop,dir<0?l:half,dir<0?-half:r,depth)?[]:[dir];
         return p
       }
     }
     return null
   }
   function plan(b){
     if(!plans.has(b))plans.set(b,make(b));
     return plans.get(b)
   }
   // Keep the original stair, flat and shop addresses. Only the remaining
   // strips of the same elevation are available for additional stairs.
   // OldShops.expand needs plan(b), so resolve its reserved rooms only
   // once the first stair has been memoised and never from make().
   const rows=new WeakMap(),empty=[];
   function units(b){
     const p=plan(b);
     if(!p)return empty;
     let row=rows.get(b);if(row)return row;
     row=[p];
     if(p.length>=30&&p.count>1&&!b.hall&&OldHomes.select(b)){
       const shops=OldShops.units(b);
       for(const side of [-1,1]){
         const end=p.length*.5-side*p.offset-.18;
         const edge=side<0?-p.l:p.r;
         for(let centre=20;centre-5.8<end;centre+=20){
           const l=centre===20?edge+.24:centre-9.88,r=min(end,centre+9.88);
           if(r-l<6.8)continue;
           const next=fitStair(b,p,shops,side,centre,l,r);
           if(next)row.push(next)
         }
       }
       if(row.length>1){
         row.sort((a,b)=>a.offset-b.offset);
         for(let i=0;i<row.length;i++)row[i].unit=i+1
       }
     }
     rows.set(b,row);return row
   }
   function fitStair(b,p,shops,side,centre,start,end){
     // Match a full double flat first. In a taper or a short residual bay
     // leave one party wall blank and use the existing single-flat layout.
     // Test a reduced room before rejecting a blocked nominal centre.
     for(const pair of p.micro?[false]:[true,false]){
       const half=p.half,least=p.micro?4.2:p.compact?4.52:5.08;
       const maxWidth=min(p.micro?6.05:pair?7.32:7.06,(end-start-2*half)/(pair?2:1));
       if(maxWidth<least)continue;
       const fit=pair?clamp(end-centre-half,least,maxWidth):maxWidth;
       for(const width of fit>least+.28?[fit,least]:[fit]){
         for(const towards of pair?[0]:[-1,1]){
           const lo=max(centre-5.8,start+half+(towards<=0?width:0));
           const hi=min(centre+5.8,end-half-(towards>=0?width:0));
           if(lo>hi+1e-6)continue;
           const u=clamp(centre,lo,hi);
           const choices=[u];
           if(u-lo>.14)choices.push(lo);
           if(hi-u>.14)choices.push(hi);
           for(const v of choices){
             const shift=v*side,x=p.x+shift*p.ux,z=p.z+shift*p.uz;
             const sign=side*towards,l=-half-(sign<=0?width:0),r=half+(sign>=0?width:0);
             const annex=p.key+'/stair/'+side*centre;
             const a={...p,x,z,l,r,width,offset:p.offset+shift,sides:pair?[1,-1]:[sign],
               annex,seed:hash(annex),floors:new Map()};
             if(!inOutline(b,a,l,r,a.depth)||shops.some(q=>meetsShop(a,q,-half,half,a.depth))||!accessible(b,a))continue;
             a.ground=a.sides.filter(d=>!shops.some(q=>meetsShop(a,q,d<0?l:half,d<0?-half:r,a.depth)));
             return a
           }
         }
       }
     }
   }
   // The room envelopes are disjoint along U, including in a rotated
   // courtyard. An empty strip must remain solid instead of snapping to
   // either neighbouring flat.
   function at(b,x,z){
     const p=plan(b);if(!p||p.length<30)return p;
     const row=units(b);
     if(row.length===1)return p;
     const u=U(p,x,z);
     for(const a of row){
       const v=u+p.offset-a.offset;
       if(v>=a.l&&v<=a.r)return a
     }
   }
   const unitSeed=(p,k,i)=>hash((p.annex??p.key)+'/'+(k+1)+'/'+(i+1));
   // Axis-aligned boxes in the house frame describe jambs, lintels, walls,
   // furniture and landings. The same list is used for camera and gun rays.
   function storey(p,k){
     const base=k*p.h,high=base+p.h,top=high-.14,boxes=[],flats=[],plates=[];
     const add=(l,r,d,e,y,t,kind,flat=null)=>boxes.push({l,r,d,e,y,t,kind,flat});
     const plate=(l,r,d,e,y,kind)=>plates.push({l,r,d,e,y:y-.14,t:y,kind});
     const {depth,turn,run,h,compact,half,front,studio,micro,narrow}=p;
     const wall=(l,r,d,e)=>add(l,r,d,e,base,top,'wall');
     const frame=(l,r,d,e)=>add(l,r,d,e,base+2.22,top,'lintel');
     const sides=k?p.sides:p.ground;
     if(k===0){
       wall(-half,-door,.038,.137);wall(door,half,.038,.137);
       add(-door,door,.038,.137,p.lintel,top,'lintel')
     }else wall(-half,half,.038,.137);
     wall(-half,half,depth-.13,depth);
     plate(-half,half,0,p.count===1?depth:front,base,studio?'floor':'landing');
     if(!k&&p.count>1)plate(-half,half,front,depth,base,'understairs');
     if(k===p.count-1){
       // There is no upward flight above the top landing.
       if(k>0)add(-half,.026,front-(p.short?.012:.064),front+.032,base,base+1.02,'guard');
       plate(-half,half,0,depth,high,'roof')
     }else{
       plate(-half,half,turn,depth,base+h/2,'return');
       for(let i=0;i<p.steps;i++){
         const d=front+i*run/p.steps,e=front+(i+1)*run/p.steps;
         plate(-half,-.037,d,e,base+(i+1)*h/(2*p.steps),'step');
         plate(.037,half,d,e,high-i*h/(2*p.steps),'step')
       }
       add(-.051,.051,front,turn,base,high+.93,'spine')
     }
     for(const side of [-1,1]){
       const L=side<0?-half:half-.12,R=side<0?-half+.12:half;
       if(!sides.includes(side)){wall(L,R,.038,depth);continue}
       if(studio)wall(L,R,.038,depth);
       else{wall(L,R,.038,.564);wall(L,R,1.772,depth);frame(L,R,.564,1.772)}
       const i=p.sides.indexOf(side),seed=unitSeed(p,k,i),w=p.width;
       const split=narrow?depth-3.805:micro?depth-2.043-((seed>>>7)%3)*.025:
         compact?depth-2.36-((seed>>>7)%3)*.03:depth*.542+((seed>>>7)%5)*.055;
       const bath=micro?1.448+((seed>>>13)%5)*.012:compact?1.798+((seed>>>13)%5)*.034:1.864+((seed>>>13)%5)*.058;
       const mirror=narrow||!!(seed&1),edge=mirror?w-bath:bath;
       const room={side,seed,w,split,mirror,edge,number:(k+1)*100+i+1};
       flats.push(room);
       function span(l,r){return studio?[l-half,r-half]:side>0?[half+l,half+r]:[-half-r,-half-l]}
       function part(l,r,d,e){wall(...span(l,r),d,e)}
       function item(l,r,d,e,t,kind){add(...span(l,r),d,e,base,base+t,kind,room)}
       const [left,right]=span(0,w);
       if(!studio){
         plate(left,right,0,depth,base,'floor');
         if(k===p.count-1)plate(left,right,0,depth,high,'roof');
         part(0,w,depth-.13,depth);part(0,w,.038,.132);part(w-.121,w,.132,depth-.13)
       }
       if(narrow){
         // A 3 m alley house. The bathroom and the bedroom have separate
         // doors. The strip on the left is clear through to the back.
         const rear=room.rear=depth-2.054;
         part(edge-.056,edge+.056,split,rear);
         part(edge,w,rear-.06,rear+.06);
         for(const [a,b,z] of [[0,edge,rear],[edge,w,split]]){
           const centre=(a+b)*.5,lo=centre-.457,hi=centre+.457;
           part(a,lo,z-.06,z+.06);part(hi,b,z-.06,z+.06);
           frame(...span(lo,hi),z-.06,z+.06)
         }
         item(w-.843,w-.146,.197,min(2.057,split-.853),.952,'sofa');
         item(.143,.425,.196,min(2.4,split-.852),1.58,'tv');
         item(.19,2.166,depth-1.204,depth-.157,1.061,'bed');
         item(edge+.145,edge+.733,rear-.896,rear-.087,.831,'wc');
         item(edge+.781,edge+1.285,rear-.53,rear-.087,.91,'sink');
         room.doors=[edge*.5,(edge+w)*.5];room.bed=0;
         continue
       }
       part(edge-.062,edge+.062,split,depth-.13);
       // Two rear doors face a clear band in the living room.
       for(const [a,b] of [[0,edge],[edge,w]]){
         const middle=(a+b)*.5,lo=middle-.542,hi=middle+.542;
         part(a,lo,split-.064,split+.064);part(hi,b,split-.064,split+.064);
         frame(...span(lo,hi),split-.064,split+.064)
       }
       if(micro){
         item(w-.821,w-.148,.176,min(2.142,split-.857),.952,'sofa');
         if(studio)item(.149,.51,.163,min(2.507,split-.851),1.58,'tv');
         else item(.474,2.192,.182,.59,1.58,'tv');
         const u=mirror?w-bath+.145:.145,leftBed=mirror?.172:edge+.159;
         item(leftBed,leftBed+1.944,depth-1.208,depth-.157,1.061,'bed');
         item(u,u+.591,depth-.986,depth-.157,.831,'wc');
         item(u+.638,u+1.134,depth-.657,depth-.173,.91,'sink');
         room.doors=[edge*.5,(edge+w)*.5];room.bed=mirror?0:1;
         continue
       }
       item(w-1.045,w-.154,compact?.29:.677,compact?min(2.83,split-.899):2.884,.952,'sofa');
       item(studio?.143:.032,studio?.57:.476,studio?.394:compact?1.735:1.947,compact?min(3.42,split-.129):3.424,1.58,'tv');
       const leftBed=mirror?.197:edge+.18;
       item(leftBed,leftBed+(compact?2.026:1.465),depth-(compact?1.552:2.234),depth-.157,1.061,'bed');
       const u=mirror?w-bath+.24:.236;
       item(u,u+.638,depth-.997,depth-.157,.831,'wc');
       item(u+.873,u+1.451,depth-.668,depth-.173,.91,'sink');
       room.doors=[edge*.5,(edge+w)*.5];
       room.bed=mirror?0:1
     }
     return {p,k,base,top,boxes,plates,flats,stamp:0}
   }
   function level(p,k){
     if(k<0||k>=p.count)return null;
     let f=p.floors.get(k);
     if(!f){f=p.bay?Infill.storey(p,k):storey(p,k);p.floors.set(k,f);hot.add(f)}
     f.stamp=performance.now();return f
   }
   function release(p){
     if(p)for(const f of p.floors.values()){p.floors.delete(f.k);hot.delete(f)}
   }
   function sweep(now){
     for(const f of hot)if(now-f.stamp>6100){f.p.floors.delete(f.k);hot.delete(f)}
   }
   function where(p,u,d){
     if(p.count===1||d<p.front||abs(u)>p.half)return 0;
     return d>=p.turn?p.h*.5:p.h*(u<0?.5*(d-p.front)/p.run:1-.5*(d-p.front)/p.run)
   }
   // Walking uses a continuous slope at tread height. A probe on a flight
   // never sees the other flight, or the apartment under the next landing.
   function support(p,u,d,y){
     if(d<0||d>p.depth||u<p.l||u>p.r)return -Infinity;
     const lift=where(p,u,d),k=min(p.count-1-(lift>0?1:0),floor((y+.47-lift)/p.h));
     if(k<0||!k&&abs(u)>p.half&&!p.ground.includes(Math.sign(u)))return -Infinity;
     return k*p.h+lift
   }
   function floorAt(b,x,y,z,r=.29){
     const p=at(b,x,z);
     if(!p)return -Infinity;
     const u=U(p,x,z),d=D(p,x,z);
     let deck=support(p,u,d,y);
     if(!b.ruptures?.length)return deck;
     // Ground queries use a slightly narrower foot probe. A small opening
     // still has to clear the shoulders before it can cause a floor drop.
     r=max(.319,r);
     while(deck>0&&LotRupture.span(b,x,z,r,deck-.14,deck)){
       const below=support(p,u,d,deck-.51);
       if(below<0||!clear(b,x,below,z,r,1.72,.39))break;
       deck=below
     }
     return deck
   }
   function clear(b,x,y,z,r,h,step){
     if(y<-.29||!home(b))return false;
     const p=at(b,x,z);if(!p)return false;
     const u=U(p,x,z),d=D(p,x,z),head=y+h;
     const cut=b.ruptures?.length;
     if(u-r<p.l||u+r>p.r||d+r>p.depth||d< -r-.001||
       head>b.h-.13&&!(cut&&LotRupture.span(b,x,z,r,b.h-.14,b.h)))return false;
     if(d-r<.13&&(abs(u)+r>door||head>p.lintel)&&
       !(cut&&LotRupture.cleared(b,p,u,d,r,y,head,p.l,p.r,0,.137,b.h)))return false;
     const {half,front}=p;
     const lift=where(p,u,d),k=floor((y+min(.47,max(.08,step))-lift)/p.h);
     if(k<0||k>=p.count||lift>0&&k===p.count-1)return false;
     const deck=k*p.h+lift;
     if(head>deck+p.h-.135&&!(cut&&LotRupture.span(b,x,z,r,deck+p.h-.14,deck+p.h))||
       !k&&abs(u)>half&&!p.ground.includes(Math.sign(u)))return false;
     if(!cut&&d>front&&d<p.turn&&abs(u)<.051+r)return false;
     const base=clamp(floor((max(y,deck)+.045)/p.h),k,p.count-1);
     // Mid-flight at one end of a staircase can meet the next landing's
     // guardrail. Skip only the neighbouring floor slab cut for the stairs.
     for(let n=k;n<=min(p.count-1,max(base,floor(head/p.h)));n++){
       for(const q of level(p,n).boxes){
         if(q.kind==='spine'&&d<front-r||q.t<=y+.01||q.y>=head-.013)continue;
         if(max(q.l-u,0,u-q.r)**2+max(q.d-d,0,d-q.e)**2<r*r&&
           !(cut&&LotRupture.cleared(b,p,u,d,r,y,head,q.l,q.r,q.d,q.e,q.t,q.y)))return false
       }
     }
     return true
   }
   function inside(p,u,d,y){
     return d>=-.001&&d<=p.depth&&u>=p.l&&u<=p.r&&y>=-.14&&y<p.h*p.count&&
       (abs(u)<=p.half||y>=p.h-.14||p.ground.includes(Math.sign(u)))
   }
   function room(o,details=false){
     const q=fine.get(cell(o.x,o.z));if(!q)return;
     for(const b of q.lots){
       if(b.down||o.y>=b.h-.13||!home(b)||!overlapsLot(b,o.x,o.z,.01))continue;
       const p=at(b,o.x,o.z);if(!p)continue;
       const u=U(p,o.x,o.z),d=D(p,o.x,o.z);
       if(!inside(p,u,d,o.y))continue;
       const l=clamp(floor((o.y+.07)/p.h),0,p.count-1);
       const key=p.studio?level(p,l).flats[0]:abs(u)<=p.half?null:level(p,l).flats.find(f=>f.side===Math.sign(u));
       const lateral=p.studio?u+p.half:abs(u)-p.half;
       const space=key?key.number+' · '+(d<key.split?'客厅':key.rear?d>key.rear?'卧室':lateral<key.edge?'走廊':'卫生间':
          (lateral<key.edge)===key.mirror?'卧室':'卫生间'):
          (l+1)+'F · '+(p.count>1&&d>p.front?'楼梯间':'门厅');
       if(details)return key&&{b,p,u,d,unit:key,floor:level(p,l)};
       return {b,l,tag:'居民楼 · '+(p.unit?p.unit+'单元 · ':'')+space}
     }
   }
   // Undefined keeps the original exterior/shop ray. A null result means
   // the ray got through a real door without meeting an indoor solid.
   function ray(b,o,v,limit,hit){
     if(!home(b)||(!hit||hit.p.y>lintel)&&(!overlapsLot(b,o.x,o.z,.04)||o.y<0||o.y>b.h))return;
     let p=at(b,o.x,o.z);
     if(hit&&(!p||D(p,o.x,o.z)<-.045))p=at(b,hit.p.x,hit.p.z);
     if(!p)return;
     const u=U(p,o.x,o.z),d=D(p,o.x,o.z),du=v.x*p.ux+v.z*p.uz,dd=v.z*p.ux-v.x*p.uz;
     const enter=inside(p,u,d,o.y)||d>=-.045&&d<0&&abs(u)<door&&o.y<p.lintel&&dd>0;
     if(!enter&&(!hit||dd<1e-7||abs(d+dd*hit.d)>.014||abs(u+du*hit.d)>door||hit.p.y>p.lintel))return;
     const from=enter?.04:hit.d-.002;
     let t=limit,axis=-1,sign=1;
     function clip(q){
       let x0=-Infinity,x1=t,n=-1,s=0;
       for(let i=0;i<3;i++){
         const a=i===0?u:i===1?d:o.y,inc=i===0?du:i===1?dd:v.y;
         const lo=i===0?q.l:i===1?q.d:q.y,hi=i===0?q.r:i===1?q.e:q.t;
         if(abs(inc)<1e-9){if(a<lo||a>hi)return;continue}
         const start=((inc>0?lo:hi)-a)/inc;
         if(start>x0){x0=start;n=i;s=inc>0?-1:1}
         x1=min(x1,((inc>0?hi:lo)-a)/inc);
         if(x0>x1||x1<from)return
       }
       if(x0>=from&&x0<t){t=x0;axis=n;sign=s}
     }
     const initial=clamp(floor((o.y+v.y*from)/p.h),0,p.count-1);
     for(let k=max(0,initial-1);k<=min(p.count-1,initial+2);k++){
       const f=level(p,k);
       for(const q of f.boxes)clip(q);
       for(const q of f.plates)clip(q)
     }
     if(dd<0&&-d/dd<t)return hit;
     if(axis<0)return null;
     const n=axis===0?V(p.ux*sign,0,p.uz*sign):axis===1?V(-p.uz*sign,0,p.ux*sign):V(0,sign,0);
     return {d:t,n,p:o.clone().addScaledVector(v,t),o:{type:'wall',parcel:b,solid:true,dead:false,
       draw:[],x:b.x,y:b.h*.5,z:b.z,w:b.w*2,h:b.h,d:b.d*2,color:b.c}}
   }
   // Keep furniture and support queries local to a single furnished flat.
   // A through-hole at the anchor removes the seat along with its mesh.
   function intact(b,x,y,z,height){
     return !b.down&&(!b.ruptures?.length||
       !LotRupture.hole(b,x,y+height,z)&&!LotRupture.hole(b,x,y-.071,z))
   }
   return {plan,units,at,level,intersects,hash,release,sweep,room,inside,point,U,D,home,clear,floorAt,ray,intact,count:()=>hot.size}
 })();
