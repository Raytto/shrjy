// The phone can be closed while players gather. Retain one actionable entry
// for the current room, or each direct invitation, until the server clears it.
let lastPanel=null,lastRooms=null,lastBadge='';
function inbox(force=false){
 const panel=Online.page==='天府通'?$('onContent'):null;
 if(!force&&lastPanel===panel&&lastRooms===rooms)return;
 lastPanel=panel;lastRooms=rooms;
 const own=mine();
 const items=own?(own.playing?[]:[own]):rooms.filter(r=>r.invited&&!r.playing&&r.members.length<r.cap);
 const mobile=$('onMobile');
 const badge=items.length?(own?'集合':String(items.length)):'';
 if(mobile&&(lastBadge!==badge||force)){
   if(badge)mobile.dataset.clubBadge=badge;else delete mobile.dataset.clubBadge;
   lastBadge=badge
 }
 if(!panel)return;
 for(const k of ['race','mahjong']){
   const tile=panel.querySelector('[data-app="'+k+'"]');
   if(!tile)continue;
   const n=items.filter(r=>r.kind===k).length;
   if(n)tile.dataset.clubBadge=own?'集合':String(n);else delete tile.dataset.clubBadge
 }
 let list=$('clubInbox');
 if(!items.length){list?.remove();return}
 if(!list){
   list=document.createElement('div');list.id='clubInbox';list.className='clubNet';
   panel.querySelector('.onApps')?.before(list);
   list.onclick=e=>{
     const roomId=e.target.closest('[data-club-open]')?.dataset.clubOpen;
     const room=rooms.find(r=>r.id===roomId);
     if(room)open(room.kind,room.track??room.table)
   }
 }
 const html=items.map(r=>{
   const owner=r.members[0],seat=r.members.find(v=>v.id===Online.me.id);
   const hint=!seat?'查看邀请':r.seats?'回牌桌':r.scheduled?'查看报名':!seat.ready?'去准备':r.sent?.length&&r.members.length<r.cap?'等候回应':owner===seat&&r.members.every(v=>v.ready&&!v.away)&&
     r.members.length>1?'确认开始':'查看集合';
   const detail=r.scheduled?('快速匹配 · '+r.members.length+' / '+r.cap):seat?(r.members.filter(p=>p.ready).length+' / '+r.members.length+' 已准备'):'<span translate="no">'+esc(owner.name)+'</span> 邀请你';
   return '<button type="button" class="onBtn clubLetter" data-club-open="'+esc(r.id)+'"><span class="onRow"><span><b>'+esc(r.name)+'</b><small>'+detail+'</small></span><strong>'+hint+' ›</strong></span></button>'
 }).join('');
 if(list.innerHTML!==html)list.innerHTML=html
}
function clearInbox(){
 lastRooms=lastPanel=null;lastBadge='';
 const mobile=$('onMobile');if(mobile)delete mobile.dataset.clubBadge;
 $('clubInbox')?.remove()
}
function travelNote(r){
 const course=kind==='race'&&(Circuits.venues.find(v=>v.key===r.track)||RouteCup.courses.find(v=>v.id===r.track)||GlobalTrack);
 const spot=course?course.at(0):r.site||{x:-700+(r.kind==='landlord'?-1:1)*(2.49+3.5*(r.table%2)),z:-710.06+4.23*floor(r.table/2)};
 const d=hypot(spot.x-player.x,spot.z-player.z);
 const distance=d<20?'已在附近':d<1000?'距这里 '+round(d)+' m':'距这里 '+(d/1000).toFixed(1)+' km';
 return note(distance+(r.seats?' · 入座时自动集合，离桌后回到出发处。':' · 开局自动集合，结束后回到出发处。'))
}
function leaveWaiting(){
 if(kind==='race')return raceBack();
 if(!mine()&&selected!==''){selected='';refresh();return true}
 return false
}
