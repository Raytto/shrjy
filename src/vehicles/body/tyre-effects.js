const stamps=(()=>{
 const m=M(),ground=new T.PlaneGeometry(1,1),paint=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:-2,
   vertexShader:worldInstanceClip+`
      attribute vec4 detail;
      varying vec4 data;
      varying vec2 st;
      varying vec3 tint,point;
      void main(){
         point=(instanceMatrix*vec4(position,1.)).xyz;
         gl_Position=detail.x<1.5?groundInstanceClip(instanceMatrix,position):worldInstanceClip(instanceMatrix,position);
         st=2.*uv-1.;tint=instanceColor;data=detail;
      }`,
   fragmentShader:`
      uniform float clock;
      uniform vec4 cycle;
      varying vec4 data;
      varying vec2 st;
      varying vec3 tint,point;
      float speck(vec2 p){
         vec3 f=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
         f+=dot(f,f.yzx+33.33);
         return fract((f.x+f.y)*f.z);
      }
      void main(){
         vec3 col=tint;
         float a=data.y,r=dot(st,st);
         if(r>1.)discard;
         if(data.x<.5){
            a*=1.-smoothstep(.084,1.,r);
         }else if(data.x<1.5){
            // Highlight fragments stay attached to the road, not the wheel.
            float q=speck(floor(point.xz*vec2(31.,34.)));
            float f=1.-smoothstep(.0,1.,r);
            float ripple=1.-smoothstep(.03,.76,abs(st.x)+q*.153);
            a*=f*(.71+.29*q)*(.673+.48*ripple+data.z*.62*ripple*q);
         }else if(data.x>2.5){
            float f=1.-sqrt(r);
            a*=f*f*(1.+.33*r);
         }else{
            // Soft mist and very short streaks in a fan behind each wheel.
            float t=.5-.5*st.y,u=st.x/(.265+t*.859);
            float outfall=1.-smoothstep(.34,1.,abs(u));
            float seed=data.w;
            float x=clock*(6.+data.z);
            vec2 q=vec2(u*13.+seed,t*12.-x);
            float band=speck(floor(q)),l=speck(floor(q*vec2(2.31,.531)+.91));
            float edge=smoothstep(.042,.37,t)*(1.-smoothstep(.51,1.,t));
            float w=1.-smoothstep(.067,1.,r);
            float n=1.-smoothstep(.061,.256,abs(fract(q.x)-.5));
            float drops=n*step(.89,band)*smoothstep(.01,.37,fract(q.y));
            a*=sqrt(w)*edge*outfall*(.272+.337*band+.201*l+.992*drops);
            col*=mix(vec3(.41,.587,.755),vec3(1.),cycle.x);
         }
         gl_FragColor=vec4(col,a);
      }`
 });
 paint.forceSinglePass=true;
 const pool=new Batch(ground,224,true,false,false,paint);ground.dispose();pool.mesh.renderOrder=2;
 let sx,sz,ux,uz,y0,grade,bank;
 function put(u,v,w,d,col,tag,alpha,hue=0,rise=0,drift=0,rand=0){
    if(alpha<.012)return;
    const x=ux+sz*u+sx*v,z=uz+sx*u-sz*v,y=y0+grade*v+bank*u;
    let h=contactY(x,z,y);
    if(abs(h-y)>.153)return;
    const spray=tag>1;
    const X=sx*d+sz*drift,Z=-sz*d+sx*drift;
    const base=groundPrint(x,z,h,.033,true);
    m.set(sz*w,X,0,x,bank*w,grade*d-rise,1,base+(spray?.029+rise*.5:0),sx*w,Z,0,z,0,0,0,1);
    pool.add(m,col,tag,alpha,hue,rand)
 }
 function halo(x,y,z,w,h,col,a){
    if(a<.024||pool.mesh.count>222)return;
    lens.set(x,y,z).applyMatrix4(K);
    const e=camera.matrixWorld.elements;
    // This is a visual only sprite. Respect the opaque scene's depth mask.
    m.set(e[0]*w,e[4]*h,e[8],lens.x+e[8]*.064,
          e[1]*w,e[5]*h,e[9],lens.y+e[9]*.064,
          e[2]*w,e[6]*h,e[10],lens.z+e[10]*.064,0,0,0,1);
    pool.add(m,col,3,a,0,0)
 }
 function markerGlints(c,hp,b,t,k){
    const id=c.style,q=markers[id],strobe=barTop[id],roof=strobe&&c.siren;
    if(!q||!roof&&!t&&!b)return;
    const p=camera.position,dx=p.x-c.x,dz=p.z-c.z,r=max(.05,hypot(dx,dz));
    const side=(-sx*dx+sz*dz)/r,seen=clamp((side-.067)*1.42);
    if(seen<.018&&!roof)return;
    const h=id===16?.618:1+(id===8||id===14?.38:id===13?.23:0);
    trs(K,c.x,c.y+(c.heave||0),c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
    for(const j of both){
       const state=lampPower(c,hp,j,false);
       if(state<=0&&!roof)continue;
       let hot=sweep(t,j)*state;
       if(hot>.04){
          halo(j*q[0],q[1],q[2],1.06*h,h*.61,0xff7400,seen*hot*(.723-.196*k));
          halo(j*q[0],q[1],q[2],.348*h,.099*h,0xffd34a,seen*hot*.76)
       }
       if(b<0&&id!==16){
          halo(j*q[3],q[4],q[5],.91*h,.477*h,0xc5edff,seen*state*(.605-.201*k));
          halo(j*q[3],q[4],q[5],.267*h,.129*h,0xffffff,seen*state*.651)
       }else if(b>0&&id!==16){
          const a=lampsByStyle[id];
          halo(j*a[3],a[4],a[5],1.109*h,.503*h,0xff2610,seen*state*(.59-.21*k))
       }
       if(roof&&beacon(c,j)){
          const [x,y,z]=strobe,col=beaconTone(id,j);
          halo(j*x,y+.061,z,1.51,.807,col,.628+.093*k);
          halo(j*x,y+.069,z+.074,.644,.289,0xeaf9ff,.621);
          if(seen>.33&&id===12)halo(j*.288,1.154,1.448,.604,.297,col,.629*seen)
       }
    }
 }
 return function(c,dist2,hp){
    const ours=c===vehicle;
    if(c.studio||!c.def||c.rig||c.dead||dist2>31*31||!ours&&(dist2>18*18||quality===0||pool.mesh.count>192))return;
    const f=c.def,id=c.style,bike=id===15||id===16;
    const fade=ours?1:clamp((18-sqrt(dist2))*.204);
    const wet=glazing.value,drive=abs(c.sp||0),speed=clamp((drive-3.1)*.047);
    const small=bike?.55:1;
    const h=clamp((c.roadAngle||0),-.379,.379);
    ux=c.x;uz=c.z;y0=c.y;sx=sin(c.a);sz=cos(c.a);grade=Math.tan(h);
    // Use the road crossfall. Steering and suspension roll belong to
    // the chassis and must never lift one side of a flat tyre stamp.
    bank=clamp(c.crossFall||0,-.135,.135);
    const b=brakeMode(c),turn=signal(c),k=uniforms.cycle.value.z;
    if(ours)markerGlints(c,hp,b,turn,k);
    if(c.grounded===false||carWater(c))return;
    // A raised wheel has no contact shadow or spray. On the side, the
    // body has moved over the support line and rests on its flank.
    const tilt=c.dynamics?.tilt||(!bike&&abs(c.roll||0)>.35?c.roll:0);
    // The car has one chassis shadow in shadowsUnder, also on slopes.
    if(abs(tilt)>=PI*.5-.03)return;
    const trail=ours&&wet>.10&&speed>.06&&quality!==0&&c.sp>0;
    const glow=k*.357+wet*.157,live=ours&&(b||turn||drive>.21||wet>.14||k>.15);
    for(let j of both){
       if(j*tilt>0)continue;
       let x=j*f.track*.5;
       if(bike){if(j>0)break;x=0}
       const w=small*clamp((f.tyre||.238)*3.15,.74,1.287);
       for(let end of both)put(x,f.axle*.5*end,w,small*f.r*3.04,0x050916,0,.55*fade);
       // The stamp's second coordinate is forward, opposite to body Z.
       if(id===39)put(x,-1.36,w,f.r*3.04,0x050916,0,.55*fade);
       if(!ours)continue;
       if(trail){
          const len=(1.59+3.1*speed)*small,slip=(c.slip||0)*-.069;
          const drift=(j*.57*small+slip)*speed;
          const v=-f.axle*.5-len*.416;
          put(x+drift*.5,v,small*(.708+.98*speed),len,0xe2f3ff,2,wet*(.172+.283*speed),speed,
            small*(.195+.539*speed),-drift,j*35.31);
          if(!bike&&quality>0)put(x+drift*.21,v-.094,small*(.45+.49*speed),len*.881,0xb9cce7,2,
            wet*(.123+.169*speed),speed*1.5,.159+.287*speed,-drift*.39,j*21.47+25.4)
       }
       const gain=live?lampPower(c,hp,j,false):0;
       if(!gain)continue;
       const lit=sweep(turn,j),back=b<0,brake=b>0;
       const a=lit>.5?.109+glow*1.27:back?.103+glow*1.18:brake?.077+glow*.89:glow*.386;
       if(a<.027)continue;
       const red=lit>.5?0xff840c:back?0xc5efff:0xff3315;
       const width=small*((back?1.93:1.03)+.59*wet);
       const length=small*((back?3.01:1.78)+wet*1.813);
       put(x*(bike?1:.88),-f.d*.491-length*.237,width,length,red,1,a*gain,wet);
    }
 }
})();

function rolling(c,p,m,level,hp){
 const kit=c.mods?.rim,rimStyle=kit?6+kit:p.rim,compound=c.mods?.rubber;
 // A fitted kit changes the offset and tread together. Keep brake hardware
 // on the same spindle and leave the rolling radius and ride height intact.
 const wide=c.mods?.wide,offset=wide===2?.051:wide===1?.02:0;
 const width=p.tyre+(wide===2?.044:wide===1?.018:0);
 const tread=compound&&level<2?roadFit.skin(0,compound,level!==0):null;
 const radius=p.r,b=discKit(rimStyle,level,!!tread),spin=level===2?0:c.tyrePhase??-(c.trip||0)/radius;
 const Dmg=clamp((.79-hp)*1.343),v=clamp(abs(c.sp||0)/9),hitSide=dentSide(c),hitEnd=strike(c)?.end||-1;
 let idx=0;
 for(let end of both)for(let right of both){
    const off=c.susp?.[idx++]||0;
    const patch=c===vehicle&&c.wheels?.[idx-1],steer=patch?-patch.turn:(end<0?c.turn||0:0),loose=right===hitSide?Dmg*Dmg*(end===hitEnd?1:.563):0;
    let x=right*(p.track*.5+offset+.064*loose),
        yaw=steer+right*loose*(.079+.116*sin(spin*.91)*v),z=end*p.axle*.5;
    fit(m,C,x,radius,z,1,1,1,yaw,0,-right*loose*(.12+.093*cos(spin)*v));
    C.elements[13]+=off+(c.def.rideDrop||0)-(c.heave||0)+.01*loose*(1+.74*sin(spin));
    if(!level&&(p.race||c.mods?.brakes)){
       fit(C,D,0,0,0,width*right,radius,radius);
       put(caliper(c.mods?.brakes),D,c.mods?.brakes?[0,0x539de0,0xfe5034,0xffbe48][c.mods.brakes]:p.id===6?lemon:0xfb3a22,hp)
    }
    const phase=level===2?0:Tyres.wheelPhase(c,end<0,patch?patch.phase:spin);
    fit(C,D,0,0,0,width,radius,radius,right>0?0:PI,right*phase);
    put(b,D,0xffffff,hp);
    if(tread)put(tread,D,0xffffff,hp);
 }
}
