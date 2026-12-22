// Chengdu club nights. Matchmaking and payouts are authoritative. The
// existing local table and driving engines own the view and input.
const ActivityNet=(()=>{
 let clubs=[],rooms=[],prizes=[],entry=20,rental=100,kind='',selected='',style=2,laps=1,free=false;
 let clockAt=0,activeTable='',locked=false,seenPeers=0;
 const clubPages=new WeakMap();
 const titles={race:'成都车友会',mahjong:'浣溪茶府',landlord:'斗地主'};
 const mine=()=>rooms.find(r=>r.members.some(v=>v.id===Online.me?.id));
 const send=(op,x={})=>Online.send({t:'activity.'+op,...x});
 const unavailable=(mode=kind)=>!!(vehicle&&mode!=='race'||race||Subway.active()||Takeover.active()||viewer||director||
   !guard||guard.ended||['angling','landlord','tennis','club','mahjong'].includes(gate));
 const esc=s=>Online.esc(String(s));
 const target=()=>kind==='race'?clubs.find(q=>q.id===selected):null;
 const current=()=>rooms.find(r=>r.kind===kind&&(kind==='race'?r.track:r.table)===selected);
 const mark=(v,label,extra='',disabled=false)=>'<button type="button" class="onBtn '+extra+'" data-act="'+v+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
 const note=text=>'<div class="onNote">'+text+'</div>';
 const row=(left,right)=>'<div class="onRow"><span>'+left+'</span><strong>'+right+'</strong></div>';
 const card=html=>'<div class="onCard">'+html+'</div>';
 const carLabel=i=>esc((carNames[i]||'俱乐部统一配车').split(' · ')[0]);
 const canShow=()=>kind&&Online.page===titles[kind];
 const meter=s=>Math.round(s*100)/100+' km';
 const length=r=>r.km<1?Math.round(r.km*1000)+' m':meter(r.km);
 // Costs of one race settle together, including an optional rental.
 const quote=(amount,total=amount)=>ItemPrice.tag(total,Online.me.cash,()=>'¥'+amount);
 const paid=(fee,started=false)=>fee?'本局预留 '+(started?'¥'+fee:quote(fee))+' · 输赢各封顶 ¥'+fee:'练习局 · 不计收支';
 const feeLabel=fee=>card(row('报名费 '+quote(entry,fee),'可用余额 <span data-wallet>¥'+Online.me.cash+'</span>')+
   row(fee>entry?'租车 '+quote(fee-entry,fee)+'/场':'自带车 · 免租','合计 '+quote(fee))+
   '<div class="clubPrizes">'+prizes.map((v,i)=>'<span>'+['冠军','亚军','季军'][i]+' <b>¥'+v+'</b></span>').join('')+'</div>');
 const series=()=>rooms.filter(r=>r.kind===kind);
 /* @include online/activity-cards.js */
 /* @include online/activity-inbox.js */
 /* @include online/activity-signup.js */
 /* @include online/activity-regatta.js */
 function init(){
   if($('clubNetStyle'))return;
   const e=document.createElement('style');e.id='clubNetStyle';
   e.textContent=theme();
   document.head.append(e)
 }
 function seats(r){
   return '<div class="clubSeats">'+Array.from({length:r.cap},(_,i)=>'<i class="'+(r.members[i]?.ready?'ready':i<r.members.length?'full':'')+'"></i>').join('')+'</div>'
 }
 function roster(r){
   return card(row('<b>'+esc(r.name)+'</b>',r.members.length+' / '+r.cap)+seats(r)+
     r.members.map((p,i)=>row(participant(p,i),p.away?'掉线重连':r.playing?'进行中':p.ready?'<span class="tag">已准备</span>':'未准备')).join('')+
     (r.kind==='mahjong'&&r.members.length<4?note((r.playing?'已补 ':'开局时再补 ')+(4-r.members.length)+' 位 AI 牌友'):''))
 }
 function privacy(){
   return '<div class="onGrid">'+mark('all','公开报名',locked?'':'active')+mark('pals','仅限邀请',locked?'active':'')+'</div>'+
    (locked?note('创建后可邀请同一街区的好友。只有受邀者可以加入。'):'')
 }
 function invites(r){
   if(!r.sent||r.members.length>=r.cap)return '';
   const list=[...Online.peers.values()].filter(p=>!r.members.some(u=>p.id===u.id));
   if(!list.length)return r.members.length>1?'':note('暂时没有其他街坊在线。有人上线时，这里会出现邀请按钮。');
   return card(row('邀请街坊',r.sent.length?'已邀请 '+r.sent.length+' 人':r.locked?'仅限邀请':'公开报名')+list.map(p=>{
     const sent=r.sent.includes(p.id),no=r.declined?.includes(p.id);
     const busy=!sent&&rooms.some(q=>q.members.some(v=>v.id===p.id));
     return mark('invite'+esc(p.id),row('<span class="clubUser"><span class="clubFace">'+Online.icons(p.avatar)+'</span><b translate="no">'+esc(p.name)+'</b></span>',
       no?'这次不参加':sent?'撤回邀请':busy?'活动中':r.kind==='mahjong'&&!r.locked?'单独邀请':'发送邀请'),sent?'active':'',no||busy)
   }).join(''))
 }
 function roomPage(r){
   const user=r.members.find(v=>v.id===Online.me.id),host=r.members[0]===user;
   if(r.locked&&!r.playing&&!user&&!r.invited)return card(row(esc(r.name),'好友局')+
     note('请房主先邀请你。收到邀请后，可以在这里直接加入。'))+mark('back','返回列表');
   if(r.seats){
     const n=TableSeats.count(r),en=window.parkLanguage?.en;
     return card(row(esc(r.name),n+' / '+r.cap)+note(paid(r.fee,r.playing)+(r.fee?' · 中途离桌不退。':'')))+
       (user?mark('seatRoom',en?'Back to the table':'回牌桌','primary'):
       r.playing||n===r.cap?note(en?'Table full':'席位已满'):r.site?note(en?'Walk up to this table to join':'请到这张牌桌旁入座'):
       travelNote(r)+mark('join',r.fee?'入座 · 开局预留 '+quote(r.fee):en?'Join for free':'免费入座','primary',Online.me.cash<r.fee||!!vehicle)+
       (r.invited?mark('decline','这次不参加'):''))+mark('back','返回列表')
   }
   const pending=r.members.length<r.cap&&r.sent?.length;
   const auto=r.kind==='mahjong',ok=!pending&&r.members.every(v=>v.ready&&!v.away)&&r.members.length>=2;
   const held=Online.me.cash<r.fee;
   const memo=note(paid(r.fee,r.playing)+(r.fee?'。中途离桌不退。':''));
   let html=roster(r);
   if(!r.playing)html+='<div class="onRow clubWait"><span>'+(r.locked?'好友局':'公开局')+' · '+(user?'等待集合':r.members.length>=r.cap?'席位已满':'可以报名')+'</span><strong data-timer></strong></div>';
   const cost=(held?'<div class="clubWarning">余额差 ¥'+(r.fee-Online.me.cash)+'，可以先接跑腿单。</div>':'');
   if(!user){
     const admit=!r.playing&&r.members.length<r.cap;
     return html+memo+(admit?travelNote(r)+cost+mark('join',(auto?'加入牌桌':'报名参赛')+' · '+(r.fee?'开局扣 '+quote(r.fee):'免费练习'),'primary',held||!!vehicle)+
       (r.invited?mark('decline','这次不参加'):''):note(r.playing?'本场已经开始':'席位已满'))+mark('back','返回列表')
   }
   if(r.playing)return html+mark('leave','离开活动');
   html+=cost+'<div class="onGrid clubControls">'+mark('ready',user.ready?'取消准备':'我准备好了',user.ready?'':'primary',!user.ready&&held);
   if(host){
     const next=pending?'等 '+pending+' 位好友回应':r.members.length<2?auto?'等待牌友入座':'还需一位车手':!ok?'等待全员准备':!auto?'全员就位 · 发车':
       r.members.length===4?'四人开局':'补 '+(4-r.members.length)+' 位 AI 开局';
     html+=mark('start',next,ok?'primary':'',!ok||held)
   }else html+=mark('leave','退出集合');
   html+='</div>';
   if(!host)html+=note('全员准备后，由房主开局。');
   else if(pending)html+=note('已为受邀好友留出时间。不再等了？可在下方撤回邀请。'+(auto?'开局后 AI 才会补齐空位。':''));
   if(host)html+=invites(r);
   html+=memo+travelNote(r)+note('可以关掉手机继续逛，准备后请保持步行。开局前退出不扣款。');
   if(host&&auto&&user.ready&&r.members.length===1&&!pending)html+=mark('solo','不等了，改与 3 位 AI 开局','',held);
   return html+(host?mark('leave','退出集合'):'')
 }
 function listPage(){
   const invitations=series().filter(q=>!q.site&&!q.playing&&(q.seats?TableSeats.count(q):q.members.length)<q.cap&&(!q.locked||q.invited)).sort((a,b)=>Number(!!b.invited)-Number(!!a.invited));
   const inviting=invitations.length?card(row('等你加入',invitations.length+' 场')+
     invitations.map(r=>mark('room'+r.id,'<b>'+esc(r.name)+'</b><small>'+esc(r.members[0].name)+(r.invited?' 邀请了你':' 正在招募牌友')+' · '+r.members.length+' / '+r.cap+'</small>',r.invited?'active':'recruit')).join('')):'';
   const controls=padActive?note('方向键选择 · A 确认 · B 返回 · 右摇杆滚动'):'';
   const seat=typeof Angling!=='undefined'&&Angling.near?.(),retrieve=seat?.o?.tableId?mark('retrieve','收回身边的麻将桌'):'';
   return retrieve+inviting+controls+card(row('四川麻将','血战到底')+note(window.parkLanguage?.en?'Join a table, wait for friends or invite one local at a time.':'入座后可等好友，或按 F、点空位逐个叫路人。'))+
     '<div class="onGrid">'+[0,1,2,3].map(i=>{
       const r=rooms.find(a=>a.kind===kind&&a.table===i&&!a.site);
       return mark('table'+i,'<b>'+(i+1)+' 号桌</b><small>'+(r?r.playing?'对局中':r.locked?'好友局':r.members.length+' 人等候':'空桌 · 可开局')+'</small>')
     }).join('')+'</div>'
 }
 function setupPage(){
   if(kind==='mahjong')return card(row('浣溪茶府',(selected+1)+' 号桌')+note('四人换三张，定缺后血战到底。限时操作，超时由电脑代打。'))+
     '<div class="onGrid">'+mark('fee','预留 '+quote(entry),free?'':'active')+mark('free','免费练习',free?'active':'')+'</div>'+
     note(paid(free?0:entry)+(free?'':'。开局扣款，结算一并退回余款。中途离桌不退。'))+
     privacy()+mark('create',(locked?'开好友桌':'开放牌桌')+(free?' · 免费':' · 开局预留 '+quote(entry)),'primary',!free&&Online.me.cash<entry)+
     (!free&&Online.me.cash<entry?note('余额不足，可选择上方的免费练习。'):'')+mark('back','返回列表');
 }
 function timer(){
   const b=document.querySelector('.clubNet [data-timer]'),r=mine()||current();if(!b||!r)return;
   const left=Math.max(0,Math.ceil((r.left+clockAt-performance.now())/1000));
   if(r.scheduled&&!r.playing){
     const join=document.querySelector('.clubNet [data-act="join"]');
     if(join&&left<=0&&!join.disabled){join.disabled=true;join.textContent='即将发车 · 已停止报名'}
   }
   const t=(r.scheduled&&!r.playing?'发车倒计时 ':'剩余 ')+floor(left/60)+':'+String(left%60).padStart(2,'0');
   UI.write(b,t);b.classList.toggle('clubWarning',left<=(r.scheduled?10:30))
 }
 function choose(id){
   selected=id;
   const q=target();
   if(q){
     chosenFor='';preferCar(q);
     laps=min(q.limits.length,q.km<2?2:1)
   }
 }
 function walletChanged(){
   if(matchHud?.count?.isConnected)ItemPrice.refresh(matchHud.count,Online.me.cash,n=>'¥'+n);
   if(canShow()&&!race)refresh(true)
 }
 function refresh(walletOnly=false){
   const own=mine(),r=own||current();
   if(r)kind=r.kind;
   if(own?.kind==='race'&&selected!==own.track)initSignup(own.track,own);
   const heat=kind==='race';
   const body=heat?raceSignup(r):(vehicle?card('请先下车，再报名参加活动。'):'')+(r?roomPage(r):selected===''?listPage():setupPage());
   // Other lobbies broadcast their changes too. Don't replace a button
   // mid-tap, or scroll the host back to the top as friends get ready.
   const prev=$('onContent'),old=clubPages.get(prev);
   const key=kind+'/'+(heat?raceStep(r)+'/':'')+(r?(own?'in':'watch')+r.id:selected);
   const same=canShow()&&(old?.key===key||heat&&old?.track===selected&&old?.step==='setup'&&raceStep(r)==='setup');
   if(same&&old.body===body&&seenPeers===Online.peers.size){timer();return}
   const scroll=same?prev.scrollTop:0,garageY=same?prev.querySelector('.heatGarage')?.scrollTop:0;
   const focus=same&&prev.contains(document.activeElement)?document.activeElement.dataset.act:null;
   seenPeers=Online.peers.size;
   const keep=walletOnly&&same&&prev.querySelector('.clubNet');
   if(keep)keep.innerHTML=body;
   const panel=keep?prev:Online.phone(titles[kind],'<div class="clubNet">'+body+'</div>');
   if(!panel)return;
   if(heat){
     panel.closest('.onPhone').classList.add('raceSignup');
     const main=panel.querySelector('.heatMain');
     const action=main?.querySelector('.clubControls,[data-act="join"],[data-act="scheduled"],[data-act="create"]');
     if(action){
       const dock=document.createElement('div'),seat=own?.members.find(p=>p.id===Online.me.id);
       dock.className='heatDock';
       const cost=document.createElement('strong');
       const due=priceFor(r);
       const start=action.querySelector('[data-act="start"]');
       if(start&&due>Online.me.cash)start.disabled=true;
       ItemPrice.line(cost,(seat&&!seat.ready?'还差一步，请准备 · ':'')+'¥'+due+(due>Online.me.cash?' 差 ¥'+(due-Online.me.cash):''),due,Online.me.cash);
       dock.append(cost);
       if(!seat&&r?.scheduled)dock.append(main.querySelector('[data-timer]'));
       dock.append(main.querySelector('.clubWarning:not([data-timer]) [data-act="earn"]')||action);
       panel.querySelector('.clubNet').append(dock)
     }
   }
   if(!own&&(heat?format:selected!=='')){
     $('onHome').onclick=leaveWaiting;
     $('onHome').ariaLabel='返回上一步'
   }
   clubPages.set(panel,{key,body,track:selected,step:heat&&raceStep(r)});
   if(same){
     panel.scrollTop=scroll;
     const garage=panel.querySelector('.heatGarage');
     if(garage&&garageY)garage.scrollTop=garageY;
     if(focus)[...panel.querySelectorAll('[data-act]')].find(el=>el.dataset.act===(focus==='scheduled'&&r?.scheduled?'join':focus))?.focus({preventScroll:true})
   }
   panel.onclick=e=>{
     const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
     const op=b.dataset.act,r=mine()||current();
     if(!Online.connected&&(['create','scheduled','ai','join','ready','start','solo','leave','decline'].includes(op)||op.startsWith('invite')))return Online.notice('正在重连，连接恢复后再试');
     if(['create','scheduled','ai','join','ready','start','solo'].includes(op)&&unavailable())return Online.notice('请先下车并结束当前活动');
     if(heat&&heatAction(op,r))return;
     if(!heat&&op==='retrieve'){
       const seat=Angling.near();
       if(!seat?.o?.tableId)return Online.notice('请靠近自己摆放的麻将桌');
       Online.close();return Angling.retrieve(seat)
     }
     if(op.startsWith('invite')&&r?.sent){
       const id=op.slice(6);return send('invite',{room:r.id,id,allow:!r.sent.includes(id)})
     }
     if(op==='seatRoom'&&r?.seats)return TableSeats.sync(r);
     if(op==='join'&&r)return send('join',{room:r.id,...(r.seats?{seats:true,hand:r.hand,free:!r.fee}:{})});
     if(op==='decline'&&r){
       if(send('decline',{room:r.id})){selected='';refresh()}
       return
     }
     if(op==='ready'&&r)return send('ready',{room:r.id,ready:!r.members.find(u=>u.id===Online.me.id)?.ready});
     if((op==='start'||op==='solo')&&r)return send('start',{room:r.id});
     if(op==='leave'&&r)return send('leave',{room:r.id});
     if(op==='create'){
       if(kind==='mahjong')send('create',{kind,table:selected,free,locked,seats:true});
       return
     }
     if(op==='back')selected='';
     if(op==='all'||op==='pals')locked=op==='pals';
     if(op==='free'||op==='fee')free=op==='free';
     if(op.startsWith('room')){
       const room=rooms.find(v=>v.id===op.slice(4));
       choose(room?.track??room?.table??'')
     }
     if(op.startsWith('track'))choose(op.slice(5));
     if(op.startsWith('table'))choose(+op.slice(5));
     if(op.startsWith('lap'))laps=+op.slice(3);
     refresh()
   };
   timer()
 }
 function open(k,id=''){
   if(!Online.active)return;
   if(race?.online)return score(race);
   if(!vehicle&&unavailable()){Online.notice('请先结束当前活动');return}
   if(gate&&gate!=='phone')closeSheet(true);
   kind=mine()?.kind||k;
   if(kind==='race'&&id===''&&resumeHeat&&!mine()){
     ({selected,format,laps,style,source,quick,locked}=resumeHeat);resumeHeat=null
   }else if(kind==='race')initSignup(id,mine()||series().find(q=>q.track===id&&q.invited));
   else choose(id);
   refresh()
 }
 function event(track){open('race',track)}
 function rematch(previous,group){
   free=!previous.fee;locked=group;
   open('mahjong',group?'':previous.table);
   if(group&&!send('rematch',{room:previous.room}))Online.notice('连接还未恢复，请稍后再约。')
 }
 function table(p){
   const joined=mine();
   if(joined?.seats)return TableSeats.sync(joined);
   if(!p||joined)return open('mahjong');
   return TableSeats.visit(p.o.cards?'landlord':'mahjong',p,rooms)
 }
 function nearAction(){
   if(!Online.active||gate||Online.page||race||vehicle)return;
   const r=mine();if(r&&!player.stool)return {open:r.kind,room:r.id};
   const seat=Angling.near();
   if(seat?.o?.mahjong||seat?.o?.cards)return {seat};
   const q=RouteCup.near();if(q)return {race:q.id};
   if(GrandPrix.near())return {race:Circuits.near()?.key||'global'}
 }
 function interact(){
   const a=nearAction();if(!a)return false;
   if(a.open)open(a.open);else if(a.seat)table(a.seat);else event(a.race);
   return true
 }
 /* @include online/activity-nodes.js */
 /* @include online/activity-race.js */
 /* @include online/activity-watch.js */
 function receive(m){
   if(m.t==='activity.trackCars')return trackCars(m);
   if(m.t==='activity.raceBump')return RaceContacts.byFoot(m);
   if(m.t==='activity.streetContact'&&race?.online&&m.room===race.netId)return StreetImpacts.raceImpact(m);
   if(m.t==='activity.carContact'||m.t==='activity.trackHit')return RaceContacts.receive(m);
   if(m.t==='activity.wards')return RaceProtection.sync(m);
   if(m.t==='activity.impact')return RaceProtection.flash(m);
   if(m.t==='activity.recruit'){
     if(canShow()&&kind==='mahjong'){
       const item=$('onContent')?.querySelector('[data-act="room'+m.room+'"]');
       if(item){item.classList.add('active');item.scrollIntoView({block:'nearest'})}
       else Online.notice(m.text)
     }else Online.notice(m.text+' · 打开手机进入麻将约局')
     return
   }
   if(m.t==='activity.clubs'){
     clubs=m.clubs.concat(m.ringCourses||[],m.kartCourses||[],m.regattas||[]);prizes=m.prizes;entry=m.entry;rental=m.rental??0;
     matchLength=m.matchWindow||10000;waitBonus=m.waitBonus||60000;
     if(canShow()&&kind==='race')refresh();
     return
   }
   if(m.t==='activity.rooms'){
     const prior=mine();
     rooms=m.rooms;clockAt=performance.now();
     Angling.syncTables(rooms);
     heatUpdates();
     inbox();
     // The activity may have ended while this socket was disconnected.
     const joined=mine();
     syncMatch(joined,prior?.id!==joined?.id);
     if(!canShow()&&joined&&!joined.seats&&!joined.playing&&prior?.id===joined.id&&joined.members[0].id===Online.me.id){
       if(prior.members.length<joined.members.length)Online.notice(joined.members.at(-1).name+' 加入了'+joined.name);
       if(prior.members.length>joined.members.length)Online.notice('有街坊退出了集合，手机里可以查看名单');
       if(!joined.scheduled&&prior.members.some(p=>!p.ready)&&joined.members.every(p=>p.ready)&&joined.members.length>1)Online.notice('大家都准备好了，打开手机确认开始')
     }
     if(activeTable&&(joined?.id!==activeTable||joined?.between&&!joined.playing&&TableSeats.next===activeTable)){
       Mahjong.unseat(activeTable);Landlord.unseat(activeTable);activeTable=''
     }
     TableSeats.sync(joined);
     if(race?.online&&joined?.id!==race.netId){
       unload();
       const {x,y,z,a}=Online.me;
       if([x,y,z,a].every(Number.isFinite))Object.assign(player,{x,y,z,a})
     }
     if(!race?.online&&gate!=='mahjong'&&gate!=='landlord'&&canShow())refresh();
     return
   }
   if(m.t==='activity.exit'){
     hideMatch();
     TableSeats.exit(m.room);
     if(m.room===activeTable){Mahjong.unseat(m.room);Landlord.unseat(m.room);activeTable=''}
     if(race?.online&&race.netId===m.room)unload();
     if(m.why)Online.notice(m.why);
     selected='';return
   }
   if(m.t==='activity.tiles'||m.t==='activity.cards'){
     if(!TableSeats.start(m))return;
     activeTable=!m.seats&&m.s.phase==='end'?'':m.room;
     if(!(m.t==='activity.cards'?Landlord:Mahjong).remote(m))send('leave',{room:m.room});
     else if(m.s.phase==='end')send('received',{room:m.room,hand:m.hand});
     return
   }
   if(m.t==='activity.race')return grid(m);
   if(!race?.online||m.room!==race.netId)return;
   if(m.t==='activity.field')return field(race,m);
   if(m.t==='activity.reset')return resetCar(race,m)
 }
 function reset(){
   RaceProtection.reset();
   TableSeats.reset();Mahjong.unseat();Landlord.unseat();Angling.syncTables();spectators.clear();clearInbox();raceReset();
   if(race?.online)unload();
   rooms=[];clubs=[];prizes=[];selected=kind=activeTable='';free=locked=false
 }
 function tick(dt){
   if(!Online.active)return;
   matchClock();inbox();
   if(race?.online)animate(race,dt);
   else{
     watch(dt);
     const r=mine();
     approach(r);
     if(r&&!r.seats&&!r.playing&&r.id!==activeTable&&unavailable(r.kind)&&!r.cancelled){
       r.cancelled=send('leave',{room:r.id});
       if(r.cancelled)Online.notice('已离开集合，结束当前活动后可以重新报名')
     }
     if(canShow()){
       if(r?.sent&&seenPeers!==Online.peers.size||kind==='race'&&lastRide!==rideKey())refresh();
       else timer()
     }
   }
 }
 function key(e){
   if(!gate&&!race&&matchUntil&&['KeyT','KeyN'].includes(e.code)){
     if(!e.repeat)matchAction(e.code==='KeyT'?'extend':'leave');
     return true
   }
   if(Online.active&&!gate&&!race&&vehicle&&e.code==='KeyE'&&!e.repeat){
     const route=RouteCup.near();
     if(route||GrandPrix.near()){event(route?.id||Circuits.near()?.key||'global');return true}
   }
   if(canShow()&&e.code==='Escape'&&!e.repeat&&leaveWaiting())return true;
   if(gate==='cup'&&race?.online){
     // A controller dispatches keys directly on window. In that case the
     // existing cup listener can have opened the panel on this same event.
     if(e.defaultPrevented)return true;
     if(e.code==='Tab'||(e.code==='Enter'||e.code==='Space')&&e.target.closest?.('[data-netrace]'))return false;
     if(!e.repeat&&['Escape','KeyU','KeyP','Enter','NumpadEnter'].includes(e.code)){
       if(race.finished)$('sheet').querySelector('[data-netrace=leave]')?.click();else resumeGame()
     }
     return true
   }
   return false
 }
 return {init,walletChanged,tick,draw,labels,join(){},receive,reset,open,event,table,nearAction,interact,key,recover,drive,rematch,racePeer:HeatNodes.peer,
   seatInvites:invites,
   hintKeys,canExtend:()=>!!matchUntil&&!extraTime&&performance.now()<matchUntil,
   gathering:()=>mine()?.kind==='race'&&!mine()?.playing,
   ride(){if(race?.online)return true;if(mine()?.kind==='mahjong'&&!vehicle){open(mine().kind);return true}return false},
   racing:id=>race?.online?race.riders.some(p=>p.id===id&&!p.out):spectators.has(id)}
})();
