// Same action on the introduction and in the browser's mode picker.
// Never make a request to the archive before a deliberate click.
const parkWindowsDownload=(()=>{
  const key='tfgta.windows.lastDownload',delay=15000;
  const archive='/TianfuGTA-Windows-x64.zip';
  let last=0,feedback,timer;
  function windows(){
    // Require a positive desktop Windows signal. Touch alone is also
    // common on Windows laptops. Neither a wide viewport nor a mouse is proof.
    const ua=navigator.userAgent||'',hints=navigator.userAgentData;
    if(hints?.mobile||hints?.platform&&!/^Windows$/i.test(hints.platform))return false;
    if(/Android|webOS|iPhone|iPod|iPad|Mobile|Kindle|Silk\/|Opera Mini|Macintosh|Mac OS|Linux|X11|CrOS|Windows Phone/i.test(ua))return false;
    return /\bWindows NT [0-9]/i.test(ua)&&(!navigator.platform||/^Win(?:32|64|dows)/i.test(navigator.platform))
  }
  // Only Windows gets an actionable ZIP URL, including for long press,
  // open in new tab or the context menu. Without JavaScript the link is inert.
  const allowed=windows(),home=document.querySelector('a.pcDownload');
  if(home&&allowed){
    home.setAttribute('href',archive);home.setAttribute('download','');home.removeAttribute('role')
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
    note(document.documentElement.lang==='en'?'Please download on Windows. On other platforms, play in your browser for now.':'请在 Windows 平台上下载，其他平台可暂用浏览器版游玩。')
  }
  // A tap immediately after a fling may only receive pointerup. Never
  // start a download on this signal. On touch devices give the same hint.
  document.addEventListener('pointerup',e=>{
    if(e.pointerType!=='touch'||!e.isPrimary)return;
    const link=e.target.closest?.('a.pcDownload');
    if(link&&link.contains(document.elementFromPoint(e.clientX,e.clientY))&&!allowed)showPCOnly()
  },true);
  function activate(e){
    if(e.type==='auxclick'&&e.button!==1)return;
    const link=e.target.closest?.('a.pcDownload');
    if(!link||e.defaultPrevented)return;
    const en=document.documentElement.lang==='en';
    if(!allowed||!windows()){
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
  }
  document.addEventListener('click',activate,true);
  document.addEventListener('auxclick',activate,true);
  return allowed?'href="'+archive+'" download':'href="#pc-download" role="button"'
})();
