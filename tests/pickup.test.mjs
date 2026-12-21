// Exercise the normal street module, pickup receipts, shared bag layout and
// attack entry point without the renderer. No live account is involved.
import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {sourceReader} from '../tools/sources.mjs';
import field from '../hosting/online/field.mjs';
import {gearCatalog,emptyPackSize,packLoad,guns,vests} from '../hosting/online/gear-catalog.mjs';

const {read}=sourceReader(new URL('../src/',import.meta.url));
const source=['loot.js','ui/item-grade.js','inventory.js','pack.js','design.js','online/encounters.js','gameplay/interaction.js']
  .map(name=>name.includes('/')?readFileSync(new URL('../src/'+name,import.meta.url),'utf8'):read(name))
  .join('\n').replace('/*@gear-catalog*/{}',JSON.stringify({catalog:gearCatalog,base:emptyPackSize,guns,vests}))+
  '\n;({FieldNet,AutoEquip,Pack,collect,tickCargo,equip,useAt,beltPick,items})';
const noop=()=>{};
const now=1800012345678;
function site(id='med',kind='gear',key='med',x=3.18,y=0,qty=1){
  return {id,x,y,z:0,ready:now-50,until:now+150000,revision:1,loose:true,
    items:[{id:id+'.0',x,y,z:0,qty,kind,key,phase:1}]}
}
function room(sites=[site()],initial={}){
  const players=new Map,events=[],saved=[],warnings=[];
  let clock=now;
  const ctx={clock:()=>clock,players,loadWorld:()=>structuredClone(sites),stageDrops:q=>sites=structuredClone(q),
    notice:(p,m)=>warnings.push(m),send:(p,m)=>events.push(structuredClone(m)),broadcast:noop,
    save:p=>saved.push(structuredClone(p.data.field)),pay:()=>false,earn:(p,n)=>{p.cash+=n;return true}};
  const srv=field(ctx);
  function join(id=1,opts=initial){
    const p={id,data:{},cash:0,x:0,y:0,z:0,a:0,started:true,meshCity:true};
    players.set(id,p);srv.prepare(p);
    const f=p.data.field;
    Object.assign(f,{ammo:{pulse:0,storm:4},kit:{rev:1,items:{},wear:{}},hp:40},structuredClone(opts));
    p.hp=f.hp;srv.join(p);
    return {p,f,send:m=>srv.handle(p,m),take:(id='med')=>srv.handle(p,{t:'field.take',id:id+'.0',qty:999})}
  }
  const a=join();
  return {...a,join,events,saved,warnings,ctx,tick:dt=>clock+=dt,get sites(){return sites}}
}

function client(){
  const sent=[],notices=[],player={x:0,y:0,z:0},g={hp:40,maxHP:80,ward:0,maxWard:75,safe:0,slot:0,level:3,rate:1,power:1,
    holster:1,mag:1,clip:0,reload:0,path:'pulse',unlocked:{pulse:1},gear:{cap:10,name:'手枪'},
    packOrder:0,packCells:Array(40).fill(null),firstAid:0,kit:{rev:0,items:{},wear:{}},
    reserveAmmo:{},packNoticed:new Set(),stock:Array(18).fill(0),rideRanks:Array(18).fill(0),found:{}};
  g.packCells[0]='path-pulse';g.packCells[1]='slot-4';g.restoreBelt=true;
  const Online={active:true,connected:true,me:{id:1,hp:40},serverNow:now,arena:false,
    send:m=>{sent.push(m);return true},notice:n=>notices.push(n)};
  const ctx={guard:g,player,Online,vehicle:null,paused:false,gate:'',director:null,race:null,
    freeCursor:false,shootout:null,handFire:false,fireKey:false,pressing:null,cool:0,now:0,tool:0,
    badges:{},M:noop,performance,window:{parkLanguage:{en:false}},sfx:noop,atlasTime:0,sim:0,
    document:{querySelector:()=>({})},tone:noop,cars:[],carNames:Array(18).fill('越野'),
    min:Math.min,max:Math.max,hypot:Math.hypot,abs:Math.abs,exp:Math.exp,round:Math.round,
    floor:Math.floor,ceil:Math.ceil,clamp:(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),hexColor:String,
    createHunt:()=>({tick:noop}),BossAtlas:{inventory:noop},floorAt:()=>0,terrainDeck:()=>0,
    OrbTeam:{held:()=>false,base:noop,count:10,slots:[],selection:-1,importData(o){this.count=o.count;this.slots=structuredClone(o.slots)}},toast:n=>notices.push(n),syncUI:noop,touchUI:false,padActive:false,tipTime:0,
    Subway:{active:()=>false},Leisure:{current:()=>false},Takeover:{active:()=>false},raceDriving:()=>false,
    RaceProtection:{banned:()=>false},cargo:[],lifting:0,floatLabel:noop,damp:(a,b)=>b,sin:Math.sin,
    put:noop,cos:Math.cos,$:()=>({children:[],addEventListener:noop,classList:{add:noop,remove:noop}})};
  const game=runInNewContext(source,ctx);
  const {FieldNet:net}=game;
  const receive=m=>net.receive(structuredClone(m)),tick=()=>net.tick(.016);
  const flush=r=>{for(const m of r.events.splice(0))if(['field.sites','field.bag','field.taken'].includes(m.t))receive(m)};
  const take=r=>{flush(r);tick();for(const m of sent.splice(0))r.send(m);flush(r);tick()};
  return {g,ctx,Online,...game,sent,notices,receive,tick,flush,take}
}

// Run the actual Solo profile, purse and inventory on a disposable guard.
function soloShop(cash=200000){
 const c=client(),{g,ctx,Online}=c;
 Object.assign(g,{setting:{},time:88,teaChips:cash,ward:20,maxWard:20,power:1,rate:1});
 g.packNoticed=new Set(g.packCells.filter(Boolean));delete g.restoreBelt;
 Object.assign(Online,{active:false,me:null,connected:false});
 Object.assign(ctx,{me:null,inArena:false,phoneStart:[],phoneGames:[],Mahjong:{money:g=>g.teaChips}});
 const {soloUser,spendSolo}=runInNewContext(readFileSync(new URL('../src/online/solo.js',import.meta.url),'utf8')+'\n;({soloUser,spendSolo})',ctx);
 Object.defineProperty(Online,'solo',{get:soloUser});Online.spendSolo=spendSolo;
 c.Pack.refresh(g);
 return c
}
test('solo: paid stock, reusable guns, independent wallet, bound courier jacket and no room send',()=>{
 const {Pack:p,g,sent,Online,ctx}=soloShop(),u=Online.solo;
 assert.match(p.shopSolo('gun','rapid'),/购入/);assert.equal(p.selected(g),'path-rapid');assert.equal(g.clip,g.gear.cap);
 assert.match(p.shopSolo('gun','rapid'),/拥有/);assert.equal(u.cash,199320);
 p.shopSolo('vest','2');assert.equal(g.ward,75);assert.equal(g.maxWard,75);
 assert.match(p.shopSolo('vest','1'),/足够/);
 p.shopSolo('gear','aqua');p.useCarried(g,'wear-aqua');assert.equal(g.kit.wear.body,'aqua');
 assert.equal(p.giftRider(),true);assert.equal(g.kit.wear.body,'rider');assert.equal(g.kit.items.aqua,1);
 assert.equal(p.giftRider(),true);assert.equal(g.kit.items.aqua,1);
 p.useCarried(g,'wear-aqua');assert.equal(g.kit.items.rider,1);p.giftRider();assert.equal(g.kit.wear.body,'aqua');
 assert.equal(p.shopSolo('gear','rider'),'');assert.equal(p.shopSolo('gear','constructor'),'');
 assert.equal(u.cash,198965);assert.equal(u.book.length,3);
 ctx.me={hp:80};assert.equal(p.shopSolo('gear','leaf'),'');assert.equal(p.giftRider(),false);
 assert.equal(g.teaChips,198965);assert.equal(sent.length,0)
});
test('solo: capacity and affordability are checked before payment. First pack expands a full bag',()=>{
 const {Pack:p,g,sent,Online}=soloShop(1000),u=Online.solo;
 while(p.roomFor(g))g.kit.items.cap=(g.kit.items.cap||0)+1;
 g.kit.wear.body='aqua';
 assert.equal(p.giftRider(),false);assert.equal(g.kit.wear.body,'aqua');
 for(const [kind,k] of [['gear','med'],['gear','cap'],['gun','rapid']])assert.match(p.shopSolo(kind,k),/背包已满/);
 assert.equal(u.cash,1000);assert.equal(u.book.length,0);
 p.shopSolo('gear','canvas');assert.equal(g.kit.wear.bag,'canvas');assert(p.roomFor(g,12));assert(!p.roomFor(g,13));
 assert.match(p.shopSolo('gun','orbit'),/余额不足/);assert.equal(g.unlocked.orbit,undefined);
 assert.equal(u.cash,960);assert.equal(u.book.length,1);
 p.shopSolo('gear','med');p.useCarried(g,'wear-med');assert.equal(g.hp,72);
 assert.match(p.shopSolo('aid'),/稍后/);assert.equal(u.cash,942);g.time+=15;
 p.shopSolo('aid');assert.equal(g.hp,80);assert.equal(u.cash,917);p.shopSolo('aid');assert.equal(u.cash,917);
 assert.equal(sent.length,0)
});

test('injured player picks up a white kit in an open slot, then explicitly uses it once',()=>{
  const r=room(),c=client(),{g,ctx,AutoEquip:ctl,Pack}=c;
  ctx.pressing={drag:false};ctx.fireKey=ctx.handFire=true;
  c.take(r);
  assert.equal(r.sites.length,0);
  assert.equal(r.p.hp,40);
  assert.equal(g.hp,40);assert.equal(g.kit.items.med,1);
  assert.equal(g.packCells[0],'slot-4');assert.equal(g.packCells[1],'path-pulse');assert.equal(g.packCells[3],'wear-med');
  assert.equal(Pack.selected(g),'wear-med');assert.equal(ctl.art(g).id,'med');
  assert(!ctx.handFire&&!ctx.fireKey&&!ctx.pressing);
  const order=c.sent.shift();assert.equal(order.t,'field.belt');r.send(order);
  assert.equal(c.sent.length,0);assert.deepEqual([...r.f.belt],Array.from(g.packCells));
  const saved=room(r.sites,r.saved.at(-1));
  assert.equal(saved.f.ammo.pulse,0);assert.equal(saved.f.kit.items.med,1);
  r.take();
  assert.equal(r.events.length,0);
  const count=c.notices.length;
  c.receive({t:'field.taken',id:'med.0',kind:'gear',key:'med',qty:1});
  assert.equal(c.notices.length,count);
  c.receive({t:'field.bag',...r.f});c.tick();
  assert.equal(g.packCells[3],'wear-med');assert.equal(g.kit.items.med,1);
  ctx.cool=0;c.useAt(5,5);
  const use=c.sent.pop();assert.equal(use.action,'use');
  r.send(use);r.send(use);c.flush(r);
  assert.equal(g.hp,72);assert.equal(r.p.hp,72);assert.equal(g.kit.items.med,undefined);
  assert.equal(ctl.held(g),null);assert.equal(g.packCells[1],'path-pulse');assert.equal(g.packCells[3],null)
});

test('stacked clothing, duplicate medkits and reserve ammunition keep a single shortcut and preserve total count',()=>{
  for(const [kind,key,qty] of [['gear','med',1],['gear','aqua',1],['ammo','rapid',12]]){
    const r=room([site('item',kind,key,2,0,qty)],{kit:{rev:8,items:{med:2,aqua:1},wear:{}},reserve:{rapid:6}});
    const c=client(),id=(kind==='gear'?'wear-':'reserve-')+key;
    c.flush(r);
    const pos=c.g.packCells.indexOf(id);
    c.take(r);
    assert.equal(c.g.packCells[3],id);assert.equal(c.g.packCells[pos],null);assert.equal(c.g.packCells[1],'path-pulse');
    assert.equal(c.g.packCells.filter(q=>q===id).length,1);
    assert.equal(c.AutoEquip.held(c.g),id);
    assert.equal(key==='rapid'?r.f.reserve.rapid:r.f.kit.items[key],key==='rapid'?18:key==='med'?3:2);
    assert.equal(r.f.ammo.pulse,0);
    c.FieldNet.select('storm');
    assert.equal(c.AutoEquip.held(c.g),null);assert.equal(c.g.path,'storm')
  }
});

test('full packs warn without healing, charging, consuming or destroying ground items',()=>{
  const full={kit:{rev:3,items:{cap:12},wear:{}}};
  const r=room([site(),site('next')],full);
  assert.equal(packLoad(r.f),emptyPackSize);
  const before=structuredClone(r.f),balance=r.p.cash=3000;
  r.take();r.take();r.take('next');
  assert.equal(r.p.hp,40);assert.equal(r.sites.length,2);
  assert.equal(r.events.filter(m=>m.t==='field.taken').length,0);
  assert.deepEqual(r.warnings,['背包已满，先整理一下']);
  assert.deepEqual(before,r.f);
  for(const [kind,gun] of [['gear','med'],['gun','fan']]){
    r.tick(1800);
    r.send({t:'field.buy',kind,gun,order:0});
    assert.deepEqual(r.f,before);assert.equal(r.p.cash,balance);
    assert.match(r.warnings.at(-1),/背包已满/)
  }
  const second=r.join(2,{});second.take();
  assert.equal(second.p.hp,40);assert.equal(second.f.kit.items.med,1);assert.equal(r.sites.length,1);
  for(const state of [{hp:0},{x:7},{y:3},{hidden:true},{activity:'race'}]){
    const q=room([site()]);
    Object.assign(q.p,state);q.take();
    assert.equal(q.sites.length,1,JSON.stringify(state))
  }
  const locked=room([{...site(),owner:1}]);locked.take();
  assert.equal(locked.sites.length,1)
});

test('manual changes, arena and cash bypass selection, a loaded gun still permits a pickup',()=>{
  for(const mode of ['manual','loaded','arena','bag','cash','inactive']){
    const o=mode==='bag'?site('bag','gear','canvas',1):mode==='cash'?site('cash','cash','cash',1):site();
    const r=room([o],{ammo:{pulse:mode==='loaded'?7:0,storm:3}}),c=client();
    c.flush(r);if(mode==='arena')c.Online.arena=true;
    c.tick();
    if(mode==='manual')c.FieldNet.select('storm');
    if(mode==='inactive')c.Online.me.activity='race';
    for(const m of c.sent.splice(0))r.send(m);
    c.flush(r);c.tick();
    assert.equal(c.g.packCells[1],'path-pulse',mode);
    assert.equal(c.AutoEquip.held(c.g),mode==='loaded'?'wear-med':null);
    if(mode==='manual')assert.equal(c.g.path,'storm');
    if(mode==='arena')assert.equal(r.sites.length,1);
    if(mode==='cash')assert.equal(r.p.cash,1);
    if(mode==='bag')assert.equal(c.g.kit.wear.bag,'canvas')
  }
});

test('a driving pickup keeps hands on the wheel until dismount or an explicit choice',()=>{
  for(const manual of [false,true]){
    const r=room([site()],{ammo:{pulse:5,storm:8}}),c=client();
    c.ctx.vehicle={x:0,y:0,z:0};
    c.take(r);
    assert.equal(c.AutoEquip.held(c.g),null);
    assert.equal(c.g.kit.items.med,1);
    if(manual)c.FieldNet.select('storm');
    c.ctx.vehicle=null;c.tick();
    assert.equal(c.AutoEquip.held(c.g),manual?null:'wear-med');
    assert.equal(c.g.path,manual?'storm':'pulse');
    assert.equal(c.g.hp,40)
  }
});

test('touch and controller use the same item cell and a server roundtrip preserves manual order',()=>{
  for(const device of ['touchUI','padActive']){
    const r=room(),c=client();
    c.ctx.window.parkLanguage.en=true;
    c.ctx[device]=true;c.take(r);c.receive({t:'field.bag',...r.f});
    assert.equal(c.notices.at(-1),'Picked up First aid kit · '+(device==='touchUI'?'Tap slot 4 · Use':'RT Use'));
    assert.equal(c.g.packCells[3],'wear-med');
    assert.equal(c.g.packCells[1],'path-pulse');
    r.send(c.sent.shift());
    c.Pack.pick(3);
    assert.equal(c.sent.length,1);r.send(c.sent[0]);c.flush(r);
    assert.equal(r.f.kit.items.med,undefined);assert.equal(c.g.hp,72)
  }
});

test('Jiangtan loadout puts the kit on the first idle empty gun and keeps the 11-round gun',()=>{
  const ammo={pulse:5,fan:0,rapid:0,bolt:4,orbit:3,glaze:5,arc:50,rail:11};
  const r=room([site('supply','gear','med',3.18)],{ammo}),c=client();
  c.flush(r);c.FieldNet.select('rail');
  const keys=c.g.packCells.slice(0,10);
  assert.equal(keys[2],'path-fan');assert.equal(keys[3],'path-rapid');
  assert.equal(keys[8],'path-rail');
  c.take(r);
  keys[2]='wear-med';assert.deepEqual(c.g.packCells.slice(0,10),keys);
  assert.equal(c.Pack.selected(c.g),'wear-med');assert.equal(c.g.packCells[11],'path-fan');
  assert.equal(c.g.kit.items.med,1);assert.equal(c.g.hp,40);
  assert.deepEqual(r.f.ammo,ammo);
  c.Pack.pick(2);r.send(c.sent.at(-1));c.flush(r);
  assert.equal(c.g.hp,72);assert.equal(c.g.kit.items.med,undefined);
  assert.equal(c.Pack.selected(c.g),'path-rail');
  assert.deepEqual(r.f.ammo,ammo)
});

test('solo contact kit uses the first open shortcut without a duplicate grant or spending a charge',()=>{
  const c=client(),{ctx,g}=c;
  c.Online.active=false;g.packNoticed=new Set(g.packCells.filter(Boolean));
  const p={x:3.12,z:0,y:.61,age:1,id:7,k:'firstAid',local:true,taken:false};
  ctx.cargo.push(p);
  for(let i=0;i<20;i++)c.tickCargo(.02);
  assert.equal(g.firstAid,1);assert.equal(g.hp,40);
  assert.equal(g.packCells[2],'slot-6');assert.equal(g.packCells[1],'path-pulse');
  c.collect(p);assert.equal(g.firstAid,1);
  ctx.cool=0;c.useAt(4,4);
  assert.equal(g.hp,72);assert.equal(g.firstAid,0);assert.equal(g.packCells[1],'path-pulse')
});

test('the received gun keeps its assigned ammunition, including an empty gun and the monster bonus',()=>{
  for(const rounds of [0,6]){
    const o=site('weapon','gun','rapid',1);o.items[0].rounds=rounds;
    const r=room([o]),c=client();
    c.take(r);
    assert.equal(c.g.path,'rapid');assert.equal(c.g.packCells[3],'path-rapid');
    assert.equal(c.g.packCells[1],'path-pulse');assert.equal(c.g.clip,rounds);
    assert.deepEqual(r.f.ammo,{pulse:0,storm:4,rapid:rounds})
  }
  const r=room([]),c=client();c.flush(r);
  c.AutoEquip.request(31,1);
  c.receive({t:'field.taken',id:31,key:'rapid',qty:9});
  c.receive({t:'field.bag',hp:40,ammo:{pulse:5,storm:4,rapid:9}});
  c.tick();
  assert.equal(c.g.packCells[3],'path-rapid');assert.equal(c.g.packCells[1],'path-pulse');
  assert.equal(c.FieldNet.ammo('pulse'),5);assert.equal(c.g.clip,9)
});

test('only the nearest received item moves to the hand and the original manually assigned cell survives',()=>{
  const r=room([site('coat','gear','aqua',1.8),site('pack','gear','med',1)]),c=client();
  c.flush(r);
  c.g.packCells[1]=null;c.g.packCells[8]='path-pulse';
  c.take(r);
  assert.equal(c.g.packCells[8],'path-pulse');assert.equal(c.g.packCells[0],'slot-4');
  assert.equal(c.Pack.selected(c.g),'wear-med');assert.equal(c.g.packCells[1],'wear-aqua');
  assert.equal(c.g.kit.items.med,1);assert.equal(c.g.kit.items.aqua,1);
  assert.equal(c.g.packCells.filter(k=>k==='path-pulse').length,1);
  // Selling or trading an item must clear its stale pose on the next bag.
  const before=r.f.kit;
  c.receive({t:'field.bag',...r.f,kit:{...before,rev:before.rev+1,items:{aqua:1}}});
  assert.equal(c.AutoEquip.held(c.g),null);
  c.receive({t:'field.bag',...r.f,kit:{...before,rev:before.rev+2}});
  assert.equal(c.AutoEquip.held(c.g),null)
});

test('solo car keys, clothing and weapons change hands on contact or magnet collection',()=>{
  for(const [k,val,id] of [['gear','rapid','path-rapid'],['outfit','aqua','wear-aqua'],['planV',7,'car-7']]){
    for(const nearby of [true,false]){
      const c=client(),{g}=c;
      c.Online.active=false;g.packNoticed=new Set(g.packCells.filter(Boolean));
      c.collect({k,val,nearby,id:7,rank:2});
      assert.equal(g.packCells[2],id);
      assert.equal(c.Pack.selected(g),id);
      assert.equal(g.packCells.filter(k=>k==='path-pulse').length,1);
      if(k==='planV')assert.equal(g.stock[7],1)
    }
  }
});

test('a loaded reserve, a depleted stack and a moved item respect player choices',()=>{
  const r=room([site('stack','ammo','rapid',1,0,13)],{ammo:{pulse:0,rapid:997}}),c=client();
  c.take(r);
  assert.equal(r.f.ammo.rapid,999);assert.equal(r.sites[0].items[0].qty,11);
  assert.equal(c.g.path,'rapid');assert.equal(c.g.packCells[2],'path-rapid');
  r.take('stack');assert.equal(r.sites[0].items[0].qty,11);
  const k=room(),q=client();q.take(k);
  const rows=q.g.packCells;[rows[3],rows[8]]=[rows[8],rows[3]];
  q.AutoEquip.reconcile(q.g);
  q.Pack.pick(8);k.send(q.sent.at(-1));q.flush(k);
  assert.equal(q.g.hp,72);assert.equal(rows[3],null);assert.equal(rows[8],null);
  assert.equal(rows[1],'path-pulse');
  assert.equal(q.AutoEquip.held(q.g),null)
});

test('a nearby floor or a manually paused game cannot consume or equip a local kit',()=>{
  for(const site of [{y:3.75},{y:-2.53},{x:3.52}]){
    const c=client();
    c.Online.active=false;
    c.ctx.terrainDeck=()=>site.y!=null?site.y-.62:0;
    const p={x:0,z:0,y:.62,age:1,id:7,k:'firstAid',local:true,...site};
    c.ctx.cargo.push(p);
    for(let i=0;i<20;i++)c.tickCargo(.02);
    assert(!p.taken);assert.equal(c.g.hp,40);assert.equal(c.g.firstAid,0)
  }
  const c=client(),r=room();
  c.flush(r);c.ctx.gate='pack';c.take(r);
  assert.equal(c.sent.length,0);assert.equal(r.sites.length,1)
});

test('a delayed wallet receipt refreshes the open bag without changing any item',()=>{
  const c=client(),r=room([]),money={textContent:'¥30'};
  c.flush(r);const cells=[...c.g.packCells];
  c.ctx.gate='pack';c.ctx.$=key=>key==='packMoney'?money:null;
  c.Online.money=n=>'¥'+n;c.Online.me.cash=20;
  c.FieldNet.assetDelta(undefined,true);
  assert.equal(money.textContent,'¥20');
  assert.deepEqual([...c.g.packCells],cells)
});

test('selected dry gun wins, otherwise replace only the last usable shortcut, without loss',()=>{
  for(const active of ['rapid','rail']){
    const ammo={pulse:5,fan:active==='rapid'?0:10,rapid:active==='rapid'?0:1,bolt:4,orbit:3,glaze:5,arc:50,rail:11};
    const r=room([site('kit','gear','med',2)],{ammo}),c=client();
    c.flush(r);c.FieldNet.select(active);
    const previous=[...c.g.packCells],slot=active==='rapid'?3:8;
    c.take(r);
    const a=c.g.packCells;
    assert.equal(a[slot],'wear-med');assert.equal(c.Pack.selected(c.g),'wear-med');
    assert.equal(a[0],'slot-4');assert.equal(a[9],null);assert.equal(a[11],previous[slot]);
    assert.deepEqual(a.filter(Boolean).sort(),previous.filter(Boolean).concat('wear-med').sort());
    assert.deepEqual(r.f.ammo,ammo);
    const order=c.sent.find(m=>m.t==='field.belt');r.send(order);
    const saved=structuredClone(r.f.belt),again=client();
    again.receive({t:'field.bag',...r.f});
    assert.deepEqual([...again.g.packCells],saved);
    for(const hack of [a=>a[0]='path-pulse',a=>a[9]='wear-med',a=>a[28]='wear-med',
       a=>a[11]='path-storm',a=>a[3]=null,a=>a.push(null)]){
      const cells=saved.slice();hack(cells);r.send({t:'field.belt',cells});
      assert.deepEqual(r.f.belt,saved);assert.deepEqual(r.f.ammo,ammo)
    }
    c.Pack.pick(slot);for(const m of c.sent.splice(0))r.send(m);c.flush(r);
    assert.equal(c.g.packCells[slot],previous[slot]);
    assert.equal(c.g.packCells[11],null);assert.equal(c.g.hp,72)
  }
});
test('legacy layouts migrate both pinned keys and keep the old zero and displaced first item',()=>{
  const cells=Array(40).fill(null);
  Object.assign(cells,{0:'path-pulse',1:'slot-4',6:'path-storm',9:'wear-med',19:'orb-empty',23:'wear-aqua'});
  const c=client(),r=room([],{belt:cells,kit:{rev:0,items:{med:1,aqua:1},wear:{}}});
  c.flush(r);
  const a=c.g.packCells;
  assert.equal(a[0],'slot-4');assert.equal(a[1],'path-pulse');assert.equal(a[9],null);
  assert.deepEqual(a.filter(Boolean).sort(),cells.filter(Boolean).sort());
  c.Pack.pick(0);c.Pack.pick(0);
  assert.equal(c.g.slot,4);assert.equal(c.g.orbMode,false);
  c.Pack.pick(1);assert.equal(c.g.slot,0);assert.equal(c.g.path,'pulse')
});
test('full solo inventory retains pickup in the world and permits one retry after space opens',()=>{
  const c=client(),{g,ctx}=c;c.Online.active=false;
  g.packNoticed=new Set(g.packCells.filter(Boolean));g.kit.items.cap=37;
  const p={x:2.3,z:0,y:.61,age:1,id:27,k:'firstAid',local:true,taken:false};
  ctx.cargo.push(p);
  for(let j=0;j<90;j++)c.tickCargo(.02);
  assert.equal(ctx.cargo.length,1);assert(!p.taken);
  assert.equal(g.firstAid,0);assert.equal(g.hp,40);
  assert.equal(c.notices.length,1);assert.match(c.notices[0],/背包已满/);
  g.kit.items.cap--;
  for(let j=0;j<90;j++)c.tickCargo(.02);
  assert.equal(ctx.cargo.length,0);assert.equal(g.firstAid,1);
  assert.equal(c.Pack.selected(g),'slot-6')
});
test('award receipts take effect once, after UI dismissal, and cannot displace a subsequent manual choice',()=>{
  const c=client(),r=room([]);
  c.flush(r);r.p.cash=2000;
  r.ctx.pay=(p,n)=>p.cash>=n&&(p.cash-=n)>=0;
  c.ctx.gate='phone';
  const request={t:'field.buy',kind:'gun',gun:'rapid',order:0};
  r.send(request);r.send(request);
  const receipt=r.events.find(m=>m.t==='field.bag'&&m.acquired);
  assert.equal(receipt.acquired,'path-rapid');
  c.flush(r);assert.equal(c.g.pendingGain,'path-rapid');
  assert.equal(c.g.path,'pulse');assert.equal(r.p.cash,1320);
  c.ctx.gate='';c.tick();
  assert.equal(c.g.path,'rapid');assert.equal(c.FieldNet.ammo('rapid'),36);assert.equal(c.g.clip,Math.min(36,c.g.gear.cap));
  c.Pack.pick(0);c.receive(receipt);c.tick();
  assert.equal(c.Pack.selected(c.g),'slot-4');assert.equal(c.g.orbMode,false);
  r.tick(700);r.send({t:'field.buy',kind:'gear',gun:'med',order:1});c.flush(r);
  assert.equal(c.Pack.selected(c.g),'wear-med');assert.equal(c.g.hp,40);assert.equal(c.g.kit.items.med,1)
});
test('orb stack, captured objects, one-for-one conversion and spent slots share the same grid',()=>{
  const c=client(),r=room([]),{g,ctx,Pack}=c,orb=ctx.OrbTeam;
  c.flush(r);
  orb.base=()=>orb.selection=-1;
  orb.select=i=>{c.beltPick(4,true,false,'orb');orb.selection=i};
  assert(Pack.gained(g,'orb-empty'));assert.equal(Pack.selected(g),'orb-empty');
  assert.equal(g.packCells[3],'orb-empty');
  g.kit.items.med=12;orb.count=2;g.orbVersion++;Pack.refresh(g);
  assert.equal(Pack.canGain(g,'orb-0',false),false);
  orb.count=1;
  assert.equal(Pack.canGain(g,'orb-0'),true);
  orb.count=0;orb.slots[0]={id:'city-rider',name:'司机'};g.orbVersion++;
  assert(Pack.gained(g,'orb-0'));assert.equal(g.packCells[3],'orb-0');
  assert.equal(Pack.selected(g),'orb-0');assert(!g.packCells.includes('orb-empty'));
  orb.slots[0]=null;g.orbVersion++;Pack.refresh(g);
  assert.equal(g.packCells[3],null);assert.equal(g.packCells[0],'slot-4');
  g.mahjong=1;g.orbVersion++;assert(Pack.gained(g,'plan-2'));assert.equal(Pack.selected(g),'plan-2');
  assert.equal(g.slot,5);assert.equal(g.planPick,2);assert.equal(c.AutoEquip.art(g).id,'street/table')
});
