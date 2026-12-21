// SHRJY_FIXTURE=tests/online-entry.mjs node tests/online-game.mjs custom desktop|receipt
// Exercise the actual home screen, using the existing loopback QA server,
// isolated browser profile, isolated SQLite and the QA-only SMS provider.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

function watch(){
 if(location.hostname!=='127.0.0.1')throw new Error('Loopback only');
 const stats=window.entryAudit={sockets:[],welcomes:0,homes:0,receipts:0};
 const Native=window.WebSocket;
 window.WebSocket=class extends Native{
   constructor(...args){
     super(...args);stats.sockets.push(this);
     this.addEventListener('message',e=>{
       if(typeof e.data==='string'&&e.data.startsWith('{')&&JSON.parse(e.data).t==='welcome')stats.welcomes++
     })
   }
 };
 new MutationObserver(records=>{
   for(const r of records)for(const e of r.addedNodes){
     if(e.nodeType!==1||e.parentElement?.id!=='sheet')continue;
     if(e.matches('.onPhone.ds-desktop'))stats.homes++;
     if(e.matches('.streetReceipt'))stats.receipts++
   }
 }).observe(document.getElementById('sheet'),{childList:true});
 return true
}

function screen(){
 const node=document.querySelector('#sheet.phone .onPhone.ds-desktop');
 const r=node.getBoundingClientRect(),b=node.querySelector('.ios-homebar'),q=b.getBoundingClientRect();
 const hit=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
 const apps=[...node.querySelectorAll('.onApps [data-app]')].map(v=>v.dataset.app);
 return {phone:true,apps,hit:b.contains(hit),locked:!!document.pointerLockElement,
   x:r.left,y:r.top,w:r.width,h:r.height,width:innerWidth,height:innerHeight,
   visible:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
   homes:entryAudit.homes,receipts:entryAudit.receipts,welcomes:entryAudit.welcomes}
}

export default async function({srv,work,origin,auth,streetPhone,launch,wait,snap,until,at,click,key,exit,sms}){
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
 const name=process.argv[3]||'desktop',receipt=name==='receipt';
 const ctx=srv.r.ctx;
 let issued=0;
 if(receipt){
   // Use the real receipt queue. No sale or balance change is needed.
   const field=ctx.modules.field,original=field.join;
   field.join=function(player,...args){
     const value=original?.call(this,player,...args);
     if(!issued){issued++;ctx.receipt(player,'courier','入场回执',0,12000)}
     return value
   }
 }
 const expr=f=>'('+f.toString().replace(/\r?\n/g,' ')+')()';
 const visibleHome=at('#sheet.phone:not([hidden]) .ds-desktop .ios-home');
 const idle=at('#sheet')+'.hidden&&!'+at('#onContent')+'&&!'+at('#onMobile')+'.hidden';
 // A synthetic close in a background WebView does not grant pointer
 // lock. Exercise the same retry and fallback as the streetPhone helper.
 // Reconnect below deliberately gets no help: the choice must survive.
 const resume=[wait(360),at('.quickCursor [data-go="resume"]')+'?.click()||true',
   wait(300),at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(120),until(idle)];
 const check=(expr,label)=>'('+expr+'?"PASS-'+label+'":"FAIL-'+label+'")';
 const drop='(()=>{const s=entryAudit.sockets.at(-1);if(!s.url.startsWith("ws://127.0.0.1:"))throw Error("loopback only");s.close();return true})()';
 const login=auth(5,true,{keepPhone:true}),open=login.indexOf(click('#onGo'));
 assert.ok(open>0);
 const steps=[until(at('#joinOnline')),expr(watch),...login.slice(0,open),check('!'+visibleHome+'&&entryAudit.homes===0','wardrobe')];
 if(receipt){
   steps.push(click('#onGo'),...[82,93,96,100].map(n=>until('Number('+at('#loadTrack')+'.getAttribute("aria-valuenow"))>='+n)),
     until(at('#receiptDone')),wait(240),snap('required-receipt'),
     check('!'+visibleHome+'&&entryAudit.homes===0&&entryAudit.receipts===1','receiptFirst'),
     click('#receiptDone'),...resume,wait(730),check('entryAudit.homes===0','noDelayedOpening'),snap('receipt-dismissed'))
 }else{
   steps.push(...login.slice(open),expr(screen),snap('first-home'),
     click('#sheet [data-app="wallet"]'),until(at('#onWallet')+'&&!'+visibleHome),wait(350),snap('wallet'),drop,
     until('entryAudit.welcomes>=2'),wait(450),check(at('#onWallet')+'&&!'+visibleHome+'&&entryAudit.homes===1','reconnectedInApp'),snap('still-wallet'),
     key('P'),...resume,wait(440),check('entryAudit.homes===1','closed'),snap('closed'),
     drop,until('entryAudit.welcomes>=3'),wait(650),check(idle+'&&entryAudit.homes===1','reconnectedOnStreet'),snap('still-closed'))
 }
 const n=receipt?1:2;
 steps.push(...exit,wait(300),click('#joinOnline'),until(at('#onEdit')),check('!'+visibleHome,'welcome'),click('#onGo'),
   ...streetPhone({keepPhone:true}),expr(screen),snap('return-home'),check('entryAudit.homes==='+n,'explicitReturn'),
   click('#sheet .ios-homebar'),...resume,wait(420),check(idle+'&&entryAudit.homes==='+n,'dismiss'),...exit,
   click('#playNow'),until(at('#splash')+'.dataset.stage==="street"'),wait(600),check('!'+at('#onContent')+'&&entryAudit.homes==='+n,'solo'),snap('solo'));
 const log=await launch(name,steps,1366,768);
 assert.doesNotMatch(log,/FAIL-/);
 const stats=log.split(/\r?\n/).filter(v=>v.startsWith('{')&&v.includes('"phone":true')).map(v=>JSON.parse(v));
 assert.equal(stats.length,n);
 for(const [i,s] of stats.entries()){
   assert.equal(s.homes,i+1);
   assert.ok(s.apps.includes('work')&&s.apps.includes('mall')&&s.apps.length>=6,'expected phone home grid');
   assert.ok(s.hit&&s.visible&&!s.locked,'home must be visible, unlocked and interactive')
 }
 assert.equal(issued,Number(receipt));
 assert.equal(sms.sent,1);
 assert.equal(srv.r.players.size,0);
 writeFileSync(join(work,'entry-audit.json'),JSON.stringify(stats,null,2));
 console.log('ENTRY OK',name,stats.length,'homes')
}
