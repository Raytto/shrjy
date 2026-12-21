// Guest-only rendezvous. No room seats, tickets, chat, saves or asset bytes.
// The browser independently verifies every byte against the HTTPS shell.
import {readFileSync} from 'node:fs';
import {dataSignal} from './ice-policy.mjs';
import {packageMetrics} from './package-metrics.mjs';

export function packageDigest(entry=new URL('../../web/index.html',import.meta.url)){
 try{
   return /<meta name="park-package" content="([0-9a-f]{64})">/.exec(readFileSync(entry,'utf8'))?.[1]
 }catch{return undefined} // Old and offline installations have no package service.
}

export function packageRendezvous(digest=packageDigest(),write,clock=()=>performance.now()){
 const metrics=packageMetrics(digest,write),count=metrics.count;
 const clients=new Map(),seeds=new Set(),rates=new Map();
 function admit(ip){
   if(!/^[a-f0-9]{64}$/.test(digest)||!ip||clients.size>=80)return false;
   const now=Date.now();
   let r=rates.get(ip);
   if(!r||now>=r.until){
     if(rates.size>=512)return false;
     rates.set(ip,r={until:now+60000,attempts:0});
     r.expire=setTimeout(()=>{if(rates.get(ip)===r)rates.delete(ip)},60000);
     r.expire.unref()
   }
   if(++r.attempts>24)return false;
   let n=0;
   for(const state of clients.values())if(state.ip===ip&&++n>=8)return false;
   return true
 }
 function drop(p){
   if(!clients.delete(p.ws))return;
   clearTimeout(p.timer);clearInterval(p.pulse);seeds.delete(p);
   p.ws.terminate();
   if(p.sources)for(const seed of p.sources.values())drop(seed);
   const buyer=p.buyer;
   if(buyer&&clients.has(buyer.ws)){
     buyer.sources.delete(p.slot);
     if(buyer.sources.size)emit(buyer,'lost',{slot:p.slot});
     else drop(buyer)
   }
 }
 function expire(p,ms){
   clearTimeout(p.timer);p.timer=setTimeout(()=>{count('expired_'+p.state);drop(p)},ms);p.timer.unref()
 }
 function emit(p,kind,fields){
   if(p.ws.readyState!==1||p.ws.bufferedAmount>32768)return drop(p);
   p.ws.send(JSON.stringify({kind,...fields}))
 }
 function probe(p){
   if(!p.alive||p.ws.readyState!==1){count('stale');return drop(p)}
   p.alive=false;p.sent=clock();
   try{p.ws.ping()}catch{drop(p)}
 }
 function quality(p,ip,now){
   // Rank available samples immediately, without holding a download for
   // a ping. Prefer LAN opportunities unless the supplier is unresponsive.
   const ms=Math.max(p.rtt??150,p.alive?0:now-p.sent);
   return [Number(ms>1500),Number(ip!==p.ip),ms]
 }
 function receive(p,m){
   if(p.state==='hello'){
     if(m?.sha!==digest){count('otherBuild');return drop(p)}
     if(m.kind==='seed'){
       count('seed');
       p.state='idle';seeds.add(p);expire(p,20*60000);
       p.alive=true;p.ws.on('pong',()=>{
         if(p.state!=='idle'||p.alive)return;
         p.alive=true;
         const ms=Math.max(0,Math.min(18000,Math.round(clock()-p.sent)));
         p.rtt=p.rtt==null?ms:Math.round((p.rtt+ms*3)/4);
         count('pong');count('pongMs',ms)
       });
       p.pulse=setInterval(()=>probe(p),18000);
       p.pulse.unref();emit(p,'ready');
       if(clients.has(p.ws))probe(p);
       return
     }
     if(m.kind!=='get')return drop(p);
     count('get');
     if(!seeds.size){count('none');p.state='finished';emit(p,'none');return p.ws.close()}
     p.state='buyer';p.sources=new Map();
     const now=clock();
     const pool=Array.from(seeds,seed=>({seed,rank:quality(seed,p.ip,now)}))
       .sort(({rank:a},{rank:b})=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
     for(const {seed,rank} of pool.slice(0,3)){
       if(rank[0])count('slowPair');
       seeds.delete(seed);clearInterval(seed.pulse);
       seed.buyer=p;seed.slot=p.sources.size;seed.state='offer';
       p.sources.set(seed.slot,seed);expire(seed,5200)
     }
     expire(p,25000);
     count('paired',p.sources.size);
     return emit(p,'start',{count:p.sources.size})
   }
   // Each slot can relay one offer and one answer, scoped to these sockets.
   // A failed peer must not interrupt the other two connections.
   const buyer=p.state==='buyer';
   if(!Number.isInteger(m?.slot)||m.slot<0||m.slot>=3)return drop(p);
   const seed=buyer?p.sources.get(m.slot):p;
   if(!seed)return; // An in-flight offer may arrive after a donor disconnects.
   if(!seed.buyer||seed.slot!==m.slot||seed.state!==m.kind||m.kind!==(buyer?'offer':'answer'))return drop(p);
   const target=buyer?seed:seed.buyer;
   // Use the room's data-only SDP parser. Across different networks, only
   // forward the verified public origin or first-party STUN mapping.
   let sdp=dataSignal(m.sdp,m.kind,p.ws,true);
   if(!sdp){count('rejectedSignal');return drop(seed)}
   if(p.ip!==target.ip){
     sdp=sdp.split('\r\n').filter(l=>!l.startsWith('a=candidate:')||l.includes(' typ srflx ')||l.split(' ')[4]===p.ip).join('\r\n');
     if(!sdp.includes('a=candidate:')){count('noRoute');return drop(seed)}
   }
   count(buyer?'offer':'answer');
   count('host',(sdp.match(/^a=candidate:[^\r\n]* typ host(?=\s|$)/gmi)||[]).length);
   count('srflx',(sdp.match(/^a=candidate:[^\r\n]* typ srflx(?=\s|$)/gmi)||[]).length);
   seed.state=buyer?'answer':'linked';expire(seed,buyer?5200:22000);
   emit(target,m.kind,{slot:seed.slot,sdp})
 }
 function socket(ws,ip){
   const p={ip,ws,state:'hello',messages:0};
   clients.set(ws,p);expire(p,3000);
   ws.on('close',()=>drop(p));ws.on('error',()=>drop(p));
   ws.on('message',(data,binary)=>{
     if(!clients.has(ws)||binary||data.length>8192||++p.messages>4){count('rejectedFrame');return drop(p)}
     try{receive(p,JSON.parse(data))}catch{count('invalid');drop(p)}
   })
 }
 function close(){
   for(const p of clients.values())drop(p);
   for(const r of rates.values())clearTimeout(r.expire);
   rates.clear();metrics.close()
 }
 return {clients,admit,socket,close,metrics}
}
