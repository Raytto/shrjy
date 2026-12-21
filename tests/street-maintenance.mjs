import assert from 'node:assert/strict';
import {writeFileSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';

// Real WebSocket, local account store, and a browser that stays open across
// the outage. Only the maintenance operator is driven from the fixture.
export default async function({streetPhone,srv,work,auth,launch,wait,at,snap,until,click,sheet,exit}){
 const file=join(work,'maintenance.json');
 let sent=0,done=false;
 srv.http.prependListener('request',function(req){
   if(req.url==='/?operator=start'&&!sent){
     const p=[...srv.r.players.values()][0];
     assert.ok(p?.started);srv.r.ctx.earn(p,147,'维护前存档');
     sent=Date.now();
     writeFileSync(file,JSON.stringify({startedAt:sent-297000}))
   }
   if(req.url==='/?operator=end'&&sent&&!done){
     assert.equal(srv.r.players.size,0);
     assert.ok(srv.service.status().until>sent+3000);
     unlinkSync(file);done=true
   }
 });
 const result=await launch('maintenance',[
   ...auth(4),'void fetch("/?operator=start")',until(at('#parkMaintenance[open]')),snap('maintenance-start'),
   until(at('#parkMaintenance small')+'.textContent.includes("顺延")'),snap('maintenance-extended'),
   at('#parkMaintenance')+'.innerText','void fetch("/?operator=end")',
   until(at('#parkMaintenance button')+'&&!'+at('#parkMaintenance button')+'.hidden'),snap('maintenance-ready'),
   at('#parkMaintenance')+'.innerText',click('#parkMaintenance button'),wait(1000),until(at('#joinOnline')),
   click('#joinOnline'),until(at('#onGo')),sheet,click('#onGo'),...streetPhone(),wait(560),...exit
 ],1360,800);
 assert.equal(done,true);assert.match(result,/维护顺延/);assert.match(result,/维护完成/);assert.match(result,/¥197/);
 const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
 try{assert.equal(db.prepare('SELECT cash FROM users').get().cash,197)}finally{db.close()}
 assert.equal(srv.service.status(),null);assert.equal(srv.r.players.size,0)
}
