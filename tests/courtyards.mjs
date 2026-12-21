// Checks the fixed 2 m grid, independently of the streamed footprint codec.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import table from '../hosting/online/rubble-map.mjs';
import clinics from '../hosting/online/hospitals.mjs';
import stops from '../hosting/online/motor-stops.mjs';
import prior from '../hosting/online/courtyard-prior.mjs';
import {metro,fixed,bays} from '../hosting/online/transit-map.mjs';
import create from '../hosting/online/rubble.mjs';

const hash=a=>createHash('sha256').update(JSON.stringify(a)).digest('hex');
const fits=JSON.parse(JSON.stringify(new Script(
  readFileSync(new URL('../src/city/courtyard-data.js',import.meta.url),'utf8')+';courtyardData'
).runInNewContext({})));
assert.equal(fits.length,190);
assert.equal(new Set(fits.map(e=>e[9])).size,fits.length);
assert.equal(prior.size,fits.length);
// Check the original 2.8.1 address range at exactly its original length.
assert.equal(table.length,1908+clinics.length+stops.filter(s=>s.front).length+5); // Hotpot rooms follow all garages.
assert.equal(hash(table.slice(0,1908)),'62d2c16602cfe1eb47c411782950a399eb77d97b3581ee2afe847e434b539d12','3.1.0 baseline');
assert.equal(hash(table.slice(0,1905).map((q,i)=>prior.get(i)||q)),
  '8963fe82e6f2abf2ba8df6c9095b9c1a43f240c2df109dda6207c4e451fc927d','2.8.1 baseline');
const round=(v,n=1)=>Math.round(v*n)/n;
for(const [id,name,ox,oz,x,z,w,d,a,source] of fits){
  const row=table[id],old=prior.get(id);
  assert.ok(old&&source&&/^(南苑 A 区|天悦府|华润凤凰城|复地 · 雍湖湾|绿水康城|三利宅院|蜀郡|伏龙|新怡花园|龙腾苑)/u.test(name),name);
  assert.ok(Math.abs(ox/100-old[0])<.51&&Math.abs(oz/100-old[1])<.51);
  assert.deepEqual(row.slice(0,2),[round(x),round(z)]);
  assert.deepEqual(row.slice(3,6),old.slice(3,6),'unchanged floors, addressable parts and room slots');
  assert.deepEqual(row.slice(6),[round(w,10),round(d,10),round(Math.cos(a),100),round(Math.sin(a),100),old[10]].map(v=>v||0));
  const lift=bays.find(v=>v[0]===id);
  assert(lift&&Math.hypot(lift[3]-x,lift[4]-z)<row[2]-9,'valid lift in '+id)
}
const addresses=bays.map(q=>prior.has(q[0])?[...q.slice(0,3),...q.slice(8)]:q);
assert.equal(hash([metro,fixed,addresses]),'d7539862b765f90706f73a5ae6e9856029fef15c125f82e466f3b0aab1297a99',
  '2.8.1 metro exits, manual lifts, non-yard shafts, yard floors and layer handles');
const time=5_000_000;
let save={format:2,revision:708,catalog:'chengdu-south-3',rows:[...prior].map(([i,[x,z]])=>({
  k:'b'+i,s:i+1,v:5,g:4,x,z,end:time+139000,born:time-20000,life:180,resume:0,
  d:[0,1,-1],f:[[1,.4,.6]],interruptions:0,mesh:{data:'stale'}
}))};
const load=()=>{
  const room=create({players:new Map(),clock:()=>time,loadWorld:()=>structuredClone(save),
      saveWorld:(_,s)=>save=structuredClone(s),send(){},broadcast(){}});
  room.join({});
  assert.deepEqual(room.stats(),{sites:prior.size,pieces:prior.size*3});
  return structuredClone(save)
};
const first=load();
assert.equal(first.yardLayout,1);
for(const r of first.rows){
  const b=table[Number(r.k.slice(1))];
  assert.deepEqual([r.x,r.z],b.slice(0,2));
  assert.equal(r.end,time+139000);
  assert.deepEqual(r.d,[0,1,-1]);
  assert.deepEqual(r.f,[[1,.4,.6]]);
  assert.equal(r.mesh,null)
}
assert.deepEqual(load(),first,'no second shift');
console.log('PASS',fits.length,'courtyard refits, original geometry and lift hashes, migrated journal twice');
