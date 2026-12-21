// Exercise the actual room validator, with synthetic damage and time only.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import create from '../hosting/online/rubble.mjs';
import map from '../hosting/online/rubble-map.mjs';

const start=1952;
const centers=[[-1132,-4715],[618,-4189],[433,-1018],[-659,1590],[-677,179]];
test('Five dining rooms append after the intact 3.3 city, hospitals and garages',()=>{
 const digest=createHash('sha256').update(JSON.stringify(map.slice(0,start))).digest('hex');
 assert.equal(digest,'6b1e36baa59937cfbcc10b847f78382896bedc1452f84728d24517b25fc6b728');
 for(const [offset,center] of centers.entries()){
   const row=map[start+offset];
   assert.deepEqual(row.slice(0,2),center);
   assert.deepEqual(row.slice(2,8),[18,1,39,0,9.2,4.6]);
   assert.equal(row[10],4)
 }
});

test('Diner chairs and tables survive snapshot, reconnect and repair on their own address',()=>{
 let time=8e6,state;
 const visitors=[],updates=[],players=new Map();
 const room=()=>create({clock:()=>time,players,send:(_,m)=>visitors.push(m),broadcast:m=>updates.push(m),
   loadWorld:()=>structuredClone(state),saveWorld:(_,s)=>{state=structuredClone(s)}});
 const first=room(),ids=[12,15,28,30].map(i=>i*65);
 for(const [i,[x,z]] of centers.entries()){
   const p={id:'guest-'+i,x,y:.1,z,hp:100,firedAt:time,ride:null};
   players.set(p.id,p);
   const index=start+i,k='b'+index,n=map[index][4];
   const msg={t:'rubble.break',k,x,z,d:ids};
   first.handle(p,{...msg,d:[65*n]});
   assert.equal(first.stats().pieces,i*4,'accepted unknown table member');
   first.handle(p,msg);first.handle(p,msg);
   assert.equal(first.stats().pieces,(i+1)*4);
   time+=80;first.tick(.08,time);
   assert.equal(updates.at(-1).k,k);assert.deepEqual(updates.at(-1).d,ids)
 }
 first.leave();assert.equal(state.rows.length,5);
 const next=room();
 for(const method of ['join','resume']){
   visitors.length=0;next[method]({id:'viewer'});
   for(const i of centers.keys()){
     const list=visitors.filter(m=>m.k==='b'+(start+i)&&m.t==='rubble.break');
     assert.ok(list.length&&list.every(m=>m.initial));assert.deepEqual(list.flatMap(m=>m.d||[]),ids)
   }
 }
 time+=181e3;next.idle(time);
 assert.deepEqual(next.stats(),{sites:0,pieces:0});
 assert.equal(updates.filter(m=>m.t==='rubble.done').length,5);next.leave()
});
