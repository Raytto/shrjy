import test from 'node:test';
import assert from 'node:assert/strict';
import {regattaTracks} from '../hosting/online/regatta-tracks.mjs';
import {regattaRules} from '../hosting/online/regatta-rules.mjs';
import {pilot,raceLimits} from '../hosting/online/activity-pace.mjs';
import activity from '../hosting/online/activity.mjs';

const courses=regattaTracks(),rules=regattaRules();
const from=([x,y,z,a],d=0,side=0)=>({x:x+d*Math.sin(a)+side*Math.cos(a),
 y,z:z-d*Math.cos(a)+side*Math.sin(a),a,speed:25,pitch:0,roll:0});
test('Jinjiang – only a forward, afloat, beam-clear crossing of the lit gate counts',()=>{
 for(const q of courses){
   assert.equal(q.grid.length,5);
   assert.equal(q.stations.at(-1)[4],q.length);
   for(const [i,g] of q.stations.entries()){
     const a=from(g,-1),b=from(g,1);
     assert(rules.cross(a,b,g));assert(rules.segment(q,a,b,i));
     assert(!rules.cross(b,a,g));
     assert(!rules.cross(from(g,-1,g[5]-.35),from(g,1,g[5]-.35),g));
     assert(!rules.cross({...a,y:2},{...b,y:2},g));
     assert(!rules.cross(a,{...b,a:g[3]+Math.PI,speed:-6},g));
     assert(!rules.cross(from(g,-.01,-3),from(g,.01,3),g));
     assert(!rules.segment(q,a,from(g,14),i));
     assert(!rules.water(q,from(g,0,300),i));
     if(i){
       assert(!rules.segment(q,from(q.stations[i-1]),b,i));
       assert(!rules.cross(a,b,q.stations[i-1]))
     }
   }
 }
});
test('Jinjiang – NPCs cross every gate and stay in the chart at multiple tick rates',()=>{
 assert(courses.length>=3);
 for(const [i,q] of courses.entries()){
   const following=courses[i+1];
   if(following){
     const [x,,z]=q.exit,[a,,b]=following.zones[0];
     assert(Math.hypot(x-a,z-b)<12)
   }
   for(let j=1;j<=4;j++)for(const dt of [64,100,137,503]){
     const ai=pilot(q,{id:'boat'+(3241*dt+j).toString(16),laps:1,members:[{style:0}]},j);
     assert(ai.finish<raceLimits(q)[0]);
     for(let t=0;t<ai.finish+dt;t+=dt){
       const {v,next}=rules.opponent(q,ai,t);
       assert(rules.water(q,v,next),q.id+' bot '+j+' missed channel at '+t)
     }
     assert.equal(ai.chart.next,q.stations.length,q.id+' bot '+j)
   }
 }
});

function world(q,n=2){
 let now=567890;
 const [x,y,z]=q.zones[0];
 const users=Array.from({length:n},(_,i)=>({x,y,z,a:0,id:'crew'+i,slot:i+1,meshCity:true,name:'rider'+i,
   started:true,hp:100,cash:550,ledger:[],data:{},inbox:{},receipts:[]}));
 const ctx={clock:()=>now,players:new Map(users.map(u=>[u.id,u])),save(){},
   send(p,m){p.inbox[m.t.slice(9)]=structuredClone(m)},
   broadcast(m){for(const p of users)ctx.send(p,m)},
   teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a});return true},
   notice(p,s){p.notice=s},
   earn(p,n){p.cash+=n;p.ledger.push(n);return true},
   pay(p,n){if(p.cash<n)return false;p.cash-=n;p.ledger.push(-n);return true},
   receipt(p,...v){p.receipts.push(v)}};
 const app=activity(ctx);
 users.forEach(p=>app.join(p));
 const options={kind:'race',track:q.id,scheduled:true,local:true,style:0,laps:1,rental:100};
 const send=(p,t,m={})=>app.handle(p,{...m,t:'activity.'+t});
 const tick=(ms=100)=>{now+=ms;app.tick(ms/1000,now)};
 const signup=(p,extra={})=>send(p,'create',{...options,...extra});
 const drive=(p,point,m={})=>{
   const {x,y,z,a}=point;Object.assign(p,{x,y,z,a});
   p.seq=(p.seq||0)+1;
   send(p,'drive',{room:p.inbox.race.room,revision:p.inbox.reset?.revision??0,seq:p.seq,...point,...m})
 };
 return {app,users,tick,send,signup,drive}
}
test('Jinjiang – the room verifies the pier, charge and boat before a heat',()=>{
 const q=courses[0];
 for(const opts of [{local:false},{scheduled:false},{rental:0},{style:12},{garage:true},{current:true},{solo:true}]){
   const {users:[p],signup,tick}=world(q,1);
   signup(p,opts);tick(10001);assert(!p.activity);assert.deepEqual(p.ledger,[])
 }
 for(const change of [{cash:119},{x:0,z:0},{ride:{id:'car'}},{started:false}]){
   const {users:[p],signup,tick}=world(q,1);
   Object.assign(p,change);signup(p);tick(10001);assert(!p.activity);assert.deepEqual(p.ledger,[])
 }
});
test('Jinjiang – the extension belongs to the heat. Withdrawal, departure, disconnect cost nothing',()=>{
 const q=courses[0],{app,users:[p,b,c],signup,tick,send}=world(q,3);
 signup(p);signup(b);signup(c);
 const row=()=>p.inbox.rooms.rooms[0],room=row().id;
 tick(1000);send(b,'extend',{room});send(p,'extend',{room});
 assert.equal(row().left,69000);assert.equal(row().members.length,3);
 send(c,'leave',{room});b.x+=42;tick(300);assert(!b.activity);
 app.disconnect(p);tick(70001);
 for(const u of [p,b,c]){assert(!u.activity);assert.equal(u.cash,550);assert.deepEqual(u.ledger,[])}
});
test('Jinjiang – no off-bank, overpass, gate theft, fake ticket, or stale reset',()=>{
 const q=courses[0],{users:[p],signup,tick,send,drive}=world(q,1);
 signup(p);tick(10000);tick(3010);
 const {room}=p.inbox.race;
 assert.equal(p.inbox.race.members.filter(p=>p.ai).length,4);
 drive(p,from(q.stations.at(-1),1),{ticket:[10,1,500],next:q.stations.length});
 tick();assert.equal(p.inbox.field.rows[0][8],0);
 assert.equal(p.inbox.reset.revision,1);
 drive(p,{...from(q.grid[0],1),y:2});
 assert.equal(p.inbox.reset.revision,2);
 send(p,'recover',{room});assert.equal(p.inbox.reset.revision,3);
 drive(p,from(q.stations[0],1),{revision:0});
 tick();assert.equal(p.inbox.field.rows[0][8],0);
 tick(p.inbox.race.limit);
 assert(p.inbox.field.over);assert.equal(p.inbox.field.rows[0][11],null);
 send(p,'leave',{room});
 assert.deepEqual(p.ledger,[-120]);assert.deepEqual(p.receipts,[]);
 assert.deepEqual([p.x,p.y,p.z],q.zones[0].slice(0,3))
});
test('Jinjiang – missing the post requires a real return to the approach side',()=>{
 const q=courses[0],g=q.stations[0],{users:[p],signup,tick,send,drive}=world(q,1);
 signup(p);tick(10000);tick(3010);
 const {room}=p.inbox.race;
 const move=(pt,options={})=>{tick(260);drive(p,pt,options);tick(100)};
 // Drift outside the post before the first plane, independent of where
 // the start grid sits along the river. Leave 8 m for the final approach.
 const scale=(q.line.length-1)/q.length,begin=Math.round(q.grid[0][4]*scale)+1;
 const end=Math.round((g[4]-8)*scale),side=g[5]+1;
 assert(end>begin);
 for(let i=begin;i<=end;i++)move(from(q.line[i],0,side*(i-begin)/(end-begin)));
 for(const d of [-4,-1,2,4])move(from(g,d,side));
 assert.equal(p.inbox.field.rows[0][8],0);
 for(const side of [7,4,1,0])move(from(g,4,side));
 assert.equal(p.inbox.field.rows[0][8],0);
 move(from(g,-2),{speed:-5});assert.equal(p.inbox.field.rows[0][8],0);
 move(from(g,2));assert.equal(p.inbox.field.rows[0][8],1);
 assert(!p.inbox.reset);
 send(p,'recover',{room});
 assert.equal(p.inbox.reset.next,1);assert.deepEqual(p.inbox.reset.point.slice(0,4),g.slice(0,4));
 move(from(g,2));assert.equal(p.inbox.field.rows[0][8],1);
 send(p,'leave',{room});assert.deepEqual(p.ledger,[-120]);
 assert.deepEqual([p.x,p.y,p.z],q.zones[0].slice(0,3))
});
test('Jinjiang – only an interrupted paid launch refunds, once',()=>{
 const q=courses[1],{users:[p],app,signup,tick}=world(q,1);
 signup(p);tick(10000);assert.equal(p.cash,430);
 app.leave(p,'街区正在更新，请稍后再登录');
 app.join(p);app.join(p);
 assert.deepEqual(p.ledger,[-120,120]);assert.equal(p.cash,550)
});
for(const q of courses)test(q.id+' – two human vessels, real-time budgets, ordered gate crossing and one payout each',()=>{
 const {users:[p,b],app,signup,send,tick,drive}=world(q);
 signup(p);signup(b);
 const room=p.inbox.rooms.rooms[0].id;
 assert.equal(p.inbox.rooms.rooms[0].members.length,2);
 tick(9999);assert.equal(p.cash,550);tick(1);
 assert.deepEqual(p.ledger,[-120]);assert.deepEqual(b.ledger,[-120]);
 assert.equal(p.inbox.race.members.filter(p=>p.ai).length,3);
 assert.equal(p.inbox.race.fee,120);assert(!p.inbox.race.city);
 assert.equal(p.inbox.field.rows[0][10],3);
 tick(3000);
 const gates=[0,0],resumed=new Set();
 for(let i=1;i<Math.ceil(q.length/1.89)+2;i++){
   tick(80);
   for(const [j,u] of [p,b].entries()){
     const speed=j?23.75:25;
     const k=Math.round((q.grid[j][4]+i*.08*speed)*(q.line.length-1)/q.length);
     if(k>q.line.length+1)continue;
     const dst=k>=q.line.length?from(q.stations.at(-1),1):from(q.line[k]);
     drive(u,dst,{speed,ticket:[1,1,500],next:q.stations.length});
     const n=u.inbox.field.rows[j][8];
     assert(n===gates[j]||n===gates[j]+1||n===gates[j]+2);
     gates[j]=n;
     if(n===3&&!resumed.has(j)){app.resume(u);resumed.add(j)}
   }
 }
 const rows=p.inbox.field.rows;
 assert(p.inbox.field.over);
 for(const [j,u] of [p,b].entries()){
   const credit=rules.prizes[j];
   assert.equal(rows[j][8],q.stations.length);assert.equal(rows[j][10],j+1);
   assert.equal(rows[j][12],credit);
   assert.equal(u.receipts.length,1);assert.equal(u.data.activity.pending.paid,0);
   assert.deepEqual(u.data.activity.pending.home,q.exit);
   // Restore a committed podium after a process restart, before the user
   // dismissed its result panel. The account has already received its prize.
   const recovered=world(q,1),[guest]=recovered.users;
   guest.cash=u.cash;guest.data=structuredClone(u.data);
   recovered.app.join(guest);recovered.app.join(guest);
   assert.deepEqual([guest.x,guest.y,guest.z,guest.a],q.exit);
   assert.equal(guest.cash,u.cash);assert.deepEqual(guest.ledger,[]);
   send(u,'leave',{room});send(u,'leave',{room});
   assert.deepEqual([u.x,u.y,u.z,u.a],q.exit);
   assert.deepEqual(u.ledger,[-120,credit]);assert.equal(u.cash,550-120+credit)
 }
});
