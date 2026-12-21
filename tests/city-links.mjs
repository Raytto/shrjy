// SHRJY_FIXTURE=tests/city-links.mjs node tests/online-game.mjs custom
// Three independent hosted clients. Real render/RTC/relay/room, no public
// accounts. Place the third walker in a separate district, bring them to D
// and send them back. Do not inspect any auth fields or signalling payloads.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parkSites,hubs} from '../hosting/online/spawns.mjs';
export default async function({srv,work,auth,streetPhone,launch,wait,key,until,at,click,sheet,snap,exit}){
 const {players,ctx}=srv.r,{zone}=ctx.modules;
 let began=0,stage=0,finish=false,wallet=0,reentry=null,departed=null;
 const pos=[[],[],[]],slots=[],ordered=[],down=[{}, {}, {}],states=[],start=Date.now();
 const id=p=>Number(p.name.at(-1))-1;
 const original=zone.join,oldHandler=zone.handle;
 const teleport=(p,o)=>assert.ok(ctx.teleport(p,o.x,o.y,o.z,o.a,true));
 zone.join=p=>{
   const i=id(p);
   if(departed&&i===0)reentry={x:p.x,z:p.z,cash:p.cash};
   else{
     slots[i]=p.slot;
     p.ws.on('message',(packet,binary)=>{
       if(binary||!began)return;
       const m=JSON.parse(packet);
       if(m.t==='pos')pos[i].push({time:Date.now()-began,n:m.n,save:m.save||0,fast:m.fast||0,x:m.x,z:m.z});
       if(m.t==='quit'&&i===0)departed={x:p.x,z:p.z,cash:p.cash}
     });
     const deliver=p.ws.send;
     p.ws.send=function(packet,...args){
       if(began&&typeof packet==='string'){
         const m=JSON.parse(packet);
         if(m.t==='asset.sync'&&m.changes?.length)ordered.push({i,time:Date.now()-began,count:m.count,cash:m.cash});
         if(m.t==='warp'&&m.correct)states.push({correction:i,when:Date.now()-began})
       }
       return deliver.call(this,packet,...args)
     }
   }
   original(p)
 };
 zone.handle=(p,m)=>{
   const i=id(p);
   if(stage&&m.t==='zone.push'&&m.fast){
     for(let slot=0;slot<3;slot++)if(m.fast&(1<<slot)){
       const target=slots.indexOf(slot),k=stage+'-'+target;
       down[i][k]=(down[i][k]||0)+m.d.length
     }
   }
   return oldHandler(p,m)
 };
 const timer=setInterval(()=>{
   const all=[...players.values()].sort((a,b)=>id(a)-id(b));
   for(const p of all)p.nextSpawn=Date.now()+60000;
   if(finish||departed||all.length!==3||!all.every(p=>p.started))return;
   const [a,b,c]=all;
   if(!began){
     began=Date.now();teleport(a,parkSites[0]);teleport(b,parkSites[1]);teleport(c,hubs[0]);
     return
   }
   const t=Date.now()-began;
   if(stage===0&&t>5700){
     stage=1;for(const p of all)ctx.notice(p,'三个节点就绪');
     wallet=a.cash+23;ctx.earn(a,10,'现场测试');ctx.earn(a,13,'现场测试')
   }else if(stage===1&&t>18500){
     stage=2;teleport(c,parkSites[0]);for(const p of all)ctx.notice(p,'第三人靠近')
   }else if(stage===2&&t>25300){
     stage=3;teleport(c,hubs[0]);for(const p of all)ctx.notice(p,'第三人离开')
   }
 },40);
 const check='window.parkOnline.mesh.report()';
 const sample=name=>'Object.assign('+check+',{phase:"'+name+'",sample:Date.now()})';
 const cue=word=>until(at('#onToasts')+'.textContent.includes("'+word+'")');
 const up=k=>key(k).replace('keydown','keyup');
 const go=i=>launch('zone'+(i+1),[...auth(i+1),cue('三个节点就绪'),
   until(check+'.links.filter(p=>p.mode==="direct").length===2'),
   wait(950),sample('far'),...(i===0?[key('W'),wait(3900),up('W'),key('S'),wait(3200),up('S')]:[wait(7200)]),
   sample('far-end'),snap('far'+i),...(i===0?[at('#onCash')+'.textContent']:[]),
   cue('第三人靠近'),wait(1250),sample('near'),wait(3000),sample('near-end'),snap('near'+i),
   cue('第三人离开'),wait(1700),sample('left'),wait(4600),sample('left-end'),
   ...(i===0?[key('W'),wait(690),up('W'),wait(200)]:[wait(1000)]),...exit,
   // Use the game's remembered device as a real returning player would.
   ...(i===0?[wait(520),click('#joinOnline'),until(at('#onGo')),sheet,click('#onGo'),...streetPhone(),wait(720),
     at('#onCash')+'.textContent',snap('back'),...exit]:[])],910,520);
 let logs;
 try{
   logs=await Promise.all([go(0),go(1),go(2)]);
   assert.equal(players.size,0);finish=true;
   assert.ok(logs[0].split('¥'+wallet).length>=3)
 }finally{clearInterval(timer)}
 const details=logs.map(log=>Object.fromEntries(log.split(/\r?\n/).filter(v=>v.startsWith('{"active"')).map(v=>JSON.parse(v)).map(row=>[row.phase,row])));
 const delta=details.map(d=>Object.fromEntries(['far','near','left'].map(k=>[k,d[k+'-end'].packedReceived-d[k].packedReceived])));
 writeFileSync(join(work,'city.json'),JSON.stringify({details,delta,slots,down,pos,ordered,reentry,departed,states}));
 console.log('CITY',JSON.stringify({delta,slots,down,positions:pos.map(arr=>arr.length),ordered,reentry,departed,states,ms:Date.now()-start}));
 assert.ok(logs[0].includes('¥'+wallet));
 assert.deepEqual(ordered.filter(o=>o.i===0).map(o=>[o.count,o.cash]),[[2,wallet]]);
 assert.ok(departed&&reentry&&reentry.cash===wallet&&Math.hypot(departed.x-reentry.x,departed.z-reentry.z)<.03);
 for(const d of details){
   for(const k of ['far-end','near-end','left-end']){
     const links=d[k].links;
     assert.equal(links.length,2);
     assert.ok(links.every(p=>p.reachable&&p.mode==='direct'&&Number.isFinite(p.rtt)));
     assert.ok(links.some(p=>p.neighbors.some(q=>Number.isFinite(q.rtt))))
   }
 }
 assert.ok(delta[0].far+delta[1].far>10);
 assert.equal(delta[2].far,0);assert.equal(delta[2].left,0);assert.ok(delta[2].near>2);
 assert.equal((down[0]['1-2']||0)+(down[1]['1-2']||0),0);
 const walking=pos[0].filter(o=>o.time>=6500&&o.time<17700);
 assert.ok(walking.length>=1&&walking.length<=4&&walking.some(m=>m.fast&(1<<slots[1])));
 const spans=pos[0].filter(o=>o.save&&o.time>=5500&&o.time<30300);
 for(let i=1;i<spans.length;i++){
   const ms=spans[i].time-spans[i-1].time;
   assert.ok(ms>4650&&ms<5550,String(ms))
 }
 assert.ok(!states.length);
 console.log('PASS Three actual RTC clients, both near transitions, five-second checkpoints, one batched reward, quit and device relogin')
}
