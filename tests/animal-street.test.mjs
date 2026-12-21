// Production clothing, WalkNet handovers, commuter pool and surveyed
// Chengdu pavements. No WebGL, socket, wall-clock randomness or save files.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {characterFields,validCharacter} from '../hosting/online/character.mjs';
import {onlineRoads} from './chengdu-fixture.mjs';

const root=new URL('../',import.meta.url);
const file=p=>readFileSync(new URL(p,root),'utf8');
const {read}=sourceReader(new URL('src/',root));
const T=runInNewContext(file('vendor/three.min.js')+';T',{console,AbortController});
const actors=file('src/actors.js');
const make=new Function('T','catalog','CDRoads','CDTerrain',[
 read('core.js').split('const StreetStart=')[0],
 read('metric.js').split('\n').find(s=>s.startsWith('const west=')),
 `const OutfitTone={hard:0x616263},guard={kit:{wear:{}}},player={x:3000,z:-7000,y:0,a:0},camera={position:player};
 const Online={active:false,arena:false,peers:new Map()},ZoneNet={owns:()=>true,local:()=>true};
 const window={parkLanguage:{en:false}},budget={bonus:12,walkRange:179},Batch=class {};
 const crowd=[],cars=[],groundAt=(x,z)=>CDRoads?.ground(x,z,.5)??0;
 const floorAt=(x,y,z)=>CDRoads.ground(x,z,y+.66),terrainDeck=(x,z,h)=>CDRoads.ground(x,z,h);
 const isRiver=(x,z)=>CDRoads.water(x,z),obAt=(...p)=>CDRoads?.blocked(...p)||null;
 let vehicle=null,sayWho=null,talkEnd=0,now=7,sim=7;
 vw.project=()=>({x:0,y:0,z:-1});`,
 ...['catalog','model','world'].map(n=>file('src/people/'+n+'.js').replace('/*@character-fields*/{}','catalog')),
 file('src/gameplay/city-life/neighbours.js'),
 actors.slice(actors.indexOf('const clothes='),actors.indexOf('function addCar(')),
 read('relations.js'),read('campuslife.js'),read('partners.js'),
 read('walkNet.js').replace('return {join,tick,reset,apply,','return {pack,join,tick,reset,apply,'),
 `function walker(i,online=false){
    const n=civilian(3000,-7000,[[3002,-7000],[3000,-7000]]);
    n.extra=true;n.life=n.vital=64;locals.serial++;dress(n,true);
    if(online){n.walkId='nstreetqa-'+i.toString(36);n.walkKind=1}
    return n
  }
  return {People,WardrobeB,NeighTalk,WalkNet,Partners,Online,player,guard,crowd,locals,walker,
    reserveCommuters,readSeed:()=>seed}`
].join('\n'));
const world=roads=>make(T,characterFields,roads,roads?.qa.CDTerrain);
const ordinary=(a,n)=>!n.work&&!n.courier&&n.role!==6&&!a.NeighTalk.role(n);
const costume=(a,n)=>a.People.of(n).hat;
const summary=()=>({people:0,eligible:0,suits:[0,0,0]});
function count(a,n,tally){
 const hat=costume(a,n);
 tally.people++;
 if(ordinary(a,n))tally.eligible++;
 else assert.ok(hat<4,'specific roles keep their own appearance');
 if(hat>=4)tally.suits[hat-4]++;
 return hat
}
for(const online of [false,true])test((online?'street room':'solo')+' pedestrian sample stays close to two percent',t=>{
 const a=world(),tally=summary();
 for(let i=0;i<12000;i++)count(a,a.walker(i,online),tally);
 const rate=tally.suits.reduce((n,m)=>n+m,0)/tally.eligible;
 t.diagnostic(JSON.stringify({...tally,rate}));
 assert.ok(tally.eligible>6000&&rate>=.015&&rate<=.025);
 assert.ok(tally.suits.every(n=>n>=20))
});
function find(a,hat){
 for(let i=0;i<2500;i++){
   const n=a.walker(i,true);
   if(costume(a,n)===hat)return n
 }
 throw Error('No ordinary pedestrian wearing '+hat)
}
test('role changes suppress the costume without changing the base look or drawing new randomness',()=>{
 const a=world(),n=find(a,5),seed=a.readSeed(),before=JSON.stringify(n),look=a.People.of(n);
 const original=a.WardrobeB.seed;
 a.WardrobeB.seed=()=>{throw Error('hashed during cached draw')};
 for(let i=0;i<60;i++)assert.equal(a.People.of(n),look);
 a.WardrobeB.seed=original;
 assert.equal(a.readSeed(),seed);assert.equal(JSON.stringify(n),before);
 for(const key of ['seated','driver','streetDriver','paidCab','student','uniform','medic','police','pooled',
    'walkHome','walkFriend','mate','courtPass','courtSit','guest','streetTask','racket','outfit','helmet','hat','band']){
   n[key]=true;assert.ok(costume(a,n)<4,key);delete n[key];assert.equal(a.People.of(n),look)
 }
 for(const mark of [{partner:{id:'walker'}},{streetLook:'flight'},{gathering:{kind:'bench'}},{styleId:n.walkId},
    {work:true},{courier:true},{role:6},{vendor:{}},{playScale:.7},{extra:false,walkKind:0},
    ...Array.from({length:12},(_,jobStyle)=>({jobStyle}))])assert.ok(costume(a,{...n,...mark})<4,JSON.stringify(mark));
 assert.ok(a.People.of(n,false,{},true).hat<4);assert.ok(a.People.of(n,false,{head:'hard'}).hat<4);
 assert.equal(a.People.of(n),look);assert.equal(a.readSeed(),seed)
});
test('online pool reuse, writer handover and citizen portraits preserve the public look',()=>{
 const a=world(),b=world();b.Online.active=true;
 for(const hat of [4,5,6]){
   const n=find(a,hat),row=a.WalkNet.pack(n),look=a.People.of(n);
   assert.equal(row.length,26);
   b.WalkNet.apply(row,false,true);
   const actor=b.crowd.find(c=>c.walkId===n.walkId);
   assert.ok(actor);assert.deepEqual(b.People.of(actor),look);
   b.WalkNet.apply(row,true,false);assert.deepEqual(b.People.of(actor),look);
   assert.deepEqual(a.WalkNet.pack(n),row);
   const {n:held,...record}=b.Partners.capture(actor);
   assert.equal(held,actor);b.WalkNet.drop(n.walkId);
   const next=[...row];next[0]='nnewlease-'+hat;next[19]|=2048;
   b.WalkNet.apply(next,false,true);
   assert.equal(actor.walkId,next[0]);assert.ok(costume(b,actor)<4);
   const back=b.Partners.restore(JSON.parse(JSON.stringify(record)),11,0,6);
   assert.ok(back&&back!==actor);assert.deepEqual(b.People.of(back),look);
   b.WalkNet.drop(next[0])
 }
});
test('explicit solo and sign-in character hats survive head equipment, arena and hit flash',()=>{
 const {People,WardrobeB,guard,player}=world();
 assert.deepEqual(characterFields.hat.values.slice(4),['银杏狐','月白兔','花耳犬']);
 for(let hat=0;hat<=6;hat++){
   const row=Object.freeze(WardrobeB.encode(WardrobeB.identity({hat,hair:8,glasses:3,cap:4})));
   assert.ok(validCharacter(row));
   Object.assign(player,People.profile(row,0));
   const peer={streetPeer:true,...People.profile(row,3)};
   for(const o of [player,peer,{character:row}]){
     const look=People.of(o);
     assert.equal(look.hat,hat);assert.equal(look.glasses,3);assert.equal(look.hairId,8);
     const helmet=People.of(o,o===player,{head:'hard'});
     assert.equal(helmet.hat,1);assert.equal(helmet.cap,0x616263);
     assert.equal(People.of(o,o===player,{head:'hard'},true).hat,0);
     assert.equal(People.of({...o,hitFlash:true}).hat,hat);
     assert.deepEqual(People.of(o),look)
   }
   guard.kit.wear.head='hard';assert.equal(People.of(player).hat,1);
   delete guard.kit.wear.head;assert.equal(People.of(player).hat,hat);
   assert.deepEqual(WardrobeB.encode(People.shape(row)),row)
 }
});
test('all three costumes occur on actual Chengdu street pavements with the bounded commuter pool',async t=>{
 const roads=await onlineRoads(s=>s.replace('qa:{fine,cell,','qa:{CDTerrain,fine,cell,'));
 const a=world(roads),tally=summary(),sites=[];
 a.reserveCommuters(28);
 const streets=roads.segments.filter(s=>s.k>=2&&s.k<=4&&!s.r.link&&s.len>32&&!s.y&&!s.dy&&
   s.z< -5000&&s.z> -19000&&Math.abs(s.x)<7000&&s.r.kind!=='pedestrian');
 assert.ok(streets.length>1000);
 const seed=a.readSeed();
 for(let i=0;i<1800;i++){
   const s=streets[i*233%streets.length],n=a.locals.people[i%28];
   if(!a.WalkNet.sidewalk(n,{x:s.x,z:s.z,y:0}))continue;
   const hat=count(a,n,tally);
   if(hat>=4&&!sites.some(p=>p.hat===hat)){
     const near=roads.nearest(n.x,n.z,0,24)?.s;
     sites.push({hat,id:n.id,x:Math.round(n.x),z:Math.round(n.z),name:near?.r.name});
     assert.ok(near&&['stone','concrete'].includes(roads.wheelSurface(n.x,n.z,0)))
   }
   n.seated=n.pooled=true;n.path=null
 }
 t.diagnostic(JSON.stringify({...tally,sites}));
 assert.equal(a.readSeed(),seed);assert.equal(a.crowd.length,28);
 assert.ok(tally.eligible>500);assert.equal(sites.length,3)
});
