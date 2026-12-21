// Hosted WebView2 against an isolated local room. This fixture only changes
// the seed account's first position, health and ordinary mob spawn timer.
// All orders and cancellation travel through real DOM -> WS -> SQLite.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {laneMeal} from '../hosting/online/chengdu-checkout.mjs';

export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const id=35930434,initialHP=43;
 const [x,z,a,,title,price,hp,energy]=laneMeal(id);
 const {ctx}=srv.r,field=ctx.modules.field;
 const {prepare,handle}=field,events=[];
 let cash,account;
 function record(p,op,detail={}){
   events.push({op,time:ctx.clock(),x:p.x,z:p.z,hp:p.hp,cash:p.cash,order:p.data.field.order,eating:field.eating(p),...detail})
 }
 field.prepare=p=>{
   prepare(p);
   cash=p.cash;account=p.id;
   Object.assign(p,{x:x+Math.sin(a)*2.42,z:z+Math.cos(a)*2.42,y:.056,a:-a,hp:initialHP,nextSpawn:Infinity});
   p.data.field.hp=p.hp;
   record(p,'spawn')
 };
 field.handle=(p,m)=>{
   if(m.t!=='field.buy'&&m.t!=='field.mealAction')return handle(p,m);
   const op=m.kind==='meal'?'order':m.finish?'finish':m.cancel?'cancel':m.t;
   handle(p,m);record(p,op,{site:m.id??null,request:m.order})
 };
 const tap=[key('E'),'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"KeyE",key:"e",bubbles:true,cancelable:true}))'];
 const verb=at('#streetVerb')+'.innerText',card=at('#leisureCard'),lines=at('#onToasts')+'.innerText';
 const menu=until('!'+at('#streetAction')+'.hidden&&'+verb+'.includes("'+title+'")');
 const peek='["stall-ui",'+verb+','+card+'.innerText,'+lines+']';
 let log;
 try{
   log=await launch('stall',[
    ...auth(2),wait(450),peek,snap('arrival'),menu,peek,snap('offer'),
    ...tap,until('!'+card+'.hidden'),wait(650),peek,snap('first'),...tap,
    until(card+'.hidden'),wait(320),peek,snap('cancelled'),
    menu,click('#streetAction'),until('!'+card+'.hidden'),wait(1250),peek,snap('eating'),
    until(card+'.hidden'),wait(280),peek,snap('paid'),...tap,wait(450),peek,snap('cooldown'),faults,...exit
   ],1440,810)
 }finally{
   writeFileSync(join(work,'order-events.json'),JSON.stringify(events,null,2));
   console.log('meal events',JSON.stringify(events))
 }
 assert.deepEqual(events.map(e=>e.op),['spawn','order','cancel','order','finish']);
 const [,one,cancel,two,paid]=events;
 assert.equal(one.site,id);assert.equal(two.site,id);
 assert.equal(one.eating,true);assert.equal(two.eating,true);assert.equal(cancel.eating,false);
 assert.equal(cancel.request,one.order);assert.equal(paid.request,two.order);
 for(const q of [one,cancel,two])assert.deepEqual([q.cash,q.hp],[cash,initialHP]);
 assert.ok(paid.time-two.time>=2350,'actual eating time');
 const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
 try{
   const data=db.prepare('SELECT cash,data FROM users WHERE id=?').get(account);
   const f=JSON.parse(data.data).field;
   const rows=db.prepare('SELECT delta,balance,detail FROM balance_log WHERE player=?').all(account);
   assert.deepEqual([data.cash,f.hp,f.order],[cash-price,initialHP+hp,2]);
   assert.deepEqual(rows.map(q=>[q.delta,q.balance,q.detail]),[[-price,cash-price,title]]);
   assert.ok(log.includes(title+'　−¥'+price+'　生命 +'+hp+'　精力 +'+energy+'（'+energy+'）'),'paid receipt and session energy');
   writeFileSync(join(work,'isolated-settlement.json'),JSON.stringify({
     location:[x,z],title,price,site:id,initial:{cash,hp:initialHP},orders:events,
     persisted:{cash:data.cash,hp:f.hp,order:f.order,ledger:rows},
     clientReceipt:{energy,elapsedBeforeFinishRequest:paid.time-two.time}
   },null,2));
   assert.ok(log.includes('未扣款')&&log.includes('正在补货'));
   console.log('PASS paid once and persisted',JSON.stringify({title,price,cash:data.cash,hp:f.hp,order:f.order,energy}))
 }finally{db.close()}
}
