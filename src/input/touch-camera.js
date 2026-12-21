// Touch retains direct tapping, independent of the desktop camera.
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse')return;
 e.preventDefault();bootSound();
 if(director){endDemo();return}if(paused||pressing!==null)return;
 if(mouseMode||!touchUI){mouseMode=false;touchUI=true;leaveLook(false);syncUI()}
 canvas.focus({preventScroll:true});
 try{canvas.setPointerCapture(e.pointerId)}catch{}
 pressing={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,at:now,drag:false,continuous:false,right:e.button===2};
});
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse')return;
 const a=pressing;if(!a||a.id!==e.pointerId)return;
 if(!a.drag&&hypot(e.clientX-a.sx,e.clientY-a.sy)>8&&!a.continuous)a.drag=true;
 if(a.drag)pan(e.clientX-a.x,e.clientY-a.y,true);a.x=e.clientX;a.y=e.clientY;
});
function release(e){
 if(e.pointerType==='mouse')return;
 const a=pressing;if(!a||a.id!==e.pointerId)return;
 if(!a.drag&&!a.continuous&&!paused&&!director&&e.type==='pointerup'){
  if(typeof Subway!=='undefined'&&Subway.active())Subway.interactPointer(a.x,a.y);
  else if(a.right&&tool!==2){if(vehicle)greet();else bop()}
  else useAt(a.x,a.y,a.right);
 }
 pressing=null;placeLatch=false;
}
canvas.addEventListener('pointerup',release);
canvas.addEventListener('pointercancel',release);
