// Exercise the actual client and server lease implementations with
// deterministic delivery. No test modes or extra endpoints in production.
import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {EventEmitter} from 'node:events';
import zone,{focus,zoneKey} from '../hosting/online/zone.mjs';
import {motionCodec} from '../hosting/online/motion.mjs';
import {room} from '../hosting/online/room.mjs';
import motor from '../hosting/online/motor.mjs';
const source=readFileSync(new URL('../src/zoneNet.js',import.meta.url),'utf8');
function sandbox(t){
 let time=1780000000000;
 const account={enter:id=>({id,name:id,cash:50,data:{},pos:{x:96,z:120,y:0,a:0}}),load:id=>account.enter(id),history:()=>[],flush(){},clean(){},close(){}};
 const r=room(account,{zone,motor},{clock:()=>time});
 const area=r.ctx.modules.zone;
 const group=[];
 class Client extends EventEmitter{
   constructor(ticket,mesh=null,binary=false,city=false){
     // Both endpoints advertise support. Leave prior fixtures on the original protocol.
     super();group.push(this);this.readyState=1;this.bufferedAmount=0;this.messages=[];this.wire=[];this.updates=new Map();
     this.online={connected:true,send:m=>{this.wire.push(m);return true}};
     const self=this;
     this.body=new Map();this.collisions=0;
     const mod={apply(row,mine){self.body.set(row[0],{mine,row})},drop(id){self.body.delete(id)},
      impact(id,n){self.collisions++;const row=self.mod.get(id).slice();row[7]-=n[0];return row}};
     this.mesh=mesh;this.city=city;
     this.motion=binary?motionCodec():null;this.up=[];this.down=[];this.packedFrames=0;
     if(binary==='legacy')this.motion={...this.motion,rowsVersion:undefined};
     this.mod=runInNewContext(source+';ZoneNet',{Online:this.online,window:{parkOnline:{mesh,motion:this.motion}},FleetNet:mod,WalkNet:mod,floor:Math.floor,max:Math.max,abs:Math.abs,performance:{now:()=>time}});
     this.attach({ticket})
   }
   attach(info){
     this.readyState=1;this.online.connected=true;
     this.socket=new EventEmitter();const s=this.socket;
     Object.assign(s,{readyState:1,bufferedAmount:0,send:x=>{
       if(x instanceof Uint8Array){
         const msg=this.motion.readPacket(x);assert.ok(msg);
         if(msg.t==='zone.rows')this.down.push(x);
         if(msg.t==='frame')this.packedFrames++;
         this.messages.push(msg)
       }
       else this.messages.push(JSON.parse(x))
     },ping(){s.emit('pong')},
       close:()=>this.close(),terminate:()=>this.close()});
     r.socket(s);
     this.write({t:'join',ver:1,zones:1,city:+this.city,mesh:this.mesh?1:0,motion:this.motion?1:0,wire:this.motion?1:0,...info});
     this.p=s.player;this.online.me=this.p;
     if(!info.resume)this.mod.join();
     this.write({t:'presence',input:true,playing:true});
     this.drain()
   }
   close(){
     if(!this.online.connected)return;
     this.readyState=this.socket.readyState=3;this.online.connected=false;this.socket.emit('close')
   }
   write(v){
     const b=this.motion?.packet(v);
     if(b)this.up.push(b);
     this.socket.emit('message',b||Buffer.from(JSON.stringify(v)),!!b)
   }
   drain(){
     if(!this.online.connected)return;
     for(const m of this.messages.splice(0)){
       if(m.t==='welcome')this.resume=m.resume;
       if(m.t.startsWith('zone.'))this.mod.receive(m)
     }
     this.mod.tick(.05);
     for(const m of this.wire.splice(0))this.write(m)
   }
 }
 function tick(ms=500){for(let i=0;i<ms;i+=50){time+=50;r.tick();for(const c of group)c.drain()}}
 t.after(()=>r.close());
 return {Client,area,r,tick}
}
const car=(id,x=120,z=120)=>[id,x,0,z,0,5,0xfe5100,100,73,0,0,0,0,0,0,0,0,0,0];
test('one writer, warm backup, boundary hysteresis and revoked stale writer',t=>{
 const {Client,area,r,tick}=sandbox(t),a=new Client('A'),b=new Client('B');
 r.ctx.teleport(b.p,256,0,120,0);tick();
 const from=area.authority(120,120),next=area.authority(300,120);
 assert.equal(from.owner,a.p);assert.equal(from.backup,b.p);assert.equal(next.owner,b.p);
 assert.equal(a.mod.owns(122,120),true);assert.equal(b.mod.owns(122,120),false);
 assert.equal(b.mod.put(car('cs01')),false);assert.ok(a.mod.put(car('cs01')));tick();
 assert.ok(!b.mod.local('cs01'));assert.equal(b.mod.get('cs01')[7],100);
 for(const x of [193,235,257,269]){assert.ok(a.mod.put(car('cs01',x)));tick(200)}
 assert.ok(a.mod.local('cs01'));
 assert.ok(a.mod.put(car('cs01',282)));tick();
 assert.equal(a.mod.local('cs01'),false);assert.equal(b.mod.local('cs01'),true);
 assert.equal(area.stats().objects,1);assert.equal(area.get('cs01')[1],282);
 a.write({t:'zone.push',seq:50000,d:[[from.key,from.epoch,car('cs01',218)]]});tick();
 assert.equal(area.get('cs01')[1],282);
 assert.equal(b.mod.end('cs01'),true);tick();
 assert.equal(a.mod.has('cs01'),false);assert.equal(area.stats().objects,0)
});

test('a remote third node can stay linked without receiving a nearby street via RTC or WSS',t=>{
 const {Client,r,area,tick}=sandbox(t),actors=[],direct=[];
 function make(slot){
   const mesh={active:true,handle(){},tick(){},send(to,[kind,n,rows]){
     assert.equal(kind,0);direct.push(to);
     if(!mesh.ok)return false;
     actors[to].mod.fast(slot,n,rows);return true
   },ok:true};
   const c=new Client('city-'+slot,mesh,true,true);actors.push(c);return c
 }
 const a=make(0),b=make(1),c=make(2);
 for(const person of actors)person.online.bySlot=new Map(actors.map(v=>[v.p.slot,v.p]));
 const move=(actor,x)=>r.ctx.teleport(actor.p,x,0,120,0);
 // A and B straddle zero. C intersects the authority cell but is outside
 // both visual radii. None of these transitions revoke the three RTC links.
 move(a,124);move(b,-4);move(c,-160);tick(1000);
 const checkLinks=()=>actors.forEach(v=>assert.equal(v.p.meshLinks.size,2));
 checkLinks();
 assert.ok(c.p.zReady.has(zoneKey(115,120)));
 assert.equal(area.authority(115,120).owner,a.p);
 const ids=['c-park','n-walker'];
 function push(x){
   for(const id of ids)assert.ok(a.mod.put(car(id,x)));
 }
 function sees(v,count){assert.equal(ids.filter(id=>v.mod.has(id)).length,count)}
 push(115);tick(300);sees(b,2);sees(c,0);assert.equal(c.down.length,0);
 for(let i=0;i<9;i++){push(116+i);tick(125)}
 assert.ok(direct.length>=4);assert.deepEqual([...new Set(direct)],[1]);
 assert.equal(c.down.length,0);assert.equal(b.mod.get(ids[0])[1],124);
 a.mesh.ok=false;push(125);tick(150);assert.equal(b.mod.get(ids[1])[1],125);sees(c,0);
 // Stationary rows enter and leave without a change to their own lease.
 move(c,-50);tick(350);sees(c,1);assert.ok(c.mod.has(ids[0]));
 move(c,-2);tick(350);sees(c,2);assert.equal(c.mod.get(ids[1])[1],125);
 move(c,-23);tick(350);sees(c,2); // hold 4 m outside the entry distance
 move(c,-47);tick(350);sees(c,1);
 move(c,-185);tick(350);sees(c,0);checkLinks();
 move(c,12000);tick(1000);checkLinks();c.down.length=0;
 push(126);tick(1300);assert.equal(c.down.length,0);sees(c,0);
 move(c,126);tick(700);sees(c,2);
 assert.equal(c.mod.get(ids[1])[1],126);
 // On a hand-off even a backup which had not been seeing the rows gets
 // a complete baseline before simulating a lease.
 move(c,-181);move(b,-184);tick(300);sees(c,0);sees(b,0);
 a.close();tick(2200);
 const replacement=actors.find(v=>v.p===area.authority(126,120).owner);
 assert.ok(replacement&&replacement!==a);sees(replacement,2);
 assert.equal(replacement.mod.get(ids[0])[1],126);
 pushAtNewWriter();
 function pushAtNewWriter(){assert.ok(replacement.mod.put(car(ids[0],127)));tick(850);assert.equal(area.get(ids[0])[1],127)}
});
test('host loss, resync, hot failover, prediction grace, no duplicate contacts or stale writes',t=>{
 const {Client,area,r,tick}=sandbox(t),a=new Client('A'),b=new Client('B');tick();
 assert.ok(a.mod.put(car('cz1')));tick();
 const {key,epoch}=area.authority(120,120);
 const msg={t:'zone.ask',id:'cz1',nums:[15],n:'eq151'};
 b.write(msg);b.write(msg);tick(300);b.write(msg);tick(400);
 assert.equal(area.get('cz1')[7],85);assert.equal(a.collisions,1);
 a.close();tick(630);assert.equal(area.authority(120,120).epoch,epoch);
 a.attach({resume:a.resume});tick();assert.ok(a.mod.local('cz1'));
 assert.equal(area.authority(120,120).epoch,epoch);
 const crash={...msg,n:'cr99'};b.write(crash);a.close();
 tick(2000);assert.equal(b.mod.local('cz1'),true);assert.equal(b.collisions,1);
 const now=area.authority(120,120);
 assert.ok(now.epoch>epoch);assert.equal(now.owner,b.p);assert.equal(area.get('cz1')[7],70);
 b.write(crash);tick(400);assert.equal(b.collisions,1);
 const c=new Client('C');tick();assert.equal(c.mod.get('cz1')[7],70);
 a.attach({resume:a.resume});tick();assert.ok(!a.mod.local('cz1'));
 a.write({t:'zone.push',seq:201,d:[[key,epoch,car('cz1')]]});tick();
 assert.equal(area.get('cz1')[7],70);assert.equal(area.stats().objects,1);
 assert.equal(r.players.size,3)
});
test('same street id on claim, second claimant rejected, passengers, repark, late join',t=>{
 const {Client,area,tick}=sandbox(t),a=new Client('A'),b=new Client('B');tick();
 const id='cs-parking';
 assert.ok(a.mod.put(car(id,98)));tick();
 const m={t:'motor.claim',street:id,x:98,y:0,z:120,a:0,style:5,color:0xfe5100,hp:100};
 a.write(m);b.write(m);tick();
 assert.equal(a.p.ride?.id,id);assert.equal(b.p.ride,null);
 assert.equal(area.get(id),undefined);
 b.write({t:'motor.board',id,seq:1});tick();
 assert.equal(b.p.ride?.id,id);assert.equal(b.p.ride?.seat,1);
 b.write({t:'motor.exit',id,hp:100});a.write({t:'motor.exit',id,hp:88});tick(1100);
 assert.equal(a.p.ride,null);
 assert.equal(area.get(id)?.[0],id);assert.equal(area.get(id)?.[8],73);
 const c=new Client('C');tick();assert.equal(c.mod.get(id)?.[0],id);assert.equal(area.stats().objects,1);
});
test('interest extends at speed, including reversing, without a world-size broadcast',()=>{
 const p={x:115,z:119,ride:{seat:0},a:0,zoneDir:[1,0],zoneSpeed:97};
 const f=focus(p),slow=focus({...p,zoneSpeed:0});
 assert.ok(f.size<=26);assert.ok(f.size>slow.size);
 assert.ok(f.has(zoneKey(790,119)));assert.ok(!f.has(zoneKey(-590,119)));
 assert.ok(!slow.has(zoneKey(790,119)));assert.ok(focus({...p,zoneDir:[-1,0]}).has(zoneKey(-590,119)))
});
test('empty districts release writers immediately, reuse briefly, then retire without a new subscriber',t=>{
 const {Client,area,r,tick}=sandbox(t),a=new Client('A');tick();
 assert.ok(a.mod.put(car('cs-idle')));tick();
 a.write({t:'quit'});tick(250);
 assert.equal(r.players.size,0);assert.equal(area.stats().simulated,0);
 tick(24000);
 const b=new Client('B');tick();
 assert.equal(b.mod.get('cs-idle')[7],100);
 assert.equal(area.stats().objects,1);
 b.write({t:'quit'});tick(156000);
 assert.equal(area.stats().objects,0);assert.equal(area.stats().cells,0);
 const c=new Client('C');tick();
 assert.ok(!c.mod.get('cs-idle'));assert.equal(area.stats().objects,0)
});
test('RTC drops the last movement sample: a quiet pose is confirmed reliably just once',t=>{
 let lost=0;
 const mesh={active:true,tick(){},handle(){},send(){lost++;return true}};
 const {Client,area,tick}=sandbox(t),a=new Client('A',mesh),b=new Client('B',mesh);tick(850);
 assert.ok(a.p.meshLinks.has(b.p.slot));
 const o=car('c-finish');a.mod.put(o);tick(200);
 assert.equal(b.mod.get(o[0])[1],120);
 a.mod.put(car(o[0],130));tick(700);
 assert.ok(lost>0);assert.equal(area.get(o[0])[1],130);assert.equal(b.mod.get(o[0])[1],120);
 tick(850);
 assert.equal(b.mod.get(o[0])[1],130);
 const rev=area.stats().head;tick(5000);assert.equal(area.stats().head,rev);
 const hit=car(o[0],130);hit[7]=81;
 a.mod.put(hit);a.mod.urgent(o[0]);
 assert.equal(a.wire.at(-1).t,'zone.push');
 a.drain();a.close();tick(1700);
 assert.equal(b.mod.get(o[0])[7],81);assert.ok(b.mod.local(o[0]));assert.equal(area.stats().objects,1)
});

test('30 watchers, slot 29 delivery mask, shared WSS bytes and failover between high slots',t=>{
 const {Client,r,area,tick}=sandbox(t),clients=[],direct=[];
 for(let slot=0;slot<30;slot++){
   const mesh={active:true,tick(){},handle(){},send(to,[type,n,batch]){
     if(!clients[slot].p.meshLinks.has(to))return false;
     assert.equal(type,0);direct.push(to);clients[to].mod.fast(slot,n,batch);
     return true
   }};
   clients.push(new Client('player-'+slot,mesh,true))
 }
 const a=clients[28],b=clients[29];
 r.ctx.teleport(a.p,128,0,128,0);r.ctx.teleport(b.p,127,0,128,0);
 tick(1200);
 const cell=area.authority(120,120),old=cell.epoch;
 assert.equal(cell.owner,a.p);assert.equal(cell.backup,b.p);
 assert.equal(b.mod.lease(120,120).members.length,30);
 const batch=(client,x)=>{
   for(let j=0;j<35;j++)assert.ok(client.mod.put(car('crowd'+j,x,90+j)));
   tick(200)
 };
 batch(a,120);batch(a,123);
 const push=a.motion.readPacket(a.up.at(-1));
 assert.equal(push.d.length,35);
 assert.ok(push.fast&(1<<29));
 assert.equal(direct.length,6);assert.ok(direct.includes(29));
 const relayed=clients.flatMap(c=>c.down);
 assert.equal(relayed.length,23);
 assert.equal(new Set(relayed).size,1);
 assert.equal(b.down.length,0);
 for(const c of clients)assert.equal(c.mod.get('crowd34')[1],123);
 a.close();tick(1850);
 assert.equal(cell.owner,b.p);assert.ok(cell.epoch>old);
 batch(b,124);batch(b,125);
 assert.equal(b.motion.readPacket(clients[15].down.at(-1)).source,29);
 a.attach({resume:a.resume});tick(900);
 assert.equal(a.mod.local('crowd34'),false);
 for(const c of clients){
   c.mod.fast(28,90000,[[cell.key,old,car('crowd34',155)]]);
   assert.equal(c.mod.get('crowd34')[1],125)
 }
 assert.equal(area.stats().objects,35);
 assert.ok(clients.every(c=>c.online.connected))
});

test('sixty walkers share two 30-bit masks; millimetre changes keep the standby, removed visitors revoke immediately',t=>{
 const {Client,r,area,tick}=sandbox(t);
 const all=Array.from({length:60},(_,i)=>new Client('group'+i,null,true,i!==14));
 const a=all[59],b=all[30],c=all[1],legacy=all[14];
 r.ctx.teleport(a.p,128,0,128,0);r.ctx.teleport(b.p,129,0,128,0);r.ctx.teleport(c.p,131,0,128,0);
 tick(1000);
 const here=area.authority(128,128),allSlots=Array.from({length:60},(_,i)=>i);
 assert.equal(here.owner,a.p);assert.equal(here.backup,b.p);
 for(const visitor of [a,b,c,legacy]){
   assert.deepEqual([...visitor.mod.lease(128,128).members],allSlots);
   assert.equal(visitor.p.zWide,visitor!==legacy)
 }
 const before=here.revision;
 for(let i=0;i<6;i++){c.p.x=128.1+i*.05;tick(210)}
 assert.equal(here.revision,before);assert.equal(here.backup,b.p);
 r.ctx.teleport(b.p,6000,0,128,0);tick(400);
 assert.equal(here.backup,c.p);assert.ok(here.revision>before);
 for(const visitor of [a,c,legacy])assert.deepEqual([...visitor.mod.lease(128,128).members],allSlots.filter(slot=>slot!==30));
 a.close();tick(1850);assert.equal(here.owner,c.p)
});

test('equally sized views of different streets stay separate, including a just-revoked link',t=>{
 const {Client,r,area,tick}=sandbox(t);
 const mesh={active:true,tick(){},handle(){},send(){return false}};
 const writer=new Client('middle',mesh,true),west=new Client('west',mesh,true),east=new Client('east',mesh,true);
 r.ctx.teleport(writer.p,250,0,120,0);
 r.ctx.teleport(west.p,-120,0,120,0);
 r.ctx.teleport(east.p,628,0,120,0);
 tick(1200);
 const l=area.authority(220,120),rgt=area.authority(288,120);
 assert.equal(l.owner,writer.p);assert.equal(rgt.owner,writer.p);
 assert.ok(writer.mod.put(car('c-west',220)));assert.ok(writer.mod.put(car('c-east',288)));
 tick(200);
 west.write({t:'zone.mesh',on:false});
 // One side has already revoked the grant. The writer has not received a
 // new address book yet, so it may still report delivery to the old slot.
 assert.equal(writer.p.meshLinks.get(west.p.slot),west.p);
 const d=[[l.key,l.epoch,car('c-west',222)],[rgt.key,rgt.epoch,car('c-east',290)]].map(writer.motion.pack);
 writer.write({t:'zone.push',seq:2,packed:1,fast:1<<west.p.slot,d});
 tick(200);
 assert.equal(west.down.length,1);assert.equal(east.down.length,1);
 assert.notEqual(west.down[0],east.down[0]);
 assert.equal(west.mod.get('c-west')[1],222);assert.equal(west.mod.has('c-east'),false);
 assert.equal(east.mod.get('c-east')[1],290);assert.equal(east.mod.has('c-west'),false)
});

test('new, legacy and JSON subscribers preserve initial state, final poses and changed health',t=>{
 const {Client,tick}=sandbox(t),a=new Client('A',null,true),b=new Client('B',null,'legacy'),
   c=new Client('C',null,true),d=new Client('D');
 tick(800);
 assert.equal(a.p.zVersion,2);assert.equal(b.p.zVersion,1);
 assert.equal(c.p.zVersion,2);assert.equal(d.p.zVersion,1);
 tick(600);
 assert.ok(a.packedFrames>0&&c.packedFrames>0);assert.equal(b.packedFrames+d.packedFrames,0);
 const id='c-versions';
 a.mod.put(car(id));tick(200);
 for(const q of [b,c,d]){assert.equal(q.mod.get(id)[1],120);assert.equal(q.down.length,0)}
 a.mod.put(car(id,121));tick(200);
 assert.equal(b.down.at(-1)[0],146);assert.equal(c.down.at(-1)[0],147);
 a.mod.put(car(id,122));a.mod.flush();tick(200);
 assert.equal(b.down.length,1);assert.equal(c.down.length,2);
 for(const q of [b,c,d])assert.equal(q.mod.get(id)[1],122);
 const hit=car(id,123);hit[7]=39;
 a.mod.put(hit);a.mod.flush();tick(200);
 assert.equal(c.down.length,2);
 for(const q of [b,c,d])assert.equal(q.mod.get(id)[7],39);
 c.close();tick(200);c.attach({resume:c.resume});tick(500);
 assert.equal(c.mod.get(id)[7],39);assert.equal(c.p.zVersion,2);
 const after=hit.slice();after[1]=124;a.mod.put(after);tick(200);
 assert.equal(c.down.at(-1)[0],147);assert.equal(c.mod.get(id)[7],39);assert.equal(c.mod.get(id)[1],124)
});

test('survival accepts high-slot membership but never reads or writes street checkpoints',()=>{
 for(const arena of [true,false]){
   let reads=0,writes=0;
   const archive={digest(){},read(){reads++;return null},write(){writes++}};
   const Online={arena,me:{slot:29},connected:true,send:()=>true};
   const mod=runInNewContext(source+';ZoneNet',{Online,window:{parkOnline:{archive,motion:motionCodec()}},
     floor:Math.floor,max:Math.max,abs:Math.abs,performance:{now:()=>10000}});
   mod.receive({t:'zone.hello',instance:'world',head:0});
   mod.receive({t:'zone.view',added:[0],gone:[]});
   mod.receive({t:'zone.map',list:[[0,1,29,0,(1<<29)|1]],head:1});
   assert.ok(mod.ready&&mod.owns(120,120));
   assert.deepEqual([...mod.lease(120,120).members],[0,29]);
   mod.put(car('carena'));mod.saveCache(true);mod.reset();
   assert.equal(reads,arena?0:1);assert.equal(writes,arena?0:2)
 }
});

test('a silent owner with a half-open socket loses its lease before a pending hit expires',t=>{
 const {Client,area,tick}=sandbox(t),a=new Client('A'),b=new Client('B');
 tick(600);assert.ok(a.mod.put(car('cz-dark')));tick(500);
 const c=area.authority(120,120),epoch=c.epoch;
 assert.equal(c.owner,a.p);
 const normal=a.drain;
 a.p.wire=true; // Same active heartbeat policy as the negotiated renderer
 a.drain=()=>{};
 const hit={t:'zone.ask',id:'cz-dark',nums:[19],n:'quiet-a'};
 b.write(hit);tick(2100);
 assert.equal(c.epoch,epoch);
 tick(2200);
 assert.equal(c.owner,b.p);
 assert.ok(c.epoch>epoch);
 assert.equal(b.collisions,1);
 assert.equal(area.get('cz-dark')[7],81);
 assert.equal(area.stats().pending,0);
 assert.ok(a.p.ws);
 tick(2700);
 assert.ok(a.p.disconnected&&!a.p.ws);
 a.drain=normal;a.messages.length=0;
 a.attach({resume:a.resume});tick(1000);
 b.write(hit);
 a.write({t:'zone.push',seq:700000,d:[[c.key,epoch,car('cz-dark')]]});
 tick(300);
 assert.equal(area.get('cz-dark')[7],81);
 assert.equal(a.mod.get('cz-dark')[7],81);
 assert.ok(!a.mod.local('cz-dark')&&b.mod.local('cz-dark'));
 assert.equal(a.collisions,0);assert.equal(b.collisions,1)
});
