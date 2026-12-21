// SHRJY_FIXTURE=tests/world-boss-online.mjs node tests/online-game.mjs custom [desktop|portrait|short|narrow|duo|solo|takeout|elite5|elite6]
// Loopback only. Place participants at a known entrance. Actual WebView2 pages
// do all aiming, firing, order selection, map filtering and pickup requests.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,faults}){
 const mode=process.argv[3]||'desktop';
 const {r}=srv,field=r.ctx.modules.field;
 const street="document.body.classList.contains('onStreet')&&!document.querySelector('#bMount')";
 const open=selector=>[until(at(selector)),click(selector)];
 const main=i=>[...auth(i),until(street)];
 const app=name=>open('[data-app="'+name+'"]');
 if(mode==='duo'||mode==='solo'){
   const two=mode==='duo',records=[],start=Date.now(),amounts=[];
   const up='document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"KeyK",key:"k",bubbles:true,cancelable:true}))';
   const aim="(()=>{const el=document.querySelector('#world');for(const [type,y] of [['mouseenter',400],['mousemove',352]])el.dispatchEvent(new MouseEvent(type,{bubbles:true,clientX:600,clientY:y}));return 1})()";
   let people,arrival=0;
   const tick=setInterval(()=>{
     if(people){
       if(!two&&field.loot.size&&!arrival)arrival=Date.now()+1200;
       if(arrival&&Date.now()>arrival&&field.loot.size){
         const drop=[...field.loot.values()][0];
         r.ctx.teleport(people[0],drop.x,.08,drop.z);arrival=Infinity
       }
       return
     }
     const all=[...r.players.values()].filter(p=>p.started).sort((a,b)=>a.name.localeCompare(b.name));
     if(all.length!==(two?2:1))return;
     people=all;
     for(const [i,p] of people.entries()){
       amounts.push(p.cash);
       p.nextSpawn=Date.now()+90000;
       if(two)r.ctx.teleport(p,i?64:62,.09,245,i?Math.PI:Math.atan2(2,-33));
       else r.ctx.teleport(p,29,.09,278,Math.PI/2);
       const send=p.ws.send.bind(p.ws);
       p.ws.send=(data,...args)=>{
         if(typeof data==='string'&&data.includes('field.')){
           const m=JSON.parse(data);
           if(['field.kill','field.hit','field.boss','field.taken'].includes(m.t))records.push({i,at:Date.now()-start,...m});
           if(m.t==='field.s'&&m.units.length)records.push({i,at:Date.now()-start,t:m.t,b:m.units.filter(u=>u[12]?.[1]===1).map(u=>[u[0],u[6]])})
         }
         return send(data,...args)
       }
     }
   },50);
   const controls=i=>{
     const steps=[...main(i),...(two?[until(at('#roundLabel')+'.innerText.includes("2 人在线")')]:[]),
       wait(i===1?3450:3200),snap('camp'+i),aim,wait(110),key('K'),wait(i===1?1340:1410),snap('fight'+i),
       wait(two?2440:4480),up,wait(two?1560:2980),snap('result'+i),
       click('#atlasQuick'),until(at('#atlasCanvas')),until(at('#bossWait0:not([hidden])')),
       'document.querySelector("#guideOpen:not([hidden])")?.click();true',click('[data-site="950"]'),
       until(at('#siteHint .bossDefeated')),wait(320),at('#siteHint')+'.innerText',snap('killed'+i),faults];
     return launch('player'+i,steps,1120,720)
   };
   try{
     const killed=await Promise.all(two?[controls(1),controls(2)]:[controls(1)]);
     for(const log of killed)assert(log.includes('已被击杀')&&/09:[45]\d 后重生/.test(log));
     writeFileSync(join(work,'combat.json'),JSON.stringify(records));
     const units=new Set();
     for(const [i] of people.entries()){
       const local=records.filter(v=>v.i===i);
       const id=local.find(v=>v.b?.length)?.b[0][0];
       assert.ok(id&&local.some(v=>v.t==='field.hit'&&v.unit===id));
       assert.equal(local.filter(v=>v.t==='field.kill'&&v.id===id).length,1);
       assert.ok(local.some(v=>v.t==='field.boss'&&v.states.some(u=>u[0]===0&&u[1]===3)));
       const down=local.flatMap(v=>v.t==='field.boss'?v.states:[]).find(r=>r[0]===0&&r[1]===3);
       assert.equal(down[3]-down[2],600000);
       units.add(id)
     }
     assert.equal(units.size,1);
     const deltas=people.map((p,i)=>p.cash-amounts[i]).sort((a,b)=>a-b);
     assert.deepEqual(deltas,two?[81,180]:[180]);
     if(!two){
       assert.equal(people[0].data.field.ammo.arc,20);
       assert.ok(records.some(m=>m.t==='field.taken'&&m.key==='canvas'))
     }
     console.log('Confirmed shared kill',deltas)
   }finally{clearInterval(tick)}
   return
 }
 if(mode==='elite5'||mode==='elite6'){
   const dragon=mode==='elite6',index=dragon?5:4,records=[],start=Date.now();
   let person,initial,arrived=false;
   const interval=setInterval(()=>{
     const p=[...r.players.values()].find(p=>p.started);if(!p)return;
     if(!person){
       person=p;p.nextSpawn=Date.now()+90000;
       r.ctx.earn(p,6000,'测试启动金');initial=p.cash;
       const send=p.ws.send.bind(p.ws);
       p.ws.send=(data,...args)=>{
         if(typeof data==='string'&&data.includes('field.')){
           const m=JSON.parse(data);
           if(['field.hit','field.hurt','field.blast','field.boss'].includes(m.t))records.push({at:Date.now()-start,...m});
           if(m.t==='field.s'){
             const lead=m.units.find(u=>u[12]?.[0]===index&&u[12]?.[1]===1);
             if(lead)records.push({at:Date.now()-start,t:m.t,id:lead[0],hp:lead[6],meta:lead[12]})
           }
         }
         return send(data,...args)
       }
     }
     if(!arrived&&p.data.field.ammo.storm===280){
       arrived=true;
       if(dragon)r.ctx.teleport(p,-857,.09,-12813,Math.PI);
       else r.ctx.teleport(p,-920,.09,-11808,-Math.PI*.5)
     }
   },50);
   const aim="(()=>{const c=document.querySelector('#world');for(const [type,y] of [['mouseenter',400],['mousemove',"+(dragon?312:334)+"]])c.dispatchEvent(new MouseEvent(type,{bubbles:true,clientX:600,clientY:y}));return true})()";
   const action=name=>open('[data-field="'+name+'"]');
   try{
     const log=await launch(mode,[...main(1),wait(1150),key('P'),...app('mall'),...app('kit'),
       ...action('tab-guns'),...action('gun-storm'),at('#onContent')+'.innerText',snap('storm-buy'),
       ...action('pay'),until(at('[data-field="select-storm"]')),wait(510),...action('tab-loadout'),
       at('#onContent')+'.innerText',snap('bulk'),...action('bulk-storm'),until(at('#onContent')+'.innerText.includes("280 发")'),
       wait(520),...action('select-storm'),wait(1220),snap('engage'),aim,wait(140),key('K'),wait(780),snap('volley'),
       wait(1950),snap('blast'),wait(2380),snap('rush'),faults],1120,720);
     writeFileSync(join(work,mode+'.json'),JSON.stringify(records));
     assert(log.includes('AK · 风暴突击步枪'));assert(log.includes('整箱补给'));
     assert.equal(initial-person.cash,4140);
     const n=records.find(m=>m.t==='field.s');assert(n);
     const hits=records.filter(m=>m.t==='field.hit'&&m.unit===n.id);
     assert(hits.length>=3);assert(hits.every(m=>m.amount===(dragon?22:24)));
     assert(records.some(m=>m.t==='field.s'&&m.meta[11]?.length));
     assert(records.some(m=>m.t==='field.blast'&&m.aims?.length));
     assert(records.some(m=>m.t==='field.hurt'&&m.amount===(dragon?32:27)));
     console.log('AK',mode,hits.length,n.hp,person.hp,initial-person.cash);
   }finally{clearInterval(interval)}
   return
 }
 if(mode==='takeout'){
   let pilot,amount,stage=0,start=0;
   const interval=setInterval(()=>{
     const p=[...r.players.values()].find(p=>p.started);if(!p)return;
     if(!pilot){pilot=p;amount=p.cash}
     const order=p.data.field?.job;
     if(order?.id!==15)return;
     if(!stage){
       stage=1;start=Date.now();
       r.ctx.teleport(p,-62.92,.06,176.42)
     }
     if(stage===1&&order.started&&Date.now()-start>4600){
       stage=2;
       r.ctx.teleport(p,-165.18,.06,191.83)
     }
   },50);
   try{
     const log=await launch('takeout',[...main(1),wait(800),key('P'),...app('work'),...app('takeout'),
       until(at('[data-field="job-15"]')),at('#onContent')+'.innerText',snap('food-list'),click('[data-field="job-15"]'),
       wait(1660),snap('food-picked'),until(at('#receiptDone')),at('#receiptTitle')+'.innerText',snap('food-delivered'),click('#receiptDone'),faults]);
     assert(log.includes('外卖送达'));assert(log.includes('D4 蛋烘糕摊'));assert(!log.includes('成都印章'));
     assert.equal(stage,2);assert.equal(pilot.cash-amount,45);assert.equal(pilot.data.field.job,null)
   }finally{clearInterval(interval)}
   return
 }
 const [w,h]=({desktop:[1300,800],portrait:[390,844],short:[812,375],narrow:[320,568]})[mode];
 const board=at('[data-kind="monster"]')+'.getAttribute("aria-pressed")==="true"';
 const rows='document.querySelectorAll("#siteRows [data-site]:not([hidden])").length';
 const verify=(s,name)=>'(('+s+')?"OK-'+name+'":"BAD-'+name+'")';
 const layout='(()=>{const box=s=>document.querySelector(s).getBoundingClientRect();return box("#siteRows").height>=28&&box("#siteHint").height>=36&&box("#pinBtn").bottom<=innerHeight+1&&box("#travelBtn").right<=innerWidth+1&&box("#atlasCanvas").height>120})()';
 const script=[...main(1),wait(1300),key('P'),...app('boss'),until(at('#bossModes')),wait(310),
    verify(board+'&&'+rows+'===9','board'),verify(layout,'layout'),snap('board-'+mode),
    click('[data-hunt="2"]'),verify(rows+'===3','roamers'),snap('roamers-'+mode),
    click('[data-hunt="1"]'),verify(rows+'===6','camps'),
    ...Array.from({length:6},(_,i)=>[click('[data-site="'+(950+i)+'"]'),verify(at('#placeTitle')+'.textContent.startsWith("LV.'+(i+1)+'")&&'+at('#siteHint')+'.textContent.includes("赏金")&&'+at('#siteHint')+'.textContent.includes("掉落")','level'+i)]).flat(),
    wait(300),snap('dragon-'+mode),verify(layout,'detail'),
    verify(at('#siteHint')+'.textContent.includes("3 人 AK")&&'+at('#siteHint')+'.textContent.includes("狂暴")&&'+at('#placeTitle')+'.textContent.includes("天龙")','advice'),click('#pinBtn'),wait(260),snap('nav-'+mode),faults];
 const log=await launch('boss-'+mode,script,w,h);
 assert(!log.includes('BAD-'));assert(log.includes('OK-board')&&log.includes('OK-level5')&&log.includes('OK-detail'))
}
