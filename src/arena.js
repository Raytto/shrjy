// Survival uses the same encrypted transport and city renderer, with its
// own set of peers, leases, inventory and results for each flight.
const Arena=(()=>{
 let state={},shots=0,board=null,roofClock='',lastHint=0,lastBranch=0;
 const active=()=>!!Online.me&&Online.arena;
 const live=()=>!results&&active()&&state.phase==='playing'&&!state.dead&&!state.air&&!ArenaFlight.airborne&&Online.me.hp>0;
 const lobby=()=>state.phase==='lobby'||state.phase==='countdown';
 const badge=p=>trophy(p.medal?.[0]??0,p.medal?.[1]??1,true);
 const pending=new Map(),residents=new Map();
 /* @include arena/match.js */
 /* @include arena/rivals.js */
 function init(){
   if(board)return;
   board=document.createElement('div');board.id='arRoof';board.hidden=true;
   document.body.append(board);
   addEventListener('wheel',e=>{
     if(!active()||gate||!e.deltaY||e.ctrlKey)return;
     if(live())ArenaKit.wheel(Math.sign(e.deltaY));
     e.stopImmediatePropagation();e.preventDefault()
   },{capture:true,passive:false})
 }
 function join(){
   init();state={phase:'lobby',waiting:1,air:false};shots=0;pending.clear();assigned.clear();
   document.body.classList.add('arMode','arWaiting');
   ArenaKit.init();ArenaFlight.init();ArenaLoot.init();
   guard.maxHP=100;guard.hp=100;guard.ward=0;guard.maxWard=110;guard.safe=0;
   guard.free=false;guard.slot=4;tool=4;guard.orbMode=false;
   // Ambient residents, rewards and daily inventory cannot be used here.
   for(const n of crowd){residents.set(n,[n.seated,n.pooled]);n.seated=n.pooled=true}
 }
 function reset(){
   for(const [n,[sat,inactive]] of residents){n.seated=sat;n.pooled=inactive}
   residents.clear();
   ArenaLoot.clear();ArenaFlight.clear();ArenaKit.clear();leaveLocker();
   pending.clear();assigned.clear();state={};roofClock='';ring=null;steerAt=stepNumber=lastHint=lastBranch=shots=0;
   if(board){board.hidden=true;board.replaceChildren()}
   document.body.classList.remove('arMode','arWaiting','arFinished')
 }
 function receive(m){
   if(m.t.startsWith('arena.flight'))return ArenaFlight.receive(m);
   if(m.t.startsWith('arena.loot'))return ArenaLoot.receive(m);
   if(m.t==='arena.bots')return plan(m);
   if(m.t==='arena.state'){
     state=m;document.body.classList.toggle('arWaiting',lobby());
     if(!lobby()&&board)board.hidden=true;
     if(m.air&&gate&&gate!=='auth'){closeSheet(false);resumeUnlocked()}
     return
   }
   if(m.t==='arena.history'){history=m.history;logbook();return}
   if(m.t==='arena.result'){
     if(results&&results.at===m.row.at)return;
     results=m.row;history=m.history;cancelInput();GameTips.reset();
     document.body.classList.add('arFinished');
     if(player.stool)standUp(true);
     if(ArenaFlight.choosing)ArenaFlight.key({code:'Escape'});
     scoreScreen();return
   }
   if(m.t==='arena.look'){
     for(const [slot,id,tier,helmet,vest,bag] of m.list){
       const p=Online.bySlot.get(slot);
       if(p)Object.assign(p,{arenaItem:id?{id,tier}:null,arenaHelmet:helmet,arenaVest:vest,arenaBag:bag})
     }
     return
   }
   if(m.t==='arena.out'){
     if(!results&&!gate&&!ArenaFlight.choosing&&m.slot!==Online.me?.slot)Online.notice(m.killer?m.killer+' 击倒了 '+m.name:m.name+' · '+m.cause);
     return
   }
   if(m.t==='arena.swing'){
     const q=Online.bySlot.get(m.slot);if(q)q.arenaSwipe=sim;
     return
   }
   if(m.t==='arena.kit'){
     // A full loadout after a broken socket supersedes speculative ammo.
     // Never resend an unacknowledged shot across a new connection.
     if(m.catalog)pending.clear();
     shots=max(shots,m.ack||0);
     for(const n of pending.keys())if(n<=m.ack)pending.delete(n);
     ArenaKit.update(m.kit,m.catalog);
     guard.hp=Online.me.hp=m.hp;arm()
     if(m.spent){
       AutoEquip.release();
       const next=ArenaKit.current();
       Online.notice(ArenaKit.catalog[m.spent].name+'子弹耗尽 · 已切换到'+
         (next?ArenaKit.catalog[next.id].name+(next.loaded?'':'，请换弹'):'拳头'))
     }
   }
 }
 function arm(){
   const item=ArenaKit.current(),g=guard;
   if(!g||!ArenaKit.kit)return;
   const gun=ArenaKit.catalog[item?.id]?.kind==='gun';
   if(gun){
     if(g.path!==item.id||g.slot!==0){
       const timer=cool;g.unlocked[item.id]=arsenal[item.id].lo;
       equip(item.id);cool=max(timer,.12)
     }
     g.clip=max(0,item.loaded-[...pending.values()].filter(k=>k===item.id).length);
     g.reload=0
   }else{
     g.slot=4;tool=4;g.reload=0;g.clip=0;g.orbMode=false
   }
 }
 function tick(dt){
   if(!active()||results)return;
   if(lobby()){
     const secs=max(0,ceil((state.endsAt-Online.serverNow)/1000)),n=state.waiting||1;
     const s=n+':'+secs+':'+(history?.tier??0);
     board.hidden=!!gate;
     if(roofClock!==s){
       roofClock=s;
       board.innerHTML='<div class="arPilot">'+badge(Online.me)+Online.icons(Online.me.avatar)+'<b>'+safe(Online.me.name)+'</b></div>'+
         '<div>乐狗天台　<b>'+n+' / 30</b>　<strong>'+(state.endsAt?mm(secs):'等待第 2 位玩家')+'</strong></div>'+
         '<small>'+(state.endsAt?'倒计时结束后，AI 补齐 30 人':'两名真人开始 2 分钟倒计时，满员即飞')+'</small>'
     }
   }
   if(state.phase==='playing'){
     ArenaFlight.tick(dt);simulateRivals();ArenaLoot.tick(dt)
   }
   ArenaKit.tick(dt);
   if(guard){guard.hp=Online.me.hp;guard.ward=ArenaKit.kit?.gear.vest?.hp||0}
 }
 function draw(){
   if(!active()||results)return;
   if(state.phase==='playing'){ArenaFlight.draw();if(live())ArenaLoot.draw()}
 }
 function hud(){
   const gear=ArenaKit.kit?.gear;
   put('roundLabel',lobby()?'乐狗天台 · 单排':'吃鸡战场 · 单排');
   put('roundName',placeName(player));put('killcount','× '+(state.kills||0));
   put('record','异兽 '+(state.monsters||0));put('runTime',round(Online.latency)+' ms');
   put('shieldNumber','护甲 '+(gear?.vest?.hp||0));put('helmetLabel','头盔');put('helmetValue',gear?.helmet?'耐久 '+gear.helmet.hp:'未装备');
   fillID('helmetFill',(gear?.helmet?.hp||0)/85);put('legendHint','')
 }
 function key(e){
   const k=e.code;
   if(!active()){
     if(gate==='auth'&&$('arBack')&&k==='Escape'){$('arBack').click();return true}
     return false
   }
   if(ArenaFlight.key(e)||ArenaKit.key(e)||ArenaLoot.key(e))return true;
   if(gate==='auth'&&k==='Escape'&&results){if($('arBack'))$('arBack').click();else Online.logout();return true}
   if(gate)return false;
   if(k==='KeyE')return !live();
   if(k==='KeyH'||k==='Escape')return false;
   return /^(Digit\d|Numpad\d|Tab|Enter|Key[YPFQRGITBNVZJUML]|F2|F4)$/.test(k)
 }
 function shot(gun,p,n,rival){
   if(!live()||!Online.connected||ArenaKit.kit?.reload)return false;
   const seq=++shots;
   if(!Online.send({t:'arena.shot',seq,gun,x:p.x,y:p.y,z:p.z,hit:n?.net?n.id:null,rival:rival||null}))return false;
   pending.set(seq,gun);
   if(n?.net){n.hurt=.12;guard.lastTarget=n;guard.tag=1.8}
   return true
 }
 const force={katana:460,plank:500,branch:431,trunk:800,chair:681,laptop:424,bench:847,pingpong:910,arcade:1070,mahjong:970,treadmill:1050,fist:430};
 function use(x=W/2,y=H/2){
   if(!live()||gate||paused||cool>0||player.stool||ArenaLoot.fishing||ArenaFlight.choosing||!Online.canFire())return;
   const item=ArenaKit.current(),spec=ArenaKit.catalog[item?.id],kit=ArenaKit.kit;
   if(!kit||kit.reload)return;
   if(spec?.kind==='gun'){
     if(guard.clip>0)return fireGuard(x,y);
     if(performance.now()-lastHint>1000){
       lastHint=performance.now();
       Online.notice(ArenaKit.dryMessage(item.id))
     }
     return
   }
   if(item&&spec?.kind!=='melee'){
     if(spec?.kind==='use'&&item.id!=='bait')Online.send({t:'arena.kit',action:'use',index:kit.selected});
     else if(item.id==='bait')Online.notice('靠近水边，按 F 挂饵钓鱼');
     else Online.notice('按 0 打开背包，选择装备或武器');
     cool=.55;return
   }
   const id=item?.id||'fist',v=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(camera.position).normalize();
   const o=V(player.x,player.y+1.28,player.z);
   const {wall,hits,rival}=gameCast(o,v,id==='fist'?2.34:3.37,0,.38,true,false,true);
   const hit=hits[0],spot=rival?.p||hit?.p||wall.p;
   if(!shot(id,spot,hit?.n,rival?.id))return;
   cool=(force[id]||540)/1000;
   ArenaLoot.swing();player.strike=.34;kick=.24;tone(139,57,.138,.06,'triangle');
   if(!rival&&!hit&&wall.o&&wall.d<3.7)meleeStrain(spot,id!=='fist')
 }
 function branch(o){
   if(!live()||sim-lastBranch<.36)return;
   lastBranch=sim;Online.send({t:'arena.wood',x:o.x,z:o.z})
 }
 return {init,join,tick,draw,reset,receive,key,badge,profile,leaveLocker,pause,hud,use,shot,branch,
    get active(){return active()},get live(){return live()},get state(){return state}}
})();
