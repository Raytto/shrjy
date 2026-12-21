// Run as tests/online-game.mjs custom desktop|phone|portrait|short|english|slim|receipt.
// Real game, loopback server, isolated new character and wallet.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {touchVisit} from './touch-visit.mjs';
export default async function({srv,work,auth,launch,wait,snap,until,at,key,click,sheet,faults,exit}){
 const mode=process.argv[3]||'desktop';
 const [w,h]=({desktop:[1600,900],phone:[867,585],portrait:[390,844],short:[740,360],english:[1280,720],slim:[320,568],receipt:[1280,720]})[mode];
 const ctx=srv.r.ctx,life=ctx.modules.life,receive=life.handle,ops=[];
 const ticker=setInterval(()=>{for(const p of ctx.players.values())p.nextSpawn=Date.now()+120000},120);
 let lost=false,recovered=false;
 life.handle=(p,m)=>{
   const before=p.cash,ws=p.ws,send=ws.send;
   if(mode==='receipt'&&!lost&&m.t==='life.cake'&&m.cmd==='give'){
     ws.send=function(raw,...rest){
       if(typeof raw==='string'&&raw.includes('"t":"life.state"')&&JSON.parse(raw).cake?.step==='paid'){
         lost=true;return
       }
       return send.call(this,raw,...rest)
     }
   }
   if(lost&&m.t==='life.sync')recovered=true;
   let result;
   try{result=receive(p,m)}finally{ws.send=send}
   if(m.t==='life.cake')ops.push({cmd:m.cmd,before,after:p.cash,x:p.x,z:p.z,t:Date.now()});
   return result
 };
 const clickButton=function(b){
   if(!b)throw Error('No matching control');
   const r=b.getBoundingClientRect(),x=r.x+r.width*.5,y=r.y+r.height*.5;
   const node=document.elementFromPoint(x,y);
   if(!b.contains(node))return 'MISS '+b.outerHTML.slice(0,72)+' by '+(node?.id||node?.className);
   b.click();return 'HIT '+(b.dataset.cake||b.id)
 };
 const tap=q=>'('+String(clickButton).replace(/\s+/g,' ')+')('+q+')';
 const action=n=>tap(at('[data-cake="'+n+'"]')),step=n=>until(at('#cakeStage[data-phase="'+n+'"]'));
 const phase=n=>'['+JSON.stringify(n)+',document.getElementById("cakeStage")?.dataset.phase,document.getElementById("sheet")?.innerText.slice(0,225)]';
 const taste=match=>tap('[...document.querySelectorAll("[data-flavour]")].find(b=>'+(match?'':'!')+
    'b.textContent.includes(document.querySelector("#cakeOrder").textContent))');
 const idle=until('!'+at('#onMobile')+'.hidden');
 const waitForGreen=until(at('#cakeGauge[data-zone="1"]')+'&&!'+at('#cakeGauge')+'.hidden');
 const orders=mode==='desktop'?2:1;
 const entry=w<1200?touchVisit({srv,auth,until,at,click,wait},1,true):auth(1,true,{keepPhone:true});
 const plans=[...entry,wait(270),snap('landing'),click('[data-app="work"]'),wait(340),snap('folder'),click('[data-app="cake"]'),wait(280),sheet,snap('listing'),
   at('#cakeStart')+'.scrollIntoView({block:"center"})',wait(180),tap(at('#cakeStart')),wait(320),sheet,faults,snap('set-up'),step('pack'),
   action('start'),step('wait'),snap('booth'),step('walk'),wait(712),snap('walk'),step('greet'),wait(260),phase('greet'),snap('greet')];
 for(let i=0;i<orders;i++){
   plans.push(action('order'),step('order'),phase('order'),wait(350),snap('order'+i),
     taste(false),phase('misheard'),snap('misheard'+i),taste(true),step('ready'),wait(400),snap('ready'+i),
     action('pour'),step('pour'),wait(401),snap('pour'+i),step('bake'));
   if(!i&&mode==='desktop'){
     plans.push(action('fill'),phase('early'),snap('early'),step('burn'),wait(150),snap('burn'),
       action('redo'),step('ready'),action('pour'),step('bake'))
   }
   plans.push(waitForGreen,wait(170),snap('bake'+i),action('fill'),step('fill'),wait(412),snap('fill'+i),
     step('turn'),wait(260),snap('topping'+i),action('fold'),step('fold'),wait(376),snap('fold'+i),
     step('serve'),wait(320),snap('folded'+i),action('give'),step('give'),wait(557),snap('give'+i),
     step('paid'),phase('paid'),wait(382),snap('paid'+i));
   if(i+1<orders)plans.push(action('next'),step('greet'))
 }
 plans.push(action('close'),idle,wait(450),faults,snap('street'),key('P'),until(at('.ds-desktop')),click('[data-app="wallet"]'),wait(460),sheet,snap('wallet'),click('#onHang'),wait(400),faults,...exit);
 if(mode==='english'){
   plans.splice(plans.indexOf(click('#joinOnline')),0,click('#sheet [data-language]'));
   plans[plans.findIndex(s=>s.includes('已发送'))]=until(at('#onCode')+'===document.activeElement||'+at('#onStatus')+'.innerText.includes("sent")')
 }
 try{
   const log=await launch('cakes-'+mode,plans,w,h);
   assert.ok(!log.includes('MISS ')&&!log.includes('ERROR'),log.split('\n').find(o=>o.includes('MISS ')));
   assert.equal(ops.filter(e=>e.cmd==='give').length,orders);
   const paid=ops.filter(e=>e.after!==e.before);
   assert.equal(paid.length,orders);
   assert.ok(paid.every(e=>e.cmd==='give'&&e.after-e.before===5));
   assert.equal(ops.at(-1).after,ops[0].before+5*orders);
   assert.equal(new Set(ops.map(e=>e.x.toFixed(1)+' '+e.z.toFixed(1))).size,1);
   assert.match(log,/摆摊 · 蛋烘糕|Street stall · Egg cake/);
   assert.equal(ctx.players.size,0);
   if(mode==='receipt')assert.ok(lost&&recovered,'lost receipt should be read back');
   if(mode==='english'){
     const lines=log.split(/\r?\n/).filter(s=>s.startsWith('["')&&/greet|order|paid/.test(s));
     assert.ok(lines.length>=3);
     for(const line of lines)assert.doesNotMatch(line,/[\u4e00-\u9fff]/)
   }
   console.log('PASS',mode,orders,'orders',ops.length,'steps',paid.map(o=>o.after))
 }finally{
   clearInterval(ticker);
   writeFileSync(join(work,'cake-checks.json'),JSON.stringify({mode,w,h,ops,lost,recovered},null,2))
 }
}
