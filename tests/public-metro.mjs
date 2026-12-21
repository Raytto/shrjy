import {publicSite} from './site-origin.mjs';
// Public free mode only. Use the map menu and keyboard, with no login,
// access to game state, debug teleport, or changes to the published site.
import {stationPath} from './metro-path.mjs';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const root=process.env.CWW_JOB_RUNTIME;
const meta=JSON.parse(readFileSync(process.argv[2],'utf8'));
const route=process.argv[3]||'north';
assert(['north','south','lake','lake-back'].includes(route),'unknown route');
const south=route==='south'||route==='lake';
const [northStation,southStation]=route.startsWith('lake')?['兴隆湖','科学城']:['世纪城','天府三街'];
const start=south?northStation:southStation,end=south?southStation:northStation;
const side=south?'A':'D',back=south?'D':'A';
const work=mkdtempSync(join(root,'site-metro-'));
const logPath=join(work,'test.log'),file=join(work,'route.txt'),profile=join(work,'fresh');
const host=process.env.SHRJY_QA_HOST||join(root,'host','qaHost.exe');
const at=s=>'document.querySelector('+JSON.stringify(s)+')';
const click=s=>at(s)+'.click()',until=s=>':until '+s,wait=n=>':wait '+n;
const key=(k,ev='keydown')=>'document.body.dispatchEvent(new KeyboardEvent("'+ev+'",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
const up=k=>key(k,'keyup'),shot=s=>':grab '+join(work,s+'.png');
const stairs='document.body.classList.contains("underground")';
const title=at('#metroName')+'.textContent',hint=at('#metroHint')+'.textContent',ride=at('#metroExit')+'.hidden';
const choose=(sel,label)=>'(()=>{const b=Array.from(document.querySelectorAll('+JSON.stringify(sel)+')).find(b=>!b.disabled&&!b.hidden&&b.textContent.includes('+JSON.stringify(label)+'));if(!b)return "missing";b.scrollIntoView({block:"center"});b.click();return b.textContent})()';
const {descend,ascend}=stationPath({at,key,until,snap:shot});
const compatible=[at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(320),
 at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(120),until(at('#sheet')+'.hidden')];
const steps=[
 until(at('#playNow')),at('meta[name="park-build"]')+'.content',click('#playNow'),
 until(at('#splash')+'.dataset.stage==="street"'),wait(500),...compatible,key('M'),up('M'),until(at('#atlasTabs')),
 choose('#atlasTabs button','地铁'),choose('#siteRows button',start+'站'),wait(380),
 shot('route'),until('!'+at('#travelBtn')+'.disabled'),click('#travelBtn'),
 wait(550),...compatible,shot('entrance'),key('X').replace('KeyX','ShiftLeft'),key('W'),until(stairs),
 ...descend,'"platform "+'+title,key(side),until(ride),up(side),wait(400),
 '"boarded "+'+title,shot('aboard'),
 // A complete journey takes 20 s, longer than one WebView wait. Verify
 // both the moving train's destination and the stopped train's station.
 until(title+'==="下一站　'+end+'"'),title,shot('departed'),
 until(title+'==="'+end+'"'),until(hint+'.includes("走回站台")'),key(back),
 until('!'+ride),up(back),up('X').replace('KeyX','ShiftLeft'),wait(350),'"alighted "+'+title,shot('arrived'),
 ...ascend,wait(850),shot('street'),
 '!'+stairs+'&&'+at('#sheet')+'.hidden?"back on street":"still underground"'
];
writeFileSync(file,steps.join('\n'),{flag:'wx'});
console.log('Screens',work);
try{
 const run=spawnSync(host,[publicSite()+'/?qa=1',file,'1180','700',profile],{encoding:'utf8',windowsHide:true,timeout:135000});
 const log=(run.stdout||'')+(run.stderr||'');
 writeFileSync(logPath,log,{flag:'wx'});
 assert.equal(run.status,0,run.error?.message||log.slice(-610));
 assert.match(log,/Check \[\[\],\d+\]/);
 assert(!log.includes('ERROR ')&&!log.includes('"missing"'));
 for(const text of [meta.fingerprint,'platform '+start,'boarded '+start,'下一站　'+end,'alighted '+end,'back on street'])assert(log.includes(text),text);
 console.log('PASS',meta.fingerprint,start,'→',end,'via free mode and map buttons')
}finally{
 await rm(profile,{recursive:true,force:true,maxRetries:12,retryDelay:200})
}
