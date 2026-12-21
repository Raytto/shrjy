// Compare the two real room handlers. All clocks and players are local.
import assert from 'node:assert/strict';
import test from 'node:test';
import create from '../hosting/online/rubble.mjs';
import wings from '../hosting/online/rubble-avenue.mjs';
import {sceneDamage} from '../hosting/online/scene-damage.mjs';

function fire(gun,arena,wing){
  const target=wing?'a2101':'l-33.-407',unit=wing?536870912:8192;
  const [x,z,limit,faces]=wing?wings[target]:[-1039.95,-13007.3,sceneDamage.lotLimit];
  const hit=wing?faces*1048576-1:5119;
  const plot={t:'rubble.lot',k:target,x,z,hit};
  let t=200000;
  const p={id:'a',x,z,hp:80,ride:null,firedGun:gun};
  const frames=[],sync=[];
  const room=create({clock:()=>t,modules:arena?{arena:{}}:{},players:new Map([[p.id,p]]),
    send(_,m){sync.push(m)},broadcast(m){frames.push(m)}});
  const power=sceneDamage.lotPower[gun],count=Math.ceil(limit/power);
  for(let i=1;i<=count;i++){
    t+=1250;p.firedAt=t;
    room.handle(p,plot);
    room.handle(p,{...plot,hit:hit-1});
    assert.equal(frames.length,i,'two contacts on one shot');
    const last=frames.at(-1);
    assert.equal(last.d[0]%unit,hit);
    assert.equal(Math.floor(last.d[0]/unit),Math.min(limit,power*i));
    assert.equal(last.life,i===count?360:180);
    if(i===Math.ceil(count/2)){
      room.resume(p);
      assert.deepEqual(sync.find(m=>m.initial).d,frames.map(m=>m.d[0]));
    }
  }
  t+=1250;p.firedAt=t;room.handle(p,plot);
  assert.equal(frames.length,count);
  return frames.map(({d,life})=>[d[0],life])
}

for(const gun of Object.keys(sceneDamage.lotPower)){
  test(gun+' street and survival use identical lot damage, face, repair and resume',()=>{
    for(const wing of [false,true])assert.deepEqual(fire(gun,true,wing),fire(gun,false,wing))
  })
}
