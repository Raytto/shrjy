import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter,once} from 'node:events';
import {mkdtempSync,rmSync,readFileSync,readdirSync,writeFileSync,unlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {WebSocket} from '../hosting/online/node_modules/ws/wrapper.mjs';
import {openAccounts,full} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import {createSite,officialOrigins} from '../hosting/online/server.mjs';
import field from '../hosting/online/field.mjs';
import {riverMenu} from '../hosting/online/river-menu.mjs';
import {streets} from '../hosting/online/streets.mjs';
import motor from '../hosting/online/motor.mjs';
import rubble from '../hosting/online/rubble.mjs';
import activity from '../hosting/online/activity.mjs';
const factories={field,motor,activity,rubble};
test('official origins must match the proxy host for account recall and arena upgrades',async t=>{
 const site=createSite({root:temp(t),origin:officialOrigins,sms:sms(),factories});
 t.closeRoom=()=>site.close();
 site.http.listen(0,'127.0.0.1');await once(site.http,'listening');
 const url='ws://127.0.0.1:'+site.http.address().port+'/online/ws?arena=1';
 const {request}=await import('node:http');
 assert.deepEqual(officialOrigins,['https://tfgta.com','https://shrjy.pangruitao.com']);
 for(const origin of [...officialOrigins,'https://example.invalid']){
  for(const host of ['shrjy.pangruitao.com','tfgta.com','example.invalid']){
   const allowed=officialOrigins.includes(origin)&&origin==='https://'+host;
   const code=await new Promise((ok,no)=>{
    const r=request({hostname:'127.0.0.1',port:site.http.address().port,path:'/online/recall',
      method:'POST',headers:{Host:host,Origin:origin,'Content-Type':'application/json','X-Real-IP':'127.0.0.1'}},res=>{
      res.resume();ok(res.statusCode)
    });r.on('error',no);r.end('{}');
   });
   assert.equal(code,allowed?200:403);
   const result=await new Promise((ok,no)=>{
    const w=new WebSocket(url,{origin,headers:{host},handshakeTimeout:3000});
    w.once('error',no);w.once('unexpected-response',(req,res)=>{res.resume();ok(res.statusCode);req.destroy()});
    w.once('open',()=>{ok(101);w.close(1000)});
   });
   assert.equal(result,allowed?101:403);
  }
 }
});
function temp(t){
 const root=mkdtempSync(join(tmpdir(),'game-room-'));
 t.after(()=>{try{t.closeRoom?.()}finally{rmSync(root,{force:true,recursive:true,maxRetries:3})}});
 return root
}
const sms=()=>({sent:0,checked:0,async send(){this.sent++},async verify(_,code){this.checked++;return code==='675924'}});
const number=n=>'1391111'+String(n).padStart(4,'0');
async function identify(a,n=1){
 const phone=number(n);
 await a.auth('send',{phone},'local'+Math.floor(n/10));
 const token=await a.auth('verify',{phone,code:'675924'},'local'+Math.floor(n/10));
 return token.proof?a.auth('register',{proof:token.proof,avatar:n%8,name:'街坊'+n},'local'):token
}
class Tab extends EventEmitter{
 constructor(r){super();this.readyState=1;this.bufferedAmount=0;this.events=[];r.socket(this)}
 send(text){this.events.push(JSON.parse(text))}
 last(t){return this.events.findLast(e=>e.t===t)}
 write(msg){this.emit('message',Buffer.from(JSON.stringify(msg)),false);return this}
 ping(){this.emit('pong')}
 close(){if(this.readyState===3)return;this.readyState=3;this.emit('close')}
 terminate(){this.close()}
 join(ticket){return this.write({t:'join',ver:1,ticket})}
 alive(input=true,hidden=false){return this.write({t:'presence',input,playing:true,hidden})}
}
function rig(t,mods=factories,options={}){
 let now=1800000000000;
 const root=temp(t),clock=()=>now,a=openAccounts(root,sms(),clock),r=room(a,mods,{clock,...options});
 let stopped=false;
 function close(){if(!stopped){r.close();stopped=true}}
 t.closeRoom=close;
 const step=ms=>{while(ms>10000){now+=10000;ms-=10000;r.tick()}now+=ms;r.tick()};
 return {a,r,clock,step,root,close,async login(n=1){return new Tab(r).join((await identify(a,n)).ticket).alive()}}
}
test('new user needs SMS and profile, no clear phone in storage, proof and ticket are single use',async t=>{
 const root=temp(t),provider=sms(),a=openAccounts(root,provider);
 assert.equal(a.journal,'wal');
 const phone=number(1);
 const use=(k,data)=>a.auth(k,data,'a');
 await assert.rejects(use('send',{phone:'test'}),/11/);
 await assert.rejects(use('register',{name:'来客',avatar:2}),/验证/);
 await use('send',{phone});
 await assert.rejects(use('send',{phone}),e=>e.status===429&&e.extra.retry>0);
 await assert.rejects(use('verify',{phone,code:'111111'}),/有误/);
 const {proof}=await use('verify',{phone:'+86'+phone,code:'675924'});
 await assert.rejects(use('verify',{phone,code:'675924'}),/获取/);
 for(const name of ['<script>',phone,'　','ＡｄＭｉｎ', '官方小明', 'a'])await assert.rejects(use('register',{name,proof,avatar:1}),/昵称/);
 await assert.rejects(use('register',{name:'春熙茶客',proof,avatar:8}),/头像/);
 const {ticket}=await use('register',{name:'春熙茶客',proof,avatar:0});
 await assert.rejects(use('register',{name:'春熙茶客2',proof,avatar:0}),/登录/);
 const user=a.enter(ticket);assert.equal(user.name,'春熙茶客');assert.equal(user.cash,50);
 assert.throws(()=>a.enter(ticket),/过期/);
 assert.equal(provider.sent,1);assert.equal(provider.checked,2);
 a.close();
 for(const file of readdirSync(root)){
   const body=readFileSync(join(root,file));
   for(const value of [phone,proof,ticket,'675924'])assert.equal(body.includes(value),false);
 }
 const b=openAccounts(root,provider);
 await assert.rejects(b.auth('send',{phone},'another'),/频繁/);b.close();
});
test('OTP cooldown, five failures, expiry, provider throttling and in-flight request deduplication',async t=>{
 let time=1800000000000,done;
 const provider=sms(),a=openAccounts(temp(t),provider,()=>time);
 t.closeRoom=()=>a.close();
 const login=(type,n,code)=>a.auth(type,{phone:number(n),code},'ip');
 await login('send',1);
 for(let i=0;i<5;i++)await assert.rejects(login('verify',1,'111111'),/有误/);
 await assert.rejects(login('verify',1,'675924'),/获取/);
 await login('send',2);time+=301000;
 await assert.rejects(login('verify',2,'675924'),/获取/);
 provider.send=()=>new Promise(r=>done=r);
 const p=login('send',3);
 await assert.rejects(login('send',3),/正在/);done();await p;
 provider.send=async()=>{throw Object.assign(Error(),{limited:true})};
 await assert.rejects(login('send',4),e=>e.status===429&&e.extra.retry===60);
});
test('sixty seats maximum, duplicate tabs, checks on nicknames, no private fields in public roster',async t=>{
 const {a,r,login,root,clock}=rig(t);
 const old=openAccounts(root,sms(),()=>clock()-7200000);
 const group=[];
 try{
   for(let i=0;i<3;i++){
     const saved=old.bind((await identify(old,i)).ticket);
     group.push(new Tab(r).join(a.recall(saved)).alive())
   }
 }finally{old.close()}
 for(let n=3;n<60;n++)group.push(await login(n));
 assert.equal(r.players.size,60);
 const ticket=(await identify(a,60)).ticket;
 const denied=new Tab(r).join(ticket);
 assert.equal(denied.last('bye').why,full);
 const message=group.at(-1).last('welcome');
 assert.ok(message.roster.length===60&&message.roster.every(p=>!('cash'in p)&&!('data'in p)));
 assert.equal(new Set(message.roster.map(p=>p.slot)).size,60);
 assert.ok(!JSON.stringify(group.at(-1).events).includes(number(9)));
 group[3].write({t:'quit'});assert.equal(r.players.size,59);
 assert.ok(group[0].last('left'));
 const replacement=await login(61);assert.equal(replacement.player.slot,3);
 assert.equal(r.players.size,60)
});
test('AFK, hidden and disconnected clients release seats even when the closing frame is missing',async t=>{
 const {step,r,login}=rig(t,{});
 const a=await login(1),b=await login(2),c=await login(3);
 b.alive(false,true);c.close();step(29900);assert.equal(r.players.size,3);
 step(101);assert.equal(r.players.size,2);
 step(90000);assert.match(b.last('bye').why,/后台/);
 step(420000);assert.match(a.last('notice').text,/挂机/);
 step(60000);assert.match(a.last('bye').why,/无操作/);assert.equal(r.players.size,0)
});
test('resumption rotates the secret, preserves role and disallows replay, fresh verification replaces stale tab',async t=>{
 const {r,step,login}=rig(t);
 const h=await login(),first=h.last('welcome'),id=h.player.id;
 h.close();step(4500);
 const next=new Tab(r).write({t:'join',ver:1,resume:first.resume});
 assert.equal(next.player.id,id);assert.equal(next.last('welcome').rejoin,true);
 assert.notEqual(next.last('welcome').resume,first.resume);
 const expired=new Tab(r).write({t:'join',ver:1,resume:first.resume});
 assert.match(expired.last('bye').why,/重新登录/);assert.equal(next.player.id,id);
 step(61000);const live=await login();
 assert.equal(live.player.id,id);assert.match(next.last('bye').why,/其他页面/);
 assert.equal(r.players.size,1)
});
test('positions and credits survive reopening the WAL database, far peers get fewer frames',async t=>{
 const {r,step,login,root,close,clock}=rig(t);
 const a=await login(1),b=await login(2),c=await login(3);
 const p=a.player,who=p.id;
 r.ctx.teleport(c.player,-810,.08,-1650,1);
 b.alive();
 for(let i=0;i<14;i++){step(100);a.write({t:'pos',x:p.x+.25,y:.08,z:192,a:1.4,shift:0})}
 const views=b.events.filter(e=>e.t==='frame');
 assert.ok(views.filter(e=>e.list.length===3).length<=2);assert.equal(views.at(-1).list.length,2);
 const old=p.x;
 a.write({t:'pos',x:31111,y:0,z:0,a:0,shift:0});
 a.write({t:'pos',x:12000,y:0,z:0,a:0,shift:0});
 assert.equal(p.x,old);assert.ok(a.last('warp').correct);
 assert.equal(r.ctx.pay(p,51,'预留'),false);
 assert.equal(r.ctx.pay(p,-3,'无效金额'),false);
 assert.equal(r.ctx.earn(p,180,'园区急件'),true);
 assert.equal(r.ctx.pay(p,23,'快车'),true);
 a.write({t:'quit'});close();
 const db=new DatabaseSync(join(root,'players.sqlite'),{readOnly:true});
 assert.equal(db.prepare('pragma quick_check').get().quick_check,'ok');
 assert.deepEqual(db.prepare('select balance from balance_log where player=? order by seq').all(who).map(r=>r.balance),[230,207]);db.close();
 const other=openAccounts(root,sms(),clock);
 const saved=other.load(who);assert.deepEqual(other.history(who).map(v=>v.slice(0,2)),[[-23,'快车'],[180,'园区急件']]);other.close();assert.equal(saved.pos.x,old);assert.equal(saved.cash,207);
});
test('world collision follows the destruction footprint, starter combat and drop credit are authoritative',async t=>{
 const {login,r,step}=rig(t);
 const a=await login(),b=await login(2),p=a.player;
 const geo=streets(r.ctx);
 assert.equal(geo.blocked(-118,191,.1),true);
 assert.equal(geo.blocked(p.x,p.z,p.y),false);
 const f=r.ctx.modules.field;
 const unit={id:888,x:p.x+3,z:p.z,y:p.y,kind:'web',hp:55,swing:Infinity,until:Infinity};
 f.creatures.set(unit.id,unit);
 const shoot=(s,seq,k='pulse')=>s.write({t:'field.shot',gun:k,seq,hit:unit.id,x:unit.x,y:1,z:unit.z});
 shoot(a,1,'shell');assert.equal(unit.hp,55);
 shoot(b,1);shoot(a,2);shoot(a,2);assert.equal(unit.hp,15);
 step(310);shoot(a,3);assert.equal(p.cash,60);assert.equal(b.player.cash,60);
 const item=[...f.loot.values()][0];assert.ok(item&&item.qty>0);
 const taken=()=>a.write({t:'field.take',id:item.id});
 taken();taken();assert.equal(a.events.filter(e=>e.t==='field.taken').length,1);assert.equal(f.loot.size,0);
 const left=p.data.field.ammo.pulse;
 for(let i=0;i<left+2;i++){step(305);shoot(a,i+10)}
 assert.equal(p.data.field.ammo.pulse,0);
 const before=p.cash;
 a.write({t:'field.buy',gun:'pulse',order:0});a.write({t:'field.buy',gun:'pulse',order:0});
 assert.equal(p.cash,before-15);assert.equal(p.data.field.ammo.pulse,20);
});
test('street bounties include milestones in the 10–1000 limit and a replay cannot pay twice',async t=>{
 const {login,r,step}=rig(t),a=await login(),p=a.player,f=r.ctx.modules.field;
 const cases=[['web',10],['moth',45],['pup',120],['ram',400],['glob',160],['pup',80],['web',10],['moth',45],['glob',160],['ram',1000]];
 for(const [i,[kind,amount]] of cases.entries()){
   step(310);
   const unit={id:980+i,x:p.x+3,z:p.z,y:p.y,kind,hp:1,swing:Infinity,until:Infinity};
   f.creatures.set(unit.id,unit);
   const shot={t:'field.shot',gun:'pulse',seq:i+1,hit:unit.id,x:unit.x,y:1,z:unit.z};
   const cash=p.cash;
   a.write(shot);a.write(shot);
   assert.equal(p.cash-cash,amount,kind);assert.equal(p.data.field.kills,i+1);
 }
});
test('courier orders pay on delivery only, restock and apartment require ownership',async t=>{
 const {login,r,step}=rig(t),a=await login(),p=a.player;
 a.write({t:'field.job',id:0});a.write({t:'field.job',id:5});
 assert.equal(p.data.field.job.id,0);step(6000);assert.equal(p.cash,50);
 r.ctx.teleport(p,-59.2,.08,267);step(500);step(500);assert.equal(p.cash,230);
 a.write({t:'field.home',id:0});assert.equal(p.data.field.home,null);
 r.ctx.earn(p,60000,'fixture');a.write({t:'field.home',id:0});a.write({t:'field.home',id:0});
 assert.equal(p.data.field.home,0);assert.equal(p.cash,1430);
 r.ctx.teleport(p,-410,.05,92);p.hp=51;a.write({t:'field.rest'});a.write({t:'field.rest'});
 assert.equal(p.hp,80);assert.equal(p.data.field.ammo.pulse,44)
});
test('HTTP and real socket handshake only on the same origin, invalid input never reaches SMS',async t=>{
 const origin='https://shrjy.pangruitao.com',provider=sms(),site=createSite({root:temp(t),origin,sms:provider,factories});
 t.closeRoom=()=>site.close();
 site.http.listen(0,'127.0.0.1');await once(site.http,'listening');
 const base='http://127.0.0.1:'+site.http.address().port;
 const post=(path,data,source=origin)=>fetch(base+'/online/'+path,{method:'POST',headers:{origin:source,'content-type':'application/json'},body:JSON.stringify(data)});
 assert.equal((await post('send',{phone:'123'})).status,400);
 const phone=number(4);
 assert.equal((await post('send',{phone},'https://other.invalid')).status,403);assert.equal(provider.sent,0);
 assert.equal((await post('send',{phone})).status,200);
 assert.equal((await post('send',{phone})).status,429);
 const {proof}=await (await post('verify',{phone,code:'675924'})).json();
 const {ticket}=await (await post('register',{proof,name:'天府街坊',avatar:4})).json();
 const ws=new WebSocket(base.replace('http:','ws:')+'/online/ws',{origin});
 await once(ws,'open');
 const result=once(ws,'message');ws.send(JSON.stringify({t:'join',ticket,ver:1}));
 const welcome=JSON.parse((await result)[0]);assert.equal(welcome.me.name,'天府街坊');
 assert.equal((await (await fetch(base+'/online/status')).json()).players,1);
 ws.send(JSON.stringify({t:'quit'}));await once(ws,'close');
 assert.equal(site.r.players.size,0)
});
test('returning player can step out of a rebuilt wall only at login, and gets a private bounded wallet',async t=>{
 const {r,step,login,a}=rig(t,{});
 const first=await login(1),other=await login(2);
 for(let i=0;i<15;i++)r.ctx.earn(first.player,10,'成都测试'+i);
 first.write({t:'quit'});
 step(61000);
 const returning=new Tab(r).join((await identify(a)).ticket);
 const prev=returning.player.x;
 const hello=returning.last('welcome');
 assert.equal(hello.recent.length,12);assert.deepEqual(hello.recent[0].slice(0,2),[10,'成都测试14']);
 assert.equal(JSON.stringify(other.events).includes('成都测试'),false);
 const shift=x=>returning.write({t:'landing',x,y:returning.player.y,z:returning.player.z});
 shift(prev+50);assert.equal(returning.player.x,prev+50);
 shift(prev+20);assert.equal(returning.player.x,prev+50);
 returning.write({t:'quit'});step(61000);
 const started=await login();
 started.write({t:'landing',x:prev+15,y:.08,z:191});
 assert.equal(started.player.x,prev+50)
});

test('interrupted meals expire without a bill, healing or replay on the next order',async t=>{
 const {r,step,login}=rig(t,{field}),a=await login(1),p=a.player,f=p.data.field;
 const [x,z,,,,cost]=riverMenu[1];
 p.hp=f.hp=45;p.nextSpawn=Infinity;
 const start=()=>{r.ctx.teleport(p,x,.05,z-1.7);step(420);a.write({t:'field.buy',kind:'meal',id:1,order:f.order});return f.order};
 const finish=order=>a.write({t:'field.mealAction',order,finish:true});
 const one=start();a.write({t:'field.mealAction',order:one,cancel:true});step(2600);finish(one);
 const two=start();r.ctx.teleport(p,x,.05,z+12);step(2610);finish(two);
 const three=start();step(13000);finish(three);
 const four=start();finish(one);finish(two);finish(three);step(2600);
 assert.deepEqual([p.cash,p.hp,f.order],[50,45,4]);finish(four);finish(four);
 assert.deepEqual([p.cash,p.hp],[50-cost,65])
});
test('river market requires a nearby walking player, charges once and clamps real health',async t=>{
 const {r,step,login}=rig(t,{field});
 const session=await login(1),p=session.player,f=p.data.field;
 const [x,z,,,title,cost,amount]=riverMenu[3];
 p.nextSpawn=Infinity;
 const buy=(id=3,order=f.order)=>{step(410);session.write({t:'field.buy',kind:'meal',id,order,price:0,amount:999})};
 const initial=p.cash;
 p.hp=f.hp=47;
 buy();assert.equal(p.cash,initial,'outside market');
 r.ctx.teleport(p,x,.06,z-1.67);
 buy(-1);buy(3.3);buy(999);assert.equal(p.cash,initial);
 p.ride={seat:0};buy();delete p.ride;assert.equal(p.cash,initial);
 const end=(order,cancel=false)=>session.write({t:'field.mealAction',order,cancel,finish:!cancel});
 buy();assert.deepEqual([p.cash,p.hp,f.order,f.hp],[initial,47,1,47]);
 const {ms,order}=session.last('field.eating');
 assert.equal(ms,2400);end(order);end(order);step(ms-100);
 assert.deepEqual([p.cash,p.hp],[initial,47],'early finishes do not skip the progress');
 step(110);end(order);
 assert.deepEqual([p.cash,p.hp,f.order,f.hp],[initial-cost,47+amount,1,47+amount]);
 assert.deepEqual(session.last('field.meal'),{t:'field.meal',id:3,order,amount});
 buy(3,0);buy();assert.equal(p.cash,initial-cost);
 step(12000);buy(3,0);assert.equal(p.cash,initial-cost);
 buy();step(ms+10);end(2);assert.equal(session.last('field.meal').amount,80-47-amount);
 assert.deepEqual([p.hp,p.cash,f.order],[80,initial-cost*2,2]);
 step(12000);buy();assert.equal(p.cash,initial-cost*2,'full health');
 p.hp=f.hp=65;p.cash=0;buy();assert.equal(p.hp,65,'no free meal');
 assert.equal(riverMenu.length,10);assert.equal(new Set(riverMenu.map(s=>s[4])).size,5);
 assert.equal(title,'蛋炒饭')
});

// Exercise the normal PvP -> ambulance -> landing chain at every new site.
test('south hospital street knockouts choose the nearest new entrance and shield it',async t=>{
 const {r,step,login}=rig(t,{field,motor});
 const attacker=await login(1),target=await login(2),p=attacker.player,v=target.player;
 p.nextSpawn=v.nextSpawn=Infinity;
 attacker.write({t:'field.buy',kind:'ammo',order:0,gun:'pulse'});
 let seq=0;
 const clinics=target.last('field.init').hospitals.filter(h=>h.id>10);
 assert.deepEqual(clinics.map(h=>h.id),[11,12,13,14,15]);
 for(const h of clinics){
   const x=h.x+Math.sin(h.a)*7,z=h.z-Math.cos(h.a)*7;
   assert(r.ctx.teleport(v,x,h.y,z,h.a));
   assert(r.ctx.teleport(p,x,h.y,z+1.8,0));
   step(15300);
   for(let i=0;i<5;i++){
     attacker.write({t:'field.shot',gun:'pulse',seq:++seq,x:v.x,y:v.y+1,z:v.z,rival:v.id});
     assert.equal(v.hp,i===4?80:64-16*i,h.name+' shot '+(i+1));
     step(300)
   }
   const scene=attacker.last('field.evacuate');
   assert.equal(scene?.id,v.id,h.name);
   assert.equal(scene.x,x);assert.equal(scene.z,z);
   assert.equal(v.x,h.x);assert.equal(v.z,h.z);assert.equal(v.hp,80);
   assert.equal(v.invuln,scene.at+15000);
   assert.equal(target.last('warp').shift,scene.shift+1)
 }
});
// Deterministic two-player checks with real WAL saves and one-shot tickets.
test('health, shopping and evacuation are authoritative and reconnect-safe',async t=>{
 const {r,step,login,root,a}=rig(t,{field,motor});
 const p1=await login(1),p2=await login(2),p=p1.player,v=p2.player;
 p.nextSpawn=v.nextSpawn=Infinity;
 const f=v.data.field;
 assert.equal(p1.last('welcome').me.hp,80);
 assert.equal(p2.last('field.init').hospitals.length,15);
 const fire=(seq,args)=>p1.write({t:'field.shot',gun:'pulse',seq,x:v.x,y:v.y+1,z:v.z,rival:v.id,...args});
 r.ctx.teleport(v,p.x+7,p.y,p.z);
 fire(1);assert.equal(v.hp,80,'protected before the first shot');
 r.ctx.earn(v,1000,'test');
 const buy=(kind,id,order,gun)=>p2.write({t:'field.buy',kind,id,order,gun});
 buy('vest',0,0);assert.equal(f.armor,30);assert.equal(v.cash,970);
 step(560);buy('vest',1,0);assert.equal(v.cash,970);
 step(560);buy('gun',undefined,1,'rapid');assert.equal(v.cash,290);assert.equal(f.ammo.rapid,36);
 step(560);buy('gun',undefined,2,'rapid');assert.equal(v.cash,290);
 step(15000);fire(2,{x:p.x+1});assert.equal(f.armor,30,'direct hit out of bounds');
 step(300);fire(3,{seq:1});assert.equal(f.armor,30,'no replay');
 assert.equal(p1.last('field.hit'),undefined,'no receipt for shield, miss or replay');
 const expected=[[0,16],[2,14],[16,0],[16,0],[16,0],[16,0],[14,0]];
 for(let i=4;i<=10;i++){
    step(300);fire(i);
    const ack=p1.last('field.hit'),hurt=p2.last('field.hurt');
    assert.deepEqual([ack.hpLoss,ack.armorLoss],expected[i-4]);
    assert.deepEqual([hurt.hpLoss,hurt.armorLoss,hurt.amount],[ack.hpLoss,ack.armorLoss,ack.hpLoss+ack.armorLoss]);
    assert.equal(ack.impactId,i-3);assert.equal(ack.amount,hurt.amount);
    if(i===4){assert.equal(f.armor,14);assert.equal(v.hp,80)}
    if(i===5){assert.equal(f.armor,0);assert.equal(v.hp,78)}
 }
 const scene=p1.last('field.evacuate');
 assert.equal(scene.id,v.id);assert.equal(scene.slot,v.slot);
 assert.equal(p2.last('field.evacuate'),undefined);
 assert.equal(p1.last('field.hit').hp,0);assert.ok(p1.last('field.hit').down);
 assert.equal(p2.last('field.hurt').hp,0);
 assert.equal(v.hp,80,'revived in the same shot, before the next tick');
 assert.equal(v.cash,218);assert.equal(p.cash,50,'PvP does not print currency');
 const d=h=>Math.hypot(h.x-scene.x,h.z-scene.z);
 const pt=p2.last('field.init').hospitals.sort((a,b)=>d(a)-d(b))[0];
 assert.equal(v.x,pt.x);assert.equal(v.z,pt.z);assert.equal(v.invuln,scene.at+15000);
 assert.equal(v.shift,scene.shift+1);
 assert.equal(p2.last('warp').shift,v.shift);
 p2.write({t:'pos',x:scene.x,y:scene.y,z:scene.z,a:scene.a,shift:scene.shift});
 fire(10);
 assert.equal(v.x,pt.x);assert.equal(v.z,pt.z);
 assert.equal(p1.events.filter(m=>m.t==='field.evacuate').length,1);
 const resume=p2.last('welcome').resume;p2.close();
 assert.equal(a.load(v.id).cash,218);assert.equal(a.load(v.id).data.field.hp,80);
 step(1300);const back=new Tab(r).write({t:'join',ver:1,resume}).alive();
 assert.equal(back.last('field.bag').rescue,undefined);
 assert.equal(v.hp,80);assert.equal(v.x,pt.x);assert.equal(v.z,pt.z);assert.equal(v.cash,218);
 assert.equal(v.data.field.rescue,undefined);assert.ok([0,36].includes(v.data.field.ammo.rapid));
 const [site]=a.loadWorld('street_drops');
 assert.equal(site.id,f.lastFall.id);assert.equal(site.items.find(o=>o.kind==='cash').qty,72);
 assert.equal(f.ammo.rapid+(site.items.find(o=>o.key==='rapid')?.qty||0),36);
 back.write({t:'quit'});assert.equal(a.load(v.id).data.field.hp,80);
 assert.equal(a.history(v.id).filter(x=>x[1]==='倒下掉落现金').length,1);
});
test('remembered device persists across restarts, can be revoked and renews on return',async t=>{
 const root=temp(t),provider=sms();let now=Date.now();
 let a=openAccounts(root,provider,()=>now);
 const info=await identify(a);
 const token=a.bind(info.ticket);const id=a.enter(info.ticket).id;
 assert.equal(a.recall('bogus'),null);
 a.saveWorld('rubble',{receipt:'test'});a.close();
 a=openAccounts(root,provider,()=>now);
 try{
   assert.deepEqual(a.loadWorld('rubble'),{receipt:'test'});
   for(let i=0;i<3;i++){
     now+=388*86400000;
     const ticket=a.recall(token);
     assert.equal(a.enter(ticket).id,id);
     assert.throws(()=>a.enter(ticket),/验证/);
   }
   const ticket=a.recall(token);a.forget(token);
   assert.throws(()=>a.enter(ticket),/验证/);assert.equal(a.recall(token),null);
   assert.equal(provider.sent,1);
   const second=await identify(a);
   const cookie=a.bind(second.ticket);
   now+=401*86400000;a.clean();assert.equal(a.recall(cookie),null);
   assert.ok(!readFileSync(join(root,'players.sqlite')).includes(Buffer.from(token)));
 }finally{a.close()}
});
test('HTTP remember uses a site-only HttpOnly cookie, forget ends only this device',async t=>{
 const root=temp(t),smsProvider=sms(),origin='https://shrjy.pangruitao.com';
 const site=createSite({root,sms:smsProvider,origin,factories:{field}});
 site.http.listen(0,'127.0.0.1');await once(site.http,'listening');
 const base='http://127.0.0.1:'+site.http.address().port;
 const post=async(path,m={},cookie='',from=origin)=>fetch(base+'/online/'+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:from,cookie},body:JSON.stringify(m)});
 try{
   const phone=number(7);
   await post('send',{phone});
   const {proof}=await (await post('verify',{phone,code:'675924'})).json();
   const reg=await post('register',{proof,name:'交子新友',avatar:1});
   const header=reg.headers.get('set-cookie');
   assert.match(header,/^__Host-shrjy_device=.{43}; Path=\/; Max-Age=34560000; Secure; HttpOnly; SameSite=Strict$/);
   const cookie=header.split(';')[0];
   assert.deepEqual(await (await post('recall')).json(),{login:true});
   assert.equal((await post('recall',{},cookie,'https://other.invalid')).status,403);
   const rec=await post('recall',{},cookie);const {ticket}=await rec.json();
   assert.ok(ticket);assert.ok(!ticket.includes(cookie.split('=')[1]));
   const tab=new Tab(site.r).join(ticket).alive();
   assert.equal(tab.last('welcome').me.name,'交子新友');
   await post('forget',{},'');assert.equal(site.r.players.size,1);
   const bye=await post('forget',{},cookie);assert.match(bye.headers.get('set-cookie'),/Max-Age=0/);
   assert.equal(site.r.players.size,0);assert.equal(smsProvider.sent,1);
   assert.deepEqual(await (await post('recall',{},cookie)).json(),{login:true});
 }finally{site.close()}
});
test('the eight-city delivery loop uses actual street entrances and pays the passport once, even after rejoining',async t=>{
 const {login,r,step}=rig(t);
 let a=await login(),p=a.player;
 const {routes,tourPaid}=a.last('field.init'),tour=routes.filter(v=>v[8]);
 assert.equal(tour.length,8);assert.equal(tourPaid,8000);
 for(let i=1;i<tour.length;i++)assert.deepEqual(tour[i-1].slice(4,7),tour[i].slice(1,4));
 let cash=50;
 for(const [index,leg] of [...tour,tour.at(-1)].entries()){
   const id=routes.indexOf(leg);
   r.ctx.teleport(p,leg[2],13,leg[3]);a.alive().write({t:'field.job',id});
   assert.equal(p.data.field.job.started,0);
   r.ctx.teleport(p,leg[2],.12,leg[3]);step(250);assert.ok(p.data.field.job.started);
   r.ctx.teleport(p,leg[5],-11,leg[6]);step(32000);assert.equal(p.cash,cash);
   if(index===4){
     a.write({t:'quit'});step(64000);
     a=await login();p=a.player;
     assert.equal(p.cash,cash);assert.equal(p.data.field.job.id,id);assert.equal(p.data.field.cityStamps,15)
   }
   r.ctx.teleport(p,leg[5],.1,leg[6]);step(300);step(420);
   cash+=leg[7]+(index===5?1500:0)+(index===7?tourPaid:0);
   assert.equal(p.cash,cash);assert.equal(p.data.field.job,null);
 }
 assert.equal(p.data.field.cityStamps,255);assert.equal(p.data.field.parcels,9)
});

test('a separate WAL row per temporary worksite, rollback on failure and hands-off expiry in an empty room',t=>{
 const root=temp(t),at=1800000000000,store=openAccounts(root,sms(),()=>at);
 const db=new DatabaseSync(join(root,'players.sqlite'));
 t.closeRoom=()=>db.close();
 const first=Object.freeze({k:'s-4.2',x:-42,z:30,v:1,s:1,g:1,life:60,born:at,end:at+60000,
   interruptions:0,resume:0,d:[0],f:[],mesh:null});
 const second=Object.freeze({...first,k:'s-5.2',s:2,x:-54});
 const save=rows=>store.saveWorld('rubble',{format:2,catalog:'chengdu-north-2',revision:2,rows});
 const read=()=>store.loadWorld('rubble').rows;
 try{
   save([first,second]);assert.deepEqual(read(),[first,second]);
   db.exec(`CREATE TRIGGER no_writes BEFORE UPDATE ON rubble_sites WHEN old.site='s-5.2'
            BEGIN SELECT RAISE(ABORT,'inject'); END`);
   const change=Object.freeze({...first,v:2,g:2,d:[0,1,2,3]});
   save([change,second]);assert.deepEqual(read(),[change,second]);
   assert.throws(()=>save([{...second,v:3}]),/inject/);
   assert.deepEqual(read(),[change,second]);
   db.exec('DROP TRIGGER no_writes');
 }finally{store.close()}
 let time=at;
 const a=openAccounts(root,sms(),()=>time);
 const r=room(a,{rubble},{clock:()=>time});
 try{
   assert.equal(r.ctx.modules.rubble.stats().pieces,5);
   time+=59000;r.tick();
   assert.equal(a.loadWorld('rubble').rows.length,2);
   time+=1700;r.tick();
   assert.equal(r.ctx.modules.rubble.stats().pieces,0);
   assert.equal(db.prepare('SELECT COUNT(*) AS n FROM rubble_sites').get().n,0);
   assert.equal(a.loadWorld('rubble').rows.length,0)
 }finally{r.close()}
});

test('street punch is short-range, facing-checked and rate limited',async t=>{
 const {r,step,login}=rig(t,{field,motor});
 const a=await login(1),b=await login(2),p=a.player,v=b.player;
 p.nextSpawn=v.nextSpawn=Infinity;
 const punch=()=>a.write({t:'field.punch',rival:v.id,x:v.x,y:v.y+1,z:v.z});
 step(16000);
 for(const d of [8,-2,2]){
   r.ctx.teleport(v,p.x+d*Math.sin(p.a),p.y,p.z-d*Math.cos(p.a));
   step(500);punch();punch();
   assert.equal(v.hp,d===2?67:80)
 }
 assert.equal(a.last('field.hit').id,v.id)
});

test('evacuation sites survive restart, reject distant or duplicate claims, and expire',async t=>{
 const {r,step,login,clock,root,close}=rig(t,{field,motor});
 const a=await login(1),b=await login(2),p=a.player,v=b.player;
 p.nextSpawn=v.nextSpawn=Infinity;
 r.ctx.earn(v,971,'fixture');
 r.ctx.teleport(v,p.x+7,p.y,p.z);
 step(16000);
 for(let seq=1;seq<=5;seq++){
   a.write({t:'field.shot',seq,gun:'pulse',x:v.x,y:v.y+1,z:v.z,rival:v.id});
   step(300)
 }
 assert.equal(v.cash,766);
 const mark=v.data.field.lastFall;
 assert.ok(mark&&mark.until>clock());
 a.write({t:'quit'});b.write({t:'quit'});close();
 let now=clock()+64000;
 const db=openAccounts(root,sms(),()=>now),room2=room(db,{field,motor},{clock:()=>now});
 t.closeRoom=()=>room2.close();
 const site=db.loadWorld('street_drops')[0],cash=site.items.find(i=>i.kind==='cash');
 assert.equal(site.id,mark.id);assert.equal(cash.qty,255);
 assert.equal(new Set(site.items.map(o=>o.x+','+o.z)).size,site.items.length);
 const observer=new Tab(room2).join((await identify(db,1)).ticket).alive();
 const owner=new Tab(room2).join((await identify(db,2)).ticket).alive();
 assert.equal(owner.last('field.bag').lastFall.id,site.id);
 const visit=(tab,o)=>room2.ctx.teleport(tab.player,o.x,o.y,o.z);
 const take=tab=>tab.write({t:'field.take',id:cash.id});
 visit(observer,{...cash,x:cash.x+50});take(observer);
 visit(owner,{...cash,y:cash.y+6});take(owner);
 assert.equal(observer.player.cash,50);assert.equal(owner.player.cash,766);
 visit(observer,cash);visit(owner,cash);
 take(observer);take(owner);take(observer);
 assert.equal(observer.player.cash,305);assert.equal(owner.player.cash,766);
 assert.equal(observer.events.filter(m=>m.t==='field.taken').length,1);
 now+=1000;room2.tick();
 assert.ok(!db.loadWorld('street_drops')[0].items.some(i=>i.id===cash.id));
 now=site.until+1;observer.alive();owner.alive();room2.tick();now+=1000;room2.tick();
 assert.deepEqual(db.loadWorld('street_drops'),[])
});
test('maintenance runs with active sockets, extends in five-minute increments and gates both modes',async t=>{
 const root=temp(t),file=join(root,'maintenance.json'),origin='https://shrjy.pangruitao.com';
 let now=Date.now();
 const site=createSite({root,origin,sms:sms(),factories,options:{clock:()=>now}});
 t.closeRoom=()=>site.close();
 site.http.listen(0,'127.0.0.1');await once(site.http,'listening');
 const base='http://127.0.0.1:'+site.http.address().port;
 const status=async()=> (await (await fetch(base+'/online/status')).json()).maintenance;
 const open=async path=>{
   const s=new WebSocket(base.replace('http:','ws:')+'/online/ws'+path,{origin}),events=[];
   s.on('message',data=>events.push(JSON.parse(data)));
   const closed=once(s,'close');
   await once(s,'open');return {s,events,closed}
 };
 const sockets=[await open(''),await open('?arena=1')];
 assert.equal(await status(),null);
 const startedAt=now;writeFileSync(file,JSON.stringify({startedAt}));
 function step(ms){now+=ms;site.service.check()}
 step(800);
 for(const {events,closed} of sockets){
   await closed;assert.equal(events[0].t,'maintenance');assert.equal(events[0].until,startedAt+300000)
 }
 for(const suffix of ['','?arena=1']){
   const {events,closed}=await open(suffix);await closed;
   assert.equal(events[0].t,'maintenance')
 }
 const res=await fetch(base+'/online/send',{method:'POST',headers:{origin,'content-type':'application/json'},body:'{}'});
 assert.equal(res.status,503);
 step(299200);assert.equal((await status()).until,startedAt+600000);
 step(300001);assert.equal((await status()).until,startedAt+900000);
 unlinkSync(file);step(800);assert.equal(await status(),null);
 const back=await open('');const reply=once(back.s,'message');back.s.send(JSON.stringify({t:'queue'}));
 assert.equal(JSON.parse((await reply)[0]).t,'queue');back.s.close();await back.closed
});
