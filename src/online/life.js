// Live services on the phone. Display data is private to the current
// character. A failed request is reconciled by a read, never replayed.
const cleanLife=()=>({read:0,called:0,directory:[],homes:[],key:'',call:null,work:null,shifts:0});
let life=cleanLife(),pendingLife=null,callView=null,lifeRefresh=0,lifeSeat=null,marketOpen=false;
function resetLife(){
  cityMail.reset();
  ChengduHomes.endTour();marketOpen=false;
  endLens();localShots=[];life=cleanLife();callView=null;lifeSeat=null;
  clearTimeout(lifeRefresh);pendingLife=null
}
function lifeSend(op,extra={}){
  if(!me&&soloUser()&&['call','hang','batch','finish'].includes(op))return soloCall(op,extra);
  if(!me||!connected||!life.key){notice('正在同步，稍后再试');return false}
  if(pendingLife){notice('正在等待回执');return false}
  if(!send({...extra,t:'life.'+op,key:life.key})){notice('操作未发送，请稍后重试');return false}
  pendingLife=op;clearTimeout(lifeRefresh);
  lifeRefresh=setTimeout(()=>{if(pendingLife)send({t:'life.sync'})},4300);
  return true
}
function lifeMessage(m){
  if(m.action==='mail')return cityMail.receive(m);
  if(m.action==='read'){
    life.read|=m.read;
    if(Number.isInteger(m.opened))cityMail.mark(m.opened,life);
    updateLip(true);return
  }
  const op=pendingLife;pendingLife=null;clearTimeout(lifeRefresh);
  Object.assign(life,m);updateLip(true);
  if(m.action==='cake'||op==='cake'&&(m.action==='error'||m.action==='init')){
    if(gate==='cake')CakeCart.confirm(m);
    if(m.action!=='init')return
  }
  if(m.action==='init'){
    cityMail.restore(m);syncSales();
    if(gate==='phone'&&title==='我的房子')homeList(marketOpen);
    if(gate==='phone'&&title==='游戏开发')commute();
    if(gate==='deskPC')Workday.refresh();
    return
  }
  if(m.action==='error'){
    if(op==='buy')lifeWalletChanged();
    if((op==='ride'||op==='quote')&&gate==='phone'&&title==='游戏开发'){
      lifeSeat=null;
      const panel=$('lifeRide');
      if(panel){
        panel.innerHTML='<p></p><button id="rideRetry" class="onBtn">重新估价</button>';
        panel.firstChild.textContent=UI.text(m.text);$('rideRetry').onclick=commute
      }
    }else if(gate==='deskPC')Workday.refresh(m.text);
    else if(op==='finish'||op==='call')salesError(op,m.text);
    else notice(m.text);
    return
  }
  if(m.action==='quote'){if(gate==='phone'&&title==='游戏开发')commuteQuote(m);return}
  if(m.action==='calling'){
    if(gate==='phone'&&(title==='电话销售'||title==='公司专线'&&callView?.i===m.call.i))calling(m.call);
    else lifeSend('hang');
    return
  }
  if(m.action==='paid'){salesPaid(m);return}
  if(m.action==='hang'||m.action==='batch'){
    if(gate==='phone'&&(title==='电话销售'||title==='公司专线'&&!callView?.paid))salesList();return
  }
  if(m.action==='buy'){
    if(gate==='phone'&&title==='我的房子')homeList(false);
    notice(m.text);sfx('chime');return
  }
  if(['order','side','wage'].includes(m.action)){
    Workday.refresh('',m);return
  }
  if(m.action==='arrive'){
    const chair=lifeSeat?.take(m.seat);lifeSeat=null;
    // Hand the same sheet straight to the monitor, without grabbing the mouse.
    if(gate==='phone'){phoneLeaving();title=drawer='';backHome=null;pauseParent='';hudPause=false}
    if(!Workday.arrive(chair,m)){
      if(gate==='phone')close();
      notice('已到三楼，工位状态有变化，请就近坐下')
    }
    return
  }
  if(m.action==='home'||m.action==='lift'||m.action==='tour'){
    if(gate==='phone')close();
    if(m.action==='tour')ChengduHomes.tour(m.id);
    else ChengduHomes.endTour();
    player.p=-.09;sfx('chime')
  }
  if(m.text)notice(m.text)
}
function lifeTick(){
  cityMail.tick();updateLip();
  if(callView)updateCall();
  if(lens&&gate!=='phone')endLens()
}
const listing={
 fuqin:['金牛 · 抚琴街','31.2 ㎡','老院一室','一扇老窗，挤得进春天，也挤得进隔壁的油烟。','#ba724f'],
 xiangnian:['高新 · 天府三街','39 ㎡','开间 · 独立厨卫','北面沙发，东边睡床。走到厨房，咖啡还没凉。','#367799'],
 yuanda:['高新 · 锦江南岸','177 ㎡','江景大宅','隔着锦江，能看出哪一层还没下班。','#248580'],
 yintai:['金融城 · in99 旁','双卧双书房','云端大平层','南向折角观景厅、双书房、三卫，北侧厨房连着生活阳台。','#987149'],
 parkc:['高新 · 天府软件园','园区小院','一室一厅','阳台能看研发楼。用走路上班省下的钱，刚好够加一份臊子。','#397a78'],
 xidun:['高新 · 希顿国际广场','水晶庭旁','城景套间','夜里看天府大道，车灯都在给客厅打光。','#384a70'],
 royal:['高新 · 皇庭国际中心','钟楼旁','观景公寓','露台看钟楼，下楼逛皇庭里。闹钟可以退休了。','#845636'],
 luhu:['天府新区 · 麓湖','285 ㎡','湖景露台','推开门就能吹湖风，群里又来了一条「在吗」。','#276996']
};
// Architectural silhouettes are generated in the same family as each model.
function listingArt(id,color){
 const blocks={fuqin:[[35,34,65],[102,22,54],[158,41,45]],xiangnian:[[38,8,55],[104,30,31],[141,14,35]],
   yuanda:[[22,39,40],[66,10,62],[133,27,41]],yintai:[[28,25,44],[82,2,46],[134,21,42]],
   parkc:[[14,46,48],[62,37,82],[148,45,40]],xidun:[[24,16,52],[78,6,67],[145,24,37]],
   royal:[[18,30,54],[79,8,54],[139,35,49]],luhu:[[22,40,50],[72,13,67],[139,29,42]]}[id];
 let lines='<rect width="214" height="86" fill="'+color+'"/><circle cx="174" cy="26" r="15" fill="#ffdb93"/><path d="M0 60 50 41 133 57 214 42v44H0" fill="#132739" fill-opacity=".44"/>';
 for(const [x,y,w] of blocks){
   const edge=id==='luhu'?10:id==='fuqin'?3:0;
   lines+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="84" rx="'+edge+'" fill="#10293b"/>'+
    '<path fill="#edfaff" opacity=".32" d="M'+x+' '+y+'l12 4v73h-12Z"/>';
   for(let j=0;y+6+j*8<77;j++)for(let i=0;i<w/10-1;i++){
     lines+='<rect x="'+(x+5+i*10)+'" y="'+(y+6+j*8)+'" width="6" height="4" fill="'+((i+j*2)%5?'#54758b':'#ffd88a')+'"/>'
   }
 }
 lines+='<path d="M0 78 31 73 160 77 214 69V86H0" fill="#133549"/>';
 return '<svg class="life-scene" viewBox="0 0 214 86" aria-hidden="true">'+lines+'</svg>'
}
// Local purchases belong to this run only. Neither a login nor switching
// character can turn a single-player balance into an account asset.
const soloEstates=new WeakMap();
function homeBook(){
 if(me)return life;
 if(!guard)return cleanLife();
 if(!soloEstates.has(guard)){
   const prices={fuqin:400000,xiangnian:614304,yuanda:5841000,yintai:10890000,luhu:11970000,parkc:58800,xidun:168000,royal:498000};
   const directory=ChengduHomes.config.map(({id,name,floors})=>({id,name,floor:floors,price:prices[id]}));
   soloEstates.set(guard,{directory,homes:[]})
 }
 return soloEstates.get(guard)
}
function estateAction(action,id){
 const house=ChengduHomes.status(id);
 if(!house?.available)return phoneToast('楼栋正在抢修，请稍后来访');
 if(me)return lifeSend(action,{id});
 const book=homeBook(),r=book.directory.find(o=>o.id===id);
 if(!r||!guard||guard.ended||!player)return;
 const owner=book.homes.includes(id);
 if(action==='buy'){
   if(owner)return homeList(false);
   if(!Online.spendSolo(r.price,'购置 · '+r.name))return phoneToast('本局余额不足');
   book.homes.push(id);sfx('chime');homeList(false);return phoneToast('已购入 · 本局有效')
 }
 if((action==='home'&&!owner)||!['home','tour'].includes(action))return;
 if(vehicle||race||player.swim)return phoneToast('请先下车，并结束比赛或游泳');
 close();
 if(player.stool)standUp(true);
 const {x,y,z,yaw}=house.home;
 Object.assign(player,{x,y,z,a:yaw,p:-.09,vy:0,vx:0,vz:0,speed:0,ground:true,fly:false,swim:false,depth:null});
 if(action==='tour')ChengduHomes.tour(id);else ChengduHomes.endTour();
 viewCamera(.08);closestActors();syncUI();sfx('chime')
}
function homeList(market){
 marketOpen=market;
 const book=homeBook(),balance=(me||Online.solo)?.cash||0;
 const rows=book.directory.filter(v=>book.homes.includes(v.id)!==market);
 const bar='<div class="ios-tabs"><button class="onBtn'+(market?'':' primary')+'" data-estate="mine">已拥有</button><button class="onBtn'+(market?' primary':'')+'" data-estate="market">可购买</button></div>';
 const cards=rows.map(r=>{
   const [zone,area,layout,desc,color]=listing[r.id];
   const index=['parkc','xidun','royal'].indexOf(r.id);
   const open=ChengduHomes.status(r.id)?.available;
   return '<article class="onCard life-card">'+listingArt(r.id,color)+'<div class="life-pair"><strong>'+esc(r.name)+'</strong><small>顶楼 · '+r.floor+'F</small></div>'+
    '<small>'+zone+'　'+area+'　'+layout+'</small><p>'+desc+'</p>'+
    '<div class="life-pair"><strong>'+(market?ItemPrice.tag(r.price,balance,money):money(r.price))+'</strong><button type="button" class="life-link" data-nearby="'+r.id+'">地图看房</button></div>'+
    '<div class="ios-tabs"><button class="onBtn" data-estate="tour" data-house="'+r.id+'"'+(open?'':' disabled')+'>中介带看</button>'+
    '<button class="onBtn primary" data-estate="'+(market?'view':'home')+'" data-house="'+r.id+'"'+(open?'':' disabled')+'>'+(open?market?'购买详情':'回家':'楼栋抢修中')+'</button></div>'+
    (me&&!market&&index>=0&&open?'<button class="onBtn" data-estate="rest" data-rest="'+index+'">在家休息 · 领取补给</button>':'')+'</article>'
 }).join('');
 const empty=book.directory.length?(market?'所有房子都在你名下了。':'还没有自己的房子。请中介免费带看，或到大堂乘电梯上楼。'):'正在同步房源…';
 const el=phone('我的房子',bar+(ChengduHomes.touring()?'<button class="onBtn" data-estate="stop">结束带看</button>':'')+
   '<div class="life-pair life-summary"><small>'+(me?'我的钱包':'单人 · 产权限本局')+'</small><b id="onWallet">'+money(balance)+'</b></div>'+
   (cards||'<div class="onCard life-card">'+empty+(!market?'<button class="onBtn primary" data-estate="market">查看全部房源</button>':'')+'</div>')+
   '<p class="onNote">房价使用游戏钱包。各楼栋的顶层样板间对所有人开放，买下后可一键回家。带看免费，不会扣款。</p>');
 el.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const {nearby,estate,house}=b.dataset;
   if(nearby){
     const a=ChengduHomes.status(nearby),p=a?.entry;
     if(!p)return phoneToast('楼栋正在加载，请稍后再试');
     return openNamedPoint(p.x,p.z,a.name+' · 入口')
   }
   if(estate==='market'||estate==='mine')return homeList(estate==='market');
   if(estate==='stop'){ChengduHomes.endTour();return homeList(market)}
   if(estate==='rest'){send({t:'field.rest',id:Number(b.dataset.rest)});return}
   if(estate==='home'||estate==='tour'){
     if(!ChengduHomes.status(house)?.available)return phoneToast('楼层暂不可达');
     estateAction(estate,house);return
   }
   if(estate==='view')viewHouse(rows.find(v=>v.id===house))
 }
}
function viewHouse(r){
 if(!r)return;
 const [zone,area,layout,desc,color]=listing[r.id];
 const cash=(me||Online.solo)?.cash||0,poor=cash<r.price;
 const el=phone('我的房子','<div class="onCard life-card">'+listingArt(r.id,color)+'<strong>'+esc(r.name)+' · '+r.floor+'F</strong>'+
 '<small>'+zone+'　'+area+'　'+layout+'</small><p>'+desc+'</p>'+
 '<div class="life-pair">房款<b>'+ItemPrice.tag(r.price,cash,money)+'</b></div><div class="life-pair" id="estateAfter">'+(poor?'还差':'支付后余额')+'<b>'+money(abs(cash-r.price))+'</b></div></div>'+
 '<p class="onNote">'+(me?'仅扣游戏钱包。其他玩家也可购买、参观。':'单人模式仅扣本局筹码，产权仅本局有效。')+'购买后可传送到顶层。</p>'+
 '<button class="onBtn" id="estateTour">中介带看 · 免费</button><button class="onBtn primary" id="estatePay" data-price="'+r.price+'"'+(poor?' disabled':'')+'>'+(poor?'余额不足':'确认支付 '+ItemPrice.tag(r.price,cash,money))+'</button>',()=>homeList(true));
 $('estateTour').onclick=()=>estateAction('tour',r.id);
 $('estatePay').onclick=()=>estateAction('buy',r.id)
}
function commute(){
 phone('游戏开发','<div class="life-job">'+face('dev')+'<small>乐狗 · 研发部　/　D4</small><b>AI 写代码，你开会。</b>'+
  '<strong>¥100 / 班</strong><p>直达三楼工位，坐下就能操作电脑。AI 工作时可以离座，回来接着做。</p></div><div id="lifeRide" class="onCard life-card"></div>');
 if(!me)return commuteQuote(soloRideQuote());
 $('lifeRide').innerHTML='<small>正在计算通勤费用…</small>';
 if(!lifeSend('quote'))$('lifeRide').textContent='请稍后再打开估价'
}
function commuteHint(fee){
 const cash=(me||soloUser()).cash;
 return fee>cash?UI.text('余额不足')+' · '+UI.text('还差')+' '+money(fee-cash):
   UI.text(fee?'车费按距离计算，确认后直接到座':'已在乐狗楼内，本次免车费')
}
// Reprice the offer already on screen. Never request another quote,
// re-open a sheet, or enable a transaction awaiting its receipt.
function lifeWalletChanged(){
 if(gate!=='phone'||!me)return;
 if(title==='游戏开发'){
   const ride=$('workRide');if(!ride)return;
   const fee=Number(ride.dataset.fee);
   ride.disabled=pendingLife==='ride'||fee>me.cash;
   $('rideHint').textContent=commuteHint(fee)
 }else if(title==='我的房子'||title==='我的房产'){
   const pay=$('estatePay');if(!pay)return;
   const price=Number(pay.dataset.price),poor=me.cash<price;
   $('estateAfter').innerHTML=UI.text(poor?'还差':'支付后余额')+'<b>'+money(abs(me.cash-price))+'</b>';
   pay.innerHTML=poor?UI.text('余额不足'):UI.text('确认支付')+' '+ItemPrice.tag(price,me.cash,money);
   pay.disabled=poor||pendingLife==='buy'
 }else return;
 ItemPrice.refresh($('onContent'),me.cash,money)
}
function commuteQuote(m){
 const q=$('lifeRide');if(!q)return;
 const cash=(me||soloUser()).cash;
 if(!parkEstate.officeRoster(m.layout)){q.textContent=UI.text('三楼工位正在抢修，暂不可上班。');return}
 q.innerHTML='<div class="life-pair">距乐狗西门<b>'+m.distance+' m</b></div>'+
  '<div class="life-pair">余额<b data-wallet>'+money(cash)+'</b></div><button class="onBtn primary" id="workRide" data-fee="'+m.fee+'"'+(m.fee>cash?' disabled':'')+'>'+
  '<span>'+UI.text(m.fee?'立刻打车上班':'立刻上班')+'</span> · '+ItemPrice.tag(m.fee,cash,money)+'</button>'+
  '<small id="rideHint">'+commuteHint(m.fee)+'</small>';
 $('workRide').onclick=()=>{
   const seats=parkEstate.officeRoster(m.layout);
   if(!seats)return phoneToast('工位已损坏，未扣款');
   if(!me)return soloRide(m,seats);
   if(lifeSend('ride',{blocked:seats.blocked})){
     lifeSeat=seats;$('workRide').disabled=true
   }
 }
}
const salesBook=()=>me?life:soloUser()?.sales||life;
function callBatch(life=salesBook()){
 const order=life.callList||[],done=order.reduce((n,_,s)=>n+((life.called>>s)&1),0);
 const slot=order.findIndex((_,s)=>!(life.called&(1<<s)));
 return {order,done,slot,next:order[slot],full:done===10}
}
function salesList(){
 if(!me&&callView)leaveSales();
 const life=salesBook();
 const {order,done,slot,next,full}=callBatch();
 // Keep the ten ticks in batch order. Only the contact rows move when paid.
 const rows=order.map((i,s)=>({i,s,paid:!!(life.called&(1<<s))})).sort((a,b)=>a.paid-b.paid);
 const el=phone('电话销售','<div class="life-callhead"><small>蓉城营销 · 公司专线</small><strong>¥5 / 通</strong>'+
   '<span id="lifeBatchProgress">已完成 '+done+' / 10</span>'+
   '<div class="life-callsteps" aria-hidden="true">'+order.map((_,s)=>life.called&(1<<s)?'<i class="done">✓</i>':
     '<i'+(s===slot?' class="next"':'')+'>'+(s+1)+'</i>').join('')+'</div></div>'+
   (full?'<button class="onBtn primary" type="button" id="lifeBatch">下一批</button>':
     slot>=0?'<button class="onBtn primary" type="button" id="lifeDialNext">下一通 · <span>'+companyCalls[next][0]+'</span></button>':'')+
   rows.map(({i,s,paid})=>{
     const [name,loc]=companyCalls[i],resume=!paid&&(life.held?.i===i||life.pausedCalls?.includes(i));
     return '<button type="button" class="life-contact" data-dial="'+i+'" data-slot="'+(s+1)+'"'+(paid?' disabled':'')+
      '><i translate="no">'+name.slice(0,1)+'</i><span><b>'+name+'</b><small>'+loc+' · 分机 '+String(i+1).padStart(2,'0')+'</small>'+
      (resume?'<small class="life-resume">继续通话</small>':'')+'</span><strong>'+(paid?'✓ 已完成':'拨打')+'</strong></button>'
   }).join(''));
 el.onclick=e=>{
   const b=e.target.closest('[data-dial],#lifeDialNext,#lifeBatch');
   if(!b||b.disabled)return;
   if(pendingLife){notice('正在等待回执');return}
   bootSound();
   if(full)return void lifeSend('batch');
   const i=b.dataset?.dial===undefined?next:Number(b.dataset.dial),s=order.indexOf(i);
   if(s<0||life.called&(1<<s))return;
   if(life.call?.i===i)calling(life.call);
   else lifeSend('call',{i})
 }
}
// Re-enter only a line already on screen. Opening another menu or joining
// from a different device never forces the phone to take focus.
function syncSales(){
 if(gate!=='phone')return;
 if(title==='电话销售'){salesList();return}
 if(title!=='公司专线'||!callView||callView.paid)return;
 const i=callView.i;
 if(life.call?.i===i){calling(life.call);return}
 if((life.held?.i===i||life.pausedCalls?.includes(i))&&lifeSend('call',{i}))return;
 const slot=life.callList?.indexOf(i)??-1;
 callView=null;salesList();
 if(slot>=0&&life.called&(1<<slot))phoneToast('上一通已经结算')
}
function calling(q){
 const life=salesBook();
 const [name,loc]=companyCalls[q.i],step=life.callList.indexOf(q.i)+1;
 callView=null; // Replacing a suspended view must not send a hang-up.
 phone('公司专线','<div class="life-call"><span class="life-face" translate="no">'+name.slice(0,1)+'</span><strong>'+name+'</strong>'+
  '<small><span id="lifeCallingStep">'+step+' / 10</span>　·　<span id="lifeTimer">'+loc+'　·　呼叫中</span></small>'+
  '<div id="lifeTalk" aria-live="polite"><p>嘟　·　嘟　·　嘟</p></div>'+
  '<div id="lifeActions"><button class="onBtn danger" id="lifeHang">挂断</button></div></div>',salesList);
 callView={...q,line:-1,bell:max(0,floor((netNow()-q.at)/730)),done:false};$('lifeHang').onclick=salesList;updateCall()
}
function updateCall(){
 const v=callView;
 if(!v||v.done||me&&!connected||salesBook().call?.i!==v.i)return;
 if(gate!=='phone'||!$('lifeTalk')){leaveSales();return}
 const now=netNow(),elapsed=now-v.at;
 if(elapsed<2100){
   if(v.bell*730<=elapsed&&v.bell<3){tone(441,441,.39,.066);tone(481,481,.39,.039);v.bell++}
   return
 }
 change($('lifeTimer'),'已接通 · 00:'+String(max(0,floor((elapsed-2100)/1000))).padStart(2,'0'));
 const turn=min(3,floor((elapsed-2100)/2350)),a=companyCalls[v.i];
 if(turn!==v.line){
   const panel=$('lifeTalk');if(v.line<0)panel.innerHTML='';
   for(let j=v.line+1;j<=turn;j++){
     panel.insertAdjacentHTML('beforeend','<div class="'+(j%2?'them':'me')+'"><small>'+(j%2?a[0]:'我 · 自动说话')+'</small><p>'+a[j+2]+'</p></div>')
   }
   panel.scrollTop=panel.scrollHeight;v.line=turn;tone(turn%2?600:480,440,.036,.038)
 }
 if(now>=max(v.until+90,v.retry||0)&&!pendingLife&&!document.hidden)v.done=lifeSend('finish',{i:v.i})
}
function leaveSales(){
 if(!callView)return;
 const v=callView;callView=null;
 if(!v.paid&&(connected||!me)&&!pendingLife&&salesBook().call?.i===v.i)lifeSend('hang')
}
function salesError(op,text){
 if(gate!=='phone'||title!=='公司专线'||!callView){
   // The player explicitly left while a finish request was in flight.
   if(op==='finish'&&life.call&&connected)lifeSend('hang');
   if(op==='call'&&gate==='phone'&&title==='电话销售')salesList();
   notice(text);return
 }
 if(!life.call||op!=='finish'){callView=null;salesList();notice(text);return}
 if(text==='尚未完成本次通话'&&netNow()<callView.until+2000){
   callView.done=false;callView.retry=netNow()+500;return
 }
 // A full wallet is not a reason to hammer the server. Keep the call
 // available for an explicit retry, subject to the original expiry.
 callView.done=true;notice(text);
 if(!$('lifeRetry')){
   $('lifeActions').insertAdjacentHTML('beforeend','<button class="onBtn primary" type="button" id="lifeRetry">重新结算</button>');
   $('lifeRetry').onclick=()=>lifeSend('finish',{i:callView.i})
 }
}
function salesPaid(m){
 if(!callView||callView.i!==m.i||!$('lifeActions')||gate!=='phone'){
   if(gate==='phone'&&title==='电话销售')salesList();
   if(gate==='phone')phoneToast(m.text);else notice(m.text);return
 }
 if(callView.paid)return;
 callView.done=callView.paid=true;sfx('chime');
 const {next,full}=callBatch();
 $('lifeTimer').textContent='通话已结束';
 const paid=document.createElement('div');paid.id='lifePaid';paid.setAttribute('role','status');
 paid.innerHTML='<span>✓　完成一次骚扰电话</span><strong>+5 元</strong>';
 $('lifeActions').before(paid);
 $('lifeActions').innerHTML='<button type="button" class="onBtn" id="lifeHang">回名单</button>'+
   '<button type="button" class="onBtn primary" id="lifeNext">'+(full?'下一批':'下一通')+'</button>';
 $('lifeHang').onclick=salesList;
 $('lifeNext').onclick=()=>{salesList();if(full)lifeSend('batch');else lifeSend('call',{i:next})};
 const panel=$('lifeTalk');panel.scrollTop=panel.scrollHeight
}
