// A facade can own a pane, projecting mullions and a sill. Keep their
// existing render slots. Only create separate world objects on first damage.
const Members=(()=>{
 const inv=M(),motion=M(),up=V(0,1,0),pos=V(),dir=V(),touch=V();
 const glassBatch={mesh:{setMatrixAt(k,m){k.copy(m)}}};
 function glass(d){
   const o=d.o,m=trs(M(),d.x,d.y,d.z,d.w,d.h,.044,d.a);
   const r={B:glassBatch,k:m.clone(),m,c:d.gold?0xfadba5:0x89bed2,t:6,film:d};
   if(o.draw.length)o.draw.push(r);else o.draw.unshift(r);
   d.r=r;return d
 }
 // Split glazing on the centre lines of its real mullions, so a local hit
 // opens a single light. Keep a shared display group until the first hit.
 function subdivide(o){
   const r=o.draw[0],d=r.film;
   if(!d||d.parts||o.member||o.type!=='wall'||d.w<2.7||o.draw.length<2)return;
   const co=cos(d.a),si=sin(d.a),u=[-.5*d.w,.5*d.w],v=[-.5*d.h,.5*d.h];
   function split(a,x){
     if(x<=a[0]||x>=a[1]||a.some(k=>abs(k-x)<.32))return;
     a.push(x)
   }
   for(const q of o.draw){
     if(q.film||q.t!==5&&q.t!==4)continue;
     const e=originalElements(q),x=e[12]-d.x,z=e[14]-d.z;
     if(abs(si*x+co*z)>.29)continue;
     const w=abs(e[0]*co-e[2]*si)+abs(e[8]*co-e[10]*si),h=abs(e[5]);
     if(h>d.h*.49&&w<.28)split(u,x*co-z*si);
     if(w>d.w*.66&&h<.28)split(v,e[13]-d.y)
   }
   if(u.length+v.length<=4||(u.length-1)*(v.length-1)>36)return;
   u.sort((a,b)=>a-b);v.sort((a,b)=>a-b);
   const list=[];o.draw.shift();
   for(let i=1;i<u.length;i++)for(let j=1;j<v.length;j++){
     const x=(u[i-1]+u[i])*.5,y=(v[j-1]+v[j])*.5;
     const p=glass({o,a:d.a,w:u[i]-u[i-1],h:v[j]-v[j-1],x:d.x+x*co,y:d.y+y,z:d.z-x*si,gold:d.gold,range:d.range});
     o.draw.pop();list.push(p)
   }
   d.parts=list;o.draw.unshift(...list.map(p=>p.r))
 }
 function bounds(r){
   const a=r.m.elements,tri=r.B.prism;
   const x=a[12],y=a[13],z=a[14],span=i=>abs(a[i])+abs(a[i+4])+abs(a[i+8]);
   return {x:tri?x+(a[0]+a[4])*.5:x,y:tri?y+(a[1]+a[5])*.5:y,z:tri?z+(a[2]+a[6])*.5:z,
     w:span(0),h:span(1),d:span(2)}
 }
 function register(o){
   if(!o.draw.length||o.dead||o.fixture||o.interior||!o.b)return;
   const type=o.type;
   if(type!=='wall'&&type!=='wallInner'&&type!=='lintel'&&type!=='core'&&type!=='floor'&&type!=='trim')return;
   if(o.draw[0].film)subdivide(o);
   const first=o.draw[0];
   if(o.draw.length===1&&!first.B.prism&&!first.film&&!o.member){
     const m=originalElements(first);
     if(o.ow||abs(m[1])+abs(m[4])+abs(m[6])+abs(m[9])<.001&&min(abs(m[0]),abs(m[2]))<.001)return;
     o.oriented=true
   }
   let x0=floor((o.x-o.w*.5)/4),x1=floor((o.x+o.w*.5)/4),z0=floor((o.z-o.d*.5)/4),z1=floor((o.z+o.d*.5)/4);
   let u=x0,v=x1,a=z0,b=z1;
   o.multi=true;
   for(const r of o.draw){
     const e=originalElements(r),tri=r.B.prism;
     const x=e[12]+(tri?(e[0]+e[4])*.5:0),z=e[14]+(tri?(e[2]+e[6])*.5:0);
     const w=(abs(e[0])+abs(e[4])+abs(e[8]))*.5,d=(abs(e[2])+abs(e[6])+abs(e[10]))*.5;
     u=min(u,floor((x-w)/4));v=max(v,floor((x+w)/4));a=min(a,floor((z-d)/4));b=max(b,floor((z+d)/4));
     if(tri)o.faceted=true
   }
   if(o.partial&&(u!==x0||v!==x1||a!==z0||b!==z1))o.panelGrid=[u,v,a,b];
   for(let i=u;i<=v;i++)for(let j=a;j<=b;j++){
     if(i>=x0&&i<=x1&&j>=z0&&j<=z1)continue;
     const k=cellID(i,j);
     if(grid.append){grid.append(k,o);continue}
     if(!grid.has(k))grid.set(k,[]);
     grid.get(k).push(o)
   }
 }
 // Clip a ray against the planes of a normalized box or skew triangular
 // prism. A capsule projects its half-height and radius on each plane.
 function interval(r,o,p,v,limit,radius=0,half=0){
   const m=o.bay?.matrix?motion.multiplyMatrices(o.bay.matrix,r.m):r.m;
   const e=inv.copy(m).invert().elements;
   if(!e[15])return null;
   const tri=r.B.prism;
   let lo=-Infinity,hi=limit,axis=0;
   for(let i=0;i<(tri?5:6);i++){
     const j=i>>1,f=i%2?1:-1;
     let a=f*e[j],b=f*e[j+4],c=f*e[j+8],q=f*e[j+12],cap=.5;
     if(tri){
       if(i<2){a+=e[1]*.5;b+=e[5]*.5;c+=e[9]*.5;q+=e[13]*.5;cap=i}
       else if(i===2)cap=0;
       else{const k=i===3?-1:1;a=k*e[2];b=k*e[6];c=k*e[10];q=k*e[14]}
     }
     const gap=cap-(a*p.x+b*p.y+c*p.z+q)+(radius?radius*sqrt(a*a+c*c)+half*abs(b):0);
     if(!v){if(gap<0)return null;continue}
     const d=a*v.x+b*v.y+c*v.z;
     if(abs(d)<1e-10){if(gap<0)return null;continue}
     const t=gap/d;
     if(d<0&&t>lo){lo=t;axis=abs(b)>max(abs(a),abs(c))?2:abs(a)>abs(c)?1:3}
     if(d>0)hi=min(hi,t);
     if(lo>hi)return null
   }
   return v?lo>=.045&&lo<limit?{axis,dist:lo,r}:null:true
 }
 function ray(o,p,v,dist){
   let best=null;
   for(const r of o.draw){
     const h=interval(r,o,p,v,dist);
     if(h){dist=h.dist;best=h}
   }
   return best
 }
 function touches(o,x,y,z,r,h,step){
   const half=(h-.04-step)*.5;
   if(half<=0)return false;
   touch.set(x,y+step+half,z);
   for(const row of o.draw)if(interval(row,o,touch,null,0,r,half))return true;
   return false
 }
 function deck(o,x,y,z,r,top){
   pos.set(x,y+.52,z);dir.copy(up).negate();
   for(const row of o.draw)if(row.B.prism){
     const hit=interval(row,o,pos,dir,y+.52-top,r);
     if(hit&&hit.axis===2)top=max(top,pos.y-hit.dist)
   }
   return top
 }
 function transfer(o,r,shared=false){
   const {x,y,z,w,h,d}=bounds(r),a=anchor(o.b,shared?o.type:'trim',x,y,z,w,h,d,r.c,o.l,o.solid);
   if(shared)a.partial=a.borrowed=true;
   a.test=pass;a.member=true;a.fracture=SourceCut.substance(o,r);a.draw.push(r);
   if(r.film)r.film.o=a;
   register(a);return a
 }
 // Reserve one cell per pre-existing glass pane or mullion. The original
 // render handles stay owned by this group and survive a network repair.
 function glazing(o,p){
   const rows=o.draw.splice(0),cells=[];
   let target=null,gap=Infinity;
   o.dead=true;
   for(const r of rows){
     const c=transfer(o,r,true);
     c.weight=(o.weight||hitTypes[o.type]||1)/rows.length;
     cells.push(c);
     const d=pointGap(p,c);
     if(d<gap){target=c;gap=d}
     if(gap>=0&&interval(r,c,p,null,0,.006,.006)){target=c;gap=-1}
   }
   RubbleNet.split(o,cells,rows);
   return target
 }
 function detach(o,p,range=0,out=null){
   if(RubbleNet.active)return o; // attached trims share their parent panel address
   if(!o.multi||o.falling||o.member||o.draw.length<2||o.footRails||o.interior)return o;
   // A bumper contacting the strip on a thick concrete bay or service
   // wall must take that local patch with the masonry. Detaching the
   // full trim here would leave the rigid wall intact behind the car.
   if(o.b&&o.type==='wall'&&!o.partial&&!o.fixture&&o.draw[0].B===stat){
     const e=o.draw[0].m.elements;
     if(o.b.kind==='workshop'||hypot(e[0],e[2])>2.2&&hypot(e[8],e[10])>2.2)return o
   }
   let struck=o,best=.043;
   if(!out){
     // An exact hit on independent glazing or trim leaves its siblings
     // attached. Transfer only that render slot and retain all other rows.
     for(let i=0;i<o.draw.length;i++){
       const r=o.draw[i];
       if(r.detail||r.range||!interval(r,o,p,null,0,.004,.004))continue;
       if(!r.film&&i===0)break;
       const a=transfer(o,r);o.draw.splice(i,1);return a
     }
   }
   const primary=interval(o.draw[0],o,p,null,0,range||.003,range||.003);
   // A centered tiny hit keeps adjacent rows, while a blast can reach
   // several. Child test stamps exclude them from the active grid walk.
   for(let i=o.draw.length-1;i>0;i--){
     const r=o.draw[i];
     if(r.detail||r.range)continue;
     const near=interval(r,o,p,null,0,range||.003,range||.003);
     if(!near&&out&&!primary)continue;
     if(!near&&!out&&o.type!=='wall'&&o.type!=='floor')continue;
     const a=transfer(o,r);
     o.draw.splice(i,1);
     if(near&&out)out.push(a);
     if(near&&!out){
       const e=r.m.elements;
       const k=abs(e[12]-p.x)+abs(e[13]-p.y)+abs(e[14]-p.z);
       if(struck===o||k<best){best=k;struck=a}
     }
   }
   return struck
 }
 return {register,ray,touches,deck,detach,glass,glazing}
})();
