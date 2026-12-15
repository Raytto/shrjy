
(function(){
 const track=document.getElementById('loadTrack'),tip=document.getElementById('mobileTip'),label=document.getElementById('loading');
 const small=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&innerWidth<1200;
 tip.hidden=!small;
 // Allow the compositor to present each real stage, including on a file URL.
 window.siegePaint=()=>new Promise(done=>{
   if(document.hidden){done();return}
   const id=setTimeout(done,120);
   requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(id);done()}))
 });
 let fail=false;
 window.siegeBoot=function(n,t){
   if(fail)return;
   track.firstElementChild.style.transform='scaleX('+n/100+')';track.setAttribute('aria-valuenow',n);
   document.getElementById('loadPct').textContent=n+'%';label.textContent=t
 };
 window.siegeFail=function(t){
   if(fail||document.getElementById('splash').hidden)return;
   fail=true;label.textContent=t||'当前设备无法启动 3D 场景，请在电脑上用 Chrome 打开，并启用硬件加速。';
   tip.hidden=true;const retry=document.getElementById('loadRetry');retry.hidden=false;retry.onclick=()=>location.reload()
 };
 window.addEventListener('error',e=>{if(e instanceof ErrorEvent)window.siegeFail()});
 window.addEventListener('unhandledrejection',()=>window.siegeFail());
 window.siegeBoot(4,'准备进入天府软件园')
})();
