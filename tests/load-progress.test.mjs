import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {gzipSync} from 'node:zlib';
import {sourceReader} from '../tools/sources.mjs';
const {read}=sourceReader(new URL('../src/',import.meta.url));
const shell=read('boot.js');
function boot(){
 const nodes=new Map();
 const get=id=>{
   if(!nodes.has(id))nodes.set(id,{firstElementChild:{style:{}},setAttribute(k,v){this[k]=v}});
   return nodes.get(id)
 };
 const env={atob,Blob,Response,DecompressionStream,TextDecoder,URL,performance,location:{href:'file:///city.html'},
  navigator:{userAgent:'Test'},document:{hidden:true,getElementById:get,documentElement:{},querySelector:get,addEventListener(){}},
  addEventListener(){}};
 env.window=env;
 runInNewContext(shell,env);
 const rows=[],publish=env.siegeBoot;
 env.siegeBoot=(n,text)=>{publish(n,text);rows.push([n,text,get('loadPct').textContent])};
 return {env,rows,get}
}
test('two real city gzip payloads report every integer percent and actual uncompressed bytes',async()=>{
 const {env,rows,get}=boot(),data=runInNewContext(read('cddata.js')+';CDData',env);
 let count=0;
 await data.load(async(s,size,prior,total)=>{
   assert.equal(prior,count);
   const bytes=await env.siegeInflate(s,size,'解压地图',82,5,prior,total);
   assert.equal(bytes.length,size);count+=size;return bytes
 });
 assert.ok(data.roads.length>1000&&count>1e6);
 assert.deepEqual([...new Set(rows.map(x=>Number(/(\d+)%/.exec(x[1])[1])))],Array.from({length:101},(_,i)=>i));
 assert.ok(rows.every(([n],i)=>n>=82&&n<=87&&(!i||n>=rows[i-1][0])));
 const size=(count/1e6).toFixed(3);
 assert.deepEqual(rows.at(-1),[87,'解压地图 100%  '+size+' / '+size+' MB','87%']);
 assert.equal(get('loadTrack')['aria-valuenow'],87)
});
test('offline gzip waits for EOF and rejects corrupt or truncated streams before 100%',async()=>{
 const compressed=gzipSync(Buffer.alloc(12345,11));
 for(const [payload,length,invalid] of [[compressed,12345,false],[compressed,12346,true],[compressed,12344,true],[compressed.subarray(0,-3),12345,true]]){
   const {env,rows}=boot();
   const result=env.siegeInflate(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip')),length,'解压离线包',80,1);
   if(invalid){await assert.rejects(result);assert.ok(!rows.some(([,s])=>s.includes('100%')))}
   else{assert.equal((await result).length,length);assert.equal(rows.at(-1)[0],81)}
 }
});
