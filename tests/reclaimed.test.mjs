// Exercise the real browser-side decoder, city index and room lookup.
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import rubbleRoom from '../hosting/online/rubble.mjs';
import civicIndex from '../hosting/online/rubble-map.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {onlineRoads} from './chengdu-fixture.mjs';
import {survey,tiles} from '../tools/chengdu/footprints_extract.mjs';
import {mergeReclaimed,reclaimedTiles,reclaimedShade} from '../tools/chengdu/reclaimed.mjs';
import lookup from '../hosting/online/rubble-footprints.mjs';

const restored=new Map(),merged=mergeReclaimed(tiles);
for(const row of merged)if(row.sources)survey.decode(row.sources[1],b=>{
  assert(!restored.has(b.key));
  restored.set(b.key,b)
});
const district=b=>b.x<0?'lanrun':b.x<2000?'xinchuan':'shuangjian';

test('tile extension leaves every old record and key intact, old and new addresses remain disjoint',()=>{
  assert.equal(merged.length,tiles.length);
  let old=0,added=0;
  for(let i=0;i<tiles.length;i++){
    const original=tiles[i],row=merged[i];
    old+=original[4];
    if(row===original)continue;
    assert.equal(row.sources[0],original);
    assert.equal(row[2],original[2]);
    assert.equal(row[3]&original[3],original[3]);
    let n=0;
    survey.decode(row,b=>{
      if(n<original[4])assert(!restored.has(b.key));
      else assert(restored.has(b.key));
      assert.deepEqual(lookup(b.key),Array.from(survey.anchor(b)));
      n++
    },true);
    assert.equal(n,row[4]);
    added+=n-original[4]
  }
  assert.equal(added,restored.size);
  assert(added>=1900&&old>240000);
  assert.equal(reclaimedTiles.length,merged.filter(r=>r.sources).length);
  const trees=reclaimedShade.reduce((n,r)=>n+atob(r[2]).length/3,0);
  assert(trees>100);
  console.log({old,added,trees})
});

function V(x,y,z){
  return {x,y,z,clone(){return V(this.x,this.y,this.z)},
    multiplyScalar(t){this.x*=t;this.y*=t;this.z*=t;return this},
    addScaledVector(v,t){this.x+=v.x*t;this.y+=v.y*t;this.z+=v.z*t;return this}}
}
const game=await onlineRoads(src=>V.toString()+'\n'+
  'class Path2D{constructor(){this.n=0}moveTo(){this.n++}lineTo(){}closePath(){}}\n'+
  src.replace('qa:{fine,cell,','qa:{CDTerrain,ensureLots,freeLots,blocks,OldShops,plotInk,lotRay,laneTrees,fine,cell,'));
const qa=game.qa;
const lotsSource=readFileSync(new URL('../src/online/rubble-lots.js',import.meta.url),'utf8');
const lots=Function('CDRoads',`
  const {floor,min,max,hypot,sqrt,abs,cos,sin,atan2,round,ceil}=Math;
  const sceneDamage={lotLimit:18},clamp=(x,l=0,h=1)=>max(l,min(x,h));
  ${lotsSource.replace('return {hit,blast,','return {plot,encode,point,hit,blast,')}
  return Lots
`)(game);
const owner=b=>game.tiles.get(game.id(Math.floor(b.x/448),Math.floor(b.z/448)));

test('cold atlas outlines do not pin cells or allocate colliders',()=>{
  const before=qa.blocks.size;
  for(const [i,j,,,n] of reclaimedTiles)if(n){
    const t=game.tiles.get(game.id(i,j));
    assert(qa.plotInk(t,false).n>=n)
  }
  assert.equal(qa.blocks.size,before)
});

test('restored lots touch ground, stay clear of roads, share collision, HUD and damage addresses',()=>{
  const stats={},shops=[],seen=new Set();
  let n=0,trees=0;
  for(const original of restored.values()){
    const {x,z,key,h}=original;
    assert.deepEqual(game.footprintCenter(key),lookup(key),key);
    qa.ensureLots(x,z);
    const t=owner(original),b=lots.plot({k:key},t);
    assert(b&&b.h===h&&b.x===x&&b.z===z,key);
    const districtName=district(b);
    const q=stats[districtName]??={count:0,model:0,road:0,shop:0};
    q.count++;q.model+=!!b.model;
    const shop=qa.OldShops.plan(b);
    if(shop?.open){
      assert(!seen.has(shop.id));seen.add(shop.id);
      q.shop++;shops.push(shop.id)
    }
    const edge=b.outline()[0];
    let X=x,Z=z,A=0;
    if(b.rings)survey.roof(b,(a,c,d)=>{
      const area=Math.abs((c[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(c[1]-a[1]));
      if(area>A){A=area;X=(a[0]+c[0]+d[0])/3;Z=(a[1]+c[1]+d[1])/3}
    });
    assert(b.distance(X,Z)<1e-6,key);
    assert.equal(game.ground(X,Z),0,key);
    assert.equal(game.lotFloor(X,h+.15,Z,.01),h,key);
    assert.equal(game.lotHit({lots:[b]},X,0,Z,.01,1.5,0,true),true,key);
    for(const [u,v] of edge){
      assert.equal(game.ground(u,v),0,key);
      assert(!game.water(u,v)&&!game.onRoad(u,v,0),key);
      qa.ensureLots(u,v);
      assert(qa.fine.get(qa.cell(u,v)).lots.includes(b),key)
    }
    const snap=game.nearest(X,Z,0,140,s=>s.k>0&&s.r.kind!=='pedestrian');
    if(snap&&Math.abs(snap.y||0)<.5&&game.accessPoints(X,Z,0,150).length)q.road++;
    if((n++%31)===0){
      assert(qa.lotRay(b,V(X,h+1,Z),V(0,-1,0),2)?.o.parcel===b,key);
      const [a,c]=edge,wall=lots.encode(b,{x:(a[0]+c[0])/2,z:(a[1]+c[1])/2,y:h*.62});
      const hit=lots.point(b,wall);
      assert(wall>=0&&wall<4096&&b.distance(hit.x,hit.z)<.06,key);
      const old=qa.plotInk(t,true).n;
      b.down=true;
      assert(qa.plotInk(t,true)?.n<old||!qa.plotInk(t,true),key);
      assert.equal(game.lotHit({lots:[b]},X,0,Z,.04,1.4,0),false,key);
      assert.equal(qa.lotRay(b,V(X,h+1,Z),V(0,-1,0),2),null,key);
      b.down=false
    }
  }
  for(const [i,j] of reclaimedShade)qa.laneTrees(game.tiles.get(game.id(i,j)),(x,z)=>{
    assert(!game.onRoad(x,z,0)&&!game.water(x,z));trees++
  });
  for(const t of [...qa.blocks])qa.freeLots(t);
  assert.equal(qa.blocks.size,0);
  assert(trees>100&&shops.length>0);
  for(const q of Object.values(stats))assert(q.count>200&&q.road>100);
  assert.equal(Object.keys(stats).length,3);
  console.log(JSON.stringify({stats,trees,shops:shops.slice(0,3)}))
});

test('city routing reaches the restored shop approaches from Tianfu Avenue',()=>{
  const source=k=>readFileSync(new URL('../src/'+k+'.js',import.meta.url),'utf8');
  const vehicle={x:-540.7,z:1945,y:0,a:Math.PI,sp:10};
  const frame=source('metric').split('\n').find(s=>s.startsWith('const west='));
  const trip=Function('CDRoads','CDTerrain','vehicle',frame+'\n'+
    'const {min,max,abs,hypot,floor,ceil,round,sin,cos,atan2,PI,sqrt}=Math,clamp=(n,l=0,h=1)=>max(l,min(h,n)),mix=(x,y,t)=>x+(y-x)*t,ang=(x,y)=>atan2(sin(y-x),cos(y-x)),StreetNav={metres:n=>n};\n'+
    'const floorAt=(x,y,z)=>CDRoads.ground(x,z,y),obAt=CDRoads.blocked,overWater=CDRoads.water;\n'+
    source('chengdu-map/itinerary')+'\nreturn CDTrip')(game,qa.CDTerrain,vehicle);
  // One edge at the old city boundary seeds the actual directed CDTrip
  // graph. The final walk uses streamed lot and pavement collision only.
  const origin=[{x:-531,z:1880,main:true,out:[]}],stats={},issues=[];
  for(const lot of restored.values()){
    const p=qa.OldShops.plan(lot);
    if(!p?.open)continue;
    const [a,,b]=qa.OldShops.point(p,0,0,-1.42);
    const target={a,b,feet:0,cityLandmark:true};
    const drive=trip.path(vehicle,target,origin,[],()=>null,true);
    const walk=trip.path({...vehicle},target,origin,[],()=>null,false);
    const q=stats[district(lot)]??={count:0,drive:0,walk:0,last:0};
    q.count++;if(drive)q.drive++;if(walk)q.walk++;
    const end=drive?.pts.at(-1);
    const last=end&&trip.path({...end},target,origin,[],()=>null,false);
    if(last?.pts.length===1)q.last++;
    else issues.push([lot.key,!!drive,!!walk,Math.round(a),Math.round(b)])
  }
  for(const t of [...qa.blocks])qa.freeLots(t);
  console.log(JSON.stringify({routes:stats,issues}));
  assert.equal(Object.keys(stats).length,3);
  for(const q of Object.values(stats))assert(q.count===q.drive&&q.count===q.walk&&q.count===q.last)
});

// Send actual client face addresses over two loopback sockets. The room
// module, lookup and repair rules are unmodified. Shot authority, positions
// and the passage of time are fixture inputs. No public accounts or writes.
test('three restored districts share damage, late snapshots and repairs over loopback',async()=>{
  const {WebSocket,WebSocketServer}=createRequire(new URL('../hosting/online/package.json',import.meta.url))('ws');
  const path='/'+randomUUID(),server=new WebSocketServer({host:'127.0.0.1',port:0,path,maxPayload:1024});
  const players=new Map(),clients=[],signal=AbortSignal.timeout(12000);
  let t=200000;
  const send=(p,m)=>p.sock.send(JSON.stringify(m));
  const room=rubbleRoom({clock:()=>t,players,send,broadcast:m=>players.forEach(p=>send(p,m))});
  const frame=async c=>JSON.parse((await once(c,'message',{signal}))[0]);
  async function connect(){
    const c=new WebSocket('ws://127.0.0.1:'+server.address().port+path);
    clients.push(c);
    const [[sock]]=await Promise.all([once(server,'connection',{signal}),once(c,'open',{signal})]);
    const p={id:'test-'+players.size,sock,hp:100,ride:null};
    players.set(p.id,p);
    sock.on('message',data=>room.handle(p,JSON.parse(data)));
    return [c,p]
  }
  try{
    await once(server,'listening',{signal});
    const [a,actor]=await connect(),[b,observer]=await connect();
    const checked=[];
    for(const area of ['lanrun','xinchuan','shuangjian']){
      const lot=[...restored.values()].find(r=>district(r)===area&&qa.OldShops.plan(r)?.open);
      const [x,z]=lookup(lot.key),[u,v]=lot.outline()[0];
      const hit=lots.encode(lot,{x:(u[0]+v[0])/2,z:(u[1]+v[1])/2,y:lot.h*.64});
      const msg={t:'rubble.lot',k:lot.key,x,z,hit};
      for(const p of players.values())Object.assign(p,{x:x-12,z});
      for(const [gun,power] of [['pulse',1],['shell',9],['shell',17],['pulse',18]]){
        t+=930;actor.firedAt=t;actor.firedGun=gun;
        const pending=Promise.all([frame(a),frame(b)]);
        a.send(JSON.stringify(msg));
        const [self,peer]=await pending;
        assert.deepEqual(self,peer);
        assert.equal(peer.t,'rubble.break');assert.equal(peer.k,lot.key);
        assert.equal(peer.d[0],power*8192+hit);assert.equal(peer.life,power===18?360:180)
      }
      const late=frame(b);
      room.join(observer);
      const snapshot=await late;
      assert.equal(snapshot.initial,1);assert.equal(snapshot.k,lot.key);
      assert.deepEqual(snapshot.d,[1,9,17,18].map(n=>n*8192+hit));
      const pending=Promise.all([frame(a),frame(b)]);
      t+=361000;room.tick(.02,t);
      for(const receipt of await pending){
        assert.equal(receipt.t,'rubble.done');assert.equal(receipt.k,lot.key)
      }
      assert.deepEqual(room.stats(),{sites:0,pieces:0});
      checked.push(lot.key)
    }
    const civic=[];
    for(const [x,z,w,d] of [[-653,1786,22.9,84.6],[-668,1800,8.2,58.6],[-681,1821,18.2,16.1]]){
      const i=civicIndex.findIndex(([u,v])=>x===u&&z===v);
      assert(i>=0,'Missing fixed civic body at '+x+','+z);
      const block=civicIndex[i],key='b'+i;
      assert.deepEqual(block.slice(6,8),[w,d]);
      assert.equal(block[10],22);assert.equal(room.levels(i),5);
      for(const p of players.values())Object.assign(p,{x:x+72,z});
      actor.firedAt=t;
      for(const delta of [{d:[0]},{f:[0,-1.04,1,0]}]){
        const pending=Promise.all([frame(a),frame(b)]);
        a.send(JSON.stringify({t:'rubble.break',k:key,x,z,...delta}));
        const [self,peer]=await pending;
        assert.deepEqual(self,peer);
        assert.equal(peer.t,'rubble.break');assert.equal(peer.k,key);
        if(delta.f)assert.deepEqual(peer.f,delta.f);
        else assert.deepEqual(peer.d,delta.d)
      }
      assert(room.down(i));
      const pending=Promise.all([frame(a),frame(b)]);
      t+=361000;room.tick(.02,t);
      for(const receipt of await pending)assert.equal(receipt.t,'rubble.done');
      assert(!room.down(i));assert.equal(room.levels(i),5);
      assert.deepEqual(room.stats(),{sites:0,pieces:0});
      civic.push(key)
    }
    console.log({confirmed:checked,civic})
  }finally{
    clients.forEach(c=>c.terminate());
    server.clients.forEach(c=>c.terminate());
    await new Promise(r=>server.close(r))
  }
});
