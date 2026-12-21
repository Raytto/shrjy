 // The cockpit and detailed exterior sample the same phase. Paused simulation
 // time cannot advance the blades. Parked cars stay still without a driver.
 const blades=new WeakMap(),atRest={phase:0,angle:0,trail:0};
 function wiper(c,rain){
    const id=c.rig?16+c.support:c.style;
    if(id===11)return atRest;
    const active=rain>.058&&(c===vehicle||c.driver||c.bot||c.response||abs(c.sp)>.43);
    let r=blades.get(c);
    if(!r&&!active)return atRest;
    const dt=r?sim-r.last:1e4;
    if(!r||dt<0||dt>.711){
       if(!active)return atRest;
       r={phase:0,angle:0,trail:0,last:sim,rate:1,park:c===vehicle?.331:.163+id*.0425};
       blades.set(c,r)
    }else if(dt>0){
       r.last=sim;
       if(!r.phase&&active){
          r.park-=dt;
          if(r.park<=0){r.phase=.001;r.rate=1/(1.477-.687*rain-.169*clamp(abs(c.sp)*.031))}
       }
       if(r.phase>0){
          r.phase+=dt*r.rate;
          if(r.phase>=1){
             r.phase=0;r.park=.093+4.2*pow(1-clamp(rain*1.17),2.21)
          }
       }
       r.angle=(.5-.5*cos(TAU*r.phase))*(id===8||id===9||id===11||id===14||id===18?1.528:1.469);
       r.trail=max(r.angle/1.46,r.trail-dt*(.723+.646*rain))
    }
    return r
 }
 // Separate optical layer, behind the dashboard but in front of the road. Each bead
 // lives in pane coordinates until gravity, airflow, evaporation or a blade removes it.
 // No scene copy or full-screen postprocess. The two blades share the bead draw.
 const pane=(()=>{
    const capacity=1432,N=1320,stride=7;
    const field=new Float32Array(N*stride),range=new Float32Array(12);
    let mesh,layout,attrs,blend=0,phase=0,pos=0,frames=0,
        count=0,active=0,seedWet=31479,oldAspect=0;
    const lens={value:new T.Vector4(1,1,1,1)};
    function rng(){seedWet=(Math.imul(seedWet,1664525)+1013904223)>>>0;return seedWet/4294967296}
    function prepare(){
       if(mesh)return;
       const geo=new T.PlaneGeometry(1,1);
       layout=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
       attrs=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
       for(let b of [layout,attrs])b.setUsage(T.DynamicDrawUsage);
       geo.setAttribute('shape',layout);geo.setAttribute('film',attrs);
       const mat=new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,
         uniforms:{lens,tone:sun},vertexShader:`
           attribute vec4 shape,film;
           uniform vec4 lens;
           varying vec2 tile;
           varying vec4 bead;
           void main(){
              tile=position.xy*2.;
              vec2 axis=shape.zw;
              vec2 normalDir=normalize(vec2(axis.y,-axis.x));
              vec2 p=shape.xy+axis*tile.y+normalDir*(tile.x*film.x);
              gl_Position=projectionMatrix*viewMatrix*vec4(p*lens.x,lens.y,1.);
              bead=film;
           }`,
         fragmentShader:`
           varying vec2 tile;
           varying vec4 bead;
           uniform vec4 lens,tone;
           void main(){
              float day=tone.x;
              float alpha=bead.y;
              vec3 dye;
              if(bead.z<.5){
                 // Dark refracting upper rim and inverted sky highlight, fading into a
                 // narrow tail. Only bead-sized quads are shaded, never empty glass.
                 vec2 q=vec2(tile.x,(tile.y+1.)*bead.w-1.);
                 float r=length(q*vec2(1.+.082*q.y,.958));
                 float spec=1.-smoothstep(.103,.341,length(q-vec2(-.31,.389)));
                 float lower=smoothstep(-.23,.5,-q.y);
                 float rim=smoothstep(.413,.936,r);
                 float cover=1.-smoothstep(.779,1.068,r);
                 float tail=(1.-smoothstep(.05,.209,abs(q.x)))*smoothstep(.69,1.,q.y)*(1.-tile.y)*.394;
                 dye=mix(vec3(.067,.137,.235),vec3(.724,.866,.953),lower);
                 dye+=vec3(.37,.31,.23)*spec+vec3(.137,.181,.226)*rim*lower;
                 dye=mix(dye,vec3(.69,.855,.92),clamp(tail*1.6,0.,1.));
                 dye*=mix(vec3(.662,.795,.945),vec3(1.),day);
                 alpha*=min(.953,cover*(.227+.396*rim+.189*lower+.721*spec)+tail);
              }else if(bead.z<1.5){
                 float edge=smoothstep(.56,.89,abs(tile.x));
                 dye=mix(vec3(.045,.078,.119),vec3(.169,.219,.266),.23+.77*day);
                 dye=mix(dye,vec3(.043,.064,.091),edge);
                 dye+=vec3(.164,.208,.236)*(1.-smoothstep(.09,.241,abs(tile.x+.33)))*(.37+.63*day);
              }else if(bead.z<2.5){
                 dye=vec3(.054,.086,.124)*(.64+.36*day);
              }else if(bead.z<3.5){
                 float r=length(tile);
                 float rim=smoothstep(.63,.78,r)-smoothstep(.78,.939,r);
                 dye=mix(vec3(.082,.131,.181),vec3(.341,.418,.481),rim)*(.54+.46*day);
                 alpha*=1.-smoothstep(.869,1.,r);
              }else{
                 dye=mix(vec3(.311,.571,.747),vec3(.732,.921,1.),day);
                 alpha*=(1.-abs(tile.x))*(1.-abs(tile.y));
              }
              float blink=tone.w*.17;
              dye+=vec3(max(blink,0.),.019,max(-blink,0.));
              gl_FragColor=vec4(dye,alpha);
           }`
       });
       mesh=new T.InstancedMesh(geo,mat,capacity);
       mesh.count=0;mesh.frustumCulled=false;mesh.renderOrder=1;
       cab.add(mesh)
    }
    function mark(x,y,u,w,r,alpha,kind,stretch=1){
       layout.setXYZW(count,x,y,u,w);
       attrs.setXYZW(count,r,alpha,kind,stretch);count++
    }
    function line(x,y,u,w,r,alpha,kind){
       mark((x+u)*.5,(y+w)*.5,(u-x)*.5,(w-y)*.5,r,alpha,kind)
    }
    function rotor(x,y,a,b,i){
       const s=sin(a),c=cos(a),q=sin(b),r=cos(b),sign=i===0?1:-1;
       const j=i*6;
       range[j]=x;range[j+1]=y;range[j+2]=c*sign;range[j+3]=s;
       range[j+4]=r*sign;range[j+5]=q
    }
    function sweep(j,R,fade){
       const x=range[j],y=range[j+1],u=range[j+4],w=range[j+5],k=j===0?1:-1;
       const a=x+R*u*.16,b=y+R*w*.16,g=x+R*u,h=y+R*w;
       const p=x+R*u*.569,q=y+R*w*.569;
       const J=clamp(R/606,.55,1.21),mx=x+R*u*.229+w*19*J*k,my=y+R*w*.229-u*19*J*k;
       line(a,b,g,h,5.4*J,fade,2);
       line(a+w*3*J*k,b-u*3*J*k,g+w*3*J*k,h-u*3*J*k,2.61*J,fade*.88,1);
       line(a+w*8*k,b-u*8*k,g+w*8*k,h-u*8*k,4*J,fade*.483,4);
       line(x,y,mx,my,7.1*J,fade,1);
       line(mx,my,p,q,5.3*J,fade,1);
       mark(p,q,0,10.5*J,10.5*J,fade,3);
       mark(mx,my,0,7.7*J,7.7*J,fade,3);
       for(let k of sides){
          line(p,q,p+k*u*R*.24,q+k*w*R*.24,3.1*J,.947*fade,1);
          const X=p+k*u*R*.179,Y=q+k*w*R*.179;
          mark(X,Y,0,5.5*J,5.5*J,fade,3)
       }
    }
    function reset(){
       field.fill(0);count=active=0;blend=phase=pos=0;frames=0;
       oldAspect=A;seedWet=53681+id*907;
       if(mesh)mesh.visible=false
    }
    function draw(c,t,renew){
       const rain=typeof rainPower==='function'?clamp(+rainPower()||0):0;
       if(two){if(mesh&&mesh.visible)reset();oldAspect=0;return}
       if(renew||abs(A-oldAspect)>27.5)reset();
       if(renew)t=0;
       t=clamp(t,0,.121);
       if(!rain&&blend<=.002&&phase===0){
          if(mesh&&mesh.visible)reset();
          return
       }
       if(!mesh)prepare();
       mesh.visible=true;count=0;frames++;
       blend=frames===1?rain:damp(blend,rain,rain>blend?4.873:1.643,t);
       const speed=clamp(v*.031);
       const windshield=!(marine||id===11||id===19);
       const fast=kind===4||id===14||id===18||kind===5;
       const idle=.041,offset=clamp(.073*A,33,55);
       const pivot=B+2-(Tall?10:0),R=clamp(A-offset*.81,544,fast?641:609);
       const last=pos;
       const fade=.966-.063*speed;
       if(windshield){
          const arm=wiper(c,rain);phase=arm.phase;pos=arm.angle;
          for(let j=0;j<2;j++){
             const k=j===0?1:-1;
             rotor(k*offset,pivot,idle+last,idle+pos,j)
          }
       }
       const top=marine?-45:488,bottom=marine?B-37:B-56;
       const density=clamp((A/888)*(.13+.87*blend)*(marine?.35:air?.692:1),.032,1.3);
       const n=min(N,floor(921*density));
       const newBirth=frames===1||active===0;
       if(n<active)field.fill(0,n*stride,active*stride);
       active=n;
       const V=1-.67*speed*(air?.89:1);
       const swept=windshield&&fade>.043&&abs(pos-last)>.00012,lo=R*R*.026,hi=R*R*1.022;
       const amount=(.651+.305*blend);
       outer:for(let j=0;j<n*stride;j+=stride){
          let age=field[j+3]+t;
          if(age<0){field[j+3]=age;continue}
          if(age>=field[j+4]){
              if(!rain||rng()>.66+.34*rain){
                 field[j+3]=-.047-rng()*.234;continue
              }
              field[j]=(rng()*2-1)*A;
              field[j+1]=bottom+rng()*(top-bottom);
              field[j+2]=(.94+pow(rng(),2.47)*4.68)*clamp(A*.0013,.66,1.185);
              field[j+4]=(.83+rng()*4.486)*(.88+.33*V);
              field[j+5]=rng()*.43+.102;
              field[j+6]=rng()*2-1;
              age=newBirth?field[j+4]*rng()*.73:.002
          }
          field[j+3]=age;
          const f=age/field[j+4],r=field[j+2],s=field[j+6];
          const slide=clamp((f-field[j+5])*4);
          const drift=(.58+r*r*.147)*(1+slide*slide*23)*(1+speed*.96);
          const slope=clamp(field[j]/A,-1,1)*speed*(air?1.4:.684)+spin*.279+s*.102;
          const rise=air||marine?speed*1.72-1:speed*.724-1;
          const x=field[j]+=slope*t*drift;
          const y=field[j+1]+=rise*t*drift;
          if(abs(x)>A+7||y>top||y<bottom){
             field[j+4]=0;continue
          }
          if(swept){
             const g=x<0?6:0;
             const a=x-range[g],b=y-range[g+1],d=a*a+b*b;
             if(d>lo&&d<hi&&b>=-2){
                const h=a*range[g+3]-b*range[g+2],H=a*range[g+5]-b*range[g+4];
                if(h*H<0||abs(H)<5.8+r){
                   field[j+4]=0;field[j+3]=-.139-rng()*(2.147-1.511*rain);
                   continue outer
                }
             }
          }
          if(marine&&y>-31-124*clamp((abs(x)/A-.49)*2.02))continue;
          const central=clamp((x*x+y*y-31*31)/25026);
          const alpha=amount*central*min(1,age*8.1,(1-f)*5.432)*clamp((blend+.018)*6.14);
          if(alpha<.025)continue;
          const width=r*(.752+.39*f);
          const tail=clamp((drift-3)*.089,0,7.2);
          const len=1+tail,dy=rise>0?-1:1;
          mark(x-slope*width*tail,y+dy*width*tail,-slope*width*len,dy*width*len,width,alpha,0,len);
       }
       if(windshield&&fade>.01){
          sweep(0,R,fade);sweep(6,R,fade)
       }
       mesh.count=count;
       lens.value.set(1+171/cabF,-171,blend,speed);
       for(let b of [attrs,layout]){
          b.clearUpdateRanges();if(count)b.addUpdateRange(0,count*4);b.needsUpdate=true
       }
    }
    return {draw,prepare}
 })();
