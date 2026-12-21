import {test} from 'node:test';
import assert from 'node:assert/strict';
import {beachRules} from '../hosting/online/beach-rules.mjs';
import beach from '../hosting/online/beach.mjs';

const r=beachRules();
test('ring is hidden up to apex and visible only to the returning side, flight clears net',()=>{
 for(let k=1;k<=120;k++){
   const s=r.create(k%10,Math.imul(k,75293));
   assert.equal(r.join(s,'a'),0);
   assert.ok(!r.visible(s,1));assert.ok(!r.serve(s,1));assert.ok(r.serve(s,0));
   const b=s.ball;
   assert.ok(!r.visible(s,2,b.apex-.01));assert.ok(r.visible(s,2,b.apex+.01));
   assert.ok(!r.visible(s,0,b.apex+.01));assert.ok(!r.visible(s,2,b.T));
   assert.ok(r.position(b,b.apex).y>r.position(b,b.apex+.1).y);
   assert.ok(Math.abs(r.position(b,b.contact).y-1.585)<1e-7);
   assert.ok(r.position(b,b.T*b.z/(b.z-b.v)).y>=2.8);
   assert.ok(Math.abs(b.u)<4&&Math.abs(b.v)<8&&b.v<0)
 }
 assert.equal(r.chance(r.inner),1);assert.ok(r.chance(.75)>r.chance(1.23));assert.equal(r.chance(r.outer+.01),0)
});
test('identical input produces identical matches, hunters run and deep shots can score',()=>{
 function match(seed,act){
   const s=r.create(2,seed);r.join(s,5);
   let hits=0,returns=0,steps=0,last=0,good=0;
   while(s.win<0&&steps++<14000){
     const a=s.team[0],b=s.ball,p=s.team.map(t=>t.dist);
     if(act){
       const {u,v}=r.visible(s,0)?b:{u:-1.8,v:4.15};
       const axis=n=>Math.max(-1,Math.min(1,n*4));
       r.input(a,axis(u-a.u),axis(a.v-v))
     }
     r.tick(s,.05);
     if(s.seq!==last&&s.phase==='rally'){
       hits++;
       if(s.rally>1&&s.last===0){returns++;if(s.quality===1)good++}
       const d=s.ball;
       assert.ok(r.position(d,d.T*d.z/(d.z-d.v)).y>2.77)
     }
     last=s.seq;
     if(steps%5===0)for(const t of s.team){
       assert.ok(t.dist-p[t.i]<=.291&&Math.abs(t.u)<=4.1);
       assert.ok(t.v*r.sign(t.i)>=.77&&t.v*r.sign(t.i)<=8.15)
     }
   }
   assert.ok(s.win>=0&&s.pts[s.win]>=7&&s.pts[s.win]<=11);
   assert.ok(s.pts[s.win]===11||s.pts[s.win]-s.pts[1-s.win]>=2);
   return {win:s.win,pts:s.pts,hits,returns,good,steps}
 }
 let wins=0,idleWins=0,great=0,hits=0,points=0;
 for(let i=0;i<36;i++){
   const a=match(i,true);assert.deepEqual(a,match(i,true));
   const b=match(i,false);
   wins+=a.win===0;idleWins+=b.win===0;great+=a.good;hits+=a.hits;points+=a.pts[0]+a.pts[1]
 }
 console.log({wins,idleWins,great,contactsPerPoint:hits/points});
 assert.ok(wins>idleWins+12&&great>60&&hits>2*points)
});
function room(){
 let t=0;
 const players=new Map(),packets=[],ctx={players,modules:{},clock:()=>t,
   send:(p,m)=>packets.push([p.id,typeof m==='string'?JSON.parse(m):structuredClone(m)]),
   teleport:(p,x,y,z,a)=>{Object.assign(p,{x,y,z,a,shift:p.shift+1});return true}};
 const server=beach(ctx);
 const add=(id,c=0)=>{
   const p={id,hp:80,y:0,shift:0,started:1,...r.world(c,0,7.536)};
   players.set(p.id,p);return p
 };
 const tick=(n=1)=>{for(let i=0;i<n;i++){t+=50;server.tick(.05,t)}};
 return {server,players,packets,add,tick,join:p=>server.handle(p,{t:'beach.join',c:0})}
}
test('room controls admission, side order, bounded axes, score, stale input, takeover and last leave',()=>{
 const {server,packets,add,tick,join}=room();
 const ps=[1,2,3,4,5].map(k=>add(k)),far=add(6,9);
 join(far);assert.equal(packets.at(-1)[1].why,'near');
 for(const p of ps)join(p);
 assert.deepEqual(packets.filter(([,m])=>m.t==='beach.joined').map(([,m])=>m.i),[0,2,1,3]);
 assert.equal(packets.at(-1)[1].why,'full');
 const one=ps[0],start=one.x;
 server.handle(one,{t:'beach.move',x:1e8,y:0});
 server.handle(one,{t:'beach.serve',win:1,pts:[0,11]});
 tick(2);assert.equal(one.x,start);
 server.handle(one,{t:'beach.move',x:1,y:1});tick(12);const x=one.x;tick(6);
 assert.ok(x>start);assert.equal(one.x,x);
 const snapshot=()=>packets.findLast(([id,m])=>id===one.id&&m.t==='beach.state')[1].s;
 assert.deepEqual(snapshot().pts,[0,0]);
 server.disconnect(ps[1]);tick();assert.equal(snapshot().team[2].id,null);
 join(ps[4]);tick();assert.equal(snapshot().team[2].id,ps[4].id);
 ps[2].shift++;ps[3].hp=0;ps[4].activity='race';tick();
 assert.equal(snapshot().team.filter(a=>a.id!=null).length,1);
 tick(4800);assert.ok(!server.playing(one));assert.equal(packets.findLast(([id])=>id===one.id)[1].why,'end');
 assert.equal(packets.filter(([id,m])=>id===6&&m.t==='beach.state').length,0)
});
