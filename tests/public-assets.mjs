import {publicSite} from './site-origin.mjs';
// Inspect the independent game site, including both WSS upgrades. No account,
// game commands, auth token or SMS are used. Run after switching current.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {request} from 'node:https';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
const WebSocket=createRequire(new URL('../hosting/online/package.json',import.meta.url))('ws');
const origin=publicSite();
const sha=b=>createHash('sha256').update(b).digest('hex');
function fetchAsset(path,method='GET',encoding='identity'){
 return new Promise((ok,no)=>{
  const req=request(origin+path,{method,headers:{'Accept-Encoding':encoding},signal:AbortSignal.timeout(35000)},res=>{
   const chunks=[];let n=0;
   res.on('data',b=>{n+=b.length;if(n>24000000)req.destroy(Error('unexpected asset size'));else chunks.push(b)});
   res.on('error',no);
   res.on('end',()=>res.statusCode===200?ok({headers:res.headers,body:Buffer.concat(chunks)}):no(Error(path+' returned '+res.statusCode)));
  });
  req.on('error',no);req.end()
 })
}
async function upgrade(route){
 const s=new WebSocket(origin.replace('https:','wss:')+route,{origin,handshakeTimeout:10500});
 let status;
 s.once('upgrade',res=>{status=res.statusCode});
 try{
  const code=await new Promise((resolve,reject)=>{
   const t=setTimeout(()=>s.terminate(),15000);
   s.once('error',reject);
   s.once('open',()=>s.close(1000));
   s.once('close',c=>{clearTimeout(t);resolve(c)})
  });
  assert.equal(status,101);
  assert.equal(code,1000);
  console.log(route,status,code)
 }finally{if(s.readyState!==WebSocket.CLOSED)s.terminate()}
}
const dir=process.argv[2];
if(dir!=='connections'){
 const meta=JSON.parse(readFileSync(dir+'.json','utf8'));
 const manifest=new Map(readFileSync(join(dir,'checksums.sha256'),'utf8').trim().split(/\r?\n/).map(l=>[l.slice(66),l.slice(0,64)]));
 const home='/?qa=1';
 const head=await fetchAsset(home,'HEAD');
 const build=head.headers['x-park-build'];
 assert.equal(build,'V'+meta.version+'-'+meta.fingerprint);
 const page=(await fetchAsset(home)).body.toString('utf8');
 assert(page.includes('name="park-build" content="'+meta.fingerprint+'"'));
 assert(page.includes(meta.file)&&page.includes(meta.digest)&&!page.includes('__VISIT_PROOF__'));
 console.log('Build',build,Buffer.byteLength(page));
 const scripts=[meta.file,...meta.packageParts.map(p=>p.file),...meta.patchFiles.flatMap(p=>[p.file,'city-'+p.base+'.js'])];
 for(const file of new Set([...scripts,meta.vista,meta.cover])){
  assert(/^(city|vista)-[0-9a-f]{16}\.(js|webp)$/.test(file));
  const js=scripts.includes(file);
  const {body,headers}=await fetchAsset('/'+file,'GET',js?'gzip':'identity');
  if(js){
   assert.equal(headers['content-encoding'],'gzip');
   assert.equal(sha(body),manifest.get('web/'+file+'.gz'));
  }
  const plain=js?gunzipSync(body):body;
  assert.equal(sha(plain),manifest.get('web/'+file));
  assert(file.includes(sha(plain).slice(0,16)));
  console.log('OK',file,body.length,plain.length,sha(plain))
 }
}
const status=JSON.parse((await fetchAsset('/online/status')).body);
assert.equal(status.cap,60);
assert(Number.isInteger(status.players)&&status.players>=0&&status.players<=status.cap);
console.log('Street',status.players,status.cap);
for(const route of ['/online/ws','/online/ws?arena=1','/online/ws?package=1'])await upgrade(route);
console.log('PASS verified',origin,'HTTPS + street, arena and package WSS')
