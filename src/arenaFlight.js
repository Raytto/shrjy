// Flight, parachutes and safe areas for the Software Park survival match.
// The plane and circle are functions of the room clock, not frame counters.
const ArenaFlight=(()=>{
 const crew=new Map(),held=new Set();
 const local=()=>crew.get(Online.me?.slot);
 const at=()=>Online.serverNow;
 const airborne=()=>!!route&&!!local();
 const park={x:-390,z:-375,r:860},northbound=5.65;
 let route=null,zone=null,previousCam=null,pending=null,staged=null,marked=null;
 let lastMove=0,vx=0,vz=0,tilt=0,lean=0,floorY=0,intent=null;
 let ui=null,radar=null,lastRadar=0,expanded=false,hadLook=false;
 let jet=null,shade=null,cloth=null,wall=null,outline=null;
 const gliders=[];
 const quantize=n=>round(n*100)/100;
 function point(t){
   const q=clamp((t-route.start)/(route.until-route.start)),d=route.span*(q*2-1);
   return {x:route.x+sin(route.heading)*d,z:route.z-cos(route.heading)*d,y:route.y}
 }
 function altitude(row,t){
   const age=max(0,(t-row.jump)*.001),fall=min(age,clamp((row.open-row.jump)*.001,0,northbound));
   const v=4+9.8*fall,glide=age-fall,brake=min(glide,.85);
   return route.y-4*fall-4.9*fall*fall-v*brake+(v-9.4)*brake*brake/1.7-9.4*(glide-brake)
 }
 function circle(t){
   const k=clamp((t-zone.begin)/(zone.end-zone.begin));
   const {from:a,to:b}=zone;
   return {x:mix(a.x,b.x,k),z:mix(a.z,b.z,k),r:mix(a.r,b.r,k)}
 }
 function begin(own){
   if(previousCam===null)previousCam=modeCam;
   modeCam=0;
   const pos=own||point(at()),row=local();
   Object.assign(player,{x:pos.x,z:pos.z,y:pos.y,a:row.jump!==null?pos.a:route.heading,
     p:row.jump!==null?-.4:-.09,fly:true,ground:false,swim:false,vx:0,vy:0,vz:0,speed:0,stool:null});
   vx=vz=tilt=lastMove=0;pending=staged=null;
   // An interrupted control survives only within this seat and this flight.
   if(intent){
     if(intent.start!==route.start||intent.slot!==row.slot||
        (intent.op==='jump'?row.jump!==null:row.jump===null||row.open<row.jump+northbound*1000))intent=null;
     else intent.next=0
   }
   lean=floorY=0;cancelInput()
 }
 function finish(){
   if(previousCam!==null){
     modeCam=previousCam;previousCam=null;
     Object.assign(player,{fly:false,ground:false,vx:0,vy:0,vz:0,speed:0,p:-.08});
     player.strike=0;
     handFire=fireKey=aiming=false;lastJump=-10;grace=0
   }
   held.clear();intent=pending=staged=null;
   document.body.classList.remove('parkAir')
 }
 function receive(m){
   const me=Online.me;if(!me)return;
   switch(m.t){
    case 'arena.flight.sync':{
      init();
      if(route&&route.start!==m.route.start)clear();
      route=m.route;zone=m.zone;
      crew.clear();
      for(const row of m.crew)crew.set(row.slot,row);
      if(local())begin(m.self);else finish();
      lastRadar=0;return
    }
    case 'arena.flight.jump':{
      const row=crew.get(m.slot);if(!row)return;
      if(row.jump===m.jump)return;
      row.jump=m.jump;row.open=m.open;
      if(m.slot!==me.slot)return;
      player.x=m.x;player.y=m.y;player.z=m.z;
      player.a=marked?atan2(marked.x-m.x,m.z-marked.z):player.a;
      player.p=-.45;vx=8*sin(route.heading);vz=-8*cos(route.heading);
      tilt=0;intent=pending=staged=null;
      if(!document.hidden)sfx('click');
      return
    }
    case 'arena.flight.open':{
      const row=crew.get(m.slot);if(row)row.open=m.open;
      if(m.slot===me.slot&&intent?.op==='open')intent=null;
      return
    }
    case 'arena.flight.land':
      crew.delete(m.slot);
      if(m.slot===me.slot){finish();if(marked&&hypot(player.x-marked.x,player.z-marked.z)<20)marked=null}
      return;
    case 'arena.flight.fix':
      if(!local())return;
      player.x=m.x;player.z=m.z;
      pending=staged=null;vx=vz=0;
      return;
    case 'arena.flight.zone':
      zone=m.zone;lastRadar=0;return
   }
 }
 function send(op,extra={}){
   return Online.send({t:'arena.flight',op,...extra})
 }
 function open(row,t){
   if(row.jump===null||row.open<=t||intent)return;
   request('open',row,t)
 }
 function request(op,row,t){
   intent={op,start:route.start,slot:row.slot,at:performance.now(),next:0,tries:0};
   dispatch(row,t)
 }
 // Retry only these two idempotent actions. In particular, a repeated jump
 // request must never be interpreted as an early canopy deployment.
 function dispatch(row,t){
   if(!intent)return;
   const now=performance.now(),op=intent.op;
   if(now-intent.at>7900||op==='open'&&t>=row.jump+northbound*1000){
     if(op==='jump'&&row.jump===null)Online.notice('跳机未确认，请再试一次');
     intent=null;return
   }
   if(!Online.connected||now<intent.next)return;
   intent.next=now+min(1550,780+intent.tries*190);
   if(send(op,intent.tries?{retry:1}:{})){
     intent.tries++;
     if(op==='open'&&row.open>t)row.open=max(t,row.jump+350)
   }
 }
 function action(){
   const row=local(),t=at();
   if(!row||paused||gate||intent)return;
   if(row.jump===null)request('jump',row,t);
   else if(t<row.open)open(row,t)
 }
 // Enter the falling player's footprint before using the topmost face. A
 // backwards floor query would miss thin roof slabs or jump into a wall.
 function landing(x,z,y){
   const ok=(X,Z,Y)=>Number.isFinite(Y)&&Y>=-4&&Y<254&&
     !obAt(X,Y+.035,Z,.35,1.82,0)&&hypot(X-park.x,Z-park.z)<park.r+5;
   if(ok(x,z,y))return {x,z,y:y+.035};
   for(const r of [.5,1,1.75,2.6,3.5,4.5])for(let i=0;i<12;i++){
     const X=x+r*cos(i*PI/6),Z=z+r*sin(i*PI/6),Y=floorAt(X,y+.25,Z,.33);
     if(abs(Y-y)<1.5&&ok(X,Z,Y))return {x:X,y:Y+.035,z:Z}
   }
   return null
 }
 function descend(row,t,dt){
   const p=player;
   if(!pending){
     const age=max(0,t-row.jump)/1000;
     const can=clamp((t-row.open)*.001/.85);
     const x=clamp(inputX()||(Number(held.has('KeyD'))-Number(held.has('KeyA'))),-1,1);
     const z=clamp(inputY()||(Number(held.has('KeyW'))-Number(held.has('KeyS'))),-1,1);
     const k=1/max(1,hypot(x,z)),speed=mix(27,20,can);
     const forwardSpeed=z*k*speed+mix(4.7,5.6,can)*(1-max(abs(z),abs(x)));
     const left=x*k*speed;
     vx=damp(vx,forwardSpeed*sin(p.a)+left*cos(p.a),3.1,dt);
     vz=damp(vz,-forwardSpeed*cos(p.a)+left*sin(p.a),3.1,dt);
     tilt=damp(tilt,-.32*x,5,dt);lean=damp(lean,z,5,dt);
     // Advance in short substeps to keep fast lateral motion out of façades.
     const n=max(1,ceil(hypot(vx,vz)*dt/.28));
     for(let i=0;i<n;i++){
       let X=p.x+vx*dt/n,Z=p.z+vz*dt/n;
       const radius=hypot(X-park.x,Z-park.z);
       if(radius>park.r-1){
         X=park.x+(X-park.x)*(park.r-1)/radius;
         Z=park.z+(Z-park.z)*(park.r-1)/radius
       }
       if(p.y>256||!obAt(X,p.y+.04,Z,.35,1.82,0)){p.x=X;p.z=Z}
       else if(!obAt(X,p.y+.04,p.z,.35,1.82,0))p.x=X;
       else if(!obAt(p.x,p.y+.04,Z,.35,1.82,0))p.z=Z
     }
     floorY=floorAt(p.x,p.y+.06,p.z,.35);
     if(!Number.isFinite(floorY))floorY=0;
     if(t<row.open&&p.y-floorY<48&&age>.3)open(row,t);
     const y=altitude(row,t);
     if(y<=floorY+.04&&t>=row.open){
       pending=landing(p.x,p.z,floorY);
       if(pending){Object.assign(p,pending);staged=null}
       else p.y=floorY+.04
     }else p.y=max(y,floorY+.045);
     p.fly=true;p.ground=false
   }
   if(pending){
     if(!staged||t-staged>260){
       if(send('land',{x:quantize(p.x),z:quantize(p.z),y:quantize(p.y),a:p.a}))staged=t
     }
   }else if(t-lastMove>=80){
     if(send('drift',{x:quantize(p.x),z:quantize(p.z),a:p.a}))lastMove=t
   }
 }
 function tick(dt){
   if(!route||!zone||!Online.me)return;
   const row=local(),t=at();
   if(row){
     modeCam=0;
     dispatch(row,t);
     if(row.jump===null)Object.assign(player,point(t));
     else descend(row,t,dt)
   }
   if(marked&&!row&&hypot(marked.x-player.x,marked.z-player.z)<6)marked=null;
   paintUi(t,row)
 }
 function eye(dt){
   const row=local();if(!row)return;
   const o=player,t=at();
   if(row.jump===null){
     const d=max(49,46/max(.23,camera.aspect)),a=o.a+.89+.12*sin((t-route.start)*.00033);
     const target=V(o.x,o.y-(H<500?6:3.2),o.z);
     camera.position.copy(target).addScaledVector(forward(a,clamp(o.p-.36,-1.22,.17)),-d);
     camera.lookAt(target);camera.fov=55
   }else{
     const can=clamp((t-row.open)/700);
     const back=forward(o.a,clamp(o.p,-1.22,.11)).negate();
     const target=V(o.x,o.y+mix(1.2,2.43,can),o.z);
     const desired=max(mix(7.7,11.5,can),mix(4.6,8.7,can)/max(.3,camera.aspect));
     const d=o.y<253?clamp(followSpace(target,back,desired+.22)-.22,.1,desired):desired;
     camera.position.copy(target).addScaledVector(back,d);
     camera.lookAt(target);camera.fov=mix(76,65,can)
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function clear(){
   finish();crew.clear();route=zone=marked=null;lastRadar=0;
   if(ui){toggleMap(false,false);ui.root.hidden=true}
   document.body.classList.remove('parkFlight','parkAir','parkDanger','parkPlan');
   for(const mesh of [jet,wall,outline,...gliders]){
     if(!mesh)continue;
     scene.remove(mesh);
     if(!gliders.includes(mesh))mesh.geometry.dispose();
     if(mesh.material!==shade)mesh.material.dispose()
   }
   gliders.length=0;
   shade?.dispose();cloth?.dispose();jet=wall=outline=cloth=shade=null;
   camera.layers.disable(7)
 }
 /* @include arena/flight-models.js */
 /* @include arena/flight-zone.js */
 /* @include arena/flight-hud.js */
 return {init,tick,draw,clear,receive,key,camera:eye,
   get airborne(){return airborne()},passenger:slot=>crew.has(slot),
   get choosing(){return expanded}}
})();
