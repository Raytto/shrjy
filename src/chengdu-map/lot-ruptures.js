 // World-space box cuts are authoritative even before a close-up batch
 // exists. Keep the ordinary lot tests cheap until the first local hit.
 const LotRupture=(()=>{
   function hole(b,x,y,z){
     for(const c of b.ruptures)if(abs(x-c.x)<c.r&&abs(y-c.y)<c.r&&abs(z-c.z)<c.r)return true;
     return false
   }
   // A pinhole is enough for a ray, not an avatar. A second overlapping
   // cut can remove the rest of the lintel. Never round a shared boundary out.
   function column(cuts,x,z,r,y,t,s){
     let from=y;
     while(true){
       let top=from;
       for(const c of cuts)if(abs(x-c.x)+r<c.r&&abs(z-c.z)+s<c.r&&
         c.y-c.r<from&&c.y+c.r>top)top=c.y+c.r;
       if(top===from)return false;
       if(top>t)return true;
       from=top
     }
   }
   function span(b,x,z,r,y,t,s=r){
     const cuts=b.ruptures;
     if(column(cuts,x,z,r,y,t,s))return true;
     if(cuts.length<2||!column(cuts,x,z,0,y,t,0))return false;
     // Adjacent shots can widen one opening. Across each interval bounded
     // by cut planes the covering set is constant. Test every boundary
     // column too, since cubes touching exactly leave a solid seam.
     const xs=[x-r,x+r],zs=[z-s,z+s];
     for(const c of cuts){
       if(c.y+c.r<=y||c.y-c.r>=t||abs(c.x-x)>=r+c.r||abs(c.z-z)>=s+c.r)continue;
       for(const e of [-c.r,c.r]){
         if(abs(c.x+e-x)<r)xs.push(c.x+e);
         if(abs(c.z+e-z)<s)zs.push(c.z+e)
       }
     }
     for(const X of xs)for(const Z of zs)if(!column(cuts,X,Z,0,y,t,0))return false;
     return true
   }
   function cleared(b,p,u,d,r,y,head,l,a,f,e,t,bottom=0){
     const L=clamp(u-r,l,a),R=clamp(u+r,l,a),F=clamp(d-r,f,e),E=clamp(d+r,f,e);
     const U=(L+R)*.5,D=(F+E)*.5,x=p.x+U*p.ux-D*p.uz,z=p.z+U*p.uz+D*p.ux;
     const rx=(abs(p.ux)*(R-L)+abs(p.uz)*(E-F))*.5,rz=(abs(p.uz)*(R-L)+abs(p.ux)*(E-F))*.5;
     return span(b,x,z,rx,max(y,bottom)+.0001,min(head,t)-.0001,rz)
   }
   function roomBelow(b,x,z,r=0){
     const p=WalkUpPlan.at(b,x,z);
     if(!p)return false;
     const u=WalkUpPlan.U(p,x,z),d=WalkUpPlan.D(p,x,z);
     return d>=r&&d<=p.depth-r&&u>=p.l+r&&u<=p.r-r&&
       (p.count>1||abs(u)<=p.half||p.ground.includes(Math.sign(u)))
   }
   function roof(b,x,z,r){
     if(!hole(b,x,b.h,z))return b.h;
     // An opaque shell with no room below keeps a shallow backing slab.
     // Stepping on a bullet hole cannot drop the player into a sealed box.
     r=max(.319,r);
     if(!roomBelow(b,x,z,r)){
       const floor=Infill.floorAt(b,x,b.h,z,r);
       if(floor<0)return b.h-.15;
       if(!span(b,x,z,r,b.h-.14,b.h))return b.h;
       return Infill.clear(b,x,floor,z,r,1.72,.39)?floor:b.h-.15
     }
     if(!span(b,x,z,r,b.h-.14,b.h))return b.h;
     const y=WalkUpPlan.floorAt(b,x,b.h,z,r);
     return y>=0&&WalkUpPlan.clear(b,x,y,z,r,1.72,.39)?y:b.h-.15
   }
   function register(m,b){
     if(typeof RubbleNet!=='undefined'&&RubbleNet.renderCut)
       m.unregisterCut=RubbleNet.renderCut(m,0,m.geometry.attributes.position.array.length,b)
   }
   function refresh(b){
     if(b.ruptures?.length&&typeof RubbleNet!=='undefined')RubbleNet.refreshCut?.(b)
   }
   // Unlike the intact convex shortcut, an opening exposes the far wall,
   // courtyard edges, rear rooms and lower floors. Keep all such candidates
   // in one nearest-hit test, using the same solids as the walk controller.
   function trace(b,o,v,limit){
     const units=WalkUpPlan.units(b),shops=OldShops.units(b);
     let near=limit,n=null;
     function door(a,x,y,z){
       return a&&y>=0&&y<=(a.lintel??a.height)&&abs(WalkUpPlan.D(a,x,z))<.008&&abs(WalkUpPlan.U(a,x,z))<=a.door
     }
     function consider(t,X,Y,Z,shell=false){
       if(!(t>.04&&t<near))return;
       const x=o.x+t*v.x,y=o.y+t*v.y,z=o.z+t*v.z;
       if(hole(b,x,y,z)||shell&&(units.some(p=>door(p,x,y,z))||shops.some(s=>door(s,x,y,z))))return;
       const f=X*v.x+Y*v.y+Z*v.z>0?-1:1;
       near=t;n=V(X*f,Y*f,Z*f)
     }
     if(abs(v.y)>1e-9)for(const h of [b.h,0]){
       const t=(h-o.y)/v.y;
       if(t>.04&&t<near&&overlapsLot(b,o.x+t*v.x,o.z+t*v.z,1e-6))consider(t,0,1,0)
     }
     for(const loop of Survey.outline.call(b)){
       let a=loop[loop.length-1];
       for(const q of loop){
         const X=q[0]-a[0],Z=q[1]-a[1],den=v.x*Z-v.z*X;
         if(abs(den)>1e-9){
           const A=a[0]-o.x,B=a[1]-o.z,t=(A*Z-B*X)/den,at=(A*v.z-B*v.x)/den,y=o.y+t*v.y;
           if(t>.04&&t<near&&at>=0&&at<=1&&y>=0&&y<=b.h){
             const l=hypot(X,Z);consider(t,Z/l,0,-X/l,true)
           }
         }
         a=q
       }
     }
     function rooms(a,shop=false){
       const u=WalkUpPlan.U(a,o.x,o.z),d=WalkUpPlan.D(a,o.x,o.z);
       const du=v.x*a.ux+v.z*a.uz,dd=v.z*a.ux-v.x*a.uz;
       function face(t,i){
         if(i===0)consider(t,a.ux,0,a.uz);
         else if(i===1)consider(t,-a.uz,0,a.ux);
         else consider(t,0,1,0)
       }
       function box(l,r,f,e,y,t,envelope=false){
         let lo=-Infinity,hi=Infinity,i0=-1,i1=-1;
         for(let i=0;i<3;i++){
           const c=i===0?u:i===1?d:o.y,inc=i===0?du:i===1?dd:v.y;
           const L=i===0?l:i===1?f:y,R=i===0?r:i===1?e:t;
           if(abs(inc)<1e-9){if(c<L||c>R)return;continue}
           const start=((inc>0?L:R)-c)/inc,end=((inc>0?R:L)-c)/inc;
           if(start>lo){lo=start;i0=i}
           if(end<hi){hi=end;i1=i}
           if(lo>hi||hi<=.04||lo>=near)return
         }
         if(envelope)return [max(.04,lo),min(near,hi)];
         face(lo,i0);face(hi,i1)
       }
       if(shop){
         const {w,ceiling:h,depth:e,door:j}=a;
         if(!box(-w,w,0,e,0,h,true))return;
         for(const side of [-w,w])box(side,side,0,e,0,h);
         for(const y of [0,h])box(-w,w,0,e,y,y);
         box(-w,w,e,e,0,h);
         box(-w,-j,0,.094,0,h);box(j,w,0,.094,0,h);box(-j,j,0,.094,a.height,h);
         for(const [l,r,f,g,t] of a.shelves)box(l,r,f,g,0,t);
         return
       }
       const p=a,clip=box(p.l,p.r,0,p.depth,0,b.h,true);
       if(!clip)return;
       const low=(o.y+clip[0]*v.y)/p.h,high=(o.y+clip[1]*v.y)/p.h;
       const first=max(0,floor(min(low,high))-1),last=min(p.count-1,floor(max(low,high))+1);
       for(let k=first;k<=last;k++){
         const level=WalkUpPlan.level(p,k);
         for(const list of [level.boxes,level.plates])for(const q of list)box(q.l,q.r,q.d,q.e,q.y,q.t)
       }
     }
     for(const p of units)rooms(p);
     for(const s of shops)rooms(s,true);
     for(const p of Infill.layout(b))rooms(p);
     return n?{d:near,n,p:o.clone().addScaledVector(v,near),o:{type:'wall',parcel:b,solid:true,dead:false,
       draw:[],x:b.x,y:b.h*.5,z:b.z,w:b.w*2,h:b.h,d:b.d*2,color:b.c}}:null
   }
   return {hole,span,cleared,trace,roomBelow,roof,register,refresh}
 })();
