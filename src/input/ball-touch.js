// Touch only owns a press which started on a live sports target. Other
// canvas presses still belong to the camera, and the stick owns its own ID.
const BallTouch=(()=>{
 let hold=null,arrow=null;
 function ready(){
   return touchUI&&!padActive&&guard&&!guard.ended&&!guard.awaitStart&&guard.hp>0&&player&&!player.down&&
     !gate&&!paused&&!hudPause&&!cursorPanel&&!director&&!viewer&&!race&&!vehicle&&!shootout&&
     !player.fly&&!player.stool&&!player.swim&&!Online.arena&&!Online.boards?.placing&&
     (!Online.active||Online.connected&&Online.me?.hp>0&&!Online.me.activity)&&
     !Subway.active()&&!CampusCS.active()&&!RiverSport.active()&&!Takeover.active()&&
     !isPlacing(guard)&&!OrbTeam.held()&&!StreetPlay.hands()&&!Leisure.current()
 }
 function choices(){
   const list=StreetKick.touchBalls();
   const c=basketTouch(),r=Tennis.touchTarget?.();
   if(c)list.push(c);
   if(r)list.push(r);
   return list
 }
 function clear(o,p){
   const v=V(p.x-o.x,p.y-o.y,p.z-o.z),d=v.length();
   if(d<=.09)return true;
   const hit=scanRay(o,v.normalize(),d,false,true);
   return hit.d>=d-.07||!!p.o&&hit.o===p.o
 }
 function visible(p,label){
   return stationClear(p)&&(label||clear(camera.position,p))
 }
 // The existing caption is transparent to pointer events. Only accept its
 // own current badminton action, never an unrelated neighbour's caption.
 function caption(t,x,y){
   if(t.kind!=='shuttle'||!StreetPlay.active('e')||
      'racket-'+StreetPlay.inspect().selected?.shuttleCourt?.id!==t.id)return false;
   const panel=$('streetPlay'),rect=panel&&!panel.hidden&&panel.firstElementChild?.getBoundingClientRect();
   return rect?.width>0&&x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom
 }
 // Test a world-space sphere and the actual projected ground disc. The
 // ground circle is strongly foreshortened when viewed from a low camera.
 function hit(p,dir){
   const o=camera.position,dx=p.x-o.x,dy=p.y-o.y,dz=p.z-o.z;
   const d=dx*dir.x+dy*dir.y+dz*dir.z;
   if(d<=0)return Infinity;
   const miss=hypot(dx-dir.x*d,dy-dir.y*d,dz-dir.z*d);
   const pixel=2*d/(H*camera.projectionMatrix.elements[5]);
   if(miss<=max(p.r+5*pixel,17*pixel))return miss/d;
   if(p.ringR&&dir.y<-.0001){
     const t=(p.ringY+.036-o.y)/dir.y;
     if(t>0&&hypot(dx-dir.x*t,dz-dir.z*t)<=p.ringR)return 1+miss/d
   }
   return Infinity
 }
 function pick(x,y){
   const list=choices();
   if(!list.length)return;
   const dir=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(camera.position).normalize();
   let best,score=Infinity;
   for(const t of list){
     const label=caption(t,x,y);
     for(let i=0;i<t.points.length;i++){
       const p=t.points[i],rank=label?-1:hit(p,dir);
       if(rank>=score||!label&&blip(player,p)>4.2||!visible(p,label))continue;
       score=rank;best={kind:t.kind,id:t.id,rev:t.rev,i,label,point:p}
     }
   }
   return best
 }
 function consume(e){e.preventDefault();e.stopImmediatePropagation()}
 function down(e){
   if(e.pointerType!=='touch'||e.button!==0||!ready()||pressing)return;
   if(hold){consume(e);return}
   const x=e.clientX,y=e.clientY,p=pick(x,y);
   if(!p)return;
   consume(e);bootSound();
   const m=camera.matrixWorld.elements;
   hold={...p,pointer:e.pointerId,x,y,w:W,h:H,yaw:atan2(-m[8],m[10]),drag:false};
   try{canvas.setPointerCapture(e.pointerId)}catch{}
 }
 function vector(e){
   const dx=e.clientX-hold.x,dy=e.clientY-hold.y,d=hypot(dx,dy);
   if(d>=10)hold.drag=true;
   return {dx,dy,d}
 }
 function move(e){
   if(!hold||hold.pointer!==e.pointerId)return;
   consume(e);
   const {dx,dy,d}=vector(e);
   if(hold.kind!=='football'||!hold.drag)return;
   if(!arrow){
     arrow=document.createElement('div');arrow.id='kickDirection';arrow.setAttribute('aria-hidden','true');
     arrow.style.cssText='pointer-events:none;position:fixed;left:0;top:0;z-index:12;transform-origin:left center;height:24px;filter:drop-shadow(0 1px 3px #042031);';
     arrow.innerHTML='<div style="height:100%;background:#ffdc6c;clip-path:polygon(0 39%,calc(100% - 14px) 39%,calc(100% - 14px) 0,100% 50%,calc(100% - 14px) 100%,calc(100% - 14px) 61%,0 61%)"></div>';
     document.body.append(arrow)
   }
   arrow.hidden=d<10;
   arrow.style.width=clamp(d,28,110)+'px';
   hold.angle=atan2(dy,dx);position(hold.point)
 }
 function position(p){
   const screen=projected(p.x,p.y,p.z),origin=screen.in?screen:hold;
   arrow.style.transform='translate('+origin.x+'px,'+(origin.y-12)+'px) rotate('+hold.angle+'rad)'
 }
 function cancel(){
   const q=hold;if(!q)return;
   hold=null;
   if(arrow)arrow.hidden=true;
   try{if(canvas.hasPointerCapture(q.pointer))canvas.releasePointerCapture(q.pointer)}catch{}
 }
 function release(e){
   const q=hold;
   if(!q||q.pointer!==e.pointerId)return;
   consume(e);
   const {dx,dy,d}=vector(e);
   cancel();
   if(e.type!=='pointerup'||!ready()||q.w!==W||q.h!==H||
      q.drag&&(q.kind!=='football'||d<10))return;
   const t=choices().find(a=>a.id===q.id&&a.kind===q.kind&&a.rev===q.rev);
   const p=t?.points[q.i];
   if(!p||!q.label&&blip(player,p)>4.2||!visible(p,q.label)||q.label&&!caption(t,q.x,q.y))return;
   // Screen up is camera forward projected onto the horizontal plane.
   // Gesture length never contributes to launch speed.
   t.act(q.drag?q.yaw+atan2(dx,-dy):player.a)
 }
 function aiming(){return !!(hold?.kind==='football'&&hold.drag)}
 function paint(){
   if(!hold)return;
   if(!ready()||hold.w!==W||hold.h!==H)return cancel();
   if(aiming()){
     const t=StreetKick.touchBalls().find(t=>t.id===hold.id&&t.rev===hold.rev);
     if(!t)return cancel();
     position(t.points[0])
   }
 }
 canvas.addEventListener('pointerdown',down,true);
 canvas.addEventListener('pointermove',move,true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release,true);
 canvas.addEventListener('touchcancel',cancel,{passive:true});
 for(const type of ['resize','orientationchange','pagehide','blur'])addEventListener(type,cancel);
 document.addEventListener('visibilitychange',cancel);
 return {paint,cancel,aiming}
})();
