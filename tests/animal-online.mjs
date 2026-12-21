// SHRJY_FIXTURE=tests/animal-online.mjs node tests/online-game.mjs custom
// One real WebView and one independent loopback peer. Neither client
// injects game state. Only the QA server supplies a simulated SMS code.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {loopbackPost} from './loopback-post.mjs';

const outfit=[1,1,1,2,2,4,2,0,2,5,11,1,6,7]; // Explorer, bare head
const expected=[0,4,5,6,0].map(hat=>outfit.with(7,hat));
const solo=[1,0,0,0,0,0,0,5,0,0,0,0,0,0];

export function animalSteps({auth,streetPhone,at,click,until,wait,snap,key,exit}){
 const checks=[],steps=[],has=s=>until(at(s));
 const check=(expr,name)=>{
   assert.ok(!checks.includes(name),name);checks.push(name);
   return '(('+expr+')?"PASS-'+name+'":"FAIL-'+name+'")'
 };
 const pressed=id=>at(id)+'?.getAttribute("aria-pressed")==="true"';
 const look=id=>'#bCostume-'+id;
 const photo=s=>at(s+' svg rect')+'?.getAttribute("fill")==="#4986ed"';
 const mount=[has('#bMount canvas'),has(look(4)),has(look(5)),has(look(6)),has(look(0))];
 const choose=(id,label)=>[
   click(look(id)),until(pressed(look(id))),wait(260),
   check(at('#bMount canvas')+'.width>100&&'+at('#bMount canvas')+'.height>100',label+'-canvas'),
   snap('animal-'+label)
 ];
 const clothes=label=>[
   click('#bTab-4'),check(pressed('#bOpt-top-5')+'&&'+pressed('#bOpt-coat-11'),label+'-top'),
   click('#bTab-5'),check(['legs-1','pants-6','shoes-7'].map(k=>pressed('#bOpt-'+k)).join('&&'),label+'-legs'),
   click('#bTab-0')
 ];
 const again=(id,label)=>[
   has('#profileBadge'),check(photo('#profileBadge'),label+'-profile'),click('#joinOnline'),
   has('#onEdit'),check('!'+at('#bMount')+'&&'+at('#onCash')+'.textContent==="¥50"',label+'-welcome'),
   click('#onEdit'),...mount,check(pressed(look(id)),label+'-loaded'),...clothes(label)
 ];
 const phone=streetPhone({keepPhone:true}),dismiss=streetPhone().slice(phone.length);
 const save=label=>[
   check(photo('.bIdentity'),label+'-portrait'),click('#onGo'),...phone,has('#onWallet'),
   check(at('#onWallet')+'.textContent==="¥50"&&'+photo('.ios-card[data-app="wallet"]'),label+'-phone'),
   ...(label==='dog'?[snap('animal-phone')]:[]),...dismiss,wait(220),
   ...(label==='base'?[]:[snap('animal-street-'+label)]),...exit
 ];
 const login=auth(1),go=login.indexOf(click('#onGo'));
 assert.ok(go>0&&dismiss.length>0);
 steps.push(...login.slice(0,go),...mount,click('#bOpt-sex-1'),click('#bSet-5'),
   click('#bTab-3'),click('#bOpt-hat-0'),click('#bTab-0'),
   check(pressed(look(0)),'initial-human'),...clothes('initial'),...save('base'));
 for(const [id,prior,label] of [[4,0,'fox'],[5,4,'rabbit'],[6,5,'dog']]){
   steps.push(...again(prior,label),...choose(id,label),...save(label))
 }

 const slot='localStorage.getItem("shrjy.solo.look.B1")';
 const stored=slot+'==='+JSON.stringify(JSON.stringify(solo));
 const pause='[data-go="solo-look"]';
 const start=[
   has('#playNow'),click('#playNow'),
   ...[82,93,96,100].map(n=>until('Number('+at('#loadTrack')+'.getAttribute("aria-valuenow"))>='+n)),
   until(at('#splash')+'.dataset.stage==="street"'),wait(360),
   at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(300),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',
   until(at('#sheet')+'.hidden&&document.body.classList.contains("soloStreet")'),wait(350),
   key('H'),has(pause)
 ];
 const leave=[click('[data-go="mode-pick"]'),has('[data-go="mode-confirm"]'),
   click('[data-go="mode-confirm"]'),has('#joinOnline')];
 const soloEdit=[click(pause),...mount],cancel=[click('#onBack'),has(pause)];
 steps.push(...start,snap('animal-solo-pause'),check(slot+'===null','solo-empty'),
   ...soloEdit,check(pressed(look(0))+'&&!'+at('.bIdentity'),'solo-not-online'),
   ...choose(4,'solo-draft'),...cancel,check(slot+'===null','solo-cancel-empty'),
   ...soloEdit,check(pressed(look(0)),'solo-reset'),click('#bOpt-sex-0'),click('#bSet-0'),
   ...choose(5,'solo-rabbit'),click('#onGo'),has(pause),check(stored,'solo-accepted'),
   ...soloEdit,check(pressed(look(5)),'solo-reopen'),click(look(6)),until(pressed(look(6))),
   ...cancel,check(stored,'solo-cancel-saved'),...leave,
   ...start,...soloEdit,check(pressed(look(5))+'&&'+stored,'solo-new-run'),
   wait(300),snap('animal-solo-reopened'),...cancel,...leave,
   ...again(6,'after-solo'),...choose(0,'human'),...clothes('restored'),...save('human'),
   ...again(0,'human-again'),check(stored,'online-keeps-solo'),click('#onBack'),has('#onEdit'),
   click('#onBack'),has('#joinOnline'),has('#profileBadge'),check(photo('#profileBadge'),'final-avatar'));
 return {steps,checks}
}

export default async function fixture(api){
 const {origin,launch,work,srv,sms}=api;
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
 const {steps,checks}=animalSteps(api);
 const {WebSocket}=await import('../hosting/online/node_modules/ws/wrapper.mjs');
 const post=async(route,body)=>{
   const response=await loopbackPost(origin,route,body,2);
   assert.equal(response.status,200,route);return response.json()
 };
 const phone='13900000003';
 await post('send',{phone});
 const {proof}=await post('verify',{phone,code:'198642'});
 const {ticket}=await post('register',{proof,name:'装扮街坊',avatar:3});
 const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
 const select=db.prepare('SELECT u.avatar,u.cash,c.revision,c.parts,(SELECT count(*) FROM balance_log WHERE player=u.id) AS entries FROM users u LEFT JOIN character_styles c ON c.player=u.id WHERE u.id=?');
 const snapshot=id=>{
   const row=select.get(id);
   return {...row,parts:JSON.parse(row.parts)}
 };
 const ws=new WebSocket(origin.replace('http:','ws:')+'/online/ws',{origin,handshakeTimeout:7000});
 const send=m=>ws.send(JSON.stringify(m)),arrivals=[],receipts=[],saved=[],errors=[];
 let actor,ready=false;
 try{
   ws.on('error',e=>errors.push(e.name));
   ws.on('message',(data,binary)=>{
     if(binary)return;
     const m=JSON.parse(data);
     if(m.t==='welcome')ready=true;
     if(m.t==='arrived'&&m.p.name==='街坊1'){
       actor=m.p.id;arrivals.push({avatar:m.p.avatar,look:m.p.look||null,revision:m.p.lookRev||0})
     }
     if(m.t==='character.saved'&&m.id===actor){
       receipts.push({revision:m.lookRev,look:m.look});
       saved.push(snapshot(actor))
     }
   });
   await once(ws,'open',{signal:AbortSignal.timeout(9000)});
   send({t:'join',ticket,ver:1,zones:1,costumes:1});
   await once(ws,'message',{signal:AbortSignal.timeout(7000)});
   assert.ok(ready,'observer did not join the isolated room');
   const log=await launch('animal-online',steps,1280,720);
   assert.doesNotMatch(log,/FAIL-/);
   for(const name of checks)assert.ok(log.includes('"PASS-'+name+'"'),name);
   assert.equal(sms.sent,2);assert.deepEqual(errors,[]);
   assert.equal(ws.readyState,1);assert.ok(actor);
   const roster=[null,...expected].map((look,i)=>({avatar:1,look,revision:i}));
   assert.deepEqual(arrivals,roster);
   assert.deepEqual(receipts,expected.map((look,i)=>({revision:i+1,look})));
   assert.deepEqual(saved,expected.map((parts,i)=>({revision:i+1,avatar:1,cash:50,entries:0,parts})));
   assert.deepEqual(snapshot(actor),saved.at(-1));
   assert.equal(srv.r.players.has(actor),false);
   writeFileSync(join(work,'animal-online.json'),JSON.stringify({checks,arrivals,receipts,saved,solo},null,2));
   console.log('Animal looks verified',checks.length,'UI checks,',saved.length,'SQLite commits,',arrivals.length,'rosters')
 }finally{
   if(ws.readyState===1){
     const closed=once(ws,'close',{signal:AbortSignal.timeout(2000)});
     send({t:'quit'});try{await closed}catch{ws.terminate()}
   }else ws.terminate();
   db.close()
 }
}
