// This conversation follows the room. A wave changes one message thread,
// never the player's saved catalogue, job, route or input focus.
const parkSiege=(()=>{
 const en=()=>window.parkLanguage.en;
 const sender=()=>en()?'Park Watch':'软件园联防队';
 const names=['','绒夜蛛后','金翅','铁蹄','炽钳','渊冠','巨龙'];
 const english=['','Velvet Queen','Goldwing','Ironhoof','Fireclaw','Abyss Crown','Dragon'];
 const level=n=>'LV.'+n+' '+(en()?english:names)[n];
 const order=m=>m.phase==='end'?Infinity:m.phase==='warning'?0:m.wave*2-(m.phase==='rest');
 const reports=[];
 let state=null,awaiting=0,nextPaint=0,tracking=false;
 const paused=()=>!connected||!!awaiting;
 const overdue=()=>connected&&awaiting&&performance.now()>awaiting;
 function nearBattle(){
   if(state?.phase!=='wave'||!player||paused())return false;
   if(hypot(player.x-state.frontX,player.z-state.frontZ)<160)return true;
   // Earlier waves can still be moving through C while a new one arrives.
   return typeof FieldNet!=='undefined'&&FieldNet.units.some(n=>n.bounty?.invading)
 }
 function time(){
   const left=Math.max(0,Math.ceil((state.startsAt-Math.max(state.now,netNow()))/1000));
   return Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 }
 function result(){
   switch(state.result){
     case 'held':return en()?'The park held!':'守住软件园了！';
     case 'fallen':return en()?'The park fell':'园区失守';
     case 'timeout':return en()?'Monsters withdrew':'怪物已撤退';
     default:return en()?'The siege is over':'本次入侵已结束'
   }
 }
 function headline(){
   const m=state;
   if(m.phase==='end')return result();
   if(overdue())return en()?'No current report':'暂无最新战报';
   if(paused())return en()?'Reconnecting…':'战况同步中…';
   if(m.phase==='warning')return en()?'Attack in '+time():'守护软件园 · '+time()+' 后进攻';
   const wave=(en()?'Wave ':'第 ')+m.wave+'/'+m.waves+(en()?'':' 波');
   return wave+' · '+(m.phase==='rest'?(en()?'in ':'')+time()+(en()?'':' 后来袭'):level(m.level))
 }
 function preview(){
   const m=state;
   if(m.phase!=='end'&&paused())return headline();
   if(m.phase==='warning')return en()?'Defend the park in '+time()+' · Expect '+level(m.maxLevel):
     '守护软件园 · '+time()+' 后怪物来袭 · '+level(m.maxLevel);
   if(m.phase==='rest')return headline()+' · '+level(m.level);
   if(m.phase==='wave')return headline()+' · '+(en()?'Toward Zone '+m.frontZone:m.frontZone+' 区方向');
   return headline()+' · '+losses()
 }
 function losses(){
   return (en()?'Buildings lost ':'已倒塌 ')+state.destroyed+'/'+state.total+(en()?'':' 栋')
 }
 function logText(){
   // Record only waves announced during this visit. A late arrival may
   // have missed a different starting roster and different monster levels.
   return reports.filter(r=>state.phase!=='wave'||r.wave!==state.wave).map(r=>
     mailStamp(r)+'　'+(en()?'Wave '+r.wave:'第 '+r.wave+' 波')+' · '+level(r.level)).join('\n')
 }
 function description(){
   const m=state;
   if(m.phase==='end')return (en()?'Repairs can resume. Thanks for helping!':'园区恢复维修。来帮忙的街坊，辛苦了！');
   if(overdue())return en()?'The siege may be over. A fresh report will restore the map link.':'入侵可能已经结束。有新战况时，地图入口会自动恢复。';
   if(paused())return en()?'Waiting for the latest report from the park.':'连上街区后再看最新战况。';
   if(m.phase==='warning')return en()?
     'Defend Zones C and D from '+m.waves+' waves heading east from Tianfu Ave. Expect up to '+level(m.maxLevel)+'. Rally together to defend Software Park!':
     '怪物要从天府大道一路向东，推平软件园 C、D 区！共 '+m.waves+' 波，预计最高 '+level(m.maxLevel)+'。大家快来集合，一起守护软件园！';
   if(m.phase==='rest')return en()?
     level(m.level)+' is coming. Regroup on Tianfu Ave. Repairs are on hold.':
     '下一波是 '+level(m.level)+'！回天府大道集合，入侵结束前受损的楼都不会修。';
   return en()?'Advancing on Zone '+m.frontZone+'. '+m.remaining+' left. Repairs are paused until the siege ends.':
     '怪物正向 '+m.frontZone+' 区推进，还剩 '+m.remaining+' 只。入侵结束前，受损的楼都不会修。'
 }
 function target(){
   const m=state;
   if(m.phase==='wave'&&Number.isFinite(m.frontX)&&Number.isFinite(m.frontZ)){
     return {x:m.frontX,z:m.frontZ,name:en()?'Front toward Zone '+m.frontZone:'软件园 '+m.frontZone+' 区方向 · 当前前线'}
   }
   return {x:m.x,z:m.z,name:en()?'Tianfu Ave · West of Zone C':m.place}
 }
 function locateFront(){
   if(!state||paused()||state.phase==='end'||!$('siegeThread'))return;
   const p=target();
   if(!openNamedPoint(p.x,p.z,p.name))return phoneToast(en()?'No route available. Try again shortly.':'这里暂时无法标记，稍后再试。');
   tracking=true
 }
 function row(){
   return '<button class="ios-thread" type="button" data-thread="siege" translate="no">'+
     '<i class="ios-new"'+(siegeLetter.unread?'':' hidden')+'></i>'+face('boss')+
     '<span><strong>'+sender()+'</strong><time>'+mailStamp(siegeLetter)+'</time><small>'+esc(preview())+'</small></span></button>'
 }
 function open(events){
   siegeLetter.unread=siegeLetter.alert=false;
   phone(en()?'Defend Software Park':'守护软件园','<div class="ios-letter" id="siegeThread" translate="no">'+
     '<div class="siege-report">'+face('boss')+'<div><strong id="siegeHeadline"></strong><small id="siegeStatus"></small></div></div>'+
     '<div class="ios-bubble" id="siegeText"></div>'+
     '<button type="button" id="iosLink" data-link="siege"><small></small><strong></strong><span></span><b></b></button>'+
     '<small id="siegePay"></small><small id="siegeHistory"></small></div>',()=>messages(events));
   $('iosLink').onclick=locateFront;
   paint()
 }
 function paint(){
   if(gate!=='phone')return;
   const m=state;
   if($('siegeThread')){
     change($('siegeHeadline'),headline());
     change($('siegeStatus'),m.phase==='warning'?(en()?'First wave · ':'首波 · ')+level(m.level):losses());
     change($('siegeText'),description());
     const history=logText();
     change($('siegeHistory'),history);
     $('siegeHistory').hidden=!history;
     const link=$('iosLink');
     link.hidden=$('siegePay').hidden=paused()||m.phase==='end';
     if(link.hidden)return;
     const p=target(),o=vehicle||player,dist=round(hypot(p.x-o.x,p.z-o.z));
     change(link.querySelector('small'),(m.phase==='wave'?(en()?'Front line':'前线'):(en()?'Rally point':'集结点'))+' · '+dist+' m');
     change(link.querySelector('strong'),p.name);
     change(link.querySelector('span'),en()?'Choose how to get there on the map':'打开地图，自选出行方式');
     change(link.querySelector('b'),(en()?'Mark on map':'标记路线')+'　›');
     change($('siegePay'),en()?'Hit monsters to earn cash. Pick up dropped weapons.':'打中怪物就能挣钱，还能捡掉落的武器。');
     return
   }
   const inbox=$('onContent')?.querySelector('.ios-inbox');
   if(!inbox)return;
   const tile=inbox.querySelector('[data-thread=siege]');
   if(tile){
     tile.querySelector('.ios-new').hidden=!siegeLetter.unread;
     change(tile.querySelector('time'),mailStamp(siegeLetter));
     change(tile.querySelector('small'),preview())
   }else{
     inbox.querySelector('.sms-empty')?.remove();
     inbox.querySelector('.ios-inboxhead').insertAdjacentHTML('afterend',row())
   }
   if(title==='信息')change(inbox.querySelector('.ios-inboxhead span'),unreadCount()+' 条未读')
 }
 function receive(m){
   if(!me||inArena||!m.id||!['warning','wave','rest','end'].includes(m.phase))return;
   const previous=state,same=previous?.id===m.id;
   if((previous&&m.now<previous.now)||(same&&order(m)<order(previous)))return;
   const changed=!same||order(m)!==order(state);
   if(!same){
     if(m.phase==='end')return;
     tracking=false;reports.length=0;
     siegeLetter={id:'siege',alert:true,get preview(){return preview()},get fighting(){return nearBattle()},row,open}
   }
   awaiting=0;state=m;
   if(m.phase==='end')siegeLetter.alert=false;
   if(changed){
     siegeLetter.minute=Math.floor(inGameTime()*60)%1440;
     siegeLetter.unread=!$('siegeThread');
     if(!siegeLetter.unread)siegeLetter.alert=false;
     if(m.phase==='wave')reports.unshift({minute:siegeLetter.minute,wave:m.wave,level:m.level});
     updateLip(true);
     if(same&&player&&!gate&&!document.hidden&&!me.activity&&!race&&!mutedUI&&!viewer&&!siegeLetter.alert&&
        (tracking||[previous,m].some(q=>hypot(player.x-q.frontX,player.z-q.frontZ)<180)))notice(preview())
   }
   paint()
 }
 function rejoin(){
   // A quiet room sends no snapshot after field.init. Hide the old route
   // without inventing an end packet that would block a delayed report.
   if(state&&state.phase!=='end'){
     siegeLetter.alert=false;
     awaiting=performance.now()+3000
   }
 }
 function tick(){
   if(!state||state.phase==='end')return;
   const now=performance.now();
   if(gate==='phone'&&now>=nextPaint){nextPaint=now+500;paint()}
 }
 function reset(){state=siegeLetter=null;awaiting=nextPaint=reports.length=0;tracking=false}
 return {receive,tick,reset,rejoin}
})();
