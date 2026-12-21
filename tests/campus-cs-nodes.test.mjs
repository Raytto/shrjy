import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {campusRays} from '../hosting/online/campus-cs-rays.mjs';
import {campusJudges} from '../hosting/online/campus-cs-judges.mjs';
import {campusRound} from '../hosting/online/campus-cs-sim.mjs';
import {campusField} from '../hosting/online/campus-field.mjs';
import campusCS from '../hosting/online/campus-cs.mjs';

const W=campusField(),clone=x=>JSON.parse(JSON.stringify(x));
const code=readFileSync(new URL('../src/gameplay/campus-cs/nodes.js',import.meta.url),'utf8');
const field=()=>[[0,0],[7,0],[9,0],[-3,-27],[-5,-32],[-6,-40],[-7,-45],[-9,-48]];
const frame=()=>({no:1,time:1,list:field().map(([x,z])=>[x,z,0,100,0,2,14,30,0,0,0,0,0,-1,-1,-1,0])});
const shot=(k=2)=>[0,0,0,k,255,0,...Array(W.guns[k].n).fill(15707963)];
function device(clock,send=()=>{},net={}){
 const env={performance:{now:clock},Online:{connected:true,nodeHits:true,send},document:{hidden:false},
  window:{parkOnline:{mesh:net}},C:W,campusRays,round:null};
 const api=runInNewContext(code+';({beginNodes,cacheBoard,judge,peer,visualFrame})',env);
 function receive(m){
  if(m.t==='campus.begin'){
   const r=env.round={idx:m.idx,id:m.id,f:m.frame,received:clock(),actors:Array.from({length:8},()=>({fire:0}))};
   api.beginNodes(r,m);return
  }
  const r=env.round;
  if(!r||m.id!==r.id)return;
  if(m.t==='campus.frame'){
   r.f=m;r.received=clock();api.cacheBoard(r,m)
  }else if(m.t==='campus.rays')api.judge(r,m)
 }
 return {env,api,receive}
}
function lab(n=3){
 let t=10000,checks=0;
 const clock=()=>t,mail=[],decisions=[];
 const members=Array.from({length:n},(_,idx)=>({idx,node:true,p:{id:'p'+idx,slot:[59,30,23,5,8,9,4,3][idx],
  activity:'campus',ws:{bufferedAmount:0}}}));
 const ctx={clock,players:new Map(members.map(s=>[s.p.id,s.p])),send:(p,m)=>mail.push([p.slot,clone(m)])};
 const remote={...W,barrier(...args){checks++;return W.barrier(...args)}};
 const court=campusJudges(ctx,'solo',members,remote);
 const cache=court.remember(frame());
 const devices=members.map(s=>{
  const dev=device(clock,m=>court.receive(s,m.d));
  dev.receive({t:'campus.begin',id:'solo',idx:s.idx,node:1,slots:members.map(m=>m.p.slot),frame:clone(cache)});
  return dev
 });
 function fire(job=shot(),coords=field()){
  return court.submit(job,coords,v=>decisions.push([job[0],v]))
 }
 function tick(dt=0){t+=dt;court.tick()}
 function answer(){for(const [slot,m] of mail.splice(0))devices[members.findIndex(s=>s.p.slot===slot)].receive(m)}
 return {members,cache,devices,mail,fire,tick,answer,court,decisions,checks:()=>checks}
}
test('CS seats resolve cached absolute frames, moving targets, walls, elevation, pellets and gloves',()=>{
 const f=field(),r=shot();
 assert.equal(campusRays(W,f,r),2);
 f[1]=[70,0];assert.equal(campusRays(W,f,r),3);
 f[2]=[-3,0];assert.equal(campusRays(W,f,r),0,'east building occludes player');
 f[1]=[2,0];r[5]=870000;assert.equal(campusRays(W,f,r),0);
 assert.equal(campusRays(W,f,shot(0)),2);
 assert.equal(campusRays(W,f,shot(3)),0x222222);
 const m=lab(2),p=field();p[1]=[7,.95];p[0]=[-.14,.02];
 assert.ok(m.fire(shot(),p));m.tick();assert.equal(m.mail.length,2);
 const task=m.mail[0][1].d[0];assert.equal(task.length,9,'only the two moved seats added drift');
 assert.equal(campusRays(W,m.cache.list,task),3);
 m.answer();m.tick();assert.deepEqual(m.decisions,[[1,3]]);assert.equal(m.checks(),0)
});
test('a lone participant handles NPCs without routine retracing, missing frames fall back and muted voters recover',()=>{
 const m=lab(1),r=shot();r[2]=1;r[6]=-15707963;
 assert.ok(m.fire(r));m.tick();m.answer();m.tick();assert.deepEqual(m.decisions,[[1,1]]);
 assert.equal(m.checks(),0);
 m.devices[0].env.round.nodes.frames.clear();m.fire();m.tick();m.answer();m.tick(290);
 assert.equal(m.checks(),1);assert.deepEqual(m.decisions[1],[2,2]);
 assert.ok(!m.fire(),'unresponsive node does not stall later shots');
 m.tick(1500);m.devices[0].receive({t:'campus.frame',id:'solo',...m.court.remember(frame())});
 assert.ok(m.fire());m.tick();m.answer();m.tick();assert.deepEqual(m.decisions[2],[3,2]);assert.equal(m.checks(),1)
});
test('only assigned, currently present participants can vote, duplicates and late votes cannot change firing order',()=>{
 const m=lab(3),[a,b,c]=m.members;
 m.fire();m.fire();m.tick();
 const first=m.mail.filter(([,m])=>m.d.some(row=>row[0]===1)).map(([s])=>s);
 assert.deepEqual(first,[59,30]);
 m.court.receive(c,[[1,3],[2,2]]);m.court.receive(a,[[1,1],[1,1.5],[1,9],[2,2],[2,3],[1,8,900]]);
 m.tick();assert.deepEqual(m.decisions,[]);
 m.court.receive(b,[[1,2],[1,3]]);m.tick();assert.deepEqual(m.decisions,[]);
 m.court.receive(a,[[1,2]]);m.tick();assert.deepEqual(m.decisions,[[1,2],[2,2]]);
 m.court.receive(b,[[1,0]]);m.tick(1000);assert.equal(m.decisions.length,2);assert.equal(m.checks(),0);
 m.fire();m.tick();a.p.ws=null;b.p.disconnected=1;m.tick(30);
 m.court.receive(a,[[3,3]]);m.court.receive(b,[[3,0]]);m.court.receive(c,[[3,2]]);m.tick();
 assert.deepEqual(m.decisions.at(-1),[3,2]);assert.equal(m.checks(),0)
});
test('disagreements first elect another seat, exhausted or unreachable judges recover on frozen geometry',()=>{
 const m=lab(3),[a,b,c]=m.members;
 m.fire();m.tick();m.mail.length=0;
 m.court.receive(a,[[1,2]]);m.court.receive(b,[[1,0]]);m.tick();
 assert.deepEqual(m.mail.map(([i])=>i),[c.p.slot]);m.answer();m.tick();
 assert.deepEqual(m.decisions,[[1,2]]);assert.equal(m.checks(),0);
 m.fire();m.tick();m.court.receive(a,[[2,2]]);m.court.receive(c,[[2,0]]);m.tick();
 m.court.receive(b,[[2,3]]);m.tick();assert.equal(m.checks(),1);assert.deepEqual(m.decisions[1],[2,2]);
 for(const s of m.members)s.node=false;
 assert.ok(!m.fire(),'an all-legacy lobby takes the original immediate path')
});
test('room owns ammunition, armour, eliminations and expiry even during node decisions',()=>{
 const m=lab(1),sim=campusRound(Array(8).fill('player'),743,m.court);
 for(let i=0;i<16;i++)sim.tick(.25);
 for(const [i,[x,z]] of field().entries())Object.assign(sim.heroes[i],{x,z});
 const [a,b]=sim.heroes;Object.assign(a,{gun:2,ammo:2});Object.assign(b,{armour:75});
 sim.input(0,{seq:1,u:0,v:0,a:Math.PI/2,pitch:0,fire:true,power:9000});
 sim.tick(.06);m.tick();assert.equal(a.ammo,1);assert.equal(b.hp,100);
 b.x=70;m.answer();m.tick();assert.equal(b.hp,92);assert.equal(b.armour,60);
 assert.equal(a.hits,1);assert.equal(a.kills,0);assert.equal(m.checks(),0);
 b.x=7;b.hp=10;b.armour=0;sim.tick(.2);m.tick();m.answer();m.tick();
 assert.equal(a.ammo,0);assert.equal(a.kills,1);assert.equal(sim.left,7);
 assert.equal(sim.ranked[0].cause,'hit');assert.equal(sim.ranked[0].idx,1);
 m.court.receive(m.members[0],[[2,2]]);m.tick();assert.equal(a.kills,1)
});
test('70 ms peer previews are isolated by match and slot, expire, recover, and never replace official data',()=>{
 let now=32000,reliable=true,ticks=0;
 const packets=[],clock=()=>now;
 const mesh={active:true,tick(){ticks++},send(slot,msg){packets.push({slot,msg,ok:reliable});return reliable}};
 const d=device(clock,()=>{},mesh),slots=[59,30,-1];
 d.receive({t:'campus.begin',id:'m',idx:0,node:1,slots,frame:frame()});
 const r=d.env.round;Object.assign(r,{seq:1,x:0,z:0,a:1.57,firing:true});
 const paint=()=>d.api.visualFrame(r,now);
 for(let i=0;i<8;i++)paint();
 now+=70;r.seq++;paint();
 assert.deepEqual(packets.map(p=>p.slot),[30,30]);assert.equal(ticks,9);
 const row=[6,'m',0,1,2,7.4,0,1.1,1];
 d.api.peer(59,row);d.api.peer(30,[6,'old',...row.slice(2)]);d.api.peer(30,[...row,1]);
 d.api.peer(30,[6,'m',0,1,2,70,0,0,1]);d.api.peer(30,[6,'m',0,2,2,7,0,0,1]);
 assert.equal(paint(),r.f);
 d.api.peer(30,row);assert.equal(paint().list[1][0],7.4);assert.equal(r.f.list[1][0],7);
 assert.equal(r.nodes.frames.get(1)[1][0],7);assert.ok(r.actors[1].fire);
 d.api.peer(30,[6,'m',0,1,1,8,0,1,0]);assert.equal(paint().list[1][0],7.4);
 reliable=false;now+=190;r.seq++;assert.equal(paint(),r.f);
 assert.equal(packets.at(-1).ok,false);
 const next=frame();next.no=2;next.list[1][16]=5;
 d.receive({t:'campus.frame',id:'m',...next});d.api.peer(30,row);assert.equal(paint(),r.f);
 reliable=true;now+=70;r.seq++;d.api.peer(30,[6,'m',0,1,6,7.2,0,1,0]);
 assert.equal(paint().list[1][0],7.2);assert.equal(packets.at(-1).ok,true);
 mesh.active=false;assert.equal(paint(),r.f);
});
test('only a matching assigned witness can confirm a local reticle, never a damage packet',()=>{
 let t=9000;
 const sent=[],chan={active:true,send:(slot,row)=>sent.push({slot,row})},players=[59,30,1];
 const v=players.map((slot,idx)=>{
  const d=device(()=>t,()=>{},chan);
  d.receive({t:'campus.begin',id:'match',idx,node:1,slots:players,frame:frame()});
  return d
 });
 const job=shot();job[0]=job[1]=1;job[4]|=3<<8;
 for(const d of v)d.receive({t:'campus.rays',id:'match',d:[job]});
 assert.equal(sent.length,1);assert.equal(sent[0].slot,59);
 const {env,api}=v[0],origin=JSON.stringify(env.round.f);
 api.peer(1,[6,'match',1,2,1,2]);api.peer(30,[6,'match',1,1,1,3]);
 assert.ok(!env.round.hit);api.peer(30,sent[0].row);assert.ok(env.round.hit>0);
 env.round.hit=0;api.peer(30,sent[0].row);assert.equal(env.round.hit,0);
 assert.equal(JSON.stringify(env.round.f),origin)
});
test('real solo CS menu, seven NPCs, first-person votes, one settlement and mixed legacy room',()=>{
 for(const count of [1,2]){
  let now=1800000000000,active,ai=0,human=0,paid=0,awards=0,seen=0,session;
  const clock=()=>now,players=new Map(),box=[],results=[];
  const ctx={players,clock,save(){},notice(){},modules:{},teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a})},
   pay(p,n){paid++;p.cash-=n;return true},earn(p,n){awards++;p.cash+=n;return true},
   send(p,raw){const m=typeof raw==='string'?JSON.parse(raw):clone(raw);box.push([p,m])}};
  active=campusCS(ctx);
  const people=[];
  for(let i=0;i<count;i++){
   const p={id:'p'+i,slot:i?30:59,started:true,name:'m'+i,hp:80,cash:550,nodeHits:!i,
    x:-536,z:-997,y:0,a:1,data:{field:{ammo:7}},ws:{bufferedAmount:0}};
   people.push(p);players.set(p.id,p);active.join(p);
   active.handle(p,{t:'campus.info'});
   const ticket=box.at(-1)[1].ticket;
   active.handle(p,{t:'campus.join',ticket,node:1})
  }
  const me=people[0],dev=device(clock,m=>{seen+=m.d.length;active.handle(me,clone(m))});
  function read(){
   while(box.length){
    const [p,m]=box.shift();
    if(m.t==='campus.result')results.push([p,m]);
    if(p!==me){assert.notEqual(m.t,'campus.rays');if(m.t==='campus.begin')assert.ok(!m.node);continue}
    if(m.t==='campus.begin'){
     session=m.id;assert.equal(m.node,1);assert.equal(m.players.filter(e=>e[1]).length,8-count);
     if(count===2)assert.equal(m.slots[1],-1)
    }
    if(m.t==='campus.rays'){
     for(const job of m.d){if(job[2]>=count)ai++;else human++}
     if(count===2)active.handle(people[1],{t:'campus.votes',id:m.id,d:m.d.map(r=>[r[0],0])})
    }
    dev.receive(m)
   }
  }
  function step(times){for(let i=0;i<times;i++){now+=70;active.tick(.07);read()}}
  now+=21100;active.tick(.05);read();assert.equal(paid,count);
  step(52);active.handle(me,{t:'campus.action',id:session,op:'pick'});step(4);
  assert.ok(dev.env.round.f.list[0][5]);
  active.handle(me,{t:'campus.input',id:session,a:0,pitch:0,u:0,v:0,seq:1,fire:true});
  step(10);assert.ok(human>0);
  step(2350);assert.ok(ai>0);assert.equal(seen,ai+human);
  assert.equal(results.length,count);assert.ok(awards<=count);
  for(const [person,result] of results){
   assert.equal(person.cash,450+result.award);assert.equal(person.hp,80);
   assert.equal(person.data.field.ammo,7);assert.ok(!person.activity&&!person.data.campusEntry)
  }
  active.handle(me,{t:'campus.votes',id:session,d:[[1,2]]});active.handle(me,{t:'campus.leave',id:session});
  step(10);assert.equal(results.length,count)
 }
});
test('all eight devices share live fire, using two voters per shot and independent, cached frame samples',()=>{
 let now=20000,messages=0,bytes=0,largest=0;
 const W8=campusField(),slots=[59,0,1,30,50,44,32,11],stores=[];
 const ballots=new Map(),team=slots.map((slot,idx)=>({idx,node:true,p:{slot,id:'user-'+idx,ws:{},activity:'campus'}}));
 const ctx={clock:()=>now,players:new Map(team.map(s=>[s.p.id,s.p])),send(p,m){
   const s=team.findIndex(r=>r.p===p);
   assert.ok(s>=0);
   messages++;bytes+=Buffer.byteLength(JSON.stringify(m));largest=Math.max(largest,m.d.length);
   for(const job of m.d){
    if(!ballots.has(job[0]))ballots.set(job[0],new Set());
    const voters=ballots.get(job[0]);assert.ok(!voters.has(s));voters.add(s)
   }
   stores[s].receive(clone(m))
 }};
 let recovered=0;
 const court=campusJudges(ctx,'eight',team,{...W8,barrier(...a){recovered++;return W8.barrier(...a)}});
 const sim=campusRound(team.map(s=>s.p.id),4819,court);
 const before=court.remember(sim.frame());
 for(const s of team){
  const dev=device(ctx.clock,m=>court.receive(s,m.d));
  dev.receive({t:'campus.begin',id:'eight',idx:s.idx,node:1,slots,frame:clone(before)});
  stores.push(dev)
 }
 function step(){
  now+=70;court.tick();sim.tick(.07);court.tick();
  const m=court.remember(sim.frame());
  for(const dev of stores)dev.receive({t:'campus.frame',id:'eight',...m})
 }
 for(let i=0;i<52;i++)step();
 for(const s of team)assert.ok(sim.act(s.idx,'pick'));
 const votesPerPlayer=team.map(()=>0);
 for(let i=0;i<105;i++){
  for(const s of team)sim.input(s.idx,{seq:i,u:0,v:0,a:.05,pitch:.89,fire:true});
  step()
 }
 court.tick();
 for(const voters of ballots.values()){
  assert.equal(voters.size,2);for(const s of voters)votesPerPlayer[s]++
 }
 assert.ok(votesPerPlayer.every(n=>n>20));assert.equal(recovered,0);
 assert.equal(ballots.size,sim.heroes.reduce((n,h)=>n+h.firing,0));
 assert.ok(messages>0&&bytes/ballots.size<300&&largest<=8);
 assert.ok(sim.heroes.every(h=>h.hp===100&&h.firing>0&&h.ammo+h.stock+h.firing===W8.guns[h.gun].size+W8.guns[h.gun].reserve));
 console.log('CS eight nodes',JSON.stringify({shots:ballots.size,votesPerPlayer,bytes,messages,largest,recovered}))
});
