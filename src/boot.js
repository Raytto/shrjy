
(function(){
 const track=document.getElementById('loadTrack'),tip=document.getElementById('mobileTip'),label=document.getElementById('loading');
 // iPadOS can request a desktop site and present a Macintosh user agent.
 // A narrow window or touch support alone also occurs on desktop PCs.
 const ua=navigator.userAgent,device=navigator.userAgentData;
 const ipad=navigator.maxTouchPoints>1&&(/Macintosh/i.test(ua)||navigator.platform==='MacIntel');
 const small=ipad||/Android|iPhone|iPod|iPad|IEMobile/i.test(ua)||device?.mobile===true||device?.platform==='Android';
 tip.hidden=!small;
 window.parkMobileDevice=small;
 // iPadOS can expose a desktop UA. WebKit can ignore the viewport zoom
 // limit, even for a game. Use manipulation on the root, then handle only
 // native zoom gestures. Never delay or replay a game button's click.
 const appleTouch=ipad||/iPhone|iPod|iPad/i.test(ua);
 window.parkAppleMobile=appleTouch;
 if(appleTouch&&!navigator.deviceMemory)window.parkMemorySaver=true;
 if(appleTouch){
   const root=document.documentElement,vv=window.visualViewport;
   const enlarged=()=>vv?.scale>1.015;
   const listen=(type,fn)=>addEventListener(type,fn,{capture:true,passive:false});
   let candidate=null,last=null;
   function resetTap(){candidate=last=null}
   function syncZoom(){
     // If Safari restored an already magnified tab, let the player pinch
     // back to actual size anywhere, even over a joystick or a canvas.
     if(root.classList.toggle('native-magnified',!!enlarged()))resetTap()
   }
   vv?.addEventListener('resize',syncZoom);syncZoom();
   addEventListener('pagehide',resetTap);
   addEventListener('pageshow',syncZoom);
   const typing=e=>e.target.closest?.('input,textarea,select,[contenteditable=true]');
   for(const type of ['gesturestart','gesturechange','gestureend','dblclick']){
     listen(type,e=>{
       if(e.cancelable&&!enlarged()&&!typing(e))e.preventDefault()
     })
   }
   // The world and atlas consume pointerup, not compatibility clicks.
   // Older WebKit can still try to smart-magnify the second canvas tap.
   listen('touchstart',e=>{
     if(enlarged()||e.touches.length!==1||!e.target.matches?.('#world,#atlasCanvas'))return resetTap();
     const t=e.touches[0];
     candidate={node:e.target,id:t.identifier,x:t.clientX,y:t.clientY,start:e.timeStamp}
   });
   addEventListener('touchmove',e=>{
     const a=candidate,t=e.touches[0];
     if(a&&(e.touches.length!==1||Math.hypot(t.clientX-a.x,t.clientY-a.y)>10))resetTap()
   },{capture:true,passive:true});
   addEventListener('touchcancel',resetTap,true);
   listen('touchend',e=>{
     const a=candidate,t=e.changedTouches[0];candidate=null;
     if(!a||e.touches.length||!t||e.target!==a.node||a.id!==t.identifier||
        e.timeStamp-a.start>350||Math.hypot(t.clientX-a.x,t.clientY-a.y)>10)return resetTap();
     if(last&&last.node===a.node&&e.timeStamp-last.end<360&&Math.hypot(a.x-last.x,a.y-last.y)<38&&e.cancelable)e.preventDefault();
     last={...a,end:e.timeStamp}
   })
 }
 // The public link chooses a starting language. A bare URL always opens
 // in Chinese, including on an English OS. No saved preference is required.
 const langURL=new URL(location.href);
 let english=/^en(?:-\w+)?$/i.test(langURL.searchParams.get('lang')||''),stage='',revision='';
 const words={
  '准备进入天府软件园':'Entering 天府软件园','加载地标和材质':'Loading landmarks and materials',
  '铺设道路和河流':'Building roads and rivers','生成建筑和街区':'Building city blocks',
  '准备光照和音效':'Setting up lighting and sound','街区就绪':'Ready to play',
  '正在升级版本':'Updating game','正在重新获取游戏文件':'Retrying download',
  '更新差异文件':'Fetching patch','合并差异文件':'Applying patch','载入游戏':'Loading','正在载入成都街区':'Loading Chengdu',
  '下载主包（解码后）':'Download (decoded)','更新游戏文件（解码后）':'Update (decoded)','重新下载（解码后）':'Retry (decoded)',
  '解压离线包':'Unpacking game','解压地图':'Unpacking map','定位城市地标':'Placing landmarks','生成地形':'Building terrain',
  '布置街道和码头':'Placing streets and docks','连接地铁与道路':'Linking roads and metro','布置沿街商铺':'Placing shops',
  '种植城市绿化':'Planting greenery','生成山地':'Building hills','整理场景物件':'Indexing scenery',
  '准备出生点附近':'Preparing your neighbourhood','准备场景材质':'Uploading textures','准备首帧':'Preparing first frame','绘制阴影':'Rendering shadows',
  '绘制倒影':'Rendering reflections','绘制街区':'Rendering streets','准备界面和音效':'Setting up interface and sound',
  '无法解压游戏，请使用新版浏览器重新打开。':'Unpacking failed. Try a recent browser.',
  '重新下载':'Downloading again','更新游戏文件':'Downloading update','检查游戏文件':'Checking game files',
  '启动 3D 场景':'Starting 3D scene','街区加载中断，请检查网络并重新加载。':'Download interrupted. Check your connection and reload.',
  '可用内存不足，请换用内存较大的设备。':'Low memory. Try a device with more memory.',
  '无法启动 WebGL 2。请在 Edge 设置的「系统和性能」中检查图形加速，重启 Edge 后重试。':'WebGL 2 is unavailable. Check graphics acceleration in Edge Settings → System and performance, then restart Edge.',
  '无法启动 WebGL 2。请检查浏览器的图形加速设置，重启浏览器后重试。':'WebGL 2 is unavailable. Check graphics acceleration in your browser and restart it.',
  '图形连接已中断，请关闭占用显卡的其他页面后重新加载。':'Graphics context lost. Close other graphics-intensive tabs and reload.',
  '街区启动中断，请重新加载。':'Startup interrupted. Please reload.'
 };
 const word=t=>{if(!english)return t;for(const key of Object.keys(words))if(t.startsWith(key))return words[key]+t.slice(key.length);return t};
 const notice=document.getElementById('updating');
 window.siegeNotice=t=>{revision=t;notice.textContent=word(t)};
 function rotationHint(){
   const wide=window.innerWidth>window.innerHeight;
   document.getElementById('landscapeHint').textContent=wide?
     (english?'Close the sidebar or widen the window to continue.':'请收起侧栏或加宽窗口，随后会自动继续。'):
     small?(english?'Turn your device sideways to continue. If needed, turn off rotation lock.':'横放设备后自动继续。若屏幕没有旋转，请关闭方向锁定。'):
     (english?'Rotate the device or widen the window to continue':'旋转设备或加宽窗口即可继续')
 }
 function labels(){
   document.documentElement.lang=english?'en':'zh-CN';
   document.title=english?'Tianfu GTA':'天府 GTA';
   document.querySelector('.loadMark b').textContent=document.title;
   document.querySelector('.loadMark em').hidden=english;
   track.setAttribute('aria-label',english?'Game loading progress':'游戏加载进度');
   document.getElementById('landscapeTitle').textContent=english?'Please use landscape':'请用横屏';
   rotationHint();
   document.getElementById('landscapeBack').textContent=english?'Choose another mode':'返回模式选择';
   document.getElementById('loadRetry').textContent=english?'Reload':'重新加载';
   label.textContent=word(stage);track.setAttribute('aria-valuetext',document.getElementById('loadPct').textContent+' '+label.textContent);window.siegeNotice(revision||'正在升级版本')
 }
 function language(value){
   if(value===english)return;
   english=value;labels();
   if(/^https?:$/.test(location.protocol)){
     try{
       const u=new URL(location.href);
       if(value)u.searchParams.set('lang','en');else u.searchParams.delete('lang');
       history.replaceState(history.state,'',u)
     }catch{}
   }
   window.dispatchEvent(new Event('park-language'))
 }
 window.parkLanguage={get en(){return english},set:language};
 document.addEventListener('click',e=>{
   const button=e.target.closest?.('[data-language]');
   if(!button||button.disabled)return;
   e.preventDefault();e.stopImmediatePropagation();language(!english)
 },true);
 labels();
 // A viewport restriction, not a device or orientation API check. Compare
 // layout dimensions rather than visualViewport (keyboard and pinch zoom).
 const gate=document.getElementById('landscapeGate'),progress=document.getElementById('landscapeProgress');
 if(gate&&window.matchMedia){
   const narrow=matchMedia('(orientation: portrait), (max-width: 559px)');
   const back=document.getElementById('landscapeBack'),mode=document.getElementById('landscapeMode');
   const pointers=new Map();
   let required=false,blocked=false,restore=null,waiting=null;
   // The cover, mode picker and its settings can be browsed at any width.
   // Keep the actual selection until rotation. No WebGL or room admission
   // is needed to show this prompt, or to go back and change one's mind.
   function browse(){
     required=false;waiting=null;update()
   }
   function enter(button,run){
     required=true;
     if(button&&narrow.matches){
       waiting={button,run,held:true};
       window.parkStep?.('rotateWait')
     }
     update();
     if(!blocked)run?.()
   }
   // Only a fresh B press can cancel a pending selection. The same button
   // must never uncover an active round or dismiss its current dialog.
   function padBack(){
     if(!waiting||!document.hasFocus())return;
     let pads;
     try{pads=navigator.getGamepads?.()}catch{return}
     const held=pads&&Array.from(pads).some(p=>p?.connected&&p.mapping==='standard'&&p.buttons[1]?.pressed);
     if(held&&!waiting.held)return browse();
     waiting.held=held
   }
   window.parkViewport={initialPortrait:matchMedia('(orientation: portrait)').matches,get blocked(){return blocked},browse,enter,padBack};
   function update(){
     const next=required&&narrow.matches;
     if(next)rotationHint();
     if(blocked===next)return;
     blocked=next;gate.hidden=!blocked;
     back.hidden=mode.hidden=!(blocked&&waiting);
     if(blocked){
       restore=waiting?.button||document.activeElement;
       mode.textContent=waiting?restore.querySelector('span').firstChild.textContent.trim():'';
       // Cancel in-flight gestures without a tap, shot, drag drop or pinch.
       for(const [id,target] of pointers){
         target.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:id}));
         if(target.hasPointerCapture?.(id))target.releasePointerCapture(id)
       }
       pointers.clear();
       gate.focus({preventScroll:true})
     }else{
       // Do not reopen a soft keyboard or replay a click on rotation.
       if(restore?.isConnected&&restore.matches('button')&&!restore.disabled)restore.focus({preventScroll:true});
       restore=null
     }
     window.dispatchEvent(new Event('park-viewport'));
     if(!blocked&&waiting){
       const selected=waiting;waiting=null;
       if(!selected.button.isConnected)return browse();
       window.parkStep?.('rotated');
       selected.run()
     }
   }
   function input(e){
     if(!blocked){
       if(e.type==='pointerdown')pointers.set(e.pointerId,e.target);
       if(e.type==='pointerup')pointers.delete(e.pointerId);
       return
     }
     e.stopImmediatePropagation();
     if(waiting){
       if(e.type==='click'&&e.target===back||e.type==='keydown'&&e.key==='Escape'){
         e.preventDefault();browse();return
       }
       if(e.type==='keydown'&&e.key==='Tab'){e.preventDefault();back.focus({preventScroll:true});return}
       if(e.target===back)return
     }
     if(appleTouch&&window.visualViewport?.scale>1.015&&e.type.startsWith('touch'))return;
     if(e.cancelable&&!e.altKey&&!e.metaKey&&!e.ctrlKey)e.preventDefault()
   }
   for(const type of ['keydown','keyup','pointerdown','pointermove','pointerup','mousedown','mouseup','mousemove','click','dblclick',
     'contextmenu','touchstart','touchmove','touchend','wheel','submit'])addEventListener(type,input,{capture:true,passive:false});
   addEventListener('pointercancel',e=>pointers.delete(e.pointerId),true);
   addEventListener('focusin',e=>{if(blocked&&e.target!==gate&&e.target!==back)gate.focus({preventScroll:true})},true);
   if(narrow.addEventListener)narrow.addEventListener('change',update);
   else narrow.addListener(update);
   addEventListener('resize',update);update()
 }
 // Allow the compositor to present each real stage, including on a file URL.
 window.siegePaint=()=>new Promise(done=>{
   if(document.hidden){done();return}
   const id=setTimeout(done,120);
   requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(id);done()}))
 });
 let fail=false;
 window.siegeBoot=function(n,t){
   if(fail)return;
   n=Math.max(0,Math.min(100,n));
   const pct=Math.floor(n);
   track.firstElementChild.style.transform='scaleX('+n/100+')';track.setAttribute('aria-valuenow',pct);
   document.getElementById('loadPct').textContent=pct+'%';stage=t;label.textContent=word(t);
   progress.textContent=pct<100?(english?'Loading ':'正在加载 ')+pct+'%':'';
   track.setAttribute('aria-valuetext',pct+'% '+label.textContent)
 };
 // Each payload is a single gzip member from this build. Count bytes copied
 // out of the inflater, including the two consecutive city data files.
 // Completion waits for stream EOF (and therefore the gzip integrity check).
 window.siegeInflate=async function(stream,size,title,start,span,prior=0,total=size){
   if(!(size>0&&prior>=0&&prior+size<=total))throw Error('Invalid unpacked length');
   const buf=new Uint8Array(size),reader=stream.getReader();
   let at=0,pct=Math.floor(prior*100/total),painted=performance.now();
   const mb=n=>(n/1e6).toFixed(3);
   function report(){
     const done=prior+at;
     window.siegeBoot(start+span*done/total,
       title+' '+pct+'%  '+mb(done)+' / '+mb(total)+' MB')
   }
   report();
   try{
     for(;;){
       const {done,value}=await reader.read();if(done)break;
       if(at+value.length>size)throw Error('Unpacked data too large');
       for(let offset=0;offset<value.length;){
         const end=Math.min(value.length,offset+Math.ceil((pct+1)*total/100)-prior-at);
         buf.set(value.subarray(offset,end),at);at+=end-offset;offset=end;
         while(pct<99&&(prior+at)*100>=(pct+1)*total){
           pct++;report();
           // Give longer inflates time to paint without forcing 100 frames.
           if(pct===50||performance.now()-painted>=16){await window.siegePaint();painted=performance.now()}
         }
       }
     }
   }finally{reader.releaseLock()}
   if(at!==size)throw Error('Incomplete unpacked data');
   pct=Math.floor((prior+at)*100/total);report();await window.siegePaint();
   return buf
 };
 window.siegeFail=function(t,code='startup'){
   if(fail||document.getElementById('splash').hidden&&!document.body.classList.contains('inTransit'))return;
   window.parkViewport?.browse();
   document.getElementById('splash').hidden=false;
   document.body.classList.remove('inTransit','streetLoading');document.getElementById('splash').dataset.stage='error';
   window.parkStartIssue={code};
   if(code==='webgl2')t=/Edg\//.test(ua)?
     '无法启动 WebGL 2。请在 Edge 设置的「系统和性能」中检查图形加速，重启 Edge 后重试。':
     '无法启动 WebGL 2。请检查浏览器的图形加速设置，重启浏览器后重试。';
   if(code==='context-lost')t='图形连接已中断，请关闭占用显卡的其他页面后重新加载。';
   fail=true;stage=t||'街区启动中断，请重新加载。';label.textContent=word(stage);
   track.hidden=notice.hidden=true;document.getElementById('loadPct').textContent='';
   progress.textContent=label.textContent;
   tip.hidden=true;const retry=document.getElementById('loadRetry');retry.hidden=false;retry.onclick=()=>location.reload()
 };
 // Login can stay open after the city reaches 100%. An optional callback
 // or a browser extension failing there must not replace a working dialog.
 // Observe only the main script, including failure to parse/execute it.
 window.siegeWatch=function(){
   if(!window.siegeStartup){window.siegeFail();return}
   window.siegeStartup.catch(error=>{
     console.error('Street startup failed',error);
     window.siegeFail()
   })
 };
 window.siegeBoot(0,'准备进入天府软件园')
})();
