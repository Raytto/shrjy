// Real SQLite, lobby, arena queue and browser join packets. Only transport
// and the verified identity source are replaced. No public sockets or SMS.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import {arenaPool} from '../hosting/online/arena-pool.mjs';
import {characterFields,validCharacter} from '../hosting/online/character.mjs';
import {racketRules} from '../hosting/online/racket-rules.mjs';
import field from '../hosting/online/field.mjs';
import orbs from '../hosting/online/orbs.mjs';

const old=[1,1,5,4,3,8,7,2,7,6,11,4,9,9],fox=old.with(7,4),rabbit=old.with(7,5),pup=old.with(7,6);
const fallback=old.with(7,0),read=path=>readFileSync(new URL('../src/'+path,import.meta.url),'utf8');
const catalog=read('people/catalog.js').replace('/*@character-fields*/{}','fieldsFromServer');
const wardrobe=fields=>Function('fieldsFromServer',catalog+'\nreturn WardrobeB')(fields);
const previous=structuredClone(characterFields);
previous.hat.values=previous.hat.values.slice(0,4);
const current=wardrobe(characterFields),legacy=wardrobe(previous);
const client=read('online/session.js');
const connect=Function('inArena','ticket','resume',[
  'let socket,wire,mesh,connectingAt,out; const StreetStart={ready:true},window={parkOnline:{}};',
  client.slice(client.indexOf('function connect('),client.indexOf('function finish(why)')),
  'connect(ticket,!!resume,{readyState:1,send:s=>out=JSON.parse(s)});return out'
].join('\n'));

class Tab extends EventEmitter {
  constructor(target,id,{modern=true,resume,arena=false}={}){
    super();this.readyState=1;this.bufferedAmount=0;this.inbox={};
    target.socket(this);
    if(arena&&!resume)this.write('queue');
    const message=connect(arena,id,resume);
    assert.equal(message.costumes,1);
    if(!modern)delete message.costumes;
    this.write('join',message)
  }
  send(s){if(typeof s==='string'){const m=JSON.parse(s);this.inbox[m.t]=m}}
  write(t,body={}){this.emit('message',Buffer.from(JSON.stringify({t,...body})),false)}
  close(code=1006){if(this.readyState===1){this.readyState=3;this.emit('close',code)}}
  terminate(){this.close()}
  ping(){}
  get me(){return this.inbox.welcome.me}
  peer(id){return this.inbox.welcome.roster.find(p=>p.id===id)}
}

function fixture(t,factories={}){
  const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'animal-character-'));
  const file=join(dir,'players.sqlite');
  let now=1810000000000,db,street,pool;
  const clock=()=>now;
  openAccounts(dir,{},clock).close();
  const seed=new DatabaseSync(file);
  try{
    const insert=seed.prepare('INSERT INTO users(id,identity,nick,name,avatar,cash,data,updated) VALUES(?,?,?,?,?,?,?,?)');
    for(const id of ['a','b','c'])insert.run(id,id,id,id,5,213,'{"legacy":37}',now);
    seed.prepare('INSERT INTO character_styles(player,revision,parts) VALUES(?,?,?)').run('a',9,JSON.stringify(old))
  }finally{seed.close()}
  function open(){
    db=openAccounts(dir,{},clock);
    const store={...db,enter:id=>db.load(id)};
    street=room(store,factories,{clock});pool=arenaPool(store,{clock})
  }
  function close(){pool.close();street.close()}
  open();
  t.after(()=>{close();rmSync(dir,{recursive:true,force:true,maxRetries:4})});
  return {
    join:(id,options)=>new Tab(street,id,options),
    arena:(id,options)=>new Tab(pool,id,{arena:true,...options}),
    restart(){close();now+=3000;open()},
    change(tab,parts,revision){
      now+=800;
      tab.write('character.set',{id:'b',parts,revision,cash:9999,price:100,avatar:0})
    },
    get ctx(){return street.ctx},
    get db(){return db},
    check(look,lookRev){
      const user=db.load('a');
      assert.equal(user.cash,213);assert.equal(user.avatar,5);
      assert.equal(user.data.legacy,37);assert.deepEqual(db.history('a'),[]);
      assert.deepEqual(user.look,look);assert.equal(user.lookRev,lookRev);
      const audit=new DatabaseSync(file,{readOnly:true});
      try{
        const row=audit.prepare("SELECT revision,parts FROM character_styles WHERE player='a'").get();
        assert.equal(row.revision,lookRev);assert.deepEqual(JSON.parse(row.parts),look)
      }finally{audit.close()}
    }
  }
}

test('B1 keeps all thirteen original numeric fields and adds only the three hat indices',()=>{
  assert.deepEqual(Object.keys(characterFields),'sex face skin glasses hair dye hat cap top coat legs pants shoes'.split(' '));
  assert.deepEqual(Object.values(previous).map(f=>f.values.length),[2,6,6,4,9,8,4,8,7,12,5,10,10]);
  assert.deepEqual(characterFields.hat.values,['不戴帽','棒球帽','渔夫帽','针织帽','银杏狐','月白兔','花耳犬']);
  assert.deepEqual(current.costumes.map(([i,s])=>[i,s]),[[4,'银杏狐'],[5,'月白兔'],[6,'花耳犬']]);
  for(let i=0;i<=6;i++){
    const row=old.with(7,i);
    assert.ok(validCharacter(row)&&current.valid(row));assert.equal(legacy.valid(row),i<=3);
    assert.deepEqual(current.encode(current.decode(row)),row)
  }
  for(const hat of [7,-1,4.3,'5',null])assert.equal(validCharacter(old.with(7,hat)),false);
  for(let i=0;i<120;i++)assert.deepEqual(current.generate(i,i%12),legacy.generate(i,i%12));
});

test('all costumes survive saves, duplicate packets, live roster updates, restart and mixed-version resumes',t=>{
  const lab=fixture(t);
  let a=lab.join('a'),modern=lab.join('b'),prior=lab.join('c',{modern:false});
  lab.check(old,9);
  assert.deepEqual(a.me.look,old);assert.deepEqual(prior.peer('a').look,old);
  for(const [index,parts] of [fox,rabbit,pup].entries()){
    const rev=10+index;
    lab.change(a,parts,rev-1);
    for(const tab of [a,modern,prior]){
      assert.deepEqual(tab.inbox['character.saved'],{t:'character.saved',id:'a',look:tab===prior?fallback:parts,lookRev:rev})
    }
    lab.change(a,parts,rev-1);lab.check(parts,rev);
    const ticket=a.inbox.welcome.resume;
    a.close();a=lab.join('a',{modern:false,resume:ticket});
    assert.ok(a.inbox.welcome.rejoin&&legacy.valid(a.me.look));
    assert.deepEqual(a.me.look,fallback);assert.deepEqual(a.peer('a').look,fallback);
    assert.deepEqual(modern.inbox.arrived.p.look,parts);assert.deepEqual(prior.inbox.arrived.p.look,fallback);
    const next=a.inbox.welcome.resume;
    a.close();a=lab.join('a',{resume:next});
    assert.deepEqual(a.me.look,parts);assert.equal(a.me.lookRev,rev);
    lab.restart();a=lab.join('a');modern=lab.join('b');prior=lab.join('c',{modern:false});
    assert.deepEqual(a.me.look,parts);assert.deepEqual(modern.peer('a').look,parts);
    assert.deepEqual(prior.peer('a').look,fallback);lab.check(parts,rev);
    assert.equal(lab.db.load('b').look,undefined)
  }
});

test('legacy edits retain an unseen animal, allow a different hat, and reject malformed or stale writes',t=>{
  const lab=fixture(t),a=lab.join('a');
  lab.change(a,rabbit,9);
  a.write('quit');
  const prior=lab.join('a',{modern:false}),modern=lab.join('b');
  assert.ok(legacy.valid(prior.me.look));
  lab.change(prior,fallback,10);lab.check(rabbit,10);
  assert.deepEqual(prior.inbox['character.saved'].look,fallback);
  const shirt=fallback.with(10,3),real=rabbit.with(10,3);
  lab.change(prior,shirt,10);lab.check(real,11);
  assert.deepEqual(prior.inbox['character.saved'].look,shirt);
  assert.deepEqual(modern.inbox['character.saved'].look,real);
  for(const [row,rev,why] of [[old,10,'conflict'],[pup,11,'invalid'],[old.with(7,7),11,'invalid'],[old.slice(0,-1),11,'invalid']]){
    lab.change(prior,row,rev);lab.check(real,11);
    assert.deepEqual(prior.inbox['character.error'],{t:'character.error',look:shirt,lookRev:11,why})
  }
  const cap=shirt.with(7,1);
  lab.change(prior,cap,11);lab.check(cap,12);
  prior.write('presence',{playing:true});lab.change(prior,old,12);
  assert.equal(prior.inbox['character.error'].why,'closed');lab.check(cap,12);
  lab.restart();const back=lab.join('a');assert.deepEqual(back.me.look,cap);
  lab.change(back,pup,12);lab.change(back,fallback,13);lab.check(fallback,14)
});

test('arena locker, arena reconnect and return to street keep combat equipment and B1 independent',t=>{
  const lab=fixture(t),a=lab.join('a');
  lab.change(a,pup,9);a.write('quit');
  const outfit={weapon:'chair',hat:'sport',shirt:'#386ed2'};
  const oldArena=lab.arena('a',{modern:false});
  assert.deepEqual(oldArena.inbox['arena.profile'].look,fallback);
  oldArena.write('arena.match',{outfit});
  assert.deepEqual(oldArena.me.look,fallback);assert.equal(oldArena.me.hat,'sport');
  assert.equal(oldArena.me.cash,0);
  const b=lab.arena('b');b.write('arena.match',{outfit});
  assert.deepEqual(b.peer('a').look,pup);
  oldArena.write('character.set',{parts:old,revision:10});lab.check(pup,10);
  const resume=oldArena.inbox.welcome.resume;
  oldArena.close();const modern=lab.arena('a',{resume});
  assert.ok(modern.inbox.welcome.rejoin);assert.deepEqual(modern.me.look,pup);
  assert.equal(modern.me.shirt,outfit.shirt);assert.equal(modern.me.hat,outfit.hat);
  modern.write('quit');lab.restart();
  const profile=lab.arena('a');
  assert.deepEqual(profile.inbox['arena.profile'].look,pup);
  assert.deepEqual(profile.inbox['arena.profile'].history.outfit,outfit);
  profile.write('quit');
  const town=lab.join('a');
  assert.deepEqual(town.me.look,pup);assert.equal(town.me.hat,undefined);lab.check(pup,10)
});

test('tennis and saved player portraits project per receiver without rewriting the original B1',t=>{
  const lab=fixture(t,{field}),ctx=lab.ctx;
  ctx.modules.orbs=orbs(ctx,()=>0); // Guaranteed portrait capture for this attempt.
  const a=lab.join('a'),b=lab.join('b',{modern:false});
  lab.change(a,fox,9);
  const court=racketRules().sites[2],{x,z}=court;
  for(const [i,tab] of [a,b].entries()){
    tab.write('presence',{playing:true});
    assert.ok(ctx.teleport(ctx.players.get(tab.me.id),x+i,0,z,0))
  }
  a.write('racket.wait',{c:court.id,n:1});
  b.write('racket.join',{c:court.id,key:a.inbox['racket.waiting'].key});
  assert.deepEqual(a.inbox['racket.play'].roster[0].look,fox);
  assert.deepEqual(b.inbox['racket.play'].roster[0].look,fallback);
  b.write('racket.leave',{c:court.id});
  const key='crowd:nportrait',look=[4,0,0,5,0xf5b57e,0x36263c,0x18253c,0,'',0];
  b.write('orbs.capture',{seq:1,rev:0,x,y:0,z,type:'person',peer:'a',
    person:{id:'walker',key,name:'街坊',echo:true,color:0x28bf98,look}});
  assert.equal(b.inbox['orbs.result'].result,'caught');
  const bag=b.inbox['field.bag'];
  assert.equal(bag.patch,1);
  assert.deepEqual(bag.orbs.slots[0].character,fallback);
  assert.deepEqual(bag.orbs.slots[0].look,look);
  assert.deepEqual(ctx.players.get('b').data.field.orbs.slots[0].character,fox);
  lab.restart();
  assert.deepEqual(lab.db.load('b').data.field.orbs.slots[0].character,fox);
  const now=lab.join('b',{modern:false}),observer=lab.join('c'),older=lab.join('a',{modern:false});
  assert.deepEqual(now.inbox['field.bag'].orbs.slots[0].character,fallback);
  now.write('presence',{playing:true});
  const here=lab.ctx.players.get('b');
  now.write('orbs.release',{seq:2,rev:1,index:0,dst:{x:here.x,y:here.y,z:here.z,a:0}});
  assert.deepEqual(now.inbox['orbs.result'].item.character,fallback);
  assert.deepEqual(observer.inbox['orbs.restore'].item.character,fox);
  assert.deepEqual(older.inbox['orbs.restore'].item.character,fallback);
  lab.check(fox,10)
});
