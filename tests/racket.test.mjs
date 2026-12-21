import test from 'node:test';
import assert from 'node:assert/strict';
import {racketRules} from '../hosting/online/racket-rules.mjs';
import racket from '../hosting/online/racket.mjs';
const r=racketRules();
function advance(s,sec){for(let t=0;t<sec-1e-7;t+=.5)r.tick(s,Math.min(.5,sec-t))}
function drive(s,who){
  s.phase='live';s.b={last:who,serve:false,bounces:1,x:.37,z:-who*.96,y:r.dims(s).floor+.021,vx:0,vy:-2,vz:-who*2};
  r.tick(s,.02)
}
function wait(s,phase,seconds=5){
  for(let i=0;i<seconds*120&&s.phase!==phase;i++)r.tick(s,1/120);
  assert.equal(s.phase,phase)
}
test('tennis uses 0/15/30/40, deuce, advantage, games, alternating server and 2-game draw',()=>{
  const s=r.create(false,2,false);
  assert.deepEqual(r.points(s),[0,0]);
  for(const point of [15,30,40]){
    drive(s,1);drive(s,-1);assert.deepEqual(r.points(s),[point,point])
  }
  drive(s,-1);assert.deepEqual(r.points(s),[40,'AD']);
  drive(s,1);assert.deepEqual(r.points(s),[40,40]);
  drive(s,1);assert.deepEqual(r.points(s),['AD',40]);
  drive(s,1);assert.equal(s.phase,'game');assert.deepEqual(s.games,[1,0]);
  wait(s,'ready');assert.equal(s.serve,-1);assert.equal(s.round,2);
  for(let j=0;j<4;j++)drive(s,-1);
  assert.equal(s.phase,'over');assert.equal(s.result,0);assert.deepEqual(s.games,[1,1]);
  assert.equal(r.swing(s,s.p[0]),false)
});
test('first fault retries same diagonal, second fault scores once and switches diagonal',()=>{
  const s=r.create(false,1,false);
  for(const i of [0,1]){
    assert.ok(r.swing(s,s.p[0],1,1));wait(s,'point');
    assert.equal(s.reason,i?'double':'fault');assert.equal(s.fault,1-i);
    assert.deepEqual(s.score,[0,i]);wait(s,'ready');assert.equal(s.diag,i?-1:1)
  }
});
test('table tennis serves alternate in pairs, then singly at 10 all; win by two and play all games',()=>{
  const s=r.create(true,3,false);
  for(let i=1;i<=20;i++){
    drive(s,i%2?1:-1);assert.equal(s.serve,Math.floor(i/2)%2?-1:1)
  }
  drive(s,1);assert.equal(s.serve,-1);assert.equal(s.phase,'point');
  drive(s,-1);assert.equal(s.serve,1);drive(s,1);drive(s,1);
  assert.equal(s.phase,'game');assert.deepEqual(s.score,[13,11]);wait(s,'ready');assert.equal(s.serve,-1);
  for(let i=0;i<11;i++)drive(s,1);
  assert.equal(s.phase,'game');wait(s,'ready');assert.equal(s.round,3);assert.equal(s.serve,1);
  for(let i=0;i<11;i++)drive(s,-1);
  assert.equal(s.phase,'over');assert.deepEqual(s.games,[2,1]);assert.equal(s.result,1)
});
test('ping toss rises over 16cm, lands on each half and is not returned unless someone swings',()=>{
  const s=r.create(true,1,false),p=s.p[0];
  assert.equal(r.swing(s,s.p[1]),false);assert.ok(r.swing(s,p));
  const a=r.toss(s,p);advance(s,.191);const b=r.toss(s,p);
  assert.ok(b.y-a.y>.16&&a.x===b.x&&a.z===b.z&&a.z>1.37);
  wait(s,'live');advance(s,.22);assert.ok(s.b.own&&s.b.z>0&&s.b.vy>0);
  advance(s,.417);assert.ok(s.b.bounces===1&&s.b.z<0&&s.b.vy>0);
  wait(s,'point');assert.equal(s.reason,'miss');assert.deepEqual(s.score,[1,0])
});
test('tape let, no volley on service, rally net and missed shots use the physical bounce',()=>{
  for(const table of [false,true]){
    const d=r.dims({table}),s=r.create(table,1,false);
    s.phase='live';s.b={serve:true,tape:true,last:1,own:true,bounces:0,x:-.25,y:d.floor+d.r+.002,z:-.89,vx:0,vy:-1,vz:-2};
    r.tick(s,.01);assert.equal(s.reason,'let');assert.deepEqual(s.score,[0,0]);
    s.phase='live';s.b={serve:false,last:1,bounces:0,x:0,y:d.net-.04,z:.007,vx:0,vy:0,vz:-4};
    r.tick(s,.01);assert.equal(s.reason,'net');assert.deepEqual(s.score,[0,1]);
    s.phase='live';s.b={serve:true,last:-1,bounces:0,x:.12,y:1,z:d.z-d.wind*4,vx:0,vy:0,vz:4};
    s.p[0].x=0;assert.ok(r.swing(s,s.p[0]));
    advance(s,.22);assert.equal(s.reason,'volley')
  }
});
function incoming(table,x,style=[.1,1],early=0){
  const s=r.create(table,1,false),d=r.dims(s),p=s.p[0];p.x=0;
  s.phase='live';s.b={last:-1,serve:false,bounces:1,x,z:d.z-(d.wind+early)*4,y:1.14,vx:0,vy:0,vz:4};s.hits=2;
  const q=r.cue(s,p);assert.ok(r.swing(s,p,...style));advance(s,d.wind+.011);return {s,q,p}
}
test('right-hand forehand and backhand can both return a ball; outside reach / early swipe miss',()=>{
  for(const table of [true,false]){
    const d=r.dims({table});
    for(const side of [-1,1]){
      const {p,s,q}=incoming(table,d.reach*.62*side);
      assert.equal(q.fore,side===1);assert.equal(p.fore,q.fore);assert.equal(p.hand,side);
      assert.equal(s.hits,3);assert.equal(s.b.last,1);assert.ok(s.b.vz<0)
    }
    const far=incoming(table,d.reach+d.rx+.2);assert.equal(far.q.reachable,false);assert.equal(far.s.hits,2);
    const early=incoming(table,.23,[0,1],.35);advance(early.s,.42);assert.equal(early.s.hits,2);
    const down=incoming(table,.23,[0,-1]);wait(down.s,'point');assert.equal(down.s.last,-1)
  }
});
test('a faster incident ball transfers more normal speed at the same centre stroke',()=>{
  for(const table of [true,false]){
    const d=r.dims({table}),speed=table?5.17:13.42;
    function rebound(vz){
      const s=r.create(table,1,false),p=s.p[0];p.x=0;
      s.phase='live';s.b={last:-1,serve:false,bounces:1,x:.24,z:d.z-d.wind*vz,y:1.14,vx:0,vy:0,vz};
      assert.ok(r.swing(s,p));advance(s,d.wind+.007);assert.equal(s.b.last,1);
      return -s.b.vz
    }
    assert.ok(rebound(speed+.9)>rebound(speed-.9))
  }
});
test('rallies accelerate and frame partition does not affect the trajectory',()=>{
  for(const table of [true,false]){
    const one=incoming(table,.38).s,fast=r.create(table,1,false),d=r.dims(fast);
    fast.phase='live';fast.hits=18;fast.p[0].x=0;
    fast.b={last:-1,bounces:1,x:.38,z:d.z-d.wind*4,y:1.14,vx:0,vy:0,vz:4};
    r.swing(fast,fast.p[0],.1,1);advance(fast,d.wind+.011);assert.ok(Math.abs(fast.b.vz)>Math.abs(one.b.vz));
    const other=structuredClone(one);
    advance(one,.45);for(let i=0;i<27;i++)r.tick(other,1/60);
    assert.deepEqual(one.b,other.b)
  }
});
function mock(){
  const players=new Map(),messages=[],modules={};let time=50;
  const send=(p,m)=>messages.push([p.id,typeof m==='string'?JSON.parse(m):structuredClone(m)]);
  const add=(id,c=9)=>{
    const {x,z}=r.sites[c],p={id,x,y:0,z:z+2,shift:0,started:1,hp:20,name:'街坊'+id};
    players.set(id,p);return p
  };
  const server=modules.racket=racket({players,send,modules,clock:()=>time});
  const emit=(p,t,args={})=>server.handle(p,{t:'racket.'+t,c:9,...args});
  const tick=()=>server.tick(.05,time+=50);
  return {add,server,emit,tick,modules,last:id=>messages.filter(x=>x[0]===id).at(-1)?.[1]}
}
test('room validates proximity, immutable match length, admission race and old key, disconnection and beach exclusion',()=>{
 const {add,server,emit,tick,modules,last}=mock(),a=add(1),b=add(2),c=add(3),far=add(4,10);
 emit(far,'wait',{n:1});assert.equal(last(4).why,'near');
 modules.beach={playing:p=>p===a};emit(a,'wait',{n:1});assert.ok(!server.playing(a));delete modules.beach;
 emit(a,'wait',{n:9});assert.equal(last(1).mode,'open');
 emit(a,'wait',{n:2});const key=last(1).key;assert.equal(last(1).t,'racket.waiting');
 emit(b,'watch');assert.equal(last(2).mode,'join');
 emit(b,'join',{key:key+1});assert.ok(!server.playing(b));
 emit(b,'join',{key,n:3});assert.equal(last(2).i,1);assert.equal(last(2).s.n,2);
 emit(c,'join',{key});assert.ok(!server.playing(c));assert.equal(last(3).mode,'full');
 emit(a,'move',{key,x:-1e9});emit(a,'swing',{key,x:2,y:0});tick();
 assert.equal(last(1).s.phase,'ready');assert.equal(last(1).s.p[0].dir,0);
 emit(a,'swing',{key,x:0,y:1});tick();assert.equal(last(2).s.phase,'toss');
 server.disconnect(b);assert.equal(last(1).why,'lost');assert.ok(!server.playing(a)&&!server.playing(b));
 emit(a,'solo',{n:1});assert.ok(last(1).s.cpu);const current=last(1).key;
 emit(a,'leave',{key});assert.ok(server.playing(a));emit(a,'leave',{key:current});assert.ok(!server.playing(a));
 emit(c,'wait',{n:1});c.shift++;tick();assert.equal(last(3).why,'near');assert.ok(!server.playing(c))
});
