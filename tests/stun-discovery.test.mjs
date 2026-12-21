import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {crc32} from 'node:zlib';
import {createSocket} from 'node:dgram';
import {readFileSync} from 'node:fs';
import {response,gate,listen} from '../hosting/online/stun.mjs';
const host='198.51.100.1',port=32853;
const bind=Buffer.from('000100002112a442b7e7a701bc34d686fa87dfae','hex');
test('fixed IPv4 mapped address, port and transaction (RFC 5769 values)',()=>{
 const v=response(bind,'192.0.2.1',port);
 assert.equal(v.toString('hex'),'0101000c2112a442b7e7a701bc34d686fa87dfae002000080001a147e112a643');
 assert.equal(v.length,32);
 assert.equal(response(bind,host,53),undefined)
});
test('valid padded attributes and optional fingerprint in both directions',()=>{
 const b=Buffer.concat([bind,Buffer.from('80220003616263008028000400000000','hex')]);
 b.writeUInt16BE(b.length-20,2);b.writeUInt32BE((crc32(b.subarray(0,-4-4))^0x5354554e)>>>0,b.length-4);
 const v=response(b,host,port);
 assert.equal(v.length,40);assert.equal(v.readUInt16BE(32),0x8028);
 assert.equal(v.readUInt32BE(36),(crc32(v.subarray(0,32))^0x5354554e)>>>0);
 b[25]^=1;assert.equal(response(b,host,port),undefined)
});
test('no TURN, legacy requests, redirects, address changes or input reflection',()=>{
 for(const type of [0,3,4,6,7,8,9,0x11,0x101,0x103,0x111,0x8001]){
   const b=Buffer.from(bind);b.writeUInt16BE(type);assert.equal(response(b,host,port),undefined)
 }
 for(const attr of ['0003000400000006','000200080001000000000000','0024000400000001','80280204','80220008']){
   const b=Buffer.concat([bind,Buffer.from(attr,'hex')]);b.writeUInt16BE(b.length-20,2);
   assert.equal(response(b,host,port),undefined)
 }
 for(const input of [Buffer.alloc(0),Buffer.alloc(19),Buffer.alloc(20),Buffer.concat([bind,bind]),Buffer.concat([bind,Buffer.alloc(512)])])assert.equal(response(input,host,port),undefined);
 for(const ip of ['0.0.0.0','::1','169.254.1.2','255.255.255.255','224.0.0.1','192.0.2.300'])assert.equal(response(bind,ip,port),undefined)
});
test('per-address and aggregate burst limits refill after a quiet period',()=>{
 const pass=gate();
 for(let i=0;i<64;i++)assert.ok(pass(host,0));assert.ok(!pass(host,0));
 for(let i=0;i<256;i++)assert.ok(pass('192.0.2.'+i,0));
 assert.ok(!pass('127.0.0.1',0));assert.ok(pass(host,1000));
 for(let i=0;i<2100;i++)pass('addr'+i,1000+5*i);
 assert.ok(!pass('extra',13000));assert.ok(pass('extra',75000))
});
test('loopback UDP discovery, no service credentials, identity or relay',async t=>{
 const s=listen(0,'127.0.0.1'),c=createSocket('udp4');t.after(()=>{c.close();s.close()});
 await once(s,'listening');const v=once(c,'message',{signal:AbortSignal.timeout(1500)});
 c.send(bind,s.address().port,'127.0.0.1');const [r,source]=await v;
 assert.equal(source.port,s.address().port);assert.deepEqual(r,response(bind,'127.0.0.1',c.address().port));
 const policy=readFileSync(new URL('../hosting/shrjy-stun.service.in',import.meta.url),'utf8');
 assert.match(policy,/SocketBindDeny=any\nSocketBindAllow=ipv4:udp:3478/);
 assert.match(policy,/DynamicUser=yes/);assert.match(policy,/NoNewPrivileges=yes/)
})
