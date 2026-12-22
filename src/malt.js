// Park malt candy has its own counter, wallet handshake and first-person
// camera. Sugar painting continues to use the CityLife turntable.
const MaltCandy=(()=>{
 const lang=(cn,en)=>window.parkLanguage.en?en:cn;
 const {price,sites:patches}=maltSites();
 const sites=()=>patches;
 const name=()=>lang('搅搅糖','Pulled candy');
 const balance=()=>(Online.me||Online.solo)?.cash||0;
 /* @include gameplay/malt-motion.js */
 /* @include gameplay/malt-street.js */
 /* @include gameplay/malt-ribbon.js */
 /* @include gameplay/malt-hands.js */
 /* @include gameplay/malt-stage.js */
 /* @include gameplay/malt-panel.js */
 let game=null,serial=0;
 const active=()=>!!game&&gate==='malt';
 const ready=()=>!!guard&&!guard.ended&&!guard.awaitStart&&!director&&!viewer&&!vehicle&&!race&&!shootout&&
   !Online.arena&&!Subway.active()&&!Takeover.active()&&!isPlacing(guard)&&
   (Online.active?Online.connected&&Online.me?.hp>0&&!Online.me.activity&&!Online.me.ride:civilianStreet()&&!!Online.solo);
 const stillHere=s=>ready()&&s.guard===guard&&s.player===player&&s.me===Online.me&&!player.stool&&
   !player.fly&&!player.swim&&validApproach(s.p,player,.15)&&live(s.p)&&
   currentAt(player.x,player.z).h<=player.y+.44;
 function reset(){
   if(!game)return;
   const s=game;game=null;
   // A paid but undelivered order stays redeemable at the same cart.
   if(s.me&&s.me===Online.me&&Online.connected&&s.paid)
     Online.send({t:'malt.end',site:s.p.id,req:s.req,ticket:s.ticket});
   s.view.dispose();s.ui?.release();
   reflectDirty=true
 }
 function leave(){
   if(!game)return;
   reset();
   if(gate==='malt'){closeSheet();cool=max(.21,cool);viewCamera(.016)}
 }
 if(typeof MiniExit!=='undefined')MiniExit.bind('malt',()=>{
   const s=game;
   return s&&{title:['退出搅搅糖？','Leave Pulled Candy?'],valid:()=>game===s,pause:stop,leave}
 });
 function begin(flavor){
   const s=game;
   if(!s||s.paid)return;
   s.paid=true;s.wait=0;s.phase='mix';s.color=flavor;
   s.q=MaltMotion.create();
   tone(582,768,.115,.061,'triangle');
   s.ui.paint()
 }
 function error(why){
   if(!game)return;
   game.phase='error';game.why=why;game.wait=0;
   game.ui.paint()
 }
 function request(op){
   const s=game;
   s.req=++serial;s.wait=performance.now()+5500;s.phase=op==='quote'?'quote':'pay';
   Online.position(true);
   if(!Online.send({t:'malt.'+op,site:s.p.id,req:s.req,ticket:s.ticket,flavor:s.color}))
     return error('offline');
   s.ui.paint()
 }
 function choice(){
   const s=game;
   if(!s||s.paid)return;
   s.why='';s.ticket=undefined;
   if(s.me)return request('quote');
   s.phase='choose';s.ui.paint()
 }
 function receive(m){
   const s=game;
   if(!active()||!s.me||s.me!==Online.me||s.paid||s.req!==m.req||s.p.id!==m.site||!s.wait)return;
   s.wait=0;
   if(m.kind==='error')return error(m.why);
   if(typeof m.ticket!=='string'||!m.ticket||!Number.isSafeInteger(m.cash)||m.cash<0||
      (m.kind!=='quote'&&m.kind!=='served')||s.phase==='pay'&&m.ticket!==s.ticket||
      m.kind==='served'&&m.flavor!=='red'&&m.flavor!=='green')return error('offline');
   s.me.cash=m.cash;s.ticket=m.ticket;
   if(m.kind==='served')return begin(m.flavor);
   s.phase='choose';s.ui.paint()
 }
 function buy(color){
   const s=game;
   if(!active()||s.phase!=='choose'||s.paid||document.hidden||window.parkViewport?.blocked)return;
   if(!stillHere(s)||!stationClear(s.p)){leave();return}
   Online.userInput();
   if(balance()<price)return error('funds');
   s.color=color;
   if(s.me)return request('buy');
   if(!Online.spendSolo(price,name()))return error('funds');
   begin(color)
 }
 function open(p){
   if(!p||game||gate||paused||hudPause||player.stool||p!==near())return false;
   bootSound();
   const s=game={player,guard,p,me:Online.me,view:maltStage(),q:MaltMotion.create(),
     color:'red',paid:false,phase:'choose',hold:null,action:'',until:0,wait:0};
   s.ui=maltPanel(s);choice();
   step(.001);return true
 }
 function stop(){
   if(game){game.hold=null;game.action='';game.until=0;game.ui?.release()}
 }
 function press(op,id){
   const s=game;if(!active()||s.phase!=='mix'||s.hold===id)return;
   Online.userInput();
   s.hold=id;s.action=op;s.until=s.q.time+(op==='pull'?.4:.43);
   tone(op==='pull'?410:295,op==='pull'?671:422,.107,.032,'sine');
   s.ui.paint()
 }
 function release(id){
   if(game?.hold===id)game.hold=null
 }
 function eat(){
   if(!active()||game.phase!=='mix')return;
   Online.userInput();stop();game.phase='eat';game.ui.paint()
 }
 function select(color){
   if(!game||game.phase!=='choose')return;
   game.color=color;game.ui.paint()
 }
 function accept(){
   if(game.phase==='mix')eat();
   else if(game.phase==='choose')buy(game.color);
   else if(game.phase==='error')choice()
 }
 function step(t){
   if(!active()){reset();return}
   const s=game,q=s.q;
   if(!stillHere(s)){leave();return}
   if(document.hidden||window.parkViewport?.blocked){stop();return}
   if(s.wait&&performance.now()>s.wait)error('timeout');
   if(typeof MiniExit!=='undefined'&&MiniExit.active('malt'))return;
   if(s.paid){
     if(!s.hold&&q.time>=s.until)s.action='';
     const turns=q.turns,pulls=q.pulls,bite=q.bite;
     MaltMotion.tick(q,s.phase==='eat'?'eat':s.action,t);
     if(q.turns>turns||q.pulls>pulls){
       tone(376,228,.068,.031,'triangle');
       if(q.pulls>pulls)tone(739,870,.125,.043,'sine',.082)
     }
     if(q.bite>.66&&bite<=.66){
       hiss(1370,440,.119,.042);tone(695,458,.094,.037,'sine',.07)
     }
     if(q.bite>=1){leave();tip(lang('甜丝丝的！','Sweet to the last strand!'));return}
   }
   if(!s.paid&&s.width===canvas.width&&s.height===canvas.height&&s.lastColor===s.color){
     s.ui.paint();return
   }
   s.width=canvas.width;s.height=canvas.height;s.lastColor=s.color;
   s.view.draw(s);s.ui.paint()
 }
 addEventListener('blur',stop);
 addEventListener('gamepaddisconnected',stop);
 addEventListener('park-viewport',()=>{if(window.parkViewport?.blocked)stop()});
 addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 addEventListener('keyup',e=>release(e.code));
 function key(e){
   if(!active())return false;
   if(e.altKey||e.ctrlKey||e.metaKey)return true;
   e.preventDefault();if(e.repeat)return true;
   if(e.code==='Tab')game.ui.tab(e.shiftKey);
   else if(e.code==='Escape')leave();
   else if(['ArrowLeft','KeyA'].includes(e.code)){
     if(game.paid)press('twist',e.code);else select('red')
   }else if(['ArrowRight','KeyD'].includes(e.code)){
     if(game.paid)press('pull',e.code);else select('green')
   }else if((e.code==='Enter'||e.code==='Space')&&document.activeElement?.matches('#maltPlay button:not([hidden])'))
     document.activeElement.click();
   else if(['KeyE','Space','Enter','NumpadEnter'].includes(e.code))accept();
   return true
 }
 function pad(h,tap){
   if(!active())return false;
   if(tap(1)){leave();return true}
   if(tap(0)){accept();return true}
   if(game.phase==='choose'){
     if(tap(14))select('red');if(tap(15))select('green')
   }else if(game.phase==='mix'){
     const twist=h(6)||h(4)||h(2),pull=h(7)||h(5)||h(3);
     if(twist&&!pull)press('twist','lt');
     else if(pull)press('pull','rt');
     else{release('lt');release('rt')}
   }
   return true
 }
 return {build,sites,available,mount,draw,near,open,reset,step,key,pad,receive,active}
})();
