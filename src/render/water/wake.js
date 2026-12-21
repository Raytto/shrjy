 // A wake follows the actual track instead of rotating a decal with the hull.
 // Samples are taken before the next collision test, so they never cross a quay.
 const N=39,K=5,samples=Array.from({length:N},()=>({}));
 let first=0,size=0,tracked=null,reverse=false,trail=null,stamp=-1;
 function resetWake(){
    tracked=null;size=0;first=0;stamp=-1;
    if(trail)trail.g.setDrawRange(0,0)
 }
 function startTrail(){
    trail=waterGrid(K,N,3);
    const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
      vertexShader:`attribute vec3 wave;
       varying vec3 foam,world;
       void main(){
         foam=wave;world=position;
         gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
       }`,
      fragmentShader:glnoise+`varying vec3 foam,world;
       uniform float clock;uniform vec4 cycle;
       void main(){
          if(foam.z<.015)discard;
          vec2 p=world.xz*vec2(4.28,4.73);
          float f=noise(p*.51-vec2(.23,.61)*clock);
          float g=noise(p*2.17+f*1.59+vec2(.17,-.63)*clock);
          float q=.44*f+.56*g;
          float a=abs(foam.x+(q-.5)*.52);
          float rim=1.-smoothstep(.19,1.,a);
          float churn=smoothstep(.26,.86,q+.117*rim-.086*foam.y);
          vec3 light=mix(vec3(.103,.668,.722),vec3(.95,1.,1.),.46+.53*churn);
          vec3 color=light*mix(vec3(.34,.475,.616),vec3(1.),cycle.x);
          gl_FragColor=vec4(color,clamp((.25+.92*churn)*rim*foam.z,.0,.97));
       }`});
    mat.forceSinglePass=true;trail.m.material=mat;trail.m.renderOrder=2.28;
    trail.g.setDrawRange(0,0)
 }
 function remember(c,back){
    if(c!==tracked||reverse!==back||sim-stamp>.35||stamp>sim||
       size>0&&(abs(c.x-samples[first].x)+abs(c.z-samples[first].z)>5.3)){
       first=size=0;stamp=-1;tracked=c;reverse=back
    }
    if(sim-stamp<.0412)return;
    if(size>0){
       const q=samples[first];
       if((c.x-q.x)**2+(c.z-q.z)**2<.0059)return
    }
    const j=first=(first+1)%N,s=samples[j],dir=back?-1:1,w=currentAt(c.x,c.z);
    s.x=c.x;s.z=c.z;s.fx=sin(c.a)*dir;s.fz=-cos(c.a)*dir;s.t=sim;s.v=abs(c.sp);
    s.dx=w.vx;s.dz=w.vz;stamp=sim;size=min(N-1,size+1)
 }
 // Interpolate the rendered sea triangles. The horizontal grid is sparse
 // offshore, so evaluating a procedural ocean here would bury the foam.
 let seaI=30,seaJ=10;
 function seaLevel(x,z){
   const p=bay.pos.array,w=bay.w,h=bay.h;
   let i=seaI,j=seaJ;
   while(i>0&&p[i*3]>x)i--;
   while(i<w-2&&p[i*3+3]<x)i++;
   while(j>0&&p[(j*w+i)*3+2]>z)j--;
   while(j<h-2&&p[((j+1)*w+i)*3+2]<z)j++;
   seaI=i;seaJ=j;
   const k=(j*w+i)*3,l=k+w*3;
   const u=clamp((x-p[k])/max(.001,p[k+3]-p[k])),v=clamp((z-p[k+2])/max(.001,p[l+2]-p[k+2]));
   return u+v<=1?p[k+1]*(1-u-v)+p[k+4]*u+p[l+1]*v:
      p[l+4]*(u+v-1)+p[k+4]*(1-v)+p[l+1]*(1-u)
 }
 function topAt(x,z){
    return !overWater(x,z)?null:z>=seaStart?seaLevel(x,z):currentAt(x,z).h-.035
 }
 function bowMist(c,fast){
    if(droplets>2400||fast<=.135)return;
    const d=reverse?-1:1,fx=d*sin(c.a),fz=-d*cos(c.a);
    const n=budget.tier>=3?27:12;
    for(let j=0;j<n;j++){
       const p=splashTable[j+14];
       const u=(p.w+sim*(2.5+2.11*p.v))%1;
       const side=j%2?1:-1,l=side*(.68+.37*p.v+u*fast*(p.u+.51)),k=1.23-u*(2.96+1.3*p.v);
       const x=c.x+fx*k-fz*l,z=c.z+fz*k+fx*l,h=topAt(x,z);
       if(h==null)continue;
       const height=(.136+.59*p.u)*fast*4*u*(1-u);
       const w=.025+.038*p.w;
       atom(x,h+.083+height,z,w,w,.07+.109*p.u,c.a+.21*side,(.5-u)*1.12,0xe5ffff)
    }
 }
 function drawWake(){
    if(size<2||sim-stamp>1.66||sim<stamp||!tracked){
       if(trail&&trail.g.drawRange.count)trail.g.setDrawRange(0,0);
       return
    }
    if(!trail)startTrail();
    const c=tracked,dir=reverse?-1:1,live=vehicle===c&&!c.dead&&sim-stamp<.098&&abs(c.sp)>1.05;
    const near=camera.position;
    if((near.x-c.x)**2+(near.z-c.z)**2>181**2){
       trail.g.setDrawRange(0,0);return
    }
    for(let j=0;j<N;j++){
       const current=j===0&&live;
       const sample=samples[(first-min(size-1,max(0,j-1))+N)%N];
       const x0=current?c.x:sample.x,z0=current?c.z:sample.z;
       const fx=current?sin(c.a)*dir:sample.fx,fz=current?-cos(c.a)*dir:sample.fz;
       const age=current?0:sim-sample.t,dt=clamp(age/1.64),speed=current?abs(c.sp):sample.v;
       const power=clamp((speed-.75)*.098);
       const force=j>size?0:min(1,(size-j)*.61)*power*(1-dt)**1.51;
       const px=x0+sample.dx*age*.47,pz=z0+sample.dz*age*.47;
       for(let q=-1;q<=1;q++){
          const lateral=q*(.82+age*(.88+min(16,speed)*.236));
          const half=q?.365+dt*1.22:.746+dt*.939;
          const stern=q?.82-age*.73:-1.879;
          const x=px+fx*stern-fz*lateral,z=pz+fz*stern+fx*lateral;
          for(let i=0;i<K;i++){
             const u=i*.5-1,l=u*half,X=x-fz*l,Z=z+fx*l;
             const h=force>.006?topAt(X,Z):.006;
             const alpha=h==null?0:force*(q?.946:.67);
             const lift=alpha*(q?.135:.069)*(1-abs(u))*(.86+.31*sin(j*.968-sim*14.2));
             const k=((q+1)*N+j)*K+i;
             trail.pos.setXYZ(k,X,(h??tracked.y)+.025+lift,Z);
             trail.aux.setXYZ(k,u,dt,alpha)
          }
       }
    }
    waveCount=size;
    trail.g.setDrawRange(0,(N-1)*(K-1)*6*3);
    trail.pos.needsUpdate=trail.aux.needsUpdate=true;
    if(live)bowMist(c,clamp((abs(c.sp)-1.6)*.071))
 }
