// Only synthetic players, time and journal storage. Exercise the room's
// address validator, checkpoint reader, visitor snapshots and repair jobs.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import create from '../hosting/online/rubble.mjs';
import table from '../hosting/online/rubble-map.mjs';
import clinics from '../hosting/online/hospitals.mjs';
import stops from '../hosting/online/motor-stops.mjs';

const ward=1908,workshop=ward+clinics.length;
const fronts=stops.filter(q=>q.front),end=workshop+fronts.length;

test('service wings follow actual hospital and workshop stops in fixed room order',()=>{
 assert.equal(clinics.length,15);assert.equal(fronts.length,29);
 for(let i=ward;i<end;i++){
   const clinic=i<workshop,s=clinic?clinics[i-ward]:fronts[i-workshop].front;
   const [x,z,,levels,n,cells,w,d,co,si]=table[i];
   assert.equal(x,Math.round(s.x-(clinic?10.7:0)*Math.sin(s.a)));
   assert.equal(z,Math.round(s.z+(clinic?10.7:0)*Math.cos(s.a)));
   assert.ok(Math.abs(Math.cos(s.a)-co)<.0051&&Math.abs(Math.sin(s.a)+si)<.0051);
   assert.deepEqual([levels,n,cells],[clinic?3:1,clinic?213:4,0]);
   assert.equal(w,clinic?20.4:8.5);assert.equal(d,clinic?10.6:Math.round((s.depth+.28)*10)/10)
 }
});

test('all service sites and older software park holes survive a shared journal, resume and repair',()=>{
 let time=8e6,file;
 const messages=[],updates=[];
 const players=new Map();
 const room=()=>create({clock:()=>time,players,send:(_,m)=>messages.push(m),broadcast:m=>updates.push(m),
   loadWorld:()=>structuredClone(file),saveWorld:(_,s)=>{file=structuredClone(s)}});
 const old=[[0,5201],[2,45769],[562,7022],[1794,264],[1857,319]];
 const targets=[...old,...Array.from({length:end-ward},(_,i)=>[i+ward,i<clinics.length?13327:11])];
 const r=room();
 for(const [i,id] of targets){
   const [x,z,,levels,n,cells]=table[i],k='b'+i;
   const p={id:'p'+i,x,y:1,z,hp:100,firedAt:time,ride:null};
   const msg={t:'rubble.break',k,x,z,d:[id]};
   players.set(p.id,p);
   const count=r.stats().pieces;
   for(const d of [[65*n],[-1-cells*512],[65*n-1,65*n],[id,-.5]])r.handle(p,{...msg,d});
   r.handle(p,{...msg,d:[],f:[levels,0,1,0]});
   assert.equal(r.stats().pieces,count,'bad address '+k);
   r.handle(p,msg);r.handle(p,msg);
   assert.equal(r.stats().pieces,count+1,'new shot '+k);
   time+=73;r.tick(.073,time);
   assert.equal(updates.at(-1).k,k);
   assert.deepEqual(updates.at(-1).d,[id]);
   if(i>=ward){
     r.handle(p,{...msg,d:[],f:[0,.2,1,0]});
     assert.equal(r.down(i),true,'failed service collapse '+k)
   }
 }
 r.leave();assert.equal(file.rows.length,targets.length);
 for(let iteration=0;iteration<2;iteration++){
   const restored=room();
   assert.deepEqual(restored.stats(),{sites:targets.length,pieces:targets.length});
   messages.length=0;
   if(iteration)restored.resume({id:'b'});else restored.join({id:'b'});
   for(const [i,id] of targets){
     const list=messages.filter(m=>m.k==='b'+i&&m.t==='rubble.break');
     assert.ok(list.length&&list.every(m=>m.initial));
     assert.deepEqual(list.flatMap(m=>m.d||[]),[id]);
     assert.equal(list.filter(m=>m.f).length,i<ward?0:1)
   }
   if(!iteration){restored.leave();time+=7e3;continue}
   time+=181e3;restored.idle(time);
   assert.deepEqual(restored.stats(),{sites:44,pieces:44});
   time+=181e3;restored.idle(time);
   assert.deepEqual(restored.stats(),{sites:0,pieces:0});
   assert.equal(updates.filter(m=>m.t==='rubble.done').length,targets.length);
   restored.leave()
 }
 assert.equal(file.rows.length,0)
});
