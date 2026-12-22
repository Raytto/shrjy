let current=null,resume=null;
const pocket=new Map();
const identity=()=>Online.me?.id!=null?'player:'+Online.me.id:Online.solo?'solo':null;
function active(r){
  if(!r||current!==r)return false;
  if(gate==='phone'&&r.root.isConnected&&identity()===r.owner)return true;
  leave();return false
}
const blank=()=>({score:0,height:0,combo:0});
function record(owner,g=null){
  let best=pocket.get(owner)||blank();
  const store=window.parkOnline?.skyStack;
  const combine=r=>{
    if(!r)return;
    for(const k of ['score','height','combo'])if(Number.isSafeInteger(r[k]))best[k]=Math.max(best[k],r[k])
  };
  if(g)combine({score:g.score,height:g.height,combo:g.peak});
  if(store)combine(g?store.save(owner,best):store.read(owner));
  if(pocket.size>=20&&!pocket.has(owner))pocket.delete(pocket.keys().next().value);
  pocket.set(owner,best);return best
}
function playTone(kind,g){
  if(!soundOn)return;
  if(kind==='drop')tone(460,225,.086,.029,'triangle');
  if(kind==='land'){
    tone(166,67,.15,.078,'triangle');hiss(590,190,.064,.024);
    if(g.combo){
      const f=[523.25,587.33,659.26,783.99,880,1046.5][Math.min(g.combo-1,5)];
      tone(f,f*1.005,.18,.055,'sine',.012);
      tone(f*1.5,f*1.5,.22,.029,'sine',.069)
    }
  }
  if(kind==='tilt'){tone(231,75,.43,.07,'triangle');hiss(1230,160,.43,.056)}
  if(kind==='thud')tone(115,49,.17,.04,'triangle');
  if(kind==='over')for(const [i,f] of [392,329.63,261.63].entries())tone(f,f,.29,.035,'sine',i*.089)
}
function digits(n){return n<1000000?String(n):(n/1000000).toFixed(1)+'M'}
function renderHud(r){
  const {g,en,best,el}=r;
  el.score.textContent=digits(g.score);
  el.level.textContent=g.height+(en?' F':' 层');
  el.best.textContent=digits(best.score);
  const zone=skyStops[skyZone(g.height)];
  el.zone.textContent=zone[en?2:1];
  el.streak.textContent=g.combo>1?(en?'Perfect':'完美')+' ×'+g.combo:'';
  el.streak.hidden=g.combo<=1
}
function buttons(r){
  const {el,g,en,root}=r,done=g.phase==='over',covered=done||g.paused;
  el.sheet.hidden=!covered;el.drop.disabled=el.pause.disabled=covered;
  el.go.disabled=el.again.disabled=!covered;
  root.dataset.phase=covered?(done?'over':'paused'):g.phase;
  if(covered){
    const summary=done?(g.reason==='weight'?(en?'Top-heavy':'重心偏出支撑'):
      g.reason==='miss'?(en?'Missed the roof':'错过了楼顶'):(en?'Past the edge':'楼层滑出边缘')):
      (en?'Paused':'已暂停');
    const improved=done&&g.score>r.previous;
    el.title.textContent=improved?(en?'New best!':'新纪录！')+(r.previous?' +'+digits(g.score-r.previous):''):summary;
    el.subtitle.textContent=(g.height*3.2).toFixed(1)+(en?' m high':' 米')+' · '+(improved?summary:el.zone.textContent);
    for(const [id,value] of Object.entries({score:g.score,height:g.height,combo:g.peak})){
      root.querySelector('[data-now="'+id+'"]').textContent=digits(value);
      root.querySelector('[data-best="'+id+'"]').textContent=digits(r.best[id])
    }
    el.go.textContent=done?(en?'Play again':'再来一局'):(en?'Resume':'继续');
    el.again.textContent=done?(en?'Phone':'回到手机'):(en?'Restart':'重新开始');
    if(!padActive&&!window.parkViewport?.blocked&&!document.hidden)el.go.focus({preventScroll:true})
  }else{
    el.drop.focus({preventScroll:true})
  }
}
function after(r,event){
  if(current!==r)return;
  const g=r.g;
  playTone(event,g);
  if(event==='land'){
    r.best=record(r.owner,g);renderHud(r);
    r.el.live.textContent=g.height+(r.en?' floors, ':' 层，')+g.score+(r.en?' points':' 分');
  }else if(event==='over')buttons(r)
}
function syncPhase(r){
  const {el,g,en,root}=r;
  const input=padActive?'pad':touchUI?'touch':'key';
  if(g.paused||g.phase==='over'||r.stamp===g.phase&&r.input===input)return;
  root.dataset.phase=r.stamp=g.phase;r.input=input;
  const message=g.phase==='swing'?(en?'Drop':'落下'):
    g.phase==='fall'?(en?'Falling':'下落中'):
    g.phase==='settle'?(en?'Landed':'已落稳'):(en?'Tipping':'倾倒中');
  el.action.textContent=message;
  el.hint.textContent=g.phase==='swing'?(padActive?'A':touchUI?(en?'Tap':'轻触'):(en?'E / Space':'E / 空格')):'';
  el.tip.hidden=g.phase!=='swing'||g.height>0&&!g.hook.correct;
  if(!el.tip.hidden)el.tip.textContent=g.height===0?
    (en?'Line up the arrow with the green mark':'对准绿色标记放下楼层'):
    g.hook.correct<0?(en?'Balance to the left':'重心偏右，往左放'):(en?'Balance to the right':'重心偏左，往右放');
  el.drop.setAttribute('aria-label',message)
}
function queue(r){
  if(r.frame||r!==current||r.g.paused||r.g.phase==='over')return;
  r.frame=requestAnimationFrame(stamp=>{
    r.frame=0;
    if(!active(r))return;
    const dt=Math.max(0,(stamp-r.tick)*.001);r.tick=stamp;
    SkyPhysics.advance(r.g,dt);r.art.paint(r.g,r.en);syncPhase(r);queue(r)
  })
}
function suspend(r){
  if(!active(r)||r.g.paused||r.g.phase==='over')return;
  r.g.paused=true;cancelAnimationFrame(r.frame);r.frame=0;buttons(r)
}
function start(r,retry=false){
  if(!active(r))return;
  if(retry){r.previous=r.best.score;r.g=SkyPhysics.create(e=>after(r,e))}
  r.g.paused=false;r.stamp='';r.tick=performance.now();
  renderHud(r);buttons(r);syncPhase(r);r.art.paint(r.g,r.en);queue(r)
}
function primary(r){
  if(!active(r)||r.g.paused||r.g.phase!=='swing')return;
  bootSound();SkyPhysics.release(r.g);syncPhase(r)
}
function leave(){
  const r=current;if(!r)return;current=null;
  cancelAnimationFrame(r.frame);r.frame=0;r.observer.disconnect();
  document.removeEventListener('visibilitychange',r.visibility);
  window.removeEventListener('park-viewport',r.visibility);
  if(r.g.phase!=='over'&&(r.g.height||r.g.phase!=='swing')){
    r.g.paused=true;r.g.emit=()=>{};
    resume={owner:r.owner,g:r.g,previous:r.previous}
  }else resume=null
}
if(typeof MiniExit!=='undefined')MiniExit.bind('phone',()=>{
  const r=current;
  if(!r||!active(r))return;
  return {title:['退出叠到天外？','Leave Sky Stack?'],
    valid:()=>current===r&&r.root.isConnected&&identity()===r.owner,
    pause(){cancelAnimationFrame(r.frame);r.frame=0},
    resume(){r.tick=performance.now();queue(r)},
    leave:()=>Online.home()}
});
function open(){
  if(current)leave();
  const owner=identity();if(owner==null)return;
  const en=!!window.parkLanguage.en;
  const row=(id,zh,english)=>'<div><span>'+(en?english:zh)+'</span><b data-now="'+id+'"></b><b data-best="'+id+'"></b></div>';
  const html='<div id="skyStack" translate="no">'+
    '<canvas aria-hidden="true"></canvas>'+
    '<div class="skyHud"><div><span>'+(en?'Score':'得分')+'</span><b id="sky-score"></b></div>'+
    '<div><span>'+(en?'Height':'高度')+'</span><b id="sky-level"></b></div>'+
    '<div><span>'+(en?'Best':'最高分')+'</span><b id="sky-best"></b></div></div>'+
    '<div class="skyTags"><span id="sky-zone"></span><span id="sky-streak"></span></div>'+
    '<button type="button" id="sky-drop" aria-keyshortcuts="E Space Enter"><span id="sky-tip"></span>'+
      '<span class="skyKey"><i id="sky-hint"></i><b id="sky-action"></b></span></button>'+
    '<button type="button" id="sky-pause" aria-keyshortcuts="K" title="'+(en?'Pause · K':'暂停 · K')+'" aria-label="'+(en?'Pause':'暂停')+'"><i></i><i></i></button>'+
    '<div id="sky-sheet" hidden><div class="skyCard"><strong id="sky-title"></strong><small id="sky-subtitle"></small>'+
      '<div class="skyTable"><div><span></span><span>'+(en?'Run':'本局')+'</span><span>'+(en?'Best':'最佳')+'</span></div>'+
      row('score','得分','Score')+row('height','楼层','Floors')+row('combo','连击','Combo')+'</div>'+
      '<div class="skyButtons"><button type="button" class="onBtn primary" id="sky-go"></button>'+
      '<button type="button" class="onBtn" id="sky-again"></button></div></div></div>'+
    '<output id="sky-live" aria-live="polite"></output></div>';
  const host=Online.phone(en?'Sky Stack':'叠到天外',html,Online.home);
  const root=host?.querySelector('#skyStack');
  if(!root)return;
  const el={};
  for(const node of root.querySelectorAll('[id^="sky-"]'))el[node.id.slice(4)]=node;
  const previous=resume?.owner===owner?resume:null;resume=null;
  const r=current={root,owner,en,el,frame:0,art:skyIllustration(root.querySelector('canvas')),best:record(owner)};
  r.previous=previous?.previous??r.best.score;
  r.g=previous?.g||SkyPhysics.create();r.g.emit=event=>after(r,event);
  r.observer=new ResizeObserver(()=>{if(active(r)){r.art.resize();r.art.paint(r.g,en)}});
  r.observer.observe(root);
  r.visibility=()=>{
    if(!active(r))return;
    if(document.hidden||window.parkViewport?.blocked)suspend(r);
    else if(r.g.paused&&!padActive)r.el.go.focus({preventScroll:true})
  };
  document.addEventListener('visibilitychange',r.visibility);
  window.addEventListener('park-viewport',r.visibility);
  el.drop.onpointerdown=e=>{
    if(e.button!==0||e.isPrimary===false)return;
    e.preventDefault();primary(r)
  };
  // A real touch already fired on contact. A gamepad, switch device or
  // keyboard generates a click without pointer detail instead.
  el.drop.onclick=e=>{if(!e.detail&&!e.pointerType)primary(r)};
  el.pause.onclick=()=>suspend(r);
  el.go.onclick=()=>start(r,r.g.phase==='over');
  el.again.onclick=()=>{if(active(r)){if(r.g.phase==='over')Online.home();else start(r,true)}};
  if(previous){renderHud(r);buttons(r);r.art.paint(r.g,en)}
  else start(r)
}
function key(e){
  const r=current;
  if(!active(r)||e.isComposing||e.keyCode===229||e.metaKey||e.altKey||e.ctrlKey||
     e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName))return false;
  const k=e.code;
  if(['Escape','KeyP','Tab'].includes(k))return false;
  if(k==='KeyE'){
    // Match the drop button only. Space and Enter keep their native
    // behaviour when the pause or restart buttons have keyboard focus.
    const target=e.target?.closest?.('button');
    if(target&&!r.root.contains(target))return false;
    if(!e.repeat&&!e.shiftKey)primary(r);
    return true
  }
  if(k==='Space'||k==='Enter'||k==='NumpadEnter'){
    const target=e.target?.closest?.('button');
    if(target&&!r.root.contains(target))return false;
    if(!e.repeat){
       if(target&&!target.disabled)target.click();
       else if(r.g.paused||r.g.phase==='over')r.el.go.click();
       else primary(r)
    }
    return true
  }
  if(k==='KeyK'||k==='Pause'){
    if(!e.repeat){if(r.g.paused)start(r);else suspend(r)}
    return true
  }
  if(k==='KeyR'){
    if(!e.repeat&&(r.g.paused||r.g.phase==='over'))start(r,true);
    return true
  }
  return /^(Key|Digit|Arrow|Numpad)/.test(k)
}
