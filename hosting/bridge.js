// Host-only transport. Tickets and reconnect secrets live in this tab's memory.
const parkMotion=motionCodec();
window.parkOnline=Object.freeze({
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
 async request(action,data){
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15500);
   try{
     if(!['status','send','verify','register','recall','forget'].includes(action))throw Error('route');
     const settings={signal:abort.signal,cache:'no-store',credentials:'same-origin',redirect:'error',referrerPolicy:'no-referrer'};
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
