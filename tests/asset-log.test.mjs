// node --test tests/asset-log.test.mjs. Local, disposable WAL, no accounts or network.
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,rmSync} from 'node:fs';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {assetTable} from '../hosting/online/asset-log.mjs';
import {EventEmitter} from 'node:events';
import {room} from '../hosting/online/room.mjs';
import motor from '../hosting/online/motor.mjs';
import field from '../hosting/online/field.mjs';

const base=1800000000000;
function setup(t){
 const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'asset-log-'));
 let now=base,db;
 const clock=()=>now,open=()=>openAccounts(root,{},clock);
 open().close();
 const audit=new DatabaseSync(join(root,'players.sqlite'));
 // A prior release with real content but without the private audit table.
 audit.exec('DROP TABLE asset_log');
 const original={field:{ammo:{pulse:8,rapid:5},kills:0,parcels:1,armor:4,home:null,hp:80,
   kit:{rev:1,items:{firstAid:2},wear:{bag:'canvas'}}},life:{homes:[],work:null,read:3},
   motor:{garage:{28:{fuel:62,hp:91,color:3294,mods:{wheel:1}}}}};
 const row=audit.prepare('INSERT INTO users(id,identity,nick,name,avatar,cash,data,updated) VALUES(?,?,?,?,0,50,?,?)');
 for(const id of ['a','b'])row.run(id,id,id,id,JSON.stringify(original),now);
 db=open();
 t.after(()=>{db.close();audit.close();rmSync(root,{recursive:true,force:true,maxRetries:3})});
 const player=id=>({...db.load(id),x:9,y:.2,z:-3,a:1,ledger:[],meshCity:true});
 const a=player('a'),b=player('b');
 function money(p,n){p.cash+=n;p.ledger.push([now,n,p.cash,'reward'])}
 return {a,b,audit,original,player,money,clock,get db(){return db},
   next(ms=5000){now+=ms},reopen(){db.close();db=open()}}
}
test('upgrade and quiet saves do not manufacture asset changes. A new login needs only the latest users row',t=>{
 const w=setup(t),{a,b,db,audit}=w;
 assert.equal(audit.prepare("SELECT sql FROM sqlite_master WHERE name='asset_log'").get().sql,assetTable.replace(' IF NOT EXISTS',''));
 assert.deepEqual(a.data,w.original);db.flush([a]);
 a.z=-400;a.data.receipts=[{id:'popup',title:'local-only'}];db.flush([a]);
 assert.deepEqual(db.assetHistory(a.id),[]);assert.equal(db.load(a.id).pos.z,-400);
 w.money(a,30);w.money(a,-30);db.flush([a]);
 assert.equal(db.history(a.id).length,2);assert.deepEqual(db.assetHistory(a.id),[]);
 b.meshCity=false;b.data.field.kills++;w.money(b,5);db.flush([b]);
 assert.equal(db.load(b.id).cash,55);assert.deepEqual(db.assetHistory(b.id),[]);
 a.data.field.kills++;a.data.field.ammo.rapid--;
 a.data.field.reserve={bolt:11};a.data.field.kit.items.firstAid=1;
 a.data.field.kit.wear.body='rider';a.data.field.home=2;
 a.data.life.homes=[4,7];a.data.life.shifts=3;
 a.data.motor.garage[28].mods.wheel=2;
 a.data.activity={pending:{kind:'race',paid:5,home:[1,2,3,4]}};
 a.data.campusEntry={v:1,fee:10};w.money(a,500);db.flush([a]);
 const [row]=db.assetHistory(a.id);assert.equal(row.cash,550);assert.equal(row.at,base);
 const {receipts,...assets}=a.data;assert.deepEqual(row.data,assets);
 a.data.receipts=[];a.x=155;a.a=2;db.flush([a]);db.flush([a]);
 assert.equal(db.assetHistory(a.id).length,1);
 w.reopen();const fresh=w.db.load(a.id);assert.equal(fresh.cash,a.cash);
 assert.deepEqual(fresh.data,a.data);assert.deepEqual(fresh.pos,{x:155,y:.2,z:-400,a:2});
 assert(!Object.hasOwn(fresh,'assetHistory'));assert.deepEqual(w.db.assetHistory(a.id),[row])
});
test('delta history restores nulls, deletes, additions, arrays and independent snapshots across paging and legacy writers',t=>{
 const w=setup(t),{a,db}=w,book=[];
 function save(){
   w.next();db.flush([a]);
   book.unshift({seq:book.length+1,at:w.clock(),cash:a.cash,data:structuredClone(a.data)})
 }
 a.data.field.kills=1;save();
 const f=a.data.field;
 f.home=0;f.reserve={bolt:20};delete f.ammo.rapid;a.data.life.homes.push(5);save();
 f.home=null;delete f.reserve;f.armor=0;delete f.kit.wear.bag;save();
 a.data.activity={pending:{paid:15}};save();
 delete a.data.activity;a.data.life.homes=[8,2];save();
 w.money(a,1);save();
 for(let i=0;i<260;i++){a.data.motor.garage[28].fuel=(9000-i)/100;save()}
 const saved=db.assetHistory(a.id,{limit:52});assert.equal(saved.length,50);
 saved[0].data.field.ammo.pulse=120;assert.equal(saved[1].data.field.ammo.pulse,8);
 for(let i=0;i<book.length;i+=17)assert.deepEqual(db.assetHistory(a.id,{before:book.length-i+1,limit:17}),book.slice(i,i+17));
 assert.deepEqual(db.assetHistory(a.id,{before:1}),[]);
 const wire=w.audit.prepare('SELECT seq,data FROM asset_log ORDER BY seq').all();
 for(const seq of [1,129,257])assert.equal(wire[seq-1].data[0],'{');
 assert.equal(wire[5].data,'[]');
 const bytes=wire.reduce((n,o)=>n+Buffer.byteLength(o.data),0),full=book.reduce((n,o)=>n+Buffer.byteLength(JSON.stringify(o.data)),0);
 t.diagnostic('History data only, '+book.length+' saves, '+bytes+' bytes vs '+full+' if repeated in full.');
 assert(bytes<full*.30);
 w.reopen();assert.deepEqual(w.db.assetHistory(a.id,{before:132,limit:12}),book.slice(book.length-131,book.length-119));
 const legacy=w.player(a.id);legacy.meshCity=false;legacy.data.field.kills=42;w.db.flush([legacy]);
 const rejoin=w.player(a.id);rejoin.data.field.ammo.pulse=2;w.db.flush([rejoin]);
 const recent=w.db.assetHistory(a.id,{limit:2});
 assert.deepEqual(recent[0].data,rejoin.data);assert.deepEqual(recent[1],book[0]);
 w.next(40*86400000);w.db.clean();assert.deepEqual(w.db.assetHistory(a.id,{limit:2}),recent)
});
test('asset log, wallets, loose items and two player saves roll back as a unit and recover only once',t=>{
 const w=setup(t),{a,b,db,audit}=w;
 const drops=[{id:'test',x:12,y:2,z:8,items:[]}];
 w.money(a,8);w.money(b,-10);b.data.field.kills=2;
 audit.exec("CREATE TRIGGER stop BEFORE INSERT ON asset_log WHEN new.player='b' BEGIN SELECT RAISE(ROLLBACK,'temporary'); END");
 assert.throws(()=>db.flush([a,b],drops),/temporary/);
 assert.equal(db.load(a.id).cash,50);assert.equal(db.load(b.id).data.field.kills,0);
 assert.equal(a.ledger.length,1);assert(!db.history(a.id).length);
 assert(!db.assetHistory(a.id).length);assert(!db.loadWorld('street_drops'));
 audit.exec('DROP TRIGGER stop; BEGIN IMMEDIATE');
 assert.throws(()=>db.flush([a,b],drops),/locked/);audit.exec('ROLLBACK');
 db.flush([a,b],drops);db.flush([a,b],drops);
 for(const p of [a,b]){
   assert.equal(db.load(p.id).cash,p.cash);assert.equal(db.history(p.id).length,1);
   assert.deepEqual(db.assetHistory(p.id),[{seq:1,at:base,cash:p.cash,data:p.data}])
 }
 assert.deepEqual(db.loadWorld('street_drops'),drops);
 assert.equal(audit.prepare('PRAGMA integrity_check').get().integrity_check,'ok')
});
test('ambiguous COMMIT replies preserve nonce de-duplication, including asset-only writes',t=>{
 const w=setup(t),{a,db}=w,exec=DatabaseSync.prototype.exec;
 let lose=true;
 t.mock.method(DatabaseSync.prototype,'exec',function(sql){
   const result=exec.call(this,sql);
   if(lose&&sql==='COMMIT'){lose=false;throw Error('missing acknowledgement')}
   return result
 });
 w.money(a,10);db.flush([a]);assert(!a.ledger.length);
 a.data.field.kills++;lose=true;
 assert.throws(()=>db.flush([a]),/acknowledgement/);
 db.flush([a]);w.money(a,10);db.flush([a]);
 assert.deepEqual(db.history(a.id).map(row=>row[0]),[10,10]);
 assert.deepEqual(db.assetHistory(a.id).map(row=>[row.cash,row.data.field.kills]),[[70,1],[60,1],[60,0]])
});

test('a driver disconnecting between a position and the next tick saves fuel, wallet and location in one private transaction',t=>{
 const w=setup(t),{audit,db}=w;
 audit.prepare('UPDATE users SET cash=7000000,data=?,pos=? WHERE id=?')
   .run('{}',JSON.stringify({x:4,z:4,y:0,a:0,mapEpoch:1}),'a');
 const r=room({...db,enter:id=>db.load(id),close(){}},{field,motor},{clock:w.clock});
 const tab=new EventEmitter(),events=[];
 const send=(t,args={})=>tab.emit('message',Buffer.from(JSON.stringify({t,...args})),false);
 Object.assign(tab,{readyState:1,bufferedAmount:0,ping:()=>tab.emit('pong'),
   send:s=>events.push(JSON.parse(s)),close(){this.readyState=3;this.emit('close')},terminate(){this.close()}});
 r.socket(tab);
 try{
   send('join',{zones:1,city:1,ticket:'a',ver:1});send('presence',{playing:true});
   send('motor.buy',{seq:1,style:28,x:4,y:0,z:4,a:0});
   const id=events.find(e=>e.t==='motor.ok').id;
   send('motor.board',{seq:2,id});
   const wallet=tab.player.cash;
   r.ctx.earn(tab.player,30,'job');r.ctx.pay(tab.player,3,'ride');
   function step(n){while(n-->0){w.next(100);r.tick()}}
   step(49);assert(!db.assetHistory('a').length);assert(!events.some(m=>m.t==='asset.sync'));
   step(3);
   const first=db.assetHistory('a');assert.equal(first.length,1);
   assert.equal(first[0].cash,wallet+27);assert.equal(first[0].data.motor.garage[28].fuel,100);
   assert.equal(events.filter(m=>m.t==='asset.sync').length,1);
   assert.equal(db.history('a').length,3);
   send('pos',{n:20,shift:tab.player.shift,x:354,y:0,z:4,a:0,trip:430,cash:99999999,kills:999});
   tab.close();
   const latest=db.load('a');
   assert.equal(latest.pos.x,354);assert.equal(latest.data.motor.garage[28].fuel,98.51);
   assert.equal(latest.cash,wallet+27);assert.equal(latest.data.field.kills,0);
   assert.deepEqual(db.assetHistory('a').map(o=>o.data.motor.garage[28].fuel),[98.51,100]);
   assert(!events.some(m=>JSON.stringify(m).includes('asset_log')))
 }finally{r.close()}
 w.reopen();
 const after=w.db.load('a');
 assert.equal(after.data.motor.garage[28].fuel,98.51);
 assert.equal(after.pos.x,354);assert.equal(w.db.assetHistory('a').length,2)
});
