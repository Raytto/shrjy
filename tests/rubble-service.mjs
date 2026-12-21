// Pure room-module tests. No accounts, sockets, timers or live traffic.
import assert from 'node:assert/strict';
import create from '../hosting/online/rubble.mjs';
import buildings from '../hosting/online/rubble-map.mjs';
let t=200000;
const a={id:'a',x:-33,z:36,hp:100,ride:null},b={id:'b',x:-12,z:20,hp:100,ride:null};
const sent=[],all=[];
const module=create({
  clock:()=>t,players:new Map([[a.id,a],[b.id,b]]),
  send(p,m){sent.push({p:p.id,...m})},
  broadcast(m){all.push(m)}
});
function run(ms){t+=ms;module.tick(ms/1000,t)}
const street={t:'rubble.break',k:'s-3.3',x:-33,z:38,d:[0]};
const storey={t:'rubble.break',k:'b4',x:-33,z:38,d:[0,65,66,-1,-512]};
const fall={...storey,d:[],f:[0,-2.36,1,0]};
module.handle(a,street);
assert.equal(module.stats().sites,0,'on-foot strike without an accepted shot');
a.ride={id:'1',seat:0};
module.handle(a,street);
const sign=all.at(-1);
assert.equal(sign.life,60);assert.equal(sign.left,60);
assert.equal(sign.by,'a');
a.ride=null;
const event={t:'rubble.scare',k:sign.k,s:sign.s};
module.handle(b,event);
assert.equal(all.length,1,'cannot pause unmanned repairs');
module.handle(a,street);
assert.equal(all.length,1,'duplicate damage');
run(41000);
module.handle(b,event);
assert.equal(all.length,1,'interruption without a shot');
b.firedAt=t;
module.handle(b,event);
assert.equal(all.at(-1).pause,25);
assert.equal(all.at(-1).left,44);
module.handle(b,event);
assert.equal(all.length,2,'same shot twice');
run(19500);
module.join(b);
assert.equal(sent.at(-1).initial,1);
assert.equal(sent.at(-1).pause,5.5);
assert.equal(sent.at(-1).left,24.5);
run(24500);
assert.equal(all.at(-1).t,'rubble.done');
assert.equal(module.stats().sites,0);
a.firedAt=t;
const ground={t:'rubble.break',k:'p-3.3',x:-33,z:37};
for(const bad of [
  {...ground,d:[144]}, {...ground,d:[36]}, {...ground,d:[0,37]}, {...ground,d:[0,72]},
  {...storey,k:'__proto__'}, {...storey,k:'b04'}, {...storey,k:'b99999'},
  {...storey,x:2400}, {...storey,x:Infinity}, {...storey,d:[NaN]},
  {...storey,d:[65*buildings[4][4]]}, {...storey,d:[-1-512*buildings[4][5]]},
  {...storey,d:new Array(321).fill(1)}, {...storey,d:[[]]}, {...storey,d:[1.4]},
  {...fall,f:[0,3,10000,1]}, {...fall,f:[-1,.7,1,0]}, {...fall,f:[1,0,1,'false']},
  {...fall}, {...fall,d:[0]}, {...street,x:1033,z:245,k:'s86.20'}
])module.handle(a,bad);
assert.equal(module.stats().sites,0,'invalid addresses / bounds / missing support damage');
module.handle(a,storey);
const first=all.at(-1);
assert.equal(first.life,180);
assert.equal(module.stats().pieces,5);
assert.equal(module.down(4),false);
assert.equal(module.levels(4),buildings[4][3]);
assert.equal(module.levels(-1),undefined);
module.handle(a,{...fall,f:[8,1.2,1,0]});
assert.equal(module.down(4),false);assert.equal(module.levels(4),8);
module.handle(a,fall);
assert.equal(module.down(4),true);assert.equal(module.levels(4),0);
assert.equal(all.at(-1).life,360);
assert.equal(all.at(-1).s,first.s);
const size=all.length;
b.firedAt=t;
module.handle(b,{...fall,f:[0,2.2,1,0]});
assert.equal(all.length,size,'the first accepted direction prevails');
assert.equal(sent.at(-1).f[1],-2.36);
sent.length=0;
module.resume(b);
assert.deepEqual(sent[0].live,[[storey.k,first.s,3]]);
assert.deepEqual(sent[1].d,storey.d);
assert.equal(sent[2].f[0],8);
assert.equal(sent[3].f[0],0);
run(15600);
module.handle(a,{t:'rubble.break',k:'s-6.2',x:-66,z:25,d:[0]});
assert.equal(module.stats().sites,2,'delayed secondary impact');
run(78000);
assert.equal(module.stats().sites,1);
run(270000);
assert.equal(module.down(4),false);
assert.deepEqual(module.stats(),{sites:0,pieces:0});
module.resume(a);assert.deepEqual(sent.at(-1).live,[]);
a.firedAt=t;
module.handle(a,street);
module.handle(b,event);
assert.notEqual(all.at(-1).s,sign.s);
run(60100);
assert.equal(module.stats().sites,0);
const plot={t:'rubble.lot',k:'l-33.-407',x:-1039.95,z:-13007.3,hit:5119};
a.firedAt=t;a.firedGun='pulse';
module.handle(a,plot);
assert.equal(module.stats().sites,0,'out-of-range lot');
Object.assign(a,{x:-1034,z:-13002});
for(const invalid of [
  {...plot,k:'l-033.-407'},{...plot,k:'l-407.-33'}, {...plot,k:'b4'},
  {...plot,x:-1025},{...plot,z:-13004},{...plot,x:NaN},
  {...plot,hit:5120},{...plot,hit:-1},{...plot,hit:4.5}
])module.handle(a,invalid);
assert.equal(module.stats().sites,0,'bad parcel bounds, address or mark');
a.firedGun='unknown';
module.handle(a,plot);
a.firedGun='pulse';run(2550);
module.handle(a,plot);
assert.equal(module.stats().sites,0,'missing shot');
a.firedAt=t;a.firedPoint={x:-1038.164,y:15.135,z:-13011,shot:t};
module.handle(a,{...plot,cuts:[[17,0,0,0]]});
assert.deepEqual(all.at(-1).cuts,[[1,-51908,757,-650550]],'only the accepted point is broadcast');
module.handle(a,plot);
assert.deepEqual(module.stats(),{sites:1,pieces:1},'one accepted hit per bullet');
assert.equal(all.at(-1).life,180);
assert.equal(all.at(-1).d[0],8192+plot.hit);
for(const k of ['shell','shell','pulse']){
  run(930);a.firedGun=k;a.firedAt=t;module.handle(a,plot)
}
assert.equal(all.at(-1).life,360);
assert.equal(all.at(-1).d[0],18*8192+plot.hit);
assert.deepEqual(module.stats(),{sites:1,pieces:4});
run(1200);a.firedAt=t;module.handle(a,plot);
assert.deepEqual(module.stats(),{sites:1,pieces:4},'collapsed lots cannot stack');
module.join(b);
assert.deepEqual(sent.at(-1).d,[1,9,17,18].map(n=>n*8192+plot.hit));
assert.deepEqual(sent.at(-1).cuts,[[1,-51908,757,-650550]],'no point reuse on later shots');
run(250000);
a.firedAt=t;module.handle(a,{t:'rubble.scare',k:plot.k,s:all.at(-1).s});
assert.equal(all.at(-1).pause,40);
run(111000);assert.equal(module.stats().sites,1);
run(40000);assert.deepEqual(module.stats(),{sites:0,pieces:0});
// Both rooms reach collapse on the same shot. Preserve the face address
// and cumulative score when a late client joins midway through a lot.
for(const modules of [{},{arena:{}}]){
  const frames=[],snapshots=[];
  const match=create({clock:()=>t,modules,players:new Map([[a.id,a]]),
    send(p,m){snapshots.push(m)},broadcast(m){frames.push(m)}});
  for(let i=1;i<=18;i++){
    t+=760;a.firedAt=t;a.firedGun='pulse';match.handle(a,plot);
    const id=frames.at(-1).d[0];
    assert.equal(id%8192,plot.hit);assert.equal(Math.floor(id/8192),i);
    assert.equal(frames.at(-1).life,i===18?360:180);
    if(i===5){
      match.resume(a);
      assert.deepEqual(snapshots.find(f=>f.initial).d,[1,2,3,4,5].map(n=>n*8192+plot.hit))
    }
  }
  assert.equal(match.stats().pieces,18);
  t+=760;a.firedAt=t;match.handle(a,plot);
  assert.equal(match.stats().pieces,18)
}
const q={...a,x:-20,z:38,ride:{id:'car',seat:0},firedAt:t};
const before=all.length;
for(let n=0;n<100;n++)module.handle(q,{...street,d:[n]});
assert.ok(all.length-before>50&&all.length-before<90,'a sustained burst should be capped');
run(1200);
module.handle(q,{...street,d:[200]});
assert.equal(all.at(-1).d[0],200,'budget should recharge');
run(62000);assert.deepEqual(module.stats(),{sites:0,pieces:0});
console.log('PASS rubble service: streamed lots, accepted fire, geometry validation, source checks, throttling, delayed impacts, worker pause, repair, resume, concurrent fall');
