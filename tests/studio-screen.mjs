// Actual local room and WebView2 display, with documented test identities.
import assert from 'node:assert/strict';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const mode=process.argv[3]||'desktop', english=mode==='english';
 const [width,height]=({english:[1366,768],desktop:[1440,900],tablet:[867,585],wide:[844,390],small:[667,375],narrow:[568,320],portrait:[393,852],short:[360,640],free:[1280,720],poor:[1280,720]})[mode];
 const login=auth(2);
 if(english){
   login.splice(login.indexOf(click('#joinOnline')),0,click('#sheet [data-language]'));
   login[login.findIndex(s=>s.includes('已发送'))]=until(at('#onCode')+'===document.activeElement||'+at('#onStatus')+'.innerText.includes("sent")')
 }
 const ctx=srv.r.ctx,life=ctx.modules.life,handle=life.handle,ops=[];
 life.handle=(p,m)=>{
   if(m.t==='life.quote'){
     if(mode==='free')ctx.teleport(p,-118,.12,191,0);
     if(mode==='poor')ctx.teleport(p,17841.9,.12,191,0)
   }
   const before=p.cash,result=handle(p,m);
   ops.push({op:m.t,cost:before-p.cash});return result
 };
 const atPC=at('#pcMonitor'),order='[data-pc="order"]:not(:disabled)';
 const go=(key,i=0)=>{const q='[data-pc="'+key+'"][data-i="'+i+'"]:not(:disabled)';return [until(at(q)),click(q)]};
 const report=function(){
   const root=document.getElementById('pcMonitor'),rect=root.getBoundingClientRect();
   const blocked=[...root.querySelectorAll('button:not(:disabled)')].filter(b=>{
     const box=b.getBoundingClientRect(),el=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
     return !b.contains(el)||box.top<rect.y||box.bottom>rect.bottom
   }).map(b=>b.dataset.pc+'-'+b.dataset.i);
   const overflow=[...root.querySelectorAll('.pc-layout,.pc-chat,.pc-thread,.pc-editor,.pc-content,.pc-shell')].filter(n=>n.scrollHeight>n.clientHeight+1||n.scrollWidth>n.clientWidth+1).map(n=>n.className+'-'+(n.scrollHeight-n.clientHeight)+'-'+(n.scrollWidth-n.clientWidth));
   return {width:innerWidth,height:innerHeight,size:[rect.width,rect.height],blocked,overflow,app:root.dataset.app,unread:!!root.querySelector('.pc-inbox i'),
    agent:!!root.querySelector('.pc-editor'),chat:!!root.querySelector('.pc-chat'),read:!!root.querySelector('.pc-sent'),
    text:root.innerText,stamp:!!document.getElementById('studioScan'),on:document.getElementById('sheet').getAttribute('data-live')!==null}
 };
 const check=title=>[wait(420),'('+String(report).replace(/\s+/g,' ')+')()',snap(title),faults];
 const idle=until('!'+at('#onMobile')+'.hidden');
 const fareVisible='(()=>{const b=document.getElementById("workRide"),r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+1+r.width/2,r.y+r.height-4))?"FARE_OK":"FARE_CLIPPED"})()';
 const leading=[...login,idle,wait(400),key('P'),until(at('#onContent')),click('[data-app="work"]'),click('[data-app="dev"]'),until(at('#workRide')),wait(550),sheet,fareVisible,snap('fare'),click('#workRide')];
 if(mode==='poor'){
   const log=await launch(mode,[...leading,wait(350),at('#workRide')+'.disabled',sheet,faults,key('P'),...exit],width,height);
   assert.ok(log.includes('FARE_OK'));assert.ok(log.includes('余额不足'));assert.ok(!ops.find(o=>o.op==='life.ride'));return
 }
 const log=await launch(mode,[...leading,until(atPC),wait(650),...check('first'),
   ...go('claude'),until(at('#pcOutput')+'.textContent.includes("Claude Code")'),sheet,...go('codex'),
   ...go('order',2),until(at('.pc-wait')),...check('busy'),...go('inbox'),...check('feishu'),
   until(at('.pc-new')),...check('request'),...go('side',0),until(at('.pc-sent')),...check('reply'),
   ...go('agent'),until(at(order)),...check('handoff'),...go('order'),until(at('.pc-wait')),
   ...go('inbox'),...check('inbox-again'),...go('agent'),until(at(order)),...check('jira'),
   ...go('order',1),until(at('[data-pc="wage"]')),...check('verified'),...go('wage'),until(at('.pc-wage')),...check('paid'),
   ...go('inbox'),...check('epilogue'),...go('agent'),...check('receipt'),
   ...go('leave'),wait(600),faults,...exit],width,height);
 const views=log.split('\n').filter(v=>v.startsWith('{')&&v.includes('"blocked":')).map(x=>JSON.parse(x));
 if(!english){
   assert.ok(log.includes('工位里的 Claude Code 暂不可用')&&!log.includes('你已经被封号了'));
   assert.match(views[8].text,/请签收工资/);assert.match(views[9].text,/本班已结清/);
   assert.doesNotMatch(views[8].text,/可以离座/)
 }
 assert.equal(views.length,12);assert.ok(log.includes('FARE_OK'),'fare outside visible content');assert.deepEqual(ops.filter(v=>v.op==='life.ride').map(v=>v.cost),[mode==='free'?0:10]);
 assert.deepEqual(views.map(v=>v.app),['agent','agent','feishu','feishu','feishu','agent','feishu','agent','agent','agent','feishu','agent']);
 assert.ok(views.every(v=>v.chat!==v.agent&&v.agent===(v.app==='agent')));
 assert.ok(views[4].read&&views[6].read&&views[10].read);
 assert.ok(views[9].unread&&!views[11].unread,'final reply stays unread');
 assert.match(views[9].text,english?/QA clicked it and went home. You get to write the report/:/下班按钮测试通过。测试同学点完就走了，报告你来写。/);
 assert.equal(ops.filter(v=>v.cost===-100).length,1);
 for(const v of views){
   assert.equal(v.stamp,false);assert.equal(v.on,true);
   assert.ok(v.size[0]>.91*v.width&&v.size[1]>.9*v.height)
 }
 const clip=views.map(v=>v.blocked);console.log('clipped',JSON.stringify(clip),'overflows',JSON.stringify(views.map(v=>v.overflow)));
 assert.ok(views.every(v=>!v.blocked.length),'hidden actions '+JSON.stringify(clip));
 if(english)for(const v of views)assert.doesNotMatch(v.text,/[\u4e00-\u9fff]/);
}
