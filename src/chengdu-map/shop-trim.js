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
   // Display stock sits on the actual boards, clear of the entrance.
   function showcase(g,p,l,r,h,k,low){
     const {wall,edge,flat}=parts(g,p);
     const fruit=k===0||k===4,tea=k===3||k===7;
     const produce=k===4?[0x7f9949,0x719448,0xc6532f,0xb6ba52]:[0xeb9534,0xca422a,0x9aaf42,0xe9b237];
     const wood=tea?0x744426:0x976944;
     wall(l,r,.049,h,-.044,tea?0x49321d:0x483b2d);
     const bottom=fruit?.58:.411,rows=low?2:3,step=(h-bottom-.076)/rows;
     const cols=clamp(floor((r-l)/(fruit?.32:.38)),1,low?3:4);
     wall(l+.027,r-.027,.065,bottom,-.147,wood);
     wall(l+.061,r-.061,.106,bottom-.047,-.154,tea?0x523328:0x75503b);
     for(const x of [l,r])edge(x,.052,h,-.229,-.04,wood);
     for(let j=0;j<rows;j++){
       const y=bottom+j*step;
       flat(l,r,y,-.235,-.043,0xbb8355);
       wall(l,r,y-.057,y,-.235,wood);
       if(fruit)wall(l,r,y,y+.067,-.228,0xc88d54);
       for(let i=0;i<cols;i++){
         const x=l+(i+.5)*(r-l)/cols,w=min(.145,(r-l)/cols*.424);
         const seed=k+j*3+i;
         if(fruit){
           const b=min(w,.126),D=-.132,c=produce[(j+(i>>1))%4],n=low?6:8;
           const mid=P(p,x,y+b,D-.082),back=P(p,x,y+b,D+.071);
           // A broad, rounded silhouette with a raised shoulder reads as
           // fruit even from the end of the street and from inside the shop.
           let previous;
           for(let k=0;k<=n;k++){
             const a=TAU*((k%n)+.5)/n,s=sin(a);
             const v=P(p,x+b*cos(a),y+b*(1+s/cos(PI/n)),D);
             if(previous){g.triangle(previous,v,mid,c);g.triangle(v,previous,back,c)}
             previous=v
           }
           if(i%2===0&&!low)g.quad(P(p,x,y+2*b-.012,D),P(p,x+.034,y+2*b+.04,D+.015),
             P(p,x+.109,y+2*b+.047,D-.036),P(p,x+.067,y+2*b-.005,D-.026),0x6d953d)
         }else{
           const top=y+step*(.57+.103*(seed%3)),c=shelf[seed%8];
           wall(x-w,x+w,y,top,-.18,c);
           for(const a of [x-w,x+w])edge(a,y,top,-.18,-.049,c);
           flat(x-w,x+w,top,-.18,-.049,0xd3ba83);
           wall(x-w*.72,x+w*.72,y+.067,top-.062,-.187,0xe9daae);
           if(!low)wall(x-w*.42,x+w*.42,y+.107,y+.132,-.193,tea?0x6d4428:c)
         }
       }
     }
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
         showcase(g,p,l,r,h,k,low)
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
     ShopDisplay.draw(g,p,low,parts(g,p));
     if(!p.shelves[3]&&w-a>.4)plant((w+a)*.5,.035,-.189,p.s)
   }
   function elevation(g,p,f,low,start,rooms){
     const profile={x:f.mx,z:f.mz,ux:f.ux,uz:f.uz};
     const {wall,edge,flat,beam,cube,plant}=parts(g,profile);
     const n=max(1,round(f.length/3.35)),bay=f.length/n,h=p.height,top=h+.365;
     const s=p.s+f.i*37,anchor=p.slot,cap=n<=8?8:low?5:8;
     for(let i=start;i<min(n,start+cap);i++){
       const u=(i+.5)*bay-.5*f.length,l=u-bay*.447,r=u+bay*.447;
       const m=(s+349*i)>>>0;
       if(rooms.some(q=>q.faces[0].i===f.i&&i>=q.slot&&i<q.slot+q.n))continue;
       const c=tile[m%5],trim=m%2?0x60767a:0x828c80;
       // Shallow projecting pilasters give even a closed door real reveals.
       wall(u-bay*.5,u+bay*.5,.012,p.h,-.009,c);
       if(g.index.length>3*(low?2720:3850)){
         wall(l,r,.046,h,-.035,trim);
         beam(l,r,h-.06,top,-.163,0x43535b);
         continue
       }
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
         showcase(g,profile,l+.076,r-.076,h-.077,m%8,true);
         for(const x of [l+.068,r-.068])beam(x-.032,x+.032,.09,h,-.229,0x574236);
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
   }
   // Follow the player along long buildings, not the first doorway. Keep
   // stock on both sides of a short street view, with only one full set.
   function focus(p,x,z,low,prior){
     const rooms=p.rooms||(p.open?[p]:[]),starts=[];
     const rank=q=>hypot(q.x-x,q.z-z)-(q===prior ? .95 : 0);
     const close=rooms.filter(q=>rank(q)<(low?14:18));
     close.sort((a,b)=>rank(a)-rank(b));
     if(close.length>2)close.length=2;
     const distance=f=>hypot(max(0,abs((x-f.mx)*f.ux+(z-f.mz)*f.uz)-f.length*.5),
       (z-f.mz)*f.ux-(x-f.mx)*f.uz);
     const faces=p.faces.slice().sort((a,b)=>distance(a)-distance(b));
     for(const f of faces){
       const n=max(1,round(f.length/3.35)),cap=n<=8?8:low||f!==faces[0]?5:8;
       const i=n*(.5+((x-f.mx)*f.ux+(z-f.mz)*f.uz)/f.length);
       starts.push(clamp(round((i-cap*.5)/3)*3,0,max(0,n-cap)))
     }
     return {close,rooms,starts,faces,key:(low?'L':'H')+faces[0].i+'|'+starts.join('/')+'|'+close.map(q=>q.id).join('/')}
   }
   function draw(g,p,low,view=focus(p,p.x,p.z,low)){
     const {close,rooms,starts,faces}=view;
     for(let i=0;i<close.length;i++)interior(g,close[i],low||i>0);
     for(let i=0;i<faces.length;i++){
       const f=faces[i];
       if(f.i!==p.homeFace)elevation(g,p,f,low||i>0,starts[i],rooms)
     }
     const blade=p.original||p;
     if(typeof OldCourts!=='undefined'&&(!p.rooms||blade.open))
       OldCourts.shop(g,blade,low,parts(g,blade))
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
       const {b,p,t,mesh,view}=pending[cursor];pending[cursor++]=null;
       const prev=nearby.get(b);
       if(!mesh||t.mesh!==mesh||t.level!==3||b.down||prev?.shopKey===view.key)continue;
       const g=new Batch();draw(g,p,small,view);
       const m=g.finish();
       if(prev)drop(b,prev);
       if(m){
         m.shopKey=view.key;m.primaryShop=view.close[0];m.name='街铺 '+p.id;
         mesh.add(m);nearby.set(b,m);LotRupture.register(m,b)
       }
       if(!--limit)break
     }
     if(cursor===pending.length&&cursor){pending=[];cursor=0}
   }
   function update(x,z,y,managed=false){
     const low=isTouch||budget.tier<2,range=low?39:55;
     // Retain the previous tier until its replacement is ready. On a
     // slow frame, deleting all batches here would expose a blank recess.
     for(const [b,m] of nearby)if(b.down)drop(b,m);
     const now=performance.now();
     if(low===small&&version===served&&abs(lastX-x)+abs(lastZ-z)+abs(lastY-y)<4.6&&now<next){
       if(!managed)pump(Infinity,Infinity);
       return
     }
     small=low;
     lastX=x;lastZ=z;lastY=y;version=served;next=now+1250;
     const list=[];
     if(y<range+10)nearLots(x,z,range+10,b=>{
       if(b.down||b.hall||!(b.survey&&b.variant<=2||OldHomes.select(b)))return;
       const t=tiles.get(id(floor(b.x/tileSpan),floor(b.z/tileSpan)));
       if(t?.level!==3||!t.mesh)return;
       const p=OldShops.frontage(b);
       if(!p||p.hall)return;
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
       const view=focus(p,x,z,low,nearby.get(b)?.primaryShop);
       if(nearby.get(b)?.shopKey!==view.key)pending.push({b,p,t,mesh:t.mesh,view})
     }
     if(!managed)pump(Infinity,Infinity);
     for(const [b,m] of nearby)if(!wanted.has(b))drop(b,m)
   }
   return {draw,update,retire,pump,get queued(){return pending.length-cursor}}
 })();
