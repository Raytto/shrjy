// Actual neighbourhood modules, in-process sockets, a temporary SQLite
// store, and a deterministic room clock. No test control is sent to clients.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdtempSync,realpathSync,rmSync} from 'node:fs';
import {join,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {campusField} from '../hosting/online/campus-field.mjs';
import {campusRound} from '../hosting/online/campus-cs-sim.mjs';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import field from '../hosting/online/field.mjs';
import motor from '../hosting/online/motor.mjs';
import activity from '../hosting/online/activity.mjs';
const W=campusField(),names=Array.from({length:8},(_,i)=>'玩家'+i);
class Tab extends EventEmitter {
 constructor(r,access){
  super();this.events=[];this.readyState=1;this.bufferedAmount=0;
  r.socket(this);this.write('join',{ver:1,...access});assert(this.player);
  this.write('presence',{playing:true,input:true});this.player.nextSpawn=Infinity
 }
 send(line){this.events.push(JSON.parse(line))}
 write(t,data={}){this.emit('message',Buffer.from(JSON.stringify({t,...data})),false)}
 last(t){return this.events.findLast(m=>m.t===t)}
 ping(){this.emit('pong')}
 close(){if(this.readyState===1){this.readyState=3;this.emit('close',1006)}}
 terminate(){this.close()}
 signup(){
  this.write('campus.info');const ticket=this.last('campus.info').ticket;
  this.write('campus.join',{ticket});return ticket
 }
}
function setup(t){
 let time=1800000000000;
 const clock=()=>time,parent=realpathSync(process.env.CWW_JOB_RUNTIME||tmpdir());
 const dir=mkdtempSync(join(parent,'campus-room-'));
 const acc=openAccounts(dir,{async send(){},async verify(_,code){return code==='103702'}},clock);
 const r=room(acc,{motor,field,activity},{clock});
 let stopped=false;
 function stop(){if(!stopped){r.close();stopped=true}}
 t.after(()=>{
  stop();
  const path=realpathSync(dir);
  assert.equal(dirname(path),parent);assert.match(basename(path),/^campus-room-[\w-]+$/);
  rmSync(path,{recursive:true,maxRetries:4})
 });
 async function login(i=1,fund=500){
  const phone='139710000'+String(i).padStart(2,'0');
  await acc.auth('send',{phone},'mock'+i);
  let proof=await acc.auth('verify',{phone,code:'103702'},'mock'+i);
  if(proof.proof)proof=await acc.auth('register',{proof:proof.proof,name:'参赛'+i,avatar:i%6},'mock'+i);
  const tab=new Tab(r,{ticket:proof.ticket});
  if(fund)assert(r.ctx.earn(tab.player,fund,'测试启动金'));
  r.ctx.teleport(tab.player,W.site.x,.08,W.site.z+i*.4,Math.PI/2,true);
  return tab
 }
 function step(ms=100){while(ms>0){const n=Math.min(ms,100);ms-=n;time+=n;r.tick()}}
 return {r,acc,step,login,stop}
}
test('A 区八处出生点分散，均可徒手取得第一把枪，专属物资可达且开赛前不能抢跑',()=>{
 assert.equal(W.starts.length,8);assert.equal(W.items.length,40);
 for(const a of W.starts){
  assert.ok(W.free(a.x,a.z,.75));assert(W.gap(a,{x:0,z:0})<164);
  for(const b of W.starts)if(a!==b)assert(W.gap(a,b)>36)
 }
 for(const p of W.items)assert(W.free(p.x,p.z,.74));
 for(const seed of [1,2,52,748]){
  const sim=campusRound(names,seed);
  assert.equal(new Set(sim.heroes.map(p=>p.x+'/'+p.z)).size,8);
  for(const p of sim.heroes)assert.equal(sim.act(p.idx,'pick'),false);
  for(let j=0;j<16;j++)sim.tick(.25);
  for(const p of sim.heroes){
   assert(sim.act(p.idx,'pick'));
   assert.equal(sim.act(p.idx,'pick'),false);assert.equal(p.ammo,W.guns[p.gun].size)
  }
  assert.equal(sim.supplies.size,W.items.length-8)
 }
});
test('射击使用服务器计时、角度和建筑遮挡，护甲、换弹、急救、旧输入和移动上限各自独立',()=>{
 const sim=campusRound(names,743);for(let i=0;i<16;i++)sim.tick(.25);
 const [a,b]=sim.heroes;
 Object.assign(a,{x:0,z:0,gun:2,ammo:3,stock:40});
 Object.assign(b,{x:70,z:0,armour:75,med:1});
 const shot={u:0,v:0,seq:1,a:Math.PI/2,pitch:0,fire:true,power:1e9};
 assert(sim.input(0,shot));assert(!sim.input(0,shot));
 assert(!sim.input(0,{...shot,u:1000,seq:2}));
 assert(!sim.input(0,{...shot,pitch:NaN,seq:3}));
 sim.tick(.13);assert.equal(b.hp,100);assert.equal(b.armour,75);assert.equal(a.ammo,2);
 b.x=7;sim.tick(.14);assert.equal(b.hp,92);assert.equal(b.armour,60);
 sim.tick(.22);assert.equal(a.ammo,1);assert.equal(b.hp,92);
 assert(sim.act(0,'reload'));assert(sim.act(1,'heal'));
 for(let i=0;i<10;i++)sim.tick(.2);
 assert.equal(a.ammo,18);assert.equal(a.stock,23);assert.equal(b.hp,100);assert.equal(b.med,0);
 const before={...a};
 assert(sim.input(0,{...shot,u:1,v:1,fire:false,fast:true,seq:4}));sim.tick(.25);
 assert(W.gap(before,a)<=9*.25+.0001);
 for(let i=0;i<10;i++){
  sim.input(1,{u:1,v:0,fire:false,a:0,pitch:0,seq:i});sim.tick(.25)
 }
 assert(W.free(b.x,b.z));assert(b.x<10)
});
test('圈外按秒扣血，圈心继续收缩到零，护甲不能抵扣区域伤害',()=>{
 const sim=campusRound(names,24);
 for(const p of sim.heroes)Object.assign(p,{x:0,z:sim.side*49,armour:75});
 const a=sim.heroes[0];a.x=67;a.z=-sim.side*130;
 for(let i=0;i<100;i++)sim.tick(.25);
 const hp=a.hp;
 for(let i=0;i<4;i++)sim.tick(.25);
 assert(Math.abs(hp-a.hp-4)<1e-4);assert.equal(a.armour,75);
 for(let i=0;i<600&&!sim.done;i++)sim.tick(.25);
 assert(sim.done);assert(sim.time>151);assert.equal(sim.ranked[0].cause,'zone');
 assert.equal(sim.ranked.at(-1).rank,1);assert.equal(sim.ranked.length,8)
});
test('1–7 名真人均按八席补齐 NPC，机器人能获取装备、移动与淘汰，比赛在终圈后必定结束',()=>{
 let botKills=0;
 for(let n=1;n<8;n++)for(const seed of [3,41,1921]){
  const sim=campusRound(names.slice(0,n),seed);
  assert.equal(sim.heroes.filter(p=>p.bot).length,8-n);
  assert(!sim.input(n,{seq:0,u:0,v:0,a:0,pitch:0}));
  const bot=sim.heroes[n],before={...bot};
  for(let i=0;i<28;i++)sim.tick(.25);
  assert(bot.gun&&W.gap(before,bot)>.25);
  for(let i=0;i<650&&!sim.done;i++)sim.tick(.25);
  botKills+=sim.heroes.filter(p=>p.bot).reduce((a,p)=>a+p.kills,0);
  assert(sim.done);assert.equal(sim.left,1);
  assert.deepEqual(sim.ranked.map(r=>r.rank),[8,7,6,5,4,3,2,1]);
  assert.equal(new Set(sim.ranked.map(r=>r.idx)).size,8);
  for(const p of sim.heroes)assert(W.free(p.x,p.z,.43))
 }
 assert(botKills>0)
});
test('余额不足、重复报名、旧票及重复取消均不重复记账，赛前掉线与维护退款',async t=>{
 const {r,acc,login,step}=setup(t),a=await login(),b=await login(2,0);
 b.signup();assert.equal(b.player.cash,50);assert(!b.last('campus.info').signed);
 const ticket=a.signup(),enrolled=a.last('campus.info');assert(enrolled.signed);
 a.write('campus.join',{ticket});assert.equal(a.player.cash,450);
 a.write('campus.cancel',{id:'wrong'});assert.equal(a.player.cash,450);
 a.write('campus.cancel',{id:enrolled.registered});assert.equal(a.player.cash,550);
 a.write('campus.cancel',{id:enrolled.registered});a.write('campus.join',{ticket});
 assert.equal(a.player.cash,550);assert(!a.player.data.campusEntry);
 a.signup();const p=a.player;step(300);
 assert.equal(acc.load(p.id).cash,450);assert.equal(acc.load(p.id).data.campusEntry.fee,100);
 const resume=p.resume;a.close();step(300);
 assert.equal(acc.load(p.id).cash,550);assert(!acc.load(p.id).data.campusEntry);
 const back=new Tab(r,{resume});back.signup();step(22000);assert(back.last('campus.begin'));
 r.ctx.modules.campus.shutdown();step(300);assert.equal(back.last('campus.result').cause,'shutdown');
 assert.equal(acc.load(p.id).cash,550);assert(!acc.load(p.id).data.campusEntry);
 r.ctx.modules.campus.shutdown();step(300);
 assert.equal(acc.history(p.id).filter(([n])=>n===100).length,3)
});
test('旧存档兼容与上次进程异常退出的报名退款只执行一次',async t=>{
 const {r,acc,login,step}=setup(t),a=await login();
 const p=a.player;
 p.data.legacyToken={unrelated:[10,2,'街区旧记录']};
 p.data.field.parcels=17;p.hp=p.data.field.hp=65;p.data.field.ammo.pulse=11;
 r.ctx.save(p);step(400);
 const old=structuredClone(acc.load(p.id).data);
 r.ctx.modules.campus.join(p);assert.deepEqual(p.data.legacyToken,old.legacyToken);assert.equal(p.cash,550);
 p.data.campusEntry={v:1,fee:100,id:'previous.process'};r.ctx.pay(p,100,'A 区真人 CS · 报名');step(400);
 r.ctx.modules.campus.join(p);r.ctx.modules.campus.join(p);step(400);
 const stored=acc.load(p.id);
 assert.equal(stored.cash,550);assert.equal(stored.data.field.ammo.pulse,11);assert.equal(stored.data.field.hp,65);
 assert.equal(stored.data.field.parcels,17);assert.deepEqual(stored.data.legacyToken,old.legacyToken);
 assert(!stored.data.campusEntry)
});
test('观众不能进入、接收比赛帧、代操作或改变参赛者生命，乘客连同司机、车辆原样分流',async t=>{
 const {r,login,step}=setup(t),a=await login(1),watch=await login(2),driver=await login(3),pass=await login(4);
 const {ctx}=r,q={x:W.cx,y:.06,z:W.cz-49,a:0};
 for(const v of [watch,driver,pass])ctx.teleport(v.player,q.x,q.y,q.z,q.a,true);
 driver.write('motor.claim',{...q,style:0,hp:100,color:0x441122,seq:1});
 const car=driver.player.ride?.id;assert.notEqual(car,undefined);
 pass.write('motor.board',{id:car,seq:1});assert.equal(pass.player.ride?.seat,1);
 const fuel=driver.last('motor.car').car.fuel;
 driver.signup();pass.signup();assert(!driver.last('campus.info').signed&&!pass.last('campus.info').signed);
 a.signup();step(21500);
 const m=a.last('campus.begin');assert.equal(m.players.filter(i=>i[1]).length,7);
 assert.equal(a.player.activity,'campus');
 for(const tab of [watch,driver,pass]){
  assert(!W.inside(tab.player));assert(!tab.last('campus.begin'));assert(!tab.last('campus.frame'))
 }
 assert.equal(driver.player.ride.id,car);assert.equal(pass.player.ride.id,car);
 assert.equal(driver.last('motor.car').car.fuel,fuel);assert.equal(pass.player.x,driver.player.x);
 const spectator=watch.player;
 ctx.teleport(spectator,q.x,0,q.z,0,true);assert(!W.inside(spectator));
 watch.write('pos',{shift:spectator.shift,...q});assert(!W.inside(spectator));
 const before={...driver.player};
 driver.write('pos',{...q,shift:driver.player.shift});step();
 assert.equal(driver.player.x,before.x);assert.equal(pass.player.x,before.x);
 const attack={x:a.player.x,y:a.player.y,z:a.player.z,a:a.player.a};
 ctx.teleport(spectator,attack.x-1,.05,attack.z,Math.PI/2,true);
 a.player.invuln=0;
 const daily=structuredClone(a.player.data.field),hp=a.player.hp;
 watch.write('field.punch',{rival:a.player.id,...attack});
 watch.write('field.shot',{rival:a.player.id,...attack,k:'pulse',seq:1});
 a.write('field.shot',{rival:spectator.id,...attack,k:'pulse',seq:2});
 a.write('motor.claim',{...attack,style:0,hp:100,color:0x112233,seq:2});
 a.write('pos',{...q,shift:a.player.shift});
 assert.equal(a.player.hp,hp);assert.deepEqual(a.player.data.field,daily);assert(!a.player.ride);
 assert.equal(a.player.x,attack.x);
 step(3500);
 watch.write('campus.action',{id:m.id,idx:m.idx,op:'pick'});
 watch.write('campus.input',{id:m.id,idx:m.idx,u:1,v:0,seq:5,a:0,pitch:0});
 step(200);
 const f=a.last('campus.frame');assert.equal(f.list[m.idx][5],0);
 assert.equal(f.list[m.idx][0],m.frame.list[m.idx][0]);
 a.write('campus.action',{op:'pick',id:m.id});step(200);assert(a.last('campus.frame').list[m.idx][5]);
 a.write('campus.leave',{id:m.id});a.write('campus.leave',{id:m.id});
 assert.equal(a.player.cash,450);assert(!a.player.activity&&!a.player.data.campusEntry);
 assert.deepEqual(a.player.data.field,daily);assert.equal(a.player.hp,hp);
 assert.equal(a.events.filter(e=>e.t==='campus.result').length,1);
 assert(watch.last('campus.info').open)
});
test('开赛后断线按退出处理，重连恢复街区，旧比赛操作不再生效',async t=>{
 const {r,login,acc,step}=setup(t),user=await login(),p=user.player;
 const resume=p.resume;
 user.signup();step(22000);
 const id=user.last('campus.begin').id;user.close();step(300);
 assert.equal(p.cash,450);assert(!p.activity&&!p.data.campusEntry);
 const again=new Tab(r,{resume});
 again.write('campus.leave',{id});again.write('campus.action',{id,op:'pick'});step(400);
 assert(!again.last('campus.begin')&&!again.last('campus.frame'));
 assert.equal(acc.load(p.id).cash,450);assert.equal(acc.history(p.id).filter(([n])=>n===-100).length,1)
});
test('八人满席提前开赛，持续缩圈排出前三，日常钱包各记一次，纳入真实账户持久化',async t=>{
 const {acc,login,step}=setup(t),tabs=[];
 for(let i=0;i<9;i++)tabs.push(await login(i+1));
 for(const a of tabs)a.signup();
 assert.equal(tabs[8].player.cash,550);assert(!tabs[8].last('campus.info').signed);
 step(2900);
 assert(!tabs[8].last('campus.begin'));
 const starts=tabs.slice(0,8).map(u=>u.last('campus.begin'));
 assert.equal(new Set(starts.map(m=>m.idx)).size,8);
 for(const m of starts)assert.equal(m.players.filter(i=>i[1]).length,0);
 step(165000);
 const ranking=tabs.slice(0,8).map(u=>[u,u.last('campus.result')]).sort((a,b)=>a[1].rank-b[1].rank);
 assert.deepEqual(ranking.map(([,m])=>m.rank),[1,2,3,4,5,6,7,8]);
 for(const [i,[u,m]] of ranking.entries()){
  const n=[1000,500,300][i]||0;
  assert.equal(m.cause,i?'zone':'won');assert.equal(m.award,n);
  assert.equal(u.player.cash,450+n);assert.equal(acc.load(u.player.id).cash,450+n);
  assert.equal(acc.history(u.player.id).filter(([,why])=>why.includes('真人 CS')).length,n?2:1);
  assert(!u.player.activity&&!u.player.data.campusEntry)
 }
});
