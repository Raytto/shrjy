 // Close-only details share the street material. The opening, solid
 // furniture and the room itself are part of the destructible building,
 // independent of this cache or the device's graphics settings.
 const ShopTrim=(()=>{
   const nearby=new Map(),P=OldShops.point;
   let lastX=Infinity,lastZ=Infinity,lastY=Infinity,version=-1,next=0,small;
   const shelf=[0xdc924d,0xa23e3b,0xe5c255,0xcaba92,0x447455,0x8f4533,0x6e8eaf,0xffeac1];
   const tile=[0xd5d1bd,0xb6bab2,0xbcb099,0x9eacae,0xc2c4af];
   function parts(g,p){
     const wall=(l,r,a,b,d,c,m=0)=>g.quad(P(p,r,a,d),P(p,l,a,d),P(p,l,b,d),P(p,r,b,d),c,m,1,1);
     const edge=(u,a,b,d,e,c,m=0)=>g.quad(P(p,u,a,d),P(p,u,a,e),P(p,u,b,e),P(p,u,b,d),c,m);
     const flat=(l,r,y,d,e,c,m=0)=>g.quad(P(p,l,y,d),P(p,r,y,d),P(p,r,y,e),P(p,l,y,e),c,m);
     function cube(l,r,a,b,d,e,c,m=0){
       wall(l,r,a,b,d,c,m);wall(l,r,a,b,e,c,m);
       edge(l,a,b,d,e,c,m);edge(r,a,b,d,e,c,m);
       flat(l,r,b,d,e,c,m);flat(l,r,a,d,e,c,m)
     }
     function beam(l,r,a,b,d,c){
       wall(l,r,a,b,d,c);flat(l,r,b,d,.004,c);
       edge(l,a,b,d,.004,c);edge(r,a,b,d,.004,c)
     }
     function plant(u,y,d,m){
       const earth=m%2?0xa05b40:0xaa825e;
       cube(u-.104,u+.104,y,y+.236,d-.106,d+.106,earth);
       cube(u-.128,u+.128,y+.215,y+.268,d-.122,d+.122,0xc8895d);
       flat(u-.102,u+.102,y+.273,d-.093,d+.093,0x42372b);
       for(let j=0;j<8;j++){
         const a=j*2.4,l=cos(a)*(.16+j*.009),r=sin(a)*.16;
         const h=y+.476+((m+j*3)%5)*.07,U=u+.61*l,D=d+.45*r;
         g.quad(P(p,u,y+.248,d),P(p,U-.072,h-.135,D+.052),P(p,u+l,h,d+r),
           P(p,U+.063,h-.124,D-.07),[0x496b38,0x769c4c,0x315f3f,0x5c8747][j%4]);
         if(m%3===1&&j%2===0){
           const v=u+l;
           g.quad(P(p,v-.049,h,d+r),P(p,v,h+.048,d+r),P(p,v+.055,h,d+r),P(p,v,h-.041,d+r-.022),
              j%4?0xe65f5c:0xf5a18d)
         }
       }
     }
     return {wall,flat,edge,cube,beam,plant}
   }
   function interior(g,p,low){
     const {wall,edge,flat,cube,plant}=parts(g,p);
     const {w,depth:d,height:h,ceiling:c,door:a,style:k}=p;
     // Timber door returns and an open shutter rolled above the lintel.
     for(const side of [-1,1]){
       const u=a*side;
       cube(u-.043,u+.043,.125,h,-.083,.084,0x704131);
       wall(u-.017,u+.017,.205,h-.051,-.087,0xebac69);
       if(w-a>.47){
         const l=side>0?a+.08:-w,r=side>0?w:-a-.08;
         wall(l,r,.045,h,-.044,0x3b4b46);
         wall(l+.047,r-.047,.49,h-.08,-.05,8+((k+3)%8),-55);
         for(let j=0;j<4;j++){
           const y=.443+j*.424;
           cube(l,r,y,y+.061,-.137,-.048,0xa17345,-56)
         }
         const n=low?3:6;
         for(let j=0;j<n;j++){
           const x=l+(r-l)*(j+.5)/n,b=(r-l)/n*.367;
           cube(x-b,x+b,.51,.68+(j%3)*.04,-.142,-.061,shelf[(k+j)%8],-56);
           wall(x-b,x+b,.55,.606,-.147,0xe1c791)
         }
       }
     }
     cube(-a,a,h-.064,h+.059,-.082,.069,0x777d7a);
     for(let j=0;j<3;j++)wall(-a,a,h-.046+j*.025,h-.039+j*.025,-.086,0xaab3aa);
     flat(-a,a,.037,-.183,.081,0xaaa69b);
     flat(-a+.101,a-.1,.033,.118,.615,0x884336);
     for(const side of [-1,1])flat(-a+.166,a-.166,.036,.362+side*.19,.388+side*.19,0xce9560);
     cube(-w+.07,w-.07,c-.411,c-.067,d-.185,d-.021,0xb49067,-56);
     wall(-.96,.96,c-.388,c-.086,d-.191,k,-55);
     for(const u of [-.77,.77])cube(u-.018,u+.018,c-.199,c,.99,1.025,0x714837);
     cube(-.94,.94,c-.154,c-.081,.944,1.195,0x7b786d);
     flat(-.86,.86,c-.158,.969,1.158,0xffedb9,-3);
     cube(-w+.07,w-.07,.156,.197,d-.51,d-.409,0x8b643c);
     const [l,r,t]=p.shelves[0],rows=low?3:4,cols=low?8:12;
     // Do not let the billboard show through the real stock when close.
     wall(l,r,.073,2.047,t-.011,0x533d2e,-56);
     for(let i=0;i<=4;i++){
       const x=mix(l,r,i*.25);
       cube(x-.028,x+.028,.061,2.086,t-.086,t-.014,0x986543,-56)
     }
     cube(l,r,1.981,2.061,t-.095,t-.013,0x825532,-56);
     for(let row=0;row<rows;row++){
       const y=.165+row*(1.82/rows);
       cube(l,r,y,y+.063,t-.135,t-.014,0xb9946a,-56);
       for(let j=0;j<cols;j++){
         const x=l+(j+.5)*(r-l)/cols,m=(k+row*3+floor(j*.5))%8;
         const wide=(j+row*3+k)%5>1;
         const b=min(wide?.174:.103,.386*(r-l)/cols),top=y+.275+.042*(m%3);
         const z=t-.112-.009*(j%3);
         cube(x-b,x+b,y+.064,top,z,t-.019,shelf[m],-56);
         wall(x-b*.68,x+b*.68,y+.121,y+.212,z-.003,0xf5dfb0,-56);
         wall(x-b*.38,x+b*.38,y+.167,y+.184,z-.006,0x914633);
         wall(x-b*.48,x+b*.48,y+.138,y+.147,z-.006,0x64502f);
         if(!wide)cube(x-b*.66,x+b*.66,top,top+.053,z+.011,t-.027,0xfff3bd,-56);
         else wall(x-b,x+b,top-.034,top-.013,z-.004,0xe0ad69,-56);
         if(j%2===0)wall(x-.065,x+.065,y+.01,y+.053,t-.141,0xffdaa4,-56)
       }
     }
     for(const side of [-1,1]){
       const x=side*(w-.469);
       for(let j=0;j<4;j++){
         const y=.137+j*.417;
         flat(x-.036,x+.036,y,.665,d-.59,0xaf8054);
         edge(x-side*.037,y-.037,y,.665,d-.59,0xcfac75,-56)
       }
       for(const z of [.669,d-.58])cube(x-.048,x+.048,0,1.68,z-.026,z+.025,0x6e5341)
     }
     const counter=p.shelves[3];
     if(counter){
       const [a,b,u,,height]=counter;
       cube(a+.08,b-.06,height+.024,height+.081,u+.16,u+.503,0x343f3e);
       cube(a+.146,b-.124,height+.079,height+.332,u+.396,u+.454,0x283743);
       wall(a+.167,b-.145,height+.093,height+.313,u+.393,0x579594,-7);
       plant((a+b)/2,height+.025,u+1.285,p.s)
     }else if(w-a>.4)plant((w+a)*.5,.035,-.129,p.s)
   }
   function elevation(g,p,f,low){
     const profile={x:f.mx,z:f.mz,ux:f.ux,uz:f.uz};
     const {wall,edge,flat,beam,cube,plant}=parts(g,profile);
     const n=max(1,round(f.length/3.35)),bay=f.length/n,h=p.height,top=h+.365;
     const primary=f===p.faces[0],s=p.s+f.i*37;
     const anchor=primary?p.slot:(s>>>8)%n,cap=low?5:8;
     const start=clamp(anchor-floor(cap*.5),0,max(0,n-cap));
     for(let i=start;i<min(n,start+cap);i++){
       const u=(i+.5)*bay-.5*f.length,l=u-bay*.447,r=u+bay*.447;
       const m=(s+349*i)>>>0;
       if(primary&&p.open&&i>=p.slot&&i<p.slot+p.n)continue;
       const c=tile[m%5],trim=m%2?0x60767a:0x828c80;
       // Shallow projecting pilasters give even a closed door real reveals.
       for(const x of [l,r]){
         beam(x-.064,x+.064,.027,top,-.149,c);
         beam(x-.079,x+.079,.012,.275,-.17,0x726e61)
       }
       flat(l,r,.029,-.184,.012,0x918877);
       if((m>>>1)%4<2){
         const y=m%3===0?.612:.127;
         wall(l,r,.034,h,-.018,0x303738);
         wall(l+.092,r-.092,y,h,-.055,trim);
         const rows=low?10:17;
         for(let j=0;j<rows;j++){
           const a=y+(h-y)*j/rows;
           wall(l+.1,r-.1,a,a+.023,-.059,0x374649);
           g.quad(P(profile,r-.105,a+.025,-.062),P(profile,l+.105,a+.025,-.062),
             P(profile,l+.105,a+.054,-.092),P(profile,r-.105,a+.054,-.092),0xb8bcb1)
         }
         beam(l+.089,r-.089,y-.056,y+.028,-.113,0x475555);
         beam(l,r,h-.08,top,-.173,trim);
         wall(l+.06,r-.06,top-.097,top-.067,-.178,0xabb1a6);
         cube(u-.145,u+.145,y-.012,y+.062,-.155,-.096,0xb2aaa0);
         if(m%3===0)plant(l+.32,.035,-.124,m)
       }else if(m%3===1){
         wall(l,r,.035,h,-.021,0x383e39);
         wall(l+.09,r-.09,.198,h-.146,-.033,8+(m%8),-55);
         for(let j=0;j<3;j++)beam(l+.052,r-.052,.135+j*.599,.194+j*.599,-.168,0x916742);
         for(const x of [l+.132,u,r-.132])beam(x-.034,x+.034,.09,h,-.137,0x574236);
         wall(l,r,h-.05,top,-.161,m%8,-55);
         flat(l,r,h-.05,-.169,.01,0x67574c);
         if(!low)plant(r-.28,.035,-.15,m)
       }else{
         wall(l,r,.019,h,-.018,0x423c31);
         for(const x of [u-bay*.202,u+bay*.202]){
           const w=bay*.191;
           beam(x-w,x+w,.025,h-.084,-.072,trim);
           wall(x-w+.067,x+w-.067,h*.424,h-.17,-.077,0x35494e);
           for(const y of [.22,h*.413,h*.783])beam(x-w+.041,x+w-.041,y,y+.033,-.088,0xbcb8a1)
         }
         for(const x of [u-.112,u+.112])cube(x-.023,x+.023,.794,1.113,-.126,-.073,0xd0b57c);
         beam(l,r,h-.079,top,-.179,c);
         wall(r-.44,r-.078,h+.034,h+.201,-.184,0x307575);
         if(!low||i===anchor)plant(r-.247,.035,-.141,m)
       }
     }
     if(primary&&p.h>=2.94){
       // Keep the condenser under the upper sill, outside the existing
       // window grilles. Its vent slats break up the silhouette at street level.
       const x=(anchor+.5)*bay-.5*f.length,y=p.h+.046;
       wall(x-.45*bay,x+.45*bay,p.h,p.h+.638,-.009,0xb9b6aa);
       cube(x-.46,x+.46,y,y+.512,-.334,-.012,0xd1ceba);
       wall(x-.394,x+.162,y+.043,y+.461,-.339,0x576363);
       for(let j=0;j<6;j++)beam(x-.411,x+.169,y+.072+j*.064,y+.091+j*.064,-.352,0xb2b4a5);
       wall(x+.247,x+.369,y+.364,y+.43,-.344,0x427981);
       for(const dx of [-.333,.309])edge(x+dx,y-.065,y,-.342,-.012,0x636557)
     }
   }
   function draw(g,p,low){
     if(p.open)interior(g,p,low);
     elevation(g,p,p.faces[0],low);
     if(p.faces[1])elevation(g,p,p.faces[1],true);
     if(typeof OldCourts!=='undefined')OldCourts.shop(g,p,low,parts(g,p))
   }
   function drop(b,mesh){
     mesh.unregisterCut?.();mesh.parent?.remove(mesh);mesh.geometry.dispose();nearby.delete(b)
   }
   function retire(t){
     // Never keep a retired tile's geometry alive through the work queue.
     for(let i=cursor;i<pending.length;i++)if(pending[i].t===t)pending[i].mesh=null;
     if(t.mesh)for(const [b,m] of nearby)if(m.parent===t.mesh)drop(b,m)
   }
   // These are decorative batches only. The room, opening, collision
   // furniture and destructible shell are committed with the parent tile.
   let pending=[],cursor=0;
   function pump(end,limit=1){
     while(cursor<pending.length&&performance.now()<end){
       const {b,p,t,mesh}=pending[cursor];pending[cursor++]=null;
       if(!mesh||t.mesh!==mesh||t.level!==3||b.down||nearby.has(b))continue;
       const g=new Batch();draw(g,p,small);
       const m=g.finish();
       if(m){m.name='街铺 '+p.id;mesh.add(m);nearby.set(b,m);LotRupture.register(m,b)}
       if(!--limit)break
     }
     if(cursor===pending.length&&cursor){pending=[];cursor=0}
   }
   function update(x,z,y,managed=false){
     const low=isTouch||budget.tier<2,range=low?39:55;
     for(const [b,m] of nearby)if(b.down||low!==small)drop(b,m);
     const now=performance.now();
     if(low===small&&version===served&&abs(lastX-x)+abs(lastZ-z)+abs(lastY-y)<4.6&&now<next){
       if(!managed)pump(Infinity,Infinity);
       return
     }
     small=low;
     lastX=x;lastZ=z;lastY=y;version=served;next=now+1250;
     const list=[];
     if(y<range+10)nearLots(x,z,range+10,b=>{
       if(!OldHomes.select(b))return;
       const t=tiles.get(id(floor(b.x/tileSpan),floor(b.z/tileSpan)));
       if(t?.level!==3||!t.mesh)return;
       const p=OldShops.plan(b);
       if(!p)return;
       let d=Infinity;
       for(const f of p.faces){
         const dx=x-f.mx,dz=z-f.mz;
         d=min(d,hypot(max(0,abs(dx*f.ux+dz*f.uz)-f.length*.5),dz*f.ux-dx*f.uz,y-2))
       }
       if(nearby.has(b))d-=6;
       if(d<range)list.push({b,p,t,d})
     });
     list.sort((a,b)=>a.d-b.d);
     const wanted=new Set();
     pending=[];cursor=0;
     for(const {b,p,t} of list.slice(0,low?9:14)){
       wanted.add(b);
       if(!nearby.has(b))pending.push({b,p,t,mesh:t.mesh})
     }
     if(!managed)pump(Infinity,Infinity);
     for(const [b,m] of nearby)if(!wanted.has(b))drop(b,m)
   }
   return {draw,update,retire,pump,get queued(){return pending.length-cursor}}
 })();
