// Launch the actual hosted build against an isolated local server, including
// the same OTP state machine, room, storage and WebSocket data path. Only
// the SMS delivery provider is replaced. This file never ships in a release.
import {build} from '../build.mjs';
import {hosted} from '../build-hosted.mjs';
import {createSite} from '../hosting/online/server.mjs';
import activity from '../hosting/online/activity.mjs';
import motor from '../hosting/online/motor.mjs';
import field from '../hosting/online/field.mjs';
import rubble from '../hosting/online/rubble.mjs';
import transit from '../hosting/online/transit.mjs';
import {mkdirSync,mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {randomInt} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {once} from 'node:events';
import {revealPhoneApp} from './phone-page.mjs';

const dest=resolve(process.env.CWW_JOB_RUNTIME||tmpdir(),'gamecheck');
mkdirSync(dest,{recursive:true});
const work=mkdtempSync(join(dest,'qa-'));
const host=process.env.SHRJY_QA_HOST?resolve(process.env.SHRJY_QA_HOST):process.env.CWW_JOB_RUNTIME?
 resolve(process.env.CWW_JOB_RUNTIME,'host','qaHost.exe'):fileURLToPath(new URL('../tools/film/qaHost.exe',import.meta.url));
const mode=process.argv[2]||'both';
function fromRelease(dir){
 const meta=JSON.parse(readFileSync(dir+'.json','utf8'));
 const web=name=>readFileSync(join(dir,'web',name));
 return {...meta,index:web('index.html').toString('utf8'),poster:web(meta.vista),asset:web(meta.file)}
}
const source=process.env.SHRJY_PACKAGE?fromRelease(process.env.SHRJY_PACKAGE):hosted(build());
let srv,origin;
const sms={sent:0,async send(){this.sent++},async verify(phone,code){return code==='198642'}};
// Keep loopback fixtures below the Windows client ephemeral range (49152+).
// Exclusive outbound sockets there can fail a second bind with EACCES.
// Retry only bind collisions with a new server and matching allowed origin.
for(let attempt=0;attempt<8;attempt++){
 const port=randomInt(22000,40500);
 origin='http://127.0.0.1:'+port;
 srv=createSite({root:work,origin,sms,options:{requireZones:true,...(/\/arena-(ui|duel|screens|soak)\.mjs$/.test(process.env.SHRJY_FIXTURE)&&!process.env.SHRJY_REAL_WAIT?{matchWait:11000}:{})},factories:{field,motor,activity,rubble,transit}});
 try{srv.http.listen(port,'127.0.0.1');await once(srv.http,'listening');break}
 catch(e){srv.close();if(e.code!=='EADDRINUSE'||attempt===7)throw e}
}
const publicFile=fn=>readFileSync(new URL('../hosting/icons/'+fn,import.meta.url));
const serve=srv.http.listeners('request')[0];
srv.http.removeListener('request',serve);
srv.http.on('request',(req,res)=>{
 if(req.url.startsWith('/online/'))return serve(req,res);
 const u=req.url.split('?')[0];
 res.setHeader('X-Park-Build',source.fingerprint);
 const send=(type,v)=>{res.writeHead(200,{'Content-Type':type,'Content-Length':Buffer.byteLength(v)});res.end(v)};
 if(u==='/')return send('text/html; charset=UTF-8',source.index.replace('__VISIT_PROOF__',''));
 if(u==='/'+source.file)return send('text/javascript',source.asset);
 if(u==='/'+source.vista)return send('image/webp',source.poster);
 if(['/dragon.svg','/favicon.ico','/apple-touch-icon.png'].includes(u))return send('image/'+u.split('.').at(-1),publicFile(u.slice(1)));
 res.writeHead(404);res.end();
});
const children=new Set();
async function launch(name,script,w=1280,h=720){
 const f=join(work,name+'.txt');
 writeFileSync(f,script.join('\n'));
 const hostProcess=spawn(host,[origin+'/?qa=1',f,String(w),String(h),join(work,'wv-'+name)],{windowsHide:true,timeout:process.env.SHRJY_FIXTURE?.endsWith('/longquan-live.mjs')?460000:process.env.SHRJY_FIXTURE?.endsWith('/feedback-shift.mjs')?445000:process.env.SHRJY_REAL_WAIT?320000:process.env.SHRJY_FIXTURE?.endsWith('/arena-soak.mjs')?173000:125000});
 children.add(hostProcess);
 let log='';
 for(const s of [hostProcess.stdout,hostProcess.stderr]){s.setEncoding('utf8');s.on('data',v=>{log+=v;process.stdout.write(name+' '+v)})}
 const [exit]=await once(hostProcess,'close');
 children.delete(hostProcess);
 writeFileSync(join(work,name+'.log'),log);
 assert.equal(exit,0);
 assert.ok(!/ERROR|undefined|NaN/.test(log)&&log.includes('Check [[],'));
 return log
}
const wait=t=>':wait '+t;
const snap=n=>':grab '+join(work,n+'.png');
const until=s=>':until '+s;
const at=s=>'document.querySelector('+JSON.stringify(s)+')';
const click=s=>at(s)+'.click()';
const fill=(s,v)=>'(()=>{const a='+at(s)+';a.focus();a.value='+JSON.stringify(v)+';a.dispatchEvent(new Event("input",{bubbles:true}));return a.value.length})()';
const key=k=>'document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
const sheet='document.getElementById("sheet").innerText.slice(0,360)';
const faults='window.faults';
// Check the actual Online entry view. Ordinary street tests dismiss it
// using the same home bar as a player, and phone tests may keep it open.
const streetPhone=({keepPhone=false}={})=>[
 ...[82,93,96,100].map(n=>until('Number('+at('#loadTrack')+'.getAttribute("aria-valuenow"))>='+n)),
 until(at('#splash')+'.dataset.stage==="street"'),
 until(at('#sheet.phone:not([hidden]) .ds-desktop .ios-home .onApps [data-app]')+'&&'+at('#onMobile')+'.hidden'),
 wait(430),
 ...(keepPhone?[]:[click('#sheet.phone .ios-homebar'),wait(360),
  // A synthetic home gesture cannot grant pointer lock in a background
  // WebView. Use the actual retry button and its explicit fallback.
  at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(300),
  at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(120),
  until(at('#sheet')+'.hidden&&!'+at('#onContent')+'&&!'+at('#onMobile')+'.hidden')])
];
const auth=(i,profile=true,options={})=>[until(at('#joinOnline')),snap((profile?'start':'return')+i),click('#joinOnline'),until(at('#onTel')),snap('login'+i),
 fill('#onTel','1390000000'+i),click('#onSend'),until(at('#onStatus')+'.innerText.includes("已发送")'),
 fill('#onCode','198642'),click('#onVerify'),
 ...(profile?[until(at('#onNick')),click('[data-avatar="'+i+'"]'),fill('#onNick','街坊'+i),snap('profile'+i),click('#onCreate')]:[]),
 until(at('#onGo')),sheet,snap('welcome'+i),click('#onGo'),...streetPhone(options),wait(550),faults];
const app=(k,slug=k)=>{
 const route=['kit','buyHome','shop','boards'].includes(k)?'mall':['driver','takeout','jobs','dev','sell','cake'].includes(k)?'work':'';
 const id=k==='housing'?'homes':k;
 return [revealPhoneApp(route||id),wait(280),...(route?[click('[data-app="'+route+'"]')]:[]),
   click((route?'#iosDrawer ':'')+'[data-app="'+id+'"]'),
   wait(290),sheet,snap(slug),click('.ios-homebar')]
};
const samples=()=>[key('P'),until(at('#onContent')),sheet,snap('phone'),
 ...app('kit'),...app('taxi'),...app('shop'),...app('service'),...app('garage'),...app('mahjong'),...app('race'),...app('housing'),...app('friends'),
 click('[data-app="work"]'),click('[data-app="jobs"]'),wait(180),sheet,snap('jobs'),click('[data-field="job-0"]'),wait(630),snap('jobs-active'),
 key('P'),until(at('#onContent')),...app('jobs','order'),click('.ios-homebar'),wait(250)];
const exit=[key('H'),wait(400),sheet,click('[data-go="disconnect"]'),until(at('#joinOnline')),sheet];
try{
 console.log('START',work,source.file);
 if(mode==='free')await launch('free',[until(at('#playNow')),sheet,click('#playNow'),until(at('#splash')+'.dataset.stage==="street"'),wait(600),sheet,snap('free')]);
 if(mode==='both'||mode==='one'){
   const actions=[...auth(1),snap('day'),...samples(),...exit,wait(450),
    click('#joinOnline'),until(at('#onGo')),sheet,snap('remembered'),click('#onGo'),...streetPhone(),wait(700),snap('returned'),...exit,
    until(at('#profileBadge')),click('#profileBadge'),click('[data-account=leave]'),until('!'+at('#profileBadge')),click('#joinOnline'),until(at('#onTel')),sheet,snap('forgotten'),click('#onBack')];
   const tests=[launch('pilot',actions)];
   if(mode==='both')tests.push(launch('peer',[...auth(2),wait(2200),key('P'),wait(440),sheet,...app('friends','mates'),click('.ios-homebar'),wait(8500),snap('peer'),...exit],1080,640));
   await Promise.all(tests);assert.equal(sms.sent,tests.length);
 }
 if(mode==='short')await launch('small',[...auth(3),key('P'),wait(170),sheet,snap('landscape'),...app('kit','small-kit'),click('.ios-homebar'),...exit],812,375);
 if(mode==='portrait')await launch('portrait',[until(at('#landscapeGate:not([hidden])')),snap('portrait'),':viewport 852 393',until(at('#landscapeGate[hidden]')),...auth(4),key('P'),wait(270),sheet,...app('taxi','tiny-ride'),click('.ios-homebar'),...exit],393,852);
 if(process.env.SHRJY_FIXTURE){
   const plugin=await import(new URL('file:///'+resolve(process.env.SHRJY_FIXTURE).replaceAll('\\','/')));
   await plugin.default({srv,work,origin,sms,auth,streetPhone,launch,wait,snap,until,at,click,fill,key,sheet,faults,app,exit});
 }
 console.log('Players after run',srv.r.players.size);
}finally{
 for(const c of children)c.kill();
 srv.close();
}
