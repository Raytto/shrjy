// The left thumb controls a sight, never the trigger. Moving, looking on
// the canvas and firing each keep their own pointer capture and release.
leftSight=(()=>{
 const button=$('aimTouch'),tag=button.lastElementChild;
 let finger=null,pinned=false,active=false,language=null;
 const held=()=>pinned||finger!==null;
 function enabled(){
   if(!touchUI||mouseMode||padActive||paused||hudPause||gate||director||viewer||mutedUI||
      freeCursor||vehicle||raceDriving()||guard?.awaitStart||guard?.ended||shootout||
      !player||player.stool||isPlacing(guard)||tool===2)return false;
   if(Online.arena)return Arena.live&&!ArenaFlight.airborne&&!!Online.me?.hp;
   return (!Online.active||Online.connected&&Online.me?.hp>0&&!Online.me?.activity)&&
     !Leisure.current()&&!Takeover.active()&&!Subway.active()
 }
 function reset(){
   const id=finger?.id;
   finger=null;pinned=false;
   if(id!==undefined&&button.hasPointerCapture?.(id))button.releasePointerCapture(id)
 }
 function sync(){
   const show=enabled();
   // Switching to construction also ends an existing mouse or pad aim.
   if(!vehicle&&tool===2)aiming=false;
   if(!show&&held()){
     reset();
     if(!handFire)aiming=false
   }
   if(button.hidden===show)button.hidden=!show;
   const on=held(),en=!!window.parkLanguage?.en;
   if(on===active&&en===language)return;
   active=on;language=en;
   button.setAttribute('aria-pressed',String(on));
   tag.textContent=en?(on?'Aiming':'Aim'):(on?'瞄准中':'瞄准');
   button.title=en?'Tap to toggle aim. Hold and drag to look.':'轻点切换瞄准，按住拖动转动视角';
   button.setAttribute('aria-label',button.title)
 }
 function press(e){
   e.preventDefault();
   if(finger||!enabled()||e.button>0)return;
   bootSound();
   finger={id:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now(),drag:false};
   try{button.setPointerCapture(e.pointerId)}catch{}
   setAim(true)
 }
 function move(e){
   if(!finger||e.pointerId!==finger.id)return;
   e.preventDefault();
   if(!enabled()){syncSight();return}
   const dx=e.clientX-finger.x,dy=e.clientY-finger.y;
   if(!finger.drag&&dx*dx+dy*dy<36)return;
   finger.drag=true;finger.x=e.clientX;finger.y=e.clientY;
   pan(dx,dy,true)
 }
 function release(e){
   if(!finger||e.pointerId!==finger.id)return;
   // Some phones coalesce the last movement into pointerup.
   if(e.type==='pointerup')move(e);
   if(!finger)return;
   const tap=e.type==='pointerup'&&!finger.drag&&performance.now()-finger.start<310&&enabled();
   pinned=tap&&!pinned;finger=null;
   setAim(pinned||handFire)
 }
 button.onpointerdown=press;button.onpointermove=move;
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=release;
 button.oncontextmenu=e=>e.preventDefault();
 // An accessibility activation can arrive without a preceding pointer.
 button.onclick=e=>{
   e.preventDefault();
   if(e.detail||e.pointerType||finger||!enabled())return;
   pinned=!pinned;setAim(pinned||handFire)
 };
 return {held,reset,sync}
})();
