// Two full desktop WebViews, actual entry and control keys against the
// loopback game server. Only the arrival poses, mob schedule and event loan
// are staged. No damage event is injected. Use tests/online-game.mjs custom.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {laneMeal} from '../hosting/online/chengdu-checkout.mjs';

export default async function({srv,origin,work,auth,launch,wait,snap,until,at,key,click,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const {ctx}=srv.r,{field,motor}=ctx.modules;
 const {prepare,handle,tick}=field,events=[];
 const id=34078019,[x,z,a,,title]=laneMeal(id),s=Math.sin(a),c=Math.cos(a);
 let diner,driver,begin,offered,loan,initialCash;
 const record=(p,op,detail={})=>events.push({n:p.name,op,time:ctx.clock(),x:p.x,z:p.z,hp:p.hp,cash:p.cash,
   ride:p.ride?.id||null,order:p.data.field.order,eating:field.eating(p),...detail});
 field.prepare=p=>{
   prepare(p);
   const onFoot=p.name==='街坊2',u=onFoot?1.87:0,v=onFoot?1.85:6.04;
   if(onFoot){diner=p;initialCash=p.cash}else driver=p;
   Object.assign(p,{x:x+c*u+s*v,z:z-s*u+c*v,y:.056,a:-a-Math.atan2(u,v-.58),hp:43,nextSpawn:Infinity});
   p.data.field.hp=p.hp;record(p,'spawn')
 };
 field.tick=(dt,t)=>{
   tick(dt,t);
   if(!diner?.started||!driver?.started||offered)return;
   begin??=ctx.clock();
   if(ctx.clock()-begin>5100){
     offered=true;ctx.notice(diner,'同伴已到');record(diner,'ready')
   }
 };
 field.handle=(p,m)=>{
   const result=handle(p,m);
   if(['field.buy','field.mealAction','field.streetCrash'].includes(m.t)){
     record(p,m.t,{site:m.id,row:m.row,finish:m.finish,cancel:m.cancel});
     if(m.kind==='meal'&&field.eating(p)&&!loan){
       loan=motor.weekendRide(driver,35);
       record(driver,'loan',{loan})
     }
   }
   return result
 };
 const hud=at('#hullName')+'.offsetWidth>0',card=at('#leisureCard'),verb=at('#streetVerb')+'.innerText',line=at('#onToasts')+'.innerText';
 const up=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const peek='["street-ui",'+verb+','+card+'.innerText,'+line+']';
 const start=i=>auth(i).filter(s=>!s.startsWith(':grab '));
 const order=until('!'+at('#streetAction')+'.hidden&&'+verb+'.includes("'+title+'")');
 let dlog;
 try{
   const jobs=[
     launch('driver',[...start(1),snap('driver-before'),until(hud),key('W'),wait(1550),snap('driver-hit'),
       wait(440),up('W'),key('S'),wait(490),up('S'),snap('driver-after'),faults,...exit],1180,680),
     launch('diner',[...start(2),peek,order,snap('diner-before'),until(line+'.includes("同伴已到")'),
       click('#streetAction'),until('!'+card+'.hidden'),wait(380),peek,snap('diner-eating'),
       until(card+'.hidden'),wait(130),peek,snap('diner-contact'),wait(1050),peek,snap('diner-after'),faults,...exit],1180,680)
   ];
   const results=await Promise.allSettled(jobs);
   for(const q of results)if(q.status==='rejected')throw q.reason;
   dlog=results[1].value;
   assert(loan);
   const purchases=events.filter(e=>e.op==='field.buy'),crashes=events.filter(e=>e.op==='field.streetCrash'&&e.row[1]===id&&e.row[5]===0);
   assert.equal(purchases.length,1);assert.equal(purchases[0].site,id);assert(purchases[0].eating);
   assert.equal(crashes.length,1);assert(crashes[0].ride);
   assert(crashes[0].time-purchases[0].time<2400,'cart impact happened before meal completion');
   assert(dlog.includes('摊位暂时关闭，未扣款')&&!dlog.includes('已取消进食，未扣款')&&!dlog.includes('−¥6'),
     'diner saw the cart closed once and no paid receipt');
   assert.equal(events.filter(e=>e.op==='field.mealAction').length,0,'client issued a second settlement');
   const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
   try{
     const result=db.prepare('SELECT cash,data FROM users WHERE id=?').get(diner.id);
     const f=JSON.parse(result.data).field;
     const ledger=db.prepare('SELECT delta FROM balance_log WHERE player=?').all(diner.id);
     assert.deepEqual([result.cash,f.hp,f.order,ledger.length],[initialCash,43,1,0]);
     console.log('PASS two real clients, one cart fracture, meal cancelled and no debit',crashes[0].time-purchases[0].time);
   }finally{db.close()}
 }finally{
   field.prepare=prepare;field.handle=handle;field.tick=tick;
   writeFileSync(join(work,'street-contact.json'),JSON.stringify(events,null,2));
   console.log('street contact',JSON.stringify(events))
 }
}
