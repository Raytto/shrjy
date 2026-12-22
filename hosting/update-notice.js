// Hosted only. A visit heartbeat normally carries the release; HEAD also
// works when analytics is unavailable. Neither probe creates another visit.
const parkUpdate=(()=>{
  const ignored=new Set(),pads=new Map(),pointers=new Set();
  let current='',target='',newest=-1,checked=0,probing=false,pendingSince=0;
  let box,keep,upgrade,detail,status,restore,confirmation;
  const valid=id=>typeof id==='string'&&/^V\d+\.\d+\.\d+-[0-9a-f]{16}$/.test(id);
  const open=()=>!!box?.open;
  let maintenanceBox=null;
  function maintenance(message){
    if(maintenanceBox||!Number.isFinite(message?.until)||!Number.isFinite(message?.now))return;
    if(open()){stopCheck();box.close();restore=null}
    cancelInput();leaveLook();updateSound();
    const en=!!window.parkLanguage?.en;
    const node=maintenanceBox=document.createElement('dialog');
    node.id='parkMaintenance';node.setAttribute('aria-labelledby','parkServiceTitle');
    node.innerHTML='<h2 id="parkServiceTitle"></h2><p></p><time></time><small></small><button type="button" hidden></button>';
    const title=node.querySelector('h2'),hint=node.querySelector('p'),time=node.querySelector('time');
    const eta=node.querySelector('small'),resume=node.querySelector('button');
    title.textContent=en?'Server maintenance':'在线服务维护中';
    hint.textContent=en?'Online play is paused. This page will let you know when service resumes.':'街区和吃鸡战场暂时停服。保留这个页面，维护完成后会提醒你。';
    resume.textContent=en?'Refresh and return':'刷新并重新进入';
    resume.onclick=()=>{if(!resume.hidden)location.reload()};
    node.addEventListener('cancel',e=>e.preventDefault());
    document.body.appendChild(node);node.showModal();
    let deadline=0,extended=false,done=false;
    function tick(){
      if(done)return;
      const now=Date.now();
      if(deadline<=now){
        deadline+=300000*(1+Math.floor((now-deadline)/300000));extended=true
      }
      const s=Math.ceil((deadline-now)/1000);
      time.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
      const at=new Date(deadline).toLocaleTimeString(en?'en-GB':'zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
      eta.textContent=(en?(extended?'Maintenance extended · ETA ':'Estimated return '):(extended?'维护顺延 · 预计恢复时间 ':'预计恢复时间 '))+at
    }
    function align(m){
      if(!Number.isFinite(m?.until)||!Number.isFinite(m?.now))return;
      deadline=Date.now()+Math.min(300000,Math.max(0,m.until-m.now));extended=m.until-m.startedAt>300000;tick()
    }
    align(message);
    const timer=setInterval(tick,250);
    let polling=false;
    async function poll(){
      if(polling||done)return;
      polling=true;
      const ctl=new AbortController(),limit=setTimeout(()=>ctl.abort(),4500);
      try{
        const r=await fetch('/online/status',{cache:'no-store',credentials:'omit',mode:'same-origin',referrerPolicy:'no-referrer',redirect:'error',signal:ctl.signal});
        if(!r.ok)return;
        const info=await r.json();
        if(info.maintenance)align(info.maintenance);
        // An unreachable host, proxy error or malformed status never means done.
        else if(info.maintenance===null&&info.version>=1&&info.cap>0){
          done=true;clearInterval(timer);clearInterval(check);
          document.removeEventListener('visibilitychange',poll);window.removeEventListener('online',poll);
          title.textContent=en?'Service restored':'维护完成';
          hint.textContent=en?'Refresh to load the current version and rejoin.':'在线服务已恢复。请刷新页面，载入新版本后重新进入。';
          time.hidden=eta.hidden=true;resume.hidden=false;resume.focus({preventScroll:true})
        }
      }catch{}finally{polling=false;clearTimeout(limit)}
    }
    const check=setInterval(poll,2600);
    document.addEventListener('visibilitychange',poll);window.addEventListener('online',poll);
  }

  function observe(id,started){
    if(!valid(id)||started<newest)return;
    newest=started;checked=performance.now();
    const next=id===current||ignored.has(id)?'':id;
    if(next===target)return;
    target=next;pendingSince=checked;
    if(!open())return;
    if(!target)close(false);
    else{
      stopCheck();
      describe();
      choose(keep);pads.clear()
    }
  }
  async function probe(signal){
    const r=await fetch('/',{method:'HEAD',mode:'same-origin',cache:'no-store',
      credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal});
    const id=r.headers.get('X-Park-Build');
    if(r.status!==200||!valid(id))throw Error('release unavailable');
    return id
  }
  async function refresh(){
    const started=performance.now();
    if(document.hidden||probing||confirmation||started-checked<2500)return;
    probing=true;
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),5500);
    try{observe(await probe(ctl.signal),started)}catch{
      // A failed connection is not a release and must not block play.
    }finally{clearTimeout(timer);probing=false}
  }
  function ready(){
    const mark=document.querySelector('meta[name="park-build"]')?.content;
    current=document.getElementById('loadVersion').textContent.trim()+'-'+mark;
    if(!valid(current))return;
    checked=performance.now();
    window.parkBuildSeen=observe;
    addEventListener('online',refresh);
    addEventListener('focus',refresh);
    addEventListener('pageshow',e=>{if(e.persisted)refresh()});
    document.addEventListener('visibilitychange',refresh);
    setInterval(()=>{if(performance.now()-checked>29000)refresh()},30000)
  }
  function stopCheck(){
    confirmation?.abort();confirmation=null;
    upgrade.disabled=false;upgrade.textContent='立即更新';status.textContent=''
  }
  async function confirmUpdate(){
    if(!open()||!target||confirmation)return;
    const allowed=target,started=performance.now();
    const ctl=confirmation=new AbortController(),timer=setTimeout(()=>ctl.abort(),5500);
    upgrade.disabled=true;upgrade.textContent='正在检查…';
    status.textContent='';
    try{
      const id=await probe(ctl.signal);
      if(confirmation!==ctl||!open()||allowed!==target)return;
      observe(id,started);
      // Do not refresh after cancellation, a rollback or a second release.
      if(open()&&confirmation===ctl&&id===allowed&&target===allowed){
        upgrade.textContent='正在更新…';
        location.reload()
      }else if(confirmation===ctl)stopCheck();
    }catch{
      if(confirmation===ctl){
        stopCheck();
        status.textContent=window.chrome?.webview?
          (window.parkLanguage?.en?'Update failed. Download again at tfgta.com.':'更新失败，请访问 tfgta.com 重新下载。'):
          '暂时无法确认新版本，进度已保留。请重试或继续玩。'
      }
    }finally{clearTimeout(timer)}
  }
  function create(){
    box=document.createElement('dialog');
    box.id='parkUpdate';
    box.setAttribute('aria-labelledby','parkUpdateTitle');
    box.setAttribute('aria-describedby','parkVersion parkReset');
    box.innerHTML=`<header>
      <svg aria-hidden="true" viewBox="0 0 36 36" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M31 14a13.5 13.5 0 1 0-.6 10M31 6v8h-8M18 12v12m-5-5 5 5 5-5"/></svg>
      <div><h2 id="parkUpdateTitle">游戏有更新</h2><small id="parkVersion"></small></div>
    </header>
    <p id="parkReset">是否立即更新？<br><strong>更新后，本局进度会重置。</strong><br>选择“继续玩”可保留当前进度。</p>
    <div role="status"></div>
    <footer><button type="button" autofocus>继续玩</button><button type="button">立即更新</button></footer>`;
    [keep,upgrade]=box.querySelectorAll('button');
    detail=box.querySelector('small');status=box.querySelector('[role=status]');
    keep.addEventListener('click',()=>close(true));
    upgrade.addEventListener('click',confirmUpdate);
    box.addEventListener('cancel',e=>{e.preventDefault();close(true)});
    document.body.appendChild(box)
  }
  function describe(){
    const version=target.split('-')[0],from=current.split('-')[0];
    detail.textContent=version===from?version+' · 新补丁':from+' → '+version
  }
  // A separate top layer leaves the current menu, board and race in place.
  // Freeze the game loop as well as the ordinary world simulation.
  function show(){
    if(!box)create();
    describe();
    restore={paused,freeCursor,armed,denied,locked:document.pointerLockElement===canvas,
      focus:document.activeElement};
    paused=true;cancelInput();leaveLook(true);updateSound();
    box.showModal();
    choose(keep);
    pads.clear()
  }
  function close(defer){
    if(!open())return;
    if(defer&&target)ignored.add(target);
    target='';stopCheck();box.close();
    paused=restore.paused;freeCursor=restore.freeCursor;
    armed=restore.armed;denied=restore.denied;prev=performance.now();
    if(restore.focus?.isConnected)restore.focus.focus({preventScroll:true});
    resetMouseDelta();syncLook();updateSound();
    if(restore.locked&&!gate&&!paused&&!padActive&&!document.hidden){
      if(defer)playMouse(true);
      else denied=true
    }
    restore=null;pads.clear()
  }
  function choose(button,withPad=false){
    if(button.disabled)button=keep;
    for(const b of [keep,upgrade])b.classList.toggle('padFocus',withPad&&b===button);
    button.focus({preventScroll:true})
  }
  function key(e){
    if(maintenanceBox){
      e.stopImmediatePropagation();
      if(e.key==='Escape')e.preventDefault();
      return
    }
    if(!open())return;
    e.stopImmediatePropagation();
    if(e.type!=='keydown'||e.ctrlKey||e.metaKey||e.altKey)return;
    e.preventDefault();
    if(e.repeat)return;
    const k=e.key||e.code;
    if(k==='Escape')close(true);
    else if(k==='Tab')choose(document.activeElement===keep?upgrade:keep);
    else if(k==='ArrowLeft'||k==='ArrowUp')choose(keep);
    else if(k==='ArrowRight'||k==='ArrowDown')choose(upgrade);
    else if(k==='Enter'||k===' '||k==='Space'||k==='NumpadEnter')(document.activeElement===upgrade?upgrade:keep).click()
  }
  addEventListener('keydown',key,true);addEventListener('keyup',key,true);
  // The first heartbeat can return between pointerdown and the actual click
  // on Play. Finish that gesture before the dialog makes the page inert.
  addEventListener('pointerdown',e=>{if(!open())pointers.add(e.pointerId)},true);
  for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>pointers.delete(e.pointerId),true);
  addEventListener('blur',()=>{pointers.clear();pads.clear()});
  // Do not switch input mode or deliver held input to the game under the dialog.
  for(const type of ['pointerdown','mousemove','wheel'])addEventListener(type,e=>{
    if(open())e.stopImmediatePropagation()
  },{capture:true,passive:true});
  function padInput(){
    if(!document.hasFocus())return;
    let devices;
    try{devices=navigator.getGamepads?.()}catch{return}
    if(!devices)return;
    for(const p of devices){
      if(!p||p.connected===false||!p.buttons||!p.axes)continue;
      if(p.mapping!=='standard'&&(p.mapping||p.buttons.length<16||p.axes.length!==4))continue;
      const down=i=>p.buttons[i]?.pressed;
      const x=p.axes[0]||0,y=p.axes[1]||0;
      const dir=down(14)||down(12)||x<-.55||y<-.55?-1:down(15)||down(13)||x>.55||y>.55?1:0;
      const action=down(1)?'back':down(0)?'ok':'';
      const old=pads.get(p.index);
      const pending=old&&action?(action===old.action?old.pending:
        action==='ok'&&document.activeElement===upgrade?'upgrade':'keep'):'';
      pads.set(p.index,{dir,action,pending});
      if(!old)continue;
      if(dir&&dir!==old.dir)choose(dir<0?keep:upgrade,true);
      // Release before resuming so the same press never enters the game.
      if(!action&&old.pending){
        (old.pending==='upgrade'&&document.activeElement===upgrade?upgrade:keep).click();
        return
      }
    }
  }
  function frame(){
    if(maintenanceBox)return true;
    if(!open()){
      if(!target||document.hidden||requesting||gate==='ideas'||!$('splash').hidden)return false;
      // A held touch stick or mouse button must not suppress updates forever.
      if(pointers.size&&performance.now()-pendingSince<1200)return false;
      show()
    }
    padInput();return true
  }
  return {ready,frame,open:()=>!!maintenanceBox||open(),maintenance}
})();
