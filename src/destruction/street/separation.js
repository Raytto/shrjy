 // Rotate around a horizontal hinge. The contact direction, not a single preset axis,
 // determines where a pole tips, regardless of which side of the vehicle touches it.
 function hinge(m,u,v,a,ox,oy,oz,x,y,z,k=1){
    const c=cos(a),s=sin(a),b=1-c,A=(1-u*u*b)*k,B=u*s*k,C=-u*v*b*k,D=c*k,E=v*s*k,F=(1-v*v*b)*k;
    return m.set(A,B,C,x-A*ox-B*oy-C*oz,
                -B,D,-E,y+B*ox-D*oy+E*oz,
                 C,E,F,z-C*ox-E*oy-F*oz,0,0,0,1)
 }
 function mask(o,hide){
   // Touch static buffers only when a low speed bend starts and ends.
   for(const r of o.draw){r.B.mesh.setMatrixAt(r.k,hide?zero:r.m);r.B.dirty=true}
   shadowDirty=reflectDirty=true
 }
 function rows(list,m,dark){
   for(const r of list){
      const out=r.B===pillars?wheel:r.B===greens?frag:dyn;
      const black=dark&&(r.t===7||r.t===153||r.t===255);
      matrix.multiplyMatrices(m,r.m);
      out.add(matrix,black?0x3a464a:r.c,black?4:r.t,
         r.B.a?.getY(r.k),r.B.a?.getZ(r.k),r.B.a?.getW(r.k))
   }
 }
 function pocket(list){
   const lo=[1e5,1e5,1e5],hi=[-1e5,-1e5,-1e5];
   for(const r of list){
      const e=originalElements(r);
      for(let i=0;i<3;i++){
         const d=.5*(abs(e[i])+abs(e[i+4])+abs(e[i+8]));
         lo[i]=min(lo[i],e[12+i]-d);hi[i]=max(hi[i],e[12+i]+d)
      }
   }
   return {x:(lo[0]+hi[0])*.5,y:(lo[1]+hi[1])*.5,z:(lo[2]+hi[2])*.5,
      w:(hi[0]-lo[0])*.5,h:(hi[1]-lo[1])*.5,d:(hi[2]-lo[2])*.5}
 }
 // Existing grouped models (signs, poles, bus stops) also use the rubble
 // budget. Prefer a distant, grounded assembly to one falling beside the car.
 function trim(pool,reserve=0){
    const poles=pool===active,cap=min(poles?24:66,floor(budget.debris/(poles?57:23)))-reserve;
    while(pool.length>cap){
      const eye=director?camera.position:vehicle||player;
      let worst=-1,index=0;
      for(let i=0;i<pool.length;i++){
         const a=pool[i],p=poles?a.tag.o:a;
         const score=(p.x-eye.x)**2+(p.z-eye.z)**2+(a.rest?2304:0)+min(120,poles?a.age:a.life);
         if(score>worst){worst=score;index=i}
      }
      const victim=pool.splice(index,1)[0];
      if(poles&&victim.tag.live===victim){
         if(victim.lean&&!victim.tag.o.dead)mask(victim.tag.o,false);
         victim.tag.live=null
      }
    }
 }
 function makeGroup(t,list,base,x,y,z,dx,dz,a,spin,push,lift,goal=0){
    if(!list.length)return;
    const b=pocket(list),p=V(b.x,b.y,b.z);
    if(base)p.applyMatrix4(base);
    const f={t,list,b,x:p.x+x,y:p.y+y,z:p.z+z,dx,dz,a,spin,goal,
      vx:push*dx,vz:push*dz,vy:lift,life:0,bounces:0,rest:false};
    // The rotating support height is the lowest actual corner; a tilted
    // diagonal lamp arm should not levitate on its former bounding box.
    const points=[];
    for(const row of list){
       const vertex=row.B.g.attributes.position;
       for(let i=0;i<vertex.count;i++){
          p.fromBufferAttribute(vertex,i).applyMatrix4(row.m);
          points.push(dx*(p.x-b.x)+dz*(p.z-b.z),p.y-b.y)
       }
    }
    f.profile=new Float32Array(points);
    trim(scatter,1);
    scatter.push(f);items++
 }
 function swing(t,m,k=1){
   const {o}=t.tag;
   return hinge(m,t.dx,t.dz,t.angle,o.x,t.pivot,o.z,o.x+t.sx,t.pivot+t.dip,o.z+t.sz,k)
 }
 function thickness(g,a){
    const u=sin(a),v=cos(a),p=g.profile;
    let h=-Infinity;
    for(let j=0;j<p.length;j+=2)h=max(h,p[j]*u-p[j+1]*v);
    return h
 }
 // A returning bumper can cut through the actual settled pole, bin or
 // bench frame. Test in the car's local frame, then cut at that pose.
 function recontact(t,list,pose){
    const c=vehicle;
    if(!c?.def||c.rig||c.dead||abs(c.sp)<2.7||!list.length)return false;
    const si=sin(c.a),co=cos(c.a),end=Math.sign(c.sp),w=c.def.w*.5,d=c.def.d*.5;
    for(const r of list){
       const e=matrix.multiplyMatrices(pose,r.m).elements;
       const h=(abs(e[1])+abs(e[5])+abs(e[9]))*.5;
       if(e[13]+h<c.y+.02||e[13]-h>c.y+c.def.h)continue;
       const x=e[12]-c.x,z=e[14]-c.z,lateral=abs(x*co+z*si),lead=(x*si-z*co)*end;
       let rx=0,rz=0;
       for(let k=0;k<12;k+=4){
          rx+=abs(e[k]*co+e[k+2]*si)*.5;
          rz+=abs(e[k]*si-e[k+2]*co)*.5
       }
       if(lateral>w+rx||lead+rz<d*.57||lead-rz>d+.12)continue;
       const at=V(c.x+end*si*d,c.y+.32,c.z-end*co*d);
       impact={o:t.tag.o};
       try{splitRows(t,list,pose,at,()=>true,Infinity)}finally{impact=null}
       return true
    }
    return false
 }
 function freeSide(o,u,v){
    let best=0,r=[u,v];
    const d=min(12.8,o.h+.18);
    for(let a of [0,.34,-.34,.76,-.76,1.17,-1.17,1.52,-1.52,2.2,-2.2,PI]){
       const dx=u*cos(a)+v*sin(a),dz=v*cos(a)-u*sin(a);
       let space=0;
       for(let m=1.08;m<=d+.45;m+=.76){
          const x=o.x+dx*m,z=o.z+dz*m;
          const q=obAt(x,o.y-o.h*.5+.05,z,.221,1.84,.29);
          if(q&&q!==o)break;
          space=m
       }
       const value=space-abs(a)*.59;
       if(value>best){best=value;r=[dx,dz]}
       if(space>d-.78)break
    }
    return r
 }
 function split(tag){
   const o=tag.o,k=tag.kind,base=[],body=[],head=[],secondary=[],arm=[];
   for(let i=0;i<o.draw.length;i++){
      const r=o.draw[i],h=height(r)-tag.y0,e=r.m.elements;
      if(i===0){body.push(r);continue}
      if(h<1.181){base.push(r);continue}
      if(k==='signal'){
         if(i===4||i===5||i===6||h>=5.22&&abs(e[12]-o.x)<1.5&&abs(e[14]-o.z)<2.3){arm.push(r);continue}
         if(h>3.85&&abs(e[12]-o.x)>2.42){head.push(r);continue}
         if(h>3.85&&abs(e[14]-o.z)>1.5){secondary.push(r);continue}
         if(r.t>=30){arm.push(r);continue}
         body.push(r)
      }else if(k==='lamp'){
         if(i===4||i===5)arm.push(r);else head.push(r)
      }else if(h>3.7)head.push(r);else body.push(r)
   }
   return {base,body,head,secondary,arm}
 }
