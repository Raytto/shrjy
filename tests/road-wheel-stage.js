// Injected into a local test package only. Drive the real DOM, physics,
// dashboard, camera and input handlers. No control values are set directly.
window.wheelQA=(()=>{
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 guard.touring=true;guard.nextIn=null;touchUI=touchPinned=true;mouseMode=false;mutedUI=false;clearButtons();
 setHour(13,true);BasinRain.choose(1);
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const el=id=>$(id),rect=id=>el(id).getBoundingClientRect();
 const controls=['stick','roadBrake','roadGas','fireTouch','mobTalk','leap','mobBoard'];
 const btn=[...controls,'wearOpen','speedBox','belt','frameHP','pilot','armory','packToggle'];
 let car;
 function frames(n=1){
   for(let j=0;j<n;j++)simulate(1/60);
   viewCamera(.05);syncUI();display(.01)
 }
 function place(style=23){
   if(vehicle){vehicle.dead=true;const i=cars.indexOf(vehicle);if(i>=0)cars.splice(i,1)}
   Object.assign(player,{x:-172.1,y:0,z:191,a:0,p:-.106,ground:true,fly:false,swim:false});
   car=vehicle=addCar(-172.1,191,0,0xda302a,style,false,false);
   car.sp=0;car.grounded=true;driveCam=0;followBack=false;modeCam=1;Tyres.reset(car);lookFree=1;
   syncUI();frames(12);
   check(RoadTouch.wheel&&stick.className.indexOf('sprinting')===-1,'wheel missing')
 }
 function touch(id,type,pid=7,dx=0,dy=0){
   const b=el(id),r=rect(id),clientX=r.left+(.5+dx)*r.width,clientY=r.top+(.5+dy)*r.height;
   if(type==='down')check(r.width&&b.contains(document.elementFromPoint(clientX,clientY)),'hit '+id);
   const ev=new PointerEvent(type==='lost'? 'lostpointercapture':'pointer'+type,{pointerType:'touch',pointerId:pid,clientX,clientY,bubbles:true,cancelable:true});
   b.dispatchEvent(ev)
 }
 const active=()=>Math.abs(pad.x)+Math.abs(pad.y)+Number(stickID!==null)+Number(isDown('gas','reverse','handbrake','turbo'));
 function run(){
   place();touch('stick','down');
   for(const dy of [3,-3,0,2,-1]){touch('stick','move',7,0,dy);check(inputY()===0&&!inputX()&&!isDown('turbo'),'vertical input')}
   let profile=[];
   for(const dx of [-1,-.42,-.26,-.1,0,.1,.26,.42,2]){
     touch('stick','move',7,dx,-3*dx);const a=inputX();
     profile.push(Math.round(a*1000)/1000);
     check(Math.sign(a)===Math.sign(dx)&&Math.abs(a)<=1&&inputY()===0,'steering '+a);
   }
   check(profile[0]===-1&&profile.at(-1)===1&&profile.every((x,i)=>!i||x>=profile[i-1]),'end stops');
   touch('stick','down',33);touch('stick','up',33);check(stickID===7&&inputX()===1,'second finger stole steering');
   touch('roadGas','down',8);touch('stick','up');check(!inputX()&&inputY()===1,'steering cancelled pedal');
   touch('roadGas','down',19);touch('roadGas','up',19);check(inputY()===1,'second finger stole gas');
   touch('fireTouch','down',6);touch('fireTouch','up',6);check(inputY()===1&&!handFire,'shooting released held pedal');
   touch('roadBrake','down',9);check(inputY()===-1&&!isDown('gas'),'brake lost to gas');
   touch('roadBrake','cancel',9);check(inputY()===1,'pedal not restored');
   touch('leap','down',11);check(isDown('handbrake'),'parking brake');touch('leap','lost',11);
   touch('roadGas','lost',8);check(!active(),'lost capture left keys');
   for(const [evt,id] of [['cancel','stick'],['lost','stick'],['cancel','roadBrake'],['lost','roadBrake']]){
     touch(id,'down');touch(id,evt);check(!active(),evt+' '+id)
   }
   const both=()=>{touch('stick','down');touch('stick','move',7,-.26,-.45);touch('roadGas','down',8)};
   both();window.dispatchEvent(new Event('blur'));check(!active(),'background');
   both();openMenu();check(!active(),'pause');closeSheet(false);leaveLook(false);syncUI();
   both();let old=vehicle;vehicle=null;syncUI();check(!active()&&!rect('roadGas').width&&!RoadTouch.wheel&&!stick.hasAttribute('aria-label'),'exit');
   touch('stick','down');touch('stick','move',7,0,-.61);check(inputY()>.98&&isDown('turbo'),'walking sprint gone');
   vehicle=old;syncUI();check(!active(),'walking finger entered car');
   vehicle.motorRemote=true;syncUI();check(!rect('stick').width&&!rect('roadBrake').width,'passenger can steer');
   vehicle.motorRemote=false;syncUI();check(rect('stick').width,'missing after seat switch');
   const rolls=[];
   for(const id of [23,22,2,24]){
     for(const dir of [-1,1]){
       place(id);touch('stick','down');touch('stick','move',7,dir*.21,.81);touch('roadGas','down',8);
       frames(25);check(car.sp>1&&car.steer*dir>.35&&car.a*dir>.005&&car.turn*dir<0,'yaw '+[id,dir,car.a]);
       const yaw=car.a,speed=car.sp,x=car.x;
       touch('stick','up');touch('roadGas','up',8);
       touch('roadBrake','down',9);
       let zero=0,back=0,forward=0,hold=0;
       for(let j=1;j<=94;j++){
         simulate(1/60);
         if(car.sp>.1)forward++;
         if(abs(car.sp)<.1&&!zero)zero=j;
         if(car.reverseHold>0)hold++;
         if(car.sp<-.15&&!back)back=j
       }
       frames(1);
       check(forward&&zero&&hold&&back>zero&&car.sp<-.25&&$('roadBrake').classList.contains('backing'),'brake sequence '+[id,dir,forward,zero,hold,back,car.sp]);
       rolls.push({id,dir,yaw,speed,x,zero,hold,back,reverse:car.sp});
       touch('roadBrake','up',9);check(!active(),'keys left')
     }
   }
   place();both();frames(24);
   return {profile,rolls}
 }
 function layout(english){
   if(!!parkLanguage.en!==english)parkLanguage.set(english);
   check(!active(),'held after rotation');
   place();touch('stick','down');touch('stick','move',7,-.26,-.4);touch('roadGas','down',8);frames(25);
   return true
 }
 function report(){
   const boxes={},blocked=[],intersect=[],clipped=[];
   for(const id of btn){
     const b=$(id),r=rect(id);
     if(!r.width||!r.height||getComputedStyle(b).visibility==='hidden'){
       if(controls.includes(id)||id==='speedBox')blocked.push(id+' hidden');continue
     }
     boxes[id]=[r.x,r.y,r.right,r.bottom].map(n=>Math.round(n*10)/10);
     if(!controls.includes(id)&&id!=='wearOpen')continue;
     if(r.left<-.1||r.top<-.1||r.bottom>innerHeight+.1||r.right>innerWidth+.1||r.width<40||r.height<40&&id!=='wearOpen')clipped.push(id);
     for(const [u,v] of [[.5,.5],[.22,.5],[.78,.5],[.5,.22],[.5,.78]]){
       const t=document.elementFromPoint(r.x+u*r.width,r.y+v*r.height);
       if(!b.contains(t))blocked.push([id,t?.id||t?.className,u,v])
     }
   }
   for(const id of controls)for(const [k,r] of Object.entries(boxes)){
     const q=boxes[id];if(!q||k===id||controls.indexOf(k)>controls.indexOf(id))continue;
     if(k==='packToggle'&&!$('packToggle').classList.contains('packExtra'))continue;
     const w=min(q[2],r[2])-max(q[0],r[0]),h=min(q[3],r[3])-max(q[1],r[1]);
     if(w>1&&h>1)intersect.push([id,k,round(w),round(h)])
   }
   const err=renderer.getContext().getError();
   touch('stick','up');touch('roadGas','up',8);
   return {size:[innerWidth,innerHeight],lang:parkLanguage.en?'en':'zh',boxes,intersect,blocked,clipped,err}
 }
 return {run,layout,report,place}
})();
