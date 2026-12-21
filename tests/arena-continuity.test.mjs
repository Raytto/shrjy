// Replay browser visibility, connection loss and re-entry with the real pool,
// queue, room and standings. No HTTP, external accounts or SMS provider.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {arenaPool} from '../hosting/online/arena-pool.mjs';
import {ranking} from '../hosting/online/arena-rating.mjs';

function fixture(t,matchWait=120000){
 const db=new DatabaseSync(':memory:'),ratings=ranking(db);
 const start=1800000000000;
 let time=start;
 const accounts={enter:id=>({id,name:id,avatar:0,device:'test-'+id}),arena:ratings};
 const pool=arenaPool(accounts,{clock:()=>time,matchWait});
 t.after(()=>{pool.close();db.close()});
 class Client extends EventEmitter{
   constructor(){
     super();this.readyState=1;this.bufferedAmount=0;this.received=new Map();
     pool.socket(this)
   }
   send(s){
     if(typeof s!=='string')return;
     const m=JSON.parse(s);
     if(['bye','welcome','arena.state','arena.profile','arena.result','queue'].includes(m.t))this.received.set(m.t,m)
   }
   ping(){this.emit('pong')}
   close(code=1000){if(this.readyState===1){this.readyState=3;this.emit('close',code)}}
   terminate(){this.close(1006)}
   write(m){if(this.readyState===1)this.emit('message',Buffer.from(JSON.stringify(m)),false)}
   last(type){return this.received.get(type)}
   presence(hidden=false){this.write({t:'presence',playing:true,input:!hidden,hidden})}
   enter(){
     this.write({t:'arena.match',outfit:{},wire:1,motion:1});
     assert.ok(this.last('welcome'));this.presence();return this
   }
 }
 function login(id){
   const c=new Client();
   c.write({t:'queue'});assert.equal(c.last('queue')?.ready,true);
   c.write({t:'join',ver:1,zones:1,wire:1,motion:1,ticket:id});return c
 }
 function resume(previous){
   const c=new Client();
   c.write({t:'join',ver:1,zones:1,wire:1,motion:1,resume:previous.last('welcome').resume});
   assert.equal(c.last('welcome')?.rejoin,true);c.presence();return c
 }
 function advance(ms,...visible){
   const end=time+ms;
   while(time<end){
     time=Math.min(end,time+250);
     if((time-start)%3000===0)for(const c of visible)c.presence();
     pool.tick()
   }
 }
 const game=()=>[...pool.rooms][0]?.ctx.modules.arena;
 return {login,resume,advance,game,ratings,pool,now:()=>time}
}

test('a hidden roof guest cannot start a flight or lose a match to the background timeout',t=>{
 const {login,advance,game,ratings}=fixture(t);
 const a=login('A').enter(),b=login('B').enter();
 advance(1000,a,b);b.presence(true);
 assert.equal(game().stats.until,0);
 assert.equal(a.last('arena.state').waiting,1);
 advance(119000,a);
 assert.equal(game().stats.phase,'lobby');assert.ok(!b.player.arenaPlane);
 advance(1000,a);assert.match(b.last('bye').why,/后台/);
 assert.equal(ratings.profile('B').total,0);
 assert.equal(game().stats.phase,'lobby')
});

test('returning to the roof restores a full clock and a hidden third guest sits out without a loss',t=>{
 const {login,advance,game,ratings,now}=fixture(t,10000);
 const a=login('A').enter(),b=login('B').enter();
 advance(8000,a,b);b.presence(true);advance(4000,a);
 assert.equal(game().stats.phase,'lobby');
 b.presence();assert.equal(game().stats.until,now()+10000);
 const c=login('C').enter();c.presence(true);
 advance(9750,a,b);assert.equal(game().stats.phase,'countdown');
 advance(250,a,b);assert.equal(game().stats.phase,'playing');
 assert.equal(game().stats.alive,30);assert.equal(game().bots.bots.size,28);
 assert.ok(a.player.arenaPlane&&b.player.arenaPlane);
 assert.match(c.last('bye').why,/重新匹配/);assert.equal(ratings.profile('C').total,0)
});

test('an explicit score reconnect restores the podium, a fresh login starts clean and never scores twice',t=>{
 const {login,resume,advance,game,ratings,pool}=fixture(t,500);
 const a=login('A').enter(),b=login('B').enter();
 advance(1000,a,b);
 // Narrow the match to its two finalists without running a twenty minute battle.
 for(const bot of game().bots.bots.values())bot.hp=0;
 b.write({t:'quit'});assert.equal(a.last('arena.result')?.row.place,1);
 a.terminate();advance(700);
 const replay=resume(a);
 assert.equal(replay.last('arena.result')?.row.place,1);
 replay.terminate();advance(700);
 const again=login('A');
 assert.ok(again.last('arena.profile'));assert.ok(!again.last('arena.result'));
 assert.equal(again.last('arena.profile').history.total,1);
 again.enter();advance(500,again);
 assert.equal(again.last('welcome').rejoin,false);
 assert.equal(again.last('arena.state').phase,'lobby');
 assert.equal(pool.rooms.size,1);assert.equal(ratings.profile('A').total,1)
});

test('history and selection keep the locker alive while idle clients get an explicit timeout',t=>{
 const {login,advance,pool}=fixture(t);
 const idle=login('idle'),browsing=login('history'),selecting=login('selection');
 assert.equal(pool.rooms.size,0);assert.equal(pool.queue.count,0);
 advance(590000);
 browsing.write({t:'arena.history',page:0});selecting.write({t:'arena.active'});
 advance(20000);
 assert.match(idle.last('bye').why,/长时间无操作/);
 assert.equal(browsing.readyState,1);assert.equal(selecting.readyState,1);
 assert.equal(pool.rooms.size,0);
 selecting.enter();assert.equal(selecting.last('arena.state').waiting,1)
});

const clientSource=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const settle=()=>new Promise(resolve=>setImmediate(resolve));

// Exercise the entry script with a local bridge. Its clock, sockets and
// requests are manually advanced, including replies from a previous socket.
function entrance({denied=false}={}){
 const sockets=[],requests=[],entered=[],exits=[],timers=[],pulses=new Set(),pages=[];
 const bridge={
   socket(arena){
     if(denied){denied=false;throw new Error('socket unavailable')}
     const w={arena,readyState:1,send(){},close(){this.readyState=3},
       grant(){this.onmessage({data:JSON.stringify({t:'queue',ready:true,key:'spot',players:1,cap:30})})}};
     sockets.push(w);return w
   },
   request(action,data){
     return new Promise(reply=>requests.push({action,data,reply}))
   }
 };
 const elements=new Map();
 const $=id=>{
   if(!elements.has(id))elements.set(id,{replaceChildren(){},querySelector(){return {}}});
   return elements.get(id)
 };
 const entry=runInNewContext(`(()=>{
   let inArena=false;
   ${clientSource('online/entrance')}
   authPage=head=>{pages.push(head);return ++authId};
   status=()=>{};
   function finish(why){leaveLine();exits.push(why)}
   return {login,get waiting(){return !!waiting}}
 })()`,{
   StreetStart:{start(){},ready:true,entryProgress:()=>'<div id="onProgress"></div>',report(){}},window:{parkOnline:bridge},hosted:true,me:null,guard:{awaitStart:true},touchUI:true,$,
   pauseIcon:()=>'',min:Math.min,pages,exits,
   connect:(ticket,retry,w)=>entered.push({ticket,retry,w}),
   setInterval:fn=>{pulses.add(fn);return fn},clearInterval:fn=>pulses.delete(fn),
   setTimeout:fn=>timers.push(fn),clearTimeout(){}
 });
 function reconnect(){
   sockets.at(-1).onclose();timers.shift()();const w=sockets.at(-1);w.onopen();return w
 }
 return {entry,requests,sockets,reconnect,entered,pages,exits,pulses}
}

test('a browser refusing the socket releases the queue timer and permits another mode',()=>{
 const {entry,exits,pulses,sockets}=entrance({denied:true});
 entry.login(true);
 assert.equal(entry.waiting,false);assert.equal(pulses.size,0);
 assert.match(exits[0],/重试/);
 entry.login(false);
 assert.equal(sockets.length,1);assert.equal(sockets[0].arena,false);assert.equal(pulses.size,1)
});

test('a failed recall is retried only on restored admission, even if the old reply arrives late',async()=>{
 for(const late of [false,true]){
   const {entry,requests,sockets,reconnect,entered,pulses}=entrance();
   entry.login(late);sockets[0].grant();
   const fail=async()=>{requests[0].reply({error:'offline'});await settle()};
   if(!late)await fail();
   const next=reconnect();
   assert.equal(requests.length,1);next.grant();
   if(late){assert.equal(requests.length,1);await fail()}
   assert.deepEqual(requests.map(v=>v.action),['recall','recall']);
   assert.ok(requests.every(r=>r.data.line==='spot'&&!!r.data.arena===late));
   requests[1].reply({ticket:'accepted'});await settle();
   assert.deepEqual(entered,[{ticket:'accepted',retry:false,w:next}]);
   assert.equal(pulses.size,0)
 }
});

test('a successful delayed recall waits for the new socket offer and enters only once',async()=>{
 const {entry,requests,sockets,reconnect,entered}=entrance();
 entry.login(true);sockets[0].grant();
 const next=reconnect();requests[0].reply({ticket:'accepted'});await settle();
 assert.equal(entered.length,0);
 next.grant();await settle();
 assert.equal(requests.length,1);assert.deepEqual(entered,[{ticket:'accepted',retry:false,w:next}])
});

test('an open phone form survives queue recovery without repeating authentication',async()=>{
 const {entry,requests,sockets,reconnect,pages}=entrance();
 entry.login();sockets[0].grant();
 requests[0].reply({login:true});await settle();
 assert.equal(pages.at(-1),'手机号登录');
 const before=pages.length;
 reconnect().grant();await settle();
 assert.equal(pages.length,before);assert.deepEqual(requests.map(r=>r.action),['recall'])
});

test('full kit recovery releases the last unsent shot without replaying it or losing ordinary pending shots',()=>{
 const item={id:'pulse',loaded:1},kit={slots:[item]},catalog={pulse:{kind:'gun'}};
 const guard={slot:0,path:'pulse',clip:1},out=[];
 let fires=0,healthy=true;
 const arena=runInNewContext(clientSource('arena')+';Arena',{
   Online:{me:{hp:100},arena:true,connected:true,canFire:()=>healthy,send:m=>out.push(m)},
   document:{body:{classList:{toggle(){}}}},ArenaFlight:{airborne:false},ArenaLoot:{fishing:false},
   ArenaKit:{current:()=>item,kit,update(){},catalog},fireGuard(){fires++},
   results:null,profile(){},leaveLocker(){},pause(){},guard,gate:'',paused:false,cool:0,player:{},
   max:Math.max,performance:{now:()=>10},W:1,H:1
 });
 const snapshot={t:'arena.kit',kit,hp:100,ack:0};
 arena.receive({t:'arena.state',phase:'playing',dead:false,air:false});
 arena.receive({...snapshot,catalog});
 assert.ok(arena.shot('pulse',{x:0,y:1,z:0}));
 arena.receive(snapshot);assert.equal(guard.clip,0);
 arena.receive({...snapshot,catalog});assert.equal(guard.clip,1);
 assert.equal(out.length,1);
 healthy=false;arena.use();assert.equal(fires,0);assert.equal(guard.clip,1);
 healthy=true;arena.use();assert.equal(fires,1)
});

test('stale uplink rejects the shot before recoil, rate-limits notices and never queues a replay',()=>{
 const online=readFileSync(new URL('../src/online.js',import.meta.url),'utf8');
 const at=online.indexOf(' function canFire()'),end=online.indexOf(' function notice(',at);
 assert.ok(at>0&&end>at);
 const warnings=[],frames=[],pulses=[];
 const ctx={connected:true,cityLink:false,lastFrame:1000,rejectUntil:0,performance:{now:()=>time},
  socket:{readyState:1,bufferedAmount:0,send:s=>frames.push(JSON.parse(s))},wire:null,
  notice:s=>warnings.push(s),reticle:k=>pulses.push(k),outstanding:new Map()};
 let time=2710;
 const {send,canFire}=runInNewContext(online.slice(at,end)+';({send,canFire})',ctx);
 for(let i=0;i<22;i++){
   assert.equal(canFire(),false);assert.equal(send({t:'arena.shot',seq:i}),false)
 }
 assert.equal(warnings.length,1);assert.equal(ctx.outstanding.size,0);assert.equal(frames.length,0);
 ctx.lastFrame=time;ctx.socket.bufferedAmount=78000;
 assert.equal(send({t:'field.shot',seq:25}),false);
 ctx.socket.bufferedAmount=0;ctx.connected=false;time+=1500;
 assert.equal(send({t:'field.shot',seq:26}),false);assert.equal(warnings.length,2);
 ctx.connected=true;ctx.lastFrame=time;
 assert.ok(canFire());assert.ok(send({t:'field.shot',seq:27}));
 assert.deepEqual(frames.map(m=>m.seq),[27]);assert.deepEqual(pulses,['cast']);
 assert.deepEqual([...ctx.outstanding.keys()],[27])
});
