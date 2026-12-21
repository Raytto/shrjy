import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const code=readFileSync(new URL('../hosting/archive.js',import.meta.url),'utf8');
function lab(){
 let now=10000,attempts=0,timeout,record,closed=0;
 const requests=[];
 const indexedDB={open(){
   attempts++;
   const result={close(){closed++},transaction(){
     const tx={objectStore:()=>({
       put(v){record=v;return {}},get(){return {result:record}}
     })};
     queueMicrotask(()=>tx.oncomplete());return tx
   }};
   const req={result};requests.push(req);return req
 }};
 const archive=runInNewContext(code+';createParkArchive()',{indexedDB,Date:{now:()=>now},setTimeout:f=>{timeout=f;return 1},clearTimeout:()=>{}});
 return {archive,requests,time:v=>now+=v,expire:()=>timeout(),get attempts(){return attempts},get closed(){return closed}}
}
test('late IndexedDB open cannot leave a permanent cache miss or close a later successful connection',async()=>{
 const l=lab(),a=l.archive;
 const p=a.read('traffic'),q=a.read('rubble');l.expire();
 assert.equal(await p,null);assert.equal(await q,null);
 assert.equal(await a.write('traffic',{}),false);assert.equal(l.attempts,1);
 l.time(1600);
 const w=a.write('traffic',{world:'street',views:[]});
 l.requests[1].onsuccess();assert.ok(await w);
 l.requests[0].onsuccess();assert.equal(l.closed,1);
 assert.equal((await a.read('traffic')).world,'street');assert.equal(l.attempts,2);
 l.requests[1].result.onversionchange();assert.equal(l.closed,2);
 const resumed=a.read('traffic');l.requests[2].onsuccess();
 assert.equal((await resumed).world,'street');assert.equal(l.attempts,3);
 assert.equal(await a.write('wallet',{cash:1}),false);
 l.time(86400001);assert.equal(await a.read('traffic'),null)
});
test('graphics preference outlives street caches and accepts only supported values',async()=>{
 const l=lab(),a=l.archive,p=a.read('antialias');
 l.requests[0].onsuccess();assert.equal(await p,null);
 for(const value of [2,0,4,-1]){
   assert.equal(await a.write('antialias',value),true);
   l.time(7*86400000);assert.equal(await a.read('antialias'),value)
 }
 for(const invalid of [1,8,'4',null,{aa:4}])assert.equal(await a.write('antialias',invalid),false);
 assert.equal(await a.read('antialias'),-1)
});
