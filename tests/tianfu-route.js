// Local game closure for tests/tianfu-drive.mjs. Full-length runs share
// the 60 Hz steering, wheel contact and damage model with playable cars.
// Film takes also run normal simulation, street traffic, UI and cockpit.
window.tf=(()=>{
 capturing=true;soundOn=false;
 const R=CDRoads,P=CDPlaces,dt=1/60,coord=n=>round(n*100)/100;
 const northEnd=-12735,southEnd=16036;
 const plots=P.marks.filter(m=>m.id>=1650&&m.id<=1667);
 const test=(ok,msg)=>{if(!ok)throw Error(msg)};
 const find=(i)=>plots.find(m=>m.id===i);
 const lanes=[[],[]];
 for(const s of R.axes){
   if(!s.r.oneway||s.r.link||abs(s.si)<.68||
     !/^(天府大道北段|天府大道南[一二]?段|人民南路[一二三四]段(?: - Renminnanlu 4 Duan)?)$/.test(s.r.name))continue;
   lanes[s.si>0?0:1].push(s)
 }
 for(const lane of lanes)lane.sort((s,t)=>min(s.a[1],s.b[1])-min(t.a[1],t.b[1]));
 const fu=RoadReal.bridges.find(q=>q.id==='tianfu');
 function position(z,dir){
   z=clamp(z,northEnd,southEnd);
   if(z>=-4880&&z<1880){
     const x=RoadReal.avenueX(z)-dir*11.49;
     const under=tunnelLevel(x,z);
     const y=under??(fu&&z>=fu.pts[0][1]&&z<=fu.pts.at(-1)[1]?deckBrowser(x,z,8)??0:0);
     return {x,y,z,road:under!=null?'underpass':'park'}
   }
   const q=lanes[dir>0?0:1];
   let l=0,r=q.length;
   while(l+1<r){const m=(l+r)>>1;if(min(q[m].a[1],q[m].b[1])<=z)l=m;else r=m}
   const s=q[l];
   test(z>=min(s.a[1],s.b[1])-.02&&z<=max(s.a[1],s.b[1])+.02,'uncovered road '+[dir,z,s.r.id]);
   const u=(z-s.a[1])/s.si;
   const lane=o=>o.r.lanes%2===0?clamp((o.half-.29)/o.r.lanes,1.32,1.94):0;
   let offset=lane(s);
   // A lane is added or dropped at the ramp ends. Ease towards the
   // new lane over 44 m, even if the approach has several short ways.
   for(const side of [-1,1]){
     for(let k=l+side;q[k];k+=side){
       const m=q[k],edge=side<0?max(m.a[1],m.b[1]):min(m.a[1],m.b[1]);
       const d=abs(edge-z);
       if(d>22)break;
       if(lane(m)!==lane(s)){
         offset+=(lane(m)-lane(s))*(1-d/22)*.5;
         break
       }
     }
   }
   const x=s.a[0]+u*s.co-dir*offset;
   return {x,y:s.y+s.dy*u/s.len,z,road:s.r.id}
 }
 function pose(z,dir){
   const p=position(z,dir);
   const a=position(z-dir*6,dir),b=position(z+dir*6,dir);
   return {...p,a:atan2(b.x-a.x,a.z-b.z)}
 }
 function boot(){
   test(guard&&R.active,'game not ready');
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1550;
   test(!gate&&$('sheet').hidden,'startup menu left open');
   paused=hudPause=false;mutedUI=false;
   setHour(15.2,true);BasinRain.choose(1);adjustBudget(3,'avenue audit',true);syncUI();
   return {mode:'boot',segments:R.segments.length,marks:plots.length,frontages:P.frontages.size,
     posts:lanes.map(q=>q.length),size:[canvas.width,canvas.height],gl:renderer.getContext().getError()}
 }
 function flush(x,z,y){
   for(let j=0;j<90;j++){
     R.update(x,z,y);
     if(!R.stats().queued)break
   }
   P.update(x,z,y)
 }
 function unseat(){
   const c=vehicle;
   if(c){
     c.dead=true;vehicle=null;
     const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)
   }
   modeCam=0;pad.x=pad.y=0
 }
 function enter(z,dir,time=15.5,n=2,v=0){
   unseat();
   const p=pose(z,dir);
   setHour(time,true);flush(p.x,z,p.y+2);
   Object.assign(player,p,{fly:false,swim:false,ground:true,p:-.119});
   const c=vehicle=addCar(p.x,z,p.a,0xbe3423,n,false,false);
   c.y=p.y;c.sp=v;c.grounded=true;driveCam=p.a;modeCam=1;
   Tyres.reset(c);
   for(const w of c.wheels)w.omega=v/c.def.r;
   lookFree=1;syncUI();return c
 }
 function steer(c,dir,kph){
   const v=abs(c.sp),f=c.def,lead=clamp(3.7+v*.5,6,33);
   const target=position(c.z+dir*lead,dir),angle=atan2(target.x-c.x,c.z-target.z)-c.a;
   const rate=clamp(2.082-.031*v,.91,2.096)*f.steer;
   const lock=min(.624,atan2(rate*f.axle,max(5.9,v))+.043*clamp(v/13),
     atan2(f.axle*f.mu*10.3*(1+f.aero*(v/60)**2),max(5,v*v))+.101);
   pad.x=clamp(2.48*f.axle*sin(angle)/(lead*lock),-1,1);
   pad.y=-clamp(.1+(kph/3.6-v)*.29,-1,1)
 }
 // Optional test driver for ordinary traffic. Keep the same path and
 // steering as drive(). Read the streamed lights and other cars, issue
 // only stick/pedal input. Report bumper gap in metres and speed in km/h.
 function cruise(c,dir,kph=51){
   const v=max(0,c.sp),front=c.def.d*.5,range=max(62,17+v*.55+v*v/4.6);
   let limit=max(0,kph/3.6),reason='cruise',gap=null;
   function yieldAt(why,d,lead=0,margin=1.2){
     // Keep a moving headway and a separate standstill gap. The square
     // root limits approach deceleration, the linear term stops creep.
     const left=max(0,d-margin),safe=min(sqrt(lead*lead+5.4*left),
       max(0,lead+.72*(left-min(v,lead)*1.05)));
     if(safe<limit){limit=safe;gap=d;reason=why}
   }
   const clock=((Online.active?Online.serverNow*.001:sim)%44+44)%44;
   // The detailed inner district uses its own 41-second signal heads,
   // protected turns, stop bars and tunnel exclusions.
   if(c.z> -5050&&c.z<2050){
     const d=RoadReal.signal?.(c,dt);
     if(d<range)yieldAt('signal',d)
   }
   for(const s of lanes[dir>0?0:1]){
     if(!s.lights?.length)continue;
     for(const l of s.lights){
       if(l.dir!==1||l.prop?.dead)continue;
       const z=s.a[1]+l.stop*s.si,d=(z-c.z)*dir-front;
       if(d<-.25||d>range)continue;
       const p=position(z,dir);
       if(abs(p.y-s.y-s.dy*l.stop/s.len)>1.2||abs(p.x-s.a[0]-l.stop*s.co)>s.half+.8)continue;
       const phase=(clock+l.shift)%44;
       if(phase<16&&(phase<13||phase+d/max(2,v)<18.8))continue;
       if(phase<19&&d<v*.33+v*v/12.6)continue;
       yieldAt('signal',d)
     }
   }
   for(const b of cars){
     if(b===c||b.dead||b.cupDone||b.cupBot&&!race?.course||!b.def)continue;
     const dz=dir*(b.z-c.z);
     if(dz<=0||dz>range+8||abs(b.x-c.x)>range)continue;
     const p=pose(b.z,dir),f=b.def;
     if(p.y>b.y+f.h-.08||b.y>p.y+c.def.h-.08)continue;
     const u=cos(b.a-p.a),w=sin(b.a-p.a),si=sin(p.a),co=cos(p.a);
     const along=b.sp*u-(b.slip||0)*w+(b.vx||0)*si-(b.vz||0)*co;
     const across=b.sp*w+(b.slip||0)*u+(b.vx||0)*co+(b.vz||0)*si;
     const side=(b.x-p.x)*co,width=.5*(c.def.w+f.w*abs(u)+f.d*abs(w))+.32;
     const length=front+.5*(f.d*abs(u)+f.w*abs(w)),d=dz-length;
     if(abs(u)<.72&&abs(across)>.7){
       // Compare the two intervals of occupancy at a level crossing.
       // A car already clear before we arrive need not slow us down.
       const middle=-side/across,span=width/abs(across),speed=max(3,v-along);
       if(middle+span>=max(0,(d-.8)/speed)&&middle-span<=(dz+length+.8)/speed)
         yieldAt('cross',d)
     }else if(abs(side)<=width||abs(side+across*clamp(d/max(3,v),0,.85))<=width)
       yieldAt('lead',d,max(0,along),2.4)
   }
   steer(c,dir,limit*3.6);
   if(reason!=='cruise'||!limit){
     // At rest the reverse pedal would engage reverse gear. Release it.
     pad.y=v<=.16&&limit<.22?0:clamp((v-limit)*.42,-1,1)
   }
   return {reason,gap:gap==null?null:coord(gap),target:coord(limit*3.6)}
 }
 function drive(dir,kph=82){
   const start=dir>0?northEnd:southEnd,last=dir>0?southEnd:northEnd;
   const c=enter(start,dir),samples=[];
   let ticks=0,top=0,grade=0,lateral=0,air=0,wet=0,impacts=0,fault=null,streamed=0;
   let metres=0,zone=-1,low=100,high=-100;
   const at=performance.now();
   try{
     while((last-c.z)*dir>1.3&&ticks<180000){
       const p=position(c.z,dir),err=abs(p.x-c.x),diff=abs(p.y-c.y);
       low=min(low,c.y);high=max(high,c.y);
       lateral=max(lateral,err);grade=max(grade,diff);
       if(ticks%24===0){R.update(c.x,c.z,c.y+2);streamed++}
       if(!c.grounded)air++;
       if(carWater(c))wet++;
       if(c.locked>0)impacts++;
       if(c.hull<c.hullMax-.01||err>3.99||diff>1.25||wet||impacts||ticks>320&&c.sp<1.05){
         const o=c.lastSolid;
         fault={id:p.road,err,diff,x:c.x,y:c.y,z:c.z,hull:c.hull,speed:c.sp,
           obstacle:o&&[o.type,o.roadPiece,o.k,o.x,o.y,o.z]};
         break
       }
       if(floor(metres/500)!==zone){
         zone=floor(metres/500);
         samples.push([p.road,round(metres),coord(c.x),coord(c.z),coord(c.y),coord(3.6*c.sp),coord(c.hull)])
       }
       steer(c,dir,kph);
       now+=dt;sim+=dt;
       const x=c.x,z=c.z;
       stepRoadCar(c,dt,true,0);ticks++;
       metres+=hypot(c.x-x,c.z-z);top=max(top,abs(c.sp));
     }
     return {mode:'drive',dir,kph,metres:round(metres),goal:abs(last-start),finish:coord(c.z),
       ticks,streamed,top:coord(top*3.6),vertical:[coord(low),coord(high)],lateral:coord(lateral),grade:coord(grade),
       air,wet,impacts,hpLoss:coord(c.hullMax-c.hull),fault,samples,ms:round(performance.now()-at),
       gl:renderer.getContext().getError()}
   }finally{unseat()}
 }
 function picture(){
   return {gl:renderer.getContext().getError(),calls:renderer.info.render.calls,
     triangles:renderer.info.render.triangles,drawn:P.stats().visible,queued:R.stats().queued}
 }
 function scene(x,z,y,X,Z,Y,fov,time){
   unseat();setHour(time,true);mutedUI=true;syncUI();
   flush(x,z,y);
   Object.assign(player,{x,y:y-1.64,z,a:atan2(X-x,z-Z),fly:true,ground:false});
   director={cam:V(x,y,z),tar:V(X,Y,Z),fov,cinema:true};
   try{display(dt);display(dt);return picture()}finally{director=null;mutedUI=false}
 }
 function visit(id,time=14){
   const m=find(id),{a:x,b:z,feet:y}=m;
   unseat();flush(x,z,y);
   const ground=floorAt(x,y,z),walkable=!obAt(x,y,z,.66,2.1)&&abs(ground-y)<.17;
   const outside=!R.onRoad(x,z)&&!R.water(x,z)&&CDTerrain.plain(x,z);
   const path=[];
   for(let k=0;k<12;k++){
     const a=k*PI/6,p={x,y,z};
     for(let j=0;j<31;j++){cross(p,.21*cos(a),.21*sin(a));p.y=floorAt(p.x,p.y,p.z)}
     path.push(coord(hypot(p.x-x,p.z-z)))
   }
   const frame=scene(...m.shot,time);
   const [X,Z,Y,a,b,h]=m.shot,d=V(a-X,h-Y,b-Z),len=d.length();
   const hit=scanRay(V(X,Y,Z),d.normalize(),len+8,false);
   const middle=hit?.o?.parcel?.key||hit?.o?.type||null;
   return {mode:'site',id,name:m.name,walkable,outside,path,middle,depth:coord((hit?.d||0)/len),...frame}
 }
 function atlas(){
   unseat();mutedUI=false;syncUI();openAtlas(1662);
   $('atlasTabs').querySelector('[data-filter="2"]').click();
   const missing=[];
   for(const m of plots){
     const el=$('siteRows').querySelector('[data-site="'+m.id+'"]');
     el?.click();
     if(!el||el.hidden||atlasChoice!==m.id||$('placeTitle').textContent!==m.name)missing.push(m.id)
   }
   $('siteRows').querySelector('[data-site="1662"]')?.click();
   return {mode:'atlas',count:plots.length,missing,title:$('placeTitle').textContent}
 }
 function refuge(z){
   unseat();
   const section=R.tianfuSlice(z),l=section[0].l-2.6,r=section[3].r+2.6;
   const x=(l+r)*.5;
   flush(x,z,0);
   const probes=[],widths=[];
   for(const dz of [-2,-1,0,1,2]){
     for(const dir of [1,-1]){
       const p={x:dir>0?l:r,z:z+dz,y:0};
       const start=p.x;
       const steps=ceil((r-l)/.19);
       for(let k=0;k<steps;k++){
         const side=obAt(p.x,.02,p.z,.408,1.76,.34);
         const h=floorAt(p.x,.02,p.z,.32);
         if(side||h<-.14||h>=.39){
           probes.push([coord(p.x),coord(p.z),side?.type||'floor',coord(h)]);break
         }
         cross(p,dir*(r-l)/steps,0);
         p.y=floorAt(p.x,p.y,p.z)
       }
       widths.push(coord(abs(p.x-start)))
     }
   }
   return {mode:'refuge',z,expected:coord(r-l),widths,probes,
     ...scene(x-34,z-40,46,x,z,0,65,14.4)}
 }
 function road(z,dir,view,time,pan=0,pitch=-.137){
   const kph=z< -7800?50:73,cruise=kph/3.6;
   const c=enter(z-dir*cruise*.8,dir,time,2,cruise*.94);
   for(let j=0;j<48;j++){
     steer(c,dir,kph);stepGame(dt,false)
   }
   modeCam=view;
   driveCam=c.a+pan;lookFree=1;player.p=pitch;
   display(dt);display(dt);
   return {mode:'road',view,x:coord(c.x),z:coord(c.z),y:coord(c.y),pan,pitch,
     speed:coord(c.sp*3.6),loss:coord(c.hullMax-c.hull),wet:carWater(c),
     clear:!obAt(c.x,c.y+.13,c.z,1.1,2.1,.39),...picture()}
 }
 // A complete red-to-green transition with the normal NPC driver on
 // each new Huayang approach. No forced halt or set-speed after spawn.
 let current;
 function junctionView(i){
   const {c,s,l}=current;
   const [x,,z]=R.facePoint(s,l,1.5,0,l.stop-l.u-17);
   const [a,,b]=R.facePoint(s,l,1.3,0,6);
   return scene(x,z,3.52,a,b,3.32,62,i===10?20.4:14.7)
 }
 function advanceTo(t){
   const {c}=current;
   for(let j=round(sim*60);j<t*60;j++){
     sim=(j+1)/60;now+=dt;R.traffic.advance(c,dt)
   }
 }
 function red(i,capture){
   const approaches=R.axes.filter(s=>R.tianfuCross(s)&&R.signalStreet(s)&&R.signals(s).length);
   test(approaches.length===12,'unexpected signal count '+approaches.length);
   const s=approaches[i],l=R.signals(s)[0];
   unseat();R.traffic.reset();sim=27;
   flush(s.x,s.z,2);Object.assign(player,{x:s.x+68,y:0,z:s.z+71});
   test(l.shift===0&&l.dir===1&&l.stop>40,'approach '+i);
   test(R.traffic.create(s,l.stop-35),'spawn '+i);
   const c=cars.find(b=>b.metroLane?.s===s);
   test(c&&c.sp>4,'initial speed '+i);
   current={s,l,c};
   const start=coord(c.sp);advanceTo(42);
   return {mode:'red',i,id:s.r.id,stop:coord(l.stop),time:sim,start,
     gap:coord(l.stop-R.along(s,c.x,c.z)-c.def.d*.5),speed:coord(c.sp),...(capture?junctionView(i):{})}
 }
 function green(i,capture){
   const {c,s,l}=current;
   advanceTo(51);
   const m={mode:'green',i,id:s.r.id,time:sim%44,through:coord(R.along(s,c.x,c.z)-l.stop),
     speed:coord(c.sp),...(capture?junctionView(i):{})};
   R.traffic.reset();current=null;return m
 }
 function bush(z,i){
   const axis=min(-304,-578+.02585*z);
   flush(axis,z,2);
   const choices=Array.from(window.tfGround.values()).filter(p=>abs(p[1]-z)<163)
     .sort((p,q)=>hypot(p[0]-axis-39,p[1]-z-45)-hypot(q[0]-axis-39,q[1]-z-45));
   const [x,Z,r]=choices[i%choices.length];
   const height=i%2?1.67:.67;
   const pose=scene(x+r*2.86,Z-r*2.34,height,x,Z,r*.85,60,14.7);
   return {mode:'bush',x:coord(x),z:coord(Z),radius:coord(r),options:choices.length,
     base:coord(floorAt(x,0,Z)),...pose}
 }
 function trackProbe(){
   unseat();flush(-819,-7293,3);
   let probes=0,clashes=0,wet=0;
   const first=[];
   function run(id,x,z,X,Z,offsets){
     const len=ceil(hypot(X-x,Z-z));
     for(let n=0;n<=len;n++){
       const u=x+(X-x)*n/len;
       if(u>=-808&&u<=-746||id===666838817&&u> -746&&u< -575)continue;
       for(const off of offsets){
         const v=z+(Z-z)*n/len+off;
         const o=obAt(u,0,v,.34,2.13,.28);
         if(o||R.streetSpace(u,v,.34)){
           clashes++;
           if(first.length<6)first.push([id,coord(u),coord(v),o?.type||'unreserved'])
         }
         if(R.water(u,v))wet++;
         probes++
       }
     }
   }
   for(const v of R.chengduSouthTrack){
     for(let i=1;i<v.length-2;i+=2)run(v[0],v[i],v[i+1],v[i+2],v[i+3],[-.7175,.7175])
   }
   for(const [id,w,x,z,X,Z] of R.chengduSouthPlatforms)run(id,x,z,X,Z,[-w*.4,0,w*.4]);
   return {mode:'track',probes,clashes,wet,first,gl:renderer.getContext().getError()}
 }
 function yard(x=-871){
   const start=-7344,finish=-7245;
   unseat();flush(x,start,2);
   const p={x,y:floorAt(x,0,start),z:start};
   Object.assign(player,p,{fly:false,swim:false,ground:true,a:PI,p:-.1});
   let wet=0,maxDelta=0;
   for(let j=0;j<495;j++){
     const y=p.y;
     cross(p,0,.2);p.y=floorAt(p.x,p.y,p.z);
     maxDelta=max(maxDelta,abs(p.y-y));
     if(R.water(p.x,p.z))wet++
   }
   const c=vehicle=addCar(x,start,PI,0x245dc2,2,false,false);
   c.y=floorAt(x,0,start);c.sp=6.5;c.grounded=true;
   driveCam=c.a;modeCam=1;Tyres.reset(c);
   let steps=0,air=0;
   while(steps<1050&&c.z<finish){
     pad.x=0;pad.y=-clamp(.12+(8.5-c.sp)*.41,-1,1);
     now+=dt;sim+=dt;stepRoadCar(c,dt,true,0);steps++;
     if(carWater(c))wet++;
     if(!c.grounded)air++
   }
   const output={mode:'yard',x,walk:coord(p.z-start),drive:coord(c.z-start),steps,
     air,wet,maxDelta:coord(maxDelta),loss:coord(c.hullMax-c.hull),gl:renderer.getContext().getError()};
   unseat();return output
 }
 function perf(z,dir,kph=88,frames=210){
   const c=enter(z,dir,15.2,2,19.6),samples=[],work=[],q=[],draws=[];
   let prev=0;
   window.tfRate=null;
   const start=performance.now();
   function step(t){
     try{
       const a=performance.now();
       steer(c,dir,kph);stepGame(1/60,true);
       if(prev){
         samples.push(t-prev);work.push(performance.now()-a);
         q.push(R.stats().queued);draws.push(renderer.info.render.calls)
       }
       prev=t;
       if(samples.length<frames)return requestAnimationFrame(step);
       const quant=(values)=>{
         const v=values.slice(20).sort((a,b)=>a-b);
         return [.5,.95,.99,1].map(k=>coord(v[min(v.length-1,floor(v.length*k))]))
       };
       const n=performance.now()-start;
       window.tfRate={mode:'fps',frames,ms:round(n),fps:coord(1000*frames/samples.reduce((a,b)=>a+b,0)),
         msPerFrame:quant(samples),cpu:quant(work),draw:quant(draws),maxQueue:max(...q),long:samples.filter(v=>v>=50).length,
         origin:z,end:coord(c.z),loss:coord(c.hullMax-c.hull),...picture()}
     }catch(err){window.tfRate={mode:'error',message:err.stack}}
   }
   requestAnimationFrame(step);
   return {mode:'perf-start',z,dir,kph}
 }
 // The host captures rendered frames one at a time. Schedule the same
 // in-game motor, gear, wind and tire graph on the 30 Hz simulation
 // clock, not the unrelated wall time spent encoding each JPEG.
 const clips=[
   [-7140,-1,15.88,82,.00,-.087],
   [8363,-1,17.44,78,-1.18,-.062],
   [6990,-1,14.3,75,-.64,-.058],
   [14028,-1,15.1,84,.055,.145],
   [15271,-1,16.55,79,.45,.019],
   [-7134,-1,21.4,77,0,-.084],
   [11344,-1,15.7,80,-.46,.079],
   [-12317,1,13.4,57,.00,-.088],
   [6017,-1,14.85,70,.25,.058]
 ];
 const frames=240,rate=44100;
 let off,audioTime=0,base64,track,take,originalUpdate=updateSound;
 function audioInit(){
   const Native=window.AudioContext;
   off=new OfflineAudioContext(2,frames*rate/30,rate);audioTime=0;
   const clock=new Proxy(off,{get(target,k){
     if(k==='currentTime')return audioTime;
     const p=target[k];
     return typeof p==='function'?p.bind(target):p
   }});
   window.AudioContext=function(){return clock};
   ac=null;soundOn=true;
   try{bootSound()}finally{window.AudioContext=Native}
   test(ac===clock&&master&&motor,'offline audio init failed');
   updateSound=()=>{};
   base64=null;window.tfAudio=null
 }
 function audioEnd(){
   soundOn=false;updateSound=originalUpdate;
   off.startRendering().then(buf=>{
     const l=buf.getChannelData(0),r=buf.getChannelData(1),pcm=new Int16Array(l.length*2);
     let peak=0,sum=0;
     for(let j=0;j<l.length;j++){
       pcm[j*2]=round(32765*clamp(l[j],-1,1));pcm[j*2+1]=round(32765*clamp(r[j],-1,1));
       sum+=l[j]*l[j]+r[j]*r[j];peak=max(peak,abs(l[j]),abs(r[j]))
     }
     const ary=new Uint8Array(pcm.buffer);
     let s='';for(let j=0;j<ary.length;j+=0x6000)s+=btoa(String.fromCharCode(...ary.subarray(j,j+0x6000)));
     base64='PCM='+s;
     window.tfAudio={mode:'audio',rate,channels:2,samples:l.length,peak,rms:sqrt(sum/l.length/2)}
   }).catch(err=>{window.tfAudio={mode:'error',message:err.stack}})
 }
 function start(i){
   take=clips[i];test(take,'unknown segment');
   const [z,dir,time,kph]=take;
   const c=enter(z,dir,time,2,kph/3.6*.82);
   audioInit();
   track={mode:'take',i,start:[c.x,c.y,c.z],dir,time,kph,frames,ticks:0,actors:0,wet:0,air:0,loss:0,positions:[]};
   return {i,z,dir,time,kph}
 }
 function movie(i){
   const c=vehicle,[z,dir,,kph,pan,pitch]=take;
   test(!!c,'lost car');
   for(let k=0;k<2;k++){
     audioTime=(i*2+k)/60;
     steer(c,dir,kph);
     stepGame(dt,false);
     track.ticks++;
     if(!c.grounded)track.air++;
     if(carWater(c))track.wet++;
   }
   const turn=sin(i*PI/frames);
   const sweep=i/(frames-1);
   driveCam=c.a+pan*(.35+.63*sweep+.39*turn);lookFree=1;
   player.p=pitch-.023+.023*turn;
   DriveTone.update(c,audioTime,BasinRain.noise());display(1/30);
   track.loss=max(track.loss,c.hullMax-c.hull);
   track.actors=max(track.actors,cars.filter(a=>a.metroLane&&!a.dead).length);
   if(i%6===0||i===frames-1)track.positions.push([i,coord(c.x),coord(c.y),coord(c.z),coord(c.sp*3.6),coord(c.hull)]);
   if(i===frames-1){
     track.gl=renderer.getContext().getError();track.final=[c.x,c.y,c.z];track.distance=abs(c.z-z);
     audioEnd()
   }
   return [round(c.z),round(c.sp*3.6),round(c.hull)]
 }
 window.pv={start,frame:movie,audio:()=>track,pcm:()=>base64};
 const aerial=(...args)=>({mode:'aerial',...scene(...args)});
 return {boot,drive,aerial,visit,atlas,refuge,road,perf,pose,clips,yard,track:trackProbe,red,green,bush,cruise}
})();
