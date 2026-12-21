// Visible controls only. Never sends a phone number, requests SMS, or joins an online room.
import assert from 'node:assert/strict';
import {publicSite} from './site-origin.mjs';
import {mkdtempSync,writeFileSync,readFileSync,statSync}from'node:fs';
import {rm}from'node:fs/promises';
import {join,resolve}from'node:path';
import {fileURLToPath}from'node:url';
import {spawnSync}from'node:child_process';
const root=process.env.CWW_JOB_RUNTIME;
const direct=resolve(process.argv[1])===fileURLToPath(import.meta.url);
function fingerprint(){
 const meta=direct?process.argv[2]:process.env.SHRJY_PACKAGE&&process.env.SHRJY_PACKAGE+'.json';
 assert(root&&meta,'Provide CWW_JOB_RUNTIME and a hosted release manifest');
 const wanted=JSON.parse(readFileSync(meta,'utf8').replace(/^\uFEFF/,'')).fingerprint;
 assert.match(wanted,/^[0-9a-f]{16}$/);
 return wanted
}
const at=q=>'document.querySelector('+JSON.stringify(q)+')',when=s=>':until '+s,until=q=>when(at(q)+'?.offsetWidth>0');
const wait=n=>':wait '+n;
const click=q=>'(()=>{const e='+at(q)+';if(!e||!e.offsetWidth||e.disabled)throw Error("Control unavailable "+'+JSON.stringify(q)+');e.scrollIntoView({block:"center",behavior:"instant"});e.click();return true})()';
const key=k=>'(()=>{for(const type of ["keydown","keyup"])document.body.dispatchEvent(new KeyboardEvent(type,{key:"'+k.toLowerCase()+'",code:"Key'+k+'",bubbles:true,cancelable:true}));return true})()';
function dial(){
 const set=(id,n)=>{
  const el=document.getElementById(id),v=()=>Number(el.getAttribute('aria-valuenow'));
  el.focus({preventScroll:true});
  for(const k of ['Home',...Array(n).fill('ArrowDown')]){
   for(const type of ['keydown','keyup'])el.dispatchEvent(new KeyboardEvent(type,{key:k,code:k,bubbles:true,cancelable:true}))
  }
  return v()
 };
 const h=set('soloClockHour',11),m=set('soloClockMinute',36);
 document.getElementById('soloClockApply').scrollIntoView({block:'center',behavior:'instant'});
 return {view:'wheel',h,m,day:document.getElementById('soloClockPreview').dataset.day}
}
function signIn(){
 const el=document.querySelector('.onAuth');
 const label=document.getElementById('roundLabel');
 const text=el.innerText+(label?.offsetWidth?label.innerText:'');
 return {view:'sign-in',noCount:!(/\d+\s*\/\s*60\b|人在线|在线人数|当前在线|[0-9]\s+online\b|online players|已为你留位|spot reserved/i.test(text)||el.querySelector('#onWelcomeCount')),
 noQueue:!(/排队|满员|queue/i.test(text)||el.querySelector('#onQueuePosition')),hasTel:!!el.querySelector('#onTel'),hasSend:!!el.querySelector('#onSend')}
}
export default async function test({launch,snap,work}){
 const wanted=fingerprint();
 const pack=f=>'('+f.toString().replace(/\r?\n/g,' ')+')()';
 const steps=[
   until('#joinOnline'),wait(500),'({view:"modes",build:'+at('meta[name=park-build]')+'.content,domain:'+at('#sheet')+'.innerText.includes("tfgta.com"),solo:'+at('#sheet')+'.innerText.includes("打卡专用"),credits:'+at('.loadCredit')+'.textContent.includes("PP, DM, WH")})',snap('front'),
   click('#joinOnline'),until('#onTel'),wait(400),pack(signIn),snap('sign-in'),click('#onBack'),until('#joinOnline'),
   click('#playNow'),when(at('#splash')+'.dataset.stage==="street"'),wait(1190),at('#sheet:not([hidden]) [data-go=resume]')+'?.click()',wait(440),at('#sheet:not([hidden]) [data-go=unlocked]')+'?.click()',when(at('#sheet')+'.hidden'),wait(600),
   key('P'),until('.ios-home'),wait(530),click('.onApps [data-app=settings]'),until('#soloClockOpen'),wait(410),click('#soloClockOpen'),until('#soloClockPanel'),wait(200),pack(dial),wait(470),snap('wheels'),click('#soloClockApply'),wait(250),
   '({view:"clock",label:'+at('#soloClockValue')+'.textContent,closed:'+at('#soloClockPanel')+'.hidden,city:'+at('#cityTime')+'.textContent})',snap('clock-set'),
   key('P'),when(at('#sheet')+'.hidden'),wait(500),key('M'),until('#atlasTabs'),wait(340),click('#mapSearch'),until('#roadName'),
   '(()=>{const t='+at('#roadName')+';t.focus();t.value="四中";t.dispatchEvent(new Event("input",{bubbles:true}));return t.value})()',
   until('#roadMatches button'),wait(320),snap('school-route'),click('#roadMatches button'),when(at('#roadSearch')+'.hidden'),wait(430),
   '({view:"map",site:'+at('#siteRows button.picked')+'?.dataset.site,title:'+at('#placeTitle')+'.textContent,travel:'+at('#travelBtn')+'.textContent})',
   click('#travelBtn'),when(at('#sheet')+'.hidden'),wait(1280),'({view:"campus",arrival:'+at('#onToasts')+'.textContent,city:'+at('#cityTime')+'.textContent,selected:document.body.innerText.includes("石室中学")})',snap('campus'),wait(850),snap('campus-after')
 ];
 const log=await launch('visit',steps,1440,810);
 const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(v=>JSON.parse(v)).filter(v=>v.view);
 writeFileSync(join(work,'visit-readback.json'),JSON.stringify(rows,null,2));
 const [entry,login,wheels,clock,map,arrival]=rows;
 assert.equal(rows.length,6);
 assert.equal(entry.build,wanted);
 assert(entry.domain&&entry.solo&&entry.credits);
 assert(login.noCount&&login.noQueue&&login.hasTel&&login.hasSend);
 assert.equal(wheels.h,11);assert.equal(wheels.m,36);
 assert(clock.closed&&clock.label.includes('11:36')&&/11:(3[6-9]|4[0-9])/.test(clock.city));
 assert(map.site==='1647'&&map.title==='成都石室中学 · 文庙校区');
 assert(arrival.selected||arrival.arrival.includes('四中'),JSON.stringify(arrival));
 for(const name of ['front','sign-in','wheels','clock-set','school-route','campus','campus-after'])assert(statSync(join(work,name+'.png')).size>10000);
 console.log('PASS visible sign-in, credits, time, school portal',JSON.stringify(rows))
}
if(direct){
 fingerprint();
 const d=mkdtempSync(join(root,'real-visit-')),domain=publicSite();
 const profile=join(d,'qa-profile');console.log('VISIT',domain,d);
 await test({work:d,snap:n=>':grab '+join(d,n+'.png'),launch:async(name,steps,w,h)=>{
  const actions=join(d,'visit.txt');writeFileSync(actions,steps.join('\n'),{flag:'wx'});
  try{
   const r=spawnSync(process.env.SHRJY_QA_HOST||join(root,'host','qaHost.exe'),[domain+'/?qa=1',actions,String(w),String(h),profile],{windowsHide:true,encoding:'utf8',timeout:145000});
   const log=r.stdout+r.stderr;writeFileSync(join(d,'visit.log'),log);
   assert.equal(r.status,0,r.error?.message||log.slice(-460));
   assert.match(log,/Check \[\[\],\d+\]/);assert(!log.includes('ERROR '));return log
  }finally{await rm(profile,{recursive:true,force:true,maxRetries:8,retryDelay:190})}
 }})
}
