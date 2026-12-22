 let title='',phoneWatch,drawer='',backHome=null,toastClock=0,previousTip=null,parked=null;
 const history=[];
 const closeHint=()=>padActive?'Menu 关闭':touchUI?'向下收起':'P 关闭';
 const phoneHint=()=>padActive?'方向键 ←':touchUI?'右下角手机':'P';
 const openHint=()=>padActive?'按 ← 打开手机':touchUI?'轻点右下角手机':'按 P 掏出手机';
 const phoneTime=()=>{
   const m=Math.floor(inGameTime()*60+1e-9)%1440;
   return String(floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
 };
 function deviceBar(peek=false){
   const n=unreadCount(),tag=peek?'span':'button';
   return '<span class="ds-island"><b data-ios-time>'+phoneTime()+'</b><'+tag+' class="ios-notch" aria-label="未读信息" '+(peek?'':'type="button" id="onNotch"')+'>'+
    '<span class="ios-count"'+(n?'':' hidden')+'><svg viewBox="0 0 22 20"><path d="M11 1q10 0 10 8t-10 8l-4-.4-5 2 1.4-4Q1 13 1 9q0-8 10-8Z"/></svg><span data-unread>'+n+'</span></span></'+tag+'>'+
    '<span class="ios-sys" aria-label="蜂窝网络，Wi-Fi，电量 86%"><svg viewBox="0 0 44 16" fill="currentColor" aria-hidden="true"><rect width="3.6" height="5" x="0" y="10" rx="1"/><rect width="3.6" height="8" x="5" y="7" rx="1"/><rect width="3.6" height="11" x="10" y="4" rx="1"/><rect width="3.6" height="14" x="15" y="1" rx="1"/><path d="M23 5Q33-3 43 5L41 7Q33 1 25 7ZM26 9Q33 3 40 9L38 11Q33 7 28 11ZM29.5 12Q33 9 36.5 12L33 16Z"/></svg><span class="ios-volt">86</span></span></span>'
 }
 function initLip(){
   $('onMobile').innerHTML=deviceBar(true)+'<span class="ios-grip" id="onPhoneHint"></span>';
   updateLip(true)
 }
 function updateLip(force=false){
   const el=$('onMobile');
   if(!el||inArena||(!force&&el.hidden&&gate!=='phone'))return;
   const time=phoneTime(),n=unreadCount(),mode=padActive?'pad':touchUI?'touch':'key';
   const state=time+'-'+n+'-'+mode+'-'+window.parkLanguage.en;
   if(!force&&state===el.dataset.minute)return;
   el.dataset.minute=state;
   for(const bar of [el,$('sheet').querySelector('.onPhone')]){
     if(!bar)continue;
     change(bar.querySelector('[data-ios-time]'),time);
     for(const node of bar.querySelectorAll('[data-unread]')){
       change(node,String(n));node.hidden=!n;
       if(node.parentElement.classList.contains('ios-count'))node.parentElement.hidden=!n
     }
   }
   const btn=$('onPhoneHint');
   if(btn&&btn.dataset.mode!==mode+'-'+window.parkLanguage.en){
     btn.dataset.mode=mode+'-'+window.parkLanguage.en;
     btn.translate=false;
     btn.innerHTML=window.parkLanguage.en?
      padActive?'<kbd id="onPhoneKey">←</kbd> Phone':touchUI?'Tap for phone':'<kbd id="onPhoneKey">P</kbd> Phone':padActive?'按 <kbd id="onPhoneKey">←</kbd> 掏出手机':touchUI?'轻点掏出手机':'按 <kbd id="onPhoneKey">P</kbd> 掏出手机'
   }
 }
 function liftPhone(el,out=false){
   if(!el?.animate||el.classList.contains('raceSignup')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   // Reverse a partially raised phone from its current transform without
   // using its scaled size as a new layout viewport.
   const opening=out&&el.getAnimations().find(a=>a.effect.getTiming().duration===390);
   const full={transform:opening?getComputedStyle(el).transform:'none'};
   if(opening)opening.cancel();
   const r=el.getBoundingClientRect();
   if(!r.width||!r.height)return;
   const pos=parked&&parked.viewport===innerWidth&&parked.rect.width?parked.rect:null;
   const scale=pos?min(1,pos.width/r.width):.75;
   const dx=pos?pos.left+pos.width/2-r.left-r.width/2:0;
   const dy=innerHeight-r.top-(pos?min(50,pos.height-5):38);
   const small={transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'};
   const item=out?exitPhone(el,r):el;
   if(!item)return;
   item.style.transformOrigin='50% 0';
   const frames=out?[full,small]:[small,full];
   const timing={duration:out?320:390,easing:out?'cubic-bezier(.55,.05,.57,1)':'cubic-bezier(.16,.86,.28,1)'};
   const anim=item.animate(frames,timing);
   if(out)anim.onfinish=anim.oncancel=()=>settlePhone(item)
 }
 function phoneMarkup(title,main,body){
   return '<section class="onPhone'+(main?' ds-desktop':'')+'" role="dialog" aria-label="'+esc(title)+'">'+
    (main?'<div class="ds-wallpaper" aria-hidden="true">'+wallpaper+'</div>':'')+deviceBar()+
    '<header'+(main?' hidden':'')+'><button type="button" id="onHome" aria-label="返回">'+pauseIcon('back')+'</button><strong>'+esc(title)+'</strong><button type="button" id="onHang" aria-label="关闭手机">×</button></header><div id="onContent">'+body+'</div>'+
    '<footer'+(main?' hidden':'')+'><span>成都</span><span><span id="onPing">'+(me?round(ping)+' ms':window.parkLanguage.en?'Solo':'单人')+'</span>　<span id="onCloseHint">'+closeHint()+'</span></span></footer>'+
    '<button class="ios-homebar" type="button" aria-label="'+(main?'收起手机':'手机桌面')+'"></button><div id="onAlert" role="status" hidden></div></section>'+
    '<div class="ios-dismiss">'+(padActive?'按 Menu 或点击手机外收起':touchUI?'轻点手机外任意区域收起':'点击手机外任意区域收起　·　P')+'</div>'
 }
 function phone(page,body,back=null){
   if(!me&&!soloUser())return;
   cityMail.hide();
   const opening=gate!=='phone';
   if(opening)parked={viewport:innerWidth,rect:$('onMobile').getBoundingClientRect()};
   clearLoweringPhone();
   phoneRepaintUntil=performance.now()+450;
   if(gate==='phone')phoneLeaving();
   title=page;backHome=back;drawer='';
   const main=title==='天府通';
   for(const el of [...$('onToasts').children])if(el.dataset.kind==='guide')el.remove();
   previousTip=$('onToasts').lastElementChild;
   openSheet('phone',phoneMarkup(title,main,body));
   const panel=$('onContent').parentElement;
   $('onHome').onclick=()=>backHome?backHome():home();$('onHang').onclick=close;
   panel.querySelector('.ios-homebar').onclick=main?close:home;
   $('onNotch').onclick=()=>messages();
   if(!phoneWatch){
     phoneWatch=new MutationObserver(phoneNotice);
     phoneWatch.observe($('onLink'),{attributes:true,attributeFilter:['hidden'],childList:true});
     phoneWatch.observe($('onToasts'),{childList:true});
     const sheet=$('sheet');
     let start=null,moved=false;
     sheet.addEventListener('pointerdown',e=>{
       if(gate!=='phone')return;
       moved=e.target!==sheet||!e.isPrimary||e.button!==0;
       start=moved?null:{x:e.clientX,y:e.clientY,id:e.pointerId}
     },true);
     const track=e=>{
       if(start&&e.pointerId===start.id&&hypot(e.clientX-start.x,e.clientY-start.y)>7)moved=true
     };
     sheet.addEventListener('pointermove',track,true);
     sheet.addEventListener('pointerup',track,true);
     sheet.addEventListener('pointercancel',()=>{moved=true;start=null},true);
     sheet.addEventListener('click',e=>{
       if(gate!=='phone'||e.target!==sheet)return;
       e.preventDefault();e.stopPropagation();
       if(!moved&&(start||!e.detail))close();
       start=null;moved=false
     })
   }
   if(opening)liftPhone(panel);
   $('onMobile').hidden=true;
   phoneNotice();updateLip(true);
   return $('onContent')
 }
 function phoneLeaving(){
   disposePages?.();disposePages=null;
   if(typeof PhoneTower!=='undefined')PhoneTower.leave();
   clearTimeout(toastClock);endLens();leaveSales()
 }
 function close(){
   if(gate!=='phone')return;
   phoneLeaving();liftPhone($('onContent')?.parentElement,true);
   title=drawer='';backHome=null;pauseParent='';hudPause=false;resumeGame();presence()
 }
 function homeMarkup(u){
   return '<div class="ios-home">'+
    '<div class="ios-feed"><button class="ios-card" type="button" data-app="wallet" data-quick="wallet">'+avatar(u.avatar)+'<span><b translate="no">'+esc(u.name)+'</b><small>天府通 · 我的钱包</small></span><strong id="onWallet">'+money(u.cash)+'</strong></button>'+
    pageLayout(phoneShelf().grid)+'<div class="ios-extra">'+(me?FieldNet.summary().replaceAll('data-app=','data-quick='):'')+'</div></div>'+
    '<div class="ios-pages"></div><div class="ds-dock">'+phoneShelf().dock.map(k=>tile(k,true)).join('')+'</div></div>'
 }
 // Let the compositor rasterise the actual first desktop, wallpaper and
 // icon styles before controls are handed over. No input, live IDs, mail
 // reads or controller focus can escape this temporary shadow root.
 function previewPhone(){
   if(!me?.hp||me.activity||me.ride||!document.body.attachShadow)return;
   phoneExitStyle??=Array.from(document.querySelectorAll('style')).find(n=>n.textContent.includes('.onExitShell'));
   if(!phoneExitStyle)return;
   const item=document.createElement('div'),panel=document.createElement('div');
   item.inert=true;item.setAttribute('aria-hidden','true');
   item.style.cssText='position:fixed;inset:0;z-index:135;pointer-events:none';
   panel.id='sheet';panel.className='phone';
   panel.innerHTML=phoneMarkup('天府通',true,homeMarkup(me));
   item.attachShadow({mode:'closed'}).append(phoneExitStyle.cloneNode(true),panel);
   document.body.appendChild(item);
   return item
 }
 function home(){
   const u=me||soloUser();
   if(!u?.hp||gate==='mahjong'||race||!me&&(director||viewer||Subway.active()||RiverSport.active()||Takeover.active()))return;
   if(gate!=='phone')homePage=0;
   const content=phone('天府通',homeMarkup(u));
   pageControls(content);
   const balance=document.createElement('button');
   balance.id='onQuickCash';balance.type='button';balance.textContent=money(u.cash);balance.onclick=me?wallet:localWallet;
   content.parentElement.querySelector('.ds-island').append(balance);
   if(me)content.querySelector('.onApps').before($('onEmergency'));
   content.onclick=e=>{
     const el=e.target.closest('[data-app],[data-quick]'),k=el?.dataset.app||el?.dataset.quick;
     if(drawer&&!e.target.closest('.ios-folder-grid')){hideFolder();return}
     if(k)appClick(k)
   }
 }
 function hideFolder(){
   const cover=$('iosDrawer');if(!cover)return;
   cover.remove();$('onContent').firstElementChild.inert=false;
   const old=drawer;drawer='';$('onContent').querySelector('[data-app="'+old+'"]')?.focus({preventScroll:true})
 }
 function showFolder(k){
   const root=$('onContent');
   root.firstElementChild.inert=true;drawer=k;
   const box=document.createElement('div');box.id='iosDrawer';box.dataset.folder=k;
   box.innerHTML='<h3>'+apps[screens[k]][0]+'</h3><div class="ios-folder-grid">'+folderApps(k).map(a=>tile(a)).join('')+'</div><button type="button" class="ios-folder-back">轻点空白处返回桌面</button>';
   root.append(box);if(padActive)box.querySelector('button').focus({preventScroll:true})
 }
 function cakeShop(){
   const booth=phone('卖蛋烘糕','<div class="life-job cake-listing">'+face('cake')+
     '<small>街头小吃 · 自己当老板</small><b>今天，锅归你了。</b><strong>¥5 / 个</strong>'+
     '<p>等客人点单，倒蛋液，看火候。加好馅，用夹子合起来，递到手才收钱。</p></div>'+
     '<div class="onCard life-card"><button type="button" id="cakeStart" class="onBtn primary">在附近摆摊</button>'+
     '<small>不用交摊位费，没烤好可以重新做。</small></div>');
   booth.querySelector('#cakeStart').onclick=()=>{
     if(pendingLife||me&&!life.key)return phoneToast('正在同步，稍后再试');
     if(vehicle||player.stool||player.fly||player.swim||abs(player.y)>1.12||!player.ground||life.call||
        me?.activity||Subway.active()||race||shootout)return phoneToast('请在街边下车，结束通话和订单再摆摊');
     const site=CityLife.stallSite(player);
     if(!site)return phoneToast('这里摆不开，去街边空地试试');
     phoneLeaving();title=drawer='';backHome=null;pauseParent='';hudPause=false;
     CakeCart.open(site)
   }
 }
 function arrears(){
   const el=phone('电话','<div class="ios-arrears">'+face('dialer')+'<small>成都移动 · 个人号码</small><strong>您已欠费</strong><p>个人业务已暂停。<br>公司专线坚持认为你还可以上班。</p><button class="onBtn primary" id="onDebt">知道了</button></div>');
   el.querySelector('button').onclick=home
 }
 // Use the existing city map and route planner. The target is a snapshot,
 // so a moving friend or package will never reroute a paid ride.
 function locate(p,label){
   if(!p)return notice('街坊已经离开');
   const m=MapLanding.mark(p.x,p.z);
   if(!m)return notice('这里暂不支持路线规划');
   m.d.name=m.d.short=label;
   m.d.hint=m.d.blocked?'附近缺少通行位置，请选旁边的街口':label+' · 可标记路线或先看打车报价';
   openAtlas(m.d.id)
 }
 const change=(el,text)=>{if(el)UI.write(el,text)};
 function phoneToast(text,ms=2700){
   if(gate!=='phone'||!$('onAlert'))return;
   clearTimeout(toastClock);
   const el=$('onAlert');change(el,text);el.hidden=!text;
   if(text&&ms)toastClock=setTimeout(()=>{el.hidden=true;el.textContent=''},ms)
 }
 function phoneNotice(){
   if(gate!=='phone')return;
   const link=$('onLink'),last=$('onToasts').lastElementChild;
   if(!link.hidden)return phoneToast(link.textContent,0);
   if(last&&last!==previousTip)phoneToast(last.textContent);
   else if(UI.original($('onAlert'))?.includes('重新连接'))phoneToast('');
   previousTip=last
 }
 function phonePulse(){
   const key=$('onPhoneKey');
   if(key){
     key.hidden=touchUI&&!padActive;
     change(key,padActive?'←':'P')
   }
   if(gate==='auth'){
     change($('onWelcomeKeys'),openHint());return
   }
   if(gate!=='phone')return;
   const aid=$('onEmergency');
   if(aid){
     const hide=!FieldNet.emergency();
     if(aid.hidden!==hide)aid.hidden=hide
   }
   change($('onCloseHint'),closeHint());
   const ms=round(ping)+' ms';change($('onPing'),ms);
   if(title==='街坊')showRoutes()
 }
 function buddySlot(p){
   const el=document.createElement('section');
   el.className='onCard';el.dataset.peer=p.id;el.dataset.slot=p.slot;
   el.innerHTML='<div class="onRow onProfile onBuddy">'+avatar(p.avatar)+
     '<div><b translate="no">'+esc(p.name)+'</b><div class="onNote" data-place></div></div></div>'+
     '<div class="onGrid"><button type="button" data-near="'+esc(p.id)+'" class="onBtn">地图会合</button><button type="button" data-track="'+esc(p.id)+'" class="onBtn onTrack"></button></div>';
   return el
 }
 function showRoutes(){
   const list=$('onBuddies');
   if(!list)return;
   // Keep a selected button, the member's identity and scroll position
   // stable as distances update or a peer occupies a vacated slot.
   const rows=new Map();
   for(const view of [...list.children]){
     const p=peers.get(view.dataset.peer);
     if(!p||+view.dataset.slot!==p.slot)view.remove();
     else rows.set(p.id,view)
   }
   const alone=$('onAlone');if(alone.hidden!==!!peers.size)alone.hidden=!!peers.size;
   for(const p of peers.values()){
     let row=rows.get(p.id);
     if(!row){row=buddySlot(p);list.append(row)}
     const state=!p.hp?'等待救援':p.activity==='mahjong'?'打麻将':p.activity==='race'?'赛车中':p.activity==='queue'?'活动集合中':p.ride?'乘车中':p.phone?'在看手机':'在街上';
     change(row.querySelector('[data-place]'),placeName(p)+' · '+round(hypot(me.x-p.x,me.z-p.z))+' m · '+state);
     change(row.querySelector('[data-track]'),tracking===p.id?'取消标记':'标记方向')
   }
 }
 function friends(){
   const el=phone('街坊','<p class="onNote">会合标记当前位置，方向跟随本人。</p>'+
     '<div id="onBuddies"></div><div id="onAlone" class="onCard">暂时只有你。可以先接一单，或者和 AI 打一桌。</div>'+
     '<div class="onGrid"><button class="onBtn" data-club="race">车友会</button><button class="onBtn" data-club="mahjong">麻将约局</button></div>');
   showRoutes();
   el.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     if(b.dataset.club)return ActivityNet.open(b.dataset.club);
     const id=b.dataset.near||b.dataset.track;
     if(!id)return;
     const p=peers.get(id);
     if(!p){showRoutes();return notice('街坊已经离开')}
     if(b.dataset.near){tracking=id;return locate(p,'约定地点 · '+p.name)}
     tracking=tracking===id?'':id;close();
     notice(tracking?'已标记街坊方向 · 手机中可取消':'已取消标记')
   }
 }
 function wallet(){
   phone('我的钱包','<div class="onCard"><div class="onRow"><b>游戏币余额</b><strong id="onWallet">'+money(me.cash)+'</strong></div></div><p class="onNote">仅在 Online 游戏内使用。这里显示近 30 天内最新的 12 笔收支。</p>'+
    (history.map(([v,k,t])=>'<div class="onRow onCard"><span>'+esc(k)+(t?'<small class="onNote" style="display:block">'+new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+'</small>':'')+'</span><b style="color:'+(v>0?'#8bf3ca':'#ffb597')+'">'+(v>0?'+':'−')+money(abs(v))+'</b></div>').join('')||'<div class="onCard">还没有收支记录</div>'))
 }
 // Controller commands use the same priority as keyboard shortcuts.
 // A consumed command must never continue on to a free-mode handler.
 function padKey(code){
   // A gamepad command has no browser event to stop. Consume it even
   // when the editor would let a native key reach the IME.
   if(streetChat.writing()){
     if(code==='Escape')streetChat.cancel();
     return true
   }
   if(!soloUser()&&(!hosted||!me&&gate!=='auth'&&!guard?.awaitStart))return false;
   let used=false;
   captureKey({code,scenePad:true,target:canvas,preventDefault(){used=true},stopImmediatePropagation(){}});
   return used
 }
 function captureKey(e){
   if(typeof repeatUnlockEscape==='function'&&repeatUnlockEscape(e)){
     e.preventDefault();e.stopImmediatePropagation();return
   }
   if(streetChat.key(e)||e.isComposing||e.keyCode===229)return;
   const k=e.code,stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
   // The editor owns printable keys, including the phone shortcut P.
   if(gate==='phone'&&e.target?.id==='feedbackBody'&&k!=='Escape')return;
   // Login is shared. A key left to normal movement or furniture interaction
   // by the match must never be captured a second time by the street phone.
   if(inArena){if(Arena.key(e)){stop();return}if(gate!=='auth')return}
   if(gate==='auth'){
     if(e.isComposing)return;
     if(k==='Escape'){stop();if(!e.repeat)$('onBack')?.click();return}
     if(k==='Enter'&&e.target?.tagName!=='INPUT'&&e.target?.tagName!=='BUTTON'&&$('onGo')){stop();$('onGo').click()}
     return
   }
   if(e.metaKey||e.altKey||e.ctrlKey)return;
   if(!me&&gate!=='phone'){
     if(soloUser()&&!gate&&!paused&&!hudPause&&!race&&!director&&!viewer&&!shootout&&!guard.ended){
       if(k==='KeyK'&&MotorNet.key(e)){stop();return}
       if(k==='KeyP'&&!RiverSport.active()&&!Subway.active()&&!Takeover.active()){stop();if(!e.repeat)home();return}
     }
     if(guard?.awaitStart&&gate==='pause'&&['KeyI','Digit0','KeyM','KeyG','KeyU','F2','F4'].includes(k))stop();
     return
   }
   if(gate==='deskPC')return;
   if(gate==='receipt'){
     if(k!=='Tab')stop();
     if(!e.repeat&&['Enter','NumpadEnter','Space','Escape'].includes(k))$('receiptDone')?.click();
     return
   }
   if(me&&!me.hp&&k!=='Escape'&&k!=='KeyH'){stop();return}
   if(Subway.active())return;
   // The phone captures G/T before the walking controls see a keydown.
   // Let the same action that painted the current street prompt go first.
   if(me&&!e.scenePad&&typeof SceneKeys!=='undefined'&&SceneKeys.key(e)){stop();return}
   if(me&&(ActivityNet.key?.(e)||MotorNet.key?.(e))){stop();return}
   if(gate==='phone'){
     if(typeof PhoneTower!=='undefined'&&PhoneTower.key(e)){stop();return}
     if(me&&BoardNet.key(e))return;
     if(title==='天府通'&&homePager?.key(e)){stop();return}
     if(title==='游戏设置'){
       if(k==='KeyH'){stop();if(!e.repeat)(backHome||home)();return}
       if(k==='KeyO'||k==='KeyX'){
         stop();if(!e.repeat)$('phoneSettings')?.querySelector(k==='KeyO'?'[data-go=sound]':'[data-go=cam]')?.click();
         return
       }
     }
     if(k==='KeyP'||k==='Escape'||k==='KeyI'&&title==='装备商店'){
       stop();if(!e.repeat){if(k==='Escape'&&drawer)hideFolder();else if(k==='Escape'&&title!=='天府通')(backHome||home)();else close()}
     }
     return
   }
   if(gate&&gate!=='pause'||race?.online)return;
   if(['KeyP','KeyG','KeyU','KeyI','KeyY','Digit0'].includes(k)){
     stop();if(e.repeat)return;
     if(k==='KeyP')home();
     else if(k==='KeyI'||k==='Digit0'&&gate)openBag();
     else if(k==='Digit0')Pack.pick(9);
     else if(k==='KeyG'||k==='KeyY')MotorNet.open('garage');
     else ActivityNet.open('race');return
   }
   if(k==='KeyZ'){stop();return}
   if(['F2','F4','KeyB','KeyT','KeyN','KeyV','KeyJ'].includes(k)){
     stop();if(!e.repeat)notice(openHint()+'，可以叫车、接单或报名活动')
   }
 }
