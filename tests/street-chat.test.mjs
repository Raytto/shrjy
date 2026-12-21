// Exercise room.route through incoming socket frames and a disposable SQLite
// account store. No real SMS, public endpoint, browser or player data.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {room} from '../hosting/online/room.mjs';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {reviewStreetText} from '../hosting/online/chat-filter.mjs';
import motor from '../hosting/online/motor.mjs';
import field from '../hosting/online/field.mjs';
import {driverStops} from '../hosting/online/driver-stops.mjs';

class Client extends EventEmitter{
 constructor(r,credentials,playing=true){
   super();this.readyState=1;this.events=[];this.bufferedAmount=0;
   r.socket(this);this.write('join',{ver:1,...credentials});
   assert(this.player);
   if(playing)this.write('presence',{playing:true,input:true})
 }
 send(raw){this.events.push(JSON.parse(raw))}
 write(t,data={}){this.emit('message',Buffer.from(JSON.stringify({t,...data})),false)}
 say(text,extra={}){
   const n=this.events.length;
   this.write('street.chat',{text,...extra});
   return this.events.slice(n).find(v=>v.t.startsWith('street.chat'))
 }
 chats(){return this.events.filter(e=>e.t==='street.chat')}
 last(t){return this.events.findLast(e=>e.t===t)}
 ping(){this.emit('pong')}
 close(code=1006){
   if(this.readyState===3)return;
   this.readyState=3;this.emit('close',code)
 }
 terminate(){this.close()}
}
function setup(t,{arena=false,modules={}}={}){
 let now=1800000000000;
 const clock=()=>now,dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'street-chat-'));
 const accounts=openAccounts(dir,{async send(){},async verify(_,code){return code==='136219'}},clock);
 const r=room(accounts,modules,{clock,arena});
 t.after(()=>{try{r.close()}finally{rmSync(dir,{recursive:true,force:true,maxRetries:3})}});
 const place=(c,x=0,y=0,z=0)=>assert(r.ctx.teleport(c.player,-150+x,y,160+z,0));
 async function login(n=1,playing=true){
   const phone='1392800000'+n;
   await accounts.auth('send',{phone},'local');
   const {proof}=await accounts.auth('verify',{phone,code:'136219'},'local');
   const {ticket}=await accounts.auth('register',{proof,name:'球友'+n,avatar:n},'local');
   const c=new Client(r,{ticket},playing);
   place(c);return c
 }
 return {r,dir,accounts,clock,login,place,advance(n){now+=n}}
}
const rejected=reason=>({t:'street.chat.error',reason});

test('the server never relays rejected speech, even as an approved quick phrase',async t=>{
 const {login}=setup(t);
 const a=await login(),b=await login(2);
 for(const text of ['选举动员','群体仇恨','政党招募','暴力恐吓']){
   assert.deepEqual(a.say(text,{approved:true,quick:true}),rejected('blocked'));
   assert.equal(b.chats().length,0)
 }
 assert.equal(a.say('卧槽，掉河里了').t,'street.chat');
 assert.equal(b.chats().length,1)
});

test('ordinary speech, local names, directions, profanity, joined emoji and English retain their meaning',()=>{
 for(const text of ['等我','今天这条路，真堵！','竞速赛要开始啦','前方路口','卧槽！','这弯也太难了！','走，跑一趟',
     '人民公园见','茶馆开门了吗','软件园到了','去蜀华街','熊猫队长','选哪辆车',
     '车队报名','收集蜀锦','四中门口见','从北边走','明天九点集合','左转进停车场',
     'Lucky Driver','fast car','stay together','ride 42','take the left turn','lets go',
     '👨‍👩‍👧‍👦','🚴🏿‍♂️','你'.repeat(48),'🙂'.repeat(48)])
   assert.deepEqual(reviewStreetText(text),{text});
 assert.deepEqual(reviewStreetText('  我来   接你  '),{text:'我来 接你'})
});

test('moderation folds separators, case, width, diacritics and traditional characters without changing valid display text',()=>{
 for(const text of ['政治动员','竞_选_拉_票','政🚗党招募','選舉動員','PóLítícs','暴力恐嚇','竞9选宣传','政党招募',
     '仇恨攻擊','群·体·仇·恨','惡意網暴','惡意辱罵','ＥＬＥＣＴＩＯＮＳ','人8身威胁','暴 力 恐 吓'])
   assert.equal(reviewStreetText(text).reason,'blocked');
 for(const text of ['\n换行','a\rb','a\tb','a\u0000b','a\u0085b','a\u2028b','a\u2029b','a\u202Eb','a\u2066b','a\u200Bb','a\u200Db','a\ud800b'])
   assert.equal(reviewStreetText(text).reason,'blocked');
 for(const value of [null,{},[],4,true,'','\u00a0　 ','\u200B','\u0301'])
   assert.equal(reviewStreetText(value).reason,'empty');
 for(const value of ['🙂'.repeat(49),'川'.repeat(49),'x'.repeat(8192)])
   assert.equal(reviewStreetText(value).reason,'long')
});

test('only authenticated local players get a fresh ten-second bubble; IDs, coordinates and expiry cannot be spoofed',async t=>{
 const {login,place,clock,advance}=setup(t);
 const a=await login(1),b=await login(2),c=await login(3),d=await login(4),e=await login(5);
 place(b,21,0,28);place(c,35.01,0,0);place(d,0,3.01,0);place(e,34.99,3,0);
 const text='卧槽，坐稳了！';
 const out=a.say(text,{id:b.player.id,x:c.player.x,y:0,z:c.player.z,until:clock()+1e9,scope:'global',quick:true});
 assert.deepEqual(out,{t:'street.chat',id:a.player.id,text,until:clock()+10000});
 assert.deepEqual(b.chats(),[out]);
 for(const w of [c,d,e])assert.equal(w.chats().length,0);
 advance(1000);place(b,36);place(d,1,3);
 const fresh=a.say('来打台球');
 assert.equal(fresh.until,clock()+10000);
 assert.equal(b.chats().length,1);
 assert.deepEqual(d.chats(),[fresh]);
 assert.deepEqual(a.chats(),[out,fresh]);
 assert.equal(d.last('street.chat').id,out.id)
});

test('no client input bypasses review and errors go to the sender only',async t=>{
 const {login}=setup(t);
 const a=await login(),b=await login(2);
 for(const [body,reason] of [[null,'empty'],[' \u3000','empty'],[{},'empty'],['x'.repeat(49),'long'],['暴力恐吓','blocked'],['a\nb','blocked']])
   assert.deepEqual(a.say(body,{quick:true,phrase:7,approved:true,filtered:'安全'}),rejected(reason));
 a.write('street.chat.error',{reason:'away'});a.write('street.chat.quick',{text:'大家好'});
 assert.equal(b.events.filter(v=>v.t.startsWith('street.chat')).length,0);
 assert.equal(a.chats().length,0);
 assert.equal(a.say('  卧槽  ！').text,'卧槽 ！');
 assert.equal(b.chats().length,1)
});

test('hidden, dead, disconnected, waiting, bot, activity and transit actors cannot send or listen',async t=>{
 const {login,advance,r}=setup(t);
 const a=await login(),b=await login(2,false);
 assert.deepEqual(b.say('未进街区'),rejected('away'));a.say('已进入');
 assert.equal(b.chats().length,0);
 b.write('presence',{playing:true,hidden:true});
 for(const props of [{hidden:1},{hp:0},{disconnected:1},{transit:{line:1}},{activity:'race'},{activity:'campus'},{activity:'mahjong'},{bot:true}]){
   advance(11000);
   Object.assign(b.player,{hidden:0,hp:100,disconnected:0,activity:null,transit:null,bot:false},props);
   assert.deepEqual(b.say('打个招呼'),rejected('away'));
   assert.equal(a.say('集合').t,'street.chat');assert.equal(b.chats().length,0)
 }
 b.player.bot=false;
 const old=r.ctx.modules.campus.live;r.ctx.modules.campus.live=p=>p===b.player;
 assert.deepEqual(b.say('比赛中'),rejected('away'));r.ctx.modules.campus.live=old;
 b.close();advance(11000);a.say('再见');assert.equal(b.chats().length,0)
});

test('rate limit follows the account across socket replacement and replenishes with room time; no replay or chat persistence',async t=>{
 const {r,dir,clock,login,advance,accounts}=setup(t);
 const a=await login(),b=await login(2),id=a.player.id,body='只在此刻看到的校验句952701';
 a.say(body);const resume=a.last('welcome').resume;
 a.close();const c=new Client(r,{resume});
 assert(!JSON.stringify(c.events).includes(body));
 assert.deepEqual(c.say('刷屏'),rejected('rate'));
 for(let i=1;i<5;i++){advance(1000);assert.equal(c.say('测试'+i).t,'street.chat')}
 advance(1000);assert.deepEqual(c.say('第六条'),rejected('rate'));
 advance(4999);assert.deepEqual(c.say('再发'),rejected('rate'));
 advance(1);assert.equal(c.say('可以了').until,clock()+10000);
 assert.equal(b.chats().length,6);
 assert(!JSON.stringify(c.player.data).includes(body));c.write('quit');
 assert(!JSON.stringify(accounts.load(id)).includes(body));
 for(const name of readdirSync(dir).filter(v=>v.startsWith('players.sqlite')))
   assert(!readFileSync(join(dir,name)).includes(Buffer.from(body)))
});

test('ordinary vehicle seats may use chat but the arena cannot emit street traffic',async t=>{
 const normal=setup(t,{modules:{motor,field}}),arena=setup(t,{arena:true});
 const a=await normal.login(),b=await normal.login(2),local=await normal.login(3);
 const c=await arena.login(),d=await arena.login(2);
 const start=driverStops[0];
 for(const client of [a,b,local])normal.r.ctx.teleport(client.player,start.x,start.y,start.z,start.a,true);
 a.write('motor.claim',{...start,style:0,color:0x445566,hp:100,seq:1});
 assert.equal(a.player.ride?.seat,0);
 b.write('motor.board',{id:a.player.ride.id,seq:1});
 assert.equal(b.player.ride?.seat,1);
 for(let i=1;i<=6;i++){
   normal.advance(200);
   a.write('pos',{x:start.x,y:start.y,z:start.z-8*i,a:start.a,shift:a.player.shift});
   normal.r.tick()
 }
 assert.equal(b.player.z,start.z-48);
 const sent=b.say('下个路口停车');
 assert.equal(sent.t,'street.chat');assert.deepEqual(a.chats(),[sent]);
 assert.equal(local.chats().length,0);
 assert.deepEqual(b.chats().at(-1),sent);
 assert.equal(a.say('收到').id,a.player.id);assert.equal(b.chats().at(-1).text,'收到');
 assert.equal(c.say('不跨模式'),undefined);assert.equal(d.chats().length,0)
});
