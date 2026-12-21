// SHRJY_FIXTURE=tests/boards-online.mjs node tests/online-game.mjs custom
// Two packaged clients, local HTTP/WSS equivalent, actual phone, HUD and ledger.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';

export default async function({srv,work,auth,launch,wait,snap,until,at,click,fill,key,sheet,faults,exit}){
 const {ctx,players}=srv.r,service=ctx.modules.boards,base=service.handle,events=[];
 service.handle=(p,m)=>{
   const cash=p.cash,result=base(p,m);
   events.push({who:p.name,op:m.t,cash,after:p.cash,count:p.data.boards?.count,x:p.x,y:p.y,z:p.z,a:p.a});
   return result
 };
 let ready=false;
 const prepare=setInterval(()=>{
   const a=[...players.values()].find(p=>p.name==='街坊1'),b=[...players.values()].find(p=>p.name==='街坊2');
   if(ready||!a?.started||!b?.started)return;
   ready=true;
   for(const p of [a,b]){
     p.nextSpawn=Date.now()+90000;
     ctx.teleport(p,-163.65,.08,p===a?184.88:183.75,p===a?1.58:2.11,true);
     ctx.earn(p,1000,'本地木牌测试')
   }
 },65);
 const readyCash=[until(at('#onCash')+'.textContent.includes("1,050")'),wait(700)];
 const desktop=click('[data-app=mall]'),app=click('#iosDrawer [data-app=boards]');
 const probe=label=>'(()=>{const q=s=>document.querySelector(s),panel=q("#onContent"),input=q("#boardText");return {sample:'+JSON.stringify(label)+',width:innerWidth,height:innerHeight,action:q("#streetVerb")?.textContent||"",message:q("#onAlert")?.innerText||"",tip:q("#onToasts")?.innerText||"",overflow:panel?panel.scrollWidth-panel.clientWidth:0,edit:input?.value||"",markup:!!q("#boardList b"),sheet:q("#sheet").innerText.slice(0,220)}})()';
 const tap=selector=>[until(at(selector)),
   '(()=>{const e='+at(selector)+';e.scrollIntoView({block:"center",behavior:"instant"});const b=e.getBoundingClientRect(),p=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return {tap:'+JSON.stringify(selector)+',reachable:e.contains(p),active:!e.disabled}})()',
   click(selector),wait(130)];
 const leave=[click('#onHang'),wait(400),at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(260),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(240),until('!'+at('#onMobile')+'.hidden')];
 const offer=at('#streetAction[data-action=main]:not([hidden]) #streetVerb');
 const hasBoard=until(offer+'?.textContent.includes("留言木牌")');
 const hasText=s=>until(at('#boardList')+'?.textContent.includes('+JSON.stringify(s)+')');
 const first='三楼窗边的玉兰开了，<b>上来看看</b>。',other='我去买两杯茶，你先占个位置。';
 const a=[...auth(1),...readyCash,key('P'),until(at('#onContent')),desktop,wait(250),snap('mall'),app,
   until(at('#boardBuy:not(:disabled)')),wait(430),snap('shop'),probe('shop'),
   ...tap('#boardBuy'),...tap('#boardCancel'),...tap('#boardBuy'),snap('price'),...tap('#boardBuy'),
   until(at('#boardStock')+'.textContent.includes("1 块")'),probe('paid'),...tap('#boardPlace'),wait(560),
   at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(260),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(400),
   probe('preview'),snap('preview'),hasBoard,...tap('#streetAction'),
   wait(460),probe('installed'),until(at('#boardText')),until(at('#boardTotal')+'.textContent.includes("条留言")'),
   fill('#boardText','雪'.repeat(101)),until(at('#boardSend')+'.disabled'),probe('long'),
   fill('#boardText',first),at('#boardText')+'.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyP",key:"p",cancelable:true,bubbles:true}))',
   until(at('#boardSend:not(:disabled)')),...tap('#boardSend'),hasText(first),probe('first'),
   hasText('街坊2：'+other),...tap('#boardList [data-note="2"]'),
   until(at('#boardList [data-note="2"][aria-pressed=true]')),wait(400),snap('shared'),probe('shared'),
   ...leave,hasBoard,snap('street'),key('E'),wait(350),hasText(other),probe('again'),...leave,...exit,faults];
 const b=[...auth(2),...readyCash,hasBoard,wait(430),snap('nearby'),...tap('#streetAction'),
   hasText('街坊1：'+first),probe('read'),...tap('#boardList [data-note="1"]'),
   until(at('#boardList [data-note="1"][aria-pressed=true]')),
   ...tap('#boardWrite'),fill('#boardText',other),...tap('#boardSend'),hasText(other),
   until(at('#boardList [data-note="2"]')+'?.textContent.includes("1")'),wait(460),
   probe('mobile'),snap('mobile'),...leave,...exit,faults];
 try{
   const runs=await Promise.allSettled([launch('owner',a,1270,720),launch('neighbour',b,852,393)]);
   for(const run of runs)if(run.status==='rejected')throw run.reason;
   const logs=runs.map(run=>run.value);
   const rows=logs.flatMap(log=>log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s))).filter(row=>row.sample||row.tap);
   const samples=Object.fromEntries(rows.filter(s=>s.sample).map(s=>[s.sample,s]));
   assert(samples.first&&samples.shared&&samples.again&&samples.read&&samples.mobile);
   assert.equal(samples.first.edit,'');assert.equal(samples.mobile.edit,'');
   assert.equal(samples.long.edit.length,101);
   for(const row of rows){
     if(row.tap){assert(row.reachable&&row.active,row.tap);continue}
     assert.equal(row.markup,false);assert(row.overflow<=1,'horizontal clipping '+row.sample)
   }
   assert.equal(events.filter(e=>e.op==='boards.buy').length,1);
   assert.equal(events.filter(e=>e.op==='boards.place').length,1);
   assert.equal(events.filter(e=>e.op==='boards.post').length,2);
   assert.equal(events.filter(e=>e.op==='boards.like').length,2);
   const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
   try{
     const ledger=db.prepare('SELECT delta FROM balance_log WHERE delta<0').all();
     assert.deepEqual(ledger.map(x=>x.delta),[-500]);
     const notes=JSON.parse(db.prepare("SELECT data FROM checkpoints WHERE name='board_b'").get().data);
     assert.deepEqual(notes.rows.map(n=>[n.text,n.votes.length]),[[first,1],[other,1]])
   }finally{db.close()}
   console.log('PASS boards: one paid placement, two actual WebView clients, two messages and two likes')
 }finally{
   clearInterval(prepare);service.handle=base;
   writeFileSync(join(work,'boards.json'),JSON.stringify(events,null,2))
 }
}
