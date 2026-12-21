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
function fromTouch(e){return e.sourceCapabilities?.firesTouchEvents===true}
canvas.addEventListener('mouseenter',e=>{
 if(!locked&&!fromTouch(e)&&!director&&!paused&&!freeCursor){
   resetMouseDelta();lastMouse={x:e.clientX,y:e.clientY}
 }
});
canvas.addEventListener('mouseleave',()=>{
 if(document.pointerLockElement!==canvas&&!locked&&!requesting){resetMouseDelta();if(mouseMode)clearButtons()}
});
document.addEventListener('mousemove',e=>{
 if(padActive||paused||director||freeCursor||guard?.awaitStart||fromTouch(e)||pressing||stickID!==null)return;
 if(document.pointerLockElement===canvas){
   pan(e.movementX,e.movementY);
   return;
 }
 // The browser may change coordinate spaces before pointerlockchange is dispatched.
 if(locked||mouseDetached())return;
 if(e.target!==canvas||document.hidden||!armed&&guard&&guard.shots===0&&guard.time<1.35)return;
 useMouseLayout();
 const old=lastMouse;
 lastMouse={x:e.clientX,y:e.clientY};
 if(!old)return;
 const dx=e.clientX-old.x,dy=e.clientY-old.y;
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
 if(!unlockedChoice||!armed||!denied||locked||paused||director||freeCursor||!mouseMode||(!edgeX&&!edgeY))return;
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
