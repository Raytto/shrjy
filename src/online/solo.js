// A local street run has the same device, purse and venues. Never put a
// local identity into "me" or send single-player state to a street room.
const soloProfiles=new WeakMap();
let soloShown=null;
function soloUser(){
 const g=guard;
 if(me||inArena||!g?.setting||g.awaitStart||g.ended||gate==='home')return null;
 let u=soloProfiles.get(g);
 if(!u){
   u={id:'solo',slot:0,avatar:2,name:'蓉城街坊',look:2,book:[],read:0,
     get hp(){return g.hp},get cash(){return Mahjong.money(g)},
     get x(){return player.x},get z(){return player.z}};
   soloProfiles.set(g,u)
 }
 return u
}
function spendSolo(cost,what=''){
 const u=soloUser();
 if(!u||!Number.isSafeInteger(cost)||cost>u.cash||!Number.isSafeInteger(u.cash-cost))return false;
 guard.teaChips=u.cash-cost;
 if(cost){
   u.book.unshift([what||'街区消费',-cost]);u.book.length=min(u.book.length,12)
 }
 return true
}
function localWallet(){
 const u=soloUser();
 if(!u)return;
 const en=window.parkLanguage.en;
 phone('我的钱包','<div class="onCard"><div class="onRow"><b>游戏币余额</b><strong id="onWallet">'+money(u.cash)+'</strong></div></div><p class="onNote">'+(en?'Solo city · purchases last for this game only.':'单人爽打 · 余额及购买的物品留在本局。')+'</p>'+
   u.book.map(([name,v])=>'<div class="onCard onRow"><b>'+esc(name)+'</b><strong>'+(v<0?'−':'+')+money(abs(v))+'</strong></div>').join(''))
}
function showSolo(u){
 if(u!==soloShown){
   soloWorkReset();soloShown=u;document.body.classList.toggle('soloStreet',!!u);
   if(u){initLip();localShots=[]}
   else if(!me)$('onMobile').hidden=true
 }
}
function soloTick(dt){
 const u=soloUser();showSolo(u);
 if(!u)return;
 MotorNet.tick(dt);soloWorkTick(u,dt);
 const hide=!!gate||!u.hp||!!race||mutedUI||!!viewer||!!director||!!shootout||Subway.active()||Takeover.active()||RiverSport.active();
 if($('onMobile').hidden!==hide)$('onMobile').hidden=hide;
 lifeTick()
}
function soloCommands(id){
 if(soloWork(id))return true;
 if(id==='wallet'){localWallet();return true}
 if(id==='kit'){FieldNet.open('kit');return true}
 if(id==='race'||id==='playRace'){
   if(playing(guard)||guard.phase==='loot')phoneToast('先完成本轮挑战并收下奖励');
   else {close();startRace()}
   return true
 }
 if(id==='mahjong'){openActivityMap('tiles');return true}
 return false
}
