// Falling architecture has two collision layers: an occupied bay for broad
// rejection, then only its surviving, moving panels. No radius blast at rest.
const FallImpact=(()=>{
 const members=new Set(['wall','core','floor','bearing','block','bridge']);
 const cooldown=new WeakMap();
 function formBox(o,x,y,z,w,h,d,c,s){
   return {o,x,y,z,w,h,d,c,s,rx:abs(c)*w+abs(s)*d,rz:abs(s)*w+abs(c)*d}
 }
 function shape(o){
   let w=o.ow||o.w,d=o.od||o.d,c=o.oc??1,s=-(o.os||0);
   // Custom buildings may only carry their true yaw in the mesh transform.
   const m=o.draw[0]?.m.elements;
   if(!o.ow&&m&&abs(o.x-m[12])+abs(o.z-m[14])<.03&&
      abs(m[1])+abs(m[4])+abs(m[6])+abs(m[9])<.02&&abs(o.h-abs(m[5]))<.05&&
      abs(o.w-abs(m[0])-abs(m[8]))+abs(o.d-abs(m[2])-abs(m[10]))<.055){
     const u=hypot(m[0],m[2]),v=hypot(m[8],m[10]);
     if(u>.01&&v>.01){w=u;d=v;c=m[0]/u;s=m[2]/u}
   }
   return formBox(o,o.x,o.y,o.z,w*.5,o.h*.5,d*.5,c,s)
 }
 function init(a){
   a.impacts=0;
   // A partial drop can still reach a passing vehicle or the next building.
   const bays=[];
   for(const f of a.bays)f.members=[];
   for(const o of a.list)if(members.has(o.type)&&!o.virtual&&!o.deck)o.bay.members.push(shape(o));
   for(const f of a.bays){
     if(!f.members.length)continue;
     const box={min:V(1e5,1e5,1e5),max:V(-1e5,-1e5,-1e5)},v=V();
     for(const q of f.members){
       box.min.min(v.set(q.x-q.rx,q.y-q.h,q.z-q.rz));
       box.max.max(v.set(q.x+q.rx,q.y+q.h,q.z+q.rz))
     }
     const mid=V().addVectors(box.max,box.min).multiplyScalar(.5),radius=V().subVectors(box.max,mid);
     bays.push({f,box,mid,radius,lo:box.min.clone(),hi:box.max.clone(),swept:{min:V(),max:V()},prev:M(),inv:M(),spray:-1})
   }
   if(bays.length)a.contact={bays,history:new Map(),spent:new Set(),close:[],cells:new Map(),walls:new Map(),touched:new Map()}
 }
 // A swept separating-axis test. Clip the interval shared by the three
 // face normals of each box and nine edge pairs. This catches a thin floor
 // crossing a vehicle between updates, including after the tower levels out.
 const R=new Float64Array(9),A=new Float64Array(3),B=new Float64Array(3),P=new Float64Array(3),D=new Float64Array(3);
 let enter,exit;
 function clip(p,d,r){
    if(abs(d)<1e-7)return abs(p)<r;
    let lo=(-r-p)/d,hi=(r-p)/d;
    enter=max(enter,min(lo,hi));exit=min(exit,max(lo,hi));
    return enter<exit
 }
 function overlaps(q,t,old,now,rot){
   const x=old.x-q.x,y=old.y-q.y,z=old.z-q.z,c=q.c,s=q.s;
   const dx=now.x-old.x,dy=now.y-old.y,dz=now.z-old.z;
   P[0]=x*c+z*s;P[1]=y;P[2]=z*c-x*s;
   D[0]=dx*c+dz*s;D[1]=dy;D[2]=dz*c-dx*s;
   A[0]=q.w;A[1]=q.h;A[2]=q.d;
   B[0]=t.w;B[1]=t.h;B[2]=t.d;
   enter=0;exit=1;
   for(let i=0;i<3;i++){
     R[i]=c*rot[i]+s*rot[i+6];R[3+i]=rot[3+i];R[6+i]=c*rot[i+6]-s*rot[i]
   }
   for(let i=0;i<3;i++){
     const j=i*3;
     if(!clip(P[i],D[i],A[i]+abs(R[j])*t.w+abs(R[j+1])*t.h+abs(R[j+2])*t.d))return false;
     if(!clip(P[0]*R[i]+P[1]*R[i+3]+P[2]*R[i+6],D[0]*R[i]+D[1]*R[i+3]+D[2]*R[i+6],
         B[i]+abs(R[i])*q.w+abs(R[i+3])*q.h+abs(R[i+6])*q.d))return false
   }
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     const u=(i+1)%3,v=(i+2)%3,k=(j+1)%3,l=(j+2)%3;
     const e=R[3*u+j],f=R[3*v+j];
     if(abs(e)+abs(f)<1e-7)continue;
     if(!clip(P[v]*e-P[u]*f,D[v]*e-D[u]*f,
          A[u]*abs(f)+A[v]*abs(e)+B[k]*abs(R[3*i+l])+B[l]*abs(R[3*i+k])))return false
   }
   return true
 }
 const old=V(),now=V(),rot=new Float64Array(9);
 function contact(g,t){
   const {min:l,max:h}=g.swept,r=t.last||t;
   if(max(t.x,r.x)+t.rx<l.x||min(t.x,r.x)-t.rx>h.x||max(t.z,r.z)+t.rz<l.z||min(t.z,r.z)-t.rz>h.z||
      max(t.y,r.y)+t.h<l.y||min(t.y,r.y)-t.h>h.y)return;
   old.set(r.x,r.y,r.z).applyMatrix4(g.prev);
   now.set(t.x,t.y,t.z).applyMatrix4(g.inv);
   const m=g.inv.elements,c=t.c,s=t.s;
   for(let i=0;i<3;i++){
     rot[i*3]=m[i]*c+m[i+8]*s;rot[i*3+1]=m[i+4];rot[i*3+2]=m[i+8]*c-m[i]*s
   }
   const rx=abs(rot[0])*t.w+abs(rot[1])*t.h+abs(rot[2])*t.d;
   const ry=abs(rot[3])*t.w+abs(rot[4])*t.h+abs(rot[5])*t.d;
   const rz=abs(rot[6])*t.w+abs(rot[7])*t.h+abs(rot[8])*t.d;
   const x0=min(old.x,now.x)-rx,x1=max(old.x,now.x)+rx,y0=min(old.y,now.y)-ry,y1=max(old.y,now.y)+ry,z0=min(old.z,now.z)-rz,z1=max(old.z,now.z)+rz;
   for(const q of g.f.members){
     if(q.o.dead||q.x+q.rx<x0||q.x-q.rx>x1||q.y+q.h<y0||q.y-q.h>y1||q.z+q.rz<z0||q.z-q.rz>z1)continue;
     if(overlaps(q,t,old,now,rot))return q
   }
 }
 // Measure how far the target actually extends under the falling bay,
 // across the fall line. A clipped wing mirror is not a direct roof hit.
 function cover(a,g,t){
   const {min:l,max:h}=g.box,m=g.f.matrix.elements;
   const x=(l.x+h.x)*.5,y=(l.y+h.y)*.5,z=(l.z+h.z)*.5;
   const dx=m[0]*x+m[4]*y+m[8]*z+m[12]-t.x,dz=m[2]*x+m[6]*y+m[10]*z+m[14]-t.z;
   function span(u,v){
     const r=max(.01,t.w*abs(t.c*u+t.s*v)+t.d*abs(t.c*v-t.s*u));
     const w=(abs(m[0]*u+m[2]*v)*(h.x-l.x)+abs(m[4]*u+m[6]*v)*(h.y-l.y)+abs(m[8]*u+m[10]*v)*(h.z-l.z))*.5;
     return clamp((w+r-abs(dx*u+dz*v))/(2*r))
   }
   return a.mast?span(a.v.z,-a.v.x):min(span(1,0),span(0,1))
 }
 function actors(a){
   const {b,v,height:h,contact:s}=a,k=a.mast?h*.5:0,x=b.x+v.x*k,z=b.z+v.z*k;
   const r=k+hypot(b.w,b.d)*.75+15;
   s.close.length=0;
   function add(o,car=false){
     if(s.spent.has(o)||abs(o.x-x)>r||abs(o.z-z)>r||o.y>b.H+7||o.y<(b.basement||0)-4)return;
     if(car){
       if(!o.def||o.dead||o.rig||o.response||o.cupBot||o===race?.car||RideEvents.busy(o))return
     }else if(o!==player&&(o.captured||!StreetDamage.canFall(o)))return;
     const prior=cooldown.get(o);
     if(prior!==undefined&&sim>=prior&&sim-prior<.75)return;
     const f=o.def,w=car?f.w/2:.27,d=car?f.d/2:.27,y=car?f.h/2:.84;
     const t=formBox(o,o.x,o.y+y+(o.heave||0),o.z,w,y,d,car?cos(o.a):1,car?sin(o.a):0);
     const p=s.history.get(o);
     if(p)p.last=null;
     if(p&&p.tick===s.tick-1&&abs(p.x-t.x)+abs(p.y-t.y)+abs(p.z-t.z)<12)t.last=p;
     t.tick=s.tick;t.car=car;
     s.history.set(o,t);s.close.push(t)
   }
   s.tick=(s.tick||0)+1;
   for(const c of cars)add(c,true);
   for(const n of crowd)add(n);
   if(guard&&!vehicle&&!guard.free&&!guard.rushMode&&guard.safe<=0&&guard.hp>18)add(player)
 }
 const center=V();
 function strike(a,g,q,t){
    const {o}=t,s=a.contact,k=cover(a,g,t);
    s.spent.add(o);cooldown.set(o,sim);
    if(t.car){
      // Project the roof centre onto the actual panel at first contact.
      // A wide slab can touch the roof while its centre is metres away.
      const x=mix(old.x,now.x,enter)+rot[1]*t.h-q.x,y=mix(old.y,now.y,enter)+rot[4]*t.h-q.y,z=mix(old.z,now.z,enter)+rot[7]*t.h-q.z;
      const l=clamp(x*q.c+z*q.s,-q.w,q.w),r=clamp(z*q.c-x*q.s,-q.d,q.d);
      const dx=l*q.c-r*q.s-x,dy=clamp(y,-q.h,q.h)-y,dz=l*q.s+r*q.c-z;
      const u=clamp(rot[0]*dx+rot[3]*dy+rot[6]*dz,-t.w,t.w),v=clamp(rot[2]*dx+rot[5]*dy+rot[8]*dz,-t.d,t.d);
      const p=V(t.x+u*t.c-v*t.s,t.y+t.h,t.z+v*t.c+u*t.s);
      // A broad hit loads both roof rails. Keep the glancing component
      // small and leave a pristine vehicle repairable after one collapse.
      const amount=min(o.hullMax*.90,(17+61*k+14*k*k)*clamp(.54+a.height/95,.58,1.12));
      if(o===vehicle)damageHull(o,amount);
      else StreetDamage.strike(o,p,amount);
      if(!o.dead&&o.hull>0)GarageWear.roof(o,p,amount);
      if(o!==vehicle&&!o.dead){
        const push=(.7+2.55*k)/max(1,o.def.mass||1);
        o.vx+=a.v.x*push;o.vz+=a.v.z*push;o.vy=max(o.vy,push*.3);
        o.bot=false
      }
    }else if(o===player)hurtHero(4+6*k,a.b.x,a.b.z,'collapse');
    else StreetDamage.knock(o,a.v,k>.54)
 }
 // Each section has a finite loss budget. A healthy floor retains its
 // supporting majority, but existing damage can still lead to one follow-up.
 function admit(a,t,k){
    const {o}=t,{b,l}=o;
    if(!b)return true;
    const map=a.contact.walls;
    let w=map.get(b);
    if(!w){w={hits:0,slabs:0,lost:[]};map.set(b,w)}
    if(w.hits>=4+round(12*k))return false;
    if(hitTypes[o.type]){
      const n=b.counts[l],loss=(w.lost[l]||0)+(o.weight||hitTypes[o.type]);
      if(n&&loss>n*(.105+.173*k))return false;
      w.lost[l]=loss
    }else if(o.type==='floor'&&++w.slabs>2)return false;
    w.hits++;
    return true
 }
 function breakAt(a,g,q,t){
    const {o}=t;
    if(SchoolGuard.target(o))return;
    const k=cover(a,g,t);
    if(!admit(a,t,k))return;
    const p=V(o.x-a.v.x*.61,o.y+.19,o.z-a.v.z*.61);
    const save=breakCount;breakCount=max(86,save);
    explodePiece(o,p,5.81+2*k,false,true);
    a.impacts++;
    if(o.b)a.contact.touched.set(o.b,p);
    if(a.t-g.spray>.18){
      g.spray=a.t;
      if(!a.echo||a.t-a.echo>.36){
        const gain=clamp(62/(camera.position.distanceTo(p)+12),.13,.91);
        a.echo=a.t;sfx('crash',gain);shaking=max(shaking,.121*gain)
      }
      for(let i=0;i<4;i++)smoke(p.x+rr(-1,1),p.y,p.z+rr(-1,1),rr(-4,4),rr(-1.3,3.4),rr(-4,4),rr(3,8),rr(1.25,2.27),pick([0x9b9082,0xd7d0ba,0xbcafa8]),.429,8);
      // Shed the member that made contact, never a random nearby floor.
      if(o.b&&k>.33){
        const r=q.o;
        center.set(q.x,q.y,q.z).applyMatrix4(g.f.matrix);
        r.x=center.x;r.y=center.y;r.z=center.z;explodePiece(r,p,6.47,true,true)
      }
    }
    breakCount=save;
    shadowDirty=reflectDirty=true
 }
 function scenery(a,g,limit){
    const {cells}=a.contact,{min:l,max:h}=g.swept,token=++pass;
    const maxX=floor(h.x/4),maxZ=floor(h.z/4);
    for(let i=floor(l.x/4);i<=maxX;i++)for(let j=floor(l.z/4);j<=maxZ;j++){
      const id=cellID(i,j);
      let list=cells.get(id);
      if(!list){
        list=[];cells.set(id,list);
        const cell=grid.read?grid.read(id):grid.get(id);if(!cell)continue;
        for(const o of cell){
          if(o.b===a.b||o.dead||o.falling||o.deck||o.virtual||o.y<.36&&!o.b?.basement)continue;
          if(o.b?!members.has(o.type):o.type!=='tree'&&o.type!=='pole'&&o.type!=='hydrant'&&o.type!=='block')continue;
          list.push(shape(o))
        }
      }
      for(const t of list){
        const {o}=t;
        if(o.test===token||o.dead||o.falling||o.b?.fall||o.y+t.h<l.y||o.y-t.h>h.y)continue;
        o.test=token;
        const q=contact(g,t);
        if(q)breakAt(a,g,q,t);
        if(a.impacts>=limit)return
      }
    }
 }
 const radius=V();
 function step(a){
   const s=a.contact;
   if(!s||a.t<.12)return;
   actors(a);
   const limit=min(a.impacts+8,64);
   for(const g of s.bays){
     const {f}=g;
     if(!f.elapsed)continue;
     const m=f.matrix.elements,{x,y,z}=g.radius;
     center.copy(g.mid).applyMatrix4(f.matrix);
     radius.set(abs(m[0])*x+abs(m[4])*y+abs(m[8])*z,abs(m[1])*x+abs(m[5])*y+abs(m[9])*z,abs(m[2])*x+abs(m[6])*y+abs(m[10])*z);
     g.swept.min.copy(g.lo);g.swept.max.copy(g.hi);
     g.swept.min.min(g.lo.subVectors(center,radius));g.swept.max.max(g.hi.addVectors(center,radius));
     g.inv.copy(f.matrix).invert();
     for(const t of s.close){
        if(s.spent.has(t.o))continue;
        const q=contact(g,t);
        if(q)strike(a,g,q,t)
     }
     if(a.impacts<limit&&(a.mast||abs(center.x-g.mid.x)+abs(center.z-g.mid.z)>.46))scenery(a,g,limit);
     g.prev.copy(g.inv)
   }
   for(const [b,p] of s.touched)testSupport(b,p,true);
   s.touched.clear()
 }
 return {init,step}
})();
