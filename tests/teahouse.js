// Reach the tables from the actual map pin. Two rounds of different games
// share a location, but never a wallet, turn clock or inventory item.
function openTeaTable(table,{draw,expect,tap,click,point}){
 // A final turn in the aisle may change seats without advancing the world.
 draw();
 const stop=nearestStop();
 expect(!gate&&stop?.o===table,'Wrong nearby table '+[table.x,table.z]);
 if(touchUI)return click(point($('mobTalk')).el);
 const key=SceneKeys.label('main');
 expect(/^[EFRTG]$/.test(key)&&SceneKeys.projects('stop',stop),'Missing shortcut for '+stop.title);
 tap('Key'+key)
}
function checkCardTable({draw,expect,tap,click,point}){
 const table=Angling.tables.find(t=>t.houseTable&&t.cards);
 const bank=Mahjong.money(guard),before=guard.mahjong;
 const button=k=>$('ddRoom')?.querySelector('[data-dd="'+k+'"]');
 const state=Landlord.state;
 const hit=k=>{const b=button(k);expect(b&&!b.disabled,'Missing 斗地主 action '+k);click(point(b).el)};
 openTeaTable(table,{draw,expect,tap,click,point});
 expect(gate==='landlord'&&paused&&state().phase==='bid'&&state().held.join()==='17,17,17','Three 17-card hands');
 expect(document.querySelectorAll('.ddBack').length===3&&document.querySelectorAll('.ddPlayer').length===2,'Kitty must be hidden before bidding');
 for(const b of $('ddRoom').querySelectorAll('[data-dd]'))point(b);
 hit('bid3');
 expect(state().owner===0&&state().held[0]===20&&state().phase==='play'&&button('pass').disabled,'Winning bid and lead');
 expect(document.querySelectorAll('.ddKitty .ddCard').length===3,'Reveal all three kitty cards');
 const cards=Array.from($('ddRoom').querySelectorAll('[data-card]'));
 expect(cards.length===20&&new Set(cards.map(b=>b.dataset.card)).size===20,'Unique cards');
 for(const b of cards){
   const box=b.getBoundingClientRect();
   expect(box.left>=0&&box.top>=0&&box.right<=innerWidth+1&&box.bottom<=innerHeight+1,'Hand clipped at '+W+'x'+H);
   point(b)
 }
 const choices=$('ddRoom').querySelector('.ddActions').getBoundingClientRect();
 expect(choices.bottom<cards[0].getBoundingClientRect().top&&choices.right<=innerWidth,'HUD covers cards');
 click(cards.at(-1));expect(!button('play').disabled&&state().selected===1,'Select a single card');
 hit('clear');expect(button('play').disabled&&!state().selected,'Clear selection');
 hit('hint');expect(state().selected>0&&!button('play').disabled,'No lead found');
 hit('play');
 if(state().phase!=='end'){
   expect(state().turn===1,'First opponent');
   const t=state().played;
   hit('rules');Landlord.step(2.2);
   expect(state().turn===1&&state().played===t&&$('ddRoom').querySelector('.ddPanel'),'Rules must pause bot decisions');
   const back=button('back');back.scrollIntoView({block:'nearest'});hit('back');
   hit('exit');Landlord.step(2.2);hit('back');
   expect(state().turn===1,'Cancel leave');
   Landlord.step(1.3);
   expect(state().turn===2||state().phase==='end','Second opponent')
 }
 let hands=1,steps=0;
 while(state().phase==='play'&&steps++<170){
   if(!state().turn){
     hit('hint');hit(state().selected?'play':'pass');hands++
   }else Landlord.step(1.24);
   const q=state();
   expect(q.held.reduce((a,b)=>a+b,q.played)===54,'Card conservation');
 }
 const result=state();
 expect(result.phase==='end'&&result.held[result.winner]===0&&document.querySelectorAll('.ddPanel li').length===3,
   'Finish a hand with two opponents');
 hit('again');expect(state().round===2&&state().phase==='bid'&&state().turn===1&&!state().played,'New deal with rotating first bidder');
 if(touchUI)hit('exit');else tap('Escape');
 hit('leave');Landlord.step(10);draw();
 expect(!gate&&!paused&&!state()&&!$('ddRoom')&&!document.body.classList.contains('playingTiles'),'Release HUD and stop bot turns');
 expect(Mahjong.money(guard)===bank&&guard.mahjong===before&&!table.dead,'No changes to wallet, furniture or inventory');
 return {winner:result.winner,played:result.played,hands}
}
function checkTeaHouse(ops){
 const {draw,expect,tap,click,point}=ops;
 beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(12.25,true);
 // Twelve separate walks now take longer than the first automatic wave.
 guard.nextIn=120;
 const d=districts.find(d=>d.short==='浣溪茶府'),house=houses.find(b=>b.kind==='tea');
 expect(d&&house&&house.levels===1&&districts.filter(d=>d.short==='浣溪茶府').length===1,'Single tea house marker and ground floor');
 warpDistrict(d.id);stepGame(.14);
 const facade=house.all.find(o=>o.draw.some(r=>r.t===608));
 expect(facade&&facade.y+facade.h/2<house.H&&facade.z<house.z-5.4&&!occupiedRoom(player),'Sign on ground floor frontage');
 const original=guard.mahjong;
 const tables=Angling.tables.filter(t=>t.houseTable&&t.b===house);
 const cards=tables.find(t=>t.cards),tiles=tables.find(t=>t.mahjong);
 const stools=house.all.filter(o=>o.type==='chair'&&o.fixture&&!o.dead);
 expect(tables.length===8&&tables.filter(t=>t.cards).length===4&&tables.filter(t=>t.mahjong).length===4,'Both tea halls fully furnished');
 expect(stools.length===32,'Four stools for every table');
 for(const t of tables){
   expect(t.fixture&&t.solid&&t.draw.length===14&&(t.cards?t.x<house.x:t.x>house.x),'Table geometry and game type');
   const nearby=stools.filter(o=>hypot(o.x-t.x,o.z-t.z)<1.13);
   expect(nearby.length===4&&[0,1,2,3].every(j=>nearby.some(o=>hypot(o.x-t.x-cos(j*HPI)*.978,o.z-t.z-sin(j*HPI)*.978)<.02&&o.solid)),'Stool at every side');
   expect(tables.every(o=>o===t||hypot(o.x-t.x,o.z-t.z)>3.4),'Space between tables')
 }
 const walk=(t,a)=>{
   if(a!=null)player.a=a;
   pressed.add('ShiftLeft');pressed.add('KeyW');stepGame(t);pressed.delete('KeyW');pressed.delete('ShiftLeft');stepGame(.22)
 };
 // Reach each of the eight tables on foot through the common aisle, including
 // both window columns. Enter the real game on that particular table.
 const centerZ=(min(...tables.map(t=>t.z))+max(...tables.map(t=>t.z)))/2;
 for(const t of tables){
   warpDistrict(d.id);stepGame(.14);
   walk((centerZ-player.z)/footPace(true),PI);
   walk(abs(t.x-player.x)/footPace(true),t.x<player.x?-HPI:HPI);
   expect(hypot(player.x-t.x,player.z-centerZ)<.12,'Blocked aisle to '+[t.x,t.z]+' at '+[player.x,player.z]);
   player.a=t.z>player.z?PI:0;
   openTeaTable(t,ops);
   if(t.cards){
     expect(gate==='landlord'&&Landlord.state()?.phase==='bid','Open card room');
     tap('Digit3');expect(Landlord.state().owner===0,'Bid at selected table');
     tap('Escape');click(point(document.querySelector('[data-dd="leave"]')).el)
   }else{
     expect(gate==='mahjong','Open Mahjong seat');
     tap('KeyE');Mahjong.step(1.8);
     expect(Mahjong.playing(t)&&Mahjong.state()?.stage==='swap','Start game at chosen table');
     tap('Escape');
     for(const k of ['settle','leave'])click(point(document.querySelector('[data-ma="'+k+'"]')).el)
   }
   expect(!gate&&!paused&&!t.dead&&guard.mahjong===original,'Return to furnished room')
 }
 // In the centre of a four-table group the two in front are both within
 // interaction range. Turning in place must change the focus.
 for(const side of [-1,1]){
   const pair=tables.filter(t=>Math.sign(t.x-house.x)===side&&t.z<centerZ);
   warpDistrict(d.id);stepGame(.14);
   walk((centerZ-player.z)/footPace(true),PI);
   walk(abs((pair[0].x+pair[1].x)/2-player.x)/footPace(true),side*HPI);
   for(const t of pair){
     player.a=atan2(t.x-player.x,player.z-t.z);draw();
     expect(nearestStop()?.o===t,'A nearer neighbour must not steal focus from the facing table')
   }
 }
 warpDistrict(d.id);stepGame(.14);
 walk((centerZ-player.z)/footPace(true),PI);expect(occupiedRoom(player)?.b===house&&abs(player.y-.122)<.018,'Walk through actual open doorway');
 walk(abs(tiles.x-player.x)/footPace(true),HPI);player.a=atan2(tiles.x-player.x,player.z-tiles.z);expect(nearestStop()?.o===tiles,'Left seat '+[player.x,player.y,player.z,nearestStop()?.title]);
 const m=k=>click(point(document.querySelector('[data-ma="'+k+'"]')).el);
 openTeaTable(tiles,ops);tap('KeyR');
 expect(gate==='mahjong'&&!document.querySelector('[data-ma="retrieve"]')&&guard.mahjong===original,'Cannot pocket shop table');
 m('go');Mahjong.step(2.3);
 expect(Mahjong.info().tiles===108&&Mahjong.info().actors===4&&Mahjong.state().stage==='swap','Tea room 3D Mahjong');
 m('exit');m('settle');expect(Mahjong.state().paid,'Settle');
 m('leave');expect(!gate&&!paused&&!tiles.dead&&guard.mahjong===original,'Restore tea house after playing');
 warpDistrict(d.id);stepGame(.14);walk((centerZ-player.z)/footPace(true),PI);walk(abs(cards.x-player.x)/footPace(true),-HPI);player.a=atan2(cards.x-player.x,player.z-cards.z);
 expect(nearestStop()?.o===cards,'Right seat');
 const summary=checkCardTable(ops);
 for(const o of [tiles,cards])Angling.retrieve({o});
 expect(guard.mahjong===original&&!tiles.dead&&!cards.dead,'Never retrieve house furniture');
 const p=scanRay(V(cards.x,cards.y+1,cards.z),V(0,-1,0),1.3,false,true);
 expect(p.o===cards,'Card table surface');
 strain(p.p,.11,5,true);draw();
 expect(cards.dead&&tables.every(t=>t===cards||!t.dead&&Angling.tables.includes(t))&&!Angling.tables.includes(cards)&&Angling.near()?.o!==cards&&guard.mahjong===original,'Only destroyed table goes out of service');
 return {pin:d.id+1,parts:house.all.length,tables:tables.length,stools:stools.length,tiles:108,...summary}
}
