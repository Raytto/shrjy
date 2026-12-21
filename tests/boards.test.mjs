// Actual room frames and isolated SQLite stores, no public accounts or SMS.
import test from 'node:test';
import {strict as assert} from 'node:assert';
import {EventEmitter} from 'node:events';
import {mkdtempSync,realpathSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,basename} from 'node:path';
import {room} from '../hosting/online/room.mjs';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {boardSite,onBoardRoad} from '../hosting/online/boards-site.mjs';
import field from '../hosting/online/field.mjs';

class Client extends EventEmitter{
 constructor(r,credentials){
   super();this.readyState=1;this.bufferedAmount=0;this.events=[];this.req=0;
   r.socket(this);this.write('join',{ver:1,zones:1,city:1,boards:1,...credentials});
   assert(this.player);this.write('presence',{playing:true,input:true})
 }
 send(raw){this.events.push(JSON.parse(raw))}
 write(t,data={}){this.emit('message',Buffer.from(JSON.stringify({t,...data})),false)}
 board(op,data={}){
   const req=++this.req;
   this.write('boards.'+op,{req,...data});
   return this.events.findLast(e=>e.req===req)
 }
 last(t){return this.events.findLast(e=>e.t===t)}
 buy(rev=0){return this.board('buy',{rev})}
 place(rev=1,x=this.player.x,z=this.player.z-1.85){return this.board('place',{rev,x,y:0,z})}
 read(id=1,page=0){return this.board('read',{id,page})}
 post(text,data={}){return this.board('post',{id:1,nonce:this.last('boards.view')?.nonce,text,...data})}
 like(note=1){return this.board('like',{id:1,nonce:this.last('boards.view')?.nonce,note})}
 ping(){this.emit('pong')}
 close(code=1006){if(this.readyState===3)return;this.readyState=3;this.emit('close',code)}
 terminate(){this.close()}
}
function setup(t){
 let now=1800000000000;
 const clock=()=>now,root=realpathSync(process.env.CWW_JOB_RUNTIME||tmpdir());
 const dir=realpathSync(mkdtempSync(join(root,'boards-test-')));
 let accounts,r;
 const loginKeys=new Map();
 function start(){
   accounts=openAccounts(dir,{async send(){},async verify(_,v){return v==='450352'}},clock);
   r=room(accounts,{field},{clock})
 }
 start();
 t.after(()=>{
   try{r.close()}finally{
     assert.equal(dirname(dir),root);assert.match(basename(dir),/^boards-test-[a-z0-9]+$/i);
     rmSync(dir,{recursive:true,force:true,maxRetries:3})
   }
 });
 function point(c,x=-161.8,z=184.9){
   assert(r.ctx.teleport(c.player,x,0,z+1.85,0,true));return c
 }
 async function login(n=1,credit=1950,boards=1){
   const phone='1380800000'+n;
   if(loginKeys.has(n))return new Client(r,{ticket:accounts.recall(loginKeys.get(n)),boards});
   await accounts.auth('send',{phone},'local');
   const {proof}=await accounts.auth('verify',{phone,code:'450352'},'local');
   const {ticket}=await accounts.auth('register',{proof,name:'邻居'+n,avatar:n},'local');
   loginKeys.set(n,accounts.bind(ticket));
   const c=point(new Client(r,{ticket,boards}));
   if(credit)assert(r.ctx.earn(c.player,credit,'回环测试'));
   return c
 }
 return {login,point,clock,get r(){return r},get db(){return accounts},
   restart(){r.close();start()},advance(ms){now+=ms}}
}

test('paid item survives a logout, a delayed double click never takes a second ¥500',async t=>{
 const h=setup(t),a=await h.login();
 assert.equal(a.place(0).reason,'emptyStock');
 const receipt=a.board('buy',{rev:0,price:0,count:500,name:'伪造'});
 assert.deepEqual([receipt.t,receipt.count,receipt.cash,receipt.rev],['boards.done',1,1500,1]);
 assert.equal(h.db.load(a.player.id).cash,1500);
 assert.equal(h.db.load(a.player.id).data.boards.count,1);
 assert.equal(a.buy(0).reason,'rate');
 h.advance(800);assert.equal(a.buy(0).reason,'changed');
 const b=await h.login(2,0);assert.equal(b.buy().reason,'funds');
 assert.equal(b.player.cash,50);
 h.restart();
 const again=await h.login();
 assert.equal(again.player.cash,1500);
 assert.equal(again.last('boards.local').count,1);
 assert.equal(h.db.history(again.player.id).filter(([n])=>n===-500).length,1);
 assert.equal(again.place().kind,'place');
 assert.equal(again.place().reason,'changed');
 assert.equal(again.player.data.boards.count,0);
 assert.equal(h.db.loadWorld('boards').count,1)
});

test('an aborted payment cannot charge, grant or announce a purchase',async t=>{
 const h=setup(t),a=await h.login();
 const write=h.db.flush,ledger=a.player.ledger.length,changes=a.player.assetChanges?.length;
 h.db.flush=(players,drops,boards)=>write([...players,{...players[0],id:'missing'}],drops,boards);
 try{assert.equal(a.buy().reason,'storage')}finally{h.db.flush=write}
 assert.equal(a.player.cash,2000);assert.equal(a.player.data.boards,undefined);
 assert.equal(a.player.ledger.length,ledger);assert.equal(a.player.assetChanges?.length,changes);
 assert.equal(a.last('boards.done'),undefined);
 assert.equal(h.db.history(a.player.id).filter(([n])=>n===-500).length,0);
 h.advance(1200);assert.equal(a.buy().cash,1500);
 h.advance(1200);assert.equal(a.buy().reason,'changed');
 assert.equal(h.db.history(a.player.id).filter(([n])=>n===-500).length,1)
});

test('road lanes in both map systems, walls, courtyards, water and forged poses',()=>{
 const site=(x,z,y=0)=>boardSite({x,z:z+1.85,y,a:0},{x,y,z});
 assert.equal(onBoardRoad(-175,189),true);
 assert.equal(onBoardRoad(12137.5,-1525.6),true);
 assert.equal(site(12137.5,-1525.6).error,'road');
 assert.equal(site(-175,189).error,'road');
 assert.equal(site(-150,160).error,'ground');
 assert.equal(site(-926.4,-13159.88).error,'ground');
 assert.equal(site(0,19000).error,'ground');
 assert.equal(site(-165,191,2).error,'ground');
 assert.equal(site(-165,191).error,'road');
 assert.equal(site(-163.33,191.85).error,'road');
 assert.equal(site(-161.8,184.9).error,undefined);
 assert.equal(boardSite({x:0,y:0,z:0,a:0},{x:1,y:0,z:-1.85}).error,'moved');
 assert.equal(boardSite({x:0,y:0,z:0,a:0},{x:0,y:0,z:-1.85},{inside:()=>true}).error,'course')
});

test('concurrent claims recheck 100 m at the server and reserve damaged signs',async t=>{
 const h=setup(t),a=await h.login(),b=await h.login(2);
 assert.equal(a.buy().count,1);assert.equal(b.buy().count,1);
 h.point(a,-175,189);assert.equal(a.place().reason,'road');
 assert.equal(a.place(1,-16000,-18000).reason,'moved');
 h.point(a,-16000,-18000);h.point(b,-16000,-18000);
 assert.equal(a.place().id,1);assert.equal(b.place().reason,'distance');
 assert.equal(b.last('boards.local').rows.length,1);
 a.write('field.punch',{board:1});assert(a.last('boards.break'));
 h.point(b,-15900.01,-18000);assert.equal(b.place().reason,'distance');
 assert.equal(b.player.data.boards.count,1);
 h.point(b,-15900,-18000);assert.equal(b.place().id,2);
 assert.equal(h.db.loadWorld('boards').count,2)
});

test('signs retain global spacing and damage state across two pose blocks and restart',async t=>{
 const h=setup(t);
 const prior=Array.from({length:127},(_,i)=>({id:i+1,x:10000+i*100,z:-18000,y:0,a:0,until:0}));
 h.db.saveWorld('board_sites_a',prior);
 h.db.saveWorld('boards',{format:1,revision:'test',count:prior.length});
 const a=await h.login(),b=await h.login(2);
 a.buy();b.buy();
 h.point(a,-16000,-18000);h.point(b,-15900.01,-18000);
 assert.equal(a.place().id,128);assert.equal(b.place().reason,'distance');
 h.point(b,-15900,-18000);assert.equal(b.place().id,129);
 a.write('field.punch',{board:128});assert(a.last('boards.break'));
 const first=h.db.loadWorld('board_sites_a'),last=h.db.loadWorld('board_sites_b');
 assert.equal(first.length,128);assert.deepEqual(first.slice(0,127),prior);
 assert.equal(first.at(-1).until,h.clock()+90000);
 assert.equal(last.length,1);assert.equal(last[0].until,0);assert.equal(last[0].id,129);
 h.restart();
 const c=await h.login();assert.equal(c.last('boards.local').rows.length,2);
 assert.equal(c.read(128).reason,'damaged');h.point(c,-15900,-18000);
 assert.equal(c.read(129).total,0)
});

test('SQLite rollback preserves the item and hides the failed placement until a clean retry',async t=>{
 const h=setup(t),a=await h.login();
 a.buy();h.restart();
 const b=await h.login();
 const write=h.db.flush;
 // Deliberately fail the user UPDATE after saveWorld within the transaction.
 h.db.flush=(players,drops,boards)=>write([...players,{...players[0],id:'not-a-player'}],drops,boards);
 try{assert.equal(b.place().reason,'storage')}finally{h.db.flush=write}
 assert.equal(h.db.loadWorld('boards'),null);
 assert.equal(h.db.loadWorld('board_sites_a'),null);
 assert.equal(h.db.load(b.player.id).data.boards.count,1);
 assert.equal(b.player.data.boards.count,1);
 h.advance(1200);assert.equal(b.place().id,1);
 assert.equal(h.db.load(b.player.id).data.boards.count,0);
 h.restart();const c=await h.login();
 assert.equal(c.last('boards.local').count,0);
 assert.equal(c.last('boards.local').rows.length,1)
});

test('shared text uses socket names, scoped readership, review, 100 Unicode characters, and one vote per identity',async t=>{
 const h=setup(t),a=await h.login(),b=await h.login(2),far=await h.login(3),passing=await h.login(4);
 h.point(far,500,500);
 a.buy();a.place();
 assert.equal(far.last('boards.local').rows.length,0);
 assert.equal(far.read().reason,'away');
 assert.equal(a.read().total,0);assert.equal(b.read().total,0);
 const note='🍵'.repeat(100),nonce=a.last('boards.view').nonce;
 assert.equal(a.post(note,{name:'替身',id:1}).total,1);
 assert.equal(b.last('boards.view').rows[0].name,'邻居1');
 assert.equal(b.last('boards.view').rows[0].text,note);
 assert(!far.last('boards.view'));assert(!passing.last('boards.view'));
 assert(!JSON.stringify(passing.events).includes(note));
 assert.equal(b.like().rows[0].likes,1);assert.equal(b.like().rows[0].likes,1);
 assert.equal(a.last('boards.view').rows[0].likes,1);
 assert.equal(a.last('boards.view').rows[0].liked,false);
 assert(!JSON.stringify(a.last('boards.view')).includes(b.player.id));
 assert.equal(passing.board('post',{id:1,text:'未开牌'}).reason,'changed');
 assert.equal(b.post('街角的茶好喝').total,2);assert.equal(b.post('太快').reason,'rate');
 h.advance(1500);assert.equal(a.post(note,{nonce}).reason,'changed');
 h.advance(1500);assert.equal(a.post('字'.repeat(101)).reason,'long');
 h.advance(1500);assert.equal(a.post('两行\n文字').reason,'blocked');
 h.advance(1500);assert.equal(a.post(' ').reason,'rate');
 h.advance(16000);assert.equal(a.post(' ').reason,'empty');
 h.advance(1500);assert.equal(a.post('你好，<b>平安</b>').total,3);
 h.point(b,300,300);
 h.advance(1400);assert.equal(b.post('远程留言').reason,'away');
 assert.equal(b.like(3).reason,'away');
 h.restart();const returning=await h.login(2);h.point(returning);
 assert.equal(returning.read().total,3);
 assert.equal(returning.last('boards.view').rows[0].liked,true);
 assert.equal(returning.like().rows[0].likes,1)
});

test('moderation never consumes an actual board note or leaks its contents to the next viewer',async t=>{
 const h=setup(t),a=await h.login(),b=await h.login(2);
 a.buy();a.place();a.read();b.read();
 for(const text of ['选举动员','仇恨攻击','暴力恐吓']){
   h.advance(1600);assert.equal(a.post(text).reason,'blocked');
   assert.equal(b.last('boards.view').rows.length,0)
 }
 h.advance(1600);assert.equal(a.post('我靠这车好快').total,1);
 assert.equal(b.last('boards.view').rows[0].id,1);
 assert.equal(b.like().rows[0].likes,1)
});
test('older clients see no new frames, passengers cannot interact, and only nearby clients receive updates',async t=>{
 const h=setup(t),a=await h.login(),legacy=await h.login(2,0,0),b=await h.login(3);
 h.point(b,900,900);a.buy();a.place();
 assert(!legacy.last('boards.local'));assert.equal(legacy.read(),undefined);
 const api=h.r.ctx.modules.boards;
 api.tick(.3,h.clock());assert.equal(b.last('boards.local').rows.length,0);
 h.advance(300);h.point(b);api.tick(.3,h.clock());
 assert.equal(b.last('boards.local').rows.length,1);
 b.player.ride={id:'demo',seat:1};
 try{assert.equal(b.read().reason,'away');assert.equal(b.buy().reason,'away')}
 finally{b.player.ride=null}
 assert.equal(b.read().total,0);
 h.advance(300);h.point(b,900,900);api.tick(.3,h.clock());
 assert.equal(b.last('boards.closed').reason,'away');
 assert.equal(b.last('boards.local').rows.length,0);
 a.write('field.punch',{board:1});
 assert(!b.last('boards.break'));assert(!legacy.events.some(e=>e.t.startsWith('boards.')))
});

test('archive pages preserve history, likes and drafts when others add newer rows',async t=>{
 const h=setup(t),a=await h.login(),b=await h.login(2);
 a.buy();a.place();a.read();b.read();
 for(let i=1;i<=11;i++){h.advance(4100);assert.equal(a.post('留言 '+i).total,i)}
 assert.equal(b.last('boards.view').page,2);
 assert.equal(b.last('boards.view').rows.length,1);
 assert.equal(b.read(1,1).rows.length,10);
 assert.equal(b.like(1).rows[0].likes,1);
 h.advance(4200);assert.equal(a.post('今天的茶').total,12);
 assert.equal(b.last('boards.view').page,1);
 assert.equal(a.read(1,1).rows[0].likes,1);
 assert.equal(b.read(1,999).reason,'changed');
 assert.equal(b.read().rows.at(-1).text,'今天的茶')
});

test('validated shots and fists disable interaction, auto-repair survives restart with all notes',async t=>{
 const h=setup(t),a=await h.login(),b=await h.login(2);
 a.buy();a.place();a.read();a.post('雨停了');b.read();b.like();
 const shot={x:-161.8,y:1.29,z:184.9,gun:'pulse',seq:1};
 a.write('boards.break',{id:1});assert(!b.last('boards.break'));
 a.write('field.shot',{...shot,gun:'not-a-gun'});assert(!b.last('boards.break'));
 a.write('field.shot',shot);
 assert.equal(b.last('boards.closed').reason,'damaged');
 assert.equal(b.last('boards.break').until,h.clock()+90000);
 assert.equal(a.read().reason,'damaged');
 assert.equal(b.like().reason,'damaged');
 h.advance(45000);h.restart();
 const c=await h.login();assert.equal(c.read().reason,'damaged');
 assert.equal(c.last('boards.local').rows[0].until,h.clock()+45000);
 h.advance(44999);assert.equal(c.read().reason,'damaged');
 h.advance(1);assert.equal(c.read().rows[0].text,'雨停了');
 assert.equal(c.last('boards.view').rows[0].likes,1);
 h.point(c,250,330);c.write('field.punch',{board:1});assert(!c.last('boards.break'));
 h.advance(1000);h.point(c);c.write('field.punch',{board:1});
 assert.equal(c.read().reason,'damaged')
});
