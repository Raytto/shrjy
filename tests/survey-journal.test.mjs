// Survey ID ≠ former jittered parcel. Use the actual room handler and durable
// journal, including review when a different client owns the 512 m zone.
import test from 'node:test';
import assert from 'node:assert/strict';
import create from '../hosting/online/rubble.mjs';
import centre from '../hosting/online/rubble-footprints.mjs';
import towers from '../hosting/online/rubble-avenue.mjs';

function fixture(k,save=null,zoned=false){
  let time=8_000_000,journal=save;
  const origin=k[0]==='a'?towers[k]:centre(k);
  assert.ok(origin,k);
  const [x,z]=origin;
  const user={id:'a',x,z,hp:100,firedAt:time,firedGun:'pulse'};
  const owner={id:'b',x,z,hp:100};
  const events=[],calls=[];
  function send(p,a){events.push([p.id,typeof a==='string'?JSON.parse(a):a])}
  const ctx={players:new Map([['a',user],['b',owner]]),clock:()=>time,send,
    broadcast(a){send(user,a)},saveWorld(name,o){assert.equal(name,'rubble');journal=structuredClone(o)},
    loadWorld(name){return name==='rubble'?journal:null},
    modules:zoned?{zone:{authority(X,Z){calls.push([X,Z]);return {owner,epoch:7,key:'mock'}}}}:{}};
  const room=create(ctx);
  return {room,user,owner,events,calls,save:()=>journal,
    fire(data={},p=user){room.handle(p,{t:'rubble.lot',k,x,z,hit:5119,...data})},
    pass(ms){time+=ms;room.tick(ms/1000,time);user.firedAt=time}}
}
test('separate footprints in one parcel receive separate damage, clocks and repairs',()=>{
  const one='l136.-617.4r',two='l136.-617.0h';
  const f=fixture(one),[x,z]=centre(two);
  f.fire({k:two});f.fire({x,z});f.fire({k:'l136.-617.zz'});
  f.fire({k:'l0136.-617.4r'});f.fire({k:'l136.-617.4R'});f.fire({k:'l136.-617.4r.'});
  f.fire({x:f.user.x+.05});f.fire({hit:5120});f.fire({hit:-1});
  assert.equal(f.room.stats().sites,0);
  f.fire();f.fire();
  assert.equal(f.room.stats().pieces,1);
  f.pass(1560);f.fire({k:two,x,z,hit:0});
  assert.deepEqual(f.room.stats(),{sites:2,pieces:2});
  const j=f.save();
  assert.deepEqual(j.rows.map(r=>[r.k,r.x,r.z]),[[one,...centre(one).slice(0,2)],[two,x,z]]);
  const g=fixture(one,j);
  g.room.resume(g.user);
  assert.deepEqual(g.events.filter(([,m])=>m.initial).map(([,m])=>[m.k,m.d]),[[one,[8192+5119]],[two,[8192]]]);
  g.pass(180120);
  assert.equal(g.room.stats().sites,1);
  g.pass(2210);assert.equal(g.room.stats().sites,0);
  for(const wrong of [{x:x+1},{k:one},{score:0},{d:[8192+5120]},{d:[-1]},{f:[[0,0,1,0]]}]){
    const b=structuredClone(j);Object.assign(b.rows[1],wrong);
    assert.equal(fixture(one,b).room.stats().sites,1)
  }
});
test('a zone owner reviews damage at the real centre even when the tile is unloaded',()=>{
  const k='l-33.-408.6n',[x,z]=centre(k),f=fixture(k,null,true);
  f.fire({k:'l-33.-408.00'});f.fire({z:z+.05});
  assert.equal(f.events.length,0);
  f.fire();
  const [recipient,r]=f.events.at(-1);
  assert.equal(recipient,'b');assert.equal(r.t,'rubble.review');
  assert.deepEqual(f.calls,[[x,z],[x,z]]); // submit, then route to owner
  assert.equal(f.room.stats().sites,0);
  f.room.handle(f.owner,{t:'rubble.reviewed',n:r.n,e:6,ok:1,power:1});
  assert.equal(f.room.stats().sites,0);
  f.room.handle(f.owner,{t:'rubble.reviewed',n:r.n,e:7,ok:1,power:1});
  assert.equal(f.room.stats().sites,1);
  assert.ok(f.calls.every(([a,b])=>x===a&&z===b));
  assert.equal(f.save().rows[0].k,k);
  assert.equal(f.events.filter(([,m])=>m.t==='rubble.break').length,2)
});
test('a new avenue landmark validates addressed facets and survives resume',()=>{
  const k='a6201',n=towers[k][3],f=fixture(k);
  f.fire({hit:n*1048576});assert.equal(f.room.stats().sites,0);
  f.fire({hit:n*1048576-1});
  const g=fixture(k,f.save());
  g.room.resume(g.user);
  assert.equal(g.events.at(-1)[1].d[0],536870912+n*1048576-1);
  assert.equal(g.room.stats().sites,1)
})
