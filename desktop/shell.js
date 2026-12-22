// Desktop-only controls. The game has its own input dispatcher once the city is ready.
(()=>{
'use strict';
const $=id=>document.getElementById(id),host=window.parkHost,layer=$('pcLayer'),landing=$('pcHome'),dialog=$('pcDialog');
const tr=(cn,en)=>window.parkLanguage.en?en:cn;
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const codes=['KeyW','KeyA','KeyS','KeyD','Space','KeyE','KeyF','KeyR','KeyM','KeyP','KeyI','KeyX'];
const icons={
  resume:'M8 4l12 8-12 8z',slots:'M4 4h16v16H4zM8 4v6h8V4M8 20v-6h8v6',new:'M5 12h14M12 5v14',
  options:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9M7 4v4h4V4zM13 10v4h4v-4zM8 16v4h4v-4z',
  language:'M2 5h12M8 2v3m4 0c-1 7-5 11-10 12m3-9c1 3 4 6 7 7m0 6 5-12 5 12m-8-4h6',
  quit:'M10 3H4v18h6m-1-9h12m-5-5 5 5-5 5'
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
const btn=(id,title,kind='')=>'<button type="button" data-pc="'+id+'" class="'+kind+'">'+title+'</button>';
let info,prefs,slot,loaded,game,back,focusBefore,draft,tab='video',timer,lastTurn=0,lastPad=[],busy=false,starting=false,leaving=false,started=false;
let saveJob=Promise.resolve(),prefJob=Promise.resolve(),nextSave=Infinity,lastFrame=0,count=0,newGame=false;
let tour=true,rebound=false;
function keyLabel(text){
  if(!rebound||!text)return text;
  return text.replace(/WASD|空格|\b(?:Space|[WASDEFRMPIX])\b/g,k=>{
    if(k==='WASD')return [...k].map(keyLabel).join('');
    const code=k==='空格'||k==='Space'?'Space':'Key'+k;
    const bound=prefs.keys[code]||code;
    return bound==='Space'?tr('空格','Space'):bound.slice(3)
  })
}
const failed=window.siegeFail;
window.siegeFail=(message,code)=>{
  failed(message,code);
  if(!window.parkStartIssue)return;
  if(window.parkStartIssue.code==='webgl2'){
    $('loading').textContent=tr('需要 WebGL 2。请更新显卡驱动，或在 Windows 图形设置中为游戏选择高性能显卡后重试。',
      'WebGL 2 is required. Update your graphics driver or select the high-performance GPU in Windows Graphics settings.');
    $('landscapeProgress').textContent=$('loading').textContent
  }
  $('loadRetry').textContent=tr('返回标题','Return to title');
  $('loadRetry').onclick=()=>host.finish('home')
};
function notice(text,ms=2400){
  const box=$('pcStatus');clearTimeout(timer);
  box.textContent=text;box.hidden=false;
  timer=setTimeout(()=>box.hidden=true,ms)
}
function error(e){
  console.error(e);
  notice(tr('写入或读取失败，请检查磁盘空间和存档目录。','Read or write failed. Check disk space and folder permissions.'),5200)
}
function choose(el){
  if(!el)return;
  layer.querySelector('.pcSelected')?.classList.remove('pcSelected');
  el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});el.classList.add('pcSelected')
}
layer.addEventListener('focusin',event=>{
  if(!event.target.matches('button,select,input'))return;
  layer.querySelector('.pcSelected')?.classList.remove('pcSelected');
  event.target.classList.add('pcSelected')
});
function selection(){
  const scope=dialog.hidden?landing:dialog;
  return scope.contains(document.activeElement)?document.activeElement:scope.querySelector('.pcSelected')
}
function menu(){
  const recent=info.slots.filter(s=>s.when).sort((a,b)=>b.when-a.when)[0];
  const row=(name,title,sub,primary)=>btn(name,icon(name)+'<span>'+title+(sub?'<small>'+escape(sub)+'</small>':'')+'</span>'+(primary?'<kbd>Enter</kbd>':''),primary?'pcPrime':'');
  $('pcLocation').textContent=tr('成都  /  天府软件园  D4','TIANFU SOFTWARE PARK  /  D4');
  $('pcTitle').textContent=tr('守护软件园','Wreck Chengdu');
  $('pcVersion').textContent='PC  ·  V'+info.version+'    /    '+tr('离线单人','Offline solo');
  $('pcShortcuts').textContent=tr('↑ ↓  选择      Enter  确定      F11  全屏','↑ ↓  Select      Enter  Confirm      F11  Fullscreen');
  $('pcChoices').innerHTML=(recent?row('resume',tr('继续游戏','Continue'),slotLabel(recent.id)+'  ·  '+recent.place+'  ·  '+date(recent),true):'')+
    row('new',tr('新游戏','New game'),'',!recent)+row('slots',tr('读取存档','Load game'))+
    row('options',tr('游戏设置','Settings'))+row('language',tr('English','简体中文'))+row('quit',tr('退出游戏','Quit'));
  choose($('pcChoices').querySelector('button'));
  document.title=tr('守护软件园','Wreck Chengdu')
}
const slotLabel=id=>tr('存档 ','Slot ')+String(id).padStart(2,'0');
const date=s=>new Date(s.when).toLocaleString(window.parkLanguage.en?'en-GB':'zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
const time=s=>Math.floor(s/3600)+' h '+Math.floor(s%3600/60)+' min';
function panel(title,body,cancel,small=false){
  if(dialog.hidden)focusBefore=document.activeElement;
  back=cancel;
  layer.hidden=dialog.hidden=false;landing.inert=true;dialog.className=small?'pcSmall':'';
  dialog.innerHTML='<header><h2 id="pcHeading">'+title+'</h2>'+btn('back',tr('返回','Back')+'　<kbd>Esc</kbd>')+'</header>'+body;
  dialog.scrollTop=0;
  choose(dialog.querySelector('button[aria-pressed=true],.pcSlot .pcPrime,footer .pcPrime')||dialog.querySelector('button'));
  watchPad()
}
function dismiss(){
  back=null;draft=null;dialog.hidden=true;dialog.innerHTML='';
  layer.hidden=!!game;landing.inert=false;
  if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
  if(!game)choose(landing.contains(focusBefore)?focusBefore:$('pcChoices').querySelector('button'))
}
function slots(fresh=false){
  let body=info.slots.map(s=>{
    let text=tr('空白档位','Empty'),actions='';
    if(s.when){
      text=escape(s.place)+'　·　'+date(s)+'<br>'+time(s.seconds)+'　·　¥'+s.cash.toLocaleString()+'　·　'+(s.boost?tr('火力全开','Rampage'):'Lv. '+s.level);
      if(s.state==='recovered')text+='<br><b>'+tr('主存档损坏，将从备份恢复','Recovered from a backup')+'</b>'
    }else if(s.state==='damaged')text=tr('无法读取，请保留文件后再试','Damaged file. Keep a copy before replacing it.');
    else if(s.state==='incompatible')text=tr('需要更新的客户端','Requires a newer game');
    if(fresh&&s.state!=='incompatible')actions=btn('new-'+s.id,s.state==='empty'?tr('从这里开始','Start here'):tr('覆盖','Replace'),s.state==='empty'?'pcPrime':'pcRisk');
    if(!fresh&&s.when)actions=(s.backup?btn('backup-'+s.id,tr('上一份','Backup')):'')+btn('load-'+s.id,tr('继续','Continue'),'pcPrime');
    return '<section class="pcSlot"><div><strong>'+slotLabel(s.id)+'</strong><small>'+text+'</small></div><div>'+actions+'</div></section>'
  }).join('');
  if(fresh)body='<label class="pcLine">'+tr('开局方式','Starting mode')+
    '<select id="pcTour"><option value="tour"'+(tour?' selected':'')+'>'+tr('漫游 · 按 J 挑战','Explore · J to fight')+'</option>'+
    '<option value="timer"'+(tour?'':' selected')+'>'+tr('定时挑战','Timed challenge')+'</option></select></label>'+body;
  body+='<p>'+tr('每个档位单独保存。比赛、战斗和临时订单从最近的街区存档继续。','Each slot saves separately. Matches, combat and temporary jobs resume from your last street checkpoint.')+'</p>'+
    '<footer>'+btn('folder',tr('打开存档文件夹','Open save folder'),'pcLink')+btn(fresh?'slots':'new',fresh?tr('读取存档','Load game'):tr('新游戏','New game'))+'</footer>';
  panel(fresh?tr('新游戏','New game'):tr('读取存档','Load game'),body,dismiss)
}
function confirm(title,text,yes,action,cancel,destructive=false){
  panel(title,'<p>'+escape(text)+'</p><footer>'+btn('back',tr('取消','Cancel'),destructive?'pcPrime':'')+
    btn(action,yes,destructive?'pcRisk':'pcPrime')+'</footer>',cancel,true)
}
async function begin(id,mode){
  if(starting)return;
  const data=await host.begin(id,mode);
  newGame=mode==='new';
  slot=id;loaded=data;starting=true;
  layer.hidden=true;dialog.hidden=true;landing.hidden=true;back=null;
  $('splash').hidden=false;
  window.parkMemorySaver=prefs.lite;
  window.siegeBoot(5,'准备进入天府软件园');
  await window.siegePaint();
  const script=document.createElement('script');
  script.src='city.js';
  script.onload=()=>{window.siegeWatch()};
  script.onerror=()=>window.siegeFail();
  document.body.append(script)
}
function field(key,name,items){
  const list=items.map(([v,t])=>'<option value="'+v+'"'+(v===draft[key]?' selected':'')+'>'+t+'</option>').join('');
  return '<label class="pcLine">'+name+'<select data-setting="'+key+'">'+list+'</select></label>'
}
const toggle=(key,name)=>field(key,name,[[false,tr('关闭','Off')],[true,tr('开启','On')]]);
function range(key,name,min,max,step,unit){
  return '<label class="pcLine"><span>'+name+'　<b>'+draft[key]+unit+'</b></span><input type="range" data-setting="'+key+'" data-unit="'+unit+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+draft[key]+'"></label>'
}
function options(page='video',focus=''){
  if(!draft)draft={...prefs,...game?.current(),keys:{...prefs.keys}};
  tab=page;
  const auto=tr('自动','Auto'),off=tr('关闭','Off');
  const nav=[['video',tr('显示','Display')],['system',tr('声音与存档','Audio & saves')],['keys',tr('键盘','Keyboard')],['pad',tr('手柄','Controller')]];
  let body='<div class="pcTabs">'+nav.map(([id,s])=>'<button data-pc="tab-'+id+'" aria-pressed="'+(id===page)+'">'+s+'</button>').join('')+'</div>';
  if(page==='video'){
    body+=field('fullscreen',tr('显示模式','Display mode'),[[false,tr('窗口','Windowed')],[true,tr('全屏','Fullscreen')]])+
      field('size',tr('窗口分辨率','Window size'),['960x540','1280x720','1600x900','1920x1080','2560x1440','3840x2160'].map(v=>[v,v.replace('x',' × ')]))+
      field('fps',tr('帧率上限','Frame limit'),[[0,tr('跟随屏幕','Display refresh')],...[30,60,90,120,144].map(n=>[n,n+' FPS'])])+
      field('quality',tr('场景细节','Scene detail'),[[0,auto],[1,tr('省电','Low')],[2,tr('均衡','Balanced')],[3,tr('精细','High')]])+
      field('resolution',tr('渲染分辨率','Render resolution'),[[0,auto],[1,tr('原生','Native')],[2,tr('流畅','Performance')]])+
      field('aa',tr('抗锯齿','Anti-aliasing'),[[-1,auto],[0,off],[2,'2×'],[4,'4×']])+
      field('distance',tr('人车显示距离','Traffic detail range'),[75,100,125].map(v=>[v,v+'%']))+
      toggle('showFPS',tr('显示帧率','Show FPS'))+toggle('lite',tr('轻量模式','Low memory mode'))+
      '<p>'+tr('全屏跟随显示器。窗口超出桌面时会自动缩小。轻量模式下次进入生效，会限制画质、像素和抗锯齿。','Fullscreen uses your display. Large windows scale to fit. Low memory mode caps detail, resolution and anti-aliasing on next entry.')+'</p>';
  }else if(page==='system'){
    body+=toggle('sound',tr('声音','Sound'))+range('volume',tr('主音量','Volume'),0,100,1,'%')+
      field('automatic',tr('自动存档','Autosave'),[...[15,30,60,120].map(n=>[n,n+tr(' 秒',' s')]),[0,off]])+
      range('look',tr('镜头灵敏度','Sensitivity'),.4,2.1,.1,'×')+toggle('follow',tr('第三人称','Third person'))+
      '<p>'+tr('F5 快速保存，F11 或 Alt + Enter 切换全屏。退出游戏时会尝试存档。','F5 saves. F11 or Alt + Enter toggles fullscreen. The game also tries to save on exit.')+'</p>'
  }else if(page==='keys'){
    const labels=window.parkLanguage.en?['Forward','Left','Back','Right','Jump','Interact','Vehicle','Reload','Map','Phone','Bag','Camera']:
      ['前进','左移','后退','右移','跳跃','互动','上下车','换弹','地图','手机','背包','视角'];
    body+='<div class="pcKeys">'+codes.map((c,i)=>'<label class="pcLine">'+labels[i]+'<select data-key="'+c+'">'+codes.map(k=>
      '<option value="'+k+'"'+(k===(draft.keys[c]||c)?' selected':'')+'>'+k.replace('Key','')+'</option>').join('')+'</select></label>').join('')+
      '</div><p>'+tr('互换两个动作的按键。街区内同键的其他用途一并互换。文字输入与菜单导航保持原样。','Assigning a key swaps two actions and their other street uses. Menu navigation and text input keep their defaults.')+'</p>'
  }else{
    body+=range('padLook',tr('镜头灵敏度','Stick sensitivity'),.4,2.1,.1,'×')+range('dead',tr('摇杆死区','Dead zone'),.06,.36,.02,'')+
      toggle('invert',tr('反转纵向镜头','Invert Y'))+toggle('feedback',tr('驾驶振动','Driving vibration'))+
      '<p>'+tr('方向键选择，左右调整，A 确定，B 返回。','D-pad selects and adjusts. A confirms and B returns.')+'</p>'
  }
  panel(tr('游戏设置','Settings'),body+'<footer>'+btn('reset',tr('重置本页','Reset tab'),'pcLink')+btn('apply',tr('应用设置','Apply'),'pcPrime')+'</footer>',dismiss);
  if(focus)choose(dialog.querySelector('[data-key="'+focus+'"]'))
}
function remember(next,apply=false){
  prefs={...prefs,...next};
  if(next.keys)rebound=codes.some(k=>prefs.keys[k]&&prefs.keys[k]!==k);
  const copy=prefs;
  prefJob=prefJob.catch(()=>{}).then(()=>host.options(copy));
  if(apply)game?.apply(prefs);
  return prefJob
}
function schedule(){nextSave=prefs.automatic?performance.now()+prefs.automatic*1000:Infinity}
async function save(manual=false){
  if(!game||!started)return false;
  const snapshot=game.capture();
  if(!snapshot){
    if(manual)notice(tr('当前活动无法存档，请回到街区再保存。','Return to the street before saving.'));
    return false
  }
  const job=saveJob=saveJob.catch(()=>{}).then(()=>host.save(snapshot));
  await job;schedule();
  if(manual)notice('✓  '+slotLabel(slot)+tr(' 已保存',' saved'));
  return true
}
function leave(target){
  const title=target==='home'?tr('返回标题画面','Return to title'):tr('退出游戏','Quit game');
  panel(title,'<p>'+tr('保存当前街区进度后离开。比赛、战斗和临时订单不能中途保存。','Save your progress before leaving. Active matches, combat and jobs cannot be saved mid-session.')+'</p><footer>'+
    btn('discard-'+target,tr('不保存离开','Leave without saving'),'pcRisk')+btn('save-'+target,tr('保存并离开','Save and leave'),'pcPrime')+'</footer>',dismiss,true)
}
async function finish(target,write,closing=false){
  if(leaving)return;
  leaving=true;
  try{
    if(write&&game&&started&&!await save(true)){
      await host.finish('cancel');
      if(closing)game.pause();
      leave(target);
      return
    }
    if(game&&write)await remember(game.current());
    await prefJob.catch(()=>{});await saveJob.catch(()=>{});
    await host.finish(target)
  }catch(e){
    await host.finish('cancel');error(e);
    if(game){game.pause();leave(target)}
  }finally{leaving=false}
}
async function action(op){
  const [name,arg]=op.split('-'),id=Number(arg),s=info.slots[id-1];
  if(name==='back')return back?.();
  if(name==='resume')return begin(info.slots.filter(s=>s.when).sort((a,b)=>b.when-a.when)[0].id,'resume');
  if(op==='new')return slots(true);
  if(op==='slots')return slots();
  if(op==='folder'){if(await host.open(1))throw Error('Cannot open saves');return}
  if(name==='new'&&s.state!=='empty')return confirm(tr('覆盖存档','Replace save'),slotLabel(id)+tr(' 的原进度将在新游戏保存后被替换。',' will be replaced when the new game saves.'),tr('开始新游戏','Replace'),'replace-'+id,()=>slots(true),true);
  if(name==='backup')return confirm(tr('载入备份','Load backup'),date(s.backup)+'  ·  '+s.backup.place+tr('。下次保存会替换主存档。','. The next save replaces your main checkpoint.'),tr('载入','Load'),'recover-'+id,()=>slots(),true);
  if(['load','new','replace','recover'].includes(name))return begin(id,name==='load'?'resume':name==='recover'?'backup':'new');
  if(op==='language'){window.parkLanguage.set(!window.parkLanguage.en);return}
  if(op==='options'){game?.pause();return options()}
  if(name==='tab')return options(arg);
  if(op==='reset'){
    const defaults={fullscreen:false,size:'1280x720',quality:0,resolution:0,aa:-1,distance:100,showFPS:false,fps:60,lite:false,
      sound:true,volume:70,look:1,follow:false,automatic:30,padLook:1,dead:.16,invert:false,feedback:true};
    if(tab==='keys')draft.keys={};
    for(const e of dialog.querySelectorAll('[data-setting]'))draft[e.dataset.setting]=defaults[e.dataset.setting];
    return options(tab)
  }
  if(op==='apply'){
    await remember(draft,true);schedule();dismiss();notice(tr('设置已保存','Settings saved'));return
  }
  if(op==='quick')return save(true);
  if(op==='home'){game?.pause();return leave('home')}
  if(op==='quit'){game?.pause();return game?leave('quit'):finish('quit',false)}
  if(name==='save'||name==='discard')return finish(arg,name==='save')
}
function run(op){
  if(!info||busy||!op)return;
  busy=true;action(op).catch(error).finally(()=>busy=false)
}
dialog.addEventListener('input',e=>{
  const node=e.target,k=node.dataset.setting;
  if(!k)return;
  draft[k]=typeof draft[k]==='boolean'?node.value==='true':typeof draft[k]==='number'?Number(node.value):node.value;
  if(node.type==='range')node.closest('label').querySelector('b').textContent=node.value+node.dataset.unit
});
dialog.addEventListener('change',e=>{
  if(e.target.id==='pcTour'){tour=e.target.value==='tour';return}
  const code=e.target.dataset.key;if(!code)return;
  const next=e.target.value,other=codes.find(k=>(draft.keys[k]||k)===next);
  draft.keys[other]=draft.keys[code]||code;draft.keys[code]=next;
  options('keys',code)
});
addEventListener('click',e=>{
  const button=e.target.closest?.('[data-pc]');
  if(!button||button.disabled)return;
  e.preventDefault();e.stopImmediatePropagation();run(button.dataset.pc)
},true);
function step(dir){
  const list=[...(dialog.hidden?landing:dialog).querySelectorAll('button:not(:disabled),input,select')];
  if(list.length)choose(list[(list.indexOf(selection())+dir+list.length)%list.length])
}
function adjust(dir){
  const el=selection();
  if(el?.tagName==='SELECT'){
    el.selectedIndex=(el.selectedIndex+dir+el.options.length)%el.options.length
  }else if(el?.type==='range'){if(dir>0)el.stepUp();else el.stepDown()}
  else return step(dir);
  el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))
}
const held=new Map();
function key(e){
  if(!prefs||e.isComposing)return;
  const down=e.type==='keydown';
  if(e.code==='F11'||e.code==='Enter'&&e.altKey){
    e.preventDefault();e.stopImmediatePropagation();
    if(down&&!e.repeat){if(draft)draft.fullscreen=!prefs.fullscreen;remember({fullscreen:!prefs.fullscreen}).catch(error);if(draft)options(tab)}
    return
  }
  if(!layer.hidden){
    e.stopImmediatePropagation();
    if(!down||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.code;
    if(key==='Escape'){e.preventDefault();if(!e.repeat)run('back');return}
    if(key==='Tab'||key==='ArrowDown'||key==='ArrowUp'){
      e.preventDefault();step(key==='ArrowUp'||e.shiftKey?-1:1)
    }else if(key==='ArrowLeft'||key==='ArrowRight'){
      e.preventDefault();adjust(key==='ArrowLeft'?-1:1)
    }else if(key==='Enter'||key==='Space'){
      e.preventDefault();if(!e.repeat&&selection()?.tagName==='BUTTON')selection().click()
    }
    return
  }
  if(!game||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='F5'){
    e.stopImmediatePropagation();e.preventDefault();if(down&&!e.repeat)run('quick');return
  }
  const physical=e.code;
  if(!rebound||!codes.includes(physical))return;
  const typing=e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName);
  if(down&&!typing&&!held.has(physical)){
    const mapped=codes.find(k=>(prefs.keys[k]||k)===physical);
    if(game.canRemap(mapped))held.set(physical,mapped)
  }
  const logical=held.get(physical);
  if(!down)held.delete(physical);
  if(logical&&logical!==physical)Object.defineProperty(e,'code',{value:logical})
}
addEventListener('keydown',key,true);addEventListener('keyup',key,true);
addEventListener('blur',()=>{held.clear();if(started&&layer.hidden)game?.pause()});
addEventListener('park-language',()=>{
  if(!info)return;
  remember({language:window.parkLanguage.en?'en':'zh'}).catch(error);
  if(!starting)menu()
});
let watching=false,lastDir=0;
function watchPad(){
  if(!watching){watching=true;requestAnimationFrame(pad)}
}
function pad(){
  watching=false;
  if(!layer.hidden){
    const p=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected);
    const now=performance.now();
    if(p){
      const b=p.buttons.map(v=>v.pressed);
      const dir=(p.axes[1]>.55||b[13])?1:(p.axes[1]<-.55||b[12])?-1:0;
      if(dir&&(dir!==lastDir||now-lastTurn>225)){step(dir);lastTurn=now}
      lastDir=dir;
      if(b[14]&&!lastPad[14])adjust(-1);
      if(b[15]&&!lastPad[15])adjust(1);
      if(b[0]&&!lastPad[0])selection()?.click();
      if(b[1]&&!lastPad[1])run('back');
      lastPad=b
    }else if(lastPad.length){lastDir=0;lastPad=[]}
    watchPad()
  }else{lastDir=0;lastPad=[]}
}
host.onMemory(detail=>dispatchEvent(new CustomEvent('local-memory',{detail})));
host.onClose(()=>finish('quit',true,true));
window.parkDesktop={
  get tour(){return tour},keyLabel,
  get prefs(){return prefs},get overlay(){return !layer.hidden},get slot(){return slot},
  take(){const d=loaded;loaded=null;return d},
  ready(api){game=api;starting=true},
  start(){
    if(started)return;
    started=true;schedule();
    if(newGame)setTimeout(()=>{if(!leaving)save().catch(error)},1300)
  },
  row(){
    return '<div class="pcRow" translate="no">'+(started?btn('quick',tr('保存','Save')+'  F5'):btn('language',tr('English','简体中文')))+btn('options',tr('PC 设置','PC settings'))+
      btn('home',tr('返回标题','Title'))+btn('quit',tr('退出','Quit'))+'</div>'
  },
  tick(stamp){
    if(!game)return;
    if(started&&!leaving&&stamp>=nextSave){
      schedule();
      save().catch(error);
      const options=game.current();
      if(Object.keys(options).some(k=>prefs[k]!==options[k]))remember(options).catch(error)
    }
    const box=$('pcFPS');
    if(box.hidden===prefs.showFPS)box.hidden=!prefs.showFPS;
    if(!prefs.showFPS)return;
    if(!lastFrame)lastFrame=stamp;
    if(++count&&stamp-lastFrame>=600){
      box.textContent=Math.round(count*1000/(stamp-lastFrame))+' FPS';
      lastFrame=stamp;count=0
    }
  },notice
};
host.home().then(data=>{
  prefs=data.prefs;info=data;
  rebound=codes.some(k=>prefs.keys[k]&&prefs.keys[k]!==k);
  window.parkLanguage.set(prefs.language==='en');
  menu();watchPad()
}).catch(error)
})();
