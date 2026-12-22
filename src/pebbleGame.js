// A voluntary street game, not an inventory operation or a new server activity.
const PebbleGame=(()=>{
 /* @include gameplay/pebble-rules.js */
 const P=PebbleRules;
 /* @include gameplay/pebble-model.js */
 /* @include gameplay/pebble-ground.js */
 /* @include gameplay/pebble-stage.js */
 /* @include gameplay/pebble-panel.js */
 let game=null;
 const active=()=>!!game&&gate==='pebble';
 const eligible=()=>!!guard&&!guard.awaitStart&&!guard.ended&&!director&&!viewer&&!vehicle&&!race&&
    !Online.arena&&!Subway.active()&&(!Online.active||!!Online.connected&&Online.me?.hp>0&&!Online.me.activity&&!Online.me.ride);
 function open(site){
   if(!eligible()||!site||![site.x,site.y,site.z].every(Number.isFinite)||game||gate||paused||hudPause)return false;
   const s=game={rules:P.create(),site,player,guard,me:Online.me,keys:new Set(),clock:0,home:{x:player.x,z:player.z,y:player.y}};
   bootSound();s.view=pebbleStage(site,People.of(player));s.ui=pebblePanel(s);s.ui.say(site.cheer);s.ui.paint();
   reflectDirty=true;return true
 }
 function reset(){
   if(!game)return;
   CityLife.endCheers('pebble');
   const prev=game;game=null;prev.view.dispose();reflectDirty=true
 }
 function leave(){
   if(!game)return;
   reset();
   if(gate==='pebble'){closeSheet();cool=max(.18,cool);viewCamera(.014)}
 }
 if(typeof MiniExit!=='undefined')MiniExit.bind('pebble',()=>{
   const s=game;
   return s&&{title:['退出抓石子？','Leave Pebble Catch?'],valid:()=>game===s,leave,
     pause(){s.ui.releaseInput();s.keys.clear();s.stick=s.pad=null}}
 });
 function restart(){
   if(!active())return;
   game.ui.releaseInput();game.keys.clear();game.stick=game.pad=null;
   game.rules=P.create();game.rules.clock=.62;
   game.voiceUntil=0;game.ui.paint();tone(285,424,.098,.092)
 }
 function action(){
   if(!active())return;
   const q=game.rules;
   if(q.phase==='won'){restart();return}
   if(q.phase==='result'&&q.time<.45)return;
   P.act(q);game.ui.paint()
 }
 function sound(s,id){
   if(id==='take'){tone(628,377,.043,.15,'triangle');hiss(2360,400,.037,.082)}
   if(id==='swing')hiss(380,1150,.16,.077);
   if(id==='throw')tone(440,716,.092,.069,'sine');
   if(id==='miss'||id==='empty')tone(342,235,.149,.084,'triangle');
   if(id==='clink')tone(852,389,.053,.11,'triangle');
   if(id==='slip'){tone(512,266,.071,.11,'triangle',.17);hiss(1150,400,.066,.072,.21)}
   if(id==='won'||id==='good'){
     const notes=id==='won'?[494,622,740,988,1245,1480]:[493,659,830];
     notes.forEach((hz,i)=>tone(hz,hz,.17,.115,'triangle',i*.066));
     if(id==='won')BottleFlip.applaud(8)
   }
   if(['won','good','miss','empty'].includes(id)){
     const text=PebbleSpots.react(id==='won'?'finish':id==='good'?'good':'miss',s.site);
     s.ui.say(text)
   }
 }
 function move(s,dt){
   const q=s.rules,p=s.pad||s.stick||{},keys=s.keys,key=(a,b)=>+(keys.has(a)||keys.has(b));
   const x=key('ArrowRight','KeyD')-key('ArrowLeft','KeyA')+(p.x||0);
   const z=key('ArrowDown','KeyS')-key('ArrowUp','KeyW')+(p.z||0);
   const len=hypot(x,z);
   if(len>.04){
     const speed=P.speed(q.heldAtThrow)*dt/max(1,len);
     P.aim(q,q.hand.x+x*speed,q.hand.z+z*speed)
   }
   s.pad=null
 }
 function step(dt){
   const s=game;if(!s)return;
   if(!active()){reset();return}
   if(!eligible()||s.guard!==guard||s.player!==player||s.me?.id!==Online.me?.id||
      blip(s.home,player)>.85||abs(player.y-s.home.y)>.46){leave();return}
   if(document.hidden||window.parkViewport?.blocked||typeof MiniExit!=='undefined'&&MiniExit.active('pebble'))return;
   s.clock+=dt;move(s,dt);P.tick(s.rules,dt);
   for(const e of s.rules.events)sound(s,e);
   s.rules.events.length=0
 }
 function key(e){
   if(!active())return false;
   if(e.metaKey||e.ctrlKey||e.altKey)return true;
   e.preventDefault();if(e.repeat)return true;
   Online.userInput();
   const k=e.code;
   if(k==='Escape')leave();
   else if(k==='KeyR')restart();
   else if(['KeyE','Space','Enter','NumpadEnter'].includes(k))action();
   else game.keys.add(k);
   return true
 }
 function pad(h,tap,l){
   if(!active())return false;
   if(tap(1)||tap(9)){leave();return true}
   if(tap(3))restart();else if(tap(0))action();
   if(active()&&(l.x||l.y||h(12)||h(13)||h(14)||h(15)))game.pad={x:l.x+(+h(15))-(+h(14)),z:l.y+(+h(13))-(+h(12))};
   return true
 }
 addEventListener('keyup',e=>game?.keys.delete(e.code));
 addEventListener('blur',()=>{if(game){game.ui.releaseInput();game.keys.clear();game.stick=game.pad=null}});
 function paint(){if(active()){game.view.draw(game.rules);game.ui.paint()}}
 return {open,active,leave,reset,step,key,pad,paint,eye:()=>active()&&game.view.eye(game.rules)}
})();
