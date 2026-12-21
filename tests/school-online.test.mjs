// CPU only. Exercise the street's actual socket routing, server clock,
// damage journal and weapon accounting with deterministic local guests.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EventEmitter} from 'node:events';
import {room} from '../hosting/online/room.mjs';
import {onCampus,campusPiece} from '../hosting/online/school.mjs';
import field from '../hosting/online/field.mjs';
import rubble from '../hosting/online/rubble.mjs';
import zone from '../hosting/online/zone.mjs';
import avenue from '../hosting/online/rubble-avenue.mjs';
import footprint from '../hosting/online/rubble-footprints.mjs';

const epoch=1800000000000,opens=52500,ends=90000,midnight=240000,day=360000;
const local=(x=0,z=0,y=0)=>({x:-1644+Math.cos(.603)*x-Math.sin(.603)*z,
  z:-12325+Math.sin(.603)*x+Math.cos(.603)*z,y,a:0});
const inside=({x,z})=>onCampus(x,z);
const square=(i,j)=>({x:i*12+6,z:j*12+6});
const lot=k=>{
  const [x,z]=avenue[k]||footprint(k);
  return {t:'rubble.lot',k,x,z,hit:0}
};
const piece=(kind,i,j,...d)=>({t:'rubble.break',k:kind+i+'.'+j,...square(i,j),d});
const tree=piece('v',-140,-1019,6304030); // main gate tree
const eastTree=piece('v',-139,-1019,6301540);
const fire=(seq,{x,y=1,z}=local(),gun='pulse')=>({t:'field.shot',gun,seq,x,y,z});
const restored=(m,until,score=1)=>({k:m.k,x:m.x,z:m.z,d:m.d??[score*536870912],
  s:1,v:1,g:1,born:epoch-1000,end:epoch+until,life:m.d?60:score===18?360:180,
  score:m.d?undefined:score,resume:0,interruptions:0,f:[]});

class Guest extends EventEmitter{
  constructor(r,id,resume){
    super();this.readyState=1;this.bufferedAmount=0;this.events=[];
    r.socket(this);
    this.write({t:'join',ver:1,ticket:id,resume,zones:r.ctx.modules.zone?1:0});
    assert.equal(this.events[0]?.t,'welcome');
    this.write({t:'presence',input:true,playing:true})
  }
  send(msg){this.events.push(JSON.parse(msg))}
  last(t){return this.events.findLast(m=>m.t===t)}
  gates(){return this.events.filter(m=>m.t==='school.gate').map(m=>m.open)}
  write(m){this.emit('message',Buffer.from(JSON.stringify(m)),false);return this}
  ping(){this.emit('pong')}
  close(){if(this.readyState!==3){this.readyState=3;this.emit('close')}}
  terminate(){this.close()}
}
function street(t,rows=[],arena=false,district=false){
  let now=epoch;
  const worlds=new Map([['rubble',{format:2,catalog:'chengdu-south-3',yardLayout:1,rows,revision:rows.length}]]);
  const store={enter:id=>({id,name:'街坊'+id,avatar:1,cash:50,data:{},pos:local()}),
    flush(){},clean(){},close(){},history:()=>[],
    loadWorld:k=>worlds.get(k),saveWorld:(k,v)=>worlds.set(k,structuredClone(v))};
  const r=room(store,arena?{}:{field,rubble,...(district?{zone}:{})},{clock:()=>now,arena,idle:10*day});
  t.after(()=>r.close());
  const at=(ms,tick=true)=>{
    now=epoch+ms;
    for(const w of r.clients)w.ping();
    if(tick)r.tick()
  };
  return {r,at,join:(id,resume)=>new Guest(r,id,resume),journal:()=>worlds.get('rubble').rows}
}

test('Wenmiao uses the actual 17 edges, all wings, retained shops and outer gate fixtures',()=>{
  const js=readFileSync(new URL('../src/chengdu-map/places-schools-wenmiao.js',import.meta.url),'utf8');
  assert.match(js,/place\(69,.*,-1644,-12325,312,268,\.603,/);
  const points=JSON.parse(js.match(/border:(\[\[.*?\]\])/s)[1]);
  assert.equal(points.length,17);
  for(const [i,[x,z]] of points.entries()){
    const [a,b]=points[(i+1)%points.length];
    assert.ok(inside(local(x,z)));
    assert.ok(inside(local((x+a)/2,(z+b)/2)))
  }
  assert.ok(inside(local()));
  assert.ok(!inside(local(-90,0))&&!inside(local(-33,-118)));
  const wings=Object.keys(avenue).filter(k=>/^a69\d\d$/.test(k));
  assert.equal(wings.length,45);
  for(const k of wings.concat('l-54.-384.1z','l-54.-391.4f'))assert.ok(campusPiece(k,lot(k)),k);
  for(const k of ['a7101','a7401'])assert.equal(campusPiece(k,lot(k)),false);
  for(const m of [tree,piece('v',-142,-1042,6302167),piece('v',-140,-1043,140523637),piece('v',-139,-1042,140518066)])
    assert.ok(campusPiece(m.k,m,m.d),m.k);
});

test('intact campus rejects shots without debit, outside shots spend ammo and stop at the boundary',t=>{
  const {join,r,at}=street(t),a=join(1),b=join(2);
  assert.equal(a.last('welcome').schoolOpen,true);
  at(opens-1);
  a.write(fire(1));assert.equal(a.last('field.ammo').left,19);
  at(opens);
  assert.equal(r.ctx.dayHour(),11.5);
  a.player.y=110;
  a.write({t:'school.gate',open:false}).write(fire(2,local(-200,0)));
  assert.deepEqual(a.last('field.ammo'),{t:'field.ammo',k:'pulse',left:19,ack:2,refused:1});
  assert.equal(a.last('notice').text,'神秘力量正在保护学生');
  at(opens+1700);
  a.write(fire(3,local(-180,0)));
  assert.equal(a.last('field.ammo').refused,1);
  assert.equal(a.player.data.field.ammo.pulse,19);
  Object.assign(b.player,local(-90,0));
  b.write(fire(1,local()));
  assert.equal(b.last('field.ammo').left,19);
  assert.equal(b.player.absorbed,true);
  const trace=a.last('field.trace');
  assert.ok(inside(trace)&&Math.hypot(trace.x+1644,trace.z+12325)>50);
  assert.ok(r.ctx.school.hit(local(-90,0),local(124,0)),'segment passing through and out');
  assert.equal(r.ctx.school.hit(local(-90,0),local(-90,72)),null);
  at(opens+3600);
  b.write(fire(2,local(-110,0)));
  assert.equal(b.last('field.ammo').left,18);
  assert.equal(b.player.absorbed,false);
  at(ends-1);
  a.write(fire(4));assert.equal(a.last('field.ammo').refused,1);
  at(ends);
  a.write(fire(5));assert.equal(a.last('field.ammo').left,18);
  assert.deepEqual(a.gates(),[]);
});

test('a rounded-off shield contact can forfeit a hit but never override the server boundary',t=>{
  const {join,at}=street(t),a=join(1),b=join(2);
  Object.assign(a.player,local(-90,0));Object.assign(b.player,local(-110,0));
  at(opens+500);
  const old=b.player.hp;
  a.write({...fire(1,local(-110,0)),absorbed:true,rival:b.player.id});
  assert.equal(a.last('field.ammo').left,19);
  assert.equal(a.player.absorbed,true);
  assert.equal(b.player.hp,old);
  at(opens+2000);
  Object.assign(b.player,local(0,0));
  a.write({...fire(2,local(0,0)),absorbed:false,rival:b.player.id});
  assert.equal(a.last('field.ammo').left,18);
  assert.equal(a.player.absorbed,true);
  assert.equal(b.player.hp,old);
  const stop=b.last('field.trace');
  assert.ok(inside(stop)&&Math.hypot(stop.x+1644,stop.z+12325)>50);
  assert.equal(b.last('field.hurt'),undefined)
});

test('outside vehicle, blast and forged damage cannot touch school addresses or terrain',t=>{
  const {join,r,at,journal}=street(t),a=join(1);
  Object.assign(a.player,local(-90,0));
  at(opens);
  a.player.data.field.ammo.shell=2;
  a.write(fire(1,local(-120,0),'shell'));
  assert.equal(a.player.absorbed,false);
  assert.equal(a.last('field.ammo').left,1);
  const targets=[lot('a6901'),lot('a6940'),lot('a6963'),lot('l-54.-384.1z'),lot('l-54.-391.4f'),
    tree,eastTree,piece('v',-140,-1043,140523637),piece('v',-139,-1042,140518066),piece('e',-137,-1028,0,36)];
  for(const m of targets){
    a.write(m);
    assert.deepEqual(a.last('rubble.undo'),{t:'rubble.undo',k:m.k,s:0})
  }
  a.player.ride={id:7,seat:0};a.player.firedAt=undefined;
  a.write(tree);
  assert.equal(a.last('rubble.undo').k,tree.k);
  assert.deepEqual(r.ctx.modules.rubble.stats(),{sites:0,pieces:0});
  assert.equal(journal().length,0);
  // A seat or driver on the other side of the fence still owns the car.
  r.ctx.modules.motor={rideInside:(p,fn)=>fn(local())};
  at(opens+3000);
  a.player.ride.seat=1;
  a.write(fire(2,local(-120,0)));
  assert.equal(a.last('field.ammo').refused,1);
  assert.equal(a.last('field.ammo').left,20);
  a.player.ride=null;
  a.write(fire(3,local(-140,0)));
  const other=piece('v',Math.floor(a.player.x/12),Math.floor(a.player.z/12),129);
  a.write(other);
  assert.equal(journal()[0].k,other.k);
  assert.deepEqual(a.gates(),[]);
});

test('a reviewed impact submitted at 11:29 cannot be approved after opening',t=>{
  const {join,r,at,journal}=street(t),a=join(1),keeper=join(2);
  Object.assign(a.player,local(-90,0));
  r.ctx.modules.zone={authority:()=>({owner:keeper.player,key:19,epoch:3})};
  at(opens-100);
  a.write(fire(1)).write(lot('a6901'));
  const review=keeper.last('rubble.review');
  assert.equal(review.k,'a6901');
  at(opens);
  keeper.write({t:'rubble.reviewed',n:review.n,e:review.e,ok:1,power:1});
  assert.equal(a.last('rubble.undo').k,'a6901');
  assert.equal(r.ctx.modules.rubble.sharedStats().pending,0);
  assert.equal(journal().length,0);
  assert.deepEqual(a.gates(),[]);
});

test('a mixed 12 m tile protects real target IDs despite a forged outside epicentre',t=>{
  const {join,at,journal}=street(t),a=join(1);
  at(opens);
  const outside={x:-1679,z:-12217};
  assert.ok(!inside(outside));
  Object.assign(a.player,outside,{ride:{id:19,seat:0}});
  // The lowest two layers of this 2 m column overlap a rotated fence even
  // though the column centre lies outside. The far corner is unrestricted.
  const rim=piece('e',-140,-1019,2,38);
  assert.ok(!onCampus(-1675,-12227)&&onCampus(-1675,-12227,Math.SQRT2));
  for(const m of [tree,rim,{...tree,d:[129,...tree.d]}]){
    a.write({...m,...outside});
    assert.equal(a.last('rubble.undo').k,m.k);
    assert.equal(journal().length,0)
  }
  a.write({...tree,...outside,d:[129]});
  assert.deepEqual(journal()[0].d,[129]);
  at(opens+100);
  a.write({...rim,...outside,d:[30]});
  assert.deepEqual(journal().find(j=>j.k===rim.k).d,[30]);
  a.write({...tree,...outside});
  assert.equal(a.last('rubble.undo').s,1);
  assert.deepEqual(a.gates(),[])
});

test('a collision cannot move a school fixture, but a street fixture still reacts',t=>{
  const {join,at}=street(t),a=join(1);
  at(opens);
  const x=-1670.19,z=-12224.91;
  assert.ok(inside({x,z})&&!inside({x,z:z+4}));
  Object.assign(a.player,{x,y:0,z:z+4,ride:{id:19,seat:0}});
  const crash=(at,dz=0)=>({t:'field.streetCrash',
    row:[2,Math.floor(x/22)*16384+Math.floor(at/22),'sun',x,at,0,12,-2,0,dz]});
  a.write(crash(z));
  a.write(crash(z+2,-2));
  assert.equal(a.last('field.streetCrash'),undefined);
  a.write(crash(z+4));
  assert.equal(a.last('field.streetCrash').row[4],z+4)
});

test('real district owner cannot settle a pending impact after opening, or move its target inside',t=>{
  const {join,at,r}=street(t,[],false,true),a=join(1),area=r.ctx.modules.zone;
  Object.assign(a.player,local(-90,0));
  at(opens-500);
  a.write({t:'zone.ready',keys:a.last('zone.sync').keys});
  at(opens-200);
  const car=(id,{x,z},hp=100)=>[id,x,0,z,0,5,0xfe5100,hp,73,0,0,0,0,0,0,0,0,0,0];
  const ask=(id,n)=>a.write({t:'zone.ask',id,n,nums:[1]});
  const settle=(v,out)=>a.write({t:'zone.commit',n:v.n,k:v.k,e:v.e,out});
  assert.ok(area.park(car('c-inside',local())));
  assert.ok(area.park(car('c-road',local(-95,0))));
  ask('c-inside','first');
  const held=a.last('zone.event');assert.equal(held.id,'c-inside');
  at(opens);
  settle(held,null);
  assert.equal(area.get('c-inside')[7],100);
  ask('c-inside','second');
  assert.equal(a.last('zone.event'),held);
  ask('c-road','third');
  const outside=a.last('zone.event');assert.equal(outside.id,'c-road');
  settle(outside,car('c-road',local(),10));
  assert.equal(area.get('c-road')[7],100);
  ask('c-road','fourth');
  settle(a.last('zone.event'),car('c-road',local(-95,0),80));
  assert.equal(area.get('c-road')[7],80)
});

test('new tree damage is shared immediately, survives resume and misses only the damaged day',t=>{
  const {join,r,at,journal}=street(t),a=join(1),observer=join(2);
  Object.assign(observer.player,local(-2100,3200));
  a.write(fire(1)).write(tree);
  assert.equal(journal()[0].end,epoch+60000);
  assert.deepEqual(a.gates(),[false]);
  assert.deepEqual(observer.gates(),[false]);
  const key=a.last('welcome').resume;
  at(opens-3000);
  a.close();
  at(opens);
  const back=join(1,key);
  assert.equal(back.last('welcome').rejoin,true);
  assert.equal(back.last('welcome').schoolOpen,false);
  assert.equal(back.last('rubble.break').k,tree.k);
  assert.equal(journal()[0].end,epoch+60000);
  at(60001);
  assert.equal(journal().length,0);
  back.write(fire(2));
  assert.equal(back.last('field.ammo').left,18);
  const late=join(3);
  assert.equal(late.last('welcome').schoolOpen,false);
  for(const elapsed of [62500,ends,midnight-1])at(elapsed);
  assert.deepEqual(observer.gates(),[false]);
  at(midnight);
  assert.deepEqual(observer.gates(),[false,true]);
  assert.deepEqual(late.gates(),[true]);
  at(day+opens);
  back.write(fire(3));assert.equal(back.last('field.ammo').refused,1);
  assert.equal(r.ctx.school.allowed(),true);
  assert.deepEqual(back.gates(),[true]);
});

for(const [what,entry] of [
  ['partial',restored(lot('a6901'),60000)],
  ['collapsed',restored(lot('a6901'),60000,18)],
  ['tree',restored(tree,60000)],
  ['east gate tree',restored(eastTree,60000)],
  ['ground',restored(piece('e',-137,-1028,0),60000)]
])test(what+' damage in the journal cancels the show even when the repair tick spans opening',t=>{
  const {join,at,journal}=street(t,[entry]),a=join(1);
  assert.equal(a.last('welcome').schoolOpen,false);
  assert.equal(a.last('rubble.break').k,entry.k);
  at(opens-1);
  assert.equal(journal().length,1);
  at(60001);
  assert.equal(journal().length,0);
  assert.equal(join(2).last('welcome').schoolOpen,false);
  a.write(fire(1));assert.equal(a.last('field.ammo').left,19);
  at(day+opens);
  assert.deepEqual(a.gates(),[true]);
  a.write(fire(2));assert.equal(a.last('field.ammo').refused,1)
});

test('a completed repair before opening permits the show and late observers see the same gate',t=>{
  const {join,at}=street(t,[restored(tree,opens-1)]),a=join(1);
  assert.equal(a.last('welcome').schoolOpen,false);
  at(opens-1);
  assert.deepEqual(a.gates(),[true]);
  at(opens);
  assert.equal(join(2).last('welcome').schoolOpen,true);
  a.write(fire(1));assert.equal(a.last('field.ammo').refused,1)
});

test('interrupting repairs across opening preserves the extended job and cancels only this day',t=>{
  const {join,at,journal}=street(t,[restored(tree,opens-10000)]),a=join(1);
  at(opens-20000);
  a.write(fire(1)).write({t:'rubble.scare',k:tree.k,s:1});
  assert.equal(journal()[0].end,epoch+opens+15000);
  at(opens);
  assert.equal(journal().length,1);
  at(opens+15001);
  assert.equal(journal().length,0);
  assert.equal(join(2).last('welcome').schoolOpen,false);
  assert.deepEqual(a.gates(),[]);
  at(midnight);
  assert.deepEqual(a.gates(),[true])
});

test('normal structural damage and collapse keep their full repair duration across midnight',t=>{
  const {join,at,journal,r}=street(t),a=join(1);
  const wing=lot('a6940');
  assert.ok(!inside(wing),'the centre of this wall lies outside the outline');
  a.write(fire(1,wing)).write(wing);
  assert.equal(journal()[0].score,1);
  assert.equal(journal()[0].end,epoch+180000);
  assert.deepEqual(a.gates(),[false]);
  at(2000);
  a.player.data.field.ammo.shell=1;
  a.write(fire(2,wing,'shell')).write(wing);
  assert.ok(r.ctx.modules.rubble.wingDown(wing.k));
  assert.equal(journal()[0].end,epoch+362000);
  for(const ms of [opens,ends,midnight,day]){
    at(ms);
    assert.ok(r.ctx.modules.rubble.wingDown(wing.k));
    assert.deepEqual(a.gates(),[false])
  }
  at(day+2000);
  assert.equal(journal().length,0);
  assert.deepEqual(a.gates(),[false,true]);
  at(day+opens);
  a.write(fire(3));assert.equal(a.last('field.ammo').refused,1)
});

test('Wenmiao hall uses the current last face before opening and protects that face during the show',t=>{
  const {join,at,journal}=street(t),a=join(1),hall=lot('a6915');
  const limit=avenue[hall.k][3]*1048576;
  a.write(fire(1,hall)).write({...hall,hit:limit});
  assert.equal(journal().length,0);
  a.write({...hall,hit:limit-1});
  assert.deepEqual(journal()[0].d,[536870912+limit-1]);
  assert.deepEqual(a.gates(),[false]);
  at(opens);
  assert.equal(join(2).last('welcome').schoolOpen,false);
  at(180001);
  assert.equal(journal().length,0);
  at(day+opens);
  Object.assign(a.player,local(-90,0));
  a.write(fire(2,local(-120,0))).write({...hall,hit:limit-1});
  assert.equal(a.last('rubble.undo').k,hall.k);
  assert.equal(journal().length,0);
  assert.deepEqual(a.gates(),[false,true])
});

test('an empty lobby cleans up expired jobs and the next street starts its own morning',t=>{
  const {join,r,at,journal}=street(t,[restored(tree,60000)]),a=join(1);
  at(opens);
  a.write({t:'quit'});
  assert.equal(r.players.size,0);
  at(61000);
  assert.equal(journal().length,0);
  const b=join(2);
  assert.equal(r.ctx.dayHour(),8);
  assert.equal(b.last('welcome').schoolOpen,true);
  assert.deepEqual(b.gates(),[]);
  at(61000+opens);
  b.write(fire(1));assert.equal(b.last('field.ammo').refused,1)
});

test('arena welcomes and updates never include street school state',t=>{
  const {join,r,at}=street(t,[],true),a=join(1);
  assert.equal(r.ctx.school,undefined);
  assert.equal(Object.hasOwn(a.last('welcome'),'schoolOpen'),false);
  at(opens);at(midnight);
  assert.deepEqual(a.gates(),[])
});
