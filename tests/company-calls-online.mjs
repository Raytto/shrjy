// Loopback only. Use the production build + WebView2 + account database and
// real timers. Fixtures control the test player’s starting history and outages.
// SHRJY_FIXTURE=tests/company-calls-online.mjs SHRJY_REAL_WAIT=1 node tests/online-game.mjs custom reconnect|rollover|jump
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit,streetPhone=()=>[]}){
 const mode=process.argv[3]||'reconnect';
 const open=[until('!'+at('#onMobile')+'.hidden'),wait(480),key('P'),until(at('#onContent')),
   click('[data-app="work"]'),click('[data-app="sell"]'),until(at('[data-dial]')),wait(400)];
 const close=[key('P'),wait(550),...exit];
 const layout=`(()=>{
   const get=s=>document.querySelector(s),rect=e=>e.getBoundingClientRect();
   const c=get('#onContent'),r=rect(c),steps=get('.life-callsteps'),talk=get('#lifeTalk');
   const actions=get('#lifeActions'),button=get('#lifeDialNext')||get('#lifeBatch');
   const width=c.scrollWidth-c.clientWidth;
   const below=e=>e?Math.round(rect(e).bottom-r.bottom):0;
   const overflow=Math.max(0,width,below(actions),below(steps),below(button));
   return ['company-layout',innerWidth,innerHeight,steps?.children.length||0,talk?.clientHeight||0,overflow]
 })()`.replace(/\s+/g,' ');
 const proof=name=>[sheet,layout,snap(name),faults];
 function checkLayout(log){
   const rows=[...log.matchAll(/\["company-layout"[^\]]+\]/g)].map(m=>JSON.parse(m[0]));
   assert.ok(rows.length>=8);
   if(mode==='rollover')for(const [w,h] of [[1600,900],[867,585],[812,375],[393,852]]){
     assert.ok(rows.some(r=>r[1]===w&&r[2]===h&&r[4]>0),'missing viewport '+w+'x'+h)
   }
   for(const row of rows){
     const [,,,slots,visible,overflow]=row;
     assert.ok(slots===10||visible>=45,'ten slots or visible talk '+row.join(' '));
     assert.ok(overflow<=3,'clipped layout '+row.join(' '))
   }
 }
 const body=selector=>at(selector)+'?.innerText';
 const has=(selector,label)=>until(body(selector)+'?.includes('+JSON.stringify(label)+')');
 const talk=n=>until('document.querySelectorAll("#lifeTalk>div").length>='+n);
 const ctx=srv.r.ctx,life=ctx.modules.life,receive=life.handle,init=life.join,resume=life.resume;
 const events=[],seeded=new Set();let interrupt=false,lost=false,seed=false,outage;
 function record(p,op,extra={}){
   const {called,round,order,held}=p.data.life.company;
   events.push({op,who:p.name,time:ctx.clock(),cash:p.cash,called,round,order:order.slice(),held:held&&{...held},...extra})
 }
 life.join=p=>{
   // This local test account has completed exactly 99 calls and was
   // disconnected after the second line of call #100. Seed only once.
   if(mode==='rollover'&&!seed){
     seed=true;p.data.life={homes:[],called:0,round:0,shifts:0,read:0,work:null,
       company:{version:1,round:9,called:511,order:Array.from({length:10},(_,i)=>90+i),held:{i:99,ms:5432},extra:0}};
     ctx.save(p)
   }
   if(mode==='jump'&&!seeded.has(p.id)){
     seeded.add(p.id);
     p.data.life={homes:[],called:0,round:0,shifts:0,read:0,work:null,
       company:{version:1,round:3,called:p.name==='街坊3'?63:0,order:Array.from({length:10},(_,i)=>30+i),held:null,extra:0}};
     ctx.save(p)
   }
   init(p);record(p,'join')
 };
 life.resume=p=>{resume(p);record(p,'resume')};
 life.handle=(p,m)=>{
   const before=p.cash,ws=p.ws,send=ws.send;
   if(mode==='reconnect'&&m.t==='life.finish'&&m.i===1&&!lost){
     // Lose only the successful receipt. The credit and WAL commit use the
     // real code. A reconnection must see the paid bit and not pay it again.
     ws.send=function(raw,...args){
       if(typeof raw==='string'&&raw.includes('"t":"life.state"')&&JSON.parse(raw).action==='paid'){
         lost=true;return
       }
       return send.call(this,raw,...args)
     }
   }
   try{receive(p,m)}finally{ws.send=send}
   record(p,m.t,{i:m.i,delta:p.cash-before});
   if(mode==='reconnect'&&m.t==='life.call'&&m.i===0&&!interrupt){
     interrupt=true;outage=setTimeout(()=>ws.terminate(),5100)
   }
   if(lost&&m.t==='life.finish'&&m.i===1&&p.cash>before)ws.terminate()
 };
 try{
   if(mode==='reconnect'){
     const log=await launch('reconnect',[
       ...auth(1),...open,...proof('01-list'),
       'document.querySelectorAll("[data-dial]").length',click('[data-dial="0"]'),talk(2),
       ...proof('02-before-cut'),talk(3),wait(420),...proof('03-continued'),
       talk(4),wait(280),...proof('04-punchline'),
       until(at('#lifePaid')),wait(340),...proof('05-paid'),click('#lifeNext'),
       talk(4),wait(280),...proof('06-second'),
       has('#lifeBatchProgress','已完成 2 / 10'),wait(320),...proof('07-lost-receipt'),
       click('#lifeDialNext'),talk(1),click('#lifeHang'),until(at('[data-dial="2"]')),wait(350),
       ...proof('08-hung'),...close
     ],1600,900);
     checkLayout(log);assert.ok(interrupt&&lost);
     assert.doesNotMatch(log,/首轮进度|虚构名单|待拨/);
     for(const phrase of ['师傅，耽搁十秒','那需要个车位不','我在二环高架上停到起的','已完成 2 / 10'])
       assert.ok(log.includes(phrase),phrase);
     assert.deepEqual(events.filter(e=>e.op==='life.call').map(e=>e.i),[0,0,1,2]);
     const resumes=events.filter(e=>e.op==='resume');
     assert.equal(resumes.length,2);assert.ok(resumes[0].held.ms>=4900&&resumes[0].held.ms<10000);
     assert.equal(resumes[1].called,3);assert.equal(resumes[1].held,null);
     assert.deepEqual(events.filter(e=>e.delta).map(e=>[e.op,e.i,e.delta]),[['life.finish',0,5],['life.finish',1,5]]);
     const hung=events.find(e=>e.op==='life.hang');
     assert.ok(hung);assert.equal(hung.cash,60);assert.equal(hung.held,null);assert.equal(hung.called,3)
   }else if(mode==='rollover'){
     const log=await launch('rollover',[
       ...auth(2),...open,...proof('11-pending-100'),
       ':viewport 867 585',wait(360),...proof('11a-list-landscape'),
       ':viewport 393 852',wait(360),...proof('11b-list-portrait'),':viewport 1600 900',wait(350),
       click('#lifeDialNext'),talk(3),...proof('12-call-100'),talk(4),
       wait(340),...proof('13-payoff-100'),until(at('#lifePaid')),wait(280),...proof('14-paid-100'),
       click('#lifeHang'),until(at('#lifeBatch')),wait(220),...proof('15-complete-100'),
       click('#lifeBatch'),has('#lifeBatchProgress','已完成 0 / 10'),wait(330),...proof('16-random'),
       'window.parkLanguage.set(true)',wait(350),...proof('17-random-en'),
       'window.parkLanguage.set(false)',wait(290),click('[data-dial]:not(:disabled)'),talk(2),
       ':viewport 812 375',wait(330),...proof('18-landscape'),
       ':viewport 867 585',wait(330),...proof('18a-landscape'),
       ':viewport 393 852',wait(650),...proof('18b-portrait'),':viewport 1600 900',
       talk(4),wait(400),'window.parkLanguage.set(true)',wait(360),...proof('19-random-call-en'),
       'window.parkLanguage.set(false)',until(at('#lifePaid')),wait(250),...proof('20-paid-101'),
       click('#lifeHang'),has('#lifeBatchProgress','已完成 1 / 10'),...close,
       click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone(),...open,has('#lifeBatchProgress','已完成 1 / 10'),
       ...proof('21-reentered'),...close
     ],1600,900);
     assert.doesNotMatch(log,/首轮进度|虚构名单|累计完成|First pass|Batch 11/);
     for(const phrase of ['已完成 9 / 10','继续通话','一百通','已完成 10 / 10','已完成 0 / 10','0 / 10 done','已完成 1 / 10'])
       assert.ok(log.includes(phrase),phrase);
     checkLayout(log);
     const joins=events.filter(e=>e.op==='join');
     assert.equal(joins.length,2);assert.equal(joins[0].held.ms,5432);assert.equal(joins[1].held,null);
     const draws=events.filter(e=>e.op==='life.batch');assert.equal(draws.length,1);
     const list=draws[0].order;assert.equal(new Set(list).size,10);assert.ok(list.every(i=>i>=0&&i<100));
     assert.deepEqual(joins[1].order,list);assert.equal(joins[1].called,1);assert.equal(joins[1].round,10);
     assert.deepEqual(events.filter(e=>e.delta).map(e=>[e.op,e.i,e.delta]),[['life.finish',99,5],['life.finish',list[0],5]])
   }else if(mode==='jump'){
     // Two real clients see the same seeded round, different paid slots and
     // independent wallets. Both dial the eighth entry out of sequence.
     function inspect(mask,tag){
       const slots=Array.from({length:10},(_,i)=>i+1),paid=n=>!!(mask&(1<<(n-1)));
       const done=slots.filter(paid),free=slots.filter(n=>!paid(n)),order=[...free,...done];
       const expected=[order.map(n=>29+n),done,order.map(n=>paid(n)?'✓ 已完成':'拨打'),
         slots.map(n=>paid(n)?'✓':String(n)),free[0],'已完成 '+done.length+' / 10',true,true];
       const probe=`(()=>{
         const get=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
         const text=get('#onContent').innerText,rows=all('[data-dial]'),ticks=all('.life-callsteps i');
         const banner=get('#lifeDialNext').innerText;
         return [rows.map(e=>+e.dataset.dial),rows.filter(e=>e.disabled).map(e=>+e.dataset.slot),
           rows.map(e=>e.querySelector('strong').innerText.trim()),ticks.map(e=>e.innerText.trim()),
           1+ticks.findIndex(e=>e.classList.contains('next')),get('#lifeBatchProgress').innerText,
           banner.includes('下一通')&&banner.includes(rows[0].querySelector('b').innerText),
           !/(第\\s*\\d+\\s*批|首轮进度|累计完成|虚构名单|中途挂断|待拨)/.test(text)&&
             !get('#lifeFirstPass')&&text.includes('蓉城营销')&&text.includes('¥5 / 通')]
       })()`.replace(/\s+/g,' ');
       return [has('#lifeBatchProgress',expected[5]),wait(350),probe,
         until('JSON.stringify('+probe+')==='+JSON.stringify(JSON.stringify(expected))),...proof(tag)]
     }
     const pick='[data-dial="37"]:not(:disabled)';
     const session=(n,mask,prefix)=>[...auth(n),...open,...inspect(mask,prefix+'-before'),
       at(pick)+'.scrollIntoView({block:"center",behavior:"instant"})',wait(180),
       until('(()=>{const b='+at(pick)+';if(!b)return false;const r=b.getBoundingClientRect();return !!r.width&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),
       click(pick),has('#lifeCallingStep','8 / 10'),talk(2),...proof(prefix+'-jump'),
       talk(4),until(at('#lifePaid')),wait(260),...proof(prefix+'-paid'),
       click('#lifeHang'),...inspect(mask|128,prefix+'-sorted'),
       click('[data-dial="37"]:disabled'),wait(300),until(at('#lifeDialNext'))];
     const streetA=[...session(3,63,'a'),click('#lifeDialNext'),has('#lifeCallingStep','7 / 10'),talk(2),talk(4),
       until(at('#lifePaid')),click('#lifeNext'),has('#lifeCallingStep','9 / 10'),talk(1),...proof('a-skip-paid'),
       click('#lifeHang'),...inspect(255,'a-hang'),...close,click('#joinOnline'),until(at('#onGo')),
       click('#onGo'),...streetPhone(),...open,...inspect(255,'a-reopened'),...close];
     const streetB=[...session(4,0,'b'),click('#lifeDialNext'),has('#lifeCallingStep','1 / 10'),talk(1),
       click('#lifeHang'),...inspect(128,'b-hang'),...close];
     const pair=await Promise.allSettled([launch('jump-a',streetA,1280,720),launch('jump-b',streetB,844,390)]);
     for(const result of pair)if(result.status==='rejected')throw result.reason;
     checkLayout(pair.map(r=>r.value).join('\n'));
     for(const second of [false,true]){
       const stream=events.filter(e=>e.who===(second?'街坊4':'街坊3'));
       assert.deepEqual(stream.filter(e=>e.op==='life.call').map(e=>e.i),second?[37,30]:[37,36,38]);
       assert.deepEqual(stream.filter(e=>e.delta).map(e=>[e.i,e.delta]),second?[[37,5]]:[[37,5],[36,5]]);
       const hung=stream.find(e=>e.op==='life.hang');
       assert.equal(hung.called,second?128:255);assert.equal(hung.cash,second?55:60);assert.equal(hung.held,null)
     }
     const again=events.filter(e=>e.op==='join'&&e.who==='街坊3');
     assert.equal(again.length,2);assert.equal(again[1].cash,60);assert.equal(again[1].called,255)
   }else assert.fail('unknown fixture');
   assert.equal(srv.r.players.size,0)
 }finally{
   clearTimeout(outage);
   writeFileSync(join(work,'calls.json'),JSON.stringify(events,null,2))
 }
}
