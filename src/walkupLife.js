// Apartment furniture stays in its streamed floor. A visit stores a stable
// room address and one return point, never a second invisible chair collider.
const WalkupLife=(()=>{
 const text=(cn,en)=>window.parkLanguage.en?en:cn;
 const online=()=>!Online.active||Online.connected&&Online.me?.hp>0&&!Online.me.ride&&!Online.me.activity;
 const tvVerb=p=>Online.homeRest.television(p.id)?text('关闭电视','TV off'):text('打开电视','TV on');
 /* @include gameplay/dorm-bunks.js */
 /* @include gameplay/dorm-seat.js */
 /* @include gameplay/walkup-furniture.js */
 function near(extend=0){
   if(!guard||guard.ended||guard.awaitStart||guard.hp<=0||Online.arena||!online()||
      !player.ground||player.stool||player.fly||player.swim||player.down||stun>0||vehicle||
      gate||paused||hudPause||viewer||director||race||shootout||Subway.active()||Takeover.active()||CampusCS.active())return;
   return find(player,extend,Online.active?Online.homeRest.occupied:null)
 }
 function tick(){
   if(!guard||!player||Online.arena||!Online.homeRest?.activeTV||player.fly||vehicle)return;
   const room=CDRoads.walkUps.flat(player);if(!room||zone(room)!=='lounge')return;
   const screen=furniture(room).tv;
   if(intact(screen)&&Online.homeRest.television(screen.id))
     ChengduHomes.showFlat(screen,Online.homeRest.tvSeconds(screen.id))
 }
 function toggle(p){
   if(!intact(p)||!online()||gate||paused||hudPause||guard?.ended||player.down)return false;
   if(!Online.homeRest.toggle(p.id))return false;
   sfx('click',.34);return true
 }
 function remote(q){
   return q?.p?.kind==='flatSeat'&&q.p.sofa&&q===player.stool&&intact(q.p.group.tv)&&q.p.group.tv
 }
 function press(q){
   const tv=remote(q);return !!tv&&toggle(tv)
 }
 function sceneKeys(add,q){
   const tv=remote(q);
   if(tv)add('flatTV',40,()=>press(q),tv.id,null,tvVerb(tv))
 }
 function use(p){
   if(!p||p.id!==near()?.id)return false;
   if(p.fixture==='tv')return toggle(p);
   if(!Online.homeRest.start(p.fixture,p.id))return false;
   const {x,z,base,face,group}=p;
   const q=player.stool={p,x,z,back:[player.x,player.z,player.y],look:[player.a,player.p],
     yaw:atan2(sin(face),-cos(face)),online:Online.active,hp:guard.hp,hits:guard.received};
   Leisure.settle(q,'bench',base,face);
   // Look across the room at the actual screen. Shallow plans put the
   // console on the other wall so it can leave the doorway clear.
   const tv=group.tv,look=p.sofa?atan2(tv.x-x,z-tv.z):q.yaw;
   const pitch=p.sofa?atan2(tv.y-base-1.35,max(.1,blip(p,tv))):-.09;
   q.tvLook=q.yaw+ang(q.yaw,look);q.tvPitch=pitch;q.tvFocus=0;
   q.views=[{a:q.tvLook,p:pitch},{a:q.yaw,p:-.09}];
   const v=q.views[modeCam?1:0];
   Object.assign(player,{x,z,y:base,a:v.a,p:v.p,vy:0,vx:0,vz:0,speed:0,ground:true,step:0});
   if(!Online.homeRest.settle()){standUp(true);return false}
   viewCamera(.025);return true
 }
 function step(q,t){
   if(q.p.sofa){
     const tv=remote(q);
     q.tvFocus=clamp(q.tvFocus+(tv&&Online.homeRest.television(tv.id)?1:-1)*t/.68)
   }
   return online()&&q.online===Online.active&&!Online.arena&&!guard.awaitStart&&guard.hp>0&&
     !(guard.hp<q.hp||guard.received>q.hits||player.down||stun>0)&&intact(q.p)&&Online.homeRest.step(q,t)
 }
 function leave(q){
   hide();
   if(vehicle||blip(player,q)>.53||abs(player.y-q.base)>.55)return Online.homeRest.stop();
   const [x,z,y]=q.back;
   // Never snap an upstairs avatar onto the roof when standing up. If
   // a cut removed the old floor, gravity takes over at the return point.
   let fallback;
   const tryExit=(x,z)=>{
     const deck=floorAt(x,y+.08,z,.29);
     if(!Number.isFinite(deck)||abs(deck-y)>.26||obAt(x,deck+.025,z,.29,1.72,.39))return;
     const o={x,z,y:deck+.013,ground:true};
     fallback??=o;
     if(cars.some(c=>!c.dead&&abs(c.y-y)<1.95&&blip(c,o)<1.39))return;
     if(Online.active)for(const other of Online.peers.values())
       if(!other.offline&&other.hp>0&&abs(other.y-y)<1.7&&blip(other,o)<.61)return;
     return o
   };
   let exit=tryExit(x,z);
   for(let i=0;!exit&&i<8;i++)exit=tryExit(x+.643*sin(i*PI/4),z+.643*cos(i*PI/4));
   Object.assign(player,{vy:0},exit||fallback||{x,z,y,ground:false});
   Online.homeRest.stop()
 }
 function hint(q){
   if(remote(q))return '';
   if(touchUI)return text('走动或点起身','Move or tap Stand');
   return (padActive?'→':'E')+text(' 或走动起身',' or move to stand')
 }
 function frameTV(q){
   const tv=remote(q);
   if(!tv||!q.tvFocus)return 64;
   const da=ang(q.tvLook,player.a),dp=player.p-q.tvPitch,t=q.tvFocus;
   const turn=clamp(1.36-hypot(da,dp)*2.96);
   const follow=turn*turn*(3-2*turn)*t*t*(3-2*t);
   if(!follow)return 64;
   // Side-wall sets on shallow lots face along the front wall. Glide
   // through the clear lounge to a point in front of that actual screen,
   // keeping the door jamb, screen and moving camera in the same flat.
   const eye=camera.position;
   if(tv.nz){
     const dist=min(1.32,tv.box.flat.split-tv.v-.23);
     eye.x=mix(eye.x,tv.x+sin(tv.face)*dist,follow);
     eye.z=mix(eye.z,tv.z+cos(tv.face)*dist,follow);
     eye.y=mix(eye.y,tv.y+.079,follow)
   }
   const d=max(.25,blip(eye,tv)),yaw=atan2(tv.x-eye.x,eye.z-tv.z);
   const pitch=atan2(tv.y-eye.y,d);
   camera.rotation.set(mix(player.p,pitch+dp,follow),-player.a-ang(player.a,yaw+da)*follow,0,'YXZ');
   return mix(64,clamp(2*atan2(tv.width*.56,d)*180/PI,13,72),follow)
 }
 let bubble=null;
 function hide(){if(bubble)bubble.hidden=true}
 function snore(q){
   const beat=(q.age-.86)%3.6;
   if(q.age<.86||beat>2.32||gate||viewer||mutedUI)return hide();
   const head=projected(q.x-sin(q.face)*.67,q.base+(q.p.bunkLift||0)+1.23,q.z-cos(q.face)*.67);
   const at=head.in;
   const x=at?clamp(head.x-12,54,W-55):W*.55,y=at?clamp(head.y-6,111,H-91):H*.42;
   if(!bubble){
     bubble=document.createElement('span');bubble.id='flatSleep';
     $('battle').append(bubble)
   }
   const words=text('呼呼呼…','Zzz…');
   if(bubble.textContent!==words)bubble.textContent=words;
   bubble.style.left=round(x)+'px';bubble.style.top=round(y-7*beat)+'px';bubble.hidden=false
 }
 function status(q){
   const tv=remote(q),btn=$('fireTouch');
   const name=q.p.bunkLift?q.p.title:q.p.sofa?text('沙发','Sofa'):text('卧室','Bedroom');
   put('leisureName',name);
   if(tv){
     const verb=tvVerb(tv),key=padActive?'RT':touchUI?'':SceneKeys.label('flatTV','F');
     if(touchUI){
       const fit=Online.homeRest.television(tv.id)?text('关电视','Off'):text('开电视','On');
       if(btn.dataset.fit!==fit){btn.dataset.fit=fit;btn.setAttribute('aria-label',verb)}
     }
     const stand=key?(padActive?'→':'E')+text(' 起身',' Stand'):'';
     return {ratio:1,detail:key?key+' '+verb+'　'+stand:verb}
   }
   if(q.p.sofa){
     delete btn.dataset.fit;btn.removeAttribute('aria-label');
     return {ratio:1,detail:text('休息中','Resting')}
   }
   snore(q);
   return {ratio:clamp(q.age/6),detail:q.done?text('精力 ','Energy ')+(guard.energy||0):
     text('小睡中　','Napping · ')+min(6,floor(q.age))+' / 6 '+text('秒','s')}
 }
 return {near,use,tick,step,leave,hint,status,hide,press,sceneKeys,peer,frameTV}
})();
