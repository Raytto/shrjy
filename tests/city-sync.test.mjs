import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {EventEmitter} from 'node:events';
import {room} from '../hosting/online/room.mjs';
import {reporting} from './city-motion.mjs';
function sample(city=true){
 let t=12000,down=false;
 const wss=[],rtc=[];
 const env=reporting(()=>t,m=>{if(down)return false;wss.push({at:t,...m});return true},(slot,row)=>{rtc.push({slot,at:t,row});return true},city);
 const nearby=(x,slot)=>env.peers.set(slot,{x,z:0,hp:80,slot});
 function step(dt=70,dx=.14){t+=dt;(env.vehicle||env.player).x+=dx;env.position()}
 const pos=()=>wss.filter(v=>v.t==='pos');
 return {wss,rtc,env,nearby,step,pos,fail:value=>down=value}
}
test('the two clocks remain independent at 30/60/120 Hz. Remotes exercise the graph without getting motion',()=>{
 for(const fps of [30,60,120]){
   const {rtc,env,nearby,step,pos}=sample();
   nearby(20,1);nearby(-4,59);nearby(10000,30);env.position();
   for(let i=0;i<fps*16;i++)step(1000/fps,2/fps);
   const rows=pos(),arrivals=rtc.filter(r=>r.slot===59);
   assert.equal(rows.length,4);assert.ok(rows.every(v=>v.save===1&&v.fast===2&&v.fastHi===2**29));
   assert.equal(arrivals.length*2,rtc.length);assert.ok(arrivals.length>=228&&arrivals.length<=230);
   for(let i=1;i<rows.length;i++){
     const period=rows[i].at-rows[i-1].at;
     assert.ok(period>=5000&&period<5110,String(period))
   }
   assert.ok(Math.abs((arrivals.at(-1).at-arrivals[0].at)/(arrivals.length-1)-70)<.4)
 }
});
test('proximity, node relay success and last-resort server path are reevaluated on the next step',()=>{
 const {env,step,nearby,rtc,pos}=sample();
 nearby(275,7);env.position();step(70,4);assert.equal(rtc.length,0);
 step(70,2);assert.equal(rtc.length,1);
 for(let i=0;i<16;i++)step();
 assert.equal(pos().length,1);
 env.mesh.send=()=>false;
 for(let i=0;i<16;i++)step();
 const outage=pos().length;assert.ok(outage>=8&&outage<=11);assert.ok(pos().slice(1).every(p=>!p.fast&&!p.save));
 env.mesh.send=()=>true;
 for(let i=0;i<20;i++)step();
 assert.equal(pos().length,outage);
 env.mesh.active=false;nearby(900,7);
 for(let i=0;i<15;i++)step();
 assert.equal(pos().length,outage)
});
test('idle, action, visibility flush, a refused packet and a warp preserve the newest absolute recovery position',()=>{
 const {env,step,pos,fail}=sample();env.position();
 for(let i=0;i<73;i++)step(70,0);
 assert.equal(pos().length,2);
 step(70,2);env.actionPoint('zone.push');env.actionPoint('field.move');assert.equal(pos().length,2);
 env.actionPoint('street.chat');assert.equal(pos().at(-1).x,2);assert.equal(pos().length,3);
 env.actionPoint('street.chat');assert.equal(pos().length,3);
 step(70,.25);env.document.hidden=true;env.position(true);assert.equal(pos().at(-1).x,2.25);
 env.document.hidden=false;env.shift++;fail(true);step(70,2);
 assert.equal(pos().length,4);fail(false);step(70,1);
 assert.equal(pos().length,5);assert.equal(pos().at(-1).shift,1);assert.equal(pos().at(-1).x,5.25);
 env.resetReport();step(70,0);assert.equal(pos().at(-1).save,1);assert.equal(pos().length,6)
});
test('fast driver view is a cell hint only. Curves, coasting and a complete stop have an exact last sample',()=>{
 const {env,step,pos,wss}=sample();
 env.me.ride={seat:0,id:'cab'};env.vehicle={...env.player,sp:100};
 env.position();for(let i=0;i<20;i++)step(70,i<10?8:-8);
 assert.equal(pos().length,1);const seen=wss.filter(v=>v.t==='zone.focus');assert.ok(seen.length>=1);
 assert.ok(seen.every(v=>Number.isInteger(v.x)&&v.x<=1&&v.z===0));
 env.vehicle.motorCoast=true;step(70,2);assert.equal(pos().at(-1).trip,162);
 env.vehicle.motorCoast=false;step(70,1);env.vehicle.sp=0;step(70,0);
 assert.equal(pos().at(-1).trip,1);assert.equal(pos().at(-1).x,3);
 env.me.ride.seat=1;step(5000,4);assert.equal(pos().length,3)
});
test('patrol subscriptions have a movement margin, even while climbing. No extra save is requested',()=>{
 const {env,step,pos}=sample();env.nodeHits=true;
 env.FieldNet.units=[{tx:2,tz:-6}];env.position();
 for(let i=0;i<30;i++)step(70,.1);
 assert.equal(pos().length,1);
 step(70,.2);assert.equal(pos().length,2);assert.equal(pos().at(-1).save,undefined);
 env.player.y+=2;step(350,0);assert.equal(pos().length,3);
 env.FieldNet.units=[{tx:3200,tz:0}];step(350,13);assert.equal(pos().length,3);
 step(2100,0);assert.equal(pos().length,3); // 4970 ms
 step(70,0);assert.equal(pos().length,4);assert.equal(pos().at(-1).save,1)
});
test('combat range, race ownership and old-room cadence are not gated by the idle checkpoint',()=>{
 const x=sample();x.env.position();x.env.FieldNet.units=[{tx:25,tz:0}];
 x.step(250,3);assert.equal(x.pos().length,2);x.env.me.activity='race';x.env.race={node:{}};x.step(5500,3);
 assert.equal(x.pos().length,2);
 const legacy=sample(false);for(let i=0;i<20;i++)legacy.step();
 assert.equal(legacy.pos().length,20);assert.ok(legacy.pos().every(p=>!p.save));
 legacy.env.inArena=true;legacy.env.ArenaFlight={airborne:true};legacy.step();assert.equal(legacy.pos().length,20)
});
function sampleRoom(t){
 let now=1700000000000;
 const saves=[];
 const accounts={enter:id=>({id,name:id,cash:70,data:{},pos:{x:0,y:0,z:0,a:0}}),history:()=>[],clean(){},close(){},
   flush:ps=>{saves.push(ps.map(p=>[p.id,p.cash,p.x,p.z]));for(const p of ps)p.ledger.length=0}};
 const r=room(accounts,{},{clock:()=>now});
 t.after(()=>r.close());
 function step(ms=100){now+=ms;r.tick()}
 function add(ticket){
   const ws=new EventEmitter(),events=[];
   Object.assign(ws,{readyState:1,bufferedAmount:0,send:b=>events.push(JSON.parse(b)),ping:()=>ws.emit('pong'),close(){},terminate(){}});
   r.socket(ws);
   const write=m=>ws.emit('message',Buffer.from(JSON.stringify(m)),false);
   write({t:'join',ver:1,zones:1,mesh:1,city:1,ticket});
   write({t:'presence',input:true,playing:true});
   const p=ws.player;
   return {write,p,events,clear:()=>{events.length=0},of:type=>events.filter(m=>m.t===type)}
 }
 return {step,add,r,saves}
}
test('sparse roster keeps a healthy pulse and only a real fallback reaches a nearby peer between overviews',t=>{
 const {step,add,r}=sampleRoom(t),a=add('a'),b=add('b'),c=add('c');
 assert.ok(r.ctx.teleport(c.p,11000,0,4));
 a.p.meshLinks=new Map([[1,b.p],[2,c.p]]);b.p.meshLinks=new Map([[0,a.p]]);c.p.meshLinks=new Map([[0,a.p]]);
 const walk=(n,fast)=>a.write({t:'pos',n,x:n,y:0,z:0,a:0,shift:0,fast});
 const has=(p,slot)=>p.of('frame').flatMap(m=>m.list).filter(row=>row[0]===slot);
 step();for(const x of [a,b,c]){assert.equal(has(x,0).length,1);x.clear()}
 for(let i=1;i<16;i++){walk(i,6);step()}
 assert.equal(has(b,0).length,0);assert.equal(has(c,0).length,0);assert.equal(has(a,0).length,2);
 walk(16,0);step();assert.equal(has(b,0)[0][1],16);assert.equal(has(c,0).length,0);
 a.p.hp--;step();assert.equal(has(c,0).at(-1)[5],a.p.hp);
 for(let i=0;i<32;i++)step();
 assert.equal(has(c,0).length,2);
 assert.ok(has(a,0).length<12)
});
test('dirty asset groups send every five seconds with a final cash value and no empty repeats or extra client grants',t=>{
 const {step,add,r,saves}=sampleRoom(t),a=add('a'),c=add('c');
 const batches=()=>a.of('asset.sync');
 let changed=true;r.ctx.modules.field={assetDelta:()=>{if(changed){changed=false;return {kills:3}}}};
 assert.ok(r.ctx.earn(a.p,14,'奖'));step(2000);assert.ok(r.ctx.pay(a.p,4,'买'));
 a.write({t:'asset.sync',cash:2000000});step(2999);assert.equal(batches().length,0);assert.equal(saves.length,0);
 step(1);assert.equal(batches().length,1);assert.equal(batches()[0].count,2);
 assert.equal(batches()[0].cash,80);assert.equal(batches()[0].field.kills,3);assert.deepEqual(c.of('asset.sync'),[]);
 step(300);assert.deepEqual(saves,[[['a',80,0,0]]]);
 step(5000);assert.equal(batches().length,1);
 changed=true;step(10);assert.deepEqual(batches().at(-1).changes,[]);assert.equal(batches().at(-1).field.kills,3);
 for(let i=0;i<20;i++)assert.ok(r.ctx.earn(a.p,1,'零用'));
 step(4999);assert.equal(batches().length,2);step(1);
 assert.equal(batches()[2].cash,100);assert.equal(batches()[2].count,20);assert.equal(batches()[2].changes.length,12)
});
