// Run the production walker pool, appearance decoder and orb adapter. No
// network or rendering here. The WS fixture uses the complete game instead.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script,runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {characterFields} from '../hosting/online/character.mjs';
const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');
const src=sourceReader(new URL('src/',root));
const T=runInNewContext(read('vendor/three.min.js')+';T',{console,AbortController});
const motion=read('src/actors.js');
const code=new Script([
 read('src/core.js').split('const StreetStart=')[0],
 ...['catalog','model','world'].map(name=>read('src/people/'+name+'.js').replace('/*@character-fields*/{}','catalog')),
 read('src/gameplay/city-life/neighbours.js'),
 motion.slice(motion.indexOf('const clothes='),motion.indexOf('function addCar(')),
 src.read('partners.js'),src.read('walkNet.js'),
 '({Partners,WalkNet,People,WardrobeB,civilian,rng:()=>seed})'
].join('\n'));
function make(){
 const g={T,catalog:characterFields,OutfitTone:{},Batch:class {},guard:{},sim:7,now:8,
  window:{parkLanguage:{en:false}},Online:{active:false,arena:false},ZoneNet:{local:()=>true},
  crowd:[],locals:{people:[]},player:{x:30,y:0,z:4},sayWho:null,groundAt:()=>0,obAt:()=>null,dress(){},
  colleagues:['小杜'],bossAtWork:()=>false,professions:['程序员','美术','策划','测试','前台','老板','快递','设计','外卖'],
  performance:{now:()=>1700},monsters:[{x:2,y:0,z:1,kind:'web',hp:50,radius:.74}],wound(){throw Error('citizen attacked')}};
 const p=code.runInNewContext(g);
 return {...p,g,c:p.Partners,w:p.WalkNet}
}
const save=({n,...data})=>JSON.parse(JSON.stringify(data));
const json=o=>JSON.parse(JSON.stringify(o));
test('ordinary citizens transfer once, preserve their outfit and do not fight',()=>{
 for(const bits of [{extra:true,courier:true,role:6,carry:2},{extra:true,courtSit:true},{work:true,role:0},{walkHome:'nswest'}]){
  const {civilian,People,g,c}=make(),n=civilian(2,1,[[0,1],[1,2]]);
  Object.assign(n,bits);if(n.extra)g.locals.people.push(n);
  const original=json(People.of(n)),d=c.capture(n);
  assert.ok(d&&d.n===n&&!d.street&&!d.echo&&n.captured&&n.seated&&!n.courtSit);
  assert.ok(!g.locals.people.includes(n)&&!c.capture(n));
  g.obAt=()=>true;assert.equal(c.release(d,2,0,1),false);assert(n.captured);g.obAt=()=>null;
  assert.equal(c.release(d,2,0,1),n);assert(!n.seated&&!n.captured&&n.partner.ttl>0);
  assert(Math.abs(n.partner.ttl-2.57*1.5)<1e-7);
  assert(Math.abs(n.stayQuiet-g.sim-2.57-.45)<1e-7);
  assert(!c.release(d,2,0,1));assert.equal(n.path,null);assert.deepEqual(json(People.of(n)),original);
  for(let j=0;j<300;j++){g.sim+=1/60;c.tick(1/60)}
  assert(!n.partner.target&&!n.partner.arm&&!n.partner.ttl);assert.equal(g.monsters[0].hp,50)
 }
});
test('legacy commuter and JSON-only citizen inventory restore their appearance independently',()=>{
 const {c,g,rng,People}=make(),before=rng(),q=c.commuter();
 assert.equal(q.id,'coder');assert(q.n.captured&&q.n.partner.fold===0);assert.equal(rng(),before);
 const look=json(People.of(q.n)),d=save(q);
 assert.equal(c.release({n:q.n},3,0,5),q.n);assert.equal(g.crowd.length,1);
 const r=make(),n=r.c.release(d,3,0,4);
 assert(n&&n.partner.id==='coder');assert.deepEqual(json(r.People.of(n)),look);
 assert.equal(r.c.release(d,3,0,4),false)
});
test('leased street IDs stay hidden across recycled pool objects, handover and remote replay',()=>{
 const {w,c,g,People,rng}=make();g.Online.active=true;
 const row=id=>[id,2,0,1,.2,1,1,0,0,0,0,0,0,64,0x49847b,0xdda568,0x352516,0x323e4a,0,2|(8<<3),0,0,2,1,4,1];
 w.apply(row('nnpc_7'),false,true);
 const n=g.crowd[0],look=json(People.of(n)),d=save(c.capture(n));
 assert.equal(d.key,'crowd:nnpc_7');assert(n.seated&&n.captured&&!n.partner);
 w.drop('nnpc_7');w.apply(row('nnpc_8'),true,false);
 assert(g.crowd[0]===n&&!n.captured&&!n.seated&&n.walkId==='nnpc_8');
 w.apply(row('nnpc_7'),true,false);const replacement=g.crowd[1];
 assert(replacement.seated&&replacement.captured&&!replacement.partner);
 const before=rng(),back=c.restore(d,18,0,11);assert.equal(rng(),before);
 assert(back&&!back.walkId&&back.orbStandin&&back!==n&&back!==replacement);
 assert.deepEqual(json(People.of(back)),look);
 assert.equal(c.restore(d,18,0,11),back);assert.equal(g.crowd.length,3);
 assert(c.hide(d)&&back.seated&&replacement.seated);
 assert.equal(c.restore(d,19,0,12),back);assert.equal(back.x,19);
 assert(c.restore(d));assert(!replacement.seated&&!replacement.captured&&back.seated);
 for(let j=0;j<25;j++){assert(c.hide(d));assert(c.restore(d,2,0,4));assert(c.restore(d))}
 assert.equal(g.crowd.length,3);assert(!n.orbMasked&&!replacement.orbMasked);c.clear()
});
test('a distant released stand-in returns to the pool, never while on duty or held, and never leaks a portrait',()=>{
 const {g,w,c,civilian}=make();
 const local=civilian(2,0),single=c.capture(local);assert.equal(c.release(single,4,0,0),local);
 g.Online.active=true;
 const d=c.playerEcho({avatar:4,id:'p1',name:'灯笼',look:null}),n=c.restore(d,3,0,4);
 assert(n.characterId===4&&!n.seated);g.player.x=311;
 c.tick(1);assert(!n.seated);
 c.tick(8);n.streetTask='order';c.tick(.1);assert(!n.seated);
 n.streetTask=null;c.tick(.1);assert(n.seated&&n.pooled&&n.characterId===null);
 w.apply(['nnpc_4',2,0,1,.2,1,1,0,0,0,0,0,0,64,0x49847b,0xdda568,0x352516,0x323e4a,0,2|(8<<3),0,0,2,1,4,1],false,true);
 const leased=g.crowd.at(-1),info=save(c.capture(leased));
 const same=c.restore(info,11,0,1);assert.equal(same,n);assert(!n.character&&!n.orbEcho&&leased.captured);
 c.tick(8.1);const held=c.capture(n);assert(held&&n.captured);
 c.tick(1);assert(!n.pooled&&n.captured&&leased.captured);
 assert.equal(c.release(held,9,0,1),n);c.tick(8.1);c.tick(.1);
 assert(n.pooled&&!leased.seated&&!leased.captured);
 assert(!local.seated&&!local.pooled&&local.partner.out)
});
test('service, mission, driving and guest actors remain in place while an outfit echo visits',()=>{
 const {c,g,civilian,People}=make();g.Online.active=true;
 for(const bits of [{vendor:{mealId:6},walkId:'nsstall1'},{seated:true},{streetTask:'food'},{guest:true},{mate:true}]){
  const n=Object.assign(civilian(3,8),bits),original=json(People.of(n));
  if(n.seated)g.cars=[{x:n.x,y:n.y,z:n.z,driver:n}];
  const d=c.capture(n);
  assert(d.echo&&!n.captured&&d.key.startsWith('crowd:n'));assert(c.hide(save(d)));assert(!n.captured);
  const clone=c.release(d,4,0,6);assert(clone!==n&&clone.partner&&!clone.vendor&&!clone.guest&&!clone.streetTask);
  assert.deepEqual(json(People.of(clone)),original);
  assert(!c.describe(n));assert.equal(c.capture(clone).echo,true);
  assert(c.restore(d));assert(!n.captured&&clone.seated);
  if(n.seated){g.cars.length=0;assert(!c.describe(n),'cannot capture a retired, invisible driver')}
 }
 assert(!c.capture(Object.assign(civilian(1,1),{pooled:true})))
});
test('a player likeness is a civilian with a validated wardrobe and no control or weapon state',()=>{
 const {c,g,WardrobeB,People}=make(),look=WardrobeB.encode(WardrobeB.identity({hat:2,coat:3,hair:1}));
 const u={id:'real',avatar:4,look,name:'散步骑手',shirt:'#2d72ad'};
 const portrait=c.playerEcho(u);assert(portrait.echo&&portrait.key===c.playerEcho(u).key);
 const d=save(portrait),n=c.restore(d,6,0,4);
 assert(n!==g.player&&!n.streetPeer&&!n.heldGun);assert.equal(n.type,'citizen');
 assert.deepEqual(json(n.character),json(look));assert.equal(n.palette,0x2d72ad);
 assert.deepEqual(json(People.of(n)),json(People.of({...People.profile(look,4),palette:0x2d72ad})));
 assert.equal(c.restore(d,7,0,5),n);assert(c.restore(d));assert(n.seated);
 for(const bad of [{look:[]},{key:'crowd:__proto__'},{id:'toString'},{color:0x1000000},{name:'01234567890123'}]){
   assert.equal(c.hide({...d,...bad}),false);assert.equal(c.restore({...d,...bad},2,0,3),false)
 }
});
test('delegation to CityLife preserves the same API without borrowing a crowd object',()=>{
 const {c,g}=make(),n={streetKey:'street:2:900:tea:1'},d={street:true,n};
 for(const name of ['describe','capture','hide','restore','release']){
   const ref=name==='capture'||name==='describe'?n:d;
   g.CityLife={npcs:{[name](v){assert.equal(v,ref);return true}}};
   assert(c[name](ref))
 }
 assert.equal(g.crowd.length,0)
});
