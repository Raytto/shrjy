// Trying a cut on is local to this panel. Only a bag action changes the
// wear slots that other players see. Each purchase is for one colour.
const ClothesShop=(()=>{
 const {catalog}=OutfitData,tr=Pack.txt;
 const slots={head:['帽子','Hats'],body:['上衣','Tops'],legs:['裤子','Pants'],feet:['鞋子','Shoes']};
 const cuts={
   cap:['棒球帽','Ball cap'],bucket:['渔夫帽','Bucket hat'],
   stripe:['条纹短袖','Stripes'],flower:['芙蓉衫','Hibiscus'],coverall:['连体工装','Coveralls'],
   track:['运动裤','Track pants'],cargo:['工装裤','Cargos'],
   sneaker:['球鞋','Sneakers'],high:['高帮帆布鞋','High-tops'],
   schoolTop:[catalog.schoolTop.name,'Uniform'],schoolLegs:[catalog.schoolLegs.name,'Uniform']
 };
 const errors={
   cash:['余额不足','Not enough money'],full:['背包已满，先整理一下','Your bag is full'],
   far:['请先走到摊位前','Move closer to the stall'],closed:['摊主暂时不在','The stall is closed'],
   stock:['这个摊没卖这件','Not sold here'],busy:['稍等一下再买','Please wait a moment'],
   stale:['订单已更新，请核对背包','Order updated. Check your bag.'],
   offline:['连接恢复后再试','Try again once connected'],
   check:['请先核对背包和余额','Check your bag and balance first']
 };
 const account=()=>Online.me||Online.solo;
 const price=n=>Online.money(n);
 const current=()=>gate==='clothes'&&$('clothesShop')?.fitting;
 const lineSvg=d=>'<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"><path d="'+d+'"/></svg>';
 const arrow=lineSvg('M19 7 10 16 19 25');
 let pending=null;
 function receipt(m){
   const q=pending;
   if(!q||q.id!==m.id||q.order!==m.order||q.key!==m.key)return;
   pending=null;
   if(q.run!==guard)return;
   const f=current();
   if(f&&q.id===f.id)return f.result(q.key,m.reason);
   Online.notice(m.reason?tr(...errors[m.reason]):Pack.itemName(q.key)+tr('已放进背包',' added to bag'))
 }
 function open(stop){
   const u=account(),g=guard,id=stop.id;
   if(gate||!u?.hp||!g?.kit||Online.arena||vehicle||ClothesMarket.closest()?.id!==id)return;
   if(pending&&pending.run!==g)pending=null;
   const stock=Object.keys(catalog).filter(k=>catalog[k].cut&&(!catalog[k].school||id===0));
   const bySlot={},selected={},tried={};
   for(const slot in slots){
     const types=bySlot[slot]=Object.create(null);
     for(const key of stock){
       const item=catalog[key];
       if(item.slot===slot)(types[item.cut]??=[]).push(key)
     }
     selected[slot]=stock.find(k=>catalog[k].slot===slot&&catalog[k].school)||Object.values(types)[0][0]
   }
   let slot='body',turn=0,original=false,next=0,stamp='',lockedUntil=0,feedback='',success=false;
   const chosen=()=>selected[slot];
   const showPack=()=>!g.kit.items[chosen()]&&!Pack.roomFor(g)&&g.kit.items.trail&&g.kit.wear.bag!=='trail';
   const hanger=lineSvg('M12 9a4 4 0 1 1 4 4v2L3 23q-2 3 2 3h22q4 0 2-3l-13-8');
   openSheet('clothes','<section id="clothesShop" role="dialog" aria-labelledby="clothName" aria-modal="true" translate="no">'+
     '<header>'+hanger+'<h2 id="clothName">'+stop.title+'</h2><strong id="clothCash"></strong>'+
     '<button type="button" id="clothClose" aria-label="'+tr('离开衣摊','Leave stall')+'">'+lineSvg('M8 8 24 24M8 24 24 8')+'</button></header>'+
     '<div class="clothFit"><div class="clothMirror"><img draggable="false" id="clothModel" alt="'+tr('试穿效果','Outfit preview')+'">'+
       '<div class="clothTurn"><button id="clothLeft" aria-label="'+tr('向左转','Turn left')+'">'+arrow+'</button>'+
       '<button id="clothCompare"></button><button id="clothRight" aria-label="'+tr('向右转','Turn right')+'">'+arrow+'</button></div></div>'+
     '<div class="clothOptions"><div id="clothParts">'+Object.entries(slots).map(([k,v])=>
       '<button type="button" id="clothPart-'+k+'" data-part-slot="'+k+'">'+tr(...v)+'</button>').join('')+'</div>'+
       '<div id="clothCuts"></div><div class="clothItem"><span id="clothLabel"></span><small id="clothOwn"></small></div>'+
       '<div id="clothDyes"></div><output id="clothStatus" aria-live="polite"></output>'+
       '<div class="clothActions"><button type="button" class="uiAlt" id="clothBag">'+tr('打开背包','Open bag')+'</button>'+
       '<button type="button" class="uiAction" id="clothBuy"></button></div></div></div></section>');
   const root=$('clothesShop');
   function model(){
     const wear=original?g.kit.wear:{...g.kit.wear,...tried};
     $('clothModel').src=CharacterView.portrait(People.of(player,true,wear),false,turn*PI/4-.19);
     $('clothCompare').textContent=original?tr('继续试穿','Try on'):tr('看原装','Compare');
     $('clothCompare').setAttribute('aria-pressed',String(original))
   }
   function spin(n){turn=(turn+n+8)%8;model()}
   function render(){
     const key=chosen(),item=catalog[key],types=bySlot[slot],dyes=types[item.cut];
     const focus=root.contains(document.activeElement)?document.activeElement.id:'';
     for(const k in slots)$('clothPart-'+k).setAttribute('aria-pressed',String(k===slot));
     $('clothCuts').innerHTML=Object.entries(types).map(([cut,keys])=>{
       const on=cut===item.cut,color=catalog[on?key:keys[0]].color;
       return '<button id="clothCut-'+cut+'" data-cut="'+cut+'" aria-pressed="'+on+'">'+
         ItemArt.svg('wear'+cut,'clothGlyph',color)+'<span>'+tr(...cuts[cut])+'</span></button>'
     }).join('');
     $('clothLabel').textContent=Pack.itemName(key);
     $('clothDyes').innerHTML=item.school?'<span class="schoolTrim">'+tr('校门限定 · 蓝白配色','School gate exclusive · Blue and white')+'</span>':
       dyes.map(k=>'<button id="clothDye-'+k+'" data-dye="'+k+'" aria-label="'+Pack.itemName(k)+'" title="'+Pack.itemName(k)+
         '" style="--dye:'+catalog[k].color+'" aria-pressed="'+(k===key)+'"><i></i></button>').join('');
     // Trying on a pair of pants lifts the suit in the mirror only.
     if(slot==='legs'&&catalog[tried.body??g.kit.wear.body]?.suit)tried.body=null;
     tried[slot]=key;original=false;feedback='';success=false;
     model();refresh();
     if(focus)$(focus)?.focus({preventScroll:true})
   }
   function refresh(){
     const key=chosen(),item=catalog[key],count=g.kit.items[key]||0;
     const wait=pending?.run===g,covered=slot==='legs'&&catalog[g.kit.wear.body]?.suit;
     const active=g.kit.wear[slot]===key;
     const fail=Online.active&&!Online.connected?'offline':!Pack.roomFor(g)?'full':u.cash<item.price?'cash':'';
     $('clothCash').textContent=price(u.cash);
     $('clothOwn').textContent=[active?(covered?tr('套装内','Under suit'):tr('已穿上','Worn')):'',count?tr('背包 ×','Bag ×')+count:''].filter(Boolean).join(' · ');
     const note=$('clothStatus'),bigger=showPack();
     note.textContent=wait?tr('正在结账…','Paying…'):original?tr('当前是原装，继续试穿后再买。','Current outfit. Try on again to buy.'):bigger?tr('背包已满，穿上远行背包可以扩容。','Bag full. Equip your Trek pack for more room.'):feedback||(fail?tr(...errors[fail]):
       item.suit?tr('穿套装时锁定裤子栏，脱下后恢复。','Wearing a suit locks the pants slot.'):
       covered?tr('裤子可买入背包，脱下套装后再穿。','Buy now. Take off the suit to wear pants.'):
       tr('只买当前这件，放进背包后再穿。','Buy this item only. Equip it from your bag.'));
     note.className=wait||original?'':feedback?success?'good':'bad':fail?'bad':'';
     const buy=$('clothBuy');
     buy.disabled=!!(wait||original||fail||performance.now()<lockedUntil);
     buy.textContent=(count||active?tr('再买一件','Buy another'):tr('买入背包','Buy'))+' · '+price(item.price);
     $('clothBag').textContent=bigger?tr('找远行背包','Trek pack'):count?tr('去背包穿','Equip in bag'):tr('打开背包','Open bag')
   }
   function result(key,reason){
     success=!reason;
     if(success){lockedUntil=performance.now()+680;sfx('chime',.64)}
     feedback=reason?tr(...errors[reason]):tr('已入包 · ','In bag · ')+Pack.itemName(key);
     refresh()
   }
   function buy(){
     const key=chosen(),n=g.kit.items[key]||0;
     if($('clothBuy').disabled||pending||performance.now()<lockedUntil)return;
     if(guard!==g||u!==account()||!u.hp||vehicle||ClothesMarket.closest()?.id!==id)return result(key,'far');
     if(!Pack.canGain(g,'wear-'+key,false))return result(key,'full');
     if(!Online.active){
       const msg=Pack.shopSolo('clothes',key,id);
       return result(key,g.kit.items[key]===n+1?'':msg==='余额不足'?'cash':msg==='背包已满，先整理一下'?'full':'far')
     }
     const order=FieldNet.order;
     if(!Number.isSafeInteger(order)||!Online.connected||!Online.send({t:'field.buy',kind:'clothes',gun:key,id,order}))
       return result(key,'offline');
     pending={id,key,order,run:g,until:performance.now()+8000};refresh()
   }
   function update(){
     const t=performance.now();
     if(t<next)return;
     next=t+140;
     if(g!==guard||!u.hp||Online.arena||vehicle||stop.o.dead||!ClothesMarket.open(id)||blip(player,stop)>stop.reach+.32){
       closeSheet();return
     }
     if(pending&&(t>pending.until||pending.run!==g)){
       const q=pending;pending=null;
       if(q.run===g)result(q.key,'check')
     }
     const state=[g.kit.rev,u.cash,Online.connected,t<lockedUntil,!!pending,Pack.roomFor(g)].join('/');
     if(state!==stamp||lockedUntil&&t>=lockedUntil){
       if(t>=lockedUntil)lockedUntil=0;
       stamp=state;refresh()
     }
   }
   root.fitting={id,result,update,spin};
   root.onclick=e=>{
     const b=e.target.closest('button');
     if(!b||b.disabled||!root.isConnected||gate!=='clothes')return;
     if(b.id==='clothClose')return closeSheet();
     if(b.id==='clothBag')return openBag('wear-'+(showPack()?'trail':chosen()));
     if(b.id==='clothBuy')return buy();
     if(b.id==='clothLeft'||b.id==='clothRight')return spin(b.id==='clothRight'?1:-1);
     if(b.id==='clothCompare'){original=!original;model();refresh();return}
     if(b.dataset.partSlot)slot=b.dataset.partSlot;
     else if(b.dataset.cut&&catalog[chosen()].cut!==b.dataset.cut)selected[slot]=bySlot[slot][b.dataset.cut][0];
     else if(b.dataset.dye)selected[slot]=b.dataset.dye;
     render()
   };
   render();
   $('clothPart-body').focus({preventScroll:true})
 }
 function key(e,k){
   const root=$('clothesShop');
   if((k==='Enter'||k==='Space')&&e.target?.tagName==='BUTTON'&&root?.contains(e.target)&&!e.repeat)return true;
   e.preventDefault();
   if(k==='Tab'&&root){
     const buttons=[...root.querySelectorAll('button:enabled')],i=buttons.indexOf(document.activeElement);
     const j=i<0?(e.shiftKey?buttons.length-1:0):(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length;
     buttons[j]?.focus({preventScroll:true});
     return true
   }
   if(e.repeat)return true;
   if(k==='Escape'||k==='KeyH'||k==='KeyP')closeSheet();
   else if(k==='KeyI')$('clothBag').click();
   else if(k==='ArrowLeft'||k==='ArrowRight')current()?.spin(k==='ArrowLeft'?-1:1);
   return true
 }
 return {open,key,receipt,update:()=>current()?.update(),reset:()=>{pending=null}}
})();
