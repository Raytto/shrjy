import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {EventEmitter} from 'node:events';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import {characterFields as catalog,validCharacter} from '../hosting/online/character.mjs';

const maxRow=[1,...Object.values(catalog).map(f=>f.values.length-1)];
const minRow=maxRow.map((_,i)=>i===0?1:0);
class Tab extends EventEmitter {
 constructor(r,join){super();this.readyState=1;this.bufferedAmount=0;this.received={};r.socket(this);this.write('join',{ver:1,costumes:1,...join})}
 send(raw){const m=JSON.parse(raw);this.received[m.t]=m}
 write(t,args){this.emit('message',Buffer.from(JSON.stringify({t,...args})),false)}
 close(){if(this.readyState===1){this.readyState=3;this.emit('close',1006)}}
 terminate(){this.close()}
}
function lab(t){
 const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'character-'));
 const file=join(dir,'players.sqlite');
 let now=1810000000000,accounts,r;
 const clock=()=>now;
 openAccounts(dir,{},clock).close();
 const db=new DatabaseSync(file);
 db.exec("DROP TABLE character_styles; INSERT INTO users(id,identity,nick,name,avatar,cash,data,updated) VALUES('a','a','a','a',5,213,'{}',1),('b','b','b','b',3,940,'{}',1)");
 db.close();
 function open(){
   accounts=openAccounts(dir,{},clock);
   r=room({...accounts,enter:id=>accounts.load(id)},{},{clock})
 }
 open();
 t.after(()=>{r.close();rmSync(dir,{force:true,recursive:true,maxRetries:4})});
 return {tab:ticket=>new Tab(r,{ticket}),resume:resume=>new Tab(r,{resume}),tick:()=>now+=1000,
  restart(){r.close();now+=5000;open()},get accounts(){return accounts},file}
}
test('B1 catalog rejects every bad index and version, leaves no implicit wardrobe slots',()=>{
 assert.ok(validCharacter(maxRow));assert.ok(validCharacter(minRow));
 for(const r of [null,'no',{},[],[...maxRow,1],maxRow.slice(0,-1),[2,...maxRow.slice(1)]])assert.equal(validCharacter(r),false);
 for(const f of Object.values(catalog))if(f.colors)assert.equal(f.colors.length,f.values.length);
 for(let i=1;i<maxRow.length;i++)for(const n of [-1,1.1,NaN,null,true,'1',maxRow[i]+1])assert.equal(validCharacter(maxRow.with(i,n)),false);
});
test('existing and new players see the same B1 parts after a live change, a reconnect and a restart',t=>{
 const l=lab(t),a=l.tab('a'),b=l.tab('b');
 assert.equal(a.received.welcome.me.look,undefined);
 a.write('character.set',{id:'b',parts:maxRow,revision:0,cash:888,kit:{shoes:1}});
 for(const c of [a,b])assert.deepEqual(c.received['character.saved'],{t:'character.saved',id:'a',look:maxRow,lookRev:1});
 assert.equal(l.accounts.load('b').look,undefined);
 const key=a.received.welcome.resume;
 a.close();const back=l.resume(key);
 assert.deepEqual(back.received.welcome.me.look,maxRow);
 l.tick();back.write('presence',{playing:true});back.write('character.set',{parts:minRow,revision:1});
 assert.equal(back.received['character.error'].why,'closed');
 l.restart();
 const again=l.tab('a');
 assert.deepEqual(again.received.welcome.me.look,maxRow);
 const seen=l.tab('b').received.welcome.roster.find(o=>o.id==='a');
 assert.deepEqual(seen.look,maxRow);
 assert.equal(seen.cash,undefined);
 const p=l.accounts.load('a');assert.equal(p.avatar,5);assert.equal(p.cash,213);assert.deepEqual(p.data,{});
});
test('malformed, stale and repeated writes, locked database and unreadable old style are recoverable',t=>{
 const l=lab(t),a=l.tab('a'),submit=(parts,revision)=>{l.tick();a.write('character.set',{parts,revision})};
 const fail=why=>assert.equal(a.received['character.error'].why,why);
 submit('x',0);fail('invalid');submit(maxRow,0);submit(maxRow,0);
 assert.equal(l.accounts.load('a').lookRev,1);
 submit(minRow,0);fail('conflict');
 const audit=new DatabaseSync(l.file);
 try{
  audit.exec('BEGIN IMMEDIATE');submit(minRow,1);fail('storage');audit.exec('ROLLBACK');
  assert.deepEqual(l.accounts.load('a').look,maxRow);submit(minRow,1);
  assert.equal(l.accounts.load('a').lookRev,2);
  audit.exec("UPDATE character_styles SET parts='bad' WHERE player='a'");
  assert.equal(l.accounts.load('a').look,undefined);
  submit(maxRow,2);
  assert.deepEqual(l.accounts.load('a').look,maxRow)
 }finally{audit.close()}
});
test('street generator repeats the same identity without reading global randomness or altering items',()=>{
 const source=readFileSync(new URL('../src/people/catalog.js',import.meta.url),'utf8');
 const lib=new Function('entries',source.replace('/*@character-fields*/{}','entries')+';return WardrobeB')({ ...catalog });
 const distinct=new Set();
 for(let i=0;i<1200;i++){
  const cast=lib.generate('n'+i,i%lib.jobs.length),v=lib.encode(cast);
  assert.deepEqual(lib.decode(v),cast);assert.ok(validCharacter(v));assert.deepEqual(lib.generate('n'+i,i%lib.jobs.length),cast);
  distinct.add(v.toString())
 }
 assert.ok(distinct.size>1150);
 for(const [,p] of lib.looks)assert.ok(validCharacter(lib.encode(lib.identity(p))))
});
