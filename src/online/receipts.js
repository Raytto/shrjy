// Wallet changes are authoritative before this visual effect runs. Never
// calculate a reward from a client clock, click or animation callback.
const receipts=(()=>{
 const queue=[],acked=new Set();
 let flight=null,visible=null;
 function push(item){
   if(!item?.id||acked.has(item.id)||queue.some(q=>q.id===item.id))return;
   queue.push(item)
 }
 function reset(){
   queue.length=0;acked.clear();flight=visible=null;
   for(const coin of document.querySelectorAll('.streetCoin'))coin.remove()
 }
 function ack(item,origin){
   if(!item||acked.has(item.id))return;
   acked.add(item.id);if(acked.size>40)acked.delete(acked.values().next().value);
   const index=queue.findIndex(q=>q.id===item.id);if(index!==-1)queue.splice(index,1);
   if(item.solo)return;
   send({t:'received',id:item.id});
   if(item.amount>0&&origin){
     const r=origin.getBoundingClientRect();flight={x:r.left+r.width/2,y:r.top+r.height/2}
   }
 }
 function raceDone(){
   const q=queue.find(q=>q.kind==='race');if(q)ack(q,$('racePaid'))
 }
 function walletEffect(){
   const target=$('onWalletHud');if(!flight||target.hidden)return;
   const {x,y}=flight;flight=null;
   const r=target.getBoundingClientRect(),dx=r.left+r.width/2-x,dy=r.top+r.height/2-y;
   if(!target.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   for(let i=0;i<7;i++){
     const el=document.createElement('i');el.className='streetCoin';el.textContent='¥';el.setAttribute('aria-hidden','true');
     Object.assign(el.style,{left:(x-13)+'px',top:(y-13)+'px'});
     document.body.append(el);
     const move=el.animate([
       {transform:'scale(.5)',opacity:0},
       {transform:'translate('+(i-3)*16+'px,'+(-35+(i%3)*15)+'px)',opacity:1,offset:.21},
       {transform:'translate('+(dx*.47)+'px,'+(dy*.8)+'px) scale(.9)',opacity:1,offset:.65},
       {transform:'translate('+dx+'px,'+dy+'px) scale(.53)',opacity:.4}
     ],{duration:540,delay:i*32,easing:'cubic-bezier(.28,.11,.65,1)'});
     move.onfinish=move.oncancel=()=>el.remove()
   }
   target.animate([{transform:'scale(1)'},{transform:'scale(1.15)',background:'#815310'},{transform:'scale(1)'}],{duration:320,delay:490})
 }
 function tick(){
   const local=!me&&queue[0]?.solo;
   if(inArena||gate||race||Subway.active()||document.hidden)return;
   if(local?!soloUser()?.hp:!connected||!me?.hp||me.activity)return;
   if(!local)walletEffect();
   const q=queue[0];if(!q)return;
   visible=q;
   const quote=q.kind==='takeout'&&typeof CityLife!=='undefined'&&CityLife.dinerLine?.(q);
   const diner=quote?'<div class="receiptTitle" translate="no" style="color:#9ef0da">'+
     (window.parkLanguage.en?'Customer “'+esc(quote)+'”':'收餐人「'+esc(quote)+'」')+'</div>':'';
   const label=({courier:'跑腿完成',takeout:'外卖送达',driver:'乘客已送达',hunt:'悬赏完成',tiles:'牌局结束',race:'比赛完成'})[q.kind]||'任务完成';
   openSheet('receipt','<section class="streetReceipt" role="dialog" aria-labelledby="receiptTitle" aria-modal="true">'+
     '<header><i>✓</i><h2 id="receiptTitle">'+label+'</h2></header>'+
     '<div class="receiptTitle">'+esc(q.title)+'</div>'+diner+'<div class="receiptSummary">'+
     '<small>'+(q.amount<0?'本次支出':'本次收入')+'</small><strong id="receiptPaid">'+(q.amount<0?'−':'+')+money(abs(q.amount))+'</strong></div>'+
     '<div class="receiptRow"><span>本次用时</span><b>'+(q.kind==='race'?CupView.resultTime(q.elapsed/1000):StreetHud.clock(q.elapsed))+'</b></div>'+
     (q.fee?'<div class="receiptRow"><span>已付参赛费用</span><b>'+money(q.fee)+'</b></div>':'')+
     '<button type="button" id="receiptDone" class="uiAction">确定</button></section>');
   $('receiptDone').onclick=()=>{
     if(visible!==q||gate!=='receipt')return;
     ack(q,$('receiptPaid'));visible=null;resumeGame();
     if(quote)CityLife.dinerArrive?.(q)
   };
   $('receiptDone').focus({preventScroll:true});sfx('chime')
 }
 function rejoin(list){
   queue.length=0;
   for(const q of list||[])if(acked.has(q.id))send({t:'received',id:q.id});else push(q)
 }
 function clearSolo(){
   for(let i=queue.length-1;i>=0;i--)if(queue[i].solo)queue.splice(i,1);
   if(visible?.solo)visible=null
 }
 return {push,rejoin,tick,raceDone,reset,clearSolo}
})();
