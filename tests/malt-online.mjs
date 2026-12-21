// SHRJY_FIXTURE=tests/malt-online.mjs node tests/online-game.mjs custom
// Two isolated production clients take turns at one stall. Drop one serving
// acknowledgement, then recover it through the actual Check order button.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {maltSites} from '../hosting/online/malt-sites.mjs';

export default async function({srv,work,origin,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const ctx=srv.r.ctx,service=ctx.modules.malt,handle=service.handle;
 const site=maltSites().sites[0],events=[],buyers=[];
 let missing=0;
 // Do not teleport until the actual phone and street session have started.
 // An initial character load may still replace the spawn on a fresh account.
 const place=setInterval(()=>{
   const p=[...ctx.players.values()].find(v=>v.started&&!buyers.includes(v));
   if(!p)return;
   buyers.push(p);
   const write=p.ws.send.bind(p.ws),first=p.name==='街坊1',offset=first?-.48:.48;
   p.ws.send=(raw,...args)=>{
     if(first&&!missing&&typeof raw==='string'&&raw.startsWith('{"t":"malt.reply"')&&JSON.parse(raw).kind==='served'){
       missing++;return
     }
     return write(raw,...args)
   };
   p.nextSpawn=Date.now()+180000;
   ctx.teleport(p,site.x+site.s*1.99+site.c*offset,0,site.z+site.c*1.99-site.s*offset,-site.dir*Math.PI/2,true)
 },60);
 service.handle=(p,m)=>{
   const before=p.cash;
   handle(p,m);
   events.push({user:p.name,action:m.t,site:m.site,before,after:p.cash,flavor:p.data.malt?.flavor,done:!!p.data.malt?.done})
 };
 function pointer(down,right,touch){
   const root=document.getElementById(touch?(right?'maltPull':'maltTwist'):'maltPlay');
   const box=root.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;
   const target=document.elementFromPoint(x,y);
   if(!root.contains(target))throw Error('malt control obscured');
   target.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',{bubbles:true,cancelable:true,
     button:right&&!touch?2:0,buttons:down?right&&!touch?2:1:0,pointerType:touch?'touch':'mouse',
     pointerId:13,isPrimary:true,clientX:x,clientY:y}));
   return true
 }
 const pointerOp=(down,right,touch)=>'('+pointer.toString().replace(/\r?\n/g,' ')+')('+[down,right,touch]+')';
 const phase=name=>until(at('#maltPlay[data-phase="'+name+'"]'));
 const tap=s=>[
   until('(()=>{const a='+at(s)+';if(!a||a.disabled||!a.offsetWidth)return false;const b=a.getBoundingClientRect();return a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))})()'),
   click(s),wait(140)];
 const e=[key('E'),key('E').replace('keydown','keyup')];
 const enter=n=>[
   ...auth(n).filter(s=>!s.startsWith(':grab ')),wait(490),at('#streetVerb')+'.textContent',
   snap('street-'+n),until(at('#streetVerb')+'.textContent.includes("搅搅糖")'),
   ...(n===1?e:tap('#streetAction')),phase('choose'),wait(180),snap('buy-'+n)];
 const act=(n,touch)=>[
   phase('mix'),wait(240),snap('first-'+n),
   pointerOp(true,false,touch),wait(1040),pointerOp(false,false,touch),
   pointerOp(true,true,touch),until('parseInt('+at('#maltWallet')+'.textContent)>=25'),
   wait(520),snap('pull-'+n),pointerOp(false,true,touch),wait(760),snap('sag-'+n),
   pointerOp(true,false,touch),wait(1150),pointerOp(false,false,touch),snap('fold-'+n),
   until(at('#maltWallet')+'.textContent.includes("1 次收团")'),
   ...tap('#maltEat'),until('!'+at('#maltPlay')),wait(430),
   at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(300),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(350),
   until(at('#onCash')+'.textContent.includes("45")'),snap('back-'+n),faults,...exit,faults];
 const desktop=[...enter(1),...tap('#maltRed'),click('#maltRed'),phase('error'),snap('lost-reply'),
   ...tap('#maltAgain'),...act(1,false)];
 const compact=[...enter(2),...tap('#maltGreen'),...act(2,true)];
 try{
   await launch('candy',desktop,1280,720);
   await launch('candy-touch',compact,808,396);
   assert.equal(missing,1);assert.equal(buyers.length,2);
   assert.equal(srv.r.players.size,0);
   for(const p of buyers){
     const a=events.filter(e=>e.user===p.name);
     assert(a.every(e=>e.site===site.id));
     assert.equal(a.filter(e=>e.action==='malt.buy').length,1);
     assert.equal(a.filter(e=>e.action==='malt.quote').length,p.name==='街坊1'?2:1);
     assert.equal(a.filter(e=>e.action==='malt.end'&&e.done).length,1);
     assert.equal(p.cash,45);
     assert.equal(p.data.malt.flavor,p.name==='街坊1'?'red':'green')
   }
   const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
   try{assert.deepEqual(db.prepare('SELECT delta FROM balance_log WHERE delta < 0').all().map(x=>x.delta),[-5,-5])}
   finally{db.close()}
   console.log('PASS malt carts: two real street clients, two servings, one lost reply, two ¥5 debits')
 }finally{
   clearInterval(place);service.handle=handle;
   writeFileSync(join(work,'malt.json'),JSON.stringify(events,null,2))
 }
}
