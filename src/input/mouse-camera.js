function pan(dx,dy,swipe=false,gain=sensitivity){
 if(paused||director||(!dx&&!dy))return;
 const k=(swipe ? .00465 : .0028)*gain*(aiming ? .61 : 1);
 const x=dx*k,y=dy*k;
 if(typeof Subway!=='undefined'&&Subway.active())return Subway.panView(x,y);
 if(player.stool&&Leisure.seatLook(player.stool,x,y)){viewChanged=true;return}
 player.a+=x;player.p=clamp(player.p-y,-1.48,1.432);
 if(vehicle){driveCam+=x;player.p=clamp(player.p,-1.25,.64);lookFree=1.48}
 // A pan only changes the view. The water pass checks whether its last
 // capture still covers the new frustum, including vehicle and pad input.
 viewChanged=true;
}
function useMouseLayout(){
 if(mouseMode)return;
 mouseMode=true;if(!touchPinned)touchUI=false;
 syncUI();
}
// WebKit can emit unmarked compatibility mouse events after a tap. Only
// a physical mouse pointer can take back a hybrid desktop's camera.
function fromTouch(e){return window.parkMobileDevice||touchUI||e.sourceCapabilities?.firesTouchEvents===true}
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&touchUI&&!touchPinned&&!window.parkMobileDevice&&!pressing&&stickID===null)useMouseLayout()
});
function mouseLookBlocked(){
 return padActive||paused||director||freeCursor||cursorPanel||usingHud||hudPause||gate||
   guard?.awaitStart||document.hidden||Online.writingChat||pressing||stickID!==null
}
// Chromium can aggregate several hardware reports into one large mousemove.
// Use the matching pointer packet as evidence, never as a second input source.
canvas.addEventListener('pointermove',e=>{
 if(locked&&e.pointerType==='mouse'&&e.getCoalescedEvents)mousePacket=e
},{passive:true});
function mouseSweep(e,p){
 if(!p||Math.abs(p.timeStamp-e.timeStamp)>1||p.movementX!==e.movementX||p.movementY!==e.movementY)return false;
 const axis=Math.abs(e.movementX)>Math.abs(e.movementY)?'movementX':'movementY';
 let sum=0,peak=0;
 for(const q of p.getCoalescedEvents()){sum+=q[axis];peak=Math.max(peak,Math.abs(q[axis]))}
 return Math.abs(sum-e[axis])<=3&&peak<=Math.abs(sum)*.8
}
function mouseWarp(x,y,dx,dy){
 x=W*.5-x;y=H*.5-y;
 const match=k=>Math.abs(x*k-dx)<=2&&Math.abs(y*k-dy)<=2;
 const scale=window.devicePixelRatio||1;
 return match(1)||match(-1)||scale!==1&&(match(scale)||match(-scale))
}
function lockedPan(e){
 const packet=mousePacket;mousePacket=null;
 const dx=e.movementX,dy=e.movementY,step=Math.max(Math.abs(dx),Math.abs(dy));
 if(!Number.isFinite(step)||!step)return;
 const dt=e.timeStamp-relativeAt,recent=relativeAt>=0&&dt>=0&&dt<=80;
 // The lock may be recentered at any time. Check both ends of the warp,
 // in CSS and device pixels, without consuming the first ordinary turn.
 if(step>=64&&(!recent||step>relativeStep*5)&&!mouseSweep(e,packet)){
   if(mouseWarp(e.clientX,e.clientY,dx,dy)||lastMouse&&mouseWarp(lastMouse.x,lastMouse.y,dx,dy))return;
   // A single report crossing the screen, or an abrupt jump from two
   // quiet samples within 10 ms. Never time-average the accepted stream.
   if(Math.abs(dx)>=Math.max(1152,W*.8)||Math.abs(dy)>=Math.max(640,H*.8)||
      recent&&dt<=10&&relativeStep<=24&&step>=(quietMoves>=2?384:768))return
 }
 lastMouse??={x:e.clientX,y:e.clientY};
 quietMoves=step<=12?(recent?quietMoves+1:1):0;
 relativeStep=step;relativeAt=e.timeStamp;
 pan(dx,dy)
}
canvas.addEventListener('mouseenter',e=>{
 if(!locked&&!requesting&&!document.pointerLockElement&&!fromTouch(e)&&!mouseLookBlocked()){
   resetMouseDelta();lastMouse={x:e.clientX,y:e.clientY}
 }
});
canvas.addEventListener('mouseleave',()=>{
 if(document.pointerLockElement!==canvas&&!locked&&!requesting){resetMouseDelta();if(mouseMode)clearButtons()}
});
document.addEventListener('mousemove',e=>{
 if(mouseLookBlocked()||fromTouch(e)||e.target!==canvas){resetMouseDelta();return}
 if(document.pointerLockElement===canvas){
   if(locked&&armed&&!requesting)lockedPan(e);
   else resetMouseDelta();
   return;
 }
 // The browser may change coordinate spaces before pointerlockchange is dispatched.
 if(locked||requesting||document.pointerLockElement||mouseDetached()||
    !armed&&guard&&guard.shots===0&&guard.time<1.35){resetMouseDelta();return}
 if(!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY)){resetMouseDelta();return}
 useMouseLayout();
 const old=lastMouse;
 lastMouse={x:e.clientX,y:e.clientY};
 if(!old)return;
 const dx=e.clientX-old.x,dy=e.clientY-old.y;
 // A cursor repositioned by the OS can cross much of the canvas without a
 // corresponding physical movement. Rebase at the new point in that case.
 if(Math.abs(dx)>Math.max(240,W*.24,Math.abs(e.movementX)*4)||
    Math.abs(dy)>Math.max(180,H*.24,Math.abs(e.movementY)*4)){
   edgeX=edgeY=edgeAge=0;return
 }
 pan(dx,dy);
 // Only engage after an actual outward movement, when the host denies lock.
 if(!armed||!denied)return;
 const hx=e.clientX<=4?-1:e.clientX>=W-5?1:0;
 const hy=e.clientY<=4?-1:e.clientY>=H-5?1:0;
 edgeX=hx&&dx*hx>0?hx:(!dx&&hx===edgeX?edgeX:0);
 edgeY=hy&&dy*hy>0?hy:(!dy&&hy===edgeY?edgeY:0);
 if(!edgeX&&!edgeY)edgeAge=0;
});
function edgeTurn(t){
 if(!unlockedChoice||!armed||!denied||locked||!mouseMode||(!edgeX&&!edgeY))return;
 if(mouseLookBlocked()||document.pointerLockElement){resetMouseDelta();return}
 edgeAge+=t;
 const w=t*clamp((edgeAge-.075)*5);
 pan(w*edgeX*768,w*edgeY*443);
}
addEventListener('resize',resetMouseDelta);
function useCenter(remove=false){
 if(freeCursor||paused||director||raceDriving()||cool>0)return;
 // An input burst may turn and click between two rendered frames.
 if(viewChanged)viewCamera(0);
 useAt(W*.5,H*.5,remove);
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('mousedown',e=>{
 if(fromTouch(e)||(e.button!==0&&e.button!==2))return;
 e.preventDefault();
 if(director){endDemo();return}
 if(paused||pressing||guard?.awaitStart)return;
 canvas.focus({preventScroll:true});
 const resume=freeCursor||usingHud||cursorPanel||mouseDetached();
 usingHud=false;hideCursorPanel();
 // A trusted mouse press can retry a previous denial or a lost lock.
 if(resume||!armed||!unlockedChoice&&document.pointerLockElement!==canvas){
  playMouse(true);
  if(!locked)lastMouse={x:e.clientX,y:e.clientY};
  if(resume){bootSound();return}
 }
 bootSound();
 if(typeof Subway!=='undefined'&&Subway.active()){if(e.button===0)Subway.interactPointer(W/2,H/2);return}
 if(raceDriving()){if(e.button===0)RaceProtection.banned();return}
 if(Leisure.current()){if(e.button===0)Leisure.press('mouse',true);return}
 if(shootout){if(e.button===0)chargeBall('mouse');return}
 if(e.button===2){
   if(tool===2&&!vehicle)useCenter(true);
   else setAim(true);
 }else{handFire=true;useCenter()}
});
addEventListener('mouseup',e=>{
 if(fromTouch(e))return;
 if(e.button===0){Leisure.press('mouse',false);releaseBall('mouse');handFire=placeLatch=false}
 if(e.button===2&&!padActive)setAim(false);
});
