 // Driver-only street dressing. No crowd entry, seat reservation, timer or hit box.
 const DriverBeacon=(()=>{
   const frame=M(),amber=0xffac24,mint=0x33efad,ink=0x0b1c31,ivory=0xfff8dc;
   let stop=null,check=null;
   function reset(){stop=check=null}
   // Paint and icons use the non-shadow-casting effects batch.
   function mark(x,y,z,w,h,d,tint,roll=0){
     model(frame,x,y,z,w,h,d,tint,7,0,0,roll,drops)
   }
   function station(job,p,collect){
     const sa=sin(p.a),ca=cos(p.a),y=contactY(p.x,p.z,p.y);
     const front=contactY(p.x+sa*3,p.z-ca*3,y),back=contactY(p.x-sa*3,p.z+ca*3,y);
     const s={id:job.id,collect,x:p.x,y,z:p.z,a:p.a,pitch:atan2(clamp(front-back,-1.5,1.5),6)};
     if(!collect)return s;
     // A signpost or a hedge may occupy the nominal kerb. Look along the
     // same side of the street, keeping the car-length centre clear.
     for(const along of [0,1.22,-1.22,2.4,-2.4,3.56,-3.56])for(const side of [1.8,2.39,1.4]){
       const x=p.x+ca*side+sa*along,z=p.z+sa*side-ca*along,h=contactY(x,z,y);
       if(abs(h-y)>.62||obAt(x,h+.06,z,.39,1.84,.2))continue;
       const i=job.avatar|0;
       s.home={x,y:h,z};
       s.person={styleId:'rider:'+i,jobStyle:6,x,y:h,z,a:atan2(-ca,-sa),id:i,variant:i,palette:coats[i],skin:tones[i],
         hair:i===4?0x965b26:0x241d22,pants:0x26384a,step:0,tilt:0,speed:0,swim:false,wave:1};
       return s
     }
     return s
   }
   function hail(s,dt){
     const n=s.person,c=vehicle||player,d=blip(c,s);
     const data=vehicle&&rideInfo?.seat===0&&mine()?.data;
     const waiting=data&&!data.cab&&(data.people.indexOf(null,1)>0||data.id?.startsWith?.('solo-')&&DriverDesk.canCarry())&&d<=12&&abs(c.y-s.y)<=3.5&&abs(c.sp)<=1.6;
     let x=s.home.x,z=s.home.z;
     if(waiting){
       // Meet the nearer door, without showing a duplicate once seated.
       const ca=cos(c.a),sa=sin(c.a),side=((x-c.x)*ca+(z-c.z)*sa<0?-1:1)*(c.def.w*.5+.32);
       x=c.x+ca*side-sa*.41;z=c.z+sa*side+ca*.41
     }
     const dist=hypot(x-n.x,z-n.z),step=min(dt*2.38,dist);
     n.speed=0;
     if(step>0&&dist>.024){
       const u=n.x+(x-n.x)*step/dist,v=n.z+(z-n.z)*step/dist,h=contactY(u,v,n.y);
       if(abs(h-n.y)<.39&&!obAt(u,h+.06,v,.34,1.82,.21)){
         n.x=u;n.z=v;n.y=h;n.speed=2.38;n.step+=step*4.6
       }
     }
     const face=n.speed&&dist>step?atan2(x-n.x,z-n.z):atan2(c.x-n.x,c.z-n.z);
     if(s.arrived==null){s.arrived=sim;n.a=face}
     n.a+=ang(n.a,face)*(1-exp(-11*dt));
     n.wave=!waiting&&!n.speed&&(sim-s.arrived)%3.05<2.17?1:0;
     personMesh(n)
   }
   function bay(s){
     const tone=s.collect?amber:mint;
     trs(frame,s.x,s.y+.081,s.z,1,1,1,-s.a,s.pitch);
     for(let i=-1;i<=1;i+=2){
       for(let j=-1;j<=1;j+=2){
         mark(i*1.1,0,j*3.08,.89,.045,.145,tone);
         mark(i*1.475,0,j*2.56,.14,.046,.91,tone)
       }
       for(let k=-1;k<=1;k++){
         const w=.15+.10*sin(sim*4-k*1.53);
         mark(i*1.475,0,k*1.08,.095,.04,.36+w,tone)
       }
     }
   }
   // A waving figure, a chequered flag and a brief check are legible even
   // without colour. Keep the plaques facing the camera when looking back.
   function badge(p,kind,d,f=0){
     const scale=clamp(.8+d*.019,.94,2.1)*(1-f*f);
     const h=2.22+.84*scale+.088*sin(sim*3.7)+f*1.25;
     trs(frame,p.x,p.y+h,p.z,scale,scale,scale,atan2(camera.position.x-p.x,camera.position.z-p.z));
     const hue=kind===0?amber:mint;
     mark(0,0,0,.98,.98,.062,ink,PI/4);
     mark(0,0,.051,.89,.89,.051,hue,PI/4);
     if(kind===0){
       mark(-.074,.154,.119,.211,.211,.062,ink);
       mark(-.074,-.116,.119,.34,.24,.062,ink);
       mark(.145,-.031,.119,.20,.095,.059,ink,.48);
       mark(.238,.084,.119,.096,.192,.059,ink,-.17)
     }else if(kind===1){
       mark(-.19,-.034,.119,.067,.583,.065,ink);
       for(let i=0;i<3;i++)for(let j=0;j<2;j++)
         mark(-.079+i*.154,.026+j*.154,.119,.154,.154,.065,(i+j)%2?ivory:ink)
     }else{
       mark(-.154,-.064,.119,.32,.125,.068,ink,-.784);
       mark(.101,.039,.119,.613,.125,.07,ink,.784)
     }
   }
   function draw(job){
     if(!job){if(stop||check)reset();return}
     const collect=job.stage==='pickup',p=collect?job.from:job.to;
     if(stop&&(stop.id!==job.id||stop.collect!==collect)){
       check=stop.id===job.id&&stop.collect&&stop.person?{x:stop.person.x,y:stop.person.y,z:stop.person.z,at:sim,id:job.id}:null;
       stop=null
     }
     if(check){
       const t=(sim-check.at)/.65;
       if(t<0||t>=1||check.id!==job.id||collect)check=null;
       else if(blip(camera.position,check)<32&&drops.mesh.count<drops.cap-5)badge(check,2,12,t)
     }
     const d=blip(camera.position,p);
     if(d>140||abs(camera.position.y-p.y)>63)return;
     const s=stop||(stop=station(job,p,collect)),dt=clamp(sim-(s.last??sim),0,.08);
     s.last=sim;
     if(s.person&&d<78&&dyn.mesh.count<dyn.cap-64)hail(s,dt);
     if(drops.mesh.count<drops.cap-25){
       if(d<85)bay(s);
       badge(s.person||s,collect?0:1,d)
     }
   }
   return {draw,reset}
 })();
