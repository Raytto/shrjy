// Only synthetic data, including both old and new unversioned checkpoints.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {sameBuildings,survivingDigest} from '../hosting/online/old-footprints.mjs';
import create from '../hosting/online/rubble.mjs';
import table from '../hosting/online/rubble-map.mjs';
import yardPrior from '../hosting/online/courtyard-prior.mjs';
// Reconstruct the exact pre-fit table to retain the 2.5.0 integrity guard.
// tests/courtyards.mjs compares its structural addresses with today's table.
const survivors=sameBuildings.flatMap(([a,b,offset])=>Array.from({length:b-a+1},(_,i)=>yardPrior.get(a+i+offset)||table[a+i+offset]));
assert.equal(survivors.length,1678);
assert.equal(createHash('sha256').update(JSON.stringify(survivors)).digest('hex'),survivingDigest);
const next=k=>'b'+(k+28);
assert.deepEqual(table[1757+28].slice(0,2),[-907,-3870]);
assert.deepEqual(table[1758+28].slice(0,2),[-632,-3855]);
assert.deepEqual(table[1780+28].slice(0,2),[-28,164]);
let t=7e6,n=0;
const test=(k,[x,z])=>({k,x,z,s:++n,v:4,g:3,born:t-10000,end:t+59000,life:180,resume:t+5000,
  interruptions:1,d:[0],f:[]});
const valid=[test('b1756',table[1756+28]),test('s-5.3',[-56,43])];
const original=[...valid,test('b1757',[-55,-4806]),test('b1758',[55,-4806]),test('s1.-400',[15,-4796])];
const modern=[...valid];
for(let i=1757;i<=1780;i++){
  const old=test('b'+(i+2),table[i+28]);
  original.push(old);modern.push({...old,k:'b'+i})
}
const expected=modern.map(m=>m.k[0]==='b'?{...m,k:next(Number(m.k.slice(1)))}:m);
const versioned=[...modern,test('b0',[-118,-27]),test('b1755',[2100,245]),test('s0.190',[2,2285])];
for(const list of [original,modern,versioned]){
  let save={format:2,revision:n,rows:list,...(list===versioned?{catalog:'chengdu-north-2'}:{})};
  for(let pass=0;pass<2;pass++){
    const incoming=[];
    const r=create({players:new Map(),loadWorld:()=>structuredClone(save),saveWorld:(_,s)=>save=structuredClone(s),
      send:(_,m)=>incoming.push(m),clock:()=>t,broadcast(){}});
    r.join({});
    assert.deepEqual(r.stats(),{sites:modern.length,pieces:modern.length});
    assert.deepEqual(incoming.map(m=>[m.k,m.s,m.x,m.z,m.left,m.pause]),expected.map(m=>[m.k,m.s,m.x,m.z,59,5]));
    assert.equal(save.catalog,'chengdu-south-3');
    assert.deepEqual(save.rows.map(m=>m.k),expected.map(m=>m.k))
  }
}
console.log('PASS 1678 stable footprints by digest, 24 transition buildings, 3 old formats including 2.5.0, retired rows, 2 loads each');
