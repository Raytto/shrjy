// First-person hotpot. The street owns the table and the seat, while a
// short-lived close-up owns only the soup, chopsticks, heat and reactions.
const Hotpot=(()=>{
 const lang=(cn,en)=>window.parkLanguage.en?en:cn;
 /* @include gameplay/hotpot-rules.js */
 /* @include gameplay/hotpot-sites.js */
 /* @include gameplay/hotpot-street.js */
 /* @include gameplay/hotpot-stage.js */
 /* @include gameplay/hotpot-lines.js */
 /* @include gameplay/hotpot-panel.js */
 let game=null;
 const active=()=>!!game&&gate==='hotpot';
 const ready=()=>!!guard&&!guard.ended&&!guard.awaitStart&&!director&&!viewer&&!vehicle&&!race&&!shootout&&
   !Online.arena&&!Subway.active()&&!Takeover.active()&&!isPlacing(guard)&&
   (Online.active?Online.connected&&Online.me?.hp>0&&!Online.me.activity&&!Online.me.ride:civilianStreet());
 function reset(){
   if(!game)return;
   const prev=game;game=null;
   prev.view.dispose();
   if(player===prev.player&&player?.stool===prev.seated)standUp(true);
   reflectDirty=true
 }
 function leave(){
   if(!game)return;
   reset();
   if(gate==='hotpot'){closeSheet();cool=max(.19,cool);viewCamera(.016)}
 }
 if(typeof MiniExit!=='undefined')MiniExit.bind('hotpot',()=>{
   const s=game;
   return s&&{title:['离开火锅桌？','Leave the hotpot table?'],valid:()=>game===s,leave,
     pause(){s.rule.held=null;s.rule.stir=false}}
 });
 function occupied(p,priority=false){
   // A delayed pose packet can let both guests press E at once. Use
   // the same room-slot tie breaker as the street board games. Walking
   // past another table can never unseat a guest who is already eating.
   if(Online.active)for(const peer of Online.peers.values())
     if(peer.hp&&!peer.offline&&!peer.activity&&!peer.ride&&
        (!priority||peer.pose===8272&&peer.slot<Online.me?.slot)&&
        abs(peer.y-p.seatY)<.72&&blip(peer,p.o)<.53)return true;
   return false
 }
 function open(p){
   if(!p||game||gate||paused||hudPause||player.stool||p!==near())return false;
   if(occupied(p)){tip(lang('这个凳子有人啦，换个位置吧。','Seat taken. Try another table.'));return false}
   bootSound();
   const view=potStage(p);
   sitDown(p);
   const s=game={rule:Scald.create(),player,guard,seated:player.stool,p,view,me:Online.me?.id};
   s.ui=potPanel(s);
   step(.001);return true
 }
 function feed(type,key){
   if(!active())return;
   const q=game.rule;
   if(q.pause){if(type==='start')pause(false);return}
   Online.userInput();
   // An input-source change can swallow the controller's button-up.
   // Let the first mouse or keyboard tap lift a still-submerged piece.
   if(!padActive&&(q.held==='pad'||q.held==='padX')&&key!=='pad'&&key!=='padX'&&type==='start')q.held=null;
   const before=q.phase,food=q.food,sauce=q.sauce;
   Scald[type](q,key);
   if(before!==q.phase){
     if(q.phase==='dip'){
       hiss(880,4050,.29,.092,.16);tone(433,229,.092,.049,'sine',.19)
     }else if(q.phase==='lift')tone(442,624,.077,.036,'triangle');
     else if(q.phase==='sauce'){
       tone(384,265,.108,.053,'sine',.41);tone(726,504,.093,.044,'sine',.59)
     }else if(q.phase==='eat'){
       hiss(3527,1281,.12,.053,.27);tone(230,138,.16,.052,'triangle',.31)
     }
   }else if(food!==q.food||sauce!==q.sauce)tone(525,714,.058,.045,'triangle');

   game.ui.paint()
 }
 function react(mark){
   if(mark==='tender'){
     (game.rule.plate.at(-1).badge?[659,830,988,1319,1661]:[659,830,988]).forEach((n,i)=>tone(n,n,.15,.106,'triangle',.065*i));
     hiss(2884,1225,.12,.065,.32)
   }else if(mark==='raw')tone(382,285,.16,.107,'sine');
   else{tone(342,223,.26,.095,'triangle');hiss(725,455,.19,.074,.065)}
 }
 function pause(on){
   if(!active())return;
   game.rule.pause=on;game.rule.held=null;
   game.ui.paint()
 }
 addEventListener('blur',()=>pause(true));
 addEventListener('gamepaddisconnected',()=>{if(active()&&(padActive||game.rule.held==='pad'||game.rule.held==='padX'))pause(true)});
 addEventListener('park-viewport',()=>{if(window.parkViewport?.blocked)pause(true)});
 addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
 function step(t){
   if(!active()){reset();return}
   const s=game,q=s.rule;
   if(!ready()||s.guard!==guard||s.player!==player||s.me!==Online.me?.id||
      player.stool!==s.seated||blip(player,s.seated)>.53||abs(player.y-s.seated.base)>.6||
      player.fly||player.swim||!live(s.p)||currentAt(player.x,player.z).h>player.y+.45){
     leave();return
   }
   if(occupied(s.p,true)){
     leave();tip(lang('两个人抢到同一张凳子啦，换一桌试试。','Someone took this seat at the same time. Try another table.'));return
   }
   if(document.hidden||window.parkViewport?.blocked){pause(true);return}
   if(typeof MiniExit!=='undefined'&&MiniExit.active('hotpot'))return;
   // A frozen close-up only needs a new draw after a canvas resize.
   if(q.pause&&s.w===canvas.width&&s.h===canvas.height){s.ui.paint();return}
   s.w=q.pause?canvas.width:0;s.h=q.pause?canvas.height:0;
   const prev=q.heat,result=Scald.step(q,t);
   if(prev<Scald.sweet&&q.heat>=Scald.sweet)tone(716,869,.094,.094);
   if(result)react(result);
   s.view.draw(q);s.ui.paint()
 }
 function key(e){
   if(!active())return false;
   if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return true;
   e.preventDefault();if(e.repeat)return true;
   if(e.code==='Escape')leave();
   else if(e.code==='KeyP')pause(!game.rule.pause);
   else if((e.code==='Space'||e.code==='Enter')&&document.activeElement?.matches('#potStage button'))document.activeElement.click();
   else if(e.code==='KeyQ')feed('choose','tripe');
   else if(e.code==='KeyR')feed('choose','beef');
   else if(/^(?:Digit|Numpad)[123]$/.test(e.code))feed('flavor',1<<(Number(e.code.at(-1))-1));
   else if(e.code==='KeyF')feed('more',e.code);
   else if(e.code.startsWith('Arrow')){
     const x=Number(e.code==='ArrowRight')-Number(e.code==='ArrowLeft');
     const z=Number(e.code==='ArrowDown')-Number(e.code==='ArrowUp');
     if(game.rule.phase==='ready'&&x)feed('choose',x===1?'beef':'tripe');
     else Scald.point(game.rule,x,z)
   }
   else if(['KeyE','Space','Enter','NumpadEnter'].includes(e.code))feed('start',e.code);
   return true
 }
 addEventListener('keyup',e=>{if(active()&&game.rule.held===e.code)feed('release',e.code)});
 function pad(h,tap,l){
   if(!active())return false;
   const q=game.rule;
   if(tap(1)){leave();return true}
   if(tap(9)){pause(!q.pause);return true}
   if(tap(0))feed('start','pad');
   else if(tap(2))feed('more','padX');
   else if(tap(14)||tap(15))feed('choose',tap(15)?'beef':'tripe');
   else if(tap(4)||tap(3)||tap(5))feed('flavor',tap(4)?1:tap(3)?2:4);
   if(q.held==='pad'&&!h(0)||q.held==='padX'&&!h(2))feed('release',q.held);
   if(q.phase==='dip'){
     const x=Number(!!h(15))-Number(!!h(14)),z=Number(!!h(13))-Number(!!h(12));
     if(x||z)Scald.point(q,x,z);
     else if(l&&(l.x||l.y))Scald.point(q,l.x,l.y)
   }
   return true
 }
 return {build,sites,near,mount,draw:streetPots,open,active,reset,step,key,pad}
})();
