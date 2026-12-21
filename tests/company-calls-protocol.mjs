// Imported by life.test.mjs to share its real room/SQLite/WAL fixture.
// Only the room's wall clock, SMS adapter and WebSocket transport are test doubles.
import test from 'node:test';
import assert from 'node:assert/strict';

export default function companyScenarios(setup){
 test('company line · ten ordered shifts then four persistent, nonrepeating shuffles',async t=>{
   const w=setup(t),day=86400000;let a=await w.login(),previous=null;
   const seen=[];
   for(let round=0;round<14;round++){
     const list=a.state.callList;
     assert.equal(a.state.round,round);
     assert.equal(list.length,10);assert.equal(new Set(list).size,10);
     assert.ok(list.every(i=>Number.isInteger(i)&&i>=0&&i<100));
     if(round<10)assert.deepEqual(list,Array.from({length:10},(_,i)=>round*10+i));
     else assert.notEqual(list[0],previous);
     a.reject('batch',{round:900,called:1023,order:list.toReversed()});
     for(const [slot,i] of list.entries()){
       a.presence();
       const count=round*10+slot,called=(1<<slot)-1,key=a.state.key;
       assert.equal(a.state.callCount,count);assert.equal(a.state.called,called);
       a.reject('call',{i:100,slot,called:0,round});
       const {call}=a.request('call',{i,held:{i,ms:11900}},'calling');
       assert.equal(call.until-w.clock(),11900);
       w.advance(11900);
       a.reject('finish',{i,key});
       a.request('finish',{i,price:500,called:1023},'paid');
       assert.equal(a.player.cash,50+5*(count+1));
       assert.equal(a.state.callCount,count+1);
       assert.equal(a.state.called,(1<<(slot+1))-1);
       assert.deepEqual(a.state.callList,list);assert.equal(a.state.held,null);
       a.reject('finish',{i});a.reject('call',{i});
       if(slot===4){
         a=w.resume(a);assert.deepEqual(a.state.callList,list);
         assert.equal(a.state.called,31);assert.equal(a.state.callCount,count+1)
       }
       if(slot===7&&round>=9){
         w.restart(day);a=await w.login();assert.deepEqual(a.state.callList,list);
         assert.equal(a.state.called,255);assert.equal(a.state.callCount,count+1)
       }
       if(round<10)seen.push(i);previous=i
     }
     assert.equal(a.state.called,1023);assert.equal(a.state.round,round);
     if(round<13){
       const key=a.state.key;
       a.request('batch',{order:Array(10).fill(0),seed:0});
       a.reject('batch',{key});a.reject('batch');assert.equal(a.state.called,0);
       if(round>=9){
         const order=a.state.callList;
         w.restart(day);a=await w.login();
         assert.deepEqual(a.state.callList,order);assert.equal(a.state.called,0)
       }
     }
   }
   assert.deepEqual(seen,Array.from({length:100},(_,i)=>i));
   w.restart();a=await w.login();
   assert.equal(a.player.cash,750);assert.equal(a.state.callCount,140);
   assert.equal(a.state.round,13);assert.equal(a.state.called,1023);
   const b=await w.login(2);
   assert.equal(b.player.cash,50);assert.equal(b.state.called,0);
   assert.equal(b.state.round,0);assert.equal(b.state.callCount,0);
   assert.deepEqual(b.state.callList,Array.from({length:10},(_,i)=>i))
 });
 test('company line · reconnect, restart, displaced session, lost paid reply, active timer and explicit hang',async t=>{
   const w=setup(t);let a=await w.login();
   const at=w.clock(),first=a.request('call',{i:0},'calling');
   w.advance(4937);a=w.resume(a);
   assert.equal(a.state.call,null);assert.deepEqual(a.state.held,{i:0,ms:4937});
   a.reject('finish',{i:0,key:first.key});
   // Held calls are passive. The player can leave the original street spot,
   // work at D4 or obtain a normal trip quote before returning.
   a.request('quote');
   w.advance(7500);w.restart();a=await w.login();
   assert.ok(w.clock()-at>60000);assert.equal(a.state.held.ms,4937);
   assert.equal(a.state.callCount,0);assert.equal(a.player.cash,50);
   a.reject('finish',{i:0});a.reject('call',{i:10});
   const second=a.request('call',{i:0,ms:11900,at:0},'calling');
   assert.equal(second.call.until-w.clock(),6963);
   w.advance(1337);w.restart();a=await w.login();
   assert.deepEqual(a.state.held,{i:0,ms:6274});
   w.advance(61000); // Respect the real OTP throttle on the second local device.
   a.request('call',{i:0},'calling');w.advance(1290);
   const old=a;a=await w.login();
   assert.equal(old.readyState,3);assert.deepEqual(a.state.held,{i:0,ms:7564});
   a.reject('finish',{i:0,key:old.state.key});
   const active=a.request('call',{i:0},'calling');
   assert.equal(active.call.until-w.clock(),4336);
   assert.deepEqual(a.request('sync',{},'init').call,active.call);
   a.reject('quote');w.advance(4335);a.reject('finish',{i:0});w.advance(1);
   // Drop the UI receipt, then replay both the old and the current key.
   const key=a.state.key,send=a.send.bind(a);
   a.send=raw=>{if(JSON.parse(raw).action!=='paid')send(raw)};
   a.write('life.finish',{key,i:0});
   assert.notEqual(a.state.action,'paid');a=w.resume(a);
   assert.equal(a.player.cash,55);assert.equal(a.state.called,1);
   assert.equal(a.state.callCount,1);assert.equal(a.state.held,null);
   a.reject('finish',{key,i:0});a.reject('finish',{i:0});
   a.request('call',{i:1},'calling');w.advance(6100);a.request('hang');
   w.restart();a=await w.login();
   assert.equal(a.state.held,null);assert.equal(a.player.cash,55);
   assert.equal(a.request('call',{i:1},'calling').call.until-w.clock(),11900);
   a.request('hang');assert.deepEqual(a.last.welcome.recent.map(row=>row[0]),[5])
 });
 test('company line · independent out-of-order calls survive alternate contacts, WAL restart and receipt replay',async t=>{
   const w=setup(t);let a=await w.login(),b=await w.login(2);
   const begin=(id,elapsed=0)=>{
     const {call}=a.request('call',{i:id,held:{i:id,ms:11900},slot:0,called:1023},'calling');
     assert.deepEqual(call,{i:id,at:w.clock()-elapsed,until:w.clock()+11900-elapsed})
   };
   const finish=(id,elapsed=0)=>{
     const key=a.state.key;
     w.advance(11900-elapsed-1);a.reject('finish',{i:id});w.advance(1);
     a.reject('finish',{i:(id+1)%10});
     a.request('finish',{i:id,amount:1000},'paid');
     a.reject('finish',{i:id,key});a.reject('finish',{i:id});a.reject('call',{i:id})
   };
   begin(8);w.advance(4312);a=w.resume(a);
   assert.deepEqual(a.state.held,{i:8,ms:4312});
   begin(4);a.reject('call',{i:8});w.advance(3287);a=w.resume(a);
   assert.deepEqual(a.state.held,{i:4,ms:3287});assert.deepEqual(a.state.pausedCalls,[8]);
   begin(3);w.advance(342);a.request('hang');assert.deepEqual(a.state.pausedCalls,[4,8]);
   assert.equal(a.state.held,null);assert.equal(a.player.cash,50);
   // The second account can dial the same slot without inheriting a timer or a payout.
   assert.equal(b.request('call',{i:8},'calling').call.until-w.clock(),11900);
   b.request('hang');assert.equal(b.player.cash,50);assert.equal(b.state.called,0);
   w.restart();a=await w.login();
   assert.deepEqual(a.state.pausedCalls,[4,8]);
   begin(3);finish(3);assert.equal(a.state.called,8);a.reject('batch');
   begin(8,4312);finish(8,4312);assert.equal(a.state.called,264);
   w.restart();a=await w.login();b=await w.login(2);
   assert.equal(a.state.called,264);assert.equal(a.player.cash,60);
   assert.equal(b.state.called,0);assert.equal(b.player.cash,50);
   begin(4,3287);finish(4,3287);assert.equal(a.state.pausedCalls,null);
   for(const id of [9,1,6,2,7,5,0]){a.presence();begin(id);finish(id)}
   assert.equal(a.state.called,1023);assert.equal(a.player.data.life.company.last,0);
   assert.equal(a.player.cash,100);assert.equal(a.state.callCount,10);
   w.restart();a=await w.login();
   assert.equal(a.player.data.life.company.last,0);
   a.request('batch');assert.equal(a.state.round,1);assert.equal(a.state.called,0);
   assert.deepEqual(a.state.callList,Array.from({length:10},(_,i)=>i+10));
   a.reject('call',{i:8});a.reject('finish',{i:0});begin(18);finish(18);
   w.restart();a=await w.login();assert.equal(a.state.called,256);
   assert.equal(a.player.cash,105);assert.equal(a.state.callCount,11);
   assert.deepEqual(a.last.welcome.recent.map(row=>row[0]),Array(11).fill(5))
 });
 test('company line · migrate sparse original masks and completed historical batches only once',async t=>{
   const w=setup(t,true);
   const cases=[[0,0b10100110,0b10100110,4,0],[0,255,255,8,8],[4,13,255,35,8],[2,0,255,16,8]];
   for(const [n,[round,called]] of cases.entries()){
     const a=await w.login(n+1);
     a.player.data.life={read:129,homes:['fuqin'],shifts:9,work:null,round,called};
     w.ctx.save(a.player)
   }
   w.restart();
   for(const [n,[round,called,mask,count,i]] of cases.entries()){
     const a=await w.login(n+1);
     assert.equal(a.player.data.life.round,round);assert.equal(a.player.data.life.called,called);
     assert.deepEqual(a.state.homes,['fuqin']);assert.equal(a.state.read,129);assert.equal(a.state.shifts,9);
     assert.equal(a.state.called,mask);assert.equal(a.state.round,0);
     assert.equal(a.state.callCount,count);a.reject('call',{i:1});
     a.request('call',{i},'calling');w.advance(11900);a.request('finish',{i},'paid');
     assert.equal(a.state.called,mask|(1<<i));assert.equal(a.state.callCount,count+1);
     assert.equal(a.player.cash,55)
   }
   w.restart();
   for(const [n,[,,mask,count,i]] of cases.entries()){
     const a=await w.login(n+1);
     assert.equal(a.state.called,mask|(1<<i));assert.equal(a.state.callCount,count+1);
     assert.equal(a.player.cash,55);a.reject('call',{i});
     if(n===0)a.request('call',{i:3},'calling')
   }
 });
}
