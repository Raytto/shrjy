// The street, trials and timed races share a horizontal steering rack.
// Keep the cup's existing pedal hit targets, the boat and flight sticks,
// and the independent camera finger. Only our own pointers can release us.
const stick=$('stick');
const RoadTouch=(()=>{
 const panel=$('mobile'),gas=$('roadGas'),brake=$('roadBrake'),hand=$('leap');
 let owner=null,mode='',origin=0,reach=1,language=null,backing=false;
 const fingers=new Map();
 const locked=()=>paused||gate||hudPause||director||padActive||!!guard?.awaitStart||mutedUI;
 function center(){
   stickID=null;pad.x=pad.y=0;pressed.delete('turbo');
   stick.classList.remove('sprinting','turning');stick.firstElementChild.style.transform='';
   stick.style.removeProperty('--turn');stick.style.removeProperty('--offset')
 }
 function start(e){
   // The thumb can land anywhere on the rim without jerking the car.
   // Only horizontal travel from initial contact matters, even on a diagonal.
   origin=e.clientX;reach=max(1,stick.getBoundingClientRect().width*.42);
   stick.classList.add('turning');steer(e)
 }
 function steer(e){
   if(owner!==vehicle||locked()){reset();return}
   const dx=e.clientX-origin;
   // A tiny neutral band absorbs resting thumb jitter. Keep full lock at
   // each end and absolute travel, so reversing a swipe has no momentum.
   const slack=min(2.5,reach*.046);
   pad.x=Math.sign(dx)*clamp((abs(dx)-slack)/(reach-slack));
   pad.y=0;
   stick.style.setProperty('--turn',(pad.x*92).toFixed(2)+'deg');
   stick.style.setProperty('--offset',(pad.x*50).toFixed(2)+'%')
 }
 function pedals(){
   // A held brake wins over gas and can stay down through zero speed.
   // The tyre solver supplies the stop, short dwell and reverse gear.
   if(mode!=='cup'){
     if(fingers.has(brake))pressed.add('reverse');else pressed.delete('reverse');
     if(fingers.has(gas)&&!fingers.has(brake))pressed.add('gas');else pressed.delete('gas')
   }
   if(fingers.has(hand))pressed.add('handbrake');else pressed.delete('handbrake');
   for(const b of [gas,brake,hand])b.classList.toggle('pushed',fingers.has(b)&&!(b===gas&&fingers.has(brake)))
 }
 function reset(){
   center();
   if(fingers.size){fingers.clear();pedals()}
   if(mode==='cup')CupView.release()
 }
 function sync(){
   const on=touchUI&&!padActive&&vehicle&&(!vehicle.rig||vehicle.regatta)&&!vehicle.wyrm;
   const passenger=on&&(vehicle.motorRemote||vehicle.motorId&&Online.me?.ride?.seat>0);
   const next=!on?'':passenger?'passenger':race?.cup?'cup':raceDriving()||!guard?'sport':'road';
   if(next!==mode||owner!==(on?vehicle:null)){
     if(stickID!==null||fingers.size||mode==='cup')reset();
     owner=on?vehicle:null;mode=next;
     if(!owner||passenger){stick.removeAttribute('aria-label');language=null}
     panel.classList.toggle('roadWheel',!!owner&&!passenger);
     panel.classList.toggle('coRider',!!passenger);
     panel.classList.toggle('trackWheel',next==='sport');
     panel.classList.toggle('cupWheel',next==='cup')
   }
   if(!owner||passenger)return;
   if(locked()&&(stickID!==null||fingers.size))reset();
   const reverse=reverseGear(owner),en=!!window.parkLanguage?.en;
   if(language!==en||reverse!==backing){
     if(language!==en){
       gas.lastElementChild.textContent=en?'Gas':'油门';
       brake.lastElementChild.textContent=en?'Hold for R':'长按倒车';
       brake.setAttribute('aria-label',en?'Brake, hold to reverse':'刹车，按住可倒车');
       stick.setAttribute('aria-label',en?'Slide left or right to steer':'左右滑动转向')
     }
     language=en;backing=reverse;
     brake.querySelector('span').textContent=reverse?(en?'Reverse':'倒车'):(en?'Brake':'刹车');
     brake.classList.toggle('backing',reverse)
   }
 }
 for(const b of [gas,brake,hand]){
   b.addEventListener('pointerdown',e=>{
     sync();
     if(!owner||mode==='passenger'||mode==='cup'&&b!==hand)return;
     e.preventDefault();e.stopImmediatePropagation();
     if(locked()||fingers.has(b))return;
     bootSound();fingers.set(b,e.pointerId);
     try{b.setPointerCapture(e.pointerId)}catch{}
     pedals()
   },true);
   for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{
     if(fingers.get(b)!==e.pointerId)return;
     e.stopImmediatePropagation();fingers.delete(b);pedals()
   },true)
 }
 addEventListener('resize',()=>{if(owner)reset()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&owner)reset()});
 return {get wheel(){return !!owner&&mode!=='passenger'},locked,start,steer,center,sync,reset}
})();
