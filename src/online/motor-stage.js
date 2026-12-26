 // A sealed inspection bay rendered using the regular instancing pools and
 // actual vehicle renderer. The preview has no street ID, driver or collision.
 const ServiceBay=(()=>{
   let stand=null,view=null,modelCar=null,drag=null,until=0,stamp='',yaw=-2.18,tilt=.237,zoom=1;
   const base=M(),local=M(),Y=500;
   // Framing presets are only selected on a tab change. A fitted part
   // must never undo the angle the player just chose by hand.
   let motion=null,focus=1;
   const views={
     paint:[-2.19,.238,1],stripe:[-2.29,.402,1],wing:[-.871,.262,1.04],
     rim:[-1.79,.124,1.07],rubber:[-1.995,.146,1.055],spring:[-1.61,.105,1.06],
     front:[-2.62,.108,1.08],rear:[-.57,.107,1.085],wide:[-1.994,.127,1.06],exhaust:[-.463,.075,1.095],
     engine:[-2.45,.293,1],brakes:[-1.77,.135,1.052],bias:[-1.57,.17,1.046],repair:[-2.16,.228,1]
   };
   function framePart(slot){
     if(!modelCar||drag||!views[slot])return;
     const [angle,pitch,factor]=views[slot];
     motion={at:performance.now(),yaw,tilt,focus,delta:ang(yaw,angle),pitch,factor};
     repaint()
   }
   function animate(now){
     if(!motion)return;
     const m=motion,t=clamp((now-m.at)/425),k=t*t*(3-2*t);
     yaw=m.yaw+m.delta*k;tilt=m.tilt+(m.pitch-m.tilt)*k;focus=m.focus+(m.factor-m.focus)*k;
     until=now+32;
     if(t>=1)motion=null
   }
   function hall(c){
     trs(base,0,Y,0,1,1,1);
     const box=(x,y,z,w,h,d,color,t=5,a=0,p=0,r=0)=>model(base,x,y,z,w,h,d,color,t,a,p,r);
     const drum=(x,y,z,w,h,d,color,r=0)=>model(base,x,y,z,w,h,d,color,5,0,0,r,wheel);
     const slab=0x505b65,deep=0x172638,steel=0x435568,silver=0xb2c0c3,night=0x0f1721,
       orange=0xf2a33c,red=0xb54030,aqua=0x3ca99e,light=0xe4fffb;
     // Floor, wall cladding, rolling door and fluorescent strip lights.
     box(0,-.168,0,32,.22,32,slab);
     for(let i=-9;i<=9;i++){
       box(i*1.53,-.056,0,.011,.004,30,steel);
       box(0,-.056,i*1.53,30,.004,.011,steel)
     }
     box(0,2.91,-5.88,26,6,.26,steel);
     box(0,1.04,-5.71,26,2.11,.128,deep);
     box(0,1.99,-5.63,26,.16,.04,orange);
     box(0,5.92,0,32,.18,32,night);
     for(let i=-4;i<=4;i++){
        const x=i*2.17;
        box(x,2.87,-5.55,.163,5.87,.21,deep);
        box(x,5.62,0,.144,.35,16,steel);
        if(i%2===0)box(x,5.4,.3,.15,.062,7,light,7);
        box(x,4.27,-5.36,1.57,.121,.145,light,7)
     }
     box(0,1.689,-5.37,4.14,3.41,.161,night);
     for(let i=0;i<18;i++)box(0,.108+i*.179,-5.22,3.991,.154,.18,i>=10&&i<12?0x308776:0x364558);
     box(0,3.32,-5.16,4.51,.264,.425,deep);
     box(0,3.269,-4.93,3.896,.071,.037,light,7);
     for(let i=0;i<3;i++)box(-.268+.295*i,2.44,-5.104,.19,.583,.046,i===2?orange:light,7,0,0,-.452);
     for(let k of [-1,1]){
        box(k*8.12,2.91,.32,.24,6.13,13.8,deep);
        box(k*8,1.94,.32,.044,.21,13.8,orange);
        // Lift columns with ratchet notches and hazard feet.
        const x=k*3.344;
        box(x,1.936,-2.26,.328,4,.361,deep);
        box(x,1.72,-2.08,.201,3.42,.102,0x647989);
        box(x,2.53,-2.02,.092,1.572,.021,light,7);
        box(x,.141,-2.26,.674,.363,.722,night);
        box(x,.583,-2.26,.365,.769,.397,orange);
        for(let i=0;i<3;i++)box(x,.36+.218*i,-2.05,.353,.105,.019,deep,5,0,0,-.22);
        box(x,3.89,-2.26,.612,.136,.651,orange);
        for(let j=0;j<3;j++)box(k*5.67,4.95,-3+j*3.02,4.25,.098,.107,light,7);
        // Five drawers, steel rails, work lights and a peg board.
        const u=k*4.09;
        box(u,.53,-4.85,2.93,1.16,.93,night);
        box(u,1.166,-4.829,3.07,.112,1,silver);
        for(let j=0;j<5;j++)for(let dir of [-1,1]){
          box(u+.703*dir,.146+j*.207,-4.357,1.36,.187,.078,k===1?red:0x326c77);
          box(u+.703*dir,.206+j*.207,-4.307,.886,.027,.042,silver)
        }
        box(u,2.132,-5.39,2.864,1.681,.153,0x192b37);
        box(u,2.98,-5.247,3.02,.243,.36,deep);
        box(u,2.87,-5.04,2.84,.048,.083,light,7);
        for(let j=0;j<9;j++){
           const x=u-1.141+.277*j;
           if(k===1){
              const h=.219+j*.061;
              box(x,2.47-h*.5,-5.272,.058,h,.071,silver);
              box(x,2.452,-5.257,.114,.086,.081,steel);
              box(x,2.5-h,-5.249,.082,.174,.092,j%2?orange:red)
           }else for(let a=0;a<2;a++){
              const color=[0xf2e8cb,red,orange,aqua,0x245c94,0xa96e97,deep,slab,0x92ad59][j];
              drum(x,1.41+.661*a,-5.05,.205,.287,.205,color);
              drum(x,1.57+.661*a,-5.05,.209,.053,.209,silver)
           }
        }
        if(k<0)box(u,1.899,-5.041,2.804,.067,.506,steel);
        for(let j=0;j<5;j++){
           drum(k*4.653,.093+j*.247,-2.076,.939,.238,.939,night);
           drum(k*4.653,.119+j*.247,-2.076,.954,.036,.954,steel)
        }
        for(let i=0;i<7;i++){
           const x=k*(3.86+.404*i);
           box(x,-.048,.942,.208,.012,.867,orange,5,-k*.516)
        }
     }
     // Low octagonal turntable with an inlaid ring and contact shadow.
     const dia=c.def.bike?3.57:max(5.85,c.def.d+.68);
     drum(0,-.036,0,dia,.046,dia,deep);
     drum(0,-.018,0,dia-.086,.02,dia-.086,orange);
     drum(0,-.011,0,dia-.17,.022,dia-.17,0x636f79);
     for(let i=0;i<36;i++){
       const a=TAU*i/36,r=dia*.423;
       box(sin(a)*r,.002,cos(a)*r,.093,.004,.024,i%3?deep:light,5,a)
     }
     trs(local,0,Y,0,1,1,1,-c.a);
     for(let j=0;j<3;j++){
        model(local,0,.005+j*.002,0,c.def.w*(1.298-j*.185),.003,c.def.d*(1.04-j*.121),[0x495561,0x344051,0x233142][j],5,0,0,0,wheel)
     }
     for(const k of [-1,1])for(const side of c.def.bike?[0]:[-1,1]){
        model(local,side*c.def.track*.5,.008,k*c.def.axle*.5,c.def.tyre*1.55,.005,c.def.r*1.122,night,5,0,0,0,wheel)
     }
   }
   function repaint(){until=performance.now()+220}
   function turn(dp){motion=null;yaw+=dp;repaint()}
   function magnify(){zoom=zoom>1?1:1.34;repaint();return zoom}
   function make(el,m){
     stand=el;stamp='';drag=motion=null;focus=1;yaw=(m.style>=15&&m.style<=21)||(m.style>=40&&m.style<=44)?-1.924:-2.172;tilt=.243;zoom=1;
     modelCar=buildCar(0,0,yaw,m.color,m.style);
     modelCar.y=Y;modelCar.shopPreview=true;
     view=new T.PerspectiveCamera(36,1,.056,36);
     el.onpointerdown=e=>{
        if(e.target.closest('button')||drag||e.button!==0)return;
        motion=null;drag={x:e.clientX,y:e.clientY,id:e.pointerId};el.setPointerCapture(e.pointerId)
     };
     el.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        yaw+=(e.clientX-drag.x)*5.5/max(220,el.clientWidth);
        tilt=clamp(tilt+(e.clientY-drag.y)*.003,.087,.572);
        drag.x=e.clientX;drag.y=e.clientY;repaint()
     };
     el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null}
   }
   function fit(mods,color,hp){
     Tyres.mount(modelCar,mods);modelCar.color=color;modelCar.hull=modelCar.hullMax*hp/100;repaint()
   }
   function paint(){
     const c=modelCar;
     if(!c||!stand?.isConnected||document.hidden)return;
     const rect=stand.getBoundingClientRect(),w=rect.width,h=rect.height;
     if(!W||!H||!w||!h)return;
     const key=[W,H,w,h,rect.x,rect.y,canvas.width,canvas.height].join('/');
     const now=performance.now();animate(now);
     if(stamp===key&&now>until)return;
     stamp=key;
     const f=c.def,length=max(f.d,f.bike?2.11:4.23),radius=length*1.53;
     const fit=max(length*1.382*h/w,f.h*1.65+length*.31)/(zoom*focus);
     view.fov=2*Math.atan(fit*H/(2*radius*h))*180/PI;
     view.position.set(0,Y+f.h*.486+sin(tilt)*radius,cos(tilt)*radius);
     view.lookAt(0,Y+f.h*.474,0);
     view.setViewOffset(W,H,(W-w)*.5-rect.x,(H-h)*.5-rect.y,W,H);
     view.updateMatrixWorld();
     const eye=camera.position.clone(),sun=sunlight.clone(),shown=new Set(),hidden=[];
     const old=['eye','cycle','solar','shower','fire','blue'].map(id=>[uniforms[id].value,uniforms[id].value.clone()]);
     const wet=uniforms.mirrorOn.value;
     try{
        camera.position.copy(view.position);uniforms.eye.value.copy(view.position);
        uniforms.mirrorOn.value=0;
        uniforms.cycle.value.set(1,0,0,0);uniforms.shower.value.set(0,0,0,0);
        uniforms.fire.value.set(0,0,0,0);uniforms.blue.value.set(0,0,0,0);
        sunlight.set(-.346,.742,.564).normalize();uniforms.solar.value.copy(sunlight);
        for(const b of moving)b.mesh.count=0;
        c.a=yaw;hall(c);carMesh(c);
        for(const b of moving)if(b.mesh.count){b.flush();shown.add(b.mesh)}
        for(const mesh of scene.children)if(mesh.visible&&!shown.has(mesh)){mesh.visible=false;hidden.push(mesh)}
        // Match the street's render target. Switching to the default canvas
        // compiles duplicate material variants synchronously on some GPUs.
        presentSize();renderer.info.reset();fineEdges.begin(antiAliasLevel());
        renderer.clear();renderer.render(scene,view);fineEdges.apply();frame++
     }finally{
        camera.position.copy(eye);sunlight.copy(sun);uniforms.mirrorOn.value=wet;
        for(const [value,before] of old)value.copy(before);
        for(const mesh of hidden)mesh.visible=true
     }
   }
   function dispose(){
     stand=drag=view=modelCar=motion=null;
     shadowDirty=reflectDirty=true;pauseFrameDirty=true
   }
   return {make,fit,paint,turn,magnify,framePart,dispose}
 })();
