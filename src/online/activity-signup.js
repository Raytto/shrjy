// A track is shared by solos and groups. Only the service assigns a grid
// or charges entry. Keeping a reminder is deliberately not a reservation.
let resumeHeat=null;
let format='',source='rent',chosenFor='',lastRide='';
const reminders=new Map();
let matchLength=10000,waitBonus=60000,quick=true,matchHud,matchUntil=0,matchSecond=-1;
let venueHeld='',nextApproach=0,extraTime=false;
const extensionLabel=()=> '我要等人（延长 '+round(waitBonus/1000)+' 秒）';
const waitedLabel=()=> '已延长 '+round(waitBonus/1000)+' 秒';
const inside=(o,q,d)=>q.zones?.some(([x,y,z,r])=>abs(o.y-y)<3.5&&hypot(o.x-x,o.z-z)<r+d);
// The ordinary interaction area is large and includes main roads. Only
// approaching a start, pit or kart walkway at low speed checks a driver in.
function approach(r){
 const t=performance.now();
 if(t<nextApproach||!clubs.length||Online.arena||!Online.connected)return;
 nextApproach=t+150;
 const o=vehicle||player;
 if(venueHeld){
   const old=clubs.find(q=>q.id===venueHeld);
   if(old&&inside(o,old,4))return;
   venueHeld=''
 }
 if(r||gate||paused||hudPause||document.hidden||!Online.me.hp||Online.me.activity||
    !vehicle&&!(o.speed>.1)||
    unavailable('race')||guard.awaitStart||o.dead||o.rig||Online.me.ride?.seat>0||
    vehicle&&(vehicle.motorId==null||abs(vehicle.sp)>5))return;
 const q=clubs.find(c=>!c.water&&inside(o,c,0));if(!q)return;
 // One walk-in point serves both directions. Never enrol a passer-by on
 // the first of the two roads before they've chosen their direction.
 if(q.id==='ringse'||q.id==='ringsw')return;
 const grid=roomAt(q.id);
 if(grid&&(!grid.scheduled||grid.playing||grid.members.length>=grid.cap)){
   venueHeld=q.id;
   if(grid.playing)Online.notice('这条赛道正在使用，结束后可报名下一场');
   return
 }
 // One entry per visit, even if the driver cancels, finishes back at the
 // same point or another player changes the line-up.
 venueHeld=q.id;
 const car={local:true,scheduled:true,...firstCar(q)};
 if(Online.me.cash<entry+car.rental){Online.notice('余额不足，需 '+(entry+car.rental)+' 元');return}
 if(grid)send('join',{room:grid.id,...car});
 else send('create',{kind:'race',track:q.id,laps:min(q.limits.length,q.km<2?2:1),...car})
}
function matchAction(op){
 const r=mine();
 if(!r?.scheduled||r.playing||op==='extend'&&(r.extended||performance.now()>=matchUntil))return;
 if(!send(op,{room:r.id}))Online.notice('正在重连，连接恢复后再试')
}
function hideMatch(){
 if(matchHud)matchHud.root.hidden=true;
 matchUntil=0;matchSecond=-1;extraTime=false
}
// Use the same drawn list as the key router. A fourth scene action
// outranks the optional extension shortcut, never its clickable button.
function hintKeys(rows){
 if(!matchHud||!matchUntil)return;
 const key=matchHud.key,label=padActive?'↑':'T';
 if(key.textContent!==label)key.textContent=label;
 const hidden=!!extraTime||touchUI||(!padActive&&rows.some(a=>a.key==='T'));
 if(key.hidden!==hidden)key.hidden=hidden;
 const out=matchHud.leave.querySelector('kbd');
 if(out.hidden!==(padActive||touchUI))out.hidden=padActive||touchUI
}
function matchClock(){
 if(!matchUntil||!matchHud)return;
 const {root,value}=matchHud;
 root.hidden=!!gate||paused||!Online.active||!!race;
 if(root.hidden)return;
 const sec=max(0,ceil((matchUntil-performance.now())/1000));
 if(matchSecond===sec)return;
 matchSecond=sec;
 matchHud.extend.disabled=extraTime||!sec;
 matchHud.leave.disabled=!sec;
 value.textContent=sec||'…';
 root.classList.toggle('hot',sec<=10);
 value.classList.toggle('beat',!!(sec%2))
}
function syncMatch(r,fresh){
 if(!r?.scheduled||r.playing)return hideMatch();
 if(!matchHud){
   const root=document.createElement('div');
   root.id='heatCountdown';root.hidden=true;
   root.innerHTML='<div class="heatBoard"><div><em></em><span></span></div><b role="timer"></b>'+
     '<small></small><output class="heatAdded" hidden></output></div>'+
     '<aside><button type="button" data-heatextend><kbd></kbd><strong></strong></button>'+
     '<button type="button" data-heatleave><kbd>N</kbd>退出</button></aside>';
   document.body.append(root);
   const extend=root.querySelector('[data-heatextend]'),leave=root.querySelector('[data-heatleave]');
   extend.onclick=()=>matchAction('extend');leave.onclick=()=>matchAction('leave');
   matchHud={root,title:root.querySelector('em'),count:root.querySelector('span'),value:root.querySelector('b'),
     info:root.querySelector('small'),added:root.querySelector('output'),extend,leave,key:extend.querySelector('kbd'),label:extend.querySelector('strong')}
 }
 // Only a confirmed room-wide extension may increase a running clock.
 const until=clockAt+r.left;
 matchUntil=fresh||!matchUntil||r.extended&&!extraTime?until:min(matchUntil,until);
 extraTime=!!r.extended;
 const {extend}=matchHud;
 hintKeys(typeof SceneKeys==='undefined'?[]:SceneKeys.current());
 UI.write(matchHud.label,extensionLabel());
 extend.hidden=extend.disabled=extraTime;
 matchHud.added.hidden=!extraTime;
 UI.write(matchHud.added,extraTime?waitedLabel():'');
 if(fresh){venueHeld=r.track;matchSecond=-1}
 const seat=r.members.findIndex(p=>p.id===Online.me.id)+1;
 UI.write(matchHud.title,r.name);
 const cost=r.fee+(r.members[seat-1]?.rental||0);
 ItemPrice.line(matchHud.count,r.members.length+' / '+r.cap+'  ·  开赛扣 ¥'+cost,cost,Online.me.cash);
 UI.write(matchHud.info,(r.water?'艇位 ':'发车位 ')+seat+'  ·  '+(touchUI||padActive?'手机':'P')+' 查看报名');
 if(fresh&&canShow())Online.close();
 matchClock()
}
const roomAt=id=>rooms.find(r=>r.kind==='race'&&r.track===id&&!r.over);
const single=()=>format==='single';
const rideKey=()=>vehicle?[vehicle.motorId,vehicle.style,vehicle.motorSeat].join(':'):'';
const canDrive=q=>vehicle&&!vehicle.weekend&&vehicle.motorId!=null&&!vehicle.dead&&vehicle.motorEnergy>0&&q?.currentStyles?.includes(vehicle.style);
const garageFor=q=>MotorNet.raceGarage(q.currentStyles).filter(c=>!canDrive(q)||c.style!==vehicle.style);
const choice=(from,id)=>({current:from==='ride',garage:from==='garage',style:id,rental:from==='rent'?rental:0});
const selection=()=>choice(source,style);
function firstCar(q){
 if(q.water)return choice('rent',q.styles[0]);
 if(canDrive(q))return choice('ride',vehicle.style);
 const own=garageFor(q)[0];
 return own?choice('garage',own.style):choice('rent',q.styles[0])
}
function useCar(v){
 source=v.current?'ride':v.garage?'garage':'rent';style=v.style
}
const preferCar=q=>useCar(firstCar(q));
const availableCar=q=>source==='ride'?canDrive(q)&&style===vehicle.style:source==='garage'?
 garageFor(q).some(c=>c.style===style):q.styles.includes(style);
const priceFor=r=>entry+(r?.members.find(p=>p.id===Online.me.id&&p.ready)?.rental??selection().rental);
const heatTime=ms=>{
 const t=max(0,ceil(ms/1000));
 return floor(t/60)+':'+String(t%60).padStart(2,'0')
};
function heatUpdates(){
 for(const [track,id] of reminders){
   if(roomAt(track)?.id===id)continue;
   reminders.delete(track);
   const label=clubs.find(q=>q.id===track)?.name;
   if(label)Online.notice(label+(canShow()&&selected===track?' 上一场已结束，可报名下一场':' 上一场已结束 · 打开车友会查看'))
 }
}
function raceReset(){
 resumeHeat=null;format=chosenFor=lastRide=venueHeld='';nextApproach=0;source='rent';reminders.clear();hideMatch()
}
function initSignup(id,r){
 format=r?'team':'';
 chosenFor='';locked=false;quick=true;
 choose(r?.track??id);
 const seat=r?.members.find(p=>p.id===Online.me.id);
 if(seat){useCar(seat);chosenFor=r.id}
}
function raceBack(){
 if(mine()||!format)return false;
 if(selected!==''){selected='';chosenFor=''}
 else format='';
 refresh();return true
}
function raceStep(r){
 return r&&mine()?'room':format?(selected===''?'course':r?.playing?'wait':'setup'):'mode'
}
const section=(label,html,cls='')=>'<section class="heatPane '+cls+'"><h3>'+label+'</h3>'+html+'</section>';
const heatCard=(op,title,info,art,cls='')=>mark(op,art+'<span><b>'+title+'</b><small>'+info+'</small></span>','heatChoice '+cls);
function modeSelect(q){
 const flag=svg=>'<svg class="heatMark" viewBox="0 0 48 48" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+svg+'</svg>';
 const helmet=flag('<path d="M6 30v-5a18 18 0 0 1 36 1v9l-20 4-15-5zM42 23H23l4 8h15M10 33l10-3M16 16q6-6 14-4"/><circle cx="17" cy="24" r="2"/>');
 const group=flag('<path d="M13 40v-4a11 9 0 0 1 22 0v4M10 26a8 8 0 0 0-7 8v2h4m31-10q7 1 7 8v2h-4"/><circle cx="24" cy="16" r="7"/><path d="M12 12a5 5 0 1 0 0 10M36 12a5 5 0 1 1 0 10"/>');
 const available=series().filter(r=>!r.playing&&r.members.length<r.cap&&(!r.locked||r.invited)).sort((a,b)=>+!!b.invited- +!!a.invited);
 return '<div class="heatIntro">'+(q?routeCard(q):'')+'<div><small>'+(q?esc(q.name)+'　·　'+length(q)+' · '+quote(entry+firstCar(q).rental)+' 起':clubs.length+' 条赛道　/　成都')+'</small><h2>选择参赛方式</h2></div></div>'+
   (q&&(q.id==='ringse'||q.id==='ringsw')?RouteCup.ringChoice(q.id,(id,label,on)=>mark('track'+id,label,on?'active':''))+
     note('四分之一圈 · 高架正常通车，注意避让。'):'')+
   '<div class="heatPair">'+heatCard('single','单人参赛','与电脑车手竞速，选好车就出发',helmet)+heatCard('team','组队比赛','快速匹配或邀请好友，一起发车',group)+'</div>'+
   (available.length?section('正在招募',available.map(r=>mark('room'+r.id,
     row('<span><b>'+esc(r.name)+'</b>'+(r.scheduled?'<small>快速匹配</small>':'<small><span translate="no">'+esc(r.members[0].name)+'</span>'+(r.invited?' 邀请了你':'')+'</small>')+'</span>',r.members.length+' / '+r.cap+'　›'),'heatRoom')).join('')):'')+
   (q&&roomAt(q.id)?.playing?note('本场进行中，选择模式后可查看剩余时间或更换赛道。'):'')
}
function courseSelect(){
 return stepTitle('选择赛道')+'<div class="heatTracks">'+clubs.filter(q=>!single()||!q.water).map(q=>{
   const r=roomAt(q.id);
   if(q.water)return heatCard('track'+q.id,esc(q.name),length(q)+' · '+quote(entry+rental)+' · 岸边报名',routeCard(q));
   return heatCard('track'+q.id,esc(q.name),length(q)+' · '+quote(entry+firstCar(q).rental)+' 起 · '+(r?r.playing?'比赛中':r.scheduled?'快速匹配':r.locked&&!r.invited?'好友局':'集合中':single()?q.cap-1+' 位电脑':'最多 '+q.cap+' 人'),routeCard(q))
 }).join('')+'</div>'
}
function stepTitle(s){
 return '<div class="heatStep"><small>'+(single()?'单人参赛':'组队比赛')+'</small><h2>'+s+'</h2></div>'
}
function heatSummary(q,r){
 const n=r?.laps||laps,ms=r?.limit||q.limits[n-1],d=q.km*n;
 const switcher=!r||!mine()?mark('switch','换赛道','heatSwap'):'';
 return '<div class="heatCourse"><div>'+row('<b>'+esc(q.name)+'</b>',switcher)+routeCard(q)+
   row(q.route?'单程':n+' 圈',d<1?round(d*1000)+' m':meter(d))+row('完赛时限',heatTime(ms))+
   (!r&&q.limits.length>1?'<div class="lapCount">'+q.limits.map((_,i)=>mark('lap'+(i+1),i+1+' 圈',n===i+1?'active':'')).join('')+'</div>':'')+
   '</div>'+feeLabel(priceFor(r))+travelNote({track:q.id})+'</div>'
}
function heatGarage(q,seat){
 if(seat?.ready)return row('已选赛车',carLabel(seat.style)+(seat.current?' · 在乘':''));
 const current=canDrive(q),cars=garageFor(q);
 const tile=(op,id,desc,active,tint)=>mark(op,MotorNet.raceArt(id,tint)+'<span><b>'+carLabel(id)+'</b><small>'+desc+'</small></span>','heatCar'+(active?' active':''));
 return '<div class="heatGarage">'+(current?tile('own',vehicle.style,'当前车辆 · 免租',source==='ride',vehicle.color):'')+
   cars.map(c=>tile('garage'+c.style,c.style,'我的车 · 免租',source==='garage'&&c.style===style,c.color)).join('')+
   q.styles.map((id,i)=>tile('style'+id,id,'赛场租车 +'+quote(rental,entry+rental),source==='rent'&&id===style,paint[(i+1)%paint.length])).join('')+'</div>'+
   note('租车颜色按发车位分配。')+(source!=='rent'?note('保留原车外观和改装性能。赛道损伤不计入原车。'):vehicle&&!current&&!cars.length?note('当前车型不适用，请选赛场提供的车。'):'')
}
function heatRoster(r){
 return '<div class="heatRoster">'+row('车手名单',r.members.length+' / '+r.cap)+seats(r)+r.members.map((p,i)=>
    '<div>'+participant(p,r.scheduled?1:i)+'<span>'+carLabel(p.style)+'</span><strong class="'+(p.ready&&!p.away?'tag':'')+'">'+(p.away?'离线':p.ready?'已准备':'待准备')+'</strong></div>').join('')+'</div>'
}
function waitHeat(q,r,secret){
 const followed=reminders.get(q.id)===r.id;
 const state=r.playing?'比赛进行中':secret?'仅限受邀车手':r.members.length===r.cap?'席位已满':'车手集合中';
 return section(state,'<div class="heatWait" data-timer></div>'+
    note(r.playing?'含起跑倒计时。本场结束或超时后即可报名下一场。':'本场集合结束后可重新查看赛道状态。')+
    mark('remind',followed?'取消开场提醒':'赛道空闲时提醒我',followed?'active':'primary')+
    (!secret&&!r.playing&&r.members.length<r.cap?mark('team','改为组队 · 加入本场'):'')+
    (r.playing?'':mark('switch','查看其他赛道')))
}
function registration(q,r){
 const seat=r?.members.find(m=>m.id===Online.me.id);
 const owner=!!seat&&seat===r.members[0],fee=priceFor(r),short=Online.me.cash<fee;
 const secret=r?.locked&&!r.invited&&!seat&&!r.playing;
 if(r&&(r.playing||secret||!seat&&(single()||r.members.length>=r.cap)))return waitHeat(q,r,secret);
 const held=short?'<div class="clubWarning">余额还差 ¥'+(fee-Online.me.cash)+'，可先接一单跑腿。'+mark('earn','去跑腿')+'</div>':'';
 const garage=section(seat?.ready?'我的赛车':'选择车辆',heatGarage(q,seat));
 const plan=note('发车时扣费，退赛不退款。赛车之间会碰撞，入弯前请留出制动距离。');
 if(!r){
   if(single())return garage+note('与 '+(q.cap-1)+' 位电脑车手同场竞速。')+
     held+mark('create','立即参赛 · '+quote(fee),'primary',short)+plan;
   const options=section('组队方式','<div class="onGrid matchChoices">'+
     mark('quick','快速匹配',quick?'active':'')+mark('all','公开组队',!quick&&!locked?'active':'')+
     mark('pals','邀请好友',!quick&&locked?'active':'')+'</div>');
   const detail=quick?'首位报名后 '+round(matchLength/1000)+' 秒列队，全场可延长一次（'+round(waitBonus/1000)+' 秒）。空位由电脑补齐。':
     locked?'仅限受邀车手，由房主发车。':'其他车手可以自行加入，由房主发车。';
   return garage+options+note(detail)+held+
     mark(quick?'scheduled':'create',quick?'开始匹配 · '+quote(fee):locked?'创建队伍 · 邀请好友':'创建队伍 · 公开招募','primary',short)+plan
 }
 const heading='<div class="clubWait onRow"><span>'+(r.scheduled?'快速匹配':r.locked?'好友局':'公开局')+' · 集合中</span><strong data-timer></strong></div>';
 const roster=heading+heatRoster(r);
 if(r.scheduled){
    const cue=note('按报名顺序列队，空位由电脑补齐。发车前退出不扣款。');
    const extra=r.extended?'<output class="heatAdded">'+waitedLabel()+'</output>':mark('extend',extensionLabel(),'primary');
    return roster+garage+held+(seat?extra+mark('leave','退出匹配'):
      mark('join','加入匹配 · 开赛扣 '+quote(fee),'primary',short))+cue+plan
 }
 if(!seat)return roster+garage+held+mark('join','加入队伍 · 开赛扣 '+quote(fee),'primary',short)+
    (r.invited?mark('decline','这次不参加'):'')+plan;
 const pending=r.members.length<r.cap&&r.sent?.length;
 const lone=r.members.length===1,ok=!pending&&!lone&&r.members.every(p=>p.ready&&!p.away);
 const label=pending?'等 '+pending+' 位好友回应':lone?'等候其他车手':ok?'全员就位 · 发车':'等待全员准备';
 return roster+garage+held+'<div class="onGrid clubControls">'+mark('ready',seat.ready?'取消准备':'我准备好了',seat.ready?'':'primary',!seat.ready&&short)+
   (owner?ok?mark('start',label,'primary'):'<output class="heatState">'+label+'</output>':mark('leave','退出集合'))+'</div>'+
   (owner&&lone?mark('solo','不等了，单人参赛 · '+quote(fee),'heatSolo',short):'')+
   (owner?invites(r):note('全员准备后，由房主发车。'))+
   (owner?mark('leave','退出集合'):'')+note('可以关掉窗口继续逛。开赛前退出不扣款。')
}
function raceSignup(r){
 const q=target();
 lastRide=rideKey();
 if(q?.water)return waterSignup(q,r);
 if(!format)return modeSelect(q);
 if(!q)return courseSelect();
 if(chosenFor!==r?.id&&r){
   chosenFor=r.id;
   const seat=r.members.find(p=>p.id===Online.me.id);
   if(seat)useCar(seat)
 }
 if(!availableCar(q))preferCar(q);
 const waiting=r&&(r.playing||!mine()&&(single()||r.locked&&!r.invited||r.members.length>=r.cap));
 return stepTitle(waiting?'等待下一场':!r?'参赛设置':mine()?'赛前集合':'加入比赛')+
    '<div class="heatGrid">'+heatSummary(q,r)+'<div class="heatMain">'+registration(q,r)+'</div></div>'
}
function heatAction(op,r){
 const q=target();
 if(q?.water&&op==='waterMap'){
   Online.close();openAtlas(Regatta.get(q.id).pin);return true
 }
 if(q?.water&&(op==='scheduled'||op==='join'))return waterEnroll(q,r);
 if(op==='earn'){
   resumeHeat={selected,format,laps,style,source,quick,locked};
   FieldNet.open('jobs');
   $('onHome').onclick=()=>open('race');return true
 }
 if(op==='extend'){matchAction('extend');return true}
 if(op==='single'||op==='team'){format=op;refresh();return true}
 if(op==='switch'){choose('');refresh();return true}
 if(op==='remind'&&q&&r){
    if(reminders.has(q.id))reminders.delete(q.id);
    else reminders.set(q.id,r.id);
    refresh();return true
 }
 if(op==='quick'){locked=false;quick=true;refresh();return true}
 if(op==='all'||op==='pals')quick=false;
 if(op==='own'||op.startsWith('style')||op.startsWith('garage')){
    if(op==='own'&&canDrive(q))useCar(choice('ride',vehicle.style));
    else if(op.startsWith('garage'))useCar(choice('garage',+op.slice(6)));
    else if(op.startsWith('style'))useCar(choice('rent',+op.slice(5)));
    refresh();return true
 }
 if(op.startsWith('room'))format='team';
 if(!q)return false;
 if(op==='create'||op==='scheduled'||op==='join'||op==='ready'||op==='solo'){
   if(!availableCar(q)||source==='ride'&&lastRide!==rideKey()){
      preferCar(q);refresh();Online.notice('参赛车辆已变，请重新选车');return true
   }
   if(op==='create'||op==='scheduled')send('create',{kind,track:selected,laps,scheduled:op==='scheduled',locked:!single()&&locked,solo:single(),...selection()});
   else if(r&&op==='ready')send('ready',{room:r.id,ready:!r.members.find(v=>v.id===Online.me.id)?.ready,...selection()});
   else if(r&&op==='join')send('join',{room:r.id,scheduled:!!r.scheduled,...selection()});
   else if(r)send('start',{room:r.id,solo:true,...selection()});
   return true
 }
 return false
}
