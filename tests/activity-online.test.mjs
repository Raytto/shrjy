import assert from 'node:assert/strict';
import {test} from 'node:test';
import create from '../hosting/online/activity.mjs';
import createMotor from '../hosting/online/motor.mjs';
import createZone,{zoneKey} from '../hosting/online/zone.mjs';
import {race} from '../hosting/online/activity-race.mjs';
import {pilot} from '../hosting/online/activity-pace.mjs';
import {splitChips} from '../hosting/online/activity-tiles.mjs';
import tracks from '../hosting/online/race-tracks.mjs';
import B from '../hosting/online/mahjong-rules.mjs';
import {readFileSync} from 'node:fs';

const table=readFileSync(new URL('../src/online/activity-table.js',import.meta.url),'utf8');
const hidden=Function(table+'\nreturn hiddenMeshes')();
function world(n=4,cash=50){
 let now=123456;
 const people=Array.from({length:n},(_,i)=>({id:'P'+i,name:'车手'+i,avatar:i%8,
    x:i*3+122,y:0,z:100,a:.76,ride:null,hp:100,cash,activity:null,inbox:{},ledger:[],data:{}}));
 const players=new Map(people.map(p=>[p.id,p]));
 const ctx={players,clock:()=>now,save(){},
   send(p,m){p.inbox[m.t.slice(9)]=structuredClone(m)},
   broadcast(m){for(const p of people)ctx.send(p,m)},
   notice(p,s){p.warning=s},
   teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a});return true},
   earn(p,n){assert(Number.isSafeInteger(n)&&n>0);p.cash+=n;p.ledger.push(n);return true},
   pay(p,n){if(n>p.cash)return false;p.cash-=n;p.ledger.push(-n);return true}
 };
 const app=create(ctx);
 people.forEach(p=>app.join(p));
 const send=(p,op,data={})=>app.handle(p,{t:'activity.'+op,rental:100,...data});
 const tick=(dt=100)=>{now+=dt;app.tick(dt/1000,now)};
 const createRoom=(options,count=n)=>{
   send(people[0],'create',options);
   const room=people[0].inbox.rooms.rooms[0].id;
   people.slice(1,count).forEach(p=>send(p,'join',{room}));
   people.slice(0,count).forEach(p=>send(p,'ready',{room,ready:true}));
   send(people[0],'start',{room});
   return room
 };
 return {app,people,send,tick,createRoom,ctx}
}
test('only a ready group can start, no charge while waiting or on cancel',()=>{
 const {app,people:[p,q,z],send,tick}=world();
 send(p,'create',{kind:'mahjong',table:1});
 const room=p.inbox.rooms.rooms[0].id;
 send(q,'join',{room});send(z,'join',{room});
 send(p,'ready',{room,ready:true});send(q,'ready',{room,ready:true});
 send(p,'start',{room});assert.equal(p.activity,'queue');
 send(z,'ready',{room,ready:true});
 send(q,'start',{room});assert.equal(q.activity,'queue');
 z.cash=1;send(p,'start',{room});assert.equal(q.activity,'queue');
 assert.equal(q.cash,50);assert.equal(p.cash,50);
 app.leave(p);
 assert.equal(q.inbox.rooms.rooms[0].members[0].id,q.id);
 q.disconnected=1;app.disconnect(q);assert(!z.inbox.rooms.rooms[0].members[0].ready);
 tick(181000);assert.equal(q.activity,null);assert.equal(z.activity,null)
});
test('invited friends get time to respond before AI takes the free seats',()=>{
 for(const response of ['join','decline','revoke']){
   const {people:[p,q],send}=world(2);
   send(p,'create',{kind:'mahjong',table:1,locked:true});
   const room=p.inbox.rooms.rooms[0].id;
   send(p,'invite',{room,id:q.id,allow:true});
   send(p,'ready',{room,ready:true});send(p,'start',{room});
   assert.equal(p.activity,'queue');assert.equal(p.cash,50);
   if(response==='revoke')send(p,'invite',{room,id:q.id,allow:false});
   else send(q,response,{room});
   if(response==='join')send(q,'ready',{room,ready:true});
   send(p,'start',{room});assert.equal(p.activity,'mahjong');
   assert.equal(p.cash,30);assert.equal(q.cash,response==='join'?30:50);
   assert.equal(p.inbox.tiles.s.ps.filter(v=>v.bot).length,response==='join'?2:3)
 }
});
test('a public or private invitation can be declined once and never enrolls or charges the recipient',()=>{
 for(const locked of [false,true]){
   const {app,people:[p,q,r],send,tick}=world();
   send(p,'create',{kind:'mahjong',table:3,locked});
   const room=p.inbox.rooms.rooms[0].id;
   send(p,'invite',{room,id:q.id,allow:true});
   assert.equal(q.inbox.rooms.rooms[0].invited,true);
   assert.equal(r.inbox.rooms.rooms[0].invited,undefined);
   send(q,'decline',{room});send(q,'decline',{room});
   assert.deepEqual(p.inbox.rooms.rooms[0].declined,[q.id]);
   assert.equal(q.inbox.rooms.rooms[0].invited,undefined);
   assert.equal(r.inbox.rooms.rooms[0].declined,undefined);
   tick(16000);send(p,'invite',{room,id:q.id,allow:true});
   assert.deepEqual(p.inbox.rooms.rooms[0].sent,[]);
   assert.equal(q.cash,50);assert.equal(q.activity,null);
   send(q,'join',{room});
   assert.equal(q.activity,locked?null:'queue');
   app.leave(q);assert.deepEqual(p.inbox.rooms.rooms[0].declined,[])
 }
});
test('cross-city friends come to a shared table and return to their own street, not the host',()=>{
 const {app,people:[p,q],send,createRoom}=world(2);
 Object.assign(q,{x:-2245,y:8,z:3231,a:.3});
 const room=createRoom({kind:'mahjong',table:3,free:true});
 assert(Math.hypot(p.x-q.x,p.z-q.z)<5);
 assert.equal(q.inbox.tiles.pending,2);
 q.disconnected=1;app.disconnect(q);assert.equal(p.inbox.tiles.s.ps[1].away,true);
 q.disconnected=0;app.resume(q);assert.equal(p.inbox.tiles.s.ps[1].away,false);
 send(q,'leave',{room});send(p,'leave',{room});
 assert.deepEqual([p.x,p.y,p.z,p.a,p.cash],[122,0,100,.76,50]);
 assert.deepEqual([q.x,q.y,q.z,q.a,q.cash],[-2245,8,3231,.3,50])
});
test('fee cap, no rounding imbalance',()=>{
 for(let a=0;a<40;a++)for(let b=-30;b<55;b++){
   const xs=splitChips([a,b,5,-a-b-5],20);
   assert.equal(xs.reduce((x,y)=>x+y,0),0);
   assert(xs.every(n=>Number.isInteger(n)&&Math.abs(n)<=20))
 }
});
test('only a host can invite, revoke, or start a private race or tea table',()=>{
 for(const options of [{kind:'race',track:'kart',style:23,laps:1},{kind:'mahjong',table:1}]){
   const budget=options.kind==='race'?150:50;
   const {app,people:[p,q,r,s],send,tick}=world(4,budget);
   send(p,'create',{...options,locked:true});
   const room=p.inbox.rooms.rooms[0].id;
   assert.equal(q.inbox.rooms.rooms[0].members[0].name,undefined);
   send(q,'join',{room});assert.equal(q.activity,null);
   send(p,'invite',{room,id:q.id,allow:true});
   assert(q.inbox.rooms.rooms[0].invited);assert.equal(r.inbox.rooms.rooms[0].sent,undefined);
   send(p,'invite',{room,id:q.id,allow:false});
   tick(1100);send(q,'join',{room});assert.equal(q.activity,null);
   send(p,'invite',{room,id:q.id,allow:true});
   tick(1100);send(q,'join',{room});assert.equal(q.activity,'queue');
   send(q,'invite',{room,id:r.id,allow:true});send(r,'join',{room});assert.equal(r.activity,null);
   app.leave(p);send(q,'invite',{room,id:s.id,allow:true});send(s,'join',{room});assert.equal(s.activity,'queue');
   for(const u of [q,s])send(u,'ready',{room,ready:true});
   send(s,'start',{room});assert.equal(s.cash,budget);
   send(q,'start',{room});assert.equal(s.cash,30);assert.equal(s.activity,options.kind)
 }
});
test('a crash restores the hold and starting position once, unlike voluntary exit',()=>{
 const w=world(2);
 const [p,q]=w.people;
 const room=w.createRoom({kind:'mahjong',table:1},2);
 assert.equal(p.data.activity.pending.room,room);
 assert.notEqual(p.x,122);
 w.app.resume(p);assert.equal(p.cash,30);
 w.send(q,'leave',{room});assert.equal(q.cash,30);assert.equal(q.data.activity.pending,undefined);
 const newApp=create(w.ctx);
 p.activity=null;newApp.join(p);newApp.join(p);newApp.join(q);
 assert.equal(p.cash,50);assert.equal(p.x,122);assert.equal(q.cash,30);
 assert.equal(p.data.activity.pending,undefined)
});
test('a rolling update refunds both uncompleted grids and tables without a default winner',()=>{
 for(const options of [{kind:'race',track:'kart',style:23,laps:1},{kind:'mahjong',table:3}]){
   const fee=options.kind==='race'?120:20;
   const w=world(4,30+fee);w.createRoom(options);
   for(const p of w.people){
     assert.equal(p.cash,30);w.app.leave(p,'街区正在更新，请稍后再登录');
     assert.equal(p.cash,30+fee);assert.deepEqual(p.ledger,[-fee,fee]);
     assert.equal(p.data.activity.pending,undefined)
   }
 }
});
test('a shared wall, active seats only, private hands, stale serial rejection, settlement exactly once',()=>{
 for(const n of [4,3,2,1]){
   const {people,send,createRoom,tick,app}=world();
   const us=people.slice(0,n),p=us[0],room=createRoom({kind:'mahjong',table:2},n);
   assert.equal(p.cash,30);assert.equal(p.activity,'mahjong');
   if(n<4)assert(!people[n].inbox.tiles);
   const cards=us.flatMap(q=>q.inbox.tiles.s.ps[0].hand);
   assert.equal(new Set(cards).size,n*13+1);
   const swap=p.inbox.tiles;
   assert.equal(swap.s.ps[1].hand,13);assert.equal(typeof swap.s.wall,'number');
   send(p,'play',{room,serial:swap.s.serial,op:'swap',x:[-1,-2,-3]});
   assert.equal(p.inbox.tiles.waiting,true);
   const wrong={room,serial:swap.s.serial-1,op:'swap',x:B.advice(swap.s,0)[1]};
   send(p,'play',wrong);assert.equal(p.inbox.tiles.waiting,true);
   const prior=new Map();
   let count=0;
   while(p.activity==='mahjong'&&count++<650){
     for(const q of us){
       const message=q.inbox.tiles;
       const s=structuredClone(message.s);
       assert.equal(s.ps[0].name,q.name);
       assert.equal(typeof s.wall,'number');
       for(let j=1;j<4;j++)if(!s.ps[j].win&&s.phase!=='end')assert.equal(typeof s.ps[j].hand,'number');
       for(const e of s.events)if(e.name==='摸牌'&&e.who!==0)assert.equal(e.id,undefined);
       hidden(s,prior.get(q));
       const all=[...s.wall,...s.ps.flatMap(v=>[...v.hand,...v.river,...v.melds.flatMap(a=>a.tiles)])];
       assert.equal(all.length,108);assert.equal(new Set(all).size,108);assert(!all.includes(undefined));
       prior.set(q,s);
       if(message.waiting){
         const [op,x]=B.advice(s,0);
         const next={room,op,x,serial:s.serial};
         send(q,'play',next);send(q,'play',next);
         assert(q.inbox.tiles.s.serial!==s.serial||!q.inbox.tiles.waiting,'acknowledged')
       }
     }
     if(count===10){p.disconnected=1;app.disconnect(p);p.disconnected=0;app.resume(p)}
     tick(700)
   }
   for(const q of us){
     assert.equal(q.activity,null);assert.equal(q.inbox.tiles.s.phase,'end');
     const gain=q.inbox.tiles.gain;
     assert.equal(q.cash,50+gain);assert(Math.abs(gain)<=20);
     const before=q.cash;send(q,'play',wrong);tick(1000);assert.equal(q.cash,before);
     assert.equal(q.inbox.rooms.rooms.length,0)
   }
   if(n===4)assert.equal(us.reduce((s,q)=>s+q.cash,0),200)
 }
});
test('AI-only table and free practice progress on timeout, leaving a group switches to AI',()=>{
 const {people:[p,q],send,tick,app,createRoom}=world();
 send(p,'create',{kind:'mahjong',table:1,ai:true,free:true});
 assert.equal(p.activity,'mahjong');assert.equal(p.cash,50);
 for(let i=0;i<420&&p.activity;i++)tick(31000);
 assert.equal(p.activity,null);assert.equal(p.cash,50);assert.equal(p.inbox.tiles.gain,0);
 const room=createRoom({kind:'mahjong',table:3},2);
 app.leave(q);assert.equal(p.inbox.tiles.s.ps[1].bot,true);
 send(p,'leave',{room});assert.equal(p.activity,null);
 assert.equal(p.inbox.rooms.rooms.length,0)
});
test('rematch is a single invitation, retains the original fee, requires fresh consent and preserves the final receipt',()=>{
 for(const free of [false,true]){
   const {app,people:[p,q,x,outsider],send,tick,createRoom}=world();
   const room=createRoom({kind:'mahjong',table:2,free},3);
   send(x,'leave',{room});
   for(let i=0;i<440&&q.activity;i++)tick(31000);
   assert.equal(q.inbox.tiles.s.phase,'end');
   const funds=[p.cash,q.cash];
   send(p,'received',{room});send(q,'received',{room});
   send(x,'rematch',{room});assert.equal(x.activity,null);
   send(outsider,'create',{kind:'mahjong',table:2});
   const again={room,table:2,free:!free,locked:false,ai:true};
   send(q,'rematch',again);send(q,'rematch',again);
   const table=q.inbox.rooms.rooms.find(r=>r.invited||r.sent);
   assert(table&&table.locked&&!table.playing&&table.table!==2);
   assert.deepEqual(table.sent,[p.id]);assert.equal(table.fee,free?0:20);
   app.disconnect(p);app.resume(p);send(p,'rematch',again);
   const joined=p.inbox.rooms.rooms.find(r=>r.id===table.id);
   assert.equal(joined.members.length,2);
   assert(joined.members.every(v=>!v.ready));
   const next={room:joined.id,ready:true};
   send(p,'ready',next);send(q,'start',next);
   assert.deepEqual([p.cash,q.cash],funds);assert.equal(q.activity,'queue');
   send(q,'ready',next);send(q,'start',next);send(q,'start',next);
   assert.equal(p.activity,'mahjong');assert.equal(q.activity,'mahjong');
   assert.deepEqual([p.cash,q.cash],funds.map(v=>v-table.fee));
   assert.equal(x.activity,null);assert.equal(outsider.activity,'queue')
 }
});
test('rematch expires and cannot auto-join after an invitation was declined',()=>{
 for(const delay of [false,true]){
   const {people:[p,q],send,tick,createRoom}=world(2);
   const previous=createRoom({kind:'mahjong',table:0},2);
   for(let i=0;i<440&&p.activity;i++)tick(31000);
   const funds=[p.cash,q.cash];
   if(delay)tick(181000);
   else{
     send(p,'rematch',{room:previous});
     const next=p.inbox.rooms.rooms[0].id;
     send(q,'decline',{room:next})
   }
   send(q,'rematch',{room:previous});assert.equal(q.activity,null);
   assert.deepEqual([p.cash,q.cash],funds)
 }
});
test('a lost connection during settlement replays the final result once with no second payout',()=>{
 const {app,people:[p],send,tick}=world(1);
 send(p,'create',{kind:'mahjong',table:1,ai:true});
 p.disconnected=1;app.disconnect(p);
 for(let i=0;i<450&&p.activity;i++)tick(31000);
 assert.equal(p.activity,null);
 assert.notEqual(p.inbox.tiles.s.phase,'end');
 const cash=p.cash;
 p.disconnected=0;app.resume(p);
 assert.equal(p.inbox.tiles.s.phase,'end');assert.equal(50+p.inbox.tiles.gain,cash);
 send(p,'received',{room:p.inbox.tiles.room});
 delete p.inbox.tiles;app.resume(p);
 assert.equal(p.inbox.tiles,undefined);assert.equal(p.cash,cash)
});
function newRace(track,n=2,laps=1){
 const w=world(n,150);
 const {clubs,ringCourses,kartCourses}=w.people[0].inbox.clubs;
 const c=clubs.concat(ringCourses,kartCourses).find(v=>v.id===track);
 const room=w.createRoom({kind:'race',track,style:c.styles[0],laps});
 let seq=0;
 function drive(p,x,y,z,a,revision=0){
   Object.assign(p,{x,y,z,a});
   w.send(p,'drive',{room,seq:seq++,revision,x,y,z,a,speed:20,pitch:0,roll:0})
 }
 return {...w,q:tracks[track],drive,room}
}
test('Ring traffic runs only after green and defers to an ordinary driver',()=>{
 for(const track of ['ringse','ringsw','up','park']){
   const {ctx,app,people:[p],tick}=newRace(track);
   let view;
   const send=ctx.send;
   ctx.send=(u,m)=>{if(m.t==='zone.map'&&u===p)view=m;else send(u,m)};
   const zone=createZone(ctx),clock=ctx.clock;
   ctx.modules={activity:app,zone};
   const k=zoneKey(p.x,p.z);
   const bind=(u,slot)=>{
     Object.assign(u,{slot,zones:true,meshCity:true,started:1,ws:true});
     zone.join(u);zone.tick(.2,clock());
     zone.handle(u,{t:'zone.ready',keys:[...u.zCells]});zone.tick(.2,clock())
   };
   const layout=()=>view.list.find(row=>row[0]===k);
   bind(p,0);
   const count=p.zCells.size;
   assert.equal(layout()[2],-1);
   tick(2999);zone.tick(.2,clock());
   assert.equal(app.streetTraffic(p,clock()),false);
   tick(202);zone.tick(.2,clock());
   assert.equal(count,p.zCells.size);
   if(!track.startsWith('ring')){assert.equal(layout()[2],-1);continue}
   assert.equal(app.streetTraffic(p,clock()),true);
   assert.equal(layout()[2],0);
   assert.equal(zone.authority(p.x,p.z),null);
   const epoch=layout()[1];
   const row=['cThrough',p.x,p.y,p.z,p.a,1,123,100,54,11,1,0,0,0,0,0,0,1,90935,30,.5,14,0];
   let seq=0;
   const push=r=>zone.handle(p,{t:'zone.push',seq:++seq,d:[[k,epoch,r]]});
   push(row);
   assert.deepEqual(zone.get(row[0]),row);
   push(row.with(0,'nWalk'));push(row.with(0,'cPark').with(17,0));push(row.with(7,1));
   assert.equal(zone.get('nWalk'),undefined);assert.equal(zone.get('cPark'),undefined);
   assert.equal(zone.get(row[0])[7],100);
   zone.handle(p,{t:'zone.ask',id:row[0],n:'test1',nums:[1,2]});
   assert.equal(zone.stats().pending,0);
   p.disconnected=clock();push(row.with(1,p.x+2));assert.equal(zone.get(row[0])[1],p.x);
   assert.equal(app.streetTraffic(p,clock()),false);p.disconnected=0;
   const guest={id:'viewer',x:p.x,y:p.y,z:p.z,hp:100,inbox:{}};
   ctx.players.set(guest.id,guest);
   bind(guest,2);
   assert.equal(zone.authority(p.x,p.z).owner,guest);
   push(row[0]);assert.ok(zone.get(row[0]));
   tick(800000);assert.equal(app.streetTraffic(p,clock()),false)
 }
});
test('no start before green, no finish claim, recovery invalidates queued motion, resumable',()=>{
 const {people:[p,q],room,drive,send,app,tick,q:course}=newRace('park');
 assert.equal(p.activity,'race');assert.equal(p.cash,30);
 const grid=[p.x,p.y,p.z,p.a];
 drive(p,...course.stations[0].slice(0,4));tick(4050);
 drive(p,...course.stations.at(-1).slice(0,4));
 send(p,'finish',{room,rank:1,gain:100000});tick();
 assert.equal(p.cash,30);assert.equal(p.inbox.field.rows[0][8],0);
 send(p,'recover',{room});assert.equal(p.inbox.reset.revision,1);
 assert.equal(p.x,grid[0]);
 tick(1500);drive(p,...course.stations[0].slice(0,4));tick();
 assert.equal(p.inbox.field.rows[0][8],0);
 app.disconnect(q);app.resume(q);assert.equal(q.inbox.reset.room,room);
 app.leave(p);assert.equal(p.x,122);assert.equal(p.z,100);
 tick(800000);assert(q.inbox.field.over);tick(31000);
 assert.equal(q.activity,null);assert.equal(q.cash,30)
});
for(const id of Object.keys(tracks))test('validated timing stations, money and exit · '+id,()=>{
 const kartRace=id==='kart'||id==='legou',laps=kartRace?3:id==='gp'?2:1;
 const {people,room,drive,q,send,tick,app,ctx}=newRace(id,4,laps);
 tick(4100);
 for(let lap=0;lap<laps;lap++)for(const [i,[x,y,z,a]] of q.stations.entries()){
   const target=[x+Math.sin(a)*.8,y,z-Math.cos(a)*.8,a];
   const rows=people.map(p=>[p.x,p.y,p.z,p.a]);
   const steps=Math.max(1,...rows.map(([u,v,w])=>Math.ceil(Math.hypot(x-u,y-v,z-w)/6)));
   for(let h=1;h<=steps;h++){
     tick(kartRace?225:100);
     for(const [j,p] of people.entries()){
       const src=rows[j];
       drive(p,...src.map((v,k)=>v+(target[k]-v)*h/steps))
     }
   }
   tick(100);
   for(const [j,p] of people.entries())assert.equal(p.inbox.field.rows[j][8],lap*q.stations.length+i+1,'driver '+j+' gate '+i)
 }
 for(const [i,p] of people.entries()){
   const gain=[500,300,100,0][i];
   assert.equal(app.streetTraffic(p,ctx.clock()),false);
   assert.equal(p.inbox.field.rows[i][10],i+1);
   if(!q.route){
     const splits=p.inbox.field.splits[i];
     assert.equal(splits.length,laps);
     assert.equal(splits.at(-1),p.inbox.field.rows[i][11]);
     assert(splits.every((v,j)=>v>(splits[j-1]||0)))
   }
   assert.equal(p.inbox.field.rows[i][12],gain);assert.equal(p.cash,30+gain);
   assert.equal(p.data.activity.pending.paid,0);
   send(p,'leave',{room});assert.equal(p.cash,30+gain);assert.equal(p.data.activity.pending,undefined);
   assert.equal(p.x,122+i*3);assert.equal(p.activity,null)
 }
})

const kart={kind:'race',track:'kart',style:23,laps:1};
test('public timed grids are opt-in, stable across late joins and bill only ready entrants',()=>{
 const {people:[p,q,x,y,z],send,tick,app}=world(5,150);
 assert.equal(p.inbox.clubs.matchWindow,10000);assert.equal(p.inbox.clubs.waitBonus,60000);
 assert.deepEqual(p.inbox.rooms.rooms,[]);
 send(p,'create',{...kart,scheduled:true});
 const r=p.inbox.rooms.rooms[0],room=r.id;
 assert(r.scheduled&&r.members[0].ready&&!r.sent);
 send(p,'start',{room,solo:true});
 send(q,'join',{room});assert(!q.activity); // An older client cannot be charged.
 tick(1200);
 for(const a of [q,x,y,z])send(a,'join',{room,scheduled:true});
 assert.equal(q.inbox.rooms.rooms[0].members.length,5);
 send(p,'leave',{room});
 send(x,'ready',{room,ready:false});
 y.disconnected=1;app.disconnect(y);
 z.cash=10;
 tick(8799);
 for(const a of [p,q,x,y,z])assert.deepEqual(a.ledger,[]);
 tick(1);
 assert.equal(q.activity,'race');
 assert.equal(q.inbox.race.members.filter(b=>b.ai).length,6);
 assert.deepEqual(q.ledger,[-120]);
 for(const a of [p,x,y,z]){assert(!a.activity);assert.deepEqual(a.ledger,[])}
 tick(1200);assert.deepEqual(q.ledger,[-120])
});
test('timed start needs no host and releases the shared track on cancellation',()=>{
 const {people:[p,q],send,tick}=world(2,150);
 tick(114400);send(p,'create',{...kart,scheduled:true});
 const first=p.inbox.rooms.rooms[0];
 assert.equal(first.left,10000);
 tick(5000);send(p,'leave',{room:first.id});
 assert(!p.activity);assert.deepEqual(p.ledger,[]);
 assert.deepEqual(q.inbox.rooms.rooms,[]);
 tick(1739);send(q,'create',{...kart,scheduled:true});
 const r=q.inbox.rooms.rooms[0];
 assert.notEqual(first.id,r.id);assert.equal(r.left,10000);
 tick(2900);send(p,'join',{room:r.id,scheduled:true});
 assert.equal(p.inbox.rooms.rooms[0].left,7100);
 tick(7099);assert.equal(q.activity,'queue');tick(1);
 assert.equal(p.activity,'race');assert.equal(q.activity,'race');
 assert(!q.inbox.race.solo);assert.equal(p.inbox.race.members.length,7);
 assert.equal(q.inbox.rooms.rooms[0].bots,5);
 assert.equal(q.inbox.race.elapsed,-3000);
 assert.equal(p.inbox.race.members.filter(m=>m.ai).length,5);
 assert.deepEqual(p.inbox.race.members.slice(0,2).map(m=>m.id),[q.id,p.id]);
 assert.deepEqual(q.inbox.race.members,p.inbox.race.members);
 for(const a of [p,q])assert.deepEqual(a.ledger,[-120])
});
test('simultaneous quick signups share a single grid and preserve order through departures',()=>{
 const {people,send,tick,app}=world(9,150);
 const [a,b,c]=people;
 for(const p of people)send(p,'create',{...kart,scheduled:true});
 let [r]=a.inbox.rooms.rooms;
 assert.equal(r.members.length,7);assert(!people[7].activity&&!people[8].activity);
 tick(3200);app.disconnect(b);
 tick(500);send(people[8],'join',{room:r.id,scheduled:true});
 const wait=c.inbox.rooms.rooms[0];assert.equal(wait.left,6300);
 assert.deepEqual(wait.members.map(m=>m.id),['P0','P2','P3','P4','P5','P6','P8']);
 tick(6300);
 assert.equal(a.inbox.race.members.filter(m=>m.ai).length,0);
 assert.deepEqual(a.inbox.race.members.map(v=>v.id),wait.members.map(v=>v.id));
 assert.equal(b.ledger.length,0);
 for(const p of people.filter(p=>p.activity))assert.equal(p.cash,30)
});
test('a dropped final driver leaves no ghost countdown, no debit or old room',()=>{
 const {people:[p,q],send,tick,app}=world(2,150);
 send(p,'create',{...kart,scheduled:true});tick(8000);
 p.disconnected=1;app.disconnect(p);
 assert.deepEqual(q.inbox.rooms.rooms,[]);
 send(q,'create',{...kart,scheduled:true});tick(2100);
 assert.equal(q.inbox.rooms.rooms[0].left,10000);
 assert.equal(q.activity,'queue');assert.deepEqual(q.ledger,[]);assert.deepEqual(p.ledger,[])
});
test('walk-in countdown follows the venue, not an individual driver, extension belongs to the heat',()=>{
 const {people:[a,b,c],send,tick,app}=world(3,150);
 const arrive=p=>Object.assign(p,{x:8155,y:.08,z:-11738,started:true});
 const join=p=>send(p,'create',{...kart,scheduled:true,local:true});
 const room=()=>a.inbox.rooms.rooms[0];
 arrive(a);join(a);
 const id=room().id;
 assert.equal(room().left,10000);assert(room().members[0].local);
 const wait=(p,room=id)=>send(p,'extend',{room});
 tick(1800);wait(c);wait(a,'old');assert(!room().extended);
 arrive(b);join(b);assert.equal(room().left,8200);
 wait(b);wait(a);wait(b);
 assert(room().extended);assert.equal(room().left,68200);
 tick(2000);b.z-=29;tick(160);
 assert(!b.activity);assert.deepEqual(b.ledger,[]);assert.equal(room().members.length,1);
 arrive(b);join(b);app.resume(a);wait(b);
 assert.equal(room().id,id);assert.equal(room().left,66040);assert(room().extended);
 // Leave via the shore, not the phone. Last departure destroys the heat.
 a.x=b.x=8178;tick(500);assert(!room());assert(!a.activity&&!b.activity);
 tick(1100);arrive(a);join(a);assert.notEqual(room().id,id);
 assert.equal(room().left,10000);assert(!room().extended);
 wait(a);assert(!room().extended);wait(a,room().id);
 assert.equal(room().left,70000);
 tick(69999);assert.equal(a.activity,'queue');assert.deepEqual(a.ledger,[]);
 tick(1);assert.equal(a.activity,'race');assert.deepEqual(a.ledger,[-120]);
 assert.equal(a.inbox.race.elapsed,-3000);assert.equal(a.inbox.race.members.length,7)
});
test('walk-in ignores the wrong height, checks position at launch and rejects expired extension',()=>{
 const {people:[a,b],send,tick}=world(2,150);
 const opt={...kart,scheduled:true,local:true};
 for(const p of [a,b])Object.assign(p,{x:8122,z:-11666,y:12,started:true});
 send(a,'create',opt);assert(!a.activity);assert.deepEqual(a.inbox.rooms.rooms,[]);
 tick(1200);a.y=b.y=.294;send(a,'create',opt);send(b,'create',opt);
 const {id}=a.inbox.rooms.rooms[0];
 tick(9999);a.z+=60;send(a,'extend',{room:id});
 assert(!b.inbox.rooms.rooms[0].extended);tick(1);send(b,'extend',{room:id});
 assert(!a.activity);assert.deepEqual(a.ledger,[]);
 assert.equal(b.activity,'race');assert.deepEqual(b.ledger,[-120]);
 assert.equal(b.inbox.race.members[0].id,b.id)
});
test('both full-size grids admit eight in order with no phantom ninth vehicle',()=>{
 for(const track of ['gp','global']){
   const {people,send,tick}=world(10,150);
   for(const p of people)send(p,'create',{kind:'race',scheduled:true,track,laps:1});
   tick(10000);
   const all=people[0].inbox.race.members;
   assert.deepEqual(all.map(v=>v.id),people.slice(0,8).map(v=>v.id));
   assert(people.slice(8).every(p=>!p.activity&&p.cash===150))
 }
});
test('stale schedule after an extended server pause cancels with no bill',()=>{
 const {people:[p],send,tick}=world(1,150);
 send(p,'create',{...kart,scheduled:true});
 tick(140000);
 assert.equal(p.activity,null);assert.deepEqual(p.ledger,[]);
 assert.deepEqual(p.inbox.rooms.rooms,[])
});
test('Ring heats require a selected direction and keep separate five-seat grids at the shared ground pin',()=>{
 const {people,send,tick}=world(12,150);
 const {clubs,ringCourses}=people[0].inbox.clubs;
 assert.deepEqual(ringCourses.map(q=>q.id),['ringse','ringsw']);
 assert.equal(clubs.length,7);
 for(const [index,c] of ringCourses.entries()){
   const rows=people.slice(index*6,index*6+6);
   const [x,y,z]=c.zones[0],opts={kind:'race',track:c.id,laps:1,scheduled:true,local:true};
   Object.assign(rows.at(-1),{x,y:y+13.7,z,started:true});
   send(rows.at(-1),'create',opts);
   assert(!rows.at(-1).activity);
   for(const p of rows.slice(0,5)){
     Object.assign(p,{x,y,z,started:true});send(p,'create',opts);
     assert.equal(p.activity,'queue');assert.deepEqual(p.ledger,[])
   }
 }
 tick(10000);
 for(const [index,c] of ringCourses.entries()){
   const rows=people.slice(index*6,index*6+6);
   for(const p of rows.slice(0,5)){
     assert.equal(p.inbox.race.track,c.id);
     assert.deepEqual(p.inbox.race.members.map(v=>v.id),rows.slice(0,5).map(v=>v.id));
     assert.deepEqual(p.ledger,[-120])
   }
   assert(!rows.at(-1).activity);assert.deepEqual(rows.at(-1).ledger,[])
 }
});
test('solo races fill the grid without creating players, expire and release their venue before results close',()=>{
 const {app,people:[p,q],ctx,send,tick}=world(2,150);
 const {clubs,ringCourses,kartCourses}=p.inbox.clubs;
 for(const c of clubs.concat(ringCourses,kartCourses)){
   const course=tracks[c.id];
   assert.equal(c.cap,c.route?5:c.id==='kart'||c.id==='legou'?7:8);
   assert.equal(c.limits.length,c.route?1:3);
   assert(c.currentStyles.includes(28)&&c.currentStyles.includes(20)&&!c.currentStyles.includes(8));
   for(const [i,limit] of c.limits.entries()){
     if(i)assert(limit>c.limits[i-1]);
     p.cash=150;p.ledger.length=0;
     const opts={...kart,track:c.id,style:c.styles[0],laps:i+1,solo:true};
     send(p,'create',opts);
     const {room,members}=p.inbox.race;
     const state=q.inbox.rooms.rooms[0];
     assert.equal(state.id,room);assert.equal(state.limit,limit);
     assert.equal(state.left,3000+limit);assert.equal(state.playing,true);
     assert.equal(state.members.length,1);assert.equal(state.solo,true);
     assert.equal(state.bots,c.cap-1);assert.equal(members.length,c.cap);
     assert.equal(ctx.players.size,2);
     assert.equal(new Set(members.map(v=>v.id)).size,c.cap);
     assert(members.slice(1).every(m=>m.ai&&m.color>0&&Number.isInteger(m.style)));
     assert.deepEqual(p.ledger,[-120]);assert.equal(p.inbox.field.elapsed,-3000);
     send(q,'create',opts);assert.equal(q.activity,null);assert.equal(q.cash,150);
     assert.match(q.warning,/正在使用/);
     const field=p.inbox.field.rows;
     tick(2999);assert.deepEqual(p.inbox.field.rows,field);
     tick(5001);
     assert(p.inbox.field.rows.slice(1).every((row,k)=>row[4]>0&&row[9]>field[k+1][9]));
     p.disconnected=1;app.disconnect(p);tick(1000);
     p.disconnected=0;app.resume(p);
     assert.deepEqual(p.inbox.race.members,members);
     assert.equal(p.inbox.field.elapsed,6000);
     tick(limit-5999);
     assert.equal(p.inbox.field.over,true);assert.equal(p.inbox.field.elapsed,limit);
     assert.equal(p.inbox.field.rows[0][11],null);assert.equal(p.inbox.field.rows[0][12],0);
     assert.equal(p.data.activity.pending.paid,0);
     assert.deepEqual(p.ledger,[-120]);
     const rows=p.inbox.field.rows.slice(1).sort((a,b)=>a[10]-b[10]);
     for(const [j,row] of rows.entries()){
       assert.equal(row[8],course.stations.length*(i+1));
       assert.equal(row[10],j+1);assert.equal(row[12],0);
       assert(row[11]>0&&row[11]<limit&&(!j||row[11]>=rows[j-1][11]));
       assert(row.slice(0,7).every(Number.isFinite));
     }
     assert.equal(q.inbox.rooms.rooms.length,0);
     send(q,'create',{...opts,solo:false});
     const next=q.inbox.rooms.rooms[0];assert.notEqual(next.id,room);
     tick(1200);app.resume(p);
     assert.equal(p.inbox.race.elapsed,limit);assert.equal(p.inbox.field.left,0);
     tick(28800);
     assert.equal(p.activity,null);assert.equal(p.data.activity.pending,undefined);
     assert.equal(q.activity,'queue');assert.equal(q.inbox.rooms.rooms[0].id,next.id);
     send(q,'leave',{room:next.id});assert.deepEqual(q.ledger,[]);
   }
 }
});
test('solo podium accounts for AI crossing between two incoming packets, never pays a replay',()=>{
 const q=tracks.kart;
 for(const [rank,gain] of [500,300,100,0].entries()){
   const {people:[p],ctx}=world(1,150);
   const r={id:'beef0012',track:'kart',style:23,laps:1,solo:true,limit:205000,
     members:[{id:p.id,style:23,name:p.name}],prizes:[500,300,100],arrived(){},finished(){}};
   const times=q.grid.slice(1).map((_,i)=>pilot(q,r,i+1).finish).sort((a,b)=>a-b);
   const duration=rank?Math.floor((times[rank-1]+times[rank])/2):times[0]-2000;
   const game=race(ctx,r,()=>{});
   const start=ctx.clock()+3000;
   game.start();
   // No field broadcast after the green light. The crossing itself must
   // still account for rivals that already finished, even on a late tick.
   for(const [seq,[x,y,z,a,s]] of q.stations.entries()){
     ctx.clock=()=>start+Math.round(duration*s/q.length);
     const pt={x:x+Math.sin(a)*.8,y,z:z-Math.cos(a)*.8,a};
     Object.assign(p,pt);
     const m={t:'activity.drive',...pt,seq,revision:0,speed:12,pitch:0,roll:0};
     game.handle(p,m);game.handle(p,m);
   }
   assert.equal(p.inbox.field.over,true);
   const row=p.inbox.field.rows[0];
   assert.equal(row[10],rank+1);assert.equal(row[11],duration);assert.equal(row[12],gain);
   game.resume(p);assert.equal(p.inbox.field.rows[0][10],rank+1);
   assert.deepEqual(p.ledger,gain?[gain]:[]);
 }
});
test('host can convert a lone group to solo, invitations do not count as drivers, full lobbies cannot be hijacked',()=>{
 const {people:[p,q,r],send,tick}=world(4,250);
 send(p,'create',{...kart,locked:true});
 const room=p.inbox.rooms.rooms[0].id;
 for(const u of [q,r])send(p,'invite',{room,id:u.id,allow:true});
 send(q,'join',{room,style:32});
 for(const u of [q,p])send(u,'start',{room,solo:true});
 assert.equal(p.activity,'queue');assert.equal(q.activity,'queue');
 assert.deepEqual(p.ledger,[]);assert.deepEqual(q.ledger,[]);
 send(q,'leave',{room});
 send(p,'start',{room,solo:true,style:33});
 assert.equal(p.activity,'race');assert.equal(p.inbox.race.members[0].style,33);
 assert.equal(r.inbox.rooms.rooms[0].invited,undefined);
 send(p,'start',{room,solo:true});send(r,'join',{room});
 assert.deepEqual(p.ledger,[-120]);assert.equal(r.activity,null);
 send(p,'leave',{room});tick(1100);
 send(p,'create',kart);tick(168000);
 const next=p.inbox.rooms.rooms[0].id;
 send(q,'join',{room:next});assert.equal(q.inbox.rooms.rooms[0].left,12000);
 tick(12000);assert.equal(q.activity,null);assert.equal(p.activity,null);
 assert.equal(p.cash,130);assert.equal(q.cash,250)
});
function motorGrid(){
 const w=world(4,150);
 const {ctx,app,people}=w,post=ctx.send;
 ctx.send=(p,m)=>{if(m.t.startsWith('motor.'))p.inbox[m.t]=structuredClone(m);else post(p,m)};
 ctx.modules={activity:app};
 const motor=ctx.modules.motor=createMotor(ctx);
 for(const p of people){p.seq=0;motor.join(p)}
 const act=(p,key,args)=>motor.handle(p,{t:'motor.'+key,seq:++p.seq,...args});
 return {...w,motor,act}
}
test('a seated owner and passenger use separate racers, leaving the private car and garage untouched at the curb',()=>{
 const {people:[p,q,r],motor,act,send}=motorGrid();
 p.cash=300000;
 act(p,'buy',{style:28,x:126,y:0,z:100,a:0});
 const id=p.inbox['motor.car'].car.id;
 for(const u of [p,q,r])act(u,'board',{id});
 act(p,'wear',{id,hp:65});
 const saved=structuredClone(p.data.motor.garage);
 assert.equal(saved[28].hp,65);
 send(p,'create',{...kart,style:28,current:true,color:-1});
 const room=p.inbox.rooms.rooms[0].id;
 send(q,'join',{room,style:28,current:true});
 send(q,'ready',{room,ready:true,style:32,current:false});
 send(p,'ready',{room,ready:true});
 send(p,'start',{room});
 assert.deepEqual(p.inbox.race.members.map(m=>m.style),[28,32]);
 assert.equal(p.inbox.race.members[0].color,saved[28].color);
 assert.equal(p.inbox.race.members[1].color,undefined);
 assert.deepEqual(p.ledger,[-219900,-20]);assert.deepEqual(q.ledger,[-120]);
 assert.equal(p.ride,null);assert.equal(q.ride,null);assert.equal(r.ride.id,id);
 motor.resume(r);
 const c=r.inbox['motor.start'].cars.find(v=>v.id===id);
 assert.equal(c.owner,p.id);assert.equal(c.x,126);assert.equal(c.z,100);
 assert.deepEqual(c.people,[null,null,r.id,null]);
 for(const u of [q,p]){
   send(u,'leave',{room});assert.equal(u.ride,null);
   assert(Math.abs(u.x-126)>1&&Math.abs(u.x-126)<3);assert.equal(u.z,100);
 }
 assert.notEqual(p.x,q.x);
 assert.deepEqual(p.data.motor.garage,saved);assert.deepEqual(q.data.motor.garage,{});
 act(p,'board',{id});assert.equal(p.ride.seat,0)
});
test('server rechecks the actual seat and model, leaving the vehicle clears readiness while gathering',()=>{
 const {people:[p,q],act,send,tick}=motorGrid();
 send(p,'create',{...kart,style:28,current:true,solo:true});
 assert.equal(p.activity,null);assert.deepEqual(p.ledger,[]);tick(1100);
 act(p,'claim',{style:28,x:126,y:0,z:100,a:0,hp:83,color:22222});
 const id=p.ride.id;
 send(p,'create',{...kart,style:2,current:true,solo:true});
 assert.equal(p.activity,null);assert.equal(p.ride.id,id);tick(1100);
 send(p,'create',{...kart,style:28,current:true});
 const room=p.inbox.rooms.rooms[0].id;
 send(q,'join',{room});send(q,'ready',{room,ready:true});
 send(p,'ready',{room,ready:true});act(p,'exit',{id});
 const selected=q.inbox.rooms.rooms[0].members[0];
 assert.equal(selected.ready,false);assert.equal(selected.current,false);
 send(p,'start',{room});assert.equal(p.activity,'queue');assert.equal(p.cash,150);
 tick(300);
 act(p,'board',{id});assert.equal(p.ride.id,id);
 send(p,'ready',{room,ready:true,current:true,style:28});send(p,'start',{room});
 assert.equal(p.activity,'race');assert.equal(p.inbox.race.members[0].style,28);
 assert.equal(p.inbox.race.members[1].style,23)
});

test('rental is quoted once per heat, not per lap, and an old or unfunded request never starts',()=>{
 for(const [cash,rental] of [[50,100],[119,100],[150,0],[150,undefined],[150,-1],[120,100]]){
   const {people:[p],send,app}=world(1,cash);
   send(p,'create',{...kart,laps:3,solo:true,rental});
   if(cash===120){
     assert.equal(p.cash,0);assert.equal(p.inbox.race.fee,120);
     assert.equal(p.data.activity.pending.paid,120);
     app.resume(p);assert.deepEqual(p.ledger,[-120])
   }else {assert.equal(p.activity,null);assert.equal(p.cash,cash);assert.deepEqual(p.ledger,[])}
 }
});
test('an owned car from the garage, a rental, and a failed payment are billed independently',()=>{
 for(const fail of [false,true]){
   const {people:[p,q],send,app,ctx}=motorGrid();
   p.cash=20;
   p.data.motor.garage[28]={hp:78,fuel:14,color:255,mods:{engine:2,wing:1,rubber:2}};
   send(p,'create',{...kart,style:28,garage:true,rental:0,mods:{engine:3}});
   const room=p.inbox.rooms.rooms[0].id;
   send(q,'join',{room,style:32});
   for(const u of [q,p])send(u,'ready',{room,ready:true});
   const pay=ctx.pay;if(fail)ctx.pay=(u,...args)=>u!==q&&pay(u,...args);
   send(p,'start',{room});
   if(fail){
     assert.equal(p.activity,'queue');assert.deepEqual(p.ledger,[-20,20]);assert.deepEqual(q.ledger,[]);
     assert.equal(p.cash,20);assert.equal(p.data.activity?.pending,undefined)
   }else{
     assert.equal(p.inbox.race.fee,20);assert.equal(q.inbox.race.fee,120);
     assert.equal(p.inbox.race.members[0].color,255);assert.equal(p.inbox.race.members[0].style,28);
     assert.deepEqual(q.inbox.race.members[0].mods,{engine:2,wing:1,rubber:2});
     assert.equal(q.inbox.race.members[1].mods,undefined);
     assert.deepEqual(p.ledger,[-20]);assert.deepEqual(q.ledger,[-120]);
     app.resume(p);app.resume(q);assert.equal(p.cash,0);assert.equal(q.cash,30);
     assert.equal(p.data.activity.pending.paid,20);assert.equal(q.data.activity.pending.paid,120)
   }
 }
});
test('a paid single-seat build is eligible only at its own circuit, never by client revision alone',()=>{
 for(const [track,style] of [['kart',23],['kart',32],['kart',33],['gp',22]])for(const source of ['real','client','other']){
   const {people:[p],send}=motorGrid();
   const saved={hp:63,fuel:66,color:255,mods:{engine:2,rubber:1},revision:source==='client'?0:2};
   p.data.motor.garage[style]=saved;
   send(p,'create',{...kart,style,track:source==='other'?(track==='gp'?'kart':'gp'):track,garage:true,
     solo:true,rental:0,mods:{engine:3},revision:100});
   if(source==='real'){
     const grid=p.inbox.race;
     assert(grid,track+' '+style+' missing build');assert.equal(grid.fee,20);
     assert.equal(grid.members[0].style,style);assert.deepEqual(grid.members[0].mods,saved.mods);
     assert.deepEqual(p.ledger,[-20])
   }else{assert.equal(p.activity,null);assert.deepEqual(p.ledger,[])}
 }
});
test('missing, depleted or invalidated garage cars do not turn into silent rentals',()=>{
 for(const field of ['hp','fuel','missing','later']){
   const {people:[p],send,tick}=motorGrid();
   if(field!=='missing')p.data.motor.garage[28]={hp:78,fuel:100,color:255,[field]:0};
   send(p,'create',{...kart,style:28,garage:true,scheduled:true,rental:0});
   if(field==='later'){assert.equal(p.activity,'queue');p.data.motor.garage[28].fuel=0}
   tick(10050);assert.equal(p.activity,null);assert.deepEqual(p.ledger,[])
 }
});

test('public recruitment and addressed invitations are distinct',()=>{
 const {people:[host,peer],send,tick}=world(2);
 send(host,'create',{kind:'mahjong',table:0,free:true});
 const room=host.inbox.rooms.rooms[0].id;
 assert.match(peer.inbox.recruit.text,/正在招募牌友/);
 assert.equal(peer.inbox.recruit.room,room);assert.equal(peer.warning,undefined);
 tick(16000);send(host,'invite',{room,id:peer.id,allow:true});
 assert.match(peer.warning,/邀你参加/);
});
