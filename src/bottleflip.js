// A street diversion. No economy, item ownership or account writes.
const BottleFlip=(()=>{
 /* @include gameplay/bottle-physics.js */
 /* @include gameplay/bottle-sites.js */
 /* @include gameplay/bottle-art.js */
 /* @include gameplay/bottle-sound.js */
 /* @include gameplay/bottle-panel.js */
 let game=null,lastNoLane=-10,kicks;
 /* @include gameplay/kick-motion.js */
 /* @include gameplay/street-kick.js */
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const fresh=s=>s===game&&gate==='bottle';
 function reset(){game=null;kicks.reset();FlipSites.reset();FlipPanel.offer(null);CityLife.endBottle()}
 function leave(){
   if(gate!=='bottle')return;
   game=null;CityLife.endBottle();closeSheet();cool=max(.17,cool);
   reflectDirty=true;viewCamera(.01)
 }
 if(typeof MiniExit!=='undefined')MiniExit.bind('bottle',()=>{
   const s=game;
   return s&&{title:['退出扔瓶子？','Leave Bottle Flip?'],valid:()=>game===s,pause:()=>cancel(),leave}
 });
 function open(p){
   if(game||!p||gate||paused||hudPause||!FlipSites.street()||!FlipSites.valid(p.o))return false;
   if(p.kind==='empty'&&(!p.o.settled||p.o.owner!==guard))return false;
   if(blip(p,player)>p.reach||!stationClear(p))return false;
   const lane=FlipSites.lane(p,CityLife.bottleRoom);
   if(!lane){
     if(sim-lastNoLane>3||sim<lastNoLane)tip(lang('附近没有平整的落脚点','No level ground nearby'));
     lastNoLane=sim;return false
   }
   if(lane.turn){player.a=lane.a;viewChanged=true}
   const kind=p.type||'water';
   const s=game={source:p,lane,kind,fill:FlipSites.fill(p),player,guard,
     home:{x:player.x,y:player.y,z:player.z},style:People.of(player),phase:'ready',
     t:0,power:0,take:0,holder:null,body:null,
     say:lang('翻一圈，让瓶底先着地','Land it on its base')};
   bootSound();
   openSheet('bottle',FlipPanel.markup(s));
   FlipPanel.bind(s);FlipPanel.offer(null);
   tone(282,431,.107,.093);
   reflectDirty=true;
   return true
 }
 function extraTarget(){
   if(gate||paused||hudPause||!FlipSites.street())return null;
   const empty=Leisure.loose()&&Leisure.nearestBottle(null,-Infinity,0);
   return empty||FlipSites.find()
 }
 // Borrowing an empty bottle remains distinct from picking it up. A
 // regular drink needs no second shortcut when it is already the main action.
 function alternate(p,stop){return p&&(p.kind==='empty'||p!==stop)?p:null}
 function extraLabel(p){return p.kind==='empty'?lang('扔空瓶','Flip empty bottle'):lang('扔瓶子','Flip bottle')}
 function extra(expected){
   const target=extraTarget();
   if(!target||expected&&(target!==expected||!alternate(target,nearestStop())))return false;
   open(target);return true
 }
 function sceneKeys(add,ctx){
   if(!ctx.guard||ctx.vehicle)return;
   const p=alternate(extraTarget(),ctx.stop);
   if(p)add('flip-extra',27,e=>!e.repeat&&ctx.guard===guard&&extra(p),p,null,extraLabel(p))
 }
 function start(s,phase){s.phase=phase;s.t=0;FlipPanel.paint(s)}
 function grip(s,p=s.power){
   return {x:-.354-.117*p,y:.435-.105*p+.004*sin(sim*3.4),z:.036,a:-.143-.314*p,pitch:0}
 }
 function releasePose(s){
   const com=FlipPhysics.mass(s.kind,s.fill).com;
   return {x:-.231+com*sin(.092),y:.548+com*(1-cos(.092)),z:0,a:-.092,pitch:0}
 }
 function between(a,b,u){
   return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),z:mix(a.z,b.z,u),
     a:a.a+ang(a.a,b.a)*u,pitch:mix(a.pitch,b.pitch,u)}
 }
 function pose(s){
   const b=s.body;
   if(b)return {x:b.x-b.com*sin(b.a),y:b.y-b.com*cos(b.a)+FlipSites.floorOn(s.lane,b.x)-s.lane.base,
     z:0,a:b.a,pitch:0};
   if(s.phase==='launch'){
     // Lead with the hand, snap the wrist as the fingers open. Finish at
     // the same centre of mass and attitude as the first free-flight step.
     const u=clamp(s.t/.132),end=releasePose(s),p=between(s.from,end,u*u);
     p.x=mix(s.from.x,end.x,u*u*(2.42-1.42*u));
     p.a-=.085*sin(PI*u);
     return p
   }
   const rest=grip(s);
   if(s.phase==='sip'){
     const k=smooth(s.t/.27)-smooth((s.t-.46)/.29);
     return between(rest,{x:-.064,y:.785,z:.418,a:-.41,pitch:1.685},k)
   }
   if(s.from&&s.phase==='charge')return between(s.from,rest,smooth(s.t/.144));
   return rest
 }
 function press(who){
   const s=game;
   if(!fresh(s)||!['ready','landed'].includes(s.phase))return false;
   if(s.phase==='landed'){
     CityLife.endCheers('bottle');
     const q=s.lane;
     CityLife.watchBottle({x:q.x,y:q.base,z:q.z},q.view,null)
   }
   s.from=s.body?pose(s):null;s.body=null;s.holder=who;s.power=0;
   start(s,'charge');tone(254,373,.088,.072);
   return true
 }
 function cancel(who){
   const s=game;
   if(!s||!fresh(s)||s.phase!=='charge'||who&&s.holder!==who)return;
   s.holder=null;s.body=s.from=null;s.power=0;
   s.say=lang('这把没扔，重新蓄力','Charge cancelled');
   start(s,'ready')
 }
 function release(who){
   const s=game;
   if(!s||!fresh(s)||s.phase!=='charge'||s.holder!==who)return;
   s.from=pose(s);s.holder=null;s.take++;
   start(s,'launch');hiss(460,1380,.143,.275)
 }
 function sip(){
   const s=game;
   if(!s||!fresh(s)||!s.fill||!['ready','landed'].includes(s.phase))return;
   CityLife.endCheers('bottle');
   s.body=s.from=null;s.power=0;s.drunk=false;
   start(s,'sip')
 }
 function capWitnesses(pos){
   const people=[],speaker=CityLife.inspect().voice?.n;
   function nearby(n){
     if(!n||n===speaker||n.dead||n.fallen||abs(n.y-pos.y)>1.46||blip(n,pos)>10||people.includes(n))return;
     people.push(n)
   }
   for(const n of crowd)nearby(n);
   CityLife.npcs?.each(nearby);
   let count=0;
   for(const n of people.sort((a,b)=>blip(a,pos)-blip(b,pos))){
     if(CityLife.npcs?.react?.(n,'cap',pos)&&++count===3)break
   }
 }
 function finish(s){
   const b=s.body;
   if(b.stood){
     s.say=lang('卧槽，成功了','Whoa, nailed it!');
     FlipSound.cheer(s.take);
   }else s.say=lang('喔嚯，再来！','Oops! One more!');
   const q=s.lane,pos={x:q.x+q.co*b.x,y:q.base,z:q.z-q.si*b.x};
   const applause=b.stood&&CityLife.cheer('bottle',pos);
   if(b.inverted)capWitnesses(pos);
   if(!applause)CityLife.watchBottle(pos,q.view,b.stood);
   start(s,'landed')
 }
 function tick(dt){
   kicks.tick(dt);
   const s=game;
   if(!s)return;
   if(!fresh(s)){game=null;return}
   if(s.guard!==guard||s.player!==player||!FlipSites.street()||blip(player,s.home)>.79||
     abs(player.y-s.home.y)>.48||!FlipSites.valid(s.source.o)||s.source.kind==='empty'&&s.source.o.t>105){
     leave();return
   }
   if(typeof MiniExit!=='undefined'&&MiniExit.active('bottle'))return;
   if(s.holder==='pad'&&!padActive)cancel('pad');
   s.t+=dt;
   if(s.phase==='charge'){
     s.power=FlipPhysics.strength(s.t);
   }else if(s.phase==='sip'){
     if(!s.drunk&&s.t>=.296){
       s.drunk=true;FlipSites.sip(s.source);s.fill=FlipSites.fill(s.source);
       FlipSound.sip()
     }
     if(s.t>=.755){
       s.say=s.fill===1?lang('只剩一口，试试手感','One sip left. Try a flip'):
         s.fill?lang('重心变了，再扔一回','The balance changed. Try again'):
         lang('空瓶子了，试试这手感','Empty. Give it a spin!');
       start(s,'ready')
     }
   }else if(s.phase==='launch'&&s.t>=.132){
     const extra=s.t-.132;
     s.body=FlipPhysics.launch(s.kind,s.fill,s.power);
     start(s,'flight');FlipPhysics.advance(s.body,extra)
   }else if(s.phase==='flight'){
     const b=FlipPhysics.advance(s.body,dt);
     FlipSound.hit(b);
     if(b.settled)finish(s)
   }
   FlipPanel.paint(s)
 }
 // Frame all four silhouettes at pickup, including a full-power empty
 // bottle. A sip, a spectator and the next throw keep the same horizon.
 function framing(q){
   const {view,distance:d}=q,aspect=W/H;
   const y=view.height+d*view.rise,a=q.rot-view.rot,side=sin(a),across=cos(a);
   // The lane runs away from us unless we had to turn at a wall.
   const high=atan2(2.56-y,d-side*(side<0?-.26:.075));
   const low=atan2(y+.012,d-side*(side<0?-.85:.39));
   const top=aspect<1?.73:.942,bottom=W<720&&H>460||H<320?.405:.544;
   // Solve atan(top*k) + atan(bottom*k) = high + low. The off-centre
   // composition leaves the controls below the point of impact.
   const v=(top+bottom)/Math.tan(high+low);
   const k=(sqrt(v*v+4*top*bottom)-v)/(2*top*bottom);
   const pitch=Math.atan(k*bottom)-low;
   const width=(x,h,z)=>abs(x*across+z*side)/((d+x*side-z*across)*cos(pitch)+(h-y)*sin(pitch));
   const span=max(width(-.65,.56,.036*q.hand),width(.85,0,0),width(-.23,.74,.77*q.hand));
   const lens=max(k,span/(aspect*.94));
   return {w:W,h:H,at:V(q.x+view.si*d,q.base+y,q.z+view.co*d),
     target:V(q.x,q.base+y+d*Math.tan(pitch),q.z),fov:2*Math.atan(lens)*180/PI}
 }
 function eye(){
   const s=game;if(!s||!fresh(s))return false;
   if(s.shot?.w!==W||s.shot.h!==H)s.shot=framing(s.lane);
   const {at,target,fov}=s.shot;
   camera.position.copy(at);camera.lookAt(target);
   if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
   camera.updateMatrixWorld();viewChanged=false;
   return true
 }
 function drawGame(s){
   const q=s.lane,p=pose(s),b=s.body,{co,si}=q;
   const x=q.x+co*p.x+si*p.z*q.hand,z=q.z-si*p.x+co*p.z*q.hand;
   const sway=b?sin(b.a*2+.12)*.024*(b.settled?0:1):sin(p.a)*.15+sin(p.pitch)*.083;
   const spread=p.pitch>.085?-.001-smooth((p.pitch-.59)/1.07):b?.spread||0;
   FlipArt.drink(s.kind,s.fill,x,q.base+p.y,z,q.rot,p.a,spread,sway,p.pitch*q.hand,!!b?.settled);
   const u=p.x+sin(p.a)*FlipPhysics.types[s.kind].h*.454;
   FlipArt.footprint(q.x+co*u,FlipSites.floorOn(q,u),q.z-si*u,q.rot,s.kind,p.a);
   if(!b)FlipArt.hand(s,p);
   else if(b.t<.31){
     const l=clamp(b.t/.31),u=smooth(l);
     const gesture=releasePose(s);
     const flick=sin(l*PI);
     gesture.z+=.22*smooth(l*3.2);
     gesture.y+=.126*flick-.65*u;
     gesture.x+=.134*flick-.57*u;gesture.a+=.61*flick;
     FlipArt.hand(s,gesture,smooth(l*4))
   }
 }
 function draw(){
   kicks.draw();
   if(game&&gate!=='bottle')game=null;
   if(!guard||guard.awaitStart||Online.arena||director||gate==='home'){FlipPanel.offer(null);return}
   const s=game;
   let closest,dist=6.25;
   for(const p of FlipSites.nearby()){
     if(s?.source.id===p.id||abs(p.x-camera.position.x)>27||abs(p.z-camera.position.z)>27||
       abs(p.y-camera.position.y)>22)continue;
     // The loft pivot is the bottom centre, the interaction point and
     // contact shadow stay at the centre of the occupied footprint.
     const half=p.lying?FlipPhysics.types[p.type].h*.5:0,roll=p.lying?HPI:0;
     FlipArt.drink(p.type,FlipSites.fill(p),p.x-half*cos(p.yaw),p.lying?p.y:p.base,p.z+half*sin(p.yaw),p.yaw,roll,0,0,0,p.loose);
     FlipArt.footprint(p.x,p.base,p.z,p.yaw,p.type,roll);
     const d=blip(p,player);
     if(d<dist&&abs(p.y-player.y)<1.3){closest=p;dist=d}
   }
   if(s&&fresh(s)){drawGame(s);return}
   if(!gate&&!paused&&!hudPause&&(closest||Leisure.loose())&&FlipSites.street()){
     const p=extraTarget();
     if(closest&&!mutedUI&&stationClear(closest)&&dist>.36)
       InteractFX.spot(closest.x,closest.base,closest.z,player.a,.219,p===closest,clamp((6.25-dist)/2.3),true);
     FlipPanel.offer(p&&alternate(p,nearestStop()))
   }else FlipPanel.offer(null)
 }
 function pad(held,tap){
   if(!game||gate!=='bottle')return;
   if(tap(1)||tap(9))return leave();
   if(tap(2))return sip();
   if(tap(7)||tap(0))press('pad');
   if(!held(7)&&!held(0))release('pad')
 }
 function key(e){
   if(e.altKey||e.ctrlKey||e.metaKey)return false;
   const k=e.code;
   if(!game||gate!=='bottle')return false;
   if(k==='Tab'){
     e.preventDefault();
     const active=[...$('flipStage').querySelectorAll('button:not(:disabled)')];
     const i=active.indexOf(document.activeElement),d=e.shiftKey?-1:1;
     if(active.length)active[i===-1?(d>0?0:active.length-1):(i+d+active.length)%active.length].focus({preventScroll:true});
     return true
   }
   if(k==='Enter'&&(e.target===game.ui.flipSip||e.target===game.ui.flipBack))return true;
   e.preventDefault();
   if(!e.repeat){
     if(k==='Escape'||k==='KeyE')leave();
     else if(k==='KeyQ')sip();
     else if(k==='Space'||k==='Enter')press(k);
     else if(k==='KeyO')audioToggle()
   }
   return true
 }
 addEventListener('keyup',e=>{
   if(game&&gate==='bottle'&&game.holder===e.code){
     e.preventDefault();e.stopImmediatePropagation();release(e.code)
   }
 },true);
 addEventListener('blur',()=>cancel());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
 return {tick,draw,eye,pad,open,reset,near:FlipSites.find,sites:FlipSites.sites,aimed:FlipSites.aimed,
   kicks,holding:b=>gate==='bottle'&&game?.source.o===b,extra,sceneKeys,key,applaud:FlipSound.cheer}
})();
const StreetKick=BottleFlip.kicks;
