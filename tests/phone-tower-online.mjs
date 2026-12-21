// SHRJY_FIXTURE=tests/phone-tower-online.mjs node tests/online-game.mjs custom
// No game instrumentation. A disposable street and WebView profile exercise
// the normal browser app, local records and the authenticated room ledger.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {revealPhoneApp} from './phone-page.mjs';

function inspect(tag){
 const el=id=>document.getElementById(id);
 const key='shrjy.skystack.v1.player:';
 // Never inspect anything from the profile apart from this test app's records.
 const records=Object.keys(localStorage).filter(k=>k.startsWith(key)).map(k=>{
   const {height,score,combo}=window.parkOnline.skyStack.read(k.slice('shrjy.skystack.v1.'.length));
   return {height,score,combo}
 });
 const solo=window.parkOnline.skyStack.read('solo');
 const rect=el('skyStack')?.getBoundingClientRect();
 return {tag,records,solo,phase:el('skyStack')?.dataset.phase||'',wallet:el('onWallet')?.textContent||'',
   score:+(el('sky-score')?.textContent||0),best:+(el('sky-best')?.textContent||0),height:parseInt(el('sky-level')?.textContent||'0'),
   title:el('sky-title')?.textContent||'',subtitle:el('sky-subtitle')?.textContent||'',
   label:el('sky-zone')?.textContent||'',size:rect&&[rect.width,rect.height],errors:window.faults}
}
export default async function({srv,work,auth,launch,wait,snap,until,at,click,exit,faults}){
 const accounts=new Set(),balances=new Set();let samples=0;
 const observe=setInterval(()=>{
   for(const p of srv.r.players.values()){
     if(!p.started)continue;
     accounts.add(p.id);balances.add(JSON.stringify([p.cash,p.ledger.length]));samples++
   }
 },80);
 const has=s=>until(at(s));
 const check=tag=>'('+inspect.toString().replace(/\/\/[^\n]*|\n/g,' ')+')('+JSON.stringify(tag)+')';
 const view='.onApps [data-app=tower]';
 const open=[has(view),revealPhoneApp('tower'),wait(300),
   until('(()=>{const b='+at(view)+',r=b.getBoundingClientRect();return !b.closest("[inert]")&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),
   click(view),has('#skyStack'),wait(300)];
 const live=phase=>until(at('#skyStack')+'.dataset.phase==="'+phase+'"');
 const steps=[...auth(3,true,{keepPhone:true}),check('before'),...open,live('swing'),check('city'),snap('tower-city'),
   click('#sky-drop'),click('#sky-drop'),until('parseInt('+at('#sky-level')+'.textContent)===1'),live('swing'),
   click('#sky-pause'),live('paused'),check('landed'),snap('tower-pause'),
   click('#onHome'),has(view),wait(250),check('home'),
   ':viewport 844 390',wait(400),'window.parkLanguage.set(true)',wait(400),
   ...open,live('paused'),check('restored'),click('#sky-go'),live('swing'),wait(400),
   check('resumed'),snap('tower-phone-en'),click('#sky-pause'),click('#sky-again'),live('swing'),
   check('new-run'),click('.ios-homebar'),has(view),click('.ios-homebar'),wait(380),
   at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(300),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(180),
   until(at('#sheet')+'.hidden'),':viewport 1280 720',wait(400),...exit,wait(500),check('signed-out'),faults];
 let log;
 try{log=await launch('tower',steps)}
 finally{clearInterval(observe)}
 const report={rows:parseTowerLog(log),accounts:accounts.size,balances:[...balances].map(v=>JSON.parse(v)),samples,remaining:srv.r.players.size};
 writeFileSync(join(work,'tower.json'),JSON.stringify(report,null,1));
 verifyTowerReport(report);
 console.log('SKY STACK HOST PASS',report.rows.find(x=>x.tag==='landed').score,'best,',samples,'server observations, wallet and ledger unchanged')
}
export function parseTowerLog(log){
 return log.split(/\r?\n/).filter(x=>x.startsWith('{')).map(x=>JSON.parse(x)).filter(x=>x.tag)
}
export function verifyTowerReport({rows,accounts,balances,samples,remaining}){
 const by=Object.fromEntries(rows.map(x=>[x.tag,x]));
 assert.equal(rows.length,8);
 for(const row of rows){assert.deepEqual(row.errors,[]);assert.deepEqual(row.solo,{score:0,height:0,combo:0})}
 assert.equal(by.before.wallet,by.home.wallet);assert(by.home.wallet);
 assert.deepEqual(by.city.records,[]);
 assert.equal(by.landed.height,1);assert(by.landed.score>=100);
 assert.equal(by.landed.records[0].score,by.landed.score);assert.equal(by.landed.records[0].height,1);
 assert.equal(by.restored.height,1);assert.equal(by.restored.label,'City');assert.equal(by.restored.title,'Paused');
 assert.equal(by.resumed.best,by.landed.score);assert.equal(by['new-run'].score,0);
 assert.equal(by['new-run'].best,by.landed.score);
 assert.deepEqual(by['new-run'].records,by.landed.records);
 assert.equal(by['signed-out'].phase,'');assert.deepEqual(by['signed-out'].records,by.landed.records);
 assert.equal(accounts,1);assert.equal(balances.length,1);assert(samples>10);assert.equal(remaining,0)
}
