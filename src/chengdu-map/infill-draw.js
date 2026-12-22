 // One batch per visible floor section. The same cut registry as the
 // exterior handles the desks, chairs, partitions, steps and floor plates.
 const InfillDraw=(()=>{
   const open=new Map(),A=WalkUpPlan;
   let dirty=false,next=0,X=Infinity,Y=Infinity,Z=Infinity,todo=[];
   function paint(g,f,low){
     const {p,k,base,top}=f,{cube,wall,edge,flat,at}=WalkUps.artist(g,p);
     const seed=p.seed+k*7;
     const trim=[0x3b746e,0x466382,0x90634d,0x7d6041][seed%4];
     const tone=[0xe0d8c9,0xcdd5d4,0xd8d2c4,0xe5d7c3][(seed>>>2)%4];
     const wood=[0xa56743,0xbc8d62,0x9c704e,0x9c6245][(seed>>4)&3],iron=0x39474c;
     for(const {l,r,d,e,y,t,kind} of f.plates){
       if(kind==='step'){
         const a=l<0?d:e;
         flat(l,r,d,e,t+.017,0xb1aea1,-57);
         wall(l,r,a,t-p.h/(2*p.steps)+.012,t+.017,0x978b78);
         flat(l,r,a+(l<0?.005:-.074),a+(l<0?.074:-.005),t+.022,0xf0cd83);
         flat(l,r,d,e,y,0xc9c7be)
       }else{
         if(kind!=='roof')flat(l,r,d,e,t+.018,kind==='return'?0xbab6a3:0xcdb899,-57);
         if(y>0)flat(l,r,d,e,y-.003,0xe8e3d7);
         if(kind==='return')wall(l,r,d,y,t,0xb8b6aa)
       }
     }
     // Dotted strip and floor number guide the turn on both landings.
     if(p.stairs){
       const y=base+1.62,sign=0x28575b;
       edge(p.r-.114,.414,1.102,y-.29,y+.29,sign);
       const label=String(k+1);
       for(let i=0;i<label.length;i++){
         const v=.758+(i+.5-label.length*.5)*.192;
         WalkUps.enamel(+label[i],(l,r,a,b)=>edge(p.r-.125,v+l*1.66,v+r*1.66,y+a*1.81,y+b*1.81,0xf9ecd2),1)
       }
       flat(-.56,.56,.56,.775,top-.027,0xffedc7,-3);
       if(k+1<p.count)for(const side of [-1,1]){
         const x=side*(p.half-.137),d=p.front+.018,e=p.turn-.033;
         const a=base+(side<0?0:p.h)+.922,b=base+p.h*.5+.922;
         for(const c of [x-.035,x+.035])g.quad(at(c,a,d),at(c,b,e),at(c,b+.072,e),at(c,a+.072,d),wood,-56);
         g.quad(at(x-.035,a+.072,d),at(x-.035,b+.072,e),at(x+.035,b+.072,e),at(x+.035,a+.072,d),0xb47947,-56);
         if(!low)for(const t of [.1,.5,.9]){
           const y=mix(a,b,t),v=mix(d,e,t);
           cube(x-.034,x+.034,v-.027,v+.027,y-.166,y,iron);
           cube(min(x,side*p.half),max(x,side*p.half),v-.027,v+.027,y-.166,y-.115,iron)
         }
       }
     }
     // The ceiling above the exposed floor is drawn with its upper slab
     // whenever present. No second coplanar surface between two floors.
     let n=0;
     for(const {l,r,d,e,y,t,kind} of f.boxes){
       const u=(l+r)/2,v=(d+e)/2;
       if(kind==='wall'||kind==='lintel'){
         cube(l,r,d,e,y,t,kind==='wall'?tone:trim);
         if(kind==='lintel'){
           for(const a of [l,r])cube(a-.034,a+.034,d-.022,e+.022,base+.022,y+.034,wood)
         }else if(!low){
           if(r-l>e-d)for(const s of [d-.009,e+.009])wall(l,r,s,y+.024,y+.146,trim);
           else for(const a of [l-.009,r+.009])edge(a,d,e,y+.024,y+.146,trim)
         }
       }else if(kind==='guard'||kind==='spine'){
         cube(l,r,d,e,y,t-.07,kind==='guard'?trim:0xb4b6ab);
         cube(l-.021,r+.021,d-.012,e+.012,t-.07,t,wood)
       }else if(kind==='desk'){
         const color=[0xe4bb80,0xc49764,0xdeb786,0xcb9460][(seed+n++)%4];
         cube(l,r,d,e,t-.093,t,color);
         for(const x of [l+.078,r-.078])cube(x-.042,x+.042,d+.066,e-.066,y,t-.093,iron);
         cube(l+.124,r-.124,e-.156,e-.097,y+.328,t-.097,wood);
         if(!low){
           // Papers, closed notebooks and a pinboard face the doorway.
           cube(u-.54,u-.09,d+.092,d+.474,t+.003,t+.035,0xf6f0d9);
           for(let j=0;j<3;j++)flat(u-.48,u-.19,d+.19+j*.045,d+.207+j*.045,t+.04,0x89969a);
           for(let j=0;j<4;j++){
             const x=u-.664+j*.089,height=.255+((seed+j*7)%4)*.049;
             cube(x,x+.081,e-.222,e-.044,t+.001,t+height,[trim,0xbf6842,0xd6a557,0x486282][j])
           }
           cube(u+.183,u+.585,d+.206,d+.534,t+.003,t+.083,trim);
           wall(l+.103,r-.103,p.depth-.116,t+.31,t+.929,wood);
           wall(l+.152,r-.152,p.depth-.121,t+.358,t+.882,trim);
           wall(u-.4,u-.077,p.depth-.131,t+.48,t+.814,0xf6eac9);
           wall(u+.063,u+.32,p.depth-.131,t+.413,t+.747,0xe0b474)
         }
         const light=max(p.front+.315,v-1.35);
         if(light<p.depth-.34)flat(u-.53,u+.53,light-.125,light+.125,top-.022,0xffe6b6,-3)
       }else if(kind==='chair'){
         cube(l,r,d,e,y+.396,y+.487,trim);
         cube(l,r,d,d+.093,y+.49,t,wood);
         for(const x of [l+.061,r-.061]){
           if(low)cube(x-.033,x+.033,d+.068,e-.068,y,y+.396,iron);
           else for(const z of [d+.074,e-.074])cube(x-.035,x+.035,z-.035,z+.035,y,y+.396,iron)
         }
         if(!low)wall(l+.053,r-.053,d-.006,y+.57,t-.05,trim)
       }
     }
   }
   function attach(b,tile){
     if(open.get(b)?.tile!==tile){
       drop(b);open.set(b,{b,tile,visible:new Map()})
     }
     dirty=true
   }
   function drop(b){
     const q=open.get(b);if(!q)return;
     for(const mesh of q.visible.values())WalkUps.remove(mesh);
     q.visible.clear();open.delete(b);dirty=true;
     if(!open.size)todo=[]
   }
   function retire(tile){for(const q of open.values())if(q.tile===tile)drop(q.b)}
   function scan(x,z,y,low,now){
     const jobs=[],reach=low?38:66;
     for(const q of open.values()){
       const {b,tile}=q;
       if(!b.ruptures?.length||b.down||!tile.mesh){drop(b);continue}
       if(y>b.h+reach||abs(b.x-x)>b.w+b.d+reach||abs(b.z-z)>b.w+b.d+reach)continue;
       for(const p of Infill.layout(b)){
         const u=A.U(p,x,z),d=A.D(p,x,z);
         const r=hypot(max(0,p.l-u,u-p.r),max(0,-d,d-p.depth));
         if(r>reach)continue;
         const floors=new Set();
         const add=k=>{if(k>=0&&k<p.count)floors.add(k)};
         if(r<12){
           const k=min(p.count-1,floor(y/p.h));add(k);add(k-1);add(k+1)
         }
         for(const c of b.ruptures){
           const X=A.U(p,c.x,c.z),Z=A.D(p,c.x,c.z);
           if(hypot(max(0,p.l-X,X-p.r),max(0,-Z,Z-p.depth))>14+c.r)continue;
           for(let i=floor((c.y-c.r)/p.h);i<=floor((c.y+c.r)/p.h)+1;i++)add(i)
         }
         for(const k of floors)jobs.push({q,p,k,d:r+abs(y-k*p.h)*.61})
       }
     }
     jobs.sort((a,b)=>a.d-b.d);
     const want=new Set(),list=[];
     for(const j of jobs.slice(0,low?14:30)){
       j.f=A.level(j.p,j.k);
       want.add(j.f);
       if(!j.q.visible.has(j.f))list.push(j)
     }
     for(const q of open.values())for(const [f,m] of q.visible)if(!want.has(f)){
       WalkUps.remove(m);q.visible.delete(f)
     }
     X=x;Z=z;Y=y;next=now+430;todo=list.reverse();dirty=false
   }
   function update(x,z,y){
     if(!open.size)return;
     const now=performance.now(),low=isTouch||budget.tier<2;
     if(dirty||now>=next||abs(x-X)+abs(z-Z)+abs(y-Y)>2.26)scan(x,z,y,low,now);
     const job=todo.pop();if(!job)return;
     const {q,p,k,f}=job;
     if(!q.tile.mesh||q.b.down||open.get(q.b)!==q)return;
     const g=new Batch();paint(g,f,low);
     q.visible.set(f,WalkUps.put(q,g,'楼内隔间 '+p.key+' / '+(k+1)+'F'))
   }
   function stats(){
     let rooms=0,floors=0,stairs=0,triangles=0;
     for(const q of open.values())for(const [f,m] of q.visible){
       floors++;rooms+=f.rooms;
       if(f.p.stairs&&f.k+1<f.p.count)stairs++;
       triangles+=(m.geometry.index.count||0)/3
     }
     return {rooms,floors,stairs,triangles,open:open.size}
   }
   return {attach,drop,retire,update,stats}
 })();
