const keys=new Set();
const ctrl={x:0,z:0,run:false,stick:null,look:null,fire:null,pulse:false,padX:0,padZ:0,padRun:false,padFire:false,padAt:-1000};
function clearInput(){
 keys.clear();Object.assign(ctrl,{x:0,z:0,run:false,stick:null,look:null,fire:null,pulse:false,padX:0,padZ:0,padRun:false,padFire:false});
 const knob=$('csStick')?.querySelector('i');if(knob)knob.style.transform='';
 if(round)round.dt=.1
}
function confirmExit(flag){
 if(!round)return;
 clearInput();round.confirm=flag;
 $('csConfirm').hidden=!flag;
 if(flag)$('csContinue').focus({preventScroll:true})
}
function leave(){
 if(round)send('leave',{id:round.id})
}
// This opens the ordinary registration page. Only its explicit payment
// button can spend coins. A signed player away from the gate uses the phone.
function sceneKeys(add,ctx){
 if(!ctx.guard||ctx.vehicle||round||!nearby())return;
 add('cs-signup',17,e=>{
  if(e.repeat||ctx.guard!==guard||round||!nearby())return false;
  open();return true
 },site,null,gateVerb())
}
function key(e){
 if(e.code!=='Backquote'||typeof SceneKeys!=='undefined'&&SceneKeys.enabled())return false;
 if(!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&nearby()){
  e.preventDefault();open();return true
 }
 return false
}
function rotate(x,y){
 if(!round||round.confirm)return;
 round.a=ang(0,round.a+x);round.pitch=clamp(round.pitch-y,-.86,.86)
}
function keyInput(e){
 if(e.altKey||e.metaKey||e.ctrlKey||!round&&gate!=='csResult')return;
 const code=e.code,down=e.type==='keydown';
 if(!/^(Key[WASDERQ]|Space|ShiftLeft|ShiftRight|Arrow(Up|Down|Left|Right)|Escape|Tab|Enter|NumpadEnter)$/.test(code)){
  if(round)e.stopImmediatePropagation();
  return
 }
 e.stopImmediatePropagation();e.preventDefault();
 if(!down){keys.delete(code);return}
 if(e.repeat)return;
 if(!round){if(['Escape','Enter','Space','NumpadEnter'].includes(code))dismiss();return}
 if(code==='Escape'){confirmExit(!round.confirm);return}
 if(round.confirm){
  const quit=document.activeElement===$('csLeave');
  if(code==='Enter'||code==='NumpadEnter'||code==='Space'){if(quit)leave();else confirmExit(false)}
  else if(code.startsWith('Arrow')||code==='Tab')$(quit?'csContinue':'csLeave').focus({preventScroll:true});
  return
 }
 Online.userInput();keys.add(code);
 if(code==='KeyE')use('pick');
 if(code==='KeyQ')use('heal');
 if(code==='KeyR')use('reload');
 if(code==='Space'){ctrl.pulse=true;round.dt=.1}
}
addEventListener('keydown',keyInput,true);addEventListener('keyup',keyInput,true);
addEventListener('blur',()=>{if(round)clearInput()});
document.addEventListener('visibilitychange',()=>{if(round)clearInput()});
function pad(dt,h,tap,l,r){
 if(!round){
  if(gate==='csResult'){
   if(tap(0)||tap(1)||tap(9))dismiss();
   return true
  }
  if(nearby()&&h(4)&&tap(2)){open();return true}
  return false
 }
 if(tap(9)){confirmExit(!round.confirm);return true}
 if(round.confirm){
  if(tap(0))confirmExit(false);
  if(tap(1))leave();
  return true
 }
 ctrl.padAt=performance.now();
 ctrl.padX=l.x;ctrl.padZ=-l.y;ctrl.padFire=h(7)||h(5);ctrl.padRun=h(10)||hypot(l.x,l.y)>.96;
 rotate(r.x*dt*(h(6)?1.1:2.9),r.y*dt*(h(6)?.7:1.9));
 if(tap(0))use('pick');
 if(tap(1))use('heal');
 if(tap(2))use('reload');
 return true
}
function bindControls(stage){
 for(const [id,op] of [['csPickup','pick'],['csHeal','heal'],['csReload','reload']])$(id).onclick=()=>use(op);
 $('csQuit').onclick=()=>confirmExit(true);$('csContinue').onclick=()=>confirmExit(false);$('csLeave').onclick=leave;
 if(padActive){
  write('csContinue','A　继续比赛');write('csLeave','B　放弃本局并退出')
 }
 const stick=$('csStick'),knob=stick.querySelector('i');
 function moveStick(e){
  const rect=stick.getBoundingClientRect(),x=e.clientX-rect.left-rect.width*.5,y=e.clientY-rect.top-rect.height*.5;
  const span=rect.width*.36,k=max(span,hypot(x,y));
  ctrl.x=x/k;ctrl.z=-y/k;ctrl.run=hypot(x,y)>span*.94;
  knob.style.transform='translate('+ctrl.x*span+'px,'+(-ctrl.z*span)+'px)'
 }
 stage.addEventListener('contextmenu',e=>e.preventDefault());
 stage.addEventListener('pointerdown',e=>{
  if(!round||round.confirm)return;
  const btn=e.target.closest('button');
  if(btn&&btn.id!=='csFire')return;
  e.preventDefault();Online.userInput();
  const id=e.pointerId;
  if(stick.contains(e.target)){ctrl.stick=id;moveStick(e)}
  else {
   if(ctrl.look===null)Object.assign(ctrl,{look:id,lastX:e.clientX,lastY:e.clientY});
   if(btn||e.pointerType==='mouse'&&e.button===2){ctrl.fire=id;ctrl.pulse=true;round.dt=.1}
  }
  try{stage.setPointerCapture(id)}catch{}
 });
 stage.addEventListener('pointermove',e=>{
  if(e.pointerId===ctrl.stick)return moveStick(e);
  if(e.pointerId!==ctrl.look)return;
  const speed=e.pointerType==='mouse'?.0047:2.9/max(310,min(innerWidth,innerHeight));
  rotate((e.clientX-ctrl.lastX)*speed,(e.clientY-ctrl.lastY)*speed*.65);
  ctrl.lastX=e.clientX;ctrl.lastY=e.clientY
 });
 function end(e){
  if(e.pointerId===ctrl.stick){ctrl.stick=null;ctrl.x=ctrl.z=0;ctrl.run=false;knob.style.transform=''}
  if(e.pointerId===ctrl.look)ctrl.look=null;
  if(e.pointerId===ctrl.fire){ctrl.fire=null;if(round)round.dt=.1}
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,end)
}
// Reconcile only against the local copy of the server pose. Replay inputs
// that were sent after the acknowledged sequence, including the active
// part of the current frame. No world coordinates travel to the server.
function correct(row){
 const r=round,h=r.history;
 while(h.length&&h[0].seq<=row[16])h.shift();
 const target={x:row[0],z:row[1]};
 for(const i of h)C.move(target,i.u,i.v,i.dt,i.fast);
 if(C.gap(r,target)>3.4||!C.free(r.x,r.z,.44)){
  r.x=target.x;r.z=target.z;r.residualX=r.residualZ=0
 }else{r.residualX=target.x-r.x;r.residualZ=target.z-r.z}
}
function moveInput(dt){
 const r=round,padOk=performance.now()-ctrl.padAt<180;
 const k=n=>keys.has(n)?1:0;
 rotate((k('ArrowRight')-k('ArrowLeft'))*dt*2.4,(k('ArrowDown')-k('ArrowUp'))*dt*1.45);
 const x=ctrl.x+k('KeyD')-k('KeyA')+(padOk?ctrl.padX:0);
 const z=ctrl.z+k('KeyW')-k('KeyS')+(padOk?ctrl.padZ:0);
 const md=r.confirm?Infinity:max(1,hypot(x,z));
 const u=(x*cos(r.a)+z*sin(r.a))/md,v=(x*sin(r.a)-z*cos(r.a))/md;
 const fire=!r.confirm&&!!(ctrl.pulse||ctrl.fire!==null||k('Space')||padOk&&ctrl.padFire);
 ctrl.pulse=false;
 const fast=!fire&&!!(ctrl.run||k('ShiftLeft')||k('ShiftRight')||padOk&&ctrl.padRun);
 const delta=r.f.time<0?0:dt*(me()[11]===1?.35:1);
 r.dt+=dt;
 if(r.dt>=.061||fire!==r.firing||!r.seq){
  r.firing=fire;r.dt=0;r.seq++;
  if(Online.connected){
   Online.send({t:'campus.input',id:r.id,seq:r.seq,u,v,a:r.a,pitch:r.pitch,fire,fast});
   if(fire||abs(u)+abs(v)>.04)Online.userInput()
  }
 }
 r.history.push({seq:r.seq,u,v,fast,dt:delta});
 if(r.history.length>42)r.history.shift();
 const ease=clamp(dt*14),xx=r.x+r.residualX*ease,zz=r.z+r.residualZ*ease;
 if(C.free(xx,zz,.44)){r.x=xx;r.z=zz}
 r.residualX*=1-ease;r.residualZ*=1-ease;
 const oldX=r.x,oldZ=r.z;
 C.move(r,u,v,delta,fast);
 r.phase+=hypot(r.x-oldX,r.z-oldZ)*2.1
}
