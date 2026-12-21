// node --test tests/rongguang-room.test.mjs
// Four distinct accounts and a fifth waiting at the kerb. Off-network
// WebSocket-shaped clients exercise the room and its own SQLite profile.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdirSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import motor from '../hosting/online/motor.mjs';
import {byStyle,catalog,refill} from '../hosting/online/motor-market.mjs';

class Local extends EventEmitter{
  readyState=1;bufferedAmount=0;seq=0;seen=new Map();
  send(raw){const m=JSON.parse(raw);this.seen.set(m.t,m)}
  ping(){this.emit('pong')}
  post(t,data={}){this.emit('message',Buffer.from(JSON.stringify({t,...data})),false)}
  car(action,data){this.post('motor.'+action,{...data,seq:++this.seq})}
  close(){if(this.readyState!==3){this.readyState=3;this.emit('close')}}
  terminate(){this.close()}
}

test('Rongguang: doubled range with unchanged identifiers, tank and affordability',()=>{
  assert.equal(catalog.length,byStyle.size);assert.equal(byStyle.get(34).flight,'dragon');
  const van=byStyle.get(35);
  assert.deepEqual([van.price,van.seats,van.range,van.size,van.power,van.delivery],[48800,4,28000,50,'gas',28]);
  assert.equal(refill(van,25,'charge'),null);assert.deepEqual(refill(van,0,'fuel'),{add:100,cost:384});
  assert.ok(van.price>byStyle.get(16).price&&van.price<byStyle.get(28).price)
});

test('Rongguang: full car moves, fifth seat denied, wear and refuel persist across restarts',async t=>{
  const dir=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'rongguang');mkdirSync(dir,{recursive:true});
  const db=mkdtempSync(join(dir,'local-room-'));
  let time=1800000000000,world,accounts;
  function restart(){
    if(world)world.close();
    time+=65000;
    const clock=()=>time;
    accounts=openAccounts(db,{async send(){},async verify(){return true}},clock);
    world=room(accounts,{motor},{clock});
  }
  function advance(){time+=250;world.tick()}
  async function signIn(n){
    const phone='1392900000'+n;
    await accounts.auth('send',{phone},'fixture');
    let a=await accounts.auth('verify',{phone,code:'198642'},'fixture');
    if(a.proof)a=await accounts.auth('register',{proof:a.proof,name:'同车'+n,avatar:n},'fixture');
    const c=new Local();world.socket(c);c.post('join',{ticket:a.ticket,ver:1});
    c.post('presence',{playing:true,input:false,hidden:false});
    assert.ok(c.player);return c
  }
  restart();t.after(()=>world.close());
  const all=[];for(let n=1;n<=5;n++)all.push(await signIn(n));
  const [owner,friend,,,extra]=all,p=owner.player,style=35,spec=byStyle.get(style);
  const first={style,x:p.x-4,y:p.y,z:p.z,a:0};
  const start=p.cash;
  owner.car('buy',first);assert.equal(p.cash,start);assert.ok(!p.data.motor.garage[35]);
  world.ctx.earn(p,55000,'本机驾驶测试');owner.car('buy',first);
  const after=start+55000-spec.price;
  const id=owner.seen.get('motor.ok').id;
  owner.car('buy',first);assert.equal(p.cash,after);
  all.slice(1).forEach((q,i)=>world.ctx.teleport(q.player,first.x+1.89,first.y,first.z+i*.8-1,0));
  friend.car('board',{id});assert.ok(!friend.player.ride,'owner reserves the driver seat');
  all.forEach((q,i)=>{q.car('board',{id});if(i<4)assert.equal(q.player.ride?.seat,i)});
  assert.ok(!extra.player.ride,'full van');
  extra.car('deliver',first);assert.equal(extra.player.cash,start);
  friend.car('wear',{id,hp:23});assert.equal(p.data.motor.garage[35].hp,100);
  owner.car('wear',{id,hp:91.25});
  for(let k=1;k<=12;k++){
    advance();owner.post('pos',{x:first.x,y:first.y,z:first.z-k*3,a:0,shift:p.shift});
    for(const q of all.slice(1,4))q.post('pos',{x:0,y:0,z:0,a:0,shift:q.player.shift});
    advance();
    for(const q of all.slice(1,4))assert.deepEqual([q.player.x,q.player.z],[p.x,p.z])
  }
  assert.equal(p.z,first.z-36);
  for(const q of all.slice(1,4))q.car('exit',{id});
  owner.car('exit',{id,hp:91.25});
  const saved=structuredClone(p.data.motor.garage[35]);
  assert.equal(saved.hp,91.25);assert.ok(saved.fuel<100&&saved.fuel>99);
  restart();
  const again=await signIn(1),u=again.player;
  assert.deepEqual(u.data.motor.garage[35],saved);assert.equal(u.cash,after);
  again.car('deliver',{style,x:u.x+4,y:u.y,z:u.z,a:0});
  const returned=again.seen.get('motor.car').car;
  assert.deepEqual([returned.style,returned.hp,returned.fuel],[35,saved.hp,saved.fuel]);
  assert.equal(u.cash,after-28);
  const query={style,site:null,id:returned.id};
  again.car('rates',query);
  const {repair,fill}=again.seen.get('motor.rates');
  assert.ok(repair>0&&fill>0);
  again.car('service',{...query,action:'repair',price:repair});
  again.car('service',{...query,action:'fill',price:fill});
  assert.equal(u.cash,after-28-repair-fill);
  restart();
  const final=(await signIn(1)).player;
  assert.deepEqual(final.data.motor.garage[35],{hp:100,fuel:100,color:spec.color});
  assert.equal(final.cash,after-28-repair-fill)
});
