// Whitewater is limited to the training basin. The river and sea keep
// their own material and only receive the wake of the boat under control.
const StreamEffects=(()=>{
 const vs=`
 attribute vec3 wave,drift;
 varying vec3 v,info,path;
 void main(){
    v=position;info=wave;path=drift;
    gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`;
 const fs=sampleShadow+glnoise+`
 varying vec3 v,info,path;
 uniform float clock,mirrorOn;
 uniform mat4 mirrorM;
 uniform sampler2D reflMap;
 void main(){
   bool jet=info.y<-.5;
   if(!jet&&info.x<.011)discard;
   vec3 view=normalize(cameraPosition-v);
   vec3 n=normalize(cross(dFdx(v),dFdy(v)));
   if(dot(n,view)<0.)n=-n;
   float grain=0.,streak=0.,ridge=0.,foam=0.,alpha=.971;
   float age=info.z;
   vec2 uv;
   if(jet){
      // Long highlights travel with water parcels. The darker translucent
      // core is visible between the aerated margins of each sheet.
      uv=vec2(path.x*1.31,(path.y-clock*3.46)*3.78);
      float fold=noise(uv*vec2(1.14,.62));
      uv.x+=(fold-.5)*(.29+.26*age);
      grain=noise(uv*vec2(6.33,2.27)+fold*2.32);
      streak=noise(uv*vec2(8.47,1.17)+fold*1.73);
      ridge=noise(uv*vec2(2.47,.67)+vec2(streak*.34+.62,0.));
      float edge=noise(uv*vec2(16.37,8.72)+vec2(streak,grain)*1.62);
      float skin=grain*.258+ridge*.334+streak*.287+edge*.121;
      float split=path.z*.092+age*age*.137+.027*info.x;
      float lip=1.-smoothstep(.0,.121,age);
      foam=smoothstep(.588,.839,skin+split+.064*lip);
      foam+=.28*smoothstep(.648,.931,edge)*smoothstep(.56,.921,skin+split);
      n=normalize(n+vec3(streak-.5,grain-.5,fold-.5)*(.381+.271*age));
   }else{
      // Blend a pair of offset flow maps to keep eddies moving in the
      // simulated direction, without stretching the texture over time.
      vec2 w=v.xz*vec2(.752,.738);
      float a=fract(clock*.723),b=fract(a+.5),k=abs(2.*a-1.);
      vec2 velocity=clamp(path.xy,vec2(-6.),vec2(6.))*.78+vec2(.022,.038);
      vec2 u=w-velocity*a,z=w-velocity*b;
      grain=mix(noise(u*3.42),noise(z*3.42),k);
      streak=mix(noise(u*vec2(1.56,1.23)+.43*grain),noise(z*vec2(1.56,1.23)+.43*grain),k);
      ridge=noise(w*4.56+vec2(grain,streak));
      float churn=.38*grain+.41*streak+.21*ridge;
      float lace=smoothstep(.41,.83,churn+.28*path.z+.23*info.y);
      float band=max(path.z,smoothstep(.17,.77,info.y));
      float veins=1.-smoothstep(.012,.157,abs(.63*streak+.37*ridge-.46));
      float trail=veins*smoothstep(.39,.79,grain)*(.149+.451*band)*info.z;
      float crest=1.-smoothstep(.0,.098,abs(info.x-.121+(ridge-.5)*.086));
      foam=clamp(lace*clamp(band*1.08+.137*info.z,0.,1.)+crest*path.z*.48+trail,0.,1.);
      n=normalize(n+vec3((streak-.52)*.214,(grain-.5)*.129,(ridge-.52)*.35));
      alpha=mix(.43,.956,smoothstep(.011,.29,info.x));
      alpha=mix(alpha,1.,foam*.84)*smoothstep(.008,.088,info.x+(grain-.5)*.041);
      if(info.x>1.22)alpha-=.28*(1.-foam)*(1.-smoothstep(2.,19.,length(cameraPosition-v)))*max(.0,dot(view,n));
   }
   vec3 refl=reflect(-view,n);
   float fres=pow(1.-max(0.,dot(view,n)),3.);
   float shine=pow(max(0.,dot(refl,sun)),69.);
   float light=shadow(v,n);
   vec3 sky=hazeColor(-view);
   vec3 reflection=hazeColor(vec3(refl.x,abs(refl.y)*.75+.19,refl.z));
   if(!jet&&mirrorOn>.5){
      vec4 clip=mirrorM*vec4(v.x,.0,v.z,1.);
      vec2 tc=clip.xy/clip.w*.5+.5+n.xz*.14;
      if(clip.w>.01&&min(min(tc.x,tc.y),min(1.-tc.x,1.-tc.y))>0.)reflection=texture2D(reflMap,tc).rgb;
   }
   vec3 tint=mix(vec3(.014,.344,.486),vec3(.165,.781,.79),.31*grain+.34*streak+.32*info.z);
   if(jet)tint=mix(vec3(.01,.272,.39),vec3(.39,.81,.91),.381*streak+.42*ridge+.21*age);
   vec3 ambient=ambientColor();
   vec3 water=mix(tint*(ambient+.042),reflection,(jet?.085:.148)+fres*(jet?.22:.49));
   vec3 white=vec3(.869,.969,1.)*(.394+.606*ambient);
   water=mix(water,white*(.88+.16*grain),foam);
   water*=.78+.22*light;
   water+=vec3(.957,.985,1.)*(1.-foam*.65)*shine*light*.83+cityLight(v)*.46;
   if(immersion.x>.02&&!jet){
      // Keep the underside continuous where a steep front crosses eye level.
      float above=smoothstep(-.79,.94,v.y-cameraPosition.y);
      float submerged=smoothstep(.02,.52,immersion.x);
      vec3 volume=mix(vec3(.057,.306,.351),vec3(.134,.476,.543),above);
      water=mix(water,volume*(.65+.48*cycle.x),submerged*(.716-.145*above));
   }
   float d=length(cameraPosition-v);
   water=mix(water,sky,1.-exp(-d*.000372-pow(d*.000608,2.)));
   gl_FragColor=vec4(water,alpha*(1.-smoothstep(811.,952.,d)));
 }`;
 const material=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,transparent:true,depthWrite:true});
 material.forceSinglePass=true;
 const shock=new Float32Array(NN),froth=new Float32Array(NN);
 let shown=false,jetCount=0,droplets=0,fogCount=0,waveCount=0;
 const splashTable=Array.from({length:137},(_,i)=>{
    const a=i*2.399963;
    return {u:(i*.385143)%1,v:(i*.716394)%1,w:(i*.655811)%1,c:cos(a),s:sin(a)}
 });
 function prepare(g){
    g.m.material=material;
    if(g.drift)return;
    g.drift=new T.BufferAttribute(new Float32Array(g.pos.array.length),3).setUsage(T.DynamicDrawUsage);
    g.g.setAttribute('drift',g.drift)
 }
 function reset(){
    prepare(flood);prepare(spill);
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)flood.pos.setXYZ(j*NX+i,i-98,.006,j+DZ-60);
    flood.aux.array.fill(0);flood.drift.array.fill(0);
    spill.m.renderOrder=2.15;
    shown=false;jetCount=droplets=fogCount=waveCount=0;
    flotsam.length=currentCars.length=0;resetWake()
 }
 function markImpact(a){
    const time=a.age-a.run/a.vel;
    if(a.impulse<.19)return;
    const x=a.x,z=damFace+a.run*.957,j1=round(z-DZ+60),i1=round(x)+98;
    const reach=a.energy>.71?10:8;
    const target=max(.07,1.05+.23*sin(time*6.05+a.seed))*a.impulse;
    const initial=max(0,1.27-time*.69);
    for(let j=max(0,j1-reach);j<=min(NZ-1,j1+reach+4);j++){
       const y=j+DZ-60-z,hy=y*(y>0?.681:1.31);
       for(let i=i1-reach,k=i+NX*j;i<=i1+reach;i++,k++){
          const h=H2O[k];
          if(h<.012)continue;
          const u=i-98-x,R=sqrt(u*u*.714+hy*hy),d=R-reach;
          if(d>=0)continue;
          const phase=R*2.36-time*10.44+a.seed;
          const arc=max(0,1-abs(phase/TAU-round(phase/TAU))*8.29)*min(1,R*.55);
          const wall=max(0,1-.46*abs(R-1.17-6.54*time))*initial;
          const crest=sin(phase+.39*sin(u*1.384+sim*3.45));
          const decay=d*d/(reach*reach)*a.energy*target;
          const roller=-d/reach*arc*target*min(1.1,a.energy);
          const bump=decay*(.328*crest+.218)+wall*.33+roller*.236;
          shock[k]=clamp(shock[k]+bump,-.32,.76);
          froth[k]=max(froth[k],min(1,decay*(1.083+.61*crest)+wall*.924+roller*.918))
       }
    }
 }

 function surface(close){
   const positions=flood.pos.array,aux=flood.aux.array,direction=flood.drift.array;
   const start=98-flowRadius,end=98+flowRadius,rows=flowRows;
   for(let j=0;j<rows;j++)for(let i=0,k=j*NX;i<NX;i++,k++){
      const m=k*3,h=H2O[k];
      if(h<=.004||i<start||i>end){
         if(aux[m]===0)continue;
         positions[m+1]=.006;aux[m]=aux[m+1]=aux[m+2]=direction[m]=direction[m+1]=direction[m+2]=0;
         continue
      }
      const left=i?H2O[k-1]:0,right=i+1<NX?H2O[k+1]:0,back=j?H2O[k-NX]:0,front=j+1<NZ?H2O[k+NX]:0;
      const mean=(left+right+back+front)*.25,g=bed[k],vx=speedX[k],vz=speedZ[k];
      const u=min(1,(abs(vx)+abs(vz))*.132),t=mist[k],impact=basinPulse[k];
      const rim=min(left,right,front,back),gradient=(left-right)*vx+(back-front)*vz;
      const bank=clamp(1-rim*7.24)*clamp(h*17);
      const roll=clamp(gradient*.637+.29*u)*bank;
      const foam=clamp(max(froth[k],impact,bank*(.352+roll*.57+.14*u),max(0,h-mean)*.45));
      let top=h+min(.19,g)+clamp(mean-h,-1.14,.68)*min(.59,h*3.4);
      const eddy=sin(i*.698+j*.837-sim*4.26)+.59*cos(i*1.53-j*.65+sim*3.7);
      const surge=shock[k]+roll*.113+(impact*.15+.032*u)*eddy;
      top+=clamp(surge,-.41*h,min(.77,h*.61+.022));
      positions[m+1]=top;
      aux[m]=h;aux[m+1]=t;aux[m+2]=u;
      direction[m]=vx;direction[m+1]=vz;direction[m+2]=foam;
      if(close&&roll>.397&&h>.129&&k%6===2&&droplets<750){
         const phase=(k*.8237+sim*1.89)%1;
         const x=i-98+vx*.116*phase,z=j+DZ-60+vz*.116*phase;
         drops.add(trs(m1,x,top+1.37*phase*(1-phase),z,.045,.05,.146,atan2(vx,vz),phase*2-1),0xe2fbff,7);droplets++
      }
   }
   flood.g.setDrawRange(0,(rows-1)*(NX-1)*6);
   upload(flood,rows*NX)
 }
 // Interpolate the same displaced water drawn underneath the spray and wake.
 function waterAt(x,z){
    const a=x+98,b=z-DZ+60;
    if(!shown||a<0||a>=NX-1||b<0||b>=flowRows-1)return -1;
    const i=floor(a),j=floor(b),k=(j*NX+i)*3+1,u=a-i,v=b-j,w=NX*3,p=flood.pos.array;
    return (1-v)*((1-u)*p[k]+u*p[k+3])+v*((1-u)*p[k+w]+u*p[k+w+3])
 }
 const tubeX=[0,-.79,-.97,-1,-.95,-.76,-.51,-.25,0,.25,.51,.76,.95,1,.97,.79,0];
 const tubeY=[0,.04,.155,.49,.872,.953,.986,1,1,1,.986,.953,.872,.49,.155,.04,0];
 const waveS=tubeX.map((_,i)=>sin(i*1.38)),waveC=tubeX.map((_,i)=>cos(i*1.38));
 const foldS=tubeX.map((_,i)=>sin(i*2.24)),foldC=tubeX.map((_,i)=>cos(i*2.24));
 function sheet(a,index){
    const x0=a.x,d=a.depth,z0=damFace-.43,base=index*spill.w*spill.h;
    const vel=a.vel,run=a.run,progress=min(1,a.reach/run),seed=a.seed;
    for(let j=0;j<spill.h;j++){
       // Recess the first row through the opening into the reservoir.
       const t=max(0,j-1)/(spill.h-2),u=progress*t,z=j===0?damFace-3.37:z0+u*(run+.84);
       const adv=u*run/vel-sim;
       const pressure=clamp(vel*.054,.41,1.2),breaker=.46*sin(adv*9.7+seed)+.54*cos(adv*17.36-seed);
       const swell=.49*sin(adv*6.46+seed)+.31*breaker;
       const taper=progress<.999&&t>.88?max(.014,1-(t-.88)*8.26):1;
       const half=(1.706+u*u*(1.03+.36*pressure)+u*.244*breaker)*taper;
       const height=a.hi*(1-u*u)+.281*u+(.04+.263*u)*swell;
       const thick=d*(1-.19*u+.054*u*breaker)*taper;
       const sa=sin(adv*22.7+seed*.71)*.72,ca=cos(adv*22.7+seed*.71)*.72;
       const sb=sin(adv*42.34+seed)*.28,cb=cos(adv*42.34+seed)*.28;
       for(let i=0;i<spill.w;i++){
          const k=base+j*spill.w+i,p=i===16?0:i,c=tubeX[p],rise=tubeY[p];
          const roll=waveS[p]*ca+waveC[p]*sa+foldC[p]*cb-foldS[p]*sb;
          const x=j===0?x0+1.765*clamp(c*1.117,-1,1):x0+half*c+(.035+.314*u)*roll+u*.28*swell;
          const y=height-(1-rise)*thick+(rise-.63)*(.12+u*.62)*roll;
          const lift=t>0&&u>.78?waterAt(x,z):0;
          const fade=max(0,(u-.78)*4.545);
          const h=j===0?a.lo+d*clamp((rise-.164)*1.63):max(.018,y+fade*(max(-.067,lift)*.54-.56));
          spill.pos.setXYZ(k,x,h,z);
          spill.aux.setXYZ(k,a.energy,-1,u);
          // The third channel increases white flecks around the lips.
          spill.drift.setXYZ(k,x0+c*1.76+.17*(1-rise),(j===0?-10.7:u*run*3.46)/vel+.066*(rise-1),max(abs(c)**2,.61*(1-rise)))
       }
    }
 }
 function atom(x,y,z,w,h,d,a,b,col){
    drops.add(trs(m1,x,y,z,w,h,d,a,b),col,7);droplets++
 }
 function spray(a,budgeted,far){
    const reach=min(1,a.reach/a.run),v=a.vel,x0=a.x,seed=a.seed;
    const landing=damFace+a.run*.954;
    const hn=waterAt(x0,landing),hit=max(.05,hn);
    const streams=far?4:floor(budgeted*.39),count=far?4:budgeted-streams;
    for(let i=0;i<streams;i++){
       const p=splashTable[i];
       const u=(p.u+sim*v/a.run*(.86+.127*p.w)+abs(sin(seed)))%1;
       if(u>reach)continue;
       const x=x0+((i&1)?1:-1)*(1.61+u*(.65+1.5*p.v-.51*p.u));
       const z=damFace+u*a.run;
       const y=a.hi*(1-u*u)+(.19+1.17*p.v)*sin(PI*u)-p.w*min(.61,a.depth*.34);
       if(y<.04)continue;
       const size=.022+.045*p.w;
       atom(x,y,z,size,size*.94,.055+.26*p.u,0,atan2(2*u*a.hi,a.run),i%4?0xcaf8ff:0xfaffff)
    }
    // Small bursts at the gate precede the downstream splash by the
    // flight time of the jet, so a new breach reads instantly.
    if(!far&&budgeted>28){
       const bursts=a.age<.55?6:3;
       for(let i=0;i<bursts&&puffMesh.count<652;i++){
          const p=splashTable[i+23],u=(p.v+sim*1.94+abs(sin(seed)))%1;
          const side=i===1?-1:1,h=a.hi-.21-p.w*min(.53,a.depth*.54);
          const x=x0+(i===2?.147:side)*(1.35+.432*u);
          const y=h+(p.u+.46)*u-u*u*.265;
          const z=damFace+.724+u*2.33;
          billboard(x,y,z,.77+1.25*u,0xe5fcff,(.186+.18*a.energy)*(1-u),1,p.u+seed,u*.89,1.24);fogCount++
       }
    }
    if(a.impulse<.12)return;
    const strength=a.energy*min(1.39,.67+a.hi*.057);
    // Droplets follow short ballistic arcs away from the impact, with a
    // downstream bias matching the momentum received by the liquid cells.
    for(let i=0;i<count;i++){
       const p=splashTable[i],u=(p.w+sim*(1.12+.86*p.v)+.4*Math.abs(sin(seed)))%1;
       const angle=(seed+i*2.39996),c=cos(angle),s=sin(angle);
       const drift=1.08+u*(1.98+p.v*1.53);
       const x=x0+c*(drift+.82*p.u),z=landing+2.08+(s*drift+u*2.27);
       const base=waterAt(x,z);
       if(base<.027&&u>.67)continue;
       const height=(.47+4.55*p.u*p.u)*strength+.06;
       const y=max(hit*.72,base)+.052+4*u*(1-u)*height;
       const size=(.028+.058*p.w)*(1.19-.58*u);
       atom(x,y,z,size,size,.066+.19*p.v,atan2(c,s+.42),atan2((u-.5)*7.39*height,2.78),i%6?0xe7ffff:0x90d5df)
    }
    const plumes=far?3:clamp(floor(budgeted*.198),4,19);
    for(let j=0;j<plumes&&puffMesh.count<655;j++){
       const p=splashTable[j+2],u=(2+p.v+sim*(.64+.72*p.u)+.189*a.i)%1;
       const x=x0+p.c*(.72+2.76*u),z=landing+1.64+p.s*(.68+2.47*u)+u*3.12;
       const y=max(hit*.76,waterAt(x,z))+.21+u*(1.93+2.43*p.u)*strength;
       const a0=(.42+.19*strength)*a.impulse*(1-u)**1.16;
       billboard(x,y,z,1.06+3.24*u+strength*.73,0xe2f9ff,a0,1,p.u+seed,u*.71,.96+p.v*.37);fogCount++
    }
 }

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
 function hull(c,x,y,z,t){
   if(abs(c.sp)>1.07)remember(c,c.sp<0);
   if(!flooding||abs(x)>96||z<DZ-59||z>DZ+79)return y;
   const w=currentAt(x,z);
   if(w.h<=.064||w===canal)return y;
   const s=sin(c.a),b=cos(c.a);
   const bow=currentAt(x+1.61*s,z-1.61*b).h,aft=currentAt(x-1.61*s,z+1.61*b).h;
   const port=currentAt(x-.97*b,z-.97*s).h,star=currentAt(x+.97*b,z+.97*s).h;
   const floor=(bow+aft+port+star+4*w.h)*.125;
   const power=clamp((abs(w.vx)+abs(w.vz))*.128);
   const chop=sin(6.76*sim-x*.58-z*.48)*power;
   // Low-pass the contact plane without letting the gunwale sink at wave crests.
   const pitch=clamp((aft-bow)*.246+.047*chop,-.226,.226);
   const roll=clamp((star-port)*.27+.062*chop,-.225,.225);
   c.pitch=damp(c.pitch,pitch,3.81,t);c.roll=damp(c.roll,roll,4.33,t);
   const target=y+clamp(floor-w.h,-.132,.167)+.091*chop+.059*power;
   return clamp(damp(c.y,target,12.21,t),y-.116,y+.195)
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
    if(shown&&z<DZ+81&&z>DZ-60&&abs(x)<98){
       let h=waterAt(x,z);if(h>.042)return h
    }
    return !overWater(x,z)?null:z>=coast?seaLevel(x,z):currentAt(x,z).h-.035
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
 // A few light fragments from the painted spill shutters are thrown by the
 // first pulse. They remain ordinary debris for collisions, suction and expiry.
 const flotsam=[],currentCars=[];
 function shed(a){
   if(flotsam.length>=21||a.depth<.61||a.hi<.72||a.energy<.38)return;
   const old=seed;
   try{
     seed=(old^Math.imul(a.i*13+round(a.lo*117),15731))>>>0;
     let n=budget.tier>1&&a.energy>.75?2:1;
     for(let j=0;j<n&&flotsam.length<21;j++){
       const sign=sin(a.seed*21.2+j*PI+.52)<0?-1:1;
       const x=a.x+sign*(.55+.47*cos(a.seed*3.74)),z=damFace+.26;
       const h=a.hi-min(.26,a.depth*.4),time=a.run/a.vel;
       const vy=10*time+(.19-h)/max(.16,time);
       const b=chip(x,h,z,sign*(.49+.86*j),vy,a.vel*(.98-.066*j),j?.31:.424,
         j?0xe5b335:a.i%3?0x88949b:0xecd76f,0,j,1.24,.68,j?1.85:2.63,17+j*4);
       b.s*=.521;b.t*=.61;b.waterDriven=true;flotsam.push(b)
     }
   }finally{seed=old}
 }
 function buoyancy(dt){
    for(let i=flotsam.length-1;i>=0;i--){
       const b=flotsam[i];
       if(b.life<=0||sim-b.born>32){flotsam.splice(i,1);continue}
       const w=currentAt(b.x,b.z);
       if(w.h<.24||b.y>w.h+.076||abs(b.vy)>4.6)continue;
       b.vy+=clamp(17.4+(w.h-b.y)*22,0,27)*dt;
       b.s*=1-1.48*dt;b.t*=1-2.4*dt;
       b.b+=clamp(-sin(b.b)*.86+.091*sin(b.x*1.33+sim*3.21),-.51,.51)*dt
    }
 }
 // Hull wakes are sampled before generating the surface so the white lip
 // rides the displaced water. Land vehicles also leave small pressure ripples.
 function markHulls(){
    currentCars.length=0;
    let left=12;
    for(const c of cars){
       if(c.dead||c.rig||abs(c.x)>=92||c.z<DZ-55||c.z>DZ+72||c.y>5)continue;
       const f=currentAt(c.x,c.z);if(f.h<.127||f.h<c.y+.024||f.h>c.y+2.71)continue;
       const a=sin(c.a),b=cos(c.a),hw=clamp(c.def.w*.5,.68,1.62),hd=clamp(c.def.d*.5,1.31,4.7);
       const dx=f.vx-a*c.sp-c.vx,dz=f.vz+b*c.sp-c.vz;
       const d=max(.01,sqrt(dx*dx+dz*dz)),energy=clamp((d-.13)*.38);
       if(energy<.056)continue;
       const x0=round(c.x),z0=round(c.z),r=ceil(hd+2.87);
       for(let z=z0-r;z<=z0+r;z++)for(let x=x0-r;x<=x0+r;x++){
          const k=waterKey(x,z);if(H2O[k]<.044)continue;
          const u=x-c.x,v=z-c.z,lat=u*b+v*a,fwd=u*a-v*b;
          const edge=max(abs(lat)-hw,abs(fwd)-hd);
          const along=(u*dx+v*dz)/d;
          const phase=sin(3.97*edge-6.93*sim+1.41*along);
          const plume=max(0,1-abs(edge-.28)*.72)*energy;
          const ripple=max(0,1-abs(edge-.84)*.54)*phase*energy;
          const bow=clamp(.77-along*.35,.21,1.08);
          shock[k]+=plume*(.17*bow+.049*phase)+.095*ripple;
          froth[k]=max(froth[k],min(1,plume*bow*1.39+.366*abs(ripple)))
       }
       currentCars.push(c);if(--left<=0)break
    }
    for(const b of flotsam){
       if(b.life<=0||b.rest)continue;
       const k=waterKey(b.x,b.z);
       if(H2O[k]<.15||b.y>H2O[k]+.23)continue;
       froth[k]=max(froth[k],.54);shock[k]+=.039*sin(sim*6.27+b.x)
    }
 }
 function carSplash(){
    for(const c of currentCars){
       const w=currentAt(c.x,c.z),a=sin(c.a),b=cos(c.a);
       const dx=w.vx-a*c.sp-c.vx,dz=w.vz+b*c.sp-c.vz,d=max(.1,hypot(dx,dz));
       const power=clamp(d*.27);
       const r=clamp(c.def.w*.51,.73,1.49),length=clamp(c.def.d*.5,1.26,4.6);
       for(let i=0;i<14&&droplets<1850;i++){
          const p=splashTable[i+26],age=(p.u+sim*(1.86+1.034*p.w))%1;
          const side=i%2?1:-1,l=side*r*(1+.32*age*p.v);
          const ahead=-length*clamp((dx*a-dz*b)/d,-.85,.85)*(.61+p.u*.41);
          const x=c.x+b*l+a*ahead+age*.138*dx,z=c.z+a*l-b*ahead+age*.138*dz;
          const h=waterAt(x,z);
          if(h<.052)continue;
          const u=4.19*power*age*(1-age)*(.16+.321*p.v);
          atom(x,h+u+.037,z,.039,.047,.068+p.w*.074,atan2(dx,dz),2*age-1,0xdaf9ff)
       }
    }
 }
 // Use a shorter strip for distant or massively breached walls. Reuse the
 // index storage and upload only the active section of each dynamic buffer.
 function rowsForJets(h){
    if(h===spill.h)return;
    const idx=spill.g.index,buf=idx.array,w=spill.w;
    let n=0;
    spill.h=h;
    for(let k=0;k<spill.sets;k++)for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
       const p=i+j*w+k*w*h;
       buf[n++]=p;buf[n++]=p+w;buf[n++]=p+1;
       buf[n++]=p+1;buf[n++]=p+w;buf[n++]=p+w+1
    }
    idx.needsUpdate=true
 }
 function upload(g,n){
    const count=n*3;
    for(const a of [g.pos,g.aux,g.drift]){
       if(a.clearUpdateRanges&&a.addUpdateRange){
          a.clearUpdateRanges();a.addUpdateRange(0,count)
       }
       a.needsUpdate=true
    }
 }
 function draw(){
   const cam=camera.position;
   const d=(cam.x*cam.x+(cam.z-DZ+32)**2+cam.y*cam.y);
   shown=flooding&&d<953*953;
   jetCount=droplets=fogCount=waveCount=0;
   if(!flooding&&flotsam.length)flotsam.length=0;
   if(!shown&&currentCars.length)currentCars.length=0;
   if(shown){
      const far=d>213*213,tier=budget.tier;
      shock.fill(0);froth.fill(0);
      let n=0;
      for(const o of sectors)for(const a of o.a)if(a.reach>.01){
         n++;if(!far&&n<=39)markImpact(a)
      }
      if(!far)markHulls();
      surface(d<97*97&&tier>=2);
      if(!far)carSplash();
      if(n>0)rowsForJets(far?11:n>36?13:n>14?18:tier<2?21:28);
      const count=min(tier>3?131:tier>0?88:55,max(6,floor((tier>3?1830:995)/max(1,n))));
      for(const o of sectors)for(const a of o.a)if(a.reach>.01&&jetCount<spill.sets){
         sheet(a,jetCount++);
         if(d<394*394&&droplets<2550)spray(a,count,far)
      }
      spill.g.setDrawRange(0,jetCount*(spill.w-1)*(spill.h-1)*6);
      if(jetCount)upload(spill,jetCount*spill.w*spill.h)
   }else{
      flood.g.setDrawRange(0,0);spill.g.setDrawRange(0,0);
   }
   drawWake()
 }
 function report(){return {shown,jets:jetCount,drops:droplets,spray:fogCount,wake:waveCount,hulls:currentCars.length,shards:flotsam.length}}
 return {reset,draw,hull,report,shed,buoyancy,seaLevel}
})();

