// A local street run has the same device, purse and venues. Never put a
// local identity into "me" or send single-player state to a street room.
const soloProfiles=new WeakMap();
let soloShown=null,localLook;
function restoreSoloLook(){
 if(localLook===undefined||!localLook&&window.parkDesktop?.appearance){
   const row=window.parkDesktop?.appearance||window.parkOnline?.soloLook?.();
   localLook=row&&WardrobeB.valid(row)?row:null
 }
 if(localLook)Object.assign(player,People.profile(localLook,2))
}
function editSoloLook(){
 const owner=soloUser();
 if(!owner?.hp||me||inArena||race||fitting)return;
 const tr=localName,run=guard;
 const original=WardrobeB.valid(player.character)?People.shape(player.character):WardrobeB.identity();
 authPage('<span translate="no">'+tr('定制形象','Customize look')+'</span>',
   '<div id="bMount"></div><button type="button" id="onGo" translate="no" class="onBtn primary">'+tr('换上这套','Wear this look')+'</button>');
 $('bMount').parentElement.classList.add('bRoom');
 const editor=mountCharacter($('bMount'),original,!!window.parkLanguage?.en);
 const state=fitting={editor,solo:true};
 const finish=save=>{
   if(fitting!==state)return;
   const row=save?editor.parts():null;
   endFitting();
   if(run!==guard||soloUser()!==owner||gate!=='auth')return;
   let persisted=false;
   if(save&&WardrobeB.valid(row)){
     localLook=row.slice();restoreSoloLook();
     if(window.parkDesktop)window.parkDesktop.appearance=localLook;
     persisted=window.parkOnline?.soloLook?.(localLook)===true
   }
   openMenu('main','solo-look');
   if(save){
     if(StreetStart.ready)display(.001);
     const covered=guard.kit?.wear?.head&&People.shape(row).hat>=4;
     const message=covered?tr('摘下头部装备即可显示动物头套','Remove your headgear to see the animal hood'):
       window.parkDesktop?tr('形象会随本局存档保存','Your look will be saved with this slot'):
       persisted?tr('单人形象已保存在此设备','Solo look saved on this device'):tr('已换装，本页有效','Look applied for this tab');
     tip(message)
   }
 };
 $('onGo').onclick=()=>finish(true);
 $('onBack').onclick=()=>finish(false)
}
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
 const note=window.parkDesktop?localName('余额和购入的装备随本局存档保存。','Your balance and gear are saved with this slot.'):
   (en?'Solo city · purchases last for this game only.':'单人爽打 · 余额及购买的物品留在本局。');
 phone('我的钱包','<div class="onCard"><div class="onRow"><b>游戏币余额</b><strong id="onWallet">'+money(u.cash)+'</strong></div></div><p class="onNote">'+note+'</p>'+
   u.book.map(([name,v])=>'<div class="onCard onRow"><b>'+esc(name)+'</b><strong>'+(v<0?'−':'+')+money(abs(v))+'</strong></div>').join(''))
}
function showSolo(u){
 if(u!==soloShown){
   if(!me){
     if(u)phoneFeedback.welcome('',true);
     else phoneFeedback.reset()
   }
   soloWorkReset();soloShown=u;document.body.classList.toggle('soloStreet',!!u);
   if(u){restoreSoloLook();initLip();localShots=[]}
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
