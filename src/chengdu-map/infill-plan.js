 // Private rooms behind the unoccupied portions of ordinary facades.
 // They are unreachable through intact masonry. Delay both the plan and
 // the drawing until the first cut, using only stable plot data as input.
 const Infill=(()=>{
   const cache=new WeakMap(),A=WalkUpPlan,{U,D,point}=A;
   function layout(b){
     if(!b.ruptures?.length||b.down||b.factory||b.cottage||b.hall||b.variant>=7||b.skins||
        b.h<2.4||min(b.w,b.d)<1.23)return [];
     if(cache.has(b))return cache.get(b);
     const units=A.units(b),shops=OldShops.units(b),loop=Survey.outline.call(b);
     const ux=units[0]?.ux??b.co,uz=units[0]?.uz??b.si;
     const frame={x:b.x,z:b.z,ux,uz};
     // A room must fit wholly inside one unobstructed rectangle, including
     // its back corners. Treat every courtyard ring as a real boundary.
     const lines=[];
     let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity;
     for(const ring of loop){
       let [x,z]=ring.at(-1),u=U(frame,x,z),d=D(frame,x,z);
       for(const [x,z] of ring){
         const v=U(frame,x,z),e=D(frame,x,z);
         left=min(left,v);right=max(right,v);near=min(near,e);far=max(far,e);
         if(b.rings)lines.push([u,d,v,e]);
         u=v;d=e
       }
     }
     const reserved=[];
     // Reserve the entire volume of each numbered stack, including shop
     // ceilings and access to the first landing, independently of LOD.
     for(const p of [...units,...shops]){
       let l=Infinity,r=-Infinity,f=Infinity,e=-Infinity;
       for(const u of [p.l??-p.w,p.r??p.w])for(const d of [0,p.depth]){
         const [x,,z]=point(p,u,0,d),v=U(frame,x,z),w=D(frame,x,z);
         l=min(l,v);r=max(r,v);f=min(f,w);e=max(e,w)
       }
       reserved.push([l-.026,r+.026,f-.026,e+.026])
     }
     function axis(l,r,i){
       const a=[l+.035,r-.035];
       for(const q of reserved)for(const k of [i,i+1])if(q[k]>a[0]&&q[k]<a[1])a.push(q[k]);
       a.sort((a,b)=>a-b);
       const v=[a[0]],step=max(1.31,(r-l)/32);
       for(const u of a){
         const f=v.at(-1);if(u-f<.0001)continue;
         const n=b.rings?ceil((u-f)/step):1;
         for(let j=1;j<=n;j++)v.push(mix(f,u,j/n))
       }
       return v
     }
     const X=axis(left,right,0),Z=axis(near,far,2),nx=X.length-1,nz=Z.length-1;
     function free(l,r,f,e){
       for(const q of reserved)if(q[0]<r-.001&&q[1]>l+.001&&q[2]<e-.001&&q[3]>f+.001)return false;
       if(!b.rings)return true;
       const [x,,z]=point(frame,(l+r)/2,0,(f+e)/2);
       if(b.distance(x,z)>.001)return false;
       for(const [u,v,w,d] of lines)
         if(A.intersects(l-.012,r+.012,f-.012,e+.012,u,v,w,d))return false;
       return true
     }
     const grid=Array.from({length:nz},(_,j)=>Array.from({length:nx},(_,i)=>free(X[i],X[i+1],Z[j],Z[j+1])));
     // Extract largest empty rectangles, not just a centre sample. A wing
     // ending at a staggered courtyard gets a shorter row of rooms.
     const result=[];
     const count=units[0]?.count??(b.levels&&b.h/b.levels>=2.4&&b.h/b.levels<=4.6?
       b.levels:max(1,round(b.h/3.36))),h=b.h/count;
     for(let n=0;n<18&&h>=2.4-1e-6;n++){
       let best=0,pick;
       for(let f=0;f<nz;f++){
         const blocked=new Uint8Array(nx+1);blocked[nx]=1;
         for(let e=f;e<nz;e++){
           let l=0;
           for(let i=0;i<=nx;i++){
             if(!blocked[i]&&grid[e][i])continue;
             blocked[i]=1;
             const w=X[i]-X[l],d=Z[e+1]-Z[f];
             if(min(w,d)>=2.46&&w*d>best){
               best=w*d;pick=[l,i,f,e+1]
             }
             l=i+1
           }
         }
       }
       if(!pick)break;
       const [l,r,f,e]=pick;
       for(let j=f;j<e;j++)grid[j].fill(false,l,r);
       rows(result,b,frame,X[l],X[r],Z[f],Z[e],count,h)
     }
     cache.set(b,result);return result
   }
   function rows(list,b,p,l,r,f,e,count,h){
     let w=r-l,d=e-f,ux=p.ux,uz=p.uz;
     const rotate=d>w;
     const [x,,z]=point(p,rotate?r:l,0,f);
     if(rotate){[w,d]=[d,w];[ux,uz]=[-uz,ux]}
     // Bound one draw unit on very large blocks. The opposing flights
     // leave a common 1.5 m corridor at every landing.
     const nx=ceil(w/20),nz=max(1,round(d/6.13)),width=w/nx,depth=d/nz;
     const key=b.key??('l'+floor(b.x/32)+'.'+floor(b.z/32));
     for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
       const stairs=count>1&&width>=5.04&&depth>=4.34&&depth>=2.58+h*.51;
       const half=stairs?1.21:0,origin=stairs&&width<7.82?half:width*.5;
       const u=i*width+origin,a=depth*j,run=depth-2.56;
       list.push({bay:true,key,seed:A.hash(key+'/infill/'+list.length),x:x+ux*u-uz*a,z:z+uz*u+ux*a,
         ux,uz,l:-origin,r:width-origin,depth,count,h,half,front:1.49,turn:depth-1.07,run,
         steps:ceil(h/.363),stairs,floors:new Map()})
     }
   }
   function storey(p,k){
     const {l,r,h,depth,half,stairs,front,turn,run,steps}=p;
     const base=k*h,top=base+h-.14,boxes=[],plates=[];
     const box=(l,r,d,e,y,t,kind)=>boxes.push({l,r,d,e,y:base+y,t:base+t,kind});
     const wall=(l,r,d,e)=>box(l,r,d,e,0,h-.14,'wall');
     const slab=(l,r,d,e,y,kind)=>plates.push({l,r,d,e,y:base+y-.14,t:base+y,kind});
     wall(l,r,.006,.104);wall(l,r,depth-.104,depth-.006);
     wall(l,l+.102,.104,depth-.104);wall(r-.102,r,.104,depth-.104);
     if(!stairs||!k)slab(l,r,0,depth,0,'floor');
     else{
       slab(l,r,0,front,0,'floor');
       if(l< -half)slab(l,-half,front,depth,0,'floor');
       slab(half,r,front,depth,0,'floor')
     }
     if(k===p.count-1)slab(l,r,0,depth,h,'roof');
     if(stairs){
       if(l< -half)wall(-half-.05,-half+.05,front,depth-.104);
       wall(half-.05,half+.05,front,depth-.104);
       if(k+1<p.count){
         slab(-half,half,turn,depth,h/2,'return');
         for(let i=0;i<steps;i++){
           const a=front+i*run/steps,b=a+run/steps;
           slab(-half,-.045,a,b,(i+1)*h/(2*steps),'step');
           slab(.045,half,a,b,h-i*h/(2*steps),'step')
         }
         box(-.046,.046,front,turn,0,h+.77,'spine')
       }else box(-half,.045,front-.047,front+.038,0,.95,'guard')
     }
     let rooms=0;
     function row(start,end){
       if(end-start<2.43)return;
       const count=max(1,round((end-start)/4.06)),w=(end-start)/count;
       for(let i=0;i<count;i++){
         const a=start+w*i,b=a+w,c=(a+b)/2;
         const split=depth>=3.66,entry=split?front:1.13;
         if(i)wall(a-.057,a+.057,entry,depth-.104);
         if(split){
           wall(a+.054,c-.676,front,front+.106);wall(c+.676,b-.054,front,front+.106);
           box(c-.676,c+.676,front,front+.106,2.1,h-.14,'lintel')
         }
         const dir=(p.seed+k+rooms)%2?1:-1;
         const desk=c+dir*min(.43,(w-1.8)*.31);
         box(desk-.754,desk+.754,depth-.914,depth-.205,.01,.795,'desk');
         const seat=desk-dir*.164;
         box(seat-.277,seat+.277,depth-1.61,depth-1.043,.01,.97,'chair');
         rooms++
       }
     }
     if(stairs){row(l,-half);row(half,r)}else row(l,r);
     return {p,k,base,top,boxes,plates,rooms,stamp:0}
   }
   // Both flights are solid treads to a projectile and a continuous grade
   // to feet. The last flight finishes on the common front landing.
   function rise(p,u,d){
     if(!p.stairs||abs(u)>p.half||d<p.front)return 0;
     if(d>=p.turn)return p.h*.5;
     const t=(d-p.front)/p.run;
     return p.h*(u<0?.5*t:1-.5*t)
   }
   function clear(b,x,y,z,r,h,step){
     if(y<-.29)return false;
     const head=y+h;
     for(const p of layout(b)){
       const u=U(p,x,z),d=D(p,x,z);
       if(u<p.l-r||u>p.r+r||d< -r||d>p.depth+r)continue;
       if((u-r<p.l||u+r>p.r||d-r<0||d+r>p.depth)&&!LotRupture.span(b,x,z,r,y+.012,head-.012))continue;
       const lift=rise(p,u,d),k=floor((y+min(.47,max(.08,step))-lift)/p.h),deck=k*p.h+lift;
       if(k<0||k>=p.count||lift&&k===p.count-1)continue;
       if(head>deck+p.h-.135&&!LotRupture.span(b,x,z,r,deck+p.h-.14,deck+p.h))continue;
       let free=true;
       for(let i=k;i<=min(p.count-1,floor(head/p.h));i++)for(const q of A.level(p,i).boxes){
         if(q.t<=y+.01||q.y>=head-.013||max(q.l-u,0,u-q.r)**2+max(q.d-d,0,d-q.e)**2>=r*r)continue;
         if(!LotRupture.cleared(b,p,u,d,r,y,head,q.l,q.r,q.d,q.e,q.t,q.y))free=false
       }
       if(free)return true
     }
     return false
   }
   function floorAt(b,x,y,z,r){
     for(const p of layout(b)){
       const u=U(p,x,z),d=D(p,x,z);
       if(u<p.l||u>p.r||d<0||d>p.depth)continue;
       const lift=rise(p,u,d),k=min(p.count-1-(lift?1:0),floor((y+.47-lift)/p.h));
       if(k<0)continue;
       let deck=k*p.h+lift;
       while(deck>0&&LotRupture.span(b,x,z,max(.319,r),deck-.14,deck)){
         const below=deck-p.h;
         if(below<=0){deck=0;break}
         if(!clear(b,x,below,z,r,1.72,.39))break;
         deck=below
       }
       return deck
     }
     return -Infinity
   }
   return {layout,storey,clear,floorAt}
 })();
