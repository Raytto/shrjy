// Moving rubble keeps contact and buoyancy. Smaller splinters share a ballistic vertex pass.
const Shatter=(()=>{
 function fractureStone(lower,upper){
   const pos=[],uv=[],geom=new T.BufferGeometry(),n=lower.length;
   function face(a,b,c){
     const u=b.clone().sub(a),v=c.clone().sub(a);
     if(u.cross(v).dot(a)<0){let d=b;b=c;c=d}
     for(const p of [a,b,c]){pos.push(p.x,p.y,p.z);uv.push(.5+.81*p.x+.13*p.y,.5+.79*p.z+.24*p.y)}
   }
   const bottom=lower.map(([x,z,y=-.5])=>V(x,y,z)),top=upper.map(([x,z,y=.5])=>V(x,y,z));
   for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face(bottom[i],bottom[j],top[j]);face(top[j],top[i],bottom[i]);
      if(i&&j){face(bottom[0],bottom[j],bottom[i]);face(top[0],top[i],top[j])}
   }
   geom.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));geom.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));geom.computeVertexNormals();return geom
 }
 const wedge=[[-.53,-.39],[.54,-.26],[-.12,.58]],
       shifted=[[-.51,-.49],[.53,-.21],[.18,.41],[-.41,.33]],
       five=[[-.5,-.39],[.19,-.45],[.51,-.18],[.38,.47],[-.48,.29]];
 const shapes=[
   fractureStone(wedge,wedge),
   fractureStone([[-.35,-.5],[.39,-.27],[.07,.55]],[[-.59,-.29,.32],[.5,-.23,.41],[-.16,.41,.15]]),
   fractureStone(shifted,[[-.33,-.32,.35],[.46,-.38,.56],[.12,.29,.29],[-.33,.48,.08]]),
   fractureStone(five,[[-.46,-.19,.02],[.08,-.5,.29],[.4,-.05,.52],[.24,.35,.46],[-.39,.44,.25]]),
   fractureStone([[-.48,-.5],[.43,-.5],[.57,.5],[-.54,.5]],[[-.43,-.5],[.52,-.5],[.51,.5],[-.44,.5]]),
   fractureStone(shifted,shifted)
 ];
 const bins=shapes.map((shape,i)=>new Batch(shape,i===0?3600:i===5?1900:2352,true,true,false));
 function draw(o,k){
   const b=bins[o.shape-3];if(!b||b.mesh.count>=b.cap)return;
   b.add(trs(m1,o.x,o.y,o.z,o.w*k,o.h*k,o.d*k,o.a,o.b,o.roll||0),o.col,o.id,1,1,o.ao||1);
   if(o.bed)crust(o,k)
 }
 const cap=24000,geom=new T.BufferGeometry();
 geom.isInstancedBufferGeometry=true;
 const co=[[-.58,-.36,-.3],[.5,-.22,-.49],[.17,-.28,.6],[-.21,.4,.03]].map(v=>V(...v)),verts=[];
 for(let [i,j,k] of [[0,1,2],[0,3,1],[1,3,2],[0,2,3]]){
   let a=co[i],b=co[j],c=co[k];
   if(b.clone().sub(a).cross(c.clone().sub(a)).dot(a)<0)verts.push(...a.toArray(),...c.toArray(),...b.toArray());
   else verts.push(...a.toArray(),...b.toArray(),...c.toArray())
 }
 geom.setAttribute('position',new T.BufferAttribute(new Float32Array(verts),3));geom.computeVertexNormals();
 const attrs=['emitter','ballistic','colorLife','extentSpin'].map(name=>{
   let a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(T.DynamicDrawUsage);geom.setAttribute(name,a);return a
 });
 const [emitter,ballistic,colorLife,extentSpin]=attrs;
 const shader=new T.ShaderMaterial({uniforms,
 vertexShader:`
  uniform float clock;
  uniform vec3 sun;
  uniform vec3 eye;
  uniform vec4 fire;
  uniform vec4 cycle;
  uniform vec4 blue;
  uniform vec4 immersion;
  attribute vec4 emitter;
  attribute vec4 ballistic;
  attribute vec4 colorLife;
  attribute vec4 extentSpin;
  varying vec3 shade;
  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  void main(){
    float t=clock-emitter.w,life=colorLife.w;
    if(t<0.||t>life||life<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
    float y=emitter.y,w=ballistic.y,g=10.45,base=ballistic.w;
    float hit=(w+sqrt(max(0.,w*w+4.*g*max(.001,y-base))))/(2.*g);
    float drop=clamp(t,0.,hit),roll=max(0.,t-hit);
    float up=min(6.1,(2.*g*hit-w)*.32),u=min(roll,up/g);
    float run=drop*(1.-.121*min(drop,2.55))+.166*(1.-exp(-roll*3.32));
    vec3 pos=emitter.xyz+vec3(ballistic.x*run,0.,ballistic.z*run);
    pos.y=t<hit?y+(w-drop*g)*drop:base+u*(up-g*u);
    float vortex=0.;
    if(blue.w>.01){
       vec3 dir=pos-blue.xyz;
       vortex=(1.-smoothstep(10.,18.,length(dir)))*min(1.,blue.w*.773);
       dir.xz=rot(vortex*(1.+clock*.31+extentSpin.w*.44))*dir.xz;
       dir.y=dir.y*.26+sin(extentSpin.w*1.87+t*5.)*1.23;
       pos=mix(pos,blue.xyz+dir*.63,vortex);
    }
    vec3 dimensions=extentSpin.xyz;
    float spin=extentSpin.w,angle=spin*(.341+min(t,hit+.6)+.45*vortex);
    mat2 yz=rot(angle*1.57),xz=rot(angle);
    vec3 v=position*dimensions*(1.-smoothstep(life*.81,life,t)),N=normalize(normal/dimensions);
    v.yz=yz*v.yz;v.xz=xz*v.xz;N.yz=yz*N.yz;N.xz=xz*N.xz;
    pos+=v;
    vec3 view=eye-pos;
    float d=length(view);view/=max(d,.001);
    float day=cycle.x,light=max(0.,dot(sun,N))*(.4+.38*day);
    vec3 col=colorLife.rgb;
    shade=col*(vec3(.52,.58,.696)*(.45+day*.57)+light*vec3(1.,.93,.78)+.15*N.y);
    float glint=pow(max(0.,dot(reflect(-view,N),sun)),24.);
    shade+=mix(.19,1.28,step(dimensions.y,dimensions.x*.18))*glint*(.34+day);
    vec3 df=pos-fire.xyz;
    shade+=vec3(1.,.399,.061)*fire.w*3.33/(dot(df,df)+5.);
    shade+=vec3(.03,.76,1.)*vortex*.55;
    shade=mix(shade,vec3(.21,.35,.54)+day*vec3(.51,.44,.34),smoothstep(50.,440.,d)*.78);
    shade=mix(shade,vec3(.05,.4,.51),immersion.x*.57);
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }`,
 fragmentShader:`varying vec3 shade;void main(){gl_FragColor=vec4(shade,1.);}`});
 geom.instanceCount=0;
 const mesh=new T.Mesh(geom,shader);
 mesh.frustumCulled=false;scene.add(mesh);fxLayers.push(mesh);
 let write=0,used=0,last=0,limit=0,dirty0=cap,dirty1=0,generated=0;
 function reset(){write=used=last=generated=0;dirty0=cap;dirty1=geom.instanceCount=0;limit=budget.fine||7000}
 function limitRing(){
   if(limit===budget.fine)return;
   limit=budget.fine||7000;used=min(limit,used);write=write%limit
 }
 function flush(){
   limitRing();
   if(sim>last){used=write=0}
   geom.instanceCount=used;
   if(dirty1>dirty0){
      for(const a of attrs){
        a.clearUpdateRanges();a.addUpdateRange(dirty0*4,(dirty1-dirty0)*4);a.needsUpdate=true
      }
      dirty0=cap;dirty1=0
   }
 }
 function fleck(x,y,z,vx,vy,vz,base,c,size,tall,depth,life,spin){
   const k=write++;if(write===limit)write=0;
   dirty0=min(dirty0,k);dirty1=max(dirty1,k+1);used=max(used,k+1);
   last=max(last,sim+life);generated++;
   emitter.setXYZW(k,x,y,z,sim);
   ballistic.setXYZW(k,vx,vy,vz,base+size*rr(.1,.29));
   colorLife.setXYZW(k,(c>>>16&255)/255,(c>>>8&255)/255,(c&255)/255,life);
   extentSpin.setXYZW(k,size,tall*size,depth*size,spin)
 }
 const glass=[0x8ba9be,0xb2d8ef,0x547792,0xe0f6ff,0x446e82,0x6598b9,0x6491a6],
       stone=[0xc2bcae,0xb9afa0,0x9d9385,0x918f89,0xd3c9b2,0xeae5db,0x71777e,0xe2dbcd],
       alloy=[0x929ca2,0x394758,0x495259,0xa8b3b3,0xd9ddde],
       timber=[0x75442a,0x9e6638,0x57321d,0xe3ab68,0xc38649];

function breakSkin(o,center,force,falling,quiet){
   const {x,y,z,w,h,d,b,type,draw:pattern}=o,meta=pattern[0];
   const panel=type==='wall',slab=type==='floor'||type==='pave'||type==='bridge'||type==='span',tree=type==='tree',wood=tree||type==='block'||type==='bench'||type==='wood'||type==='desk'||type==='chair';
   const mass=panel||slab||type==='bearing'||type==='dam'||type==='core'||type==='girder';
   const glassy=panel&&meta&&(meta.t===6||meta.t>=62&&meta.t<80||meta.t===145||meta.t===146||meta.t>=180||pattern.length>3);
   const tangent=panel&&w<d,maxEdge=max(w,h,d),deep=maxEdge>4.38;
   const eye=director?camera.position:vehicle||player||camera.position;
   const l2=(eye.x-x)**2+(eye.z-z)**2;
   if(l2>(budget.liveDistance+30)**2&&!vortices.length)return;
   const large=breakCount>=53||falling,small=o.partial||quiet&&breakCount<3,stress=rubble.length/debrisMaximum();
   const scale=(l2<62**2?1:l2<137**2?.71:.346);
   const baseTone=type==='dam'?0xa5a6a1:type==='pave'?0x535b61:wood?0x9a6339:o.color||0xffffff;
   // Keep a few hefty lintels amid a wide distribution of broken panels, struts, and glass.
   let n=tree?12:small?mass?4:2:!mass?large?1:4:large?falling?2.69:4.96:deep?11:9;
   let desired=n*(.19+.81*budget.amount)*scale;
   if(stress>.8)desired*=stress>.98?(large?.53:.81):.89;
   n=max(mass&&!large||!large&&l2<69**2?1:0,floor(desired+rnd()));
   if(large&&!mass&&!tree&&rnd()<(stress>.85?.91:.42))n=0;
   if(stress>.88&&l2>163**2)n=0;
   const fw=min(8,w),fh=min(h,5.4),fd=min(d,8),spread=falling?.78:1;
   for(let j=0;j<n;j++){
     const major=j===0||mass&&deep&&j===1&&!small&&rnd()<.68;
     const leaf=tree&&j>1,frame=!leaf&&(glassy||type==='core'||type==='girder'||wood)&&!small&&rnd()<(glassy?.215:.135);
     const shard=!leaf&&!frame&&glassy&&rnd()<(major?.45:.73);
     const shape=frame?7:leaf?rnd()<.15?0:4:shard?rnd()>.29?3:8:wood?7:rnd()>.061?4+floor(rnd()*3):1;
     const size=leaf?rr(.28,.67):frame?rr(.663,1.05):major?mass?small?rr(.28,.477):rr(.446,.91):min(max(maxEdge,.18),rr(.27,.548)):rr(.144,.455);
     const tone=leaf?pick([0x72a441,0x336732,0x4b7029]):wood?pick(timber):frame?pick(alloy):shard?pick(glass):mass&&(baseTone===0xffffff||rnd()<.55)?pick(stone):baseTone;
     const tex=leaf?52:wood?51:shard?6:frame?0:mass&&rnd()<.37?48:0;
     const fx=x+rr(-.48,.48)*fw,fy=y+rr(-.468,.468)*fh,fz=z+rr(-.48,.48)*fd;
     const dx=fx-center.x,dy=fy-center.y,dz=fz-center.z;
     const power=force*rr(.42,1.22)/(hypot(dx,dy,dz)+.683);
     const length=frame?min(maxEdge/size,rr(1.21,3.16)):major&&mass?rr(1.11,1.69):rr(.74,1.29);
     const height=frame?rr(.11,.26):shard?rr(.058,.137):slab?rr(.31,.68):rr(.44,.935);
     const c=chip(fx,fy,fz,(dx*power+rr(-3.3,3.3))*spread,max(-6,dy*power)+rr(.99,falling?5.44:7.8),(dz*power+rr(-3.3,3.3))*spread,size,tone,tex,
         shape,length,height,frame?rr(.11,.29):rr(.63,1.18),major&&mass?rr(56,91):rr(4.4,22));
     c.ao=rr(.76,1.04);c.roll=rr(-1.53,1.53);c.wr=rr(-7.92,8.25);
     if(frame){c.a=tangent?HPI:rr(-.17,.17);c.roll=rnd()<.5?HPI:.02}
     c.s*=major?.68:1.48;c.t*=major?.83:1.38;c.wr*=major?.79:1.19;
     if(leaf){c.y+=2.34;c.life=rr(4,9)*budget.linger}
     if(falling)c.vy*=.59
   }
   if(l2<(budget.minorDistance+58)**2){
     limitRing();
     const field=clamp(1.3-sqrt(l2)/(budget.minorDistance+48),.076,1);
     const qty=mass?small?24:falling?11.1:large?27:43:large?2.7:10;
     const nf=floor(qty*field*(.25+budget.amount*.75)+rnd());
     const base=x<west?Peak.ground(x,z):overWater(x,z)?-1.81:type==='pave'?-.48:.023;
     for(let j=0;j<nf;j++){
        const fx=x+rr(-.48,.48)*fw,fy=max(base+.03,y+rr(-.491,.491)*fh),fz=z+rr(-.48,.48)*fd;
        const dx=fx-center.x,dy=fy-center.y,dz=fz-center.z,dist=hypot(dx,dy,dz);
        const k=clamp(force*rr(.27,1.49),2,29)/(dist+.787);
        const glaze=glassy&&rnd()<.53,beam=!glaze&&rnd()<(wood?.8:glassy?.39:.17);
        const size=(.042+pow(rnd(),1.67)*(small?.147:glaze?.38:.296))*budget.size;
        const tone=wood?pick(timber):glaze?pick(glass):beam?pick(alloy):rnd()<.28&&baseTone!==0xffffff?baseTone:pick(stone);
        const blast=falling?.71:small?.61:1.11;
        fleck(fx,fy,fz,(dx*k+rr(-4.32,4.32))*blast,clamp(dy*k,-7,12)*blast+rr(.66,7.21),(dz*k+rr(-4.32,4.32))*blast,base,
          tone,size*(beam?2.19:1),beam?.126:glaze?.098:rr(.42,1.08),beam?.181:rr(.51,1.11),
          min(13.7,sqrt(max(0,fy-base)*.121)+rr(1.84,7.47)*(.74+.26*budget.linger)),sig()*rr(6.6,18.76))
     }
   }
   if(!quiet&&rnd()<(falling?.081:large?mass?.244:.11:.69)){
     const r=falling?4.55:mass?3.61:2.1;
     smoke(x,max(.37,y),z,rr(-1.77,1.77),rr(.78,2.38),rr(-1.7,1.7),r,rr(.942,2.37),pick([0xe6d7bd,0xcac0b2,0xab9f91]),falling?.305:.277);
   }
 }
 // One tumbling compound body carries a cracked concrete core, spalled edges and
 // irregular offcuts. Use the same motion, wake-up and gravity as other rubble.
 function roadfall(o,a,q){
    const px=o.x,pz=o.z,eye=director?camera.position:vehicle||player||camera.position;
    const d2=(px-eye.x)**2+(pz-eye.z)**2;
    if(d2>(budget.minorDistance+69)**2||overWater(px,pz))return;
    const density=d2<52*52?1:d2<97*97?.68:.28;
    const qty=floor((a.mast?12:4.9)*(.37+.63*budget.amount)*density+rnd());
    const yaw=q+rr(-.74,.74),far=a.mast?6.67:3.14,dx=sin(yaw),dz=cos(yaw);
    for(let i=0;i<qty;i++){
       const u=i?rr(-far,far):0,v=rr(-1.5,1.5);
       const x=px+u*dz+v*dx,z=pz-u*dx+v*dz;
       const r=rr(1.07,1.53)*(budget.tier>=5?.91:1),speed=rr(1.4,5.71);
       const part=chip(x,rr(.93,2.18),z,dx*speed+rr(-1,1),rr(1.36,4.6),dz*speed+rr(-1,1),
        r,pick(stone),48,rnd()<.77?6:5,rr(1.04,1.56),rr(.51,.99),rr(.73,1.21),rr(57,96));
       part.s*=.48;part.t*=.37;part.wr=rr(-3,3);part.roll=rr(-2,2);
       part.ao=rr(.67,.89);
       part.bed=[];
       const ribs=3+floor(1.08*budget.tier+rnd()),length=part.w,width=part.d;
       for(let j=0;j<ribs;j++){
         const angle=rr(-.39,.39)+TAU*j/ribs;
         const rod=j===1&&rnd()<.31,glaze=!rod&&rnd()<.15;
         const extent=j===0?.28:rr(.33,.54),h=j===0?.38:rr(-.18,.21);
         const s=r*rr(.29,.63);
         const matrix=trs(M(),sin(angle)*extent*length,h*part.h,cos(angle)*extent*width,
              rod?length*1.46:s*rr(1,1.47),s*(rod?.21:glaze?.09:rr(.57,.96)),s*(rod?.19:rr(.78,1.15)),angle+rr(-.35,.35),rr(-.57,.65),rr(-.5,.45));
         part.bed.push({matrix,idx:rod?4:glaze?0:1+floor(3*rnd()),t:rod?0:glaze?6:48,c:rod?pick(alloy):glaze?pick(glass):pick(stone),ao:rr(.76,1.07)});
       }
    }
 }
 const chunksBasis=M(),chunksOut=M();
 function rupture(o,force){
    if(!o.bed||force<4)return;
    // Once a second impact pries the skin loose it flies independently.
    const saved=seed;seed=(saved^Math.imul(floor(o.x*944+o.z*774),22531))>>>0;
    trs(chunksBasis,o.x,o.y,o.z,1,1,1,o.a,o.b,o.roll||0);
    for(let p of o.bed){
       chunksOut.multiplyMatrices(chunksBasis,p.matrix);
       const m=chunksOut.elements,x=m[12],y=m[13],z=m[14];
       const u=min(8.5,force*.61),size=hypot(m[0],m[1],m[2]);
       fleck(x,y,z,o.vx+(x-o.x)*u,rr(1,5.6)+o.vy*.48,o.vz+(z-o.z)*u,
        min(y-.04,max(-13,groundAt(x,z,y+.3))),p.c,min(1.9,size),p.idx===0?.07:p.idx===4?.15:.55,p.idx===4?.21:.72,rr(3.87,7.86),rr(-8,8));
    }
    o.bed=null;
    seed=saved
 }
 function crust(o,k){
   if((camera.position.x-o.x)**2+(camera.position.z-o.z)**2>(budget.minorDistance+13)**2)return;
   trs(chunksBasis,o.x,o.y,o.z,k,k,k,o.a,o.b,o.roll||0);
   const n=min(o.bed.length,4+budget.tier);
   for(let i=0;i<n;i++){
     const p=o.bed[i],bin=bins[p.idx];
     if(bin.mesh.count<bin.cap*.72)bin.add(chunksOut.multiplyMatrices(chunksBasis,p.matrix),p.c,p.t,1,1,p.ao)
   }
 }
 function shower(p,r,n){
   if(r<2||n<8||p.y<-.56||overWater(p.x,p.z)||p.x<west)return;
   const eye=camera.position,dx=eye.x-p.x,dz=eye.z-p.z,d=hypot(dx,dz);
   if(d>budget.minorDistance+17||d<.01||p.y>125)return;
   const prev=seed;seed=(seed^Math.imul(stats.broken+44281,1528123))>>>0;
   const amount=min(1,n/38),up=atan2(dx,dz),scale=min(1,35/(d+1));
   const qty=clamp(floor(275*budget.amount*scale*amount),16,530);
   const lift=max(.15,p.y-r*.29),fx=dx/d,fz=dz/d;
   if(n>=45&&lift<4.8&&d>9&&r>4.6){
     const shove=min(d*.525,r*.367);
     roadfall({x:p.x+fx*shove,z:p.z+fz*shove},{mast:false},up)
   }
   for(let i=0;i<qty;i++){
     const heavy=i%9===0,clump=i%3===1;
     const a=rr(-.71,.71)+up,d0=(clump?.341:.1)*r+rr(-.57,.73),lateral=clump?r*.264:-r*.264;
     const x=p.x+sin(a)*d0+fz*lateral,z=p.z+cos(a)*d0-fx*lateral;
     const y=lift+rr(-.01,min(5,r*.5)),size=(heavy?.37:.145)+pow(rnd(),1.75)*.349;
     const glaze=rnd()<.26;
     const t=glaze?pick(glass):!heavy&&rnd()<.17?pick(alloy):pick(stone),shape=glaze?3:rnd()<.1?7:floor(rr(4,7));
     const s=rr(.4,3.22);
     const part=chip(x,y,z,sin(a)*s+rr(-1.82,1.65),rr(-2.64,2.85),cos(a)*s+rr(-1.87,1.77),size,t,glaze?6:0,shape,shape===7?rr(1.68,2.74):rr(.91,1.49),glaze?.093:shape===7?.26:rr(.57,1.37),shape===7?.32:rr(.78,1.36),rr(16.3,44.7));
     part.roll=rr(-3.14,3.14);part.wr=rr(-7,7)
   }
   for(let i=0;i<min(13,qty*.09);i++){
      const a=up+rr(-1.61,1.61),s=rr(3.1,10.2);
      smoke(p.x+fx*1.6+rr(-2,2),max(.73,lift-.3),p.z+fz*1.6+rr(-2,2),sin(a)*s,rr(.43,1.6),cos(a)*s,rr(4.15,8.25),rr(1.54,2.84),pick([0xb9ad9b,0x988d80,0x665e58]),rr(.29,.48),8)
   }
   seed=prev
 }
 function splinter(k,m,c,t){
    const b=bins[k-3];if(b.mesh.count<b.cap-30)b.add(m,c,t)
 }
 function count(){
    let n=0;for(let i=0;i<used;i++)if(emitter.array[4*i+3]+colorLife.array[4*i+3]>sim)n++;return n
 }
 return {draw,shower,roadfall,rupture,splinter,breakSkin,reset,flush,count,get generated(){return generated},get pool(){return used}}
})();

