// Window controls only. The site's picker, login and game own all actions.
(()=>{
  if(window!==top||!window.chrome?.webview)return;
  const channel=chrome.webview,post=value=>channel.postMessage(value);
  const offline=location.hostname==='chengdu-park.invalid';
  if(offline)window.RTCPeerConnection=undefined;
  const text=(cn,en)=>window.parkLanguage?.en||document.documentElement.lang==='en'?en:cn;
  const upgrade='#parkUpdate[open] footer button:last-child';
  let notice,action,waiting=false,selected,pass,timeout,slow,inline,updateKnown=false;
  function clear(){
    clearTimeout(timeout);clearTimeout(slow);notice?.remove();notice=action=null;
    if(inline)inline.textContent='';
    inline=null;
  }
  function show(message,caption,fn){
    // During a game the website already has a modal with its own Continue
    // and Update buttons. Keep it in control of the reset confirmation.
    if(selected?.matches(upgrade)){
      inline=selected.closest('dialog').querySelector('[role=status]');
      if(inline){inline.textContent=message;return}
    }
    if(!notice){
      notice=document.createElement('aside');
      notice.id='pcUpdate';notice.setAttribute('role','status');notice.translate=false;
        notice.style.cssText='position:fixed;z-index:2147483646;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;flex-wrap:wrap;gap:9px;padding:10px 14px;max-width:92vw;width:max-content;box-sizing:border-box;background:#0b2033f7;border:1px solid #ffffff36;border-radius:12px;box-shadow:0 6px 24px #0005;font:600 14px/1.45 system-ui;color:white;pointer-events:auto';
      notice.append(document.createElement('span'));
      document.body.append(notice);
    }
    notice.firstChild.textContent=message;
    if(caption){
      if(!action){
        action=document.createElement('button');action.type='button';
        action.style.cssText='color:#101c28;background:#ffd54e;border:0;border-radius:6px;font:inherit;padding:6px 12px;white-space:nowrap;cursor:pointer;pointer-events:auto';
        notice.append(action);
      }
      action.textContent=caption;action.onclick=fn;
    }else{action?.remove();action=null}
  }
  function offerWebsite(){
    const parent=inline||notice;
    if(!parent||parent.querySelector('a'))return;
    const link=document.createElement('a');
    link.href='https://tfgta.com/';link.target='_blank';link.rel='noopener noreferrer';
    link.textContent=text('打开官网下载 PC 版','Open official site');
    link.style.cssText='display:inline-block;white-space:nowrap;color:#a6dcff;font:700 14px/1.5 system-ui;text-decoration:underline;margin:4px 6px';
    parent.append(link)
  }
  function cancel(){
    if(waiting)post('cancel');
    waiting=false;selected=null;clear();
  }
  function check(button){
    if(waiting)return;
    if(button?.matches(upgrade))updateKnown=true;
    clear();selected=button;waiting=true;
    slow=setTimeout(()=>show(text('正在核对线上版本…','Checking the live version…'),text('取消','Cancel'),cancel),300);
    post(button?.matches(upgrade)?'refresh':button?'online':'update');
  }
  addEventListener('click',event=>{
    const button=event.target.closest?.('button');
    if(!button||button===action||button===pass)return;
    // Both the welcome screen and the Online avatar editor lead into a room.
    // The single-player wardrobe has its own onGo without a street identity.
    if(button.matches(upgrade)||button.matches('#joinOnline,[data-go="online"]')||
      button.id==='onGo'&&document.querySelector('#onEdit,.bIdentity')){
      event.preventDefault();event.stopImmediatePropagation();check(button);
    }else if(waiting||notice)cancel();
  },true);
  addEventListener('keydown',event=>{
    if(event.code==='Escape'&&(waiting||notice||inline)){
      if(!selected?.matches(upgrade)&&!inline){event.preventDefault();event.stopImmediatePropagation()}
      cancel();
    }
  },true);
  channel.addEventListener('message',({data})=>{
    if(typeof data!=='string')return;
    const [key,value,available,load]=data.split(':');
    if(key==='memory'){
      dispatchEvent(new CustomEvent('local-memory',{detail:{type:'local-memory',
        totalMiB:+value,availableMiB:+available,load:+load}}));return;
    }
    if(key==='resume'){document.getElementById('joinOnline')?.click();return}
    if(key==='reinstall'){
      clear();waiting=false;updateKnown=true;
      const button=selected;
      show(text('此版本需要重新安装，请在 tfgta.com 下载最新版。单人爽打仍可用。',
        'Reinstall from tfgta.com to play online. Single player is still available.'),
        text('重试','Retry'),()=>check(button?.isConnected?button:null));
      offerWebsite();selected=null;return
    }
    if(key==='official-error'){
      show(text('请在电脑浏览器中打开 https://tfgta.com/ 下载 PC 版。','Open https://tfgta.com/ in your PC browser.'));
      return
    }
    if(key==='new'&&!waiting){
      updateKnown=true;
      show(text('发现新版本，联机前需要更新。','An update is required for Online.'),
        text('立即更新','Update'),()=>check(null));return;
    }
    if(key==='offline'&&!waiting){
      show(text('当前离线，单人爽打可用。','Offline. Single player is available.'));
      timeout=setTimeout(clear,4500);return;
    }
    if(!waiting)return;
    clearTimeout(slow);
    if(key==='fetch'){
      updateKnown=true;
      const percent=value?' '+value+'%':'…';
      show(text('正在更新游戏','Updating game')+percent,text('取消','Cancel'),cancel);return;
    }
    waiting=false;clear();
    const target=selected;
    if(key==='pass'&&target?.isConnected&&(!target.closest('#parkUpdate')||target.matches(upgrade))){
      updateKnown=false;
      pass=target;
      try{target.click()}finally{pass=null}
    }else if(key==='error'){
      const message=updateKnown?
        text((value==='package'?'更新校验失败':'更新失败')+'，请访问 tfgta.com 重新下载。','Update failed. Download again at tfgta.com.'):
        text('无法确认线上版本，请检查网络。','Could not check the live version. Check your connection.');
      show(message,
        text('重试','Retry'),()=>check(target?.isConnected?target:null));
      if(updateKnown)offerWebsite();
    }
    selected=null;
  });
  addEventListener('DOMContentLoaded',()=>{
    const observer=new MutationObserver(ready);
    function ready(){
      if(!document.getElementById('joinOnline'))return;
      observer.disconnect();
      const meta=name=>document.querySelector('meta[name="'+name+'"]')?.content;
      post('ready:'+document.getElementById('loadVersion')?.textContent+'-'+meta('park-build')+':'+meta('park-package'));
    }
    observer.observe(document.documentElement,{childList:true,subtree:true});ready();
  },{once:true});
})();
