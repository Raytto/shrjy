// One bounded journal record per active minute. Only fixed integer
// counters cross this boundary. Never retain a report or log a request.
const fields=new Set(('ok fail eligible cacheOk cacheFail patchOk patchFail fullOk fullFail retry '+
 'peerOk peerFail fallback none signalTimeout signalLost handshake handshakeMs '+
 'directFail noCandidate host srflx rtcFail lost timeout corrupt invalid cancelled '+
 'requested retried received gaps repairOk repairFail repairRetry checkFail networkFail '+
 'ms peerMs repairMs fullMs patchMs fullBytes patchBytes repairBytes peerBytes compressedBytes').split(' '));
export function packageMetrics(digest,write=line=>console.log(line)){
 const build=/^[a-f0-9]{64}$/.test(digest)?digest.slice(0,16):'unknown';
 let signal={},browser={},reports=0,dropped=0,since=Date.now();
 const buckets=new Map();
 function count(k,n=1){signal[k]=(signal[k]||0)+n}
 function accept(ip,m){
   if(reports>=1200||!ip||!buckets.has(ip)&&buckets.size>=512||(buckets.get(ip)||0)>=24){
     dropped++;return 429
   }
   buckets.set(ip,(buckets.get(ip)||0)+1);
   const data=m?.counts;
   if(build==='unknown'||m?.build!==build||Object.keys(m).length!==2||!data||typeof data!=='object'||
      Array.isArray(data)||!(data.ok===1&&data.fail===undefined||data.fail===1&&data.ok===undefined)){dropped++;return 400}
   for(const [k,v] of Object.entries(data)){
     const cap=k.endsWith('Bytes')?268435456:k==='ms'||k.endsWith('Ms')?3600000:1024;
     if(!fields.has(k)||!Number.isSafeInteger(v)||v<0||v>cap){dropped++;return 400}
   }
   reports++;
   for(const [k,v] of Object.entries(data))browser[k]=(browser[k]||0)+v;
   return 204
 }
 function flush(){
   const now=Date.now();
   if(reports||dropped||Object.keys(signal).length){
     try{write(JSON.stringify({event:'package.minute',build,since,until:now,signal,reports,dropped,browser}))}catch{}
   }
   signal={};browser={};reports=dropped=0;since=now;buckets.clear()
 }
 const timer=setInterval(flush,60000);timer.unref();
 return {count,accept,flush,close(){clearInterval(timer);flush()}}
}
