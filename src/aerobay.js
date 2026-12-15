// Aerobay — original low-poly transit silhouettes. Local forward is -Z.
// Reuses the game's paint shader, shadows, water reflection and moving instance pools.
// Nothing here advances gameplay, spends a random sample or assigns to a vehicle.
const AeroBay=(()=>{
 const ink=0x101e2b,carbon=0x1b2b3d,edge=0x3b5264,steel=0x6e8b99,
       silver=0xb5c8d2,frost=0xeff4ee,warm=0xffe19b,gold=0xffbd35,
       orange=0xfa6827,coral=0xee4625,brick=0xb33128,cyan=0x63f8ff,
       mint=0x00c9c4,aqua=0x008991,blue=0x17487b,navy=0x113451,
       pane=0x134661,visor=0x174f66,foam=0xd4ffff,red=0xff4234,
       soot=0x342f32,amber=0xff932a,both=[-1,1];
 const states=new WeakMap(),root=M(),stage=M(),piece=M(),point=V();
 const plans=[];
 let panels=null,list=null,hullStrip=false;
 // One triangle pool for the whole fleet. CPU work at draw time is a matrix multiply
 // per face. The same pool is cleared by the host alongside dyn and wheel.
 function init(){
   const geo=new T.BufferGeometry();
   for(const [name,data,n] of [
      ['position',[0,0,0,1,0,0,0,1,0],3],['normal',[0,0,1,0,0,1,0,0,1],3],
      ['uv',[0,0,1,0,0,1],2]
   ])geo.setAttribute(name,new T.BufferAttribute(new Float32Array(data),n));
   panels=new Batch(geo,2304,true);
   for(let k=1;k<=3;k++){
      list=plans[k]=[[],[],[]];
      if(k===1)skiff();else if(k===2)kite();else swift();
      for(const a of list)a.tris=a.reduce((n,r)=>n+(r.B===panels),0)
   }
   list=null
 }
 function add(maxTier,m,c,t,B,loss=9){
    const record={m,c,t,B,loss,shell:hullStrip};
   if(maxTier===-1)list[2].push(record);
   else for(let k=0;k<=maxTier;k++)list[k].push(record)
 }
 function bake(k,x,y,z,w,h,d,c,t=5,a=0,p=0,r=0,B=dyn,loss=9){
   add(k,trs(M(),x,y,z,w,h,d,a,p,r),c,t,B,loss)
 }
 const trim=(...v)=>bake(0,...v),body=(...v)=>bake(1,...v),
   core=(...v)=>bake(2,...v),far=(...v)=>bake(-1,...v);
 function beam(A,B,w,h,c,id=5,l=1,loss=9){
   const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],d=hypot(x,y,z);
   bake(l,A[0]+x*.5,A[1]+y*.5,A[2]+z*.5,w,h,d+.004,c,id,atan2(x,z),-Math.asin(clamp(y/d,-1,1)),0,dyn,loss)
 }
 function face(ps,out,c,t=5,l=1){
   const a=V(...ps[0]),up=V(...out);
   for(let j=2;j<ps.length;j++){
     let u=V(...ps[j-1]).sub(a),v=V(...ps[j]).sub(a),n=V().crossVectors(u,v);
     if(n.lengthSq()<1e-12)continue;
     if(n.dot(up)<0){const tmp=u;u=v;v=tmp;n.negate()}
     add(l,M().makeBasis(u,v,n.normalize()).setPosition(a),c,t,panels)
   }
 }
 const top=[0,1,0],bottom=[0,-1,0],aft=[0,0,1],fore=[0,0,-1];
 // A row is z, upper radius, widest radius, lower radius, cap, chine and belly y.
 function hull(rows,decks,sides,belly,paint=5){
   hullStrip=true;
   const at=(r,s,k)=>[s*r[k+1],r[k+4],r[0]];
   for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      if(decks[i-1])face([at(a,1,0),at(b,1,0),at(b,-1,0),at(a,-1,0)],top,decks[i-1],paint);
      face([at(a,1,2),at(b,1,2),at(b,-1,2),at(a,-1,2)],bottom,belly,4);
      for(let s of both){
         face([at(a,s,0),at(b,s,0),at(b,s,1),at(a,s,1)],[s,.21,0],sides[i-1],paint);
         face([at(a,s,1),at(b,s,1),at(b,s,2),at(a,s,2)],[s,-.27,0],belly,5)
      }
   }
   for(let r of [rows[0],rows[rows.length-1]]){
      const A=at(r,1,0),B=at(r,1,1),C=at(r,1,2),x=at(r,-1,0),y=at(r,-1,1),z=at(r,-1,2);
      face([A,B,C,z,y,x],r===rows[0]?fore:aft,belly)
   hullStrip=false;
   }
 }
 function local(x,y,z,w,h,d,c,t=5,a=0,p=0,r=0,B=dyn){
   model(root,x,y,z,w,h,d,c,t,a,p,r,B)
 }
 function glowAt(x,y,z,w,c,k,kind=3,aspect=1){
   if(k<.018)return;
   point.set(x,y,z).applyMatrix4(root);
   billboard(point.x,point.y,point.z,w,c,clamp(k),kind,sim*.46,0,aspect)
 }
 function dim(c,k){
   return ((k*(c>>16)|0)<<16)|((k*((c>>8)&255)|0)<<8)|(k*(c&255)|0)
 }
 function prep(c,pilot,hp){
   let s=states.get(c);
   if(!s){
      const seed=sin(c.x*.281+c.z*.129+c.support*1.2);
      s={last:sim,staff:pilot?1:0,turn:0,phase:seed*PI,seed,hp,hit:0,park:!pilot,wake:null};
      states.set(c,s)
   }
   const dt=clamp(sim-s.last,0,.21),t=sim-s.last;
   if(t<0||t>.5||pilot===s.park){if(s.wake)s.wake.n=0;s.park=!pilot}
   if(hp<s.hp-.004)s.hit=1;else s.hit=max(0,s.hit-dt*2.6);
   s.last=sim;s.hp=hp;
   s.ride=pilot&&typeof RigRide!=='undefined'?RigRide.read(c):null;
   s.staff=s.ride&&c.support===2?s.ride.spin:pilot?min(1,s.staff+dt*1.9):max(0,s.staff-dt*1.04);
   s.turn=damp(s.turn,pilot?clamp(-(c.roll||0)*(c.support===1?7.74:c.support===2?4.41:1.6),-1,1):0,12,dt);
   if(s.ride&&c.support===1)s.turn=damp(s.turn,clamp(s.ride.turn*.699,-1,1),17,dt);
   if(c.support===2)s.fan=((s.fan||0)-dt*s.staff*15.142)%TAU;
   s.phase=(s.phase+dt*(s.staff*(c.support===2?12.71:9.11)+.031*sin(sim*.828+s.seed*3.394)))%TAU;
   return s
 }
 function head(x,y,z,tone,who,style,turn){
    const body=who.palette??tone,skin=who.skin??0xffc488;
    local(x,y-.289,z+.006,.455,.401,.281,body,0);
    local(x,y,z,.343,.331,.344,skin,0);
    if(style===1){
       local(x,y+.161,z+.018,.397,.127,.391,who.hair??ink,4,turn*.18);
       local(x,y+.057,z+.159,.347,.124,.092,ink);
       local(x,y+.129,z-.189,.407,.054,.176,tone,4);
    }else{
       local(x,y+.139,z+.019,.403,.134,.412,tone);
       local(x,y-.018,z+.156,.394,.221,.113,edge);
       local(x,y-.028,z+.223,.19,.065,.041,mint,7)
    }
    local(x,y+.029,z-.163,.354,.094,.074,ink,6,turn*.16);
    for(let k of both){
       local(x+k*.18,y,z+.018,.066,.153,.192,carbon);
       local(x+k*.231,y-.265,z-.138,.121,.129,.34,body,0,0,.286);
       local(x+k*.18,y-.321+.044*k*turn,z-.357,.132,.123,.134,ink,4);
       local(x+k*.114,y-.339,z-.138,.063,.272,.051,tone,4,0,0,k*.23)
    }
 }
 // Floating split-colour runabout.

 function skiff(){
   const p=[[-2.99,.103,.128,.072,.809,.455,.24],[-2.248,.761,.831,.386,.726,.352,.045],
     [-1.161,1.178,1.268,.777,.631,.214,-.181],[.868,1.195,1.283,.862,.568,.158,-.263],
     [2.163,1.071,1.127,.811,.544,.136,-.247]];
   hull(p,[frost,frost,carbon,navy],[orange,orange,coral,coral],navy);
   far(0,.242,.125,2.36,.67,4.16,coral);
   far(0,.673,-1.235,1.973,.352,1.99,frost,5,0,.052);
   far(0,1.124,-.973,1.976,.517,.124,pane,6,0,.443);
   core(0,.692,1.473,1.813,.245,.511,carbon);
   body(0,.734,.129,1.702,.073,2.324,edge,58);
   body(0,.729,-.881,1.991,.267,.438,frost);
   body(0,.931,-.863,1.697,.149,.236,navy);
   body(0,1.142,-.949,1.708,.605,.087,pane,6,0,.435);
   trim(0,1.426,-.817,1.806,.069,.103,silver);
   trim(0,1.169,-1.001,.049,.575,.096,silver,4,0,.43);
   trim(0,.926,.624,.248,.218,.492,edge);
   trim(0,1.051,.568,.219,.049,.409,frost);
   trim(0,1.121,-.618,.587,.171,.051,ink,4,0,.153);
   trim(0,1.131,-.58,.407,.083,.036,cyan,7,0,.169);
   body(0,.889,1.613,1.794,.331,.313,frost,4,0,-.156);
   body(0,.579,2.102,2.137,.209,.327,frost);
   trim(0,.509,2.287,1.192,.138,.137,ink);
   trim(0,.684,1.967,1.626,.052,.391,0xb77d52,51);
   trim(0,.314,2.223,.462,.181,.132,carbon);
   trim(0,.343,2.297,.263,.052,.028,cyan,7);
   for(let s of both){
      for(let j=1;j<p.length;j++){
         const a=p[j-1],b=p[j];
         hullStrip=true;
         beam([s*a[1],a[4],a[0]],[s*b[1],b[4],b[0]],.178,.171,j<3?orange:frost,5,1);
         hullStrip=false;
         beam([s*(a[2]+.004),a[5]+.056,a[0]],[s*(b[2]+.004),b[5]+.056,b[0]],.079,.12,ink,4,1);
         beam([s*(a[2]-.007),a[5]+.132,a[0]],[s*(b[2]-.007),b[5]+.132,b[0]],.043,.044,j===3?cyan:gold,j===3?7:5,0)
      }
      beam([s*.028,.849,-2.985],[s*.497,.687,-1.173],.132,.054,navy,5,1);
      beam([s*.088,.844,-2.817],[s*.249,.693,-1.187],.109,.058,mint,5,0);
      beam([s*.311,.881,-2.605],[s*.948,.765,-1.57],.051,.074,silver,4,0);
      for(let k=0;k<2;k++)trim(s*(.312+k*.632),.786-k*.1,-2.602+k*1.045,.061,.181,.056,silver,4);
      hullStrip=true;
      body(s*.953,1.14,-.965,.118,.724,.117,navy,4,0,.426);
      hullStrip=false;
      beam([s*.921,1.433,-.831],[s*1.133,.925,-.062],.082,.079,edge,5,0);
      hullStrip=true;
      body(s*1.079,.718,.551,.269,.244,2.859,frost);
      hullStrip=false;
      body(s*1.078,.918,.496,.234,.188,2.011,orange,5,0,0,0,dyn,s>0?3:9);
      trim(s*1.075,.993,.595,.195,.076,1.198,navy,5,0,0,0,dyn,s>0?3:9);
      trim(s*1.084,1.039,.641,.071,.041,.961,silver,5,0,0,0,dyn,s>0?2:9);
      body(s*.449,.806,.041,.621,.211,.713,carbon);
      hullStrip=true;
      body(s*.451,1.049,.356,.632,.528,.237,navy,5,0,-.122);
      trim(s*.451,1.268,.399,.552,.093,.242,orange,5,0,-.11);
      hullStrip=false;
      trim(s*.451,1.171,.225,.361,.123,.093,edge,5,0,-.12);
      trim(s*.451,.894,-.079,.39,.095,.433,edge,4);
      body(s*.817,.456,2.167,.423,.566,.292,ink);
      body(s*.923,.828,1.827,.378,.273,.334,orange);
      trim(s*.927,.956,1.833,.211,.04,.236,ink,58);
      body(s*.972,.783,1.999,.167,.125,.069,red,7);
      far(s*.648,.756,-2.149,.29,.397,1.856,orange,5,s*.567);
      far(s*.733,.387,2.348,.523,.923,.673,carbon)
   }
   trim(-.442,1.124,-.381,.354,.082,.354,ink,4,0,1.19,0,wheel);
   trim(-.444,1.127,-.332,.116,.078,.115,orange,5,0,1.19,0,wheel);
   trim(.916,1.405,1.363,.049,.916,.063,silver,4,0,-.093);
   trim(.915,1.857,1.409,.169,.118,.182,frost,7)
 }

// Single transparent pass shared by the boat's curved wake and near-water rotor wash.
// One instance only. The main frame reset drops its count to zero on exit or camera switch.
const identity=M();
let ripples=null,verts=0,coord,fadeUV;
function beginWater(){
   if(!ripples){
      const geom=new T.BufferGeometry(),idx=[];
      for(let i=0;i<96;i++){
         const j=i*4;idx.push(j,j+1,j+2,j+1,j+2,j+3)
      }
      geom.setIndex(idx);
      geom.setAttribute('position',new T.BufferAttribute(new Float32Array(96*12),3));
      geom.setAttribute('froth',new T.BufferAttribute(new Float32Array(96*12),3));
      const material=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,side:T.DoubleSide,
        vertexShader:`
          attribute vec3 froth; varying vec3 f; varying vec2 line;
          void main(){
             f=froth;line=position.xz;
             gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
          }`,
        fragmentShader:glnoise+`
          varying vec3 f; varying vec2 line;
          uniform vec4 cycle; uniform float clock;
          void main(){
             vec2 p=line*vec2(3.23,3.84)+vec2(clock*.54,-clock*.327);
             float ripple=noise(p),fine=noise(p*2.39+clock*.317),shred=noise(p*5.49+vec2(0.,clock*.46));
             float mixN=.51*ripple+.33*fine+.16*shred;
             float u=abs(f.x+.371*(fine-.5)+.21*(ripple-.5));
             float alpha=1.-smoothstep(.34,.994,u+.417*(.53-mixN));
             float band=1.-smoothstep(.05,.663,abs(u-(.277+.176*ripple)));
             float age=1.-smoothstep(.241,1.,f.y);
             float lit=smoothstep(.336,.688,mixN+.19*band-.182*f.y);
             vec3 shade=mix(vec3(.409,.757,.867),vec3(.981,.997,1.),lit);
             shade*=mix(vec3(.359,.553,.823),vec3(1.),cycle.x);
             alpha*=f.z*age*(.192+.777*lit+.123*band);
             gl_FragColor=vec4(shade,clamp(alpha,0.,.995));
          }`
      });
      material.forceSinglePass=true;
      ripples=new Batch(geom,2,true,false,false,material);
      ripples.mesh.renderOrder=4;
      coord=ripples.g.getAttribute('position').setUsage(T.DynamicDrawUsage);
      fadeUV=ripples.g.getAttribute('froth').setUsage(T.DynamicDrawUsage)
   }
   verts=0
}
function waterPatch(x,y,z,tx,tz,t,l,X,Y,Z,TX,TZ,T,L){
   if(verts>=384||abs(Y-y)>.97)return;
   coord.setXYZ(verts,x-tx,y,z-tz);fadeUV.setXYZ(verts++,-1,t,l);
   coord.setXYZ(verts,x+tx,y,z+tz);fadeUV.setXYZ(verts++,1,t,l);
   coord.setXYZ(verts,X-TX,Y,Z-TZ);fadeUV.setXYZ(verts++,-1,T,L);
   coord.setXYZ(verts,X+TX,Y,Z+TZ);fadeUV.setXYZ(verts++,1,T,L)
}
function endWater(){
   if(verts===0)return;
   coord.needsUpdate=fadeUV.needsUpdate=true;
   ripples.g.setDrawRange(0,verts*1.5);
   if(!ripples.mesh.count)ripples.add(identity)
}
  // Match the hull sheen, prop wash and pilot's wake to the same triangles.
 function washLevel(x,z){
    if(z>=coast){
       if(!overWater(x,z))return -1;
       if(typeof StreamEffects!=='undefined'&&StreamEffects.seaLevel)return StreamEffects.seaLevel(x,z)
    }
    const h=currentAt(x,z).h;return h>.016?h:-1
 }
 function floatsFor(c,s,k,l,drive){
    if(l===2||k===1)return;
    const ride=s.ride,jet=k===3,base=jet?.38:.64;
    const dampers=ride?ride.wet:abs(c.y-base)<.5&&overWater(c.x,c.z);
    if(!dampers)return;
    const gap=ride?ride.agl:0,extend=clamp((.684-gap)*1.74);
    if(extend<.045)return;
    // Bright, fold-away flotation runners make a water landing legible.
    for(let side of both){
       const x=side*(jet?1.079:.938),h=-base+.154+.136*(1-extend);
       const tone=jet?orange:gold,d=.411*extend;
       local(x,h,.057,d,3.17,d,tone,5,0,HPI,0,wheel);
       local(x,h,1.584,d,.365*extend,.35,tone,5,0,0,0,hides);
       local(x,h+.095,-1.682,d,.603,d*.911,jet?gold:orange,5,0,HPI+.357,0,wheel);
       local(x,h+.169,-1.934,d*.871,.332*extend,.239,tone,5,0,.391,0,hides);
       local(x,h-.138,-.031,.32*extend,.104*extend,3.01,ink);
       local(x,h+.187,.127,.177*extend,.043*extend,2.72,frost);
       if(!l)for(let j of [-1.16,.713,1.237]){
          local(x,h,j,d*1.056,.102,d*1.056,navy,5,0,HPI,0,wheel)
       }
    }
 }
 // A low pass in the manta raises two small, widening crests on the water.
 function passSpray(c,s,boost){
    const r=s.ride;
    if(!r||!r.wet||r.agl>3.46||boost<.148)return;
    const k=clamp(1-r.agl/3.46)*clamp(boost*1.14);
    if(k<.049)return;
    const fx=sin(c.a),fz=-cos(c.a);
    beginWater();
    for(let side of both){
       let X=0,Y=0,Z=0,prev=0,pw=0;
       for(let j=0;j<=20;j++){
          const f=j*.05,w=.393+f*1.926;
          const run=f*(6.71+boost*12.34)-2.13;
          const dx=side*(1.74+f*(4.6+boost*3.14)+.104*sin(27*f+sim*5.62))+r.bank*f*f*2.78;
          const x=c.x-fx*run-fz*dx,z=c.z-fz*run+fx*dx,h=washLevel(x,z);
          const y=h+.049+k*.033*sin(3*f+sim*4.22);
          const a=h<-.34?0:clamp((1-f)*k*(.48+f*4.43));
          if(j&&a>0&&prev>0)waterPatch(X,Y,Z,-fz*pw,fx*pw,(j-1)*.05,prev,x,y,z,-fz*w,fx*w,f,a);
          if(j%2===1&&a>.036){
             const phase=sim*6.3+j*1.36;
             billboard(x,y+.109+k*(.613+.351*sin(phase)),z,.817+f*1.47,foam,.641*a,0,phase,.122,.587)
          }
          X=x;Y=y;Z=z;pw=w;prev=a
       }
    }
    endWater()
 }
 function padDust(c,s){
    const r=s.ride;if(!r||r.wet||r.agl>3.9||r.spin<.37)return;
    const energy=(1-r.agl/3.93)*r.spin*clamp(1.16-abs(c.sp)*.036);
    if(energy<.066)return;
    for(let i=0;i<14;i++){
       const a=i*2.399+sim*.83,life=(sim*(.84+.018*i)+i*.427)%1;
       const d=2.47+life*2.746,rise=life*(1-life);
       const x=c.x+cos(a)*d,z=c.z+sin(a)*d;
       const y=r.floor+.117+rise*2.59;
       if(i%2===0)billboard(x,y,z,1.2+life*.996,0xc8b699,energy*rise*.646,0,a,.124,.521);
       const w=.045+energy*.093;
       dyn.add(trs(stage,x,y-.056,z,w,.028,w*.63,a,life*6.221,i),i%3?0xc6b798:0x918a67,4)
    }
 }

// A single swept grid is instanced on the active vehicle only. Angular exposure
// is local to the rotor hub, so it follows attitude and never crosses the cabin.
let ribbon;
function streak(rotor,x,y,z,phase,power){
 if(!ribbon){
   const g=new T.BufferGeometry(),p=[],ids=[];
   for(let i=0;i<=6;i++)for(let j=0;j<=16;j++){
      p.push(j/16,i/6,0);
      if(j<16&&i<6){
         let a=i*17+j;ids.push(a,a+1,a+17,a+1,a+18,a+17)
      }
   }
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setIndex(ids);
   const mat=new T.ShaderMaterial({uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,
     vertexShader:`
       attribute vec4 detail;
       varying vec4 m;
       void main(){
          float u=position.x,v=position.y,rotor=detail.x,t=detail.y,w=detail.z;
          m=vec4(u,v,rotor,w);
          vec3 p;
          if(rotor>.5){
             float a=t+v*.041-u*(.08+w*.684);
             p=vec3(sin(a),0.,cos(a))*mix(.827,4.794,v);
          }else{
             float a=u*6.2831853;
             float r=.327*(1.-.692*v-.247*v*v)*(.936+.046*sin(t+v*12.)+.066*w);
             p=vec3(cos(a)*r,sin(a)*r,v*mix(.221,2.042,w));
          }
          gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);
       }`,
     fragmentShader:`
       varying vec4 m;
       uniform vec4 cycle;
       uniform float clock;
       void main(){
          float u=m.x,v=m.y,w=m.w,alpha;
          vec3 c;
          if(m.z>.5){
             float t=smoothstep(.927,.979,v),line=smoothstep(.823,.858,v)*(1.-smoothstep(.91,.932,v));
             float rad=smoothstep(0.,.44,v)*(1.-smoothstep(.972,1.,v));
             float tail=(1.-u)*(1.-u);
             c=mix(vec3(.13,.205,.261),vec3(.944,.97,1.),line);
             c=mix(c,vec3(1.,.522,.177),t);
             alpha=(.163+.146*line+.407*t)*tail*rad*w;
          }else{
             float spark=.077*sin(23.*v-18.*clock+sin(18.85*u));
             float f=clamp(v+spark*v,0.,1.);
             c=mix(vec3(.91,1.,1.),vec3(.12,.888,1.),smoothstep(0.,.41,f));
             c=mix(c,vec3(.063,.426,1.),smoothstep(.24,1.,f));
             alpha=(1.-smoothstep(.037,1.,f))*(.61+.28*w);
          }
          gl_FragColor=vec4(c*mix(.83,1.,cycle.x),alpha);
       }`
   });
   mat.forceSinglePass=true;ribbon=new Batch(g,4,true,false,false,mat);
   ribbon.mesh.renderOrder=5
 }
 ribbon.add(piece.multiplyMatrices(root,trs(stage,x,y,z,1,1,1)),0xffffff,rotor?1:0,phase,power)
}
// Close and medium LOD use the garage's existing two mesh batches. The proxy
// blocks they replace are retained in the distant and fallback representations.
function finish(k,level,g,v){
 const near=!level,n=near?10:6;
 // Rows are local station, centre x, centre y, and two half-widths. Permute
 // the axes for transverse fairings and for upright seats, without extra draws.
 function form(rows,tints,count=n,p=.76,axis=2,mat=0){
    const arc=u=>Math.sign(u)*pow(abs(u),p);
    let last=null;
    for(let j=0;j<rows.length;j++){
       const [z,x,y,w,h]=rows[j],ring=[];
       for(let i=0;i<count;i++){
          const a=i*TAU/count,u=x+w*arc(sin(a)),b=y+h*arc(cos(a));
          ring.push(axis===2?[u,b,z]:axis===1?[u,z,b]:[z,b,u])
       }
       if(last){
          g.s=181;g.link(last,ring,tints[min(j-1,tints.length-1)],true,mat);g.s=0
       }else g.face(ring,tints[0],mat);
       last=ring
    }
    g.face(last,tints[tints.length-1],mat)
 }
 if(k===1){
    for(let k of both){
       // Pearl toerail, low windscreen posts and an open aft deck for the rider.
       const side=[[-1.127,1.04,.719,.132,.079],[-.738,1.076,.73,.157,.11],
          [.867,1.072,.739,.146,.127],[1.54,1.009,.731,.156,.121],[2.082,.978,.669,.129,.089]];
       form(side.map(([z,x,y,w,h])=>[z,x*k,y,w,h]),[frost],n,.64);
       g.rail([[.946*k,.853,-1.094],[.957*k,1.262,-.911],[.919*k,1.443,-.817]],.072,.081,navy);
       const x=.451*k;
       form([[.805,x,.296,.304,.107],[1.089,x,.35,.316,.118],
          [1.236,x,.377,.297,.123],[1.322,x,.381,.213,.094]],[navy,navy,orange],n,.49,1,14);
       if(!near)continue;
       form([[1.237,x,.411,.156,.077],[1.417,x,.434,.199,.098],
          [1.467,x,.448,.157,.074]],[edge,navy],10,.57,1,14);
       g.pipe([x-.137,1.405,.528],[x+.137,1.405,.528],.024,.023,orange);
       g.rail([[k*.953,1.435,-.824],[k*.965,1.264,-.931],[k*.957,.904,-1.121]],.037,.045,silver,2);
       g.rail([[k*.869,1.018,1.648],[k*.861,1.181,1.798],[k*.75,1.28,1.842],
          [k*.576,1.285,1.827],[k*.503,1.129,1.715]],.042,.046,silver,2);
       g.rail([[k*.982,.736,2.103],[k*.966,.933,2.116],[k*.81,.982,2.117],
          [k*.708,.935,2.116],[k*.69,.743,2.128]],.042,.049,silver,2);
       for(let j=0;j<2;j++){
           const z=-.305+j*1.561,X=k*(j?1.281:1.316);
           g.pipe([k*1.159,.849,z],[X,.651,z],.028,.023,navy);
           form([[.348,X,z+.031,.034,.045],[.403,X,z+.019,.075,.076],
              [.609,X,z,.075,.079],[.656,X,z,.038,.039]],[navy,frost,navy],8,.91,1,14)
       }
       g.pipe([k*.508,.568,2.259],[k*.342,.551,2.262],.044,.032,silver,2)
    }
    if(!near)return;
    // A compact two-tone ring buoy and painter at the stern.
    let ring;
    for(let j=0;j<=24;j++){
       const a=j*TAU/24,tube=[];
       for(let i=0;i<6;i++){
          const u=i*TAU/6,r=.228+.063*cos(u);
          tube.push([r*cos(a),.965+r*sin(a),1.898+.067*sin(u)])
       }
       if(j){g.s=182;g.link(ring,tube,j%6<2?frost:orange,true);g.s=0}
       ring=tube
    }
    const rope=[];
    for(let j=0;j<=16;j++){
       const a=j*TAU/16,u=.305-.022*cos(4*a);
       rope.push([u*cos(a),.965+u*sin(a),1.893])
    }
    g.rail(rope,.018,.021,warm,14)
 }

 if(k===2){
    // Taper the roof into the tail. The middle is kept flush with the side
    // glazing to avoid seams grazing the eye line in right and left views.
    form([[-.414,0,1.111,1.078,.425],[.597,0,1.115,1.086,.452],
      [1.024,0,1.112,1.052,.422],[1.452,0,1.086,.832,.401],
      [1.743,0,.969,.577,.363]],[navy,navy,orange,coral],near?16:8,.55);
    form([[-1.544,0,1.588,.234,.092],[-1.142,0,1.638,.321,.117],
      [-.612,0,1.694,.299,.141],[.066,0,1.706,.306,.137]],[ink,navy,edge],n,.758);
    // Continuous fan duct rather than rectangular tiles around the rim.
    const num=near?28:16;
    g.disc(0,1.205,5.011,.829,.315,orange,0,0,num,.672);
    g.disc(0,1.205,5.011,.686,.326,ink,0,14,num,.642);
    g.disc(0,1.205,5.011,.156,.408,carbon,0,2,near?16:8);
    for(let s of both){
       const x=.93*s;
       form([[-2.231,x,-.287,.056,.055],[-2.127,x,-.338,.082,.072],
          [-1.913,x,-.486,.085,.081],[-1.607,x,-.559,.079,.079],
          [1.631,x,-.559,.079,.079],[1.941,x,-.52,.063,.064],
          [2.139,x,-.466,.052,.056]],[orange,orange,edge,ink,edge,orange],near?8:5,.884);
       const u=1.691*s;
       form([[-.939,u,.472,.185,.183],[-.721,u,.493,.259,.283],
          [.211,u,.492,.253,.288],[.438,u,.465,.212,.222],
          [.582,u,.445,.157,.167]],[frost,orange,coral,carbon],n,.761);
       form([[1.201*s,-.164,.404,.623,.089],[1.419*s,-.163,.428,.592,.116],
          [1.693*s,-.251,.456,.519,.092]],[navy,edge],near?8:5,.831,0);
       // Swept rear stabilizers. Keep the navigation lights at the original tips.
       form([[.101*s,3.705,1.193,.433,.089],[.704*s,3.876,1.231,.374,.077],
          [1.031*s,3.916,1.273,.323,.114],[1.179*s,3.931,1.297,.261,.061]],
          [navy,orange,gold],near?8:5,.636,0);
       form([[.818,s*.586,1.55,.212,.194],[1.233,s*.586,1.541,.262,.207],
          [1.536,s*.586,1.496,.217,.174],[1.603,s*.586,1.493,.191,.163]],
          [navy,edge,steel],n,.901);
       if(!near)continue;
       g.disc(s*.586,1.497,1.616,.154,.032,ink,2,14,12);
       g.disc(s*.586,1.497,1.634,.109,.025,aqua,2,9,12);
       g.disc(1.691*s,.445,.59,.151,.055,ink,2,14,10);
       g.disc(1.691*s,.445,.615,.109,.046,steel,2,2,10,.081);
       g.pipe([1.94*s,.504,-.741],[1.925*s,.499,.293],.062,.203,navy);
       for(let j=0;j<4;j++){
          const a=(j+.5)*HPI;
          g.pipe([s*.186,1.205+.822*cos(a),5.011+.822*sin(a)],
             [s*.186,1.205+.659*cos(a),5.011+.659*sin(a)],.048,.084,frost)
       }
       g.rail([[.932*s,-.315,-2.211],[.941*s,-.487,-1.927],
         [.93*s,-.521,-1.664],[.93*s,-.509,1.511]],.061,.049,steel,2);
       g.rail([[.99*s,1.367,1.029],[.987*s,1.172,1.234],
          [.931*s,.914,1.363],[.847*s,.809,1.441]],.049,.041,frost);
       for(let j=0;j<3;j++)g.pipe([.982*s,.731,.971+j*.101],[.902*s,1.055,1.229+j*.089],.055,.061,carbon,14);
       g.rail([[.587*s,1.788,.633],[.551*s,1.806,.404],[.563*s,1.805,-.52]],.057,.047,frost);
       g.pipe([s*.107,2.205,-.082],[s*.271,2.291,-.272],.039,.041,steel,2)
    }
 }
 if(k===3){
    // A single saddle follows the base of the glass to the tail. A contrasting
    // dorsal line survives the chase view without crossing the front windscreen.
    form([[-.612,0,.916,.431,.164],[-.127,0,.918,.512,.186],
       [.549,0,.945,.528,.154],[1.619,0,.934,.517,.126],
       [2.197,0,.836,.415,.157],[2.876,0,.733,.245,.153],[3.205,0,.641,.187,.064]],
       [navy,frost,frost,navy,navy,carbon],n,.609);
    g.rail([[-.004,1.079,-.157],[0,1.109,.344],[0,1.069,1.604],[0,.983,2.206]],
       .12,.041,navy);
    for(let s of both){
       const x=.914*s;
       // A dark inset under the coloured shoulder, with a pinstripe across it.
       form([[-1.287,x,.473,.289,.201],[-1.237,x,.476,.376,.283],
          [-1.114,x,.453,.42,.334],[-.767,x,.481,.428,.381]],
          [ink,navy,blue],near?12:6,.625);
       form([[-1.014,x,.634,.146,.107],[-.587,x,.783,.232,.153],
          [.479,x,.887,.293,.152],[1.326,x,.909,.276,.139],[2.062,x,.844,.214,.109]],
          [navy,blue,navy,navy],n,.777);
       // Root-to-tip leading edge and a thin, swept tailplane under the flaps.
       form([[.719*s,-1.421,.324,.117,.119],[1.177*s,-1.042,.34,.199,.117],
          [2.082*s,-.276,.385,.157,.112],[3.717*s,1.128,.453,.121,.111],
          [3.822*s,1.208,.469,.069,.092]],[navy,navy,navy,gold],near?8:5,.84,0);
       form([[.512*s,1.996,.389,.601,.094],[1.412*s,2.195,.396,.519,.115],
          [1.838*s,2.307,.419,.482,.097],[2.131*s,2.391,.431,.393,.064]],
          [navy,blue,navy],near?8:5,.573,0);
       if(!near)continue;
       g.rail([[1.367*s,.47,-.929],[2.531*s,.516,.079],[3.677*s,.588,1.069],
          [3.813*s,.603,1.237]],.049,.035,gold);
       g.rail([[1.406*s,.428,-.946],[2.555*s,.476,.059],[3.718*s,.55,1.093]],
          .033,.031,silver,2);
       g.rail([[.794*s,.866,-.76],[.866*s,.998,-.227],[.96*s,1.055,.63],
          [.972*s,1.043,1.343]],.049,.03,silver,2);
       for(let j=0;j<3;j++)g.pipe([.765*s,1.031,.294+j*.143],
          [1.064*s,1.042,.356+j*.143],.046,.024,ink);
       g.rail([[.429*s,.81,-2.427],[.521*s,.863,-1.691],
          [.563*s,.902,-.71],[.469*s,.971,-.079]],.054,.052,gold);
       g.pipe([s*.279,.834,-1.127],[s*.311,1.032,-1.237],.027,.029,steel);
       g.pipe([.709*s,.523,-1.298],[1.118*s,.523,-1.298],.028,.046,mint,9);
       for(let j=0;j<3;j++){
          const h=.457-j*.049;
          g.pipe([.796*s,h,-1.296],[1.043*s,h,-1.296],.021,.022,edge)
       }
       g.rail([[1.18*s,1.464,2.638],[1.28*s,1.666,2.651],[1.372*s,1.877,2.704]],
          .041,.033,cyan,9)
    }
 }
}
 function wakeLine(c,s,speed){
   // Fixed-distance samples retain a turn after the helm straightens. The foam uses
   // the water surface rather than the banked deck, including shallow dam spillways.
   const x=c.x,z=c.z,sign=c.sp<0?-1:1,co=cos(c.a),si=sin(c.a);
   const nMax=24,step=.833,flow=currentAt(x,z);
   if(!s.wake)s.wake={p:new Float32Array(nMax*5),i:0,n:0,time:sim,sign};
   const q=s.wake,p=q.p;
   if(speed<.028||(!overWater(x,z)&&flow.h<.141)){q.n=0;return}
   let at=q.i*5;
   if(!q.n||q.sign!==sign||hypot(x-p[at],z-p[at+1])>11||sim-q.time>.7){
      q.n=1;q.i=0;q.sign=sign;at=0;
      p[at]=x;p[at+1]=z;p[at+2]=co;p[at+3]=si;p[at+4]=sim
   }
   q.time=sim;
   const X=p[at],Z=p[at+1],C=p[at+2],S=p[at+3],t=p[at+4],d=hypot(x-X,z-Z);
   for(let j=1;j<=nMax&&j*step<=d;j++){
      const k=j*step/d;
      q.i=(q.i+1)%nMax;q.n=min(q.n+1,nMax);at=q.i*5;
      p[at]=mix(X,x,k);p[at+1]=mix(Z,z,k);p[at+2]=mix(C,co,k);p[at+3]=mix(S,si,k);p[at+4]=mix(t,sim,k)
   }
   // The oldest point is discarded with distance or time, whichever comes first.
   const count=q.n,fade=clamp(speed*3.28),travel=hypot(x-p[q.i*5],z-p[q.i*5+1]);
   const strength=clamp(speed*1.277),length=min(nMax*step,2.1+speed*17.576);
   beginWater();
   for(let k of both)for(let lane=0;lane<2;lane++){
     let px=0,py=0,pz=0,ux=0,uz=0,prevTime=0,prevLife=0;
     for(let j=0;j<=count;j++){
        const i=((q.i+nMax+1-j)%nMax)*5;
        const dist=j?travel+(j-1)*step:0,age=j?sim-p[i+4]:0;
        const t=clamp(max(dist/length,age/1.26));
        const cx=j?p[i]:x,cz=j?p[i+1]:z,tx=j?p[i+2]:co,tz=j?p[i+3]:si;
        const wiggle=(.018+.012*t*dist)*sin(cx*2.71+cz*2.04+k+sim*5.37);
        const side=k*(lane===0?1.211+dist*(.347-.062*strength)+wiggle:.715+dist*.043+wiggle*2.57);
        const offset=sign>0?(lane===0?.13:2.324):(lane===0?-.15:-1.248);
        const xx=cx+tx*side-tz*offset,zz=cz+tz*side+tx*offset;
        const h=washLevel(xx,zz);
        const y=h+.044+.021*sin(xx*.87+zz*.662+sim*1.48);
        const width=lane===0?.27+.082*dist+.181*strength:.329+.092*dist+.088*strength;
        const life=h<-.32?0:fade*(lane===0?min(.867,dist*.627+.147):.931*(1-.248*t))*(.637+.43*strength);
        if(j&&life>0&&prevLife>0)waterPatch(px,py,pz,ux,uz,prevTime,prevLife,xx,y,zz,tx*width,tz*width,t,life);
        px=xx;py=y;pz=zz;ux=tx*width;uz=tz*width;prevTime=t;prevLife=life;
        if(t>=1)break;
        if(lane===1&&j<7&&life>.186&&j%2===1)
           billboard(xx,y+.066,zz,.718+.954*speed,foam,life*.54,0,j*.42+sim*.713,.1,.375)
     }
   }
   endWater();
   const Y=washLevel(x,z);
   trs(stage,x,Y,z,1,1,1,-c.a);
   for(let k of both){
      for(let j=0;j<13;j++){
         const seed=sin(j*17.689+k*4.39),a=(sim*(1.671+.58*speed+seed*.211)+j*.35161+k*.245+1)%1;
         const r=(.044+.044*seed+.057*(1-a))*fade;
         const xx=k*(1.173+a*(.494+.488*speed+seed*.315)),yy=.047+fade*(.031+a*(1-a)*(1.14+speed*1.17+seed*.947)*(1-.419*k*s.turn)*(1+.31*(s.ride?.crest||0)));
         const zz=sign*(-.808+a*(2.04+speed*1.754))+.263*sin(j*3.723)+seed*.211;
         model(stage,xx,yy,zz,r,.057*fade+r*.343,(.061+.079*(1-a))*fade,j%3?foam:0x81e8ed,5,k*.368,(a-.5)*.97,k*.21,ridges);
         if(j%3===0){
           point.set(xx,yy,zz).applyMatrix4(stage);
           billboard(point.x,point.y,point.z,.544+speed*.854,foam,fade*.58*(1-a),0,sim+j,.071,.687)
         }
      }
   }
 }
 function boat(c,s,hp,level,drive,n){
   const speed=clamp(abs(c.sp||0)/27),turn=s.turn,spin=s.phase;
   const wave=.5+.5*sin(sim*6+s.seed);
   if(!level&&drive){
      head(-.44,1.492,.073,orange,player,1,turn);
      if(c.passenger)head(.449,1.492,.073,orange,c.passenger,1,turn);
      local(-.444,1.124,-.318,.317,.049,.049,steel,5,0,0,-turn*.826);
      wakeLine(c,s,speed)
   }
   if(level===2)return;
   for(let k of both){
      const x=k*.779,az=-turn*.423,z=2.427;
      const lossy=k>0&&hp<.53;
      local(x,.378,z,.461,.756,.572,lossy?soot:ink,4,az,.027,lossy?.106:0,wheel);
      local(x,.568,z,.531,.226,.619,lossy?edge:carbon,5,az,.038,lossy?.129:0,wheel);
      if(level||typeof GaragePlus==='undefined'){
         local(x,.891,z-.032,.619,.438,.677,lossy?edge:carbon,5,az,.054,lossy?.157:0,wheel)
      }
      const xx=x+sin(az)*.302,zz=z+cos(az)*.302;
      local(xx,.922,zz,.367,.079,.075,lossy?brick:gold,5,az);
      local(xx,.271,zz,.393,.095,.41,edge,4,az,HPI,0,wheel);
      const light=lossy?0x612a23:drive?cyan:mint;
      local(x+sin(az)*.364,.271,z+cos(az)*.364,.259,.041,.249,light,7,az,HPI,0,wheel);
      if(!level){
        local(x,1.093,z-.011,.41,.054,.462,lossy?soot:edge,5,az);
        for(let j=-1;j<2;j++){
          const off=.053+.081*j;
          local(x+sin(az)*off,1.124,z+cos(az)*off,.323,.025,.041,ink,4,az)
        }
        for(let j=0;j<2;j++)local(x+sin(az)*.399,.265,z+cos(az)*.399,.059,.24,.029,carbon,4,az,0,spin*1.91+j*HPI);
        local(x,.687,z+.002,.559,.054,.632,lossy?soot:aqua,5,az,0,0,wheel);
        if(!lossy)glowAt(xx,.26,zz+.097,.483+speed*.42,light,.116+n*.653)
      }
      const blink=k<0?red:cyan;
      local(k*1.127,1.029,-.348,.109,.073,.194,hp<.29&&k>0?ink:blink,hp<.29&&k>0?4:7);
      if(!level&&(!lossy||k<0))glowAt(k*1.151,1.069,-.347,.714,blink,n*.807)
   }
   if(!level&&hp>=.53)glowAt(.916,1.886,1.415,.801,warm,(.149+.709*n)*(.67+wave*.33))
 }


// Compact rescue aircraft. A bright shroud and an open cabin read from either side.
function kite(){
 const p=[[-2.947,.38,.431,.269,.697,.438,.246],[-2.318,.976,1.038,.686,.762,.362,.004],
   [-1.512,1.116,1.179,.861,.721,.282,-.172],[.821,1.106,1.206,.887,.738,.143,-.221],
   [1.718,.786,.772,.521,.774,.287,.068]];
 hull(p,[gold,orange,carbon,orange],[orange,coral,orange,coral],navy);
 far(0,.696,-.225,2.392,1.628,3.667,orange);
 far(0,.669,-2.126,2.082,1.312,1.454,gold,5,0,.142);
 far(0,1.106,-2.228,2.014,.923,.752,pane,6,0,.522);
 far(0,1.021,3.184,.511,.493,3.922,navy,5,0,-.092);
 far(0,1.249,5.023,.31,1.632,1.159,orange,5,0,-.228);
 hullStrip=true;
 core(0,1.448,-.469,2.123,.235,2.614,gold);
 body(0,1.142,.572,2.178,.779,1.714,navy);
 body(0,1.073,1.432,1.59,.733,.365,orange,5,0,.15);
 body(0,1.549,-.509,2.171,.162,2.645,frost);
 body(0,1.681,.099,1.73,.274,1.827,orange);
 body(0,.668,-2.617,1.379,.228,.531,navy,4,0,.127);
 hullStrip=false;
 const glass=[[.492,.736,-2.868],[.932,.732,-2.367],[1.021,1.444,-1.763],[.813,1.517,-1.794]];
 face([glass[0],glass[3],[-.813,1.517,-1.794],[-.492,.736,-2.868]],fore,pane,6);
 hullStrip=true;
 beam([0,.721,-2.903],[0,1.534,-1.792],.093,.092,navy);
 beam([-.845,1.511,-1.791],[.845,1.511,-1.791],.096,.102,gold);
 hullStrip=false;
 body(0,.197,-2.257,.554,.439,.562,carbon,4,0,.104,0,hides);
 trim(0,.175,-2.557,.23,.047,.225,cyan,7,0,HPI,0,wheel);
 hullStrip=true;
 body(0,1.661,-1.064,.556,.143,.962,navy);
 hullStrip=false;
 body(0,1.894,-.03,.701,.207,.701,carbon,4,0,0,0,wheel);
 body(0,2.141,-.03,.236,.593,.244,silver,4,0,0,0,wheel);
 core(0,2.368,-.03,.684,.17,.668,gold,5,0,0,0,wheel);
 trim(0,2.47,-.03,.421,.095,.423,carbon,4,0,0,0,wheel);
 trim(0,1.724,1.292,.143,.396,.136,silver,4,0,-.283);
 body(0,1.158,1.643,.67,.382,.357,ink,58);
 const tail=[[1.262,.454,.528,.437,1.348,.955,.54],[2.104,.391,.439,.297,1.28,.988,.703],
             [4.45,.199,.215,.174,1.319,1.153,.987]];
 hull(tail,[frost,orange],[aqua,navy],navy);
 trim(0,1.135,2.147,.928,.122,.088,orange);
 hullStrip=true;
 body(0,1.224,3.877,2.372,.123,.656,navy,5,0,.066);
 body(0,1.205,5.011,.522,.324,.339,carbon,4,0,0,HPI,wheel);
 for(let j=0;j<14;j++){
    const a=TAU*j/14,y=1.204+.752*cos(a),z=5.011+.752*sin(a);
    const c=j===0||j===7?frost:j===1||j===6?gold:orange;
    body(0,y,z,.284,.194,.375,c,5,0,a);
    trim(0,1.204+.68*cos(a),5.011+.68*sin(a),.312,.083,.334,ink,4,0,a)
 }
 hullStrip=false;
 trim(0,1.742,4.276,.133,.489,.292,gold,5,0,.312);
 for(let k of both){
    const shell=glass.map(P=>[P[0]*k,P[1],P[2]]);
    face(shell,[k,.41,-.344],visor,6);
    beam(shell[0],shell[3],.046,.051,navy);
    hullStrip=true;
    beam(shell[1],shell[2],.106,.107,gold);
    hullStrip=false;
    beam(shell[2],[k*.95,1.431,-.161],.108,.12,navy,4,0);
    beam(shell[1],[k*1.115,.719,-1.319],.141,.149,gold);
    body(k*.652,.592,-2.661,.269,.193,.138,frost,7,k*.564,.044);
    body(k*1.068,.694,-.799,.153,.257,1.839,navy);
    body(k*1.029,1.096,-.34,.226,.884,.177,gold);
    body(k*1.094,1.071,.382,.081,.586,1.17,pane,6);
    body(k*1.092,1.098,1.084,.094,.802,.192,orange);
    trim(k*1.146,1.106,.339,.054,.622,.063,edge);
    trim(k*1.131,1.148,.632,.073,.044,.217,silver);
    trim(k*1.143,.754,.664,.094,.174,1.172,frost);
    trim(k*1.201,.746,.377,.026,.1,.309,navy);
    trim(k*.464,.842,-.446,.693,.676,.244,edge);
    body(k*.449,.665,-1.047,.689,.234,.905,ink);
    hullStrip=true;
    trim(k*.594,1.523,1.158,.457,.381,.805,edge,4,0,-.042);
    trim(k*.594,1.517,1.573,.39,.279,.071,ink,58);
    trim(k*.594,1.517,1.611,.288,.164,.031,aqua,7);
    hullStrip=false;
    for(let j=0;j<3;j++)trim(k*.714,1.818,.021+j*.214,.361,.097,.088,edge,4,.283*k);
    trim(k*.714,.907,1.663,.124,.204,.062,red,7);
    hullStrip=true;
    core(k*.928,-.56,.072,.156,.157,3.647,ink,4);
    body(k*.927,-.415,-1.967,.155,.157,.561,edge,4,0,.515);
    trim(k*.933,-.311,-2.179,.183,.175,.194,orange);
    hullStrip=false;
    for(let s of both){
       body(k*.828,-.245,s*.907,.136,.698,.167,edge,4,0,s*.226,k*.337);
       trim(k*.928,-.502,s*.997,.192,.147,.169,orange)
    }
    // Paired energy pods are visual only. Their glow responds to the existing game pulse.
    hullStrip=true;
    body(k*1.405,.371,-.201,.882,.159,1.311,navy,4,-k*.159);
    body(k*1.69,.476,-.252,.448,.512,1.322,carbon);
    hullStrip=false;
    body(k*1.695,.759,-.181,.224,.085,.982,gold,5,0,.041,0,dyn,k>0?3:9);
    hullStrip=true;
    trim(k*1.683,.489,.446,.362,.366,.116,edge,58);
    hullStrip=false;
    trim(k*1.973,.496,-.263,.041,.074,.751,mint,7,0,0,0,dyn,k>0?2:9);
    trim(k*1.692,.734,-.665,.338,.091,.09,frost,4,0,0,0,dyn,k>0?3:9);
    hullStrip=true;
    body(k*.928,1.291,3.825,.356,.235,.707,orange,5,0,.065);
    trim(k*1.083,1.347,3.84,.082,.362,.639,gold,5,0,.074);
    hullStrip=false;
    // Two forward-pointing checks remain legible from the portrait chase camera.
    for(let j=0;j<2;j++){
       const z=2.333+j*.427,h=1.305+.007*j;
       beam([0,h,z],[k*(.31-j*.037),h+.006,z+.181],.119,.041,navy,5,0);
       beam([0,h+.002,z+.112],[k*(.307-j*.037),h+.008,z+.293],.089,.044,frost,5,0)
    }
    beam([k*.458,1.124,1.479],[k*.212,1.158,4.422],.089,.102,gold);
    trim(k*.303,1.173,3.273,.071,.321,.11,frost,4,0,.323);
    trim(k*.291,1.18,3.513,.082,.285,.114,orange,4,0,.318);
    far(k*1.182,1.072,.133,.085,.616,1.567,navy,6)
 }
}
function rotor(c,s,hp,l,drive,n){
 const spin=s.phase,flash=drive?clamp(((c.shot||0)-1.26)*4):0;
 const pace=s.staff,low=hp<.29;
 for(let i=0;i<(l===2?2:4);i++){
    const a=spin+i*HPI;
    if(l===2){local(0,2.327,-.03,.294,.091,9.459,carbon,4,a);continue}
    const dx=sin(a),dz=cos(a),tilt=.018*(1-pace);
    if(!l&&typeof GaragePlus!=='undefined'){
       if(drive){
          if(pace>.294)streak(true,0,2.327,-.03,a,clamp((pace-.293)*1.414));
          glowAt(dx*4.74,2.342,dz*4.74-.03,.521,gold,.12+n*.219)
       }
       continue
    }
    local(dx*2.468,2.321-tilt*2.47,dz*2.468-.03,.263,.074,4.289,ink,4,a,tilt);
    local(dx*4.442,2.325-tilt*4.45,dz*4.442-.03,.284,.095,.484,i%2?gold:frost,5,a,tilt);
    if(!l){
       local(dx*.547,2.321,dz*.547-.03,.137,.124,.821,silver,5,a);
       local(dx*4.734,2.325-tilt*4.73,dz*4.734-.03,.263,.075,.183,orange,7,a,tilt);
       local(dx*3.914,2.319-tilt*3.91,dz*3.914-.03,.295,.087,.086,steel,4,a,tilt);
       if(drive)glowAt(dx*4.74,2.342,dz*4.74-.03,.521,gold,.12+n*.219)
    }
 }
 if(l===2)return;
 // Four swept vanes, with a continuous phase independent of main rotor wrap.
 const shaft=s.fan||0;
 for(let i=0;i<4;i++){
    const a=shaft+i*HPI,cy=cos(a),sy=sin(a);
    local(0,1.205+.36*cy,5.011+.36*sy,.119,.559,.116,i%2?steel:edge,4,0,a);
    if(!l)local(0,1.205+.55*cy,5.011+.55*sy,.132,.111,.121,i%2?gold:frost,5,0,a)
 }
 const beacon=sin(sim*7.93+s.seed)>.591&&!low;
 local(0,2.511,-.03,.143,.086,.143,beacon?red:brick,beacon?7:5);
 if(beacon&&!l)glowAt(0,2.562,-.03,.795,red,.737);
 for(let k of both){
    const on=hp>.33||k<0;
    const tint=k<0?red:cyan;
    local(k*1.138,1.342,3.877,.121,.092,.264,on?tint:soot,on?7:5);
    local(k*1.693,.468,-.932,.363,.109,.364,on?cyan:ink,on?7:4,0,HPI,0,wheel);
    if(!l){
       local(k*1.693,.468,-1.011,.216,.083+.146*flash,.214,on?frost:soot,on?7:4,0,HPI,0,wheel);
       if(on)glowAt(k*1.686,.466,-1.048,.871+flash*.884,cyan,n*.445+.119+flash*.442);
       if(on)glowAt(k*1.165,1.355,3.872,.642,tint,n*.842);
       if(on)glowAt(k*.657,.631,-2.706,1.451,warm,n*.628)
    }
 }
 if(l||!drive)return;
 head(-.438,1.148,-1.106,gold,player,2,s.turn);
 if(c.passenger)head(.438,1.148,-1.106,gold,c.passenger,2,0);
 const wet=washLevel(c.x,c.z),weight=s.staff*clamp(1-(c.y-wet-1.2)/6.781);
 padDust(c,s);
 if(weight>.05&&wet>-.34){
    beginWater();
    for(let j=0;j<3;j++){
       const t=(sim*.916+j/3)%1;
       const R=1.924+t*3.797,w=.547+t*.542;
       const ripple=(1-t)*weight;
       let px=0,py=0,pz=0,xx=0,zz=0,alpha=0;
       for(let i=0;i<=24;i++){
          const a=i*TAU/24+sim*.37,dx=sin(a),dz=cos(a),v=sin(3*a+sim*1.779)+cos(5*a+sim*2.216);
          const r=R+.136*v,x=c.x+dx*r,z=c.z+dz*r,h=washLevel(x,z);
          const next=h<-.34?0:ripple*(1.083+.22*v),y=h+.062+.035*sin(5*a+sim);
          if(i&&alpha>0&&next>0)waterPatch(px,py,pz,xx,zz,t,alpha,x,y,z,dx*w,dz*w,t,next);
          px=x;py=y;pz=z;xx=dx*w;zz=dz*w;alpha=next;
          if(i%3===0&&next>.061)billboard(x,h+.161+.143*t,z,1.43+t,foam,next*.68,0,sim*.23+i,.41,.478)
       }
    }
    endWater();
 }
}


// A broad manta silhouette with faceted pearl panels, raised tip fins and twin blue fans.
function swift(){
 const p=[[-4.434,.082,.102,.047,.597,.511,.463],[-3.524,.409,.566,.278,.747,.491,.213],
    [-1.872,.657,.891,.491,.821,.413,.027],[-.535,.688,.935,.608,.842,.399,-.079],
    [1.877,.663,.791,.512,.931,.471,-.128],[3.143,.312,.362,.272,.705,.411,.117]];
 hull(p,[navy,frost,ink,navy,edge],[blue,frost,frost,blue,navy],navy);
 far(0,.389,-.089,1.717,1.038,5.462,navy);
 far(0,.489,-2.755,1.083,.831,3.239,frost,5,0,.062,0,hides);
 far(0,.931,-1.145,1.198,.722,2.297,pane,6,0,.041,0,hides);
 body(0,.843,-.536,.623,.483,.543,ink);
 trim(0,1.079,-.452,.485,.449,.165,edge,4,0,-.171);
 hullStrip=true;
 body(0,.928,.798,.987,.273,2.099,frost,5,0,.059);
 trim(0,1.069,.887,.219,.066,1.981,navy,4,0,.059);
 hullStrip=false;
 trim(0,1.092,-.123,.188,.073,.601,orange,4,0,.062);
 trim(0,1.143,.383,.158,.043,.207,cyan,7);
 hullStrip=true;
 body(0,.849,2.191,.762,.323,1.297,navy,5,0,.163);
 body(0,.817,2.852,.472,.184,.72,carbon,4,0,.219);
 hullStrip=false;
 body(0,.667,3.186,.41,.129,.156,mint,7);
 face([[-.468,.723,-2.483],[.468,.723,-2.483],[.417,1.313,-1.537],[-.417,1.313,-1.537]],fore,pane,6);
 face([[-.417,1.313,-1.537],[.417,1.313,-1.537],[.415,1.372,-.826],[-.415,1.372,-.826]],top,visor,6);
 face([[-.415,1.372,-.826],[.415,1.372,-.826],[.452,1.051,-.145],[-.452,1.051,-.145]],aft,pane,6);
 hullStrip=true;
 beam([-.443,1.324,-1.539],[.443,1.324,-1.539],.061,.064,silver,5,0);
 beam([-.443,1.379,-.824],[.443,1.379,-.824],.068,.062,ink,5,0);
 trim(0,.806,-2.419,.651,.166,.496,ink);
 hullStrip=false;
 for(let s of both){
   const N=[s,.019,0];
   const A=[s*.563,.411,-1.594],B=[s*3.803,.561,1.19],C=[s*4.01,.599,2.031],
         D=[s*2.403,.516,1.946],E=[s*.715,.386,1.43];
   const L=[A,B,C,D,E].map(q=>[q[0],q[1]-.207,q[2]]);
   face([A,B,C,D,E],top,frost);
   face(L,bottom,blue);
   face([A,B,L[1],L[0]],[s,0,-1],navy);
   face([B,C,L[2],L[1]],N,gold);
   face([C,D,E,L[4],L[3],L[2]],aft,edge);
   face([[s*.926,.472,-.864],[s*3.741,.612,1.42],[s*3.856,.65,1.951],[s*2.778,.571,1.812]],top,navy,5);
   face([[s*1.412,.53,-.347],[s*3.805,.649,1.514],[s*3.829,.662,1.74],[s*2.87,.609,1.091]],top,mint,5,0);
   hullStrip=true;
   beam([s*.792,.351,-1.4],[s*3.798,.489,1.211],.117,.201,navy,5,1);
   beam([s*1.322,.482,-.913],[s*3.711,.61,1.139],.072,.05,orange,5,0);
   hullStrip=false;
   beam([s*3.288,.577,1.942],[s*3.98,.621,2.011],.132,.058,gold,5,0,s>0?2:9);
   const F=[s*4.047,1.042,2.241],G=[s*3.953,.998,1.963];
   face([B,G,F,C],N,orange);
   face([C,F,G,B],[-s,.09,0],blue);
   beam(B,G,.105,.104,navy,5,1);
   beam(G,F,.097,.091,frost,5,0);
   far(s*2.06,.446,.626,4.151,.251,1.746,frost,5,-s*.603);
   far(s*3.693,.646,1.822,.178,.571,1.063,orange,5,-s*.247,0,-s*.264);
   hullStrip=true;
   core(s*.889,.458,.913,.873,.859,3.337,blue);
   body(s*.919,.471,-.837,.862,.617,.739,navy,4,0,.244);
   body(s*.921,.473,-1.189,.629,.438,.057,ink,58,0,.257);
   trim(s*.91,.602,-1.216,.522,.043,.049,mint,7);
   body(s*.893,.887,.641,.548,.214,2.62,navy,4,0,-.032);
   trim(s*.922,.99,.033,.22,.071,.844,silver,4,0,-.031);
   for(let j=0;j<3;j++)trim(s*.938,1.026,.221+.141*j,.265,.037,.059,ink,5,-s*.218);
   hullStrip=false;
   body(s*.949,.447,2.41,.971,1.247,.963,carbon,4,0,HPI,0,wheel);
   body(s*.941,.447,2.911,.908,.312,.891,edge,5,0,HPI,0,wheel);
   trim(s*.941,.447,3.065,.831,.143,.831,ink,4,0,HPI,0,wheel);
   hullStrip=true;
   body(s*1.053,.387,2.089,2.181,.159,.971,navy,5,-s*.264);
   hullStrip=false;
   trim(s*1.89,.481,2.348,.451,.065,.978,orange,5,-s*.268,0,0,dyn,s>0?3:9);
   trim(s*2.063,.494,2.382,.063,.069,.712,gold,5,-s*.261,0,0,dyn,s>0?2:9);
   const t0=[s*.876,.881,.926],t1=[s*1.41,1.974,2.266],t2=[s*1.43,2.011,2.814],t3=[s*.931,.854,2.536];
   const tail=[t0,t1,t2,t3],back=tail.map(v=>[v[0]-s*.174,v[1],v[2]]);
   face(tail,N,orange);
   face(back,[-s,0,0],blue);
   face([t0,t1,back[1],back[0]],[0,.32,-1],frost);
   face([t2,t3,back[3],back[2]],aft,navy);
   beam(t1,t2,.256,.084,navy,5,1);
   beam(t3,t2,.148,.139,navy,4,1);
   beam([s*1.278,1.68,1.965],[s*1.347,1.726,2.761],.231,.098,frost,4,0);
   beam([s*1.176,1.501,1.741],[s*1.211,1.548,2.692],.201,.083,navy,4,0);
   far(s*1.12,1.307,2.129,.188,1.478,1.05,orange,5,0,.526,-s*.316);
   far(s*.886,.451,2.784,.717,.634,.43,cyan,7);
   beam([0,1.023,2.026],[s*.297,.971,2.238],.092,.042,mint,5,0);
   beam([0,.979,2.291],[s*.295,.934,2.504],.096,.049,frost,5,0);
   beam([s*.187,.732,-3.813],[s*.46,.835,-2.341],.089,.036,blue,5,0);
   face([[s*.474,.721,-2.487],[s*.414,1.314,-1.537],[s*.536,.773,-1.488]],N,visor,6);
   face([[s*.483,.788,-.257],[s*.422,1.364,-.826],[s*.45,1.061,-.138]],N,visor,6);
   hullStrip=true;
   beam([s*.476,.771,-2.474],[s*.419,1.309,-1.534],.072,.064,silver);
   beam([s*.43,1.331,-1.55],[s*.423,1.389,-.819],.084,.064,edge);
   beam([s*.409,1.383,-.838],[s*.452,1.059,-.144],.095,.071,ink);
   beam([s*.543,.832,-2.141],[s*.498,.922,-.201],.137,.178,navy);
   hullStrip=false;
   trim(s*.533,.998,-.755,.115,.067,.522,gold,5)
 }
}
function flight(c,s,hp,l,drive,n){
 const boost=drive?clamp(abs(c.sp||0)/43.74):0;
 const bank=s.turn,rise=clamp((c.vy||0)/15,-1,1);
 const low=hp<.31;
 if(!l&&drive)head(0,1.089,-1.027,frost,player,3,bank);
 for(let k of both){
    const on=k<0||!low,nav=k<0?red:cyan;
    local(k*4.008,1.051,2.112,.131,.093,.373,on?nav:carbon,on?7:5,0,-.06);
    if(l===2)continue;
    const thrust=drive?(.033+.961*(s.ride?s.ride.thrust:boost))*(.93+.067*sin(sim*31+3*k)):0;
    const fire=on?(drive?0x38ddff:0x40576c):soot;
    local(k*.941,.449,3.16,.712,.153,.709,fire,drive&&on?7:5,0,HPI,0,wheel);
    local(k*.941,.446,3.241,.463,.117,.474,on&&drive?foam:ink,on&&drive?7:4,0,HPI,0,wheel);
    local(k*2.698,.466,2.124,1.441,.124,.363,hp<.5&&k>0?soot:blue,5,-k*.146,.671*bank*k-.363*rise);
    if(!l){
       local(k*2.699,.528,2.169,1.056,.047,.229,hp<.5&&k>0?carbon:mint,5,-k*.146,.671*bank*k-.363*rise);
       local(k*1.34,1.957,2.837,.127,.119,.072,on?nav:soot,on?7:4);
       if(on){
          glowAt(k*4.041,1.078,2.124,.931,nav,.19+.693*n);
          glowAt(k*1.372,1.96,2.871,.754,nav,.19+.539*n)
       }
    }
    if(on&&drive&&thrust>.091){
       streak(false,k*.941,.45,3.226,sim*22+3*k,thrust);
       local(k*.941,.451,3.313,.421,.413,.22+.611*thrust,frost,7,0,.021*rise,0,ridges);
       glowAt(k*.941,.456,3.643+thrust*.45,1.437+thrust*.716,cyan,.201+thrust*.331+n*.147);
       if(boost>.41){
         const wake=clamp((boost-.411)*1.7),side=abs(bank)*.84+.22;
         for(let j=0;j<5;j++){
            const f=(j+((sim*5.714+k*.47)%1+1)%1)*.2;
            const drift=f*(.18+.49*abs(bank)),z=2.27+f*(3.49+boost*3.749);
            glowAt(k*(3.903+drift)+bank*f*f, .709+.333*f*rise,z,.198+.692*f,foam,wake*side*(1-f)*.552,0,.585)
         }
       }
    }
 }
 const gear=drive?s.ride?s.ride.gear:1-s.staff:1;
 if(gear>.044&&l<2){
    const h=gear,load=s.ride?.bump||0,roll=(c.trip||0)*6.037;
    const Y=.109-.323*h+.031*load;
    const stretch=.624+.376*h;
    for(let k of both){
       const X=k*(.718+.163*h),Z=1.873-.185*h;
       local(X,.113-.276*h+.029*load,Z,.161,.376,.387,steel,4,0,(1-h)*.748);
       local(X,Y,Z,.328*stretch,.183,.326*stretch,ink,4,0,0,HPI,wheel);
       if(!l){
          local(X+k*.092,Y,Z,.161*stretch,.056,.16*stretch,silver,5,0,0,HPI,wheel);
          local(X+k*.126,Y,Z,.029,.028,.142*stretch,edge,4,0,-roll)
       }
    }
    const z=-1.417-.256*h,steer=(s.ride?.turn||0)*-.23;
    local(0,.147-.213*h,z,.13,.444,.155,steel,4,0,-(1-h)*.85);
    local(0,.081-.315*h+.026*load,z,.289*stretch,.146,.287*stretch,ink,4,steer,0,HPI,wheel);
    if(!l&&drive&&h>.64){
       local(0,.056,z-.126,.19,.103,.056,warm,7);
       glowAt(0,.069,z-.17,.813,warm,.162+.43*n)
    }
 }
 if(!l&&drive)passSpray(c,s,boost)
}


// Broken trim is unique to each profile. The simulation supplies driving smoke;
// a parked unit shows only a local drifting plume with no persistent emitters.
function scuffs(c,s,k,stage,l,drive,n){
 if(l===2||!stage&&s.hit<.01)return;
 const air=k===2,jet=k===3;
 const X=jet?.961:air?1.158:.799,Y=jet?1.041:air?1.142:1.068,Z=jet?2.048:air?.878:2.348;
 if(stage){
    if(jet){
      local(.955,1.049,1.851,.491,.117,.785,soot,52,.162,.087,.058);
      local(2.48,.589,1.237,.88,.073,.173,carbon,4,-.532,.071,-.071);
      if(stage>=2){
         local(1.114,1.473,1.927,.273,.447,.467,soot,52,.141,.231,-.464);
         local(3.392,.589,1.815,.517,.076,.523,soot,4,-.579,.291,0);
      }
    }else if(air){
      local(1.168,.722,.821,.104,.205,.679,soot,52,.087,.411,-.148);
      local(.611,1.612,1.352,.387,.145,.812,carbon,52,.181,.215,-.119);
      if(stage>=2)local(1.733,.722,.171,.356,.256,.767,soot,4,.179,.201,.208)
    }else{
      local(.821,1.132,2.274,.431,.138,.466,soot,52,.118,-.124,.18);
      local(1.178,.693,.868,.193,.236,.511,carbon,4,.173,.168,-.138);
      if(stage>=2)local(.328,.984,1.672,.66,.161,.228,soot,52,.212,.201,-.378)
    }
    if(!l)for(let j=0;j<stage;j++){
       if(jet)local(1.436+j*.304,.521+j*.026,.426+j*.316,.354,.053,.091,ink,4,.731-.33*j);
       else local((air?1.198:1.232)-j*.021,(air?.45:.467)+j*.047,-.773+.371*j,.091,.069,.376,ink,4,0,.266-.246*j)
    }
    if(stage===3){
      local(X,Y+.052,Z,.236,.136,.322,0x70372d,4,.272,.135,-.213);
      if(!l){
        const heat=.5+.5*sin(sim*13.146+s.seed);
        local(X,Y+.139,Z,.137,.101+.09*heat,.183,amber,7,.424,.12,.143);
        glowAt(X,Y+.251,Z,.871+heat*.29,amber,.383+.236*heat+.133*n);
        if(!drive){
          for(let j=0;j<3;j++){
             const f=(sim*.773+j/3+s.seed+1)%1;
             glowAt(X+.276*f,Y+.221+f*1.462,Z+f*.41,.376+f*.951,0x354150,.369*(1-f),0,.937)
          }
        }
      }
    }
 }
 if(!l&&s.hit>.066){
   const flash=s.hit;
   glowAt(X,Y+.214,Z,1.491*flash,amber,.592*flash);
   for(let i=0;i<4;i++){
     const h=1-flash;
     local(X+sin(i*4)*h,Y+.146+h*(i*.067+.487),Z+cos(i*4)*h,.041,.044,.076+.087*flash,i%2?orange:warm,7,i*4,-flash*.513,i*.391,drops)
   }
 }
}
function draw(c){
 if(!c?.rig||c.support!==1&&c.support!==2&&c.support!==3)return false;
 const drive=c===vehicle;
 if(c.dead||drive&&modeCam)return true;
 if(!panels)init();
 const k=c.support,eye=camera.position;
 const d=(eye.x-c.x)**2+(eye.y-c.y)**2+(eye.z-c.z)**2;
 let l=drive||d<33*33?0:d<87*87?1:2;
 if(!drive&&(panels.mesh.count+plans[k][l].tris>panels.cap-236||dyn.mesh.count>dyn.cap-540))l=2;
 const hp=c.hullMax>0?clamp(c.hull/c.hullMax):clamp(1-(c.dmg||0)/26);
 const damage=hp<.29?3:hp<.53?2:hp<=.77?1:0;
 const n=uniforms.cycle.value.z;
 const s=prep(c,drive,hp);
 const moored=!drive&&c.y<1.33&&overWater(c.x,c.z);
 const bob=!drive&&(k===1||moored);
 const wave=bob?sin(sim*2.761+s.seed*3.687):0;
 const deck=moored?washLevel(c.x,c.z)+(k===1?.063:k===2?.64:.38):c.y;
 trs(root,c.x,deck+wave*(k===1?.033:.018),c.z,1,1,1,-(c.a||0),(c.pitch||0)+wave*.019,(c.roll||0)+(bob?.016*cos(sim*1.964+s.seed):0));
 const rows=plans[k][l];
 const refined=typeof GaragePlus!=='undefined'?GaragePlus.aeroPlan(k,l,rows):null;
 for(let i=0;i<rows.length;i++){
    if(refined&&refined.remove[i])continue;
    const p=rows[i];if(damage>=p.loss)continue;
    const local=p.m.elements;
    const hit=damage>0&&local[12]>.06;
    const shade=hit?(damage===3?.409:damage===2?.658:.866):damage===3?.706:damage===2?.901:1;
    const lamp=p.t===7,fail=lamp&&hit&&damage>=2&&local[14]>.564;
    const color=fail?soot:lamp||shade===1?p.c:dim(p.c,shade);
    p.B.add(piece.multiplyMatrices(root,p.m),color,fail?4:p.t)
 }
 floatsFor(c,s,k,l,drive);
 if(k===1)boat(c,s,hp,l,drive,n);
 else if(k===2)rotor(c,s,hp,l,drive,n);
 else flight(c,s,hp,l,drive,n);
 if(refined)GaragePlus.aero(c,root,k,refined,s,hp,drive);
 scuffs(c,s,k,damage,l,drive,n);
 return true
}
return {draw,finish}
})();
function drawAero(c){return AeroBay.draw(c)}
// End Aerobay.
