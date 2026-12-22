// A skateboard rolls through the same swept collision, gravity and landing
// contacts as a pedestrian. Only the drive and facing change while mounted.
const SkateStreet=(()=>{
 const spots=skateSpots().map((b,id)=>({...b,id})),close=new Map(),peers=new Map();
 const msg=(zh,en)=>window.parkLanguage?.en?en:zh;
 let hidden=new Map(),placed=new Map(),holding=false,op=null,seq=0,serial=0,next=0,zone=null;
 const sq=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
 const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
 const reach=2.23;
 function reset(){
   if(player?.skate)endRide();
   op=null;holding=false;hidden.clear();placed.clear();peers.clear();close.clear();
   zone=null;next=0;
   if(typeof SkateHud!=='undefined')SkateHud.reset()
 }
 function add(b){
   const key=(floor(b.x/48)+1000)*4096+floor(b.z/48);
   if(!close.has(key))close.set(key,[]);
   close.get(key).push(b)
 }
 function index(){
   close.clear();
   for(const b of spots)if(!hidden.has(b.id))add(b);
   for(const b of placed.values())add(b);
   zone=Online.active
 }
 function around(p,r,fn){
   if(zone!==Online.active)index();
   const u=floor((p.z-r)/48),v=floor((p.z+r)/48);
   for(let i=floor((p.x-r)/48);i<=floor((p.x+r)/48);i++)for(let j=u;j<=v;j++){
     const row=close.get((i+1000)*4096+j);
     if(row)for(const b of row)if(sq(p,b)<=r*r)fn(b)
   }
 }
 function update(){
   if(!guard||Online.arena||gate==='home')return;
   if(op&&performance.now()>op.at+4300){
     // A lost reply may already have committed. Retry just this sequence.
     if(!op.retry&&Online.connected){op.retry=true;op.at=performance.now();Online.send(op.data)}
     else{op=null;toast(msg('滑板状态正在同步','Waiting for board sync'))}
   }
   if(Online.active||sim<next)return;
   next=sim+1;
   let dirty=false;
   for(const [id,until] of hidden)if(until<=sim){hidden.delete(id);dirty=true}
   for(const [id,b] of placed)if(b.until<=sim){placed.delete(id);dirty=true}
   if(dirty)index()
 }
 function walking(bag=false){
   return !!guard&&!guard.ended&&!guard.awaitStart&&!Online.arena&&(!gate||bag&&gate==='pack')&&
    !(vehicle||race||shootout||director||viewer||player.stool||player.swim||player.fly||player.playSlide||player.down||
      player.volley||player.racket||player.skate||Takeover.active()||RiverSport.active()||Subway.active()||
      CampusCS.active()||Online.boards?.placing||CityLife.pan()||CityLife.sugar.focused())&&
    player.ground&&guard.hp>0&&(!Online.active||Online.connected&&Online.me?.hp>0&&!Online.me.ride&&!Online.me.activity)
 }
 function accessible(b){
   const o=player;
   if(abs(b.y-o.y)>1.05)return false;
   const steps=Math.ceil(Math.sqrt(sq(o,b))/.23);
   for(let i=1;i<steps;i++){
     const f=i/steps;
     if(obAt(o.x+(b.x-o.x)*f,o.y+.33+(b.y-o.y)*f,o.z+(b.z-o.z)*f,.064,.5,.025))return false
   }
   return true
 }
 function near(){
   if(!walking())return null;
   let choice=null,d=reach*reach;
   around(player,reach,b=>{
     const dd=sq(b,player);
     if(dd<=d&&accessible(b)){d=dd;choice=b}
   });
   // A requested vehicle can appear right on top of the west-gate board.
   // Give the deliberate summon the same priority on keyboard, touch and pad.
   if(choice&&guard.newRide&&(guard.newRide.wyrm||guard.rideHold>0)&&
      boardingTarget()===guard.newRide&&boardingVerb(guard.newRide))return null;
   return choice
 }
 function startRide(b){
   const o=player;
   if(o.skate?.seed===b.seed)return;
   o.skate={a:o.a,p:0,speed:0,push:0,turn:0,brake:0,fall:0,seed:b.seed,
     anchor:{x:o.x,y:o.y,z:o.z,a:o.a},time:0,repeat:0,energy:0};
   o.vx=o.vz=o.speed=0;o.gait=null;
   holding=aiming=handFire=fireKey=false;lastJump=-10;
   if(typeof SceneKeys!=='undefined')SceneKeys.invalidate()
 }
 function endRide(){
   const o=player;
   if(!o?.skate)return;
   holding=false;o.skate=null;o.speed=o.vx=o.vz=0;o.gait=null;
   lastJump=-10;cool=max(cool,.18);
   if(typeof BodyFacing!=='undefined')BodyFacing.reset(o);
   if(typeof SceneKeys!=='undefined')SceneKeys.invalidate();
   if(typeof SkateHud!=='undefined')SkateHud.reset()
 }
 function setBag(seed){
   const g=guard;
   if(!g||!Number.isSafeInteger(seed)||seed<0||(g.skateboard||0)===seed)return;
   g.skateboard=seed;
   if(seed)g.packNews=true;
   Pack.refresh(g);if(g.packCells)Pack.saveBelt(g)
 }
 function result(kind,why){
   const errors={
     full:['背包已满，先整理一下','Bag full · Make room first'],
     owned:['背包里已有滑板','Already carrying a board'],
     ground:['找块平地放滑板','Find clear, level pavement'],
     slow:['稍等一下再试','Try again in a moment'],
     storage:['滑板还未存好，请再试','Board not saved · Try again'],
     away:['走近滑板再试','Stand closer to the board'],
     busy:['这块板有人在用','This board is in use']
   };
   if(why){toast(msg(...(errors[why]||['滑板位置已变，请再试','The board moved · Try again'])));return}
   if(kind==='take')toast(msg('滑板已收入背包','Skateboard packed'));
   if(kind==='place')toast(msg('已放下滑板','Board set down'));
   if(kind)sfx('bonk',.26)
 }
 function receive(m){
   if(!guard||Online.arena)return;
   if(m.t==='skate.state'){
     hidden=new Map(m.hidden.map(id=>[id,Infinity]));
     placed=new Map(m.placed.map(b=>[b.id,b]));index();
     const seen=new Set();
     for(const r of m.riders){
       seen.add(r.id);
       if(peers.get(r.id)?.seed!==r.seed)peers.set(r.id,{seed:r.seed,push:0,speed:0,turn:0,brake:0,fall:0,time:-1})
     }
     for(const id of peers.keys())if(!seen.has(id))peers.delete(id)
   }else if(m.t==='skate.result'){
     if(!op||m.seq!==op.data.seq)return;
     const kind=op.kind;op=null;
     result(kind,m.ok?'':m.why||'missing')
     if(m.ok&&kind==='off'&&m.far&&m.board){
       const d=Math.round(Math.sqrt(sq(player,m.board)));
       toast(msg('这里无法停车，滑板已放回上板处 · '+d+' 米','No room here · Board returned to the start, '+d+' m away'),3.5)
     }
   }else return;
   setBag(m.bag);
   if(m.ride)startRide(m.ride);else if(player.skate)endRide()
 }
 function rest(b){
   const id=--serial;
   placed.set(id,{id,x:b.x,y:b.y,z:b.z,a:b.a,lean:0,seed:b.seed,until:sim+240});
   index()
 }
 // D4's west entrance includes a raised public arcade, with its own
 // walkable stair and ramp surface. Do not reject its crest as a rooftop.
 function surfaceOK(x,y,z){
   return Number.isFinite(y)&&(abs(y)<=.45||y>0&&y<=.78&&D4Access.inside(x,z))
 }
 function apply(kind,b){
   if(kind==='place'){rest(b);setBag(0)}
   else if(kind==='off'){
     const s=player.skate;
     const here=!player.swim&&player.ground&&surfaceOK(player.x,player.y,player.z)&&
       !overWater(player.x,player.z)&&!obAt(player.x,player.y+.025,player.z,.18,.4,.04);
     rest({...(here?player:s.anchor),a:s.a,seed:s.seed});endRide()
     if(!here)toast(msg('滑板已放回上板处','Board returned to where you started'))
   }else{
     if(b.id>=0)hidden.set(b.id,sim+180);else placed.delete(b.id);
     index();
     if(kind==='take')setBag(b.seed);else startRide(b)
   }
   result(kind,'');return true
 }
 function act(kind,b){
   if(op)return false;
   if(!Online.active)return apply(kind,b);
   if(!Online.connected)return false;
   const data={t:'skate.'+kind,seq:++seq};
   if(kind==='place')Object.assign(data,{x:b.x,y:b.y,z:b.z,a:b.a});
   else if(kind!=='off')data.id=b.id;
   Online.position(true);
   if(!Online.send(data))return false;
   op={kind,data,at:performance.now()};return true
 }
 function take(id){
   const b=near();if(!b||b.id!==id)return false;
   if(guard.skateboard){result(null,'owned');return false}
   return Pack.canGain(guard,'skate-0')&&act('take',b)
 }
 function ride(id){
   const b=near();return !!b&&b.id===id&&act('ride',b)
 }
 function off(){return !!player?.skate&&act('off')}
 function place(){
   if(op||!guard?.skateboard)return false;
   if(!walking(true)){toast(msg('先回到平地再放板','Return to level ground first'));return false}
   const o=player;
   for(const d of [1.18,.85,1.6])for(const yaw of [0,.62,-.62,1.17,-1.17]){
     const a=o.a+yaw,x=o.x+d*sin(a),z=o.z-d*cos(a),y=floorAt(x,o.y+.06,z,.15);
     const b={x,y,z,a:wrap(o.a),seed:guard.skateboard};
     if(!surfaceOK(x,y,z)||abs(y-o.y)>.28||!accessible(b))continue;
     let blocked=false;
     around(b,.92,()=>blocked=true);
     if(blocked||cars.some(c=>!c.dead&&abs(y-c.y)<1.1&&sq(c,b)<(.55+c.def.d*.5)**2))continue;
     for(const k of [-.36,0,.36]){
       const u=x+k*sin(o.a),v=z-k*cos(o.a);
       if(overWater(u,v)||abs(floorAt(u,y+.06,v,.12)-y)>.065||obAt(u,y+.025,v,.2,.53,.065)){
         blocked=true;break
       }
     }
     if(!blocked)return act('place',b)
   }
   result(null,'ground');return false
 }
 // The rear foot contacts the road over 30–69% of the animation. Integrate
 // a smooth impulse over that interval, independent of the display rate.
 function roll(s,x,z,stop,t,ground){
   const brake=stop?1:Math.max(0,-z);
   const power=brake>.02?0:Math.max(0,z);
   s.turn=damp(s.turn,x,10,t);
   s.brake=damp(s.brake,brake,19,t);
   s.repeat=Math.max(0,s.repeat-t);
   if(!ground||brake>.02){s.push=s.energy=0}
   if(ground&&power>.06&&s.push===0&&!s.repeat){
     s.push=.0001;s.energy=power;s.time=.66+.021*s.speed;
     s.repeat=s.time+Math.max(0,s.speed-6)*.115
   }
   if(s.push){
     const last=s.push,next=Math.min(1,last+t/s.time);
     const stroke=v=>{const u=clamp((v-.30)/.39);return u*u*(3-2*u)};
     const drive=2.14*Math.max(.26,1-s.speed*.086)*s.energy;
     s.speed+=drive*(stroke(next)-stroke(last));
     s.push=next<1?next:0
   }
   if(ground){
     const loss=.30+.0045*s.speed*s.speed+.19*Math.abs(s.turn)+5.45*brake;
     s.speed=clamp(s.speed-t*loss,0,8.85)
   }
   const turn=ground?s.turn*t*clamp(.68+s.speed*.38,.68,2.04)/(1+.058*s.speed):0;
   s.a=wrap(s.a+turn);
   return turn
 }
 function drive(o,x,z,t){
   const s=o.skate;
   if(!s)return;
   const stop=holding||gate||paused||hudPause||stun>0||isDown('Space')||op?.kind==='off';
   const yaw=roll(s,stop?0:x,z,!!stop,t,o.ground);
   o.a+=yaw;
   o.walking=false;
   aiming=handFire=fireKey=false;
   o.speed=s.speed;o.vx=sin(s.a)*s.speed;o.vz=-cos(s.a)*s.speed
 }
 function after(o,x,z,t){
   const s=o.skate;
   if(!s)return;
   const u=(o.x-x)*sin(s.a)-(o.z-z)*cos(s.a);
   // A push against masonry must never bank a burst for after the turn.
   if(u<t*s.speed*.75)s.speed=max(0,u/max(.0001,t));
   o.speed=s.speed;
   if(o.swim||o.stool||o.fly||o.down||stun>0||o.y<-.54)off()
 }
 function peer(p){
   const q=peers.get(p.id);
   if(!q||!p.hp||p.ride||p.activity||!Online.active||Online.arena)return null;
   const v=p.speed||0,dt=clamp(sim-q.time,0,.15);
   if(dt>0){
     q.turn=damp(q.turn,q.a==null?0:clamp(wrap(p.a-q.a)/dt,-1,1),8,dt);
     q.brake=damp(q.brake,q.speed-v>dt*2.7?1:0,9,dt);
     if(!q.push&&v>q.speed+.012&&v>.1)q.push=.24;
     if(q.push){q.push+=dt/(.66+.021*v);if(q.push>=1)q.push=0}
     q.a=p.a;q.speed=v;q.time=sim
   }
   return q
 }
 function sceneKeys(add){
   if(player?.skate){
     add('skate-off',0,off,player.skate,null,'下滑板','F');return true
   }
   const b=near();if(!b)return false;
   add('skate-pick',-4,()=>take(b.id),b.id,null,'收入背包','E');
   add('skate-ride',-3,()=>ride(b.id),b.id,null,'滑滑板','F');
   return true
 }
 function draw(){
   if(!guard||Online.arena||gate==='home'||director||typeof SkateArt==='undefined')return;
   around(camera.position,67,b=>{
     if(abs(b.y-camera.position.y)<40)SkateArt.board(b.x,b.y,b.z,b.a,b.lean,b.seed)
   });
   if(player.skate&&modeCam===0&&!vehicle)SkateArt.board(player.x,player.y,player.z,player.skate.a,0,player.skate.seed)
 }
 return {take,ride,place,off,near,drive,after,sceneKeys,receive,peer,reset,update,draw,
   brake:v=>holding=!!v,busy:()=>!!op}
})();
/* @include ui/skate-hud.js */
