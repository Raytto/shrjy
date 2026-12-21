// Independent long trip, one spawned car per run. No respawn, time jump,
// traffic filtering or repair. If the car is blocked, record the queue.
window.avenueFlow=(()=>{
 const dt=1/60,fmt=v=>round(v*100)/100,xyz=c=>[fmt(c.x),fmt(c.y),fmt(c.z)];
 const carId=new WeakMap(),ids=new Set(),walkers=new Set(),places=new Set(),talk=new Set();
 const routes=new WeakMap(),relays=[],streetPeople=new Set();
 const seconds=q=>Object.fromEntries(Object.entries(q).map(([k,v])=>[k,fmt(v/60)]));
 let c,dir,start,origin,hull,hp,clock,checks,first,jam,voice,seq=0,stop=null,stall=0,stay=0,prev=0;
 const count={cruise:0,lead:0,cross:0,signal:0},events=[],stops=[],losses=[],lights=[],lines=[];
 const sample={ticks:0,metres:0,static:0,wet:0,air:0,brake:0,rain:0,night:0,dy:0,dx:0,
   max:0,peak:0,queue:0,fovMin:180,fovMax:0,paints:0,updates:0};
 function secondsNow(){return fmt(sim-start)}
 function lens(){
   return {hour:fmt(inGameTime()),rain:fmt(BasinRain.power()),fov:fmt(camera.fov),
     yaw:fmt(ang(c.a,driveCam)*180/PI),pitch:fmt(player.p*180/PI),mode:modeCam}
 }
 function local(){
   return cars.filter(b=>b!==c&&!b.dead&&abs(b.y-c.y)<3&&abs(b.z-c.z)<105&&abs(b.x-c.x)<28)
     .map(b=>[carId.get(b),b.style,...xyz(b),fmt(b.sp),fmt(b.a),b.metroLane?.s.r.id??b.autoFlow?.l.road.id??null,
       b.metroLane?.s.netIndex??b.autoFlow?.l.netIndex??null,
       b.metroLane?fmt(b.metroLane.s.len-b.metroLane.u):b.autoFlow?.kind,
       b.metroLane?fmt(b.metroLane.idle):fmt(b.autoFlow?.wait||0)])
 }
 function halt(why){
   if(!jam)jam={why,t:secondsNow(),p:xyz(c),cars:local(),speed:fmt(c.sp),brake:fmt(pad.y),
     signal:fmt(sim%44),gate,paused,hudPause,guard:guard?.hp}
 }
 function init(direction,hour){
   tf.boot();guard.nextIn=null;mouseMode=false;clearButtons();
   dir=direction;origin=dir>0?-12735:16036;
   c=tf.enter(origin,dir,hour,2,0);setHour(hour,false);BasinRain.choose(0);
   start=sim;first=xyz(c);clock=performance.now();hull=prev=c.hull;hp=guard.hp;checks=CityLife.inspect().passes;
   display(dt);
   return {type:'start',dir,origin,first,clock:start,weather:BasinRain.mode(),hull,hp,...lens(),size:[W,H]}
 }
 const signals=new Set();
 let markTicks=0,markDistance=0,lastRide=null;
 function driver(v){
   const b=v.cab;
   if(!b)return {cab:false};
   return {cab:true,driver:v.n===b.driver,seated:!!v.n?.seated,live:cars.includes(b)&&!b.dead,
     owner:AutoFlow.owns(b)?'district':CDRoads.traffic.owns(b)?'city':null,
     tone:$('streetVoice').dataset.tone,heading:fmt(cos(c.a-b.a)),d:fmt(blip(b,c)),
     dy:fmt(b.y-c.y),v:fmt(b.sp),relative:fmt(b.sp-c.sp),vehicle:carId.get(b)}
 }
 function checkLight(oldZ,oldX){
   if(c.z>north-2&&c.z<coast+2&&c.y>=-1.28&&c.y<=2.6){
     for(const j of Junctions.tfGroups){
       if(j.local||j.service||signals.has(j)||abs(c.z-j.z)>72)continue;
       const stop=(x,z)=>-dir*((z-j.z)*j.co-(x-j.x)*j.si)-j.span*.5-9.47-c.def.d*.5;
       if(stop(oldX,oldZ)<0||stop(c.x,c.z)>0)continue;
       if(!j.faces.some(f=>f.ns&&f.dir===dir&&!f.isAux&&f.o&&!f.o.dead&&!f.o.falling))continue;
       lights.push({road:j.id,at:xyz(c),t:secondsNow(),phase:fmt(j.phase),
         light:['red','yellow','green'][j.green],speed:fmt(c.sp*3.6)});
       signals.add(j)
     }
   }
   for(const s of tf.lanes[dir>0?0:1]){
     if(!s.lights?.length)continue;
     for(const l of s.lights){
       if(l.dir!==1||l.prop?.dead||signals.has(l))continue;
       const z=s.a[1]+s.si*l.stop-dir*c.def.d*.5;
       if((z-oldZ)*dir<0||(z-c.z)*dir>0)continue;
       if(abs(c.x-s.a[0]-l.stop*s.co)>s.half+1||abs(c.y-s.y-s.dy*l.stop/s.len)>1.2)continue;
       const phase=(sim+l.shift)%44;
       lights.push({road:s.r.id,at:xyz(c),t:secondsNow(),phase:fmt(phase),
         light:phase<16?'green':phase<19?'yellow':'red',speed:fmt(c.sp*3.6)});
       signals.add(l)
     }
   }
 }
 function checkPeople(){
   const info=CityLife.inspect(),v=info.voice,el=$('streetVoice');
   if(v&&v.end>sim&&v!==voice&&!el.hidden&&+el.style.opacity>.05){
     voice=v;talk.add(v.text);
     lines.push({t:secondsNow(),z:fmt(c.z),text:v.text,k:v.k,edge:el.dataset.edge,...driver(v)})
   }
   for(const g of info.groups){
     if(g.gone||!g.people.length||blip(g,c)>36||places.has(g.key))continue;
     places.add(g.key);for(const p of g.people)streetPeople.add(p);
     events.push({t:secondsNow(),p:xyz(g),kind:g.kind,seen:projected(g.x,g.y+1,g.z).in})
   }
   let n=0;
   for(const b of cars){
     if(b===c||b.dead||abs(c.z-b.z)>90||abs(c.x-b.x)>65)continue;
     if(!carId.has(b))carId.set(b,++seq);
     const fleet=b.metroLane?'city':b.autoFlow?'district':'';
     if(fleet){
       n++;ids.add(carId.get(b));
       if(routes.has(b)&&routes.get(b)!==fleet)
         relays.push({id:carId.get(b),t:secondsNow(),at:xyz(b),to:fleet,speed:fmt(b.sp)});
       routes.set(b,fleet)
     }
   }
   for(const p of crowd)if(!p.dead&&!p.seated&&abs(c.y-p.y)<4&&hypot(c.z-p.z,c.x-p.x)<36)walkers.add(p);
   sample.peak=max(sample.peak,n);
   sample.queue=max(sample.queue,CDRoads.stats().queued);
   sample.fovMin=min(sample.fovMin,camera.fov);sample.fovMax=max(sample.fovMax,camera.fov)
 }
 function frame(draw){
   sample.updates++;
   if(draw){display(.2);sample.paints++}
   else{
     viewCamera(.2);daylight();
     CDRoads.update(camera.position.x,camera.position.z,camera.position.y);
     CDPlaces.update(camera.position.x,camera.position.z,camera.position.y);CityLife.paint()
   }
   checkPeople()
 }
 function tick(kph){
   const before=sim,z=c.z,x=c.x,q=tf.cruise(c,dir,kph);
   count[q.reason]++;sample.ticks++;
   if(pad.y>.04)sample.brake++;
   simulate(dt);
   if(vehicle!==c||c.dead||sim<=before||gate||paused||hudPause){halt('interrupted');return}
   checkLight(z,x);
   const p=tf.position(c.z,dir),speed=abs(c.sp);
   sample.metres+=hypot(c.x-x,c.z-z);
   sample.dx=max(sample.dx,abs(p.x-c.x));sample.dy=max(sample.dy,abs(p.y-c.y));
   sample.max=max(sample.max,speed*3.6);
   if(!c.grounded)sample.air++;
   if(carWater(c))sample.wet++;
   if(BasinRain.power()>.1)sample.rain++;
   if(inGameTime()<5||inGameTime()>21)sample.night++;
   if(c.hull<prev-.00001){
     losses.push({t:secondsNow(),p:xyz(c),amount:fmt(prev-c.hull),speed:fmt(c.sp*3.6),q,cars:local()});
   }
   prev=c.hull;
   if(speed<.28){
     sample.static++;stall++;
     if(!stop)stop={at:xyz(c),t:secondsNow(),reason:q.reason,gap:q.gap};
     if(stall>90*60)halt('standstill over 90 seconds')
   }else if(stop){
     if(stall>=24)stops.push({...stop,seconds:fmt(stall/60)});
     stop=null;stall=0
   }
   stay=(speed<1.3)?stay+1:0;
   if(stay>130*60)halt('queue over 130 seconds');
   if(abs(c.x-p.x)>4||abs(c.y-p.y)>2||c.sp< -1||sample.wet>15)halt('route divergence');
   if(sim-start>5800)halt('trip timeout');
 }
 function to(z,kph,panAngle=0,watch=false){
   if(jam)return null;
   while((z-c.z)*dir>1&&!jam){
     tick(kph);
     if(sample.ticks%12===0)frame(sample.ticks%72===0)
     // Yield to the host on a natural painted frame. The same physical
     // step and every original route mark are kept when we resume.
     if(watch&&!jam&&sample.ticks%72===0&&voice?.cab&&voice!==lastRide&&sim<voice.end){
       const el=$('streetVoice');
       if(!el.hidden&&el.dataset.tone==='ride'&&+el.style.opacity>.65&&CityLife.inspect().voice===voice){
         lastRide=voice;
         return {type:'ride',target:z,t:secondsNow(),at:xyz(c),text:voice.text,k:voice.k,
           distance:fmt(sample.metres),edge:el.dataset.edge,...driver(voice),...lens()}
       }
     }
   }
   if(watch&&!jam)return null;
   const n=markTicks,at=markDistance;markDistance=sample.metres;markTicks=sample.ticks;
   if(panAngle&&!jam)pan(panAngle*PI/180/.0028,-52,false,1);
   display(dt);sample.paints++;
   return {type:'mark',target:z,t:secondsNow(),elapsed:fmt((performance.now()-clock)/1000),at:xyz(c),
     distance:fmt(sample.metres),delta:fmt(sample.metres-at),ticks:sample.ticks-n,drive:seconds(count),
     speed:fmt(c.sp*3.6),loss:fmt(hull-c.hull),cars:ids.size,people:walkers.size,lines:lines.length,
     groups:events.length,stops:stops.length,lights:lights.length,standing:fmt(sample.static/60),...lens(),jam,
     camera:xyz(camera.position),gl:renderer.getContext().getError()}
 }
 function done(){
   if(stop)stops.push({...stop,seconds:fmt(stall/60)});
   const values=Object.fromEntries(Object.entries(sample).map(([k,v])=>[k,fmt(v)]));
   return {type:'summary',dir,start:first,end:xyz(c),seconds:secondsNow(),health:[hp,guard.hp],loss:fmt(hull-c.hull),
     ...values,drive:seconds(count),stationary:fmt(sample.static/60),cars:ids.size,people:walkers.size,
     groups:events.length,visible:events.filter(e=>e.seen).length,lines:lines.length,unique:talk.size,
     streetPeople:streetPeople.size,relays,
     checks:CityLife.inspect().passes-checks,stops,lights,linesLog:lines,nearby:events,losses,jam,
     gl:renderer.getContext().getError(),elapsed:fmt((performance.now()-clock)/1000),
     arrival:!jam&&vehicle===c&&abs(c.z-(dir>0?16036:-12735))<1.5}
 }
 return {init,to,done}
})();
