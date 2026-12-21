function maltPanel(s){
 const messages={
   funds:['余额不足，还要攒点零钱。','Not enough coins. Come back with ¥5.'],
   away:['请站到摊前再试。','Stand in front of the cart.'],
   damaged:['糖摊正在修理，稍后再来吧。','The cart is being repaired. Try again later.'],
   storage:['钱包暂时不可用，这次没扣款。','Wallet unavailable. No charge.'],
   offline:['连接断开，重连后可查订单。','Reconnect to check your order.'],
   slow:['稍等一下，再来选糖。','Try again in a moment.'],
   expired:['报价过期了，请重新选。','Please choose your candy again.'],
   timeout:['还没收到回执，查一下订单。','No reply yet. Check the order.']
 };
 openSheet('malt','<section id="maltPlay" role="dialog" aria-modal="true" translate="no" aria-label="'+name()+'">'+
   '<header><div class="maltTag"><strong id="maltName"></strong><span id="maltWallet"></span></div>'+
     '<button id="maltEat" type="button" hidden></button><button id="maltExit" type="button"></button></header>'+
   '<div id="maltStatus" role="status"></div>'+
   '<footer><div id="maltTip"></div><div class="maltRow">'+
     '<button id="maltRed" type="button"></button><button id="maltGreen" type="button"></button>'+
     '<button id="maltTwist" type="button"></button><button id="maltPull" type="button"></button>'+
     '<button id="maltAgain" type="button"></button>'+
   '</div></footer></section>');
 const ui=$('maltPlay'),eatBtn=$('maltEat'),exitBtn=$('maltExit'),hint=$('maltTip'),info=$('maltStatus');
 const red=$('maltRed'),green=$('maltGreen'),twist=$('maltTwist'),pull=$('maltPull'),retry=$('maltAgain');
 const wallet=$('maltWallet'),title=$('maltName');
 let last='',lastValue='';
 const pointers=new Map();
 function write(el,text){if(el.textContent!==text)el.textContent=text}
 function button(el,label,key){
   if(!el.childElementCount)el.append(document.createElement('span'),document.createElement('kbd'));
   write(el.firstElementChild,label);write(el.lastElementChild,key||'');el.lastElementChild.hidden=!key
 }
 const show=(el,on)=>{if(el.hidden===on)el.hidden=!on};
 function paint(){
   const q=s.q,choose=s.phase==='choose',play=s.phase==='mix';
   const focus=s.action,pad=!!padActive,small=!!touchUI&&!pad,en=window.parkLanguage.en;
   const stage=q.work<1.3?0:q.work<4.6?1:2;
   const cash=balance(),poor=cash<price;
   const value=s.paid?round(q.gap*100)+' cm · '+q.pulls+lang(' 次收团',q.pulls===1?' fold':' folds'):
     lang('余额 ','Balance ')+Online.money(cash);
   if(value!==lastValue){write(wallet,value);lastValue=value}
   const key=[s.phase,s.why,poor?cash:'',s.color,focus,pad,small,en,stage].join();
   if(key===last)return;
   last=key;
   ui.dataset.phase=s.phase;
   ui.setAttribute('aria-label',name());
   write(title,name());
   button(eatBtn,lang('吃掉','Eat'),pad?'A':small?'':'E');
   button(exitBtn,lang('离开','Leave'),pad?'B':small?'':'Esc');
   show(eatBtn,play);show(exitBtn,s.phase!=='eat');
   show(red,choose);show(green,choose);show(twist,play);show(pull,play);
   show(retry,s.phase==='error'&&s.why!=='funds'&&s.why!=='away');
   let status='',tip='';
   if(choose){
     const amount='  ¥'+price;
     button(red,lang('买红色糖','Buy red')+amount);
     button(green,lang('买绿色糖','Buy green')+amount);
     red.disabled=green.disabled=poor;
     red.classList.toggle('picked',!small&&s.color==='red'&&!poor);
     green.classList.toggle('picked',!small&&s.color==='green'&&!poor);
     tip=poor?lang('余额不足，还差 ','Short by ')+Online.money(price-cash):
       small?lang('选一盆，买一份','Pick a colour'):
       lang('选一盆，买一份','Pick a colour')+'  ·  ← →  '+(pad?'A':'Enter')
   }else if(play){
     button(twist,lang('搅一搅','Twist'),pad?'LT':small?'':lang('左键 / A','LMB / A'));
     button(pull,lang('拉一拉','Pull'),pad?'RT':small?'':lang('右键 / D','RMB / D'));
     twist.setAttribute('aria-pressed',String(focus==='twist'));
     pull.setAttribute('aria-pressed',String(focus==='pull'));
     tip=stage===0?lang('刚出盆有点黏，按住搅一搅','Sticky at first. Hold to twist.'):
       stage===1?lang('按住拉开，松手看糖丝下垂','Hold to pull. Release and watch it dip.'):
       lang('越搅越松，再拉一回！','Getting softer. Pull it again!')
   }else if(s.phase==='error'){
     status=lang(...(messages[s.why]||messages.expired));
     button(retry,lang('查看订单','Check order'),pad?'A':small?'':'Enter')
   }else if(s.phase!=='eat'){
     status=s.phase==='quote'?lang('正在看摊位…','Checking the cart…'):lang('老板正在取糖…','Scooping candy…')
   }
   write(info,status);show(info,!!status);write(hint,tip);show(hint,!!tip)
 }
 function drop(id){
   pointers.delete(id);
   if(ui.hasPointerCapture?.(id))try{ui.releasePointerCapture(id)}catch{}
 }
 function clear(){for(const id of [...pointers.keys()])drop(id)}
 function tab(reverse){
   const buttons=[red,green,twist,pull,eatBtn,retry,exitBtn].filter(el=>!el.hidden&&!el.disabled);
   const i=buttons.indexOf(document.activeElement),n=buttons.length;
   if(n)buttons[i<0?(reverse?n-1:0):(i+(reverse?-1:1)+n)%n].focus({preventScroll:true})
 }
 ui.oncontextmenu=e=>e.preventDefault();
 ui.onpointerdown=e=>{
   if(s.phase!=='mix'||pointers.has(e.pointerId)||e.button!==0&&e.button!==2||e.target.closest('header'))return;
   const button=e.target.closest('button');
   if(button&&button!==twist&&button!==pull)return;
   const right=e.button===2||(button?button===pull:e.pointerType==='touch'&&e.clientX>ui.getBoundingClientRect().width*.5);
   const op=right?'pull':'twist';
   e.preventDefault();pointers.set(e.pointerId,op);
   try{ui.setPointerCapture(e.pointerId)}catch{}
   press(op,'pointer-'+e.pointerId)
 };
 ui.onpointerup=e=>{
   if(!pointers.has(e.pointerId))return;
   const key='pointer-'+e.pointerId,held=s.hold===key;
   release(key);drop(e.pointerId);
   // A second thumb can take over and hand control back without forcing
   // the first finger to lift from the glass.
   if(held&&pointers.size){
     const [id,op]=[...pointers].at(-1);
     press(op,'pointer-'+id)
   }
 };
 ui.onpointercancel=ui.onlostpointercapture=e=>{
   if(pointers.has(e.pointerId))stop()
 };
 exitBtn.onclick=leave;eatBtn.onclick=eat;retry.onclick=()=>{retry.blur();choice()};
 red.onclick=()=>{red.blur();buy('red')};green.onclick=()=>{green.blur();buy('green')};
 for(const [el,op] of [[twist,'twist'],[pull,'pull']])el.onclick=e=>{
   if(e.detail===0){press(op,'button');release('button')}
 };
 return {paint,release:clear,tab}
}
