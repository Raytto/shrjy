
// Hosted build only. No key codes, pointer coordinates, account details or raw
// gameplay data are sent. Cumulative values are monotonic, including pagehide.
(function(){
 const visit='__VISIT_PROOF__';
 if(visit.length!==57 || !/^([a-f0-9]{24})\.([a-f0-9]{32})$/.test(visit))return;
 // The mode selector can also be reached by a bookmark. Count its download
 // clicks without inventing a landing page visit or a play click.
 let pickerSequence=0;
 function pickerDownload(e){
   if(!e.isTrusted||e.type==='auxclick'&&e.button!==1||!e.target.closest?.('a.pcDownload'))return;
   const body=JSON.stringify({page:visit,seq:++pickerSequence,lang:document.documentElement.lang==='en'?'en':'zh',
     action:e.defaultPrevented?'picker-blocked':'picker-download'});
   const path='/api/visit?home=1';
   try{if(navigator.sendBeacon?.(path,body))return}catch{}
   try{fetch(path,{method:'POST',body,keepalive:true,mode:'same-origin'}).catch(()=>{})}catch{}
 }
 document.addEventListener('click',pickerDownload);
 document.addEventListener('auxclick',pickerDownload);
 // A suggestion is sent only by the form's Submit button. The downloadable
 // build has no transport and never attempts to post to a different origin.
 window.submitParkIdea=async(content,signature)=>{
   const body=JSON.stringify({visit,content,signature});
   if(new TextEncoder().encode(body).length>2048)return {status:'size'};
   const controller=new AbortController(),id=setTimeout(()=>controller.abort(),10000);
   try{
    const r=await fetch('/api/visit?feedback=1',{method:'POST',mode:'same-origin',credentials:'same-origin',
      redirect:'error',referrerPolicy:'origin',headers:{'Content-Type':'application/json'},body,signal:controller.signal});
    if(!r.headers.get('Content-Type')?.includes('application/json'))return {status:r.status===413?'size':'busy'};
    const result=await r.json();
    if(result.status==='saved'&&r.status!==201)return {status:'busy'};
    return result
   }finally{clearTimeout(id)}
 };
 let before=performance.now(),live=0,shown=0,played=false,touched=-1e9,ready=false,seq=0,lastSend=before;
 let frozen=false,front=!document.hidden&&document.hasFocus();
 // Batch adjacent milestones. Resend the full set until acknowledged, including
 // on pagehide, so a lost or reordered POST cannot erase a previous step.
 const steps=new Set(['script']);
 if(window.parkViewport?.initialPortrait)steps.add('portrait');
 let pending=0,ack=0;
 window.parkStep=step=>{
   if(steps.has(step))return;
   steps.add(step);
   if(!pending)pending=setTimeout(()=>{pending=0;if(!frozen)send(ready?'tick':'loading')},180)
 };
 function sample(){
   const t=performance.now(),delta=Math.max(0,Math.min(t-before,3500));before=t;
   const game=window.parkPresence;
   const was=ready;ready=ready||typeof game==='function';
   if(front&&!frozen){
      shown+=delta;
      if(played&&ready&&t-touched<120000&&game())live+=delta;
   }
   return ready&&!was
 }
 function send(why,final=false){
   sample();lastSend=performance.now();
   const count=steps.size;
   const body=JSON.stringify({visit,seq:++seq,ready:ready?1:0,played:played?1:0,ms:Math.round(live),shown:Math.round(shown),why,
     ...(count>ack?{steps:[...steps]}:{})});
   try{
    // Keep the same origin-only policy on pagehide. sendBeacon inherits
    // no-referrer from the page and can send a null Origin in WebKit.
    const started=lastSend;
    fetch('/api/visit',{method:'POST',mode:'same-origin',redirect:'error',referrerPolicy:'origin',credentials:'same-origin',keepalive:true,body})
     .then(r=>{if(r.status===204){
       ack=Math.max(ack,count);
       if(!final)window.parkBuildSeen?.(r.headers.get('X-Park-Build'),started)
     }})
     .catch(()=>{})
   }catch(_){}
 }
 const focus=()=>{sample();front=!document.hidden&&document.hasFocus()};
 addEventListener('focus',focus);
 addEventListener('blur',()=>{sample();front=false;if(performance.now()-lastSend>900)send('blur',true)});
 document.addEventListener('visibilitychange',()=>{focus();if(document.hidden&&!frozen)send('hidden',true)});
 addEventListener('pagehide',()=>{sample();frozen=true;send('exit',true)});
 addEventListener('pageshow',e=>{if(e.persisted){frozen=false;before=performance.now();focus();send('resume')}});
 function interact(e){
   if(!e.isTrusted||!window.parkPresence)return;
   sample();touched=before;front=!document.hidden&&document.hasFocus();
   if(!steps.has('playing')&&(steps.has('soloIn')||steps.has('streetIn')||steps.has('arenaIn'))&&window.parkPresence())
     window.parkStep('playing');
   if(!played){played=true;send('start')}
 }
 addEventListener('keydown',interact,true);
 addEventListener('pointerdown',interact,true);
 addEventListener('pointermove',e=>{if(played&&e.isTrusted)touched=performance.now()},{capture:true,passive:true});
 send('loading');
 setInterval(()=>{if(!frozen&&(sample()||front&&performance.now()-lastSend>14500))send(ready?'tick':'loading')},1000)
})();


(function(){
  const update=window.siegeBoot,originalFail=window.siegeFail;
  const step=name=>window.parkStep?.(name);
  const fail=window.siegeFail=(message,code)=>{
    step(['network','memory','webgl2','context-lost','unpack'].includes(code)?code:'startup');
    originalFail(message,code);
    // A lost context or allocation failure can precede the recovery marker.
    // Keep the ordinary retry for network and WebGL capability failures.
    const retry=document.getElementById('loadRetry');
    if(!retry||retry.hidden||window.parkMemorySaver||document.getElementById('retryLite')||
       ['network','webgl2','unpack'].includes(code))return;
    const button=document.createElement('button');
    button.id='retryLite';button.type='button';
    const label=()=>button.textContent=window.parkLanguage?.en?'Try lightweight mode':'用轻量模式重试';
    label();addEventListener('park-language',label);
    button.onclick=()=>{
      const url=new URL(location.href);url.searchParams.set('lite','1');
      step('liteRetry');location.replace(url.href)
    };
    retry.after(button)
  };
  let last=performance.now();
  window.siegePaint=()=>new Promise(ok=>{
    let fired=false;
    const done=()=>{if(fired)return;fired=true;ok()};
    if(document.hidden)return done();
    requestAnimationFrame(()=>requestAnimationFrame(done));setTimeout(done,120)
  });
  // WebKit can terminate a tab before reporting context loss. Only mark
  // an actual attempt to enter the scene. No account or URL is stored.
  const recoveryKey='tfgta.start',mobile=!!window.parkMobileDevice;
  let interrupted=false,started='';
  if(mobile)try{
    const previous=Number(sessionStorage.getItem(recoveryKey)),age=Date.now()-previous;
    interrupted=previous>0&&age>=0&&age<15*60*1000;
    sessionStorage.removeItem(recoveryKey)
  }catch{}
  const requestedLite=/(?:^|[?&])lite=1(?:&|$)/.test(window.location?.search||'');
  // Some mobile browsers reject a large allocation before the first
  // scene marker can be written. Start small on those devices.
  const lowMemory=mobile&&globalThis.navigator?.deviceMemory>0&&navigator.deviceMemory<=3;
  window.parkMemorySaver=!!(interrupted||requestedLite||lowMemory);
  window.parkBeginScene=()=>{
    if(!mobile||started)return;
    started=String(Date.now());
    try{sessionStorage.setItem(recoveryKey,started)}catch{}
  };
  function settled(){
    if(!started)return;
    try{if(sessionStorage.getItem(recoveryKey)===started)sessionStorage.removeItem(recoveryKey)}catch{}
    started=''
  }
  if(!window.WebGL2RenderingContext){fail('','webgl2');return}
  if(window.parkMemorySaver)step(requestedLite?'liteManual':interrupted?'liteRecovery':'liteAuto');
  // The picker runs before renderer allocation. Switch in place so choosing
  // a smaller scene does not restart the visit or re-download the game.
  if(mobile&&!window.parkMemorySaver){
    window.parkUseLite=()=>{
      window.parkMemorySaver=true;window.parkUseLite=null;step('liteManual');
      const title=document.getElementById('pauseTitle');
      if(title)title.textContent='轻量模式';
      document.querySelector('.modeSelect [data-lite]')?.remove();
      document.getElementById('joinOnline')?.focus({preventScroll:true})
    };
    document.addEventListener('click',e=>{
      if(!window.parkUseLite||!e.target.closest?.('.modeSelect [data-lite]'))return;
      e.preventDefault();e.stopImmediatePropagation();window.parkUseLite()
    },true)
  }
  const beginScene=window.parkBeginScene;
  window.parkBeginScene=()=>{window.parkUseLite=null;step('sceneStart');beginScene()};
  const size=__SIZE__,sha='__HASH__',src='/__ASSET__';
  const began=performance.now(),counts={};
  let reporting=true,stage='';
  function hit(k,n=1){if(reporting)counts[k]=(counts[k]||0)+Math.max(0,Math.round(n))}
  function report(ok){
    if(!reporting)return;
    hit(ok?'ok':'fail');hit('ms',Math.min(3600000,performance.now()-began));reporting=false;
    // One anonymous summary after verification. Failure to report must
    // never delay execution, trigger retries or affect package sharing.
    try{
      if(!window.location||window.top!==window)return;
      fetch(new URL('/online/status?package=1',window.location.origin).href,{method:'POST',mode:'cors',credentials:'omit',
        referrerPolicy:'origin',redirect:'error',keepalive:true,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({build:sha.slice(0,16),counts})}).catch(()=>{})
    }catch{}
  }
  /* @include peer-distribution */
  let peers;
  // This one non-identifying value is shared by all clients on the same release.
  // Write it only on successful startup. The previous site's version is a fallback
  // for players coming from the build that predated the marker.
  const current=document.getElementById('loadVersion').textContent.trim();
  const id=current+'-__FINGERPRINT__', key='__Host-shrjy-build=';
  const previous='__EARLIER_GAME__';
  let lastGood='';
  try{
    const raw=document.cookie.split(';').map(t=>t.trim()).find(t=>t.startsWith(key));
    if(raw&&/^V\d+\.\d+\.\d+-[0-9a-f]{16}$/.test(raw.slice(key.length)))lastGood=raw.slice(key.length);
  }catch{}
  const returning=!!lastGood||/^V\d+\.\d+\.\d+$/.test(previous);
  const upgrading=lastGood?lastGood!==id:returning&&previous!==current;
  const notice=document.getElementById('updating');
  notice.hidden=!upgrading;
  const old=(lastGood||previous).split('-')[0];
  const status=text=>window.siegeNotice?window.siegeNotice(text):notice.textContent=text;
  if(upgrading)status('正在升级版本'+(old&&old!==current?'　'+old+' → '+current:''));
  const shown=window.siegeBoot;
  window.siegeBoot=(n,message)=>{
    shown(n,message);
    if(n!==100||document.getElementById('loadRetry').hidden===false)return;
    if(started){
      // Rendering the first frames can cost more than preparing the city.
      setTimeout(settled,30000);
      addEventListener('pagehide',settled,{once:true})
    }
    try{document.cookie=key+id+'; Path=/; Max-Age=31536000; SameSite=Lax; Secure'}catch{}
  };
  const updates=__CITY_DELTAS__,opts={credentials:'omit',mode:'same-origin'};
  // Fetch has already undone HTTP content encoding. The signed manifest
  // and the progress numerator both count decoded bytes, even on cache hits.
  const mb=n=>(n/1e6).toFixed(3);
  async function download(path,length,message,reload=false){
    const ctl=new AbortController();
    const t=performance.now(),kind=path===src?'full':'patch';
    last=performance.now();
    const timer=setInterval(()=>{if(performance.now()-last>41000)ctl.abort()},2500);
    try{
      const total=mb(length);
      let visible='';
      function progress(at){
        const received=mb(at);
        if(received===visible&&at!==length)return;
        visible=received;
        update(80*at/length,message+'  '+received+' / '+total+' MB')
      }
      progress(0);
      step('fetchStart');
      const res=await fetch(path,{...opts,signal:ctl.signal,cache:reload?'reload':'default'});
      if(!res.ok)throw Error('asset');
      if(!res.body?.getReader){
        const bytes=new Uint8Array(await res.arrayBuffer());
        hit(kind+'Bytes',bytes.length);
        if(bytes.length!==length)throw Error('size');
        step('firstByte');step('bodyRead');progress(length);return bytes
      }
      const read=res.body.getReader(),bytes=new Uint8Array(length);
      let at=0;
      for(;;){
        const {value,done}=await read.read();if(done)break;
        if(!at&&value.length)step('firstByte');
        hit(kind+'Bytes',value.length);
        if(at+value.length>length)throw Error('size');
        bytes.set(value,at);at+=value.length;last=performance.now();
        progress(at)
      }
      if(at!==length)throw Error('size');
      step('bodyRead');
      return bytes
    }catch(e){hit(ctl.signal.aborted?'timeout':e.message==='size'?'checkFail':'networkFail');throw e}
    finally{clearInterval(timer);hit(kind+'Ms',performance.now()-t)}
  }
  async function matches(bytes,expected=sha,length=size){
    if(bytes.length!==length)return false;
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    return Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')===expected
  }
  async function verify(bytes){
    if(bytes.length!==size)throw Error('size');
    update(80,'检查游戏文件');await window.siegePaint();
    if(!await matches(bytes)){hit('checkFail');throw Error('check')}
    return bytes
  }
  // Never retrieve an obsolete build from the network. A verified peer
  // download or patch may be available without an HTTP cache entry.
  async function cached(path){
    try{
      const response=await fetch(path,{...opts,cache:'only-if-cached'});
      if(response.ok)return new Uint8Array(await response.arrayBuffer())
    }catch{}
    return peers?.saved(path)
  }
  async function incremental(){
    if(!peers?.eligible()&&(!updates.length||(!lastGood&&!previous)))return;
    const current=await cached(src);
    if(current){stage='cache';return verify(current)}
    for(const [old,patch,len] of updates){
      const base=await cached('/city-'+old+'.js');
      if(!base)continue;
      stage='patch';
      const delta=await download('/city-'+patch+'.js',len,'更新差异文件');
      update(80,'合并差异文件');await window.siegePaint();
      const changes=JSON.parse(new TextDecoder().decode(delta)),bytes=new Uint8Array(size);
      let i=0;
      for(const part of changes){
        if(typeof part==='string'){
          if(part[0]==='!'){
            const data=new TextEncoder().encode(part.slice(1));
            if(i+data.length>size)throw Error('size');
            bytes.set(data,i);i+=data.length;continue
          }
          const s=atob(part);
          if(i+s.length>size)throw Error('size');
          for(let n=0;n<s.length;n++)bytes[i++]=s.charCodeAt(n)
        }else{
          const [start,count]=part;
          if(!Number.isInteger(start)||!Number.isInteger(count)||start<0||count<1||start+count>base.length||i+count>size)throw Error('size');
          bytes.set(base.subarray(start,start+count),i);i+=count
        }
      }
      if(i!==size)throw Error('size');
      await verify(bytes);peers?.remember(bytes);return bytes
    }
  }
  async function payload(reload){
    // Until a build has actually started here, let HTTPS (including its
    // normal browser cache) begin immediately. Offering verified bytes to
    // other players after startup is independent of how we received them.
    if(!reload&&returning){
      try{
        const patched=await incremental();
        if(patched){hit(stage+'Ok');return patched}
      }catch{if(stage)hit(stage+'Fail');hit('fallback');notice.hidden=false;status('正在重新获取游戏文件');reload=true}
      if(!reload&&peers?.eligible()){
        const start=performance.now();
        try{
          const bytes=await peers.get();
          if(bytes){
            await verify(bytes);hit('peerOk');peers.remember(bytes);return bytes
          }
        }catch{/* Missing peers, a bad gzip or a digest mismatch use HTTP. */}
        finally{hit('peerMs',performance.now()-start)}
        hit('peerFail');hit('fallback')
      }
    }
    try{
      const body=await verify(await download(src,size,reload?'重新下载（解码后）':upgrading?'更新游戏文件（解码后）':'下载主包（解码后）',reload));
      hit('fullOk');return body
    }catch(e){hit('fullFail');throw e}
  }
  async function loader(){
    update(0,upgrading?'正在升级版本':'正在载入成都街区');
    try{
      peers=createPackagePeers({size,sha,src,cached,matches,update,mb,hit});
      if(peers?.eligible())hit('eligible')
    }catch{/* Unsupported browsers keep the original server path. */}
    if(returning)await window.siegePaint();
    else step('direct');
    let bytes;
    step('packageStart');
    try{bytes=await payload(false)}catch(e){
      if(!['size','check','asset'].includes(e.message)&&e.name!=='TypeError')throw e;
      notice.hidden=false;status('正在重新获取游戏文件');
      hit('retry');bytes=await payload(true)
    }
    step('packageReady');
    step(counts.peerOk?'peer':counts.cacheOk?'cache':counts.patchOk?'patch':'full');
    report(true);peers?.loaded(bytes);
    update(81,'启动 3D 场景');
    await window.siegePaint();
    const script=document.createElement('script');
    script.textContent=new TextDecoder().decode(bytes);
    document.body.appendChild(script);script.remove();window.siegeWatch?.();
    try{peers?.ready()}catch{/* Package sharing is optional. */}
  }
  loader().catch(()=>{report(false);notice.hidden=true;fail('街区加载中断，请检查网络并重新加载。',counts.ok?'startup':'network')})
})();
