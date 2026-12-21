// WebView2 + real WebRTC. Each case has its own loopback server and clean
// browser profiles. No production service, login, STUN or public assets.
// SHRJY_QA_HOST=... node tests/peer-distribution-browser.mjs [case ...]
// SHRJY_PACKAGE optionally selects a built release instead of the worktree.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash,randomInt} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {once} from 'node:events';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {hosted} from '../build-hosted.mjs';
import {byteDelta} from '../hosting/delta.mjs';
import {createSite} from '../hosting/online/server.mjs';
import field from '../hosting/online/field.mjs';
import activity from '../hosting/online/activity.mjs';
import motor from '../hosting/online/motor.mjs';
import rubble from '../hosting/online/rubble.mjs';
import transit from '../hosting/online/transit.mjs';

const cases={
 default:[],decline:[],alone:[],restricted:[],saving:[],delta:[],pair:['seed','seed'],multi:['seed','seed','slow'],
 corrupt:['seed','corrupt'],disconnect:['drop','seed'],
 partial:['drop','drop'],revoke:['seed','seed']
};
const names=process.argv.length>2?process.argv.slice(2):Object.keys(cases);
for(const name of names)assert(Object.hasOwn(cases,name),'Unknown case '+name);
const temp=process.env.CWW_JOB_RUNTIME||tmpdir();
const host=resolve(process.env.SHRJY_QA_HOST||(process.env.CWW_JOB_RUNTIME?
 join(temp,'host','qaHost.exe'):fileURLToPath(new URL('../tools/film/qaHost.exe',import.meta.url))));
const run=mkdtempSync(join(temp,'pkg-qa-'));
function release(dir){
 const meta=JSON.parse(readFileSync(dir+'.json','utf8').replace(/^\uFEFF/,''));
 const web=name=>readFileSync(join(dir,'web',name));
 return {...meta,index:web('index.html').toString('utf8'),asset:web(meta.file),poster:web(meta.vista),
   parts:meta.packageParts.map(part=>({...part,bytes:web(part.file)}))}
}
const source=process.env.SHRJY_PACKAGE?release(process.env.SHRJY_PACKAGE):hosted();
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(sha(source.asset),source.digest);
assert.equal(sha(Buffer.concat(source.parts.map(p=>p.bytes))),source.digest);
for(const part of source.parts)assert.equal(sha(part.bytes),part.digest);
const all=source.parts.map((_,i)=>i);
const sorted=values=>values.slice().sort((a,b)=>a-b);
const size=Buffer.byteLength(source.asset);
const zipped=gzipSync(source.asset,{level:9}),slices=source.parts.map(p=>gzipSync(p.bytes,{level:9}));
// A lab-only old build, primed once before pressing Allow. Only the patch
// list changes in the shell; use the release loader and its real delta format.
const old=Buffer.from(source.asset);old[0]^=1;
const delta=byteDelta(old,Buffer.from(source.asset)),oldId=sha(old).slice(0,16),deltaId=sha(delta).slice(0,16);
const patchShell=source.index.replace(/const updates=\[.*?\],opts=/,
 'const updates='+JSON.stringify([[oldId,deltaId,delta.length]])+',opts=');
console.log('PACKAGE QA',run,source.file,all.length,'parts');

// Runs only in a private copy of the HTML shell, before its loader. Observe
// protocol metadata and the actual executed script. Never log SDP or payloads.
function monitor(role,donor,size,prior){
 const p=window.packageTest={role,tx:[],rx:[],count:0,requested:[],sent:[],received:[],
   closed:[],flipped:[],opened:0,prompts:0,main:[],revoke:false,bytes:0,atScript:0};
 if(role==='saving')Object.defineProperty(navigator,'connection',{value:{saveData:true}});
 const prime=role==='delta'?fetch(prior,{mode:'same-origin',credentials:'omit'}).then(r=>r.arrayBuffer()):null;
 const button=()=>document.querySelector('#splash .pkgToggle');
 const stream=new MutationObserver(mutations=>{
   for(const m of mutations)for(const n of m.addedNodes)if(n.nodeName==='SCRIPT'&&n.textContent.length>size/3){
     p.atScript=Math.round(performance.now());const raw=new TextEncoder().encode(n.textContent);
     crypto.subtle.digest('SHA-256',raw).then(hash=>p.main.push(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')))
   }
   const dialog=document.querySelector('#pkgChoice[open]');
   if(dialog&&!p.prompts){
     p.prompts++;
     const pick=dialog.querySelector(role==='decline'?'[autofocus]':'[data-package-allow]');
     if(prime)prime.then(()=>pick.click());
     else if(role==='decline')setTimeout(()=>pick.click(),560);else pick.click()
   }
 });
 stream.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
 window.WebSocket=class extends WebSocket{
   constructor(url,...args){
     const target=new URL(url,location.href);
     if(target.host!==location.host)throw Error('Non-local socket');
     super(url,...args);
     this.package=target.searchParams.has('package');
     if(this.package)this.addEventListener('message',e=>{
       const {kind,count}=JSON.parse(e.data);p.rx.push(kind);
       if(kind==='start')p.count=count
     })
   }
   send(data){
     if(this.package)p.tx.push(JSON.parse(data).kind);
     return super.send(data)
   }
 };
 if(role==='restricted'){window.RTCPeerConnection=undefined;return}
 let requested;
 if(role==='corrupt'||role==='slow'){
   // Change an uncompressed donor chunk so gzip stays valid but its SHA
   // does not. The slow donor exercises demand-based part assignment.
   window.Blob=class extends Blob{
     constructor(parts,options){
       const part=parts?.[0];
       const chunk=Number.isInteger(requested)&&parts?.length===1&&ArrayBuffer.isView(part)&&part.byteLength<=524288;
       if(chunk&&role==='corrupt'&&!p.flipped.length){
         const copy=new Uint8Array(part.buffer,part.byteOffset,part.byteLength).slice();
         copy[0]^=1;parts=[copy];p.flipped.push(requested)
       }
       super(parts,options);
       this.slow=chunk&&role==='slow'
     }
     stream(){
       const input=super.stream();
       if(!this.slow)return input;
       return input.pipeThrough(new TransformStream({start(){return new Promise(done=>setTimeout(done,320))}}))
     }
   }
 }
 window.RTCPeerConnection=class extends RTCPeerConnection{
   constructor(config){
     if(config?.iceServers?.length)throw Error('Non-local ICE');
     super(config)
   }
   createDataChannel(...args){
     const pipe=super.createDataChannel(...args),send=pipe.send.bind(pipe);
     if(pipe.label!=='city.package.1')return pipe;
     let current,remaining;
     pipe.addEventListener('open',()=>p.opened++);
     pipe.addEventListener('message',({data})=>{
       if(typeof data==='string'){
         const header=JSON.parse(data);
         if(donor)requested=header.part;
         else{current=header.part;remaining=header.bytes}
       }else if(!donor){
         p.bytes+=data.byteLength;remaining-=data.byteLength;
         if(remaining===0)p.received.push(current);
         if(role==='revoke'&&!p.revoke){
           p.revoke=true;button().click()
         }
       }
     });
     pipe.send=data=>{
       if(typeof data==='string'){
         const {part}=JSON.parse(data);
         if(!donor)p.requested.push(part);
         else if(role==='drop'&&p.sent.length){
           p.closed.push(part);pipe.close();return
         }else p.sent.push(part)
       }
       return send(data)
     };
     return pipe
   }
 };
}

async function local(root){
 const sms={send(){throw Error('No SMS in package QA')},verify(){throw Error('No login in package QA')}};
 for(let n=0;n<8;n++){
   const port=randomInt(22000,40500),origin='http://127.0.0.1:'+port;
   const srv=createSite({root,origin,sms,options:{packageDigest:source.digest},factories:{field,motor,activity,rubble,transit}});
   try{
     srv.http.listen(port,'127.0.0.1');await once(srv.http,'listening');
     return {srv,origin}
   }catch(e){srv.close();if(e.code!=='EADDRINUSE'||n===7)throw e}
 }
}

async function scenario(name){
 const root=join(run,name);mkdirSync(root);
 const {srv,origin}=await local(root),roles=cases[name];
 const serve=srv.http.listeners('request')[0],jobs=[],waiting=[];
 const http={full:0,parts:[],upgrades:0},reports={};
 const receipt=[];
 let allReady,done=false;
 const ready=new Promise(resolve=>allReady=resolve);
 srv.http.on('upgrade',req=>{if(req.url==='/online/ws?package=1')http.upgrades++});
 srv.http.removeListener('request',serve);
 srv.http.on('request',(req,res)=>{
   if(req.url==='/online/status?package=1')res.once('finish',()=>receipt.push({
     accepted:res.statusCode,origin:req.headers.origin===origin,anonymous:!req.headers.cookie
   }));
   if(req.url.startsWith('/online/'))return serve(req,res);
   const {pathname,searchParams}=new URL(req.url,origin);
   if(pathname==='/_qa/hold'){
     res.setHeader('Cache-Control','no-store');
     if(done)return res.end();
     waiting.push(res);
     if(waiting.length===roles.length)allReady();
     return
   }
   const emit=(type,value,cache=true,gzip=false)=>{
     res.writeHead(200,{'Content-Type':type,'Content-Length':Buffer.byteLength(value),
       ...(gzip?{'Content-Encoding':'gzip','Vary':'Accept-Encoding'}:{}),
       'Cache-Control':cache?'public,max-age=3600':'no-store','X-Park-Build':source.fingerprint});
     res.end(value)
   };
   if(pathname==='/'){
     const donor=searchParams.has('donor');
     const role=donor?roles[Number(searchParams.get('donor'))]:searchParams.has('warm')?'warm':name;
     const probe='<script>('+monitor.toString()+')('+JSON.stringify(role)+','+donor+','+size+','+JSON.stringify('/city-'+oldId+'.js')+')</script>';
     const index=name==='delta'?patchShell:source.index;
     return emit('text/html; charset=UTF-8',index.replace('__VISIT_PROOF__','').replace('__EARLIER_GAME__','')
       .replace('</head>',()=>probe+'</head>'),false)
   }
   if(name==='delta'&&pathname==='/city-'+oldId+'.js'){http.prime=(http.prime||0)+1;return emit('text/javascript',old)}
   if(name==='delta'&&pathname==='/city-'+deltaId+'.js'){http.patch=(http.patch||0)+1;return emit('text/javascript',delta)}
   if(pathname==='/'+source.file){http.full++;return emit('text/javascript',zipped,true,true)}
   const i=source.parts.findIndex(p=>pathname==='/'+p.file);
   if(i>=0){http.parts.push(i);return emit('text/javascript',slices[i],true,true)}
   if(pathname==='/'+source.vista)return emit('image/webp',source.poster);
   res.writeHead(404);res.end()
 });
 async function launch(index,warm=false){
   const donor=index!==undefined,id=donor?'donor'+index:warm?'warm':'player';
   const query=donor?'&donor='+index:warm?'&warm=1':name==='default'?'':'&share=ask';
   const steps=[
     '({probe:window.packageTest,hidden:document.hidden,status:document.querySelector("#splash")?.hidden})',
     ':until document.querySelector("#playNow")?.getClientRects().length&&packageTest.main.length',
     ...(donor?[
       'document.querySelector("[data-go=page-settings]").click()',
       ':until document.querySelector("#sheet .pkgToggle")',
       'document.querySelector("#sheet .pkgToggle").scrollIntoView({block:"center",behavior:"instant"})',
       ':until (()=>{const b=document.querySelector("#sheet .pkgToggle"),r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()',
       ...(index===0&&name==='pair'?[':grab '+join(root,'peer-pause-menu.png')]:[]),
       'document.querySelector("#sheet .pkgToggle").click()',
       ':wait 400','({probe:packageTest})',':until packageTest.rx.includes("ready")',
       'void fetch("/_qa/hold").then(()=>window.qaReleased=true)',
       ...[15,30,45,60].map(sec=>':until window.qaReleased||performance.now()>'+sec*1000),
       ':until window.qaReleased'
     ]:[':wait 580']),
     ...(!donor&&name==='pair'?[
       'void caches.match("/'+source.file+'",{cacheName:"shrjy-verified-package-v1"}).then(r=>r?.arrayBuffer()).then(a=>window.qaCached=a?.byteLength)',
       ':until window.qaCached==='+size
     ]:[]),
     '({result:packageTest,enabled:document.querySelector("#splash .pkgToggle")?.getAttribute("aria-pressed"),ready:document.querySelector("#splash")?.hidden})'
   ];
   const file=join(root,id+'.txt');writeFileSync(file,steps.join('\n'));
   const capture=name==='decline'||name==='default'?[join(root,'splash.png')]:[];
   const proc=spawn(host,[origin+'/?qa=1'+query,file,'844','390',join(root,warm?'wv-player':'wv-'+id),...capture],{windowsHide:true,timeout:99000});
   let raw='';
   proc.stdout.setEncoding('utf8').on('data',s=>raw+=s);
   proc.stderr.resume();
   const [status]=await once(proc,'close');
   const lines=raw.split(/\r?\n/);
   // WebView2 may sort object keys when evaluating an expression.
   const records=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
   const report=records.find(s=>s.result)||records.findLast(s=>s.probe)||{};
   reports[id]=report;
   if(status!==0||!lines.some(s=>s.startsWith('Check [[],'))||lines.some(s=>s.includes('ERROR'))){
     const where=lines.find(s=>s.includes('Timed out :until'))?.split('[')[0].slice(0,120);
     throw Error([name,id,'WebView2',status,where,JSON.stringify(report)].join(' '))
   }
   const {result,enabled}=report;
   assert(report.ready&&result,name+' '+id+' did not reach play');
   assert.deepEqual(result.main,[source.digest],name+' '+id+' executed an unexpected package');
   assert.equal(result.prompts,warm||!donor&&['default','restricted'].includes(name)?0:1);
   assert.equal(enabled,name==='restricted'?undefined:String(donor||!['default','decline','revoke'].includes(name)));
   return result
 }
 function releaseDonors(){
   done=true;for(const res of waiting)res.end()
 }
 try{
   for(let i=0;i<roles.length;i++)jobs.push(launch(i));
   if(jobs.length){
     await Promise.race([ready,...jobs.map(p=>p.then(()=>{throw Error('Donor exited before loading')}))]);
     assert.deepEqual(http,{full:roles.length,parts:[],upgrades:roles.length},'Late opt-in must use each donor’s local cache');
     http.full=http.upgrades=0
   }
   const previous=receipt.length;
   const player=await launch();
   assert.ok(receipt.length>previous,'Missing package summary from browser');
   for(const entry of receipt)assert.deepEqual(entry,{accepted:204,origin:true,anonymous:true});
   releaseDonors();
   const donors=await Promise.all(jobs);
   assert.equal(player.count,roles.length);
   if(['default','decline','restricted','saving'].includes(name)){
     assert.deepEqual(player.tx,[]);assert.equal(http.upgrades,0)
   }else if(name==='delta'){
     assert.ok(!player.tx.includes('get'));assert.equal(player.opened,0);
     assert.equal(http.prime,1);assert.equal(http.patch,1)
   }else{
     assert.equal(player.tx[0],'get');assert(http.upgrades>=1);
     if(name==='alone')assert(player.rx.includes('none')&&player.rx.includes('ready'));
     if(name==='revoke')assert(player.revoke&&!player.tx.includes('seed'))
   }
   const assigned=donors.map(d=>d.sent.length);
   if(name==='delta'){
     assert.equal(http.full,0);assert.deepEqual(http.parts,[])
   }else if(!roles.length||name==='revoke'){
     assert.equal(http.full,1);assert.deepEqual(http.parts,[])
   }else{
     assert.equal(player.opened,roles.length);
     assert(assigned.every(n=>n>0),'Every donor must transfer at least one part');
     assert.equal(http.full,0,'Unexpected full HTTP re-download');
     const valid=donors.flatMap(d=>d.sent.filter(i=>!d.flipped.includes(i)));
     assert.deepEqual(sorted([...valid,...http.parts]),all,'Missing or duplicate part');
     if(name==='partial'){
       assert(http.parts.length>0);
       assert.deepEqual(sorted(player.received),sorted(valid))
     }else assert.deepEqual(http.parts,[]);
     if(name==='multi')assert(assigned[2]<Math.max(...assigned.slice(0,2)),'Faster donors must be assigned more parts');
     for(const donor of donors){
       if(donor.role==='drop')assert.equal(donor.closed.length,1);
       if(donor.role==='corrupt'){
         assert.equal(donor.flipped.length,1);
         const [part]=donor.flipped;
         assert.equal(player.received.filter(i=>i===part).length,2,'Expected corrupt part to be re-fetched from a healthy peer')
       }
     }
   }
   if(name==='pair'){
     const warm=await launch(undefined,true);
     assert.equal(warm.tx.includes('get'),false);
     assert.equal(warm.opened,0);assert.equal(http.full+http.parts.length,0)
   }
   console.log('PASS',name,JSON.stringify({assigned,full:http.full,repair:http.parts.length,peerBytes:player.bytes,
      atScript:player.atScript,warm:reports.warm?.result?.atScript,verified:source.digest.slice(0,16)}))
 }finally{
   releaseDonors();await Promise.allSettled(jobs);srv.close();
   writeFileSync(join(root,'result.json'),JSON.stringify({http,reports,receipt},null,2))
 }
}
for(const name of names)await scenario(name);
