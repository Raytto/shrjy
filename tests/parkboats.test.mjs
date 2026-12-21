import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {parkWater,parkboats} from '../hosting/online/parkboats.mjs';
const {docks,outer,island,wet,clear}=parkWater();
test('same surveyed pool, island, low bridge openings, 9 independent berths',()=>{
 const src=readFileSync(new URL('../src/chengdu-map/places-peoples-park-water.js',import.meta.url),'utf8');
 const lake=vm.runInNewContext(src+';peoplesParkWater');
 for(const [i,points] of [[1,outer],[2,island]]){
   assert.deepEqual(Array.from(lake[3][i]).flatMap(j=>[lake[2][2*j],lake[2][2*j+1]]),points)
 }
 assert.equal(docks.filter(o=>o.seats===1).length,6);
 assert.equal(docks.filter(o=>o.seats===4).length,3);
 for(const q of docks){
   assert.ok(clear(q.x,q.z,q.a,q.seats),'waterline '+q.id);
   assert.ok(Math.hypot(q.x-q.shore.x,q.z-q.shore.z)<7.52);
   for(const b of docks)if(b!==q)assert(Math.hypot(q.x-b.x,q.z-b.z)>4.45);
   for(let k=1;k<=12;k++)assert.ok(clear(q.x+.25*k*Math.sin(q.a),q.z-.25*k*Math.cos(q.a),q.a,q.seats),'departure '+q.id)
 }
 for(const [x,z] of [[-1575,-12766],[-1565.5,-12707],[-1571,-12741],[-1685,-12760],[-1735,-12729],[-1660,-12766]]){
   assert(!wet(x,z))
 }
});
function room(){
 const players=new Map(),sent=[],notices=[];
 let t=5000;
 const ctx={players,clock:()=>t,send:(p,m)=>sent.push([p.id,m]),notice:(p,n)=>notices.push([p.id,n])};
 const b=parkboats(ctx,p=>p.hp>0&&p.started&&!p.activity&&!p.disconnected&&!p.transit);
 const join=(id,q=docks[0])=>{
   const p={id,started:true,hp:100,x:q.shore.x,z:q.shore.z,y:q.shore.y,a:q.a};players.set(id,p);
   return p
 };
 return {b,sent,notices,join,msg:(p,id=1,op='in',pull)=>b.action(p,{id,op,pull},t),
   tick:(n=110)=>b.tick(t+=n),last:()=>sent.at(-1)?.[1].rows}
}
test('a solo raft accepts exactly one human and rejects unapproved seat bits, rides, tasks and airborne requests',()=>{
 const {b,join,last,msg,notices,tick}=room(),a=join(1,docks[2]),p=join(2,docks[2]);
 b.stance(p,8412);assert.equal(p.stance,0);
 for(const attr of [{x:100},{ride:{id:2}},{activity:'race'},{hp:0},{transit:true},{y:7}]){
   const n={...p,...attr};msg(n,3);assert.equal(n.stance,0)
 }
 msg(a,3);msg(p,3);assert.equal(a.stance,8412);assert.equal(p.stance,0);
 assert.deepEqual(last()[0][4],[1]);assert.equal(notices.at(-1)[1],'船已坐满');
 msg(a,3,'out');msg(p,3);tick();assert.deepEqual(last()[0][4],[2])
});
test('room seats four, sums independent oar signs, handles driver exit, disconnect and mooring reset',()=>{
 const {b,join,last,msg,tick}=room(),crew=[1,2,3,4,5].map(id=>join(id));
 for(const p of crew)msg(p);
 assert.deepEqual(crew.map(p=>p.stance||0),[8404,8405,8406,8407,0]);
 msg(crew[0]);msg(crew[2],2);
 assert.deepEqual(last()[0][4],[1,2,3,4]);assert.equal(last().length,1);
 const q=docks[0];for(const p of crew.slice(0,4))Object.assign(p,{x:q.x,z:q.z,y:-1.14});
 msg(crew[0],1,'pull',1);msg(crew[1],1,'pull',1);msg(crew[2],1,'pull',-1);msg(crew[3],1,'pull',9);
 tick();assert.deepEqual(last()[0].at(-1),[1,1,-1,0]);
 crew[0].x+=.4;tick();assert.equal(last()[0][1],q.x+.4);
 crew[1].x+=4;tick(1100);assert.equal(last()[0][1],q.x+.4);assert.deepEqual(last()[0].at(-1),[0,0,0,0]);
 crew[0].x+=7.9;tick(120);assert.equal(last()[0][1],q.x+.4);
 b.leave(crew[0]);tick();assert.equal(crew[1].stance,8404);assert.deepEqual(last()[0][4],[2,3,4]);
 crew[1].disconnected=true;tick();assert.deepEqual(last()[0][4],[3,4]);
 msg(crew[2],1,'out');tick();assert.deepEqual(last()[0][4],[4]);assert.equal(crew[3].stance,8404);
 crew[3].x=0;tick();assert.deepEqual(last()[0][4],[]);
 tick(60001);assert.deepEqual(last(),[])
});
