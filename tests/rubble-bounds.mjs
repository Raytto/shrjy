// Coarse defensive checks on a synthetic room. Geometry stays client-side.
// The server verifies only source addresses, sums, radius and the lease.
import create from '../hosting/online/rubble.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
let now=3_000_000,stored,commits=0;
const sent=[],p={id:'a',x:-573,z:-59,hp:100,firedAt:now,firedGun:'pulse',zones:1};
const players=new Map([[p.id,p]]);
const ctx={players,clock:()=>now,modules:{zone:{authority:()=>({owner:p,epoch:7})}},
  send:(_,m)=>sent.push(m),broadcast:m=>sent.push(m),
  saveWorld:(type,data)=>{assert.equal(type,'rubble');stored=structuredClone(data);commits++},
  loadWorld:()=>structuredClone(stored)};
let room=create(ctx);
const k='p-48.-5';
room.handle(p,{t:'rubble.break',rid:1,e:7,k,x:-573,z:-59,d:[0,1]});
const j=stored.rows[0];
assert.equal(j.k,k);assert.equal(j.s,1);assert.equal(j.g,1);
function body({dx=0,dz=0,deck=0,w=8880000,h=Math.round(w/(1.55**2)),after=[]}={}){
  const bytes=[];
  for(let n of [1,1,0,1,(deck+2048)*1048576+(dz+512)*1024+dx+512,w,h,...after]){
    while(n>=128){bytes.push(128+n%128);n=Math.floor(n/128)}
    bytes.push(n)
  }
  return Buffer.from(bytes).toString('base64')
}
function submit(data,more={}){
  now+=125;
  room.handle(p,{t:'rubble.heap',k,s:j.s,g:j.g,e:7,n:1,i:0,data,...more});
  room.tick(.125,now)
}
const good=body();
for(const [data,more] of [
  [good,{s:-1}],[good,{e:6}],[good,{i:1}],[good,{n:17}],[good,{g:2}],
  [good+'==='],[good.slice(0,-1)],['*'+good.slice(1)],[body({after:[0]})],
  [body({dx:37})],[body({dz:-31})],[body({deck:5})],[body({w:16000000})],
  [body({h:4400000})],[body({w:888})],['AQAAAA==']
]){
  submit(data,more);
  assert.ok(!stored.rows[0].mesh,'out-of-bounds mesh accepted')
}
assert.equal(commits,1);
submit(good);
assert.equal(commits,2);assert.equal(stored.rows[0].mesh,good);
submit(good);assert.equal(commits,2);
room=create(ctx);room.join(p);
const proof=sent.at(-1);
assert.ok(proof.has&&proof.ver===stored.catalog&&proof.bytes===good.length);
assert.equal(proof.hash,createHash('sha256').update(JSON.stringify([stored.catalog,k,j.s,j.v,j.g,good])).digest('hex'));
room.handle(p,{t:'rubble.pull',k,s:j.s,g:j.g});
assert.equal(sent.at(-1).data,good);
// A damaged local save should not erase the actual pavement cut or spoil
// the timer. Drop just this invalid mesh, then wait for a fresh owner view.
stored.rows[0].mesh=body({h:1});
room=create(ctx);room.join(p);
assert.equal(commits,3);assert.equal(stored.rows[0].mesh,null);
assert.deepEqual(stored.rows[0].d,[0,1]);
assert.equal(stored.rows[0].end,j.end);
assert.equal(sent.at(-1).has,0);
console.log('PASS 16 rejected records, one durable receipt, hash, cold pull and safe mesh recompute');