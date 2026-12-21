// Use the real street module, gear, vitals, attack cadence and replies.
// The in-memory clock, registered avatars and socket queues are fixtures.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import field from '../hosting/online/field.mjs';
import orbs from '../hosting/online/orbs.mjs';
const noop=()=>{};
function room(){
 let t=1800000060000;
 const players=new Map(),history=[];
 const ctx={players,clock:()=>t,loadWorld:()=>[],stageDrops:noop,notice:noop,broadcast:noop,
   send:(p,m)=>history.push([p.id,structuredClone(m)]),save:noop,modules:{},
   pay:()=>false,earn:()=>assert.fail('wildlife must not pay patrol bounties')};
 const srv=field(ctx);ctx.modules.field=srv;
 function join(id,x=545,z=-1448){
   const p={id,slot:id-1,shift:1,x,y:0,z,a:-Math.PI/2,data:{},started:true,meshCity:true,nodeHits:true,nextSpawn:Infinity};
   players.set(id,p);srv.prepare(p);srv.join(p);srv.start(p);
   const last=(tag)=>history.findLast(([who,m])=>who===id&&m.t==='field.'+tag)?.[1];
   const init=last('init'),dens=init.wildlife.dens;
   const bee=dens.find(d=>d[1]===542)[3];
   const n=()=>history.findLast(([who,m])=>who===id&&m.t==='field.wild'&&m.a[0]===bee)?.[1]?.a;
   const shoot=(gun='rail',extra={})=>{
     const m={t:'field.shot',gun,x:542,y:1.83,z:-1448,seq:(p.firedSeq||0)+1,wild:[bee],mainWild:bee,...extra};
     srv.handle(p,m);return m
   };
   const receive=m=>srv.handle(p,m);
   return {p,init,bee,n,shoot,last,receive,ammo:p.data.field.ammo}
 }
 function step(ms){
   while(ms>0){const delta=Math.min(ms,150);t+=delta;ms-=delta;srv.tick(delta/1000,t)}
 }
 return {ctx,srv,join,players,step,history,t:()=>t}
}
test('rail from Jiangtan hits one wild bee and only the provoking avatar is exposed',()=>{
 const {join,step,history}=room(),a=join(1),b=join(2,545,-1446);
 a.ammo.rail=11;
 const shot=a.shoot('rail',{wild:[a.bee,a.bee]});
 assert.equal(a.ammo.rail,10);assert.equal(a.n()[5],18);assert.equal(a.n()[6],0);
 assert.deepEqual(b.n(),a.n());
 a.receive(shot);assert.equal(a.ammo.rail,10);assert.equal(a.n()[5],18);
 step(470);assert(a.n()[8]>0);
 const msg={t:'field.wildReply',id:a.bee,swing:a.n()[8]};
 a.receive(msg);assert.equal(a.p.hp,80,'early reply');
 step(605);b.receive(msg);assert.equal(a.p.hp,80);assert.equal(b.p.hp,80);
 a.receive(msg);assert.equal(a.p.hp,73);assert.equal(b.p.hp,80);
 a.receive(msg);assert.equal(a.p.hp,73,'duplicate reply');
 a.shoot();assert.equal(a.n()[5],0);assert.equal(b.n()[5],0);
 assert.equal(a.p.data.field.kills,0);assert.equal(a.ammo.rail,9);
 assert.equal(history.filter(([,m])=>m.t==='field.hurt').length,1)
});
test('no ammunition, miss, occlusion, stale reply, range and warp do not grant contacts',()=>{
 const {join,step,ctx}=room(),a=join(1);
 a.shoot();assert.equal(a.n(),undefined);
 a.ammo.rail=9;
 step(400);a.shoot('rail',{wild:[],mainWild:null});
 step(400);a.shoot('rail',{x:558});
 step(400);a.shoot('rail',{mainWild:34,wild:[34]});
 step(400);a.shoot('rail',{hit:128});
 step(400);a.shoot('rail',{wild:[a.bee],x:540,z:-1462});
 assert.equal(a.n()[5],41);assert.equal(a.n()[6],-1);
 ctx.ward={inside:()=>false,denied:()=>false,stop:()=>null,hit:()=>true};
 step(400);a.shoot();assert.equal(a.n()[5],41);
 delete ctx.ward;
 step(400);a.shoot();step(470);
 const message={t:'field.wildReply',id:a.bee,swing:a.n()[8]};
 step(555);a.p.shift++;a.receive(message);assert.equal(a.p.hp,80);
 step(900);a.p.shift--;a.receive(message);assert.equal(a.p.hp,80);
 const hp=a.n()[5];a.p.x+=104;step(400);a.shoot();assert.equal(a.n()[5],hp)
});
test('all eleven street gun families settle only once, with the server damage table',()=>{
 const ids=Object.keys(room().join(1).init.guns);assert.equal(ids.length,11);
 for(const gun of ids){
   const a=room().join(1);a.ammo[gun]=3;
   const shot=a.shoot(gun);
   assert.equal(a.n()[5],Math.max(0,41-a.init.guns[gun][0]),gun);
   a.receive(shot);assert.equal(a.ammo[gun],2,gun);
   assert.equal(a.p.data.field.kills,0)
 }
});
test('pursuit has a leash, lets the player dodge, and cancels when entering a race',()=>{
 const {join,step}=room(),a=join(1,556);
 a.ammo.rail=8;a.shoot();step(2850);
 assert(a.n()[1]>549&&a.n()[1]<555);step(1000);
 const id=a.n()[8];assert(id);
 a.p.z+=3;step(470);a.receive({t:'field.wildReply',id:a.bee,swing:id});
 assert.equal(a.p.hp,80);
 a.p.activity={id:'kart'};step(460);a.shoot();assert.equal(a.n()[5],18);
 a.p.activity=null;step(400);assert.equal(a.n()[6],-1);
 a.p.x+=55;step(5000);assert.equal(a.n()[6],-1);assert.equal(a.p.hp,80)
});
test('only the shared inventory callback can remove a live animal, once, at a valid range',()=>{
 const {join,step,srv,t}=room(),a=join(1),b=join(2);
 const m={type:'wild',id:a.bee};
 a.receive({t:'field.wildCatch',id:a.bee,seq:1});
 assert.equal(a.last('wildResult'),undefined);
 const hit=srv.orbTarget(a.p,m,t()),second=srv.orbTarget(b.p,m,t());
 assert.equal(hit.item.id,'bee');assert.equal(hit.chance,.66);
 assert.equal(hit.take(),true);assert.equal(hit.take(),false);assert.equal(second.take(),false);
 assert.equal(b.n()[5],0);assert.equal(srv.orbTarget(b.p,m,t()),null);
 step(1000);assert.equal(srv.orbTarget(a.p,m,t()),null);
 assert.equal(a.p.data.field.kills,0);
 const far=join(3,685);assert.equal(srv.orbTarget(far.p,{...m,id:1},t()),null);
 step(90100);assert.equal(a.n()[5],41);assert.equal(a.n()[6],-1);
 const escaped=srv.orbTarget(a.p,m,t());escaped.fail();escaped.fail();
 assert.equal(escaped.take(),false);assert.equal(a.n()[5],37);
 assert(srv.orbTarget(b.p,m,t()).chance>.66)
});
test('ground wildlife shares contact and stays distinct from patrol IDs',()=>{
 for(const [kind,x,z,hp] of [['slime',-95,-388,32],['web',-148,-352,29]]){
   const a=room().join(1,x+2,z);
   const den=a.init.wildlife.dens.find(d=>d[0]===kind&&d[1]===x)[3];
   a.ammo.rail=11;a.shoot('rail',{mainWild:den,wild:[den],x,y:.61,z});
   assert.equal(a.last('wild').a[0],den);assert.equal(a.last('wild').a[5],hp-23);
   assert.equal(a.p.data.field.kills,0)
 }
});
test('melee and companion assistance cannot be replayed, disconnect clears aggro',()=>{
 const {join,step,srv,t}=room(),a=join(1),b=join(2);
 const allyId=srv.orbAlly(a.p,{kind:'moth',group:'mob'},[543,0,-1448],t());
 const fist={t:'field.punch',mainWild:a.bee,seq:1};
 const aid={t:'field.wildAssist',type:'wild',id:a.bee,allyId,ax:543,ay:1.18,az:-1448,seq:2};
 a.receive(fist);assert.equal(a.n()[5],17);step(590);
 a.receive(fist);assert.equal(a.n()[5],17);
 b.receive(aid);assert.equal(a.n()[5],17);
 a.receive(aid);assert.equal(a.n()[5],9);step(1500);a.receive(aid);assert.equal(a.n()[5],9);
 srv.disconnect(a.p);step(300);assert.equal(b.n()[6],-1);
 srv.resume(a.p);assert.equal(a.last('init').wildlife.seq,2)
});
test('normal orb inventory supplies the only capture and ally authorizations',()=>{
 const {join,step,srv,t,ctx,history}=room(),a=join(1),b=join(2,546);
 const service=orbs(ctx,()=>.052);
 const bag=a.p.data.field.orbs;
 const send=m=>{service.handle(a.p,m);return history.at(-1)[1]};
 const take={t:'orbs.capture',type:'wild',seq:1,rev:bag.rev,id:a.bee};
 assert.equal(send({...take,id:10000}).result,'miss');assert.equal(bag.count,10);
 const saved=send(take);
 assert.equal(saved.result,'caught');assert.equal(bag.count,9);
 assert.equal(bag.slots[saved.index].kind,'moth');assert.equal(b.n()[5],0);
 assert.equal(send(take).result,'stale');assert.equal(bag.count,9);
 step(750);
 const n={kind:'pup',hp:88,x:542,y:0,z:-1448,id:85,until:t()+50000};
 srv.creatures.set(n.id,n);
 const release={t:'orbs.release',index:saved.index,seq:2,rev:bag.rev,dst:{x:544,y:0,z:-1448,a:-1.45}};
 const pet=send(release);assert.equal(pet.result,'out');assert(pet.item.allyId>0);
 assert.equal(send(release).result,'stale');assert.equal(bag.slots[saved.index],null);
 step(810);a.receive({t:'field.wildAssist',type:'enemy',id:n.id,allyId:pet.item.allyId,ax:544,ay:1.18,az:-1448,seq:1});
 assert.equal(n.hp,80);
 const patrol=send({t:'orbs.capture',type:'enemy',seq:3,rev:bag.rev,id:n.id});
 assert.equal(patrol.result,'caught');assert(!srv.creatures.has(n.id));assert.equal(bag.count,8);
 assert.equal(bag.slots[patrol.index].kind,'pup');
 assert(service.addFish(a.p,'fish2'));step(840);
 const fish=send({...release,index:bag.slots.findIndex(o=>o?.kind==='fish2'),seq:4,rev:bag.rev});
 assert.equal(fish.result,'out');assert(fish.item.allyId>pet.item.allyId);
 assert.equal(bag.count,8);assert.equal(a.p.data.field.kills,0)
});
test('fish companions float, strike at range and cannot supply their own damage or cadence',()=>{
 for(const [kind,hit,y] of [['fish1',8,.89],['fish2',11,.69]]){
   const {join,step,srv,t}=room(),a=join(1);
   const allyId=srv.orbAlly(a.p,{kind,group:'mob'},{x:548,y:0,z:-1448},t());
   assert(allyId>0);
   const aid={t:'field.wildAssist',type:'wild',id:a.bee,allyId,ax:548,ay:y,az:-1448,power:600};
   step(600);a.receive({...aid,seq:1});assert.equal(a.n()[5],41-hit);
   step(800);a.receive({...aid,seq:2});assert.equal(a.n()[5],41-hit);
   step(610);a.receive({...aid,seq:3});assert.equal(a.n()[5],41-2*hit)
 }
});
test('remote companion poses are read-only, bounded, nearby only and clear on disconnect',()=>{
 const {join,step,srv,t}=room(),a=join(1),viewer=join(2,546),far=join(3,700);
 const allyId=srv.orbAlly(a.p,{kind:'moth',group:'mob'},{x:543,y:0,z:-1448},t());
 const readings=()=>viewer.last('wildAllies')?.a;
 step(420);assert.equal(readings()[0][0],allyId);
 assert.equal(a.last('wildAllies'),undefined);assert.equal(far.last('wildAllies'),undefined);
 const tell=(who,x)=>who.receive({t:'field.wildPose',a:[[allyId,x,1.18,-1448,0]]});
 tell(viewer,542);tell(a,598);step(450);assert.equal(readings()[0][2],543);
 tell(a,544);step(400);assert.equal(readings()[0][2],544);
 assert.equal(a.n()[5],41);
 a.receive({t:'field.wildAssist',type:'wild',seq:1,allyId,id:a.bee,ax:544,ay:1.18,az:-1448});
 step(430);assert(readings()[0][6]>0);assert.equal(viewer.n()[5],33);
 viewer.receive({t:'field.wildPose',gone:allyId});step(390);assert.equal(readings()[0][0],allyId);
 a.p.ride=1;a.receive({t:'field.wildPose',gone:allyId});step(460);assert.deepEqual(readings(),[]);
 a.p.ride=0;
 const other=srv.orbAlly(a.p,{kind:'moth',group:'mob'},{x:543,y:0,z:-1448},t());
 step(500);assert.equal(readings()[0][0],other);
 srv.disconnect(a.p);step(530);assert.deepEqual(readings(),[])
});
test('three stationary allies, no invented damage, no boss capture or double-spending a patrol',()=>{
 const {join,step,srv,t}=room(),a=join(1),other=join(2,546,-1447);
 const make=()=>srv.orbAlly(a.p,{kind:'web',group:'mob'},{x:543,y:0,z:-1448},t());
 const oldest=make(),second=make(),third=make(),latest=make();assert(latest>third);
 const n={kind:'pup',hp:88,x:542,y:0,z:-1448,id:111,until:t()+50000};
 srv.creatures.set(n.id,n);
 const msg={t:'field.wildAssist',type:'enemy',id:111,allyId:latest,ax:543,ay:0,az:-1448,power:999};
 step(800);
 other.receive({...msg,seq:1});a.receive({...msg,seq:1,allyId:oldest});
 a.receive({...msg,seq:2,ax:500});a.receive({...msg,seq:3,id:'111'});
 assert.equal(n.hp,88);
 a.receive({...msg,seq:4});a.receive({...msg,seq:5});
 assert.equal(n.hp,79);
 a.receive({...msg,seq:6,allyId:second});a.receive({...msg,seq:7,allyId:third});
 assert.equal(n.hp,61);
 a.p.x+=51;step(1700);a.p.x-=51;a.receive({...msg,seq:8});assert.equal(n.hp,61);
 assert.equal(srv.orbTarget(a.p,{type:'wild',id:n.id},t()),null);
 n.camp=1;assert.equal(srv.orbTarget(a.p,msg,t()),null);delete n.camp;
 const offer=srv.orbTarget(a.p,msg,t());assert.equal(offer.item.kind,'pup');
 assert(offer.take());assert(!srv.creatures.has(n.id));assert(!offer.take());
 assert.equal(a.p.data.field.kills,0)
});
test('a wild counterattack uses street armour and cannot hurt a downed player',()=>{
 const {join,step}=room(),a=join(1);
 a.ammo.rail=11;a.p.data.field.armor=4;a.shoot();step(470);
 const msg={t:'field.wildReply',id:a.bee,swing:a.n()[8]};
 step(555);a.receive(msg);assert.equal(a.p.hp,77);
 assert.equal(a.p.data.field.armor,0);assert.equal(a.last('hurt').armorLoss,4);
 step(2400);assert(a.n()[8]);msg.swing=a.n()[8];
 a.p.hp=0;step(570);a.receive(msg);assert.equal(a.p.hp,0)
});
