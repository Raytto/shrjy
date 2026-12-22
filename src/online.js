// The two modes use one world. Hosted startup waits for a mode before creating it.
// Only the host handles the optional device cookie.
/* @include ui/hud/street.js */
const Online=(()=>{
 const hosted=!!window.parkOnline,peers=new Map(),bySlot=new Map();
 let wire=null,me=null,shift=0,socket=null,resume='',connected=false,lastMove=0,lastFrame=0;
 let offset=0,offsetReady=false,ping=0,lostAt=0,retryAt=0,attempts=0,input=false,lastPresence=0;
 let tracking='',nextMap=0;
 const {names,colors,skins,avatar,accountMenu,esc}=StreetStart;
 let inArena=false,locker=false,sunriseAt=null;
 // The roof stays at 08:00 until takeoff. Late joins, menus and reconnects
 // never restart the sun or advance it based on the local rendering rate.
 function roomHour(ms,start){
   return (8+(start==null?0:max(0,ms-start)%(daySeconds*1000)*24/(daySeconds*1000)))%24
 }
 // Retain the day parity which the wall clock deliberately discards.
 // A short arena match shares the same weather on all clients, even if
 // they joined after takeoff. Vary its first day with the match start.
 function roomWeatherSeconds(ms,start,arena){
   if(start==null)return 0;
   const extra=arena&&Math.floor(start/1000)%2?daySeconds:0;
   return (max(0,ms-start)+extra*1000)%(daySeconds*2000)/1000
 }
 const mods=()=>inArena?[ZoneNet,FieldNet,RubbleNet,Arena]:[ZoneNet,FieldNet,MotorNet,ActivityNet,RubbleNet,TransitNet,HospitalNet,WalkNet,FleetNet,BoardNet,parkSiege];
 const all=(fn,...args)=>{for(const m of mods())m[fn]?.(...args)};
 const money=n=>'¥'+Number(n).toLocaleString('zh-CN');
 // Only display a confirmed hit on the authoritative response. The short
 // cyan pulse reports local dispatch, even when that response is delayed.
 const outstanding=new Map();
 let delayed=false,rejectUntil=0,reticleTimer=0;
 function reticle(phase){
   const el=$('cross');if(!el)return;
   if(phase==='cast'&&el.dataset.shot==='hit')return;
   clearTimeout(reticleTimer);el.dataset.shot=phase;
   reticleTimer=setTimeout(()=>{delete el.dataset.shot},phase==='hit'?180:130)
 }
 function feedback(m){
   if(m.t==='field.hit')reticle('hit');
   if(m.ack!==undefined&&(m.t==='field.ammo'||m.t==='field.bag'||m.t==='arena.kit')){
     for(const n of outstanding.keys())if(n<=m.ack)outstanding.delete(n)
   }
 }
 function checkLink(){
   if(!connected||document.hidden||!me)return;
   const t=performance.now(),since=outstanding.values().next().value;
   const slow=t-lastFrame>950||since!=null&&t-since>650||socket?.bufferedAmount>65536;
   if(delayed===slow)return;
   delayed=slow;
   const el=$('onLink');el.hidden=!slow;
   if(slow)el.textContent='网络延迟，等待同步…'
 }
 function clearFeedback(){
   delayed=false;rejectUntil=0;outstanding.clear();clearTimeout(reticleTimer);
   const el=$('cross');if(el)delete el.dataset.shot
 }
 function canFire(){
   const t=performance.now();
   if(connected&&socket?.readyState===1&&socket.bufferedAmount<=65536&&t-lastFrame<=1700)return true;
   if(t>=rejectUntil){rejectUntil=t+1450;notice('网络不稳，本次操作未发送')}
   return false
 }
 function send(m){
   const cast=m.t==='field.shot'||m.t==='arena.shot';
   const t=performance.now();
   if(cast?!canFire():!connected||socket?.readyState!==1||socket.bufferedAmount>262144)return false;
   if(cast)m.cast=Math.round(t);
   if(cityLink){
     actionPoint(m.t);
     if(nodeHits&&!m.absorbed&&(m.t==='field.shot'||m.t==='field.punch'))contacts.cast(m)
   }
   try{socket.send(wire&&m.t==='zone.push'&&wire.packet(m)||JSON.stringify(m))}
   catch{abandon(socket);return false}
   if(cast){outstanding.set(m.seq,t);reticle('cast')}
   return true
 }
 function notice(text){if(gate==='phone'&&$('onAlert'))phoneToast(text);else tip(text)}
 function init(){
   {
     const root=document.createElement('div');root.id='onLayer';
     root.innerHTML='<div id="onNames"></div><button type="button" id="onMobile" hidden aria-label="打开手机"></button><div id="onLink" hidden></div>';
     root.append(GameTips.feed());document.body.append(root);
     $('onMobile').onclick=()=>home();
     addEventListener('resize',cityMail.align);
     document.addEventListener('visibilitychange',cityMail.pause);
     addEventListener('keydown',captureKey,true)
   }
   if(hosted){
     streetChat.init();
     $('onWalletHud').onclick=()=>wallet();
     $('streetTask').onclick=()=>{const p=FieldNet.goal();if(p?.task==='driver')openAtlas(MotorNet.driver.route.d.id);else if(p?.indoor)notice(p.label);else if(p?.task)locate(p,p.label)};
     for(const key of ['keydown','pointerdown','pointermove','wheel','touchstart'])addEventListener(key,e=>{if((me||locker)&&e.isTrusted&&!e.repeat)input=true},{capture:true,passive:true});
     document.addEventListener('visibilitychange',()=>{if(cityLink&&document.hidden)position(true);presence()},true);
     addEventListener('pagehide',()=>{if(me){ZoneNet.saveCache(true);ZoneNet.flush();position(true);if(!inArena)send({t:'quit'});else socket?.close()}else if(waiting)finish('')});
     document.addEventListener('visibilitychange',()=>{if(waiting)linePulse(waiting)});
     Arena.init();setInterval(heartbeat,500)
   }
   all('init')
 }
 function tick(dt){
   chalk.tick();homeRest.tick();
   if(me){
     if(soloShown)showSolo(null);
     checkLink();streetChat.tick();if(CampusCS.active())return;
     position();smooth(dt);all('tick',dt);
     if(gate==='map'&&atlasView&&!document.hidden){
       const now=performance.now();
       if(now>=nextMap){nextMap=now+1500;atlasView.draw()}
       else atlasView.refreshLive(now)
     }
     const hide=inArena||!!gate||!me.hp||!!race?.online||mutedUI||!!viewer;
     if(hide&&!$('streetTask').hidden)$('streetTask').hidden=true;
     if($('onMobile').hidden!==hide)$('onMobile').hidden=hide;
     $('onNames').hidden=!!gate&&gate!=='tennis'||!inArena&&(!connected||!me.hp||!!viewer||!!director||mutedUI);
     if($('onWalletHud').hidden!==hide)$('onWalletHud').hidden=hide;
     const el=$('onCash'),val=money(me.cash);
     if(el&&el.textContent!==val){el.textContent=val;ItemPrice.refresh($('onContent'),me.cash,money)}
     receipts.tick();if(!inArena)lifeTick();
   }else{RubbleNet.tick(dt);soloTick(dt)}
 }
 function draw(){if(me){drawOthers();all('draw')}else{RubbleNet.draw();if(soloShown){MotorNet.draw();soloWorkDraw()}}}
 /* @include online/street-chat.js */
 /* @include online/nametags.js */
 /* @include online/transport.js */
 /* @include online/receipts.js */
 /* @include online/contacts.js */
 /* @include online/session.js */
 /* @include online/character.js */
 /* @include online/entrance.js */
 /* @include online/phone-icons.js */
 /* @include online/play-folder.js */
 /* @include online/company-calls.js */
 /* @include online/life.js */
 /* @include online/feedback.js */
 /* @include online/inbox.js */
 /* @include online/mail-preview.js */
 /* @include online/mail-schedule.js */
 /* @include online/park-siege.js */
 /* @include online/mail-guide.js */
 /* @include online/lens.js */
 /* @include online/solo-work.js */
 /* @include online/solo.js */
 /* @include online/phone-apps.js */
 /* @include online/phone-pages.js */
 /* @include online/boards-crossings.js */
 /* @include online/chalk.js */
 /* @include online/home-rest.js */
 /* @include online/boards.js */
 /* @include online/ear-service.js */
 /* @include online/basket.js */
 /* @include online/phone-grip.js */
 /* @include online/phone.js */
 return {init,tick,draw,metroPlayers(){if(me&&!inArena&&connected)drawOthers()},courtPeers(){if(me&&!inArena&&connected&&gate==='tennis')drawOthers()},hosted,editSoloLook,get solo(){return soloUser()},spendSolo,send,position,get cityLink(){return cityLink},get nodeHits(){return nodeHits},get rememberLogin(){return rememberHere},photoFrame,lifeSend,get life(){return life},receipts,canFire,notice,padKey,userInput(){if(me||locker)input=true},peers,esc,home,phone,close,locate,login,logout,forgetLogin,accountMenu,menu,chooser,icons:avatar,money,
  get weatherSeconds(){return roomWeatherSeconds(netNow(),inArena?(Arena.state.startedAt||null):sunriseAt,inArena)},
  get arena(){return inArena},get hour(){return roomHour(netNow(),inArena?(Arena.state.startedAt||null):sunriseAt)},get serverNow(){return netNow()},get latency(){return ping},get me(){return me},get active(){return !!me},get connected(){return connected},
  get coastingOffline(){return !connected&&lostAt&&Date.now()-lostAt<4000&&!document.hidden&&localTravel()},
  contact:()=>phoneFeedback.open(),boards:BoardNet,ear,basket,phoneHeld,phoneFrame,phoneRepaint,get writingChat(){return streetChat.writing()},
  chalk,homeRest,playerTint:streetNames.tint,get tracked(){return peers.get(tracking)},get page(){return gate==='phone'?title:''},get bySlot(){return bySlot}}
})();
 /* @include online/patrol.js */
 /* @include online/world-boss.js */
 /* @include online/encounters.js */
