// Real room + SQLite with a private clock. Only the SMS provider is stubbed.
import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {EventEmitter} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import field from '../hosting/online/field.mjs';
import motor from '../hosting/online/motor.mjs';
import transit from '../hosting/online/transit.mjs';
import {metro} from '../hosting/online/transit-map.mjs';
import {streets} from '../hosting/online/streets.mjs';
import {foodMenu} from '../hosting/online/river-menu.mjs';
class Client extends EventEmitter{
 constructor(r){super();this.readyState=1;this.bufferedAmount=0;this.events=[];r.socket(this)}
 send(s){this.events.push(JSON.parse(s))}
 last(t){return this.events.findLast(m=>m.t===t)}
 write(m){this.emit('message',Buffer.from(JSON.stringify(m)),false);return this}
 ping(){this.emit('pong')}
 close(){if(this.readyState===3)return;this.readyState=3;this.emit('close')}
 terminate(){this.close()}
}
function rig(t,factories={field}){
 let time=1800000000000;
 const dir=mkdtempSync(join(tmpdir(),'boss-fixture-'));
 const sms={async send(){},async verify(_,code){return code==='143921'}};
 const clock=()=>time,accounts=openAccounts(dir,sms,clock),r=room(accounts,factories,{clock});
 t.after(()=>{try{r.close()}finally{rmSync(dir,{recursive:true,force:true,maxRetries:3})}});
 const combat=r.ctx.modules.field;
 async function login(i=1){
   const phone='1390000000'+i;
   await accounts.auth('send',{phone},'localhost');
   const token=await accounts.auth('verify',{phone,code:'143921'},'localhost');
   const user=token.proof?await accounts.auth('register',{proof:token.proof,avatar:i,name:'狩猎'+i},'localhost'):token;
   const c=new Client(r).write({t:'join',ver:1,ticket:user.ticket}).write({t:'presence',playing:true,input:true});
   c.player.nextSpawn=Infinity;
   c.sites=c.last('field.init').bounties;
   return c
 }
 function step(delta,rate=5000){
   while(delta>0){
     const part=Math.min(rate,delta);delta-=part;time+=part;r.tick()
   }
 }
 function pose(c,s,d=65){
   const length=Math.hypot(s.a-s.x,s.b-s.z);
   r.ctx.teleport(c.player,s.x+d*(s.a-s.x)/length,.09,s.z+d*(s.b-s.z)/length)
 }
 const members=s=>[...combat.creatures.values()].filter(n=>n.camp===s.id);
 const leader=s=>members(s).find(n=>n.role);
 function shot(c,n,gun='pulse'){
   const m={t:'field.shot',gun,seq:(c.player.firedSeq||0)+1,hit:n.id,x:n.x,y:n.y+n.air+n.height*.5,z:n.z};
   c.write(m);return m
 }
 function defeat(c,n){
   let last;
   for(let i=0;i<40&&n.hp>0;i++){
     if(i)step(160);
     last=shot(c,n,'storm')
   }
   assert.equal(n.hp,0);
   return last
 }
 return {login,r,clock,combat,step,pose,members,leader,shot,defeat}
}
function marker(c,s){
 const packet=c.events.findLast(m=>(m.t==='field.init'||m.t==='field.boss')&&m.states.some(row=>row[0]===s.id));
 return packet.states.find(row=>row[0]===s.id)
}
test('nine public markers, sparse room mobs, shared telegraphs, no distant damage or owner control',async t=>{
 const {login,r,step,pose,members,leader}=rig(t);
 const a=await login(),b=await login(2),sites=a.sites,road=streets(r.ctx);
 assert.equal(sites.length,9);assert.deepEqual(a.sites,b.sites);
 assert.deepEqual(sites.slice(0,6).map(s=>s.lv),[1,2,3,4,5,6]);
 for(const s of sites){
   const d=Math.hypot(s.a-s.x,s.b-s.z);
   assert(d>110&&d<120);assert(!road.blocked(s.x,s.z,0,1.2));assert(!road.blocked(s.a,s.b,0,.6));
   if(s.count)for(const q of sites)if(q.count&&q!==s)assert(Math.hypot(s.x-q.x,s.z-q.z)>900)
 }
 const s=sites[0];step(17000);assert.equal(members(s).length,0);
 pose(a,s,115);step(300);
 const n=leader(s);assert.equal(members(s).length,4);assert(n);
 assert(a.last('field.s').units.every(row=>row[8]===-1));
 assert.equal(b.events.filter(m=>m.t==='field.s').length,0);
 a.write({t:'field.move',seq:50,list:[[n.id,0,n.x+1,n.y,n.z,0,b.player.slot]]});
 assert.equal(n.x,s.x);
 pose(a,s,65);step(5000,200);
 assert.equal(a.last('field.boss').states[0][1],1);
 assert.deepEqual(a.last('field.boss'),b.last('field.boss'));
 assert.equal(a.player.hp,80);assert.equal(n.x,s.x);
 pose(a,s,22);
 const before=new Map(members(s).map(m=>[m,Math.hypot(m.x-a.player.x,m.z-a.player.z)]));
 step(480,120);
 assert.equal(b.last('field.boss').states[0][1],2);
 assert(members(s).every(m=>Math.hypot(m.x-a.player.x,m.z-a.player.z)<before.get(m)));
 step(6200,110);
 assert(a.last('field.blast'));assert(a.player.hp<80);
 pose(a,s,128);step(9800,200);
 assert.equal(a.last('field.boss').states[0][1],0);
 assert.equal(leader(s).hp,leader(s).top);
 assert.equal(b.player.hp,80)
});
test('first shot pulls the entire camp, payout and weapon pickup happen once for two clients and survive login',async t=>{
 const {login,step,pose,leader,shot,combat,members,r,clock}=rig(t);
 const a=await login(),b=await login(2),s=a.sites[0];
 pose(a,s,75);pose(b,s,68);step(350);
 const n=leader(s),cash=a.player.cash,other=b.player.cash;
 const first=shot(b,n);b.write(first);step(350);
 assert.equal(n.hp,n.top-20);
 assert.equal(a.last('field.boss').states[0][1],2);
 assert(members(s).every(m=>m.x!==m.home.x||m.z!==m.home.z));
 let last;
 for(let i=0;i<15&&n.hp>0;i++){step(310);last=shot(a,n);assert(!a.last('field.ammo').refused)}
 const slain=clock(),due=slain+600000;
 a.write(last);b.write(last);step(260);
 assert.equal(a.player.cash-cash,s.base);assert.equal(b.player.cash-other,81);
 assert.equal(a.player.data.field.kills,1);assert.equal(b.player.data.field.kills,0);
 assert.equal(a.last('field.boss').states[0][1],3);assert.equal(members(s).length,0);
 assert.equal(combat.loot.size,1);
 const loot=[...combat.loot.values()][0];assert.equal(loot.key,s.drop);assert.equal(loot.qty,20);
 b.write({t:'field.take',id:loot.id});assert.equal(combat.loot.size,1);
 r.ctx.teleport(a.player,loot.x,0,loot.z);r.ctx.teleport(b.player,loot.x,0,loot.z);
 a.write({t:'field.take',id:loot.id}).write({t:'field.take',id:loot.id});b.write({t:'field.take',id:loot.id});
 assert.equal(combat.loot.size,0);assert.equal(a.player.data.field.ammo.arc,20);assert.equal(b.player.data.field.ammo.arc,undefined);
 const wallet=a.player.cash;a.write({t:'quit'});step(61000);step(65000);
 const again=await login();
 assert.equal(again.player.cash,wallet);assert.equal(again.player.data.field.ammo.arc,20);
 assert.deepEqual(again.last('field.init').states[0],[s.id,3,slain,due,0,1]);
 b.write({t:'presence',playing:true,input:true});
 pose(again,s,123);pose(b,s,129);step(due-clock()-1000);
 assert.equal(marker(again,s)[1],3);assert.equal(members(s).length,0);
 step(1000);assert.deepEqual(marker(again,s),[s.id,0,due,0,0,2]);
 assert.deepEqual(marker(b,s),marker(again,s));assert.equal(members(s).length,4);
 assert.equal(leader(s).hp,n.top);assert.notEqual(leader(s).id,n.id)
});
test('all nine bounties and drops, highest fixed dragon, bonus ceiling and respawn',async t=>{
 const {login,step,pose,leader,shot,combat,clock}=rig(t);
 const c=await login(),p=c.player,others=[await login(2),await login(3)];
 for(const a of [c,...others])a.player.data.field.ammo.storm=990;
 let hp,dragonDue;
 for(const s of c.sites){
   const party=s.lv>=5?[c,...others]:[c];
   for(const a of party)pose(a,s,90);
   step(1300);
   const before=p.cash,n=leader(s);
   assert.equal(n.type,s.waves[0]);assert.equal(n.hp,n.top);
   if(s.lv===6){
     assert.equal(s.name,'烬羽 · 天龙');assert.equal(n.type,'dragon');
     hp=n.hp
   }
   let dodge=0,last;
   for(let j=0;j<300&&n.hp>0;j++){
     if(n.cast?.aims&&last!==n.cast){
       last=n.cast;dodge++;
       for(const a of party)pose(a,s,dodge%2?78:90)
     }
     for(const a of party.slice(1))if(n.hp>24)shot(a,n,'storm');
     shot(c,n,'storm');step(160)
   }
   assert.equal(n.hp,0,s.name);assert(!combat.creatures.has(n.id));
   const pay=Math.min(1000,Math.round(s.base*(s.id===2?1.5:1)));
   assert.equal(p.cash-before,pay,s.name);
   assert.equal([...combat.loot.values()].at(-1).key,s.drop);
   const slain=clock()-160,due=slain+(s.id<6?600000:240000);
   assert.deepEqual(marker(c,s),[s.id,3,slain,due,0,1],s.name);
   if(s.lv===6)dragonDue=due
 }
 assert.equal(p.data.field.kills,9);
 pose(c,c.sites[5],117);step(301000);
 for(const a of [c,...others])a.write({t:'presence',playing:true,input:true});
 for(const s of c.sites){
   assert.equal(marker(c,s)[1],s.id<6?3:0,s.name);
   assert.equal(leader(s),undefined,s.name)
 }
 step(dragonDue-clock()-1000);assert.equal(leader(c.sites[5]),undefined);
 step(1000);for(const s of c.sites)assert.equal(marker(c,s)[5],2,s.name);
 assert.equal(leader(c.sites[5]).hp,hp);
 assert.equal(leader(c.sites[5]).type,'dragon')
});
test('连续两轮护卫不计首领，旧击杀不重放，空房重进第一帧到期且仅在近处补齐',async t=>{
 const {login,r,clock,step,pose,members,leader,shot,defeat,combat}=rig(t);
 let c=await login();
 const s=c.sites[0],base=c.player.cash;
 for(let round=1;round<=2;round++){
   c.player.data.field.ammo.storm=60;
   pose(c,s,75);step(300);
   const boss=leader(s),guard=members(s).find(n=>!n.role);
   defeat(c,guard);step(160);
   assert.equal(leader(s),boss);assert.equal(marker(c,s)[3],0);
   assert.equal(c.player.data.field.kills,round-1);
   assert.equal(c.player.cash,base+(round-1)*s.base);
   const last=defeat(c,boss),slain=clock(),due=slain+600000;
   c.write(last);step(160);
   const dead=[s.id,3,slain,due,0,round];
   assert.deepEqual(marker(c,s),dead);assert.equal(members(s).length,0);
   assert.equal(combat.loot.size,1);assert.equal(c.player.data.field.kills,round);
   assert.equal(c.player.cash,base+round*s.base);
   c.write({t:'quit'});assert.equal(r.players.size,0);
   step(due-clock()-1);
   const early=await login(2);
   assert.deepEqual(early.last('field.init').states[s.id],dead);
   early.write({t:'quit'});assert.equal(r.players.size,0);
   // Hit the deadline exactly once, then leave the room empty for two
   // further intervals: elapsed time alone must never farm extra rounds.
   step(round===1?1:1200001);
   c=await login();
   assert.deepEqual(c.last('field.init').states[s.id],[s.id,0,due,0,0,round+1]);
   assert.equal(members(s).length,0);
   pose(c,s,250);step(300);
   assert.equal(members(s).length,0);assert.equal(c.last('field.boss'),undefined);
   pose(c,s,110);step(300);
   const next=leader(s);
   assert.notEqual(next.id,boss.id);assert.equal(next.hp,boss.top);assert.equal(members(s).length,s.count+1);
   shot(c,boss,'storm');step(160);
   assert.equal(leader(s),next);assert.equal(next.hp,next.top);
   assert.equal(c.player.cash,base+round*s.base);assert.equal(c.player.data.field.kills,round);
   assert.equal(combat.loot.size,0)
 }
});
test('地铁场景中重连仍按末击计时，满十分钟只更新轮次，出站后才生成首领和护卫',async t=>{
 const {login,r,clock,step,pose,members,leader,defeat}=rig(t,{field,transit});
 const c=await login(),s=c.sites[2],p=c.player;
 p.data.field.ammo.storm=60;pose(c,s,90);step(300);
 const first=leader(s);defeat(c,first);
 const at=clock(),due=at+600000;
 const [,x,z]=metro[1][0];
 assert.ok(Math.hypot(x-s.x,z-s.z)<90);
 r.ctx.teleport(p,x,.06,z);
 c.write({t:'transit.enter',i:1,j:0});const id=c.last('transit.metro').id;
 step(300000);c.write({t:'presence',playing:true,input:true});
 step(299000);assert.equal(members(s).length,0);
 const resume=c.last('welcome').resume;c.terminate();
 const back=new Client(r).write({t:'join',ver:1,resume});
 assert.equal(back.last('welcome').rejoin,true);assert.equal(back.player.transit.id,id);
 assert.deepEqual(back.last('field.init').states[s.id],[s.id,3,at,due,0,1]);
 step(1000);assert.deepEqual(marker(back,s),[s.id,0,due,0,0,2]);
 assert.equal(members(s).length,0);
 back.write({t:'transit.exit',id,i:1,j:0});assert.equal(back.player.transit,null);
 step(220);assert.equal(members(s).length,s.count+1);assert.notEqual(leader(s).id,first.id);
 assert.equal(leader(s).hp,first.top);assert.equal(p.data.field.kills,1)
});
test('两次战斗更新之间登录，到期快照不吞已有旁观者的状态通知',async t=>{
 const {login,clock,step,pose,leader,defeat}=rig(t);
 const a=await login(),s=a.sites[0];a.player.data.field.ammo.storm=60;
 pose(a,s,75);step(300);defeat(a,leader(s));
 const due=clock()+600000,cash=a.player.cash;
 pose(a,s,240);step(300000);a.write({t:'presence',playing:true,input:true});
 step(299999);assert.equal(marker(a,s)[1],3);
 step(1); // field.tick runs at most once per 95 ms; join sees the deadline first.
 const b=await login(2),ready=[s.id,0,due,0,0,2];
 assert.deepEqual(b.last('field.init').states[s.id],ready);
 step(300);assert.deepEqual(marker(a,s),ready);
 assert.equal(leader(s),undefined);assert.equal(a.player.cash,cash);assert.equal(a.player.data.field.kills,1)
});
test('三类游荡怪仍在末击四分钟时重生',async t=>{
 const {login,clock,step,pose,leader,defeat}=rig(t);
 const c=await login();c.player.data.field.ammo.storm=60;
 for(const s of c.sites.slice(6)){
   c.write({t:'presence',playing:true,input:true});pose(c,s,70);step(320);
   const n=leader(s);assert.equal(n.role,2);defeat(c,n);
   const at=clock();step(239000);assert.equal(leader(s),undefined);
   assert.deepEqual(marker(c,s),[s.id,3,at,at+240000,0,1]);
   step(1000);assert.deepEqual(marker(c,s),[s.id,0,at+240000,0,0,2]);
   assert.notEqual(leader(s).id,n.id);assert.equal(leader(s).hp,n.top)
 }
});
test('street first pack, normal ammo, bulk prices, inventory limit and replay protection',async t=>{
 const {login,step}=rig(t);
 const c=await login(),p=c.player,f=p.data.field;p.cash=10000;
 const buy=(gun,kind,packs,order=f.order)=>{c.write({t:'field.buy',gun,kind,packs,order});step(370)};
 buy('pulse','ammo');assert.deepEqual([p.cash,f.ammo.pulse],[9985,40]);
 buy('storm','gun');assert.deepEqual([p.cash,f.ammo.storm],[6385,40]);
 const order=f.order;
 buy('storm','ammo',6);buy('storm','ammo',6,order);
 for(const packs of [0,1.5,-1,7,'6',null])buy('storm','ammo',packs);
 assert.deepEqual([p.cash,f.ammo.storm,f.order],[5845,280,order+1]);
 buy('storm','ammo',6);buy('storm','ammo',6);buy('storm','ammo',6);
 assert.deepEqual([p.cash,f.ammo.storm],[4765,760]);
 p.cash=530;buy('pulse','ammo',6);buy('storm','ammo',6);
 assert.deepEqual([p.cash,f.ammo.storm],[440,760])
});
test('timed elite volleys, move before impact, pistol resistance, control immunity and regeneration',async t=>{
 const {login,step,pose,leader,shot}=rig(t);
 const c=await login(),b=await login(2),s=c.sites[5],p=c.player;
 p.data.field.ammo.glaze=10;
 pose(c,s,65);pose(b,s,78);step(17000,100);
 const n=leader(s);shot(c,n);assert.equal(n.hp,n.top-8);
 step(510,100);shot(c,n,'glaze');assert(!n.stop);
 step(500,100);assert(n.cast?.aims?.length===2);
 const start=n.hp;
 pose(c,s,53);step(800,100);
 assert.equal(p.hp,80);assert.equal(b.player.hp,48);
 assert.equal(n.hp,start);assert(c.last('field.blast').aims.length===2);
 // The next server tick crosses the clock threshold. A weapon can still
 // overpower the healing. There is no player-count or gear admission check.
 step(s.rage*1000,20000);step(170);
 assert(n.raging);assert(n.hp>start);assert.equal(n.hp,n.top)
});
test('takeout picks up at real food stalls, requires street delivery, and keeps courier IDs and receipts separate',async t=>{
 const {login,r,step}=rig(t);
 const c=await login(),p=c.player,{routes}=c.last('field.init');
 const meals=routes.filter(row=>row[9]);
 assert.equal(meals.length,6);assert.equal(routes.indexOf(meals[0]),15);
 assert.equal(routes.filter(row=>row[8]).length,8);
 for(const row of meals)assert(foodMenu.some(([x,z,,,title])=>x===row[2]&&z===row[3]&&title===row[0]));
 const route=meals[0],id=routes.indexOf(route),before=p.cash;
 const move=(i,y=0)=>r.ctx.teleport(p,route[i+1],y,route[i+2]);
 c.write({t:'field.job',id});c.write({t:'field.job',id:0});assert.equal(p.data.field.job.id,id);
 move(4);step(6700);assert.equal(p.cash,before);
 move(1,12);step(300);assert(!p.data.field.job.started);
 move(1);step(300);assert(p.data.field.job.started);
 move(4);step(2300);assert.equal(p.cash,before);
 move(4,-8);step(2700);assert.equal(p.cash,before);
 move(4);step(300);step(5000);
 assert.equal(p.cash,before+route[7]);assert.equal(p.data.field.job,null);
 assert.equal(p.data.field.parcels,1);assert.equal(c.last('receipt').item.kind,'takeout');
 assert.equal(p.data.field.cityStamps,undefined)
});
test('first food order puts exactly one free rider in the real garage and retires the box at handoff',async t=>{
 const {login,r,step}=rig(t,{field,motor});
 const a=await login(),b=await login(2),p=a.player,cash=p.cash;
 const id=15,route=a.last('field.init').routes[id];
 const point={x:route[2]+4,y:.06,z:route[3],a:0};
 const car=()=>r.ctx.modules.motor.scooterOut(p);
 r.ctx.teleport(p,route[2],.06,route[3]);
 a.write({t:'field.scooter',point});a.write({t:'field.job',id:0,point});
 assert(!car()&&!p.data.motor.garage[16]);
 a.write({t:'field.job',cancel:true}).write({t:'field.job',id,point,style:7});
 const c=car();
 assert(c&&c.owner===p.id&&c.style===16&&c.hp===100&&c.fuel===100);
 assert.equal(b.last('motor.car').car.foodBox,true);
 const kit=p.data.field.kit;
 assert.equal(kit.wear.body,'rider');assert.equal(b.last('field.outfit').wear.body,'rider');
 for(const action of ['sell','drop'])a.write({t:'field.gear',kind:'gear',key:'rider',worn:true,rev:kit.rev,action});
 assert.equal(kit.wear.body,'rider');assert(!kit.items.rider);
 assert.deepEqual(Object.keys(p.data.motor.garage),['16']);assert.equal(p.cash,cash);
 assert(p.data.field.job.bikeReady&&p.data.field.job.started);
 a.write({t:'field.job',id,point}).write({t:'field.scooter',point,order:p.data.field.job.accepted});
 assert.equal(car().id,c.id);
 r.ctx.teleport(p,route[5],.06,route[6]);step(5400);
 assert.equal(p.cash,cash+route[7]);assert(!p.data.field.job);
 assert.equal(car().id,c.id);assert(!b.last('motor.car').car.foodBox);
 assert.equal(a.last('receipt').item.kind,'takeout');
 a.write({t:'quit'});step(61000);
 const again=await login();assert.equal(again.player.cash,cash+route[7]);
 assert.equal(again.last('motor.start').garage[16].hp,100);
 assert.equal(again.last('field.bag').kit.wear.body,'rider');
 assert(!r.ctx.modules.motor.scooterOut(again.player))
});
test('rider fallbacks leave other cars alone, retain condition, and recover after a fresh login',async t=>{
 const {login,r,step}=rig(t,{motor,field});
 const a=await login(),p=a.player,point={x:p.x+5,y:p.y,z:p.z,a:0};
 r.ctx.earn(p,200,'测试调车费');p.data.motor.garage[28]={hp:64,fuel:71,color:0x456456};
 p.data.motor.garage[16]={hp:52,fuel:39,color:0xf69249};
 a.write({t:'motor.deliver',style:28,seq:1,...point});
 assert.equal(a.last('motor.car').car.style,28);
 const cash=p.cash;
 p.data.field.kit.wear.body='aqua';
 a.write({t:'field.job',id:15,point});
 const kit=p.data.field.kit;
 assert.equal(kit.items.aqua,1);assert.equal(kit.wear.body,'rider');
 a.write({t:'field.gear',kind:'gear',key:'aqua',worn:false,rev:kit.rev,action:'wear'});
 const order=p.data.field.job.accepted;
 assert(!p.data.field.job.bikeReady&&!r.ctx.modules.motor.scooterOut(p));
 a.write({t:'field.scooter',order:order-1,point}).write({t:'field.scooter',order,point:{...point,x:p.x+250}});
 assert(!r.ctx.modules.motor.scooterOut(p));assert.equal(a.last('motor.remove'),undefined);
 a.write({t:'field.scooter',order,point});
 assert.equal(a.last('motor.car').car.hp,52);assert.equal(a.last('motor.car').car.fuel,39);
 assert.equal(p.data.motor.garage[28].fuel,71);assert.equal(p.cash,cash);
 a.write({t:'field.job',cancel:true});
 assert(!a.last('motor.car').car.foodBox);assert.equal(p.cash,cash);
 step(500);a.write({t:'field.job',id:16,point});
 assert(a.last('motor.car').car.foodBox);assert.equal(a.last('motor.car').car.fuel,39);
 a.write({t:'quit'});step(61000);
 const c=await login(),q=c.player;
 assert.equal(q.data.field.job.id,16);assert.equal(c.last('field.bag').job.bikeReady,false);
 assert.equal(q.data.field.kit.items.rider,1);assert.equal(q.data.field.kit.wear.body,'aqua');
 c.write({t:'field.scooter',order:q.data.field.job.accepted,point:{x:q.x+5,y:q.y,z:q.z,a:0}});
 assert.equal(c.last('motor.car').car.hp,52);assert.equal(c.last('motor.car').car.fuel,39);
 assert(q.data.field.job.bikeReady);assert.equal(q.cash,cash)
});
test('inventory keeps live models, aggro and hit points without allowing protected shots',async t=>{
 const {login,step,pose,leader,shot}=rig(t);
 const a=await login(),s=a.sites[0],p=a.player;
 pose(a,s,92);step(270);
 const n=leader(s);
 assert(p.invuln>0);shot(a,n);step(540);
 assert.equal(p.invuln,0);assert.equal(n.hp,n.top-20);
 const left=p.data.field.ammo.pulse;
 a.write({t:'presence',input:true,playing:true,reading:true});step(12100,200);
 const d=Math.hypot(n.x-p.x,n.z-p.z);
 assert(d<60&&d>8);
 assert(a.last('field.s').units.some(v=>v[0]===n.id));
 assert.equal(leader(s),n);
 shot(a,n);a.write({t:'field.punch',id:n.id});step(300);
 assert.equal(p.data.field.ammo.pulse,left);
 assert.equal(a.last('field.ammo').refused,1);assert.equal(n.hp,n.top-20);
 a.write({t:'presence',input:true,playing:true,reading:false});step(220);
 assert.equal(a.last('field.boss').states[0][1],2);
 assert(Math.hypot(n.x-p.x,n.z-p.z)<d);
 shot(a,n);assert.equal(n.hp,n.top-40)
});
test('AK ammo, vest absorption, aid and balance survive evacuation-free reconnect',async t=>{
 const {login,r,step,pose,leader,shot}=rig(t);
 const c=await login(),p=c.player,f=p.data.field,s=c.sites[5];
 r.ctx.earn(p,6000,'测试启动金');
 const before=p.cash;
 function buy(opts){
   const order=f.order,m={t:'field.buy',order,...opts};
   c.write(m).write(m);assert.equal(f.order,order+1);step(410)
 }
 buy({kind:'gun',gun:'storm'});
 buy({kind:'ammo',gun:'storm',packs:6});
 buy({kind:'vest',id:1});
 assert.deepEqual([p.cash,f.ammo.storm,f.armor],[before-4320,280,50]);
 pose(c,s,64);step(430);
 shot(c,leader(s),'storm');step(6550,100);
 assert.deepEqual([p.hp,f.armor,f.ammo.storm],[66,0,279]);
 buy({gun:'aid'});
 assert.equal(p.hp,80);assert.equal(p.cash,before-4345);
 c.write({t:'quit'});step(65000);
 const back=(await login()).player;
 assert.deepEqual([back.cash,back.hp,back.data.field.armor,back.data.field.ammo.storm],[before-4345,80,0,279])
});
