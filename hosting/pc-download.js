// Same action on the introduction and in the browser's mode picker.
// Never make a request to the archive before a deliberate click.
(()=>{
  const key='tfgta.windows.lastDownload',delay=15000;
  let last=0,feedback,timer;
  function computer(){
    const ua=navigator.userAgent||'';
    if(navigator.userAgentData?.mobile||/Android|webOS|iPhone|iPod|iPad|Mobile|Tablet|Kindle|Silk\/|IEMobile|Opera Mini/i.test(ua))return false;
    // iPadOS can request the desktop site and identify itself as macOS.
    if(navigator.maxTouchPoints>0&&(/Macintosh/.test(ua)||navigator.platform==='MacIntel'))return false;
    return /Windows NT|Macintosh|Linux|X11|CrOS/.test(ua)
  }
  function note(msg){
    if(!feedback){
      feedback=document.createElement('div');feedback.translate=false;
      feedback.id='pcDownloadNotice';feedback.setAttribute('role','status');
      feedback.style.cssText='position:fixed;inset:auto 0 max(24px,env(safe-area-inset-bottom)) 0;margin:auto;z-index:2147483646;max-width:min(34em,90%);width:max-content;box-sizing:border-box;background:#102949;color:#fff;border:1px solid #8ec6ff;border-radius:14px;padding:13px 18px;box-shadow:0 8px 28px #020b2588;font:600 15px/1.5 system-ui,sans-serif;text-align:center;pointer-events:none';
      document.body.append(feedback)
    }
    feedback.hidden=false;feedback.textContent=msg;clearTimeout(timer);
    timer=setTimeout(()=>{feedback.hidden=true},4400)
  }
  function showPCOnly(){
    note(document.documentElement.lang==='en'?'Open tfgta.com in a PC browser to download for Windows x64.':'请用电脑浏览器打开 tfgta.com，下载 Windows x64 版。')
  }
  // A tap immediately after a fling may only receive pointerup. Never
  // start a download on this signal. On touch devices give the same hint.
  document.addEventListener('pointerup',e=>{
    if(e.pointerType!=='touch'||!e.isPrimary)return;
    const link=e.target.closest?.('a.pcDownload[download]');
    if(link&&link.contains(document.elementFromPoint(e.clientX,e.clientY))&&!computer())showPCOnly()
  },true);
  document.addEventListener('click',e=>{
    const link=e.target.closest?.('a.pcDownload[download]');
    if(!link||e.defaultPrevented)return;
    const en=document.documentElement.lang==='en';
    if(!computer()){
      e.preventDefault();
      showPCOnly();
      return
    }
    const now=Date.now();
    try{last=Number(localStorage.getItem(key))||last}catch{}
    const seconds=Math.ceil((last+delay-now)/1000);
    if(seconds>0&&last<=now){
      e.preventDefault();
      note(en?'Check Downloads. Try again in '+seconds+'s.':'请查看浏览器下载列表，'+seconds+' 秒后可重新下载。');
      return
    }
    last=now;
    try{localStorage.setItem(key,String(now))}catch{}
  },true)
})();
