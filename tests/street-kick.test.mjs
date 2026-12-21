// Physics and actual room module. Input and clock are controlled, no public room.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import streetKick from '../hosting/online/street-kick.mjs';
const source=f=>readFileSync(new URL('../src/gameplay/'+f+'.js',import.meta.url),'utf8');
const K=runInNewContext(source('kick-motion')+';KickMotion');
const empty={floor:()=>0,blocked:()=>false};
const fresh=(ball=true,fill=0)=>({x:0,z:0,y:ball?.151:.064,fill,ball,age:0});
function drive(ball,fill,vx,vz,pitch,world=empty,hz=60){
 const b=fresh(ball,fill);
 K.shoot(b,0,pitch,vx,vz,0,0);
 let height=0;
 for(let i=0;i<18*hz&&!b.rest;i++){
   K.step(b,1/hz,world);height=Math.max(b.y,height);
   assert.ok(b.y>=K.radius(b)-1e-6)
 }
 return {...b,height,dist:Math.hypot(b.x,b.z)}
}
test('ball and can follow the view, forward run has more force than strafe or backing up',()=>{
 for(const ball of [true,false]){
   const a=drive(ball,1,0,-6,.05),b=drive(ball,1,6,0,.05),c=drive(ball,1,0,6,.05);
   assert.ok(a.dist>b.dist&&b.dist>c.dist&&a.height>b.height&&a.height>1);
   for(const row of [a,b,c])assert.ok(row.x===0&&row.z<0&&row.rest);
   const side=fresh(ball);K.shoot(side,Math.PI/2,0,-6,0,.7,0);
   assert.ok(side.vx>0&&side.vz>0);
   const low=drive(ball,0,0,0,-.9);
   assert.ok(low.height<.153)
 }
});
test('can rolling resistance, crushed can, high speed thin rails and bounce',()=>{
 const rolls=[0,1,2,3,4].map(fill=>drive(false,fill,0,0,-.74));
 assert.ok(rolls.every((v,i)=>v.rest&&(!i||v.dist<rolls[i-1].dist)));
 const tin={...fresh(false),flat:true,y:.022};K.shoot(tin,0,-.8,0,0,0,0);
 for(let i=0;i<420&&!tin.rest;i++)K.step(tin,1/60,empty);
 assert.ok(tin.rest&&tin.y===.022&&-tin.z<rolls[4].dist);
 for(const hz of [24,30,60,120]){
   const bounced=drive(true,0,0,-6,0,{floor:()=>0,blocked:(x,y,z,r)=>Math.abs(z+2.08)<r+.012},hz);
   assert.ok(bounced.rest&&bounced.z>1&&bounced.bounces>=1);
 }
});
test('one volley can change direction in the air, return comes back with bounded error',()=>{
 for(const ball of [true,false]){
   const b=fresh(ball,1);
   K.shoot(b,0,.18,0,-5,0,0);
   for(let i=0;i<5;i++)K.step(b,1/60,empty);
   const y=b.y;
   K.shoot(b,Math.PI,0,0,0,0,0);
   assert.equal(b.y,y);assert.ok(y>.28&&b.vz>0);
   const copy=K.unpack({},K.pack(b));assert.ok(Math.abs(copy.y-b.y)<.001);
   for(const err of [-.85,0,.85]){
     const a=fresh(ball,2);a.z=-7;
     K.pass(a,0,0,err,.15);
     let dist=Infinity;
     for(let f=0;f<115;f++){
       K.step(a,1/60,empty);
       if(a.y<1.23)dist=Math.min(dist,Math.hypot(a.x,a.z))
     }
     assert.ok(dist<1.27);assert.equal(Math.sign(a.x),Math.sign(err))
   }
 }
});
function room(){
 const players=new Map(),sent=[];
 let now=1000;
 const ctx={players,clock:()=>now,send:(p,m)=>sent.push([p.id,structuredClone(m)])};
 const svc=streetKick(ctx);
 const add=(id,x=0)=>{
   const p={id,x,y:0,z:0,hp:80,started:true};players.set(id,p);return p
 };
 const a=add('a'),b=add('b',.52),far=add('z',880);
 const emit=(p,t,v={})=>svc.handle(p,{id:'park/1/2',rev:0,body:[0,.151,0,0,3,8,0,0,0,0,0],fill:0,t:'kick.'+t,...v});
 const tick=ms=>{now+=ms;svc.tick()};
 return {a,b,far,sent,emit,tick,players}
}
test('room passes a volley to the new foot and discards stale owners, remote observers resync',()=>{
 const {a,b,far,sent,emit,tick}=room();
 emit(a,'hit');assert.deepEqual(sent.map(([id,m])=>[id,m.rev,m.owner]),[['a',1,'a'],['b',1,'a']]);
 tick(125);emit(a,'frame',{rev:1,body:[0,.49,1,0,2,8,.2,0,0,0,0]});
 assert.equal(sent.at(-1)[1].body[2],1);
 emit(b,'hit',{rev:1,body:[0,.49,1,0,3,-8,0,0,3.14,0,0]});
 assert.equal(sent.at(-1)[1].owner,'b');assert.equal(sent.at(-1)[1].rev,2);
 const n=sent.length;tick(146);emit(a,'frame',{rev:1});emit(a,'release',{rev:1});
 assert.equal(sent.length,n);
 emit(b,'frame',{rev:2,body:[0,.151,0,0,0,0,0,0,0,0,1]});
 far.x=.25;emit(far,'watch');
 assert.equal(sent.at(-1)[1].rows[0].owner,'b');
 tick(151000);assert.equal(sent.at(-1)[1].t,'kick.clear')
});
test('room limits range, speed, seats, count and replay without any economy actions',()=>{
 const {a,b,far,sent,emit,tick}=room();
 const id='city/curb-side--5182',canBody=[0,.064,.6,0,1,-7,0,0,0,0,0];
 emit(far,'hit',{id,body:canBody,fill:3});
 assert.equal(sent.at(-1)[1].t,'kick.clear');
 emit(a,'hit',{id,body:canBody,fill:3});
 assert.equal(sent.at(-1)[1].fill,3);
 tick(125);const n=sent.length;
 for(const prop of [{id:'injected'},{body:[1]},{body:[0,0,0,66,0,0,0,0,0,0,0]},{body:[NaN,0,0,0,0,0,0,0,0,0,1]}])emit(a,'hit',prop);
 for(const prop of ['ride','activity','transit','disconnected']){
   b[prop]=true;emit(b,'hit');delete b[prop]
 }
 assert.equal(sent.length,n);
 emit(b,'hit',{id,body:canBody,fill:4,rev:1});
 assert.equal(sent.at(-1)[1].fill,3);
 tick(2400);assert.equal(sent.at(-1)[1].t,'kick.clear')
});
function avatar(id,z=1,a=0){
 const p={id,x:0,y:0,z,a,p:-.5,ground:true,speed:0,started:true,hp:2};
 const math=Object.create(Math);math.random=()=>.5;
 const env={
   guard:{slot:4},tool:3,sim:10,game:null,player:p,paused:false,director:false,gate:'',hudPause:false,
   CampusCS:{active:()=>false},viewer:false,vehicle:null,fieldPlay:[],crowd:[],fireKey:false,handFire:false,cool:0,
   Subway:{active:()=>false},OrbTeam:{held:()=>false},Online:{me:p,connected:true},
   CityLife:{npcs:{each(){},canKick:n=>!!n.courier,react:(n,kind)=>kind==='ball'}},
   CDPlaces:{marks:[]},CDRoads:{nearest:()=>({d:0,s:{half:8}})},StreetImpacts:{propAt(){}},
   boardingTarget:()=>null,boardingVerb:()=>'',stationClear:()=>true,FlipSites:{street:()=>true,aimed:()=>false,originals:()=>[],nearby:()=>[]},
   floorAt:()=>0,overWater:()=>false,obAt:()=>false,blip:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
   tone(){},sfx(){},damp:(a,b)=>b,mix:(a,b,t)=>a+(b-a)*t,clamp:(x,min=0,max=1)=>Math.max(min,Math.min(max,x)),
   Math:math,performance:{now:()=>env.sim*1000}
 };
 for(const k of ['sin','cos','floor','hypot','min','max','abs','round','atan2'])env[k]=Math[k];
 const svc=runInNewContext(source('kick-motion')+source('street-kick')+';kicks',env);
 const act=(h=1/24)=>{env.sim+=h;svc.tick(h)};
 svc.ball('park/0/0',0,0,0);
 return {env,svc,p,act}
}
test('Wenmiao has five reachable football starts, separate from lessons, traffic and drink items',()=>{
 const {env,svc,p,act}=avatar(1),c=Math.cos(.603),s=Math.sin(.603);
 const site={x:-1644,z:-12325,c,t:s,avenue:69,school:{track:[72.5,13.7,24.56,36.24]}};
 env.CDPlaces.sites=[site];
 const move=(x,z)=>Object.assign(p,{x:site.x+x*c-z*s,z:site.z+z*c+x*s,y:0});
 move(72.5,13.7);act();
 const starts=[...svc.loose.values()].filter(q=>q.id.startsWith('pitch/69/'));
 assert.equal(starts.length,5);
 for(const q of starts){
   assert.ok(q.y>=.3&&q.y<.33&&q.ball&&!q.flat&&q.rest);
   assert.ok(starts.every(b=>b===q||Math.hypot(q.x-b.x,q.z-b.z)>11));
   Object.assign(p,{x:q.x,z:q.z+1.29,a:0,y:0});
   assert.equal(svc.near()?.id,q.id);
   assert.ok(svc.kick());assert.equal(svc.states.get(q.id).ball,true);
   act(.32)
 }
 assert.equal(svc.states.size,5);
 svc.reset();act();assert.ok(svc.loose.has('pitch/69/0'));
 move(400,200);act();assert.equal(svc.loose.size,0);
});
test('F stays with the vehicle unless pointed at the ball, and left attack requires fists',()=>{
 const {env,svc}=avatar(1);
 env.boardingVerb=()=>'驾驶';
 assert.equal(svc.kick(),false);
 env.FlipSites.aimed=()=>true;
 env.guard.slot=0;assert.equal(svc.kick('fist'),false);
 env.guard.slot=4;env.vehicle={};assert.equal(svc.kick(),false);
 env.vehicle=null;env.gate='phone';assert.equal(svc.kick(),false);
 env.gate='';assert.equal(svc.kick('fist'),true);
 assert.equal(svc.states.size,1);assert.equal(env.fireKey,false)
});
test('aimed picnic kicks leave cans on tall tables alone and ordinary steps never crush a loose can',()=>{
 for(const kind of ['picnic','loose','shelf','tiles']){
   const {env,svc,p,act}=avatar(1);p.x=9;
   const can={id:'city/table-465',type:'can',base:0,x:p.x,y:.13,z:0,loose:kind==='loose',o:{[kind]:true}};
   env.FlipSites.originals=env.FlipSites.nearby=()=>[can];env.FlipSites.fill=()=>3;
   if(kind==='shelf'||kind==='tiles'){
     env.FlipSites.aimed=()=>true;
     assert.equal(svc.near(),null);continue
   }
   assert.equal(svc.near(),can);
   if(kind==='picnic'){
     assert.equal(svc.kick(),true);
     const b=svc.states.get(can.id);assert.ok(b.vz<0&&!b.flat&&b.fill===3);continue
   }
   p.speed=2;p.z=.32;act();p.z=.23;act();
   const b=svc.states.get(can.id);
   assert.ok(b&&!b.flat&&b.vz<0&&b.fill===3)
 }
});
test('24Hz front-foot interception is swept and does not trigger behind a waiting rider',()=>{
 for(const facing of [0,Math.PI]){
   const {env,svc,act}=avatar(1);
   const rider={x:0,z:-4.71,y:0,a:facing,courier:true};
   env.crowd.push(rider);
   assert.equal(svc.kick(),true);
   for(let i=0;i<9;i++)act();
   const b=svc.states.get('park/0/0');
   assert.equal(!!b.returns,facing===0);
   assert.equal(b.vz>0,facing===0)
 }
});
test('two standard motion clients and the room exchange a ball in both directions',()=>{
 const clients=[avatar(1),avatar(2,-7,Math.PI)];
 const players=new Map(clients.map(c=>[c.p.id,c.p])),starts=[];
 const server=streetKick({players,clock:()=>clients[0].env.sim*1000,send(p,m){
   if(p.id===1&&m.t==='kick.start')starts.push(m);
   clients[p.id-1].svc.receive(structuredClone(m))
 }});
 for(const c of clients){
   c.env.Online.active=true;c.env.Online.send=m=>{server.handle(c.p,structuredClone(m));return true}
 }
 assert.ok(clients[0].svc.kick());
 for(let f=0;f<72;f++){
   for(const c of clients)c.act(1/60);
   server.tick();
   const other=clients[starts.length%2];
   if(starts.length<3&&other.svc.near())other.svc.kick()
 }
 assert.deepEqual(starts.map(m=>[m.id,m.rev,m.owner]),[['park/0/0',1,1],['park/0/0',2,2],['park/0/0',3,1]]);
 assert.equal(clients[1].svc.states.get('park/0/0').rev,3)
});
test('a kicked picnic can leaves its mat for both clients, keeps its fill and expires together',()=>{
 const id='city/table-981171',clients=[avatar(1,1.45),avatar(2,-3,Math.PI)];
 const players=new Map(clients.map(c=>[c.p.id,c.p]));
 const room=streetKick({players,clock:()=>clients[0].env.sim*1000,send(p,m){
   clients[p.id-1].svc.receive(structuredClone(m))
 }});
 for(const c of clients){
   c.p.x=11;
   c.env.FlipSites.originals=()=>[{id,type:'can',base:.066,x:11,y:.153,z:0,o:{picnic:true}}];
   c.env.FlipSites.fill=()=>2;
   c.env.Online.active=true;c.env.Online.send=m=>{room.handle(c.p,structuredClone(m));return true}
 }
 assert.equal(clients[0].svc.near().id,id);
 assert.ok(clients[0].svc.kick());
 for(let f=0;f<360;f++){
   for(const c of clients)c.act(1/60);
   room.tick()
 }
 const [a,b]=clients.map(({svc})=>{
   const q=svc.states.get(id);
   assert.ok(svc.hidden(id)&&q.rest&&q.z<-.2&&q.fill===2&&q.rev===1);
   return q
 });
 assert.ok(Math.abs(a.z-b.z)<.012);
 clients[0].env.sim+=151;room.tick();
 for(const {svc} of clients)assert.ok(!svc.hidden(id)&&!svc.states.has(id))
});
test('cap balance remains stable across render rates while a near miss tips over',()=>{
 const F=runInNewContext(source('bottle-physics')+';FlipPhysics');
 for(const fps of [24,30,60,90,120]){
   const b=F.launch('lime',4,F.strength(28/120));
   for(let i=0;i<4*fps&&!b.settled;i++)F.advance(b,1/fps);
   assert.ok(b.stood&&b.inverted&&Math.cos(b.a)<-.99999&&Math.abs(b.y+F.lowest(b).ry)<1e-8);
   const miss=F.advance(F.launch('lime',4,F.strength(.142)),4);assert.ok(!miss.stood&&!miss.inverted)
 }
});
