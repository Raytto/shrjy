// node --test tests/life.test.mjs
// Exercise the street protocol, SQLite WAL, and one loopback HTTP/WS server.
// The clock, account identities and SMS adapter are local test fixtures only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter,once,on} from 'node:events';
import {randomInt} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {WebSocket} from '../hosting/online/node_modules/ws/wrapper.mjs';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import {createSite} from '../hosting/online/server.mjs';
import motor from '../hosting/online/motor.mjs';
import {byStyle,fare,taxiKinds} from '../hosting/online/motor-market.mjs';
import life,{residences,officeStops,stepMS} from '../hosting/online/life.mjs';
import rubble from '../hosting/online/rubble.mjs';
import wings from '../hosting/online/rubble-avenue.mjs';
import hospitals from '../hosting/online/hospitals.mjs';
import field from '../hosting/online/field.mjs';
import activity from '../hosting/online/activity.mjs';
import transit from '../hosting/online/transit.mjs';
import companyScenarios from './company-calls-protocol.mjs';

const code=String(randomInt(100000,1000000));
const sms={async send(){},async verify(_,v){return v===code}};
const start=1800000000000;
const position=p=>[p.x,p.y,p.z,p.a];
const origin=[841.9,.12,191.3,-.6]; // 1 km from the D4 entrance
const atDesk={building:2,step:0,i:0};
const prices=[400000,614304,5841000,10890000,11970000,58800,168000,498000];

function sandbox(t,close){
 const dir=resolve(process.env.CWW_JOB_RUNTIME||tmpdir());
 const root=mkdtempSync(join(dir,'street-life-'));
 t.after(()=>{
   try{close()}finally{
     assert.equal(dirname(resolve(root)),dir);
     rmSync(root,{recursive:true,force:true,maxRetries:3})
   }
 });
 return root
}
async function identify(auth,n){
 const phone=String(13900000000+n);
 await auth('send',{phone});
 let access=await auth('verify',{phone,code});
 if(access.proof)access=await auth('register',{proof:access.proof,name:'试住员'+n,avatar:n});
 assert.ok(access.ticket,'local test login');
 return access.ticket
}
class Peer extends EventEmitter{
 constructor(r,joinData,playing=true){
   super();this.readyState=1;this.bufferedAmount=0;this.last={};this.seq=0;
   r.socket(this);this.write('join',{ver:1,...joinData});
   assert.ok(this.player,'local room joined');
   this.seq=this.last['motor.start']?.seq||0;
   if(playing)this.presence()
 }
 send(raw){const m=JSON.parse(raw);this.last[m.t]=m}
 ping(){this.emit('pong')}
 close(){if(this.readyState===1){this.readyState=3;this.emit('close')}}
 terminate(){this.close()}
 write(t,fields={}){this.emit('message',Buffer.from(JSON.stringify({t,...fields})),false)}
 presence(hidden=false){this.write('presence',{playing:true,input:true,hidden})}
 motor(name,data){this.write('motor.'+name,{seq:++this.seq,...data})}
 get state(){return this.last['life.state']}
 request(name,data={},action=name){
   const old=this.state;
   this.write('life.'+name,{key:old.key,...data});
   assert.ok(this.state!==old,'missing reply to life.'+name);
   assert.equal(this.state.action,action,'life.'+name+' response');
   return this.state
 }
 reject(name,data){
   const p=this.player,old=structuredClone(p.data.life),cash=p.cash,shift=p.shift;
   this.request(name,data,'error');
   assert.equal(p.cash,cash,'balance changed on rejected '+name);
   assert.equal(p.shift,shift,'warp on rejected '+name);
   assert.deepEqual(p.data.life,old,'persistent state changed on rejected '+name)
 }
}
function setup(t,legacy=false,onsite=false){
 let now=start,accounts,r;
 const clock=()=>now,root=sandbox(t,()=>r?.close());
 function boot(){
   accounts=openAccounts(root,sms,clock);
   assert.equal(accounts.journal,'wal');
   r=room(accounts,legacy?{motor}:onsite?{life,motor,rubble,field}:{life,motor,rubble},{clock})
 }
 boot();
 return {
   clock,get ctx(){return r.ctx},
   async login(n=1,playing=true){
     const ticket=await identify((path,body)=>accounts.auth(path,body,'fixture'),n);
     return new Peer(r,{ticket},playing)
   },
   resume(a){
     const {resume}=a.last.welcome;
     a.close();
     const b=new Peer(r,{resume});
     assert.equal(b.last.welcome.rejoin,true);
     assert.ok(b.state.key!==a.state.key,'invalidated previous life session');
     return b
   },
   restart(elapsed=65000){r.close();r=null;now+=elapsed;legacy=false;boot()},
   advance(ms){
     // Keep the room heartbeat realistic even during a long simulated repair.
     while(ms>0){const dt=Math.min(ms,10000);now+=dt;ms-=dt;r.tick()}
   },
   move(a,point){assert.ok(r.ctx.teleport(a.player,...point))},
   grant(a,amount){assert.ok(r.ctx.earn(a.player,amount,'测试余额'))}
 }
}

companyScenarios(setup);

test('nearby invitations remain private, unique and bounded after resume and SQLite restart',async t=>{
 const w=setup(t),a=await w.login(1),b=await w.login(2),cash=a.player.cash;
 const post=(peer,extra={})=>peer.write('life.inbox',{key:peer.state.key,i:13,minute:678,pin:1670,...extra});
 assert.deepEqual(a.state.post,[]);
 for(const bad of [{i:39},{i:-1},{i:.5},{i:'3'},{key:b.state.key},{minute:-1},{minute:1440},{pin:1e6},{pin:'text'}])post(a,bad);
 a.presence(true);post(a);a.presence();
 assert.deepEqual(a.request('sync',{},'init').post,[]);
 post(a);post(a,{minute:10});post(a,{i:30,pin:null,minute:0});
 const want=[{i:13,minute:678,pin:1670},{i:30,pin:null,minute:0}];
 assert.deepEqual(a.request('sync',{},'init').post,want);
 assert.deepEqual(b.request('sync',{},'init').post,[]);
 a.write('life.read',{i:12});
 a.request('read',{i:30});assert.equal(a.state.read,2**30);
 const c=w.resume(a);post(c,{i:14,key:a.state.key});
 assert.deepEqual(c.request('sync',{},'init').post,want);
 assert.equal(c.state.read,2**30);assert.equal(c.player.cash,cash);
 w.restart();const d=await w.login(1);assert.deepEqual(d.state.post,want);
 assert.equal(d.state.read,2**30);assert.equal(d.player.cash,cash)
});

test('legacy ownership and supplies survive migration, new visits never pay twice',async t=>{
 const w=setup(t,false,true),old=await w.login(1);
 old.player.data.field.home=1;
 old.player.data.life.homes=['luhu'];w.ctx.save(old.player);w.restart();
 const p=await w.login(1);
 assert.deepEqual(p.state.homes,['luhu','xidun']);
 p.reject('buy',{id:'xidun'});p.request('home',{id:'xidun'});
 const before=p.player.data.field.ammo.pulse;
 p.write('field.rest',{id:0});assert.equal(p.player.data.field.ammo.pulse,before);
 p.write('field.rest',{id:1});assert.equal(p.player.data.field.ammo.pulse,before+24);
 const cash=p.player.cash;
 w.grant(p,prices.at(-1));p.request('buy',{id:'royal'});p.request('home',{id:'royal'});
 p.write('field.home',{id:2});
 assert.equal(p.player.data.field.home,1);
 assert.equal(p.player.cash,cash);
 p.write('field.rest',{id:2});assert.equal(p.player.data.field.ammo.pulse,before+24);
 w.restart();
 const q=await w.login(1);assert.deepEqual(q.state.homes,['luhu','xidun','royal']);
 assert.equal(q.player.cash,cash);assert.equal(q.player.data.field.home,1)
});

test('estate destruction invalidates travel, hurts occupants on landing and restores at the hospital',async t=>{
 const w=setup(t,false,true),owner=await w.login(1),visitor=await w.login(2),outside=await w.login(3);
 const api=w.ctx.modules.rubble;
 for(const id of ['fuqin','royal']){
   const r=residences.find(o=>o.id===id),k=r.parcel,[x,z,limit]=wings[k];
   w.grant(owner,r.price);owner.request('buy',{id});owner.request('home',{id});visitor.request('tour',{id});
   w.move(outside,[x+46,.15,z+7,0]);
   for(const q of [owner,visitor,outside])Object.assign(q.player,{hp:80,invuln:0});
   for(let i=0;i<Math.ceil(limit/8);i++){
     w.advance(900);Object.assign(outside.player,{firedAt:w.clock(),firedGun:'shell'});
     outside.write('rubble.lot',{x,z,k,hit:0})
   }
   assert.equal(api.wingDown(k),true,k);
   owner.reject('home',{id});visitor.reject('tour',{id});outside.reject('buy',{id});
   assert.equal(owner.player.hp,80);
   // Intermediate elevations emulate normal accepted movement, no
   // life.hurt / self-declared altitude packet exists on the client.
   for(let step=0;step<35;step++){
     for(const p of [owner.player,visitor.player])p.y=Math.max(.146,p.y-3);
     w.advance(90);if(owner.player.hp<80||owner.player.invuln>w.clock())break
   }
   assert.equal(outside.player.hp,80);
   for(const q of [owner,visitor]){
     assert(q.last['field.hurt'].amount>0);
     if(id==='fuqin')assert(q.player.hp>0&&q.player.hp<80);
     else{
       assert.equal(q.player.hp,80);
       assert(hospitals.some(h=>Math.hypot(h.x-q.player.x,h.z-q.player.z)<.01));
       assert(q.player.invuln>w.clock())
     }
   }
   for(let j=0;j<37;j++){
     for(const p of [owner,visitor,outside]){p.presence();p.player.invuln=w.clock()+12000}
     w.advance(10000)
   }
   assert.equal(api.wingDown(k),false);owner.request('home',{id})
 }
});

test('street services validate presence, positions, indices, quotes and account-bound actions',async t=>{
 const w=setup(t),a=await w.login(1,false),b=await w.login(2);
 a.reject('call',{i:0});
 a.presence(true);a.reject('quote');a.presence();
 w.move(a,origin);
 a.reject('buy',{id:'unknown',price:0});
 a.reject('buy',{id:'fuqin',price:1,cash:1e9});
 a.reject('buy',{id:['fuqin']});
 a.reject('home',{id:'fuqin',homes:['fuqin']});
 a.reject('lift',{id:'fuqin',top:true,x:residences[0].down[0],z:residences[0].down[2]});
 a.reject('order',{...atDesk,x:officeStops[0][0],y:officeStops[0][1],z:officeStops[0][2]});
 a.reject('call',{i:1,key:b.state.key});
 a.write('life.read',{i:8}); // Undelivered entries beyond the eight legacy bits are not readable.
 for(const i of [-1,10,2.5,'2',null]){
   a.reject('call',{i});
   a.write('life.read',{i})
 }
 assert.equal(a.request('sync',{},'init').read,0);
 a.request('read',{i:7});a.request('read',{i:7});assert.equal(a.state.read,128);
 assert.equal(b.state.read,0);
 w.move(a,officeStops[0]);
 for(const building of [1,3,-1,2.5,'2',99999])a.reject('order',{...atDesk,building});
 w.move(a,[-118,6,191,0]);a.reject('order',atDesk);
 w.move(a,[-118,200,191,0]);a.reject('order',atDesk);
 w.move(a,officeStops[1]);a.reject('order',{...atDesk,step:5});
 a.reject('order',{...atDesk,i:3});
 a.reject('side',atDesk);a.reject('wage',atDesk);
 a.request('call',{i:1},'calling');a.reject('call',{i:0});a.reject('order',atDesk);a.request('hang');
 assert.equal(a.player.cash,50);
 assert.equal(a.state.work,null)
});

test('short shift gates all 3 timers, the 18:07 GD reply and one ¥100 after verification',async t=>{
 const w=setup(t);let a=await w.login();
 const durations=[4600,5400,5600];
 assert.deepEqual(stepMS,durations);assert.deepEqual(a.state.stepMS,durations);
 const begin=w.clock(),cash=a.player.cash;
 for(let step=0;step<durations.length;step++){
   w.move(a,officeStops[step%3]);
   const data={building:2,step,i:step%3},at=w.clock();
   if(step===2){
     a.reject('order',data);
     a.request('side',{...data,i:0});
     a.reject('side',{...data,i:1})
   }
   const key=a.state.key,{work}=a.request('order',{...data,until:0,amount:10000});
   assert.equal(work.step,step+1);
   assert.equal(work.choice,data.i);
   assert.equal(work.at,at);assert.equal(work.start,begin);
   assert.equal(work.until,at+durations[step]);
   a.reject('order',{...data,key});a.reject('order',data);
   const next={...data,step:step+1};
   if(step===0){
     a.reject('side',{...next,i:0});
     a.reject('side',{...next,i:1});
     a.reject('side',{...next,i:4});
     a.request('side',{...next,i:2});a.request('side',{...next,i:3});
     assert.equal(a.state.work.side,12)
   }
   if(step===1){
     const held=structuredClone(a.state.work);
     a=w.resume(a);
     assert.deepEqual(a.state.work,held)
   }
   w.advance(durations[step]-1);
   a.reject(step===2?'wage':'order',{...next,now:at+1e6});
   w.advance(1);
   if(step!==2)a.reject('wage',next);
   assert.equal(a.player.cash,cash)
 }
 assert.equal(a.state.work.side,13);
 const done={step:3,building:2};
 a.reject('order',{...done,i:0});
 const payout=a.state.key;
 const result=a.request('wage',{...done,amount:99999});
 assert.equal(result.elapsed,15600);
 assert.equal(result.work,null);assert.equal(result.shifts,1);
 assert.equal(a.player.cash,cash+100);
 a.reject('wage',{...done,key:payout});a.reject('wage',done);
 a=w.resume(a);a.reject('wage',{...done,key:payout});
 assert.equal(a.player.cash,cash+100);
 w.restart();a=await w.login();
 assert.equal(a.state.shifts,1);assert.equal(a.state.work,null);
 assert.equal(a.player.cash,cash+100);
 assert.deepEqual(a.last.welcome.recent.map(row=>row[0]),[100]);
 a.reject('wage',done)
});

test('unfinished work survives SQLite reopen, but a missing D4 floor blocks orders and fares until repaired',async t=>{
 const w=setup(t);let a=await w.login();
 w.move(a,officeStops[0]);
 a.request('order',atDesk);a.request('side',{...atDesk,step:1,i:2});
 const work=a.state.work,key=a.state.key;
 w.restart();a=await w.login();
 assert.deepEqual(a.state.work,work);
 const next={...atDesk,step:1};
 a.reject('order',{...next,key});
 collapseD4(w,a);
 a.reject('quote');a.reject('ride',{blocked:[]});
 a.reject('order',next);a.reject('side',next);
 assert.deepEqual(a.state.work,work);
 w.advance(361000);assert.equal(w.ctx.modules.rubble.levels(2),5);
 assert.equal(a.request('order',next).work.step,2)
});

test('sales calls bind index and duration; hang-up, expiry, interruption and replay pay nothing',async t=>{
 const w=setup(t);let a=await w.login();
 const cash=a.player.cash;
 assert.equal(a.state.callMS,11900);
 a.reject('finish',{i:1,until:0});
 a.request('call',{i:0},'calling');a.request('hang');w.advance(11900);
 a.reject('finish',{i:0});
 a.request('call',{i:0},'calling');w.advance(11900+60001);
 a.reject('finish',{i:0});assert.equal(a.state.call,null);
 a.request('call',{i:0},'calling');
 const old=a.state.key;w.advance(11900);a=w.resume(a);
 assert.equal(a.state.call,null);
 a.reject('finish',{i:0,key:old});a.reject('finish',{i:0});
 assert.equal(a.player.cash,cash);assert.equal(a.state.called,0);
 assert.deepEqual(a.state.held,{i:0,ms:11900});
 assert.equal(a.request('call',{i:0},'calling').call.until,w.clock());
 a.request('hang');assert.equal(a.state.held,null);
 for(let i=0;i<8;i++){
   const key=a.state.key;
   const {call}=a.request('call',{i,at:0,until:0},'calling');
   assert.deepEqual(call,{i,at:w.clock(),until:w.clock()+11900});
   a.reject('call',{i,key});a.reject('call',{i:(i+1)%8});
   w.advance(11899);a.reject('finish',{i,now:w.clock()+1e6});w.advance(1);
   a.reject('finish',{i:(i+1)%8});
   const paid=a.state.key;
   a.request('finish',{i,amount:999},'paid');
   assert.equal(a.state.called,(1<<(i+1))-1);
   assert.equal(a.state.call,null);
   a.reject('finish',{i,key:paid});a.reject('finish',{i});
   a.reject('call',{i});
   assert.equal(a.player.cash,cash+5*(i+1));
   if(i===0){a=w.resume(a);a.reject('finish',{i,key:paid});a.reject('finish',{i})}
 }
 a.request('read',{i:2});a.request('read',{i:7});
 w.restart();a=await w.login();
 assert.equal(a.state.read,132);assert.equal(a.state.called,255);
 assert.equal(a.state.round,0);assert.equal(a.player.cash,cash+40);
 assert.deepEqual(a.last.welcome.recent.map(row=>row[0]),Array(8).fill(5));
 a.reject('finish',{i:7});a.reject('call',{i:7});a.reject('batch');
 for(let i=8;i<10;i++){
   a.request('call',{i},'calling');w.advance(11900);a.request('finish',{i},'paid')
 }
 assert.equal(a.state.called,1023);assert.equal(a.state.callCount,10);
 a.reject('call',{i:10});a.request('batch');a.reject('batch');
 assert.equal(a.state.round,1);assert.equal(a.state.called,0);
 a.request('call',{i:10},'calling');a.request('hang');
 assert.equal(a.player.cash,cash+50)
});

test('a full wallet preserves the pending call and shift for one retry after spending',async t=>{
 const w=setup(t),a=await w.login();
 w.move(a,officeStops[0]);
 w.grant(a,1e9);w.grant(a,1e9-50);
 a.request('call',{i:0},'calling');w.advance(11900);
 a.reject('finish',{i:0});
 assert.equal(a.state.call.i,0);assert.equal(a.state.called,0);
 a.request('buy',{id:'fuqin'});
 a.request('finish',{i:0},'paid');a.reject('finish',{i:0});
 assert.equal(a.player.cash,2e9-prices[0]+5);
 w.grant(a,prices[0]-5);
 for(const [step,ms] of stepMS.entries()){
   a.request('order',{...atDesk,step});
   if(step===1)a.request('side',{building:2,step:step+1,i:step});
   w.advance(ms)
 }
 const wage={step:3,building:2};
 a.reject('wage',wage);
 assert.equal(a.state.work.step,3);assert.equal(a.state.shifts,0);
 a.request('buy',{id:'xiangnian'});
 a.request('wage',wage);a.reject('wage',wage);
 assert.equal(a.player.cash,2e9-prices[1]+100);assert.equal(a.state.shifts,1);
 w.restart();const back=await w.login();
 assert.equal(back.player.cash,2e9-prices[1]+100);
 assert.deepEqual(back.state.homes,['fuqin','xiangnian']);
 assert.equal(back.state.shifts,1);assert.equal(back.state.called,1)
});

test('all eight top floors accept visitors, sell independently to both players and survive restart',async t=>{
 const w=setup(t),a=await w.login(1),b=await w.login(2);
 const list=a.state.directory,ids=['fuqin','xiangnian','yuanda','yintai','luhu','parkc','xidun','royal'];
 assert.deepEqual(list.map(r=>r.id),ids);
 assert.deepEqual(list.map(r=>r.price),prices);
 assert.deepEqual(list.map(r=>r.floor),[8,35,39,46,27,8,20,25]);
 const cost=prices.reduce((sum,x)=>sum+x,0);
 for(const peer of [a,b])w.grant(peer,cost);
 const oldSession=[];
 for(const peer of [a,b]){
   assert.deepEqual(peer.state.homes,[]);
   let remaining=cost+50;
   for(const [i,r] of residences.entries()){
     const id=ids[i];
     peer.reject('home',{id});
     peer.request('tour',{id,x:1,y:2,z:3,price:1});
     assert.deepEqual(position(peer.player),r.home);
     assert.equal(peer.player.cash,remaining);assert.equal(peer.state.homes.includes(id),false);
     w.move(peer,r.down);
     peer.reject('lift',{id,top:1});peer.reject('lift',{id,top:false});
     peer.request('lift',{id,top:true,y:0});
     assert.deepEqual(position(peer.player),r.up);
     peer.reject('lift',{id,top:true});
     peer.request('lift',{id,top:false});assert.deepEqual(position(peer.player),r.down);
     assert.equal(peer.player.cash,remaining);
     const key=peer.state.key;
     peer.request('buy',{id,price:1,amount:-1,discount:1});
     remaining-=prices[i];
     assert.equal(peer.player.cash,remaining);
     assert.deepEqual(peer.state.homes,ids.slice(0,i+1));
     peer.reject('buy',{id,key});peer.reject('buy',{id});
     peer.request('home',{id,x:100,y:0,z:0});
     assert.deepEqual(position(peer.player),r.home)
   }
   oldSession.push(peer.state.key)
 }
 assert.deepEqual(position(a.player),position(b.player));
 w.restart();
 for(let n=1;n<=2;n++){
   const back=await w.login(n);
   assert.equal(back.player.cash,50);
   assert.deepEqual(back.state.homes,ids);
   assert.deepEqual(position(back.player),residences.at(-1).home);
   assert.deepEqual(back.last.welcome.recent.map(row=>row[0]),[...prices.map(p=>-p).reverse(),cost]);
   back.reject('home',{id:ids[0],key:oldSession[n-1]});
   for(const r of residences){
     back.reject('buy',{id:r.id});
     back.request('home',{id:r.id});assert.deepEqual(position(back.player),r.home)
   }
 }
});

function collapseD4(w,a){
 // Supply a legal server-side recent hit, then exercise the real rubble and repair timers.
 assert.equal(w.ctx.modules.rubble.levels(2),5);
 a.player.firedAt=w.clock();
 const base={k:'b2',x:-118,z:191};
 a.write('rubble.break',{...base,d:[0]});
 a.write('rubble.break',{...base,f:[2,0,1,0]});
 assert.equal(w.ctx.modules.rubble.levels(2),2)
}

test('commute checks quote expiry, movement, seat, cash and active jobs; D4 lobby entry is free',async t=>{
 const w=setup(t),a=await w.login();
 w.move(a,origin);
 a.reject('ride',{blocked:[],fee:0,distance:0});
 a.request('quote');w.advance(45001);a.reject('ride',{blocked:[]});
 a.request('quote');w.move(a,[origin[0]+13,...origin.slice(1)]);a.reject('ride',{blocked:[]});
 a.request('quote');w.move(a,[origin[0],origin[1]+4,...origin.slice(2)]);a.reject('ride',{blocked:[]});
 for(const blocked of [0,-1,[246],[-1],[.5],['1'],null,officeStops.map((_,i)=>i)]){
   a.request('quote');a.reject('ride',{blocked})
 }
 a.player.data.field={job:{}};a.reject('quote');delete a.player.data.field;
 w.move(a,[17841.9,.12,191.3,0]);
 assert.ok(a.request('quote',{distance:0}).fee>a.player.cash);
 a.reject('ride',{blocked:[],fee:0});assert.equal(a.player.cash,50);
 w.move(a,[-118,.12,191,0]);
 assert.equal(a.request('quote').fee,0);
 const {seat}=a.request('ride',{blocked:[]},'arrive');
 assert.deepEqual(position(a.player),officeStops[seat]);
 assert.equal(a.player.cash,50);assert.equal(a.last['motor.car'],undefined)
});

test('a short commute from right outside D4 goes directly to a chair for the quoted base fare',async t=>{
 const w=setup(t),a=await w.login();
 w.move(a,[-158.1,.12,191.3,0]);
 const quote=a.request('quote');
 assert.equal(quote.distance,0);assert.equal(quote.fee,taxiKinds[0].base);
 const {seat}=a.request('ride',{blocked:[],fee:0},'arrive');
 assert.equal(a.last['motor.car'],undefined);
 assert.equal(a.player.cash,50-quote.fee);
 assert.deepEqual(position(a.player),officeStops[seat])
});

test('a quote taken inside the D4 lobby becomes invalid on walking outside, even within 12 m',async t=>{
 const w=setup(t),a=await w.login();
 w.move(a,[-149,.12,191.3,0]);
 assert.equal(a.request('quote').fee,0);
 w.advance(500);
 a.write('pos',{x:-158.1,y:.12,z:191.3,a:0,shift:a.player.shift});
 assert.equal(a.player.x,-158.1);
 a.reject('ride',{blocked:[]});
 assert.equal(a.request('quote').fee,taxiKinds[0].base)
});

test('existing driver, waiting taxi and passenger orders prevent a second commute or home warp',async t=>{
 const w=setup(t),a=await w.login();
 w.grant(a,prices[0]);a.request('buy',{id:'fuqin'});
 w.move(a,origin);
 a.request('quote');
 a.motor('driver',{action:'list'});
 const offer=a.last['motor.driver'].offers[0];
 a.motor('driver',{action:'accept',id:offer.id});
 assert.ok(w.ctx.modules.motor.driving(a.player));
 a.reject('ride',{blocked:[]});a.reject('quote');a.reject('home',{id:'fuqin'});
 assert.deepEqual(position(a.player),origin);
 a.motor('driver',{action:'cancel'});
 assert.equal(w.ctx.modules.motor.driving(a.player),false);
 a.request('quote');
 const {x,z}=a.player;
 a.motor('plan',{route:[[x-3,0,z],[x-3,0,z-1000]],name:'测试行程'});
 const {token,fares}=a.last['motor.fares'];
 a.motor('book',{token,tier:0});
 assert.ok(w.ctx.modules.motor.hasCab(a.player));
 a.reject('ride',{blocked:[]});a.reject('quote');a.reject('home',{id:'fuqin'});
 assert.equal(a.player.cash,50);
 a.motor('board',{id:a.last['motor.ok'].id});
 assert.equal(a.player.ride.seat,1);
 a.reject('quote');a.reject('call',{i:1});a.reject('home',{id:'fuqin'});
 assert.equal(a.player.cash,50-fares[0])
});

test('one instant commute, one payment and no taxi or second warp on reconnect',async t=>{
 const w=setup(t);let a=await w.login(1);
 const b=await w.login(2);
 w.move(a,origin);
 const q=a.request('quote',{x:-158.1,z:191.3,distance:0,fee:0});
 assert.equal(q.distance,1000);assert.equal(q.fee,fare(0,1000));
 assert.equal(q.layout.length*6,246);
 const shift=a.player.shift;
 const {seat,fee,reassigned}=a.request('ride',{blocked:[],fee:0,x:0,z:0},'arrive');
 assert.equal(reassigned,false);assert.equal(fee,q.fee);
 assert.equal(a.player.shift,shift+1);assert.equal(a.player.cash,50-q.fee);
 assert.deepEqual(position(a.player),officeStops[seat]);
 assert.equal(a.last['motor.car'],undefined);assert.equal(b.last['motor.car'],undefined);
 a.reject('ride',{blocked:[],key:q.key});a.reject('ride',{blocked:[]});
 a.presence(true);w.advance(19000);a=w.resume(a);
 assert.equal(a.player.cash,50-q.fee);
 assert.deepEqual(position(a.player),officeStops[seat]);
 w.restart();const back=await w.login(1);
 assert.deepEqual(position(back.player),officeStops[seat]);
 assert.equal(back.player.cash,50-q.fee);
 assert.deepEqual(back.last.welcome.recent.map(row=>row[0]),[-q.fee])
});

test('same-tick occupants, alternate seats and broken desks preserve a stable account preference',async t=>{
 const w=setup(t),a=await w.login(1),b=await w.login(2),c=await w.login(3);
 const lobby=[-118,.12,191,0],ride=p=>p.request('ride',{blocked:[]},'arrive');
 for(const q of [a,b,c])w.move(q,lobby);
 a.request('quote');const own=ride(a).seat;
 w.move(a,lobby);a.request('quote');
 // Occupancy changes after the quote. Each request re-checks live people.
 w.move(b,officeStops[own]);const second=ride(a);
 const gap=(i,j)=>Math.hypot(officeStops[i][0]-officeStops[j][0],officeStops[i][2]-officeStops[j][2]);
 assert.equal(second.reassigned,true);
 assert.ok(gap(own,second.seat)>2.44&&gap(own,second.seat)<6);
 assert.deepEqual(position(a.player),officeStops[second.seat]);
 w.move(a,lobby);w.move(b,lobby);
 a.request('quote');assert.equal(ride(a).seat,own);
 w.move(a,lobby);a.request('quote');
 const broken=a.request('ride',{blocked:[own]},'arrive');
 assert.ok(broken.reassigned&&broken.seat!==own);
 w.move(a,lobby);
 // Three players confirm before a single world tick, only one seat is intact.
 const blocked=officeStops.map((_,i)=>i).filter(i=>i!==own);
 for(const q of [a,b,c])q.request('quote');
 assert.equal(b.request('ride',{blocked},'arrive').seat,own);
 a.reject('ride',{blocked});c.reject('ride',{blocked});
 w.move(b,[officeStops[own][0],4.168,officeStops[own][2],0]);
 a.request('quote');assert.equal(ride(a).seat,own);
 assert.equal(a.player.cash,50);assert.equal(b.player.cash,50)
});

test('an interrupted quote, missing floor, full bank or call cannot debit a taxi fare',async t=>{
 const w=setup(t),a=await w.login(1),b=await w.login(2);
 w.move(a,origin);w.move(b,officeStops[1]);
 const blocked=officeStops.map((_,i)=>i);
 a.request('quote');a.reject('ride',{blocked});
 a.request('quote');a.request('call',{i:0},'calling');
 a.reject('ride',{blocked:[]});a.reject('quote');a.request('hang');
 a.request('quote');const resumed=w.resume(a);resumed.reject('ride',{blocked:[]});
 resumed.request('quote');collapseD4(w,b);resumed.reject('ride',{blocked:[]});
 assert.deepEqual(position(resumed.player),origin);assert.equal(resumed.player.cash,50);
 w.restart();const back=await w.login(1);
 assert.deepEqual(position(back.player),origin);assert.equal(back.player.cash,50);
 assert.deepEqual(back.last.welcome.recent,[])
});

test('a 2.8.0 shift is folded once, preserving its clock, verification and single payday',async t=>{
 const w=setup(t);
 for(let step=1;step<=6;step++){
   let a=await w.login(step);w.move(a,officeStops[step]);
   const at=w.clock(),start=at-40000;
   a.player.data.life.work={step,side:step>=5?3:step>=3?1:0,start,choice:1,at,until:at+4500,extra:0};
   w.ctx.save(a.player);a=w.resume(a);
   assert.equal(a.state.work.version,2);assert.equal(a.state.work.step,Math.ceil(step/2));
   assert.equal(a.state.work.start,start);
   const saved=a.state.work;a=w.resume(a);assert.deepEqual(a.state.work,saved);
   if(step<5)continue;
   const done={step:3,building:2};a.reject('wage',done);
   w.advance(4500);a.request('wage',done);a.reject('wage',done);
   assert.equal(a.player.cash,150);assert.equal(a.state.shifts,1)
 }
});

test('a pre-life garage keeps ownership, condition and energy across phone purchases and delivery',async t=>{
 const w=setup(t,true),spec=byStyle.get(28);
 let a=await w.login();
 assert.equal(a.player.data.life,undefined);
 w.grant(a,spec.price+prices[0]+spec.delivery);
 const curb={x:a.player.x-4,y:a.player.y,z:a.player.z,a:0,style:28};
 a.motor('buy',{...curb,price:1});
 const {id}=a.last['motor.ok'];
 assert.equal(a.player.cash,50+prices[0]+spec.delivery);
 a.motor('board',{id});a.motor('wear',{id,hp:61.75});
 w.advance(250);
 a.write('pos',{...curb,z:curb.z+30,shift:a.player.shift});
 w.advance(250);a.motor('exit',{id,hp:61.75});
 const garage=structuredClone(a.player.data.motor.garage);
 assert.equal(garage[28].hp,61.75);assert.ok(garage[28].fuel<100);
 w.restart();a=await w.login();
 assert.deepEqual(a.last['motor.start'].garage,garage);
 assert.deepEqual(a.state.homes,[]);
 a.request('buy',{id:'fuqin'});a.request('read',{i:0});
 assert.equal(a.player.cash,50+spec.delivery);
 w.restart();a=await w.login();
 assert.deepEqual(a.last['motor.start'].garage,garage);
 assert.deepEqual(a.state.homes,['fuqin']);assert.equal(a.state.read,1);
 const request={...curb,x:a.player.x+4,z:a.player.z,fee:0,price:0};
 a.motor('buy',request);assert.ok(a.last['motor.error']);
 assert.equal(a.player.cash,50+spec.delivery);
 a.motor('deliver',request);
 const car=a.last['motor.car'].car;
 assert.equal(car.hp,garage[28].hp);assert.equal(car.fuel,garage[28].fuel);
 assert.equal(a.player.cash,50);
 a.write('motor.deliver',{...request,seq:a.seq});
 assert.equal(a.player.cash,50);
 w.restart();a=await w.login();
 assert.equal(a.player.cash,50);assert.deepEqual(a.player.data.motor.garage,garage);
 assert.deepEqual(a.state.homes,['fuqin'])
});

test('all three personal aircraft reject unpaid claims, share movement and persist paid recall and hull condition',async t=>{
 const w=setup(t),styles=[18,19,34],ms=w.ctx.modules.motor;
 let a=await w.login(),b=await w.login(2);
 const order=(style,p=a.player)=>({style,x:p.x-5,y:p.y,z:p.z,a:0,fee:0,price:1,hp:100,fuel:100});
 const listed=a.last['motor.start'].catalog.filter(k=>k.price);
 assert.equal(listed.length,23);
 assert.ok(listed.some(k=>k.style===11&&k.price===18000000&&k.seats===1&&k.delivery===150&&!k.flight));
 assert.ok(listed.some(k=>k.style===35&&k.price===48800&&k.seats===4&&!k.flight));
 assert.deepEqual(listed.filter(k=>k.flight).map(k=>[k.style,k.flight,k.price,k.seats,k.delivery]),[
   [18,'heli',1000000,1,150],[19,'jet',20000000,1,150],[34,'dragon',100000000,1,150]
 ]);
 assert.equal(Math.max(...listed.map(k=>k.price)),100000000);
 for(const style of styles){
   for(const method of ['buy','deliver','claim']){
     const before=a.last['motor.error'];a.motor(method,order(style));
     assert.notEqual(a.last['motor.error'],before,method+' without payment or ownership');
     assert.equal(a.last['motor.car'],undefined);
     assert.equal(a.player.cash,50);
     assert.equal(a.player.ride,null)
   }
 }
 w.grant(a,121000450);
 let cash=a.player.cash;
 for(const style of styles){
   const req=order(style),s=byStyle.get(style);
   a.motor('buy',req);
   const id=a.last['motor.ok'].id,car=b.last['motor.car'].car;
   assert.equal(car.id,id);assert.equal(car.owner,a.player.id);assert.equal(car.style,style);
   assert.equal(a.player.cash,cash-=s.price);
   a.write('motor.buy',{...req,seq:a.seq});
   assert.equal(a.player.cash,cash);
   assert.equal(ms.garageCar(a.player,style),null);
   w.move(b,position(a.player));
   const prev=b.last['motor.error'];
   b.motor('board',{id});assert.notEqual(b.last['motor.error'],prev);
   assert.equal(b.player.ride,null,'a pilot seat is private');
   a.motor('board',{id});assert.equal(a.player.ride?.style,style);
   assert.equal(ms.raceCar(a.player),null);
   w.advance(250);
   a.write('pos',{...req,y:req.y+9,z:req.z+6,shift:a.player.shift});
   w.advance(250);
   const frame=b.last['motor.frame'].list.find(row=>row[0]===id);
   assert.ok(Math.abs(frame[2]-req.y-9)<.01,'altitude reaches a remote client');
   assert.equal(frame[6],100);
   a=w.resume(a);
   assert.deepEqual(a.last['motor.start'].ride,{id,seat:0,style});
   const held=a.last['motor.start'].cars.find(c=>c.id===id);
   assert.equal(held.people[0],a.player.id);
   assert.ok(Math.abs(held.y-frame[2])<.01);
   assert.equal(a.player.cash,cash);
   w.advance(250);
   a.write('pos',{...req,shift:a.player.shift});
   w.advance(250);
   a.motor('wear',{id,hp:70+style/10});
   a.motor('exit',{id});
   assert.equal(a.player.ride,null);
   assert.deepEqual(a.player.data.motor.garage[style],{hp:70+style/10,fuel:100,color:s.color});
   w.advance(1000)
 }
 assert.equal(cash,500);
 const owned=structuredClone(a.player.data.motor.garage);
 w.restart();a=await w.login();
 assert.deepEqual(a.last['motor.start'].garage,owned);
 for(const style of styles){
   const req=order(style);
   a.motor('buy',req);assert.equal(a.player.cash,cash);
   a.motor('deliver',req);assert.equal(a.player.cash,cash-=150);
   const c=a.last['motor.car'].car;
   assert.equal(c.style,style);assert.equal(c.hp,owned[style].hp);
   assert.equal(c.fuel,100);assert.equal(c.color,owned[style].color);
   const seq=a.seq;
   a=w.resume(a);
   assert.equal(a.last['motor.start'].seq,seq);
   assert.equal(a.last['motor.start'].cars[0].id,c.id);
   a.write('motor.deliver',{...req,seq});
   assert.equal(a.player.cash,cash);
   w.advance(1000)
 }
 w.restart();a=await w.login();
 assert.equal(a.player.cash,50);
 assert.deepEqual(a.last['motor.start'].garage,owned);
 a.motor('deliver',order(34));assert.equal(a.last['motor.car'],undefined);
 assert.equal(a.player.cash,50)
});

test('a personal aircraft cannot take over a street order or enter a ground race',async t=>{
 const w=setup(t),a=await w.login(),p=a.player;
 const req={x:p.x-5,y:p.y,z:p.z,a:0,style:18};
 w.grant(a,1000300);a.motor('buy',req);
 const id=a.last['motor.ok'].id,cash=p.cash;
 a.motor('driver',{action:'list'});
 const offer=a.last['motor.driver'].offers[0];
 a.motor('driver',{action:'accept',id:offer.id});
 assert.ok(w.ctx.modules.motor.driving(p));
 a.motor('board',{id});assert.equal(p.ride,null);
 a.motor('deliver',req);assert.equal(p.cash,cash);
 a.motor('driver',{action:'cancel'});
 a.motor('board',{id});assert.equal(p.ride?.style,18);
 assert.equal(w.ctx.modules.motor.raceCar(p),null)
});

test('loopback HTTP + WebSocket expose life in the production street module set and resume safely',async t=>{
 const origin='https://street.invalid',signal=AbortSignal.timeout(8000);
 let now=start,site,base;
 const sockets=new Set();
 const root=sandbox(t,()=>{for(const ws of sockets)ws.terminate();site?.close()});
 async function listen(){
   site=createSite({root,sms,origin,factories:{field,motor,activity,rubble,transit},options:{clock:()=>now,requireZones:true}});
   site.http.listen(0,'127.0.0.1');await once(site.http,'listening',{signal});
   base='http://127.0.0.1:'+site.http.address().port+'/online/';
   assert.equal((await status()).players,0)
 }
 const status=async()=>(await fetch(base+'status',{signal})).json();
 const login=()=>identify(async(path,data)=>{
   const response=await fetch(base+path,{signal,method:'POST',headers:{origin,'content-type':'application/json'},
     body:JSON.stringify({...data,remember:false})});
   assert.equal(response.status,200,'loopback '+path);return response.json()
 },1);
 async function connect(auth){
   const ws=new WebSocket(base.replace('http:','ws:')+'ws',{origin});
   sockets.add(ws);
   await once(ws,'open',{signal});
   const stream=on(ws,'message',{signal});
   const send=(t,fields={})=>ws.send(JSON.stringify({t,...fields}));
   async function next(type){
     for(;;){
       const {value}=await stream.next(),m=JSON.parse(value[0].toString());
       assert.notEqual(m.t,'motor.error','unexpected motor rejection');
       if(m.t===type)return m
     }
   }
   async function close(){
     await stream.return();
     const closed=once(ws,'close',{signal});ws.close();await closed;
     sockets.delete(ws)
   }
   send('join',{...auth,ver:1,zones:1});
   const welcome=await next('welcome'),state=await next('life.state');
   send('presence',{playing:true,input:true});
   return {send,close,welcome,state,next,reply:()=>next('life.state')}
 }
 await listen();
 const a=await connect({ticket:await login()});
 assert.equal(a.state.action,'init');assert.equal(a.state.directory.length,8);
 assert.equal((await status()).players,1);
 const [player]=site.r.players.values(),spec=byStyle.get(28),flat=residences[4];
 assert.ok(site.r.ctx.earn(player,spec.price+flat.price,'本地测试'));
 a.send('motor.buy',{style:28,seq:1,x:player.x-4,y:player.y,z:player.z,a:0});
 await a.next('motor.ok');
 a.send('life.buy',{key:a.state.key,id:flat.id,price:1});
 const purchase=await a.reply();assert.equal(purchase.action,'buy');
 a.send('life.home',{key:purchase.key,id:flat.id});
 const warp=await a.reply();assert.equal(warp.action,'home');
 assert.deepEqual(position(player),flat.home);
 a.send('life.call',{key:warp.key,i:0});
 const started=await a.reply();
 assert.equal(started.action,'calling');assert.equal(started.call.until-now,11900);
 now+=11900;
 const finish={i:0,key:started.key};
 a.send('life.finish',finish);a.send('life.finish',finish);
 assert.equal((await a.reply()).action,'paid');assert.equal((await a.reply()).action,'error');
 await a.close();
 const b=await connect({resume:a.welcome.resume});
 assert.equal(b.welcome.rejoin,true);assert.equal(b.welcome.me.cash,a.welcome.me.cash+5);
 assert.equal(b.state.called,1);assert.equal(b.state.call,null);
 b.send('life.finish',finish);assert.equal((await b.reply()).action,'error');
 b.send('life.sync');assert.equal((await b.reply()).called,1);
 await b.close();
 site.close();site=null;now+=65000;await listen();
 const back=await connect({ticket:await login()});
 assert.equal(back.welcome.rejoin,false);
 assert.equal(back.welcome.me.cash,a.welcome.me.cash+5);
 assert.deepEqual(position(back.welcome.me),flat.home);
 assert.deepEqual(back.state.homes,[flat.id]);assert.equal(back.state.called,1);
 const garage=(await back.next('motor.start')).garage;
 assert.deepEqual(garage[28],{hp:100,fuel:100,color:spec.color});
 assert.deepEqual(back.welcome.recent.map(row=>row[0]),[5,-flat.price,-spec.price,spec.price+flat.price]);
 back.send('life.finish',finish);assert.equal((await back.reply()).action,'error');
 await back.close()
});

test('invitation read flags above the 31-bit mask survive a restart without changing old mail',async t=>{
 const w=setup(t),a=await w.login(1);
 a.request('read',{i:0});for(const i of [32,38])a.write('life.read',{i});
 for(const i of [31,32,36,37,38,39,37,38])a.write('life.inbox',{key:a.state.key,i,minute:675,pin:1900});
 assert.equal(a.request('sync',{},'init').post.length,5);
 assert.ok(!a.state.post[1].opened&&!a.state.post[4].opened);
 for(const i of [31,36,37,38,31,38])a.request('read',{i});
 assert.equal(a.state.read,1);w.restart();const b=await w.login(1);
 assert.deepEqual(b.state.post.map(d=>[d.i,!!d.opened]),[[31,true],[32,false],[36,true],[37,true],[38,true]]);
 assert.equal(b.state.read,1)
});
