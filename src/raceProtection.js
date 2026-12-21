// Shared volume data is read only. Stepping onto a course only changes
// attack permissions; there is no invisible pedestrian collision wall.
const RaceProtection=(()=>{
 const live=new Map(),flashes=[];
 let offline=null,deniedAt=-1;
 function active(){
   if(offline&&(offline!==race||offline.finished)){
     live.delete('solo');offline=null
   }
   return !!live.size
 }
 function inside(o,r=0){
   if(!active())return false;
   for(const q of live.values())if(q.inside(o.x,o.y,o.z,r))return true;
   return false
 }
 function banned(report=true){
   if(!raceDriving()&&!inside(vehicle||player))return false;
   const t=performance.now();
   if(report&&t>=deniedAt){tip('这里不能使用武器');deniedAt=t+840}
   return true
 }
 function hit(a,d,length,r=0){
   if(!active())return null;
   let best=null;
   for(const q of live.values()){
     const h=q.hit(a,d,length,r);
     if(h){best=h;length=h.d}
   }
   return best
 }
 function line(a,b,r=0){
   if(!active())return null;
   const d=V(b.x-a.x,b.y-a.y,b.z-a.z);
   return hit(a,d,d.length()+.005,r)
 }
 // One inexpensive local rectangle, its centre ring and edge light animated
 // entirely in the shader. Reuse at most twelve even during automatic fire.
 function panel(){
   const material=new T.ShaderMaterial({
     uniforms:{age:{value:0}},
     transparent:true,depthWrite:false,side:T.DoubleSide,
     vertexShader:`varying vec2 uv0;
       void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 uv0;
       uniform float age;
       void main(){
         vec2 p=(uv0-.5)*vec2(1.,.69);
         float d=length(p),a=clamp(age,0.,1.);
         vec2 e=abs(uv0-.5)*2.;
         float rim=smoothstep(.938,.978,max(e.x,e.y));
         float line=1.-smoothstep(.002,.009,abs(max(e.x,e.y)-.908));
         vec2 g=abs(fract(p*vec2(10.,10.)+.5)-.5);
         float grid=1.-smoothstep(.006,.025,min(g.x,g.y));
         float ring=1.-smoothstep(.003,.022,abs(d-.026-sqrt(a)*.59));
         float spark=exp(-10.*d)*(1.-a);
         vec3 c=mix(vec3(.055,.51,.99),vec3(.52,1.,.99),.32+.48*rim+.21*ring);
         float light=ring*.34+rim*.33+spark*.95;
         float alpha=(.21+.13*grid+.16*line+light)*(1.-smoothstep(.32,1.,a));
         gl_FragColor=vec4(c+light,alpha);
       }`
   });
   material.forceSinglePass=true;
   const mesh=new T.Mesh(new T.PlaneGeometry(1,1),material);
   mesh.renderOrder=7;mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
   const f={mesh,at:-1};flashes.push(f);return f
 }
 function flash(h){
   if(!h||!active())return false;
   const p=h.p,n=h.n,t=performance.now();
   if(!p||!n||!Number.isFinite(p.x+p.y+p.z+n.x+n.y+n.z))return true;
   if(camera.position.distanceToSquared(p)>305**2)return true;
   let f;
   for(const a of flashes){
     if(t-a.at<108&&a.mesh.position.distanceToSquared(p)<1.25)return true;
     if(!a.mesh.visible)f=a
   }
   f=f||(flashes.length<12?panel():flashes.reduce((a,b)=>a.at<b.at?a:b));
   const dir=V(n.x,n.y,n.z);
   if(dir.lengthSq()<.01)dir.subVectors(camera.position,p);
   if(dir.lengthSq()<.01)dir.z=1;
   dir.normalize();f.mesh.position.copy(p).addScaledVector(dir,.034);
   f.mesh.quaternion.setFromUnitVectors(V(0,0,1),dir);
   f.at=t;f.mesh.visible=true;f.mesh.material.uniforms.age.value=0;
   f.w=clamp(camera.position.distanceTo(p)*.98,1.54,5.3);
   f.mesh.scale.set(f.w*.88,f.w*.605,1);
   return true
 }
 function draw(){
   if(!flashes.length)return;
   const t=performance.now(),on=active();
   for(const f of flashes)if(f.mesh.visible){
     const a=(t-f.at)/990;
     if(!on||a>=1){f.mesh.visible=false;continue}
     f.mesh.material.uniforms.age.value=a;
     const w=f.w*(1-.12*exp(-a*28));
     f.mesh.scale.set(w,w*.69,1)
   }
 }
 // Internal hits (e.g. a delayed blast) still raise the nearest side plate.
 // For a detonation just outside, absorb the overlapping shock before any
 // pavement cuts, cascade scheduling or ledger entries are created.
 function contact(p,r=0){
   if(active())for(const q of live.values()){
     const h=q.contact(p,r);
     if(h)return h
   }
   return null
 }
 function absorb(p,r=0){return flash(contact(p,r))}
 // Damage is tested before detaching a facade or modifying a street tile.
 function part(o){
   if(!o||!active())return false;
   if(inside(o,.12))return true;
   const w=o.ow||o.w||0,d=o.od||o.d||0;
   if(!w&&!d)return false;
   const y=o.y-(o.h||0)*.48;
   if(inside({x:o.x,y,z:o.z},.18))return true;
   if(w<1.5&&d<1.5)return false;
   const co=o.oc??cos(o.a||0),si=o.os??sin(o.a||0);
   return !!(w>1.4&&hit({x:o.x-w*.5*co,y,z:o.z+w*.5*si},{x:co,y:0,z:-si},w,.08)||
     d>1.4&&hit({x:o.x-d*.5*si,y,z:o.z-d*.5*co},{x:si,y:0,z:co},d,.08))
 }
 // Only the initial sweep relocates pedestrians. An onlooker walking in
 // subsequently keeps their held item and can immediately walk back out.
 // Check the actual walking floor, including the gaps between elevated
 // panels. A water level returned by a map query is not a landing surface.
 function landing(x,z,h,r=.65){
   const y=floorAt(x,h+.66,z);
   if(!Number.isFinite(y)||y<-.46||obAt(x,y+.075,z,r,r>1?2.6:1.85,.19))return;
   for(const [u,v] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){
     const X=x+u,Z=z+v,a=floorAt(X,y+.1,Z,.12);
     if(abs(a-y)>(r>1?.47:.26)||overWater(X,Z)&&a<currentAt(X,Z).h+.32)return;
     if(r>1&&abs(contactY(X,Z,a)-a)>.28)return
   }
   return {x,y:y+.045,z}
 }
 function safe(o,car=false,ward=null){
   const r=car?max(1.83,o.def.d*.52):.5;
   function test(x,z,low=false){
     if(ward?.inside(x,o.y,z,r))return;
     const v=landing(x,z,o.y,r);
     if(!v||!low&&abs(v.y-o.y)>3.2||inside(v,r))return;
     if(car&&cars.some(c=>c!==o&&!c.dead&&abs(c.y-v.y)<2&&hypot(c.x-x,c.z-z)<(c.def.d+o.def.d)*.5+.28))return;
     return v
   }
   const q=ward?.out(o.x,o.y,o.z,car?3.4:2.38)||o;
   const first=test(q.x,q.z);
   if(first)return first;
   // A bend on a pier may only have a platform on its opposite side.
   for(let i=1;i<=22;i++)for(let j=0;j<24;j++){
     const a=j*TAU/24,d=i*(car?2.2:1.32);
     const p=test(q.x+d*cos(a),q.z+d*sin(a),i>10);
     if(p)return p
   }
   if(ward){
     const candidates=ward.boxes.map(b=>[b,(o.x-b.x)**2+(o.z-b.z)**2]).sort((a,b)=>a[1]-b[1]);
     for(const [b] of candidates)for(const d of [b.wide+r+1,-b.wide-r-1]){
       const w=landing(b.x-b.si*d,b.z+b.co*d,b.y,r);
       if(w&&!inside(w,r))return w
     }
   }
   return q
 }
 function place(o,car,q){
   const p=safe(o,car,q);
   Object.assign(o,p,{vy:0,vx:0,vz:0,sp:0,speed:0});
   if(car){
     Object.assign(o,{slip:0,spin:0,ptrail:null,pitch:0,roll:0,steer:0,brake:0,roadAngle:0});
     Tyres.reset(o)
   }
 }
 function sweep(q,course){
   for(const n of crowd){
     if(n.seated||n.walkId&&!ZoneNet.local(n.walkId)||!q.inside(n.x,n.y,n.z))continue;
     place(n,false,q)
   }
   for(let i=cars.length-1;i>=0;i--){
     const c=cars[i];
     if(c===vehicle||c.cupBot||c.onlineRace||c.dead||c.motorId||c.streetMirror||!q.inside(c.x,c.y,c.z))continue;
     // Do not move an unoccupied display car or the starter of the
     // opposite mountain course which shares this finish line.
     if(!c.driver&&!c.passenger&&!c.autoFlow)continue;
     // The Ring stays open. Recycle only ambient cars overlapping the
     // standing grid, leaving the rest on their ordinary traffic paths.
     if(course?.ring&&c.metroLane){
       if(abs(c.y-course.origin.y)<2.65&&blip(c,course.origin)<23)CDRoads.traffic.clearGrid(c);
       continue
     }
     if(c.autoFlow&&AutoFlow.clearGrid(c))continue;
     if(c.autoFlow){AutoFlow.untrack(c);c.bot=false}
     place(c,true,q)
   }
 }
 function start(r){
   const q=r.cup?RaceWard.local(r.course||r.circuit||GlobalTrack):RaceWard.rally(r.row,terrainDeck);
   offline=r;live.set('solo',q);sweep(q,r.course)
 }
 function leave(r,settled=false){
   if(!r||r!==offline)return;
   const q=live.get('solo');
   if(q&&!settled&&!r.finished&&r.car===vehicle){
     r.car.circuitTest=null;
     if(inside(r.car,1)){
       place(r.car,true,q);
       Object.assign(player,{x:r.car.x,y:r.car.y+.12,z:r.car.z,speed:0,vx:0,vz:0,vy:0});
       driveCam=r.car.a;
       tip('已退赛，已移到赛道外')
     }
   }
   live.delete('solo');offline=null
 }
 function sync(m){
   live.clear();offline=null;
   for(const id of m.tracks){
     const q=RouteCup.courses.find(c=>c.id===id)||Circuits.venues.find(c=>c.key===id)||(id==='global'&&GlobalTrack);
     if(q)live.set(id,RaceWard.local(q))
   }
   const q=live.get(m.clear);
   if(q)sweep(q,RouteCup.courses.find(c=>c.id===m.clear))
 }
 function reset(){
   live.clear();offline=null;deniedAt=-1;
   for(const f of flashes)f.mesh.visible=false
 }
 return {active,inside,part,hit,line,contact,banned,draw,flash,absorb,start,leave,safe,landing,sync,reset}
})();
