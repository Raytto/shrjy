// Registration remains in the club flow. A pier never auto-enrols a
// passer-by and a boat is furnished by the organiser, not a garage slot.
function waterSignup(q,r){
 const track=Regatta.get(q.id),near=Regatta.near()===track;
 const seat=r?.members.find(p=>p.id===Online.me.id);
 const fee=entry+rental,short=Online.me.cash<fee;
 const dist=track?round(blip(track.origin,player)):0;
 const summary='<div class="heatCourse"><div>'+row('<b>'+esc(q.name)+'</b>',seat?'':mark('switch','换赛道','heatSwap'))+
   routeCard(q)+note(esc(track?.caption||''))+row(q.gates+' 道水门 · '+meter(q.km),'限时 '+heatTime(q.limits[0]))+
   '</div>'+note('正向穿过亮起的两杆，漏门须折返重过。冲过最后一道旗门后在终点上岸。')+'</div>';
 const invoice=card(row('报名费 '+quote(entry,fee),'余额 <span data-wallet>¥'+Online.me.cash+'</span>')+
    row('统一租艇 '+quote(rental,fee),'合计 '+quote(fee))+
    '<div class="clubPrizes">'+prizes.map((v,i)=>'<span>'+['冠军','亚军','季军'][i]+' <b>¥'+v+'</b></span>').join('')+'</div>');
 const roster=r?'<div class="clubWait onRow"><span>'+(r.playing?'比赛进行中':'正在集合')+'</span><strong data-timer></strong></div>'+
   '<div class="heatRoster">'+row('参赛名单',r.members.length+' / '+r.cap)+seats(r)+r.members.map((p,i)=>
    '<div>'+participant(p,1)+'<span>快艇 '+(i+1)+'</span><strong>'+(p.away?'离线':'已报名')+'</strong></div>').join('')+'</div>':'';
 let action='';
 if(r?.playing)action=note('本场比赛结束后可报名。');
 else if(seat)action=(r.extended?'<output class="heatAdded">'+waitedLabel()+'</output>':mark('extend',extensionLabel(),'primary'))+
   mark('leave','退出匹配 · 不扣款');
 else if(r&&r.members.length>=r.cap)action=note('席位已满，请等待下一场。');
 else if(!near)action=note('请下车后到岸边报名摊参加。距摊位 '+dist+' m。')+
   (track?mark('waterMap','地图定位报名摊','primary'):'');
 else action=(short?'<div class="clubWarning">还差 ¥'+(fee-Online.me.cash)+'，先接跑腿单。'+mark('earn','去跑腿')+'</div>':'')+
   mark(r?'join':'scheduled',(r?'加入匹配':'报名匹配')+' · '+quote(fee),'primary',short);
 return '<div class="heatStep"><small>JINJIANG　/　SPEEDBOAT</small><h2>锦江快艇赛</h2></div>'+
  '<div class="heatGrid">'+summary+'<div class="heatMain">'+invoice+roster+action+
  note('首人报名后 '+round(matchLength/1000)+' 秒出发，全场可延长一次（'+round(waitBonus/1000)+' 秒）。空位由电脑补齐。')+
  note('请留在摊位附近。出发时扣费，退赛不退款。')+'</div></div>'
}
function waterEnroll(q,r){
 const track=Regatta.get(q.id);
 if(!track||Regatta.near()!==track||vehicle)Online.notice('请下车后到岸边的快艇报名摊参加');
 else{
   Online.position(true);
   const terms={style:q.styles[0],rental,local:true,scheduled:true};
   if(r)send('join',{room:r.id,...terms});
   else send('create',{kind:'race',track:q.id,laps:1,...terms})
 }
 return true
}
