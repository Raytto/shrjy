// WebView2 fixture. Only the site, clock and requested kind are staged.
// The actual event builder, drawing batches, interactions and collisions run.
export function decorateEvents(source){
 const end='\n})();</script>';
 if(!source.includes(end))throw Error('game boundary');
 return source
   .replace('if(at.parkTea)kind=', 'if(at.qa)kind=at.qa;if(at.parkTea)kind=')
   .replace('if(o.tiles){o.full=unit(key+6143)<.42;', 'if(o.tiles){o.full=at.qa?!!at.four:unit(key+6143)<.42;')
   .replace("o.tiles=kind==='tea'&&!at.solo&&!at.parkTea&&(", "o.tiles=kind==='tea'&&!at.solo&&!at.parkTea&&(at.qa||")
   .replace('spice=lease.spice;','spice=lease.spice;if(at.qa){lease.age=at.age||0;lease.until=MarketMoves.clock()+75}')
   .replace('anglers:RiverUncle,stoneFans:StoneWatch,','_event(at){const o=sceneAt(at,"sun");o.inspect=sim+75;groups.push(o);StreetImpacts.mount(o,2,furnishings,disperse);publish();return o},_step:walkGroup,_drop:disperse,anglers:RiverUncle,stoneFans:StoneWatch,')
   .replace(end,()=>';window.eventLab=('+eventLab.toString()+')();'+end)
}
function eventLab(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 let o,birth,kind,sequence=0,origin,x=-1705,z=-12888,checks=0;
 function row(step,info=''){
   const gl=renderer.getContext().getError();
   check(!gl,'GL '+gl);
   return {step,gl,info}
 }
 function init(){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   Object.assign(guard,{touring:true,nextIn:null,hp:80,teaChips:0,learn:false});
   BasinRain.choose(1);setHour(13,true);clearButtons();modeCam=0;tool=0;guard.slot=0;
   Object.assign(player,{x,z:z+3,y:0,a:0,p:-.2,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0,ground:true});
   viewCamera(.016);display(.016);
   for(let i=0;i<4;i++)stepGame(.22,true);
   for(const g of [...CityLife.inspect().groups])if(hypot(g.x-x,g.z-z)<10)CityLife._drop(g);
   return row('init',[W,H])
 }
 function frame(q,side=false){
   if(cursorPanel||gate==='pause')document.querySelector('.quickCursor [data-go="unlocked"]')?.click();
   closestActors();viewCamera(.016);populateView(.016);
   if(q){
     const k=side?1:.3,u=q.x*k+o.x*(1-k),v=q.z*k+o.z*(1-k);
     const offset=side&&!q.leaving?-4.5:4.5;
     camera.position.set(u+q.Z*offset-q.X*(side?2.67:1.74),o.y+(side?2.05:3.54),v-q.X*offset-q.Z*(side?2.67:1.74));
     camera.lookAt(u,o.y+.78,v);camera.updateMatrixWorld(true)
   }
   render();drawInterface()
 }
 function start(k,online=false){
   if(o?.impactSet)CityLife._drop(o);
   if(online){
     x=-1705;z=-12888;
     for(const g of [...CityLife.inspect().groups])if(hypot(g.x-x,g.z-z)<7)CityLife._drop(g)
   }
   const y=floorAt(x,.39,z,.23);
   kind=k;birth=sim;
   const keep=seed;
   o=CityLife._event({qa:k==='four'?'tea':k,age:online?15:0,four:k==='four',key:floor(x/22)*16384+floor(z/22),
      x,y,z,r:3.65,a:0,park:true,lawn:true});
   check(seed===keep,'world seed drift '+k);
   check(o.kind===(k==='four'?'tea':k),'wrong type '+k);
   if(!online)check(o.entry,'no approach '+k);
   check(!!o.full===(k==='four'),'fourth seat '+k);
   check(!o.tiles||o.people.length===(o.full?4:3),'duplicate actor');
   if(online)return row('online-ready',[o.x,o.z,o.key]);
   return row('start-'+k,[o.people.length,o.entry.span,!!o.entry.trike])
 }
 function at(t){
   sim=birth+t;now=sim;
   CityLife._step(o);
   const q=o.entry||o.pack;
   if(q){
     check(!CityLife.near()||CityLife.near()!==o.stop,'early offer '+t);
     check(!o.impactSet.boxes.some(b=>!b.hidden&&!b.transport)&&!o.impactSet.transport&&q.t<5.16?
       !!q.car||!!q.mirror||!!q.sent:true,'lost transport');
     if(!q.trike&&q.t<3){
       const dx=q.lead.x-q.x,dz=q.lead.z-q.z;
       check(abs(dx*cos(q.a)-dz*sin(q.a)+.217)<.01&&abs(hypot(dx,dz)-1.397)<.02,'grip anchor')
     }
   }
   frame(q,!!q&&(q.t<3.26||q.t>9));
   check(o.people.every(n=>Number.isFinite(n.x+n.z+n.a+n.step+n.y+n.tilt)),'actor NaN');
   const end=t>9.68;
   check(end?!o.entry:!!q,'missing transition');
   return row(kind+'-'+(o.pack?'depart':'arrive')+'-'+t,[q?.t,q?.load,q?.trike,!!q?.car,!!q?.sent,!!o.impactSet?.transport])
 }
 function target(what){
   if(what!=='peer')Object.assign(player,{x:o.x,y:o.y,z:o.z+(what==='bottle'?1.96:2.42),a:0,p:-.28,swim:false,fly:false,ground:true,vx:0,vz:0});
   clearButtons();frame();
   if(what==='bottle'){
     const drink=o.bottle;
     camera.lookAt(drink.x,drink.y+.13,drink.z);camera.updateMatrixWorld(true);render();drawInterface();
     check(BottleFlip.near(),'no drink')
   }
   const p=nearestStop(),verb=$('streetAction').hidden?'':$('streetVerb').innerText;
   if(what==='bottle')check(p?.kind==='flip'&&BottleFlip.aimed(p),'wrong drink '+p?.kind+' '+verb);
   else if(o.full||what==='peer')check(p!==o.stop&&!verb.includes('加入牌局'),'occupied '+verb);
   else check(p===o.stop&&(!o.tiles||verb.includes('加入牌局')),'no table '+[p?.kind,verb,player.x,player.z,o.full]);
   return row(what,[p?.kind,verb])
 }
 function practice(){
   origin={x:player.x,z:player.z,a:player.a,chip:guard.teaChips,cash:Online.me?.cash};
   streetKey();
   check(gate==='mahjong'&&o.tableInUse&&player.stool?.p===o.stop,'not seated '+gate);
   Mahjong.step(1.93);
   check(Mahjong.state().stage==='swap'&&$('teaTop').textContent.includes('无消费无奖励'),'practice panel');
   check(!document.querySelector('[data-ma=go],[data-ma=retrieve]'),'stake or retrieval');
   return row('practice',[$('teaTop').textContent,player.x,player.z])
 }
 function click(op){
   const el=document.querySelector('[data-ma="'+op+'"]');check(el&&!el.disabled,'missing '+op);el.click()
 }
 function result(){
   click('suggest');click('swap');Mahjong.step(.81);
   check(Mahjong.state().stage!=='swap','failed swap');
   // Exercise the same finish path as playing to the last tile.
   for(let i=0;i<560&&Mahjong.state().stage!=='end';i++){
     Mahjong.step(1);
     const el=document.querySelector('[data-ma^="lack"],[data-ma="hu"],[data-ma="pass"]');
     if(el)el.click();
     else if(document.querySelector('[data-ma="suggest"]')){
       click('suggest');if(document.querySelector('[data-ma="out"]:not(:disabled)'))click('out')
     }
   }
   const state=Mahjong.state();
   check(state.stage==='end'&&state.paid,'practice finish '+JSON.stringify(state));
   check(guard.teaChips===origin.chip&&Online.me?.cash===origin.cash,'settlement changed money');
   return row('practice-end',[state.delta,$('teaModal').innerText])
 }
 function leave(again=false){
   if(again){click('again');Mahjong.step(1.71)}
   click('exit');click('endPractice');
   check(!gate&&!o.tableInUse&&!player.stool,'left seated');
   check(guard.teaChips===origin.chip&&Online.me?.cash===origin.cash,'balance changed');
   check(hypot(player.x-origin.x,player.z-origin.z)<.63&&abs(player.a-origin.a)<.06,'origin lost');
   frame();
   return row('leave',[player.x,player.z,guard.teaChips])
 }
 function close(){
   birth=sim;CityLife.market.close(o);
   check(o.pack&&o.gone&&o.stop.o.dead,'cannot pack');
   return row('close-'+kind)
 }
 function hit(){
   const b=o.impactSet.transport;
   check(b,'no collidable cart');
   const probe=StreetImpacts.fixture({},b.x,o.y+.06,b.z,.42,1.7);
   check(probe===b,'transport miss');
   check(!StreetImpacts.fixture({},o.x,o.y+.06,o.z,.3,1.7),'phantom table');
   const old=rubble.length;
   StreetImpacts.breakProp(probe,V(b.x,o.y+.31,b.z),16,3);
   check(!o.impactSet&&rubble.length>old,'impact debris');
   const count=rubble.length-old;frame(o.entry,true);
   return row('hit',[count,StreetImpacts.inspect().actors.length])
 }
 function react(){
   const actors=o.people,story=CityLife.npcs;
   const data=story.capture(actors[0]);
   check(data?.echo&&data.n===actors[0]&&!actors[0].captured,'mahjong player left service');
   const {n,...desc}=data,copy=JSON.parse(JSON.stringify(desc));
   const item=story.hydrate(copy);
   check(!!item&&item.n.palette===n.palette&&item.n.styleId===n.styleId,'identity lost '+JSON.stringify(copy));
   const back=story.release(item,player.x-.86,player.y,player.z-1.51);
   check(back&&back!==actors[0]&&!back.captured&&back.pose===''&&!actors[0].captured,'echo release');
   check(story.restore(copy,back.x,back.y,back.z)===back&&!story.release(item,back.x,back.y,back.z),'duplicate echo');
   sim+=.63;story.tick(.016,player);
   check(back.backLine,'no confused greeting');
   check(story.react(back,'can',{x:back.x+.21,z:back.z+.76})&&back.streetKickUntil>sim,'kick');
   sim+=.13;frame();
   check(story.restore(copy)&&!actors[0].captured,'restore');
   const fans=actors.slice(0,3);
   for(const fan of fans)check(story.react(fan,'cap',player),'cap');
   sim+=.4;frame();CityLife.paint();
   return row('react',[desc.key,desc.name,document.querySelectorAll('.streetCheer:not([hidden])').length])
 }
 function done(){return {...row('end'),ok:true}}
 function online(){
   return {pose:[...Online.peers.values()].some(p=>p.pose===8272&&p.hp&&!p.ride&&hypot(p.x-o.stop.x,p.z-o.stop.z)<.68),
     seated:!!player.stool&&player.stool.p===o.stop,join:nearestStop()===o.stop,gate,
     verb:$('streetAction').hidden?'':$('streetVerb').innerText,chip:guard.teaChips??0,cash:Online.me.cash,
     x:player.x,z:player.z,activity:!!Online.me.activity,playing:!!o.tableInUse}
 }
 return {init,start,at,close,hit,react,practice,leave,result,target,done,online}
}
