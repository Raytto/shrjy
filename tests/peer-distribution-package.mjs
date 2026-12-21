// Offline release check. Accept a site directory and the writeSite JSON.
// No calls to the public site and no writes to the candidate.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {packageDigest} from '../hosting/online/package-rendezvous.mjs';

if(!process.argv[2])throw Error('Use node tests/peer-distribution-package.mjs <site> [manifest]');
const root=resolve(process.argv[2]),file=resolve(process.argv[3]||root+'.json');
const meta=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
const digest=v=>createHash('sha256').update(v).digest('hex');
const web=name=>readFileSync(join(root,'web',name));
const shell=web('index.html'),html=shell.toString('utf8');
assert.equal(digest(shell),meta.shellHash);
assert.equal(packageDigest(join(root,'web','index.html')),meta.digest);
assert.ok(html.includes("sha='"+meta.digest+"'"));
assert.ok(!html.includes('__PACKAGE_PARTS__')&&!html.includes('__PACKAGE_STRIDE__'));
const main=web(meta.file),gzip=web(meta.file+'.gz');
assert.equal(main.length,meta.bytes);assert.equal(digest(main),meta.digest);
assert.equal(gzip.length,meta.compressed);assert.equal(digest(gzip),meta.gzipHash);
assert.ok(main.equals(gunzipSync(gzip)));
const {packageParts:parts}=meta;
assert.equal(parts.length,Math.ceil(main.length/524288));
assert.ok(html.includes(JSON.stringify(parts.map(p=>p.digest))));
let size=0;
for(const [i,p] of parts.entries()){
 assert.equal(p.file,'city-'+p.digest.slice(0,16)+'.js');
 const body=web(p.file),gz=web(p.file+'.gz');
 assert.equal(body.length,p.bytes);assert.equal(digest(body),p.digest);
 assert.equal(gz.length,p.compressed);assert.equal(digest(gz),p.gzipHash);
 assert.ok(body.equals(gunzipSync(gz)));
 assert.ok(body.equals(main.subarray(i*524288,(i+1)*524288)));
 size+=gz.length
}
const shellBytes=gzipSync(shell).length;
console.log(JSON.stringify({version:meta.version,main:meta.file,decoded:main.length,
  httpGzip:gzip.length,splitGzip:size,parts:parts.length,poster:web(meta.vista).length,shellGzip:shellBytes,
  cold:gzip.length+shellBytes+web(meta.vista).length}));
