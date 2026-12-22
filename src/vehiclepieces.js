// Capture the rendered actor, including the bus glazing, rolling wheels and
// equipment. Vehicle skins are open indexed shells, not the closed primitives
// used by the city, so they must never go through a convex volume cutter.
const VehiclePieces=(()=>{
 const templates=new WeakMap(),overflow=new WeakMap(),pending=[];
 const origin=M(),local=M(),scratch=M(),pt=V(),shade=new T.Color();
 let lastFrame=-1,serial=0,built=0,skipped=0,last=null;
 function capture(c){
   const h=c.breakHull??(c.hull>0?c.hull:c.hullMax);
   // Seat occupants have their own dismount or fall. Capturing even one
   // operator here would also weld their body to the detached panels.
   const model={...c,hull:h,dmg:26*(1-h/max(1,c.hullMax)),dead:false,nearLens:false,
      driver:null,passenger:null,motorPeople:c.crew?[]:null,motorSeat:-1,
      bot:false,cupBot:false,studio:false,breakSource:c};
   const first=moving.map(B=>B.mesh.count),rows=[],restore=[],old=seed,puffs=puffMesh.count;
   try{
      // A full wheel or cockpit batch from the preceding display must
      // not silently force this vehicle to fall back to a cheaper model.
      for(let i=0;i<moving.length;i++){
         const B=moving[i],m=B.mesh,at=max(0,B.cap-(B===dyn?688:B===wheel?96:10));
         if(first[i]<=at)continue;
         for(const a of [m.instanceMatrix,m.instanceColor,B.a]){
            const offset=at*a.itemSize;
            restore.push({array:a.array,offset,data:a.array.slice(offset,first[i]*a.itemSize)})
         }
         restore.push({i,count:first[i]});first[i]=m.count=at
      }
      // Invoke the same level-of-detail and animation path as the actor.
      // Keep the batch ranges private and roll them back before returning.
      if(model.rig)drawRig(model);else carMesh(model);
      for(let i=0;i<moving.length;i++){
         const B=moving[i],m=B.mesh;
         if(B===drops||B.mesh.renderOrder===2||B.g.type==='PlaneGeometry'||!B.g.attributes.position)continue;
         for(let k=first[i]||0;k<m.count;k++){
            const mat=M();m.getMatrixAt(k,mat);m.getColorAt(k,shade);
            if(abs(mat.determinant())<1e-9)continue;
            rows.push({B,k,m:mat,c:shade.getHex(T.LinearSRGBColorSpace),t:B.a.getX(k),
               u:B.a.getY(k),v:B.a.getZ(k),ao:B.a.getW(k)})
         }
      }
   }finally{
      for(const r of restore)if(r.array)r.array.set(r.data,r.offset);else first[r.i]=r.count;
      for(let i=0;i<moving.length;i++)moving[i].mesh.count=first[i]||0;
      seed=old;puffMesh.count=puffs
   }
   return rows
 }
 // Overflow instances must keep the same vehicle shader, especially for
 // glazing. The city cutter's generic overflow material is not applicable.
 function emit(B,m,c,t,u,v,ao){
    while(B.mesh.count>=B.cap){
       let next=overflow.get(B);
       if(!next){
          next=new Batch(new T.BufferGeometry(),64,true,B.cast,false,B.mesh.material);
          const g=B.g;
          for(const key in g.attributes)if(key!=='detail')next.g.setAttribute(key,g.attributes[key]);
          next.g.index=g.index;next.mesh.renderOrder=B.mesh.renderOrder;
          overflow.set(B,next)
       }
       B=next
    }
    B.add(m,c,t,u,v,ao)
 }
 function attach(g,B){
    g.batches.push({cap:1,g:B.g,mesh:{count:0,material:B.mesh.material},add(m,c,t,u,v,ao){
       emit(B,m,c,t,u,v,ao)
    }})
 }
 // A moving assembly owns only a rigid transform. Its submeshes and detail
 // channels are still drawn by the original vehicle materials.
 function assembly(){
    return {lo:V(Infinity,Infinity,Infinity),hi:V(-Infinity,-Infinity,-Infinity),
       points:new Map(),rows:[],index:[],caps:0,triangles:0,batches:[]}
 }
 function include(group,x,y,z){
    const {lo,hi}=group;
    lo.x=min(lo.x,x);lo.y=min(lo.y,y);lo.z=min(lo.z,z);
    hi.x=max(hi.x,x);hi.y=max(hi.y,y);hi.z=max(hi.z,z);
    // Weld repeated surface vertices for contact, keeping the source positions.
    const key=(round(x*128)*16384+round(y*128))*16384+round(z*128);
    if(!group.points.has(key))group.points.set(key,V(x,y,z))
 }
 function seal(g){
    g.center=g.lo.clone().add(g.hi).multiplyScalar(.5);
    g.span=g.hi.clone().sub(g.lo).max(pt.setScalar(.016));
    g.corners=Array.from(g.points.values());delete g.points;
    return g
 }
 // A pile-up can have hundreds of sleepers, each with thousands of curved
 // triangles. Reject runs of neighbouring triangles using local bounds.
 // Only the exact surviving source indices can contribute a support height.
 const blockSize=48;
 function blocks(p,idx){
    const a=new Float32Array(Math.ceil(idx.length/blockSize)*6);
    for(let base=0,k=0;base<idx.length;base+=blockSize,k+=6){
       let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
       for(let i=base,end=min(idx.length,base+blockSize);i<end;i++){
          const j=idx[i]*3,x=p[j],y=p[j+1],z=p[j+2];
          x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);z0=min(z0,z);z1=max(z1,z)
       }
       a[k]=(x0+x1)*.5;a[k+1]=(y0+y1)*.5;a[k+2]=(z0+z1)*.5;
       a[k+3]=(x1-x0)*.5;a[k+4]=(y1-y0)*.5;a[k+5]=(z1-z0)*.5
    }
    return a
 }
 function roof(part,world,x,z,top){
    const e=world.elements,p=part.g.attributes.position.array,idx=part.g.index.array;
    const X=x-e[12],Z=z-e[14],s=part.span,c=part.center;
    const a=abs(e[0]),b=abs(e[4]),d=abs(e[8]),u=abs(e[2]),v=abs(e[6]),w=abs(e[10]);
    if(abs(X-e[0]*c.x-e[4]*c.y-e[8]*c.z)>(a*s.x+b*s.y+d*s.z)*.5+.00001||
       abs(Z-e[2]*c.x-e[6]*c.y-e[10]*c.z)>(u*s.x+v*s.y+w*s.z)*.5+.00001)return top;
    const box=part.blocks??=blocks(p,idx);
    for(let k=0,start=0;k<box.length;k+=6,start+=blockSize){
       const l=box[k],m=box[k+1],n=box[k+2],rx=box[k+3],ry=box[k+4],rz=box[k+5];
       if(abs(X-e[0]*l-e[4]*m-e[8]*n)>a*rx+b*ry+d*rz+.00001||
          abs(Z-e[2]*l-e[6]*m-e[10]*n)>u*rx+v*ry+w*rz+.00001)continue;
       for(let i=start,end=min(idx.length,start+blockSize);i<end;i+=3){
          const j=idx[i]*3,h=idx[i+1]*3,r=idx[i+2]*3;
          const px=p[j],py=p[j+1],pz=p[j+2];
          const ax=p[h]-px,ay=p[h+1]-py,az=p[h+2]-pz;
          const bx=p[r]-px,by=p[r+1]-py,bz=p[r+2]-pz;
          const dx=X-e[0]*px-e[4]*py-e[8]*pz,dz=Z-e[2]*px-e[6]*py-e[10]*pz;
          const A=e[0]*ax+e[4]*ay+e[8]*az,B=e[0]*bx+e[4]*by+e[8]*bz;
          const C=e[2]*ax+e[6]*ay+e[10]*az,D=e[2]*bx+e[6]*by+e[10]*bz;
          const det=A*D-B*C;
          if(abs(det)<1e-7)continue;
          const t=(dx*D-dz*B)/det;
          if(t<0||t>1)continue;
          const f=(dz*A-dx*C)/det;
          if(f<0||f+t>1)continue;
          top=max(top,e[13]+e[1]*(px+t*ax+f*bx)+e[5]*(py+t*ay+f*by)+e[9]*(pz+t*az+f*bz))
       }
    }
    return top
 }
 // The roof and skirt on a bus contain full-length faces. Bisect just the
 // long edges, interpolating the original vertices and paint channels.
 // Each pair of adjacent faces reuses the very same cut point.
 function* shorter(idx,p){
    const first=p.length/3,edges=new Map(),points=[],faces=[];
    const z=i=>i<first?p[i*3+2]:points[i-first].z;
    function divide(i,j,k){
       const a=abs(z(i)-z(j)),b=abs(z(j)-z(k)),c=abs(z(k)-z(i));
       if(max(a,b,c)<=2.1){faces.push(i,j,k);return}
       if(b>=a&&b>=c)[i,j,k]=[j,k,i];
       else if(c>=a)[i,j,k]=[k,i,j];
       const key=min(i,j)*1048576+max(i,j);
       let w=edges.get(key);
       if(w===undefined){
          w=first+points.length;edges.set(key,w);points.push({i,j,z:(z(i)+z(j))*.5})
       }
       divide(i,w,k);divide(w,j,k)
    }
    for(let i=0;i<idx.length;i+=3){
       if(i&&i%1536===0)yield;
       divide(idx[i],idx[i+1],idx[i+2])
    }
    return {faces,points}
 }
 // Interior faces follow the normal of the actual skin. The edge strips
 // and back faces close the cut without assuming a convex or manifold mesh.
 function* sections(B){
    const source=B.g,attrs=source.attributes,glass=B.mesh.renderOrder===5;
    let p=attrs.position.array,idx=source.index.array;
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
    for(let j=0;j<p.length;j+=3){
       if(j&&j%6144===0)yield;
       x0=min(x0,p[j]);x1=max(x1,p[j]);y0=min(y0,p[j+1]);y1=max(y1,p[j+1]);z0=min(z0,p[j+2]);z1=max(z1,p[j+2])
    }
    const length=z1-z0,wide=x1-x0;
    // A complete wheel or a single mirror comes off with its own axle pose.
    if(!glass&&length<2.24&&wide<2.28){
       const part=assembly();
       for(let j=0;j<p.length;j+=3)include(part,p[j],p[j+1],p[j+2]);
       part.g=source;part.triangles=idx.length/3;
       return {single:seal(part)}
    }
    const fields={},thickness=glass?.018:.037,original=attrs.position.count;
    const cut=length>5.3?(yield* shorter(idx,p)):null,count=original+(cut?.points.length||0);
    if(cut)idx=cut.faces;
    for(const key of ['position','normal','lacquer','hinge']){
       const a=attrs[key],size=a.itemSize,data=new a.array.constructor(count*size*2);
       data.set(a.array);
       if(cut)for(let k=0;k<cut.points.length;k++){
          if(k&&k%2048===0)yield;
          const {i,j}=cut.points[k];
          for(let h=0;h<size;h++)data[(k+original)*size+h]=(data[i*size+h]+data[j*size+h])*.5
       }
       data.copyWithin(count*size,0,count*size);
       fields[key]=new T.BufferAttribute(data,size,a.normalized)
    }
    const loc=fields.position.array,norm=fields.normal.array,tint=fields.lacquer.array;
    p=loc.subarray(0,count*3);
    const n=norm.subarray(0,count*3);
    for(let i=0;i<count;i++){
       if(i&&i%2048===0)yield;
       for(let j=0;j<3;j++){
          const k=i*3+j;
          loc[p.length+k]=p[k]-thickness*n[k]/32767;
          norm[n.length+k]=-n[k];
          if(!glass)tint[4*(count+i)+j]=round(tint[i*4+j]*.56)
       }
    }
    const bands=length>6?5:length>2?3:1,splitHeight=!glass&&y1-y0>1.05;
    const groups=[];
    for(let i=0;i<idx.length;i+=3){
       if(i&&i%1536===0)yield;
       const a=idx[i],b=idx[i+1],c=idx[i+2],j=a*3,k=b*3,l=c*3;
       const x=(p[j]+p[k]+p[l])/3,y=(p[j+1]+p[k+1]+p[l+1])/3,z=(p[j+2]+p[k+2]+p[l+2])/3;
       const row=clamp(floor(bands*(z-z0)/max(.01,length)),0,bands-1);
       const key=row*4+(x>(x0+x1)*.5?1:0)+(splitHeight&&y>mix(y0,y1,.54)?2:0);
       const g=groups[key]??=assembly();
       g.index.push(a,b,c);g.triangles++;
       include(g,p[j],p[j+1],p[j+2]);include(g,p[k],p[k+1],p[k+2]);include(g,p[l],p[l+1],p[l+2]);
       // Fine trim, rivets and emblems stay on their parent bodywork.
       if(!glass&&max(abs(p[j]-p[k]),abs(p[j+1]-p[k+1]),abs(p[j+2]-p[k+2]),
                      abs(p[j]-p[l]),abs(p[j+1]-p[l+1]),abs(p[j+2]-p[l+2]))<.22)continue;
       const A=a+count,D=b+count,C=c+count;
       g.index.push(C,D,A,a,A,b,A,D,b,b,D,c,D,C,c,c,C,a,C,A,a);g.caps+=3;
       include(g,loc[A*3],loc[A*3+1],loc[A*3+2]);
       include(g,loc[D*3],loc[D*3+1],loc[D*3+2]);
       include(g,loc[C*3],loc[C*3+1],loc[C*3+2])
    }
    const parts=groups.filter(Boolean);
    for(const part of parts)seal(part);
    return {parts,count,fields}
 }
 // At speed, prepare only the nearest body in the path of the player.
 // These CPU drafts contain no damage, vehicle states or render batches.
 // A hit finishes that same draft. Only a real wreck publishes geometry.
 const drafts=new Map();
 let candidate=null,aimFrame=-1,range=Infinity;
 function anticipate(driver,c,model){
    const speed=abs(driver.sp||0);
    if(!model||c===driver||c.breakSource||speed<14||abs(driver.y-c.y)>3.2)return;
    if(aimFrame!==frame){aimFrame=frame;range=Infinity;candidate=null}
    const dx=c.x-driver.x,dz=c.z-driver.z,si=sin(driver.a),co=cos(driver.a);
    const ahead=(dx*si-dz*co)*Math.sign(driver.sp);
    if(ahead<=0||ahead>=range||ahead>min(73,7+speed*1.3)||abs(dx*co+dz*si)>3.6)return;
    if(templates.has(model.g)&&templates.has(model.v))return;
    range=ahead;candidate=model
 }
 function pump(end){
    const m=candidate;if(!m)return;
    candidate=null;range=Infinity;
    if(frame>aimFrame+1)return;
    for(const B of [m.g,m.v]){
       if(templates.has(B))continue;
       let slot=drafts.get(B);
       if(!slot){
          // Three nearby models at most, each with paint and glazing.
          if(drafts.size>=6)drafts.delete(drafts.keys().next().value);
          slot={steps:sections(B)};drafts.set(B,slot)
       }
       while(!slot.ready){
          if(performance.now()>=end)return;
          const r=slot.steps.next();
          if(r.done){slot.ready=r.value;slot.steps=null}
       }
    }
 }
 function skin(B){
    const cached=templates.get(B);if(cached)return cached;
    const draft=drafts.get(B);drafts.delete(B);
    let data=draft?.ready;
    if(!data){
       const cursor=draft?.steps||sections(B);
       let r;do r=cursor.next();while(!r.done);
       data=r.value
    }
    built++;
    if(data.single){
       attach(data.single,B);
       const result=[data.single];templates.set(B,result);return result
    }
    const {parts,count,fields}=data,glass=B.mesh.renderOrder===5;
    for(const part of parts){
       // Share the attributes between index views. No per-wreck GPU buffers.
       const batch=new Batch(new T.BufferGeometry(),36,true,!glass,false,B.mesh.material);
       for(const key in fields)batch.g.setAttribute(key,fields[key]);
       batch.g.setIndex(part.index);batch.mesh.renderOrder=B.mesh.renderOrder;
       part.g=batch.g;part.front=count;attach(part,batch);
       delete part.index
    }
    templates.set(B,parts);return parts
 }
 // The renderer bends damaged bodywork in the vertex shader. Evaluate the
 // same packed hatches, dents and roof fields once for the collision mesh.
 // The GPU still receives the untouched source and its original channels.
 function ease(a,b,x){
    const t=clamp((x-a)/(b-a));
    return t*t*(3-2*t)
 }
 function damaged(r,parts,clock){
    let swing=r.ao,roof=0,code=floor(r.t*.5);
    const hit=r.t>=65536?r.t:0;
    const wear=hit?0:clamp((.999-(r.t-code*2))*1.14),buckled=code>=8192;
    if(!hit&&!wear&&swing>=0)return parts;
    if(buckled)code-=8192;
    if(swing<=-8){
       roof=floor(-swing-8);
       const hinge=-swing-8-roof;
       swing=hinge>.81?5:-2*hinge
    }
    const left=code&3,right=code>>2&3,midL=code>>4&3,midR=code>>6&3,backL=code>>8&3,backR=code>>10&3;
    const front=code?max(left,right)/3:1,back=max(backL,backR)/3;
    const fore=roof%16/15,middle=(roof>>4&15)/15,tail=(roof>>8&15)/15,offset=(roof>>12)*.5-1;
    const attrs=parts[0].g.attributes,P=attrs.position.array,H=attrs.hinge.array,L=attrs.lacquer.array;
    const out=P.slice(),co=cos(swing),si=sin(swing);
    for(let i=0,j=0;i<P.length;i+=3,j++){
       const X=P[i],Y=P[i+1],Z=P[i+2];
       let x=X,y=Y,z=Z,l=H[j*2]*8/65535,h=H[j*2+1]*8/65535;
       if(l>6){
          if(swing<0){
             const dx=X+l-6,dz=Z+h-6;
             x=6-l+co*dx+si*dz;z=6-h-si*dx+co*dz
          }
          l=2.48;h=0
       }
       if(hit){
          const t=Z/max(.45,l),zone=t<-.49?0:t>.507?3:t>(hit>131071?.215:.096)?2:1;
          const k=(hit>>(4*zone+(X>=0?2:0))&3)/3,end=zone===0||zone===3;
          const ripple=sin(12*Y+Z*5)*sin(X*11+Z*9);
          const side=ease(.482,.834,abs(X))*(1-ease(1.16,1.75,Y)),dent=k*(.082+.037*ripple+.057*k);
          x-=Math.sign(X)*side*dent*(end?.387:1);
          if(end)z-=Math.sign(Z)*dent*ease(.47,1,abs(t))*1.56;
          y-=k*side*(.056+.044*ripple);
          if(h>0&&t<-.49)y+=max(0,-Z-h)*k*.184
       }
       if(wear&&l>0){
          const along=abs(z)/l,end=ease(.57,1,along),sign=code>=4096?-1:1;
          let side=clamp(.54+.47*x,.14,1);
          if(code){
             const u=ease(-.636,.636,X),mid=mix(midL,midR,u);
             let local=clamp((mix(mid,mix(left,right,u),1-ease(-.821,-.24,Z/l))+
               (mix(backL,backR,u)-mid)*ease(.24,.821,Z/l))/3);
             if(round(L[j*4+3]/17)===7)local=max(local,Z<-.32?front*.853:Z>.571?back*.742:0);
             side=.062+.938*local
          }
          const force=wear*side,dent=force*end,ripple=sin(X*16.3+Z*7.7)*sin(Y*14.4);
          z-=Math.sign(z)*dent*(.163+(y<=.46?.086+.041*ripple:0));
          x-=x*dent*(.061+.026*ripple);y+=dent*(.063-(y<=.46?.169:0)+.042*sin(x*7.9)+.034*ripple);
          const door=(1-end)*ease(.56,.89,abs(x))*force;
          x-=Math.sign(x)*door*(.083+.025*sin(13*y+3.7*z));
          y-=door*.041;x+=ease(1.1,1.63,y)*wear*wear*.049*sign;
          y-=ease(1,1.83,y)*side*wear*wear*.061;
          if(buckled){
             const severe=.44*ease(.056,.38,wear)+.56*ease(.34,.98,wear),fin=ease(.49,.973,along);
             const seam=sin(8.4*Z+2.3*Y+.8*sin(6*X));
             const crush=severe*fin*max(max(front,back)>.01&&Z*(front>=back?1:-1)<0?.45:0,ease(.05,.67,side));
             z-=Math.sign(z)*crush*(.511+.088*seam+.059*ripple);
             y+=crush*(ease(.32,.93,Y)*.56-.134+.072*seam+.062*sin(X*8));
             x-=crush*(x*.134+.054*sign);
             const bend=severe*door*(1-fin);x-=Math.sign(x)*bend*(.287+.077*seam);y-=bend*.129
          }
          if(h>0){
             let k=clamp((wear*front-.161)*1.441)*(.323+.064*sin(clock*18.3));
             if(swing>4.5)k=min(k,.187);
             const u=max(0,-z-h);y+=u*k;z+=u*k*k*.51
          }
       }
       if(roof){
          const w=Z/max(.45,l),depth=mix(middle,w<0?fore:tail,ease(.04,.77,abs(w)))*
             clamp(.915+.26*offset*X,.59,1)*ease(.28,.81,Y);
          const wave=sin(12.3*Z+sin(X*5))*sin(9.6*X+Y);
          y-=depth*(.148+.615*max(0,y-.507)+.076*wave);
          x+=depth*(.117*X+.072*offset);z+=depth*(.064*Math.sign(Z)+.036*wave)
       }
       out[i]=x;out[i+1]=y;out[i+2]=z
    }
    const pos=new T.BufferAttribute(out,3);
    return parts.map(part=>{
       const g=new T.BufferGeometry(),idx=part.g.index.array;
       g.index=part.g.index;g.setAttribute('position',pos);
       const group=assembly();
       for(let i=0;i<idx.length;i++){
          const j=idx[i]*3;
          include(group,out[j],out[j+1],out[j+2])
       }
       const {lo,hi,span,center,corners}=seal(group);
       return {...part,g,lo,hi,span,center,corners,blocks:null}
    })
 }
 function kit(group){
    // A light stack, a handle or an instrument group breaks away with every
    // original bolt. Use the original geometry for the support cloud too.
    const positions=[];
    for(const r of group.rows){
       const a=r.B.g.attributes.position,idx=r.B.g.index?.array,offset=positions.length/3;
       for(let j=0;j<a.count;j++){
          pt.fromBufferAttribute(a,j).applyMatrix4(r.m);
          positions.push(pt.x,pt.y,pt.z);include(group,pt.x,pt.y,pt.z)
       }
       for(let j=0,limit=idx?idx.length:a.count;j<limit;j++)group.index.push(offset+(idx?idx[j]:j))
    }
    group.g=new T.BufferGeometry();
    group.g.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
    group.g.setIndex(group.index);delete group.index;
    group.batches.push({cap:1,mesh:{count:0},add(m){
       for(const r of group.rows)emit(r.B,scratch.multiplyMatrices(m,r.m),r.c,r.t,r.u,r.v,r.ao)
    }});
    return seal(group)
 }
 function breakUp(job){
    const {rows,center,style,x,y,z,root,velocity}=job,trim=new Map();
    const owner={type:'vehicle',x,y,z,draw:rows,fracture:'metal'};
    const saved=seed,token=job.token;
    seed=(Math.imul(token,97889)^floor(x*9127+z*313))>>>0;
    let cuts=0,triangles=0,panels=0,glass=0,split=0,surfaces=0;
    function release(r,parts,material){
       owner.fracture=material;
       SourceCut.row(owner,r,center,7.35,false,false,true,parts,b=>{
          b.vx+=velocity.x;b.vy+=velocity.y;b.vz+=velocity.z;
          b.u=r.u;b.v=r.v;b.ao=r.ao;
          b.vehiclePart=token;b.vehicleStyle=style;
          cuts++;if(material==='glass')glass++;
          if(b.part.caps)panels++;
          surfaces+=b.part.triangles||0
       })
    }
    try{
       const inv=local.copy(root).invert();
       for(const r of rows){
          if(r.B.g.attributes.lacquer){
             triangles+=r.B.g.index.count/3;
             release(r,damaged(r,skin(r.B),job.clock),r.B.mesh.renderOrder===5?'glass':'metal');continue
          }
          const m=M().multiplyMatrices(inv,r.m),e=m.elements;
          const w=hypot(e[0],e[1],e[2]),h=hypot(e[4],e[5],e[6]),d=hypot(e[8],e[9],e[10]);
          const material=r.t===6?'glass':r.t===51?'wood':'metal';
          if((r.B===dyn||r.B===wheel)&&max(w,h,d)>1.36&&min(w,h,d)>.012&&split<7){
             release(r,null,material);split++;continue
          }
          const key=material+'/'+(e[12]>0?1:0)+'/'+clamp(floor(e[14]/1.62+.5),-2,2);
          let g=trim.get(key);
          if(!g){g=assembly();g.material=material;trim.set(key,g)}
          g.rows.push({...r,m})
       }
       for(const g of trim.values())release({...g.rows[0],m:root},[kit(g)],g.material);
       last={style,token,cuts,triangles,surfaces,panels,glass,sources:rows.length}
    }finally{seed=saved}
 }
 function wreck(c){
    const rows=capture(c);if(!rows.length)return;
    const style=c.rig?16+c.support:c.style,x=c.x,y=c.y,z=c.z;
    const root=trs(origin,x,y,z,1,1,1,-c.a,c.pitch||0,c.roll||0).clone();
    const f=c.def||{h:1.6};
    const center=c.breakPoint||V(x,y+f.h*.47,z);
    const velocity=V((c.vx||0)+sin(c.a)*(c.sp||0),c.vy||0,(c.vz||0)-cos(c.a)*(c.sp||0)).multiplyScalar(.64);
    const job={rows,style,x,y,z,root,center,velocity,clock:sim,token:++serial};
    // A pile-up must not bake a fleet of new meshes in one frame. Pending
    // sources retain their crash pose, never a replacement wreck model.
    if(lastFrame!==frame&&!pending.length){lastFrame=frame;breakUp(job)}
    else{
       if(pending.length>=24){pending.shift();skipped++}
       pending.push(job)
    }
 }
 function step(){
    if(!pending.length)return;
    const start=performance.now();
    for(let i=0;i<3&&pending.length&&performance.now()-start<2.5;i++){
       const job=pending.shift();
       if(!PropDebris.far(job.x,job.z))breakUp(job);else skipped++
    }
 }
 function draw(){
    for(const job of pending)for(const r of job.rows)emit(r.B,r.m,r.c,r.t,r.u,r.v,r.ao)
 }
 function reset(){pending.length=0;lastFrame=-1;last=null;serial=skipped=0;drafts.clear();candidate=null;aimFrame=-1;range=Infinity}
 function report(){return {last,built,skipped,pending:pending.length}}
 return {anticipate,pump,wreck,draw,step,reset,report,roof}
})();
