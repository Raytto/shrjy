// SHRJY_FIXTURE=tests/character-online.mjs node tests/online-game.mjs custom [portrait|short|desktop]
// Only tests the loopback build with fake SMS and an isolated database.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';

export default async function({streetPhone,work,sms,auth,launch,wait,snap,until,at,click,key,sheet,exit}){
 const name=process.argv[3]||'desktop';
 const [w,h]=({desktop:[1366,768],portrait:[390,844],short:[812,375],narrow:[320,568],english:[390,844]})[name];
 const checks=[];
 const verify=(s,msg)=>{
   checks.push('OK-'+msg);
   return '(('+s+')?"OK-'+msg+'":"BAD-'+msg+'")'
 };
 const selected=(key,v)=>at('#bOpt-'+key+'-'+v)+'?.getAttribute("aria-pressed")==="true"';
 const layout='(()=>{const box=s=>document.querySelector(s).getBoundingClientRect(),go=box("#onGo"),can=box("#bMount canvas"),op=document.querySelector(".bScroll");return go.bottom<=innerHeight&&go.width>=innerWidth*.53&&go.top>=can.bottom-2&&can.width>=155&&can.height>=125&&op.clientHeight>=63&&op.scrollWidth<=op.clientWidth+1&&op.scrollHeight>=op.clientHeight})()';
 const grab=(id,delay=195)=>[wait(delay),verify(layout,'layout-'+id),snap(name+'-'+id)];
 const tab=i=>click('#bTab-'+i);
 const set=rows=>Object.entries(rows).map(([k,i])=>click('#bOpt-'+k+'-'+i));
 const test=rows=>Object.entries(rows).map(([k,i])=>verify(selected(k,i),'saved-'+k));
 const face={face:2,skin:1,glasses:2},hair={hair:6,dye:2},cap={hat:1,cap:2},body={top:5,coat:11},legs={legs:4,pants:2,shoes:1};
 const login=auth(4);login.splice(login.indexOf(click('#onGo')));
 if(name==='english'){
   login.splice(login.indexOf(click('#joinOnline')),0,click('#sheet [data-language]'));
   const sms=login.findIndex(k=>k.includes('已发送'));
   login[sms]=until(at('#onCode')+'===document.activeElement||'+at('#onStatus')+'.innerText.includes("sent")');
   login.push(verify(at('#onGo')+'.textContent==="Save and enter"','english'));
 }
 const replay=[click('#joinOnline'),until(at('#onGo')),verify('!'+at('#bMount')+'&&'+at('#onEdit'),'skip'),snap(name+'-again'),click('#onEdit'),until(at('#bMount'))];
 const actions=[...login,...grab('first',470),verify('Array.from(document.querySelectorAll(".bMini>i")).filter(v=>v.style.backgroundImage.includes("data:image/png")).length===6','six-images'),click('#bRandom'),click('#bReset'),click('#bSet-0'),...set({sex:1}),click('#bRight'),click('#bLeft'),
   tab(1),...set(face),...grab('face'),tab(2),...set(hair),...grab('hair',330),tab(3),...set({hat:0}),verify('!'+at('#bOpt-cap-0'),'no-cap'),...set(cap),...grab('hat',270),
   tab(4),...set(body),...grab('coat'),tab(5),...set(legs),...grab('legs'),click('#bPose'),click('#bPose'),...grab('wave',430),
   click('#onGo'),...streetPhone(),until('!'+at('#bMount')),wait(680),snap(name+'-street'),key('I'),wait(460),snap(name+'-pack'),key('I'),wait(380),...exit,
   ...replay,...test({sex:1}),tab(1),...test(face),tab(2),...test(hair),tab(3),...test(cap),tab(4),...test(body),tab(5),...test(legs),
   tab(3),...set({hat:0}),click('#onBack'),until(at('#onEdit')),click('#onEdit'),until(at('#bMount')),tab(3),
   verify(selected('hat',1),'cancel'),...set({hat:0}),...grab('edit'),click('#onGo'),...streetPhone(),until('!'+at('#bMount')),wait(720),...exit];
 const log=await launch(name,actions,w,h);
 for(const check of checks)assert.ok(log.includes(check),check);
 assert.equal(sms.sent,1);
 const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
 try{
   const s=db.prepare('SELECT revision,parts FROM character_styles').all();
   assert.equal(s.length,1);assert.equal(s[0].revision,2);
   assert.deepEqual(JSON.parse(s[0].parts),[1,1,2,1,2,6,2,0,2,5,11,4,2,1])
 }finally{db.close()}
 console.log('B1',name,checks.length,'checks, edits saved and reloaded')
}
