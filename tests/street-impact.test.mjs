// Dynamics and replication on an instrumented pad. The WebView2 scenario
// also checks actual art, collision loads and travel in the complete game.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {streetImpacts,raceStreetImpact} from '../hosting/online/street-impacts.mjs';
import {raceContacts} from '../hosting/online/race-contact.mjs';
import {laneSite,laneMeal} from '../hosting/online/chengdu-checkout.mjs';
const src=new URL('../src/',import.meta.url);
const core=readFileSync(new URL('core.js',src),'utf8').split('const StreetStart=')[0];
const code=sourceReader(src).read('streetImpacts.js');
const T=runInNewContext(readFileSync(new URL('../vendor/three.min.js',import.meta.url),'utf8')+';T',{AbortController,console});
function client(){
 const c={x:0,y:0,z:0,a:0,sp:25,slip:0,def:{w:2,d:4,h:1.62,kg:1650}};
 const messages=[],Online={active:false,me:{ride:{id:1,seat:0}},send:m=>messages.push(m)};
 const env={T,crowd:[],sim:10,race:null,viewer:false,director:false,shaking:0,sfx(){},vehicle:c,player:{},
   camera:{position:{x:0,y:1,z:0}},cross:(n,x,z)=>{n.x+=x;n.z+=z},floorAt:()=>0,PropDebris:{far:()=>true},
   CityLife:{checkBenches(){}},performance:{now:()=>env.sim*1000},Online};
 const api=runInNewContext(core+code+'\nStreetImpacts',env);
 const seat=(x=0,z=0,a=.8,area=1)=>{
   const o={x,z,y:.04,a,c:Math.cos(a),s:Math.sin(a),key:15,id:16,kind:'bench',stop:{kind:'bench',o:{}},fixed:area===1};
   api.mount(o,area,()=>{},b=>{b.stop.o.dead=true});return o
 };
 return {c,env,api,messages,seat}
}
test('swept body, reverse, lateral slide and turn use the whole vehicle, never the floor overhead or a teleport',()=>{
 const {c,env,api}=client();
 const person=(x,y,z)=>({x,y,z,a:0,down:0});
 const a=person(0,.04,-5),b=person(1.34,0,-5),bridge=person(0,4,-5),underpass=person(0,-4,-5),passenger={...person(0,0,-5),seated:true};
 env.crowd.push(a,b,bridge,underpass,passenger);
 api.people(c,0,-10,0,.078,true);
 assert(a.down>1&&a.vz< -20&&a.vy>5);
 for(const n of [b,bridge,underpass,passenger])assert.equal(n.down,0);
 const after=c.sp;api.people(c,0,-10,0,.078,true);assert.equal(c.sp,after);
 const rear=person(0,0,2.68),slide=person(2.5,0,0);
 env.crowd.push(rear,slide);
 api.people(c,0,.78,0,.048,true);assert(rear.vz>6);
 api.people(c,2.2,0,0,.1,true);assert(slide.vx>10);
 const turn=person(1.83,0,0);env.crowd.push(turn);
 c.a=1.4;api.people(c,0,0,0,.12,true);assert(turn.down>0);
 c.a=0;env.crowd.push(person(0,0,-47));
 api.people(c,0,-163,0,.018,true);assert.equal(env.crowd.at(-1).down,0)
});
test('road racers and karts sweep visible walkers once, with room-only effects and no walk lease change',()=>{
 function heat(){
   const v=client(),{c,env}=v;
   let checkpoints=0;
   env.Online.active=true;env.Online.me.ride=null;env.Online.position=v=>{assert(v);checkpoints++};
   env.race={cup:true,online:true,netId:'lap',car:c,started:true};
   const n={walkId:'nwait_32',x:0,y:0,z:-3.5,a:0,down:0};
   env.crowd.push(n);
   return {...v,n,checkpoints:()=>checkpoints}
 }
 const a=heat(),b=heat(),{api,c,env,n,messages}=a;
 env.race.started=false;
 api.people(c,0,-6,0,.06,true);assert(!n.streetDown);
 env.race.started=true;
 const again={...n,walkId:'nother',z:-4.3};env.crowd.push(again);
 api.people(c,0,-6,0,.06,true);api.people(c,0,-6,0,.06,true);
 assert(n.streetDown&&again.streetDown&&n.down===0&&n.z===-3.5);
 assert.equal(a.checkpoints(),1);assert.equal(messages.length,2);
 assert(messages.every(m=>m.t==='activity.streetContact'&&m.room==='lap'));
 const m=messages[0],checked=raceStreetImpact(m,c);
 assert(checked&&checked.key==='walk:nwait_32');
 assert(!b.api.raceImpact({...checked,room:'else'}));
 const rider={x:0,y:0,z:0,hp:50,activity:'race'},peer={hp:50,activity:'race'},member={},sent=[];
 const bridge=raceContacts({send(u,m){assert.equal(u,peer);sent.push(m)}},{id:'lap'},[],0,null,
   fn=>[rider,peer].forEach(fn));
 bridge.hit(rider,member,{...m,room:'other'},2000);
 bridge.hit(rider,member,{...m,x:600},2000);
 assert.equal(sent.length,0);
 bridge.hit(rider,member,m,2000);bridge.hit(rider,member,m,2200);
 assert.equal(sent.length,1);assert.equal(sent[0].room,'lap');assert.equal(sent[0].t,'activity.streetContact');
 assert(b.api.raceImpact(sent[0]));assert(!b.api.raceImpact(sent[0]));
 for(let i=0;i<21;i++)bridge.hit(rider,member,{...m,walk:'nother_'+i},2200);
 assert.equal(sent.length,16);assert.equal(rider.hp,50);assert.equal(peer.hp,50);
 assert.equal(b.messages.length,0);assert(!b.n.down);
 for(let i=0;i<19;i++){b.env.sim+=1/60;b.api.tick(1/60)}
 assert(b.n.streetDown.y>1&&b.n.streetDown.z< -6);
 b.env.race=null;b.api.tick(.016);assert(!b.n.streetDown&&!b.n.down);
 for(const invalid of [{walk:'someone'},{walk:'n!bad'},{x:47},{y:4},{vz:Infinity},{vx:48}]){
   assert.equal(raceStreetImpact({...m,...invalid},c),null)
 }
 const bot=heat();
 bot.api.people({...bot.c,cupBot:true},0,-6,0,.06,false);assert(bot.n.streetDown);
 assert.equal(bot.messages.length,0);
 const offline=client(),local={x:0,y:0,z:-3.5,a:0,down:0};
 offline.env.race={cup:true,started:true,car:offline.c};offline.env.crowd.push(local);
 offline.api.people(offline.c,0,-6,0,.06,true);assert(local.down>1&&local.vy>5);
 assert.equal(offline.messages.length,0)
});
test('deployed tables and bystanders in a race use race messages only, with bounded server validation',()=>{
 const {api,c,env,messages}=client();env.Online.active=true;env.Online.me.ride=null;env.Online.position=()=>{};
 env.race={cup:true,online:true,netId:'cup',car:c,started:true};
 const n={x:2,y:0,z:-1,a:0,u:1,v:0,index:0,courtSit:true,pose:'sit'};
 const o={kind:'tea',x:1,y:0,z:-1,a:0,s:0,c:1,key:0,stop:{kind:'bench',x:1,z:.13,o:{}},people:[n]};
 n.gathering=o;api.mount(o,2,()=>{},()=>{});
 const hit=api.fixture(c,2,0,-1,.09,1.61);assert.equal(hit.part,11);
 assert(api.breakProp(hit,{x:2,z:-.92},0,-21,c));
 assert(n.streetDown&&messages.length===1&&messages[0].t==='activity.streetContact');
 assert(raceStreetImpact(messages[0],c)?.ttl===29000);
 assert(!raceStreetImpact(messages[0],{...c,x:99}));
 assert(!raceStreetImpact({...messages[0],row:messages[0].row.slice(1)},c));
 env.race.finished=true;assert(!api.fixture(c,1,0,-1,.09,1.61))
});
test('rotated furniture crosses index seams, vanishes at contact, stays removed after streaming and resets completely',()=>{
 const {api,c,seat,env}=client();
 for(const x of [-12.01,-.01,.02,11.98,12.01,27]){
   const b=seat(x,.03),box=api.fixture(c,x+.5*b.c,0,.03-.5*b.s,.19,1.61);
   assert.equal(box.streetSet.o,b);
   assert.equal(api.fixture(c,x-.68*b.s,0,.03-.68*b.c,.2,1.61),null);
   assert.equal(api.fixture(c,x,2.01,.03,.2,1.61),null);
   assert(api.breakProp(box,{x,z:.03},0,-22));
   assert(!api.breakProp(box,{x,z:.03},0,-22));
   assert(b.stop.o.dead&&api.waits(1,b.key));
   assert.equal(api.fixture(c,x,0,.03,.19,1.61),null);
   assert.equal(api.inspect().cells,0);
   env.sim+=36;api.tick(.016);assert(!api.waits(1,b.key))
 }
 const near=seat();api.unmount(near);api.unmount(near);assert.equal(api.inspect().sets,0);
 seat();api.reset();assert.equal(api.inspect().sets+api.inspect().closed+api.inspect().cells,0)
});
test('an occupied stool breaks independently, body is airborne once, the spared guest seat and table remain usable',()=>{
 const {api,c,env}=client();
 const n={x:1,y:0,z:0,a:0,u:1,v:0,index:0,courtSit:true,pose:'sit'};
 const o={kind:'tea',x:0,y:0,z:0,a:0,s:0,c:1,key:0,stop:{kind:'bench',x:0,z:1.13,o:{}},people:[n]};
 n.gathering=o;api.mount(o,2,()=>{},()=>{throw Error('table removed')});
 const hit=api.fixture(c,1,0,0,.09,1.61);assert.equal(hit.part,11);
 assert(api.breakProp(hit,{x:1,z:.19},0,-21));
 assert(!n.courtSit&&!o.stop.o.dead&&api.inspect().actors.length===1);
 assert.equal(api.fixture(c,1,0,0,.09,1.61),null);
 assert.equal(api.fixture(c,0,0,1.13,.09,1.61).part,10);
 assert.equal(api.fixture(c,0,0,0,.09,1.61).type,'chair');
 api.people(c,0,-1,0,.05,true);assert.equal(api.inspect().actors.length,1);
 const run=(frames)=>{for(let i=0;i<frames;i++){env.sim+=1/60;api.tick(1/60)}};
 run(16);assert(n.streetDown.y>.5&&n.streetDown.z< -1.4);
 run(630);assert(!n.streetDown&&api.inspect().actors.length===0);
 env.sim+=22;api.tick(.016);
 assert.equal(api.fixture(c,1,0,0,.09,1.61).part,11)
});
const food=35930434,bench=35668545;
test('a neighbour with a different scene in this source cell never receives unrelated damage or an invincible seat',()=>{
 const {api,c,env,seat}=client();env.Online.active=true;
 const o=seat(.03,0,.3);
 api.receive({row:[1,o.key,'tea',.03,0,0,17,1,0,0],ms:29000,live:true});
 api.receive({row:[1,o.key,'bench',.82,0,0,17,1,0,0],ms:29000,live:true});
 assert.equal(api.inspect().closed,0);
 const b=api.fixture(c,.03,.04,0,.17,1.58);
 assert(api.breakProp(b,{x:.03,z:0},17,1));assert(o.stop.o.dead)
});
test('a late observer streams the actor into the current recovery pose without replaying the crash or moving a bystander twice',()=>{
 const {api,env}=client();
 env.Online.active=true;
 let sounds=0;env.sfx=()=>sounds++;
 const mount=(key,x)=>{
   const n={x,y:.02,z:-1,a:0,index:0,pose:''};
   const o={kind:'outing',x,y:.02,z:-1,a:0,s:0,c:1,key,stop:{kind:'streetAct',o:{}},people:[n]};
   n.gathering=o;
   api.mount(o,2,()=>{},()=>{throw Error('group unexpectedly removed')});
   return n
 };
 const earlier=mount(0,0);
 api.receive({row:[2,0,'outing',0,-1,1,1,15,0,0],ms:4400,live:true});
 const msg={row:[2,1,'outing',5,-1,1,1,15,0,0],ms:4160,live:false};
 api.receive(msg);
 const late=mount(1,5);
 assert(late.streetDown.y>.64&&late.streetDown.z>1);
 assert(Math.abs(late.streetDown.age-.24)<.001);
 assert.equal(earlier.streetDown.age,0);
 api.receive(msg);assert.equal(api.inspect().actors.length,2);assert.equal(sounds,1)
});
function row(id=food){
 const [x,z,,,]=laneSite(id);
 return [0,id,id===bench?'bench':'laneCart',x,z,0,2,-22,0,.4]
}
function server(){
 let t=110000;
 const [,id,,x,z]=row();
 const person=(i,d)=>({id:i,x:x+d,y:.02,z,started:1,hp:80,events:[],stamp:t});
 const driver=person(1,2),viewer=person(2,4),away=person(3,516);
 driver.ride={seat:0,id:1};driver.meshCity=true;
 const ctx={clock:()=>t,players:new Map([[1,driver],[2,viewer],[3,away]]),send:(p,m)=>p.events.push(m)};
 const service=streetImpacts(ctx,p=>!!p.started&&p.hp>0&&!p.activity&&!p.disconnected);
 const send=(p=driver,v=row())=>service.handle(p,{row:v},t);
 const step=(ms=500)=>{t+=ms;service.tick(t)};
 return {service,send,step,driver,viewer,away,ctx,id}
}
test('room sends one contact locally, snapshot to rejoining and arriving players, expires on the room clock',()=>{
 const {service,send,step,driver,viewer,away,ctx,id}=server();
 send();send();assert.equal(viewer.events.length,1);assert.equal(away.events.length,0);
 assert.equal(driver.events.length,2);assert.equal(driver.events[1].live,false);
 assert(viewer.events[0].live&&service.closed(id,ctx.clock()));
 step(800);away.x=viewer.x;step(520);
 assert.equal(away.events.length,1);assert.equal(away.events[0].live,false);
 assert.equal(away.events[0].ms,44680);
 service.join(viewer);assert.equal(viewer.events.length,2);assert.equal(viewer.events[1].live,false);
 step(45000);assert(!service.closed(id,ctx.clock()));service.join(away);
 assert.equal(away.events.length,1);
 assert.equal(laneMeal(bench),undefined);assert.equal(laneSite(bench)[3],255);
 const b=row(bench);driver.x=b[3]+3;driver.z=b[4];send(driver,b);assert.equal(driver.events.at(-1).ms,34000)
});
test('room rejects remote, non-driver, invalid, unknown and rate-abusive reports',()=>{
 const {send,step,driver,viewer,ctx}=server();
 send(viewer);driver.ride.seat=1;send();driver.ride.seat=0;
 driver.activity='race';send();driver.activity=null;driver.y=6;send();driver.y=.04;
 driver.x+=19;send();driver.x-=19;
 for(const [i,value] of [[0,-1],[1,1],[1,'food'],[2,'bench'],[3,driver.x+1],[4,Infinity],[5,2],[6,1000],[7,NaN],[8,-7],[9,'0']]){
   const v=row();v[i]=value;step();send(driver,v)
 }
 assert.equal(driver.events.length+viewer.events.length,0);
 ctx.ward={denied:()=>true};send();assert.equal(viewer.events.length,0);delete ctx.ward;
 step(2000);for(let i=0;i<120;i++)send();
 assert(driver.events.length<=8&&viewer.events.length===1)
});
test('only mobile equipment has a bounded moving footprint, never benches or an unseated player',()=>{
 const {driver,viewer,service,ctx}=server(),at=ctx.clock();
 const move=(p,id,dx,transit=true)=>{
   const item=row(id);item[8]=dx;
   p.x=item[3]+dx;p.z=item[4];service.handle(p,{row:item,transit},at)
 };
 move(driver,food,6.2,false);move(driver,bench,6.2);move(viewer,food,6.2);move(driver,food,9.76);
 assert.equal(driver.events.length,0);move(driver,food,6.2);
 assert.equal(driver.events.length,1);assert.equal(viewer.events.length,1)
});
test('two clients share a physical footprint. Echoes extend the driver prediction without replaying the fracture',()=>{
 const a=client(),b=client();
 const {service,driver,viewer,ctx,send}=server();
 const [,id,,x,z]=row();
 for(const v of [a,b]){
   v.env.Online.active=true;
   const o={x,y:.01,z,id,kind:'laneCart',a:0,c:1,s:0,vendor:true,stop:{kind:'food',o:{}}};
   v.api.mount(o,0,()=>{},()=>v.calls=(v.calls||0)+1)
 }
 const p=a.api.fixture(a.c,x,.02,z,.36,1.5);assert(p);
 assert(a.api.breakProp(p,{x,z:z+.4},.2,-22));
 assert.equal(a.messages.length,1);
 send(driver,a.messages[0].row);
 a.api.receive(driver.events[0]);b.api.receive(viewer.events[0]);b.api.receive(viewer.events[0]);
 for(const v of [a,b]){
   assert.equal(v.calls,1);assert.equal(v.api.inspect().sets,0);
   v.env.sim+=20;v.api.tick(.016);assert(v.api.waits(0,id));
   v.env.sim+=28;v.api.tick(.016);assert(!v.api.waits(0,id))
 }
 assert(service.closed(id,ctx.clock()))
});
