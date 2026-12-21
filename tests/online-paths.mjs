// Four independent WebView2 profiles with the actual hosted JavaScript.
// Only the local room's signalling adapter has a simulated link outage.
// Never log credentials, room signalling strings, ICE data or addresses.
import {strict as assert} from 'node:assert';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
export default async function({srv,work,auth,launch,wait,key,until,at,click,sheet,snap,exit}){
 const {r}=srv,z=r.ctx.modules.zone,original=z.handle,joinPlayer=z.join;
 const readings=[],slots={},traffic=[],start=Date.now();
 const name=p=>'ABCD'[Number(p.name.at(-1))-1];
 const member=id=>[...r.players.values()].find(v=>name(v)===id),answered=new Set();
 const retryC=process.argv.includes('--retry-c');
 let cOffers=0;
 let blocked=false,ts=0,offers=0,restarts=0,cut=0,activated=0,allReady=0,second=0;
 // D joins the room and receives normal game traffic, but initially has
 // no RTC transport. Never change the production client's route policy.
 z.join=p=>{if(name(p)==='D'&&!second)p.mesh=false;joinPlayer(p)};
 const outage=setInterval(()=>{
   const now=Date.now();
   if(!ts){
     if(answered.size<3||!['A','B','C','D'].every(id=>member(id)?.started))return;
     if(!allReady)allReady=now;
     if(now-allReady<4800)return;
     ts=now;blocked=true;
     original(member('A'),{t:'zone.mesh',on:false});
     console.log('RTC outage starts',ts-start)
   }else if(!activated&&now-ts>=1250){
     // A regains RTC with a fresh room grant. Only A ↔ B signalling is
     // still impaired, so C must be selected by the clients themselves.
     activated=now;
     original(member('A'),{t:'zone.mesh',on:true});
     member('C').ws.once('close',()=>{
       cut=Date.now();
       const d=member('D');if(d)r.ctx.notice(d,'可连接第二段')
     });
     for(const id of ['C','D'])r.ctx.notice(member(id),'第一段开始')
   }else if(cut&&!second&&now-cut>=680){
     second=now;original(member('D'),{t:'zone.mesh',on:true})
   }
 },60);
 z.handle=(p,m)=>{
   const id=name(p),q=[...r.players.values()].find(v=>v.slot===m.to);
   slots[id]=p.slot;
   const pair=q&&[name(q),id].sort().join('');
   // Reproduce one slow A-C renegotiation without touching either client.
   if(activated&&m.t==='zone.signal'&&pair==='AC'&&m.kind==='offer'){
     cOffers++;
     if(retryC&&cOffers===1)return
   }
   if(m.t==='zone.signal'&&m.kind==='answer'&&['AB','AC','BC'].includes(pair))answered.add(pair);
   if(m.t==='zone.signal'&&pair==='AB'&&m.kind!=='consent'){
     if(blocked&&(!cut||Date.now()-cut<9800)){offers++;return}
     if(blocked){restarts++;blocked=false}
   }
   if(p.nextSpawn&&p.nextSpawn<Date.now()+2000)p.nextSpawn=Date.now()+60000;
   if(m.t==='zone.push'&&m.fast)traffic.push([Date.now()-start,id,m.fast,m.d.length]);
   return original(p,m)
 };
 const report='window.parkOnline.mesh.report()';
 const check='Object.assign('+report+',{sample:Date.now()})';
 const cue=text=>until('[...document.querySelectorAll("#onAlert,#onToasts")].some(n=>n.textContent.includes('+JSON.stringify(text)+'))');
 const linked=until(report+'.paths.filter(p=>p.mode==="direct").length>=2');
 // A fresh grant may need a second RTC offer. Do not retire C during that
 // retry or immediately after ICE opens: wait for both legs and forwarded
 // payload, then leave a few samples for A and B to observe the route.
 const serving=until('((r)=>r.circuits>0&&r.forwarded>5000&&r.links.filter(p=>p.mode==="direct").length>=2)('+report+')');
 const watch=n=>Array.from({length:n},()=>[wait(380),check]).flat();
 const both=i=>launch(i===1?'A':'B',[
   ...auth(i),wait(1400),key('P'),until(at('#onContent')),click('[data-app="friends"]'),
   linked,...watch(5),sheet,snap('direct-'+i),
   ...watch(3),
   click('#onHang'),...watch(14),snap('first-'+i),...watch(19),snap('second-'+i),
   ...watch(65),key('P'),until(at('#onContent')),click('[data-app="friends"]'),wait(420),
   sheet,snap('restore-'+i),click('#onHang'),wait(320),...exit
 ],920,560);
 const remote=[key('P'),until(at('#onContent')),click('[data-app="friends"]')];
 const logs=await Promise.all([both(1),both(2),
  launch('C',[...auth(3),...remote,cue('第一段开始'),...watch(12),serving,...watch(9),snap('relay-3')],820,460),
  launch('D',[...auth(4),...remote,cue('第一段开始'),wait(4600),cue('可连接第二段'),wait(680),
    ...watch(10),serving,snap('relay-4'),...watch(62),click('#onHang'),wait(280),...exit],820,460)
 ]).finally(()=>clearInterval(outage));
 const out={slots,offers,restarts,retryC,cOffers,traffic:traffic.length,paths:{},peers:{},handoff:{}};
 for(const [i,log] of logs.entries()){
   const n='ABCD'[i],target=slots[i?'A':'B'];
   const samples=log.split(/\r?\n/).filter(v=>v.startsWith('{"active"')).map(v=>JSON.parse(v));
   const labels=[],edges=[];
   for(const a of samples){
     const x=a.paths.find(p=>p.slot===target);
     const label=!x?'none':x.mode==='relay'?Object.keys(slots).find(k=>slots[k]===x.via):x.mode;
     if(labels.at(-1)!==label){labels.push(label);edges.push([label,a.sample-cut])}
     readings.push({player:n,a})
   }
   out.paths[n]=labels;
   if(i<2)out.handoff[n]=edges;
   out.peers[n]={sent:Math.max(0,...samples.map(a=>a.sent)),forward:Math.max(0,...samples.map(a=>a.forwarded)),
     packed:Math.max(0,...samples.map(a=>a.packedReceived)),uploads:Math.max(0,...samples.map(a=>a.packedSent)),
     peak:Math.max(0,...samples.map(a=>a.rate)),circuits:Math.max(0,...samples.map(a=>a.circuits))}
 }
 writeFileSync(join(work,'links.json'),JSON.stringify({out,readings,traffic}));
 console.log('LINKS',JSON.stringify(out));
 assert.ok(out.peers.A.packed+out.peers.B.packed>10);
 assert.ok(offers>=1&&restarts>=1&&traffic.length>10);
 if(retryC)assert.ok(cOffers>=2,'A-C must reconnect after losing the first offer');
 // A's first grant was revoked and D was unavailable, so the server is
 // mandatory there. A measured spare may replace C without a server gap.
 const sequence=['direct','server','C','D','direct'];
 for(const labels of [out.paths.A,out.paths.B]){
   let j=0;
   for(const k of labels)if((k==='none'?'server':k)===sequence[j])j++;
   assert.equal(j,sequence.length,labels.join(' → '));
   assert.ok(labels.length<=10,'route chatter '+labels.join(' → '));
 }
 for(const n of ['C','D']){
   const p=out.peers[n];
   assert.ok(p.forward>5000&&p.circuits<=2&&p.peak<73000)
 }
}
