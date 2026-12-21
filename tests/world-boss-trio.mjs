// SHRJY_FIXTURE=tests/world-boss-trio.mjs node tests/online-game.mjs custom trio
// Exercise three cooperating WebSocket clients against the isolated live build.
// No fixture writes health, aggro, shots, ammunition, timing or rewards.
// The only fixtures are a nearby spawn and start-up credits for gear.
import {strict as assert} from 'node:assert';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {WebSocket} from '../hosting/online/node_modules/ws/wrapper.mjs';
export default async function({srv,origin}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const {r}=srv;
 const post=async (op,data)=>{
   const res=await fetch(origin+'/online/'+op,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)});
   assert.equal(res.status,200,op);return res.json()
 };
 const team=[];
 let seed=970,down=false;
 const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const until=async check=>{for(let i=0;i<160&&!check();i++)await delay(32);assert(check())};
 async function join(i){
   const phone='1390000000'+i;
   await post('send',{phone});const {proof}=await post('verify',{phone,code:'198642'});
   const {ticket}=await post('register',{proof,avatar:i,name:'突击'+i});
   const ws=new WebSocket(origin.replace('http:','ws:')+'/online/ws',{origin});
   const a={ws,shots:0,hits:0,blasts:0,dodges:0,clip:34,side:1,next:0,received:0,paid:0,send:m=>ws.send(JSON.stringify(m))};
   team.push(a);
   ws.on('message',raw=>{
     const m=JSON.parse(raw);
     if(m.t==='welcome')a.id=m.me.id;
     if(m.t==='field.init')a.s=m.bounties[5];
     if(m.t==='field.bag')a.bag=m;
     if(m.t==='warp')Object.assign(a,{x:m.x,y:m.y,z:m.z,shift:m.shift});
     if(m.t==='field.s')a.units=m.units.filter(n=>n[12]?.[0]===5);
     if(m.t==='field.blast'&&m.aims)a.blasts++;
     if(m.t==='field.hit')a.hits++;
     if(m.t==='field.hurt')a.received+=m.amount;
     if(m.t==='field.kill'&&m.id===a.boss){down=true;a.confirm=true}
     if(m.t==='field.ammo'&&m.refused)console.log('Rejected shot',i,m.ack);
     if(m.t==='bye')console.log('Closed',m.why)
   });
   await once(ws,'open');a.send({t:'join',zones:1,ver:1,ticket});
   await until(()=>a.s&&a.bag);
   a.send({t:'presence',playing:true,input:true});
   const p=r.players.get(a.id);p.nextSpawn=Date.now()+85000;
   r.ctx.earn(p,6000,'测试启动金');a.p=p;
   r.ctx.teleport(p,a.s.x+12*(i-2),.09,a.s.z-52,Math.PI);
   await until(()=>a.units?.length&&a.shift);
   a.boss=a.units.find(n=>n[12][1]===1)[0];
   for(const row of [{kind:'gun',gun:'storm'},{kind:'ammo',gun:'storm',packs:6},{kind:'vest',id:2}]){
     const order=a.bag.order;
     a.send({t:'field.buy',order,...row});await until(()=>a.bag.order!==order);await delay(350)
   }
   a.initial=p.cash;assert.equal(a.bag.armor,75);assert.equal(a.bag.ammo.storm,280)
 }
 try{
   for(let i=1;i<=3;i++)await join(i);
   assert.equal(new Set(team.map(a=>a.boss)).size,1);
   const start=Date.now();
   let prior=start;
   while(!down&&Date.now()-start<58000){
     const t=Date.now();
     for(const a of team){
       const lead=a.units.find(n=>n[0]===a.boss);if(!lead||a.shift!==1)continue;
       const meta=lead[12];
       if(meta[5]&&meta[5]!==a.seen){
         // Dodge together. Moving in opposite directions can swap two players' red zones.
         a.seen=meta[5];a.run=t+110+roll()*52;a.end=meta[5]+100;a.side*=-1;a.dodges++
       }
       const moving=t>=a.run&&t<a.end;
       if(moving)a.x+=a.side*5.68*Math.min(120,t-prior)/1000;
       const enemy=a.units.find(n=>!n[12][1]&&Math.hypot(n[2]-a.x,n[4]-a.z)<11)||lead;
       const angle=Math.atan2(enemy[2]-a.x,a.z-enemy[4]);
       if(t>=(a.movement||0)){
         a.send({t:'pos',x:a.x,y:a.y,z:a.z,a:angle,shift:a.shift});a.movement=t+52
       }
       if(t<a.next||a.shots>=280)continue;
       const hit=roll()<(moving?.816:.89);
       const aim=hit?{hit:enemy[0],x:enemy[2],y:enemy[3]+enemy[12][4]+enemy[12][3]*.5,z:enemy[4]}:{x:a.x,y:45,z:a.z};
       a.send({t:'field.shot',gun:'storm',seq:++a.shots,...aim});
       a.clip--;
       a.next=Math.max(t-20,a.next)+(a.clip?166.67:1160);
       if(!a.clip)a.clip=34
     }
     prior=t;await delay(22)
   }
   await delay(180);
   const duration=(Date.now()-start)/1000;
   const report=team.map(a=>({confirmed:a.confirm,shots:a.shots,hits:a.hits,received:a.received,dodges:a.dodges,blasts:a.blasts,paid:a.p.cash-a.initial,shift:a.shift,remaining:a.units.find(n=>n[0]===a.boss)?.[6]}));
   console.log('Three clients over HTTP + WS (heavy vests)',duration,JSON.stringify(report));
   assert(team.every(a=>a.confirm&&a.hits>0&&a.blasts>0));
   assert.deepEqual(report.map(a=>a.paid).sort((a,b)=>a-b),[450,450,1000])
 }finally{
   await Promise.all(team.map(async a=>{
     if(a.ws.readyState===1){a.send({t:'quit'});await once(a.ws,'close')}
     else a.ws.terminate()
   }))
 }
}
