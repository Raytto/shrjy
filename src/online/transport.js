 // A bystander's re-creation of a completed evacuation. This never becomes a
 // target, claims a seat, creates a citizen, or writes back to the room.
 const transport=(()=>{
   const scenes=[],seen=new Map(),bed=M();
   const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
   function approach(m,y){
     // Prefer a long, level road with clearance at both sides. The rear
     // doors point towards the patient, leaving room for the stretcher.
     let best=null;
     const vx=camera.position.x-m.x,vz=camera.position.z-m.z,dist=max(.01,hypot(vx,vz));
     for(let i=0;i<16;i++){
       const a=i*PI/8,u=sin(a),v=-cos(a);
       let reach=0,road=0,ground=y;
       for(let d=2;d<=38;d+=2){
         const x=m.x+u*d,z=m.z+v*d,h=floorAt(x,ground+.12,z);
         if(!Number.isFinite(h)||abs(h-ground)>.53||overWater(x,z)&&h<.05||obAt(x,h+.04,z,1.17,2.76,.26))break;
         if(CDRoads.onRoad(x,z,h))road++;
         ground=h;reach=d
       }
       if(reach<9)continue;
       // Keep the camera and the line of sight to the patient clear.
       const toward=(vx*u+vz*v)/dist;
       const score=min(reach,26)+min(10,road)*1.2-abs(ang(a,m.a))*.28-
         max(0,toward-.22)*96-abs(toward)*4;
       if(!best||score>best.score)best={a,u,v,score,run:min(27,reach-8)}
     }
     return best
   }
   function begin(m){
     if(!me||m.id===me.id||m.at<=(seen.get(m.id)||0)||![m.x,m.y,m.z,m.a,m.at].every(Number.isFinite))return;
     const p=peers.get(m.id);
     if(p&&p.slot!==m.slot||p?.warp>m.shift)return;
     seen.set(m.id,m.at);if(seen.size>64)seen.delete(seen.keys().next().value);
     if(p){p.hp=0;p.label.hidden=true;p.quick=0;p.frames.length=0;p.skip=true}
     const y=floorAt(m.x,m.y+.22,m.z),path=approach(m,y);
     const {a,u,v,run}=path||{a:m.a,u:sin(m.a),v:-cos(m.a),run:0};
     const car=path&&buildCar(m.x,m.z,a,0xf5f4ed,13);
     if(car)car.siren=true;
     const body={...streetLook(p||m),outfit:p?.outfit,x:m.x,y,z:m.z,a:PI-m.a,p:0,step:0,speed:0,tilt:0,down:1,streetPeer:true};
     const crew=[-1,1].map(q=>({id:88+q,jobStyle:9,variant:0,x:0,y,z:0,a:0,step:0,speed:0,tilt:0,palette:0xf0f7ff,
       pants:0x206088,hair:0x15989e,skin:0xf2b482}));
     scenes.push({x:m.x,y,z:m.z,from:body.a,body,crew,car,a,u,v,run,start:performance.now()});
     if(scenes.length>8)scenes.shift()
   }
   function render(s,t){
     const {x,y,z,body,crew,car,a,u,v,run}=s;
     const arrive=clamp((t-.36)/2.2),leave=clamp((t-5.15)/2.3);
     if(car&&t>=.36){
       const d=5.25+run*((1-arrive)**2+leave**2);
       car.x=x+u*d;car.z=z+v*d;car.y=floorAt(car.x,y+.24,car.z);
       car.tyrePhase=-d/car.def.r;car.sp=run*(leave-(1-arrive))*.9;car.brake=+(!leave&&arrive>.64);
       const dx=camera.position.x-car.x,dz=camera.position.z-car.z;
       if(abs(dx*u+dz*v)>3.35||abs(dx*v-dz*u)>1.47||abs(camera.position.y-car.y)>3.6)carMesh(car)
     }
     if(t>=5.06)return;
     const collapse=ease(t/.43),lift=ease((t-3.38)/.55),carry=ease((t-3.93)/1.1);
     const d=carry*3.38,px=x+u*d,pz=z+v*d;
     if(t>=2.46){
       const away=1-ease((t-2.46)/.93),travel=2.1*away+d;
       for(let i=0;i<2;i++){
         const c=crew[i],side=(i?1:-1)*(.87-.43*max(away,carry));
         c.x=x+travel*u-v*side;c.z=z+travel*v+u*side;
         c.y=y;c.a=-a+PI*ease((t-3.29)/.62);c.step=t*12;c.speed=away||carry?2.5:0;
         c.tilt=-.2*sin(lift*PI);personMesh(c)
       }
     }
     if(lift>0){
       const frame=trs(bed,px,y+.05+lift*.67,pz,1,1,1,-a);
       model(frame,0,0,0,.89,.086,2.09,0xe8f8f3);
       for(const q of [-1,1]){
         model(frame,q*.45,0,0,.056,.12,2.23,0xff8b30);
         model(frame,0,.05,q*.56,.81,.023,.106,0x218f9f)
       }
     }
     body.x=px;body.z=pz;body.y=y+lift*.80;
     body.tilt=collapse;body.hitFlash=t<.105;
     body.a=s.from+ang(s.from,-a)*lift;
     personMesh(body)
   }
   function draw(now){
     for(let i=scenes.length-1;i>=0;i--){
       const s=scenes[i],age=(now-s.start)/1000;
       if(age>7.45){scenes.splice(i,1);continue}
       if(hypot(s.x-camera.position.x,s.z-camera.position.z)<132)render(s,age)
     }
   }
   return {begin,draw,reset(){scenes.length=0;seen.clear()}}
 })();
