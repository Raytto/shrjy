// Street football and cans share pickup sites, not equipment, ammo, or
// inventories. Nothing is allocated for the rest of the 70 km map.
kicks=(()=>{
 const moving=new Map(),balls=new Map(),meshes=[];
 let button=null,scan=-10,previous=null,watch=-10,lastHit=-10,observer=null,prevPX=0,prevPZ=0;
 const velocity={vx:0,vz:0};
 // School sports ground. These IDs occupy a separate practice pitch, so
 // nearby visitors see the same loose balls without new message types.
 const practice=[[53.1,12.72],[85.45,15.89],[76.23,-7.03],[76.91,35.6],[67,-42.16]];
 let school=null;
 function trackHeight(x,z){
   if(!school||abs(x-school.x)>137||abs(z-school.z)>137)return 0;
   const [u,v,r,l]=school.school.track,dx=x-school.x,dz=z-school.z;
   const a=dx*school.c+dz*school.t-u,b=max(0,abs(dz*school.c-dx*school.t-v)-l);
   return a*a+b*b<(r+3.15)**2?.155:0
 }
 const isBall=id=>/^(field|pitch|park)\//.test(id);
 const now=()=>performance.now()*.001;
 const usable=()=>!!guard&&!paused&&!hudPause&&!gate&&!director&&!viewer&&!vehicle&&!player?.stool&&
    !guard.ended&&!guard.awaitStart&&(!Online.active||Online.connected)&&FlipSites.street()&&
    !CampusCS.active?.()&&!(typeof RiverSport!=='undefined'&&RiverSport.active())&&!OrbTeam.held();
 const own=b=>!Online.active||b.local;
 const noise=()=>Math.random()*2-1;
 const hidden=id=>moving.has(id);
 const terrain=(x,z,y,r)=>floorAt(x,y-.005,z,min(r,.081));
 function surface(x,z,y,r){
   // floorAt includes a pedestrian's 47 cm step-up. A rolling can must
   // not climb the seat slab before the low opening is tested.
   const slot=y+r<.372&&abs(x+87.2)<.318+r&&abs(z-84.8)<.688-r&&
       typeof StreetPlay!=='undefined'&&liveStop(StreetPlay.site('tin')?.bench);
   let h=terrain(x,z,slot?y-.39:y,r);
   // The sport lines and track are drawn above the ground mesh. Keep the
   // ball on the paint, without creating a floor over terrain damage.
   if(h>=-.01&&r>=.145&&school)h=max(h,trackHeight(x,z));
   if(h>=-.01&&r>=.145)for(const p of fieldPlay){
     if(!p.turf||abs(x-p.x)>86||abs(z-p.z)>86)continue;
     const dx=x-p.x,dz=z-p.z;
     if(abs(dx*p.u+dz*p.v)<p.L+1.98&&abs(dz*p.u-dx*p.v)<p.w+.54)h=max(h,p.turf)
   }
   const prop=StreetImpacts.propAt(x,y-r-.126,z,r,.21);
   if(prop){
     const top=prop.y+prop.h*.5;
     if(top<=y+.013)h=max(h,top)
   }
   return overWater(x,z)&&h<-.24?-5:h
 }
 function blocked(x,y,z,r){
   const d=min(r,.102),h=max(.034,r*1.83);
   // D3's slats have two narrow legs. The middle opening remains a goal.
   if(y-r<.404&&abs(x+87.2)<.247+r&&abs(abs(z-84.8)-.739)<.044+r&&
     typeof StreetPlay!=='undefined'&&liveStop(StreetPlay.site('tin')?.bench))return true;
   return !!(obAt(x,y-r+.019,z,d,h,.014)||StreetImpacts.propAt(x,y-r+.007,z,d,h))
 }
 const world={floor:surface,blocked,sound(place,b){
   if(sim-(b.sounded??-10)<.11||blip(b,player)>23)return;
   b.sounded=sim;
   if(b.ball)sfx('bonk',.31);
   else tone(place==='wall'?630:471,206,.066,.062)
 }};
 function pitchIndex(id){return id.startsWith('field/')?fieldPlay[+id.slice(6)]:null}
 function reset(){
   for(const m of meshes)m.visible=false;
   if(button)button.hidden=true;
   balls.clear();moving.clear();school=null;previous=observer=null;scan=watch=lastHit=-10;
   velocity.vx=velocity.vz=0
 }
 function ball(id,x,z,y=0){
   if(balls.has(id))return;
   const h=surface(x,z,y,.151);
   if(!Number.isFinite(h)||abs(h-y)>.5||blocked(x,h+.151,z,.151)||overWater(x,z))return;
   balls.set(id,{id,x,z,y:h+.151,ball:true,spin:0,rest:true,flat:false})
 }
 function scatter(){
   const x=player.x,z=player.z;
   for(const [id,p] of balls)if(abs(x-p.x)>102||abs(z-p.z)>102)balls.delete(id);
   // Additional practice balls wait at the sides, leaving the original
   // centre spot, E shot, goals, car goals and achievements in place.
   for(let i=0;i<fieldPlay.length;i++){
     const p=fieldPlay[i];if(blip(p,player)>125)continue;
     for(const s of [-1,1]){
       const u=p.L*s*.5,v=.68*p.w*s;
       ball('pitch/'+i+'/'+(s>0?1:0),p.x+p.u*u-p.v*v,p.z+p.v*u+p.u*v,p.b.live?0:p.b.y-.151)
     }
   }
   if(!school)school=CDPlaces.sites?.find(o=>o.avenue===69&&o.school?.track);
   if(school&&blip(school,player)<190){
     for(const [i,[u,v]] of practice.entries()){
       const X=school.x+u*school.c-v*school.t,Z=school.z+v*school.c+u*school.t;
       if(abs(X-x)<84&&abs(Z-z)<84)ball('pitch/69/'+i,X,Z,.155)
     }
   }
   const venue=CDPlaces.marks.find(d=>d.id===1607);
   if(venue&&blip(venue,player)<160){
     const a=-.177;
     for(const [i,[u,v]] of [[0,0],[0,43.8],[.48,-40],[22,9],[-22,-7]].entries())
       ball('pitch/9/'+i,venue.x+u*cos(a)-v*sin(a),venue.z+v*cos(a)+u*sin(a),.108)
   }
   // A deterministic, sparse lattice with jitter. Restrict loose balls
   // to open paving and lawns, away from traffic lanes, doors and water.
   const span=46;
   for(let i=floor((x-54)/span);i<=floor((x+54)/span);i++)for(let j=floor((z-54)/span);j<=floor((z+54)/span);j++){
     const id='park/'+i+'/'+j;
     if(balls.has(id))continue;
     let bits=Math.imul(i+8191,73856093)^Math.imul(j+4099,19349663);
     bits=Math.imul(bits^bits>>>15,0x7feb352d);
     if((bits&7)>2)continue;
     const X=(i+.1+.8*(bits>>>7&255)/255)*span,Z=(j+.1+.8*(bits>>>17&255)/255)*span;
     if(abs(X-x)>60||abs(Z-z)>60||overWater(X,Z)||fieldPlay.some(p=>hypot(X-p.x,Z-p.z)<p.L+4))continue;
     if(school&&typeof SchoolSafety!=='undefined'&&SchoolSafety.inside(X,Z))continue;
     const road=CDRoads.nearest(X,Z,0,15);
     if(road&&road.d<road.s?.half+1.5)continue;
     if(obAt(X,.05,Z,1,1.86,.26))continue;
     ball(id,X,Z)
   }
 }
 function watchArea(){
   if(!Online.active||!Online.connected||Online.arena||!Online.me||!guard||guard.awaitStart)return;
   if(!observer||sim-watch>7.5||sim-watch>1.26&&hypot(player.x-observer.x,player.z-observer.z)>43){
     observer={x:player.x,z:player.z};watch=sim;Online.send({t:'kick.watch'})
   }
 }
 function* sources(ballsOnly=false){
   // A full can on the low picnic mat accepts an intentional kick. Only
   // loose cans on the ground respond to passing feet and jump landings.
   if(!ballsOnly)for(const p of FlipSites.originals())if((p.loose||p.o?.picnic)&&p.type==='can'&&!hidden(p.id))yield p;
   for(const p of moving.values())if(!p.lost&&(!ballsOnly||p.ball))yield p;
   for(const p of balls.values())if(!hidden(p.id))yield p;
   for(let i=0;i<fieldPlay.length;i++){
     const pitch=fieldPlay[i],p=pitch.b,id='field/'+i;
     if(!hidden(id)&&!p.reset&&p.cool<.192&&blip(p,player)<3)yield {...p,ball:true,pitch,id}
   }
 }
 function* drinks(){
   for(const b of moving.values())if(!b.ball&&!b.flat&&b.rest){
     const p=b.item??=FlipSites.item({id:b.id,x:b.x,y:b.y-.064,z:b.z,kind:'can',owner:b});
     Object.assign(p,{lying:true,loose:true,y:b.y,base:b.y-.064,yaw:b.yaw,initial:b.fill,moved:b});
     yield p
   }
 }
 function near(fist=false){
   if(!usable()||game)return null;
   let best=null,score=-1e3;
   const a=player.a,car=boardingTarget(),priority=!fist&&!!boardingVerb(car);
   for(const p of sources()){
     const dx=p.x-player.x,dz=p.z-player.z,dy=p.y-player.y;
     if(abs(dx)>2.16||abs(dz)>2.16||dy<-.24||dy>1.86||p===game?.source.o)continue;
     const d=hypot(dx,dz),dot=(dx*sin(a)-dz*cos(a))/max(.01,d);
     const close=p.ball?2.13:1.81;
     if(d>close||dot<(d<.77?-.57:.26))continue;
     // Keep the car in focus when the player looks over a can towards
     // its door. Looking at the near object deliberately takes precedence.
     if(p.o?.tiles&&!FlipSites.aimed(p))continue;
     if(priority&&!FlipSites.aimed(p))continue;
     const s=dot*.89-d+(p.rest===false?.54:0);
     if(s<score||!stationClear(p))continue;
     score=s;best=p
   }
   return best
 }
 function create(p){
   return {id:p.id,x:p.x,z:p.z,y:p.y,vx:0,vy:0,vz:0,rev:p.rev||0,pitch:p.pitch||pitchIndex(p.id),
     ball:!!p.ball,flat:!!p.flat,fill:p.ball?0:p.fill??FlipSites.fill(p),
     spin:0,yaw:0,angle:0,age:0,rest:false,local:true,skipNPC:.12,last:sim,sent:sim,stamp:now()}
 }
 function enter(b){
   moving.set(b.id,b);
   if(Online.active){
     b.pending=true;
     if(!Online.send({t:'kick.hit',id:b.id,rev:b.rev,fill:b.fill,body:KickMotion.pack(b)})){
       moving.delete(b.id);return false
     }
   }
   return true
 }
 // A deliberate tap selects a particular ball, even beside another one.
 // Keep the same physical reach and never turn a tap into a kick at a can.
 function touchBalls(){
   const list=[];
   if(!usable()||game)return list;
   for(const p of sources(true)){
     if(p.reset||p.y-player.y<-.24||p.y-player.y>1.86||blip(p,player)>2.13)continue;
     const point={x:p.x,y:p.y,z:p.z,r:.151};
     if(p.y-player.y<.4&&abs(player.y)<=2.45&&hypot(p.vx||0,p.vz||0)<=2.8){
       const ground=groundAt(p.x,p.z,.45);
       if(abs(ground)<.5){point.ringY=ground;point.ringR=.78}
     }
     list.push({kind:'football',id:p.id,rev:p.rev||0,points:[point],act:a=>kickOne('foot',p,a)})
   }
   return list
 }
 function kickOne(kind='foot',source=null,aim){
   if(!usable())return false;
   if(kind==='fist'&&(guard.slot!==4||tool!==3||OrbTeam.held()))return false;
   const p=source||near(kind==='fist');
   if(!p)return false;
   if(sim-lastHit<.165||p.pending)return true;
   const b=create(p);
   if(!b.ball)b.y=max(b.y,p.base!=null?p.base+.074:b.y);
   // Taking aim from rest is steadier than a running kick. A street can
   // remains heavy on its second kick, after it left its original spot.
   const spread=!b.ball&&hypot(velocity.vx,velocity.vz)<.72 ? .48 : 1;
   const aimed=b.ball&&Number.isFinite(aim);
   KickMotion.shoot(b,aimed?aim:player.a,player.p||0,velocity.vx,velocity.vz,aimed?0:noise()*spread,noise());
   if(!b.ball&&!b.flat&&b.fill>0){
     const sip=1/(1+b.fill*1.52);
     b.vx*=sip;b.vy*=sip;b.vz*=sip
   }
   if(!enter(b))return true;
   lastHit=sim;
   if(b.pitch)b.pitch.tries++;
   player.streetKickUntil=sim+.31;
   player.streetKickSide=(p.x-player.x)*cos(player.a)+(p.z-player.z)*sin(player.a)<0?-1:1;
   if(kind==='fist'){handFire=fireKey=false;cool=max(cool,.17)}
   sfx('bonk',b.ball?.55:.32);if(!b.ball)tone(614,221,.096,.071);
   return true
 }
 function stomp(p){
   const b=create(p);b.flat=b.rest=true;b.fill=0;
   b.y=(p.base??p.y-.064)+.022;
   if(enter(b)){lastHit=sim;tone(355,78,.122,.092);sfx('bonk',.21)}
 }
 function toe(p){
   const dx=p.x-player.x,dz=p.z-player.z;
   const a=atan2(velocity.vx,-velocity.vz);
   if(dx*sin(a)-dz*cos(a)<-.025)return false;
   const b=create(p);
   b.y=p.base+.064;
   KickMotion.nudge(b,a,hypot(velocity.vx,velocity.vz),(dx*cos(a)+dz*sin(a))/.31);
   if(!enter(b))return false;
   lastHit=sim;
   if(b.fill)sfx('bonk',.15,b);
   else tone(751,260,.116,.077);
   return true
 }
 function remove(b){
   moving.delete(b.id);
   if(Online.active&&b.local&&!b.pending)Online.send({t:'kick.release',id:b.id,rev:b.rev})
 }
 function intercept(b,x,y,z){
   if(b.skipNPC>0||b.y>player.y+4||b.flat)return;
   const u=b.x-x,v=b.z-z,rr=u*u+v*v;
   let chosen=null,first=Infinity;
   function visit(n){
     if(n.playCatch&&(!b.ball&&(b.fill>0||n.playLeaving)))return;
     if(!Number.isFinite(n.a)||abs(x-n.x)>abs(u)+.98||abs(z-n.z)>abs(v)+.98||b.vy>1.7||!CityLife.npcs.canKick(n))return;
     // Sweep to the point in front of the ankle so a fast volley at 24 Hz
     // cannot tunnel through a rider before the next rendered frame.
     const sa=sin(n.a),ca=cos(n.a);
     const t=rr>.00001?clamp(((n.x+.44*sa-x)*u+(n.z+.44*ca-z)*v)/rr):1;
     if(t>=first)return;
     const dx=x+t*u-n.x,dz=z+t*v-n.z,py=mix(y,b.y,t);
     if(py<n.y-.17||py>n.y+.66)return;
     // Street NPCs face local +Z, while the player camera faces −Z.
     const front=dx*sa+dz*ca,side=dx*ca-dz*sa;
     if(front<.01||front>.79||abs(side)>.48||dx*b.vx+dz*b.vz>.68)return;
     chosen=n;first=t
   }
   for(const n of crowd)visit(n);
   CityLife.npcs.each(visit);
   if(chosen&&CityLife.npcs.react(chosen,b.ball?'ball':'can',b)){
     b.x=x+u*first;b.y=mix(y,b.y,first);b.z=z+v*first;
     if(!chosen.playCatch?.(b,player))KickMotion.pass(b,player.x,player.z,noise(),noise());
     sfx('bonk',.27);b.returns=(b.returns||0)+1
   }
 }
 function sample(dt){
   const p=player,v=velocity,dx=previous?p.x-previous.x:0,dz=previous?p.z-previous.z:0;
   if(dt>0&&hypot(dx,dz)<dt*14+.18){
     v.vx=damp(v.vx,dx/dt,18,dt);v.vz=damp(v.vz,dz/dt,18,dt)
   }else v.vx=v.vz=0;
   previous={x:p.x,z:p.z,ground:p.ground}
 }
 function tick(dt){
   if(!guard||guard.ended||Online.arena)return;
   const landing=previous&&!previous.ground&&player.ground;
   sample(dt);watchArea();
   if(sim-scan>.77||sim<scan||hypot(player.x-prevPX,player.z-prevPZ)>32){
     scan=sim;prevPX=player.x;prevPZ=player.z;
     if(!vehicle&&!player.fly&&!player.swim&&!Subway.active())scatter()
   }
   if(player.ground&&!vehicle&&(landing||player.speed>.36)&&sim-lastHit>.21&&usable()){
     for(const p of FlipSites.nearby()){
       if(p.type!=='can'||!p.loose||p.moved?.flat||abs(p.base-player.y)>.127)continue;
       const d=blip(p,player);
       if(d<.208&&landing){stomp(p);break}
       if(d<.433&&toe(p))break
     }
   }
   for(const b of moving.values()){
     if(b.pending&&now()-b.stamp>1.36||sim-b.last>151||blip(b,player)>137){
       moving.delete(b.id);continue
     }
     if(b.rest){
       if(b.pitch&&own(b)&&sim-b.last>17){b.pitch.b.reset=.916;remove(b)}
       continue
     }
     const x=b.x,y=b.y,z=b.z;
     if(!own(b)){
       if(now()-b.stamp>.23)continue;
       b.x+=b.vx*dt;b.z+=b.vz*dt;b.y=max(b.y+b.vy*dt,terrain(b.x,b.z,b.y,.064)+KickMotion.radius(b));b.vy-=10.28*dt;
       b.spin+=hypot(b.vx,b.vz)*dt*6;continue
     }
     if(b.passWait>0){
       b.passWait-=dt;
       if(b.passWait<=0){b.resumePass();b.resumePass=null}
     }else KickMotion.step(b,min(dt,.093),world);
     if(b.lost){remove(b);continue}
     if(b.pitch&&scoreStreetPitch(b.pitch,b,x,z)){remove(b);continue}
     if(b.age<12)intercept(b,x,y,z);
     if(Online.active&&!b.pending&&(b.rest||now()-b.stamp>.101)){
       b.stamp=now();Online.send({t:'kick.frame',id:b.id,rev:b.rev,body:KickMotion.pack(b)})
     }
   }
 }
 function receive(m){
   if(m.t==='kick.watch'){
     for(const r of m.rows)receive(r);
     return
   }
   const id=m.id,p=moving.get(id);
   if(m.t==='kick.clear'){if(p&&p.rev<=m.rev)moving.delete(id);return}
   if(!Array.isArray(m.body)||!['kick.state','kick.start','kick.correct'].includes(m.t)||p&&p.rev>m.rev)return;
   const local=m.owner===Online.me?.id;
   const peer=!local&&m.t==='kick.start'&&Online.peers?.get(m.owner);
   if(peer&&!peer.ride&&!m.body[10]){
     peer.streetKickUntil=sim+.31;
     peer.streetKickSide=(m.body[0]-peer.x)*cos(peer.a)+(m.body[2]-peer.z)*sin(peer.a)<0?-1:1
   }
   if(p?.pending&&m.t==='kick.start'&&local){
     p.rev=m.rev;p.pending=false;p.fill=m.fill;p.stamp=now();
     if(p.rest&&!m.body[10])Online.send({t:'kick.frame',id,rev:p.rev,body:KickMotion.pack(p)});
     return
   }
   if(p&&local&&p.local&&p.rev===m.rev&&m.t==='kick.state')return;
   const b=create({id,rev:m.rev,ball:isBall(id),fill:m.fill});
   KickMotion.unpack(b,m.body);b.local=local;b.stamp=now();
   if(b.pitch){b.ox=b.x;b.oz=b.z}
   if(p?.rev===b.rev&&!b.rest&&hypot(p.x-b.x,p.z-b.z)<2.1){
     b.x=mix(b.x,p.x,.22);b.z=mix(b.z,p.z,.22);b.y=mix(b.y,p.y,.22)
   }
   moving.set(id,b)
 }
 // Reuse the original street pitch panels and the orange drink's brushed
// aluminium. Recycle the same small pool of balls from one block to another.
function draw(){
  let index=0;
  const visible=guard&&!guard.ended&&!guard.awaitStart&&!Online.arena&&!director&&gate!=='home';
  function render(b){
    if(!visible||b.lost||abs(b.x-camera.position.x)>87||abs(b.z-camera.position.z)>87||abs(b.y-camera.position.y)>61)return;
    if(b.ball){
      const m=meshes[index]??=new T.Mesh(fieldMeshes[0].geometry,ballMaterial);
      if(!m.parent)scene.add(m);
      index++;m.visible=true;m.position.set(b.x,b.y,b.z);
      m.rotation.set(b.spin*.69,b.yaw||0,b.spin*.726);
      if(blip(b,player)<9&&b.y-player.y<.4)ringFloorCross(b)
    }else if(!b.rest||b.flat)FlipArt.tin(b,surface(b.x,b.z,b.y,KickMotion.radius(b)))
  }
  if(visible){
    for(const b of balls.values())if(!hidden(b.id))render(b);
    for(const b of moving.values())render(b)
  }
  for(let i=index;i<meshes.length;i++)meshes[i].visible=false;
}
// Run after the ordinary HUD, so even the first frame has the actual E
// button rectangle. Keep the two controls independent under either thumb.
function paint(){
  const p=!mutedUI&&near();
  if(!p){if(button&&!button.hidden)button.hidden=true;return}
  if(!button){
    button=document.createElement('button');button.type='button';button.id='streetKick';
    button.innerHTML='<kbd></kbd><span></span>';
    const act=()=>typeof SceneKeys!=='undefined'&&SceneKeys.enabled()?SceneKeys.invoke('kick'):kickOne('foot');
    button.onpointerdown=e=>{e.stopPropagation();e.preventDefault();act()};
    button.onclick=e=>{if(!e.detail)act()};
    document.body.append(button)
  }
  const key=padActive?(typeof SceneKeys!=='undefined'&&SceneKeys.padKick?.()||'Y'):
    touchUI?'':typeof SceneKeys==='undefined'?'F':SceneKeys.label('kick','F');
  if(!key&&!padActive&&!touchUI&&p.pitch&&nearPitchBall()===p.pitch){button.hidden=true;return}
  const air=p.y-player.y>.58&&p.rest===false;
  const label=air?lang('空中补踢','Volley'):p.ball?lang('踢足球','Kick ball'):lang('踢罐子','Kick can');
  if(button.firstChild.textContent!==key)button.firstChild.textContent=key;
  if(button.lastChild.textContent!==label)button.lastChild.textContent=label;
  if(button.firstChild.hidden!==!key)button.firstChild.hidden=!key;
  if(button.hidden)button.hidden=false;
  const stop=$('streetAction'),anchor=stop?.dataset.action==='main'&&!stop.hidden&&stop.getBoundingClientRect();
  const q=projected(p.x,p.y+.35,p.z);
  const w=button.offsetWidth*.5,h=button.offsetHeight*.5;
  const dx=w+9,dy=h+9;
  const anchorPoint=StreetHud.actionPoint({...q,y:q.y+h},w*2,h*2);
  let x=anchorPoint.x,y=anchorPoint.y-h;
  const spots=[],obstacles=[];
  if(anchor&&anchor.width&&anchor.height){
    const cx=anchor.left+anchor.width*.5,cy=anchor.top+anchor.height*.5;
    obstacles.push(anchor);
    spots.push([anchor.right+dx,cy],[anchor.left-dx,cy],[cx,anchor.top-dy],[cx,anchor.bottom+dy])
  }
  if(touchUI){
    // In chase view the original banner can sit on top of the ball.
    // Leave a finger-sized opening for a directional drag on the mesh.
    if(p.ball){
      const center=projected(p.x,p.y,p.z);
      if(center.in){
        obstacles.push({left:center.x-22,right:center.x+22,top:center.y-20,bottom:center.y+22});
        spots.unshift([center.x,center.y-20-dy])
      }
    }
    for(const id of ['mobTalk','mobBoard','fireTouch','aimTouch','leap','descend','stick']){
      const rect=$(id)?.getBoundingClientRect();
      if(rect?.width&&rect.height)obstacles.push(rect)
    }
  }
  for(const id of ['flipExtra','streetVoice','marketVoice','speech','streetPlay']){
    const el=$(id);
    if(!el||el.hidden)continue;
    const rect=el.getBoundingClientRect();
    if(rect.width&&rect.height)obstacles.push(rect)
  }
  spots.push([x,y],[x,y-dy*2],[x,y+dy*2],[W*.5,H*.36],[W*.5,H*.62]);
  for(const [a,b] of spots){
    const pt=StreetHud.actionPoint({x:a,y:b+h},w*2,h*2),u=pt.x,v=pt.y-h;
    if(u<w+6||u>W-w-6||v<h+12||v>H-h-22)continue;
    if(obstacles.some(r=>u+w+4>r.left&&u-w-4<r.right&&v+h+4>r.top&&v-h-4<r.bottom))continue;
    x=u;y=v;break
  }
  const left=round(x)+'px',top=round(y)+'px';
  if(button.style.left!==left)button.style.left=left;
  if(button.style.top!==top)button.style.top=top
}

 return {near,kick:kickOne,touchBalls,hidden,drinks,reset,draw,paint,tick,receive,ball,states:moving,loose:balls,
   fromPitch(p){const id='field/'+fieldPlay.indexOf(p);return kickOne('foot',{...(moving.get(id)||p.b),pitch:p,id,ball:true})},
   activePitch(p){return moving.get('field/'+fieldPlay.indexOf(p))}}
})();
