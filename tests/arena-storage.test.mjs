import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {EventEmitter} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {ranking,publicRating,publicRow} from '../hosting/online/arena-rating.mjs';
import {arenaPool} from '../hosting/online/arena-pool.mjs';
import {room} from '../hosting/online/room.mjs';

const base=1800000000000;
const sample=(n=0)=>({at:base+n*1000,total:30,place:1,kills:6,humanKills:3,monsters:2,seconds:653,cause:'最后生还'});
function accountLab(t){
 const dir=mkdtempSync(join(tmpdir(),'arena-storage-')),file=join(dir,'players.sqlite');
 openAccounts(dir,{},()=>base).close();
 const old=new DatabaseSync(file);
 old.exec(`DROP TABLE balance_log; CREATE TABLE balance_log(seq INTEGER PRIMARY KEY,player TEXT NOT NULL,at INTEGER NOT NULL,
   delta INTEGER NOT NULL,balance INTEGER NOT NULL,detail TEXT NOT NULL);
   INSERT INTO balance_log VALUES(1,'a',${base},10,50,'legacy')`);
 old.close();
 const accounts=openAccounts(dir,{},()=>base+5000),audit=new DatabaseSync(file);
 t.after(()=>{audit.close();accounts.close();rmSync(dir,{force:true,recursive:true,maxRetries:3})});
 for(const id of ['a','b'])audit.prepare('INSERT INTO users(id,identity,nick,name,avatar,cash,updated) VALUES(?,?,?,?,0,50,?)').run(id,id,id,id,base);
 const p=id=>({id,x:0,y:0,z:0,a:0,cash:50,data:{},ledger:[]});
 return {accounts,audit,a:p('a'),b:p('b')}
}
function apply(p,delta){
 p.cash+=delta;p.ledger.push([base+5000,delta,p.cash,'event'])
}
test('WAL lock retains two player states and ledger until one atomic commit, including identical legitimate rows',t=>{
 const {accounts,audit,a,b}=accountLab(t);
 assert.equal(accounts.journal,'wal');
 assert.deepEqual(accounts.history('a'),[[10,'legacy',base]]);
 apply(a,10);apply(a,-10);apply(a,10);apply(b,-12);
 audit.exec('BEGIN IMMEDIATE');
 assert.throws(()=>accounts.flush([a,b]),/locked/);
 assert.throws(()=>accounts.arena.finish(a.id,'m0',sample()),/locked/);
 assert.equal(a.ledger.length,3);
 assert.equal(accounts.history(a.id).length,1);
 assert.equal(accounts.load(a.id).cash,50);
 audit.exec('ROLLBACK');
 accounts.flush([a,b]);accounts.flush([a,b]);
 assert.equal(a.ledger.length+b.ledger.length,0);
 assert.equal(accounts.load(a.id).cash,60);
 assert.equal(accounts.load(b.id).cash,38);
 assert.deepEqual(accounts.history(a.id).map(e=>e[0]),[10,-10,10,10]);
 assert.deepEqual(accounts.history(b.id).map(e=>e[0]),[-12]);
 assert.equal(audit.prepare('SELECT count(distinct receipt) AS n FROM balance_log').get().n,4);
 const row=accounts.arena.finish(a.id,'m0',sample());
 audit.exec('BEGIN IMMEDIATE');
 assert.deepEqual(accounts.arena.finish(a.id,'m0',sample(3)),row);
 assert.equal(accounts.arena.profile(a.id).played,1);
 audit.exec('ROLLBACK')
});
test('rollback mid-batch with rowid reuse does not mistake a different ledger entry for a receipt',t=>{
 const {accounts,audit,a,b}=accountLab(t);
 apply(a,5);apply(b,9);
 audit.exec("CREATE TRIGGER trip BEFORE INSERT ON balance_log WHEN NEW.player='b' BEGIN SELECT RAISE(ROLLBACK,'temporary fault'); END");
 assert.throws(()=>accounts.flush([a,b]),/temporary fault/);
 assert.equal(accounts.load(a.id).cash,50);
 assert.equal(accounts.history(a.id).length,1);
 audit.exec("DROP TRIGGER trip; INSERT INTO balance_log(player,at,delta,balance,detail) VALUES('a',"+base+",1,51,'different')");
 accounts.flush([a,b]);
 assert.deepEqual(accounts.history('a').map(r=>r[0]),[5,1,10]);
 assert.equal(accounts.load('b').cash,59)
});
test('lost COMMIT acknowledgements are resolved from the journal, never doubled',t=>{
 const {accounts,audit,a}=accountLab(t);
 const exec=DatabaseSync.prototype.exec;
 let interrupted=0;
 t.mock.method(DatabaseSync.prototype,'exec',function(sql){
   const result=exec.call(this,sql);
   if(sql==='COMMIT'){interrupted++;throw Error('ack lost')}
   return result
 });
 apply(a,20);
 accounts.flush([a]);assert.equal(a.ledger.length,0);
 assert.equal(accounts.history('a').length,2);
 assert.equal(accounts.load('a').cash,70);
 const old=accounts.arena.finish(a.id,'r1',sample(1));
 assert.deepEqual(accounts.arena.finish(a.id,'r1',{...sample(2),place:30}),old);
 assert.equal(accounts.arena.profile(a.id).score,98);
 assert.equal(audit.prepare('SELECT COUNT(*) n FROM arena_history').get().n,1);
 assert.equal(interrupted,2)
});
test('a missed receipt read then a new transaction recovers only previously uncommitted entries',t=>{
 const {accounts,audit,a}=accountLab(t);
 const exec=DatabaseSync.prototype.exec;
 const statements=Object.getPrototypeOf(audit.prepare('SELECT 1')),get=statements.get;
 let fail=true,check=false;
 t.mock.method(DatabaseSync.prototype,'exec',function(sql){
   const result=exec.call(this,sql);
   if(fail&&sql==='COMMIT'){fail=false;check=true;throw Error('uncertain commit')}
   return result
 });
 t.mock.method(statements,'get',function(...args){
   if(check){check=false;throw Error('receipt unavailable')}
   return get.apply(this,args)
 });
 apply(a,5);
 assert.throws(()=>accounts.flush([a]),/receipt unavailable/);
 assert.equal(a.ledger.length,1);
 apply(a,-3);accounts.flush([a]);
 assert.equal(accounts.load(a.id).cash,52);
 assert.deepEqual(accounts.history('a').map(r=>r[0]),[-3,5,10])
});
test('a new rating never outlives a failed history write, pages and opponent split survive rollback and migration',t=>{
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 db.exec(`CREATE TABLE arena_history(seq INTEGER PRIMARY KEY, player TEXT NOT NULL, match TEXT NOT NULL, at INTEGER NOT NULL,
   total INTEGER NOT NULL, place INTEGER NOT NULL, kills INTEGER NOT NULL, monsters INTEGER NOT NULL,
   seconds INTEGER NOT NULL, points INTEGER NOT NULL, score INTEGER NOT NULL, cause TEXT NOT NULL,
   reason TEXT NOT NULL, practice INTEGER NOT NULL, UNIQUE(player,match));
   INSERT INTO arena_history VALUES(1,'a','legacy',${base},30,1,5,8,60,0,0,'old','?',0)`);
 const r=ranking(db);
 assert.equal(r.profile('a').rows[0].humanKills,null);
 db.exec("CREATE TRIGGER trip BEFORE INSERT ON arena_history BEGIN SELECT RAISE(ROLLBACK,'temporary fault'); END");
 assert.throws(()=>r.finish('a','m1',sample(1)),/temporary fault/);
 assert.equal(r.profile('a').played,0);
 db.exec('DROP TRIGGER trip');
 for(let n=1;n<=22;n++){
   const row=r.finish('a','m'+n,{...sample(n),humanKills:n%7});
   assert.equal(publicRow(row).score,undefined);
   assert.deepEqual(r.finish('a','m'+n,sample(0)),row)
 }
 assert.equal(r.profile('a').score,22*98);assert.equal(r.profile('a').wins,22);
 const pages=[-3,1,99].map(i=>publicRating(r.profile('a',i)));
 assert.deepEqual(pages.map(v=>v.page),[0,1,2]);
 assert.deepEqual(pages.map(v=>v.rows.length),[10,10,3]);
 const all=pages.flatMap(p=>p.rows);
 assert.equal(new Set(all.map(v=>v.at)).size,23);
 assert.equal(all.at(-1).humanKills,null);assert.equal(all[2].humanKills,20%7);
 assert.ok(all.every(v=>v.score===undefined&&v.humanKills<=v.kills));
 assert.equal(r.profile('b').total,0)
});

function matchLab(t){
 const db=new DatabaseSync(':memory:');
 let time=base,verified=0,closed=false;
 const arena=ranking(db);
 const pool=arenaPool({arena,enter:id=>{verified++;return {id,name:id,avatar:0}}},{clock:()=>time,matchWait:300});
 class Link extends EventEmitter{
   readyState=1;bufferedAmount=0;messages=[];
   constructor(id,mode='match'){
     super();pool.socket(this);
     if(mode==='resume'){this.write({t:'join',resume:id,zones:1,ver:1});return}
     this.write({t:'queue'});this.write({t:'join',ticket:id,zones:1,ver:1});
     if(mode==='match'&&this.last('arena.profile'))this.match()
   }
   match(){this.write({t:'arena.match',outfit:{hat:'bucket'}});if(this.last('welcome'))this.ack()}
   ack(){this.write({t:'presence',playing:true,hidden:false,input:true})}
   write(o){if(this.readyState===1)this.emit('message',Buffer.from(JSON.stringify(o)),false)}
   last(type){return this.messages.findLast(o=>o.t===type)}
   send(s){if(typeof s==='string')this.messages.push(JSON.parse(s))}
   ping(){this.emit('pong')}
   close(code=1000){if(this.readyState===1){this.readyState=3;this.emit('close',code)}}
   terminate(){this.close(1006)}
 }
 function close(){if(!closed){closed=true;pool.close()}}
 t.after(()=>{close();db.close()});
 function tick(ms){time+=ms;pool.tick()}
 function start(){
   const a=new Link('a'),b=new Link('b');tick(500);
   const game=[...pool.rooms][0].ctx.modules.arena;
   assert.equal(game.stats.phase,'playing');
   for(const bot of game.bots.bots.values())bot.hp=0;
   return {a,b,game}
 }
 return {arena,pool,Link,start,close,tick,verified:()=>verified}
}
test('locker profile, paging and style retry only their operation without reconsuming a ticket',t=>{
 const {arena,pool,Link,tick,verified}=matchLab(t);
 const read=arena.profile,save=arena.saveStyle;
 let fail=true;
 arena.profile=(...args)=>{if(fail){fail=false;throw Error('transient read')}return read(...args)};
 const a=new Link('a','locker');
 assert.equal(a.last('arena.profile'),undefined);
 tick(201);assert.equal(a.last('arena.profile').name,'a');
 fail=true;a.write({t:'arena.history',page:1});tick(201);
 assert.equal(a.messages.filter(m=>m.t==='arena.profile').length,2);
 fail=true;
 arena.saveStyle=(...args)=>{if(fail){fail=false;throw Error('busy')}return save(...args)};
 a.match();assert.equal(pool.rooms.size,0);
 tick(201);assert.equal(a.last('welcome').me.id,'a');
 assert.equal(pool.rooms.size,1);assert.equal(verified(),1);
 assert.equal(read('a').outfit.hat,'bucket')
});
test('a lost welcome can reattach to the existing match but a confirmed session cannot be stolen',t=>{
 const {Link,pool}=matchLab(t);
 const a=new Link('a'),key=a.last('welcome').resume;a.terminate();
 const b=new Link(key,'resume');assert.ok(b.last('welcome').rejoin);b.terminate();
 const c=new Link(key,'resume');assert.ok(c.last('welcome').rejoin);c.ack();
 const d=new Link(key,'resume');assert.equal(d.readyState,3);
 assert.equal(c.readyState,1);assert.equal(pool.players.size,1)
});
test('a committed result with failed profile read survives all humans leaving, and no new match races pending points',t=>{
 const {arena,pool,Link,start,tick}=matchLab(t);
 const {a,b,game}=start();
 const save=arena.finish,read=arena.profile;
 const entries=[];
 let busy=true;
 arena.finish=(id,key,outcome)=>{
   entries.push([id,key,{...outcome}]);
   if(id==='b'&&busy)throw Error('write busy');
   return save(id,key,outcome)
 };
 arena.profile=(id,n)=>{if(id==='a'&&busy)throw Error('profile busy');return read(id,n)};
 b.write({t:'quit'});assert.equal(game.pending,2);
 assert.equal(game.stats.phase,'done');
 assert.equal(read('a').total,1);assert.equal(read('b').total,0);
 a.write({t:'quit'});tick(251);
 assert.equal(pool.rooms.size,1);
 const next=new Link('b','locker');
 assert.equal(next.last('arena.profile'),undefined);
 busy=false;tick(501);
 assert.equal(pool.rooms.size,0);assert.equal(game.pending,0);
 assert.equal(read('a').score,98);assert.equal(read('a').wins,1);
 assert.equal(read('b').total,1);assert.equal(read('b').played,1);
 assert.equal(next.last('arena.profile').history.total,1);
 for(const who of ['a','b']){
   const outcomes=entries.filter(e=>e[0]===who);
   assert.ok(outcomes.length>1);
   for(const row of outcomes)assert.deepEqual(row,outcomes[0])
 }
});
test('shutdown performs a last recovery attempt and reports any still unconfirmed records',t=>{
 const {arena,start,close}=matchLab(t);
 const {b,game}=start();const save=arena.finish;
 const messages=[];t.mock.method(console,'error',(...args)=>messages.push(args.join(' ')));
 let release=false;
 arena.finish=(id,...args)=>{if(!release||id==='b')throw Error('busy');return save(id,...args)};
 b.write({t:'quit'});assert.equal(game.pending,2);
 release=true;close();
 assert.equal(arena.profile('a').total,1);
 assert.equal(arena.profile('b').total,0);
 assert.equal(messages.filter(s=>s.includes('unconfirmed results 1')).length,1)
});

for(const exit of ['tick','disconnect','quit'])test('a genuine SQLite lock on street '+exit+' is retried without duplicating cash or reloading stale data',t=>{
 const {accounts,audit}=accountLab(t);
 let time=base;
 const log=[];t.mock.method(console,'error',(...args)=>log.push(args[0]));
 const r=room({...accounts,enter:id=>accounts.load(id),close(){}},{},{clock:()=>time});
 class Wire extends EventEmitter{
   readyState=1;bufferedAmount=0;events=[];
   constructor(){super();r.socket(this);this.write({t:'join',ver:1,ticket:'a'})}
   write(m){this.emit('message',Buffer.from(JSON.stringify(m)),false)}
   send(s){this.events.push(JSON.parse(s))}
   ping(){this.emit('pong')}
   close(){if(this.readyState===1){this.readyState=3;this.emit('close',1000)}}
   terminate(){this.close()}
 }
 try{
   const ws=new Wire(),p=ws.player;
   assert.ok(r.ctx.earn(p,21,'ranked prize'));
   audit.exec('BEGIN IMMEDIATE');
   if(exit==='tick')r.tick();
   if(exit==='disconnect')ws.terminate();
   if(exit==='quit'){
     ws.write({t:'quit'});
     const early=new Wire();
     assert.equal(early.readyState,3);assert.ok(!early.player)
   }
   assert.equal(accounts.load('a').cash,50);assert.equal(p.ledger.length,1);
   assert.equal(log.filter(s=>s==='Street save pending').length,1);
   audit.exec('ROLLBACK');
   time+=1100;r.tick();time+=300;r.tick();
   assert.equal(accounts.load('a').cash,71);assert.equal(p.ledger.length,0);
   assert.deepEqual(accounts.history('a').map(e=>e[0]),[21,10]);
   if(exit==='quit')assert.equal(new Wire().player.cash,71)
 }finally{
   if(audit.isTransaction)audit.exec('ROLLBACK');
   r.close()
 }
});
