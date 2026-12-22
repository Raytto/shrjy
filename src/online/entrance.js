 let authId=0,proof='',nextCodeAt=0,rememberHere=true,waiting=null;
 const backBtn='<button class="onBack" id="onBack" type="button">'+pauseIcon('back')+' 返回</button>';
 function menu(g,refresh=false){
   if(inArena&&me)return Arena.pause(refresh);
   const opt=(k,icon,name)=>'<button type="button" class="uiAlt" data-go="'+k+'">'+pauseIcon(icon)+name+'</button>';
   if(!me){
     if(refresh)return;
     return StreetStart.picker()
   }
   const top='<header class="pauseTop"><h2 id="pauseTitle">街区在线</h2><span translate="no">'+pauseIcon('pin')+esc(me.name)+'　'+money(me.cash)+'</span></header>';
   const play='<button type="button" class="uiAction" id="playNow" data-go="resume">'+pauseIcon('play')+(touchUI?'点击按钮返回世界':padActive?'返回街区':'点击鼠标返回街区')+'</button>';
   const info=g.lockRetry&&!touchUI&&!padActive?'尚未锁定鼠标，可重试或<button data-go="unlocked">不锁定鼠标继续</button>':'街区仍在运行，挂机 10 分钟或后台停留 2 分钟将离线。';
   const phoneLabel=touchUI&&!padActive?'手机':'手机 · '+phoneHint();
   if(refresh){
     // During pointerdown keep the button nodes alive through pointerup.
     const tip=$('sheet').querySelector('.lockTip'),phone=$('sheet').querySelector('[data-go=phone]');
     if(tip&&!g.lockRetry)UI.write(tip,info);
     if(phone)for(const node of phone.childNodes)if(node.nodeType===3)node.nodeValue=phoneLabel;
     return
   }
   return top+play+'<div class="lockTip">'+info+'</div><div class="pauseGrid streetExit">'+
    opt('phone','gamepad',phoneLabel)+opt('street-map','pin','成都地图')+
    opt('page-controls','controls',padActive?'手柄操作':touchUI?'触屏操作':'按键说明')+opt('page-settings','settings','游戏设置')+
    opt('contact','message','联系制作者')+
    '<button class="uiRisk" type="button" data-go="disconnect">'+pauseIcon('exit')+'退出到主界面</button></div>'
 }
 function chooser(confirmed=false){
   if(!hosted||me||guard.awaitStart)return;
   if(!confirmed)return openSheet('ask','<div class="window confirmBox"><h2>返回模式选择？</h2><p>本局单人爽打的场景变化和装备将重置，Online 存档会保留。</p><div class="otherModes"><button class="uiAction" data-go="page-main">继续本局</button><button class="uiAlt uiRisk" data-go="mode-confirm">返回模式选择</button></div></div>');
   rebuildLobby();
   StreetStart.cover('options');guard.awaitStart=true;openMenu()
 }
 function authPage(head,content){
   const id=++authId;
   openSheet('auth','<section class="onAuth" role="dialog" aria-labelledby="onTitle" aria-modal="true"><div class="onRow"><b class="onBrand">CHENGDU　/　ONLINE <i>Beta</i></b>'+backBtn+'</div><h2 id="onTitle">'+head+'</h2>'+content+'<div class="onAuthNote" id="onStatus" role="status"></div></section>');
   const fields=$('onFields')||$('onNick');
   if(fields)fields.after($('onStatus'));
   $('onBack').onclick=()=>{if(me)logout();else finish('')};
   return id
 }
 function status(s,bad=false){
   const target=$('onStatus');if(!target)return;
   target.textContent=s;target.classList.toggle('bad',bad);
   if(bad||$('onFields'))try{target.scrollIntoView({block:'nearest',behavior:'instant'})}catch{/* Optional on embedded browsers. */}
 }
 async function forgetLogin(){
   if(!me&&!locker)return;
   nextCodeAt=0;const who=me;
   const result=await window.parkOnline.request('forget',{});
   if(result.error)return notice('退出账号失败，请检查网络后重试');
   if(me===who){position(true);send({t:'quit'});finish('已退出账号，下次请重新验证手机')}
 }
 function leaveLine(){
   const q=waiting;if(!q)return;
   waiting=null;clearInterval(q.timer);clearTimeout(q.retry);
   const w=q.ws;if(!w)return;
   if(w.readyState===1)w.send('{"t":"quit"}');
   w.close(1000)
 }
 function linePulse(q){
   if(waiting!==q)return;
   const w=q.ws;if(!w)return;
   if(Date.now()-q.heard>10000){q.failed();return}
   if(w.readyState===1)w.send(JSON.stringify({t:'queue.pulse',hidden:document.hidden}))
 }
 function queueView(q,m){
   if(!$('onQueuePosition')){
     const en=!!window.parkLanguage?.en;
     authPage('正在排队进入',
       '<div class="onWait" role="status" aria-atomic="true" translate="no">'+
       '<span>'+(en?'Your position':'当前排在第')+' <b id="onQueuePosition"></b>'+(en?'':' 名')+'</span>'+
       '<span class="onLineSize" hidden>'+(en?'':'共 ')+'<strong id="onQueueSize"></strong> '+(en?'in line':'人排队')+'</span></div>'+
       '<p class="onNote">轮到你时会自动继续，等候期间无需发短信。请留在此页，返回将退出队列。</p>'+
       '<button id="onFree" type="button" class="onBtn">离开队列，进入单人爽打</button>');
     $('onTitle').closest('.onAuth').classList.add('onQueued');
     $('onFree').onclick=()=>{if(waiting===q){finish('');$('playNow')?.click()}}
   }
   // Older rooms only reported the number ahead. Never invent a total.
   const rank=m.position||m.ahead+1,size=$('onQueueSize');
   change($('onQueuePosition'),String(rank));
   size.parentElement.hidden=!(m.waiting>=rank);
   if(!size.parentElement.hidden)change(size,String(m.waiting));
   status(rank===1?'你是下一位':'按加入顺序放行')
 }
 function lineConnect(q){
   if(waiting!==q)return;
   let w;
   try{w=q.ws=window.parkOnline.socket(inArena)}
   catch{window.parkStep?.('connectFail');return finish('无法建立连接，请检查网络或换个浏览器重试')}
   q.heard=Date.now();
   const current=()=>waiting===q&&q.ws===w;
   w.onopen=()=>{if(current())w.send(JSON.stringify({t:'queue',key:q.key}))};
   w.onmessage=e=>{
     if(!current())return;
     const m=JSON.parse(e.data);q.heard=Date.now();
     if(m.t==='maintenance'){finish('');window.parkOnline.maintenance?.(m);return}
     if(m.t==='bye')return finish(m.why);
     if(m.t!=='queue')return;
     q.key=m.key;q.attempt=0;q.offer=m.ready?m:null;
     window.parkStep?.(m.ready?'admitted':'queued');
     if(!m.ready)return queueView(q,m);
     if(q.ticket)return enter(q.ticket);
     if(q.form){status('已恢复连接');return}
     if(q.checking){status('正在读取本机登录…');return}
     checkLogin(q)
   };
   w.onerror=()=>{};
   q.failed=w.onclose=()=>{
     if(!current())return;
     q.ws=q.offer=null;w.close();
     if(++q.attempt>5){window.parkStep?.('connectFail');return finish('连接失败，请稍后再试')}
     status(q.key?'网络波动，正在恢复连接…':'正在重新连接街区…');
     q.retry=setTimeout(()=>lineConnect(q),min(2400,q.attempt*480))
   }
 }
 function login(survival=false){
   if(!hosted||me||waiting||!guard?.awaitStart)return;
   inArena=survival===true;
   StreetStart.start(inArena?'arena':'online');
   $('onToasts').replaceChildren();
   StreetStart.onNetwork?.(0);
   authPage('进入蓉城','<div class="onNote">正在连接…</div>'+(inArena?'':StreetStart.entryProgress()));
   if(!inArena)StreetStart.report();
   const q=waiting={key:'',attempt:0};
   q.timer=setInterval(()=>linePulse(q),4500);
   lineConnect(q)
 }
 async function checkLogin(q){
   const link=q.ws;
   q.checking=true;
   const id=authPage('进入蓉城','<div class="onNote">正在读取本机登录…</div>'+(inArena?'':StreetStart.entryProgress()));
   if(!inArena)StreetStart.report();
   const saved=await window.parkOnline.request('recall',{line:q.key,...(inArena?{arena:1}:{})});
   if(id!==authId||waiting!==q)return;
   q.checking=false;
   if(saved.error){
     window.parkStep?.('recallFail');
     // Wait for a replacement offer before retrying a failed recall. Never
     // replay a successful ticket, a form submission or a pending request.
     if(!q.offer)return;
     if(q.ws!==link)return checkLogin(q);
     $('sheet').querySelector('.onNote').textContent='未能读取本机登录，请返回重试。';
     status(saved.error,true);return
   }
   if(saved.ticket){window.parkStep?.('recall');return enter(saved.ticket)}
   q.form=true;
   const current=authPage('手机号登录','<p class="onNote">请在 2 分钟内获取验证码</p>'+
     '<div id="onFields"><div><label for="onTel">中国大陆手机号</label><div class="onRow"><span class="onPrefix">+86</span><input type="tel" inputmode="numeric" id="onTel" maxlength="11" autocomplete="tel-national" placeholder="11 位手机号"></div></div>'+
     '<div><label for="onCode">短信验证码</label><div class="onRow"><input type="text" id="onCode" name="one-time-code" inputmode="numeric" autocomplete="one-time-code" autocapitalize="off" spellcheck="false" aria-describedby="onStatus" maxlength="6" placeholder="6 位验证码"><button id="onSend" class="onBtn">获取验证码</button></div></div></div>'+
     '<p class="onNote onPrivacy">手机号仅供阿里云验证、关联存档，不公开。</p>'+
     '<label class="onRemember"><input type="checkbox" id="onRemember" checked>在这台设备记住我，公用电脑请取消勾选</label><button id="onVerify" class="onBtn primary">验证并登录</button>');
   const tel=$('onTel'),code=$('onCode'),sms=$('onSend'),go=$('onVerify');
   let pending=false;
   // A password manager may have supplied a stale code. Never reselect it
   // or submit on autofill. Keep the phone, queue offer and SMS cooldown.
   function badCode(message){
     code.value='';code.setAttribute('aria-invalid','true');
     status(message,true);
     try{code.focus({preventScroll:true})}catch{/* Keep the inline error visible. */}
   }
   function clearCodeError(){
     if(!code.hasAttribute('aria-invalid'))return;
     code.removeAttribute('aria-invalid');
     if($('onStatus')?.classList.contains('bad'))status('')
   }
   code.oninput=clearCodeError;
   tel.oninput=()=>{code.value='';clearCodeError()};
   function update(){
     const left=ceil((nextCodeAt-Date.now())/1000);
     sms.disabled=pending||left>0;
     change(sms,left>0?left>3600?'稍后再试':left+' 秒后重发':'获取验证码');
     go.disabled=tel.disabled=code.disabled=$('onRemember').disabled=pending
   }
   function clock(){
     if(current!==authId||!sms.isConnected)return;
     update();setTimeout(clock,500)
   }
   clock();
   window.parkStep?.('phone');
   async function request(action){
     if(current!==authId||pending||action==='send'&&Date.now()<nextCodeAt)return;
     const phone=tel.value.trim(),num=code.value.trim();
     if(!/^1[3-9]\d{9}$/.test(phone)){window.parkStep?.('badPhone');status('请填写正确的 11 位手机号',true);tel.focus();return}
     if(action==='verify'&&!/^\d{6}$/.test(num)){
       window.parkStep?.('badCode');
       return badCode(num?'验证码有误，请重新输入短信中的 6 位数字':'请填写短信中的 6 位数字')
     }
     clearCodeError();
     pending=true;update();status(action==='send'?'正在发送…':'正在验证…');
     rememberHere=$('onRemember').checked;
     window.parkStep?.(action==='send'?'sendTry':'verifyTry');
     const v=await window.parkOnline.request(action,action==='send'?{phone,line:q.key,...(inArena?{arena:1}:{})}:{phone,code:num,remember:rememberHere});
     window.parkStep?.(action==='send'?(v.cooldown&&!v.error?'sent':'sendFail'):(v.ticket||v.proof?'verified':'verifyFail'));
     if(action==='send'&&(v.cooldown||v.retry))nextCodeAt=max(nextCodeAt,Date.now()+1000*(v.cooldown||min(120,v.retry)));
     if(current!==authId||waiting!==q||!code.isConnected)return;
     pending=false;update();
     if(v.error){
       if(action==='verify'){
         if(v.reason==='sms_wrong'||v.error==='验证码有误或已过期')return badCode('验证码有误，请重新输入');
         if(v.reason==='sms_format')return badCode('验证码有误，请重新输入短信中的 6 位数字');
         if(v.reason==='sms_required'||v.reason==='sms_invalid'||v.error==='请先获取新的短信验证码')return badCode(v.error)
       }
       status(v.error,true);
       return
     }
     if(action==='send'){code.focus();status('短信已发送，请在 '+ceil((v.valid||300)/60)+' 分钟内验证');return}
     tel.value=code.value='';
     if(v.proof){proof=v.proof;return register()}
     enter(v.ticket)
   }
   sms.onclick=()=>request('send');go.onclick=()=>request('verify');
   tel.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.repeat)sms.click()};code.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.repeat)go.click()};
   if(!touchUI)tel.focus({preventScroll:true})
 }
 function register(){
   window.parkStep?.('createForm');
   let choice=-1;
   const id=authPage('创建你的角色','<p class="onNote">'+(inArena?'选一个头像，再给自己取个街坊都记得住的名字。':'先选社交头像和用户名，下一步定制游戏形象。')+'</p><div class="onAvatars">'+names.map((s,i)=>'<button type="button" title="'+s+'" aria-label="'+s+'" aria-pressed="false" data-avatar="'+i+'">'+avatar(i)+'</button>').join('')+'</div>'+
    '<label for="onNick">用户名</label><input id="onNick" maxlength="12" placeholder="2 至 12 个字，支持中文" autocomplete="nickname">'+
    '<button class="onBtn primary" id="onCreate" type="button">'+(inArena?'创建角色并进入':'创建角色并定制形象')+'</button>');
   const nick=$('onNick'),ok=$('onCreate');
   for(const b of document.querySelectorAll('[data-avatar]'))b.onclick=()=>{
     choice=Number(b.dataset.avatar);
     for(const s of b.parentNode.children)s.setAttribute('aria-pressed',String(b===s));
     status(names[choice]+'　·　'+(choice+1)+' / 8')
   };
   nick.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)ok.click()};
   ok.onclick=async()=>{
     if(choice<0)return status('请先选择一个头像',true);
     if(nick.value.trim().length<2){nick.focus();return status('请输入至少两个字的用户名',true)}
     ok.disabled=true;status('正在创建角色…');
     window.parkStep?.('createTry');
     const v=await window.parkOnline.request('register',{proof,name:nick.value.trim(),avatar:choice,remember:rememberHere});
     window.parkStep?.(v.ticket?'registered':'createFail');
     if(id!==authId)return;
     ok.disabled=false;if(v.error)return status(v.error,true);
     proof='';enter(v.ticket)
   }
 }
 function enter(ticket){
   const q=waiting;if(!q)return;
   if(!q.offer||q.ws?.readyState!==1){q.ticket=ticket;status('正在恢复街区连接…');return}
   StreetStart.onNetwork?.(0);
   authPage(inArena?'吃鸡战场 · 单排':'正在进入街区',inArena?'<div class="onNote">读取个人战绩与上次装扮…</div>':StreetStart.entryProgress());
   if(!inArena)StreetStart.report();
   const w=q.ws;q.ws=null;leaveLine();
   connect(ticket,false,w)
 }
 function ready(){
   $('onCash').textContent=money(me.cash);
   initLip();
   if(!WardrobeB.valid(me.look))return fitting||editCharacter();
   const photo='<svg class="bAvatar" viewBox="0 0 116 116" aria-hidden="true"><image width="116" height="116" href="'+CharacterView.portrait(People.of(player,true,{}),true)+'"/></svg>';
   authPage('欢迎，<span translate="no">'+esc(me.name)+'</span>','<div class="onRow onProfile">'+photo+'<div><b>已连接</b><p class="onNote">'+money(me.cash)+'　·　上次位置自动保存</p></div></div>'+
    '<p class="onNote"><span id="onWelcomeKeys">'+openHint()+'</span>，在「找工作」里选「蓉城跑腿」接单赚钱，或约朋友赛车、打麻将。击退异兽后靠近光柱拾取装备。</p>'+
     '<p class="onNote">倒下后立即在最近医院恢复。枪保留，掉落四分之一现金及随机补给，15 分钟内所有人都能拾取。</p>'+
     '<button class="onBtn primary" id="onGo">进入街区</button>'+
     '<button class="onBtn" id="onEdit" translate="no">'+localName('调整形象','Edit look')+'</button>');
   $('onGo').onclick=goStreet;$('onEdit').onclick=editCharacter;
   window.parkStep?.('welcome');
   $('onGo').focus({preventScroll:true})
 }
