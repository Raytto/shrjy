 const names=['茶馆掌柜','锦江夜骑','蜀道车手','竹林巡游','银杏街坊','霓虹侠客','芙蓉访客','熊猫饲养员'];
 const colors=[0x079b82,0x4986ed,0xe46849,0x85b448,0xf5b52f,0x9262d8,0xf06e98,0x344957];
 const skins=[0xffc590,0xdba37a,0xffcc9b,0xe4ae82,0xf4c8a4,0x99654d,0xe7b284,0xffcea3];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const hexColor=v=>'#'+v.toString(16).padStart(6,'0');
 function avatar(i){
   const hat=i%4===0||i%4===3,shade=i%4===1,cap=hexColor(colors[i]),hair=i===4?'#965b26':'#292431';
   return '<svg aria-hidden="true" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="'+cap+'"/><circle cx="25" cy="17" r="36" fill="#fff" opacity=".16"/><path fill="'+hair+'" d="M12 22h40v'+(i%4===2?31:15)+'H12z"/><path fill="#eff8ff" d="M6 64a26 13 0 1 1 52 0"/><path fill="'+hexColor(skins[i])+'" d="M16 21h32v21l-6 6H22l-6-6Z"/><path d="M11 22v-5l7-7h25l9 7v8H32l-6-4-6 5h-9z" fill="'+hair+'"/>'+
     (hat?'<path d="M13 19v-6l5-6h24l7 7v5H13" fill="'+cap+'"/><path d="M11 18h44v5H11z" fill="#18314d"/><path d="M28 9h6v6h-6z" fill="white"/>':'')+
     (shade?'<path d="M14 28h36v5l-4 4H36l-3-6h-2l-3 6H18l-4-4Z" fill="#142838"/>':'<path fill="#182436" d="M22 29h4v5h-4zM38 29h4v5h-4z"/>')+
     '<path d="M28 40q4 3 8 0" stroke="#944831" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M18 53h8v11h-8zm20 0h8v11h-8z" fill="'+cap+'"/></svg>'
 }
 const hosted=!!window.parkOnline;
 const put=(id,t)=>{if($(id))$(id).textContent=t};
 function notice(t){
   const a=document.createElement('div');a.setAttribute('role','status');a.className='loadProfileNote';a.textContent=t;
   $('sheet').append(a);setTimeout(()=>a.remove(),2500)
 }
 // Keep existing matches and data intact while the beta is unlisted.
 const listArena=false;
 function picker(){
  window.parkViewport?.browse();
  const opt=(key,icon,label)=>'<button class="uiAlt" type="button" data-go="'+key+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h5m5 0h8M3 12h11m5 0h2M3 18h5m5 0h8"/><circle cx="10.5" cy="6" r="2"/><circle cx="16.5" cy="12" r="2"/><circle cx="10.5" cy="18" r="2"/></svg>'+label+'</button>';
  const settings=opt('page-settings','settings','游戏设置');
  const download=window.parkOnline?.pcDownload||'';
     const mode=(id,key,label,art)=>'<button id="'+id+'" class="modeEntry" type="button" data-go="'+key+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+art+'</svg><span>' +label+'<em>'+(id==='joinOnline'?'联机游玩，一起赛车、对战':id==='joinArena'?'战场单排（还没打磨）':'旅游打卡专用，无限弹药破坏，随意传送')+'</em></span>'+(id==='joinArena'?'<small translate="no">Beta</small>':'')+'</button>';
     return '<div class="modeSelect"><header class="modeHeading"><span>天府 GTA<small class="parkAddress" translate="no">tfgta.com</small></span><h2 id="pauseTitle">模式选择</h2></header><div class="modeList">'+
       mode('joinOnline','online','Online','<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20v-1.4a6.5 5 0 0 1 13 0V20M15 5a3.2 3.2 0 0 1 0 6m2 3q5 1 4.5 6"/>')+
       mode('playNow','resume','单人爽打','<circle cx="12" cy="12" r="9"/><path d="m16 8-2.4 5.6L8 16l2.4-5.6Z"/>')+
       (listArena?mode('joinArena','arena','吃鸡战场','<path d="M2 12a10 10 0 0 1 20 0M2 12q2.5-2 5 0 5-2 10 0 2.5-2 5 0l-8 8h-4l-8-8m5 0 3 8m7-8-3 8M7 12Q8 4 12 2q4 2 5 10"/>'):'')+
       '</div>'+settings+'<div class="modeFooter">'+
       '<button type="button" data-go="credits" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21 3.8 13C-2 6.6 6.4.3 12 6.5 17.6.3 26 6.6 20.2 13Z"/></svg>贡献者名单</button>'+download+'</div>'+
       document.querySelector('#splash [data-language]').outerHTML+'</div>'
 }
 function showCredits(trigger){
  const dialog=document.createElement('dialog');
  dialog.id='modeCredits';
  dialog.setAttribute('aria-labelledby','creditsTitle');
  dialog.innerHTML='<h2 id="creditsTitle">贡献者名单</h2>'+
   '<ul translate="no"><li>PP</li><li>DM</li><li>WH</li><li>Alan</li><li>海盗</li><li>LYH</li><li>秋秋Q30</li><li>942</li></ul>'+
   '<button type="button" autofocus>返回模式选择</button>';
  document.body.append(dialog);
  if(window.parkLanguage.en)UI.refresh(dialog);
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onkeydown=e=>{
   e.stopPropagation();
   if(e.key==='Tab'||e.repeat)e.preventDefault()
  };
  dialog.onclose=()=>{dialog.remove();trigger.focus({preventScroll:true})};
  dialog.showModal()
 }
 // No WebGL context, network admission or world exists at this point.
 // Keep this picker keyboard and controller accessible without the game loop.
 let choice='',nextMode,constructing=false,baseReady=false,resolveWorld,scheduledAt=0,padSlot=-1;
 let built=new Promise(done=>resolveWorld=done);
 function cover(view){
  const splash=$('splash');
  splash.hidden=view==='street'||view==='options';splash.dataset.stage=view;
  document.body.classList.toggle('inTransit',view==='options');
  document.body.classList.toggle('streetLoading',view==='loading')
 }
 function takePad(){const i=padSlot;padSlot=-1;return i}
 function trackChoice(mode){
   if(mode==='resume'||mode==='online'||mode==='arena')
     window.parkStep?.(mode==='resume'?'solo':mode==='online'?'street':'arena')
 }
 function chooseMode(button,enter){
   trackChoice(button.dataset.go);
   if(window.parkViewport)window.parkViewport.enter(button,enter);
   else enter()
 }
 function pick(){
  if(!hosted){window.parkViewport?.enter();return 'offline'}
  cover('options');
  const el=$('sheet');
  el.className='pause entry';el.hidden=false;
  el.innerHTML='<section class="pausePanel" data-page="main" role="dialog" aria-modal="true" aria-labelledby="pauseTitle">'+picker()+'</section>';
  if(window.parkLanguage.en)UI.refresh(el);
  accountMenu();$('joinOnline').focus({preventScroll:true});
  window.parkStep?.('picker');
  return new Promise(done=>{
   let frame=0,held=false;
   const buttons=()=>[...el.querySelectorAll('.modeSelect button')];
   function markPad(index){
    padSlot=index;
    document.body.classList.toggle('padMode',index>=0);
    for(const b of buttons())b.classList.toggle('padFocus',index>=0&&b===document.activeElement)
   }
   function point(){if(padSlot>=0)markPad(-1)}
   function move(delta){
    const list=buttons();list[(Math.max(0,list.indexOf(document.activeElement))+delta+list.length)%list.length].focus()
   }
   // Graphics budgets are fixed once pick() resolves, including when
   // opening the full controls. Let phones choose before allocating WebGL.
   let inSettings=false;
   function showSettings(open){
    inSettings=open;
    const panel=el.querySelector('.pausePanel');
    panel.innerHTML=open?'<div class="modeSelect launchSettings"><header class="modeHeading"><span>天府 GTA</span><h2 id="pauseTitle">游戏设置</h2></header>'+
     '<div class="launchQuality"><button type="button" class="uiAlt" data-go="lite" aria-pressed="'+window.parkMemorySaver+'"><span>轻量模式</span><b>'+(window.parkMemorySaver?'开':'关')+'</b></button>'+
     '<p>降低画面清晰度，减少内存占用。本次启动生效。</p></div>'+
     '<button class="uiAlt" type="button" data-go="more-settings">更多游戏设置</button>'+
     '<button class="uiAlt" type="button" data-go="page-main">返回模式选择</button>'+
     document.querySelector('#splash [data-language]').outerHTML+'</div>':picker();
    if(window.parkLanguage.en)UI.refresh(panel);
    panel.querySelector(open?'[data-go=lite]':'[data-go=page-settings]').focus({preventScroll:true});
    markPad(padSlot)
   }
   function choose(e){
    const b=e.target.closest('[data-go]');if(!b||!el.contains(b)||choice)return;
    e.preventDefault();
    if(b.dataset.go==='credits')return showCredits(b);
    if(b.dataset.go==='page-settings'&&window.parkMobileDevice)return showSettings(true);
    if(inSettings){
     if(b.dataset.go==='page-main')return showSettings(false);
     if(b.dataset.go==='more-settings')return finish('page-settings');
     if(b.dataset.go==='lite'){
      window.parkMemorySaver=!window.parkMemorySaver;
      if(window.parkMemorySaver)window.parkStep?.('liteManual');
      b.setAttribute('aria-pressed',window.parkMemorySaver);
      b.querySelector('b').textContent=window.parkMemorySaver?'开':'关';
      if(window.parkLanguage.en)UI.refresh(b)
     }
     return
    }
    if(b.classList.contains('modeEntry'))chooseMode(b,()=>finish(b.dataset.go));
    else finish(b.dataset.go)
   }
   function finish(mode){
    choice=mode;
    el.removeEventListener('click',choose);removeEventListener('keydown',keyboard);removeEventListener('pointerdown',point,true);cancelAnimationFrame(frame);
    el.hidden=true;el.replaceChildren();el.onpointerdown=null;
    cover('loading');done(choice)
   }
   function keyboard(e){
    point();
    if(e.target.tagName==='INPUT'||e.target.closest('#streetAccount,a[href]'))return;
    if(inSettings&&e.code==='Escape'){e.preventDefault();showSettings(false);return}
    if(['ArrowDown','ArrowUp'].includes(e.code)){e.preventDefault();move(e.code==='ArrowDown'?1:-1)}
    if(e.code==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('joinOnline')?.click()}
   }
   function pad(){
    if(choice)return;
    if(window.parkViewport?.blocked){window.parkViewport.padBack();held=true;frame=requestAnimationFrame(pad);return}
    let pads;
    try{
     if(typeof navigator.getGamepads!=='function')return;
     pads=navigator.getGamepads()||[]
    }catch{point();return}
    if(padSlot>=0&&!pads[padSlot]?.connected){point();held=false}
    const i=Array.from(pads).findIndex(p=>p?.connected&&p.mapping==='standard'&&
     (p.buttons.some(b=>b.pressed)||p.axes.some(v=>Math.abs(v)>.56)));
    if(i>=0&&document.hasFocus()){
     const p=pads[i],press=k=>p.buttons[k]?.pressed;
     const dir=press(12)||press(14)||press(4)||p.axes[1]<-.6||p.axes[0]<-.6?-1:
      press(13)||press(15)||press(5)||p.axes[1]>.6||p.axes[0]>.6?1:0;
     const credits=$('modeCredits'),act=press(0)||press(9),back=press(1)&&(inSettings||credits);
     if(credits){
      if(!held&&(back||act))credits.close();
      held=!!(act||dir||back);frame=requestAnimationFrame(pad);return
     }
     if(!held&&back)showSettings(false);
     if(!held&&dir)move(dir);
     if(i!==padSlot||!held&&dir)markPad(i);
     if(!held&&!back&&act&&el.contains(document.activeElement))document.activeElement.click();
     held=!!(act||dir||back)
    }else held=false
    if(!choice)frame=requestAnimationFrame(pad)
   }
   addEventListener('pointerdown',point,true);el.addEventListener('click',choose);addEventListener('keydown',keyboard);
   frame=requestAnimationFrame(pad)
  })
 }
 // Focus on input while signing in. A timeout also advances slower devices
 // whose display loop never produces a full idle slot.
 let inputAt=-Infinity;
 const activeInput=e=>{if(e.type!=='pointermove'||e.buttons)inputAt=performance.now()};
 const activeEvents=['keydown','input','pointerdown','pointermove','wheel'];
 async function settle(){
  // One graphics driver call cannot itself yield. Leave a short quiet
  // interval ahead of uploads during a burst of typing or dragging.
  if(!hosted||choice==='resume')return;
  const end=performance.now()+520;
  while(performance.now()-inputAt<180&&performance.now()<end)
   await new Promise(done=>setTimeout(done,50))
 }
 async function slice(steps){
  for(const _ of steps)await yieldToUI()
 }
 let canPoll=true,canPost=true;
 function inputPending(){
  if(canPoll)try{return !!navigator.scheduling?.isInputPending?.()}catch{canPoll=false}
  return false
 }
 async function yieldToUI(force=false){
  if(!force&&performance.now()-scheduledAt<7&&!inputPending())return;
  const state=seed;
  // A browser task boundary accepts input and paint without making the
  // next pass wait for an entire idle frame on a busy device.
  try{
    if(canPost)try{
      if(window.scheduler?.postTask){await window.scheduler.postTask(()=>{}, {priority:'background'});return}
    }catch{canPost=false}
    await new Promise(done=>setTimeout(done,0))
  }finally{seed=state;scheduledAt=performance.now()}
 }
 function start(mode){
  if(hosted)trackChoice(mode);
  choice=mode;
  if(mode==='resume')cover('loading');else cover('options');
  if(nextMode){nextMode(mode);nextMode=null}
 }
 function settings(){return new Promise(done=>{nextMode=done})}
 // Only count completed passes. The network may lead or trail construction.
 // A welcome is still replayed through the ordinary socket after builtCity.
 const passes=[
  ['绘制街区材质','Street textures'],['读取地图','Map data'],['定位地标','Landmarks'],
  ['连接道路与河流','Roads and rivers'],['铺设地面','Terrain'],
  ['建造楼宇','Buildings'],['布置街道和码头','Streets and piers'],['连接地铁','Metro access'],
  ['布置商铺与绿化','Shops and greenery'],['准备赛道与山地碰撞','Tracks and terrain contacts'],
  ['登记场景物件','Street objects'],['准备出生点附近','Your neighbourhood'],
  ['上传场景材质','Texture upload'],['绘制首帧阴影','First frame · shadows'],
  ['绘制首帧倒影','First frame · reflections'],['绘制首帧街景','First frame · street'],
  ['准备界面和音效','Interface and audio']
 ];
 let phase=0,detail='',network=0,spawn=null;
 function report(){
   if(!hosted)return;
   const root=$('onProgress');
   if(!root||root.hidden||!root.isConnected)return;
   const en=!!window.parkLanguage?.en,word=pair=>pair[en?1:0],n=passes.length;
   const net=[['正在连接房间','Connecting to room'],['等待服务器返回角色与位置','Waiting for player data'],
      ['已收到角色与位置','Player data received'],['已同步街区','Street connected']][network];
   const city=phase<n?word(passes[phase])+(detail?'  '+detail:''):word(['街区已就绪','Street ready']);
   const write=(id,text)=>{const node=$(id);if(node&&node.textContent!==text)node.textContent=text};
   write('onNetwork',word(net));write('onStage',city);
   write('onCount',phase+' / '+n);
   root.dataset.network=String(network);root.dataset.step=String(phase);
   const bar=$('onCityBar');
   bar.setAttribute('aria-valuenow',phase);bar.setAttribute('aria-valuetext',city+' · '+phase+' / '+n);
   bar.firstElementChild.style.transform='scaleX('+(phase/n)+')'
 }
 function checkpoint(done,part=''){
   if(done<phase||done===phase&&detail===part)return;
   phase=done;detail=part;report()
 }
 function onNetwork(step,me){
   network=step;
   if(!step)spawn=null;
   if(me&&[me.x,me.z,me.y,me.a].every(Number.isFinite))spawn={x:me.x,y:me.y,z:me.z,a:me.a};
   report()
 }
 function entryProgress(){
   const en=!!window.parkLanguage?.en;
   return '<section id="onProgress" translate="no"><div class="onNetwork"><i></i><span id="onNetwork"></span></div>'+
     '<div class="onBuild"><b id="onStage" role="status"></b><span id="onCount"></span></div>'+
     '<div id="onCityBar" role="progressbar" aria-label="'+(en?'City preparation':'街区准备进度')+'" aria-valuemin="0" aria-valuemax="'+passes.length+'"><i></i></div></section>'
 }
 function cityPass(p,detail=''){
   if(p>=95.5)return checkpoint(10,detail);
   if(p>=95)return checkpoint(10);
   if(p>=94.7)return checkpoint(9,window.parkLanguage?.en?'Longquan':'龙泉山');
   if(p>=94.4)return checkpoint(9,window.parkLanguage?.en?'Xiling':'西岭');
   if(p>=94)return checkpoint(9);
   if(p>=92.5)return checkpoint(8);
   if(p>=92)return checkpoint(7);
   if(p>=91)return checkpoint(6)
 }
 function builtCity(){baseReady=true;checkpoint(passes.length);constructing=false;for(const k of activeEvents)removeEventListener(k,activeInput,true);resolveWorld()}
 // A fresh promise is required for each reconstruction. A fast second
 // login may already have a welcome while the previous city is retiring.
 function rebuild(){
   baseReady=false;choice='';phase=5;detail='';onNetwork(0);
   built=new Promise(done=>resolveWorld=done);api.begin()
 }
 function game(entered){
  cover('street');
  if(hosted)window.parkStep?.(Online.active?(Online.arena?'arenaIn':'streetIn'):'soloIn');
  // Close the login sheet before choosing the first street panel. Resizing
  // the window never owns, dismisses or recreates this continuation.
  if(hosted&&entered)queueMicrotask(()=>{
    if(!gate&&StreetStart.ready&&$('splash').dataset.stage==='street')entered()
  })
 }
 const api={inputPending,checkpoint,cityPass,entryProgress,onNetwork,report,get spawn(){return spawn},pick,takePad,picker,showCredits,chooseMode,accountMenu,esc,names,colors,skins,avatar,cover,game,start,settings,yieldToUI,settle,slice,rebuild,get built(){return built},builtCity,
  begin(){constructing=true;if(hosted)for(const k of activeEvents)addEventListener(k,activeInput,{passive:true,capture:true})},get loading(){return constructing},get ready(){return baseReady},get mode(){return choice},get pending(){return !!nextMode}}
