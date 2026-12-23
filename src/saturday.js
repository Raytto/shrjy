// Optional city scenes share the world's normal update, camera and input.
// The offline scene uses the same public rules as the street room.
const Saturday=(()=>{
 const R=saturdayRules(),soloId='local';
 let s=R.initial(),held=null,loan=null,drag=null,lastNote=0,lastState=0,offlineClock=0;
 const external=()=>typeof StreetEvents!=='undefined'?StreetEvents:null;
 const id=()=>Online.active?Online.me.id:soloId;
 const mine=()=>R.member(s,id());
 const participating=()=>!!(mine()||external()?.active?.());
 const controls=()=>!!guard&&!guard.awaitStart&&!guard.ended&&!Online.arena&&!director&&!viewer&&
  !race&&!gate&&!paused&&!hudPause&&!shootout&&!player.stool&&!Subway.active()&&
  (!Online.active||Online.connected&&Online.me.hp>0&&!Online.me.activity);
 function actor(){
  const p=vehicle||player;
  return {x:p.x,y:p.y,z:p.z,a:p.a,roll:p.roll||0,style:vehicle?.style??-1,
   id:id(),hour:inGameTime(),passenger:vehicle?.motorSeat>0,transit:Subway.active()}
 }
 function picks(){
  if(!controls())return [];
  const local=external(),title=local?.near?.(true);
  if(local?.active?.())return title?[{a:'local',label:title}]:[];
  const list=R.choices(s,actor());
  if(title&&!mine()){const opt={a:'local',label:title};if(list[0]?.a==='pick')list.push(opt);else list.unshift(opt)}
  return list
 }
 function couple(v){
  if(drag&&drag!==v)drag.calendarDrag=0;
  drag=v;
  if(v)v.calendarDrag=clamp(.65+abs(v.sp||0)/65)
 }
 function releaseCar(){
  if(!loan)return;
  if(vehicle===loan)board();
  const n=cars.indexOf(loan);if(n>=0)cars.splice(n,1);
  loan.dead=true;loan=null
 }
 function borrow(style){
  if(vehicle||player.swim||player.stool||player.fly||abs(player.y)>1.2)return false;
  const p=actor();
  const c=buildCar(p.x,p.z,p.a,style===15?0xf4b942:0x72cdc1,style,false,false);
  const nose=c.def.d*.5-c.def.w*.37;
  if(chassisContact(c,p.x,p.z,sin(p.a),cos(p.a),nose,p.a)||
    cars.some(q=>q!==loan&&!q.dead&&nearCarBody(c,q,p.x,p.z,sin(p.a),cos(p.a)))){
   toast('附近太挤，到旁边空地再借车。');return false
  }
  releaseCar();loan=c;cars.push(c);enterRoadVehicle(c,false,true,false);return true
 }
 function cancel(){
  if(held?.a==='throw'&&Online.active&&Online.connected)Online.send({t:'saturday.cancel'});
  held=null
 }
 function clear(){
  couple(null);held=null;lastNote=lastState=offlineClock=0;
  releaseCar();s=R.initial();hideSigns();hud.hidden=true
 }
 function reset(){clear();external()?.reset?.()}
 function leave(){
  if(external()?.active?.()){external().reset();return true}
  if(!mine())return false;
  if(Online.active)Online.send({t:'saturday.leave'});
  clear();return true
 }
 function receive(m){
  if(m.t==='saturday.clear'){clear();return}
  if(m.t!=='saturday.state'||!m.scene||Online.arena)return;
  s=m.scene;lastState=performance.now()
 }
 function act(a,seconds=0){
  if(!controls())return false;
  if(a==='local')return external()?.use?.()!==false;
  const p=actor();
  if(!R.choices(s,p).some(q=>q.a===a))return false;
  if(Online.active){
   Online.userInput();
   return Online.send({t:'saturday.action',a})
  }
  const car=a==='van'||a==='bike';
  if(car&&!borrow(a==='van'?35:15))return false;
  if(R.action(s,p,a,seconds))return true;
  if(car)releaseCar();
  return false
 }
 function down(i=0,source='keyboard',code='',target=''){
  if(held)return held.source===source;
  const q=picks()[i];if(!q||target&&sceneTarget(q)!==target)return false;
  if(q.a!=='throw'&&q.a!=='claw'){act(q.a);return true}
  held={...q,source,code,start:performance.now()};
  if(q.a==='throw'&&Online.active)Online.send({t:'saturday.hold'});
  return true
 }
 function release(source){
  if(held?.source!==source)return;
  const q=held;held=null;
  if(!act(q.a,(performance.now()-q.start)/1000)&&Online.active)Online.send({t:'saturday.cancel'})
 }
 // Room snapshots replace the scene object. Use the player's action, not
 // its position in a changing list, to recognise a pending shortcut.
 function sceneTarget(q){
  const target=q.a==='local'?(external()?.active?.()||q.label):q.a;
  return 'sat:'+id()+':'+target
 }
 function sceneKeys(add,ctx){
  const list=picks();
  for(let i=0;i<list.length&&i<3;i++){
   const q=list[i],target=sceneTarget(q);
   const invitation=q.a==='join'||!mine()&&q.a==='bike';
   const source={},hold=q.a==='throw'||q.a==='claw';
   add('sat-'+i,(invitation?90:12)+i,e=>!e.repeat&&down(i,source,'',target),target,
     hold?e=>{if(held?.source===source){if(e)release(source);else cancel()}}:null,translated(q.label))
  }
 }
 // Use the same decision for the visible shortcut and the keyboard event.
 // A real pan or loose sheet wins over greetings. The area-wide invitation
 // must not steal doors, a sport, or a ride when the object is elsewhere.
 function usesE(list=picks()){
  const a=list[0]?.a;
  if(!a||Takeover.active()||RiverSport.active()||isPlacing(guard)||player.fly)return false;
  if(['pick','pickup','take','minutes','throw','claw','install','scrape','monday'].includes(a))return true;
  if(vehicle||player.swim||player.stool||aidNow()||Subway.near()||RiverSport.near()||Tennis.near()||nearestStop())return false;
  if(a==='local')return true;
  return !nearCar&&!neighbor&&!buddy
 }
 function hotkeys(list){
  if(!list.length)return [];
  const keys=usesE(list)?['KeyE']:[];
  // F remains available for boarding or kicking. Outside the event, the
  // long-range invitation never consumes reload, chat or other combat keys.
  if(!vehicle&&!nearCar&&!StreetKick.near()&&!boardingTarget())keys.push('KeyF');
  if(keys.length||mine())keys.push('KeyR','KeyT','KeyG');
  return keys.slice(0,3)
 }
 function panSpace(){
  return !vehicle&&!player.swim&&!player.fly&&!mutedUI&&!cursorPanel&&!isPlacing(guard)&&
    !Takeover.active()&&!RiverSport.active()&&!!mine()&&s.pot.holder===id()&&
    !StreetPlay.active('e')
 }
 function key(e){
  if(e.altKey||e.metaKey||e.ctrlKey||!controls()||e.target?.matches?.('textarea,input,[contenteditable="true"]'))return false;
  if(e.code==='Backspace'&&participating()){e.preventDefault();if(!e.repeat)leave();return true}
  if(e.code==='Space'){
   if(e.isComposing||e.keyCode===229||e.scenePad||e.shiftKey||e.target?.isContentEditable||
     /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)||!panSpace())return false;
   const i=picks().findIndex(q=>q.a==='throw');
   if(i<0)return false;
   e.preventDefault();
   if(!e.repeat&&!held)down(i,'keyboard',e.code);
   return true
  }
  let i;
  if(e.code==='Backquote'||e.code==='Semicolon')i=e.code==='Semicolon'?2:e.shiftKey?1:0;
  else{
   if(typeof SceneKeys!=='undefined'&&SceneKeys.enabled())return false;
   if(e.shiftKey||!['KeyE','KeyF','KeyR','KeyT','KeyG'].includes(e.code))return false;
   const list=picks();
   i=hotkeys(list).indexOf(e.code);
   if(i<0||!list[i])return false
  }
  if(e.repeat)return !!held||!!picks()[i];
  if(!down(i,'keyboard',e.code))return false;
  e.preventDefault();return true
 }
 function horn(){
  if(!controls())return;
  external()?.horn?.();
  if(mine()&&vehicle?.style===15)act('bell')
 }
 function tick(dt,metro=false){
  if(Online.arena||!guard||guard.awaitStart||guard.ended||director||viewer||gate==='home'){
   if(external()?.active?.()||external()?.incident?.())external().reset();
   if(drag)couple(null);
   if(held)cancel();
   if(!hud.hidden)hud.hidden=true;
   return
  }
  if(metro){hud.hidden=true;hideSigns();if(external()?.active?.()||external()?.incident?.())external().reset()}
  else external()?.tick?.(dt);
  if(held&&(!controls()||held.source==='pad'&&!padActive||held.code==='Space'&&!panSpace()))cancel();
  const p=actor();
  if(!Online.active){
   offlineClock+=dt;
   if(s.members.length){
    if(guard.hp<=0||race){clear();return}
    R.tick(s,dt,new Map([[p.id,p]]))
   }
  }
  const f=s.paper;
  couple(f.holder===p.id&&f.mode==='carried'&&!f.fold&&!p.passenger&&!metro&&vehicle?vehicle:null);
  if(s.n!==lastNote){
   lastNote=s.n;
   if(mine()){
    if(s.line.includes('叮铃')||s.truck.reason==='合影'){
     tone(1250,1390,.16,.034);tone(1670,1790,.23,.022,'sine',.15);
     for(let i=0;i<min(5,R.count(s,p.id));i++)tone(840+i*130,1040+i*140,.16,.018,'sine',.4+i*.12)
    }else if(s.pot.mode==='flying')tone(560,180,.37,.03,'triangle');
    else if(s.pot.mode==='truck'||s.pot.mode==='van'||s.pot.mode==='meal')tone(184,115,.21,.07,'triangle');
    else if(s.result){for(let i=0;i<4;i++)tone(392+i*98,392+i*98,.27,.028,'sine',i*.16)}
    else tone(690,530,.12,.02)
   }
  }
 }
 /* @include gameplay/saturday-art.js */
 /* @include gameplay/saturday-language.js */
 /* @include gameplay/saturday-ui.js */
 return {reset,leave,participating,tick,draw,paint,key,sceneKeys,usesE,down,release,cancel,horn,receive,open,
  dragonRoar(){
   if(s.pot.mode!=='dragon')return 0;
   const age=s.time-s.pot.since;
   return age>=1.67&&age<3.33?abs(sin((age-1.67)*5.7)):0
  },
  borrowLocal(){return !Online.active&&!mine()&&controls()&&borrow(35)},
  releaseLocal(){if(!Online.active&&!mine())releaseCar()},
  inspect:()=>({scene:s,choices:picks(),you:id(),held:held?.a,loan:loan?.style,active:!!mine()})}
})();
