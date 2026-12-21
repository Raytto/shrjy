import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {alphabet,encodeCity,decodeCity} from '../tools/offline-codec.mjs';
import {unpack,pack} from '../build.mjs';

test('offline encoding fits the inline script alphabet and round trips every tail length',()=>{
 assert.equal(alphabet.length,85);
 assert.equal(new Set(alphabet).size,85);
 assert.doesNotMatch(alphabet,/[\s'"/<>\\&`$]/);
 const patterns=[Buffer.alloc(260,0),Buffer.alloc(260,255),Buffer.from(Array.from({length:260},(_,i)=>(131*i+71)&255))];
 for(const b of patterns)for(let i=0;i<=b.length;i++){
   const chunk=b.subarray(0,i),data=encodeCity(chunk);
   assert.equal(data.length,Math.ceil(i/4)*5);assert.deepEqual(Buffer.from(decodeCity(data,i,alphabet)),chunk)
 }
 assert.throws(()=>decodeCity('????',4,alphabet));
 assert.throws(()=>decodeCity('~~~~~',4,alphabet));
 assert.throws(()=>decodeCity('<<<<>',4,alphabet))
});
test('hosted games still accept existing gzip wrappers as well as current builds',()=>{
 const script='alert("早安成都 😁")',raw='<script>'+script+'</script>';
 const old='<script>/*chengdu-gzip-1*/const bytes=atob(\''+gzipSync(script).toString('base64')+'\')</script>';
 assert.equal(unpack(old),raw);assert.equal(unpack(pack(raw)),raw);
 assert.throws(()=>pack(old));assert.throws(()=>pack(pack(raw)))
});
