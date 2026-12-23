// Only an acknowledged server message can create a bubble. Neither draft
// nor speech is part of the account, save file, P2P motion or phone inbox.
const streetChat=(()=>{
 const live=new Map();
 let button,mask,form,field,count,submit,select,hadLock=false,composing=false;
 const words=[
   ['这里','Here'],['跟我走','Follow me'],['好的','OK'],['不','No'],['再见','Bye'],
   ['你好呀！','Hello!'],['等我一哈！','Wait for me!'],['上车，走起！','Hop in!'],
   ['一起钓鱼吗？','Go fishing?'],['来一圈？','Race me?'],['打麻将不？','Mahjong?'],
   ['我在这边！','Over here!'],['牛逼！','Awesome!'],['谢谢哈！','Thanks!'],['再来一把！','One more!']
 ];
 const faces=[
   ['笑','Smile','(＾▽＾)'],['哭','Cry','(╥﹏╥)'],['生气','Angry','(｡•̀︿•́｡)'],
   ['加油','Cheer','٩(ˊᗜˋ*)و'],['喜欢','Love','(♡˙︶˙♡)'],['比心','Heart','( ˘ ³˘)♥'],
   ['惊讶','Wow','Σ(°ロ°)'],['害羞','Shy','(〃ω〃)'],['赞','Nice','( •̀ᴗ•́ )و'],
   ['挥手','Wave','(＾◡＾)ノ'],['无奈','Shrug','╮(╯▽╰)╭'],['抱抱','Hug','(づ｡◕‿‿◕｡)づ']
 ];
 const lang=(zh,en)=>window.parkLanguage.en?en:zh;
 const writing=()=>!!mask&&!mask.hidden;
 function available(){
   return !!(me?.hp&&connected&&!inArena&&!gate&&!race&&!viewer&&!director&&
     !mutedUI&&!window.parkViewport?.blocked&&!CampusCS.active()&&!Subway.active()&&!me.activity&&!document.hidden)
 }
 function setView(){
   if(!writing())return;
   const v=window.visualViewport;
   if(!v)return;
   mask.style.top=v.offsetTop+'px';mask.style.left=v.offsetLeft+'px';
   mask.style.width=v.width+'px';mask.style.height=v.height+'px';
   mask.classList.toggle('low',v.height<225)
 }
 function refresh(){
   const n=Array.from(field.value).length;
   count.textContent=n+'/48';count.classList.toggle('over',n>48);
   submit.disabled=!field.value.trim()||n>48
 }
 function insert(text){
   const start=field.selectionStart??field.value.length,end=field.selectionEnd??start;
   const next=field.value.slice(0,start)+text+field.value.slice(end);
   if(Array.from(next).length>48){
     count.textContent=lang('字数已满','Too long');count.classList.add('over');return
   }
   field.setRangeText(text,start,end,'end');refresh();field.focus({preventScroll:true})
 }
 function choices(facial){
   for(const tab of form.querySelectorAll('[data-chat-tab]')){
     const face=tab.dataset.chatTab==='faces';
     tab.textContent=face?lang('颜文字','Faces'):lang('常用语','Phrases');
     tab.setAttribute('aria-pressed',String(facial===face))
   }
   select.replaceChildren();select.scrollTop=0;
   select.classList.toggle('faces',facial);
   for(const [zh,en,kaomoji] of facial?faces:words){
     const b=document.createElement('button'),label=lang(zh,en);b.type='button';
     b.textContent=kaomoji||label;b.setAttribute('aria-label',label);b.title=label;
     if(kaomoji){
       const hint=document.createElement('span');hint.textContent=label;b.append(hint)
     }
     b.onclick=()=>insert(kaomoji||label);select.append(b)
   }
 }
 function open(){
   if(!available()||writing())return;
   hadLock=mouseMode&&armed&&!touchUI&&!padActive;
   cancelInput();if(cursorPanel)hideCursorPanel();
   if(mouseMode&&!touchUI&&!padActive)leaveLook();
   button.setAttribute('aria-expanded','true');
   form.querySelector('strong').textContent=lang('附近聊天','Nearby chat');
   form.querySelector('small').textContent=lang('35 米内可见 · 保留 10 秒','Within 35 m · 10 s');
   form.querySelector('button[data-close]').ariaLabel=lang('关闭聊天','Close chat');
   field.placeholder=lang('想和附近的人说点啥？','Say something nearby…');
   field.setAttribute('aria-label',lang('聊天内容','Your message'));
   submit.textContent=lang('发送','Send');
   choices(false);
   field.value='';refresh();mask.hidden=false;setView();field.focus({preventScroll:true})
 }
 function close(restore=true){
   if(!writing())return;
   mask.hidden=true;button.setAttribute('aria-expanded','false');
   field.blur();field.value='';composing=false;cancelInput();
   Controller.requireNeutral();
   if(restore&&hadLock&&available())playMouse(true);
   hadLock=false
 }
 function post(){
   if(!writing()||composing)return;
   refresh();if(submit.disabled)return;
   const text=field.value.trim(),ok=available()&&send({t:'street.chat',text});
   close();
   if(!ok)notice(lang('连接中断，消息未发送','Disconnected. Message not sent.'))
 }
 function key(e){
   if(writing()){
     e.stopImmediatePropagation();
     if(!e.isComposing&&!composing&&e.keyCode!==229){
       if(e.code==='Escape'){e.preventDefault();close()}
       else if((e.code==='Enter'||e.code==='NumpadEnter')&&e.target===field){
         e.preventDefault();if(!e.repeat)post()
       }
     }
     return true
   }
   if((e.code!=='Enter'&&e.code!=='NumpadEnter')||e.repeat||e.isComposing||e.metaKey||e.altKey||e.ctrlKey||
      e.target?.matches?.('button,input,textarea,[contenteditable]')||!available())return false;
   e.preventDefault();e.stopImmediatePropagation();open();return true
 }
 function init(){
   button=document.createElement('button');button.id='streetChat';button.type='button';button.hidden=true;
   button.setAttribute('aria-controls','nearChatPanel');button.setAttribute('aria-expanded','false');
   button.setAttribute('aria-keyshortcuts','Enter');
   button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5Q3 3.5 6 3.5H18Q21 3.5 21 6.5V14Q21 17 18 17H11L5 21V17Q3 16.6 3 14Z"/><path d="M7.5 10.4h.1m4.35 0h.1m4.35 0h.1" stroke-width="2.8"/></svg>'+
     '<span></span><kbd aria-hidden="true"></kbd>';
   $('raidNav').insertBefore(button,$('camToggle'));button.onclick=open;
   mask=document.createElement('div');mask.id='nearChat';mask.hidden=true;mask.translate=false;
   mask.innerHTML='<section id="nearChatPanel" role="dialog" aria-modal="true" aria-labelledby="chatTitle">'+
     '<header><strong id="chatTitle"></strong><small></small><button type="button" data-close>×</button></header>'+
     '<div id="chatChoices"><button type="button" data-chat-tab="words"></button><button type="button" data-chat-tab="faces"></button></div>'+
     '<div id="chatPhrases"></div><div class="chatWrite"><label><input id="chatText" type="text" maxlength="96" enterkeyhint="send" autocomplete="off"><i></i></label><button id="chatSend" type="button"></button></div></section>';
   $('onLayer').append(mask);
   form=$('nearChatPanel');field=$('chatText');count=form.querySelector('i');
   submit=$('chatSend');select=$('chatPhrases');
   for(const tab of form.querySelectorAll('[data-chat-tab]'))tab.onclick=()=>choices(tab.dataset.chatTab==='faces');
   // Keep the caret and on-screen keyboard when a quick phrase is tapped.
   form.addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
   mask.addEventListener('click',e=>{if(e.target===mask||e.target.closest('button[data-close]'))close()});
   for(const name of ['pointerdown','pointerup','touchstart','touchend','wheel','mousedown','mouseup'])
     mask.addEventListener(name,e=>e.stopPropagation());
   submit.onclick=post;
   field.addEventListener('input',refresh);
   field.addEventListener('compositionstart',()=>{composing=true});
   field.addEventListener('compositionend',()=>{composing=false;refresh()});
   for(const name of ['resize','scroll'])window.visualViewport?.addEventListener(name,setView);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)close(false)});
   window.addEventListener('park-viewport',()=>{if(window.parkViewport?.blocked)close(false)})
 }
 function drop(id){
   const line=live.get(id);
   line?.previous?.el.remove();line?.el.remove();live.delete(id)
 }
 function expirePrevious(line,now){
   const prev=line?.previous;
   if(prev&&prev.until<=now){prev.el.remove();line.previous=null}
 }
 function reset(){
   close(false);if(button)button.hidden=true;
   for(const id of live.keys())drop(id)
 }
 function receive(m){
   if(m.t==='street.chat.error'){
     const pair={
       rate:['发得太快了，稍等一下。','Please slow down a bit.'],
       away:['回到街区后再聊吧。','Chat is available in the street.'],
       empty:['请先输入文字。','Enter a message first.'],
       long:['最多 48 个字。','Use up to 48 characters.'],
       blocked:['这句话未发送，请换个说法。','Not sent. Try rephrasing.']
     }[m.reason]||['消息未发送。','Message not sent.'];
     notice(lang(...pair));return
   }
   const self=m.id===me.id;
   const now=netNow();
   if(!self&&!peers.has(m.id)||!Number.isFinite(m.until)||m.until<=now)return;
   let prev=live.get(m.id);
   if(prev&&prev.until>=m.until)return;
   if(prev?.until<=now){drop(m.id);prev=null}
   if(prev){
     prev.previous?.el.remove();prev.previous=null;
     prev.el.dataset.earlier='';prev.el.setAttribute('aria-hidden','true');
     prev.el.style.top=prev.el.style.left='0px'
   }
   const el=document.createElement('div');
   el.className='chatBalloon';el.hidden=true;el.translate=false;el.dir='auto';
   el.textContent=m.text;el.dataset.side=self?'self':'peer';
   el.setAttribute('role','status');$('onNames').append(el);
   live.set(m.id,{el,until:m.until,previous:prev,at:now,
     reduce:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches})
 }
 function tick(){
   const show=available();
   if(button&&button.hidden===show)button.hidden=!show;
   const en=window.parkLanguage.en;
   if(button&&show&&button.dataset.lang!==(en?'en':'zh')){
     button.dataset.lang=en?'en':'zh';
     button.translate=false;button.querySelector('span').textContent=lang('说话','Talk');
     button.querySelector('kbd').textContent=lang('回车','Enter');
     button.title=lang('回车说话 · 附近聊天','Talk nearby · Enter');button.ariaLabel=button.title
   }
   if(!show&&writing())close(false);
   if(!live.size)return;
   const now=netNow();
   for(const [id,line] of live){
     if(line.until<=now||!show&&CampusCS.active())drop(id);
     else expirePrevious(line,now)
   }
 }
 function measureLine(line){
   if(!line.w||line.vw!==innerWidth||line.vh!==innerHeight){
     line.vw=innerWidth;line.vh=innerHeight;
     line.w=line.el.offsetWidth;line.h=line.el.offsetHeight
   }
 }
 function paint(labels,placed){
   if(!live.size)return;
   const now=netNow();
   for(const [id,line] of live){
     const el=line.el,self=id===me.id;
     if(line.until<=now){drop(id);continue}
     expirePrevious(line,now);
     const prev=line.previous;
     const actor=vehicle||player,who=self?me:peers.get(id),person=labels.find(a=>a.speaker===id&&!a.el.hidden);
     const pov=self&&!person;
     if(!who?.hp||who.offline||!self&&(who.activity||hypot(who.x-actor.x,who.y-actor.y,who.z-actor.z)>35.5)){
       el.hidden=true;if(prev)prev.el.hidden=true;continue
     }
     el.hidden=false;
     // Read the wrapped size just once per message and viewport. Never measure
     // the transforms of player or NPC labels during a busy frame.
     measureLine(line);
     if(prev){prev.el.hidden=false;measureLine(prev)}
     let stack=prev&&prev.h+line.h+14<innerHeight*.55;
     let width=ceil(max(line.w,stack?prev.w:0)*.5)+3,h=line.h+7+(stack?prev.h+7:0);
     const origin=person?.x??innerWidth*.5;
     let x=round(clamp(origin,width+5,innerWidth-width-5));
     let y=pov?max(h+15,round(innerHeight*.25)):person?person.y-person.h-7:0;
     const free=()=>!placed.some(p=>abs(p.x-x)<p.width+width&&p.y>y-h&&y+5>p.y-p.h);
     // Names only exist inside the camera frustum. Reuse the pedestrian
     // projection, safe areas and arrow when the speaker goes off screen.
     if(!person&&!pov){
       const state=line.pin??={};
       CityLife.pinSpeech(el,who,state);
       x=round(clamp(state.x,width+5,innerWidth-width-5));
       y=round(clamp(state.y+line.h*.5,h+6,innerHeight-10));
       const y0=y,x0=x,side=state.edge==='left'||state.edge==='right';
       for(let i=1;i<=8&&!free();i++){
         const step=(i%2?1:-1)*ceil(i/2);
         if(side)y=clamp(y0+step*(h+6),h+10,innerHeight-16);
         else x=clamp(x0+step*(width*2+5),width+8,innerWidth-width-8)
       }
     }else{
       if(line.pin){line.pin=null;delete el.dataset.edge;el.style.left=el.style.top='0px'}
       for(let i=0;i<3&&!free()&&y>2*h+8;i++)y-=h+2;
     }
     // If two long messages cannot fit, the new one retains its own space.
     if(stack&&(y<h+3||!free())){
       stack=false;width=ceil(line.w*.5)+3;h=line.h+7
     }
     if(prev)prev.el.hidden=!stack;
     if(y<h+3||!free()){el.hidden=true;continue}
     placed.push({x,y,width,h});
     if(stack){
       const t=line.reduce?1:clamp((now-line.at)/240,0,1);
       const lift=round((line.h+7)*(1-(1-t)**3));
       const style=prev.el.style;
       style.transform='translate('+x+'px,'+(y-lift)+'px) translate(-50%,-100%)';
       style.opacity=String(clamp((prev.until-now)/320,0,1)*.96)
     }
     const tail=clamp(origin-x,10-line.w*.5,line.w*.5-10)+'px';
     if(line.tail!==tail){el.style.setProperty('--tail',tail);line.tail=tail}
     const at='translate('+(line.pin?x-round(line.pin.x):x)+'px,'+(line.pin?y-round(line.pin.y):y)+'px) translate(-50%,-100%)';
     if(el.style.transform!==at)el.style.transform=at;
     const opacity=String(round(10*clamp((line.until-now)/320,0,1))/10);
     if(el.style.opacity!==opacity)el.style.opacity=opacity
   }
 }
 return {init,tick,key,receive,drop,reset,paint,writing,cancel:close}
})();
