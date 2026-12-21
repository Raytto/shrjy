// Shared by the WebGL client and the authoritative activity host. This
// module only describes geometry. It never enables a race or grants access.
const RaceWard=(()=>{
 const {hypot,abs,floor,ceil,min,max,sin,cos}=Math;
 const cache=new WeakMap(),trials=new WeakMap();
 // These millimetre-rounded samples are also the online timing line.
 function line(q){
   const n=ceil(q.length/(q.key==='kart'||q.key==='legou'?1.5:3));
   const path=q.gates?q.line:Array.from({length:n+1},(_,i)=>q.at(q.length*i/n));
   // JSON has one zero. Remove the local negative zero as well.
   return path.map(p=>[p.x,p.y,p.z,p.a].map(v=>Number(v.toFixed(3))+0))
 }
 // Widths are half spans. Include the painted run-off and the actual rail,
 // not the radius used to offer race registration to a nearby pedestrian.
 function span({id,w}){
   switch(id){
     case 'gp':return w+6.2+1;
     case 'legou':case 'kart':return w+1.48+.92;
     case 'global':return w+1.3;
     case 'up':case 'down':return max(w,8.23)+.97;
     default:return w+1.05
   }
 }
 function volumes(track,widths){
   const {id,line:points}=track,last=points.length-1,r=span(track);
   const boxes=[],arch=id==='kart'||id==='legou'?4.9:id==='gp'||id==='global'?7.8:0;
   const path=points.map(([x,y,z,a],k)=>{
     const l=points[max(0,k-1)],h=points[min(last,k+1)];
     const d=Number.isFinite(a)?a:Math.atan2(h[0]-l[0],l[2]-h[2]);
     const wide=widths?widths[k]:r;
     if(!Number.isFinite(x+y+z+d+wide)||wide<=0)throw Error('Invalid race envelope');
     return {x,y,z,nx:cos(d),nz:sin(d),wide}
   });
   // Merge only where every intermediate sample stays close to the chord.
   // In a bend, project *both* ends of each transverse section onto it.
   // This gives adjacent boxes a shared cross section even on the outer
   // guardrail. Elevation spread is capped independently of arc length.
   for(let i=0;i<last;){
     const a=path[i];
     let j=i+1,len=0,co=0,si=0,low=a.y,high=a.y;
     for(let k=i+1;k<=last;k++){
       const b=path[k],dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz);
       if(d<1e-6){if(len)break;j=k;continue}
       const lo=min(low,b.y),hi=max(high,b.y);
       if(len){
         // Keep the 6.45 m separation at the Global Centre crossover.
         if(d>24||hi-lo>(id==='global'?.12:.55)||abs(a.wide-b.wide)>.3)break;
         let error=0;
         for(let m=i+1;m<k;m++){
           const p=path[m];
           error=max(error,abs((p.x-a.x)*dz-(p.z-a.z)*dx))
         }
         if(error>.12*d)break
       }
       co=dx/d;si=dz/d;len=d;low=lo;high=hi;j=k
     }
     if(len){
       const start=arch&&(i===0||j===last);
       let wide=0,from=0,to=len;
       for(let m=i;m<=j;m++){
         const p=path[m],dx=p.x-a.x,dz=p.z-a.z;
         const w=p.wide+(start?.72:0),u=dx*co+dz*si,tip=w*abs(p.nx*co+p.nz*si);
         wide=max(wide,abs(dz*co-dx*si)+w);
         from=min(from,u-tip);to=max(to,u+tip)
       }
       // A car crossing the first/last timing plane still has a body.
       from-=!arch&&i===0?3.3:.14;to+=!arch&&j===last?3.3:.14;
       const c=(from+to)*.5;
       if(track.jump&&j>=track.jump.i){
         // The 4.66 m blue ramp adds at most 8.27 m/s of vertical speed;
         // gravity at 21.8 m/s² puts the car just below 6.4 m at the apex.
         // Protect the flight and the waterline beneath it, not the beach.
         low=min(low,track.jump.water-.15);
         high=max(high,5.1)
       }
       boxes.push({x:a.x+c*co,y:(low+high)*.5,z:a.z+c*si,co,si,half:(to-from)*.5,
         wide:wide+.04,low:low-.85,high:high+max(5.2,start?arch:0),i,j})
     }
     i=j
   }
   if(!boxes.length)throw Error('Race envelope has no horizontal span');
   return boxes
 }
 // Arc order already has excellent locality. A small bounding-volume tree
 // visits only a few neighbouring spans on both point and long ray tests.
 function tree(boxes,i,j){
   const node={i,j,x0:Infinity,y0:Infinity,z0:Infinity,x1:-Infinity,y1:-Infinity,z1:-Infinity};
   for(let k=i;k<j;k++){
     const b=boxes[k],dx=abs(b.co)*b.half+abs(b.si)*b.wide,dz=abs(b.si)*b.half+abs(b.co)*b.wide;
     node.x0=min(node.x0,b.x-dx);node.x1=max(node.x1,b.x+dx);
     node.y0=min(node.y0,b.low);node.y1=max(node.y1,b.high);
     node.z0=min(node.z0,b.z-dz);node.z1=max(node.z1,b.z+dz)
   }
   if(j-i>5){
     const k=floor((i+j)/2);
     node.a=tree(boxes,i,k);node.b=tree(boxes,k,j)
   }
   return node
 }
 function compile(track,widths){
   const boxes=volumes(track,widths),root=tree(boxes,0,boxes.length);
   function find(node,x,y,z,r){
     const d=max(0,r)*Math.SQRT2;
     if(x<node.x0-d||x>node.x1+d||y<node.y0-r||y>node.y1+r||z<node.z0-d||z>node.z1+d)return null;
     if(node.a)return find(node.a,x,y,z,r)||find(node.b,x,y,z,r);
     for(let i=node.i;i<node.j;i++){
       const b=boxes[i],dx=x-b.x,dz=z-b.z;
       if(y>=b.low-r&&y<=b.high+r&&abs(dx*b.co+dz*b.si)<=b.half+r&&abs(dz*b.co-dx*b.si)<=b.wide+r)return b
     }
     return null
   }
   // Round-off at a computed contact must not classify that same point
   // as outside, especially after descent from a high-altitude air strike.
   const inside=(x,y,z,margin=0)=>!!find(root,x,y,z,margin+1e-8);
   // Slab test in each box's local frame. Normalise once, so distance and
   // hit.d are metres for both unit rays and projectile displacement vectors.
   function hit(origin,dir,distance=Infinity,margin=0){
     const {x,y,z}=origin,len=hypot(dir.x,dir.y,dir.z);
     if(!(len>0&&distance>=0&&Number.isFinite(x+y+z+len+margin)))return null;
     const dx=dir.x/len,dy=dir.y/len,dz=dir.z/len,extra=max(0,margin)*Math.SQRT2;
     let box=null,d=distance,nx=0,ny=0,nz=0;
     function visit(node){
       let near=0,far=d;
       function clip(o,v,lo,hi){
         if(!v)return o>=lo&&o<=hi;
         const u=(lo-o)/v,w=(hi-o)/v;
         near=max(near,min(u,w));far=min(far,max(u,w));
         return near<=far
       }
       if(!clip(x,dx,node.x0-extra,node.x1+extra)||!clip(y,dy,node.y0-margin,node.y1+margin)||
          !clip(z,dz,node.z0-extra,node.z1+extra))return;
       if(node.a){visit(node.a);visit(node.b);return}
       for(let i=node.i;i<node.j;i++){
         const b=boxes[i],X=x-b.x,Z=z-b.z;
         near=0;far=d;
         if(!clip(y,dy,b.low-margin,b.high+margin))continue;
         let axis=near>0?1:0,t=near;
         const f=dx*b.co+dz*b.si,w=dz*b.co-dx*b.si;
         if(!clip(X*b.co+Z*b.si,f,-b.half-margin,b.half+margin))continue;
         if(near>t){axis=2;t=near}
         if(!clip(Z*b.co-X*b.si,w,-b.wide-margin,b.wide+margin))continue;
         if(near>t)axis=3;
         if(box&&near>=d)continue;
         box=b;d=near;
         if(axis===1){nx=nz=0;ny=dy<0?1:-1}
         else if(axis===2){ny=0;nx=f<0?b.co:-b.co;nz=f<0?b.si:-b.si}
         else if(axis===3){ny=0;nx=w<0?-b.si:b.si;nz=w<0?b.co:-b.co}
         else{nx=-dx;ny=-dy;nz=-dz;return}
       }
     }
     visit(root);
     return box?{d,p:{x:x+dx*d,y:y+dy*d,z:z+dz*d},n:{x:nx,y:ny,z:nz},box}:null
   }
   // Exit the union, not just the first hit box. Follow the normal, tangent
   // and diagonals through any overlapping spans without changing decks.
   function out(x,y,z,pad=3){
     if(!Number.isFinite(x+y+z+pad))return {x,y,z};
     const a=find(root,x,y,z,pad+1e-8);
     let best=Infinity,result={x,y,z};
     if(!a)return result;
     function walk(dx,dz){
       let b=a,t=0;
       while(b){
         const u=dx*b.co+dz*b.si,v=dz*b.co-dx*b.si;
         const X=x-b.x,Z=z-b.z,s=X*b.co+Z*b.si,h=Z*b.co-X*b.si;
         const f=u?((u>0?1:-1)*(b.half+pad)-s)/u:Infinity;
         const w=v?((v>0?1:-1)*(b.wide+pad)-h)/v:Infinity;
         t=max(t,min(f,w))+.04;
         if(t>=best)return;
         b=find(root,x+t*dx,y,z+t*dz,pad)
       }
       best=t;result={x:x+t*dx,y,z:z+t*dz}
     }
     for(let i=0;i<8;i++){
       const t=i*Math.PI*.25,c=cos(t),s=sin(t);
       walk(a.co*c-a.si*s,a.si*c+a.co*s)
     }
     return result
   }
   // Use spherical reach for a blast. Expanding every box on all
   // three axes alone would catch shots past a diagonal corner.
   function contact(p,r=0){
     if(!inside(p.x,p.y,p.z,r))return null;
     if(inside(p.x,p.y,p.z)){
       const a=out(p.x,p.y,p.z,.25),v={x:p.x-a.x,y:0,z:p.z-a.z};
       return hit(a,v,hypot(v.x,v.z)+.04)||{p,n:{x:0,y:1,z:0}}
     }
     let best=null,d2=r*r;
     for(const b of boxes){
       const x=p.x-b.x,z=p.z-b.z;
       const u=max(-b.half,min(b.half,x*b.co+z*b.si)),v=max(-b.wide,min(b.wide,z*b.co-x*b.si));
       const X=b.x+u*b.co-v*b.si,Z=b.z+u*b.si+v*b.co,Y=max(b.low,min(b.high,p.y));
       const dx=p.x-X,dy=p.y-Y,dz=p.z-Z,f=dx*dx+dy*dy+dz*dz;
       if(f>d2)continue;
       const d=hypot(dx,dy,dz)||1;
       d2=f;best={d,p:{x:X,y:Y,z:Z},n:{x:dx/d,y:dy/d,z:dz/d}}
     }
     return best
   }
   return {boxes,inside,hit,out,contact}
 }
 function from(track){
   if(!cache.has(track))cache.set(track,compile(track));
   return cache.get(track)
 }
 function local(q){
   if(!cache.has(q))cache.set(q,compile({id:q.key||q.id||'global',w:q.width||8,line:line(q)}));
   return cache.get(q)
 }
 // Offline time trials supply [x,z] steering samples and [x,z,w,y] gates.
 // Use the gates to disambiguate stacked roads before sampling the deck.
 function rally(row,deck){
   const prior=trials.get(row);
   if(prior&&prior.deck===deck)return prior.ward;
   const {steps,points}=row,widths=[];
   const first=deck?.(row.start[0],row.start[1]);
   let k=0;
   const path=row.guide.map(([x,z],i)=>{
     while(k+1<steps.length&&i>steps[k])k++;
     const b=points[k],a=points[max(0,k-1)],l=k?steps[k-1]:0;
     const lo=k||!Number.isFinite(first)?a[3]:first;
     const t=min(1,(i-l)/max(1,steps[k]-l)),h=lo+(b[3]-lo)*t;
     const y=deck?.(x,z,h+3.3);
     widths.push(a[2]+(b[2]-a[2])*t+.95);
     return [x,Number.isFinite(y)&&abs(y-h)<2.45?y:h,z]
   });
   const jump=row.jump&&{water:row.jump.water,i:path.findIndex(([x,,z])=>x===row.jump.x&&z>=row.jump.z)};
   const ward=compile({line:path,jump:jump&&jump.i>0?jump:null},widths);
   trials.set(row,{deck,ward});
   return ward
 }
 const radii={shell:5,glaze:3.8,rift:7,orbit:4,arc:4};
 const radius=k=>radii[k]||0;
 return {line,from,local,rally,radius}
})();
