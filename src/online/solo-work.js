// Local jobs retain the same phone screens and stage checks as a street
// room. All state, including the list of paid contacts, belongs to one run.
let workShift=null,workMap=null,workSequence=0;
function soloWork(id){
 if(!['sell','dev','cake','driver','takeout','jobs','boss'].includes(id))return false;
 const u=soloUser();if(!u?.hp)return true;
 if(!workShift){
   const {stops,meals}=workMap??=soloWorkMap();
   workShift={u,g:guard,stops,routes:soloRoutes(meals),tourPaid:8000,parcels:0,cityStamps:0,cool:new Map()};
   u.takeDriver=soloDriver;
   u.sales??={round:0,called:0,callList:Array.from({length:10},(_,i)=>i),paused:new Map()};
   $('streetTask').addEventListener('click',soloRoute,true)
 }
 const w=workShift;
 if(w.kind&&w.kind!==id&&!(['takeout','jobs'].includes(w.kind)&&['takeout','jobs'].includes(id))){
   const el=phone('赚钱','<div class="onCard"><b>有一份工作正在进行</b><p>'+esc(u.workTarget?.label||'请完成或取消现有订单')+'</p><button class="onBtn primary" data-work="resume">查看当前工作</button></div>');
   el.querySelector('button').onclick=()=>soloWork(w.kind||id);return true
 }
 if(id==='sell')salesList();
 else if(id==='dev')commute();
 else if(id==='cake')cakeShop();
 else if(id==='driver')MotorNet.open('driver');
 else if(id==='boss')soloHunt(w);
 else soloDelivery(w,id==='takeout');
 return true
}
function soloCall(op,{i}){
 const q=soloUser()?.sales;if(!q||gate!=='phone')return false;
 const now=netNow(),slot=q.callList.indexOf(i),v=q.call;
 if(op==='batch'){
   if(q.called!==1023||v)return false;
   const first=++q.round*10;
   if(first+10<=companyCalls.length)q.callList=Array.from({length:10},(_,n)=>first+n);
   else{
     const pool=companyCalls.map((_,j)=>j);
     q.callList=Array.from({length:10},()=>pool.splice(floor(Math.random()*pool.length),1)[0]);
     if(q.callList[0]===q.last)q.callList.reverse()
   }
   q.called=0;salesList();return true
 }
 if(op==='hang'&&v){
   q.paused.set(v.i,clamp(now-v.at,0,11900));q.pausedCalls=[...q.paused.keys()];q.call=null;return true
 }
 if(slot<0||q.called&(1<<slot))return false;
 if(op==='call'&&!v){
   const at=now-(q.paused.get(i)||0);
   q.call={i,at,until:at+11900};calling(q.call);return true
 }
 if(op!=='finish'||!v||v.i!==i||now<v.until)return false;
 if(!spendSolo(-5,'电话销售 · '+companyCalls[i][0])){notice('钱包已满');return false}
 q.called|=1<<slot;q.last=i;q.paused.delete(i);q.call=null;
 salesPaid({i,text:'电话销售 +5 元'});return true
}
// D4, third floor. The roster knows which desks or chairs actually survived.
// Use the seat's own pose after assignment rather than a map centre.
function soloRideQuote(){
 const outer=[-145.642,-141.322,-136.984,-132.823,-128.316,-123.813,-119.377,-115.387,-111.043,-106.666,-102.547,-97.909,-93.529,-89.188];
 const inner=[-126.475,-121.639,-116.803,-111.967,-107.131,-102.295],bank=(xs,z,a=1)=>xs.map(x=>[x,z,a]);
 const layout=[...bank(outer.filter(x=>x!==-102.547),158.752),...bank(inner,172.771),[-135.55,187.939,1],
   ...bank(outer,223.648,-1),...bank(inner,209.629),[-135.55,194.461,1]];
 const {x,y,z}=player,distance=round(hypot(x+158.1,z-191.3)),b=houses[2];
 const inside=b&&!b.fall&&D4Access.at(x,z)===b&&abs(y-round(y/b.step)*b.step)<1.2&&y<b.active*b.step;
 const fee=inside?0:soloMotorMenu().fare(0,distance);
 return {layout,x,z,distance,fee,user:soloUser(),at:netNow()}
}
function soloRide(m,seats){
 const u=soloUser();
 if(!u||u!==m.user||gate!=='phone'||title!=='游戏开发')return;
 if(vehicle||player.stool||player.swim||player.fly||race||shootout||!u.hp||Subway.active())return phoneToast('请在街边下车，结束活动后再去上班');
 if(blip(player,m)>12||netNow()-m.at>45000||m.fee!==soloRideQuote().fee)return commute();
 if(u.cash<m.fee)return phoneToast('余额不足');
 let i=0;while(seats.blocked.includes(i))i++;
 const o=seats.take(i);
 if(!o?.workSeat)return phoneToast('工位已损坏，未扣款');
 const prev={x:player.x,y:player.y,z:player.z};
 Object.assign(player,{x:o.x,y:o.workSeat.py+.043,z:o.z});
 if(!Workday.arrive(o,{seat:i,reassigned:!!i,fee:m.fee})){
   Object.assign(player,prev);return phoneToast('工位已损坏，未扣款')
 }
 Object.assign(player,{vx:0,vy:0,vz:0,ground:true});
 spendSolo(m.fee,'打车上班 · 乐狗');
 phoneLeaving();title=drawer='';backHome=null;pauseParent='';hudPause=false
}
function soloRoutes(meals){
 const park=[0,-165.18,191.83],city=[15,-771.83,-3163.34];
 const routes=[
   ['园区急件',...park,4,-59.2,267,180],['中欧中心取件',4,-59.2,267,2,-447,381,480],
   ['天府夜班',2,-447,381,8,-536,-1068,1150],['世纪城换乘',8,-536,-1068,10,-675,-1649,600],
   ['环球中心末班件',10,-675,-1649,...city,1800],['锦江回程',...city,...park,2450]];
 const stops=[city,[1610,-614.66,-4943.92],[1615,-663.68,-7183.33],[1621,-794.17,-10035.44],
   [1622,-583.46,-10839.14],[1623,-991.97,-11851.86],[1626,-857.17,-12704.67],[1627,509.24,-12625.98],[1628,718.27,-12463.02]];
 for(const [i,[name,fee]] of [['金融城签收单',1800],['候车厅失物',2100],['球馆散场急件',2600],['钟楼摄影底片',880],
   ['锦江茶样',1170],['天府广场展板',950],['春熙路首发',1420],['太古里花束',420]].entries())routes.push([name,...stops[i],...stops[i+1],fee,i+1]);
 routes.push(['园区夜归专送',...stops.at(-1),...park,7200]);
 for(const [i,area,stall,id,x,z,fee,note] of [
   [13,0,'D4 蛋烘糕摊',...park,45,'放前台，别让开会的人闻到。'],
   [0,0,'锦江北岸 · 铁板摊',1,-410,92,68,'少放辣。上一单辣到我把周报写完了。'],
   [4,0,'锦江北岸 · 米线摊',2,-447,381,85,'汤和粉分开，需求和方案也是。'],
   [10,11,'市集 · 钟水饺',10,-675,-1649,75,'红油另装，白衬衫今天才穿。'],
   [11,11,'市集 · 冰粉摊',7,-688,-974.4,135,'到了打一次电话，千万别打群里。'],
   [12,11,'市集 · 蛋烘糕摊',6,-1112,-729,195,'收到餐才算午休开始。']]){
    const [a,b,name]=meals[i];routes.push([name,area,a,b,id,x,z,fee,0,stall,note])
 }
 return routes
}
function soloStart(w,kind){
 if(w.kind||!w.u.hp||race||shootout||playing(guard)||guard.phase==='loot'||vehicle?.motorRemote||vehicle?.motorHold||Subway.active())return false;
 w.kind=kind;w.tour=guard.touring;w.accepted=netNow();guard.touring=true;w.next=0;
 return true
}
function soloStop(w){
 if(!w?.kind)return;
 if(w.c)MotorNet.driver.passenger(w.c,null);
 if(w.kind==='driver'&&MotorNet.driver.job?.solo)MotorNet.driver.reset();
 if(w.mark&&getMapPin()===w.mark){pin=-1;RouteLine.reset()}
 if(w.enemies){
   // Half-health bell attacks add two moths synchronously during wound().
   // A local bounty owns this fight, never the older citizens or wildlife.
   const head=w.enemies[0];
   if(head.kind==='king'&&!head.dragon&&head.phase===2&&w.g===guard){
     for(const n of monsters)if(n.kind==='moth'&&n.id>head.id&&n.id<=head.id+2&&!n.ally&&!n.captured)w.enemies.push(n)
   }
   for(const n of w.enemies)n.dead=true;
   for(let i=hazards.length-1;i>=0;i--)if(w.enemies.includes(hazards[i].n))hazards.splice(i,1);
   if(w.enemies.includes(w.g.boss))w.g.boss=null
 }
 if(w.g===guard&&!playing(guard))guard.touring=w.tour;
 w.kind=w.job=w.hunt=w.enemies=w.c=w.mark=w.arrived=null;
 w.u.workTarget=w.u.deliveryStep=null;
 $('streetTask').hidden=true
}
function soloPaid(w,kind,label,fee){
 if(!spendSolo(-fee,label)){notice('钱包已满');return}
 receipts.push({solo:true,id:'job-'+(++workSequence),title:label,kind,amount:fee,elapsed:round(netNow()-w.accepted)});
 soloStop(w)
}
function soloWorkReset(){
 if(!workShift)return;
 const w=workShift;
 soloStop(w);callView=null;delete w.u.takeDriver;
 $('streetTask').removeEventListener('click',soloRoute,true);
 receipts.clearSolo();workShift=null
}
function soloRoute(e){
 const w=workShift,t=w?.u.workTarget;
 if(!t||me)return;
 e?.stopImmediatePropagation();
 if(t.task==='driver')openAtlas(902);
 else if(t.indoor)notice(t.label);
 else locate(t,t.label)
}
function soloMark(w,t){
 w.u.workTarget=t;
 if(t.indoor||w.mark&&getMapPin()&&getMapPin()!==w.mark)return;
 const m=MapLanding.mark(t.x,t.z);
 if(!m||m.d.blocked)return;
 m.d.name=m.d.short=t.label;w.mark=m.d;pin=m.d.id;MapLanding.save(pin);RouteLine.reset()
}
function soloDriver(action,id){
 const w=workShift,d=MotorNet.driver;
 if(action==='cancel'&&d.job?.id===id){soloStop(w);close();return {}}
 if(action==='accept'){
   const q=w.offers.find(o=>o.id===id);
   if(!q||!soloStart(w,'driver'))return {offers:w.offers,error:'请先结束当前活动'};
   w.job={...q,solo:true,stage:'pickup',accepted:w.accepted};
   return {job:w.job}
 }
 const me=vehicle||player,stops=[...w.stops].sort((a,b)=>blip(a,me)-blip(b,me)),offers=w.offers=[];
 const names=['小林','冯师傅','夏夏','陈同学','周嬢嬢','何老师','徐工','阿宁','小满','安安','方叔','苏姐'];
 const n=floor(Math.random()*names.length),west=blip(w.stops[0],me)<65;
 for(const [i,len] of [200,720,1900].entries()){
   const from=west&&!i?w.stops[0]:blip(stops[i],me)<520?stops[i]:stops[0];
   const cost=p=>abs(blip(from,p)-len);
   const to=west&&!i?w.stops[1]:stops.filter(p=>!offers.some(q=>q.to===p)&&blip(from,p)>90).sort((a,b)=>cost(a)-cost(b))[0];
   if(to)offers.push({id:++workSequence,from,to,name:names[(n+i)%names.length],avatar:(n+i)%6,fee:min(2400,5*round((76+.56*blip(from,to))/5))})
 }
 return {offers}
}
function soloDrive(w,dt){
 const d=MotorNet.driver,j=w.job,c=vehicle;
 if(w.c&&(c!==w.c||w.c.dead||w.c.motorRemote||w.c.passenger)){
   soloStop(w);notice('行程中断，本单没有收入');return
 }
 const goal=w.u.workTarget=d.goals();
 if(!goal){soloStop(w);return}
 d.tick(performance.now());
 if(!d.canCarry()||abs(c.sp)>1.6||abs(c.y-goal.y)>3.5||blip(c,goal)>12||c.dead||abs(c.roll||0)>1||c.motorHold){
   w.arrived=0;return
 }
 w.arrived=(w.arrived||0)+dt;
 if(w.arrived<.5)return;
 w.arrived=0;
 if(w.c)return soloPaid(w,'driver',j.from.name+' → '+j.to.name,j.fee);
 w.c=c;d.passenger(c,j.avatar);w.job={...j,stage:'ride'};d.update({job:w.job});w.u.workTarget=d.goals()
}
function soloDelivery(w,food){
 const el=phone(food?'蓉城外卖':'蓉城跑腿','<div class="onCard onRow">本局余额<b>'+money(w.u.cash)+'</b></div>'+FieldNet.jobs(food,w));
 el.onclick=e=>{
   const b=e.target.closest('[data-field]');if(!b||b.disabled||!el.isConnected||w!==workShift)return;
   const [op,key]=b.dataset.field.split('-'),id=Number(key);
   if(op==='switch')return soloDelivery(w,!food);
   if(op==='route')return close();
   if(op==='plan')return soloRoute();
   if(op==='cancel'){soloStop(w);return soloDelivery(w,food)}
   if(op==='scooter'&&w.job&&food&&!w.job.bikeReady){
     if(!MotorNet.driver.giftBike())return phoneToast('请下车到街边空地，确认电动车可用');
     w.job.bikeReady=true;close();notice('电瓶车已送到身边');return
   }
   if(op!=='job'||!w.routes[id]||!!w.routes[id][9]!==food)return;
   if(!soloStart(w,food?'takeout':'jobs'))return phoneToast('请先结束当前活动');
   const j=w.job={id,accepted:w.accepted};
   if(food){Pack.giftRider();j.bikeReady=MotorNet.driver.giftBike()}
   w.u.deliveryStep=food?'pickup':'collect';close();soloMark(w,FieldNet.parcelGoal(j,w.routes[id]));
   notice(food&&!j.bikeReady?'已接单 · 可在外卖页领取电瓶车':food?'已接单 · 电瓶车已送达':'已接单 · 前往取件点')
 }
}
function soloCourier(w){
 const j=w.job,r=w.routes[j.id],c=vehicle||player,food=r[9],i=j.started?4:1;
 const t=FieldNet.parcelGoal(j,r);
 if(!t.indoor&&w.u.workTarget?.indoor)soloMark(w,t);
 w.u.workTarget=t;
 if(player.fly||abs(c.y)>5.3||hypot(c.x-r[i+1],c.z-r[i+2])>=(food?(i===1?14:24):r[i]>=1600?60:48))return;
 const now=netNow();
 if(!j.started){
   j.started=now;w.u.deliveryStep=food?'deliver':'drop';soloMark(w,FieldNet.parcelGoal(j,r));
   notice(food?'已取餐 · 前往送餐点':'已取件 · 前往收件点');sfx('chime');return
 }
 const left=j.started+max(5000,hypot(r[2]-r[5],r[3]-r[6])*9)-now;
 if(left>0){t.stage='等候签收 '+ceil(left/1000)+' 秒';return}
 let paid=r[7];
 if(++w.parcels%6===0)paid+=1500;
 if(r[8]){
   const before=w.cityStamps;w.cityStamps|=1<<(r[8]-1);
   if(before!==w.cityStamps&&w.cityStamps===255)paid+=w.tourPaid
 }
 if(food)CityLife.delivered?.(r);
 soloPaid(w,food?'takeout':'courier',r[0],paid)
}
// The solo bounty shares camp positions, names, prices and creature rigs.
// It does not consume a campaign wave, unlock a rank or touch a room boss.
const soloCamps=[
 ['软件园 D 区 · 锦江绿道',64,278,180,240],['世纪城 · 会议中心',-101,-2067,300,420],
 ['环球中心 · 东广场',-814,-3184,450,650],['金融城 · 天府双塔',-873,-4595,600,860],
 ['锦江宾馆 · 滨江路',-975,-11808,850,4600],['天府广场 · 东南角',-857,-12758,1000,11600]
];
function soloHunt(w){
 const html=soloCamps.map(([zone,x,z,fee],i)=>{
   if(w.hunt&&i!==w.hunt.i)return '';
   const name=(captains[i]||Emberwing.def)[1],left=ceil(((w.cool.get(i)||0)-netNow())/1000);
   return '<div class="onCard"><div class="onRow"><b>'+name+'</b><strong>'+money(fee)+'</strong></div><p>'+zone+' · '+StreetNav.metres(hypot(x-player.x,z-player.z))+'</p>'+
     (w.hunt?'<button class="onBtn primary" data-hunt="map">查看路线</button><button class="onBtn" data-hunt="cancel">放弃悬赏</button>':
      '<button class="onBtn primary" data-hunt="'+i+'"'+(left>0?' disabled':'')+'>'+(left>0?'休整中 · '+left+' 秒':'接取悬赏')+'</button>')+'</div>'
 }).join('');
 const el=phone('世界 Boss','<p class="onNote">单人悬赏 · 进入标记附近挑战首领，击败后领取本局奖励。可回此处取消。</p>'+html);
 el.onclick=e=>{
   const b=e.target.closest('[data-hunt]');if(!b||b.disabled||w!==workShift||!el.isConnected)return;
   const id=b.dataset.hunt;
   if(id==='cancel'){soloStop(w);return soloHunt(w)}
   if(id==='map')return soloRoute();
   const i=+id,def=captains[i]||Emberwing.def;
   if(!soloCamps[i]||w.cool.get(i)>netNow()||!soloStart(w,'boss'))return phoneToast('请先结束当前活动');
   const [,x,z,fee,hp]=soloCamps[i];w.hunt={i,def,x,z,hp,fee};
   close();soloMark(w,{x,z,fee,label:def[1],task:'hunt',stage:'前往营地',start:w.accepted});notice('已接悬赏 · '+def[1])
 }
}
function soloFight(w,dt){
 const h=w.hunt,t=w.u.workTarget,c=vehicle||player;
 if(!w.enemies){
   if(blip(c,h)>80||abs(c.y)>26)return;
   // Bounties show HP in the job card. Keep the campaign banner and
   // countdown untouched when the full-size bell or dragon arrives.
   let n;
   if(h.i===5){
     n=Emberwing.spawn({setting:guard.setting,siegePressure:0},true);n.captain=false
   }else{
     const {boss,alarm,alarmTime,alarmDetail}=guard;
     n=spawnMob(h.def[0],h.x,h.z,h.def[2]);
     if(guard.boss===n)Object.assign(guard,{boss,alarm,alarmTime,alarmDetail})
   }
   n.hp=n.top=h.hp;n.name=h.def[1];n.focus=1;n.elite=true;
   w.enemies=[n];t.stage='讨伐';notice('首领出现 · '+n.name)
 }
 const n=w.enemies[0];
 if(n.dead||n.captured||n.hp<=0){
   if(n.hp>0||n.captured){soloStop(w);return}
   w.cool.set(h.i,netNow()+600000);return soloPaid(w,'hunt',n.name,h.fee)
 }
 if(blip(c,h)>210){soloStop(w);notice('已离开首领营地');return}
 t.label=n.name+' · '+ceil(n.hp)+' / '+n.top;t.x=n.x;t.z=n.z;
 rebuildRoutes(dt,c);
 for(const a of monsters)if(!a.dead)creatureMotion(a,dt,fieldTarget(a,c));
 tickHazards(dt,c)
}
function soloWorkTick(u,dt){
 const w=workShift;
 if(!w||w.u!==u)return;
 if(w.kind){
   if(!u.hp||race||shootout||playing(guard)||guard.ended||Subway.active())soloStop(w);
   else if(!gate&&!paused&&!hudPause){
     if(w.kind==='driver')soloDrive(w,dt);
     else if(w.kind==='boss')soloFight(w,dt);
     else soloCourier(w)
   }
   StreetHud.task(u.workTarget)
 }
 receipts.tick()
}
function soloWorkDraw(){
 if(workShift?.kind==='driver')MotorNet.driver.drawJob()
}
