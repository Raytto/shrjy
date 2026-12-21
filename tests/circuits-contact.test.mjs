import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import tracks from '../hosting/online/race-tracks.mjs';
import {pilot} from '../hosting/online/activity-pace.mjs';
import {raceContacts} from '../hosting/online/race-contact.mjs';
import {race} from '../hosting/online/activity-race.mjs';
const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
const road=read('roadkit.js');
const sim=new Script([
 'const {abs,min,max,sqrt,cos,sin,hypot,ceil}=Math,clamp=(v,lo=0,hi=1)=>max(lo,min(hi,v));',
 'const Tyres={trip(){}},chassisContact=()=>false,V=()=>({}),sfx=()=>{};let shaking=0,sim=1;',
 read('vehicles/damage/contact-impulse.js'),road.slice(road.indexOf('function nearCarBody('),road.indexOf('function hitCar(')),
 read('gameplay/race-contact.js'),'globalThis.contact=RaceContacts;'
].join('\n'));
const car=(z,v)=>({def:{kg:270,w:1.3,d:2,h:1},x:0,z,y:0,sp:v,slip:0,vx:0,vz:0,a:0,style:23,locked:0});
function collision(online=false){
 const c=car(4,40),b=car(0,0);b.cupBot=true;
 const rival={id:'b',car:b,speed:0,lat:0};
 const r={car:c,course:true,riders:[{car:c,me:true},rival],started:true,online,netId:'m'};
 const sent=[],ctx={cars:[c,b],race:r,Online:{position:()=>{},send:m=>sent.push(m),peers:new Map()}};
 sim.runInNewContext(ctx);
 return {c,b,r,rival,h:ctx.contact,sent}
}
test('swept contact at 12 Hz cannot tunnel through a stationary kart or change lap markers',()=>{
 const {c,b,r,h}=collision();
 const p=h.resolve(r,c,0,-3,.083,0);
 assert.ok(p.z>1.5&&c.sp>0&&c.sp<23&&b.vz< -15);
 assert.equal(r.riders[0].marker,undefined)
});
test('exit direction, other deck, disconnected and finished cars stay free',()=>{
 for(const key of ['out','away','finish','y','dead']){
   const {c,b,r,rival,h}=collision();
   if(key==='y')b.y=3;else if(key==='dead')b.dead=true;else rival[key]=true;
   assert.equal(h.resolve(r,c,0,-3,.083,0).z,-3);assert.equal(c.sp,40)
 }
 const {c,r,h}=collision();c.z=1.85;c.sp=-4;
 assert.equal(h.resolve(r,c,0,2.2,.083,0).z,2.2);
 assert.equal(c.sp,-4)
});
test('only a closing path requests denser driver reports, including a fast oncoming car',()=>{
 const {c,b,r,h}=collision(true);
 function shouldRefresh(){
   delete r.visibleUntil;delete r.checkTraffic;h.report(r);return r.visibleUntil>1
 }
 c.sp=b.sp=13;assert.equal(shouldRefresh(),false);
 c.sp=24;b.x=3.4;assert.equal(shouldRefresh(),false);
 b.x=0;assert.equal(shouldRefresh(),true);
 c.z=37;b.sp=-82;assert.equal(shouldRefresh(),true);
 b.y=8;assert.equal(shouldRefresh(),false);
 b.y=0;b.sp=27;assert.equal(shouldRefresh(),false)
});
test('a replicated contact changes only the local velocity and sends only the opposing bib',()=>{
 const {c,b,r,h,sent}=collision(true);
 const untouched={...b};h.resolve(r,c,0,-3,.083,0);h.report(r);
 assert.deepEqual(b,untouched);
 assert.ok(c.sp<25);
 assert.deepEqual(JSON.parse(JSON.stringify(sent)),[{t:'activity.carContact',room:'m',target:'b'}])
});
test('sweep of incoming rival can hit a stationary driver without rewriting either position',()=>{
 const {c,b,r,h,rival}=collision(true);
 c.sp=0;b.z=8;b.sp=-66;
 h.moved(r,rival,0,0,0,.1);
 assert.deepEqual([c.z,b.z],[4,8]);assert.ok(c.sp< -20)
});
test('an AI contact has a continuous entry, repeatable delay and bounded recovery after rejoin',()=>{
 for(const q of Object.values(tracks)){
   const room={id:'aa55',laps:1,members:[{style:q.id==='kart'?23:2}]};
   const a=pilot(q,room,1),b=pilot(q,room,1),t=5300,loss=172;
   const before=b.sample(t),hit={n:1,at:t,loss,total:loss,side:1};
   a.contact(hit);a.contact(hit);
   assert.equal(a.finish,b.finish+loss);
   const touch=a.sample(t);
   assert.ok(touch.speed<before.speed*.38);
   assert.ok(Math.hypot(touch.x-before.x,touch.z-before.z)<.001);
   for(let i=1;i<57;i++){
     const current=a.sample(t+i*17),prior=a.sample(t+(i-1)*17);
     assert.ok(current.s>=prior.s&&current.s-prior.s<3)
   }
   assert.deepEqual(a.sample(t+900),b.sample(t+900-loss));
   b.contact(hit);assert.deepEqual(a.sample(t+130),b.sample(t+130));
   a.contact({n:2,at:t+950,total:320,loss:148,side:-1});a.contact(hit);
   assert.equal(a.finish,b.finish+148)
 }
});
function room(){
 const make=(id,z)=>({id,hp:100,x:0,y:0,z,a:0});
 const front=make('a',0),back=make('b',2),foot=make('c',-3),records=[];
 const humans=[front,back];for(const p of humans)p.activity='race';
 const players=new Map([...humans,foot].map(p=>[p.id,p]));
 const ctx={players,send:(p,m)=>records.push([p.id,m])};
 const team=humans.map(p=>({revision:0,speed:p===front?20:0,member:{id:p.id,style:23},finish:null}));
 const s=raceContacts(ctx,{id:'test',members:humans},team,1000,v=>players.get(v.member.id),fn=>humans.forEach(fn));
 return {s,front,back,foot,records,team}
}
test('the room persists a single AI contact across reconnect with no replay or extra gates',()=>{
 const p={id:'driver',name:'human',hp:100,slot:32,meshCity:true,activity:'race'};
 let stamp=10000;
 const room={id:'71b34b70',track:'kart',limit:180000,laps:1,solo:true,prizes:[100],
   members:[{id:p.id,style:23,name:p.name}],fee:20};
 const messages=[];
 const ctx={clock:()=>stamp,players:new Map([[p.id,p]]),send:(p,m)=>messages.push(m),
   teleport:(p,x,y,z,a)=>Object.assign(p,{x,y,z,a})};
 const game=race(ctx,room,()=>{});game.start();
 const q=messages.find(m=>m.t==='activity.race'),ai=q.members[2],other=pilot(tracks.kart,room,2);
 const hit={t:'activity.carContact',target:ai.id,room:room.id};
 game.handle(p,hit);assert.ok(!messages.some(m=>m.t===hit.t));
 stamp=15000;Object.assign(p,other.sample(2000));
 game.handle(p,hit);game.handle(p,hit);game.resume(p);
 const effects=messages.filter(m=>m.t===hit.t);assert.equal(effects.length,1);
 assert.deepEqual(messages.filter(m=>m.t==='activity.race').at(-1).members[2].contact,effects[0].contact);
 assert.equal(messages.filter(m=>m.t==='activity.field').at(-1).rows[0][8],0)
});
test('ordinary pedestrians receive one bounded impulse, including between consecutive network poses',()=>{
 const {s,front,foot,records}=room();
 s.tick(1010);front.z=-6;s.tick(1090);front.z=0;s.tick(1170);
 const hits=records.filter(([p,m])=>p==='c'&&m.t==='activity.raceBump');
 assert.equal(hits.length,1);
 const m=hits[0][1];assert.ok(m.vy>2&&m.vy<=5.4&&m.vz< -1&&m.vz>=-11);
 assert.deepEqual([foot.z,foot.hp],[-3,100]);
 assert.equal(records.filter(([p,m])=>p==='a'&&m.t==='activity.trackHit').length,1)
});
test('bridges, riders, subways, activity players, modal UI, respawn and teleports cannot launch a pedestrian',()=>{
 for(const [k,v] of Object.entries({y:8,x:1.45,ride:{id:'car'},reading:true,phone:true,transit:true,activity:'mahjong',hp:0,hidden:2,revision:2,warp:1})){
   const {s,front,foot,records,team}=room();
   foot[k]=v;s.tick(1010);front.z=k==='warp'?-94:-6;
   if(k==='revision')team[0].revision=2;
   s.tick(1090);assert.equal(records.length,0,k)
 }
});
test('walkers and opposing cars can only be identified inside this heat, within contact range',()=>{
 const {s,front,records,team,back}=room();
 const m={room:'test',t:'activity.streetContact',walk:'n11',x:0,y:0,z:-2,vx:0,vz:5};
 for(const bad of [{...m,x:43},{...m,room:'foreign'},{...m,vx:Infinity}])s.hit(front,team[0],bad,1220);
 assert.equal(records.length,0);
 s.hit(front,team[0],m,1250);s.hit(front,team[0],m,1350);
 assert.deepEqual(records.map(([p,m])=>[p,m.walk,m.room]),[['b','n11','test']]);
 const hit={t:'activity.carContact',room:'test',target:'b',speed:1e6};
 back.z=8;s.hit(front,team[0],hit,1700);
 assert.equal(records.length,1);back.z=1.84;
 s.hit(front,team[0],hit,1720);s.hit(front,team[0],hit,1730);
 assert.equal(records.length,2);assert.equal(records.at(-1)[1].speed,20)
})
