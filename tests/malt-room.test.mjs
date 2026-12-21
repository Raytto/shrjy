// No public accounts, messages or ports. The street room, wallet schema,
// authentication tickets and SQLite transactions are the production code.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdtempSync,realpathSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,basename} from 'node:path';
import {room} from '../hosting/online/room.mjs';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {maltSites} from '../hosting/online/malt-sites.mjs';
import field from '../hosting/online/field.mjs';

const site=maltSites().sites[0];
class Counter extends EventEmitter{
 constructor(room,ticket,city){
   super();
   this.events=[];this.req=0;this.readyState=1;this.bufferedAmount=0;
   room.socket(this);
   this.write({t:'join',ver:1,zones:1,city,ticket});
   assert(this.player);
   this.write({t:'presence',playing:true,input:true})
 }
 send(raw){this.events.push(JSON.parse(raw))}
 write(msg){this.emit('message',Buffer.from(JSON.stringify(msg)),false)}
 call(op,fields={}){
   const req=++this.req;
   this.write({t:'malt.'+op,site:site.id,req,flavor:'red',...fields});
   return this.events.findLast(r=>r.t==='malt.reply'&&r.req===req)
 }
 ping(){this.emit('pong')}
 close(code=1006){if(this.readyState!==3){this.readyState=3;this.emit('close',code)}}
 terminate(){this.close()}
}
function store(t){
 let now=1800000000000,db,r;
 const clock=()=>now,root=realpathSync(process.env.CWW_JOB_RUNTIME||tmpdir());
 const folder=realpathSync(mkdtempSync(join(root,'malt-room-'))),keys=new Map();
 function start(){
   db=openAccounts(folder,{async send(){},async verify(_,v){return v==='753461'}},clock);
   r=room(db,{field},{clock})
 }
 start();
 t.after(()=>{
   try{r.close()}finally{
     assert.equal(dirname(folder),root);assert.match(basename(folder),/^malt-room-[a-z0-9]+$/i);
     rmSync(folder,{recursive:true,force:true,maxRetries:3})
   }
 });
 async function login(i,city=1){
   if(keys.has(i))return new Counter(r,db.recall(keys.get(i)),city);
   const phone='1550004000'+i;
   await db.auth('send',{phone},'loopback');
   const {proof}=await db.auth('verify',{phone,code:'753461'},'loopback');
   const {ticket}=await db.auth('register',{proof,name:'糖客'+i,avatar:i},'loopback');
   keys.set(i,db.bind(ticket));return new Counter(r,ticket,city)
 }
 function walk(c,p=site,d=1.85){
   assert(r.ctx.teleport(c.player,p.x+p.s*d,0,p.z+p.c*d,-p.dir*Math.PI/2,true));
   return c
 }
 return {login,walk,get db(){return db},get r(){return r},advance(ms=900){now+=ms},restart(){r.close();start()}}
}
test('cart quotes and balances stay private, paid orders survive a reconnect without charging twice',async t=>{
 const h=store(t),a=await h.login(1),b=await h.login(2,0),id=a.player.id;
 const rows=()=>h.db.history(id).filter(([v])=>v===-5);
 const quote=h.walk(a).call('quote');
 assert.equal(quote.kind,'quote');assert.equal(quote.cash,50);
 const ticket=quote.ticket;
 h.walk(b);
 assert(!JSON.stringify(b.events).includes(ticket));
 assert.equal(b.call('buy',{ticket}).why,'expired');
 h.walk(a,site,-1.95);
 assert.equal(a.call('buy',{ticket,x:site.x,z:site.z}).why,'away');
 h.walk(a);
 assert.equal(a.call('buy',{ticket,price:1,id:b.player.id}).cash,45);
 assert.equal(a.call('buy',{ticket,flavor:'green'}).flavor,'red');
 assert.equal(h.db.load(id).data.malt.ticket,ticket);
 assert.equal(h.db.load(id).cash,45);assert.deepEqual(rows().map(v=>v[1]),['搅搅糖']);
 assert(!JSON.stringify(b.events).includes(ticket));
 const bq=b.call('quote');
 assert.equal(b.call('buy',{ticket:bq.ticket,flavor:'green'}).cash,45);
 assert.equal(b.events.filter(r=>r.t==='balance'&&r.n===-5).length,1);
 a.close();h.restart();
 const re=h.walk(await h.login(1));
 assert.equal(re.call('quote').ticket,ticket);
 assert.equal(re.call('buy',{ticket}).cash,45);assert.equal(rows().length,1);
 re.call('end',{ticket});h.advance();
 const q2=re.call('quote');assert.notEqual(q2.ticket,ticket);
 assert.equal(re.call('buy',{ticket}).why,'expired');
 assert.equal(re.call('buy',{ticket:q2.ticket,flavor:'green'}).cash,40);
 assert.equal(rows().length,2);assert.equal(h.db.load(id).data.malt.flavor,'green')
});
test('a wallet rollback leaves no charge, item, asset notification or reusable order ticket',async t=>{
 const h=store(t),a=h.walk(await h.login(1)),p=a.player,write=h.db.flush;
 const {ticket}=a.call('quote'),before=p.assetChanges.length;
 h.db.flush=(players,drops)=>write([...players,{...players[0],id:'not-registered'}],drops);
 try{assert.equal(a.call('buy',{ticket}).why,'storage')}finally{h.db.flush=write}
 assert.equal(p.cash,50);assert.equal(p.data.malt,undefined);
 assert.equal(p.assetChanges.length,before);
 assert.equal(h.db.load(p.id).cash,50);assert(!h.db.history(p.id).some(([n])=>n===-5));
 assert(!a.events.some(m=>m.kind==='served'));
 h.advance(1400);
 assert.equal(a.call('buy',{ticket}).why,'expired');
 const quote=a.call('quote');
 assert.equal(a.call('buy',{ticket:quote.ticket}).cash,45);
 assert.equal(h.db.history(p.id).filter(([n])=>n===-5).length,1)
});
