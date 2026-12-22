// Host-only transport. Tickets and reconnect secrets live in this tab's memory.
const parkMotion=motionCodec();
window.parkOnline=Object.freeze({
 pcDownload:window.chrome?.webview?'':'<a class="pcDownload" href="/TianfuGTA-Windows-x64.zip" download><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg><span>下载 PC 版</span><small translate="no">Windows x64</small></a>',
 maintenance:m=>parkUpdate.maintenance(m),
 // Local cosmetic preferences. They never read or write a signed-in player.
 soloLook(row){
   try{
     const key='shrjy.solo.look.B1';
     if(row===undefined)return JSON.parse(localStorage.getItem(key));
     localStorage.setItem(key,JSON.stringify(row));return true
   }catch{return false}
 },
 soloBoost(enabled){
   try{
     const key='shrjy.solo.boost';
     if(enabled===undefined)return localStorage.getItem(key)!=='0';
     localStorage.setItem(key,enabled?'1':'0')
   }catch{/* Storage blocked. The game keeps the current tab's choice. */}
 },
 album:createParkAlbum(),archive:createParkArchive(),mesh:createParkMesh({motion:parkMotion}),motion:parkMotion,
 skyStack:typeof createSkyStackRecords==='function'?createSkyStackRecords():null,
 // Feedback belongs to the live street visit, or to a remembered account
 // in solo mode. Never send both credentials or put either in the URL.
 async feedback(data,key,signal){
   const upload=data instanceof FormData,headers={};
   if(key)headers.Authorization='Bearer '+key;
   if(!upload)headers['Content-Type']='application/json';
   const controller=new AbortController(),abort=()=>controller.abort();
   const timer=setTimeout(abort,upload?120000:15500);
   signal.addEventListener('abort',abort,{once:true});
   try{
     const response=await fetch(upload?'/online/feedback/new':'/online/feedback',{
       signal:controller.signal,method:'POST',mode:'same-origin',cache:'no-store',
       credentials:key?'omit':'same-origin',redirect:'error',referrerPolicy:'origin',
       headers,body:upload?data:JSON.stringify(data)
     });
     if(response.status===401)return {unauthorized:true};
     const result=await response.json();
     return response.ok?result:{error:result.error||'反馈服务繁忙，请稍后重试。'}
   }finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
 },
 async request(action,data){
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15500);
   try{
     if(!['status','send','verify','register','recall','forget'].includes(action))throw Error('route');
     const settings={signal:abort.signal,cache:'no-store',credentials:'same-origin',redirect:'error',referrerPolicy:data?'origin':'no-referrer'};
     if(data)Object.assign(settings,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
     const response=await fetch('/online/'+action,settings);
     const result=await response.json();
     if(result.maintenance&&action!=='status')parkUpdate.maintenance(result.maintenance);
     return response.ok||result.error?result:{error:'网络繁忙，稍后再试'};
   }catch{return {error:'暂时联系不到街区服务，稍后再试或先玩自由模式'}}
   finally{clearTimeout(timer)}
 },
 socket(arena=false){return new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/online/ws'+(arena?'?arena=1':''))}
});
