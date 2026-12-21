// node tests/peer-distribution-live.mjs <frozen-site-directory> [https://tfgta.com]
// One disposable WebView2 profile, anonymous game menu only. Keep the two
// peers on this machine, deliberately stop the test donor after one part.
// Only the site's own fragment files are fetched during the repair.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,mkdtempSync,writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {Script} from 'node:vm';

const [site,url='https://tfgta.com',option]=process.argv.slice(2);
assert(site,'Supply a frozen site directory with its sibling .json metadata');
const folder=resolve(site),origin=new URL(url).origin;
assert.equal(url.replace(/\/$/,''),origin);
assert(['https://tfgta.com','https://shrjy.pangruitao.com'].includes(origin)||/^http:\/\/127\.0\.0\.1:\d+$/.test(origin));
const meta=JSON.parse(readFileSync(folder+'.json','utf8').replace(/^\uFEFF/,''));
const shell=readFileSync(join(folder,'web','index.html'));
assert.equal(createHash('sha256').update(shell).digest('hex'),meta.shellHash);
assert.equal(meta.file,'city-'+meta.digest.slice(0,16)+'.js');
assert.match(meta.digest,/^[a-f0-9]{64}$/);
assert(meta.packageParts.length>1);
const parts=meta.packageParts.map(p=>{
 assert.match(p.digest,/^[a-f0-9]{64}$/);
 assert.equal(p.file,'city-'+p.digest.slice(0,16)+'.js');
 return '/'+p.file
});
const html=shell.toString('utf8').replace(/\r\n/g,'\n');
const first=html.indexOf('function createPackagePeers('),last=html.indexOf('  let peers;',first);
assert(first>0&&last>first,'missing peer loader');
const source=html.slice(first,last).trim();
assert(source.includes(JSON.stringify(meta.packageParts.map(p=>p.digest))));
assert(!source.includes('__VISIT_PROOF__'));

// Run the frozen loader in two local, consented contexts. Signalling travels
// inside this page; the actual data channel, compression, hash checks and
// same-origin HTTP requests all use the browser implementations.
async function probe({fingerprint,digest,src,size,parts,origin}){
 const marker=window.repairProof={phase:'start',done:false,started:performance.now(),sent:[],requests:[],http:[],counts:{},stun:[]};
 const native=window,fetchAsset=window.fetch.bind(window),socket=[],pipe=[];
 const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
   b=>b.toString(16).padStart(2,'0')).join('');
 const matches=async (data,expected=digest,length=size)=>data.length===length&&await hash(data)===expected;
 let started;
 const waiting=new Promise(ok=>{started=ok});
 function participant(seed){
   const index=seed?0:1;
   // Never advertise to the public pool or contact another player's browser.
   class WebSocket{
     constructor(){
       socket[index]=this;
       queueMicrotask(()=>this.onopen())
     }
     deliver(msg){queueMicrotask(()=>this.onmessage({data:JSON.stringify(msg)}))}
     send(raw){
       const m=JSON.parse(raw);
       if(seed&&m.kind==='seed'&&m.sha===digest){this.deliver({kind:'ready'});started();return}
       if(!seed&&m.kind==='get'&&m.sha===digest){this.deliver({kind:'start',count:1});return}
       if(m.slot!==0||m.kind!==(seed?'answer':'offer'))throw Error('signal');
       socket[1-index].deliver(m)
     }
     close(){}
   }
   class RTCPeerConnection extends native.RTCPeerConnection{
     constructor(opts){
       super({...opts,iceServers:[]});
       marker.stun.push(opts.iceServers[0]?.urls||'local')
     }
     createDataChannel(label,options){
       const ch=pipe[index]=super.createDataChannel(label,options),write=ch.send.bind(ch);
       ch.send=data=>{
         if(typeof data==='string'){
           const part=JSON.parse(data).part;
           if(!seed)marker.requests.push(part);
           else if(marker.sent.length){marker.cut=part;ch.close();return}
           else marker.sent.push(part)
         }
         return write(data)
       };
       return ch
     }
   }
   const window={isSecureContext:native.isSecureContext,WebSocket,RTCPeerConnection,
     CompressionStream,DecompressionStream,crypto,HTMLDialogElement};
   window.top=window;
   const navigator={},addEventListener=()=>{},localStorage={getItem:()=>'1'};
   const document={hidden:false,addEventListener,createElement:k=>native.document.createElement(k),
     getElementById:()=>({append(){}}),querySelectorAll:()=>[]};
   const fetch=async(path,opts)=>{
     const part=parts.indexOf(path);
     if(part<0||opts.mode!=='same-origin'||opts.credentials!=='omit'||opts.redirect!=='error')throw Error('unexpected path');
     const res=await fetchAsset(path,opts);
     marker.http.push([part,res.status,res.headers.get('content-encoding')]);
     return res
   };
   /* frozen peer loader */
   const shipped=[...native.document.scripts].some(s=>s!==native.document.currentScript&&s.textContent.includes(createPackagePeers.toString()));
   if(!shipped)throw Error('different loader');
   return createPackagePeers({size,sha:digest,src,matches,cached:async()=>null,mb:n=>(n/1e6).toFixed(2),
     update(){},hit(k,n=1){if(!seed)marker.counts[k]=(marker.counts[k]||0)+Math.round(n)}})
 }
 try{
   if(location.origin!==origin||document.querySelector('meta[name="park-build"]')?.content!==fingerprint||
      document.querySelector('meta[name="park-package"]')?.content!==digest)throw Error('wrong release');
   marker.phase='cache';
   // Load the donor exclusively from the same profile's already verified
   // regular menu startup. Never use the main file as a fallback here.
   const cached=await fetchAsset(src,{mode:'same-origin',credentials:'omit',cache:'only-if-cached'});
   const bytes=new Uint8Array(await cached.arrayBuffer());
   if(!cached.ok||!await matches(bytes))throw Error('menu cache');
   marker.phase='pair';
   const donor=participant(true),player=participant(false);
   donor.loaded(bytes);donor.ready();await waiting;
   marker.phase='repair';
   const result=await player.get();
   marker.digest=result&&await hash(result);
   if(!result||result.length!==size||marker.digest!==digest)throw Error('digest');
   marker.phase='verified'
 }catch(e){marker.error=e.name}
 finally{
   for(const channel of pipe)channel?.close();
   marker.elapsed=Math.round(performance.now()-marker.started);
   marker.done=true
 }
}

const settings={fingerprint:meta.fingerprint,digest:meta.digest,src:'/'+meta.file,size:meta.bytes,parts,origin};
const code='void ('+probe.toString().replace('/* frozen peer loader */',()=>source)+')('+JSON.stringify(settings)+')';
new Script(code);
const launch='(()=>{const el=document.createElement("script");el.textContent='+JSON.stringify(code)+';document.head.append(el);el.remove()})()';
const steps=[
 ':until document.querySelector("#playNow")?.getClientRects().length',
 launch,
 ...[12,24,36].map(t=>':until repairProof.done||performance.now()-repairProof.started>'+t*1000),
 ':until repairProof.done','({verifiedRepair:repairProof})'
];
assert(steps.every(s=>!/[\r\n]/.test(s)));
if(option==='--check'){
 new Script(launch);
 console.log('PASS compiled isolated repair probe',origin,meta.fingerprint,parts.length);
}else{
 assert.equal(option,undefined);
 const root=process.env.CWW_JOB_RUNTIME;
 assert(root,'CWW_JOB_RUNTIME is required for an isolated browser');
 const dir=mkdtempSync(join(root,'peer-live-')),profile=join(dir,'profile');
 const host=process.env.SHRJY_QA_HOST||join(root,'host','qaHost.exe');
 const file=join(dir,'steps.txt');
 writeFileSync(file,steps.join('\n'),{flag:'wx'});
 console.log('Live package QA',dir,origin,meta.fingerprint);
 try{
   const run=spawnSync(host,[origin+'/?qa=1',file,'1180','700',profile],
     {encoding:'utf8',windowsHide:true,timeout:160000});
   const lines=(run.stdout||'').split(/\r?\n/);
   const result=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s)).find(s=>s.verifiedRepair)?.verifiedRepair;
   writeFileSync(join(dir,'result.json'),JSON.stringify({origin,build:meta.fingerprint,status:run.status,result},null,2));
   assert.equal(run.status,0,run.error?.message||'Host failed during menu or probe');
   assert(lines.some(s=>s.startsWith('Check [[],'))&&!lines.some(s=>s.includes('ERROR ')));
   assert.equal(result?.phase,'verified');
   assert.equal(result.digest,meta.digest);
   assert.equal(result.counts.handshake,1);
   assert.equal(result.counts.received,1);
   assert.equal(result.counts.gaps,parts.length-1);
   assert.equal(result.counts.repairOk,1);
   assert.equal(result.counts.repairBytes,meta.bytes-meta.packageParts[0].bytes);
   assert.deepEqual(result.sent,[0]);assert.equal(result.cut,1);
   assert.deepEqual(result.requests,[0,1]);
   const target=origin.startsWith('https:')?'stun:'+new URL(origin).hostname+':3478':'local';
   assert.deepEqual(result.stun,[target,target]);
   assert(result.http.every(([,status,encoding])=>status===200&&encoding==='gzip'));
   assert.deepEqual(result.http.map(([i])=>i).sort((a,b)=>a-b),parts.slice(1).map((_,i)=>i+1));
   console.log('PASS live HTTP repair',JSON.stringify({origin,localRTC:1,repair:result.http.length,
     repairBytes:result.counts.repairBytes,elapsed:result.elapsed,digest:result.digest}))
 }finally{
   await rm(profile,{recursive:true,force:true,maxRetries:10,retryDelay:200})
 }
}
